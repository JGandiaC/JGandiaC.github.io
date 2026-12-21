"use client";

import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useReducedMotion } from "motion/react";
import { type RefObject, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import {
  createBurst,
  createButterflies,
  createGround,
  createLilyField,
  createLilyInstances,
  createPetals,
  createSharedUniforms,
} from "../gl/memorialGL";
import { fallingFlowers, offerings, overlay, stageFocus, stageReady, tagAnchors, tagImpulses } from "../gl/tagBus";
import { FACE_H, paintTagFace, tagShape } from "../gl/tagTexture";
import type { Pointer } from "../hooks/usePointerParallax";
import { createRng } from "../lib/random";
import type { Fallen } from "../lib/records";

/*
 * The memorial's single WebGL canvas (React Three Fiber), fixed behind the page.
 *
 * Hero: the camera looks across an endless higanbana field.
 * Tag field: the camera comes down to an iron wire strung between posts over the lilies,
 * where every tag hangs on its bead chain, and travels along it as the page scrolls.
 * Flowers laid for a tag fall as 3D lilies, burst into petals and stay planted at its foot.
 */

const SP = 0.95; // distance between tags on the wire
const WIRE_Z = -3;
const WIRE_Y = 2.3;
const SAG = 0.12;
const PER_POST = 6;
const TAG_SCALE = 0.3; // face width in world units
const MAX_BEADS = 3000;
const MAX_LAID = 7; // planted lilies shown per tag

const HERO_POS = new THREE.Vector3(0, 1.25, 6);
const HERO_LOOK = new THREE.Vector3(0, 3.9, -20);

const ease = (t: number) => t * t * (3 - 2 * t);

/** Height of the sagging wire at x (parabola between posts). */
function wireY(x: number, posts: number[]) {
  for (let i = 0; i < posts.length - 1; i++) {
    const a = posts[i];
    const b = posts[i + 1];
    if (x >= a && x <= b) {
      const k = ((x - a) / (b - a)) * 2 - 1;
      return WIRE_Y - SAG * (1 - k * k);
    }
  }
  return WIRE_Y;
}

type Props = {
  records: Fallen[];
  flowers: Record<string, number>;
  /** 0 hides the lily field, 1 shows it fully. */
  lily: number;
  /** 0 above the tag field, 1 inside it (camera on the wire, tags clickable), 2 past it (camera stays). */
  field: number;
  /** The pinned tag field section; scrolling through it walks the camera along the wire. */
  fieldRef: RefObject<HTMLElement | null>;
  /** False freezes rendering (memorial mode covers the page). */
  active: boolean;
  pointer: Pointer;
  className?: string;
};

type Rig = {
  id: string;
  index: number;
  x: number;
  chain: number;
  group: THREE.Group;
  plate: THREE.Group;
  faceMat: THREE.MeshStandardMaterial;
  theta: number; // swing along the wire
  omega: number;
  alpha: number; // swing across the wire (wind)
  alphaV: number;
  twist: number;
  twistV: number;
  gust: number;
  phase: number;
};

type Fall = { id: string; t: number; x: number; z: number };

function Scene({ records, flowers, lily, field, fieldRef, pointer, reduce }: Omit<Props, "active" | "className"> & { reduce: boolean }) {
  const { scene, camera, gl, size, invalidate } = useThree();
  const [font, setFont] = useState<string | null>(null);
  const live = useRef({ lily, field, flowers });
  live.current = { lily, field, flowers };

  const n = Math.max(records.length, 1);
  const length = (n - 1) * SP;
  const posts = useMemo(() => {
    const out: number[] = [];
    for (let x = -SP * 0.5; x < length + SP * 0.5; x += SP * PER_POST) out.push(x);
    out.push(Math.max(out[out.length - 1] + SP, length + SP * 0.5));
    return out;
  }, [length]);

  /* ---------- environment: lily fields, petals, butterflies (built once) */
  const world = useMemo(() => {
    const small = size.width < 768;
    const uniforms = createSharedUniforms();
    uniforms.uLily.value = 0;
    const offered = { ...uniforms, uLily: { value: 1 }, uGlow: { value: 1 } };
    const burst = createBurst(uniforms);
    const laid = createLilyInstances(600, offered);
    const falling = createLilyInstances(8, offered);
    const objects: THREE.Object3D[] = [
      createGround(uniforms),
      createLilyField(small ? 800 : 1600, uniforms),
      createPetals(small ? 80 : 160, 0.35, new THREE.Vector3(16, 8, 10), new THREE.Vector3(0, 3, -2), uniforms),
      createButterflies(small ? 8 : 16, { center: new THREE.Vector3(0, 1.8, -3), spread: new THREE.Vector3(5, 1, 4) }, uniforms),
      laid,
      falling,
      burst,
    ];
    return { uniforms, objects, laid, falling, burst };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    world.objects.forEach((o) => scene.add(o));
    return () =>
      world.objects.forEach((o) => {
        scene.remove(o);
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        (m.material as THREE.Material)?.dispose();
      });
  }, [world, scene]);

  /* ---------- the wire: posts, cable and a lily band under it (rebuilt when its length changes) */
  const wire = useMemo(() => {
    const group = new THREE.Group();
    const iron = new THREE.MeshStandardMaterial({ color: "#2a2629", metalness: 0.7, roughness: 0.75 });
    const cableMat = new THREE.MeshStandardMaterial({ color: "#5b6270", metalness: 1, roughness: 0.4 });
    const postGeo = new THREE.CylinderGeometry(0.03, 0.04, WIRE_Y + 0.15, 8);
    postGeo.translate(0, (WIRE_Y + 0.15) / 2, 0);
    const capGeo = new THREE.SphereGeometry(0.045, 10, 8);
    for (const x of posts) {
      const post = new THREE.Mesh(postGeo, iron);
      post.position.set(x, 0, WIRE_Z);
      post.rotation.z = Math.sin(x * 3.1) * 0.04; // weathered, not quite plumb
      const cap = new THREE.Mesh(capGeo, iron);
      cap.position.set(x, WIRE_Y + 0.15, WIRE_Z);
      group.add(post, cap);
    }
    const pts: THREE.Vector3[] = [];
    for (let x = posts[0]; x <= posts[posts.length - 1] + 1e-6; x += SP / 4) pts.push(new THREE.Vector3(x, wireY(x, posts), WIRE_Z));
    const cableGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.max(8, pts.length * 2), 0.006, 6, false);
    group.add(new THREE.Mesh(cableGeo, cableMat));
    const band = createLilyField(Math.min(2400, 160 + n * 55), world.uniforms, { x0: -4, x1: length + 4, z0: WIRE_Z - 10, z1: WIRE_Z + 1.5 }, 4242);
    group.add(band);
    const disposables = [iron, cableMat, postGeo, capGeo, cableGeo, band.geometry, band.material as THREE.Material];
    return { group, disposables };
  }, [posts, length, n, world.uniforms]);

  useEffect(() => {
    scene.add(wire.group);
    return () => {
      scene.remove(wire.group);
      wire.disposables.forEach((d) => d.dispose());
    };
  }, [wire, scene]);

  /* ---------- tags */
  const shared = useMemo(() => {
    const plate = new THREE.ExtrudeGeometry(tagShape(), {
      depth: 0.03,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 3,
      curveSegments: 20,
    });
    plate.translate(-0.5, -(FACE_H - 0.17), -0.015); // hang from the hole
    const edge = new THREE.MeshStandardMaterial({ color: "#aeb8c6", metalness: 1, roughness: 0.28 });
    const ring = new THREE.TorusGeometry(0.085, 0.011, 8, 24);
    const bead = new THREE.SphereGeometry(1, 10, 8);
    const beadMat = new THREE.MeshStandardMaterial({ color: "#c4ccd6", metalness: 1, roughness: 0.25 });
    const beads = new THREE.InstancedMesh(bead, beadMat, MAX_BEADS);
    beads.count = 0;
    beads.frustumCulled = false;
    const root = new THREE.Group();
    root.add(beads);
    return { plate, edge, ring, bead, beadMat, beads, root };
  }, []);
  const rigs = useRef(new Map<string, Rig>());

  useEffect(() => {
    scene.add(shared.root);
    return () => {
      scene.remove(shared.root);
      [shared.plate, shared.edge, shared.ring, shared.bead, shared.beadMat].forEach((d) => d.dispose());
      shared.beads.dispose();
      for (const rig of rigs.current.values()) {
        rig.faceMat.map?.dispose();
        rig.faceMat.bumpMap?.dispose();
        rig.faceMat.dispose();
      }
      rigs.current.clear();
    };
  }, [scene, shared]);

  // Engraving uses the page's monospace face once loaded.
  useEffect(() => {
    const family = getComputedStyle(gl.domElement).getPropertyValue("--m86-mono").trim() || "monospace";
    let ok = true;
    document.fonts
      .load(`500 32px ${family}`)
      .catch(() => undefined)
      .then(() => ok && setFont(family));
    return () => {
      ok = false;
    };
  }, [gl]);

  useEffect(() => {
    if (!font) return;
    const map = rigs.current;
    const ids = new Set(records.map((r) => r.id));
    for (const [id, rig] of map) {
      if (ids.has(id)) continue;
      shared.root.remove(rig.group);
      rig.faceMat.map?.dispose();
      rig.faceMat.bumpMap?.dispose();
      rig.faceMat.dispose();
      map.delete(id);
    }
    records.forEach((r, index) => {
      const existing = map.get(r.id);
      if (existing) {
        existing.index = index;
        existing.x = index * SP;
        return;
      }
      const rng = createRng(r.seed ^ 0x9e3779b9);
      const face = paintTagFace(r.name, r.date, r.seed, font);
      const faceMat = new THREE.MeshStandardMaterial({ map: face.map, bumpMap: face.bump, bumpScale: 2.2, metalness: 0.88, roughness: 0.4 });
      const plateMesh = new THREE.Mesh(shared.plate, [faceMat, shared.edge]);
      const ring = new THREE.Mesh(shared.ring, shared.edge);
      ring.rotation.y = Math.PI / 2;
      const plate = new THREE.Group();
      plate.add(plateMesh, ring);
      plate.scale.setScalar(TAG_SCALE);
      const group = new THREE.Group();
      group.add(plate);
      shared.root.add(group);
      map.set(r.id, {
        id: r.id,
        index,
        x: index * SP,
        chain: rng.range(0.16, 0.42),
        group,
        plate,
        faceMat,
        theta: 0,
        omega: 0,
        alpha: 0,
        alphaV: 0,
        twist: 0,
        twistV: 0,
        gust: rng.range(0.6, 1.35),
        phase: rng.range(0, Math.PI * 2),
      });
    });
    invalidate();
  }, [records, font, shared, invalidate]);

  /* ---------- planted lilies: rebuilt when the counts change */
  const falls = useRef<Fall[]>([]);
  const planted = useRef(new Map<string, number>());
  const plantedFor = (count: number, index: number) => {
    const rng = createRng(index * 7919 + 17);
    return Array.from({ length: Math.min(count, MAX_LAID) }, (_, k) => {
      const a = k * 2.4 + rng.range(-0.3, 0.3);
      const r = 0.08 + k * 0.035;
      return { x: index * SP + Math.cos(a) * r, z: WIRE_Z + 0.25 + Math.sin(a) * r * 0.6, rot: rng.range(0, 6.28), s: rng.range(0.55, 0.75) };
    });
  };
  const m4 = useMemo(() => new THREE.Matrix4(), []);
  const q4 = useMemo(() => new THREE.Quaternion(), []);
  const v4 = useMemo(() => new THREE.Vector3(), []);
  const s4 = useMemo(() => new THREE.Vector3(), []);
  const yAxis = useMemo(() => new THREE.Vector3(0, 1, 0), []);

  const rebuildLaid = () => {
    let k = 0;
    records.forEach((r, index) => {
      const shown = Math.max(0, (live.current.flowers[r.id] ?? 0) - (fallingFlowers.get(r.id) ?? 0));
      planted.current.set(r.id, shown);
      for (const p of plantedFor(shown, index)) {
        if (k >= 600) return;
        q4.setFromAxisAngle(yAxis, p.rot);
        m4.compose(v4.set(p.x, 0, p.z), q4, s4.setScalar(p.s));
        world.laid.setMatrixAt(k++, m4);
      }
    });
    world.laid.count = k;
    world.laid.instanceMatrix.needsUpdate = true;
  };
  useEffect(rebuildLaid);

  /* ---------- per frame */
  const cam = useRef({ w: 0, x: 0, pos: new THREE.Vector3().copy(HERO_POS), look: new THREE.Vector3().copy(HERO_LOOK) });
  const scrollRef = useRef({ y: 0, wind: 0 });
  const lamp = useRef<THREE.PointLight>(null);
  const tmp = useMemo(() => ({ a: new THREE.Vector3(), b: new THREE.Vector3(), c: new THREE.Vector3(), d: new THREE.Vector3() }), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const u = world.uniforms;
    const { width: w, height: h } = state.size;
    if (!reduce) u.uTime.value += dt;
    u.uLily.value += (live.current.lily - u.uLily.value) * Math.min(1, dt * 2);
    u.uPixelRatio.value = state.viewport.dpr;
    const px = pointer.x.get();
    const py = pointer.y.get();
    u.uWind.value = px * 0.6 + scrollRef.current.wind * 0.8;

    // Camera: blend from the hero view to the wire, then travel along it.
    const c = cam.current;
    c.w += ((live.current.field > 0 ? 1 : 0) - c.w) * Math.min(1, dt * (reduce ? 20 : 1.6));
    const target = stageFocus.selected ?? stageFocus.focused;
    const focusRig = target ? rigs.current.get(target) : undefined;
    const narrow = w < 760;
    const panelShift = stageFocus.selected && !narrow ? 0.55 : 0;
    // Progress measured live: the section grows when records load, so a cached measure drifts.
    let progress = 0;
    const el = fieldRef.current;
    if (el) {
      const r = el.getBoundingClientRect();
      progress = THREE.MathUtils.clamp(-r.top / Math.max(1, r.height - h), 0, 1);
    }
    const goalX = focusRig ? focusRig.x + panelShift : progress * length;
    // Follow the scroll closely (no drift after it stops); glide only when jumping to a tag.
    c.x += (goalX - c.x) * Math.min(1, dt * (reduce ? 20 : focusRig ? 2.4 : 9));
    const k = ease(Math.min(1, Math.max(0, c.w)));
    const dist = narrow ? 3.6 : 2.9;
    const lowerLook = stageFocus.selected && narrow ? 0.35 : 0;
    tmp.a.set(HERO_POS.x + px * 0.4, HERO_POS.y - py * 0.15, HERO_POS.z);
    tmp.b.set(c.x + px * 0.25, 1.75 - py * 0.12 - lowerLook, WIRE_Z + dist);
    c.pos.lerpVectors(tmp.a, tmp.b, k);
    tmp.c.set(HERO_LOOK.x + px * 0.8, HERO_LOOK.y, HERO_LOOK.z);
    tmp.d.set(c.x, 1.55 - lowerLook, WIRE_Z);
    c.look.lerpVectors(tmp.c, tmp.d, k);
    camera.position.copy(c.pos);
    camera.lookAt(c.look);
    camera.updateMatrixWorld();

    // Scrolling is the wind.
    const sc = scrollRef.current;
    const sy = window.scrollY;
    const vel = dt > 0 ? (sy - sc.y) / dt : 0;
    sc.y = sy;
    sc.wind += (THREE.MathUtils.clamp(-vel * 0.00012, -0.3, 0.3) - sc.wind) * Math.min(1, dt * 3);

    // Tags, chains and their DOM anchors.
    const onWire = k > 0.02;
    shared.root.visible = onWire;
    wire.group.visible = onWire;
    if (overlay.el) {
      const show = k > 0.6 && live.current.field === 1; // past the field the buttons must not sit over the forge
      const flag = show ? "true" : "false";
      if (overlay.el.dataset.active !== flag) overlay.el.dataset.active = flag;
    }
    let bead = 0;
    for (const rig of rigs.current.values()) {
      const pivotY = wireY(rig.x, posts);
      const visible = onWire && Math.abs(rig.x - c.x) < 6;
      rig.group.visible = visible;
      const anchor = tagAnchors.get(rig.id);
      if (!visible) {
        if (anchor) anchor.style.transform = "translate(-200vw, 0)";
        continue;
      }
      const push = tagImpulses.get(rig.id);
      if (push) {
        rig.omega += push;
        tagImpulses.delete(rig.id);
      }
      if (!reduce) {
        // Damped pendulums (ζ≈0.35): a push swings a few times and settles, it never spins.
        rig.omega += (-11 * rig.theta - 2.3 * rig.omega + Math.sin(t * 0.7 + rig.phase) * 0.08) * dt;
        rig.theta = THREE.MathUtils.clamp(rig.theta + rig.omega * dt, -0.45, 0.45);
        rig.alphaV += (-9 * rig.alpha - 2.1 * rig.alphaV + sc.wind * 3 * rig.gust + px * 0.15 * rig.gust) * dt;
        rig.alpha = THREE.MathUtils.clamp(rig.alpha + rig.alphaV * dt, -0.35, 0.35);
        rig.twistV += (-3 * rig.twist - 1.6 * rig.twistV + rig.omega * 0.4 + rig.alphaV * 0.2) * dt;
        rig.twist = THREE.MathUtils.clamp(rig.twist + rig.twistV * dt, -0.6, 0.6);
      }
      rig.group.position.set(rig.x, pivotY, WIRE_Z);
      rig.group.rotation.set(rig.alpha, 0, rig.theta);
      rig.plate.position.set(0, -rig.chain, 0);
      rig.plate.rotation.set(0, rig.twist + Math.sin(rig.phase) * 0.2, 0);
      rig.group.updateMatrixWorld();

      for (let d = 0; d <= rig.chain - 0.03 && bead < MAX_BEADS; d += 0.017) {
        rig.group.localToWorld(tmp.a.set(0, -d, 0));
        m4.compose(tmp.a, q4.identity(), s4.setScalar(0.0062));
        shared.beads.setMatrixAt(bead++, m4);
      }

      // Move the accessible button over the tag on screen.
      if (anchor) {
        // face spans y = +0.17 (top) … -(FACE_H - 0.17) (bottom) around the hole, in face units
        rig.plate.localToWorld(tmp.a.set(0, 0.17, 0)).project(camera);
        rig.plate.localToWorld(tmp.b.set(0, -(FACE_H - 0.17), 0)).project(camera);
        const top = (-tmp.a.y * 0.5 + 0.5) * h;
        const bottom = (-tmp.b.y * 0.5 + 0.5) * h;
        const sx = ((tmp.a.x + tmp.b.x) * 0.25 + 0.5) * w;
        const tagH = Math.max(24, bottom - top);
        const tagW = tagH / FACE_H;
        anchor.style.width = `${tagW.toFixed(0)}px`;
        anchor.style.height = `${tagH.toFixed(0)}px`;
        anchor.style.transform = `translate(${(sx - tagW / 2).toFixed(1)}px, ${top.toFixed(1)}px)`;
      }
    }
    shared.beads.count = bead;
    shared.beads.instanceMatrix.needsUpdate = true;

    // New offerings: a lily falls from above the tag and is planted at its foot.
    while (offerings.length) {
      const id = offerings.shift()!;
      const rig = rigs.current.get(id);
      if (!rig) {
        fallingFlowers.set(id, Math.max(0, (fallingFlowers.get(id) ?? 1) - 1));
        continue;
      }
      const inFlight = falls.current.filter((f) => f.id === id).length;
      const count = (planted.current.get(id) ?? 0) + inFlight + 1;
      const spot = plantedFor(Math.min(count, MAX_LAID), rig.index).pop() ?? { x: rig.x, z: WIRE_Z + 0.25 };
      falls.current.push({ id, t: reduce ? 2 : 0, x: spot.x, z: spot.z });
    }
    let fi = 0;
    for (let i = falls.current.length - 1; i >= 0; i--) {
      const f = falls.current[i];
      f.t += dt;
      const p = Math.min(1, f.t / 1.4);
      const y = 2.6 * (1 - p * p);
      q4.setFromAxisAngle(yAxis, f.t * 4);
      m4.compose(v4.set(f.x + Math.sin(f.t * 5) * 0.06 * (1 - p), y, f.z), q4, s4.setScalar(0.65));
      if (fi < 8) world.falling.setMatrixAt(fi++, m4);
      if (p >= 1) {
        const burst = world.burst.material as THREE.ShaderMaterial;
        burst.uniforms.uOrigin.value.set(f.x, 0.35, f.z);
        burst.uniforms.uBurst.value = 0;
        fallingFlowers.set(f.id, Math.max(0, (fallingFlowers.get(f.id) ?? 1) - 1));
        falls.current.splice(i, 1);
        rebuildLaid();
      }
    }
    world.falling.count = fi;
    world.falling.instanceMatrix.needsUpdate = true;
    const burstU = (world.burst.material as THREE.ShaderMaterial).uniforms.uBurst;
    if (burstU.value < 3) burstU.value += dt;

    // A lamp near the cursor: reflections slide over the steel.
    const cx = pointer.clientX.get();
    if (lamp.current) {
      if (cx < 0 || !onWire) lamp.current.intensity = 0;
      else {
        tmp.a.set((cx / w) * 2 - 1, -(pointer.clientY.get() / h) * 2 + 1, 0.5).unproject(camera).sub(camera.position).normalize();
        lamp.current.position.copy(camera.position).addScaledVector(tmp.a, 2.2);
        lamp.current.intensity = 1.6;
      }
    }
  });

  return <pointLight ref={lamp} color="#fff1f2" distance={2.5} decay={1.5} intensity={0} />;
}

