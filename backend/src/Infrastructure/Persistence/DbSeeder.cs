using BCrypt.Net;
using Microsoft.EntityFrameworkCore;
using PhoneDeAddiction.Domain.Entities;
using PhoneDeAddiction.Domain.Enums;

namespace PhoneDeAddiction.Infrastructure.Persistence;

public static class DbSeeder
{
    public static async Task SeedAsync(ApplicationDbContext context)
    {
        // 1. Seed Roles
        if (!await context.Roles.AnyAsync())
        {
            var roles = new[]
            {
                new Role { Name = "SuperAdmin", Description = "System Administrator with full governance" },
                new Role { Name = "ClinicalSupervisor", Description = "Head of clinical review and emergency triage" },
                new Role { Name = "Psychiatrist", Description = "Medical doctor with prescribing authorization" },
                new Role { Name = "Psychologist", Description = "Licensed psychologist for therapy & assessments" },
                new Role { Name = "BehavioralCoach", Description = "Digital wellness coach for habit accountability" },
                new Role { Name = "ParentGuardian", Description = "Parent or legal guardian" },
                new Role { Name = "AdultPatient", Description = "Adult user seeking self-recovery or therapy" },
                new Role { Name = "TeenagerUser", Description = "Adolescent user (Ages 13-17)" },
                new Role { Name = "ChildUser", Description = "Child user (Ages 6-12) under parental care" },
                new Role { Name = "FinanceAdmin", Description = "Financial reconciliation and payout operations" }
            };
            await context.Roles.AddRangeAsync(roles);
            await context.SaveChangesAsync();
        }

        // 2. Seed Users
        if (!await context.Users.AnyAsync())
        {
            var adminRole = await context.Roles.FirstAsync(r => r.Name == "SuperAdmin");
            var doctorRole = await context.Roles.FirstAsync(r => r.Name == "Psychologist");
            var psychRole = await context.Roles.FirstAsync(r => r.Name == "Psychiatrist");
            var parentRole = await context.Roles.FirstAsync(r => r.Name == "ParentGuardian");
            var adultRole = await context.Roles.FirstAsync(r => r.Name == "AdultPatient");
            var childRole = await context.Roles.FirstAsync(r => r.Name == "ChildUser");

            var adminUser = new User
            {
                Email = "admin@phonedetox.org",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"),
                Cohort = UserCohort.Staff,
                Status = AccountStatus.Active,
                IsEmailVerified = true,
                Profile = new UserProfile
                {
                    FirstName = "System",
                    LastName = "Administrator",
                    DisplayName = "Super Admin",
                    DailyScreenQuotaMinutes = 120
                }
            };
            adminUser.UserRoles.Add(new UserRole { RoleId = adminRole.Id });

            var doctorUser = new User
            {
                Email = "dr.sharma@phonedetox.org",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Doctor@123"),
                Cohort = UserCohort.Clinician,
                Status = AccountStatus.Active,
                IsEmailVerified = true,
                Profile = new UserProfile
                {
                    FirstName = "Ananya",
                    LastName = "Sharma",
                    DisplayName = "Dr. Ananya Sharma",
                    DailyScreenQuotaMinutes = 180
                }
            };
            doctorUser.UserRoles.Add(new UserRole { RoleId = doctorRole.Id });

            var psychUser = new User
            {
                Email = "dr.kapoor@phonedetox.org",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Doctor@123"),
                Cohort = UserCohort.Clinician,
                Status = AccountStatus.Active,
                IsEmailVerified = true,
                Profile = new UserProfile
                {
                    FirstName = "Vikram",
                    LastName = "Kapoor",
                    DisplayName = "Dr. Vikram Kapoor, MD",
                    DailyScreenQuotaMinutes = 180
                }
            };
            psychUser.UserRoles.Add(new UserRole { RoleId = psychRole.Id });

            var parentUser = new User
            {
                Email = "parent@example.com",
                PhoneNumber = "+919876543210",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Parent@123"),
                Cohort = UserCohort.Parent,
                Status = AccountStatus.Active,
                IsEmailVerified = true,
                Profile = new UserProfile
                {
                    FirstName = "Sunita",
                    LastName = "Verma",
                    DisplayName = "Sunita Verma",
                    DailyScreenQuotaMinutes = 120
                }
            };
            parentUser.UserRoles.Add(new UserRole { RoleId = parentRole.Id });

            var childUser = new User
            {
                Email = "aarav@example.com",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Child@123"),
                Cohort = UserCohort.Child,
                Status = AccountStatus.Active,
                IsEmailVerified = true,
                Profile = new UserProfile
                {
                    FirstName = "Aarav",
                    LastName = "Verma",
                    DisplayName = "Aarav",
                    DateOfBirth = DateTime.UtcNow.AddYears(-10),
                    DailyScreenQuotaMinutes = 90
                }
            };
            childUser.UserRoles.Add(new UserRole { RoleId = childRole.Id });

            var adultUser = new User
            {
                Email = "adult@example.com",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Adult@123"),
                Cohort = UserCohort.Adult,
                Status = AccountStatus.Active,
                IsEmailVerified = true,
                Profile = new UserProfile
                {
                    FirstName = "Rohan",
                    LastName = "Mehta",
                    DisplayName = "Rohan Mehta",
                    IsAnonymous = false,
                    DailyScreenQuotaMinutes = 120
                }
            };
            adultUser.UserRoles.Add(new UserRole { RoleId = adultRole.Id });

            await context.Users.AddRangeAsync(adminUser, doctorUser, psychUser, parentUser, childUser, adultUser);
            await context.SaveChangesAsync();

            // Link Parent and Child
            var link = new ParentChildLink
            {
                ParentUserId = parentUser.Id,
                ChildUserId = childUser.Id,
                RelationshipType = "Mother",
                LinkStatus = ParentChildLinkStatus.Active,
                PairingToken = "VERMA9",
                VerifiedAtUtc = DateTime.UtcNow
            };
            link.FamilyPacts.Add(new FamilyPact
            {
                Title = "Verma Family Screen Agreement",
                DailyScreenQuotaMinutes = 90,
                BedtimeCurfew = "20:30",
                StudyModeHoursJson = "[\"17:00-19:00\"]",
                AgreedPrivileges = "Extra 30 mins weekend gaming if outdoor play completed.",
                ParentSignature = "Sunita Verma",
                ChildSignature = "Aarav Verma",
                SignedAtUtc = DateTime.UtcNow
            });
            await context.ParentChildLinks.AddAsync(link);

            // Add Practitioner records
            var practitioner1 = new Practitioner
            {
                UserId = doctorUser.Id,
                Specialty = PractitionerSpecialty.ClinicalPsychologist,
                LicenseNumber = "RCI-CLIN-2018-9942",
                LicenseAuthority = "Rehabilitation Council of India",
                VerificationStatus = VerificationStatus.Verified,
                YearsOfExperience = 8,
                ConsultationFee = 1500,
                LanguagesJson = "[\"English\", \"Hindi\"]",
                Bio = "Specializing in digital habit redesign, adolescent screen conflict, and CBT for behavioural addictions."
            };
            practitioner1.Availabilities.Add(new PractitionerAvailability
            {
                DayOfWeek = DayOfWeek.Monday,
                StartTime = new TimeSpan(10, 0, 0),
                EndTime = new TimeSpan(17, 0, 0),
                SlotDurationMinutes = 45
            });
            practitioner1.Availabilities.Add(new PractitionerAvailability
            {
                DayOfWeek = DayOfWeek.Wednesday,
                StartTime = new TimeSpan(10, 0, 0),
                EndTime = new TimeSpan(17, 0, 0),
                SlotDurationMinutes = 45
            });

            var practitioner2 = new Practitioner
            {
                UserId = psychUser.Id,
                Specialty = PractitionerSpecialty.Psychiatrist,
                LicenseNumber = "MCI-REG-2012-4410",
                LicenseAuthority = "Medical Council of India",
                VerificationStatus = VerificationStatus.Verified,
                YearsOfExperience = 14,
                ConsultationFee = 2500,
                LanguagesJson = "[\"English\", \"Hindi\", \"Punjabi\"]",
                Bio = "Board-certified psychiatrist with extensive experience in dual-diagnosis, adult ADHD, anxiety disorders, and co-occurring digital screen compulsions."
            };
            practitioner2.Availabilities.Add(new PractitionerAvailability
            {
                DayOfWeek = DayOfWeek.Tuesday,
                StartTime = new TimeSpan(11, 0, 0),
                EndTime = new TimeSpan(18, 0, 0),
                SlotDurationMinutes = 45
            });

            await context.Practitioners.AddRangeAsync(practitioner1, practitioner2);

            // Add Streak & Forest for Adult User
            var adultStreak = new UserStreak
            {
                UserId = adultUser.Id,
                CurrentStreakDays = 5,
                LongestStreakDays = 12,
                LastCheckInDate = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(-1)),
                DetoxCoinBalance = 150,
                LifetimeCoinsEarned = 350
            };
            var adultForest = new VirtualForest
            {
                UserId = adultUser.Id,
                HealthyTreesCount = 2,
                CurrentTreeStage = "Sapling",
                CurrentTreeGrowthPercent = 65,
                LastWateredUtc = DateTime.UtcNow
            };
            await context.UserStreaks.AddAsync(adultStreak);
            await context.VirtualForests.AddAsync(adultForest);

            await context.SaveChangesAsync();
        }

