import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import {
  getAllConsultations,
  subscribeWorkflowStore,
  doesConsultationBelongToDoctor,
  normalizeDoctorName
} from '../api/clinicalWorkflowStore';
import { 
  Receipt, 
  CreditCard, 
  QrCode, 
  Building2, 
  Banknote, 
  Search, 
  Filter, 
  CheckCircle2, 
  RotateCcw, 
  Clock, 
  AlertCircle, 
  ArrowUpRight, 
  DollarSign, 
  User, 
  Stethoscope, 
  Video, 
  Calendar, 
  Printer, 
  ExternalLink,
  PlusCircle,
  TrendingUp,
  FileText,
  HeartHandshake,
  Activity,
  Pill,
  FileCheck2
} from 'lucide-react';
import { 
  PaymentDashboardRecord, 
  AppointmentPaymentStatus, 
  PaymentMethodType, 
  MedicalInvoice,
  UserSession,
  MedicalPrescription,
  ClinicalDischargeSummary,
  RevenueShareRule
} from '../types';
import { calculateRevenueBreakdown, STAKEHOLDER_META, SCOPE_LABELS } from '../api/revenueUtils';
import { ClinicalScreeningDetailModal, ScreeningReportData } from '../components/ClinicalScreeningDetailModal';
import { PrescriptionModal } from '../components/PrescriptionModal';
import { DischargeSummaryModal } from '../components/DischargeSummaryModal';
import { RescheduleModal, RescheduleTarget } from '../components/RescheduleModal';

interface Props {
  session: UserSession | null;
  onOpenInvoice: (invoice: MedicalInvoice) => void;
  onBookNewAppointment: () => void;
  onJoinVideoRoom?: (apptId: string) => void;
}

