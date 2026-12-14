# Clinical Safety, Risk Governance & Responsible AI Protocol
## Phone_De_Addiction_Platform – Clinical Boundaries & Patient Protection

---

### 1. Foundational Clinical Safety Principles
1. **Screening is Not Diagnosis**:
   - The platform’s assessments (SAS-SV, IAT, BSMAS, PHQ-9, GAD-7, etc.) are validated digital screening instruments, **not automated psychiatric diagnoses**.
   - All assessment reports must prominently display standard clinical disclaimers:
     > *"This screening report provides an objective measure of behavioral and psychological patterns. It does not constitute a formal medical or psychiatric diagnosis. A definitive clinical evaluation requires consultation with a qualified psychologist or psychiatrist."*
2. **Never Automate Medication or Treatment Decisions**:
   - Algorithms never prescribe medication, alter dosage, or discharge patients from clinical care.
   - E-prescriptions are exclusively available to board-certified psychiatrists possessing valid medical council registration, subject to digital signature and audit logging.
3. **Human-in-the-Loop Oversight for High-Risk Cases**:
   - Automated scoring routes severe or critical cases directly into a prioritized clinical triage queue for licensed clinical supervisor review.

---

### 2. Critical Safety Escalation: Self-Harm & Crisis Protocol (PHQ-9 Item 9)

```mermaid
stateDiagram-v2
    [*] --> Assessment_Submission
    Assessment_Submission --> Evaluate_PHQ9_Item9
    
    state Evaluate_PHQ9_Item9 {
        Score_0: PHQ-09 == 0 (No self-harm thoughts)
        Score_Positive: PHQ-09 > 0 (Endorsement of self-harm / suicidal thoughts)
    }
    
    Score_0 --> Standard_Diagnostic_Report
    
    Score_Positive --> Trigger_Critical_Safety_Gate: Immediate Interceptor
    state Trigger_Critical_Safety_Gate {
        Immediate_Crisis_Modal: Display 24/7 Crisis Helpline & Emergency Resources
        Clinical_Escalation_Record: Create urgent ClinicalEscalation in DB
        Supervisor_Alert: Real-time notification to Clinical Supervisor
        Warm_Handoff: Direct CTA for immediate tele-psychologist connection
    }
    Trigger_Critical_Safety_Gate --> Clinical_Supervisor_Resolution
    Clinical_Supervisor_Resolution --> [*]
```

#### Protocol Requirements:
1. **Instant UI Interception**:
   - If PHQ-09 is scored $\ge 1$ (`Several days`, `More than half the days`, or `Nearly every day`), the frontend interface immediately displays a prominent, non-dismissible **Crisis Support Banner & Modal**.
   - Helplines displayed are localized (e.g., Tele-MANAS `14416` and Vandrevala Foundation in India; `988` in the US/Canada; iCall).
2. **Truth in Emergency Services**:
   - The system **never falsely claims** that local emergency services (police, ambulance) have been dispatched unless an actual, integrated tele-dispatch API has explicitly confirmed the request.
3. **Clinical Escalation Queue**:
   - A `ClinicalEscalations` record is immediately written to the database with status `HighPriorityPending`.
   - The on-duty Clinical Supervisor receives a real-time notification to perform emergency triage and telephone outreach if consent was granted.

---

### 3. Clinical Policies on Specific Diagnostic Instruments

#### 3.1 SAS-SV Gender Cutoff Interpretation Policy
- **Background**: Kwon et al. established SAS-SV cutoff scores of $\ge 31$ for males and $\ge 33$ for females to indicate high risk of smartphone addiction.
- **Safety Policy**:
  - The system **never infers or assumes** a user's gender based on name, avatar, or device heuristics.
  - Users may self-declare gender during intake.
  - If a user chooses not to disclose gender, or identifies as non-binary/gender-diverse, the system applies the **clinically conservative lower cutoff ($\ge 31$)** to ensure high-risk patterns are not overlooked.
  - All scoring thresholds are stored as configurable database parameters, allowing clinical supervisors to adjust cutoffs based on regional clinical guidance.

#### 3.2 Incomplete / Sample Questionnaires Policy
Several source documents contain sample items rather than exhaustive validated batteries:
- **Young’s IAT-20**: Spec document lists items 1–10 (sample).
- **Parental Observation Survey**: Spec document lists items 1–6 (sample of 12).
- **Nomophobia Questionnaire (NMP-Q)**: Spec document lists items 1–6 (sample of 20).
- **Sleep Screener (PSQI Screen Variant)**: Spec document lists items 1–6 (of 8).
- **Cognitive Distraction Screener (ASRS-v1.1 Mod)**: Spec document lists 6 items.

**Mandatory Engineering & Clinical Governance Rule**:
- **Never fabricate or synthesize missing questions**.
- Assessments with missing validated items are flagged with `ApprovalStatus: PendingClinicalApproval`.
- They remain locked or in `ClinicianPilotMode` in production until the clinical review board uploads the full validated questionnaire items and verifies scoring weights.

#### 3.3 Adapted Instruments Disclaimer
- The **Screen-Related PSQI Variant** and **ASRS-v1.1 Digital Distraction Mod** are explicitly labeled as **Adapted Behavioral Screening Tools**, ensuring users and clinicians understand they are tailored screening aids rather than standalone diagnostic criteria.

---

### 4. SOAP Notes & Medical Record Integrity
1. **Immutability of Signed Clinical Notes**:
   - Clinicians may draft and revise SOAP notes during or immediately following a session.
   - Once the clinician clicks **Sign & Lock**, the note is cryptographically signed, timestamped, and permanently rendered read-only.
   - Any subsequent clarification or clinical update must be recorded as an **Addendum**, preserving the original note intact with full legal audit trail.
2. **Access Control**:
   - Parents of minors can view general behavioral recommendations and family screen-time goals, but raw psychiatric psychotherapy notes are protected by clinician-patient confidentiality as required by clinical licensing boards.

---

### 5. Responsible AI Boundaries
If generative or predictive AI features are utilized within the platform:
1. **Strictly Assistive**: AI is limited to administrative assistance (e.g., summarizing self-reported screen hours, proposing initial CBT reading exercises).
2. **Zero Clinical Autonomous Agency**: AI models are forbidden from formulating clinical assessments, diagnosing conditions, or generating prescriptions.
3. **Data Anonymization**: No protected health identifiers (PHI), names, or raw session notes are transmitted to third-party AI APIs without customer authorization and HIPAA Business Associate Agreements (BAAs).
4. **Transparent Labeling**: Any AI-generated summary or educational recommendation must be clearly badged: *"AI-Assisted Educational Summary – Reviewed by Clinical Team"*.
