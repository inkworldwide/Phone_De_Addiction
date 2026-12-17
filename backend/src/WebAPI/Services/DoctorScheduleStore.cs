using System.Globalization;
using System.Text.Json;
using PhoneDeAddiction.Domain.Entities;

namespace PhoneDeAddiction.WebAPI.Services;

public class WeeklyDayScheduleDto
{
    public string Day { get; set; } = string.Empty; // Monday..Sunday
    public bool IsActive { get; set; } = true;
    public string StartTime { get; set; } = "09:00"; // HH:mm
    public string EndTime { get; set; } = "18:00";   // HH:mm
    public int SlotDurationMinutes { get; set; } = 45;
    public List<string> CustomSlots { get; set; } = new(); // Optional explicit HH:mm or display labels
}

public class BlockedScheduleEntryDto
{
    public string Id { get; set; } = Guid.NewGuid().ToString("N")[..10];
    public string Date { get; set; } = string.Empty; // yyyy-MM-dd
    public string? Slot { get; set; } // null/empty => full day blocked; else HH:mm or label
    public string Reason { get; set; } = "Doctor Unavailable";
    public string CreatedAtUtc { get; set; } = DateTime.UtcNow.ToString("O");
}

public class DoctorScheduleConfigDto
{
    public Guid PractitionerId { get; set; }
    public List<WeeklyDayScheduleDto> WeeklyDays { get; set; } = new();
    public List<BlockedScheduleEntryDto> BlockedEntries { get; set; } = new();
}

public class ComputedSlotItemDto
{
    public string Time { get; set; } = string.Empty;  // HH:mm (24h)
    public string Label { get; set; } = string.Empty; // e.g. "04:00 PM IST"
    public string Status { get; set; } = "Available"; // Available | Blocked | Booked
    public string? Reason { get; set; }
}

public class DateSlotsResponseDto
{
    public Guid PractitionerId { get; set; }
    public string Date { get; set; } = string.Empty;
    public string DayOfWeek { get; set; } = string.Empty;
    public bool IsDayAvailable { get; set; }
    public bool IsDateBlocked { get; set; }
    public string? BlockReason { get; set; }
    public List<ComputedSlotItemDto> Slots { get; set; } = new();
}

public static class DoctorScheduleStore
{
    private static readonly string StoreFilePath = Path.Combine(AppContext.BaseDirectory, "practitioner_schedules.json");
    private static readonly object StoreLock = new();

    private static readonly DayOfWeek[] OrderedDays =
    [
        DayOfWeek.Monday,
        DayOfWeek.Tuesday,
        DayOfWeek.Wednesday,
        DayOfWeek.Thursday,
        DayOfWeek.Friday,
        DayOfWeek.Saturday,
        DayOfWeek.Sunday
    ];

    public static DoctorScheduleConfigDto GetOrInitSchedule(Guid practitionerId, ICollection<PractitionerAvailability>? dbAvailabilities)
    {
        lock (StoreLock)
        {
            var all = LoadAllUnsafe();
            var existing = all.FirstOrDefault(x => x.PractitionerId == practitionerId);
            if (existing != null && existing.WeeklyDays.Count == 7)
            {
                return CloneConfig(existing);
            }

            var created = BuildDefaultFromDb(practitionerId, dbAvailabilities);
            all.RemoveAll(x => x.PractitionerId == practitionerId);
            all.Add(created);
            SaveAllUnsafe(all);
            return CloneConfig(created);
        }
    }

