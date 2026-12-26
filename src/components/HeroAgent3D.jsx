import { Component, Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, RoundedBox, Sparkles, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import MobileEyeVisual from './MobileEyeVisual';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

const BLINK_CLOSE_DURATION = 0.085;
const BLINK_OPEN_DURATION = 0.125;
const EYE_MIN_SCALE_Y = 0.05;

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

function AgentEye({
  position,
  rotation,
  blinkRef,
  irisRef,
  upperLidRef,
  lowerLidRef,
}) {
  return (
    <group position={position} rotation={rotation}>
      {/* Recessed dark sclera / eye socket */}
      <mesh position={[0, 0, -0.004]}>
        <circleGeometry args={[0.145, 28]} />
        <meshStandardMaterial color="#101010" roughness={0.25} metalness={0.15} />
      </mesh>

      {/* Eye group scaled on Y during blink */}
      <group ref={blinkRef}>
        <group ref={irisRef}>
          {/* Glowing #D71920 iris */}
          <mesh position={[0, 0, 0.006]}>
            <circleGeometry args={[0.104, 28]} />
            <meshStandardMaterial
              color="#D71920"
              emissive="#D71920"
              emissiveIntensity={1.9}
              roughness={0.2}
            />
          </mesh>

          {/* Subtle luminous inner iris ring */}
          <mesh position={[0, 0, 0.009]}>
            <ringGeometry args={[0.058, 0.084, 28]} />
            <meshStandardMaterial
              color="#F5F5F0"
              emissive="#D71920"
              emissiveIntensity={1.25}
              roughness={0.15}
            />
          </mesh>

          {/* Crisp #101010 pupil */}
          <mesh position={[0, 0, 0.012]}>
            <circleGeometry args={[0.048, 24]} />
            <meshBasicMaterial color="#101010" />
          </mesh>

          {/* Corneal catchlights */}
          <mesh position={[0.026, 0.028, 0.015]}>
            <circleGeometry args={[0.015, 16]} />
            <meshBasicMaterial color="#F5F5F0" />
          </mesh>
          <mesh position={[-0.022, -0.02, 0.015]}>
            <circleGeometry args={[0.007, 12]} />
            <meshBasicMaterial color="#F5F5F0" />
          </mesh>
        </group>
      </group>

      {/* Upper & lower eyelids */}
      <mesh ref={upperLidRef} position={[0, 0.145, 0.018]}>
        <boxGeometry args={[0.3, 0.055, 0.02]} />
        <meshStandardMaterial color="#101010" metalness={0.45} roughness={0.22} />
      </mesh>
      <mesh ref={lowerLidRef} position={[0, -0.145, 0.018]}>
        <boxGeometry args={[0.3, 0.055, 0.02]} />
        <meshStandardMaterial color="#101010" metalness={0.45} roughness={0.22} />
      </mesh>
    </group>
  );
}

function InteractiveAgentHead({ isMobile, reducedMotion, blinkTriggerRef }) {
  const headGroupRef = useRef();
  const leftEyeBlinkRef = useRef();
  const rightEyeBlinkRef = useRef();
  const leftIrisRef = useRef();
  const rightIrisRef = useRef();
  const leftUpperLidRef = useRef();
  const rightUpperLidRef = useRef();
  const leftLowerLidRef = useRef();
  const rightLowerLidRef = useRef();

  const blinkStateRef = useRef({
    nextBlinkAt: 1.8,
    phase: 'idle',
    phaseElapsed: 0,
    doublePending: false,
    blinkCount: 0,
    lastManualTrigger: 0,
  });

  useFrame((state, rawDelta) => {
    if (reducedMotion) return;

    const delta = Math.min(rawDelta, 0.05);
    const elapsed = state.clock.elapsedTime;
    const rawPointerX = THREE.MathUtils.clamp(state.pointer.x, -1, 1);
    const rawPointerY = THREE.MathUtils.clamp(state.pointer.y, -1, 1);

    // Subtle idle look-around when pointer is neutral (ideal for mobile touchscreens)
    const hasPointer = Math.abs(rawPointerX) > 0.02 || Math.abs(rawPointerY) > 0.02;
    const targetX = hasPointer ? rawPointerX : Math.sin(elapsed * 0.65) * 0.24;
    const targetY = hasPointer ? rawPointerY : Math.cos(elapsed * 0.45) * 0.12;

    if (headGroupRef.current) {
      headGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        headGroupRef.current.rotation.y,
        targetX * 0.48,
        delta * 4.5
      );
      headGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        headGroupRef.current.rotation.x,
        -targetY * 0.3,
        delta * 4.5
      );
      headGroupRef.current.position.x = THREE.MathUtils.lerp(
        headGroupRef.current.position.x,
        targetX * 0.08,
        delta * 3
      );
      headGroupRef.current.position.y = THREE.MathUtils.lerp(
        headGroupRef.current.position.y,
        targetY * 0.05 - 0.06,
        delta * 3
      );
    }

    // Expressive eye iris tracking within sockets
    const targetEyeX = targetX * 0.036;
    const targetEyeY = targetY * 0.024;
    if (leftIrisRef.current && rightIrisRef.current) {
      leftIrisRef.current.position.x = THREE.MathUtils.lerp(
        leftIrisRef.current.position.x,
        targetEyeX,
        delta * 9
      );
      leftIrisRef.current.position.y = THREE.MathUtils.lerp(
        leftIrisRef.current.position.y,
        targetEyeY,
        delta * 9
      );
      rightIrisRef.current.position.x = leftIrisRef.current.position.x;
      rightIrisRef.current.position.y = leftIrisRef.current.position.y;
    }

    // Periodic + tap/click-triggered natural blinking
    const b = blinkStateRef.current;
    if (blinkTriggerRef.current !== b.lastManualTrigger) {
      b.lastManualTrigger = blinkTriggerRef.current;
      if (b.phase === 'idle') {
        b.phase = 'closing';
        b.phaseElapsed = 0;
        b.blinkCount += 1;
      }
    }

    let openness = 1;
    if (b.phase === 'idle') {
      if (elapsed >= b.nextBlinkAt) {
        b.phase = 'closing';
        b.phaseElapsed = 0;
        b.blinkCount += 1;
      }
    } else if (b.phase === 'closing') {
      b.phaseElapsed += delta;
      const t = Math.min(b.phaseElapsed / BLINK_CLOSE_DURATION, 1);
      const ease = t * t * (3 - 2 * t);
      openness = THREE.MathUtils.lerp(1, EYE_MIN_SCALE_Y, ease);
      if (t >= 1) {
        b.phase = 'opening';
        b.phaseElapsed = 0;
      }
    } else if (b.phase === 'opening') {
      b.phaseElapsed += delta;
      const t = Math.min(b.phaseElapsed / BLINK_OPEN_DURATION, 1);
      const ease = 1 - Math.pow(1 - t, 2);
      openness = THREE.MathUtils.lerp(EYE_MIN_SCALE_Y, 1, ease);
      if (t >= 1) {
        openness = 1;
        b.phase = 'idle';
        if (!b.doublePending && b.blinkCount % 3 === 0) {
          b.doublePending = true;
          b.nextBlinkAt = elapsed + 0.16;
        } else {
          b.doublePending = false;
          b.nextBlinkAt = elapsed + 3.1 + (b.blinkCount % 3) * 0.35;
        }
      }
    }

    if (leftEyeBlinkRef.current && rightEyeBlinkRef.current) {
      leftEyeBlinkRef.current.scale.y = openness;
      rightEyeBlinkRef.current.scale.y = openness;
    }

    const closeProgress = (1 - openness) / (1 - EYE_MIN_SCALE_Y);
    const upperY = THREE.MathUtils.lerp(0.145, 0.025, closeProgress);
    const lowerY = THREE.MathUtils.lerp(-0.145, -0.025, closeProgress);
    if (leftUpperLidRef.current && rightUpperLidRef.current) {
      leftUpperLidRef.current.position.y = upperY;
      rightUpperLidRef.current.position.y = upperY;
    }
    if (leftLowerLidRef.current && rightLowerLidRef.current) {
      leftLowerLidRef.current.position.y = lowerY;
      rightLowerLidRef.current.position.y = lowerY;
    }
  });

  const headScale = isMobile ? 1.24 : 1.32;

  const headContent = (
    <group ref={headGroupRef} position={[0, -0.06, 0]} scale={headScale}>
      {/* Smooth cranial dome */}
      <mesh position={[0, 0.24, -0.05]} scale={[0.94, 1.04, 1.04]}>
        <sphereGeometry args={[0.9, 40, 28]} />
        <meshStandardMaterial color="#101010" metalness={0.58} roughness={0.22} />
      </mesh>

      {/* Upper brow hood overhang */}
      <mesh position={[0, 0.32, 0.08]} rotation={[0.24, 0, 0]} scale={[0.92, 0.84, 1.0]}>
        <sphereGeometry args={[0.88, 36, 20, 0, Math.PI * 2, 0, Math.PI * 0.48]} />
        <meshStandardMaterial color="#D71920" metalness={0.56} roughness={0.22} />
      </mesh>

      {/* Crisp #F5F5F0 crown/temple seam trim */}
      <mesh position={[0, 0.34, 0.02]} rotation={[0.18, 0, 0]}>
        <torusGeometry args={[0.855, 0.016, 12, 48]} />
        <meshStandardMaterial color="#F5F5F0" metalness={0.82} roughness={0.16} />
      </mesh>

      {/* Sculpted lower jawline */}
      <mesh position={[0, -0.18, 0.1]} scale={[0.82, 0.78, 0.92]}>
        <sphereGeometry args={[0.74, 36, 22]} />
        <meshStandardMaterial color="#101010" metalness={0.52} roughness={0.26} />
      </mesh>

      {/* Contoured chin */}
      <mesh position={[0, -0.48, 0.33]} scale={[0.86, 0.72, 0.92]}>
        <sphereGeometry args={[0.42, 28, 18]} />
        <meshStandardMaterial color="#101010" metalness={0.55} roughness={0.24} />
      </mesh>

      {/* Subtle #D71920 chin rim accent */}
      <mesh position={[0, -0.58, 0.28]} rotation={[Math.PI / 2 - 0.25, 0, 0]}>
        <torusGeometry args={[0.24, 0.012, 10, 32, Math.PI]} />
        <meshStandardMaterial
          color="#D71920"
          emissive="#D71920"
          emissiveIntensity={1.4}
          roughness={0.2}
        />
      </mesh>

      {/* Cheekbone structural plates */}
      <RoundedBox
        args={[0.26, 0.42, 0.22]}
        radius={0.08}
        position={[-0.58, -0.06, 0.44]}
        rotation={[0.12, -0.58, -0.14]}
      >
        <meshStandardMaterial color="#D71920" metalness={0.6} roughness={0.24} />
      </RoundedBox>
      <RoundedBox
        args={[0.26, 0.42, 0.22]}
        radius={0.08}
        position={[0.58, -0.06, 0.44]}
        rotation={[0.12, 0.58, 0.14]}
      >
        <meshStandardMaterial color="#D71920" metalness={0.6} roughness={0.24} />
      </RoundedBox>

      {/* Recessed dark glossy visor faceplate (retains physical clearcoat for polish) */}
      <mesh position={[0, 0.12, 0.29]} scale={[0.78, 0.55, 0.72]}>
        <sphereGeometry args={[0.91, 40, 28]} />
        <meshPhysicalMaterial
          color="#101010"
          metalness={0.14}
          roughness={0.08}
          clearcoat={1}
          clearcoatRoughness={0.04}
          ior={1.55}
          reflectivity={0.95}
        />
      </mesh>

      {/* Subtle #F5F5F0 visor bezel frame */}
      <mesh position={[0, 0.12, 0.74]} scale={[1.05, 0.74, 0.45]}>
        <torusGeometry args={[0.56, 0.015, 12, 48]} />
        <meshStandardMaterial color="#F5F5F0" metalness={0.85} roughness={0.15} />
      </mesh>

      {/* Left & Right Ear / Sensor Pods with #D71920 status rings */}
      {[-1, 1].map((side) => (
        <group
          key={side}
          position={[side * 0.86, 0.14, -0.03]}
          rotation={[0, 0, (side * -Math.PI) / 2]}
        >
          <mesh>
            <cylinderGeometry args={[0.24, 0.27, 0.14, 28]} />
            <meshStandardMaterial color="#101010" metalness={0.65} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.065, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.215, 0.018, 10, 32]} />
            <meshStandardMaterial color="#F5F5F0" metalness={0.85} roughness={0.15} />
          </mesh>
          <mesh position={[0, 0.072, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.14, 0.015, 10, 32]} />
            <meshStandardMaterial
              color="#D71920"
              emissive="#D71920"
              emissiveIntensity={1.8}
            />
          </mesh>
          <mesh position={[0, 0.07, 0]}>
            <cylinderGeometry args={[0.09, 0.09, 0.02, 20]} />
            <meshStandardMaterial color="#101010" roughness={0.3} metalness={0.4} />
          </mesh>
        </group>
      ))}

      {/* Expressive Tracking & Blinking 3D Eyes */}
      <AgentEye
        position={[-0.24, 0.14, 0.915]}
        rotation={[0, -0.18, 0]}
        blinkRef={leftEyeBlinkRef}
        irisRef={leftIrisRef}
        upperLidRef={leftUpperLidRef}
        lowerLidRef={leftLowerLidRef}
      />
      <AgentEye
        position={[0.24, 0.14, 0.915]}
        rotation={[0, 0.18, 0]}
        blinkRef={rightEyeBlinkRef}
        irisRef={rightIrisRef}
        upperLidRef={rightUpperLidRef}
        lowerLidRef={rightLowerLidRef}
      />
    </group>
  );

  if (reducedMotion) {
    return headContent;
  }

  return (
    <Float speed={1.6} rotationIntensity={0.12} floatIntensity={0.28}>
      {headContent}
    </Float>
  );
}

