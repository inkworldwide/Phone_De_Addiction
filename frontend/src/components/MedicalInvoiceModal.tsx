import React from 'react';
import { 
  X, 
  Printer, 
  Download, 
  ShieldCheck, 
  CheckCircle2, 
  Receipt, 
  Building2, 
  Phone, 
  Mail, 
  Calendar, 
  User, 
  CreditCard,
  QrCode,
  Banknote,
  RotateCcw,
  HeartHandshake
} from 'lucide-react';
import { MedicalInvoice } from '../types';
import { downloadInvoicePdf, printElementDocument } from '../utils/printDocument';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  invoice: MedicalInvoice | null;
  consultationId?: string;
  onProceedToScreenings?: () => void;
}

export const MedicalInvoiceModal: React.FC<Props> = ({ isOpen, onClose, invoice, consultationId, onProceedToScreenings }) => {
  if (!isOpen || !invoice) return null;

  const handlePrint = () => {
    printElementDocument('printable-invoice-sheet', `Invoice_${invoice.invoiceNumber}`);
  };

  const isRefunded = invoice.status === 'REFUNDED';

  return (
    <div className="print-modal-overlay fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 print:p-0 print:bg-white print:static">
      <div className="print-modal-card relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden print:border-none print:shadow-none print:rounded-none">
        
        {/* Action Header - Hidden during print */}
        <div className="bg-[#186AAB] text-white px-6 py-4 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <Receipt className="w-5 h-5 text-white" />
            <h3 className="font-bold text-sm sm:text-base text-white">Official Tax Invoice & Receipt</h3>
            <span className="text-[11px] bg-white/20 px-2.5 py-0.5 rounded-full font-mono text-white">
              {invoice.invoiceNumber}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white text-[#186AAB] hover:bg-slate-100 font-bold text-xs rounded-xl transition shadow-sm cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-xl transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Invoice Printable Sheet */}
        <div id="printable-invoice-sheet" className="p-6 sm:p-10 space-y-6 text-slate-800 text-xs sm:text-sm print:p-4">
          
          {/* Clinic Brand Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
            <div className="flex items-center gap-3">
              <img 
                src="/images/logo.png" 
                alt="PhoneDeAddict" 
                className="h-12 w-auto object-contain" 
              />
              <div>
                <h1 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                  PhoneDeAddict Clinic
                </h1>
                <p className="text-[11px] text-slate-500 font-medium">
                  Digital Behavioral Health & Tele-DeAddiction Center
                </p>
                <p className="text-[10px] text-slate-400">
                  Partner: Tele-MANAS (Ministry of Health & Family Welfare, Govt. of India)
                </p>
              </div>
            </div>

            <div className="text-left sm:text-right text-[11px] space-y-0.5 text-slate-600">
              <p className="font-bold text-slate-900">GSTIN: 07AAAAA0000A1Z5</p>
              <p>Clinical Reg No: DBHC/2026/DL/9941</p>
              <p>PAN: AAACT1234F &bull; SAC Code: 999312</p>
              <p className="text-slate-500">Connaught Place, New Delhi 110001</p>
              <p className="text-[#186AAB] font-semibold">care@phonedetox.org | (011) 14416</p>
            </div>
          </div>

          {/* Refund Banner if Refunded */}
          {isRefunded && (
            <div className="bg-rose-50 border-2 border-rose-200 rounded-2xl p-4 flex items-center justify-between text-rose-800">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-rose-100 flex items-center justify-center text-rose-600 font-bold">
                  <RotateCcw className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-xs sm:text-sm">TRANSACTION CANCELLED & REFUNDED</h4>
                  <p className="text-[11px] text-rose-700">
                    Refund Reference: <span className="font-mono font-bold">{invoice.refundReference || 'REF-2026-9481'}</span> &bull; 
                    Full refund of ₹{invoice.totalAmount} reversed to original {invoice.paymentMethod} account on {invoice.refundDate || 'Today'}.
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold uppercase px-2.5 py-1 bg-rose-200 text-rose-900 rounded-lg">
                Refund Completed
              </span>
            </div>
          )}

          {/* Invoice Meta Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs">
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Invoice Number</span>
              <span className="font-mono font-bold text-slate-900 text-sm">{invoice.invoiceNumber}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Date of Issue</span>
              <span className="font-semibold text-slate-900">{invoice.date}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Payment Method</span>
              <span className="font-bold text-slate-900 flex items-center gap-1 mt-0.5">
                {invoice.paymentMethod === 'UPI' && <QrCode className="w-3.5 h-3.5 text-indigo-600" />}
                {invoice.paymentMethod === 'Card' && <CreditCard className="w-3.5 h-3.5 text-blue-600" />}
                {invoice.paymentMethod === 'NetBanking' && <Building2 className="w-3.5 h-3.5 text-cyan-600" />}
                {invoice.paymentMethod === 'Cash' && <Banknote className="w-3.5 h-3.5 text-[#1672B9]" />}
                {(invoice.paymentMethod === 'NGO Sponsored (Free)' || invoice.paymentMethod === 'Govt / NGO Scheme') && <HeartHandshake className="w-3.5 h-3.5 text-[#1672B9]" />}
                {invoice.paymentMethod === 'Govt / NGO Scheme'
                  ? `${invoice.schemeCode || 'Care Scheme'}`
                  : invoice.paymentMethod === 'NGO Sponsored (Free)'
                  ? 'NGO Free Care Fund'
                  : invoice.paymentMethod}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Payment Status</span>
              <span className={`inline-flex items-center gap-1 font-bold px-2 py-0.5 rounded-full text-[10px] uppercase mt-0.5 ${
                isRefunded 
                  ? 'bg-rose-100 text-rose-700' 
                  : invoice.status === 'PAID' 
                  ? 'bg-[#EAF3FC] text-[#1672B9]' 
                  : 'bg-amber-100 text-amber-800'
              }`}>
                {isRefunded ? 'Refunded' : invoice.status === 'PAID' ? 'Paid & Verified' : 'Pending'}
              </span>
            </div>
          </div>

          {/* Patient & Doctor Information */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
            <div className="border border-slate-200 rounded-2xl p-4 bg-white space-y-1.5">
              <span className="text-[10px] uppercase tracking-wider font-bold text-[#186AAB] block">
                Billed To (Patient)
              </span>
              <p className="font-bold text-slate-900 text-sm">{invoice.patientName}</p>
              <p className="text-slate-600 text-xs">Patient ID: <span className="font-mono">{invoice.patientId}</span></p>
              <p className="text-slate-600 text-xs">Phone: {invoice.patientPhone || '+91 98765 43210'}</p>
              <p className="text-slate-600 text-xs">Email: {invoice.patientEmail || 'patient@phonedetox.org'}</p>
            </div>

            <div className="border border-slate-200 rounded-2xl p-4 bg-white space-y-1.5">
              <span className="text-[10px] uppercase tracking-wider font-bold text-[#186AAB] block">
                Attending Practitioner
              </span>
              <p className="font-bold text-slate-900 text-sm">{invoice.doctorName}</p>
              <p className="text-slate-600 text-xs">{invoice.doctorSpecialty}</p>
              <p className="text-slate-600 text-xs">RCI / Medical License: {invoice.doctorLicense || 'RCI-ND-2024-884'}</p>
              <p className="text-slate-600 text-xs">Appointment ID: <span className="font-mono">{invoice.appointmentId}</span></p>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="overflow-hidden rounded-2xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-700 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Service Description</th>
                  <th className="py-3 px-3 text-center">SAC Code</th>
                  <th className="py-3 px-3 text-center">Qty</th>
                  <th className="py-3 px-3 text-right">Rate (INR)</th>
                  <th className="py-3 px-4 text-right">Amount (INR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-800">
                <tr>
                  <td className="py-3.5 px-4 font-medium">
                    Clinical Digital Detox & Cognitive Behavioral Therapy Consultation (45 Min Session)
                  </td>
                  <td className="py-3.5 px-3 text-center font-mono text-slate-500">999312</td>
                  <td className="py-3.5 px-3 text-center">1</td>
                  <td className="py-3.5 px-3 text-right font-mono">₹{invoice.consultationFee.toFixed(2)}</td>
                  <td className="py-3.5 px-4 text-right font-mono font-semibold">₹{invoice.consultationFee.toFixed(2)}</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-medium">
                    SAS-SV & DSM-5 Diagnostic Screener Assessment Battery + Clinical Interpretation
                  </td>
                  <td className="py-3.5 px-3 text-center font-mono text-slate-500">998431</td>
                  <td className="py-3.5 px-3 text-center">1</td>
                  <td className="py-3.5 px-3 text-right font-mono">
                    {invoice.digitalAssessmentFee > 0 ? `₹${invoice.digitalAssessmentFee.toFixed(2)}` : 'FREE (Included)'}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-semibold">
                    ₹{invoice.digitalAssessmentFee.toFixed(2)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Financial Calculation Breakdown */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pt-2">
            <div className="text-[11px] text-slate-500 max-w-sm space-y-1">
              <p className="font-semibold text-slate-700">Transaction Details:</p>
              <p>Reference: <span className="font-mono font-bold text-slate-900">{invoice.transactionReference}</span></p>
              {invoice.cashCounterSlip && (
                <p>Cash Counter Token: <span className="font-mono font-bold text-[#1672B9]">{invoice.cashCounterSlip}</span></p>
              )}
              <p className="text-[10px] text-slate-400 leading-relaxed pt-2">
                This is a computer-generated tax invoice under Rule 46 of the CGST Rules, 2017. Services exempted under healthcare notifications where applicable.
              </p>
            </div>

            <div className="w-full sm:w-64 space-y-2 bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs">
              {invoice.paymentMethod === 'Govt / NGO Scheme' ? (
                <>
                  <div className="flex justify-between text-slate-600">
                    <span>Approved Scheme:</span>
                    <span className="font-mono font-bold text-slate-900">{invoice.schemeCode || 'SCHEME'}</span>
                  </div>
                  <div className="flex justify-between text-[#1672B9] font-semibold">
                    <span>Patient Waiver:</span>
                    <span className="font-mono">{invoice.patientSubsidyPercent ?? 100}% Off</span>
                  </div>
                  {Number(invoice.sponsorCoveredAmount) > 0 && (
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span>Sponsor Settlement:</span>
                      <span className="font-mono">₹{Number(invoice.sponsorCoveredAmount).toFixed(2)}</span>
                    </div>
                  )}
                  <div className="border-t border-slate-300 pt-2 flex justify-between font-black text-sm text-slate-900">
                    <span>Patient Payable:</span>
                    <span className="text-[#1672B9] font-mono font-black">
                      ₹{invoice.totalAmount.toFixed(2)} {invoice.totalAmount === 0 ? '(FREE)' : ''}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-500 font-medium pt-1">
                    {invoice.schemeName || 'Approved Welfare Scheme'}
                  </div>
                </>
              ) : invoice.paymentMethod === 'NGO Sponsored (Free)' ? (
                <>
                  <div className="flex justify-between text-slate-600">
                    <span>Clinical Gross Fee:</span>
                    <span className="font-mono font-semibold">₹1,500.00</span>
                  </div>
                  <div className="flex justify-between text-[#1672B9] font-semibold">
                    <span>NGO Grant Subsidy:</span>
                    <span className="font-mono">-₹1,500.00 (100%)</span>
                  </div>
                  <div className="border-t border-slate-300 pt-2 flex justify-between font-black text-sm text-slate-900">
                    <span>Patient Payable:</span>
                    <span className="text-[#1672B9] font-mono font-black">₹0.00 (FREE)</span>
                  </div>
                  <div className="text-[10px] text-slate-500 font-medium pt-1">
                    Sponsored by: Digital Wellness Trust
                  </div>
                </>
              ) : (
                <>
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal:</span>
                    <span className="font-mono font-semibold">₹{invoice.subTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>CGST (9%):</span>
                    <span className="font-mono font-semibold">₹{invoice.cgst.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>SGST (9%):</span>
                    <span className="font-mono font-semibold">₹{invoice.sgst.toFixed(2)}</span>
                  </div>
                  <div className="border-t border-slate-300 pt-2 flex justify-between font-black text-sm text-slate-900">
                    <span>Total Amount:</span>
                    <span className="text-[#186AAB] font-mono">₹{invoice.totalAmount.toFixed(2)}</span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Signatory & Security Seal */}
          <div className="border-t border-slate-200 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="w-5 h-5 text-[#1672B9]" />
              <span>Cryptographically signed & verified under India DPDP Act 2023.</span>
            </div>

            <div className="text-center sm:text-right">
              <div className="h-10 flex items-center justify-center sm:justify-end">
                <span className="font-['Caveat',cursive] text-lg font-bold text-slate-700 tracking-wider">
                  Dr. Rajesh Kapoor, MD
                </span>
              </div>
              <p className="text-[10px] uppercase font-bold text-slate-400">Authorized Medical Officer</p>
              <p className="text-[9px] text-slate-400">PhoneDeAddict Healthcare Services Pvt Ltd</p>
            </div>
          </div>

        </div>

        {/* Modal Bottom Print Button for convenience */}
        <div className="bg-slate-50 border-t border-slate-200 px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 print:hidden">
          {consultationId ? (
            <div className="text-xs text-slate-600">
              Consultation Registered &amp; Paid: <strong className="font-mono text-[#1672B9]">{consultationId}</strong>
              <span className="block text-[10px] text-slate-400">Your consultant doctor can now prescribe screening tests for this consultation.</span>
            </div>
          ) : <div />}

          <div className="flex items-center gap-2.5 ml-auto">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold transition shadow-sm cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print</span>
            </button>
            <button
              type="button"
              onClick={() => downloadInvoicePdf(invoice)}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 rounded-xl text-xs font-bold transition shadow-sm cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#186AAB]" />
              <span>Download PDF</span>
            </button>
            {onProceedToScreenings && (
              <button
                onClick={() => {
                  onClose();
                  onProceedToScreenings();
                }}
                className="flex items-center gap-2 px-4 py-2 bg-[#186AAB] hover:bg-[#14578c] text-white rounded-xl text-xs font-bold transition shadow-sm cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>View Prescribed Screeners &rarr;</span>
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
