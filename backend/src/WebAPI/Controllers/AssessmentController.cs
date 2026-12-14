using System.Security.Claims;
using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PhoneDeAddiction.Application.Common;
using PhoneDeAddiction.Application.DTOs;
using PhoneDeAddiction.Application.Interfaces;
using PhoneDeAddiction.Domain.Entities;
using PhoneDeAddiction.Domain.Enums;
using PhoneDeAddiction.Infrastructure.Persistence;

namespace PhoneDeAddiction.WebAPI.Controllers;

[ApiController]
[Route("api/v1/assessments")]
public class AssessmentController : ControllerBase
{
    private readonly ApplicationDbContext _db;
    private readonly IAssessmentScoringEngine _scorer;

    public AssessmentController(ApplicationDbContext db, IAssessmentScoringEngine scorer)
    {
        _db = db;
        _scorer = scorer;
    }

    [HttpGet]
    public async Task<ActionResult<ApiResponse<List<object>>>> GetAssessments()
    {
        var assessments = await _db.Assessments
            .Include(a => a.Versions.Where(v => v.IsCurrent))
            .ThenInclude(v => v.Questions)
            .OrderBy(a => a.Code)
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

    [HttpGet("{code}")]
    public async Task<ActionResult<ApiResponse<object>>> GetAssessmentByCode(string code)
    {
        if (!Enum.TryParse<AssessmentCode>(code, true, out var assessmentCode))
            return BadRequest(ApiResponse<object>.Fail("Invalid assessment code."));

        var assessment = await _db.Assessments
            .Include(a => a.Versions.Where(v => v.IsCurrent))
            .ThenInclude(v => v.Questions.OrderBy(q => q.DisplayOrder))
            .FirstOrDefaultAsync(a => a.Code == assessmentCode);

        if (assessment == null)
            return NotFound(ApiResponse<object>.Fail("Assessment not found."));

        var version = assessment.Versions.FirstOrDefault();
        if (version == null)
            return NotFound(ApiResponse<object>.Fail("Assessment active version not found."));

        return Ok(ApiResponse<object>.Ok(new
        {
            assessment.Id,
            Code = assessment.Code.ToString(),
            assessment.Title,
            assessment.Subtitle,
            assessment.Description,
            assessment.ClinicalStandard,
            assessment.TargetCohort,
            assessment.EstimatedMinutes,
            assessment.IsActive,
            ApprovalStatus = assessment.ApprovalStatus.ToString(),
            VersionId = version.Id,
            VersionNumber = version.VersionNumber,
            Questions = version.Questions.Select(q => new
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
            }).ToList()
        }));
    }

