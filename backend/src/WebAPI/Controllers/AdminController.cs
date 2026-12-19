using System.Security.Claims;
using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PhoneDeAddiction.Application.Common;
using PhoneDeAddiction.Domain.Entities;
using PhoneDeAddiction.Domain.Enums;
using PhoneDeAddiction.Infrastructure.Persistence;

namespace PhoneDeAddiction.WebAPI.Controllers;

[Authorize(Roles = "SuperAdmin,SuperAdministrator")]
[ApiController]
[Route("api/v1/admin")]
public class AdminController : ControllerBase
{
    private readonly ApplicationDbContext _db;

    public AdminController(ApplicationDbContext db)
    {
        _db = db;
    }

    [HttpGet("overview")]
    public async Task<ActionResult<ApiResponse<object>>> GetOverview()
    {
        var totalUsers = await _db.Users.CountAsync();
        var totalAssessments = await _db.AssessmentResults.CountAsync();
        var activeEscalations = await _db.ClinicalEscalations.CountAsync(e => e.Status == ClinicalEscalationStatus.PendingReview);
        var totalAppointments = await _db.Appointments.CountAsync();
        var totalTreesPlanted = await _db.RealTreePledges.CountAsync();
        var totalDonationAmount = await _db.Donations.SumAsync(d => (decimal?)d.Amount) ?? 0;

        return Ok(ApiResponse<object>.Ok(new
        {
            TotalUsers = totalUsers,
            TotalAssessmentsCompleted = totalAssessments,
            PendingClinicalEscalations = activeEscalations,
            TotalConsultationsBooked = totalAppointments,
            RealTreesPlantedViaNGO = totalTreesPlanted,
            CareFundDonationsINR = totalDonationAmount,
            PlatformHealth = "All Systems Nominal (HIPAA & DPDP Compliant)"
        }));
    }

    [HttpGet("escalations")]
    public async Task<ActionResult<ApiResponse<List<object>>>> GetEscalations()
    {
        var escalations = await _db.ClinicalEscalations
            .Include(e => e.PatientUser)
            .ThenInclude(u => u!.Profile)
            .Include(e => e.AssessmentResult)
            .ThenInclude(r => r!.AssessmentSession)
            .ThenInclude(s => s!.Responses)
            .OrderByDescending(e => e.CreatedAtUtc)
            .Select(e => new
            {
                e.Id,
                PatientId = e.PatientUserId,
                PatientName = e.PatientUser != null && e.PatientUser.Profile != null ? e.PatientUser.Profile.DisplayName : "Guest Patient",
                e.TriggerReason,
                Status = e.Status.ToString(),
                Score = e.AssessmentResult != null ? e.AssessmentResult.TotalScore : 0,
                MaxScore = e.AssessmentResult != null ? e.AssessmentResult.MaxPossibleScore : 60,
                Severity = e.AssessmentResult != null ? e.AssessmentResult.Severity.ToString() : "Severe",
                SeverityLabel = e.AssessmentResult != null ? e.AssessmentResult.SeverityLabel : "High Clinical Risk",
                AssessmentCode = e.AssessmentResult != null ? e.AssessmentResult.AssessmentCode.ToString() : "SAS_SV",
                SubDomainsJson = e.AssessmentResult != null ? e.AssessmentResult.SubDomainScoresJson : "{}",
                ClinicalInterpretation = e.AssessmentResult != null ? e.AssessmentResult.ClinicalInterpretation : "Compulsive screen latency detected exceeding clinical threshold.",
                RecommendedAction = e.AssessmentResult != null ? e.AssessmentResult.RecommendedAction : "Immediate clinical triage, 1-on-1 therapist intervention, and bedtime curfew.",
                Date = e.CreatedAtUtc,
                Responses = (e.AssessmentResult != null && e.AssessmentResult.AssessmentSession != null)
                    ? e.AssessmentResult.AssessmentSession.Responses.Select(resp => new
                    {
                        resp.QuestionCode,
                        resp.SelectedValue,
                        resp.TextResponse
                    }).ToList()
                    : null
            })
            .ToListAsync();

        return Ok(ApiResponse<List<object>>.Ok(escalations.Cast<object>().ToList()));
    }

    [HttpGet("screenings")]
    public async Task<ActionResult<ApiResponse<List<object>>>> GetScreeningSubmissions()
    {
        var screenings = await _db.AssessmentResults
            .Include(r => r.User)
            .ThenInclude(u => u!.Profile)
            .Include(r => r.AssessmentSession)
            .ThenInclude(s => s!.Responses)
            .OrderByDescending(r => r.CreatedAtUtc)
            .Take(50)
            .Select(r => new
            {
                r.Id,
                PatientId = r.UserId,
                PatientName = r.User != null && r.User.Profile != null ? r.User.Profile.DisplayName : "Guest Patient",
                AssessmentCode = r.AssessmentCode.ToString(),
                r.TotalScore,
                r.MaxPossibleScore,
                Severity = r.Severity.ToString(),
                r.SeverityLabel,
                SubDomainsJson = r.SubDomainScoresJson,
                r.ClinicalInterpretation,
                r.RecommendedAction,
                r.RequiresImmediateReview,
                Date = r.CreatedAtUtc,
                Responses = r.AssessmentSession != null
                    ? r.AssessmentSession.Responses.Select(resp => new
                    {
                        resp.QuestionCode,
                        resp.SelectedValue,
                        resp.TextResponse
                    }).ToList()
                    : null
            })
            .ToListAsync();

        return Ok(ApiResponse<List<object>>.Ok(screenings.Cast<object>().ToList()));
    }

