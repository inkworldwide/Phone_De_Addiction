using System.Text.Json;

namespace PhoneDeAddiction.WebAPI.Services;

public class RevenueShareRule
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Name { get; set; } = "";
    public string StakeholderType { get; set; } = "Doctor"; // Doctor | Hospital | DiagnosticCentre | PlatformFee | Other
    public string PartnerName { get; set; } = "";
    public string ServiceScope { get; set; } = "Consultation"; // Consultation | DiagnosticTest | Therapy | All
    public string AllocationType { get; set; } = "Percentage"; // Percentage | FixedAmount
    public decimal ShareValue { get; set; }
    public bool IsActive { get; set; } = true;
    public string Notes { get; set; } = "";
    public DateTime UpdatedAtUtc { get; set; } = DateTime.UtcNow;
}

public static class RevenueSharingStore
{
    private static readonly object StoreLock = new();
    private static readonly string StoreFilePath = Path.Combine(AppContext.BaseDirectory, "revenue_sharing_rules.json");

    private static readonly HashSet<string> ValidStakeholders = new(StringComparer.OrdinalIgnoreCase)
    {
        "Doctor", "Hospital", "DiagnosticCentre", "PlatformFee", "Other"
    };

    private static readonly HashSet<string> ValidScopes = new(StringComparer.OrdinalIgnoreCase)
    {
        "Consultation", "DiagnosticTest", "Therapy", "All"
    };

    private static readonly HashSet<string> ValidAllocationTypes = new(StringComparer.OrdinalIgnoreCase)
    {
        "Percentage", "FixedAmount"
    };

    public static List<RevenueShareRule> GetAll()
    {
        lock (StoreLock)
        {
            return LoadUnlocked();
        }
    }

    public static List<RevenueShareRule> GetActive()
    {
        lock (StoreLock)
        {
            return LoadUnlocked().Where(r => r.IsActive).ToList();
        }
    }

    public static RevenueShareRule Create(
        string name,
        string stakeholderType,
        string partnerName,
        string serviceScope,
        string allocationType,
        decimal shareValue,
        bool isActive,
        string? notes)
    {
        var cleanName = (name ?? string.Empty).Trim();
        if (string.IsNullOrWhiteSpace(cleanName))
            throw new ArgumentException("Rule name is required.");

        var normType = NormalizeStakeholder(stakeholderType);
        var normScope = NormalizeScope(serviceScope);
        var normAlloc = NormalizeAllocationType(allocationType);
        ValidateShareValue(normAlloc, shareValue);

        lock (StoreLock)
        {
            var list = LoadUnlocked();
            var rule = new RevenueShareRule
            {
                Id = Guid.NewGuid(),
                Name = cleanName,
                StakeholderType = normType,
                PartnerName = string.IsNullOrWhiteSpace(partnerName) ? cleanName : partnerName.Trim(),
                ServiceScope = normScope,
                AllocationType = normAlloc,
                ShareValue = Math.Round(shareValue, 2),
                IsActive = isActive,
                Notes = (notes ?? string.Empty).Trim(),
                UpdatedAtUtc = DateTime.UtcNow
            };
            list.Add(rule);
            SaveUnlocked(list);
            return rule;
        }
    }

    public static RevenueShareRule? Update(
        Guid id,
        string name,
        string stakeholderType,
        string partnerName,
        string serviceScope,
        string allocationType,
        decimal shareValue,
        bool isActive,
        string? notes)
    {
        var cleanName = (name ?? string.Empty).Trim();
        if (string.IsNullOrWhiteSpace(cleanName))
            throw new ArgumentException("Rule name is required.");

        var normType = NormalizeStakeholder(stakeholderType);
        var normScope = NormalizeScope(serviceScope);
        var normAlloc = NormalizeAllocationType(allocationType);
        ValidateShareValue(normAlloc, shareValue);

        lock (StoreLock)
        {
            var list = LoadUnlocked();
            var existing = list.FirstOrDefault(r => r.Id == id);
            if (existing == null) return null;

            existing.Name = cleanName;
            existing.StakeholderType = normType;
            existing.PartnerName = string.IsNullOrWhiteSpace(partnerName) ? cleanName : partnerName.Trim();
            existing.ServiceScope = normScope;
            existing.AllocationType = normAlloc;
            existing.ShareValue = Math.Round(shareValue, 2);
            existing.IsActive = isActive;
            existing.Notes = (notes ?? string.Empty).Trim();
            existing.UpdatedAtUtc = DateTime.UtcNow;

            SaveUnlocked(list);
            return existing;
        }
    }

