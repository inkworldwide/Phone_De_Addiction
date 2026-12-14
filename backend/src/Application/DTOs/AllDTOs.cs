using PhoneDeAddiction.Domain.Entities;
using PhoneDeAddiction.Domain.Enums;

namespace PhoneDeAddiction.Application.DTOs;

// Auth DTOs
public record RegisterAdultRequest(string Email, string Password, string FirstName, string LastName, bool IsAnonymous = false, string? Gender = null);
public record RegisterParentRequest(string Email, string Password, string FirstName, string LastName, string PhoneNumber, bool ConsentDPDP = true);
public record LoginRequest(string Email, string Password);
public record VerifyOtpRequest(string Email, string OtpCode);
public record AuthResponse(string Token, string RefreshToken, Guid UserId, string Email, string DisplayName, string Cohort, List<string> Roles);

// Assessment DTOs
public record QuestionAnswerDto(string QuestionCode, int Value, string? TextResponse = null);
public record SubmitAssessmentRequest(Guid SessionId, List<QuestionAnswerDto> Answers, string? DeclaredGender = null);
public record AssessmentResultDto(
    Guid ResultId,
    string AssessmentCode,
    string Title,
    decimal TotalScore,
    decimal MaxScore,
    string SeverityGrade,
    string SeverityLabel,
    Dictionary<string, decimal> SubDomainScores,
    string ClinicalInterpretation,
    string RecommendedAction,
    bool RequiresImmediateReview,
    bool CrisisModalTriggered,
    List<string> CrisisHelplines
);

// Family DTOs
public record LinkChildRequest(string PairingToken);
public record CreatePactRequest(Guid ParentChildLinkId, string Title, int DailyScreenQuotaMinutes, string BedtimeCurfew, List<string> StudyHours, string AgreedPrivileges);
public record CoSignPactRequest(Guid PactId, string Signature);
public record ExtraTimeRequestDto(Guid ParentChildLinkId, int RequestedMinutes, string ReasonCategory, string Justification);
public record DecideTimeRequestDto(Guid RequestId, bool Approved, string? DecisionNotes);
public record LogIncidentRequest(Guid ParentChildLinkId, IncidentType Type, int Intensity, string Notes);

// Clinical DTOs
public record BookAppointmentRequest(Guid PractitionerId, DateTime ScheduledStartUtc, int DurationMinutes = 45);
public record SoapNoteRequest(Guid ClinicalCaseId, string Subjective, string Objective, string Assessment, string Plan);
public record SignSoapNoteRequest(Guid NoteId, string SignatureThumbprint);
public record AddendumRequest(Guid NoteId, string AddendumText);
public record PrescriptionRequest(Guid ClinicalCaseId, string MedicationsJson, string Instructions, int ValidDays = 30);

// Recovery & Gamification DTOs
public record UrgeLogRequest(int PreIntensity, int PostIntensity, string Technique, int DurationSeconds, string TriggerContext, string? Note);
public record FocusSessionRequest(int PlannedMinutes, int CompletedMinutes, bool Succeeded, int DistractionAttempts, string Tag);
public record DailyScreenTimeCheckInRequest(DateOnly Date, int TotalMinutes, int SocialMinutes, int GamingMinutes, int EntertainmentMinutes, int NightUnlocks, string? ShutoffTime);
public record ClaimStreakResponse(int CurrentStreak, int CoinsEarned, int TotalCoins, string ForestStage, int TreeGrowthPercent);
public record TreePledgeRequest(string PartnerNgo = "Green Earth Foundation Trust");

// Billing DTOs
public record CreateCheckoutOrderRequest(string Purpose, decimal Amount, string Currency = "INR", Guid? ReferenceEntityId = null);
public record NgoDonationRequest(string DonorName, string DonorEmail, string DonorPan, decimal Amount, string Cause);
