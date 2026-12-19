import React, { useState, useEffect } from 'react';
import { X, Brain, CheckCircle2, Sparkles, Clock } from 'lucide-react';
import { PrescribedTherapyItem } from '../types';
import { api } from '../api/client';
import { recordPrescribedTherapyCompletion } from '../api/clinicalWorkflowStore';

interface TherapySessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  therapy: PrescribedTherapyItem | null;
  fallbackContent?: {
    description?: string;
    contentMarkdown?: string;
    exercisesJson?: string;
  };
  onCompleted?: () => void;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const TherapySessionModal: React.FC<TherapySessionModalProps> = ({
  isOpen,
  onClose,
  therapy,
  fallbackContent,
  onCompleted
}) => {
  const [reflectionText, setReflectionText] = useState('');
  const [moodBefore, setMoodBefore] = useState(7);
  const [moodAfter, setMoodAfter] = useState(3);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (therapy && isOpen) {
      setReflectionText(therapy.reflectionText || '');
      setMoodBefore(typeof therapy.patientMoodBefore === 'number' ? therapy.patientMoodBefore : 7);
      setMoodAfter(typeof therapy.patientMoodAfter === 'number' ? therapy.patientMoodAfter : 3);
    }
  }, [therapy?.id, isOpen]);

  if (!isOpen || !therapy) return null;

  const contentMarkdown =
    therapy.contentMarkdown ||
    fallbackContent?.contentMarkdown ||
    therapy.description ||
    fallbackContent?.description ||
    'Follow your doctor-prescribed behavioral exercise mindfully, observing digital urges without impulsive phone checking.';

  const exercisesJson = therapy.exercisesJson || fallbackContent?.exercisesJson || '[]';
  let parsedExercise: { title?: string; prompt?: string } = {};
  try {
    const arr = JSON.parse(exercisesJson);
    if (Array.isArray(arr) && arr.length > 0) {
      parsedExercise = arr[0];
    }
  } catch {
    // ignore malformed json
  }

  const isCompleted = therapy.status === 'Completed';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reflectionText.trim() || submitting) return;
    setSubmitting(true);
    try {
      recordPrescribedTherapyCompletion({
        consultationId: therapy.consultationId,
        therapyItemId: therapy.id,
        reflectionText,
        patientMoodBefore: moodBefore,
        patientMoodAfter: moodAfter
      });

      if (therapy.therapyId && UUID_REGEX.test(therapy.therapyId)) {
        await api
          .submitCbtProgress(therapy.therapyId, {
            consultationId: therapy.consultationId,
            reflection: reflectionText.trim(),
            moodBefore,
            moodAfter
          })
          .catch(() => {});
      }

      onCompleted?.();
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#09234B] to-[#1672B9] text-white p-6 flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
              <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[#E5B54A] border border-white/20 font-mono">
                {therapy.moduleCode}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-cyan-100 font-mono">
                {therapy.consultationId}
              </span>
              {isCompleted && (
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/25 text-emerald-200 border border-emerald-300/30 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Completed
                </span>
              )}
            </div>
            <h3 className="text-lg sm:text-xl font-extrabold text-white font-['Raleway',sans-serif]">
              {therapy.title}
            </h3>
            <p className="text-xs text-white/85">
              Prescribed by <strong>{therapy.prescribedByDoctorName}</strong> ({therapy.prescribedByDoctorSpecialty})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer shrink-0"
            aria-label="Close therapy session"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-7 space-y-5 text-xs">
          {therapy.clinicalNotes && (
            <div className="rounded-2xl bg-indigo-50 border border-indigo-200 p-3.5 text-indigo-950 flex items-start gap-2.5">
              <Brain className="w-4 h-4 text-indigo-700 shrink-0 mt-0.5" />
              <div>
                <strong className="block text-[11px] uppercase tracking-wider text-indigo-800">
                  Doctor&apos;s Clinical Guidance
                </strong>
                <p className="mt-0.5 text-xs">{therapy.clinicalNotes}</p>
              </div>
            </div>
          )}

          {/* Workbook Guide */}
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#1672B9]">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Clinical Workbook Guidance
              </span>
              <span className="text-slate-400 font-normal flex items-center gap-1">
                <Clock className="w-3 h-3" /> ~10 mins guided practice
              </span>
            </div>
            <div className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
              {contentMarkdown.replace(/^###\s*/gm, '')}
            </div>
          </div>

          {/* Mood / Urge Rating Before vs After */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#EAF3FC]/60 border border-[#1672B9]/20 rounded-2xl p-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="font-bold text-slate-800">Urge / Distress Before Exercise</label>
                <span className="font-mono font-black text-rose-700">{moodBefore}/10</span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={moodBefore}
                onChange={(e) => setMoodBefore(Number(e.target.value))}
                className="w-full accent-[#1672B9] cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="font-bold text-slate-800">Urge / Distress After Exercise</label>
                <span className="font-mono font-black text-emerald-700">{moodAfter}/10</span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={moodAfter}
                onChange={(e) => setMoodAfter(Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
            </div>
          </div>

          {/* Guided Exercise Reflection */}
          <div className="space-y-2">
            <label className="font-bold text-slate-900 block">
              {parsedExercise.title ? `${parsedExercise.title}: ` : 'Your Therapy Reflection & Action Plan:'}
              {parsedExercise.prompt && (
                <span className="block font-medium text-slate-600 mt-0.5">{parsedExercise.prompt}</span>
              )}
            </label>
            <textarea
              rows={4}
              required
              value={reflectionText}
              onChange={(e) => setReflectionText(e.target.value)}
              placeholder="Write what you noticed during this therapy exercise and your action plan..."
              className="w-full rounded-2xl border border-slate-300 p-3.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1672B9]/30"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={!reflectionText.trim() || submitting}
              className="px-5 py-2.5 rounded-xl bg-[#1672B9] hover:bg-[#125ea0] text-white font-bold shadow-md cursor-pointer disabled:opacity-50"
            >
              {submitting
                ? 'Saving Progress...'
                : isCompleted
                ? 'Update Therapy Reflection'
                : 'Complete Therapy & Submit to Doctor'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
