# Phone De-Addiction Platform — Role-Based Demo User Manual
**A Comprehensive Step-by-Step Walkthrough Guide for Platform Evaluators, Clinicians & Administrators**

---

## Table of Contents
1. [Overview & Quick Demo Setup](#1-overview--quick-demo-setup)
2. [Role 1: Public Guest Visitor (Unauthenticated)](#2-role-1-public-guest-visitor-unauthenticated)
3. [Role 2: Adult Patient (Recovery & CBT Hub)](#3-role-2-adult-patient-recovery--cbt-hub)
4. [Role 3: Parent / Guardian (Family Screen Pacts)](#4-role-3-parent--guardian-family-screen-pacts)
5. [Role 4: Child / Teenager (Paired Adolescent)](#5-role-4-child--teenager-paired-adolescent)
6. [Role 5: Clinical Psychologist (EMR & SOAP Notes)](#6-role-5-clinical-psychologist-emr--soap-notes)
7. [Role 6: Neuro-Psychiatrist (Clinical Triage & e-Rx)](#7-role-6-neuro-psychiatrist-clinical-triage--e-rx)
8. [Role 7: Super Administrator (Governance & Audit Trail)](#8-role-7-super-administrator-governance--audit-trail)
9. [Bonus Workflow: NGO Care Fund & Section 80G Tax Exemption](#9-bonus-workflow-ngo-care-fund--section-80g-tax-exemption)
10. [Demo Cheat Sheet & Credentials Summary](#10-demo-cheat-sheet--credentials-summary)

---

## 1. Overview & Quick Demo Setup

The **Phone De-Addiction Platform** is a clinically governed behavioral health and digital wellness ecosystem. It includes 9 psychometrically normed screening engines, Cognitive Behavioral Therapy (CBT) urge surfing, parent-child screen agreements, secure WebRTC tele-consultations, and automated crisis safety gates.

### Starting the Demo Environment
1. Ensure both services are running:
   - **Backend API**: `http://localhost:5000` (ASP.NET Core Web API + PostgreSQL)
   - **Frontend UI**: `http://localhost:3000` (Vite + React + Tailwind + Medi-Plus Medical Theme)
2. Open **`http://localhost:3000`** in any modern web browser (Chrome, Edge, Safari, Firefox).
3. **The 1-Click Role Switcher**:
   - In the top utility bar, click the **"Switch Role Demo ▾"** dropdown at any time.
   - You can instantly switch between all 6 seed personas without typing passwords or logging out manually.

---

## 2. Role 1: Public Guest Visitor (Unauthenticated)

### Persona Overview
- **User Profile**: A prospective patient or parent visiting the platform for the first time.
- **Access Level**: Public healthcare website, educational resources, crisis hotlines, and free anonymous screening.

### Step-by-Step Demo Click Path

```mermaid
flowchart LR
    A["Landing Page"] --> B["Explore Hero Slider"]
    B --> C["Click 'Free SAS-SV Test'"]
    C --> D["Complete 10-Item Screener"]
    D --> E["Instant Clinical Report"]
    E --> F["Explore Tele-Psychology"]
```

1. **Explore the Medi-Plus Hero Slider**:
   - Notice the 5 rotating Phone De-Addiction slides (Screen Addiction, Urge Surfing, Bedtime Sleep Reset, Doctor Consultation, Family Screen Pacts).
   - Use the `<` and `>` arrow buttons or click the bottom pill dots to change slides.
   - Hover your mouse over the hero section to test **Pause-on-Hover**.
2. **Take a Free Anonymous SAS-SV Screening**:
   - Click the green pill button **"⚡ FREE SAS-SV TEST"** in the top navigation bar, or click **"Take Free Screening (SAS-SV)"** on Slide 1.
   - You are immediately placed into **Item 1 of 10** of the *Smartphone Addiction Scale (Short Version)* without needing to register or enter an email.
   - Select answers from `1 (Strongly Disagree)` to `6 (Strongly Agree)`.
   - Click **"Next Question →"** through all 10 items.
3. **Review Instant Server-Side Diagnostic Results**:
   - Click **"Submit Assessment & View Results"**.
   - Notice the server-calculated **Total Score (e.g., 42/60)**, the clinical severity classification (**Moderate / High Risk**), and the sub-domain breakdown (*Withdrawal Symptoms*, *Daily Life Disturbance*, *Cybactivity Craving*).
   - Read the non-judgmental **Clinical Interpretation** and **Recommended Next Steps**.
   - Click **"Print / Save Clinical PDF"** to trigger a print-friendly medical report.
4. **Inspect Safety Gates & Crisis Interception**:
   - In the top utility bar, observe the **24/7 Crisis Hotline: 14416 (Tele-MANAS) / 988**.
   - Click the red helpline pill to trigger the **Emergency Crisis Assistance Modal**, offering one-touch calling to free, confidential national psychological hotlines.

---

## 3. Role 2: Adult Patient (Recovery & CBT Hub)

### Persona Credentials
- **Email**: `adult@example.com`
- **Password**: `Secret123!`
- **Display Name**: *Vikram Sengupta*
- **Recovery Stage**: *Habit Restructuring (Day 12 Streak)*

### Step-by-Step Demo Click Path
1. **Switch to Adult Patient**:
   - In the top bar, click **"Switch Role Demo ▾"** and select **"Adult Patient"**.
   - The app navigates to the **Adult Recovery Hub**.
2. **Inspect the Daily Screen Quota Tracker**:
   - View your target quota: **85 mins logged / 120 mins allowed**.
   - Under the **Daily Screen Time Check-In** card, adjust your daily minutes or log your nighttime shutoff time (e.g., `22:15`), then click **"Log Daily Check-In"**.
3. **Trigger the 2-Minute SOS Urge Surfer**:
   - In the welcome banner, click the red **"2-Min Urge Surfer"** button.
   - The interactive mindfulness modal launches with an animated breathing circle.
   - Step through the 3 phases:
     - *Phase 1: Acknowledge Craving*
     - *Phase 2: Deep Diaphragmatic Breath Pacing*
     - *Phase 3: Cognitive Reframing*
   - Click **"Craving Subsided"** to claim **+10 Detox Coins**.
4. **Complete a Guided CBT Workbook**:
   - In the **Guided Cognitive Behavioral Therapy (CBT) Workbooks** section, click on **"CBT-01: Identifying Digital Triggers"**.
   - Review the evidence-based markdown clinical protocol.
   - In the text box, enter a reflection (e.g., *"I will keep my charger in the living room tonight"*).
   - Click **"Submit Reflection & Claim +15 Detox Coins"**. Notice the instant balance credit.
5. **Join an Encrypted Tele-Consultation**:
   - Under **Psychological Tele-Consultations**, find the booked session with *Dr. Priya Sharma*.
   - Click **"Enter Video Room"** to launch the secure WebRTC tele-consultation modal.

---

## 4. Role 3: Parent / Guardian (Family Screen Pacts)

### Persona Credentials
- **Email**: `parent@example.com`
- **Password**: `Secret123!`
- **Display Name**: *Sunita Verma (Guardian)*
- **Paired Child**: *Aarav Verma (Age 14)*

### Step-by-Step Demo Click Path
1. **Switch to Parent Role**:
   - Click **"Switch Role Demo ▾"** and select **"Parent Guardian"**.
   - The view navigates to the **Parental Digital Wellness Hub**.
2. **Review Paired Children**:
   - View the active card for **Aarav (Age 14)** with the badge **Active Screen Pact**.
   - Notice Aarav's real-time daily screen time (**1h 45m / 2h 00m quota**).
3. **Manage the Family Screen Pact Agreement**:
   - Scroll to **Active Digital Screen Contract**:
     - *Device-Free Dinner Rule*: 8:00 PM – 9:00 PM (Enabled)
     - *Bedtime Device Curfew*: 9:30 PM Shutdown (Enabled)
     - *Daily Educational Bonus*: +30 Mins for Schoolwork
   - Modify the curfew or toggles and click **"Update Screen Contract"**.
4. **Handle Extra Screen Time Requests**:
   - Under **Pending Screen Time Requests**, see Aarav's request: *"+30 Mins for Science Project Research"*.
   - Click **"Approve (+30m)"** or **"Decline with Clinical Note"** to resolve the request collaboratively.
5. **Pair a New Child Device**:
   - Click **"+ Pair New Child Device"** to view the dynamic QR code and unique 6-character pairing token (`PACT-7892`).
   - Notice the verifiable parental consent notice compliant with **Indian DPDP Act 2023** and **COPPA**.

---

## 5. Role 4: Child / Teenager (Paired Adolescent)

### Persona Credentials
- **Email**: `aarav@example.com`
- **Password**: `Secret123!`
- **Display Name**: *Aarav Verma (Teenager, 14)*
- **Guardian**: *Sunita Verma*

### Step-by-Step Demo Click Path
1. **Switch to Teen Role**:
   - Click **"Switch Role Demo ▾"** and select **"Child / Teen"**.
2. **Explore the Non-Punitive Youth Interface**:
   - The interface is encouraging rather than restrictive.
   - View your **Daily Screen Allowance Gauge** and active curfew countdown.
   - Review the agreed **House Rules** established with your guardian.
3. **Request Bonus Screen Time Autonomously**:
   - Click **"Request Screen Time Extension"**.
   - Select a reason category (*School Homework*, *Creative Coding*, *Connecting with Family*).
   - Enter requested minutes (e.g., `30 mins`) and submit to the parent's dashboard.
4. **Check Tree Planting Progress**:
   - View your streak progression toward planting a real tree via the partner forestry NGO.

---

## 6. Role 5: Clinical Psychologist (EMR & SOAP Notes)

### Persona Credentials
- **Email**: `dr.sharma@phonedetox.org`
- **Password**: `Secret123!`
- **Display Name**: *Dr. Priya Sharma (PhD, Clinical Psychologist)*
- **Specialty**: *Behavioral Addiction & Adult CBT*

### Step-by-Step Demo Click Path
1. **Switch to Psychologist Role**:
   - Click **"Switch Role Demo ▾"** and select **"Psychologist"**.
   - The view navigates to the **Clinician EMR & Tele-Health Suite**.
2. **Review the Patient Appointment Queue**:
   - Locate the upcoming appointment with patient *Vikram Sengupta*.
   - Click **"Review Pre-Session Intake Brief"**:
     - Notice the automatically aggregated scores: **SAS-SV Score 42/60 (Moderate-Severe Dependency)**.
     - Sub-domain highlights indicate high withdrawal agitation when phone is inaccessible.
3. **Launch the Tele-Health Video Room**:
   - Click **"Launch Consultation Room"** to open the secure encrypted video interface.
   - Demonstrate the integrated side-by-side session view.
4. **Draft and Sign Clinical SOAP Notes**:
   - Open the **Clinical Documentation (SOAP)** tab:
     - **Subjective (S)**: Patient reports compulsive Instagram scrolling until 2:00 AM.
     - **Objective (O)**: SAS-SV score 42, PSQI sleep latency 45 mins.
     - **Assessment (A)**: Moderate smartphone habit dependency with sleep phase delay.
     - **Plan (P)**: Prescribed CBT-01 trigger mapping and 60-min bedtime analog curfew.
   - Click **"Sign & Finalize Medical Record"**.
5. **Assign CBT Modules**:
   - Click **"Assign Behavioral Exercises"** and assign *CBT-02: Stimulus Control Protocol* to the patient's portal.

---

## 7. Role 6: Neuro-Psychiatrist (Clinical Triage & e-Rx)

### Persona Credentials
- **Email**: `dr.kapoor@phonedetox.org`
- **Password**: `Secret123!`
- **Display Name**: *Dr. Rajesh Kapoor (MD, Senior Neuro-Psychiatrist)*
- **Specialty**: *Co-Occurring Mood Disorders & Insomnia Pharmacology*

### Step-by-Step Demo Click Path
1. **Switch to Psychiatrist Role**:
   - Click **"Switch Role Demo ▾"** and select **"Psychiatrist"**.
2. **Inspect Co-Occurring Mental Health Triage**:
   - Review patient screening results that combine **IGDS9-SF (Gaming Disorder)** and **PHQ-9 (Mood/Depression)**.
   - Observe how the engine flags severe dopamine dysregulation requiring psychiatric intervention.
3. **Issue an Electronic Prescription (e-Rx)**:
   - In the patient file, navigate to **Clinical Prescriptions**:
   - Prescribe sleep-hygiene supportive treatments (e.g., *Melatonin 3mg — 1 tablet 45 mins before bedtime*) alongside digital detox wind-down protocols.
   - Click **"Authorize e-Prescription"** with verified digital signature.
4. **Review Critical Safety Escalations**:
   - Verify patients with positive PHQ-9 question 9 indicators are highlighted in amber/red with immediate 24/7 helpline links and crisis supervisor notifications.

---

## 8. Role 7: Super Administrator (Governance & Audit Trail)

### Persona Credentials
- **Email**: `admin@phonedetox.org`
- **Password**: `Secret123!`
- **Display Name**: *Super Admin*
- **Permissions**: *Full Platform Governance, Risk Escalations, Audit Logs*

### Step-by-Step Demo Click Path
1. **Switch to Super Admin**:
   - Click **"Switch Role Demo ▾"** and select **"Super Administrator"**.
   - Notice the amber **"Admin Governance"** tab appears in the main navigation menu.
   - The view opens the **Platform Command & Safety Operations Portal**.
2. **Review Operational KPIs**:
   - **Total Registered Users**: `7`
   - **Assessments Evaluated**: `3`
   - **Active Clinical Escalations**: `1 Pending Review`
   - **Care Fund Reserve**: `₹2,500`
3. **Manage the Clinical Risk Escalation Queue**:
   - Locate the pending safety ticket:
     - *Patient ID*: `USR-7821`
     - *Trigger*: PHQ-9 Question 9 positive screen with severe sleep deprivation.
     - *Automated Action*: 24/7 Tele-MANAS hotline dispatched via SMS.
   - Click **"Assign to Clinical Supervisor"** or **"Mark Resolved & Logged"**.
4. **Clinician Credentialing Verification**:
   - Under **Pending Practitioner Verifications**, review onboarding applications for new psychologists (checking Medical Council / RCI license numbers).
   - Click **"Approve License & Activate Tele-Practice"**.
5. **Inspect the Immutable HIPAA & DPDP Audit Trail**:
   - Scroll to **System Audit Logs (Immutable Security Trail)**:
   - Review exact timestamped entries:
     - `USER_LOGIN_SUCCESS` (IP: `127.0.0.1`, Role: `SuperAdmin`)
     - `ASSESSMENT_SUBMITTED` (Code: `SAS_SV`, Deterministic Score: `42`)
     - `MINOR_CONSENT_RECORDED` (DPDP Act 2023 Guardian Verification Token)
     - `TELE_ROOM_ESTABLISHED` (Encrypted WebRTC Session)

---

## 9. Bonus Workflow: NGO Care Fund & Section 80G Tax Exemption

### Step-by-Step Demo Click Path
1. **Navigate to Care Fund**:
   - Click **"Care Fund (80G)"** in the top navigation menu.
2. **Sponsor a Child's Therapy Session**:
   - Select a donation tier: **₹500 (1 CBT Workbook)**, **₹1,500 (1 Psychologist Session)**, or **₹5,000 (Full 14-Day Rehabilitation Bundle)**.
   - Enter donor details (Name, PAN Number for Indian Income Tax exemption).
   - Click **"Donate & Sponsor Recovery"**.
3. **Generate Official 80G Tax Certificate**:
   - Review the instant receipt with Unique Registration Number (URN) compliant with Section 80G of the Income Tax Act.
   - Click **"Download 80G Certificate (PDF)"**.

---

## 10. Demo Cheat Sheet & Credentials Summary

| Role Name | Demo Email | Universal Password | Dedicated View / Screen | Key Action to Highlight |
| :--- | :--- | :--- | :--- | :--- |
| **Guest Visitor** | *(No login required)* | *None* | `Home (Landing)` | 5-slide hero carousel, free SAS-SV screening, 24/7 helpline modal |
| **Adult Patient** | `adult@example.com` | `Secret123!` | `Adult CBT (adult-hub)` | 2-min urge surfer, focus timer, daily screen quota check-in, CBT reflection |
| **Parent / Guardian** | `parent@example.com` | `Secret123!` | `Family Pacts (parent-portal)` | Co-signed family screen contracts, curfew rules, child pairing token |
| **Child / Teen** | `aarav@example.com` | `Secret123!` | `Family Pacts (parent-portal)` | Teen-friendly contract view, screen time extension request, NGO tree streak |
| **Psychologist** | `dr.sharma@phonedetox.org` | `Secret123!` | `Find Doctors (clinician-portal)` | Pre-session intake briefs, SOAP notes documentation, WebRTC video room |
| **Psychiatrist** | `dr.kapoor@phonedetox.org` | `Secret123!` | `Find Doctors (clinician-portal)` | Co-occurring mood triage (PHQ-9), electronic prescriptions (e-Rx) |
| **Super Admin** | `admin@phonedetox.org` | `Secret123!` | `Admin Governance (admin-portal)` | Crisis escalation queue, clinician credentialing, immutable HIPAA/DPDP audit logs |

---
*Created for clinical evaluations, stakeholder demonstrations, and system auditing.*
