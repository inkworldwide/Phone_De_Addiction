import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import {
  getClinicianConsultations,
  normalizeDoctorName,
  prescribeScreeningsForConsultation,
  prescribeTherapiesForConsultation,
  prescribeLabTestsForConsultation,
  removePrescribedScreening,
  removePrescribedTherapy,
  removePrescribedLabTest,
  recordLabTestResults,
  evaluateLabParameterFlag,
  mergeServerLabOrdersIntoConsultations,
  saveConsultationPrescription,
  subscribeWorkflowStore,
  updateConsultationSoapNote
} from '../api/clinicalWorkflowStore';
import {
  UserSession,
  Practitioner,
  Appointment,
  AssessmentMeta,
  CBTModule,
  MedicalLabTest,
  ClinicalConsultationRecord,
  PrescribedScreeningItem,
  PrescribedLabTestItem,
  MedicalPrescription,
  ClinicalDischargeSummary,
  PrescriptionMedication
} from '../types';
import {
  ShieldCheck,
  Video,
  Calendar,
  Lock,
  PlusCircle,
  Pill,
  Clock,
  ArrowRight,
  Eye,
  Activity,
  FileCheck2,
  Users,
  Search,
  Check,
  Trash2,
  Plus,
  Zap,
  ClipboardList,
  CreditCard,
  Brain,
  FlaskConical,
  Printer
} from 'lucide-react';
import { ClinicalScreeningDetailModal, ScreeningReportData } from '../components/ClinicalScreeningDetailModal';
import { PrescriptionModal } from '../components/PrescriptionModal';
import { DischargeSummaryModal } from '../components/DischargeSummaryModal';
import { DoctorScheduleModal } from '../components/DoctorScheduleModal';
import { RescheduleModal, RescheduleTarget } from '../components/RescheduleModal';
import { LabSummaryReportModal } from '../components/LabSummaryReportModal';
import {
  MED_TYPE_OPTIONS,
  FOOD_TIMING_OPTIONS,
  calculateTotalQuantity,
  formatDoseGridSummary,
  normalizeRxMedication
} from '../utils/prescriptionUtils';

const FALLBACK_THERAPIES: CBTModule[] = [
  {
    id: 'thp-urge-surf',
    moduleCode: 'URGE_SURF',
    title: 'Module 1: The Art of Urge Surfing',
    description: 'Learn how to ride out digital cravings like waves in the ocean without giving in to compulsive phone checking.',
    contentMarkdown: '### Understanding the Craving Wave\nWhen you feel the sudden urge to unlock your phone, your brain is experiencing a dopamine anticipation spike. Urges typically crest within 90 to 120 seconds. If you observe the physical sensations without reacting, the urge subsides naturally.',
    exercisesJson: '[{"id":"ex1","title":"Urge Body Scan","prompt":"Notice where in your body you feel the urge: fingertips, chest, or stomach? Describe it:"}]',
    order: 1,
    progress: 0
  },
  {
    id: 'thp-trigger-id',
    moduleCode: 'TRIGGER_ID',
    title: 'Module 2: Uncovering Your Digital Triggers',
    description: 'Identify the emotional states (HALT: Hungry, Angry, Lonely, Tired) and environments that drive habitual scrolling.',
    contentMarkdown: '### The Trigger-Loop Mechanism\nEvery compulsive check is preceded by a cue: boredom while waiting, anxiety before starting a difficult task, or loneliness late at night.',
    exercisesJson: '[{"id":"ex2","title":"Trigger Journal","prompt":"What was happening right before your last prolonged phone binge?"}]',
    order: 2,
    progress: 0
  },
  {
    id: 'thp-cog-reframe',
    moduleCode: 'COG_REFRAME',
    title: 'Module 3: Cognitive Reframing of FOMO',
    description: 'Transform Fear of Missing Out (FOMO) into Joy of Missing Out (JOMO) through structured cognitive restructuring.',
    contentMarkdown: "### Challenging Automatic Thoughts\n'If I don't reply immediately, people will be angry.' Is this thought 100% true? What is the realistic worst-case scenario?",
    exercisesJson: '[{"id":"ex3","title":"Thought Dispute","prompt":"Write down one catastrophic thought about being unplugged, and dispute it with evidence:"}]',
    order: 3,
    progress: 0
  },
  {
    id: 'thp-habit-redesign',
    moduleCode: 'HABIT_REDESIGN',
    title: 'Module 4: Environmental Habit Architecture',
    description: 'Redesign your physical environment: greyscale display mode, charging outside the bedroom, and friction points.',
    contentMarkdown: '### Friction is Your Ally\nIncrease the friction required to open addicting apps. Turn your screen to greyscale to eliminate visual dopamine rewards.',
    exercisesJson: '[{"id":"ex4","title":"Bedroom Screen-Free Audit","prompt":"Did you set your charger outside the bedroom tonight? (Yes/No)"}]',
    order: 4,
    progress: 0
  },
  {
    id: 'thp-deep-work',
    moduleCode: 'DEEP_WORK',
    title: 'Module 5: Monotropism & Deep Work Conditioning',
    description: 'Rebuild your cognitive stamina and sustained focus using timed distraction-free Deep Work intervals.',
    contentMarkdown: '### Rebuilding Continuous Focus\nMultitasking between apps fragments attention. Monotropic attention—focusing on one single task—trains executive function.',
    exercisesJson: '[{"id":"ex5","title":"25-Minute Focus Sprint","prompt":"Commit to 1 Pomodoro block with zero device checking. Log your accomplishment:"}]',
    order: 5,
    progress: 0
  }
];

interface Props {
  session?: UserSession | null;
  onJoinVideoRoom: (appt: Appointment) => void;
  onBookAndPay?: (practitioner: Practitioner) => void;
  onBrowseDoctors?: () => void;
}

const FALLBACK_ASSESSMENTS: AssessmentMeta[] = [
  {
    id: 'sas-sv',
    code: 'SAS_SV',
    title: 'Smartphone Addiction Scale (SAS-SV)',
    subtitle: 'Short Version for Behavioral Screen Dependency',
    description: 'Validated 10-item clinical screening test measuring smartphone craving, daily disturbance, and withdrawal.',
    clinicalStandard: 'Kwon et al. (2013)',
    targetCohort: 'Teens & Adults',
    estimatedMinutes: 3,
    isActive: true,
    approvalStatus: 'ValidatedClinical',
    questionCount: 10
  },
  {
    id: 'bsmas',
    code: 'BSMAS',
    title: 'Social Media Addiction Screener (BSMAS)',
    subtitle: 'Compulsive Engagement & FOMO Metric',
    description: '6-item Bergen Social Media Addiction Scale evaluating salience, mood modification, tolerance, and relapse.',
    clinicalStandard: 'Andreassen et al.',
    targetCohort: 'Teens & Adults',
    estimatedMinutes: 2,
    isActive: true,
    approvalStatus: 'ValidatedClinical',
    questionCount: 6
  },
  {
    id: 'igds9-sf',
    code: 'IGDS9_SF',
    title: 'Internet Gaming Disorder Screener (IGDS9-SF)',
    subtitle: 'DSM-5 Aligned Gaming Compulsion Metric',
    description: '9-item scale evaluating DSM-5 gaming disorder criteria including loss of control and escapism.',
    clinicalStandard: 'Pontes & Griffiths',
    targetCohort: 'All Cohorts',
    estimatedMinutes: 3,
    isActive: true,
    approvalStatus: 'ValidatedClinical',
    questionCount: 9
  },
  {
    id: 'phq9-gad7',
    code: 'PHQ9_GAD7',
    title: 'Co-Occurring Mental Health Screener (PHQ-9 & GAD-7)',
    subtitle: 'Depression & Generalized Anxiety Clinical Triage',
    description: 'Screens for mood and anxiety co-morbidities with built-in self-harm clinical escalation.',
    clinicalStandard: 'PHQ-9 / GAD-7 Standard',
    targetCohort: 'All Cohorts',
    estimatedMinutes: 4,
    isActive: true,
    approvalStatus: 'ValidatedClinical',
    questionCount: 16
  },
  {
    id: 'cog-asrs',
    code: 'COGNITIVE_ASRS',
    title: 'Cognitive Distraction & Focus Screener',
    subtitle: 'Task-Switching & Executive Function Screen',
    description: 'Evaluates digital brain fog, frequent app toggling, and attention fragmentation.',
    clinicalStandard: 'ASRS Mod',
    targetCohort: 'Adults & Teens',
    estimatedMinutes: 3,
    isActive: true,
    approvalStatus: 'AdaptedDraft',
    questionCount: 6
  }
];

const PRESET_CIRCADIAN: PrescriptionMedication[] = [
  {
    name: 'Melatonin 3mg (Delayed Release)',
    medType: 'Tablets',
    morningDose: '0',
    afternoonDose: '0',
    eveningDose: '0',
    nightDose: '1',
    foodTiming: 'After food',
    totalQty: '21',
    dosage: '1 Tablet (3mg)',
    frequency: 'Night (1)',
    timing: '09:15 PM (45 mins before curfew)',
    duration: '21 Days',
    instructions: 'Zero smartphone exposure after ingestion.'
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
    frequency: 'Morning (1) + Night (1)',
    timing: 'Before meals',
    duration: '30 Days',
    instructions: 'Mitigates dopamine-seeking urges and promotes autonomic calm.'
  }
];

const PRESET_ADHD: PrescriptionMedication[] = [
  {
    name: 'Alpha-GPC 300mg + Bacopa Monnieri 250mg',
    medType: 'Capsule',
    morningDose: '1',
    afternoonDose: '0',
    eveningDose: '0',
    nightDose: '0',
    foodTiming: 'After food',
    totalQty: '30',
    dosage: '1 Capsule',
    frequency: 'Morning (1)',
    timing: '09:00 AM after breakfast',
    duration: '30 Days',
    instructions: 'Cognitive focus support to counteract impulse scrolling.'
  },
  {
    name: 'Magnesium Glycinate 400mg',
    medType: 'Tablets',
    morningDose: '0',
    afternoonDose: '0',
    eveningDose: '0',
    nightDose: '1',
    foodTiming: 'After food',
    totalQty: '21',
    dosage: '1 Tablet',
    frequency: 'Night (1)',
    timing: '09:00 PM before sleep',
    duration: '21 Days',
    instructions: 'Improves slow-wave sleep architecture and restorative rest.'
  }
];

const PRESET_ADOLESCENT: PrescriptionMedication[] = [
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
    frequency: 'Night (1)',
    timing: '08:30 PM after dinner',
    duration: '30 Days',
    instructions: 'Calms night hyperactivity. Enforce living-room phone dock.'
  },
  {
    name: 'Vitamin D3 2000 IU + K2 100mcg',
    medType: 'Tablets',
    morningDose: '1',
    afternoonDose: '0',
    eveningDose: '0',
    nightDose: '0',
    foodTiming: 'After food',
    totalQty: '60',
    dosage: '1 Tablet',
    frequency: 'Morning (1)',
    timing: '08:30 AM after breakfast',
    duration: '60 Days',
    instructions: 'Counteracts indoor deficiency from prolonged screen isolation.'
  }
];

const FAST_FORMULARY_ITEMS = [
  {
    name: 'Melatonin 3mg (Delayed Release)',
    medType: 'Tablets',
    morningDose: '0',
    afternoonDose: '0',
    eveningDose: '0',
    nightDose: '1',
    foodTiming: 'After food',
    totalQty: '21',
    dosage: '1 Tablet (3mg)',
    frequency: 'Night (1)',
    duration: '21 Days',
    instructions: 'Take 45 mins before scheduled curfew.'
  },
  {
    name: 'L-Theanine 200mg',
    medType: 'Capsule',
    morningDose: '1',
    afternoonDose: '0',
    eveningDose: '0',
    nightDose: '1',
    foodTiming: 'Before food',
    totalQty: '60',
    dosage: '1 Capsule (200mg)',
    frequency: 'Morning (1) + Night (1)',
    duration: '30 Days',
    instructions: 'Mitigates dopamine cravings and evening restlessness.'
  },
  {
    name: 'Magnesium Glycinate 400mg',
    medType: 'Tablets',
    morningDose: '0',
    afternoonDose: '0',
    eveningDose: '0',
    nightDose: '1',
    foodTiming: 'After food',
    totalQty: '30',
    dosage: '1 Tablet (400mg)',
    frequency: 'Night (1)',
    duration: '30 Days',
    instructions: 'Promotes deep restorative sleep.'
  },
  {
    name: 'Alpha-GPC 300mg',
    medType: 'Capsule',
    morningDose: '1',
    afternoonDose: '0',
    eveningDose: '0',
    nightDose: '0',
    foodTiming: 'After food',
    totalQty: '14',
    dosage: '1 Capsule (300mg)',
    frequency: 'Morning (1)',
    duration: '14 Days',
    instructions: 'Supports sustained focus during deep work blocks.'
  },
  {
    name: 'Ashwagandha KSM-66 300mg',
    medType: 'Capsule',
    morningDose: '1',
    afternoonDose: '0',
    eveningDose: '0',
    nightDose: '1',
    foodTiming: 'After food',
    totalQty: '60',
    dosage: '1 Capsule (300mg)',
    frequency: 'Morning (1) + Night (1)',
    duration: '30 Days',
    instructions: 'Reduces cortisol and dopamine burnout stress.'
  },
  {
    name: 'Vitamin D3 2000 IU + K2 100mcg',
    medType: 'Tablets',
    morningDose: '1',
    afternoonDose: '0',
    eveningDose: '0',
    nightDose: '0',
    foodTiming: 'After food',
    totalQty: '60',
    dosage: '1 Tablet',
    frequency: 'Morning (1)',
    duration: '60 Days',
    instructions: 'Replenishes deficiency from indoor screen confinement.'
  }
];

