"use client";

import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { createButterflies, createGround, createLilyField, createPetals, createSharedUniforms } from "../gl/memorialGL";
import { stageReady, tagAnchors, tagImpulses } from "../gl/tagBus";
import { FACE_H, paintTagFace, tagShape } from "../gl/tagTexture";
import type { Pointer } from "../hooks/usePointerParallax";
import { createRng } from "../lib/random";
import type { Fallen } from "../lib/records";

/*
 * The memorial's single WebGL canvas (React Three Fiber), fixed behind the page:
 * - the higanbana field, petals, ash and silver butterflies (shader-animated, see memorialGL)
 * - every dog tag as a real extruded steel plate on a bead chain, lit by an environment
 *   of light panels and by a lamp that follows the cursor.
 * Tags are laid over the DOM grid: each frame a tag reads its button's rect, so CSS keeps
 * owning layout, focus and clicks, and the 3D only draws.
 */

const TAG_DEPTH = 3.2; // distance from the camera of the plane the tags hang in
const CAM = new THREE.Vector3(0, 1.25, 6);
const LOOK = new THREE.Vector3(0, 3.9, -20);

const ndc = new THREE.Vector3();
const fwd = new THREE.Vector3();

/** Viewport pixel → world point at `depth` in front of the camera. */
function screenToWorld(camera: THREE.Camera, px: number, py: number, w: number, h: number, depth: number, out: THREE.Vector3) {
  ndc.set((px / w) * 2 - 1, -(py / h) * 2 + 1, 0.5).unproject(camera).sub(camera.position).normalize();
  camera.getWorldDirection(fwd);
  return out.copy(camera.position).addScaledVector(ndc, depth / ndc.dot(fwd));
}

/* ------------------------------------------------------------------ world */

function World({ lily, pointer, reduce }: { lily: number; pointer: Pointer; reduce: boolean }) {
  const { scene, camera, size } = useThree();
  const target = useRef(lily);
  target.current = lily;

  const parts = useMemo(() => {
    const small = size.width < 768;
    const uniforms = createSharedUniforms();
    uniforms.uLily.value = 0;
    const objects: (THREE.Mesh | THREE.Points)[] = [
      createGround(uniforms),
      createLilyField(small ? 900 : 1800, uniforms),
      createPetals(small ? 90 : 170, 0.35, new THREE.Vector3(16, 8, 10), new THREE.Vector3(0, 3, -2), uniforms),
      createButterflies(small ? 8 : 16, { center: new THREE.Vector3(0, 1.8, -3), spread: new THREE.Vector3(5, 1, 4) }, uniforms),
    ];
    return { uniforms, objects };
    // the field is built once; resizing only changes the camera
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    parts.objects.forEach((o) => scene.add(o));
    return () =>
      parts.objects.forEach((o) => {
        scene.remove(o);
        o.geometry.dispose();
        (o.material as THREE.Material).dispose();
      });
  }, [parts, scene]);

  useFrame((state, dt) => {
    const u = parts.uniforms;
    if (!reduce) u.uTime.value += Math.min(dt, 0.05);
    u.uLily.value += (target.current - u.uLily.value) * Math.min(1, dt * 2.2);
    u.uPixelRatio.value = state.viewport.dpr;
    const px = pointer.x.get();
    const py = pointer.y.get();
    u.uWind.value = px * 0.6;
    camera.position.set(CAM.x + px * 0.4, CAM.y - py * 0.15, CAM.z);
    camera.lookAt(LOOK.x + px * 0.8, LOOK.y, LOOK.z);
  });

  return null;
}

/* ------------------------------------------------------------------- tags */

type TagRig = {
  id: string;
  chain: number;
  group: THREE.Group;
  plate: THREE.Group;
  faceMat: THREE.MeshStandardMaterial;
  theta: number;
  omega: number;
  twist: number;
  twistV: number;
  gust: number;
  phase: number;
  yaw: number;
};

const MAX_BEADS = 4000;

