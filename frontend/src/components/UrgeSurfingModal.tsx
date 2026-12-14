import React, { useState, useEffect } from 'react';
import { Waves, Wind, Eye, Award, CheckCircle2, X } from 'lucide-react';
import { api } from '../api/client';
import confetti from 'canvas-confetti';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const UrgeSurfingModal: React.FC<Props> = ({ isOpen, onClose, onSuccess }) => {
  if (!isOpen) return null;

  const [activeTab, setActiveTab] = useState<'breathe' | 'ground'>('breathe');
  const [secondsRemaining, setSecondsRemaining] = useState(120);
  const [isRunning, setIsRunning] = useState(true);
  const [breathPhase, setBreathPhase] = useState<'Inhale' | 'Hold' | 'Exhale' | 'Rest'>('Inhale');
  const [phaseSeconds, setPhaseSeconds] = useState(4);

  const [preIntensity, setPreIntensity] = useState(8);
  const [postIntensity, setPostIntensity] = useState(3);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 120s timer
  useEffect(() => {
    if (!isRunning || secondsRemaining <= 0) {
      if (secondsRemaining <= 0 && !isCompleted) {
        setIsCompleted(true);
      }
      return;
    }

    const timer = setInterval(() => {
      setSecondsRemaining(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning, secondsRemaining, isCompleted]);

  // 4x4 Box Breathing cycle
  useEffect(() => {
    if (!isRunning || secondsRemaining <= 0) return;

    const phaseTimer = setInterval(() => {
      setPhaseSeconds(prev => {
        if (prev <= 1) {
          setBreathPhase(curr => {
            if (curr === 'Inhale') return 'Hold';
            if (curr === 'Hold') return 'Exhale';
            if (curr === 'Exhale') return 'Rest';
            return 'Inhale';
          });
          return 4;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(phaseTimer);
  }, [isRunning, secondsRemaining]);

  const handleFinish = async () => {
    setIsSubmitting(true);
    try {
      await api.logUrgeSurfing({
        preIntensity,
        postIntensity,
        technique: activeTab === 'breathe' ? 'BoxBreathing_4x4' : 'SensoryGrounding_54321',
        durationSeconds: 120 - secondsRemaining,
        triggerContext: 'ScreenUrgeCompulsion',
        note: 'Completed 2-minute mindfulness urge surfing session.'
      });

      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 }
      });

      if (onSuccess) onSuccess();
      onClose();
    } catch (err: any) {
      alert(err.message || 'Error recording session');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-200">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3 border-b border-slate-100 pb-3 text-indigo-600">
          <div className="rounded-xl bg-indigo-50 p-2.5">
            <Waves className="h-6 w-6 text-indigo-600 animate-pulse" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">2-Minute SOS Urge Surfer</h2>
            <p className="text-xs text-slate-500">Ride the dopamine wave until it crests and dissolves</p>
          </div>
        </div>

        {/* Mode Selector */}
        <div className="mt-4 flex rounded-xl bg-slate-100 p-1 text-sm font-semibold text-slate-600">
          <button
            onClick={() => setActiveTab('breathe')}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 transition ${
              activeTab === 'breathe' ? 'bg-white text-indigo-600 shadow-sm' : 'hover:text-slate-900'
            }`}
          >
            <Wind className="h-4 w-4" /> 4×4 Box Breathing
          </button>
          <button
            onClick={() => setActiveTab('ground')}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 transition ${
              activeTab === 'ground' ? 'bg-white text-indigo-600 shadow-sm' : 'hover:text-slate-900'
            }`}
          >
            <Eye className="h-4 w-4" /> 5-4-3-2-1 Sensory Grounding
          </button>
        </div>

        {/* Timer Bar */}
        <div className="mt-4 text-center">
          <div className="text-3xl font-extrabold tracking-tight text-slate-800">
            {formatTime(secondsRemaining)}
          </div>
          <p className="text-xs text-slate-400">Total Duration: 2 Minutes</p>
        </div>

        {/* Tab 1: Box Breathing Visualizer */}
        {activeTab === 'breathe' && (
          <div className="my-6 flex flex-col items-center justify-center">
            <div
              className={`flex h-44 w-44 items-center justify-center rounded-full border-8 transition-all duration-1000 ${
                breathPhase === 'Inhale'
                  ? 'scale-110 border-indigo-500 bg-indigo-50 text-indigo-700'
                  : breathPhase === 'Hold'
                  ? 'scale-110 border-amber-400 bg-amber-50 text-amber-700'
                  : breathPhase === 'Exhale'
                  ? 'scale-90 border-teal-500 bg-teal-50 text-teal-700'
                  : 'scale-90 border-slate-300 bg-slate-50 text-slate-600'
              }`}
            >
              <div className="text-center">
                <span className="block text-xl font-black uppercase tracking-wider">{breathPhase}</span>
                <span className="text-2xl font-bold">{phaseSeconds}s</span>
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-500">
              Inhale 4s &bull; Hold 4s &bull; Exhale 4s &bull; Rest 4s
            </p>
          </div>
        )}

        {/* Tab 2: 5-4-3-2-1 Grounding */}
        {activeTab === 'ground' && (
          <div className="my-4 space-y-2 rounded-xl bg-slate-50 p-4 border border-slate-200 text-xs text-slate-700">
            <div className="font-semibold text-slate-900 mb-1">5-4-3-2-1 Sensory Focus:</div>
            <p className="flex items-center gap-2">
              <span className="font-bold text-indigo-600">5</span> Look around for 5 things you can SEE.
            </p>
            <p className="flex items-center gap-2">
              <span className="font-bold text-indigo-600">4</span> Notice 4 physical textures you can FEEL.
            </p>
            <p className="flex items-center gap-2">
              <span className="font-bold text-indigo-600">3</span> Listen closely for 3 distinct sounds you HEAR.
            </p>
            <p className="flex items-center gap-2">
              <span className="font-bold text-indigo-600">2</span> Identify 2 scents you can SMELL.
            </p>
            <p className="flex items-center gap-2">
              <span className="font-bold text-indigo-600">1</span> Acknowledge 1 positive intention for TASTE/BREATH.
            </p>
          </div>
        )}

        {/* Urge Rating Sliders */}
        <div className="space-y-3 rounded-xl bg-indigo-50/50 p-4 border border-indigo-100">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
            <span>Urge Intensity When Starting:</span>
            <span className="rounded bg-rose-100 px-2 py-0.5 font-bold text-rose-700">{preIntensity}/10</span>
          </div>
          <input
            type="range"
            min="1"
            max="10"
            value={preIntensity}
            onChange={e => setPreIntensity(Number(e.target.value))}
            className="w-full accent-rose-600"
          />

          <div className="flex items-center justify-between text-xs font-semibold text-slate-700 pt-1">
            <span>Urge Intensity Right Now:</span>
            <span className="rounded bg-emerald-100 px-2 py-0.5 font-bold text-emerald-700">{postIntensity}/10</span>
          </div>
          <input
            type="range"
            min="1"
            max="10"
            value={postIntensity}
            onChange={e => setPostIntensity(Number(e.target.value))}
            className="w-full accent-emerald-600"
          />
        </div>

        <div className="mt-5 flex gap-3">
          <button
            onClick={() => setIsRunning(!isRunning)}
            className="rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            {isRunning ? 'Pause' : 'Resume'}
          </button>
          <button
            onClick={handleFinish}
            disabled={isSubmitting}
            className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-indigo-200 hover:bg-indigo-700 disabled:opacity-50 transition"
          >
            <Award className="h-4 w-4" /> Save Urge Log & Claim +10 Coins
          </button>
        </div>
      </div>
    </div>
  );
};
