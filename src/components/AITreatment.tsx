import React, { useState, useEffect } from 'react';
import { 
  Lock, 
  Sparkles, 
  ShieldCheck, 
  Smartphone, 
  Upload, 
  Check, 
  Copy, 
  Loader2, 
  AlertCircle, 
  Brain, 
  FileText, 
  MessageSquare, 
  Pill, 
  AlertTriangle,
  ArrowLeft,
  Send,
  RefreshCw,
  Info
} from 'lucide-react';
import { User as UserType } from '../types';

interface AITreatmentProps {
  user: UserType;
  onBack: () => void;
  onStatusUpdate: (newStatus: 'locked' | 'pending' | 'verified' | 'rejected') => void;
  lang: 'en' | 'hi';
}

type AIToolMode = 'symptom' | 'summary' | 'chat';

export default function AITreatment({ user, onBack, onStatusUpdate, lang }: AITreatmentProps) {
  const [status, setStatus] = useState<'locked' | 'pending' | 'verified' | 'rejected'>(user.aiTreatmentStatus || 'locked');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Locked payment state
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [utrId, setUtrId] = useState('');
  const [copied, setCopied] = useState(false);

  // AI Active mode
  const [activeTool, setActiveTool] = useState<AIToolMode>('symptom');
  const [aiInput, setAiInput] = useState('');
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  // Chat message array
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'model'; text: string }[]>([]);

  const hospitalUpiId = '9576363972@ybl';
  const lifetimeFee = 700;
  const purpose = 'Wealthis AI Lifetime Registration';
  const upiDeepLink = `upi://pay?pa=${hospitalUpiId}&pn=Wealthis%20Health&am=${lifetimeFee}&cu=INR&tn=${encodeURIComponent(purpose)}`;

  const t = {
    en: {
      title: "AI Treatment Desk",
      lockedHeadline: "Unlock Lifetime AI Treatment",
      lockedBody: "Get 24/7 unlimited access to our clinical symptom checker, automated report summaries, medical chatbot, and discussion-ready drug recommendations.",
      feeText: "One-Time Registration Fee",
      hospitalUpi: "Hospital UPI ID",
      btnPay: "Pay ₹700 via UPI App",
      paySub: "This triggers payment pre-filled on PhonePe, GPay, Paytm, BHIM, etc.",
      uploadLabel: "Upload Payment Screenshot",
      txnLabel: "Transaction ID / UTR Code",
      btnSubmit: "Submit Proof for Staff Review",
      pendingTitle: "AI Review Pending",
      pendingBody: "Our clinical staff is manually verifying your ₹700 UPI transaction. Once approved, the AI features will be permanently unlocked.",
      rejectedTitle: "Payment proof rejected",
      rejectedBody: "Unfortunately, the transaction proof you uploaded could not be verified. Please re-submit the correct screenshot and 12-digit UTR.",
      disclaimerTitle: "AI Medical Disclaimer",
      disclaimerText: "IMPORTANT: Wealthis AI is for educational and guidance purposes only. Final medical diagnosis and treatment decisions must be made by a qualified doctor. Do not self-prescribe.",
      symptomTab: "Symptom Checker",
      summaryTab: "Report Summarizer",
      chatTab: "Health Chatbot",
      symptomLabel: "Tell AI your Symptoms",
      symptomPlaceholder: "e.g. I have a dry cough, mild throat pain and mild body ache since yesterday morning...",
      summaryLabel: "Paste Medical Report Text",
      summaryPlaceholder: "Paste blood test report, MRI, prescription text or clinical notes here...",
      chatPlaceholder: "Ask Wealthis AI anything about your health...",
      btnAnalyze: "Analyze with Wealthis AI",
      thinking: "Wealthis AI is processing...",
      btnReset: "Check New Symptoms",
      chatStart: "Hello! I am Wealthis AI. How can I assist you with your health today?"
    },
    hi: {
      title: "एआई उपचार डेस्क",
      lockedHeadline: "लाइफटाइम एआई उपचार अनलॉक करें",
      lockedBody: "हमारे क्लीनिकल लक्षण जाँचकर्ता, स्वचालित रिपोर्ट सारांश, चिकित्सा चैटबॉट और डॉक्टर-चर्चा दवाओं के सुझावों तक 24/7 असीमित पहुंच प्राप्त करें।",
      feeText: "एक बार का लाइफटाइम पंजीकरण शुल्क",
      hospitalUpi: "अस्पताल यूपीआई आईडी",
      btnPay: "यूपीआई ऐप से ₹700 भुगतान करें",
      paySub: "यह फोनपे, जीपे, पेटीएम, भीम आदि पर भुगतान ट्रिगर करता है।",
      uploadLabel: "भुगतान का स्क्रीनशॉट अपलोड करें",
      txnLabel: "ट्रांजैक्शन आईडी / यूटीआर कोड",
      btnSubmit: "कर्मचारियों की समीक्षा के लिए सबमिट करें",
      pendingTitle: "एआई सत्यापन लंबित",
      pendingBody: "हमारे अस्पताल के कर्मचारी आपके ₹700 के यूपीआई ट्रांजैक्शन की मैन्युअल रूप से पुष्टि कर रहे हैं। स्वीकृत होने पर एआई सुविधाएं स्थायी रूप से अनलॉक हो जाएंगी।",
      rejectedTitle: "भुगतान प्रमाण अस्वीकृत",
      rejectedBody: "दुर्भाग्य से, आपके द्वारा अपलोड किया गया ट्रांजैक्शन प्रमाण सत्यापित नहीं हो सका। कृपया सही स्क्रीनशॉट और 12-अंकीय यूटीआर फिर से सबमिट करें।",
      disclaimerTitle: "एआई चिकित्सा अस्वीकरण",
      disclaimerText: "महत्वपूर्ण: वेल्थिस एआई केवल मार्गदर्शन के लिए है। अंतिम चिकित्सा निदान और उपचार के निर्णय केवल एक योग्य डॉक्टर द्वारा ही किए जाने चाहिए। स्वयं दवा न लें।",
      symptomTab: "लक्षण जाँचकर्ता",
      summaryTab: "रिपोर्ट सारांश",
      chatTab: "स्वास्थ्य चैटबॉट",
      symptomLabel: "एआई को अपने लक्षण बताएं",
      symptomPlaceholder: "जैसे: मुझे कल सुबह से सूखी खांसी, हल्का गले में दर्द और शरीर में हल्का दर्द है...",
      summaryLabel: "मेडिकल रिपोर्ट टेक्स्ट पेस्ट करें",
      summaryPlaceholder: "ब्लड टेस्ट रिपोर्ट, एमआरआई, प्रिस्क्रिप्शन या क्लिनिकल नोट्स यहाँ पेस्ट करें...",
      chatPlaceholder: "अपने स्वास्थ्य के बारे में वेल्थिस एआई से कुछ भी पूछें...",
      btnAnalyze: "वेल्थिस एआई से विश्लेषण करें",
      thinking: "वेल्थिस एआई प्रोसेसिंग कर रहा है...",
      btnReset: "नए लक्षण जाँचें",
      chatStart: "नमस्ते! मैं वेल्थिस एआई हूँ। आज मैं आपके स्वास्थ्य में कैसे मदद कर सकता हूँ?"
    }
  }[lang];

  // Sync user status changes
  const checkStatus = async () => {
    try {
      const res = await fetch(`/api/ai-treatment/status/${user.phoneNumber}`);
      const data = await res.json();
      if (res.ok && data.success) {
        setStatus(data.status);
        onStatusUpdate(data.status);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    checkStatus();
    const interval = setInterval(checkStatus, 15000); // Poll status every 15s
    return () => clearInterval(interval);
  }, []);

  const handleCopyUpi = () => {
    navigator.clipboard.writeText(hospitalUpiId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 3 * 1024 * 1024) {
        setError(lang === 'en' ? 'File size cannot exceed 3MB.' : 'फ़ाइल का आकार 3MB से अधिक नहीं होना चाहिए।');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshot(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!screenshot) {
      setError(lang === 'en' ? 'Payment screenshot is required.' : 'भुगतान स्क्रीनशॉट आवश्यक है।');
      return;
    }
    if (!utrId.trim() || utrId.trim().length < 6) {
      setError(lang === 'en' ? 'Valid Transaction ID / UTR is required.' : 'वैध ट्रांजैक्शन आईडी / यूटीआर आवश्यक है।');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/ai-treatment/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mobileNumber: user.phoneNumber,
          patientName: user.name,
          transactionId: utrId.trim(),
          paymentScreenshot: screenshot
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Server error.');
      }

      setStatus('pending');
      onStatusUpdate('pending');
      setScreenshot(null);
      setUtrId('');
    } catch (err: any) {
      setError(err.message || 'Error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleAIQuery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiInput.trim()) return;

    setAiLoading(true);
    setAiResponse(null);

    const mode = activeTool === 'symptom' ? 'symptom_checker' : activeTool === 'summary' ? 'report_summarizer' : 'chatbot';
    
    const requestMessages = [
      { role: 'user', text: aiInput }
    ];

    try {
      const response = await fetch('/api/ai-doctor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: requestMessages, mode }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'AI Server response failed.');
      }

      setAiResponse(data.text);
    } catch (err: any) {
      setAiResponse(lang === 'en' 
        ? "⚠️ Wealthis AI is currently under high load. Please try again shortly."
        : "⚠️ वेल्थिस एआई पर अभी अत्यधिक लोड है। कृपया थोड़ी देर बाद फिर से प्रयास करें।"
      );
    } finally {
      setAiLoading(false);
    }
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiInput.trim()) return;

    const userMsg = { role: 'user' as const, text: aiInput };
    const updatedMessages = [...chatMessages, userMsg];
    setChatMessages(updatedMessages);
    setAiInput('');
    setAiLoading(true);

    try {
      const response = await fetch('/api/ai-doctor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: updatedMessages, mode: 'chatbot' }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error.');
      }

      setChatMessages(prev => [...prev, { role: 'model', text: data.text }]);
    } catch (err) {
      setChatMessages(prev => [...prev, { role: 'model', text: "⚠️ Connection error." }]);
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col p-5 bg-slate-50 relative h-full overflow-y-auto">
      {/* Header bar */}
      <div className="flex items-center space-x-2.5 mb-4 shrink-0">
        <button
          onClick={onBack}
          className="p-2 bg-white hover:bg-slate-100 active:bg-slate-200 border border-slate-200/80 rounded-xl transition-all shadow-sm text-slate-700"
        >
          <ArrowLeft className="w-4 h-4 text-slate-700" />
        </button>
        <h2 className="text-base font-extrabold text-slate-900 tracking-tight">{t.title}</h2>
      </div>

      {/* CASE 1: LOCKED STATE (SHOW ₹700 UPI PROCESS) */}
      {(status === 'locked' || status === 'rejected') && (
        <div className="space-y-5 animate-fade-in">
          <div className="bg-gradient-to-br from-blue-700 to-sky-600 text-white rounded-3xl p-5 shadow-lg relative overflow-hidden">
            <Lock className="w-16 h-16 absolute right-4 top-4 text-white/10" />
            <h3 className="font-extrabold text-base flex items-center space-x-2">
              <Brain className="w-5 h-5 text-emerald-300" />
              <span>{t.lockedHeadline}</span>
            </h3>
            <p className="text-xs text-blue-100 mt-2 font-medium leading-relaxed">
              {t.lockedBody}
            </p>

            <div className="mt-4 pt-3 border-t border-white/20">
              <span className="text-[10px] text-blue-200 block font-bold uppercase">{t.feeText}</span>
              <span className="text-3xl font-black">₹700.00</span>
              <span className="text-[10px] bg-emerald-500 text-white px-2 py-0.5 rounded-full font-black uppercase ml-2 inline-block">LIFETIME ACCESS</span>
            </div>
          </div>

          {status === 'rejected' && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl p-4 flex items-start space-x-2.5 text-xs">
              <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-black">{t.rejectedTitle}</p>
                <p className="font-medium mt-0.5 leading-relaxed">{t.rejectedBody}</p>
              </div>
            </div>
          )}

          {error && (
            <p className="text-xs text-rose-600 font-semibold bg-rose-50 p-2.5 rounded-xl border border-rose-100 flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
              <span>{error}</span>
            </p>
          )}

          {/* UPI DETAILS */}
          <div className="bg-white border border-slate-200/80 rounded-3xl p-5 shadow-sm space-y-4">
            <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">{t.hospitalUpi}</h4>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3.5 text-xs text-slate-700 font-medium">
              <div className="flex justify-between items-center">
                <span>Hospital UPI ID:</span>
                <div className="flex items-center space-x-1.5">
                  <span className="font-black text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded border border-blue-100">{hospitalUpiId}</span>
                  <button 
                    onClick={handleCopyUpi} 
                    className="p-1 bg-white hover:bg-slate-100 rounded border border-slate-200 text-slate-500 transition-all shadow-sm"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span>Fee Amount:</span>
                <span className="font-black text-slate-900 text-sm">₹{lifetimeFee}</span>
              </div>
            </div>

            <button
              onClick={() => window.open(upiDeepLink, '_blank')}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-3.5 px-4 rounded-xl shadow-md transition-all flex items-center justify-center space-x-2 text-xs"
            >
              <Smartphone className="w-4 h-4" />
              <span>{t.btnPay}</span>
            </button>
            <p className="text-[9px] text-slate-400 font-semibold text-center">{t.paySub}</p>
          </div>

          {/* PAYMENT SUBMIT FORM */}
          <form onSubmit={handlePaymentSubmit} className="bg-white border border-slate-200/80 rounded-3xl p-5 shadow-sm space-y-4">
            <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center space-x-1.5">
              <ShieldCheck className="w-4.5 h-4.5 text-blue-600" />
              <span>Submit AI Registration Proof</span>
            </h4>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                {t.uploadLabel} *
              </label>
              
              {screenshot ? (
                <div className="relative border border-slate-200 rounded-2xl p-2 bg-slate-50 flex flex-col items-center">
                  <img src={screenshot} alt="Receipt" className="max-h-32 rounded-lg object-contain shadow-sm" />
                  <button
                    type="button"
                    onClick={() => setScreenshot(null)}
                    className="absolute top-2 right-2 p-1 bg-rose-100 hover:bg-rose-200 text-rose-700 rounded text-[9px] font-extrabold"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-250 bg-slate-50/50 hover:bg-slate-50 rounded-2xl p-4 cursor-pointer transition-all">
                  <input type="file" accept="image/*" required onChange={handleFileChange} className="hidden" />
                  <Upload className="w-6 h-6 text-blue-500 mb-1" />
                  <span className="text-[11px] font-bold text-slate-700">Select Screenshot</span>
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
                placeholder="Enter 12-digit UPI reference number"
                className="block w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-slate-800 font-mono font-bold text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !screenshot || !utrId.trim()}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-extrabold py-3.5 px-4 rounded-xl shadow-md transition-all text-xs"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : <span>{t.btnSubmit}</span>}
            </button>
          </form>

          {/* Clinical Disclaimer info box */}
          <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 flex items-start space-x-2.5">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-0.5 text-xs text-amber-800 leading-normal">
              <p className="font-extrabold">{t.disclaimerTitle}</p>
              <p className="font-medium">{t.disclaimerText}</p>
            </div>
          </div>
        </div>
      )}

      {/* CASE 2: PENDING APPROVAL VIEW */}
      {status === 'pending' && (
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 text-center shadow-sm my-auto flex flex-col items-center justify-center py-10 space-y-4">
          <div className="w-14 h-14 bg-amber-50 rounded-full flex items-center justify-center border border-amber-100">
            <Loader2 className="w-7 h-7 text-amber-500 animate-spin" />
          </div>

          <div>
            <span className="text-[10px] bg-amber-50 border border-amber-200 text-amber-800 font-black px-3.5 py-1 rounded-full uppercase tracking-wider">
              {t.pendingTitle}
            </span>
            <h3 className="text-base font-black text-slate-900 tracking-tight mt-3">
              Wealthis AI Verification Queue
            </h3>
            <p className="text-slate-500 text-xs mt-1.5 max-w-xs leading-relaxed font-semibold">
              {t.pendingBody}
            </p>
          </div>

          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 text-left space-y-1">
            <p className="text-blue-800 font-black text-[11px] uppercase tracking-wider">⚙️ Simulation Instruction:</p>
            <p className="text-blue-600 text-[10.5px] leading-relaxed font-bold">
              Access the <span className="font-black">Admin Panel</span> from the Home Screen, go to AI requests, and approve this payment to instantly unlock lifetime diagnostic features!
            </p>
          </div>

          <button
            onClick={checkStatus}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold py-2.5 px-4 rounded-xl transition-all shadow-sm flex items-center space-x-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh Verification Status</span>
          </button>
        </div>
      )}

      {/* CASE 3: VERIFIED LIFETIME UNLOCKED STATE */}
      {status === 'verified' && (
        <div className="space-y-4 flex-1 flex flex-col h-full animate-fade-in">
          {/* Tool tab switcher */}
          <div className="grid grid-cols-3 gap-2 bg-slate-100 p-1.5 rounded-2xl shrink-0">
            <button
              onClick={() => { setActiveTool('symptom'); setAiResponse(null); setAiInput(''); }}
              className={`py-2 px-1 text-[10px] sm:text-xs font-black rounded-xl transition-all flex flex-col items-center space-y-1 ${
                activeTool === 'symptom' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Brain className="w-4 h-4" />
              <span>{t.symptomTab}</span>
            </button>
            <button
              onClick={() => { setActiveTool('summary'); setAiResponse(null); setAiInput(''); }}
              className={`py-2 px-1 text-[10px] sm:text-xs font-black rounded-xl transition-all flex flex-col items-center space-y-1 ${
                activeTool === 'summary' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>{t.summaryTab}</span>
            </button>
            <button
              onClick={() => { setActiveTool('chat'); setChatMessages([{ role: 'model', text: t.chatStart }]); }}
              className={`py-2 px-1 text-[10px] sm:text-xs font-black rounded-xl transition-all flex flex-col items-center space-y-1 ${
                activeTool === 'chat' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              <span>{t.chatTab}</span>
            </button>
          </div>

          {/* DISCLAIMER FLOATER */}
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 flex items-start space-x-2 shrink-0">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-[10px] text-amber-800 leading-normal font-bold">
              {t.disclaimerText}
            </p>
          </div>

          {/* ACTIVE SCREEN WORKSPACE */}
          <div className="flex-1 flex flex-col min-h-0 bg-white border border-slate-200/80 rounded-3xl p-4 shadow-sm">
            
            {/* Symptom Checker or Report summary */}
            {(activeTool === 'symptom' || activeTool === 'summary') && (
              <div className="flex-grow flex flex-col min-h-0">
                {!aiResponse ? (
                  <form onSubmit={handleAIQuery} className="flex-1 flex flex-col justify-between">
                    <div className="space-y-3">
                      <label className="text-xs font-black text-slate-800 uppercase tracking-wider block">
                        {activeTool === 'symptom' ? t.symptomLabel : t.summaryLabel}
                      </label>
                      <textarea
                        required
                        rows={6}
                        value={aiInput}
                        onChange={(e) => setAiInput(e.target.value)}
                        placeholder={activeTool === 'symptom' ? t.symptomPlaceholder : t.summaryPlaceholder}
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 text-slate-800 text-xs font-medium resize-none shadow-inner"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={aiLoading || !aiInput.trim()}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-3 px-4 rounded-xl shadow-md flex items-center justify-center space-x-1.5 text-xs cursor-pointer mt-4"
                    >
                      {aiLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>{t.thinking}</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 text-emerald-300" />
                          <span>{t.btnAnalyze}</span>
                        </>
                      )}
                    </button>
                  </form>
                ) : (
                  <div className="flex-1 flex flex-col min-h-0 justify-between">
                    <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-xs">
                      {/* Subtitle indicator */}
                      <div className="flex items-center space-x-1 text-emerald-700 font-extrabold uppercase tracking-wider text-[10px] bg-emerald-50 w-fit px-2.5 py-0.5 rounded-lg border border-emerald-100">
                        <Pill className="w-3.5 h-3.5" />
                        <span>Wealthis Diagnostic Guidance</span>
                      </div>

                      <div className="whitespace-pre-wrap leading-relaxed text-slate-700 bg-slate-50/50 p-4 border border-slate-100 rounded-2xl font-medium">
                        {aiResponse}
                      </div>
                    </div>

                    <button
                      onClick={() => setAiResponse(null)}
                      className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-black py-2.5 rounded-xl text-xs transition-all mt-4 border border-slate-200"
                    >
                      {t.btnReset}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Health Chatbot mode */}
            {activeTool === 'chat' && (
              <div className="flex-1 flex flex-col min-h-0 justify-between">
                <div className="flex-1 overflow-y-auto space-y-3 mb-3 pr-1">
                  {chatMessages.map((msg, i) => (
                    <div key={i} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} space-y-1`}>
                      <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs font-medium leading-relaxed shadow-sm ${
                        msg.role === 'user' 
                          ? 'bg-blue-600 text-white rounded-br-none' 
                          : 'bg-slate-50 border border-slate-100 text-slate-800 rounded-bl-none'
                      }`}>
                        {msg.role === 'model' && i === 0 && (
                          <div className="text-[9px] font-black uppercase text-blue-700 tracking-wider mb-1 flex items-center space-x-1">
                            <Sparkles className="w-3 h-3 text-emerald-500" />
                            <span>Dr. Wealthis Health AI</span>
                          </div>
                        )}
                        <p className="whitespace-pre-wrap">{msg.text}</p>
                      </div>
                    </div>
                  ))}
                  {aiLoading && (
                    <div className="flex items-center space-x-2 bg-slate-50 border border-slate-100 rounded-2xl px-3.5 py-2 text-slate-500 text-xs w-fit shadow-sm">
                      <Loader2 className="w-3.5 h-3.5 text-blue-500 animate-spin" />
                      <span className="font-semibold animate-pulse">{t.thinking}</span>
                    </div>
                  )}
                </div>

                <form onSubmit={handleSendChat} className="flex items-center space-x-2 border-t border-slate-100 pt-3">
                  <input
                    type="text"
                    value={aiInput}
                    onChange={(e) => setAiInput(e.target.value)}
                    placeholder={t.chatPlaceholder}
                    className="flex-grow bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!aiInput.trim() || aiLoading}
                    className="p-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow cursor-pointer transition-colors"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            )}

          </div>
        </div>
      )}
    </div>
  );
}
