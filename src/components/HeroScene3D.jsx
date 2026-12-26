import { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

class CanvasErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function smoothstep(edge0, edge1, x) {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Generates an organic multi-lobed 3D sculptural starburst geometry inspired by the
 * visual reference silhouette, with continuous non-intersecting radial deformation
 * and a baked #D71920 -> #D71920 brand vertex-color gradient.
 */
function createOrganicSculptureGeometry(isMobile) {
  const detail = isMobile ? 4 : 5;
  const rawGeo = new THREE.IcosahedronGeometry(1, detail);
  // Strip per-face normals & UVs so mergeVertices unifies shared vertices for silky-smooth shading
  rawGeo.deleteAttribute('normal');
  rawGeo.deleteAttribute('uv');
  const geo = mergeVertices(rawGeo, 1e-4);
  rawGeo.dispose();

  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const uvs = new Float32Array(pos.count * 2);

  const colorCrimson = new THREE.Color('#D71920');
  const colorBridge = new THREE.Color('#D71920');
  const colorViolet = new THREE.Color('#D71920');
  const tempColor = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const ux = pos.getX(i);
    const uy = pos.getY(i);
    const uz = pos.getZ(i);

    const rXY = Math.hypot(ux, uy);
    const theta = Math.atan2(uy, ux);
    // Swept organic curvature on each lobe matching the sculptural swirl silhouette
    const swirlTheta = theta - 0.34 * rXY + 0.12 * uz;

    const rawArm =
      0.52 * Math.cos(8 * swirlTheta + 0.25 * Math.sin(3 * swirlTheta)) +
      0.15 * Math.sin(5 * swirlTheta - 0.7) +
      0.07 * Math.cos(2 * swirlTheta + 0.5);

    const armLobe = Math.tanh(rawArm * 1.25) * 0.5 + 0.5;
    const eqWeight = Math.pow(Math.max(0, 1 - uz * uz), 0.72);

    // Core body ~0.9, tapering smoothly outward to 1.72 at sculpted rounded lobe crests
    const xyScale = 0.9 + armLobe * 0.82 * eqWeight;
    // Cushioned volumetric thickness: plush core + contoured tapered arms
    const zScale = 0.62 - 0.22 * eqWeight * (1 - armLobe * 0.65);

    const x = ux * xyScale;
    const y = uy * xyScale;
    const z = Math.sign(uz) * Math.pow(Math.abs(uz), 0.9) * zScale + 0.03 * Math.sin(8 * swirlTheta) * eqWeight;

    pos.setXYZ(i, x, y, z);

    // Seamless tri-axis UV projection for fine tactile grain
    uvs[i * 2] = x * 0.28 + z * 0.12 + 0.5;
    uvs[i * 2 + 1] = y * 0.28 + z * 0.12 + 0.5;

    // Sweeping brand gradient from Electric Violet (#D71920) to Crimson (#D71920)
    const gradT = smoothstep(-1.38, 1.38, x * 0.76 - y * 0.58 + z * 0.26);
    if (gradT < 0.5) {
      tempColor.lerpColors(colorViolet, colorBridge, gradT * 2);
    } else {
      tempColor.lerpColors(colorBridge, colorCrimson, (gradT - 0.5) * 2);
    }

    // Subtle crevice shading for deeper sculptural relief
    const ao = 0.82 + 0.18 * (0.35 + 0.65 * armLobe);
    colors[i * 3] = tempColor.r * ao;
    colors[i * 3 + 1] = tempColor.g * ao;
    colors[i * 3 + 2] = tempColor.b * ao;
  }

  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a lightweight tiled micro-grain texture for satin tactile surface depth
 * without external asset requests.
 */
function createMicroGrainTexture() {
  const size = 128;
  const data = new Uint8Array(size * size * 4);
  let seed = 1337;
  for (let i = 0; i < size * size; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const v = 104 + (seed % 48);
    const idx = i * 4;
    data[idx] = v;
    data[idx + 1] = v;
    data[idx + 2] = v;
    data[idx + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.needsUpdate = true;
  return tex;
}

function hasWebGLSupport() {
  if (typeof document === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export function HeroSculptureFallback({ className = '' }) {
  return (
    <div
      className={`relative w-full h-full flex items-center justify-center select-none ${className}`}
      data-webgl-fallback="true"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 360 360"
        className="w-[82%] h-[82%] max-w-[380px] max-h-[380px] drop-shadow-[0_18px_38px_rgba(215, 25, 32,0.22)]"
      >
        <defs>
          <linearGradient id="de-sculpture-grad" x1="12%" y1="78%" x2="88%" y2="18%">
            <stop offset="0%" stopColor="#D71920" />
            <stop offset="52%" stopColor="#D71920" />
            <stop offset="100%" stopColor="#D71920" />
          </linearGradient>
        </defs>
        <path
          d="M180 28 C206 28 214 82 238 86 C262 90 292 48 310 66 C328 84 288 122 296 146 C304 170 342 180 338 206 C334 232 288 224 278 248 C268 272 298 310 276 326 C254 342 222 296 196 300 C170 304 162 344 136 336 C110 328 128 282 106 268 C84 254 44 276 32 252 C20 228 66 202 64 176 C62 150 22 132 34 106 C46 80 90 104 108 86 C126 68 112 28 138 24 C164 20 154 28 180 28 Z"
          fill="url(#de-sculpture-grad)"
        />
        <circle cx="52" cy="74" r="10" fill="#101010" stroke="#D71920" strokeWidth="1.5" />
        <circle cx="308" cy="288" r="14" fill="none" stroke="#D71920" strokeWidth="4" />
      </svg>
    </div>
  );
}

/**
 * Unified Animation Controller driving continuous idle motion, damped pointer/touch
 * response, and scroll progression without competing transform writers.
 */
function OrganicSculptureRig({ isMobile, reducedMotion, pointerRef, scrollProgressRef }) {
  const sculptureRef = useRef(null);
  const satARef = useRef(null);
  const satBRef = useRef(null);
  const satCRef = useRef(null);
  const rimLightRef = useRef(null);

  const smoothPtr = useRef({ x: 0, y: 0 });
  const smoothScroll = useRef(0);
  const entranceProgress = useRef(reducedMotion ? 1 : 0);

  const sculptureGeo = useMemo(() => createOrganicSculptureGeometry(isMobile), [isMobile]);
  const grainTex = useMemo(() => createMicroGrainTexture(), []);

  useEffect(() => {
    return () => {
      sculptureGeo.dispose();
      grainTex.dispose();
    };
  }, [sculptureGeo, grainTex]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const elapsed = state.clock.elapsedTime;
    const rawScroll = THREE.MathUtils.clamp(scrollProgressRef?.current ?? 0, 0, 1);

    if (reducedMotion) {
      if (sculptureRef.current) {
        sculptureRef.current.position.set(0, 0, 0);
        sculptureRef.current.rotation.set(0.18, -0.22, 0.08);
        sculptureRef.current.scale.setScalar(1);
      }
      state.camera.position.set(0, 0, isMobile ? 6.4 : 6.2);
      state.camera.lookAt(0, 0, 0);
      return;
    }

    entranceProgress.current = THREE.MathUtils.lerp(entranceProgress.current, 1, delta * 3.5);

    const targetPtrX = THREE.MathUtils.clamp(pointerRef?.current?.x ?? 0, -1, 1);
    const targetPtrY = THREE.MathUtils.clamp(pointerRef?.current?.y ?? 0, -1, 1);

    smoothPtr.current.x = THREE.MathUtils.lerp(smoothPtr.current.x, targetPtrX, delta * 4.5);
    smoothPtr.current.y = THREE.MathUtils.lerp(smoothPtr.current.y, targetPtrY, delta * 4.5);
    smoothScroll.current = THREE.MathUtils.lerp(smoothScroll.current, rawScroll, delta * 5.2);

    const px = smoothPtr.current.x;
    const py = smoothPtr.current.y;
    const sp = smoothScroll.current;

    // Camera subtle depth + vertical pan synced cleanly to scroll
    const baseCamZ = isMobile ? 6.4 : 6.2;
    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, px * 0.22, delta * 4);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, -py * 0.16 + sp * 0.42, delta * 4);
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, baseCamZ + sp * 0.7, delta * 4);
    state.camera.lookAt(0, sp * 0.12, 0);

    // Primary organic sculpture: Continuous slow spin + float + Pointer tilt + Scroll twist
    if (sculptureRef.current) {
      const floatY = Math.sin(elapsed * 0.72) * 0.08;
      const scaleEntrance = 0.88 + entranceProgress.current * 0.12;
      sculptureRef.current.scale.setScalar(scaleEntrance);
      sculptureRef.current.position.set(px * 0.12, floatY - sp * 0.2, -sp * 0.3);
      sculptureRef.current.rotation.set(
        0.18 + Math.sin(elapsed * 0.45) * 0.08 - py * 0.34 + sp * 0.42,
        -0.2 + Math.sin(elapsed * 0.32) * 0.16 + px * 0.44 + sp * 0.85,
        elapsed * 0.11 - px * 0.1 + sp * 0.38
      );
    }

    // Supporting satellite capsules & sculpted ring safely framed inside canvas bounds
    if (satARef.current) {
      satARef.current.position.set(
        -1.45 - px * 0.18 - sp * 0.2,
        1.15 + Math.cos(elapsed * 0.9) * 0.08 + py * 0.14 + sp * 0.25,
        -0.55
      );
      satARef.current.rotation.set(0.6 + elapsed * 0.22, 0.4, elapsed * 0.18 + sp * 0.6);
    }

    if (satBRef.current) {
      satBRef.current.position.set(
        -1.22 + px * 0.22 + sp * 0.18,
        -1.28 + Math.sin(elapsed * 0.85 + 1.4) * 0.07 - py * 0.16 - sp * 0.22,
        0.72
      );
      satBRef.current.rotation.set(-0.4 + elapsed * 0.26, 0.9 - elapsed * 0.18, 0.3 + sp * 0.5);
    }

    if (satCRef.current) {
      satCRef.current.position.set(
        1.42 + px * 0.16 + sp * 0.24,
        1.18 + Math.sin(elapsed * 0.68 + 2.2) * 0.08 + py * 0.12 + sp * 0.2,
        -0.75
      );
      satCRef.current.rotation.set(0.55 + py * 0.25, -0.35 + elapsed * 0.2, sp * 0.75);
    }

    // Pointer-responsive rim light accents metallic/satin edges dynamically
    if (rimLightRef.current) {
      rimLightRef.current.position.set(-4.2 + px * 2.4, -2.6 + py * 2.0, 3.6);
    }
  });

  return (
    <group>
      <pointLight ref={rimLightRef} position={[-4.2, -2.6, 3.6]} intensity={2.4} color="#D71920" />

      {/* Primary Custom Sculptural Starburst */}
      <mesh ref={sculptureRef} geometry={sculptureGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          vertexColors
          bumpMap={grainTex}
          bumpScale={0.004}
          roughnessMap={grainTex}
          roughness={0.46}
          metalness={0.1}
          clearcoat={0.22}
          clearcoatRoughness={0.38}
          sheen={0.45}
          sheenRoughness={0.45}
          sheenColor="#D71920"
        />
      </mesh>

      {/* Supporting Geometric Element 1: Brushed Obsidian Satin Capsule */}
      <mesh ref={satARef} position={[-1.45, 1.15, -0.55]}>
        <capsuleGeometry args={[0.1, 0.28, 12, 24]} />
        <meshPhysicalMaterial
          color="#101010"
          metalness={0.65}
          roughness={0.28}
          clearcoat={0.8}
          clearcoatRoughness={0.2}
        />
      </mesh>

      {/* Supporting Geometric Element 2: Brand Crimson Foreground Pill */}
      <mesh ref={satBRef} position={[-1.22, -1.28, 0.72]}>
        <capsuleGeometry args={[0.075, 0.2, 12, 24]} />
        <meshPhysicalMaterial
          color="#D71920"
          emissive="#D71920"
          emissiveIntensity={0.14}
          roughness={0.38}
          metalness={0.18}
          clearcoat={0.45}
        />
      </mesh>

      {/* Supporting Geometric Element 3: Sculpted Violet Orbital Ring */}
      <mesh ref={satCRef} position={[1.42, 1.18, -0.75]}>
        <torusGeometry args={[0.22, 0.048, 18, 48]} />
        <meshPhysicalMaterial
          color="#D71920"
          emissive="#D71920"
          emissiveIntensity={0.2}
          roughness={0.26}
          metalness={0.45}
          clearcoat={0.75}
        />
      </mesh>
    </group>
  );
}

export default function HeroScene3D({
  isMobile = false,
  isInView = true,
  pointerRef,
  scrollProgressRef,
}) {
  const reducedMotion = usePrefersReducedMotion();
  const [webglReady, setWebglReady] = useState(() => hasWebGLSupport());
  const [tabVisible, setTabVisible] = useState(() =>
    typeof document === 'undefined' ? true : document.visibilityState === 'visible'
  );

  useEffect(() => {
    const onVisibilityChange = () => {
      setTabVisible(document.visibilityState === 'visible');
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  if (!webglReady) {
    return <HeroSculptureFallback />;
  }

  const frameloopMode = reducedMotion || !isInView || !tabVisible ? 'demand' : 'always';

  return (
    <div
      className="w-full h-full relative select-none"
      aria-label="Interactive Digital Eyes Abstract 3D Sculpture"
    >
      {/* Subtle brand studio backlight halo behind the sculpture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[8%] rounded-full bg-[radial-gradient(circle,rgba(215, 25, 32,0.16)_0%,rgba(215, 25, 32,0.1)_44%,rgba(16, 16, 16,0)_74%)]"
      />

      <CanvasErrorBoundary fallback={<HeroSculptureFallback />}>
        <Canvas
          frameloop={frameloopMode}
          camera={{ position: [0, 0, isMobile ? 6.4 : 6.2], fov: 40 }}
          dpr={isMobile ? [1, 1.5] : [1, 2]}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          onCreated={({ gl }) => {
            const handleLost = (e) => {
              e.preventDefault();
              setWebglReady(false);
            };
            gl.domElement.addEventListener('webglcontextlost', handleLost, { once: true });
          }}
        >
          <ambientLight intensity={0.42} />
          <directionalLight position={[4.5, 5.5, 5.5]} intensity={2.15} color="#F5F5F0" />
          <directionalLight position={[4.5, -2.5, 2.5]} intensity={1.75} color="#D71920" />

          <Suspense fallback={null}>
            <OrganicSculptureRig
              isMobile={isMobile}
              reducedMotion={reducedMotion}
              pointerRef={pointerRef}
              scrollProgressRef={scrollProgressRef}
            />
            <Environment resolution={64}>
              <group rotation={[-Math.PI / 4, 0, 0.5]}>
                <Lightformer
                  form="rect"
                  intensity={2.2}
                  color="#F5F5F0"
                  scale={[9, 3.5, 1]}
                  position={[0, 5, -4]}
                />
                <Lightformer
                  form="circle"
                  intensity={1.7}
                  color="#D71920"
                  scale={3.5}
                  position={[-5, 2, 3]}
                />
                <Lightformer
                  form="rect"
                  intensity={1.5}
                  color="#D71920"
                  scale={[7, 2.5, 1]}
                  position={[5, -2, 3]}
                />
              </group>
            </Environment>
          </Suspense>
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
}
