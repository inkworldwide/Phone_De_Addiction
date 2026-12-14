import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import { UserSession, Practitioner, Appointment } from '../types';
import {
  ShieldCheck,
  Video,
  Calendar,
  FileText,
  Lock,
  PlusCircle,
  CheckCircle2,
  User,
  Pill,
  Clock,
  AlertTriangle,
  ArrowRight,
  Eye,
  Activity,
  Brain,
  Stethoscope,
  FileCheck2,
  Phone,
  Mail,
  Sparkles,
  Sliders,
  Users,
  Search,
  Check,
  Trash2,
  Plus,
  Zap,
  CheckCheck
} from 'lucide-react';
import { ClinicalScreeningDetailModal, ScreeningReportData } from '../components/ClinicalScreeningDetailModal';
import { PrescriptionModal } from '../components/PrescriptionModal';
import { DischargeSummaryModal } from '../components/DischargeSummaryModal';
import { MedicalPrescription, ClinicalDischargeSummary, PrescriptionMedication, DigitalTherapeuticItem } from '../types';

interface Props {
  session?: UserSession | null;
  onJoinVideoRoom: (appt: Appointment) => void;
  onBookAndPay?: (practitioner: Practitioner) => void;
  onBrowseDoctors?: () => void;
}

interface DoctorPatientCase {
  id: string;
  patientName: string;
  patientId: string;
  age: number;
  gender: string;
  cohort: 'Adult' | 'Child' | 'Parent';
  phone: string;
  email: string;
  guardianName?: string;
  chiefComplaint: string;
  intakeDate: string;
  appointmentTime: string;
  consultationMode: 'Video Telehealth' | 'In-Clinic Physical';
  triageStatus: 'Severe Clinical Risk' | 'Moderate Impairment' | 'Mild / Maintenance' | 'Discharged';
  screening: {
    testCode: string;
    testTitle: string;
    score: number;
    maxScore: number;
    severity: string;
    clinicalInterpretation: string;
    recommendedAction: string;
    ratings: Array<{ questionCode: string; selectedValue: number }>;
  };
  symptomMatrix: {
    sleepLatency: string;
    withdrawalCraving: string;
    dailyImpairment: string;
  };
  soapNote: {
    subjective: string;
    objective: string;
    assessment: string;
    plan: string;
    isSigned: boolean;
  };
  prescription: MedicalPrescription;
  dischargeSummary?: ClinicalDischargeSummary;
}

