using System.Globalization;
using System.Security.Claims;
using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PhoneDeAddiction.Application.Common;
using PhoneDeAddiction.Application.DTOs;
using PhoneDeAddiction.Domain.Entities;
using PhoneDeAddiction.Domain.Enums;
using PhoneDeAddiction.Infrastructure.Persistence;
using PhoneDeAddiction.WebAPI.Services;

namespace PhoneDeAddiction.WebAPI.Controllers;

[ApiController]
[Route("api/v1/consultations")]
public class ConsultationController : ControllerBase
{
    private readonly ApplicationDbContext _db;

    public ConsultationController(ApplicationDbContext db)
    {
        _db = db;
    }

    private static string FormatSpecialtyDisplay(PractitionerSpecialty spec, string? custom)
    {
        if (!string.IsNullOrWhiteSpace(custom)) return custom.Trim();
        return spec switch
        {
            PractitionerSpecialty.ClinicalPsychologist => "Clinical Psychologist",
            PractitionerSpecialty.Psychiatrist => "Psychiatrist",
            PractitionerSpecialty.ChildPsychologist => "Child & Adolescent Psychologist",
            PractitionerSpecialty.BehavioralAddictionCoach => "Behavioral Addiction Coach",
            _ => spec.ToString()
        };
    }

    [HttpGet("practitioners")]
    public async Task<ActionResult<ApiResponse<List<object>>>> GetPractitioners(
        [FromQuery] string? specialty = null,
        [FromQuery] string? language = null,
        [FromQuery] decimal? maxFee = null)
    {
        var query = _db.Practitioners
            .Include(p => p.User)
            .ThenInclude(u => u!.Profile)
            .Include(p => p.Availabilities.Where(a => a.IsActive))
            .Where(p => p.VerificationStatus == VerificationStatus.Verified);

        if (maxFee.HasValue)
            query = query.Where(p => p.ConsultationFee <= maxFee.Value);

        var list = await query
            .OrderBy(p => p.User!.Profile!.DisplayName)
            .ToListAsync();

        if (!string.IsNullOrWhiteSpace(specialty))
        {
            var specTrim = specialty.Trim();
            list = list
                .Where(p =>
                    FormatSpecialtyDisplay(p.Specialty, p.CustomSpecialty).Equals(specTrim, StringComparison.OrdinalIgnoreCase) ||
                    p.Specialty.ToString().Equals(specTrim.Replace(" ", ""), StringComparison.OrdinalIgnoreCase))
                .ToList();
        }

        var result = list.Select(p => new
        {
            p.Id,
            PractitionerUserId = p.UserId,
            Name = p.User?.Profile?.DisplayName ?? p.User?.Email ?? "Licensed Practitioner",
            Specialty = FormatSpecialtyDisplay(p.Specialty, p.CustomSpecialty),
            p.LicenseNumber,
            p.LicenseAuthority,
            p.YearsOfExperience,
            p.ConsultationFee,
            p.Currency,
            Languages = JsonSerializer.Deserialize<List<string>>(p.LanguagesJson) ?? new List<string>(),
            p.Bio,
            p.VideoIntroUrl,
            PhotoUrl = p.VideoIntroUrl,
            Availabilities = DoctorScheduleStore.GetOrInitSchedule(p.Id, p.Availabilities).WeeklyDays
                .Where(w => w.IsActive)
                .Select(w => new
                {
                    Day = w.Day,
                    StartTime = w.StartTime,
                    EndTime = w.EndTime,
                    SlotDurationMinutes = w.SlotDurationMinutes,
                    CustomSlots = w.CustomSlots
                }).ToList()
        }).ToList();

        return Ok(ApiResponse<List<object>>.Ok(result.Cast<object>().ToList()));
    }

