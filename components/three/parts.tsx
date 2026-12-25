"use client";

/** Unbranded product models, and the studio they stand in (canvas, lights, reflections). */
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, RoundedBox } from "@react-three/drei";
import { Suspense, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useTheme } from "@/lib/use-theme";
import type { PackForm } from "@/lib/types";

const BLACK = "#171717";
const BROWN = "#402400";
const GOLD = "#d9a04a";
export const damp = THREE.MathUtils.damp;

/* ── Unbranded products ──────────────────────────────────────────────── */

/** A turned shape from [radius, height] points. */
function Turned({ points, children }: { points: [number, number][]; children: React.ReactNode }) {
  const geo = useMemo(() => new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), 64), [points]);
  return <mesh geometry={geo} castShadow>{children}</mesh>;
}
/** A quarter-round from (r0, y0) in to (r1, y1), so shoulders and domes read as smooth. */
const shoulder = (r0: number, y0: number, r1: number, y1: number): [number, number][] =>
  Array.from({ length: 17 }, (_, i) => {
    const a = (i / 16) * (Math.PI / 2);
    return [r1 + (r0 - r1) * Math.cos(a), y0 + (y1 - y0) * Math.sin(a)];
  });
const PUMP: [number, number][] = [[0, 0], [0.3, 0], [0.32, 0.01], [0.33, 0.03], ...shoulder(0.33, 1.0, 0.12, 1.21), [0.12, 1.28], [0, 1.28]];
const JAR: [number, number][] = [[0, 0], [0.4, 0], [0.44, 0.04], [0.44, 0.36], [0.41, 0.4], [0, 0.4]];
const LID: [number, number][] = [[0, 0], [0.45, 0], [0.45, 0.17], [0.43, 0.2], [0, 0.2]];
const STICK: [number, number][] = [[0, 0], [0.2, 0], [0.22, 0.03], [0.22, 0.6], [0, 0.6]];
const DOME: [number, number][] = [[0.22, 0], ...shoulder(0.22, 0.26, 0, 0.48)];

export const gold = <meshStandardMaterial color={GOLD} metalness={1} roughness={0.22} />;
const cream = <meshPhysicalMaterial color="#f6e9d6" roughness={0.32} clearcoat={0.6} clearcoatRoughness={0.25} />;

function PumpBottle() {
  return (
    <group>
      <Turned points={PUMP}>{cream}</Turned>
      <mesh position={[0, 1.34, 0]}><cylinderGeometry args={[0.13, 0.13, 0.13, 48]} />{gold}</mesh>
      <mesh position={[0, 1.5, 0]}><cylinderGeometry args={[0.035, 0.035, 0.22, 24]} />{gold}</mesh>
      <RoundedBox args={[0.42, 0.08, 0.15]} radius={0.035} position={[-0.12, 1.63, 0]}>{gold}</RoundedBox>
    </group>
  );
}
function Jar({ color }: { color: string }) {
  return (
    <group>
      <Turned points={JAR}><meshPhysicalMaterial color={color} roughness={0.25} clearcoat={0.8} clearcoatRoughness={0.15} /></Turned>
      <group position={[0, 0.41, 0]}><Turned points={LID}>{gold}</Turned></group>
    </group>
  );
}
function Perfume({ fine }: { fine: boolean }) {
  return (
    <group>
      <RoundedBox args={[0.62, 0.78, 0.34]} radius={0.07} smoothness={6} position={[0, 0.39, 0]} castShadow>
        {fine ? (
          <meshPhysicalMaterial color="#fff3df" roughness={0.04} transmission={1} thickness={0.35} ior={1.45} clearcoat={1} attenuationColor="#e0a14a" attenuationDistance={0.55} />
        ) : (
          <meshPhysicalMaterial color="#e8b469" roughness={0.08} clearcoat={1} transparent opacity={0.86} />
        )}
      </RoundedBox>
      <mesh position={[0, 0.82, 0]}><cylinderGeometry args={[0.1, 0.1, 0.09, 40]} />{gold}</mesh>
      <mesh position={[0, 1.0, 0]} castShadow><cylinderGeometry args={[0.15, 0.15, 0.28, 48]} /><meshPhysicalMaterial color={BLACK} roughness={0.2} clearcoat={1} /></mesh>
    </group>
  );
}
function Stick() {
  return (
    <group>
      <Turned points={STICK}><meshPhysicalMaterial color="#8a5a2a" roughness={0.3} clearcoat={0.6} /></Turned>
      <group position={[0, 0.61, 0]}><Turned points={DOME}>{cream}</Turned></group>
    </group>
  );
}

