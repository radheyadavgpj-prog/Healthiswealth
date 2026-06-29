import React, { useState, useEffect } from 'react';
import { CreditCard, CheckCircle, Clock, AlertCircle, RefreshCw, ArrowLeft, Loader2, IndianRupee } from 'lucide-react';
import { User as UserType, Appointment } from '../types';

interface PaymentStatusProps {
  user: UserType;
  onBack: () => void;
  lang: 'en' | 'hi';
}

export default function PaymentStatus({ user, onBack, lang }: PaymentStatusProps) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  const t = {
    en: {
      title: "Transaction Ledger",
      subtitle: "Full history of clinic deposits and verification audits.",
      refresh: "Refresh Ledgers",
      apptLabel: "Clinic Appointment",
      aiLabel: "AI Lifetime Access",
      statusPending: "Audit Pending",
      statusVerified: "Verification Successful",
      statusRejected: "Audit Rejected",
      noPayments: "No payments recorded yet.",
      paymentRef: "Reference UTR",
      payDate: "Filed Date"
    },
    hi: {
      title: "भुगतान स्थिति",
      subtitle: "क्लिनिक जमा और सत्यापन लेखा परीक्षा का पूरा इतिहास।",
      refresh: "रिकॉर्ड अपडेट करें",
      apptLabel: "क्लीनिक अपॉइंटमेंट",
      aiLabel: "एआई लाइफटाइम एक्सेस",
      statusPending: "सत्यापन लंबित",
      statusVerified: "भुगतान सफल",
      statusRejected: "भुगतान अस्वीकृत",
      noPayments: "अभी तक कोई भुगतान दर्ज नहीं है।",
      paymentRef: "यूटीआर संदर्भ",
      payDate: "जमा तारीख"
    }
  }[lang];

  const fetchPayments = async () => {
    setLoading(true);
    try {
      // Load appointments
      const resA = await fetch(`/api/appointments/${user.phoneNumber}`);
      const dataA = await resA.json();
      if (resA.ok && dataA.success) {
        setAppointments(dataA.appointments);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [user.phoneNumber]);

  return (
    <div className="flex-1 flex flex-col p-5 bg-slate-50 relative h-full overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 shrink-0">
        <div className="flex items-center space-x-2.5">
          <button
            onClick={onBack}
            className="p-2 bg-white hover:bg-slate-100 border border-slate-200/80 rounded-xl transition-all shadow-sm text-slate-700"
          >
            <ArrowLeft className="w-4 h-4 text-slate-700" />
          </button>
          <div>
            <h2 className="text-base font-extrabold text-slate-900 tracking-tight">{t.title}</h2>
          </div>
        </div>
        
        <button
          onClick={fetchPayments}
          disabled={loading}
          className="p-2 bg-white hover:bg-slate-100 rounded-xl border border-slate-200 shadow-sm text-blue-600 disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
        </button>
      </div>

      <p className="text-xs text-slate-500 font-medium leading-relaxed mb-4">{t.subtitle}</p>

      {loading ? (
        <div className="flex-1 flex flex-col items-center justify-center space-y-2">
          <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
          <span className="text-xs text-slate-400 font-bold">Retrieving billing ledgers...</span>
        </div>
      ) : appointments.length === 0 && user.aiTreatmentStatus === 'locked' ? (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-slate-400 font-bold text-xs space-y-1.5 my-auto">
          <CreditCard className="w-10 h-10 text-slate-300" />
          <p>{t.noPayments}</p>
        </div>
      ) : (
        <div className="space-y-4">
          
          {/* AI Lifetime Status Card (If requested/pending/verified/rejected) */}
          {user.aiTreatmentStatus !== 'locked' && (
            <div className="bg-white border border-slate-200 rounded-3xl p-4.5 shadow-sm space-y-3">
              <div className="flex justify-between items-start">
                <div className="space-y-0.5">
                  <div className="flex items-center space-x-1.5">
                    <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full"></span>
                    <h4 className="font-extrabold text-xs text-slate-800">{t.aiLabel}</h4>
                  </div>
                  <p className="text-[10px] text-slate-400 font-bold">{t.payDate}: Active lifetime account</p>
                </div>
                <div className={`text-[9px] font-black px-2.5 py-0.5 rounded-full border uppercase ${
                  user.aiTreatmentStatus === 'verified'
                    ? 'bg-green-50 text-green-700 border-green-200'
                    : user.aiTreatmentStatus === 'pending'
                    ? 'bg-amber-50 text-amber-700 border-amber-200 animate-pulse'
                    : 'bg-rose-50 text-rose-700 border-rose-200'
                }`}>
                  {user.aiTreatmentStatus === 'verified' ? t.statusVerified : user.aiTreatmentStatus === 'pending' ? t.statusPending : t.statusRejected}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-50 flex justify-between items-center text-[11px] font-semibold text-slate-500">
                <span className="flex items-center space-x-1">
                  <IndianRupee className="w-3.5 h-3.5" />
                  <span>₹700.00</span>
                </span>
                {user.aiTreatmentTxnId && (
                  <span className="font-mono text-[10px] bg-indigo-50/50 px-2 py-0.5 rounded text-indigo-700 border border-indigo-100/50">UTR: {user.aiTreatmentTxnId}</span>
                )}
              </div>
            </div>
          )}

          {/* List of Appointment deposits */}
          {appointments.slice().reverse().map((apt) => (
            <div key={apt.id} className="bg-white border border-slate-200 rounded-3xl p-4.5 shadow-sm space-y-3">
              <div className="flex justify-between items-start">
                <div className="space-y-0.5">
                  <div className="flex items-center space-x-1.5">
                    <span className="w-1.5 h-1.5 bg-blue-600 rounded-full"></span>
                    <h4 className="font-extrabold text-xs text-slate-800">{t.apptLabel}</h4>
                  </div>
                  <p className="text-[10px] text-slate-400 font-bold">{t.payDate}: {apt.bookedAt}</p>
                </div>
                <div className={`text-[9px] font-black px-2.5 py-0.5 rounded-full border uppercase ${
                  apt.paymentStatus === 'Verified'
                    ? 'bg-green-50 text-green-700 border-green-200'
                    : apt.paymentStatus === 'Pending'
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : 'bg-rose-50 text-rose-700 border-rose-200'
                }`}>
                  {apt.paymentStatus === 'Verified' ? t.statusVerified : apt.paymentStatus === 'Pending' ? t.statusPending : t.statusRejected}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-50 flex justify-between items-center text-[11px] font-semibold text-slate-500">
                <span className="flex items-center space-x-1">
                  <IndianRupee className="w-3.5 h-3.5" />
                  <span>₹{apt.paymentAmount}.00</span>
                </span>
                <span className="font-mono text-[10px] bg-blue-50/50 px-2 py-0.5 rounded text-blue-700 border border-blue-100/50">UTR: {apt.transactionId}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
