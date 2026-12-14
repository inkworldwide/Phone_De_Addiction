# Database Architecture & Entity Relationship Design (ERD)
## Phone_De_Addiction_Platform – Normalized Relational Database Specification

---

### 1. Database Architecture Overview
The database layer is engineered for high data integrity, strict relational consistency, audit compliance (HIPAA, DPDP, GDPR-K), and query performance using **PostgreSQL 18** and **Entity Framework Core**.

#### Core Architectural Conventions:
- **Primary Keys**: UUID (v4) for global uniqueness, anti-enumeration, and distributed scale.
- **Timestamps**: All timestamps stored strictly in `TIMESTAMPTZ` (UTC).
- **Audit Columns**: Every persistent record contains `CreatedAtUtc`, `UpdatedAtUtc`, and optional `CreatedByUserId`.
- **Soft Deletion**: Applied via `IsDeleted` and `DeletedAtUtc` only on non-audit business entities. Financial transactions, clinical audit logs, and signed SOAP notes are strictly immutable and never soft-deleted.
- **Encrypted Columns**: Sensitive fields (e.g., patient clinical reflections, guardian identity proofs) utilize application-layer AES-256 envelope encryption.

---

### 2. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    USERS ||--|| USER_PROFILES : "has"
    USERS ||--o{ USER_ROLES : "assigned"
    ROLES ||--o{ USER_ROLES : "maps"
    ROLES ||--o{ ROLE_PERMISSIONS : "authorizes"
    PERMISSIONS ||--o{ ROLE_PERMISSIONS : "defines"
    USERS ||--o{ USER_SESSIONS : "authenticates"
    USERS ||--o{ USER_CONSENTS : "grants"
    
    USERS ||--o{ PARENT_CHILD_LINKS : "parent_of"
    USERS ||--o{ PARENT_CHILD_LINKS : "child_in"
    PARENT_CHILD_LINKS ||--o{ FAMILY_PACTS : "governed_by"
    PARENT_CHILD_LINKS ||--o{ SCREEN_TIME_REQUESTS : "requests"
    PARENT_CHILD_LINKS ||--o{ BEHAVIORAL_INCIDENTS : "logs"

    ASSESSMENTS ||--o{ ASSESSMENT_VERSIONS : "versions"
    ASSESSMENT_VERSIONS ||--o{ ASSESSMENT_QUESTIONS : "contains"
    ASSESSMENT_QUESTIONS ||--o{ QUESTION_OPTIONS : "presents"
    ASSESSMENT_VERSIONS ||--o{ SCORING_RULES : "evaluates"
    USERS ||--o{ ASSESSMENT_SESSIONS : "takes"
    ASSESSMENT_SESSIONS ||--o{ ASSESSMENT_RESPONSES : "records"
    ASSESSMENT_SESSIONS ||--|| ASSESSMENT_RESULTS : "produces"
    ASSESSMENT_RESULTS ||--o{ CLINICAL_ESCALATIONS : "triggers"

    USERS ||--o| PRACTITIONERS : "registered_as"
    PRACTITIONERS ||--o{ PRACTITIONER_CREDENTIALS : "holds"
    PRACTITIONERS ||--o{ PRACTITIONER_AVAILABILITY : "configures"
    PRACTITIONERS ||--o{ CLINICAL_CASES : "manages"
    USERS ||--o{ CLINICAL_CASES : "subject_of"
    CLINICAL_CASES ||--o{ CLINICAL_NOTES : "documents"
    CLINICAL_CASES ||--o{ TREATMENT_PLANS : "guides"
    CLINICAL_CASES ||--o{ PRESCRIPTIONS : "prescribes"

    USERS ||--o{ APPOINTMENTS : "books"
    PRACTITIONERS ||--o{ APPOINTMENTS : "hosts"
    APPOINTMENTS ||--|| CONSULTATION_SESSIONS : "conducts"
    
    USERS ||--o{ CBT_PROGRESS : "completes"
    USERS ||--o{ URGE_SURFING_LOGS : "logs"
    USERS ||--o{ FOCUS_SESSIONS : "executes"
    
    USERS ||--o| USER_STREAKS : "maintains"
    USERS ||--o{ REWARD_TRANSACTIONS : "earns_spends"
    USERS ||--o| VIRTUAL_FORESTS : "grows"
    VIRTUAL_FORESTS ||--o{ REAL_TREE_PLEDGES : "converts_to"

    USERS ||--o{ PAYMENTS : "remits"
    PAYMENTS ||--|| INVOICES : "bills"
    PRACTITIONERS ||--o{ PRACTITIONER_PAYOUTS : "receives"
    USERS ||--o{ DONATIONS : "contributes"
    DONATIONS ||--o| TAX_RECEIPTS_80G : "generates"
```

---

### 3. Comprehensive Data Dictionary & Schema Definitions

#### 3.1 Identity, Security & RBAC Module
1. **`Users`**:
   - `Id` (UUID, PK)
   - `Email` (VARCHAR(255), Unique, Indexed)
   - `PhoneNumber` (VARCHAR(32), Nullable, Indexed)
   - `PasswordHash` (VARCHAR(512), Nullable for pure OTP/Social)
   - `SecurityStamp` (VARCHAR(128))
   - `IsEmailVerified` (BOOLEAN, Default FALSE)
   - `IsPhoneVerified` (BOOLEAN, Default FALSE)
   - `TwoFactorEnabled` (BOOLEAN, Default FALSE)
   - `UserCohort` (ENUM: Child, Teen, Adult, Parent, Clinician, Staff)
   - `AccountStatus` (ENUM: PendingVerification, Active, Suspended, Deactivated)
   - `CreatedAtUtc`, `UpdatedAtUtc`, `DeletedAtUtc`, `IsDeleted`
2. **`UserProfiles`**:
   - `Id` (UUID, PK, FK to Users)
   - `FirstName` (VARCHAR(100))
   - `LastName` (VARCHAR(100))
   - `DisplayName` (VARCHAR(100))
   - `IsAnonymous` (BOOLEAN, Default FALSE - Pseudonym mode)
   - `DateOfBirth` (DATE, Nullable)
   - `GenderIdentity` (VARCHAR(50), Nullable - Clinically sensitive, not inferred)
   - `AvatarUrl` (VARCHAR(512))
   - `EmergencyContactName` (VARCHAR(128), Nullable)
   - `EmergencyContactPhone` (VARCHAR(32), Nullable)
   - `TimeZone` (VARCHAR(64), Default 'UTC')
   - `PreferredLanguage` (VARCHAR(16), Default 'en')
3. **`Roles` & `Permissions`**:
   - Standard roles: `SuperAdmin`, `ClinicalSupervisor`, `Psychiatrist`, `Psychologist`, `BehavioralCoach`, `ParentGuardian`, `AdultPatient`, `TeenagerUser`, `ChildUser`, `FinanceAdmin`, `ContentManager`, `SupportExecutive`, `InstitutionAdmin`.
   - Granular claims: `assessments:take`, `assessments:view_clinical`, `soap:create`, `soap:sign`, `prescriptions:issue`, `family:manage`, `telemetry:view_child`.
4. **`UserConsents`** (VPC & Legal Compliance):
   - `Id` (UUID, PK)
   - `UserId` (UUID, FK)
   - `ConsentType` (ENUM: TermsOfService, PrivacyPolicy, DPDP_DataProcessing, VerifiedParentalConsent, EmergencyContactSharing, ClinicalTelemetry)
   - `Version` (VARCHAR(32))
   - `IsGranted` (BOOLEAN)
   - `GrantedAtUtc` (TIMESTAMPTZ)
   - `WithdrawnAtUtc` (TIMESTAMPTZ, Nullable)
   - `IpAddress` (VARCHAR(64))
   - `UserAgent` (VARCHAR(512))

#### 3.2 Family & Parental Governance Module
1. **`ParentChildLinks`**:
   - `Id` (UUID, PK)
   - `ParentUserId` (UUID, FK to Users)
   - `ChildUserId` (UUID, FK to Users)
   - `RelationshipType` (ENUM: Father, Mother, LegalGuardian, SchoolCounselor)
   - `LinkStatus` (ENUM: PendingConsent, Active, Revoked)
   - `PairingToken` (VARCHAR(64), Unique)
   - `PairingTokenExpiresAtUtc` (TIMESTAMPTZ)
   - `VerifiedAtUtc` (TIMESTAMPTZ, Nullable)
2. **`FamilyPacts`** (Interactive Screen-Time Contracts):
   - `Id` (UUID, PK)
   - `ParentChildLinkId` (UUID, FK)
   - `PactTitle` (VARCHAR(128))
   - `DailyScreenQuotaMinutes` (INT)
   - `BedtimeCurfew` (TIME)
   - `StudyModeHoursJson` (JSONB)
   - `AgreedPrivileges` (TEXT)
   - `ParentSignature` (VARCHAR(256))
   - `ChildSignature` (VARCHAR(256))
   - `SignedAtUtc` (TIMESTAMPTZ)
   - `IsActive` (BOOLEAN, Default TRUE)
3. **`ScreenTimeRequests`** (Bypass & Extra Time):
   - `Id` (UUID, PK)
   - `ParentChildLinkId` (UUID, FK)
   - `RequestedMinutes` (INT)
   - `ReasonCategory` (ENUM: Homework, Extracurricular, SocialContact, Gaming)
   - `Justification` (VARCHAR(256))
   - `RequestStatus` (ENUM: Pending, Approved, Rejected)
   - `DecidedAtUtc` (TIMESTAMPTZ, Nullable)
   - `DecisionNotes` (VARCHAR(256), Nullable)
4. **`BehavioralIncidents`**:
   - `Id` (UUID, PK)
   - `ParentChildLinkId` (UUID, FK)
   - `IncidentType` (ENUM: ScreenRefusal, Tantrum, SleepSneak, PositiveUnpluggedAct)
   - `IntensityRating` (INT, 1 to 5)
   - `ParentNotes` (TEXT)
   - `LoggedAtUtc` (TIMESTAMPTZ)

#### 3.3 Diagnostic & Assessment Engine Module
1. **`Assessments` & `AssessmentVersions`**:
   - `Code` (VARCHAR(32), Unique - e.g. `SAS_SV`, `IAT_20`, `BSMAS`, `PHQ9_GAD7`, `IGDS9_SF`, `PSQI_SCREEN`, `ASRS_SCREEN`, `PARENT_SURVEY`, `NMP_Q`)
   - `Title`, `Description`, `TargetCohort`, `EstimatedMinutes`
   - `VersionNumber` (INT, e.g. 1, 2)
   - `IsActive` (BOOLEAN)
   - `ApprovalStatus` (ENUM: ValidatedClinical, PendingApproval, AdaptedDraft)
2. **`AssessmentQuestions` & `QuestionOptions`**:
   - `QuestionCode` (VARCHAR(32) - e.g. `SAS-01`, `PHQ-09`)
   - `PromptText` (TEXT)
   - `HelpTooltip` (VARCHAR(256))
   - `ResponseType` (ENUM: LikertScale, TimeRange, MultiSelectGrid)
   - `ScaleMin`, `ScaleMax`, `DisplayOrder`, `IsRequired`
   - `CategoryDimension` (VARCHAR(64) - e.g. Withdrawal, Salience, PhysicalSymptoms)
3. **`AssessmentSessions` & `AssessmentResponses`**:
   - `Id` (UUID, PK)
   - `UserId` (UUID, FK)
   - `AssessmentVersionId` (UUID, FK)
   - `SessionState` (ENUM: InProgress, Completed, Abandoned)
   - `CurrentQuestionIndex` (INT)
   - `AutoSavedPayload` (JSONB)
   - `StartedAtUtc`, `CompletedAtUtc`
4. **`AssessmentResults` & `ClinicalEscalations`**:
   - `TotalScore` (DECIMAL(6,2))
   - `SeverityGrade` (ENUM: Normal, Mild, Moderate, Severe, Critical)
   - `SubDomainScoresJson` (JSONB)
   - `ClinicianSummaryHtml` (TEXT)
   - `RecommendedAction` (ENUM: SelfGuidedDetox, CBTWorkbook, TherapyConsultation, UrgentPsychiatricTriage)
   - `RequiresImmediateReview` (BOOLEAN, Default FALSE)
   - `EscalationId` (UUID, Nullable FK to `ClinicalEscalations`)
   - `ClinicalEscalations` table captures: `TriggerReason`, `EscalationStatus` (PendingReview, Reviewed, Resolved), `AssignedClinicianId`, `ResolutionNotes`, `EscalatedAtUtc`.

#### 3.4 Clinician EHR, Appointments & Consultations Module
1. **`Practitioners` & `PractitionerCredentials`**:
   - `UserId` (UUID, FK to Users)
   - `Specialty` (ENUM: ClinicalPsychologist, Psychiatrist, ChildPsychologist, AddictionCoach)
   - `LicenseNumber` (VARCHAR(128))
   - `LicenseIssuingAuthority` (VARCHAR(128))
   - `LicenseExpiryDate` (DATE)
   - `VerificationStatus` (ENUM: PendingSubmission, InVerification, Verified, Rejected)
   - `YearsOfExperience` (INT)
   - `ConsultationFeeAmount` (DECIMAL(10,2))
   - `Currency` (VARCHAR(3), Default 'INR')
   - `LanguagesSpokenJson` (JSONB)
   - `Bio` (TEXT), `VideoIntroUrl` (VARCHAR(512))
2. **`ClinicalCases` & `ClinicalNotes` (SOAP)**:
   - `PatientUserId` (UUID, FK)
   - `LeadPractitionerId` (UUID, FK)
   - `CaseStatus` (ENUM: Intake, ActiveTherapy, Maintenance, Closed, Transferred)
   - `ClinicalNotes` fields:
     - `SubjectiveText` (TEXT, Encrypted)
     - `ObjectiveText` (TEXT, Encrypted)
     - `AssessmentText` (TEXT, Encrypted)
     - `PlanText` (TEXT, Encrypted)
     - `IsSigned` (BOOLEAN, Default FALSE)
     - `SignedAtUtc` (TIMESTAMPTZ, Nullable - Once signed, permanently read-only)
     - `SignedByPractitionerId` (UUID, FK)
     - `AddendumText` (TEXT, Nullable, For post-sign-off amendments)
3. **`Appointments` & `ConsultationSessions`**:
   - `PatientUserId` (UUID, FK)
   - `PractitionerId` (UUID, FK)
   - `ScheduledStartUtc`, `ScheduledEndUtc`
   - `SessionDurationMinutes` (INT: 30, 45, 60)
   - `AppointmentStatus` (ENUM: Scheduled, Confirmed, WaitingRoom, InSession, Completed, Cancelled, NoShow)
   - `RoomToken` (VARCHAR(128), Secure token for WebRTC room)
   - `IsMultiPartyParentAllowed` (BOOLEAN, Default FALSE)
   - `PaymentStatus` (ENUM: Unpaid, Paid, Refunded, SponsoredNGO)

#### 3.5 Adult Recovery, CBT & Gamification Module
1. **`CBTModules` & `CBTProgress`**:
   - Standard modules: `UrgeSurfing`, `TriggerIdentification`, `CognitiveReframing`, `DigitalHabitRedesign`, `DeepWorkFocus`.
   - `UserResponsesJson` (JSONB), `CompletionPercentage` (INT), `CompletedAtUtc`.
2. **`UrgeSurfingLogs`**:
   - `UserId` (UUID, FK)
   - `PreUrgeIntensity` (INT, 1-10)
   - `PostUrgeIntensity` (INT, 1-10)
   - `GroundingTechniqueUsed` (ENUM: BoxBreathing_4x4, SensoryGrounding_54321, AudioMeditation)
   - `DurationSeconds` (INT)
   - `TriggerContext` (VARCHAR(128))
3. **`UserStreaks`, `VirtualForests` & `RealTreePledges`**:
   - `CurrentDetoxStreakDays` (INT), `LongestStreakDays` (INT), `LastCheckInDate` (DATE)
   - `TotalDetoxCoinsEarned` (INT), `CurrentCoinBalance` (INT)
   - `VirtualForests`: `HealthyTreesCount` (INT), `CurrentTreeGrowthStage` (ENUM: Seed, Sprout, Sapling, MatureTree)
   - `RealTreePledges`: When user completes 30 consecutive days below screen limit, records:
     - `PledgeStatus` (ENUM: Pledged, Sponsored, PlantedByNGO, CertificateIssued)
     - `PartnerNgoName` (VARCHAR(128)), `TreeCoordinates` (VARCHAR(64)), `CertificateUrl` (VARCHAR(512))

#### 3.6 Finance, Payments & NGO Care Fund Module
1. **`Payments`, `Invoices` & `PractitionerPayouts`**:
   - `PaymentGateway` (ENUM: Razorpay, Stripe, UPI_Direct)
   - `GatewayTransactionId` (VARCHAR(128), Unique)
   - `Amount` (DECIMAL(10,2)), `Currency` (VARCHAR(3))
   - `PlatformCommissionAmount` (DECIMAL(10,2))
   - `PractitionerPayoutAmount` (DECIMAL(10,2))
   - `PaymentStatus` (ENUM: Initiated, Captured, Failed, Refunded)
2. **`Donations` & `TaxReceipts80G` (NGO Sponsorship Fund)**:
   - `DonorName` (VARCHAR(128)), `DonorPanNumber` (VARCHAR(16), Encrypted)
   - `SponsorshipTarget` (ENUM: UnderprivilegedChildSession, GeneralDeAddictionFund)
   - `TaxReceipt80GNumber` (VARCHAR(64), Unique)
   - `ReceiptPdfUrl` (VARCHAR(512))
