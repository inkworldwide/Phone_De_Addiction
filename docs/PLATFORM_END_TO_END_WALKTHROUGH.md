# Phone De-Addiction Platform – Complete End-to-End Walkthrough & Workflow Guide

This document outlines the architecture, clinical protocols, stakeholder responsibilities, and step-by-step user journeys across the entire **Phone De-Addiction & Behavioral Wellness Management Platform**.

---

## 1. System Topology & Stakeholder Journey

```mermaid
sequenceDiagram
    autonumber
    actor Patient as Adult / Teen Patient
    actor Parent as Parent / Guardian
    actor Doctor as Clinical Psychologist / Psychiatrist
    actor Admin as Super Administrator / Supervisor

    Note over Patient,Parent: Phase 1: Intake & Assessment
    Patient->>Patient: Takes Free Diagnostic Screener (e.g. SAS-SV / PHQ-9)
    alt Self-Harm Endorsed (PHQ-09 > 0)
        Patient-->>Patient: Immediate Non-Dismissible Crisis Modal (Tele-MANAS 14416 / 988)
        Patient->>Admin: High-Priority Emergency Escalation Logged
        Admin->>Patient: Clinical Triage & Outreach Protocol
    else Standard Screening Score >= Cutoff
        Patient->>Patient: Enrolls in CBT Modules & 2-Minute SOS Urge Surfing
    end

    Note over Parent,Patient: Phase 2: Family Supervision
    Parent->>Parent: Generates Pairing Token / QR Code
    Patient->>Parent: Links Minor Account (Aarav, 14)
    Parent->>Patient: Proposes Digital Screen Pact (Quota, Curfew, Privileges)
    Patient->>Parent: Co-Signs Digital Screen Pact (Status -> Active)
    Patient->>Parent: Requests +30 Mins Extra Time (e.g. Homework / Project)
    Parent->>Patient: Approves / Denies Request in Real-Time

    Note over Doctor,Patient: Phase 3: Clinical Therapy & EMR
    Patient->>Doctor: Books Tele-Health Slot via Provider Directory
    Doctor->>Doctor: Reviews Automated 1-Page Diagnostic Intake Brief
    Doctor->>Patient: Joins Encrypted WebRTC Consultation Room
    Doctor->>Doctor: Authors & Signs SOAP Note (Immutable Lock + Addenda)
    Doctor->>Patient: Issues Digital E-Prescription (Melatonin / L-Theanine)

    Note over Patient,Doctor: Phase 4: Gamification & NGO Care Fund
    Patient->>Patient: Logs Daily Screen Time & Claims Streak Rewards (Detox Coins)
    Patient->>Patient: Advances Offline Forest (Seed -> Sprout -> Sapling -> Mature Tree)
    Patient->>Patient: Pledges Real Tree Planted by NGO (Green Earth Foundation Trust)
    Patient->>Patient: Sponsors Underprivileged Detox Session (Section 80G Tax Receipt)
```

---

## 2. Stakeholder Responsibilities & Permissions Matrix

