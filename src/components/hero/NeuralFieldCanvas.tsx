import { useEffect, useRef } from 'react';

interface NeuralFieldCanvasProps {
  disabled?: boolean;
}

interface NodeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  isGold: boolean;
  depth: number;
}

export function NeuralFieldCanvas({ disabled = false }: NeuralFieldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (disabled) return;
    if (
      typeof window === 'undefined' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let inView = true;
    let scrollY = window.scrollY;

    const pointer = { x: -9999, y: -9999, active: false };
    const nodes: NodeParticle[] = [];

    const seedNodes = () => {
      nodes.length = 0;
      const isMobile = width < 768;
      const count = isMobile ? 28 : Math.min(62, Math.floor((width * height) / 22000));
      for (let i = 0; i < count; i += 1) {
        const seed = (i + 1) * 9301 + 49297;
        const r1 = (seed % 233280) / 233280;
        const r2 = ((seed * 7) % 233280) / 233280;
        const r3 = ((seed * 13) % 233280) / 233280;
        nodes.push({
          x: r1 * width,
          y: r2 * height,
          vx: (r3 - 0.5) * 0.34,
          vy: ((r1 * 3) % 1 - 0.5) * 0.28,
          radius: 1.2 + (i % 3) * 0.65,
          isGold: i % 6 === 0,
          depth: 0.4 + r2 * 0.6,
        });
      }
    };

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      width = rect?.width || window.innerWidth;
      height = rect?.height || window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedNodes();
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active =
        pointer.x >= 0 &&
        pointer.x <= rect.width &&
        pointer.y >= 0 &&
        pointer.y <= rect.height;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    const handleScroll = () => {
      scrollY = window.scrollY;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 },
    );
    observer.observe(canvas);

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });

    const maxLinkDist = width < 768 ? 105 : 142;

    const render = () => {
      rafId = window.requestAnimationFrame(render);
      if (!inView || document.hidden) return;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < nodes.length; i += 1) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;

        if (n.x < -12) n.x = width + 12;
        if (n.x > width + 12) n.x = -12;
        if (n.y < -12) n.y = height + 12;
        if (n.y > height + 12) n.y = -12;

        // Soft magnetic repulsion/parallax near cursor on desktop
        if (pointer.active) {
          const dx = n.x - pointer.x;
          const dy = n.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 25600 && distSq > 1) {
            const force = (160 - Math.sqrt(distSq)) * 0.0022;
            n.x += dx * force * 0.06;
            n.y += dy * force * 0.06;
          }
        }
      }

      // Draw crisp neural connections
      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        const ay = a.y - scrollY * 0.09 * a.depth;

        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          const by = b.y - scrollY * 0.09 * b.depth;
          const dx = a.x - b.x;
          const dy = ay - by;
          const dist = Math.hypot(dx, dy);

          if (dist < maxLinkDist) {
            const alpha = (1 - dist / maxLinkDist) * 0.22;
            ctx.beginPath();
            ctx.moveTo(a.x, ay);
            ctx.lineTo(b.x, by);
            ctx.strokeStyle =
              a.isGold || b.isGold
                ? `rgba(245, 185, 66, ${(alpha * 0.9).toFixed(3)})`
                : `rgba(0, 240, 255, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }

        // Cursor tether links for subtle interactive feedback
        if (pointer.active) {
          const dxp = a.x - pointer.x;
          const dyp = ay - pointer.y;
          const dp = Math.hypot(dxp, dyp);
          if (dp < 160) {
            const alpha = (1 - dp / 160) * 0.34;
            ctx.beginPath();
            ctx.moveTo(a.x, ay);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = `rgba(0, 240, 255, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.9;
            ctx.stroke();
          }
        }

        // Draw node dot
        ctx.beginPath();
        ctx.arc(a.x, ay, a.radius, 0, Math.PI * 2);
        ctx.fillStyle = a.isGold
          ? 'rgba(245, 185, 66, 0.78)'
          : 'rgba(0, 240, 255, 0.72)';
        ctx.fill();
      }
    };

    render();

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [disabled]);

  if (disabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-85"
    />
  );
}
