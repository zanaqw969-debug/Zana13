import { useState } from 'react';
import { Building2 } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SafeImage({ src, alt, className = '', fallbackTitle }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#6A1B9A]/25 via-[#3F51B5]/20 to-[#00F5D4]/15 text-[#12121A] dark:text-white ${className}`}
        role="img"
        aria-label={alt}
      >
        <Building2 className="w-10 h-10 opacity-70" />
        <span className="text-sm font-semibold text-center px-4 opacity-85">{fallbackTitle || alt}</span>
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
}
