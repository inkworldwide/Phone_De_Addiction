import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import {
  ShieldAlert,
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
  Pill
} from 'lucide-react';
import { PlatformVisibilitySettings, ClinicalConsultationRecord, MedicalPrescription } from '../types';
import { getStoredPlatformVisibility, savePlatformVisibility, defaultVisibilitySettings } from '../api/client';
import { getAllConsultations, subscribeWorkflowStore } from '../api/clinicalWorkflowStore';
import { ClinicalScreeningDetailModal, ScreeningReportData } from '../components/ClinicalScreeningDetailModal';
import { PrescriptionModal } from '../components/PrescriptionModal';

export const AdminPortalView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'hero' | 'sections' | 'blog' | 'doctors' | 'screeners' | 'audit' | 'visibility'>('overview');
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

  // Master Data: Clinicians & Screeners
  const [cliniciansList, setCliniciansList] = useState<any[]>([]);
  const [assessmentsList, setAssessmentsList] = useState<any[]>([]);

  // CMS Content State
  const [cmsContent, setCmsContent] = useState<any>({
    heroSlides: [],
    promoCards: [],
    specializedClinics: [],
    aboutSection: {},
    factCounters: [],
    blogArticles: [],
    crisisHelpdesk: {}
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

  const loadAllAdminData = async () => {
    setLoading(true);
    try {
      const [ov, esc, scrs, pclin, logs, cms, docs, tests] = await Promise.all([
        api.getAdminOverview().catch(() => null),
        api.getAdminEscalations().catch(() => []),
        api.getScreeningSubmissions().catch(() => []),
        api.getPendingClinicians().catch(() => []),
        api.getAuditLogs().catch(() => []),
        api.getCmsContent().catch(() => null),
        api.getAllCliniciansAdmin().catch(() => []),
        api.getAllAssessmentsAdmin().catch(() => [])
      ]);

      if (ov) setOverview(ov);
      if (esc) setEscalations(esc);
      if (scrs) setScreeningSubmissions(scrs);
      if (pclin) setPendingClinicians(pclin);
      if (logs) setAuditLogs(logs);
      if (docs) setCliniciansList(docs);
      if (tests) setAssessmentsList(tests);

      if (cms) {
        // Normalize keys (C# PascalCase to lowercase/camelCase if needed)
        const normalized = {
          heroSlides: cms.heroSlides || cms.HeroSlides || [],
          promoCards: cms.promoCards || cms.PromoCards || [],
          specializedClinics: cms.specializedClinics || cms.SpecializedClinics || [],
          aboutSection: cms.aboutSection || cms.AboutSection || {},
          factCounters: cms.factCounters || cms.FactCounters || [],
          blogArticles: cms.blogArticles || cms.BlogArticles || [],
          crisisHelpdesk: cms.crisisHelpdesk || cms.CrisisHelpdesk || {}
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
  const handleSaveCms = async (updatedContent = cmsContent) => {
    setSavingCms(true);
    try {
      await api.updateCmsContent(updatedContent);
      showToast('✓ CMS Content successfully published to live website!');
      setCmsContent({ ...updatedContent });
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
        setCmsContent({
          heroSlides: reset.heroSlides || reset.HeroSlides || [],
          promoCards: reset.promoCards || reset.PromoCards || [],
          specializedClinics: reset.specializedClinics || reset.SpecializedClinics || [],
          aboutSection: reset.aboutSection || reset.AboutSection || {},
          factCounters: reset.factCounters || reset.FactCounters || [],
          blogArticles: reset.blogArticles || reset.BlogArticles || [],
          crisisHelpdesk: reset.crisisHelpdesk || reset.CrisisHelpdesk || {}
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
  // Clinicians Management
  // -------------------------------------------------------------
  const handleSaveDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDoctor) return;
    try {
      const payload = {
        name: editingDoctor.fullName || editingDoctor.name || '',
        email: editingDoctor.email || '',
        specialty: editingDoctor.specialty || 'Clinical Psychologist',
        yearsOfExperience: editingDoctor.yearsOfExperience || 5,
        consultationFee: editingDoctor.consultationFeeINR || editingDoctor.consultationFee || 1500,
        bio: editingDoctor.bio || '',
        licenseNumber: editingDoctor.licenseNumber || '',
        videoIntroUrl: editingDoctor.photoUrl || '',
        status: editingDoctor.isActive !== false ? 'Verified' : 'Pending'
      };

      if (editingDoctor.id) {
        await api.updateClinician(editingDoctor.id, payload);
        showToast('✓ Clinician profile updated.');
      } else {
        await api.createClinician(payload);
        showToast('✓ New clinician registered successfully with instant login access.');
      }
      setIsDoctorModalOpen(false);
      setEditingDoctor(null);
      const docs = await api.getAllCliniciansAdmin();
      setCliniciansList(docs);
    } catch (err: any) {
      alert(err.message || 'Error saving clinician');
    }
  };

  const handleDeleteDoctor = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to remove Dr. ${name} from active platform directory?`)) return;
    try {
      await api.deleteClinician(id);
      showToast(`✓ Dr. ${name} deactivated.`);
      const docs = await api.getAllCliniciansAdmin();
      setCliniciansList(docs);
    } catch (err: any) {
      alert(err.message || 'Error deleting clinician');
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
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{ backgroundImage: `url('/images/hero/hero-doctor-consultation.jpg')`, backgroundPosition: 'center 35%' }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#09234B] via-[#09234B]/95 to-[#09234B]/75" />
        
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
          { key: 'hero', label: 'Hero Sliders CMS', icon: Sliders, count: cmsContent.heroSlides?.length },
          { key: 'sections', label: 'Page Sections & Clinics', icon: Layers },
          { key: 'blog', label: 'Articles & Protocols CMS', icon: BookOpen, count: cmsContent.blogArticles?.length },
          { key: 'doctors', label: 'Doctors & Clinicians Master Data', icon: Stethoscope, count: cliniciansList.length },
          { key: 'screeners', label: 'Screening Tests Engine', icon: Activity, count: assessmentsList.length },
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
            <button
              onClick={() => {
                setEditingDoctor({
                  fullName: '',
                  email: '',
                  password: 'Secret123!',
                  phone: '+91 98765 43210',
                  specialty: 'Clinical Psychologist',
                  bio: 'Specialist in digital behavioral addictions, impulse control, and Cognitive Behavioral Therapy (CBT).',
                  licenseNumber: 'RCI-CR-2026-' + Math.floor(1000 + Math.random() * 9000),
                  consultationFeeINR: 1500,
                  photoUrl: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400',
                  isActive: true,
                  isVerified: true
                });
                setIsDoctorModalOpen(true);
              }}
              className="flex items-center gap-2 bg-[#186AAB] text-white px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm hover:bg-[#155b93] transition shadow-xs"
            >
              <Plus className="h-4 w-4" /> Add New Doctor / Clinician
            </button>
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
                  {cliniciansList.map((doc: any) => {
                    const docRawName = doc.name || doc.fullName || doc.Name || 'Specialist';
                    const docName = typeof docRawName === 'string' && docRawName.startsWith('Dr.') ? docRawName : `Dr. ${docRawName}`;
                    const fee = doc.consultationFeeINR || doc.consultationFee || doc.ConsultationFee || 1500;
                    const sessionCount = doc.totalSessions ?? doc.sessionCount ?? 0;
                    const isActive = doc.isActive !== false && (doc.status === 'Verified' || doc.Status === 'Verified' || doc.isActive === true);

                    return (
                      <tr key={doc.id} className="hover:bg-slate-50/70 transition">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={doc.photoUrl || 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=150'}
                              alt={docName}
                              className="w-10 h-10 rounded-full object-cover border border-slate-200"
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
                            isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                          }`}>
                            {isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="text-right px-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => {
                                setEditingDoctor({
                                  ...doc,
                                  fullName: doc.name || doc.fullName,
                                  consultationFeeINR: fee
                                });
                                setIsDoctorModalOpen(true);
                              }}
                              className="p-1.5 text-slate-500 hover:text-[#186AAB] rounded-lg hover:bg-slate-100"
                              title="Edit Doctor"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteDoctor(doc.id, docName)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                              title="Delete Doctor"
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
                { key: 'showFreeSasPill', label: '⚡ Free SAS-SV Top Pill Button', desc: 'Prominent header action badge' },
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
                  <label className="font-semibold text-slate-700 block mb-1">Email (Login Identity)</label>
                  <input
                    type="email"
                    required
                    disabled={!!editingDoctor.id}
                    value={editingDoctor.email || ''}
                    onChange={e => setEditingDoctor({ ...editingDoctor, email: e.target.value })}
                    placeholder="doctor@phonedetox.org"
                    className="w-full p-2.5 rounded-xl border border-slate-300 disabled:bg-slate-100"
                  />
                </div>
              </div>

              {!editingDoctor.id && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Initial Password</label>
                    <input
                      type="text"
                      required
                      value={editingDoctor.password || 'Secret123!'}
                      onChange={e => setEditingDoctor({ ...editingDoctor, password: e.target.value })}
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
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Clinical Specialty</label>
                  <select
                    value={editingDoctor.specialty || 'Clinical Psychologist'}
                    onChange={e => setEditingDoctor({ ...editingDoctor, specialty: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold text-slate-800"
                  >
                    <option value="Clinical Psychologist">Clinical Psychologist</option>
                    <option value="Neuro-Psychiatrist">Neuro-Psychiatrist</option>
                    <option value="Behavioral Addiction Specialist">Behavioral Addiction Specialist</option>
                    <option value="Adolescent Screen Counselor">Adolescent Screen Counselor</option>
                    <option value="Sleep & Circadian Medicine">Sleep & Circadian Medicine</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Consultation Fee (INR)</label>
                  <input
                    type="number"
                    min={500}
                    max={10000}
                    required
                    value={editingDoctor.consultationFeeINR || 1500}
                    onChange={e => setEditingDoctor({ ...editingDoctor, consultationFeeINR: parseFloat(e.target.value) || 1500 })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-bold text-emerald-700"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">License / Medical Council Reg Number</label>
                <input
                  type="text"
                  required
                  value={editingDoctor.licenseNumber || ''}
                  onChange={e => setEditingDoctor({ ...editingDoctor, licenseNumber: e.target.value })}
                  placeholder="e.g. RCI-CR-2026-9812 or MCI-8871"
                  className="w-full p-2.5 rounded-xl border border-slate-300 font-mono"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Doctor Photo URL</label>
                <input
                  type="text"
                  value={editingDoctor.photoUrl || ''}
                  onChange={e => setEditingDoctor({ ...editingDoctor, photoUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Professional Bio & Therapeutic Focus</label>
                <textarea
                  rows={3}
                  required
                  value={editingDoctor.bio || ''}
                  onChange={e => setEditingDoctor({ ...editingDoctor, bio: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-300 leading-relaxed"
                />
              </div>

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
                    onClick={() => setIsDoctorModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#186AAB] text-white font-bold hover:bg-[#155b93] shadow-md"
                  >
                    Save Clinician
                  </button>
                </div>
              </div>
            </form>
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
    </div>
  );
};
