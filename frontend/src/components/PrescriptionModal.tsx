import React, { useState } from 'react';
import {
  X,
  Printer,
  ShieldCheck,
  Plus,
  Trash2,
  Phone,
  Mail,
  Pill,
  Smartphone,
  Calendar,
  Lock,
  Download,
  Zap,
  Building2,
  Clock
} from 'lucide-react';
import { MedicalPrescription, PrescriptionMedication, DigitalTherapeuticItem } from '../types';
import { downloadPrescriptionPdf, printElementDocument } from '../utils/printDocument';
import {
  MED_TYPE_OPTIONS,
  FOOD_TIMING_OPTIONS,
  calculateTotalQuantity,
  formatDoseGridSummary,
  normalizeRxMedication
} from '../utils/prescriptionUtils';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  prescription: MedicalPrescription | null;
  onSavePrescription?: (updated: MedicalPrescription) => void;
  canEdit?: boolean;
}

const CLINICAL_PRESETS = [
  {
    title: 'Circadian Sleep Phase Reset (Bedtime Insomnia)',
    diagnosis: 'ICD-10 G47.20 Circadian rhythm sleep-wake disorder secondary to nocturnal blue-light exposure; F63.89 Screen impulse dependency.',
    medications: [
      {
        name: 'MELATONIN 3MG (DELAYED RELEASE)',
        medType: 'Tablets',
        morningDose: '0',
        afternoonDose: '0',
        eveningDose: '0',
        nightDose: '1',
        foodTiming: 'After food',
        totalQty: '21',
        dosage: '1 Tablet',
        frequency: 'Night (1)',
        timing: 'After food (09:15 PM)',
        duration: '21 Days',
        instructions: 'Zero smartphone exposure after ingestion.'
      },
      {
        name: 'L-THEANINE 200MG + MAGNESIUM 400MG',
        medType: 'Capsule',
        morningDose: '1',
        afternoonDose: '0',
        eveningDose: '0',
        nightDose: '1',
        foodTiming: 'Before food',
        totalQty: '60',
        dosage: '1 Capsule',
        frequency: 'Morning (1) + Night (1)',
        timing: 'Before food',
        duration: '30 Days',
        instructions: 'Reduces pre-sleep restlessness and cravings.'
      }
    ],
    digitalTherapeutics: [
      {
        intervention: 'Hardware Screen Curfew & Charging Dock',
        schedule: '10:00 PM to 07:00 AM daily',
        instructions: 'Phone must remain docked in kitchen/living room charger. Zero bedside smartphone access.'
      },
      {
        intervention: '2-Minute Urge Surfing Meditation Drill',
        schedule: 'PRN (As needed when craving arises)',
        instructions: 'Perform mindful diaphragmatic breathing for 120 seconds before unlocking phone.'
      }
    ],
    generalAdvice: [
      'Enable Monochromatic (Grayscale) color filter on smartphone display permanently during evening hours.',
      'Disable all non-human notifications (shopping, gaming, social push alerts).',
      'Replace bedside scrolling with analog non-backlit reading.'
    ]
  },
  {
    title: 'Executive Dysfunction & ADHD Compulsive Scrolling',
    diagnosis: 'ICD-10 F90.0 Attention-deficit hyperactivity disorder, combined type; F63.89 Compulsive screen loop checking.',
    medications: [
      {
        name: 'ALPHA-GPC 300MG + BACOPA 250MG',
        medType: 'Capsule',
        morningDose: '1',
        afternoonDose: '0',
        eveningDose: '0',
        nightDose: '0',
        foodTiming: 'After food',
        totalQty: '30',
        dosage: '1 Capsule',
        frequency: 'Morning (1)',
        timing: 'After breakfast',
        duration: '30 Days',
        instructions: 'Cognitive focus support during deep-work blocks.'
      }
    ],
    digitalTherapeutics: [
      {
        intervention: '25-Minute Focus Sprint Blocks (Pomodoro)',
        schedule: '4 Sprints daily during work/study',
        instructions: 'Zero phone access during sprint interval. 5-minute break for hydration.'
      },
      {
        intervention: 'Social Feed App Lockout (30-min quota)',
        schedule: 'Enforced via OS timer',
        instructions: 'PIN set by family member or clinical accountability partner.'
      }
    ],
    generalAdvice: [
      'Place phone physically inside drawer or bag during focused deep-work hours.',
      'Log daily screen quota inside PhoneDeAddict recovery workbook.',
      'Practice 10-minute morning sunlight exposure prior to first screen check.'
    ]
  }
];

