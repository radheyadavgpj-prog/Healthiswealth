import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
}

/**
 * High-fidelity vector SVG representation of the Wealthis Health Logo.
 * Designed to look pixel-perfect, responsive, and identical to the requested icon.
 */
export function HealthisLogo({ className = '', size = 200 }: LogoProps) {
  return (
    <div 
      className={`relative bg-white rounded-[40px] shadow-md border border-slate-100 flex flex-col overflow-hidden select-none ${className}`}
      style={{ width: size, height: size }}
    >
      {/* Top logo area */}
      <div className="flex-1 flex flex-col items-center justify-center p-4 pb-1">
        {/* Heart, Doctor, Hand Graphic */}
        <div className="w-1/2 h-1/2 relative flex items-center justify-center">
          <svg
            viewBox="0 0 200 200"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full"
          >
            {/* Blue Heart Shape */}
            <path
              d="M100 160C100 160 30 110 30 65C30 35 55 15 80 15C90 15 100 22 100 22C100 22 110 15 120 15C145 15 170 35 170 65C170 110 100 160 100 160Z"
              stroke="#0284c7"
              strokeWidth="10"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />

            {/* Doctor Silhouette inside the Heart */}
            {/* Head */}
            <circle cx="100" cy="55" r="18" fill="#0284c7" />
            {/* Body / Shoulders */}
            <path
              d="M72 105C72 90 80 80 100 80C120 80 128 90 128 105V115H72V105Z"
              fill="#0284c7"
            />
            {/* White Medical Cross on chest */}
            <path
              d="M96 90H104M100 86V94"
              stroke="white"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            {/* Stethoscope around neck */}
            <path
              d="M85 80C85 92 90 98 100 98C110 98 115 92 115 80"
              stroke="#0284c7"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <circle cx="85" cy="80" r="4" fill="#0284c7" />
            <circle cx="115" cy="80" r="4" fill="#0284c7" />

            {/* Green Pulse / Heartbeat Line (overlapping right side of heart) */}
            <path
              d="M125 75H138L143 55L149 95L155 65L160 80L165 75H175"
              stroke="#10b981"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Green Hand cradling the heart at the bottom */}
            <path
              d="M60 125C70 120 95 128 120 122C135 118 152 110 165 115C168 116 168 122 162 125C148 132 125 145 100 148C80 150 65 142 55 135"
              fill="#10b981"
              stroke="#10b981"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Text Logo "Wealthis Health" */}
        <div className="text-center mt-2 flex flex-col items-center">
          <div className="flex items-center">
            <span className="text-[20px] font-black text-[#023e8a] tracking-tight leading-none">Wealth</span>
            <span className="text-[20px] font-black text-[#10b981] tracking-tight leading-none flex items-start">
              i
              <span className="text-[20px] font-black text-[#10b981]">s</span>
            </span>
            <span className="text-[20px] font-black text-[#023e8a] tracking-tight leading-none ml-1">Health</span>
            {/* Custom Heart Dot */}
            <span className="absolute text-emerald-500 font-extrabold text-[8px] animate-pulse" style={{ transform: 'translate(112px, -12px)' }}>
              💚
            </span>
          </div>
          
          <div className="flex items-center space-x-1 mt-1">
            <span className="text-[7px] font-extrabold text-sky-800 tracking-wider uppercase">AI Treatment</span>
            <span className="text-[7px] text-emerald-500">•</span>
            <span className="text-[7px] font-extrabold text-sky-800 tracking-wider uppercase">Appointment</span>
            <span className="text-[7px] text-emerald-500">•</span>
            <span className="text-[7px] font-extrabold text-sky-800 tracking-wider uppercase">Android</span>
          </div>
        </div>
      </div>

      {/* Bottom Wave Footer with three sub-icons */}
      <div className="bg-[#0284c7] h-11 px-4 flex items-center justify-around border-t border-[#0274b0] shrink-0">
        {/* Robot face */}
        <div className="text-white flex flex-col items-center justify-center opacity-90 hover:opacity-100 transition-opacity">
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 8V4H8" />
            <rect width="16" height="12" x="4" y="8" rx="2" />
            <path d="M9 13h.01" />
            <path d="M15 13h.01" />
            <path d="M10 16h4" />
          </svg>
        </div>
        
        {/* Divider */}
        <div className="h-5 w-[1px] bg-sky-400/40" />

        {/* Calendar clock */}
        <div className="text-white flex flex-col items-center justify-center opacity-90 hover:opacity-100 transition-opacity">
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8 2v4M16 2v4" />
            <rect width="18" height="18" x="3" y="4" rx="2" />
            <path d="M3 10h18" />
            <path d="M12 14v4M10 16h4" />
          </svg>
        </div>

        {/* Divider */}
        <div className="h-5 w-[1px] bg-sky-400/40" />

        {/* Map Pin */}
        <div className="text-white flex flex-col items-center justify-center opacity-90 hover:opacity-100 transition-opacity">
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
        </div>
      </div>
    </div>
  );
}

/**
 * Renders only the stylized brand text "Wealthis Health" with the green heart dot.
 */
export function HealthisBrandText({ className = '', size = 'text-xl' }: { className?: string; size?: string }) {
  return (
    <div className={`flex items-center font-black select-none ${className}`}>
      <span className={`${size} text-[#023e8a] tracking-tight`}>Wealth</span>
      <span className={`${size} text-[#10b981] tracking-tight relative flex items-center`}>
        i
        <span className="absolute -top-[25%] left-[2%] text-[30%] text-emerald-500 animate-bounce">💚</span>
        <span>s</span>
      </span>
      <span className={`${size} text-[#023e8a] tracking-tight ml-1`}>Health</span>
    </div>
  );
}

/**
 * Renders the clean heart + doctor + hand icon symbol as a vector badge.
 */
export function HealthisSymbol({ className = '', size = 48 }: { className?: string; size?: number }) {
  return (
    <div 
      className={`bg-sky-50 rounded-2xl border border-sky-100 flex items-center justify-center p-1.5 shadow-inner ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        {/* Blue Heart Shape */}
        <path
          d="M100 160C100 160 30 110 30 65C30 35 55 15 80 15C90 15 100 22 100 22C100 22 110 15 120 15C145 15 170 35 170 65C170 110 100 160 100 160Z"
          stroke="#0284c7"
          strokeWidth="11"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />

        {/* Doctor Silhouette */}
        <circle cx="100" cy="55" r="18" fill="#0284c7" />
        <path
          d="M72 105C72 90 80 80 100 80C120 80 128 90 128 105V115H72V105Z"
          fill="#0284c7"
        />
        {/* Medical Cross */}
        <path
          d="M96 90H104M100 86V94"
          stroke="white"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        {/* Stethoscope */}
        <path
          d="M85 80C85 92 90 98 100 98C110 98 115 92 115 80"
          stroke="#0284c7"
          strokeWidth="3.5"
          strokeLinecap="round"
        />

        {/* Green Pulse / Heartbeat Line */}
        <path
          d="M125 75H138L143 55L149 95L155 65L160 80L165 75H175"
          stroke="#10b981"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Green Hand */}
        <path
          d="M60 125C70 120 95 128 120 122C135 118 152 110 165 115C168 116 168 122 162 125C148 132 125 145 100 148C80 150 65 142 55 135"
          fill="#10b981"
          stroke="#10b981"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