| Domain | Individual Adult Patient | Teen / Child (Minor) | Parent / Guardian | Clinical Psychologist | Psychiatrist | Super Administrator |
|---|---|---|---|---|---|---|
| **Identity & Privacy** | Real Name or Pseudonym Mode (`User_8f1a2`) | Linked to Parent Account | DPDP Verified Parental Consent | RCI-Licensed Credentialed Profile | Medical Council License & Rx Rights | System Governance & Audit Trail |
| **Diagnostic Screeners** | Can take all 9 Screeners | Can take Minor Screeners | Observational Child Behavioral Survey | Reviews diagnostic history | Reviews dual-diagnosis psychiatric profiles | Audits completion rates & logs |
| **Crisis Safety Gate** | Triggered on PHQ-09 > 0 | Triggered on PHQ-09 > 0 | Alerted on Minor Crisis Flags | Duty to review flagged intakes | Clinical Supervisor Triage | Real-time Crisis Escalation Queue |
| **Recovery Tools** | 2-Min Urge Surfer, Focus Timer, CBT Workbooks | Screen timer & curfew alerts | Monitors incident journal | Recommends specific CBT activities | Prescribes sleep/anxiety pharmacotherapy | Monitors aggregated efficacy |
| **Screen Pacts** | Personal daily quota setting | Co-signs pacts, requests extra time | Creates pacts, sets curfews, approves extra time | Reviews pact compliance in therapy | Assesses family dynamics | Audits platform-wide pact logs |
| **Tele-Health** | 1-on-1 video consultations | Accompanied by Parent in video room | Attends joint family sessions | Conducts therapy, signs SOAP notes | Conducts evaluations, issues e-Rx | WebRTC room health monitoring |
| **Gamification & NGO** | Detox Coins, Forest, NGO tree pledge | Daily check-in streak rewards | Can co-fund tree pledges | Reviews patient habit streaks | Reviews behavioral compliance | Verifies NGO tree coordinates |
| **Financials** | Pays for consultations (GST Invoice) | N/A (Funded by Parent) | Pays for child consultations | Receives payout statements | Receives payout statements | Payout approvals, 80G receipt audit |

---

## 3. Detailed Step-by-Step Hands-On Demo Script

### Scenario 1: The Patient Self-Screening & Recovery Journey
**Goal**: Experience the patient's entry into the platform, taking an anonymous screener, practicing urge surfing, and logging daily habits.

