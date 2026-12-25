"use client";

/**
 * The hero's 3D scene: one product shape per category on a turning display, the front one larger.
 * The products carry no names on purpose: the shop sells other companies' brands. Everything is built
 * in code, so there are no models to download.
 */
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { PackForm } from "@/lib/types";
import { damp, gold, Pack, Studio, type SceneProps } from "./parts";

const R = 2.95;

function Display({ forms, turn, still, fine, light }: { forms: PackForm[]; turn: number; still: boolean; fine: boolean; light: boolean }) {
  const table = useRef<THREE.Group>(null);
  const items = useRef<(THREE.Group | null)[]>([]);
  const at = useRef(turn);
  const time = useRef(0);
  const { size, viewport, camera } = useThree();
  const wide = size.width >= 1024;
  useEffect(() => {
    camera.lookAt(0, wide ? 1.22 : 0.85, 0);
    camera.updateProjectionMatrix();
  }, [camera, wide, size]);

  const step = (Math.PI * 2) / forms.length;
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    time.current += dt;
    at.current = still ? turn : damp(at.current, turn, 3, dt);
    if (table.current) table.current.rotation.y = -at.current * step;
    items.current.forEach((g, i) => {
      if (!g) return;
      const front = Math.pow((Math.cos((i - at.current) * step) + 1) / 2, 6); // 1 at the front
      g.scale.setScalar(0.92 + front * 0.5);
      // Always faces the shopper, whatever the turntable is doing.
      g.rotation.y = at.current * step - 0.35 + (still ? 0 : Math.sin(time.current * 0.5 + i) * 0.2);
    });
  });

  const stone = <meshStandardMaterial color={light ? "#fbefda" : "#5a3a10"} roughness={0.62} />;
  const tier = (radius: number, top: number, height: number) => (
    <group>
      <mesh position={[0, top - height / 2, 0]} castShadow receiveShadow><cylinderGeometry args={[radius, radius, height, 160]} />{stone}</mesh>
      <mesh position={[0, top - 0.003, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[radius - 0.005, 0.014, 12, 220]} />{gold}</mesh>
    </group>
  );
  return (
    <group scale={Math.min(1, viewport.width / (wide ? 13.4 : 7.8))}>
      {tier(3.85, 0, 0.24)}
      {tier(1.75, 0.3, 0.3)}
      {/* The halo: two gold hoops rising out of the middle, with a soft disc of light between them. */}
      <group position={[0, 1.05, -0.35]}>
        <mesh castShadow><torusGeometry args={[1.42, 0.045, 24, 200]} />{gold}</mesh>
        <mesh position={[0, 0, -0.12]}><torusGeometry args={[1.22, 0.014, 16, 200]} />{gold}</mesh>
        <mesh position={[0, 0, -0.06]}>
          <circleGeometry args={[1.4, 128]} />
          <meshBasicMaterial color={light ? "#f3cf90" : "#c98a35"} transparent opacity={light ? 0.4 : 0.26} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      </group>
      <group ref={table}>
        {forms.map((form, i) => (
          <group key={i} ref={(g) => void (items.current[i] = g)} position={[Math.sin(i * step) * R, 0, Math.cos(i * step) * R]}>
            <group scale={form === "bar" ? 0.86 : 1}><Pack form={form} fine={fine} /></group>
          </group>
        ))}
      </group>
    </group>
  );
}

export default function DisplayScene({ forms, turn, ...props }: SceneProps & { forms: PackForm[]; turn: number }) {
  return <Studio {...props} camera={[0, 2.9, 13]}>{(env) => <Display forms={forms} turn={turn} {...env} />}</Studio>;
}
