"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

/*
 * The argument, as a scene. A dense field of afferent traffic streams toward the
 * membrane: on the order of a million axons, ten megabits a second. Almost none
 * of it survives the crossing. What comes out the far side is a handful of
 * percepts — phosphenes, coarse shapes, contact without texture — and that gap
 * is four to six orders of magnitude wide.
 *
 * Blue is what arrives, amber is what any interface has actually managed to
 * write, red is the barrier itself.
 */

const BLUE = new THREE.Color("#5b7fa6");
const AMBER = new THREE.Color("#f0b429");
const RED = new THREE.Color("#d4604a");

const GATE_X = 1.1;
const N_IN = 1400;
const N_OUT = 7;

function hash(i: number) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** The incoming traffic: thin segments on their way to the membrane. */
function Afferents({ reduce }: { reduce: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const seeds = useMemo(
    () =>
      Array.from({ length: N_IN }, (_, i) => ({
        y: (hash(i) - 0.5) * 4.4,
        z: (hash(i + 7777) - 0.5) * 2.6,
        speed: 0.45 + hash(i + 31) * 0.95,
        offset: hash(i + 99),
        len: 0.12 + hash(i + 5) * 0.3,
      })),
    [],
  );

  useFrame(({ clock }) => {
    const m = mesh.current;
    if (!m) return;
    const time = reduce ? 0.35 : clock.elapsedTime;
    for (let i = 0; i < N_IN; i++) {
      const s = seeds[i];
      // Travel from far left to the membrane, then stop existing.
      const span = GATE_X + 5.2;
      const p = (s.offset + time * s.speed * 0.12) % 1;
      const x = -5.2 + p * span;
      dummy.position.set(x, s.y, s.z);
      dummy.scale.set(s.len, 0.012, 0.012);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
      // Dim as they approach: most of the traffic simply does not cross.
      const near = Math.max(0, 1 - Math.abs(GATE_X - x) / 1.6);
      const c = BLUE.clone().lerp(RED, near * 0.65).multiplyScalar(0.35 + (1 - near) * 0.65);
      m.setColorAt(i, c);
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, N_IN]} frustumCulled={false}>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial transparent opacity={0.5} />
    </instancedMesh>
  );
}

/** The membrane: everything the traffic has to cross to become a percept. */
function Membrane() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      const mat = ref.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.07 + 0.035 * Math.sin(clock.elapsedTime * 0.8);
    }
  });
  return (
    <group position={[GATE_X, 0, 0]}>
      <mesh ref={ref}>
        <planeGeometry args={[0.04, 5]} />
        <meshBasicMaterial color={RED} transparent opacity={0.1} side={THREE.DoubleSide} />
      </mesh>
      <lineSegments>
        <edgesGeometry args={[new THREE.PlaneGeometry(0.04, 5)]} />
        <lineBasicMaterial color={RED} transparent opacity={0.55} />
      </lineSegments>
    </group>
  );
}

/** The few percepts that make it through, drifting away on the far side. */
function Percepts({ reduce }: { reduce: boolean }) {
  const group = useRef<THREE.Group>(null);
  const seeds = useMemo(
    () => Array.from({ length: N_OUT }, (_, i) => ({ y: (i - (N_OUT - 1) / 2) * 0.52, speed: 0.22 + hash(i * 13) * 0.14, offset: hash(i * 29) })),
    [],
  );
  useFrame(({ clock }) => {
    const g = group.current;
    if (!g) return;
    const time = reduce ? 0.5 : clock.elapsedTime;
    g.children.forEach((child, i) => {
      const s = seeds[i];
      const p = (s.offset + time * s.speed * 0.2) % 1;
      child.position.set(GATE_X + 0.25 + p * 3.1, s.y, 0);
      const mat = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
      mat.opacity = 0.25 + 0.75 * Math.sin(Math.PI * p);
      const k = 0.055 + 0.03 * Math.sin(Math.PI * p);
      child.scale.setScalar(k / 0.055);
    });
  });
  return (
    <group ref={group}>
      {seeds.map((_, i) => (
        <mesh key={i}>
          <sphereGeometry args={[0.055, 14, 10]} />
          <meshBasicMaterial color={AMBER} transparent opacity={0.8} />
        </mesh>
      ))}
    </group>
  );
}

function Drift({ reduce }: { reduce: boolean }) {
  useFrame(({ clock, camera }) => {
    if (reduce) return;
    // A slow, shallow drift: enough to read as depth, not enough to distract.
    const t = clock.elapsedTime * 0.08;
    camera.position.x = Math.sin(t) * 0.5;
    camera.position.y = 0.35 + Math.sin(t * 0.7) * 0.22;
    camera.lookAt(0.4, 0, 0);
  });
  return null;
}

export default function HeroScene({ reduce = false }: { reduce?: boolean }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.35, 5.6], fov: 42 }}
      gl={{ antialias: true, alpha: true }}
      frameloop={reduce ? "demand" : "always"}
    >
      <Afferents reduce={reduce} />
      <Membrane />
      <Percepts reduce={reduce} />
      <Drift reduce={reduce} />
    </Canvas>
  );
}
