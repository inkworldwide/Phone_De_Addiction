import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '../api/client';
import { getBookedSlotsForDoctorDate, rescheduleConsultation } from '../api/clinicalWorkflowStore';
import { ComputedSlotItem } from '../types';

export interface RescheduleTarget {
  consultationId: string;
  appointmentId?: string;
  patientName: string;
  doctorName: string;
  currentSlot: string;
  practitionerId?: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  appointment: RescheduleTarget | null;
  rescheduledByLabel: string;
  onSuccess?: (details: { newDisplayTime: string; newDate: string; newSlotLabel: string }) => void;
}

const getTodayIso = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const formatDisplayDate = (dateIso: string) => {
  const [y, m, d] = dateIso.split('-').map(Number);
  if (!y || !m || !d) return dateIso;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const RescheduleModal: React.FC<Props> = ({
  isOpen,
  onClose,
  appointment,
  rescheduledByLabel,
  onSuccess
}) => {
  const [selectedDate, setSelectedDate] = useState<string>(getTodayIso);
  const [practitionerId, setPractitionerId] = useState<string | null>(null);
  const [slots, setSlots] = useState<ComputedSlotItem[]>([]);
  const [dayUnavailableReason, setDayUnavailableReason] = useState<string | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<ComputedSlotItem | null>(null);
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !appointment) return;
    setSelectedSlot(null);
    setErrorMsg(null);
    setReason('');

    if (appointment.practitionerId) {
      setPractitionerId(appointment.practitionerId);
      return;
    }

    const normTarget = appointment.doctorName.replace(/^Dr\.\s*/i, '').trim().toLowerCase();
    api
      .getPractitioners()
      .then((list) => {
        const matched = (list || []).find((p: any) => {
          const pName = (p.name || p.Name || '').replace(/^Dr\.\s*/i, '').trim().toLowerCase();
          return pName === normTarget || pName.includes(normTarget) || normTarget.includes(pName);
        });
        setPractitionerId(matched?.id || matched?.Id || null);
      })
      .catch(() => setPractitionerId(null));
  }, [isOpen, appointment]);

  useEffect(() => {
    if (!isOpen || !appointment || !selectedDate) return;
    setSelectedSlot(null);
    setDayUnavailableReason(null);

    const localBooked = getBookedSlotsForDoctorDate(
      appointment.doctorName,
      selectedDate,
      appointment.consultationId
    );

    if (!practitionerId) {
      // Fallback schedule slots when doctor isn't mapped to a backend UUID
      const defaults = ['10:00', '11:30', '16:00', '17:30'].map((t24) => {
        const [h, m] = t24.split(':').map(Number);
        const suffix = h >= 12 ? 'PM' : 'AM';
        const h12 = h % 12 === 0 ? 12 : h % 12;
        const label = `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${suffix} IST`;
        const isBooked = localBooked.some((b) => b.toLowerCase() === label.toLowerCase());
        return {
          time: t24,
          label,
          status: (isBooked ? 'Booked' : 'Available') as 'Available' | 'Booked',
          reason: isBooked ? 'Already booked' : undefined
        };
      });
      setSlots(defaults);
      return;
    }

    setLoadingSlots(true);
    api
      .getPractitionerSlots(practitionerId, selectedDate)
      .then((res) => {
        if (res.isDateBlocked || (!res.isDayAvailable && (!res.slots || res.slots.length === 0))) {
          setDayUnavailableReason(res.blockReason || `No slots open on ${selectedDate}.`);
          setSlots([]);
          return;
        }
        const merged: ComputedSlotItem[] = (res.slots || []).map((sl: ComputedSlotItem) => {
          if (
            sl.status === 'Available' &&
            localBooked.some((b) => b.toLowerCase() === sl.label.toLowerCase())
          ) {
            return { ...sl, status: 'Booked', reason: 'Already booked' };
          }
          return sl;
        });
        setSlots(merged);
      })
      .catch(() => {
        setSlots([]);
        setDayUnavailableReason('Unable to load availability for this date.');
      })
      .finally(() => setLoadingSlots(false));
  }, [isOpen, appointment, practitionerId, selectedDate]);

  if (!isOpen || !appointment) return null;

  const handleConfirmReschedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot || selectedSlot.status !== 'Available') return;
    setSaving(true);
    setErrorMsg(null);

    try {
      const displayTime = `${formatDisplayDate(selectedDate)} · ${selectedSlot.label}`;

      // If appointment has a real UUID in backend Appointments, sync there too
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      const candidateBackendId = appointment.appointmentId || appointment.consultationId;
      if (uuidRegex.test(candidateBackendId)) {
        const [hh, mm] = selectedSlot.time.split(':').map(Number);
        const [yy, mo, dd] = selectedDate.split('-').map(Number);
        // Convert IST (UTC+5:30) to UTC ISO timestamp
        const istMs = Date.UTC(yy, mo - 1, dd, hh, mm) - (5 * 60 + 30) * 60 * 1000;
        await api.rescheduleAppointment(candidateBackendId, new Date(istMs).toISOString(), reason);
      }

      rescheduleConsultation({
        consultationId: appointment.consultationId,
        newDate: selectedDate,
        newSlotLabel: selectedSlot.label,
        newDisplayTime: displayTime,
        rescheduledBy: rescheduledByLabel,
        reason
      });

      window.dispatchEvent(new CustomEvent('phonedetox_doctors_updated'));
      onSuccess?.({
        newDisplayTime: displayTime,
        newDate: selectedDate,
        newSlotLabel: selectedSlot.label
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Unable to reschedule this appointment.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden my-6">
        <div className="bg-[#09234B] text-white px-6 py-4 flex items-center justify-between border-b-4 border-[#1672B9]">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-[#E5B54A] block">
              Reschedule Consultation Slot
            </span>
            <h3 className="text-lg font-extrabold font-['Raleway']">
              {appointment.doctorName}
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

        <form onSubmit={handleConfirmReschedule} className="p-6 space-y-4 text-xs">
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-1">
            <div className="text-slate-600">
              Patient: <strong className="text-slate-900">{appointment.patientName}</strong>
            </div>
            <div className="text-slate-600">
              Current Slot: <strong className="text-[#1672B9]">{appointment.currentSlot}</strong>
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-700 flex items-center gap-1.5 mb-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#1672B9]" />
              <span>Choose New Booking Date</span>
            </label>
            <input
              type="date"
              required
              min={getTodayIso()}
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold text-slate-900"
            />
          </div>

          <div className="space-y-2">
            <label className="font-bold text-slate-700 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#1672B9]" />
              <span>Available Slots on {formatDisplayDate(selectedDate)}</span>
            </label>

            {loadingSlots ? (
              <p className="text-slate-500 py-3">Checking live slot availability...</p>
            ) : dayUnavailableReason ? (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-amber-800 font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{dayUnavailableReason}</span>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-1">
                {slots.map((sl) => {
                  const disabled = sl.status !== 'Available';
                  const active = selectedSlot?.time === sl.time;
                  return (
                    <button
                      key={sl.time}
                      type="button"
                      disabled={disabled}
                      onClick={() => setSelectedSlot(sl)}
                      className={`px-3 py-2 rounded-xl border text-left transition flex items-center justify-between gap-1 ${
                        active
                          ? 'bg-[#1672B9] text-white border-[#1672B9] font-bold shadow-xs cursor-pointer'
                          : disabled
                          ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                          : 'bg-white hover:bg-[#EAF3FC]/60 text-slate-800 border-slate-200 font-semibold cursor-pointer'
                      }`}
                      title={sl.reason || 'Available'}
                    >
                      <span>{sl.label}</span>
                      {active ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-white shrink-0" />
                      ) : sl.status !== 'Available' ? (
                        <span className="text-[9px] uppercase font-bold text-rose-500">
                          {sl.status}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div>
            <label className="font-semibold text-slate-700 block mb-1">
              Reschedule Note (Optional)
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Conflict with work schedule"
              className="w-full p-2.5 rounded-xl border border-slate-300"
            />
          </div>

          {errorMsg && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-2.5 text-rose-700 font-semibold">
              {errorMsg}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!selectedSlot || saving}
              className="px-5 py-2 rounded-xl bg-[#1672B9] hover:bg-[#125ea0] text-white font-bold cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Updating...' : 'Confirm Reschedule'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