        // 3. Seed Assessments
        if (!await context.Assessments.AnyAsync())
        {
            // SAS-SV (Smartphone Addiction Scale - Short Version)
            var sasSv = new Assessment
            {
                Code = AssessmentCode.SAS_SV,
                Title = "Smartphone Addiction Scale (SAS-SV)",
                Subtitle = "Short Version for Behavioral Screen Dependency",
                Description = "A validated 10-item clinical screening test designed by Kwon et al. to quantify smartphone craving, daily life disturbance, and withdrawal symptoms.",
                ClinicalStandard = "Kwon et al. (2013) Smartphone Addiction Scale – Short Version",
                TargetCohort = "Adolescents & Adults (Ages 13+)",
                EstimatedMinutes = 3,
                IsActive = true,
                ApprovalStatus = AssessmentApprovalStatus.ValidatedClinical
            };
            var sasVersion = new AssessmentVersion
            {
                VersionNumber = 1,
                ScoringLogicType = "SAS_SV_Cutoffs",
                ScoringRulesJson = "{\"MaleCutoff\": 31, \"FemaleCutoff\": 33, \"ConservativeCutoff\": 31, \"MinScore\": 10, \"MaxScore\": 60}",
                IsCurrent = true
            };
            var sasQuestions = new[]
            {
                new AssessmentQuestion { QuestionCode = "SAS-01", PromptText = "Missing planned work due to smartphone operation.", CategoryDimension = "DailyLife", DisplayOrder = 1, ScaleMin = 1, ScaleMax = 6 },
                new AssessmentQuestion { QuestionCode = "SAS-02", PromptText = "Having a hard time concentrating in class, while doing assignments, or during work due to smartphone use.", CategoryDimension = "DailyLife", DisplayOrder = 2, ScaleMin = 1, ScaleMax = 6 },
                new AssessmentQuestion { QuestionCode = "SAS-03", PromptText = "Feeling pain in the wrists or at the back of the neck while using a smartphone.", CategoryDimension = "PhysicalSymptoms", DisplayOrder = 3, ScaleMin = 1, ScaleMax = 6 },
                new AssessmentQuestion { QuestionCode = "SAS-04", PromptText = "Won't be able to stand not having a smartphone.", CategoryDimension = "Withdrawal", DisplayOrder = 4, ScaleMin = 1, ScaleMax = 6 },
                new AssessmentQuestion { QuestionCode = "SAS-05", PromptText = "Feeling impatient and fretful when I am not holding my smartphone.", CategoryDimension = "Withdrawal", DisplayOrder = 5, ScaleMin = 1, ScaleMax = 6 },
                new AssessmentQuestion { QuestionCode = "SAS-06", PromptText = "Having my smartphone on my mind even when I am not using it.", CategoryDimension = "Withdrawal", DisplayOrder = 6, ScaleMin = 1, ScaleMax = 6 },
                new AssessmentQuestion { QuestionCode = "SAS-07", PromptText = "I will never give up using my smartphone even if my daily life is greatly affected by it.", CategoryDimension = "Tolerance", DisplayOrder = 7, ScaleMin = 1, ScaleMax = 6 },
                new AssessmentQuestion { QuestionCode = "SAS-08", PromptText = "Constantly checking my smartphone so as not to miss conversations between other people on Twitter or Facebook/Instagram.", CategoryDimension = "Withdrawal", DisplayOrder = 8, ScaleMin = 1, ScaleMax = 6 },
                new AssessmentQuestion { QuestionCode = "SAS-09", PromptText = "Using my smartphone longer than I intended.", CategoryDimension = "Tolerance", DisplayOrder = 9, ScaleMin = 1, ScaleMax = 6 },
                new AssessmentQuestion { QuestionCode = "SAS-10", PromptText = "The people around me tell me that I use my smartphone too much.", CategoryDimension = "DailyLife", DisplayOrder = 10, ScaleMin = 1, ScaleMax = 6 }
            };
            foreach (var q in sasQuestions) sasVersion.Questions.Add(q);
            sasSv.Versions.Add(sasVersion);

            // BSMAS (Bergen Social Media Addiction Scale)
            var bsmas = new Assessment
            {
                Code = AssessmentCode.BSMAS,
                Title = "Social Media Addiction Screener (BSMAS)",
                Subtitle = "Compulsive Engagement & FOMO Metric",
                Description = "A 6-item screener developed by Cecilie Schou Andreassen mapping the six core addiction components: salience, mood modification, tolerance, withdrawal, conflict, and relapse.",
                ClinicalStandard = "Bergen Social Media Addiction Scale (Andreassen et al.)",
                TargetCohort = "Teens & Adults (Ages 13+)",
                EstimatedMinutes = 2,
                IsActive = true,
                ApprovalStatus = AssessmentApprovalStatus.ValidatedClinical
            };
            var bsmasVersion = new AssessmentVersion
            {
                VersionNumber = 1,
                ScoringLogicType = "BSMAS_Sum",
                ScoringRulesJson = "{\"HighRiskCutoff\": 19, \"MinScore\": 6, \"MaxScore\": 30}",
                IsCurrent = true
            };
            var bsmasQuestions = new[]
            {
                new AssessmentQuestion { QuestionCode = "BSMAS-01", PromptText = "You spend a lot of time thinking about social media or planning to use social media.", CategoryDimension = "Salience", DisplayOrder = 1, ScaleMin = 1, ScaleMax = 5 },
                new AssessmentQuestion { QuestionCode = "BSMAS-02", PromptText = "You feel an urge to use social media more and more.", CategoryDimension = "Tolerance", DisplayOrder = 2, ScaleMin = 1, ScaleMax = 5 },
                new AssessmentQuestion { QuestionCode = "BSMAS-03", PromptText = "You use social media in order to forget about personal problems.", CategoryDimension = "MoodModification", DisplayOrder = 3, ScaleMin = 1, ScaleMax = 5 },
                new AssessmentQuestion { QuestionCode = "BSMAS-04", PromptText = "You have tried to cut down on the use of social media without success.", CategoryDimension = "Relapse", DisplayOrder = 4, ScaleMin = 1, ScaleMax = 5 },
                new AssessmentQuestion { QuestionCode = "BSMAS-05", PromptText = "You become restless or troubled if you are prohibited from using social media.", CategoryDimension = "Withdrawal", DisplayOrder = 5, ScaleMin = 1, ScaleMax = 5 },
                new AssessmentQuestion { QuestionCode = "BSMAS-06", PromptText = "You use social media so much that it has had a negative impact on your job or studies.", CategoryDimension = "Conflict", DisplayOrder = 6, ScaleMin = 1, ScaleMax = 5 }
            };
            foreach (var q in bsmasQuestions) bsmasVersion.Questions.Add(q);
            bsmas.Versions.Add(bsmasVersion);

            // IGDS9-SF (Internet Gaming Disorder Scale - Short Form)
            var igds = new Assessment
            {
                Code = AssessmentCode.IGDS9_SF,
                Title = "Internet Gaming Disorder Screener (IGDS9-SF)",
                Subtitle = "DSM-5 Aligned Gaming Compulsion Metric",
                Description = "A 9-item scale developed by Pontes & Griffiths assessing DSM-5 criteria for gaming disorder including loss of control, escapism, and deception.",
                ClinicalStandard = "Pontes & Griffiths (2015) DSM-5 IGDS9-SF",
                TargetCohort = "Children, Adolescents & Adults (Ages 8+)",
                EstimatedMinutes = 3,
                IsActive = true,
                ApprovalStatus = AssessmentApprovalStatus.ValidatedClinical
            };
            var igdsVersion = new AssessmentVersion
            {
                VersionNumber = 1,
                ScoringLogicType = "IGDS_CriteriaCount",
                ScoringRulesJson = "{\"CriteriaHighThreshold\": 4, \"CriteriaCountCutoff\": 5, \"MinScore\": 9, \"MaxScore\": 45}",
                IsCurrent = true
            };
            var igdsQuestions = new[]
            {
                new AssessmentQuestion { QuestionCode = "IGDS-01", PromptText = "Do you feel preoccupied with gaming activities (thinking about past or future gaming)?", CategoryDimension = "Preoccupation", DisplayOrder = 1, ScaleMin = 1, ScaleMax = 5 },
                new AssessmentQuestion { QuestionCode = "IGDS-02", PromptText = "Do you feel more irritable, anxious, or sad when gaming is taken away or not possible?", CategoryDimension = "Withdrawal", DisplayOrder = 2, ScaleMin = 1, ScaleMax = 5 },
                new AssessmentQuestion { QuestionCode = "IGDS-03", PromptText = "Do you feel the need to spend increasing amounts of time gaming to satisfy your urge?", CategoryDimension = "Tolerance", DisplayOrder = 3, ScaleMin = 1, ScaleMax = 5 },
                new AssessmentQuestion { QuestionCode = "IGDS-04", PromptText = "Do you systematically fail when trying to control or reduce your gaming time?", CategoryDimension = "LossOfControl", DisplayOrder = 4, ScaleMin = 1, ScaleMax = 5 },
                new AssessmentQuestion { QuestionCode = "IGDS-05", PromptText = "Have you lost interest in former hobbies and other entertainment as a result of gaming?", CategoryDimension = "LossOfInterests", DisplayOrder = 5, ScaleMin = 1, ScaleMax = 5 },
                new AssessmentQuestion { QuestionCode = "IGDS-06", PromptText = "Have you continued to game excessively despite knowing it was causing problems at home/school?", CategoryDimension = "ContinuedOveruse", DisplayOrder = 6, ScaleMin = 1, ScaleMax = 5 },
                new AssessmentQuestion { QuestionCode = "IGDS-07", PromptText = "Have you deceived family members, therapists, or others regarding your gaming hours?", CategoryDimension = "Deception", DisplayOrder = 7, ScaleMin = 1, ScaleMax = 5 },
                new AssessmentQuestion { QuestionCode = "IGDS-08", PromptText = "Do you use gaming to escape or relieve a negative mood (e.g., helplessness, guilt, anxiety)?", CategoryDimension = "MoodEscape", DisplayOrder = 8, ScaleMin = 1, ScaleMax = 5 },
                new AssessmentQuestion { QuestionCode = "IGDS-09", PromptText = "Have you jeopardized or lost an important relationship, job, or academic chance due to gaming?", CategoryDimension = "FunctionalRisk", DisplayOrder = 9, ScaleMin = 1, ScaleMax = 5 }
            };
            foreach (var q in igdsQuestions) igdsVersion.Questions.Add(q);
            igds.Versions.Add(igdsVersion);

            // PHQ-9 & GAD-7 Dual Mental Health Screener with Critical Safety Gate
            var mhScreener = new Assessment
            {
                Code = AssessmentCode.PHQ9_GAD7,
                Title = "Co-Occurring Mental Health Screener (PHQ-9 & GAD-7)",
                Subtitle = "Depression & Generalized Anxiety Clinical Triage",
                Description = "Screens for underlying mood and anxiety disorders driving screen dependency, with built-in instant safety escalation for self-harm triggers.",
                ClinicalStandard = "Kroenke et al. (PHQ-9) & Spitzer et al. (GAD-7)",
                TargetCohort = "Adolescents & Adults (Ages 13+)",
                EstimatedMinutes = 5,
                IsActive = true,
                ApprovalStatus = AssessmentApprovalStatus.ValidatedClinical
            };
            var mhVersion = new AssessmentVersion
            {
                VersionNumber = 1,
                ScoringLogicType = "PHQ9_GAD7_Dual",
                ScoringRulesJson = "{\"PHQ9Severe\": 15, \"GAD7Severe\": 15, \"CriticalItemCode\": \"PHQ-09\"}",
                IsCurrent = true
            };
            var mhQuestions = new[]
            {
                new AssessmentQuestion { QuestionCode = "PHQ-01", PromptText = "Little interest or pleasure in doing things.", CategoryDimension = "Depression", DisplayOrder = 1, ScaleMin = 0, ScaleMax = 3 },
                new AssessmentQuestion { QuestionCode = "PHQ-02", PromptText = "Feeling down, depressed, or hopeless.", CategoryDimension = "Depression", DisplayOrder = 2, ScaleMin = 0, ScaleMax = 3 },
                new AssessmentQuestion { QuestionCode = "PHQ-03", PromptText = "Trouble falling or staying asleep, or sleeping too much.", CategoryDimension = "Depression", DisplayOrder = 3, ScaleMin = 0, ScaleMax = 3 },
                new AssessmentQuestion { QuestionCode = "PHQ-04", PromptText = "Feeling tired or having little energy.", CategoryDimension = "Depression", DisplayOrder = 4, ScaleMin = 0, ScaleMax = 3 },
                new AssessmentQuestion { QuestionCode = "PHQ-05", PromptText = "Poor appetite or overeating.", CategoryDimension = "Depression", DisplayOrder = 5, ScaleMin = 0, ScaleMax = 3 },
                new AssessmentQuestion { QuestionCode = "PHQ-06", PromptText = "Feeling bad about yourself — or that you are a failure or have let yourself or your family down.", CategoryDimension = "Depression", DisplayOrder = 6, ScaleMin = 0, ScaleMax = 3 },
                new AssessmentQuestion { QuestionCode = "PHQ-07", PromptText = "Trouble concentrating on things, such as reading or watching television.", CategoryDimension = "Depression", DisplayOrder = 7, ScaleMin = 0, ScaleMax = 3 },
                new AssessmentQuestion { QuestionCode = "PHQ-08", PromptText = "Moving or speaking so slowly that other people could have noticed? Or being so fidgety/restless.", CategoryDimension = "Depression", DisplayOrder = 8, ScaleMin = 0, ScaleMax = 3 },
                new AssessmentQuestion { QuestionCode = "PHQ-09", PromptText = "Thoughts that you would be better off dead, or of hurting yourself in some way.", CategoryDimension = "Depression", DisplayOrder = 9, ScaleMin = 0, ScaleMax = 3, IsCriticalSafetyTrigger = true },
                new AssessmentQuestion { QuestionCode = "GAD-01", PromptText = "Feeling nervous, anxious, or on edge.", CategoryDimension = "Anxiety", DisplayOrder = 10, ScaleMin = 0, ScaleMax = 3 },
                new AssessmentQuestion { QuestionCode = "GAD-02", PromptText = "Not being able to stop or control worrying.", CategoryDimension = "Anxiety", DisplayOrder = 11, ScaleMin = 0, ScaleMax = 3 },
                new AssessmentQuestion { QuestionCode = "GAD-03", PromptText = "Worrying too much about different things.", CategoryDimension = "Anxiety", DisplayOrder = 12, ScaleMin = 0, ScaleMax = 3 },
                new AssessmentQuestion { QuestionCode = "GAD-04", PromptText = "Trouble relaxing.", CategoryDimension = "Anxiety", DisplayOrder = 13, ScaleMin = 0, ScaleMax = 3 },
                new AssessmentQuestion { QuestionCode = "GAD-05", PromptText = "Being so restless that it is hard to sit still.", CategoryDimension = "Anxiety", DisplayOrder = 14, ScaleMin = 0, ScaleMax = 3 },
                new AssessmentQuestion { QuestionCode = "GAD-06", PromptText = "Becoming easily annoyed or irritable.", CategoryDimension = "Anxiety", DisplayOrder = 15, ScaleMin = 0, ScaleMax = 3 },
                new AssessmentQuestion { QuestionCode = "GAD-07", PromptText = "Feeling afraid, as if something awful might happen.", CategoryDimension = "Anxiety", DisplayOrder = 16, ScaleMin = 0, ScaleMax = 3 }
            };
            foreach (var q in mhQuestions) mhVersion.Questions.Add(q);
            mhScreener.Versions.Add(mhVersion);

            // Cognitive Distraction Screener (ASRS-v1.1 Mod - 6 Items)
            var cogScreener = new Assessment
            {
                Code = AssessmentCode.COGNITIVE_ASRS,
                Title = "Cognitive Distraction & Focus Screener",
                Subtitle = "Task-Switching & Executive Function Screen (ASRS Mod)",
                Description = "Adapted screening tool evaluating digital brain fog, frequent app toggling, and attention fragmentation.",
                ClinicalStandard = "Adapted WHO Adult ADHD Self-Report Scale (ASRS-v1.1 Screen Mod)",
                TargetCohort = "Students & Working Professionals",
                EstimatedMinutes = 3,
                IsActive = true,
                ApprovalStatus = AssessmentApprovalStatus.AdaptedDraft
            };
            var cogVersion = new AssessmentVersion
            {
                VersionNumber = 1,
                ScoringLogicType = "ASRS_Threshold",
                ScoringRulesJson = "{\"HighRiskThreshold\": 3, \"HighRiskItemCount\": 4, \"MinScore\": 0, \"MaxScore\": 24}",
                IsCurrent = true
            };
            var cogQuestions = new[]
            {
                new AssessmentQuestion { QuestionCode = "COG-01", PromptText = "How often do you have trouble wrapping up final details of a project once the challenging parts are done due to checking your phone?", CategoryDimension = "TaskContinuation", DisplayOrder = 1, ScaleMin = 0, ScaleMax = 4 },
                new AssessmentQuestion { QuestionCode = "COG-02", PromptText = "How often do you have difficulty getting things in order when you have to do a task requiring organization?", CategoryDimension = "Organization", DisplayOrder = 2, ScaleMin = 0, ScaleMax = 4 },
                new AssessmentQuestion { QuestionCode = "COG-03", PromptText = "How often do you switch back and forth between work/study and phone apps within a 10-minute window?", CategoryDimension = "TaskSwitching", DisplayOrder = 3, ScaleMin = 0, ScaleMax = 4 },
                new AssessmentQuestion { QuestionCode = "COG-04", PromptText = "How often do you feel restless or fidgety when forced to sit through a long movie or meeting without checking your phone?", CategoryDimension = "Impulsivity", DisplayOrder = 4, ScaleMin = 0, ScaleMax = 4 },
                new AssessmentQuestion { QuestionCode = "COG-05", PromptText = "How often do you feel driven by a motor to constantly check notifications or switch apps?", CategoryDimension = "Impulsivity", DisplayOrder = 5, ScaleMin = 0, ScaleMax = 4 },
                new AssessmentQuestion { QuestionCode = "COG-06", PromptText = "How often do you miss key details in conversations or lectures because your mind is wandering to your phone?", CategoryDimension = "WorkingMemory", DisplayOrder = 6, ScaleMin = 0, ScaleMax = 4 }
            };
            foreach (var q in cogQuestions) cogVersion.Questions.Add(q);
            cogScreener.Versions.Add(cogVersion);

            // Quarantined / Incomplete tests marked PendingClinicalApproval
            var iat = new Assessment
            {
                Code = AssessmentCode.IAT_20,
                Title = "Young's Internet Addiction Test (IAT-20)",
                Subtitle = "Comprehensive 20-Item Diagnostic Battery",
                Description = "Dr. Kimberly Young's Internet Addiction Test. Currently holds 10 approved sample items. Items 11-20 are pending clinical committee review.",
                ClinicalStandard = "Dr. Kimberly Young (IAT)",
                TargetCohort = "Adults & College Students",
                EstimatedMinutes = 7,
                IsActive = false,
                ApprovalStatus = AssessmentApprovalStatus.PendingClinicalApproval
            };
            var iatVersion = new AssessmentVersion { VersionNumber = 1, ScoringLogicType = "IAT_Tiers", IsCurrent = true };
            iat.Versions.Add(iatVersion);

            var parentSurvey = new Assessment
            {
                Code = AssessmentCode.PARENT_SURVEY,
                Title = "Parental Observation & Child Behavioral Survey",
                Subtitle = "Screen Conflict & Mood Impairment Survey",
                Description = "Parent-facing survey capturing child tantrum frequency, bedtime screen sneak, and homework avoidance. Pending remaining 6 approved items.",
                ClinicalStandard = "Parental Screen Impairment Index (PSII)",
                TargetCohort = "Parents of Children Ages 5-17",
                EstimatedMinutes = 5,
                IsActive = false,
                ApprovalStatus = AssessmentApprovalStatus.PendingClinicalApproval
            };
            var parentVersion = new AssessmentVersion { VersionNumber = 1, ScoringLogicType = "Parent_Conflict", IsCurrent = true };
            parentSurvey.Versions.Add(parentVersion);

            var nmpq = new Assessment
            {
                Code = AssessmentCode.NMP_Q,
                Title = "Nomophobia Questionnaire (NMP-Q)",
                Subtitle = "No-Mobile-Phone Phobia Anxiety Battery",
                Description = "Yildirim & Correia 20-item Nomophobia scale measuring separation anxiety when disconnected. Pending full 20 items entry.",
                ClinicalStandard = "Yildirim & Correia (2015)",
                TargetCohort = "Teens & Adults",
                EstimatedMinutes = 5,
                IsActive = false,
                ApprovalStatus = AssessmentApprovalStatus.PendingClinicalApproval
            };
            var nmpqVersion = new AssessmentVersion { VersionNumber = 1, ScoringLogicType = "NMPQ_Subscales", IsCurrent = true };
            nmpq.Versions.Add(nmpqVersion);

            var sleepScreener = new Assessment
            {
                Code = AssessmentCode.SLEEP_PSQI,
                Title = "Screen-Related Sleep Disturbance Screener",
                Subtitle = "Bedtime Procrastination & Latency Metric",
                Description = "Adapted Pittsburgh Sleep Quality Index evaluating screen-induced sleep latency, nighttime awakenings, and melatonin suppression.",
                ClinicalStandard = "Adapted PSQI & Bedtime Media Procrastination Scale",
                TargetCohort = "All Cohorts",
                EstimatedMinutes = 4,
                IsActive = false,
                ApprovalStatus = AssessmentApprovalStatus.PendingClinicalApproval
            };
            var sleepVersion = new AssessmentVersion { VersionNumber = 1, ScoringLogicType = "Sleep_Deficit", IsCurrent = true };
            sleepScreener.Versions.Add(sleepVersion);

            await context.Assessments.AddRangeAsync(sasSv, bsmas, igds, mhScreener, cogScreener, iat, parentSurvey, nmpq, sleepScreener);
            await context.SaveChangesAsync();
        }