    public static RevenueShareRule? Delete(Guid id)
    {
        lock (StoreLock)
        {
            var list = LoadUnlocked();
            var existing = list.FirstOrDefault(r => r.Id == id);
            if (existing == null) return null;

            list.Remove(existing);
            SaveUnlocked(list);
            return existing;
        }
    }

    private static string NormalizeStakeholder(string? val)
    {
        var s = (val ?? string.Empty).Trim();
        var match = ValidStakeholders.FirstOrDefault(v => v.Equals(s, StringComparison.OrdinalIgnoreCase));
        return match ?? "Other";
    }

    private static string NormalizeScope(string? val)
    {
        var s = (val ?? string.Empty).Trim();
        var match = ValidScopes.FirstOrDefault(v => v.Equals(s, StringComparison.OrdinalIgnoreCase));
        return match ?? "Consultation";
    }

    private static string NormalizeAllocationType(string? val)
    {
        var s = (val ?? string.Empty).Trim();
        var match = ValidAllocationTypes.FirstOrDefault(v => v.Equals(s, StringComparison.OrdinalIgnoreCase));
        return match ?? "Percentage";
    }

    private static void ValidateShareValue(string allocationType, decimal value)
    {
        if (value < 0)
            throw new ArgumentException("Share value cannot be negative.");
        if (allocationType == "Percentage" && value > 100)
            throw new ArgumentException("Percentage share cannot exceed 100%.");
    }

    private static List<RevenueShareRule> LoadUnlocked()
    {
        try
        {
            if (File.Exists(StoreFilePath))
            {
                var json = File.ReadAllText(StoreFilePath);
                var data = JsonSerializer.Deserialize<List<RevenueShareRule>>(json, new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                });
                if (data != null && data.Count > 0)
                    return data;
            }
        }
        catch
        {
            // Fall through to default seed if unreadable
        }

        var seeded = GetDefaultRules();
        SaveUnlocked(seeded);
        return seeded;
    }

    private static void SaveUnlocked(List<RevenueShareRule> list)
    {
        var json = JsonSerializer.Serialize(list, new JsonSerializerOptions { WriteIndented = true });
        File.WriteAllText(StoreFilePath, json);
    }

    private static List<RevenueShareRule> GetDefaultRules()
    {
        var now = DateTime.UtcNow;
        return new List<RevenueShareRule>
        {
            new()
            {
                Id = Guid.Parse("11111111-1111-1111-1111-111111111101"),
                Name = "Consultant Doctor Fee Share",
                StakeholderType = "Doctor",
                PartnerName = "Treating Consultant Doctor",
                ServiceScope = "Consultation",
                AllocationType = "Percentage",
                ShareValue = 65m,
                IsActive = true,
                Notes = "Clinical consultation fee payout allocated to the treating psychiatrist or psychologist.",
                UpdatedAtUtc = now
            },
            new()
            {
                Id = Guid.Parse("11111111-1111-1111-1111-111111111102"),
                Name = "Hospital & Clinic Facility Share",
                StakeholderType = "Hospital",
                PartnerName = "PhoneDeAddict Clinic & Hospital Operations",
                ServiceScope = "All",
                AllocationType = "Percentage",
                ShareValue = 20m,
                IsActive = true,
                Notes = "Hospital administration, clinical governance, nursing & care coordination support.",
                UpdatedAtUtc = now
            },
            new()
            {
                Id = Guid.Parse("11111111-1111-1111-1111-111111111103"),
                Name = "Diagnostic Centres (Tests & Psychometrics)",
                StakeholderType = "DiagnosticCentre",
                PartnerName = "Partner Diagnostic & Psychometric Labs",
                ServiceScope = "DiagnosticTest",
                AllocationType = "Percentage",
                ShareValue = 65m,
                IsActive = true,
                Notes = "Revenue allocated to accredited diagnostic centres and psychometric test labs.",
                UpdatedAtUtc = now
            },
            new()
            {
                Id = Guid.Parse("11111111-1111-1111-1111-111111111104"),
                Name = "Platform & Payment Ops Fee",
                StakeholderType = "PlatformFee",
                PartnerName = "PhoneDeAddict Digital Platform",
                ServiceScope = "All",
                AllocationType = "Percentage",
                ShareValue = 15m,
                IsActive = true,
                Notes = "Telehealth infrastructure, SMTP/OTP automation, HIPAA/DPDP audit storage & gateway charges.",
                UpdatedAtUtc = now
            }
        };
    }
}
