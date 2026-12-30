import React from 'react';
import { X, Printer, FlaskConical, CheckCircle2, AlertTriangle, ShieldAlert } from 'lucide-react';
import { ClinicalConsultationRecord, PrescribedLabTestItem, PrescribedLabTestParameterResult } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  consultation: ClinicalConsultationRecord | null;
  labTests: PrescribedLabTestItem[];
}

const FLAG_STYLE: Record<string, string> = {
  Normal: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Negative: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Low: 'bg-amber-50 text-amber-800 border-amber-200',
  High: 'bg-amber-50 text-amber-800 border-amber-200',
  Positive: 'bg-rose-50 text-rose-800 border-rose-200',
  Critical: 'bg-rose-600 text-white border-rose-700',
  Pending: 'bg-slate-100 text-slate-600 border-slate-200'
};

function formatReferenceRange(r: PrescribedLabTestParameterResult): string {
  if (r.resultType === 'Qualitative') {
    return r.expectedNegativeValue || 'Negative';
  }
  if (r.normalMin !== null && r.normalMin !== undefined && r.normalMax !== null && r.normalMax !== undefined) {
    return `${r.normalMin} – ${r.normalMax} ${r.unit || ''}`.trim();
  }
  if (r.normalMax !== null && r.normalMax !== undefined) {
    return `≤ ${r.normalMax} ${r.unit || ''}`.trim();
  }
  if (r.normalMin !== null && r.normalMin !== undefined) {
    return `≥ ${r.normalMin} ${r.unit || ''}`.trim();
  }
  return r.unit || 'See clinical ref';
}

