import React, { useState } from 'react';
import { Package } from 'lucide-react';

export const BrandLogo: React.FC<{ className?: string; variant?: 'dark' | 'light' }> = ({
  className = 'h-10 w-auto',
  variant = 'light',
}) => {
  return (
    <div
      className={`inline-flex items-center shrink-0 ${
        variant === 'dark' ? 'bg-[#101010] px-2.5 py-1 rounded-md' : ''
      }`}
    >
      <img
        src="/assets/aistudio/NFC-Logo_d2c4d8d3.png"
        alt="Nairobi Fulfilment Center — Store, Fulfil, Deliver"
        referrerPolicy="no-referrer"
        className={`${className} object-contain select-none`}
      />
    </div>
  );
};

export const ResilientImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}> = ({ src, alt, className = 'w-full h-full object-cover', fallbackTitle = 'Nairobi Fulfilment Center' }) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="w-full h-full bg-[#101010] text-white flex flex-col items-center justify-center p-6 text-center border border-neutral-800">
        <Package className="w-8 h-8 text-[#FCC002] mb-2" />
        <p className="font-display text-sm font-semibold tracking-tight">{fallbackTitle}</p>
        <p className="text-xs text-neutral-400 mt-1">Nairobi Fulfilment Operations</p>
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
