import React, { useState } from 'react';
import { 
  PhoneCall, 
  Mail, 
  Clock, 
  ShieldCheck, 
  User, 
  LogOut, 
  Calendar,
  Sparkles,
  ChevronDown,
  ChevronRight,
  Zap,
  Home,
  Menu,
  X,
  Stethoscope,
  HeartHandshake,
  Receipt,
  FileCheck2,
  Users,
  UserCheck
} from 'lucide-react';
import { UserSession } from '../types';
import { getStoredPlatformVisibility } from '../api/client';

interface Props {
  activeView: string;
  setActiveView: (view: string) => void;
  session: UserSession | null;
  onLogout: () => void;
  onOpenCrisisModal: () => void;
  onQuickSwitchRole: (role: string) => void;
}

export const Header: React.FC<Props> = ({
  activeView,
  setActiveView,
  session,
  onLogout,
  onOpenCrisisModal,
  onQuickSwitchRole
}) => {
  const visibility = getStoredPlatformVisibility();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);

  const isAdmin = session?.roles?.some(r => r === 'SuperAdmin' || r === 'SuperAdministrator');
  const isClinician = session?.roles?.some(r => r === 'Psychologist' || r === 'Psychiatrist' || r === 'BehavioralCoach') || session?.cohort === 'Clinician';

  const paymentsLabel = isAdmin 
    ? 'Payments & Ledger' 
    : isClinician 
    ? 'My Consultations' 
    : 'My Bills & Visits';

  // Base and dynamic navigation items
  const navItems = [
    { id: 'landing', label: 'HOME', icon: Home, show: true },
    { id: 'patient-reg', label: 'PATIENT REGISTER', show: visibility.showPatientRegistration },
    { id: 'assessments', label: 'SCREENERS (9)', show: visibility.showScreeners },
    { id: 'adult-hub', label: 'ADULT CBT', show: visibility.showAdultCbt },
    { id: 'parent-portal', label: 'FAMILY PACTS', show: visibility.showFamilyPacts },
    { id: 'find-doctors', label: 'FIND DOCTORS', show: visibility.showDoctorsDirectory },
    ...(isClinician ? [{ id: 'clinician-portal', label: 'CLINICIAN EMR', show: true }] : []),
    { id: 'payments-dashboard', label: paymentsLabel.toUpperCase(), show: !!session && visibility.showPaymentsDashboard },
    { id: 'forest-gamification', label: 'OFFLINE FOREST', show: visibility.showOfflineForest },
    { id: 'billing-ngo', label: 'CARE FUND (80G)', show: visibility.showCareFund },
    ...(isAdmin ? [{ id: 'admin-portal', label: 'ADMIN GOVERNANCE', show: true }] : [])
  ].filter(item => item.show);

  const handleNavClick = (viewId: string) => {
    setActiveView(viewId);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white shadow-md">
      
      {/* =========================================================
          SECTION A: TOP INFORMATION BAR (Deep Navy #09234B)
          ========================================================= */}
      <div className="bg-[#09234B] text-white text-[11px] sm:text-xs py-1.5 px-3 sm:px-6 lg:px-8 border-b border-white/10">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          
          {/* Left: Hours, Compliance, 24/7 Crisis Hotline */}
          <div className="flex items-center gap-2 sm:gap-4 lg:gap-5 overflow-x-auto scrollbar-none whitespace-nowrap">
            
            {/* Working Hours */}
            <span className="flex items-center gap-1.5 text-white">
              <Clock className="w-3.5 h-3.5 text-[#E5B54A] shrink-0" />
              <span>
                <strong className="text-[#E5B54A] font-bold">Hours:</strong> Mon – Sat: 8:00 AM – 8:00 PM IST
              </span>
            </span>

            <span className="text-white/20 select-none hidden lg:inline">|</span>

            {/* Compliance */}
            <span className="hidden lg:flex items-center gap-1.5 text-white">
              <ShieldCheck className="w-3.5 h-3.5 text-[#00A878] shrink-0" />
              <span>HIPAA &amp; India DPDP Act 2023 Compliant</span>
            </span>

            <span className="text-white/20 select-none hidden sm:inline">|</span>

            {/* 24/7 Crisis Hotline */}
            <button
              onClick={onOpenCrisisModal}
              className="flex items-center gap-1.5 text-white font-medium hover:text-[#E5B54A] transition cursor-pointer group shrink-0"
              title="Click to view 24/7 Crisis Helplines"
            >
              <PhoneCall className="w-3.5 h-3.5 text-[#EF4444] animate-pulse shrink-0" />
              <span>
                24/7 Crisis Hotline: <strong className="text-[#E5B54A] font-black group-hover:underline">14416 (Tele-MANAS) / 988</strong>
              </span>
            </button>
          </div>

          {/* Right: Social Media Icons & Demo Role Impersonation Switcher */}
          <div className="flex items-center gap-3 shrink-0">
            
            {/* Follow Us & Social Media Icons */}
            <div className="hidden lg:flex items-center gap-2 text-white/80">
              <span className="text-[11px] font-semibold text-white/80">Follow Us:</span>
              <div className="flex items-center gap-1.5">
                
                {/* YouTube */}
                <a 
                  href="https://youtube.com" 
                  target="_blank" 
                  rel="noreferrer"
                  className="w-5 h-5 rounded-full bg-white/10 hover:bg-[#FF0000] text-white flex items-center justify-center transition"
                  title="Follow us on YouTube"
                >
                  <svg className="w-2.5 h-2.5 fill-current" viewBox="0 0 24 24">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                  </svg>
                </a>

                {/* LinkedIn */}
                <a 
                  href="https://linkedin.com" 
                  target="_blank" 
                  rel="noreferrer"
                  className="w-5 h-5 rounded-full bg-white/10 hover:bg-[#0A66C2] text-white flex items-center justify-center transition"
                  title="Follow us on LinkedIn"
                >
                  <svg className="w-2.5 h-2.5 fill-current" viewBox="0 0 24 24">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76a1.64 1.64 0 1 0 0-3.28 1.64 1.64 0 0 0 0 3.28m1.39 9.74v-8.37H5.07v8.37z"/>
                  </svg>
                </a>

                {/* X (Twitter) */}
                <a 
                  href="https://x.com" 
                  target="_blank" 
                  rel="noreferrer"
                  className="w-5 h-5 rounded-full bg-white/10 hover:bg-black text-white flex items-center justify-center transition"
                  title="Follow us on X"
                >
                  <svg className="w-2.5 h-2.5 fill-current" viewBox="0 0 24 24">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                  </svg>
                </a>

              </div>
            </div>

            <span className="text-white/20 select-none hidden lg:inline">|</span>

            {/* Clinical Role Sandbox Switcher */}
            <div className="relative group">
              <button 
                onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-[11px] font-bold border border-white/20 transition cursor-pointer"
              >
                <UserCheck className="w-3.5 h-3.5 text-[#00A878]" />
                <span className="hidden sm:inline">Role Sandbox</span>
                <span className="sm:hidden">Roles</span>
                <ChevronDown className="w-3 h-3 text-white/70" />
              </button>

              <div className="absolute right-0 mt-1.5 w-60 bg-white rounded-2xl shadow-2xl border border-slate-200 py-2 hidden group-hover:block z-50 animate-in fade-in">
                <div className="px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 mb-1">
                  Clinical Persona Sandbox
                </div>
                {[
                  { label: 'Adult Patient', email: 'adult@example.com' },
                  { label: 'Parent / Guardian', email: 'parent@example.com' },
                  { label: 'Child (Aarav, 14)', email: 'aarav@example.com' },
                  { label: 'Psychologist (Dr. Sharma)', email: 'dr.sharma@phonedetox.org' },
                  { label: 'Psychiatrist (Dr. Kapoor)', email: 'dr.kapoor@phonedetox.org' },
                  { label: 'Super Administrator', email: 'admin@phonedetox.org' },
                ].map((r) => (
                  <button
                    key={r.label}
                    onClick={() => {
                      onQuickSwitchRole(r.label);
                      setRoleDropdownOpen(false);
                    }}
                    className="w-full text-left px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-[#EAF3FC] hover:text-[#1672B9] transition cursor-pointer flex items-center justify-between"
                  >
                    <span>{r.label}</span>
                    <span className="text-[10px] text-slate-400">&rarr;</span>
                  </button>
                ))}
              </div>
            </div>

          </div>

        </div>
      </div>

      {/* =========================================================
          SECTION B: MAIN BRANDING & CONTACT SECTION (White bg-white)
          ========================================================= */}
      <div className="bg-white py-3 sm:py-4 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          
          {/* LEFT: PhoneDeAddict Logo */}
          <div 
            onClick={() => handleNavClick('landing')}
            className="flex items-center cursor-pointer group py-0.5 shrink-0"
          >
            <img 
              src="/images/logo.png" 
              alt="PhoneDeAddict - Digital Behavioral Health Clinic" 
              className="h-10 sm:h-14 lg:h-15 w-auto object-contain transition-transform duration-200 group-hover:scale-[1.02]"
            />
          </div>

          {/* CENTER: Two Elegant Pill Contact Cards */}
          <div className="hidden xl:flex items-center gap-4">
            
            {/* Card 1: Email Consultation */}
            <a 
              href="mailto:care@phonedetox.org"
              className="flex items-center gap-3 px-4 py-1.5 rounded-full border border-slate-200 bg-white hover:border-[#1672B9]/40 hover:bg-[#EAF3FC]/30 transition shadow-2xs group cursor-pointer"
            >
              <div className="w-9 h-9 rounded-full bg-[#EAF3FC] text-[#1672B9] flex items-center justify-center border border-[#1672B9]/15 group-hover:scale-105 transition">
                <Mail className="w-4 h-4 text-[#1672B9]" />
              </div>
              <div className="text-left leading-tight">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  EMAIL CONSULTATION
                </span>
                <span className="text-xs font-bold text-slate-800">
                  care@phonedetox.org
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#1672B9] transition ml-1" />
            </a>

            {/* Card 2: 24/7 Helpline */}
            <button 
              onClick={onOpenCrisisModal}
              className="flex items-center gap-3 px-4 py-1.5 rounded-full border border-slate-200 bg-white hover:border-[#1672B9]/40 hover:bg-[#EAF3FC]/30 transition shadow-2xs group cursor-pointer"
            >
              <div className="w-9 h-9 rounded-full bg-[#EAF3FC] text-[#1672B9] flex items-center justify-center border border-[#1672B9]/15 group-hover:scale-105 transition">
                <PhoneCall className="w-4 h-4 text-[#1672B9]" />
              </div>
              <div className="text-left leading-tight">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  24/7 HELPLINE
                </span>
                <span className="text-xs font-bold text-[#1672B9]">
                  (011) 14416 / 988
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#1672B9] transition ml-1" />
            </button>

          </div>

          {/* RIGHT: Book Consultation CTA & Sign In / Onboard */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* BOOK CONSULTATION Primary Blue Pill Button (Desktop & Tablet) */}
            <button
              onClick={() => handleNavClick('find-doctors')}
              className="hidden sm:flex px-4 sm:px-5 lg:px-6 py-2 sm:py-2.5 rounded-full bg-[#1672B9] hover:bg-[#125ea0] text-white font-bold text-[11px] sm:text-xs uppercase tracking-wider items-center gap-1.5 sm:gap-2 shadow-md shadow-blue-500/20 hover:shadow-lg hover:shadow-blue-500/30 transition-all cursor-pointer group shrink-0 whitespace-nowrap"
            >
              <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white shrink-0" />
              <span>BOOK CONSULTATION</span>
              <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white transition-transform group-hover:translate-x-0.5 shrink-0" />
            </button>

            {/* Mobile Compact Book Button */}
            <button
              onClick={() => handleNavClick('find-doctors')}
              className="sm:hidden px-3 py-1.5 rounded-full bg-[#1672B9] hover:bg-[#125ea0] text-white font-bold text-[10px] uppercase tracking-wider flex items-center gap-1 shadow-sm shrink-0 whitespace-nowrap"
            >
              <Calendar className="w-3 h-3 text-white" />
              <span>BOOK</span>
            </button>

            {/* Subtle Divider */}
            <div className="h-7 w-px bg-slate-200 hidden sm:block" />

            {/* SIGN IN / ONBOARD (or Authenticated User Bar) */}
            {session ? (
              <div className="flex items-center gap-2">
                <div className="hidden md:flex items-center gap-2 pl-1">
                  <div className="w-7 h-7 rounded-full bg-[#EAF3FC] text-[#1672B9] flex items-center justify-center font-bold text-xs border border-[#1672B9]/20">
                    <User className="w-3.5 h-3.5 text-[#1672B9]" />
                  </div>
                  <span className="text-xs font-bold text-slate-800">
                    {session.displayName.split(' ')[0]}
                  </span>
                </div>
                <button
                  onClick={onLogout}
                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-full transition cursor-pointer"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => handleNavClick('auth')}
                className="hidden sm:flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-[#1672B9] transition cursor-pointer group"
              >
                <div className="w-7 h-7 rounded-full bg-[#EAF3FC] text-[#1672B9] flex items-center justify-center border border-[#1672B9]/20 group-hover:bg-[#1672B9] group-hover:text-white transition">
                  <User className="w-3.5 h-3.5" />
                </div>
                <span>Sign In / Onboard</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#1672B9] transition" />
              </button>
            )}

            {/* Mobile Hamburger Toggle Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6 text-slate-900" /> : <Menu className="w-6 h-6 text-slate-900" />}
            </button>

          </div>

        </div>
      </div>

      {/* =========================================================
          SECTION C: PRIMARY NAVIGATION BAR (Deep Navy #09234B)
          ========================================================= */}
      <nav className="bg-[#09234B] text-white border-t border-white/10 px-3 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          
          {/* Horizontal Desktop Navigation Items with Vertical Separators */}
          <div className="hidden lg:flex items-center overflow-x-auto scrollbar-none py-1 flex-1 min-w-0">
            {navItems.map((nav, index) => {
              const isActive = activeView === nav.id;
              const isHome = nav.id === 'landing';
              const isAdminNav = nav.id === 'admin-portal';

              return (
                <React.Fragment key={nav.id}>
                  {index > 0 && (
                    <span className="text-white/20 text-xs select-none px-1 font-light">|</span>
                  )}
                  
                  <button
                    onClick={() => handleNavClick(nav.id)}
                    className={`px-2 xl:px-2.5 py-2 text-[10.5px] xl:text-[11.5px] font-bold tracking-wider uppercase transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-[#1672B9] text-white rounded-xl shadow-xs'
                        : isAdminNav
                        ? 'text-amber-300 hover:text-white hover:bg-white/10 rounded-lg'
                        : 'text-white hover:text-white hover:bg-white/10 rounded-lg'
                    }`}
                  >
                    {isHome && <Home className="w-3.5 h-3.5 text-white shrink-0" />}
                    <span>{nav.label}</span>
                  </button>
                </React.Fragment>
              );
            })}
          </div>

          {/* Mobile bar compact label */}
          <div className="lg:hidden py-2 text-xs font-bold text-white flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#00A878] animate-ping" />
            <span className="uppercase tracking-wider">
              {navItems.find(n => n.id === activeView)?.label || 'NAVIGATION'}
            </span>
          </div>

          {/* RIGHT SIDE CTA: FREE SAS-SV TEST Bright Green Pill Button (#00A878) */}
          {visibility.showFreeSasPill && (
            <div className="py-1 shrink-0">
              <button
                onClick={() => handleNavClick('assessments')}
                className="bg-[#00A878] hover:bg-[#009268] text-white rounded-full px-3.5 sm:px-4 py-1.5 font-bold text-[11px] sm:text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-md shadow-emerald-500/20 hover:shadow-emerald-500/30 transition-all cursor-pointer group shrink-0"
              >
                <Zap className="w-3.5 h-3.5 text-white fill-current group-hover:scale-110 transition" />
                <span>FREE SAS-SV TEST</span>
                <ChevronRight className="w-3.5 h-3.5 text-white transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          )}

        </div>
      </nav>

      {/* =========================================================
          SECTION D: MOBILE RESPONSIVE DRAWER / COLLAPSIBLE MENU
          ========================================================= */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-x-0 top-[110px] bottom-0 bg-slate-900/60 backdrop-blur-xs z-50 animate-in fade-in">
          <div className="bg-white w-full max-h-[85vh] overflow-y-auto shadow-2xl border-b-4 border-[#1672B9] p-5 space-y-5">
            
            {/* Quick Action Buttons */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => handleNavClick('find-doctors')}
                className="p-3 rounded-2xl bg-[#1672B9] text-white font-bold text-xs uppercase flex items-center justify-center gap-2 shadow-sm"
              >
                <Calendar className="w-4 h-4" />
                <span>Book Doctor</span>
              </button>

              <button
                onClick={() => handleNavClick('assessments')}
                className="p-3 rounded-2xl bg-[#00A878] text-white font-bold text-xs uppercase flex items-center justify-center gap-2 shadow-sm"
              >
                <Zap className="w-4 h-4 fill-current" />
                <span>Free Test</span>
              </button>
            </div>

            {/* Mobile Navigation Links */}
            <div className="space-y-1 border-t border-slate-100 pt-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block px-2 mb-2">
                Clinical Modules
              </span>
              {navItems.map((nav) => {
                const isActive = activeView === nav.id;
                return (
                  <button
                    key={nav.id}
                    onClick={() => handleNavClick(nav.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-between cursor-pointer ${
                      isActive
                        ? 'bg-[#1672B9] text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span>{nav.label}</span>
                    <ChevronRight className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  </button>
                );
              })}
            </div>

            {/* Mobile Contact Cards */}
            <div className="border-t border-slate-100 pt-3 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block px-2">
                Patient Helplines
              </span>
              
              <a 
                href="mailto:care@phonedetox.org"
                className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 font-semibold"
              >
                <Mail className="w-4 h-4 text-[#1672B9]" />
                <span>care@phonedetox.org</span>
              </a>

              <button 
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenCrisisModal();
                }}
                className="w-full flex items-center gap-3 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-bold"
              >
                <PhoneCall className="w-4 h-4 text-rose-600" />
                <span>24/7 Crisis Hotline: 14416 / 988</span>
              </button>
            </div>

            {/* User Account / Sign In */}
            <div className="border-t border-slate-100 pt-3">
              {session ? (
                <div className="flex items-center justify-between p-3 rounded-2xl bg-[#EAF3FC] text-slate-800">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-[#1672B9]" />
                    <span className="text-xs font-bold">{session.displayName}</span>
                  </div>
                  <button
                    onClick={() => {
                      onLogout();
                      setMobileMenuOpen(false);
                    }}
                    className="text-xs text-rose-600 font-bold hover:underline cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => handleNavClick('auth')}
                  className="w-full py-3 rounded-2xl bg-slate-900 text-white font-bold text-xs uppercase flex items-center justify-center gap-2"
                >
                  <User className="w-4 h-4 text-white" />
                  <span>Sign In or Register</span>
                </button>
              )}
            </div>

          </div>
        </div>
      )}

    </header>
  );
};