export const LabSummaryReportModal: React.FC<Props> = ({
  isOpen,
  onClose,
  consultation,
  labTests
}) => {
  if (!isOpen || !consultation || labTests.length === 0) return null;

  const round2 = (n: number) => Math.round(n * 100) / 100;
  const totalFee = round2(labTests.reduce((s, t) => s + (Number(t.priceInr) || 0), 0));
  const doctorShare = round2(labTests.reduce((s, t) => s + ((Number(t.priceInr) || 0) * (t.doctorSharePercent || 0)) / 100, 0));
  const labShare = round2(labTests.reduce((s, t) => s + ((Number(t.priceInr) || 0) * (t.clinicLabSharePercent || 0)) / 100, 0));
  const hospitalShare = round2(labTests.reduce((s, t) => s + ((Number(t.priceInr) || 0) * (t.hospitalSharePercent || 0)) / 100, 0));
  const platformShare = round2(labTests.reduce((s, t) => s + ((Number(t.priceInr) || 0) * (t.platformFeePercent || 0)) / 100, 0));

  const allResults = labTests.flatMap((t) => t.results || []);
  const abnormalCount = allResults.filter((r) => r.flag === 'Low' || r.flag === 'High' || r.flag === 'Positive').length;
  const criticalCount = allResults.filter((r) => r.flag === 'Critical').length;
  const normalCount = allResults.filter((r) => r.flag === 'Normal' || r.flag === 'Negative').length;
  const pendingCount = allResults.filter((r) => r.flag === 'Pending').length;

  const handlePrintPdf = () => {
    const sectionsHtml = labTests
      .map((lab) => {
        const rows = (lab.results || [])
          .map((r) => {
            const obs =
              r.resultType === 'Qualitative'
                ? r.observedText || 'Pending'
                : r.observedValue !== null && r.observedValue !== undefined
                ? `${r.observedValue} ${r.unit || ''}`.trim()
                : 'Pending';
            const ref = formatReferenceRange(r);
            const isWarn = r.flag === 'Low' || r.flag === 'High' || r.flag === 'Positive' || r.flag === 'Critical';
            return `<tr>
              <td style="padding:8px;border-bottom:1px solid #e2e8f0;font-weight:600;">${r.parameterName}</td>
              <td style="padding:8px;border-bottom:1px solid #e2e8f0;font-family:monospace;font-weight:800;color:${isWarn ? '#be123c' : '#09234b'};">${obs}</td>
              <td style="padding:8px;border-bottom:1px solid #e2e8f0;color:#475569;">${ref}</td>
              <td style="padding:8px;border-bottom:1px solid #e2e8f0;font-weight:800;color:${isWarn ? '#be123c' : '#047857'};">${r.flag.toUpperCase()}</td>
            </tr>`;
          })
          .join('');

        return `<div style="margin-bottom:20px;border:1px solid #cbd5e1;border-radius:10px;overflow:hidden;">
          <div style="background:#f8fafc;padding:10px 14px;border-bottom:1px solid #e2e8f0;display:flex;justify-content:space-between;">
            <div><strong>${lab.testName}</strong> <span style="font-family:monospace;color:#1672b9;">[${lab.testCode}]</span><br/><small style="color:#64748b;">Dept: ${lab.department} · Sample: ${lab.sampleType} · Report: ${lab.labReportNumber || 'Pending'}</small></div>
            <div style="text-align:right;font-weight:800;color:#09234b;">₹${lab.priceInr}<br/><small>${lab.overallSummaryFlag || lab.status}</small></div>
          </div>
          <table style="width:100%;border-collapse:collapse;font-size:12px;text-align:left;">
            <thead><tr style="background:#f1f5f9;color:#475569;"><th style="padding:8px;">Analyte / Parameter</th><th style="padding:8px;">Observed Result</th><th style="padding:8px;">Normal / Negative Range</th><th style="padding:8px;">Flag</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
          ${lab.pathologistImpression ? `<div style="padding:10px 14px;background:#f8fafc;font-size:12px;border-top:1px solid #e2e8f0;"><strong>Clinical Impression:</strong> ${lab.pathologistImpression}</div>` : ''}
        </div>`;
      })
      .join('');

    const html = `<!doctype html><html><head><title>Lab Summary Report - ${consultation.patientName}</title></head>
      <body style="font-family:Segoe UI,Arial,sans-serif;padding:28px;color:#0f172a;">
        <div style="border-bottom:3px solid #09234b;padding-bottom:14px;margin-bottom:18px;display:flex;justify-content:space-between;align-items:center;">
          <div>
            <h1 style="margin:0;color:#09234b;font-size:20px;">PhoneDeAddict — Clinical Laboratory Summary Report</h1>
            <p style="margin:4px 0 0;color:#475569;font-size:12px;">NABL-Aligned Clinical Diagnostics &amp; Behavioral Neurochemistry Division</p>
          </div>
          <div style="text-align:right;font-size:12px;">
            <div><strong>Consultation:</strong> ${consultation.consultationId}</div>
            <div><strong>Generated:</strong> ${new Date().toLocaleString('en-IN')}</div>
          </div>
        </div>
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px;margin-bottom:18px;font-size:12px;display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <div><strong>Patient:</strong> ${consultation.patientName} (${consultation.patientId})</div>
          <div><strong>Ordering Doctor:</strong> ${consultation.doctorName}</div>
          <div><strong>Age / Gender:</strong> ${consultation.patientAge} yrs · ${consultation.patientGender}</div>
          <div><strong>Summary:</strong> ${normalCount} Normal/Negative · ${abnormalCount} Abnormal · ${criticalCount} Critical</div>
        </div>
        ${sectionsHtml}
        <div style="margin-top:16px;padding:12px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;background:#f8fafc;">
          <strong>Laboratory Billing &amp; Payment Share Breakdown (Total: ₹${totalFee.toLocaleString('en-IN')}):</strong>
          Doctor Share: ₹${doctorShare.toLocaleString('en-IN')} · Clinic/Lab Share: ₹${labShare.toLocaleString('en-IN')} · Hospital Share: ₹${hospitalShare.toLocaleString('en-IN')} · Platform Fee: ₹${platformShare.toLocaleString('en-IN')}
        </div>
      </body></html>`;

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);
    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(html);
      doc.close();
      iframe.contentWindow?.focus();
      setTimeout(() => {
        iframe.contentWindow?.print();
        setTimeout(() => iframe.remove(), 1500);
      }, 250);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col border border-slate-200 overflow-hidden my-4">
        {/* Header */}
        <div className="bg-[#09234B] text-white px-6 py-4 flex items-center justify-between border-b-4 border-[#186AAB]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#186AAB] flex items-center justify-center">
              <FlaskConical className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-black text-base text-white">Clinical Laboratory Summary Report</h3>
              <p className="text-[11px] text-cyan-100">
                {consultation.patientName} ({consultation.patientId}) &bull; Consultation {consultation.consultationId} &bull; {labTests.length} Test(s)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrintPdf}
              className="px-4 py-2 rounded-xl bg-white text-[#09234B] hover:bg-blue-50 font-black text-xs flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Printer className="w-4 h-4 text-[#186AAB]" />
              <span>Print / PDF Report</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-white/80 hover:text-white hover:bg-white/15 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs">
          {/* Clinical Summary Counters */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
              <div className="text-[10px] font-bold uppercase text-emerald-700">Normal / Negative</div>
              <div className="text-xl font-black font-mono text-emerald-900 flex items-center gap-1.5 mt-0.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> {normalCount}
              </div>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3">
              <div className="text-[10px] font-bold uppercase text-amber-700">Out of Range / Positive</div>
              <div className="text-xl font-black font-mono text-amber-900 flex items-center gap-1.5 mt-0.5">
                <AlertTriangle className="w-4 h-4 text-amber-600" /> {abnormalCount}
              </div>
            </div>
            <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3">
              <div className="text-[10px] font-bold uppercase text-rose-700">Critical Alerts</div>
              <div className="text-xl font-black font-mono text-rose-800 flex items-center gap-1.5 mt-0.5">
                <ShieldAlert className="w-4 h-4 text-rose-600" /> {criticalCount}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="text-[10px] font-bold uppercase text-slate-500">Pending Analytes</div>
              <div className="text-xl font-black font-mono text-slate-800 mt-0.5">{pendingCount}</div>
            </div>
          </div>

          {/* Individual Lab Test Result Blocks */}
          {labTests.map((lab) => (
            <div key={lab.id} className="rounded-2xl border border-slate-200 overflow-hidden bg-white shadow-xs">
              <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-black text-sm text-[#09234B]">{lab.testName}</span>
                    <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-blue-50 text-[#186AAB] border border-blue-200">
                      {lab.testCode}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Dept: <strong>{lab.department}</strong> &bull; Sample: <strong>{lab.sampleType}</strong> &bull; Ordered by <strong>{lab.orderedByDoctorName}</strong>
                    {lab.labReportNumber && <> &bull; Report #: <strong className="font-mono">{lab.labReportNumber}</strong></>}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono font-black text-sm text-[#09234B]">₹{lab.priceInr.toLocaleString('en-IN')}</div>
                  <span className={`inline-block mt-0.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                    lab.overallSummaryFlag === 'Critical Alert'
                      ? 'bg-rose-600 text-white border-rose-700'
                      : lab.overallSummaryFlag === 'Abnormal / Review Required'
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : lab.status === 'Completed'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-slate-100 text-slate-600 border-slate-200'
                  }`}>
                    {lab.overallSummaryFlag || (lab.status === 'Pending' ? 'Sample Pending' : 'Evaluated')}
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/70 border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="px-4 py-2.5">Analyte / Test Parameter</th>
                      <th className="px-4 py-2.5">Observed Result</th>
                      <th className="px-4 py-2.5">Reference Range / Expected Normal</th>
                      <th className="px-4 py-2.5 text-right">Interpretation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(lab.results || []).map((r) => (
                      <tr key={r.parameterId} className="hover:bg-slate-50/60">
                        <td className="px-4 py-2.5 font-bold text-slate-800">
                          {r.parameterName}
                          <span className="ml-1.5 font-mono text-[10px] text-slate-400">({r.parameterCode})</span>
                        </td>
                        <td className={`px-4 py-2.5 font-mono font-black ${
                          r.flag === 'Critical' || r.flag === 'Low' || r.flag === 'High' || r.flag === 'Positive'
                            ? 'text-rose-700'
                            : r.flag === 'Normal' || r.flag === 'Negative'
                            ? 'text-[#09234B]'
                            : 'text-slate-400 italic'
                        }`}>
                          {r.resultType === 'Qualitative'
                            ? (r.observedText || 'Pending')
                            : r.observedValue !== null && r.observedValue !== undefined
                            ? `${r.observedValue} ${r.unit || ''}`.trim()
                            : 'Pending'}
                        </td>
                        <td className="px-4 py-2.5 text-slate-600 font-medium">
                          {formatReferenceRange(r)}
                        </td>
                        <td className="px-4 py-2.5 text-right">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-black border ${FLAG_STYLE[r.flag] || FLAG_STYLE.Pending}`}>
                            {r.flag}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {(lab.pathologistImpression || lab.clinicalNotes) && (
                <div className="px-4 py-3 bg-blue-50/40 border-t border-slate-100 space-y-1 text-[11px] text-slate-700">
                  {lab.pathologistImpression && (
                    <div><strong>Lab / Doctor Impression:</strong> {lab.pathologistImpression}</div>
                  )}
                  {lab.clinicalNotes && (
                    <div className="text-slate-500"><strong>Clinical Indication:</strong> {lab.clinicalNotes}</div>
                  )}
                </div>
              )}
            </div>
          ))}

          {/* Financial & Payment Sharing Breakdown */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2">
            <div className="flex items-center justify-between font-black text-slate-900">
              <span>Laboratory Billing &amp; Payment Sharing Summary</span>
              <span className="font-mono text-[#09234B]">Total Lab Fee: ₹{totalFee.toLocaleString('en-IN')}</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center pt-1">
              <div className="rounded-xl bg-white border border-slate-200 p-2.5">
                <div className="text-[10px] font-bold text-slate-500">Doctor Share</div>
                <div className="text-sm font-black font-mono text-[#1672B9]">₹{doctorShare.toLocaleString('en-IN')}</div>
              </div>
              <div className="rounded-xl bg-white border border-slate-200 p-2.5">
                <div className="text-[10px] font-bold text-slate-500">Clinic / Lab Share</div>
                <div className="text-sm font-black font-mono text-amber-700">₹{labShare.toLocaleString('en-IN')}</div>
              </div>
              <div className="rounded-xl bg-white border border-slate-200 p-2.5">
                <div className="text-[10px] font-bold text-slate-500">Hospital Share</div>
                <div className="text-sm font-black font-mono text-indigo-700">₹{hospitalShare.toLocaleString('en-IN')}</div>
              </div>
              <div className="rounded-xl bg-white border border-slate-200 p-2.5">
                <div className="text-[10px] font-bold text-slate-500">Platform Fee</div>
                <div className="text-sm font-black font-mono text-[#09234B]">₹{platformShare.toLocaleString('en-IN')}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
