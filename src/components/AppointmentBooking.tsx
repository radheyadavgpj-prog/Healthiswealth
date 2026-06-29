import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  Clock, 
  User, 
  Phone, 
  ClipboardList, 
  CheckCircle2, 
  ArrowLeft, 
  Loader2, 
  CreditCard,
  Smartphone,
  Check,
  ShieldCheck,
  XCircle,
  RefreshCw,
  AlertCircle,
  Upload,
  Copy,
  ExternalLink
} from 'lucide-react';
import { User as UserType, Appointment } from '../types';

interface AppointmentBookingProps {
  user: UserType;
  onBack: () => void;
  lang: 'en' | 'hi';
}

type BookingStep = 'form' | 'payment' | 'pending_receipt';

export default function AppointmentBooking({ user, onBack, lang }: AppointmentBookingProps) {
  // Booking Form State
  const [patientName, setPatientName] = useState(user.name || '');
  const [mobileNumber, setMobileNumber] = useState(user.phoneNumber || '');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [reason, setReason] = useState('');

  // Flow & State Management
  const [step, setStep] = useState<BookingStep>('form');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedAppointment, setConfirmedAppointment] = useState<Appointment | null>(null);

  // Screenshot and Transaction ID input state
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [utrId, setUtrId] = useState('');
  const [copied, setCopied] = useState(false);

  // Saved bookings history state
  const [userAppointments, setUserAppointments] = useState<Appointment[]>([]);
  const [fetchingAppointments, setFetchingAppointments] = useState(false);

  // UPI configuration
  const hospitalMobileNumber = '95763 63972';
  const hospitalUpiId = '9576363972@ybl';
  const appointmentFee = 300;
  const purpose = 'Wealthis Health Appointment Fee';

  const upiDeepLink = `upi://pay?pa=${hospitalUpiId}&pn=Wealthis%20Health&am=${appointmentFee}&cu=INR&tn=${encodeURIComponent(purpose)}`;

  // Translation Strings
  const t = {
    en: {
      title: "Book Clinic Appointment",
      feeText: "Appointment Fee",
      patientLabel: "Patient Name",
      phoneLabel: "Mobile Number",
      dateLabel: "Select Date",
      timeLabel: "Select Time",
      reasonLabel: "Reason for Appointment",
      reasonPlaceholder: "Explain your illness or symptoms briefly...",
      btnProceed: "Proceed to Payment (₹300)",
      historyTitle: "My Booking History",
      noHistory: "No appointments booked yet.",
      paymentTitle: "Secure UPI Payment Destination",
      paySub: "Transfer exact amount to Wealthis Health via UPI below.",
      upiIdLabel: "Hospital UPI ID",
      btnPayNow: "Open UPI Apps (Pay ₹300)",
      payInstruction: "This triggers GPay, PhonePe, Paytm, or BHIM apps.",
      uploadLabel: "Upload Payment Screenshot",
      uploadHelp: "PNG, JPG or JPEG up to 3MB",
      txnLabel: "UPI Transaction ID (or UTR)",
      txnPlaceholder: "Enter 12-digit UTR number",
      btnSubmit: "Submit Payment for Manual Review",
      successTitle: "Receipt Submitted successfully!",
      successStatus: "Payment Pending Manual Verification",
      successBody: "Your payment of ₹300 is pending manual review. Once hospital staff verifies the transaction, the status will change to successful.",
      reviewNotice: "Verification will take up to 1-2 hours."
    },
    hi: {
      title: "क्लीनिक अपॉइंटमेंट बुक करें",
      feeText: "अपॉइंटमेंट शुल्क",
      patientLabel: "मरीज का नाम",
      phoneLabel: "मोबाइल नंबर",
      dateLabel: "तारीख चुनें",
      timeLabel: "समय चुनें",
      reasonLabel: "अपॉइंटमेंट का कारण",
      reasonPlaceholder: "अपनी बीमारी या लक्षणों के बारे में संक्षेप में बताएं...",
      btnProceed: "भुगतान के लिए आगे बढ़ें (₹300)",
      historyTitle: "मेरी बुकिंग इतिहास",
      noHistory: "अभी तक कोई अपॉइंटमेंट बुक नहीं हुआ है।",
      paymentTitle: "सुरक्षित यूपीआई भुगतान गंतव्य",
      paySub: "नीचे यूपीआई के माध्यम से वेल्थिस हेल्थ को सटीक राशि ट्रांसफर करें।",
      upiIdLabel: "अस्पताल यूपीआई आईडी",
      btnPayNow: "यूपीआई ऐप्स खोलें (₹300 भुगतान करें)",
      payInstruction: "यह जीपे, फोनपे, पेटीएम या भीम ऐप्स खोलता है।",
      uploadLabel: "भुगतान का स्क्रीनशॉट अपलोड करें",
      uploadHelp: "पीएनजी, जेपीजी या जेपीईजी अधिकतम 3 एमबी",
      txnLabel: "यूपीआई ट्रांजैक्शन आईडी (या यूटीआर)",
      txnPlaceholder: "12-अंकीय यूटीआर नंबर दर्ज करें",
      btnSubmit: "सत्यापन के लिए भुगतान सबमिट करें",
      successTitle: "रसीद सफलतापूर्वक सबमिट की गई!",
      successStatus: "भुगतान सत्यापन लंबित",
      successBody: "आपका ₹300 का भुगतान समीक्षा के लिए लंबित है। अस्पताल के कर्मचारियों द्वारा ट्रांजैक्शन सत्यापित करने पर स्थिति 'सफल' हो जाएगी।",
      reviewNotice: "सत्यापन में 1-2 घंटे तक का समय लग सकता है।"
    }
  }[lang];

  const fetchAppointments = async () => {
    if (!user.phoneNumber) return;
    setFetchingAppointments(true);
    try {
      const res = await fetch(`/api/appointments/${user.phoneNumber}`);
      const data = await res.json();
      if (res.ok && data.success) {
        setUserAppointments(data.appointments);
      }
    } catch (err) {
      console.error('Error fetching appointments:', err);
    } finally {
      setFetchingAppointments(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [user.phoneNumber]);

  const handleCopyUpi = () => {
    navigator.clipboard.writeText(hospitalUpiId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!patientName.trim()) {
      setError(lang === 'en' ? 'Patient Name is required.' : 'मरीज का नाम आवश्यक है।');
      return;
    }
    if (!date) {
      setError(lang === 'en' ? 'Please select a date.' : 'कृपया तारीख चुनें।');
      return;
    }
    if (!time) {
      setError(lang === 'en' ? 'Please select a time.' : 'कृपया समय चुनें।');
      return;
    }
    if (!reason.trim()) {
      setError(lang === 'en' ? 'Reason is required.' : 'कारण आवश्यक है।');
      return;
    }

    setStep('payment');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 3 * 1024 * 1024) {
        setError(lang === 'en' ? 'Screenshot size cannot exceed 3MB.' : 'स्क्रीनशॉट साइज 3MB से अधिक नहीं होना चाहिए।');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshot(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerUpiPay = () => {
    window.open(upiDeepLink, '_blank');
  };

  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!screenshot) {
      setError(lang === 'en' ? 'Please upload the payment screenshot.' : 'कृपया भुगतान का स्क्रीनशॉट अपलोड करें।');
      return;
    }
    if (!utrId.trim() || utrId.trim().length < 6) {
      setError(lang === 'en' ? 'Please enter a valid Transaction ID / UTR.' : 'कृपया वैध ट्रांजैक्शन आईडी / यूटीआर दर्ज करें।');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientName,
          mobileNumber,
          date,
          time,
          reason,
          transactionId: utrId.trim(),
          paymentScreenshot: screenshot
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Server error occurred while booking.');
      }

      setConfirmedAppointment(data.appointment);
      setStep('pending_receipt');
      
      // Reset inputs
      setScreenshot(null);
      setUtrId('');
      setDate('');
      setTime('');
      setReason('');

      fetchAppointments();
    } catch (err: any) {
      setError(err.message || 'Error occurred while saving your appointment.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col p-5 bg-slate-50 relative h-full overflow-y-auto">
      {/* Top action bar */}
      <div className="flex items-center space-x-2.5 mb-4 shrink-0">
        <button
          id="booking-back"
          onClick={step === 'payment' ? () => setStep('form') : onBack}
          className="p-2 bg-white hover:bg-slate-100 active:bg-slate-200 border border-slate-200/80 rounded-xl transition-all shadow-sm text-slate-700 shrink-0"
        >
          <ArrowLeft className="w-4 h-4 text-slate-700" />
        </button>
        <h2 className="text-base font-extrabold text-slate-900 tracking-tight">
          {step === 'form' && t.title}
          {step === 'payment' && t.paymentTitle}
          {step === 'pending_receipt' && t.successTitle}
        </h2>
      </div>

      {step === 'form' && (
        <div className="space-y-5">
          {/* Booking Info Box */}
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white p-4 rounded-3xl shadow-md">
            <h3 className="font-extrabold text-sm">{t.feeText}</h3>
            <p className="text-2xl font-black mt-1">₹300.00</p>
            <p className="text-[10px] text-blue-100 font-semibold mt-1.5 leading-relaxed">
              * Note: Verification will be done manually by hospital staff. Appointment is marked Pending until screenshot is approved.
            </p>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-3xl p-5 shadow-sm">
            <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider mb-4 flex items-center space-x-1.5">
              <ClipboardList className="w-4.5 h-4.5 text-blue-600" />
              <span>Patient Details Form</span>
            </h4>

            {error && (
              <p className="text-xs text-rose-600 font-semibold mb-4 bg-rose-50 p-2.5 rounded-xl border border-rose-100 flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                <span>{error}</span>
              </p>
            )}

            <form onSubmit={handleProceedToPayment} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  {t.patientLabel}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    className="block w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900 font-medium text-sm"
                  />
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="w-4 h-4 text-slate-400" />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  {t.phoneLabel}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    disabled
                    value={mobileNumber}
                    className="block w-full pl-10 pr-4 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-slate-500 font-bold text-sm"
                  />
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Phone className="w-4 h-4 text-slate-400" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    {t.dateLabel}
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="block w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-slate-900 font-semibold text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    {t.timeLabel}
                  </label>
                  <input
                    type="time"
                    required
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="block w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-slate-900 font-semibold text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  {t.reasonLabel}
                </label>
                <textarea
                  required
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder={t.reasonPlaceholder}
                  className="block w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900 font-medium text-xs"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-3.5 px-4 rounded-xl shadow-md transition-all text-xs"
              >
                <span>{t.btnProceed}</span>
              </button>
            </form>
          </div>

          {/* History Queue */}
          <div className="bg-white border border-slate-200/80 rounded-3xl p-5 shadow-sm">
            <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider mb-4 flex items-center space-x-1.5">
              <Clock className="w-4.5 h-4.5 text-blue-500" />
              <span>{t.historyTitle}</span>
            </h4>

            {fetchingAppointments ? (
              <div className="py-6 flex flex-col items-center justify-center space-y-1">
                <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
                <span className="text-[10px] text-slate-400 font-bold">Syncing records...</span>
              </div>
            ) : userAppointments.length === 0 ? (
              <p className="text-slate-400 text-xs py-2 text-center italic font-semibold">{t.noHistory}</p>
            ) : (
              <div className="space-y-3">
                {userAppointments.slice().reverse().map((apt) => (
                  <div key={apt.id} className="border border-slate-100 rounded-2xl p-3.5 bg-slate-50/50 space-y-1.5 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="font-mono font-black text-slate-800">{apt.id}</span>
                      <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full border uppercase ${
                        apt.paymentStatus === 'Verified'
                          ? 'bg-green-50 text-green-700 border-green-200'
                          : apt.paymentStatus === 'Pending'
                          ? 'bg-amber-50 text-amber-700 border-amber-200 animate-pulse'
                          : 'bg-rose-50 text-rose-700 border-rose-200'
                      }`}>
                        {apt.paymentStatus === 'Verified' ? (lang === 'en' ? 'Payment Successful' : 'भुगतान सफल') : apt.paymentStatus === 'Pending' ? (lang === 'en' ? 'Pending Approval' : 'सत्यापन लंबित') : (lang === 'en' ? 'Rejected' : 'अस्वीकृत')}
                      </span>
                    </div>
                    <p className="font-bold text-slate-800">👤 {apt.patientName}</p>
                    <p className="text-slate-500 font-medium">📅 {apt.date} @ {apt.time}</p>
                    <p className="text-slate-400 italic font-medium">"{apt.reason}"</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {step === 'payment' && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-200/80 rounded-3xl p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">{t.paymentTitle}</h3>
            <p className="text-xs text-slate-600 leading-relaxed font-semibold">{t.paySub}</p>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3 text-xs text-slate-700">
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-bold">{t.upiIdLabel}:</span>
                <div className="flex items-center space-x-1.5">
                  <span className="font-black text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">{hospitalUpiId}</span>
                  <button 
                    onClick={handleCopyUpi} 
                    className="p-1 bg-white hover:bg-slate-100 rounded border border-slate-200 text-slate-500 transition-all shadow-sm"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-bold">Amount to Pay:</span>
                <span className="font-black text-slate-900 text-sm">₹{appointmentFee}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={triggerUpiPay}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-3.5 px-4 rounded-xl shadow-md transition-all flex items-center justify-center space-x-2 text-xs"
            >
              <Smartphone className="w-4 h-4" />
              <span>{t.btnPayNow}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
            <p className="text-[9px] text-slate-400 font-semibold text-center">{t.payInstruction}</p>
          </div>

          <form onSubmit={handleSubmitBooking} className="bg-white border border-slate-200/80 rounded-3xl p-5 shadow-sm space-y-4">
            <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center space-x-1.5">
              <ShieldCheck className="w-4.5 h-4.5 text-blue-600" />
              <span>Verify Payment Proof</span>
            </h4>

            {error && (
              <p className="text-xs text-rose-600 font-semibold mb-3 bg-rose-50 p-2.5 rounded-xl border border-rose-100 flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                <span>{error}</span>
              </p>
            )}

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                {t.uploadLabel} *
              </label>
              
              {screenshot ? (
                <div className="relative border border-slate-200 rounded-2xl p-2 bg-slate-50 flex flex-col items-center">
                  <img 
                    src={screenshot} 
                    alt="Receipt Screenshot" 
                    className="max-h-32 rounded-lg object-contain shadow-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setScreenshot(null)}
                    className="absolute top-2 right-2 p-1 bg-rose-100 hover:bg-rose-200 text-rose-700 rounded text-[9px] font-extrabold border border-rose-200 shadow-sm"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-250 bg-slate-50/50 hover:bg-slate-50 rounded-2xl p-4 cursor-pointer transition-all">
                  <input 
                    type="file" 
                    accept="image/*" 
                    required
                    onChange={handleFileChange} 
                    className="hidden" 
                  />
                  <Upload className="w-6 h-6 text-blue-500 mb-1" />
                  <span className="text-[11px] font-bold text-slate-700">Choose Image or Take Screenshot</span>
                  <span className="text-[9px] text-slate-400 mt-0.5">{t.uploadHelp}</span>
                </label>
              )}
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                {t.txnLabel} *
              </label>
              <input
                type="text"
                required
                value={utrId}
                onChange={(e) => setUtrId(e.target.value.replace(/[^A-Za-z0-9]/g, ''))}
                placeholder={t.txnPlaceholder}
                className="block w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-slate-800 font-mono font-bold text-sm tracking-widest uppercase"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !screenshot || !utrId.trim()}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-extrabold py-3 rounded-xl shadow-md transition-all text-xs"
            >
              {loading ? (
                <span className="inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              ) : (
                <span>{t.btnSubmit}</span>
              )}
            </button>
          </form>
        </div>
      )}

      {step === 'pending_receipt' && confirmedAppointment && (
        <div className="bg-white border border-slate-200/80 rounded-3xl p-5 text-center shadow-sm my-auto flex flex-col items-center justify-center py-8 space-y-4">
          <div className="w-12 h-12 bg-amber-50 rounded-full flex items-center justify-center border border-amber-100">
            <Loader2 className="w-6 h-6 text-amber-500 animate-spin" />
          </div>

          <div>
            <span className="text-[9px] bg-amber-50 text-amber-800 border border-amber-200 font-black px-3 py-0.5 rounded-full uppercase tracking-wider">
              {t.successStatus}
            </span>
            <h3 className="text-base font-black text-slate-900 tracking-tight mt-3">
              {t.successTitle}
            </h3>
            <p className="text-slate-500 text-xs mt-1.5 max-w-xs leading-relaxed font-semibold">
              {t.successBody}
            </p>
          </div>

          <div className="bg-slate-50 rounded-2xl p-3.5 w-full border border-slate-200 text-left text-xs space-y-1">
            <p className="text-slate-800 font-bold">👤 Patient: <span className="font-black">{confirmedAppointment.patientName}</span></p>
            <p className="text-slate-600 font-medium">📅 Date & Time: {confirmedAppointment.date} @ {confirmedAppointment.time}</p>
            <p className="text-slate-700 font-bold">💰 Fee: ₹{confirmedAppointment.paymentAmount}</p>
            <p className="text-slate-700 font-bold">🔒 UTR Reference: <span className="font-mono text-blue-700">{confirmedAppointment.transactionId}</span></p>
          </div>

          <button
            onClick={() => setStep('form')}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-2.5 rounded-xl shadow-md transition-all"
          >
            Go back to history
          </button>
        </div>
      )}
    </div>
  );
}