    public static DoctorScheduleConfigDto SaveWeeklySchedule(Guid practitionerId, List<WeeklyDayScheduleDto> weeklyDays)
    {
        lock (StoreLock)
        {
            var all = LoadAllUnsafe();
            var existing = all.FirstOrDefault(x => x.PractitionerId == practitionerId);
            var blocked = existing?.BlockedEntries ?? new List<BlockedScheduleEntryDto>();

            var normalizedDays = OrderedDays.Select(d =>
            {
                var dayName = d.ToString();
                var incoming = weeklyDays.FirstOrDefault(w => string.Equals(w.Day, dayName, StringComparison.OrdinalIgnoreCase));
                return new WeeklyDayScheduleDto
                {
                    Day = dayName,
                    IsActive = incoming?.IsActive ?? false,
                    StartTime = NormalizeTime24(incoming?.StartTime) ?? "09:00",
                    EndTime = NormalizeTime24(incoming?.EndTime) ?? "18:00",
                    SlotDurationMinutes = incoming != null && incoming.SlotDurationMinutes >= 15 && incoming.SlotDurationMinutes <= 180
                        ? incoming.SlotDurationMinutes
                        : 45,
                    CustomSlots = (incoming?.CustomSlots ?? new List<string>())
                        .Select(s => s.Trim())
                        .Where(s => !string.IsNullOrWhiteSpace(s))
                        .Distinct(StringComparer.OrdinalIgnoreCase)
                        .ToList()
                };
            }).ToList();

            var updated = new DoctorScheduleConfigDto
            {
                PractitionerId = practitionerId,
                WeeklyDays = normalizedDays,
                BlockedEntries = blocked
            };

            all.RemoveAll(x => x.PractitionerId == practitionerId);
            all.Add(updated);
            SaveAllUnsafe(all);
            return CloneConfig(updated);
        }
    }

    public static BlockedScheduleEntryDto AddBlockedEntry(Guid practitionerId, ICollection<PractitionerAvailability>? dbAvailabilities, string date, string? slot, string? reason)
    {
        var normalizedDate = date.Trim();
        var normalizedSlot = string.IsNullOrWhiteSpace(slot) ? null : (NormalizeTime24(slot) ?? slot.Trim());
        var cleanReason = string.IsNullOrWhiteSpace(reason) ? "Doctor Unavailable" : reason.Trim();

        lock (StoreLock)
        {
            var all = LoadAllUnsafe();
            var config = all.FirstOrDefault(x => x.PractitionerId == practitionerId);
            if (config == null)
            {
                config = BuildDefaultFromDb(practitionerId, dbAvailabilities);
                all.Add(config);
            }

            // Avoid duplicate block on same date + same slot
            config.BlockedEntries.RemoveAll(b =>
                string.Equals(b.Date, normalizedDate, StringComparison.OrdinalIgnoreCase) &&
                string.Equals(b.Slot ?? string.Empty, normalizedSlot ?? string.Empty, StringComparison.OrdinalIgnoreCase));

            var entry = new BlockedScheduleEntryDto
            {
                Id = Guid.NewGuid().ToString("N")[..10],
                Date = normalizedDate,
                Slot = normalizedSlot,
                Reason = cleanReason,
                CreatedAtUtc = DateTime.UtcNow.ToString("O")
            };

            config.BlockedEntries.Add(entry);
            SaveAllUnsafe(all);
            return entry;
        }
    }

    public static bool RemoveBlockedEntry(Guid practitionerId, string blockId)
    {
        lock (StoreLock)
        {
            var all = LoadAllUnsafe();
            var config = all.FirstOrDefault(x => x.PractitionerId == practitionerId);
            if (config == null) return false;
            var removed = config.BlockedEntries.RemoveAll(b => string.Equals(b.Id, blockId, StringComparison.OrdinalIgnoreCase)) > 0;
            if (removed) SaveAllUnsafe(all);
            return removed;
        }
    }

