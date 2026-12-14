import React, { useState, useEffect } from 'react';
import { Timer, Zap, AlertCircle, Award, CheckCircle2, X } from 'lucide-react';
import { api } from '../api/client';
import confetti from 'canvas-confetti';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const FocusTimerModal: React.FC<Props> = ({ isOpen, onClose, onSuccess }) => {
  if (!isOpen) return null;

  const [plannedDuration, setPlannedDuration] = useState(25); // minutes
  const [secondsRemaining, setSecondsRemaining] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [distractionAttempts, setDistractionAttempts] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setSecondsRemaining(plannedDuration * 60);
    setIsActive(false);
    setDistractionAttempts(0);
  }, [plannedDuration]);

  useEffect(() => {
    if (!isActive || secondsRemaining <= 0) return;

    const interval = setInterval(() => {
      setSecondsRemaining(prev => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isActive, secondsRemaining]);

  const handleFinish = async (succeeded: boolean) => {
    setIsSubmitting(true);
    try {
      const completedMins = Math.round((plannedDuration * 60 - secondsRemaining) / 60);
      await api.recordFocusSession({
        plannedMinutes: plannedDuration,
        completedMinutes: succeeded ? plannedDuration : completedMins,
        succeeded,
        distractionAttempts,
        tag: 'DeepWork'
      });

      if (succeeded) {
        confetti({ particleCount: 70, spread: 50 });
      }

      if (onSuccess) onSuccess();
      onClose();
    } catch (err: any) {
      alert(err.message || 'Error recording focus session');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const progressPercent = ((plannedDuration * 60 - secondsRemaining) / (plannedDuration * 60)) * 100;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3 border-b border-slate-100 pb-3 text-amber-600">
          <div className="rounded-xl bg-amber-50 p-2.5">
            <Timer className="h-6 w-6 text-amber-600 animate-spin-slow" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Deep Work Focus Sprint</h2>
            <p className="text-xs text-slate-500">Train your continuous attention stamina</p>
          </div>
        </div>

        {/* Preset Durations */}
        <div className="mt-4 flex gap-2">
          {[15, 25, 45, 60].map(mins => (
            <button
              key={mins}
              disabled={isActive}
              onClick={() => setPlannedDuration(mins)}
              className={`flex-1 rounded-xl py-2 text-xs font-bold transition ${
                plannedDuration === mins
                  ? 'bg-amber-500 text-white shadow-md shadow-amber-200'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 disabled:opacity-50'
              }`}
            >
              {mins}m
            </button>
          ))}
        </div>

        {/* Big Circular Clock */}
        <div className="my-6 flex flex-col items-center">
          <div className="relative flex h-48 w-48 items-center justify-center rounded-full bg-slate-900 text-white shadow-xl">
            <div className="text-center">
              <span className="block text-4xl font-black font-mono tracking-wider">
                {formatTime(secondsRemaining)}
              </span>
              <span className="text-xs font-medium text-amber-400">
                {isActive ? 'FOCUS IN PROGRESS' : 'READY TO SPRINT'}
              </span>
            </div>
            {/* Simple progress ring */}
            <div
              className="absolute inset-0 rounded-full border-4 border-amber-400/30 border-t-amber-400"
              style={{ transform: `rotate(${progressPercent * 3.6}deg)` }}
            />
          </div>
        </div>

        {/* Distraction Counter */}
        <div className="rounded-xl bg-slate-50 p-3 border border-slate-200 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-slate-700">
            <AlertCircle className="h-4 w-4 text-rose-500" />
            <span>Felt urge to check phone:</span>
          </div>
          <button
            onClick={() => setDistractionAttempts(d => d + 1)}
            className="rounded-lg bg-rose-100 px-3 py-1 font-bold text-rose-700 hover:bg-rose-200"
          >
            +1 Urge ({distractionAttempts})
          </button>
        </div>

        <div className="mt-5 flex gap-3">
          <button
            onClick={() => setIsActive(!isActive)}
            className={`flex-1 rounded-xl py-3 text-sm font-bold text-white shadow-md transition ${
              isActive ? 'bg-slate-700 hover:bg-slate-800' : 'bg-[#1672B9] hover:bg-[#125ea0]'
            }`}
          >
            {isActive ? 'Pause Sprint' : 'Start Focus Sprint'}
          </button>
          <button
            onClick={() => handleFinish(secondsRemaining <= 10)}
            disabled={isSubmitting}
            className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Complete & Log
          </button>
        </div>
      </div>
    </div>
  );
};
