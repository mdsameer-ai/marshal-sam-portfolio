import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

function detectCanRunWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    return false;
  }
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { antialias: true, powerPreference: 'high-performance' }) ||
      canvas.getContext('webgl', { antialias: true });
    if (!gl) return false;
    const ext = gl.getExtension('WEBGL_lose_context');
    if (ext) ext.loseContext();
    return true;
  } catch {
    return false;
  }
}

function createSoftParticleTexture(): THREE.CanvasTexture | null {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const gradient = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2,
  );
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.28, 'rgba(255,255,255,0.85)');
  gradient.addColorStop(0.65, 'rgba(255,255,255,0.18)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function NeuralCoreFallback() {
  return (
    <div
      className="css-core-stage relative flex h-[340px] w-full max-w-[480px] items-center justify-center sm:h-[420px] lg:h-[500px]"
      aria-label="Animated 3D orbital emblem"
      role="img"
    >
      <div
        className="pointer-events-none absolute h-72 w-72 rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(56,189,248,0.22) 0%, rgba(212,175,55,0.14) 50%, transparent 74%)',
        }}
      />
      <div className="css-core-orbit relative flex h-64 w-64 items-center justify-center sm:h-80 sm:w-80">
        <div className="css-core-ring-gold absolute inset-0 rounded-full" />
        <div className="css-core-ring-cyan absolute inset-4 rounded-full" />
        <div className="absolute inset-10 rounded-full border border-white/10" />
        <div className="css-core-gem relative flex h-28 w-28 items-center justify-center rounded-2xl sm:h-32 sm:w-32">
          <div className="h-10 w-10 rounded-md border border-[#38BDF8]/70 bg-[#38BDF8]/20 shadow-[0_0_24px_rgba(56,189,248,0.65)]" />
        </div>
      </div>
    </div>
  );
}