    [HttpGet("practitioners/{id}")]
    public async Task<ActionResult<ApiResponse<object>>> GetPractitionerById(Guid id)
    {
        var p = await _db.Practitioners
            .Include(p => p.User)
            .ThenInclude(u => u!.Profile)
            .Include(p => p.Availabilities.Where(a => a.IsActive))
            .FirstOrDefaultAsync(p => p.Id == id);

        if (p == null)
            return NotFound(ApiResponse<object>.Fail("Practitioner not found."));

        return Ok(ApiResponse<object>.Ok(new
        {
            p.Id,
            PractitionerUserId = p.UserId,
            Name = p.User?.Profile?.DisplayName,
            Specialty = FormatSpecialtyDisplay(p.Specialty, p.CustomSpecialty),
            p.LicenseNumber,
            p.LicenseAuthority,
            p.YearsOfExperience,
            p.ConsultationFee,
            p.Currency,
            Languages = JsonSerializer.Deserialize<List<string>>(p.LanguagesJson) ?? new List<string>(),
            p.Bio,
            p.VideoIntroUrl,
            PhotoUrl = p.VideoIntroUrl,
            Availabilities = DoctorScheduleStore.GetOrInitSchedule(p.Id, p.Availabilities).WeeklyDays
                .Where(w => w.IsActive)
                .Select(w => new
                {
                    Day = w.Day,
                    StartTime = w.StartTime,
                    EndTime = w.EndTime,
                    SlotDurationMinutes = w.SlotDurationMinutes,
                    CustomSlots = w.CustomSlots
                }).ToList()
        }));
    }

    // --- DOCTOR SCHEDULE, CUSTOM SLOTS, BLOCKING & RESCHEDULE ---

    [HttpGet("practitioners/{id}/schedule")]
    public async Task<ActionResult<ApiResponse<DoctorScheduleConfigDto>>> GetPractitionerSchedule(Guid id)
    {
        var p = await _db.Practitioners
            .Include(x => x.Availabilities)
            .FirstOrDefaultAsync(x => x.Id == id);
        if (p == null)
            return NotFound(ApiResponse<DoctorScheduleConfigDto>.Fail("Practitioner not found."));

        var config = DoctorScheduleStore.GetOrInitSchedule(p.Id, p.Availabilities);
        return Ok(ApiResponse<DoctorScheduleConfigDto>.Ok(config));
    }

    [HttpGet("practitioners/{id}/slots")]
    public async Task<ActionResult<ApiResponse<DateSlotsResponseDto>>> GetPractitionerSlotsByDate(Guid id, [FromQuery] string? date = null)
    {
        var p = await _db.Practitioners
            .Include(x => x.Availabilities)
            .FirstOrDefaultAsync(x => x.Id == id);
        if (p == null)
            return NotFound(ApiResponse<DateSlotsResponseDto>.Fail("Practitioner not found."));

        var targetDate = string.IsNullOrWhiteSpace(date)
            ? DateOnly.FromDateTime(DateTime.UtcNow.AddHours(5.5)).ToString("yyyy-MM-dd")
            : date.Trim();

        var istOffset = TimeSpan.FromHours(5.5);
        var bookedAppts = await _db.Appointments
            .Where(a => a.PractitionerId == id && a.Status != AppointmentStatus.Cancelled)
            .Select(a => a.ScheduledStartUtc)
            .ToListAsync();

        var bookedTimes24 = bookedAppts
            .Select(utc => utc.Add(istOffset))
            .Where(ist => ist.ToString("yyyy-MM-dd") == targetDate)
            .Select(ist => ist.ToString("HH:mm"))
            .ToList();

        var result = DoctorScheduleStore.ComputeSlotsForDate(p.Id, targetDate, p.Availabilities, bookedTimes24);
        return Ok(ApiResponse<DateSlotsResponseDto>.Ok(result));
    }

