import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import { getPatientConsultations, subscribeWorkflowStore, mergeServerLabOrdersIntoConsultations } from '../api/clinicalWorkflowStore';
import { UserSession, CBTModule, Appointment, ClinicalConsultationRecord, MedicalPrescription, PrescribedTherapyItem, PrescribedLabTestItem } from '../types';
import { Waves, Timer, Sparkles, Award, Calendar, Video, Clock, ArrowRight, CheckCircle2, Moon, Smartphone, ChevronRight, ClipboardList, Pill, Eye, Download, Brain, Stethoscope, FlaskConical, Printer } from 'lucide-react';
import { PrescriptionModal } from '../components/PrescriptionModal';
import { RescheduleModal, RescheduleTarget } from '../components/RescheduleModal';
import { TherapySessionModal } from '../components/TherapySessionModal';
import { LabSummaryReportModal } from '../components/LabSummaryReportModal';
import { downloadPrescriptionPdf } from '../utils/printDocument';
import { normalizeRxMedication } from '../utils/prescriptionUtils';

interface Props {
  session: UserSession;
  onOpenUrgeModal: () => void;
  onOpenFocusModal: () => void;
  onStartAssessment: (code?: string) => void;
  onJoinVideoRoom: (appt: Appointment) => void;
  onOpenForest: () => void;
}

