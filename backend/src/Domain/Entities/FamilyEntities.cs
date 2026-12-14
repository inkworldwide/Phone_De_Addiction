using PhoneDeAddiction.Domain.Common;

namespace PhoneDeAddiction.Domain.Entities;

public enum ParentChildLinkStatus
{
    PendingConsent = 1,
    Active = 2,
    Revoked = 3
}

public class ParentChildLink : BaseEntity
{
    public Guid ParentUserId { get; set; }
    public User? ParentUser { get; set; }

    public Guid ChildUserId { get; set; }
    public User? ChildUser { get; set; }

    public string RelationshipType { get; set; } = "Parent";
    public ParentChildLinkStatus LinkStatus { get; set; } = ParentChildLinkStatus.Active;
    public string PairingToken { get; set; } = string.Empty;
    public DateTime? PairingTokenExpiresAtUtc { get; set; }
    public DateTime? VerifiedAtUtc { get; set; }

    public ICollection<FamilyPact> FamilyPacts { get; set; } = new List<FamilyPact>();
    public ICollection<ScreenTimeRequest> Requests { get; set; } = new List<ScreenTimeRequest>();
    public ICollection<BehavioralIncident> Incidents { get; set; } = new List<BehavioralIncident>();
}

public class FamilyPact : BaseEntity
{
    public Guid ParentChildLinkId { get; set; }
    public ParentChildLink? ParentChildLink { get; set; }

    public string Title { get; set; } = "Family Digital Wellness Pact";
    public int DailyScreenQuotaMinutes { get; set; } = 90;
    public string BedtimeCurfew { get; set; } = "21:00";
    public string StudyModeHoursJson { get; set; } = "[\"16:00-18:00\"]";
    public string AgreedPrivileges { get; set; } = "Extra 30 mins weekend gaming if weekly offline tasks completed.";
    public string? ParentSignature { get; set; }
    public string? ChildSignature { get; set; }
    public DateTime? SignedAtUtc { get; set; }
    public bool IsActive { get; set; } = true;
}

public enum ScreenTimeRequestStatus
{
    Pending = 1,
    Approved = 2,
    Rejected = 3
}

public class ScreenTimeRequest : BaseEntity
{
    public Guid ParentChildLinkId { get; set; }
    public ParentChildLink? ParentChildLink { get; set; }

    public int RequestedMinutes { get; set; } = 30;
    public string ReasonCategory { get; set; } = "Homework";
    public string Justification { get; set; } = string.Empty;
    public ScreenTimeRequestStatus Status { get; set; } = ScreenTimeRequestStatus.Pending;
    public DateTime? DecidedAtUtc { get; set; }
    public string? DecisionNotes { get; set; }
}

public enum IncidentType
{
    ScreenRefusal = 1,
    Tantrum = 2,
    SleepSneak = 3,
    PositiveUnpluggedAct = 4
}

public class BehavioralIncident : BaseEntity
{
    public Guid ParentChildLinkId { get; set; }
    public ParentChildLink? ParentChildLink { get; set; }

    public IncidentType Type { get; set; }
    public int IntensityRating { get; set; } = 3; // 1 - 5
    public string Notes { get; set; } = string.Empty;
    public DateTime LoggedAtUtc { get; set; } = DateTime.UtcNow;
}
