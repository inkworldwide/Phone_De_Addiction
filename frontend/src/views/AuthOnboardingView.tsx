import React, { useState } from 'react';
import { api, saveSession } from '../api/client';
import { UserSession } from '../types';
import { 
  ShieldCheck, 
  Lock, 
  Mail, 
  User, 
  UserCheck, 
  Sparkles, 
  HeartHandshake, 
  AlertCircle, 
  CheckCircle2, 
  ArrowRight,
  Stethoscope,
  Users
} from 'lucide-react';

interface AuthOnboardingViewProps {
  onSuccess: (session: UserSession) => void;
  onCancel?: () => void;
  initialMode?: 'login' | 'register';
  initialCohort?: 'Adult' | 'Parent' | 'Clinician';
}

export const AuthOnboardingView: React.FC<AuthOnboardingViewProps> = ({
  onSuccess,
  onCancel,
  initialMode = 'login',
  initialCohort = 'Adult'
}) => {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [cohort, setCohort] = useState<'Adult' | 'Parent'>(initialCohort === 'Parent' ? 'Parent' : 'Adult');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female' | 'NonBinary' | 'Undisclosed'>('Undisclosed');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [dpdpConsent, setDpdpConsent] = useState(true);

  // Quick Persona Profiles
  const demoPersonas = [
    { label: 'Adult Recovery', role: 'Adult Patient', email: 'adult@example.com', cohort: 'Adult', desc: 'Focus timer, CBT, urge surfer' },
    { label: 'Parent / Guardian', role: 'Parent Guardian', email: 'parent@example.com', cohort: 'Parent', desc: 'Screen pacts, child pairing' },
    { label: 'Child (Aarav, 14)', role: 'Child / Teen', email: 'aarav@example.com', cohort: 'Child', desc: 'Paired teen with active screen pact' },
    { label: 'Clinical Psychologist', role: 'Psychologist', email: 'dr.sharma@phonedetox.org', cohort: 'Clinician', desc: 'SOAP notes, intake briefs, e-Rx' },
    { label: 'Psychiatrist', role: 'Psychiatrist', email: 'dr.kapoor@phonedetox.org', cohort: 'Clinician', desc: 'Clinical consultations & interventions' },
    { label: 'Super Admin', role: 'Super Administrator', email: 'admin@phonedetox.org', cohort: 'Admin', desc: 'Crisis escalations & audit trail' },
  ];

  const handleQuickLogin = async (personaEmail: string) => {
    setEmail(personaEmail);
    setPassword('Secret123!');
    setLoading(true);
    setError(null);
    try {
      const session = await api.login(personaEmail, 'Secret123!');
      saveSession(session);
      onSuccess(session);
    } catch (err: any) {
      setError(err.message || 'Login failed. Please verify credentials or try another persona.');
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (mode === 'login') {
        const session = await api.login(email, password);
        saveSession(session);
        onSuccess(session);
      } else {
        if (cohort === 'Adult') {
          const session = await api.registerAdult({
            email,
            password,
            firstName,
            lastName,
            gender,
            isAnonymous
          });
          saveSession(session);
          onSuccess(session);
        } else {
          const session = await api.registerParent({
            email,
            password,
            firstName,
            lastName,
            phoneNumber,
            consentDPDP: dpdpConsent
          });
          saveSession(session);
          onSuccess(session);
        }
      }
    } catch (err: any) {
      const msg = err.message || '';
      if (mode === 'login' && (msg.includes('Invalid email') || msg.includes('not found') || msg.includes('Operation failed'))) {
        setError('Account not found or password incorrect. If this is your first time, click "Create Account" above or select any demo role on the right.');
      } else {
        setError(msg || 'Authentication failed. Please verify your details.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header Banner */}
      <div className="text-center mb-8">
        <div className="flex items-center justify-center gap-2 text-xs font-semibold text-[#186AAB] mb-3">
          <ShieldCheck className="w-4 h-4 text-[#186AAB]" /> HIPAA & India DPDP Act 2023 Compliant Platform
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          {mode === 'login' ? 'Sign In to Your Wellness Space' : 'Begin Your Digital Balance Journey'}
        </h1>
        <p className="text-slate-600 mt-2 text-sm max-w-xl mx-auto">
          Secure, evidence-based behavioral health platform for smartphone de-addiction, clinical therapy, and conscious family screen routines.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Form */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          {/* Tab Selection */}
          <div className="flex border-b border-slate-200 mb-6">
            <button
              onClick={() => { setMode('login'); setError(null); }}
              className={`flex-1 py-3 text-sm font-semibold text-center border-b-2 transition-colors ${
                mode === 'login' 
                  ? 'border-[#1672B9] text-[#1672B9]' 
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setMode('register'); setError(null); }}
              className={`flex-1 py-3 text-sm font-semibold text-center border-b-2 transition-colors ${
                mode === 'register' 
                  ? 'border-[#1672B9] text-[#1672B9]' 
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleFormSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                {/* Cohort Selector */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                    I am joining as a
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setCohort('Adult')}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        cohort === 'Adult'
                          ? 'border-[#1672B9] bg-[#EAF3FC]/60 ring-2 ring-[#1672B9]/20'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <User className={`w-5 h-5 mb-1 ${cohort === 'Adult' ? 'text-[#1672B9]' : 'text-slate-500'}`} />
                      <div className="text-sm font-bold text-slate-900">Individual Adult</div>
                      <div className="text-xs text-slate-500">Personal detox, CBT & habits</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCohort('Parent')}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        cohort === 'Parent'
                          ? 'border-[#1672B9] bg-[#EAF3FC]/60 ring-2 ring-[#1672B9]/20'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <Users className={`w-5 h-5 mb-1 ${cohort === 'Parent' ? 'text-[#1672B9]' : 'text-slate-500'}`} />
                      <div className="text-sm font-bold text-slate-900">Parent / Guardian</div>
                      <div className="text-xs text-slate-500">Family pacts & supervision</div>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">First Name</label>
                    <input
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="e.g. Maya"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1672B9]/20 focus:border-[#1672B9]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Last Name</label>
                    <input
                      type="text"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="e.g. Verma"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1672B9]/20 focus:border-[#1672B9]"
                    />
                  </div>
                </div>

                {cohort === 'Adult' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Gender Identity <span className="text-slate-400 font-normal">(Used for normative clinical cutoffs e.g. SAS-SV)</span>
                    </label>
                    <select
                      value={gender}
                      onChange={(e: any) => setGender(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1672B9]/20 focus:border-[#1672B9]"
                    >
                      <option value="Undisclosed">Prefer not to say (Conservative clinical cutoff applied)</option>
                      <option value="Female">Female (SAS-SV threshold $\ge 33$)</option>
                      <option value="Male">Male (SAS-SV threshold $\ge 31$)</option>
                      <option value="NonBinary">Non-Binary / Diverse</option>
                    </select>
                  </div>
                )}

                {cohort === 'Parent' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile Phone Number</label>
                    <input
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1672B9]/20 focus:border-[#1672B9]"
                    />
                  </div>
                )}

                {cohort === 'Adult' && (
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isAnonymous}
                        onChange={(e) => setIsAnonymous(e.target.checked)}
                        className="mt-0.5 text-[#1672B9] rounded focus:ring-[#1672B9]"
                      />
                      <div>
                        <div className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                          <UserCheck className="w-3.5 h-3.5 text-[#1672B9]" />
                          Stay Anonymous (Pseudonym Recovery Mode)
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Replaces your real name with an encrypted pseudonym ID (e.g. <code>User_7f21a</code>) across therapist notes, community forums, and assessments.
                        </p>
                      </div>
                    </label>
                  </div>
                )}
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1672B9]/20 focus:border-[#1672B9]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1672B9]/20 focus:border-[#1672B9]"
                />
              </div>
            </div>

            {mode === 'register' && (
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <label className="flex items-start gap-2 cursor-pointer text-xs text-slate-600">
                  <input
                    type="checkbox"
                    checked={dpdpConsent}
                    onChange={(e) => setDpdpConsent(e.target.checked)}
                    className="mt-0.5 text-[#1672B9] rounded focus:ring-[#1672B9]"
                    required
                  />
                  <span>
                    I consent to secure behavioral health data processing in accordance with India Digital Personal Data Protection (DPDP) Act 2023 & Platform Privacy Terms.
                  </span>
                </label>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-4 py-2.5 bg-[#1672B9] hover:bg-[#125ea0] text-white font-semibold text-sm rounded-lg shadow-sm hover:shadow transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <span>Processing...</span>
              ) : (
                <>
                  <span>{mode === 'login' ? 'Sign In to Workspace' : 'Create My Account'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {onCancel && (
            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={onCancel}
                className="text-xs text-slate-500 hover:text-slate-800 font-medium"
              >
                Continue as Guest / Back to Home
              </button>
            </div>
          )}
        </div>

        {/* Right Column: Instant Demo Quick Persona Switcher */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-6 shadow-md border border-slate-700">
            <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider mb-2">
              <Sparkles className="w-4 h-4" /> Quick Role Impersonation
            </div>
            <h3 className="text-lg font-bold text-white">1-Click Demo Evaluation</h3>
            <p className="text-xs text-white mt-1 mb-4 leading-relaxed">
              Instantly test each role's dedicated environment without entering passwords or creating temporary mailboxes.
            </p>

            <div className="space-y-2.5">
              {demoPersonas.map((p) => (
                <button
                  key={p.email}
                  disabled={loading}
                  onClick={() => handleQuickLogin(p.email)}
                  className="w-full text-left p-3 rounded-xl bg-slate-800/80 hover:bg-slate-700 border border-slate-700 transition flex items-center justify-between group cursor-pointer text-white"
                >
                  <div>
                    <div className="text-xs font-bold text-white flex items-center gap-1.5">
                      {p.label}
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-700 text-white font-normal border border-white/20">
                        {p.role}
                      </span>
                    </div>
                    <div className="text-[11px] text-white mt-0.5">{p.desc}</div>
                  </div>
                  <span className="text-xs font-bold text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                    Enter &rarr;
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t border-slate-700/80 flex items-center justify-between text-[11px] text-white">
              <span className="flex items-center gap-1 text-white">
                <CheckCircle2 className="w-3.5 h-3.5 text-white" /> Seed Data Preloaded
              </span>
              <span className="text-white">PW: <code className="text-white bg-slate-700 px-1 rounded">Secret123!</code></span>
            </div>
          </div>

          {/* Privacy & Clinical Notice Pill */}
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs leading-relaxed">
            <div className="font-bold flex items-center gap-1.5 mb-1 text-amber-800">
              <Stethoscope className="w-4 h-4 text-amber-600" /> Clinical Safety Protocol
            </div>
            Self-harm flags (e.g. positive PHQ-9 question 9) activate immediate crisis redirection with localized 24/7 helplines (Tele-MANAS, Vandrevala, 988) and clinical supervisor escalation.
          </div>
        </div>
      </div>
    </div>
  );
};
