# Quality Assurance & Automated Testing Strategy
## Phone_De_Addiction_Platform – Test Pyramid & Validation Framework

---

### 1. Quality Assurance Philosophy
In a tele-behavioral healthcare platform, software quality directly impacts user safety and clinical outcomes. Testing is mandatory across all layers. No feature is deemed complete until its automated tests pass.

```mermaid
pie title Test Suite Distribution
    "Unit Tests (Domain & Scoring Algorithms)" : 45
    "Integration & Repository Tests" : 25
    "API & Authorization Security Tests" : 20
    "End-to-End User Journey Tests" : 10
```

---

### 2. Test Classification & Tooling Matrix

| Test Layer | Framework / Tools | Scope & Responsibilities |
|---|---|---|
| **Domain & Unit Testing** | xUnit / NUnit, FluentAssertions, Moq | Assessment scoring algorithms, clinical threshold rules, streak calculators, DTO validators, and password hashing. |
| **Integration Testing** | WebApplicationFactory, Respawn, Testcontainers | EF Core database queries, soft delete filters, audit logging interceptors, and transaction rollbacks. |
| **API & Security Testing** | REST Client, Supertest / HttpClient | HTTP status codes, JWT auth filter, RBAC claim checks, RFC 7807 error responses, and anti-tamper tests. |
| **Frontend Component Testing**| Vitest, React Testing Library | Likert scale buttons, auto-save timers, crisis modal rendering, form validations, and accessible ARIA attributes. |
| **End-to-End (E2E) Testing** | Playwright | Full browser-based patient and parent workflows across desktop and mobile viewports. |

---

### 3. Twenty Critical Test Scenarios

| Scenario ID | Test Name | Target Behavior | Expected Outcome |
|---|---|---|---|
| `TC-AUTH-01` | Adult Self-Registration | Adult registers with email and OTP. | User created with `UserCohort: Adult`, JWT issued. |
| `TC-AUTH-02` | Anonymous Adult Profile | Adult registers with `isAnonymous: true`. | Real name isolated; public display shows pseudonymous identifier. |
| `TC-AUTH-03` | Child Registration with VPC | Minor registration requires parent authorization. | Account pending until parent grants Verified Parental Consent. |
| `TC-FAM-01` | Parent-Child QR Linking | Parent generates token; child submits code. | `ParentChildLinks` becomes active; parent sees child dashboard. |
| `TC-FAM-02` | Screen Pact Co-Signing | Parent creates pact; child and parent sign. | Digital pact locked with both signatures stamped. |
| `TC-FAM-03` | Extra-Time Bypass Flow | Child requests 15 mins; parent approves. | Request status updated to Approved; extra quota credited. |
| `TC-ASSESS-01` | SAS-SV Scoring & Cutoffs | Male scores 35; Female scores 32. | Male classified High Risk ($\ge 31$); Female classified Normal ($< 33$). |
| `TC-ASSESS-02` | Gender-Neutral SAS-SV | Non-binary user takes SAS-SV with score 31. | Applies conservative threshold ($\ge 31$); flags High Risk safely. |
| `TC-ASSESS-03` | Auto-Save & Resume | User drops out at question 4 of 10. | State recovered on resume; previous answers preserved. |
| `TC-ASSESS-04` | Server-Side Score Immutability | Frontend attempts to tamper total score in payload. | Backend ignores client-provided score and recalculates from raw items. |
| `TC-ASSESS-05` | Critical Self-Harm Safety Gate | PHQ-09 answered with score 2 (`More than half the days`). | Crisis modal displayed immediately; `ClinicalEscalations` record created. |
| `TC-CLIN-01` | Clinician Verification Gate | Unverified clinician attempts to open appointment slots. | API returns 403 Forbidden; listing requires admin approval. |
| `TC-CLIN-02` | SOAP Note Signing Lock | Clinician signs SOAP note; attempts later edit. | Mutation rejected with 422 Unprocessable Entity; note is locked. |
| `TC-CLIN-03` | SOAP Addendum Flow | Clinician appends addendum to signed SOAP note. | Addendum appended with new timestamp; original note intact. |
| `TC-BOOK-01` | Appointment Booking & Concurrency | Two users attempt to book the same slot simultaneously. | Optimistic concurrency control ensures only one succeeds; other gets 409 Conflict. |
| `TC-FIN-01` | Payment Webhook Idempotency | Razorpay webhook delivered twice for same transaction. | First call captures payment; second call returns 200 OK without double crediting. |
| `TC-GAME-01` | Daily Streak Increment | User logs phone-free day within curfew window. | Streak increments by 1; Detox Coins credited to ledger. |
| `TC-GAME-02` | NGO Real Tree Pledge | User hits 30-day streak and pledges tree. | Status set to `Pledged`; CSR / NGO notification dispatched. |
| `TC-SEC-01` | Non-Assigned EMR Breach Attempt | Clinician A attempts to view patient records of Clinician B. | API returns 403 Forbidden; violation logged in `AuditLogs`. |
| `TC-SEC-02` | Parent Adult Profile Snoop | Parent tries to access unrelated adult user profile. | API returns 403 Forbidden; zero data leakage. |

---

### 4. Continuous Integration & Verification Pipeline
Every pull request triggers automated GitHub Actions / CI pipeline:
1. Linting & formatting verification (`eslint`, `dotnet format`).
2. Type checking (`tsc --noEmit`).
3. Unit test execution with code coverage target $> 85\%$.
4. Migration dry-run on ephemeral PostgreSQL instance.
5. Vulnerability and dependency scan (`npm audit`, `dotnet list package --vulnerable`).
