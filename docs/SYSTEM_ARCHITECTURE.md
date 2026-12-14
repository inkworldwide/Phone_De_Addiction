# System Architecture Document: Phone_De_Addiction_Platform
## Scalable, HIPAA/GDPR-K & DPDP-Compliant Digital Health Architecture

---

### 1. Architectural Principles & Patterns
The platform adheres to enterprise software engineering standards:
- **Clean Architecture / Onion Architecture**: Separation of Domain Entities, Application Use Cases, Infrastructure Adapters, and Presentation/API layers.
- **Domain-Driven Design (DDD)**: Explicit bounded contexts for Assessment Engine, Clinical Case Management, Identity/RBAC, Family Governance, CBT Therapeutics, and Financial Operations.
- **Strict Server-Side Clinical Scoring**: The frontend never evaluates or mutates clinical scores or risk categories. All scoring algorithms execute deterministically in backend domain services.
- **Zero Trust Security & Least Privilege**: Granular permission claims for all API endpoints. Clinical and minor records are segregated with row-level and tenant-level authorization checks.
- **Idempotency & Resiliency**: Financial transactions and Webhook handlers use idempotency keys. Background tasks utilize resilient queueing with exponential backoff retries.

---

### 2. End-to-End Architectural Topology

```mermaid
flowchart TD
    subgraph Client_Layer ["Client Presentation Layer"]
        Web_Public["Public Web & Onboarding (Next.js / React TS)"]
        Web_Adult["Adult & Teen Recovery Dashboard"]
        Web_Parent["Parent & Family Supervision Portal"]
        Web_Clinician["Clinician EHR & Tele-Health Portal"]
        Web_Admin["Super Admin & Clinical Governance Portal"]
        Mobile_Client["Mobile Web / PWA & Telemetry Agent"]
    end

    subgraph Gateway_Security ["API Gateway & Security Layer"]
        CORS["Reverse Proxy / CORS / Rate Limiter"]
        Auth_Filter["JWT Auth & Claim-Based RBAC Pipeline"]
        Crisis_Middleware["Clinical Crisis & Safety Detection Interceptor"]
        Audit_Logger["Centralized Audit Trail Middleware"]
    end

    subgraph Application_Core ["Backend Application Core (ASP.NET Core / C# Clean Architecture)"]
        subgraph Core_Services ["Domain & Application Services"]
            Assessment_Engine["Diagnostic & Assessment Engine (9 Screeners)"]
            Clinical_Service["Clinical EHR, SOAP Notes & Case Management"]
            Family_Service["Family Pacts, Telemetry & Screen Curfews"]
            CBT_Service["CBT Workbooks & Urge Surfing Engine"]
            Booking_RTC["Appointment Scheduling & WebRTC Tele-Health"]
            Gamification_Svc["Offline Forest, Streaks & Detox Coins"]
            Finance_Svc["Payment, Subscriptions & NGO Care Fund"]
            Notification_Svc["Notification Dispatcher (Email, SMS, Push)"]
        end
    end

    subgraph Data_Storage ["Persistence & Integration Layer"]
        PG_DB[(PostgreSQL 18 - Relational Database)]
        EF_Core["Entity Framework Core (Migrations & Linq)"]
        Secure_Blob["Secure Encrypted Storage (PDFs, Notes, Media)"]
        RTC_Provider["Secure WebRTC / Tele-Health Signaling Provider"]
        Payment_GW["Payment Gateway (Razorpay / UPI / Stripe)"]
        SMS_Email["Email / SMS / WhatsApp Notification Gateway"]
    end

    Client_Layer --> Gateway_Security
    Gateway_Security --> Application_Core
    Application_Core --> EF_Core
    EF_Core --> PG_DB
    Application_Core --> Secure_Blob
    Application_Core --> RTC_Provider
    Application_Core --> Payment_GW
    Application_Core --> SMS_Email
```

---

### 3. Technology Stack Selection & Rationales

