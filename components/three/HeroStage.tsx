"use client";

/**
 * Cinematic hero stage.
 * A single sculptural glass flacon (real refraction via MeshTransmissionMaterial)
 * floats in a warm, dark void. A monumental "SKIN" wordmark sits behind it and is
 * bent by the glass. Gold orbits, water droplets and drifting light dust surround it.
 * Everything is procedural — no models or HDRs to download.
 *
 * Choreography is driven by two refs owned by the DOM hero:
 *   progress  0 → 1 across the pinned scroll (three chapters)
 *   pointer   handled internally for parallax and a cursor-following key light
 */
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Environment,
  Float,
  Lightformer,
  MeshTransmissionMaterial,
  PresentationControls,
  RoundedBox,
  Sparkles,
} from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useTheme } from "@/lib/use-theme";

const GOLD = "#d4b07a";
const SAND = "#d8c3a0";
const damp = THREE.MathUtils.damp;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
/** Map progress p into a 0..1 segment between a and b */
const seg = (p: number, a: number, b: number) => ease((p - a) / (b - a));

function displayFamily() {
  const v = getComputedStyle(document.documentElement).getPropertyValue("--font-cormorant").trim();
  return v || "'Cormorant Garamond', Georgia, serif";
}

/* ───────────────────────────── textures ───────────────────────────── */

