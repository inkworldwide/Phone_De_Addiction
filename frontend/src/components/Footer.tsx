import React from 'react';
import { 
  HeartPulse, 
  ShieldCheck, 
  PhoneCall, 
  Mail, 
  MapPin, 
  TreePine, 
  Clock, 
  CheckCircle2, 
  Stethoscope, 
  ArrowRight 
} from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="font-['Poppins'] text-white">
      
      {/* 1. PRE-FOOTER APPOINTMENT CALL-OUT (Medi-Plus CTA Bar #2562B3) */}
      <div className="bg-[#2562B3] text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-1 text-center md:text-left text-white">
              <div className="text-xs font-bold uppercase tracking-wider text-white flex items-center justify-center md:justify-start gap-2">
                <Stethoscope className="w-4 h-4 text-white" /> Confidential Behavioral Health Tele-Care
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold uppercase tracking-tight text-white font-['Raleway']">
                Need Guidance Overcoming Screen Dependency?
              </h3>
              <p className="text-xs text-white max-w-xl leading-relaxed">
                Our board-certified psychologists provide compassionate, evidence-based consultations for adults, adolescents, and families.
              </p>
            </div>
            <div>
              <a
                href="#consultation"
                onClick={(e) => {
                  e.preventDefault();
                  window.dispatchEvent(new CustomEvent('navigate-view', { detail: 'clinicians' }));
                }}
                className="medi-btn bg-white text-[#2562B3] hover:bg-slate-100 font-bold shadow-lg flex items-center gap-2 cursor-pointer"
              >
                Book Tele-Consultation
                <ArrowRight className="w-4 h-4 text-[#2562B3]" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* 2. MAIN 4-COLUMN FOOTER (#262F36 Dark Charcoal) */}
      <div className="bg-[#262F36] py-14 border-b border-slate-700/60 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            
            {/* Column 1: Brand & Mission */}
            <div className="space-y-4 text-white">
              <div className="bg-white rounded-xl p-2 w-fit shadow-xs">
                <img 
                  src="/images/logo.png" 
                  alt="PhoneDeAddict - Digital Behavioral Health Clinic" 
                  className="h-10 w-auto object-contain"
                />
              </div>
              
              <p className="text-xs leading-relaxed text-white">
                A clinically governed digital wellness platform helping individuals, teens, and families overcome compulsive screen dependency through CBT interventions and licensed psychological care.
              </p>

              <div className="pt-2 flex flex-col gap-2 text-xs text-white">
                <div className="flex items-center gap-2 text-white">
                  <ShieldCheck className="w-4 h-4 text-white shrink-0" />
                  <span className="text-white">HIPAA & Indian DPDP Act 2023 Compliant</span>
                </div>
                <div className="flex items-center gap-2 text-white">
                  <CheckCircle2 className="w-4 h-4 text-white shrink-0" />
                  <span className="text-white">End-to-End Encrypted Tele-Health</span>
                </div>
              </div>
            </div>

            {/* Column 2: Clinical Screening Instruments */}
            <div className="space-y-4 text-white">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider border-b border-white/20 pb-2 font-['Raleway']">
                Clinical Screeners
              </h4>
              <ul className="space-y-2.5 text-xs text-white">
                <li className="hover:underline transition-all cursor-pointer flex items-center gap-1.5 text-white">
                  <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0" />
                  <span>Smartphone Addiction Scale (SAS-SV)</span>
                </li>
                <li className="hover:underline transition-all cursor-pointer flex items-center gap-1.5 text-white">
                  <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0" />
                  <span>Young's Internet Addiction Test (IAT-20)</span>
                </li>
                <li className="hover:underline transition-all cursor-pointer flex items-center gap-1.5 text-white">
                  <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0" />
                  <span>Social Media Compulsion (BSMAS)</span>
                </li>
                <li className="hover:underline transition-all cursor-pointer flex items-center gap-1.5 text-white">
                  <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0" />
                  <span>Internet Gaming Disorder (IGDS9-SF)</span>
                </li>
                <li className="hover:underline transition-all cursor-pointer flex items-center gap-1.5 text-white">
                  <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0" />
                  <span>Co-Occurring Mood Triage (PHQ-9 / GAD-7)</span>
                </li>
                <li className="hover:underline transition-all cursor-pointer flex items-center gap-1.5 text-white">
                  <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0" />
                  <span>Screen-Induced Sleep Screener (PSQI)</span>
                </li>
              </ul>
            </div>

            {/* Column 3: Patient Care & Family Pacts */}
            <div className="space-y-4 text-white">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider border-b border-white/20 pb-2 font-['Raleway']">
                Patient & Family Care
              </h4>
              <ul className="space-y-2.5 text-xs text-white">
                <li className="hover:underline transition-all cursor-pointer flex items-center gap-1.5 text-white">
                  <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0" />
                  <span>Adult Recovery & Urge Surfing</span>
                </li>
                <li className="hover:underline transition-all cursor-pointer flex items-center gap-1.5 text-white">
                  <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0" />
                  <span>Parent-Child Screen Pacts</span>
                </li>
                <li className="hover:underline transition-all cursor-pointer flex items-center gap-1.5 text-white">
                  <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0" />
                  <span>Clinician EMR & Intake Briefs</span>
                </li>
                <li className="hover:underline transition-all cursor-pointer flex items-center gap-1.5 text-white">
                  <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0" />
                  <span>Offline Forest NGO Tree Pledges</span>
                </li>
                <li className="hover:underline transition-all cursor-pointer flex items-center gap-1.5 text-white">
                  <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0" />
                  <span>Care Fund (Section 80G Tax Exemption)</span>
                </li>
                <li className="hover:underline transition-all cursor-pointer flex items-center gap-1.5 text-white">
                  <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0" />
                  <span>Emergency Crisis Safety Escalation</span>
                </li>
              </ul>
            </div>

            {/* Column 4: Contact & Clinical Hours */}
            <div className="space-y-4 text-white">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider border-b border-white/20 pb-2 font-['Raleway']">
                Clinical Helpdesk
              </h4>
              
              <div className="space-y-3 text-xs text-white">
                <div className="flex items-start gap-2.5 text-white">
                  <PhoneCall className="w-4 h-4 text-white shrink-0 mt-0.5" />
                  <div className="text-white">
                    <div className="text-white font-semibold">24/7 National Crisis Line</div>
                    <div className="text-white font-bold">14416 (Tele-MANAS) / 988 (USA)</div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 text-white">
                  <Mail className="w-4 h-4 text-white shrink-0 mt-0.5" />
                  <div className="text-white">
                    <div className="text-white font-semibold">Clinical Support Email</div>
                    <div className="text-white font-medium">care@phonedetox.org</div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 text-white">
                  <Clock className="w-4 h-4 text-white shrink-0 mt-0.5" />
                  <div className="text-white">
                    <div className="text-white font-semibold">Tele-Clinic Working Hours</div>
                    <div className="text-white font-medium">Mon - Sat: 8:00 AM - 9:00 PM IST</div>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-white/10 border border-white/20 text-[11px] text-white">
                  <div className="font-bold text-white flex items-center gap-1 mb-1">
                    <TreePine className="w-3.5 h-3.5 text-white" /> Environmental Recovery
                  </div>
                  <span className="text-white">Every 30-day streak plants a real tree via our verified forestry trust.</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* 3. BOTTOM COPYRIGHT STRIP (#222E35) */}
      <div className="bg-[#1C252B] py-5 text-xs text-white border-t border-slate-700/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-white">
          <div className="text-white font-medium">
            &copy; {new Date().getFullYear()} PhoneDeAddict Digital Wellness Platform. All rights reserved.
          </div>
          <div className="flex flex-wrap items-center gap-6 text-[11px] text-white">
            <a href="#privacy" className="text-white hover:underline transition-all">Privacy Policy</a>
            <a href="#terms" className="text-white hover:underline transition-all">Terms of Clinical Service</a>
            <a href="#dpdp" className="text-white hover:underline transition-all">DPDP 2023 Minor Protection</a>
            <a href="#hipaa" className="text-white hover:underline transition-all">HIPAA Security Safeguards</a>
          </div>
        </div>
      </div>

    </footer>
  );
};
