using PhoneDeAddiction.Application.DTOs;
using PhoneDeAddiction.Application.Services;
using PhoneDeAddiction.Domain.Entities;
using PhoneDeAddiction.Domain.Enums;
using Xunit;

namespace PhoneDeAddiction.Tests;

public class AssessmentScoringTests
{
    private readonly AssessmentScoringEngine _engine = new();

    private static AssessmentVersion CreateVersion(AssessmentCode code)
    {
        return new AssessmentVersion
        {
            Assessment = new Assessment
            {
                Code = code,
                Title = code.ToString()
            }
        };
    }

    [Fact]
    public void SasSv_MaleCutoff_Score31OrAbove_IsHighRisk()
    {
        // 10 items scored 3,3,3,3,3,3,3,3,4,3 = 31
        var answers = new List<QuestionAnswerDto>
        {
            new("SAS-01", 3), new("SAS-02", 3), new("SAS-03", 3), new("SAS-04", 3),
            new("SAS-05", 3), new("SAS-06", 3), new("SAS-07", 3), new("SAS-08", 3),
            new("SAS-09", 4), new("SAS-10", 3)
        };

        var version = CreateVersion(AssessmentCode.SAS_SV);
        var result = _engine.CalculateResult(version, answers, declaredGender: "Male");

        Assert.Equal(31, result.TotalScore);
        Assert.Equal("Severe", result.SeverityGrade);
        Assert.True(result.RequiresImmediateReview);
        Assert.Contains("exceeds the clinical threshold (31)", result.ClinicalInterpretation);
    }

    [Fact]
    public void SasSv_FemaleCutoff_Score31_IsSubThreshold_Score33_IsHighRisk()
    {
        // Score 31 for female
        var answers31 = new List<QuestionAnswerDto>
        {
            new("SAS-01", 3), new("SAS-02", 3), new("SAS-03", 3), new("SAS-04", 3),
            new("SAS-05", 3), new("SAS-06", 3), new("SAS-07", 3), new("SAS-08", 3),
            new("SAS-09", 4), new("SAS-10", 3)
        };

        var version = CreateVersion(AssessmentCode.SAS_SV);
        var result31 = _engine.CalculateResult(version, answers31, declaredGender: "Female");

        // Score 31 is below female cutoff (33), so not HighRisk
        Assert.Equal(31, result31.TotalScore);
        Assert.False(result31.RequiresImmediateReview);
        Assert.NotEqual("Severe", result31.SeverityGrade);

        // Score 33 for female
        var answers33 = new List<QuestionAnswerDto>
        {
            new("SAS-01", 4), new("SAS-02", 4), new("SAS-03", 3), new("SAS-04", 3),
            new("SAS-05", 3), new("SAS-06", 3), new("SAS-07", 3), new("SAS-08", 3),
            new("SAS-09", 4), new("SAS-10", 3)
        };

        var result33 = _engine.CalculateResult(version, answers33, declaredGender: "Female");
        Assert.Equal(33, result33.TotalScore);
        Assert.True(result33.RequiresImmediateReview);
        Assert.Equal("Severe", result33.SeverityGrade);
    }

    [Fact]
    public void SasSv_UndisclosedOrNonBinary_AppliesConservativeCutoff()
    {
        var answers = new List<QuestionAnswerDto>
        {
            new("SAS-01", 3), new("SAS-02", 3), new("SAS-03", 3), new("SAS-04", 3),
            new("SAS-05", 3), new("SAS-06", 3), new("SAS-07", 3), new("SAS-08", 3),
            new("SAS-09", 4), new("SAS-10", 3)
        };

        var version = CreateVersion(AssessmentCode.SAS_SV);
        // NonBinary or Undisclosed should default conservatively to 31
        var result = _engine.CalculateResult(version, answers, declaredGender: null);

        Assert.Equal(31, result.TotalScore);
        Assert.True(result.RequiresImmediateReview);
        Assert.Contains("31", result.ClinicalInterpretation);
    }

