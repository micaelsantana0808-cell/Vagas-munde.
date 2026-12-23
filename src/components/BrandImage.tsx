import React, { useState } from 'react';
import { Briefcase } from 'lucide-react';

interface BrandImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export const BrandImage: React.FC<BrandImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle = 'VAGAS MUNDE',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0B3D2E] via-[#11513D] to-[#16A34A] text-white p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Briefcase className="w-10 h-10 mb-2 opacity-90" strokeWidth={1.6} />
        <span className="font-display text-sm font-semibold tracking-tight">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
