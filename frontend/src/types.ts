export type UserCohort = 'Child' | 'Teen' | 'Adult' | 'Parent' | 'Clinician' | 'Staff';

export interface UserSession {
  token: string;
  userId: string;
  email: string;
  displayName: string;
  cohort: UserCohort;
  roles: string[];
}

export interface AssessmentMeta {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  clinicalStandard: string;
  targetCohort: string;
  estimatedMinutes: number;
  isActive: boolean;
  approvalStatus: string;
  questionCount: number;
}

export interface AssessmentQuestion {
  id: string;
  questionCode: string;
  promptText: string;
  helpTooltip?: string;
  responseType: string;
  scaleMin: number;
  scaleMax: number;
  displayOrder: number;
  categoryDimension?: string;
  isCriticalSafetyTrigger: boolean;
}

export interface AssessmentResult {
  resultId: string;
  assessmentCode: string;
  title: string;
  totalScore: number;
  maxScore: number;
  severityGrade: string;
  severityLabel: string;
  subDomainScores: Record<string, number>;
  clinicalInterpretation: string;
  recommendedAction: string;
  requiresImmediateReview: boolean;
  crisisModalTriggered: boolean;
  crisisHelplines: string[];
}

export interface CBTModule {
  id: string;
  moduleCode: string;
  title: string;
  description: string;
  contentMarkdown: string;
  exercisesJson: string;
  order: number;
  progress: number;
  isActive?: boolean;
  createdAtUtc?: string;
}

export interface PrescribedTherapyItem {
  id: string;
  consultationId: string;
  therapyId?: string;
  moduleCode: string;
  title: string;
  description?: string;
  contentMarkdown?: string;
  exercisesJson?: string;
  prescribedByDoctorName: string;
  prescribedByDoctorSpecialty: string;
  prescribedAt: string;
  clinicalNotes?: string;
  status: 'Pending' | 'Completed';
  completedAt?: string;
  reflectionText?: string;
  patientMoodBefore?: number;
  patientMoodAfter?: number;
}

export interface Practitioner {
  id: string;
  name: string;
  specialty: string;
  licenseNumber?: string;
  licenseAuthority?: string;
  yearsOfExperience: number;
  consultationFee: number;
  currency: string;
  languages: string[];
  bio: string;
  videoIntroUrl?: string;
  availabilities: {
    day: string;
    startTime: string;
    endTime: string;
    slotDurationMinutes: number;
  }[];
}

export interface Appointment {
  id: string;
  practitionerName: string;
  practitionerSpecialty: string;
  patientName: string;
  scheduledStartUtc: string;
  scheduledEndUtc: string;
  durationMinutes: number;
  status: string;
  meetingUrl: string;
}

export interface LinkedChild {
  linkId: string;
  childId: string;
  name: string;
  age: number;
  dailyQuotaMinutes: number;
  bedtimeCurfew: string;
  pactActive: boolean;
  pendingRequests: {
    id: string;
    requestedMinutes: number;
    reasonCategory: string;
    justification: string;
    createdAtUtc: string;
  }[];
  recentIncidents: {
    id: string;
    type: string;
    intensityRating: number;
    notes: string;
    loggedAtUtc: string;
  }[];
}

export type PaymentMethodType = 'UPI' | 'Card' | 'NetBanking' | 'Cash' | 'NGO Sponsored (Free)' | 'Govt / NGO Scheme';
export type AppointmentPaymentStatus = 'In Progress' | 'Completed' | 'Cancelled & Refunded' | 'Pending Payment';

export interface PlatformVisibilitySettings {
  // Payment Options Visibility
  showCashPayment: boolean;
  showUpiPayment: boolean;
  showCardPayment: boolean;
  showNetBankingPayment: boolean;
  showNgoFreeService: boolean;

  // NGO Tie-Up & Free Service Setup
  ngoPartnerName: string;
  ngoFundGrantTitle: string;
  ngoVoucherPrefix: string;
  ngoAutoApprove: boolean;

  // Platform Modules & Navigation Visibility
  showPatientRegistration: boolean;
  showPaymentsDashboard: boolean;
  showDoctorsDirectory: boolean;
  showScreeners: boolean;
  showAdultCbt: boolean;
  showFamilyPacts: boolean;
  showOfflineForest: boolean;
  showCareFund: boolean;
  showFreeSasPill: boolean;
}