    [Fact]
    public void PhqGad_SelfHarmQuestion9_TriggersEmergencyCrisisSafetyGate()
    {
        // Low general mood scores, but PHQ-09 (self-harm) > 0
        var answers = new List<QuestionAnswerDto>
        {
            new("PHQ-01", 1),
            new("PHQ-02", 0),
            new("PHQ-03", 0),
            new("PHQ-04", 1),
            new("PHQ-05", 0),
            new("PHQ-06", 0),
            new("PHQ-07", 0),
            new("PHQ-08", 0),
            new("PHQ-09", 2), // Positive response to thoughts of self-harm
            new("GAD-01", 1),
            new("GAD-02", 1),
            new("GAD-03", 0),
            new("GAD-04", 0),
            new("GAD-05", 0),
            new("GAD-06", 0),
            new("GAD-07", 0)
        };

        var version = CreateVersion(AssessmentCode.PHQ9_GAD7);
        var result = _engine.CalculateResult(version, answers, declaredGender: "Male");

        // Safety gate assertions
        Assert.True(result.CrisisModalTriggered, "Crisis modal MUST be triggered when PHQ-09 > 0");
        Assert.True(result.RequiresImmediateReview, "RequiresImmediateReview MUST be true for self-harm endorsement");
        Assert.Contains("CRITICAL ALERT", result.SeverityLabel);
        Assert.NotEmpty(result.CrisisHelplines);
        Assert.Contains(result.CrisisHelplines, h => h.Contains("14416")); // Tele-MANAS
        Assert.Contains(result.CrisisHelplines, h => h.Contains("9999 666 555")); // Vandrevala
        Assert.Contains(result.CrisisHelplines, h => h.Contains("988")); // 988 Lifeline
    }

    [Fact]
    public void PhqGad_ZeroSelfHarm_DoesNotTriggerCrisisGate()
    {
        var answers = new List<QuestionAnswerDto>
        {
            new("PHQ-01", 1),
            new("PHQ-02", 1),
            new("PHQ-03", 1),
            new("PHQ-04", 1),
            new("PHQ-05", 1),
            new("PHQ-06", 1),
            new("PHQ-07", 1),
            new("PHQ-08", 1),
            new("PHQ-09", 0), // Negative response to self-harm
            new("GAD-01", 1),
            new("GAD-02", 1),
            new("GAD-03", 1),
            new("GAD-04", 1),
            new("GAD-05", 1),
            new("GAD-06", 1),
            new("GAD-07", 1)
        };

        var version = CreateVersion(AssessmentCode.PHQ9_GAD7);
        var result = _engine.CalculateResult(version, answers, declaredGender: "Male");

        Assert.False(result.CrisisModalTriggered, "Crisis modal must NOT be triggered when PHQ-09 == 0");
        Assert.Empty(result.CrisisHelplines);
    }

    [Fact]
    public void Bsmas_SocialMediaAddictionCutoff_Score19OrAbove_IsSevere()
    {
        var answers = new List<QuestionAnswerDto>
        {
            new("BSMAS-01", 4),
            new("BSMAS-02", 4),
            new("BSMAS-03", 4),
            new("BSMAS-04", 3),
            new("BSMAS-05", 2),
            new("BSMAS-06", 2)
        }; // Total 19

        var version = CreateVersion(AssessmentCode.BSMAS);
        var result = _engine.CalculateResult(version, answers, declaredGender: null);

        Assert.Equal(19, result.TotalScore);
        Assert.Equal("Severe", result.SeverityGrade);
        Assert.True(result.RequiresImmediateReview);
    }

    [Fact]
    public void Igds9Sf_GamingDisorder_FiveSevereCriteria_TriggersDisorderRisk()
    {
        var answers = new List<QuestionAnswerDto>
        {
            new("IGDS-01", 4), // Criteria 1 >= 4
            new("IGDS-02", 4), // Criteria 2 >= 4
            new("IGDS-03", 5), // Criteria 3 >= 4
            new("IGDS-04", 4), // Criteria 4 >= 4
            new("IGDS-05", 4), // Criteria 5 >= 4
            new("IGDS-06", 2),
            new("IGDS-07", 1),
            new("IGDS-08", 2),
            new("IGDS-09", 1)
        };

        var version = CreateVersion(AssessmentCode.IGDS9_SF);
        var result = _engine.CalculateResult(version, answers, declaredGender: null);

        Assert.Equal("Severe", result.SeverityGrade);
        Assert.True(result.RequiresImmediateReview);
        Assert.Equal(5, result.SubDomainScores["CriteriaMetCount"]);
    }
}
