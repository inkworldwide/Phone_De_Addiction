import { UserSession, PlatformVisibilitySettings, HeaderContentSettings } from '../types';

const API_BASE = '/api/v1';

export const defaultVisibilitySettings: PlatformVisibilitySettings = {
  showCashPayment: true,
  showUpiPayment: true,
  showCardPayment: true,
  showNetBankingPayment: true,
  showNgoFreeService: true,

  ngoPartnerName: 'Digital Wellness & Behavioral Health Trust',
  ngoFundGrantTitle: 'Youth & Underprivileged Student 100% Free Care Fund',
  ngoVoucherPrefix: 'NGO-CARE-',
  ngoAutoApprove: true,

  showPatientRegistration: true,
  showPaymentsDashboard: true,
  showDoctorsDirectory: true,
  showScreeners: true,
  showAdultCbt: true,
  showFamilyPacts: true,
  showOfflineForest: true,
  showCareFund: true,
  showFreeSasPill: false,
};

export function getStoredPlatformVisibility(): PlatformVisibilitySettings {
  const raw = localStorage.getItem('phonedetox_visibility_settings');
  if (!raw) return defaultVisibilitySettings;
  try {
    return { ...defaultVisibilitySettings, ...JSON.parse(raw) };
  } catch {
    return defaultVisibilitySettings;
  }
}

export function savePlatformVisibility(settings: PlatformVisibilitySettings) {
  localStorage.setItem('phonedetox_visibility_settings', JSON.stringify(settings));
}

export const DEFAULT_CLINICAL_SPECIALTIES: string[] = [
  'Clinical Psychologist',
  'Neuro-Psychiatrist',
  'Behavioral Addiction Specialist',
  'Adolescent Screen Counselor',
  'Sleep & Circadian Medicine'
];

export function getStoredClinicalSpecialties(): string[] {
  const raw = localStorage.getItem('phonedetox_clinical_specialties');
  if (!raw) return DEFAULT_CLINICAL_SPECIALTIES;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch {
    // ignore parse failure
  }
  return DEFAULT_CLINICAL_SPECIALTIES;
}

export function saveStoredClinicalSpecialties(specialties: string[]) {
  localStorage.setItem('phonedetox_clinical_specialties', JSON.stringify(specialties));
}

export const defaultHeaderContent: HeaderContentSettings = {
  hoursLabel: 'Hours:',
  hoursText: 'Mon – Sat: 8:00 AM – 8:00 PM IST',
  complianceText: 'HIPAA & India DPDP Act 2023 Compliant',
  crisisLabel: '24/7 Crisis Hotline:',
  crisisHotline: '14416 (Tele-MANAS) / 988',
  followUsLabel: 'Follow Us:',
  youtubeUrl: 'https://youtube.com',
  linkedinUrl: 'https://linkedin.com',
  xUrl: 'https://x.com',
  logoUrl: '/images/logo.png',
  logoAlt: 'PhoneDeAddict - Digital Behavioral Health Clinic',
  emailCardLabel: 'EMAIL CONSULTATION',
  emailAddress: 'care@phonedetox.org',
  helplineCardLabel: '24/7 HELPLINE',
  helplineNumber: '(011) 14416 / 988'
};

