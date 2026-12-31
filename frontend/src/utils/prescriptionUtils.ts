import { PrescriptionMedication } from '../types';

export const MED_TYPE_OPTIONS = [
  'Tablets',
  'Capsule',
  'Syrup',
  'Lotion',
  'Ointment',
  'Drops',
  'Injection',
  'Soap',
  'Supplement'
] as const;

export const FOOD_TIMING_OPTIONS = [
  'After food',
  'Before food',
  'With food',
  'Empty stomach',
  'As needed (SOS)',
  'Topical / External'
] as const;

export function parseDurationDays(duration?: string): number {
  if (!duration) return 14;
  const match = duration.match(/(\d+)/);
  return match ? Math.max(1, parseInt(match[1], 10)) : 14;
}

export function normalizeMedType(med: Partial<PrescriptionMedication>): string {
  if (med.medType && med.medType.trim()) return med.medType.trim();
  const src = `${med.dosage || ''} ${med.name || ''}`.toLowerCase();
  if (src.includes('cap')) return 'Capsule';
  if (src.includes('syrup') || src.includes('ml')) return 'Syrup';
  if (src.includes('ointment') || src.includes('cream') || src.includes('gel')) return 'Ointment';
  if (src.includes('lotion') || src.includes('spray')) return 'Lotion';
  if (src.includes('drop')) return 'Drops';
  if (src.includes('inj')) return 'Injection';
  if (src.includes('soap')) return 'Soap';
  return 'Tablets';
}

export function calculateTotalQuantity(
  medType: string,
  m: string,
  a: string,
  e: string,
  n: string,
  duration: string
): string {
  const typeLower = (medType || '').toLowerCase();
  if (['lotion', 'ointment', 'syrup', 'drops', 'soap'].some((t) => typeLower.includes(t))) {
    return '1';
  }
  const toNum = (v: string) => {
    const trimmed = (v || '').trim();
    if (/^\d+(\.\d+)?$/.test(trimmed)) return parseFloat(trimmed);
    if (/^[maen]$/i.test(trimmed)) return 1;
    return 0;
  };
  const perDay = toNum(m) + toNum(a) + toNum(e) + toNum(n);
  const days = parseDurationDays(duration);
  if (perDay <= 0) return String(Math.max(1, Math.min(days, 10)));
  return String(Math.round(perDay * days));
}

export function formatDoseGridSummary(m: string, a: string, e: string, n: string): string {
  const parts: string[] = [];
  if (m && m !== '0' && m !== '—') parts.push(`Morning (${m})`);
  if (a && a !== '0' && a !== '—') parts.push(`Afternoon (${a})`);
  if (e && e !== '0' && e !== '—') parts.push(`Evening (${e})`);
  if (n && n !== '0' && n !== '—') parts.push(`Night (${n})`);
  return parts.length > 0 ? parts.join(' + ') : 'As directed / SOS';
}

export function normalizeRxMedication(med: PrescriptionMedication): Required<PrescriptionMedication> {
  const medType = normalizeMedType(med);
  const text = `${med.frequency || ''} ${med.timing || ''} ${med.instructions || ''}`.toLowerCase();

  let morningDose = med.morningDose ?? '';
  let afternoonDose = med.afternoonDose ?? '';
  let eveningDose = med.eveningDose ?? '';
  let nightDose = med.nightDose ?? '';

  if (!morningDose && !afternoonDose && !eveningDose && !nightDose) {
    const hasMorning = text.includes('morning') || text.includes('breakfast') || text.includes('twice') || text.includes('thrice');
    const hasAfternoon = text.includes('afternoon') || text.includes('lunch') || text.includes('thrice');
    const hasEvening = text.includes('evening');
    const hasNight = text.includes('night') || text.includes('bedtime') || text.includes('dinner') || text.includes('sleep') || text.includes('curfew') || text.includes('twice') || text.includes('thrice');

    const unitMatch = (med.dosage || '').match(/(\d+)/);
    const doseNum = unitMatch ? unitMatch[1] : '1';

    morningDose = hasMorning ? doseNum : '0';
    afternoonDose = hasAfternoon ? doseNum : '0';
    eveningDose = hasEvening ? doseNum : '0';
    nightDose = hasNight || (!hasMorning && !hasAfternoon && !hasEvening) ? doseNum : '0';
  }

  let foodTiming = med.foodTiming ?? '';
  if (!foodTiming) {
    if (text.includes('before food') || text.includes('before meal') || text.includes('empty stomach')) {
      foodTiming = 'Before food';
    } else if (text.includes('with dinner') || text.includes('with meal') || text.includes('with food')) {
      foodTiming = 'With food';
    } else if (text.includes('sos')) {
      foodTiming = 'As needed (SOS)';
    } else {
      foodTiming = 'After food';
    }
  }

  const duration = med.duration || '14 Days';
  const totalQty = med.totalQty && med.totalQty.trim()
    ? med.totalQty.trim()
    : calculateTotalQuantity(medType, morningDose, afternoonDose, eveningDose, nightDose, duration);

  return {
    name: med.name,
    medType,
    morningDose: morningDose || '0',
    afternoonDose: afternoonDose || '0',
    eveningDose: eveningDose || '0',
    nightDose: nightDose || '0',
    foodTiming,
    totalQty,
    dosage: med.dosage || `${morningDose || nightDose || '1'} ${medType}`,
    frequency: med.frequency || formatDoseGridSummary(morningDose, afternoonDose, eveningDose, nightDose),
    timing: med.timing || foodTiming,
    duration,
    instructions: med.instructions || ''
  };
}
