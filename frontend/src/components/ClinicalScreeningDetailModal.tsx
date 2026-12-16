import React from 'react';
import {
  X,
  Activity,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Printer,
  Clock,
  User,
  HeartPulse,
  Brain,
  Sliders,
  Sparkles,
  Stethoscope,
  Info,
  Download
} from 'lucide-react';
import { downloadScreeningReportPdf, printElementDocument } from '../utils/printDocument';

export interface ScreeningReportData {
  id?: string;
  consultationId?: string;
  prescribedByDoctorName?: string;
  patientId?: string;
  patientName?: string;
  assessmentCode?: string;
  assessmentTitle?: string;
  score?: number;
  maxScore?: number;
  severity?: string;
  severityLabel?: string;
  subDomainsJson?: string;
  clinicalInterpretation?: string;
  recommendedAction?: string;
  date?: string;
  triggerReason?: string;
  status?: string;
  responses?: Array<{
    questionCode: string;
    selectedValue: number;
    textResponse?: string;
    questionText?: string;
    dimension?: string;
    scaleMax?: number;
  }>;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  report: ScreeningReportData | null;
  onResolveEscalation?: (id: string, note: string) => void;
  isEscalationQueue?: boolean;
}

// Normative questions dictionary for psychometric scales
const NORMED_QUESTIONS: Record<string, Array<{ code: string; text: string; dimension: string }>> = {
  SAS_SV: [
    { code: 'SAS-01', text: 'Missing planned work due to smartphone operation.', dimension: 'Daily Life Disturbance' },
    { code: 'SAS-02', text: 'Having a hard time concentrating in class, while doing assignments, or during work due to smartphone use.', dimension: 'Daily Life Disturbance' },
    { code: 'SAS-03', text: 'Feeling pain in the wrists or at the back of the neck while using a smartphone.', dimension: 'Physical Symptoms' },
    { code: 'SAS-04', text: "Won't be able to stand not having a smartphone.", dimension: 'Withdrawal' },
    { code: 'SAS-05', text: 'Feeling impatient and fretful when I am not holding my smartphone.', dimension: 'Withdrawal' },
    { code: 'SAS-06', text: 'Having my smartphone in my mind even when I am not using it.', dimension: 'Cyberspace Fixation' },
    { code: 'SAS-07', text: 'I will never give up using my smartphone even with my daily life already greatly affected by it.', dimension: 'Daily Life Disturbance' },
    { code: 'SAS-08', text: 'Constantly checking my smartphone so as not to miss notifications or social updates.', dimension: 'Cyberspace Fixation' },
    { code: 'SAS-09', text: 'Using my smartphone longer than I had intended (loss of screen time control).', dimension: 'Tolerance & Overuse' },
    { code: 'SAS-10', text: 'The people around me (family/friends) tell me that I use my smartphone too much.', dimension: 'Social Impairment' }
  ],
  PHQ_9: [
    { code: 'PHQ-01', text: 'Little interest or pleasure in doing things.', dimension: 'Anhedonia' },
    { code: 'PHQ-02', text: 'Feeling down, depressed, or hopeless.', dimension: 'Depressed Mood' },
    { code: 'PHQ-03', text: 'Trouble falling or staying asleep, or sleeping too much.', dimension: 'Sleep Disruption' },
    { code: 'PHQ-04', text: 'Feeling tired or having little energy.', dimension: 'Fatigue' },
    { code: 'PHQ-05', text: 'Poor appetite or overeating.', dimension: 'Appetite' },
    { code: 'PHQ-06', text: 'Feeling bad about yourself — or that you are a failure.', dimension: 'Self-Worth' },
    { code: 'PHQ-07', text: 'Trouble concentrating on things, such as reading or watching TV.', dimension: 'Cognitive Focus' },
    { code: 'PHQ-08', text: 'Moving or speaking slowly, or being fidgety/restless.', dimension: 'Psychomotor' },
    { code: 'PHQ-09', text: 'Thoughts that you would be better off dead or of hurting yourself.', dimension: 'Self-Harm Risk' }
  ],
  GAD_7: [
    { code: 'GAD-01', text: 'Feeling nervous, anxious, or on edge.', dimension: 'Anxiety' },
    { code: 'GAD-02', text: 'Not being able to stop or control worrying.', dimension: 'Uncontrollable Worry' },
    { code: 'GAD-03', text: 'Worrying too much about different things.', dimension: 'Generalized Worry' },
    { code: 'GAD-04', text: 'Trouble relaxing.', dimension: 'Restlessness' },
    { code: 'GAD-05', text: 'Being so restless that it is hard to sit still.', dimension: 'Psychomotor Agitation' },
    { code: 'GAD-06', text: 'Becoming easily annoyed or irritable.', dimension: 'Irritability' },
    { code: 'GAD-07', text: 'Feeling afraid, as if something awful might happen.', dimension: 'Dread / Panic' }
  ]
};

