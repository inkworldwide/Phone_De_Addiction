import {
  AssessmentResult,
  ClinicalConsultationRecord,
  ConsultationWorkflowStatus,
  LabResultFlag,
  MedicalInvoice,
  MedicalLabParameter,
  MedicalLabTest,
  MedicalPrescription,
  PrescribedLabTestItem,
  PrescribedLabTestParameterResult,
  PrescribedScreeningItem,
  PrescribedScreeningRating,
  PrescribedTherapyItem,
  UserSession
} from '../types';

const STORAGE_KEY = 'phonedetox_clinical_consultations_v1';
const CHANGE_EVENT = 'phonedetox-clinical-workflow-changed';

const SEEDED_CONSULTATIONS: ClinicalConsultationRecord[] = [
  {
    id: 'cons-aditya-881',
    consultationId: 'CONS-2026-881',
    appointmentId: 'APPT-2026-881',
    patientUserId: 'seed-adult-aditya',
    patientName: 'Aditya Verma',
    patientId: 'PAT-48201',
    patientEmail: 'adult@example.com',
    patientPhone: '+91 98765 43210',
    patientAge: 24,
    patientGender: 'Male',
    cohort: 'Adult',
    chiefComplaint:
      'Compulsive night screen latency, checking social feeds until 3:00 AM, morning brain fog, unable to focus at workplace.',
    intakeDate: '12 Nov 2026',
    appointmentTime: 'Today, 06:00 PM IST',
    consultationMode: 'Video Telehealth',
    doctorName: 'Dr. Ananya Sharma',
    doctorSpecialty: 'Clinical Psychologist & Tele-Psychiatry',
    doctorLicense: 'RCI-ND-2024-884',
    feePaid: 1500,
    paymentMethod: 'UPI',
    paymentStatus: 'PAID',
    invoiceNumber: 'INV-2026-4821',
    transactionReference: 'UPI-2026-88142',
    paidAt: '2026-11-28T10:30:00Z',
    workflowStatus: 'Medicine Prescribed',
    triageStatus: 'Severe Clinical Risk',
    prescribedScreenings: [
      {
        id: 'scr-aditya-sassv',
        consultationId: 'CONS-2026-881',
        assessmentCode: 'SAS_SV',
        assessmentTitle: 'Smartphone Addiction Scale (SAS-SV)',
        prescribedByDoctorName: 'Dr. Ananya Sharma',
        prescribedByDoctorSpecialty: 'Clinical Psychologist & Tele-Psychiatry',
        prescribedAt: '2026-11-28T10:45:00Z',
        clinicalNotes: 'Baseline smartphone dependency and nocturnal withdrawal index.',
        status: 'Completed',
        completedAt: '2026-11-28T11:10:00Z',
        totalScore: 50,
        maxScore: 60,
        severityGrade: 'Severe',
        severityLabel: 'Severe Risk (83% Severity)',
        clinicalInterpretation:
          'Patient exhibits acute impulse control dysregulation with night unlocks every 12 mins and severe blue-light circadian phase delay.',
        recommendedAction:
          'Prescribe sleep phase reset protocol (Melatonin 3mg), CBT bedtime urge surfing, and 10 PM living-room phone dock curfew.',
        ratings: [
          { questionCode: 'SAS-01', selectedValue: 5, scaleMax: 6 },
          { questionCode: 'SAS-02', selectedValue: 5, scaleMax: 6 },
          { questionCode: 'SAS-03', selectedValue: 4, scaleMax: 6 },
          { questionCode: 'SAS-04', selectedValue: 6, scaleMax: 6 },
          { questionCode: 'SAS-05', selectedValue: 6, scaleMax: 6 },
          { questionCode: 'SAS-06', selectedValue: 5, scaleMax: 6 },
          { questionCode: 'SAS-07', selectedValue: 5, scaleMax: 6 },
          { questionCode: 'SAS-08', selectedValue: 5, scaleMax: 6 },
          { questionCode: 'SAS-09', selectedValue: 6, scaleMax: 6 },
          { questionCode: 'SAS-10', selectedValue: 4, scaleMax: 6 }
        ]
      }
    ],
    prescribedLabTests: [
      {
        id: 'lab-aditya-vitd',
        consultationId: 'CONS-2026-881',
        labTestId: '33333333-3333-3333-3333-333333333302',
        testCode: 'LAB-VITD-02',
        testName: '25-OH Vitamin D & Vitamin B12 Panel',
        department: 'Biochemistry',
        sampleType: 'Serum (Fasting Preferred)',
        turnaroundTime: 'Same Day (8 Hours)',
        priceInr: 1200,
        doctorSharePercent: 15,
        clinicLabSharePercent: 55,
        hospitalSharePercent: 20,
        platformFeePercent: 10,
        orderedByDoctorName: 'Dr. Ananya Sharma',
        orderedByDoctorSpecialty: 'Clinical Psychologist & Tele-Psychiatry',
        orderedAt: '2026-11-28T10:50:00Z',
        clinicalNotes: 'Rule out nutritional deficiency contributing to morning cognitive fog & sleep fatigue.',
        status: 'Completed',
        completedAt: '2026-11-28T16:15:00Z',
        labReportNumber: 'LAB-RPT-2026-8811',
        overallSummaryFlag: 'Abnormal / Review Required',
        pathologistImpression: 'Vitamin D insufficient (18.4 ng/mL, low vs 30-100 ng/mL range); Vitamin B12 within normal reference interval.',
        results: [
          {
            parameterId: 'p-vitd',
            parameterCode: 'VITD',
            parameterName: '25-Hydroxy Vitamin D',
            resultType: 'NumericRange',
            unit: 'ng/mL',
            normalMin: 30,
            normalMax: 100,
            criticalLow: 10,
            observedValue: 18.4,
            flag: 'Low'
          },
          {
            parameterId: 'p-b12',
            parameterCode: 'B12',
            parameterName: 'Serum Vitamin B12',
            resultType: 'NumericRange',
            unit: 'pg/mL',
            normalMin: 211,
            normalMax: 911,
            criticalLow: 120,
            observedValue: 412,
            flag: 'Normal'
          }
        ]
      },
      {
        id: 'lab-aditya-utox',
        consultationId: 'CONS-2026-881',
        labTestId: '33333333-3333-3333-3333-333333333306',
        testCode: 'LAB-UTOX-06',
        testName: 'Urine Toxicology & Nicotine Co-Dependency Screen',
        department: 'Toxicology',
        sampleType: 'Spot Urine Sample',
        turnaroundTime: '2 Hours (Rapid CLIA)',
        priceInr: 950,
        doctorSharePercent: 15,
        clinicLabSharePercent: 55,
        hospitalSharePercent: 20,
        platformFeePercent: 10,
        orderedByDoctorName: 'Dr. Ananya Sharma',
        orderedByDoctorSpecialty: 'Clinical Psychologist & Tele-Psychiatry',
        orderedAt: '2026-11-28T10:50:00Z',
        clinicalNotes: 'Baseline substance exclusion screen.',
        status: 'Completed',
        completedAt: '2026-11-28T13:10:00Z',
        labReportNumber: 'LAB-RPT-2026-8812',
        overallSummaryFlag: 'Normal / Negative',
        pathologistImpression: 'All screened nicotine, stimulant, cannabinoid, and benzodiazepine analytes are Negative.',
        results: [
          { parameterId: 'p-cot', parameterCode: 'COT', parameterName: 'Nicotine / Cotinine Screen', resultType: 'Qualitative', unit: 'Qualitative', expectedNegativeValue: 'Negative', observedText: 'Negative', flag: 'Negative' },
          { parameterId: 'p-amp', parameterCode: 'AMP', parameterName: 'Amphetamines / Stimulants', resultType: 'Qualitative', unit: 'Qualitative', expectedNegativeValue: 'Negative', observedText: 'Negative', flag: 'Negative' },
          { parameterId: 'p-thc', parameterCode: 'THC', parameterName: 'Cannabinoids (THC)', resultType: 'Qualitative', unit: 'Qualitative', expectedNegativeValue: 'Negative', observedText: 'Negative', flag: 'Negative' },
          { parameterId: 'p-bzo', parameterCode: 'BZO', parameterName: 'Benzodiazepines', resultType: 'Qualitative', unit: 'Qualitative', expectedNegativeValue: 'Negative', observedText: 'Negative', flag: 'Negative' }
        ]
      }
    ],
    soapNote: {
      subjective:
        'Patient reports waking up at 2 AM to check social video feeds. Reports severe restlessness and palpitations when phone is placed in another room.',
      objective:
        'Screen telemetry logs 8.4 hrs/day. SAS-SV score 50/60 (Severe Clinical Risk). Bedtime screen unlocks: 42 events between 11 PM and 3 AM.',
      assessment:
        'ICD-10 F63.89 Compulsive Smartphone Dependency & G47.20 Delayed Sleep Phase Syndrome secondary to nocturnal blue-light exposure.',
      plan:
        '1. Prescribe Melatonin 3mg at 09:15 PM + L-Theanine 200mg.\n2. Enforce physical living-room phone dock at 10 PM.\n3. Complete CBT Urge Surfing Module 2.\n4. Follow-up video consultation in 14 days.',
      isSigned: false
    },
    prescription: {
      id: 'rx-aditya',
      rxNumber: 'RX-2026-8841',
      date: '28 Nov 2026',
      appointmentId: 'CONS-2026-881',
      patientName: 'Aditya Verma',
      patientId: 'PAT-48201',
      patientAge: 24,
      patientGender: 'Male',
      doctorName: 'Dr. Ananya Sharma',
      doctorSpecialty: 'Clinical Psychologist & Tele-Psychiatry',
      doctorLicense: 'RCI-ND-2024-884',
      doctorHospitalClinic: 'PhoneDeAddict Digital Behavioral Health Hospital',
      hospitalAddress: '#76/C, Indiranagar Wellness Block, Bengaluru - 560038',
      hospitalPhone: '(011) 14416 / +91 98765 01000',
      chiefComplaints: 'Compulsive 8.4h daily scrolling, nocturnal bedtime procrastination (11 PM - 3 AM), and morning concentration fatigue.',
      clinicalDiagnosis: 'ICD-10 F63.89 Compulsive Smartphone Dependency; G47.20 Circadian Sleep Phase Delay',
      medications: [
        {
          name: 'Melatonin 3mg (Delayed Release)',
          medType: 'Tablets',
          morningDose: '0',
          afternoonDose: '0',
          eveningDose: '0',
          nightDose: '1',
          foodTiming: 'After food',
          totalQty: '21',
          dosage: '1 Tablet',
          frequency: 'Once daily at night',
          timing: 'Take 45 mins before scheduled phone curfew (09:15 PM)',
          duration: '21 Days',
          instructions: 'Zero screen exposure after ingestion.'
        },
        {
          name: 'L-Theanine 200mg + Glycine 500mg',
          medType: 'Capsule',
          morningDose: '1',
          afternoonDose: '0',
          eveningDose: '0',
          nightDose: '1',
          foodTiming: 'Before food',
          totalQty: '60',
          dosage: '1 Capsule',
          frequency: 'Morning & Night',
          timing: 'With warm water',
          duration: '30 Days',
          instructions: 'Blunts dopamine-withdrawal restlessness and screen cravings.'
        }
      ],
      digitalTherapeutics: [
        {
          intervention: 'Hardware Screen Curfew & Charging Station',
          schedule: '10:00 PM to 07:00 AM daily',
          instructions: 'Phone physically stationed in living room dock. Bedrooms are strictly 100% screen-free.'
        },
        {
          intervention: '2-Minute Urge Surfing Meditation Drill',
          schedule: 'PRN (As needed when craving arises)',
          instructions: 'Practice 120 seconds of diaphragmatic box breathing before unlocking smartphone.'
        }
      ],
      generalAdvice: [
        'Enable Monochromatic (Grayscale) color mode on smartphone settings to neutralize high-contrast dopamine loops.',
        'Disable algorithmic notifications across social, shopping, and short-video applications.',
        'Log daily screen quota inside PhoneDeAddict adult recovery workbook.'
      ],
      nextFollowUp: '14 Days from date of consultation',
      digitalSignature: 'SIG_RCI-ND-2024-884_CONS-2026-881',
      signedAt: '2026-11-28T11:30:00Z'
    }
  },
  {
    id: 'cons-aarav-879',
    consultationId: 'CONS-2026-879',
    appointmentId: 'APPT-2026-879',
    patientUserId: 'seed-parent-sunita',
    patientName: 'Sunita Mehra (Aarav, 14)',
    patientId: 'PAT-48199',
    patientEmail: 'parent@example.com',
    patientPhone: '+91 98112 34567',
    patientAge: 14,
    patientGender: 'Male Minor',
    cohort: 'Child',
    guardianName: 'Sunita Mehra (Mother)',
    chiefComplaint:
      'Parent reports teenager has extreme tantrums when phone is taken, 6.5 hours of gaming/short videos, school assignments unfinished.',
    intakeDate: '15 Nov 2026',
    appointmentTime: 'Today, 04:30 PM IST',
    consultationMode: 'Video Telehealth',
    doctorName: 'Dr. Rajesh Kapoor',
    doctorSpecialty: 'Child & Adolescent Psychiatrist',
    doctorLicense: 'MCI-DL-2018-9921',
    feePaid: 2000,
    paymentMethod: 'Card',
    paymentStatus: 'PAID',
    invoiceNumber: 'INV-2026-4820',
    transactionReference: 'CARD-2026-87910',
    paidAt: '2026-11-28T09:15:00Z',
    workflowStatus: 'Screenings Completed',
    triageStatus: 'Severe Clinical Risk',
    prescribedScreenings: [
      {
        id: 'scr-aarav-sassv',
        consultationId: 'CONS-2026-879',
        assessmentCode: 'SAS_SV',
        assessmentTitle: 'Smartphone Addiction Scale (SAS-SV)',
        prescribedByDoctorName: 'Dr. Rajesh Kapoor',
        prescribedByDoctorSpecialty: 'Child & Adolescent Psychiatrist',
        prescribedAt: '2026-11-28T09:30:00Z',
        clinicalNotes: 'Adolescent screen dependence and parent-child conflict evaluation.',
        status: 'Completed',
        completedAt: '2026-11-28T10:05:00Z',
        totalScore: 48,
        maxScore: 60,
        severityGrade: 'Severe',
        severityLabel: 'High Risk (80% Severity)',
        clinicalInterpretation:
          'Adolescent exhibits marked gaming escapism, oppositional defiance during device confiscation, and severe sleep deprivation.',
        recommendedAction:
          'Parent-teen structured digital contract, bedtime device escrow, and replacement with physical sports activity.',
        ratings: [
          { questionCode: 'SAS-01', selectedValue: 5, scaleMax: 6 },
          { questionCode: 'SAS-02', selectedValue: 6, scaleMax: 6 },
          { questionCode: 'SAS-03', selectedValue: 4, scaleMax: 6 },
          { questionCode: 'SAS-04', selectedValue: 6, scaleMax: 6 },
          { questionCode: 'SAS-05', selectedValue: 5, scaleMax: 6 },
          { questionCode: 'SAS-06', selectedValue: 5, scaleMax: 6 },
          { questionCode: 'SAS-07', selectedValue: 4, scaleMax: 6 },
          { questionCode: 'SAS-08', selectedValue: 4, scaleMax: 6 },
          { questionCode: 'SAS-09', selectedValue: 5, scaleMax: 6 },
          { questionCode: 'SAS-10', selectedValue: 5, scaleMax: 6 }
        ]
      }
    ],
    soapNote: {
      subjective:
        'Mother reports Aarav locks room to play multiplayer games until 2 AM. When Wi-Fi turned off, becomes argumentative and refuses breakfast.',
      objective:
        'Adolescent SAS-SV score 48/60. Gaming telemetry shows 40 hours weekly on mobile gaming. BMI borderline low due to skipped meals.',
      assessment:
        'ICD-10 F63.89 Adolescent Screen Impulse Disorder & Z62.820 Parent-child conflict over digital media usage.',
      plan:
        '1. Establish Parent-Teen Digital Pacts contract (1.5 hours max leisure screen time conditional on homework completion).\n2. Magnesium L-Threonate for evening neuro-calming.\n3. Review in 10 days.',
      isSigned: false
    },
    prescription: {
      id: 'rx-aarav',
      rxNumber: 'RX-2026-8790',
      date: '28 Nov 2026',
      appointmentId: 'CONS-2026-879',
      patientName: 'Aarav Mehra (Minor, 14)',
      patientId: 'PAT-48199',
      patientAge: 14,
      patientGender: 'Male',
      doctorName: 'Dr. Rajesh Kapoor',
      doctorSpecialty: 'Child & Adolescent Psychiatrist',
      doctorLicense: 'MCI-DL-2018-9921',
      doctorHospitalClinic: 'PhoneDeAddict Adolescent Behavioral Hospital & Care Unit',
      chiefComplaints: '4+ hours/day competitive mobile gaming with midnight sleep disruption and parental screen boundary friction.',
      clinicalDiagnosis: 'ICD-10 F63.89 Adolescent Screen Impulse Disorder; Z62.820 Parent-Child Media Conflict',
      medications: [
        {
          name: 'Magnesium L-Threonate 144mg',
          medType: 'Capsule',
          morningDose: '0',
          afternoonDose: '0',
          eveningDose: '0',
          nightDose: '1',
          foodTiming: 'After food',
          totalQty: '30',
          dosage: '1 Capsule',
          frequency: 'Once daily at bedtime',
          timing: 'After dinner (08:30 PM)',
          duration: '30 Days',
          instructions: 'Non-habit-forming neurological support. Improves deep sleep continuity.'
        }
      ],
      digitalTherapeutics: [
        {
          intervention: 'Dyadic Family Media Escrow',
          schedule: '09:00 PM to 07:00 AM daily',
          instructions: 'All family phones handed over to mother in living room charging station.'
        }
      ],
      generalAdvice: [
        'Enforce 100% phone-free family dinner table every evening.',
        'Engage minor in minimum 45 minutes of outdoor physical sports daily.'
      ],
      nextFollowUp: '10 Days with parent attendance',
      digitalSignature: 'SIG_MCI-DL-2018-9921_CONS-2026-879',
      signedAt: '2026-11-28T10:15:00Z'
    }
  },
  {
    id: 'cons-vikram-865',
    consultationId: 'CONS-2026-865',
    appointmentId: 'APPT-2026-865',
    patientName: 'Vikram Malhotra',
    patientId: 'PAT-47920',
    patientEmail: 'vikram.m@example.com',
    patientPhone: '+91 99887 76655',
    patientAge: 31,
    patientGender: 'Male',
    cohort: 'Adult',
    chiefComplaint:
      'Completed 4-week intensive digital detox therapy. Initial screen time of 7.8 hrs/day now down to 2.1 hrs/day. Requests official clinical discharge summary.',
    intakeDate: '28 Oct 2026',
    appointmentTime: '26 Nov 2026, 03:00 PM IST',
    consultationMode: 'In-Clinic Physical',
    doctorName: 'Dr. Priya Sharma',
    doctorSpecialty: 'Behavioral Addiction Coach',
    doctorLicense: 'BAC-IN-2022-771',
    feePaid: 1500,
    paymentMethod: 'Cash',
    paymentStatus: 'PAID',
    invoiceNumber: 'INV-2026-4792',
    transactionReference: 'CSH-2026-86501',
    paidAt: '2026-11-26T09:30:00Z',
    workflowStatus: 'Discharged',
    triageStatus: 'Discharged',
    prescribedScreenings: [
      {
        id: 'scr-vikram-sassv',
        consultationId: 'CONS-2026-865',
        assessmentCode: 'SAS_SV',
        assessmentTitle: 'Smartphone Addiction Scale (SAS-SV)',
        prescribedByDoctorName: 'Dr. Priya Sharma',
        prescribedByDoctorSpecialty: 'Behavioral Addiction Coach',
        prescribedAt: '2026-11-26T09:40:00Z',
        status: 'Completed',
        completedAt: '2026-11-26T10:00:00Z',
        totalScore: 21,
        maxScore: 60,
        severityGrade: 'Mild',
        severityLabel: 'Sub-Clinical / Controlled (35% Severity)',
        clinicalInterpretation:
          'Patient has successfully stabilized impulse control. Screen reduction of 73% maintained for 21 consecutive days. Sleep latency normalized to 15 mins.',
        recommendedAction: 'Discharge from active therapy. Transition to self-directed maintenance protocol.',
        ratings: [
          { questionCode: 'SAS-01', selectedValue: 2, scaleMax: 6 },
          { questionCode: 'SAS-02', selectedValue: 2, scaleMax: 6 },
          { questionCode: 'SAS-03', selectedValue: 1, scaleMax: 6 },
          { questionCode: 'SAS-04', selectedValue: 2, scaleMax: 6 },
          { questionCode: 'SAS-05', selectedValue: 2, scaleMax: 6 },
          { questionCode: 'SAS-06', selectedValue: 3, scaleMax: 6 },
          { questionCode: 'SAS-07', selectedValue: 2, scaleMax: 6 },
          { questionCode: 'SAS-08', selectedValue: 2, scaleMax: 6 },
          { questionCode: 'SAS-09', selectedValue: 3, scaleMax: 6 },
          { questionCode: 'SAS-10', selectedValue: 2, scaleMax: 6 }
        ]
      }
    ],
    soapNote: {
      subjective:
        'Patient reports feeling rested, morning energy restored, reading physical books in bed, zero urge to check notifications during night.',
      objective:
        'Telemetry confirms average screen time: 2.1 hrs/day (-73% reduction). SAS-SV discharge score: 21/60 (Sub-clinical threshold).',
      assessment: 'Full clinical remission of compulsive smartphone dependency. Circadian sleep rhythm successfully restructured.',
      plan: '1. Issue Official Clinical Discharge Summary.\n2. Taper off Melatonin over next 14 days.\n3. Monthly self-administered SAS-SV screening.',
      isSigned: true
    },
    prescription: {
      id: 'rx-vikram',
      rxNumber: 'RX-2026-4792',
      date: '26 Nov 2026',
      appointmentId: 'CONS-2026-865',
      patientName: 'Vikram Malhotra',
      patientId: 'PAT-47920',
      patientAge: 31,
      patientGender: 'Male',
      doctorName: 'Dr. Priya Sharma',
      doctorSpecialty: 'Behavioral Addiction Coach',
      doctorLicense: 'BAC-IN-2022-771',
      doctorHospitalClinic: 'PhoneDeAddict Digital Behavioral Health Hospital',
      chiefComplaints: 'Follow-up maintenance tapering after successful smartphone habit remission.',
      clinicalDiagnosis: 'ICD-10 F63.89 Screen Impulse Control Remission (Full Recovery)',
      medications: [
        {
          name: 'Melatonin 3mg (Tapering Schedule)',
          medType: 'Tablets',
          morningDose: '0',
          afternoonDose: '0',
          eveningDose: '0',
          nightDose: '0.5',
          foodTiming: 'After food',
          totalQty: '5',
          dosage: '0.5 Tablet (1.5mg)',
          frequency: 'Alternate nights for 10 days',
          timing: '09:30 PM',
          duration: '10 Days',
          instructions: 'Gradual tapering off as natural melatonin production is re-established.'
        }
      ],
      digitalTherapeutics: [
        {
          intervention: 'Offline Forest Gamification Maintenance',
          schedule: 'Daily logging',
          instructions: 'Maintain 120-minute daily screen quota to nourish virtual forest.'
        }
      ],
      generalAdvice: ['Continue docking phone in living room charging cradle permanently.'],
      nextFollowUp: 'As needed or 60-day maintenance check-in',
      digitalSignature: 'SIG_BAC-IN-2022-771_DISCHARGE',
      signedAt: '2026-11-26T15:30:00Z'
    }
  }
];

