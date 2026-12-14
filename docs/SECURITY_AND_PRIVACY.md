# Security, Privacy & Regulatory Compliance Specification
## Phone_De_Addiction_Platform – Healthcare Grade Privacy Architecture

---

### 1. Regulatory Governance Framework
The platform operates as a tele-behavioral health system handling sensitive personal and medical data. The security and privacy architecture complies with four primary legal standards:

1. **Digital Personal Data Protection Act (DPDP, India)**:
   - Explicit, verifiable consent notices presented before data capture.
   - Purpose limitation: behavioral data collected strictly for digital detox and clinical care.
   - Mandatory **Verified Parental Consent (VPC)** before processing personal data of individuals under age 18.
   - Prohibition of behavioral monitoring or targeted advertising directed at children.
   - Clear grievance redressal channels and data principal rights (erasure, correction, summary).
2. **HIPAA (Health Insurance Portability and Accountability Act - Security & Privacy Rules)**:
   - Safeguarding Protected Health Information (PHI) including SOAP notes, psychiatric screening scores, and intake summaries.
   - Technical safeguards: unique user identification, emergency access procedures, automatic session timeout, and end-to-end encryption.
   - Immutable audit logs capturing every read, update, or export of clinical records.
3. **GDPR / GDPR-K (European Union)**:
   - Article 8 compliance for child consent (age threshold 16/13).
   - Data minimization and Right to be Forgotten (with lawful retention exceptions for medical records).
   - Data Protection Officer (DPO) oversight workflows.
4. **COPPA (Children’s Online Privacy Protection Act, USA)**:
   - Direct notice to parents regarding collection, use, and disclosure of minor screen time telemetry.
   - Parental review and deletion rights for child accounts.

---

### 2. Authentication & Identity Safeguards
- **Multi-Factor Authentication (MFA)**:
  - Required for all Clinician, Clinical Supervisor, and Administrator roles.
  - Optional but strongly encouraged for adult patients and parents via SMS/Email OTP or TOTP authenticator.
- **Session Management**:
  - Stateless JSON Web Tokens (JWT) with short expiration (15 minutes).
  - Cryptographically random refresh tokens stored in HTTP-only, SameSite=Strict cookies with rotation upon every use.
  - Revocation: Redis or database session invalidation table checks token `SecurityStamp` on critical operations.
- **Anonymized Patient Mode (Pseudonymity)**:
  - Adult patients can register and undergo therapy under an anonymous username.
  - Real identity and billing details are strictly isolated in a partitioned table accessible only to payment processors and billing systems, keeping clinical notes completely pseudonymous to avoid mental health stigma.

---

### 3. Role-Based Access Control (RBAC) & Data Segregation Matrix

```mermaid
graph TD
    subgraph Roles ["User Personas"]
        R1[Adult Patient]
        R2[Child / Teen Minor]
        R3[Parent / Guardian]
        R4[Assigned Clinician]
        R5[Unassigned Clinician]
        R6[Clinical Supervisor]
        R7[Finance Admin]
        R8[Super Admin]
    end

    subgraph Data_Domains ["Protected Data Domains"]
        D1[(Own Profile & CBT Workbooks)]
        D2[(Child Screen Telemetry & Pact)]
        D3[(Assessment Clinical Scores)]
        D4[(SOAP Notes & Prescriptions)]
        D5[(Billing, Invoices & Banking)]
        D6[(System Audit Logs)]
    end

    R1 -->|Full Access| D1
    R1 -->|Own Only| D3
    R3 -->|Full Access| D2
    R3 -.->|Summary Only / If Permitted| D3
    R3 -->|Own Invoices| D5
    R4 -->|Read / Write SOAP| D4
    R4 -->|Assigned Only| D3
    R5 x--x|Blocked 403 Forbidden| D4
    R6 -->|Audit & Triage Queue| D4
    R7 -->|No Clinical Access| D5
    R8 -->|Full System Governance| D6
    R8 x--x|No Direct Unaudited EMR Access| D4
```

#### Authorization Rules:
1. **Clinical Wall**: System Administrators, Finance Admins, and Support Executives have **zero authorization** to read patient SOAP notes, mental health responses (PHQ-9), or private user journals.
2. **Practitioner Assignment Rule**: A clinician can only access the clinical case file and assessment scores of patients who have booked a consultation with them or have been explicitly referred/assigned.
3. **Parental Boundary Rule**:
   - Parents have access to linked minor screen telemetry, bedtime curfews, and co-signed screen pacts.
   - For teenagers (13–17), sensitive self-reflection journals and mental health screeners are held in confidential clinical escrow unless an imminent danger/self-harm risk triggers a mandatory safety escalation.
   - Parents can never access adult profiles, and adults can never access parent controls without formal linking.

---

### 4. Cryptographic Security & Data Protection
- **Data in Transit**:
  - Enforced TLS 1.3 for all web, mobile, and API traffic.
  - Strict Transport Security (HSTS) with `max-age=31536000; includeSubDomains; preload`.
  - Content Security Policy (CSP), X-Frame-Options: DENY, and X-Content-Type-Options: nosniff headers.
- **Data at Rest**:
  - Full-disk database volume encryption (AES-256).
  - **Column-Level Envelope Encryption**: Highly sensitive fields (SOAP subjective/objective narratives, guardian identity documents, and PAN details) are encrypted at the application layer using AES-GCM-256 before persisting to PostgreSQL.
- **WebRTC Stream Privacy**:
  - Peer-to-peer and SFU video streams are encrypted end-to-end via DTLS-SRTP.
  - Consultations are **never recorded by default**. If recording is mandated for legal/educational reasons, it requires dual affirmative consent and dedicated KMS encryption.

---

### 5. Input Sanitation, Threat Prevention & Auditability
- **Injection Prevention**: Entity Framework Core parameterizes all SQL queries by default. Raw SQL execution is strictly forbidden.
- **XSS & Output Encoding**: React JSX auto-encodes untrusted inputs. Rich text inputs in CBT or blog posts pass through rigorous HTML sanitizers (`DOMPurify`).
- **Rate Limiting**: Distributed token bucket rate limiting on authentication routes (5 requests / min per IP) and public assessment endpoints (10 requests / min per IP).
- **Immutable Audit Trail**:
  - Every authorization failure, clinical record access, SOAP note signature, user status change, and data export is logged to `AuditLogs`.
  - Audit logs are append-only; database update and delete privileges are revoked on audit tables.