function Tags({ records, pointer, reduce }: { records: Fallen[]; pointer: Pointer; reduce: boolean }) {
  const { gl, invalidate } = useThree();
  const [font, setFont] = useState<string | null>(null);
  const root = useMemo(() => new THREE.Group(), []);
  const rigs = useRef(new Map<string, TagRig>());
  const lamp = useRef<THREE.PointLight>(null);
  const scrollRef = useRef({ y: 0, wind: 0 });

  // Shared steel: one extruded plate geometry, edge material, ring and bead meshes.
  const shared = useMemo(() => {
    const plate = new THREE.ExtrudeGeometry(tagShape(), {
      depth: 0.03,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 3,
      curveSegments: 20,
    });
    // hang from the hole: origin at its centre
    plate.translate(-0.5, -(FACE_H - 0.17), -0.015);
    const edge = new THREE.MeshStandardMaterial({ color: "#aeb8c6", metalness: 1, roughness: 0.28 });
    const ring = new THREE.TorusGeometry(0.085, 0.011, 8, 24);
    const bead = new THREE.SphereGeometry(1, 10, 8);
    const beadMat = new THREE.MeshStandardMaterial({ color: "#c4ccd6", metalness: 1, roughness: 0.25 });
    const beads = new THREE.InstancedMesh(bead, beadMat, MAX_BEADS);
    beads.count = 0;
    beads.frustumCulled = false;
    return { plate, edge, ring, bead, beadMat, beads };
  }, []);

  useEffect(() => {
    root.add(shared.beads);
    return () => {
      root.remove(shared.beads);
      shared.plate.dispose();
      shared.edge.dispose();
      shared.ring.dispose();
      shared.bead.dispose();
      shared.beadMat.dispose();
      shared.beads.dispose();
    };
  }, [root, shared]);

  // The engraving uses the page's monospace face, once it has loaded.
  useEffect(() => {
    const family = getComputedStyle(gl.domElement).getPropertyValue("--m86-mono").trim() || "monospace";
    let live = true;
    document.fonts
      .load(`500 32px ${family}`)
      .catch(() => undefined)
      .then(() => live && setFont(family));
    return () => {
      live = false;
    };
  }, [gl]);

  // Build / drop rigs as records change. Faces are painted once per tag.
  useEffect(() => {
    if (!font) return;
    const map = rigs.current;
    const ids = new Set(records.map((r) => r.id));
    for (const [id, rig] of map) {
      if (ids.has(id)) continue;
      root.remove(rig.group);
      rig.faceMat.map?.dispose();
      rig.faceMat.bumpMap?.dispose();
      rig.faceMat.dispose();
      map.delete(id);
    }
    for (const r of records) {
      if (map.has(r.id)) continue;
      const rng = createRng(r.seed ^ 0x9e3779b9);
      rng.int(0, 2); // keep the same draws as the SVG layout (depth)
      const chain = Math.round(rng.range(30, 120));
      const face = paintTagFace(r.name, r.date, r.seed, font);
      const faceMat = new THREE.MeshStandardMaterial({
        map: face.map,
        bumpMap: face.bump,
        bumpScale: 2.2,
        metalness: 0.88,
        roughness: 0.4,
      });
      const plateMesh = new THREE.Mesh(shared.plate, [faceMat, shared.edge]);
      const ring = new THREE.Mesh(shared.ring, shared.edge);
      ring.rotation.y = Math.PI / 2;
      const plate = new THREE.Group();
      plate.add(plateMesh, ring);
      const group = new THREE.Group();
      group.add(plate);
      root.add(group);
      map.set(r.id, {
        id: r.id,
        chain,
        group,
        plate,
        faceMat,
        theta: 0,
        omega: 0,
        twist: 0,
        twistV: 0,
        gust: rng.range(0.6, 1.35),
        phase: rng.range(0, Math.PI * 2),
        yaw: rng.range(-0.25, 0.25),
      });
    }
    invalidate();
  }, [records, font, root, shared, invalidate]);

  useEffect(
    () => () => {
      for (const rig of rigs.current.values()) {
        rig.faceMat.map?.dispose();
        rig.faceMat.bumpMap?.dispose();
        rig.faceMat.dispose();
      }
      rigs.current.clear();
    },
    [],
  );

  // Under reduced motion the canvas renders on demand: redraw when the page moves.
  useEffect(() => {
    if (!reduce) return;
    const redraw = () => invalidate();
    window.addEventListener("scroll", redraw, { passive: true });
    window.addEventListener("resize", redraw);
    return () => {
      window.removeEventListener("scroll", redraw);
      window.removeEventListener("resize", redraw);
    };
  }, [reduce, invalidate]);

  const pivot = useMemo(() => new THREE.Vector3(), []);
  const local = useMemo(() => new THREE.Vector3(), []);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const s = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const camera = state.camera as THREE.PerspectiveCamera;
    const { width: w, height: h } = state.size;
    const perPx = (2 * TAG_DEPTH * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) / h;
    const t = state.clock.elapsedTime;

    // Scrolling is the wind.
    const sc = scrollRef.current;
    const y = window.scrollY;
    const v = dt > 0 ? (y - sc.y) / dt : 0;
    sc.y = y;
    sc.wind += (THREE.MathUtils.clamp(-v * 0.00025, -0.6, 0.6) - sc.wind) * Math.min(1, dt * 4);

    let bead = 0;
    for (const rig of rigs.current.values()) {
      const el = tagAnchors.get(rig.id);
      const r = el?.getBoundingClientRect();
      if (!r || r.width === 0 || r.bottom < -60 || r.top > h + 60) {
        rig.group.visible = false;
        continue;
      }
      rig.group.visible = true;

      const push = tagImpulses.get(rig.id);
      if (push) {
        rig.omega += push;
        tagImpulses.delete(rig.id);
      }
      if (!reduce) {
        // damped pendulum + idle breeze + scroll wind; a slow twist on the chain
        const torque = -14 * rig.theta - 0.9 * rig.omega + sc.wind * 6 * rig.gust + Math.sin(t * 0.8 + rig.phase) * 0.18;
        rig.omega += torque * dt;
        rig.theta += rig.omega * dt;
        rig.twistV += (-4 * rig.twist - 0.5 * rig.twistV + rig.omega * 0.8) * dt;
        rig.twist += rig.twistV * dt;
      }

      const unit = r.width / 120; // px per SVG unit, as in the DOM layout
      screenToWorld(camera, r.left + r.width / 2, r.top, w, h, TAG_DEPTH, pivot);
      rig.group.position.copy(pivot);
      rig.group.quaternion.copy(camera.quaternion);
      rig.group.rotateZ(rig.theta);
      const toWorld = unit * perPx;
      rig.plate.position.set(0, -(rig.chain + 53) * toWorld, 0);
      rig.plate.rotation.set(0, rig.yaw + rig.twist, 0);
      rig.plate.scale.setScalar(100 * toWorld);
      rig.group.updateMatrixWorld();

      // bead chain from the nail to the split ring
      const step = 5.4 * toWorld;
      const len = (rig.chain + 53 - 8) * toWorld;
      const radius = 2 * toWorld;
      for (let d = 0; d <= len && bead < MAX_BEADS; d += step) {
        rig.group.localToWorld(local.set(0, -d, 0));
        m.compose(local, q, s.setScalar(radius));
        shared.beads.setMatrixAt(bead++, m);
      }
    }
    shared.beads.count = bead;
    shared.beads.instanceMatrix.needsUpdate = true;

    // A lamp near the cursor: reflections slide over the steel as the pointer moves.
    const cx = pointer.clientX.get();
    if (lamp.current) {
      if (cx < 0) lamp.current.intensity = 0;
      else {
        screenToWorld(camera, cx, pointer.clientY.get(), w, h, TAG_DEPTH - 0.8, lamp.current.position);
        lamp.current.intensity = 2.5;
      }
    }
  });

  return (
    <>
      <primitive object={root} />
      <pointLight ref={lamp} color="#fff1f2" distance={3} decay={1.5} intensity={0} />
    </>
  );
}

