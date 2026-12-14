using PhoneDeAddiction.Application.DTOs;
using PhoneDeAddiction.Application.Interfaces;
using PhoneDeAddiction.Domain.Entities;
using PhoneDeAddiction.Domain.Enums;

namespace PhoneDeAddiction.Application.Services;

public class AssessmentScoringEngine : IAssessmentScoringEngine
{
    public AssessmentResultDto CalculateResult(AssessmentVersion version, List<QuestionAnswerDto> answers, string? declaredGender)
    {
        var code = version.Assessment?.Code ?? AssessmentCode.SAS_SV;
        var title = version.Assessment?.Title ?? "Assessment";
        var answerMap = answers.ToDictionary(a => a.QuestionCode, a => a.Value);

        return code switch
        {
            AssessmentCode.SAS_SV => CalculateSasSv(title, answerMap, declaredGender),
            AssessmentCode.BSMAS => CalculateBsmas(title, answerMap),
            AssessmentCode.IGDS9_SF => CalculateIgds(title, answerMap),
            AssessmentCode.PHQ9_GAD7 => CalculatePhqGad(title, answerMap),
            AssessmentCode.COGNITIVE_ASRS => CalculateCognitiveAsrs(title, answerMap),
            _ => CalculateGenericSum(title, code.ToString(), answerMap)
        };
    }

    private static AssessmentResultDto CalculateSasSv(string title, Dictionary<string, int> answers, string? gender)
    {
        decimal totalScore = answers.Values.Sum();
        decimal maxScore = 60;

        // Cutoffs: Male >= 31, Female >= 33, Undisclosed/Conservative >= 31
        var isFemale = string.Equals(gender, "Female", StringComparison.OrdinalIgnoreCase);
        var cutoff = isFemale ? 33 : 31;
        var isHighRisk = totalScore >= cutoff;

        var severity = isHighRisk ? SeverityGrade.Severe : (totalScore >= 22 ? SeverityGrade.Moderate : SeverityGrade.Normal);
        var severityLabel = isHighRisk ? "High Risk of Smartphone Addiction" : (totalScore >= 22 ? "Moderate Screen Dependency" : "Healthy Smartphone Usage");

        var subDomains = new Dictionary<string, decimal>
        {
            ["PhysicalSymptoms"] = answers.GetValueOrDefault("SAS-03", 0),
            ["Withdrawal"] = answers.GetValueOrDefault("SAS-04", 0) + answers.GetValueOrDefault("SAS-05", 0) + answers.GetValueOrDefault("SAS-06", 0) + answers.GetValueOrDefault("SAS-08", 0),
            ["Tolerance"] = answers.GetValueOrDefault("SAS-07", 0) + answers.GetValueOrDefault("SAS-09", 0),
            ["DailyLifeDisturbance"] = answers.GetValueOrDefault("SAS-01", 0) + answers.GetValueOrDefault("SAS-02", 0) + answers.GetValueOrDefault("SAS-10", 0)
        };

        var interpretation = isHighRisk
            ? $"Your score of {totalScore}/60 exceeds the clinical threshold ({cutoff}). You demonstrate significant tolerance, craving, and interference with daily responsibilities."
            : $"Your score of {totalScore}/60 is within manageable boundaries ({cutoff} threshold). Minor digital habit adjustments recommended.";

        var recommendedAction = isHighRisk
            ? "Immediate 1-on-1 Consultation with Clinical Psychologist & Activation of CBT Module 1 (Urge Surfing)."
            : "Enrollment in Self-Guided 14-Day Digital Detox Challenge & Daily Curfew Tracking.";

        return new AssessmentResultDto(
            Guid.NewGuid(),
            AssessmentCode.SAS_SV.ToString(),
            title,
            totalScore,
            maxScore,
            severity.ToString(),
            severityLabel,
            subDomains,
            interpretation,
            recommendedAction,
            RequiresImmediateReview: isHighRisk,
            CrisisModalTriggered: false,
            CrisisHelplines: new List<string>()
        );
    }