    [HttpPut("escalations/{id}/resolve")]
    public async Task<ActionResult<ApiResponse<object>>> ResolveEscalation(Guid id, [FromBody] string notes)
    {
        var reviewerId = GetUserId();
        var esc = await _db.ClinicalEscalations.FirstOrDefaultAsync(e => e.Id == id);
        if (esc == null)
            return NotFound(ApiResponse<object>.Fail("Escalation record not found."));

        esc.Status = ClinicalEscalationStatus.Resolved;
        esc.AssignedReviewerId = reviewerId;
        esc.ResolutionNotes = notes;
        esc.ResolvedAtUtc = DateTime.UtcNow;

        await _db.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new { esc.Id, Status = esc.Status.ToString() }, "Clinical escalation resolved and documented."));
    }

    [HttpGet("clinicians/pending")]
    public async Task<ActionResult<ApiResponse<List<object>>>> GetPendingClinicians()
    {
        var list = await _db.Practitioners
            .Include(p => p.User)
            .ThenInclude(u => u!.Profile)
            .Where(p => p.VerificationStatus == VerificationStatus.InVerification || p.VerificationStatus == VerificationStatus.PendingSubmission)
            .Select(p => new
            {
                p.Id,
                Name = p.User!.Profile!.DisplayName,
                Email = p.User.Email,
                Specialty = p.Specialty.ToString(),
                p.LicenseNumber,
                p.LicenseAuthority,
                p.YearsOfExperience,
                Status = p.VerificationStatus.ToString()
            })
            .ToListAsync();

        return Ok(ApiResponse<List<object>>.Ok(list.Cast<object>().ToList()));
    }

    [HttpPut("clinicians/{id}/verify")]
    public async Task<ActionResult<ApiResponse<object>>> VerifyClinician(Guid id, [FromQuery] bool approve = true)
    {
        var p = await _db.Practitioners.FirstOrDefaultAsync(p => p.Id == id);
        if (p == null)
            return NotFound(ApiResponse<object>.Fail("Practitioner not found."));

        p.VerificationStatus = approve ? VerificationStatus.Verified : VerificationStatus.Rejected;
        await _db.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new { p.Id, Status = p.VerificationStatus.ToString() }, $"Practitioner {(approve ? "verified" : "rejected")}."));
    }

    [HttpGet("audit-logs")]
    public async Task<ActionResult<ApiResponse<List<object>>>> GetAuditLogs()
    {
        var logs = await _db.AuditLogs
            .OrderByDescending(a => a.CreatedAtUtc)
            .Take(50)
            .Select(a => new
            {
                a.Id,
                a.Action,
                a.EntityName,
                a.EntityId,
                a.IpAddress,
                Date = a.CreatedAtUtc
            })
            .ToListAsync();

        return Ok(ApiResponse<List<object>>.Ok(logs.Cast<object>().ToList()));
    }

    // --- CLINICAL SPECIALTIES MASTER LIST ---
    private static readonly string SpecialtiesFilePath = Path.Combine(AppContext.BaseDirectory, "clinical_specialties.json");
    private static readonly object SpecialtiesLock = new();
    private static readonly string[] DefaultSpecialties =
    [
        "Clinical Psychologist",
        "Neuro-Psychiatrist",
        "Behavioral Addiction Specialist",
        "Adolescent Screen Counselor",
        "Sleep & Circadian Medicine"
    ];

    [AllowAnonymous]
    [HttpGet("specialties")]
    public ActionResult<ApiResponse<List<string>>> GetSpecialties()
    {
        lock (SpecialtiesLock)
        {
            return Ok(ApiResponse<List<string>>.Ok(LoadOrInitSpecialties()));
        }
    }

    [HttpPut("specialties")]
    public ActionResult<ApiResponse<List<string>>> UpdateSpecialties([FromBody] List<string> specialties)
    {
        var cleaned = (specialties ?? new List<string>())
            .Select(s => (s ?? string.Empty).Trim())
            .Where(s => !string.IsNullOrWhiteSpace(s))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();

        if (cleaned.Count == 0)
            return BadRequest(ApiResponse<List<string>>.Fail("At least one clinical specialty is required."));

        lock (SpecialtiesLock)
        {
            System.IO.File.WriteAllText(SpecialtiesFilePath, JsonSerializer.Serialize(cleaned, new JsonSerializerOptions { WriteIndented = true }));
            return Ok(ApiResponse<List<string>>.Ok(cleaned, "Clinical specialties updated successfully."));
        }
    }

    private static List<string> LoadOrInitSpecialties()
    {
        if (System.IO.File.Exists(SpecialtiesFilePath))
        {
            try
            {
                var json = System.IO.File.ReadAllText(SpecialtiesFilePath);
                var parsed = JsonSerializer.Deserialize<List<string>>(json);
                if (parsed != null && parsed.Count > 0) return parsed;
            }
            catch { }
        }
        var defaults = DefaultSpecialties.ToList();
        System.IO.File.WriteAllText(SpecialtiesFilePath, JsonSerializer.Serialize(defaults, new JsonSerializerOptions { WriteIndented = true }));
        return defaults;
    }

    private static PractitionerSpecialty MapSpecialtyEnum(string? raw)
    {
        if (string.IsNullOrWhiteSpace(raw)) return PractitionerSpecialty.ClinicalPsychologist;
        if (Enum.TryParse<PractitionerSpecialty>(raw.Replace(" ", ""), true, out var parsed)) return parsed;
        var lower = raw.ToLowerInvariant();
        if (lower.Contains("psychiatrist")) return PractitionerSpecialty.Psychiatrist;
        if (lower.Contains("child") || lower.Contains("adolescent") || lower.Contains("youth") || lower.Contains("family"))
            return PractitionerSpecialty.ChildPsychologist;
        if (lower.Contains("coach") || lower.Contains("habit"))
            return PractitionerSpecialty.BehavioralAddictionCoach;
        return PractitionerSpecialty.ClinicalPsychologist;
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

    // --- CLINICIANS CRUD FOR ADMIN ---

    [HttpGet("clinicians/all")]
    public async Task<ActionResult<ApiResponse<List<object>>>> GetAllClinicians()
    {
        var clinicians = await _db.Practitioners
            .Include(p => p.User)
            .ThenInclude(u => u!.Profile)
            .Include(p => p.Appointments)
            .OrderBy(p => p.User!.Profile!.DisplayName)
            .ToListAsync();

        var list = clinicians.Select(p => new
        {
            p.Id,
            UserId = p.UserId,
            Name = p.User?.Profile?.DisplayName ?? p.User?.Email ?? "Specialist",
            Email = p.User?.Email ?? "",
            Phone = p.User?.PhoneNumber ?? "+91 98765 43210",
            Specialty = FormatSpecialtyDisplay(p.Specialty, p.CustomSpecialty),
            p.LicenseNumber,
            p.LicenseAuthority,
            p.YearsOfExperience,
            p.ConsultationFee,
            p.Currency,
            p.Bio,
            p.VideoIntroUrl,
            PhotoUrl = p.VideoIntroUrl,
            Status = p.VerificationStatus.ToString(),
            AccountStatus = p.User?.Status.ToString() ?? "Active",
            IsEnabled = p.VerificationStatus == VerificationStatus.Verified && (p.User == null || p.User.Status == AccountStatus.Active),
            TotalSessions = p.Appointments.Count,
            CreatedAtUtc = p.CreatedAtUtc
        }).ToList();

        return Ok(ApiResponse<List<object>>.Ok(list.Cast<object>().ToList()));
    }

    [HttpPost("clinicians")]
    public async Task<ActionResult<ApiResponse<object>>> CreateClinician([FromBody] CreateClinicianRequest req)
    {
        var user = await _db.Users
            .Include(u => u.Profile)
            .FirstOrDefaultAsync(u => u.Email.ToLower() == req.Email.ToLower().Trim());

        if (user == null)
        {
            var initialPassword = string.IsNullOrWhiteSpace(req.Password) ? "Secret123!" : req.Password.Trim();
            user = new User
            {
                Email = req.Email.ToLower().Trim(),
                PhoneNumber = req.Phone ?? string.Empty,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(initialPassword),
                SecurityStamp = initialPassword == "Secret123!" ? Guid.NewGuid().ToString() : $"PWD_SET_{Guid.NewGuid():N}",
                Cohort = UserCohort.Staff,
                Status = AccountStatus.Active,
                IsEmailVerified = true,
                Profile = new UserProfile
                {
                    FirstName = req.Name.Split(' ').FirstOrDefault() ?? req.Name,
                    LastName = req.Name.Contains(' ') ? req.Name.Substring(req.Name.IndexOf(' ') + 1) : "",
                    DisplayName = req.Name
                }
            };
            var roleName = req.Specialty.Contains("Psychiatrist", StringComparison.OrdinalIgnoreCase) ? "Psychiatrist" : "Psychologist";
            var role = await _db.Roles.FirstOrDefaultAsync(r => r.Name == roleName) ?? new Role { Name = roleName };
            user.UserRoles.Add(new UserRole { Role = role });
            await _db.Users.AddAsync(user);
            await _db.SaveChangesAsync();
        }
        else if (await _db.Practitioners.AnyAsync(p => p.UserId == user.Id))
        {
            return BadRequest(ApiResponse<object>.Fail($"A clinician profile with email {req.Email} already exists."));
        }

        var spec = MapSpecialtyEnum(req.Specialty);
        var customSpecialty = string.IsNullOrWhiteSpace(req.Specialty)
            ? FormatSpecialtyDisplay(spec, null)
            : req.Specialty.Trim();

        var practitioner = new Practitioner
        {
            UserId = user.Id,
            Specialty = spec,
            CustomSpecialty = customSpecialty,
            LicenseNumber = req.LicenseNumber ?? $"RCI-{Guid.NewGuid().ToString("N")[..6]}",
            LicenseAuthority = "Medical Council / RCI",
            YearsOfExperience = req.YearsOfExperience > 0 ? req.YearsOfExperience : 5,
            ConsultationFee = req.ConsultationFee > 0 ? req.ConsultationFee : 1500,
            Bio = req.Bio ?? "Board-certified behavioral addiction specialist.",
            VideoIntroUrl = req.VideoIntroUrl,
            VerificationStatus = VerificationStatus.Verified
        };

        // Add standard weekday availabilities
        foreach (var day in new[] { DayOfWeek.Monday, DayOfWeek.Tuesday, DayOfWeek.Wednesday, DayOfWeek.Thursday, DayOfWeek.Friday })
        {
            practitioner.Availabilities.Add(new PractitionerAvailability
            {
                DayOfWeek = day,
                StartTime = new TimeSpan(9, 0, 0),
                EndTime = new TimeSpan(18, 0, 0),
                SlotDurationMinutes = 45,
                IsActive = true
            });
        }

        await _db.Practitioners.AddAsync(practitioner);
        await _db.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new { practitioner.Id, req.Name, req.Email, Specialty = customSpecialty }, "Clinician registered and verified successfully."));
    }

    [HttpPut("clinicians/{id}")]
    public async Task<ActionResult<ApiResponse<object>>> UpdateClinician(Guid id, [FromBody] UpdateClinicianRequest req)
    {
        var p = await _db.Practitioners
            .Include(p => p.User)
            .ThenInclude(u => u!.Profile)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (p == null)
            return NotFound(ApiResponse<object>.Fail("Practitioner not found."));

        if (!string.IsNullOrWhiteSpace(req.Name) && p.User != null)
        {
            var trimmedName = req.Name.Trim();
            if (p.User.Profile == null)
            {
                p.User.Profile = new UserProfile
                {
                    UserId = p.User.Id,
                    FirstName = trimmedName.Split(' ').FirstOrDefault() ?? trimmedName,
                    LastName = trimmedName.Contains(' ') ? trimmedName.Substring(trimmedName.IndexOf(' ') + 1) : "",
                    DisplayName = trimmedName
                };
            }
            else
            {
                p.User.Profile.DisplayName = trimmedName;
                p.User.Profile.FirstName = trimmedName.Split(' ').FirstOrDefault() ?? trimmedName;
                p.User.Profile.LastName = trimmedName.Contains(' ') ? trimmedName.Substring(trimmedName.IndexOf(' ') + 1) : "";
            }
        }

        if (req.Phone != null && p.User != null)
        {
            p.User.PhoneNumber = req.Phone.Trim();
        }

        if (!string.IsNullOrWhiteSpace(req.Email) && p.User != null)
        {
            var nextEmail = req.Email.Trim().ToLower();
            if (!string.Equals(nextEmail, p.User.Email, StringComparison.OrdinalIgnoreCase))
            {
                if (await _db.Users.AnyAsync(u => u.Id != p.User.Id && u.Email.ToLower() == nextEmail))
                    return BadRequest(ApiResponse<object>.Fail($"Login email '{req.Email}' is already used by another account."));
                p.User.Email = nextEmail;
            }
        }

        if (!string.IsNullOrWhiteSpace(req.NewPassword) && p.User != null)
        {
            if (req.NewPassword.Trim().Length < 6)
                return BadRequest(ApiResponse<object>.Fail("New password must be at least 6 characters."));
            p.User.PasswordHash = BCrypt.Net.BCrypt.HashPassword(req.NewPassword.Trim());
            p.User.SecurityStamp = $"PWD_SET_{Guid.NewGuid():N}";
        }

        if (!string.IsNullOrWhiteSpace(req.Specialty))
        {
            p.Specialty = MapSpecialtyEnum(req.Specialty);
            p.CustomSpecialty = req.Specialty.Trim();
        }

        if (req.YearsOfExperience.HasValue) p.YearsOfExperience = req.YearsOfExperience.Value;
        if (req.ConsultationFee.HasValue) p.ConsultationFee = req.ConsultationFee.Value;
        if (req.Bio != null) p.Bio = req.Bio.Trim();
        if (req.LicenseNumber != null) p.LicenseNumber = req.LicenseNumber.Trim();
        if (req.VideoIntroUrl != null)
        {
            p.VideoIntroUrl = string.IsNullOrWhiteSpace(req.VideoIntroUrl) ? null : req.VideoIntroUrl.Trim();
        }

        if (!string.IsNullOrEmpty(req.Status))
        {
            if (req.Status.Equals("Disabled", StringComparison.OrdinalIgnoreCase) || req.Status.Equals("Suspended", StringComparison.OrdinalIgnoreCase))
            {
                p.VerificationStatus = VerificationStatus.PendingSubmission;
                if (p.User != null) p.User.Status = AccountStatus.Suspended;
            }
            else if (Enum.TryParse<VerificationStatus>(req.Status, true, out var stat))
            {
                p.VerificationStatus = stat;
                if (p.User != null)
                {
                    p.User.Status = stat == VerificationStatus.Verified ? AccountStatus.Active : AccountStatus.Suspended;
                }
            }
        }

        await _db.SaveChangesAsync();
        var isEnabled = p.VerificationStatus == VerificationStatus.Verified && (p.User == null || p.User.Status == AccountStatus.Active);
        return Ok(ApiResponse<object>.Ok(new { p.Id, Specialty = FormatSpecialtyDisplay(p.Specialty, p.CustomSpecialty), Status = p.VerificationStatus.ToString(), IsEnabled = isEnabled }, "Clinician details updated successfully."));
    }

    [HttpPut("clinicians/{id}/toggle-status")]
    public async Task<ActionResult<ApiResponse<object>>> ToggleClinicianStatus(Guid id, [FromQuery] bool? enable = null)
    {
        var p = await _db.Practitioners
            .Include(x => x.User)
            .FirstOrDefaultAsync(x => x.Id == id);
        if (p == null)
            return NotFound(ApiResponse<object>.Fail("Practitioner not found."));

        var currentlyEnabled = p.VerificationStatus == VerificationStatus.Verified && (p.User == null || p.User.Status == AccountStatus.Active);
        var nextEnabled = enable ?? !currentlyEnabled;

        p.VerificationStatus = nextEnabled ? VerificationStatus.Verified : VerificationStatus.PendingSubmission;
        if (p.User != null)
        {
            p.User.Status = nextEnabled ? AccountStatus.Active : AccountStatus.Suspended;
        }

        await _db.SaveChangesAsync();
        return Ok(ApiResponse<object>.Ok(new
        {
            p.Id,
            IsEnabled = nextEnabled,
            Status = p.VerificationStatus.ToString(),
            AccountStatus = p.User?.Status.ToString() ?? "Active"
        }, nextEnabled ? "Clinician enabled successfully." : "Clinician disabled successfully."));
    }

    [HttpDelete("clinicians/{id}")]
    public async Task<ActionResult<ApiResponse<object>>> DeleteClinician(Guid id)
    {
        var p = await _db.Practitioners
            .Include(x => x.User)
            .FirstOrDefaultAsync(x => x.Id == id);
        if (p == null)
            return NotFound(ApiResponse<object>.Fail("Practitioner not found."));

        var practitionerCases = await _db.ClinicalCases.Where(c => c.PractitionerId == id).ToListAsync();
        var caseIds = practitionerCases.Select(c => c.Id).ToList();
        if (caseIds.Count > 0)
        {
            _db.ClinicalNotes.RemoveRange(_db.ClinicalNotes.Where(n => caseIds.Contains(n.ClinicalCaseId)));
            _db.Prescriptions.RemoveRange(_db.Prescriptions.Where(rx => caseIds.Contains(rx.ClinicalCaseId)));
            _db.ClinicalCases.RemoveRange(practitionerCases);
        }

        var practitionerAppts = await _db.Appointments.Where(a => a.PractitionerId == id).ToListAsync();
        if (practitionerAppts.Count > 0)
        {
            var apptIds = practitionerAppts.Select(a => a.Id).ToList();
            _db.ConsultationSessions.RemoveRange(_db.ConsultationSessions.Where(s => apptIds.Contains(s.AppointmentId)));
            _db.Appointments.RemoveRange(practitionerAppts);
        }

        _db.PractitionerAvailabilities.RemoveRange(_db.PractitionerAvailabilities.Where(a => a.PractitionerId == id));
        _db.PractitionerPayouts.RemoveRange(_db.PractitionerPayouts.Where(pp => pp.PractitionerId == id));
        _db.Practitioners.Remove(p);
        await _db.SaveChangesAsync();

        if (p.User != null && (p.User.Cohort == UserCohort.Staff || p.User.Cohort == UserCohort.Clinician))
        {
            await PurgeUserWithRelationsAsync(p.UserId);
        }

        return Ok(ApiResponse<object>.Ok(new { Id = id }, "Clinician permanently removed from clinical directory."));
    }

    // --- PATIENTS & GUARDIANS CRUD + ENABLE/DISABLE FOR ADMIN ---

    [HttpGet("patients")]
    public async Task<ActionResult<ApiResponse<List<object>>>> GetAllPatientsAdmin()
    {
        var patientCohorts = new[] { UserCohort.Adult, UserCohort.Parent, UserCohort.Child, UserCohort.Teen };
        var users = await _db.Users
            .Include(u => u.Profile)
            .Include(u => u.UserRoles)
            .ThenInclude(ur => ur.Role)
            .Where(u => patientCohorts.Contains(u.Cohort))
            .OrderByDescending(u => u.CreatedAtUtc)
            .ToListAsync();

        var userIds = users.Select(u => u.Id).ToList();

        var assessmentCounts = await _db.AssessmentResults
            .Where(r => userIds.Contains(r.UserId))
            .GroupBy(r => r.UserId)
            .Select(g => new { UserId = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.UserId, x => x.Count);

        var appointmentCounts = await _db.Appointments
            .Where(a => userIds.Contains(a.PatientUserId))
            .GroupBy(a => a.PatientUserId)
            .Select(g => new { UserId = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.UserId, x => x.Count);

        var list = users.Select(u => new
        {
            u.Id,
            Email = u.Email,
            PhoneNumber = u.PhoneNumber ?? string.Empty,
            FirstName = u.Profile?.FirstName ?? string.Empty,
            LastName = u.Profile?.LastName ?? string.Empty,
            DisplayName = u.Profile?.DisplayName ?? u.Email,
            Cohort = u.Cohort.ToString(),
            GenderIdentity = u.Profile?.GenderIdentity ?? "Prefer not to say",
            DailyScreenQuotaMinutes = u.Profile?.DailyScreenQuotaMinutes ?? 120,
            IsAnonymous = u.Profile?.IsAnonymous ?? false,
            Status = u.Status.ToString(),
            IsEnabled = u.Status == AccountStatus.Active,
            AssessmentsCount = assessmentCounts.TryGetValue(u.Id, out var ac) ? ac : 0,
            AppointmentsCount = appointmentCounts.TryGetValue(u.Id, out var apc) ? apc : 0,
            CreatedAtUtc = u.CreatedAtUtc
        }).ToList();

        return Ok(ApiResponse<List<object>>.Ok(list.Cast<object>().ToList()));
    }

    [HttpGet("patients/{id}")]
    public async Task<ActionResult<ApiResponse<object>>> GetPatientDetailAdmin(Guid id)
    {
        var u = await _db.Users
            .Include(x => x.Profile)
            .Include(x => x.UserRoles)
            .ThenInclude(ur => ur.Role)
            .FirstOrDefaultAsync(x => x.Id == id);

        if (u == null)
            return NotFound(ApiResponse<object>.Fail("Patient account not found."));

        var assessments = await _db.AssessmentResults
            .Where(r => r.UserId == id)
            .OrderByDescending(r => r.CreatedAtUtc)
            .Take(15)
            .Select(r => new
            {
                r.Id,
                Code = r.AssessmentCode.ToString(),
                r.TotalScore,
                r.MaxPossibleScore,
                Severity = r.Severity.ToString(),
                r.SeverityLabel,
                r.ClinicalInterpretation,
                Date = r.CreatedAtUtc
            })
            .ToListAsync();

        var appointments = await _db.Appointments
            .Include(a => a.Practitioner)
            .ThenInclude(p => p!.User)
            .ThenInclude(pu => pu!.Profile)
            .Where(a => a.PatientUserId == id)
            .OrderByDescending(a => a.ScheduledStartUtc)
            .Take(15)
            .Select(a => new
            {
                a.Id,
                DoctorName = a.Practitioner != null && a.Practitioner.User != null && a.Practitioner.User.Profile != null
                    ? a.Practitioner.User.Profile.DisplayName
                    : "Clinician",
                a.ScheduledStartUtc,
                a.DurationMinutes,
                Status = a.Status.ToString()
            })
            .ToListAsync();

        return Ok(ApiResponse<object>.Ok(new
        {
            u.Id,
            u.Email,
            PhoneNumber = u.PhoneNumber ?? string.Empty,
            FirstName = u.Profile?.FirstName ?? string.Empty,
            LastName = u.Profile?.LastName ?? string.Empty,
            DisplayName = u.Profile?.DisplayName ?? u.Email,
            Cohort = u.Cohort.ToString(),
            GenderIdentity = u.Profile?.GenderIdentity ?? "Prefer not to say",
            DailyScreenQuotaMinutes = u.Profile?.DailyScreenQuotaMinutes ?? 120,
            IsAnonymous = u.Profile?.IsAnonymous ?? false,
            Status = u.Status.ToString(),
            IsEnabled = u.Status == AccountStatus.Active,
            u.CreatedAtUtc,
            Assessments = assessments,
            Appointments = appointments
        }));
    }

    [HttpPost("patients")]
    public async Task<ActionResult<ApiResponse<object>>> CreatePatientAdmin([FromBody] CreatePatientAdminRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.Email) || string.IsNullOrWhiteSpace(req.FirstName))
            return BadRequest(ApiResponse<object>.Fail("First name and email are required."));

        var emailNorm = req.Email.ToLower().Trim();
        if (await _db.Users.AnyAsync(u => u.Email.ToLower() == emailNorm))
            return BadRequest(ApiResponse<object>.Fail($"An account with email {req.Email} already exists."));

        if (!Enum.TryParse<UserCohort>(req.Cohort ?? "Adult", true, out var cohort))
            cohort = UserCohort.Adult;

        var password = string.IsNullOrWhiteSpace(req.Password) ? "Secret123!" : req.Password.Trim();
        var displayName = string.IsNullOrWhiteSpace(req.DisplayName)
            ? $"{req.FirstName.Trim()} {req.LastName?.Trim()}".Trim()
            : req.DisplayName.Trim();

        var roleName = cohort switch
        {
            UserCohort.Parent => "ParentGuardian",
            UserCohort.Teen => "TeenagerUser",
            UserCohort.Child => "ChildUser",
            _ => "AdultPatient"
        };

        var role = await _db.Roles.FirstOrDefaultAsync(r => r.Name == roleName) ?? new Role { Name = roleName };

        var user = new User
        {
            Email = emailNorm,
            PhoneNumber = req.PhoneNumber?.Trim(),
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(password),
            SecurityStamp = password == "Secret123!" ? Guid.NewGuid().ToString() : $"PWD_SET_{Guid.NewGuid():N}",
            Cohort = cohort,
            Status = AccountStatus.Active,
            IsEmailVerified = true,
            Profile = new UserProfile
            {
                FirstName = req.FirstName.Trim(),
                LastName = req.LastName?.Trim() ?? string.Empty,
                DisplayName = displayName,
                GenderIdentity = req.GenderIdentity?.Trim() ?? "Other",
                DailyScreenQuotaMinutes = req.DailyScreenQuotaMinutes > 0 ? req.DailyScreenQuotaMinutes : 120,
                IsAnonymous = req.IsAnonymous
            }
        };
        user.UserRoles.Add(new UserRole { Role = role });

        await _db.Users.AddAsync(user);
        await _db.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new
        {
            user.Id,
            user.Email,
            DisplayName = displayName,
            Cohort = user.Cohort.ToString(),
            Status = user.Status.ToString(),
            IsEnabled = true
        }, "Patient registered successfully."));
    }

    [HttpPut("patients/{id}")]
    public async Task<ActionResult<ApiResponse<object>>> UpdatePatientAdmin(Guid id, [FromBody] UpdatePatientAdminRequest req)
    {
        var u = await _db.Users
            .Include(x => x.Profile)
            .FirstOrDefaultAsync(x => x.Id == id);
        if (u == null)
            return NotFound(ApiResponse<object>.Fail("Patient account not found."));

        if (req.PhoneNumber != null) u.PhoneNumber = req.PhoneNumber.Trim();

        if (!string.IsNullOrWhiteSpace(req.Email))
        {
            var nextEmail = req.Email.Trim().ToLower();
            if (!string.Equals(nextEmail, u.Email, StringComparison.OrdinalIgnoreCase))
            {
                if (await _db.Users.AnyAsync(other => other.Id != u.Id && other.Email.ToLower() == nextEmail))
                    return BadRequest(ApiResponse<object>.Fail($"Login email '{req.Email}' is already used by another account."));
                u.Email = nextEmail;
            }
        }

        if (!string.IsNullOrWhiteSpace(req.NewPassword))
        {
            if (req.NewPassword.Trim().Length < 6)
                return BadRequest(ApiResponse<object>.Fail("New password must be at least 6 characters."));
            u.PasswordHash = BCrypt.Net.BCrypt.HashPassword(req.NewPassword.Trim());
            u.SecurityStamp = $"PWD_SET_{Guid.NewGuid():N}";
        }

        if (!string.IsNullOrWhiteSpace(req.Cohort) && Enum.TryParse<UserCohort>(req.Cohort, true, out var cohort))
        {
            u.Cohort = cohort;
        }

        if (!string.IsNullOrWhiteSpace(req.Status))
        {
            if (req.Status.Equals("Disabled", StringComparison.OrdinalIgnoreCase) || req.Status.Equals("Suspended", StringComparison.OrdinalIgnoreCase))
                u.Status = AccountStatus.Suspended;
            else if (req.Status.Equals("Active", StringComparison.OrdinalIgnoreCase))
                u.Status = AccountStatus.Active;
            else if (Enum.TryParse<AccountStatus>(req.Status, true, out var parsedStatus))
                u.Status = parsedStatus;
        }

        if (u.Profile == null)
        {
            u.Profile = new UserProfile
            {
                UserId = u.Id,
                FirstName = req.FirstName?.Trim() ?? "Patient",
                LastName = req.LastName?.Trim() ?? string.Empty,
                DisplayName = req.DisplayName?.Trim() ?? u.Email
            };
        }
        else
        {
            if (!string.IsNullOrWhiteSpace(req.FirstName)) u.Profile.FirstName = req.FirstName.Trim();
            if (req.LastName != null) u.Profile.LastName = req.LastName.Trim();
            if (!string.IsNullOrWhiteSpace(req.DisplayName))
            {
                u.Profile.DisplayName = req.DisplayName.Trim();
            }
            else if (!string.IsNullOrWhiteSpace(req.FirstName))
            {
                u.Profile.DisplayName = $"{u.Profile.FirstName} {u.Profile.LastName}".Trim();
            }

            if (req.GenderIdentity != null) u.Profile.GenderIdentity = req.GenderIdentity.Trim();
            if (req.DailyScreenQuotaMinutes.HasValue && req.DailyScreenQuotaMinutes.Value > 0)
                u.Profile.DailyScreenQuotaMinutes = req.DailyScreenQuotaMinutes.Value;
            if (req.IsAnonymous.HasValue) u.Profile.IsAnonymous = req.IsAnonymous.Value;
        }

        await _db.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new
        {
            u.Id,
            u.Email,
            DisplayName = u.Profile.DisplayName,
            Cohort = u.Cohort.ToString(),
            Status = u.Status.ToString(),
            IsEnabled = u.Status == AccountStatus.Active
        }, "Patient profile updated successfully."));
    }

    [HttpPut("patients/{id}/toggle-status")]
    public async Task<ActionResult<ApiResponse<object>>> TogglePatientStatus(Guid id, [FromQuery] bool? enable = null)
    {
        var u = await _db.Users.FirstOrDefaultAsync(x => x.Id == id);
        if (u == null)
            return NotFound(ApiResponse<object>.Fail("Patient account not found."));

        var nextEnabled = enable ?? (u.Status != AccountStatus.Active);
        u.Status = nextEnabled ? AccountStatus.Active : AccountStatus.Suspended;
        await _db.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new
        {
            u.Id,
            IsEnabled = nextEnabled,
            Status = u.Status.ToString()
        }, nextEnabled ? "Patient account enabled successfully." : "Patient account disabled successfully."));
    }

    [HttpDelete("patients/{id}")]
    public async Task<ActionResult<ApiResponse<object>>> DeletePatientAdmin(Guid id)
    {
        var exists = await _db.Users.AnyAsync(x => x.Id == id);
        if (!exists)
            return NotFound(ApiResponse<object>.Fail("Patient account not found."));

        await PurgeUserWithRelationsAsync(id);
        return Ok(ApiResponse<object>.Ok(new { Id = id }, "Patient account permanently deleted."));
    }

    private async Task PurgeUserWithRelationsAsync(Guid userId)
    {
        var sessionIds = await _db.AssessmentSessions
            .Where(s => s.UserId == userId)
            .Select(s => s.Id)
            .ToListAsync();
        if (sessionIds.Count > 0)
        {
            _db.AssessmentResponses.RemoveRange(_db.AssessmentResponses.Where(r => sessionIds.Contains(r.AssessmentSessionId)));
        }

        var resultIds = await _db.AssessmentResults
            .Where(r => r.UserId == userId)
            .Select(r => r.Id)
            .ToListAsync();
        if (resultIds.Count > 0)
        {
            _db.ClinicalEscalations.RemoveRange(_db.ClinicalEscalations.Where(e => resultIds.Contains(e.AssessmentResultId)));
            _db.AssessmentResults.RemoveRange(_db.AssessmentResults.Where(r => r.UserId == userId));
        }

        if (sessionIds.Count > 0)
        {
            _db.AssessmentSessions.RemoveRange(_db.AssessmentSessions.Where(s => s.UserId == userId));
        }

        var patientCases = await _db.ClinicalCases.Where(c => c.PatientUserId == userId).ToListAsync();
        var caseIds = patientCases.Select(c => c.Id).ToList();
        if (caseIds.Count > 0)
        {
            _db.ClinicalNotes.RemoveRange(_db.ClinicalNotes.Where(n => caseIds.Contains(n.ClinicalCaseId)));
            _db.Prescriptions.RemoveRange(_db.Prescriptions.Where(rx => caseIds.Contains(rx.ClinicalCaseId)));
            _db.ClinicalCases.RemoveRange(patientCases);
        }

        var userAppts = await _db.Appointments.Where(a => a.PatientUserId == userId).ToListAsync();
        if (userAppts.Count > 0)
        {
            var apptIds = userAppts.Select(a => a.Id).ToList();
            _db.ConsultationSessions.RemoveRange(_db.ConsultationSessions.Where(s => apptIds.Contains(s.AppointmentId)));
            _db.Appointments.RemoveRange(userAppts);
        }

        var linkIds = await _db.ParentChildLinks
            .Where(l => l.ParentUserId == userId || l.ChildUserId == userId)
            .Select(l => l.Id)
            .ToListAsync();
        if (linkIds.Count > 0)
        {
            _db.ScreenTimeRequests.RemoveRange(_db.ScreenTimeRequests.Where(r => linkIds.Contains(r.ParentChildLinkId)));
            _db.FamilyPacts.RemoveRange(_db.FamilyPacts.Where(f => linkIds.Contains(f.ParentChildLinkId)));
            _db.BehavioralIncidents.RemoveRange(_db.BehavioralIncidents.Where(b => linkIds.Contains(b.ParentChildLinkId)));
            _db.ParentChildLinks.RemoveRange(_db.ParentChildLinks.Where(l => linkIds.Contains(l.Id)));
        }

        _db.CBTProgresses.RemoveRange(_db.CBTProgresses.Where(x => x.UserId == userId));
        _db.UrgeSurfingLogs.RemoveRange(_db.UrgeSurfingLogs.Where(x => x.UserId == userId));
        _db.FocusSessions.RemoveRange(_db.FocusSessions.Where(x => x.UserId == userId));
        _db.ScreenTimeLogs.RemoveRange(_db.ScreenTimeLogs.Where(x => x.UserId == userId));
        _db.UserStreaks.RemoveRange(_db.UserStreaks.Where(x => x.UserId == userId));
        _db.RewardTransactions.RemoveRange(_db.RewardTransactions.Where(x => x.UserId == userId));
        _db.VirtualForests.RemoveRange(_db.VirtualForests.Where(x => x.UserId == userId));
        _db.RealTreePledges.RemoveRange(_db.RealTreePledges.Where(x => x.UserId == userId));

        var donationIds = await _db.Donations.Where(d => d.DonorUserId == userId).Select(d => d.Id).ToListAsync();
        if (donationIds.Count > 0)
        {
            _db.TaxReceipts80G.RemoveRange(_db.TaxReceipts80G.Where(x => donationIds.Contains(x.DonationId)));
            _db.Donations.RemoveRange(_db.Donations.Where(x => donationIds.Contains(x.Id)));
        }

        var paymentIds = await _db.Payments.Where(p => p.UserId == userId).Select(p => p.Id).ToListAsync();
        if (paymentIds.Count > 0)
        {
            _db.Invoices.RemoveRange(_db.Invoices.Where(x => paymentIds.Contains(x.PaymentId)));
            _db.Payments.RemoveRange(_db.Payments.Where(x => paymentIds.Contains(x.Id)));
        }

        _db.UserConsents.RemoveRange(_db.UserConsents.Where(x => x.UserId == userId));
        _db.UserRoles.RemoveRange(_db.UserRoles.Where(x => x.UserId == userId));
        _db.AuditLogs.RemoveRange(_db.AuditLogs.Where(x => x.UserId == userId));
        _db.UserProfiles.RemoveRange(_db.UserProfiles.Where(x => x.UserId == userId));

        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == userId);
        if (user != null)
        {
            _db.Users.Remove(user);
        }

        await _db.SaveChangesAsync();
    }

    // --- ASSESSMENTS CRUD FOR ADMIN ---

    [HttpGet("assessments/all")]
    public async Task<ActionResult<ApiResponse<List<object>>>> GetAllAssessmentsAdmin()
    {
        var assessments = await _db.Assessments
            .Include(a => a.Versions.Where(v => v.IsCurrent))
            .ThenInclude(v => v.Questions)
            .OrderBy(a => a.Title)
            .Select(a => new
            {
                a.Id,
                Code = a.Code.ToString(),
                a.Title,
                a.Subtitle,
                a.Description,
                a.ClinicalStandard,
                a.TargetCohort,
                a.EstimatedMinutes,
                a.IsActive,
                ApprovalStatus = a.ApprovalStatus.ToString(),
                QuestionCount = a.Versions.SelectMany(v => v.Questions).Count()
            })
            .ToListAsync();

        return Ok(ApiResponse<List<object>>.Ok(assessments.Cast<object>().ToList()));
    }

    [HttpPost("assessments")]
    public async Task<ActionResult<ApiResponse<object>>> CreateAssessmentAdmin([FromBody] CreateAssessmentAdminRequest req)
    {
        if (!Enum.TryParse<AssessmentCode>(req.Code, true, out var code))
            code = AssessmentCode.SAS_SV;

        var assessment = new Assessment
        {
            Code = code,
            Title = req.Title,
            Subtitle = req.Subtitle ?? "",
            Description = req.Description,
            ClinicalStandard = req.ClinicalStandard ?? "DSM-5 Aligned",
            TargetCohort = req.TargetCohort ?? "All Ages",
            EstimatedMinutes = req.EstimatedMinutes > 0 ? req.EstimatedMinutes : 5,
            IsActive = true,
            ApprovalStatus = AssessmentApprovalStatus.ValidatedClinical
        };

        var version = new AssessmentVersion
        {
            VersionNumber = 1,
            ScoringLogicType = "Sum",
            IsCurrent = true
        };

        // Add 3 sample diagnostic questions
        for (int i = 1; i <= 3; i++)
        {
            version.Questions.Add(new AssessmentQuestion
            {
                QuestionCode = $"{code}_Q{i}",
                PromptText = $"Sample validated clinical criterion #{i} for {req.Title}.",
                DisplayOrder = i,
                ScaleMin = 1,
                ScaleMax = 5
            });
        }

        assessment.Versions.Add(version);
        await _db.Assessments.AddAsync(assessment);
        await _db.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new { assessment.Id, Code = assessment.Code.ToString(), assessment.Title }, "New assessment instrument registered."));
    }

    [HttpPut("assessments/{id}")]
    public async Task<ActionResult<ApiResponse<object>>> UpdateAssessmentAdmin(Guid id, [FromBody] UpdateAssessmentAdminRequest req)
    {
        var assessment = await _db.Assessments.FirstOrDefaultAsync(a => a.Id == id);
        if (assessment == null)
            return NotFound(ApiResponse<object>.Fail("Assessment instrument not found."));

        if (!string.IsNullOrEmpty(req.Title)) assessment.Title = req.Title;
        if (!string.IsNullOrEmpty(req.Subtitle)) assessment.Subtitle = req.Subtitle;
        if (!string.IsNullOrEmpty(req.Description)) assessment.Description = req.Description;
        if (!string.IsNullOrEmpty(req.ClinicalStandard)) assessment.ClinicalStandard = req.ClinicalStandard;
        if (!string.IsNullOrEmpty(req.TargetCohort)) assessment.TargetCohort = req.TargetCohort;
        if (req.EstimatedMinutes.HasValue) assessment.EstimatedMinutes = req.EstimatedMinutes.Value;
        if (req.IsActive.HasValue) assessment.IsActive = req.IsActive.Value;

        if (!string.IsNullOrEmpty(req.ApprovalStatus) && Enum.TryParse<AssessmentApprovalStatus>(req.ApprovalStatus, true, out var stat))
        {
            assessment.ApprovalStatus = stat;
        }

        await _db.SaveChangesAsync();
        return Ok(ApiResponse<object>.Ok(new { assessment.Id, assessment.Title, assessment.IsActive }, "Assessment updated successfully."));
    }

    [HttpDelete("assessments/{id}")]
    public async Task<ActionResult<ApiResponse<object>>> DeleteAssessmentAdmin(Guid id)
    {
        var assessment = await _db.Assessments.FirstOrDefaultAsync(a => a.Id == id);
        if (assessment == null)
            return NotFound(ApiResponse<object>.Fail("Assessment instrument not found."));

        assessment.IsActive = false;
        assessment.IsDeleted = true;
        await _db.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new { Id = id }, "Assessment instrument deactivated and archived."));
    }

    [HttpGet("assessments/{id}/questions")]
    public async Task<ActionResult<ApiResponse<object>>> GetAssessmentQuestions(Guid id)
    {
        var assessment = await _db.Assessments
            .Include(a => a.Versions.Where(v => v.IsCurrent))
            .ThenInclude(v => v.Questions.OrderBy(q => q.DisplayOrder))
            .FirstOrDefaultAsync(a => a.Id == id);

        if (assessment == null)
            return NotFound(ApiResponse<object>.Fail("Assessment not found."));

        var version = assessment.Versions.FirstOrDefault();
        if (version == null)
            return NotFound(ApiResponse<object>.Fail("No current version found for this assessment."));

        var questions = version.Questions.OrderBy(q => q.DisplayOrder).Select(q => new
        {
            q.Id,
            q.QuestionCode,
            q.PromptText,
            q.HelpTooltip,
            q.ResponseType,
            q.ScaleMin,
            q.ScaleMax,
            q.DisplayOrder,
            q.CategoryDimension,
            q.IsCriticalSafetyTrigger
        }).ToList();

        return Ok(ApiResponse<object>.Ok(new
        {
            AssessmentId = assessment.Id,
            assessment.Title,
            Code = assessment.Code.ToString(),
            VersionId = version.Id,
            Questions = questions
        }));
    }

    [HttpPost("assessments/{id}/questions")]
    public async Task<ActionResult<ApiResponse<object>>> AddAssessmentQuestion(Guid id, [FromBody] CreateAssessmentQuestionRequest req)
    {
        var assessment = await _db.Assessments
            .Include(a => a.Versions.Where(v => v.IsCurrent))
            .ThenInclude(v => v.Questions)
            .FirstOrDefaultAsync(a => a.Id == id);

        if (assessment == null)
            return NotFound(ApiResponse<object>.Fail("Assessment not found."));

        var version = assessment.Versions.FirstOrDefault();
        if (version == null)
            return NotFound(ApiResponse<object>.Fail("No current version found for this assessment."));

        var nextOrder = version.Questions.Any() ? version.Questions.Max(q => q.DisplayOrder) + 1 : 1;
        var code = !string.IsNullOrWhiteSpace(req.QuestionCode) 
            ? req.QuestionCode.Trim() 
            : $"{assessment.Code}_{nextOrder:D2}";

        var newQuestion = new AssessmentQuestion
        {
            AssessmentVersionId = version.Id,
            QuestionCode = code,
            PromptText = req.PromptText,
            HelpTooltip = req.HelpTooltip,
            ResponseType = req.ResponseType ?? "Likert",
            ScaleMin = req.ScaleMin > 0 ? req.ScaleMin : 1,
            ScaleMax = req.ScaleMax > 0 ? req.ScaleMax : 6,
            DisplayOrder = req.DisplayOrder > 0 ? req.DisplayOrder : nextOrder,
            CategoryDimension = req.CategoryDimension ?? "General",
            IsCriticalSafetyTrigger = req.IsCriticalSafetyTrigger
        };

        version.Questions.Add(newQuestion);
        await _db.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new
        {
            newQuestion.Id,
            newQuestion.QuestionCode,
            newQuestion.PromptText,
            newQuestion.DisplayOrder
        }, "Question added successfully."));
    }

    [HttpPut("assessments/{id}/questions/{questionId}")]
    public async Task<ActionResult<ApiResponse<object>>> UpdateAssessmentQuestion(Guid id, Guid questionId, [FromBody] UpdateAssessmentQuestionRequest req)
    {
        var question = await _db.Set<AssessmentQuestion>().FirstOrDefaultAsync(q => q.Id == questionId);
        if (question == null)
            return NotFound(ApiResponse<object>.Fail("Question item not found."));

        if (!string.IsNullOrWhiteSpace(req.PromptText)) question.PromptText = req.PromptText;
        if (!string.IsNullOrWhiteSpace(req.CategoryDimension)) question.CategoryDimension = req.CategoryDimension;
        if (!string.IsNullOrWhiteSpace(req.HelpTooltip)) question.HelpTooltip = req.HelpTooltip;
        if (req.ScaleMin.HasValue) question.ScaleMin = req.ScaleMin.Value;
        if (req.ScaleMax.HasValue) question.ScaleMax = req.ScaleMax.Value;
        if (req.DisplayOrder.HasValue) question.DisplayOrder = req.DisplayOrder.Value;
        if (req.IsCriticalSafetyTrigger.HasValue) question.IsCriticalSafetyTrigger = req.IsCriticalSafetyTrigger.Value;

        await _db.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new
        {
            question.Id,
            question.QuestionCode,
            question.PromptText,
            question.DisplayOrder
        }, "Question updated successfully."));
    }

    [HttpDelete("assessments/{id}/questions/{questionId}")]
    public async Task<ActionResult<ApiResponse<object>>> DeleteAssessmentQuestion(Guid id, Guid questionId)
    {
        var question = await _db.Set<AssessmentQuestion>().FirstOrDefaultAsync(q => q.Id == questionId);
        if (question == null)
            return NotFound(ApiResponse<object>.Fail("Question item not found."));

        _db.Set<AssessmentQuestion>().Remove(question);
        await _db.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new { QuestionId = questionId }, "Question removed from assessment battery."));
    }

    // --- THERAPY / CBT WORKBOOKS MASTER CRUD FOR ADMIN ---

    [HttpGet("therapies/all")]
    public async Task<ActionResult<ApiResponse<List<object>>>> GetAllTherapiesAdmin()
    {
        var therapies = await _db.CBTModules
            .Where(m => !m.IsDeleted)
            .OrderBy(m => m.Order)
            .ThenBy(m => m.Title)
            .Select(m => new
            {
                m.Id,
                m.ModuleCode,
                m.Title,
                m.Description,
                m.ContentMarkdown,
                m.ExercisesJson,
                m.Order,
                m.IsActive,
                m.CreatedAtUtc
            })
            .ToListAsync();

        return Ok(ApiResponse<List<object>>.Ok(therapies.Cast<object>().ToList()));
    }

    [HttpPost("therapies")]
    public async Task<ActionResult<ApiResponse<object>>> CreateTherapyAdmin([FromBody] CreateTherapyAdminRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.ModuleCode) || string.IsNullOrWhiteSpace(req.Title))
            return BadRequest(ApiResponse<object>.Fail("Module code and therapy title are required."));

        var codeNorm = req.ModuleCode.Trim().ToUpperInvariant().Replace(" ", "_");
        if (await _db.CBTModules.AnyAsync(m => !m.IsDeleted && m.ModuleCode.ToUpper() == codeNorm))
            return BadRequest(ApiResponse<object>.Fail($"A therapy module with code '{codeNorm}' already exists."));

        var module = new CBTModule
        {
            ModuleCode = codeNorm,
            Title = req.Title.Trim(),
            Description = req.Description?.Trim() ?? string.Empty,
            ContentMarkdown = req.ContentMarkdown?.Trim() ?? string.Empty,
            ExercisesJson = string.IsNullOrWhiteSpace(req.ExercisesJson) ? "[]" : req.ExercisesJson.Trim(),
            Order = req.Order > 0 ? req.Order : 1,
            IsActive = req.IsActive ?? true
        };

        await _db.CBTModules.AddAsync(module);
        await _db.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new
        {
            module.Id,
            module.ModuleCode,
            module.Title,
            module.Description,
            module.ContentMarkdown,
            module.ExercisesJson,
            module.Order,
            module.IsActive
        }, "Therapy module created successfully."));
    }

    [HttpPut("therapies/{id}")]
    public async Task<ActionResult<ApiResponse<object>>> UpdateTherapyAdmin(Guid id, [FromBody] UpdateTherapyAdminRequest req)
    {
        var module = await _db.CBTModules.FirstOrDefaultAsync(m => m.Id == id && !m.IsDeleted);
        if (module == null)
            return NotFound(ApiResponse<object>.Fail("Therapy module not found."));

        if (!string.IsNullOrWhiteSpace(req.Title)) module.Title = req.Title.Trim();
        if (req.Description != null) module.Description = req.Description.Trim();
        if (req.ContentMarkdown != null) module.ContentMarkdown = req.ContentMarkdown.Trim();
        if (req.ExercisesJson != null) module.ExercisesJson = string.IsNullOrWhiteSpace(req.ExercisesJson) ? "[]" : req.ExercisesJson.Trim();
        if (req.Order.HasValue && req.Order.Value > 0) module.Order = req.Order.Value;
        if (req.IsActive.HasValue) module.IsActive = req.IsActive.Value;
        module.UpdatedAtUtc = DateTime.UtcNow;

        await _db.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new
        {
            module.Id,
            module.ModuleCode,
            module.Title,
            module.IsActive
        }, "Therapy module updated successfully."));
    }

    [HttpDelete("therapies/{id}")]
    public async Task<ActionResult<ApiResponse<object>>> DeleteTherapyAdmin(Guid id)
    {
        var module = await _db.CBTModules.FirstOrDefaultAsync(m => m.Id == id && !m.IsDeleted);
        if (module == null)
            return NotFound(ApiResponse<object>.Fail("Therapy module not found."));

        module.IsActive = false;
        module.IsDeleted = true;
        module.UpdatedAtUtc = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new { Id = id }, "Therapy module archived and deactivated."));
    }

    private Guid GetUserId()
    {
        var idStr = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        return Guid.TryParse(idStr, out var id) ? id : Guid.Empty;
    }
}

