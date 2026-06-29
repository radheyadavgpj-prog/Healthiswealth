import React, { useState, useEffect } from 'react';
import { 
  HeartPulse, 
  Calendar, 
  Brain, 
  Clock, 
  CreditCard, 
  User as UserIcon, 
  MapPin, 
  Sparkles, 
  Pill, 
  Languages, 
  Settings, 
  ShieldAlert, 
  ChevronRight, 
  PhoneCall 
} from 'lucide-react';
import DeviceShell from './components/DeviceShell';
import PhoneLogin from './components/PhoneLogin';
import AppointmentBooking from './components/AppointmentBooking';
import AITreatment from './components/AITreatment';
import PaymentStatus from './components/PaymentStatus';
import ProfileView from './components/ProfileView';
import ContactHospital from './components/ContactHospital';
import AdminPanel from './components/AdminPanel';
import { User } from './types';
import { HealthisLogo, HealthisBrandText } from './components/HealthisLogo';

type ScreenState = 'home' | 'booking' | 'ai_treatment' | 'payment_status' | 'profile' | 'contact' | 'admin';

const HEALTH_TIPS = {
  en: [
    "Drink at least 3-4 Liters (8-10 glasses) of water daily.",
    "Walk or exercise for at least 30 minutes every day.",
    "Avoid outdoor junk food and carbonated soft drinks.",
    "Get 7-8 hours of sound sleep for ideal cell recovery.",
    "Wash hands thoroughly with soap before and after taking meals."
  ],
  hi: [
    "दिन में कम से कम 3-4 लीटर (8-10 गिलास) पानी ज़रूर पीएं।",
    "हर रोज़ कम से कम 30 मिनट तक वॉक या कसरत करें।",
    "बाहरी जंक फूड और कोल्ड ड्रिंक्स से पूरी तरह परहेज़ करें।",
    "अच्छी सेहत के लिए रात में 7-8 घंटे की गहरी नींद बेहद ज़रूरी है।",
    "खाना खाने से पहले और बाद में अपने हाथ साबुन से अच्छी तरह धोएं।"
  ]
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [currentScreen, setCurrentScreen] = useState<ScreenState>('home');
  const [currentTipIndex, setCurrentTipIndex] = useState(0);
  const [lang, setLang] = useState<'en' | 'hi'>('en');

  // Load user session on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('wealthis_user');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        if (parsed && parsed.isLoggedIn) {
          setUser(parsed);
        }
      } catch (e) {
        console.error("Session load error:", e);
      }
    }
  }, []);

  // Sync session details when we enter a screen or poll
  const syncSession = async () => {
    if (!user?.phoneNumber) return;
    try {
      const res = await fetch(`/api/ai-treatment/status/${user.phoneNumber}`);
      const data = await res.json();
      if (res.ok && data.success && user.aiTreatmentStatus !== data.status) {
        const updatedUser = { ...user, aiTreatmentStatus: data.status };
        setUser(updatedUser);
        localStorage.setItem('wealthis_user', JSON.stringify(updatedUser));
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (user?.isLoggedIn) {
      syncSession();
    }
  }, [currentScreen]);

  // Rotate health tips periodically
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTipIndex(prev => (prev + 1) % HEALTH_TIPS[lang].length);
    }, 9000);
    return () => clearInterval(interval);
  }, [lang]);

  const handleLoginSuccess = (loggedInUser: User) => {
    setUser(loggedInUser);
    setCurrentScreen('home');
  };

  const handleLogout = () => {
    localStorage.removeItem('wealthis_user');
    setUser(null);
    setCurrentScreen('home');
  };

  const handleAILockStatusUpdate = (newStatus: 'locked' | 'pending' | 'verified' | 'rejected') => {
    if (user) {
      const updatedUser = { ...user, aiTreatmentStatus: newStatus };
      setUser(updatedUser);
      localStorage.setItem('wealthis_user', JSON.stringify(updatedUser));
    }
  };

  // Determine Title and Back button callback based on current screen
  const getHeaderTitle = () => {
    if (!user?.isLoggedIn) return lang === 'en' ? 'Wealthis Login' : 'वेल्थिस लॉगिन';
    switch (currentScreen) {
      case 'booking': return lang === 'en' ? 'Book Slot' : 'अपॉइंटमेंट बुक';
      case 'ai_treatment': return lang === 'en' ? 'AI Doctor Desk' : 'एआई उपचार डेस्क';
      case 'payment_status': return lang === 'en' ? 'Billing Ledger' : 'भुगतान विवरण';
      case 'profile': return lang === 'en' ? 'Patient Profile' : 'मरीज प्रोफाइल';
      case 'contact': return lang === 'en' ? 'Clinic Helpline' : 'अस्पताल संपर्क';
      case 'admin': return lang === 'en' ? 'Staff Panel' : 'कर्मचारी पैनल';
      default: return 'Wealthis';
    }
  };

  const getBackCallback = () => {
    if (currentScreen === 'home') return undefined;
    return () => setCurrentScreen('home');
  };

  const tHome = {
    en: {
      greeting: "Hello,",
      helloSub: "Patient Account",
      welcomeTitle: "Welcome to Wealthis Health",
      welcomeSub: "Pristine clinical appointments and real-time AI-powered diagnostics at your fingertips.",
      tipHeader: "Daily Clinical Advice:",
      menuLabel: "Hospital Services Menu",
      btnBooking: "Appointment Booking",
      subBooking: "Consult doctor in-person • ₹300",
      btnAITreatment: "AI Treatment Desk",
      subAITreatment: "Lifetime symptom checkers • ₹700",
      btnHistory: "My Appointments",
      subHistory: "Track scheduled clinical slots",
      btnPayments: "Payment Status Ledger",
      subPayments: "Pending and successful receipts",
      btnProfile: "Patient Profile Card",
      subProfile: "Name, Age, Gender, and mobile",
      btnContact: "Contact Hospital Helpline",
      subContact: "Direct dial support & maps",
      adminBtn: "Simulate Clinical Staff Audit Panel"
    },
    hi: {
      greeting: "नमस्ते,",
      helloSub: "मरीज का खाता",
      welcomeTitle: "वेल्थिस हेल्थ में आपका स्वागत है",
      welcomeSub: "प्रिसिजन क्लिनिकल अपॉइंटमेंट और वास्तविक समय में एआई-संचालित निदान आपकी उंगलियों पर।",
      tipHeader: "दैनिक स्वास्थ्य सलाह:",
      menuLabel: "अस्पताल सेवाएँ मेनू",
      btnBooking: "अपॉइंटमेंट बुकिंग",
      subBooking: "व्यक्तिगत रूप से डॉक्टर से परामर्श लें • ₹300",
      btnAITreatment: "एआई उपचार डेस्क",
      subAITreatment: "लाइफटाइम लक्षण जाँचकर्ता • ₹700",
      btnHistory: "मेरे अपॉइंटमेंट",
      subHistory: "निर्धारित क्लिनिकल स्लॉट ट्रैक करें",
      btnPayments: "भुगतान स्थिति इतिहास",
      subPayments: "लंबित और सफल रसीदें ट्रैक करें",
      btnProfile: "मरीज प्रोफाइल विवरण",
      subProfile: "नाम, उम्र, लिंग और मोबाइल नंबर",
      btnContact: "अस्पताल संपर्क और मानचित्र",
      subContact: "डायरेक्ट कॉल हेल्पलाइन और मैप्स",
      adminBtn: "क्लिनिकल स्टाफ ऑडिट पैनल का अनुकरण करें"
    }
  }[lang];

  return (
    <DeviceShell
      user={user}
      onLogout={handleLogout}
      title={getHeaderTitle()}
      onBack={getBackCallback()}
      hideHeader={user?.isLoggedIn && currentScreen === 'home'}
    >
      {!user?.isLoggedIn ? (
        /* Phone Login Screen with user registration support */
        <PhoneLogin onLoginSuccess={handleLoginSuccess} lang={lang} />
      ) : (
        /* Render specific sub-screens */
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          {currentScreen === 'home' && (
            <div className="flex-1 p-5 space-y-4.5 flex flex-col justify-between overflow-y-auto">
              <div className="space-y-4.5">
                
                {/* 1. TOP PATIENT HEADER & LANGUAGE TOGGLE */}
                <div className="flex items-center justify-between border-b border-slate-150 pb-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-11 h-11 bg-blue-50 border border-blue-100 rounded-full flex items-center justify-center text-blue-600 shadow-inner font-bold">
                      {user.name ? user.name.charAt(0).toUpperCase() : 'P'}
                    </div>
                    <div>
                      <h3 className="font-extrabold text-slate-800 text-sm leading-tight">
                        {tHome.greeting} {user.name}
                      </h3>
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider mt-0.5">
                        {tHome.helloSub}
                      </p>
                    </div>
                  </div>

                  {/* Language switch button */}
                  <button
                    onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
                    className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 rounded-xl font-black text-[10.5px] transition-all flex items-center space-x-1.5"
                    title="Change Language / भाषा बदलें"
                  >
                    <Languages className="w-3.5 h-3.5" />
                    <span>{lang === 'en' ? 'HINDI' : 'ENGLISH'}</span>
                  </button>
                </div>

                {/* 2. BRANDING BANNER CARD */}
                <div className="bg-gradient-to-br from-blue-600 via-blue-600 to-indigo-700 text-white rounded-3xl p-5 shadow-lg relative overflow-hidden flex items-center justify-between">
                  <div className="absolute -bottom-10 -left-6 w-32 h-32 bg-white/5 rounded-full blur-xl pointer-events-none"></div>
                  <div className="flex-1 pr-3 z-10">
                    <h2 className="text-base font-black tracking-tight text-white leading-tight">
                      {tHome.welcomeTitle}
                    </h2>
                    <p className="text-blue-100 text-[10.5px] font-semibold mt-1.5 leading-relaxed">
                      {tHome.welcomeSub}
                    </p>
                  </div>
                  <div className="shrink-0 z-10 bg-white p-1 rounded-2xl shadow-md border border-white/10">
                    <HealthisLogo size={70} className="!rounded-xl shadow-none border-0" />
                  </div>
                </div>

                {/* 3. ROTATING CLINICAL TIPS */}
                <div className="bg-amber-50/50 border border-amber-100 rounded-2xl p-3.5 flex items-start space-x-3 shadow-sm">
                  <div className="p-1.5 bg-amber-100 text-amber-700 rounded-xl shrink-0 mt-0.5">
                    <Pill className="w-3.5 h-3.5" />
                  </div>
                  <div className="space-y-0.5 text-xs">
                    <h4 className="text-[9.5px] font-black text-amber-800 uppercase tracking-wider">{tHome.tipHeader}</h4>
                    <p className="text-slate-600 font-semibold leading-relaxed">
                      {HEALTH_TIPS[lang][currentTipIndex]}
                    </p>
                  </div>
                </div>

                {/* 4. CORE SERVICES BENTO GRID */}
                <div className="space-y-3">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider pl-1">
                    {tHome.menuLabel}:
                  </p>

                  <div className="grid grid-cols-2 gap-3">
                    {/* APPOINTMENT BOOKING */}
                    <button
                      id="home-service-appointment"
                      onClick={() => setCurrentScreen('booking')}
                      className="bg-white border border-slate-200 hover:bg-slate-50 rounded-2xl p-4 flex flex-col text-left justify-between h-32 transition-all hover:scale-[1.01] active:scale-[0.99] shadow-sm cursor-pointer group"
                    >
                      <div className="p-2 bg-blue-50 text-blue-600 rounded-xl w-fit group-hover:scale-105 transition-transform">
                        <Calendar className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-extrabold text-slate-950 text-xs tracking-tight">{tHome.btnBooking}</h4>
                        <p className="text-slate-400 text-[9.5px] font-bold mt-0.5 leading-tight">{tHome.subBooking}</p>
                      </div>
                    </button>

                    {/* AI TREATMENT */}
                    <button
                      id="home-service-ai-doctor"
                      onClick={() => setCurrentScreen('ai_treatment')}
                      className="bg-white border border-slate-200 hover:bg-slate-50 rounded-2xl p-4 flex flex-col text-left justify-between h-32 transition-all hover:scale-[1.01] active:scale-[0.99] shadow-sm cursor-pointer group"
                    >
                      <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl w-fit group-hover:scale-105 transition-transform relative">
                        <Brain className="w-5 h-5" />
                        <span className="absolute -top-1 -right-1 bg-emerald-500 w-2 h-2 rounded-full animate-ping"></span>
                      </div>
                      <div>
                        <h4 className="font-extrabold text-slate-950 text-xs tracking-tight">{tHome.btnAITreatment}</h4>
                        <p className="text-slate-400 text-[9.5px] font-bold mt-0.5 leading-tight">{tHome.subAITreatment}</p>
                      </div>
                    </button>

                    {/* MY APPOINTMENTS HISTORY */}
                    <button
                      onClick={() => setCurrentScreen('booking')}
                      className="bg-white border border-slate-200 hover:bg-slate-50 rounded-2xl p-3.5 flex flex-col text-left justify-between h-28 transition-all hover:scale-[1.01] active:scale-[0.99] shadow-sm cursor-pointer group"
                    >
                      <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl w-fit group-hover:scale-105 transition-transform">
                        <Clock className="w-4.5 h-4.5" />
                      </div>
                      <div>
                        <h4 className="font-extrabold text-slate-900 text-xs tracking-tight">{tHome.btnHistory}</h4>
                        <p className="text-slate-400 text-[9px] font-bold mt-0.5 leading-tight">{tHome.subHistory}</p>
                      </div>
                    </button>

                    {/* PAYMENT LEDGER STATUS */}
                    <button
                      onClick={() => setCurrentScreen('payment_status')}
                      className="bg-white border border-slate-200 hover:bg-slate-50 rounded-2xl p-3.5 flex flex-col text-left justify-between h-28 transition-all hover:scale-[1.01] active:scale-[0.99] shadow-sm cursor-pointer group"
                    >
                      <div className="p-2 bg-slate-50 text-slate-700 border border-slate-100 rounded-xl w-fit group-hover:scale-105 transition-transform">
                        <CreditCard className="w-4.5 h-4.5" />
                      </div>
                      <div>
                        <h4 className="font-extrabold text-slate-900 text-xs tracking-tight">{tHome.btnPayments}</h4>
                        <p className="text-slate-400 text-[9px] font-bold mt-0.5 leading-tight">{tHome.subPayments}</p>
                      </div>
                    </button>

                    {/* PROFILE CARD */}
                    <button
                      onClick={() => setCurrentScreen('profile')}
                      className="bg-white border border-slate-200 hover:bg-slate-50 rounded-2xl p-3.5 flex flex-col text-left justify-between h-28 transition-all hover:scale-[1.01] active:scale-[0.99] shadow-sm cursor-pointer group"
                    >
                      <div className="p-2 bg-amber-50 text-amber-600 rounded-xl w-fit group-hover:scale-105 transition-transform">
                        <UserIcon className="w-4.5 h-4.5" />
                      </div>
                      <div>
                        <h4 className="font-extrabold text-slate-900 text-xs tracking-tight">{tHome.btnProfile}</h4>
                        <p className="text-slate-400 text-[9px] font-bold mt-0.5 leading-tight">{tHome.subProfile}</p>
                      </div>
                    </button>

                    {/* CONTACT CLINIC */}
                    <button
                      onClick={() => setCurrentScreen('contact')}
                      className="bg-white border border-slate-200 hover:bg-slate-50 rounded-2xl p-3.5 flex flex-col text-left justify-between h-28 transition-all hover:scale-[1.01] active:scale-[0.99] shadow-sm cursor-pointer group"
                    >
                      <div className="p-2 bg-rose-50 text-rose-600 rounded-xl w-fit group-hover:scale-105 transition-transform">
                        <MapPin className="w-4.5 h-4.5" />
                      </div>
                      <div>
                        <h4 className="font-extrabold text-slate-900 text-xs tracking-tight">{tHome.btnContact}</h4>
                        <p className="text-slate-400 text-[9px] font-bold mt-0.5 leading-tight">{tHome.subContact}</p>
                      </div>
                    </button>
                  </div>

                </div>
              </div>

              {/* 5. CLINICAL ADMIN SIMULATOR ENTRY */}
              <div className="pt-4 border-t border-slate-150 space-y-2.5">
                <button
                  onClick={() => setCurrentScreen('admin')}
                  className="w-full bg-slate-900 hover:bg-slate-850 text-emerald-400 border border-slate-800 rounded-2xl p-3.5 flex items-center justify-between shadow-md transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
                >
                  <div className="flex items-center space-x-3">
                    <div className="p-1.5 bg-slate-800 rounded-lg text-emerald-400 relative">
                      <Settings className="w-4 h-4 animate-spin" style={{ animationDuration: '6s' }} />
                      <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-slate-900"></span>
                    </div>
                    <span className="text-[10.5px] font-black uppercase tracking-wider">{tHome.adminBtn}</span>
                  </div>
                  <ChevronRight className="w-4 h-4" />
                </button>

                <div className="flex items-center justify-center space-x-1.5 text-[9.5px] text-slate-400 font-bold uppercase tracking-widest">
                  <Sparkles className="w-3.5 h-3.5 text-blue-500 animate-pulse" />
                  <span>Wealthis Health Platform</span>
                </div>
              </div>

            </div>
          )}

          {currentScreen === 'booking' && (
            <AppointmentBooking
              user={user}
              onBack={() => setCurrentScreen('home')}
              lang={lang}
            />
          )}

          {currentScreen === 'ai_treatment' && (
            <AITreatment
              user={user}
              onBack={() => setCurrentScreen('home')}
              onStatusUpdate={handleAILockStatusUpdate}
              lang={lang}
            />
          )}

          {currentScreen === 'payment_status' && (
            <PaymentStatus
              user={user}
              onBack={() => setCurrentScreen('home')}
              lang={lang}
            />
          )}

          {currentScreen === 'profile' && (
            <ProfileView
              user={user}
              onBack={() => setCurrentScreen('home')}
              onLogout={handleLogout}
              lang={lang}
            />
          )}

          {currentScreen === 'contact' && (
            <ContactHospital
              onBack={() => setCurrentScreen('home')}
              lang={lang}
            />
          )}

          {currentScreen === 'admin' && (
            <AdminPanel
              onBack={() => setCurrentScreen('home')}
              lang={lang}
            />
          )}
        </div>
      )}
    </DeviceShell>
  );
}
