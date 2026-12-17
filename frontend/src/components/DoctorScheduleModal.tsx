import React, { useState, useEffect } from 'react';
import {
  X,
  Calendar,
  Clock,
  Ban,
  Plus,
  Trash2,
  CheckCircle2,
  Save,
  AlertCircle
} from 'lucide-react';
import { api } from '../api/client';
import {
  BlockedScheduleEntry,
  ComputedSlotItem,
  DoctorScheduleConfig,
  WeeklyDaySchedule
} from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  practitionerId: string;
  practitionerName: string;
  onScheduleSaved?: () => void;
}

const getTodayIso = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const formatTimeLabel = (hhmm: string) => {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return hhmm;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${suffix}`;
};

export const DoctorScheduleModal: React.FC<Props> = ({
  isOpen,
  onClose,
  practitionerId,
  practitionerName,
  onScheduleSaved
}) => {
  const [tab, setTab] = useState<'weekly' | 'block'>('weekly');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [weeklyDays, setWeeklyDays] = useState<WeeklyDaySchedule[]>([]);
  const [blockedEntries, setBlockedEntries] = useState<BlockedScheduleEntry[]>([]);
  const [customSlotInputs, setCustomSlotInputs] = useState<Record<string, string>>({});

  // Block Dates / Slots form
  const [blockDate, setBlockDate] = useState<string>(getTodayIso);
  const [blockMode, setBlockMode] = useState<'full_day' | 'single_slot'>('full_day');
  const [blockSlot, setBlockSlot] = useState<string>('');
  const [blockReason, setBlockReason] = useState<string>('Unavailable / Out of Clinic');
  const [dateSlotsPreview, setDateSlotsPreview] = useState<ComputedSlotItem[]>([]);
  const [loadingDateSlots, setLoadingDateSlots] = useState(false);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const loadSchedule = async () => {
    if (!practitionerId) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const cfg: DoctorScheduleConfig = await api.getPractitionerSchedule(practitionerId);
      setWeeklyDays(cfg.weeklyDays || []);
      setBlockedEntries(cfg.blockedEntries || []);
    } catch (err: any) {
      setErrorMsg(err.message || 'Unable to load doctor schedule.');
    } finally {
      setLoading(false);
    }
  };

  const loadSlotsForBlockDate = async (dateStr: string) => {
    if (!practitionerId || !dateStr) return;
    setLoadingDateSlots(true);
    try {
      const res = await api.getPractitionerSlots(practitionerId, dateStr);
      const slots: ComputedSlotItem[] = res.slots || [];
      setDateSlotsPreview(slots);
      const firstOpen = slots.find((s) => s.status === 'Available') || slots[0];
      if (firstOpen) setBlockSlot(firstOpen.time);
      else setBlockSlot('');
    } catch {
      setDateSlotsPreview([]);
    } finally {
      setLoadingDateSlots(false);
    }
  };

  useEffect(() => {
    if (isOpen && practitionerId) {
      loadSchedule();
      loadSlotsForBlockDate(blockDate);
    }
  }, [isOpen, practitionerId]);

  useEffect(() => {
    if (isOpen && practitionerId && tab === 'block') {
      loadSlotsForBlockDate(blockDate);
    }
  }, [blockDate, tab]);

  if (!isOpen) return null;

  const updateDayField = (dayName: string, patch: Partial<WeeklyDaySchedule>) => {
    setWeeklyDays((prev) =>
      prev.map((d) => (d.day === dayName ? { ...d, ...patch } : d))
    );
  };

  const handleAddCustomSlot = (dayName: string) => {
    const val = (customSlotInputs[dayName] || '').trim();
    if (!val) return;
    const dayObj = weeklyDays.find((d) => d.day === dayName);
    if (!dayObj) return;
    const next = Array.from(new Set([...(dayObj.customSlots || []), val])).sort();
    updateDayField(dayName, { customSlots: next, isActive: true });
    setCustomSlotInputs((prev) => ({ ...prev, [dayName]: '' }));
  };

  const handleRemoveCustomSlot = (dayName: string, slotVal: string) => {
    const dayObj = weeklyDays.find((d) => d.day === dayName);
    if (!dayObj) return;
    updateDayField(dayName, {
      customSlots: (dayObj.customSlots || []).filter((s) => s !== slotVal)
    });
  };

  const handleSaveWeekly = async () => {
    setSaving(true);
    setErrorMsg(null);
    try {
      const updated: DoctorScheduleConfig = await api.updatePractitionerSchedule(practitionerId, weeklyDays);
      setWeeklyDays(updated.weeklyDays || weeklyDays);
      showToast('Weekly working days & slots saved.');
      window.dispatchEvent(new CustomEvent('phonedetox_doctors_updated'));
      onScheduleSaved?.();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to save weekly schedule.');
    } finally {
      setSaving(false);
    }
  };

  const handleBlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockDate) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      const entry: BlockedScheduleEntry = await api.blockPractitionerSlot(practitionerId, {
        date: blockDate,
        slot: blockMode === 'full_day' ? null : blockSlot,
        reason: blockReason || 'Doctor Unavailable'
      });
      setBlockedEntries((prev) => [
        ...prev.filter((b) => b.id !== entry.id && !(b.date === entry.date && (b.slot || '') === (entry.slot || ''))),
        entry
      ]);
      showToast(
        blockMode === 'full_day'
          ? `Blocked entire date ${blockDate}.`
          : `Blocked ${formatTimeLabel(blockSlot)} on ${blockDate}.`
      );
      await loadSlotsForBlockDate(blockDate);
      window.dispatchEvent(new CustomEvent('phonedetox_doctors_updated'));
      onScheduleSaved?.();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to block date/slot.');
    } finally {
      setSaving(false);
    }
  };

  const handleUnblock = async (blockId: string) => {
    setSaving(true);
    setErrorMsg(null);
    try {
      await api.unblockPractitionerSlot(practitionerId, blockId);
      setBlockedEntries((prev) => prev.filter((b) => b.id !== blockId));
      showToast('Date/slot unblocked.');
      await loadSlotsForBlockDate(blockDate);
      window.dispatchEvent(new CustomEvent('phonedetox_doctors_updated'));
      onScheduleSaved?.();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to unblock entry.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden my-6">
        {/* Header */}
        <div className="bg-[#09234B] text-white px-6 py-5 flex items-center justify-between gap-4 border-b-4 border-[#1672B9]">
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#E5B54A] block">
              Clinician Availability &amp; Leave Governance
            </span>
            <h3 className="text-lg sm:text-xl font-extrabold font-['Raleway']">
              Schedule, Slots &amp; Blocked Dates &bull; {practitionerName}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub-Tabs */}
        <div className="px-6 pt-4 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3 pb-3">
          <div className="flex items-center gap-2 text-xs font-bold">
            <button
              type="button"
              onClick={() => setTab('weekly')}
              className={`px-4 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer transition ${
                tab === 'weekly'
                  ? 'bg-[#1672B9] text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Weekly Weekdays &amp; Slots</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('block')}
              className={`px-4 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer transition ${
                tab === 'block'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Ban className="w-3.5 h-3.5" />
              <span>Block Unavailable Dates / Slots ({blockedEntries.length})</span>
            </button>
          </div>

          {toastMsg && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {toastMsg}
            </span>
          )}
        </div>

        {/* Body */}
        <div className="p-6 max-h-[70vh] overflow-y-auto space-y-5 text-xs">
          {errorMsg && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-rose-700 font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {loading ? (
            <div className="py-12 text-center text-slate-500 font-semibold">
              Loading practitioner schedule...
            </div>
          ) : tab === 'weekly' ? (
            <div className="space-y-4">
              <div className="rounded-2xl bg-[#EAF3FC]/60 border border-[#1672B9]/20 p-3.5 text-slate-700 flex flex-wrap items-center justify-between gap-2">
                <span>
                  Configure working weekdays, clinic hours, slot duration, or add <strong>custom time slots</strong> (custom slots override auto-interval generation for that weekday).
                </span>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSaveWeekly}
                  className="px-4 py-2 rounded-xl bg-[#1672B9] hover:bg-[#125ea0] text-white font-bold flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-60"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{saving ? 'Saving...' : 'Save Weekly Schedule'}</span>
                </button>
              </div>

              <div className="space-y-2.5">
                {weeklyDays.map((dayObj) => (
                  <div
                    key={dayObj.day}
                    className={`rounded-2xl border p-4 transition ${
                      dayObj.isActive
                        ? 'bg-white border-slate-200'
                        : 'bg-slate-50 border-slate-200/70 opacity-75'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <label className="flex items-center gap-2.5 cursor-pointer min-w-[130px]">
                        <input
                          type="checkbox"
                          checked={dayObj.isActive}
                          onChange={(e) => updateDayField(dayObj.day, { isActive: e.target.checked })}
                          className="h-4 w-4 rounded text-[#1672B9]"
                        />
                        <span className="font-extrabold text-sm text-[#09234B]">{dayObj.day}</span>
                      </label>

                      {dayObj.isActive ? (
                        <div className="flex flex-wrap items-center gap-2.5">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] font-semibold text-slate-500">From:</span>
                            <input
                              type="time"
                              value={dayObj.startTime}
                              onChange={(e) => updateDayField(dayObj.day, { startTime: e.target.value })}
                              className="px-2 py-1 rounded-lg border border-slate-300 font-mono text-xs"
                            />
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] font-semibold text-slate-500">To:</span>
                            <input
                              type="time"
                              value={dayObj.endTime}
                              onChange={(e) => updateDayField(dayObj.day, { endTime: e.target.value })}
                              className="px-2 py-1 rounded-lg border border-slate-300 font-mono text-xs"
                            />
                          </div>
                          <select
                            value={dayObj.slotDurationMinutes}
                            onChange={(e) =>
                              updateDayField(dayObj.day, {
                                slotDurationMinutes: Number(e.target.value) || 45
                              })
                            }
                            className="px-2.5 py-1 rounded-lg border border-slate-300 font-semibold text-slate-700"
                          >
                            <option value={30}>30m slots</option>
                            <option value={45}>45m slots</option>
                            <option value={60}>60m slots</option>
                          </select>
                        </div>
                      ) : (
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                          Day Off (No Appointments)
                        </span>
                      )}
                    </div>

                    {dayObj.isActive && (
                      <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] font-bold uppercase text-slate-400 mr-1">
                            Custom Slots:
                          </span>
                          {(dayObj.customSlots || []).length === 0 ? (
                            <span className="text-[11px] text-slate-500 italic">
                              Auto-generated ({dayObj.startTime}–{dayObj.endTime}, every {dayObj.slotDurationMinutes}m)
                            </span>
                          ) : (
                            (dayObj.customSlots || []).map((cs) => (
                              <span
                                key={cs}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EAF3FC] border border-[#1672B9]/25 text-[#09234B] font-bold text-[11px]"
                              >
                                {formatTimeLabel(cs)}
                                <button
                                  type="button"
                                  onClick={() => handleRemoveCustomSlot(dayObj.day, cs)}
                                  className="text-slate-400 hover:text-rose-600 cursor-pointer"
                                  title="Remove slot"
                                >
                                  ×
                                </button>
                              </span>
                            ))
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <input
                            type="time"
                            value={customSlotInputs[dayObj.day] || ''}
                            onChange={(e) =>
                              setCustomSlotInputs((prev) => ({ ...prev, [dayObj.day]: e.target.value }))
                            }
                            className="px-2 py-1 rounded-lg border border-slate-300 font-mono text-[11px]"
                          />
                          <button
                            type="button"
                            onClick={() => handleAddCustomSlot(dayObj.day)}
                            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-[#1672B9] hover:text-white text-slate-700 font-bold text-[11px] flex items-center gap-1 cursor-pointer transition"
                          >
                            <Plus className="w-3 h-3" /> Add Slot
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Add Block Form */}
              <form
                onSubmit={handleBlockSubmit}
                className="rounded-2xl bg-rose-50/50 border border-rose-200 p-4 space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Select Date to Block
                    </label>
                    <input
                      type="date"
                      required
                      min={getTodayIso()}
                      value={blockDate}
                      onChange={(e) => setBlockDate(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-semibold"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Block Scope</label>
                    <select
                      value={blockMode}
                      onChange={(e) => setBlockMode(e.target.value as 'full_day' | 'single_slot')}
                      className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-semibold"
                    >
                      <option value="full_day">Entire Date (All Slots)</option>
                      <option value="single_slot">Specific Time Slot Only</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Reason (Visible as Unavailable)
                    </label>
                    <input
                      type="text"
                      value={blockReason}
                      onChange={(e) => setBlockReason(e.target.value)}
                      placeholder="e.g. Conference / Medical Leave"
                      className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
                    />
                  </div>
                </div>

                {blockMode === 'single_slot' && (
                  <div className="space-y-2">
                    <label className="font-bold text-slate-700 block">
                      Pick Slot on {blockDate}:
                    </label>
                    {loadingDateSlots ? (
                      <span className="text-slate-500">Checking date slots...</span>
                    ) : dateSlotsPreview.length === 0 ? (
                      <div className="flex items-center gap-2">
                        <span className="text-amber-700 font-semibold">
                          No recurring slots active on this date, or enter custom time:
                        </span>
                        <input
                          type="time"
                          value={blockSlot}
                          onChange={(e) => setBlockSlot(e.target.value)}
                          className="p-2 rounded-lg border border-slate-300 bg-white font-mono"
                        />
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {dateSlotsPreview.map((sl) => (
                          <button
                            key={sl.time}
                            type="button"
                            onClick={() => setBlockSlot(sl.time)}
                            className={`px-3 py-1.5 rounded-xl font-bold border text-xs cursor-pointer transition ${
                              blockSlot === sl.time
                                ? 'bg-rose-600 text-white border-rose-600'
                                : sl.status === 'Blocked'
                                ? 'bg-rose-100 text-rose-700 border-rose-200'
                                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            {sl.label} {sl.status === 'Blocked' ? '(Already Blocked)' : ''}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={saving || (blockMode === 'single_slot' && !blockSlot)}
                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-50"
                  >
                    <Ban className="w-3.5 h-3.5" />
                    <span>
                      {blockMode === 'full_day' ? `Block Date (${blockDate})` : 'Block Selected Slot'}
                    </span>
                  </button>
                </div>
              </form>

              {/* Active Blocked List */}
              <div className="space-y-2.5">
                <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-rose-600" />
                  <span>Blocked Dates &amp; Slots ({blockedEntries.length})</span>
                </h4>

                {blockedEntries.length === 0 ? (
                  <p className="text-slate-500 bg-slate-50 border border-slate-200 rounded-2xl p-4">
                    No dates or slots are currently blocked for {practitionerName}.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {blockedEntries
                      .slice()
                      .sort((a, b) => a.date.localeCompare(b.date))
                      .map((entry) => (
                        <div
                          key={entry.id}
                          className="rounded-xl bg-white border border-slate-200 p-3 flex items-center justify-between gap-2"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold text-[#09234B]">{entry.date}</span>
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  entry.slot
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-rose-100 text-rose-800'
                                }`}
                              >
                                {entry.slot ? formatTimeLabel(entry.slot) : 'Full Day Blocked'}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 mt-0.5">{entry.reason}</p>
                          </div>
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => handleUnblock(entry.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" /> Unblock
                          </button>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
