import { useId } from 'react';

interface LogoMarkProps {
  size?: number;
  className?: string;
}

export function LogoMark({ size = 36, className = '' }: LogoMarkProps) {
  const uid = useId().replace(/:/g, '');
  const gradId = `ms-crest-${uid}`;
  const innerId = `ms-bg-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="MARSHAL SAM logo"
      role="img"
    >
      <defs>
        <linearGradient id={gradId} x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00F0FF" />
          <stop offset="56%" stopColor="#9CF9FF" />
          <stop offset="100%" stopColor="#F5B942" />
        </linearGradient>
        <linearGradient id={innerId} x1="14" y1="12" x2="50" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0E1526" />
          <stop offset="100%" stopColor="#050810" />
        </linearGradient>
      </defs>

      <polygon
        points="32,4 56,18 56,46 32,60 8,46 8,18"
        fill={`url(#${innerId})`}
        stroke={`url(#${gradId})`}
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      <polygon
        points="32,10.5 50,21 50,43 32,53.5 14,43 14,21"
        stroke="#00F0FF"
        strokeOpacity="0.22"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <path
        d="M18.2 41.2V22.8H22L27.4 33.1L32.8 22.8H36.4V41.2H33V29.3L28.5 37.8H26.3L21.8 29.3V41.2H18.2Z"
        fill="#F8FAFC"
      />
      <path
        d="M46 27.6C45.1 26.2 43.8 25.5 42.2 25.5C40.6 25.5 39.6 26.3 39.6 27.5C39.6 28.7 40.6 29.3 42.6 29.9L43.8 30.3C46.7 31.2 48.2 32.8 48.2 35.4C48.2 38.8 45.6 41.2 41.7 41.2C39 41.2 36.9 40 35.5 37.8L38.1 35.8C39 37.4 40.3 38.2 41.9 38.2C43.6 38.2 44.7 37.3 44.7 35.8C44.7 34.4 43.8 33.7 41.7 33.1L40.4 32.7C37.7 31.9 36.3 30.3 36.3 27.8C36.3 24.7 38.7 22.6 42.2 22.6C44.8 22.6 46.9 23.8 48.2 25.8L46 27.6Z"
        fill={`url(#${gradId})`}
      />
    </svg>
  );
}
