export function EzLogoMark({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ezArchGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9D4EDD" />
          <stop offset="55%" stopColor="#7B2CBF" />
          <stop offset="100%" stopColor="#00F5D4" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="url(#ezArchGrad)" fillOpacity="0.14" />
      <rect
        x="0.75"
        y="0.75"
        width="38.5"
        height="38.5"
        rx="10.25"
        stroke="url(#ezArchGrad)"
        strokeWidth="1.5"
        strokeOpacity="0.7"
      />
      {/* Structural arch */}
      <path
        d="M8 29V20C8 13.3726 13.3726 8 20 8C26.6274 8 32 13.3726 32 20V29"
        stroke="url(#ezArchGrad)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Minimal E / Z geometry inside arch */}
      <path
        d="M13.5 18.5H19M13.5 18.5V27.5H19M13.5 23H18"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M22 18.5H27.5L22 27.5H27.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Kurdistan Flag (ئاڵای کوردستان): Red, White, Green horizontal stripes
 * with the golden 21-ray sun emblem centered on the white stripe.
 */
export function KurdistanFlag({ className = 'w-6 h-4 rounded-[3px]' }: { className?: string }) {
  const rays = 21;
  const cx = 18;
  const cy = 12;
  const outerR = 5.4;
  const innerR = 2.65;

  const points: string[] = [];
  for (let i = 0; i < rays * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (Math.PI * i) / rays - Math.PI / 2;
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    points.push(`${x.toFixed(2)},${y.toFixed(2)}`);
  }

  return (
    <svg
      viewBox="0 0 36 24"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} shrink-0 overflow-hidden shadow-sm ring-1 ring-black/15`}
      role="img"
      aria-label="ئاڵای کوردستان"
    >
      <rect width="36" height="8" y="0" fill="#ED2024" />
      <rect width="36" height="8" y="8" fill="#FFFFFF" />
      <rect width="36" height="8" y="16" fill="#278E43" />
      <polygon points={points.join(' ')} fill="#FECD07" />
    </svg>
  );
}

export function GoogleMark({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}