export default function Stage({ active, className, ...props }: Props) {
  const reduce = !!useReducedMotion();
  const [dprMax, setDprMax] = useState(1.5);
  useEffect(() => () => stageReady.set(false), []);

  return (
    <Canvas
      className={className}
      style={{ pointerEvents: "none" }}
      dpr={[1, dprMax]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ fov: 40, near: 0.05, far: 120, position: HERO_POS.toArray() }}
      frameloop={!active ? "never" : "always"}
      resize={{ scroll: false }}
      onCreated={() => stageReady.set(true)}
      aria-hidden="true"
    >
      <PerformanceMonitor onDecline={() => setDprMax(1)} onIncline={() => setDprMax(1.5)} />
      <ambientLight intensity={0.3} />
      <directionalLight position={[4, 1.2, 2]} intensity={1.1} color="#fca5a5" />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.4} color="#f1f5f9" position={[0, 4, -2]} scale={[6, 2, 1]} />
        <Lightformer form="ring" intensity={3} color="#dc2626" position={[0, -3, 2]} scale={4} />
        <Lightformer form="rect" intensity={1.1} color="#9fb4d4" position={[-5, 1, 1]} rotation-y={Math.PI / 2} scale={[4, 3, 1]} />
        <Lightformer form="rect" intensity={1.6} color="#fca5a5" position={[5, 0.5, 1]} rotation-y={-Math.PI / 2} scale={[4, 2, 1]} />
      </Environment>
      <Scene {...props} reduce={reduce} />
    </Canvas>
  );
}
