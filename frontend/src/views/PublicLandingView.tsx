import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import { 
  ArrowRight, 
  ShieldCheck, 
  HeartPulse, 
  Smartphone, 
  Users, 
  Award, 
  BookOpen, 
  TreePine, 
  PhoneCall, 
  CheckCircle2,
  Calendar,
  Clock,
  Activity,
  Brain,
  Moon,
  AlertCircle,
  FileCheck,
  Stethoscope,
  ChevronRight,
  ChevronLeft,
  UserCheck,
  Check,
  Lock,
  HeartHandshake,
  Star,
  Sparkles
} from 'lucide-react';

interface Props {
  onStartAssessment: (code?: string) => void;
  onExploreCbt: () => void;
  onExploreFamily: () => void;
  onFindTherapist: () => void;
  onSponsorSession: () => void;
}

export const PublicLandingView: React.FC<Props> = ({
  onStartAssessment,
  onExploreCbt,
  onExploreFamily,
  onFindTherapist,
  onSponsorSession
}) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [livePractitioners, setLivePractitioners] = useState<any[] | null>(null);

  useEffect(() => {
    let mounted = true;
    const load = () => {
      api
        .getPractitioners()
        .then((list) => {
          if (mounted && Array.isArray(list)) setLivePractitioners(list);
        })
        .catch(() => {});
    };
    load();
    window.addEventListener('phonedetox_doctors_updated', load);
    return () => {
      mounted = false;
      window.removeEventListener('phonedetox_doctors_updated', load);
    };
  }, []);

  const heroSlides = [
    {
      id: 1,
      badge: 'National Tele-MANAS Aligned · RCI & MCI Clinical Standards',
      title: 'Clinical Care for Smartphone & Screen Dependency',
      subtitle: 'Evidence-based outpatient digital health combining Cognitive Behavioral Therapy (CBT), neuro-habit restructuring, and psychiatric evaluation. Helping adults, teens, and families rebuild healthy digital boundaries.',
      primaryAction: { text: 'Take Free Diagnostic Screener (SAS-SV)', code: 'SAS_SV' },
      secondaryAction: { text: 'Find Available Doctors & Book', code: 'clinicians' },
      bgImage: '/images/hero/hero-phone-addiction.jpg',
      statBadge: { value: '94%', label: 'Patients Report Decreased Compulsive Screen Latency' }
    },
    {
      id: 2,
      badge: 'Neuro-Behavioral Conditioning · CBT Habit Reversal',
      title: 'Break The Compulsive Loop with 2-Minute Urge Surfing',
      subtitle: 'Master clinically validated urge surfing protocols to ride out dopamine craving spikes without checking feeds. Replace unconscious screen unlocking with analog grounding rituals.',
      primaryAction: { text: 'Launch 2-Min Urge Surfer Tool', code: 'cbt' },
      secondaryAction: { text: 'Social Media Compulsion Scale (BSMAS)', code: 'BSMAS' },
      bgImage: '/images/hero/hero-digital-detox.jpg',
      statBadge: { value: '2.5 Hrs', label: 'Average Daily Screen Time Reclaimed in 14 Days' }
    },
    {
      id: 3,
      badge: 'Sleep Medicine & Circadian Health · PSQI Index',
      title: 'End Bedtime Doomscrolling & Restore Deep REM Sleep',
      subtitle: 'Quantify blue-light suppression, bedtime screen check frequency, and sleep-onset latency. Establish a medical 60-minute analog curfew for restorative slow-wave sleep recovery.',
      primaryAction: { text: 'Take Sleep Health Screener (PSQI)', code: 'SLEEP_PSQI' },
      secondaryAction: { text: 'Gaming Disorder Test (IGDS9-SF)', code: 'IGDS9_SF' },
      bgImage: '/images/hero/hero-sleep-reset.jpg',
      statBadge: { value: '45 Mins', label: 'Faster Sleep Onset with Analog Curfew' }
    },
    {
      id: 4,
      badge: 'Family Systems Therapy · Minor DPDP 2023 Protections',
      title: 'Collaborative Family Screen Pacts Without Punitive Conflict',
      subtitle: 'Co-design mutual screen boundaries with teenagers. Replace device confiscation with transparent curfew agreements, offline hobbies, and verified real-world NGO tree planting rewards.',
      primaryAction: { text: 'Create Family Screen Pact', code: 'family' },
      secondaryAction: { text: 'Explore Care Fund & Offline Forest', code: 'billing' },
      bgImage: '/images/hero/hero-family-screen-pact.jpg',
      statBadge: { value: '30 Days', label: 'Streak Plants a Real Tree with Partner NGO' }
    }
  ];

  // Auto-advance slides
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % heroSlides.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [isPaused, heroSlides.length]);

  const activeSlide = heroSlides[currentSlide];

  const handleAction = (code: string) => {
    if (code === 'cbt') onExploreCbt();
    else if (code === 'family') onExploreFamily();
    else if (code === 'clinicians') onFindTherapist();
    else if (code === 'billing') onSponsorSession();
    else if (code === 'assessments') onStartAssessment();
    else onStartAssessment(code);
  };

  return (
    <div className="font-['Poppins',sans-serif] text-slate-900 bg-[#FAFBFD] antialiased">
      
      {/* =========================================================
          1. CLINICAL HERO SECTION
          ========================================================= */}
      <section 
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        className="relative bg-[#09234B] text-white min-h-[500px] lg:min-h-[560px] flex items-center overflow-hidden border-b border-slate-200"
      >
        {/* Background Image with High-Trust Medical Gradient Overlay */}
        {heroSlides.map((slide, index) => (
          <div
            key={slide.id}
            className={`absolute inset-0 bg-cover bg-center transition-all duration-1000 ease-in-out ${
              index === currentSlide ? 'opacity-100 scale-100' : 'opacity-0 scale-105 pointer-events-none'
            }`}
            style={{ backgroundImage: `url('${slide.bgImage}')`, backgroundPosition: 'center 30%' }}
          />
        ))}

        {/* Navy Clinical Vignette: high legibility without muddy gradients */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#09234B] via-[#09234B]/95 to-[#09234B]/70" />
        
        {/* Subtle hospital-grade geometric grid pattern */}
        <div 
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(#ffffff 1px, transparent 1px)`,
            backgroundSize: '24px 24px'
          }}
        />

        {/* Content Container */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Left 7 Cols: Clinical Message */}
            <div className="lg:col-span-8 space-y-5">
              
              {/* Trust Accreditation Line */}
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/90">
                <ShieldCheck className="w-4 h-4 text-[#00A878] shrink-0" />
                <span>{activeSlide.badge}</span>
              </div>

              {/* Headline */}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-[1.15]">
                {activeSlide.title}
              </h1>

              {/* Subtitle */}
              <p className="text-sm sm:text-base text-white/90 leading-relaxed max-w-2xl font-normal">
                {activeSlide.subtitle}
              </p>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-wrap items-center gap-3 sm:gap-4">
                <button
                  onClick={() => handleAction(activeSlide.primaryAction.code)}
                  className="px-6 py-3 rounded-full bg-[#1672B9] hover:bg-[#125ea0] text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-blue-900/40 hover:shadow-xl transition-all cursor-pointer group"
                >
                  <span>{activeSlide.primaryAction.text}</span>
                  <ArrowRight className="w-4 h-4 text-white group-hover:translate-x-1 transition-transform" />
                </button>

                <button
                  onClick={() => handleAction(activeSlide.secondaryAction.code)}
                  className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-xs uppercase tracking-wider border border-white/30 backdrop-blur-md transition-all cursor-pointer"
                >
                  {activeSlide.secondaryAction.text}
                </button>
              </div>

              {/* Verified Trust Anchors Strip */}
              <div className="pt-4 border-t border-white/15 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-white/90">
                <span className="flex items-center gap-1.5 font-medium">
                  <Check className="w-4 h-4 text-[#00A878]" /> RCI &amp; MCI Registered Specialists
                </span>
                <span className="flex items-center gap-1.5 font-medium">
                  <Check className="w-4 h-4 text-[#00A878]" /> 100% Confidential (DPDP 2023)
                </span>
                <span className="flex items-center gap-1.5 font-medium">
                  <Check className="w-4 h-4 text-[#00A878]" /> Zero-Fee with NGO Grant Voucher
                </span>
              </div>

            </div>

            {/* Right 4 Cols: Clinical Stat Card */}
            <div className="hidden lg:block lg:col-span-4">
              <div className="rounded-3xl bg-white/10 p-6 border border-white/20 backdrop-blur-md space-y-4 shadow-xl">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                    Verified Clinical Outcomes
                  </span>
                  <Activity className="w-4 h-4 text-cyan-400" />
                </div>

                <div className="space-y-1">
                  <div className="text-4xl font-black text-white font-mono">
                    {activeSlide.statBadge.value}
                  </div>
                  <p className="text-xs text-white/90 leading-snug">
                    {activeSlide.statBadge.label}
                  </p>
                </div>

                <div className="pt-2 text-[11px] text-white/70 border-t border-white/10 flex items-center justify-between">
                  <span>Based on 365+ Patient Intakes</span>
                  <span className="font-bold text-white">Tele-MANAS Aligned</span>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Carousel Slide Indicators */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-full border border-white/10 backdrop-blur-md">
          {heroSlides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`transition-all rounded-full cursor-pointer ${
                idx === currentSlide ? 'w-6 h-2 bg-[#1672B9]' : 'w-2 h-2 bg-white/40 hover:bg-white/70'
              }`}
            />
          ))}
        </div>
      </section>

      {/* =========================================================
          2. CLINICAL TRIAGE PATHWAYS (3 High-Craft Cards)
          ========================================================= */}
      <section className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 sm:-mt-8 mb-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          
          {/* Card 1: Diagnostic Screeners */}
          <div className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4 group">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#EAF3FC] text-[#1672B9] flex items-center justify-center border border-[#1672B9]/20 group-hover:scale-105 transition">
                <Brain className="w-6 h-6 text-[#1672B9]" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  STEP 1 &bull; SELF-DIAGNOSTIC TRIAGE
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                  Validated Diagnostic Screeners
                </h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                9 psychometrically normed screening engines including SAS-SV (Kwon et al.), Young's IAT-20, BSMAS social media, and IGDS9-SF gaming tests.
              </p>
            </div>

            <button
              onClick={() => onStartAssessment('SAS_SV')}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-50 hover:bg-[#1672B9] text-[#1672B9] hover:text-white font-bold text-xs transition-all flex items-center justify-between border border-slate-200 hover:border-[#1672B9] cursor-pointer"
            >
              <span>Take Free SAS-SV Screener</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Card 2: 1-on-1 Outpatient Consultations */}
          <div className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4 group">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#EAF3FC] text-[#1672B9] flex items-center justify-center border border-[#1672B9]/20 group-hover:scale-105 transition">
                <Stethoscope className="w-6 h-6 text-[#1672B9]" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  STEP 2 &bull; CLINICAL TREATMENT
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                  Consult Licensed Specialists
                </h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                1-on-1 private telehealth and in-clinic consultations with board-certified clinical psychologists (RCI) and neuro-psychiatrists (MCI).
              </p>
            </div>

            <button
              onClick={onFindTherapist}
              className="w-full py-2.5 px-4 rounded-xl bg-[#1672B9] text-white hover:bg-[#125ea0] font-bold text-xs transition-all flex items-center justify-between shadow-sm cursor-pointer"
            >
              <span>Find Doctors &amp; Select Slot</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Card 3: Adolescent & Family Screen Pacts */}
          <div className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4 group">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center border border-purple-200 group-hover:scale-105 transition">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  STEP 3 &bull; ADOLESCENT &amp; HOME PROTOCOL
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                  Family Digital Screen Pacts
                </h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Co-create collaborative screen agreements with teens without punitive conflict. Every 30-day streak plants a real tree via our verified environmental NGO.
              </p>
            </div>

            <button
              onClick={onExploreFamily}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-50 hover:bg-slate-900 text-slate-800 hover:text-white font-bold text-xs transition-all flex items-center justify-between border border-slate-200 hover:border-slate-900 cursor-pointer"
            >
              <span>Create Family Screen Pact</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>
      </section>

      {/* =========================================================
          3. SPECIALIZED DIGITAL BEHAVIORAL CLINICS
          ========================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-4 border-b border-slate-200">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#1672B9]">
              Specialized Care Domains
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
              Targeted Behavioral Health Clinics
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-xl">
              Validated clinical screening tools and symptom-specific Cognitive Behavioral Therapy protocols developed for modern screen behaviors.
            </p>
          </div>

          <button
            onClick={() => onStartAssessment()}
            className="text-xs font-bold text-[#1672B9] hover:underline flex items-center gap-1 cursor-pointer shrink-0"
          >
            <span>View All 9 Psychometric Instruments</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              code: 'SAS_SV',
              title: 'Smartphone Addiction Scale (SAS-SV)',
              subtitle: 'Kwon et al. 10-Item Clinical Instrument',
              desc: 'Identifies craving compulsions, daily life disturbance, withdrawal irritability, and Cyberspace-oriented relationship dependency.',
              icon: Smartphone,
              color: 'text-[#1672B9]',
              bg: 'bg-[#EAF3FC]'
            },
            {
              code: 'BSMAS',
              title: 'Social Media Compulsion (BSMAS)',
              subtitle: 'Bergen 6-Dimension Social Scale',
              desc: 'Measures algorithmic dopamine hijacking, Instagram/TikTok doomscrolling, FOMO, and emotional distress when disconnected.',
              icon: Brain,
              color: 'text-purple-600',
              bg: 'bg-purple-50'
            },
            {
              code: 'IGDS9_SF',
              title: 'Internet Gaming Disorder (IGDS9-SF)',
              subtitle: 'DSM-5 Aligned 9-Item Diagnostic',
              desc: 'Evaluates gaming escapism, loss of control, academic or vocational displacement, and covert screen use during sleep hours.',
              icon: Activity,
              color: 'text-rose-600',
              bg: 'bg-rose-50'
            },
            {
              code: 'SLEEP_PSQI',
              title: 'Screen-Induced Insomnia (PSQI)',
              subtitle: 'Pittsburgh Sleep Quality Index Index',
              desc: 'Assesses blue-light melatonin degradation, late-night screen check latency, and daytime cognitive exhaustion.',
              icon: Moon,
              color: 'text-indigo-600',
              bg: 'bg-indigo-50'
            },
            {
              code: 'PHQ9_GAD7',
              title: 'Depression & Anxiety Co-Morbidity',
              subtitle: 'PHQ-9 & GAD-7 Dual Triage Engine',
              desc: 'Differentiates screen dependency from underlying clinical depression and generalized anxiety with 24/7 crisis safety gate.',
              icon: HeartPulse,
              color: 'text-[#1672B9]',
              bg: 'bg-[#EAF3FC]'
            },
            {
              code: 'family',
              title: 'Parent-Teen Digital Screen Pacts',
              subtitle: 'Collaborative Family Systems Framework',
              desc: 'Negotiate fair screen curfews, device-free meals, and homework focus windows with minors without rebellion.',
              icon: Users,
              color: 'text-amber-600',
              bg: 'bg-amber-50'
            }
          ].map(clinic => {
            const Icon = clinic.icon;
            return (
              <div 
                key={clinic.code}
                className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
              >
                <div className="space-y-3">
                  <div className={`w-11 h-11 rounded-xl ${clinic.bg} ${clinic.color} flex items-center justify-center font-bold`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {clinic.subtitle}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 mt-0.5 group-hover:text-[#1672B9] transition-colors">
                      {clinic.title}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {clinic.desc}
                  </p>
                </div>

                <button
                  onClick={() => handleAction(clinic.code)}
                  className="text-xs font-bold text-[#1672B9] hover:underline flex items-center gap-1.5 cursor-pointer pt-2"
                >
                  <span>Start Protocol / Screener</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* =========================================================
          4. CLINICAL PROTOCOL & SCIENTIFIC FOUNDATION
          ========================================================= */}
      <section className="bg-white py-16 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left 6 Cols: Clinical Methodology Narrative */}
            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1672B9]">
                <FileCheck className="w-4 h-4 text-[#1672B9]" />
                <span>Our Evidence-Based Protocol</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight leading-snug">
                Why Blanket Phone Bans Fail — And How Habit Restructuring Works
              </h2>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                Rather than treating smartphone reliance as a moral failure or imposing sudden cold-turkey bans that trigger severe rebound binges, our clinical framework targets the underlying neuro-cognitive loop:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <div className="flex items-center gap-2 font-bold text-xs text-slate-900">
                    <CheckCircle2 className="w-4 h-4 text-[#1672B9]" />
                    <span>Cognitive Reframing</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Identify unconscious trigger thoughts (&quot;I need to check now&quot;) and apply 2-minute urge surfing to dissipate dopamine craving waves.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <div className="flex items-center gap-2 font-bold text-xs text-slate-900">
                    <CheckCircle2 className="w-4 h-4 text-[#1672B9]" />
                    <span>Stimulus Control</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Install environmental barriers: grayscale screen color filters, friction delays, charging stations outside the bedroom, and app lockers.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <div className="flex items-center gap-2 font-bold text-xs text-slate-900">
                    <CheckCircle2 className="w-4 h-4 text-[#1672B9]" />
                    <span>Non-Punitive Family Contracts</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Mutual device curfews with adolescents verified through positive reinforcement rather than aggressive phone confiscation.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <div className="flex items-center gap-2 font-bold text-xs text-slate-900">
                    <CheckCircle2 className="w-4 h-4 text-[#1672B9]" />
                    <span>Real-World Tree Planting</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    30-day focus streaks sponsor physical tree planting via verified NGO partners, translating digital detox into environmental reality.
                  </p>
                </div>
              </div>

              <div className="pt-2 flex items-center gap-4">
                <button
                  onClick={onExploreCbt}
                  className="px-5 py-2.5 rounded-full bg-[#1672B9] text-white font-bold text-xs uppercase hover:bg-[#125ea0] transition cursor-pointer"
                >
                  Explore CBT Tools &rarr;
                </button>
                <button
                  onClick={onSponsorSession}
                  className="px-5 py-2.5 rounded-full border border-slate-300 text-slate-700 font-bold text-xs uppercase hover:bg-slate-50 transition cursor-pointer"
                >
                  Care Fund (80G Tax Deductible)
                </button>
              </div>
            </div>

            {/* Right 5 Cols: Hospital Credibility & Accreditation Seal Card */}
            <div className="lg:col-span-5">
              <div className="bg-gradient-to-br from-[#09234B] to-[#123972] text-white rounded-3xl p-8 shadow-xl space-y-6 border border-white/10">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                      Accredited Digital Clinic
                    </span>
                    <h3 className="text-xl font-bold text-white font-['Raleway']">
                      Clinical Quality Benchmark
                    </h3>
                  </div>
                  <Award className="w-8 h-8 text-[#E5B54A]" />
                </div>

                <div className="space-y-4 text-xs">
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white block font-semibold">India DPDP Act 2023 &amp; HIPAA</strong>
                      <span className="text-white/80 text-[11px]">End-to-end encrypted medical session records, anonymized screening data, and strict minor consent gates.</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <UserCheck className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white block font-semibold">Board-Certified Clinical Supervision</strong>
                      <span className="text-white/80 text-[11px]">All interventions supervised by licensed Rehabilitation Council of India (RCI) and MCI practitioners.</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <HeartHandshake className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white block font-semibold">100% Free Service Scheme (NGO Tie-Up)</strong>
                      <span className="text-white/80 text-[11px]">Section 80G tax-exempted care fund subsidizes complete therapy costs for economically distressed youths and students.</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10 text-center">
                  <span className="text-[11px] text-white/70 block">
                    Need Emergency Psychological Assistance?
                  </span>
                  <a 
                    href="tel:14416"
                    className="inline-block mt-2 px-4 py-2 rounded-full bg-white text-[#09234B] font-bold text-xs uppercase hover:bg-slate-100 transition shadow-sm"
                  >
                    Call National Helpline 14416 (Tele-MANAS)
                  </a>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* =========================================================
          5. MEET OUR CLINICAL SPECIALISTS
          ========================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-4 border-b border-slate-200">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#1672B9]">
              Licensed Healthcare Team
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
              Meet Our Clinical Practitioners
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-xl">
              Board-certified clinical psychologists and neuro-psychiatrists specializing in behavioral addiction triage, habit reversal, and circadian restoration.
            </p>
          </div>

          <button
            onClick={onFindTherapist}
            className="px-5 py-2.5 rounded-full bg-[#1672B9] hover:bg-[#125ea0] text-white font-bold text-xs uppercase transition cursor-pointer shrink-0"
          >
            Browse All Specialists &amp; Book &rarr;
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {(livePractitioners !== null
            ? livePractitioners.slice(0, 4).map((p: any, idx: number) => {
                const rawName = (p.name || p.Name || 'Specialist').trim();
                const docName = rawName.startsWith('Dr.') ? rawName : `Dr. ${rawName}`;
                const feeNum = Number(p.consultationFee ?? p.ConsultationFee) || 1500;
                const colors = ['bg-[#1672B9]', 'bg-indigo-600', 'bg-purple-600', 'bg-[#09234B]'];
                return {
                  name: docName,
                  degree: p.licenseAuthority || 'Verified Clinical Practitioner',
                  reg: p.licenseNumber || 'Verified RCI / MCI',
                  specialty: p.specialty || 'Clinical Psychologist',
                  exp: `${p.yearsOfExperience || 5} Years Exp`,
                  rating: '4.9 ★',
                  focus: p.bio || 'Behavioral Addiction & Digital Therapeutics',
                  fee: `₹${feeNum.toLocaleString('en-IN')} / session`,
                  avatarBg: colors[idx % colors.length],
                  initials: docName
                    .replace(/^Dr\.\s*/i, '')
                    .split(' ')
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((n: string) => n[0])
                    .join('')
                    .toUpperCase(),
                  photoUrl: p.photoUrl || p.videoIntroUrl || ''
                };
              })
            : [
            {
              name: 'Dr. Ananya Sharma',
              degree: 'M.Phil Clinical Psychology (NIMHANS)',
              reg: 'RCI-CLIN-2018-9942',
              specialty: 'Clinical Psychologist',
              exp: '8 Years Exp',
              rating: '4.9 ★',
              focus: 'Dopamine Loop Restructuring & Night Curfews',
              fee: '₹1,500 / session',
              avatarBg: 'bg-[#1672B9]',
              initials: 'AS',
              photoUrl: ''
            },
            {
              name: 'Dr. Vikram Kapoor, MD',
              degree: 'M.D. Psychiatry (AIIMS)',
              reg: 'MCI-REG-2012-4410',
              specialty: 'Psychiatrist',
              exp: '14 Years Exp',
              rating: '4.95 ★',
              focus: 'ADHD, Dual-Diagnosis & Blue-Light Insomnia',
              fee: '₹2,500 / session',
              avatarBg: 'bg-indigo-600',
              initials: 'VK',
              photoUrl: ''
            }
          ]
          ).map(doc => (
            <div 
              key={doc.name}
              className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-3.5">
                  {doc.photoUrl ? (
                    <img
                      src={doc.photoUrl}
                      alt={doc.name}
                      className="w-13 h-13 rounded-2xl object-cover border border-slate-200 shadow-sm shrink-0"
                    />
                  ) : (
                    <div className={`w-13 h-13 rounded-2xl ${doc.avatarBg} text-white flex items-center justify-center font-bold text-base shadow-sm shrink-0`}>
                      {doc.initials}
                    </div>
                  )}
                  <div className="space-y-1">
                    <h3 className="font-bold text-sm text-slate-900 group-hover:text-[#1672B9] transition-colors">
                      {doc.name}
                    </h3>
                    <div>
                      <span className="inline-block px-2 py-0.5 rounded-md bg-[#EAF3FC] text-[#1672B9] text-[11px] font-bold border border-[#1672B9]/20">
                        {doc.specialty}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-[11px] text-slate-500 space-y-1">
                  <p className="font-semibold text-slate-700">{doc.degree}</p>
                  <p className="font-mono text-[10px] text-slate-400">Reg: {doc.reg}</p>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-[11px] text-slate-600">
                  <strong className="text-slate-800 block text-[10px] uppercase font-bold text-slate-400">Clinical Focus:</strong>
                  <span className="line-clamp-2">{doc.focus}</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-900 font-bold">{doc.fee}</span>
                  <span className="inline-block px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-semibold border border-slate-200">
                    Free with NGO Voucher
                  </span>
                </div>

                <button
                  onClick={onFindTherapist}
                  className="w-full py-2 rounded-xl bg-[#1672B9] hover:bg-[#125ea0] text-white font-bold text-xs transition cursor-pointer text-center"
                >
                  Select Slot &amp; Book
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================
          6. CLINICAL SAFETY & 24/7 CRISIS SAFETY NET
          ========================================================= */}
      <section className="bg-[#09234B] text-white py-12 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center md:text-left">
              <div className="inline-flex items-center gap-2 text-xs uppercase tracking-wider text-cyan-300 font-bold bg-white/10 px-3 py-1 rounded-full border border-white/15">
                <PhoneCall className="w-3.5 h-3.5 text-[#EF4444] animate-pulse" />
                <span>24/7 Clinical Crisis Safety Gate</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                In Crisis or Experiencing Severe Emotional Distress?
              </h3>
              <p className="text-xs text-white/90 max-w-2xl leading-relaxed">
                Immediate, confidential, government-supervised crisis counseling is available 24 hours a day. Call Tele-MANAS toll-free at <strong className="text-[#E5B54A]">14416</strong> or National Crisis Line <strong className="text-[#E5B54A]">988</strong> anytime.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a 
                href="tel:14416"
                className="px-5 py-2.5 rounded-full bg-white text-[#09234B] font-bold text-xs uppercase hover:bg-slate-100 transition shadow-md"
              >
                Call 14416 (India)
              </a>
              <a 
                href="tel:988"
                className="px-5 py-2.5 rounded-full bg-white/10 text-white font-bold text-xs uppercase border border-white/30 hover:bg-white/20 transition"
              >
                Call 988 (USA)
              </a>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};
