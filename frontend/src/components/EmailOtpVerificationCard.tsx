import React, { useState } from 'react';
import { Mail, ShieldCheck, CheckCircle2, Clock, RefreshCw, AlertCircle, KeyRound } from 'lucide-react';
import { api, saveSession } from '../api/client';
import { UserSession } from '../types';

export interface RegistrationOtpState {
  email: string;
  displayName?: string;
  fromEmail?: string;
  sentViaSmtp?: boolean;
  smtpError?: string | null;
  devOtpPreview?: string | null;
  requiresAdminApproval?: boolean;
  pendingAdminApproval?: boolean;
}

interface Props {
  state: RegistrationOtpState;
  onVerifiedSession: (session: UserSession) => void;
  onBackToLogin?: () => void;
}

export const EmailOtpVerificationCard: React.FC<Props> = ({
  state,
  onVerifiedSession,
  onBackToLogin
}) => {
  const [otpCode, setOtpCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [devPreview, setDevPreview] = useState<string | null>(state.devOtpPreview || null);
  const [sentViaSmtp, setSentViaSmtp] = useState<boolean>(Boolean(state.sentViaSmtp));
  const [fromEmail, setFromEmail] = useState<string>(state.fromEmail || 'care@phonedetox.org');
  const [awaitingApproval, setAwaitingApproval] = useState<boolean>(Boolean(state.pendingAdminApproval));

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode.trim() || loading) return;
    setLoading(true);
    setError(null);
    setInfoMessage(null);
    try {
      const res = await api.verifyRegistrationOtp(state.email, otpCode.trim());
      if (res.pendingAdminApproval) {
        setAwaitingApproval(true);
        return;
      }
      if (res.token) {
        const session: UserSession = {
          token: res.token,
          userId: res.userId,
          email: res.email,
          displayName: res.displayName,
          cohort: res.cohort,
          roles: res.roles || []
        };
        saveSession(session);
        onVerifiedSession(session);
      }
    } catch (err: any) {
      setError(err?.message || 'OTP verification failed. Please check the 6-digit code.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resending) return;
    setResending(true);
    setError(null);
    setInfoMessage(null);
    try {
      const res = await api.resendRegistrationOtp(state.email);
      setSentViaSmtp(Boolean(res.sentViaSmtp));
      if (res.fromEmail) setFromEmail(res.fromEmail);
      setDevPreview(res.devOtpPreview || null);
      setInfoMessage(
        res.sentViaSmtp
          ? `A fresh 6-digit OTP was sent to ${state.email} from ${res.fromEmail || fromEmail}.`
          : 'A fresh 6-digit verification OTP has been generated.'
      );
    } catch (err: any) {
      setError(err?.message || 'Unable to resend OTP.');
    } finally {
      setResending(false);
    }
  };

  if (awaitingApproval) {
    return (
      <div className="bg-white rounded-3xl border border-[#1672B9]/30 p-7 sm:p-9 shadow-md text-center space-y-5 animate-in fade-in">
        <div className="w-16 h-16 rounded-2xl bg-[#EAF3FC] text-[#1672B9] border border-[#1672B9]/25 flex items-center justify-center mx-auto">
          <Clock className="w-8 h-8" />
        </div>
        <div className="space-y-2 max-w-md mx-auto">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold uppercase tracking-wider">
            <CheckCircle2 className="w-3.5 h-3.5" /> Email Verified Successfully
          </span>
          <h3 className="text-xl font-black text-slate-900 font-['Raleway',sans-serif]">
            Awaiting Clinic Administrator Approval
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Your email (<strong className="font-mono text-slate-800">{state.email}</strong>) is verified. Your account has been queued in the Admin Portal for final clinical approval before activation.
          </p>
          <p className="text-[11px] text-slate-500">
            Once approved by the clinic administrator, you can sign in immediately with your email and password.
          </p>
        </div>

        {onBackToLogin && (
          <button
            type="button"
            onClick={onBackToLogin}
            className="px-6 py-2.5 rounded-xl bg-[#09234B] hover:bg-[#123972] text-white font-bold text-xs cursor-pointer transition shadow-sm"
          >
            Back to Sign In
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl border border-[#1672B9]/30 p-6 sm:p-8 shadow-md space-y-5 animate-in fade-in">
      <div className="flex items-start gap-3 border-b border-slate-100 pb-4">
        <div className="w-11 h-11 rounded-2xl bg-[#EAF3FC] text-[#1672B9] flex items-center justify-center shrink-0">
          <Mail className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#1672B9]">
            Step 2 of Onboarding &bull; Email OTP Verification
          </span>
          <h3 className="text-lg font-extrabold text-slate-900 font-['Raleway',sans-serif]">
            Verify Your Email Address
          </h3>
          <p className="text-xs text-slate-600">
            {sentViaSmtp ? (
              <>
                We sent a 6-digit OTP to <strong className="text-slate-900">{state.email}</strong> from{' '}
                <strong className="font-mono text-[#1672B9]">{fromEmail}</strong>.
              </>
            ) : (
              <>
                Enter the 6-digit OTP generated for <strong className="text-slate-900">{state.email}</strong>{' '}
                <span className="text-slate-500">(Sender: {fromEmail})</span>.
              </>
            )}
          </p>
        </div>
      </div>

      {!sentViaSmtp && devPreview && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-950 space-y-1">
          <div className="font-bold flex items-center justify-between">
            <span>Sandbox OTP Preview (Configure Admin SMTP for live emails):</span>
            <span className="font-mono text-base font-black tracking-widest bg-white px-2.5 py-0.5 rounded-lg border border-amber-300 text-[#09234B]">
              {devPreview}
            </span>
          </div>
          {state.smtpError && (
            <p className="text-[11px] text-amber-800">{state.smtpError}</p>
          )}
        </div>
      )}

      {state.smtpError && sentViaSmtp === false && !devPreview && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>SMTP Delivery Notice: {state.smtpError}</span>
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 flex items-center gap-2 font-semibold">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {infoMessage && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800 flex items-center gap-2 font-semibold">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{infoMessage}</span>
        </div>
      )}

      <form onSubmit={handleVerify} className="space-y-4 text-xs">
        <div>
          <label className="font-bold text-slate-700 block mb-1.5">
            Enter 6-Digit Email OTP Code
          </label>
          <div className="relative">
            <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              required
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="6-digit OTP"
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 font-mono text-lg font-black tracking-[0.4em] text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1672B9]/30"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={handleResend}
            disabled={resending}
            className="text-xs font-bold text-[#1672B9] hover:underline flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${resending ? 'animate-spin' : ''}`} />
            <span>{resending ? 'Resending OTP...' : 'Resend OTP'}</span>
          </button>

          <button
            type="submit"
            disabled={loading || otpCode.length < 6}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#1672B9] hover:bg-[#125ea0] text-white font-bold shadow-md cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{loading ? 'Verifying...' : 'Verify Email & Continue'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