    public static DateSlotsResponseDto ComputeSlotsForDate(
        Guid practitionerId,
        string dateStr,
        ICollection<PractitionerAvailability>? dbAvailabilities,
        IEnumerable<string> bookedTimes24)
    {
        if (!DateOnly.TryParseExact(dateStr.Trim(), "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var parsedDate))
        {
            parsedDate = DateOnly.FromDateTime(DateTime.Today);
            dateStr = parsedDate.ToString("yyyy-MM-dd");
        }

        var config = GetOrInitSchedule(practitionerId, dbAvailabilities);
        var dayName = parsedDate.DayOfWeek.ToString();
        var dayRule = config.WeeklyDays.FirstOrDefault(w => string.Equals(w.Day, dayName, StringComparison.OrdinalIgnoreCase));

        var fullDayBlock = config.BlockedEntries.FirstOrDefault(b =>
            string.Equals(b.Date, dateStr, StringComparison.OrdinalIgnoreCase) &&
            string.IsNullOrWhiteSpace(b.Slot));

        if (fullDayBlock != null)
        {
            return new DateSlotsResponseDto
            {
                PractitionerId = practitionerId,
                Date = dateStr,
                DayOfWeek = dayName,
                IsDayAvailable = false,
                IsDateBlocked = true,
                BlockReason = fullDayBlock.Reason,
                Slots = new List<ComputedSlotItemDto>()
            };
        }

        if (dayRule == null || !dayRule.IsActive)
        {
            return new DateSlotsResponseDto
            {
                PractitionerId = practitionerId,
                Date = dateStr,
                DayOfWeek = dayName,
                IsDayAvailable = false,
                IsDateBlocked = false,
                BlockReason = $"Doctor does not hold consultations on {dayName}s.",
                Slots = new List<ComputedSlotItemDto>()
            };
        }

        var generatedTimes = new List<string>();
        if (dayRule.CustomSlots.Count > 0)
        {
            foreach (var raw in dayRule.CustomSlots)
            {
                var norm = NormalizeTime24(raw) ?? raw.Trim();
                if (!generatedTimes.Contains(norm, StringComparer.OrdinalIgnoreCase))
                    generatedTimes.Add(norm);
            }
        }
        else if (TimeSpan.TryParse(dayRule.StartTime, out var startTs) && TimeSpan.TryParse(dayRule.EndTime, out var endTs))
        {
            var step = Math.Clamp(dayRule.SlotDurationMinutes, 15, 180);
            for (var cur = startTs; cur + TimeSpan.FromMinutes(step) <= endTs; cur = cur.Add(TimeSpan.FromMinutes(step)))
            {
                generatedTimes.Add(cur.ToString(@"hh\:mm"));
            }
        }

        var bookedSet = new HashSet<string>(
            bookedTimes24.Select(b => NormalizeTime24(b) ?? b.Trim()),
            StringComparer.OrdinalIgnoreCase);

        var slotBlocks = config.BlockedEntries
            .Where(b => string.Equals(b.Date, dateStr, StringComparison.OrdinalIgnoreCase) && !string.IsNullOrWhiteSpace(b.Slot))
            .ToList();

        var computed = generatedTimes.Select(t24 =>
        {
            var label = FormatSlotLabel(t24);
            var blocked = slotBlocks.FirstOrDefault(b =>
                string.Equals(NormalizeTime24(b.Slot) ?? b.Slot, t24, StringComparison.OrdinalIgnoreCase) ||
                string.Equals(b.Slot, label, StringComparison.OrdinalIgnoreCase));

            if (blocked != null)
            {
                return new ComputedSlotItemDto
                {
                    Time = t24,
                    Label = label,
                    Status = "Blocked",
                    Reason = blocked.Reason
                };
            }

            if (bookedSet.Contains(t24))
            {
                return new ComputedSlotItemDto
                {
                    Time = t24,
                    Label = label,
                    Status = "Booked",
                    Reason = "Already booked by a patient"
                };
            }

            return new ComputedSlotItemDto
            {
                Time = t24,
                Label = label,
                Status = "Available"
            };
        }).ToList();

        return new DateSlotsResponseDto
        {
            PractitionerId = practitionerId,
            Date = dateStr,
            DayOfWeek = dayName,
            IsDayAvailable = computed.Any(s => s.Status == "Available"),
            IsDateBlocked = false,
            Slots = computed
        };
    }

    public static string? NormalizeTime24(string? input)
    {
        if (string.IsNullOrWhiteSpace(input)) return null;
        var clean = input.Replace("IST", "", StringComparison.OrdinalIgnoreCase).Trim();
        if (TimeSpan.TryParseExact(clean, new[] { @"hh\:mm", @"h\:mm" }, CultureInfo.InvariantCulture, out var ts))
            return ts.ToString(@"hh\:mm");
        if (DateTime.TryParseExact(clean, new[] { "hh:mm tt", "h:mm tt", "HH:mm", "H:mm" }, CultureInfo.InvariantCulture, DateTimeStyles.None, out var dt))
            return dt.ToString("HH:mm");
        return null;
    }

    public static string FormatSlotLabel(string time24)
    {
        if (DateTime.TryParseExact(time24.Trim(), new[] { "HH:mm", "H:mm" }, CultureInfo.InvariantCulture, DateTimeStyles.None, out var dt))
        {
            return $"{dt:hh:mm tt} IST";
        }
        return time24.Contains("IST", StringComparison.OrdinalIgnoreCase) ? time24 : $"{time24} IST";
    }

    private static DoctorScheduleConfigDto BuildDefaultFromDb(Guid practitionerId, ICollection<PractitionerAvailability>? dbAvailabilities)
    {
        var list = dbAvailabilities?.ToList() ?? new List<PractitionerAvailability>();
        var days = OrderedDays.Select(d =>
        {
            var match = list.FirstOrDefault(a => a.DayOfWeek == d && a.IsActive);
            var hasAnyDb = list.Count > 0;
            var defaultActive = hasAnyDb ? match != null : (d != DayOfWeek.Sunday);

            return new WeeklyDayScheduleDto
            {
                Day = d.ToString(),
                IsActive = defaultActive,
                StartTime = match != null ? match.StartTime.ToString(@"hh\:mm") : "10:00",
                EndTime = match != null ? match.EndTime.ToString(@"hh\:mm") : "17:00",
                SlotDurationMinutes = match?.SlotDurationMinutes ?? 45,
                CustomSlots = new List<string>()
            };
        }).ToList();

        return new DoctorScheduleConfigDto
        {
            PractitionerId = practitionerId,
            WeeklyDays = days,
            BlockedEntries = new List<BlockedScheduleEntryDto>()
        };
    }

    private static List<DoctorScheduleConfigDto> LoadAllUnsafe()
    {
        if (!System.IO.File.Exists(StoreFilePath)) return new List<DoctorScheduleConfigDto>();
        try
        {
            var raw = System.IO.File.ReadAllText(StoreFilePath);
            return JsonSerializer.Deserialize<List<DoctorScheduleConfigDto>>(raw) ?? new List<DoctorScheduleConfigDto>();
        }
        catch
        {
            return new List<DoctorScheduleConfigDto>();
        }
    }

    private static void SaveAllUnsafe(List<DoctorScheduleConfigDto> all)
    {
        var json = JsonSerializer.Serialize(all, new JsonSerializerOptions { WriteIndented = true });
        System.IO.File.WriteAllText(StoreFilePath, json);
    }

    private static DoctorScheduleConfigDto CloneConfig(DoctorScheduleConfigDto src)
    {
        return new DoctorScheduleConfigDto
        {
            PractitionerId = src.PractitionerId,
            WeeklyDays = src.WeeklyDays.Select(w => new WeeklyDayScheduleDto
            {
                Day = w.Day,
                IsActive = w.IsActive,
                StartTime = w.StartTime,
                EndTime = w.EndTime,
                SlotDurationMinutes = w.SlotDurationMinutes,
                CustomSlots = new List<string>(w.CustomSlots)
            }).ToList(),
            BlockedEntries = src.BlockedEntries.Select(b => new BlockedScheduleEntryDto
            {
                Id = b.Id,
                Date = b.Date,
                Slot = b.Slot,
                Reason = b.Reason,
                CreatedAtUtc = b.CreatedAtUtc
            }).ToList()
        };
    }
}
