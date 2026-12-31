import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import {
  getPatientConsultations,
  recordPrescribedScreeningResult,
  subscribeWorkflowStore
} from '../api/clinicalWorkflowStore';
import {
  AssessmentMeta,
  AssessmentQuestion,
  AssessmentResult,
  ClinicalConsultationRecord,
  PrescribedScreeningItem,
  PrescribedTherapyItem,
  UserSession
} from '../types';
import {
  ArrowLeft,
  Clock,
  CheckCircle,
  AlertTriangle,
  Printer,
  RefreshCw,
  BookmarkCheck,
  Activity,
  Stethoscope,
  CreditCard,
  Lock,
  Eye,
  Pill,
  ClipboardList,
  Download,
  Brain
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  ClinicalScreeningDetailModal,
  ScreeningReportData
} from '../components/ClinicalScreeningDetailModal';
import { PrescriptionModal } from '../components/PrescriptionModal';
import { TherapySessionModal } from '../components/TherapySessionModal';
import {
  downloadPrescriptionPdf,
  downloadScreeningReportPdf,
  printElementDocument
} from '../utils/printDocument';
import { normalizeRxMedication } from '../utils/prescriptionUtils';

interface Props {
  session?: UserSession | null;
  initialCode?: string;
  onBookConsultation: (summary?: {
    title: string;
    score: number;
    maxScore: number;
    severity: string;
  }) => void;
  onOpenCrisisModal: (helplines?: string[]) => void;
  onNavigateToAuth?: () => void;
  onNavigateToRegister?: () => void;
}

