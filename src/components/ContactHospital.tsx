import React from 'react';
import { Mail, Phone, MapPin, ArrowLeft, ExternalLink, Clock, Calendar } from 'lucide-react';

interface ContactHospitalProps {
  onBack: () => void;
  lang: 'en' | 'hi';
}

export default function ContactHospital({ onBack, lang }: ContactHospitalProps) {
  const hospitalEmail = 'Wealthishealth112233@gmail.com';
  const hospitalPhone = '9576363972';

  const t = {
    en: {
      title: "Contact Hospital",
      subtitle: "Get in touch with clinical staff or locate our facility.",
      callLabel: "Hospital Contact Number",
      emailLabel: "Clinical Email Support",
      addressLabel: "Hospital Campus Address",
      addressValue: "Wealthis Health Care, Bypass Main Road, Near AIIMS Campus, Patna, Bihar - 800014",
      hoursLabel: "Clinical OPD Timing",
      hoursValue: "Mon - Sat: 09:00 AM - 08:00 PM (IST)",
      btnCall: "Call Hospital Now",
      btnEmail: "Send Clinical Inquiry",
      btnMap: "Get Driving Directions"
    },
    hi: {
      title: "अस्पताल से संपर्क करें",
      subtitle: "चिकित्सा कर्मचारियों से संपर्क करें या हमारे स्थान का पता लगाएं।",
      callLabel: "अस्पताल संपर्क नंबर",
      emailLabel: "चिकित्सीय ईमेल सहायता",
      addressLabel: "अस्पताल परिसर का पता",
      addressValue: "वेल्थिस हेल्थ केयर, बाईपास मेन रोड, एम्स कैंपस के पास, पटना, बिहार - 800014",
      hoursLabel: "क्लीनिक का समय",
      hoursValue: "सोम - शनि: सुबह 09:00 बजे से रात 08:00 बजे तक (IST)",
      btnCall: "अभी अस्पताल कॉल करें",
      btnEmail: "चिकित्सीय प्रश्न भेजें",
      btnMap: "नेविगेशन दिशा-निर्देश"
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

      {/* Info cards */}
      <div className="space-y-4">
        {/* Contact list card */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-5 shadow-sm space-y-4 text-xs font-semibold text-slate-700">
          
          <div className="space-y-1.5">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">{t.callLabel}</span>
            <div className="flex justify-between items-center bg-slate-50 p-3 rounded-2xl border border-slate-100">
              <span className="font-black text-slate-900 text-sm tracking-wide">+91 {hospitalPhone}</span>
              <a 
                href={`tel:${hospitalPhone}`}
                className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-xl font-bold text-[10px] uppercase shadow-sm transition-all"
              >
                {t.btnCall}
              </a>
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">{t.emailLabel}</span>
            <div className="flex justify-between items-center bg-slate-50 p-3 rounded-2xl border border-slate-100">
              <span className="font-black text-slate-900 text-xs truncate max-w-[150px]">{hospitalEmail}</span>
              <a 
                href={`mailto:${hospitalEmail}`}
                className="bg-sky-600 hover:bg-sky-700 text-white px-3 py-1.5 rounded-xl font-bold text-[10px] uppercase shadow-sm transition-all"
              >
                {t.btnEmail}
              </a>
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">{t.hoursLabel}</span>
            <div className="flex items-center space-x-2 text-slate-800">
              <Clock className="w-4 h-4 text-blue-500" />
              <span className="font-extrabold">{t.hoursValue}</span>
            </div>
          </div>

          <div className="space-y-1 pt-2 border-t border-slate-100">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">{t.addressLabel}</span>
            <div className="flex items-start space-x-2 text-slate-600 leading-normal">
              <MapPin className="w-4.5 h-4.5 text-rose-500 shrink-0 mt-0.5" />
              <span className="font-medium">{t.addressValue}</span>
            </div>
          </div>

        </div>

        {/* Embedded Map card */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-4 shadow-sm space-y-3.5">
          <div className="h-40 rounded-2xl overflow-hidden border border-slate-150 relative">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3598.411603831889!2d85.04022877626992!3d25.591244077461937!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39ed577ed3510e8d%3A0x70df161f36402ecf!2sAIIMS%20Patna!5e0!3m2!1sen!2sin!4v1719572124505!5m2!1sen!2sin"
              className="w-full h-full border-none"
              allowFullScreen={false}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
          </div>

          <a
            href="https://maps.app.goo.gl/YVdf161f36402ecf"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold py-2.5 px-4 rounded-xl flex items-center justify-center space-x-1 text-xs transition-all border border-slate-200"
          >
            <span>{t.btnMap}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
