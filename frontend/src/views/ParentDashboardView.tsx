import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import { LinkedChild } from '../types';
import { Users, QrCode, ShieldCheck, Clock, Check, X, PlusCircle, AlertCircle, Sparkles, BookOpen } from 'lucide-react';

export const ParentDashboardView: React.FC = () => {
  const [children, setChildren] = useState<LinkedChild[]>([]);
  const [pairingToken, setPairingToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // New Pact Form State
  const [selectedChildId, setSelectedChildId] = useState<string>('');
  const [pactTitle, setPactTitle] = useState('Home Digital Wellness Agreement');
  const [quotaMins, setQuotaMins] = useState(90);
  const [curfew, setCurfew] = useState('21:00');
  const [privileges, setPrivileges] = useState('Extra 30 mins weekend gaming if outdoor sports completed.');

  // Incident Journal State
  const [incidentType, setIncidentType] = useState('ScreenRefusal');
  const [intensity, setIntensity] = useState(3);
  const [incidentNotes, setIncidentNotes] = useState('');

  useEffect(() => {
    loadChildren();
  }, []);

  const loadChildren = async () => {
    try {
      const data = await api.getLinkedChildren();
      setChildren(data);
      if (data.length > 0 && !selectedChildId) {
        setSelectedChildId(data[0].linkId);
      }
    } catch (err) {
      console.error('Error loading children:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateToken = async () => {
    try {
      const res = await api.generateLinkToken();
      setPairingToken(res.pairingToken);
    } catch (err: any) {
      alert(err.message || 'Error generating link token');
    }
  };

  const handleDecideRequest = async (requestId: string, approved: boolean) => {
    try {
      await api.decideTimeRequest(requestId, approved, approved ? 'Approved by parent' : 'Curfew limit reached');
      alert(`Request ${approved ? 'approved' : 'rejected'}.`);
      loadChildren();
    } catch (err: any) {
      alert(err.message || 'Error deciding request');
    }
  };

  const handleCreatePact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChildId) return;

    try {
      await api.createPact({
        parentChildLinkId: selectedChildId,
        title: pactTitle,
        dailyScreenQuotaMinutes: Number(quotaMins),
        bedtimeCurfew: curfew,
        studyHours: ['16:30-18:30'],
        agreedPrivileges: privileges
      });
      alert('Digital Screen Pact saved! Waiting for child co-signature.');
      loadChildren();
    } catch (err: any) {
      alert(err.message || 'Error creating pact');
    }
  };

  const handleLogIncident = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChildId || !incidentNotes.trim()) return;

    try {
      await api.logIncident({
        parentChildLinkId: selectedChildId,
        type: incidentType === 'Tantrum' ? 2 : incidentType === 'SleepSneak' ? 3 : 1,
        intensity: Number(intensity),
        notes: incidentNotes
      });
      alert('Behavioral observation logged in clinical intake file.');
      setIncidentNotes('');
      loadChildren();
    } catch (err: any) {
      alert(err.message || 'Error logging incident');
    }
  };

  return (
    <div className="w-full">
      {/* 100% Full-Width Healthcare Banner with Relative Image */}
      <div className="relative w-full bg-[#09234B] text-white overflow-hidden py-10 lg:py-14 border-b border-slate-200">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-55"
          style={{ backgroundImage: `url('/images/hero/hero-family-screen-pact.jpg')`, backgroundPosition: 'center 35%' }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#09234B]/92 via-[#09234B]/70 to-[#09234B]/20" />
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 text-white">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E5B54A]">
              <ShieldCheck className="h-4 w-4 text-[#E5B54A]" />
              <span>Collaborative Digital Parenting Suite</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white font-['Raleway']">
              Family Supervision &amp; Digital Pacts
            </h1>
            <p className="text-xs sm:text-sm text-white/90 max-w-xl leading-relaxed font-normal">
              Cultivate healthy boundaries without intrusive surveillance. Manage bedtime curfews, co-sign formal agreements, and review extra-time requests collaboratively.
            </p>
          </div>

          <button
            onClick={handleGenerateToken}
            className="flex items-center gap-2 rounded-2xl bg-[#1672B9] hover:bg-[#125ea0] px-6 py-3.5 text-xs font-bold text-white shadow-lg shadow-blue-900/40 transition cursor-pointer"
          >
            <QrCode className="h-4 w-4" /> Link Child Device (Pairing Code)
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

      {/* Pairing Token Modal/Card */}
      {pairingToken && (
        <div className="rounded-2xl bg-[#EAF3FC] p-6 border border-[#1672B9]/30 flex flex-col sm:flex-row items-center justify-between gap-4 animate-in fade-in">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#1672B9]">New Child Pairing Code</span>
            <div className="text-3xl font-mono font-black text-slate-900 tracking-wider my-1">{pairingToken}</div>
            <p className="text-xs text-slate-600">Enter this 7-character code in your child's onboarding screen or scan the pairing QR code.</p>
          </div>
          <button
            onClick={() => setPairingToken(null)}
            className="rounded-xl border border-[#1672B9]/30 bg-white px-4 py-2 text-xs font-semibold text-[#1672B9] hover:bg-white/80 cursor-pointer"
          >
            Done
          </button>
        </div>
      )}

      {/* Linked Children Overview */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-900">Active Linked Children Profiles</h3>
        {children.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {children.map(child => (
              <div key={child.linkId} className="rounded-3xl bg-white p-6 border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 font-bold text-lg">
                      {child.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-base">{child.name}</h4>
                      <span className="text-xs text-slate-400">Age: {child.age} &bull; Verified Minor (DPDP Compliant)</span>
                    </div>
                  </div>
                  <span className={`rounded-full px-3 py-0.5 text-xs font-bold ${
                    child.pactActive ? 'bg-[#EAF3FC] text-[#1672B9]' : 'bg-amber-100 text-amber-700'
                  }`}>
                    {child.pactActive ? 'Pact Co-Signed' : 'Pact Pending'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl bg-slate-50 p-3">
                    <span className="text-slate-400 block font-semibold">Daily Screen Quota:</span>
                    <span className="text-base font-black text-slate-900">{child.dailyQuotaMinutes} Mins</span>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3">
                    <span className="text-slate-400 block font-semibold">Night Curfew:</span>
                    <span className="text-base font-black text-slate-900">{child.bedtimeCurfew}</span>
                  </div>
                </div>

                {/* Pending Extra Time Requests */}
                {child.pendingRequests && child.pendingRequests.length > 0 && (
                  <div className="rounded-2xl bg-amber-50/80 p-4 border border-amber-200 space-y-2 text-xs">
                    <span className="font-bold text-amber-900 flex items-center gap-1.5">
                      <Clock className="h-4 w-4 text-amber-600" /> Pending Extra Time Request:
                    </span>
                    {child.pendingRequests.map(req => (
                      <div key={req.id} className="flex items-center justify-between pt-1">
                        <div>
                          <span className="font-bold text-slate-800">+{req.requestedMinutes} mins for {req.reasonCategory}</span>
                          <span className="block text-[11px] text-slate-500 italic">"{req.justification}"</span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleDecideRequest(req.id, true)}
                            className="rounded-lg bg-emerald-600 p-1.5 text-white hover:bg-emerald-700"
                            title="Approve"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDecideRequest(req.id, false)}
                            className="rounded-lg bg-rose-600 p-1.5 text-white hover:bg-rose-700"
                            title="Reject"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-white p-8 text-center border border-dashed border-slate-300">
            <Users className="mx-auto h-10 w-10 text-slate-400 mb-2" />
            <p className="text-xs text-slate-500">No linked children yet. Generate a pairing code above to pair your child's phone.</p>
          </div>
        )}
      </div>

      {/* Two Column Section: Digital Screen Pact & Behavioral Observation Journal */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Interactive Digital Screen Pact Co-Signing */}
        <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-indigo-600" />
            <h3 className="text-base font-bold text-slate-900">Co-Sign Digital Screen Pact</h3>
          </div>
          <p className="text-xs text-slate-500">
            A mutual legal-style contract co-signed by parent and child to establish clear boundaries, study hours, and reward privileges.
          </p>

          <form onSubmit={handleCreatePact} className="space-y-3 text-xs">
            <div>
              <label className="font-semibold text-slate-700">Contract Title:</label>
              <input
                type="text"
                value={pactTitle}
                onChange={e => setPactTitle(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 p-2.5 font-bold text-slate-900"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-semibold text-slate-700">Daily Screen Limit (Mins):</label>
                <input
                  type="number"
                  value={quotaMins}
                  onChange={e => setQuotaMins(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-300 p-2 text-slate-900"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700">Bedtime Curfew Time:</label>
                <input
                  type="time"
                  value={curfew}
                  onChange={e => setCurfew(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 p-2 text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="font-semibold text-slate-700">Agreed Offline Privileges & Rewards:</label>
              <textarea
                rows={2}
                value={privileges}
                onChange={e => setPrivileges(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 p-2 text-slate-900"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 font-bold transition shadow-sm"
            >
              Update & Co-Sign Family Pact
            </button>
          </form>
        </div>

        {/* Behavioral Observation Journal */}
        <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-teal-600" />
            <h3 className="text-base font-bold text-slate-900">Behavioral Incident Journal</h3>
          </div>
          <p className="text-xs text-slate-500">
            Log tantrums, bedtime device sneaking, or positive offline hobbies to feed into the psychologist's diagnostic case summary.
          </p>

          <form onSubmit={handleLogIncident} className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-semibold text-slate-700">Observation Type:</label>
                <select
                  value={incidentType}
                  onChange={e => setIncidentType(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 p-2 text-slate-900 bg-white"
                >
                  <option value="ScreenRefusal">Screen Refusal / Conflict</option>
                  <option value="Tantrum">Meltdown / Tantrum</option>
                  <option value="SleepSneak">Night-time Screen Sneak</option>
                  <option value="PositiveUnpluggedAct">Positive Unplugged Play</option>
                </select>
              </div>
              <div>
                <label className="font-semibold text-slate-700">Intensity (1 - 5):</label>
                <input
                  type="number"
                  min="1"
                  max="5"
                  value={intensity}
                  onChange={e => setIntensity(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-300 p-2 text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="font-semibold text-slate-700">Parent Observation Details:</label>
              <textarea
                rows={3}
                value={incidentNotes}
                onChange={e => setIncidentNotes(e.target.value)}
                placeholder="Example: Threw a tantrum when asked to put tablet away before dinner..."
                className="mt-1 w-full rounded-xl border border-slate-300 p-2.5 text-slate-900"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#1672B9] hover:bg-[#125ea0] text-white py-2.5 font-bold transition shadow-sm cursor-pointer"
            >
              Log Observation for Psychologist Review
            </button>
          </form>
        </div>
      </div>
      </div>
    </div>
  );
};
