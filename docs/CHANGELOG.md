# Platform Changelog & Architectural History
## Phone_De_Addiction_Platform – Version Control & Implementation Log

---

### [1.0.0] - 2026-11-10 (Full Application Release – Production Ready)
#### Added
- **Full Backend Web API (.NET 10 Clean Architecture)**:
  - 4 projects: `PhoneDeAddiction.Domain`, `PhoneDeAddiction.Application`, `PhoneDeAddiction.Infrastructure`, `PhoneDeAddiction.WebAPI`.
  - Configured PostgreSQL 18 relational persistence via Entity Framework Core across 40+ normalized tables.
  - Pre-seeded database with 10 roles, 6 verified demo personas, 9 clinical diagnostic assessments, CBT modules, clinician schedules, and family relationships.
  - Implemented 8 modular REST controllers:
    - `AuthController`: BCrypt hashing, JWT generation, OTP verification, anonymous pseudonym mode, DPDP consent tracking.
    - `AssessmentController`: Dynamic screener metadata, draft auto-save, deterministic clinical scoring engine, PHQ-9 Item 9 emergency interceptor.
    - `FamilyController`: Pairing token generator, child linking, digital screen pact co-signing, extra-time requests, incident journal.
    - `ConsultationController`: Practitioner directory, appointment booking, intake brief generation, SOAP note signing & addenda lock, e-prescriptions.
    - `RecoveryController`: CBT workbooks, 2-minute SOS urge surfing logging, Pomodoro focus sprint sessions, daily screen time check-ins.
    - `GamificationController`: Detox Coin wallet, daily streak claim, virtual forest growth engine, NGO real tree planting pledges.
    - `BillingController`: GST-compliant consultation invoices, NGO Care Fund sponsorships, automated Section 80G tax receipts.
    - `AdminController`: KPI metrics overview, pending clinician verification, emergency clinical escalation triage queue, audit logs.
- **Frontend SPA (Vite React + TypeScript + Tailwind CSS)**:
  - Responsive App Shell with sticky Header, crisis ribbon pill, and quick persona impersonation switcher.
  - Public Landing View with 5-stage behavioral roadmap, hero section, and cohort pathways.
  - Dynamic Assessment Engine with auto-save, Likert scale selectors, severity gauges, sub-domain radar bars, and printable clinical summaries.
  - Adult Recovery Hub with daily screen quota gauge, CBT workbooks, 2-minute SOS urge surfer modal with 4x4 box breathing animation, and Pomodoro sprint timer.
  - Parent & Family Portal with QR token generator, linked children cards, interactive Screen-Time Pact co-signing, and extra-time request approval.
  - Clinician EMR & Tele-Health with practitioner slot selector, 1-page intake briefs, immutable signed SOAP notes with addenda, and WebRTC consultation room.
  - Gamification & Offline Forest with virtual tree stage visualizer, streak claim, Detox Coin ledger, and NGO tree planting certificates.
  - Care Fund & 80G Donation Suite with consultation checkout, GST invoices, and NGO de-addiction sponsorship receipts.
  - Super Admin Command Center with real-time KPI overview, clinician credential verification, and urgent self-harm escalation queue.
- **Automated Testing Suite (`PhoneDeAddiction.Tests`)**:
  - 12 comprehensive unit and domain tests covering SAS-SV normative cutoffs, PHQ-9 self-harm safety gates, BSMAS thresholds, IGDS9-SF DSM-5 criteria, SOAP note immutability, and parent-child pact lifecycle (12/12 passing).

---

### [0.1.0] - 2026-11-10 (Phase 0: Project Discovery & Architecture Complete)
#### Added
- **Discovery & Requirements Analysis**:
  - Extracted four primary specification documents (`Feature Document`, `SRS-v2`, `Specialized SubModules`, `Other points`).
- **Architectural Documentation Suite (`docs/`)**:
  - Authored 12 architectural specifications covering system topology, database design, API specification, security, clinical safety, and deployment.
