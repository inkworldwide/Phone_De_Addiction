import React, { useState, useEffect } from 'react';
import { 
  X, 
  ShieldCheck, 
  Lock, 
  QrCode, 
  CreditCard, 
  Building2, 
  Banknote, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Copy, 
  Check, 
  Sparkles,
  ArrowRight,
  RefreshCw,
  HeartHandshake
} from 'lucide-react';
import { ApprovedPatientSchemeOption, MedicalInvoice, PaymentMethodType, PlatformVisibilitySettings } from '../types';
import { api, getStoredSession, getStoredPlatformVisibility } from '../api/client';
import { calculateSchemeCoverage, SCHEME_CATEGORY_META } from '../api/revenueUtils';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  doctorName?: string;
  doctorSpecialty?: string;
  doctorLicense?: string;
  patientName?: string;
  patientEmail?: string;
  patientPhone?: string;
  consultationFee?: number;
  visibilitySettings?: PlatformVisibilitySettings;
  onPaymentSuccess: (invoice: MedicalInvoice) => void;
}

export const PaymentGatewayModal: React.FC<Props> = ({
  isOpen,
  onClose,
  doctorName = 'Dr. Ananya Sharma',
  doctorSpecialty = 'Clinical Psychologist',
  doctorLicense = 'RCI-ND-2024-884',
  patientName = 'Aditya Verma',
  patientEmail = 'aditya.verma@example.com',
  patientPhone = '+91 98765 43210',
  consultationFee = 1500,
  visibilitySettings,
  onPaymentSuccess
}) => {
  const visibility = visibilitySettings || getStoredPlatformVisibility();

  // Approved Govt / NGO Care Schemes for the logged-in patient
  const [approvedSchemes, setApprovedSchemes] = useState<ApprovedPatientSchemeOption[]>([]);
  const [selectedApprovalId, setSelectedApprovalId] = useState<string>('');
  const [schemesLoading, setSchemesLoading] = useState(false);

  // Compute available visible methods
  const availableMethods = [
    ...(approvedSchemes.length > 0
      ? [{ id: 'Govt / NGO Scheme' as PaymentMethodType, label: 'Approved Scheme', icon: ShieldCheck, isFree: true }]
      : []),
    ...(visibility.showUpiPayment ? [{ id: 'UPI' as PaymentMethodType, label: 'UPI / QR', icon: QrCode }] : []),
    ...(visibility.showCardPayment ? [{ id: 'Card' as PaymentMethodType, label: 'Debit / Credit', icon: CreditCard }] : []),
    ...(visibility.showNetBankingPayment ? [{ id: 'NetBanking' as PaymentMethodType, label: 'Net Banking', icon: Building2 }] : []),
    ...(visibility.showCashPayment ? [{ id: 'Cash' as PaymentMethodType, label: 'Cash at Clinic', icon: Banknote }] : []),
    ...(visibility.showNgoFreeService ? [{ id: 'NGO Sponsored (Free)' as PaymentMethodType, label: 'NGO Free Service', icon: HeartHandshake, isFree: true }] : [])
  ];

  const defaultMethod = availableMethods.length > 0 ? availableMethods[0].id : 'UPI';
  const [method, setMethod] = useState<PaymentMethodType>(defaultMethod);
  const [processing, setProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);

  // NGO State
  const [ngoVoucher, setNgoVoucher] = useState(`${visibility.ngoVoucherPrefix || 'NGO-CARE-'}${Math.floor(1000 + Math.random() * 9000)}`);
  const [ngoCategory, setNgoCategory] = useState('student');

  // UPI State
  const [selectedUpiApp, setSelectedUpiApp] = useState<'gpay' | 'phonepe' | 'paytm' | 'bhim'>('gpay');
  const [upiId, setUpiId] = useState('patient@okhdfcbank');
  const [isUpiVerified, setIsUpiVerified] = useState(true);

  // Card State
  const [cardNumber, setCardNumber] = useState('4532 8920 1234 5678');
  const [cardHolder, setCardHolder] = useState(patientName);
  const [expiry, setExpiry] = useState('08/29');
  const [cvv, setCvv] = useState('842');
  const [saveCard, setSaveCard] = useState(true);

  // NetBanking State
  const [selectedBank, setSelectedBank] = useState('HDFC');

  // Cash State
  const [cashVoucherCode] = useState(`CSH-${Math.floor(100000 + Math.random() * 900000)}`);

  const selectedApprovedOption = approvedSchemes.find(s => s.approvalId === selectedApprovalId) || approvedSchemes[0];
  const isApprovedScheme = method === 'Govt / NGO Scheme' && Boolean(selectedApprovedOption);
  const isNgoFree = method === 'NGO Sponsored (Free)';
  const schemeCoverage = selectedApprovedOption
    ? calculateSchemeCoverage(selectedApprovedOption.scheme, consultationFee)
    : null;

  // Financial Calculations
  const effectivePayable = isApprovedScheme && schemeCoverage
    ? schemeCoverage.patientPayableAmount
    : isNgoFree
    ? 0
    : consultationFee;
  const subTotal = Math.round((effectivePayable / 1.18) * 100) / 100;
  const taxAmount = Math.round((effectivePayable - subTotal) * 100) / 100;
  const cgst = Math.round((taxAmount / 2) * 100) / 100;
  const sgst = Math.round((taxAmount / 2) * 100) / 100;

  useEffect(() => {
    if (!isOpen) return;
    const sess = getStoredSession();
    if (!sess?.token) {
      setApprovedSchemes([]);
      return;
    }
    setSchemesLoading(true);
    api
      .getMyApprovedSchemes(patientEmail || sess.email)
      .then((list) => {
        if (Array.isArray(list) && list.length > 0) {
          setApprovedSchemes(list);
          setSelectedApprovalId(list[0].approvalId);
          setMethod('Govt / NGO Scheme');
        } else {
          setApprovedSchemes([]);
          setSelectedApprovalId('');
        }
      })
      .catch(() => setApprovedSchemes([]))
      .finally(() => setSchemesLoading(false));
  }, [isOpen, patientEmail]);

  useEffect(() => {
    if (patientName) {
      setCardHolder(patientName);
    }
  }, [patientName]);

  useEffect(() => {
    // If current method is hidden by admin, select first available method
    if (!availableMethods.some(m => m.id === method) && availableMethods.length > 0) {
      setMethod(availableMethods[0].id);
    }
  }, [visibilitySettings]);

  if (!isOpen) return null;

  const handleCopyUpi = () => {
    navigator.clipboard.writeText('phonedetox@icici');
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, '').substring(0, 16);
    let formatted = val.match(/.{1,4}/g)?.join(' ') || val;
    setCardNumber(formatted);
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, '').substring(0, 4);
    if (val.length >= 2) {
      val = val.substring(0, 2) + '/' + val.substring(2);
    }
    setExpiry(val);
  };

  const executePayment = async () => {
    setProcessing(true);
    setProcessingStep(
      isApprovedScheme
        ? `Verifying ${selectedApprovedOption!.scheme.schemeCode} Beneficiary Authorization...`
        : isNgoFree
        ? 'Verifying NGO Beneficiary Care Grant...'
        : 'Connecting to Secure Payment Gateway...'
    );

    await new Promise(r => setTimeout(r, 600));
    setProcessingStep(
      isApprovedScheme
        ? `Applying ${selectedApprovedOption!.scheme.patientSubsidyPercent}% Care Scheme Subsidy & Settlement Shares...`
        : isNgoFree
        ? 'Authorizing 100% Care Subsidy with NGO Trust...'
        : method === 'UPI' 
        ? 'Authorizing UPI mandate with NPCI...' 
        : method === 'Card' 
        ? 'Verifying 3D-Secure OTP & Tokenizing Card...' 
        : method === 'NetBanking' 
        ? 'Connecting to Core Banking Gateway...' 
        : 'Generating Front-Desk Cash Collection Voucher...'
    );

    await new Promise(r => setTimeout(r, 800));
    setProcessingStep('Generating Official GST Tax Invoice...');

    await new Promise(r => setTimeout(r, 600));

    // Generate Invoice Record
    const randomInvNum = `INV-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const randomTxnId = isApprovedScheme
      ? `SCH-${selectedApprovedOption!.scheme.schemeCode}-${Math.floor(10000 + Math.random() * 90000)}`
      : isNgoFree
      ? `GRANT-NGO-${Math.floor(100000 + Math.random() * 900000)}`
      : method === 'Cash' 
      ? `CASH-REC-${Math.floor(100000 + Math.random() * 900000)}` 
      : `TXN-${Math.floor(10000000 + Math.random() * 90000000)}`;

    const newInvoice: MedicalInvoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber: randomInvNum,
      date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      appointmentId: `APPT-2026-${Math.floor(100 + Math.random() * 900)}`,
      patientName: patientName || 'Aditya Verma',
      patientId: `PAT-${Math.floor(10000 + Math.random() * 90000)}`,
      patientPhone: patientPhone || '+91 98765 43210',
      patientEmail: patientEmail || 'patient@phonedetox.org',
      doctorName,
      doctorSpecialty,
      doctorLicense,
      consultationFee: subTotal,
      digitalAssessmentFee: 0,
      subTotal: subTotal,
      cgst: cgst,
      sgst: sgst,
      totalAmount: effectivePayable,
      paymentMethod: method,
      transactionReference: randomTxnId,
      cashCounterSlip:
        method === 'Cash'
          ? cashVoucherCode
          : isApprovedScheme
          ? selectedApprovedOption!.beneficiaryIdNumber
          : isNgoFree
          ? ngoVoucher
          : undefined,
      status: 'PAID',
      ...(isApprovedScheme && selectedApprovedOption && schemeCoverage
        ? {
            schemeId: selectedApprovedOption.scheme.id,
            schemeCode: selectedApprovedOption.scheme.schemeCode,
            schemeName: selectedApprovedOption.scheme.name,
            schemeCategory: selectedApprovedOption.scheme.category,
            beneficiaryIdNumber: selectedApprovedOption.beneficiaryIdNumber,
            patientSubsidyPercent: selectedApprovedOption.scheme.patientSubsidyPercent,
            sponsorPaymentPercent: selectedApprovedOption.scheme.sponsorPaymentPercent,
            sponsorCoveredAmount: schemeCoverage.sponsorCoveredAmount,
            schemeShareRates: {
              doctorSharePercent: selectedApprovedOption.scheme.doctorSharePercent,
              hospitalSharePercent: selectedApprovedOption.scheme.hospitalSharePercent,
              diagnosticCentreSharePercent: selectedApprovedOption.scheme.diagnosticCentreSharePercent,
              platformFeePercent: selectedApprovedOption.scheme.platformFeePercent
            }
          }
        : {})
    };

    setProcessing(false);
    onPaymentSuccess(newInvoice);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
        
        {/* Top Header */}
        <div className="bg-[#262F36] text-white px-6 py-4 flex items-center justify-between border-b-4 border-[#186AAB]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#186AAB] flex items-center justify-center text-white">
              <Lock className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base text-white">Healthcare Payment Gateway</h3>
              <p className="text-[11px] text-white">256-Bit Encrypted &bull; PCI-DSS Level 1 &bull; NPCI Certified</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-white hover:text-white hover:bg-white/20 rounded-xl transition cursor-pointer"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Order Summary Strip */}
        <div className="bg-[#f0f7fc] border-b border-[#cde2f2] px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Consultation Booking</span>
            <span className="font-bold text-slate-900 text-sm">{doctorName}</span>
            <span className="text-slate-500 ml-1.5">({doctorSpecialty})</span>
          </div>
          <div className="text-right">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Total Payable</span>
            {isApprovedScheme && schemeCoverage ? (
              <div className="flex items-center gap-1.5">
                <span className="line-through text-slate-400 font-bold text-xs">₹{consultationFee.toLocaleString('en-IN')}</span>
                <span className="font-black text-lg text-emerald-700">
                  ₹{effectivePayable.toLocaleString('en-IN')} ({selectedApprovedOption!.scheme.patientSubsidyPercent === 100 ? '100% Free' : `${selectedApprovedOption!.scheme.patientSubsidyPercent}% Off`})
                </span>
              </div>
            ) : isNgoFree ? (
              <div className="flex items-center gap-1.5">
                <span className="line-through text-slate-400 font-bold text-xs">₹{consultationFee.toLocaleString('en-IN')}</span>
                <span className="font-black text-lg text-emerald-700">₹0 (100% Free)</span>
              </div>
            ) : (
              <span className="font-black text-lg text-[#186AAB]">₹{consultationFee.toLocaleString('en-IN')}</span>
            )}
          </div>
        </div>

        {/* Dynamic Payment Methods Tabs */}
        <div className="flex items-center overflow-x-auto border-b border-slate-200 bg-slate-50 text-xs font-bold text-slate-600 scrollbar-none">
          {availableMethods.map(tab => {
            const Icon = tab.icon;
            const active = method === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setMethod(tab.id as PaymentMethodType)}
                className={`flex-1 min-w-[120px] py-3.5 px-3 flex items-center justify-center gap-1.5 transition cursor-pointer border-b-2 whitespace-nowrap ${
                  active
                    ? 'border-[#186AAB] bg-white text-[#186AAB]'
                    : 'border-transparent hover:bg-slate-100 text-slate-600'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? (tab.id === 'NGO Sponsored (Free)' || tab.id === 'Govt / NGO Scheme' ? 'text-emerald-600' : 'text-[#186AAB]') : 'text-slate-500'}`} />
                <span>{tab.label}</span>
                {tab.isFree && (
                  <span className="ml-1 text-[9px] font-black uppercase bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded">
                    {tab.id === 'Govt / NGO Scheme' ? 'Verified' : 'Free'}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Dynamic Payment Tab Content */}
        <div className="p-6 space-y-6">

          {/* 0. Admin-Approved Govt / NGO Scheme */}
          {method === 'Govt / NGO Scheme' && selectedApprovedOption && schemeCoverage && (
            <div className="space-y-4 animate-in fade-in">
              <div className="bg-emerald-50/60 border-2 border-emerald-200 rounded-2xl p-5 text-slate-900 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-emerald-200 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-white border border-emerald-200 flex items-center justify-center text-emerald-700 shadow-xs">
                      <ShieldCheck className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-white px-2 py-0.5 rounded-md border border-emerald-200">
                        {SCHEME_CATEGORY_META[selectedApprovedOption.scheme.category]?.label || 'Approved Care Scheme'} &bull; Verified Beneficiary
                      </span>
                      <h4 className="font-black text-sm text-slate-900 mt-0.5">
                        {selectedApprovedOption.scheme.name}
                      </h4>
                    </div>
                  </div>
                  <span className="px-3 py-1 bg-emerald-600 text-white font-black text-xs rounded-full shadow-xs text-center">
                    {selectedApprovedOption.scheme.patientSubsidyPercent}% Patient Subsidy
                  </span>
                </div>

                {approvedSchemes.length > 1 && (
                  <div className="text-xs">
                    <label className="font-bold text-slate-700 block mb-1">Select Approved Scheme</label>
                    <select
                      value={selectedApprovedOption.approvalId}
                      onChange={e => setSelectedApprovalId(e.target.value)}
                      className="w-full rounded-xl border border-emerald-300 bg-white px-3 py-2 font-bold text-slate-800"
                    >
                      {approvedSchemes.map((opt) => (
                        <option key={opt.approvalId} value={opt.approvalId}>
                          [{opt.scheme.schemeCode}] {opt.scheme.name} ({opt.scheme.patientSubsidyPercent}% Off)
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="bg-white/95 border border-emerald-200 rounded-xl p-3.5 space-y-2 text-xs">
                  <div className="flex justify-between items-center text-slate-700">
                    <span className="font-semibold">Standard Consultation Fee:</span>
                    <span className="font-mono line-through text-slate-400">₹{consultationFee.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between items-center text-emerald-700 font-bold">
                    <span>Approved Scheme Waiver ({selectedApprovedOption.scheme.patientSubsidyPercent}%):</span>
                    <span className="font-mono">-₹{schemeCoverage.patientSubsidyAmount.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between items-center text-[#1672B9] font-semibold">
                    <span>Sponsor Reimburses ({selectedApprovedOption.scheme.sponsorOrganization}):</span>
                    <span className="font-mono">₹{schemeCoverage.sponsorCoveredAmount.toLocaleString('en-IN')} ({selectedApprovedOption.scheme.sponsorPaymentPercent}%)</span>
                  </div>
                  <div className="border-t border-emerald-200 pt-2 flex justify-between items-center text-sm font-black text-slate-900">
                    <span>Patient Payable Amount:</span>
                    <span className="text-emerald-700 font-mono text-base font-black">
                      ₹{effectivePayable.toLocaleString('en-IN')} {effectivePayable === 0 ? '(FREE)' : ''}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
                  <span>Beneficiary ID: <strong className="font-mono text-slate-900">{selectedApprovedOption.beneficiaryIdNumber}</strong></span>
                  <span>Sponsor Settlement Split: Dr {selectedApprovedOption.scheme.doctorSharePercent}% · Hosp {selectedApprovedOption.scheme.hospitalSharePercent}% · Diag {selectedApprovedOption.scheme.diagnosticCentreSharePercent}% · Platform {selectedApprovedOption.scheme.platformFeePercent}%</span>
                </div>
              </div>
            </div>
          )}

          {/* 1. UPI Payment Mode */}
          {method === 'UPI' && (
            <div className="space-y-5 animate-in fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
                
                {/* QR Code Card */}
                <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50 text-center space-y-3">
                  <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">
                    Scan with any UPI App
                  </span>

                  {/* QR Image Simulation */}
                  <div className="mx-auto w-36 h-36 bg-white p-2 rounded-xl border border-slate-200 shadow-xs flex items-center justify-center relative">
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=upi://pay?pa=phonedetox@icici%26pn=PhoneDeAddictClinic%26am=${consultationFee}%26cu=INR`}
                      alt="UPI QR Code"
                      className="w-full h-full object-contain"
                    />
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="w-8 h-8 rounded-full bg-white shadow-md border border-slate-200 flex items-center justify-center p-1">
                        <QrCode className="w-5 h-5 text-[#186AAB]" />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                    <span>QR Valid for <strong className="text-slate-800">04:45</strong> mins</span>
                  </div>

                  <div className="pt-1 flex items-center justify-center gap-2">
                    <span className="text-[11px] font-mono font-semibold text-slate-700">phonedetox@icici</span>
                    <button
                      onClick={handleCopyUpi}
                      className="text-xs text-[#186AAB] hover:underline flex items-center gap-0.5 cursor-pointer font-bold"
                    >
                      {copiedUpi ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedUpi ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>

                {/* Direct UPI Apps & VPA Input */}
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-2">
                      Popular UPI Applications
                    </label>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      {[
                        { id: 'gpay', label: 'Google Pay', color: 'border-blue-200 hover:bg-blue-50 text-blue-800' },
                        { id: 'phonepe', label: 'PhonePe', color: 'border-purple-200 hover:bg-purple-50 text-purple-800' },
                        { id: 'paytm', label: 'Paytm UPI', color: 'border-cyan-200 hover:bg-cyan-50 text-cyan-800' },
                        { id: 'bhim', label: 'BHIM UPI', color: 'border-emerald-200 hover:bg-emerald-50 text-emerald-800' },
                      ].map(app => (
                        <button
                          key={app.id}
                          type="button"
                          onClick={() => setSelectedUpiApp(app.id as any)}
                          className={`p-2.5 rounded-xl border text-left font-bold flex items-center justify-between transition cursor-pointer ${
                            selectedUpiApp === app.id
                              ? 'border-[#186AAB] bg-[#f0f7fc] text-[#186AAB]'
                              : app.color
                          }`}
                        >
                          <span>{app.label}</span>
                          {selectedUpiApp === app.id && <CheckCircle2 className="w-4 h-4 text-[#186AAB]" />}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Or Enter UPI ID / VPA
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={upiId}
                        onChange={e => setUpiId(e.target.value)}
                        placeholder="yourname@bank"
                        className="w-full text-xs font-mono font-semibold border border-slate-300 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#186AAB]"
                      />
                      <span className="absolute right-3 top-2.5 text-xs font-semibold text-emerald-600">
                        Verified VPA
                      </span>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* 2. Card Payment Mode */}
          {method === 'Card' && (
            <div className="space-y-4 animate-in fade-in">
              {/* Virtual Card Graphic */}
              <div className="max-w-sm mx-auto bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-800 text-white rounded-2xl p-5 shadow-xl border border-slate-700 relative overflow-hidden">
                <div className="flex justify-between items-start mb-6">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                    PhoneDeAddict Medical Checkout
                  </span>
                  <span className="text-xs font-black tracking-widest text-amber-400">VISA</span>
                </div>
                <div className="text-lg sm:text-xl font-mono tracking-widest text-white mb-4">
                  {cardNumber || '•••• •••• •••• ••••'}
                </div>
                <div className="flex justify-between items-end text-xs">
                  <div>
                    <span className="text-[9px] uppercase text-slate-400 block">Cardholder</span>
                    <span className="font-bold uppercase tracking-wide">{cardHolder || 'CARDHOLDER NAME'}</span>
                  </div>
                  <div>
                    <span className="text-[9px] uppercase text-slate-400 block">Expires</span>
                    <span className="font-mono font-bold">{expiry || 'MM/YY'}</span>
                  </div>
                </div>
              </div>

              {/* Card Inputs */}
              <div className="space-y-3 pt-2 text-xs">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Card Number (Debit or Credit)</label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={handleCardNumberChange}
                    maxLength={19}
                    placeholder="4532 8920 1234 5678"
                    className="w-full border border-slate-300 rounded-xl px-3 py-2.5 font-mono text-sm focus:outline-none focus:border-[#186AAB]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Cardholder Name</label>
                    <input
                      type="text"
                      value={cardHolder}
                      onChange={e => setCardHolder(e.target.value)}
                      placeholder="Full Name"
                      className="w-full border border-slate-300 rounded-xl px-3 py-2.5 font-semibold focus:outline-none focus:border-[#186AAB]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Expiry</label>
                      <input
                        type="text"
                        value={expiry}
                        onChange={handleExpiryChange}
                        maxLength={5}
                        placeholder="MM/YY"
                        className="w-full border border-slate-300 rounded-xl px-3 py-2.5 font-mono text-center focus:outline-none focus:border-[#186AAB]"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">CVV</label>
                      <input
                        type="password"
                        value={cvv}
                        onChange={e => setCvv(e.target.value.replace(/\D/g, '').substring(0, 4))}
                        maxLength={4}
                        placeholder="•••"
                        className="w-full border border-slate-300 rounded-xl px-3 py-2.5 font-mono text-center focus:outline-none focus:border-[#186AAB]"
                      />
                    </div>
                  </div>
                </div>

                <label className="flex items-center gap-2 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={saveCard}
                    onChange={e => setSaveCard(e.target.checked)}
                    className="rounded text-[#186AAB] focus:ring-[#186AAB]"
                  />
                  <span className="text-[11px] text-slate-600">
                    Save card securely as per RBI tokenization directives (Zero CVV storage)
                  </span>
                </label>
              </div>
            </div>
          )}

          {/* 3. Net Banking Payment Mode */}
          {method === 'NetBanking' && (
            <div className="space-y-4 animate-in fade-in">
              <label className="text-xs font-bold text-slate-700 block">
                Select Your Bank (Direct Banking Gateway)
              </label>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                {[
                  { id: 'HDFC', label: 'HDFC Bank' },
                  { id: 'SBI', label: 'State Bank of India' },
                  { id: 'ICICI', label: 'ICICI Bank' },
                  { id: 'AXIS', label: 'Axis Bank' },
                  { id: 'KOTAK', label: 'Kotak Mahindra' },
                  { id: 'PNB', label: 'Punjab National' }
                ].map(b => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedBank(b.id)}
                    className={`p-3 rounded-xl border text-left font-bold flex items-center justify-between transition cursor-pointer ${
                      selectedBank === b.id
                        ? 'border-[#186AAB] bg-[#f0f7fc] text-[#186AAB]'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span>{b.label}</span>
                    {selectedBank === b.id && <CheckCircle2 className="w-4 h-4 text-[#186AAB]" />}
                  </button>
                ))}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">All Other Indian Scheduled Banks</label>
                <select 
                  value={selectedBank}
                  onChange={e => setSelectedBank(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-xs bg-white text-slate-800"
                >
                  <option value="HDFC">HDFC Bank</option>
                  <option value="SBI">State Bank of India (SBI)</option>
                  <option value="ICICI">ICICI Bank</option>
                  <option value="AXIS">Axis Bank</option>
                  <option value="KOTAK">Kotak Mahindra Bank</option>
                  <option value="PNB">Punjab National Bank</option>
                  <option value="BOB">Bank of Baroda</option>
                  <option value="CANARA">Canara Bank</option>
                  <option value="INDUSIND">IndusInd Bank</option>
                  <option value="IDFC">IDFC FIRST Bank</option>
                  <option value="YES">Yes Bank</option>
                </select>
              </div>

              <div className="p-3 bg-cyan-50 border border-cyan-200 rounded-xl text-[11px] text-cyan-800 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-cyan-600 shrink-0" />
                <span>You will be redirected securely to your bank's authenticated gateway after clicking Pay Now.</span>
              </div>
            </div>
          )}

          {/* 4. Cash at Front Desk / Clinic Counter */}
          {method === 'Cash' && (
            <div className="space-y-4 animate-in fade-in">
              <div className="bg-[#EAF3FC] border border-[#1672B9]/25 rounded-2xl p-5 text-slate-900 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white border border-[#1672B9]/20 flex items-center justify-center text-[#1672B9]">
                    <Banknote className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900">Cash Payment at Clinic Reception</h4>
                    <p className="text-[11px] text-slate-600">
                      Reserve your appointment slot now and hand over cash directly at the front-desk counter before your session.
                    </p>
                  </div>
                </div>

                <div className="bg-white border border-[#1672B9]/20 rounded-xl p-3 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">Generated Cash Token</span>
                    <span className="font-mono font-black text-lg text-[#1672B9] tracking-wider">
                      {cashVoucherCode}
                    </span>
                  </div>
                  <span className="px-3 py-1 bg-[#EAF3FC] text-[#1672B9] border border-[#1672B9]/30 rounded-full text-xs font-bold">
                    Pay on Visit
                  </span>
                </div>

                <div className="text-[11px] text-slate-600 space-y-1">
                  <p className="font-semibold">&bull; Address: PhoneDeAddict Clinic, Medical Wing B, Connaught Place, New Delhi.</p>
                  <p>&bull; An official printed GST invoice will be stamped and handed over upon cash deposit.</p>
                </div>
              </div>
            </div>
          )}

          {/* 5. NGO Sponsored 100% Free Service */}
          {method === 'NGO Sponsored (Free)' && (
            <div className="space-y-4 animate-in fade-in">
              <div className="bg-[#EAF3FC] border-2 border-[#1672B9]/30 rounded-2xl p-5 text-slate-900 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#1672B9]/20 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-white border border-[#1672B9]/20 flex items-center justify-center text-[#1672B9] shadow-xs">
                      <HeartHandshake className="w-6 h-6 text-[#1672B9]" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#1672B9] bg-white px-2 py-0.5 rounded-md border border-[#1672B9]/20">
                        100% Free NGO Care Fund Tie-Up
                      </span>
                      <h4 className="font-black text-sm text-slate-900 mt-0.5">
                        {visibility.ngoFundGrantTitle || 'Youth & Underprivileged Student 100% Free Care Fund'}
                      </h4>
                    </div>
                  </div>
                  <span className="px-3 py-1 bg-[#1672B9] text-white font-black text-xs rounded-full shadow-xs text-center">
                    100% Subsidized (₹0.00)
                  </span>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed">
                  Through our formal clinical partnership with <strong>{visibility.ngoPartnerName || 'Digital Wellness & Behavioral Health Trust'}</strong>, consultation fees are 100% sponsored for eligible students, youth, and patients facing compulsive digital and screen dependency.
                </p>

                <div className="bg-white/90 border border-[#1672B9]/20 rounded-xl p-3.5 space-y-2 text-xs">
                  <div className="flex justify-between items-center text-slate-700">
                    <span className="font-semibold">Clinical Session Standard Fee:</span>
                    <span className="font-mono line-through text-slate-400">₹{consultationFee.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between items-center text-[#1672B9] font-bold">
                    <span>NGO Care Grant Subsidy:</span>
                    <span className="font-mono">-₹{consultationFee.toLocaleString('en-IN')} (100% Waiver)</span>
                  </div>
                  <div className="border-t border-[#1672B9]/20 pt-2 flex justify-between items-center text-sm font-black text-slate-900">
                    <span>Patient Payable Amount:</span>
                    <span className="text-[#1672B9] font-mono text-base font-black">₹0.00 (FREE)</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      NGO Beneficiary / Voucher Code
                    </label>
                    <input
                      type="text"
                      value={ngoVoucher}
                      onChange={e => setNgoVoucher(e.target.value)}
                      className="w-full border border-emerald-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-emerald-900 bg-white"
                      placeholder="NGO-CARE-2026-881"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Care Beneficiary Category
                    </label>
                    <select
                      value={ngoCategory}
                      onChange={e => setNgoCategory(e.target.value)}
                      className="w-full border border-emerald-300 rounded-xl px-3 py-2 text-xs text-slate-800 bg-white"
                    >
                      <option value="student">Student / Underprivileged Youth</option>
                      <option value="school-referral">School Counselor Referral</option>
                      <option value="community-outreach">Community Mental Health Outreach</option>
                      <option value="tele-manas-aid">Tele-MANAS Beneficiary Aid</option>
                    </select>
                  </div>
                </div>

              </div>
            </div>
          )}

        </div>

        {/* Action Footer */}
        <div className="bg-slate-50 border-t border-slate-200 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Guaranteed 100% Refund upon cancellation up to 2 hours prior.</span>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              onClick={onClose}
              disabled={processing}
              className="flex-1 sm:flex-none px-4 py-2.5 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={executePayment}
              disabled={processing}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-2.5 text-white rounded-xl text-xs font-bold transition shadow-md cursor-pointer disabled:opacity-50 ${
                isApprovedScheme || isNgoFree 
                  ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-100' 
                  : 'bg-[#186AAB] hover:bg-[#14578c] shadow-blue-100'
              }`}
            >
              {processing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-white" />
                  <span>{processingStep}</span>
                </>
              ) : (
                <>
                  <span>
                    {isApprovedScheme
                      ? effectivePayable === 0
                        ? `Confirm 100% Free (${selectedApprovedOption!.scheme.schemeCode})`
                        : `Pay ₹${effectivePayable.toLocaleString('en-IN')} (${selectedApprovedOption!.scheme.schemeCode})`
                      : isNgoFree
                      ? 'Confirm 100% Free NGO Consultation'
                      : method === 'Cash' 
                      ? 'Confirm Slot & Generate Cash Token' 
                      : `Pay ₹${consultationFee.toLocaleString('en-IN')} Securely`}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
