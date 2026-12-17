import React, { useState, useEffect } from 'react';
import { Lock, Stethoscope } from 'lucide-react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { EmergencyCrisisModal } from './components/EmergencyCrisisModal';
import { UrgeSurfingModal } from './components/UrgeSurfingModal';
import { FocusTimerModal } from './components/FocusTimerModal';
import { WebRtcRoomModal } from './components/WebRtcRoomModal';
import { PaymentGatewayModal } from './components/PaymentGatewayModal';
import { MedicalInvoiceModal } from './components/MedicalInvoiceModal';
import { AccountSettingsModal } from './components/AccountSettingsModal';

import { PublicLandingView } from './views/PublicLandingView';
import { AssessmentEngineView } from './views/AssessmentEngineView';
import { AdultDashboardView } from './views/AdultDashboardView';
import { ParentDashboardView } from './views/ParentDashboardView';
import { ClinicianPortalView } from './views/ClinicianPortalView';
import { GamificationForestView } from './views/GamificationForestView';
import { BillingNgoView } from './views/BillingNgoView';
import { AdminPortalView } from './views/AdminPortalView';
import { AuthOnboardingView } from './views/AuthOnboardingView';
import { PatientRegistrationView } from './views/PatientRegistrationView';
import { PaymentAppointmentsDashboardView } from './views/PaymentAppointmentsDashboardView';
import { FindDoctorsView } from './views/FindDoctorsView';

import { UserSession, Appointment, MedicalInvoice } from './types';
import { getStoredSession, clearSession, saveSession, api } from './api/client';
import { createPaidConsultation } from './api/clinicalWorkflowStore';

