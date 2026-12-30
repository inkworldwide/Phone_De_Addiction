import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import { evaluateLabParameterFlag } from '../api/clinicalWorkflowStore';
import {
  ClinicalConsultationRecord,
  PrescribedLabTestItem,
  UserSession
} from '../types';
import {
  FlaskConical,
  Search,
  RefreshCw,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Printer,
  Microscope,
  Barcode,
  FileCheck2
} from 'lucide-react';
import { LabSummaryReportModal } from '../components/LabSummaryReportModal';

interface Props {
  session: UserSession;
}

export const ClinicalLabPortalView: React.FC<Props> = ({ session }) => {
  const [orders, setOrders] = useState<PrescribedLabTestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'All' | 'Pending' | 'Sample Collected' | 'Completed'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Sample Collection & Result Entry Modal State
  const [activeOrder, setActiveOrder] = useState<PrescribedLabTestItem | null>(null);
  const [specimenDraft, setSpecimenDraft] = useState('');
  const [resultDrafts, setResultDrafts] = useState<Record<string, { observedValue: string; observedText: string }>>({});
  const [impressionDraft, setImpressionDraft] = useState('');
  const [savingResult, setSavingResult] = useState(false);

  // Summary Report Modal State
  const [reportState, setReportState] = useState<{
    open: boolean;
    consultation: ClinicalConsultationRecord | null;
    labTests: PrescribedLabTestItem[];
  }>({ open: false, consultation: null, labTests: [] });

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4000);
  };

  const loadOrders = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await api.getLabOrders();
      setOrders(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to load laboratory test orders.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [session?.token]);

  const handleMarkSampleCollected = async (order: PrescribedLabTestItem) => {
    const generatedBarcode = order.specimenBarcode || `SPEC-${Math.floor(100000 + Math.random() * 900000)}`;
    try {
      const updated = await api.updateLabOrderStatus(order.id, 'Sample Collected', generatedBarcode);
      setOrders((prev) => prev.map((o) => (o.id === order.id ? updated : o)));
      showToast(`✓ Sample collected for ${order.patientName || order.consultationId} (Barcode: ${updated.specimenBarcode})`);
    } catch (err: any) {
      alert(err?.message || 'Failed to update sample status.');
    }
  };

  const openResultEntryModal = (order: PrescribedLabTestItem) => {
    const drafts: Record<string, { observedValue: string; observedText: string }> = {};
    (order.results || []).forEach((r) => {
      drafts[r.parameterId] = {
        observedValue: r.observedValue !== null && r.observedValue !== undefined ? String(r.observedValue) : '',
        observedText: r.observedText || (r.resultType === 'Qualitative' ? (r.expectedNegativeValue || 'Negative') : '')
      };
    });
    setResultDrafts(drafts);
    setSpecimenDraft(order.specimenBarcode || `SPEC-${Math.floor(100000 + Math.random() * 900000)}`);
    setImpressionDraft(order.pathologistImpression || '');
    setActiveOrder(order);
  };

  const handleSaveResults = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrder || savingResult) return;
    setSavingResult(true);
    try {
      const payloadResults = (activeOrder.results || []).map((r) => {
        const d = resultDrafts[r.parameterId] || { observedValue: '', observedText: '' };
        if (r.resultType === 'Qualitative') {
          return {
            parameterId: r.parameterId,
            parameterCode: r.parameterCode,
            observedText: d.observedText || 'Negative'
          };
        }
        const parsed = d.observedValue.trim() === '' ? null : parseFloat(d.observedValue);
        return {
          parameterId: r.parameterId,
          parameterCode: r.parameterCode,
          observedValue: Number.isNaN(parsed as number) ? null : parsed
        };
      });

      const updated = await api.recordLabOrderResults(activeOrder.id, {
        results: payloadResults,
        pathologistImpression: impressionDraft,
        specimenBarcode: specimenDraft
      });

      setOrders((prev) => prev.map((o) => (o.id === activeOrder.id ? updated : o)));
      setActiveOrder(null);
      showToast(`✓ Lab Report ${updated.labReportNumber} verified & published (${updated.overallSummaryFlag}).`);
    } catch (err: any) {
      alert(err?.message || 'Unable to save laboratory results.');
    } finally {
      setSavingResult(false);
    }
  };

  const openOrderReport = (items: PrescribedLabTestItem[]) => {
    if (!items || items.length === 0) return;
    const first = items[0];
    const syntheticConsultation: ClinicalConsultationRecord = {
      id: first.consultationId,
      consultationId: first.consultationId,
      appointmentId: first.consultationId,
      patientUserId: first.patientUserId,
      patientName: first.patientName || 'Clinic Patient',
      patientId: first.patientId || first.consultationId,
      patientEmail: first.patientEmail || '',
      patientPhone: '',
      patientAge: first.patientAge || 28,
      patientGender: first.patientGender || 'Adult',
      cohort: 'Adult',
      chiefComplaint: first.clinicalNotes || '',
      intakeDate: first.orderedAt,
      appointmentTime: '',
      consultationMode: 'In-Clinic Physical',
      doctorName: first.orderedByDoctorName,
      doctorSpecialty: first.orderedByDoctorSpecialty,
      doctorLicense: '',
      feePaid: 0,
      paymentMethod: 'UPI',
      paymentStatus: 'PAID',
      invoiceNumber: first.labReportNumber || first.consultationId,
      transactionReference: '',
      paidAt: first.orderedAt,
      workflowStatus: 'Screeners Prescribed',
      triageStatus: 'Mild / Maintenance',
      prescribedScreenings: [],
      soapNote: { subjective: '', objective: '', assessment: '', plan: '', isSigned: false }
    };

    setReportState({
      open: true,
      consultation: syntheticConsultation,
      labTests: items
    });
  };

  const filteredOrders = orders.filter((o) => {
    if (statusFilter !== 'All' && o.status !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      const hay = `${o.patientName || ''} ${o.patientId || ''} ${o.consultationId} ${o.testCode} ${o.testName} ${o.specimenBarcode || ''} ${o.orderedByDoctorName}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const pendingCount = orders.filter((o) => o.status === 'Pending').length;
  const collectedCount = orders.filter((o) => o.status === 'Sample Collected' || o.status === 'In Processing').length;
  const completedCount = orders.filter((o) => o.status === 'Completed').length;
  const alertCount = orders.filter((o) => o.overallSummaryFlag === 'Abnormal / Review Required' || o.overallSummaryFlag === 'Critical Alert').length;
  const labShareEarned = Math.round(
    orders
      .filter((o) => o.status === 'Completed')
      .reduce((s, o) => s + ((Number(o.priceInr) || 0) * (o.clinicLabSharePercent || 0)) / 100, 0) * 100
  ) / 100;

  return (
    <div className="w-full">
      {/* Banner */}
      <div className="relative w-full bg-[#09234B] text-white overflow-hidden py-10 lg:py-12 border-b-4 border-[#186AAB]">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-35"
          style={{ backgroundImage: `url('/images/hero/hero-clinician-emr.jpg')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#09234B]/95 via-[#09234B]/80 to-[#09234B]/40" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#186AAB] px-3 py-1 text-xs font-bold text-white">
              <Microscope className="w-3.5 h-3.5" /> NABL Pathology &amp; Diagnostics Workstation
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-white">
              Clinical Laboratory Orders &amp; Test Result Entry
            </h1>
            <p className="text-xs sm:text-sm text-cyan-100 leading-relaxed">
              Signed in as <strong>{session.displayName}</strong> ({session.email}). Collect patient samples, enter numeric &amp; negative qualitative lab values, auto-flag reference ranges, and publish verified summary reports to ordering doctors and patients.
            </p>
          </div>
          <button
            type="button"
            onClick={loadOrders}
            className="flex items-center gap-2 rounded-xl bg-white text-[#09234B] hover:bg-blue-50 px-4 py-2.5 text-xs font-black shadow-md cursor-pointer shrink-0"
          >
            <RefreshCw className={`w-4 h-4 text-[#186AAB] ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Lab Queue</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {toastMsg && (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-bold text-emerald-800 shadow-xs">
            {toastMsg}
          </div>
        )}

        {errorMsg && (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-bold text-rose-800 flex items-center justify-between">
            <span>{errorMsg}</span>
            <button type="button" onClick={loadOrders} className="px-3 py-1 rounded-lg bg-rose-600 text-white cursor-pointer">Retry</button>
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs">
            <div className="text-[10px] font-bold uppercase text-slate-400">Pending Sample Collection</div>
            <div className="text-2xl font-black font-mono text-amber-700 mt-1 flex items-center gap-2">
              <Clock className="w-5 h-5 text-amber-500" /> {pendingCount}
            </div>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs">
            <div className="text-[10px] font-bold uppercase text-slate-400">Collected / Processing</div>
            <div className="text-2xl font-black font-mono text-[#186AAB] mt-1 flex items-center gap-2">
              <Barcode className="w-5 h-5 text-[#186AAB]" /> {collectedCount}
            </div>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs">
            <div className="text-[10px] font-bold uppercase text-slate-400">Verified Reports</div>
            <div className="text-2xl font-black font-mono text-emerald-700 mt-1 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" /> {completedCount}
            </div>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs">
            <div className="text-[10px] font-bold uppercase text-slate-400">Abnormal / Critical Flags</div>
            <div className="text-2xl font-black font-mono text-rose-700 mt-1 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-rose-600" /> {alertCount}
            </div>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 border-l-4 border-l-amber-500 p-4 shadow-xs">
            <div className="text-[10px] font-bold uppercase text-slate-400">Verified Lab Share</div>
            <div className="text-2xl font-black font-mono text-[#09234B] mt-1">₹{labShareEarned.toLocaleString('en-IN')}</div>
          </div>
        </div>

        {/* Filters & Search */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-1.5 font-bold">
            {(['All', 'Pending', 'Sample Collected', 'Completed'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-2 rounded-xl transition cursor-pointer ${
                  statusFilter === st ? 'bg-[#186AAB] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="relative min-w-[260px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search patient, CONS ID, test code, barcode..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#186AAB]"
            />
          </div>
        </div>

        {/* Lab Orders Table */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#262F36] text-white font-bold uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">Patient &amp; Consultation</th>
                  <th className="py-3.5 px-3">Ordered Clinical Lab Test</th>
                  <th className="py-3.5 px-3">Ordering Doctor</th>
                  <th className="py-3.5 px-3">Sample &amp; Barcode</th>
                  <th className="py-3.5 px-3">Status &amp; Result Flag</th>
                  <th className="py-3.5 px-4 text-right">Lab Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-500">
                      {loading ? 'Loading laboratory orders...' : 'No clinical laboratory orders match your filter.'}
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{order.patientName || 'Patient'}</div>
                        <div className="text-[11px] font-mono text-[#186AAB]">{order.consultationId} &bull; {order.patientId || 'PAT'}</div>
                        <div className="text-[10px] text-slate-400">{order.patientAge || 28} yrs &bull; {order.patientGender || 'Adult'}</div>
                      </td>
                      <td className="py-3.5 px-3 max-w-xs">
                        <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-[#186AAB] border border-blue-200">
                          {order.testCode}
                        </span>
                        <div className="font-bold text-slate-900 mt-1">{order.testName}</div>
                        <div className="text-[10px] text-slate-500">
                          {order.department} &bull; ₹{order.priceInr.toLocaleString('en-IN')} (Lab Share {order.clinicLabSharePercent}%)
                        </div>
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="font-semibold text-slate-800">{order.orderedByDoctorName}</div>
                        <div className="text-[10px] text-slate-500">{order.orderedByDoctorSpecialty}</div>
                        {order.clinicalNotes && (
                          <div className="text-[10px] text-slate-400 italic mt-0.5 line-clamp-2">{order.clinicalNotes}</div>
                        )}
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="font-semibold text-slate-700">{order.sampleType}</div>
                        {order.specimenBarcode ? (
                          <div className="font-mono text-[10px] font-bold text-[#09234B] mt-0.5">
                            Barcode: {order.specimenBarcode}
                          </div>
                        ) : (
                          <div className="text-[10px] text-amber-700 italic mt-0.5">Awaiting draw</div>
                        )}
                      </td>
                      <td className="py-3.5 px-3 space-y-1">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full font-bold text-[10px] border ${
                          order.status === 'Completed'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : order.status === 'Sample Collected'
                            ? 'bg-blue-50 text-[#186AAB] border-blue-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}>
                          {order.status}
                        </span>
                        {order.overallSummaryFlag && (
                          <div>
                            <span className={`inline-block px-2 py-0.5 rounded-full font-bold text-[10px] border ${
                              order.overallSummaryFlag === 'Critical Alert'
                                ? 'bg-rose-600 text-white border-rose-700'
                                : order.overallSummaryFlag === 'Abnormal / Review Required'
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            }`}>
                              {order.overallSummaryFlag}
                            </span>
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {order.status === 'Pending' && (
                            <button
                              type="button"
                              onClick={() => handleMarkSampleCollected(order)}
                              className="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-bold text-[11px] cursor-pointer"
                            >
                              Collect Sample
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => openResultEntryModal(order)}
                            className="px-3 py-1.5 rounded-lg bg-[#186AAB] hover:bg-[#13548a] text-white font-bold text-[11px] cursor-pointer flex items-center gap-1"
                          >
                            <FlaskConical className="w-3.5 h-3.5" />
                            <span>{order.status === 'Completed' ? 'Edit Results' : 'Enter Results'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openOrderReport([order])}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-[11px] cursor-pointer flex items-center gap-1"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>Report</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal: Clinical Lab Technician Result Entry */}
      {activeOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full p-6 sm:p-8 space-y-5 border border-slate-200 my-8">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  Lab Result Entry: {activeOrder.testName}
                </h3>
                <p className="text-xs text-slate-500">
                  {activeOrder.patientName} ({activeOrder.consultationId}) &bull; {activeOrder.testCode} &bull; {activeOrder.sampleType}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveOrder(null)}
                className="text-slate-400 hover:text-slate-700 text-xl font-bold cursor-pointer"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSaveResults} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Specimen Barcode / Accession ID</label>
                <input
                  type="text"
                  value={specimenDraft}
                  onChange={(e) => setSpecimenDraft(e.target.value.toUpperCase())}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono font-bold uppercase"
                />
              </div>

              <div className="space-y-2.5 max-h-[45vh] overflow-y-auto pr-1">
                {(activeOrder.results || []).map((param) => {
                  const draft = resultDrafts[param.parameterId] || { observedValue: '', observedText: '' };
                  const numParsed = draft.observedValue.trim() === '' ? null : parseFloat(draft.observedValue);
                  const liveFlag = evaluateLabParameterFlag(
                    {
                      resultType: param.resultType,
                      normalMin: param.normalMin,
                      normalMax: param.normalMax,
                      expectedNegativeValue: param.expectedNegativeValue || 'Negative',
                      criticalLow: param.criticalLow,
                      criticalHigh: param.criticalHigh
                    },
                    numParsed,
                    draft.observedText
                  );
                  return (
                    <div key={param.parameterId} className="rounded-xl border border-slate-200 bg-slate-50 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <strong className="text-slate-900 block">{param.parameterName}</strong>
                        <span className="text-[11px] text-slate-500">
                          Reference:{' '}
                          {param.resultType === 'Qualitative'
                            ? `Expected ${param.expectedNegativeValue || 'Negative'}`
                            : `${param.normalMin ?? '—'} – ${param.normalMax ?? '—'} ${param.unit}`}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {param.resultType === 'Qualitative' ? (
                          <select
                            value={draft.observedText || 'Negative'}
                            onChange={(e) =>
                              setResultDrafts((prev) => ({
                                ...prev,
                                [param.parameterId]: { ...draft, observedText: e.target.value }
                              }))
                            }
                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-bold text-slate-900"
                          >
                            <option value="Negative">Negative</option>
                            <option value="Non-Reactive">Non-Reactive</option>
                            <option value="Positive">Positive</option>
                            <option value="Borderline / Reactive">Borderline / Reactive</option>
                          </select>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              step="0.01"
                              placeholder="Value"
                              value={draft.observedValue}
                              onChange={(e) =>
                                setResultDrafts((prev) => ({
                                  ...prev,
                                  [param.parameterId]: { ...draft, observedValue: e.target.value }
                                }))
                              }
                              className="w-24 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono font-bold text-slate-900"
                            />
                            <span className="text-[11px] text-slate-500 font-medium">{param.unit}</span>
                          </div>
                        )}
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${
                          liveFlag === 'Normal' || liveFlag === 'Negative'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : liveFlag === 'Critical' || liveFlag === 'Positive'
                            ? 'bg-rose-50 text-rose-800 border-rose-200'
                            : liveFlag === 'Pending'
                            ? 'bg-slate-100 text-slate-500 border-slate-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}>
                          {liveFlag}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Pathologist / Lab Technician Summary Note</label>
                <textarea
                  rows={2}
                  value={impressionDraft}
                  onChange={(e) => setImpressionDraft(e.target.value)}
                  placeholder="Enter lab verification summary or QC notes..."
                  className="w-full rounded-xl border border-slate-300 p-2.5 text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setActiveOrder(null)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingResult}
                  className="px-5 py-2.5 rounded-xl bg-[#186AAB] text-white font-bold hover:bg-[#13548a] shadow-md cursor-pointer disabled:opacity-60 flex items-center gap-1.5"
                >
                  <FileCheck2 className="w-4 h-4" />
                  <span>{savingResult ? 'Saving...' : 'Verify & Publish Lab Report'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Summary Report Modal */}
      <LabSummaryReportModal
        isOpen={reportState.open}
        onClose={() => setReportState({ open: false, consultation: null, labTests: [] })}
        consultation={reportState.consultation}
        labTests={reportState.labTests}
      />
    </div>
  );
};
