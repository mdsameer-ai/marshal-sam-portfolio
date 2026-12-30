import { useEffect, useRef, useState } from 'react';

interface HeroNeuralCoreProps {
  disabled?: boolean;
}

interface FallbackNode {
  x: number;
  y: number;
  z: number;
  tone: 'cyan' | 'indigo' | 'gold';
  size: number;
}

function buildFallbackNodes(count: number): FallbackNode[] {
  const nodes: FallbackNode[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i += 1) {
    const y = 1 - (i / (count - 1)) * 2;
    const radius = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    nodes.push({
      x: Math.cos(theta) * radius,
      y,
      z: Math.sin(theta) * radius,
      tone: i % 6 === 0 ? 'gold' : i % 4 === 0 ? 'indigo' : 'cyan',
      size: i % 6 === 0 ? 2.4 : 1.7,
    });
  }
  return nodes;
}

const FALLBACK_NODES = buildFallbackNodes(50);

function detectWebGLAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const probe = document.createElement('canvas');
    const gl =
      probe.getContext('webgl2', { antialias: true, alpha: true }) ||
      probe.getContext('webgl', { antialias: true, alpha: true });
    return Boolean(gl);
  } catch {
    return false;
  }
}

export function HeroNeuralCore({ disabled = false }: HeroNeuralCoreProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [useFallback, setUseFallback] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const prefersReduced =
      disabled ||
      (typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

    if (prefersReduced || useFallback || !detectWebGLAvailable()) {
      if (!useFallback && !prefersReduced) {
        const id = window.requestAnimationFrame(() => setUseFallback(true));
        return () => window.cancelAnimationFrame(id);
      }

      // Crisp 2D Canvas + CSS 3D holographic fallback for Lite Mode / reduced motion / no-WebGL
      const ctx = canvas.getContext('2d', { alpha: true });
      if (!ctx) return;

      let size = Math.round(container.getBoundingClientRect().width || 240);
      const drawFallback = (t: number) => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        size = Math.round(container.getBoundingClientRect().width || 240);
        canvas.width = Math.max(1, Math.round(size * dpr));
        canvas.height = Math.max(1, Math.round(size * dpr));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, size, size);

        const cx = size / 2;
        const cy = size / 2;
        const coreR = size * 0.31;
        const outerR = size * 0.42;

        // Obsidian glass shell with cyan/indigo/gold rim
        const glass = ctx.createRadialGradient(
          cx - coreR * 0.28,
          cy - coreR * 0.3,
          coreR * 0.08,
          cx,
          cy,
          coreR,
        );
        glass.addColorStop(0, 'rgba(0, 240, 255, 0.2)');
        glass.addColorStop(0.5, 'rgba(10, 14, 28, 0.72)');
        glass.addColorStop(0.84, 'rgba(79, 70, 229, 0.28)');
        glass.addColorStop(1, 'rgba(0, 240, 255, 0.55)');
        ctx.fillStyle = glass;
        ctx.beginPath();
        ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
        ctx.fill();

        // Orbital energy filaments
        const orbits = [
          { rx: outerR, ry: outerR * 0.31, rot: -0.45, color: 'rgba(0,240,255,0.65)', a: t * 0.8 },
          { rx: outerR * 1.07, ry: outerR * 0.27, rot: 0.62, color: 'rgba(245,158,11,0.58)', a: -t * 0.65 + 1.8 },
          { rx: outerR * 0.94, ry: outerR * 0.34, rot: 1.25, color: 'rgba(79,70,229,0.55)', a: t * 0.55 + 3.4 },
        ];
        for (const o of orbits) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(o.rot);
          ctx.beginPath();
          ctx.ellipse(0, 0, o.rx, o.ry, 0, 0, Math.PI * 2);
          ctx.strokeStyle = o.color;
          ctx.lineWidth = 1.15;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(Math.cos(o.a) * o.rx, Math.sin(o.a) * o.ry, 2.8, 0, Math.PI * 2);
          ctx.fillStyle = '#F8FAFC';
          ctx.fill();
          ctx.restore();
        }

        // Inner faceted wireframe icosahedron projection
        const proj = FALLBACK_NODES.map((n) => {
          const rotY = 0.55 + t * 0.32;
          const x1 = n.x * Math.cos(rotY) - n.z * Math.sin(rotY);
          const z1 = n.x * Math.sin(rotY) + n.z * Math.cos(rotY);
          const y2 = n.y * Math.cos(0.28) - z1 * Math.sin(0.28);
          const z2 = n.y * Math.sin(0.28) + z1 * Math.cos(0.28);
          const p = 3 / (3 - z2);
          return { px: cx + x1 * coreR * p * 0.9, py: cy + y2 * coreR * p * 0.9, z: z2, tone: n.tone, size: n.size };
        });

        for (let i = 0; i < proj.length; i += 1) {
          for (let j = i + 1; j < proj.length; j += 1) {
            const d = Math.hypot(proj[i].px - proj[j].px, proj[i].py - proj[j].py);
            if (d < coreR * 0.62 && (proj[i].z + proj[j].z) / 2 > -0.45) {
              const alpha = Math.max(0.06, ((proj[i].z + proj[j].z) / 2 + 1) * 0.22);
              ctx.beginPath();
              ctx.moveTo(proj[i].px, proj[i].py);
              ctx.lineTo(proj[j].px, proj[j].py);
              ctx.strokeStyle =
                proj[i].tone === 'gold' || proj[j].tone === 'gold'
                  ? `rgba(245,158,11,${alpha.toFixed(3)})`
                  : proj[i].tone === 'indigo'
                    ? `rgba(99,102,241,${alpha.toFixed(3)})`
                    : `rgba(0,240,255,${alpha.toFixed(3)})`;
              ctx.lineWidth = 0.85;
              ctx.stroke();
            }
          }
        }

        // Core nucleus glow
        const coreGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR * 0.42);
        coreGlow.addColorStop(0, 'rgba(248,250,252,0.95)');
        coreGlow.addColorStop(0.28, 'rgba(0,240,255,0.72)');
        coreGlow.addColorStop(0.65, 'rgba(79,70,229,0.2)');
        coreGlow.addColorStop(1, 'rgba(0,240,255,0)');
        ctx.fillStyle = coreGlow;
        ctx.beginPath();
        ctx.arc(cx, cy, coreR * 0.42, 0, Math.PI * 2);
        ctx.fill();

        for (const p of proj.sort((a, b) => a.z - b.z)) {
          const front = (p.z + 1) / 2;
          ctx.beginPath();
          ctx.arc(p.px, p.py, Math.max(0.9, p.size * (0.55 + front * 0.55)), 0, Math.PI * 2);
          ctx.fillStyle =
            p.tone === 'gold'
              ? `rgba(245,158,11,${(0.3 + front * 0.7).toFixed(3)})`
              : p.tone === 'indigo'
                ? `rgba(129,140,248,${(0.3 + front * 0.65).toFixed(3)})`
                : `rgba(0,240,255,${(0.32 + front * 0.68).toFixed(3)})`;
          ctx.fill();
        }
      };

      drawFallback(0.7);

      if (prefersReduced) {
        const onResize = () => drawFallback(0.7);
        window.addEventListener('resize', onResize, { passive: true });
        return () => window.removeEventListener('resize', onResize);
      }

      let raf = 0;
      const t0 = performance.now();
      const loop = (now: number) => {
        raf = window.requestAnimationFrame(loop);
        drawFallback((now - t0) / 1000);
      };
      raf = window.requestAnimationFrame(loop);
      return () => window.cancelAnimationFrame(raf);
    }

    // Dynamic Three.js import keeps the main chunk fast & separates three-vendor cleanly
    let disposed = false;
    let cleanupFn: (() => void) | undefined;

    void import('three').then((THREE) => {
      if (disposed || !container || !canvas) return;

      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: true,
          powerPreference: 'high-performance',
        });
      } catch {
        setUseFallback(true);
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.25;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 30);
      camera.position.set(0, 0, 5.15);

      const handleResize = () => {
        const w = Math.max(120, Math.round(container.clientWidth || 268));
        const h = Math.max(120, Math.round(container.clientHeight || 268));
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      handleResize();

      const disposables: { dispose: () => void }[] = [];
      const track = <T extends { dispose: () => void }>(item: T): T => {
        disposables.push(item);
        return item;
      };

      // Root floating + parallax group
      const rootGroup = new THREE.Group();
      scene.add(rootGroup);

      // Studio-grade lighting for obsidian crystal facets
      const ambient = new THREE.AmbientLight(0x162447, 0.9);
      scene.add(ambient);

      const keyCyan = new THREE.DirectionalLight(0x00f0ff, 3.4);
      keyCyan.position.set(3.5, 2.8, 3.2);
      scene.add(keyCyan);

      const rimIndigo = new THREE.DirectionalLight(0x4f46e5, 3.2);
      rimIndigo.position.set(-3.4, -1.6, -2.5);
      scene.add(rimIndigo);

      const goldLight = new THREE.PointLight(0xf59e0b, 4.2, 8, 1.4);
      goldLight.position.set(1.8, -1.5, 2.0);
      scene.add(goldLight);

      // 1. Inner Dark Obsidian Faceted Crystal Core
      const innerGeo = track(new THREE.IcosahedronGeometry(0.68, 1));
      const innerMat = track(
        new THREE.MeshPhysicalMaterial({
          color: 0x050914,
          metalness: 0.92,
          roughness: 0.16,
          clearcoat: 1.0,
          clearcoatRoughness: 0.08,
          flatShading: true,
          transparent: true,
          opacity: 0.9,
          emissive: 0x041d2e,
          emissiveIntensity: 0.55,
        }),
      );
      const innerCrystal = new THREE.Mesh(innerGeo, innerMat);
      rootGroup.add(innerCrystal);

      // Precision wireframe icosahedron cage
      const cageBaseGeo = new THREE.IcosahedronGeometry(0.75, 1);
      const cageGeo = track(new THREE.EdgesGeometry(cageBaseGeo));
      cageBaseGeo.dispose();
      const cageMat = track(
        new THREE.LineBasicMaterial({
          color: 0x00f0ff,
          transparent: true,
          opacity: 0.65,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      const wireframeCage = new THREE.LineSegments(cageGeo, cageMat);
      rootGroup.add(wireframeCage);

      // 2. Pulsing Plasma Nucleus
      const nucleusGeo = track(new THREE.IcosahedronGeometry(0.24, 3));
      const nucleusUniforms = {
        uTime: { value: 0 },
      };
      const nucleusMat = track(
        new THREE.ShaderMaterial({
          uniforms: nucleusUniforms,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          vertexShader: /* glsl */ `
            varying vec3 vNormal;
            varying vec3 vViewPos;
            void main() {
              vNormal = normalize(normalMatrix * normal);
              vec4 mv = modelViewMatrix * vec4(position, 1.0);
              vViewPos = -mv.xyz;
              gl_Position = projectionMatrix * mv;
            }
          `,
          fragmentShader: /* glsl */ `
            uniform float uTime;
            varying vec3 vNormal;
            varying vec3 vViewPos;
            void main() {
              float ndv = max(dot(normalize(vNormal), normalize(vViewPos)), 0.0);
              float core = pow(ndv, 1.6);
              float pulse = 0.86 + 0.14 * sin(uTime * 2.6);
              vec3 cyan = vec3(0.0, 0.94, 1.0);
              vec3 gold = vec3(0.96, 0.62, 0.04);
              vec3 white = vec3(0.96, 0.99, 1.0);
              vec3 col = mix(gold * 0.65, cyan, smoothstep(0.15, 0.72, ndv));
              col = mix(col, white, smoothstep(0.65, 0.98, ndv));
              gl_FragColor = vec4(col * pulse * 1.25, core * 0.92);
            }
          `,
        }),
      );
      const nucleus = new THREE.Mesh(nucleusGeo, nucleusMat);
      rootGroup.add(nucleus);

      // 3. Outer Glassmorphic Fresnel Sphere Shader
      const shellGeo = track(new THREE.SphereGeometry(1.16, 48, 48));
      const shellUniforms = {
        uTime: { value: 0 },
      };
      const shellMat = track(
        new THREE.ShaderMaterial({
          uniforms: shellUniforms,
          transparent: true,
          depthWrite: false,
          side: THREE.FrontSide,
          blending: THREE.AdditiveBlending,
          vertexShader: /* glsl */ `
            varying vec3 vNormal;
            varying vec3 vViewPos;
            varying vec3 vLocalPos;
            void main() {
              vLocalPos = position;
              vNormal = normalize(normalMatrix * normal);
              vec4 mv = modelViewMatrix * vec4(position, 1.0);
              vViewPos = -mv.xyz;
              gl_Position = projectionMatrix * mv;
            }
          `,
          fragmentShader: /* glsl */ `
            uniform float uTime;
            varying vec3 vNormal;
            varying vec3 vViewPos;
            varying vec3 vLocalPos;
            void main() {
              vec3 N = normalize(vNormal);
              vec3 V = normalize(vViewPos);
              float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.7);
              float rimSharp = pow(1.0 - max(dot(N, V), 0.0), 5.2);

              float wave = 0.5 + 0.5 * sin(vLocalPos.y * 10.0 - uTime * 1.7 + vLocalPos.x * 3.0);
              float scanLine = smoothstep(0.86, 1.0, wave) * 0.22;

              vec3 cyan = vec3(0.0, 0.94, 1.0);
              vec3 indigo = vec3(0.31, 0.27, 0.90);
              vec3 gold = vec3(0.96, 0.62, 0.04);

              float band = smoothstep(-0.85, 0.85, vLocalPos.y);
              vec3 rimColor = mix(indigo, cyan, band);
              float goldArc = smoothstep(0.62, 0.95, sin(vLocalPos.x * 2.4 - uTime * 0.7));
              rimColor = mix(rimColor, gold, goldArc * 0.48);

              vec3 finalColor = rimColor * (fresnel * 0.78 + scanLine) + vec3(0.8, 0.98, 1.0) * rimSharp * 0.55;
              float alpha = clamp(fresnel * 0.68 + rimSharp * 0.4 + scanLine * 0.35 + 0.02, 0.0, 0.9);
              gl_FragColor = vec4(finalColor, alpha);
            }
          `,
        }),
      );
      const outerGlass = new THREE.Mesh(shellGeo, shellMat);
      rootGroup.add(outerGlass);

      // 4. Neural Node Network (44 Fibonacci points + glowing additive edges)
      const neuralGroup = new THREE.Group();
      rootGroup.add(neuralGroup);

      const nodeCount = 44;
      const nodePositions = new Float32Array(nodeCount * 3);
      const nodeColors = new Float32Array(nodeCount * 3);
      const nodeSizes = new Float32Array(nodeCount);
      const nodeVecs: InstanceType<typeof THREE.Vector3>[] = [];

      const cCyan = new THREE.Color(0x00f0ff);
      const cIndigo = new THREE.Color(0x6366f1);
      const cGold = new THREE.Color(0xf59e0b);
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));

      for (let i = 0; i < nodeCount; i += 1) {
        const y = 1 - (i / (nodeCount - 1)) * 2;
        const r = Math.sqrt(Math.max(0, 1 - y * y));
        const theta = goldenAngle * i;
        const shellDist = 0.96 + (i % 3) * 0.055;
        const vx = Math.cos(theta) * r * shellDist;
        const vy = y * shellDist;
        const vz = Math.sin(theta) * r * shellDist;

        nodePositions[i * 3] = vx;
        nodePositions[i * 3 + 1] = vy;
        nodePositions[i * 3 + 2] = vz;
        nodeVecs.push(new THREE.Vector3(vx, vy, vz));

        const col = i % 6 === 0 ? cGold : i % 4 === 0 ? cIndigo : cCyan;
        nodeColors[i * 3] = col.r;
        nodeColors[i * 3 + 1] = col.g;
        nodeColors[i * 3 + 2] = col.b;
        nodeSizes[i] = i % 6 === 0 ? 11.5 : i % 3 === 0 ? 8.5 : 6.8;
      }

      const neuralGeo = track(new THREE.BufferGeometry());
      neuralGeo.setAttribute('position', new THREE.BufferAttribute(nodePositions, 3));
      neuralGeo.setAttribute('aColor', new THREE.BufferAttribute(nodeColors, 3));
      neuralGeo.setAttribute('aSize', new THREE.BufferAttribute(nodeSizes, 1));

      const nodeUniforms = {
        uTime: { value: 0 },
        uPixelRatio: { value: dpr },
      };
      const neuralMat = track(
        new THREE.ShaderMaterial({
          uniforms: nodeUniforms,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          vertexShader: /* glsl */ `
            attribute vec3 aColor;
            attribute float aSize;
            uniform float uTime;
            uniform float uPixelRatio;
            varying vec3 vColor;
            varying float vPulse;
            void main() {
              vColor = aColor;
              vPulse = 0.72 + 0.28 * sin(uTime * 2.8 + position.y * 4.2 + position.x * 2.1);
              vec4 mv = modelViewMatrix * vec4(position, 1.0);
              gl_PointSize = aSize * uPixelRatio * (4.3 / max(-mv.z, 1.0)) * vPulse;
              gl_Position = projectionMatrix * mv;
            }
          `,
          fragmentShader: /* glsl */ `
            varying vec3 vColor;
            varying float vPulse;
            void main() {
              float d = length(gl_PointCoord - vec2(0.5));
              if (d > 0.5) discard;
              float glow = pow(1.0 - d * 2.0, 2.2);
              float core = smoothstep(0.22, 0.0, d);
              vec3 col = mix(vColor, vec3(1.0), core * 0.7);
              gl_FragColor = vec4(col * vPulse, glow * 0.95);
            }
          `,
        }),
      );
      neuralGroup.add(new THREE.Points(neuralGeo, neuralMat));

      // Synaptic links connecting nearest neural nodes
      const lineCoords: number[] = [];
      const lineColors: number[] = [];
      for (let i = 0; i < nodeVecs.length; i += 1) {
        for (let j = i + 1; j < nodeVecs.length; j += 1) {
          if (nodeVecs[i].distanceTo(nodeVecs[j]) < 0.72) {
            lineCoords.push(
              nodeVecs[i].x,
              nodeVecs[i].y,
              nodeVecs[i].z,
              nodeVecs[j].x,
              nodeVecs[j].y,
              nodeVecs[j].z,
            );
            const ca = i % 6 === 0 ? cGold : i % 4 === 0 ? cIndigo : cCyan;
            const cb = j % 6 === 0 ? cGold : j % 4 === 0 ? cIndigo : cCyan;
            lineColors.push(ca.r, ca.g, ca.b, cb.r, cb.g, cb.b);
          }
        }
      }
      const lineGeo = track(new THREE.BufferGeometry());
      lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(lineCoords, 3));
      lineGeo.setAttribute('color', new THREE.Float32BufferAttribute(lineColors, 3));
      const lineMat = track(
        new THREE.LineBasicMaterial({
          vertexColors: true,
          transparent: true,
          opacity: 0.34,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      neuralGroup.add(new THREE.LineSegments(lineGeo, lineMat));

      // 5. Three Sleek Orbital Energy Filaments with Racing Light Pulses
      interface OrbitalFilament {
        group: InstanceType<typeof THREE.Group>;
        satellite: InstanceType<typeof THREE.Mesh>;
        radius: number;
        speed: number;
        phase: number;
        uniforms: { uTime: { value: number } };
      }

      const makeFilament = (
        radius: number,
        tube: number,
        hexColor: number,
        tiltX: number,
        tiltY: number,
        tiltZ: number,
        speed: number,
        phase: number,
      ): OrbitalFilament => {
        const g = new THREE.Group();
        g.rotation.set(tiltX, tiltY, tiltZ);

        const torusGeo = track(new THREE.TorusGeometry(radius, tube, 12, 128));
        const u = { uTime: { value: 0 } };
        const colorVec = new THREE.Color(hexColor);
        const torusMat = track(
          new THREE.ShaderMaterial({
            uniforms: {
              ...u,
              uColor: { value: colorVec },
              uSpeed: { value: speed },
              uPhase: { value: phase },
            },
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            vertexShader: /* glsl */ `
              varying vec2 vUv;
              void main() {
                vUv = uv;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
              }
            `,
            fragmentShader: /* glsl */ `
              uniform float uTime;
              uniform vec3 uColor;
              uniform float uSpeed;
              uniform float uPhase;
              varying vec2 vUv;
              void main() {
                float head = fract((uTime * uSpeed + uPhase) / 6.2831853);
                float dist = fract(head - vUv.x);
                float comet = smoothstep(0.32, 0.0, dist);
                float baseTrack = 0.2;
                float intensity = baseTrack + comet * 1.15;
                vec3 col = mix(uColor, vec3(0.98, 0.99, 1.0), comet * 0.55);
                gl_FragColor = vec4(col, clamp(intensity, 0.0, 1.0));
              }
            `,
          }),
        );
        g.add(new THREE.Mesh(torusGeo, torusMat));

        const satGeo = track(new THREE.SphereGeometry(0.036, 12, 12));
        const satMat = track(
          new THREE.MeshBasicMaterial({
            color: hexColor === 0xf59e0b ? 0xfde68a : 0xe0f2fe,
            transparent: true,
            opacity: 0.95,
          }),
        );
        const sat = new THREE.Mesh(satGeo, satMat);
        g.add(sat);

        rootGroup.add(g);
        return { group: g, satellite: sat, radius, speed, phase, uniforms: u };
      };

      const filaments: OrbitalFilament[] = [
        makeFilament(1.38, 0.0085, 0x00f0ff, 1.24, 0.22, 0.36, 0.92, 0.4),
        makeFilament(1.5, 0.0075, 0xf59e0b, -1.06, 0.48, -0.25, -0.68, 2.2),
        makeFilament(1.29, 0.0068, 0x4f46e5, 0.58, -0.78, 0.85, 0.54, 4.1),
      ];

      // 6. Delicate Drifting Micro-Particles Field
      const particleCount = 84;
      const pPos = new Float32Array(particleCount * 3);
      const pCol = new Float32Array(particleCount * 3);
      const pSize = new Float32Array(particleCount);
      for (let i = 0; i < particleCount; i += 1) {
        const s1 = ((i + 1) * 9301 + 49297) % 233280;
        const s2 = ((i + 7) * 4231 + 19231) % 233280;
        const s3 = ((i + 13) * 7919 + 31337) % 233280;
        const u = s1 / 233280;
        const v = s2 / 233280;
        const rad = 1.28 + (s3 / 233280) * 0.8;
        const theta = u * Math.PI * 2;
        const phi = Math.acos(2 * v - 1);

        pPos[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
        pPos[i * 3 + 1] = rad * Math.sin(phi) * Math.sin(theta);
        pPos[i * 3 + 2] = rad * Math.cos(phi);

        const col = i % 7 === 0 ? cGold : i % 3 === 0 ? cIndigo : cCyan;
        pCol[i * 3] = col.r;
        pCol[i * 3 + 1] = col.g;
        pCol[i * 3 + 2] = col.b;
        pSize[i] = 2.6 + (i % 4) * 1.1;
      }

      const particleGeo = track(new THREE.BufferGeometry());
      particleGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
      particleGeo.setAttribute('aColor', new THREE.BufferAttribute(pCol, 3));
      particleGeo.setAttribute('aSize', new THREE.BufferAttribute(pSize, 1));

      const particleUniforms = {
        uTime: { value: 0 },
        uPixelRatio: { value: dpr },
      };
      const particleMat = track(
        new THREE.ShaderMaterial({
          uniforms: particleUniforms,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          vertexShader: /* glsl */ `
            attribute vec3 aColor;
            attribute float aSize;
            uniform float uTime;
            uniform float uPixelRatio;
            varying vec3 vColor;
            varying float vAlpha;
            void main() {
              vColor = aColor;
              vec3 pos = position;
              pos.y += sin(uTime * 0.9 + position.x * 2.5) * 0.05;
              vAlpha = 0.35 + 0.55 * (0.5 + 0.5 * sin(uTime * 2.1 + position.z * 5.0));
              vec4 mv = modelViewMatrix * vec4(pos, 1.0);
              gl_PointSize = aSize * uPixelRatio * (4.0 / max(-mv.z, 1.0));
              gl_Position = projectionMatrix * mv;
            }
          `,
          fragmentShader: /* glsl */ `
            varying vec3 vColor;
            varying float vAlpha;
            void main() {
              float d = length(gl_PointCoord - vec2(0.5));
              if (d > 0.5) discard;
              float glow = pow(1.0 - d * 2.0, 2.0);
              gl_FragColor = vec4(vColor, glow * vAlpha * 0.78);
            }
          `,
        }),
      );
      const particles = new THREE.Points(particleGeo, particleMat);
      scene.add(particles);

      // Interactive parallax tilt (pointer + touch + passive deviceorientation)
      let targetTiltX = 0;
      let targetTiltY = 0;
      let curTiltX = 0;
      let curTiltY = 0;

      const onPointerMove = (e: PointerEvent) => {
        targetTiltY = ((e.clientX / window.innerWidth) - 0.5) * 0.7;
        targetTiltX = ((e.clientY / window.innerHeight) - 0.5) * 0.45;
      };

      const onTouchMove = (e: TouchEvent) => {
        const touch = e.touches[0];
        if (!touch) return;
        targetTiltY = ((touch.clientX / window.innerWidth) - 0.5) * 0.65;
        targetTiltX = ((touch.clientY / window.innerHeight) - 0.5) * 0.4;
      };

      const onDeviceOrientation = (e: DeviceOrientationEvent) => {
        if (typeof e.gamma === 'number' && typeof e.beta === 'number') {
          targetTiltY = Math.max(-0.5, Math.min(0.5, e.gamma / 55));
          targetTiltX = Math.max(-0.35, Math.min(0.35, (e.beta - 35) / 60));
        }
      };

      const onContextLost = (event: Event) => {
        event.preventDefault();
        setUseFallback(true);
      };

      let inView = true;
      const observer = new IntersectionObserver(
        (entries) => {
          inView = entries[0]?.isIntersecting ?? true;
        },
        { threshold: 0.01 },
      );
      observer.observe(container);

      window.addEventListener('resize', handleResize, { passive: true });
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('touchmove', onTouchMove, { passive: true });
      window.addEventListener('deviceorientation', onDeviceOrientation, { passive: true });
      canvas.addEventListener('webglcontextlost', onContextLost, false);

      let rafId = 0;
      const startTime = performance.now();

      const animate = (now: number) => {
        rafId = window.requestAnimationFrame(animate);
        if (!inView || document.hidden) return;

        const t = (now - startTime) / 1000;

        // Shader uniforms
        nucleusUniforms.uTime.value = t;
        shellUniforms.uTime.value = t;
        nodeUniforms.uTime.value = t;
        particleUniforms.uTime.value = t;

        // Anti-gravity vertical float + damped interactive parallax
        curTiltX += (targetTiltX - curTiltX) * 0.06;
        curTiltY += (targetTiltY - curTiltY) * 0.06;

        rootGroup.position.y = Math.sin(t * 1.15) * 0.085;
        rootGroup.rotation.x = curTiltX + Math.sin(t * 0.45) * 0.08;
        rootGroup.rotation.y = curTiltY + t * 0.14;

        // Multi-layer counter rotation
        innerCrystal.rotation.y = -t * 0.36;
        innerCrystal.rotation.x = t * 0.22;
        wireframeCage.rotation.y = t * 0.28;
        wireframeCage.rotation.z = -t * 0.18;
        neuralGroup.rotation.y = t * 0.18;
        neuralGroup.rotation.x = Math.sin(t * 0.32) * 0.12;
        particles.rotation.y = -t * 0.08;

        // Orbiting warm gold highlight dances over obsidian facets
        goldLight.position.set(
          Math.cos(t * 0.72) * 2.4,
          Math.sin(t * 0.54) * 1.8,
          Math.sin(t * 0.72) * 2.2,
        );

        // Orbital filament satellites & light comets
        for (const f of filaments) {
          f.uniforms.uTime.value = t;
          const angle = t * f.speed + f.phase;
          f.satellite.position.set(
            Math.cos(angle) * f.radius,
            Math.sin(angle) * f.radius,
            0,
          );
        }

        renderer.render(scene, camera);
      };

      rafId = window.requestAnimationFrame(animate);

      cleanupFn = () => {
        window.cancelAnimationFrame(rafId);
        observer.disconnect();
        window.removeEventListener('resize', handleResize);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('touchmove', onTouchMove);
        window.removeEventListener('deviceorientation', onDeviceOrientation);
        canvas.removeEventListener('webglcontextlost', onContextLost);
        for (const d of disposables) {
          d.dispose();
        }
        renderer.dispose();
      };
    });

    return () => {
      disposed = true;
      cleanupFn?.();
    };
  }, [disabled, useFallback]);

  return (
    <div
      ref={containerRef}
      className="relative mx-auto flex h-[176px] w-[176px] items-center justify-center sm:h-[244px] sm:w-[244px] lg:h-[268px] lg:w-[268px]"
      aria-hidden="true"
    >
      {/* Layered CSS 3D atmospheric glow blending seamlessly into obsidian void */}
      <div
        className="pointer-events-none absolute inset-[-18%] rounded-full opacity-90 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(0,240,255,0.16) 0%, rgba(79,70,229,0.1) 42%, rgba(245,158,11,0.045) 66%, transparent 78%)',
        }}
      />
      <canvas
        ref={canvasRef}
        className="relative z-10 h-full w-full"
      />
    </div>
  );
}
