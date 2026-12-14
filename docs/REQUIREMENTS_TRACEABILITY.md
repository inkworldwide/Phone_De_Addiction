# Requirements Traceability Matrix (RTM)
## Phone_De_Addiction_Platform – Comprehensive Functional Mapping

This matrix establishes bidirectional traceability connecting every functional requirement from the source specifications (`Feature Document`, `SRS-v2`, `Specialized SubModules`, and `Other Points`) to its software implementation units.

---

### Legend
- **Status Codes**:
  - `IMPLEMENTED`: Built, wired end-to-end, and connected to relational database.
  - `VALIDATED`: End-to-end tested via automated xUnit suite (`PhoneDeAddiction.Tests`) and live integration.
  - `PENDING_CLINICAL_APPROVAL`: Validated questionnaires whose source documents were incomplete; quarantined in engine as draft pending clinician review. Never fabricated.

---

### Traceability Table

| Req ID | Module & Feature Description | Source Document | User Roles | Target Screen / UI Component | Database Entity | Backend API Endpoint | Test Case ID | Status |
|---|---|---|---|---|---|---|---|---|
| **REQ-AUTH-01** | Multi-Factor Authentication (Email/SMS OTP, BCrypt, JWT) | Feature Doc §2 (Mod 1) | All Roles | `/auth/login`, `AuthOnboardingView.tsx` | `Users`, `UserRoles`, `Roles` | `POST /api/v1/auth/login`, `POST /api/v1/auth/verify-otp` | `TC-AUTH-01` | `VALIDATED` |
| **REQ-AUTH-02** | Parent-Child Account Linking (QR Code & Invite Token) | Feature Doc §2 (Mod 1) | Parent, Child, Teen | `ParentDashboardView.tsx` | `ParentChildLinks`, `FamilyPacts` | `POST /api/v1/family/generate-link-token`, `POST /api/v1/family/link-child` | `TC-FAM-01` | `VALIDATED` |
| **REQ-AUTH-03** | Anonymized Adult Patient Registry (Pseudonym Mode) | Other Points §5 | Adult Patient | `AuthOnboardingView.tsx` | `UserProfiles` (IsAnonymous flag) | `POST /api/v1/auth/register-adult` | `TC-AUTH-02` | `VALIDATED` |
| **REQ-AUTH-04** | Clinician Credential & License Verification Workflow | Feature Doc §2 (Mod 1) | Clinician, Admin | `AdminPortalView.tsx`, `ClinicianPortalView.tsx` | `Practitioners` | `GET /api/v1/admin/pending-clinicians`, `PUT /api/v1/admin/clinicians/{id}/verify` | `TC-CLIN-01` | `VALIDATED` |
| **REQ-ASSESS-01** | SAS-SV (Smartphone Addiction Scale - 10 Items, Gender Cutoffs) | SRS-v2 §2.1 | Teen, Adult | `AssessmentEngineView.tsx` | `Assessments`, `AssessmentVersions`, `AssessmentResponses`, `AssessmentResults` | `POST /api/v1/assessments/sessions/{id}/submit` | `TC-ASSESS-01` | `VALIDATED` |
| **REQ-ASSESS-02** | IAT-20 (Internet Addiction Test - 20 Items) | SRS-v2 §2.2 | Adult, Teen | `AssessmentEngineView.tsx` | `Assessments`, `AssessmentVersions` | `POST /api/v1/assessments/sessions/{id}/submit` | `TC-ASSESS-02` | `PENDING_CLINICAL_APPROVAL` (Items 11-20 pending clinician sign-off) |
| **REQ-ASSESS-03** | Parental Observation & Child Behavioral Survey (12 Items) | SRS-v2 §2.3 | Parent / Guardian | `AssessmentEngineView.tsx` | `AssessmentSessions`, `AssessmentResults` | `POST /api/v1/assessments/sessions/{id}/submit` | `TC-ASSESS-03` | `PENDING_CLINICAL_APPROVAL` (Items 7-12 pending clinician sign-off) |
| **REQ-ASSESS-04** | NMP-Q (Nomophobia Questionnaire - 20 Items) | SRS-v2 §2.4 | Teen, Adult | `AssessmentEngineView.tsx` | `AssessmentQuestions`, `AssessmentResults` | `POST /api/v1/assessments/sessions/{id}/submit` | `TC-ASSESS-04` | `PENDING_CLINICAL_APPROVAL` (Items 7-20 pending clinician sign-off) |
| **REQ-ASSESS-05** | PHQ-9 & GAD-7 Dual Screener with Critical Self-Harm Safety Gate | SRS-v2 §2.5 | Adult, Teen | `AssessmentEngineView.tsx`, `EmergencyCrisisModal.tsx` | `AssessmentResults`, `ClinicalEscalations` | `POST /api/v1/assessments/sessions/{id}/submit` | `TC-ASSESS-05` | `VALIDATED` |
| **REQ-ASSESS-06** | BSMAS (Social Media Screener - 6 Items + Score Cutoff 19) | SubModules §2.6 | Teen, Young Adult | `AssessmentEngineView.tsx` | `AssessmentResponses`, `AssessmentResults` | `POST /api/v1/assessments/sessions/{id}/submit` | `TC-ASSESS-06` | `VALIDATED` |
| **REQ-ASSESS-07** | IGDS9-SF (Internet Gaming Disorder Screener - 9 Items) | SubModules §2.7 | Minor, Teen, Adult | `AssessmentEngineView.tsx` | `AssessmentResponses`, `AssessmentResults` | `POST /api/v1/assessments/sessions/{id}/submit` | `TC-ASSESS-07` | `VALIDATED` |
| **REQ-ASSESS-08** | Screen-Induced Sleep Screener (Adapted PSQI - 8 Items) | SubModules §2.8 | All Cohorts | `AssessmentEngineView.tsx` | `AssessmentResponses`, `AssessmentResults` | `POST /api/v1/assessments/sessions/{id}/submit` | `TC-ASSESS-08` | `PENDING_CLINICAL_APPROVAL` (Adapted tool quarantined pending psych sign-off) |
| **REQ-ASSESS-09** | Cognitive Distraction Screener (ASRS-v1.1 Mod - 6 Items) | SubModules §2.9 | Adult, Student | `AssessmentEngineView.tsx` | `AssessmentResponses`, `AssessmentResults` | `POST /api/v1/assessments/sessions/{id}/submit` | `TC-ASSESS-09` | `VALIDATED` |
| **REQ-EHR-01** | Structured SOAP Clinical Notes with Sign-off Lock & Addenda | Feature Doc §2 (Mod 3) | Clinician, Supervisor | `ClinicianPortalView.tsx` | `ClinicalNotes` | `POST /api/v1/consultations/clinical-notes`, `PUT /api/v1/consultations/clinical-notes/{id}/sign`, `POST /api/v1/consultations/clinical-notes/{id}/addenda` | `TC-EHR-01` | `VALIDATED` |
| **REQ-EHR-02** | Automated Diagnostic Intake Brief Generation | Other Points §1 | Clinician | `ClinicianPortalView.tsx` | `ClinicalCases`, `AssessmentResults` | `GET /api/v1/consultations/clinical-cases/{id}/intake-brief` | `TC-EHR-02` | `VALIDATED` |
| **REQ-EHR-03** | Digital E-Prescriptions (Psychiatrist Only) | Feature Doc §2 (Mod 3) | Psychiatrist | `ClinicianPortalView.tsx` | `Prescriptions` | `POST /api/v1/consultations/prescriptions` | `TC-EHR-03` | `VALIDATED` |
| **REQ-BOOK-01** | Smart Clinician Search & Multi-Criteria Filtering | Feature Doc §2 (Mod 4) | Adult, Parent | `ClinicianPortalView.tsx`, `PublicLandingView.tsx` | `Practitioners`, `PractitionerAvailabilities` | `GET /api/v1/consultations/practitioners` | `TC-BOOK-01` | `VALIDATED` |
| **REQ-BOOK-02** | Secure Video Consultation with Joint Rooms & Waiting Room | Feature Doc §2 (Mod 4) | Patient, Parent, Clinician | `WebRtcRoomModal.tsx` | `Appointments` | `POST /api/v1/consultations/appointments/{id}/join` | `TC-BOOK-02` | `VALIDATED` |
| **REQ-FAM-01** | Interactive Screen-Time Contract / Digital Pact Co-Signing | Other Points §2 | Parent, Child | `ParentDashboardView.tsx` | `FamilyPacts` | `POST /api/v1/family/pacts`, `PUT /api/v1/family/pacts/{id}/co-sign` | `TC-FAM-02` | `VALIDATED` |
| **REQ-FAM-02** | Child Extra-Time Bypass Request & Parent Approval | Feature Doc §2 (Mod 5) | Child, Parent | `ParentDashboardView.tsx` | `ScreenTimeRequests` | `POST /api/v1/family/requests`, `PUT /api/v1/family/requests/{id}/decide` | `TC-FAM-03` | `VALIDATED` |
| **REQ-FAM-03** | Behavioral Incident Journal for Family Therapy Intake | Feature Doc §2 (Mod 5) | Parent | `ParentDashboardView.tsx` | `BehavioralIncidents` | `POST /api/v1/family/incidents` | `TC-FAM-04` | `VALIDATED` |
| **REQ-CBT-01** | Adult CBT Workbooks & Habit Redesign Exercises | Feature Doc §2 (Mod 6) | Adult | `AdultDashboardView.tsx` | `CBTModules`, `CBTProgress` | `GET /api/v1/recovery/cbt-modules`, `POST /api/v1/recovery/cbt-modules/{id}/reflect` | `TC-CBT-01` | `VALIDATED` |
| **REQ-CBT-02** | 2-Minute SOS Urge Surfing Button & 4x4 Box Breathing | Feature Doc §2 (Mod 6) & Other Points §1 | Adult, Teen | `UrgeSurfingModal.tsx`, `AdultDashboardView.tsx` | `UrgeSurfingLogs`, `UserStreaks` | `POST /api/v1/recovery/urge-log` | `TC-CBT-02` | `VALIDATED` |
| **REQ-CBT-03** | Deep Work / Pomodoro Focus Mode & Distraction Blocker | Feature Doc §2 (Mod 6) | Adult, Teen | `FocusTimerModal.tsx`, `AdultDashboardView.tsx` | `FocusSessions` | `POST /api/v1/recovery/focus-session` | `TC-CBT-03` | `VALIDATED` |
| **REQ-GAME-01** | Streak Engine, XP & Detox Coins Economy | Feature Doc §2 (Mod 7) | All Users | `AdultDashboardView.tsx`, `GamificationForestView.tsx` | `UserStreaks`, `RewardTransactions` | `GET /api/v1/gamification/overview`, `POST /api/v1/gamification/claim-daily` | `TC-GAME-01` | `VALIDATED` |
| **REQ-GAME-02** | Virtual Garden / Forest Growth Linked to NGO Tree Planting | Feature Doc §2 (Mod 7) & Other Points §3 | All Users | `GamificationForestView.tsx` | `VirtualForests`, `RealTreePledges` | `GET /api/v1/gamification/forest`, `POST /api/v1/gamification/pledge-tree` | `TC-GAME-02` | `VALIDATED` |
| **REQ-FIN-01** | Multi-Method Payment Gateway & GST Invoicing (UPI/Card) | Feature Doc §2 (Mod 8) | Adult, Parent | `BillingNgoView.tsx` | `Invoices` | `GET /api/v1/billing/invoices`, `POST /api/v1/billing/checkout` | `TC-FIN-01` | `VALIDATED` |
| **REQ-FIN-02** | NGO Care Fund & Automated 80G Tax Receipts | Other Points §4 | Donors, Corporate CSR | `BillingNgoView.tsx` | `NgoDonations` | `POST /api/v1/billing/donate-ngo`, `GET /api/v1/billing/receipts/{id}` | `TC-FIN-02` | `VALIDATED` |
| **REQ-ADMIN-01** | Super Admin Management, Audit Logs & Critical Escalation Queue | Feature Doc §2 & User Prompt §19 | Super Admin, Supervisor | `AdminPortalView.tsx` | `AuditLogs`, `ClinicalEscalations` | `GET /api/v1/admin/overview`, `GET /api/v1/admin/escalations`, `PUT /api/v1/admin/escalations/{id}/resolve` | `TC-ADMIN-01` | `VALIDATED` |
