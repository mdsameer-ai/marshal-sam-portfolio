import { useEffect, useRef, useState } from 'react';

export interface NeuralCore3DProps {
  /** Disable continuous animation and WebGL (e.g., Lite Mode). */
  disabled?: boolean;
  /** Optional wrapper class name for responsive sizing overrides. */
  className?: string;
}

interface FallbackNode {
  x: number;
  y: number;
  z: number;
  isAmber: boolean;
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
      isAmber: i % 4 === 0,
      size: i % 4 === 0 ? 2.5 : 1.7,
    });
  }
  return nodes;
}

const FALLBACK_NODES = buildFallbackNodes(56);

function isWebGLAvailable(): boolean {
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

export function NeuralCore3D({
  disabled = false,
  className = '',
}: NeuralCore3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [useFallback, setUseFallback] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    if (disabled || useFallback || !isWebGLAvailable()) {
      if (!useFallback && !disabled) {
        const id = window.requestAnimationFrame(() => setUseFallback(true));
        return () => window.cancelAnimationFrame(id);
      }

      // Seamless dual-tone #00E5FF / #FFA726 2D Canvas holographic loop (never static)
      const ctx = canvas.getContext('2d', { alpha: true });
      if (!ctx) return;

      const drawFallback = (t: number) => {
        const size = Math.max(120, Math.round(container.clientWidth || 256));
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(size * dpr);
        canvas.height = Math.round(size * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, size, size);

        const cx = size / 2;
        const cy = size / 2 + Math.sin(t * 1.35) * 6;
        const coreR = size * 0.3;
        const outerR = size * 0.42;

        // Holographic rim glow (no opaque box)
        const rim = ctx.createRadialGradient(cx, cy, coreR * 0.15, cx, cy, coreR * 1.05);
        rim.addColorStop(0, 'rgba(0, 229, 255, 0.24)');
        rim.addColorStop(0.55, 'rgba(0, 229, 255, 0.04)');
        rim.addColorStop(0.86, 'rgba(255, 167, 38, 0.22)');
        rim.addColorStop(1, 'rgba(0, 229, 255, 0)');
        ctx.fillStyle = rim;
        ctx.beginPath();
        ctx.arc(cx, cy, coreR * 1.05, 0, Math.PI * 2);
        ctx.fill();

        // 3 continuously spinning tilted orbital rings with satellite nodes
        const rings = [
          { rx: outerR * 1.04, ry: outerR * 0.29, rot: -0.42 + t * 0.22, color: 'rgba(0,229,255,0.68)', sat: '#00E5FF', speed: 1.45, phase: 0.2 },
          { rx: outerR * 1.12, ry: outerR * 0.26, rot: 0.56 - t * 0.18, color: 'rgba(255,167,38,0.62)', sat: '#FFA726', speed: -1.12, phase: 2.1 },
          { rx: outerR * 0.92, ry: outerR * 0.33, rot: 1.24 + t * 0.14, color: 'rgba(0,229,255,0.44)', sat: '#FFA726', speed: 0.92, phase: 4.0 },
        ];
        for (const ring of rings) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(ring.rot);
          ctx.beginPath();
          ctx.ellipse(0, 0, ring.rx, ring.ry, 0, 0, Math.PI * 2);
          ctx.strokeStyle = ring.color;
          ctx.lineWidth = 1.05;
          ctx.stroke();

          const a = t * ring.speed + ring.phase;
          const sx = Math.cos(a) * ring.rx;
          const sy = Math.sin(a) * ring.ry;
          ctx.beginPath();
          ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
          ctx.fillStyle = ring.sat;
          ctx.fill();
          ctx.restore();
        }

        // Dual-tone interconnected wireframe sphere rotating continuously on Y and X
        const rotY = 0.5 + t * 0.55;
        const rotX = 0.26 + Math.sin(t * 0.72) * 0.22;
        const proj = FALLBACK_NODES.map((n) => {
          const x1 = n.x * Math.cos(rotY) - n.z * Math.sin(rotY);
          const z1 = n.x * Math.sin(rotY) + n.z * Math.cos(rotY);
          const y2 = n.y * Math.cos(rotX) - z1 * Math.sin(rotX);
          const z2 = n.y * Math.sin(rotX) + z1 * Math.cos(rotX);
          const p = 3 / (3 - z2);
          return { px: cx + x1 * coreR * p * 0.9, py: cy + y2 * coreR * p * 0.9, z: z2, isAmber: n.isAmber, size: n.size };
        });

        for (let i = 0; i < proj.length; i += 1) {
          for (let j = i + 1; j < proj.length; j += 1) {
            const dist = Math.hypot(proj[i].px - proj[j].px, proj[i].py - proj[j].py);
            if (dist < coreR * 0.62 && (proj[i].z + proj[j].z) / 2 > -0.45) {
              const alpha = Math.max(0.05, ((proj[i].z + proj[j].z) / 2 + 1) * 0.22);
              ctx.beginPath();
              ctx.moveTo(proj[i].px, proj[i].py);
              ctx.lineTo(proj[j].px, proj[j].py);
              ctx.strokeStyle =
                proj[i].isAmber || proj[j].isAmber
                  ? `rgba(255,167,38,${alpha.toFixed(3)})`
                  : `rgba(0,229,255,${alpha.toFixed(3)})`;
              ctx.lineWidth = 0.85;
              ctx.stroke();
            }
          }
        }

        // Core nucleus
        const nucleus = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR * 0.36);
        nucleus.addColorStop(0, 'rgba(255,255,255,0.95)');
        nucleus.addColorStop(0.32, 'rgba(0,229,255,0.72)');
        nucleus.addColorStop(0.7, 'rgba(255,167,38,0.2)');
        nucleus.addColorStop(1, 'rgba(0,229,255,0)');
        ctx.fillStyle = nucleus;
        ctx.beginPath();
        ctx.arc(cx, cy, coreR * 0.36, 0, Math.PI * 2);
        ctx.fill();

        for (const p of proj.sort((a, b) => a.z - b.z)) {
          const front = (p.z + 1) / 2;
          ctx.beginPath();
          ctx.arc(p.px, p.py, Math.max(0.85, p.size * (0.55 + front * 0.55)), 0, Math.PI * 2);
          ctx.fillStyle = p.isAmber
            ? `rgba(255,167,38,${(0.32 + front * 0.68).toFixed(3)})`
            : `rgba(0,229,255,${(0.32 + front * 0.68).toFixed(3)})`;
          ctx.fill();
        }
      };

      drawFallback(0);

      let raf = 0;
      const start = performance.now();
      const loop = (now: number) => {
        raf = window.requestAnimationFrame(loop);
        drawFallback((now - start) / 1000);
      };
      raf = window.requestAnimationFrame(loop);
      return () => window.cancelAnimationFrame(raf);
    }

    // Dynamic import splits Three.js & OrbitControls cleanly into three-vendor chunk
    let disposed = false;
    let cleanupFn: (() => void) | undefined;

    void Promise.all([
      import('three'),
      import('three/examples/jsm/controls/OrbitControls.js'),
    ]).then(([THREE, { OrbitControls }]) => {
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
      renderer.setClearColor(0x000000, 0);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.25;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(39, 1, 0.1, 30);
      camera.position.set(0, 0.15, 5.15);

      const handleResize = () => {
        const w = Math.max(120, Math.round(container.clientWidth || 260));
        const h = Math.max(120, Math.round(container.clientHeight || 260));
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      handleResize();

      // OrbitControls: drag/touch rotation with damping, zoom & pan disabled so page scroll stays smooth
      const controls = new OrbitControls(camera, canvas);
      controls.enableZoom = false;
      controls.enablePan = false;
      controls.enableDamping = true;
      controls.dampingFactor = 0.06;
      controls.rotateSpeed = 0.62;
      controls.autoRotate = true;
      controls.autoRotateSpeed = 1.65;
      // Preserve vertical page scrolling on mobile touchscreens
      canvas.style.touchAction = 'pan-y';

      const disposables: { dispose: () => void }[] = [];
      const track = <T extends { dispose: () => void }>(item: T): T => {
        disposables.push(item);
        return item;
      };

      const cCyan = new THREE.Color(0x00e5ff);
      const cAmber = new THREE.Color(0xffa726);
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));

      // Root floating anti-gravity group + hover parallax group
      const floatGroup = new THREE.Group();
      scene.add(floatGroup);

      // 1. Pulsing Holographic Core Nucleus
      const nucleusUniforms = { uTime: { value: 0 } };
      const nucleusGeo = track(new THREE.SphereGeometry(0.24, 32, 32));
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
              float core = pow(ndv, 1.45);
              float pulse = 0.85 + 0.15 * sin(uTime * 2.5);
              vec3 cyan = vec3(0.0, 0.898, 1.0);
              vec3 amber = vec3(1.0, 0.655, 0.149);
              vec3 white = vec3(0.96, 0.99, 1.0);
              vec3 col = mix(amber, cyan, smoothstep(0.18, 0.72, ndv));
              col = mix(col, white, smoothstep(0.68, 0.98, ndv));
              gl_FragColor = vec4(col * pulse * 1.3, core * 0.95);
            }
          `,
        }),
      );
      floatGroup.add(new THREE.Mesh(nucleusGeo, nucleusMat));

      // 2. Inner Wireframe Geodesic Cage (counter-rotating hologram lattice)
      const cageSource = new THREE.IcosahedronGeometry(0.68, 1);
      const cageGeo = track(new THREE.EdgesGeometry(cageSource));
      cageSource.dispose();
      const cageMat = track(
        new THREE.LineBasicMaterial({
          color: 0x00e5ff,
          transparent: true,
          opacity: 0.38,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      const wireframeCage = new THREE.LineSegments(cageGeo, cageMat);
      floatGroup.add(wireframeCage);

      // 3. Outer Holographic Fresnel Shell (transparent interior, dual-tone rim)
      const shellUniforms = { uTime: { value: 0 } };
      const shellGeo = track(new THREE.SphereGeometry(1.12, 48, 48));
      const shellMat = track(
        new THREE.ShaderMaterial({
          uniforms: shellUniforms,
          transparent: true,
          depthWrite: false,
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
              float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.8);
              float rimEdge = pow(1.0 - max(dot(N, V), 0.0), 5.4);
              float wave = 0.5 + 0.5 * sin(vLocalPos.y * 9.0 - uTime * 1.9);
              float scan = smoothstep(0.86, 1.0, wave) * 0.2;

              vec3 cyan = vec3(0.0, 0.898, 1.0);
              vec3 amber = vec3(1.0, 0.655, 0.149);
              float blendFactor = 0.5 + 0.5 * sin(vLocalPos.x * 2.2 + vLocalPos.y * 1.5 - uTime * 0.55);
              vec3 rimColor = mix(cyan, amber, smoothstep(0.35, 0.92, blendFactor) * 0.72);

              vec3 col = rimColor * (fresnel * 0.68 + scan) + vec3(0.88, 0.99, 1.0) * rimEdge * 0.42;
              float alpha = clamp(fresnel * 0.58 + rimEdge * 0.35 + scan * 0.3, 0.0, 0.85);
              gl_FragColor = vec4(col, alpha);
            }
          `,
        }),
      );
      floatGroup.add(new THREE.Mesh(shellGeo, shellMat));

      // Helper for glowing radial-sprite GLSL points shader
      const createGlowingPointsMaterial = (pixelRatio: number, sizeScale: number) => {
        const uniforms = {
          uTime: { value: 0 },
          uPixelRatio: { value: pixelRatio },
        };
        const mat = track(
          new THREE.ShaderMaterial({
            uniforms,
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            vertexShader: /* glsl */ `
              attribute vec3 aColor;
              attribute float aSize;
              attribute float aPhase;
              uniform float uTime;
              uniform float uPixelRatio;
              varying vec3 vColor;
              varying float vAlpha;
              void main() {
                vColor = aColor;
                float pulse = 0.7 + 0.3 * sin(uTime * 2.6 + aPhase);
                vAlpha = pulse;
                vec4 mv = modelViewMatrix * vec4(position, 1.0);
                gl_PointSize = aSize * uPixelRatio * ${sizeScale.toFixed(2)} * (4.1 / max(-mv.z, 1.0)) * (0.85 + 0.15 * pulse);
                gl_Position = projectionMatrix * mv;
              }
            `,
            fragmentShader: /* glsl */ `
              varying vec3 vColor;
              varying float vAlpha;
              void main() {
                float d = length(gl_PointCoord - vec2(0.5));
                if (d > 0.5) discard;
                float halo = pow(1.0 - d * 2.0, 2.2);
                float hotCore = smoothstep(0.22, 0.0, d);
                vec3 col = mix(vColor, vec3(1.0), hotCore * 0.72);
                gl_FragColor = vec4(col, halo * vAlpha * 0.95);
              }
            `,
          }),
        );
        return { mat, uniforms };
      };

      // 4. Inner Layered Particle Cloud (128 points inside the hologram sphere)
      const innerCount = 128;
      const inPos = new Float32Array(innerCount * 3);
      const inCol = new Float32Array(innerCount * 3);
      const inSize = new Float32Array(innerCount);
      const inPhase = new Float32Array(innerCount);
      for (let i = 0; i < innerCount; i += 1) {
        const s1 = ((i + 3) * 9301 + 49297) % 233280;
        const s2 = ((i + 11) * 4231 + 19231) % 233280;
        const s3 = ((i + 19) * 7919 + 31337) % 233280;
        const u = s1 / 233280;
        const v = s2 / 233280;
        const rad = 0.42 + (s3 / 233280) * 0.46;
        const theta = u * Math.PI * 2;
        const phi = Math.acos(2 * v - 1);

        inPos[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
        inPos[i * 3 + 1] = rad * Math.sin(phi) * Math.sin(theta);
        inPos[i * 3 + 2] = rad * Math.cos(phi);

        const col = i % 4 === 0 ? cAmber : cCyan;
        inCol[i * 3] = col.r;
        inCol[i * 3 + 1] = col.g;
        inCol[i * 3 + 2] = col.b;
        inSize[i] = i % 5 === 0 ? 5.6 : 3.4;
        inPhase[i] = (i * 0.61) % (Math.PI * 2);
      }

      const innerParticleGeo = track(new THREE.BufferGeometry());
      innerParticleGeo.setAttribute('position', new THREE.BufferAttribute(inPos, 3));
      innerParticleGeo.setAttribute('aColor', new THREE.BufferAttribute(inCol, 3));
      innerParticleGeo.setAttribute('aSize', new THREE.BufferAttribute(inSize, 1));
      innerParticleGeo.setAttribute('aPhase', new THREE.BufferAttribute(inPhase, 1));
      const innerPointShader = createGlowingPointsMaterial(dpr, 1.0);
      const innerParticles = new THREE.Points(innerParticleGeo, innerPointShader.mat);
      floatGroup.add(innerParticles);

      // 5. Outer Neural Nodes + Interconnected Wireframe Network
      const neuralNetworkGroup = new THREE.Group();
      floatGroup.add(neuralNetworkGroup);

      const nodeCount = 54;
      const nodePos = new Float32Array(nodeCount * 3);
      const nodeCol = new Float32Array(nodeCount * 3);
      const nodeSize = new Float32Array(nodeCount);
      const nodePhase = new Float32Array(nodeCount);
      const nodeVecs: InstanceType<typeof THREE.Vector3>[] = [];

      for (let i = 0; i < nodeCount; i += 1) {
        const y = 1 - (i / (nodeCount - 1)) * 2;
        const r = Math.sqrt(Math.max(0, 1 - y * y));
        const theta = goldenAngle * i;
        const rad = 0.96 + (i % 3) * 0.055;
        const vx = Math.cos(theta) * r * rad;
        const vy = y * rad;
        const vz = Math.sin(theta) * r * rad;

        nodePos[i * 3] = vx;
        nodePos[i * 3 + 1] = vy;
        nodePos[i * 3 + 2] = vz;
        nodeVecs.push(new THREE.Vector3(vx, vy, vz));

        const isAmber = i % 4 === 0;
        const col = isAmber ? cAmber : cCyan;
        nodeCol[i * 3] = col.r;
        nodeCol[i * 3 + 1] = col.g;
        nodeCol[i * 3 + 2] = col.b;
        nodeSize[i] = isAmber ? 12.2 : i % 3 === 0 ? 9.2 : 7.0;
        nodePhase[i] = y * 4.2 + vx * 2.4;
      }

      const outerNodeGeo = track(new THREE.BufferGeometry());
      outerNodeGeo.setAttribute('position', new THREE.BufferAttribute(nodePos, 3));
      outerNodeGeo.setAttribute('aColor', new THREE.BufferAttribute(nodeCol, 3));
      outerNodeGeo.setAttribute('aSize', new THREE.BufferAttribute(nodeSize, 1));
      outerNodeGeo.setAttribute('aPhase', new THREE.BufferAttribute(nodePhase, 1));
      const outerPointShader = createGlowingPointsMaterial(dpr, 1.0);
      neuralNetworkGroup.add(new THREE.Points(outerNodeGeo, outerPointShader.mat));

      const linePositions: number[] = [];
      const lineColors: number[] = [];
      for (let i = 0; i < nodeVecs.length; i += 1) {
        for (let j = i + 1; j < nodeVecs.length; j += 1) {
          if (nodeVecs[i].distanceTo(nodeVecs[j]) < 0.72) {
            linePositions.push(
              nodeVecs[i].x,
              nodeVecs[i].y,
              nodeVecs[i].z,
              nodeVecs[j].x,
              nodeVecs[j].y,
              nodeVecs[j].z,
            );
            const ca = i % 4 === 0 ? cAmber : cCyan;
            const cb = j % 4 === 0 ? cAmber : cCyan;
            lineColors.push(ca.r, ca.g, ca.b, cb.r, cb.g, cb.b);
          }
        }
        // Connect key nodes subtly to the pulsing center core
        if (i % 9 === 0) {
          linePositions.push(nodeVecs[i].x, nodeVecs[i].y, nodeVecs[i].z, 0, 0, 0);
          const col = i % 4 === 0 ? cAmber : cCyan;
          lineColors.push(col.r, col.g, col.b, 0.0, 0.55, 0.65);
        }
      }

      const lineGeo = track(new THREE.BufferGeometry());
      lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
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
      neuralNetworkGroup.add(new THREE.LineSegments(lineGeo, lineMat));

      // 6. Three Thin Tilted Orbital Rings + Glowing Satellite Nodes
      interface SatelliteSpec {
        mesh: InstanceType<typeof THREE.Mesh>;
        halo: InstanceType<typeof THREE.Mesh>;
        phaseOffset: number;
      }

      interface OrbitalRing {
        group: InstanceType<typeof THREE.Group>;
        radius: number;
        speed: number;
        baseTilt: { x: number; y: number; z: number };
        axisSpeeds: { x: number; y: number; z: number };
        phase: number;
        satellites: SatelliteSpec[];
        uniforms: { uTime: { value: number } };
      }

      const buildOrbitalRing = (
        radius: number,
        tube: number,
        colorHex: number,
        tiltX: number,
        tiltY: number,
        tiltZ: number,
        speed: number,
        axisSpeeds: { x: number; y: number; z: number },
        phase: number,
        satelliteColors: number[],
      ): OrbitalRing => {
        const g = new THREE.Group();
        g.rotation.set(tiltX, tiltY, tiltZ);

        const torusGeo = track(new THREE.TorusGeometry(radius, tube, 12, 144));
        const u = { uTime: { value: 0 } };
        const torusMat = track(
          new THREE.ShaderMaterial({
            uniforms: {
              ...u,
              uColor: { value: new THREE.Color(colorHex) },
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
                float comet = smoothstep(0.35, 0.0, dist);
                float trackGlow = 0.24;
                vec3 col = mix(uColor, vec3(1.0, 0.99, 0.96), comet * 0.52);
                gl_FragColor = vec4(col, clamp(trackGlow + comet * 1.15, 0.0, 1.0));
              }
            `,
          }),
        );
        g.add(new THREE.Mesh(torusGeo, torusMat));

        const satGeo = track(new THREE.SphereGeometry(0.036, 12, 12));
        const haloGeo = track(new THREE.SphereGeometry(0.088, 12, 12));

        const satellites: SatelliteSpec[] = satelliteColors.map((satHex, idx) => {
          const satMat = track(
            new THREE.MeshBasicMaterial({
              color: 0xffffff,
              transparent: true,
              opacity: 0.96,
            }),
          );
          const haloMat = track(
            new THREE.MeshBasicMaterial({
              color: satHex,
              transparent: true,
              opacity: 0.42,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            }),
          );
          const mesh = new THREE.Mesh(satGeo, satMat);
          const halo = new THREE.Mesh(haloGeo, haloMat);
          g.add(mesh);
          g.add(halo);
          return {
            mesh,
            halo,
            phaseOffset: (idx * Math.PI * 2) / satelliteColors.length,
          };
        });

        floatGroup.add(g);
        return {
          group: g,
          radius,
          speed,
          baseTilt: { x: tiltX, y: tiltY, z: tiltZ },
          axisSpeeds,
          phase,
          satellites,
          uniforms: u,
        };
      };

      const orbitalRings: OrbitalRing[] = [
        buildOrbitalRing(1.38, 0.0075, 0x00e5ff, 1.22, 0.18, 0.34, 1.45, { x: 0.18, y: 0.36, z: 0.08 }, 0.2, [0x00e5ff, 0xffa726]),
        buildOrbitalRing(1.52, 0.0068, 0xffa726, -1.04, 0.44, -0.26, -1.12, { x: -0.22, y: -0.28, z: 0.14 }, 2.0, [0xffa726, 0x00e5ff]),
        buildOrbitalRing(1.29, 0.0056, 0x00e5ff, 0.52, -0.82, 0.92, 0.92, { x: 0.26, y: -0.18, z: -0.22 }, 4.1, [0xffa726]),
      ];

      // 7. Ambient Drifting Dual-Tone Micro-Particles
      const ambientCount = 96;
      const ambPos = new Float32Array(ambientCount * 3);
      const ambCol = new Float32Array(ambientCount * 3);
      const ambSize = new Float32Array(ambientCount);
      const ambPhase = new Float32Array(ambientCount);
      for (let i = 0; i < ambientCount; i += 1) {
        const s1 = ((i + 5) * 9301 + 49297) % 233280;
        const s2 = ((i + 13) * 4231 + 19231) % 233280;
        const s3 = ((i + 23) * 7919 + 31337) % 233280;
        const u = s1 / 233280;
        const v = s2 / 233280;
        const rad = 1.24 + (s3 / 233280) * 0.85;
        const theta = u * Math.PI * 2;
        const phi = Math.acos(2 * v - 1);

        ambPos[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
        ambPos[i * 3 + 1] = rad * Math.sin(phi) * Math.sin(theta);
        ambPos[i * 3 + 2] = rad * Math.cos(phi);

        const col = i % 3 === 0 ? cAmber : cCyan;
        ambCol[i * 3] = col.r;
        ambCol[i * 3 + 1] = col.g;
        ambCol[i * 3 + 2] = col.b;
        ambSize[i] = 2.8 + (i % 4) * 1.1;
        ambPhase[i] = (i * 0.93) % (Math.PI * 2);
      }

      const ambientGeo = track(new THREE.BufferGeometry());
      ambientGeo.setAttribute('position', new THREE.BufferAttribute(ambPos, 3));
      ambientGeo.setAttribute('aColor', new THREE.BufferAttribute(ambCol, 3));
      ambientGeo.setAttribute('aSize', new THREE.BufferAttribute(ambSize, 1));
      ambientGeo.setAttribute('aPhase', new THREE.BufferAttribute(ambPhase, 1));
      const ambientPointShader = createGlowingPointsMaterial(dpr, 1.0);
      const ambientParticles = new THREE.Points(ambientGeo, ambientPointShader.mat);
      scene.add(ambientParticles);

      // Subtle hover parallax response layered gently with OrbitControls
      let hoverX = 0;
      let hoverY = 0;
      let curHoverX = 0;
      let curHoverY = 0;

      const onPointerMove = (e: PointerEvent) => {
        hoverY = ((e.clientX / window.innerWidth) - 0.5) * 0.34;
        hoverX = ((e.clientY / window.innerHeight) - 0.5) * 0.24;
      };

      const onContextLost = (event: Event) => {
        event.preventDefault();
        setUseFallback(true);
      };

      const resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(container);

      window.addEventListener('pointermove', onPointerMove, { passive: true });
      canvas.addEventListener('webglcontextlost', onContextLost, false);

      let rafId = 0;
      const startTime = performance.now();

      const renderFrame = (t: number) => {
        nucleusUniforms.uTime.value = t;
        shellUniforms.uTime.value = t;
        innerPointShader.uniforms.uTime.value = t;
        outerPointShader.uniforms.uTime.value = t;
        ambientPointShader.uniforms.uTime.value = t;

        // Smooth continuous hover damping layered over uninterrupted auto-rotation
        curHoverX += (hoverX - curHoverX) * 0.05;
        curHoverY += (hoverY - curHoverY) * 0.05;

        // Hypnotic anti-gravity vertical bobbing + continuous Y and X rotation
        floatGroup.position.y = Math.sin(t * 1.35) * 0.11;
        floatGroup.rotation.y = t * 0.36 + curHoverY;
        floatGroup.rotation.x = Math.sin(t * 0.72) * 0.22 + 0.12 + curHoverX;

        wireframeCage.rotation.y = -t * 0.45;
        wireframeCage.rotation.x = t * 0.28;
        innerParticles.rotation.y = t * 0.38;
        innerParticles.rotation.z = -t * 0.18;
        neuralNetworkGroup.rotation.y = t * 0.34;
        neuralNetworkGroup.rotation.x = Math.sin(t * 0.55) * 0.18;
        ambientParticles.rotation.y = -t * 0.16;
        ambientParticles.rotation.x = Math.cos(t * 0.35) * 0.08;

        for (const ring of orbitalRings) {
          ring.uniforms.uTime.value = t;
          ring.group.rotation.set(
            ring.baseTilt.x + t * ring.axisSpeeds.x,
            ring.baseTilt.y + t * ring.axisSpeeds.y,
            ring.baseTilt.z + t * ring.axisSpeeds.z,
          );
          for (const sat of ring.satellites) {
            const angle = t * ring.speed + ring.phase + sat.phaseOffset;
            const x = Math.cos(angle) * ring.radius;
            const y = Math.sin(angle) * ring.radius;
            sat.mesh.position.set(x, y, 0);
            sat.halo.position.set(x, y, 0);
          }
        }

        controls.update();
        renderer.render(scene, camera);
      };

      const animate = (now: number) => {
        rafId = window.requestAnimationFrame(animate);
        renderFrame((now - startTime) / 1000);
      };

      // Paint initial frame immediately and start continuous loop until unmount
      renderFrame(0);
      rafId = window.requestAnimationFrame(animate);

      cleanupFn = () => {
        window.cancelAnimationFrame(rafId);
        resizeObserver.disconnect();
        window.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('webglcontextlost', onContextLost);
        controls.dispose();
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

  const renderMode = disabled || useFallback ? 'canvas-2d' : 'webgl';

  return (
    <div
      ref={containerRef}
      className={`relative mx-auto flex h-[184px] w-[184px] items-center justify-center sm:h-[250px] sm:w-[250px] lg:h-[272px] lg:w-[272px] ${className}`}
      aria-hidden="true"
    >
      {/* Seamless dual-tone #00E5FF / #FFA726 ambient hologram aura (no visible box or border) */}
      <div
        className="pointer-events-none absolute inset-[-18%] rounded-full opacity-90 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(0,229,255,0.16) 0%, rgba(255,167,38,0.08) 46%, transparent 74%)',
        }}
      />
      <canvas
        key={renderMode}
        ref={canvasRef}
        className={`relative z-10 h-full w-full ${
          renderMode === 'webgl' ? 'cursor-grab active:cursor-grabbing' : ''
        }`}
        style={{ touchAction: 'pan-y' }}
      />
    </div>
  );
}
