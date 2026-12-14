# Pending Decisions, Clinical Approvals & Architectural Log
## Phone_De_Addiction_Platform – Technical & Clinical Decision Tracking

---

### 1. Clinical Governance & Unvalidated Questionnaires

| Decision ID | Area | Current Status / Issue | Proposed Resolution & Safe Fallback | Decision Owner |
|---|---|---|---|---|
| **DEC-CLIN-01** | Young's IAT-20 Items | Source document provides sample items 1–10 of 20. Missing items 11–20. | Mark IAT-20 battery as `PendingClinicalApproval`. Keep inactive in public testing until clinical advisory board inputs approved 20 items. Never fabricate items. | Clinical Review Board |
| **DEC-CLIN-02** | Parental Survey Scale | Source document provides sample items 1–6 of 12. Missing items 7–12. | Provide admin-configurable question bank; keep assessment in pilot status until remaining 6 validated questions are reviewed. | Clinical Director |
| **DEC-CLIN-03** | NMP-Q (Nomophobia) Battery | Document provides 6 sample items of 20. | Keep NMP-Q inactive in production screening until full validated 20 items are entered and weighted. | Clinical Psychologist Lead |
| **DEC-CLIN-04** | SAS-SV Gender Cutoff Policy | Clinical cutoffs differ (M $\ge 31$, F $\ge 33$). What cutoff applies to non-binary or undisclosed gender? | Use conservative lower cutoff ($\ge 31$) for undisclosed/non-binary users to avoid false-negative risk. | Chief Medical Officer |
| **DEC-CLIN-05** | Real-world Emergency Dispatch | Can the app automatically notify local emergency services (112 / 911)? | **Strict No** without human operator intervention and direct E-911/CAD integration. System provides localized helpline dialers and clinical supervisor alerts. | Legal & Clinical Lead |

---

### 2. Third-Party Vendor & Integration Selections

| Decision ID | Integration Domain | Candidate Providers | Recommended Selection & Rationale | Status |
|---|---|---|---|---|
| **DEC-INT-01** | Tele-Consultation WebRTC Provider | Agora, Twilio Video, Daily.co, LiveKit | **LiveKit / Agora**: Supports HIPAA compliance, multi-party rooms (Parent + Child + Counselor), waiting rooms, and low latency across mobile/web. | Recommendation Proposed |
| **DEC-INT-02** | Payment Gateway | Razorpay, Stripe, PhonePe / UPI | **Razorpay + Stripe**: Razorpay provides seamless Indian UPI, NetBanking, and credit card support; Stripe handles international multi-currency bookings. | Recommendation Proposed |
| **DEC-INT-03** | Communication Gateway | Twilio, SendGrid, Gupshup (WhatsApp) | **SendGrid (Email) + Gupshup/Twilio (SMS/WhatsApp)**: High delivery reliability for OTPs, appointment reminders, and booking notifications. | Recommendation Proposed |
| **DEC-INT-04** | Cloud Object Storage | AWS S3, Azure Blob, Cloudflare R2 | **AWS S3 / Azure Blob**: Client-side AES-256 envelope encryption for clinical attachments and PDF reports with fine-grained IAM policies. | Recommendation Proposed |

---

### 3. Legal, Consent & Jurisdictional Decisions

| Decision ID | Compliance Domain | Legal Ambiguity / Issue | Platform Policy Implementation | Status |
|---|---|---|---|---|
| **DEC-LEG-01** | Minor Age Threshold (DPDP vs GDPR vs COPPA) | Indian DPDP classifies anyone under 18 as a child requiring parental consent; COPPA is under 13; GDPR-K is under 16. | The platform enforces dynamic age gates based on user jurisdiction: default $\le 17$ requires Verified Parental Consent (VPC) in India. | Documented & Implemented |
| **DEC-LEG-02** | Minor Confidentiality vs. Parental Supervision | Do parents have the right to view teenagers' (13–17) private CBT journals? | **Confidential Escrow**: Teenagers have private CBT reflections; parents see screen telemetry, curfews, and aggregate progress. Severe self-harm risks trigger safety escalation. | Clinical Ethics Approved |
