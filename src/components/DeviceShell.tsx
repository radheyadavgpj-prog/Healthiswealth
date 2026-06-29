import React, { useState, useEffect } from 'react';
import { Wifi, Battery, Signal, User, LogOut } from 'lucide-react';
import { User as UserType } from '../types';
import { HealthisBrandText } from './HealthisLogo';

interface DeviceShellProps {
  children: React.ReactNode;
  user: UserType | null;
  onLogout: () => void;
  title: string;
  onBack?: () => void;
  hideHeader?: boolean;
}

export default function DeviceShell({ children, user, onLogout, title, onBack, hideHeader = false }: DeviceShellProps) {
  const [time, setTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      let hours = now.getHours();
      const minutes = now.getMinutes().toString().padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12; // the hour '0' should be '12'
      setTime(`${hours}:${minutes} ${ampm}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000 * 60);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-0 sm:p-6 transition-colors duration-300">
      {/* Phone frame wrapper */}
      <div className="w-full max-w-md bg-white sm:rounded-[40px] sm:shadow-2xl border-0 sm:border-8 border-slate-900 overflow-hidden relative flex flex-col h-screen sm:h-[840px]">
        
        {/* Device Status Bar */}
        <div className="bg-slate-900 text-white px-6 py-2.5 flex justify-between items-center text-xs font-medium tracking-tight select-none">
          <div>{time}</div>
          {/* Speaker notch representation for desktop */}
          <div className="hidden sm:block absolute left-1/2 transform -translate-x-1/2 top-1.5 w-24 h-4 bg-slate-950 rounded-full border border-slate-800"></div>
          <div className="flex items-center space-x-2">
            <Signal className="w-3.5 h-3.5 text-emerald-400" />
            <Wifi className="w-3.5 h-3.5 text-sky-400" />
            <div className="flex items-center space-x-1">
              <span className="text-[10px]">98%</span>
              <Battery className="w-4 h-4 text-emerald-400 fill-emerald-400" />
            </div>
          </div>
        </div>

        {/* Application Header Bar */}
        {!hideHeader && (
          <header className="bg-white border-b border-slate-200 text-slate-900 px-6 py-4 flex items-center justify-between shadow-sm">
            <div className="flex items-center space-x-3">
              {onBack && (
                <button 
                  id="back-button"
                  onClick={onBack}
                  className="p-1.5 hover:bg-slate-100 active:bg-slate-200 rounded-xl transition-all text-slate-700"
                  aria-label="Back"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
              )}
              <div>
                <div className="flex items-center space-x-2">
                  {title === 'Healthis' || title === 'Wealthis' ? (
                    <HealthisBrandText size="text-xl" />
                  ) : (
                    <>
                      <div className="w-6.5 h-6.5 bg-blue-600 rounded-lg flex items-center justify-center shadow-md shadow-blue-100">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                      </div>
                      <h1 id="app-title" className="font-extrabold text-xl text-slate-900 tracking-tight">{title}</h1>
                    </>
                  )}
                </div>
                {user?.isLoggedIn && (
                  <div className="text-[10px] text-slate-500 font-semibold flex items-center space-x-1.5 mt-0.5">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full inline-block animate-pulse"></span>
                    <span>+91 {user.phoneNumber.slice(-10)}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <a
                id="header-call-hospital"
                href="tel:9576363972"
                className="p-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 rounded-xl transition-all flex items-center justify-center shadow-sm"
                title="Call Hospital (95763 63972)"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                </svg>
              </a>

              {user?.isLoggedIn && (
                <button
                  id="logout-button"
                  onClick={onLogout}
                  className="text-xs text-blue-600 font-bold hover:underline py-1.5 px-3 bg-blue-50/70 hover:bg-blue-100/80 active:scale-95 rounded-xl transition-all duration-150"
                  title="Logout"
                >
                  Logout
                </button>
              )}
            </div>
          </header>
        )}

        {/* Dynamic Content Area */}
        <main className="flex-1 overflow-y-auto bg-slate-50 flex flex-col">
          {children}
        </main>

        {/* Android bottom nav bar simulator */}
        <div className="bg-slate-900 py-3 px-12 flex justify-between items-center select-none">
          <div className="w-3.5 h-3.5 border-2 border-slate-400 rounded-sm transform rotate-45 opacity-60"></div>
          <div className="w-12 h-1.5 bg-slate-400 rounded-full opacity-60"></div>
          <div className="w-3.5 h-3.5 rounded-full border-2 border-slate-400 opacity-60"></div>
        </div>
      </div>
    </div>
  );
}