| Layer | Selected Technology | Architecture & Justification |
|---|---|---|
| **Frontend Framework** | **React / Next.js (TypeScript)** | Server-side rendering (SSR) for public SEO, static generation for educational resources, and highly dynamic client components for dashboards, interactive Likert assessments, and video rooms. |
| **Styling & UI Kit** | **Tailwind CSS + Headless UI / Lucide Icons** | Utility-first, mobile-responsive, accessible design (WCAG 2.1 AA compliant), supporting warm, welcoming themes (Light/Dark/Focus modes) and high touch target ergonomics. |
| **Backend API** | **ASP.NET Core Web API (C# .NET 10)** | Type-safe, enterprise-grade throughput, built-in dependency injection, robust Clean Architecture separation, FluentValidation for clinical input sanitation, and native Async I/O. |
| **Database & ORM** | **PostgreSQL 18 + Entity Framework Core** | ACID-compliant relational integrity, native JSONB support for dynamic assessment questionnaires and telemetry logs, strict foreign key constraints, and EF Core code-first migrations. |
| **Real-Time Communications** | **Secure WebRTC Service** | HIPAA/GDPR compliant audio/video streaming, end-to-end encrypted media channels, multi-party session rooms (Parent + Child + Counselor), and waiting rooms. |
| **Background Processing** | **Hosted Background Services / Quartz.NET** | Scheduled re-testing triggers (14/30 days), streak recalculations, appointment reminder dispatches, and telemetric aggregation. |
| **Security & Cryptography** | **ASP.NET Data Protection, BCrypt & AES-256** | Zero plain-text credentials, cryptographic salting, signed JWT tokens with short expiry, refresh token rotation, and AES-256 encrypted clinical notes. |

---

### 4. Backend Clean Architecture Layout
```text
Phone_De_Addiction_Platform/
├── backend/
│   ├── src/
│   │   ├── Domain/                 # Enterprise Business Rules & Entities
│   │   │   ├── Entities/           # Users, Assessments, Cases, Appointments, etc.
│   │   │   ├── Enums/              # Roles, Severities, AssessmentTypes, Statuses
│   │   │   ├── Events/             # ClinicalEscalationEvent, PaymentCompletedEvent
│   │   │   └── ValueObjects/       # ScreenTimeWindow, SoapNoteSection, ScoringResult
│   │   ├── Application/            # Application Business Rules & Use Cases
│   │   │   ├── Interfaces/         # Repository & Service Contracts
│   │   │   ├── DTOs/               # Request / Response Contracts
│   │   │   ├── Validators/         # FluentValidation rules for assessments & inputs
│   │   │   ├── Services/           # AssessmentScorer, CaseManager, TelemetryAggregator
│   │   │   └── Common/             # Pagination, Result wrappers, Exceptions
│   │   ├── Infrastructure/         # External Concerns & Data Persistence
│   │   │   ├── Persistence/        # EF Core DbContext, Configurations, Migrations
│   │   │   ├── Repositories/       # Data Access implementations
│   │   │   ├── Services/           # EmailService, SMSService, VideoService, PaymentService
│   │   │   └── Security/           # JwtTokenGenerator, EncryptionProvider
│   │   └── WebAPI/                 # Presentation / HTTP Endpoints
│   │       ├── Controllers/        # Versioned REST API Controllers
│   │       ├── Middleware/         # ErrorHandling, CrisisSafety, AuditLogging
│   │       ├── Extensions/         # ServiceCollection extensions, DbInit
│   │       ├── Program.cs          # Application Entry point & Pipeline configuration
│   │       └── appsettings.json    # Environment Configuration
│   └── tests/                      # Automated Unit, Integration & API Test Suites
```

---

### 5. Telemetry & Screen-Time Ingestion Architecture
To overcome web browser sandbox limitations while offering comprehensive screen-time management:
1. **Manual Ingestion Channel**: Responsive daily check-in UI for self-reported hours, app-category breakdown, and bedtime phone shutoff timestamps.
2. **Mobile Companion Agent Protocol**: Secure REST telemetry ingest endpoint (`POST /api/v1/telemetry/sync`) accepting signed payloads from Android UsageStatsManager or iOS FamilyControls/ScreenTime APIs.
3. **Telemetry Processor**:
   - Computes **Nighttime Unlock Tracking** (11:00 PM – 6:00 AM) to quantify sleep disruption.
   - Computes **App-Switch Velocity Index** (rapid app toggling per 10-minute intervals) feeding the Cognitive Distraction Screener.
   - Triggers automated notifications if screen-free curfew boundaries are exceeded.

---

### 6. Clinical Safety Pipeline & Automated Escalation
```mermaid
sequenceDiagram
    autonumber
    actor User as Patient (Adult/Teen)
    participant Client as Frontend UI
    participant API as Assessment Controller
    participant Engine as Scoring Engine (Backend)
    participant Safety as Safety Interceptor
    participant DB as PostgreSQL Database
    participant Admin as Clinical Supervisor Queue

    User->>Client: Submits Assessment (e.g., PHQ-9)
    Client->>API: POST /api/v1/assessments/submit
    API->>Engine: Evaluate Item Scores & Clinical Rules
    Engine->>Engine: Detect PHQ-09 (Self-Harm Item) > 0
    Engine->>Safety: Trigger Crisis Escalation Event
    Safety->>DB: Record Immediate ClinicalEscalation (HIGH PRIORITY)
    Safety->>Admin: Push Alert to Supervisor Triage Dashboard
    Engine-->>API: Return Result + Crisis Support Flag
    API-->>Client: HTTP 200 { status: "escalated", showCrisisModal: true, emergencyResources: [...] }
    Client-->>User: Display Immediate Crisis Support Modal & 24/7 Helplines
```