function notifyChange() {
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
}

export function subscribeWorkflowStore(callback: () => void): () => void {
  const handler = () => callback();
  window.addEventListener(CHANGE_EVENT, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(CHANGE_EVENT, handler);
    window.removeEventListener('storage', handler);
  };
}

export function getAllConsultations(): ClinicalConsultationRecord[] {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SEEDED_CONSULTATIONS));
    return SEEDED_CONSULTATIONS;
  }
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return SEEDED_CONSULTATIONS;
    return parsed.map((rec: ClinicalConsultationRecord) => {
      if (rec.id === 'cons-aditya-881' && (!rec.prescribedLabTests || rec.prescribedLabTests.length === 0)) {
        return { ...rec, prescribedLabTests: SEEDED_CONSULTATIONS[0].prescribedLabTests };
      }
      return rec;
    });
  } catch {
    return SEEDED_CONSULTATIONS;
  }
}

export function saveAllConsultations(records: ClinicalConsultationRecord[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  notifyChange();
}

export function getPatientConsultations(session: UserSession | null): ClinicalConsultationRecord[] {
  if (!session) return [];
  const all = getAllConsultations();
  const emailLower = session.email?.toLowerCase();
  const nameLower = session.displayName?.toLowerCase();

  return all.filter(
    (c) =>
      (c.patientUserId && c.patientUserId === session.userId) ||
      (emailLower && c.patientEmail?.toLowerCase() === emailLower) ||
      (nameLower && c.patientName?.toLowerCase() === nameLower)
  );
}

export function normalizeDoctorName(name?: string): string {
  return (name || '')
    .toLowerCase()
    .replace(/\bdr\.?\s+/g, '')
    .replace(/,\s*(md|m\.d\.|mbbs|phd|ph\.d\.|mphil|dnb|ms|m\.s\.|rci)\b.*$/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function doesConsultationBelongToDoctor(
  rec: { doctorId?: string; doctorUserId?: string; doctorName?: string },
  session: UserSession | null,
  ownPractitionerId?: string
): boolean {
  if (!session) return false;
  const isAdmin = session.roles?.some(
    (r) => r.toLowerCase() === 'superadmin' || r.toLowerCase() === 'superadministrator'
  );
  if (isAdmin) {
    return true;
  }

  if (rec.doctorUserId && session.userId && rec.doctorUserId === session.userId) {
    return true;
  }
  if (rec.doctorId && ownPractitionerId && rec.doctorId === ownPractitionerId) {
    return true;
  }

  if (rec.doctorUserId && session.userId && rec.doctorUserId !== session.userId) {
    return false;
  }
  if (rec.doctorId && ownPractitionerId && rec.doctorId !== ownPractitionerId) {
    return false;
  }

  const recDocNorm = normalizeDoctorName(rec.doctorName);
  const sessionDocNorm = normalizeDoctorName(session.displayName);
  return Boolean(recDocNorm && sessionDocNorm && recDocNorm === sessionDocNorm);
}

export function getClinicianConsultations(
  session: UserSession | null,
  ownPractitionerId?: string
): ClinicalConsultationRecord[] {
  if (!session) return [];
  const isAdmin = session.roles?.some(
    (r) => r.toLowerCase() === 'superadmin' || r.toLowerCase() === 'superadministrator'
  );
  const all = getAllConsultations();
  if (isAdmin) {
    return all;
  }
  return all.filter((c) => doesConsultationBelongToDoctor(c, session, ownPractitionerId));
}

export function createPaidConsultation(params: {
  session: UserSession | null;
  invoice: MedicalInvoice;
  doctorId?: string;
  doctorUserId?: string;
  selectedSlot?: string;
  appointmentDate?: string;
  appointmentSlotLabel?: string;
  consultationMode?: 'Video Telehealth' | 'In-Clinic Physical';
  chiefComplaint?: string;
}): ClinicalConsultationRecord {
  const all = getAllConsultations();
  const shortNum = Math.floor(1000 + Math.random() * 9000);
  const consultationId = `CONS-2026-${shortNum}`;
  const patientName = params.invoice.patientName || params.session?.displayName || 'Registered Patient';
  const patientEmail = params.invoice.patientEmail || params.session?.email || 'patient@phonedetox.org';
  const cohortRaw = params.session?.cohort;
  const cohort: 'Adult' | 'Child' | 'Teen' | 'Parent' =
    cohortRaw === 'Parent' || cohortRaw === 'Child' || cohortRaw === 'Teen' ? cohortRaw : 'Adult';

  const newRecord: ClinicalConsultationRecord = {
    id: `cons-${Date.now()}`,
    consultationId,
    appointmentId: params.invoice.appointmentId || `APPT-2026-${shortNum}`,
    patientUserId: params.session?.userId,
    patientName,
    patientId: params.invoice.patientId || (params.session?.userId ? `PAT-${params.session.userId.slice(0, 5).toUpperCase()}` : `PAT-${shortNum}`),
    patientEmail,
    patientPhone: params.invoice.patientPhone || '+91 98765 43210',
    patientAge: cohort === 'Child' ? 12 : cohort === 'Teen' ? 16 : 26,
    patientGender: 'Other',
    cohort,
    chiefComplaint:
      params.chiefComplaint ||
      `Registered & paid consultation with ${params.invoice.doctorName}. Awaiting prescribed screening evaluations before medication/CBT plan.`,
    intakeDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    appointmentTime: params.selectedSlot || 'Today, Next Available Slot',
    appointmentDate: params.appointmentDate,
    appointmentSlotLabel: params.appointmentSlotLabel,
    consultationMode: params.consultationMode || 'Video Telehealth',
    doctorId: params.doctorId || params.invoice.doctorId,
    doctorUserId: params.doctorUserId || params.invoice.doctorUserId,
    doctorName: params.invoice.doctorName,
    doctorSpecialty: params.invoice.doctorSpecialty,
    doctorLicense: params.invoice.doctorLicense || 'RCI-ND-2024-884',
    feePaid: params.invoice.totalAmount,
    paymentMethod: params.invoice.paymentMethod,
    paymentStatus: 'PAID',
    invoiceNumber: params.invoice.invoiceNumber,
    transactionReference: params.invoice.transactionReference,
    paidAt: new Date().toISOString(),
    invoice: params.invoice,
    workflowStatus: 'Registered & Paid',
    triageStatus: 'Awaiting Screener',
    prescribedScreenings: [],
    soapNote: {
      subjective: `Patient registered and completed payment (${params.invoice.paymentMethod}) for ${params.invoice.doctorName}.`,
      objective: 'Awaiting doctor-prescribed psychometric screening scores & item ratings.',
      assessment: 'Pending screening evaluation.',
      plan: '1. Doctor prescribes relevant screening tests.\n2. Patient completes prescribed screeners.\n3. Doctor reviews ratings & issues treatment/medication Rx.',
      isSigned: false
    }
  };

  saveAllConsultations([newRecord, ...all]);
  return newRecord;
}

export function prescribeScreeningsForConsultation(params: {
  consultationId: string;
  doctorName: string;
  doctorSpecialty: string;
  tests: Array<{ code: string; title: string }>;
  clinicalNotes?: string;
}): ClinicalConsultationRecord | null {
  const all = getAllConsultations();
  let updatedRecord: ClinicalConsultationRecord | null = null;

  const updatedList = all.map((rec) => {
    if (rec.id !== params.consultationId && rec.consultationId !== params.consultationId) return rec;

    const existingCodes = new Set(rec.prescribedScreenings.map((s) => s.assessmentCode));
    const newlyAdded: PrescribedScreeningItem[] = params.tests
      .filter((t) => !existingCodes.has(t.code))
      .map((t, idx) => ({
        id: `scr-${rec.consultationId}-${t.code}-${Date.now()}-${idx}`,
        consultationId: rec.consultationId,
        assessmentCode: t.code,
        assessmentTitle: t.title,
        prescribedByDoctorName: params.doctorName || rec.doctorName,
        prescribedByDoctorSpecialty: params.doctorSpecialty || rec.doctorSpecialty,
        prescribedAt: new Date().toISOString(),
        clinicalNotes: params.clinicalNotes?.trim() || undefined,
        status: 'Pending'
      }));

    if (newlyAdded.length === 0) {
      updatedRecord = rec;
      return rec;
    }

    const mergedScreenings = [...rec.prescribedScreenings, ...newlyAdded];
    const hasPending = mergedScreenings.some((s) => s.status === 'Pending');
    const nextStatus: ConsultationWorkflowStatus =
      rec.prescription && rec.prescription.medications?.length > 0 && !hasPending
        ? 'Medicine Prescribed'
        : hasPending
        ? 'Screeners Prescribed'
        : 'Screenings Completed';

    updatedRecord = {
      ...rec,
      prescribedScreenings: mergedScreenings,
      workflowStatus: nextStatus
    };
    return updatedRecord;
  });

  saveAllConsultations(updatedList);
  return updatedRecord;
}

export function removePrescribedScreening(consultationId: string, screeningId: string): ClinicalConsultationRecord | null {
  const all = getAllConsultations();
  let updatedRecord: ClinicalConsultationRecord | null = null;

  const updatedList = all.map((rec) => {
    if (rec.id !== consultationId && rec.consultationId !== consultationId) return rec;
    const filtered = rec.prescribedScreenings.filter((s) => s.id !== screeningId);
    const hasPending = filtered.some((s) => s.status === 'Pending');
    let nextStatus: ConsultationWorkflowStatus = rec.workflowStatus;
    if (filtered.length === 0) {
      nextStatus = rec.prescription ? 'Medicine Prescribed' : 'Registered & Paid';
    } else if (!hasPending) {
      nextStatus = rec.prescription ? 'Medicine Prescribed' : 'Screenings Completed';
    } else {
      nextStatus = 'Screeners Prescribed';
    }
    updatedRecord = {
      ...rec,
      prescribedScreenings: filtered,
      workflowStatus: nextStatus
    };
    return updatedRecord;
  });

  saveAllConsultations(updatedList);
  return updatedRecord;
}

export function recordPrescribedScreeningResult(params: {
  consultationId: string;
  screeningId: string;
  result: AssessmentResult;
  ratings: PrescribedScreeningRating[];
}): ClinicalConsultationRecord | null {
  const all = getAllConsultations();
  let updatedRecord: ClinicalConsultationRecord | null = null;

  const updatedList = all.map((rec) => {
    if (rec.id !== params.consultationId && rec.consultationId !== params.consultationId) return rec;

    const updatedScreenings = rec.prescribedScreenings.map((scr) => {
      if (scr.id !== params.screeningId) return scr;
      return {
        ...scr,
        status: 'Completed' as const,
        completedAt: new Date().toISOString(),
        totalScore: params.result.totalScore,
        maxScore: params.result.maxScore,
        severityGrade: params.result.severityGrade,
        severityLabel: params.result.severityLabel,
        clinicalInterpretation: params.result.clinicalInterpretation,
        recommendedAction: params.result.recommendedAction,
        subDomainScores: params.result.subDomainScores,
        ratings: params.ratings
      };
    });

    const allCompleted = updatedScreenings.length > 0 && updatedScreenings.every((s) => s.status === 'Completed');
    const grade = params.result.severityGrade || '';
    const nextTriage: ClinicalConsultationRecord['triageStatus'] =
      grade === 'Severe' || grade === 'Critical'
        ? 'Severe Clinical Risk'
        : grade === 'Moderate'
        ? 'Moderate Impairment'
        : 'Mild / Maintenance';

    const completedSummaryLines = updatedScreenings
      .filter((s) => s.status === 'Completed')
      .map((s) => `${s.assessmentCode}: ${s.totalScore}/${s.maxScore} (${s.severityLabel})`)
      .join(' | ');

    updatedRecord = {
      ...rec,
      prescribedScreenings: updatedScreenings,
      workflowStatus: rec.workflowStatus === 'Medicine Prescribed' || rec.workflowStatus === 'Discharged'
        ? rec.workflowStatus
        : allCompleted
        ? 'Screenings Completed'
        : 'Screeners Prescribed',
      triageStatus: nextTriage,
      soapNote: rec.soapNote.isSigned
        ? rec.soapNote
        : {
            ...rec.soapNote,
            objective: completedSummaryLines
              ? `Completed Doctor-Prescribed Screenings -> ${completedSummaryLines}`
              : rec.soapNote.objective
          }
    };
    return updatedRecord;
  });

  saveAllConsultations(updatedList);
  return updatedRecord;
}

export function saveConsultationPrescription(
  consultationId: string,
  prescription: MedicalPrescription
): ClinicalConsultationRecord | null {
  const all = getAllConsultations();
  let updatedRecord: ClinicalConsultationRecord | null = null;

  const updatedList = all.map((rec) => {
    if (rec.id !== consultationId && rec.consultationId !== consultationId) return rec;
    updatedRecord = {
      ...rec,
      prescription,
      workflowStatus: rec.workflowStatus === 'Discharged' ? 'Discharged' : 'Medicine Prescribed'
    };
    return updatedRecord;
  });

  saveAllConsultations(updatedList);
  return updatedRecord;
}

export function updateConsultationSoapNote(
  consultationId: string,
  soapNote: ClinicalConsultationRecord['soapNote']
): void {
  const all = getAllConsultations();
  const updatedList = all.map((rec) => {
    if (rec.id !== consultationId && rec.consultationId !== consultationId) return rec;
    return { ...rec, soapNote };
  });
  saveAllConsultations(updatedList);
}

export function getBookedSlotsForDoctorDate(
  doctorName: string,
  dateStr: string,
  excludeConsultationId?: string
): string[] {
  const normDoc = (doctorName || '').replace(/^Dr\.\s*/i, '').trim().toLowerCase();
  return getAllConsultations()
    .filter((c) => {
      if (excludeConsultationId && (c.id === excludeConsultationId || c.consultationId === excludeConsultationId)) {
        return false;
      }
      const cDoc = (c.doctorName || '').replace(/^Dr\.\s*/i, '').trim().toLowerCase();
      return cDoc === normDoc && c.appointmentDate === dateStr && !!c.appointmentSlotLabel;
    })
    .map((c) => (c.appointmentSlotLabel || '').trim());
}

export function rescheduleConsultation(params: {
  consultationId: string;
  newDate: string;
  newSlotLabel: string;
  newDisplayTime: string;
  rescheduledBy: string;
  reason?: string;
}): ClinicalConsultationRecord | null {
  const all = getAllConsultations();
  let updatedRecord: ClinicalConsultationRecord | null = null;

  const updatedList = all.map((rec) => {
    if (
      rec.id !== params.consultationId &&
      rec.consultationId !== params.consultationId &&
      rec.appointmentId !== params.consultationId
    ) {
      return rec;
    }

    updatedRecord = {
      ...rec,
      rescheduledFrom: rec.appointmentTime,
      appointmentDate: params.newDate,
      appointmentSlotLabel: params.newSlotLabel,
      appointmentTime: params.newDisplayTime,
      rescheduledBy: params.rescheduledBy,
      rescheduledAt: new Date().toISOString(),
      rescheduleReason: params.reason?.trim() || undefined
    };
    return updatedRecord;
  });

  saveAllConsultations(updatedList);
  return updatedRecord;
}

export function removeConsultationsByPatient(email?: string, userId?: string): void {
  const emailLower = (email || '').trim().toLowerCase();
  const uid = (userId || '').trim();
  const all = getAllConsultations();
  const filtered = all.filter((c) => {
    const matchEmail = emailLower && (c.patientEmail || '').trim().toLowerCase() === emailLower;
    const matchId = uid && c.patientUserId === uid;
    return !matchEmail && !matchId;
  });
  if (filtered.length !== all.length) {
    saveAllConsultations(filtered);
  }
}

export function updateConsultationsPatientInfo(params: {
  email?: string;
  userId?: string;
  patientName?: string;
  patientPhone?: string;
}): void {
  const emailLower = (params.email || '').trim().toLowerCase();
  const uid = (params.userId || '').trim();
  const all = getAllConsultations();
  let changed = false;
  const updated = all.map((c) => {
    const matchEmail = emailLower && (c.patientEmail || '').trim().toLowerCase() === emailLower;
    const matchId = uid && c.patientUserId === uid;
    if (!matchEmail && !matchId) return c;
    changed = true;
    return {
      ...c,
      patientName: params.patientName || c.patientName,
      patientPhone: params.patientPhone ?? c.patientPhone
    };
  });
  if (changed) saveAllConsultations(updated);
}

export function prescribeTherapiesForConsultation(params: {
  consultationId: string;
  doctorName: string;
  doctorSpecialty: string;
  therapies: Array<{
    id?: string;
    moduleCode: string;
    title: string;
    description?: string;
    contentMarkdown?: string;
    exercisesJson?: string;
  }>;
  clinicalNotes?: string;
}): ClinicalConsultationRecord | null {
  const all = getAllConsultations();
  let updatedRecord: ClinicalConsultationRecord | null = null;

  const updatedList = all.map((rec) => {
    if (rec.id !== params.consultationId && rec.consultationId !== params.consultationId) return rec;

    const existing = rec.prescribedTherapies || [];
    const existingCodes = new Set(existing.map((t) => t.moduleCode));
    const newlyAdded: PrescribedTherapyItem[] = params.therapies
      .filter((t) => !existingCodes.has(t.moduleCode))
      .map((t, idx) => ({
        id: `thp-${rec.consultationId}-${t.moduleCode}-${Date.now()}-${idx}`,
        consultationId: rec.consultationId,
        therapyId: t.id,
        moduleCode: t.moduleCode,
        title: t.title,
        description: t.description,
        contentMarkdown: t.contentMarkdown,
        exercisesJson: t.exercisesJson,
        prescribedByDoctorName: params.doctorName || rec.doctorName,
        prescribedByDoctorSpecialty: params.doctorSpecialty || rec.doctorSpecialty,
        prescribedAt: new Date().toISOString(),
        clinicalNotes: params.clinicalNotes?.trim() || undefined,
        status: 'Pending'
      }));

    if (newlyAdded.length === 0) {
      updatedRecord = rec;
      return rec;
    }

    updatedRecord = {
      ...rec,
      prescribedTherapies: [...existing, ...newlyAdded]
    };
    return updatedRecord;
  });

  saveAllConsultations(updatedList);
  return updatedRecord;
}

export function removePrescribedTherapy(
  consultationId: string,
  therapyItemId: string
): ClinicalConsultationRecord | null {
  const all = getAllConsultations();
  let updatedRecord: ClinicalConsultationRecord | null = null;

  const updatedList = all.map((rec) => {
    if (rec.id !== consultationId && rec.consultationId !== consultationId) return rec;
    const filtered = (rec.prescribedTherapies || []).filter((t) => t.id !== therapyItemId);
    updatedRecord = {
      ...rec,
      prescribedTherapies: filtered
    };
    return updatedRecord;
  });

  saveAllConsultations(updatedList);
  return updatedRecord;
}

export function recordPrescribedTherapyCompletion(params: {
  consultationId: string;
  therapyItemId: string;
  reflectionText: string;
  patientMoodBefore?: number;
  patientMoodAfter?: number;
}): ClinicalConsultationRecord | null {
  const all = getAllConsultations();
  let updatedRecord: ClinicalConsultationRecord | null = null;

  const updatedList = all.map((rec) => {
    if (rec.id !== params.consultationId && rec.consultationId !== params.consultationId) return rec;
    const updatedTherapies = (rec.prescribedTherapies || []).map((t) => {
      if (t.id !== params.therapyItemId) return t;
      return {
        ...t,
        status: 'Completed' as const,
        completedAt: new Date().toISOString(),
        reflectionText: params.reflectionText.trim(),
        patientMoodBefore: params.patientMoodBefore,
        patientMoodAfter: params.patientMoodAfter
      };
    });
    updatedRecord = {
      ...rec,
      prescribedTherapies: updatedTherapies
    };
    return updatedRecord;
  });

  saveAllConsultations(updatedList);
  return updatedRecord;
}


// -------------------------------------------------------------
// CLINICAL LABORATORY / MEDICAL TESTS WORKFLOW HELPERS
// -------------------------------------------------------------
export function evaluateLabParameterFlag(
  param: Pick<MedicalLabParameter, 'resultType' | 'normalMin' | 'normalMax' | 'expectedNegativeValue' | 'criticalLow' | 'criticalHigh'>,
  observedValue?: number | null,
  observedText?: string
): LabResultFlag {
  if (param.resultType === 'Qualitative') {
    const txt = (observedText || '').trim();
    if (!txt) return 'Pending';
    const expected = (param.expectedNegativeValue || 'Negative').trim().toLowerCase();
    return txt.toLowerCase() === expected || txt.toLowerCase() === 'negative' || txt.toLowerCase() === 'normal' || txt.toLowerCase() === 'non-reactive'
      ? 'Negative'
      : 'Positive';
  }

  if (observedValue === null || observedValue === undefined || Number.isNaN(Number(observedValue))) {
    return 'Pending';
  }
  const num = Number(observedValue);
  if (param.criticalLow !== null && param.criticalLow !== undefined && num < param.criticalLow) return 'Critical';
  if (param.criticalHigh !== null && param.criticalHigh !== undefined && num > param.criticalHigh) return 'Critical';
  if (param.normalMin !== null && param.normalMin !== undefined && num < param.normalMin) return 'Low';
  if (param.normalMax !== null && param.normalMax !== undefined && num > param.normalMax) return 'High';
  return 'Normal';
}

export function prescribeLabTestsForConsultation(params: {
  consultationId: string;
  labTests: MedicalLabTest[];
  doctorName?: string;
  doctorSpecialty?: string;
  clinicalNotes?: string;
}): ClinicalConsultationRecord | null {
  const all = getAllConsultations();
  let updatedRecord: ClinicalConsultationRecord | null = null;

  const updatedList = all.map((rec) => {
    if (rec.id !== params.consultationId && rec.consultationId !== params.consultationId) return rec;
    const existing = rec.prescribedLabTests || [];
    const existingCodes = new Set(existing.map((l) => l.testCode));

    const newlyAdded: PrescribedLabTestItem[] = params.labTests
      .filter((t) => !existingCodes.has(t.testCode))
      .map((t, idx) => ({
        id: `lab-${rec.consultationId}-${t.testCode}-${Date.now()}-${idx}`,
        consultationId: rec.consultationId,
        labTestId: t.id,
        testCode: t.testCode,
        testName: t.name,
        department: t.department,
        sampleType: t.sampleType,
        turnaroundTime: t.turnaroundTime,
        priceInr: t.priceInr,
        doctorSharePercent: t.doctorSharePercent,
        clinicLabSharePercent: t.clinicLabSharePercent,
        hospitalSharePercent: t.hospitalSharePercent,
        platformFeePercent: t.platformFeePercent,
        orderedByDoctorName: params.doctorName || rec.doctorName,
        orderedByDoctorSpecialty: params.doctorSpecialty || rec.doctorSpecialty,
        orderedAt: new Date().toISOString(),
        clinicalNotes: params.clinicalNotes?.trim() || undefined,
        status: 'Pending',
        results: (t.parameters || []).map((p) => ({
          parameterId: p.id,
          parameterCode: p.parameterCode,
          parameterName: p.parameterName,
          resultType: p.resultType,
          unit: p.unit,
          normalMin: p.normalMin ?? null,
          normalMax: p.normalMax ?? null,
          expectedNegativeValue: p.expectedNegativeValue || 'Negative',
          criticalLow: p.criticalLow ?? null,
          criticalHigh: p.criticalHigh ?? null,
          observedValue: null,
          observedText: '',
          flag: 'Pending'
        }))
      }));

    if (newlyAdded.length === 0) {
      updatedRecord = rec;
      return rec;
    }

    updatedRecord = {
      ...rec,
      prescribedLabTests: [...existing, ...newlyAdded]
    };
    return updatedRecord;
  });

  saveAllConsultations(updatedList);
  return updatedRecord;
}

export function removePrescribedLabTest(
  consultationId: string,
  labOrderId: string
): ClinicalConsultationRecord | null {
  const all = getAllConsultations();
  let updatedRecord: ClinicalConsultationRecord | null = null;

  const updatedList = all.map((rec) => {
    if (rec.id !== consultationId && rec.consultationId !== consultationId) return rec;
    const filtered = (rec.prescribedLabTests || []).filter((l) => l.id !== labOrderId);
    updatedRecord = {
      ...rec,
      prescribedLabTests: filtered
    };
    return updatedRecord;
  });

  saveAllConsultations(updatedList);
  return updatedRecord;
}

export function recordLabTestResults(params: {
  consultationId: string;
  labOrderId: string;
  results: Array<{
    parameterId: string;
    observedValue?: number | null;
    observedText?: string;
  }>;
  pathologistImpression?: string;
}): ClinicalConsultationRecord | null {
  const all = getAllConsultations();
  let updatedRecord: ClinicalConsultationRecord | null = null;

  const updatedList = all.map((rec) => {
    if (rec.id !== params.consultationId && rec.consultationId !== params.consultationId) return rec;
    const updatedLabs = (rec.prescribedLabTests || []).map((lab) => {
      if (lab.id !== params.labOrderId) return lab;

      const evaluatedResults: PrescribedLabTestParameterResult[] = (lab.results || []).map((r) => {
        const entry = params.results.find((x) => x.parameterId === r.parameterId);
        const obsVal = entry ? entry.observedValue : r.observedValue;
        const obsTxt = entry ? entry.observedText : r.observedText;
        const flag = evaluateLabParameterFlag(
          {
            resultType: r.resultType,
            normalMin: r.normalMin,
            normalMax: r.normalMax,
            expectedNegativeValue: r.expectedNegativeValue || 'Negative',
            criticalLow: r.criticalLow,
            criticalHigh: r.criticalHigh
          },
          obsVal,
          obsTxt
        );
        return {
          ...r,
          observedValue: obsVal ?? null,
          observedText: obsTxt || '',
          flag
        };
      });

      const hasCritical = evaluatedResults.some((r) => r.flag === 'Critical');
      const hasAbnormal = evaluatedResults.some((r) => r.flag === 'Low' || r.flag === 'High' || r.flag === 'Positive');
      const overallSummaryFlag: PrescribedLabTestItem['overallSummaryFlag'] = hasCritical
        ? 'Critical Alert'
        : hasAbnormal
        ? 'Abnormal / Review Required'
        : 'Normal / Negative';

      return {
        ...lab,
        status: 'Completed' as const,
        completedAt: new Date().toISOString(),
        labReportNumber: lab.labReportNumber || `LAB-RPT-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        overallSummaryFlag,
        pathologistImpression: params.pathologistImpression?.trim() || lab.pathologistImpression,
        results: evaluatedResults
      };
    });

    updatedRecord = {
      ...rec,
      prescribedLabTests: updatedLabs
    };
    return updatedRecord;
  });

  saveAllConsultations(updatedList);
  return updatedRecord;
}

export function mergeServerLabOrdersIntoConsultations(serverOrders: PrescribedLabTestItem[]): void {
  if (!Array.isArray(serverOrders) || serverOrders.length === 0) return;
  const all = getAllConsultations();
  let changed = false;

  const updated = all.map((rec) => {
    const matching = serverOrders.filter(
      (o) => o.consultationId && o.consultationId.toLowerCase() === rec.consultationId.toLowerCase()
    );
    if (matching.length === 0) return rec;

    const currentLabs = rec.prescribedLabTests || [];
    const byKey = new Map<string, PrescribedLabTestItem>();
    currentLabs.forEach((l) => byKey.set(l.testCode, l));
    matching.forEach((srv) => {
      const existing = byKey.get(srv.testCode);
      // Prefer server record if completed or sample collected, or if missing locally
      if (!existing || srv.status === 'Completed' || srv.status === 'Sample Collected' || existing.id === srv.id) {
        byKey.set(srv.testCode, srv);
      }
    });
    const merged = Array.from(byKey.values());
    if (JSON.stringify(merged) !== JSON.stringify(currentLabs)) {
      changed = true;
      return { ...rec, prescribedLabTests: merged };
    }
    return rec;
  });

  if (changed) {
    saveAllConsultations(updated);
  }
}
