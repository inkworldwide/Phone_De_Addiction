import React, { useState, useEffect } from 'react';
import { X, User, KeyRound, Eye, EyeOff, CheckCircle2, AlertCircle, Save } from 'lucide-react';
import { api, saveSession } from '../api/client';
import { UserSession } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  session: UserSession | null;
  onSessionUpdated: (next: UserSession) => void;
}

export const AccountSettingsModal: React.FC<Props> = ({
  isOpen,
  onClose,
  session,
  onSessionUpdated
}) => {
  const [tab, setTab] = useState<'profile' | 'password'>('profile');

  // Profile / Login Username state
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);

  // Password Change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !session) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setEmail(session.email || '');
    setDisplayName(session.displayName || '');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');

    api
      .getCurrentUser()
      .then((me) => {
        if (!me) return;
        setEmail(me.email || session.email || '');
        setDisplayName(me.displayName || session.displayName || '');
        setFirstName(me.firstName || '');
        setLastName(me.lastName || '');
        setPhoneNumber(me.phoneNumber || '');
      })
      .catch(() => {
        // Fallback to session values already loaded
      });
  }, [isOpen, session?.userId]);

  if (!isOpen || !session) return null;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (profileSaving) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setProfileSaving(true);
    try {
      const updated = await api.updateMyProfile({
        email: email.trim(),
        displayName: displayName.trim(),
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phoneNumber: phoneNumber.trim()
      });
      const nextSession: UserSession = {
        ...session,
        token: updated.token || session.token,
        email: updated.email || email.trim(),
        displayName: updated.displayName || displayName.trim(),
        cohort: updated.cohort || session.cohort,
        roles: updated.roles || session.roles
      };
      saveSession(nextSession);
      onSessionUpdated(nextSession);
      setSuccessMsg('Login username and profile details updated.');
    } catch (err: any) {
      setErrorMsg(err.message || 'Unable to update profile details.');
    } finally {
      setProfileSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordSaving) return;
    setErrorMsg(null);
    setSuccessMsg(null);

    if (newPassword.trim().length < 6) {
      setErrorMsg('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('New password and confirm password do not match.');
      return;
    }

    setPasswordSaving(true);
    try {
      await api.changeMyPassword(currentPassword, newPassword.trim());
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setSuccessMsg('Password changed successfully! Use your new password next time you sign in.');
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to change password.');
    } finally {
      setPasswordSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden my-6">
        {/* Header */}
        <div className="bg-[#09234B] text-white px-6 py-4 flex items-center justify-between border-b-4 border-[#1672B9]">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-[#E5B54A] block">
              Login Credentials &amp; Security
            </span>
            <h3 className="text-lg font-extrabold font-['Raleway']">
              Account, Username &amp; Password
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sub-Tabs */}
        <div className="px-6 pt-4 pb-3 border-b border-slate-200 bg-slate-50 flex items-center gap-2 text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setTab('profile');
              setErrorMsg(null);
              setSuccessMsg(null);
            }}
            className={`px-4 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer transition ${
              tab === 'profile'
                ? 'bg-[#1672B9] text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Login Username &amp; Profile</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('password');
              setErrorMsg(null);
              setSuccessMsg(null);
            }}
            className={`px-4 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer transition ${
              tab === 'password'
                ? 'bg-[#09234B] text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Change Password</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 text-xs">
          {/* Active Login Identity Banner */}
          <div className="rounded-2xl bg-[#EAF3FC]/70 border border-[#1672B9]/25 p-3.5 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Active Login Username
              </span>
              <span className="px-2 py-0.5 rounded bg-white border border-slate-200 font-bold text-[10px] text-[#09234B]">
                {session.roles.join(', ') || session.cohort}
              </span>
            </div>
            <div className="font-mono font-bold text-sm text-[#09234B]">
              {session.email}
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-rose-700 font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-emerald-800 font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {tab === 'profile' ? (
            <form onSubmit={handleSaveProfile} className="space-y-3.5">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Login Username (Email Address)
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 font-mono text-slate-900"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Display Name</label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 font-bold text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">First Name</label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Last Name</label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Phone Number</label>
                <input
                  type="text"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={profileSaving}
                  className="px-5 py-2.5 rounded-xl bg-[#1672B9] hover:bg-[#125ea0] text-white font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{profileSaving ? 'Updating...' : 'Update Username & Profile'}</span>
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleChangePassword} className="space-y-3.5">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    type={showCurrentPw ? 'text' : 'password'}
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    className="w-full p-2.5 pr-10 rounded-xl border border-slate-300 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPw(!showCurrentPw)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                    title={showCurrentPw ? 'Hide password' : 'Show password'}
                  >
                    {showCurrentPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  New Password (min 6 chars)
                </label>
                <div className="relative">
                  <input
                    type={showNewPw ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="w-full p-2.5 pr-10 rounded-xl border border-slate-300 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPw(!showNewPw)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                    title={showNewPw ? 'Hide password' : 'Show password'}
                  >
                    {showNewPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Confirm New Password
                </label>
                <input
                  type={showNewPw ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full p-2.5 rounded-xl border border-slate-300 font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={passwordSaving}
                  className="px-5 py-2.5 rounded-xl bg-[#09234B] hover:bg-[#123972] text-white font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <KeyRound className="w-3.5 h-3.5 text-[#E5B54A]" />
                  <span>{passwordSaving ? 'Changing...' : 'Change Password'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
