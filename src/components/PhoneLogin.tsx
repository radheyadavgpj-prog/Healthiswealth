import React, { useState } from 'react';
import { Phone, ShieldCheck, KeyRound, AlertCircle, Sparkles, CheckCircle2, User as UserIcon, Cake, Users2 } from 'lucide-react';
import { User } from '../types';
import { HealthisLogo } from './HealthisLogo';

interface PhoneLoginProps {
  onLoginSuccess: (user: User) => void;
  lang: 'en' | 'hi';
}

export default function PhoneLogin({ onLoginSuccess, lang }: PhoneLoginProps) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'phone' | 'otp' | 'register'>('phone');
  
  // Registration Form state
  const [regName, setRegName] = useState('');
  const [regAge, setRegAge] = useState('');
  const [regGender, setRegGender] = useState('Male');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [demoOtp, setDemoOtp] = useState<string | null>(null);

  const t = {
    en: {
      loginTitle: "Login to Wealthis Health",
      loginSub: "Verify to access your secure patient dashboard and AI Treatment.",
      mobileLabel: "Mobile Number",
      btnGetOtp: "Send OTP Code",
      otpLabel: "Enter 6-Digit OTP",
      changeNum: "Change Number",
      btnVerify: "Verify & Continue",
      regTitle: "Patient Registration",
      regSub: "New patient detected! Please fill out your medical profile details.",
      regName: "Patient Full Name",
      regAge: "Age (Years)",
      regGender: "Gender",
      regMale: "Male",
      regFemale: "Female",
      regOther: "Other",
      btnRegister: "Complete Registration & Login",
      errPhone: "Please enter a valid 10-digit mobile number.",
      errOtp: "Please enter a 6-digit OTP.",
      errFields: "Please fill all registration fields correctly.",
      secureMsg: "Secure end-to-end medical patient vault active"
    },
    hi: {
      loginTitle: "वेल्थिस हेल्थ में लॉगिन करें",
      loginSub: "अपने सुरक्षित मरीज डैशबोर्ड और एआई उपचार तक पहुंचने के लिए सत्यापित करें।",
      mobileLabel: "मोबाइल नंबर",
      btnGetOtp: "ओटीपी कोड भेजें",
      otpLabel: "6-अंकीय ओटीपी दर्ज करें",
      changeNum: "नंबर बदलें",
      btnVerify: "सत्यापित करें और आगे बढ़ें",
      regTitle: "मरीज पंजीकरण",
      regSub: "नया मरीज मिला! कृपया अपना मेडिकल प्रोफाइल विवरण भरें।",
      regName: "मरीज का पूरा नाम",
      regAge: "उम्र (वर्ष)",
      regGender: "लिंग",
      regMale: "पुरुष",
      regFemale: "महिला",
      regOther: "अन्य",
      btnRegister: "पंजीकरण पूरा करें और लॉगिन करें",
      errPhone: "कृपया एक वैध 10-अंकीय मोबाइल नंबर दर्ज करें।",
      errOtp: "कृपया 6-अंकीय ओटीपी दर्ज करें।",
      errFields: "कृपया सभी पंजीकरण फ़ील्ड सही ढंग से भरें।",
      secureMsg: "सुरक्षित एंड-टू-एंड चिकित्सा मरीज सुरक्षा सक्रिय है"
    }
  }[lang];

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length <= 10) {
      setPhoneNumber(value);
    }
  };

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (phoneNumber.length < 10) {
      setError(t.errPhone);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/auth/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneNumber }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'OTP request failed.');
      }

      setDemoOtp(data.otp);
      setSuccessMsg(lang === 'en' ? 'OTP sent successfully!' : 'ओटीपी सफलतापूर्वक भेजा गया!');
      setStep('otp');
    } catch (err: any) {
      setError(err.message || 'Error requesting OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (otp.length < 6) {
      setError(t.errOtp);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneNumber, otp }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Verification failed.');
      }

      if (data.registered) {
        // User already has profile, login directly
        localStorage.setItem('wealthis_user', JSON.stringify(data.user));
        setSuccessMsg(lang === 'en' ? 'Login Successful!' : 'लॉगिन सफल रहा!');
        setTimeout(() => {
          onLoginSuccess(data.user);
        }, 800);
      } else {
        // Verification success but unregistered, proceed to registration form
        setSuccessMsg(lang === 'en' ? 'Phone verified! Please register.' : 'मोबाइल नंबर सत्यापित! कृपया पंजीकरण करें।');
        setTimeout(() => {
          setStep('register');
          setError(null);
          setSuccessMsg(null);
        }, 800);
      }
    } catch (err: any) {
      setError(err.message || 'OTP verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!regName.trim() || !regAge || !regGender) {
      setError(t.errFields);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phoneNumber,
          name: regName.trim(),
          age: regAge,
          gender: regGender
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Registration failed.');
      }

      localStorage.setItem('wealthis_user', JSON.stringify(data.user));
      setSuccessMsg(lang === 'en' ? 'Registration & Login Successful!' : 'पंजीकरण और लॉगिन सफल!');
      
      setTimeout(() => {
        onLoginSuccess(data.user);
      }, 800);
    } catch (err: any) {
      setError(err.message || 'Error saving patient registration.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between p-6 bg-white overflow-y-auto h-full">
      <div className="flex-1 flex flex-col justify-center items-center my-auto w-full">
        {step !== 'register' && (
          <HealthisLogo size={150} className="mb-5 shadow-md shadow-blue-100" />
        )}

        <h2 className="text-xl font-black text-slate-900 tracking-tight text-center">
          {step === 'register' ? t.regTitle : t.loginTitle}
        </h2>
        <p className="text-slate-500 text-xs mt-1 text-center max-w-xs font-medium leading-relaxed">
          {step === 'register' ? t.regSub : t.loginSub}
        </p>

        <div className="w-full mt-6 max-w-sm">
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl p-3 mb-4 flex items-start space-x-2">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl p-3 mb-4 flex items-start space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* STEP 1: MOBILE NUMBER ENTRY */}
          {step === 'phone' && (
            <form onSubmit={handleRequestOtp} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">
                  {t.mobileLabel}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <span className="text-slate-400 font-extrabold text-sm">+91</span>
                  </div>
                  <input
                    id="phone-input"
                    type="tel"
                    required
                    value={phoneNumber}
                    onChange={handlePhoneChange}
                    placeholder="98765 43210"
                    className="block w-full pl-12 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900 placeholder-slate-400 font-semibold tracking-wide text-base shadow-sm"
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <Phone className="w-4 h-4 text-slate-400" />
                  </div>
                </div>
              </div>

              <button
                id="get-otp-button"
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 active:scale-98 disabled:bg-blue-300 text-white font-extrabold py-3 rounded-xl shadow-md transition-all flex items-center justify-center space-x-2 text-sm"
              >
                {loading ? (
                  <span className="inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  <>
                    <span>{t.btnGetOtp}</span>
                    <Sparkles className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* STEP 2: OTP VERIFICATION */}
          {step === 'otp' && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    {t.otpLabel}
                  </label>
                  <button
                    id="change-phone-button"
                    type="button"
                    onClick={() => {
                      setStep('phone');
                      setDemoOtp(null);
                    }}
                    className="text-xs text-blue-600 hover:underline font-bold"
                  >
                    {t.changeNum}
                  </button>
                </div>
                <div className="relative">
                  <input
                    id="otp-input"
                    type="text"
                    required
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    placeholder="******"
                    className="block w-full px-4 py-2.5 pl-10 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900 text-center font-bold text-lg tracking-[0.25em] placeholder-slate-300 shadow-sm"
                  />
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <KeyRound className="w-4 h-4 text-slate-400" />
                  </div>
                </div>
              </div>

              {demoOtp && (
                <div className="bg-sky-50 border border-sky-100 rounded-xl p-3 text-center animate-pulse">
                  <p className="text-[10px] text-sky-800 font-bold">
                    🔑 Verification Code:
                  </p>
                  <button
                    id="autofill-otp"
                    type="button"
                    onClick={() => setOtp(demoOtp)}
                    className="mt-1 bg-sky-600 text-white text-xs px-3 py-1 rounded-lg hover:bg-sky-700 font-extrabold tracking-wider transition-colors shadow-sm"
                  >
                    Auto Fill {demoOtp}
                  </button>
                </div>
              )}

              <button
                id="verify-otp-button"
                type="submit"
                disabled={loading}
                className="w-full bg-emerald-600 hover:bg-emerald-700 active:scale-98 disabled:bg-emerald-300 text-white font-extrabold py-3 rounded-xl shadow-md transition-all flex items-center justify-center text-sm"
              >
                {loading ? (
                  <span className="inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  <span>{t.btnVerify}</span>
                )}
              </button>
            </form>
          )}

          {/* STEP 3: PATIENT REGISTRATION FORM */}
          {step === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase tracking-wider">
                  {t.regName}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="e.g. Radhey Yadav"
                    className="block w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900 placeholder-slate-400 font-semibold"
                  />
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <UserIcon className="w-4 h-4 text-slate-400" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase tracking-wider">
                    {t.regAge}
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      required
                      min={1}
                      max={120}
                      value={regAge}
                      onChange={(e) => setRegAge(e.target.value)}
                      placeholder="e.g. 28"
                      className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900 placeholder-slate-400 font-semibold"
                    />
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <Cake className="w-4 h-4 text-slate-400" />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase tracking-wider">
                    {t.regGender}
                  </label>
                  <div className="relative">
                    <select
                      value={regGender}
                      onChange={(e) => setRegGender(e.target.value)}
                      className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900 font-semibold bg-white"
                    >
                      <option value="Male">{t.regMale}</option>
                      <option value="Female">{t.regFemale}</option>
                      <option value="Other">{t.regOther}</option>
                    </select>
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <Users2 className="w-4 h-4 text-slate-400" />
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-wider">
                  {t.mobileLabel}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    disabled
                    value={`+91 ${phoneNumber}`}
                    className="block w-full px-4 py-2.5 border border-slate-100 bg-slate-50 rounded-xl text-slate-500 font-bold"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 active:scale-98 disabled:bg-blue-300 text-white font-extrabold py-3.5 px-4 rounded-xl shadow-md transition-all flex items-center justify-center text-xs"
              >
                {loading ? (
                  <span className="inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  <span>{t.btnRegister}</span>
                )}
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="text-center text-[9px] text-slate-400 py-2 border-t border-slate-100 flex items-center justify-center space-x-1">
        <span className="w-1 h-1 bg-emerald-500 rounded-full"></span>
        <span>{t.secureMsg}</span>
      </div>
    </div>
  );
}