export const AssessmentEngineView: React.FC<Props> = ({
  session,
  initialCode,
  onBookConsultation,
  onOpenCrisisModal,
  onNavigateToAuth,
  onNavigateToRegister
}) => {
  const [assessments, setAssessments] = useState<AssessmentMeta[]>([]);
  const [consultations, setConsultations] = useState<ClinicalConsultationRecord[]>(() =>
    getPatientConsultations(session || null)
  );
  const [activeTarget, setActiveTarget] = useState<{
    consultationId: string;
    screeningId: string;
    doctorName: string;
  } | null>(null);

  const [selectedAssessment, setSelectedAssessment] = useState<any | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<AssessmentResult | null>(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [autoSaved, setAutoSaved] = useState(false);

  // Detail & Rx modals for completed items
  const [ratingModalReport, setRatingModalReport] = useState<ScreeningReportData | null>(null);
  const [isRatingModalOpen, setIsRatingModalOpen] = useState(false);
  const [rxToView, setRxToView] = useState<ClinicalConsultationRecord['prescription'] | null>(null);
  const [isRxModalOpen, setIsRxModalOpen] = useState(false);
  const [activeTherapy, setActiveTherapy] = useState<PrescribedTherapyItem | null>(null);

  const isClinicianOrAdmin =
    session?.roles?.some(
      (r) =>
        r === 'Psychologist' ||
        r === 'Psychiatrist' ||
        r === 'BehavioralCoach' ||
        r === 'SuperAdmin' ||
        r === 'SuperAdministrator'
    ) || session?.cohort === 'Clinician';

  const isPatient = Boolean(session && !isClinicianOrAdmin);

  useEffect(() => {
    if (!session) {
      setSelectedAssessment(null);
      setSessionId(null);
      setResult(null);
      setAnswers({});
      setActiveTarget(null);
    }
    setConsultations(getPatientConsultations(session || null));
    const unsub = subscribeWorkflowStore(() => {
      setConsultations(getPatientConsultations(session || null));
    });
    return unsub;
  }, [session?.userId, session?.email]);

  useEffect(() => {
    loadAssessments();
  }, []);

  useEffect(() => {
    // Only auto-start initialCode for authenticated clinicians/admins; never auto-start for logged-out visitors or patients
    if (session && isClinicianOrAdmin && initialCode && assessments.length > 0) {
      startAssessment(initialCode);
    }
  }, [session, isClinicianOrAdmin, initialCode, assessments]);

  const loadAssessments = async () => {
    try {
      const data = await api.getAssessments();
      setAssessments(data);
    } catch (err: any) {
      console.error('Error loading assessments:', err);
    } finally {
      setLoading(false);
    }
  };

  const startAssessment = async (
    code: string,
    prescribedTarget?: { consultationId: string; screeningId: string; doctorName: string }
  ) => {
    if (!session) {
      onNavigateToAuth?.();
      return;
    }
    setLoading(true);
    setResult(null);
    setActiveTarget(prescribedTarget || null);
    try {
      const detail = await api.getAssessmentByCode(code);
      if (!detail.isActive) {
        alert(
          `This assessment (${detail.title}) is currently pending formal clinical committee validation.`
        );
        setLoading(false);
        return;
      }

      const sess = await api.startAssessmentSession(code);
      setSelectedAssessment(detail);
      setSessionId(sess.sessionId);
      setCurrentIndex(0);
      setAnswers({});
    } catch (err: any) {
      alert(err.message || 'Error starting assessment session');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAnswer = async (questionCode: string, value: number) => {
    const updated = { ...answers, [questionCode]: value };
    setAnswers(updated);

    if (sessionId) {
      try {
        const payload = Object.entries(updated).map(([k, v]) => ({ questionCode: k, value: v }));
        await api.saveAssessmentDraft(sessionId, payload);
        setAutoSaved(true);
        setTimeout(() => setAutoSaved(false), 2000);
      } catch (err) {
        console.error('Auto-save failed:', err);
      }
    }
  };

  const handleSubmit = async () => {
    if (!sessionId || !selectedAssessment) return;
    const questions: AssessmentQuestion[] = selectedAssessment.questions;

    const missing = questions.filter((q) => answers[q.questionCode] === undefined);
    if (missing.length > 0) {
      alert(`Please answer question ${missing[0].displayOrder} before submitting.`);
      setCurrentIndex(missing[0].displayOrder - 1);
      return;
    }

    setSubmitting(true);
    try {
      const formattedAnswers = Object.entries(answers).map(([k, v]) => ({
        questionCode: k,
        value: v
      }));

      const res = await api.submitAssessment(sessionId, formattedAnswers);
      setResult(res);

      // Persist score + ratings back to the exact Consultation ID & Prescribed Screening item
      if (activeTarget) {
        const richRatings = questions.map((q) => ({
          questionCode: q.questionCode,
          questionText: q.promptText,
          dimension: q.categoryDimension || 'Behavioral Metric',
          selectedValue: answers[q.questionCode],
          scaleMax: q.scaleMax
        }));

        recordPrescribedScreeningResult({
          consultationId: activeTarget.consultationId,
          screeningId: activeTarget.screeningId,
          result: res,
          ratings: richRatings
        });
      }

      if (res.crisisModalTriggered) {
        onOpenCrisisModal(res.crisisHelplines);
      } else {
        confetti({ particleCount: 70, spread: 60 });
      }
    } catch (err: any) {
      alert(err.message || 'Error evaluating assessment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewPrescribedRatings = (
    cons: ClinicalConsultationRecord,
    scr: PrescribedScreeningItem
  ) => {
    setRatingModalReport({
      consultationId: cons.consultationId,
      prescribedByDoctorName: scr.prescribedByDoctorName,
      patientName: cons.patientName,
      patientId: cons.patientId,
      assessmentCode: scr.assessmentCode,
      assessmentTitle: scr.assessmentTitle,
      score: scr.totalScore ?? 0,
      maxScore: scr.maxScore ?? 60,
      severity: scr.severityLabel || scr.severityGrade,
      severityLabel: cons.triageStatus,
      subDomainsJson: scr.subDomainScores ? JSON.stringify(scr.subDomainScores) : undefined,
      clinicalInterpretation: scr.clinicalInterpretation,
      recommendedAction: scr.recommendedAction,
      date: scr.completedAt || scr.prescribedAt,
      responses: scr.ratings?.map((r) => ({
        questionCode: r.questionCode,
        questionText: r.questionText,
        dimension: r.dimension,
        selectedValue: r.selectedValue,
        scaleMax: r.scaleMax
      }))
    });
    setIsRatingModalOpen(true);
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-slate-400">
        <RefreshCw className="h-6 w-6 animate-spin text-[#186AAB] mr-2" /> Loading Diagnostic Engine...
      </div>
    );
  }

  // --- RESULT VIEW ---
  if (result) {
    const isSevere = result.severityGrade === 'Severe' || result.severityGrade === 'Critical';
    const isModerate = result.severityGrade === 'Moderate';

    return (
      <div className="max-w-3xl mx-auto space-y-8 py-6 px-4">
        <button
          onClick={() => {
            setSelectedAssessment(null);
            setResult(null);
            setActiveTarget(null);
          }}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />{' '}
          {isPatient ? 'Back to My Prescribed Screenings' : 'Back to Assessment Directory'}
        </button>

        {activeTarget && (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs text-emerald-900 flex flex-wrap items-center justify-between gap-2">
            <div>
              <strong className="font-bold block">
                Screening Submitted to Your Consultant Doctor
              </strong>
              <span>
                Consultation ID: <strong className="font-mono">{activeTarget.consultationId}</strong>{' '}
                &bull; Prescribed By: <strong>{activeTarget.doctorName}</strong>
              </span>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[11px]">
              Doctor Can Now Review &amp; Prescribe Medicine
            </span>
          </div>
        )}

        <div className="rounded-xl bg-amber-50 p-3.5 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
          <p>
            <strong>Official Clinical Note:</strong> This digital screening report quantifies behavioral patterns and emotional symptoms for clinical review by your consultant doctor.
          </p>
        </div>

        <div id="printable-assessment-result" className="rounded-3xl bg-white p-8 border border-slate-200 shadow-md space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#186AAB] font-['Raleway']">
                Diagnostic Assessment Result
              </span>
              <h2 className="text-2xl font-black text-slate-900">{result.title}</h2>
            </div>
            <div className="text-right">
              <span className="block text-4xl font-black text-slate-900">
                {result.totalScore}
                <span className="text-base font-medium text-slate-400">/{result.maxScore}</span>
              </span>
              <span
                className={`inline-block rounded-full px-3 py-0.5 text-xs font-bold ${
                  isSevere
                    ? 'bg-rose-100 text-rose-700'
                    : isModerate
                    ? 'bg-amber-100 text-amber-700'
                    : 'bg-[#EAF3FC] text-[#1672B9]'
                }`}
              >
                {result.severityLabel}
              </span>
            </div>
          </div>

          {result.subDomainScores && Object.keys(result.subDomainScores).length > 0 && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Behavioral &amp; Symptom Vector Breakdown
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.entries(result.subDomainScores).map(([key, val]) => (
                  <div
                    key={key}
                    className="rounded-xl bg-slate-50 p-3 border border-slate-100 flex items-center justify-between text-xs"
                  >
                    <span className="font-semibold text-slate-700">
                      {key.replace(/([A-Z])/g, ' $1').trim()}
                    </span>
                    <span className="font-black text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200">
                      {val}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2 rounded-2xl bg-[#EBF3F9] p-5 border border-[#186AAB]/20 text-sm text-slate-800">
            <h4 className="font-bold text-[#186AAB] flex items-center gap-1.5">
              <CheckCircle className="h-4 w-4 text-[#186AAB]" /> Clinical Interpretation:
            </h4>
            <p className="leading-relaxed">{result.clinicalInterpretation}</p>
          </div>

          <div className="space-y-2 rounded-2xl bg-slate-50 p-5 border border-slate-200 text-sm">
            <h4 className="font-bold text-slate-900">Recommended Next Steps:</h4>
            <p className="text-slate-600 leading-relaxed">{result.recommendedAction}</p>
          </div>

          <div className="flex flex-wrap gap-3 pt-2 print:hidden">
            {isPatient ? (
              <button
                onClick={() => {
                  setSelectedAssessment(null);
                  setResult(null);
                  setActiveTarget(null);
                }}
                className="medi-btn medi-btn-primary flex-1 py-3 text-center cursor-pointer shadow-md"
              >
                Return to Prescribed Screeners ({activeTarget?.consultationId || 'Consultation'})
              </button>
            ) : (
              <button
                onClick={() =>
                  onBookConsultation({
                    title: result.title || selectedAssessment?.title || 'Screening Assessment',
                    score: result.totalScore,
                    maxScore: result.maxScore,
                    severity: result.severityLabel || result.severityGrade
                  })
                }
                className="medi-btn medi-btn-primary flex-1 py-3 text-center cursor-pointer shadow-md"
              >
                Book 1-on-1 Consultation (Pre-Session Brief Attached)
              </button>
            )}
            <button
              type="button"
              onClick={() => printElementDocument('printable-assessment-result', `Screening_${result.assessmentCode}`)}
              className="medi-btn medi-btn-outline-dark text-xs py-3 px-5 cursor-pointer"
            >
              <Printer className="h-4 w-4" /> Print Report
            </button>
            <button
              type="button"
              onClick={() =>
                downloadScreeningReportPdf({
                  consultationId: activeTarget?.consultationId,
                  prescribedByDoctorName: activeTarget?.doctorName,
                  patientName: session?.displayName || 'Patient',
                  patientId: session?.userId,
                  assessmentCode: result.assessmentCode,
                  assessmentTitle: result.title,
                  score: result.totalScore,
                  maxScore: result.maxScore,
                  severity: result.severityLabel || result.severityGrade,
                  clinicalInterpretation: result.clinicalInterpretation,
                  recommendedAction: result.recommendedAction
                })
              }
              className="medi-btn bg-[#09234B] text-white hover:bg-[#123972] text-xs py-3 px-5 cursor-pointer"
            >
              Download PDF
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- TEST TAKER RUNNER ---
  if (selectedAssessment) {
    const questions: AssessmentQuestion[] = selectedAssessment.questions;
    const currentQ = questions[currentIndex];
    const totalQ = questions.length;
    const progressPercent = ((currentIndex + 1) / totalQ) * 100;
    const currentAnswer = currentQ ? answers[currentQ.questionCode] : undefined;

    return (
      <div className="max-w-2xl mx-auto space-y-6 py-6 px-4">
        <button
          onClick={() => {
            setSelectedAssessment(null);
            setActiveTarget(null);
          }}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" /> Cancel &amp; Return
        </button>

        {activeTarget && (
          <div className="rounded-xl bg-[#EAF3FC] border border-[#1672B9]/25 px-4 py-2.5 text-xs text-slate-800 flex flex-wrap items-center justify-between gap-2">
            <span>
              Consultation: <strong className="font-mono text-[#1672B9]">{activeTarget.consultationId}</strong>
            </span>
            <span>
              Prescribed By: <strong>{activeTarget.doctorName}</strong>
            </span>
          </div>
        )}

        <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span className="font-bold uppercase tracking-wider text-[#186AAB] font-['Raleway']">
              {selectedAssessment.code} &bull; Question {currentIndex + 1} of {totalQ}
            </span>
            <div className="flex items-center gap-2">
              {autoSaved && (
                <span className="flex items-center gap-1 text-emerald-600 font-semibold text-[11px]">
                  <BookmarkCheck className="h-3 w-3" /> Auto-saved
                </span>
              )}
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-[#186AAB]" /> ~{selectedAssessment.estimatedMinutes} mins
              </span>
            </div>
          </div>

          <h2 className="text-lg font-bold text-[#202A30] uppercase tracking-wide">
            {selectedAssessment.title}
          </h2>

          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full bg-gradient-to-r from-[#186AAB] to-[#38BDF8] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {currentQ && (
          <div className="rounded-2xl bg-white p-8 shadow-sm border border-slate-200 space-y-6">
            <div className="space-y-1">
              <span className="text-xs font-bold text-[#186AAB] bg-[#EBF3F9] px-2.5 py-1 rounded-full uppercase tracking-wider font-['Raleway']">
                Item {currentQ.displayOrder}
              </span>
              <h3 className="text-lg font-bold text-[#202A30] leading-snug pt-3">
                {currentQ.promptText}
              </h3>
              {currentQ.helpTooltip && (
                <p className="text-xs text-slate-500 italic pt-1">{currentQ.helpTooltip}</p>
              )}
            </div>

            <div className="space-y-2 pt-2">
              {Array.from(
                { length: currentQ.scaleMax - currentQ.scaleMin + 1 },
                (_, i) => currentQ.scaleMin + i
              ).map((value) => {
                const isSelected = currentAnswer === value;
                return (
                  <button
                    key={value}
                    onClick={() => handleSelectAnswer(currentQ.questionCode, value)}
                    className={`w-full flex items-center justify-between rounded-xl p-4 text-sm font-semibold transition border cursor-pointer ${
                      isSelected
                        ? 'border-[#186AAB] bg-[#EBF3F9] text-[#186AAB] shadow-sm'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-[#186AAB]/40 hover:bg-slate-50'
                    }`}
                  >
                    <span>
                      {currentQ.scaleMax === 6 &&
                        (value === 1
                          ? '1 - Strongly Disagree'
                          : value === 2
                          ? '2 - Disagree'
                          : value === 3
                          ? '3 - Weakly Disagree'
                          : value === 4
                          ? '4 - Weakly Agree'
                          : value === 5
                          ? '5 - Agree'
                          : '6 - Strongly Agree')}
                      {currentQ.scaleMax === 5 &&
                        (value === 1
                          ? '1 - Never / Very Rarely'
                          : value === 2
                          ? '2 - Rarely'
                          : value === 3
                          ? '3 - Sometimes'
                          : value === 4
                          ? '4 - Often'
                          : '5 - Very Often')}
                      {currentQ.scaleMax === 3 &&
                        (value === 0
                          ? '0 - Not at all'
                          : value === 1
                          ? '1 - Several days'
                          : value === 2
                          ? '2 - More than half the days'
                          : '3 - Nearly every day')}
                      {currentQ.scaleMax === 4 &&
                        (value === 0
                          ? '0 - Never'
                          : value === 1
                          ? '1 - Rarely'
                          : value === 2
                          ? '2 - Sometimes'
                          : value === 3
                          ? '3 - Often'
                          : '4 - Very Often')}
                    </span>
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                        isSelected ? 'bg-[#186AAB] text-white' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {value}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((c) => c - 1)}
                className="medi-btn medi-btn-outline-dark text-xs py-2 px-5 cursor-pointer disabled:opacity-30"
              >
                Previous
              </button>

              {currentIndex < totalQ - 1 ? (
                <button
                  disabled={currentAnswer === undefined}
                  onClick={() => setCurrentIndex((c) => c + 1)}
                  className="medi-btn medi-btn-primary text-xs py-2.5 px-6 cursor-pointer disabled:opacity-40"
                >
                  Next Question &rarr;
                </button>
              ) : (
                <button
                  disabled={submitting || currentAnswer === undefined}
                  onClick={handleSubmit}
                  className="medi-btn medi-btn-primary text-xs py-2.5 px-6 cursor-pointer disabled:opacity-40"
                >
                  {submitting ? 'Evaluating Clinically...' : 'Submit Assessment & View Results'}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- REQUIRE AUTHENTICATION BEFORE ACCESSING ANY SCREENING TEST ---
  if (!session) {
    return (
      <div className="py-14 px-4 text-center">
        <div className="max-w-md mx-auto bg-white p-8 rounded-3xl shadow-sm border border-slate-200 space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#f0f7fc] text-[#186AAB] border border-[#cde2f2] flex items-center justify-center mx-auto shadow-xs">
            <Lock className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-black text-slate-900 font-['Raleway',sans-serif]">
            Sign In Required for Clinical Screenings
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Diagnostic screening tests are prescribed strictly to registered patients after consultation booking. Please sign in or create an account to view screenings prescribed by your doctor.
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            {onNavigateToAuth && (
              <button
                type="button"
                onClick={onNavigateToAuth}
                className="medi-btn medi-btn-primary w-full cursor-pointer font-bold shadow-md"
              >
                Sign In
              </button>
            )}
            {onNavigateToRegister && (
              <button
                type="button"
                onClick={onNavigateToRegister}
                className="w-full py-2.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs cursor-pointer"
              >
                Patient Register
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // --- PATIENT PORTAL VIEW: SHOW ONLY DOCTOR-PRESCRIBED SCREENING TESTS PER CONSULTATION ---
  if (isPatient) {
    return (
      <div className="w-full">
        <div className="relative w-full bg-[#09234B] text-white overflow-hidden py-10 lg:py-14 border-b border-slate-200">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-55"
            style={{
              backgroundImage: `url('/images/hero/hero-phone-addiction.jpg')`,
              backgroundPosition: 'center 30%'
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#09234B]/92 via-[#09234B]/70 to-[#09234B]/20" />

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E5B54A]">
              <ClipboardList className="w-4 h-4 text-[#E5B54A]" />
              <span>Doctor-Prescribed Screening Portal &bull; {session?.displayName}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white font-['Raleway',sans-serif]">
              My Prescribed Clinical Screenings &amp; Ratings
            </h1>
            <p className="text-xs sm:text-sm text-white/90 leading-relaxed font-normal max-w-3xl">
              You only see the diagnostic screening tests prescribed specifically for your paid consultations. Each screening is tracked by Consultation ID, prescribing consultant doctor, and symptom rating.
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          {consultations.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200 shadow-sm text-center max-w-2xl mx-auto space-y-5">
              <div className="w-16 h-16 rounded-2xl bg-[#EAF3FC] text-[#1672B9] flex items-center justify-center mx-auto">
                <Stethoscope className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <h2 className="text-xl font-black text-slate-900">
                  No Paid Consultation Bookings Yet
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  To receive tailored screening tests, choose a licensed consultant doctor and complete your consultation booking &amp; payment. Your doctor will then prescribe your screening tests here.
                </p>
              </div>
              <button
                onClick={() => onBookConsultation()}
                className="medi-btn medi-btn-primary px-6 py-3 cursor-pointer"
              >
                Choose Consultant &amp; Book Consultation &rarr;
              </button>
            </div>
          ) : (
            consultations.map((cons) => {
              const completedCount = cons.prescribedScreenings.filter(
                (s) => s.status === 'Completed'
              ).length;

              return (
                <div
                  key={cons.id}
                  className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden"
                >
                  {/* Consultation Metadata Strip */}
                  <div className="bg-[#EAF3FC]/70 border-b border-[#1672B9]/20 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-black text-xs px-2.5 py-0.5 rounded-lg bg-[#09234B] text-white">
                          {cons.consultationId}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                          <CreditCard className="w-3 h-3" /> {cons.paymentStatus} &bull; ₹{cons.feePaid}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700 text-[11px] font-bold">
                          {cons.workflowStatus}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700">
                        Consultant Doctor: <strong>{cons.doctorName}</strong> ({cons.doctorSpecialty}) &bull;{' '}
                        <span className="text-slate-500">{cons.appointmentTime}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {cons.prescription && (
                        <button
                          type="button"
                          onClick={() => {
                            setRxToView(cons.prescription || null);
                            setIsRxModalOpen(true);
                          }}
                          className="px-3.5 py-2 rounded-xl bg-[#09234B] hover:bg-[#123972] text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
                        >
                          <Pill className="w-3.5 h-3.5 text-[#E5B54A]" />
                          <span>View &amp; Print Medicine Rx</span>
                        </button>
                      )}
                      <span className="text-xs font-bold text-[#1672B9]">
                        {completedCount}/{cons.prescribedScreenings.length} Completed
                      </span>
                    </div>
                  </div>

                  {/* 4-Stage Appointment Progress Stepper */}
                  {(() => {
                    const hasScreeners = cons.prescribedScreenings.length > 0;
                    const allScreenersDone =
                      hasScreeners && completedCount === cons.prescribedScreenings.length;
                    const hasRx =
                      Boolean(cons.prescription) ||
                      cons.workflowStatus === 'Medicine Prescribed' ||
                      cons.workflowStatus === 'Discharged';
                    const stages = [
                      { label: '1. Registered & Paid', done: true },
                      { label: '2. Screeners Prescribed', done: hasScreeners },
                      { label: '3. Screenings Completed', done: allScreenersDone || hasRx },
                      { label: '4. Medicine Prescribed', done: hasRx }
                    ];
                    return (
                      <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2">
                          {stages.map((st, idx) => (
                            <div key={st.label} className="flex items-center gap-2">
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                                  st.done
                                    ? 'bg-[#EAF3FC] text-[#09234B] border-[#1672B9]/30'
                                    : 'bg-white text-slate-400 border-slate-200'
                                }`}
                              >
                                <span
                                  className={`w-2 h-2 rounded-full ${
                                    st.done ? 'bg-[#1672B9]' : 'bg-slate-300'
                                  }`}
                                />
                                {st.label}
                              </span>
                              {idx < stages.length - 1 && (
                                <span className="text-slate-300 text-xs font-bold">&rarr;</span>
                              )}
                            </div>
                          ))}
                        </div>
                        <span
                          className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${
                            hasRx
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : allScreenersDone
                              ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}
                        >
                          {hasRx
                            ? 'Appointment Status: Completed (Rx Issued)'
                            : allScreenersDone
                            ? 'Appointment Status: Screenings Done • Awaiting Doctor Rx'
                            : hasScreeners
                            ? 'Appointment Status: In Progress (Complete Screeners)'
                            : 'Appointment Status: Awaiting Doctor Screeners'}
                        </span>
                      </div>
                    );
                  })()}

                  {/* Prescribed Screenings List */}
                  <div className="p-6">
                    {cons.prescribedScreenings.length === 0 ? (
                      <div className="rounded-2xl bg-amber-50 border border-amber-200 p-5 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-3">
                        <div className="space-y-1">
                          <strong className="font-bold text-sm block">
                            Payment Confirmed &bull; Awaiting Doctor&apos;s Screening Prescription
                          </strong>
                          <p>
                            Your consultant <strong>{cons.doctorName}</strong> has received your registration and payment ({cons.consultationId}). Please check back once they prescribe your screening tests.
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {cons.prescribedScreenings.map((scr) => {
                          const isCompleted = scr.status === 'Completed';
                          return (
                            <div
                              key={scr.id}
                              className={`rounded-2xl p-5 border flex flex-col justify-between space-y-4 ${
                                isCompleted
                                  ? 'bg-emerald-50/40 border-emerald-200'
                                  : 'bg-white border-slate-200 shadow-xs hover:border-[#1672B9]'
                              }`}
                            >
                              <div className="space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-mono font-bold text-[#1672B9]">
                                    {scr.assessmentCode}
                                  </span>
                                  <span
                                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                      isCompleted
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : 'bg-amber-100 text-amber-800'
                                    }`}
                                  >
                                    {isCompleted ? 'Completed' : 'Pending Attempt'}
                                  </span>
                                </div>

                                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
                                  {scr.assessmentTitle}
                                </h3>

                                <div className="text-[11px] text-slate-600 space-y-1 pt-1 border-t border-slate-100">
                                  <p>
                                    <strong>Consultation ID:</strong>{' '}
                                    <span className="font-mono">{scr.consultationId}</span>
                                  </p>
                                  <p>
                                    <strong>Prescribed By:</strong> {scr.prescribedByDoctorName}
                                  </p>
                                  {scr.clinicalNotes && (
                                    <p className="italic text-slate-500">
                                      &ldquo;{scr.clinicalNotes}&rdquo;
                                    </p>
                                  )}
                                </div>

                                {isCompleted && (
                                  <div className="rounded-xl bg-white p-3 border border-emerald-200 flex items-center justify-between text-xs">
                                    <div>
                                      <span className="text-[10px] uppercase font-bold text-slate-400 block">
                                        Rating &amp; Score
                                      </span>
                                      <strong className="font-bold text-rose-700 text-[11px]">
                                        {scr.severityLabel || scr.severityGrade}
                                      </strong>
                                    </div>
                                    <span className="font-mono font-black text-lg text-[#1672B9]">
                                      {scr.totalScore}/{scr.maxScore}
                                    </span>
                                  </div>
                                )}
                              </div>

                              <div>
                                {isCompleted ? (
                                  <button
                                    type="button"
                                    onClick={() => handleViewPrescribedRatings(cons, scr)}
                                    className="w-full py-2.5 rounded-xl bg-white border border-emerald-300 hover:bg-emerald-50 text-emerald-800 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                    <span>View Score &amp; Item Ratings</span>
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      startAssessment(scr.assessmentCode, {
                                        consultationId: cons.consultationId,
                                        screeningId: scr.id,
                                        doctorName: scr.prescribedByDoctorName
                                      })
                                    }
                                    className="medi-btn medi-btn-primary w-full cursor-pointer"
                                  >
                                    Attempt Prescribed Screener &rarr;
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Doctor's Prescribed Treatment & Medicine Plan */}
                    {cons.prescribedTherapies && cons.prescribedTherapies.length > 0 && (
                      <div className="mt-5 rounded-2xl bg-indigo-50/55 border border-indigo-200 p-5 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-900">
                            <Brain className="w-4 h-4 text-indigo-700" />
                            <span>Prescribed Behavioral Therapies ({cons.prescribedTherapies.filter(t => t.status === 'Completed').length}/{cons.prescribedTherapies.length} Completed)</span>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {cons.prescribedTherapies.map((thp) => {
                            const done = thp.status === 'Completed';
                            return (
                              <div key={thp.id} className="rounded-xl bg-white border border-indigo-200 p-3.5 flex items-center justify-between gap-3">
                                <div className="space-y-0.5 min-w-0">
                                  <span className="text-[10px] font-mono font-bold text-indigo-700">{thp.moduleCode}</span>
                                  <strong className="block text-xs text-slate-900 truncate">{thp.title}</strong>
                                  <span className="block text-[10px] text-slate-500">Prescribed by {thp.prescribedByDoctorName}</span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setActiveTherapy(thp)}
                                  className={`px-3 py-1.5 rounded-lg font-bold text-[11px] shrink-0 cursor-pointer transition ${
                                    done
                                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                                      : 'bg-indigo-700 text-white hover:bg-indigo-800'
                                  }`}
                                >
                                  {done ? 'Completed (View)' : 'Start Therapy →'}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {cons.prescription ? (
                      <div className="mt-6 rounded-2xl bg-[#EAF3FC]/60 border border-[#1672B9]/30 p-5 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#09234B] text-white text-[11px] font-bold">
                                <Pill className="w-3 h-3 text-[#E5B54A]" />
                                Prescribed Medicine &amp; Treatment Plan
                              </span>
                              <span className="font-mono text-xs font-bold text-[#1672B9]">
                                Rx #{cons.prescription.rxNumber}
                              </span>
                            </div>
                            <p className="text-xs text-slate-700">
                              Prescribed by <strong>{cons.prescription.doctorName}</strong> &bull; Diagnosis:{' '}
                              <strong>{cons.prescription.clinicalDiagnosis}</strong>
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setRxToView(cons.prescription || null);
                                setIsRxModalOpen(true);
                              }}
                              className="px-3.5 py-2 rounded-xl bg-[#09234B] hover:bg-[#123972] text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                            >
                              <Printer className="w-3.5 h-3.5 text-[#E5B54A]" />
                              <span>Print / View Rx</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                cons.prescription && downloadPrescriptionPdf(cons.prescription)
                              }
                              className="px-3.5 py-2 rounded-xl bg-[#1672B9] hover:bg-[#125ea0] text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Download PDF</span>
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {cons.prescription.medications.map((rawMed, mIdx) => {
                            const med = normalizeRxMedication(rawMed);
                            return (
                              <div
                                key={`${cons.id}-rx-med-${mIdx}`}
                                className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-1.5 text-xs"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <strong className="text-[#09234B] font-bold uppercase">
                                    {mIdx + 1}. {med.name}
                                  </strong>
                                  <span className="px-2 py-0.5 rounded-md bg-[#EAF3FC] text-[#1672B9] font-bold text-[10px] border border-[#1672B9]/20">
                                    {med.medType} &bull; Qty {med.totalQty}
                                  </span>
                                </div>
                                <p className="text-slate-700 font-semibold">
                                  <span className="font-mono font-bold text-[#09234B]">
                                    M:{med.morningDose} · A:{med.afternoonDose} · E:{med.eveningDose} · N:{med.nightDose}
                                  </span>{' '}
                                  &bull; <strong>{med.foodTiming}</strong> &bull; {med.duration}
                                </p>
                                {med.instructions && med.instructions.toLowerCase() !== med.foodTiming.toLowerCase() && (
                                  <p className="text-[11px] text-slate-500">
                                    <strong>Instructions:</strong> {med.instructions}
                                  </p>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {cons.prescription.digitalTherapeutics.length > 0 && (
                          <div className="text-xs text-slate-700 bg-white/80 rounded-xl p-3 border border-slate-200">
                            <strong className="text-[#09234B]">Digital Therapeutics &amp; Care Directives: </strong>
                            {cons.prescription.digitalTherapeutics
                              .map(dt => `${dt.intervention} (${dt.schedule})`)
                              .join(' • ')}
                          </div>
                        )}
                      </div>
                    ) : (
                      cons.prescribedScreenings.length > 0 &&
                      completedCount === cons.prescribedScreenings.length && (
                        <div className="mt-5 rounded-2xl bg-indigo-50 border border-indigo-200 p-4 text-xs text-indigo-900 flex items-center justify-between gap-3">
                          <span>
                            All prescribed screenings are completed. <strong>{cons.doctorName}</strong> is reviewing your item ratings to issue your personalized medicine prescription.
                          </span>
                        </div>
                      )
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <ClinicalScreeningDetailModal
          isOpen={isRatingModalOpen}
          onClose={() => setIsRatingModalOpen(false)}
          report={ratingModalReport}
        />

        <PrescriptionModal
          isOpen={isRxModalOpen}
          onClose={() => setIsRxModalOpen(false)}
          prescription={rxToView || null}
          canEdit={false}
        />

        <TherapySessionModal
          isOpen={!!activeTherapy}
          onClose={() => setActiveTherapy(null)}
          therapy={activeTherapy}
        />
      </div>
    );
  }

  // --- LOGGED-OUT VISITOR OR CLINICIAN REFERENCE DIRECTORY ---
  return (
    <div className="w-full">
      <div className="relative w-full bg-[#09234B] text-white overflow-hidden py-10 lg:py-14 border-b border-slate-200">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-55"
          style={{
            backgroundImage: `url('/images/hero/hero-phone-addiction.jpg')`,
            backgroundPosition: 'center 30%'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#09234B]/92 via-[#09234B]/70 to-[#09234B]/20" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E5B54A]">
            <Activity className="w-4 h-4 text-[#E5B54A]" />
            <span>
              {isClinicianOrAdmin
                ? 'Clinician Diagnostic Instrument Reference'
                : 'Validated Diagnostic Testing Engine'}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white font-['Raleway',sans-serif]">
            Validated Psychological &amp; Behavioral Screeners
          </h1>

          <p className="text-xs sm:text-sm text-white/90 leading-relaxed font-normal max-w-3xl">
            {isClinicianOrAdmin
              ? 'Reference catalog of screening instruments prescribable to registered & paid patients inside the Clinician EMR.'
              : 'Register, choose a consultant doctor, and complete payment to receive tailored doctor-prescribed screening evaluations.'}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {!session && (
          <div className="rounded-3xl bg-[#EAF3FC] border border-[#1672B9]/30 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-bold text-[#1672B9] uppercase tracking-wider">
                <Lock className="w-3.5 h-3.5" /> Clinical Consultation Workflow
              </div>
              <h2 className="text-base font-black text-slate-900">
                Sign In or Register &rarr; Choose Consultant &amp; Pay &rarr; Take Prescribed Screenings
              </h2>
              <p className="text-xs text-slate-600 max-w-2xl">
                After registration and consultation fee payment, your doctor prescribes the specific screening tests below for your case.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              {onNavigateToRegister && (
                <button
                  onClick={onNavigateToRegister}
                  className="px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-800 font-bold text-xs hover:bg-slate-50 cursor-pointer"
                >
                  Patient Register
                </button>
              )}
              {onNavigateToAuth && (
                <button
                  onClick={onNavigateToAuth}
                  className="px-4 py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 cursor-pointer"
                >
                  Sign In
                </button>
              )}
              <button
                onClick={() => onBookConsultation()}
                className="px-4 py-2.5 rounded-xl bg-[#1672B9] text-white font-bold text-xs hover:bg-[#125ea0] cursor-pointer"
              >
                Find Consultant &amp; Book &rarr;
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {assessments.map((item) => {
            const isPending = item.approvalStatus === 'PendingClinicalApproval';
            return (
              <div
                key={item.id}
                className={`rounded-2xl p-6 border flex flex-col justify-between transition ${
                  isPending
                    ? 'bg-slate-50 border-slate-200 opacity-80'
                    : 'bg-white border-slate-200 shadow-sm hover:shadow-lg hover:-translate-y-0.5'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#186AAB] font-['Raleway']">
                      {item.code}
                    </span>
                    {isPending ? (
                      <span className="text-[11px] font-bold text-amber-700">
                        Pending Clinical Board
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                        <Clock className="h-3 w-3 text-slate-400" /> {item.estimatedMinutes} Mins
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-[#202A30] uppercase tracking-wide">
                      {item.title}
                    </h3>
                    <p className="text-xs font-medium text-slate-400">{item.subtitle}</p>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">{item.description}</p>

                  <div className="text-[11px] text-slate-500 space-y-1 pt-2 border-t border-slate-100">
                    <p>
                      <strong>Standard:</strong> {item.clinicalStandard}
                    </p>
                    <p>
                      <strong>Cohort:</strong> {item.targetCohort}
                    </p>
                  </div>
                </div>

                <div className="pt-6">
                  {isPending ? (
                    <button
                      disabled
                      className="w-full rounded-full bg-slate-200 py-3 text-xs font-bold uppercase tracking-wider text-slate-500 cursor-not-allowed font-['Raleway']"
                    >
                      Locked (Awaiting Approval)
                    </button>
                  ) : session ? (
                    <button
                      onClick={() => startAssessment(item.code)}
                      className="medi-btn medi-btn-primary w-full cursor-pointer"
                    >
                      Preview Screener ({item.questionCount} Questions) &rarr;
                    </button>
                  ) : (
                    <button
                      onClick={() => onBookConsultation()}
                      className="w-full py-2.5 rounded-full bg-slate-100 hover:bg-[#EAF3FC] text-[#1672B9] font-bold text-xs cursor-pointer transition"
                    >
                      Book Consultant to Prescribe &rarr;
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