export function normalizeHeaderContent(cms?: any): HeaderContentSettings {
  const hc = cms?.headerConfig || cms?.HeaderConfig || {};
  const ch = cms?.crisisHelpdesk || cms?.CrisisHelpdesk || {};
  return {
    hoursLabel: hc.hoursLabel ?? hc.HoursLabel ?? defaultHeaderContent.hoursLabel,
    hoursText:
      hc.hoursText ??
      hc.HoursText ??
      ch.operatingHours ??
      ch.OperatingHours ??
      defaultHeaderContent.hoursText,
    complianceText:
      hc.complianceText ??
      hc.ComplianceText ??
      ch.complianceBadge ??
      ch.ComplianceBadge ??
      defaultHeaderContent.complianceText,
    crisisLabel: hc.crisisLabel ?? hc.CrisisLabel ?? defaultHeaderContent.crisisLabel,
    crisisHotline:
      hc.crisisHotline ??
      hc.CrisisHotline ??
      defaultHeaderContent.crisisHotline,
    followUsLabel: hc.followUsLabel ?? hc.FollowUsLabel ?? defaultHeaderContent.followUsLabel,
    youtubeUrl: hc.youtubeUrl ?? hc.YoutubeUrl ?? defaultHeaderContent.youtubeUrl,
    linkedinUrl: hc.linkedinUrl ?? hc.LinkedInUrl ?? hc.linkedinUrl ?? defaultHeaderContent.linkedinUrl,
    xUrl: hc.xUrl ?? hc.XUrl ?? defaultHeaderContent.xUrl,
    logoUrl: hc.logoUrl ?? hc.LogoUrl ?? defaultHeaderContent.logoUrl,
    logoAlt: hc.logoAlt ?? hc.LogoAlt ?? defaultHeaderContent.logoAlt,
    emailCardLabel: hc.emailCardLabel ?? hc.EmailCardLabel ?? defaultHeaderContent.emailCardLabel,
    emailAddress:
      hc.emailAddress ??
      hc.EmailAddress ??
      ch.email ??
      ch.Email ??
      defaultHeaderContent.emailAddress,
    helplineCardLabel:
      hc.helplineCardLabel ?? hc.HelplineCardLabel ?? defaultHeaderContent.helplineCardLabel,
    helplineNumber:
      hc.helplineNumber ??
      hc.HelplineNumber ??
      ch.phone ??
      ch.Phone ??
      defaultHeaderContent.helplineNumber
  };
}

export function getStoredHeaderContent(): HeaderContentSettings {
  const raw = localStorage.getItem('phonedetox_header_content');
  if (!raw) return defaultHeaderContent;
  try {
    return { ...defaultHeaderContent, ...JSON.parse(raw) };
  } catch {
    return defaultHeaderContent;
  }
}

export function saveHeaderContent(settings: HeaderContentSettings) {
  localStorage.setItem('phonedetox_header_content', JSON.stringify(settings));
  window.dispatchEvent(new CustomEvent('phonedetox_header_updated'));
}

export function subscribeHeaderContent(listener: () => void): () => void {
  window.addEventListener('phonedetox_header_updated', listener);
  window.addEventListener('storage', listener);
  return () => {
    window.removeEventListener('phonedetox_header_updated', listener);
    window.removeEventListener('storage', listener);
  };
}

