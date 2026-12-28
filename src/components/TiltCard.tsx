import { type ReactNode, useRef, useState } from 'react';

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  glowColor?: 'gold' | 'cyan' | 'dual';
  onClick?: () => void;
}

export function TiltCard({
  children,
  className = '',
  maxTilt = 6,
  glowColor = 'dual',
  onClick,
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<{
    transform: string;
    spotlightX: number;
    spotlightY: number;
    active: boolean;
  }>({
    transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)',
    spotlightX: 50,
    spotlightY: 50,
    active: false,
  });

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const rect = el.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const px = x / rect.width;
    const py = y / rect.height;

    const rotateY = (px - 0.5) * maxTilt * 2;
    const rotateX = (0.5 - py) * maxTilt * 2;

    setStyle({
      transform: `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(4px)`,
      spotlightX: px * 100,
      spotlightY: py * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setStyle((prev) => ({
      ...prev,
      transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)',
      active: false,
    }));
  };

  const spotRgba =
    glowColor === 'gold'
      ? 'rgba(212, 175, 55, 0.16)'
      : glowColor === 'cyan'
        ? 'rgba(56, 189, 248, 0.16)'
        : 'rgba(56, 189, 248, 0.12)';

  const borderRgba =
    glowColor === 'gold'
      ? 'rgba(212, 175, 55, 0.42)'
      : glowColor === 'cyan'
        ? 'rgba(56, 189, 248, 0.42)'
        : 'rgba(212, 175, 55, 0.36)';

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={{
        transform: style.transform,
        transition: style.active
          ? 'transform 120ms ease-out'
          : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className={`glass-panel group relative overflow-hidden rounded-2xl will-change-transform ${className}`}
    >
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: style.active ? 1 : 0,
          background: `radial-gradient(320px circle at ${style.spotlightX}% ${style.spotlightY}%, ${spotRgba}, transparent 68%)`,
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-300"
        style={{
          opacity: style.active ? 1 : 0,
          border: `1px solid ${borderRgba}`,
          maskImage: `radial-gradient(240px circle at ${style.spotlightX}% ${style.spotlightY}%, black, transparent 78%)`,
          WebkitMaskImage: `radial-gradient(240px circle at ${style.spotlightX}% ${style.spotlightY}%, black, transparent 78%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