export interface MedicalInvoice {
  id: string;
  invoiceNumber: string;
  date: string;
  appointmentId: string;
  patientName: string;
  patientId: string;
  patientPhone: string;
  patientEmail: string;
  doctorId?: string;
  doctorUserId?: string;
  doctorName: string;
  doctorSpecialty: string;
  doctorLicense: string;
  consultationFee: number;
  digitalAssessmentFee: number;
  subTotal: number;
  cgst: number;
  sgst: number;
  totalAmount: number;
  paymentMethod: PaymentMethodType;
  transactionReference: string;
  cashCounterSlip?: string;
  status: 'PAID' | 'REFUNDED' | 'PENDING';
  refundReference?: string;
  refundDate?: string;
  // Care Scheme / Govt / NGO Subsidy & Sponsor Settlement Metadata
  schemeId?: string;
  schemeCode?: string;
  schemeName?: string;
  schemeCategory?: SponsorSchemeCategory;
  beneficiaryIdNumber?: string;
  patientSubsidyPercent?: number;
  sponsorPaymentPercent?: number;
  sponsorCoveredAmount?: number;
  schemeShareRates?: {
    doctorSharePercent: number;
    hospitalSharePercent: number;
    diagnosticCentreSharePercent: number;
    platformFeePercent: number;
  };
}

export interface PrescriptionMedication {
  name: string;
  medType?: string;
  morningDose?: string;
  afternoonDose?: string;
  eveningDose?: string;
  nightDose?: string;
  foodTiming?: string;
  totalQty?: string;
  dosage: string;
  frequency: string;
  timing: string;
  duration: string;
  instructions: string;
}

export interface DigitalTherapeuticItem {
  intervention: string;
  schedule: string;
  instructions: string;
}

export interface MedicalPrescription {
  id: string;
  rxNumber: string;
  date: string;
  appointmentId: string;
  patientName: string;
  patientId: string;
  patientAge: number;
  patientGender: string;
  patientWeight?: string;
  doctorId?: string;
  doctorUserId?: string;
  doctorName: string;
  doctorSpecialty: string;
  doctorLicense: string;
  doctorHospitalClinic: string;
  hospitalAddress?: string;
  hospitalPhone?: string;
  chiefComplaints?: string;
  clinicalDiagnosis: string;
  medications: PrescriptionMedication[];
  digitalTherapeutics: DigitalTherapeuticItem[];
  generalAdvice: string[];
  nextFollowUp: string;
  digitalSignature: string;
  signedAt: string;
  qrCodeData?: string;
}

export interface ClinicalDischargeSummary {
  id: string;
  summaryNumber: string;
  admissionDate: string;
  dischargeDate: string;
  appointmentId: string;
  patientName: string;
  patientId: string;
  patientAge: number;
  patientGender: string;
  guardianName?: string;
  doctorId?: string;
  doctorUserId?: string;
  doctorName: string;
  doctorSpecialty: string;
  doctorLicense: string;
  department: string;
  clinicalStatus: 'Discharged - Goals Achieved' | 'Maintenance Therapy' | 'In Progress';
  chiefComplaints: string[];
  clinicalDiagnosis: {
    primaryIcd: string;
    primaryDescription: string;
    secondaryIcd?: string;
    secondaryDescription?: string;
  };
  psychometricProgress: {
    testName: string;
    baselineScore: number;
    baselineSeverity: string;
    dischargeScore: number;
    dischargeSeverity: string;
    maxScore: number;
    percentImprovement: number;
  };
  telemetryProgress: {
    baselineScreenHours: number;
    dischargeScreenHours: number;
    screenReductionPercent: number;
    bedtimeLatencyBaselineMins: number;
    bedtimeLatencyDischargeMins: number;
  };
  courseOfTreatment: string[];
  medicationsAtDischarge: Array<{
    name: string;
    dosage: string;
    duration: string;
  }>;
  conditionAtDischarge: string;
  dischargeAdviceAndLifestyle: string[];
  followUpPlan: string;
  emergencyHelpline: string;
  signedByDoctor: string;
  signedByDirector: string;
  signedAt: string;
}

export interface PaymentDashboardRecord {
  id: string;
  appointmentId: string;
  patientName: string;
  patientAge: number;
  patientCohort: UserCohort;
  patientPhone: string;
  doctorId?: string;
  doctorUserId?: string;
  doctorName: string;
  doctorSpecialty: string;
  scheduledTime: string;
  durationMinutes: number;
  consultationMode: 'Video Telehealth' | 'In-Clinic Physical';
  amount: number;
  paymentMethod: PaymentMethodType;
  status: AppointmentPaymentStatus;
  invoiceNumber: string;
  transactionId: string;
  refundReference?: string;
  refundAmount?: number;
  invoice: MedicalInvoice;
  prescription?: MedicalPrescription;
  dischargeSummary?: ClinicalDischargeSummary;
  workflowStatus?: ConsultationWorkflowStatus;
  prescribedScreenings?: PrescribedScreeningItem[];
  prescribedTherapies?: PrescribedTherapyItem[];
  prescribedLabTests?: PrescribedLabTestItem[];
  isLiveWorkflow?: boolean;
  appointmentDate?: string;
  appointmentSlotLabel?: string;
  rescheduledFrom?: string;
  rescheduledBy?: string;
  rescheduledAt?: string;
}

