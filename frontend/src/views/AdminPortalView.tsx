import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import {
  ShieldAlert,
  AlertTriangle,
  Users,
  Award,
  CheckCircle2,
  XCircle,
  Search,
  RefreshCw,
  Plus,
  Trash2,
  Edit3,
  Save,
  RotateCcw,
  Stethoscope,
  FileText,
  Sliders,
  Layers,
  Activity,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  ExternalLink,
  BookOpen,
  PhoneCall,
  Clock,
  Sparkles,
  Smartphone,
  Brain,
  Moon,
  HeartPulse,
  HeartHandshake,
  CreditCard,
  QrCode,
  Building2,
  Banknote,
  ToggleLeft,
  ToggleRight,
  Settings2,
  Pill,
  Upload,
  Camera,
  Calendar,
  Power,
  Mail,
  Send,
  UserCheck,
  Calculator,
  FlaskConical
} from 'lucide-react';
import {
  PlatformVisibilitySettings,
  ClinicalConsultationRecord,
  MedicalPrescription,
  HeaderContentSettings,
  RevenueShareRule,
  RevenueStakeholderType,
  RevenueServiceScope,
  RevenueAllocationType,
  SponsorScheme,
  SponsorSchemeCategory,
  PatientSchemeApproval,
  MedicalLabTest,
  MedicalLabParameter,
  LabResultType
} from '../types';
import {
  calculateRevenueBreakdown,
  calculateSchemeCoverage,
  STAKEHOLDER_META,
  SCOPE_LABELS,
  SCHEME_CATEGORY_META
} from '../api/revenueUtils';
import {
  getStoredPlatformVisibility,
  savePlatformVisibility,
  defaultVisibilitySettings,
  getStoredClinicalSpecialties,
  saveStoredClinicalSpecialties,
  defaultHeaderContent,
  getStoredHeaderContent,
  normalizeHeaderContent,
  saveHeaderContent
} from '../api/client';
import {
  getAllConsultations,
  removeConsultationsByPatient,
  subscribeWorkflowStore,
  updateConsultationsPatientInfo
} from '../api/clinicalWorkflowStore';
import { ClinicalScreeningDetailModal, ScreeningReportData } from '../components/ClinicalScreeningDetailModal';
import { PrescriptionModal } from '../components/PrescriptionModal';
import { DoctorScheduleModal } from '../components/DoctorScheduleModal';

