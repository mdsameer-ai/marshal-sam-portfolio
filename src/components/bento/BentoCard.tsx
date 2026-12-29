import { type ReactNode, useRef, useState } from 'react';

interface BentoCardProps {
  id?: string;
  children: ReactNode;
  className?: string;
  accent?: 'cyan' | 'gold';
  liteMode?: boolean;
}

export function BentoCard({
  id,
  children,
  className = '',
  accent = 'cyan',
  liteMode = false,
}: BentoCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (liteMode) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return;
    setSpot({
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setSpot((prev) => ({ ...prev, active: false }));
  };

  const spotColor =
    accent === 'gold'
      ? 'rgba(245, 185, 66, 0.14)'
      : 'rgba(0, 240, 255, 0.13)';
  const borderColor =
    accent === 'gold'
      ? 'rgba(245, 185, 66, 0.5)'
      : 'rgba(0, 240, 255, 0.46)';

  return (
    <div
      id={id}
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`glass-surface group relative overflow-hidden rounded-2xl scroll-mt-24 ${className}`}
    >
      {!liteMode && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: spot.active ? 1 : 0,
              background: `radial-gradient(360px circle at ${spot.x}% ${spot.y}%, ${spotColor}, transparent 68%)`,
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-300"
            style={{
              opacity: spot.active ? 1 : 0,
              border: `1px solid ${borderColor}`,
              maskImage: `radial-gradient(240px circle at ${spot.x}% ${spot.y}%, black, transparent 80%)`,
              WebkitMaskImage: `radial-gradient(240px circle at ${spot.x}% ${spot.y}%, black, transparent 80%)`,
            }}
          />
        </>
      )}
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
