import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import { AssessmentMeta, AssessmentQuestion, AssessmentResult } from '../types';
import { ArrowLeft, Clock, ShieldCheck, CheckCircle, AlertTriangle, Printer, PhoneCall, RefreshCw, BookmarkCheck, Activity } from 'lucide-react';
import confetti from 'canvas-confetti';

interface Props {
  initialCode?: string;
  onBookConsultation: (summary?: { title: string; score: number; maxScore: number; severity: string }) => void;
  onOpenCrisisModal: (helplines?: string[]) => void;
}

export const AssessmentEngineView: React.FC<Props> = ({
  initialCode,
  onBookConsultation,
  onOpenCrisisModal
}) => {
  const [assessments, setAssessments] = useState<AssessmentMeta[]>([]);
  const [selectedAssessment, setSelectedAssessment] = useState<any | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<AssessmentResult | null>(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [autoSaved, setAutoSaved] = useState(false);

  useEffect(() => {
    loadAssessments();
  }, []);

  useEffect(() => {
    if (initialCode && assessments.length > 0) {
      startAssessment(initialCode);
    }
  }, [initialCode, assessments]);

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

  const startAssessment = async (code: string) => {
    setLoading(true);
    setResult(null);
    try {
      const detail = await api.getAssessmentByCode(code);
      if (!detail.isActive) {
        alert(`This assessment (${detail.title}) is currently pending formal clinical committee validation. Please select a clinically validated screening tool.`);
        setLoading(false);
        return;
      }

      const session = await api.startAssessmentSession(code);
      setSelectedAssessment(detail);
      setSessionId(session.sessionId);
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

    // Auto-save draft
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

    // Validate completeness
    const missing = questions.filter(q => answers[q.questionCode] === undefined);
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
      <div className="max-w-3xl mx-auto space-y-8 py-6">
        <button
          onClick={() => {
            setSelectedAssessment(null);
            setResult(null);
          }}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Assessment Directory
        </button>

        {/* Clinical Disclaimer Ribbon */}
        <div className="rounded-xl bg-amber-50 p-3.5 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
          <p>
            <strong>Official Clinical Note:</strong> This digital screening report quantifies behavioral patterns and emotional symptoms. It is a validated screening aid and does not constitute an automated definitive psychiatric diagnosis.
          </p>
        </div>

        {/* Score Card */}
        <div className="rounded-3xl bg-white p-8 border border-slate-200 shadow-md space-y-6">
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

          {/* Sub-Domains Breakdown */}
          {result.subDomainScores && Object.keys(result.subDomainScores).length > 0 && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Behavioral & Symptom Vector Breakdown
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.entries(result.subDomainScores).map(([key, val]) => (
                  <div key={key} className="rounded-xl bg-slate-50 p-3 border border-slate-100 flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                    <span className="font-black text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200">{val}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Interpretation */}
          <div className="space-y-2 rounded-2xl bg-[#EBF3F9] p-5 border border-[#186AAB]/20 text-sm text-slate-800">
            <h4 className="font-bold text-[#186AAB] flex items-center gap-1.5">
              <CheckCircle className="h-4 w-4 text-[#186AAB]" /> Clinical Interpretation:
            </h4>
            <p className="leading-relaxed">{result.clinicalInterpretation}</p>
          </div>

          {/* Recommended Triage Action */}
          <div className="space-y-2 rounded-2xl bg-slate-50 p-5 border border-slate-200 text-sm">
            <h4 className="font-bold text-slate-900">Recommended Next Steps:</h4>
            <p className="text-slate-600 leading-relaxed">{result.recommendedAction}</p>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-4 pt-2">
            <button
              onClick={() => onBookConsultation({
                title: result.title || selectedAssessment?.title || 'Screening Assessment',
                score: result.totalScore,
                maxScore: result.maxScore,
                severity: result.severityLabel || result.severityGrade
              })}
              className="medi-btn medi-btn-primary flex-1 py-3 text-center cursor-pointer shadow-md"
            >
              Book 1-on-1 Consultation (Pre-Session Brief Attached)
            </button>
            <button
              onClick={() => window.print()}
              className="medi-btn medi-btn-outline-dark text-xs py-3 px-5 cursor-pointer"
            >
              <Printer className="h-4 w-4" /> Print / Save Clinical PDF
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
      <div className="max-w-2xl mx-auto space-y-6 py-6">
        <button
          onClick={() => setSelectedAssessment(null)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft className="h-4 w-4" /> Cancel & Exit Test
        </button>

        {/* Header Card */}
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
              <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5 text-[#186AAB]" /> ~{selectedAssessment.estimatedMinutes} mins</span>
            </div>
          </div>

          <h2 className="text-lg font-bold text-[#202A30] uppercase tracking-wide">{selectedAssessment.title}</h2>

          {/* Progress Bar */}
          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full bg-gradient-to-r from-[#186AAB] to-[#38BDF8] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Question Card */}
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

            {/* Dynamic Likert Scale Touch Buttons */}
            <div className="space-y-2 pt-2">
              {Array.from(
                { length: currentQ.scaleMax - currentQ.scaleMin + 1 },
                (_, i) => currentQ.scaleMin + i
              ).map(value => {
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
                      {/* Scale labels based on scale range */}
                      {currentQ.scaleMax === 6 && (
                        value === 1 ? '1 - Strongly Disagree' :
                        value === 2 ? '2 - Disagree' :
                        value === 3 ? '3 - Weakly Disagree' :
                        value === 4 ? '4 - Weakly Agree' :
                        value === 5 ? '5 - Agree' :
                        '6 - Strongly Agree'
                      )}
                      {currentQ.scaleMax === 5 && (
                        value === 1 ? '1 - Never / Very Rarely' :
                        value === 2 ? '2 - Rarely' :
                        value === 3 ? '3 - Sometimes' :
                        value === 4 ? '4 - Often' :
                        '5 - Very Often'
                      )}
                      {currentQ.scaleMax === 3 && (
                        value === 0 ? '0 - Not at all' :
                        value === 1 ? '1 - Several days' :
                        value === 2 ? '2 - More than half the days' :
                        '3 - Nearly every day'
                      )}
                      {currentQ.scaleMax === 4 && (
                        value === 0 ? '0 - Never' :
                        value === 1 ? '1 - Rarely' :
                        value === 2 ? '2 - Sometimes' :
                        value === 3 ? '3 - Often' :
                        '4 - Very Often'
                      )}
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

            {/* Controls */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex(c => c - 1)}
                className="medi-btn medi-btn-outline-dark text-xs py-2 px-5 cursor-pointer disabled:opacity-30"
              >
                Previous
              </button>

              {currentIndex < totalQ - 1 ? (
                <button
                  disabled={currentAnswer === undefined}
                  onClick={() => setCurrentIndex(c => c + 1)}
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

  // --- ASSESSMENT DIRECTORY GRID ---
  return (
    <div className="w-full">
      {/* 100% Full-Width Healthcare Banner with Relative Image */}
      <div className="relative w-full bg-[#09234B] text-white overflow-hidden py-10 lg:py-14 border-b border-slate-200">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{ backgroundImage: `url('/images/hero/hero-phone-addiction.jpg')`, backgroundPosition: 'center 30%' }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#09234B] via-[#09234B]/95 to-[#09234B]/75" />
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E5B54A]">
            <Activity className="w-4 h-4 text-[#E5B54A]" />
            <span>Validated Diagnostic Testing Engine</span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white font-['Raleway',sans-serif]">
            Validated Psychological &amp; Behavioral Screeners
          </h1>
          
          <p className="text-xs sm:text-sm text-white/90 leading-relaxed font-normal max-w-3xl">
            Standardized clinical instruments evaluating smartphone craving, internet compulsion, gaming disorder, and co-occurring mood disruption. Server-side scoring guarantees mathematical integrity.
          </p>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {assessments.map(item => {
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
                  <h3 className="text-base font-bold text-[#202A30] uppercase tracking-wide">{item.title}</h3>
                  <p className="text-xs font-medium text-slate-400">{item.subtitle}</p>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">{item.description}</p>

                <div className="text-[11px] text-slate-500 space-y-1 pt-2 border-t border-slate-100">
                  <p><strong>Standard:</strong> {item.clinicalStandard}</p>
                  <p><strong>Cohort:</strong> {item.targetCohort}</p>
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
                ) : (
                  <button
                    onClick={() => startAssessment(item.code)}
                    className="medi-btn medi-btn-primary w-full cursor-pointer"
                  >
                    Start Screener ({item.questionCount} Questions) &rarr;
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
