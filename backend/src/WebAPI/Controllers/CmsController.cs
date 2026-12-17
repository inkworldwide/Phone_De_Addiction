using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PhoneDeAddiction.Application.Common;

namespace PhoneDeAddiction.WebAPI.Controllers;

[ApiController]
[Route("api/v1/cms")]
public class CmsController : ControllerBase
{
    private static readonly string CmsFilePath = Path.Combine(AppContext.BaseDirectory, "cms_content.json");
    private static readonly object FileLock = new();

    [HttpGet("content")]
    public ActionResult<ApiResponse<object>> GetContent()
    {
        lock (FileLock)
        {
            var content = LoadOrInitializeCmsContent();
            return Ok(ApiResponse<object>.Ok(content));
        }
    }

    [Authorize]
    [HttpPut("content")]
    [HttpPut("/api/v1/admin/cms/content")]
    public ActionResult<ApiResponse<object>> UpdateContent([FromBody] JsonElement newContent)
    {
        lock (FileLock)
        {
            try
            {
                var options = new JsonSerializerOptions { WriteIndented = true };
                var json = JsonSerializer.Serialize(newContent, options);
                System.IO.File.WriteAllText(CmsFilePath, json);
                return Ok(ApiResponse<object>.Ok(newContent, "Site content updated successfully across all sections."));
            }
            catch (Exception ex)
            {
                return BadRequest(ApiResponse<object>.Fail($"Failed to save content: {ex.Message}"));
            }
        }
    }

    [Authorize]
    [HttpPost("reset")]
    [HttpPost("/api/v1/admin/cms/reset")]
    public ActionResult<ApiResponse<object>> ResetToDefaults()
    {
        lock (FileLock)
        {
            if (System.IO.File.Exists(CmsFilePath))
            {
                System.IO.File.Delete(CmsFilePath);
            }
            var defaults = LoadOrInitializeCmsContent();
            return Ok(ApiResponse<object>.Ok(defaults, "Site content reset to official clinical defaults."));
        }
    }

    private static object LoadOrInitializeCmsContent()
    {
        if (System.IO.File.Exists(CmsFilePath))
        {
            try
            {
                var raw = System.IO.File.ReadAllText(CmsFilePath);
                var doc = JsonSerializer.Deserialize<JsonElement>(raw);
                return doc;
            }
            catch
            {
                // Fall back to defaults if corrupted
            }
        }

        var defaultContent = GetDefaultCmsStructure();
        var json = JsonSerializer.Serialize(defaultContent, new JsonSerializerOptions { WriteIndented = true });
        System.IO.File.WriteAllText(CmsFilePath, json);
        return defaultContent;
    }

