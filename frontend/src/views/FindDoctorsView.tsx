import React, { useState, useEffect } from 'react';
import { 
  Stethoscope, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  Star, 
  ShieldCheck, 
  Video, 
  Building2, 
  Sparkles, 
  ArrowRight, 
  User, 
  Mail, 
  Lock, 
  Phone, 
  X, 
  Filter,
  HeartHandshake,
  FileText,
  AlertCircle
} from 'lucide-react';
import { UserSession, ComputedSlotItem } from '../types';
import { api, saveSession } from '../api/client';
import { getBookedSlotsForDoctorDate } from '../api/clinicalWorkflowStore';

const getTodayIso = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const getOffsetDateIso = (offsetDays: number) => {
  const dt = new Date();
  dt.setDate(dt.getDate() + offsetDays);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const formatDisplayDate = (dateIso: string) => {
  const [y, m, d] = dateIso.split('-').map(Number);
  if (!y || !m || !d) return dateIso;
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

export interface DoctorProfile {
  id: string;
  practitionerUserId?: string;
  name: string;
  qualifications: string;
  licenseNumber: string;
  specialty: string;
  experienceYears: number;
  rating: number;
  reviewCount: number;
  languages: string[];
  bio: string;
  clinicalFocus: string[];
  consultationFee: number;
  availableModes: ('Video Telehealth' | 'In-Clinic')[];
  availableSlots: string[];
  avatarBg: string;
  photoUrl?: string;
}

const AVATAR_BG_COLORS = [
  'bg-[#1672B9]',
  'bg-indigo-600',
  'bg-[#09234B]',
  'bg-cyan-700',
  'bg-purple-600'
];

const DEFAULT_SLOTS = [
  'Today, 4:00 PM IST',
  'Today, 5:30 PM IST',
  'Tomorrow, 11:00 AM IST',
  'Tomorrow, 3:30 PM IST'
];

function mapPractitionerToDoctorProfile(p: any, idx: number): DoctorProfile {
  const rawName = (p.name || p.Name || 'Specialist').trim();
  const formattedName = rawName.startsWith('Dr.') ? rawName : `Dr. ${rawName}`;
  const specialty = (p.specialty || p.Specialty || 'Clinical Psychologist').trim();
  const license = p.licenseNumber || p.LicenseNumber || 'RCI / MCI Verified';
  const authority = p.licenseAuthority || p.LicenseAuthority || 'Verified Clinician';
  const fee = Number(p.consultationFee ?? p.ConsultationFee) || 1500;
  const languages = Array.isArray(p.languages) && p.languages.length > 0 ? p.languages : ['English', 'Hindi'];

  const rawAvails = Array.isArray(p.availabilities) ? p.availabilities : [];
  const mappedSlots: string[] =
    rawAvails.length > 0
      ? rawAvails.slice(0, 4).map((a: any) => {
          const day = a.day || a.Day || 'Weekday';
          const st = a.startTime || a.StartTime || '10:00';
          return `${day}, ${st} IST`;
        })
      : DEFAULT_SLOTS;

  const defaultFocus = specialty.toLowerCase().includes('psychiatr')
    ? ['Dual-Diagnosis Evaluation', 'Circadian & Sleep Reset', 'Medication & Anxiety Care', 'Impulse Control']
    : specialty.toLowerCase().includes('child') || specialty.toLowerCase().includes('adolescent')
    ? ['Family Digital Pacts', 'Teen Screen Balance', 'Academic Focus', 'Emotion Regulation']
    : ['Dopamine Detox & Urge Surfing', 'Night Phone Curfew', 'CBT Habit Reversal', 'Screen Time Restructuring'];

  return {
    id: String(p.id || p.Id || `doc-${idx}`),
    practitionerUserId: p.practitionerUserId || p.PractitionerUserId || p.userId || p.UserId ? String(p.practitionerUserId || p.PractitionerUserId || p.userId || p.UserId) : undefined,
    name: formattedName,
    qualifications: `${authority} • Reg: ${license}`,
    licenseNumber: license,
    specialty,
    experienceYears: Number(p.yearsOfExperience ?? p.YearsOfExperience) || 5,
    rating: 4.9,
    reviewCount: 48 + idx * 17,
    languages,
    bio: p.bio || p.Bio || 'Board-certified behavioral addiction specialist helping patients rebuild healthy digital boundaries.',
    clinicalFocus: defaultFocus,
    consultationFee: fee,
    availableModes: ['Video Telehealth', 'In-Clinic'],
    availableSlots: mappedSlots.length >= 2 ? mappedSlots : DEFAULT_SLOTS,
    avatarBg: AVATAR_BG_COLORS[idx % AVATAR_BG_COLORS.length],
    photoUrl: p.photoUrl || p.PhotoUrl || p.videoIntroUrl || p.VideoIntroUrl || ''
  };
}

const DOCTORS_DATA: DoctorProfile[] = [
  {
    id: 'doc-1',
    name: 'Dr. Ananya Sharma',
    qualifications: 'M.Phil Clinical Psychology (NIMHANS), RCI Reg.',
    licenseNumber: 'RCI-CLIN-2018-9942',
    specialty: 'Clinical Psychologist',
    experienceYears: 8,
    rating: 4.9,
    reviewCount: 142,
    languages: ['English', 'Hindi'],
    bio: 'Specialized in evidence-based digital habit redesign, compulsive night screen scrolling, and Cognitive Behavioral Therapy (CBT) for behavioural addictions.',
    clinicalFocus: ['Dopamine Detox & Urge Surfing', 'Night Phone Curfew Protocols', 'Adolescent Screen Conflict', 'CBT Habit Reversal'],
    consultationFee: 1500,
    availableModes: ['Video Telehealth', 'In-Clinic'],
    availableSlots: ['Today, 4:00 PM IST', 'Today, 5:30 PM IST', 'Tomorrow, 11:00 AM IST', 'Tomorrow, 3:30 PM IST'],
    avatarBg: 'bg-[#1672B9]'
  },
  {
    id: 'doc-2',
    name: 'Dr. Rajesh Kapoor',
    qualifications: 'M.D. Psychiatry (AIIMS), MCI Reg.',
    licenseNumber: 'MCI-REG-2012-4410',
    specialty: 'Psychiatrist',
    experienceYears: 14,
    rating: 4.95,
    reviewCount: 218,
    languages: ['English', 'Hindi', 'Punjabi'],
    bio: 'Board-certified medical psychiatrist treating dual-diagnosis ADHD, sleep-onset insomnia triggered by blue light, and severe screen withdrawal anxiety.',
    clinicalFocus: ['ADHD & Screen Compulsion', 'Circadian Phase Reset', 'Anxiety & Depressive Comorbidities', 'Pharmacological Evaluation'],
    consultationFee: 2500,
    availableModes: ['Video Telehealth', 'In-Clinic'],
    availableSlots: ['Today, 6:00 PM IST', 'Tomorrow, 10:30 AM IST', 'Tomorrow, 4:00 PM IST', 'Thursday, 12:00 PM IST'],
    avatarBg: 'bg-indigo-600'
  },
  {
    id: 'doc-3',
    name: 'Dr. Priya Sharma',
    qualifications: 'Ph.D. Counseling Psychology, IASP Fellow',
    licenseNumber: 'IASP-2016-512',
    specialty: 'Adolescent Counselor',
    experienceYears: 10,
    rating: 4.88,
    reviewCount: 96,
    languages: ['English', 'Hindi', 'Marathi'],
    bio: 'Pioneer in parent-teen digital contracts, school gaming interventions, and restorative family behavioral therapy for smartphone overuse.',
    clinicalFocus: ['Family Digital Pacts', 'Teen Gaming Interventions', 'Academic Screen Balance', 'Emotion Regulation'],
    consultationFee: 1800,
    availableModes: ['Video Telehealth'],
    availableSlots: ['Today, 3:30 PM IST', 'Tomorrow, 12:00 PM IST', 'Tomorrow, 5:00 PM IST', 'Friday, 3:00 PM IST'],
    avatarBg: 'bg-purple-600'
  },
  {
    id: 'doc-4',
    name: 'Dr. Arun Sen',
    qualifications: 'M.D. Neuropsychiatry, DNB',
    licenseNumber: 'MCI-REG-2015-7890',
    specialty: 'Psychiatrist',
    experienceYears: 11,
    rating: 4.9,
    reviewCount: 114,
    languages: ['English', 'Bengali', 'Hindi'],
    bio: 'Clinical neurobehavioral researcher specializing in social media dopamine loops, executive dysfunction, and neuroplastic recovery.',
    clinicalFocus: ['Social Media Algorithmic Loops', 'Executive Dysfunction', 'Attention Span Restoration', 'Impulse Control Therapy'],
    consultationFee: 2200,
    availableModes: ['Video Telehealth'],
    availableSlots: ['Today, 5:00 PM IST', 'Tomorrow, 2:30 PM IST', 'Friday, 11:00 AM IST'],
    avatarBg: 'bg-cyan-700'
  },
  {
    id: 'doc-5',
    name: 'Meera Singhania',
    qualifications: 'Licensed Behavioral Health Coach (ACC-ICF)',
    licenseNumber: 'ICF-ND-2020-331',
    specialty: 'Digital Habit Coach',
    experienceYears: 6,
    rating: 4.85,
    reviewCount: 88,
    languages: ['English', 'Hindi'],
    bio: 'Practical behavioral coach helping adults and working professionals install digital friction, deep work time-blocking, and screen curfew accountability.',
    clinicalFocus: ['Deep Work Time Blocking', 'Forest Gamification Strategies', 'App Blocker Installation', 'Notification Fasting'],
    consultationFee: 1200,
    availableModes: ['Video Telehealth'],
    availableSlots: ['Today, 4:30 PM IST', 'Tomorrow, 11:30 AM IST', 'Tomorrow, 6:00 PM IST'],
    avatarBg: 'bg-amber-600'
  }
];

interface Props {
  session: UserSession | null;
  recentAssessment?: {
    title: string;
    score: number;
    maxScore: number;
    severity: string;
  } | null;
  onBookConsultation: (details: {
    doctorId?: string;
    doctorUserId?: string;
    doctorName: string;
    doctorSpecialty: string;
    doctorLicense: string;
    consultationFee: number;
    selectedSlot: string;
    appointmentDate?: string;
    appointmentSlotLabel?: string;
  }) => void;
  onAuthSuccess: (session: UserSession) => void;
  onNavigateToRegistration: () => void;
}

export const FindDoctorsView: React.FC<Props> = ({
  session,
  recentAssessment,
  onBookConsultation,
  onAuthSuccess,
  onNavigateToRegistration
}) => {
  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  const [loadingDoctors, setLoadingDoctors] = useState<boolean>(true);
  const [brokenPhotos, setBrokenPhotos] = useState<Record<string, boolean>>({});
  const [specialtyFilter, setSpecialtyFilter] = useState<string>('All');
  const [modeFilter, setModeFilter] = useState<string>('All');
  const [selectedDoctorDates, setSelectedDoctorDates] = useState<Record<string, string>>({});
  const [selectedDoctorSlots, setSelectedDoctorSlots] = useState<Record<string, string>>({});
  const [dateSlotsMap, setDateSlotsMap] = useState<Record<string, {
    loading: boolean;
    isDayAvailable: boolean;
    isDateBlocked: boolean;
    blockReason?: string;
    slots: ComputedSlotItem[];
  }>>({});
  const [pendingDate, setPendingDate] = useState<string>('');
  const [pendingSlotLabel, setPendingSlotLabel] = useState<string>('');

  const fetchSlotsForDoctorDate = async (doc: DoctorProfile, dateIso: string) => {
    const key = `${doc.id}::${dateIso}`;
    setDateSlotsMap(prev => ({
      ...prev,
      [key]: {
        loading: true,
        isDayAvailable: true,
        isDateBlocked: false,
        slots: prev[key]?.slots || []
      }
    }));

    const localBooked = getBookedSlotsForDoctorDate(doc.name, dateIso);
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (!uuidRegex.test(doc.id)) {
      const fallbackSlots: ComputedSlotItem[] = doc.availableSlots.map((lbl, i) => ({
        time: `${10 + i}:00`,
        label: lbl,
        status: localBooked.some(b => b.toLowerCase() === lbl.toLowerCase()) ? 'Booked' : 'Available'
      }));
      const firstAvail = fallbackSlots.find(s => s.status === 'Available')?.label || '';
      setDateSlotsMap(prev => ({
        ...prev,
        [key]: { loading: false, isDayAvailable: Boolean(firstAvail), isDateBlocked: false, slots: fallbackSlots }
      }));
      setSelectedDoctorSlots(prev => ({ ...prev, [doc.id]: firstAvail }));
      return;
    }

    try {
      const res = await api.getPractitionerSlots(doc.id, dateIso);
      const mergedSlots: ComputedSlotItem[] = (res.slots || []).map((sl: ComputedSlotItem) => {
        if (
          sl.status === 'Available' &&
          localBooked.some(b => b.toLowerCase() === sl.label.toLowerCase())
        ) {
          return { ...sl, status: 'Booked', reason: 'Already booked' };
        }
        return sl;
      });
      const firstOpen = mergedSlots.find(s => s.status === 'Available')?.label || '';
      setDateSlotsMap(prev => ({
        ...prev,
        [key]: {
          loading: false,
          isDayAvailable: Boolean(firstOpen) && !res.isDateBlocked,
          isDateBlocked: Boolean(res.isDateBlocked),
          blockReason: res.blockReason,
          slots: mergedSlots
        }
      }));
      setSelectedDoctorSlots(prev => ({
        ...prev,
        [doc.id]:
          mergedSlots.some(s => s.label === prev[doc.id] && s.status === 'Available')
            ? prev[doc.id]
            : firstOpen
      }));
    } catch {
      const fallbackSlots: ComputedSlotItem[] = doc.availableSlots.map((lbl, i) => ({
        time: `${10 + i}:00`,
        label: lbl,
        status: localBooked.some(b => b.toLowerCase() === lbl.toLowerCase()) ? 'Booked' : 'Available'
      }));
      const firstAvail = fallbackSlots.find(s => s.status === 'Available')?.label || '';
      setDateSlotsMap(prev => ({
        ...prev,
        [key]: { loading: false, isDayAvailable: Boolean(firstAvail), isDateBlocked: false, slots: fallbackSlots }
      }));
      setSelectedDoctorSlots(prev => ({ ...prev, [doc.id]: firstAvail }));
    }
  };

  useEffect(() => {
    let active = true;
    const loadDoctors = async () => {
      try {
        const list = await api.getPractitioners();
        if (!active) return;
        const mapped = Array.isArray(list)
          ? list.map((p, idx) => mapPractitionerToDoctorProfile(p, idx))
          : [];
        setDoctors(mapped);
        const today = getTodayIso();
        const nextDates: Record<string, string> = {};
        mapped.forEach(d => {
          nextDates[d.id] = selectedDoctorDates[d.id] || today;
        });
        setSelectedDoctorDates(prev => ({ ...nextDates, ...prev }));
        mapped.forEach(d => {
          fetchSlotsForDoctorDate(d, selectedDoctorDates[d.id] || today);
        });
      } catch {
        if (!active) return;
        setDoctors(DOCTORS_DATA);
      } finally {
        if (active) setLoadingDoctors(false);
      }
    };

    loadDoctors();
    window.addEventListener('phonedetox_doctors_updated', loadDoctors);
    return () => {
      active = false;
      window.removeEventListener('phonedetox_doctors_updated', loadDoctors);
    };
  }, []);

  // Auth Intercept Modal State for logged-out visitors
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [pendingDoctor, setPendingDoctor] = useState<DoctorProfile | null>(null);
  const [pendingSlot, setPendingSlot] = useState<string>('');
  const [authTab, setAuthTab] = useState<'signin' | 'register'>('signin');

  // Sign In form fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('Secret123!');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Quick Register form fields
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regCohort, setRegCohort] = useState<'Adult' | 'Parent' | 'Youth'>('Adult');
  const [isRegistering, setIsRegistering] = useState(false);

  const specialtyOptions = [
    'All',
    ...Array.from(new Set(doctors.map(d => d.specialty).filter(Boolean)))
  ];

  // Filtered Doctors
  const filteredDoctors = doctors.filter(doc => {
    if (specialtyFilter !== 'All' && doc.specialty !== specialtyFilter) return false;
    if (modeFilter !== 'All' && !doc.availableModes.includes(modeFilter as any)) return false;
    return true;
  });

  const handleSelectDate = (doctor: DoctorProfile, dateIso: string) => {
    setSelectedDoctorDates(prev => ({ ...prev, [doctor.id]: dateIso }));
    fetchSlotsForDoctorDate(doctor, dateIso);
  };

  const handleSelectSlot = (doctorId: string, slot: string) => {
    setSelectedDoctorSlots(prev => ({ ...prev, [doctorId]: slot }));
  };

  const handleInitiateBooking = (doctor: DoctorProfile) => {
    const dateIso = selectedDoctorDates[doctor.id] || getTodayIso();
    const slotLabel = selectedDoctorSlots[doctor.id] || '';
    if (!slotLabel) return;
    const formattedBookingSlot = `${formatDisplayDate(dateIso)} · ${slotLabel}`;

    // If user is already logged in, proceed directly to payment & confirmation
    if (session) {
      onBookConsultation({
        doctorId: doctor.id,
        doctorUserId: doctor.practitionerUserId,
        doctorName: doctor.name,
        doctorSpecialty: doctor.specialty,
        doctorLicense: doctor.licenseNumber,
        consultationFee: doctor.consultationFee,
        selectedSlot: formattedBookingSlot,
        appointmentDate: dateIso,
        appointmentSlotLabel: slotLabel
      });
      return;
    }

    // If logged out, open the friendly authentication/registration modal
    setPendingDoctor(doctor);
    setPendingSlot(formattedBookingSlot);
    setPendingDate(dateIso);
    setPendingSlotLabel(slotLabel);
    setAuthModalOpen(true);
  };

  const handleQuickDemoLogin = async (email: string) => {
    setIsLoggingIn(true);
    setLoginError(null);
    try {
      const newSession = await api.login(email, 'Secret123!');
      saveSession(newSession);
      onAuthSuccess(newSession);
      setAuthModalOpen(false);

      if (pendingDoctor) {
        onBookConsultation({
          doctorId: pendingDoctor.id,
          doctorUserId: pendingDoctor.practitionerUserId,
          doctorName: pendingDoctor.name,
          doctorSpecialty: pendingDoctor.specialty,
          doctorLicense: pendingDoctor.licenseNumber,
          consultationFee: pendingDoctor.consultationFee,
          selectedSlot: pendingSlot,
          appointmentDate: pendingDate,
          appointmentSlotLabel: pendingSlotLabel
        });
      }
    } catch (err: any) {
      setLoginError(err.message || 'Quick login failed');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleCustomSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim()) {
      setLoginError('Please enter your email address');
      return;
    }
    setIsLoggingIn(true);
    setLoginError(null);
    try {
      const newSession = await api.login(loginEmail, loginPassword);
      saveSession(newSession);
      onAuthSuccess(newSession);
      setAuthModalOpen(false);

      if (pendingDoctor) {
        onBookConsultation({
          doctorId: pendingDoctor.id,
          doctorUserId: pendingDoctor.practitionerUserId,
          doctorName: pendingDoctor.name,
          doctorSpecialty: pendingDoctor.specialty,
          doctorLicense: pendingDoctor.licenseNumber,
          consultationFee: pendingDoctor.consultationFee,
          selectedSlot: pendingSlot,
          appointmentDate: pendingDate,
          appointmentSlotLabel: pendingSlotLabel
        });
      }
    } catch (err: any) {
      setLoginError(err.message || 'Invalid credentials. You can use the 1-Click Demo buttons below.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleQuickRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim()) {
      setLoginError('Please provide both your name and email');
      return;
    }
    setIsRegistering(true);
    setLoginError(null);
    try {
      const names = regName.trim().split(' ');
      const firstName = names[0];
      const lastName = names.slice(1).join(' ') || 'Patient';
      let newSession: UserSession;

      if (regCohort === 'Parent') {
        newSession = await api.registerParent({
          email: regEmail,
          password: 'Secret123!',
          firstName,
          lastName,
          phoneNumber: regPhone || '+91 98765 43210'
        });
      } else {
        newSession = await api.registerAdult({
          email: regEmail,
          password: 'Secret123!',
          firstName,
          lastName,
          gender: 'Other',
          dateOfBirth: '1998-05-15',
          phoneNumber: regPhone || '+91 98765 43210'
        });
      }

      saveSession(newSession);
      onAuthSuccess(newSession);
      setAuthModalOpen(false);

      if (pendingDoctor) {
        onBookConsultation({
          doctorId: pendingDoctor.id,
          doctorUserId: pendingDoctor.practitionerUserId,
          doctorName: pendingDoctor.name,
          doctorSpecialty: pendingDoctor.specialty,
          doctorLicense: pendingDoctor.licenseNumber,
          consultationFee: pendingDoctor.consultationFee,
          selectedSlot: pendingSlot,
          appointmentDate: pendingDate,
          appointmentSlotLabel: pendingSlotLabel
        });
      }
    } catch (err: any) {
      setLoginError(err.message || 'Registration failed. Please try a different email.');
    } finally {
      setIsRegistering(false);
    }
  };

  return (
    <div className="w-full">
      
      {/* 100% Full-Width Healthcare Banner with Relative Image */}
      <div className="relative w-full bg-[#09234B] text-white overflow-hidden py-10 lg:py-14 border-b border-slate-200">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{ backgroundImage: `url('/images/hero/hero-doctor-consultation.jpg')`, backgroundPosition: 'center 30%' }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#09234B] via-[#09234B]/95 to-[#09234B]/75" />
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E5B54A]">
              <Stethoscope className="w-4 h-4 text-[#E5B54A]" />
              <span>Verified Clinical Practitioners &amp; Telehealth Directory</span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white font-['Raleway',sans-serif]">
              Find Certified Digital Behavioral Health Doctors
            </h1>
            
            <p className="text-xs sm:text-sm text-white/90 leading-relaxed font-normal">
              Book confidential 1-on-1 consultations with licensed Clinical Psychologists and Psychiatrists specializing in Smartphone De-Addiction, Screen Curfew, and CBT. Telehealth video calls &amp; in-clinic visits available.
            </p>
          </div>

          <div className="flex flex-col items-end gap-2 shrink-0">
            <div className="text-xs font-bold text-white flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
              <span className="text-white">5 Specialists On Duty Today</span>
            </div>
            <span className="text-[11px] text-white/80">
              HIPAA &amp; India DPDP Act 2023 Compliant
            </span>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

      {/* 2. Recent Screening Test Banner (if coming after assessment) */}
      {recentAssessment && (
        <div className="bg-[#EAF3FC] border border-[#1672B9]/30 rounded-2xl p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#1672B9] text-white flex items-center justify-center shrink-0 shadow-sm">
              <CheckCircle2 className="w-6 h-6 text-white" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-bold text-[#1672B9]">
                <span className="uppercase tracking-wider">
                  Diagnostic Brief Ready &bull;
                </span>
                <span>
                  {recentAssessment.title}
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-black text-slate-900">
                Screening Score: {recentAssessment.score}/{recentAssessment.maxScore} ({recentAssessment.severity})
              </h3>
              <p className="text-xs text-slate-600">
                Your completed screening report will be automatically attached to your chosen specialist's pre-session clinical intake brief.
              </p>
            </div>
          </div>

          <div className="shrink-0 self-end sm:self-center">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1672B9]">
              <ShieldCheck className="w-4 h-4 text-[#1672B9]" />
              Pre-Session Brief Auto-Attached
            </span>
          </div>
        </div>
      )}

      {/* 3. NGO Free Service Notice */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-[#186AAB]/30 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#186AAB] text-white flex items-center justify-center shrink-0">
            <HeartHandshake className="w-5 h-5 text-white" />
          </div>
          <div>
            <strong className="text-slate-900">100% Free Consultation Available via NGO Care Fund:</strong>
            <p className="text-slate-600">
              Students, youths, and families facing financial distress can book any doctor with 0 consultation fees under our partner NGO grant scheme.
            </p>
          </div>
        </div>
        <span className="text-xs font-bold text-[#186AAB] whitespace-nowrap">
          Use Code: NGO-FREE-CARE at checkout
        </span>
      </div>

      {/* 4. Interactive Filters */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
        
        {/* Specialty Filter */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none text-xs font-bold">
          <span className="text-slate-400 mr-2 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Specialty:
          </span>
          {specialtyOptions.map(spec => (
            <button
              key={spec}
              onClick={() => setSpecialtyFilter(spec)}
              className={`px-3 py-1.5 rounded-xl transition whitespace-nowrap cursor-pointer ${
                specialtyFilter === spec
                  ? 'bg-[#186AAB] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {spec === 'All' ? `All Specialists (${doctors.length})` : spec}
            </button>
          ))}
        </div>

        {/* Mode Filter */}
        <div className="flex items-center gap-1 text-xs font-bold">
          <span className="text-slate-400 mr-2">Mode:</span>
          {['All', 'Video Telehealth', 'In-Clinic'].map(m => (
            <button
              key={m}
              onClick={() => setModeFilter(m)}
              className={`px-3 py-1.5 rounded-xl transition whitespace-nowrap cursor-pointer ${
                modeFilter === m
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* 5. Doctor Profile Cards Grid */}
      {loadingDoctors ? (
        <div className="py-12 text-center text-sm text-slate-500 font-semibold">
          Loading verified clinical practitioners...
        </div>
      ) : filteredDoctors.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-2 text-sm text-slate-600">
          <p className="font-bold text-slate-900">No active clinicians match the selected filter.</p>
          <p className="text-xs text-slate-500">Try selecting &ldquo;All Specialists&rdquo; or checking active clinicians in the Admin Portal.</p>
        </div>
      ) : (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredDoctors.map(doc => {
          const activeSlot = selectedDoctorSlots[doc.id] || doc.availableSlots[0];
          const showPhoto = Boolean(doc.photoUrl) && !brokenPhotos[doc.id];

          return (
            <div 
              key={doc.id}
              className="bg-white rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-all p-6 sm:p-7 flex flex-col justify-between space-y-6"
            >
              {/* Doctor Header & Bio */}
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    {/* Doctor Avatar / Uploaded Photo */}
                    {showPhoto ? (
                      <img
                        src={doc.photoUrl}
                        alt={doc.name}
                        onError={() => setBrokenPhotos(prev => ({ ...prev, [doc.id]: true }))}
                        className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover border border-slate-200 bg-white shadow-sm shrink-0"
                      />
                    ) : (
                      <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl ${doc.avatarBg} text-white flex items-center justify-center font-black text-xl shadow-md shrink-0`}>
                        {doc.name.replace(/^Dr\.\s*/i, '').split(' ').filter(Boolean).slice(0, 2).map(n => n[0]).join('').toUpperCase()}
                      </div>
                    )}

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg sm:text-xl font-black text-slate-900">
                          {doc.name}
                        </h2>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#186AAB]">
                          <ShieldCheck className="w-3.5 h-3.5 text-[#186AAB]" /> Verified
                        </span>
                      </div>

                      <div>
                        <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#EAF3FC] text-[#1672B9] text-xs font-bold border border-[#1672B9]/20">
                          {doc.specialty}
                        </span>
                      </div>

                      <p className="text-xs text-slate-500 font-medium">
                        {doc.qualifications}
                      </p>
                      
                      <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs text-slate-600">
                        <span className="font-semibold text-[11px]">
                          {doc.experienceYears} Years Exp
                        </span>
                        <span className="text-slate-300">&bull;</span>
                        <span className="text-amber-500 font-bold flex items-center gap-1 text-[11px]">
                          <Star className="w-3.5 h-3.5 fill-current" /> {doc.rating} ({doc.reviewCount})
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Fee Badge */}
                  <div className="text-right shrink-0">
                    <div className="text-xl font-black text-slate-900 font-mono">
                      ₹{doc.consultationFee.toLocaleString('en-IN')}
                    </div>
                    <span className="text-[10px] font-semibold text-slate-400 block">
                      Per 45-min session
                    </span>
                    <span className="text-xs font-semibold text-slate-500 mt-1 block">
                      100% Free with NGO Code
                    </span>
                  </div>
                </div>

                {/* Bio */}
                <p className="text-xs text-slate-600 leading-relaxed">
                  {doc.bio}
                </p>

                {/* Focus Areas Chips */}
                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                    Clinical Focus Areas:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {doc.clinicalFocus.map((f, i) => (
                      <span 
                        key={i} 
                        className="bg-slate-50 border border-slate-200 text-slate-700 text-[10px] font-semibold px-2.5 py-1 rounded-lg"
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Available Modes & Languages */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs text-slate-500">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1 font-semibold text-slate-700">
                      <Video className="w-3.5 h-3.5 text-[#186AAB]" /> Telehealth
                    </span>
                    {doc.availableModes.includes('In-Clinic') && (
                      <span className="flex items-center gap-1 font-semibold text-slate-700">
                        <Building2 className="w-3.5 h-3.5 text-[#1672B9]" /> In-Clinic
                      </span>
                    )}
                  </div>
                  <div>
                    <span className="font-semibold text-slate-700">Languages:</span> {doc.languages.join(', ')}
                  </div>
                </div>
              </div>

              {/* Date & Live Slot Selector + Book CTA */}
              {(() => {
                const dateIso = selectedDoctorDates[doc.id] || getTodayIso();
                const dateInfo = dateSlotsMap[`${doc.id}::${dateIso}`];
                const activeSlot = selectedDoctorSlots[doc.id] || '';
                const todayIso = getTodayIso();
                const tomorrowIso = getOffsetDateIso(1);

                return (
                  <div className="pt-4 border-t border-slate-100 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#186AAB]" /> Check Date &amp; Slots:
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleSelectDate(doc, todayIso)}
                          className={`px-2 py-1 rounded-lg text-[10px] font-bold cursor-pointer border ${
                            dateIso === todayIso
                              ? 'bg-[#09234B] text-white border-[#09234B]'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          Today
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectDate(doc, tomorrowIso)}
                          className={`px-2 py-1 rounded-lg text-[10px] font-bold cursor-pointer border ${
                            dateIso === tomorrowIso
                              ? 'bg-[#09234B] text-white border-[#09234B]'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          Tomorrow
                        </button>
                        <input
                          type="date"
                          min={todayIso}
                          value={dateIso}
                          onChange={(e) => handleSelectDate(doc, e.target.value)}
                          className="px-2 py-1 rounded-lg border border-slate-300 text-[11px] font-semibold text-slate-800 bg-white"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-slate-600 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#186AAB]" />
                        Slots for <strong className="text-[#09234B]">{formatDisplayDate(dateIso)}</strong>:
                      </span>
                      <span className="text-[#1672B9] font-semibold">Instant Confirmation</span>
                    </div>

                    {dateInfo?.loading ? (
                      <div className="py-3 text-xs text-slate-500 font-medium">
                        Checking live slot availability...
                      </div>
                    ) : dateInfo?.isDateBlocked ? (
                      <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-800 font-semibold">
                        Doctor Unavailable on {formatDisplayDate(dateIso)}: {dateInfo.blockReason || 'Date Blocked'}
                      </div>
                    ) : !dateInfo || dateInfo.slots.length === 0 ? (
                      <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-800 font-semibold">
                        {dateInfo?.blockReason || `No consultation slots available on ${formatDisplayDate(dateIso)}. Please choose another date.`}
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2 max-h-44 overflow-y-auto pr-0.5">
                        {dateInfo.slots.map(sl => {
                          const isDisabled = sl.status !== 'Available';
                          const isSelected = activeSlot === sl.label && !isDisabled;
                          return (
                            <button
                              key={sl.time}
                              type="button"
                              disabled={isDisabled}
                              onClick={() => handleSelectSlot(doc.id, sl.label)}
                              title={sl.reason || 'Available slot'}
                              className={`px-3 py-2 rounded-xl text-xs transition text-left flex items-center justify-between gap-1 ${
                                isSelected
                                  ? 'bg-[#186AAB] text-white shadow-xs font-bold cursor-pointer'
                                  : isDisabled
                                  ? 'bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed'
                                  : 'bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100 font-semibold cursor-pointer'
                              }`}
                            >
                              <span>{sl.label}</span>
                              {isSelected ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-white shrink-0" />
                              ) : isDisabled ? (
                                <span className="text-[9px] font-bold uppercase text-rose-500">
                                  {sl.status}
                                </span>
                              ) : null}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Book Consultation Button */}
                    <button
                      type="button"
                      disabled={!activeSlot}
                      onClick={() => handleInitiateBooking(doc)}
                      className="w-full medi-btn medi-btn-primary py-3 rounded-2xl flex items-center justify-center gap-2 font-bold cursor-pointer shadow-md hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Calendar className="w-4 h-4 text-white" />
                      <span>
                        {activeSlot
                          ? `Book Consultation with ${doc.name}`
                          : 'Select an Available Date & Slot'}
                      </span>
                      <ArrowRight className="w-4 h-4 text-white ml-1" />
                    </button>
                  </div>
                );
              })()}
            </div>
          );
        })}
      </div>
      )}

      {/* 6. Authentication / Registration Intercept Modal for Unauthenticated Users */}
      {authModalOpen && pendingDoctor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in">
          <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden space-y-0">
            
            {/* Modal Header */}
            <div className="bg-[#262F36] border-b-4 border-[#186AAB] text-white p-6 relative">
              <button
                onClick={() => setAuthModalOpen(false)}
                className="absolute top-5 right-5 text-white/70 hover:text-white p-1 rounded-full hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-5 h-5 text-white" />
              </button>
              
              <div className="space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-300 bg-white/10 px-2.5 py-0.5 rounded-full border border-white/10">
                  Step 1 of 2: Patient Identification
                </span>
                <h3 className="text-xl font-black text-white font-['Raleway',sans-serif]">
                  Sign In or Register to Confirm Appointment
                </h3>
                <p className="text-xs text-white">
                  Scheduling 45-min consultation with <strong>{pendingDoctor.name}</strong> on <strong>{pendingSlot}</strong>
                </p>
              </div>
            </div>

            {/* Modal Tabs */}
            <div className="flex border-b border-slate-200 bg-slate-50 text-xs font-bold">
              <button
                onClick={() => setAuthTab('signin')}
                className={`flex-1 py-3 text-center transition cursor-pointer border-b-2 ${
                  authTab === 'signin'
                    ? 'border-[#186AAB] text-[#186AAB] bg-white'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                Existing Patient (Sign In)
              </button>
              <button
                onClick={() => setAuthTab('register')}
                className={`flex-1 py-3 text-center transition cursor-pointer border-b-2 ${
                  authTab === 'register'
                    ? 'border-[#186AAB] text-[#186AAB] bg-white'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                New Patient? Quick Register
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              
              {loginError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}

              {/* TAB 1: Existing Patient Sign In */}
              {authTab === 'signin' && (
                <div className="space-y-4">
                  <form onSubmit={handleCustomSignIn} className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Registered Email Address
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <input
                          type="email"
                          required
                          value={loginEmail}
                          onChange={e => setLoginEmail(e.target.value)}
                          placeholder="e.g. aditya.verma@example.com"
                          className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#186AAB]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Password
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <input
                          type="password"
                          required
                          value={loginPassword}
                          onChange={e => setLoginPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#186AAB]"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isLoggingIn}
                      className="w-full medi-btn medi-btn-primary py-2.5 rounded-xl font-bold cursor-pointer text-xs"
                    >
                      {isLoggingIn ? 'Signing In...' : 'Sign In & Proceed to Payment Gateway'}
                    </button>
                  </form>

                  {/* 1-Click Demo Evaluation Sign In */}
                  <div className="pt-3 border-t border-slate-200 space-y-2">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block text-center">
                      — Or 1-Click Instant Demo Evaluation —
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handleQuickDemoLogin('adult@example.com')}
                        className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-left transition cursor-pointer"
                      >
                        <span className="block text-xs font-bold text-slate-800">Adult Patient</span>
                        <span className="block text-[10px] text-slate-500">Aditya Verma</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleQuickDemoLogin('parent@example.com')}
                        className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-left transition cursor-pointer"
                      >
                        <span className="block text-xs font-bold text-slate-800">Parent / Guardian</span>
                        <span className="block text-[10px] text-slate-500">Sunita Mehra (Aarav)</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: Quick Register for New Patients */}
              {authTab === 'register' && (
                <form onSubmit={handleQuickRegister} className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Full Legal Name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="text"
                        required
                        value={regName}
                        onChange={e => setRegName(e.target.value)}
                        placeholder="e.g. Ramesh Saxena"
                        className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#186AAB]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Email Address (For Tax Invoice & Video Link)
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="email"
                        required
                        value={regEmail}
                        onChange={e => setRegEmail(e.target.value)}
                        placeholder="e.g. ramesh.s@example.com"
                        className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#186AAB]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Phone Number
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <input
                          type="tel"
                          value={regPhone}
                          onChange={e => setRegPhone(e.target.value)}
                          placeholder="+91 98765 43210"
                          className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#186AAB]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Patient Cohort
                      </label>
                      <select
                        value={regCohort}
                        onChange={e => setRegCohort(e.target.value as any)}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#186AAB] bg-white font-medium"
                      >
                        <option value="Adult">Adult (18+)</option>
                        <option value="Parent">Parent / Guardian</option>
                        <option value="Youth">Youth / Teen (&lt;18)</option>
                      </select>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-500">
                    A confidential recovery record will be generated with full India DPDP Act 2023 protections. Default password is set to <code>Secret123!</code>.
                  </p>

                  <button
                    type="submit"
                    disabled={isRegistering}
                    className="w-full medi-btn medi-btn-primary py-2.5 rounded-xl font-bold cursor-pointer text-xs"
                  >
                    {isRegistering ? 'Registering...' : 'Register & Proceed to Payment Gateway'}
                  </button>

                  <div className="text-center pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthModalOpen(false);
                        onNavigateToRegistration();
                      }}
                      className="text-xs text-[#186AAB] hover:underline font-semibold cursor-pointer"
                    >
                      Or open Full Clinical Patient Registration Form &rarr;
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Modal Footer Security Assurance */}
            <div className="bg-slate-50 p-4 border-t border-slate-200 text-center text-[11px] text-slate-500 flex items-center justify-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#1672B9]" />
              <span>256-Bit Encrypted Healthcare Session &bull; ISO 27001 Certified</span>
            </div>

          </div>
        </div>
      )}

      </div>
    </div>
  );
};