function useCanvasTexture(draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, w: number, h: number, deps: unknown[]) {
  const [tex] = useState(() => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  });
  useEffect(() => {
    const family = displayFamily();
    const paint = () => {
      const c = tex.image as HTMLCanvasElement;
      const g = c.getContext("2d")!;
      g.clearRect(0, 0, w, h);
      draw(g, w, h);
      tex.needsUpdate = true;
    };
    paint();
    // repaint once the display face has loaded so canvas text uses it
    document.fonts?.load(`300 120px ${family}`).then(paint).catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return tex;
}

/* ───────────────────────────── objects ───────────────────────────── */

function Wordmark({ progress }: { progress: React.MutableRefObject<number> }) {
  const light = useTheme() === "light";
  const tex = useCanvasTexture(
    (g, w, h) => {
      const f = displayFamily();
      g.fillStyle = light ? "#8f6a40" : SAND;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.font = `300 ${h * 0.82}px ${f}`;
      g.fillText("SKIN", w / 2, h * 0.47);
    },
    2048,
    820,
    [light]
  );
  const ref = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  const t0 = useRef<number | null>(null);
  useFrame((s, dt) => {
    if (!ref.current || !mat.current) return;
    t0.current ??= s.clock.elapsedTime;
    const intro = ease((s.clock.elapsedTime - t0.current - 0.2) / 2.2);
    const p = progress.current;
    ref.current.position.x = damp(ref.current.position.x, -p * 3.2, 3, dt);
    ref.current.position.y = damp(ref.current.position.y, 0.25 + (1 - intro) * -0.6, 3, dt);
    const scale = 1 + seg(p, 0.55, 1) * 0.35;
    ref.current.scale.setScalar(damp(ref.current.scale.x, scale, 3, dt));
    mat.current.opacity = intro * (0.2 + seg(p, 0.05, 0.45) * 0.08 - seg(p, 0.6, 1) * 0.12);
  });
  return (
    <mesh ref={ref} position={[0, 0.25, -3.2]}>
      <planeGeometry args={[15, 6]} />
      <meshBasicMaterial ref={mat} map={tex} transparent opacity={0} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

function Glow() {
  // Dark: an additive warm glow. Light: a soft amber halo painted normally (additive vanishes on cream).
  const light = useTheme() === "light";
  const tex = useCanvasTexture(
    (g, w, h) => {
      const grd = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      grd.addColorStop(0, light ? "rgba(226,178,112,0.35)" : "rgba(232,190,130,0.55)");
      grd.addColorStop(0.35, light ? "rgba(226,178,112,0.12)" : "rgba(160,100,50,0.18)");
      grd.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = grd;
      g.fillRect(0, 0, w, h);
    },
    512,
    512,
    [light]
  );
  return (
    <mesh position={[0, 0, -2]}>
      <planeGeometry args={[9, 9]} />
      <meshBasicMaterial key={light ? "l" : "d"} map={tex} transparent depthWrite={false} blending={light ? THREE.NormalBlending : THREE.AdditiveBlending} toneMapped={false} />
    </mesh>
  );
}

function Flacon({ quality }: { quality: "high" | "low" }) {
  const light = useTheme() === "light";
  const label = useCanvasTexture(
    (g, w, h) => {
      const f = displayFamily();
      g.fillStyle = "#fff";
      g.textAlign = "center";
      g.font = `300 ${h * 0.42}px ${f}`;
      g.fillText("AMA", w / 2, h * 0.5);
      g.fillRect(w * 0.36, h * 0.62, w * 0.28, 2);
      g.font = `500 ${h * 0.075}px ${f}`;
      g.fillText("E A U   D E   P A R F U M", w / 2, h * 0.78);
      g.font = `italic 400 ${h * 0.07}px ${f}`;
      g.fillText("Skin by Ama · 50 ml", w / 2, h * 0.92);
    },
    1024,
    640,
    []
  );
  const hi = quality === "high";
  return (
    <group>
      {/* glass body */}
      <RoundedBox args={[1.72, 2.15, 0.98]} radius={0.24} smoothness={8} castShadow>
        <MeshTransmissionMaterial
          backside
          backsideThickness={0.6}
          samples={hi ? 8 : 4}
          resolution={hi ? 768 : 384}
          thickness={1.1}
          roughness={0.03}
          ior={1.48}
          chromaticAberration={0.06}
          anisotropy={0.25}
          distortion={0.12}
          distortionScale={0.35}
          temporalDistortion={0.04}
          clearcoat={1}
          attenuationDistance={2.4}
          attenuationColor="#f3d6a8"
          color="#fffaf2"
          background={new THREE.Color(light ? "#efe2cf" : "#1d1109")}
        />
      </RoundedBox>
      {/* amber juice */}
      <RoundedBox args={[1.42, 1.42, 0.7]} radius={0.14} smoothness={6} position={[0, -0.3, 0]}>
        <meshPhysicalMaterial color="#e0ad62" roughness={0.08} transmission={0.75} thickness={1} ior={1.36} clearcoat={1} attenuationColor="#c27a2c" attenuationDistance={1.2} emissive="#4a2408" emissiveIntensity={0.15} />
      </RoundedBox>
      {/* engraved gold label */}
      <mesh position={[0, -0.16, 0.352]}>
        <planeGeometry args={[1.08, 0.675]} />
        <meshStandardMaterial map={label} transparent color={GOLD} metalness={0.9} roughness={0.25} />
      </mesh>
      {/* neck + collar */}
      <mesh position={[0, 1.16, 0]}>
        <cylinderGeometry args={[0.17, 0.19, 0.2, 48]} />
        <meshStandardMaterial color={GOLD} metalness={1} roughness={0.18} />
      </mesh>
      <mesh position={[0, 1.27, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.26, 0.035, 16, 64]} />
        <meshStandardMaterial color={GOLD} metalness={1} roughness={0.15} />
      </mesh>
      {/* faceted lacquer cap */}
      <mesh position={[0, 1.78, 0]} rotation={[0, Math.PI / 6, 0]}>
        <cylinderGeometry args={[0.5, 0.5, 0.92, 6]} />
        <meshPhysicalMaterial color="#2a170a" roughness={0.18} clearcoat={1} clearcoatRoughness={0.05} metalness={0.2} />
      </mesh>
      <mesh position={[0, 2.25, 0]} rotation={[0, Math.PI / 6, 0]}>
        <cylinderGeometry args={[0.5, 0.5, 0.02, 6]} />
        <meshStandardMaterial color={GOLD} metalness={1} roughness={0.2} />
      </mesh>
    </group>
  );
}

function Orbits({ progress }: { progress: React.MutableRefObject<number> }) {
  const a = useRef<THREE.Group>(null);
  const b = useRef<THREE.Group>(null);
  useFrame((s, dt) => {
    const p = progress.current;
    if (a.current) {
      a.current.rotation.z += dt * 0.12;
      const sc = 1 + seg(p, 0.6, 1) * 0.5;
      a.current.scale.setScalar(damp(a.current.scale.x, sc, 3, dt));
    }
    if (b.current) {
      b.current.rotation.z -= dt * 0.08;
      const sc = 1 + seg(p, 0.6, 1) * 0.8;
      b.current.scale.setScalar(damp(b.current.scale.x, sc, 3, dt));
    }
  });
  const gold = <meshStandardMaterial color={GOLD} metalness={1} roughness={0.2} />;
  return (
    <>
      <group rotation={[1.25, 0.2, 0]}>
        <group ref={a}>
          <mesh>
            <torusGeometry args={[2.55, 0.007, 12, 256]} />
            {gold}
          </mesh>
          <mesh position={[2.55, 0, 0]}>
            <sphereGeometry args={[0.07, 32, 32]} />
            {gold}
          </mesh>
        </group>
      </group>
      <group rotation={[1.45, -0.35, 0.3]}>
        <group ref={b}>
          <mesh>
            <torusGeometry args={[3.15, 0.004, 12, 256]} />
            <meshStandardMaterial color={SAND} metalness={0.8} roughness={0.3} transparent opacity={0.6} />
          </mesh>
          <mesh position={[0, 3.15, 0]}>
            <sphereGeometry args={[0.045, 24, 24]} />
            {gold}
          </mesh>
        </group>
      </group>
    </>
  );
}

const DROPS: [number, number, number, number][] = [
  [-1.5, 1.2, 0.8, 0.1],
  [1.5, -1.0, 1.1, 0.14],
  [1.3, 1.5, -0.4, 0.06],
  [-1.4, -1.3, 0.5, 0.08],
  [2.0, 0.4, -0.6, 0.05],
];

function Droplets({ reduced }: { reduced: boolean }) {
  return (
    <>
      {DROPS.map(([x, y, z, r], i) => (
        <Float key={i} speed={reduced ? 0 : 1 + (i % 3) * 0.4} floatIntensity={reduced ? 0 : 1.2} rotationIntensity={0}>
          <mesh position={[x, y, z]}>
            <sphereGeometry args={[r, 48, 48]} />
            <meshPhysicalMaterial color={i % 2 ? GOLD : "#efe3cf"} metalness={i % 2 ? 1 : 0.1} roughness={i % 2 ? 0.18 : 0.05} clearcoat={1} sheen={1} sheenColor="#fff3dd" />
          </mesh>
        </Float>
      ))}
    </>
  );
}

/* ───────────────────────────── rig ───────────────────────────── */

function Rig({ progress, reduced, interactive, quality }: { progress: React.MutableRefObject<number>; reduced: boolean; interactive: boolean; quality: "high" | "low" }) {
  const bottle = useRef<THREE.Group>(null);
  const world = useRef<THREE.Group>(null);
  const key = useRef<THREE.SpotLight>(null);
  const light = useTheme() === "light";
  const { size, pointer, camera } = useThree();
  const mobile = size.width < 768;
  const t0 = useRef<number | null>(null);

  useFrame((s, dt) => {
    t0.current ??= s.clock.elapsedTime;
    const t = s.clock.elapsedTime - t0.current;
    const intro = reduced ? 1 : ease((t - 0.1) / 2.6);
    const p = reduced ? 0 : progress.current;
    const c1 = seg(p, 0.05, 0.45); // chapter 1 → 2
    const c2 = seg(p, 0.55, 0.95); // chapter 2 → 3

    if (bottle.current) {
      // Desktop: right → left → centre. Mobile: always centred, upper half.
      const x = mobile ? 0 : 1.9 - c1 * 3.3 + c2 * 1.4;
      const y = mobile ? 1.35 - c2 * 0.1 : -0.3 + c2 * 0.45;
      bottle.current.position.x = damp(bottle.current.position.x, x, 3.2, dt);
      bottle.current.position.y = damp(bottle.current.position.y, y + (1 - intro) * -3.2 + Math.sin(t * 0.8) * 0.06 * (reduced ? 0 : 1), 3.2, dt);
      const ry = (1 - intro) * -2.4 + c1 * Math.PI * 2 + c2 * Math.PI * 2 + (reduced ? 0 : Math.sin(t * 0.35) * 0.12) - 0.35;
      bottle.current.rotation.y = damp(bottle.current.rotation.y, ry, 3, dt);
      bottle.current.rotation.z = damp(bottle.current.rotation.z, (1 - intro) * 0.5 + (mobile ? 0 : 0.06 - c1 * 0.12 + c2 * 0.06), 3, dt);
      const sc = (mobile ? 0.48 : 0.74) * (0.85 + intro * 0.15) * (1 + c1 * 0.02 - c2 * 0.22);
      bottle.current.scale.setScalar(damp(bottle.current.scale.x, sc, 3, dt));
    }

    if (world.current && !reduced) {
      world.current.rotation.y = damp(world.current.rotation.y, pointer.x * 0.08, 2.5, dt);
      world.current.rotation.x = damp(world.current.rotation.x, -pointer.y * 0.05, 2.5, dt);
    }

    // camera dolly: push in for the signature chapter, pull back for the collection
    const cz = mobile ? 11.6 + c2 * 1.2 + (1 - intro) * 2 : 9 - c1 * 0.6 + c2 * 1.6 + (1 - intro) * 2;
    camera.position.z = damp(camera.position.z, cz, 2.5, dt);
    camera.lookAt(0, mobile ? 0.3 : 0, 0);

    // key light follows the cursor so the glass highlights slide as you move
    if (key.current) {
      key.current.position.x = damp(key.current.position.x, 3 + pointer.x * 4, 3, dt);
      key.current.position.y = damp(key.current.position.y, 4 + pointer.y * 3, 3, dt);
      key.current.intensity = 60 * intro;
    }
  });

  return (
    <>
      <spotLight ref={key} position={[3, 4, 6]} angle={0.45} penumbra={1} intensity={0} color="#ffe6c4" distance={30} decay={1.6} />
      <pointLight position={[-4, -1, 2]} intensity={8} color="#c98b4a" distance={14} />
      <pointLight position={[0, 3, -3]} intensity={10} color="#f3dcc0" distance={12} />

      <group ref={world}>
        <Glow />
        <Wordmark progress={progress} />
        <Sparkles count={mobile ? 40 : 90} scale={[12, 7, 6]} size={2.2} speed={reduced ? 0 : 0.25} opacity={0.55} color={light ? "#b98a52" : "#e9cf9f"} noise={0.6} />
        <group ref={bottle} position={[mobile ? 0 : 1.9, -3, 0]} scale={0.5}>
          <Orbits progress={progress} />
          <Droplets reduced={reduced} />
          <PresentationControls enabled={interactive} global={false} cursor snap speed={1.4} polar={[-0.25, 0.25]} azimuth={[-0.9, 0.9]} damping={0.25}>
            <Flacon quality={quality} />
          </PresentationControls>
        </group>
      </group>
    </>
  );
}

export default function HeroStage({ progress, onReady }: { progress: React.MutableRefObject<number>; onReady?: () => void }) {
  const env = useMemo(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const small = window.innerWidth < 768;
    return { reduced, interactive: !coarse, quality: (small || coarse ? "low" : "high") as "high" | "low" };
  }, []);

  return (
    <Canvas
      dpr={env.quality === "high" ? [1, 1.75] : [1, 1.5]}
      camera={{ position: [0, 0, 11], fov: 30 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.1 }}
      onCreated={() => onReady?.()}
      style={{ touchAction: "pan-y" }}
      frameloop={env.reduced ? "demand" : "always"}
      aria-hidden
    >
      <Suspense fallback={null}>
        {/* studio strips — these are what the glass reflects */}
        <Environment resolution={256} frames={1}>
          <Lightformer form="rect" intensity={3} position={[-5, 2, 3]} rotation-y={Math.PI / 2.5} scale={[0.6, 10, 1]} color="#fff3e2" />
          <Lightformer form="rect" intensity={2.5} position={[5, 1, 3]} rotation-y={-Math.PI / 2.5} scale={[0.4, 10, 1]} color="#ffe2bd" />
          <Lightformer form="rect" intensity={1.6} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[8, 2, 1]} color="#fff" />
          <Lightformer form="ring" intensity={4} position={[2, 2, 8]} scale={1.6} color="#ffe9cc" />
          <Lightformer form="rect" intensity={0.6} position={[0, -4, -4]} scale={[12, 2, 1]} color="#b07a45" />
        </Environment>
        <Rig progress={progress} reduced={env.reduced} interactive={env.interactive} quality={env.quality} />
      </Suspense>
    </Canvas>
  );
}