    private static object GetDefaultCmsStructure()
    {
        return new
        {
            HeroSlides = new[]
            {
                new
                {
                    Id = 1,
                    Image = "/images/hero/hero-phone-addiction.jpg",
                    BadgeIcon = "Smartphone",
                    BadgeText = "Evidence-Based Digital Behavioral Therapeutics",
                    TitleLine1 = "Screen Addiction",
                    TitleHighlight = "Reclaim Your Time",
                    Description = "Scientific screening and habit restructuring for compulsive smartphone overuse, infinite feed scrolling, and dopamine craving loops.",
                    PrimaryBtnText = "Take Free Screening (SAS-SV)",
                    PrimaryBtnAction = "SAS_SV",
                    SecondaryBtnText = "Meet Clinical Team",
                    SecondaryBtnAction = "clinicians",
                    TrustPoints = new[]
                    {
                        new { Icon = "ShieldCheck", Text = "HIPAA & Indian DPDP Compliant" },
                        new { Icon = "CheckCircle2", Text = "100% Confidential & Anonymized" },
                        new { Icon = "Activity", Text = "Automated 24/7 Crisis Safety Gate" }
                    }
                },
                new
                {
                    Id = 2,
                    Image = "/images/hero/hero-digital-detox.jpg",
                    BadgeIcon = "Brain",
                    BadgeText = "CBT Grounding & Mindfulness Therapy",
                    TitleLine1 = "Break The Compulsion",
                    TitleHighlight = "Ride The Urge Wave",
                    Description = "Master evidence-based 2-minute urge surfing to ride out acute phone cravings. Replace compulsive screen unlocks with calm neuro-cognitive grounding.",
                    PrimaryBtnText = "Start 2-Min Urge Surfer",
                    PrimaryBtnAction = "cbt",
                    SecondaryBtnText = "Social Media Compulsion (BSMAS)",
                    SecondaryBtnAction = "BSMAS",
                    TrustPoints = new[]
                    {
                        new { Icon = "Brain", Text = "Clinically Normed Scales" },
                        new { Icon = "CheckCircle2", Text = "Zero Judgmental Shaming" },
                        new { Icon = "Activity", Text = "14-Day Structured Detox" }
                    }
                },
                new
                {
                    Id = 3,
                    Image = "/images/hero/hero-sleep-reset.jpg",
                    BadgeIcon = "Moon",
                    BadgeText = "Screen-Induced Sleep Recovery (PSQI)",
                    TitleLine1 = "End Bedtime Scrolling",
                    TitleHighlight = "Restore Deep Sleep",
                    Description = "Assess blue light disruption, nighttime screen check latency, and melatonin suppression with our specialized bedtime wind-down protocol.",
                    PrimaryBtnText = "Take Sleep Screener (PSQI)",
                    PrimaryBtnAction = "SLEEP_PSQI",
                    SecondaryBtnText = "Gaming Disorder Test (IGDS9-SF)",
                    SecondaryBtnAction = "IGDS9_SF",
                    TrustPoints = new[]
                    {
                        new { Icon = "Moon", Text = "Overcome Late-Night Unlocks" },
                        new { Icon = "CheckCircle2", Text = "60-Min Analog Wind-Down" },
                        new { Icon = "Activity", Text = "Clinical Sleep Triage" }
                    }
                },
                new
                {
                    Id = 4,
                    Image = "/images/hero/hero-doctor-consultation.jpg",
                    BadgeIcon = "Stethoscope",
                    BadgeText = "1-on-1 Confidential Tele-Psychology",
                    TitleLine1 = "Licensed Psychologists",
                    TitleHighlight = "Compassionate Guidance",
                    Description = "Schedule encrypted video tele-consultations with certified clinical psychologists and psychiatrists specializing in behavioral addictions and mood co-morbidities.",
                    PrimaryBtnText = "Book Doctor Consultation",
                    PrimaryBtnAction = "clinicians",
                    SecondaryBtnText = "Browse All 9 Screeners",
                    SecondaryBtnAction = "assessments",
                    TrustPoints = new[]
                    {
                        new { Icon = "Stethoscope", Text = "Pre-Session Intake Briefs" },
                        new { Icon = "ShieldCheck", Text = "Encrypted Tele-Health Rooms" },
                        new { Icon = "Award", Text = "Section 80G Care Fund" }
                    }
                },
                new
                {
                    Id = 5,
                    Image = "/images/hero/hero-family-screen-pact.jpg",
                    BadgeIcon = "Users",
                    BadgeText = "Family Digital Wellness & NGO Forestry",
                    TitleLine1 = "Family Screen Pacts",
                    TitleHighlight = "Real-World Rewards",
                    Description = "Co-create collaborative screen agreements with teens without punitive conflict. Every 30-day streak plants a real tree via our verified environmental NGO.",
                    PrimaryBtnText = "Create Family Screen Pact",
                    PrimaryBtnAction = "family",
                    SecondaryBtnText = "Offline Forest & Care Fund",
                    SecondaryBtnAction = "billing",
                    TrustPoints = new[]
                    {
                        new { Icon = "ShieldCheck", Text = "DPDP 2023 Verified Minor Consent" },
                        new { Icon = "TreePine", Text = "Real Trees Planted with NGOs" },
                        new { Icon = "CheckCircle2", Text = "Positive Reinforcement Loops" }
                    }
                }
            },
            PromoCards = new[]
            {
                new
                {
                    Id = 1,
                    Title = "Emergency Support",
                    Subtitle = "Experiencing an acute digital craving spiral or late-night compulsive binge? Launch interactive 2-minute CBT urge surfing or connect with crisis lines.",
                    BtnText = "Start Urge Surfer",
                    Action = "cbt",
                    BgColor = "#004FB2"
                },
                new
                {
                    Id = 2,
                    Title = "Clinical Screeners",
                    Subtitle = "9 psychometrically normed screening engines including SAS-SV (Kwon et al.), Young's IAT-20, BSMAS social media, and IGDS9-SF gaming tests.",
                    BtnText = "Take Free SAS-SV Test",
                    Action = "SAS_SV",
                    BgColor = "#0081E8"
                },
                new
                {
                    Id = 3,
                    Title = "Book A Doctor",
                    Subtitle = "Schedule confidential 1-on-1 tele-consultations with certified clinical psychologists and neuro-psychiatrists specializing in digital addictions.",
                    BtnText = "Schedule Consultation",
                    Action = "clinicians",
                    BgColor = "#004FB2"
                }
            },
            SpecializedClinics = new[]
            {
                new { Id = 1, Icon = "Smartphone", Code = "SAS_SV", Title = "Smartphone Addiction Scale", Description = "Validated SAS-SV 10-item diagnostic instrument assessing withdrawal symptoms, daily life disturbance, and cybactivity cravings." },
                new { Id = 2, Icon = "Brain", Code = "BSMAS", Title = "Social Media Compulsion (BSMAS)", Description = "Bergen 6-dimension scale measuring compulsive Instagram, YouTube, and TikTok scrolling, fear of missing out, and mood modification." },
                new { Id = 3, Icon = "Activity", Code = "IGDS9_SF", Title = "Internet Gaming Disorder (IGDS9-SF)", Description = "DSM-5 aligned 9 criteria evaluating mobile gaming escapism, loss of control, deception, and sleep displacement." },
                new { Id = 4, Icon = "HeartPulse", Code = "PHQ9_GAD7", Title = "Co-Occurring Mood Triage (PHQ-9)", Description = "Differentiates digital screen dependency from underlying depression and anxiety, featuring automated 24/7 crisis safety gate." },
                new { Id = 5, Icon = "Moon", Code = "SLEEP_PSQI", Title = "Sleep Latency & PSQI Reset", Description = "Assess blue light disruption, nighttime screen check latency, and restorative REM sleep degradation with tailored bedtime wind-down rules." },
                new { Id = 6, Icon = "Users", Code = "family", Title = "Parent-Child Digital Screen Pacts", Description = "Co-create fair screen contracts with minors. Manage device-free dining, curfew schedules, and reward streaks without punitive confrontation." }
            },
            AboutSection = new
            {
                ExperienceBadge = "10+ Years",
                ExperienceText = "Pioneering Behavioral Addiction Research & Care",
                Headline = "Compassionate, Science-Driven Digital Detox Management",
                Description = "Rather than treating smartphone reliance as a personal failure or imposing harsh bans, our clinical protocol integrates Cognitive Behavioral Therapy (CBT), habit loop restructuring, stimulus control, and family communication therapy.",
                Bullet1Title = "Verified Diagnostic Precision",
                Bullet1Desc = "Every patient assessment is scored against published clinical cutoffs with instant risk stratification.",
                Bullet2Title = "2-Minute Urge Surfing Interventions",
                Bullet2Desc = "Neuroscience-backed mindfulness pacing designed to ride out dopamine spikes without screen relapse.",
                Bullet3Title = "Real-World Tree Planting Rewards",
                Bullet3Desc = "Every 30-day streak plants a real tree via our NGO partners, turning offline hours into environmental impact."
            },
            FactCounters = new[]
            {
                new { Id = 1, Count = "365+", Title = "Recovered Patients", Subtitle = "Regained balanced screen time" },
                new { Id = 2, Count = "15+", Title = "Verified Clinicians", Subtitle = "Psychologists & Psychiatrists" },
                new { Id = 3, Count = "2,200+", Title = "Offline Hours Reclaimed", Subtitle = "Via guided focus sessions" },
                new { Id = 4, Count = "100%", Title = "Confidential Care", Subtitle = "Encrypted tele-health rooms" }
            },
            BlogArticles = new[]
            {
                new
                {
                    Id = 1,
                    Image = "/images/blog/blog-dopamine-notifications.jpg",
                    Category = "Neurobiology",
                    Date = "Nov 24, 2026",
                    Author = "Dr. Priya Sharma",
                    Title = "Breaking the Dopamine Loop: Cognitive Reframing of Compulsive Notification Checking",
                    Excerpt = "How variable ratio reinforcement schedules in modern feed algorithms hijack executive inhibition, and three clinically tested micro-interventions to break the compulsion.",
                    ActionText = "Read Clinical Protocol →",
                    Action = "cbt"
                },
                new
                {
                    Id = 2,
                    Image = "/images/blog/blog-adolescent-screen-dependency.jpg",
                    Category = "Parenting & Youth",
                    Date = "Nov 20, 2026",
                    Author = "Dr. Ananya Sen",
                    Title = "Adolescent Screen Dependency & Executive Function: A Parent's Clinical Guide",
                    Excerpt = "Why punitive device confiscation amplifies rebellion and social isolation, and how collaborative family screen pacts foster autonomous habit regulation.",
                    ActionText = "Read Family Framework →",
                    Action = "family"
                },
                new
                {
                    Id = 3,
                    Image = "/images/blog/blog-blue-light-sleep-insomnia.jpg",
                    Category = "Sleep Medicine",
                    Date = "Nov 15, 2026",
                    Author = "Dr. Rajesh Kapoor",
                    Title = "Blue Light, Melatonin Suppression and Insomnia: The Sleep Reset Protocol",
                    Excerpt = "Clinical assessment of pre-bedtime smartphone exposure using the PSQI index and establishing a 60-minute analog curfew for restorative slow-wave sleep.",
                    ActionText = "Take Sleep Screener →",
                    Action = "SLEEP_PSQI"
                }
            },
            CrisisHelpdesk = new
            {
                OperatingHours = "Mon - Sat: 8:00 AM - 8:00 PM IST",
                ComplianceBadge = "HIPAA & India DPDP Act 2023 Compliant",
                CrisisHotline = "24/7 Crisis Hotline: 14416 (Tele-MANAS) / 988",
                Email = "care@phonedetox.org",
                Phone = "(011) 14416 / 988"
            },
            HeaderConfig = new
            {
                HoursLabel = "Hours:",
                HoursText = "Mon – Sat: 8:00 AM – 8:00 PM IST",
                ComplianceText = "HIPAA & India DPDP Act 2023 Compliant",
                CrisisLabel = "24/7 Crisis Hotline:",
                CrisisHotline = "14416 (Tele-MANAS) / 988",
                FollowUsLabel = "Follow Us:",
                YoutubeUrl = "https://youtube.com",
                LinkedInUrl = "https://linkedin.com",
                XUrl = "https://x.com",
                LogoUrl = "/images/logo.png",
                LogoAlt = "PhoneDeAddict - Digital Behavioral Health Clinic",
                EmailCardLabel = "EMAIL CONSULTATION",
                EmailAddress = "care@phonedetox.org",
                HelplineCardLabel = "24/7 HELPLINE",
                HelplineNumber = "(011) 14416 / 988"
            }
        };
    }
}