export function NeuralCore3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [useFallback, setUseFallback] = useState<boolean>(() => !detectCanRunWebGL());

  useEffect(() => {
    if (useFallback) return;
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 440;
    const height = container.clientHeight || 460;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      const id = window.requestAnimationFrame(() => setUseFallback(true));
      return () => window.cancelAnimationFrame(id);
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const onContextLost = (event: Event) => {
      event.preventDefault();
      setUseFallback(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.1, 7.6);

    // Lighting tuned for deep obsidian specular facets with champagne gold + electric cyan rims.
    const ambient = new THREE.AmbientLight('#1E293B', 1.35);
    scene.add(ambient);

    const goldKey = new THREE.DirectionalLight('#F5D77A', 3.4);
    goldKey.position.set(5.5, 4.5, 5.2);
    scene.add(goldKey);

    const cyanRim = new THREE.PointLight('#38BDF8', 18, 22, 1.4);
    cyanRim.position.set(-4.6, -2.5, 3.8);
    scene.add(cyanRim);

    const goldBackRim = new THREE.PointLight('#D4AF37', 12, 20, 1.5);
    goldBackRim.position.set(3.8, -3.5, -3.2);
    scene.add(goldBackRim);

    const coreGroup = new THREE.Group();
    scene.add(coreGroup);

    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    // Faceted Obsidian Core
    const innerGeo = track(new THREE.IcosahedronGeometry(1.18, 0));
    const innerMat = track(
      new THREE.MeshPhysicalMaterial({
        color: '#0B101D',
        metalness: 0.9,
        roughness: 0.18,
        clearcoat: 1,
        clearcoatRoughness: 0.12,
        emissive: '#082F49',
        emissiveIntensity: 0.55,
        flatShading: true,
      }),
    );
    const obsidianCore = new THREE.Mesh(innerGeo, innerMat);
    coreGroup.add(obsidianCore);

    // Glowing Inner Octahedron Nucleus
    const nucleusGeo = track(new THREE.OctahedronGeometry(0.46, 0));
    const nucleusMat = track(
      new THREE.MeshStandardMaterial({
        color: '#38BDF8',
        emissive: '#38BDF8',
        emissiveIntensity: 1.8,
        metalness: 0.4,
        roughness: 0.1,
      }),
    );
    const nucleus = new THREE.Mesh(nucleusGeo, nucleusMat);
    coreGroup.add(nucleus);

    // Brushed Gold Edge Cage around Obsidian Core
    const edgesGeo = track(new THREE.EdgesGeometry(innerGeo));
    const edgesMat = track(
      new THREE.LineBasicMaterial({
        color: '#D4AF37',
        transparent: true,
        opacity: 0.85,
      }),
    );
    const goldCage = new THREE.LineSegments(edgesGeo, edgesMat);
    goldCage.scale.setScalar(1.03);
    coreGroup.add(goldCage);

    // Outer Subtle Cyan Geodesic Lattice
    const latticeGeo = track(new THREE.IcosahedronGeometry(1.56, 1));
    const latticeWireGeo = track(new THREE.WireframeGeometry(latticeGeo));
    const latticeMat = track(
      new THREE.LineBasicMaterial({
        color: '#38BDF8',
        transparent: true,
        opacity: 0.18,
      }),
    );
    const lattice = new THREE.LineSegments(latticeWireGeo, latticeMat);
    coreGroup.add(lattice);

    // Orbital Rings with Satellite Nodes
    const orbitGroup = new THREE.Group();
    coreGroup.add(orbitGroup);

    const goldRingGeo = track(new THREE.TorusGeometry(1.94, 0.017, 16, 140));
    const goldRingMat = track(
      new THREE.MeshStandardMaterial({
        color: '#E7C86E',
        emissive: '#D4AF37',
        emissiveIntensity: 0.55,
        metalness: 0.95,
        roughness: 0.2,
      }),
    );
    const goldRingPivot = new THREE.Group();
    goldRingPivot.rotation.set(1.12, 0.34, 0.1);
    const goldRing = new THREE.Mesh(goldRingGeo, goldRingMat);
    goldRingPivot.add(goldRing);

    const nodeGeo = track(new THREE.SphereGeometry(0.055, 16, 16));
    const cyanNodeMat = track(
      new THREE.MeshStandardMaterial({
        color: '#E0F2FE',
        emissive: '#38BDF8',
        emissiveIntensity: 2.2,
      }),
    );
    const goldNodeMat = track(
      new THREE.MeshStandardMaterial({
        color: '#FEF3C7',
        emissive: '#D4AF37',
        emissiveIntensity: 2.0,
      }),
    );

    const goldSatA = new THREE.Mesh(nodeGeo, goldNodeMat);
    goldSatA.position.set(1.94, 0, 0);
    goldRingPivot.add(goldSatA);
    const goldSatB = new THREE.Mesh(nodeGeo, cyanNodeMat);
    goldSatB.position.set(-1.94, 0, 0);
    goldSatB.scale.setScalar(0.8);
    goldRingPivot.add(goldSatB);
    orbitGroup.add(goldRingPivot);

    const cyanRingGeo = track(new THREE.TorusGeometry(2.26, 0.012, 16, 140));
    const cyanRingMat = track(
      new THREE.MeshStandardMaterial({
        color: '#38BDF8',
        emissive: '#38BDF8',
        emissiveIntensity: 0.9,
        metalness: 0.7,
        roughness: 0.25,
        transparent: true,
        opacity: 0.85,
      }),
    );
    const cyanRingPivot = new THREE.Group();
    cyanRingPivot.rotation.set(0.68, -0.82, 0.35);
    cyanRingPivot.add(new THREE.Mesh(cyanRingGeo, cyanRingMat));
    const cyanSat = new THREE.Mesh(nodeGeo, cyanNodeMat);
    cyanSat.position.set(0, 2.26, 0);
    cyanSat.scale.setScalar(1.05);
    cyanRingPivot.add(cyanSat);
    orbitGroup.add(cyanRingPivot);

    const outerRingGeo = track(new THREE.TorusGeometry(2.58, 0.007, 12, 160));
    const outerRingMat = track(
      new THREE.MeshBasicMaterial({
        color: '#94A3B8',
        transparent: true,
        opacity: 0.28,
      }),
    );
    const outerRingPivot = new THREE.Group();
    outerRingPivot.rotation.set(1.42, 0.12, -0.45);
    outerRingPivot.add(new THREE.Mesh(outerRingGeo, outerRingMat));
    orbitGroup.add(outerRingPivot);

    // Floating Data Particle Cloud
    const particleCount = 190;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const cyanColor = new THREE.Color('#38BDF8');
    const goldColor = new THREE.Color('#D4AF37');
    const whiteColor = new THREE.Color('#E2E8F0');

    for (let i = 0; i < particleCount; i += 1) {
      // Deterministic golden-angle shell distribution for harmonious spacing
      const t = (i + 0.5) / particleCount;
      const phi = Math.acos(1 - 2 * t);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const radius = 2.05 + ((i * 73) % 100) / 72;

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.85;
      positions[i * 3 + 2] = radius * Math.cos(phi);

      const color = i % 5 === 0 ? goldColor : i % 3 === 0 ? cyanColor : whiteColor;
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    const particlesGeo = track(new THREE.BufferGeometry());
    particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particlesGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const particleTexture = createSoftParticleTexture();
    if (particleTexture) track(particleTexture);

    const particlesMat = track(
      new THREE.PointsMaterial({
        size: 0.085,
        map: particleTexture ?? undefined,
        vertexColors: true,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const particles = new THREE.Points(particlesGeo, particlesMat);
    scene.add(particles);

    // Interactive Mouse Parallax & Scroll Depth
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let scrollFactor = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - (rect.left + rect.width / 2)) / (window.innerWidth / 2));
      const ny = ((e.clientY - (rect.top + rect.height / 2)) / (window.innerHeight / 2));
      pointer.targetX = THREE.MathUtils.clamp(nx, -1, 1);
      pointer.targetY = THREE.MathUtils.clamp(ny, -1, 1);
    };

    const handleScroll = () => {
      scrollFactor = THREE.MathUtils.clamp(window.scrollY / 700, 0, 1);
    };

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 440;
      const h = container.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      pointer.x += (pointer.targetX - pointer.x) * 0.055;
      pointer.y += (pointer.targetY - pointer.y) * 0.055;

      // Magnetic core parallax + smooth scroll depth
      coreGroup.position.y = Math.sin(elapsed * 0.85) * 0.12 - scrollFactor * 0.35;
      coreGroup.rotation.y = elapsed * 0.18 + pointer.x * 0.55;
      coreGroup.rotation.x = pointer.y * 0.38 + scrollFactor * 0.35;

      obsidianCore.rotation.z = elapsed * 0.09;
      goldCage.rotation.z = elapsed * 0.09;
      lattice.rotation.y = -elapsed * 0.12;
      lattice.rotation.x = elapsed * 0.07;

      nucleus.rotation.y = -elapsed * 0.7;
      nucleus.rotation.x = elapsed * 0.5;
      const pulse = 1 + Math.sin(elapsed * 2.2) * 0.07;
      nucleus.scale.setScalar(pulse);
      nucleusMat.emissiveIntensity = 1.55 + Math.sin(elapsed * 2.2) * 0.45;

      goldRingPivot.rotation.z = elapsed * 0.38;
      cyanRingPivot.rotation.z = -elapsed * 0.28;
      outerRingPivot.rotation.z = elapsed * 0.12;

      particles.rotation.y = elapsed * 0.05 + pointer.x * 0.15;
      particles.rotation.x = pointer.y * 0.12;

      camera.position.z = 7.6 + scrollFactor * 0.9;
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      for (const item of disposables) {
        item.dispose();
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [useFallback]);

  if (useFallback) {
    return <NeuralCoreFallback />;
  }

  return (
    <div
      ref={containerRef}
      className="relative h-[340px] w-full max-w-[520px] select-none sm:h-[420px] lg:h-[500px]"
      aria-label="Interactive 3D Obsidian, Gold and Cyan Neural Core"
      role="img"
    >
      <div
        className="pointer-events-none absolute inset-6 -z-10 rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(56,189,248,0.16) 0%, rgba(212,175,55,0.11) 46%, transparent 72%)',
        }}
      />
    </div>
  );
}