    [Authorize]
    [HttpPut("practitioners/{id}/schedule")]
    public async Task<ActionResult<ApiResponse<DoctorScheduleConfigDto>>> UpdatePractitionerSchedule(
        Guid id,
        [FromBody] UpdatePractitionerScheduleRequest req)
    {
        var p = await _db.Practitioners
            .Include(x => x.Availabilities)
            .FirstOrDefaultAsync(x => x.Id == id);
        if (p == null)
            return NotFound(ApiResponse<DoctorScheduleConfigDto>.Fail("Practitioner not found."));

        if (!IsSuperAdmin() && p.UserId != GetUserId())
            return Forbid();

        var saved = DoctorScheduleStore.SaveWeeklySchedule(p.Id, req.WeeklyDays ?? new List<WeeklyDayScheduleDto>());

        // Sync active days back to PostgreSQL PractitionerAvailabilities
        _db.PractitionerAvailabilities.RemoveRange(p.Availabilities);
        foreach (var dayCfg in saved.WeeklyDays.Where(w => w.IsActive))
        {
            if (Enum.TryParse<DayOfWeek>(dayCfg.Day, true, out var dow))
            {
                var st = TimeSpan.TryParse(dayCfg.StartTime, out var sTs) ? sTs : new TimeSpan(10, 0, 0);
                var et = TimeSpan.TryParse(dayCfg.EndTime, out var eTs) ? eTs : new TimeSpan(17, 0, 0);
                if (et <= st) et = st.Add(TimeSpan.FromHours(1));
                await _db.PractitionerAvailabilities.AddAsync(new PractitionerAvailability
                {
                    PractitionerId = p.Id,
                    DayOfWeek = dow,
                    StartTime = st,
                    EndTime = et,
                    SlotDurationMinutes = dayCfg.SlotDurationMinutes,
                    IsActive = true
                });
            }
        }
        await _db.SaveChangesAsync();

        return Ok(ApiResponse<DoctorScheduleConfigDto>.Ok(saved, "Doctor weekly schedule & slots updated successfully."));
    }

    [Authorize]
    [HttpPost("practitioners/{id}/block")]
    public async Task<ActionResult<ApiResponse<BlockedScheduleEntryDto>>> BlockPractitionerSlot(
        Guid id,
        [FromBody] BlockSlotRequest req)
    {
        var p = await _db.Practitioners
            .Include(x => x.Availabilities)
            .FirstOrDefaultAsync(x => x.Id == id);
        if (p == null)
            return NotFound(ApiResponse<BlockedScheduleEntryDto>.Fail("Practitioner not found."));

        if (!IsSuperAdmin() && p.UserId != GetUserId())
            return Forbid();

        if (string.IsNullOrWhiteSpace(req.Date))
            return BadRequest(ApiResponse<BlockedScheduleEntryDto>.Fail("Block date (yyyy-MM-dd) is required."));

        var entry = DoctorScheduleStore.AddBlockedEntry(p.Id, p.Availabilities, req.Date, req.Slot, req.Reason);
        return Ok(ApiResponse<BlockedScheduleEntryDto>.Ok(entry, string.IsNullOrWhiteSpace(req.Slot)
            ? $"Blocked entire date {entry.Date}."
            : $"Blocked slot {entry.Slot} on {entry.Date}."));
    }

    [Authorize]
    [HttpDelete("practitioners/{id}/block/{blockId}")]
    public async Task<ActionResult<ApiResponse<object>>> UnblockPractitionerSlot(Guid id, string blockId)
    {
        var p = await _db.Practitioners.FirstOrDefaultAsync(x => x.Id == id);
        if (p == null)
            return NotFound(ApiResponse<object>.Fail("Practitioner not found."));

        if (!IsSuperAdmin() && p.UserId != GetUserId())
            return Forbid();

        var removed = DoctorScheduleStore.RemoveBlockedEntry(id, blockId);
        if (!removed)
            return NotFound(ApiResponse<object>.Fail("Blocked schedule entry not found."));

        return Ok(ApiResponse<object>.Ok(new { id, blockId }, "Date/slot unblocked successfully."));
    }

