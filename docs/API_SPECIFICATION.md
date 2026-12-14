# RESTful API Specification & Contract
## Phone_De_Addiction_Platform – Version 1 (v1) OpenAPI-Aligned Endpoints

---

### 1. Global API Standards
- **Base URL**: `/api/v1`
- **Content-Type**: `application/json`
- **Authentication**: Bearer JWT (`Authorization: Bearer <token>`)
- **Correlation ID**: Required header `X-Correlation-ID` for end-to-end distributed tracing.
- **Unified Response Envelope**:
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation completed successfully.",
  "errors": [],
  "timestampUtc": "2026-11-10T16:00:00Z"
}
```
- **Error Response Standard** (RFC 7807 ProblemDetails):
```json
{
  "type": "https://api.phonedetox.org/errors/clinical-validation-failed",
  "title": "Clinical Validation Failed",
  "status": 422,
  "detail": "Likert response value 7 is out of range for scale [1-6].",
  "instance": "/api/v1/assessments/sas-sv/submit",
  "correlationId": "4bf92f3577b34da6a3ce929d0e0e4736"
}
```

---

### 2. Complete API Module Inventory

#### 2.1 Identity, Authentication & Profile APIs
| Method | Endpoint | Authorization | Description |
|---|---|---|---|
| `POST` | `/api/v1/auth/register-adult` | Anonymous | Onboard adult user (supports `isAnonymous: true` pseudonym mode). |
| `POST` | `/api/v1/auth/register-parent` | Anonymous | Onboard parent/guardian with DPDP/COPPA consent requirements. |
| `POST` | `/api/v1/auth/login` | Anonymous | Primary credentials authentication (initiates MFA if enabled). |
| `POST` | `/api/v1/auth/verify-otp` | Anonymous | Verify email/SMS 6-digit one-time code for login/MFA. |
| `POST` | `/api/v1/auth/refresh-token` | Anonymous | Rotate expired JWT using secure refresh token cookie/payload. |
| `POST` | `/api/v1/auth/logout` | Authenticated | Invalidate active session and refresh token. |
| `GET` | `/api/v1/users/me` | Authenticated | Retrieve current user profile, cohort, roles, and linked profiles. |
| `PUT` | `/api/v1/users/me` | Authenticated | Update profile details, emergency contacts, and notification preferences. |
| `POST` | `/api/v1/users/consent` | Authenticated | Explicitly accept or withdraw a legal/clinical consent document. |

#### 2.2 Family & Parental Governance APIs
| Method | Endpoint | Authorization | Description |
|---|---|---|---|
| `POST` | `/api/v1/family/generate-link-token` | Parent | Generate short-lived 6-character code / QR token for child device. |
| `POST` | `/api/v1/family/link-child` | Authenticated | Pair child profile using generated pairing token. |
| `GET` | `/api/v1/family/children` | Parent | List all linked child profiles with current screen time and alerts. |
| `POST` | `/api/v1/family/pacts` | Parent | Create or update a Digital Screen Pact agreement. |
| `PUT` | `/api/v1/family/pacts/{id}/co-sign` | Child, Teen, Parent | Co-sign the digital pact with cryptographic signature stamp. |
| `POST` | `/api/v1/family/requests` | Child, Teen | Submit extra-time bypass request (e.g. 15 or 30 mins) with category. |
| `GET` | `/api/v1/family/requests/pending` | Parent | View active extra-time requests from linked children. |
| `PUT` | `/api/v1/family/requests/{id}/decision` | Parent | Approve or reject child's screen time bypass request. |
| `POST` | `/api/v1/family/incidents` | Parent | Log a behavioral incident (screen tantrum, sleep sneak, or positive act). |

#### 2.3 Diagnostic & Assessment Engine APIs
| Method | Endpoint | Authorization | Description |
|---|---|---|---|
| `GET` | `/api/v1/assessments` | Authenticated | List all active diagnostic assessments filtered by user cohort eligibility. |
| `GET` | `/api/v1/assessments/{code}` | Authenticated | Retrieve full assessment schema, instructions, questions, and Likert scale metadata. |
| `POST` | `/api/v1/assessments/{code}/start` | Authenticated | Initialize an assessment session (creates session ID and draft state). |
| `PUT` | `/api/v1/assessments/sessions/{sessionId}/draft` | Authenticated | Auto-save interim question responses (prevents data loss). |
| `POST` | `/api/v1/assessments/sessions/{sessionId}/submit` | Authenticated | Finalize assessment, execute server-side scoring, and trigger clinical safety checks. |
| `GET` | `/api/v1/assessments/results/{resultId}` | Authenticated | Retrieve score gauge, domain breakdowns, and clinical triage recommendations. |
| `GET` | `/api/v1/assessments/results/{resultId}/pdf` | Authenticated | Download official Clinical Intake Summary PDF. |
| `GET` | `/api/v1/assessments/history` | Authenticated | Retrieve historical assessment scores and recovery trends over time. |

#### 2.4 Clinician EHR, Appointments & Video Consultation APIs
| Method | Endpoint | Authorization | Description |
|---|---|---|---|
| `GET` | `/api/v1/consultations/practitioners` | Public / Patient | Search and filter verified practitioners (specialty, languages, fee). |
| `GET` | `/api/v1/consultations/practitioners/{id}` | Public / Patient | View detailed practitioner profile, bio, video intro, and available slots. |
| `POST` | `/api/v1/consultations/book` | Adult, Parent | Reserve a consultation appointment slot (links to payment order). |
| `POST` | `/api/v1/consultations/{id}/join` | Patient, Clinician | Securely obtain WebRTC room credentials and waiting room status. |
| `GET` | `/api/v1/clinical/cases` | Clinician | View active assigned patient caseload. |
| `GET` | `/api/v1/clinical/cases/{id}/intake-brief` | Clinician | Generate 1-page pre-session clinical brief aggregating all assessment scores. |
| `POST` | `/api/v1/clinical/cases/{id}/soap` | Clinician | Draft a SOAP clinical note (Subjective, Objective, Assessment, Plan). |
| `PUT` | `/api/v1/clinical/soap/{id}/sign` | Clinician | Cryptographically sign and lock SOAP note (makes note strictly immutable). |
| `POST` | `/api/v1/clinical/soap/{id}/addendum` | Clinician | Attach a timestamped amendment addendum to a locked SOAP note. |
| `POST` | `/api/v1/clinical/prescriptions` | Psychiatrist | Issue digital E-Prescription with authorized medical registration number. |

#### 2.5 Adult Recovery, CBT & Habit Redesign APIs
| Method | Endpoint | Authorization | Description |
|---|---|---|---|
| `GET` | `/api/v1/cbt/modules` | Adult, Teen | Retrieve structured CBT workbooks (Urge Surfing, Trigger Identification, etc.). |
| `POST` | `/api/v1/cbt/activities/{id}/complete`| Adult, Teen | Submit user reflection and complete CBT activity. |
| `POST` | `/api/v1/cbt/urge-log` | Adult, Teen | Log 2-minute Urge Button activation, pre/post intensity, and grounding method. |
| `POST` | `/api/v1/cbt/focus-session/start` | Adult, Teen | Initiate Deep Work / Pomodoro focus block (tracks distraction avoidance). |
| `POST` | `/api/v1/telemetry/screen-time` | Adult, Parent | Log daily screen time entry, category breakdown, and shutoff timestamp. |

#### 2.6 Gamification, Streaks & NGO Social Impact APIs
| Method | Endpoint | Authorization | Description |
|---|---|---|---|
| `GET` | `/api/v1/rewards/overview` | Authenticated | Retrieve current streak days, Detox Coin balance, and earned badges. |
| `POST` | `/api/v1/rewards/daily-checkin` | Authenticated | Claim daily phone-free achievement and streak increment. |
| `GET` | `/api/v1/rewards/forest` | Authenticated | View current virtual tree growth stage and healthy forest status. |
| `POST` | `/api/v1/rewards/pledge-tree` | Authenticated | Convert 30-day streak achievement into a real tree planted via partner NGO. |
| `GET` | `/api/v1/rewards/catalog` | Authenticated | Browse redeemable offline rewards and parent-approved privileges. |

#### 2.7 Payments, Subscriptions & NGO Care Fund APIs
| Method | Endpoint | Authorization | Description |
|---|---|---|---|
| `POST` | `/api/v1/billing/create-order` | Authenticated | Create checkout session/order for session booking or subscription plan. |
| `POST` | `/api/v1/billing/webhook` | Anonymous (HMAC) | Idempotent webhook handler verifying Razorpay/Stripe signature. |
| `GET` | `/api/v1/billing/invoices` | Authenticated | List user billing history and download GST tax invoices. |
| `POST` | `/api/v1/ngo/donate` | Public / Donor | Contribute to "Sponsor a Detox Session" fund for underprivileged families. |
| `GET` | `/api/v1/ngo/receipts/{id}` | Donor | Download verified Section 80G tax-deductible donation receipt (PDF). |
| `GET` | `/api/v1/finance/payouts` | Clinician, Admin | View clinician revenue breakdown, platform commission, and payout ledger. |

#### 2.8 Super Administration & Clinical Governance APIs
| Method | Endpoint | Authorization | Description |
|---|---|---|---|
| `GET` | `/api/v1/admin/overview` | Admin | High-level metrics: user registrations, active sessions, risk distributions. |
| `GET` | `/api/v1/admin/clinicians/pending`| Admin | Review unverified clinician applications and medical license documents. |
| `PUT` | `/api/v1/admin/clinicians/{id}/verify`| Admin | Approve or reject clinician with verification notes. |
| `GET` | `/api/v1/admin/escalations` | Clinical Supervisor| View triage queue of patients with active self-harm/severe flags. |
| `PUT` | `/api/v1/admin/escalations/{id}/assign`| Clinical Supervisor| Assign flagged high-risk patient to immediate review psychiatrist. |
| `GET` | `/api/v1/admin/audit-logs` | Super Admin | Query immutable system audit logs with date, user, and action filters. |
