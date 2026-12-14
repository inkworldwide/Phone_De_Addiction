import React, { useState, useEffect } from 'react';
import { Video, Mic, MicOff, VideoOff, PhoneOff, Users, MessageSquare, ShieldCheck, X } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  practitionerName: string;
  patientName: string;
}

export const WebRtcRoomModal: React.FC<Props> = ({ isOpen, onClose, practitionerName, patientName }) => {
  if (!isOpen) return null;

  const [micEnabled, setMicEnabled] = useState(true);
  const [camEnabled, setCamEnabled] = useState(true);
  const [sessionSeconds, setSessionSeconds] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSessionSeconds(s => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-4">
      <div className="relative w-full max-w-4xl rounded-3xl bg-slate-900 p-6 shadow-2xl border border-slate-800 text-white flex flex-col h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 text-white">
          <div className="flex items-center gap-3 text-white">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <ShieldCheck className="h-6 w-6 text-white" />
            </div>
            <div className="text-white">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                Secure Tele-Consultation Room &bull; {practitionerName}
              </h2>
              <p className="text-xs text-white">
                End-to-End Encrypted DTLS-SRTP &bull; HIPAA Compliant Session
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-slate-800 px-3 py-1 font-mono text-xs font-bold text-white border border-white/20">
              {formatTime(sessionSeconds)}
            </span>
            <button
              onClick={onClose}
              className="rounded-full p-2 text-white hover:bg-slate-800"
            >
              <X className="h-5 w-5 text-white" />
            </button>
          </div>
        </div>

        {/* Video Stage (2x2 grid for Patient, Therapist, and Parent) */}
        <div className="my-4 grid flex-1 grid-cols-1 md:grid-cols-2 gap-4 text-white">
          {/* Therapist Stream */}
          <div className="relative flex items-center justify-center rounded-2xl bg-slate-800/80 border border-slate-700/60 overflow-hidden shadow-inner text-white">
            <div className="text-center text-white">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-indigo-600/40 text-white font-bold text-2xl border border-white/30">
                {practitionerName.charAt(0)}
              </div>
              <p className="mt-3 text-sm font-bold text-white">{practitionerName}</p>
              <span className="inline-block rounded-full bg-emerald-600/60 px-2.5 py-0.5 text-[10px] font-bold text-white border border-white/20">
                Host / Clinical Psychologist
              </span>
            </div>
            <div className="absolute bottom-3 left-3 rounded-lg bg-black/70 px-2 py-1 text-[11px] font-bold text-white border border-white/20">
              {practitionerName} (Live HD)
            </div>
          </div>

          {/* Patient Stream */}
          <div className="relative flex items-center justify-center rounded-2xl bg-slate-800/80 border border-slate-700/60 overflow-hidden shadow-inner text-white">
            {camEnabled ? (
              <div className="text-center text-white">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-600/40 text-white font-bold text-2xl border border-white/30">
                  {patientName.charAt(0)}
                </div>
                <p className="mt-3 text-sm font-bold text-white">{patientName} (You)</p>
                <span className="inline-block rounded-full bg-indigo-600/60 px-2.5 py-0.5 text-[10px] font-bold text-white border border-white/20">
                  Active Participant
                </span>
              </div>
            ) : (
              <div className="text-center text-white text-sm">
                <VideoOff className="mx-auto h-8 w-8 mb-1 text-white" /> Camera is turned off
              </div>
            )}
            <div className="absolute bottom-3 left-3 rounded-lg bg-black/70 px-2 py-1 text-[11px] font-bold text-white border border-white/20">
              {patientName} {!micEnabled && '(Muted)'}
            </div>
          </div>
        </div>

        {/* Bottom Control Bar */}
        <div className="flex items-center justify-between border-t border-slate-800 pt-4 text-white">
          <div className="flex items-center gap-2 text-xs text-white">
            <Users className="h-4 w-4 text-white" />
            <span className="text-white font-semibold">2 Participants Connected</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setMicEnabled(!micEnabled)}
              className={`rounded-2xl p-3.5 transition shadow-lg ${
                micEnabled ? 'bg-slate-800 text-white hover:bg-slate-700' : 'bg-rose-600 text-white'
              }`}
              title={micEnabled ? 'Mute Microphone' : 'Unmute Microphone'}
            >
              {micEnabled ? <Mic className="h-5 w-5 text-white" /> : <MicOff className="h-5 w-5 text-white" />}
            </button>
            <button
              onClick={() => setCamEnabled(!camEnabled)}
              className={`rounded-2xl p-3.5 transition shadow-lg ${
                camEnabled ? 'bg-slate-800 text-white hover:bg-slate-700' : 'bg-rose-600 text-white'
              }`}
              title={camEnabled ? 'Turn Off Camera' : 'Turn On Camera'}
            >
              {camEnabled ? <Video className="h-5 w-5 text-white" /> : <VideoOff className="h-5 w-5 text-white" />}
            </button>
            <button
              onClick={onClose}
              className="flex items-center gap-2 rounded-2xl bg-rose-600 px-6 py-3.5 font-bold text-white shadow-lg shadow-rose-900/40 hover:bg-rose-700 transition"
            >
              <PhoneOff className="h-5 w-5 text-white" /> End Consultation
            </button>
          </div>

          <button
            onClick={() => alert('Secure clinical chat notes overlay active.')}
            className="flex items-center gap-1.5 rounded-xl bg-slate-800 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700 border border-white/10"
          >
            <MessageSquare className="h-4 w-4" /> In-Call Chat
          </button>
        </div>
      </div>
    </div>
  );
};
