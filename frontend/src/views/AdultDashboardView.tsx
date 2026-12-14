import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import { UserSession, CBTModule, Appointment } from '../types';
import { Waves, Timer, Sparkles, Award, Calendar, Video, Clock, ArrowRight, CheckCircle2, Moon, Smartphone, ChevronRight } from 'lucide-react';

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
  const [selectedCbt, setSelectedCbt] = useState<CBTModule | null>(null);
  const [cbtReflection, setCbtReflection] = useState('');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [assessmentsHistory, setAssessmentsHistory] = useState<any[]>([]);

  // Daily Check-In Form State
  const [totalMins, setTotalMins] = useState(85);
  const [socialMins, setSocialMins] = useState(30);
  const [gamingMins, setGamingMins] = useState(15);
  const [nightUnlocks, setNightUnlocks] = useState(2);
  const [shutoffTime, setShutoffTime] = useState('22:15');
  const [checkInLogged, setCheckInLogged] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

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

  const handleCompleteCbt = async () => {
    if (!selectedCbt) return;
    try {
      await api.submitCbtProgress(selectedCbt.id, { reflection: cbtReflection });
      alert('CBT activity completed! +15 Detox Coins credited to your wallet.');
      setSelectedCbt(null);
      setCbtReflection('');
      loadDashboardData();
    } catch (err: any) {
      alert(err.message || 'Error saving CBT reflection');
    }
  };

  const quota = profile?.dailyQuota || 120;
  const streakDays = profile?.streakDays || 0;
  const coins = profile?.coins || 0;

  return (
    <div className="w-full">
      {/* 100% Full-Width Healthcare Banner with Relative Image */}
      <div className="relative w-full bg-[#09234B] text-white overflow-hidden py-10 lg:py-14 border-b border-slate-200">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{ backgroundImage: `url('/images/hero/hero-digital-detox.jpg')`, backgroundPosition: 'center 35%' }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#09234B] via-[#09234B]/95 to-[#09234B]/75" />
        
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
        {/* Left Column (2 Cols): CBT Modules & Tele-Consultations */}
        <div className="lg:col-span-2 space-y-8">
          {/* Guided CBT Workbooks */}
          <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#202A30] uppercase tracking-wide">Guided Cognitive Behavioral Therapy (CBT) Workbooks</h3>
                <p className="text-xs text-slate-500">Evidence-based exercises designed for compulsive smartphone dependency</p>
              </div>
              <span className="rounded-full bg-[#EBF3F9] px-3 py-1 text-xs font-bold text-[#186AAB] font-['Raleway']">
                5 Modules
              </span>
            </div>

            <div className="space-y-3">
              {cbtModules.map(mod => (
                <div
                  key={mod.id}
                  onClick={() => {
                    setSelectedCbt(mod);
                    setCbtReflection('');
                  }}
                  className={`rounded-2xl p-4 border transition cursor-pointer flex items-center justify-between ${
                    selectedCbt?.id === mod.id
                      ? 'border-[#186AAB] bg-[#EBF3F9]'
                      : 'border-slate-200 hover:border-[#186AAB]/40 hover:bg-slate-50'
                  }`}
                >
                  <div className="space-y-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#186AAB] font-['Raleway']">
                      {mod.moduleCode}
                    </span>
                    <h4 className="text-sm font-bold text-[#202A30]">{mod.title}</h4>
                    <p className="text-xs text-slate-500">{mod.description}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      mod.progress === 100 ? 'bg-[#EAF3FC] text-[#1672B9]' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {mod.progress === 100 ? 'Completed' : 'Start'}
                    </span>
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                  </div>
                </div>
              ))}
            </div>

            {/* Selected CBT Active Form */}
            {selectedCbt && (
              <div className="mt-4 rounded-2xl bg-[#EBF3F9] p-5 border border-[#186AAB]/30 space-y-4 animate-in fade-in">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-[#186AAB] uppercase tracking-wide">Active Exercise: {selectedCbt.title}</h4>
                  <button onClick={() => setSelectedCbt(null)} className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer">Close</button>
                </div>
                <div className="text-xs text-slate-700 leading-relaxed whitespace-pre-line bg-white p-4 rounded-xl border border-slate-200">
                  {selectedCbt.contentMarkdown}
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-800">Your Reflection & Action Plan:</label>
                  <textarea
                    rows={3}
                    value={cbtReflection}
                    onChange={e => setCbtReflection(e.target.value)}
                    placeholder="Describe how you will apply this technique when craving hits today..."
                    className="w-full rounded-xl border border-slate-300 bg-white p-3 text-xs text-slate-900 focus:outline-[#186AAB]"
                  />
                </div>
                <button
                  onClick={handleCompleteCbt}
                  disabled={!cbtReflection.trim()}
                  className="medi-btn medi-btn-primary cursor-pointer disabled:opacity-40"
                >
                  Submit Reflection & Claim +15 Detox Coins
                </button>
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
    </div>
  );
};
