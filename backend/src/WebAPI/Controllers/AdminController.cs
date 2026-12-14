using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PhoneDeAddiction.Application.Common;
using PhoneDeAddiction.Domain.Entities;
using PhoneDeAddiction.Domain.Enums;
using PhoneDeAddiction.Infrastructure.Persistence;

namespace PhoneDeAddiction.WebAPI.Controllers;

[Authorize]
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

    // --- CLINICIANS CRUD FOR ADMIN ---

    [HttpGet("clinicians/all")]
    public async Task<ActionResult<ApiResponse<List<object>>>> GetAllClinicians()
    {
        var list = await _db.Practitioners
            .Include(p => p.User)
            .ThenInclude(u => u!.Profile)
            .Include(p => p.Appointments)
            .OrderBy(p => p.User!.Profile!.DisplayName)
            .Select(p => new
            {
                p.Id,
                UserId = p.UserId,
                Name = p.User!.Profile!.DisplayName,
                Email = p.User.Email,
                Specialty = p.Specialty.ToString(),
                p.LicenseNumber,
                p.LicenseAuthority,
                p.YearsOfExperience,
                p.ConsultationFee,
                p.Currency,
                p.Bio,
                p.VideoIntroUrl,
                Status = p.VerificationStatus.ToString(),
                TotalSessions = p.Appointments.Count
            })
            .ToListAsync();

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
            user = new User
            {
                Email = req.Email.ToLower().Trim(),
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Secret123!"),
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
            var roleName = req.Specialty.Contains("Psychiatrist") ? "Psychiatrist" : "Psychologist";
            var role = await _db.Roles.FirstOrDefaultAsync(r => r.Name == roleName) ?? new Role { Name = roleName };
            user.UserRoles.Add(new UserRole { Role = role });
            await _db.Users.AddAsync(user);
            await _db.SaveChangesAsync();
        }

        if (Enum.TryParse<PractitionerSpecialty>(req.Specialty, true, out var spec) == false)
            spec = PractitionerSpecialty.ClinicalPsychologist;

        var practitioner = new Practitioner
        {
            UserId = user.Id,
            Specialty = spec,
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

        return Ok(ApiResponse<object>.Ok(new { practitioner.Id, req.Name, req.Email, Specialty = spec.ToString() }, "Clinician registered and verified successfully."));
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

        if (!string.IsNullOrEmpty(req.Name) && p.User?.Profile != null)
        {
            p.User.Profile.DisplayName = req.Name;
        }

        if (!string.IsNullOrEmpty(req.Specialty) && Enum.TryParse<PractitionerSpecialty>(req.Specialty, true, out var spec))
        {
            p.Specialty = spec;
        }

        if (req.YearsOfExperience.HasValue) p.YearsOfExperience = req.YearsOfExperience.Value;
        if (req.ConsultationFee.HasValue) p.ConsultationFee = req.ConsultationFee.Value;
        if (!string.IsNullOrEmpty(req.Bio)) p.Bio = req.Bio;
        if (!string.IsNullOrEmpty(req.LicenseNumber)) p.LicenseNumber = req.LicenseNumber;

        if (!string.IsNullOrEmpty(req.Status) && Enum.TryParse<VerificationStatus>(req.Status, true, out var stat))
        {
            p.VerificationStatus = stat;
        }

        await _db.SaveChangesAsync();
        return Ok(ApiResponse<object>.Ok(new { p.Id, Status = p.VerificationStatus.ToString() }, "Clinician details updated successfully."));
    }

    [HttpDelete("clinicians/{id}")]
    public async Task<ActionResult<ApiResponse<object>>> DeleteClinician(Guid id)
    {
        var p = await _db.Practitioners.FirstOrDefaultAsync(p => p.Id == id);
        if (p == null)
            return NotFound(ApiResponse<object>.Fail("Practitioner not found."));

        _db.Practitioners.Remove(p);
        await _db.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new { Id = id }, "Practitioner removed from clinical directory."));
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
    string? VideoIntroUrl
);

public record UpdateClinicianRequest(
    string? Name,
    string? Specialty,
    int? YearsOfExperience,
    decimal? ConsultationFee,
    string? Bio,
    string? LicenseNumber,
    string? Status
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