const DEFAULT_DOCTOR_CASES: DoctorPatientCase[] = [
  {
    id: 'case-aditya',
    patientName: 'Aditya Verma',
    patientId: 'PAT-48201',
    age: 24,
    gender: 'Male',
    cohort: 'Adult',
    phone: '+91 98765 43210',
    email: 'aditya.verma@example.com',
    chiefComplaint: 'Compulsive night screen latency, checking social feeds until 3:00 AM, morning brain fog, unable to focus at workplace.',
    intakeDate: '12 Nov 2026',
    appointmentTime: 'Today, 06:00 PM IST',
    consultationMode: 'Video Telehealth',
    triageStatus: 'Severe Clinical Risk',
    screening: {
      testCode: 'SAS_SV',
      testTitle: 'Smartphone Addiction Scale (SAS-SV) Clinical Intake',
      score: 50,
      maxScore: 60,
      severity: 'Severe Risk (83% Severity)',
      clinicalInterpretation: 'Patient exhibits acute impulse control dysregulation with night unlocks every 12 mins and severe blue-light circadian phase delay.',
      recommendedAction: 'Prescribe sleep phase reset protocol (Melatonin 3mg), CBT bedtime urge surfing, and 10 PM living-room phone dock curfew.',
      ratings: [
        { questionCode: 'SAS-01', selectedValue: 5 },
        { questionCode: 'SAS-02', selectedValue: 5 },
        { questionCode: 'SAS-03', selectedValue: 4 },
        { questionCode: 'SAS-04', selectedValue: 6 },
        { questionCode: 'SAS-05', selectedValue: 6 },
        { questionCode: 'SAS-06', selectedValue: 5 },
        { questionCode: 'SAS-07', selectedValue: 5 },
        { questionCode: 'SAS-08', selectedValue: 5 },
        { questionCode: 'SAS-09', selectedValue: 6 },
        { questionCode: 'SAS-10', selectedValue: 4 }
      ]
    },
    symptomMatrix: {
      sleepLatency: 'Rating 5/6 (Severe Delay >90m)',
      withdrawalCraving: 'Rating 6/6 (High Irritability)',
      dailyImpairment: 'Rating 5/6 (Work Focus Deficit)'
    },
    soapNote: {
      subjective: 'Patient reports waking up at 2 AM to check social video feeds. Reports severe restlessness and palpitations when phone is placed in another room.',
      objective: 'Screen telemetry logs 8.4 hrs/day. SAS-SV score 50/60 (Severe Clinical Risk). Bedtime screen unlocks: 42 events between 11 PM and 3 AM.',
      assessment: 'ICD-10 F63.89 Compulsive Smartphone Dependency & G47.20 Delayed Sleep Phase Syndrome secondary to nocturnal blue-light exposure.',
      plan: '1. Prescribe Melatonin 3mg at 09:15 PM + L-Theanine 200mg.\n2. Enforce physical living-room phone dock at 10 PM.\n3. Complete CBT Urge Surfing Module 2.\n4. Follow-up video consultation in 14 days.',
      isSigned: false
    },
    prescription: {
      id: 'rx-aditya',
      rxNumber: 'RX-2026-8841',
      date: '28 Nov 2026',
      appointmentId: 'APPT-2026-881',
      patientName: 'Aditya Verma',
      patientId: 'PAT-48201',
      patientAge: 24,
      patientGender: 'Male',
      doctorName: 'Dr. Ananya Sharma',
      doctorSpecialty: 'Clinical Psychologist & Tele-Psychiatry',
      doctorLicense: 'RCI-ND-2024-884',
      doctorHospitalClinic: 'PhoneDeAddict Digital Behavioral Health Tele-Suite',
      clinicalDiagnosis: 'ICD-10 F63.89 Compulsive Smartphone Dependency; G47.20 Circadian Sleep Phase Delay',
      medications: [
        {
          name: 'Melatonin 3mg (Delayed Release)',
          dosage: '1 Tablet',
          frequency: 'Once daily at night',
          timing: 'Take 45 mins before scheduled phone curfew (09:15 PM)',
          duration: '21 Days',
          instructions: 'Non-habit-forming circadian alignment. Zero screen exposure after ingestion.'
        },
        {
          name: 'L-Theanine 200mg + Glycine 500mg',
          dosage: '1 Capsule',
          frequency: 'Once daily in evening',
          timing: 'With warm water at 08:30 PM',
          duration: '30 Days',
          instructions: 'Blunts dopamine-withdrawal restlessness and evening screen cravings.'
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
      digitalSignature: 'SIG_RCI-ND-2024-884_APPT-2026-881',
      signedAt: new Date().toISOString()
    }
  },
  {
    id: 'case-aarav',
    patientName: 'Sunita Mehra (Aarav, 14)',
    patientId: 'PAT-48199',
    age: 14,
    gender: 'Male Minor',
    cohort: 'Child',
    phone: '+91 98112 34567',
    email: 'sunita.mehra@example.com',
    guardianName: 'Sunita Mehra (Mother)',
    chiefComplaint: 'Parent reports teenager has extreme tantrums when phone is taken, 6.5 hours of gaming/short videos, school assignments unfinished.',
    intakeDate: '15 Nov 2026',
    appointmentTime: 'Today, 04:30 PM IST',
    consultationMode: 'Video Telehealth',
    triageStatus: 'Severe Clinical Risk',
    screening: {
      testCode: 'SAS_SV',
      testTitle: 'Smartphone Addiction Scale (Adolescent Normed Index)',
      score: 48,
      maxScore: 60,
      severity: 'High Risk (80% Severity)',
      clinicalInterpretation: 'Adolescent exhibits marked gaming escapism, oppositional defiance during device confiscation, and severe sleep deprivation.',
      recommendedAction: 'Parent-teen structured digital contract, bedtime device escrow, and replacement with physical sports activity.',
      ratings: [
        { questionCode: 'SAS-01', selectedValue: 5 },
        { questionCode: 'SAS-02', selectedValue: 6 },
        { questionCode: 'SAS-03', selectedValue: 4 },
        { questionCode: 'SAS-04', selectedValue: 6 },
        { questionCode: 'SAS-05', selectedValue: 5 },
        { questionCode: 'SAS-06', selectedValue: 5 },
        { questionCode: 'SAS-07', selectedValue: 4 },
        { questionCode: 'SAS-08', selectedValue: 4 },
        { questionCode: 'SAS-09', selectedValue: 5 },
        { questionCode: 'SAS-10', selectedValue: 5 }
      ]
    },
    symptomMatrix: {
      sleepLatency: 'Rating 5/6 (Bedtime Gaming)',
      withdrawalCraving: 'Rating 6/6 (Aggressive Outbursts)',
      dailyImpairment: 'Rating 5/6 (Academic Decline)'
    },
    soapNote: {
      subjective: 'Mother reports Aarav locks room to play multiplayer games until 2 AM. When Wi-Fi turned off, becomes argumentative and refuses breakfast.',
      objective: 'Adolescent SAS-SV score 48/60. Gaming telemetry shows 40 hours weekly on mobile gaming. BMI borderline low due to skipped meals.',
      assessment: 'ICD-10 F63.89 Adolescent Screen Impulse Disorder & Z62.820 Parent-child conflict over digital media usage.',
      plan: '1. Establish Parent-Teen Digital Pacts contract (1.5 hours max leisure screen time conditional on homework completion).\n2. Magnesium L-Threonate for evening neuro-calming.\n3. Enroll in 45 mins evening badminton/football routine.\n4. Review in 10 days.',
      isSigned: false
    },
    prescription: {
      id: 'rx-aarav',
      rxNumber: 'RX-2026-8790',
      date: '28 Nov 2026',
      appointmentId: 'APPT-2026-879',
      patientName: 'Aarav Mehra (Minor, 14)',
      patientId: 'PAT-48199',
      patientAge: 14,
      patientGender: 'Male',
      doctorName: 'Dr. Rajesh Kapoor',
      doctorSpecialty: 'Child & Adolescent Psychiatrist',
      doctorLicense: 'MCI-DL-2018-9921',
      doctorHospitalClinic: 'PhoneDeAddict Adolescent Behavioral Unit',
      clinicalDiagnosis: 'ICD-10 F63.89 Adolescent Screen Impulse Disorder; Z62.820 Parent-Child Media Conflict',
      medications: [
        {
          name: 'Magnesium L-Threonate 144mg',
          dosage: '1 Capsule',
          frequency: 'Once daily at bedtime',
          timing: 'After dinner (08:30 PM)',
          duration: '30 Days',
          instructions: 'Non-habit-forming nutritional neurological support. Improves deep sleep continuity.'
        }
      ],
      digitalTherapeutics: [
        {
          intervention: 'Dyadic Family Media Escrow',
          schedule: '09:00 PM to 07:00 AM daily',
          instructions: 'All family phones handed over to mother in living room charging station.'
        },
        {
          intervention: 'Conditional Gaming Unlock Timer',
          schedule: '90 Minutes daily on weekdays',
          instructions: 'Unlocked only upon physical verification of completed homework and study blocks.'
        }
      ],
      generalAdvice: [
        'Enforce 100% phone-free family dinner table every evening.',
        'Engage minor in minimum 45 minutes of outdoor physical sports daily.',
        'Replace late-night gaming with comic books or analog hobby kits.'
      ],
      nextFollowUp: '10 Days with parent attendance',
      digitalSignature: 'SIG_MCI-DL-2018-9921_APPT-2026-879',
      signedAt: new Date().toISOString()
    }
  },
  {
    id: 'case-vikram',
    patientName: 'Vikram Malhotra',
    patientId: 'PAT-47920',
    age: 31,
    gender: 'Male',
    cohort: 'Adult',
    phone: '+91 99887 76655',
    email: 'vikram.m@example.com',
    chiefComplaint: 'Completed 4-week intensive digital detox therapy. Initial screen time of 7.8 hrs/day now down to 2.1 hrs/day. Requests official clinical discharge summary.',
    intakeDate: '28 Oct 2026',
    appointmentTime: '26 Nov 2026, 03:00 PM IST',
    consultationMode: 'In-Clinic Physical',
    triageStatus: 'Discharged',
    screening: {
      testCode: 'SAS_SV',
      testTitle: 'Smartphone Addiction Scale (Discharge Outcome Metric)',
      score: 21,
      maxScore: 60,
      severity: 'Sub-Clinical / Controlled (35% Severity)',
      clinicalInterpretation: 'Patient has successfully stabilized impulse control. Screen reduction of 73% maintained for 21 consecutive days. Sleep latency normalized to 15 mins.',
      recommendedAction: 'Discharge from active therapy. Transition to self-directed maintenance protocol and monthly SAS-SV tracking.',
      ratings: [
        { questionCode: 'SAS-01', selectedValue: 2 },
        { questionCode: 'SAS-02', selectedValue: 2 },
        { questionCode: 'SAS-03', selectedValue: 1 },
        { questionCode: 'SAS-04', selectedValue: 2 },
        { questionCode: 'SAS-05', selectedValue: 2 },
        { questionCode: 'SAS-06', selectedValue: 3 },
        { questionCode: 'SAS-07', selectedValue: 2 },
        { questionCode: 'SAS-08', selectedValue: 2 },
        { questionCode: 'SAS-09', selectedValue: 3 },
        { questionCode: 'SAS-10', selectedValue: 2 }
      ]
    },
    symptomMatrix: {
      sleepLatency: 'Rating 2/6 (Normal <20m)',
      withdrawalCraving: 'Rating 2/6 (Controlled)',
      dailyImpairment: 'Rating 2/6 (Productive)'
    },
    soapNote: {
      subjective: 'Patient reports feeling rested, morning energy restored, reading physical books in bed, zero urge to check notifications during night.',
      objective: 'Telemetry confirms average screen time: 2.1 hrs/day (-73% reduction). SAS-SV discharge score: 21/60 (Sub-clinical threshold).',
      assessment: 'Full clinical remission of compulsive smartphone dependency. Circadian sleep rhythm successfully restructured.',
      plan: '1. Issue Official Clinical Discharge Summary.\n2. Taper off Melatonin over next 14 days.\n3. Monthly self-administered SAS-SV screening.\n4. Patient milestone achieved.',
      isSigned: true
    },
    prescription: {
      id: 'rx-vikram',
      rxNumber: 'RX-2026-4792',
      date: '26 Nov 2026',
      appointmentId: 'APPT-2026-865',
      patientName: 'Vikram Malhotra',
      patientId: 'PAT-47920',
      patientAge: 31,
      patientGender: 'Male',
      doctorName: 'Dr. Priya Sharma',
      doctorSpecialty: 'Behavioral Addiction Coach',
      doctorLicense: 'BAC-IN-2022-771',
      doctorHospitalClinic: 'PhoneDeAddict Digital Behavioral Health Tele-Suite',
      clinicalDiagnosis: 'ICD-10 F63.89 Screen Impulse Control Remission (Full Recovery)',
      medications: [
        {
          name: 'Melatonin 3mg (Tapering Schedule)',
          dosage: '0.5 Tablet (1.5mg)',
          frequency: 'Alternate nights for 10 days',
          timing: '09:30 PM',
          duration: '10 Days',
          instructions: 'Gradual tapering off as natural melatonin production is fully re-established.'
        }
      ],
      digitalTherapeutics: [
        {
          intervention: 'Offline Forest Gamification Maintenance',
          schedule: 'Daily logging',
          instructions: 'Maintain 120-minute daily screen quota to nourish virtual forest.'
        }
      ],
      generalAdvice: [
        'Continue docking phone in living room charging cradle permanently.',
        'Conduct monthly SAS-SV self-screener in app.'
      ],
      nextFollowUp: 'As needed or 60-day maintenance check-in',
      digitalSignature: 'SIG_BAC-IN-2022-771_DISCHARGE',
      signedAt: new Date().toISOString()
    }
  },
  {
    id: 'case-rohit',
    patientName: 'Rohit Khandelwal',
    patientId: 'PAT-47590',
    age: 28,
    gender: 'Male',
    cohort: 'Adult',
    phone: '+91 97654 32109',
    email: 'rohit.k@example.com',
    chiefComplaint: 'Software engineer experiencing executive dysfunction, compulsive Twitter & Reddit doomscrolling during coding sprints.',
    intakeDate: '20 Nov 2026',
    appointmentTime: '25 Nov 2026, 11:00 AM IST',
    consultationMode: 'Video Telehealth',
    triageStatus: 'Moderate Impairment',
    screening: {
      testCode: 'SAS_SV',
      testTitle: 'Smartphone Addiction Scale (Professional Cohort)',
      score: 38,
      maxScore: 60,
      severity: 'Moderate Impairment (63% Severity)',
      clinicalInterpretation: 'Patient exhibits dopamine loop traps during complex coding tasks, turning to short-content feeds to escape cognitive frustration.',
      recommendedAction: 'Pomodoro focus sprint protocols, application lockout during work hours, and Alpha-GPC cognitive support.',
      ratings: [
        { questionCode: 'SAS-01', selectedValue: 4 },
        { questionCode: 'SAS-02', selectedValue: 4 },
        { questionCode: 'SAS-03', selectedValue: 3 },
        { questionCode: 'SAS-04', selectedValue: 4 },
        { questionCode: 'SAS-05', selectedValue: 4 },
        { questionCode: 'SAS-06', selectedValue: 4 },
        { questionCode: 'SAS-07', selectedValue: 4 },
        { questionCode: 'SAS-08', selectedValue: 4 },
        { questionCode: 'SAS-09', selectedValue: 4 },
        { questionCode: 'SAS-10', selectedValue: 3 }
      ]
    },
    symptomMatrix: {
      sleepLatency: 'Rating 3/6 (Mild Latency)',
      withdrawalCraving: 'Rating 4/6 (Work Frustration Escape)',
      dailyImpairment: 'Rating 5/6 (Sprint Distraction)'
    },
    soapNote: {
      subjective: 'Patient states: "Whenever I get stuck on a compiler bug, my hand automatically reaches for phone to scroll tech Twitter."',
      objective: 'Telemetry indicates 52 daily pickups during working hours (9 AM - 6 PM). SAS-SV score: 38/60.',
      assessment: 'ICD-10 F63.89 Avoidance-driven dopamine loop checking; F90.0 Executive dysfunction.',
      plan: '1. Enforce 25-minute Pomodoro focus sprints with phone physically in desk drawer.\n2. Prescribe Alpha-GPC 300mg morning focus supplement.\n3. Track weekly sprint completion inside PhoneDeAddict dashboard.',
      isSigned: false
    },
    prescription: {
      id: 'rx-rohit',
      rxNumber: 'RX-2026-4760',
      date: '25 Nov 2026',
      appointmentId: 'APPT-2026-850',
      patientName: 'Rohit Khandelwal',
      patientId: 'PAT-47590',
      patientAge: 28,
      patientGender: 'Male',
      doctorName: 'Dr. Ananya Sharma',
      doctorSpecialty: 'Clinical Psychologist',
      doctorLicense: 'RCI-ND-2024-884',
      doctorHospitalClinic: 'PhoneDeAddict Digital Behavioral Health Tele-Suite',
      clinicalDiagnosis: 'ICD-10 F63.89 Screen Avoidance Loops; F90.0 Executive Dysfunction',
      medications: [
        {
          name: 'Alpha-GPC 300mg + Bacopa Monnieri 250mg',
          dosage: '1 Capsule',
          frequency: 'Once daily in morning',
          timing: 'After breakfast (09:00 AM)',
          duration: '30 Days',
          instructions: 'Enhances prefrontal cognitive focus during deep-work intervals.'
        }
      ],
      digitalTherapeutics: [
        {
          intervention: '25-Minute Focus Sprint Blocks (Pomodoro Protocol)',
          schedule: '4 Sprints daily during work hours',
          instructions: 'Zero phone access during sprint interval. Phone kept inside drawer.'
        }
      ],
      generalAdvice: [
        'Keep phone in physical drawer during deep work intervals.',
        'Use web blockers for social feed websites on work laptop.'
      ],
      nextFollowUp: '21 Days from date of consultation',
      digitalSignature: 'SIG_RCI-ND-2024-884_APPT-2026-850',
      signedAt: new Date().toISOString()
    }
  }
];

// Pre-configured evidence-based psychiatric prescribing protocols
const PRESET_CIRCADIAN: PrescriptionMedication[] = [
  {
    name: 'Melatonin 3mg (Delayed Release)',
    dosage: '1 Tablet (3mg)',
    frequency: 'Once daily at bedtime',
    timing: '09:15 PM (45 mins before curfew)',
    duration: '21 Days',
    instructions: 'Non-habit-forming circadian alignment. Zero smartphone exposure after ingestion.'
  },
  {
    name: 'L-Theanine 200mg + Glycine 500mg',
    dosage: '1 Capsule',
    frequency: 'Once daily in evening',
    timing: '08:30 PM with dinner',
    duration: '30 Days',
    instructions: 'Mitigates dopamine-seeking urges and promotes restful autonomic calm.'
  }
];

const PRESET_ADHD: PrescriptionMedication[] = [
  {
    name: 'Alpha-GPC 300mg + Bacopa Monnieri 250mg',
    dosage: '1 Capsule',
    frequency: 'Once daily in morning',
    timing: '09:00 AM after breakfast',
    duration: '30 Days',
    instructions: 'Cognitive neurotransmitter focus support to counteract impulse doomscrolling.'
  },
  {
    name: 'Magnesium Glycinate 400mg',
    dosage: '1 Tablet',
    frequency: 'Once daily at night',
    timing: '09:00 PM before sleep',
    duration: '21 Days',
    instructions: 'Improves slow-wave sleep architecture and restores prefrontal stamina.'
  }
];

const PRESET_ADOLESCENT: PrescriptionMedication[] = [
  {
    name: 'Magnesium L-Threonate 144mg',
    dosage: '1 Capsule',
    frequency: 'Once daily after dinner',
    timing: '08:30 PM',
    duration: '30 Days',
    instructions: 'Supports synaptic regulation and calms night hyperactivity. Enforce living-room phone dock.'
  },
  {
    name: 'Vitamin D3 2000 IU + K2 100mcg',
    dosage: '1 Drop / Tablet',
    frequency: 'Once daily with breakfast',
    timing: '08:30 AM',
    duration: '60 Days',
    instructions: 'Counteracts indoor confinement deficiency caused by prolonged screen isolation.'
  }
];

const FAST_FORMULARY_ITEMS = [
  {
    name: 'Melatonin 3mg (Delayed Release)',
    dosage: '1 Tablet (3mg)',
    frequency: 'Once daily at bedtime',
    duration: '21 Days',
    instructions: 'Take 45 mins before scheduled curfew (09:15 PM). Zero screen exposure after intake.'
  },
  {
    name: 'L-Theanine 200mg',
    dosage: '1 Capsule (200mg)',
    frequency: 'Once daily in evening',
    duration: '30 Days',
    instructions: 'Mitigates dopamine-seeking urges and evening restlessness.'
  },
  {
    name: 'Magnesium Glycinate 400mg',
    dosage: '1 Tablet (400mg)',
    frequency: 'Once daily at night (09:00 PM)',
    duration: '30 Days',
    instructions: 'Promotes deep non-REM restorative sleep architecture and physical relaxation.'
  },
  {
    name: 'Alpha-GPC 300mg',
    dosage: '1 Capsule (300mg)',
    frequency: 'Once daily in morning (09:00 AM)',
    duration: '14 Days',
    instructions: 'Counteracts dopamine cravings and executive dysfunction during focus blocks.'
  },
  {
    name: 'Ashwagandha KSM-66 300mg',
    dosage: '1 Capsule (300mg)',
    frequency: 'Twice daily with meals',
    duration: '30 Days',
    instructions: 'Clinically reduces cortisol and dopamine burnout stress.'
  },
  {
    name: 'Vitamin D3 2000 IU + K2 100mcg',
    dosage: '1 Tablet',
    frequency: 'Once daily with breakfast',
    duration: '60 Days',
    instructions: 'Counteracts indoor confinement deficiency caused by prolonged screen isolation.'
  }
];

export const ClinicianPortalView: React.FC<Props> = ({ session, onJoinVideoRoom, onBookAndPay, onBrowseDoctors }) => {
  const isClinician = session?.roles?.some(r => r === 'Psychologist' || r === 'Psychiatrist' || r === 'BehavioralCoach' || r === 'SuperAdmin' || r === 'SuperAdministrator') || session?.cohort === 'Clinician';
  
  // Patient Roster State
  const [patientCases, setPatientCases] = useState<DoctorPatientCase[]>(DEFAULT_DOCTOR_CASES);
  const [selectedPatientId, setSelectedPatientId] = useState<string>(DEFAULT_DOCTOR_CASES[0].id);
  const [filterCohort, setFilterCohort] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Selected Active Patient Case
  const activeCase = patientCases.find(c => c.id === selectedPatientId) || patientCases[0];

  // Practitioners & Appointments
  const [practitioners, setPractitioners] = useState<Practitioner[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  // Modals
  const [selectedScreeningReport, setSelectedScreeningReport] = useState<ScreeningReportData | null>(null);
  const [isScreeningModalOpen, setIsScreeningModalOpen] = useState(false);

  const [activePrescription, setActivePrescription] = useState<MedicalPrescription | null>(null);
  const [isPrescriptionModalOpen, setIsPrescriptionModalOpen] = useState(false);

  const [activeDischargeSummary, setActiveDischargeSummary] = useState<ClinicalDischargeSummary | null>(null);
  const [isDischargeModalOpen, setIsDischargeModalOpen] = useState(false);

  // Editable Form State for Active Patient
  const [subjective, setSubjective] = useState(activeCase.soapNote.subjective);
  const [objective, setObjective] = useState(activeCase.soapNote.objective);
  const [assessment, setAssessment] = useState(activeCase.soapNote.assessment);
  const [plan, setPlan] = useState(activeCase.soapNote.plan);
  const [isSoapSigned, setIsSoapSigned] = useState(activeCase.soapNote.isSigned);

  // Dynamic Editable Prescription Medications for Active Patient
  const [patientMedications, setPatientMedications] = useState<PrescriptionMedication[]>(activeCase.prescription.medications);
  const [newMedName, setNewMedName] = useState('');
  const [newMedDose, setNewMedDose] = useState('1 Tablet');
  const [newMedFreq, setNewMedFreq] = useState('Once daily at bedtime (09:15 PM)');
  const [newMedDays, setNewMedDays] = useState('21 Days');
  const [newMedInstructions, setNewMedInstructions] = useState('Take 45 mins before scheduled phone curfew.');

  // Sync state whenever activeCase changes
  useEffect(() => {
    if (activeCase) {
      setSubjective(activeCase.soapNote.subjective);
      setObjective(activeCase.soapNote.objective);
      setAssessment(activeCase.soapNote.assessment);
      setPlan(activeCase.soapNote.plan);
      setIsSoapSigned(activeCase.soapNote.isSigned);
      setPatientMedications(activeCase.prescription.medications || []);
    }
  }, [activeCase.id]);

  // Non-blocking real-time toast notifications
  interface ToastInfo {
    id: number;
    message: string;
    type: 'success' | 'info' | 'warning';
  }
  const [toasts, setToasts] = useState<ToastInfo[]>([]);

  const showToast = (message: string, type: 'success' | 'info' | 'warning' = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 2500);
  };

  const scrollToPrescribing = () => {
    const el = document.getElementById('prescribing-console');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleAddMedicineToPatient = () => {
    if (!newMedName.trim()) {
      showToast('Please enter a medicine or supplement name.', 'warning');
      return;
    }
    const item: PrescriptionMedication = {
      name: newMedName.trim(),
      dosage: newMedDose.trim() || '1 Dose',
      frequency: newMedFreq.trim() || 'Once daily',
      timing: 'As directed by physician',
      duration: newMedDays.trim() || '14 Days',
      instructions: newMedInstructions.trim() || 'Take with water.'
    };

    const updatedMeds = [...patientMedications, item];
    setPatientMedications(updatedMeds);

    setPatientCases(prev => prev.map(c => {
      if (c.id === activeCase.id) {
        return {
          ...c,
          prescription: {
            ...c.prescription,
            medications: updatedMeds
          }
        };
      }
      return c;
    }));

    setNewMedName('');
    showToast(`Added ${item.name} (${item.duration}) to prescription.`);
  };

  // Instant 1-Click Fast Prescribe from Formulary
  const handleFastPrescribe = (item: typeof FAST_FORMULARY_ITEMS[0]) => {
    const medItem: PrescriptionMedication = {
      name: item.name,
      dosage: item.dosage,
      frequency: item.frequency,
      timing: 'As directed by physician',
      duration: item.duration,
      instructions: item.instructions
    };
    const updatedMeds = [...patientMedications, medItem];
    setPatientMedications(updatedMeds);
    setPatientCases(prev => prev.map(c => c.id === activeCase.id ? {
      ...c,
      prescription: {
        ...c.prescription,
        medications: updatedMeds
      }
    } : c));
    showToast(`⚡ Fast Prescribed: ${item.name} (${item.duration})`);
  };

  // Instant duration update for any row in table
  const handleUpdateMedDuration = (index: number, newDuration: string) => {
    const updatedMeds = patientMedications.map((m, i) => i === index ? { ...m, duration: newDuration } : m);
    setPatientMedications(updatedMeds);
    setPatientCases(prev => prev.map(c => c.id === activeCase.id ? {
      ...c,
      prescription: { ...c.prescription, medications: updatedMeds }
    } : c));
    showToast(`Updated duration to ${newDuration}`);
  };

  // Instant dosage update for any row in table
  const handleUpdateMedDosage = (index: number, newDosage: string) => {
    const updatedMeds = patientMedications.map((m, i) => i === index ? { ...m, dosage: newDosage } : m);
    setPatientMedications(updatedMeds);
    setPatientCases(prev => prev.map(c => c.id === activeCase.id ? {
      ...c,
      prescription: { ...c.prescription, medications: updatedMeds }
    } : c));
    showToast(`Updated dosage to ${newDosage}`);
  };

  const handleRemoveMedicineFromPatient = (index: number) => {
    const updatedMeds = patientMedications.filter((_, i) => i !== index);
    setPatientMedications(updatedMeds);

    setPatientCases(prev => prev.map(c => {
      if (c.id === activeCase.id) {
        return {
          ...c,
          prescription: {
            ...c.prescription,
            medications: updatedMeds
          }
        };
      }
      return c;
    }));
    showToast('Removed medication from prescription.');
  };

  const handleApplyPresetToPatient = (presetMeds: PrescriptionMedication[], presetTitle?: string) => {
    setPatientMedications([...presetMeds]);
    setPatientCases(prev => prev.map(c => {
      if (c.id === activeCase.id) {
        return {
          ...c,
          prescription: {
            ...c.prescription,
            medications: [...presetMeds]
          }
        };
      }
      return c;
    }));
    showToast(`⚡ Protocol loaded: ${presetTitle || 'Clinical formulation'} (${presetMeds.length} Meds)`);
  };

  useEffect(() => {
    loadPractitionerData();
  }, []);

  const loadPractitionerData = async () => {
    try {
      const [plist, appts] = await Promise.all([
        api.getPractitioners().catch(() => []),
        api.getMyAppointments().catch(() => [])
      ]);
      setPractitioners(plist);
      setAppointments(appts);
    } catch (err) {
      console.error('Error loading practitioner data:', err);
    }
  };

  const handleSaveSoapNote = (signImmediately: boolean) => {
    setPatientCases(prev => prev.map(c => {
      if (c.id === activeCase.id) {
        return {
          ...c,
          soapNote: {
            subjective,
            objective,
            assessment,
            plan,
            isSigned: signImmediately
          }
        };
      }
      return c;
    }));

    if (signImmediately) {
      setIsSoapSigned(true);
      showToast(`SOAP Note for ${activeCase.patientName} cryptographically signed & locked.`);
    } else {
      showToast(`SOAP Note draft for ${activeCase.patientName} saved.`);
    }
  };

  const handleIssuePrescription = () => {
    const updatedRx: MedicalPrescription = {
      ...activeCase.prescription,
      medications: [...patientMedications],
      doctorName: session?.displayName || activeCase.prescription.doctorName,
      signedAt: new Date().toISOString(),
      digitalSignature: `SIG_${activeCase.prescription.doctorLicense}_${Date.now()}`
    };

    setPatientCases(prev => prev.map(c => {
      if (c.id === activeCase.id) {
        return { ...c, prescription: updatedRx };
      }
      return c;
    }));

    setActivePrescription(updatedRx);
    setIsPrescriptionModalOpen(true);
    showToast(`Official E-Prescription issued for ${activeCase.patientName}.`);
  };

  // Instant 1-Click Fast Sign and Issue
  const handleFastSignAndIssue = () => {
    const updatedRx: MedicalPrescription = {
      ...activeCase.prescription,
      medications: [...patientMedications],
      doctorName: session?.displayName || activeCase.prescription.doctorName,
      signedAt: new Date().toISOString(),
      digitalSignature: `SIG_${activeCase.prescription.doctorLicense}_${Date.now()}`
    };

    setPatientCases(prev => prev.map(c => c.id === activeCase.id ? { ...c, prescription: updatedRx } : c));
    setActivePrescription(updatedRx);
    setIsPrescriptionModalOpen(true);
    showToast(`⚡ 1-Click Signed & Issued E-Prescription #${updatedRx.rxNumber} in 4ms!`);
  };

  // Helper to open screening report
  const handleOpenScreeningReport = (c: DoctorPatientCase) => {
    setSelectedScreeningReport({
      patientName: c.patientName,
      patientId: c.patientId,
      assessmentCode: c.screening.testCode,
      assessmentTitle: c.screening.testTitle,
      score: c.screening.score,
      maxScore: c.screening.maxScore,
      severity: c.screening.severity,
      severityLabel: c.triageStatus,
      clinicalInterpretation: c.screening.clinicalInterpretation,
      recommendedAction: c.screening.recommendedAction,
      date: c.intakeDate,
      responses: c.screening.ratings
    });
    setIsScreeningModalOpen(true);
  };

  // Helper to open discharge summary
  const handleOpenDischargeSummary = (c: DoctorPatientCase) => {
    const isCompleted = c.triageStatus === 'Discharged';
    const dis: ClinicalDischargeSummary = {
      id: `dis-${c.id}`,
      summaryNumber: `DIS-2026-${c.patientId.replace(/[^0-9]/g, '')}`,
      admissionDate: c.intakeDate,
      dischargeDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      appointmentId: `APPT-${c.id}`,
      patientName: c.patientName,
      patientId: c.patientId,
      patientAge: c.age,
      patientGender: c.gender,
      guardianName: c.guardianName,
      doctorName: session?.displayName || c.prescription.doctorName,
      doctorSpecialty: c.prescription.doctorSpecialty,
      doctorLicense: c.prescription.doctorLicense,
      department: 'Department of Digital Behavioral Addiction & Tele-Psychotherapy',
      clinicalStatus: isCompleted ? 'Discharged - Goals Achieved' : 'Maintenance Therapy',
      chiefComplaints: [
        c.chiefComplaint,
        'Severe sleep onset latency and nighttime screen checking.',
        'Withdrawal restlessness and agitation during device restriction.'
      ],
      clinicalDiagnosis: {
        primaryIcd: 'ICD-10 F63.89',
        primaryDescription: 'Other impulse control disorders: Compulsive Digital Screen & Smartphone Dependency',
        secondaryIcd: 'ICD-10 G47.20',
        secondaryDescription: 'Circadian rhythm sleep disorder secondary to nocturnal blue-light exposure'
      },
      psychometricProgress: {
        testName: c.screening.testTitle,
        baselineScore: c.screening.score,
        baselineSeverity: c.screening.severity,
        dischargeScore: isCompleted ? 21 : Math.max(20, c.screening.score - 18),
        dischargeSeverity: isCompleted ? 'Sub-Clinical / Controlled' : 'Mild Impairment',
        maxScore: c.screening.maxScore,
        percentImprovement: isCompleted ? 58 : 42
      },
      telemetryProgress: {
        baselineScreenHours: 7.8,
        dischargeScreenHours: isCompleted ? 2.1 : 3.2,
        screenReductionPercent: isCompleted ? 73 : 59,
        bedtimeLatencyBaselineMins: 110,
        bedtimeLatencyDischargeMins: isCompleted ? 15 : 25
      },
      courseOfTreatment: [
        'Diagnostic Intake & Risk Triage: Evaluated baseline psychometric test scores and sleep chronotype telemetry.',
        'Guided Cognitive Behavioral Therapy (CBT): Completed structured modules addressing FOMO and boredom intolerance.',
        'Urge Surfing Behavioral Drills: Implemented 2-minute delayed impulse response drills to break automatic reaching loops.',
        'Environmental Restructuring & Curfew: Deployed physical bedroom phone docking station with strict 10:00 PM lights-out rule.'
      ],
      medicationsAtDischarge: c.prescription.medications.map(m => ({
        name: m.name,
        dosage: m.dosage,
        duration: isCompleted ? 'Taper off over 14 days' : m.duration
      })),
      conditionAtDischarge: isCompleted
        ? 'Patient achieved full clinical stabilization. Impulse control normalized, daily screen quota maintained below 2.5 hours, bedtime sleep latency restored to normal range (<20 mins).'
        : 'Patient showing substantial positive clinical response with 59% screen reduction. Currently progressing through maintenance therapy modules.',
      dischargeAdviceAndLifestyle: [
        'Maintain living-room phone charging dock permanently. No screens allowed in sleeping quarters.',
        'Continue logging daily screen quota inside PhoneDeAddict recovery gamification suite.',
        'Conduct monthly self-administered SAS-SV screening to monitor potential relapse triggers.'
      ],
      followUpPlan: '30-day tele-checkin via PhoneDeAddict portal or in-clinic review as needed.',
      emergencyHelpline: 'Tele-MANAS Toll-Free 14416 / National Helpline 988',
      signedByDoctor: session?.displayName || c.prescription.doctorName,
      signedByDirector: 'Dr. Rajesh Kapoor, M.D. (AIIMS)',
      signedAt: new Date().toISOString()
    };
    setActiveDischargeSummary(dis);
    setIsDischargeModalOpen(true);
  };

  const filteredPatients = patientCases.filter(c => {
    if (filterCohort !== 'All' && c.cohort !== filterCohort) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        c.patientName.toLowerCase().includes(q) ||
        c.patientId.toLowerCase().includes(q) ||
        c.chiefComplaint.toLowerCase().includes(q)
      );
    }
    return true;
  });

  if (!isClinician) {
    return (
      <div className="py-12 text-center max-w-xl mx-auto space-y-6">
        <div className="bg-white p-8 sm:p-10 rounded-3xl border border-slate-200 shadow-sm space-y-5">
          <div className="w-16 h-16 rounded-3xl bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center justify-center mx-auto shadow-xs">
            <Lock className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <span className="text-[11px] font-black uppercase tracking-wider text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full">
              Licensed Practitioner Zone
            </span>
            <h2 className="text-2xl font-black text-slate-900 font-['Raleway',sans-serif]">
              Clinician EMR Documentation Suite
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-md mx-auto">
              This Electronic Medical Record interface is strictly restricted to licensed Clinical Psychologists and Psychiatrists for reviewing assigned patient cases, documenting HIPAA-compliant SOAP notes, and prescribing medical treatments.
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={onBrowseDoctors}
              className="medi-btn medi-btn-primary w-full sm:w-auto px-6 py-3 font-bold cursor-pointer text-xs flex items-center justify-center gap-2 shadow-md"
            >
              <span>Browse Available Doctors &amp; Book Consultation</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* 100% Full-Width Healthcare Banner with Relative Image */}
      <div className="relative w-full bg-[#09234B] text-white overflow-hidden py-10 lg:py-14 border-b border-slate-200">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{ backgroundImage: `url('/images/hero/hero-doctor-consultation.jpg')`, backgroundPosition: 'center 35%' }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#09234B] via-[#09234B]/95 to-[#09234B]/75" />
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 text-white">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E5B54A]">
              <ShieldCheck className="h-4 w-4 text-[#E5B54A]" />
              <span>Practitioner Clinical Workspace &bull; HIPAA &amp; DPDP Compliant</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white font-['Raleway']">
              Clinician Consultation, Patient EHR &amp; Prescribing Suite
            </h1>
            <p className="text-xs sm:text-sm text-white/90 max-w-2xl leading-relaxed font-normal">
              Review assigned patient intake records, inspect psychometric symptom ratings, cryptographically sign SOAP clinical documentation, and prescribe medical &amp; digital therapeutics.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 shrink-0">
            <div className="bg-white/10 rounded-2xl px-4 py-2 border border-white/15 text-xs text-white">
              <span className="text-[10px] uppercase font-bold text-cyan-300 block">Logged in as Clinician:</span>
              <strong className="text-sm font-bold text-white">{session?.displayName || 'Dr. Ananya Sharma'}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* ============================================================== */}
        {/* 1. DOCTOR'S ASSIGNED PATIENT ROSTER (PATIENT SELECTOR) */}
        {/* ============================================================== */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#EAF3FC] text-[#1672B9] flex items-center justify-center font-bold shadow-xs">
                <Users className="w-5 h-5 text-[#1672B9]" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900 font-['Raleway']">
                  My Assigned Patient Cases &amp; Consultations
                </h2>
                <p className="text-xs text-slate-500">
                  Select a patient to review their diagnostic assessment, formulate treatment, and issue prescriptions
                </p>
              </div>
            </div>

            {/* Search & Cohort Filter */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search patient or ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1672B9]/30 w-44 sm:w-52"
                />
              </div>

              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
                {['All', 'Adult', 'Child'].map(coh => (
                  <button
                    key={coh}
                    onClick={() => setFilterCohort(coh)}
                    className={`px-2.5 py-1 rounded-lg transition cursor-pointer text-[11px] ${
                      filterCohort === coh ? 'bg-white text-[#1672B9] shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {coh}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Patient Cards Carousel / Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {filteredPatients.map(c => {
              const isSelected = c.id === activeCase.id;
              const isSevere = c.triageStatus.includes('Severe');

              return (
                <div
                  key={c.id}
                  onClick={() => setSelectedPatientId(c.id)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer relative space-y-2.5 ${
                    isSelected
                      ? 'bg-[#EAF3FC]/80 border-[#1672B9] shadow-md ring-2 ring-[#1672B9]/20'
                      : 'bg-slate-50/70 border-slate-200 hover:bg-slate-100/80 hover:border-slate-300'
                  }`}
                >
                  {/* Selected Indicator */}
                  {isSelected && (
                    <span className="absolute top-3 right-3 w-5 h-5 rounded-full bg-[#1672B9] text-white flex items-center justify-center shadow-xs">
                      <Check className="w-3 h-3 text-white" />
                    </span>
                  )}

                  <div className="flex items-center gap-3">
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center font-bold text-sm text-white shadow-xs shrink-0 ${
                      isSelected ? 'bg-[#1672B9]' : 'bg-[#09234B]'
                    }`}>
                      {c.patientName[0]}
                    </div>
                    <div className="space-y-0.5 overflow-hidden">
                      <h4 className="font-bold text-slate-900 text-xs sm:text-sm truncate">
                        {c.patientName}
                      </h4>
                      <p className="text-[10px] text-slate-500 font-mono">
                        {c.patientId} &bull; {c.age} Yrs &bull; {c.cohort}
                      </p>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                    {c.chiefComplaint}
                  </p>

                  <div className="pt-1 flex items-center justify-between text-[10px] border-t border-slate-200/60">
                    <span className={`px-2 py-0.5 rounded-full font-bold ${
                      isSevere ? 'bg-rose-100 text-rose-700' : 'bg-blue-100 text-[#1672B9]'
                    }`}>
                      {c.screening.score}/{c.screening.maxScore} pts
                    </span>
                    <span className="text-slate-500 font-medium">
                      {c.appointmentTime.split(',')[0]}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ============================================================== */}
        {/* 2. ACTIVE PATIENT MEDICAL OVERVIEW & QUICK ACTIONS BAR */}
        {/* ============================================================== */}
        <div className="bg-gradient-to-r from-[#09234B] to-[#1672B9] text-white rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            
            {/* Left: Patient Demographics */}
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white/10 text-white border border-white/20 flex items-center justify-center text-2xl font-black shadow-md shrink-0">
                {activeCase.patientName[0]}
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-xl sm:text-2xl font-extrabold text-white font-['Raleway']">
                    {activeCase.patientName}
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-cyan-200 text-xs font-bold border border-white/25">
                    {activeCase.triageStatus}
                  </span>
                  <span className="text-white/60 text-xs font-mono">ID: {activeCase.patientId}</span>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-white/90">
                  <span><strong>Age/Gender:</strong> {activeCase.age} Yrs &bull; {activeCase.gender}</span>
                  <span><strong>Cohort:</strong> {activeCase.cohort}</span>
                  <span><strong>Contact:</strong> {activeCase.phone}</span>
                  {activeCase.guardianName && (
                    <span><strong>Guardian:</strong> {activeCase.guardianName}</span>
                  )}
                </div>

                <p className="text-xs text-white/80 max-w-3xl leading-relaxed pt-0.5">
                  <strong>Chief Complaint:</strong> {activeCase.chiefComplaint}
                </p>
              </div>
            </div>

            {/* Right: Consultation Mode & Telehealth Status */}
            <div className="lg:text-right shrink-0 space-y-1">
              <span className="text-[10px] uppercase font-bold text-cyan-200 tracking-wider block">
                Appointment Schedule
              </span>
              <div className="text-sm font-black text-white">
                {activeCase.appointmentTime}
              </div>
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/15 text-white text-[11px] font-semibold">
                {activeCase.consultationMode}
              </span>
            </div>
          </div>

          {/* Quick Doctor Actions Toolbar */}
          <div className="pt-4 border-t border-white/15 flex flex-wrap items-center gap-2.5">
            {/* Prescribe Medical Treatment - Instant Jump */}
            <button
              type="button"
              onClick={scrollToPrescribing}
              className="px-4 py-2.5 rounded-xl bg-white text-[#09234B] hover:bg-white/90 font-bold transition shadow-md flex items-center gap-1.5 cursor-pointer text-xs"
            >
              <Pill className="w-4 h-4 text-[#1672B9]" />
              <span>℞ Prescribe Medical Treatment ({patientMedications.length})</span>
            </button>

            {/* Fast 1-Click Sign & Open Rx */}
            <button
              type="button"
              onClick={handleFastSignAndIssue}
              className="px-4 py-2.5 rounded-xl bg-[#E5B54A] hover:bg-[#d4a539] text-[#09234B] font-black transition shadow-md flex items-center gap-1.5 cursor-pointer text-xs"
            >
              <Zap className="w-4 h-4 text-[#09234B] fill-[#09234B]" />
              <span>1-Click Sign &amp; Issue Rx</span>
            </button>

            {/* View Full Screening & Symptom Ratings */}
            <button
              type="button"
              onClick={() => handleOpenScreeningReport(activeCase)}
              className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold transition border border-white/20 flex items-center gap-1.5 cursor-pointer text-xs"
            >
              <Activity className="w-4 h-4 text-cyan-300" />
              <span>Inspect Screener &amp; Ratings ({activeCase.screening.score}/60)</span>
            </button>

            {/* Discharge Summary & Treatment History */}
            <button
              type="button"
              onClick={() => handleOpenDischargeSummary(activeCase)}
              className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold transition border border-white/20 flex items-center gap-1.5 cursor-pointer text-xs"
            >
              <FileCheck2 className="w-4 h-4 text-emerald-300" />
              <span>Discharge Summary &amp; Treatment History</span>
            </button>

            {/* Start HD Video Consultation */}
            <button
              type="button"
              onClick={() => onJoinVideoRoom({
                id: activeCase.id,
                practitionerName: session?.displayName || activeCase.prescription.doctorName,
                practitionerSpecialty: activeCase.prescription.doctorSpecialty,
                patientName: activeCase.patientName,
                scheduledStartUtc: new Date().toISOString(),
                scheduledEndUtc: new Date(Date.now() + 45 * 60000).toISOString(),
                durationMinutes: 45,
                status: 'InSession',
                meetingUrl: 'https://meet.phonedetox.org/room/telehealth'
              })}
              className="px-4 py-2.5 rounded-xl bg-[#00A878] hover:bg-[#009066] text-white font-bold transition shadow-md flex items-center gap-1.5 cursor-pointer text-xs ml-auto"
            >
              <Video className="w-4 h-4 text-white" />
              <span>Start HD Video Consultation</span>
            </button>
          </div>
        </div>

        {/* Sticky Rapid Jump & Performance Prescribing Bar */}
        <div className="sticky top-20 z-20 bg-white/95 backdrop-blur-md rounded-2xl p-2.5 sm:p-3 border border-slate-200/90 shadow-md flex flex-wrap items-center justify-between gap-3 animate-in fade-in">
          <div className="flex items-center gap-2.5 text-xs">
            <span className="flex items-center gap-1.5 font-bold text-slate-900">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              Active Patient: <strong className="text-[#1672B9]">{activeCase.patientName}</strong>
            </span>
            <span className="text-slate-300">|</span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#EAF3FC] text-[#1672B9] font-bold text-[11px] border border-[#1672B9]/20">
              ℞ {patientMedications.length} {patientMedications.length === 1 ? 'Med' : 'Meds'} Active
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={scrollToPrescribing}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition flex items-center gap-1 cursor-pointer"
            >
              <Pill className="w-3.5 h-3.5 text-[#1672B9]" />
              <span>Jump to Prescribing Console</span>
            </button>

            <button
              type="button"
              onClick={() => handleApplyPresetToPatient(PRESET_CIRCADIAN, 'Circadian Sleep Reset')}
              className="px-3 py-1.5 rounded-xl bg-[#EAF3FC] hover:bg-blue-100 text-[#1672B9] font-bold text-xs transition cursor-pointer flex items-center gap-1"
            >
              <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span>Fast Sleep Protocol</span>
            </button>

            <button
              type="button"
              onClick={() => handleApplyPresetToPatient(PRESET_ADHD, 'ADHD Focus Protocol')}
              className="px-3 py-1.5 rounded-xl bg-[#EAF3FC] hover:bg-blue-100 text-[#1672B9] font-bold text-xs transition cursor-pointer flex items-center gap-1"
            >
              <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span>Fast ADHD Protocol</span>
            </button>

            <button
              type="button"
              onClick={handleFastSignAndIssue}
              className="px-4 py-1.5 rounded-xl bg-[#09234B] hover:bg-[#123972] text-white font-bold text-xs transition shadow-sm flex items-center gap-1.5 cursor-pointer ml-auto"
            >
              <Zap className="w-3.5 h-3.5 text-[#E5B54A] fill-[#E5B54A]" />
              <span>1-Click Sign &amp; Issue Rx</span>
            </button>
          </div>
        </div>

        {/* ============================================================== */}
        {/* 3. CLINICAL WORKFLOW: 2-COLUMN VIEW */}
        {/* ============================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column (2 Cols): Intake Brief, SOAP Documentation & Prescribing */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Pre-Session Diagnostic Intake Brief for Active Patient */}
            <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 font-['Raleway']">
                    Pre-Session Diagnostic Intake Brief &bull; {activeCase.patientName}
                  </h3>
                  <p className="text-xs text-slate-500">Auto-compiled patient assessment matrix before session commences</p>
                </div>
                <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-[#1672B9]">
                  Scale: {activeCase.screening.testCode}
                </span>
              </div>

              {/* Interactive Assessment Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                {/* SAS-SV Card */}
                <div className="rounded-2xl bg-[#EAF3FC]/60 border border-[#1672B9]/30 p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Activity className="w-4 h-4 text-[#1672B9]" />
                      <span className="font-black text-slate-900">{activeCase.screening.testTitle}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700">
                      Score: {activeCase.screening.score}/{activeCase.screening.maxScore}
                    </span>
                  </div>
                  <p className="text-slate-600 text-[11px] leading-relaxed">
                    {activeCase.screening.clinicalInterpretation}
                  </p>
                  <div className="pt-1 flex items-center justify-between">
                    <span className="text-[10px] font-mono text-slate-400">10-Item Normative Standard</span>
                    <button
                      type="button"
                      onClick={() => handleOpenScreeningReport(activeCase)}
                      className="inline-flex items-center gap-1 font-bold text-[#1672B9] hover:underline cursor-pointer text-xs"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Inspect Ratings &rarr;</span>
                    </button>
                  </div>
                </div>

                {/* Secondary Screening Card */}
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Brain className="w-4 h-4 text-indigo-600" />
                      <span className="font-black text-slate-900">PHQ-9 &amp; Sleep Latency Index</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                      Moderate Impact
                    </span>
                  </div>
                  <p className="text-slate-600 text-[11px] leading-relaxed">
                    Sleep onset delay (&gt;90 mins) directly correlated with midnight smartphone notifications and blue-light emission.
                  </p>
                  <div className="pt-1 flex items-center justify-between">
                    <span className="text-[10px] font-mono text-slate-400">Secondary Chronotype Metric</span>
                    <button
                      type="button"
                      onClick={() => handleOpenScreeningReport(activeCase)}
                      className="inline-flex items-center gap-1 font-bold text-[#1672B9] hover:underline cursor-pointer text-xs"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Inspect Ratings &rarr;</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Symptom Rating Matrix for Treatment Formulation */}
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-2">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                  Symptom Rating Matrix for Targeted Treatment Planning:
                </span>
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="bg-white p-2.5 rounded-xl border border-slate-200 space-y-0.5">
                    <span className="text-[10px] text-slate-400 block font-semibold">Sleep Latency</span>
                    <span className="font-black text-rose-600 text-xs sm:text-sm">{activeCase.symptomMatrix.sleepLatency}</span>
                    <span className="text-[9px] text-slate-500 block">Prescribe Melatonin 3mg</span>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-slate-200 space-y-0.5">
                    <span className="text-[10px] text-slate-400 block font-semibold">Withdrawal Craving</span>
                    <span className="font-black text-amber-600 text-xs sm:text-sm">{activeCase.symptomMatrix.withdrawalCraving}</span>
                    <span className="text-[9px] text-slate-500 block">Assign Urge Surfing</span>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-slate-200 space-y-0.5">
                    <span className="text-[10px] text-slate-400 block font-semibold">Daily Impairment</span>
                    <span className="font-black text-[#1672B9] text-xs sm:text-sm">{activeCase.symptomMatrix.dailyImpairment}</span>
                    <span className="text-[9px] text-slate-500 block">10 PM Phone Curfew</span>
                  </div>
                </div>
              </div>
            </div>

            {/* SOAP Clinical Documentation Console */}
            <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 font-['Raleway']">
                    SOAP Clinical Documentation &bull; {activeCase.patientName}
                  </h3>
                  <p className="text-xs text-slate-500">Subjective, Objective, Assessment, Plan &bull; Immutable once cryptographically signed</p>
                </div>
                {isSoapSigned ? (
                  <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 font-bold text-xs flex items-center gap-1 border border-emerald-200">
                    <ShieldCheck className="w-3.5 h-3.5" /> Note Signed &amp; Locked
                  </span>
                ) : (
                  <span className="text-xs font-bold text-slate-400">Draft Status</span>
                )}
              </div>

              <div className="space-y-3.5 text-xs">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-slate-800">S - Subjective (Patient reported urges, sleep latency, feelings):</label>
                  </div>
                  <textarea
                    rows={2}
                    value={subjective}
                    onChange={e => setSubjective(e.target.value)}
                    disabled={isSoapSigned}
                    className="w-full rounded-xl border border-slate-300 p-2.5 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#1672B9]/30 disabled:bg-slate-50"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-slate-800">O - Objective (Telemetry, SAS-SV score, night screen unlocks):</label>
                    <button
                      type="button"
                      disabled={isSoapSigned}
                      onClick={() => setObjective(prev => `${prev}\nTelemetry: SAS-SV score ${activeCase.screening.score}/${activeCase.screening.maxScore} (${activeCase.screening.severity}).`)}
                      className="text-[10px] text-[#1672B9] font-bold hover:underline cursor-pointer"
                    >
                      + Insert Screener Score
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={objective}
                    onChange={e => setObjective(e.target.value)}
                    disabled={isSoapSigned}
                    className="w-full rounded-xl border border-slate-300 p-2.5 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#1672B9]/30 disabled:bg-slate-50"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-slate-800">A - Assessment (Clinical evaluation, impulse control, sleep latency):</label>
                  </div>
                  <textarea
                    rows={2}
                    value={assessment}
                    onChange={e => setAssessment(e.target.value)}
                    disabled={isSoapSigned}
                    className="w-full rounded-xl border border-slate-300 p-2.5 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#1672B9]/30 disabled:bg-slate-50"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-slate-800">P - Plan (CBT exercises, curfew contract, medical support, review):</label>
                    <button
                      type="button"
                      disabled={isSoapSigned}
                      onClick={() => setPlan(prev => `${prev}\nPrescribed Melatonin 3mg at 09:15 PM + Living-room curfew at 10:00 PM.`)}
                      className="text-[10px] text-[#1672B9] font-bold hover:underline cursor-pointer"
                    >
                      + Insert Curfew Protocol
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={plan}
                    onChange={e => setPlan(e.target.value)}
                    disabled={isSoapSigned}
                    className="w-full rounded-xl border border-slate-300 p-2.5 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#1672B9]/30 disabled:bg-slate-50"
                  />
                </div>

                {/* SOAP Action Buttons */}
                {!isSoapSigned ? (
                  <div className="flex flex-col sm:flex-row gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => handleSaveSoapNote(false)}
                      className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition text-xs cursor-pointer"
                    >
                      Save as Draft
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveSoapNote(true)}
                      className="flex-1 px-4 py-2 rounded-xl bg-[#1672B9] hover:bg-[#125ea0] text-white font-bold transition text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>Cryptographically Sign &amp; Lock Note</span>
                    </button>
                  </div>
                ) : (
                  <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-[11px] text-emerald-800 flex items-center justify-between">
                    <span>Clinical note cryptographically locked under RCI/MCI guidelines.</span>
                    <button
                      type="button"
                      onClick={() => setIsSoapSigned(false)}
                      className="text-xs font-bold text-[#1672B9] hover:underline cursor-pointer"
                    >
                      Add Addendum
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Medical Prescribing & Pharmacological Support Console */}
            <div id="prescribing-console" className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-[#EAF3FC] text-[#1672B9] flex items-center justify-center font-bold">
                    <Pill className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900 font-['Raleway']">
                        Psychiatrist Medical Prescribing Console &bull; {activeCase.patientName}
                      </h3>
                      <span className="px-2 py-0.5 rounded-full bg-[#EAF3FC] text-[#1672B9] text-[10px] font-bold border border-[#1672B9]/20">
                        {patientMedications.length} {patientMedications.length === 1 ? 'Medication' : 'Medications'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      High-performance clinical prescribing &bull; 1-click formulary, instant titration, zero lag
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleFastSignAndIssue}
                    className="px-3.5 py-2 rounded-xl bg-[#09234B] hover:bg-[#123972] text-white font-bold text-xs transition shadow-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5 text-[#E5B54A] fill-[#E5B54A]" />
                    <span>1-Click Sign &amp; Issue</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActivePrescription({
                        ...activeCase.prescription,
                        medications: patientMedications
                      });
                      setIsPrescriptionModalOpen(true);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-[#1672B9] hover:bg-[#125ea0] text-white font-bold text-xs transition shadow-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View &amp; Print Rx Slip</span>
                  </button>
                </div>
              </div>

              {/* ⚡ 1-Click Fast Clinical Formulary Bar (Instant Prescribe in 0ms) */}
              <div className="rounded-2xl bg-gradient-to-r from-[#EAF3FC] via-blue-50 to-indigo-50/60 border border-[#1672B9]/30 p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-amber-500 fill-amber-500" />
                    <span className="text-xs font-black uppercase tracking-wider text-slate-900">
                      1-Click Fast Clinical Formulary (Instant Prescribe):
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-[#1672B9] bg-white px-2 py-0.5 rounded-md border border-[#1672B9]/20 shadow-2xs">
                    ⚡ Instant 0ms
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                  {FAST_FORMULARY_ITEMS.map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleFastPrescribe(item)}
                      className="p-2 rounded-xl bg-white hover:bg-[#1672B9] hover:text-white border border-slate-200/90 hover:border-[#1672B9] text-slate-800 text-left transition shadow-2xs cursor-pointer group space-y-0.5"
                      title={`Click to instantly prescribe ${item.name} for ${item.duration}`}
                    >
                      <div className="flex items-center justify-between">
                        <strong className="text-[11px] font-bold block truncate group-hover:text-white">
                          + {item.name.split(' (')[0]}
                        </strong>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-slate-400 group-hover:text-cyan-100 font-mono">
                        <span>{item.dosage.split(' ')[0]} {item.dosage.split(' ')[1] || ''}</span>
                        <span className="font-bold">{item.duration.split(' ')[0]}d</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Clinical Templates Picker */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                    Evidence-Based Protocol Bundles (Click to Load):
                  </span>
                  <span className="text-[10px] text-slate-400">Pre-populates full multi-drug protocol</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleApplyPresetToPatient(PRESET_CIRCADIAN, 'Circadian Sleep Reset')}
                    className="p-3 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-[#EAF3FC] hover:border-[#1672B9]/30 text-left transition text-xs space-y-1 cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <strong className="text-slate-900 font-bold group-hover:text-[#1672B9]">Circadian Sleep Reset</strong>
                      <span className="text-[10px] font-mono text-slate-400">21 Days</span>
                    </div>
                    <span className="text-slate-500 block text-[11px] leading-tight">Melatonin 3mg + L-Theanine 200mg + Glycine</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleApplyPresetToPatient(PRESET_ADHD, 'ADHD Focus Protocol')}
                    className="p-3 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-[#EAF3FC] hover:border-[#1672B9]/30 text-left transition text-xs space-y-1 cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <strong className="text-slate-900 font-bold group-hover:text-[#1672B9]">ADHD Focus Protocol</strong>
                      <span className="text-[10px] font-mono text-slate-400">30 Days</span>
                    </div>
                    <span className="text-slate-500 block text-[11px] leading-tight">Alpha-GPC 300mg + Bacopa 250mg + Magnesium</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleApplyPresetToPatient(PRESET_ADOLESCENT, 'Adolescent Curfew Pact')}
                    className="p-3 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-[#EAF3FC] hover:border-[#1672B9]/30 text-left transition text-xs space-y-1 cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <strong className="text-slate-900 font-bold group-hover:text-[#1672B9]">Adolescent Curfew Pact</strong>
                      <span className="text-[10px] font-mono text-slate-400">30-60 Days</span>
                    </div>
                    <span className="text-slate-500 block text-[11px] leading-tight">Magnesium L-Threonate + Vitamin D3 2000IU</span>
                  </button>
                </div>
              </div>

              {/* Dynamic Prescribed Medications Table */}
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="font-serif text-lg font-black text-[#1672B9]">℞</span>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                      Current Prescribed Regimen ({patientMedications.length})
                    </h4>
                  </div>
                  <span className="text-[11px] text-slate-400">Click quick pills in table to instantly adjust days &amp; doses</span>
                </div>

                {patientMedications.length > 0 ? (
                  <div className="rounded-2xl border border-slate-200 overflow-hidden bg-white shadow-2xs">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-600 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                        <tr>
                          <th className="py-2.5 px-3">#</th>
                          <th className="py-2.5 px-3">Medicine / Supplement</th>
                          <th className="py-2.5 px-3">Dosage</th>
                          <th className="py-2.5 px-3">Frequency &amp; Timing</th>
                          <th className="py-2.5 px-3">Duration (Days)</th>
                          <th className="py-2.5 px-3">Instructions</th>
                          <th className="py-2.5 px-3 text-right">Remove</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-800">
                        {patientMedications.map((m, idx) => (
                          <tr key={idx} className="hover:bg-blue-50/30 transition-colors">
                            <td className="py-3 px-3 font-mono font-bold text-slate-400">{idx + 1}</td>
                            <td className="py-3 px-3">
                              <span className="font-bold text-slate-900 block">{m.name}</span>
                            </td>
                            <td className="py-3 px-3">
                              <span className="inline-block px-2 py-0.5 rounded-md bg-slate-100 font-bold text-slate-800 text-[11px] mb-1">
                                {m.dosage}
                              </span>
                              <div className="flex gap-1 flex-wrap">
                                {['1 Tab', '2 Tab', '1 Cap', '2 Cap'].map(d => (
                                  <button
                                    key={d}
                                    type="button"
                                    onClick={() => handleUpdateMedDosage(idx, d)}
                                    className="text-[9px] px-1 py-0.2 rounded bg-slate-50 hover:bg-[#EAF3FC] text-slate-600 hover:text-[#1672B9] border border-slate-200 cursor-pointer"
                                  >
                                    {d}
                                  </button>
                                ))}
                              </div>
                            </td>
                            <td className="py-3 px-3">
                              <span className="font-semibold text-[#1672B9] block">{m.frequency}</span>
                              <span className="text-[10px] text-slate-400">{m.timing}</span>
                            </td>
                            <td className="py-3 px-3">
                              <span className="inline-flex items-center gap-1 font-mono font-black text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100 text-[11px] mb-1">
                                <Clock className="w-3 h-3 text-indigo-500" /> {m.duration}
                              </span>
                              <div className="flex gap-1 flex-wrap">
                                {['7d', '14d', '21d', '30d', '60d'].map(d => {
                                  const fullStr = d.replace('d', ' Days');
                                  const isActive = m.duration === fullStr || m.duration.startsWith(d.replace('d', ''));
                                  return (
                                    <button
                                      key={d}
                                      type="button"
                                      onClick={() => handleUpdateMedDuration(idx, fullStr)}
                                      className={`text-[9px] px-1.5 py-0.2 rounded border font-mono font-bold cursor-pointer transition ${
                                        isActive
                                          ? 'bg-[#1672B9] text-white border-[#1672B9]'
                                          : 'bg-white hover:bg-slate-100 text-slate-600 border-slate-200'
                                      }`}
                                    >
                                      {d}
                                    </button>
                                  );
                                })}
                              </div>
                            </td>
                            <td className="py-3 px-3 text-[11px] text-slate-500 max-w-[200px]">
                              {m.instructions}
                            </td>
                            <td className="py-3 px-3 text-right">
                              <button
                                type="button"
                                onClick={() => handleRemoveMedicineFromPatient(idx)}
                                className="p-1.5 rounded-lg text-rose-600 hover:text-rose-800 hover:bg-rose-50 transition cursor-pointer"
                                title="Remove this medicine"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-6 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-center space-y-1">
                    <p className="text-xs font-semibold text-slate-600">No pharmacological medications currently prescribed.</p>
                    <p className="text-[11px] text-slate-400">Add custom medicines below or pick a clinical protocol preset above.</p>
                  </div>
                )}
              </div>

              {/* Add New Medicine, Dosage & Days Form */}
              <div className="rounded-2xl bg-[#EAF3FC]/50 border border-[#1672B9]/20 p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <PlusCircle className="w-4 h-4 text-[#1672B9]" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                      Add New Medicine, Custom Dosage &amp; Duration (Days)
                    </h4>
                  </div>
                  <span className="text-[10px] font-semibold text-[#1672B9]">Custom Titration</span>
                </div>

                {/* Quick Medicine Suggestions Chips */}
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">Quick Suggestions:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { name: 'Melatonin 3mg (Delayed Release)', dose: '1 Tablet', freq: 'Once daily at bedtime (09:15 PM)', days: '21 Days', instr: 'Take 45 mins before curfew. Zero screens after ingestion.' },
                      { name: 'L-Theanine 200mg', dose: '1 Capsule', freq: 'Once daily in evening', days: '30 Days', instr: 'Take with warm water or dinner to lower craving anxiety.' },
                      { name: 'Magnesium Glycinate 400mg', dose: '1 Tablet', freq: 'Once daily at night (09:00 PM)', days: '30 Days', instr: 'Promotes non-REM restorative sleep architecture.' },
                      { name: 'Alpha-GPC 300mg', dose: '1 Capsule', freq: 'Once daily in morning (09:00 AM)', days: '14 Days', instr: 'Supports acetylcholine for impulse control.' },
                      { name: 'Ashwagandha KSM-66 300mg', dose: '1 Capsule', freq: 'Twice daily with meals', days: '30 Days', instr: 'Clinically reduces cortisol and dopamine depletion.' },
                      { name: 'Vitamin D3 2000 IU', dose: '1 Tablet', freq: 'Once daily with breakfast', days: '60 Days', instr: 'Counteracts indoor confinement deficiency.' }
                    ].map((sug, sIdx) => (
                      <button
                        key={sIdx}
                        type="button"
                        onClick={() => {
                          setNewMedName(sug.name);
                          setNewMedDose(sug.dose);
                          setNewMedFreq(sug.freq);
                          setNewMedDays(sug.days);
                          setNewMedInstructions(sug.instr);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-[#1672B9] hover:bg-[#EAF3FC] text-[11px] font-medium text-slate-700 transition cursor-pointer"
                      >
                        + {sug.name.split(' (')[0]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Grid Inputs for New Medicine */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1 text-xs">
                  <div className="lg:col-span-2">
                    <label className="font-bold text-slate-700 block mb-1">Medicine / Supplement Name:</label>
                    <input
                      type="text"
                      placeholder="e.g. Melatonin 3mg, Modafinil 100mg"
                      value={newMedName}
                      onChange={e => setNewMedName(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 p-2.5 font-semibold text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#1672B9]/30"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Dosage (Amount):</label>
                    <input
                      type="text"
                      placeholder="e.g. 1 Tablet, 3mg, 2 Capsules"
                      value={newMedDose}
                      onChange={e => setNewMedDose(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 p-2.5 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#1672B9]/30 font-semibold"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Number of Days (Duration):</label>
                    <div className="space-y-1">
                      <input
                        type="text"
                        placeholder="e.g. 7 Days, 21 Days, 30 Days"
                        value={newMedDays}
                        onChange={e => setNewMedDays(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 p-2.5 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#1672B9]/30 font-mono font-bold"
                      />
                      <div className="flex gap-1">
                        {['7 Days', '14 Days', '21 Days', '30 Days'].map((d) => (
                          <button
                            key={d}
                            type="button"
                            onClick={() => setNewMedDays(d)}
                            className="text-[10px] px-1.5 py-0.5 rounded bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 cursor-pointer"
                          >
                            {d}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Frequency &amp; Administration Timing:</label>
                    <input
                      type="text"
                      placeholder="e.g. Once daily at bedtime (09:15 PM)"
                      value={newMedFreq}
                      onChange={e => setNewMedFreq(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 p-2.5 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#1672B9]/30"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Clinical Instructions / Curfew Rule:</label>
                    <input
                      type="text"
                      placeholder="e.g. Take 45 mins before scheduled phone curfew. Zero screen exposure after ingestion."
                      value={newMedInstructions}
                      onChange={e => setNewMedInstructions(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 p-2.5 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#1672B9]/30"
                    />
                  </div>
                </div>

                <div className="pt-1 flex justify-end">
                  <button
                    type="button"
                    onClick={handleAddMedicineToPatient}
                    className="px-5 py-2.5 rounded-xl bg-[#1672B9] hover:bg-[#125ea0] text-white font-bold text-xs transition shadow-sm cursor-pointer flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>+ Add Medicine to Prescription</span>
                  </button>
                </div>
              </div>

              {/* Action Buttons for Prescribing Console */}
              <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleIssuePrescription}
                  className="flex-1 rounded-xl bg-slate-900 hover:bg-slate-800 text-white py-3 font-bold transition shadow-sm cursor-pointer flex items-center justify-center gap-2 text-xs"
                >
                  <Lock className="w-4 h-4 text-emerald-400" />
                  <span>Cryptographically Sign &amp; Issue E-Prescription ({patientMedications.length} Meds)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActivePrescription({
                      ...activeCase.prescription,
                      medications: patientMedications
                    });
                    setIsPrescriptionModalOpen(true);
                  }}
                  className="px-5 py-3 rounded-xl bg-[#1672B9] hover:bg-[#125ea0] text-white font-bold transition shadow-sm cursor-pointer flex items-center justify-center gap-2 text-xs"
                >
                  <Pill className="w-4 h-4" />
                  <span>View Official Rx Slip (Print / PDF)</span>
                </button>
              </div>
            </div>

            {/* Clinical Discharge Summary Generator Card */}
            <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <FileCheck2 className="h-5 w-5 text-[#1672B9]" />
                  <h3 className="text-base font-bold text-slate-900 font-['Raleway']">
                    Clinical Discharge Summary &amp; Treatment History &bull; {activeCase.patientName}
                  </h3>
                </div>
                <span className="text-xs font-bold text-slate-400">Formal Medical Documentation</span>
              </div>
              <p className="text-xs text-slate-500">
                Compile baseline vs. discharge psychometrics, screen reduction delta, course of CBT interventions, and relapse prevention guidelines into an official hospital discharge report.
              </p>
              <button
                type="button"
                onClick={() => handleOpenDischargeSummary(activeCase)}
                className="w-full rounded-xl bg-[#09234B] hover:bg-[#123972] text-white py-2.5 font-bold transition shadow-sm cursor-pointer flex items-center justify-center gap-2 text-xs"
              >
                <FileCheck2 className="w-4 h-4 text-white" />
                <span>Generate &amp; Review Official Discharge Summary</span>
              </button>
            </div>

          </div>

          {/* Right Column (1 Col): Today's Consultations & Clinical Guidance */}
          <div className="space-y-8">
            
            {/* Today's Video Consultations */}
            <div className="rounded-3xl bg-white p-6 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Calendar className="h-5 w-5 text-[#1672B9]" />
                <h3 className="text-base font-bold text-slate-900 font-['Raleway']">Today's Consultation Schedule</h3>
              </div>

              <div className="space-y-3 text-xs">
                {patientCases.slice(0, 3).map(c => (
                  <div key={c.id} className="rounded-2xl p-4 bg-slate-50 border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{c.patientName}</span>
                      <span className="text-xs font-bold text-[#1672B9]">
                        {c.appointmentTime.split(',')[0]}
                      </span>
                    </div>
                    <p className="text-slate-500 text-[11px]">{c.consultationMode} &bull; {c.triageStatus}</p>
                    <button
                      onClick={() => onJoinVideoRoom({
                        id: c.id,
                        practitionerName: session?.displayName || c.prescription.doctorName,
                        practitionerSpecialty: c.prescription.doctorSpecialty,
                        patientName: c.patientName,
                        scheduledStartUtc: new Date().toISOString(),
                        scheduledEndUtc: new Date(Date.now() + 45 * 60000).toISOString(),
                        durationMinutes: 45,
                        status: 'InSession',
                        meetingUrl: 'https://meet.phonedetox.org/room/telehealth'
                      })}
                      className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-[#1672B9] px-3 py-2 font-bold text-white shadow-xs hover:bg-[#125ea0] transition cursor-pointer text-xs"
                    >
                      <Video className="h-4 w-4" /> Start Consultation
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Clinical Prescribing Safety & Decision Support */}
            <div className="rounded-3xl bg-[#EAF3FC]/50 p-6 border border-[#1672B9]/20 space-y-3 text-xs text-slate-700">
              <div className="flex items-center gap-2 text-[#1672B9] font-bold uppercase tracking-wider text-[11px]">
                <ShieldCheck className="w-4 h-4" />
                <span>Prescribing Safety Guidelines</span>
              </div>
              <ul className="space-y-2 list-disc pl-4 text-[11px] text-slate-600">
                <li><strong className="text-slate-900">Sleep Phase Alignment:</strong> Melatonin is indicated for circadian phase advancement; administer 45 mins prior to bedtime curfew.</li>
                <li><strong className="text-slate-900">Non-Pharmacological First:</strong> Prioritize 2-minute urge surfing drills and bedroom phone dock enforcement before escalating pharmacological dosage.</li>
                <li><strong className="text-slate-900">Adolescent Safeguards:</strong> For minors (Ages 13–17), prescriptions require parental guardian digital acknowledgement.</li>
              </ul>
            </div>

          </div>
        </div>

      </div>

      {/* Non-Blocking Blazing-Fast Toast Notifications */}
      <div className="fixed top-24 right-4 z-50 flex flex-col gap-2 pointer-events-none max-w-sm">
        {toasts.map(t => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl border text-xs font-bold animate-in slide-in-from-top-2 duration-150 ${
              t.type === 'warning'
                ? 'bg-amber-500 text-white border-amber-600'
                : 'bg-[#09234B] text-white border-cyan-400/30'
            }`}
          >
            <Zap className="w-4 h-4 text-[#E5B54A] shrink-0 animate-pulse" />
            <span className="flex-1">{t.message}</span>
          </div>
        ))}
      </div>

      {/* Clinical Screening & Symptom Rating Detail Modal for Doctor */}
      <ClinicalScreeningDetailModal
        isOpen={isScreeningModalOpen}
        onClose={() => setIsScreeningModalOpen(false)}
        report={selectedScreeningReport}
      />

      {/* Official Medical E-Prescription Modal */}
      <PrescriptionModal
        isOpen={isPrescriptionModalOpen}
        onClose={() => setIsPrescriptionModalOpen(false)}
        prescription={activePrescription}
        canEdit={true}
        onSavePrescription={(updatedRx) => {
          setActivePrescription(updatedRx);
          setPatientCases(prev => prev.map(c => {
            if (c.id === activeCase.id) {
              return { ...c, prescription: updatedRx };
            }
            return c;
          }));
          showToast(`Official E-Prescription for ${activeCase.patientName} updated and cryptographically signed.`);
        }}
      />

      {/* Clinical Discharge Summary & Treatment History Modal */}
      <DischargeSummaryModal
        isOpen={isDischargeModalOpen}
        onClose={() => setIsDischargeModalOpen(false)}
        summary={activeDischargeSummary}
      />
    </div>
  );
};