export const AdultDashboardView: React.FC<Props> = ({
  session,
  onOpenUrgeModal,
  onOpenFocusModal,
  onStartAssessment,
  onJoinVideoRoom,
  onOpenForest
}) => {
  const [profile, setProfile] = useState<any | null>(null);
  const [cbtModules, setCbtModules] = useState<CBTModule[]>([]);
  const [activeTherapy, setActiveTherapy] = useState<PrescribedTherapyItem | null>(null);
  const [therapyBannerToast, setTherapyBannerToast] = useState<string | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [assessmentsHistory, setAssessmentsHistory] = useState<any[]>([]);
  const [consultations, setConsultations] = useState<ClinicalConsultationRecord[]>(() =>
    getPatientConsultations(session)
  );
  const [activeRx, setActiveRx] = useState<MedicalPrescription | null>(null);
  const [rxModalOpen, setRxModalOpen] = useState(false);
  const [rescheduleTarget, setRescheduleTarget] = useState<RescheduleTarget | null>(null);
  const [labReportModalState, setLabReportModalState] = useState<{
    open: boolean;
    consultation: ClinicalConsultationRecord | null;
    labTests: PrescribedLabTestItem[];
  }>({ open: false, consultation: null, labTests: [] });

  // Daily Check-In Form State
  const [totalMins, setTotalMins] = useState(85);
  const [socialMins, setSocialMins] = useState(30);
  const [gamingMins, setGamingMins] = useState(15);
  const [nightUnlocks, setNightUnlocks] = useState(2);
  const [shutoffTime, setShutoffTime] = useState('22:15');
  const [checkInLogged, setCheckInLogged] = useState(false);

  useEffect(() => {
    loadDashboardData();
    setConsultations(getPatientConsultations(session));
    const unsub = subscribeWorkflowStore(() => {
      setConsultations(getPatientConsultations(session));
    });
    return unsub;
  }, [session?.userId, session?.email]);

  const loadDashboardData = async () => {
    try {
      const [u, cbt, appts, history] = await Promise.all([
        api.getCurrentUser(),
        api.getCbtModules(),
        api.getMyAppointments(),
        api.getAssessmentHistory()
      ]);
      setProfile(u);
      setCbtModules(cbt);
      setAppointments(appts);
      setAssessmentsHistory(history);
      api.getLabOrders().then((orders) => {
        if (Array.isArray(orders)) mergeServerLabOrdersIntoConsultations(orders);
      }).catch(() => {});
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    }
  };

  const handleSaveScreenCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const today = new Date().toISOString().split('T')[0];
      await api.screenTimeCheckIn({
        date: today,
        totalMinutes: Number(totalMins),
        socialMinutes: Number(socialMins),
        gamingMinutes: Number(gamingMins),
        entertainmentMinutes: Math.max(0, totalMins - socialMins - gamingMins),
        nightUnlocks: Number(nightUnlocks),
        shutoffTime
      });
      setCheckInLogged(true);
      setTimeout(() => setCheckInLogged(false), 3000);
      loadDashboardData();
    } catch (err: any) {
      alert(err.message || 'Error recording screen time');
    }
  };

  const prescribedTherapies: PrescribedTherapyItem[] = consultations.flatMap(
    (c) => c.prescribedTherapies || []
  );

  const quota = profile?.dailyQuota || 120;
  const streakDays = profile?.streakDays || 0;
  const coins = profile?.coins || 0;

  return (
    <div className="w-full">
      {/* 100% Full-Width Healthcare Banner with Relative Image */}
      <div className="relative w-full bg-[#09234B] text-white overflow-hidden py-10 lg:py-14 border-b border-slate-200">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-55"
          style={{ backgroundImage: `url('/images/hero/hero-digital-detox.jpg')`, backgroundPosition: 'center 35%' }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#09234B]/92 via-[#09234B]/70 to-[#09234B]/20" />
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#E5B54A] uppercase tracking-wider font-['Raleway']">
                Recovery Stage: Habit Restructuring
              </span>
              {profile?.isAnonymous && (
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-white border border-white/20">
                  Pseudonym Protected
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold uppercase tracking-tight text-white font-['Raleway']">
              Welcome back, {profile?.displayName || session.displayName}
            </h1>
            <p className="text-xs sm:text-sm text-white/90 max-w-xl font-normal leading-relaxed">
              You've logged <strong className="text-white font-bold">{streakDays} consecutive phone-free days</strong> within your target curfew. Your virtual forest is flourishing.
            </p>
          </div>

          {/* Quick Action Buttons: SOS Urge & Focus Timer */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={onOpenUrgeModal}
              className="medi-btn bg-rose-600 hover:bg-rose-700 text-white shadow-lg cursor-pointer"
            >
              <Waves className="h-4 w-4 animate-pulse" /> 2-Min Urge Surfer
            </button>
            <button
              onClick={onOpenFocusModal}
              className="medi-btn medi-btn-primary shadow-lg cursor-pointer"
            >
              <Timer className="h-4 w-4" /> Focus Sprint
            </button>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

      {/* Recovery Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="rounded-2xl bg-white p-5 border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Daily Screen Quota</span>
            <span className="block text-2xl font-black text-slate-900 mt-1">{totalMins} <span className="text-xs font-semibold text-slate-400">/ {quota} mins</span></span>
            <span className="text-[11px] font-semibold text-[#1672B9]">✓ On Track (Within limit)</span>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <Smartphone className="h-6 w-6" />
          </div>
        </div>

        <div className="rounded-2xl bg-white p-5 border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Current Detox Streak</span>
            <span className="block text-2xl font-black text-slate-900 mt-1">{streakDays} Days</span>
            <span className="text-[11px] font-semibold text-indigo-600">Next milestone: 7 Days</span>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <Sparkles className="h-6 w-6" />
          </div>
        </div>

        <div className="rounded-2xl bg-white p-5 border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Detox Coin Wallet</span>
            <span className="block text-2xl font-black text-slate-900 mt-1">{coins} <span className="text-xs font-semibold text-slate-400">Coins</span></span>
            <span className="text-[11px] font-semibold text-slate-500">Earned via CBT & Grounding</span>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF3FC] text-[#1672B9]">
            <Award className="h-6 w-6" />
          </div>
        </div>

        <div
          onClick={onOpenForest}
          className="rounded-2xl bg-gradient-to-br from-[#1672B9] to-[#09234B] p-5 text-white shadow-xs cursor-pointer hover:shadow-md transition flex items-center justify-between"
        >
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-200">Offline Forest</span>
            <span className="block text-2xl font-black text-white mt-1">Stage: {profile?.treeStage || 'Sapling'}</span>
            <span className="text-[11px] font-semibold text-cyan-100 flex items-center gap-1">
              View Forest &amp; NGO Tree &rarr;
            </span>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-white backdrop-blur-xs">
            🌲
          </div>
        </div>
      </div>

      {/* Main Two-Column Workflow */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (2 Cols): Consultations & Prescribed Screeners + CBT Modules + Tele-Consultations */}
        <div className="lg:col-span-2 space-y-8">
          {/* Doctor-Prescribed Screenings & E-Prescriptions */}
          {consultations.length > 0 && (
            <div className="rounded-3xl bg-white p-6 sm:p-8 border border-[#1672B9]/25 shadow-sm space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#EAF3FC] text-[#1672B9] flex items-center justify-center">
                    <ClipboardList className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#202A30] uppercase tracking-wide">
                      My Paid Consultations &amp; Prescribed Screenings
                    </h3>
                    <p className="text-xs text-slate-500">
                      Track your Consultation ID, consultant doctor, prescribed screening tests, and issued E-Prescriptions
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => onStartAssessment()}
                  className="px-3.5 py-1.5 rounded-xl bg-[#1672B9] hover:bg-[#125ea0] text-white font-bold text-xs cursor-pointer transition"
                >
                  Open Screeners Portal &rarr;
                </button>
              </div>

              <div className="space-y-4">
                {consultations.map(cons => (
                  <div key={cons.id} className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-bold px-2 py-0.5 rounded bg-[#09234B] text-white text-[11px]">
                            {cons.consultationId}
                          </span>
                          <strong className="text-slate-900">{cons.doctorName}</strong>
                          <span
                            className={`px-2 py-0.5 rounded-full font-bold text-[10px] border ${
                              cons.prescription || cons.workflowStatus === 'Medicine Prescribed' || cons.workflowStatus === 'Discharged'
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : cons.workflowStatus === 'Screenings Completed'
                                ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
                                : 'bg-sky-50 text-sky-800 border-sky-200'
                            }`}
                          >
                            {cons.paymentStatus} &bull;{' '}
                            {cons.prescription || cons.workflowStatus === 'Medicine Prescribed'
                              ? 'Appointment Completed (Rx Issued)'
                              : cons.workflowStatus}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          Schedule: <strong>{cons.appointmentTime}</strong> &bull; {cons.consultationMode}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {cons.workflowStatus !== 'Discharged' && (
                          <button
                            type="button"
                            onClick={() =>
                              setRescheduleTarget({
                                consultationId: cons.consultationId,
                                appointmentId: cons.appointmentId,
                                patientName: cons.patientName,
                                doctorName: cons.doctorName,
                                currentSlot: cons.appointmentTime
                              })
                            }
                            className="px-3 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                          >
                            <Calendar className="w-3 h-3" />
                            <span>Reschedule</span>
                          </button>
                        )}
                    {cons.prescription && (
                          <>
                            <button
                              onClick={() => {
                                setActiveRx(cons.prescription || null);
                                setRxModalOpen(true);
                              }}
                              className="px-3 py-1 rounded-lg bg-[#09234B] hover:bg-[#123972] text-white font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                            >
                              <Pill className="w-3 h-3 text-[#E5B54A]" />
                              <span>View &amp; Print Rx</span>
                            </button>
                            <button
                              onClick={() => cons.prescription && downloadPrescriptionPdf(cons.prescription)}
                              className="px-3 py-1 rounded-lg bg-[#1672B9] hover:bg-[#125ea0] text-white font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                            >
                              <Download className="w-3 h-3" />
                              <span>Download PDF</span>
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {cons.prescribedScreenings.length === 0 ? (
                      <p className="text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3 text-[11px]">
                        Waiting for <strong>{cons.doctorName}</strong> to prescribe your screening tests for this consultation.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {cons.prescribedScreenings.map(scr => (
                          <div key={scr.id} className="rounded-xl bg-white border border-slate-200 p-3 flex items-center justify-between gap-2">
                            <div>
                              <strong className="text-slate-900 block">{scr.assessmentTitle}</strong>
                              <span className="text-[10px] text-slate-500">
                                Prescribed by {scr.prescribedByDoctorName}
                              </span>
                            </div>
                            {scr.status === 'Completed' ? (
                              <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono font-bold text-[11px] shrink-0">
                                {scr.totalScore}/{scr.maxScore}
                              </span>
                            ) : (
                              <button
                                onClick={() => onStartAssessment(scr.assessmentCode)}
                                className="px-3 py-1.5 rounded-lg bg-[#1672B9] hover:bg-[#125ea0] text-white font-bold text-[11px] cursor-pointer shrink-0"
                              >
                                Attempt &rarr;
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {cons.prescribedTherapies && cons.prescribedTherapies.length > 0 && (
                      <div className="rounded-xl bg-indigo-50/60 border border-indigo-200 p-3 space-y-2">
                        <strong className="text-indigo-950 text-[11px] block">
                          Prescribed Therapies (Post-Screening Behavioral Plan)
                        </strong>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {cons.prescribedTherapies.map((thp) => (
                            <div key={thp.id} className="rounded-lg bg-white border border-indigo-100 p-2.5 flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <strong className="text-slate-900 block truncate">{thp.title}</strong>
                                <span className="text-[10px] text-slate-500">
                                  {thp.moduleCode} &bull; Prescribed by {thp.prescribedByDoctorName}
                                </span>
                              </div>
                              {thp.status === 'Completed' ? (
                                <button
                                  type="button"
                                  onClick={() => setActiveTherapy(thp)}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-[10px] cursor-pointer shrink-0"
                                >
                                  Completed ✓
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setActiveTherapy(thp)}
                                  className="px-3 py-1.5 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white font-bold text-[11px] cursor-pointer shrink-0"
                                >
                                  Start Therapy &rarr;
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {cons.prescribedLabTests && cons.prescribedLabTests.length > 0 && (
                      <div className="rounded-xl bg-blue-50/60 border border-blue-200 p-3 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <strong className="text-[#09234B] text-[11px] flex items-center gap-1.5">
                            <FlaskConical className="w-3.5 h-3.5 text-[#186AAB]" />
                            Ordered Medical &amp; Clinical Laboratory Tests ({cons.prescribedLabTests.length})
                          </strong>
                          <button
                            type="button"
                            onClick={() =>
                              setLabReportModalState({
                                open: true,
                                consultation: cons,
                                labTests: cons.prescribedLabTests || []
                              })
                            }
                            className="px-2.5 py-1 rounded-lg bg-[#09234B] hover:bg-[#123972] text-white font-bold text-[10px] flex items-center gap-1 cursor-pointer"
                          >
                            <Printer className="w-3 h-3 text-[#E5B54A]" />
                            <span>Summary Report</span>
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {cons.prescribedLabTests.map((lab) => (
                            <div key={lab.id} className="rounded-lg bg-white border border-blue-100 p-2.5 flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <strong className="text-slate-900 block truncate">{lab.testName}</strong>
                                <span className="text-[10px] text-slate-500">
                                  {lab.testCode} &bull; ₹{lab.priceInr.toLocaleString('en-IN')} &bull; {lab.sampleType}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  setLabReportModalState({
                                    open: true,
                                    consultation: cons,
                                    labTests: [lab]
                                  })
                                }
                                className={`px-2 py-1 rounded-lg font-bold text-[10px] border cursor-pointer shrink-0 ${
                                  lab.overallSummaryFlag === 'Critical Alert'
                                    ? 'bg-rose-600 text-white border-rose-700'
                                    : lab.overallSummaryFlag === 'Abnormal / Review Required'
                                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                                    : lab.status === 'Completed'
                                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                    : 'bg-slate-100 text-slate-600 border-slate-200'
                                }`}
                              >
                                {lab.status === 'Completed' ? (lab.overallSummaryFlag || 'View Report') : 'Sample Pending'}
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {cons.prescription && (
                      <div className="rounded-xl bg-[#EAF3FC]/70 border border-[#1672B9]/25 p-3 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <strong className="text-[#09234B] text-[11px]">
                            Prescribed Medicines ({cons.prescription.rxNumber})
                            {cons.prescription.doctorHospitalClinic ? ` • ${cons.prescription.doctorHospitalClinic}` : ''}
                            {' '}• {cons.prescription.clinicalDiagnosis}
                          </strong>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {cons.prescription.medications.map((rawMed, mIdx) => {
                            const med = normalizeRxMedication(rawMed);
                            return (
                              <div key={`${cons.id}-dash-med-${mIdx}`} className="rounded-lg bg-white border border-slate-200 px-3 py-2 space-y-1">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-bold text-[#09234B] uppercase text-[11px]">
                                    {mIdx + 1}. {med.name}
                                  </span>
                                  <span className="px-1.5 py-0.5 rounded bg-[#EAF3FC] text-[#1672B9] font-bold text-[10px]">
                                    {med.medType} &bull; Qty {med.totalQty}
                                  </span>
                                </div>
                                <div className="text-[10px] text-slate-700 font-semibold flex flex-wrap items-center gap-x-2">
                                  <span className="font-mono font-bold text-[#09234B]">
                                    M:{med.morningDose} · A:{med.afternoonDose} · E:{med.eveningDose} · N:{med.nightDose}
                                  </span>
                                  <span>&bull; {med.foodTiming}</span>
                                  <span>&bull; {med.duration}</span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Doctor-Prescribed Guided CBT Workbooks */}
          <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-bold text-[#202A30] uppercase tracking-wide flex items-center gap-2">
                  <Brain className="w-5 h-5 text-[#186AAB]" />
                  <span>Guided Cognitive Behavioral Therapy (CBT) Workbooks</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Doctor-prescribed post-screening therapy exercises designed for digital recovery
                </p>
              </div>
              <span className="rounded-full bg-[#EBF3F9] px-3 py-1 text-xs font-bold text-[#186AAB] font-['Raleway']">
                {prescribedTherapies.length} Prescribed Module{prescribedTherapies.length === 1 ? '' : 's'}
              </span>
            </div>

            {therapyBannerToast && (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-bold text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{therapyBannerToast}</span>
              </div>
            )}

            {prescribedTherapies.length === 0 ? (
              <div className="rounded-2xl bg-slate-50 border border-dashed border-slate-300 p-6 sm:p-8 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-[#EAF3FC] text-[#1672B9] flex items-center justify-center mx-auto">
                  <Stethoscope className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-extrabold text-slate-900">
                  No Therapies Prescribed Yet
                </h4>
                <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                  Your consultant doctor will prescribe tailored CBT &amp; behavioral therapy modules for you here after reviewing your completed screening results.
                </p>
                <button
                  type="button"
                  onClick={() => onStartAssessment()}
                  className="px-4 py-2 rounded-xl bg-[#1672B9] hover:bg-[#125ea0] text-white font-bold text-xs cursor-pointer inline-flex items-center gap-1.5"
                >
                  <span>Check My Screenings &amp; Consultations</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {prescribedTherapies.map(thp => {
                  const catalogMatch = cbtModules.find(m => m.moduleCode === thp.moduleCode);
                  const isDone = thp.status === 'Completed';
                  return (
                    <div
                      key={thp.id}
                      onClick={() => setActiveTherapy(thp)}
                      className={`rounded-2xl p-4 border transition cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        isDone
                          ? 'border-emerald-200 bg-emerald-50/40 hover:border-emerald-300'
                          : 'border-slate-200 hover:border-[#186AAB] hover:bg-[#EBF3F9]/40'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[#186AAB] font-mono">
                            {thp.moduleCode}
                          </span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                            {thp.consultationId}
                          </span>
                          <span className="text-[10px] text-slate-500">
                            Prescribed by <strong>{thp.prescribedByDoctorName}</strong>
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-[#202A30]">{thp.title}</h4>
                        <p className="text-xs text-slate-500">
                          {thp.description || catalogMatch?.description || 'Guided behavioral therapy module prescribed by your clinician.'}
                        </p>
                        {thp.clinicalNotes && (
                          <p className="text-[11px] text-indigo-700 italic">
                            Doctor note: &ldquo;{thp.clinicalNotes}&rdquo;
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveTherapy(thp);
                        }}
                        className={`rounded-full px-4 py-1.5 text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer transition ${
                          isDone
                            ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                            : 'bg-[#1672B9] text-white hover:bg-[#125ea0] shadow-xs'
                        }`}
                      >
                        <span>{isDone ? 'Completed (View)' : 'Start Therapy'}</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Upcoming Tele-Consultations */}
          <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#202A30] uppercase tracking-wide">Psychological Tele-Consultations</h3>
                <p className="text-xs text-slate-500">1-on-1 confidential sessions with pre-session intake summary attached</p>
              </div>
              <button
                onClick={() => onStartAssessment('SAS_SV')}
                className="text-xs font-bold text-[#186AAB] hover:underline cursor-pointer"
              >
                Retake Assessment &rarr;
              </button>
            </div>

            {appointments.length > 0 ? (
              <div className="space-y-3">
                {appointments.map(appt => (
                  <div
                    key={appt.id}
                    className="rounded-2xl p-4 border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <span className="text-xs font-bold text-[#1672B9]">
                        {appt.status}
                      </span>
                      <h4 className="text-sm font-bold text-slate-900">{appt.practitionerName}</h4>
                      <p className="text-xs text-slate-500">
                        Specialty: {appt.practitionerSpecialty} &bull; {new Date(appt.scheduledStartUtc).toLocaleString()}
                      </p>
                    </div>
                    <button
                      onClick={() => onJoinVideoRoom(appt)}
                      className="medi-btn medi-btn-primary cursor-pointer"
                    >
                      <Video className="h-4 w-4" /> Enter Video Room
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl bg-slate-50 p-6 text-center border border-dashed border-slate-200 space-y-3">
                <Calendar className="mx-auto h-8 w-8 text-slate-400" />
                <p className="text-xs text-slate-500">No upcoming consultations booked yet.</p>
                <button
                  onClick={() => onStartAssessment('SAS_SV')}
                  className="medi-btn medi-btn-primary cursor-pointer"
                >
                  Match with Psychologist
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column (1 Col): Daily Screen Time Check-In & Assessment History */}
        <div className="space-y-8">
          {/* Daily Screen Time Check-In */}
          <div className="rounded-3xl bg-white p-6 border border-slate-200 shadow-sm space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Daily Screen Time Log</h3>
              <p className="text-xs text-slate-500">Log your usage to maintain your streak and water your forest</p>
            </div>

            <form onSubmit={handleSaveScreenCheckIn} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700">Total Screen Time (Minutes):</label>
                <input
                  type="number"
                  value={totalMins}
                  onChange={e => setTotalMins(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-300 p-2.5 text-slate-900 font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold text-slate-700">Social Apps (Mins):</label>
                  <input
                    type="number"
                    value={socialMins}
                    onChange={e => setSocialMins(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-300 p-2 text-slate-900"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Gaming (Mins):</label>
                  <input
                    type="number"
                    value={gamingMins}
                    onChange={e => setGamingMins(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-300 p-2 text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold text-slate-700">Night Unlocks (11PM-6AM):</label>
                  <input
                    type="number"
                    value={nightUnlocks}
                    onChange={e => setNightUnlocks(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-300 p-2 text-slate-900"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Shutoff Time:</label>
                  <input
                    type="time"
                    value={shutoffTime}
                    onChange={e => setShutoffTime(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 p-2 text-slate-900"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-slate-900 hover:bg-slate-800 text-white py-2.5 font-bold transition mt-2"
              >
                Log Check-In & Water Forest
              </button>

              {checkInLogged && (
                <p className="text-center text-xs font-bold text-emerald-600 animate-in fade-in">
                  ✓ Usage saved! Forest watered & progress updated.
                </p>
              )}
            </form>
          </div>

          {/* Assessment Score History */}
          <div className="rounded-3xl bg-white p-6 border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-900">Screening Score History</h3>
            {assessmentsHistory.length > 0 ? (
              <div className="space-y-2 text-xs">
                {assessmentsHistory.map(h => (
                  <div key={h.id} className="rounded-xl bg-slate-50 p-3 border border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-slate-800">{h.assessmentCode}</span>
                      <span className="block text-[11px] text-slate-400">{new Date(h.completedAt).toLocaleDateString()}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-black text-slate-900">{h.totalScore}/{h.maxPossibleScore}</span>
                      <span className="block text-[10px] font-bold text-indigo-600">{h.severityLabel}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 text-center py-4">No assessments completed yet.</p>
            )}
          </div>
        </div>
      </div>
      </div>

      <PrescriptionModal
        isOpen={rxModalOpen}
        onClose={() => setRxModalOpen(false)}
        prescription={activeRx}
        canEdit={false}
      />

      <RescheduleModal
        isOpen={!!rescheduleTarget}
        onClose={() => setRescheduleTarget(null)}
        appointment={rescheduleTarget}
        rescheduledByLabel="Patient"
      />

      <TherapySessionModal
        isOpen={!!activeTherapy}
        onClose={() => setActiveTherapy(null)}
        therapy={activeTherapy}
        fallbackContent={cbtModules.find(m => m.moduleCode === activeTherapy?.moduleCode)}
        onCompleted={() => {
          setTherapyBannerToast('Therapy exercise completed and synced to your consultant doctor! +15 Detox Coins earned.');
          setTimeout(() => setTherapyBannerToast(null), 5000);
          loadDashboardData();
        }}
      />

      <LabSummaryReportModal
        isOpen={labReportModalState.open}
        onClose={() => setLabReportModalState({ open: false, consultation: null, labTests: [] })}
        consultation={labReportModalState.consultation}
        labTests={labReportModalState.labTests}
      />
    </div>
  );
};
