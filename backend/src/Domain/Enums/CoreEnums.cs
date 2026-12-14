namespace PhoneDeAddiction.Domain.Enums;

public enum UserCohort
{
    Child = 1,
    Teen = 2,
    Adult = 3,
    Parent = 4,
    Clinician = 5,
    Staff = 6
}

public enum AccountStatus
{
    PendingVerification = 1,
    Active = 2,
    Suspended = 3,
    Deactivated = 4
}

public enum AssessmentCode
{
    SAS_SV = 1,
    IAT_20 = 2,
    BSMAS = 3,
    IGDS9_SF = 4,
    PHQ9_GAD7 = 5,
    SLEEP_PSQI = 6,
    COGNITIVE_ASRS = 7,
    PARENT_SURVEY = 8,
    NMP_Q = 9
}

public enum SeverityGrade
{
    Normal = 1,
    Mild = 2,
    Moderate = 3,
    Severe = 4,
    Critical = 5
}

public enum ClinicalEscalationStatus
{
    None = 0,
    PendingReview = 1,
    InReview = 2,
    Resolved = 3
}

public enum AppointmentStatus
{
    Scheduled = 1,
    Confirmed = 2,
    WaitingRoom = 3,
    InSession = 4,
    Completed = 5,
    Cancelled = 6,
    NoShow = 7
}

public enum PaymentStatus
{
    Initiated = 1,
    Captured = 2,
    Failed = 3,
    Refunded = 4
}

public enum ConsentType
{
    TermsOfService = 1,
    PrivacyPolicy = 2,
    DPDP_DataProcessing = 3,
    VerifiedParentalConsent = 4,
    EmergencyContactSharing = 5,
    ClinicalTelemetry = 6
}
