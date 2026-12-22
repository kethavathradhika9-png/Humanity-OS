import React, { useState } from 'react';
import { Globe } from 'lucide-react';

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export const ImageWithFallback: React.FC<ImageWithFallbackProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel,
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0B1220] via-[#131E35] to-[#113344] text-white/80 p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Globe className="w-8 h-8 mb-3 text-teal-300/70" strokeWidth={1.5} />
        <p className="text-sm font-medium text-center text-white/90">{fallbackLabel || alt}</p>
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
