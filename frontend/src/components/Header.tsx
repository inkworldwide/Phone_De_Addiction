import React, { useState, useEffect } from 'react';
import { 
  PhoneCall, 
  Mail, 
  Clock, 
  ShieldCheck, 
  User, 
  LogOut, 
  Calendar,
  Sparkles,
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
  KeyRound
} from 'lucide-react';
import { UserSession, HeaderContentSettings } from '../types';
import {
  api,
  getStoredPlatformVisibility,
  getStoredHeaderContent,
  normalizeHeaderContent,
  saveHeaderContent,
  subscribeHeaderContent
} from '../api/client';

interface Props {
  activeView: string;
  setActiveView: (view: string) => void;
  session: UserSession | null;
  onLogout: () => void;
  onOpenCrisisModal: () => void;
  onOpenAccountSettings?: () => void;
}

export const Header: React.FC<Props> = ({
  activeView,
  setActiveView,
  session,
  onLogout,
  onOpenCrisisModal,
  onOpenAccountSettings
}) => {
  const visibility = getStoredPlatformVisibility();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [headerContent, setHeaderContent] = useState<HeaderContentSettings>(() =>
    getStoredHeaderContent()
  );

  useEffect(() => {
    const syncFromStore = () => setHeaderContent(getStoredHeaderContent());
    const unsubscribe = subscribeHeaderContent(syncFromStore);

    api
      .getCmsContent()
      .then((cms) => {
        if (cms && (cms.headerConfig || cms.HeaderConfig)) {
          const normalized = normalizeHeaderContent(cms);
          saveHeaderContent(normalized);
          setHeaderContent(normalized);
        }
      })
      .catch(() => {
        // fallback cleanly to stored/default header settings
      });

    return unsubscribe;
  }, []);

  const isAdmin = session?.roles?.some(r => r === 'SuperAdmin' || r === 'SuperAdministrator');
  const isClinician = session?.roles?.some(r => r === 'Psychologist' || r === 'Psychiatrist' || r === 'BehavioralCoach') || session?.cohort === 'Clinician';
  const isPatient = !!session && !isAdmin && !isClinician;

  const paymentsLabel = isAdmin 
    ? 'Payments & Ledger' 
    : isClinician 
    ? 'My Consultations' 
    : 'My Bills & Visits';

  const screenersLabel = isPatient ? 'MY SCREENINGS' : 'SCREENERS (9)';

  // Base and dynamic navigation items
  const navItems = [
    { id: 'landing', label: 'HOME', icon: Home, show: true },
    ...(isAdmin ? [{ id: 'admin-portal', label: 'ADMIN PORTAL', icon: ShieldCheck, show: true }] : []),
    ...(isClinician ? [{ id: 'clinician-portal', label: 'CLINICIAN EMR', icon: Stethoscope, show: true }] : []),
    { id: 'patient-reg', label: 'PATIENT REGISTER', show: visibility.showPatientRegistration },
    { id: 'assessments', label: screenersLabel, show: visibility.showScreeners },
    { id: 'adult-hub', label: 'ADULT CBT', show: visibility.showAdultCbt },
    { id: 'parent-portal', label: 'FAMILY PACTS', show: visibility.showFamilyPacts },
    { id: 'find-doctors', label: 'FIND DOCTORS', show: visibility.showDoctorsDirectory },
    { id: 'payments-dashboard', label: paymentsLabel.toUpperCase(), show: !!session && visibility.showPaymentsDashboard },
    { id: 'forest-gamification', label: 'OFFLINE FOREST', show: visibility.showOfflineForest },
    { id: 'billing-ngo', label: 'CARE FUND (80G)', show: visibility.showCareFund }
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
                <strong className="text-[#E5B54A] font-bold">{headerContent.hoursLabel}</strong>{' '}
                {headerContent.hoursText}
              </span>
            </span>

            <span className="text-white/20 select-none hidden lg:inline">|</span>

            {/* Compliance */}
            <span className="hidden lg:flex items-center gap-1.5 text-white">
              <ShieldCheck className="w-3.5 h-3.5 text-[#00A878] shrink-0" />
              <span>{headerContent.complianceText}</span>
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
                {headerContent.crisisLabel}{' '}
                <strong className="text-[#E5B54A] font-black group-hover:underline">
                  {headerContent.crisisHotline}
                </strong>
              </span>
            </button>
          </div>

          {/* Right: Social Media Icons */}
          <div className="flex items-center gap-3 shrink-0">
            
            {/* Follow Us & Social Media Icons */}
            <div className="hidden lg:flex items-center gap-2 text-white/80">
              <span className="text-[11px] font-semibold text-white/80">{headerContent.followUsLabel}</span>
              <div className="flex items-center gap-1.5">
                
                {/* YouTube */}
                {headerContent.youtubeUrl && (
                  <a 
                    href={headerContent.youtubeUrl} 
                    target="_blank" 
                    rel="noreferrer"
                    className="w-5 h-5 rounded-full bg-white/10 hover:bg-[#FF0000] text-white flex items-center justify-center transition"
                    title="Follow us on YouTube"
                  >
                    <svg className="w-2.5 h-2.5 fill-current" viewBox="0 0 24 24">
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                    </svg>
                  </a>
                )}

                {/* LinkedIn */}
                {headerContent.linkedinUrl && (
                  <a 
                    href={headerContent.linkedinUrl} 
                    target="_blank" 
                    rel="noreferrer"
                    className="w-5 h-5 rounded-full bg-white/10 hover:bg-[#0A66C2] text-white flex items-center justify-center transition"
                    title="Follow us on LinkedIn"
                  >
                    <svg className="w-2.5 h-2.5 fill-current" viewBox="0 0 24 24">
                      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76a1.64 1.64 0 1 0 0-3.28 1.64 1.64 0 0 0 0 3.28m1.39 9.74v-8.37H5.07v8.37z"/>
                    </svg>
                  </a>
                )}

                {/* X (Twitter) */}
                {headerContent.xUrl && (
                  <a 
                    href={headerContent.xUrl} 
                    target="_blank" 
                    rel="noreferrer"
                    className="w-5 h-5 rounded-full bg-white/10 hover:bg-black text-white flex items-center justify-center transition"
                    title="Follow us on X"
                  >
                    <svg className="w-2.5 h-2.5 fill-current" viewBox="0 0 24 24">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                    </svg>
                  </a>
                )}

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
              src={headerContent.logoUrl || '/images/logo.png'} 
              alt={headerContent.logoAlt || 'PhoneDeAddict - Digital Behavioral Health Clinic'}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = '/images/logo.png';
              }}
              className="h-10 sm:h-14 lg:h-15 w-auto object-contain transition-transform duration-200 group-hover:scale-[1.02]"
            />
          </div>

          {/* CENTER: Two Elegant Pill Contact Cards */}
          <div className="hidden xl:flex items-center gap-4">
            
            {/* Card 1: Email Consultation */}
            <a 
              href={`mailto:${headerContent.emailAddress}`}
              className="flex items-center gap-3 px-4 py-1.5 rounded-full border border-slate-200 bg-white hover:border-[#1672B9]/40 hover:bg-[#EAF3FC]/30 transition shadow-2xs group cursor-pointer"
            >
              <div className="w-9 h-9 rounded-full bg-[#EAF3FC] text-[#1672B9] flex items-center justify-center border border-[#1672B9]/15 group-hover:scale-105 transition">
                <Mail className="w-4 h-4 text-[#1672B9]" />
              </div>
              <div className="text-left leading-tight">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {headerContent.emailCardLabel}
                </span>
                <span className="text-xs font-bold text-slate-800">
                  {headerContent.emailAddress}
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
                  {headerContent.helplineCardLabel}
                </span>
                <span className="text-xs font-bold text-[#1672B9]">
                  {headerContent.helplineNumber}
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
                <button
                  type="button"
                  onClick={() =>
                    handleNavClick(
                      isAdmin ? 'admin-portal' : isClinician ? 'clinician-portal' : 'adult-hub'
                    )
                  }
                  className="hidden md:flex items-center gap-2 px-2.5 py-1 rounded-full hover:bg-[#EAF3FC]/70 border border-transparent hover:border-[#1672B9]/25 transition cursor-pointer"
                  title={
                    isAdmin
                      ? 'Return to Super Admin Governance Portal'
                      : isClinician
                      ? 'Return to Clinician EMR Portal'
                      : 'Go to Patient Dashboard'
                  }
                >
                  <div className="w-7 h-7 rounded-full bg-[#EAF3FC] text-[#1672B9] flex items-center justify-center font-bold text-xs border border-[#1672B9]/20">
                    {isAdmin ? (
                      <ShieldCheck className="w-3.5 h-3.5 text-[#1672B9]" />
                    ) : (
                      <User className="w-3.5 h-3.5 text-[#1672B9]" />
                    )}
                  </div>
                  <div className="text-left leading-tight">
                    <span className="text-xs font-bold text-slate-800 block">
                      {session.displayName.split(' ')[0]}
                    </span>
                    {isAdmin && (
                      <span className="text-[9px] font-bold uppercase tracking-wider text-[#1672B9] block">
                        Admin Portal
                      </span>
                    )}
                  </div>
                </button>
                {onOpenAccountSettings && (
                  <button
                    type="button"
                    onClick={onOpenAccountSettings}
                    className="p-1.5 text-slate-500 hover:text-[#1672B9] hover:bg-[#EAF3FC] rounded-full transition cursor-pointer"
                    title={`Account Username (${session.email}) & Password`}
                  >
                    <KeyRound className="w-4 h-4" />
                  </button>
                )}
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
      <nav className="bg-[#09234B] text-white border-t border-white/10 px-3 sm:px-5 lg:px-6">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-2">
          
          {/* Horizontal Desktop Navigation Items with Vertical Separators */}
          <div className="hidden lg:flex items-center flex-wrap xl:flex-nowrap overflow-x-auto scrollbar-none py-1 flex-1 min-w-0">
            {navItems.map((nav, index) => {
              const isActive = activeView === nav.id;
              const isHome = nav.id === 'landing';
              const isAdminNav = nav.id === 'admin-portal';
              const NavIcon = nav.icon;

              return (
                <React.Fragment key={nav.id}>
                  {index > 0 && (
                    <span className="text-white/20 text-xs select-none px-0.5 font-light">|</span>
                  )}
                  
                  <button
                    onClick={() => handleNavClick(nav.id)}
                    className={`px-1.5 xl:px-2 py-2 text-[10px] xl:text-[11px] font-bold tracking-wide uppercase transition-all whitespace-nowrap cursor-pointer flex items-center gap-1 ${
                      isActive
                        ? 'bg-[#1672B9] text-white rounded-xl shadow-xs'
                        : isAdminNav
                        ? 'text-[#E5B54A] hover:text-white hover:bg-white/10 rounded-lg'
                        : 'text-white hover:text-white hover:bg-white/10 rounded-lg'
                    }`}
                  >
                    {NavIcon && <NavIcon className={`w-3.5 h-3.5 shrink-0 ${isHome ? 'text-white' : isActive ? 'text-white' : 'text-[#E5B54A]'}`} />}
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
                href={`mailto:${headerContent.emailAddress}`}
                className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 font-semibold"
              >
                <Mail className="w-4 h-4 text-[#1672B9]" />
                <span>{headerContent.emailAddress}</span>
              </a>

              <button 
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenCrisisModal();
                }}
                className="w-full flex items-center gap-3 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-bold"
              >
                <PhoneCall className="w-4 h-4 text-rose-600" />
                <span>{headerContent.crisisLabel} {headerContent.crisisHotline}</span>
              </button>
            </div>

            {/* User Account / Sign In */}
            <div className="border-t border-slate-100 pt-3">
              {session ? (
                <div className="flex items-center justify-between p-3 rounded-2xl bg-[#EAF3FC] text-slate-800 gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <User className="w-4 h-4 text-[#1672B9] shrink-0" />
                    <div className="min-w-0">
                      <span className="text-xs font-bold block truncate">{session.displayName}</span>
                      <span className="text-[10px] font-mono text-slate-500 block truncate">{session.email}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {onOpenAccountSettings && (
                      <button
                        type="button"
                        onClick={() => {
                          onOpenAccountSettings();
                          setMobileMenuOpen(false);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-white text-[#1672B9] border border-[#1672B9]/25 text-[11px] font-bold cursor-pointer"
                      >
                        Password
                      </button>
                    )}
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