const buildDefaultPrescription = (rec: PaymentDashboardRecord): MedicalPrescription => {
  return {
    id: `rx-${rec.id}`,
    rxNumber: `RX-2026-${rec.appointmentId.replace(/[^0-9]/g, '') || '8841'}`,
    date: rec.scheduledTime.includes('2026') ? rec.scheduledTime.split(',')[0] : '28 Nov 2026',
    appointmentId: rec.appointmentId,
    patientName: rec.patientName,
    patientId: rec.invoice.patientId || `PAT-${rec.id}`,
    patientAge: rec.patientAge || 24,
    patientGender: rec.patientCohort === 'Parent' ? 'Female' : 'Male',
    doctorName: rec.doctorName,
    doctorSpecialty: rec.doctorSpecialty,
    doctorLicense: rec.invoice.doctorLicense || 'RCI-ND-2024-884',
    doctorHospitalClinic: 'PhoneDeAddict Digital Behavioral Health Clinic',
    clinicalDiagnosis: rec.patientCohort === 'Parent'
      ? 'ICD-10 Z62.820 Parent-child conflict regarding smartphone screen limits; F63.89 Adolescent screen impulse dysregulation.'
      : 'ICD-10 F63.89 Other impulse control disorders (Compulsive Smartphone Dependency); G47.20 Circadian sleep onset latency disruption.',
    medications: rec.patientCohort === 'Parent'
      ? [
          {
            name: 'Magnesium L-Threonate 144mg',
            dosage: '1 Capsule',
            frequency: 'Once daily at bedtime',
            timing: 'After dinner (09:00 PM)',
            duration: '30 Days',
            instructions: 'Calms parental anxiety and supports natural restorative sleep phase.'
          }
        ]
      : [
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
    digitalSignature: `SIG_${rec.invoice.doctorLicense || 'RCI'}_${rec.appointmentId}`,
    signedAt: new Date().toISOString()
  };
};

const buildDefaultDischargeSummary = (rec: PaymentDashboardRecord): ClinicalDischargeSummary => {
  const isCompleted = rec.status === 'Completed';
  return {
    id: `dis-${rec.id}`,
    summaryNumber: `DIS-2026-${rec.appointmentId.replace(/[^0-9]/g, '') || '9102'}`,
    admissionDate: '01 Nov 2026',
    dischargeDate: rec.scheduledTime.includes('2026') ? rec.scheduledTime.split(',')[0] : '28 Nov 2026',
    appointmentId: rec.appointmentId,
    patientName: rec.patientName,
    patientId: rec.invoice.patientId || `PAT-${rec.id}`,
    patientAge: rec.patientAge || 24,
    patientGender: rec.patientCohort === 'Parent' ? 'Female' : 'Male',
    guardianName: rec.patientCohort === 'Parent' ? 'Sunita Mehra (Self / Mother)' : undefined,
    doctorName: rec.doctorName,
    doctorSpecialty: rec.doctorSpecialty,
    doctorLicense: rec.invoice.doctorLicense || 'RCI-ND-2024-884',
    department: 'Department of Digital Behavioral Addiction & Tele-Psychotherapy',
    clinicalStatus: isCompleted ? 'Discharged - Goals Achieved' : 'Maintenance Therapy',
    chiefComplaints: [
      'Compulsive smartphone usage exceeding 7.5 hours per day across social feeds and short videos.',
      'Severe sleep onset latency (>90 mins) caused by bedtime scrolling in dark rooms.',
      'Marked withdrawal irritability and restlessness when separated from mobile device.',
      'Significant academic/work concentration disruption and daytime psychomotor fatigue.'
    ],
    clinicalDiagnosis: {
      primaryIcd: 'ICD-10 F63.89',
      primaryDescription: 'Other impulse control disorders: Compulsive Digital Screen & Smartphone Dependency',
      secondaryIcd: 'ICD-10 G47.20',
      secondaryDescription: 'Circadian rhythm sleep disorder, delayed sleep phase type secondary to nocturnal blue-light exposure'
    },
    psychometricProgress: {
      testName: 'Smartphone Addiction Scale (SAS-SV Kwon et al.)',
      baselineScore: rec.patientCohort === 'Parent' ? 38 : 50,
      baselineSeverity: 'Severe Risk (83% Impairment)',
      dischargeScore: isCompleted ? 21 : 28,
      dischargeSeverity: isCompleted ? 'Sub-Clinical / Controlled' : 'Mild Risk',
      maxScore: 60,
      percentImprovement: isCompleted ? 58 : 44
    },
    telemetryProgress: {
      baselineScreenHours: 7.8,
      dischargeScreenHours: isCompleted ? 2.1 : 3.4,
      screenReductionPercent: isCompleted ? 73 : 56,
      bedtimeLatencyBaselineMins: 110,
      bedtimeLatencyDischargeMins: isCompleted ? 15 : 30
    },
    courseOfTreatment: [
      'Diagnostic Intake & Risk Triage: Evaluated baseline SAS-SV screener and sleep chronotype telemetry.',
      'Guided Cognitive Behavioral Therapy (CBT): Completed 6 modules addressing FOMO cognitive distortions and boredom intolerance.',
      'Urge Surfing Behavioral Practice: Implemented 2-minute delayed impulse response drills to break automatic reaching loops.',
      'Environmental Restructuring & Curfew: Deployed physical bedroom phone docking station with strict 10:00 PM lights-out rule.',
      'Dyadic & Family Agreements: Structured parent-teen digital contract establishing offline dinner hours and screen-free study blocks.'
    ],
    medicationsAtDischarge: [
      {
        name: 'Melatonin 3mg (Delayed Release)',
        dosage: '1 Tab at 09:15 PM',
        duration: 'Taper off over 14 days'
      },
      {
        name: 'L-Theanine 200mg',
        dosage: '1 Cap with dinner',
        duration: 'Completed / Discontinued'
      }
    ],
    conditionAtDischarge: isCompleted
      ? 'Patient achieved full clinical stabilization. Impulse control normalized, daily screen quota maintained below 2.5 hours, bedtime sleep latency restored to normal range (<20 mins). Zero reported withdrawal irritability.'
      : 'Patient showing substantial positive clinical response with 56% screen reduction. Currently progressing through maintenance therapy modules.',
    dischargeAdviceAndLifestyle: [
      'Maintain living-room phone charging dock permanently. No screens allowed in sleeping quarters.',
      'Continue logging daily screen quota inside PhoneDeAddict recovery gamification suite.',
      'Engage in a minimum of 45 minutes of daily outdoor physical activity or sports.',
      'Conduct monthly self-administered SAS-SV screening to monitor potential relapse triggers.'
    ],
    followUpPlan: '30-day tele-checkin via PhoneDeAddict portal or in-clinic review as needed.',
    emergencyHelpline: 'Tele-MANAS Toll-Free 14416 / National Helpline 988',
    signedByDoctor: rec.doctorName,
    signedByDirector: 'Dr. Rajesh Kapoor, M.D. (AIIMS)',
    signedAt: new Date().toISOString()
  };
};

export const PaymentAppointmentsDashboardView: React.FC<Props> = ({
  session,
  onOpenInvoice,
  onBookNewAppointment,
  onJoinVideoRoom
}) => {
  // Screening report modal state
  const [selectedScreeningReport, setSelectedScreeningReport] = useState<ScreeningReportData | null>(null);
  const [isScreeningModalOpen, setIsScreeningModalOpen] = useState(false);

  // Prescription modal state
  const [activePrescription, setActivePrescription] = useState<MedicalPrescription | null>(null);
  const [isPrescriptionModalOpen, setIsPrescriptionModalOpen] = useState(false);

  // Discharge summary & treatment history modal state
  const [activeDischargeSummary, setActiveDischargeSummary] = useState<ClinicalDischargeSummary | null>(null);
  const [isDischargeModalOpen, setIsDischargeModalOpen] = useState(false);

  // Mock seeded state for comprehensive financial & appointment dashboard
  const [records, setRecords] = useState<PaymentDashboardRecord[]>([
    {
      id: 'PAY-101',
      appointmentId: 'APPT-2026-881',
      patientName: 'Aditya Verma',
      patientAge: 24,
      patientCohort: 'Adult',
      patientPhone: '+91 98765 43210',
      doctorName: 'Dr. Ananya Sharma',
      doctorSpecialty: 'Clinical Psychologist',
      scheduledTime: 'Today, 06:00 PM IST',
      durationMinutes: 45,
      consultationMode: 'Video Telehealth',
      amount: 1500,
      paymentMethod: 'UPI',
      status: 'In Progress',
      invoiceNumber: 'INV-2026-4821',
      transactionId: 'TXN-98421092',
      invoice: {
        id: 'inv-101',
        invoiceNumber: 'INV-2026-4821',
        date: '27 Nov 2026',
        appointmentId: 'APPT-2026-881',
        patientName: 'Aditya Verma',
        patientId: 'PAT-48201',
        patientPhone: '+91 98765 43210',
        patientEmail: 'aditya.verma@example.com',
        doctorName: 'Dr. Ananya Sharma',
        doctorSpecialty: 'Clinical Psychologist',
        doctorLicense: 'RCI-ND-2024-884',
        consultationFee: 1271.19,
        digitalAssessmentFee: 0,
        subTotal: 1271.19,
        cgst: 114.41,
        sgst: 114.41,
        totalAmount: 1500,
        paymentMethod: 'UPI',
        transactionReference: 'TXN-98421092',
        status: 'PAID'
      }
    },
    {
      id: 'PAY-102',
      appointmentId: 'APPT-2026-879',
      patientName: 'Sunita Mehra (Aarav, 14)',
      patientAge: 42,
      patientCohort: 'Parent',
      patientPhone: '+91 98112 34567',
      doctorName: 'Dr. Rajesh Kapoor',
      doctorSpecialty: 'Psychiatrist',
      scheduledTime: 'Today, 04:30 PM IST',
      durationMinutes: 60,
      consultationMode: 'Video Telehealth',
      amount: 2000,
      paymentMethod: 'Card',
      status: 'In Progress',
      invoiceNumber: 'INV-2026-4820',
      transactionId: 'TXN-55219901',
      invoice: {
        id: 'inv-102',
        invoiceNumber: 'INV-2026-4820',
        date: '27 Nov 2026',
        appointmentId: 'APPT-2026-879',
        patientName: 'Sunita Mehra',
        patientId: 'PAT-48199',
        patientPhone: '+91 98112 34567',
        patientEmail: 'sunita.mehra@example.com',
        doctorName: 'Dr. Rajesh Kapoor',
        doctorSpecialty: 'Psychiatrist',
        doctorLicense: 'MCI-DL-2018-9921',
        consultationFee: 1694.92,
        digitalAssessmentFee: 0,
        subTotal: 1694.92,
        cgst: 152.54,
        sgst: 152.54,
        totalAmount: 2000,
        paymentMethod: 'Card',
        transactionReference: 'TXN-55219901',
        status: 'PAID'
      }
    },
    {
      id: 'PAY-103',
      appointmentId: 'APPT-2026-865',
      patientName: 'Vikram Malhotra',
      patientAge: 31,
      patientCohort: 'Adult',
      patientPhone: '+91 99887 76655',
      doctorName: 'Dr. Priya Sharma',
      doctorSpecialty: 'Behavioral Addiction Coach',
      scheduledTime: '26 Nov 2026, 03:00 PM IST',
      durationMinutes: 45,
      consultationMode: 'In-Clinic Physical',
      amount: 1500,
      paymentMethod: 'Cash',
      status: 'Completed',
      invoiceNumber: 'INV-2026-4792',
      transactionId: 'CASH-REC-892102',
      invoice: {
        id: 'inv-103',
        invoiceNumber: 'INV-2026-4792',
        date: '26 Nov 2026',
        appointmentId: 'APPT-2026-865',
        patientName: 'Vikram Malhotra',
        patientId: 'PAT-47920',
        patientPhone: '+91 99887 76655',
        patientEmail: 'vikram.m@example.com',
        doctorName: 'Dr. Priya Sharma',
        doctorSpecialty: 'Behavioral Addiction Coach',
        doctorLicense: 'BAC-IN-2022-771',
        consultationFee: 1271.19,
        digitalAssessmentFee: 0,
        subTotal: 1271.19,
        cgst: 114.41,
        sgst: 114.41,
        totalAmount: 1500,
        paymentMethod: 'Cash',
        transactionReference: 'CASH-REC-892102',
        cashCounterSlip: 'CSH-892102',
        status: 'PAID'
      }
    },
    {
      id: 'PAY-104',
      appointmentId: 'APPT-2026-850',
      patientName: 'Rohit Khandelwal',
      patientAge: 28,
      patientCohort: 'Adult',
      patientPhone: '+91 97654 32109',
      doctorName: 'Dr. Ananya Sharma',
      doctorSpecialty: 'Clinical Psychologist',
      scheduledTime: '25 Nov 2026, 11:00 AM IST',
      durationMinutes: 45,
      consultationMode: 'Video Telehealth',
      amount: 1500,
      paymentMethod: 'NetBanking',
      status: 'Completed',
      invoiceNumber: 'INV-2026-4760',
      transactionId: 'TXN-77312984',
      invoice: {
        id: 'inv-104',
        invoiceNumber: 'INV-2026-4760',
        date: '25 Nov 2026',
        appointmentId: 'APPT-2026-850',
        patientName: 'Rohit Khandelwal',
        patientId: 'PAT-47590',
        patientPhone: '+91 97654 32109',
        patientEmail: 'rohit.k@example.com',
        doctorName: 'Dr. Ananya Sharma',
        doctorSpecialty: 'Clinical Psychologist',
        doctorLicense: 'RCI-ND-2024-884',
        consultationFee: 1271.19,
        digitalAssessmentFee: 0,
        subTotal: 1271.19,
        cgst: 114.41,
        sgst: 114.41,
        totalAmount: 1500,
        paymentMethod: 'NetBanking',
        transactionReference: 'TXN-77312984',
        status: 'PAID'
      }
    },
    {
      id: 'PAY-105',
      appointmentId: 'APPT-2026-842',
      patientName: 'Kavita Chawla',
      patientAge: 35,
      patientCohort: 'Adult',
      patientPhone: '+91 98450 12345',
      doctorName: 'Dr. Rajesh Kapoor',
      doctorSpecialty: 'Psychiatrist',
      scheduledTime: '24 Nov 2026, 05:00 PM IST',
      durationMinutes: 45,
      consultationMode: 'Video Telehealth',
      amount: 2000,
      paymentMethod: 'UPI',
      status: 'Cancelled & Refunded',
      invoiceNumber: 'INV-2026-4712',
      transactionId: 'TXN-44218731',
      refundReference: 'REF-2026-9481',
      refundAmount: 2000,
      invoice: {
        id: 'inv-105',
        invoiceNumber: 'INV-2026-4712',
        date: '24 Nov 2026',
        appointmentId: 'APPT-2026-842',
        patientName: 'Kavita Chawla',
        patientId: 'PAT-47101',
        patientPhone: '+91 98450 12345',
        patientEmail: 'kavita.c@example.com',
        doctorName: 'Dr. Rajesh Kapoor',
        doctorSpecialty: 'Psychiatrist',
        doctorLicense: 'MCI-DL-2018-9921',
        consultationFee: 1694.92,
        digitalAssessmentFee: 0,
        subTotal: 1694.92,
        cgst: 152.54,
        sgst: 152.54,
        totalAmount: 2000,
        paymentMethod: 'UPI',
        transactionReference: 'TXN-44218731',
        status: 'REFUNDED',
        refundReference: 'REF-2026-9481',
        refundDate: '24 Nov 2026'
      }
    },
    {
      id: 'PAY-106',
      appointmentId: 'APPT-2026-831',
      patientName: 'Manish Rawat',
      patientAge: 20,
      patientCohort: 'Teen',
      patientPhone: '+91 98990 88776',
      doctorName: 'Dr. Priya Sharma',
      doctorSpecialty: 'Behavioral Addiction Coach',
      scheduledTime: 'Tomorrow, 10:00 AM IST',
      durationMinutes: 45,
      consultationMode: 'In-Clinic Physical',
      amount: 1500,
      paymentMethod: 'Cash',
      status: 'Pending Payment',
      invoiceNumber: 'INV-2026-4835',
      transactionId: 'CASH-PENDING',
      invoice: {
        id: 'inv-106',
        invoiceNumber: 'INV-2026-4835',
        date: '27 Nov 2026',
        appointmentId: 'APPT-2026-831',
        patientName: 'Manish Rawat',
        patientId: 'PAT-48350',
        patientPhone: '+91 98990 88776',
        patientEmail: 'manish.r@example.com',
        doctorName: 'Dr. Priya Sharma',
        doctorSpecialty: 'Behavioral Addiction Coach',
        doctorLicense: 'BAC-IN-2022-771',
        consultationFee: 1271.19,
        digitalAssessmentFee: 0,
        subTotal: 1271.19,
        cgst: 114.41,
        sgst: 114.41,
        totalAmount: 1500,
        paymentMethod: 'Cash',
        transactionReference: 'CASH-PENDING',
        cashCounterSlip: 'CSH-339102',
        status: 'PENDING'
      }
    },
    {
      id: 'PAY-107',
      appointmentId: 'APPT-2026-820',
      patientName: 'Rohan Deshmukh (Student Beneficiary)',
      patientAge: 17,
      patientCohort: 'Teen',
      patientPhone: '+91 97112 23344',
      doctorName: 'Dr. Ananya Sharma',
      doctorSpecialty: 'Clinical Psychologist',
      scheduledTime: 'Today, 07:15 PM IST',
      durationMinutes: 45,
      consultationMode: 'Video Telehealth',
      amount: 0,
      paymentMethod: 'NGO Sponsored (Free)',
      status: 'In Progress',
      invoiceNumber: 'INV-2026-NGO-912',
      transactionId: 'GRANT-NGO-77192',
      invoice: {
        id: 'inv-107',
        invoiceNumber: 'INV-2026-NGO-912',
        date: '27 Nov 2026',
        appointmentId: 'APPT-2026-820',
        patientName: 'Rohan Deshmukh',
        patientId: 'PAT-NGO-102',
        patientPhone: '+91 97112 23344',
        patientEmail: 'rohan.student@example.com',
        doctorName: 'Dr. Ananya Sharma',
        doctorSpecialty: 'Clinical Psychologist',
        doctorLicense: 'RCI-ND-2024-884',
        consultationFee: 0,
        digitalAssessmentFee: 0,
        subTotal: 0,
        cgst: 0,
        sgst: 0,
        totalAmount: 0,
        paymentMethod: 'NGO Sponsored (Free)',
        transactionReference: 'GRANT-NGO-77192',
        cashCounterSlip: 'NGO-CARE-912',
        status: 'PAID'
      }
    }
  ]);

  const [workflowConsultations, setWorkflowConsultations] = useState(() => getAllConsultations());
  const [rescheduleTarget, setRescheduleTarget] = useState<RescheduleTarget | null>(null);
  const [ownPractitionerId, setOwnPractitionerId] = useState<string | undefined>(undefined);
  const [revenueRules, setRevenueRules] = useState<RevenueShareRule[]>([]);

  // User Role Resolution
  const isClinicalLab = session?.roles?.some(r => r === 'ClinicalLab');
  const isAdmin =
    !isClinicalLab &&
    (session?.roles?.some(r => r === 'SuperAdmin' || r === 'SuperAdministrator') ||
      session?.cohort === 'Staff');
  const isDoctor =
    !isAdmin &&
    (session?.roles?.some(r => r === 'Psychologist' || r === 'Psychiatrist' || r === 'BehavioralCoach') ||
      session?.cohort === 'Clinician');
  const isParent = session?.roles?.some(r => r === 'ParentGuardian') || session?.cohort === 'Parent';
  const isPatient = !isAdmin && !isDoctor && !isParent;

  useEffect(() => {
    const unsub = subscribeWorkflowStore(() => {
      setWorkflowConsultations(getAllConsultations());
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!isAdmin && !isDoctor) return;
    api
      .getRevenueShares()
      .then((rules) => {
        if (Array.isArray(rules)) setRevenueRules(rules);
      })
      .catch(() => {});
  }, [isAdmin, isDoctor]);

  useEffect(() => {
    if (!isDoctor) {
      setOwnPractitionerId(undefined);
      return;
    }
    api
      .getPractitioners()
      .then((list) => {
        if (!Array.isArray(list)) return;
        const matched = list.find((p: any) => {
          const pUserId = p.practitionerUserId || p.PractitionerUserId || p.userId || p.UserId;
          if (session?.userId && pUserId && String(pUserId) === session.userId) return true;
          const pNorm = normalizeDoctorName(p.name || p.Name);
          const sNorm = normalizeDoctorName(session?.displayName);
          return Boolean(pNorm && sNorm && pNorm === sNorm);
        });
        setOwnPractitionerId(matched ? String(matched.id || matched.Id) : undefined);
      })
      .catch(() => {});
  }, [isDoctor, session?.userId, session?.displayName]);

  const [statusFilter, setStatusFilter] = useState<'All' | AppointmentPaymentStatus>('All');
  const [methodFilter, setMethodFilter] = useState<'All' | PaymentMethodType>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Merge newly booked paid consultations from workflow store with seeded ledger records
  const mergedRecords: PaymentDashboardRecord[] = [
    ...workflowConsultations
      .filter(wc => !records.some(r => r.invoiceNumber === wc.invoiceNumber || r.appointmentId === wc.consultationId))
      .map((wc): PaymentDashboardRecord => ({
        id: wc.id,
        appointmentId: wc.consultationId,
        patientName: wc.patientName,
        patientAge: wc.patientAge,
        patientCohort: wc.cohort,
        patientPhone: wc.patientPhone,
        doctorId: wc.doctorId,
        doctorUserId: wc.doctorUserId,
        doctorName: wc.doctorName,
        doctorSpecialty: wc.doctorSpecialty,
        scheduledTime: wc.appointmentTime,
        durationMinutes: 45,
        consultationMode: wc.consultationMode,
        amount: wc.feePaid,
        paymentMethod: wc.paymentMethod,
        status:
          wc.workflowStatus === 'Medicine Prescribed' || wc.workflowStatus === 'Discharged'
            ? 'Completed'
            : 'In Progress',
        workflowStatus: wc.workflowStatus,
        prescribedScreenings: wc.prescribedScreenings,
        prescribedLabTests: wc.prescribedLabTests || [],
        isLiveWorkflow: true,
        invoiceNumber: wc.invoiceNumber,
        transactionId: wc.transactionReference,
        invoice: wc.invoice || {
          id: `inv-${wc.id}`,
          invoiceNumber: wc.invoiceNumber,
          date: wc.intakeDate,
          appointmentId: wc.consultationId,
          patientName: wc.patientName,
          patientId: wc.patientId,
          patientPhone: wc.patientPhone,
          patientEmail: wc.patientEmail,
          doctorName: wc.doctorName,
          doctorSpecialty: wc.doctorSpecialty,
          doctorLicense: wc.doctorLicense,
          consultationFee: Math.round((wc.feePaid / 1.18) * 100) / 100,
          digitalAssessmentFee: 0,
          subTotal: Math.round((wc.feePaid / 1.18) * 100) / 100,
          cgst: Math.round(((wc.feePaid - wc.feePaid / 1.18) / 2) * 100) / 100,
          sgst: Math.round(((wc.feePaid - wc.feePaid / 1.18) / 2) * 100) / 100,
          totalAmount: wc.feePaid,
          paymentMethod: wc.paymentMethod,
          transactionReference: wc.transactionReference,
          status: 'PAID'
        },
        prescription: wc.prescription,
        dischargeSummary: wc.dischargeSummary,
        appointmentDate: wc.appointmentDate,
        appointmentSlotLabel: wc.appointmentSlotLabel,
        rescheduledFrom: wc.rescheduledFrom,
        rescheduledBy: wc.rescheduledBy,
        rescheduledAt: wc.rescheduledAt
      })),
    ...records.map(r => {
      const matchedWc = workflowConsultations.find(wc => wc.invoiceNumber === r.invoiceNumber);
      return matchedWc
        ? {
            ...r,
            scheduledTime: matchedWc.appointmentTime || r.scheduledTime,
            status:
              matchedWc.workflowStatus === 'Medicine Prescribed' ||
              matchedWc.workflowStatus === 'Discharged'
                ? 'Completed'
                : r.status,
            workflowStatus: matchedWc.workflowStatus,
            prescribedScreenings: matchedWc.prescribedScreenings,
            prescribedLabTests: matchedWc.prescribedLabTests || r.prescribedLabTests || [],
            isLiveWorkflow: true,
            prescription: matchedWc.prescription || r.prescription,
            dischargeSummary: matchedWc.dischargeSummary || r.dischargeSummary,
            appointmentDate: matchedWc.appointmentDate || r.appointmentDate,
            appointmentSlotLabel: matchedWc.appointmentSlotLabel || r.appointmentSlotLabel,
            rescheduledFrom: matchedWc.rescheduledFrom || r.rescheduledFrom,
            rescheduledBy: matchedWc.rescheduledBy || r.rescheduledBy,
            rescheduledAt: matchedWc.rescheduledAt || r.rescheduledAt
          }
        : r;
    })
  ];

  // Mark Completed Action
  const handleMarkCompleted = (recordId: string) => {
    setRecords(prev => prev.map(r => {
      if (r.id === recordId) {
        return {
          ...r,
          status: 'Completed',
          invoice: { ...r.invoice, status: 'PAID' }
        };
      }
      return r;
    }));
  };

  // Cancel & Refund Action
  const handleCancelAndRefund = (recordId: string) => {
    const reason = window.prompt('Please enter cancellation & refund reason (e.g., Patient requested rescheduling, Clinician emergency):', 'Patient requested cancellation prior to session window');
    if (!reason) return;

    const refNum = `REF-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const todayStr = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

    setRecords(prev => prev.map(r => {
      if (r.id === recordId) {
        return {
          ...r,
          status: 'Cancelled & Refunded',
          refundReference: refNum,
          refundAmount: r.amount,
          invoice: {
            ...r.invoice,
            status: 'REFUNDED',
            refundReference: refNum,
            refundDate: todayStr
          }
        };
      }
      return r;
    }));

    alert(`Appointment cancelled. 100% full refund of ₹${records.find(r => r.id === recordId)?.amount} initiated under reference: ${refNum}. Reversed back to original payment gateway.`);
  };

  // Role-Scoped Records Filtering
  const scopedRecords = mergedRecords.filter(r => {
    // 1. Super Admin sees ALL records
    if (isAdmin) return true;

    // 2. Doctor / Clinician sees strictly only consultations assigned to that doctor
    if (isDoctor) {
      return doesConsultationBelongToDoctor(r, session, ownPractitionerId);
    }

    // 3. Parent / Guardian sees their family / child's consultations
    if (isParent) {
      const patName = r.patientName.toLowerCase();
      const userDisplay = (session?.displayName || '').toLowerCase();
      const userEmail = (session?.email || '').toLowerCase();
      if (userDisplay.includes('sunita') || userDisplay.includes('mehra') || userEmail.includes('parent')) {
        return patName.includes('sunita') || patName.includes('mehra') || patName.includes('aarav');
      }
      return patName.includes(userDisplay) || r.patientCohort === 'Parent';
    }

    // 4. Adult & Youth Patients see only their own appointments & invoices
    const patName = r.patientName.toLowerCase();
    const userDisplay = (session?.displayName || '').toLowerCase();
    const userEmail = (session?.email || '').toLowerCase();
    const isDemoAdult = userEmail === 'adult@example.com' || userDisplay.includes('aditya');
    return (
      (isDemoAdult && (patName.includes('aditya') || patName.includes('verma'))) ||
      (userDisplay.length > 0 && patName.includes(userDisplay)) ||
      (userEmail.length > 0 && r.invoice.patientEmail.toLowerCase() === userEmail)
    );
  });

  // Filtered Records based on status and search query
  const filteredRecords = scopedRecords.filter(r => {
    if (statusFilter !== 'All' && r.status !== statusFilter) return false;
    if (methodFilter !== 'All' && r.paymentMethod !== methodFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchPatient = r.patientName.toLowerCase().includes(q);
      const matchDoctor = r.doctorName.toLowerCase().includes(q);
      const matchInv = r.invoiceNumber.toLowerCase().includes(q);
      const matchAppt = r.appointmentId.toLowerCase().includes(q);
      const matchTxn = r.transactionId.toLowerCase().includes(q);
      if (!matchPatient && !matchDoctor && !matchInv && !matchAppt && !matchTxn) return false;
    }
    return true;
  });

  // KPI Calculations based on scoped records
  const totalRevenue = scopedRecords
    .filter(r => r.status === 'Completed' || r.status === 'In Progress')
    .reduce((sum, r) => sum + r.amount, 0);

  const completedCount = scopedRecords.filter(r => r.status === 'Completed').length;
  const inProgressCount = scopedRecords.filter(r => r.status === 'In Progress').length;
  const refundedCount = scopedRecords.filter(r => r.status === 'Cancelled & Refunded').length;
  const totalRefundAmount = scopedRecords
    .filter(r => r.status === 'Cancelled & Refunded')
    .reduce((sum, r) => sum + (r.refundAmount || r.amount), 0);

  const paidScopedRecords = scopedRecords.filter(r => r.status === 'Completed' || r.status === 'In Progress');
  const paidConsultGross = paidScopedRecords.reduce(
    (sum, r) => sum + (Number(r.invoice?.consultationFee) || r.amount),
    0
  );
  const paidDiagnosticGross = paidScopedRecords.reduce(
    (sum, r) => sum + (Number(r.invoice?.digitalAssessmentFee) || 0),
    0
  );
  const revenueBreakdown = calculateRevenueBreakdown(revenueRules, {
    consultationGross: paidConsultGross,
    diagnosticTestGross: paidDiagnosticGross,
    therapyGross: 0,
    consultationCount: paidScopedRecords.length,
    diagnosticTestCount: paidScopedRecords.filter(r => (Number(r.invoice?.digitalAssessmentFee) || 0) > 0).length,
    therapyCount: 0
  });

  // Scheme-Sponsored Reimbursements Breakdown (Govt / NGO free or subsidized consultations)
  const schemeReimbursementBreakdown = (() => {
    const round2 = (n: number) => Math.round(n * 100) / 100;
    const schemeRecs = paidScopedRecords.filter(
      r => r.paymentMethod === 'Govt / NGO Scheme' || r.paymentMethod === 'NGO Sponsored (Free)' || Boolean(r.invoice?.schemeId)
    );
    let totalSponsorCovered = 0;
    let doctorPayout = 0;
    let hospitalPayout = 0;
    let diagnosticCentrePayout = 0;
    let platformFeePayout = 0;

    for (const r of schemeRecs) {
      const covered = Number(r.invoice?.sponsorCoveredAmount) || 0;
      if (covered <= 0) continue;
      totalSponsorCovered += covered;
      const rates = r.invoice?.schemeShareRates || {
        doctorSharePercent: 60,
        hospitalSharePercent: 20,
        diagnosticCentreSharePercent: 10,
        platformFeePercent: 10
      };
      doctorPayout += (covered * rates.doctorSharePercent) / 100;
      hospitalPayout += (covered * rates.hospitalSharePercent) / 100;
      diagnosticCentrePayout += (covered * rates.diagnosticCentreSharePercent) / 100;
      platformFeePayout += (covered * rates.platformFeePercent) / 100;
    }

    return {
      count: schemeRecs.length,
      totalSponsorCovered: round2(totalSponsorCovered),
      doctorPayout: round2(doctorPayout),
      hospitalPayout: round2(hospitalPayout),
      diagnosticCentrePayout: round2(diagnosticCentrePayout),
      platformFeePayout: round2(platformFeePayout)
    };
  })();

  // Clinical Laboratory Tests Specific Payment Sharing Breakdown
  const labTestsRevenueBreakdown = (() => {
    const round2 = (n: number) => Math.round(n * 100) / 100;
    let totalLabFee = 0;
    let doctorPayout = 0;
    let clinicLabPayout = 0;
    let hospitalPayout = 0;
    let platformFeePayout = 0;
    let testCount = 0;

    for (const r of paidScopedRecords) {
      for (const lab of r.prescribedLabTests || []) {
        const fee = Number(lab.priceInr) || 0;
        if (fee <= 0) continue;
        testCount += 1;
        totalLabFee += fee;
        doctorPayout += (fee * (lab.doctorSharePercent || 0)) / 100;
        clinicLabPayout += (fee * (lab.clinicLabSharePercent || 0)) / 100;
        hospitalPayout += (fee * (lab.hospitalSharePercent || 0)) / 100;
        platformFeePayout += (fee * (lab.platformFeePercent || 0)) / 100;
      }
    }

    return {
      testCount,
      totalLabFee: round2(totalLabFee),
      doctorPayout: round2(doctorPayout),
      clinicLabPayout: round2(clinicLabPayout),
      hospitalPayout: round2(hospitalPayout),
      platformFeePayout: round2(platformFeePayout)
    };
  })();

  const combinedDoctorsPayout = Math.round((revenueBreakdown.byStakeholder.Doctor + schemeReimbursementBreakdown.doctorPayout + labTestsRevenueBreakdown.doctorPayout) * 100) / 100;
  const combinedHospitalPayout = Math.round((revenueBreakdown.byStakeholder.Hospital + schemeReimbursementBreakdown.hospitalPayout + labTestsRevenueBreakdown.hospitalPayout) * 100) / 100;
  const combinedDiagnosticPayout = Math.round((revenueBreakdown.byStakeholder.DiagnosticCentre + schemeReimbursementBreakdown.diagnosticCentrePayout + labTestsRevenueBreakdown.clinicLabPayout) * 100) / 100;
  const combinedPlatformPayout = Math.round((revenueBreakdown.byStakeholder.PlatformFee + schemeReimbursementBreakdown.platformFeePayout + labTestsRevenueBreakdown.platformFeePayout) * 100) / 100;
  const combinedTotalAllocated = Math.round((combinedDoctorsPayout + combinedHospitalPayout + combinedDiagnosticPayout + combinedPlatformPayout) * 100) / 100;

  return (
    <div className="w-full">
      
      {/* 100% Full-Width Healthcare Banner with Relative Image */}
      <div className="relative w-full bg-[#09234B] text-white overflow-hidden py-10 lg:py-14 border-b border-slate-200">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-55"
          style={{ backgroundImage: `url('/images/hero/hero-doctor-consultation.jpg')`, backgroundPosition: 'center 35%' }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#09234B]/92 via-[#09234B]/70 to-[#09234B]/20" />
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#E5B54A]">
                <Receipt className="w-4 h-4 text-[#E5B54A]" /> Financial Operations &amp; Appointment Ledger
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider ${
                isAdmin 
                  ? 'bg-amber-400 text-slate-950 font-black' 
                  : isDoctor 
                  ? 'bg-indigo-500 text-white' 
                  : isParent 
                  ? 'bg-purple-500 text-white' 
                  : 'bg-[#1672B9] text-white'
              }`}>
                {isAdmin 
                  ? '★ Full Platform Access (Super Admin)' 
                  : isDoctor 
                  ? `Dr. Scope: ${session?.displayName || 'Clinician'}` 
                  : isParent 
                  ? `Family Scope: ${session?.displayName || 'Parent'}` 
                  : `Personal Scope: ${session?.displayName || 'Patient'}`}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white font-['Raleway']">
              {isAdmin 
                ? 'All Platform Payments & Clinical Appointment Ledger' 
                : isDoctor 
                ? 'My Patient Consultations & Clinical Billing Ledger' 
                : isParent 
                ? 'Family Therapy Consultations & Invoices' 
                : 'My Personal Appointments & Medical Invoices'}
            </h1>
            <p className="text-xs sm:text-sm text-white/90 leading-relaxed font-normal">
              {isAdmin 
                ? 'Super Administrator View: Complete cross-clinic financial reconciliation across all patients, clinicians, and payment methods (Cash, UPI, Net Banking, Cards, NGO).' 
                : isDoctor 
                ? `Doctor View: Real-time patient appointments schedule, session statuses, and fee reconciliation for ${session?.displayName}.` 
                : isParent 
                ? `Parent/Guardian View: Tracking healthcare appointments, session progress, and tax receipts for ${session?.displayName}'s family.` 
                : `Confidential Patient View: View your scheduled therapy consultations, download official GST medical invoices, and track session status.`}
            </p>
          </div>

          <button
            onClick={onBookNewAppointment}
            className="flex items-center gap-2 px-6 py-3 bg-[#1672B9] hover:bg-[#125ea0] text-white font-bold text-xs sm:text-sm rounded-xl transition shadow-lg cursor-pointer whitespace-nowrap"
          >
            <PlusCircle className="w-4 h-4 text-white" />
            <span>{isDoctor ? 'Schedule Patient Session' : 'Book & Collect Payment'}</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Revenue / Spending */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] uppercase font-bold tracking-wider">
              {isAdmin 
                ? 'Total Platform Revenue' 
                : isDoctor 
                ? 'My Clinical Earnings' 
                : isParent 
                ? 'Family Healthcare Spent' 
                : 'My Personal Expenditure'}
            </span>
            <div className="w-8 h-8 rounded-full bg-[#EAF3FC] text-[#1672B9] flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900 font-mono">
            ₹{totalRevenue.toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] font-semibold text-[#1672B9] flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> 
            {isAdmin 
              ? 'Collected across all channels' 
              : isDoctor 
              ? 'Earned via consultations' 
              : 'Paid & verified invoices'}
          </span>
        </div>

        {/* In-Progress Appointments */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] uppercase font-bold tracking-wider">
              {isAdmin ? 'All Active Sessions' : isDoctor ? 'My Active Patients' : 'Upcoming / Active Sessions'}
            </span>
            <div className="w-8 h-8 rounded-full bg-blue-50 text-[#186AAB] flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900 font-mono">
            {inProgressCount} Sessions
          </div>
          <span className="text-[11px] font-semibold text-[#186AAB] flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#186AAB] animate-ping" /> Telehealth & In-Clinic
          </span>
        </div>

        {/* Completed Appointments */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] uppercase font-bold tracking-wider">
              {isAdmin ? 'Total Completed Sessions' : isDoctor ? 'Consultations Delivered' : 'Completed Sessions'}
            </span>
            <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900 font-mono">
            {completedCount} Consultations
          </div>
          <span className="text-[11px] font-semibold text-slate-600">
            SOAP Notes & Rx Issued
          </span>
        </div>

        {/* Cancelled & Refunded */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] uppercase font-bold tracking-wider">
              {isAdmin ? 'Total Refund Reversals' : isDoctor ? 'Refunded Sessions' : 'Refunds Credited'}
            </span>
            <div className="w-8 h-8 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
              <RotateCcw className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-rose-700 font-mono">
            ₹{totalRefundAmount.toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] font-semibold text-rose-600">
            {refundedCount} {refundedCount === 1 ? 'reversal' : 'reversals'} processed
          </span>
        </div>

      </div>

      {/* Live Revenue Sharing & Partner Settlement Breakdown (Admin & Doctor Scoped) */}
      {(isAdmin || isDoctor) && revenueRules.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#186AAB]">
                {isAdmin ? 'Clinic Revenue Sharing Policy (Live Ledger)' : 'Practitioner Consultation Settlement'}
              </span>
              <h3 className="text-base font-black text-[#09234B]">
                {isAdmin
                  ? 'Doctors, Hospital, Diagnostic Centres & Platform Fee Split'
                  : 'My Consultation Fee Revenue Share'}
              </h3>
            </div>
            <div className="text-xs font-semibold text-slate-500">
              Active Rules: <strong className="text-[#09234B]">{revenueBreakdown.lineItems.length}</strong> · Patient Paid: <strong className="font-mono text-[#09234B]">₹{revenueBreakdown.grossTotal.toLocaleString('en-IN')}</strong>
              {labTestsRevenueBreakdown.totalLabFee > 0 && (
                <> · Medical Lab Tests ({labTestsRevenueBreakdown.testCount}): <strong className="font-mono text-[#186AAB]">₹{labTestsRevenueBreakdown.totalLabFee.toLocaleString('en-IN')}</strong></>
              )}
              {schemeReimbursementBreakdown.totalSponsorCovered > 0 && (
                <> · Govt / NGO Sponsor Pool: <strong className="font-mono text-emerald-700">₹{schemeReimbursementBreakdown.totalSponsorCovered.toLocaleString('en-IN')}</strong></>
              )}
            </div>
          </div>

          {isAdmin ? (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
                <div className="rounded-xl border border-slate-200 border-l-4 border-l-[#1672B9] bg-slate-50/70 p-3.5">
                  <div className="text-[10px] font-bold uppercase text-slate-500">Doctors Share</div>
                  <div className="text-lg font-black font-mono text-[#09234B] mt-0.5">
                    ₹{combinedDoctorsPayout.toLocaleString('en-IN')}
                  </div>
                  {schemeReimbursementBreakdown.doctorPayout > 0 && (
                    <div className="text-[10px] text-emerald-700 font-semibold">Incl. ₹{schemeReimbursementBreakdown.doctorPayout.toLocaleString('en-IN')} Scheme</div>
                  )}
                </div>
                <div className="rounded-xl border border-slate-200 border-l-4 border-l-indigo-600 bg-slate-50/70 p-3.5">
                  <div className="text-[10px] font-bold uppercase text-slate-500">Hospital / Clinic</div>
                  <div className="text-lg font-black font-mono text-[#09234B] mt-0.5">
                    ₹{combinedHospitalPayout.toLocaleString('en-IN')}
                  </div>
                  {schemeReimbursementBreakdown.hospitalPayout > 0 && (
                    <div className="text-[10px] text-emerald-700 font-semibold">Incl. ₹{schemeReimbursementBreakdown.hospitalPayout.toLocaleString('en-IN')} Scheme</div>
                  )}
                </div>
                <div className="rounded-xl border border-slate-200 border-l-4 border-l-amber-500 bg-slate-50/70 p-3.5">
                  <div className="text-[10px] font-bold uppercase text-slate-500">Diagnostic Centres (Tests)</div>
                  <div className="text-lg font-black font-mono text-[#09234B] mt-0.5">
                    ₹{combinedDiagnosticPayout.toLocaleString('en-IN')}
                  </div>
                  {labTestsRevenueBreakdown.clinicLabPayout > 0 && (
                    <div className="text-[10px] text-[#186AAB] font-semibold">Incl. ₹{labTestsRevenueBreakdown.clinicLabPayout.toLocaleString('en-IN')} Clinical Lab Tests</div>
                  )}
                  {schemeReimbursementBreakdown.diagnosticCentrePayout > 0 && (
                    <div className="text-[10px] text-emerald-700 font-semibold">Incl. ₹{schemeReimbursementBreakdown.diagnosticCentrePayout.toLocaleString('en-IN')} Scheme</div>
                  )}
                </div>
                <div className="rounded-xl border border-slate-200 border-l-4 border-l-[#09234B] bg-slate-50/70 p-3.5">
                  <div className="text-[10px] font-bold uppercase text-slate-500">Platform Fee</div>
                  <div className="text-lg font-black font-mono text-[#09234B] mt-0.5">
                    ₹{combinedPlatformPayout.toLocaleString('en-IN')}
                  </div>
                  {schemeReimbursementBreakdown.platformFeePayout > 0 && (
                    <div className="text-[10px] text-emerald-700 font-semibold">Incl. ₹{schemeReimbursementBreakdown.platformFeePayout.toLocaleString('en-IN')} Scheme</div>
                  )}
                </div>
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5">
                  <div className="text-[10px] font-bold uppercase text-emerald-700">Total Allocated</div>
                  <div className="text-lg font-black font-mono text-emerald-900 mt-0.5">
                    ₹{combinedTotalAllocated.toLocaleString('en-IN')}
                  </div>
                  {schemeReimbursementBreakdown.totalSponsorCovered > 0 && (
                    <div className="text-[10px] text-emerald-800 font-semibold">{schemeReimbursementBreakdown.count} scheme visit(s)</div>
                  )}
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="px-4 py-2.5">Rule / Partner</th>
                      <th className="px-4 py-2.5">Stakeholder</th>
                      <th className="px-4 py-2.5">Scope</th>
                      <th className="px-4 py-2.5">Rate</th>
                      <th className="px-4 py-2.5">Eligible Revenue</th>
                      <th className="px-4 py-2.5 text-right">Calculated Settlement</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {revenueBreakdown.lineItems.map(({ rule, applicableBase, calculatedPayout }) => {
                      const meta = STAKEHOLDER_META[rule.stakeholderType] || STAKEHOLDER_META.Other;
                      return (
                        <tr key={rule.id} className="hover:bg-slate-50/60">
                          <td className="px-4 py-2.5">
                            <div className="font-bold text-slate-900">{rule.name}</div>
                            <div className="text-[11px] text-slate-500">{rule.partnerName}</div>
                          </td>
                          <td className="px-4 py-2.5">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${meta.badgeClass}`}>
                              {meta.label}
                            </span>
                          </td>
                          <td className="px-4 py-2.5 text-slate-600 font-medium">
                            {SCOPE_LABELS[rule.serviceScope] || rule.serviceScope}
                          </td>
                          <td className="px-4 py-2.5 font-mono font-bold text-[#09234B]">
                            {rule.allocationType === 'FixedAmount' ? `₹${rule.shareValue} flat` : `${rule.shareValue}%`}
                          </td>
                          <td className="px-4 py-2.5 font-mono text-slate-600">
                            ₹{applicableBase.toLocaleString('en-IN')}
                          </td>
                          <td className="px-4 py-2.5 text-right font-mono font-black text-[#186AAB]">
                            ₹{calculatedPayout.toLocaleString('en-IN')}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="text-[10px] font-bold uppercase text-slate-500">My Consultation Fee Pool</div>
                <div className="text-lg font-black font-mono text-[#09234B] mt-1">
                  ₹{revenueBreakdown.consultationGross.toLocaleString('en-IN')}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 border-l-4 border-l-[#1672B9] bg-blue-50/40 p-4">
                <div className="text-[10px] font-bold uppercase text-[#1672B9]">My Net Doctor Payout</div>
                <div className="text-lg font-black font-mono text-[#09234B] mt-1">
                  ₹{combinedDoctorsPayout.toLocaleString('en-IN')}
                </div>
                {schemeReimbursementBreakdown.doctorPayout > 0 && (
                  <div className="text-[10px] font-semibold text-emerald-700 mt-0.5">
                    Incl. ₹{schemeReimbursementBreakdown.doctorPayout.toLocaleString('en-IN')} from Govt/NGO Scheme
                  </div>
                )}
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="text-[10px] font-bold uppercase text-slate-500">Diagnostic / Hospital / Platform Split</div>
                <div className="text-xs font-semibold text-slate-600 mt-1.5">
                  Clinic + Labs + Platform deductions governed by Admin revenue rules.
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          
          {/* Status Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none text-xs font-bold">
            {(['All', 'In Progress', 'Completed', 'Cancelled & Refunded', 'Pending Payment'] as const).map(st => {
              const active = statusFilter === st;
              const count = st === 'All' ? scopedRecords.length : scopedRecords.filter(r => r.status === st).length;
              return (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-2 rounded-xl transition whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#186AAB] text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <span>{st}</span>
                  <span className={`ml-1.5 px-1.5 py-0.2 rounded-full text-[10px] ${
                    active ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search Box */}
          <div className="relative min-w-[260px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search patient, doctor, invoice #..."
              className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl text-xs focus:outline-none focus:border-[#186AAB]"
            />
          </div>

        </div>

        {/* Payment Method Badges Filter */}
        <div className="flex items-center gap-2 pt-1 border-t border-slate-100 text-xs overflow-x-auto pb-1 scrollbar-none">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1 shrink-0">
            <Filter className="w-3.5 h-3.5" /> Method:
          </span>
          {(['All', 'UPI', 'Card', 'NetBanking', 'Cash', 'Govt / NGO Scheme', 'NGO Sponsored (Free)'] as const).map(m => (
            <button
              key={m}
              onClick={() => setMethodFilter(m as any)}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                methodFilter === m
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {m === 'NetBanking' 
                ? 'Net Banking' 
                : m === 'All' 
                ? 'All Channels' 
                : m === 'Govt / NGO Scheme'
                ? 'Approved Scheme'
                : m === 'NGO Sponsored (Free)' 
                ? 'NGO Free Service' 
                : m}
            </button>
          ))}
        </div>

      </div>

      {/* Main Payment & Appointment Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#262F36] text-white font-bold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-4 px-4 text-white">Patient Details</th>
                <th className="py-4 px-3 text-white">Doctor & Specialty</th>
                <th className="py-4 px-3 text-white">Schedule & Mode</th>
                <th className="py-4 px-3 text-white">Amount & Method</th>
                <th className="py-4 px-3 text-white">Appointment Status</th>
                <th className="py-4 px-4 text-right text-white">Actions & Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-800">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    No appointment or payment records matching the selected filters.
                  </td>
                </tr>
              ) : (
                filteredRecords.map(rec => {
                  return (
                    <tr key={rec.id} className="hover:bg-slate-50/70 transition">
                      
                      {/* Patient */}
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-[#f0f7fc] border border-[#cde2f2] flex items-center justify-center text-[#186AAB] font-black text-xs">
                            {rec.patientName.charAt(0)}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 text-xs sm:text-sm">
                              {rec.patientName}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {rec.patientCohort} &bull; {rec.patientPhone}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Doctor & Prescribed Rx */}
                      <td className="py-4 px-3">
                        <div className="font-bold text-slate-900">{rec.doctorName}</div>
                        <div className="text-[11px] text-slate-500">{rec.doctorSpecialty}</div>
                        {rec.prescription && rec.prescription.medications.length > 0 && (
                          <div className="mt-1.5 flex flex-wrap gap-1">
                            {rec.prescription.medications.slice(0, 2).map((med, mIdx) => (
                              <span
                                key={`${rec.id}-med-${mIdx}`}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-50 border border-indigo-200 text-indigo-800 text-[10px] font-bold"
                                title={`${med.name} • ${med.dosage} • ${med.frequency} • ${med.duration}`}
                              >
                                <Pill className="w-2.5 h-2.5 text-indigo-600 shrink-0" />
                                <span>
                                  {med.name} ({med.dosage})
                                </span>
                              </span>
                            ))}
                            {rec.prescription.medications.length > 2 && (
                              <span className="px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-bold">
                                +{rec.prescription.medications.length - 2} more
                              </span>
                            )}
                          </div>
                        )}
                      </td>

                      {/* Schedule */}
                      <td className="py-4 px-3">
                        <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{rec.scheduledTime}</span>
                        </div>
                        {rec.rescheduledFrom && (
                          <div className="text-[10px] font-semibold text-amber-700 mt-0.5">
                            Rescheduled ({rec.rescheduledBy || 'Updated'}) from {rec.rescheduledFrom}
                          </div>
                        )}
                        <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                          {rec.consultationMode.includes('Video') ? (
                            <span className="text-indigo-600 font-semibold flex items-center gap-1">
                              <Video className="w-3 h-3" /> Video Telehealth
                            </span>
                          ) : (
                            <span className="text-emerald-700 font-semibold flex items-center gap-1">
                              <Building2 className="w-3 h-3" /> In-Clinic Physical
                            </span>
                          )}
                          <span>({rec.durationMinutes}m)</span>
                        </div>
                      </td>

                      {/* Amount & Method */}
                      <td className="py-4 px-3">
                        <div className="font-black text-sm font-mono">
                          {rec.paymentMethod === 'Govt / NGO Scheme' ? (
                            <span className="text-emerald-700 font-black">
                              {rec.amount === 0 ? '₹0 (Scheme Free)' : `₹${rec.amount.toLocaleString('en-IN')} Co-pay`}
                            </span>
                          ) : rec.paymentMethod === 'NGO Sponsored (Free)' ? (
                            <span className="text-emerald-700 font-black">₹0 (100% Free)</span>
                          ) : (
                            <span className="text-[#186AAB]">₹{rec.amount.toLocaleString('en-IN')}</span>
                          )}
                        </div>
                        {rec.invoice?.schemeCode && Number(rec.invoice?.sponsorCoveredAmount) > 0 && (
                          <div className="text-[10px] font-bold text-emerald-700 mt-0.5">
                            Sponsor Pays: ₹{Number(rec.invoice.sponsorCoveredAmount).toLocaleString('en-IN')} ({rec.invoice.schemeCode})
                          </div>
                        )}
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold ${
                            rec.paymentMethod === 'UPI' 
                              ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' 
                              : rec.paymentMethod === 'Card' 
                              ? 'bg-blue-50 text-blue-700 border border-blue-200' 
                              : rec.paymentMethod === 'NetBanking' 
                              ? 'bg-cyan-50 text-cyan-700 border border-cyan-200' 
                              : rec.paymentMethod === 'Govt / NGO Scheme'
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold'
                              : rec.paymentMethod === 'NGO Sponsored (Free)'
                              ? 'bg-[#EAF3FC] text-[#1672B9] border border-[#1672B9]/30 font-bold'
                              : 'bg-slate-100 text-slate-700 border border-slate-200'
                          }`}>
                            {rec.paymentMethod === 'UPI' && <QrCode className="w-3 h-3" />}
                            {rec.paymentMethod === 'Card' && <CreditCard className="w-3 h-3" />}
                            {rec.paymentMethod === 'NetBanking' && <Building2 className="w-3 h-3" />}
                            {rec.paymentMethod === 'Cash' && <Banknote className="w-3 h-3" />}
                            {(rec.paymentMethod === 'NGO Sponsored (Free)' || rec.paymentMethod === 'Govt / NGO Scheme') && <HeartHandshake className="w-3 h-3 text-emerald-700" />}
                            <span>
                              {rec.paymentMethod === 'Govt / NGO Scheme'
                                ? (rec.invoice?.schemeCode || 'Care Scheme')
                                : rec.paymentMethod === 'NGO Sponsored (Free)'
                                ? 'NGO Care Fund'
                                : rec.paymentMethod}
                            </span>
                          </span>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-4 px-3">
                        <div className="space-y-1.5">
                          {rec.status === 'In Progress' && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-blue-100 text-[#186AAB] rounded-full text-xs font-bold border border-blue-200">
                              <span className="w-2 h-2 rounded-full bg-[#186AAB] animate-ping" />
                              In Progress
                            </span>
                          )}
                          {rec.status === 'Completed' && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#EAF3FC] text-[#1672B9] rounded-full text-xs font-bold border border-[#1672B9]/20">
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#1672B9]" />
                              Completed
                            </span>
                          )}
                          {rec.status === 'Cancelled & Refunded' && (
                            <div>
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-rose-100 text-rose-800 rounded-full text-xs font-bold border border-rose-200">
                                <RotateCcw className="w-3.5 h-3.5" />
                                Cancelled & Refunded
                              </span>
                              <div className="text-[10px] text-rose-600 font-mono mt-0.5 font-bold">
                                {rec.refundReference}
                              </div>
                            </div>
                          )}
                          {rec.status === 'Pending Payment' && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-100 text-amber-800 rounded-full text-xs font-bold border border-amber-200">
                              <Clock className="w-3.5 h-3.5" />
                              Pending Payment
                            </span>
                          )}

                          {rec.workflowStatus && (
                            <div>
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                                  rec.workflowStatus === 'Medicine Prescribed' ||
                                  rec.workflowStatus === 'Discharged'
                                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                    : rec.workflowStatus === 'Screenings Completed'
                                    ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
                                    : rec.workflowStatus === 'Screeners Prescribed'
                                    ? 'bg-sky-50 text-sky-800 border-sky-200'
                                    : 'bg-amber-50 text-amber-800 border-amber-200'
                                }`}
                              >
                                {rec.workflowStatus === 'Medicine Prescribed'
                                  ? 'Medicine Prescribed (Rx Issued)'
                                  : rec.workflowStatus === 'Screenings Completed'
                                  ? 'Screenings Done • Awaiting Rx'
                                  : rec.workflowStatus}
                              </span>
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-4 text-right space-y-1">
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          {/* 1. Screening Psychometrics */}
                          <button
                            onClick={() => {
                              const completedScr = rec.prescribedScreenings?.find(
                                s => s.status === 'Completed'
                              );
                              const firstScr = rec.prescribedScreenings?.[0];
                              if (completedScr) {
                                setSelectedScreeningReport({
                                  patientName: rec.patientName,
                                  patientId: rec.invoice.patientId,
                                  assessmentCode: completedScr.assessmentCode,
                                  assessmentTitle: completedScr.assessmentTitle,
                                  score: completedScr.totalScore ?? 0,
                                  maxScore: completedScr.maxScore,
                                  severity: completedScr.severityGrade || 'Evaluated',
                                  severityLabel: completedScr.severityLabel || 'Completed Screening',
                                  clinicalInterpretation:
                                    completedScr.clinicalInterpretation ||
                                    `Completed prescribed ${completedScr.assessmentTitle} under ${completedScr.prescribedByDoctorName}.`,
                                  recommendedAction:
                                    completedScr.recommendedAction ||
                                    'Review score ratings and proceed with prescribed care plan.',
                                  date: completedScr.completedAt || rec.scheduledTime,
                                  consultationId: rec.appointmentId,
                                  prescribedByDoctorName: completedScr.prescribedByDoctorName,
                                  responses: completedScr.ratings?.map(rt => ({
                                    questionCode: rt.questionCode,
                                    selectedValue: rt.selectedValue,
                                    questionText: rt.questionText,
                                    dimension: rt.dimension,
                                    scaleMax: rt.scaleMax
                                  }))
                                });
                              } else if (rec.isLiveWorkflow) {
                                setSelectedScreeningReport({
                                  patientName: rec.patientName,
                                  patientId: rec.invoice.patientId,
                                  assessmentCode: firstScr?.assessmentCode || 'PENDING',
                                  assessmentTitle:
                                    firstScr?.assessmentTitle ||
                                    'Doctor Screening Prescription Status',
                                  score: 0,
                                  maxScore: firstScr?.maxScore || 60,
                                  severity: firstScr ? 'Prescribed (Pending)' : 'Awaiting Screener',
                                  severityLabel:
                                    rec.workflowStatus || 'Registered & Paid',
                                  clinicalInterpretation: firstScr
                                    ? `${rec.doctorName} prescribed ${rec.prescribedScreenings?.length} screening test(s). Waiting for patient to complete them under MY SCREENINGS.`
                                    : `Appointment confirmed & paid (${rec.appointmentId}). Waiting for ${rec.doctorName} to prescribe initial screening tests.`,
                                  recommendedAction:
                                    'Open MY SCREENINGS after doctor assigns screening tools.',
                                  date: rec.scheduledTime,
                                  consultationId: rec.appointmentId,
                                  prescribedByDoctorName: rec.doctorName
                                });
                              } else {
                                setSelectedScreeningReport({
                                  patientName: rec.patientName,
                                  patientId: rec.invoice.patientId,
                                  assessmentCode: 'SAS_SV',
                                  assessmentTitle:
                                    'Smartphone Addiction Scale (SAS-SV) Clinical Intake Report',
                                  score: rec.patientCohort === 'Parent' ? 28 : 42,
                                  maxScore: 60,
                                  severity:
                                    rec.patientCohort === 'Parent'
                                      ? 'Moderate Risk'
                                      : 'Severe / High Risk',
                                  severityLabel: 'Clinical Triage Evaluation',
                                  clinicalInterpretation: `Patient ${rec.patientName} submitted pre-session psychometric screening indicating bedtime smartphone usage and withdrawal craving.`,
                                  recommendedAction:
                                    'Formulate personalized CBT behavioral contract, screen curfew, and non-pharmacological sleep grounding.',
                                  date: rec.scheduledTime
                                });
                              }
                              setIsScreeningModalOpen(true);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#EAF3FC] hover:bg-[#d6e9f9] text-[#1672B9] font-bold rounded-xl transition cursor-pointer text-xs"
                            title="View Patient Screening Details & Ratings"
                          >
                            <Activity className="w-3.5 h-3.5 text-[#1672B9]" />
                            <span>Screening</span>
                          </button>

                          {/* 2. Official Medical E-Prescription (Rx) */}
                          {rec.isLiveWorkflow && !rec.prescription ? (
                            <span
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 text-slate-500 font-bold rounded-xl text-xs border border-slate-200"
                              title="Doctor will issue medicine E-Prescription after reviewing your completed screenings"
                            >
                              <Clock className="w-3.5 h-3.5 text-slate-400" />
                              <span>Pending Doctor Rx</span>
                            </span>
                          ) : (
                            <button
                              onClick={() => {
                                const rx = rec.prescription || buildDefaultPrescription(rec);
                                setActivePrescription(rx);
                                setIsPrescriptionModalOpen(true);
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded-xl transition cursor-pointer text-xs border border-indigo-200"
                              title={
                                isDoctor
                                  ? 'Write / View Digital E-Prescription'
                                  : 'View & Print Official Medical E-Prescription'
                              }
                            >
                              <Pill className="w-3.5 h-3.5 text-indigo-600" />
                              <span>
                                {rec.prescription
                                  ? '℞ View & Print Rx'
                                  : isDoctor && rec.status === 'In Progress'
                                  ? '℞ Prescribe'
                                  : '℞ Prescription'}
                              </span>
                            </button>
                          )}

                          {/* 3. Clinical Discharge Summary / Treatment History */}
                          <button
                            onClick={() => {
                              const dis = rec.dischargeSummary || buildDefaultDischargeSummary(rec);
                              setActiveDischargeSummary(dis);
                              setIsDischargeModalOpen(true);
                            }}
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 font-bold rounded-xl transition cursor-pointer text-xs border ${
                              rec.status === 'Completed'
                                ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200'
                                : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                            }`}
                            title={rec.status === 'Completed' ? "View Official Discharge Summary" : "View Interim Treatment History"}
                          >
                            {rec.status === 'Completed' ? (
                              <>
                                <FileCheck2 className="w-3.5 h-3.5 text-emerald-600" />
                                <span>Discharge Summary</span>
                              </>
                            ) : (
                              <>
                                <Stethoscope className="w-3.5 h-3.5 text-slate-600" />
                                <span>Treatment History</span>
                              </>
                            )}
                          </button>

                          {/* 4. Reschedule Slot (Patient, Doctor or Admin) */}
                          {rec.status !== 'Cancelled & Refunded' && (
                            <button
                              type="button"
                              onClick={() =>
                                setRescheduleTarget({
                                  consultationId: rec.appointmentId,
                                  appointmentId: rec.id,
                                  patientName: rec.patientName,
                                  doctorName: rec.doctorName,
                                  currentSlot: rec.scheduledTime
                                })
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-bold rounded-xl transition cursor-pointer text-xs"
                              title="Reschedule consultation date and slot"
                            >
                              <Calendar className="w-3.5 h-3.5 text-amber-700" />
                              <span>Reschedule</span>
                            </button>
                          )}

                          {/* 5. Tax Invoice */}
                          <button
                            onClick={() => onOpenInvoice(rec.invoice)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl transition cursor-pointer text-xs"
                            title="View Official Tax Invoice"
                          >
                            <FileText className="w-3.5 h-3.5 text-[#186AAB]" />
                            <span>Invoice</span>
                          </button>

                          {/* 5. In-Progress Progression Actions */}
                          {rec.status === 'In Progress' && (
                            <>
                              {(isAdmin || isDoctor) && (
                                <button
                                  onClick={() => handleMarkCompleted(rec.id)}
                                  className="px-3 py-1.5 bg-[#1672B9] hover:bg-[#125ea0] text-white font-bold rounded-xl transition cursor-pointer text-xs"
                                  title="Mark Session as Completed"
                                >
                                  Complete
                                </button>
                              )}
                              {(isAdmin || isParent || isPatient) && (
                                <button
                                  onClick={() => handleCancelAndRefund(rec.id)}
                                  className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold rounded-xl transition cursor-pointer text-xs"
                                  title="Cancel appointment and issue 100% refund"
                                >
                                  Refund
                                </button>
                              )}
                            </>
                          )}
                        </div>

                        <div className="text-[10px] font-mono text-slate-400">
                          {rec.invoiceNumber}
                        </div>
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
      </div>

      {/* Clinical Screening & Symptom Rating Detail Modal */}
      <ClinicalScreeningDetailModal
        isOpen={isScreeningModalOpen}
        onClose={() => setIsScreeningModalOpen(false)}
        report={selectedScreeningReport}
      />

      {/* Official Medical E-Prescription (Rx) Modal */}
      <PrescriptionModal
        isOpen={isPrescriptionModalOpen}
        onClose={() => setIsPrescriptionModalOpen(false)}
        prescription={activePrescription}
        canEdit={isAdmin || isDoctor}
        onSavePrescription={(updatedRx) => {
          setRecords(prev => prev.map(r => {
            if (r.appointmentId === updatedRx.appointmentId) {
              return { ...r, prescription: updatedRx };
            }
            return r;
          }));
        }}
      />

      {/* Clinical Discharge Summary & Treatment History Modal */}
      <DischargeSummaryModal
        isOpen={isDischargeModalOpen}
        onClose={() => setIsDischargeModalOpen(false)}
        summary={activeDischargeSummary}
      />

      {/* Reschedule Booked Appointment Modal */}
      <RescheduleModal
        isOpen={!!rescheduleTarget}
        onClose={() => setRescheduleTarget(null)}
        appointment={rescheduleTarget}
        rescheduledByLabel={isAdmin ? 'Admin' : isDoctor ? 'Doctor' : 'Patient'}
        onSuccess={({ newDisplayTime, newDate, newSlotLabel }) => {
          if (!rescheduleTarget) return;
          setRecords(prev =>
            prev.map(r =>
              r.appointmentId === rescheduleTarget.consultationId || r.id === rescheduleTarget.appointmentId
                ? {
                    ...r,
                    rescheduledFrom: r.scheduledTime,
                    scheduledTime: newDisplayTime,
                    appointmentDate: newDate,
                    appointmentSlotLabel: newSlotLabel,
                    rescheduledBy: isAdmin ? 'Admin' : isDoctor ? 'Doctor' : 'Patient'
                  }
                : r
            )
          );
        }}
      />
    </div>
  );
};
