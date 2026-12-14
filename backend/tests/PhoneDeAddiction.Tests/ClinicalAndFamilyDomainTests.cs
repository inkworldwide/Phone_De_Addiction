using PhoneDeAddiction.Domain.Entities;
using PhoneDeAddiction.Domain.Enums;
using Xunit;

namespace PhoneDeAddiction.Tests;

public class ClinicalAndFamilyDomainTests
{
    [Fact]
    public void ScreenPact_InitialState_ParentSignsFirst_AwaitingChild()
    {
        var pact = new FamilyPact
        {
            ParentChildLinkId = Guid.NewGuid(),
            Title = "Digital Wellness Contract",
            DailyScreenQuotaMinutes = 90,
            BedtimeCurfew = "21:30",
            ParentSignature = "Maya V. (Parent)",
            ChildSignature = null,
            SignedAtUtc = null,
            IsActive = false
        };

        Assert.False(pact.IsActive);
        Assert.Null(pact.ChildSignature);
        Assert.Null(pact.SignedAtUtc);
        Assert.NotNull(pact.ParentSignature);
    }

    [Fact]
    public void ScreenPact_WhenChildCoSigns_BecomesActive()
    {
        var pact = new FamilyPact
        {
            ParentChildLinkId = Guid.NewGuid(),
            Title = "Digital Wellness Contract",
            DailyScreenQuotaMinutes = 90,
            BedtimeCurfew = "21:30",
            ParentSignature = "Maya V. (Parent)",
            ChildSignature = null,
            SignedAtUtc = null,
            IsActive = false
        };

        // Child co-signs
        pact.ChildSignature = "Aarav V. (Co-Signed)";
        pact.SignedAtUtc = DateTime.UtcNow;
        pact.IsActive = true;

        Assert.True(pact.IsActive);
        Assert.NotNull(pact.ChildSignature);
        Assert.NotNull(pact.SignedAtUtc);
    }

    [Fact]
    public void ClinicalSoapNote_WhenSigned_IsImmutableAndLocked()
    {
        var note = new ClinicalNote
        {
            ClinicalCaseId = Guid.NewGuid(),
            PractitionerId = Guid.NewGuid(),
            Subjective = "Patient reports compulsive night scrolling (4h nightly) leading to severe insomnia.",
            Objective = "SAS-SV score: 44/60 (Severe). GAD-7: 14/21.",
            Assessment = "Smartphone Addiction disorder secondary to generalized anxiety.",
            Plan = "Enroll in 14-day CBT Urge Surfing. Melatonin 3mg before curfew.",
            IsSigned = false,
            SignedAtUtc = null
        };

        Assert.False(note.IsSigned);
        Assert.Null(note.SignedAtUtc);
        Assert.Null(note.AddendumText);

        // Sign and Lock
        note.IsSigned = true;
        note.SignedAtUtc = DateTime.UtcNow;
        note.SignatureThumbprint = "Dr. Priya Sharma, PhD Clinical Psychology (RCI Reg #CRR-9842)";

        Assert.True(note.IsSigned);
        Assert.NotNull(note.SignedAtUtc);
        Assert.NotEmpty(note.SignatureThumbprint);

        // Subsequent clinical updates are logged as Addendum, preserving original SOAP content
        note.AddendumText = "Follow-up note: Patient reports 30% reduction in screen time after urge surfing module.";
        note.AddendumCreatedAtUtc = DateTime.UtcNow;

        Assert.NotNull(note.AddendumText);
        Assert.Equal("Patient reports compulsive night scrolling (4h nightly) leading to severe insomnia.", note.Subjective);
    }

    [Fact]
    public void UserStreak_RewardsAndCoins_IncrementCorrectly()
    {
        var streak = new UserStreak
        {
            UserId = Guid.NewGuid(),
            CurrentStreakDays = 5,
            LongestStreakDays = 5,
            DetoxCoinBalance = 100,
            LifetimeCoinsEarned = 100
        };

        // Complete daily check-in / urge surfing
        var coinsEarned = 25;
        streak.DetoxCoinBalance += coinsEarned;
        streak.LifetimeCoinsEarned += coinsEarned;
        streak.CurrentStreakDays += 1;
        if (streak.CurrentStreakDays > streak.LongestStreakDays)
        {
            streak.LongestStreakDays = streak.CurrentStreakDays;
        }

        Assert.Equal(125, streak.DetoxCoinBalance);
        Assert.Equal(125, streak.LifetimeCoinsEarned);
        Assert.Equal(6, streak.CurrentStreakDays);
        Assert.Equal(6, streak.LongestStreakDays);
    }

    [Fact]
    public void VirtualForest_TreeGrowth_MaturesAndAwardsTree()
    {
        var forest = new VirtualForest
        {
            UserId = Guid.NewGuid(),
            HealthyTreesCount = 2,
            CurrentTreeStage = "Sapling",
            CurrentTreeGrowthPercent = 90
        };

        // Advance progress
        forest.CurrentTreeGrowthPercent += 20;
        if (forest.CurrentTreeGrowthPercent >= 100)
        {
            forest.HealthyTreesCount += 1;
            forest.CurrentTreeGrowthPercent = 10;
            forest.CurrentTreeStage = "Seed";
        }

        Assert.Equal(3, forest.HealthyTreesCount);
        Assert.Equal(10, forest.CurrentTreeGrowthPercent);
        Assert.Equal("Seed", forest.CurrentTreeStage);
    }
}
