import { useEffect, useRef } from 'react';

interface HeroNeuralCoreProps {
  disabled?: boolean;
}

interface SphereNode {
  x: number;
  y: number;
  z: number;
  tone: 'cyan' | 'gold' | 'indigo';
  size: number;
}

interface EdgePair {
  a: number;
  b: number;
  pulseOffset: number;
  pulseSpeed: number;
  hasPulse: boolean;
}

const NODE_COUNT = 54;

function buildFibonacciSphere(count: number): { nodes: SphereNode[]; edges: EdgePair[] } {
  const nodes: SphereNode[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i += 1) {
    const y = 1 - (i / (count - 1)) * 2;
    const radius = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    const x = Math.cos(theta) * radius;
    const z = Math.sin(theta) * radius;

    const tone: SphereNode['tone'] =
      i % 6 === 0 ? 'gold' : i % 5 === 0 ? 'indigo' : 'cyan';

    nodes.push({
      x,
      y,
      z,
      tone,
      size: tone === 'gold' ? 2.15 : tone === 'indigo' ? 1.8 : 1.55 + (i % 2) * 0.4,
    });
  }

  const edges: EdgePair[] = [];
  for (let i = 0; i < nodes.length; i += 1) {
    for (let j = i + 1; j < nodes.length; j += 1) {
      const dx = nodes[i].x - nodes[j].x;
      const dy = nodes[i].y - nodes[j].y;
      const dz = nodes[i].z - nodes[j].z;
      const dist = Math.hypot(dx, dy, dz);
      if (dist < 0.66) {
        edges.push({
          a: i,
          b: j,
          pulseOffset: ((i * 17 + j * 31) % 100) / 100,
          pulseSpeed: 0.22 + ((i + j) % 4) * 0.06,
          hasPulse: (i + j) % 9 === 0,
        });
      }
    }
  }

  return { nodes, edges };
}

const SPHERE_DATA = buildFibonacciSphere(NODE_COUNT);

function rotatePoint(
  p: { x: number; y: number; z: number },
  rotY: number,
  rotX: number,
) {
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const x1 = p.x * cosY - p.z * sinY;
  const z1 = p.x * sinY + p.z * cosY;

  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);
  const y2 = p.y * cosX - z1 * sinX;
  const z2 = p.y * sinX + z1 * cosX;

  return { x: x1, y: y2, z: z2 };
}

function drawTiltedArc(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  tiltX: number,
  rotZ: number,
  strokeStyle: string,
  dash: number[],
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotZ);
  ctx.beginPath();
  ctx.ellipse(0, 0, radius, radius * tiltX, 0, 0, Math.PI * 2);
  ctx.setLineDash(dash);
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.restore();
}