export function getStoredSession(): UserSession | null {
  const raw = localStorage.getItem('phonedetox_session');
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveSession(session: UserSession) {
  localStorage.setItem('phonedetox_session', JSON.stringify(session));
}

export function clearSession() {
  localStorage.removeItem('phonedetox_session');
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const session = getStoredSession();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {})
  };

  if (session?.token) {
    headers['Authorization'] = `Bearer ${session.token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  let body: any = null;
  const text = await res.text();
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = null;
  }

  if (!res.ok || (body && body.success === false)) {
    const fallbackMsg =
      res.status === 401
        ? endpoint.startsWith('/auth/login')
          ? 'Invalid email or password.'
          : '401 Unauthorized — Your session has expired. Please Sign Out and Sign In again.'
        : res.status === 403
        ? '403 Forbidden — Insufficient permissions to access this endpoint.'
        : `Request failed with status ${res.status}`;
    const errorMsg = body?.errors?.[0] || body?.message || fallbackMsg;
    throw new Error(errorMsg);
  }

  return (body?.data ?? body) as T;
}

export const api = {
  // Auth
  login: (email: string, password: string) =>
    request<UserSession>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    }),
  registerAdult: (req: any) =>
    request<any>('/auth/register-adult', {
      method: 'POST',
      body: JSON.stringify(req)
    }),
  registerParent: (req: any) =>
    request<any>('/auth/register-parent', {
      method: 'POST',
      body: JSON.stringify(req)
    }),
  verifyRegistrationOtp: (email: string, otpCode: string) =>
    request<any>('/auth/verify-registration-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otpCode })
    }),
  resendRegistrationOtp: (email: string) =>
    request<any>('/auth/resend-registration-otp', {
      method: 'POST',
      body: JSON.stringify({ email })
    }),
  getVerificationPolicy: () =>
    request<{ requireEmailOtp: boolean; requireAdminApproval: boolean; autoApproveRegistrations: boolean }>('/auth/verification-policy', {
      cache: 'no-store'
    }),
  getCurrentUser: () => request<any>('/auth/me'),
  updateMyProfile: (data: {
    email?: string;
    displayName?: string;
    firstName?: string;
    lastName?: string;
    phoneNumber?: string;
  }) =>
    request<any>('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
  changeMyPassword: (currentPassword: string, newPassword: string) =>
    request<any>('/auth/change-password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword })
    }),

  // Assessments
  getAssessments: () => request<any[]>('/assessments'),
  getAssessmentByCode: (code: string) => request<any>(`/assessments/${code}`),
  startAssessmentSession: (code: string) =>
    request<{ sessionId: string }>(`/assessments/${code}/start`, { method: 'POST' }),
  saveAssessmentDraft: (sessionId: string, answers: any[]) =>
    request<any>(`/assessments/sessions/${sessionId}/draft`, {
      method: 'PUT',
      body: JSON.stringify(answers)
    }),
  submitAssessment: (sessionId: string, answers: any[], declaredGender?: string) =>
    request<any>(`/assessments/sessions/${sessionId}/submit`, {
      method: 'POST',
      body: JSON.stringify({ sessionId, answers, declaredGender })
    }),
  getAssessmentHistory: () => request<any[]>('/assessments/history'),

  // Family
  getLinkedChildren: () => request<any[]>('/family/children'),
  generateLinkToken: () => request<any>('/family/generate-link-token', { method: 'POST' }),
  linkChild: (pairingToken: string) =>
    request<any>('/family/link-child', {
      method: 'POST',
      body: JSON.stringify({ pairingToken })
    }),
  createPact: (req: any) =>
    request<any>('/family/pacts', {
      method: 'POST',
      body: JSON.stringify(req)
    }),
  coSignPact: (pactId: string, signature: string) =>
    request<any>(`/family/pacts/${pactId}/co-sign`, {
      method: 'PUT',
      body: JSON.stringify({ pactId, signature })
    }),
  decideTimeRequest: (requestId: string, approved: boolean, notes?: string) =>
    request<any>(`/family/requests/${requestId}/decision`, {
      method: 'PUT',
      body: JSON.stringify({ requestId, approved, decisionNotes: notes })
    }),
  logIncident: (req: any) =>
    request<any>('/family/incidents', {
      method: 'POST',
      body: JSON.stringify(req)
    }),

  // Consultations & EHR
  getPractitioners: (specialty?: string) =>
    request<any[]>(`/consultations/practitioners${specialty ? `?specialty=${specialty}` : ''}`),
  getPractitionerById: (id: string) => request<any>(`/consultations/practitioners/${id}`),
  getPractitionerSchedule: (id: string) =>
    request<any>(`/consultations/practitioners/${id}/schedule`),
  getPractitionerSlots: (id: string, date: string) =>
    request<any>(`/consultations/practitioners/${id}/slots?date=${encodeURIComponent(date)}`),
  updatePractitionerSchedule: (id: string, weeklyDays: any[]) =>
    request<any>(`/consultations/practitioners/${id}/schedule`, {
      method: 'PUT',
      body: JSON.stringify({ weeklyDays })
    }),
  blockPractitionerSlot: (id: string, data: { date: string; slot?: string | null; reason?: string }) =>
    request<any>(`/consultations/practitioners/${id}/block`, {
      method: 'POST',
      body: JSON.stringify(data)
    }),
  unblockPractitionerSlot: (id: string, blockId: string) =>
    request<any>(`/consultations/practitioners/${id}/block/${encodeURIComponent(blockId)}`, {
      method: 'DELETE'
    }),
  bookAppointment: (practitionerId: string, scheduledStartUtc: string) =>
    request<any>('/consultations/book', {
      method: 'POST',
      body: JSON.stringify({ practitionerId, scheduledStartUtc, durationMinutes: 45 })
    }),
  rescheduleAppointment: (id: string, newScheduledStartUtc: string, reason?: string) =>
    request<any>(`/consultations/appointments/${id}/reschedule`, {
      method: 'PUT',
      body: JSON.stringify({ newScheduledStartUtc, reason })
    }),
  getMyAppointments: () => request<any[]>('/consultations/appointments'),
  joinSession: (id: string) => request<any>(`/consultations/${id}/join`, { method: 'POST' }),
  getClinicalCases: () => request<any[]>('/clinical/cases'),
  getIntakeBrief: (caseId: string) => request<any>(`/clinical/cases/${caseId}/intake-brief`),
  createSoapNote: (caseId: string, req: any) =>
    request<any>(`/clinical/cases/${caseId}/soap`, {
      method: 'POST',
      body: JSON.stringify(req)
    }),
  signSoapNote: (noteId: string, thumbprint: string) =>
    request<any>(`/clinical/soap/${noteId}/sign`, {
      method: 'PUT',
      body: JSON.stringify({ noteId, signatureThumbprint: thumbprint })
    }),
  addSoapAddendum: (noteId: string, text: string) =>
    request<any>(`/clinical/soap/${noteId}/addendum`, {
      method: 'POST',
      body: JSON.stringify({ noteId, addendumText: text })
    }),
  issuePrescription: (req: any) =>
    request<any>('/clinical/prescriptions', {
      method: 'POST',
      body: JSON.stringify(req)
    }),

  // Recovery & CBT
  getCbtModules: () => request<any[]>('/recovery/cbt-modules'),
  submitCbtProgress: (moduleId: string, reflections: any) =>
    request<any>(`/recovery/cbt/${moduleId}/progress`, {
      method: 'POST',
      body: JSON.stringify(JSON.stringify(reflections))
    }),
  logUrgeSurfing: (req: any) =>
    request<any>('/recovery/urge-log', {
      method: 'POST',
      body: JSON.stringify(req)
    }),
  recordFocusSession: (req: any) =>
    request<any>('/recovery/focus-session', {
      method: 'POST',
      body: JSON.stringify(req)
    }),
  screenTimeCheckIn: (req: any) =>
    request<any>('/recovery/screen-time-checkin', {
      method: 'POST',
      body: JSON.stringify(req)
    }),

  // Gamification & Forest
  getRewardsOverview: () => request<any>('/rewards/overview'),
  claimDailyStreak: () => request<any>('/rewards/daily-checkin', { method: 'POST' }),
  getForest: () => request<any>('/rewards/forest'),
  pledgeTree: (partnerNgo?: string) =>
    request<any>('/rewards/pledge-tree', {
      method: 'POST',
      body: JSON.stringify({ partnerNgo: partnerNgo || 'Green Earth Foundation Trust' })
    }),

  // Billing & NGO Care Fund
  createOrder: (purpose: string, amount: number) =>
    request<any>('/billing/create-order', {
      method: 'POST',
      body: JSON.stringify({ purpose, amount, currency: 'INR' })
    }),
  confirmPayment: (paymentId: string) =>
    request<any>('/billing/confirm-payment', {
      method: 'POST',
      body: JSON.stringify(paymentId)
    }),
  getInvoices: () => request<any[]>('/billing/invoices'),
  donateToNgo: (req: any) =>
    request<any>('/ngo/donate', {
      method: 'POST',
      body: JSON.stringify(req)
    }),

  // Admin
  getAdminOverview: () => request<any>('/admin/overview'),
  getAdminEscalations: () => request<any[]>('/admin/escalations'),
  getScreeningSubmissions: () => request<any[]>('/admin/screenings'),
  resolveEscalation: (id: string, notes: string) =>
    request<any>(`/admin/escalations/${id}/resolve`, {
      method: 'PUT',
      body: JSON.stringify(notes)
    }),
  getPendingClinicians: () => request<any[]>('/admin/clinicians/pending'),
  verifyClinician: (id: string, approve: boolean) =>
    request<any>(`/admin/clinicians/${id}/verify?approve=${approve}`, { method: 'PUT' }),
  getAuditLogs: () => request<any[]>('/admin/audit-logs'),

  // Master Data: Clinical Specialties Management
  getSpecialties: () => request<string[]>('/admin/specialties'),
  updateSpecialties: (specialties: string[]) =>
    request<string[]>('/admin/specialties', {
      method: 'PUT',
      body: JSON.stringify(specialties)
    }),

  // Master Data: Clinicians / Doctors Management
  getAllCliniciansAdmin: () => request<any[]>('/admin/clinicians/all'),
  createClinician: (data: any) =>
    request<any>('/admin/clinicians', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
  updateClinician: (id: string, data: any) =>
    request<any>(`/admin/clinicians/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
  toggleClinicianStatus: (id: string, enable?: boolean) =>
    request<any>(`/admin/clinicians/${id}/toggle-status${typeof enable === 'boolean' ? `?enable=${enable}` : ''}`, {
      method: 'PUT'
    }),
  deleteClinician: (id: string) =>
    request<any>(`/admin/clinicians/${id}`, { method: 'DELETE' }),

  // Master Data: Patients & Guardians Management
  getAllPatientsAdmin: () => request<any[]>('/admin/patients'),
  getPatientDetailAdmin: (id: string) => request<any>(`/admin/patients/${id}`),
  createPatientAdmin: (data: any) =>
    request<any>('/admin/patients', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
  updatePatientAdmin: (id: string, data: any) =>
    request<any>(`/admin/patients/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
  togglePatientStatus: (id: string, enable?: boolean) =>
    request<any>(`/admin/patients/${id}/toggle-status${typeof enable === 'boolean' ? `?enable=${enable}` : ''}`, {
      method: 'PUT'
    }),
  deletePatientAdmin: (id: string) =>
    request<any>(`/admin/patients/${id}`, { method: 'DELETE' }),

  // Master Data: Screening Tests Management
  getAllAssessmentsAdmin: () => request<any[]>('/admin/assessments/all'),
  createAssessment: (data: any) =>
    request<any>('/admin/assessments', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
  updateAssessment: (id: string, data: any) =>
    request<any>(`/admin/assessments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
  deleteAssessment: (id: string) =>
    request<any>(`/admin/assessments/${id}`, { method: 'DELETE' }),
  getAssessmentQuestions: (assessmentId: string) =>
    request<any>(`/admin/assessments/${assessmentId}/questions`),
  addAssessmentQuestion: (assessmentId: string, data: any) =>
    request<any>(`/admin/assessments/${assessmentId}/questions`, {
      method: 'POST',
      body: JSON.stringify(data)
    }),
  updateAssessmentQuestion: (assessmentId: string, questionId: string, data: any) =>
    request<any>(`/admin/assessments/${assessmentId}/questions/${questionId}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
  deleteAssessmentQuestion: (assessmentId: string, questionId: string) =>
    request<any>(`/admin/assessments/${assessmentId}/questions/${questionId}`, {
      method: 'DELETE'
    }),

  // Master Data: Therapy / CBT Workbooks Management
  getAllTherapiesAdmin: () => request<any[]>('/admin/therapies/all'),
  createTherapyAdmin: (data: any) =>
    request<any>('/admin/therapies', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
  updateTherapyAdmin: (id: string, data: any) =>
    request<any>(`/admin/therapies/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
  deleteTherapyAdmin: (id: string) =>
    request<any>(`/admin/therapies/${id}`, { method: 'DELETE' }),

  // Master Data: Email SMTP Config & Patient Registration Approvals
  getEmailSettingsAdmin: () => request<any>('/admin/email-settings'),
  updateEmailSettingsAdmin: (data: any) =>
    request<any>('/admin/email-settings', {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
  testEmailSettingsAdmin: (testRecipientEmail: string, overrideSettings?: any) =>
    request<any>('/admin/email-settings/test', {
      method: 'POST',
      body: JSON.stringify({ testRecipientEmail, overrideSettings })
    }),
  getPendingRegistrationsAdmin: () => request<any[]>('/admin/registrations/pending'),
  approveRegistrationAdmin: (id: string) =>
    request<any>(`/admin/registrations/${id}/approve`, { method: 'PUT' }),
  approveAllPendingRegistrationsAdmin: () =>
    request<any>('/admin/registrations/approve-all', { method: 'PUT' }),
  rejectRegistrationAdmin: (id: string, reason?: string) =>
    request<any>(`/admin/registrations/${id}/reject`, {
      method: 'PUT',
      body: JSON.stringify({ reason })
    }),

  // Revenue Sharing Management (Doctors / Hospital / Diagnostic Centres / Platform Fee)
  getRevenueShares: () => request<any[]>('/billing/revenue-shares'),
  getAllRevenueSharesAdmin: () => request<any[]>('/admin/revenue-shares'),
  createRevenueShareAdmin: (data: any) =>
    request<any>('/admin/revenue-shares', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
  updateRevenueShareAdmin: (id: string, data: any) =>
    request<any>(`/admin/revenue-shares/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
  deleteRevenueShareAdmin: (id: string) =>
    request<any>(`/admin/revenue-shares/${id}`, { method: 'DELETE' }),

  // Govt & NGO Free/Subsidized Schemes & Patient Approvals
  getActiveSchemes: () => request<any[]>('/billing/schemes'),
  getMyApprovedSchemes: (patientEmail?: string) =>
    request<any[]>(`/billing/my-approved-schemes${patientEmail ? `?patientEmail=${encodeURIComponent(patientEmail)}` : ''}`),
  getAllSchemesAdmin: () => request<any[]>('/admin/schemes'),
  createSchemeAdmin: (data: any) =>
    request<any>('/admin/schemes', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
  updateSchemeAdmin: (id: string, data: any) =>
    request<any>(`/admin/schemes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
  deleteSchemeAdmin: (id: string) =>
    request<any>(`/admin/schemes/${id}`, { method: 'DELETE' }),
  getAllSchemeApprovalsAdmin: () => request<any[]>('/admin/scheme-approvals'),
  upsertPatientSchemeApprovalAdmin: (data: any) =>
    request<any>('/admin/scheme-approvals', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
  updatePatientSchemeApprovalAdmin: (id: string, data: any) =>
    request<any>(`/admin/scheme-approvals/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
  deletePatientSchemeApprovalAdmin: (id: string) =>
    request<any>(`/admin/scheme-approvals/${id}`, { method: 'DELETE' }),

  // Clinical Laboratory / Medical Tests Master
  getActiveLabTests: () => request<any[]>('/lab-tests'),
  getAllLabTestsAdmin: () => request<any[]>('/admin/lab-tests/all'),
  createLabTestAdmin: (data: any) =>
    request<any>('/admin/lab-tests', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
  updateLabTestAdmin: (id: string, data: any) =>
    request<any>(`/admin/lab-tests/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
  deleteLabTestAdmin: (id: string) =>
    request<any>(`/admin/lab-tests/${id}`, { method: 'DELETE' }),

  // Clinical Lab Orders & Result Processing (Doctor -> Clinical Lab -> Patient)
  getLabOrders: (consultationId?: string) =>
    request<any[]>(`/lab-tests/orders${consultationId ? `?consultationId=${encodeURIComponent(consultationId)}` : ''}`),
  createLabOrders: (orders: any[]) =>
    request<any[]>('/lab-tests/orders', {
      method: 'POST',
      body: JSON.stringify(orders)
    }),
  updateLabOrderStatus: (id: string, status: string, specimenBarcode?: string) =>
    request<any>(`/lab-tests/orders/${encodeURIComponent(id)}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status, specimenBarcode })
    }),
  recordLabOrderResults: (id: string, data: { results: any[]; pathologistImpression?: string; specimenBarcode?: string }) =>
    request<any>(`/lab-tests/orders/${encodeURIComponent(id)}/results`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
  deleteLabOrder: (id: string) =>
    request<any>(`/lab-tests/orders/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Clinical Lab Login Users Management (Admin)
  getAllLabUsersAdmin: () => request<any[]>('/admin/lab-users'),
  createLabUserAdmin: (data: any) =>
    request<any>('/admin/lab-users', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
  updateLabUserAdmin: (id: string, data: any) =>
    request<any>(`/admin/lab-users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
  deleteLabUserAdmin: (id: string) =>
    request<any>(`/admin/lab-users/${id}`, { method: 'DELETE' }),

  // Content Management System (CMS)
  getCmsContent: () => request<any>('/cms/content'),
  updateCmsContent: (content: any) =>
    request<any>('/cms/content', {
      method: 'PUT',
      body: JSON.stringify(content)
    }),
  resetCmsContent: () =>
    request<any>('/cms/reset', { method: 'POST' })
};
