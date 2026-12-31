import React, { useState, useEffect } from 'react';
import { 
  UserPlus, 
  ShieldCheck, 
  HeartHandshake, 
  CheckCircle2, 
  ArrowRight, 
  User, 
  Mail, 
  Phone, 
  Calendar, 
  Lock, 
  Sparkles, 
  AlertCircle,
  Stethoscope,
  Clock,
  Activity,
  FileCheck2,
  Users
} from 'lucide-react';
import { api, saveSession } from '../api/client';
import { UserSession, UserCohort } from '../types';
import { EmailOtpVerificationCard, RegistrationOtpState } from '../components/EmailOtpVerificationCard';
import confetti from 'canvas-confetti';

interface Props {
  onSuccess: (session: UserSession) => void;
  onProceedToBooking: (patientName: string) => void;
  onStartScreening: () => void;
  onSignInClick: () => void;
}

export const PatientRegistrationView: React.FC<Props> = ({
  onSuccess,
  onProceedToBooking,
  onStartScreening,
  onSignInClick
}) => {
  const [cohort, setCohort] = useState<UserCohort>('Adult');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [registeredSession, setRegisteredSession] = useState<UserSession | null>(null);
  const [otpState, setOtpState] = useState<RegistrationOtpState | null>(null);
  const [autoApproveMode, setAutoApproveMode] = useState(false);

  useEffect(() => {
    api.getVerificationPolicy()
      .then((p) => {
        if (p && p.requireEmailOtp === false) setAutoApproveMode(true);
      })
      .catch(() => {});
  }, []);

  // Form Fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('Secret123!');
  const [gender, setGender] = useState('Male');
  const [age, setAge] = useState(24);
  const [city, setCity] = useState('New Delhi');

  // Guardian Details (Mandatory for Teen/Child)
  const [guardianName, setGuardianName] = useState('');
  const [guardianPhone, setGuardianPhone] = useState('');
  const [guardianRelation, setGuardianRelation] = useState('Parent');

  // Clinical Complaints
  const [dailyScreenHours, setDailyScreenHours] = useState('7 - 9 Hours');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([
    'Compulsive Short-Form Video (Reels/Shorts)',
    'Bedtime Screen Procrastination & Insomnia'
  ]);
  const [notes, setNotes] = useState('');
  const [dpdpConsent, setDpdpConsent] = useState(true);

  const symptomOptions = [
    'Compulsive Short-Form Video (Reels/Shorts)',
    'Bedtime Screen Procrastination & Insomnia',
    'Online Gaming & Esports Dependency',
    'Nomophobia (Panic / Anxiety without Phone)',
    'Work / Academic Attention Fragmentation',
    'Screen Meltdowns & Irritability when Unplugged'
  ];

  const toggleSymptom = (symptom: string) => {
    if (selectedSymptoms.includes(symptom)) {
      setSelectedSymptoms(selectedSymptoms.filter(s => s !== symptom));
    } else {
      setSelectedSymptoms([...selectedSymptoms, symptom]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      let res: any;
      if (cohort === 'Parent') {
        res = await api.registerParent({
          email,
          password,
          firstName,
          lastName,
          phoneNumber
        });
      } else {
        res = await api.registerAdult({
          email,
          password,
          firstName,
          lastName,
          gender: gender as any,
          isAnonymous: false
        });
      }

      if (res?.requiresOtpVerification || res?.pendingAdminApproval || !res?.token) {
        setOtpState({
          email: res.email || email,
          displayName: res.displayName,
          fromEmail: res.fromEmail,
          sentViaSmtp: res.sentViaSmtp,
          smtpError: res.smtpError,
          devOtpPreview: res.devOtpPreview,
          requiresAdminApproval: res.requiresAdminApproval,
          pendingAdminApproval: res.pendingAdminApproval
        });
        return;
      }

      saveSession(res);
      setRegisteredSession(res);
      onSuccess(res);
      confetti({ particleCount: 90, spread: 60 });
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please check details or email uniqueness.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      
      {/* 100% Full-Width Healthcare Banner with Relative Image */}
      <div className="relative w-full bg-[#09234B] text-white overflow-hidden py-12 lg:py-16 border-b border-slate-200">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-55"
          style={{ backgroundImage: `url('/images/hero/hero-doctor-consultation.jpg')`, backgroundPosition: 'center 35%' }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#09234B]/92 via-[#09234B]/70 to-[#09234B]/20" />
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E5B54A]">
            <UserPlus className="h-4 w-4 text-[#E5B54A]" />
            <span>Patient Registration &amp; Clinical Intake</span>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white font-['Raleway'] max-w-3xl">
            Register for Digital Behavioral Health &amp; De-Addiction Care.
          </h1>
          <p className="text-xs sm:text-sm text-white/90 leading-relaxed max-w-2xl font-normal">
            Create your confidential clinical health record. Registered patients get access to licensed tele-psychologists, psychiatric consultations, verified SAS-SV screening, and digital recovery toolkits.
          </p>
          <div className="flex flex-wrap items-center gap-5 text-xs text-white/90 pt-1 font-medium">
            <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-cyan-400" /> HIPAA &amp; India DPDP 2023 Compliant</span>
            <span className="flex items-center gap-1.5"><HeartHandshake className="w-4 h-4 text-cyan-400" /> 100% Confidential Clinical Record</span>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">

      {/* Step 2: Email OTP Verification & Admin Approval Card */}
      {otpState ? (
        <EmailOtpVerificationCard
          state={otpState}
          onVerifiedSession={(session) => {
            setOtpState(null);
            setRegisteredSession(session);
            onSuccess(session);
            confetti({ particleCount: 90, spread: 60 });
          }}
          onBackToLogin={onSignInClick}
        />
      ) : registeredSession ? (
        <div className="bg-white rounded-3xl p-8 border border-[#1672B9]/30 shadow-xl text-center space-y-6 animate-in fade-in">
          <div className="w-16 h-16 rounded-full bg-[#EAF3FC] text-[#1672B9] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-900">
              Welcome, {registeredSession.displayName}!
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto mt-1">
              Your patient clinical profile has been created with confidential ID <span className="font-mono font-bold text-slate-900">{registeredSession.userId.substring(0, 8)}</span>.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg mx-auto pt-2">
            <button
              onClick={() => onProceedToBooking(registeredSession.displayName)}
              className="p-4 rounded-2xl bg-[#1672B9] hover:bg-[#125ea0] text-white text-left font-bold transition shadow-md shadow-blue-100 flex flex-col justify-between cursor-pointer"
            >
              <div className="flex items-center justify-between mb-2">
                <Stethoscope className="w-5 h-5 text-white" />
                <ArrowRight className="w-4 h-4 text-white" />
              </div>
              <span className="text-sm block">Book Doctor Consultation</span>
              <span className="text-[11px] text-white/80 font-normal">Choose licensed doctor & pay via UPI/Card/Cash</span>
            </button>

            <button
              onClick={onStartScreening}
              className="p-4 rounded-2xl bg-[#09234B] hover:bg-[#123972] text-white text-left font-bold transition shadow-md shadow-slate-200 flex flex-col justify-between cursor-pointer"
            >
              <div className="flex items-center justify-between mb-2">
                <Activity className="w-5 h-5 text-white" />
                <ArrowRight className="w-4 h-4 text-white" />
              </div>
              <span className="text-sm block">Take Free SAS-SV Screener</span>
              <span className="text-[11px] text-white/80 font-normal">Standard 10-item smartphone addiction index</span>
            </button>
          </div>
        </div>
      ) : (
        /* Registration Form */
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-8">
          
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Patient Intake Form</h2>
              <p className="text-xs text-slate-500">All information is encrypted under the Digital Personal Data Protection Act.</p>
            </div>
            <button
              onClick={onSignInClick}
              className="text-xs text-[#186AAB] font-bold hover:underline cursor-pointer"
            >
              Already Registered? Sign In &rarr;
            </button>
          </div>

          {autoApproveMode && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs flex items-center gap-2 font-medium">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>Instant Auto-Approval Active: Email OTP verification is currently turned off — your account will be activated immediately after registration.</span>
            </div>
          )}

          {error && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6 text-xs">
            
            {/* 1. Care Category / Cohort Selection */}
            <div>
              <label className="text-xs font-bold text-slate-800 block mb-2">
                1. Select Patient Category:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { id: 'Adult', label: 'Adult Patient', sub: 'Ages 18 - 59' },
                  { id: 'Teen', label: 'Adolescent / Teen', sub: 'Ages 13 - 17' },
                  { id: 'Child', label: 'Child (With Parent)', sub: 'Ages 6 - 12' },
                  { id: 'Parent', label: 'Parent / Family', sub: 'Supervision Mode' },
                ].map(c => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCohort(c.id as UserCohort)}
                    className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                      cohort === c.id
                        ? 'border-[#186AAB] bg-[#f0f7fc] text-[#186AAB]'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span className="font-bold text-xs block">{c.label}</span>
                    <span className="text-[10px] text-slate-500">{c.sub}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Personal Demographics */}
            <div className="space-y-4 pt-2">
              <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider text-[#186AAB]">
                2. Patient Demographics & Contact
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">First Name *</label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={e => setFirstName(e.target.value)}
                    placeholder="e.g. Aditya"
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 focus:outline-none focus:border-[#186AAB]"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Last Name *</label>
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={e => setLastName(e.target.value)}
                    placeholder="e.g. Verma"
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 focus:outline-none focus:border-[#186AAB]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="aditya@example.com"
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 focus:outline-none focus:border-[#186AAB]"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Mobile Number (WhatsApp/SMS) *</label>
                  <input
                    type="tel"
                    required
                    value={phoneNumber}
                    onChange={e => setPhoneNumber(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 focus:outline-none focus:border-[#186AAB]"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Gender Identity</label>
                  <select
                    value={gender}
                    onChange={e => setGender(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 bg-white focus:outline-none focus:border-[#186AAB]"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="NonBinary">Non-Binary</option>
                    <option value="PreferNotToSay">Prefer Not To Disclose</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Age</label>
                  <input
                    type="number"
                    min={5}
                    max={100}
                    value={age}
                    onChange={e => setAge(Number(e.target.value))}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 focus:outline-none focus:border-[#186AAB]"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">City / State</label>
                  <input
                    type="text"
                    value={city}
                    onChange={e => setCity(e.target.value)}
                    placeholder="New Delhi, Delhi"
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 focus:outline-none focus:border-[#186AAB]"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Password *</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 focus:outline-none focus:border-[#186AAB]"
                  />
                </div>
              </div>
            </div>

            {/* 3. Guardian Details if Minor or Emergency Contact */}
            {(cohort === 'Child' || cohort === 'Teen') && (
              <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-amber-700" />
                  <h4 className="font-bold text-amber-900 text-xs">
                    Parent / Legal Guardian Consent (Mandatory for Minors under India DPDP Act)
                  </h4>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Guardian Full Name *</label>
                    <input
                      type="text"
                      required
                      value={guardianName}
                      onChange={e => setGuardianName(e.target.value)}
                      placeholder="e.g. Ramesh Verma"
                      className="w-full border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 bg-white"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Guardian Contact Phone *</label>
                    <input
                      type="tel"
                      required
                      value={guardianPhone}
                      onChange={e => setGuardianPhone(e.target.value)}
                      placeholder="+91 98111 22334"
                      className="w-full border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 bg-white"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Relationship</label>
                    <select
                      value={guardianRelation}
                      onChange={e => setGuardianRelation(e.target.value)}
                      className="w-full border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 bg-white"
                    >
                      <option value="Parent">Parent (Mother / Father)</option>
                      <option value="LegalGuardian">Legal Guardian</option>
                      <option value="ElderSibling">Adult Sibling</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* 4. Clinical Intake & Chief Complaints */}
            <div className="space-y-4 pt-2">
              <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider text-[#186AAB]">
                3. Clinical Intake & Screen Addiction Symptoms
              </h3>

              <div>
                <label className="font-semibold text-slate-700 block mb-2">
                  Select your primary digital symptoms & challenges:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {symptomOptions.map(opt => {
                    const selected = selectedSymptoms.includes(opt);
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => toggleSymptom(opt)}
                        className={`p-2.5 rounded-xl border text-left transition flex items-center justify-between cursor-pointer ${
                          selected
                            ? 'border-[#186AAB] bg-[#f0f7fc] text-[#186AAB] font-bold'
                            : 'border-slate-200 hover:bg-slate-50 text-slate-700 font-medium'
                        }`}
                      >
                        <span>{opt}</span>
                        {selected && <CheckCircle2 className="w-4 h-4 text-[#186AAB] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Estimated Daily Smartphone Screen Time</label>
                  <select
                    value={dailyScreenHours}
                    onChange={e => setDailyScreenHours(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 bg-white"
                  >
                    <option value="4 - 6 Hours">4 - 6 Hours / day (Moderate)</option>
                    <option value="7 - 9 Hours">7 - 9 Hours / day (High Concern)</option>
                    <option value="10 - 12 Hours">10 - 12 Hours / day (Severe)</option>
                    <option value="12+ Hours">12+ Hours / day (Critical Impairment)</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Any relevant medical or mental health history (Optional)</label>
                  <input
                    type="text"
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    placeholder="e.g. mild anxiety, past sleep disorder"
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900"
                  />
                </div>
              </div>
            </div>

            {/* 5. Consent */}
            <div className="pt-2">
              <label className="flex items-start gap-2.5 cursor-pointer p-3 bg-slate-50 border border-slate-200 rounded-2xl">
                <input
                  type="checkbox"
                  required
                  checked={dpdpConsent}
                  onChange={e => setDpdpConsent(e.target.checked)}
                  className="rounded text-[#186AAB] focus:ring-[#186AAB] mt-0.5"
                />
                <span className="text-[11px] text-slate-600 leading-relaxed">
                  I give consent to PhoneDeAddict Clinic to process my behavioral intake data for clinical tele-consultations and diagnostic screening under the <strong>Digital Personal Data Protection (DPDP) Act 2023</strong> and <strong>Tele-Mental Health (Tele-MANAS) Guidelines</strong>.
                </span>
              </label>
            </div>

            {/* Submit Button */}
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <span className="text-slate-500 text-xs">
                Free clinical registration &bull; Cancel anytime
              </span>
              <button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto px-8 py-3 bg-[#186AAB] hover:bg-[#14578c] text-white font-bold rounded-xl transition shadow-md shadow-blue-100 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? 'Creating Patient Profile...' : 'Complete Patient Registration'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </form>

        </div>
      )}

      </div>
    </div>
  );
};