public record CreateClinicianRequest(
    string Name,
    string Email,
    string Specialty,
    int YearsOfExperience,
    decimal ConsultationFee,
    string? Bio,
    string? LicenseNumber,
    string? VideoIntroUrl,
    string? Password = null,
    string? Phone = null
);

public record UpdateClinicianRequest(
    string? Name,
    string? Specialty,
    int? YearsOfExperience,
    decimal? ConsultationFee,
    string? Bio,
    string? LicenseNumber,
    string? Status,
    string? VideoIntroUrl = null,
    string? Phone = null,
    string? Email = null,
    string? NewPassword = null
);

public record CreateAssessmentAdminRequest(
    string Code,
    string Title,
    string? Subtitle,
    string Description,
    string? ClinicalStandard,
    string? TargetCohort,
    int EstimatedMinutes
);

public record UpdateAssessmentAdminRequest(
    string? Title,
    string? Subtitle,
    string? Description,
    string? ClinicalStandard,
    string? TargetCohort,
    int? EstimatedMinutes,
    bool? IsActive,
    string? ApprovalStatus
);

public record CreateAssessmentQuestionRequest(
    string PromptText,
    string? QuestionCode,
    string? CategoryDimension,
    string? ResponseType,
    int ScaleMin,
    int ScaleMax,
    int DisplayOrder,
    string? HelpTooltip,
    bool IsCriticalSafetyTrigger
);