        // 4. Seed CBT Modules
        if (!await context.CBTModules.AnyAsync())
        {
            var modules = new[]
            {
                new CBTModule
                {
                    ModuleCode = "URGE_SURF",
                    Title = "Module 1: The Art of Urge Surfing",
                    Description = "Learn how to ride out digital cravings like waves in the ocean without giving in to compulsive phone checking.",
                    Order = 1,
                    ContentMarkdown = "### Understanding the Craving Wave\nWhen you feel the sudden urge to unlock your phone, your brain is experiencing a dopamine anticipation spike. Urges typically crest within 90 to 120 seconds. If you observe the physical sensations without reacting, the urge subsides naturally.",
                    ExercisesJson = "[{\"id\":\"ex1\",\"title\":\"Urge Body Scan\",\"prompt\":\"Notice where in your body you feel the urge: fingertips, chest, or stomach? Describe it:\"}]"
                },
                new CBTModule
                {
                    ModuleCode = "TRIGGER_ID",
                    Title = "Module 2: Uncovering Your Digital Triggers",
                    Description = "Identify the emotional states (HALT: Hungry, Angry, Lonely, Tired) and environments that drive habitual scrolling.",
                    Order = 2,
                    ContentMarkdown = "### The Trigger-Loop Mechanism\nEvery compulsive check is preceded by a cue: boredom while waiting, anxiety before starting a difficult task, or loneliness late at night.",
                    ExercisesJson = "[{\"id\":\"ex2\",\"title\":\"Trigger Journal\",\"prompt\":\"What was happening right before your last prolonged phone binge?\"}]"
                },
                new CBTModule
                {
                    ModuleCode = "COG_REFRAME",
                    Title = "Module 3: Cognitive Reframing of FOMO",
                    Description = "Transform Fear of Missing Out (FOMO) into Joy of Missing Out (JOMO) through structured cognitive restructuring.",
                    Order = 3,
                    ContentMarkdown = "### Challenging Automatic Thoughts\n'If I don't reply immediately, people will be angry.' Is this thought 100% true? What is the realistic worst-case scenario?",
                    ExercisesJson = "[{\"id\":\"ex3\",\"title\":\"Thought Dispute\",\"prompt\":\"Write down one catastrophic thought about being unplugged, and dispute it with evidence:\"}]"
                },
                new CBTModule
                {
                    ModuleCode = "HABIT_REDESIGN",
                    Title = "Module 4: Environmental Habit Architecture",
                    Description = "Redesign your physical environment: greyscale display mode, charging outside the bedroom, and friction points.",
                    Order = 4,
                    ContentMarkdown = "### Friction is Your Ally\nIncrease the friction required to open addicting apps. Turn your screen to greyscale to eliminate visual dopamine rewards.",
                    ExercisesJson = "[{\"id\":\"ex4\",\"title\":\"Bedroom Screen-Free Audit\",\"prompt\":\"Did you set your charger outside the bedroom tonight? (Yes/No)\"}]"
                },
                new CBTModule
                {
                    ModuleCode = "DEEP_WORK",
                    Title = "Module 5: Monotropism & Deep Work Conditioning",
                    Description = "Rebuild your cognitive stamina and sustained focus using timed distraction-free Deep Work intervals.",
                    Order = 5,
                    ContentMarkdown = "### Rebuilding Continuous Focus\nMultitasking between apps fragments attention. Monotropic attention—focusing on one single task—trains executive function.",
                    ExercisesJson = "[{\"id\":\"ex5\",\"title\":\"25-Minute Focus Sprint\",\"prompt\":\"Commit to 1 Pomodoro block with zero device checking. Log your accomplishment:\"}]"
                }
            };
            await context.CBTModules.AddRangeAsync(modules);
            await context.SaveChangesAsync();
        }