export const PrescriptionModal: React.FC<Props> = ({
  isOpen,
  onClose,
  prescription,
  onSavePrescription,
  canEdit = false
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [currentRx, setCurrentRx] = useState<MedicalPrescription | null>(prescription);

  // Edit Form Fields
  const [hospitalName, setHospitalName] = useState('');
  const [hospitalAddress, setHospitalAddress] = useState('');
  const [chiefComplaints, setChiefComplaints] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [medsList, setMedsList] = useState<PrescriptionMedication[]>([]);
  const [therapeuticsList, setTherapeuticsList] = useState<DigitalTherapeuticItem[]>([]);
  const [adviceList, setAdviceList] = useState<string[]>([]);
  const [followUpDate, setFollowUpDate] = useState('');

  // Structured Add Medicine inputs
  const [newMedName, setNewMedName] = useState('');
  const [newMedType, setNewMedType] = useState<string>('Tablets');
  const [newMedM, setNewMedM] = useState('1');
  const [newMedA, setNewMedA] = useState('0');
  const [newMedE, setNewMedE] = useState('0');
  const [newMedN, setNewMedN] = useState('1');
  const [newMedFoodTiming, setNewMedFoodTiming] = useState<string>('After food');
  const [newMedDuration, setNewMedDuration] = useState('7 Days');
  const [newMedQty, setNewMedQty] = useState('14');
  const [newMedQtyManual, setNewMedQtyManual] = useState(false);
  const [newMedInstructions, setNewMedInstructions] = useState('');

  React.useEffect(() => {
    if (prescription) {
      setCurrentRx(prescription);
      setHospitalName(prescription.doctorHospitalClinic || 'PhoneDeAddict Digital Behavioral Health Hospital');
      setHospitalAddress(prescription.hospitalAddress || '#76/C, Indiranagar Wellness Block, Bengaluru - 560038');
      setChiefComplaints(prescription.chiefComplaints || '');
      setDiagnosis(prescription.clinicalDiagnosis || '');
      setMedsList((prescription.medications || []).map(normalizeRxMedication));
      setTherapeuticsList(prescription.digitalTherapeutics || []);
      setAdviceList(prescription.generalAdvice || []);
      setFollowUpDate(prescription.nextFollowUp || 'After 2 weeks (14 Days)');
    }
  }, [prescription]);

  React.useEffect(() => {
    if (!newMedQtyManual) {
      setNewMedQty(calculateTotalQuantity(newMedType, newMedM, newMedA, newMedE, newMedN, newMedDuration));
    }
  }, [newMedType, newMedM, newMedA, newMedE, newMedN, newMedDuration, newMedQtyManual]);

  if (!isOpen || !currentRx) return null;

  const commitMedsUpdate = (updated: PrescriptionMedication[]) => {
    setMedsList(updated);
    if (currentRx) {
      const updatedRx: MedicalPrescription = {
        ...currentRx,
        doctorHospitalClinic: hospitalName || currentRx.doctorHospitalClinic,
        hospitalAddress: hospitalAddress || currentRx.hospitalAddress,
        chiefComplaints: chiefComplaints || currentRx.chiefComplaints,
        medications: updated
      };
      setCurrentRx(updatedRx);
      if (onSavePrescription) onSavePrescription(updatedRx);
    }
  };

  const handleApplyPreset = (preset: typeof CLINICAL_PRESETS[0]) => {
    setDiagnosis(preset.diagnosis);
    setMedsList([...preset.medications]);
    setTherapeuticsList([...preset.digitalTherapeutics]);
    setAdviceList([...preset.generalAdvice]);
  };

  const handleAddMedication = () => {
    if (!newMedName.trim()) return;
    const qty = newMedQty.trim() || calculateTotalQuantity(newMedType, newMedM, newMedA, newMedE, newMedN, newMedDuration);
    const item: PrescriptionMedication = {
      name: newMedName.trim(),
      medType: newMedType,
      morningDose: newMedM.trim() || '0',
      afternoonDose: newMedA.trim() || '0',
      eveningDose: newMedE.trim() || '0',
      nightDose: newMedN.trim() || '0',
      foodTiming: newMedFoodTiming,
      totalQty: qty,
      dosage: `M:${newMedM || 0} A:${newMedA || 0} E:${newMedE || 0} N:${newMedN || 0}`,
      frequency: formatDoseGridSummary(newMedM, newMedA, newMedE, newMedN),
      timing: newMedFoodTiming,
      duration: newMedDuration.trim() || '7 Days',
      instructions: newMedInstructions.trim() || newMedFoodTiming
    };
    commitMedsUpdate([...medsList, item]);
    setNewMedName('');
    setNewMedInstructions('');
    setNewMedQtyManual(false);
  };

  const handleRemoveMedication = (index: number) => {
    commitMedsUpdate(medsList.filter((_, i) => i !== index));
  };

  const handleFastAddMedication = (rawItem: Partial<PrescriptionMedication>) => {
    const medItem = normalizeRxMedication(rawItem as PrescriptionMedication);
    commitMedsUpdate([...medsList, medItem]);
  };

  const handleUpdateMedField = (index: number, patch: Partial<PrescriptionMedication>) => {
    const updated = medsList.map((m, i) => {
      if (i !== index) return m;
      const merged = { ...normalizeRxMedication(m), ...patch };
      if (
        patch.morningDose !== undefined ||
        patch.afternoonDose !== undefined ||
        patch.eveningDose !== undefined ||
        patch.nightDose !== undefined ||
        patch.medType !== undefined ||
        patch.duration !== undefined
      ) {
        merged.frequency = formatDoseGridSummary(
          merged.morningDose,
          merged.afternoonDose,
          merged.eveningDose,
          merged.nightDose
        );
        if (patch.totalQty === undefined) {
          merged.totalQty = calculateTotalQuantity(
            merged.medType,
            merged.morningDose,
            merged.afternoonDose,
            merged.eveningDose,
            merged.nightDose,
            merged.duration
          );
        }
      }
      if (patch.foodTiming !== undefined) {
        merged.timing = patch.foodTiming;
      }
      return merged;
    });
    commitMedsUpdate(updated);
  };

  const handleSaveRx = () => {
    if (!currentRx) return;
    const normalizedMeds = medsList.map(normalizeRxMedication);
    const updated: MedicalPrescription = {
      ...currentRx,
      doctorHospitalClinic: hospitalName.trim() || currentRx.doctorHospitalClinic || 'PhoneDeAddict Digital Behavioral Health Hospital',
      hospitalAddress: hospitalAddress.trim() || currentRx.hospitalAddress,
      chiefComplaints: chiefComplaints.trim(),
      clinicalDiagnosis: diagnosis,
      medications: normalizedMeds,
      digitalTherapeutics: therapeuticsList,
      generalAdvice: adviceList,
      nextFollowUp: followUpDate,
      digitalSignature: `SIG_${currentRx.doctorLicense}_${Date.now()}`,
      signedAt: new Date().toISOString()
    };
    setCurrentRx(updated);
    setMedsList(normalizedMeds);
    setIsEditing(false);
    if (onSavePrescription) {
      onSavePrescription(updated);
    }
  };

  const normalizedMeds = medsList.map(normalizeRxMedication);

  return (
    <div className="print-modal-overlay fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div
        className="print-modal-card bg-white rounded-3xl max-w-4xl w-full max-h-[94vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Action Header */}
        <div className="bg-[#09234B] text-white px-6 py-4 flex items-center justify-between shrink-0 border-b border-white/10 print:hidden">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#1672B9] text-white flex items-center justify-center font-serif text-lg font-black shadow-xs">
              ℞
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#E5B54A] block">
                Official Hospital Medical Prescription (E-Rx)
              </span>
              <h3 className="text-sm font-bold text-white">
                Prescription #{currentRx.rxNumber} &bull; {currentRx.patientName}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {canEdit && !isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition text-xs font-bold cursor-pointer"
              >
                Edit / Hospital &amp; Rx
              </button>
            )}

            <button
              type="button"
              onClick={() => printElementDocument('printable-rx-sheet', `Prescription_${currentRx.rxNumber}`)}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition text-xs font-medium flex items-center gap-1.5 cursor-pointer"
              title="Print Official Prescription Slip"
            >
              <Printer className="w-4 h-4" />
              <span className="hidden sm:inline">Print Rx</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Document Body */}
        <div className="print-modal-scroll overflow-y-auto p-5 sm:p-8 space-y-6 text-slate-800 text-xs">

          {/* Edit Mode Console (Optional Hospital & Clinical Metadata Edit) */}
          {isEditing && (
            <div className="bg-blue-50 border border-[#1672B9]/30 rounded-2xl p-5 space-y-4 print:hidden">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[#1672B9] font-bold text-xs uppercase tracking-wider">
                  <Pill className="w-4 h-4" />
                  <span>Hospital Letterhead &amp; Prescription Authoring Console</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsEditing(false)}
                    className="px-3 py-1 text-slate-600 hover:bg-slate-200 rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveRx}
                    className="px-4 py-1.5 bg-[#1672B9] hover:bg-[#125ea0] text-white rounded-xl text-xs font-bold transition shadow-sm cursor-pointer"
                  >
                    Save &amp; Sign E-Prescription
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-600 block mb-1">
                    Hospital / Clinic Name
                  </label>
                  <input
                    type="text"
                    value={hospitalName}
                    onChange={(e) => setHospitalName(e.target.value)}
                    placeholder="e.g., PhoneDeAddict Digital Behavioral Health Hospital"
                    className="w-full rounded-xl border border-slate-300 p-2 text-xs font-bold text-slate-900 bg-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-600 block mb-1">
                    Hospital Address / Branch
                  </label>
                  <input
                    type="text"
                    value={hospitalAddress}
                    onChange={(e) => setHospitalAddress(e.target.value)}
                    placeholder="#76/C, Indiranagar Wellness Block, Bengaluru"
                    className="w-full rounded-xl border border-slate-300 p-2 text-xs text-slate-900 bg-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-600 block mb-1">
                    Chief Complaints
                  </label>
                  <input
                    type="text"
                    value={chiefComplaints}
                    onChange={(e) => setChiefComplaints(e.target.value)}
                    placeholder="Patient chief complaints..."
                    className="w-full rounded-xl border border-slate-300 p-2 text-xs text-slate-900 bg-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-600 block mb-1">
                    Next Review / Follow-Up
                  </label>
                  <input
                    type="text"
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                    placeholder="After 2 weeks (14 Days)"
                    className="w-full rounded-xl border border-slate-300 p-2 text-xs font-bold text-slate-900 bg-white"
                  />
                </div>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">
                  Quick Clinical Protocols:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {CLINICAL_PRESETS.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleApplyPreset(preset)}
                      className="p-2.5 rounded-xl border border-blue-200 bg-white hover:bg-blue-100/60 text-left transition cursor-pointer text-xs space-y-0.5"
                    >
                      <strong className="text-slate-900 block font-bold">{preset.title}</strong>
                      <span className="text-[10px] text-slate-500 line-clamp-1">{preset.diagnosis}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
                  Clinical Diagnosis (ICD-10 / DSM-5):
                </label>
                <input
                  type="text"
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-2.5 text-xs text-slate-900 bg-white"
                />
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* OFFICIAL HOSPITAL MEDICAL PRESCRIPTION SLIP (PRINTABLE) */}
          {/* ============================================================== */}
          <div id="printable-rx-sheet" className="bg-white rounded-3xl border border-slate-300 p-6 sm:p-9 shadow-sm space-y-5 print:border-none print:shadow-none print:p-0">

            {/* 1. Hospital / Clinic Letterhead */}
            <div className="border-b-2 border-[#09234B] pb-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[#09234B] text-[#E5B54A] flex items-center justify-center font-serif font-black text-2xl shadow-xs">
                    ℞
                  </div>
                  <div>
                    <h1 className="text-xl sm:text-2xl font-black text-[#09234B] tracking-tight font-['Raleway']">
                      {hospitalName || currentRx.doctorHospitalClinic || 'PhoneDeAddict Digital Behavioral Health Hospital'}
                    </h1>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#1672B9] flex items-center gap-1">
                      <Building2 className="w-3 h-3" />
                      Digital Behavioral Health, Tele-Psychiatry &amp; De-Addiction Centre
                    </span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-600">
                  {hospitalAddress || currentRx.hospitalAddress || '#76/C, Indiranagar Wellness Block, Bengaluru - 560038'} &bull; Timings: Mon–Sat, 8:00 AM – 8:00 PM IST
                </p>
                <div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-500 font-semibold">
                  <span className="flex items-center gap-1"><Phone className="w-3 h-3 text-[#1672B9]" /> {currentRx.hospitalPhone || '(011) 14416 / 988'}</span>
                  <span className="flex items-center gap-1"><Mail className="w-3 h-3 text-[#1672B9]" /> care@phonedetox.org</span>
                  <span className="text-[#1672B9]">Rx #{currentRx.rxNumber}</span>
                </div>
              </div>

              {/* Consulting Doctor Credentials & Date */}
              <div className="sm:text-right space-y-1 shrink-0">
                <h2 className="text-base font-black text-[#09234B]">
                  {currentRx.doctorName}
                </h2>
                <p className="text-xs font-bold text-[#1672B9]">
                  {currentRx.doctorSpecialty}
                </p>
                <p className="text-[11px] font-mono font-semibold text-slate-600">
                  Reg. No: <strong className="text-slate-900">{currentRx.doctorLicense}</strong>
                </p>
                <p className="text-xs font-bold text-slate-800 pt-1">
                  Date: <span className="text-[#09234B]">{currentRx.date}</span>
                </p>
              </div>
            </div>

            {/* 2. Patient Header Row (Name | Age | Sex | ID | Ref) */}
            <div className="bg-[#EAF3FC]/75 rounded-2xl p-4 border border-[#1672B9]/25 grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
              <div className="sm:col-span-2">
                <span className="text-[10px] uppercase font-bold text-slate-500 block tracking-wider">Patient Name</span>
                <strong className="text-[#09234B] font-extrabold text-sm">{currentRx.patientName}</strong>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-500 block tracking-wider">Age</span>
                <strong className="text-slate-900 font-bold">{currentRx.patientAge} yrs</strong>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-500 block tracking-wider">Sex / Gender</span>
                <strong className="text-slate-900 font-bold">{currentRx.patientGender || 'Adult'}</strong>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-500 block tracking-wider">Patient ID / Ref</span>
                <span className="font-mono text-slate-800 font-bold block">{currentRx.patientId}</span>
                <span className="font-mono text-[10px] text-slate-500">{currentRx.appointmentId}</span>
              </div>
            </div>

            {/* 3. Chief Complaints & Diagnosis */}
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-2.5">
              {(chiefComplaints || currentRx.chiefComplaints) && (
                <div>
                  <span className="text-[10px] uppercase font-extrabold text-slate-500 tracking-wider block">
                    Chief Complaints:
                  </span>
                  <p className="text-xs font-semibold text-slate-800 uppercase">
                    {chiefComplaints || currentRx.chiefComplaints}
                  </p>
                </div>
              )}
              <div>
                <span className="text-[10px] uppercase font-extrabold text-slate-500 tracking-wider block">
                  Diagnosis:
                </span>
                <p className="text-xs font-black text-[#09234B] uppercase">
                  {diagnosis || currentRx.clinicalDiagnosis || 'ICD-10 F63.89 Compulsive Smartphone Dependency; G47.20 Circadian Sleep Phase Delay'}
                </p>
              </div>
            </div>

            {/* 4. Structured Hospital Prescription Table */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <div className="flex items-center gap-2">
                  <span className="font-serif text-2xl font-black text-[#09234B]">℞</span>
                  <h3 className="text-sm font-black uppercase tracking-wider text-[#09234B]">
                    Prescription
                  </h3>
                </div>
                <span className="text-[10px] font-bold text-[#1672B9] bg-[#EAF3FC] px-2.5 py-0.5 rounded-full border border-[#1672B9]/20 print:hidden">
                  {normalizedMeds.length} {normalizedMeds.length === 1 ? 'Medicine' : 'Medicines'}
                </span>
              </div>

              {normalizedMeds.length > 0 ? (
                <div className="rounded-xl border border-slate-300 overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-[#DCE8F5] text-[#09234B] font-extrabold uppercase text-[10px] tracking-wider border-b border-slate-300">
                      <tr>
                        <th className="py-2.5 px-2.5 border-r border-slate-200 w-10 text-center">S.No</th>
                        <th className="py-2.5 px-3 border-r border-slate-200">Medicine Name</th>
                        <th className="py-2.5 px-2.5 border-r border-slate-200 text-center">Type of Med</th>
                        <th className="py-2.5 px-2 border-r border-slate-200 text-center w-10">M</th>
                        <th className="py-2.5 px-2 border-r border-slate-200 text-center w-10">A</th>
                        <th className="py-2.5 px-2 border-r border-slate-200 text-center w-10">E</th>
                        <th className="py-2.5 px-2 border-r border-slate-200 text-center w-10">N</th>
                        <th className="py-2.5 px-2.5 border-r border-slate-200 text-center">Duration</th>
                        <th className="py-2.5 px-2.5 text-center w-12">Qty</th>
                        {canEdit && (
                          <th className="py-2.5 px-2 text-right print:hidden">Del</th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-slate-900">
                      {normalizedMeds.map((m, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-2.5 px-2.5 border-r border-slate-200 text-center font-bold text-slate-600 align-top">
                            {idx + 1}
                          </td>
                          <td className="py-2.5 px-3 border-r border-slate-200 align-top">
                            <span className="font-extrabold text-[#09234B] uppercase block text-[11px]">
                              {m.name}
                            </span>
                            <span className="text-[11px] font-semibold text-slate-700 block mt-0.5">
                              {m.foodTiming}
                              {m.instructions && m.instructions.toLowerCase() !== m.foodTiming.toLowerCase()
                                ? ` · ${m.instructions}`
                                : ''}
                            </span>
                            {canEdit && (
                              <div className="flex flex-wrap gap-1 mt-1 print:hidden">
                                {['Before food', 'After food', 'With food', 'As needed (SOS)'].map((ft) => (
                                  <button
                                    key={ft}
                                    type="button"
                                    onClick={() => handleUpdateMedField(idx, { foodTiming: ft })}
                                    className={`text-[9px] px-1.5 py-0.2 rounded border font-bold cursor-pointer ${
                                      m.foodTiming === ft
                                        ? 'bg-[#09234B] text-white border-[#09234B]'
                                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                                    }`}
                                  >
                                    {ft}
                                  </button>
                                ))}
                              </div>
                            )}
                          </td>
                          <td className="py-2.5 px-2.5 border-r border-slate-200 text-center font-semibold text-slate-800 align-top">
                            {m.medType}
                          </td>
                          <td className="py-2.5 px-2 border-r border-slate-200 text-center font-mono font-extrabold text-slate-900 align-top">
                            {m.morningDose}
                          </td>
                          <td className="py-2.5 px-2 border-r border-slate-200 text-center font-mono font-extrabold text-slate-900 align-top">
                            {m.afternoonDose}
                          </td>
                          <td className="py-2.5 px-2 border-r border-slate-200 text-center font-mono font-extrabold text-slate-900 align-top">
                            {m.eveningDose}
                          </td>
                          <td className="py-2.5 px-2 border-r border-slate-200 text-center font-mono font-extrabold text-slate-900 align-top">
                            {m.nightDose}
                          </td>
                          <td className="py-2.5 px-2.5 border-r border-slate-200 text-center font-bold text-[#1672B9] align-top">
                            <span>{m.duration}</span>
                            {canEdit && (
                              <div className="flex justify-center gap-1 flex-wrap print:hidden pt-1">
                                {['5d', '7d', '14d', '21d', '30d'].map((d) => (
                                  <button
                                    key={d}
                                    type="button"
                                    onClick={() => handleUpdateMedField(idx, { duration: d.replace('d', ' Days') })}
                                    className="text-[9px] px-1 rounded border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 font-mono cursor-pointer"
                                  >
                                    {d}
                                  </button>
                                ))}
                              </div>
                            )}
                          </td>
                          <td className="py-2.5 px-2.5 text-center font-mono font-black text-[#09234B] align-top">
                            {m.totalQty}
                          </td>
                          {canEdit && (
                            <td className="py-2.5 px-2 text-right print:hidden align-top">
                              <button
                                type="button"
                                onClick={() => handleRemoveMedication(idx)}
                                className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 p-1 rounded-lg transition cursor-pointer"
                                title="Delete medicine from prescription"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-center">
                  <p className="text-slate-500 text-xs font-medium">No pharmacological medications currently prescribed.</p>
                </div>
              )}

              {/* Legend directly below Prescription Table */}
              <div className="flex justify-end text-[10px] font-bold text-slate-600 pr-1">
                <span>M = Morning &nbsp;&middot;&nbsp; A = Afternoon &nbsp;&middot;&nbsp; E = Evening &nbsp;&middot;&nbsp; N = Night</span>
              </div>

              {/* Inline Add Medicine Bar on Modal (Doctor only, Hidden on Print) */}
              {canEdit && (
                <div className="print:hidden rounded-2xl bg-[#EAF3FC]/60 border border-[#1672B9]/20 p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#1672B9] flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" /> Quick Add Medicine (Hospital Rx Format):
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {[
                        { name: 'MELATONIN 3MG', medType: 'Tablets', morningDose: '0', afternoonDose: '0', eveningDose: '0', nightDose: '1', foodTiming: 'After food', totalQty: '21', duration: '21 Days', instructions: 'Take 45 mins before sleep' },
                        { name: 'L-THEANINE 200MG', medType: 'Capsule', morningDose: '1', afternoonDose: '0', eveningDose: '0', nightDose: '1', foodTiming: 'Before food', totalQty: '60', duration: '30 Days', instructions: 'Supports calm focus' },
                        { name: 'VITAMIN D3 2000 IU', medType: 'Tablets', morningDose: '1', afternoonDose: '0', eveningDose: '0', nightDose: '0', foodTiming: 'After food', totalQty: '30', duration: '30 Days', instructions: 'After breakfast' }
                      ].map((q, qi) => (
                        <button
                          key={qi}
                          type="button"
                          onClick={() => handleFastAddMedication(q)}
                          className="px-2 py-0.5 rounded-lg bg-white hover:bg-[#1672B9] hover:text-white border border-slate-200 text-[10px] font-bold text-slate-700 cursor-pointer"
                        >
                          + {q.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-9 gap-1.5 items-end">
                    <div className="col-span-2">
                      <label className="text-[9px] font-bold text-slate-500 block">Medicine Name</label>
                      <input
                        type="text"
                        placeholder="e.g. TAB ZERODOL SP"
                        value={newMedName}
                        onChange={(e) => setNewMedName(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 p-1.5 text-xs bg-white font-semibold"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 block">Type</label>
                      <select
                        value={newMedType}
                        onChange={(e) => setNewMedType(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 p-1.5 text-xs bg-white"
                      >
                        {MED_TYPE_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 block text-center">M</label>
                      <input type="text" value={newMedM} onChange={(e) => setNewMedM(e.target.value)} className="w-full text-center rounded-lg border border-slate-300 p-1.5 text-xs bg-white font-mono font-bold" />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 block text-center">A</label>
                      <input type="text" value={newMedA} onChange={(e) => setNewMedA(e.target.value)} className="w-full text-center rounded-lg border border-slate-300 p-1.5 text-xs bg-white font-mono font-bold" />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 block text-center">E</label>
                      <input type="text" value={newMedE} onChange={(e) => setNewMedE(e.target.value)} className="w-full text-center rounded-lg border border-slate-300 p-1.5 text-xs bg-white font-mono font-bold" />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 block text-center">N</label>
                      <input type="text" value={newMedN} onChange={(e) => setNewMedN(e.target.value)} className="w-full text-center rounded-lg border border-slate-300 p-1.5 text-xs bg-white font-mono font-bold" />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 block">Duration</label>
                      <input type="text" value={newMedDuration} onChange={(e) => setNewMedDuration(e.target.value)} className="w-full rounded-lg border border-slate-300 p-1.5 text-xs bg-white font-mono font-bold" />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 block text-center">Qty</label>
                      <input
                        type="text"
                        value={newMedQty}
                        onChange={(e) => { setNewMedQtyManual(true); setNewMedQty(e.target.value); }}
                        className="w-full text-center rounded-lg border border-slate-300 p-1.5 text-xs bg-white font-mono font-black"
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 items-center">
                    <select
                      value={newMedFoodTiming}
                      onChange={(e) => setNewMedFoodTiming(e.target.value)}
                      className="rounded-lg border border-slate-300 p-1.5 text-xs bg-white font-semibold"
                    >
                      {FOOD_TIMING_OPTIONS.map((ft) => <option key={ft} value={ft}>{ft}</option>)}
                    </select>
                    <input
                      type="text"
                      placeholder="Optional note (e.g. Thin layer on site)"
                      value={newMedInstructions}
                      onChange={(e) => setNewMedInstructions(e.target.value)}
                      className="flex-1 rounded-lg border border-slate-300 p-1.5 text-xs bg-white"
                    />
                    <button
                      type="button"
                      onClick={handleAddMedication}
                      className="px-3.5 py-1.5 bg-[#1672B9] hover:bg-[#125ea0] text-white rounded-lg font-bold cursor-pointer text-xs flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* 5. Digital Therapeutics & Screen Hygiene Regimen */}
            {currentRx.digitalTherapeutics && currentRx.digitalTherapeutics.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 border-b border-slate-200 pb-1.5">
                  <Smartphone className="w-4 h-4 text-[#1672B9]" />
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-700">
                    Digital Behavioral Prescription &amp; Screen Curfew Protocols
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {currentRx.digitalTherapeutics.map((dt, idx) => (
                    <div key={idx} className="bg-[#EAF3FC]/50 rounded-2xl p-3.5 border border-[#1672B9]/20 space-y-1">
                      <strong className="text-[#1672B9] font-bold block">{dt.intervention}</strong>
                      <span className="text-[10px] font-mono text-slate-500 block">Schedule: {dt.schedule}</span>
                      <p className="text-[11px] text-slate-600 leading-relaxed">{dt.instructions}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 6. General Clinical Advice */}
            {currentRx.generalAdvice && currentRx.generalAdvice.length > 0 && (
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                  Physician Directives &amp; Safety Note:
                </span>
                <ul className="list-disc pl-5 space-y-1 text-slate-700 text-xs">
                  {currentRx.generalAdvice.map((adv, idx) => (
                    <li key={idx}>{adv}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* 7. Next Review Box & Official Doctor Sign-Off */}
            <div className="border-t-2 border-slate-200 pt-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border-2 border-[#09234B] bg-slate-50 text-xs font-black text-[#09234B]">
                  <Calendar className="w-4 h-4 text-[#1672B9]" />
                  <span>Next Review: {followUpDate || currentRx.nextFollowUp || 'After 2 weeks (14 Days)'}</span>
                </div>
                <p className="text-[10px] font-semibold text-slate-600 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-600" />
                  In case of any adverse drug reaction or emergency, please report immediately or call Tele-MANAS (14416).
                </p>
              </div>

              {/* Cryptographic Signature Box */}
              <div className="border border-slate-300 rounded-2xl p-4 bg-slate-50/80 text-center space-y-1 min-w-[230px]">
                <div className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Digitally Signed E-Rx</span>
                </div>
                <div className="font-serif italic text-base font-black text-[#09234B] border-b border-slate-200 pb-1">
                  {currentRx.doctorName}
                </div>
                <p className="text-[10px] font-bold text-slate-700">
                  {currentRx.doctorSpecialty} &bull; Reg: {currentRx.doctorLicense}
                </p>
                <p className="text-[9px] font-mono text-slate-400 leading-tight">
                  {currentRx.digitalSignature || `SIG_${currentRx.doctorLicense}`}<br />
                  {currentRx.signedAt ? new Date(currentRx.signedAt).toLocaleString() : new Date().toLocaleString()}
                </p>
              </div>
            </div>

          </div>
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex items-center justify-between shrink-0 print:hidden">
          <span className="text-[11px] text-slate-500 font-medium flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#1672B9]" />
            Official Medical E-Prescription valid under India National Digital Health Mission &amp; IT Act 2000
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => printElementDocument('printable-rx-sheet', `Prescription_${currentRx.rxNumber}`)}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold transition text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
            <button
              type="button"
              onClick={() => downloadPrescriptionPdf({
                ...currentRx,
                doctorHospitalClinic: hospitalName || currentRx.doctorHospitalClinic,
                hospitalAddress: hospitalAddress || currentRx.hospitalAddress,
                chiefComplaints: chiefComplaints || currentRx.chiefComplaints,
                clinicalDiagnosis: diagnosis || currentRx.clinicalDiagnosis,
                nextFollowUp: followUpDate || currentRx.nextFollowUp,
                medications: normalizedMeds
              })}
              className="px-4 py-2 rounded-xl bg-[#1672B9] hover:bg-[#125ea0] text-white font-bold transition text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold transition text-xs cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
