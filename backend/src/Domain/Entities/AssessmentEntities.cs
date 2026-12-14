using PhoneDeAddiction.Domain.Common;
using PhoneDeAddiction.Domain.Enums;

namespace PhoneDeAddiction.Domain.Entities;

public enum AssessmentApprovalStatus
{
    ValidatedClinical = 1,
    PendingClinicalApproval = 2,
    AdaptedDraft = 3
}

public class Assessment : BaseEntity
{
    public AssessmentCode Code { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Subtitle { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string ClinicalStandard { get; set; } = string.Empty;
    public string TargetCohort { get; set; } = "Teens & Adults";
    public int EstimatedMinutes { get; set; } = 5;
    public bool IsActive { get; set; } = true;
    public AssessmentApprovalStatus ApprovalStatus { get; set; } = AssessmentApprovalStatus.ValidatedClinical;

    public ICollection<AssessmentVersion> Versions { get; set; } = new List<AssessmentVersion>();
}

public class AssessmentVersion : BaseEntity
{
    public Guid AssessmentId { get; set; }
    public Assessment? Assessment { get; set; }

    public int VersionNumber { get; set; } = 1;
    public string ScoringLogicType { get; set; } = "Sum";
    public string ScoringRulesJson { get; set; } = "{}";
    public bool IsCurrent { get; set; } = true;

    public ICollection<AssessmentQuestion> Questions { get; set; } = new List<AssessmentQuestion>();
}

public class AssessmentQuestion : BaseEntity
{
    public Guid AssessmentVersionId { get; set; }
    public AssessmentVersion? AssessmentVersion { get; set; }

    public string QuestionCode { get; set; } = string.Empty;
    public string PromptText { get; set; } = string.Empty;
    public string? HelpTooltip { get; set; }
    public string ResponseType { get; set; } = "Likert"; // Likert, TimePicker, MultiSelect
    public int ScaleMin { get; set; } = 1;
    public int ScaleMax { get; set; } = 6;
    public int DisplayOrder { get; set; } = 1;
    public string? CategoryDimension { get; set; } // Withdrawal, Tolerance, DailyLife, Mood
    public bool IsCriticalSafetyTrigger { get; set; } = false; // e.g., PHQ-09
}

public class QuestionOption : BaseEntity
{
    public Guid AssessmentQuestionId { get; set; }
    public AssessmentQuestion? AssessmentQuestion { get; set; }

    public int Value { get; set; }
    public string Label { get; set; } = string.Empty;
    public int DisplayOrder { get; set; }
}

public enum SessionState
{
    InProgress = 1,
    Completed = 2,
    Abandoned = 3
}

public class AssessmentSession : BaseEntity
{
    public Guid UserId { get; set; }
    public User? User { get; set; }

    public Guid AssessmentVersionId { get; set; }
    public AssessmentVersion? AssessmentVersion { get; set; }

    public SessionState State { get; set; } = SessionState.InProgress;
    public int CurrentQuestionIndex { get; set; } = 0;
    public string? AutoSavedPayloadJson { get; set; }
    public DateTime StartedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime? CompletedAtUtc { get; set; }

    public AssessmentResult? Result { get; set; }
    public ICollection<AssessmentResponse> Responses { get; set; } = new List<AssessmentResponse>();
}

public class AssessmentResponse : BaseEntity
{
    public Guid AssessmentSessionId { get; set; }
    public AssessmentSession? AssessmentSession { get; set; }

    public string QuestionCode { get; set; } = string.Empty;
    public int SelectedValue { get; set; }
    public string? TextResponse { get; set; }
}

public class AssessmentResult : BaseEntity
{
    public Guid AssessmentSessionId { get; set; }
    public AssessmentSession? AssessmentSession { get; set; }

    public Guid UserId { get; set; }
    public User? User { get; set; }

    public AssessmentCode AssessmentCode { get; set; }
    public decimal TotalScore { get; set; }
    public decimal MaxPossibleScore { get; set; }
    public SeverityGrade Severity { get; set; }
    public string SeverityLabel { get; set; } = string.Empty;
    public string SubDomainScoresJson { get; set; } = "{}";
    public string ClinicalInterpretation { get; set; } = string.Empty;
    public string RecommendedAction { get; set; } = string.Empty;
    public bool RequiresImmediateReview { get; set; } = false;

    public Guid? ClinicalEscalationId { get; set; }
    public ClinicalEscalation? ClinicalEscalation { get; set; }
}

public class ClinicalEscalation : BaseEntity
{
    public Guid AssessmentResultId { get; set; }
    public AssessmentResult? AssessmentResult { get; set; }

    public Guid PatientUserId { get; set; }
    public User? PatientUser { get; set; }

    public string TriggerReason { get; set; } = string.Empty; // e.g. "PHQ-09 Positive Self-Harm"
    public ClinicalEscalationStatus Status { get; set; } = ClinicalEscalationStatus.PendingReview;
    public Guid? AssignedReviewerId { get; set; }
    public User? AssignedReviewer { get; set; }
    public string? ResolutionNotes { get; set; }
    public DateTime? ResolvedAtUtc { get; set; }
}