    [HttpPost("{code}/start")]
    public async Task<ActionResult<ApiResponse<object>>> StartSession(string code)
    {
        if (!Enum.TryParse<AssessmentCode>(code, true, out var assessmentCode))
            return BadRequest(ApiResponse<object>.Fail("Invalid assessment code."));

        var userId = await GetOrCreateUserIdAsync();

        var assessment = await _db.Assessments
            .Include(a => a.Versions.Where(v => v.IsCurrent))
            .FirstOrDefaultAsync(a => a.Code == assessmentCode);

        if (assessment == null || !assessment.IsActive)
            return BadRequest(ApiResponse<object>.Fail("Assessment is currently inactive or pending clinical approval."));

        var version = assessment.Versions.FirstOrDefault();
        if (version == null)
            return NotFound(ApiResponse<object>.Fail("Assessment active version not found."));

        var session = new AssessmentSession
        {
            UserId = userId,
            AssessmentVersionId = version.Id,
            State = SessionState.InProgress,
            StartedAtUtc = DateTime.UtcNow
        };

        await _db.AssessmentSessions.AddAsync(session);
        await _db.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new
        {
            SessionId = session.Id,
            AssessmentCode = code,
            session.StartedAtUtc
        }, "Assessment session initialized."));
    }

    [HttpPut("sessions/{sessionId}/draft")]
    public async Task<ActionResult<ApiResponse<object>>> SaveDraft(Guid sessionId, [FromBody] List<QuestionAnswerDto> answers)
    {
        var session = await _db.AssessmentSessions.FirstOrDefaultAsync(s => s.Id == sessionId);
        if (session == null)
            return NotFound(ApiResponse<object>.Fail("Session not found."));

        session.AutoSavedPayloadJson = JsonSerializer.Serialize(answers);
        session.CurrentQuestionIndex = answers.Count;
        await _db.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new { session.Id, AnswerCount = answers.Count }, "Draft auto-saved successfully."));
    }

    [HttpPost("sessions/{sessionId}/submit")]
    public async Task<ActionResult<ApiResponse<AssessmentResultDto>>> SubmitAssessment(Guid sessionId, [FromBody] SubmitAssessmentRequest req)
    {
        var userId = await GetOrCreateUserIdAsync();
        var session = await _db.AssessmentSessions
            .Include(s => s.AssessmentVersion)
            .ThenInclude(v => v!.Assessment)
            .Include(s => s.AssessmentVersion)
            .ThenInclude(v => v!.Questions)
            .FirstOrDefaultAsync(s => s.Id == sessionId);

        if (session == null || session.AssessmentVersion == null)
            return NotFound(ApiResponse<AssessmentResultDto>.Fail("Assessment session not found."));

        var user = await _db.Users.Include(u => u.Profile).FirstOrDefaultAsync(u => u.Id == userId);
        var gender = req.DeclaredGender ?? user?.Profile?.GenderIdentity;

        // Perform Server-Side Deterministic Scoring
        var resultDto = _scorer.CalculateResult(session.AssessmentVersion, req.Answers, gender);

        // Parse severity enum
        Enum.TryParse<SeverityGrade>(resultDto.SeverityGrade, true, out var severity);

        var resultEntity = new AssessmentResult
        {
            AssessmentSessionId = session.Id,
            UserId = userId,
            AssessmentCode = session.AssessmentVersion.Assessment?.Code ?? AssessmentCode.SAS_SV,
            TotalScore = resultDto.TotalScore,
            MaxPossibleScore = resultDto.MaxScore,
            Severity = severity,
            SeverityLabel = resultDto.SeverityLabel,
            SubDomainScoresJson = JsonSerializer.Serialize(resultDto.SubDomainScores),
            ClinicalInterpretation = resultDto.ClinicalInterpretation,
            RecommendedAction = resultDto.RecommendedAction,
            RequiresImmediateReview = resultDto.RequiresImmediateReview
        };

        // If self-harm/crisis triggered, create immediate ClinicalEscalation record
        if (resultDto.CrisisModalTriggered || resultDto.RequiresImmediateReview)
        {
            var escalation = new ClinicalEscalation
            {
                PatientUserId = userId,
                TriggerReason = resultDto.CrisisModalTriggered
                    ? "PHQ-09 Positive Self-Harm Indicator Endorsed"
                    : $"{session.AssessmentVersion.Assessment?.Title}: Score Exceeds Clinical Triage Threshold",
                Status = ClinicalEscalationStatus.PendingReview
            };
            resultEntity.ClinicalEscalation = escalation;
        }

        // Store responses
        foreach (var ans in req.Answers)
        {
            session.Responses.Add(new AssessmentResponse
            {
                QuestionCode = ans.QuestionCode,
                SelectedValue = ans.Value,
                TextResponse = ans.TextResponse
            });
        }

        session.State = SessionState.Completed;
        session.CompletedAtUtc = DateTime.UtcNow;
        session.Result = resultEntity;

        // Award Detox Coins for completing assessment
        var streak = await _db.UserStreaks.FirstOrDefaultAsync(s => s.UserId == userId);
        if (streak != null)
        {
            streak.DetoxCoinBalance += 25;
            streak.LifetimeCoinsEarned += 25;
            await _db.RewardTransactions.AddAsync(new RewardTransaction
            {
                UserId = userId,
                CoinAmount = 25,
                Reason = $"Assessment Completed: {session.AssessmentVersion.Assessment?.Title}",
                Type = "Earned"
            });
        }

        await _db.SaveChangesAsync();

        return Ok(ApiResponse<AssessmentResultDto>.Ok(resultDto, "Assessment evaluated successfully."));
    }

    [Authorize]
    [HttpGet("results/{resultId}")]
    public async Task<ActionResult<ApiResponse<object>>> GetResult(Guid resultId)
    {
        var result = await _db.AssessmentResults
            .Include(r => r.User)
            .ThenInclude(u => u!.Profile)
            .FirstOrDefaultAsync(r => r.Id == resultId);

        if (result == null)
            return NotFound(ApiResponse<object>.Fail("Result not found."));

        var subDomains = JsonSerializer.Deserialize<Dictionary<string, decimal>>(result.SubDomainScoresJson)
                         ?? new Dictionary<string, decimal>();

        return Ok(ApiResponse<object>.Ok(new
        {
            result.Id,
            AssessmentCode = result.AssessmentCode.ToString(),
            result.TotalScore,
            result.MaxPossibleScore,
            Severity = result.Severity.ToString(),
            result.SeverityLabel,
            SubDomains = subDomains,
            result.ClinicalInterpretation,
            result.RecommendedAction,
            result.RequiresImmediateReview,
            CompletedAt = result.CreatedAtUtc
        }));
    }

    [Authorize]
    [HttpGet("history")]
    public async Task<ActionResult<ApiResponse<List<object>>>> GetHistory()
    {
        var userId = GetUserId();
        var history = await _db.AssessmentResults
            .Where(r => r.UserId == userId)
            .OrderByDescending(r => r.CreatedAtUtc)
            .Select(r => new
            {
                r.Id,
                AssessmentCode = r.AssessmentCode.ToString(),
                r.TotalScore,
                r.MaxPossibleScore,
                Severity = r.Severity.ToString(),
                r.SeverityLabel,
                CompletedAt = r.CreatedAtUtc
            })
            .ToListAsync();

        return Ok(ApiResponse<List<object>>.Ok(history.Cast<object>().ToList()));
    }

    private Guid GetUserId()
    {
        var idStr = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        return Guid.TryParse(idStr, out var id) ? id : Guid.Empty;
    }

    private async Task<Guid> GetOrCreateUserIdAsync()
    {
        var idStr = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        if (Guid.TryParse(idStr, out var id) && id != Guid.Empty)
            return id;

        var guestUser = await _db.Users.FirstOrDefaultAsync(u => u.Email == "guest@phonedetox.org");
        if (guestUser == null)
        {
            guestUser = new User
            {
                Email = "guest@phonedetox.org",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Guest@123!"),
                Cohort = UserCohort.Adult,
                Status = AccountStatus.Active,
                IsEmailVerified = true,
                Profile = new UserProfile
                {
                    FirstName = "Anonymous",
                    LastName = "Guest",
                    DisplayName = "Guest Visitor",
                    IsAnonymous = true,
                    DailyScreenQuotaMinutes = 120
                }
            };
            await _db.Users.AddAsync(guestUser);
            await _db.SaveChangesAsync();
        }
        return guestUser.Id;
    }
}

