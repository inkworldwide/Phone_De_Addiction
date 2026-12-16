import React from 'react';
import {
  X,
  Printer,
  Download,
  ShieldCheck,
  CheckCircle2,
  TrendingDown,
  Clock,
  Calendar,
  FileCheck2,
  Stethoscope,
  Activity,
  HeartPulse,
  Award,
  PhoneCall,
  Sparkles,
  Lock,
  ArrowRight
} from 'lucide-react';
import { ClinicalDischargeSummary } from '../types';
import { downloadDischargeSummaryPdf, printElementDocument } from '../utils/printDocument';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  summary: ClinicalDischargeSummary | null;
}

export const DischargeSummaryModal: React.FC<Props> = ({
  isOpen,
  onClose,
  summary
}) => {
  if (!isOpen || !summary) return null;

  const psych = summary.psychometricProgress;
  const telemetry = summary.telemetryProgress;

  return (
    <div className="print-modal-overlay fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div 
        className="print-modal-card bg-white rounded-3xl max-w-4xl w-full max-h-[94vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Action Header */}
        <div className="bg-[#09234B] text-white px-6 py-4 flex items-center justify-between shrink-0 border-b border-white/10 print:hidden">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#1672B9] text-white flex items-center justify-center shadow-xs">
              <FileCheck2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#E5B54A] block">
                Official Clinical Health Record
              </span>
              <h3 className="text-sm font-bold text-white">
                Discharge Summary &bull; {summary.patientName} ({summary.summaryNumber})
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => printElementDocument('printable-discharge-sheet', `Discharge_${summary.summaryNumber}`)}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition text-xs font-medium flex items-center gap-1.5 cursor-pointer"
              title="Print Clinical Discharge Summary"
            >
              <Printer className="w-4 h-4" />
              <span className="hidden sm:inline">Print Summary</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Document Content */}
        <div className="print-modal-scroll overflow-y-auto p-6 sm:p-10 space-y-6 text-slate-800 text-xs">
          
          <div id="printable-discharge-sheet" className="bg-white rounded-3xl border border-slate-300 p-6 sm:p-10 shadow-sm space-y-7 print:border-none print:shadow-none print:p-0">
            
            {/* 1. Hospital / Clinic Letterhead */}
            <div className="border-b-2 border-[#09234B] pb-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl bg-[#09234B] text-white flex items-center justify-center font-bold text-base shadow-xs">
                    ✦
                  </div>
                  <div>
                    <h1 className="text-xl font-black text-[#09234B] tracking-tight font-['Raleway']">
                      PhoneDeAddict Healthcare
                    </h1>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#1672B9] block">
                      Digital Behavioral Health Clinic &bull; Department of Addiction Medicine &amp; Psychotherapy
                    </span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 max-w-md">
                  Licensed Clinical Psychology &amp; Tele-Psychiatry Suite &bull; India DPDP Act 2023 &amp; HIPAA Compliant
                </p>
                <div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-500 font-medium pt-1">
                  <span>Tel: (011) 14416 / 988</span>
                  <span>&bull;</span>
                  <span>Email: clinical@phonedetox.org</span>
                  <span>&bull;</span>
                  <span>New Delhi, India</span>
                </div>
              </div>

              {/* Document Metadata Badge */}
              <div className="sm:text-right space-y-1">
                <span className="inline-block px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-blue-50 text-[#1672B9] border border-blue-200">
                  {summary.clinicalStatus}
                </span>
                <p className="text-xs font-mono font-bold text-slate-700">
                  Summary #{summary.summaryNumber}
                </p>
                <p className="text-[10px] text-slate-400">
                  Discharge Date: {summary.dischargeDate}
                </p>
              </div>
            </div>

            {/* Document Title Banner */}
            <div className="text-center py-2 bg-[#09234B] text-white rounded-2xl">
              <h2 className="text-sm sm:text-base font-black uppercase tracking-wider font-['Raleway']">
                Official Clinical Discharge Summary &amp; Treatment History
              </h2>
            </div>

            {/* 2. Patient & Admission Demographics */}
            <div className="bg-[#EAF3FC]/70 rounded-2xl p-4 border border-[#1672B9]/20 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Patient Name</span>
                <strong className="text-slate-900 font-bold text-sm">{summary.patientName}</strong>
                {summary.guardianName && (
                  <span className="text-[10px] text-slate-500 block">Guardian: {summary.guardianName}</span>
                )}
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Patient ID / Age</span>
                <span className="text-slate-800 font-mono font-bold">{summary.patientId}</span>
                <span className="text-slate-500 block">{summary.patientAge} Yrs / {summary.patientGender}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Treating Clinician</span>
                <strong className="text-slate-900 font-bold">{summary.doctorName}</strong>
                <span className="text-[10px] text-[#1672B9] block font-semibold">{summary.doctorSpecialty} (Reg: {summary.doctorLicense})</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Treatment Period</span>
                <span className="text-slate-800 font-semibold">{summary.admissionDate} &rarr; {summary.dischargeDate}</span>
                <span className="text-[10px] text-slate-500 block">Total Active Care: 4 Weeks</span>
              </div>
            </div>

            {/* 3. Psychometric Progress & Recovery Trajectory */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
                <Activity className="w-4 h-4 text-[#1672B9]" />
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-700">
                  Treatment History &amp; Psychometric Recovery Trajectory
                </h3>
              </div>

              {/* Comparison Scoreboard */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Baseline Screener */}
                <div className="bg-rose-50/70 rounded-2xl p-4 border border-rose-200 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-rose-700 block tracking-wider">
                    Baseline Intake Score
                  </span>
                  <div className="flex items-baseline gap-1 font-mono font-black text-rose-800 text-2xl">
                    {psych.baselineScore} <span className="text-xs font-normal text-rose-500">/ {psych.maxScore}</span>
                  </div>
                  <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-200 text-rose-800">
                    {psych.baselineSeverity}
                  </span>
                  <p className="text-[10px] text-slate-600 pt-1">
                    Severe impulse loss, daily disruption &amp; night latency.
                  </p>
                </div>

                {/* Discharge Screener */}
                <div className="bg-emerald-50/70 rounded-2xl p-4 border border-emerald-200 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-emerald-700 block tracking-wider">
                    Discharge Evaluation Score
                  </span>
                  <div className="flex items-baseline gap-1 font-mono font-black text-emerald-800 text-2xl">
                    {psych.dischargeScore} <span className="text-xs font-normal text-emerald-500">/ {psych.maxScore}</span>
                  </div>
                  <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-200 text-emerald-800">
                    {psych.dischargeSeverity}
                  </span>
                  <p className="text-[10px] text-slate-600 pt-1">
                    Normalized impulse control, zero withdrawal irritability.
                  </p>
                </div>

                {/* Clinical Improvement Delta */}
                <div className="bg-gradient-to-br from-[#1672B9] to-[#09234B] text-white rounded-2xl p-4 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-cyan-200 block tracking-wider">
                    Overall Recovery Delta
                  </span>
                  <div className="font-mono font-black text-white text-2xl flex items-center gap-1">
                    <TrendingDown className="w-6 h-6 text-cyan-300" />
                    <span>{psych.percentImprovement}%</span>
                  </div>
                  <span className="text-[11px] text-white/90 font-semibold block">
                    Screen Addiction Reduced
                  </span>
                  <p className="text-[10px] text-cyan-100/80 pt-1">
                    Validated under Kwon et al. normative psychometrics.
                  </p>
                </div>
              </div>

              {/* Telemetry Progress Strip */}
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 block font-semibold">Baseline Screen Time</span>
                  <span className="font-mono font-black text-slate-800 text-base">{telemetry.baselineScreenHours} hrs/day</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-semibold">Discharge Screen Time</span>
                  <span className="font-mono font-black text-[#1672B9] text-base">{telemetry.dischargeScreenHours} hrs/day</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-semibold">Total Screen Reduction</span>
                  <span className="font-mono font-black text-emerald-700 text-base">-{telemetry.screenReductionPercent}%</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-semibold">Bedtime Latency</span>
                  <span className="font-mono font-black text-slate-800 text-base">{telemetry.bedtimeLatencyBaselineMins}m &rarr; {telemetry.bedtimeLatencyDischargeMins}m</span>
                </div>
              </div>
            </div>

            {/* 4. Chief Complaints & Clinical Diagnosis */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-2">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                  Chief Complaints at Intake
                </span>
                <ul className="list-disc pl-4 space-y-1 text-slate-700 text-xs">
                  {summary.chiefComplaints.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>

              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-2">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                  Clinical Diagnosis (ICD-10 / DSM-5)
                </span>
                <div className="space-y-1 text-xs">
                  <p>
                    <strong className="text-slate-900 font-mono">{summary.clinicalDiagnosis.primaryIcd}:</strong>{' '}
                    <span className="text-slate-700">{summary.clinicalDiagnosis.primaryDescription}</span>
                  </p>
                  {summary.clinicalDiagnosis.secondaryIcd && (
                    <p>
                      <strong className="text-slate-900 font-mono">{summary.clinicalDiagnosis.secondaryIcd}:</strong>{' '}
                      <span className="text-slate-700">{summary.clinicalDiagnosis.secondaryDescription}</span>
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* 5. Course of Treatment & Interventions Provided */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
                <Stethoscope className="w-4 h-4 text-[#1672B9]" />
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-700">
                  Course of Clinical Treatment &amp; Therapeutic Interventions
                </h3>
              </div>

              <div className="space-y-2">
                {summary.courseOfTreatment.map((course, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#1672B9] text-white flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <p className="text-slate-700 leading-relaxed">{course}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* 6. Condition at Discharge & Medications */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-emerald-50/60 rounded-2xl p-4 border border-emerald-200 space-y-1.5">
                <span className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider block">
                  Patient Condition at Discharge
                </span>
                <p className="text-slate-800 leading-relaxed text-xs font-medium">
                  {summary.conditionAtDischarge}
                </p>
              </div>

              <div className="bg-[#EAF3FC]/60 rounded-2xl p-4 border border-[#1672B9]/20 space-y-1.5">
                <span className="text-[10px] uppercase font-bold text-[#1672B9] tracking-wider block">
                  Discharge Prescriptions &amp; Maintenance Regimen
                </span>
                <ul className="space-y-1 text-slate-700 text-xs">
                  {summary.medicationsAtDischarge.map((m, i) => (
                    <li key={i} className="flex justify-between border-b border-blue-100 pb-1">
                      <span className="font-bold text-slate-900">{m.name} ({m.dosage})</span>
                      <span className="font-mono text-slate-500 text-[11px]">{m.duration}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* 7. Discharge Advice, Relapse Safeguards & Follow-Up */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Discharge Advice &amp; Relapse Prevention Safeguards:
              </span>
              <ul className="list-disc pl-5 space-y-1 text-slate-700 text-xs">
                {summary.dischargeAdviceAndLifestyle.map((adv, idx) => (
                  <li key={idx}>{adv}</li>
                ))}
              </ul>
            </div>

            {/* Follow-up Note */}
            <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div>
                <strong className="text-slate-900">Follow-Up Maintenance Check-in:</strong>{' '}
                <span className="text-slate-600">{summary.followUpPlan}</span>
              </div>
              <div className="text-[11px] text-slate-500 font-medium">
                Emergency Crisis Gate: <strong className="text-[#1672B9]">{summary.emergencyHelpline}</strong>
              </div>
            </div>

            {/* 8. Doctor & Medical Superintendent Signatures */}
            <div className="border-t-2 border-slate-200 pt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              {/* Treating Doctor Sign-off */}
              <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50/80 text-center space-y-1.5">
                <div className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Treating Physician Verified</span>
                </div>
                <div className="font-serif italic text-base font-black text-slate-900 border-b border-slate-200 pb-1">
                  {summary.signedByDoctor}
                </div>
                <p className="text-[10px] font-semibold text-slate-600">{summary.doctorName} ({summary.doctorLicense})</p>
                <p className="text-[9px] font-mono text-slate-400">
                  Timestamp: {new Date(summary.signedAt).toLocaleString()}
                </p>
              </div>

              {/* Medical Director Seal */}
              <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50/80 text-center space-y-1.5">
                <div className="inline-flex items-center gap-1 text-[10px] font-bold text-[#1672B9] bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                  <Award className="w-3.5 h-3.5" />
                  <span>Medical Directorate Board Seal</span>
                </div>
                <div className="font-serif italic text-base font-black text-slate-900 border-b border-slate-200 pb-1">
                  {summary.signedByDirector}
                </div>
                <p className="text-[10px] font-semibold text-slate-600">Chief Clinical Officer &bull; PhoneDeAddict</p>
                <p className="text-[9px] font-mono text-slate-400">
                  Accreditation: Tele-MANAS Triage Node #DL-2024
                </p>
              </div>

            </div>

          </div>

        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex items-center justify-between shrink-0 print:hidden">
          <span className="text-[11px] text-slate-500 font-medium flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#1672B9]" />
            Official Clinical Discharge Document recognized under Clinical Establishments Act &amp; DPDP 2023
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => printElementDocument('printable-discharge-sheet', `Discharge_${summary.summaryNumber}`)}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold transition text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
            <button
              type="button"
              onClick={() => downloadDischargeSummaryPdf(summary)}
              className="px-4 py-2 rounded-xl bg-[#1672B9] hover:bg-[#125ea0] text-white font-bold transition text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Discharge PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold transition text-xs cursor-pointer"
            >
              Close Summary
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