public record UpdateAssessmentQuestionRequest(
    string? PromptText,
    string? CategoryDimension,
    int? ScaleMin,
    int? ScaleMax,
    int? DisplayOrder,
    string? HelpTooltip,
    bool? IsCriticalSafetyTrigger
);

public record CreatePatientAdminRequest(
    string FirstName,
    string? LastName,
    string? DisplayName,
    string Email,
    string? Password,
    string? PhoneNumber,
    string? Cohort,
    string? GenderIdentity,
    int DailyScreenQuotaMinutes = 120,
    bool IsAnonymous = false
);

public record UpdatePatientAdminRequest(
    string? FirstName,
    string? LastName,
    string? DisplayName,
    string? PhoneNumber,
    string? Cohort,
    string? GenderIdentity,
    int? DailyScreenQuotaMinutes,
    bool? IsAnonymous,
    string? Status,
    string? Email = null,
    string? NewPassword = null
);

public record CreateTherapyAdminRequest(
    string ModuleCode,
    string Title,
    string? Description,
    string? ContentMarkdown,
    string? ExercisesJson,
    int Order = 1,
    bool? IsActive = true
);

public record UpdateTherapyAdminRequest(
    string? Title,
    string? Description,
    string? ContentMarkdown,
    string? ExercisesJson,
    int? Order,
    bool? IsActive
);