export type ConsultationWorkflowStatus =
  | 'Registered & Paid'
  | 'Screeners Prescribed'
  | 'Screenings Completed'
  | 'Medicine Prescribed'
  | 'Discharged';

export interface PrescribedScreeningRating {
  questionCode: string;
  questionText?: string;
  dimension?: string;
  selectedValue: number;
  scaleMax?: number;
}

export interface PrescribedScreeningItem {
  id: string;
  consultationId: string;
  assessmentCode: string;
  assessmentTitle: string;
  prescribedByDoctorName: string;
  prescribedByDoctorSpecialty: string;
  prescribedAt: string;
  clinicalNotes?: string;
  status: 'Pending' | 'Completed';
  completedAt?: string;
  totalScore?: number;
  maxScore?: number;
  severityGrade?: string;
  severityLabel?: string;
  clinicalInterpretation?: string;
  recommendedAction?: string;
  subDomainScores?: Record<string, number>;
  ratings?: PrescribedScreeningRating[];
}

export interface ClinicalConsultationRecord {
  id: string;
  consultationId: string;
  appointmentId: string;
  patientUserId?: string;
  patientName: string;
  patientId: string;
  patientEmail: string;
  patientPhone: string;
  patientAge: number;
  patientGender: string;
  cohort: 'Adult' | 'Child' | 'Teen' | 'Parent';
  guardianName?: string;
  chiefComplaint: string;
  intakeDate: string;
  appointmentTime: string;
  consultationMode: 'Video Telehealth' | 'In-Clinic Physical';
  doctorId?: string;
  doctorUserId?: string;
  doctorName: string;
  doctorSpecialty: string;
  doctorLicense: string;
  feePaid: number;
  paymentMethod: PaymentMethodType;
  paymentStatus: 'PAID' | 'PENDING' | 'REFUNDED';
  invoiceNumber: string;
  transactionReference: string;
  paidAt: string;
  invoice?: MedicalInvoice;
  workflowStatus: ConsultationWorkflowStatus;
  triageStatus: 'Severe Clinical Risk' | 'Moderate Impairment' | 'Mild / Maintenance' | 'Discharged' | 'Awaiting Screener';
  prescribedScreenings: PrescribedScreeningItem[];
  prescribedTherapies?: PrescribedTherapyItem[];
  prescribedLabTests?: PrescribedLabTestItem[];
  soapNote: {
    subjective: string;
    objective: string;
    assessment: string;
    plan: string;
    isSigned: boolean;
  };
  prescription?: MedicalPrescription;
  dischargeSummary?: ClinicalDischargeSummary;
  appointmentDate?: string;
  appointmentSlotLabel?: string;
  rescheduledFrom?: string;
  rescheduledBy?: string;
  rescheduledAt?: string;
  rescheduleReason?: string;
}

export interface WeeklyDaySchedule {
  day: string; // Monday..Sunday
  isActive: boolean;
  startTime: string; // HH:mm
  endTime: string;   // HH:mm
  slotDurationMinutes: number;
  customSlots: string[];
}

export interface BlockedScheduleEntry {
  id: string;
  date: string; // yyyy-MM-dd
  slot?: string | null;
  reason: string;
  createdAtUtc?: string;
}

export interface DoctorScheduleConfig {
  practitionerId: string;
  weeklyDays: WeeklyDaySchedule[];
  blockedEntries: BlockedScheduleEntry[];
}

export interface ComputedSlotItem {
  time: string;  // HH:mm
  label: string; // 10:30 AM IST
  status: 'Available' | 'Blocked' | 'Booked';
  reason?: string;
}

export interface DateSlotsResponse {
  practitionerId: string;
  date: string;
  dayOfWeek: string;
  isDayAvailable: boolean;
  isDateBlocked: boolean;
  blockReason?: string;
  slots: ComputedSlotItem[];
}

export interface HeaderContentSettings {
  hoursLabel: string;
  hoursText: string;
  complianceText: string;
  crisisLabel: string;
  crisisHotline: string;
  followUsLabel: string;
  youtubeUrl: string;
  linkedinUrl: string;
  xUrl: string;
  logoUrl: string;
  logoAlt: string;
  emailCardLabel: string;
  emailAddress: string;
  helplineCardLabel: string;
  helplineNumber: string;
}