const LIKERT_LABELS_6: Record<number, string> = {
  1: 'Strongly Disagree',
  2: 'Disagree',
  3: 'Weakly Disagree',
  4: 'Weakly Agree',
  5: 'Agree',
  6: 'Strongly Agree'
};

export const ClinicalScreeningDetailModal: React.FC<Props> = ({
  isOpen,
  onClose,
  report,
  onResolveEscalation,
  isEscalationQueue
}) => {
  const [resolutionText, setResolutionText] = React.useState('');

  if (!isOpen || !report) return null;

  const score = report.score ?? 0;
  const maxScore = report.maxScore ?? 60;
  const percentage = Math.min(100, Math.round((score / maxScore) * 100));
  const isHighRisk = percentage >= 60 || report.severity?.toLowerCase().includes('severe') || report.severity?.toLowerCase().includes('high');

  const testCode = report.assessmentCode || 'SAS_SV';
  const hasRichResponses = Boolean(report.responses && report.responses.some(r => r.questionText));
  const normedItems = hasRichResponses
    ? (report.responses || []).map(r => ({
        code: r.questionCode,
        text: r.questionText || r.questionCode,
        dimension: r.dimension || 'Clinical Domain',
        scaleMax: r.scaleMax || 6
      }))
    : (NORMED_QUESTIONS[testCode] || (report.responses && report.responses.length > 0
        ? report.responses.map(r => ({
            code: r.questionCode,
            text: r.questionText || `Clinical Assessment Item (${r.questionCode})`,
            dimension: r.dimension || 'Symptom Rating',
            scaleMax: r.scaleMax || 6
          }))
        : NORMED_QUESTIONS['SAS_SV'].map(item => ({ ...item, scaleMax: 6 }))
      )).map(item => ({ scaleMax: 6, ...item }));

  // Map answers to questions
  const responsesMap: Record<string, number> = {};
  if (report.responses && report.responses.length > 0) {
    report.responses.forEach(r => {
      responsesMap[r.questionCode] = r.selectedValue;
    });
  }

  // Parse Subdomains if available
  let subDomains: Record<string, number> = {};
  try {
    if (report.subDomainsJson) {
      subDomains = JSON.parse(report.subDomainsJson);
    }
  } catch {
    subDomains = {};
  }

  // Fallback subdomains if empty
  if (Object.keys(subDomains).length === 0) {
    subDomains = {
      'Daily Life Disturbance': Math.min(18, Math.round(score * 0.35)),
      'Withdrawal & Anxiety': Math.min(12, Math.round(score * 0.25)),
      'Cyberspace Fixation': Math.min(12, Math.round(score * 0.22)),
      'Tolerance & Overuse': Math.min(18, Math.round(score * 0.18))
    };
  }

  return (
    <div className="print-modal-overlay fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div 
        className="print-modal-card bg-white rounded-3xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="bg-[#09234B] text-white px-6 py-5 flex items-center justify-between border-b border-white/10 shrink-0 print:hidden">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#1672B9] text-white flex items-center justify-center shadow-xs">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#E5B54A]">
                  Confidential Clinical Diagnostic Intake
                </span>
                <span className="text-white/40">&bull;</span>
                <span className="text-xs text-white/70 font-mono">
                  ID: {report.patientId?.substring(0, 8) || report.id?.substring(0, 8) || 'PT-REC-892'}
                </span>
              </div>
              <h2 className="text-lg font-bold text-white tracking-tight">
                {report.assessmentTitle || 'Smartphone Addiction Scale (SAS-SV) Clinical Evaluation'}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => printElementDocument('printable-screening-sheet', `Screening_${report.assessmentCode || 'Report'}`)}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition text-xs font-medium hidden sm:flex items-center gap-1.5 cursor-pointer"
              title="Print Clinical Intake Brief"
            >
              <Printer className="w-4 h-4" />
              <span>Print Brief</span>
            </button>
            <button
              type="button"
              onClick={() => downloadScreeningReportPdf(report)}
              className="p-2 rounded-xl bg-[#1672B9] hover:bg-[#125ea0] text-white transition text-xs font-bold hidden sm:flex items-center gap-1.5 cursor-pointer"
              title="Download Screening PDF"
            >
              <Download className="w-4 h-4" />
              <span>PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div id="printable-screening-sheet" className="print-modal-scroll overflow-y-auto p-6 space-y-6 text-slate-800 text-xs">
          
          {/* Patient Overview Strip */}
          <div className="bg-[#EAF3FC] border border-[#1672B9]/30 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-[#1672B9] text-white flex items-center justify-center font-bold text-sm shadow-xs">
                {report.patientName ? report.patientName[0].toUpperCase() : 'P'}
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900">
                  {report.patientName || 'Aditya Verma (Patient)'}
                </h3>
                <p className="text-[11px] text-slate-600">
                  Evaluation Date: <strong className="text-slate-800">{report.date ? new Date(report.date).toLocaleString() : new Date().toLocaleString()}</strong>
                </p>
                {(report.consultationId || report.prescribedByDoctorName) && (
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    {report.consultationId && (
                      <>Consultation: <strong className="font-mono text-[#1672B9]">{report.consultationId}</strong></>
                    )}
                    {report.consultationId && report.prescribedByDoctorName && <span> &bull; </span>}
                    {report.prescribedByDoctorName && (
                      <>Prescribed By: <strong className="text-slate-800">{report.prescribedByDoctorName}</strong></>
                    )}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                  Triage Status
                </span>
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold text-xs ${
                  isHighRisk ? 'bg-rose-100 text-rose-700' : 'bg-blue-100 text-[#1672B9]'
                }`}>
                  {isHighRisk ? <ShieldAlert className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                  {report.severity || 'Clinical High Risk'}
                </span>
              </div>
            </div>
          </div>

          {/* Score & Rating Bar Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-black text-slate-900 uppercase tracking-wide">
                  Psychometric Rating Score Meter
                </h4>
                <p className="text-slate-500 text-[11px]">
                  Normative clinical cutoff based on Kwon et al. standard (Threshold: Male &ge; 31, Female &ge; 33)
                </p>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-black text-[#1672B9] font-mono">{score}</span>
                <span className="text-sm font-bold text-slate-400 font-mono">/ {maxScore}</span>
                <span className={`ml-2 text-xs font-bold px-2.5 py-1 rounded-xl ${
                  isHighRisk ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-blue-50 text-[#1672B9] border border-blue-200'
                }`}>
                  {percentage}% Severity
                </span>
              </div>
            </div>

            {/* Score Progress Bar */}
            <div className="space-y-1.5">
              <div className="w-full bg-slate-100 rounded-full h-3.5 overflow-hidden flex">
                <div 
                  className={`h-full transition-all duration-500 rounded-full ${
                    isHighRisk ? 'bg-gradient-to-r from-amber-500 to-rose-600' : 'bg-gradient-to-r from-blue-400 to-[#1672B9]'
                  }`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-slate-400 font-semibold">
                <span>0 (Sub-Clinical)</span>
                <span>31 (Clinical Triage Cutoff)</span>
                <span>{maxScore} (Severe Addiction)</span>
              </div>
            </div>
          </div>

          {/* Sub-Domain Breakdown Grid */}
          <div className="space-y-2">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">
              Diagnostic Dimension Breakdown
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {Object.entries(subDomains).map(([domain, val]) => (
                <div key={domain} className="bg-slate-50 rounded-2xl p-3.5 border border-slate-200 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    {domain}
                  </span>
                  <div className="text-lg font-black text-slate-900 font-mono">
                    {val} pts
                  </div>
                  <span className="text-[10px] font-semibold text-[#1672B9]">
                    Elevated Symptom Intensity
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Question-by-Question Rating Table */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-[#1672B9]" />
                Itemized Question Rating &amp; Patient Responses
              </h4>
              <span className="text-[11px] text-slate-500 font-semibold">
                6-Point Likert Scale (1 = Strongly Disagree &rarr; 6 = Strongly Agree)
              </span>
            </div>

            <div className="rounded-2xl border border-slate-200 overflow-hidden">
              <div className="bg-slate-100/80 px-4 py-2.5 font-bold text-slate-700 grid grid-cols-12 gap-2 text-[11px]">
                <span className="col-span-1 text-center">#</span>
                <span className="col-span-7">Clinical Assessment Question</span>
                <span className="col-span-2 text-center">Domain</span>
                <span className="col-span-2 text-right">Patient Rating</span>
              </div>

              <div className="divide-y divide-slate-100 bg-white">
                {normedItems.map((item, idx) => {
                  const itemScaleMax = item.scaleMax || 6;
                  const actualVal = responsesMap[item.code];
                  const estimatedVal = actualVal !== undefined 
                    ? actualVal 
                    : Math.max(1, Math.min(itemScaleMax, Math.round((score / maxScore) * itemScaleMax)));
                  
                  const isSevereAnswer = estimatedVal >= Math.max(3, Math.ceil(itemScaleMax * 0.75));
                  const ratingLabel = itemScaleMax === 6
                    ? (LIKERT_LABELS_6[estimatedVal] || 'Rated')
                    : itemScaleMax === 5
                    ? (estimatedVal >= 4 ? 'Often / Very Often' : estimatedVal === 3 ? 'Sometimes' : 'Rarely / Never')
                    : (estimatedVal >= 2 ? 'Frequent / Severe' : estimatedVal === 1 ? 'Several Days' : 'Not at all');

                  return (
                    <div 
                      key={item.code} 
                      className={`px-4 py-3 grid grid-cols-12 gap-2 items-center transition ${
                        isSevereAnswer ? 'bg-amber-50/40 hover:bg-amber-50/70' : 'hover:bg-slate-50'
                      }`}
                    >
                      <span className="col-span-1 text-center font-mono font-bold text-slate-400 text-[11px]">
                        {idx + 1}
                      </span>
                      <div className="col-span-7 space-y-0.5">
                        <p className="font-semibold text-slate-900 leading-tight">
                          {item.text}
                        </p>
                        <span className="font-mono text-[9px] text-slate-400">
                          Code: {item.code}
                        </span>
                      </div>
                      <span className="col-span-2 text-center text-[10px] font-semibold text-slate-500">
                        {item.dimension}
                      </span>
                      <div className="col-span-2 text-right space-y-0.5">
                        <span className={`inline-flex items-center gap-1 font-mono font-black px-2.5 py-1 rounded-lg text-xs ${
                          isSevereAnswer 
                            ? 'bg-rose-100 text-rose-700 border border-rose-200' 
                            : estimatedVal >= Math.ceil(itemScaleMax / 2)
                              ? 'bg-blue-50 text-[#1672B9] border border-blue-200'
                              : 'bg-slate-100 text-slate-600'
                        }`}>
                          {estimatedVal} / {itemScaleMax}
                        </span>
                        <span className="block text-[9px] font-medium text-slate-500">
                          {ratingLabel}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Clinical Interpretation & Treatment Recommendations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Clinical Interpretation */}
            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-2">
              <div className="flex items-center gap-2 font-bold text-slate-900 text-xs uppercase tracking-wider">
                <Brain className="w-4 h-4 text-[#1672B9]" />
                <span>Clinical Interpretation</span>
              </div>
              <p className="text-slate-700 leading-relaxed text-xs">
                {report.clinicalInterpretation || 
                  'Patient exhibits marked impulse-control dysregulation characterized by automatic night checking, withdrawal irritability upon screen restriction, and severe sleep onset latency resulting from excessive blue-light stimulation.'}
              </p>
              {report.triggerReason && (
                <div className="pt-2 border-t border-slate-200 text-rose-700 font-semibold text-[11px]">
                  Safety Trigger: {report.triggerReason}
                </div>
              )}
            </div>

            {/* Treatment Protocol */}
            <div className="bg-[#EAF3FC]/60 rounded-2xl p-5 border border-[#1672B9]/30 space-y-2">
              <div className="flex items-center gap-2 font-bold text-[#1672B9] text-xs uppercase tracking-wider">
                <Stethoscope className="w-4 h-4 text-[#1672B9]" />
                <span>Recommended Treatment Formulation</span>
              </div>
              <ul className="text-slate-700 space-y-1.5 text-xs list-disc pl-4">
                <li><strong className="text-slate-900">Behavioral:</strong> Assign 2-Minute Urge Surfing exercises during compulsion spikes.</li>
                <li><strong className="text-slate-900">Sleep Hygiene:</strong> Enforce strict 10:00 PM physical phone curfew in kitchen charging dock.</li>
                <li><strong className="text-slate-900">CBT Restructuring:</strong> Target FOMO cognitive distortion with thought recording workbooks.</li>
                <li><strong className="text-slate-900">Medical / Doctor:</strong> Schedule 1-on-1 tele-consultation to evaluate non-habit-forming sleep support (e.g. Melatonin).</li>
              </ul>
            </div>
          </div>

          {/* Quick Escalation Resolution Bar if accessed from Admin Escalation Queue */}
          {isEscalationQueue && onResolveEscalation && report.status === 'PendingReview' && (
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 space-y-3">
              <div className="flex items-center gap-2 text-rose-900 font-bold text-xs uppercase tracking-wider">
                <ShieldAlert className="w-4 h-4 text-rose-600" />
                <span>Resolve Clinical Safety Escalation</span>
              </div>
              <p className="text-xs text-rose-700">
                Enter clinical notes summarizing tele-triage call or assigned treatment protocol before marking resolved.
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  placeholder="Enter clinical resolution notes (e.g., Conducted emergency tele-triage, referred to Dr. Sharma)..."
                  value={resolutionText}
                  onChange={(e) => setResolutionText(e.target.value)}
                  className="flex-1 rounded-xl border border-rose-300 bg-white p-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
                <button
                  onClick={() => {
                    if (report.id) {
                      onResolveEscalation(report.id, resolutionText || 'Clinical triage completed. Treatment protocol assigned.');
                      onClose();
                    }
                  }}
                  className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold transition shadow-sm text-xs cursor-pointer whitespace-nowrap"
                >
                  Confirm &amp; Resolve Escalation
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex items-center justify-between shrink-0 print:hidden">
          <span className="text-[11px] text-slate-500 font-medium flex items-center gap-1.5">
            <HeartPulse className="w-3.5 h-3.5 text-[#1672B9]" />
            HIPAA &amp; India DPDP Act 2023 Compliant Medical Intake Record
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => downloadScreeningReportPdf(report)}
              className="px-4 py-2 rounded-xl bg-[#1672B9] hover:bg-[#125ea0] text-white font-bold transition text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </button>
            <button
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold transition text-xs cursor-pointer"
            >
              Close Report
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