export const App: React.FC = () => {
  const [activeView, setActiveView] = useState<string>('landing');
  const [session, setSession] = useState<UserSession | null>(getStoredSession());
  const [recentAssessment, setRecentAssessment] = useState<{
    title: string;
    score: number;
    maxScore: number;
    severity: string;
  } | null>(null);

  // Global Modals State
  const [crisisModalOpen, setCrisisModalOpen] = useState<boolean>(false);
  const [crisisHelplines, setCrisisHelplines] = useState<string[]>([]);
  const [urgeModalOpen, setUrgeModalOpen] = useState<boolean>(false);
  const [focusModalOpen, setFocusModalOpen] = useState<boolean>(false);
  const [webRtcAppt, setWebRtcAppt] = useState<Appointment | null>(null);
  const [accountModalOpen, setAccountModalOpen] = useState<boolean>(false);

  // Payment & Invoice Modals
  const [invoiceModalOpen, setInvoiceModalOpen] = useState<boolean>(false);
  const [activeInvoice, setActiveInvoice] = useState<MedicalInvoice | null>(null);
  const [lastConsultationId, setLastConsultationId] = useState<string | undefined>(undefined);
  const [paymentModalOpen, setPaymentModalOpen] = useState<boolean>(false);
  const [paymentDetails, setPaymentDetails] = useState<{
    doctorId?: string;
    doctorUserId?: string;
    doctorName?: string;
    doctorSpecialty?: string;
    doctorLicense?: string;
    patientName?: string;
    patientEmail?: string;
    patientPhone?: string;
    consultationFee?: number;
    selectedSlot?: string;
    appointmentDate?: string;
    appointmentSlotLabel?: string;
  }>({});

  // Deep-linking / Contextual routing parameters
  const [assessmentCode, setAssessmentCode] = useState<string | undefined>(undefined);
  const [authCohort, setAuthCohort] = useState<'Adult' | 'Parent' | 'Clinician'>('Adult');

  useEffect(() => {
    // If not logged in and navigating to private portals, guide user appropriately
    const current = getStoredSession();
    setSession(current);

    // Hash-based contextual navigation support (e.g. #payments, #patient-reg, #admin)
    const handleHash = () => {
      const hash = window.location.hash.replace('#', '').toLowerCase();
      if (hash === 'payments' || hash === 'payments-dashboard' || hash === 'ledger') {
        setActiveView('payments-dashboard');
      } else if (hash === 'patient-reg' || hash === 'register') {
        setActiveView('patient-reg');
      } else if (hash === 'find-doctors' || hash === 'doctors' || hash === 'book') {
        setActiveView('find-doctors');
      } else if (hash === 'admin' || hash === 'admin-portal') {
        setActiveView('admin-portal');
      } else if (hash === 'cbt' || hash === 'adult-hub') {
        setActiveView('adult-hub');
      }
    };
    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  const handleLogout = () => {
    clearSession();
    setSession(null);
    if (activeView === 'payments-dashboard') {
      // Stay on payments-dashboard so user clearly sees the Confidential Ledger Access lock screen
    } else {
      setActiveView('landing');
    }
  };

  const handleLoginSuccess = (newSession: UserSession) => {
    setSession(newSession);
    // Route to appropriate initial dashboard based on role/cohort
    if (newSession.roles.includes('Psychologist') || newSession.roles.includes('Psychiatrist')) {
      setActiveView('clinician-portal');
    } else if (newSession.roles.includes('ParentGuardian')) {
      setActiveView('parent-portal');
    } else if (newSession.roles.includes('SuperAdministrator') || newSession.roles.includes('SuperAdmin')) {
      setActiveView('admin-portal');
    } else {
      setActiveView('adult-hub');
    }
  };

  const handleQuickSwitchRole = async (roleName: string) => {
    // Map role to seed credentials
    const credentialsMap: Record<string, string> = {
      'Adult Patient': 'adult@example.com',
      'Parent / Guardian': 'parent@example.com',
      'Parent Guardian': 'parent@example.com',
      'Child (Aarav, 14)': 'aarav@example.com',
      'Child / Teen': 'aarav@example.com',
      'Child': 'aarav@example.com',
      'Psychologist (Dr. Sharma)': 'dr.sharma@phonedetox.org',
      'Psychologist': 'dr.sharma@phonedetox.org',
      'Psychiatrist (Dr. Kapoor)': 'dr.kapoor@phonedetox.org',
      'Psychiatrist': 'dr.kapoor@phonedetox.org',
      'Super Administrator': 'admin@phonedetox.org'
    };

    const email = credentialsMap[roleName] || credentialsMap[roleName.split(' (')[0]] || (roleName.includes('@') ? roleName : undefined);
    if (email) {
      try {
        const newSession = await api.login(email, 'Secret123!');
        saveSession(newSession);
        setSession(newSession);

        if (roleName.includes('Psychologist') || roleName.includes('Psychiatrist')) {
          setActiveView('clinician-portal');
        } else if (roleName.includes('Parent') || roleName.includes('Child')) {
          setActiveView('parent-portal');
        } else if (roleName.includes('Super Administrator')) {
          setActiveView('admin-portal');
        } else {
          setActiveView('adult-hub');
        }
      } catch (err) {
        console.error('Role impersonation failed:', err);
      }
    }
  };

  const handleOpenCrisisModal = (helplines?: string[]) => {
    if (helplines && helplines.length > 0) {
      setCrisisHelplines(helplines);
    }
    setCrisisModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBFCFC] font-['Poppins'] text-[#202A30] antialiased selection:bg-[#186AAB] selection:text-white">
      {/* Universal Responsive Header */}
      <Header
        activeView={activeView}
        setActiveView={setActiveView}
        session={session}
        onLogout={handleLogout}
        onOpenCrisisModal={() => handleOpenCrisisModal()}
        onOpenAccountSettings={() => setAccountModalOpen(true)}
      />

      {/* Main Dynamic Viewport */}
      <main className="flex-1 w-full">
        {activeView === 'patient-reg' && (
          <PatientRegistrationView
            onSuccess={(newSession) => setSession(newSession)}
            onProceedToBooking={() => {
              setActiveView('find-doctors');
            }}
            onStartScreening={() => {
              setAssessmentCode('SAS_SV');
              setActiveView('assessments');
            }}
            onSignInClick={() => setActiveView('auth')}
          />
        )}

        {activeView === 'payments-dashboard' && (
          session ? (
            <PaymentAppointmentsDashboardView
              session={session}
              onOpenInvoice={(inv) => {
                setActiveInvoice(inv);
                setInvoiceModalOpen(true);
              }}
              onBookNewAppointment={() => {
                setPaymentDetails({
                  doctorName: 'Dr. Ananya Sharma',
                  doctorSpecialty: 'Clinical Psychologist',
                  doctorLicense: 'RCI-ND-2024-884',
                  patientName: session?.displayName || 'Aditya Verma',
                  consultationFee: 1500
                });
                setPaymentModalOpen(true);
              }}
              onJoinVideoRoom={(apptId) => {
                setWebRtcAppt({
                  id: apptId,
                  practitionerName: 'Dr. Ananya Sharma',
                  practitionerSpecialty: 'Clinical Psychologist',
                  patientName: session?.displayName || 'Patient',
                  scheduledStartUtc: new Date().toISOString(),
                  scheduledEndUtc: new Date(Date.now() + 45 * 60000).toISOString(),
                  durationMinutes: 45,
                  status: 'InSession',
                  meetingUrl: 'https://meet.phonedetox.org/room/telehealth'
                });
              }}
            />
          ) : (
            <div className="py-12 text-center">
              <div className="max-w-md mx-auto bg-white p-8 rounded-3xl shadow-sm border border-slate-200 space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-[#f0f7fc] text-[#186AAB] border border-[#cde2f2] flex items-center justify-center mx-auto shadow-xs">
                  <Lock className="w-7 h-7" />
                </div>
                <h2 className="text-xl font-black text-slate-900 font-['Raleway',sans-serif]">
                  Confidential Ledger Access
                </h2>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Payment records, consultation schedules, and official medical tax invoices are confidential clinical health documents. Please sign in or register to access your personalized records.
                </p>
                <button
                  onClick={() => {
                    setAuthCohort('Adult');
                    setActiveView('auth');
                  }}
                  className="medi-btn medi-btn-primary w-full cursor-pointer font-bold shadow-md"
                >
                  Sign In to Access Ledger
                </button>
              </div>
            </div>
          )
        )}

        {activeView === 'landing' && (
          <PublicLandingView
            onStartAssessment={(code) => {
              setAssessmentCode(code);
              setActiveView('assessments');
            }}
            onExploreCbt={() => {
              if (!session) {
                setAuthCohort('Adult');
                setActiveView('auth');
              } else {
                setActiveView('adult-hub');
              }
            }}
            onExploreFamily={() => {
              if (!session) {
                setAuthCohort('Parent');
                setActiveView('auth');
              } else {
                setActiveView('parent-portal');
              }
            }}
            onFindTherapist={() => setActiveView('find-doctors')}
            onSponsorSession={() => setActiveView('billing-ngo')}
          />
        )}

        {activeView === 'assessments' && (
          <AssessmentEngineView
            session={session}
            initialCode={assessmentCode}
            onBookConsultation={(summary) => {
              if (summary) setRecentAssessment(summary);
              setActiveView('find-doctors');
            }}
            onOpenCrisisModal={(lines) => handleOpenCrisisModal(lines)}
            onNavigateToAuth={() => setActiveView('auth')}
            onNavigateToRegister={() => setActiveView('patient-reg')}
          />
        )}

        {activeView === 'find-doctors' && (
          <FindDoctorsView
            session={session}
            recentAssessment={recentAssessment}
            onBookConsultation={(details) => {
              const latestSession = session || getStoredSession();
              setPaymentDetails({
                doctorId: details.doctorId,
                doctorUserId: details.doctorUserId,
                doctorName: details.doctorName,
                doctorSpecialty: details.doctorSpecialty,
                doctorLicense: details.doctorLicense,
                patientName: latestSession?.displayName || 'Registered Patient',
                patientEmail: latestSession?.email || 'patient@phonedetox.org',
                consultationFee: details.consultationFee,
                selectedSlot: details.selectedSlot,
                appointmentDate: details.appointmentDate,
                appointmentSlotLabel: details.appointmentSlotLabel
              });
              setPaymentModalOpen(true);
            }}
            onAuthSuccess={(newSession) => {
              setSession(newSession);
            }}
            onNavigateToRegistration={() => setActiveView('patient-reg')}
          />
        )}

        {activeView === 'adult-hub' && (
          session ? (
            <AdultDashboardView
              session={session}
              onOpenUrgeModal={() => setUrgeModalOpen(true)}
              onOpenFocusModal={() => setFocusModalOpen(true)}
              onStartAssessment={(code) => {
                setAssessmentCode(code);
                setActiveView('assessments');
              }}
              onJoinVideoRoom={(appt) => setWebRtcAppt(appt)}
              onOpenForest={() => setActiveView('forest-gamification')}
            />
          ) : (
            <div className="py-12 text-center">
              <div className="max-w-md mx-auto bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
                <h2 className="text-xl font-bold text-slate-900 mb-2">Member Access Required</h2>
                <p className="text-sm text-slate-600 mb-6">
                  Sign in or create a confidential recovery account to view your personalized daily check-ins, CBT workbooks, and habit metrics.
                </p>
                <button
                  onClick={() => {
                    setAuthCohort('Adult');
                    setActiveView('auth');
                  }}
                  className="medi-btn medi-btn-primary w-full cursor-pointer"
                >
                  Sign In or Register
                </button>
              </div>
            </div>
          )
        )}

        {activeView === 'parent-portal' && (
          <ParentDashboardView />
        )}

        {activeView === 'clinician-portal' && (
          (session?.roles?.some(r => r === 'Psychologist' || r === 'Psychiatrist' || r === 'BehavioralCoach') || session?.cohort === 'Clinician') ? (
            <ClinicianPortalView
              session={session}
              onJoinVideoRoom={(appt) => setWebRtcAppt(appt)}
              onBrowseDoctors={() => setActiveView('find-doctors')}
              onBookAndPay={(practitioner) => {
                setPaymentDetails({
                  doctorName: practitioner.name,
                  doctorSpecialty: practitioner.specialty,
                  doctorLicense: practitioner.licenseNumber || 'RCI-ND-2024-884',
                  patientName: session?.displayName || 'Aditya Verma',
                  consultationFee: practitioner.consultationFee
                });
                setPaymentModalOpen(true);
              }}
            />
          ) : (
            <div className="py-12 text-center">
              <div className="max-w-md mx-auto bg-white p-8 rounded-3xl shadow-sm border border-slate-200 space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-[#EAF3FC] text-[#1672B9] border border-[#1672B9]/20 flex items-center justify-center mx-auto shadow-xs">
                  <Stethoscope className="w-7 h-7" />
                </div>
                <h2 className="text-xl font-black text-slate-900 font-['Raleway',sans-serif]">
                  Licensed Clinician Portal
                </h2>
                <p className="text-xs text-slate-600 leading-relaxed">
                  The Clinical EMR &amp; Consultation Suite is restricted to board-certified psychologists, psychiatrists, and medical directors. Patients looking to book consultations should browse the Doctor Directory.
                </p>
                <button
                  onClick={() => setActiveView('find-doctors')}
                  className="medi-btn medi-btn-primary w-full cursor-pointer font-bold shadow-md"
                >
                  Browse Available Doctors &amp; Book
                </button>
              </div>
            </div>
          )
        )}

        {activeView === 'forest-gamification' && (
          <GamificationForestView />
        )}

        {activeView === 'billing-ngo' && (
          <BillingNgoView />
        )}

        {activeView === 'admin-portal' && (
          (session?.roles?.includes('SuperAdmin') || session?.roles?.includes('SuperAdministrator')) ? (
            <AdminPortalView />
          ) : (
            <div className="py-12 text-center">
              <div className="max-w-md mx-auto bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
                <h2 className="text-xl font-bold text-slate-900 mb-2">Super Administrator Access Required</h2>
                <p className="text-sm text-slate-600 mb-6 leading-relaxed">
                  Platform command operations, clinical safety risk escalation queues, and HIPAA/DPDP audit logs are strictly restricted to authorized Super Administrators.
                </p>
                <button
                  onClick={() => {
                    setAuthCohort('Clinician');
                    setActiveView('auth');
                  }}
                  className="medi-btn medi-btn-primary w-full cursor-pointer"
                >
                  Super Admin Authentication
                </button>
              </div>
            </div>
          )
        )}

        {activeView === 'auth' && (
          <AuthOnboardingView
            initialCohort={authCohort}
            onSuccess={handleLoginSuccess}
            onCancel={() => setActiveView('landing')}
          />
        )}
      </main>

      {/* Universal Footer */}
      <Footer />

      {/* Global Interactive Modals */}
      <EmergencyCrisisModal
        isOpen={crisisModalOpen}
        onClose={() => setCrisisModalOpen(false)}
        helplines={crisisHelplines}
      />

      <UrgeSurfingModal
        isOpen={urgeModalOpen}
        onClose={() => setUrgeModalOpen(false)}
        onSuccess={() => {
          // Toast or refresh
        }}
      />

      <FocusTimerModal
        isOpen={focusModalOpen}
        onClose={() => setFocusModalOpen(false)}
        onSuccess={() => {
          // Toast or refresh
        }}
      />

      {webRtcAppt && (
        <WebRtcRoomModal
          isOpen={!!webRtcAppt}
          onClose={() => setWebRtcAppt(null)}
          practitionerName={webRtcAppt.practitionerName}
          patientName={session?.displayName || 'Patient'}
        />
      )}

      {/* Healthcare Multi-Method Payment Gateway (Cash / UPI / NetBanking / Card) */}
      <PaymentGatewayModal
        isOpen={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        doctorName={paymentDetails.doctorName}
        doctorSpecialty={paymentDetails.doctorSpecialty}
        doctorLicense={paymentDetails.doctorLicense}
        patientName={paymentDetails.patientName || session?.displayName || getStoredSession()?.displayName || 'Registered Patient'}
        patientEmail={paymentDetails.patientEmail || session?.email || getStoredSession()?.email || 'patient@phonedetox.org'}
        patientPhone={paymentDetails.patientPhone}
        consultationFee={paymentDetails.consultationFee || 1500}
        onPaymentSuccess={(invoice) => {
          const currentSession = session || getStoredSession();
          const createdConsultation = createPaidConsultation({
            session: currentSession,
            invoice,
            doctorId: paymentDetails.doctorId,
            doctorUserId: paymentDetails.doctorUserId,
            selectedSlot: paymentDetails.selectedSlot,
            appointmentDate: paymentDetails.appointmentDate,
            appointmentSlotLabel: paymentDetails.appointmentSlotLabel
          });
          setLastConsultationId(createdConsultation.consultationId);
          setPaymentModalOpen(false);
          setActiveInvoice(invoice);
          setInvoiceModalOpen(true);
        }}
      />

      {/* Official Medical Tax Invoice Modal */}
      <MedicalInvoiceModal
        isOpen={invoiceModalOpen}
        onClose={() => setInvoiceModalOpen(false)}
        invoice={activeInvoice}
        consultationId={lastConsultationId}
        onProceedToScreenings={() => setActiveView('assessments')}
      />

      <AccountSettingsModal
        isOpen={accountModalOpen}
        onClose={() => setAccountModalOpen(false)}
        session={session}
        onSessionUpdated={(next) => setSession(next)}
      />

      {/* Clinical Sandbox Evaluator Dock */}
      <aside aria-label="Clinical Evaluation Sandbox" className="fixed bottom-4 right-4 z-40 hidden md:block">
        <div className="bg-[#09234B]/95 text-white rounded-full shadow-2xl border border-white/20 backdrop-blur-md px-3.5 py-1.5 flex items-center gap-2.5 text-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
            Sandbox Role:
          </span>
          <select
            value={
              session?.email === 'parent@example.com'
                ? 'Parent / Guardian'
                : session?.email === 'aarav@example.com'
                ? 'Child (Aarav, 14)'
                : session?.email === 'dr.sharma@phonedetox.org'
                ? 'Psychologist (Dr. Sharma)'
                : session?.email === 'dr.kapoor@phonedetox.org'
                ? 'Psychiatrist (Dr. Kapoor)'
                : session?.email === 'admin@phonedetox.org'
                ? 'Super Administrator'
                : 'Adult Patient'
            }
            onChange={(e) => handleQuickSwitchRole(e.target.value)}
            className="bg-transparent text-white font-bold text-xs focus:outline-none cursor-pointer pr-1"
          >
            <option value="Adult Patient" className="bg-[#09234B] text-white">Adult Patient (Aditya Verma)</option>
            <option value="Parent / Guardian" className="bg-[#09234B] text-white">Parent / Guardian (Sunita Mehra)</option>
            <option value="Child (Aarav, 14)" className="bg-[#09234B] text-white">Child (Aarav, 14)</option>
            <option value="Psychologist (Dr. Sharma)" className="bg-[#09234B] text-white">Psychologist (Dr. Sharma)</option>
            <option value="Psychiatrist (Dr. Kapoor)" className="bg-[#09234B] text-white">Psychiatrist (Dr. Kapoor)</option>
            <option value="Super Administrator" className="bg-[#09234B] text-white">Super Administrator</option>
          </select>
        </div>
      </aside>
    </div>
  );
};

export default App;
