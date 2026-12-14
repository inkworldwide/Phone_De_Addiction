import { UserSession, PlatformVisibilitySettings } from '../types';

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
  showFreeSasPill: true,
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
    const errorMsg = body?.errors?.[0] || body?.message || (res.status === 401 ? 'Invalid email or password.' : `Request failed with status ${res.status}`);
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
    request<UserSession>('/auth/register-adult', {
      method: 'POST',
      body: JSON.stringify(req)
    }),
  registerParent: (req: any) =>
    request<UserSession>('/auth/register-parent', {
      method: 'POST',
      body: JSON.stringify(req)
    }),
  getCurrentUser: () => request<any>('/auth/me'),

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
  bookAppointment: (practitionerId: string, scheduledStartUtc: string) =>
    request<any>('/consultations/book', {
      method: 'POST',
      body: JSON.stringify({ practitionerId, scheduledStartUtc, durationMinutes: 45 })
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
  deleteClinician: (id: string) =>
    request<any>(`/admin/clinicians/${id}`, { method: 'DELETE' }),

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

  // Content Management System (CMS)
  getCmsContent: () => request<any>('/cms/content'),
  updateCmsContent: (content: any) =>
    request<any>('/admin/cms/content', {
      method: 'PUT',
      body: JSON.stringify(content)
    }),
  resetCmsContent: () =>
    request<any>('/admin/cms/reset', { method: 'POST' })
};