/* ------------------------------------------------------------------ stage */

type Props = {
  records: Fallen[];
  /** 0 hides the lily field, 1 shows it fully. */
  lily: number;
  /** False freezes rendering (memorial mode covers the page). */
  active: boolean;
  pointer: Pointer;
  className?: string;
};

export default function Stage({ records, lily, active, pointer, className }: Props) {
  const reduce = !!useReducedMotion();
  const [dprMax, setDprMax] = useState(1.5);

  useEffect(() => () => stageReady.set(false), []);

  return (
    <Canvas
      className={className}
      style={{ pointerEvents: "none" }}
      dpr={[1, dprMax]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ fov: 40, near: 0.1, far: 120, position: CAM.toArray() }}
      frameloop={!active ? "never" : reduce ? "demand" : "always"}
      resize={{ scroll: false }}
      onCreated={() => stageReady.set(true)}
      aria-hidden="true"
    >
      <PerformanceMonitor onDecline={() => setDprMax(1)} onIncline={() => setDprMax(1.5)} />
      <ambientLight intensity={0.25} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.4} color="#f1f5f9" position={[0, 4, -2]} scale={[6, 2, 1]} />
        <Lightformer form="ring" intensity={3} color="#dc2626" position={[0, -3, 2]} scale={4} />
        <Lightformer form="rect" intensity={1.1} color="#9fb4d4" position={[-5, 1, 1]} rotation-y={Math.PI / 2} scale={[4, 3, 1]} />
        <Lightformer form="rect" intensity={1.6} color="#fca5a5" position={[5, 0.5, 1]} rotation-y={-Math.PI / 2} scale={[4, 2, 1]} />
      </Environment>
      <World lily={lily} pointer={pointer} reduce={reduce} />
      <Tags records={records} pointer={pointer} reduce={reduce} />
    </Canvas>
  );
}

