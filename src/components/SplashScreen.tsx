import React, { useEffect, useState } from 'react';

interface SplashScreenProps {
  onFinish: () => void;
}

export const VagasMundeLogoMark: React.FC<{ className?: string }> = ({ className = 'w-16 h-16' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect width="64" height="64" rx="18" fill="#16A34A" />
    <rect x="6" y="6" width="52" height="52" rx="14" fill="#22C55E" fillOpacity="0.22" />
    <path
      d="M17 21L26.5 44H31.5L41 21H35.5L29 37.5L22.5 21H17Z"
      fill="#FFFFFF"
    />
    <path
      d="M36 44L41.5 30.5L47 44H42.6L41.5 40.8L40.4 44H36Z"
      fill="#DCFCE7"
    />
    <circle cx="45.5" cy="22.5" r="4.5" fill="#DCFCE7" />
  </svg>
);

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => setFading(true), 1150);
    const doneTimer = window.setTimeout(() => onFinish(), 1480);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onFinish]);

  return (
    <div
      role="status"
      aria-label="Abrindo VAGAS MUNDE"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0B3D2E] text-white px-6 pt-safe pb-safe transition-opacity duration-300 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center text-center splash-logo-pop">
        <div className="rounded-[26px] p-1.5 bg-white/10 shadow-[0_18px_48px_-12px_rgba(0,0,0,0.45)]">
          <VagasMundeLogoMark className="w-20 h-20 sm:w-22 sm:h-22" />
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white mt-6">
          VAGAS MUNDE
        </h1>
        <p className="text-sm text-[#BBF7D0] mt-1.5 font-medium">
          Oportunidades perto de você
        </p>

        <div className="w-36 h-1 rounded-full bg-white/15 overflow-hidden mt-8">
          <div className="h-full w-full rounded-full bg-[#22C55E] splash-bar-fill" />
        </div>
      </div>

      <p className="absolute bottom-8 pb-safe text-xs text-white/55 font-medium">
        Vagas verificadas no seu bairro
      </p>
    </div>
  );
};