        // Idempotently ensure ClinicalLab Role & default Laboratory Technician account exist
        var labRole = await context.Roles.FirstOrDefaultAsync(r => r.Name == "ClinicalLab");
        if (labRole == null)
        {
            labRole = new Role
            {
                Name = "ClinicalLab",
                Description = "Clinical Pathology & Diagnostics Laboratory Technician for sample collection and lab result entry"
            };
            await context.Roles.AddAsync(labRole);
            await context.SaveChangesAsync();
        }

        if (!await context.Users.AnyAsync(u => u.Email.ToLower() == "lab@phonedetox.org"))
        {
            var labUser = new User
            {
                Email = "lab@phonedetox.org",
                PhoneNumber = "+919811100999",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Secret123!"),
                Cohort = UserCohort.Staff,
                Status = AccountStatus.Active,
                IsEmailVerified = true,
                Profile = new UserProfile
                {
                    FirstName = "NABL Clinical",
                    LastName = "Diagnostics Lab",
                    DisplayName = "Clinical Lab Technician",
                    DailyScreenQuotaMinutes = 120
                }
            };
            labUser.UserRoles.Add(new UserRole { RoleId = labRole.Id });
            await context.Users.AddAsync(labUser);
            await context.SaveChangesAsync();
        }
    }
}