    [Authorize]
    [HttpPut("appointments/{id}/reschedule")]
    public async Task<ActionResult<ApiResponse<object>>> RescheduleAppointment(
        Guid id,
        [FromBody] RescheduleAppointmentRequest req)
    {
        var appt = await _db.Appointments
            .Include(a => a.Practitioner)
            .ThenInclude(p => p!.Availabilities)
            .FirstOrDefaultAsync(a => a.Id == id);

        if (appt == null)
            return NotFound(ApiResponse<object>.Fail("Appointment not found."));

        var callerId = GetUserId();
        if (!IsSuperAdmin() && appt.PatientUserId != callerId && appt.Practitioner?.UserId != callerId)
            return Forbid();

        if (appt.Status == AppointmentStatus.Cancelled || appt.Status == AppointmentStatus.Completed)
            return BadRequest(ApiResponse<object>.Fail("Cancelled or completed appointments cannot be rescheduled."));

        var istOffset = TimeSpan.FromHours(5.5);
        var targetIst = req.NewScheduledStartUtc.Add(istOffset);
        var targetDate = targetIst.ToString("yyyy-MM-dd");
        var targetTime24 = targetIst.ToString("HH:mm");

        var slotsResp = DoctorScheduleStore.ComputeSlotsForDate(
            appt.PractitionerId,
            targetDate,
            appt.Practitioner?.Availabilities,
            Array.Empty<string>());

        if (slotsResp.IsDateBlocked)
            return BadRequest(ApiResponse<object>.Fail($"Doctor has blocked {targetDate}: {slotsResp.BlockReason}"));

        var matchedBlocked = slotsResp.Slots.FirstOrDefault(s => s.Time == targetTime24 && s.Status == "Blocked");
        if (matchedBlocked != null)
            return BadRequest(ApiResponse<object>.Fail($"Slot {matchedBlocked.Label} on {targetDate} is blocked: {matchedBlocked.Reason}"));

        appt.ScheduledStartUtc = req.NewScheduledStartUtc;
        appt.ScheduledEndUtc = req.NewScheduledStartUtc.AddMinutes(appt.DurationMinutes);
        appt.Status = AppointmentStatus.Confirmed;
        await _db.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new
        {
            appt.Id,
            appt.ScheduledStartUtc,
            appt.ScheduledEndUtc,
            Status = appt.Status.ToString()
        }, "Appointment rescheduled successfully."));
    }

    [Authorize]
    [HttpPost("book")]
    public async Task<ActionResult<ApiResponse<object>>> BookAppointment([FromBody] BookAppointmentRequest req)
    {
        var patientId = GetUserId();
        var practitioner = await _db.Practitioners.FirstOrDefaultAsync(p => p.Id == req.PractitionerId);
        if (practitioner == null)
            return NotFound(ApiResponse<object>.Fail("Practitioner not found."));

        var appointment = new Appointment
        {
            PatientUserId = patientId,
            PractitionerId = req.PractitionerId,
            ScheduledStartUtc = req.ScheduledStartUtc,
            ScheduledEndUtc = req.ScheduledStartUtc.AddMinutes(req.DurationMinutes),
            DurationMinutes = req.DurationMinutes,
            Status = AppointmentStatus.Confirmed,
            RoomToken = Guid.NewGuid().ToString("N"),
            MeetingUrl = $"https://meet.phonedetox.org/room/{Guid.NewGuid().ToString("N")[..12]}"
        };

        // Create clinical case if it doesn't already exist
        var existingCase = await _db.ClinicalCases
            .FirstOrDefaultAsync(c => c.PatientUserId == patientId && c.PractitionerId == req.PractitionerId);

        if (existingCase == null)
        {
            existingCase = new ClinicalCase
            {
                PatientUserId = patientId,
                PractitionerId = req.PractitionerId,
                CaseTitle = "Digital Screen De-Addiction Intake Case",
                Status = "ActiveTherapy"
            };
            await _db.ClinicalCases.AddAsync(existingCase);
        }

        await _db.Appointments.AddAsync(appointment);
        await _db.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new
        {
            appointment.Id,
            appointment.ScheduledStartUtc,
            appointment.DurationMinutes,
            appointment.Status,
            appointment.MeetingUrl
        }, "Consultation booked successfully. Meeting link generated."));
    }

    [Authorize]
    [HttpGet("appointments")]
    public async Task<ActionResult<ApiResponse<List<object>>>> GetMyAppointments()
    {
        var userId = GetUserId();
        var appointments = await _db.Appointments
            .Include(a => a.Practitioner)
            .ThenInclude(p => p!.User)
            .ThenInclude(u => u!.Profile)
            .Include(a => a.PatientUser)
            .ThenInclude(u => u!.Profile)
            .Where(a => a.PatientUserId == userId || a.Practitioner!.UserId == userId)
            .OrderBy(a => a.ScheduledStartUtc)
            .Select(a => new
            {
                a.Id,
                PractitionerName = a.Practitioner!.User!.Profile!.DisplayName,
                PractitionerSpecialty = a.Practitioner.Specialty.ToString(),
                PatientName = a.PatientUser!.Profile!.DisplayName,
                a.ScheduledStartUtc,
                a.ScheduledEndUtc,
                a.DurationMinutes,
                Status = a.Status.ToString(),
                a.MeetingUrl
            })
            .ToListAsync();

        return Ok(ApiResponse<List<object>>.Ok(appointments.Cast<object>().ToList()));
    }

    [Authorize]
    [HttpPost("{id}/join")]
    public async Task<ActionResult<ApiResponse<object>>> JoinSession(Guid id)
    {
        var appt = await _db.Appointments
            .Include(a => a.Practitioner)
            .ThenInclude(p => p!.User)
            .FirstOrDefaultAsync(a => a.Id == id);

        if (appt == null)
            return NotFound(ApiResponse<object>.Fail("Appointment not found."));

        var callerId = GetUserId();
        if (!IsSuperAdmin() && appt.PatientUserId != callerId && appt.Practitioner?.UserId != callerId)
            return Forbid();

        return Ok(ApiResponse<object>.Ok(new
        {
            appt.Id,
            appt.RoomToken,
            appt.MeetingUrl,
            Status = appt.Status.ToString(),
            IsWaitingRoom = appt.Status == AppointmentStatus.WaitingRoom,
            appt.IsMultiPartyParentAllowed
        }, "WebRTC consultation session credentials granted."));
    }

    // --- CLINICIAN EMR & SOAP NOTE ENDPOINTS ---

    [Authorize]
    [HttpGet("/api/v1/clinical/cases")]
    public async Task<ActionResult<ApiResponse<List<object>>>> GetClinicalCases()
    {
        var userId = GetUserId();
        var practitioner = await _db.Practitioners.FirstOrDefaultAsync(p => p.UserId == userId);
        var isAdmin = IsSuperAdmin();
        if (practitioner == null && !isAdmin)
            return Forbid();

        var query = _db.ClinicalCases
            .Include(c => c.PatientUser)
            .ThenInclude(u => u!.Profile)
            .Include(c => c.ClinicalNotes)
            .AsQueryable();

        if (!isAdmin && practitioner != null)
        {
            query = query.Where(c => c.PractitionerId == practitioner.Id);
        }

        var cases = await query
            .Select(c => new
            {
                c.Id,
                PatientId = c.PatientUserId,
                PatientName = c.PatientUser!.Profile!.DisplayName,
                c.PractitionerId,
                c.CaseTitle,
                c.Status,
                NotesCount = c.ClinicalNotes.Count,
                LastUpdatedUtc = c.UpdatedAtUtc ?? c.CreatedAtUtc
            })
            .ToListAsync();

        return Ok(ApiResponse<List<object>>.Ok(cases.Cast<object>().ToList()));
    }

    [Authorize]
    [HttpGet("/api/v1/clinical/cases/{id}/intake-brief")]
    public async Task<ActionResult<ApiResponse<object>>> GetIntakeBrief(Guid id)
    {
        var userId = GetUserId();
        var practitioner = await _db.Practitioners.FirstOrDefaultAsync(p => p.UserId == userId);
        if (practitioner == null && !IsSuperAdmin())
            return Forbid();

        var clinicalCase = await _db.ClinicalCases
            .Include(c => c.PatientUser)
            .ThenInclude(u => u!.Profile)
            .FirstOrDefaultAsync(c => c.Id == id);

        if (clinicalCase == null)
            return NotFound(ApiResponse<object>.Fail("Case not found."));

        if (!IsSuperAdmin() && clinicalCase.PractitionerId != practitioner!.Id)
            return Forbid();

        var assessmentResults = await _db.AssessmentResults
            .Where(r => r.UserId == clinicalCase.PatientUserId)
            .OrderByDescending(r => r.CreatedAtUtc)
            .Take(6)
            .Select(r => new
            {
                Code = r.AssessmentCode.ToString(),
                r.TotalScore,
                r.MaxPossibleScore,
                Severity = r.Severity.ToString(),
                r.SeverityLabel,
                r.ClinicalInterpretation,
                r.RequiresImmediateReview,
                Date = r.CreatedAtUtc
            })
            .ToListAsync();

        return Ok(ApiResponse<object>.Ok(new
        {
            CaseId = clinicalCase.Id,
            PatientName = clinicalCase.PatientUser?.Profile?.DisplayName,
            IsAnonymous = clinicalCase.PatientUser?.Profile?.IsAnonymous ?? false,
            Gender = clinicalCase.PatientUser?.Profile?.GenderIdentity,
            IntakeAssessmentBriefs = assessmentResults,
            GeneratedAtUtc = DateTime.UtcNow
        }, "Automated 1-Page Pre-Session Intake Brief generated."));
    }

    [Authorize]
    [HttpPost("/api/v1/clinical/cases/{id}/soap")]
    public async Task<ActionResult<ApiResponse<object>>> CreateSoapNote(Guid id, [FromBody] SoapNoteRequest req)
    {
        var userId = GetUserId();
        var practitioner = await _db.Practitioners.FirstOrDefaultAsync(p => p.UserId == userId);
        if (practitioner == null)
            return Forbid();

        var clinicalCase = await _db.ClinicalCases.FirstOrDefaultAsync(c => c.Id == id);
        if (clinicalCase == null)
            return NotFound(ApiResponse<object>.Fail("Clinical case not found."));

        if (clinicalCase.PractitionerId != practitioner.Id)
            return Forbid();

        var note = new ClinicalNote
        {
            ClinicalCaseId = id,
            PractitionerId = practitioner.Id,
            Subjective = req.Subjective,
            Objective = req.Objective,
            Assessment = req.Assessment,
            Plan = req.Plan,
            IsSigned = false
        };

        await _db.ClinicalNotes.AddAsync(note);
        await _db.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new { note.Id, note.IsSigned }, "SOAP clinical note drafted successfully."));
    }

    [Authorize]
    [HttpPut("/api/v1/clinical/soap/{id}/sign")]
    public async Task<ActionResult<ApiResponse<object>>> SignSoapNote(Guid id, [FromBody] SignSoapNoteRequest req)
    {
        var userId = GetUserId();
        var practitioner = await _db.Practitioners.FirstOrDefaultAsync(p => p.UserId == userId);
        if (practitioner == null)
            return Forbid();

        var note = await _db.ClinicalNotes
            .Include(n => n.ClinicalCase)
            .FirstOrDefaultAsync(n => n.Id == id);
        if (note == null)
            return NotFound(ApiResponse<object>.Fail("SOAP note not found."));

        if (note.PractitionerId != practitioner.Id && note.ClinicalCase?.PractitionerId != practitioner.Id)
            return Forbid();

        if (note.IsSigned)
            return BadRequest(ApiResponse<object>.Fail("Note is already signed and locked. Add an addendum for changes."));

        note.IsSigned = true;
        note.SignedAtUtc = DateTime.UtcNow;
        note.SignatureThumbprint = req.SignatureThumbprint;

        await _db.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new { note.Id, note.IsSigned, note.SignedAtUtc }, "SOAP note cryptographically signed and locked."));
    }

    [Authorize]
    [HttpPost("/api/v1/clinical/soap/{id}/addendum")]
    public async Task<ActionResult<ApiResponse<object>>> AddSoapAddendum(Guid id, [FromBody] AddendumRequest req)
    {
        var userId = GetUserId();
        var practitioner = await _db.Practitioners.FirstOrDefaultAsync(p => p.UserId == userId);
        if (practitioner == null)
            return Forbid();

        var note = await _db.ClinicalNotes
            .Include(n => n.ClinicalCase)
            .FirstOrDefaultAsync(n => n.Id == id);
        if (note == null)
            return NotFound(ApiResponse<object>.Fail("SOAP note not found."));

        if (note.PractitionerId != practitioner.Id && note.ClinicalCase?.PractitionerId != practitioner.Id)
            return Forbid();

        if (!note.IsSigned)
            return BadRequest(ApiResponse<object>.Fail("Only signed and locked notes require addenda. You can edit draft notes directly."));

        note.AddendumText = (note.AddendumText != null ? note.AddendumText + "\n---\n" : "") + req.AddendumText;
        note.AddendumCreatedAtUtc = DateTime.UtcNow;

        await _db.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new { note.Id, note.AddendumCreatedAtUtc }, "Addendum attached to locked SOAP record."));
    }

    [Authorize]
    [HttpPost("/api/v1/clinical/prescriptions")]
    public async Task<ActionResult<ApiResponse<object>>> IssuePrescription([FromBody] PrescriptionRequest req)
    {
        var userId = GetUserId();
        var practitioner = await _db.Practitioners.FirstOrDefaultAsync(p => p.UserId == userId);
        if (practitioner == null)
            return Forbid();

        var clinicalCase = await _db.ClinicalCases.FirstOrDefaultAsync(c => c.Id == req.ClinicalCaseId);
        if (clinicalCase == null)
            return NotFound(ApiResponse<object>.Fail("Clinical case not found."));

        if (clinicalCase.PractitionerId != practitioner.Id)
            return Forbid();

        var prescription = new Prescription
        {
            ClinicalCaseId = req.ClinicalCaseId,
            PrescribedByPractitionerId = practitioner.Id,
            MedicationsJson = req.MedicationsJson,
            Instructions = req.Instructions,
            ValidUntilUtc = DateTime.UtcNow.AddDays(req.ValidDays),
            DigitalSignature = $"SIGN_{practitioner.LicenseNumber}_{DateTime.UtcNow:yyyyMMddHHmmss}"
        };

        await _db.Prescriptions.AddAsync(prescription);
        await _db.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new { prescription.Id, prescription.ValidUntilUtc }, "Digital E-Prescription signed and issued."));
    }

    private Guid GetUserId()
    {
        var idStr = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        return Guid.TryParse(idStr, out var id) ? id : Guid.Empty;
    }

    private bool IsSuperAdmin()
    {
        return User.IsInRole("SuperAdmin") || User.IsInRole("SuperAdministrator");
    }
}

public record UpdatePractitionerScheduleRequest(List<WeeklyDayScheduleDto> WeeklyDays);
public record BlockSlotRequest(string Date, string? Slot = null, string? Reason = null);
public record RescheduleAppointmentRequest(DateTime NewScheduledStartUtc, string? Reason = null);