function SoapBar() {
  return (
    <group rotation={[0, 0.25, 0]}>
      <RoundedBox args={[1.0, 0.3, 0.64]} radius={0.13} smoothness={8} position={[0, 0.15, 0]} castShadow>
        <meshPhysicalMaterial color="#c98f45" roughness={0.38} clearcoat={0.5} clearcoatRoughness={0.3} />
      </RoundedBox>
      <RoundedBox args={[0.94, 0.28, 0.6]} radius={0.12} smoothness={8} position={[0.06, 0.44, -0.02]} rotation={[0, 0.35, 0]} castShadow>
        {cream}
      </RoundedBox>
    </group>
  );
}
const MIST: [number, number][] = [[0, 0], [0.2, 0], [0.23, 0.03], ...shoulder(0.23, 1.0, 0.11, 1.12), [0, 1.12]];
function Mist() {
  return (
    <group>
      <Turned points={MIST}><meshPhysicalMaterial color="#d9a75c" roughness={0.12} clearcoat={1} /></Turned>
      <mesh position={[0, 1.17, 0]}><cylinderGeometry args={[0.13, 0.13, 0.1, 48]} />{gold}</mesh>
      <mesh position={[0, 1.36, 0]} castShadow><cylinderGeometry args={[0.13, 0.13, 0.3, 48]} />{cream}</mesh>
    </group>
  );
}
const TUB: [number, number][] = [[0, 0], [0.4, 0], [0.43, 0.03], ...shoulder(0.43, 0.82, 0.34, 0.92), [0, 0.92]];
function Tub() {
  return (
    <group>
      <Turned points={TUB}><meshPhysicalMaterial color={BROWN} roughness={0.28} clearcoat={0.8} clearcoatRoughness={0.2} /></Turned>
      <mesh position={[0, 1.04, 0]} castShadow><cylinderGeometry args={[0.38, 0.38, 0.24, 64]} />{cream}</mesh>
    </group>
  );
}

/** The model for a category's pack shape. */
export function Pack({ form, fine }: { form: PackForm; fine: boolean }) {
  switch (form) {
    case "pump": return <PumpBottle />;
    case "jar": return <Jar color="#f6e9d6" />;
    case "bar": return <SoapBar />;
    case "tub": return <Tub />;
    case "flacon": return <group scale={1.15}><Perfume fine={fine} /></group>;
    case "stick": return <Stick />;
    default: return <Mist />;
  }
}

/* ── Studio ──────────────────────────────────────────────────────────── */

function Ready({ onReady }: { onReady: () => void }) {
  const frames = useRef(0);
  useFrame(() => {
    if (++frames.current === 3) onReady();
  });
  return null;
}

export interface SceneProps {
  /** Called once the first frames are drawn. */
  onReady: () => void;
  /** False while off screen: stops drawing. */
  active: boolean;
}

export function Studio({ onReady, active, camera, children }: SceneProps & { camera: [number, number, number]; children: (env: { still: boolean; fine: boolean; light: boolean }) => React.ReactNode }) {
  const light = useTheme() === "light";
  const [env] = useState(() => {
    const coarse = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;
    return { still: window.matchMedia("(prefers-reduced-motion: reduce)").matches, fine: !coarse };
  });
  return (
    <Canvas
      aria-hidden
      shadows="soft"
      dpr={env.fine ? [1, 1.75] : [1, 1.5]}
      camera={{ position: camera, fov: 27 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.12 }}
      frameloop={active ? "always" : "never"}
      style={{ pointerEvents: "none" }}
    >
      <Suspense fallback={null}>
        <ambientLight intensity={light ? 0.9 : 0.35} />
        <spotLight position={[3.5, 8, 6]} angle={0.5} penumbra={1} intensity={210} color="#fff0d8" castShadow shadow-mapSize={env.fine ? [2048, 2048] : [1024, 1024]} shadow-radius={7} shadow-bias={-0.0004} shadow-normalBias={0.03} />
        <spotLight position={[-6, 4, 3]} angle={0.6} penumbra={1} intensity={70} color="#f2b566" />
        <pointLight position={[2, 3.5, -4]} intensity={40} color="#f0b45f" />
        {/* Studio panels: what the satin, glass and gold reflect. */}
        <Environment resolution={256} frames={1}>
          <Lightformer form="rect" intensity={3.2} position={[-5, 3, 4]} rotation-y={Math.PI / 2.6} scale={[1.2, 8, 1]} color="#fff4e2" />
          <Lightformer form="rect" intensity={2.6} position={[5, 3, 4]} rotation-y={-Math.PI / 2.6} scale={[0.8, 8, 1]} color="#ffe6c2" />
          <Lightformer form="rect" intensity={2.4} position={[0, 7, 1]} rotation-x={Math.PI / 2} scale={[8, 3, 1]} color="#fff" />
          {/* In front, behind the viewer: broken into bars so the satin catches bands of light. */}
          {[-5.5, -1.6, 2.2, 6].map((x, i) => (
            <Lightformer key={x} form="rect" intensity={i % 2 ? 1.1 : 2.1} position={[x, 0.6, 9]} rotation-y={Math.PI} scale={[1.7, 9, 1]} color={i % 2 ? "#f6d296" : "#fff4e2"} />
          ))}
          <Lightformer form="rect" intensity={0.8} position={[0, -5, 4]} rotation-x={-Math.PI / 2} scale={[14, 6, 1]} color="#c9994c" />
          <Lightformer form="rect" intensity={0.9} position={[0, 1, -6]} scale={[12, 5, 1]} color="#b98a45" />
        </Environment>
        {children({ ...env, light })}
        <Ready onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}