function buildPrescriptionTemplate(
  c: ClinicalConsultationRecord,
  medications: PrescriptionMedication[],
  session?: UserSession | null
): MedicalPrescription {
  if (c.prescription) {
    return {
      ...c.prescription,
      medications
    };
  }
  const completedSummary = c.prescribedScreenings
    .filter((s) => s.status === 'Completed')
    .map((s) => `${s.assessmentCode}: ${s.totalScore}/${s.maxScore} (${s.severityLabel || s.severityGrade})`)
    .join('; ');

  return {
    id: `rx-${c.consultationId}`,
    rxNumber: `RX-2026-${c.consultationId.replace(/[^0-9]/g, '').slice(-4) || '9001'}`,
    date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    appointmentId: c.consultationId,
    patientName: c.patientName,
    patientId: c.patientId,
    patientAge: c.patientAge,
    patientGender: c.patientGender,
    doctorName: session?.displayName || c.doctorName,
    doctorSpecialty: c.doctorSpecialty,
    doctorLicense: c.doctorLicense || 'RCI-ND-2024-884',
    doctorHospitalClinic: 'PhoneDeAddict Digital Behavioral Health Hospital',
    hospitalAddress: '#76/C, Indiranagar Wellness Block, Bengaluru - 560038',
    hospitalPhone: '(011) 14416 / +91 98765 01000',
    chiefComplaints: c.chiefComplaint,
    clinicalDiagnosis: completedSummary
      ? `ICD-10 F63.89 Behavioral Screen Dependency (${completedSummary})`
      : 'ICD-10 F63.89 Compulsive Smartphone & Screen Dependency; G47.20 Circadian Sleep Phase Delay',
    medications,
    digitalTherapeutics: [
      {
        intervention: 'Hardware Screen Curfew & Charging Station',
        schedule: '10:00 PM to 07:00 AM daily',
        instructions: 'Place smartphone in living room dock prior to bedtime. Bedroom strictly screen-free.'
      },
      {
        intervention: '2-Minute Urge Surfing Meditation Drill',
        schedule: 'PRN (Whenever craving arises)',
        instructions: 'Practice 120 seconds of mindful breathing before unlocking device.'
      }
    ],
    generalAdvice: [
      'Enable Monochromatic (Grayscale) display mode during evening hours.',
      'Disable non-human algorithmic push notifications.',
      'Complete daily screen-quota check-in inside your patient recovery portal.'
    ],
    nextFollowUp: '14 Days from date of consultation',
    digitalSignature: `SIG_${c.doctorLicense || 'RCI'}_${c.consultationId}`,
    signedAt: new Date().toISOString()
  };
}