export type RevenueStakeholderType = 'Doctor' | 'Hospital' | 'DiagnosticCentre' | 'PlatformFee' | 'Other';
export type RevenueServiceScope = 'Consultation' | 'DiagnosticTest' | 'Therapy' | 'All';
export type RevenueAllocationType = 'Percentage' | 'FixedAmount';

export interface RevenueShareRule {
  id: string;
  name: string;
  stakeholderType: RevenueStakeholderType;
  partnerName: string;
  serviceScope: RevenueServiceScope;
  allocationType: RevenueAllocationType;
  shareValue: number;
  isActive: boolean;
  notes?: string;
  updatedAtUtc?: string;
}

export type SponsorSchemeCategory = 'GovtScheme' | 'NGOScheme' | 'CorporateCSR' | 'InsuranceGrant' | 'ClinicCharity';

export interface SponsorScheme {
  id: string;
  schemeCode: string;
  name: string;
  category: SponsorSchemeCategory;
  sponsorOrganization: string;
  patientSubsidyPercent: number;
  sponsorPaymentPercent: number;
  maxCoverageCapInr: number;
  doctorSharePercent: number;
  hospitalSharePercent: number;
  diagnosticCentreSharePercent: number;
  platformFeePercent: number;
  appliesToConsultations: boolean;
  appliesToDiagnosticTests: boolean;
  appliesToTherapies: boolean;
  isActive: boolean;
  notes?: string;
  updatedAtUtc?: string;
  approvedPatientsCount?: number;
}

export interface PatientSchemeApproval {
  id: string;
  patientUserId?: string;
  patientEmail: string;
  patientName: string;
  schemeId: string;
  schemeCode?: string;
  schemeName?: string;
  schemeCategory?: SponsorSchemeCategory;
  patientSubsidyPercent?: number;
  beneficiaryIdNumber: string;
  approvalStatus: 'Approved' | 'Pending' | 'Revoked';
  approvedByEmail?: string;
  notes?: string;
  approvedAtUtc?: string;
}

export interface ApprovedPatientSchemeOption {
  approvalId: string;
  beneficiaryIdNumber: string;
  approvalStatus: string;
  approvedAtUtc?: string;
  scheme: SponsorScheme;
}

export type LabResultType = 'NumericRange' | 'Qualitative';
export type LabResultFlag = 'Normal' | 'Negative' | 'Low' | 'High' | 'Positive' | 'Critical' | 'Pending';

export interface MedicalLabParameter {
  id: string;
  parameterCode: string;
  parameterName: string;
  resultType: LabResultType;
  unit: string;
  normalMin?: number | null;
  normalMax?: number | null;
  expectedNegativeValue: string;
  criticalLow?: number | null;
  criticalHigh?: number | null;
  displayNote?: string;
}

export interface MedicalLabTest {
  id: string;
  testCode: string;
  name: string;
  department: string;
  sampleType: string;
  turnaroundTime: string;
  description: string;
  priceInr: number;
  doctorSharePercent: number;
  clinicLabSharePercent: number;
  hospitalSharePercent: number;
  platformFeePercent: number;
  isActive: boolean;
  parameters: MedicalLabParameter[];
  updatedAtUtc?: string;
}

export interface PrescribedLabTestParameterResult {
  parameterId: string;
  parameterCode: string;
  parameterName: string;
  resultType: LabResultType;
  unit: string;
  normalMin?: number | null;
  normalMax?: number | null;
  expectedNegativeValue?: string;
  criticalLow?: number | null;
  criticalHigh?: number | null;
  observedValue?: number | null;
  observedText?: string;
  flag: LabResultFlag;
}

export interface PrescribedLabTestItem {
  id: string;
  consultationId: string;
  patientUserId?: string;
  patientName?: string;
  patientId?: string;
  patientEmail?: string;
  patientAge?: number;
  patientGender?: string;
  labTestId: string;
  testCode: string;
  testName: string;
  department: string;
  sampleType: string;
  turnaroundTime: string;
  priceInr: number;
  doctorSharePercent: number;
  clinicLabSharePercent: number;
  hospitalSharePercent: number;
  platformFeePercent: number;
  orderedByDoctorUserId?: string;
  orderedByDoctorName: string;
  orderedByDoctorSpecialty: string;
  orderedAt: string;
  clinicalNotes?: string;
  status: 'Pending' | 'Sample Collected' | 'In Processing' | 'Completed';
  specimenBarcode?: string;
  collectedAt?: string;
  processedByLabName?: string;
  completedAt?: string;
  labReportNumber?: string;
  overallSummaryFlag?: 'Normal / Negative' | 'Abnormal / Review Required' | 'Critical Alert';
  pathologistImpression?: string;
  results: PrescribedLabTestParameterResult[];
}

