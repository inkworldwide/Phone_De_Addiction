import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import { ShieldCheck, Heart, FileText, Printer, CheckCircle2, ArrowRight, Award } from 'lucide-react';
import confetti from 'canvas-confetti';

export const BillingNgoView: React.FC = () => {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [donorName, setDonorName] = useState('Ankit Gupta');
  const [donorEmail, setDonorEmail] = useState('ankit.gupta@example.com');
  const [donorPan, setDonorPan] = useState('ABCDE1234F');
  const [amount, setAmount] = useState(2500);
  const [cause, setCause] = useState('Sponsor 1-Month De-Addiction Counseling for Underprivileged Student');
  const [receipt, setReceipt] = useState<any | null>(null);
  const [donating, setDonating] = useState(false);

  useEffect(() => {
    loadInvoices();
  }, []);

  const loadInvoices = async () => {
    try {
      const data = await api.getInvoices();
      setInvoices(data);
    } catch (err) {
      console.error('Error loading invoices:', err);
    }
  };

  const handleDonate = async (e: React.FormEvent) => {
    e.preventDefault();
    setDonating(true);
    try {
      const res = await api.donateToNgo({
        donorName,
        donorEmail,
        donorPan,
        amount: Number(amount),
        cause
      });
      setReceipt(res);
      confetti({ particleCount: 100, spread: 70 });
      alert('Noble contribution recorded! Official 80G Tax-Deductible Receipt generated.');
    } catch (err: any) {
      alert(err.message || 'Error processing donation');
    } finally {
      setDonating(false);
    }
  };

  return (
    <div className="w-full">
      {/* 100% Full-Width Healthcare Banner with Relative Image */}
      <div className="relative w-full bg-[#09234B] text-white overflow-hidden py-10 lg:py-14 border-b border-slate-200">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-55"
          style={{ backgroundImage: `url('/images/hero/hero-sleep-reset.jpg')`, backgroundPosition: 'center 35%' }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#09234B]/92 via-[#09234B]/70 to-[#09234B]/20" />
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4 text-white">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E5B54A]">
            <Heart className="h-4 w-4 text-[#E5B54A] fill-[#E5B54A]" />
            <span>NGO Care Fund &amp; Social Impact</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight text-white font-['Raleway'] max-w-3xl">
            Sponsor a Digital Detox Session for Underprivileged Youth.
          </h1>
          <p className="text-xs sm:text-sm text-white/90 leading-relaxed font-normal max-w-2xl">
            Many underprivileged children and college students facing severe screen dependency cannot afford tele-psychology consultations. Your sponsorship directly funds their clinical care with 100% tax benefits under Section 80G of the Income Tax Act.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-6 text-xs text-white/90 font-medium">
            <span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-cyan-400" /> 80G Tax Exempted</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-cyan-400" /> Instant Receipt Generation</span>
            <span className="flex items-center gap-1.5"><Award className="h-4 w-4 text-cyan-400" /> 100% Directed to Clinical Care</span>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

      {/* Two-Column Section: Donation Form & Generated 80G Receipt */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Donation Form */}
        <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-rose-500 fill-rose-500" />
            <h3 className="text-base font-bold text-slate-900">Make a Tax-Deductible Contribution</h3>
          </div>
          <p className="text-xs text-slate-500">
            Enter your details below to generate an official Section 80G tax deduction certificate.
          </p>

          <form onSubmit={handleDonate} className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-semibold text-slate-700">Donor Full Name:</label>
                <input
                  type="text"
                  required
                  value={donorName}
                  onChange={e => setDonorName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 p-2.5 font-bold text-slate-900"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700">Donor PAN Card No:</label>
                <input
                  type="text"
                  required
                  value={donorPan}
                  onChange={e => setDonorPan(e.target.value)}
                  placeholder="ABCDE1234F"
                  className="mt-1 w-full rounded-xl border border-slate-300 p-2.5 font-bold uppercase text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="font-semibold text-slate-700">Donor Email (For Tax Receipt Dispatch):</label>
              <input
                type="email"
                required
                value={donorEmail}
                onChange={e => setDonorEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 p-2.5 text-slate-900"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700">Contribution Amount (INR):</label>
              <div className="mt-1 flex gap-2">
                {[1500, 2500, 5000, 10000].map(val => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setAmount(val)}
                    className={`flex-1 rounded-xl py-2 font-bold transition ${
                      amount === val
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    ₹{val}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="font-semibold text-slate-700">Sponsorship Allocation:</label>
              <select
                value={cause}
                onChange={e => setCause(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 p-2.5 text-slate-900 bg-white"
              >
                <option value="Sponsor 1-Month De-Addiction Counseling for Underprivileged Student">Sponsor 1-Month Counseling for Student (₹2,500)</option>
                <option value="Underprivileged Child Screen Meltdown Family Intervention">Family Crisis Intervention Package (₹5,000)</option>
                <option value="General Digital Wellness Outreach in Rural Schools">Rural School Screening Outreach (₹10,000)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={donating}
              className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white py-3 font-bold transition shadow-md shadow-indigo-100 mt-2 disabled:opacity-50"
            >
              {donating ? 'Processing Contribution...' : `Contribute ₹${amount} & Issue 80G Receipt`}
            </button>
          </form>
        </div>

        {/* Section 80G Tax Receipt Preview / Card */}
        <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <FileText className="h-5 w-5 text-indigo-600" /> Official Section 80G Certificate
            </h3>
            <span className="rounded-full bg-[#EAF3FC] px-3 py-0.5 text-xs font-bold text-[#1672B9]">
              Income Tax Act 1961
            </span>
          </div>

          {receipt ? (
            <div className="rounded-2xl bg-slate-50 p-6 border border-slate-200 space-y-4 text-xs animate-in fade-in">
              <div className="text-center border-b border-slate-200 pb-3">
                <span className="font-black text-slate-900 text-sm block">{receipt.trustName}</span>
                <span className="text-[10px] text-slate-500">Reg No: {receipt.receiptNumber} &bull; Approval: {receipt.section80GApprovalOrder}</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-slate-400 block font-semibold">Donor Name:</span>
                  <span className="text-slate-900 font-bold">{donorName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-semibold">Donor PAN:</span>
                  <span className="text-slate-900 font-bold">{donorPan}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-semibold">Deductible Amount:</span>
                  <span className="text-[#1672B9] font-black text-base">₹{receipt.deductibleAmount}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-semibold">Exemption Status:</span>
                  <span className="text-[#1672B9] font-bold">100% Eligible under Sec 80G</span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => window.print()}
                  className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white py-2.5 font-bold transition shadow-sm"
                >
                  <Printer className="h-4 w-4" /> Print / Save 80G Tax Receipt (PDF)
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-slate-50 p-8 text-center border border-dashed border-slate-200 text-xs text-slate-400">
              Submit your contribution above to view and download your verified Section 80G receipt immediately.
            </div>
          )}
        </div>
      </div>
      </div>
    </div>
  );
};