export const AdminPortalView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'header' | 'hero' | 'sections' | 'blog' | 'doctors' | 'patients' | 'screeners' | 'therapies' | 'lab-tests' | 'email-approvals' | 'revenue' | 'audit' | 'visibility'>('overview');
  const [loading, setLoading] = useState(true);
  const [savingCms, setSavingCms] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  // Platform & Payment Feature Visibility Settings (NGO Tie-ups, Payment Gateways, Modules)
  const [visibilitySettings, setVisibilitySettings] = useState<PlatformVisibilitySettings>(getStoredPlatformVisibility());

  // Core Admin Governance Data
  const [overview, setOverview] = useState<any | null>(null);
  const [escalations, setEscalations] = useState<any[]>([]);
  const [screeningSubmissions, setScreeningSubmissions] = useState<any[]>([]);
  const [consultations, setConsultations] = useState<ClinicalConsultationRecord[]>(() => getAllConsultations());
  const [selectedScreeningReport, setSelectedScreeningReport] = useState<ScreeningReportData | null>(null);
  const [isScreeningModalOpen, setIsScreeningModalOpen] = useState(false);
  const [isEscalationQueueModal, setIsEscalationQueueModal] = useState(false);
  const [activePrescription, setActivePrescription] = useState<MedicalPrescription | null>(null);
  const [isPrescriptionModalOpen, setIsPrescriptionModalOpen] = useState(false);
  const [pendingClinicians, setPendingClinicians] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [resolutionNotes, setResolutionNotes] = useState<Record<string, string>>({});

  // Master Data: Clinicians, Patients, Specialties & Screeners
  const [cliniciansList, setCliniciansList] = useState<any[]>([]);
  const [clinicianSearch, setClinicianSearch] = useState('');
  const [clinicianStatusFilter, setClinicianStatusFilter] = useState<'All' | 'Active' | 'Disabled'>('All');
  const [viewingDoctor, setViewingDoctor] = useState<any | null>(null);

  const [patientsList, setPatientsList] = useState<any[]>([]);
  const [patientsLoadError, setPatientsLoadError] = useState<string | null>(null);
  const [cliniciansLoadError, setCliniciansLoadError] = useState<string | null>(null);
  const [patientSearch, setPatientSearch] = useState('');
  const [patientCohortFilter, setPatientCohortFilter] = useState<string>('All');
  const [patientStatusFilter, setPatientStatusFilter] = useState<'All' | 'Active' | 'Disabled'>('All');
  const [viewingPatient, setViewingPatient] = useState<any | null>(null);
  const [loadingPatientDetail, setLoadingPatientDetail] = useState(false);
  const [editingPatient, setEditingPatient] = useState<any | null>(null);
  const [isPatientModalOpen, setIsPatientModalOpen] = useState(false);
  const [savingPatient, setSavingPatient] = useState(false);
  const [patientSaveError, setPatientSaveError] = useState<string | null>(null);

  const [specialtiesList, setSpecialtiesList] = useState<string[]>(() => getStoredClinicalSpecialties());
  const [assessmentsList, setAssessmentsList] = useState<any[]>([]);
  const [therapiesList, setTherapiesList] = useState<any[]>([]);
  const [therapiesLoadError, setTherapiesLoadError] = useState<string | null>(null);
  const [editingTherapy, setEditingTherapy] = useState<any | null>(null);
  const [isTherapyModalOpen, setIsTherapyModalOpen] = useState(false);
  const [savingTherapy, setSavingTherapy] = useState(false);
  const [therapySaveError, setTherapySaveError] = useState<string | null>(null);

  // Admin Email SMTP Config & Registration Approval Queue
  const [pendingRegistrations, setPendingRegistrations] = useState<any[]>([]);
  const [emailConfig, setEmailConfig] = useState<any>({
    fromEmail: 'care@phonedetox.org',
    fromName: 'PhoneDeAddict Clinic',
    smtpHost: '',
    smtpPort: 587,
    enableSsl: true,
    smtpUsername: '',
    smtpPassword: '',
    hasPassword: false,
    isSmtpConfigured: false,
    requireEmailOtp: true,
    requireAdminApproval: true,
    adminNotificationEmail: 'admin@phonedetox.org'
  });
  const [savingEmailConfig, setSavingEmailConfig] = useState(false);
  const [testEmailTarget, setTestEmailTarget] = useState('');
  const [sendingTestEmail, setSendingTestEmail] = useState(false);
  const [emailTestStatus, setEmailTestStatus] = useState<{ ok: boolean; msg: string } | null>(null);

  // Revenue Sharing State
  const [revenueRules, setRevenueRules] = useState<RevenueShareRule[]>([]);
  const [revenueLoadError, setRevenueLoadError] = useState<string | null>(null);
  const [editingRevenueRule, setEditingRevenueRule] = useState<Partial<RevenueShareRule> | null>(null);
  const [isRevenueModalOpen, setIsRevenueModalOpen] = useState(false);
  const [savingRevenueRule, setSavingRevenueRule] = useState(false);
  const [revenueSaveError, setRevenueSaveError] = useState<string | null>(null);
  const [simConsultFee, setSimConsultFee] = useState(1500);
  const [simDiagnosticFee, setSimDiagnosticFee] = useState(600);
  const [simTherapyFee, setSimTherapyFee] = useState(500);

  // Govt & NGO Care Schemes + Patient Approvals State
  const [revenueSubTab, setRevenueSubTab] = useState<'rules' | 'schemes' | 'approvals'>('rules');
  const [schemesList, setSchemesList] = useState<SponsorScheme[]>([]);
  const [schemeApprovalsList, setSchemeApprovalsList] = useState<PatientSchemeApproval[]>([]);
  const [editingScheme, setEditingScheme] = useState<Partial<SponsorScheme> | null>(null);
  const [isSchemeModalOpen, setIsSchemeModalOpen] = useState(false);
  const [savingScheme, setSavingScheme] = useState(false);
  const [schemeSaveError, setSchemeSaveError] = useState<string | null>(null);
  const [editingApproval, setEditingApproval] = useState<Partial<PatientSchemeApproval> | null>(null);
  const [isApprovalModalOpen, setIsApprovalModalOpen] = useState(false);
  const [savingApproval, setSavingApproval] = useState(false);
  const [approvalSaveError, setApprovalSaveError] = useState<string | null>(null);

  // Medical / Clinical Laboratory Tests Master State
  const [labTestsList, setLabTestsList] = useState<MedicalLabTest[]>([]);
  const [labTestsLoadError, setLabTestsLoadError] = useState<string | null>(null);
  const [editingLabTest, setEditingLabTest] = useState<Partial<MedicalLabTest> | null>(null);
  const [isLabTestModalOpen, setIsLabTestModalOpen] = useState(false);
  const [savingLabTest, setSavingLabTest] = useState(false);
  const [labTestSaveError, setLabTestSaveError] = useState<string | null>(null);

  // Clinical Lab Login Accounts State
  const [labUsersList, setLabUsersList] = useState<any[]>([]);
  const [editingLabUser, setEditingLabUser] = useState<any | null>(null);
  const [isLabUserModalOpen, setIsLabUserModalOpen] = useState(false);
  const [savingLabUser, setSavingLabUser] = useState(false);
  const [labUserSaveError, setLabUserSaveError] = useState<string | null>(null);
  const [specialtyActionMode, setSpecialtyActionMode] = useState<'none' | 'add' | 'edit'>('none');
  const [specialtyDraftInput, setSpecialtyDraftInput] = useState('');
  const [isSpecialtyManagerOpen, setIsSpecialtyManagerOpen] = useState(false);
  const [newSpecialtyName, setNewSpecialtyName] = useState('');
  const [editingSpecialtyOriginal, setEditingSpecialtyOriginal] = useState<string | null>(null);
  const [editingSpecialtyValue, setEditingSpecialtyValue] = useState('');

  // CMS Content State
  const [cmsContent, setCmsContent] = useState<any>({
    heroSlides: [],
    promoCards: [],
    specializedClinics: [],
    aboutSection: {},
    factCounters: [],
    blogArticles: [],
    crisisHelpdesk: {},
    headerConfig: getStoredHeaderContent()
  });

  // Modal / Editing States
  const [editingSlide, setEditingSlide] = useState<any | null>(null);
  const [isSlideModalOpen, setIsSlideModalOpen] = useState(false);

  const [editingClinic, setEditingClinic] = useState<any | null>(null);
  const [isClinicModalOpen, setIsClinicModalOpen] = useState(false);

  const [editingBlog, setEditingBlog] = useState<any | null>(null);
  const [isBlogModalOpen, setIsBlogModalOpen] = useState(false);

  const [editingDoctor, setEditingDoctor] = useState<any | null>(null);
  const [isDoctorModalOpen, setIsDoctorModalOpen] = useState(false);
  const [savingDoctor, setSavingDoctor] = useState(false);
  const [doctorSaveError, setDoctorSaveError] = useState<string | null>(null);
  const [scheduleDoctorTarget, setScheduleDoctorTarget] = useState<{ id: string; name: string } | null>(null);

  const [editingAssessment, setEditingAssessment] = useState<any | null>(null);
  const [isAssessmentModalOpen, setIsAssessmentModalOpen] = useState(false);

  // Assessment Questions & Scale Options State
  const [selectedAssessmentForQuestions, setSelectedAssessmentForQuestions] = useState<any | null>(null);
  const [isQuestionsModalOpen, setIsQuestionsModalOpen] = useState(false);
  const [assessmentQuestions, setAssessmentQuestions] = useState<any[]>([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [editingQuestionItem, setEditingQuestionItem] = useState<any | null>(null);
  const [isQuestionItemModalOpen, setIsQuestionItemModalOpen] = useState(false);

  useEffect(() => {
    loadAllAdminData();
    const unsub = subscribeWorkflowStore(() => {
      setConsultations(getAllConsultations());
    });
    return unsub;
  }, []);

  const findConsultationForPatient = (patientName?: string, patientId?: string): ClinicalConsultationRecord | undefined => {
    const nameLower = (patientName || '').trim().toLowerCase();
    const idLower = (patientId || '').trim().toLowerCase();
    return consultations.find(
      (c) =>
        (idLower && (c.patientId.toLowerCase() === idLower || c.patientUserId?.toLowerCase() === idLower)) ||
        (nameLower && c.patientName.toLowerCase() === nameLower) ||
        (nameLower && nameLower.length > 3 && c.patientName.toLowerCase().includes(nameLower))
    );
  };

  const normalizeGenderOption = (raw?: string): 'Male' | 'Female' | "Other's" => {
    const val = (raw || '').trim().toLowerCase();
    if (val === 'male') return 'Male';
    if (val === 'female') return 'Female';
    return "Other's";
  };

  const formatAdminApiError = (err: any, endpoint: string) => {
    const msg = err?.message || 'Unknown error';
    if (msg.includes('404')) {
      return `Unable to reach ${endpoint} (HTTP 404). Make sure the updated WebAPI backend is published and running on the server.`;
    }
    if (msg.includes('401') || msg.includes('403')) {
      return `Authorization required to access ${endpoint}. Please sign in with Super Admin credentials.`;
    }
    return `Unable to load ${endpoint}: ${msg}`;
  };

  const loadAllAdminData = async () => {
    setLoading(true);
    setPatientsLoadError(null);
    setCliniciansLoadError(null);
    setTherapiesLoadError(null);
    setRevenueLoadError(null);
    setLabTestsLoadError(null);
    try {
      const [ov, esc, scrs, pclin, logs, cms, docs, tests, specs, pats, thps, emailCfg, pendRegs, revRules, schemesData, schemeAppData, labTestsData, labUsersData] = await Promise.all([
        api.getAdminOverview().catch(() => null),
        api.getAdminEscalations().catch(() => []),
        api.getScreeningSubmissions().catch(() => []),
        api.getPendingClinicians().catch(() => []),
        api.getAuditLogs().catch(() => []),
        api.getCmsContent().catch(() => null),
        api.getAllCliniciansAdmin().catch((err) => {
          setCliniciansLoadError(formatAdminApiError(err, '/api/v1/admin/clinicians/all'));
          return [];
        }),
        api.getAllAssessmentsAdmin().catch(() => []),
        api.getSpecialties().catch(() => null),
        api.getAllPatientsAdmin().catch((err) => {
          setPatientsLoadError(formatAdminApiError(err, '/api/v1/admin/patients'));
          return [];
        }),
        api.getAllTherapiesAdmin().catch((err) => {
          setTherapiesLoadError(formatAdminApiError(err, '/api/v1/admin/therapies/all'));
          return [];
        }),
        api.getEmailSettingsAdmin().catch(() => null),
        api.getPendingRegistrationsAdmin().catch(() => []),
        api.getAllRevenueSharesAdmin().catch((err) => {
          setRevenueLoadError(formatAdminApiError(err, '/api/v1/admin/revenue-shares'));
          return [];
        }),
        api.getAllSchemesAdmin().catch(() => []),
        api.getAllSchemeApprovalsAdmin().catch(() => []),
        api.getAllLabTestsAdmin().catch((err) => {
          setLabTestsLoadError(formatAdminApiError(err, '/api/v1/admin/lab-tests/all'));
          return [];
        }),
        api.getAllLabUsersAdmin().catch(() => [])
      ]);

      if (ov) setOverview(ov);
      if (esc) setEscalations(esc);
      if (scrs) setScreeningSubmissions(scrs);
      if (pclin) setPendingClinicians(pclin);
      if (logs) setAuditLogs(logs);
      if (docs) setCliniciansList(docs);
      if (tests) setAssessmentsList(tests);
      if (pats) setPatientsList(pats);
      if (thps) setTherapiesList(thps);
      if (Array.isArray(revRules)) setRevenueRules(revRules);
      if (Array.isArray(schemesData)) setSchemesList(schemesData);
      if (Array.isArray(schemeAppData)) setSchemeApprovalsList(schemeAppData);
      if (Array.isArray(labTestsData)) setLabTestsList(labTestsData);
      if (Array.isArray(labUsersData)) setLabUsersList(labUsersData);
      if (emailCfg) {
        setEmailConfig((prev: any) => ({ ...prev, ...emailCfg, smtpPassword: '' }));
        if (!testEmailTarget && emailCfg.adminNotificationEmail) {
          setTestEmailTarget(emailCfg.adminNotificationEmail);
        }
      }
      if (pendRegs) setPendingRegistrations(pendRegs);

      const baseSpecs = Array.isArray(specs) && specs.length > 0 ? specs : getStoredClinicalSpecialties();
      const docSpecs = (Array.isArray(docs) ? docs : [])
        .map((d: any) => (d.specialty || '').trim())
        .filter((s: string) => s.length > 0);
      const mergedSpecs = Array.from(new Set([...baseSpecs, ...docSpecs]));
      if (mergedSpecs.length > 0) {
        setSpecialtiesList(mergedSpecs);
        saveStoredClinicalSpecialties(mergedSpecs);
      }

      if (cms) {
        // Normalize keys (C# PascalCase to lowercase/camelCase if needed)
        const normalizedHeader = normalizeHeaderContent(cms);
        saveHeaderContent(normalizedHeader);
        const normalized = {
          heroSlides: cms.heroSlides || cms.HeroSlides || [],
          promoCards: cms.promoCards || cms.PromoCards || [],
          specializedClinics: cms.specializedClinics || cms.SpecializedClinics || [],
          aboutSection: cms.aboutSection || cms.AboutSection || {},
          factCounters: cms.factCounters || cms.FactCounters || [],
          blogArticles: cms.blogArticles || cms.BlogArticles || [],
          crisisHelpdesk: cms.crisisHelpdesk || cms.CrisisHelpdesk || {},
          headerConfig: normalizedHeader
        };
        setCmsContent(normalized);
      }
    } catch (err) {
      console.error('Error loading admin suite:', err);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg: string) => {
    setSaveMessage(msg);
    setTimeout(() => setSaveMessage(null), 4000);
  };

  // -------------------------------------------------------------
  // CMS Persist & Reset Actions
  // -------------------------------------------------------------
  const updateHeaderDraft = (patch: Partial<HeaderContentSettings>) => {
    setCmsContent((prev: any) => ({
      ...prev,
      headerConfig: {
        ...defaultHeaderContent,
        ...(prev.headerConfig || {}),
        ...patch
      }
    }));
  };

  const handleHeaderLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Please upload a valid image file (PNG, JPG, WebP, SVG).');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      if (file.type === 'image/svg+xml') {
        updateHeaderDraft({ logoUrl: dataUrl });
        return;
      }

      const img = new Image();
      img.onload = () => {
        const maxWidth = 480;
        const maxHeight = 160;
        const scale = Math.min(1, maxWidth / img.width, maxHeight / img.height);
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const outputType = file.type === 'image/png' || file.type === 'image/webp' ? 'image/png' : 'image/jpeg';
          updateHeaderDraft({ logoUrl: canvas.toDataURL(outputType, 0.9) });
        } else {
          updateHeaderDraft({ logoUrl: dataUrl });
        }
      };
      img.onerror = () => updateHeaderDraft({ logoUrl: dataUrl });
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveCms = async (updatedContent = cmsContent) => {
    setSavingCms(true);
    try {
      const hdr: HeaderContentSettings = {
        ...defaultHeaderContent,
        ...(updatedContent.headerConfig || {})
      };
      const payload = {
        ...updatedContent,
        headerConfig: hdr,
        crisisHelpdesk: {
          ...(updatedContent.crisisHelpdesk || {}),
          operatingHours: hdr.hoursText,
          complianceBadge: hdr.complianceText,
          crisisHotline: `${hdr.crisisLabel} ${hdr.crisisHotline}`.trim(),
          email: hdr.emailAddress,
          phone: hdr.helplineNumber
        }
      };
      await api.updateCmsContent(payload);
      saveHeaderContent(hdr);
      showToast('✓ Header & CMS Content successfully published to live website!');
      setCmsContent({ ...payload });
    } catch (err: any) {
      alert(err.message || 'Error saving CMS content');
    } finally {
      setSavingCms(false);
    }
  };

  const handleResetCms = async () => {
    if (!window.confirm('Are you sure you want to reset all website sections to default clinical content?')) return;
    setSavingCms(true);
    try {
      const reset = await api.resetCmsContent();
      if (reset) {
        const resetHeader = normalizeHeaderContent(reset);
        saveHeaderContent(resetHeader);
        setCmsContent({
          heroSlides: reset.heroSlides || reset.HeroSlides || [],
          promoCards: reset.promoCards || reset.PromoCards || [],
          specializedClinics: reset.specializedClinics || reset.SpecializedClinics || [],
          aboutSection: reset.aboutSection || reset.AboutSection || {},
          factCounters: reset.factCounters || reset.FactCounters || [],
          blogArticles: reset.blogArticles || reset.BlogArticles || [],
          crisisHelpdesk: reset.crisisHelpdesk || reset.CrisisHelpdesk || {},
          headerConfig: resetHeader
        });
      }
      showToast('✓ Site content restored to default clinical copy.');
    } catch (err: any) {
      alert(err.message || 'Error resetting CMS content');
    } finally {
      setSavingCms(false);
    }
  };

  // -------------------------------------------------------------
  // Clinical Specialties & Clinicians Management
  // -------------------------------------------------------------
  const persistSpecialtiesList = async (nextList: string[]) => {
    const cleaned = Array.from(
      new Set(nextList.map(s => s.trim()).filter(s => s.length > 0))
    );
    if (cleaned.length === 0) return;
    setSpecialtiesList(cleaned);
    saveStoredClinicalSpecialties(cleaned);
    try {
      await api.updateSpecialties(cleaned);
    } catch {
      // keep local list intact if backend sync is offline
    }
  };

  const handleInlineSpecialtySave = async () => {
    const trimmed = specialtyDraftInput.trim();
    if (!trimmed) return;

    if (specialtyActionMode === 'add') {
      const exists = specialtiesList.some(s => s.toLowerCase() === trimmed.toLowerCase());
      const targetName = exists
        ? specialtiesList.find(s => s.toLowerCase() === trimmed.toLowerCase()) || trimmed
        : trimmed;
      if (!exists) {
        await persistSpecialtiesList([...specialtiesList, targetName]);
        showToast(`✓ Clinical specialty "${targetName}" added.`);
      }
      if (editingDoctor) {
        setEditingDoctor({ ...editingDoctor, specialty: targetName });
      }
    } else if (specialtyActionMode === 'edit' && editingDoctor) {
      const oldName = editingDoctor.specialty || specialtiesList[0];
      const nextList = specialtiesList.map(s => (s === oldName ? trimmed : s));
      if (!nextList.includes(trimmed)) nextList.push(trimmed);
      await persistSpecialtiesList(nextList);
      setEditingDoctor({ ...editingDoctor, specialty: trimmed });
      setCliniciansList(prev =>
        prev.map((d: any) => (d.specialty === oldName ? { ...d, specialty: trimmed } : d))
      );
      showToast(`✓ Specialty renamed to "${trimmed}".`);
    }

    setSpecialtyActionMode('none');
    setSpecialtyDraftInput('');
  };

  const handleAddMasterSpecialty = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newSpecialtyName.trim();
    if (!trimmed) return;
    if (specialtiesList.some(s => s.toLowerCase() === trimmed.toLowerCase())) {
      showToast(`Specialty "${trimmed}" already exists.`);
      return;
    }
    await persistSpecialtiesList([...specialtiesList, trimmed]);
    setNewSpecialtyName('');
    showToast(`✓ Added specialty "${trimmed}".`);
  };

  const handleSaveMasterSpecialtyRename = async (oldName: string) => {
    const trimmed = editingSpecialtyValue.trim();
    if (!trimmed) return;
    const nextList = specialtiesList.map(s => (s === oldName ? trimmed : s));
    await persistSpecialtiesList(nextList);
    if (editingDoctor && editingDoctor.specialty === oldName) {
      setEditingDoctor({ ...editingDoctor, specialty: trimmed });
    }
    setCliniciansList(prev =>
      prev.map((d: any) => (d.specialty === oldName ? { ...d, specialty: trimmed } : d))
    );
    setEditingSpecialtyOriginal(null);
    setEditingSpecialtyValue('');
    showToast(`✓ Renamed "${oldName}" to "${trimmed}".`);
  };

  const handleDeleteMasterSpecialty = async (target: string) => {
    if (specialtiesList.length <= 1) {
      alert('At least one clinical specialty must remain.');
      return;
    }
    const nextList = specialtiesList.filter(s => s !== target);
    await persistSpecialtiesList(nextList);
    if (editingDoctor && editingDoctor.specialty === target) {
      setEditingDoctor({ ...editingDoctor, specialty: nextList[0] });
    }
    showToast(`✓ Removed specialty "${target}".`);
  };

  const handleDoctorPhotoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingDoctor) return;
    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file (PNG, JPG, WebP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;

      const img = new Image();
      img.onload = () => {
        const maxSide = 320;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressed = canvas.toDataURL('image/jpeg', 0.85);
          setEditingDoctor((prev: any) => (prev ? { ...prev, photoUrl: compressed } : prev));
        } else {
          setEditingDoctor((prev: any) => (prev ? { ...prev, photoUrl: dataUrl } : prev));
        }
      };
      img.onerror = () => {
        setEditingDoctor((prev: any) => (prev ? { ...prev, photoUrl: dataUrl } : prev));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDoctor || savingDoctor) return;
    setDoctorSaveError(null);
    setSavingDoctor(true);
    try {
      const selectedSpec = (editingDoctor.specialty || specialtiesList[0] || 'Clinical Psychologist').trim();
      if (selectedSpec && !specialtiesList.some(s => s.toLowerCase() === selectedSpec.toLowerCase())) {
        await persistSpecialtiesList([...specialtiesList, selectedSpec]);
      }

      const parsedFee = Number(editingDoctor.consultationFeeINR ?? editingDoctor.consultationFee);
      const payload: any = {
        name: (editingDoctor.fullName || editingDoctor.name || '').trim(),
        email: (editingDoctor.email || '').trim(),
        phone: (editingDoctor.phone || '').trim(),
        password: editingDoctor.password || 'Secret123!',
        specialty: selectedSpec,
        yearsOfExperience: editingDoctor.yearsOfExperience || 5,
        consultationFee: Number.isFinite(parsedFee) && parsedFee >= 0 ? parsedFee : 1500,
        bio: (editingDoctor.bio || '').trim(),
        licenseNumber: (editingDoctor.licenseNumber || '').trim(),
        videoIntroUrl: editingDoctor.photoUrl ?? '',
        status: editingDoctor.isActive !== false ? 'Verified' : 'Pending'
      };
      if (editingDoctor.id && editingDoctor.newPassword?.trim()) {
        payload.newPassword = editingDoctor.newPassword.trim();
      }

      if (editingDoctor.id) {
        await api.updateClinician(editingDoctor.id, payload);
        showToast('✓ Clinician profile updated.');
      } else {
        await api.createClinician(payload);
        showToast('✓ New clinician registered successfully with instant login access.');
      }
      setIsDoctorModalOpen(false);
      setSpecialtyActionMode('none');
      setEditingDoctor(null);
      const docs = await api.getAllCliniciansAdmin();
      setCliniciansList(docs);
      window.dispatchEvent(new CustomEvent('phonedetox_doctors_updated'));
    } catch (err: any) {
      setDoctorSaveError(err.message || 'Error saving clinician');
    } finally {
      setSavingDoctor(false);
    }
  };

  const handleToggleClinicianStatus = async (doc: any, currentlyEnabled: boolean) => {
    const docName = doc.name || doc.fullName || 'Clinician';
    try {
      const res = await api.toggleClinicianStatus(doc.id || doc.Id, !currentlyEnabled);
      showToast(`✓ ${docName} ${res.isEnabled ? 'enabled' : 'disabled'}.`);
      const docs = await api.getAllCliniciansAdmin();
      setCliniciansList(docs);
      window.dispatchEvent(new CustomEvent('phonedetox_doctors_updated'));
    } catch (err: any) {
      alert(err.message || 'Error updating clinician status');
    }
  };

  const handleDeleteDoctor = async (id: string, name: string) => {
    if (!window.confirm(`Permanently delete ${name} and remove their profile from the platform?`)) return;
    try {
      await api.deleteClinician(id);
      showToast(`✓ ${name} permanently deleted.`);
      const docs = await api.getAllCliniciansAdmin();
      setCliniciansList(docs);
      window.dispatchEvent(new CustomEvent('phonedetox_doctors_updated'));
    } catch (err: any) {
      alert(err.message || 'Error deleting clinician');
    }
  };

  // -------------------------------------------------------------
  // Patients & Guardians Management (See / Edit / Disable / Delete)
  // -------------------------------------------------------------
  const handleViewPatientDetail = async (pat: any) => {
    setViewingPatient(pat);
    setLoadingPatientDetail(true);
    try {
      const detail = await api.getPatientDetailAdmin(pat.id);
      setViewingPatient(detail);
    } catch {
      // keep summary info cleanly
    } finally {
      setLoadingPatientDetail(false);
    }
  };

  const handleTogglePatientStatus = async (pat: any) => {
    const nextEnable = !pat.isEnabled;
    try {
      await api.togglePatientStatus(pat.id, nextEnable);
      showToast(`✓ Patient "${pat.displayName}" ${nextEnable ? 'enabled' : 'disabled'}.`);
      const pats = await api.getAllPatientsAdmin();
      setPatientsList(pats);
    } catch (err: any) {
      alert(err.message || 'Error updating patient status');
    }
  };

  const handleSavePatient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPatient || savingPatient) return;
    setPatientSaveError(null);
    setSavingPatient(true);
    try {
      const fullDisplay = (editingPatient.displayName || `${editingPatient.firstName || ''} ${editingPatient.lastName || ''}`).trim();
      if (editingPatient.id) {
        const updPayload: any = {
          email: (editingPatient.email || '').trim(),
          firstName: (editingPatient.firstName || '').trim(),
          lastName: (editingPatient.lastName || '').trim(),
          displayName: fullDisplay,
          phoneNumber: (editingPatient.phoneNumber || '').trim(),
          cohort: editingPatient.cohort || 'Adult',
          genderIdentity: normalizeGenderOption(editingPatient.genderIdentity),
          dailyScreenQuotaMinutes: Number(editingPatient.dailyScreenQuotaMinutes) || 120,
          isAnonymous: Boolean(editingPatient.isAnonymous),
          status: editingPatient.isEnabled !== false ? 'Active' : 'Suspended'
        };
        if (editingPatient.newPassword?.trim()) {
          updPayload.newPassword = editingPatient.newPassword.trim();
        }
        await api.updatePatientAdmin(editingPatient.id, updPayload);
        updateConsultationsPatientInfo({
          email: editingPatient.email,
          userId: editingPatient.id,
          patientName: fullDisplay,
          patientPhone: editingPatient.phoneNumber
        });
        showToast(`✓ Patient "${fullDisplay}" updated.`);
      } else {
        await api.createPatientAdmin({
          firstName: (editingPatient.firstName || '').trim(),
          lastName: (editingPatient.lastName || '').trim(),
          displayName: fullDisplay,
          email: (editingPatient.email || '').trim(),
          password: editingPatient.password || 'Secret123!',
          phoneNumber: (editingPatient.phoneNumber || '').trim(),
          cohort: editingPatient.cohort || 'Adult',
          genderIdentity: normalizeGenderOption(editingPatient.genderIdentity),
          dailyScreenQuotaMinutes: Number(editingPatient.dailyScreenQuotaMinutes) || 120,
          isAnonymous: Boolean(editingPatient.isAnonymous)
        });
        showToast(`✓ Patient "${fullDisplay}" registered.`);
      }

      setIsPatientModalOpen(false);
      setEditingPatient(null);
      setPatientsLoadError(null);
      const [pats, ov] = await Promise.all([
        api.getAllPatientsAdmin().catch((loadErr) => {
          setPatientsLoadError(formatAdminApiError(loadErr, '/api/v1/admin/patients'));
          return [];
        }),
        api.getAdminOverview().catch(() => null)
      ]);
      setPatientsList(pats);
      if (ov) setOverview(ov);
    } catch (err: any) {
      const msg = err?.message || 'Error saving patient record';
      setPatientSaveError(
        msg.includes('404')
          ? 'Unable to save patient (HTTP 404): /api/v1/admin/patients endpoint was not found on the active API server. Please ensure the latest WebAPI backend is published and restarted.'
          : msg
      );
    } finally {
      setSavingPatient(false);
    }
  };

  const handleDeletePatient = async (pat: any) => {
    if (!window.confirm(`Permanently delete patient "${pat.displayName}" (${pat.email}) and all associated records?`)) return;
    try {
      await api.deletePatientAdmin(pat.id);
      removeConsultationsByPatient(pat.email, pat.id);
      showToast(`✓ Patient "${pat.displayName}" deleted.`);
      const [pats, ov] = await Promise.all([
        api.getAllPatientsAdmin().catch(() => []),
        api.getAdminOverview().catch(() => null)
      ]);
      setPatientsList(pats);
      if (ov) setOverview(ov);
    } catch (err: any) {
      alert(err.message || 'Error deleting patient');
    }
  };

  // -------------------------------------------------------------
  // Assessments / Screening Tests Management
  // -------------------------------------------------------------
  const handleSaveAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAssessment) return;
    try {
      if (editingAssessment.id) {
        await api.updateAssessment(editingAssessment.id, editingAssessment);
        showToast('✓ Screening test updated.');
      } else {
        await api.createAssessment(editingAssessment);
        showToast('✓ New diagnostic screening engine created.');
      }
      setIsAssessmentModalOpen(false);
      setEditingAssessment(null);
      const tests = await api.getAllAssessmentsAdmin();
      setAssessmentsList(tests);
    } catch (err: any) {
      alert(err.message || 'Error saving assessment');
    }
  };

  const handleDeleteAssessment = async (id: string, title: string) => {
    if (!window.confirm(`Are you sure you want to deactivate screening test "${title}"?`)) return;
    try {
      await api.deleteAssessment(id);
      showToast(`✓ Assessment "${title}" deactivated.`);
      const tests = await api.getAllAssessmentsAdmin();
      setAssessmentsList(tests);
    } catch (err: any) {
      alert(err.message || 'Error deleting assessment');
    }
  };

  // -------------------------------------------------------------
  // Therapy / Behavioral Workbooks Master CRUD
  // -------------------------------------------------------------
  const parsePrimaryExercise = (exercisesJson?: string): { title: string; prompt: string } => {
    try {
      const parsed = JSON.parse(exercisesJson || '[]');
      if (Array.isArray(parsed) && parsed.length > 0) {
        return {
          title: parsed[0]?.title || 'Guided Reflection Exercise',
          prompt: parsed[0]?.prompt || ''
        };
      }
    } catch {
      // ignore invalid JSON
    }
    return { title: 'Guided Reflection Exercise', prompt: '' };
  };

  const handleSaveTherapy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTherapy || savingTherapy) return;
    setTherapySaveError(null);
    setSavingTherapy(true);
    try {
      const exercisesPayload = editingTherapy.exercisePrompt?.trim()
        ? JSON.stringify([
            {
              id: `ex-${(editingTherapy.moduleCode || 'CBT').toLowerCase()}`,
              title: editingTherapy.exerciseTitle?.trim() || 'Guided Reflection Exercise',
              prompt: editingTherapy.exercisePrompt.trim()
            }
          ])
        : '[]';

      const payload = {
        moduleCode: (editingTherapy.moduleCode || '').trim().toUpperCase(),
        title: (editingTherapy.title || '').trim(),
        description: (editingTherapy.description || '').trim(),
        contentMarkdown: (editingTherapy.contentMarkdown || '').trim(),
        exercisesJson: exercisesPayload,
        order: Number(editingTherapy.order) || 1,
        isActive: editingTherapy.isActive !== false
      };

      if (editingTherapy.id) {
        await api.updateTherapyAdmin(editingTherapy.id, payload);
        showToast(`✓ Therapy "${payload.title}" updated.`);
      } else {
        await api.createTherapyAdmin(payload);
        showToast(`✓ Therapy "${payload.title}" added to Therapy Master.`);
      }

      setIsTherapyModalOpen(false);
      setEditingTherapy(null);
      setTherapiesLoadError(null);
      const thps = await api.getAllTherapiesAdmin();
      setTherapiesList(thps);
    } catch (err: any) {
      setTherapySaveError(err?.message || 'Unable to save therapy module');
    } finally {
      setSavingTherapy(false);
    }
  };

  const handleToggleTherapyStatus = async (therapy: any) => {
    const nextActive = !therapy.isActive;
    try {
      await api.updateTherapyAdmin(therapy.id, { isActive: nextActive });
      showToast(`✓ Therapy "${therapy.title}" ${nextActive ? 'activated' : 'archived'}.`);
      const thps = await api.getAllTherapiesAdmin();
      setTherapiesList(thps);
    } catch (err: any) {
      alert(err.message || 'Error updating therapy status');
    }
  };

  const handleDeleteTherapy = async (id: string, title: string) => {
    if (!window.confirm(`Archive and remove therapy module "${title}" from Therapy Master?`)) return;
    try {
      await api.deleteTherapyAdmin(id);
      showToast(`✓ Therapy "${title}" removed.`);
      const thps = await api.getAllTherapiesAdmin();
      setTherapiesList(thps);
    } catch (err: any) {
      alert(err.message || 'Error deleting therapy module');
    }
  };

  // -------------------------------------------------------------
  // Revenue Sharing Management Handlers
  // -------------------------------------------------------------
  const openAddRevenueRule = () => {
    setRevenueSaveError(null);
    setEditingRevenueRule({
      name: '',
      stakeholderType: 'DiagnosticCentre',
      partnerName: '',
      serviceScope: 'DiagnosticTest',
      allocationType: 'Percentage',
      shareValue: 10,
      isActive: true,
      notes: ''
    });
    setIsRevenueModalOpen(true);
  };

  const openEditRevenueRule = (rule: RevenueShareRule) => {
    setRevenueSaveError(null);
    setEditingRevenueRule({ ...rule });
    setIsRevenueModalOpen(true);
  };

  const handleSaveRevenueRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRevenueRule || savingRevenueRule) return;
    const cleanName = (editingRevenueRule.name || '').trim();
    const numericValue = Number(editingRevenueRule.shareValue ?? 0);
    if (!cleanName) {
      setRevenueSaveError('Please enter a revenue share rule name.');
      return;
    }
    if (Number.isNaN(numericValue) || numericValue < 0) {
      setRevenueSaveError('Share value must be 0 or greater.');
      return;
    }
    if (editingRevenueRule.allocationType === 'Percentage' && numericValue > 100) {
      setRevenueSaveError('Percentage share cannot exceed 100%.');
      return;
    }

    setRevenueSaveError(null);
    setSavingRevenueRule(true);
    try {
      const payload = {
        name: cleanName,
        stakeholderType: editingRevenueRule.stakeholderType || 'Doctor',
        partnerName: (editingRevenueRule.partnerName || cleanName).trim(),
        serviceScope: editingRevenueRule.serviceScope || 'Consultation',
        allocationType: editingRevenueRule.allocationType || 'Percentage',
        shareValue: numericValue,
        isActive: editingRevenueRule.isActive !== false,
        notes: (editingRevenueRule.notes || '').trim()
      };

      if (editingRevenueRule.id) {
        await api.updateRevenueShareAdmin(editingRevenueRule.id, payload);
        showToast(`✓ Revenue share rule "${payload.name}" updated.`);
      } else {
        await api.createRevenueShareAdmin(payload);
        showToast(`✓ Revenue share rule "${payload.name}" added.`);
      }

      setIsRevenueModalOpen(false);
      setEditingRevenueRule(null);
      const updatedList = await api.getAllRevenueSharesAdmin();
      if (Array.isArray(updatedList)) setRevenueRules(updatedList);
    } catch (err: any) {
      setRevenueSaveError(err?.message || 'Unable to save revenue share rule.');
    } finally {
      setSavingRevenueRule(false);
    }
  };

  const handleToggleRevenueRuleActive = async (rule: RevenueShareRule) => {
    try {
      const nextActive = !rule.isActive;
      await api.updateRevenueShareAdmin(rule.id, {
        name: rule.name,
        stakeholderType: rule.stakeholderType,
        partnerName: rule.partnerName,
        serviceScope: rule.serviceScope,
        allocationType: rule.allocationType,
        shareValue: rule.shareValue,
        isActive: nextActive,
        notes: rule.notes || ''
      });
      showToast(`✓ "${rule.name}" ${nextActive ? 'enabled' : 'disabled'}.`);
      const updatedList = await api.getAllRevenueSharesAdmin();
      if (Array.isArray(updatedList)) setRevenueRules(updatedList);
    } catch (err: any) {
      alert(err?.message || 'Error updating revenue rule status.');
    }
  };

  const handleDeleteRevenueRule = async (rule: RevenueShareRule) => {
    if (!window.confirm(`Delete revenue sharing rule "${rule.name}" (${rule.partnerName})? This will immediately recalculate ledger distributions.`)) return;
    try {
      await api.deleteRevenueShareAdmin(rule.id);
      showToast(`✓ Deleted revenue rule "${rule.name}".`);
      const updatedList = await api.getAllRevenueSharesAdmin();
      if (Array.isArray(updatedList)) setRevenueRules(updatedList);
    } catch (err: any) {
      alert(err?.message || 'Error deleting revenue share rule.');
    }
  };

  // -------------------------------------------------------------
  // Govt & NGO Care Schemes + Patient Approval Handlers
  // -------------------------------------------------------------
  const openAddScheme = () => {
    setSchemeSaveError(null);
    setEditingScheme({
      schemeCode: '',
      name: '',
      category: 'GovtScheme',
      sponsorOrganization: '',
      patientSubsidyPercent: 100,
      sponsorPaymentPercent: 100,
      maxCoverageCapInr: 0,
      doctorSharePercent: 60,
      hospitalSharePercent: 20,
      diagnosticCentreSharePercent: 10,
      platformFeePercent: 10,
      appliesToConsultations: true,
      appliesToDiagnosticTests: true,
      appliesToTherapies: true,
      isActive: true,
      notes: ''
    });
    setIsSchemeModalOpen(true);
  };

  const openEditScheme = (scheme: SponsorScheme) => {
    setSchemeSaveError(null);
    setEditingScheme({ ...scheme });
    setIsSchemeModalOpen(true);
  };

  const handleSaveScheme = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingScheme || savingScheme) return;
    const cleanCode = (editingScheme.schemeCode || '').trim().toUpperCase();
    const cleanName = (editingScheme.name || '').trim();
    if (!cleanCode || !cleanName) {
      setSchemeSaveError('Scheme Code and Scheme Name are required.');
      return;
    }

    setSchemeSaveError(null);
    setSavingScheme(true);
    try {
      const payload = {
        schemeCode: cleanCode,
        name: cleanName,
        category: editingScheme.category || 'GovtScheme',
        sponsorOrganization: (editingScheme.sponsorOrganization || cleanName).trim(),
        patientSubsidyPercent: Number(editingScheme.patientSubsidyPercent ?? 100),
        sponsorPaymentPercent: Number(editingScheme.sponsorPaymentPercent ?? 100),
        maxCoverageCapInr: Number(editingScheme.maxCoverageCapInr ?? 0),
        doctorSharePercent: Number(editingScheme.doctorSharePercent ?? 60),
        hospitalSharePercent: Number(editingScheme.hospitalSharePercent ?? 20),
        diagnosticCentreSharePercent: Number(editingScheme.diagnosticCentreSharePercent ?? 10),
        platformFeePercent: Number(editingScheme.platformFeePercent ?? 10),
        appliesToConsultations: editingScheme.appliesToConsultations !== false,
        appliesToDiagnosticTests: editingScheme.appliesToDiagnosticTests !== false,
        appliesToTherapies: editingScheme.appliesToTherapies !== false,
        isActive: editingScheme.isActive !== false,
        notes: (editingScheme.notes || '').trim()
      };

      if (editingScheme.id) {
        await api.updateSchemeAdmin(editingScheme.id, payload);
        showToast(`✓ Scheme "${payload.name}" updated.`);
      } else {
        await api.createSchemeAdmin(payload);
        showToast(`✓ Scheme "${payload.name}" created.`);
      }

      setIsSchemeModalOpen(false);
      setEditingScheme(null);
      const [sc, ap] = await Promise.all([
        api.getAllSchemesAdmin(),
        api.getAllSchemeApprovalsAdmin()
      ]);
      if (Array.isArray(sc)) setSchemesList(sc);
      if (Array.isArray(ap)) setSchemeApprovalsList(ap);
    } catch (err: any) {
      setSchemeSaveError(err?.message || 'Unable to save scheme.');
    } finally {
      setSavingScheme(false);
    }
  };

  const handleToggleSchemeActive = async (scheme: SponsorScheme) => {
    try {
      const nextActive = !scheme.isActive;
      await api.updateSchemeAdmin(scheme.id, {
        ...scheme,
        isActive: nextActive
      });
      showToast(`✓ Scheme "${scheme.schemeCode}" ${nextActive ? 'activated' : 'paused'}.`);
      const sc = await api.getAllSchemesAdmin();
      if (Array.isArray(sc)) setSchemesList(sc);
    } catch (err: any) {
      alert(err?.message || 'Error updating scheme status.');
    }
  };

  const handleDeleteScheme = async (scheme: SponsorScheme) => {
    if (!window.confirm(`Delete care scheme "${scheme.name}" (${scheme.schemeCode}) and its patient enrollments?`)) return;
    try {
      await api.deleteSchemeAdmin(scheme.id);
      showToast(`✓ Deleted scheme "${scheme.schemeCode}".`);
      const [sc, ap] = await Promise.all([
        api.getAllSchemesAdmin(),
        api.getAllSchemeApprovalsAdmin()
      ]);
      if (Array.isArray(sc)) setSchemesList(sc);
      if (Array.isArray(ap)) setSchemeApprovalsList(ap);
    } catch (err: any) {
      alert(err?.message || 'Error deleting scheme.');
    }
  };

  const openApprovePatientForScheme = (prefillPatient?: any, prefillSchemeId?: string) => {
    setApprovalSaveError(null);
    const defaultSchemeId = prefillSchemeId || schemesList.find(s => s.isActive)?.id || schemesList[0]?.id || '';
    setEditingApproval({
      patientUserId: prefillPatient?.id,
      patientEmail: prefillPatient?.email || '',
      patientName: prefillPatient?.displayName || '',
      schemeId: defaultSchemeId,
      beneficiaryIdNumber: '',
      approvalStatus: 'Approved',
      notes: ''
    });
    setIsApprovalModalOpen(true);
  };

  const handleSavePatientApproval = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingApproval || savingApproval) return;
    const email = (editingApproval.patientEmail || '').trim().toLowerCase();
    if (!email || !editingApproval.schemeId) {
      setApprovalSaveError('Please select or enter Patient Email and Care Scheme.');
      return;
    }

    setApprovalSaveError(null);
    setSavingApproval(true);
    try {
      await api.upsertPatientSchemeApprovalAdmin({
        patientUserId: editingApproval.patientUserId || undefined,
        patientEmail: email,
        patientName: (editingApproval.patientName || email).trim(),
        schemeId: editingApproval.schemeId,
        beneficiaryIdNumber: (editingApproval.beneficiaryIdNumber || '').trim(),
        approvalStatus: editingApproval.approvalStatus || 'Approved',
        notes: (editingApproval.notes || '').trim()
      });
      showToast(`✓ Scheme enrollment saved for ${editingApproval.patientName || email}.`);
      setIsApprovalModalOpen(false);
      setEditingApproval(null);
      const [sc, ap] = await Promise.all([
        api.getAllSchemesAdmin(),
        api.getAllSchemeApprovalsAdmin()
      ]);
      if (Array.isArray(sc)) setSchemesList(sc);
      if (Array.isArray(ap)) setSchemeApprovalsList(ap);
    } catch (err: any) {
      setApprovalSaveError(err?.message || 'Unable to save patient scheme enrollment.');
    } finally {
      setSavingApproval(false);
    }
  };

  const handleToggleApprovalStatus = async (approval: PatientSchemeApproval) => {
    const nextStatus = approval.approvalStatus === 'Approved' ? 'Revoked' : 'Approved';
    try {
      await api.updatePatientSchemeApprovalAdmin(approval.id, { approvalStatus: nextStatus });
      showToast(`✓ ${approval.patientName} scheme status set to ${nextStatus}.`);
      const [sc, ap] = await Promise.all([
        api.getAllSchemesAdmin(),
        api.getAllSchemeApprovalsAdmin()
      ]);
      if (Array.isArray(sc)) setSchemesList(sc);
      if (Array.isArray(ap)) setSchemeApprovalsList(ap);
    } catch (err: any) {
      alert(err?.message || 'Error updating approval status.');
    }
  };

  const handleDeleteApproval = async (approval: PatientSchemeApproval) => {
    if (!window.confirm(`Remove scheme approval for "${approval.patientName}" (${approval.schemeCode})?`)) return;
    try {
      await api.deletePatientSchemeApprovalAdmin(approval.id);
      showToast(`✓ Removed scheme approval for ${approval.patientName}.`);
      const [sc, ap] = await Promise.all([
        api.getAllSchemesAdmin(),
        api.getAllSchemeApprovalsAdmin()
      ]);
      if (Array.isArray(sc)) setSchemesList(sc);
      if (Array.isArray(ap)) setSchemeApprovalsList(ap);
    } catch (err: any) {
      alert(err?.message || 'Error removing approval.');
    }
  };

  // -------------------------------------------------------------
  // Clinical Laboratory / Medical Tests Master CRUD Handlers
  // -------------------------------------------------------------
  const openAddLabTest = () => {
    setLabTestSaveError(null);
    setEditingLabTest({
      testCode: '',
      name: '',
      department: 'Biochemistry',
      sampleType: 'Serum',
      turnaroundTime: 'Same Day (6 Hours)',
      description: '',
      priceInr: 500,
      doctorSharePercent: 15,
      clinicLabSharePercent: 55,
      hospitalSharePercent: 20,
      platformFeePercent: 10,
      isActive: true,
      parameters: [
        {
          id: `param-${Date.now()}`,
          parameterCode: 'ANALYTE_1',
          parameterName: '',
          resultType: 'NumericRange',
          unit: 'mg/dL',
          normalMin: 0,
          normalMax: 100,
          expectedNegativeValue: 'Negative',
          criticalLow: null,
          criticalHigh: null,
          displayNote: ''
        }
      ]
    });
    setIsLabTestModalOpen(true);
  };

  const openEditLabTest = (test: MedicalLabTest) => {
    setLabTestSaveError(null);
    setEditingLabTest({
      ...test,
      parameters: (test.parameters || []).map((p) => ({ ...p }))
    });
    setIsLabTestModalOpen(true);
  };

  const addLabParameterRow = () => {
    if (!editingLabTest) return;
    const nextIdx = (editingLabTest.parameters?.length || 0) + 1;
    setEditingLabTest({
      ...editingLabTest,
      parameters: [
        ...(editingLabTest.parameters || []),
        {
          id: `param-${Date.now()}-${nextIdx}`,
          parameterCode: `PRM_${nextIdx}`,
          parameterName: '',
          resultType: 'NumericRange',
          unit: '',
          normalMin: 0,
          normalMax: 100,
          expectedNegativeValue: 'Negative',
          criticalLow: null,
          criticalHigh: null,
          displayNote: ''
        }
      ]
    });
  };

  const updateLabParameterRow = (idx: number, patch: Partial<MedicalLabParameter>) => {
    if (!editingLabTest) return;
    const next = [...(editingLabTest.parameters || [])];
    next[idx] = { ...next[idx], ...patch };
    setEditingLabTest({ ...editingLabTest, parameters: next });
  };

  const removeLabParameterRow = (idx: number) => {
    if (!editingLabTest) return;
    const next = (editingLabTest.parameters || []).filter((_, i) => i !== idx);
    setEditingLabTest({ ...editingLabTest, parameters: next });
  };

  const handleSaveLabTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLabTest || savingLabTest) return;
    const cleanCode = (editingLabTest.testCode || '').trim().toUpperCase();
    const cleanName = (editingLabTest.name || '').trim();
    const params = (editingLabTest.parameters || []).filter((p) => (p.parameterName || '').trim().length > 0);
    if (!cleanCode || !cleanName) {
      setLabTestSaveError('Test Code and Test Name are required.');
      return;
    }
    if (params.length === 0) {
      setLabTestSaveError('Please define at least one test parameter / reference range.');
      return;
    }

    setLabTestSaveError(null);
    setSavingLabTest(true);
    try {
      const payload = {
        testCode: cleanCode,
        name: cleanName,
        department: editingLabTest.department || 'Biochemistry',
        sampleType: editingLabTest.sampleType || 'Serum',
        turnaroundTime: editingLabTest.turnaroundTime || 'Same Day (6 Hours)',
        description: (editingLabTest.description || '').trim(),
        priceInr: Number(editingLabTest.priceInr ?? 0),
        doctorSharePercent: Number(editingLabTest.doctorSharePercent ?? 15),
        clinicLabSharePercent: Number(editingLabTest.clinicLabSharePercent ?? 55),
        hospitalSharePercent: Number(editingLabTest.hospitalSharePercent ?? 20),
        platformFeePercent: Number(editingLabTest.platformFeePercent ?? 10),
        isActive: editingLabTest.isActive !== false,
        parameters: params.map((p) => ({
          id: p.id && /^[0-9a-f-]{36}$/i.test(p.id) ? p.id : undefined,
          parameterCode: (p.parameterCode || 'PRM').trim().toUpperCase(),
          parameterName: p.parameterName.trim(),
          resultType: p.resultType || 'NumericRange',
          unit: (p.unit || '').trim(),
          normalMin: p.resultType === 'NumericRange' ? (p.normalMin ?? null) : null,
          normalMax: p.resultType === 'NumericRange' ? (p.normalMax ?? null) : null,
          expectedNegativeValue: p.resultType === 'Qualitative' ? (p.expectedNegativeValue || 'Negative') : 'Negative',
          criticalLow: p.resultType === 'NumericRange' ? (p.criticalLow ?? null) : null,
          criticalHigh: p.resultType === 'NumericRange' ? (p.criticalHigh ?? null) : null,
          displayNote: (p.displayNote || '').trim()
        }))
      };

      if (editingLabTest.id) {
        await api.updateLabTestAdmin(editingLabTest.id, payload);
        showToast(`✓ Medical lab test "${payload.name}" updated.`);
      } else {
        await api.createLabTestAdmin(payload);
        showToast(`✓ Medical lab test "${payload.name}" created.`);
      }

      setIsLabTestModalOpen(false);
      setEditingLabTest(null);
      const updated = await api.getAllLabTestsAdmin();
      if (Array.isArray(updated)) setLabTestsList(updated);
    } catch (err: any) {
      setLabTestSaveError(err?.message || 'Unable to save medical lab test.');
    } finally {
      setSavingLabTest(false);
    }
  };

  const handleToggleLabTestActive = async (test: MedicalLabTest) => {
    try {
      const nextActive = !test.isActive;
      await api.updateLabTestAdmin(test.id, { ...test, isActive: nextActive });
      showToast(`✓ "${test.name}" ${nextActive ? 'activated' : 'paused'}.`);
      const updated = await api.getAllLabTestsAdmin();
      if (Array.isArray(updated)) setLabTestsList(updated);
    } catch (err: any) {
      alert(err?.message || 'Error toggling lab test status.');
    }
  };

  const handleDeleteLabTest = async (test: MedicalLabTest) => {
    if (!window.confirm(`Delete medical lab test "${test.name}" (${test.testCode})?`)) return;
    try {
      await api.deleteLabTestAdmin(test.id);
      showToast(`✓ Deleted "${test.name}".`);
      const updated = await api.getAllLabTestsAdmin();
      if (Array.isArray(updated)) setLabTestsList(updated);
    } catch (err: any) {
      alert(err?.message || 'Error deleting lab test.');
    }
  };

  // Clinical Lab Login Accounts CRUD Handlers
  const openAddLabUser = () => {
    setLabUserSaveError(null);
    setEditingLabUser({
      displayName: '',
      email: '',
      password: 'Secret123!',
      phoneNumber: '',
      isEnabled: true
    });
    setIsLabUserModalOpen(true);
  };

  const openEditLabUser = (u: any) => {
    setLabUserSaveError(null);
    setEditingLabUser({ ...u, newPassword: '' });
    setIsLabUserModalOpen(true);
  };

  const handleSaveLabUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLabUser || savingLabUser) return;
    if (!editingLabUser.displayName?.trim() || !editingLabUser.email?.trim()) {
      setLabUserSaveError('Lab Display Name and Login Email are required.');
      return;
    }

    setLabUserSaveError(null);
    setSavingLabUser(true);
    try {
      if (editingLabUser.id) {
        await api.updateLabUserAdmin(editingLabUser.id, {
          displayName: editingLabUser.displayName.trim(),
          email: editingLabUser.email.trim(),
          phoneNumber: (editingLabUser.phoneNumber || '').trim(),
          newPassword: editingLabUser.newPassword?.trim() || undefined,
          status: editingLabUser.isEnabled !== false ? 'Active' : 'Suspended'
        });
        showToast(`✓ Updated Clinical Lab login "${editingLabUser.email}".`);
      } else {
        await api.createLabUserAdmin({
          displayName: editingLabUser.displayName.trim(),
          email: editingLabUser.email.trim(),
          password: editingLabUser.password || 'Secret123!',
          phoneNumber: (editingLabUser.phoneNumber || '').trim()
        });
        showToast(`✓ Created Clinical Lab login "${editingLabUser.email}".`);
      }

      setIsLabUserModalOpen(false);
      setEditingLabUser(null);
      const updated = await api.getAllLabUsersAdmin();
      if (Array.isArray(updated)) setLabUsersList(updated);
    } catch (err: any) {
      setLabUserSaveError(err?.message || 'Unable to save Clinical Lab user.');
    } finally {
      setSavingLabUser(false);
    }
  };

  const handleToggleLabUserActive = async (u: any) => {
    try {
      const nextStatus = u.isEnabled ? 'Suspended' : 'Active';
      await api.updateLabUserAdmin(u.id, { status: nextStatus });
      showToast(`✓ Clinical Lab login "${u.email}" ${nextStatus === 'Active' ? 'enabled' : 'disabled'}.`);
      const updated = await api.getAllLabUsersAdmin();
      if (Array.isArray(updated)) setLabUsersList(updated);
    } catch (err: any) {
      alert(err?.message || 'Error updating Clinical Lab status.');
    }
  };

  const handleDeleteLabUser = async (u: any) => {
    if (!window.confirm(`Remove Clinical Lab login account "${u.email}"?`)) return;
    try {
      await api.deleteLabUserAdmin(u.id);
      showToast(`✓ Removed "${u.email}".`);
      const updated = await api.getAllLabUsersAdmin();
      if (Array.isArray(updated)) setLabUsersList(updated);
    } catch (err: any) {
      alert(err?.message || 'Error deleting Clinical Lab user.');
    }
  };

  // -------------------------------------------------------------
  // Email Config & Registration Approval Queue
  // -------------------------------------------------------------
  const handleSaveEmailConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingEmailConfig) return;
    setSavingEmailConfig(true);
    setEmailTestStatus(null);
    try {
      const otpEnabled = emailConfig.requireEmailOtp !== false;
      const saved = await api.updateEmailSettingsAdmin({
        fromEmail: emailConfig.fromEmail,
        fromName: emailConfig.fromName,
        smtpHost: emailConfig.smtpHost,
        smtpPort: Number(emailConfig.smtpPort) || 587,
        enableSsl: Boolean(emailConfig.enableSsl),
        smtpUsername: emailConfig.smtpUsername,
        smtpPassword: emailConfig.smtpPassword?.trim() ? emailConfig.smtpPassword.trim() : undefined,
        requireEmailOtp: otpEnabled,
        requireAdminApproval: otpEnabled ? Boolean(emailConfig.requireAdminApproval) : false,
        adminNotificationEmail: emailConfig.adminNotificationEmail
      });
      setEmailConfig((prev: any) => ({ ...prev, ...saved, smtpPassword: '' }));
      const [pend, pats, ov] = await Promise.all([
        api.getPendingRegistrationsAdmin().catch(() => []),
        api.getAllPatientsAdmin().catch(() => []),
        api.getAdminOverview().catch(() => null)
      ]);
      setPendingRegistrations(pend);
      setPatientsList(pats);
      if (ov) setOverview(ov);
      showToast(
        otpEnabled
          ? `✓ Email & OTP Policy saved (OTP ON, Sender: ${saved.fromEmail}).`
          : `✓ OTP Verification turned OFF — newly registered users are approved automatically.`
      );
    } catch (err: any) {
      setEmailTestStatus({ ok: false, msg: err?.message || 'Failed to save email settings.' });
    } finally {
      setSavingEmailConfig(false);
    }
  };

  const handleToggleOtpPolicy = async (enableOtp: boolean) => {
    if (savingEmailConfig) return;
    setSavingEmailConfig(true);
    setEmailTestStatus(null);
    try {
      const saved = await api.updateEmailSettingsAdmin({
        requireEmailOtp: enableOtp,
        ...(enableOtp ? {} : { requireAdminApproval: false })
      });
      setEmailConfig((prev: any) => ({ ...prev, ...saved, smtpPassword: '' }));
      const [pend, pats, ov] = await Promise.all([
        api.getPendingRegistrationsAdmin().catch(() => []),
        api.getAllPatientsAdmin().catch(() => []),
        api.getAdminOverview().catch(() => null)
      ]);
      setPendingRegistrations(pend);
      setPatientsList(pats);
      if (ov) setOverview(ov);
      showToast(
        enableOtp
          ? '✓ Email OTP verification ENABLED for new registrations.'
          : '✓ Email OTP verification DISABLED — all new registrations are approved automatically.'
      );
    } catch (err: any) {
      alert(err?.message || 'Unable to update OTP verification setting.');
    } finally {
      setSavingEmailConfig(false);
    }
  };

  const handleApproveAllRegistrations = async () => {
    if (pendingRegistrations.length === 0) return;
    try {
      const res = await api.approveAllPendingRegistrationsAdmin();
      showToast(`✓ Approved ${res?.approvedCount ?? pendingRegistrations.length} pending registration(s).`);
      const [pend, pats, ov] = await Promise.all([
        api.getPendingRegistrationsAdmin().catch(() => []),
        api.getAllPatientsAdmin().catch(() => []),
        api.getAdminOverview().catch(() => null)
      ]);
      setPendingRegistrations(pend);
      setPatientsList(pats);
      if (ov) setOverview(ov);
    } catch (err: any) {
      alert(err?.message || 'Error approving pending registrations.');
    }
  };

  const handleSendTestEmail = async () => {
    if (!testEmailTarget.trim() || sendingTestEmail) return;
    setSendingTestEmail(true);
    setEmailTestStatus(null);
    try {
      const res = await api.testEmailSettingsAdmin(testEmailTarget.trim(), {
        fromEmail: emailConfig.fromEmail,
        fromName: emailConfig.fromName,
        smtpHost: emailConfig.smtpHost,
        smtpPort: Number(emailConfig.smtpPort) || 587,
        enableSsl: Boolean(emailConfig.enableSsl),
        smtpUsername: emailConfig.smtpUsername,
        smtpPassword: emailConfig.smtpPassword?.trim() ? emailConfig.smtpPassword.trim() : undefined
      });
      setEmailTestStatus({ ok: true, msg: res.message || `Test OTP email sent to ${testEmailTarget.trim()}!` });
    } catch (err: any) {
      setEmailTestStatus({ ok: false, msg: err?.message || 'Test email delivery failed.' });
    } finally {
      setSendingTestEmail(false);
    }
  };

  const handleApproveRegistration = async (reg: any) => {
    try {
      await api.approveRegistrationAdmin(reg.id);
      showToast(`✓ Approved & activated ${reg.displayName} (${reg.email}).`);
      const [pend, pats, ov] = await Promise.all([
        api.getPendingRegistrationsAdmin().catch(() => []),
        api.getAllPatientsAdmin().catch(() => []),
        api.getAdminOverview().catch(() => null)
      ]);
      setPendingRegistrations(pend);
      setPatientsList(pats);
      if (ov) setOverview(ov);
    } catch (err: any) {
      alert(err?.message || 'Error approving registration');
    }
  };

  const handleRejectRegistration = async (reg: any) => {
    const reason = window.prompt(`Optional reason for rejecting ${reg.displayName} (${reg.email}):`, '');
    if (reason === null) return;
    try {
      await api.rejectRegistrationAdmin(reg.id, reason);
      showToast(`✓ Rejected registration for ${reg.email}.`);
      const [pend, pats] = await Promise.all([
        api.getPendingRegistrationsAdmin().catch(() => []),
        api.getAllPatientsAdmin().catch(() => [])
      ]);
      setPendingRegistrations(pend);
      setPatientsList(pats);
    } catch (err: any) {
      alert(err?.message || 'Error rejecting registration');
    }
  };

  // -------------------------------------------------------------
  // Assessment Question Items & Rating Scales Management
  // -------------------------------------------------------------
  const handleOpenQuestionsManager = async (assessment: any) => {
    setSelectedAssessmentForQuestions(assessment);
    setIsQuestionsModalOpen(true);
    setLoadingQuestions(true);
    try {
      const res = await api.getAssessmentQuestions(assessment.id);
      setAssessmentQuestions(res.questions || []);
    } catch (err: any) {
      alert(err.message || 'Error loading questions');
    } finally {
      setLoadingQuestions(false);
    }
  };

  const handleSaveQuestionItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssessmentForQuestions || !editingQuestionItem) return;
    try {
      if (editingQuestionItem.id) {
        await api.updateAssessmentQuestion(selectedAssessmentForQuestions.id, editingQuestionItem.id, editingQuestionItem);
        showToast('✓ Question item updated successfully.');
      } else {
        await api.addAssessmentQuestion(selectedAssessmentForQuestions.id, editingQuestionItem);
        showToast('✓ New question item added to assessment battery.');
      }
      setIsQuestionItemModalOpen(false);
      setEditingQuestionItem(null);
      const res = await api.getAssessmentQuestions(selectedAssessmentForQuestions.id);
      setAssessmentQuestions(res.questions || []);
      const tests = await api.getAllAssessmentsAdmin();
      setAssessmentsList(tests);
    } catch (err: any) {
      alert(err.message || 'Error saving question');
    }
  };

  const handleDeleteQuestionItem = async (questionId: string, qCode: string) => {
    if (!window.confirm(`Are you sure you want to delete question item ${qCode}?`)) return;
    try {
      await api.deleteAssessmentQuestion(selectedAssessmentForQuestions.id, questionId);
      showToast(`✓ Question ${qCode} deleted.`);
      const res = await api.getAssessmentQuestions(selectedAssessmentForQuestions.id);
      setAssessmentQuestions(res.questions || []);
      const tests = await api.getAllAssessmentsAdmin();
      setAssessmentsList(tests);
    } catch (err: any) {
      alert(err.message || 'Error deleting question');
    }
  };

  // -------------------------------------------------------------
  // Hero Slide Management
  // -------------------------------------------------------------
  const handleSaveSlide = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSlide) return;

    let updatedList = [...(cmsContent.heroSlides || [])];
    if (editingSlide._isNew) {
      const newSlide = {
        ...editingSlide,
        id: Date.now(),
        trustPoints: editingSlide.trustPoints || [
          { icon: 'ShieldCheck', text: 'HIPAA & DPDP Compliant' },
          { icon: 'CheckCircle2', text: '100% Confidential Care' },
          { icon: 'Activity', text: 'Clinical Safety Protocols' }
        ]
      };
      delete newSlide._isNew;
      updatedList.push(newSlide);
    } else {
      updatedList = updatedList.map(s => (s.id === editingSlide.id ? editingSlide : s));
    }

    const updated = { ...cmsContent, heroSlides: updatedList };
    setCmsContent(updated);
    setIsSlideModalOpen(false);
    setEditingSlide(null);
    handleSaveCms(updated);
  };

  const handleDeleteSlide = (slideId: number) => {
    if (!window.confirm('Delete this hero slide?')) return;
    const updatedList = (cmsContent.heroSlides || []).filter((s: any) => s.id !== slideId);
    const updated = { ...cmsContent, heroSlides: updatedList };
    setCmsContent(updated);
    handleSaveCms(updated);
  };

  const handleMoveSlide = (index: number, direction: 'up' | 'down') => {
    const list = [...(cmsContent.heroSlides || [])];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    const temp = list[index];
    list[index] = list[targetIdx];
    list[targetIdx] = temp;
    const updated = { ...cmsContent, heroSlides: list };
    setCmsContent(updated);
    handleSaveCms(updated);
  };

  // -------------------------------------------------------------
  // Specialized Clinics Management
  // -------------------------------------------------------------
  const handleSaveClinic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingClinic) return;
    let list = [...(cmsContent.specializedClinics || [])];
    if (editingClinic._isNew) {
      const item = { ...editingClinic, id: Date.now() };
      delete item._isNew;
      list.push(item);
    } else {
      list = list.map(c => (c.id === editingClinic.id ? editingClinic : c));
    }
    const updated = { ...cmsContent, specializedClinics: list };
    setCmsContent(updated);
    setIsClinicModalOpen(false);
    setEditingClinic(null);
    handleSaveCms(updated);
  };

  const handleDeleteClinic = (id: number) => {
    if (!window.confirm('Remove this specialized clinic card?')) return;
    const list = (cmsContent.specializedClinics || []).filter((c: any) => c.id !== id);
    const updated = { ...cmsContent, specializedClinics: list };
    setCmsContent(updated);
    handleSaveCms(updated);
  };

  // -------------------------------------------------------------
  // Blog / Research Article Management
  // -------------------------------------------------------------
  const handleSaveBlog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBlog) return;
    let list = [...(cmsContent.blogArticles || [])];
    if (editingBlog._isNew) {
      const item = { ...editingBlog, id: Date.now() };
      delete item._isNew;
      list.push(item);
    } else {
      list = list.map(b => (b.id === editingBlog.id ? editingBlog : b));
    }
    const updated = { ...cmsContent, blogArticles: list };
    setCmsContent(updated);
    setIsBlogModalOpen(false);
    setEditingBlog(null);
    handleSaveCms(updated);
  };

  const handleDeleteBlog = (id: number) => {
    if (!window.confirm('Remove this research article?')) return;
    const list = (cmsContent.blogArticles || []).filter((b: any) => b.id !== id);
    const updated = { ...cmsContent, blogArticles: list };
    setCmsContent(updated);
    handleSaveCms(updated);
  };

  // -------------------------------------------------------------
  // Governance Handlers
  // -------------------------------------------------------------
  const handleResolveEscalation = async (id: string) => {
    const notes = resolutionNotes[id] || 'Contacted patient via tele-triage. Safe connection established with support team.';
    try {
      await api.resolveEscalation(id, notes);
      showToast('✓ Clinical escalation marked resolved and documented.');
      loadAllAdminData();
    } catch (err: any) {
      alert(err.message || 'Error resolving escalation');
    }
  };

  const handleVerifyClinician = async (id: string, approve: boolean) => {
    try {
      await api.verifyClinician(id, approve);
      showToast(`✓ Clinician ${approve ? 'verified' : 'rejected'}.`);
      loadAllAdminData();
    } catch (err: any) {
      alert(err.message || 'Error updating clinician status');
    }
  };

  if (loading) {
    return (
      <div className="flex h-72 items-center justify-center text-slate-500 font-semibold text-sm">
        <RefreshCw className="h-6 w-6 animate-spin text-[#186AAB] mr-3" />
        Loading Admin CMS & Master Data Governance Suite...
      </div>
    );
  }

  return (
    <div className="w-full font-['Poppins',sans-serif]">
      {/* Toast Banner */}
      {saveMessage && (
        <div className="fixed top-20 right-6 z-50 bg-[#186AAB] text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 border border-white/20 animate-bounce">
          <CheckCircle2 className="h-5 w-5 text-white" />
          <span className="text-xs sm:text-sm font-bold text-white">{saveMessage}</span>
        </div>
      )}

      {/* 100% Full-Width Healthcare Banner with Relative Image */}
      <div className="relative w-full bg-[#09234B] text-white overflow-hidden py-10 lg:py-14 border-b border-slate-200">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-55"
          style={{ backgroundImage: `url('/images/hero/hero-doctor-consultation.jpg')`, backgroundPosition: 'center 35%' }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#09234B]/92 via-[#09234B]/70 to-[#09234B]/20" />
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 text-white">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-white/20 px-3 py-0.5 text-xs font-bold text-[#E5B54A] uppercase tracking-wider backdrop-blur-sm">
                Super Admin &amp; Governance Center
              </span>
              <span className="rounded-full bg-[#1672B9]/40 text-cyan-200 border border-cyan-400/40 px-2.5 py-0.5 text-[11px] font-bold">
                Live Production Sync
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight font-['Raleway',sans-serif] text-white">
              Website CMS &amp; Clinical Governance Portal
            </h1>
            <p className="text-xs sm:text-sm text-white/90 max-w-2xl leading-relaxed">
              Real-time oversight for clinical risk safety escalations, patient psychometric screening details, and master data management.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3 shrink-0">
            <button
              onClick={() => handleSaveCms()}
              disabled={savingCms}
              className="flex items-center gap-2 bg-[#1672B9] hover:bg-[#125ea0] active:scale-95 text-white px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm shadow-md transition disabled:opacity-50 cursor-pointer"
            >
              <Save className="h-4 w-4 text-white" />
              {savingCms ? 'Publishing...' : 'Publish CMS Changes'}
            </button>
            <button
              onClick={handleResetCms}
              disabled={savingCms}
              className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-3.5 py-2.5 rounded-xl font-semibold text-xs sm:text-sm transition backdrop-blur-xs cursor-pointer"
              title="Restore official clinical defaults"
            >
              <RotateCcw className="h-4 w-4 text-white" />
              Reset Defaults
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto border-b border-slate-200 pb-2 text-xs sm:text-sm font-semibold">
        {[
          { key: 'overview', label: 'Governance & Escalations', icon: ShieldAlert, badge: escalations.filter(e => e.status === 'PendingReview').length },
          { key: 'header', label: 'Header & Top Bar CMS', icon: Settings2 },
          { key: 'hero', label: 'Hero Sliders CMS', icon: Sliders, count: cmsContent.heroSlides?.length },
          { key: 'sections', label: 'Page Sections & Clinics', icon: Layers },
          { key: 'blog', label: 'Articles & Protocols CMS', icon: BookOpen, count: cmsContent.blogArticles?.length },
          { key: 'doctors', label: 'Doctors & Clinicians', icon: Stethoscope, count: cliniciansList.length },
          { key: 'patients', label: 'Patients & Guardians', icon: Users, count: patientsList.length },
          { key: 'screeners', label: 'Screening Tests Engine', icon: Activity, count: assessmentsList.length },
          { key: 'therapies', label: 'Therapy Master', icon: Brain, count: therapiesList.length },
          { key: 'lab-tests', label: 'Medical Lab Tests', icon: FlaskConical, count: labTestsList.length },
          { key: 'email-approvals', label: 'Approvals & Email Config', icon: Mail, badge: pendingRegistrations.length },
          { key: 'revenue', label: 'Revenue Sharing & Schemes', icon: CreditCard, count: revenueRules.length + schemesList.length },
          { key: 'visibility', label: 'Feature & Payment Visibility Controls', icon: Eye },
          { key: 'audit', label: 'System Audit Logs', icon: FileText }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl whitespace-nowrap transition-all duration-200 ${
                isActive
                  ? 'bg-[#186AAB] text-white shadow-md'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className={`h-4 w-4 ${isActive ? 'text-white' : 'text-[#186AAB]'}`} />
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700 border border-slate-200'
                }`}>
                  {tab.count}
                </span>
              )}
              {tab.badge && tab.badge > 0 ? (
                <span className="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-rose-500 text-white animate-pulse">
                  {tab.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {/* ============================================================== */}
      {/* TAB 1: OVERVIEW & RISK ESCALATIONS (Original core features) */}
      {/* ============================================================== */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-white p-5 border border-slate-200 shadow-xs">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Registered Patients</span>
              <div className="text-3xl font-black text-slate-900 mt-1">{overview?.totalUsers || 6}</div>
              <span className="text-[11px] font-semibold text-emerald-600">✓ Adults, Minors & Clinicians</span>
            </div>

            <div className="rounded-2xl bg-white p-5 border border-slate-200 shadow-xs">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Tests Evaluated</span>
              <div className="text-3xl font-black text-slate-900 mt-1">{overview?.totalAssessmentsCompleted || 1}</div>
              <span className="text-[11px] font-semibold text-[#186AAB]">9 Normed Psychometric Scales</span>
            </div>

            <div className="rounded-2xl bg-white p-5 border border-slate-200 shadow-xs">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Active Safety Escalations</span>
              <div className="text-3xl font-black text-rose-600 mt-1">{overview?.pendingClinicalEscalations || escalations.filter(e => e.status === 'PendingReview').length}</div>
              <span className="text-[11px] font-semibold text-rose-600">24/7 Tele-triage required</span>
            </div>

            <div className="rounded-2xl bg-white p-5 border border-slate-200 shadow-xs">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Care Fund (INR)</span>
              <div className="text-3xl font-black text-emerald-700 mt-1">₹{overview?.careFundDonationsINR || '2,500'}</div>
              <span className="text-[11px] font-semibold text-emerald-600">Section 80G Receipts Issued</span>
            </div>
          </div>

          {/* Quick Registration OTP & Auto-Approval Control Bar */}
          <div className={`rounded-2xl p-4 sm:p-5 border shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 ${
            emailConfig.requireEmailOtp !== false
              ? 'bg-white border-slate-200'
              : 'bg-emerald-50/70 border-emerald-200'
          }`}>
            <div className="flex items-start sm:items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                emailConfig.requireEmailOtp !== false
                  ? 'bg-[#EAF3FC] text-[#1672B9]'
                  : 'bg-emerald-100 text-emerald-700'
              }`}>
                <Mail className="w-5 h-5" />
              </div>
              <div className="space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-slate-900">Registration Email OTP Verification</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                    emailConfig.requireEmailOtp !== false
                      ? 'bg-[#EAF3FC] text-[#1672B9] border border-[#1672B9]/20'
                      : 'bg-emerald-600 text-white'
                  }`}>
                    {emailConfig.requireEmailOtp !== false ? 'OTP Required (ON)' : 'OTP Disabled • Auto-Approve Active'}
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  {emailConfig.requireEmailOtp !== false
                    ? 'New patients must verify a 6-digit email OTP before account activation. Turn OFF if SMTP email is unavailable.'
                    : 'OTP verification is OFF. Registered users are automatically approved and activated immediately.'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={savingEmailConfig}
                onClick={() => handleToggleOtpPolicy(emailConfig.requireEmailOtp === false)}
                className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-2 transition cursor-pointer shadow-xs disabled:opacity-50 ${
                  emailConfig.requireEmailOtp !== false
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    : 'bg-[#09234B] hover:bg-[#123972] text-white'
                }`}
              >
                {emailConfig.requireEmailOtp !== false ? (
                  <>
                    <ToggleLeft className="w-4 h-4" />
                    <span>Turn OTP OFF (Auto-Approve)</span>
                  </>
                ) : (
                  <>
                    <ToggleRight className="w-4 h-4" />
                    <span>Turn OTP ON</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('email-approvals')}
                className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs cursor-pointer"
              >
                SMTP &amp; Queue ({pendingRegistrations.length}) &rarr;
              </button>
            </div>
          </div>

          {/* Pending Clinician Verification */}
          {pendingClinicians && pendingClinicians.length > 0 && (
            <div className="rounded-3xl bg-amber-50/80 border border-amber-200 p-6 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-amber-900 font-bold">
                  <Stethoscope className="h-5 w-5 text-amber-600" />
                  <span>Pending Doctor Onboarding Verifications</span>
                </div>
                <span className="text-xs font-semibold bg-amber-200 text-amber-900 px-2.5 py-0.5 rounded-full">
                  {pendingClinicians.length} Review(s)
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {pendingClinicians.map((pc: any) => (
                  <div key={pc.id} className="bg-white p-4 rounded-2xl border border-amber-200 flex items-center justify-between gap-3">
                    <div>
                      <div className="font-bold text-slate-900 text-sm">Dr. {pc.fullName || pc.name}</div>
                      <div className="text-slate-500">{pc.specialty} &bull; Reg: {pc.licenseNumber}</div>
                      <div className="text-slate-400 text-[11px] mt-0.5">{pc.email}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleVerifyClinician(pc.id, true)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-xl font-bold flex items-center gap-1 shadow-xs"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                      </button>
                      <button
                        onClick={() => handleVerifyClinician(pc.id, false)}
                        className="bg-rose-100 hover:bg-rose-200 text-rose-800 px-3 py-1.5 rounded-xl font-semibold flex items-center gap-1"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Risk Escalation Queue */}
          <div className="rounded-3xl bg-white p-6 sm:p-8 border border-rose-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-rose-100 pb-3">
              <div className="flex items-center gap-2 text-rose-600">
                <ShieldAlert className="h-6 w-6" />
                <div>
                  <h3 className="text-lg font-bold text-slate-900 font-['Raleway',sans-serif]">Clinical Risk Escalation Queue</h3>
                  <p className="text-xs text-slate-500">Immediate human oversight for self-harm triggers & severe screening flags</p>
                </div>
              </div>
              <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-700">
                {escalations.filter(e => e.status === 'PendingReview').length} Pending Review
              </span>
            </div>

            {escalations.length > 0 ? (
              <div className="space-y-3 text-xs">
                {escalations.map(esc => {
                  const isPending = esc.status === 'PendingReview';
                  const matchedCons = findConsultationForPatient(esc.patientName, esc.patientId);
                  const rx = matchedCons?.prescription;
                  return (
                    <div
                      key={esc.id}
                      className={`rounded-2xl p-4 border flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                        isPending ? 'bg-rose-50/70 border-rose-200' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="space-y-1.5 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                            isPending ? 'bg-rose-600 text-white animate-pulse' : 'bg-slate-200 text-slate-700'
                          }`}>
                            {esc.status}
                          </span>
                          <span className="font-bold text-slate-900">{esc.patientName}</span>
                          <span className="text-slate-400">&bull; {new Date(esc.date).toLocaleString()}</span>
                        </div>
                        <p className="font-semibold text-rose-900">{esc.triggerReason}</p>
                        <div className="flex flex-wrap items-center gap-3 pt-0.5">
                          <p className="text-slate-500 text-[11px]">Severity Grade: <strong className="text-slate-800">{esc.severity}</strong> (Score: <strong className="text-[#1672B9]">{esc.score}/{esc.maxScore || 60}</strong>)</p>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedScreeningReport({
                                id: esc.id,
                                consultationId: matchedCons?.consultationId,
                                prescribedByDoctorName: matchedCons?.doctorName,
                                patientId: esc.patientId,
                                patientName: esc.patientName,
                                assessmentCode: esc.assessmentCode || 'SAS_SV',
                                assessmentTitle: 'Smartphone Addiction Scale (SAS-SV) Clinical Risk Evaluation',
                                score: esc.score,
                                maxScore: esc.maxScore || 60,
                                severity: esc.severity,
                                severityLabel: esc.severityLabel,
                                subDomainsJson: esc.subDomainsJson,
                                clinicalInterpretation: esc.clinicalInterpretation,
                                recommendedAction: esc.recommendedAction,
                                date: esc.date,
                                triggerReason: esc.triggerReason,
                                status: esc.status,
                                responses: esc.responses || []
                              });
                              setIsEscalationQueueModal(true);
                              setIsScreeningModalOpen(true);
                            }}
                            className="inline-flex items-center gap-1 font-bold text-[#1672B9] hover:underline cursor-pointer text-xs"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Inspect Questions &amp; Ratings &rarr;</span>
                          </button>
                        </div>

                        {/* Treating Doctor & Issued Prescription Traceability Strip */}
                        <div className="mt-1.5 rounded-xl bg-white/90 border border-slate-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                          {matchedCons ? (
                            <>
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                <span className="text-slate-700">
                                  <Stethoscope className="w-3.5 h-3.5 inline text-[#1672B9] mr-1" />
                                  Treating Doctor: <strong className="text-slate-900">{matchedCons.doctorName}</strong> ({matchedCons.doctorSpecialty})
                                </span>
                                <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#EAF3FC] text-[#1672B9] font-bold">
                                  {matchedCons.consultationId} &bull; {matchedCons.workflowStatus}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                {rx && rx.medications.length > 0 ? (
                                  <span className="text-emerald-800 font-semibold">
                                    ℞ {rx.rxNumber}: {rx.medications.map(m => `${m.name} (${m.dosage}, ${m.duration})`).join(' · ')}
                                  </span>
                                ) : (
                                  <span className="text-amber-700 font-semibold">
                                    No medicine prescribed yet
                                  </span>
                                )}
                              </div>
                            </>
                          ) : (
                            <span className="text-slate-500">
                              <Stethoscope className="w-3.5 h-3.5 inline text-slate-400 mr-1" />
                              Treating Doctor: <strong className="text-slate-700">Not Assigned Yet</strong> (Public / pre-booking screening — no paid consultation linked)
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap sm:flex-nowrap items-stretch sm:items-center gap-2 shrink-0">
                        {rx && (
                          <button
                            type="button"
                            onClick={() => {
                              setActivePrescription(rx);
                              setIsPrescriptionModalOpen(true);
                            }}
                            className="rounded-xl bg-[#09234B] hover:bg-[#123972] text-white px-3.5 py-2 font-bold transition flex items-center justify-center gap-1.5 shadow-xs cursor-pointer text-xs whitespace-nowrap"
                          >
                            <Pill className="w-3.5 h-3.5 text-[#E5B54A]" />
                            <span>View / Print Rx</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedScreeningReport({
                              id: esc.id,
                              consultationId: matchedCons?.consultationId,
                              prescribedByDoctorName: matchedCons?.doctorName,
                              patientId: esc.patientId,
                              patientName: esc.patientName,
                              assessmentCode: esc.assessmentCode || 'SAS_SV',
                              assessmentTitle: 'Smartphone Addiction Scale (SAS-SV) Clinical Risk Evaluation',
                              score: esc.score,
                              maxScore: esc.maxScore || 60,
                              severity: esc.severity,
                              severityLabel: esc.severityLabel,
                              subDomainsJson: esc.subDomainsJson,
                              clinicalInterpretation: esc.clinicalInterpretation,
                              recommendedAction: esc.recommendedAction,
                              date: esc.date,
                              triggerReason: esc.triggerReason,
                              status: esc.status,
                              responses: esc.responses || []
                            });
                            setIsEscalationQueueModal(true);
                            setIsScreeningModalOpen(true);
                          }}
                          className="rounded-xl bg-[#1672B9] hover:bg-[#125ea0] text-white px-3.5 py-2 font-bold transition flex items-center justify-center gap-1.5 shadow-xs cursor-pointer text-xs whitespace-nowrap"
                        >
                          <Activity className="w-3.5 h-3.5 text-white" />
                          <span>View Screening Details</span>
                        </button>

                        {isPending && (
                          <>
                            <input
                              type="text"
                              placeholder="Resolution note..."
                              value={resolutionNotes[esc.id] || ''}
                              onChange={e => setResolutionNotes({ ...resolutionNotes, [esc.id]: e.target.value })}
                              className="rounded-xl border border-rose-300 bg-white p-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 w-36 sm:w-44"
                            />
                            <button
                              onClick={() => handleResolveEscalation(esc.id)}
                              className="rounded-xl bg-rose-600 hover:bg-rose-700 text-white px-3.5 py-2 font-bold transition whitespace-nowrap shadow-sm text-xs cursor-pointer"
                            >
                              Resolve
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-2xl bg-slate-50 p-6 text-center text-xs text-slate-400">
                No active escalations. All patient assessments are safely reviewed.
              </div>
            )}
          </div>

          {/* Section: Patient Screening Submissions & Psychometric Ratings */}
          <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#EAF3FC] text-[#1672B9] flex items-center justify-center shadow-xs">
                  <Activity className="w-5 h-5 text-[#1672B9]" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 font-['Raleway',sans-serif]">
                    Patient Psychometric Screenings &amp; Symptom Ratings
                  </h3>
                  <p className="text-xs text-slate-500">
                    Comprehensive registry of all completed diagnostic questionnaires, symptom ratings, and treatment formulations
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-bold text-[#1672B9]">
                  {screeningSubmissions.length} Submissions Logged
                </span>
              </div>
            </div>

            {screeningSubmissions.length > 0 ? (
              <div className="rounded-2xl border border-slate-200 overflow-hidden">
                <div className="bg-slate-50 px-4 py-3 font-bold text-slate-700 grid grid-cols-12 gap-2 text-xs">
                  <span className="col-span-3">Patient &amp; Treating Doctor</span>
                  <span className="col-span-3">Assessment &amp; Prescription</span>
                  <span className="col-span-2 text-center">Score &amp; Severity</span>
                  <span className="col-span-2 text-center">Completion Date</span>
                  <span className="col-span-2 text-right">Actions</span>
                </div>

                <div className="divide-y divide-slate-100 bg-white text-xs">
                  {screeningSubmissions.map((scr: any) => {
                    const isSevere = scr.severity?.toLowerCase().includes('severe') || scr.requiresImmediateReview;
                    const matchedCons = findConsultationForPatient(scr.patientName, scr.patientId);
                    const rx = matchedCons?.prescription;
                    return (
                      <div key={scr.id} className="px-4 py-3.5 grid grid-cols-12 gap-2 items-center hover:bg-slate-50/80 transition">
                        <div className="col-span-3 space-y-0.5">
                          <p className="font-bold text-slate-900">{scr.patientName || 'Patient'}</p>
                          <span className="font-mono text-[10px] text-slate-400 block">
                            ID: {scr.patientId?.substring(0, 8) || scr.id?.substring(0, 8)}
                          </span>
                          <span className="text-[11px] font-semibold text-[#1672B9] block">
                            {matchedCons ? `${matchedCons.doctorName} (${matchedCons.consultationId})` : 'Public / Unassigned'}
                          </span>
                        </div>

                        <div className="col-span-3 space-y-1">
                          <p className="font-semibold text-slate-800">
                            {scr.assessmentCode === 'SAS_SV' ? 'Smartphone Addiction Scale (SAS-SV)' : scr.assessmentCode}
                          </p>
                          {rx && rx.medications.length > 0 ? (
                            <span className="inline-block px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-semibold">
                              ℞ {rx.medications.map(m => `${m.name} (${m.duration})`).join(', ')}
                            </span>
                          ) : (
                            <span className="text-[10px] text-slate-400 block">
                              {matchedCons ? 'Pending Medicine Rx' : 'Validated Screener'}
                            </span>
                          )}
                        </div>

                        <div className="col-span-2 text-center space-y-0.5">
                          <span className="font-mono font-black text-slate-900 text-sm">
                            {scr.totalScore} <span className="text-slate-400 text-xs font-normal">/ {scr.maxPossibleScore || 60}</span>
                          </span>
                          <span className={`block text-[10px] font-bold px-2 py-0.5 rounded-full mx-auto w-fit ${
                            isSevere ? 'bg-rose-100 text-rose-700' : 'bg-blue-100 text-[#1672B9]'
                          }`}>
                            {scr.severity || 'Moderate'}
                          </span>
                        </div>

                        <div className="col-span-2 text-center text-slate-500 text-[11px]">
                          {scr.date ? new Date(scr.date).toLocaleDateString() : new Date().toLocaleDateString()}
                          <span className="block text-[10px] text-slate-400">
                            {scr.date ? new Date(scr.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                          </span>
                        </div>

                        <div className="col-span-2 text-right flex flex-col items-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedScreeningReport({
                                id: scr.id,
                                consultationId: matchedCons?.consultationId,
                                prescribedByDoctorName: matchedCons?.doctorName,
                                patientId: scr.patientId,
                                patientName: scr.patientName,
                                assessmentCode: scr.assessmentCode,
                                assessmentTitle: scr.assessmentCode === 'SAS_SV' 
                                  ? 'Smartphone Addiction Scale (SAS-SV) Clinical Diagnostic Record' 
                                  : `${scr.assessmentCode} Evaluation`,
                                score: scr.totalScore,
                                maxScore: scr.maxPossibleScore || 60,
                                severity: scr.severity,
                                severityLabel: scr.severityLabel,
                                subDomainsJson: scr.subDomainsJson,
                                clinicalInterpretation: scr.clinicalInterpretation,
                                recommendedAction: scr.recommendedAction,
                                date: scr.date,
                                responses: scr.responses || []
                              });
                              setIsEscalationQueueModal(false);
                              setIsScreeningModalOpen(true);
                            }}
                            className="rounded-xl bg-[#1672B9] hover:bg-[#125ea0] text-white px-3 py-1.5 font-bold transition inline-flex items-center gap-1 shadow-xs cursor-pointer text-xs"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View Full Report</span>
                          </button>
                          {rx && (
                            <button
                              type="button"
                              onClick={() => {
                                setActivePrescription(rx);
                                setIsPrescriptionModalOpen(true);
                              }}
                              className="rounded-xl bg-[#09234B] hover:bg-[#123972] text-white px-3 py-1 font-bold transition inline-flex items-center gap-1 cursor-pointer text-[11px]"
                            >
                              <Pill className="w-3 h-3 text-[#E5B54A]" />
                              <span>View Rx</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl bg-slate-50 p-6 text-center text-xs text-slate-400 space-y-1">
                <FileText className="w-6 h-6 mx-auto text-slate-300" />
                <p>No screening submissions recorded yet.</p>
              </div>
            )}
          </div>

          {/* Section: Consultations, Treating Doctors & Issued Prescriptions Ledger */}
          <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#EAF3FC] text-[#1672B9] flex items-center justify-center shadow-xs">
                  <Stethoscope className="w-5 h-5 text-[#1672B9]" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 font-['Raleway',sans-serif]">
                    Patient Consultations, Treating Doctors &amp; Issued Prescriptions
                  </h3>
                  <p className="text-xs text-slate-500">
                    End-to-end clinical audit showing each patient&apos;s treating doctor, prescribed screeners, and issued medications
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-[#EAF3FC] px-3 py-1 text-xs font-bold text-[#1672B9]">
                {consultations.length} Active Consultations
              </span>
            </div>

            <div className="space-y-3 text-xs">
              {consultations.map((cons) => (
                <div key={cons.id} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-[11px] px-2 py-0.5 rounded bg-[#09234B] text-white">
                        {cons.consultationId}
                      </span>
                      <strong className="text-slate-900 text-sm">{cons.patientName}</strong>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                        {cons.paymentStatus} &bull; ₹{cons.feePaid}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700 font-bold text-[10px]">
                        {cons.workflowStatus}
                      </span>
                    </div>

                    <p className="text-slate-700">
                      <strong>Treating Consultant:</strong> {cons.doctorName} ({cons.doctorSpecialty}) &bull;{' '}
                      <span className="text-slate-500">Screeners: {cons.prescribedScreenings.filter(s => s.status === 'Completed').length}/{cons.prescribedScreenings.length} completed</span>
                    </p>

                    {cons.prescription && cons.prescription.medications.length > 0 ? (
                      <div className="rounded-xl bg-white border border-emerald-200 px-3 py-2 text-[11px] text-emerald-900">
                        <strong className="font-bold">℞ Prescription #{cons.prescription.rxNumber}:</strong>{' '}
                        {cons.prescription.medications.map(m => `${m.name} (${m.dosage} · ${m.frequency} · ${m.duration})`).join(' | ')}
                      </div>
                    ) : (
                      <p className="text-[11px] text-amber-700 font-medium">
                        No medication prescription issued yet for this consultation.
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {cons.prescription && (
                      <button
                        type="button"
                        onClick={() => {
                          setActivePrescription(cons.prescription || null);
                          setIsPrescriptionModalOpen(true);
                        }}
                        className="px-4 py-2 rounded-xl bg-[#09234B] hover:bg-[#123972] text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
                      >
                        <Pill className="w-3.5 h-3.5 text-[#E5B54A]" />
                        <span>View / Print Rx</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      

      {/* ============================================================== */}
      {/* TAB: HEADER, LOGO, TOP BAR & CONTACT CARDS CMS */}
      {/* ============================================================== */}
      {activeTab === 'header' && (() => {
        const hdr: HeaderContentSettings = {
          ...defaultHeaderContent,
          ...(cmsContent.headerConfig || {})
        };

        return (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <div>
                <h3 className="text-lg font-bold text-slate-900 font-['Raleway',sans-serif]">
                  Header Branding, Top Utility Bar &amp; Contact Cards CMS
                </h3>
                <p className="text-xs text-slate-500">
                  Update operating hours, HIPAA/DPDP badge, 24/7 crisis hotline, social links, clinic logo, email card, and helpline number displayed across the entire site header.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    updateHeaderDraft(defaultHeaderContent);
                    saveHeaderContent(defaultHeaderContent);
                    showToast('✓ Header fields restored to defaults. Click Save & Publish to persist.');
                  }}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restore Defaults</span>
                </button>
                <button
                  type="button"
                  disabled={savingCms}
                  onClick={() => handleSaveCms(cmsContent)}
                  className="px-4 py-2 rounded-xl bg-[#1672B9] hover:bg-[#125ea0] text-white font-bold text-xs cursor-pointer flex items-center gap-1.5 shadow-xs disabled:opacity-60"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savingCms ? 'Publishing...' : 'Save & Publish Header'}</span>
                </button>
              </div>
            </div>

            {/* Top Navy Information Bar */}
            <div className="rounded-3xl bg-white p-6 border border-slate-200 shadow-xs space-y-5">
              <div className="border-b border-slate-100 pb-3">
                <h4 className="text-base font-bold text-[#09234B]">
                  1. Top Navy Information Strip
                </h4>
                <p className="text-xs text-slate-500">
                  Controls the top bar (Hours, Compliance notice, 24/7 Crisis Hotline, and Follow Us social links).
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Hours Prefix Label</label>
                  <input
                    type="text"
                    value={hdr.hoursLabel}
                    onChange={e => updateHeaderDraft({ hoursLabel: e.target.value })}
                    placeholder="Hours:"
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="font-semibold text-slate-700 block mb-1">Operating Hours Text</label>
                  <input
                    type="text"
                    value={hdr.hoursText}
                    onChange={e => updateHeaderDraft({ hoursText: e.target.value })}
                    placeholder="Mon – Sat: 8:00 AM – 8:00 PM IST"
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold"
                  />
                </div>

                <div className="md:col-span-2 lg:col-span-3">
                  <label className="font-semibold text-slate-700 block mb-1">Compliance / Regulatory Notice</label>
                  <input
                    type="text"
                    value={hdr.complianceText}
                    onChange={e => updateHeaderDraft({ complianceText: e.target.value })}
                    placeholder="HIPAA & India DPDP Act 2023 Compliant"
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Crisis Hotline Label</label>
                  <input
                    type="text"
                    value={hdr.crisisLabel}
                    onChange={e => updateHeaderDraft({ crisisLabel: e.target.value })}
                    placeholder="24/7 Crisis Hotline:"
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="font-semibold text-slate-700 block mb-1">Crisis Hotline Numbers</label>
                  <input
                    type="text"
                    value={hdr.crisisHotline}
                    onChange={e => updateHeaderDraft({ crisisHotline: e.target.value })}
                    placeholder="14416 (Tele-MANAS) / 988"
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-bold text-[#09234B]"
                  />
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4 space-y-3 text-xs">
                <span className="font-bold text-slate-700 block">Social Media (&ldquo;Follow Us&rdquo; Icons — leave URL empty to hide icon)</span>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">Follow Us Label</label>
                    <input
                      type="text"
                      value={hdr.followUsLabel}
                      onChange={e => updateHeaderDraft({ followUsLabel: e.target.value })}
                      placeholder="Follow Us:"
                      className="w-full p-2.5 rounded-xl border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">YouTube URL</label>
                    <input
                      type="url"
                      value={hdr.youtubeUrl}
                      onChange={e => updateHeaderDraft({ youtubeUrl: e.target.value })}
                      placeholder="https://youtube.com/..."
                      className="w-full p-2.5 rounded-xl border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">LinkedIn URL</label>
                    <input
                      type="url"
                      value={hdr.linkedinUrl}
                      onChange={e => updateHeaderDraft({ linkedinUrl: e.target.value })}
                      placeholder="https://linkedin.com/..."
                      className="w-full p-2.5 rounded-xl border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">X (Twitter) URL</label>
                    <input
                      type="url"
                      value={hdr.xUrl}
                      onChange={e => updateHeaderDraft({ xUrl: e.target.value })}
                      placeholder="https://x.com/..."
                      className="w-full p-2.5 rounded-xl border border-slate-300"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Brand Logo & Contact Pills Section */}
            <div className="rounded-3xl bg-white p-6 border border-slate-200 shadow-xs space-y-5">
              <div className="border-b border-slate-100 pb-3">
                <h4 className="text-base font-bold text-[#09234B]">
                  2. Clinic Logo &amp; Header Contact Cards
                </h4>
                <p className="text-xs text-slate-500">
                  Update the brand logo image, Email Consultation pill card, and 24/7 Helpline pill card shown in the main white header.
                </p>
              </div>

              {/* Logo Upload / URL */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col sm:flex-row sm:items-center gap-4 text-xs">
                <div className="shrink-0 bg-white rounded-2xl border border-slate-200 p-3 flex items-center justify-center min-w-[160px] h-20">
                  <img
                    src={hdr.logoUrl || '/images/logo.png'}
                    alt={hdr.logoAlt}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = '/images/logo.png';
                    }}
                    className="max-h-14 w-auto object-contain"
                  />
                </div>
                <div className="flex-1 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1672B9] hover:bg-[#125ea0] text-white font-bold text-[11px] cursor-pointer shadow-2xs">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload New Logo</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/svg+xml"
                        onChange={handleHeaderLogoFileChange}
                        className="hidden"
                      />
                    </label>
                    {hdr.logoUrl !== defaultHeaderContent.logoUrl && (
                      <button
                        type="button"
                        onClick={() => updateHeaderDraft({ logoUrl: defaultHeaderContent.logoUrl })}
                        className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 font-bold text-[11px] cursor-pointer"
                      >
                        Reset Default Logo
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="font-semibold text-slate-600 block mb-1">Logo URL (or uploaded data)</label>
                      <input
                        type="text"
                        value={hdr.logoUrl.startsWith('data:image/') ? '' : hdr.logoUrl}
                        onChange={e => updateHeaderDraft({ logoUrl: e.target.value })}
                        placeholder={
                          hdr.logoUrl.startsWith('data:image/')
                            ? 'Custom logo uploaded (paste URL to replace)'
                            : '/images/logo.png or https://...'
                        }
                        className="w-full p-2 rounded-xl border border-slate-300 bg-white"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-600 block mb-1">Logo Alt Text</label>
                      <input
                        type="text"
                        value={hdr.logoAlt}
                        onChange={e => updateHeaderDraft({ logoAlt: e.target.value })}
                        placeholder="PhoneDeAddict - Digital Behavioral Health Clinic"
                        className="w-full p-2 rounded-xl border border-slate-300 bg-white"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Email Consultation & 24/7 Helpline Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="rounded-2xl border border-slate-200 p-4 space-y-3 bg-[#EAF3FC]/30">
                  <span className="font-bold text-[#09234B] flex items-center gap-1.5">
                    <PhoneCall className="w-3.5 h-3.5 text-[#1672B9]" />
                    Email Consultation Card
                  </span>
                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">Card Header Label</label>
                    <input
                      type="text"
                      value={hdr.emailCardLabel}
                      onChange={e => updateHeaderDraft({ emailCardLabel: e.target.value })}
                      placeholder="EMAIL CONSULTATION"
                      className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-semibold"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">Email Address</label>
                    <input
                      type="email"
                      value={hdr.emailAddress}
                      onChange={e => updateHeaderDraft({ emailAddress: e.target.value })}
                      placeholder="care@phonedetox.org"
                      className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-bold text-slate-800"
                    />
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 p-4 space-y-3 bg-[#EAF3FC]/30">
                  <span className="font-bold text-[#09234B] flex items-center gap-1.5">
                    <PhoneCall className="w-3.5 h-3.5 text-[#1672B9]" />
                    24/7 Helpline Card
                  </span>
                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">Card Header Label</label>
                    <input
                      type="text"
                      value={hdr.helplineCardLabel}
                      onChange={e => updateHeaderDraft({ helplineCardLabel: e.target.value })}
                      placeholder="24/7 HELPLINE"
                      className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-semibold"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">Helpline Number</label>
                    <input
                      type="text"
                      value={hdr.helplineNumber}
                      onChange={e => updateHeaderDraft({ helplineNumber: e.target.value })}
                      placeholder="(011) 14416 / 988"
                      className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-bold text-[#1672B9]"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ============================================================== */}
      {/* TAB 2: HERO SLIDERS CMS */}
      {/* ============================================================== */}
      {activeTab === 'hero' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div>
              <h3 className="text-lg font-bold text-slate-900 font-['Raleway',sans-serif]">
                Hero Banner Sliders ({cmsContent.heroSlides?.length || 0})
              </h3>
              <p className="text-xs text-slate-500">
                Add, reorder, edit headlines, change background images, badges, and call-to-action buttons.
              </p>
            </div>
            <button
              onClick={() => {
                setEditingSlide({
                  _isNew: true,
                  image: '/images/hero/hero-phone-addiction.jpg',
                  badgeIcon: 'Smartphone',
                  badgeText: 'New Clinical Pathway',
                  titleLine1: 'Take Back Control',
                  titleHighlight: 'Live Screen Balanced',
                  description: 'Provide clinical coping mechanisms and behavioral restructuring for smartphone habit loops.',
                  primaryBtnText: 'Start Assessment',
                  primaryBtnAction: 'SAS_SV',
                  secondaryBtnText: 'Meet Clinicians',
                  secondaryBtnAction: 'clinicians'
                });
                setIsSlideModalOpen(true);
              }}
              className="flex items-center gap-2 bg-[#186AAB] hover:bg-[#155b93] text-white px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm shadow-sm transition"
            >
              <Plus className="h-4 w-4" /> Add New Hero Slide
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {(cmsContent.heroSlides || []).map((slide: any, idx: number) => (
              <div key={slide.id || idx} className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs hover:shadow-md transition">
                <div className="relative h-44 w-full bg-slate-900 overflow-hidden">
                  <img
                    src={slide.image || slide.Image}
                    alt={slide.titleLine1}
                    className="w-full h-full object-cover opacity-80"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/60 to-transparent p-4 flex flex-col justify-end text-white">
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 text-white px-2.5 py-0.5 rounded-full w-fit mb-1 border border-white/30">
                      {slide.badgeText || slide.BadgeText}
                    </span>
                    <h4 className="text-base font-extrabold text-white leading-tight">
                      {slide.titleLine1 || slide.TitleLine1}{' '}
                      <span className="text-white font-black">{slide.titleHighlight || slide.TitleHighlight}</span>
                    </h4>
                  </div>
                  <span className="absolute top-3 left-3 bg-[#186AAB] text-white text-[11px] font-black px-2 py-0.5 rounded-full shadow-sm">
                    Slide #{idx + 1}
                  </span>
                </div>

                <div className="p-4 space-y-3">
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {slide.description || slide.Description}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
                    <span className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg font-medium">
                      CTA 1: {slide.primaryBtnText || slide.PrimaryBtnText}
                    </span>
                    <span className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg font-medium">
                      CTA 2: {slide.secondaryBtnText || slide.SecondaryBtnText}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleMoveSlide(idx, 'up')}
                        disabled={idx === 0}
                        className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 disabled:opacity-30 text-slate-600"
                        title="Move Slide Up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleMoveSlide(idx, 'down')}
                        disabled={idx === (cmsContent.heroSlides?.length || 0) - 1}
                        className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 disabled:opacity-30 text-slate-600"
                        title="Move Slide Down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setEditingSlide({ ...slide });
                          setIsSlideModalOpen(true);
                        }}
                        className="flex items-center gap-1 bg-[#186AAB]/10 text-[#186AAB] hover:bg-[#186AAB] hover:text-white px-3 py-1.5 rounded-xl font-bold text-xs transition"
                      >
                        <Edit3 className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button
                        onClick={() => handleDeleteSlide(slide.id)}
                        className="p-1.5 rounded-xl text-rose-600 hover:bg-rose-50 transition"
                        title="Delete Slide"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      

      {/* ============================================================== */}
      {/* TAB 3: PAGE SECTIONS & SPECIALIZED CLINICS CMS */}
      {/* ============================================================== */}
      {activeTab === 'sections' && (
        <div className="space-y-8">
          {/* Section: Promo 3 Cards */}
          <div className="rounded-3xl bg-white p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900 font-['Raleway',sans-serif]">
                Top 3 Promo Action Cards
              </h3>
              <p className="text-xs text-slate-500">
                The 3 colored action cards sitting directly beneath the Hero carousel.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(cmsContent.promoCards || []).map((card: any, idx: number) => (
                <div key={card.id || idx} className="rounded-2xl p-4 border border-slate-200 space-y-3 bg-slate-50/50">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Card #{idx + 1}</span>
                    <input
                      type="color"
                      value={card.bgColor || '#004FB2'}
                      onChange={e => {
                        const copy = [...cmsContent.promoCards];
                        copy[idx].bgColor = e.target.value;
                        setCmsContent({ ...cmsContent, promoCards: copy });
                      }}
                      className="w-7 h-7 rounded cursor-pointer border-0"
                      title="Card Background Color"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 block mb-1">Card Title</label>
                    <input
                      type="text"
                      value={card.title || card.Title || ''}
                      onChange={e => {
                        const copy = [...cmsContent.promoCards];
                        copy[idx].title = e.target.value;
                        setCmsContent({ ...cmsContent, promoCards: copy });
                      }}
                      className="w-full text-xs font-bold rounded-lg border border-slate-200 p-2 text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 block mb-1">Subtitle / Clinical Scope</label>
                    <textarea
                      rows={3}
                      value={card.subtitle || card.Subtitle || ''}
                      onChange={e => {
                        const copy = [...cmsContent.promoCards];
                        copy[idx].subtitle = e.target.value;
                        setCmsContent({ ...cmsContent, promoCards: copy });
                      }}
                      className="w-full text-xs rounded-lg border border-slate-200 p-2 text-slate-700"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 block mb-1">Button Label</label>
                    <input
                      type="text"
                      value={card.btnText || card.BtnText || ''}
                      onChange={e => {
                        const copy = [...cmsContent.promoCards];
                        copy[idx].btnText = e.target.value;
                        setCmsContent({ ...cmsContent, promoCards: copy });
                      }}
                      className="w-full text-xs rounded-lg border border-slate-200 p-2 text-slate-800"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section: Specialized Clinics (Add/Edit/Delete) */}
          <div className="rounded-3xl bg-white p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900 font-['Raleway',sans-serif]">
                  Specialized Behavioral Clinics ({cmsContent.specializedClinics?.length || 0})
                </h3>
                <p className="text-xs text-slate-500">
                  Feature clinics for smartphone addictions, gaming, social media compulsions, and insomnia.
                </p>
              </div>
              <button
                onClick={() => {
                  setEditingClinic({
                    _isNew: true,
                    icon: 'Smartphone',
                    code: 'NEW_CLINIC',
                    title: 'New Clinical Specialty',
                    description: 'Description of psychological therapeutic assessment and intervention protocol.'
                  });
                  setIsClinicModalOpen(true);
                }}
                className="flex items-center gap-2 bg-[#186AAB] text-white px-3.5 py-2 rounded-xl text-xs font-bold hover:bg-[#155b93] transition"
              >
                <Plus className="h-4 w-4" /> Add Clinic Card
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {(cmsContent.specializedClinics || []).map((clinic: any, idx: number) => (
                <div key={clinic.id || idx} className="rounded-2xl border border-slate-200 p-4 bg-slate-50/40 hover:bg-white transition space-y-2 relative">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-[#186AAB]">
                      Code: {clinic.code || clinic.Code}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          setEditingClinic({ ...clinic });
                          setIsClinicModalOpen(true);
                        }}
                        className="p-1 text-slate-500 hover:text-[#186AAB]"
                        title="Edit Clinic"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteClinic(clinic.id)}
                        className="p-1 text-slate-400 hover:text-rose-600"
                        title="Delete Clinic"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <h5 className="font-bold text-slate-900 text-sm">{clinic.title || clinic.Title}</h5>
                  <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                    {clinic.description || clinic.Description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Section: About Our Clinic Story & Bullets */}
          <div className="rounded-3xl bg-white p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900 font-['Raleway',sans-serif]">
                About Our Clinic (Narrative & Clinical Highlights)
              </h3>
              <p className="text-xs text-slate-500">
                Headline, ethos description, and 3 clinical pillars displayed on the homepage.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1">Experience Badge</label>
                <input
                  type="text"
                  value={cmsContent.aboutSection?.experienceBadge || cmsContent.aboutSection?.ExperienceBadge || ''}
                  onChange={e => setCmsContent({
                    ...cmsContent,
                    aboutSection: { ...cmsContent.aboutSection, experienceBadge: e.target.value }
                  })}
                  className="w-full text-xs font-bold rounded-lg border border-slate-200 p-2.5 text-slate-800"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1">Experience Subtitle</label>
                <input
                  type="text"
                  value={cmsContent.aboutSection?.experienceText || cmsContent.aboutSection?.ExperienceText || ''}
                  onChange={e => setCmsContent({
                    ...cmsContent,
                    aboutSection: { ...cmsContent.aboutSection, experienceText: e.target.value }
                  })}
                  className="w-full text-xs rounded-lg border border-slate-200 p-2.5 text-slate-800"
                />
              </div>

              <div className="md:col-span-2">
                <label className="text-[11px] font-semibold text-slate-500 block mb-1">Headline</label>
                <input
                  type="text"
                  value={cmsContent.aboutSection?.headline || cmsContent.aboutSection?.Headline || ''}
                  onChange={e => setCmsContent({
                    ...cmsContent,
                    aboutSection: { ...cmsContent.aboutSection, headline: e.target.value }
                  })}
                  className="w-full text-xs font-bold rounded-lg border border-slate-200 p-2.5 text-slate-800"
                />
              </div>

              <div className="md:col-span-2">
                <label className="text-[11px] font-semibold text-slate-500 block mb-1">Clinical Philosophy & Approach</label>
                <textarea
                  rows={3}
                  value={cmsContent.aboutSection?.description || cmsContent.aboutSection?.Description || ''}
                  onChange={e => setCmsContent({
                    ...cmsContent,
                    aboutSection: { ...cmsContent.aboutSection, description: e.target.value }
                  })}
                  className="w-full text-xs rounded-lg border border-slate-200 p-2.5 text-slate-800"
                />
              </div>
            </div>

            {/* 3 Pillars */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 text-xs">
              {[1, 2, 3].map(num => (
                <div key={num} className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Pillar #{num}</span>
                  <input
                    type="text"
                    placeholder="Pillar Title"
                    value={cmsContent.aboutSection?.[`bullet${num}Title`] || cmsContent.aboutSection?.[`Bullet${num}Title`] || ''}
                    onChange={e => setCmsContent({
                      ...cmsContent,
                      aboutSection: { ...cmsContent.aboutSection, [`bullet${num}Title`]: e.target.value }
                    })}
                    className="w-full font-bold text-xs p-2 rounded-lg border border-slate-200"
                  />
                  <textarea
                    rows={2}
                    placeholder="Pillar Description"
                    value={cmsContent.aboutSection?.[`bullet${num}Desc`] || cmsContent.aboutSection?.[`Bullet${num}Desc`] || ''}
                    onChange={e => setCmsContent({
                      ...cmsContent,
                      aboutSection: { ...cmsContent.aboutSection, [`bullet${num}Desc`]: e.target.value }
                    })}
                    className="w-full text-xs p-2 rounded-lg border border-slate-200"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Section: Fact Counters & Crisis Topbar */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Fact Counters */}
            <div className="rounded-3xl bg-white p-6 border border-slate-200 shadow-xs space-y-3">
              <h4 className="font-bold text-slate-900 text-sm">Homepage Statistics & Fact Counters</h4>
              <div className="space-y-2">
                {(cmsContent.factCounters || []).map((fc: any, idx: number) => (
                  <div key={fc.id || idx} className="grid grid-cols-3 gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs">
                    <input
                      type="text"
                      placeholder="e.g. 365+"
                      value={fc.count || fc.Count || ''}
                      onChange={e => {
                        const copy = [...cmsContent.factCounters];
                        copy[idx].count = e.target.value;
                        setCmsContent({ ...cmsContent, factCounters: copy });
                      }}
                      className="font-bold text-[#186AAB] p-1.5 rounded border border-slate-200 bg-white"
                    />
                    <input
                      type="text"
                      placeholder="Title"
                      value={fc.title || fc.Title || ''}
                      onChange={e => {
                        const copy = [...cmsContent.factCounters];
                        copy[idx].title = e.target.value;
                        setCmsContent({ ...cmsContent, factCounters: copy });
                      }}
                      className="font-semibold p-1.5 rounded border border-slate-200 bg-white"
                    />
                    <input
                      type="text"
                      placeholder="Subtitle"
                      value={fc.subtitle || fc.Subtitle || ''}
                      onChange={e => {
                        const copy = [...cmsContent.factCounters];
                        copy[idx].subtitle = e.target.value;
                        setCmsContent({ ...cmsContent, factCounters: copy });
                      }}
                      className="text-slate-500 p-1.5 rounded border border-slate-200 bg-white"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Crisis Helpdesk Details */}
            <div className="rounded-3xl bg-white p-6 border border-slate-200 shadow-xs space-y-3 text-xs">
              <h4 className="font-bold text-slate-900 text-sm">Crisis Helpline & Topbar Contact</h4>
              <div className="space-y-2">
                <div>
                  <label className="text-[11px] font-semibold text-slate-500">Operating Hours</label>
                  <input
                    type="text"
                    value={cmsContent.crisisHelpdesk?.operatingHours || cmsContent.crisisHelpdesk?.OperatingHours || ''}
                    onChange={e => setCmsContent({
                      ...cmsContent,
                      crisisHelpdesk: { ...cmsContent.crisisHelpdesk, operatingHours: e.target.value }
                    })}
                    className="w-full p-2 rounded-lg border border-slate-200"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-500">24/7 Crisis Hotline</label>
                  <input
                    type="text"
                    value={cmsContent.crisisHelpdesk?.crisisHotline || cmsContent.crisisHelpdesk?.CrisisHotline || ''}
                    onChange={e => setCmsContent({
                      ...cmsContent,
                      crisisHelpdesk: { ...cmsContent.crisisHelpdesk, crisisHotline: e.target.value }
                    })}
                    className="w-full p-2 rounded-lg border border-slate-200 text-rose-700 font-bold"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-500">Email Consultation</label>
                  <input
                    type="text"
                    value={cmsContent.crisisHelpdesk?.email || cmsContent.crisisHelpdesk?.Email || ''}
                    onChange={e => setCmsContent({
                      ...cmsContent,
                      crisisHelpdesk: { ...cmsContent.crisisHelpdesk, email: e.target.value }
                    })}
                    className="w-full p-2 rounded-lg border border-slate-200 font-medium"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      

      {/* ============================================================== */}
      {/* TAB 4: BLOG / RESEARCH ARTICLES CMS */}
      {/* ============================================================== */}
      {activeTab === 'blog' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div>
              <h3 className="text-lg font-bold text-slate-900 font-['Raleway',sans-serif]">
                Clinical Research & Blog Articles ({cmsContent.blogArticles?.length || 0})
              </h3>
              <p className="text-xs text-slate-500">
                Publish peer-reviewed research summaries, parenting guides, and circadian sleep protocols.
              </p>
            </div>
            <button
              onClick={() => {
                setEditingBlog({
                  _isNew: true,
                  image: '/images/blog/blog-dopamine-notifications.jpg',
                  category: 'Neurobiology',
                  date: 'Nov 25, 2026',
                  author: 'Dr. Priya Sharma',
                  title: 'Title of Clinical Protocol',
                  excerpt: 'Abstract or clinical summary of therapeutic intervention.',
                  actionText: 'Read Protocol →',
                  action: 'cbt'
                });
                setIsBlogModalOpen(true);
              }}
              className="flex items-center gap-2 bg-[#186AAB] text-white px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm hover:bg-[#155b93] transition shadow-xs"
            >
              <Plus className="h-4 w-4" /> Add New Article
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {(cmsContent.blogArticles || []).map((blog: any, idx: number) => (
              <div key={blog.id || idx} className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs hover:shadow-md transition flex flex-col justify-between">
                <div>
                  <div className="relative h-44 w-full bg-slate-100 overflow-hidden">
                    <img
                      src={blog.image || blog.Image}
                      alt={blog.title}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-3 left-3 bg-[#186AAB] text-white text-[10px] font-bold px-2.5 py-0.5 rounded uppercase tracking-wider">
                      {blog.category || blog.Category}
                    </span>
                  </div>

                  <div className="p-4 space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>{blog.date || blog.Date}</span>
                      <span>{blog.author || blog.Author}</span>
                    </div>

                    <h4 className="font-bold text-slate-900 text-sm leading-snug line-clamp-2">
                      {blog.title || blog.Title}
                    </h4>

                    <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                      {blog.excerpt || blog.Excerpt}
                    </p>
                  </div>
                </div>

                <div className="p-4 pt-0 border-t border-slate-100 mt-2 flex items-center justify-between text-xs">
                  <span className="text-[#186AAB] font-bold">{blog.actionText || blog.ActionText || 'Read →'}</span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        setEditingBlog({ ...blog });
                        setIsBlogModalOpen(true);
                      }}
                      className="p-1.5 text-slate-500 hover:text-[#186AAB]"
                      title="Edit Article"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteBlog(blog.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600"
                      title="Delete Article"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      

      {/* ============================================================== */}
      {/* TAB 5: DOCTORS & CLINICIANS MASTER DATA (CRUD) */}
      {/* ============================================================== */}
      {activeTab === 'doctors' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div>
              <h3 className="text-lg font-bold text-slate-900 font-['Raleway',sans-serif]">
                Doctors & Clinicians Directory ({cliniciansList.length})
              </h3>
              <p className="text-xs text-slate-500">
                Register new clinical psychologists and psychiatrists, update fees, modify bio, credentials, and manage active status.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={() => {
                  setEditingSpecialtyOriginal(null);
                  setIsSpecialtyManagerOpen(true);
                }}
                className="flex items-center gap-2 bg-[#EAF3FC] text-[#09234B] border border-[#1672B9]/30 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm hover:bg-[#d8ebfa] transition cursor-pointer"
              >
                <Sliders className="h-4 w-4 text-[#1672B9]" /> Manage Specialties ({specialtiesList.length})
              </button>
              <button
                onClick={() => {
                  setSpecialtyActionMode('none');
                  setSpecialtyDraftInput('');
                  setEditingDoctor({
                    fullName: '',
                    email: '',
                    password: 'Secret123!',
                    phone: '+91 98765 43210',
                    specialty: specialtiesList[0] || 'Clinical Psychologist',
                    bio: 'Specialist in digital behavioral addictions, impulse control, and Cognitive Behavioral Therapy (CBT).',
                    licenseNumber: 'RCI-CR-2026-' + Math.floor(1000 + Math.random() * 9000),
                    consultationFeeINR: 1500,
                    photoUrl: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400',
                    isActive: true,
                    isVerified: true
                  });
                  setIsDoctorModalOpen(true);
                }}
                className="flex items-center gap-2 bg-[#186AAB] text-white px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm hover:bg-[#155b93] transition shadow-xs cursor-pointer"
              >
                <Plus className="h-4 w-4" /> Add New Doctor / Clinician
              </button>
            </div>
          </div>

          {cliniciansLoadError && (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 px-5 py-3.5 text-xs text-rose-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 font-semibold">
                <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{cliniciansLoadError}</span>
              </div>
              <button
                type="button"
                onClick={loadAllAdminData}
                className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-[11px] shrink-0 cursor-pointer"
              >
                Retry Load
              </button>
            </div>
          )}

          <div className="bg-white px-5 py-3.5 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={clinicianSearch}
                onChange={(e) => setClinicianSearch(e.target.value)}
                placeholder="Search doctor name, email, specialty, reg..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-900"
              />
            </div>
            <div className="flex items-center gap-1.5 text-xs font-bold">
              {(['All', 'Active', 'Disabled'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setClinicianStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-xl cursor-pointer transition ${
                    clinicianStatusFilter === st
                      ? 'bg-[#09234B] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold text-[10px]">
                    <th className="py-3 px-4">Doctor / Clinician</th>
                    <th>Specialty</th>
                    <th>License / Reg No.</th>
                    <th>Consultation Fee</th>
                    <th>Completed Sessions</th>
                    <th>Status</th>
                    <th className="text-right px-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {cliniciansList
                    .filter((doc: any) => {
                      const isEnabled =
                        doc.isEnabled !== undefined
                          ? Boolean(doc.isEnabled)
                          : doc.isActive !== false &&
                            (doc.status === 'Verified' || doc.Status === 'Verified' || doc.isActive === true);
                      if (clinicianStatusFilter === 'Active' && !isEnabled) return false;
                      if (clinicianStatusFilter === 'Disabled' && isEnabled) return false;
                      if (clinicianSearch.trim()) {
                        const q = clinicianSearch.trim().toLowerCase();
                        const hay = `${doc.name || ''} ${doc.email || ''} ${doc.specialty || ''} ${doc.licenseNumber || ''}`.toLowerCase();
                        return hay.includes(q);
                      }
                      return true;
                    })
                    .map((doc: any) => {
                    const docRawName = doc.name || doc.fullName || doc.Name || 'Specialist';
                    const docName = typeof docRawName === 'string' && docRawName.startsWith('Dr.') ? docRawName : `Dr. ${docRawName}`;
                    const fee = doc.consultationFeeINR || doc.consultationFee || doc.ConsultationFee || 1500;
                    const sessionCount = doc.totalSessions ?? doc.sessionCount ?? 0;
                    const isActive =
                      doc.isEnabled !== undefined
                        ? Boolean(doc.isEnabled)
                        : doc.isActive !== false && (doc.status === 'Verified' || doc.Status === 'Verified' || doc.isActive === true);

                    return (
                      <tr key={doc.id} className="hover:bg-slate-50/70 transition">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={
                                doc.photoUrl ||
                                doc.videoIntroUrl ||
                                'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=150'
                              }
                              alt={docName}
                              onError={(e) => {
                                (e.currentTarget as HTMLImageElement).src =
                                  'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=150';
                              }}
                              className="w-10 h-10 rounded-full object-cover border border-slate-200 bg-slate-100"
                            />
                            <div>
                              <div className="font-bold text-slate-900 text-sm">{docName}</div>
                              <div className="text-slate-400 text-[11px]">{doc.email}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="font-semibold text-[#186AAB] bg-blue-50 px-2.5 py-1 rounded-md">
                            {doc.specialty}
                          </span>
                        </td>
                        <td className="font-mono text-slate-600">{doc.licenseNumber || 'Verified RCI'}</td>
                        <td className="font-bold text-emerald-700">₹{fee}</td>
                        <td>
                          <span className="text-slate-500 font-semibold">{sessionCount} sessions</span>
                        </td>
                        <td>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'
                          }`}>
                            {isActive ? 'Active' : 'Disabled'}
                          </span>
                        </td>
                        <td className="text-right px-4">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setViewingDoctor({ ...doc, formattedName: docName, fee, isActive })}
                              className="p-1.5 text-slate-500 hover:text-[#1672B9] rounded-lg hover:bg-slate-100 cursor-pointer"
                              title="View Clinician Details"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleClinicianStatus(doc, isActive)}
                              className={`px-2.5 py-1.5 rounded-lg font-bold text-[11px] flex items-center gap-1 cursor-pointer border ${
                                isActive
                                  ? 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200'
                                  : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200'
                              }`}
                              title={isActive ? 'Disable Clinician Account' : 'Enable Clinician Account'}
                            >
                              <Power className="h-3.5 w-3.5" />
                              <span>{isActive ? 'Disable' : 'Enable'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setScheduleDoctorTarget({
                                  id: doc.id || doc.Id,
                                  name: docName
                                })
                              }
                              className="px-2.5 py-1.5 rounded-lg bg-[#EAF3FC] hover:bg-[#d6e9fa] text-[#1672B9] font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                              title="Define Working Days, Custom Slots & Block Unavailable Dates"
                            >
                              <Calendar className="h-3.5 w-3.5" />
                              <span>Schedule / Block</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setDoctorSaveError(null);
                                setSpecialtyActionMode('none');
                                setSpecialtyDraftInput('');
                                setEditingDoctor({
                                  ...doc,
                                  id: doc.id || doc.Id,
                                  fullName: doc.name || doc.Name || doc.fullName || '',
                                  email: doc.email || doc.Email || '',
                                  phone: doc.phone || doc.Phone || '+91 98765 43210',
                                  specialty: doc.specialty || doc.Specialty || specialtiesList[0] || 'Clinical Psychologist',
                                  licenseNumber: doc.licenseNumber || doc.LicenseNumber || '',
                                  bio: doc.bio || doc.Bio || '',
                                  consultationFeeINR: fee,
                                  photoUrl: doc.photoUrl || doc.PhotoUrl || doc.videoIntroUrl || doc.VideoIntroUrl || '',
                                  isActive
                                });
                                setIsDoctorModalOpen(true);
                              }}
                              className="p-1.5 text-slate-500 hover:text-[#186AAB] rounded-lg hover:bg-slate-100 cursor-pointer"
                              title="Edit Doctor & Photo"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteDoctor(doc.id, docName)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 cursor-pointer"
                              title="Delete Doctor Permanently"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB: PATIENTS & GUARDIANS MASTER DATA (SEE / EDIT / DISABLE / DELETE) */}
      {/* ============================================================== */}
      {activeTab === 'patients' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div>
              <h3 className="text-lg font-bold text-slate-900 font-['Raleway',sans-serif]">
                Registered Patients &amp; Guardians ({patientsList.length})
              </h3>
              <p className="text-xs text-slate-500">
                Inspect patient clinical profiles, update contact or screen quota settings, disable/enable accounts, or remove patients.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setPatientSaveError(null);
                setEditingPatient({
                  firstName: '',
                  lastName: '',
                  displayName: '',
                  email: '',
                  password: 'Secret123!',
                  phoneNumber: '+91 98765 43210',
                  cohort: 'Adult',
                  genderIdentity: 'Male',
                  dailyScreenQuotaMinutes: 120,
                  isAnonymous: false,
                  isEnabled: true
                });
                setIsPatientModalOpen(true);
              }}
              className="flex items-center gap-2 bg-[#1672B9] hover:bg-[#125ea0] text-white px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition shadow-xs cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Add New Patient
            </button>
          </div>

          {/* Error Banner when patient API fails */}
          {patientsLoadError && (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 px-5 py-3.5 text-xs text-rose-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 font-semibold">
                <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{patientsLoadError}</span>
              </div>
              <button
                type="button"
                onClick={loadAllAdminData}
                className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-[11px] shrink-0 cursor-pointer"
              >
                Retry Load
              </button>
            </div>
          )}

          {/* Search & Filters */}
          <div className="bg-white px-5 py-3.5 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={patientSearch}
                onChange={(e) => setPatientSearch(e.target.value)}
                placeholder="Search patient name, email, or phone..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-900"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <select
                value={patientCohortFilter}
                onChange={(e) => setPatientCohortFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700"
              >
                <option value="All">All Cohorts</option>
                <option value="Adult">Adult</option>
                <option value="Parent">Parent</option>
                <option value="Teen">Teen</option>
                <option value="Child">Child</option>
              </select>

              {(['All', 'Active', 'Disabled'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setPatientStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-xl cursor-pointer transition ${
                    patientStatusFilter === st
                      ? 'bg-[#09234B] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Patients Table */}
          <div className="rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold text-[10px]">
                    <th className="py-3 px-4">Patient / Guardian</th>
                    <th>Cohort &amp; Gender</th>
                    <th>Phone</th>
                    <th>Screenings / Visits</th>
                    <th>Daily Quota</th>
                    <th>Account Status</th>
                    <th className="text-right px-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {(() => {
                    const filteredPatients = patientsList.filter((p: any) => {
                      if (patientCohortFilter !== 'All' && p.cohort !== patientCohortFilter) return false;
                      if (patientStatusFilter === 'Active' && !p.isEnabled) return false;
                      if (patientStatusFilter === 'Disabled' && p.isEnabled) return false;
                      if (patientSearch.trim()) {
                        const q = patientSearch.trim().toLowerCase();
                        const hay = `${p.displayName || ''} ${p.email || ''} ${p.phoneNumber || ''} ${p.cohort || ''}`.toLowerCase();
                        return hay.includes(q);
                      }
                      return true;
                    });
                    if (filteredPatients.length === 0) {
                      return (
                        <tr>
                          <td colSpan={7} className="py-10 px-4 text-center text-slate-500">
                            {patientsLoadError
                              ? 'Could not load registered patients from the API server. See notice above.'
                              : 'No registered patients or guardians match your current search/filters.'}
                          </td>
                        </tr>
                      );
                    }
                    return filteredPatients.map((pat: any) => (
                      <tr key={pat.id} className="hover:bg-slate-50/70 transition">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-[#EAF3FC] border border-[#1672B9]/25 text-[#1672B9] font-black flex items-center justify-center shrink-0">
                              {(pat.displayName || pat.email || 'P').charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <div className="font-bold text-slate-900 text-sm">
                                {pat.displayName}
                              </div>
                              <div className="text-[11px] text-slate-400">{pat.email}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="px-2 py-0.5 rounded bg-blue-50 text-[#1672B9] font-bold text-[11px]">
                            {pat.cohort}
                          </span>
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            {pat.genderIdentity || "Other's"}
                          </div>
                        </td>
                        <td className="font-mono text-slate-600">{pat.phoneNumber || '—'}</td>
                        <td>
                          <span className="text-slate-700 font-semibold">
                            {pat.assessmentsCount ?? 0} screeners &bull; {pat.appointmentsCount ?? 0} appts
                          </span>
                        </td>
                        <td className="font-mono font-bold text-[#09234B]">
                          {pat.dailyScreenQuotaMinutes || 120}m/day
                        </td>
                        <td>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              pat.isEnabled
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-rose-100 text-rose-700'
                            }`}
                          >
                            {pat.isEnabled ? 'Active' : 'Disabled'}
                          </span>
                          {(() => {
                            const patApps = schemeApprovalsList.filter(
                              (a) =>
                                a.approvalStatus === 'Approved' &&
                                (a.patientEmail?.toLowerCase() === (pat.email || '').toLowerCase() ||
                                  (a.patientUserId && a.patientUserId === pat.id))
                            );
                            if (patApps.length === 0) return null;
                            return (
                              <div className="mt-1 space-y-0.5">
                                {patApps.map((app) => (
                                  <span
                                    key={app.id}
                                    className="inline-block px-1.5 py-0.5 rounded bg-blue-50 text-[#1672B9] border border-blue-200 font-bold text-[10px]"
                                  >
                                    ✓ {app.schemeCode} ({app.patientSubsidyPercent ?? 100}% Free)
                                  </span>
                                ))}
                              </div>
                            );
                          })()}
                        </td>
                        <td className="text-right px-4">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => openApprovePatientForScheme(pat)}
                              className="px-2 py-1.5 rounded-lg font-bold text-[11px] bg-blue-50 hover:bg-blue-100 text-[#1672B9] border border-blue-200 flex items-center gap-1 cursor-pointer"
                              title="Approve patient under Govt / NGO Free Scheme"
                            >
                              <HeartHandshake className="h-3.5 w-3.5" />
                              <span>Scheme</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleViewPatientDetail(pat)}
                              className="p-1.5 text-slate-500 hover:text-[#1672B9] rounded-lg hover:bg-slate-100 cursor-pointer"
                              title="View Patient Profile & History"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleTogglePatientStatus(pat)}
                              className={`px-2.5 py-1.5 rounded-lg font-bold text-[11px] flex items-center gap-1 cursor-pointer border ${
                                pat.isEnabled
                                  ? 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200'
                                  : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200'
                              }`}
                              title={pat.isEnabled ? 'Disable Patient Account' : 'Enable Patient Account'}
                            >
                              <Power className="h-3.5 w-3.5" />
                              <span>{pat.isEnabled ? 'Disable' : 'Enable'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setPatientSaveError(null);
                                setEditingPatient({
                                  ...pat,
                                  genderIdentity: normalizeGenderOption(pat.genderIdentity)
                                });
                                setIsPatientModalOpen(true);
                              }}
                              className="p-1.5 text-slate-500 hover:text-[#186AAB] rounded-lg hover:bg-slate-100 cursor-pointer"
                              title="Edit Patient Details"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeletePatient(pat)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 cursor-pointer"
                              title="Delete Patient Permanently"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ));
                  })()}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      

      {/* ============================================================== */}
      {/* TAB 6: SCREENING TESTS ENGINE MASTER DATA (CRUD) */}
      {/* ============================================================== */}
      {activeTab === 'screeners' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div>
              <h3 className="text-lg font-bold text-slate-900 font-['Raleway',sans-serif]">
                Diagnostic Screening Engines ({assessmentsList.length})
              </h3>
              <p className="text-xs text-slate-500">
                Psychometric assessment instruments with deterministic scoring, clinical standards, and active status toggles.
              </p>
            </div>
            <button
              onClick={() => {
                setEditingAssessment({
                  code: 'SCREENER_' + Math.floor(100 + Math.random() * 900),
                  title: 'New Diagnostic Battery',
                  subtitle: 'Psychometric instrument assessing behavioral screen compulsions.',
                  clinicalStandard: 'DSM-5 / ICD-11 Behavioral Addiction Criteria',
                  targetCohort: 'Adults & Adolescents',
                  estimatedMinutes: 5,
                  scoringMethod: 'LikertSummation',
                  isActive: true
                });
                setIsAssessmentModalOpen(true);
              }}
              className="flex items-center gap-2 bg-[#186AAB] text-white px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm hover:bg-[#155b93] transition shadow-xs"
            >
              <Plus className="h-4 w-4" /> Add Screening Test
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {assessmentsList.map((test: any) => (
              <div key={test.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-[#186AAB] border border-blue-200">
                      {test.code}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      test.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                    }`}>
                      {test.isActive ? 'Active' : 'Archived'}
                    </span>
                  </div>

                  <h4 className="font-extrabold text-slate-900 text-base leading-tight font-['Raleway',sans-serif]">
                    {test.title}
                  </h4>

                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {test.subtitle || 'Psychometric clinical assessment battery.'}
                  </p>

                  <div className="pt-2 border-t border-slate-100 space-y-1 text-[11px] text-slate-500">
                    <div><strong className="text-slate-700">Clinical Standard:</strong> {test.clinicalStandard}</div>
                    <div><strong className="text-slate-700">Cohort:</strong> {test.targetCohort} &bull; <Clock className="inline h-3 w-3 mr-0.5" />{test.estimatedMinutes} min</div>
                    <div><strong className="text-slate-700">Version:</strong> v{test.version || 1} ({test.questionsCount || 10} items)</div>
                  </div>

                  <button
                    onClick={() => handleOpenQuestionsManager(test)}
                    className="w-full mt-2 flex items-center justify-center gap-1.5 py-2 px-3 bg-[#EBF3F9] hover:bg-[#186AAB] text-[#186AAB] hover:text-white rounded-xl text-xs font-bold transition shadow-2xs cursor-pointer"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>Manage Questions & Options ({test.questionsCount || 10} Items)</span>
                  </button>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <span className="text-[11px] font-bold text-slate-400">Deterministic Engine</span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        setEditingAssessment({ ...test });
                        setIsAssessmentModalOpen(true);
                      }}
                      className="p-1.5 text-slate-500 hover:text-[#186AAB] rounded-lg hover:bg-slate-100"
                      title="Edit Test"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteAssessment(test.id, test.title)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                      title="Archive Test"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 6B: THERAPY MASTER DATA (GUIDED CBT WORKBOOKS CRUD) */}
      {/* ============================================================== */}
      {activeTab === 'therapies' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div>
              <h3 className="text-lg font-bold text-slate-900 font-['Raleway',sans-serif]">
                Therapy &amp; Behavioral Workbooks Master ({therapiesList.length})
              </h3>
              <p className="text-xs text-slate-500">
                Manage guided CBT and behavioral de-addiction therapy modules that clinicians prescribe to patients post-screening.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setTherapySaveError(null);
                setEditingTherapy({
                  moduleCode: 'THERAPY_' + Math.floor(100 + Math.random() * 900),
                  title: 'New Behavioral Therapy Module',
                  description: 'Structured evidence-based digital addiction intervention.',
                  contentMarkdown: '### Clinical Exercise Overview\nDescribe key psychoeducation insights and daily practice steps for the patient.',
                  exerciseTitle: 'Daily Practice & Reflection',
                  exercisePrompt: 'What trigger or thought pattern did you apply this technique to today?',
                  order: therapiesList.length + 1,
                  isActive: true
                });
                setIsTherapyModalOpen(true);
              }}
              className="flex items-center gap-2 bg-[#186AAB] text-white px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm hover:bg-[#155b93] transition shadow-xs cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Add Therapy Module
            </button>
          </div>

          {therapiesLoadError && (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 px-5 py-3.5 text-xs text-rose-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 font-semibold">
                <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{therapiesLoadError}</span>
              </div>
              <button
                type="button"
                onClick={loadAllAdminData}
                className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-[11px] shrink-0 cursor-pointer"
              >
                Retry Load
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {therapiesList.map((therapy: any) => {
              const exInfo = parsePrimaryExercise(therapy.exercisesJson);
              return (
                <div key={therapy.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-[#186AAB] border border-blue-200">
                        {therapy.moduleCode}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        therapy.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                      }`}>
                        {therapy.isActive ? 'Active' : 'Archived'}
                      </span>
                    </div>

                    <h4 className="font-extrabold text-slate-900 text-base leading-tight font-['Raleway',sans-serif]">
                      {therapy.title}
                    </h4>

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {therapy.description}
                    </p>

                    <div className="pt-2 border-t border-slate-100 space-y-1 text-[11px] text-slate-500">
                      <div><strong className="text-slate-700">Module Sequence:</strong> #{therapy.order || 1}</div>
                      {exInfo.prompt && (
                        <div className="line-clamp-2">
                          <strong className="text-slate-700">Reflection Prompt:</strong> {exInfo.prompt}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => handleToggleTherapyStatus(therapy)}
                      className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border cursor-pointer transition ${
                        therapy.isActive
                          ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                      }`}
                    >
                      {therapy.isActive ? 'Disable' : 'Activate'}
                    </button>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          const parsed = parsePrimaryExercise(therapy.exercisesJson);
                          setTherapySaveError(null);
                          setEditingTherapy({
                            ...therapy,
                            exerciseTitle: parsed.title,
                            exercisePrompt: parsed.prompt
                          });
                          setIsTherapyModalOpen(true);
                        }}
                        className="p-1.5 text-slate-500 hover:text-[#186AAB] rounded-lg hover:bg-slate-100 cursor-pointer"
                        title="Edit Therapy Module"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteTherapy(therapy.id, therapy.title)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 cursor-pointer"
                        title="Remove Therapy Module"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB: CLINICAL LABORATORY / MEDICAL TESTS MASTER                */}
      {/* ============================================================== */}
      {activeTab === 'lab-tests' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="rounded-3xl bg-[#09234B] border-b-4 border-[#186AAB] text-white p-6 sm:p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#186AAB] px-3 py-1 text-xs font-bold text-white">
                <FlaskConical className="w-3.5 h-3.5 text-white" /> Clinical Diagnostics Catalog &amp; Fee Sharing
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-white">
                Medical &amp; Clinical Laboratory Tests ({labTestsList.length})
              </h2>
              <p className="text-xs text-white/85 leading-relaxed">
                Define clinical pathology &amp; biochemistry tests, normal/negative reference ranges, test prices (₹), and payment sharing percentages across <strong>Doctors</strong>, <strong>Diagnostic Clinic / Lab</strong>, <strong>Hospital</strong>, and <strong>Platform Fee</strong>.
              </p>
            </div>
            <button
              type="button"
              onClick={openAddLabTest}
              className="flex items-center gap-2 rounded-xl bg-white text-[#09234B] hover:bg-blue-50 px-5 py-3 text-sm font-black shadow-md transition cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4 text-[#186AAB]" />
              <span>Add Medical Lab Test</span>
            </button>
          </div>

          {labTestsLoadError && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 flex items-center justify-between gap-4 text-xs font-semibold text-rose-800">
              <span>{labTestsLoadError}</span>
              <button
                type="button"
                onClick={loadAllAdminData}
                className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold hover:bg-rose-700 cursor-pointer"
              >
                Retry Load
              </button>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-3.5">Test Code &amp; Name</th>
                    <th className="px-4 py-3.5">Dept / Sample</th>
                    <th className="px-4 py-3.5">Reference Ranges (Normal / Negative)</th>
                    <th className="px-4 py-3.5">Price (₹)</th>
                    <th className="px-4 py-3.5">Payment Sharing Split</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {labTestsList.map((test) => {
                    const docAmt = Math.round((test.priceInr * test.doctorSharePercent) / 100);
                    const labAmt = Math.round((test.priceInr * test.clinicLabSharePercent) / 100);
                    const hospAmt = Math.round((test.priceInr * test.hospitalSharePercent) / 100);
                    const platAmt = Math.round((test.priceInr * test.platformFeePercent) / 100);
                    return (
                      <tr key={test.id} className={`hover:bg-slate-50/70 ${!test.isActive ? 'opacity-60' : ''}`}>
                        <td className="px-5 py-4 max-w-xs">
                          <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-[#186AAB] border border-blue-200">
                            {test.testCode}
                          </span>
                          <div className="font-bold text-slate-900 mt-1">{test.name}</div>
                          {test.description && <div className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">{test.description}</div>}
                        </td>
                        <td className="px-4 py-4">
                          <span className="inline-block px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-bold text-[10px]">
                            {test.department}
                          </span>
                          <div className="text-[11px] text-slate-600 mt-1">{test.sampleType}</div>
                          <div className="text-[10px] text-slate-400">TAT: {test.turnaroundTime}</div>
                        </td>
                        <td className="px-4 py-4 space-y-1 max-w-xs">
                          {(test.parameters || []).slice(0, 3).map((p) => (
                            <div key={p.id} className="text-[11px] text-slate-700">
                              <strong>{p.parameterName}:</strong>{' '}
                              {p.resultType === 'Qualitative' ? (
                                <span className="font-bold text-emerald-700">{p.expectedNegativeValue || 'Negative'}</span>
                              ) : (
                                <span className="font-mono text-[#09234B]">
                                  {p.normalMin ?? '—'}–{p.normalMax ?? '—'} {p.unit}
                                </span>
                              )}
                            </div>
                          ))}
                          {(test.parameters?.length || 0) > 3 && (
                            <div className="text-[10px] font-semibold text-[#186AAB]">
                              +{test.parameters.length - 3} more parameters
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-4 font-mono font-black text-sm text-[#09234B]">
                          ₹{test.priceInr.toLocaleString('en-IN')}
                        </td>
                        <td className="px-4 py-4 space-y-0.5 text-[10px]">
                          <div>Dr: <strong>{test.doctorSharePercent}%</strong> (₹{docAmt}) &bull; Clinic/Lab: <strong>{test.clinicLabSharePercent}%</strong> (₹{labAmt})</div>
                          <div>Hospital: <strong>{test.hospitalSharePercent}%</strong> (₹{hospAmt}) &bull; Platform: <strong>{test.platformFeePercent}%</strong> (₹{platAmt})</div>
                        </td>
                        <td className="px-4 py-4">
                          <button
                            type="button"
                            onClick={() => handleToggleLabTestActive(test)}
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold border cursor-pointer ${
                              test.isActive
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-slate-100 text-slate-600 border-slate-200'
                            }`}
                          >
                            {test.isActive ? 'Active' : 'Paused'}
                          </button>
                        </td>
                        <td className="px-5 py-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditLabTest(test)}
                              className="p-2 rounded-lg bg-blue-50 text-[#186AAB] hover:bg-blue-100 cursor-pointer"
                              title="Edit test, ranges & payment split"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteLabTest(test)}
                              className="p-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                              title="Delete lab test"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Clinical Lab Technician Login Accounts */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-black text-slate-900">Clinical Laboratory Login Accounts ({labUsersList.length})</h3>
                <p className="text-xs text-slate-500">Lab technicians sign in with these credentials to access the Clinical Lab Portal, collect samples, and publish lab results.</p>
              </div>
              <button
                type="button"
                onClick={openAddLabUser}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#186AAB] hover:bg-[#13548a] text-white px-4 py-2 text-xs font-bold shadow-xs transition cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" /> Add Clinical Lab Login
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50/70 border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-3">Lab Name / Staff</th>
                    <th className="px-4 py-3">Login Email (Username)</th>
                    <th className="px-4 py-3">Phone</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {labUsersList.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3 font-bold text-slate-900">{u.displayName}</td>
                      <td className="px-4 py-3 font-mono text-[#186AAB] font-bold">{u.email}</td>
                      <td className="px-4 py-3 font-mono text-slate-600">{u.phoneNumber || '—'}</td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => handleToggleLabUserActive(u)}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold border cursor-pointer ${
                            u.isEnabled ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'
                          }`}
                        >
                          {u.isEnabled ? 'Active' : 'Disabled'}
                        </button>
                      </td>
                      <td className="px-5 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditLabUser(u)}
                            className="p-1.5 rounded-lg bg-blue-50 text-[#186AAB] hover:bg-blue-100 cursor-pointer"
                            title="Edit Lab login & reset password"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteLabUser(u)}
                            className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                            title="Delete Lab login"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {labUsersList.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-5 py-6 text-center text-slate-400">
                        Default seeded login: <strong className="font-mono text-slate-700">lab@phonedetox.org</strong> (refresh or add custom lab accounts above).
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 7: AUDIT LOGS */}
      {/* ============================================================== */}
      {activeTab === 'audit' && (
        <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-lg font-bold text-slate-900 font-['Raleway',sans-serif]">
                System Audit Logs (Immutable HIPAA & DPDP Trail)
              </h3>
              <p className="text-xs text-slate-500">
                All administrative and clinical modifications are stamped with deterministic timestamp and actor identity.
              </p>
            </div>
            <span className="text-xs font-semibold text-slate-400">Total Entries: {auditLogs.length}</span>
          </div>

          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 uppercase font-bold text-[10px]">
                  <th className="py-2">Timestamp (UTC)</th>
                  <th>Action</th>
                  <th>Entity</th>
                  <th>Entity ID</th>
                  <th>IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {auditLogs.length > 0 ? (
                  auditLogs.map(log => (
                    <tr key={log.id} className="hover:bg-slate-50">
                      <td className="py-2.5 font-mono text-[11px] text-slate-500">{new Date(log.date).toISOString()}</td>
                      <td className="font-bold text-[#186AAB]">{log.action}</td>
                      <td>{log.entityName}</td>
                      <td className="font-mono text-slate-400">{log.entityId || 'N/A'}</td>
                      <td className="font-mono text-slate-500">{log.ipAddress || '127.0.0.1'}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-4 text-center text-slate-400">
                      Audit logs active. All operations logged deterministically.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB: REGISTRATION APPROVALS & ADMIN EMAIL SMTP CONFIG */}
      {/* ============================================================== */}
      {activeTab === 'email-approvals' && (
        <div className="space-y-8 animate-in fade-in">
          {/* 1. Pending Patient Registration Approvals */}
          <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#EAF3FC] text-[#1672B9] flex items-center justify-center">
                  <UserCheck className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 font-['Raleway',sans-serif]">
                    Pending Patient Registration Approvals ({pendingRegistrations.length})
                  </h3>
                  <p className="text-xs text-slate-500">
                    Review newly registered accounts after Email OTP verification and approve or reject clinic access.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 self-start">
                {pendingRegistrations.length > 0 && (
                  <button
                    type="button"
                    onClick={handleApproveAllRegistrations}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Approve All ({pendingRegistrations.length})
                  </button>
                )}
                <button
                  type="button"
                  onClick={loadAllAdminData}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Refresh Queue
                </button>
              </div>
            </div>

            {pendingRegistrations.length === 0 ? (
              <div className="rounded-2xl bg-slate-50 border border-dashed border-slate-200 p-8 text-center text-xs text-slate-500">
                No patient registrations are currently waiting for verification or approval.
              </div>
            ) : (
              <div className="overflow-x-auto text-xs">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold text-[10px]">
                      <th className="py-3 px-4">Applicant</th>
                      <th>Cohort &amp; Gender</th>
                      <th>Email Verification</th>
                      <th>Approval Status</th>
                      <th>Registered On</th>
                      <th className="text-right px-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {pendingRegistrations.map((reg: any) => (
                      <tr key={reg.id} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-slate-900 text-sm">{reg.displayName}</div>
                          <div className="text-[11px] font-mono text-slate-500">{reg.email}</div>
                          {reg.phoneNumber && (
                            <div className="text-[10px] text-slate-400">{reg.phoneNumber}</div>
                          )}
                        </td>
                        <td>
                          <span className="px-2 py-0.5 rounded bg-blue-50 text-[#1672B9] font-bold text-[11px]">
                            {reg.cohort}
                          </span>
                          <div className="text-[10px] text-slate-400 mt-0.5">{reg.genderIdentity || "Other's"}</div>
                        </td>
                        <td>
                          {reg.isEmailVerified ? (
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                              ✓ OTP Verified
                            </span>
                          ) : (
                            <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px]">
                              Awaiting Email OTP
                            </span>
                          )}
                        </td>
                        <td>
                          <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 font-bold text-[10px]">
                            {reg.status}
                          </span>
                        </td>
                        <td className="text-[11px] text-slate-500">
                          {reg.createdAtUtc ? new Date(reg.createdAtUtc).toLocaleString() : '—'}
                        </td>
                        <td className="text-right px-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => handleApproveRegistration(reg)}
                              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] cursor-pointer shadow-xs"
                            >
                              Approve &amp; Activate
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRejectRegistration(reg)}
                              className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-[11px] cursor-pointer"
                            >
                              Reject
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* 2. Admin Outbound Email (SMTP) & Verification Policy Configuration */}
          <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#09234B] text-[#E5B54A] flex items-center justify-center">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 font-['Raleway',sans-serif]">
                    Admin Email (SMTP) Configuration &amp; Verification Policy
                  </h3>
                  <p className="text-xs text-slate-500">
                    Configure the Admin sender email ID and SMTP gateway that triggers OTP verification emails and approval alerts.
                  </p>
                </div>
              </div>
              <span className={`px-3 py-1 rounded-full text-[11px] font-bold border ${
                emailConfig.isSmtpConfigured
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}>
                {emailConfig.isSmtpConfigured ? 'SMTP Live & Active' : 'SMTP Password Pending (Dev OTP Mode)'}
              </span>
            </div>

            {/* Instant OTP Enable / Disable Switch Banner */}
            <div className={`rounded-2xl p-4 sm:p-5 border flex flex-col md:flex-row md:items-center justify-between gap-4 ${
              emailConfig.requireEmailOtp !== false
                ? 'bg-[#EAF3FC]/60 border-[#1672B9]/25'
                : 'bg-emerald-50 border-emerald-200'
            }`}>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-extrabold text-slate-900">Email OTP Verification Mode</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                    emailConfig.requireEmailOtp !== false
                      ? 'bg-[#1672B9] text-white'
                      : 'bg-emerald-600 text-white'
                  }`}>
                    {emailConfig.requireEmailOtp !== false ? 'Enabled' : 'Disabled • Auto-Approve Active'}
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  {emailConfig.requireEmailOtp !== false
                    ? 'Patients must enter a 6-digit OTP email code to activate their account.'
                    : 'OTP verification is OFF. Registered users are approved automatically and logged in immediately without email dependency.'}
                </p>
              </div>
              <button
                type="button"
                disabled={savingEmailConfig}
                onClick={() => handleToggleOtpPolicy(emailConfig.requireEmailOtp === false)}
                className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition cursor-pointer shadow-sm shrink-0 disabled:opacity-50 ${
                  emailConfig.requireEmailOtp !== false
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    : 'bg-[#09234B] hover:bg-[#123972] text-white'
                }`}
              >
                {emailConfig.requireEmailOtp !== false ? (
                  <>
                    <ToggleLeft className="w-4 h-4" />
                    <span>Disable OTP (Auto-Approve Users)</span>
                  </>
                ) : (
                  <>
                    <ToggleRight className="w-4 h-4" />
                    <span>Enable OTP Verification</span>
                  </>
                )}
              </button>
            </div>

            {/* Quick SMTP Presets */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-bold text-slate-600">Quick SMTP Presets:</span>
              <button
                type="button"
                onClick={() => setEmailConfig((p: any) => ({ ...p, smtpHost: 'smtp.gmail.com', smtpPort: 587, enableSsl: true }))}
                className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 font-semibold text-slate-800 cursor-pointer"
              >
                Gmail (smtp.gmail.com:587)
              </button>
              <button
                type="button"
                onClick={() => setEmailConfig((p: any) => ({ ...p, smtpHost: 'smtp.office365.com', smtpPort: 587, enableSsl: true }))}
                className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 font-semibold text-slate-800 cursor-pointer"
              >
                Microsoft 365 / Outlook (587)
              </button>
              <button
                type="button"
                onClick={() => setEmailConfig((p: any) => ({ ...p, smtpHost: 'smtp.zoho.in', smtpPort: 587, enableSsl: true }))}
                className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 font-semibold text-slate-800 cursor-pointer"
              >
                Zoho Mail India (587)
              </button>
              <button
                type="button"
                onClick={() => setEmailConfig((p: any) => ({ ...p, smtpHost: 'smtp-relay.brevo.com', smtpPort: 2525, enableSsl: true }))}
                className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 font-semibold text-slate-800 cursor-pointer"
              >
                Brevo SMTP Relay (2525)
              </button>
            </div>

            <form onSubmit={handleSaveEmailConfig} className="space-y-5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Admin Sender Email ID (Triggers OTP)</label>
                  <input
                    type="email"
                    required
                    value={emailConfig.fromEmail || ''}
                    onChange={(e) => setEmailConfig({ ...emailConfig, fromEmail: e.target.value })}
                    placeholder="care@phonedetox.org"
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Sender Display Name</label>
                  <input
                    type="text"
                    value={emailConfig.fromName || ''}
                    onChange={(e) => setEmailConfig({ ...emailConfig, fromName: e.target.value })}
                    placeholder="PhoneDeAddict Clinic"
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Admin Approval Alert Email</label>
                  <input
                    type="email"
                    value={emailConfig.adminNotificationEmail || ''}
                    onChange={(e) => setEmailConfig({ ...emailConfig, adminNotificationEmail: e.target.value })}
                    placeholder="admin@phonedetox.org"
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="lg:col-span-2">
                  <label className="font-semibold text-slate-700 block mb-1">SMTP Host</label>
                  <input
                    type="text"
                    value={emailConfig.smtpHost || ''}
                    onChange={(e) => setEmailConfig({ ...emailConfig, smtpHost: e.target.value })}
                    placeholder="smtp.gmail.com"
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">SMTP Port</label>
                  <input
                    type="number"
                    value={emailConfig.smtpPort || 587}
                    onChange={(e) => setEmailConfig({ ...emailConfig, smtpPort: parseInt(e.target.value) || 587 })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-mono font-bold"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={emailConfig.enableSsl !== false}
                      onChange={(e) => setEmailConfig({ ...emailConfig, enableSsl: e.target.checked })}
                      className="rounded text-[#1672B9] h-4 w-4"
                    />
                    <span>Enable STARTTLS / SSL</span>
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">SMTP Username (usually same as Admin Sender Email)</label>
                  <input
                    type="text"
                    value={emailConfig.smtpUsername || ''}
                    onChange={(e) => setEmailConfig({ ...emailConfig, smtpUsername: e.target.value })}
                    placeholder={emailConfig.fromEmail || 'care@phonedetox.org'}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">SMTP Password / App Password</label>
                  <input
                    type="password"
                    value={emailConfig.smtpPassword || ''}
                    onChange={(e) => setEmailConfig({ ...emailConfig, smtpPassword: e.target.value })}
                    placeholder={emailConfig.hasPassword ? '•••••••• (Saved — enter only to replace)' : 'Enter SMTP / Gmail App Password'}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-mono"
                  />
                </div>
              </div>

              {/* Onboarding Gate Switches */}
              <div className="space-y-3 p-4 rounded-2xl bg-[#EAF3FC]/60 border border-[#1672B9]/20">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={emailConfig.requireEmailOtp !== false}
                      onChange={(e) => setEmailConfig({
                        ...emailConfig,
                        requireEmailOtp: e.target.checked,
                        ...(e.target.checked ? {} : { requireAdminApproval: false })
                      })}
                      className="mt-0.5 rounded text-[#1672B9] h-4 w-4"
                    />
                    <div>
                      <span className="font-bold text-slate-900 block">Require Email OTP on Patient Registration</span>
                      <span className="text-[11px] text-slate-600">When OFF, newly registered users skip OTP verification and get approved automatically.</span>
                    </div>
                  </label>

                  <label className={`flex items-start gap-2.5 ${emailConfig.requireEmailOtp === false ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}>
                    <input
                      type="checkbox"
                      disabled={emailConfig.requireEmailOtp === false}
                      checked={emailConfig.requireEmailOtp !== false && emailConfig.requireAdminApproval !== false}
                      onChange={(e) => setEmailConfig({ ...emailConfig, requireAdminApproval: e.target.checked })}
                      className="mt-0.5 rounded text-[#1672B9] h-4 w-4"
                    />
                    <div>
                      <span className="font-bold text-slate-900 block">Require Admin Approval After OTP Verification</span>
                      <span className="text-[11px] text-slate-600">
                        {emailConfig.requireEmailOtp === false
                          ? 'Bypassed automatically while Email OTP is OFF — new users are active immediately.'
                          : 'Verified patients wait in Pending Approvals until Admin approves their account.'}
                      </span>
                    </div>
                  </label>
                </div>

                {emailConfig.requireEmailOtp === false && (
                  <div className="rounded-xl bg-emerald-100/80 border border-emerald-300 px-3 py-2 text-[11px] font-bold text-emerald-900">
                    Auto-Approval Mode Active: Email OTP &amp; manual approval gates are turned off. New patient registrations activate immediately upon signup.
                  </div>
                )}
              </div>

              {emailTestStatus && (
                <div className={`rounded-xl p-3 font-semibold border ${
                  emailTestStatus.ok
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-rose-50 border-rose-200 text-rose-700'
                }`}>
                  {emailTestStatus.msg}
                </div>
              )}

              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-3 border-t border-slate-100">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="email"
                    value={testEmailTarget}
                    onChange={(e) => setTestEmailTarget(e.target.value)}
                    placeholder="Test recipient email..."
                    className="p-2.5 rounded-xl border border-slate-300 font-mono w-64"
                  />
                  <button
                    type="button"
                    onClick={handleSendTestEmail}
                    disabled={sendingTestEmail || !testEmailTarget.trim()}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5 text-[#1672B9]" />
                    <span>{sendingTestEmail ? 'Sending Test...' : 'Send Test OTP Email'}</span>
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={savingEmailConfig}
                  className="px-6 py-2.5 rounded-xl bg-[#1672B9] hover:bg-[#125ea0] text-white font-bold shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{savingEmailConfig ? 'Saving...' : 'Save Email Config & Policy'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB: REVENUE SHARING MANAGEMENT                                */}
      {/* ============================================================== */}
      {activeTab === 'revenue' && (() => {
        const activeRules = revenueRules.filter(r => r.isActive);
        const consultPctTotal = activeRules
          .filter(r => r.allocationType === 'Percentage' && (r.serviceScope === 'Consultation' || r.serviceScope === 'All'))
          .reduce((s, r) => s + r.shareValue, 0);
        const testPctTotal = activeRules
          .filter(r => r.allocationType === 'Percentage' && (r.serviceScope === 'DiagnosticTest' || r.serviceScope === 'All'))
          .reduce((s, r) => s + r.shareValue, 0);
        const simSummary = calculateRevenueBreakdown(revenueRules, {
          consultationGross: simConsultFee,
          diagnosticTestGross: simDiagnosticFee,
          therapyGross: simTherapyFee,
          consultationCount: simConsultFee > 0 ? 1 : 0,
          diagnosticTestCount: simDiagnosticFee > 0 ? 1 : 0,
          therapyCount: simTherapyFee > 0 ? 1 : 0
        });

        return (
          <div className="space-y-6 animate-in fade-in">
            {/* Banner Header */}
            <div className="rounded-3xl bg-[#09234B] border-b-4 border-[#186AAB] text-white p-6 sm:p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#186AAB] px-3 py-1 text-xs font-bold text-white">
                  <CreditCard className="w-3.5 h-3.5 text-white" /> Financial Split, Govt/NGO Schemes &amp; Settlements
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-white">
                  Revenue Sharing &amp; Free Scheme Subsidies
                </h2>
                <p className="text-xs text-white/85 leading-relaxed">
                  Configure paid revenue splits across <strong>Doctors</strong>, <strong>Hospital</strong>, <strong>Diagnostic Centres (Tests)</strong> &amp; <strong>Platform Fees</strong>, AND define <strong>Govt / NGO Free Care Schemes</strong> with patient waiver % and sponsor reimbursement splits.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={openAddScheme}
                  className="flex items-center gap-2 rounded-xl bg-[#186AAB] hover:bg-[#145891] text-white px-4 py-2.5 text-xs font-black shadow-md transition cursor-pointer"
                >
                  <HeartHandshake className="w-4 h-4" />
                  <span>Add Govt / NGO Scheme</span>
                </button>
                <button
                  type="button"
                  onClick={openAddRevenueRule}
                  className="flex items-center gap-2 rounded-xl bg-white text-[#09234B] hover:bg-blue-50 px-4 py-2.5 text-xs font-black shadow-md transition cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-[#186AAB]" />
                  <span>Add Paid Share Rule</span>
                </button>
              </div>
            </div>

            {/* Sub-Navigation Pills */}
            <div className="flex flex-wrap items-center gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-xs text-xs font-bold">
              <button
                type="button"
                onClick={() => setRevenueSubTab('rules')}
                className={`px-4 py-2 rounded-xl transition cursor-pointer ${
                  revenueSubTab === 'rules'
                    ? 'bg-[#09234B] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Standard Paid Revenue Splits ({revenueRules.length})
              </button>
              <button
                type="button"
                onClick={() => setRevenueSubTab('schemes')}
                className={`px-4 py-2 rounded-xl transition cursor-pointer ${
                  revenueSubTab === 'schemes'
                    ? 'bg-[#09234B] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Govt / NGO Free Schemes &amp; Shares ({schemesList.length})
              </button>
              <button
                type="button"
                onClick={() => setRevenueSubTab('approvals')}
                className={`px-4 py-2 rounded-xl transition cursor-pointer ${
                  revenueSubTab === 'approvals'
                    ? 'bg-[#09234B] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Approved Scheme Patients ({schemeApprovalsList.filter(a => a.approvalStatus === 'Approved').length})
              </button>
            </div>

            {revenueLoadError && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 flex items-center justify-between gap-4 text-xs font-semibold text-rose-800">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{revenueLoadError}</span>
                </div>
                <button
                  type="button"
                  onClick={loadAllAdminData}
                  className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold hover:bg-rose-700 cursor-pointer shrink-0"
                >
                  Retry Load
                </button>
              </div>
            )}

            {/* Split Health & Validation Summary */}
            {revenueSubTab === 'rules' && (
            <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Consultation Split Total (%)</div>
                <div className="flex items-baseline justify-between">
                  <span className={`text-2xl font-black font-mono ${consultPctTotal > 100 ? 'text-rose-600' : 'text-[#09234B]'}`}>
                    {consultPctTotal}%
                  </span>
                  <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                    consultPctTotal === 100
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : consultPctTotal > 100
                      ? 'bg-rose-50 text-rose-700 border border-rose-200'
                      : 'bg-blue-50 text-[#186AAB] border border-blue-200'
                  }`}>
                    {consultPctTotal === 100 ? '100% Balanced' : consultPctTotal > 100 ? 'Over 100% Allocated' : `${100 - consultPctTotal}% Clinic Unallocated`}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">Sum of active percentage rules for Consultation + All scopes.</p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Diagnostic Test Split Total (%)</div>
                <div className="flex items-baseline justify-between">
                  <span className={`text-2xl font-black font-mono ${testPctTotal > 100 ? 'text-rose-600' : 'text-[#09234B]'}`}>
                    {testPctTotal}%
                  </span>
                  <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                    testPctTotal === 100
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : testPctTotal > 100
                      ? 'bg-rose-50 text-rose-700 border border-rose-200'
                      : 'bg-amber-50 text-amber-800 border border-amber-200'
                  }`}>
                    {testPctTotal === 100 ? '100% Balanced' : testPctTotal > 100 ? 'Over 100% Allocated' : `${100 - testPctTotal}% Retained`}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">Sum of active percentage rules for Diagnostic Tests + All scopes.</p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Active Sharing Partners</div>
                <div className="flex items-baseline justify-between">
                  <span className="text-2xl font-black font-mono text-[#09234B]">
                    {activeRules.length} <span className="text-sm font-bold text-slate-400">/ {revenueRules.length} rules</span>
                  </span>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                    Doctors · Hospital · Labs · Platform
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">Toggle rules Active/Inactive anytime without deleting history.</p>
              </div>
            </div>

            {/* Rules Management Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-black text-slate-900">Configured Revenue Sharing Matrix</h3>
                  <p className="text-xs text-slate-500">Manage partner percentages, flat per-transaction payouts, and service applicability.</p>
                </div>
                <button
                  type="button"
                  onClick={openAddRevenueRule}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#186AAB] hover:bg-[#13548a] text-white px-3.5 py-2 text-xs font-bold shadow-xs transition cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Share Rule
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/70 border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="px-5 py-3.5">Rule &amp; Notes</th>
                      <th className="px-4 py-3.5">Stakeholder</th>
                      <th className="px-4 py-3.5">Partner Entity</th>
                      <th className="px-4 py-3.5">Applies To</th>
                      <th className="px-4 py-3.5">Share Rate</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {revenueRules.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-6 py-10 text-center text-slate-500">
                          No revenue sharing rules found. Click <strong>Add Revenue Share Rule</strong> to create one.
                        </td>
                      </tr>
                    ) : (
                      revenueRules.map((rule) => {
                        const meta = STAKEHOLDER_META[rule.stakeholderType] || STAKEHOLDER_META.Other;
                        return (
                          <tr key={rule.id} className={`hover:bg-slate-50/70 transition ${!rule.isActive ? 'opacity-60' : ''}`}>
                            <td className="px-5 py-4 max-w-xs">
                              <div className="font-bold text-slate-900">{rule.name}</div>
                              {rule.notes && <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">{rule.notes}</div>}
                            </td>
                            <td className="px-4 py-4">
                              <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold border ${meta.badgeClass}`}>
                                {meta.label}
                              </span>
                            </td>
                            <td className="px-4 py-4 font-semibold text-slate-700">
                              {rule.partnerName || rule.name}
                            </td>
                            <td className="px-4 py-4">
                              <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold text-[11px]">
                                {SCOPE_LABELS[rule.serviceScope] || rule.serviceScope}
                              </span>
                            </td>
                            <td className="px-4 py-4 font-mono font-black text-sm text-[#09234B]">
                              {rule.allocationType === 'FixedAmount'
                                ? `₹${Number(rule.shareValue).toLocaleString('en-IN')} flat`
                                : `${rule.shareValue}%`}
                            </td>
                            <td className="px-4 py-4">
                              <button
                                type="button"
                                onClick={() => handleToggleRevenueRuleActive(rule)}
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer transition border ${
                                  rule.isActive
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                    : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                                }`}
                                title="Click to toggle active/inactive"
                              >
                                <Power className="w-3 h-3" />
                                {rule.isActive ? 'Active' : 'Inactive'}
                              </button>
                            </td>
                            <td className="px-5 py-4 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => openEditRevenueRule(rule)}
                                  className="p-2 rounded-lg text-[#186AAB] bg-blue-50 hover:bg-blue-100 transition cursor-pointer"
                                  title="Edit share rule"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteRevenueRule(rule)}
                                  className="p-2 rounded-lg text-rose-600 bg-rose-50 hover:bg-rose-100 transition cursor-pointer"
                                  title="Delete share rule"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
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

            {/* Live Settlement Simulator */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#186AAB] flex items-center justify-center">
                    <Calculator className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-900">Live Revenue Distribution Simulator</h3>
                    <p className="text-xs text-slate-500">Test how active rules distribute a real consultation, diagnostic test &amp; therapy invoice.</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <label className="flex items-center gap-1.5 font-semibold text-slate-700">
                    Consultation (₹):
                    <input
                      type="number"
                      min={0}
                      value={simConsultFee}
                      onChange={e => setSimConsultFee(Math.max(0, Number(e.target.value) || 0))}
                      className="w-24 rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono font-bold text-slate-900"
                    />
                  </label>
                  <label className="flex items-center gap-1.5 font-semibold text-slate-700">
                    Diagnostic Tests (₹):
                    <input
                      type="number"
                      min={0}
                      value={simDiagnosticFee}
                      onChange={e => setSimDiagnosticFee(Math.max(0, Number(e.target.value) || 0))}
                      className="w-24 rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono font-bold text-slate-900"
                    />
                  </label>
                  <label className="flex items-center gap-1.5 font-semibold text-slate-700">
                    Therapy (₹):
                    <input
                      type="number"
                      min={0}
                      value={simTherapyFee}
                      onChange={e => setSimTherapyFee(Math.max(0, Number(e.target.value) || 0))}
                      className="w-24 rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono font-bold text-slate-900"
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
                <div className="rounded-xl border border-slate-200 border-l-4 border-l-[#1672B9] bg-slate-50/70 p-4">
                  <div className="text-[10px] font-bold uppercase text-slate-500">Doctors Payout</div>
                  <div className="text-lg font-black font-mono text-[#09234B] mt-1">₹{simSummary.byStakeholder.Doctor.toLocaleString('en-IN')}</div>
                </div>
                <div className="rounded-xl border border-slate-200 border-l-4 border-l-indigo-600 bg-slate-50/70 p-4">
                  <div className="text-[10px] font-bold uppercase text-slate-500">Hospital / Clinic</div>
                  <div className="text-lg font-black font-mono text-[#09234B] mt-1">₹{simSummary.byStakeholder.Hospital.toLocaleString('en-IN')}</div>
                </div>
                <div className="rounded-xl border border-slate-200 border-l-4 border-l-amber-500 bg-slate-50/70 p-4">
                  <div className="text-[10px] font-bold uppercase text-slate-500">Diagnostic Centres</div>
                  <div className="text-lg font-black font-mono text-[#09234B] mt-1">₹{simSummary.byStakeholder.DiagnosticCentre.toLocaleString('en-IN')}</div>
                </div>
                <div className="rounded-xl border border-slate-200 border-l-4 border-l-[#09234B] bg-slate-50/70 p-4">
                  <div className="text-[10px] font-bold uppercase text-slate-500">Platform Fee</div>
                  <div className="text-lg font-black font-mono text-[#09234B] mt-1">₹{simSummary.byStakeholder.PlatformFee.toLocaleString('en-IN')}</div>
                </div>
                <div className={`rounded-xl border p-4 ${simSummary.netClinicRetained < 0 ? 'border-rose-300 bg-rose-50' : 'border-emerald-200 bg-emerald-50/60'}`}>
                  <div className="text-[10px] font-bold uppercase text-slate-500">Gross: ₹{simSummary.grossTotal.toLocaleString('en-IN')}</div>
                  <div className={`text-sm font-black font-mono mt-1 ${simSummary.netClinicRetained < 0 ? 'text-rose-700' : 'text-emerald-800'}`}>
                    {simSummary.netClinicRetained >= 0
                      ? `Unallocated: ₹${simSummary.netClinicRetained.toLocaleString('en-IN')}`
                      : `Over-split: -₹${Math.abs(simSummary.netClinicRetained).toLocaleString('en-IN')}`}
                  </div>
                </div>
              </div>
            </div>
            </div>
            )}

            {/* SUB-TAB 2: GOVT & NGO FREE SCHEMES + SHARING PERCENTAGES */}
            {revenueSubTab === 'schemes' && (
              <div className="space-y-6">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                  <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-black text-slate-900">Govt, NGO &amp; Welfare Free Care Schemes</h3>
                      <p className="text-xs text-slate-500">Define patient subsidy (e.g., 100% Free), sponsor payment %, and how reimbursed funds split across Doctors, Hospital, Diagnostic Centres &amp; Platform Fee.</p>
                    </div>
                    <button
                      type="button"
                      onClick={openAddScheme}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#186AAB] hover:bg-[#13548a] text-white px-4 py-2 text-xs font-bold shadow-xs transition cursor-pointer shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Govt / NGO Scheme
                    </button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 p-5">
                    {schemesList.map((scheme) => {
                      const catMeta = SCHEME_CATEGORY_META[scheme.category] || SCHEME_CATEGORY_META.GovtScheme;
                      const shareSum = Math.round((scheme.doctorSharePercent + scheme.hospitalSharePercent + scheme.diagnosticCentreSharePercent + scheme.platformFeePercent) * 100) / 100;
                      const preview = calculateSchemeCoverage(scheme, 1500);
                      return (
                        <div key={scheme.id} className={`rounded-2xl border p-5 space-y-4 transition ${scheme.isActive ? 'border-slate-200 bg-white shadow-xs' : 'border-slate-200 bg-slate-50 opacity-70'}`}>
                          <div className="flex items-start justify-between gap-3">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${catMeta.badgeClass}`}>
                                  {catMeta.label}
                                </span>
                                <span className="font-mono text-[11px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                                  {scheme.schemeCode}
                                </span>
                                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-black">
                                  {scheme.patientSubsidyPercent}% Patient Waiver
                                </span>
                              </div>
                              <h4 className="font-black text-slate-900 text-sm">{scheme.name}</h4>
                              <p className="text-[11px] text-slate-500 font-medium">Sponsor: {scheme.sponsorOrganization}</p>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleToggleSchemeActive(scheme)}
                                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border cursor-pointer ${scheme.isActive ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-200 text-slate-600 border-slate-300'}`}
                              >
                                {scheme.isActive ? 'Active' : 'Paused'}
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditScheme(scheme)}
                                className="p-1.5 rounded-lg bg-blue-50 text-[#186AAB] hover:bg-blue-100 cursor-pointer"
                                title="Edit scheme & percentages"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteScheme(scheme)}
                                className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                                title="Delete scheme"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Reimbursement & Stakeholder Share Breakdown */}
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                            <div className="rounded-xl bg-slate-50 border border-slate-200 p-2">
                              <div className="text-[10px] font-bold text-slate-500">Doctor Share</div>
                              <div className="text-sm font-black font-mono text-[#1672B9]">{scheme.doctorSharePercent}%</div>
                              <div className="text-[10px] text-slate-400">₹{preview.doctorPayout} / ₹1.5k</div>
                            </div>
                            <div className="rounded-xl bg-slate-50 border border-slate-200 p-2">
                              <div className="text-[10px] font-bold text-slate-500">Hospital</div>
                              <div className="text-sm font-black font-mono text-indigo-700">{scheme.hospitalSharePercent}%</div>
                              <div className="text-[10px] text-slate-400">₹{preview.hospitalPayout} / ₹1.5k</div>
                            </div>
                            <div className="rounded-xl bg-slate-50 border border-slate-200 p-2">
                              <div className="text-[10px] font-bold text-slate-500">Diagnostic</div>
                              <div className="text-sm font-black font-mono text-amber-700">{scheme.diagnosticCentreSharePercent}%</div>
                              <div className="text-[10px] text-slate-400">₹{preview.diagnosticCentrePayout} / ₹1.5k</div>
                            </div>
                            <div className="rounded-xl bg-slate-50 border border-slate-200 p-2">
                              <div className="text-[10px] font-bold text-slate-500">Platform Fee</div>
                              <div className="text-sm font-black font-mono text-[#09234B]">{scheme.platformFeePercent}%</div>
                              <div className="text-[10px] text-slate-400">₹{preview.platformFeePayout} / ₹1.5k</div>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-[11px] text-slate-600">
                            <div>
                              Sponsor Pays: <strong className="text-[#09234B]">{scheme.sponsorPaymentPercent}%</strong>
                              {scheme.maxCoverageCapInr > 0 && <span> (Cap ₹{scheme.maxCoverageCapInr.toLocaleString('en-IN')})</span>}
                              {' · '}Split Total: <strong className={shareSum === 100 ? 'text-emerald-700' : 'text-amber-700'}>{shareSum}%</strong>
                            </div>
                            <button
                              type="button"
                              onClick={() => openApprovePatientForScheme(undefined, scheme.id)}
                              className="inline-flex items-center gap-1 font-bold text-[#186AAB] hover:underline cursor-pointer"
                            >
                              <UserCheck className="w-3.5 h-3.5" /> Enroll Patient ({scheme.approvedPatientsCount ?? 0})
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* SUB-TAB 3: APPROVED PATIENT SCHEME BENEFICIARIES */}
            {revenueSubTab === 'approvals' && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-black text-slate-900">Scheme-Approved Patients &amp; Beneficiaries</h3>
                    <p className="text-xs text-slate-500">Approved patients automatically unlock their Scheme discount / ₹0 Free booking at consultation checkout.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openApprovePatientForScheme()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#186AAB] hover:bg-[#13548a] text-white px-4 py-2 text-xs font-bold shadow-xs transition cursor-pointer shrink-0"
                  >
                    <UserCheck className="w-3.5 h-3.5" /> Approve Patient Under Scheme
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50/70 border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        <th className="px-5 py-3">Patient</th>
                        <th className="px-4 py-3">Approved Scheme</th>
                        <th className="px-4 py-3">Beneficiary / Card ID</th>
                        <th className="px-4 py-3">Waiver</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-5 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {schemeApprovalsList.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-6 py-10 text-center text-slate-500">
                            No patients enrolled under any Govt or NGO scheme yet. Click <strong>Approve Patient Under Scheme</strong> to grant free or subsidized access.
                          </td>
                        </tr>
                      ) : (
                        schemeApprovalsList.map((app) => (
                          <tr key={app.id} className="hover:bg-slate-50/70">
                            <td className="px-5 py-3.5">
                              <div className="font-bold text-slate-900">{app.patientName}</div>
                              <div className="text-[11px] text-slate-500">{app.patientEmail}</div>
                            </td>
                            <td className="px-4 py-3.5">
                              <div className="font-bold text-[#09234B]">{app.schemeName}</div>
                              <div className="text-[10px] font-mono text-slate-500">{app.schemeCode}</div>
                            </td>
                            <td className="px-4 py-3.5 font-mono font-bold text-slate-700">{app.beneficiaryIdNumber}</td>
                            <td className="px-4 py-3.5 font-bold text-emerald-700">{app.patientSubsidyPercent ?? 100}% Off</td>
                            <td className="px-4 py-3.5">
                              <button
                                type="button"
                                onClick={() => handleToggleApprovalStatus(app)}
                                className={`px-2.5 py-1 rounded-full text-[10px] font-bold border cursor-pointer ${
                                  app.approvalStatus === 'Approved'
                                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                    : 'bg-rose-50 text-rose-700 border-rose-200'
                                }`}
                              >
                                {app.approvalStatus}
                              </button>
                            </td>
                            <td className="px-5 py-3.5 text-right">
                              <button
                                type="button"
                                onClick={() => handleDeleteApproval(app)}
                                className="p-2 rounded-lg text-rose-600 bg-rose-50 hover:bg-rose-100 cursor-pointer"
                                title="Remove approval"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* ============================================================== */}
      {/* TAB: FEATURE & PAYMENT VISIBILITY CONTROLS (NGO TIE-UPS)       */}
      {/* ============================================================== */}
      {activeTab === 'visibility' && (
        <div className="space-y-8 animate-in fade-in">
          
          {/* Section Header */}
          <div className="rounded-3xl bg-[#262F36] border-b-4 border-[#186AAB] text-white p-6 sm:p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#186AAB] px-3 py-1 text-xs font-bold text-white">
                <Settings2 className="w-3.5 h-3.5 text-white" /> Platform Governance & Gateway Controls
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-white">
                Visible & Hiding Options Management
              </h2>
              <p className="text-xs text-white/90 leading-relaxed">
                Customize which payment channels, NGO free services, and platform modules are visible or hidden to patients and visitors across the website.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setVisibilitySettings(defaultVisibilitySettings);
                  savePlatformVisibility(defaultVisibilitySettings);
                  showToast('✓ Platform visibility restored to default settings.');
                }}
                className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-white" />
                <span>Restore Defaults</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  savePlatformVisibility(visibilitySettings);
                  showToast('✓ Feature visibility & NGO tie-up settings successfully published!');
                }}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow-md cursor-pointer"
              >
                <Save className="w-4 h-4 text-white" />
                <span>Save & Publish Changes</span>
              </button>
            </div>
          </div>

          {/* 1. Payment Gateway Channels Visibility */}
          <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-[#186AAB]" /> Payment Gateway Channels (Show / Hide)
                </h3>
                <p className="text-xs text-slate-500">
                  Enable or disable individual payment methods in the checkout modal. Hidden options will immediately disappear from the patient checkout experience.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              
              {/* UPI */}
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-700">
                    <QrCode className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-bold text-xs text-slate-900 block">UPI & Dynamic QR Code</span>
                    <span className="text-[11px] text-slate-500">GPay, PhonePe, Paytm, BHIM</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setVisibilitySettings({ ...visibilitySettings, showUpiPayment: !visibilitySettings.showUpiPayment })}
                  className={`p-1.5 rounded-xl font-bold text-xs transition cursor-pointer flex items-center gap-1 ${
                    visibilitySettings.showUpiPayment
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {visibilitySettings.showUpiPayment ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  <span>{visibilitySettings.showUpiPayment ? 'Visible' : 'Hidden'}</span>
                </button>
              </div>

              {/* Debit & Credit Cards */}
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-bold text-xs text-slate-900 block">Debit & Credit Cards</span>
                    <span className="text-[11px] text-slate-500">Visa, Mastercard, RuPay</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setVisibilitySettings({ ...visibilitySettings, showCardPayment: !visibilitySettings.showCardPayment })}
                  className={`p-1.5 rounded-xl font-bold text-xs transition cursor-pointer flex items-center gap-1 ${
                    visibilitySettings.showCardPayment
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {visibilitySettings.showCardPayment ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  <span>{visibilitySettings.showCardPayment ? 'Visible' : 'Hidden'}</span>
                </button>
              </div>

              {/* Net Banking */}
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-cyan-50 border border-cyan-200 flex items-center justify-center text-cyan-700">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-bold text-xs text-slate-900 block">Internet Banking</span>
                    <span className="text-[11px] text-slate-500">HDFC, SBI, ICICI, Axis, 40+ Banks</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setVisibilitySettings({ ...visibilitySettings, showNetBankingPayment: !visibilitySettings.showNetBankingPayment })}
                  className={`p-1.5 rounded-xl font-bold text-xs transition cursor-pointer flex items-center gap-1 ${
                    visibilitySettings.showNetBankingPayment
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {visibilitySettings.showNetBankingPayment ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  <span>{visibilitySettings.showNetBankingPayment ? 'Visible' : 'Hidden'}</span>
                </button>
              </div>

              {/* Cash at Clinic Counter */}
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
                    <Banknote className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-bold text-xs text-slate-900 block">Cash at Clinic Desk</span>
                    <span className="text-[11px] text-slate-500">Pay-on-visit counter token</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setVisibilitySettings({ ...visibilitySettings, showCashPayment: !visibilitySettings.showCashPayment })}
                  className={`p-1.5 rounded-xl font-bold text-xs transition cursor-pointer flex items-center gap-1 ${
                    visibilitySettings.showCashPayment
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {visibilitySettings.showCashPayment ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  <span>{visibilitySettings.showCashPayment ? 'Visible' : 'Hidden'}</span>
                </button>
              </div>

              {/* NGO Sponsored Free Service */}
              <div className="p-4 rounded-2xl border-2 border-[#1672B9]/30 bg-[#EAF3FC] flex items-center justify-between md:col-span-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white border border-[#1672B9]/20 flex items-center justify-center text-[#1672B9] shadow-xs">
                    <HeartHandshake className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-black text-xs text-slate-900">NGO Sponsored Free Service</span>
                      <span className="px-2 py-0.2 rounded-full bg-white text-[#1672B9] border border-[#1672B9]/20 font-bold text-[10px]">
                        100% Free / Subsidized
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-700 font-medium">
                      Provides 100% fee waiver for students &amp; underprivileged patients via partner NGOs
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setVisibilitySettings({ ...visibilitySettings, showNgoFreeService: !visibilitySettings.showNgoFreeService })}
                  className={`p-2 rounded-xl font-bold text-xs transition cursor-pointer flex items-center gap-1.5 ${
                    visibilitySettings.showNgoFreeService
                      ? 'bg-[#1672B9] text-white shadow-xs'
                      : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {visibilitySettings.showNgoFreeService ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  <span>{visibilitySettings.showNgoFreeService ? 'Active & Visible' : 'Hidden'}</span>
                </button>
              </div>

            </div>
          </div>

          {/* 2. NGO Partnership & 100% Free Service Configuration */}
          <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <HeartHandshake className="w-5 h-5 text-[#1672B9]" />
              <div>
                <h3 className="text-base font-bold text-slate-900">NGO Partnership &amp; Free Care Scheme Setup</h3>
                <p className="text-xs text-slate-500">Configure the tie-up entity, grant fund title, and voucher verification logic for subsidized consultations.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Partner NGO Organization</label>
                <input
                  type="text"
                  value={visibilitySettings.ngoPartnerName}
                  onChange={e => setVisibilitySettings({ ...visibilitySettings, ngoPartnerName: e.target.value })}
                  placeholder="e.g. Digital Wellness & Behavioral Health Trust"
                  className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold text-slate-900"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Grant / Care Fund Title</label>
                <input
                  type="text"
                  value={visibilitySettings.ngoFundGrantTitle}
                  onChange={e => setVisibilitySettings({ ...visibilitySettings, ngoFundGrantTitle: e.target.value })}
                  placeholder="e.g. Youth & Underprivileged Student 100% Free Care Fund"
                  className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold text-slate-900"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Beneficiary Voucher Prefix</label>
                <input
                  type="text"
                  value={visibilitySettings.ngoVoucherPrefix}
                  onChange={e => setVisibilitySettings({ ...visibilitySettings, ngoVoucherPrefix: e.target.value })}
                  placeholder="e.g. NGO-CARE-"
                  className="w-full p-2.5 rounded-xl border border-slate-300 font-mono font-bold text-slate-900 uppercase"
                />
              </div>
            </div>

            <div className="p-4 bg-[#EAF3FC] border border-[#1672B9]/20 rounded-2xl flex items-center justify-between text-xs text-slate-900">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#1672B9] shrink-0" />
                <span>
                  <strong>Auto-Approve Beneficiary Referrals:</strong> When active, patients selecting NGO Free Service are granted instant ₹0 consultation booking without waiting for manual admin approval.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setVisibilitySettings({ ...visibilitySettings, ngoAutoApprove: !visibilitySettings.ngoAutoApprove })}
                className={`px-3 py-1.5 rounded-lg font-bold text-xs transition cursor-pointer shrink-0 ml-3 ${
                  visibilitySettings.ngoAutoApprove ? 'bg-[#1672B9] text-white' : 'bg-slate-200 text-slate-600'
                }`}
              >
                {visibilitySettings.ngoAutoApprove ? 'Enabled' : 'Disabled'}
              </button>
            </div>
          </div>

          {/* 3. Platform Modules & Navigation Menu Controls */}
          <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#186AAB]" /> Platform Modules & Navigation Visibility
              </h3>
              <p className="text-xs text-slate-500">
                Show or hide entire modules and navigation tabs from header menus for phased feature rollout or restricted modes.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
              {[
                { key: 'showPatientRegistration', label: 'Patient Registration Portal', desc: 'Direct intake form in header & nav' },
                { key: 'showPaymentsDashboard', label: 'Payments & Ledger Dashboard', desc: 'Reconciliation table & invoices' },
                { key: 'showDoctorsDirectory', label: 'Find Doctors / Directory', desc: 'Verified clinical practitioner cards' },
                { key: 'showScreeners', label: 'Diagnostic Screeners (9)', desc: 'SAS-SV, IAT, BSMAS tests' },
                { key: 'showAdultCbt', label: 'Adult CBT Hub', desc: 'Urge surfer, habit reframe, focus sprint' },
                { key: 'showFamilyPacts', label: 'Family Pacts & Supervision', desc: 'Parent-minor screen time agreements' },
                { key: 'showOfflineForest', label: 'Offline Forest NGO', desc: 'Gamified tree planting rewards' },
                { key: 'showCareFund', label: 'Care Fund (80G Donations)', desc: 'Tax-deductible social impact fund' },
              ].map(mod => {
                const isVisible = (visibilitySettings as any)[mod.key];
                return (
                  <div key={mod.key} className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/50 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-slate-900 block">{mod.label}</span>
                      <span className="text-[11px] text-slate-500">{mod.desc}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setVisibilitySettings({ ...visibilitySettings, [mod.key]: !isVisible })}
                      className={`p-1.5 rounded-xl font-bold text-xs transition cursor-pointer flex items-center gap-1 shrink-0 ml-2 ${
                        isVisible
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      <span>{isVisible ? 'Visible' : 'Hidden'}</span>
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  savePlatformVisibility(visibilitySettings);
                  showToast('✓ All visibility customizations and NGO tie-up options saved!');
                }}
                className="px-6 py-3 bg-[#186AAB] hover:bg-[#14578c] text-white font-bold rounded-xl text-xs transition shadow-md flex items-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4 text-white" />
                <span>Publish Visibility Settings</span>
              </button>
            </div>

          </div>

        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL: HERO SLIDE ADD / EDIT */}
      {/* ============================================================== */}
      {isSlideModalOpen && editingSlide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-4 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-lg font-bold text-slate-900 font-['Raleway',sans-serif]">
                {editingSlide._isNew ? 'Add New Hero Slide' : 'Edit Hero Slide'}
              </h3>
              <button
                onClick={() => setIsSlideModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveSlide} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Image URL / Local Asset Path</label>
                <input
                  type="text"
                  required
                  value={editingSlide.image || editingSlide.Image || ''}
                  onChange={e => setEditingSlide({ ...editingSlide, image: e.target.value })}
                  placeholder="/images/hero/hero-phone-addiction.jpg"
                  className="w-full p-2.5 rounded-xl border border-slate-300 font-mono text-xs"
                />
                <span className="text-[11px] text-slate-400">Example: /images/hero/hero-phone-addiction.jpg or any HTTPS image</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Top Badge Label</label>
                  <input
                    type="text"
                    required
                    value={editingSlide.badgeText || editingSlide.BadgeText || ''}
                    onChange={e => setEditingSlide({ ...editingSlide, badgeText: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Headline Part 1</label>
                  <input
                    type="text"
                    required
                    value={editingSlide.titleLine1 || editingSlide.TitleLine1 || ''}
                    onChange={e => setEditingSlide({ ...editingSlide, titleLine1: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Highlighted Headline (Accent Text)</label>
                <input
                  type="text"
                  required
                  value={editingSlide.titleHighlight || editingSlide.TitleHighlight || ''}
                  onChange={e => setEditingSlide({ ...editingSlide, titleHighlight: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-300 font-bold text-[#186AAB]"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Description Paragraph</label>
                <textarea
                  rows={3}
                  required
                  value={editingSlide.description || editingSlide.Description || ''}
                  onChange={e => setEditingSlide({ ...editingSlide, description: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-300 leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Primary CTA Button Text</label>
                  <input
                    type="text"
                    value={editingSlide.primaryBtnText || editingSlide.PrimaryBtnText || ''}
                    onChange={e => setEditingSlide({ ...editingSlide, primaryBtnText: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Primary CTA Action Code</label>
                  <select
                    value={editingSlide.primaryBtnAction || editingSlide.PrimaryBtnAction || 'SAS_SV'}
                    onChange={e => setEditingSlide({ ...editingSlide, primaryBtnAction: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  >
                    <option value="SAS_SV">SAS-SV Assessment</option>
                    <option value="BSMAS">BSMAS Social Media Screener</option>
                    <option value="IGDS9_SF">Gaming Disorder Test</option>
                    <option value="SLEEP_PSQI">Sleep Screener (PSQI)</option>
                    <option value="cbt">2-Min Urge Surfer (CBT)</option>
                    <option value="clinicians">Book Doctor Consultation</option>
                    <option value="family">Family Screen Pact</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Secondary Button Text</label>
                  <input
                    type="text"
                    value={editingSlide.secondaryBtnText || editingSlide.SecondaryBtnText || ''}
                    onChange={e => setEditingSlide({ ...editingSlide, secondaryBtnText: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Secondary Action Code</label>
                  <select
                    value={editingSlide.secondaryBtnAction || editingSlide.SecondaryBtnAction || 'clinicians'}
                    onChange={e => setEditingSlide({ ...editingSlide, secondaryBtnAction: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  >
                    <option value="clinicians">Meet Clinical Team</option>
                    <option value="assessments">Browse Screeners</option>
                    <option value="billing">Care Fund / NGO</option>
                    <option value="cbt">Adult CBT</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setIsSlideModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#186AAB] hover:bg-[#155b93] text-white font-bold shadow-md"
                >
                  Save & Apply Slide
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      

      {/* ============================================================== */}
      {/* MODAL: SPECIALIZED CLINIC ADD / EDIT */}
      {/* ============================================================== */}
      {isClinicModalOpen && editingClinic && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-lg font-bold text-slate-900 font-['Raleway',sans-serif]">
                {editingClinic._isNew ? 'Add Specialized Clinic' : 'Edit Specialized Clinic'}
              </h3>
              <button onClick={() => setIsClinicModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleSaveClinic} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Action Code / Screener</label>
                  <input
                    type="text"
                    required
                    value={editingClinic.code || editingClinic.Code || ''}
                    onChange={e => setEditingClinic({ ...editingClinic, code: e.target.value })}
                    placeholder="e.g. SAS_SV, BSMAS"
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Icon Category</label>
                  <select
                    value={editingClinic.icon || editingClinic.Icon || 'Smartphone'}
                    onChange={e => setEditingClinic({ ...editingClinic, icon: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  >
                    <option value="Smartphone">Smartphone</option>
                    <option value="Brain">Brain / CBT</option>
                    <option value="Activity">Gaming / Activity</option>
                    <option value="HeartPulse">Mood / PHQ-9</option>
                    <option value="Moon">Sleep / PSQI</option>
                    <option value="Users">Family / Pacts</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Clinic Title</label>
                <input
                  type="text"
                  required
                  value={editingClinic.title || editingClinic.Title || ''}
                  onChange={e => setEditingClinic({ ...editingClinic, title: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-300 font-bold"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Clinical Scope & Description</label>
                <textarea
                  rows={3}
                  required
                  value={editingClinic.description || editingClinic.Description || ''}
                  onChange={e => setEditingClinic({ ...editingClinic, description: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-300 leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setIsClinicModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#186AAB] text-white font-bold hover:bg-[#155b93]"
                >
                  Save Clinic Card
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      

      {/* ============================================================== */}
      {/* MODAL: BLOG / ARTICLE ADD / EDIT */}
      {/* ============================================================== */}
      {isBlogModalOpen && editingBlog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-lg font-bold text-slate-900 font-['Raleway',sans-serif]">
                {editingBlog._isNew ? 'Publish Research Article' : 'Edit Article'}
              </h3>
              <button onClick={() => setIsBlogModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleSaveBlog} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Article Image URL</label>
                <input
                  type="text"
                  required
                  value={editingBlog.image || editingBlog.Image || ''}
                  onChange={e => setEditingBlog({ ...editingBlog, image: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-300 font-mono"
                />
                <span className="text-[11px] text-slate-400">e.g. /images/blog/blog-dopamine-notifications.jpg</span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Category</label>
                  <input
                    type="text"
                    required
                    value={editingBlog.category || editingBlog.Category || ''}
                    onChange={e => setEditingBlog({ ...editingBlog, category: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Date</label>
                  <input
                    type="text"
                    required
                    value={editingBlog.date || editingBlog.Date || ''}
                    onChange={e => setEditingBlog({ ...editingBlog, date: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Author</label>
                  <input
                    type="text"
                    required
                    value={editingBlog.author || editingBlog.Author || ''}
                    onChange={e => setEditingBlog({ ...editingBlog, author: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Headline</label>
                <input
                  type="text"
                  required
                  value={editingBlog.title || editingBlog.Title || ''}
                  onChange={e => setEditingBlog({ ...editingBlog, title: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-300 font-bold"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Clinical Excerpt</label>
                <textarea
                  rows={3}
                  required
                  value={editingBlog.excerpt || editingBlog.Excerpt || ''}
                  onChange={e => setEditingBlog({ ...editingBlog, excerpt: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setIsBlogModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#186AAB] text-white font-bold hover:bg-[#155b93]"
                >
                  Save Article
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      

      {/* ============================================================== */}
      {/* MODAL: DOCTOR / CLINICIAN ADD / EDIT */}
      {/* ============================================================== */}
      {isDoctorModalOpen && editingDoctor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-4 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-lg font-bold text-slate-900 font-['Raleway',sans-serif]">
                {editingDoctor.id ? `Edit Dr. ${editingDoctor.fullName}` : 'Register New Doctor / Clinician'}
              </h3>
              <button onClick={() => setIsDoctorModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleSaveDoctor} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Full Name (without "Dr.")</label>
                  <input
                    type="text"
                    required
                    value={editingDoctor.fullName || ''}
                    onChange={e => setEditingDoctor({ ...editingDoctor, fullName: e.target.value })}
                    placeholder="e.g. Priya Sharma"
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-bold"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Login Username (Email)</label>
                  <input
                    type="email"
                    required
                    value={editingDoctor.email || ''}
                    onChange={e => setEditingDoctor({ ...editingDoctor, email: e.target.value })}
                    placeholder="doctor@phonedetox.org"
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    {editingDoctor.id ? 'Reset / New Password (Optional)' : 'Initial Password'}
                  </label>
                  <input
                    type="text"
                    required={!editingDoctor.id}
                    value={editingDoctor.id ? (editingDoctor.newPassword || '') : (editingDoctor.password || 'Secret123!')}
                    onChange={e =>
                      editingDoctor.id
                        ? setEditingDoctor({ ...editingDoctor, newPassword: e.target.value })
                        : setEditingDoctor({ ...editingDoctor, password: e.target.value })
                    }
                    placeholder={editingDoctor.id ? 'Leave blank to keep existing password' : 'Secret123!'}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Phone</label>
                  <input
                    type="text"
                    value={editingDoctor.phone || '+91 98765 43210'}
                    onChange={e => setEditingDoctor({ ...editingDoctor, phone: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="font-semibold text-slate-700">Clinical Specialty</label>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSpecialtyActionMode('add');
                          setSpecialtyDraftInput('');
                        }}
                        className="px-2 py-0.5 rounded-md bg-[#EAF3FC] hover:bg-[#d6e9fa] text-[#1672B9] font-bold text-[10px] border border-[#1672B9]/25 cursor-pointer"
                      >
                        + Add New
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSpecialtyActionMode('edit');
                          setSpecialtyDraftInput(editingDoctor.specialty || specialtiesList[0] || '');
                        }}
                        className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[10px] border border-slate-200 cursor-pointer"
                      >
                        ✎ Edit
                      </button>
                    </div>
                  </div>

                  <select
                    value={editingDoctor.specialty || specialtiesList[0] || 'Clinical Psychologist'}
                    onChange={e => setEditingDoctor({ ...editingDoctor, specialty: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold text-slate-800"
                  >
                    {Array.from(
                      new Set([
                        ...specialtiesList,
                        ...(editingDoctor.specialty ? [editingDoctor.specialty] : [])
                      ])
                    ).map(spec => (
                      <option key={spec} value={spec}>
                        {spec}
                      </option>
                    ))}
                  </select>

                  {specialtyActionMode !== 'none' && (
                    <div className="mt-2 p-2.5 rounded-xl bg-[#EAF3FC]/70 border border-[#1672B9]/30 space-y-2">
                      <span className="block text-[10px] font-bold text-[#09234B]">
                        {specialtyActionMode === 'add'
                          ? 'New Clinical Specialty Name:'
                          : `Rename "${editingDoctor.specialty}":`}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={specialtyDraftInput}
                          onChange={e => setSpecialtyDraftInput(e.target.value)}
                          placeholder="e.g. Child Gaming Psychotherapist"
                          className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
                        />
                        <button
                          type="button"
                          onClick={handleInlineSpecialtySave}
                          className="px-2.5 py-1.5 rounded-lg bg-[#1672B9] hover:bg-[#125ea0] text-white font-bold text-[11px] cursor-pointer"
                        >
                          {specialtyActionMode === 'add' ? 'Save' : 'Update'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSpecialtyActionMode('none');
                            setSpecialtyDraftInput('');
                          }}
                          className="px-2 py-1.5 rounded-lg text-slate-500 hover:bg-slate-200 text-[11px] font-semibold cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Consultation Fee (INR)</label>
                <input
                  type="number"
                  min={0}
                  max={50000}
                  required
                  value={editingDoctor.consultationFeeINR ?? ''}
                  onChange={e =>
                    setEditingDoctor({
                      ...editingDoctor,
                      consultationFeeINR: e.target.value === '' ? '' : parseFloat(e.target.value)
                    })
                  }
                  className="w-full p-2.5 rounded-xl border border-slate-300 font-bold text-emerald-700"
                />
              </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">License / Medical Council Reg Number</label>
                <input
                  type="text"
                  value={editingDoctor.licenseNumber || ''}
                  onChange={e => setEditingDoctor({ ...editingDoctor, licenseNumber: e.target.value })}
                  placeholder="e.g. RCI-CR-2026-9812 or MCI-8871"
                  className="w-full p-2.5 rounded-xl border border-slate-300 font-mono"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1.5">
                  Clinician Profile Photo
                </label>
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3 flex flex-col sm:flex-row sm:items-center gap-3.5">
                  <div className="relative shrink-0 self-start sm:self-center">
                    {editingDoctor.photoUrl ? (
                      <img
                        src={editingDoctor.photoUrl}
                        alt={editingDoctor.fullName || 'Clinician Photo Preview'}
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src =
                            'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=200';
                        }}
                        className="w-16 h-16 rounded-2xl object-cover border border-slate-200 bg-white shadow-2xs"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-2xl bg-[#EAF3FC] border border-[#1672B9]/25 flex items-center justify-center text-[#1672B9]">
                        <Camera className="w-6 h-6" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1672B9] hover:bg-[#125ea0] text-white font-bold text-[11px] cursor-pointer shadow-2xs transition">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{editingDoctor.photoUrl ? 'Change / Upload Photo' : 'Upload Photo'}</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif"
                          onChange={handleDoctorPhotoFileChange}
                          className="hidden"
                        />
                      </label>

                      {editingDoctor.photoUrl && (
                        <button
                          type="button"
                          onClick={() => setEditingDoctor({ ...editingDoctor, photoUrl: '' })}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 font-bold text-[11px] cursor-pointer transition"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>

                    <input
                      type="text"
                      value={
                        typeof editingDoctor.photoUrl === 'string' &&
                        editingDoctor.photoUrl.startsWith('data:image/')
                          ? ''
                          : editingDoctor.photoUrl || ''
                      }
                      onChange={e => setEditingDoctor({ ...editingDoctor, photoUrl: e.target.value })}
                      placeholder={
                        typeof editingDoctor.photoUrl === 'string' &&
                        editingDoctor.photoUrl.startsWith('data:image/')
                          ? 'Custom photo uploaded cleanly (paste URL here to replace)'
                          : 'Or paste Doctor Photo URL (https://...)'
                      }
                      className="w-full p-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-800"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Professional Bio & Therapeutic Focus</label>
                <textarea
                  rows={3}
                  value={editingDoctor.bio || ''}
                  onChange={e => setEditingDoctor({ ...editingDoctor, bio: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-300 leading-relaxed"
                />
              </div>

              {doctorSaveError && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700">
                  {doctorSaveError}
                </div>
              )}

              <div className="flex items-center justify-between pt-3 border-t">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingDoctor.isActive !== false}
                    onChange={e => setEditingDoctor({ ...editingDoctor, isActive: e.target.checked })}
                    className="rounded text-[#186AAB] h-4 w-4"
                  />
                  <span className="font-semibold text-slate-700">Active in Public Directory</span>
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsDoctorModalOpen(false);
                      setSpecialtyActionMode('none');
                      setDoctorSaveError(null);
                    }}
                    className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingDoctor}
                    className="px-5 py-2.5 rounded-xl bg-[#186AAB] text-white font-bold hover:bg-[#155b93] disabled:opacity-60 shadow-md cursor-pointer"
                  >
                    {savingDoctor ? 'Saving...' : 'Save Clinician'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL: MANAGE CLINICAL SPECIALTIES (ADD / EDIT / REMOVE) */}
      {/* ============================================================== */}
      {isSpecialtyManagerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900 font-['Raleway',sans-serif]">
                  Manage Clinical Specialties
                </h3>
                <p className="text-xs text-slate-500">
                  Add or rename clinical specialties available for clinician onboarding
                </p>
              </div>
              <button
                onClick={() => setIsSpecialtyManagerOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddMasterSpecialty} className="flex items-center gap-2 text-xs">
              <input
                type="text"
                value={newSpecialtyName}
                onChange={e => setNewSpecialtyName(e.target.value)}
                placeholder="Add new clinical specialty (e.g. Digital Trauma Therapist)"
                className="flex-1 p-2.5 rounded-xl border border-slate-300 text-slate-900"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-[#1672B9] hover:bg-[#125ea0] text-white font-bold cursor-pointer flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </form>

            <div className="space-y-2 max-h-72 overflow-y-auto pr-1 text-xs">
              {specialtiesList.map((spec) => {
                const isEditing = editingSpecialtyOriginal === spec;
                return (
                  <div
                    key={spec}
                    className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200"
                  >
                    {isEditing ? (
                      <div className="flex items-center gap-2 flex-1">
                        <input
                          type="text"
                          value={editingSpecialtyValue}
                          onChange={e => setEditingSpecialtyValue(e.target.value)}
                          className="flex-1 px-2.5 py-1.5 rounded-lg border border-[#1672B9] bg-white font-semibold text-slate-900"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveMasterSpecialtyRename(spec)}
                          className="px-3 py-1.5 rounded-lg bg-[#1672B9] text-white font-bold cursor-pointer"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingSpecialtyOriginal(null)}
                          className="px-2 py-1.5 rounded-lg text-slate-500 hover:bg-slate-200 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <>
                        <span className="font-bold text-slate-800">{spec}</span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingSpecialtyOriginal(spec);
                              setEditingSpecialtyValue(spec);
                            }}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-[#1672B9] hover:bg-white cursor-pointer"
                            title="Edit Specialty Name"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteMasterSpecialty(spec)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-white cursor-pointer"
                            title="Remove Specialty"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end pt-2 border-t">
              <button
                type="button"
                onClick={() => setIsSpecialtyManagerOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      

      {/* ============================================================== */}
      {/* MODAL: ASSESSMENT / SCREENING TEST ADD / EDIT */}
      {/* ============================================================== */}
      {isAssessmentModalOpen && editingAssessment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-4 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-lg font-bold text-slate-900 font-['Raleway',sans-serif]">
                {editingAssessment.id ? `Edit ${editingAssessment.code}` : 'Register New Screening Battery'}
              </h3>
              <button onClick={() => setIsAssessmentModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleSaveAssessment} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Assessment Code (Key)</label>
                  <input
                    type="text"
                    required
                    disabled={!!editingAssessment.id}
                    value={editingAssessment.code || ''}
                    onChange={e => setEditingAssessment({ ...editingAssessment, code: e.target.value.toUpperCase() })}
                    placeholder="e.g. YIAT_20, SAS_SV"
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-mono font-bold uppercase disabled:bg-slate-100"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Target Cohort</label>
                  <select
                    value={editingAssessment.targetCohort || 'Adults'}
                    onChange={e => setEditingAssessment({ ...editingAssessment, targetCohort: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  >
                    <option value="Adults">Adults (18+)</option>
                    <option value="Adolescents">Adolescents (12-17)</option>
                    <option value="All Ages">All Cohorts</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={editingAssessment.title || ''}
                  onChange={e => setEditingAssessment({ ...editingAssessment, title: e.target.value })}
                  placeholder="e.g. Smartphone Addiction Scale - Short Version (SAS-SV)"
                  className="w-full p-2.5 rounded-xl border border-slate-300 font-bold"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Clinical Standard / Research Benchmark</label>
                <input
                  type="text"
                  required
                  value={editingAssessment.clinicalStandard || ''}
                  onChange={e => setEditingAssessment({ ...editingAssessment, clinicalStandard: e.target.value })}
                  placeholder="e.g. Kwon et al. (2013) PLoS ONE"
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Est. Duration (Minutes)</label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    required
                    value={editingAssessment.estimatedMinutes || 3}
                    onChange={e => setEditingAssessment({ ...editingAssessment, estimatedMinutes: parseInt(e.target.value) || 3 })}
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Scoring Standard</label>
                  <select
                    value={editingAssessment.scoringMethod || 'LikertSummation'}
                    onChange={e => setEditingAssessment({ ...editingAssessment, scoringMethod: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  >
                    <option value="LikertSummation">Likert Summation (6-point)</option>
                    <option value="CutoffBinary">Binary Cut-off Threshold</option>
                    <option value="WeightedIndex">Clinical Weighted Index</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Subtitle / Scope</label>
                <textarea
                  rows={2}
                  value={editingAssessment.subtitle || ''}
                  onChange={e => setEditingAssessment({ ...editingAssessment, subtitle: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>

              <div className="flex items-center justify-between pt-3 border-t">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingAssessment.isActive !== false}
                    onChange={e => setEditingAssessment({ ...editingAssessment, isActive: e.target.checked })}
                    className="rounded text-[#186AAB] h-4 w-4"
                  />
                  <span className="font-semibold text-slate-700">Active for Patient Testing</span>
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAssessmentModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#186AAB] text-white font-bold hover:bg-[#155b93] shadow-md"
                  >
                    Save Screening Test
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL: THERAPY MODULE ADD / EDIT */}
      {/* ============================================================== */}
      {isTherapyModalOpen && editingTherapy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-4 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-lg font-bold text-slate-900 font-['Raleway',sans-serif]">
                {editingTherapy.id ? `Edit Therapy: ${editingTherapy.moduleCode}` : 'Register New Therapy Module'}
              </h3>
              <button type="button" onClick={() => setIsTherapyModalOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleSaveTherapy} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Therapy Module Code</label>
                  <input
                    type="text"
                    required
                    disabled={!!editingTherapy.id}
                    value={editingTherapy.moduleCode || ''}
                    onChange={e => setEditingTherapy({ ...editingTherapy, moduleCode: e.target.value.toUpperCase() })}
                    placeholder="e.g. URGE_SURF, MINDFUL_RESET"
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-mono font-bold uppercase disabled:bg-slate-100"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Display Sequence Order</label>
                  <input
                    type="number"
                    min={1}
                    max={99}
                    required
                    value={editingTherapy.order ?? 1}
                    onChange={e => setEditingTherapy({ ...editingTherapy, order: parseInt(e.target.value) || 1 })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Therapy Title</label>
                <input
                  type="text"
                  required
                  value={editingTherapy.title || ''}
                  onChange={e => setEditingTherapy({ ...editingTherapy, title: e.target.value })}
                  placeholder="e.g. Module 1: The Art of Urge Surfing"
                  className="w-full p-2.5 rounded-xl border border-slate-300 font-bold"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Short Clinical Description</label>
                <textarea
                  rows={2}
                  required
                  value={editingTherapy.description || ''}
                  onChange={e => setEditingTherapy({ ...editingTherapy, description: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Guided Workbook Content &amp; Exercise Instructions</label>
                <textarea
                  rows={4}
                  required
                  value={editingTherapy.contentMarkdown || ''}
                  onChange={e => setEditingTherapy({ ...editingTherapy, contentMarkdown: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-300 font-mono text-[11px]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Exercise Heading</label>
                  <input
                    type="text"
                    value={editingTherapy.exerciseTitle || ''}
                    onChange={e => setEditingTherapy({ ...editingTherapy, exerciseTitle: e.target.value })}
                    placeholder="e.g. Urge Body Scan"
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Patient Reflection Prompt</label>
                  <input
                    type="text"
                    value={editingTherapy.exercisePrompt || ''}
                    onChange={e => setEditingTherapy({ ...editingTherapy, exercisePrompt: e.target.value })}
                    placeholder="Question patient must reflect on to complete"
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              {therapySaveError && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-rose-700 font-semibold">
                  {therapySaveError}
                </div>
              )}

              <div className="flex items-center justify-between pt-3 border-t">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingTherapy.isActive !== false}
                    onChange={e => setEditingTherapy({ ...editingTherapy, isActive: e.target.checked })}
                    className="rounded text-[#186AAB] h-4 w-4"
                  />
                  <span className="font-semibold text-slate-700">Active for Doctor Prescribing</span>
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsTherapyModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingTherapy}
                    className="px-5 py-2.5 rounded-xl bg-[#186AAB] text-white font-bold hover:bg-[#155b93] shadow-md cursor-pointer disabled:opacity-60"
                  >
                    {savingTherapy ? 'Saving...' : 'Save Therapy Module'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL: ADD / EDIT MEDICAL LABORATORY TEST & RANGES */}
      {/* ============================================================== */}
      {isLabTestModalOpen && editingLabTest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full p-6 sm:p-8 space-y-5 border border-slate-200 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  {editingLabTest.id ? `Edit Medical Test: ${editingLabTest.testCode}` : 'Add Clinical Laboratory Test'}
                </h3>
                <p className="text-xs text-slate-500">Define clinical test price, normal/negative ranges, and Doctor / Clinic-Lab / Hospital / Platform payment shares.</p>
              </div>
              <button
                type="button"
                onClick={() => setIsLabTestModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 text-xl font-bold cursor-pointer"
              >
                ×
              </button>
            </div>

            {labTestSaveError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                {labTestSaveError}
              </div>
            )}

            <form onSubmit={handleSaveLabTest} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Test Code *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., LAB-CBC-01"
                    value={editingLabTest.testCode || ''}
                    onChange={e => setEditingLabTest({ ...editingLabTest, testCode: e.target.value.toUpperCase() })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono font-bold uppercase"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-700 block mb-1">Laboratory Test Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Complete Blood Count (CBC)"
                    value={editingLabTest.name || ''}
                    onChange={e => setEditingLabTest({ ...editingLabTest, name: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Department</label>
                  <input
                    type="text"
                    value={editingLabTest.department || ''}
                    onChange={e => setEditingLabTest({ ...editingLabTest, department: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    placeholder="Biochemistry"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Sample Type</label>
                  <input
                    type="text"
                    value={editingLabTest.sampleType || ''}
                    onChange={e => setEditingLabTest({ ...editingLabTest, sampleType: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    placeholder="Serum / Whole Blood"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Turnaround Time</label>
                  <input
                    type="text"
                    value={editingLabTest.turnaroundTime || ''}
                    onChange={e => setEditingLabTest({ ...editingLabTest, turnaroundTime: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    placeholder="Same Day"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Test Price (₹ INR) *</label>
                  <input
                    type="number"
                    min={0}
                    step="1"
                    required
                    value={editingLabTest.priceInr ?? 0}
                    onChange={e => setEditingLabTest({ ...editingLabTest, priceInr: parseFloat(e.target.value) || 0 })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono font-black text-[#09234B]"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Clinical Indication / Description</label>
                <input
                  type="text"
                  value={editingLabTest.description || ''}
                  onChange={e => setEditingLabTest({ ...editingLabTest, description: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  placeholder="Purpose and psychiatric/addiction clinical relevance..."
                />
              </div>

              {/* Payment Sharing Split */}
              <div className="rounded-2xl border border-blue-200 bg-blue-50/40 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-black text-slate-900">Payment Sharing Split (%) — Test Fee: ₹{Number(editingLabTest.priceInr || 0).toLocaleString('en-IN')}</span>
                  <span className="font-mono font-bold text-[#186AAB]">
                    Total: {((editingLabTest.doctorSharePercent || 0) + (editingLabTest.clinicLabSharePercent || 0) + (editingLabTest.hospitalSharePercent || 0) + (editingLabTest.platformFeePercent || 0)).toFixed(1)}%
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Doctor Share (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step="0.5"
                      value={editingLabTest.doctorSharePercent ?? 15}
                      onChange={e => setEditingLabTest({ ...editingLabTest, doctorSharePercent: parseFloat(e.target.value) || 0 })}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Clinic / Lab (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step="0.5"
                      value={editingLabTest.clinicLabSharePercent ?? 55}
                      onChange={e => setEditingLabTest({ ...editingLabTest, clinicLabSharePercent: parseFloat(e.target.value) || 0 })}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Hospital (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step="0.5"
                      value={editingLabTest.hospitalSharePercent ?? 20}
                      onChange={e => setEditingLabTest({ ...editingLabTest, hospitalSharePercent: parseFloat(e.target.value) || 0 })}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Platform Fee (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step="0.5"
                      value={editingLabTest.platformFeePercent ?? 10}
                      onChange={e => setEditingLabTest({ ...editingLabTest, platformFeePercent: parseFloat(e.target.value) || 0 })}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono font-bold"
                    />
                  </div>
                </div>
              </div>

              {/* Parameters & Normal / Negative Reference Ranges */}
              <div className="rounded-2xl border border-slate-200 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-black text-slate-900">Test Parameters &amp; Reference Ranges ({editingLabTest.parameters?.length || 0})</span>
                    <p className="text-[11px] text-slate-500">Define numeric normal ranges (Min–Max + Unit) or Qualitative expected value (e.g., Negative).</p>
                  </div>
                  <button
                    type="button"
                    onClick={addLabParameterRow}
                    className="px-3 py-1.5 rounded-lg bg-[#186AAB] text-white font-bold text-[11px] cursor-pointer flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Parameter
                  </button>
                </div>

                <div className="space-y-2.5">
                  {(editingLabTest.parameters || []).map((param, idx) => (
                    <div key={param.id || idx} className="rounded-xl bg-slate-50 border border-slate-200 p-3 grid grid-cols-1 sm:grid-cols-12 gap-2 items-end">
                      <div className="sm:col-span-3">
                        <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Parameter Name *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g., Hemoglobin"
                          value={param.parameterName}
                          onChange={e => updateLabParameterRow(idx, { parameterName: e.target.value })}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 font-semibold"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Type</label>
                        <select
                          value={param.resultType}
                          onChange={e => updateLabParameterRow(idx, { resultType: e.target.value as LabResultType })}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 font-semibold"
                        >
                          <option value="NumericRange">Numeric Range</option>
                          <option value="Qualitative">Qualitative (Negative)</option>
                        </select>
                      </div>
                      {param.resultType === 'Qualitative' ? (
                        <div className="sm:col-span-6">
                          <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Expected Normal Result</label>
                          <input
                            type="text"
                            value={param.expectedNegativeValue || 'Negative'}
                            onChange={e => updateLabParameterRow(idx, { expectedNegativeValue: e.target.value, unit: 'Qualitative' })}
                            placeholder="Negative / Non-Reactive"
                            className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 font-bold text-emerald-700"
                          />
                        </div>
                      ) : (
                        <>
                          <div className="sm:col-span-2">
                            <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Unit</label>
                            <input
                              type="text"
                              value={param.unit || ''}
                              onChange={e => updateLabParameterRow(idx, { unit: e.target.value })}
                              placeholder="g/dL"
                              className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Normal Min</label>
                            <input
                              type="number"
                              step="0.01"
                              value={param.normalMin ?? ''}
                              onChange={e => updateLabParameterRow(idx, { normalMin: e.target.value === '' ? null : parseFloat(e.target.value) })}
                              className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 font-mono"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Normal Max</label>
                            <input
                              type="number"
                              step="0.01"
                              value={param.normalMax ?? ''}
                              onChange={e => updateLabParameterRow(idx, { normalMax: e.target.value === '' ? null : parseFloat(e.target.value) })}
                              className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 font-mono"
                            />
                          </div>
                        </>
                      )}
                      <div className="sm:col-span-1 text-right">
                        {(editingLabTest.parameters?.length || 0) > 1 && (
                          <button
                            type="button"
                            onClick={() => removeLabParameterRow(idx)}
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-100 cursor-pointer"
                            title="Remove parameter"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingLabTest.isActive !== false}
                    onChange={e => setEditingLabTest({ ...editingLabTest, isActive: e.target.checked })}
                    className="rounded text-[#186AAB] h-4 w-4"
                  />
                  <span className="font-semibold text-slate-700">Active for Doctor Ordering</span>
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsLabTestModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingLabTest}
                    className="px-5 py-2.5 rounded-xl bg-[#186AAB] text-white font-bold hover:bg-[#155b93] shadow-md cursor-pointer disabled:opacity-60 flex items-center gap-1.5"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{savingLabTest ? 'Saving...' : 'Save Medical Lab Test'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL: ADD / EDIT CLINICAL LAB LOGIN USER */}
      {/* ============================================================== */}
      {isLabUserModalOpen && editingLabUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 sm:p-8 space-y-5 border border-slate-200 my-8">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  {editingLabUser.id ? 'Edit Clinical Lab Account' : 'Create Clinical Lab Login'}
                </h3>
                <p className="text-xs text-slate-500">Grants access to the NABL Clinical Lab Workstation &amp; Result Entry Portal.</p>
              </div>
              <button
                type="button"
                onClick={() => setIsLabUserModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 text-xl font-bold cursor-pointer"
              >
                ×
              </button>
            </div>

            {labUserSaveError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                {labUserSaveError}
              </div>
            )}

            <form onSubmit={handleSaveLabUser} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Lab / Technician Display Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Central Pathology Diagnostics"
                  value={editingLabUser.displayName || ''}
                  onChange={e => setEditingLabUser({ ...editingLabUser, displayName: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 font-semibold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Login Email (Username) *</label>
                <input
                  type="email"
                  required
                  placeholder="lab.tech@phonedetox.org"
                  value={editingLabUser.email || ''}
                  onChange={e => setEditingLabUser({ ...editingLabUser, email: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {editingLabUser.id ? 'Reset Password (leave blank to keep existing)' : 'Initial Password *'}
                </label>
                <input
                  type="text"
                  required={!editingLabUser.id}
                  value={editingLabUser.id ? (editingLabUser.newPassword || '') : (editingLabUser.password || '')}
                  onChange={e =>
                    setEditingLabUser(
                      editingLabUser.id
                        ? { ...editingLabUser, newPassword: e.target.value }
                        : { ...editingLabUser, password: e.target.value }
                    )
                  }
                  placeholder={editingLabUser.id ? 'Optional new password (min 6 chars)' : 'Secret123!'}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Contact Phone</label>
                <input
                  type="text"
                  value={editingLabUser.phoneNumber || ''}
                  onChange={e => setEditingLabUser({ ...editingLabUser, phoneNumber: e.target.value })}
                  placeholder="+91 98..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setIsLabUserModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingLabUser}
                  className="px-5 py-2.5 rounded-xl bg-[#186AAB] text-white font-bold hover:bg-[#155b93] shadow-md cursor-pointer disabled:opacity-60"
                >
                  {savingLabUser ? 'Saving...' : 'Save Lab Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL: ADD / EDIT REVENUE SHARING RULE */}
      {/* ============================================================== */}
      {isRevenueModalOpen && editingRevenueRule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl max-w-xl w-full p-6 sm:p-8 space-y-5 border border-slate-200 my-8">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  {editingRevenueRule.id ? 'Edit Revenue Share Rule' : 'Add Revenue Share Rule'}
                </h3>
                <p className="text-xs text-slate-500">Define payout share for Doctors, Hospital, Diagnostic Centres, or Platform Fee.</p>
              </div>
              <button
                type="button"
                onClick={() => setIsRevenueModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 text-xl font-bold cursor-pointer"
              >
                ×
              </button>
            </div>

            {revenueSaveError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                {revenueSaveError}
              </div>
            )}

            <form onSubmit={handleSaveRevenueRule} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Rule Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Apollo Diagnostic Lab Share"
                  value={editingRevenueRule.name || ''}
                  onChange={e => setEditingRevenueRule({ ...editingRevenueRule, name: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold focus:border-[#186AAB] outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Stakeholder Category *</label>
                  <select
                    value={editingRevenueRule.stakeholderType || 'Doctor'}
                    onChange={e => setEditingRevenueRule({ ...editingRevenueRule, stakeholderType: e.target.value as RevenueStakeholderType })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold bg-white focus:border-[#186AAB] outline-none"
                  >
                    <option value="Doctor">Doctor / Clinician</option>
                    <option value="Hospital">Hospital / Clinic</option>
                    <option value="DiagnosticCentre">Diagnostic Centre (Tests)</option>
                    <option value="PlatformFee">Platform Fee</option>
                    <option value="Other">Other / Referral Partner</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Applies To (Service Scope) *</label>
                  <select
                    value={editingRevenueRule.serviceScope || 'Consultation'}
                    onChange={e => setEditingRevenueRule({ ...editingRevenueRule, serviceScope: e.target.value as RevenueServiceScope })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold bg-white focus:border-[#186AAB] outline-none"
                  >
                    <option value="Consultation">Consultations Only</option>
                    <option value="DiagnosticTest">Diagnostic Tests Only</option>
                    <option value="Therapy">Therapy / CBT Only</option>
                    <option value="All">All Clinical Revenues</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Beneficiary / Partner Name</label>
                <input
                  type="text"
                  placeholder="e.g., Partner Psychometric & Lab Centres"
                  value={editingRevenueRule.partnerName || ''}
                  onChange={e => setEditingRevenueRule({ ...editingRevenueRule, partnerName: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold focus:border-[#186AAB] outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Allocation Type *</label>
                  <select
                    value={editingRevenueRule.allocationType || 'Percentage'}
                    onChange={e => setEditingRevenueRule({ ...editingRevenueRule, allocationType: e.target.value as RevenueAllocationType })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold bg-white focus:border-[#186AAB] outline-none"
                  >
                    <option value="Percentage">Percentage (%)</option>
                    <option value="FixedAmount">Fixed Amount (₹ INR)</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    {editingRevenueRule.allocationType === 'FixedAmount' ? 'Flat Share Amount (₹ INR) *' : 'Share Percentage (%) *'}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min={0}
                    max={editingRevenueRule.allocationType === 'Percentage' ? 100 : undefined}
                    required
                    value={editingRevenueRule.shareValue ?? 0}
                    onChange={e => setEditingRevenueRule({ ...editingRevenueRule, shareValue: parseFloat(e.target.value) || 0 })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-mono font-bold focus:border-[#186AAB] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Notes / Settlement Policy</label>
                <textarea
                  rows={2}
                  placeholder="Optional settlement terms, GST exclusion note, or payout schedule..."
                  value={editingRevenueRule.notes || ''}
                  onChange={e => setEditingRevenueRule({ ...editingRevenueRule, notes: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-xs focus:border-[#186AAB] outline-none"
                />
              </div>

              <div className="flex items-center justify-between pt-3 border-t">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingRevenueRule.isActive !== false}
                    onChange={e => setEditingRevenueRule({ ...editingRevenueRule, isActive: e.target.checked })}
                    className="rounded text-[#186AAB] h-4 w-4"
                  />
                  <span className="font-semibold text-slate-700">Rule Active in Live Settlement Ledger</span>
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsRevenueModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingRevenueRule}
                    className="px-5 py-2.5 rounded-xl bg-[#186AAB] text-white font-bold hover:bg-[#155b93] shadow-md cursor-pointer disabled:opacity-60 flex items-center gap-1.5"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{savingRevenueRule ? 'Saving...' : 'Save Share Rule'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL: ADD / EDIT GOVT OR NGO FREE CARE SCHEME */}
      {/* ============================================================== */}
      {isSchemeModalOpen && editingScheme && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full p-6 sm:p-8 space-y-5 border border-slate-200 my-8">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  {editingScheme.id ? `Edit Scheme: ${editingScheme.schemeCode}` : 'Add Govt / NGO Care Scheme'}
                </h3>
                <p className="text-xs text-slate-500">Define patient subsidy %, sponsor payment rate %, and sharing percentages across stakeholders.</p>
              </div>
              <button
                type="button"
                onClick={() => setIsSchemeModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 text-xl font-bold cursor-pointer"
              >
                ×
              </button>
            </div>

            {schemeSaveError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                {schemeSaveError}
              </div>
            )}

            <form onSubmit={handleSaveScheme} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Scheme Code *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., GOVT-TELEMANAS-100"
                    value={editingScheme.schemeCode || ''}
                    onChange={e => setEditingScheme({ ...editingScheme, schemeCode: e.target.value.toUpperCase() })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono font-bold uppercase focus:border-[#186AAB] outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-700 block mb-1">Scheme Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., State Govt Mental Health 100% Free Scheme"
                    value={editingScheme.name || ''}
                    onChange={e => setEditingScheme({ ...editingScheme, name: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold focus:border-[#186AAB] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Scheme Category *</label>
                  <select
                    value={editingScheme.category || 'GovtScheme'}
                    onChange={e => setEditingScheme({ ...editingScheme, category: e.target.value as SponsorSchemeCategory })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold bg-white focus:border-[#186AAB] outline-none"
                  >
                    <option value="GovtScheme">Govt Scheme</option>
                    <option value="NGOScheme">NGO Scheme</option>
                    <option value="CorporateCSR">Corporate CSR</option>
                    <option value="InsuranceGrant">Insurance Grant</option>
                    <option value="ClinicCharity">Clinic Charity</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Sponsoring Authority / Organization</label>
                  <input
                    type="text"
                    placeholder="e.g., Ministry of Health / Partner NGO Trust"
                    value={editingScheme.sponsorOrganization || ''}
                    onChange={e => setEditingScheme({ ...editingScheme, sponsorOrganization: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold focus:border-[#186AAB] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-blue-50/50 border border-blue-200 rounded-2xl p-3.5">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Patient Free / Waiver (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step="0.5"
                    value={editingScheme.patientSubsidyPercent ?? 100}
                    onChange={e => setEditingScheme({ ...editingScheme, patientSubsidyPercent: parseFloat(e.target.value) || 0 })}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono font-bold text-emerald-700"
                  />
                  <span className="text-[10px] text-slate-500">100% = Free for patient</span>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Sponsor Payment Rate (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step="0.5"
                    value={editingScheme.sponsorPaymentPercent ?? 100}
                    onChange={e => setEditingScheme({ ...editingScheme, sponsorPaymentPercent: parseFloat(e.target.value) || 0 })}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono font-bold text-[#09234B]"
                  />
                  <span className="text-[10px] text-slate-500">% paid by Govt / NGO</span>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Max Coverage Cap (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={editingScheme.maxCoverageCapInr ?? 0}
                    onChange={e => setEditingScheme({ ...editingScheme, maxCoverageCapInr: parseFloat(e.target.value) || 0 })}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono font-bold text-slate-800"
                  />
                  <span className="text-[10px] text-slate-500">0 = No upper tariff cap</span>
                </div>
              </div>

              <div className="space-y-2 border border-slate-200 rounded-2xl p-3.5">
                <div className="flex items-center justify-between">
                  <span className="font-black text-slate-800">Sponsor Settlement Revenue Sharing (%)</span>
                  <span className="font-mono font-bold text-[11px] text-[#186AAB]">
                    Total: {((editingScheme.doctorSharePercent || 0) + (editingScheme.hospitalSharePercent || 0) + (editingScheme.diagnosticCentreSharePercent || 0) + (editingScheme.platformFeePercent || 0)).toFixed(1)}%
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">Doctors (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step="0.5"
                      value={editingScheme.doctorSharePercent ?? 60}
                      onChange={e => setEditingScheme({ ...editingScheme, doctorSharePercent: parseFloat(e.target.value) || 0 })}
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">Hospital (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step="0.5"
                      value={editingScheme.hospitalSharePercent ?? 20}
                      onChange={e => setEditingScheme({ ...editingScheme, hospitalSharePercent: parseFloat(e.target.value) || 0 })}
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">Diagnostic Lab (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step="0.5"
                      value={editingScheme.diagnosticCentreSharePercent ?? 10}
                      onChange={e => setEditingScheme({ ...editingScheme, diagnosticCentreSharePercent: parseFloat(e.target.value) || 0 })}
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">Platform Fee (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step="0.5"
                      value={editingScheme.platformFeePercent ?? 10}
                      onChange={e => setEditingScheme({ ...editingScheme, platformFeePercent: parseFloat(e.target.value) || 0 })}
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono font-bold"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Scheme Eligibility &amp; Settlement Notes</label>
                <textarea
                  rows={2}
                  value={editingScheme.notes || ''}
                  onChange={e => setEditingScheme({ ...editingScheme, notes: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  placeholder="Describe BPL/ABHA/NGO eligibility criteria and billing cycle..."
                />
              </div>

              <div className="flex items-center justify-between pt-3 border-t">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingScheme.isActive !== false}
                    onChange={e => setEditingScheme({ ...editingScheme, isActive: e.target.checked })}
                    className="rounded text-[#186AAB] h-4 w-4"
                  />
                  <span className="font-semibold text-slate-700">Scheme Active</span>
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsSchemeModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingScheme}
                    className="px-5 py-2.5 rounded-xl bg-[#186AAB] text-white font-bold hover:bg-[#155b93] shadow-md cursor-pointer disabled:opacity-60 flex items-center gap-1.5"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{savingScheme ? 'Saving...' : 'Save Care Scheme'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL: APPROVE PATIENT UNDER GOVT / NGO SCHEME */}
      {/* ============================================================== */}
      {isApprovalModalOpen && editingApproval && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 sm:p-8 space-y-5 border border-slate-200 my-8">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="text-lg font-black text-slate-900">Approve Patient Under Care Scheme</h3>
                <p className="text-xs text-slate-500">Enrolled patients automatically unlock Free / Subsidized checkout under the selected scheme.</p>
              </div>
              <button
                type="button"
                onClick={() => setIsApprovalModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 text-xl font-bold cursor-pointer"
              >
                ×
              </button>
            </div>

            {approvalSaveError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                {approvalSaveError}
              </div>
            )}

            <form onSubmit={handleSavePatientApproval} className="space-y-4 text-xs">
              {patientsList.length > 0 && (
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Quick Select Registered Patient</label>
                  <select
                    value={editingApproval.patientEmail || ''}
                    onChange={e => {
                      const pat = patientsList.find((p: any) => p.email === e.target.value);
                      if (pat) {
                        setEditingApproval({
                          ...editingApproval,
                          patientUserId: pat.id,
                          patientEmail: pat.email,
                          patientName: pat.displayName
                        });
                      }
                    }}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold bg-white"
                  >
                    <option value="">-- Choose a registered patient or type below --</option>
                    {patientsList.map((p: any) => (
                      <option key={p.id} value={p.email}>
                        {p.displayName} ({p.email})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Patient Name</label>
                  <input
                    type="text"
                    required
                    value={editingApproval.patientName || ''}
                    onChange={e => setEditingApproval({ ...editingApproval, patientName: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Patient Login Email *</label>
                  <input
                    type="email"
                    required
                    value={editingApproval.patientEmail || ''}
                    onChange={e => setEditingApproval({ ...editingApproval, patientEmail: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Care Scheme (Govt / NGO) *</label>
                <select
                  required
                  value={editingApproval.schemeId || ''}
                  onChange={e => setEditingApproval({ ...editingApproval, schemeId: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold bg-white"
                >
                  {schemesList.map((s) => (
                    <option key={s.id} value={s.id}>
                      [{s.schemeCode}] {s.name} — {s.patientSubsidyPercent}% Free
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Beneficiary / Ration / ABHA ID</label>
                  <input
                    type="text"
                    placeholder="Auto-generated if blank"
                    value={editingApproval.beneficiaryIdNumber || ''}
                    onChange={e => setEditingApproval({ ...editingApproval, beneficiaryIdNumber: e.target.value.toUpperCase() })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono font-bold uppercase"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Approval Status</label>
                  <select
                    value={editingApproval.approvalStatus || 'Approved'}
                    onChange={e => setEditingApproval({ ...editingApproval, approvalStatus: e.target.value as any })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold bg-white"
                  >
                    <option value="Approved">Approved (Free/Subsidized Active)</option>
                    <option value="Pending">Pending Verification</option>
                    <option value="Revoked">Revoked</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setIsApprovalModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingApproval}
                  className="px-5 py-2.5 rounded-xl bg-[#186AAB] text-white font-bold hover:bg-[#155b93] shadow-md cursor-pointer disabled:opacity-60 flex items-center gap-1.5"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>{savingApproval ? 'Saving...' : 'Save Scheme Approval'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL: ASSESSMENT QUESTIONS & RATING SCALES MANAGER */}
      {/* ============================================================== */}
      {isQuestionsModalOpen && selectedAssessmentForQuestions && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-4xl w-full p-6 sm:p-8 space-y-6 shadow-2xl my-8 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between border-b pb-4">
              <div>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-[#186AAB] border border-blue-200">
                  {selectedAssessmentForQuestions.code}
                </span>
                <h3 className="text-xl font-black text-slate-900 font-['Raleway',sans-serif] mt-1">
                  {selectedAssessmentForQuestions.title} — Questions & Rating Scales
                </h3>
                <p className="text-xs text-slate-500">
                  Manage individual screening questions, prompt text, categories, and review the live response options.
                </p>
              </div>
              <button
                onClick={() => setIsQuestionsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-2 rounded-xl text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">
                {assessmentQuestions.length} Questions Configured
              </span>
              <button
                onClick={() => {
                  setEditingQuestionItem({
                    questionCode: `${selectedAssessmentForQuestions.code}_${(assessmentQuestions.length + 1).toString().padStart(2, '0')}`,
                    promptText: '',
                    categoryDimension: 'DailyLife',
                    scaleMin: 1,
                    scaleMax: 6,
                    displayOrder: assessmentQuestions.length + 1,
                    helpTooltip: '',
                    isCriticalSafetyTrigger: false
                  });
                  setIsQuestionItemModalOpen(true);
                }}
                className="flex items-center gap-1.5 bg-[#186AAB] text-white px-3.5 py-2 rounded-xl font-bold text-xs hover:bg-[#155b93] transition shadow-xs"
              >
                <Plus className="h-4 w-4" /> Add New Question Item
              </button>
            </div>

            {loadingQuestions ? (
              <div className="flex py-12 items-center justify-center text-slate-400 text-xs">
                <RefreshCw className="h-5 w-5 animate-spin mr-2 text-[#186AAB]" /> Loading diagnostic questions...
              </div>
            ) : assessmentQuestions.length > 0 ? (
              <div className="overflow-y-auto space-y-4 pr-1">
                {assessmentQuestions.map((q: any, idx: number) => {
                  // Determine option labels based on scaleMax
                  const optionLabels = q.scaleMax === 6
                    ? ['1 - Strongly Disagree', '2 - Disagree', '3 - Weakly Disagree', '4 - Weakly Agree', '5 - Agree', '6 - Strongly Agree']
                    : q.scaleMax === 5
                    ? ['1 - Never / Very Rarely', '2 - Rarely', '3 - Sometimes', '4 - Often', '5 - Very Often']
                    : q.scaleMax === 3
                    ? ['0 - Not at all', '1 - Several days', '2 - More than half the days', '3 - Nearly every day']
                    : q.scaleMax === 4
                    ? ['0 - Never', '1 - Rarely', '2 - Sometimes', '3 - Often', '4 - Very Often']
                    : Array.from({ length: q.scaleMax - q.scaleMin + 1 }, (_, i) => `Option ${q.scaleMin + i}`);

                  return (
                    <div key={q.id || idx} className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4 sm:p-5 space-y-3 hover:bg-white hover:border-[#186AAB]/40 transition">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-black px-2 py-0.5 rounded bg-blue-100 text-[#186AAB] uppercase">
                            ITEM {q.displayOrder || idx + 1}
                          </span>
                          <span className="font-mono text-[11px] font-bold text-slate-500">
                            [{q.questionCode}]
                          </span>
                          {q.categoryDimension && (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-200 text-slate-700">
                              {q.categoryDimension}
                            </span>
                          )}
                          {q.isCriticalSafetyTrigger && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-100 text-rose-700 animate-pulse">
                              Safety Gate Trigger
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => {
                              setEditingQuestionItem({ ...q });
                              setIsQuestionItemModalOpen(true);
                            }}
                            className="p-1.5 text-slate-500 hover:text-[#186AAB] rounded-lg hover:bg-slate-100 transition"
                            title="Edit Question Text"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteQuestionItem(q.id, q.questionCode)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition"
                            title="Delete Question"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      {/* Question Prompt Text */}
                      <div className="font-bold text-slate-900 text-sm sm:text-base leading-snug">
                        {q.promptText}
                      </div>

                      {q.helpTooltip && (
                        <div className="text-xs text-slate-500 italic">
                          ℹ {q.helpTooltip}
                        </div>
                      )}

                      {/* Response Options Preview */}
                      <div className="pt-2 border-t border-slate-200/80">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                          Patient Rating Scale Options ({q.scaleMin} to {q.scaleMax}):
                        </span>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {optionLabels.map((lbl, optIdx) => (
                            <div key={optIdx} className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 flex items-center justify-between shadow-2xs">
                              <span className="truncate">{lbl}</span>
                              <span className="w-5 h-5 rounded-full bg-slate-100 text-[10px] font-bold flex items-center justify-center text-slate-500 shrink-0 ml-1">
                                {q.scaleMin + optIdx}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-slate-400 bg-slate-50 rounded-2xl">
                No questions found in this assessment version. Click "Add New Question Item" above to add items.
              </div>
            )}

            <div className="pt-3 border-t flex justify-end">
              <button
                onClick={() => setIsQuestionsModalOpen(false)}
                className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      

      {/* ============================================================== */}
      {/* MODAL: ADD / EDIT QUESTION ITEM */}
      {/* ============================================================== */}
      {isQuestionItemModalOpen && editingQuestionItem && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-4 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-lg font-bold text-slate-900 font-['Raleway',sans-serif]">
                {editingQuestionItem.id ? `Edit ${editingQuestionItem.questionCode}` : 'Add New Question Item'}
              </h3>
              <button onClick={() => setIsQuestionItemModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleSaveQuestionItem} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Question Code</label>
                  <input
                    type="text"
                    required
                    value={editingQuestionItem.questionCode || ''}
                    onChange={e => setEditingQuestionItem({ ...editingQuestionItem, questionCode: e.target.value })}
                    placeholder="e.g. SAS-01"
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Category / Dimension</label>
                  <select
                    value={editingQuestionItem.categoryDimension || 'DailyLife'}
                    onChange={e => setEditingQuestionItem({ ...editingQuestionItem, categoryDimension: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold"
                  >
                    <option value="DailyLife">DailyLife (Disturbance)</option>
                    <option value="Withdrawal">Withdrawal (Anxiety/FOMO)</option>
                    <option value="Tolerance">Tolerance (Increasing Use)</option>
                    <option value="PhysicalSymptoms">Physical Symptoms</option>
                    <option value="Salience">Salience</option>
                    <option value="Mood">Mood & Affect</option>
                    <option value="Conflict">Conflict & Relationships</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Question Prompt Text (Seen by Patient)</label>
                <textarea
                  rows={3}
                  required
                  value={editingQuestionItem.promptText || ''}
                  onChange={e => setEditingQuestionItem({ ...editingQuestionItem, promptText: e.target.value })}
                  placeholder="e.g. Missing planned work due to smartphone operation."
                  className="w-full p-2.5 rounded-xl border border-slate-300 font-bold leading-relaxed text-slate-900 text-sm"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Item Order #</label>
                  <input
                    type="number"
                    min={1}
                    value={editingQuestionItem.displayOrder || 1}
                    onChange={e => setEditingQuestionItem({ ...editingQuestionItem, displayOrder: parseInt(e.target.value) || 1 })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-bold"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Scale Min</label>
                  <input
                    type="number"
                    min={0}
                    max={1}
                    value={editingQuestionItem.scaleMin ?? 1}
                    onChange={e => setEditingQuestionItem({ ...editingQuestionItem, scaleMin: parseInt(e.target.value) || 0 })}
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Scale Max</label>
                  <select
                    value={editingQuestionItem.scaleMax || 6}
                    onChange={e => setEditingQuestionItem({ ...editingQuestionItem, scaleMax: parseInt(e.target.value) || 6 })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-bold text-[#186AAB]"
                  >
                    <option value="6">6-point Likert (1 to 6 - SAS-SV Standard)</option>
                    <option value="5">5-point Likert (1 to 5 - BSMAS Standard)</option>
                    <option value="4">4-point Scale (0 to 3 - PHQ-9 Standard)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Clinical Help / Guidance Tooltip (Optional)</label>
                <input
                  type="text"
                  value={editingQuestionItem.helpTooltip || ''}
                  onChange={e => setEditingQuestionItem({ ...editingQuestionItem, helpTooltip: e.target.value })}
                  placeholder="Additional context or guidance shown when user clicks help icon"
                  className="w-full p-2.5 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div className="flex items-center justify-between pt-3 border-t">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingQuestionItem.isCriticalSafetyTrigger || false}
                    onChange={e => setEditingQuestionItem({ ...editingQuestionItem, isCriticalSafetyTrigger: e.target.checked })}
                    className="rounded text-rose-600 h-4 w-4"
                  />
                  <span className="font-semibold text-rose-700">Flag as Safety Gate Trigger</span>
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsQuestionItemModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#186AAB] text-white font-bold hover:bg-[#155b93] shadow-md"
                  >
                    Save Question Item
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      </div>

      {/* Clinical Screening & Symptom Rating Detail Modal */}
      <ClinicalScreeningDetailModal
        isOpen={isScreeningModalOpen}
        onClose={() => setIsScreeningModalOpen(false)}
        report={selectedScreeningReport}
        onResolveEscalation={handleResolveEscalation}
        isEscalationQueue={isEscalationQueueModal}
      />

      {/* Official Medical E-Prescription Modal */}
      <PrescriptionModal
        isOpen={isPrescriptionModalOpen}
        onClose={() => setIsPrescriptionModalOpen(false)}
        prescription={activePrescription}
        canEdit={false}
      />

      {/* Doctor Schedule, Custom Slots & Block Dates Modal */}
      <DoctorScheduleModal
        isOpen={!!scheduleDoctorTarget}
        onClose={() => setScheduleDoctorTarget(null)}
        practitionerId={scheduleDoctorTarget?.id || ''}
        practitionerName={scheduleDoctorTarget?.name || ''}
        onScheduleSaved={() => showToast('✓ Clinician schedule & blocked slots updated.')}
      />

      {/* Clinician Detail Modal */}
      {viewingDoctor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl my-8 text-xs">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-3">
                <img
                  src={
                    viewingDoctor.photoUrl ||
                    viewingDoctor.videoIntroUrl ||
                    'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=150'
                  }
                  alt={viewingDoctor.formattedName}
                  className="w-14 h-14 rounded-2xl object-cover border border-slate-200"
                />
                <div>
                  <h3 className="text-lg font-extrabold text-[#09234B]">
                    {viewingDoctor.formattedName}
                  </h3>
                  <span className="px-2 py-0.5 rounded bg-blue-50 text-[#1672B9] font-bold text-[11px]">
                    {viewingDoctor.specialty}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewingDoctor(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 bg-slate-50 rounded-2xl p-4 border border-slate-200">
              <div>
                <span className="text-slate-400 block text-[10px] font-bold uppercase">Email</span>
                <strong className="text-slate-800">{viewingDoctor.email}</strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] font-bold uppercase">Phone</span>
                <strong className="text-slate-800">{viewingDoctor.phone || '—'}</strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] font-bold uppercase">License / Reg No.</span>
                <strong className="font-mono text-slate-800">{viewingDoctor.licenseNumber || 'Verified'}</strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] font-bold uppercase">Consultation Fee</span>
                <strong className="text-emerald-700">₹{viewingDoctor.fee}</strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] font-bold uppercase">Account Status</span>
                <strong className={viewingDoctor.isActive ? 'text-emerald-700' : 'text-rose-600'}>
                  {viewingDoctor.isActive ? 'Active & Enabled' : 'Disabled'}
                </strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] font-bold uppercase">Sessions</span>
                <strong className="text-slate-800">{viewingDoctor.totalSessions ?? 0}</strong>
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-slate-400 font-bold uppercase text-[10px] block">
                Clinical Bio &amp; Focus
              </span>
              <p className="text-slate-700 leading-relaxed bg-white border border-slate-200 rounded-xl p-3">
                {viewingDoctor.bio || 'No bio added.'}
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                type="button"
                onClick={() => setViewingDoctor(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Patient Detail Modal */}
      {viewingPatient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 space-y-5 shadow-2xl my-8 text-xs">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="text-lg font-extrabold text-[#09234B]">
                  Patient Profile &bull; {viewingPatient.displayName}
                </h3>
                <span className="text-slate-500">{viewingPatient.email}</span>
              </div>
              <button
                type="button"
                onClick={() => setViewingPatient(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-50 border border-slate-200 rounded-2xl p-4">
              <div>
                <span className="text-slate-400 block text-[10px] font-bold uppercase">Cohort</span>
                <strong className="text-[#1672B9]">{viewingPatient.cohort}</strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] font-bold uppercase">Phone</span>
                <strong className="font-mono text-slate-800">{viewingPatient.phoneNumber || '—'}</strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] font-bold uppercase">Status</span>
                <strong className={viewingPatient.isEnabled ? 'text-emerald-700' : 'text-rose-600'}>
                  {viewingPatient.isEnabled ? 'Active' : 'Disabled'}
                </strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] font-bold uppercase">Gender</span>
                <strong className="text-slate-800">{viewingPatient.genderIdentity || 'Other'}</strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] font-bold uppercase">Daily Screen Quota</span>
                <strong className="text-slate-800">{viewingPatient.dailyScreenQuotaMinutes || 120} mins</strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] font-bold uppercase">Registered</span>
                <strong className="text-slate-800">
                  {viewingPatient.createdAtUtc
                    ? new Date(viewingPatient.createdAtUtc).toLocaleDateString()
                    : '—'}
                </strong>
              </div>
            </div>

            {loadingPatientDetail ? (
              <p className="text-slate-500 text-center py-4">Loading screening &amp; consultation history...</p>
            ) : (
              <div className="space-y-4 max-h-64 overflow-y-auto pr-1">
                <div>
                  <h4 className="font-bold text-slate-800 mb-2">
                    Screening Evaluations ({viewingPatient.assessments?.length || 0})
                  </h4>
                  {(viewingPatient.assessments || []).length === 0 ? (
                    <p className="text-slate-400">No backend screening submissions recorded.</p>
                  ) : (
                    <div className="space-y-1.5">
                      {viewingPatient.assessments.map((a: any) => (
                        <div key={a.id} className="rounded-xl border border-slate-200 p-2.5 flex items-center justify-between">
                          <div>
                            <strong className="text-slate-900">{a.code}</strong> &bull;{' '}
                            <span className="text-slate-600">{a.severityLabel}</span>
                          </div>
                          <span className="font-mono font-bold text-[#1672B9]">
                            {a.totalScore}/{a.maxPossibleScore}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <h4 className="font-bold text-slate-800 mb-2">
                    Workflow Consultations ({findConsultationForPatient(viewingPatient.displayName, viewingPatient.id) ? 1 : 0}+)
                  </h4>
                  {consultations
                    .filter(
                      (c) =>
                        c.patientEmail?.toLowerCase() === viewingPatient.email?.toLowerCase() ||
                        c.patientUserId === viewingPatient.id
                    )
                    .map((c) => (
                      <div key={c.id} className="rounded-xl border border-slate-200 p-2.5 mb-1.5 flex items-center justify-between gap-2">
                        <div>
                          <strong className="text-[#09234B] font-mono">{c.consultationId}</strong> &bull;{' '}
                          <span>{c.doctorName}</span>
                          <div className="text-[10px] text-slate-500">{c.appointmentTime}</div>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-[#EAF3FC] text-[#1672B9] font-bold text-[10px]">
                          {c.workflowStatus}
                        </span>
                      </div>
                    ))}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                type="button"
                onClick={() => setViewingPatient(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Patient Add / Edit Modal */}
      {isPatientModalOpen && editingPatient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-4 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-lg font-bold text-slate-900 font-['Raleway',sans-serif]">
                {editingPatient.id ? `Edit Patient: ${editingPatient.displayName}` : 'Register New Patient / Guardian'}
              </h3>
              <button
                type="button"
                onClick={() => setIsPatientModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSavePatient} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">First Name</label>
                  <input
                    type="text"
                    required
                    value={editingPatient.firstName || ''}
                    onChange={(e) => setEditingPatient({ ...editingPatient, firstName: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-bold"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Last Name</label>
                  <input
                    type="text"
                    value={editingPatient.lastName || ''}
                    onChange={(e) => setEditingPatient({ ...editingPatient, lastName: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Display Name</label>
                  <input
                    type="text"
                    value={editingPatient.displayName || ''}
                    onChange={(e) => setEditingPatient({ ...editingPatient, displayName: e.target.value })}
                    placeholder="Auto-filled from First + Last if empty"
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Login Username (Email)</label>
                  <input
                    type="email"
                    required
                    value={editingPatient.email || ''}
                    onChange={(e) => setEditingPatient({ ...editingPatient, email: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  {editingPatient.id ? 'Reset / New Password (Optional)' : 'Initial Password'}
                </label>
                <input
                  type="text"
                  required={!editingPatient.id}
                  value={editingPatient.id ? (editingPatient.newPassword || '') : (editingPatient.password || 'Secret123!')}
                  onChange={(e) =>
                    editingPatient.id
                      ? setEditingPatient({ ...editingPatient, newPassword: e.target.value })
                      : setEditingPatient({ ...editingPatient, password: e.target.value })
                  }
                  placeholder={editingPatient.id ? 'Leave blank to keep current password' : 'Secret123!'}
                  className="w-full p-2.5 rounded-xl border border-slate-300 font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={editingPatient.phoneNumber || ''}
                    onChange={(e) => setEditingPatient({ ...editingPatient, phoneNumber: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Cohort</label>
                  <select
                    value={editingPatient.cohort || 'Adult'}
                    onChange={(e) => setEditingPatient({ ...editingPatient, cohort: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold"
                  >
                    <option value="Adult">Adult</option>
                    <option value="Parent">Parent / Guardian</option>
                    <option value="Teen">Teen (13-17)</option>
                    <option value="Child">Child (6-12)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Gender Identity</label>
                  <select
                    value={normalizeGenderOption(editingPatient.genderIdentity)}
                    onChange={(e) => setEditingPatient({ ...editingPatient, genderIdentity: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold bg-white"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other's">Other's</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Daily Screen Quota (Mins)</label>
                  <input
                    type="number"
                    min={15}
                    max={600}
                    value={editingPatient.dailyScreenQuotaMinutes ?? 120}
                    onChange={(e) =>
                      setEditingPatient({
                        ...editingPatient,
                        dailyScreenQuotaMinutes: parseInt(e.target.value) || 120
                      })
                    }
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-bold"
                  />
                </div>
              </div>

              {patientSaveError && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-rose-700 font-semibold">
                  {patientSaveError}
                </div>
              )}

              <div className="flex items-center justify-between pt-3 border-t">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingPatient.isEnabled !== false}
                    onChange={(e) => setEditingPatient({ ...editingPatient, isEnabled: e.target.checked })}
                    className="rounded text-[#1672B9] h-4 w-4"
                  />
                  <span className="font-semibold text-slate-700">Account Enabled (Can Sign In)</span>
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsPatientModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingPatient}
                    className="px-5 py-2.5 rounded-xl bg-[#1672B9] hover:bg-[#125ea0] text-white font-bold shadow-md cursor-pointer disabled:opacity-60"
                  >
                    {savingPatient ? 'Saving...' : 'Save Patient'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