export const ClinicianPortalView: React.FC<Props> = ({
  session,
  onJoinVideoRoom,
  onBrowseDoctors
}) => {
  const isClinician =
    session?.roles?.some(
      (r) =>
        r === 'Psychologist' ||
        r === 'Psychiatrist' ||
        r === 'BehavioralCoach' ||
        r === 'SuperAdmin' ||
        r === 'SuperAdministrator'
    ) || session?.cohort === 'Clinician';

  const [practitionersList, setPractitionersList] = useState<any[]>([]);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [rescheduleTarget, setRescheduleTarget] = useState<RescheduleTarget | null>(null);

  useEffect(() => {
    api
      .getPractitioners()
      .then((list) => {
        if (Array.isArray(list)) setPractitionersList(list);
      })
      .catch(() => {});
  }, []);

  const matchedOwnPractitioner = practitionersList.find((p) => {
    const pUserId = p.practitionerUserId || p.PractitionerUserId || p.userId || p.UserId;
    if (session?.userId && pUserId && String(pUserId) === session.userId) return true;
    const pNorm = normalizeDoctorName(p.name || p.Name);
    const sNorm = normalizeDoctorName(session?.displayName);
    return Boolean(pNorm && sNorm && pNorm === sNorm);
  });

  // Live Consultations from shared workflow store, strictly isolated to logged-in clinician
  const [patientCases, setPatientCases] = useState<ClinicalConsultationRecord[]>(() =>
    getClinicianConsultations(session || null)
  );
  const [selectedPatientId, setSelectedPatientId] = useState<string>(
    () => getClinicianConsultations(session || null)[0]?.id || ''
  );
  const [filterCohort, setFilterCohort] = useState<string>('All');
  const [filterWorkflow, setFilterWorkflow] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Assessments & Therapy catalogs
  const [availableAssessments, setAvailableAssessments] =
    useState<AssessmentMeta[]>(FALLBACK_ASSESSMENTS);
  const [selectedScreenerCodes, setSelectedScreenerCodes] = useState<string[]>(['SAS_SV']);
  const [screenerNote, setScreenerNote] = useState('');

  const [availableTherapies, setAvailableTherapies] = useState<CBTModule[]>(FALLBACK_THERAPIES);
  const [selectedTherapyCodes, setSelectedTherapyCodes] = useState<string[]>(['URGE_SURF']);
  const [therapyNote, setTherapyNote] = useState('');

  // Clinical Laboratory / Medical Tests catalog & modal state
  const [availableLabTests, setAvailableLabTests] = useState<MedicalLabTest[]>([]);
  const [selectedLabCodes, setSelectedLabCodes] = useState<string[]>([]);
  const [labOrderNote, setLabOrderNote] = useState('');
  const [activeLabEntryOrder, setActiveLabEntryOrder] = useState<PrescribedLabTestItem | null>(null);
  const [labResultDrafts, setLabResultDrafts] = useState<Record<string, { observedValue: string; observedText: string }>>({});
  const [labImpressionDraft, setLabImpressionDraft] = useState('');
  const [labReportTargets, setLabReportTargets] = useState<PrescribedLabTestItem[]>([]);
  const [isLabReportOpen, setIsLabReportOpen] = useState(false);

  useEffect(() => {
    const refreshCases = () => {
      const updated = getClinicianConsultations(session || null, matchedOwnPractitioner?.id);
      setPatientCases(updated);
    };
    refreshCases();
    const unsub = subscribeWorkflowStore(refreshCases);
    return unsub;
  }, [session?.userId, session?.displayName, session?.roles, matchedOwnPractitioner?.id]);

  useEffect(() => {
    api
      .getAssessments()
      .then((list) => {
        if (Array.isArray(list) && list.length > 0) {
          setAvailableAssessments(list);
        }
      })
      .catch(() => {
        // Fallback already populated
      });
    api
      .getCbtModules()
      .then((list) => {
        if (Array.isArray(list) && list.length > 0) {
          setAvailableTherapies(list);
        }
      })
      .catch(() => {
        // Fallback already populated
      });
    api
      .getActiveLabTests()
      .then((list) => {
        if (Array.isArray(list)) {
          setAvailableLabTests(list);
        }
      })
      .catch(() => {});
    api
      .getLabOrders()
      .then((orders) => {
        if (Array.isArray(orders)) {
          mergeServerLabOrdersIntoConsultations(orders);
        }
      })
      .catch(() => {});
  }, []);

  const activeCase = patientCases.find((c) => c.id === selectedPatientId) || patientCases[0];

  // Modals
  const [selectedScreeningReport, setSelectedScreeningReport] =
    useState<ScreeningReportData | null>(null);
  const [isScreeningModalOpen, setIsScreeningModalOpen] = useState(false);

  const [activePrescription, setActivePrescription] = useState<MedicalPrescription | null>(null);
  const [isPrescriptionModalOpen, setIsPrescriptionModalOpen] = useState(false);

  const [activeDischargeSummary, setActiveDischargeSummary] =
    useState<ClinicalDischargeSummary | null>(null);
  const [isDischargeModalOpen, setIsDischargeModalOpen] = useState(false);

  // Editable Form State for Active Patient
  const [subjective, setSubjective] = useState(activeCase?.soapNote.subjective || '');
  const [objective, setObjective] = useState(activeCase?.soapNote.objective || '');
  const [assessment, setAssessment] = useState(activeCase?.soapNote.assessment || '');
  const [plan, setPlan] = useState(activeCase?.soapNote.plan || '');
  const [isSoapSigned, setIsSoapSigned] = useState(activeCase?.soapNote.isSigned || false);

  // Dynamic Editable Prescription Medications for Active Patient
  const [patientMedications, setPatientMedications] = useState<PrescriptionMedication[]>(
    (activeCase?.prescription?.medications || []).map(normalizeRxMedication)
  );
  const [rxHospitalName, setRxHospitalName] = useState(
    activeCase?.prescription?.doctorHospitalClinic || 'PhoneDeAddict Digital Behavioral Health Hospital'
  );
  const [rxChiefComplaints, setRxChiefComplaints] = useState(
    activeCase?.prescription?.chiefComplaints || activeCase?.chiefComplaint || ''
  );
  const [rxDiagnosis, setRxDiagnosis] = useState(
    activeCase?.prescription?.clinicalDiagnosis || ''
  );
  const [rxNextReview, setRxNextReview] = useState(
    activeCase?.prescription?.nextFollowUp || 'After 2 weeks (14 Days)'
  );
  const [newMedName, setNewMedName] = useState('');
  const [newMedType, setNewMedType] = useState<string>('Tablets');
  const [newMedM, setNewMedM] = useState('1');
  const [newMedA, setNewMedA] = useState('0');
  const [newMedE, setNewMedE] = useState('0');
  const [newMedN, setNewMedN] = useState('1');
  const [newMedFoodTiming, setNewMedFoodTiming] = useState<string>('After food');
  const [newMedDays, setNewMedDays] = useState('7 Days');
  const [newMedQty, setNewMedQty] = useState('14');
  const [newMedQtyManual, setNewMedQtyManual] = useState(false);
  const [newMedInstructions, setNewMedInstructions] = useState('');

  // Auto-recompute Qty whenever M/A/E/N, type, or duration changes (unless manually typed)
  useEffect(() => {
    if (!newMedQtyManual) {
      setNewMedQty(calculateTotalQuantity(newMedType, newMedM, newMedA, newMedE, newMedN, newMedDays));
    }
  }, [newMedType, newMedM, newMedA, newMedE, newMedN, newMedDays, newMedQtyManual]);

  // Sync form state whenever selected patient changes or updates
  useEffect(() => {
    if (activeCase) {
      setSubjective(activeCase.soapNote.subjective);
      setObjective(activeCase.soapNote.objective);
      setAssessment(activeCase.soapNote.assessment);
      setPlan(activeCase.soapNote.plan);
      setIsSoapSigned(activeCase.soapNote.isSigned);
      setPatientMedications((activeCase.prescription?.medications || []).map(normalizeRxMedication));
      setRxHospitalName(
        activeCase.prescription?.doctorHospitalClinic || 'PhoneDeAddict Digital Behavioral Health Hospital'
      );
      setRxChiefComplaints(activeCase.prescription?.chiefComplaints || activeCase.chiefComplaint || '');
      setRxDiagnosis(
        activeCase.prescription?.clinicalDiagnosis ||
          'ICD-10 F63.89 Compulsive Smartphone & Screen Dependency; G47.20 Circadian Sleep Phase Delay'
      );
      setRxNextReview(activeCase.prescription?.nextFollowUp || 'After 2 weeks (14 Days)');
    }
  }, [activeCase?.id, activeCase?.workflowStatus, activeCase?.prescribedScreenings.length]);

  // Toast notifications
  interface ToastInfo {
    id: number;
    message: string;
    type: 'success' | 'info' | 'warning';
  }
  const [toasts, setToasts] = useState<ToastInfo[]>([]);

  const showToast = (message: string, type: 'success' | 'info' | 'warning' = 'success') => {
    const id = Date.now() + Math.floor(Math.random() * 100);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Toggle screener selection for prescribing
  const toggleScreenerSelection = (code: string) => {
    setSelectedScreenerCodes((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  // Prescribe selected screening tests to the active paid consultation
  const handlePrescribeScreenings = () => {
    if (!activeCase) return;
    if (selectedScreenerCodes.length === 0) {
      showToast('Select at least one validated screening test to prescribe.', 'warning');
      return;
    }

    const alreadyCodes = new Set(activeCase.prescribedScreenings.map((s) => s.assessmentCode));
    const testsToAdd = selectedScreenerCodes
      .filter((code) => !alreadyCodes.has(code))
      .map((code) => {
        const meta = availableAssessments.find((a) => a.code === code);
        return {
          code,
          title: meta?.title || code
        };
      });

    if (testsToAdd.length === 0) {
      showToast('All selected screeners are already prescribed for this consultation.', 'info');
      return;
    }

    prescribeScreeningsForConsultation({
      consultationId: activeCase.consultationId,
      doctorName: session?.displayName || activeCase.doctorName,
      doctorSpecialty: activeCase.doctorSpecialty,
      tests: testsToAdd,
      clinicalNotes: screenerNote
    });

    setScreenerNote('');
    showToast(
      `Prescribed ${testsToAdd.length} screening test(s) for ${activeCase.patientName} (${activeCase.consultationId}).`
    );
  };

  const handleRemovePrescribedScreener = (screeningId: string) => {
    if (!activeCase) return;
    removePrescribedScreening(activeCase.consultationId, screeningId);
    showToast('Removed screening test from consultation.');
  };

  // Therapy prescribing handlers (post-screening)
  const toggleTherapySelection = (code: string) => {
    setSelectedTherapyCodes((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const handlePrescribeTherapies = () => {
    if (!activeCase) return;
    if (selectedTherapyCodes.length === 0) {
      showToast('Select at least one therapy module to prescribe.', 'warning');
      return;
    }

    const existing = new Set((activeCase.prescribedTherapies || []).map((t) => t.moduleCode));
    const therapiesToAdd = selectedTherapyCodes
      .filter((code) => !existing.has(code))
      .map((code) => {
        const meta = availableTherapies.find((t) => t.moduleCode === code);
        return {
          id: meta?.id,
          moduleCode: code,
          title: meta?.title || code,
          description: meta?.description,
          contentMarkdown: meta?.contentMarkdown,
          exercisesJson: meta?.exercisesJson
        };
      });

    if (therapiesToAdd.length === 0) {
      showToast('All selected therapies are already prescribed for this consultation.', 'info');
      return;
    }

    prescribeTherapiesForConsultation({
      consultationId: activeCase.consultationId,
      doctorName: session?.displayName || activeCase.doctorName,
      doctorSpecialty: activeCase.doctorSpecialty,
      therapies: therapiesToAdd,
      clinicalNotes: therapyNote
    });

    setTherapyNote('');
    showToast(
      `Prescribed ${therapiesToAdd.length} behavioral therapy module(s) for ${activeCase.patientName}.`
    );
  };

  const handleRemovePrescribedTherapy = (therapyItemId: string) => {
    if (!activeCase) return;
    removePrescribedTherapy(activeCase.consultationId, therapyItemId);
    showToast('Removed therapy module from consultation.');
  };

  // Clinical Laboratory / Medical Tests Ordering & Result Entry Handlers
  const toggleLabTestSelection = (code: string) => {
    setSelectedLabCodes((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const handleOrderLabTests = () => {
    if (!activeCase) return;
    if (selectedLabCodes.length === 0) {
      showToast('Select at least one clinical laboratory test to order.', 'warning');
      return;
    }

    const existing = new Set((activeCase.prescribedLabTests || []).map((l) => l.testCode));
    const testsToAdd = availableLabTests.filter(
      (t) => selectedLabCodes.includes(t.testCode) && !existing.has(t.testCode)
    );
    if (testsToAdd.length === 0) {
      showToast('All selected medical lab tests are already ordered for this consultation.', 'info');
      return;
    }

    const updatedCons = prescribeLabTestsForConsultation({
      consultationId: activeCase.consultationId,
      labTests: testsToAdd,
      doctorName: session?.displayName || activeCase.doctorName,
      doctorSpecialty: activeCase.doctorSpecialty,
      clinicalNotes: labOrderNote
    });

    if (updatedCons?.prescribedLabTests) {
      const addedCodes = new Set(testsToAdd.map((t) => t.testCode));
      const newOrderPayloads = updatedCons.prescribedLabTests
        .filter((l) => addedCodes.has(l.testCode))
        .map((l) => ({
          ...l,
          patientUserId: activeCase.patientUserId || '',
          patientName: activeCase.patientName,
          patientId: activeCase.patientId,
          patientEmail: activeCase.patientEmail,
          patientAge: activeCase.patientAge,
          patientGender: activeCase.patientGender,
          orderedByDoctorUserId: session?.userId || activeCase.doctorUserId || ''
        }));
      api.createLabOrders(newOrderPayloads).catch(() => {});
    }

    setLabOrderNote('');
    setSelectedLabCodes([]);
    showToast(`Ordered ${testsToAdd.length} clinical laboratory test(s) for ${activeCase.patientName}. Sent to Clinical Lab.`);
  };

  const handleRemoveLabOrder = (labOrderId: string) => {
    if (!activeCase) return;
    removePrescribedLabTest(activeCase.consultationId, labOrderId);
    api.deleteLabOrder(labOrderId).catch(() => {});
    showToast('Removed medical laboratory test order.');
  };

  const openLabResultEntry = (order: PrescribedLabTestItem) => {
    const drafts: Record<string, { observedValue: string; observedText: string }> = {};
    (order.results || []).forEach((r) => {
      drafts[r.parameterId] = {
        observedValue: r.observedValue !== null && r.observedValue !== undefined ? String(r.observedValue) : '',
        observedText: r.observedText || (r.resultType === 'Qualitative' ? (r.expectedNegativeValue || 'Negative') : '')
      };
    });
    setLabResultDrafts(drafts);
    setLabImpressionDraft(order.pathologistImpression || '');
    setActiveLabEntryOrder(order);
  };

  const handleSaveLabResults = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCase || !activeLabEntryOrder) return;

    const payloadResults = (activeLabEntryOrder.results || []).map((r) => {
      const d = labResultDrafts[r.parameterId] || { observedValue: '', observedText: '' };
      if (r.resultType === 'Qualitative') {
        return { parameterId: r.parameterId, observedText: d.observedText || 'Negative' };
      }
      const numVal = d.observedValue.trim() === '' ? null : parseFloat(d.observedValue);
      return { parameterId: r.parameterId, observedValue: Number.isNaN(numVal as number) ? null : numVal };
    });

    recordLabTestResults({
      consultationId: activeCase.consultationId,
      labOrderId: activeLabEntryOrder.id,
      results: payloadResults,
      pathologistImpression: labImpressionDraft
    });
    api
      .recordLabOrderResults(activeLabEntryOrder.id, {
        results: payloadResults.map((p) => ({
          parameterId: p.parameterId,
          observedValue: (p as any).observedValue ?? null,
          observedText: (p as any).observedText ?? ''
        })),
        pathologistImpression: labImpressionDraft
      })
      .catch(() => {});

    setActiveLabEntryOrder(null);
    showToast(`Lab results saved & evaluated for ${activeCase.patientName}. Summary Report ready.`);
  };

  const openLabSummaryReport = (items: PrescribedLabTestItem[]) => {
    if (!items || items.length === 0) return;
    setLabReportTargets(items);
    setIsLabReportOpen(true);
  };

  // Medicine handlers
  const handleAddMedicineToPatient = () => {
    if (!activeCase) return;
    if (!newMedName.trim()) {
      showToast('Please enter a medicine or supplement name.', 'warning');
      return;
    }
    const qty = newMedQty.trim() || calculateTotalQuantity(newMedType, newMedM, newMedA, newMedE, newMedN, newMedDays);
    const doseSummary = formatDoseGridSummary(newMedM, newMedA, newMedE, newMedN);
    const item: PrescriptionMedication = {
      name: newMedName.trim(),
      medType: newMedType,
      morningDose: newMedM.trim() || '0',
      afternoonDose: newMedA.trim() || '0',
      eveningDose: newMedE.trim() || '0',
      nightDose: newMedN.trim() || '0',
      foodTiming: newMedFoodTiming,
      totalQty: qty,
      dosage: `M:${newMedM || 0} A:${newMedA || 0} E:${newMedE || 0} N:${newMedN || 0}`,
      frequency: doseSummary,
      timing: newMedFoodTiming,
      duration: newMedDays.trim() || '7 Days',
      instructions: newMedInstructions.trim() || newMedFoodTiming
    };
    const updatedMeds = [...patientMedications, item];
    setPatientMedications(updatedMeds);
    setNewMedName('');
    setNewMedInstructions('');
    setNewMedQtyManual(false);
    showToast(`Added ${item.name} (${item.medType} • ${item.foodTiming} • Qty ${qty}) to prescription.`);
  };

  const handleFastPrescribe = (item: typeof FAST_FORMULARY_ITEMS[0]) => {
    const medItem = normalizeRxMedication({
      ...item,
      timing: item.foodTiming
    });
    setPatientMedications((prev) => [...prev, medItem]);
    showToast(`Fast Prescribed: ${item.name} (${item.foodTiming} • ${item.duration})`);
  };

  const handleUpdateMedDuration = (index: number, newDuration: string) => {
    setPatientMedications((prev) =>
      prev.map((m, i) => {
        if (i !== index) return m;
        const norm = normalizeRxMedication(m);
        const nextQty = calculateTotalQuantity(norm.medType, norm.morningDose, norm.afternoonDose, norm.eveningDose, norm.nightDose, newDuration);
        return { ...norm, duration: newDuration, totalQty: nextQty };
      })
    );
    showToast(`Updated duration to ${newDuration}`);
  };

  const handleUpdateMedField = (index: number, patch: Partial<PrescriptionMedication>) => {
    setPatientMedications((prev) =>
      prev.map((m, i) => {
        if (i !== index) return m;
        const merged = { ...normalizeRxMedication(m), ...patch };
        if (
          patch.morningDose !== undefined ||
          patch.afternoonDose !== undefined ||
          patch.eveningDose !== undefined ||
          patch.nightDose !== undefined ||
          patch.medType !== undefined
        ) {
          merged.frequency = formatDoseGridSummary(
            merged.morningDose,
            merged.afternoonDose,
            merged.eveningDose,
            merged.nightDose
          );
          if (patch.totalQty === undefined) {
            merged.totalQty = calculateTotalQuantity(
              merged.medType,
              merged.morningDose,
              merged.afternoonDose,
              merged.eveningDose,
              merged.nightDose,
              merged.duration
            );
          }
        }
        if (patch.foodTiming !== undefined) {
          merged.timing = patch.foodTiming;
        }
        return merged;
      })
    );
  };

  const handleRemoveMedicineFromPatient = (index: number) => {
    setPatientMedications((prev) => prev.filter((_, i) => i !== index));
    showToast('Removed medication from prescription.');
  };

  const handleApplyPresetToPatient = (presetMeds: PrescriptionMedication[], presetTitle?: string) => {
    setPatientMedications([...presetMeds]);
    showToast(`Protocol loaded: ${presetTitle || 'Clinical formulation'} (${presetMeds.length} Meds)`);
  };

  const handleSaveSoapNote = (signImmediately: boolean) => {
    if (!activeCase) return;
    updateConsultationSoapNote(activeCase.consultationId, {
      subjective,
      objective,
      assessment,
      plan,
      isSigned: signImmediately
    });

    if (signImmediately) {
      setIsSoapSigned(true);
      showToast(`SOAP Note for ${activeCase.patientName} cryptographically signed & locked.`);
    } else {
      showToast(`SOAP Note draft for ${activeCase.patientName} saved.`);
    }
  };

  const handleIssueAndOpenPrescription = () => {
    if (!activeCase) return;
    const normalizedMeds = patientMedications.map(normalizeRxMedication);
    const built = buildPrescriptionTemplate(activeCase, normalizedMeds, session);
    const updatedRx: MedicalPrescription = {
      ...built,
      doctorHospitalClinic: rxHospitalName.trim() || built.doctorHospitalClinic,
      chiefComplaints: rxChiefComplaints.trim() || activeCase.chiefComplaint,
      clinicalDiagnosis: rxDiagnosis.trim() || built.clinicalDiagnosis,
      nextFollowUp: rxNextReview.trim() || built.nextFollowUp,
      medications: normalizedMeds,
      doctorName: session?.displayName || activeCase.doctorName,
      signedAt: new Date().toISOString(),
      digitalSignature: `SIG_${activeCase.doctorLicense}_${activeCase.consultationId}_${Date.now()}`
    };

    saveConsultationPrescription(activeCase.consultationId, updatedRx);
    setActivePrescription(updatedRx);
    setIsPrescriptionModalOpen(true);
    showToast(
      `E-Prescription #${updatedRx.rxNumber} signed & issued for ${activeCase.patientName}. Ready to print.`
    );
  };

  // Open detailed item ratings modal for a specific prescribed screening item
  const handleOpenPrescribedScreeningReport = (
    c: ClinicalConsultationRecord,
    scr: PrescribedScreeningItem
  ) => {
    setSelectedScreeningReport({
      consultationId: c.consultationId,
      prescribedByDoctorName: scr.prescribedByDoctorName,
      patientName: c.patientName,
      patientId: c.patientId,
      assessmentCode: scr.assessmentCode,
      assessmentTitle: scr.assessmentTitle,
      score: scr.totalScore ?? 0,
      maxScore: scr.maxScore ?? 60,
      severity: scr.severityLabel || scr.severityGrade || 'Evaluated',
      severityLabel: c.triageStatus,
      subDomainsJson: scr.subDomainScores ? JSON.stringify(scr.subDomainScores) : undefined,
      clinicalInterpretation:
        scr.clinicalInterpretation || 'Patient screening ratings verified and scored.',
      recommendedAction:
        scr.recommendedAction || 'Review item ratings and proceed to targeted medical prescription.',
      date: scr.completedAt || c.intakeDate,
      responses: scr.ratings?.map((r) => ({
        questionCode: r.questionCode,
        questionText: r.questionText,
        dimension: r.dimension,
        selectedValue: r.selectedValue,
        scaleMax: r.scaleMax
      }))
    });
    setIsScreeningModalOpen(true);
  };

  const handleOpenDischargeSummary = (c: ClinicalConsultationRecord) => {
    const isCompleted = c.triageStatus === 'Discharged';
    const primaryCompleted =
      c.prescribedScreenings.find((s) => s.status === 'Completed') || c.prescribedScreenings[0];
    const baselineScore = primaryCompleted?.totalScore ?? 45;
    const maxScore = primaryCompleted?.maxScore ?? 60;

    const dis: ClinicalDischargeSummary = {
      id: `dis-${c.id}`,
      summaryNumber: `DIS-2026-${c.patientId.replace(/[^0-9]/g, '') || '1001'}`,
      admissionDate: c.intakeDate,
      dischargeDate: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }),
      appointmentId: c.consultationId,
      patientName: c.patientName,
      patientId: c.patientId,
      patientAge: c.patientAge,
      patientGender: c.patientGender,
      guardianName: c.guardianName,
      doctorName: session?.displayName || c.doctorName,
      doctorSpecialty: c.doctorSpecialty,
      doctorLicense: c.doctorLicense,
      department: 'Department of Digital Behavioral Addiction & Tele-Psychotherapy',
      clinicalStatus: isCompleted ? 'Discharged - Goals Achieved' : 'Maintenance Therapy',
      chiefComplaints: [
        c.chiefComplaint,
        'Compulsive smartphone checking & circadian sleep delay.'
      ],
      clinicalDiagnosis: {
        primaryIcd: 'ICD-10 F63.89',
        primaryDescription:
          'Other impulse control disorders: Compulsive Digital Screen & Smartphone Dependency',
        secondaryIcd: 'ICD-10 G47.20',
        secondaryDescription:
          'Circadian rhythm sleep disorder secondary to nocturnal blue-light exposure'
      },
      psychometricProgress: {
        testName: primaryCompleted?.assessmentTitle || 'Smartphone Addiction Scale (SAS-SV)',
        baselineScore,
        baselineSeverity: primaryCompleted?.severityLabel || 'Severe Clinical Risk',
        dischargeScore: isCompleted ? 21 : Math.max(18, baselineScore - 16),
        dischargeSeverity: isCompleted ? 'Sub-Clinical / Controlled' : 'Mild Impairment',
        maxScore,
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
        'Consultation Registration & Fee Verification Completed.',
        'Doctor-Prescribed Psychometric Screenings Evaluated.',
        'Guided Cognitive Behavioral Therapy & Digital Detox Plan Issued.'
      ],
      medicationsAtDischarge: (c.prescription?.medications || patientMedications).map((m) => ({
        name: m.name,
        dosage: m.dosage,
        duration: isCompleted ? 'Taper off over 14 days' : m.duration
      })),
      conditionAtDischarge: isCompleted
        ? 'Patient achieved full clinical stabilization and normal sleep latency.'
        : 'Patient actively progressing under prescribed treatment and screening oversight.',
      dischargeAdviceAndLifestyle: [
        'Maintain living-room phone charging dock permanently.',
        'Conduct follow-up self-screeners as directed by consultant.'
      ],
      followUpPlan: '14-to-30 day tele-check-in via PhoneDeAddict portal.',
      emergencyHelpline: 'Tele-MANAS Toll-Free 14416 / National Helpline 988',
      signedByDoctor: session?.displayName || c.doctorName,
      signedByDirector: 'Dr. Rajesh Kapoor, M.D. (AIIMS)',
      signedAt: new Date().toISOString()
    };
    setActiveDischargeSummary(dis);
    setIsDischargeModalOpen(true);
  };

  const filteredPatients = patientCases.filter((c) => {
    if (filterCohort !== 'All' && c.cohort !== filterCohort) return false;
    if (filterWorkflow !== 'All' && c.workflowStatus !== filterWorkflow) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        c.patientName.toLowerCase().includes(q) ||
        c.patientId.toLowerCase().includes(q) ||
        c.consultationId.toLowerCase().includes(q) ||
        c.doctorName.toLowerCase().includes(q)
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
              Restricted to licensed Clinical Psychologists and Psychiatrists for reviewing registered &amp; paid patients, prescribing screening tests, reviewing ratings, and issuing medical prescriptions.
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

  const completedScreenings = (activeCase?.prescribedScreenings || []).filter(
    (s) => s.status === 'Completed'
  );
  const pendingScreenings = (activeCase?.prescribedScreenings || []).filter(
    (s) => s.status === 'Pending'
  );

  const getWorkflowBadgeStyle = (status: ClinicalConsultationRecord['workflowStatus']) => {
    switch (status) {
      case 'Registered & Paid':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Screeners Prescribed':
        return 'bg-sky-100 text-sky-800 border-sky-200';
      case 'Screenings Completed':
        return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'Medicine Prescribed':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Discharged':
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="w-full">
      {/* Banner */}
      <div className="relative w-full bg-[#09234B] text-white overflow-hidden py-10 lg:py-14 border-b border-slate-200">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-55"
          style={{
            backgroundImage: `url('/images/hero/hero-doctor-consultation.jpg')`,
            backgroundPosition: 'center 35%'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#09234B]/92 via-[#09234B]/70 to-[#09234B]/20" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 text-white">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E5B54A]">
              <ShieldCheck className="h-4 w-4 text-[#E5B54A]" />
              <span>Practitioner Clinical Workspace &bull; HIPAA &amp; DPDP Compliant</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white font-['Raleway']">
              Registered &amp; Paid Patients &bull; Screenings &amp; E-Rx Suite
            </h1>
            <p className="text-xs sm:text-sm text-white/90 max-w-2xl leading-relaxed font-normal">
              View paid patient consultations, prescribe tailored screening tests, inspect patient rating results, and issue printable medical prescriptions.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (!matchedOwnPractitioner?.id) {
                  showToast('Loading practitioner profile schedule...', 'info');
                  return;
                }
                setIsScheduleModalOpen(true);
              }}
              className="px-4 py-2.5 rounded-2xl bg-[#E5B54A] hover:bg-[#d4a539] text-[#09234B] font-black text-xs flex items-center gap-2 cursor-pointer shadow-md transition"
            >
              <Calendar className="w-4 h-4" />
              <span>My Weekly Slots &amp; Block Dates</span>
            </button>

            <div className="bg-white/10 rounded-2xl px-4 py-2.5 border border-white/15 text-xs text-white shrink-0">
              <span className="text-[10px] uppercase font-bold text-cyan-300 block">
                Logged in as Clinician:
              </span>
              <strong className="text-sm font-bold text-white">
                {session?.displayName || 'Dr. Ananya Sharma'}
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* 1. REGISTERED & PAID PATIENTS ROSTER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-sm space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#EAF3FC] text-[#1672B9] flex items-center justify-center font-bold shadow-xs">
                <Users className="w-5 h-5 text-[#1672B9]" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900 font-['Raleway']">
                  Registered &amp; Paid Patient Consultations ({patientCases.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Select a paid patient consultation to prescribe screening tests, inspect completed ratings, and issue medicine Rx
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search patient, ID, or CONS-..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1672B9]/30 w-52"
                />
              </div>

              <select
                value={filterWorkflow}
                onChange={(e) => setFilterWorkflow(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700"
              >
                <option value="All">All Statuses</option>
                <option value="Registered & Paid">Registered &amp; Paid</option>
                <option value="Screeners Prescribed">Screeners Prescribed</option>
                <option value="Screenings Completed">Screenings Completed</option>
                <option value="Medicine Prescribed">Medicine Prescribed</option>
                <option value="Discharged">Discharged</option>
              </select>

              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
                {['All', 'Adult', 'Child'].map((coh) => (
                  <button
                    key={coh}
                    onClick={() => setFilterCohort(coh)}
                    className={`px-2.5 py-1 rounded-lg transition cursor-pointer text-[11px] ${
                      filterCohort === coh
                        ? 'bg-white text-[#1672B9] shadow-xs font-bold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {coh}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {filteredPatients.map((c) => {
              const isSelected = c.id === activeCase?.id;
              const doneCount = c.prescribedScreenings.filter((s) => s.status === 'Completed').length;
              const totalCount = c.prescribedScreenings.length;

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
                  {isSelected && (
                    <span className="absolute top-3 right-3 w-5 h-5 rounded-full bg-[#1672B9] text-white flex items-center justify-center shadow-xs">
                      <Check className="w-3 h-3 text-white" />
                    </span>
                  )}

                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm text-white shadow-xs shrink-0 ${
                        isSelected ? 'bg-[#1672B9]' : 'bg-[#09234B]'
                      }`}
                    >
                      {c.patientName[0]}
                    </div>
                    <div className="space-y-0.5 overflow-hidden pr-5">
                      <h4 className="font-bold text-slate-900 text-xs sm:text-sm truncate">
                        {c.patientName}
                      </h4>
                      <p className="text-[10px] text-slate-500 font-mono truncate">
                        {c.consultationId} &bull; {c.patientId}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                      <CreditCard className="w-2.5 h-2.5" /> PAID &bull; ₹{c.feePaid}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md font-bold border ${getWorkflowBadgeStyle(
                        c.workflowStatus
                      )}`}
                    >
                      {c.workflowStatus}
                    </span>
                  </div>

                  <div className="text-[10px] text-slate-600 space-y-0.5 pt-1 border-t border-slate-200/60">
                    <p className="truncate">
                      <strong>Consultant:</strong> {c.doctorName}
                    </p>
                    <p className="font-semibold text-[#1672B9]">
                      Screeners: {doneCount}/{totalCount} Completed
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {!activeCase ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-10 sm:p-14 text-center shadow-sm space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-[#EAF3FC] text-[#1672B9] border border-[#1672B9]/20 flex items-center justify-center mx-auto">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <div className="space-y-1.5 max-w-lg mx-auto">
              <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 font-['Raleway']">
                No Assigned Patients Yet
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Under strict HIPAA &amp; India DPDP doctor–patient isolation, your EMR workspace displays only patients who have registered and booked a paid consultation directly with{' '}
                <strong className="text-[#09234B]">{session?.displayName || 'your clinician profile'}</strong>.
              </p>
            </div>
            {matchedOwnPractitioner?.id && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setIsScheduleModalOpen(true)}
                  className="px-5 py-2.5 rounded-2xl bg-[#09234B] hover:bg-[#1672B9] text-white font-bold text-xs inline-flex items-center gap-2 cursor-pointer transition shadow-sm"
                >
                  <Calendar className="w-4 h-4 text-[#E5B54A]" />
                  <span>Configure My Weekly Slots &amp; Block Dates</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <>
        {/* 2. ACTIVE CONSULTATION HEADER & QUICK ACTIONS */}
        <div className="bg-gradient-to-r from-[#09234B] to-[#1672B9] text-white rounded-3xl p-6 sm:p-8 shadow-xl space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white/10 text-white border border-white/20 flex items-center justify-center text-2xl font-black shadow-md shrink-0">
                {activeCase.patientName[0]}
              </div>
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-xl sm:text-2xl font-extrabold text-white font-['Raleway']">
                    {activeCase.patientName}
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/25 text-emerald-200 text-xs font-bold border border-emerald-300/30">
                    {activeCase.paymentStatus} (₹{activeCase.feePaid} &bull; {activeCase.paymentMethod})
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-cyan-100 text-xs font-bold border border-white/25">
                    {activeCase.workflowStatus}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-white/90">
                  <span>
                    <strong>Consultation ID:</strong>{' '}
                    <span className="font-mono text-[#E5B54A]">{activeCase.consultationId}</span>
                  </span>
                  <span>
                    <strong>Patient ID:</strong> {activeCase.patientId}
                  </span>
                  <span>
                    <strong>Consultant Doctor:</strong> {activeCase.doctorName}
                  </span>
                  <span>
                    <strong>Contact:</strong> {activeCase.patientPhone}
                  </span>
                </div>

                <p className="text-xs text-white/80 max-w-3xl leading-relaxed pt-0.5">
                  <strong>Intake Notes:</strong> {activeCase.chiefComplaint}
                </p>
              </div>
            </div>

            <div className="lg:text-right shrink-0 space-y-1">
              <span className="text-[10px] uppercase font-bold text-cyan-200 tracking-wider block">
                Invoice &amp; Schedule
              </span>
              <div className="text-sm font-black text-white">{activeCase.appointmentTime}</div>
              {activeCase.rescheduledFrom && (
                <div className="text-[10px] text-[#E5B54A] font-semibold">
                  Rescheduled ({activeCase.rescheduledBy || 'Clinician'})
                </div>
              )}
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/15 text-white text-[11px] font-mono">
                {activeCase.invoiceNumber}
              </span>
            </div>
          </div>

          <div className="pt-4 border-t border-white/15 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => scrollToSection('screener-prescriber')}
              className="px-4 py-2.5 rounded-xl bg-[#E5B54A] hover:bg-[#d4a539] text-[#09234B] font-black transition shadow-md flex items-center gap-1.5 cursor-pointer text-xs"
            >
              <ClipboardList className="w-4 h-4" />
              <span>1. Prescribe Screening Tests ({activeCase.prescribedScreenings.length})</span>
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('prescribing-console')}
              className="px-4 py-2.5 rounded-xl bg-white text-[#09234B] hover:bg-white/90 font-bold transition shadow-md flex items-center gap-1.5 cursor-pointer text-xs"
            >
              <Pill className="w-4 h-4 text-[#1672B9]" />
              <span>2. Prescribe Medicine ({patientMedications.length})</span>
            </button>

            <button
              type="button"
              onClick={handleIssueAndOpenPrescription}
              className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold transition border border-white/20 flex items-center gap-1.5 cursor-pointer text-xs"
            >
              <Zap className="w-4 h-4 text-[#E5B54A]" />
              <span>Sign &amp; Print Rx</span>
            </button>

            <button
              type="button"
              onClick={() => handleOpenDischargeSummary(activeCase)}
              className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold transition border border-white/20 flex items-center gap-1.5 cursor-pointer text-xs"
            >
              <FileCheck2 className="w-4 h-4 text-emerald-300" />
              <span>Discharge Summary</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setRescheduleTarget({
                  consultationId: activeCase.consultationId,
                  appointmentId: activeCase.appointmentId,
                  patientName: activeCase.patientName,
                  doctorName: activeCase.doctorName,
                  currentSlot: activeCase.appointmentTime
                })
              }
              className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold transition border border-white/20 flex items-center gap-1.5 cursor-pointer text-xs"
            >
              <Calendar className="w-4 h-4 text-[#E5B54A]" />
              <span>Reschedule Slot</span>
            </button>

            <button
              type="button"
              onClick={() =>
                onJoinVideoRoom({
                  id: activeCase.consultationId,
                  practitionerName: session?.displayName || activeCase.doctorName,
                  practitionerSpecialty: activeCase.doctorSpecialty,
                  patientName: activeCase.patientName,
                  scheduledStartUtc: new Date().toISOString(),
                  scheduledEndUtc: new Date(Date.now() + 45 * 60000).toISOString(),
                  durationMinutes: 45,
                  status: 'InSession',
                  meetingUrl: 'https://meet.phonedetox.org/room/telehealth'
                })
              }
              className="px-4 py-2.5 rounded-xl bg-[#00A878] hover:bg-[#009066] text-white font-bold transition shadow-md flex items-center gap-1.5 cursor-pointer text-xs ml-auto"
            >
              <Video className="w-4 h-4 text-white" />
              <span>Start HD Video Call</span>
            </button>
          </div>
        </div>

        {/* 3. CLINICAL WORKFLOW: 2-COLUMN VIEW */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column (2 Cols): Screener Prescription -> Rating Review -> SOAP -> Medicine Rx */}
          <div className="lg:col-span-2 space-y-8">
            {/* STEP 1 & 2: DOCTOR PRESCRIBES SCREENING TESTS & REVIEWS COMPLETED RATINGS */}
            <div
              id="screener-prescriber"
              className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-[#EAF3FC] text-[#1672B9] flex items-center justify-center font-bold">
                    <ClipboardList className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 font-['Raleway']">
                      Step 1: Prescribe Screening Tests &amp; Review Patient Ratings
                    </h3>
                    <p className="text-xs text-slate-500">
                      Consultation <strong className="font-mono text-[#1672B9]">{activeCase.consultationId}</strong> &bull; Patient sees ONLY the screening tests you prescribe below
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-bold text-[11px] shrink-0">
                  {completedScreenings.length}/{activeCase.prescribedScreenings.length} Completed
                </span>
              </div>

              {/* Multi-Select Screener Prescription Box */}
              <div className="rounded-2xl bg-[#EAF3FC]/55 border border-[#1672B9]/25 p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-900">
                    Select One or More Screening Tests to Prescribe:
                  </span>
                  <span className="text-[11px] font-semibold text-[#1672B9]">
                    Prescribing as: {session?.displayName || activeCase.doctorName}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {availableAssessments
                    .filter((a) => a.isActive)
                    .map((test) => {
                      const alreadyPrescribed = activeCase.prescribedScreenings.some(
                        (s) => s.assessmentCode === test.code
                      );
                      const isChecked = selectedScreenerCodes.includes(test.code);

                      return (
                        <label
                          key={test.code}
                          className={`p-3 rounded-xl border flex items-start gap-2.5 transition text-xs cursor-pointer ${
                            alreadyPrescribed
                              ? 'bg-emerald-50/70 border-emerald-200 text-slate-700'
                              : isChecked
                              ? 'bg-white border-[#1672B9] ring-2 ring-[#1672B9]/15 shadow-2xs'
                              : 'bg-white border-slate-200 hover:border-[#1672B9]/50'
                          }`}
                        >
                          <input
                            type="checkbox"
                            disabled={alreadyPrescribed}
                            checked={alreadyPrescribed || isChecked}
                            onChange={() => toggleScreenerSelection(test.code)}
                            className="mt-0.5 rounded text-[#1672B9]"
                          />
                          <div className="flex-1 space-y-0.5">
                            <div className="flex items-center justify-between gap-2">
                              <strong className="font-bold text-slate-900">{test.code}</strong>
                              {alreadyPrescribed ? (
                                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded">
                                  Prescribed
                                </span>
                              ) : (
                                <span className="text-[10px] text-slate-400">
                                  {test.questionCount} Qs &bull; ~{test.estimatedMinutes}m
                                </span>
                              )}
                            </div>
                            <span className="block text-[11px] text-slate-600 font-medium">
                              {test.title}
                            </span>
                          </div>
                        </label>
                      );
                    })}
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                  <input
                    type="text"
                    placeholder="Optional clinical instructions for patient (e.g., Complete before evening video consult)"
                    value={screenerNote}
                    onChange={(e) => setScreenerNote(e.target.value)}
                    className="flex-1 rounded-xl border border-slate-300 p-2.5 text-xs bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1672B9]/30"
                  />
                  <button
                    type="button"
                    onClick={handlePrescribeScreenings}
                    className="px-5 py-2.5 rounded-xl bg-[#1672B9] hover:bg-[#125ea0] text-white font-bold text-xs transition shadow-sm cursor-pointer flex items-center justify-center gap-1.5 shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Prescribe Screening Tests</span>
                  </button>
                </div>
              </div>

              {/* Prescribed Screeners & Patient Ratings Table */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-[#1672B9]" />
                  <span>
                    Prescribed Screenings &amp; Ratings for {activeCase.consultationId} (
                    {activeCase.prescribedScreenings.length})
                  </span>
                </h4>

                {activeCase.prescribedScreenings.length > 0 ? (
                  <div className="rounded-2xl border border-slate-200 overflow-hidden bg-white">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-600 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                        <tr>
                          <th className="py-2.5 px-3">Screening Test</th>
                          <th className="py-2.5 px-3">Consultation &amp; Doctor</th>
                          <th className="py-2.5 px-3">Status</th>
                          <th className="py-2.5 px-3">Score &amp; Rating</th>
                          <th className="py-2.5 px-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {activeCase.prescribedScreenings.map((scr) => {
                          const isDone = scr.status === 'Completed';
                          return (
                            <tr key={scr.id} className="hover:bg-slate-50/70">
                              <td className="py-3 px-3">
                                <strong className="text-slate-900 font-bold block">
                                  {scr.assessmentTitle}
                                </strong>
                                <span className="text-[10px] font-mono text-[#1672B9]">
                                  {scr.assessmentCode}
                                </span>
                                {scr.clinicalNotes && (
                                  <span className="block text-[10px] text-slate-400 italic">
                                    Note: {scr.clinicalNotes}
                                  </span>
                                )}
                              </td>
                              <td className="py-3 px-3">
                                <span className="font-mono font-semibold text-slate-700 block">
                                  {scr.consultationId}
                                </span>
                                <span className="text-[11px] text-slate-500">
                                  {scr.prescribedByDoctorName}
                                </span>
                              </td>
                              <td className="py-3 px-3">
                                {isDone ? (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                                    Completed
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px]">
                                    Pending Attempt
                                  </span>
                                )}
                              </td>
                              <td className="py-3 px-3">
                                {isDone ? (
                                  <div>
                                    <span className="font-mono font-black text-slate-900 text-sm">
                                      {scr.totalScore}/{scr.maxScore}
                                    </span>
                                    <span className="block text-[10px] font-bold text-rose-600">
                                      {scr.severityLabel || scr.severityGrade}
                                    </span>
                                  </div>
                                ) : (
                                  <span className="text-[11px] text-slate-400 italic">
                                    Awaiting patient
                                  </span>
                                )}
                              </td>
                              <td className="py-3 px-3 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  {isDone ? (
                                    <button
                                      type="button"
                                      onClick={() => handleOpenPrescribedScreeningReport(activeCase, scr)}
                                      className="px-3 py-1.5 rounded-xl bg-[#EAF3FC] hover:bg-[#1672B9] text-[#1672B9] hover:text-white font-bold text-[11px] transition flex items-center gap-1 cursor-pointer"
                                    >
                                      <Eye className="w-3.5 h-3.5" />
                                      <span>Inspect Ratings</span>
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => handleRemovePrescribedScreener(scr.id)}
                                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition cursor-pointer"
                                      title="Remove prescribed screener"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-5 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900">
                    <strong>No Screening Tests Prescribed Yet:</strong> Select one or more screening tests above and click{' '}
                    <strong>Prescribe Screening Tests</strong>. Until prescribed, this patient will not see any screening tests in their portal.
                  </div>
                )}
              </div>
            </div>

            {/* POST-SCREENING THERAPY PRESCRIBER & PATIENT PROGRESS */}
            <div
              id="therapy-prescriber"
              className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold">
                    <Brain className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 font-['Raleway']">
                      Post-Screening Therapy Modules &amp; Patient Progress
                    </h3>
                    <p className="text-xs text-slate-500">
                      Prescribe CBT &amp; digital behavioral therapy modules from Therapy Master after screening evaluation
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-800 font-bold text-[11px] shrink-0">
                  {(activeCase.prescribedTherapies || []).filter((t) => t.status === 'Completed').length}/
                  {(activeCase.prescribedTherapies || []).length} Completed
                </span>
              </div>

              <div className="rounded-2xl bg-indigo-50/45 border border-indigo-200 p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-900">
                    Select One or More Therapy Modules to Prescribe:
                  </span>
                  <span className="text-[11px] font-semibold text-indigo-700">
                    {availableTherapies.length} Active Modules
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {availableTherapies.map((thp) => {
                    const alreadyPrescribed = (activeCase.prescribedTherapies || []).some(
                      (t) => t.moduleCode === thp.moduleCode
                    );
                    const isChecked = selectedTherapyCodes.includes(thp.moduleCode);

                    return (
                      <label
                        key={thp.moduleCode}
                        className={`p-3 rounded-xl border flex items-start gap-2.5 transition text-xs cursor-pointer ${
                          alreadyPrescribed
                            ? 'bg-emerald-50/70 border-emerald-200 text-slate-700'
                            : isChecked
                            ? 'bg-white border-indigo-600 ring-2 ring-indigo-600/15 shadow-2xs'
                            : 'bg-white border-slate-200 hover:border-indigo-400'
                        }`}
                      >
                        <input
                          type="checkbox"
                          disabled={alreadyPrescribed}
                          checked={alreadyPrescribed || isChecked}
                          onChange={() => toggleTherapySelection(thp.moduleCode)}
                          className="mt-0.5 rounded text-indigo-600"
                        />
                        <div className="flex-1 space-y-0.5">
                          <div className="flex items-center justify-between gap-2">
                            <strong className="font-bold text-slate-900 font-mono text-[11px]">
                              {thp.moduleCode}
                            </strong>
                            {alreadyPrescribed && (
                              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded">
                                Prescribed
                              </span>
                            )}
                          </div>
                          <span className="block text-[11px] text-slate-800 font-bold">
                            {thp.title}
                          </span>
                          <span className="block text-[10px] text-slate-500 line-clamp-2">
                            {thp.description}
                          </span>
                        </div>
                      </label>
                    );
                  })}
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                  <input
                    type="text"
                    placeholder="Optional therapist guidance for patient (e.g., Practice urge surfing each evening for 7 days)"
                    value={therapyNote}
                    onChange={(e) => setTherapyNote(e.target.value)}
                    className="flex-1 rounded-xl border border-slate-300 p-2.5 text-xs bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  />
                  <button
                    type="button"
                    onClick={handlePrescribeTherapies}
                    className="px-5 py-2.5 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white font-bold text-xs transition shadow-sm cursor-pointer flex items-center justify-center gap-1.5 shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Prescribe Selected Therapies</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <Brain className="w-4 h-4 text-indigo-600" />
                  <span>
                    Prescribed Therapies for {activeCase.consultationId} (
                    {(activeCase.prescribedTherapies || []).length})
                  </span>
                </h4>

                {(activeCase.prescribedTherapies || []).length > 0 ? (
                  <div className="rounded-2xl border border-slate-200 overflow-hidden bg-white">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-600 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                        <tr>
                          <th className="py-2.5 px-3">Therapy Module</th>
                          <th className="py-2.5 px-3">Status</th>
                          <th className="py-2.5 px-3">Patient Reflection &amp; Progress</th>
                          <th className="py-2.5 px-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {(activeCase.prescribedTherapies || []).map((thp) => {
                          const isDone = thp.status === 'Completed';
                          return (
                            <tr key={thp.id} className="hover:bg-slate-50/70">
                              <td className="py-3 px-3">
                                <strong className="text-slate-900 font-bold block">
                                  {thp.title}
                                </strong>
                                <span className="text-[10px] font-mono text-indigo-700">
                                  {thp.moduleCode}
                                </span>
                                {thp.clinicalNotes && (
                                  <span className="block text-[10px] text-slate-400 italic">
                                    Note: {thp.clinicalNotes}
                                  </span>
                                )}
                              </td>
                              <td className="py-3 px-3">
                                {isDone ? (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                                    Completed
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px]">
                                    Pending Patient
                                  </span>
                                )}
                              </td>
                              <td className="py-3 px-3 max-w-xs">
                                {isDone ? (
                                  <div className="space-y-0.5">
                                    <p className="text-[11px] text-slate-700 line-clamp-2">
                                      &ldquo;{thp.reflectionText}&rdquo;
                                    </p>
                                    {typeof thp.patientMoodBefore === 'number' && typeof thp.patientMoodAfter === 'number' && (
                                      <span className="text-[10px] font-bold text-indigo-700">
                                        Urge/Distress: {thp.patientMoodBefore}/10 &rarr; {thp.patientMoodAfter}/10
                                      </span>
                                    )}
                                  </div>
                                ) : (
                                  <span className="text-[11px] text-slate-400 italic">
                                    Awaiting patient exercise
                                  </span>
                                )}
                              </td>
                              <td className="py-3 px-3 text-right">
                                {!isDone && (
                                  <button
                                    type="button"
                                    onClick={() => handleRemovePrescribedTherapy(thp.id)}
                                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition cursor-pointer"
                                    title="Remove prescribed therapy"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
                    <strong>No Therapies Prescribed Yet:</strong> After reviewing the patient&apos;s screening scores above, select one or more therapy modules to assign for their recovery plan.
                  </div>
                )}
              </div>
            </div>

            {/* STEP 1B: CLINICAL LABORATORY / MEDICAL TESTS ORDERING & SUMMARY REPORTS */}
            <div
              id="lab-test-prescriber"
              className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-blue-50 text-[#186AAB] flex items-center justify-center font-bold">
                    <FlaskConical className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 font-['Raleway']">
                      Medical &amp; Clinical Laboratory Tests (Blood, Endocrinology, Toxicology)
                    </h3>
                    <p className="text-xs text-slate-500">
                      Order pathology/biochemistry panels with normal &amp; negative reference ranges, record values, and generate Summary Reports.
                    </p>
                  </div>
                </div>
                {(activeCase.prescribedLabTests || []).length > 0 && (
                  <button
                    type="button"
                    onClick={() => openLabSummaryReport(activeCase.prescribedLabTests || [])}
                    className="px-3.5 py-2 rounded-xl bg-[#09234B] hover:bg-[#123972] text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shrink-0 shadow-xs"
                  >
                    <Printer className="w-3.5 h-3.5 text-[#E5B54A]" />
                    <span>Full Lab Summary Report ({activeCase.prescribedLabTests?.length})</span>
                  </button>
                )}
              </div>

              {/* Lab Test Multi-Select Box */}
              <div className="rounded-2xl bg-blue-50/45 border border-blue-200/70 p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-900">
                    Select Medical / Clinical Lab Tests to Order:
                  </span>
                  <span className="text-[11px] font-semibold text-[#186AAB]">
                    Prices &amp; Doctor/Clinic/Hospital/Platform Shares Configured by Admin
                  </span>
                </div>

                {availableLabTests.length === 0 ? (
                  <div className="text-xs text-slate-500 p-3 bg-white rounded-xl border border-slate-200">
                    Loading clinical laboratory catalog...
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {availableLabTests.map((lab) => {
                      const alreadyOrdered = (activeCase.prescribedLabTests || []).some(
                        (l) => l.testCode === lab.testCode
                      );
                      const isChecked = selectedLabCodes.includes(lab.testCode);
                      return (
                        <label
                          key={lab.id}
                          className={`p-3 rounded-xl border flex items-start gap-2.5 transition text-xs cursor-pointer ${
                            alreadyOrdered
                              ? 'bg-slate-50 border-slate-200 opacity-65'
                              : isChecked
                              ? 'bg-white border-[#186AAB] ring-2 ring-[#186AAB]/20'
                              : 'bg-white border-slate-200 hover:border-blue-300'
                          }`}
                        >
                          <input
                            type="checkbox"
                            disabled={alreadyOrdered}
                            checked={alreadyOrdered || isChecked}
                            onChange={() => toggleLabTestSelection(lab.testCode)}
                            className="mt-0.5 rounded text-[#186AAB] h-4 w-4 cursor-pointer"
                          />
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <div className="flex items-center justify-between gap-2">
                              <strong className="font-mono text-[11px] text-[#186AAB]">{lab.testCode}</strong>
                              <span className="font-mono font-black text-slate-900">₹{lab.priceInr.toLocaleString('en-IN')}</span>
                            </div>
                            <div className="font-bold text-slate-900">{lab.name}</div>
                            <div className="text-[10px] text-slate-500">
                              {lab.department} &bull; {lab.sampleType} &bull; {(lab.parameters || []).length} analyte(s)
                            </div>
                            <div className="text-[10px] text-slate-400">
                              Split: Dr {lab.doctorSharePercent}% · Lab {lab.clinicLabSharePercent}% · Hosp {lab.hospitalSharePercent}% · Plat {lab.platformFeePercent}%
                            </div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                  <input
                    type="text"
                    placeholder="Optional clinical indication (e.g., Rule out Vitamin D/Thyroid fatigue or Rx hepatic safety baseline)"
                    value={labOrderNote}
                    onChange={(e) => setLabOrderNote(e.target.value)}
                    className="flex-1 rounded-xl border border-slate-300 p-2.5 text-xs bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#186AAB]/30"
                  />
                  <button
                    type="button"
                    onClick={handleOrderLabTests}
                    className="px-5 py-2.5 rounded-xl bg-[#186AAB] hover:bg-[#13548a] text-white font-bold text-xs transition shadow-sm cursor-pointer flex items-center justify-center gap-1.5 shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Order Selected Lab Tests</span>
                  </button>
                </div>
              </div>

              {/* Ordered Lab Tests Table */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <FlaskConical className="w-4 h-4 text-[#186AAB]" />
                  <span>
                    Ordered Medical Lab Tests for {activeCase.consultationId} ({(activeCase.prescribedLabTests || []).length})
                  </span>
                </h4>

                {(activeCase.prescribedLabTests || []).length > 0 ? (
                  <div className="rounded-2xl border border-slate-200 overflow-hidden bg-white">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-600 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                        <tr>
                          <th className="py-2.5 px-3">Medical Lab Test</th>
                          <th className="py-2.5 px-3">Fee (₹)</th>
                          <th className="py-2.5 px-3">Status / Flag</th>
                          <th className="py-2.5 px-3">Normal / Negative Summary</th>
                          <th className="py-2.5 px-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {(activeCase.prescribedLabTests || []).map((lab) => {
                          const isDone = lab.status === 'Completed';
                          return (
                            <tr key={lab.id} className="hover:bg-slate-50/70">
                              <td className="py-3 px-3">
                                <strong className="text-slate-900 font-bold block">{lab.testName}</strong>
                                <span className="text-[10px] font-mono text-[#186AAB]">{lab.testCode}</span>
                                <span className="text-[10px] text-slate-400 ml-1.5">{lab.sampleType}</span>
                              </td>
                              <td className="py-3 px-3 font-mono font-bold text-[#09234B]">
                                ₹{lab.priceInr.toLocaleString('en-IN')}
                              </td>
                              <td className="py-3 px-3">
                                <span className={`inline-flex items-center px-2 py-0.5 rounded-full font-bold text-[10px] border ${
                                  lab.overallSummaryFlag === 'Critical Alert'
                                    ? 'bg-rose-600 text-white border-rose-700'
                                    : lab.overallSummaryFlag === 'Abnormal / Review Required'
                                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                                    : isDone
                                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                    : 'bg-slate-100 text-slate-600 border-slate-200'
                                }`}>
                                  {lab.overallSummaryFlag || (isDone ? 'Evaluated' : 'Sample Pending')}
                                </span>
                              </td>
                              <td className="py-3 px-3 max-w-xs text-[11px] text-slate-600">
                                {isDone ? (
                                  <span className="line-clamp-2">{lab.pathologistImpression || `${lab.results.length} analytes evaluated`}</span>
                                ) : (
                                  <span className="text-slate-400 italic">Awaiting lab numeric / qualitative entry</span>
                                )}
                              </td>
                              <td className="py-3 px-3 text-right whitespace-nowrap">
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => openLabResultEntry(lab)}
                                    className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#186AAB] font-bold text-[11px] cursor-pointer"
                                  >
                                    {isDone ? 'Update Results' : 'Enter Results'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => openLabSummaryReport([lab])}
                                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-[11px] cursor-pointer"
                                  >
                                    Report
                                  </button>
                                  {!isDone && (
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveLabOrder(lab.id)}
                                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                                      title="Cancel lab test order"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
                    <strong>No Medical Lab Tests Ordered Yet:</strong> Select blood, endocrine, or toxicology panels above when medical rule-out or pharmacotherapy baseline labs are indicated.
                  </div>
                )}
              </div>
            </div>

            {/* SOAP Clinical Documentation Console */}
            <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 font-['Raleway']">
                    Step 2: SOAP Clinical Documentation &bull; {activeCase.patientName}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Subjective, Objective, Assessment, Plan &bull; Consultation {activeCase.consultationId}
                  </p>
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
                  <label className="font-bold text-slate-800 block mb-1">
                    S - Subjective (Patient reported urges, sleep latency, feelings):
                  </label>
                  <textarea
                    rows={2}
                    value={subjective}
                    onChange={(e) => setSubjective(e.target.value)}
                    disabled={isSoapSigned}
                    className="w-full rounded-xl border border-slate-300 p-2.5 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#1672B9]/30 disabled:bg-slate-50"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-slate-800">
                      O - Objective (Completed screener ratings &amp; telemetry):
                    </label>
                    {completedScreenings.length > 0 && (
                      <button
                        type="button"
                        disabled={isSoapSigned}
                        onClick={() => {
                          const summary = completedScreenings
                            .map((s) => `${s.assessmentCode}: ${s.totalScore}/${s.maxScore} (${s.severityLabel})`)
                            .join(' | ');
                          setObjective((prev) => `${prev}\nPrescribed Screener Scores: ${summary}`);
                        }}
                        className="text-[10px] text-[#1672B9] font-bold hover:underline cursor-pointer"
                      >
                        + Insert Screener Ratings
                      </button>
                    )}
                  </div>
                  <textarea
                    rows={2}
                    value={objective}
                    onChange={(e) => setObjective(e.target.value)}
                    disabled={isSoapSigned}
                    className="w-full rounded-xl border border-slate-300 p-2.5 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#1672B9]/30 disabled:bg-slate-50"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    A - Assessment (Clinical evaluation &amp; diagnosis):
                  </label>
                  <textarea
                    rows={2}
                    value={assessment}
                    onChange={(e) => setAssessment(e.target.value)}
                    disabled={isSoapSigned}
                    className="w-full rounded-xl border border-slate-300 p-2.5 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#1672B9]/30 disabled:bg-slate-50"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    P - Plan (CBT exercises, curfew contract, medical support):
                  </label>
                  <textarea
                    rows={2}
                    value={plan}
                    onChange={(e) => setPlan(e.target.value)}
                    disabled={isSoapSigned}
                    className="w-full rounded-xl border border-slate-300 p-2.5 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#1672B9]/30 disabled:bg-slate-50"
                  />
                </div>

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

            {/* STEP 3: MEDICAL PRESCRIBING & PRINTABLE E-RX CONSOLE */}
            <div
              id="prescribing-console"
              className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-[#EAF3FC] text-[#1672B9] flex items-center justify-center font-bold">
                    <Pill className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900 font-['Raleway']">
                        Step 3: Medical Prescribing Console &bull; {activeCase.patientName}
                      </h3>
                      <span className="px-2 py-0.5 rounded-full bg-[#EAF3FC] text-[#1672B9] text-[10px] font-bold border border-[#1672B9]/20">
                        {patientMedications.length}{' '}
                        {patientMedications.length === 1 ? 'Medication' : 'Medications'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      Prescribe medicine based on screening ratings &bull; Print or download official E-Prescription slip
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleIssueAndOpenPrescription}
                    className="px-3.5 py-2 rounded-xl bg-[#09234B] hover:bg-[#123972] text-white font-bold text-xs transition shadow-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5 text-[#E5B54A] fill-[#E5B54A]" />
                    <span>Sign &amp; Print Rx</span>
                  </button>
                </div>
              </div>

              {/* Screening Ratings Basis Banner */}
              <div
                className={`rounded-2xl p-3.5 border text-xs flex flex-wrap items-center justify-between gap-2 ${
                  completedScreenings.length > 0
                    ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                    : 'bg-amber-50/70 border-amber-200 text-amber-900'
                }`}
              >
                {completedScreenings.length > 0 ? (
                  <>
                    <div className="space-y-0.5">
                      <strong className="font-bold block">
                        Completed Screening Basis ({completedScreenings.length} Evaluated):
                      </strong>
                      <span>
                        {completedScreenings
                          .map(
                            (s) =>
                              `${s.assessmentCode}: ${s.totalScore}/${s.maxScore} (${s.severityLabel})`
                          )
                          .join(' | ')}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleOpenPrescribedScreeningReport(activeCase, completedScreenings[0])
                      }
                      className="px-3 py-1 rounded-lg bg-white border border-emerald-300 text-emerald-800 font-bold hover:bg-emerald-100 cursor-pointer text-[11px]"
                    >
                      Inspect Full Ratings
                    </button>
                  </>
                ) : (
                  <div>
                    <strong>Awaiting Screening Completion:</strong>{' '}
                    {pendingScreenings.length > 0
                      ? `${pendingScreenings.length} prescribed screener(s) still pending patient attempt.`
                      : 'No screeners prescribed yet in Step 1.'}
                  </div>
                )}
              </div>

              {/* 1-Click Fast Clinical Formulary Bar */}
              <div className="rounded-2xl bg-gradient-to-r from-[#EAF3FC] via-blue-50 to-indigo-50/60 border border-[#1672B9]/30 p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-amber-500 fill-amber-500" />
                    <span className="text-xs font-black uppercase tracking-wider text-slate-900">
                      1-Click Fast Clinical Formulary (Instant Add):
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                  {FAST_FORMULARY_ITEMS.map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleFastPrescribe(item)}
                      className="p-2 rounded-xl bg-white hover:bg-[#1672B9] hover:text-white border border-slate-200/90 hover:border-[#1672B9] text-slate-800 text-left transition shadow-2xs cursor-pointer group space-y-0.5"
                    >
                      <strong className="text-[11px] font-bold block truncate group-hover:text-white">
                        + {item.name.split(' (')[0]}
                      </strong>
                      <div className="flex items-center justify-between text-[10px] text-slate-400 group-hover:text-cyan-100 font-mono">
                        <span>{item.dosage.split(' ')[0]} {item.dosage.split(' ')[1] || ''}</span>
                        <span className="font-bold">{item.duration.split(' ')[0]}d</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Protocol Templates */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleApplyPresetToPatient(PRESET_CIRCADIAN, 'Circadian Sleep Reset')}
                  className="p-3 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-[#EAF3FC] text-left transition text-xs space-y-1 cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <strong className="text-slate-900 font-bold">Circadian Sleep Reset</strong>
                    <span className="text-[10px] font-mono text-slate-400">21 Days</span>
                  </div>
                  <span className="text-slate-500 block text-[11px]">Melatonin 3mg + L-Theanine</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyPresetToPatient(PRESET_ADHD, 'ADHD Focus Protocol')}
                  className="p-3 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-[#EAF3FC] text-left transition text-xs space-y-1 cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <strong className="text-slate-900 font-bold">ADHD Focus Protocol</strong>
                    <span className="text-[10px] font-mono text-slate-400">30 Days</span>
                  </div>
                  <span className="text-slate-500 block text-[11px]">Alpha-GPC + Magnesium</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyPresetToPatient(PRESET_ADOLESCENT, 'Adolescent Curfew Pact')}
                  className="p-3 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-[#EAF3FC] text-left transition text-xs space-y-1 cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <strong className="text-slate-900 font-bold">Adolescent Curfew Pact</strong>
                    <span className="text-[10px] font-mono text-slate-400">30-60 Days</span>
                  </div>
                  <span className="text-slate-500 block text-[11px]">Magnesium + Vitamin D3</span>
                </button>
              </div>

              {/* Hospital Letterhead, Complaints & Next Review Strip */}
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                    Hospital / Clinic Name (Shown on Rx Header)
                  </label>
                  <input
                    type="text"
                    value={rxHospitalName}
                    onChange={(e) => setRxHospitalName(e.target.value)}
                    placeholder="e.g. PhoneDeAddict Digital Behavioral Health Hospital"
                    className="w-full rounded-xl border border-slate-300 p-2 text-xs font-bold text-slate-900 bg-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                    Next Review / Follow-Up
                  </label>
                  <input
                    type="text"
                    value={rxNextReview}
                    onChange={(e) => setRxNextReview(e.target.value)}
                    placeholder="e.g. After 2 weeks (14 Days)"
                    className="w-full rounded-xl border border-slate-300 p-2 text-xs font-bold text-slate-900 bg-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                    Chief Complaints
                  </label>
                  <input
                    type="text"
                    value={rxChiefComplaints}
                    onChange={(e) => setRxChiefComplaints(e.target.value)}
                    placeholder="Patient chief complaints..."
                    className="w-full rounded-xl border border-slate-300 p-2 text-xs text-slate-800 bg-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                    Diagnosis (ICD-10)
                  </label>
                  <input
                    type="text"
                    value={rxDiagnosis}
                    onChange={(e) => setRxDiagnosis(e.target.value)}
                    placeholder="Clinical diagnosis..."
                    className="w-full rounded-xl border border-slate-300 p-2 text-xs font-semibold text-slate-900 bg-white"
                  />
                </div>
              </div>

              {/* Prescribed Medications Table */}
              <div className="space-y-2 pt-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                    <span className="font-serif text-lg font-black text-[#1672B9]">℞</span>
                    <span>Current Prescribed Regimen ({patientMedications.length})</span>
                  </h4>
                  <span className="text-[10px] font-bold text-slate-500">
                    M = Morning · A = Afternoon · E = Evening · N = Night
                  </span>
                </div>

                {patientMedications.length > 0 ? (
                  <div className="rounded-2xl border border-slate-200 overflow-x-auto bg-white">
                    <table className="w-full text-left text-xs min-w-[780px]">
                      <thead className="bg-slate-100 text-slate-700 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                        <tr>
                          <th className="py-2.5 px-2.5 w-10">S.No</th>
                          <th className="py-2.5 px-3">Medicine Name &amp; Food Intake</th>
                          <th className="py-2.5 px-2.5">Type of Med</th>
                          <th className="py-2.5 px-2 text-center w-12">M</th>
                          <th className="py-2.5 px-2 text-center w-12">A</th>
                          <th className="py-2.5 px-2 text-center w-12">E</th>
                          <th className="py-2.5 px-2 text-center w-12">N</th>
                          <th className="py-2.5 px-2.5">Duration</th>
                          <th className="py-2.5 px-2 text-center w-16">Qty</th>
                          <th className="py-2.5 px-2 text-right">Remove</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-800">
                        {patientMedications.map((rawMed, idx) => {
                          const m = normalizeRxMedication(rawMed);
                          return (
                            <tr key={idx} className="hover:bg-blue-50/30">
                              <td className="py-2.5 px-2.5 font-mono font-bold text-slate-500">{idx + 1}</td>
                              <td className="py-2.5 px-3 space-y-1">
                                <span className="font-bold text-slate-900 block uppercase text-[11px]">{m.name}</span>
                                <div className="flex flex-wrap items-center gap-1">
                                  {['After food', 'Before food', 'With food', 'As needed (SOS)'].map((ft) => (
                                    <button
                                      key={ft}
                                      type="button"
                                      onClick={() => handleUpdateMedField(idx, { foodTiming: ft })}
                                      className={`text-[9px] px-1.5 py-0.5 rounded font-bold border cursor-pointer ${
                                        m.foodTiming === ft
                                          ? 'bg-[#09234B] text-white border-[#09234B]'
                                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                                      }`}
                                    >
                                      {ft}
                                    </button>
                                  ))}
                                </div>
                                {m.instructions && m.instructions !== m.foodTiming && (
                                  <span className="text-[10px] text-slate-500 block">{m.instructions}</span>
                                )}
                              </td>
                              <td className="py-2.5 px-2.5">
                                <select
                                  value={m.medType}
                                  onChange={(e) => handleUpdateMedField(idx, { medType: e.target.value })}
                                  className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold bg-white text-slate-800"
                                >
                                  {MED_TYPE_OPTIONS.map((t) => (
                                    <option key={t} value={t}>{t}</option>
                                  ))}
                                </select>
                              </td>
                              {(['morningDose', 'afternoonDose', 'eveningDose', 'nightDose'] as const).map((field) => (
                                <td key={field} className="py-2.5 px-1 text-center">
                                  <input
                                    type="text"
                                    value={m[field]}
                                    onChange={(e) => handleUpdateMedField(idx, { [field]: e.target.value })}
                                    className="w-10 text-center rounded-lg border border-slate-200 py-1 font-mono font-bold text-slate-900 bg-slate-50 focus:bg-white focus:border-[#1672B9]"
                                  />
                                </td>
                              ))}
                              <td className="py-2.5 px-2.5">
                                <span className="inline-flex items-center gap-1 font-mono font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100 text-[11px] mb-1">
                                  {m.duration}
                                </span>
                                <div className="flex gap-1 flex-wrap">
                                  {['5d', '7d', '14d', '21d', '30d'].map((d) => (
                                    <button
                                      key={d}
                                      type="button"
                                      onClick={() => handleUpdateMedDuration(idx, d.replace('d', ' Days'))}
                                      className="text-[9px] px-1 rounded bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 font-mono font-bold cursor-pointer"
                                    >
                                      {d}
                                    </button>
                                  ))}
                                </div>
                              </td>
                              <td className="py-2.5 px-2 text-center">
                                <input
                                  type="text"
                                  value={m.totalQty}
                                  onChange={(e) => handleUpdateMedField(idx, { totalQty: e.target.value })}
                                  className="w-12 text-center rounded-lg border border-slate-200 py-1 font-mono font-black text-[#09234B] bg-white"
                                />
                              </td>
                              <td className="py-2.5 px-2 text-right">
                                <button
                                  type="button"
                                  onClick={() => handleRemoveMedicineFromPatient(idx)}
                                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-5 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-center text-xs text-slate-500">
                    No medicines added yet. Use the 1-Click Formulary above or enter custom medicines below.
                  </div>
                )}
              </div>

              {/* Add Custom Medicine Form (Hospital Rx Format) */}
              <div className="rounded-2xl bg-[#EAF3FC]/50 border border-[#1672B9]/20 p-4 space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <PlusCircle className="w-4 h-4 text-[#1672B9]" />
                    <h4 className="font-bold uppercase tracking-wider text-slate-900">
                      Add Medicine, Type, Schedule (M-A-E-N), Food Timing &amp; Qty
                    </h4>
                  </div>
                  <span className="text-[10px] font-semibold text-slate-500">M=Morning · A=Afternoon · E=Evening · N=Night</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                  <div className="sm:col-span-2">
                    <label className="text-[10px] font-bold text-slate-600 block mb-1">Medicine Name</label>
                    <input
                      type="text"
                      placeholder="e.g. TAB MELATONIN 3MG / CAP NEXPRO RD 20"
                      value={newMedName}
                      onChange={(e) => setNewMedName(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 p-2 font-semibold text-slate-900 bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-1">Type of Medicine</label>
                    <select
                      value={newMedType}
                      onChange={(e) => setNewMedType(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 p-2 text-slate-900 bg-white font-semibold"
                    >
                      {MED_TYPE_OPTIONS.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-1">Before / After Food</label>
                    <select
                      value={newMedFoodTiming}
                      onChange={(e) => setNewMedFoodTiming(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 p-2 text-slate-900 bg-white font-semibold"
                    >
                      {FOOD_TIMING_OPTIONS.map((ft) => (
                        <option key={ft} value={ft}>{ft}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-1 text-center">Morning (M)</label>
                    <input
                      type="text"
                      value={newMedM}
                      onChange={(e) => setNewMedM(e.target.value)}
                      placeholder="1"
                      className="w-full text-center rounded-xl border border-slate-300 p-2 font-mono font-bold text-slate-900 bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-1 text-center">Afternoon (A)</label>
                    <input
                      type="text"
                      value={newMedA}
                      onChange={(e) => setNewMedA(e.target.value)}
                      placeholder="0"
                      className="w-full text-center rounded-xl border border-slate-300 p-2 font-mono font-bold text-slate-900 bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-1 text-center">Evening (E)</label>
                    <input
                      type="text"
                      value={newMedE}
                      onChange={(e) => setNewMedE(e.target.value)}
                      placeholder="0"
                      className="w-full text-center rounded-xl border border-slate-300 p-2 font-mono font-bold text-slate-900 bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-1 text-center">Night (N)</label>
                    <input
                      type="text"
                      value={newMedN}
                      onChange={(e) => setNewMedN(e.target.value)}
                      placeholder="1"
                      className="w-full text-center rounded-xl border border-slate-300 p-2 font-mono font-bold text-slate-900 bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-1">Duration</label>
                    <input
                      type="text"
                      value={newMedDays}
                      onChange={(e) => setNewMedDays(e.target.value)}
                      placeholder="7 Days"
                      className="w-full rounded-xl border border-slate-300 p-2 font-mono font-bold text-slate-900 bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-1 text-center">Total Qty</label>
                    <input
                      type="text"
                      value={newMedQty}
                      onChange={(e) => {
                        setNewMedQtyManual(true);
                        setNewMedQty(e.target.value);
                      }}
                      placeholder="14"
                      className="w-full text-center rounded-xl border border-slate-300 p-2 font-mono font-black text-[#09234B] bg-white"
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
                  <input
                    type="text"
                    placeholder="Additional instruction (optional, e.g. Take with warm water / Thin layer on site)"
                    value={newMedInstructions}
                    onChange={(e) => setNewMedInstructions(e.target.value)}
                    className="flex-1 rounded-xl border border-slate-300 p-2.5 text-slate-900 bg-white"
                  />
                  <button
                    type="button"
                    onClick={handleAddMedicineToPatient}
                    className="px-5 py-2.5 rounded-xl bg-[#1672B9] hover:bg-[#125ea0] text-white font-bold text-xs cursor-pointer flex items-center justify-center gap-1.5 shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>+ Add Medicine to Prescription</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleIssueAndOpenPrescription}
                  className="flex-1 rounded-xl bg-slate-900 hover:bg-slate-800 text-white py-3 font-bold transition shadow-sm cursor-pointer flex items-center justify-center gap-2 text-xs"
                >
                  <Lock className="w-4 h-4 text-emerald-400" />
                  <span>
                    Sign, Save &amp; Print Official E-Prescription ({patientMedications.length} Meds)
                  </span>
                </button>
              </div>
            </div>

            {/* Discharge Summary Card */}
            <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <FileCheck2 className="h-5 w-5 text-[#1672B9]" />
                  <h3 className="text-base font-bold text-slate-900 font-['Raleway']">
                    Clinical Discharge Summary &amp; Treatment History &bull; {activeCase.patientName}
                  </h3>
                </div>
              </div>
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

          {/* Right Column: Schedule & Safety */}
          <div className="space-y-8">
            <div className="rounded-3xl bg-white p-6 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Calendar className="h-5 w-5 text-[#1672B9]" />
                <h3 className="text-base font-bold text-slate-900 font-['Raleway']">
                  Paid Consultation Queue
                </h3>
              </div>

              <div className="space-y-3 text-xs">
                {patientCases.slice(0, 4).map((c) => (
                  <div
                    key={c.id}
                    onClick={() => setSelectedPatientId(c.id)}
                    className="rounded-2xl p-4 bg-slate-50 border border-slate-200 space-y-2 cursor-pointer hover:border-[#1672B9]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{c.patientName}</span>
                      <span className="text-[10px] font-mono font-bold text-[#1672B9]">
                        {c.consultationId}
                      </span>
                    </div>
                    <p className="text-slate-500 text-[11px]">
                      {c.doctorName} &bull; {c.workflowStatus}
                    </p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onJoinVideoRoom({
                          id: c.consultationId,
                          practitionerName: session?.displayName || c.doctorName,
                          practitionerSpecialty: c.doctorSpecialty,
                          patientName: c.patientName,
                          scheduledStartUtc: new Date().toISOString(),
                          scheduledEndUtc: new Date(Date.now() + 45 * 60000).toISOString(),
                          durationMinutes: 45,
                          status: 'InSession',
                          meetingUrl: 'https://meet.phonedetox.org/room/telehealth'
                        });
                      }}
                      className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-[#1672B9] px-3 py-2 font-bold text-white shadow-xs hover:bg-[#125ea0] transition cursor-pointer text-xs"
                    >
                      <Video className="h-4 w-4" /> Start Consultation
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl bg-[#EAF3FC]/50 p-6 border border-[#1672B9]/20 space-y-3 text-xs text-slate-700">
              <div className="flex items-center gap-2 text-[#1672B9] font-bold uppercase tracking-wider text-[11px]">
                <ShieldCheck className="w-4 h-4" />
                <span>Clinical Workflow Protocol</span>
              </div>
              <ul className="space-y-2 list-disc pl-4 text-[11px] text-slate-600">
                <li>
                  <strong className="text-slate-900">1. Verify Paid Intake:</strong> Confirm patient registration and consultation fee settlement.
                </li>
                <li>
                  <strong className="text-slate-900">2. Prescribe Screeners:</strong> Assign validated screening instruments tailored to symptoms.
                </li>
                <li>
                  <strong className="text-slate-900">3. Review Ratings &amp; Prescribe Rx:</strong> Inspect item-level patient ratings before signing &amp; printing medications.
                </li>
              </ul>
            </div>
          </div>
        </div>
          </>
        )}
      </div>

      {/* Non-Blocking Toast Notifications */}
      <div className="fixed top-24 right-4 z-50 flex flex-col gap-2 pointer-events-none max-w-sm">
        {toasts.map((t) => (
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

      {/* Screening Ratings Detail Modal */}
      <ClinicalScreeningDetailModal
        isOpen={isScreeningModalOpen}
        onClose={() => setIsScreeningModalOpen(false)}
        report={selectedScreeningReport}
      />

      {/* Printable Official Medical E-Prescription Modal */}
      <PrescriptionModal
        isOpen={isPrescriptionModalOpen}
        onClose={() => setIsPrescriptionModalOpen(false)}
        prescription={activePrescription}
        canEdit={true}
        onSavePrescription={(updatedRx) => {
          setActivePrescription(updatedRx);
          setPatientMedications(updatedRx.medications);
          if (activeCase) {
            saveConsultationPrescription(activeCase.consultationId, updatedRx);
            showToast(`Official E-Prescription for ${activeCase.patientName} updated and signed.`);
          }
        }}
      />

      {/* Clinical Discharge Summary Modal */}
      <DischargeSummaryModal
        isOpen={isDischargeModalOpen}
        onClose={() => setIsDischargeModalOpen(false)}
        summary={activeDischargeSummary}
      />

      {/* Clinician Weekly Schedule & Block Slots Modal */}
      <DoctorScheduleModal
        isOpen={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
        practitionerId={matchedOwnPractitioner?.id || ''}
        practitionerName={matchedOwnPractitioner?.name || session?.displayName || 'Clinician'}
        onScheduleSaved={() => showToast('Weekly slots & blocked dates updated cleanly.')}
      />

      {/* Reschedule Patient Consultation Modal */}
      <RescheduleModal
        isOpen={!!rescheduleTarget}
        onClose={() => setRescheduleTarget(null)}
        appointment={rescheduleTarget}
        rescheduledByLabel="Doctor"
        onSuccess={() => showToast('Appointment slot rescheduled successfully.')}
      />

      {/* Enter / Update Clinical Laboratory Results Modal */}
      {activeLabEntryOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full p-6 sm:p-8 space-y-5 border border-slate-200 my-8">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  Record Lab Results: {activeLabEntryOrder.testName}
                </h3>
                <p className="text-xs text-slate-500">
                  {activeLabEntryOrder.testCode} &bull; {activeLabEntryOrder.sampleType} &bull; Auto-flags against Normal &amp; Negative reference ranges
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveLabEntryOrder(null)}
                className="text-slate-400 hover:text-slate-700 text-xl font-bold cursor-pointer"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSaveLabResults} className="space-y-4 text-xs">
              <div className="space-y-2.5 max-h-[50vh] overflow-y-auto pr-1">
                {(activeLabEntryOrder.results || []).map((param) => {
                  const draft = labResultDrafts[param.parameterId] || { observedValue: '', observedText: '' };
                  const numParsed = draft.observedValue.trim() === '' ? null : parseFloat(draft.observedValue);
                  const liveFlag = evaluateLabParameterFlag(
                    {
                      resultType: param.resultType,
                      normalMin: param.normalMin,
                      normalMax: param.normalMax,
                      expectedNegativeValue: param.expectedNegativeValue || 'Negative',
                      criticalLow: param.criticalLow,
                      criticalHigh: param.criticalHigh
                    },
                    numParsed,
                    draft.observedText
                  );
                  return (
                    <div key={param.parameterId} className="rounded-xl border border-slate-200 bg-slate-50 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <strong className="text-slate-900 block">{param.parameterName}</strong>
                        <span className="text-[11px] text-slate-500">
                          Reference:{' '}
                          {param.resultType === 'Qualitative'
                            ? `Expected ${param.expectedNegativeValue || 'Negative'}`
                            : `${param.normalMin ?? '—'} – ${param.normalMax ?? '—'} ${param.unit}`}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {param.resultType === 'Qualitative' ? (
                          <select
                            value={draft.observedText || 'Negative'}
                            onChange={(e) =>
                              setLabResultDrafts((prev) => ({
                                ...prev,
                                [param.parameterId]: { ...draft, observedText: e.target.value }
                              }))
                            }
                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-bold text-slate-900"
                          >
                            <option value="Negative">Negative</option>
                            <option value="Non-Reactive">Non-Reactive</option>
                            <option value="Positive">Positive</option>
                            <option value="Borderline / Reactive">Borderline / Reactive</option>
                          </select>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              step="0.01"
                              placeholder="Value"
                              value={draft.observedValue}
                              onChange={(e) =>
                                setLabResultDrafts((prev) => ({
                                  ...prev,
                                  [param.parameterId]: { ...draft, observedValue: e.target.value }
                                }))
                              }
                              className="w-24 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono font-bold text-slate-900"
                            />
                            <span className="text-[11px] text-slate-500 font-medium">{param.unit}</span>
                          </div>
                        )}
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${
                          liveFlag === 'Normal' || liveFlag === 'Negative'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : liveFlag === 'Critical' || liveFlag === 'Positive'
                            ? 'bg-rose-50 text-rose-800 border-rose-200'
                            : liveFlag === 'Pending'
                            ? 'bg-slate-100 text-slate-500 border-slate-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}>
                          {liveFlag}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Pathologist / Clinician Summary Impression</label>
                <textarea
                  rows={2}
                  value={labImpressionDraft}
                  onChange={(e) => setLabImpressionDraft(e.target.value)}
                  placeholder="Enter clinical interpretation and correlation notes..."
                  className="w-full rounded-xl border border-slate-300 p-2.5 text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setActiveLabEntryOrder(null)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#186AAB] text-white font-bold hover:bg-[#13548a] shadow-md cursor-pointer"
                >
                  Save Results &amp; Flag Ranges
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Clinical Laboratory Summary Report Modal */}
      <LabSummaryReportModal
        isOpen={isLabReportOpen}
        onClose={() => setIsLabReportOpen(false)}
        consultation={activeCase || null}
        labTests={labReportTargets}
      />
    </div>
  );
};
