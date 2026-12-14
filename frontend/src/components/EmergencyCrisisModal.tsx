import React from 'react';
import { AlertTriangle, PhoneCall, ShieldAlert, Heart, X } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  helplines?: string[];
}

export const EmergencyCrisisModal: React.FC<Props> = ({ isOpen, onClose, helplines }) => {
  if (!isOpen) return null;

  const defaultLines = [
    'Tele-MANAS (Govt of India 24/7 National Mental Health Helpline): 14416 or 1800-891-4416',
    'Vandrevala Foundation for Mental Health (24/7 Helpline): 9999 666 555',
    'iCall Psychosocial Helpline: 9152987821',
    'National Suicide & Crisis Lifeline (USA/Canada): 988',
    'Emergency Services: 112 (India) / 911 (USA) / 999 (UK)'
  ];

  const linesToDisplay = helplines && helplines.length > 0 ? helplines : defaultLines;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl border-4 border-rose-500">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          title="Acknowledge and Close"
        >
          <X className="h-6 w-6" />
        </button>

        <div className="flex items-center gap-3 border-b border-rose-100 pb-4 text-rose-600">
          <div className="rounded-full bg-rose-100 p-3">
            <ShieldAlert className="h-8 w-8 text-rose-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              Immediate Support & Safety Resources
            </h2>
            <p className="text-xs font-semibold uppercase tracking-wider text-rose-600">
              Clinical Safety Protocol Triggered
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-4">
          <div className="rounded-xl bg-rose-50 p-4 border border-rose-200 text-sm leading-relaxed text-rose-950">
            <p className="font-semibold text-rose-900 flex items-center gap-1.5 mb-1">
              <Heart className="h-4 w-4 fill-rose-600 text-rose-600" /> You Are Not Alone. We Care Deeply About Your Wellbeing.
            </p>
            Your responses indicate intense emotional distress or thoughts of self-harm. Please know that help is available right now, completely free, confidential, and 24 hours a day.
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-2">
              <PhoneCall className="h-4 w-4 text-[#1672B9]" /> 24/7 Verified Crisis Helplines:
            </h3>
            <ul className="space-y-2 text-sm">
              {linesToDisplay.map((line, idx) => (
                <li
                  key={idx}
                  className="rounded-lg bg-slate-50 border border-slate-200 p-3 font-medium text-slate-800 flex items-start gap-2"
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EAF3FC] text-xs font-bold text-[#1672B9]">
                    {idx + 1}
                  </span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg bg-amber-50 p-3 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
            <p>
              <strong>Important Clinical Disclaimer:</strong> This platform is a behavioral de-addiction portal, not an acute emergency medical dispatch system. If you are in immediate danger, please reach out to emergency services or proceed to the nearest hospital immediately.
            </p>
          </div>

          <div className="flex gap-3 pt-2">
            <a
              href="tel:14416"
              className="flex-1 rounded-xl bg-rose-600 px-4 py-3 text-center text-sm font-bold text-white shadow-lg shadow-rose-200 hover:bg-rose-700 transition"
            >
              📞 Dial Tele-MANAS (14416)
            </a>
            <button
              onClick={onClose}
              className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              I Understand & Acknowledge
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