export default function HeroAgent3D({ isMobile = false }) {
  const containerRef = useRef(null);
  const blinkTriggerRef = useRef(0);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onVisibility = () => {
      setTabVisible(document.visibilityState === 'visible');
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const shouldAnimate = inView && tabVisible && !reducedMotion;

  return (
    <div
      ref={containerRef}
      onPointerDown={() => {
        blinkTriggerRef.current += 1;
      }}
      className="w-full h-[250px] sm:h-[340px] lg:h-[520px] relative cursor-pointer select-none"
      aria-label="Interactive 3D Digital Eyes AI Head"
    >
      {/* Subtle radial glow behind 3D head */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(215, 25, 32,0.24)_0%,rgba(215, 25, 32,0.12)_40%,rgba(16, 16, 16,0)_72%)] pointer-events-none" />

      <CanvasErrorBoundary fallback={<MobileEyeVisual className="h-full" />}>
        <Canvas
          frameloop={shouldAnimate ? 'always' : 'demand'}
          camera={{ position: [0, 0.04, 3.65], fov: 38 }}
          dpr={isMobile ? [1, 1.2] : [1, 1.5]}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        >
          <ambientLight intensity={0.5} color="#F5F5F0" />
          <directionalLight position={[3, 4, 5]} intensity={1.85} color="#F5F5F0" />
          <pointLight position={[-4, 2, 4]} intensity={2.2} color="#D71920" />
          <pointLight position={[0, -2.6, 2.2]} intensity={1.5} color="#D71920" />
          <pointLight position={[4, -2, 3]} intensity={1.4} color="#F5F5F0" />

          <Suspense fallback={null}>
            <InteractiveAgentHead
              isMobile={isMobile}
              reducedMotion={reducedMotion}
              blinkTriggerRef={blinkTriggerRef}
            />
            {!reducedMotion && (
              <Sparkles
                count={isMobile ? 12 : 28}
                scale={4.2}
                size={1.6}
                speed={0.28}
                color="#B8B8B8"
                opacity={0.42}
              />
            )}
            <Environment resolution={64} frames={1}>
              <group rotation={[-Math.PI / 3, 0, 1]}>
                <Lightformer
                  form="circle"
                  intensity={2.6}
                  position={[0, 5, -9]}
                  scale={2.2}
                  color="#F5F5F0"
                />
                <Lightformer
                  form="ring"
                  intensity={2.2}
                  position={[-5, 2, -1]}
                  scale={3}
                  color="#D71920"
                />
                <Lightformer
                  form="rect"
                  intensity={2.0}
                  position={[10, 1, 0]}
                  scale={[10, 1, 1]}
                  color="#F5F5F0"
                />
                <Lightformer
                  form="rect"
                  intensity={1.3}
                  position={[0, -5, 0]}
                  rotation-x={Math.PI / 2}
                  scale={[10, 10, 1]}
                  color="#D71920"
                />
              </group>
            </Environment>
          </Suspense>
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
}
