using PhoneDeAddiction.Domain.Common;

namespace PhoneDeAddiction.Domain.Entities;

public class CBTModule : BaseEntity
{
    public string ModuleCode { get; set; } = string.Empty; // URGE_SURF, TRIGGER_ID, COG_REFRAME, HABIT_REDESIGN
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string ContentMarkdown { get; set; } = string.Empty;
    public string ExercisesJson { get; set; } = "[]";
    public int Order { get; set; } = 1;
    public bool IsActive { get; set; } = true;
}

public class CBTProgress : BaseEntity
{
    public Guid UserId { get; set; }
    public User? User { get; set; }

    public Guid CBTModuleId { get; set; }
    public CBTModule? CBTModule { get; set; }

    public int CompletionPercentage { get; set; } = 0;
    public string UserReflectionsJson { get; set; } = "{}";
    public DateTime? CompletedAtUtc { get; set; }
}

public class UrgeSurfingLog : BaseEntity
{
    public Guid UserId { get; set; }
    public User? User { get; set; }

    public int PreUrgeIntensity { get; set; } // 1 - 10
    public int PostUrgeIntensity { get; set; } // 1 - 10
    public string GroundingTechnique { get; set; } = "BoxBreathing_4x4";
    public int DurationSeconds { get; set; } = 120;
    public string TriggerContext { get; set; } = "SocialMediaCompulsion";
    public string? ReflectionNote { get; set; }
}

public class FocusSession : BaseEntity
{
    public Guid UserId { get; set; }
    public User? User { get; set; }

    public int PlannedMinutes { get; set; } = 25;
    public int CompletedMinutes { get; set; } = 25;
    public bool SuccessfullyCompleted { get; set; } = true;
    public int DistractionAttemptsCount { get; set; } = 0;
    public string SessionTag { get; set; } = "DeepWork";
}

public class ScreenTimeLog : BaseEntity
{
    public Guid UserId { get; set; }
    public User? User { get; set; }

    public DateOnly LogDate { get; set; }
    public int TotalScreenMinutes { get; set; }
    public int SocialMediaMinutes { get; set; }
    public int GamingMinutes { get; set; }
    public int EntertainmentMinutes { get; set; }
    public int NighttimeUnlockCount { get; set; }
    public TimeOnly? PhoneShutoffTime { get; set; }
    public bool MetTargetQuota { get; set; } = true;
}

public class UserStreak : BaseEntity
{
    public Guid UserId { get; set; }
    public User? User { get; set; }

    public int CurrentStreakDays { get; set; } = 0;
    public int LongestStreakDays { get; set; } = 0;
    public DateOnly? LastCheckInDate { get; set; }
    public int DetoxCoinBalance { get; set; } = 0;
    public int LifetimeCoinsEarned { get; set; } = 0;
}

public class RewardTransaction : BaseEntity
{
    public Guid UserId { get; set; }
    public User? User { get; set; }

    public int CoinAmount { get; set; }
    public string Reason { get; set; } = "DailyCheckIn";
    public string Type { get; set; } = "Earned"; // Earned, Redeemed
    public string? ReferenceId { get; set; }
}

public class VirtualForest : BaseEntity
{
    public Guid UserId { get; set; }
    public User? User { get; set; }

    public int HealthyTreesCount { get; set; } = 1;
    public string CurrentTreeStage { get; set; } = "Sprout"; // Seed, Sprout, Sapling, MatureTree
    public int CurrentTreeGrowthPercent { get; set; } = 25;
    public DateTime LastWateredUtc { get; set; } = DateTime.UtcNow;

    public ICollection<RealTreePledge> TreePledges { get; set; } = new List<RealTreePledge>();
}

public class RealTreePledge : BaseEntity
{
    public Guid VirtualForestId { get; set; }
    public VirtualForest? VirtualForest { get; set; }

    public Guid UserId { get; set; }
    public User? User { get; set; }

    public string Status { get; set; } = "Pledged"; // Pledged, Sponsored, PlantedByNGO, CertificateIssued
    public string PartnerNgoName { get; set; } = "Green Earth Foundation Trust";
    public string? TreeCoordinates { get; set; }
    public string? CertificateUrl { get; set; }
    public DateTime? PlantedAtUtc { get; set; }
}