    private static AssessmentResultDto CalculateBsmas(string title, Dictionary<string, int> answers)
    {
        decimal totalScore = answers.Values.Sum();
        decimal maxScore = 30;
        var isHighRisk = totalScore >= 19;
        var severity = isHighRisk ? SeverityGrade.Severe : (totalScore >= 13 ? SeverityGrade.Moderate : SeverityGrade.Normal);
        var severityLabel = isHighRisk ? "High Risk Social Media Compulsion" : (totalScore >= 13 ? "Moderate Social Media Dependency" : "Low / Healthy Social Media Usage");

        var subDomains = new Dictionary<string, decimal>
        {
            ["Salience"] = answers.GetValueOrDefault("BSMAS-01", 0),
            ["Tolerance"] = answers.GetValueOrDefault("BSMAS-02", 0),
            ["MoodModification"] = answers.GetValueOrDefault("BSMAS-03", 0),
            ["Relapse"] = answers.GetValueOrDefault("BSMAS-04", 0),
            ["Withdrawal"] = answers.GetValueOrDefault("BSMAS-05", 0),
            ["Conflict"] = answers.GetValueOrDefault("BSMAS-06", 0)
        };

        var interpretation = isHighRisk
            ? $"Your score of {totalScore}/30 indicates high compulsion toward social media platforms (threshold 19). Compulsive checking is affecting your mood and productivity."
            : $"Your score of {totalScore}/30 reflects non-addictive, casual social media interaction.";

        var recommendedAction = isHighRisk
            ? "Enrollment in 7-Day Social Media Fast, Notification Silencing Protocol & CBT for Online Validation."
            : "Set 45-minute daily social media app timer and disable infinite scroll.";

        return new AssessmentResultDto(
            Guid.NewGuid(),
            AssessmentCode.BSMAS.ToString(),
            title,
            totalScore,
            maxScore,
            severity.ToString(),
            severityLabel,
            subDomains,
            interpretation,
            recommendedAction,
            RequiresImmediateReview: isHighRisk,
            CrisisModalTriggered: false,
            CrisisHelplines: new List<string>()
        );
    }

    private static AssessmentResultDto CalculateIgds(string title, Dictionary<string, int> answers)
    {
        decimal totalScore = answers.Values.Sum();
        decimal maxScore = 45;

        // DSM-5 rule: 5 or more criteria scored 4 or 5
        var highCriteriaCount = answers.Values.Count(v => v >= 4);
        var isDisorderRisk = highCriteriaCount >= 5;

        var severity = isDisorderRisk ? SeverityGrade.Severe : (highCriteriaCount >= 3 ? SeverityGrade.Moderate : SeverityGrade.Normal);
        var severityLabel = isDisorderRisk ? "High Risk of Internet Gaming Disorder" : (highCriteriaCount >= 3 ? "At-Risk Gaming Patterns" : "Recreational / Non-Problematic Gaming");

        var subDomains = new Dictionary<string, decimal>
        {
            ["CriteriaMetCount"] = highCriteriaCount,
            ["PreoccupationScore"] = answers.GetValueOrDefault("IGDS-01", 0),
            ["EscapismScore"] = answers.GetValueOrDefault("IGDS-08", 0),
            ["FunctionalRiskScore"] = answers.GetValueOrDefault("IGDS-09", 0)
        };

        var interpretation = isDisorderRisk
            ? $"You endorsed {highCriteriaCount} out of 9 DSM-5 gaming disorder criteria at severe levels (threshold 5). Gaming is displacing sleep, relationships, or academic/career focus."
            : $"You endorsed {highCriteriaCount} out of 9 criteria. Your gaming remains largely recreational.";

        var recommendedAction = isDisorderRisk
            ? "Parent Alert Generated (if minor) & Consultation with Gaming Behavioral Addiction Specialist."
            : "Enforce Bedtime Game Restrictions and study-time app blockers.";

        return new AssessmentResultDto(
            Guid.NewGuid(),
            AssessmentCode.IGDS9_SF.ToString(),
            title,
            totalScore,
            maxScore,
            severity.ToString(),
            severityLabel,
            subDomains,
            interpretation,
            recommendedAction,
            RequiresImmediateReview: isDisorderRisk,
            CrisisModalTriggered: false,
            CrisisHelplines: new List<string>()
        );
    }