1. **Visit Public Landing Page**:
   - Navigate to [http://localhost:3000](http://localhost:3000).
   - Review the 5-Stage Behavioral Recovery Roadmap and the 9 Clinically Normed Screeners.
2. **Take the Free Screening**:
   - Click **"Start SAS-SV Screener &rarr;"**.
   - Fill out the 10 Likert questions (1: Strongly Disagree &rarr; 6: Strongly Agree). Notice the green auto-save indicator in the top right.
   - Click **"Submit Assessment & Triage Results"**.
   - Review the instant clinical report: Total Score (e.g., `42/60 - Severe`), sub-domain breakdown bars (*Physical Symptoms*, *Withdrawal*, *Tolerance*, *Daily Disturbance*), and the recommended clinical action plan.
3. **Switch to Adult Patient Workspace**:
   - Click the **Role Switcher** pill in the top header and select **"Adult Patient"** (or sign in as `adult@example.com` with password `Secret123!`).
   - You are redirected to the **Adult Recovery Hub** (`/adult-hub`).
4. **Practice the 2-Minute SOS Urge Surfer**:
   - Click **"2-Min SOS Urge Surfer"** in the Daily Check-in card.
   - Select your initial craving intensity (e.g. `8/10`).
   - Experience the **4x4 Box Breathing Animation** (Inhale 4s &rarr; Hold 4s &rarr; Exhale 4s &rarr; Rest 4s).
   - Switch to the **5-4-3-2-1 Sensory Grounding** tab.
   - Record your reduced urge intensity (e.g. `3/10`), enter a reflection note, and click **"Complete Urge Surfing"**. Confetti fires and 25 Detox Coins are added to your wallet!
5. **Launch a Deep Work Focus Sprint**:
   - Click **"Pomodoro Sprint"** to open the Focus Timer.
   - Start a 25-minute sprint, log distraction urges, and complete the session.
6. **Complete the Daily Screen Time Check-In**:
   - In the "Log Today's Screen Time" card, log: Total Minutes (`145`), Social Media (`45`), Gaming (`30`), Night Unlocks (`2`), and Phone Shutoff Time (`22:30`).
   - Click **"Submit Today's Digital Wellness Log"**.

---

### Scenario 2: The Critical Safety Gate (PHQ-9 Self-Harm Interceptor)
**Goal**: Verify the emergency medical safety protocol that protects patients showing imminent risk of self-harm.

1. **Open the Mood & Mental Health Screener**:
   - From the top navigation, click **"Clinical Screeners (9)"**.
   - Select **"Co-Occurring Mood Screener (PHQ-9 & GAD-7)"**.
2. **Trigger the Emergency Gate**:
   - Answer the questions. On Question 9 (`PHQ-09: Thoughts that you would be better off dead, or of hurting yourself in some way`), select **"More than half the days (2)"** or **"Nearly every day (3)"**.
   - Click **"Submit Assessment & Triage Results"**.
3. **Verify the Emergency Protocol**:
   - The screen immediately intercepts with the high-contrast **Emergency Crisis Modal**:
     - *Tele-MANAS (Govt of India 24/7 National Mental Health Helpline)*: `14416` or `1800-891-4416`
     - *Vandrevala Foundation*: `9999 666 555`
     - *National Suicide Prevention Lifeline*: `988`
     - *Emergency Response Services*: `112`
   - A high-priority escalation is automatically written to `ClinicalEscalations` in the database.
4. **Verify Admin Triage**:
   - In the header, switch roles to **"Super Administrator"** (`admin@phonedetox.org`).
   - In the **Crisis Escalation Queue**, see the pending alert for this user with timestamp and trigger reason.
   - Enter clinical notes (e.g., *"Patient contacted via on-duty emergency counselor; safety plan established"*) and click **"Resolve Escalation"**.

---

### Scenario 3: The Doctor / Clinician Clinical Workflow
**Goal**: Experience the clinical therapist journey from reviewing diagnostic intake briefs to signing immutable SOAP notes and conducting video sessions.

1. **Sign in as Clinical Psychologist**:
   - Use the header role switcher to select **"Psychologist"** (`dr.sharma@phonedetox.org` / `Secret123!`).
   - You are routed to the **Clinician EMR & Tele-Health Portal** (`/clinician-portal`).
2. **Review the Diagnostic Intake Brief**:
   - In the active cases list, click **"View Intake Brief"** for patient *Maya Verma*.
   - View the aggregated 1-page pre-session summary:
     - SAS-SV Score (`44/60 - Severe`)
     - GAD-7 Score (`14/21 - Moderate Anxiety`)
     - Average Daily Screen Time (`5.2 hours/day`)
     - Nighttime Unlock Frequency (`4-6 unlocks between 12 AM - 4 AM`)
     - Self-harm screening status (`Negative`)
3. **Conduct Tele-Consultation (WebRTC Room)**:
   - Click **"Join Video Consultation"** next to the scheduled appointment.
   - The interactive tele-health room opens with participant indicators, media toggles (Mic, Camera), live call duration counter, and clinical security notices.
4. **Draft and Sign SOAP Clinical Notes**:
   - In the SOAP Documentation module, enter:
     - **Subjective (S)**: *Patient reports compulsive bedtime doomscrolling triggered by work anxiety.*
     - **Objective (O)**: *SAS-SV: 44/60. GAD-7: 14/21. Reports 5h40m screen time.*
     - **Assessment (A)**: *Smartphone addiction secondary to generalized anxiety disorder with sleep phase delay.*
     - **Plan (P)**: *2-minute SOS urge surfing protocol; enforce phone curfew at 22:00; melatonin 3mg.*
   - Click **"Sign & Lock Note (Immutable)"**.
   - Notice the note transitions to a locked state with a digital signature thumbprint (`RCI Reg #CRR-9842`) and timestamp. Original text can no longer be edited.
5. **Append a Clinical Addendum**:
   - Enter an addendum: *"48-Hour Follow-up: Patient successfully completed 3 urge surfing sessions; screen time reduced by 40 mins."*
   - Click **"Append Signed Addendum"**. The addendum is permanently attached with an independent timestamp.
6. **Switch to Psychiatrist for E-Prescriptions**:
   - Switch role to **"Psychiatrist"** (`dr.kapoor@phonedetox.org`).
   - In the Clinical Case, author an electronic prescription for *Melatonin 3mg* and *L-Theanine 200mg*.
   - Sign and dispatch the prescription with RCI/MCI verification.

---

### Scenario 4: The Parent-Child Digital Screen Pact Lifecycle
**Goal**: Experience family collaboration, digital contract co-signing, and extra-time request approval.

1. **Sign in as Parent / Guardian**:
   - Switch role to **"Parent Guardian"** (`parent@example.com` / `Secret123!`).
   - You are routed to the **Parent & Family Supervision Hub** (`/parent-portal`).
2. **Review Linked Children & QR Pairing**:
   - View child card: *Aarav Verma (Age 14)*.
   - Click **"Generate Link Token"** to generate an encrypted pairing token and QR code for any new child device.
3. **Create & Co-Sign a Digital Screen Pact**:
   - In the **Co-Signed Family Screen Pact** section, review the agreement:
     - *Daily Quota*: `90 minutes`
     - *Bedtime Curfew*: `21:30`
     - *Agreed Privileges*: `Extra 30 mins weekend gaming if weekly offline tasks and outdoor play are maintained.`
   - Type parent signature: `Maya Verma (Parent)`.
   - Aarav Verma co-signs: `Aarav V. (Child)`.
   - Click **"Co-Sign & Activate Pact"**. The contract status transitions from `PendingSignature` to `Active`.
4. **Approve Extra-Time Request**:
   - Review active screen time requests from Aarav: *"Requested +30 mins for Science Co-Op Project"*.
   - Click **"Approve"**. The child receives extra quota without friction or conflict.
5. **Log a Behavioral Incident**:
   - In the Incident Journal, record an episode: *Screen Refusal (Mild aggression when phone asked to be placed in charging dock)*.
   - Intensity: `3/5`.
   - Click **"Log Incident to Clinical Record"**. This entry immediately becomes visible to the treating psychologist.

---

### Scenario 5: Gamification, Offline Forest & NGO Care Fund (Section 80G Receipts)
**Goal**: Turn digital balance into real-world environmental and social impact.

1. **Visit the Offline Forest**:
   - From top navigation, click **"Offline Forest (NGO)"** (`/forest-gamification`).
   - Check your botanical tree stage: *Seed &rarr; Sprout &rarr; Sapling &rarr; Mature Tree*.
   - Click **"Claim Daily Streak Reward"** to earn Detox Coins and water your virtual tree.
2. **Pledge a Real Tree**:
   - When 500 Detox Coins are accumulated, click **"Pledge Real Tree (Green Earth Foundation Trust)"**.
   - A certificate is issued with real GPS coordinates of where your tree will be planted in the Aravalli reforestation corridor.
3. **Sponsor a Detox Session (Care Fund)**:
   - Navigate to **"Care Fund (80G)"** (`/billing-ngo`).
   - Enter donor details (Donor Name: *Ankit Gupta*, PAN: *ABCDE1234F*, Amount: *₹2,500*).
   - Select cause: *Sponsor 1-Month De-Addiction Counseling for Underprivileged Student*.
   - Click **"Donate & Generate 80G Tax Receipt"**.
   - Confetti fires and an official **Section 80G Tax Exemption Certificate** is generated with unique serial number, 50% IT exemption disclosure, and printable layout.

---

## 4. Key Architectural & Compliance Safeguards

1. **Deterministic Normative Scoring**:
   - Cutoffs for SAS-SV, BSMAS, and IGDS9-SF are calculated server-side using published clinical thresholds.
   - Non-binary and undisclosed users automatically receive conservative lower cutoffs to prevent under-detection.
2. **Clinical Integrity Policy**:
   - Questionnaires with unvalidated or incomplete items in source literature (e.g., IAT-20 items 11–20) remain quarantined in `PendingClinicalApproval`. Unapproved clinical items are never fabricated.
3. **Medical Record Immutability**:
   - All clinical notes comply with medical-legal standards: once signed, original SOAP text cannot be modified. Amendments are strictly appended as signed addenda.
4. **Data Protection & Consent**:
   - Compliant with India DPDP Act 2023 and HIPAA.
   - Anonymized adult registry allows complete pseudonymity (`User_XXXXXX`) during psychological consultations and peer forums.