export function HeroNeuralCore({ disabled = false }: HeroNeuralCoreProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const prefersReduced =
      disabled ||
      (typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

    let size = 200;
    let rafId = 0;
    let inView = true;
    let rotY = 0.45;
    let pointerTiltX = 0;
    let pointerTiltY = 0;
    let currentTiltX = 0;
    let currentTiltY = 0;
    const startTime = performance.now();

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      size = Math.round(rect?.width || 200);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(size * dpr));
      canvas.height = Math.max(1, Math.round(size * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const renderFrame = (elapsedSec: number) => {
      ctx.clearRect(0, 0, size, size);
      const cx = size / 2;
      const cy = size / 2;
      const sphereRadius = size * 0.36;
      const outerRadius = size * 0.445;

      // Translucent obsidian holographic glass sphere (no opaque box)
      const haloGrad = ctx.createRadialGradient(
        cx,
        cy,
        sphereRadius * 0.08,
        cx,
        cy,
        outerRadius * 1.05,
      );
      haloGrad.addColorStop(0, 'rgba(34, 211, 238, 0.14)');
      haloGrad.addColorStop(0.45, 'rgba(6, 182, 212, 0.065)');
      haloGrad.addColorStop(0.75, 'rgba(99, 102, 241, 0.06)');
      haloGrad.addColorStop(1, 'rgba(5, 8, 16, 0)');
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, outerRadius * 1.05, 0, Math.PI * 2);
      ctx.fill();

      const shellGrad = ctx.createRadialGradient(
        cx - sphereRadius * 0.28,
        cy - sphereRadius * 0.28,
        sphereRadius * 0.1,
        cx,
        cy,
        sphereRadius,
      );
      shellGrad.addColorStop(0, 'rgba(34, 211, 238, 0.13)');
      shellGrad.addColorStop(0.55, 'rgba(10, 15, 28, 0.56)');
      shellGrad.addColorStop(0.88, 'rgba(99, 102, 241, 0.12)');
      shellGrad.addColorStop(1, 'rgba(6, 182, 212, 0.26)');
      ctx.fillStyle = shellGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, sphereRadius, 0, Math.PI * 2);
      ctx.fill();

      // Delicate single-pixel horizon rim
      ctx.beginPath();
      ctx.arc(cx, cy, sphereRadius, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.22)';
      ctx.lineWidth = 0.85;
      ctx.stroke();

      // Two whisper-thin telemetry arcs (clean, no bulky overlapping rings)
      drawTiltedArc(
        ctx,
        cx,
        cy,
        outerRadius,
        0.31,
        -0.38 + Math.sin(elapsedSec * 0.25) * 0.05,
        'rgba(34, 211, 238, 0.24)',
        [2, 5],
      );
      drawTiltedArc(
        ctx,
        cx,
        cy,
        outerRadius * 0.94,
        0.24,
        0.52 - Math.cos(elapsedSec * 0.22) * 0.04,
        'rgba(245, 185, 66, 0.24)',
        [10, 6],
      );

      // Smooth damped rotation
      const rotX = 0.24 + Math.sin(elapsedSec * 0.35) * 0.1 + currentTiltY;
      const effectiveRotY = rotY + currentTiltX;

      const projected = SPHERE_DATA.nodes.map((node, index) => {
        const rotated = rotatePoint(node, effectiveRotY, rotX);
        const perspective = 2.95 / (2.95 - rotated.z);
        return {
          index,
          px: cx + rotated.x * sphereRadius * perspective * 0.9,
          py: cy + rotated.y * sphereRadius * perspective * 0.9,
          z: rotated.z,
          scale: perspective,
          tone: node.tone,
          size: node.size,
        };
      });

      // Synaptic geodesic connections + traveling data sparks
      for (let i = 0; i < SPHERE_DATA.edges.length; i += 1) {
        const edge = SPHERE_DATA.edges[i];
        const pa = projected[edge.a];
        const pb = projected[edge.b];
        const depth = (pa.z + pb.z) / 2;
        if (depth < -0.58) continue;

        const alpha = Math.max(0.03, (depth + 1) * 0.145);
        ctx.beginPath();
        ctx.moveTo(pa.px, pa.py);
        ctx.lineTo(pb.px, pb.py);

        if (pa.tone === 'gold' || pb.tone === 'gold') {
          ctx.strokeStyle = `rgba(245, 185, 66, ${(alpha * 0.95).toFixed(3)})`;
        } else if (pa.tone === 'indigo' || pb.tone === 'indigo') {
          ctx.strokeStyle = `rgba(129, 140, 248, ${(alpha * 0.9).toFixed(3)})`;
        } else {
          ctx.strokeStyle = `rgba(34, 211, 238, ${alpha.toFixed(3)})`;
        }
        ctx.lineWidth = depth > 0.25 ? 0.9 : 0.6;
        ctx.stroke();

        // Subtle luminous signal pulse along selected front edges
        if (!prefersReduced && edge.hasPulse && depth > 0.05) {
          const t = (elapsedSec * edge.pulseSpeed + edge.pulseOffset) % 1;
          const sx = pa.px + (pb.px - pa.px) * t;
          const sy = pa.py + (pb.py - pa.py) * t;
          ctx.beginPath();
          ctx.arc(sx, sy, 1.35, 0, Math.PI * 2);
          ctx.fillStyle =
            pa.tone === 'gold' || pb.tone === 'gold'
              ? 'rgba(253, 224, 71, 0.9)'
              : 'rgba(165, 243, 252, 0.9)';
          ctx.fill();
        }
      }

      // Inner radiant neural nucleus
      const breathe = prefersReduced ? 1 : 1 + Math.sin(elapsedSec * 2.1) * 0.1;
      const coreR = sphereRadius * 0.2 * breathe;
      const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR * 1.9);
      coreGrad.addColorStop(0, 'rgba(248, 250, 252, 0.9)');
      coreGrad.addColorStop(0.28, 'rgba(34, 211, 238, 0.65)');
      coreGrad.addColorStop(0.6, 'rgba(245, 185, 66, 0.18)');
      coreGrad.addColorStop(1, 'rgba(6, 182, 212, 0)');
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, coreR * 1.9, 0, Math.PI * 2);
      ctx.fill();

      // Tiny crisp diamond nucleus reticle
      const d = coreR * 0.65;
      ctx.beginPath();
      ctx.moveTo(cx, cy - d);
      ctx.lineTo(cx + d, cy);
      ctx.lineTo(cx, cy + d);
      ctx.lineTo(cx - d, cy);
      ctx.closePath();
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.6)';
      ctx.lineWidth = 0.85;
      ctx.stroke();

      // Depth-sorted sphere nodes
      const sorted = [...projected].sort((u, v) => u.z - v.z);
      for (const p of sorted) {
        const frontFactor = (p.z + 1) / 2;
        const r = Math.max(0.75, p.size * (0.55 + frontFactor * 0.6));
        const alpha = 0.24 + frontFactor * 0.74;

        ctx.beginPath();
        ctx.arc(p.px, p.py, r, 0, Math.PI * 2);
        if (p.tone === 'gold') {
          ctx.fillStyle = `rgba(245, 185, 66, ${alpha.toFixed(3)})`;
        } else if (p.tone === 'indigo') {
          ctx.fillStyle = `rgba(129, 140, 248, ${alpha.toFixed(3)})`;
        } else {
          ctx.fillStyle = `rgba(34, 211, 238, ${alpha.toFixed(3)})`;
        }
        ctx.fill();

        if (frontFactor > 0.76) {
          ctx.beginPath();
          ctx.arc(p.px, p.py, r * 2.1, 0, Math.PI * 2);
          ctx.fillStyle =
            p.tone === 'gold'
              ? 'rgba(245, 185, 66, 0.16)'
              : 'rgba(34, 211, 238, 0.18)';
          ctx.fill();
        }
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      pointerTiltX = nx * 0.38;
      pointerTiltY = ny * 0.24;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 },
    );
    observer.observe(canvas);

    resize();
    renderFrame(0.6);

    if (prefersReduced) {
      const onResizeStatic = () => {
        resize();
        renderFrame(0.6);
      };
      window.addEventListener('resize', onResizeStatic, { passive: true });
      return () => {
        observer.disconnect();
        window.removeEventListener('resize', onResizeStatic);
      };
    }

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (!inView || document.hidden) return;
      const elapsedSec = (now - startTime) / 1000;
      rotY += 0.0046;
      currentTiltX += (pointerTiltX - currentTiltX) * 0.06;
      currentTiltY += (pointerTiltY - currentTiltY) * 0.06;
      renderFrame(elapsedSec);
    };

    rafId = window.requestAnimationFrame(tick);
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, [disabled]);

  return (
    <div
      className="relative mx-auto flex h-[146px] w-[146px] items-center justify-center sm:h-[188px] sm:w-[188px] lg:h-[202px] lg:w-[202px]"
      aria-hidden="true"
    >
      <canvas
        ref={canvasRef}
        className="h-full w-full"
      />
    </div>
  );
}