    private static AssessmentResultDto CalculatePhqGad(string title, Dictionary<string, int> answers)
    {
        var phqScore = answers.Where(kvp => kvp.Key.StartsWith("PHQ-")).Sum(kvp => kvp.Value);
        var gadScore = answers.Where(kvp => kvp.Key.StartsWith("GAD-")).Sum(kvp => kvp.Value);
        decimal totalScore = phqScore + gadScore;
        decimal maxScore = 48; // 27 (PHQ) + 21 (GAD)

        // CRITICAL SAFETY GATE: Check PHQ-09 (Thoughts of self-harm / suicide)
        var phq9ItemScore = answers.GetValueOrDefault("PHQ-09", 0);
        var crisisTriggered = phq9ItemScore > 0;

        var subDomains = new Dictionary<string, decimal>
        {
            ["Depression_PHQ9"] = phqScore,
            ["Anxiety_GAD7"] = gadScore,
            ["SelfHarmItemScore"] = phq9ItemScore
        };

        var severity = (phqScore >= 15 || gadScore >= 15 || crisisTriggered)
            ? SeverityGrade.Severe
            : ((phqScore >= 10 || gadScore >= 10) ? SeverityGrade.Moderate : SeverityGrade.Normal);

        var severityLabel = crisisTriggered
            ? "CRITICAL ALERT: Imminent Clinical Triage Required"
            : (severity == SeverityGrade.Severe ? "Severe Co-Occurring Anxiety / Depression" : (severity == SeverityGrade.Moderate ? "Moderate Mood / Anxiety Disturbance" : "Normal Mood Profile"));

        var interpretation = crisisTriggered
            ? "A positive response was recorded regarding thoughts of self-harm or hurting yourself. Immediate human clinical support is indicated."
            : $"PHQ-9 Depression Score: {phqScore}/27; GAD-7 Anxiety Score: {gadScore}/21. Screen usage may function as an avoidant coping mechanism for underlying emotional distress.";

        var recommendedAction = crisisTriggered
            ? "IMMEDIATE EMERGENCY SUPPORT: Connect with 24/7 crisis helplines below or consult on-duty clinical supervisor."
            : (severity == SeverityGrade.Severe
                ? "Referral to Board-Certified Psychiatrist for Dual-Diagnosis Evaluation (Screen Addiction + Mood Disturbance)."
                : "Anxiety-Focused CBT Workbook and Stress Management Modules.");

        var crisisHelplines = new List<string>
        {
            "Tele-MANAS (Govt of India 24/7 National Mental Health Helpline): 14416 / 1800-891-4416",
            "Vandrevala Foundation (24/7 Crisis Hotline): 9999 666 555",
            "iCall Psychosocial Helpline: 9152987821",
            "Global Crisis Line (USA/Canada): 988"
        };

        return new AssessmentResultDto(
            Guid.NewGuid(),
            AssessmentCode.PHQ9_GAD7.ToString(),
            title,
            totalScore,
            maxScore,
            severity.ToString(),
            severityLabel,
            subDomains,
            interpretation,
            recommendedAction,
            RequiresImmediateReview: crisisTriggered || severity == SeverityGrade.Severe,
            CrisisModalTriggered: crisisTriggered,
            CrisisHelplines: crisisTriggered ? crisisHelplines : new List<string>()
        );
    }

    private static AssessmentResultDto CalculateCognitiveAsrs(string title, Dictionary<string, int> answers)
    {
        decimal totalScore = answers.Values.Sum();
        decimal maxScore = 24;

        // 4 or more items scored at 3 or 4 ("Often" or "Very Often")
        var highRiskItems = answers.Values.Count(v => v >= 3);
        var isHighAdhdRisk = highRiskItems >= 4;

        var severity = isHighAdhdRisk ? SeverityGrade.Severe : (highRiskItems >= 2 ? SeverityGrade.Moderate : SeverityGrade.Normal);
        var severityLabel = isHighAdhdRisk ? "High Executive Dysfunction / Digital Brain Fog" : "Normal Cognitive Focus Stamina";

        var subDomains = new Dictionary<string, decimal>
        {
            ["HighRiskItemsEndorsed"] = highRiskItems,
            ["TaskSwitchingScore"] = answers.GetValueOrDefault("COG-03", 0),
            ["ImpulsivityScore"] = answers.GetValueOrDefault("COG-04", 0) + answers.GetValueOrDefault("COG-05", 0),
            ["WorkingMemoryScore"] = answers.GetValueOrDefault("COG-06", 0)
        };

        var interpretation = isHighAdhdRisk
            ? $"You endorsed {highRiskItems}/6 attention fragmentation criteria at high frequencies. High susceptibility to notification addiction and cognitive task-switching fatigue."
            : $"Your score of {totalScore}/24 indicates standard attention resilience with manageable digital distraction.";

        var recommendedAction = isHighAdhdRisk
            ? "Deep Work & Monotropism Focus Training + Optional ADHD Psychiatric Screening Intake."
            : "Implement 25-minute Pomodoro focus sprints with social app blockers.";

        return new AssessmentResultDto(
            Guid.NewGuid(),
            AssessmentCode.COGNITIVE_ASRS.ToString(),
            title,
            totalScore,
            maxScore,
            severity.ToString(),
            severityLabel,
            subDomains,
            interpretation,
            recommendedAction,
            RequiresImmediateReview: isHighAdhdRisk,
            CrisisModalTriggered: false,
            CrisisHelplines: new List<string>()
        );
    }

    private static AssessmentResultDto CalculateGenericSum(string title, string code, Dictionary<string, int> answers)
    {
        decimal total = answers.Values.Sum();
        return new AssessmentResultDto(
            Guid.NewGuid(),
            code,
            title,
            total,
            100,
            SeverityGrade.Moderate.ToString(),
            "Screening Assessment Completed",
            new Dictionary<string, decimal> { ["Score"] = total },
            $"Your screening completed with a score of {total}. Detailed evaluation scheduled with assigned counselor.",
            "Continue with recommended habit restructuring modules.",
            RequiresImmediateReview: false,
            CrisisModalTriggered: false,
            CrisisHelplines: new List<string>()
        );
    }
}
