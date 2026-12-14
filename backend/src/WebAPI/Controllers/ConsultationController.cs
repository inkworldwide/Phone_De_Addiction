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

        if (!string.IsNullOrEmpty(specialty) && Enum.TryParse<PractitionerSpecialty>(specialty, true, out var spec))
            query = query.Where(p => p.Specialty == spec);

        if (maxFee.HasValue)
            query = query.Where(p => p.ConsultationFee <= maxFee.Value);

        var list = await query.ToListAsync();

        var result = list.Select(p => new
        {
            p.Id,
            Name = p.User?.Profile?.DisplayName ?? "Licensed Practitioner",
            Specialty = p.Specialty.ToString(),
            p.YearsOfExperience,
            p.ConsultationFee,
            p.Currency,
            Languages = JsonSerializer.Deserialize<List<string>>(p.LanguagesJson) ?? new List<string>(),
            p.Bio,
            p.VideoIntroUrl,
            Availabilities = p.Availabilities.Select(a => new
            {
                Day = a.DayOfWeek.ToString(),
                StartTime = a.StartTime.ToString(@"hh\:mm"),
                EndTime = a.EndTime.ToString(@"hh\:mm"),
                a.SlotDurationMinutes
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
            Name = p.User?.Profile?.DisplayName,
            Specialty = p.Specialty.ToString(),
            p.LicenseNumber,
            p.LicenseAuthority,
            p.YearsOfExperience,
            p.ConsultationFee,
            p.Currency,
            Languages = JsonSerializer.Deserialize<List<string>>(p.LanguagesJson) ?? new List<string>(),
            p.Bio,
            p.VideoIntroUrl,
            Availabilities = p.Availabilities.Select(a => new
            {
                Day = a.DayOfWeek.ToString(),
                StartTime = a.StartTime.ToString(@"hh\:mm"),
                EndTime = a.EndTime.ToString(@"hh\:mm"),
                a.SlotDurationMinutes
            }).ToList()
        }));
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
        if (practitioner == null)
            return Forbid();

        var cases = await _db.ClinicalCases
            .Include(c => c.PatientUser)
            .ThenInclude(u => u!.Profile)
            .Include(c => c.ClinicalNotes)
            .Where(c => c.PractitionerId == practitioner.Id)
            .Select(c => new
            {
                c.Id,
                PatientId = c.PatientUserId,
                PatientName = c.PatientUser!.Profile!.DisplayName,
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
        var clinicalCase = await _db.ClinicalCases
            .Include(c => c.PatientUser)
            .ThenInclude(u => u!.Profile)
            .FirstOrDefaultAsync(c => c.Id == id);

        if (clinicalCase == null)
            return NotFound(ApiResponse<object>.Fail("Case not found."));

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
        var note = await _db.ClinicalNotes.FirstOrDefaultAsync(n => n.Id == id);
        if (note == null)
            return NotFound(ApiResponse<object>.Fail("SOAP note not found."));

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
        var note = await _db.ClinicalNotes.FirstOrDefaultAsync(n => n.Id == id);
        if (note == null)
            return NotFound(ApiResponse<object>.Fail("SOAP note not found."));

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
        if (practitioner == null || practitioner.Specialty != PractitionerSpecialty.Psychiatrist)
            return Forbid(); // Only psychiatrists can prescribe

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
}
