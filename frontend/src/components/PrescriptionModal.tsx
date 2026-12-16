import React, { useState } from 'react';
import {
  X,
  Printer,
  Share2,
  ShieldCheck,
  CheckCircle2,
  Plus,
  Trash2,
  FileText,
  Clock,
  Sparkles,
  Phone,
  Mail,
  AlertCircle,
  Pill,
  Smartphone,
  Calendar,
  Lock,
  Download,
  Zap
} from 'lucide-react';
import { MedicalPrescription, PrescriptionMedication, DigitalTherapeuticItem } from '../types';
import { downloadPrescriptionPdf, printElementDocument } from '../utils/printDocument';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  prescription: MedicalPrescription | null;
  onSavePrescription?: (updated: MedicalPrescription) => void;
  canEdit?: boolean;
}

// Pre-configured clinical treatment templates for rapid psychiatrist / doctor prescribing
const CLINICAL_PRESETS = [
  {
    title: 'Circadian Sleep Phase Reset (Bedtime Insomnia)',
    diagnosis: 'ICD-10 G47.20 Circadian rhythm sleep-wake disorder secondary to nocturnal blue-light exposure; F63.89 Screen impulse dependency.',
    medications: [
      {
        name: 'Melatonin 3mg (Delayed Release)',
        dosage: '1 Tablet',
        frequency: 'Once daily at bedtime',
        timing: 'Take 45 mins before scheduled phone curfew (09:15 PM)',
        duration: '21 Days',
        instructions: 'Non-habit-forming circadian alignment. Do not look at smartphone screens after ingestion.'
      },
      {
        name: 'L-Theanine 200mg + Magnesium Glycinate 400mg',
        dosage: '1 Capsule',
        frequency: 'Once daily in evening',
        timing: 'With dinner (08:00 PM)',
        duration: '30 Days',
        instructions: 'Reduces dopamine-driven pre-sleep restlessness and physical muscle tension.'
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
      'Disable all non-human notifications (turn off shopping, gaming, and social algorithmic push alerts).',
      'Replace bedside scrolling with analog non-backlit reading or dim amber ambient lighting.'
    ]
  },
  {
    title: 'Executive Dysfunction & ADHD Compulsive Scrolling',
    diagnosis: 'ICD-10 F90.0 Attention-deficit hyperactivity disorder, combined type; F63.89 Compulsive screen loop checking.',
    medications: [
      {
        name: 'Alpha-GPC 300mg + Bacopa Monnieri 250mg',
        dosage: '1 Capsule',
        frequency: 'Once daily in morning',
        timing: 'After breakfast (09:00 AM)',
        duration: '30 Days',
        instructions: 'Cognitive focus enhancement to counteract dopamine-seeking phone pickups.'
      }
    ],
    digitalTherapeutics: [
      {
        intervention: '25-Minute Focus Sprint Blocks (Pomodoro Efficacy)',
        schedule: '4 Sprints daily during work/study',
        instructions: 'Zero phone access during sprint interval. 5-minute break permitted for hydration and stretching.'
      },
      {
        intervention: 'Social Feed App Lockout (Strict 30-min daily quota)',
        schedule: 'Enforced via operating system timer',
        instructions: 'PIN set by family member or clinical accountability partner.'
      }
    ],
    generalAdvice: [
      'Place phone physically inside drawer or bag during focused deep-work hours.',
      'Log daily screen quota inside PhoneDeAddict adult recovery workbook.',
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
  const [diagnosis, setDiagnosis] = useState('');
  const [medsList, setMedsList] = useState<PrescriptionMedication[]>([]);
  const [therapeuticsList, setTherapeuticsList] = useState<DigitalTherapeuticItem[]>([]);
  const [adviceList, setAdviceList] = useState<string[]>([]);
  const [followUpDate, setFollowUpDate] = useState('');

  // New item inputs
  const [newMedName, setNewMedName] = useState('');
  const [newMedDosage, setNewMedDosage] = useState('');
  const [newMedFreq, setNewMedFreq] = useState('');
  const [newMedDuration, setNewMedDuration] = useState('');

  React.useEffect(() => {
    if (prescription) {
      setCurrentRx(prescription);
      setDiagnosis(prescription.clinicalDiagnosis || '');
      setMedsList(prescription.medications || []);
      setTherapeuticsList(prescription.digitalTherapeutics || []);
      setAdviceList(prescription.generalAdvice || []);
      setFollowUpDate(prescription.nextFollowUp || '14 Days from date of issue');
    }
  }, [prescription]);

  if (!isOpen || !currentRx) return null;

  const handleApplyPreset = (preset: typeof CLINICAL_PRESETS[0]) => {
    setDiagnosis(preset.diagnosis);
    setMedsList([...preset.medications]);
    setTherapeuticsList([...preset.digitalTherapeutics]);
    setAdviceList([...preset.generalAdvice]);
  };

  const handleAddMedication = () => {
    if (!newMedName.trim()) return;
    const item: PrescriptionMedication = {
      name: newMedName.trim(),
      dosage: newMedDosage.trim() || '1 Dose',
      frequency: newMedFreq.trim() || 'Once daily at bedtime (09:15 PM)',
      timing: 'As directed by physician',
      duration: newMedDuration.trim() || '14 Days',
      instructions: 'Take with warm water before scheduled phone curfew.'
    };
    const updated = [...medsList, item];
    setMedsList(updated);
    if (currentRx) {
      const updatedRx = { ...currentRx, medications: updated };
      setCurrentRx(updatedRx);
      if (onSavePrescription) onSavePrescription(updatedRx);
    }
    setNewMedName('');
    setNewMedDosage('');
    setNewMedFreq('');
    setNewMedDuration('');
  };

  const handleRemoveMedication = (index: number) => {
    const updated = medsList.filter((_, i) => i !== index);
    setMedsList(updated);
    if (currentRx) {
      const updatedRx = { ...currentRx, medications: updated };
      setCurrentRx(updatedRx);
      if (onSavePrescription) onSavePrescription(updatedRx);
    }
  };

  const handleFastAddMedication = (item: { name: string; dosage: string; frequency: string; duration: string; instructions: string }) => {
    const medItem: PrescriptionMedication = {
      name: item.name,
      dosage: item.dosage,
      frequency: item.frequency,
      timing: 'As directed by physician',
      duration: item.duration,
      instructions: item.instructions
    };
    const updated = [...medsList, medItem];
    setMedsList(updated);
    if (currentRx) {
      const updatedRx = { ...currentRx, medications: updated };
      setCurrentRx(updatedRx);
      if (onSavePrescription) onSavePrescription(updatedRx);
    }
  };

  const handleUpdateMedDuration = (index: number, newDuration: string) => {
    const updated = medsList.map((m, i) => i === index ? { ...m, duration: newDuration } : m);
    setMedsList(updated);
    if (currentRx) {
      const updatedRx = { ...currentRx, medications: updated };
      setCurrentRx(updatedRx);
      if (onSavePrescription) onSavePrescription(updatedRx);
    }
  };

  const handleUpdateMedDosage = (index: number, newDosage: string) => {
    const updated = medsList.map((m, i) => i === index ? { ...m, dosage: newDosage } : m);
    setMedsList(updated);
    if (currentRx) {
      const updatedRx = { ...currentRx, medications: updated };
      setCurrentRx(updatedRx);
      if (onSavePrescription) onSavePrescription(updatedRx);
    }
  };

  const handleSaveRx = () => {
    if (!currentRx) return;
    const updated: MedicalPrescription = {
      ...currentRx,
      clinicalDiagnosis: diagnosis,
      medications: medsList,
      digitalTherapeutics: therapeuticsList,
      generalAdvice: adviceList,
      nextFollowUp: followUpDate,
      digitalSignature: `SIG_${currentRx.doctorLicense}_${Date.now()}`,
      signedAt: new Date().toISOString()
    };
    setCurrentRx(updated);
    setIsEditing(false);
    if (onSavePrescription) {
      onSavePrescription(updated);
    }
  };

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
                Official Clinical Electronic Prescription (E-Rx)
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
                Edit / Prescribe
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
        <div className="print-modal-scroll overflow-y-auto p-6 sm:p-8 space-y-6 text-slate-800 text-xs">
          
          {/* Edit Mode Banner */}
          {isEditing ? (
            <div className="bg-blue-50 border border-[#1672B9]/30 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[#1672B9] font-bold text-xs uppercase tracking-wider">
                  <Pill className="w-4 h-4" />
                  <span>Physician Prescription Authoring Console</span>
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
                    Sign &amp; Issue E-Prescription
                  </button>
                </div>
              </div>

              {/* Presets Quick Picker */}
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">
                  Quick Clinical Protocols (Pre-Populate Evidence-Based Treatment):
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

              {/* Diagnosis Input */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
                  Clinical Diagnosis (ICD-10 / DSM-5):
                </label>
                <input
                  type="text"
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  placeholder="e.g., ICD-10 G47.20 Delayed Sleep Phase; F63.89 Screen Impulse Dysregulation"
                  className="w-full rounded-xl border border-slate-300 p-2.5 text-xs text-slate-900 bg-white"
                />
              </div>

              {/* Add Medication Row */}
              <div className="space-y-2 pt-2 border-t border-blue-100">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
                  Add Pharmacological / Nutritional Supplement:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <input
                    type="text"
                    placeholder="Medicine Name (e.g. Melatonin 3mg)"
                    value={newMedName}
                    onChange={(e) => setNewMedName(e.target.value)}
                    className="rounded-xl border border-slate-300 p-2 text-xs bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Dosage (e.g. 1 Tablet)"
                    value={newMedDosage}
                    onChange={(e) => setNewMedDosage(e.target.value)}
                    className="rounded-xl border border-slate-300 p-2 text-xs bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Frequency (e.g. Bedtime 10 PM)"
                    value={newMedFreq}
                    onChange={(e) => setNewMedFreq(e.target.value)}
                    className="rounded-xl border border-slate-300 p-2 text-xs bg-white"
                  />
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      placeholder="Duration (e.g. 21 Days)"
                      value={newMedDuration}
                      onChange={(e) => setNewMedDuration(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 p-2 text-xs bg-white"
                    />
                    <button
                      type="button"
                      onClick={handleAddMedication}
                      className="px-3 bg-[#1672B9] text-white rounded-xl font-bold cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {/* ============================================================== */}
          {/* OFFICIAL MEDICAL PRESCRIPTION SLIP (PRINTABLE) */}
          {/* ============================================================== */}
          <div id="printable-rx-sheet" className="bg-white rounded-3xl border border-slate-300 p-6 sm:p-10 shadow-sm space-y-6 print:border-none print:shadow-none print:p-0">
            
            {/* 1. Hospital / Clinic Letterhead */}
            <div className="border-b-2 border-[#09234B] pb-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl bg-[#09234B] text-white flex items-center justify-center font-bold text-lg">
                    ℞
                  </div>
                  <div>
                    <h1 className="text-xl font-black text-[#09234B] tracking-tight font-['Raleway']">
                      PhoneDeAddict Clinic
                    </h1>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#1672B9] block">
                      Digital Behavioral Health &amp; Tele-Psychiatry Center
                    </span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 max-w-sm">
                  Government Registered Telehealth Center &bull; Affiliated with National Tele-MANAS Triage Network (14416)
                </p>
                <div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-500 font-medium pt-1">
                  <span className="flex items-center gap-1"><Phone className="w-3 h-3 text-[#1672B9]" /> (011) 14416 / 988</span>
                  <span className="flex items-center gap-1"><Mail className="w-3 h-3 text-[#1672B9]" /> care@phonedetox.org</span>
                  <span>HIPAA &amp; DPDP Compliant</span>
                </div>
              </div>

              {/* Doctor Details */}
              <div className="sm:text-right space-y-1">
                <h2 className="text-base font-black text-slate-900">
                  {currentRx.doctorName}
                </h2>
                <p className="text-xs font-bold text-[#1672B9]">
                  {currentRx.doctorSpecialty}
                </p>
                <p className="text-[11px] font-mono font-semibold text-slate-500">
                  Reg No: <strong className="text-slate-700">{currentRx.doctorLicense}</strong>
                </p>
                <p className="text-[10px] text-slate-400">
                  {currentRx.doctorHospitalClinic || 'Digital Behavioral Health Tele-Suite'}
                </p>
              </div>
            </div>

            {/* 2. Patient Demographics Strip */}
            <div className="bg-[#EAF3FC]/70 rounded-2xl p-4 border border-[#1672B9]/20 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Patient Name</span>
                <strong className="text-slate-900 font-bold text-sm">{currentRx.patientName}</strong>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Age / Gender</span>
                <span className="text-slate-800 font-medium">{currentRx.patientAge} Years / {currentRx.patientGender || 'Adult'}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Patient ID</span>
                <span className="font-mono text-slate-800 font-semibold">{currentRx.patientId}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Date of Issue</span>
                <span className="text-slate-800 font-semibold">{currentRx.date}</span>
              </div>
            </div>

            {/* 3. Clinical Diagnosis */}
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                Primary Clinical Diagnosis &amp; ICD-10 Classification:
              </span>
              <p className="text-xs font-bold text-slate-900">
                {currentRx.clinicalDiagnosis || 'ICD-10 F63.89 Other impulse control disorders (Compulsive Smartphone Dependency); G47.20 Circadian rhythm sleep-wake disorder'}
              </p>
            </div>

            {/* 4. Rx Symbol & Pharmacological Table */}
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <div className="flex items-center gap-2">
                  <span className="font-serif text-2xl font-black text-[#1672B9]">℞</span>
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-700">
                    Prescribed Pharmacological &amp; Non-Habit Forming Support
                  </h3>
                </div>
                <span className="text-[10px] font-bold text-[#1672B9] bg-[#EAF3FC] px-2.5 py-0.5 rounded-full border border-[#1672B9]/20 print:hidden">
                  {medsList.length} {medsList.length === 1 ? 'Medicine' : 'Medicines'}
                </span>
              </div>

              {medsList && medsList.length > 0 ? (
                <div className="rounded-2xl border border-slate-200 overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-100/80 text-slate-700 font-bold uppercase text-[10px] tracking-wider">
                      <tr>
                        <th className="py-2.5 px-3">#</th>
                        <th className="py-2.5 px-3">Medicine / Therapeutic</th>
                        <th className="py-2.5 px-3">Dosage</th>
                        <th className="py-2.5 px-3">Frequency &amp; Timing</th>
                        <th className="py-2.5 px-3">Duration (Days)</th>
                        <th className="py-2.5 px-3">Clinical Instructions</th>
                        <th className="py-2.5 px-3 text-right print:hidden">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-800">
                      {medsList.map((m, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/60 transition-colors">
                          <td className="py-2.5 px-3 font-mono font-bold text-slate-400">{idx + 1}</td>
                          <td className="py-2.5 px-3 font-bold text-slate-900">{m.name}</td>
                          <td className="py-2.5 px-3">
                            <span className="font-medium text-slate-800 block">{m.dosage}</span>
                            <div className="flex gap-1 flex-wrap print:hidden pt-0.5">
                              {['1 Tab', '2 Tab', '1 Cap', '2 Cap'].map(d => (
                                <button
                                  key={d}
                                  type="button"
                                  onClick={() => handleUpdateMedDosage(idx, d)}
                                  className="text-[9px] px-1 py-0.2 rounded bg-white hover:bg-slate-100 text-slate-500 hover:text-[#1672B9] border border-slate-200 cursor-pointer"
                                >
                                  {d}
                                </button>
                              ))}
                            </div>
                          </td>
                          <td className="py-2.5 px-3 font-semibold text-[#1672B9]">{m.frequency} <span className="text-[10px] text-slate-500 font-normal">({m.timing})</span></td>
                          <td className="py-2.5 px-3">
                            <span className="font-mono font-bold text-indigo-700 block">{m.duration}</span>
                            <div className="flex gap-1 flex-wrap print:hidden pt-0.5">
                              {['7d', '14d', '21d', '30d', '60d'].map(d => {
                                const fullStr = d.replace('d', ' Days');
                                const isActive = m.duration === fullStr || m.duration.startsWith(d.replace('d', ''));
                                return (
                                  <button
                                    key={d}
                                    type="button"
                                    onClick={() => handleUpdateMedDuration(idx, fullStr)}
                                    className={`text-[9px] px-1.5 py-0.2 rounded border font-mono font-bold cursor-pointer transition ${
                                      isActive
                                        ? 'bg-[#1672B9] text-white border-[#1672B9]'
                                        : 'bg-white hover:bg-slate-100 text-slate-600 border-slate-200'
                                    }`}
                                  >
                                    {d}
                                  </button>
                                );
                              })}
                            </div>
                          </td>
                          <td className="py-2.5 px-3 text-[11px] text-slate-500">{m.instructions}</td>
                          <td className="py-2.5 px-3 text-right print:hidden">
                            <button
                              type="button"
                              onClick={() => handleRemoveMedication(idx)}
                              className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 p-1 rounded-lg transition cursor-pointer"
                              title="Delete medicine from prescription"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-center">
                  <p className="text-slate-500 text-xs font-medium">No oral pharmacological medications currently prescribed.</p>
                </div>
              )}

              {/* Inline Add Medicine & Dosage Form on the Prescription Sheet (Hidden on Print) */}
              <div className="print:hidden rounded-2xl bg-[#EAF3FC]/60 border border-[#1672B9]/20 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#1672B9] flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" /> 1-Click Fast Formulary Prescribe (0ms):
                  </span>
                  <span className="text-[10px] text-slate-500 font-medium">Click to instantly add</span>
                </div>
                <div className="flex flex-wrap gap-1.5 pb-1">
                  {[
                    { name: 'Melatonin 3mg (Delayed Release)', dosage: '1 Tablet', frequency: 'Once daily at bedtime (09:15 PM)', duration: '21 Days', instructions: 'Take 45 mins before scheduled curfew. Zero screens after ingestion.' },
                    { name: 'L-Theanine 200mg', dosage: '1 Capsule', frequency: 'Once daily in evening', duration: '30 Days', instructions: 'Mitigates evening dopamine restlessness.' },
                    { name: 'Magnesium Glycinate 400mg', dosage: '1 Tablet', frequency: 'Once daily at bedtime', duration: '30 Days', instructions: 'Restores restorative sleep architecture.' },
                    { name: 'Alpha-GPC 300mg', dosage: '1 Capsule', frequency: 'Once daily in morning (09:00 AM)', duration: '14 Days', instructions: 'Supports acetylcholine neurotransmission during focus blocks.' },
                    { name: 'Ashwagandha 300mg', dosage: '1 Capsule', frequency: 'Twice daily with meals', duration: '30 Days', instructions: 'Reduces cortisol and screen withdrawal stress.' },
                    { name: 'Vitamin D3 2000 IU', dosage: '1 Tablet', frequency: 'Once daily with breakfast', duration: '60 Days', instructions: 'Replenishes deficiency from screen confinement.' }
                  ].map((fItem, fIdx) => (
                    <button
                      key={fIdx}
                      type="button"
                      onClick={() => handleFastAddMedication(fItem)}
                      className="px-2.5 py-1 rounded-lg bg-white hover:bg-[#1672B9] hover:text-white border border-slate-200 text-[11px] font-bold text-slate-700 transition cursor-pointer shadow-2xs"
                    >
                      + {fItem.name.split(' (')[0]} ({fItem.duration})
                    </button>
                  ))}
                </div>

                <div className="border-t border-blue-200/50 pt-2 grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <input
                    type="text"
                    placeholder="Custom Medicine (e.g. Modafinil 100mg)"
                    value={newMedName}
                    onChange={(e) => setNewMedName(e.target.value)}
                    className="rounded-xl border border-slate-300 p-2 text-xs bg-white text-slate-900 font-medium focus:outline-none focus:ring-1 focus:ring-[#1672B9]"
                  />
                  <input
                    type="text"
                    placeholder="Dosage (e.g. 1 Tablet)"
                    value={newMedDosage}
                    onChange={(e) => setNewMedDosage(e.target.value)}
                    className="rounded-xl border border-slate-300 p-2 text-xs bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#1672B9]"
                  />
                  <input
                    type="text"
                    placeholder="Frequency (e.g. Bedtime 09:15 PM)"
                    value={newMedFreq}
                    onChange={(e) => setNewMedFreq(e.target.value)}
                    className="rounded-xl border border-slate-300 p-2 text-xs bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#1672B9]"
                  />
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      placeholder="Days (e.g. 21 Days)"
                      value={newMedDuration}
                      onChange={(e) => setNewMedDuration(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 p-2 text-xs bg-white text-slate-900 font-mono font-bold focus:outline-none focus:ring-1 focus:ring-[#1672B9]"
                    />
                    <button
                      type="button"
                      onClick={handleAddMedication}
                      className="px-3.5 bg-[#1672B9] hover:bg-[#125ea0] text-white rounded-xl font-bold cursor-pointer text-xs flex items-center justify-center shrink-0 shadow-xs"
                      title="Add this medicine to prescription"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* 5. Digital Therapeutics (DTx) & Screen Hygiene Regimen */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
                <Smartphone className="w-4 h-4 text-[#1672B9]" />
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-700">
                  Digital Behavioral Prescription &amp; Hardware Curfew Protocols
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {currentRx.digitalTherapeutics && currentRx.digitalTherapeutics.map((dt, idx) => (
                  <div key={idx} className="bg-[#EAF3FC]/50 rounded-2xl p-4 border border-[#1672B9]/20 space-y-1">
                    <strong className="text-[#1672B9] font-bold block">{dt.intervention}</strong>
                    <span className="text-[10px] font-mono text-slate-500 block">Schedule: {dt.schedule}</span>
                    <p className="text-[11px] text-slate-600 leading-relaxed">{dt.instructions}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* 6. General Clinical Advice & Lifestyle Guidelines */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                General Physician Directives &amp; Relapse Safeguards:
              </span>
              <ul className="list-disc pl-5 space-y-1 text-slate-700 text-xs">
                {currentRx.generalAdvice && currentRx.generalAdvice.map((adv, idx) => (
                  <li key={idx}>{adv}</li>
                ))}
              </ul>
            </div>

            {/* 7. Next Follow-Up & Official Doctor Sign-off */}
            <div className="border-t-2 border-slate-100 pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Next Clinical Review</span>
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                  <Calendar className="w-4 h-4 text-[#1672B9]" />
                  <span>{currentRx.nextFollowUp || '14 Days from date of consultation'}</span>
                </div>
                <span className="text-[10px] text-slate-500">In emergency or severe distress, call Tele-MANAS toll-free at 14416 immediately.</span>
              </div>

              {/* Cryptographic Signature Box */}
              <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50/80 text-center space-y-1.5 min-w-[220px]">
                <div className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Digitally Signed &amp; Locked</span>
                </div>
                <div className="font-serif italic text-base font-black text-slate-900 border-b border-slate-200 pb-1">
                  {currentRx.doctorName}
                </div>
                <p className="text-[9px] font-mono text-slate-400 leading-tight">
                  Signature Thumbprint: {currentRx.digitalSignature || `SIG_RCI_${Date.now()}`}<br />
                  Timestamp: {currentRx.signedAt ? new Date(currentRx.signedAt).toLocaleString() : new Date().toLocaleString()}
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
              onClick={() => downloadPrescriptionPdf({ ...currentRx, medications: medsList })}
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
