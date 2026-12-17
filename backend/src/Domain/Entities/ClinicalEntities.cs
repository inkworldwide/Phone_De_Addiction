using PhoneDeAddiction.Domain.Common;
using PhoneDeAddiction.Domain.Enums;

namespace PhoneDeAddiction.Domain.Entities;

public enum PractitionerSpecialty
{
    ClinicalPsychologist = 1,
    Psychiatrist = 2,
    ChildPsychologist = 3,
    BehavioralAddictionCoach = 4
}

public enum VerificationStatus
{
    PendingSubmission = 1,
    InVerification = 2,
    Verified = 3,
    Rejected = 4
}

public class Practitioner : BaseEntity
{
    public Guid UserId { get; set; }
    public User? User { get; set; }

    public PractitionerSpecialty Specialty { get; set; } = PractitionerSpecialty.ClinicalPsychologist;
    public string? CustomSpecialty { get; set; }
    public string LicenseNumber { get; set; } = string.Empty;
    public string LicenseAuthority { get; set; } = string.Empty;
    public DateTime? LicenseExpiry { get; set; }
    public VerificationStatus VerificationStatus { get; set; } = VerificationStatus.Verified;
    public int YearsOfExperience { get; set; } = 5;
    public decimal ConsultationFee { get; set; } = 1500;
    public string Currency { get; set; } = "INR";
    public string LanguagesJson { get; set; } = "[\"English\", \"Hindi\"]";
    public string Bio { get; set; } = string.Empty;
    public string? VideoIntroUrl { get; set; }

    public ICollection<PractitionerAvailability> Availabilities { get; set; } = new List<PractitionerAvailability>();
    public ICollection<Appointment> Appointments { get; set; } = new List<Appointment>();
    public ICollection<ClinicalCase> Cases { get; set; } = new List<ClinicalCase>();
}

public class PractitionerAvailability : BaseEntity
{
    public Guid PractitionerId { get; set; }
    public Practitioner? Practitioner { get; set; }

    public DayOfWeek DayOfWeek { get; set; }
    public TimeSpan StartTime { get; set; }
    public TimeSpan EndTime { get; set; }
    public int SlotDurationMinutes { get; set; } = 45;
    public bool IsActive { get; set; } = true;
}

public class ClinicalCase : BaseEntity
{
    public Guid PatientUserId { get; set; }
    public User? PatientUser { get; set; }

    public Guid PractitionerId { get; set; }
    public Practitioner? Practitioner { get; set; }

    public string CaseTitle { get; set; } = "Phone Addiction & Digital Wellness Intake";
    public string Status { get; set; } = "ActiveTherapy"; // Intake, ActiveTherapy, Maintenance, Closed
    public string InitialDiagnosisNotes { get; set; } = string.Empty;

    public ICollection<ClinicalNote> ClinicalNotes { get; set; } = new List<ClinicalNote>();
    public ICollection<Prescription> Prescriptions { get; set; } = new List<Prescription>();
}

public class ClinicalNote : BaseEntity
{
    public Guid ClinicalCaseId { get; set; }
    public ClinicalCase? ClinicalCase { get; set; }

    public Guid PractitionerId { get; set; }
    public Practitioner? Practitioner { get; set; }

    // SOAP Format
    public string Subjective { get; set; } = string.Empty;
    public string Objective { get; set; } = string.Empty;
    public string Assessment { get; set; } = string.Empty;
    public string Plan { get; set; } = string.Empty;

    public bool IsSigned { get; set; } = false;
    public DateTime? SignedAtUtc { get; set; }
    public string? SignatureThumbprint { get; set; }
    public string? AddendumText { get; set; }
    public DateTime? AddendumCreatedAtUtc { get; set; }
}

public class Prescription : BaseEntity
{
    public Guid ClinicalCaseId { get; set; }
    public ClinicalCase? ClinicalCase { get; set; }

    public Guid PrescribedByPractitionerId { get; set; }
    public Practitioner? PrescribedByPractitioner { get; set; }

    public string MedicationsJson { get; set; } = "[]";
    public string Instructions { get; set; } = string.Empty;
    public DateTime ValidUntilUtc { get; set; }
    public string DigitalSignature { get; set; } = string.Empty;
}

public class Appointment : BaseEntity
{
    public Guid PatientUserId { get; set; }
    public User? PatientUser { get; set; }

    public Guid PractitionerId { get; set; }
    public Practitioner? Practitioner { get; set; }

    public DateTime ScheduledStartUtc { get; set; }
    public DateTime ScheduledEndUtc { get; set; }
    public int DurationMinutes { get; set; } = 45;
    public AppointmentStatus Status { get; set; } = AppointmentStatus.Scheduled;
    public string RoomToken { get; set; } = Guid.NewGuid().ToString("N");
    public bool IsMultiPartyParentAllowed { get; set; } = false;
    public string MeetingUrl { get; set; } = string.Empty;

    public ConsultationSession? Session { get; set; }
}

public class ConsultationSession : BaseEntity
{
    public Guid AppointmentId { get; set; }
    public Appointment? Appointment { get; set; }

    public DateTime? ActualStartUtc { get; set; }
    public DateTime? ActualEndUtc { get; set; }
    public string SessionSummary { get; set; } = string.Empty;
    public int? PatientRating { get; set; }
    public string? PatientFeedback { get; set; }
}
