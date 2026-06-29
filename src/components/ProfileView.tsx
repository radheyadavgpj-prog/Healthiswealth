import React from 'react';
import { User as UserIcon, Phone, Cake, Users, Shield, LogOut, ArrowLeft } from 'lucide-react';
import { User } from '../types';

interface ProfileViewProps {
  user: User;
  onBack: () => void;
  onLogout: () => void;
  lang: 'en' | 'hi';
}

export default function ProfileView({ user, onBack, onLogout, lang }: ProfileViewProps) {
  const t = {
    en: {
      title: "Patient Profile",
      subtitle: "Personal medical registry & credentials.",
      nameLabel: "Patient Name",
      phoneLabel: "Registered Mobile",
      ageLabel: "Age (Years)",
      genderLabel: "Gender",
      statusLabel: "AI Status Eligibility",
      aiVerified: "Unlocked Lifetime",
      aiLocked: "Locked (Fee ₹700)",
      aiPending: "Pending Verification",
      btnLogout: "Log Out Account",
      secureVault: "Patient profile is stored in our secure medical server."
    },
    hi: {
      title: "प्रोफाइल विवरण",
      subtitle: "व्यक्तिगत चिकित्सा रजिस्ट्री और क्रेडेंशियल।",
      nameLabel: "मरीज का नाम",
      phoneLabel: "पंजीकृत मोबाइल नंबर",
      ageLabel: "उम्र (वर्ष)",
      genderLabel: "लिंग",
      statusLabel: "एआई उपचार स्थिति",
      aiVerified: "लाइफटाइम अनलॉक",
      aiLocked: "लॉक (शुल्क ₹700)",
      aiPending: "सत्यापन लंबित",
      btnLogout: "अकाउंट लॉग आउट करें",
      secureVault: "मरीज की प्रोफाइल हमारे सुरक्षित चिकित्सा सर्वर में संग्रहित है।"
    }
  }[lang];

  return (
    <div className="flex-1 flex flex-col p-5 bg-slate-50 relative h-full overflow-y-auto">
      {/* Top Header */}
      <div className="flex items-center space-x-2.5 mb-4 shrink-0">
        <button
          onClick={onBack}
          className="p-2 bg-white hover:bg-slate-100 border border-slate-200/80 rounded-xl shadow-sm text-slate-700"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h2 className="text-base font-extrabold text-slate-900 tracking-tight">{t.title}</h2>
      </div>

      <p className="text-xs text-slate-500 font-medium leading-relaxed mb-5">{t.subtitle}</p>

      {/* Profile Card */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-5 shadow-sm space-y-4">
        <div className="flex items-center space-x-3.5 pb-4 border-b border-slate-100">
          <div className="w-11 h-11 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center border border-blue-100 shrink-0 font-bold">
            {user.name ? user.name.charAt(0).toUpperCase() : 'P'}
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-slate-900 leading-none">{user.name || 'Anonymous Patient'}</h3>
            <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase tracking-wider">Patient Card</p>
          </div>
        </div>

        {/* Info Rows */}
        <div className="space-y-4 text-xs font-semibold">
          <div className="flex justify-between items-center">
            <span className="text-slate-400 flex items-center space-x-2">
              <UserIcon className="w-4 h-4 text-slate-400" />
              <span>{t.nameLabel}:</span>
            </span>
            <span className="text-slate-800 font-black">{user.name}</span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-slate-400 flex items-center space-x-2">
              <Phone className="w-4 h-4 text-slate-400" />
              <span>{t.phoneLabel}:</span>
            </span>
            <span className="text-slate-800 font-black">+91 {user.phoneNumber}</span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-slate-400 flex items-center space-x-2">
              <Cake className="w-4 h-4 text-slate-400" />
              <span>{t.ageLabel}:</span>
            </span>
            <span className="text-slate-800 font-black">{user.age} yrs</span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-slate-400 flex items-center space-x-2">
              <Users className="w-4 h-4 text-slate-400" />
              <span>{t.genderLabel}:</span>
            </span>
            <span className="text-slate-800 font-black">
              {lang === 'en' ? user.gender : (user.gender === 'Male' ? 'पुरुष' : user.gender === 'Female' ? 'महिला' : 'अन्य')}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-slate-400 flex items-center space-x-2">
              <Shield className="w-4 h-4 text-slate-400" />
              <span>{t.statusLabel}:</span>
            </span>
            <span className={`text-[9px] font-black px-2 py-0.5 rounded-full border uppercase ${
              user.aiTreatmentStatus === 'verified'
                ? 'bg-green-50 text-green-700 border-green-200'
                : user.aiTreatmentStatus === 'pending'
                ? 'bg-amber-50 text-amber-700 border-amber-200'
                : 'bg-rose-50 text-rose-700 border-rose-200'
            }`}>
              {user.aiTreatmentStatus === 'verified' ? t.aiVerified : user.aiTreatmentStatus === 'pending' ? t.aiPending : t.aiLocked}
            </span>
          </div>
        </div>
      </div>

      <button
        onClick={onLogout}
        className="mt-6 w-full bg-rose-50 hover:bg-rose-100 border border-rose-200/80 text-rose-700 font-black py-3 px-4 rounded-xl shadow-sm transition-all flex items-center justify-center space-x-2 text-xs"
      >
        <LogOut className="w-4 h-4" />
        <span>{t.btnLogout}</span>
      </button>

      <p className="mt-4 text-center text-[10px] text-slate-400 font-semibold italic">{t.secureVault}</p>
    </div>
  );
}
