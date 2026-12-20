import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { createRng } from "../lib/random";

/*
 * WebGL layer of the memorial. Every moving thing (lilies swaying, petals, ash, silver
 * butterflies) is animated in the vertex shader from a single time uniform: the CPU only
 * updates a handful of uniforms per frame, whatever the particle count.
 */

export type GLVariant = "memorial";

export type MemorialGL = {
  setPointer: (x: number, y: number) => void;
  setScroll: (progress: number) => void;
  start: () => void;
  stop: () => void;
  renderOnce: () => void;
  dispose: () => void;
};

const FOG = new THREE.Color("#140d12");

/** Uniforms shared by every material of a scene: one time value drives all motion. */
export function createSharedUniforms(): Record<string, THREE.IUniform> {
  return {
    uTime: { value: 0 },
    uWind: { value: 0 },
    uPixelRatio: { value: 1 },
    uFogColor: { value: FOG.clone() },
    uFogNear: { value: 6 },
    uFogFar: { value: 62 },
    uLily: { value: 1 },
    uGlow: { value: 0 },
  };
}

/* ------------------------------------------------------------ lily mesh */

function ribbon(segs: number, curve: (t: number) => THREE.Vector3, width: (t: number) => number, side: THREE.Vector3, part: number) {
  const pos: number[] = [];
  const u: number[] = [];
  const prt: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const p = curve(t);
    const w = width(t) / 2;
    pos.push(p.x - side.x * w, p.y - side.y * w, p.z - side.z * w, p.x + side.x * w, p.y + side.y * w, p.z + side.z * w);
    u.push(t, t);
    prt.push(part, part);
    if (i < segs) {
      const a = i * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("aU", new THREE.Float32BufferAttribute(u, 1));
  g.setAttribute("aPart", new THREE.Float32BufferAttribute(prt, 1));
  g.setIndex(idx);
  return g;
}

const STEM_H = 0.7;

/** One higanbana: curved stem, six recurved petals, six long upturned stamens. */
function lilyGeometry() {
  const parts: THREE.BufferGeometry[] = [];
  const stem = (t: number) => new THREE.Vector3(0.04 * t * t, t * STEM_H, 0);
  parts.push(ribbon(5, stem, () => 0.016, new THREE.Vector3(1, 0, 0), 0));
  parts.push(ribbon(5, stem, () => 0.016, new THREE.Vector3(0, 0, 1), 0));

  const head = new THREE.Vector3(0.04, STEM_H, 0);
  const tilt = new THREE.Vector3(0, 0.35, 1).normalize();
  for (let i = 0; i < 6; i++) {
    const yaw = (i / 6) * Math.PI * 2 + 0.3;
    const petal = ribbon(
      6,
      (t) => new THREE.Vector3(t * 0.17, Math.sin(t * Math.PI) * 0.05 + t * 0.03 - t * t * t * 0.08, 0),
      (t) => 0.042 * Math.sin(Math.PI * (0.12 + 0.88 * t)) + 0.004,
      tilt,
      1,
    );
    petal.applyMatrix4(new THREE.Matrix4().makeRotationZ(0.35 + (i % 3) * 0.12));
    petal.applyMatrix4(new THREE.Matrix4().makeRotationY(yaw));
    petal.translate(head.x, head.y, head.z);
    parts.push(petal);

    const stamen = ribbon(5, (t) => new THREE.Vector3(t * 0.27, t * 0.07 + t * t * 0.13, 0), () => 0.006, tilt, 2);
    stamen.applyMatrix4(new THREE.Matrix4().makeRotationZ(0.25 + (i % 2) * 0.15));
    stamen.applyMatrix4(new THREE.Matrix4().makeRotationY(yaw + 0.5));
    stamen.translate(head.x, head.y, head.z);
    parts.push(stamen);
  }
  const merged = mergeGeometries(parts);
  parts.forEach((p) => p.dispose());
  return merged;
}

const lilyVertex = /* glsl */ `
  uniform float uTime;
  uniform float uWind;
  uniform float uFogNear;
  uniform float uFogFar;
  uniform float uLily;
  attribute float aU;
  attribute float aPart;
  attribute float aPhase;
  varying float vU;
  varying float vPart;
  varying float vFog;
  varying float vH;
  void main() {
    vec3 p = position;
    float h = clamp(p.y / ${STEM_H.toFixed(2)}, 0.0, 1.3);
    p.y *= uLily; // the field grows in and sinks away between sections
    p.xz *= mix(0.4, 1.0, uLily);
    vec4 world = modelMatrix * instanceMatrix * vec4(p, 1.0);
    float sway = sin(uTime * 1.25 + aPhase + world.x * 0.35 + world.z * 0.22) * 0.07
               + sin(uTime * 0.55 + aPhase * 2.0) * 0.035
               + uWind * 0.12;
    world.x += sway * h * h;
    world.z += cos(uTime * 1.05 + aPhase) * 0.025 * h * h;
    vec4 mv = viewMatrix * world;
    vFog = smoothstep(uFogNear, uFogFar, -mv.z);
    vU = aU;
    vPart = aPart;
    vH = h;
    gl_Position = projectionMatrix * mv;
  }
`;

const lilyFragment = /* glsl */ `
  uniform vec3 uFogColor;
  uniform float uGlow;
  varying float vU;
  varying float vPart;
  varying float vFog;
  varying float vH;
  void main() {
    if (vFog > 0.985) discard;
    vec3 stem = mix(vec3(0.03, 0.07, 0.05), vec3(0.08, 0.2, 0.12), vH);
    vec3 petal = mix(vec3(0.42, 0.04, 0.06), vec3(0.93, 0.17, 0.16), smoothstep(0.0, 0.9, vU));
    vec3 stamen = mix(vec3(0.8, 0.12, 0.12), vec3(1.0, 0.6, 0.55), vU);
    vec3 c = vPart < 0.5 ? stem : (vPart < 1.5 ? petal : stamen);
    c += vec3(0.35, 0.06, 0.05) * uGlow * vH;
    gl_FragColor = vec4(mix(c, uFogColor, vFog), 1.0);
  }
`;

type Region = { x0: number; x1: number; z0: number; z1: number };

export function createLilyField(count: number, uniforms: Record<string, THREE.IUniform>, region?: Region, seed = 8686) {
  const geo = lilyGeometry();
  const rng = createRng(seed);
  const phases = new Float32Array(count);
  const mesh = new THREE.InstancedMesh(
    geo,
    new THREE.ShaderMaterial({ vertexShader: lilyVertex, fragmentShader: lilyFragment, uniforms, side: THREE.DoubleSide }),
    count,
  );
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const s = new THREE.Vector3();
  const v = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    if (region) {
      v.set(rng.range(region.x0, region.x1), 0, region.z1 - Math.pow(rng.next(), 1.6) * (region.z1 - region.z0));
    } else {
      const z = 2 - Math.pow(rng.next(), 1.35) * 70; // denser near the camera
      const spread = 5 + Math.abs(z) * 0.8;
      v.set(rng.range(-spread, spread), 0, z);
    }
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rng.range(0, Math.PI * 2));
    const k = rng.range(0.75, 1.45);
    s.set(k, k * rng.range(0.85, 1.2), k);
    m.compose(v, q, s);
    mesh.setMatrixAt(i, m);
    phases[i] = rng.range(0, Math.PI * 2);
  }
  geo.setAttribute("aPhase", new THREE.InstancedBufferAttribute(phases, 1));
  mesh.frustumCulled = false;
  return mesh;
}

export function createGround(uniforms: Record<string, THREE.IUniform>) {
  const geo = new THREE.PlaneGeometry(220, 90);
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, 0, -40);
  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      uniform float uFogNear; uniform float uFogFar;
      varying float vFog;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vFog = smoothstep(uFogNear, uFogFar, -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uFogColor;
      uniform float uLily;
      varying float vFog;
      void main() {
        vec3 c = mix(vec3(0.03, 0.025, 0.035), uFogColor, vFog);
        gl_FragColor = vec4(c, (1.0 - smoothstep(0.7, 1.0, vFog)) * uLily);
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = -1;
  return mesh;
}

/** Empty lily instances (offered flowers), placed by the caller. */
export function createLilyInstances(max: number, uniforms: Record<string, THREE.IUniform>) {
  const geo = lilyGeometry();
  const phases = new Float32Array(max);
  for (let i = 0; i < max; i++) phases[i] = (i * 2.399) % (Math.PI * 2);
  geo.setAttribute("aPhase", new THREE.InstancedBufferAttribute(phases, 1));
  const mesh = new THREE.InstancedMesh(
    geo,
    new THREE.ShaderMaterial({ vertexShader: lilyVertex, fragmentShader: lilyFragment, uniforms, side: THREE.DoubleSide }),
    max,
  );
  mesh.count = 0;
  mesh.frustumCulled = false;
  return mesh;
}

/** Burst of petals thrown up when a flower lands; restart by resetting uBurst to 0. */
export function createBurst(uniforms: Record<string, THREE.IUniform>) {
  const n = 48;
  const rng = createRng(4848);
  const dirs = new Float32Array(n * 3);
  const seeds = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const a = rng.range(0, Math.PI * 2);
    const up = rng.range(0.6, 1.6);
    const out = rng.range(0.3, 0.9);
    dirs.set([Math.cos(a) * out, up, Math.sin(a) * out], i * 3);
    seeds[i] = rng.next();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
  geo.setAttribute("aDir", new THREE.Float32BufferAttribute(dirs, 3));
  geo.setAttribute("aSeed", new THREE.Float32BufferAttribute(seeds, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { ...uniforms, uBurst: { value: 99 }, uOrigin: { value: new THREE.Vector3() } },
    vertexShader: /* glsl */ `
      uniform float uBurst; uniform vec3 uOrigin; uniform float uPixelRatio;
      attribute vec3 aDir; attribute float aSeed;
      varying float vA; varying float vRot;
      void main() {
        float t = uBurst;
        vec3 p = uOrigin + aDir * t * 0.9 + vec3(0.0, -0.9 * t * t, 0.0);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = mix(14.0, 26.0, aSeed) * uPixelRatio * (2.0 / max(0.5, -mv.z));
        vA = (1.0 - smoothstep(0.6, 1.8, t)) * step(t, 1.8);
        vRot = t * (3.0 + aSeed * 5.0) + aSeed * 6.28;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      varying float vA; varying float vRot;
      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float c = cos(vRot), s = sin(vRot);
        uv = mat2(c, -s, s, c) * uv;
        uv.y *= 2.3;
        float d = length(uv);
        if (d > 0.5 || vA <= 0.0) discard;
        gl_FragColor = vec4(mix(vec3(1.0, 0.3, 0.26), vec3(0.6, 0.05, 0.08), d * 1.6), vA * (1.0 - smoothstep(0.3, 0.5, d)));
      }`,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  return points;
}

/* ------------------------------------------------------ petals and ash */

const petalVertex = /* glsl */ `
  uniform float uTime;
  uniform float uWind;
  uniform float uPixelRatio;
  uniform vec3 uBox;
  uniform vec3 uBoxCenter;
  attribute vec3 aSeed;
  attribute float aKind;
  varying float vKind;
  varying float vRot;
  varying float vAlpha;
  void main() {
    vec3 s = aSeed;
    float speed = aKind < 0.5 ? mix(0.22, 0.55, s.y) : -mix(0.08, 0.26, s.y);
    vec3 p;
    p.x = (s.x - 0.5) * uBox.x + sin(uTime * 0.7 + s.z * 30.0) * 0.6 + uWind * (1.0 + s.z) * 1.4 + uTime * 0.05;
    p.x = mod(p.x + uBox.x * 0.5, uBox.x) - uBox.x * 0.5;
    p.y = mod(s.y * uBox.y - uTime * speed, uBox.y) - uBox.y * 0.5;
    p.z = (s.z - 0.5) * uBox.z;
    p += uBoxCenter;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float size = aKind < 0.5 ? mix(16.0, 30.0, s.z) : mix(3.0, 6.0, s.x);
    gl_PointSize = size * uPixelRatio * (6.0 / max(1.0, -mv.z));
    vRot = uTime * (0.6 + s.x * 1.5) + s.z * 6.28;
    vKind = aKind;
    vAlpha = aKind < 0.5 ? 0.9 : 0.45 * (0.6 + 0.4 * sin(uTime * 3.0 + s.x * 40.0));
    gl_Position = projectionMatrix * mv;
  }
`;

const petalFragment = /* glsl */ `
  varying float vKind;
  varying float vRot;
  varying float vAlpha;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    if (vKind < 0.5) {
      float c = cos(vRot), s = sin(vRot);
      uv = mat2(c, -s, s, c) * uv;
      uv.y *= 2.4 + sin(vRot * 1.7) * 0.9; // tumbling petal
      float d = length(uv);
      if (d > 0.5) discard;
      vec3 col = mix(vec3(0.9, 0.17, 0.16), vec3(0.45, 0.05, 0.07), d * 1.7);
      gl_FragColor = vec4(col, vAlpha * (1.0 - smoothstep(0.32, 0.5, d)));
    } else {
      float d = length(uv);
      if (d > 0.5) discard;
      gl_FragColor = vec4(0.82, 0.85, 0.9, vAlpha * (1.0 - d * 2.0));
    }
  }
`;

export function createPetals(count: number, ashShare: number, box: THREE.Vector3, center: THREE.Vector3, uniforms: Record<string, THREE.IUniform>) {
  const rng = createRng(1986 + count);
  const seeds = new Float32Array(count * 3);
  const kinds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    seeds.set([rng.next(), rng.next(), rng.next()], i * 3);
    kinds[i] = rng.next() < ashShare ? 1 : 0;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(count * 3), 3));
  geo.setAttribute("aSeed", new THREE.Float32BufferAttribute(seeds, 3));
  geo.setAttribute("aKind", new THREE.Float32BufferAttribute(kinds, 1));
  const mat = new THREE.ShaderMaterial({
    vertexShader: petalVertex,
    fragmentShader: petalFragment,
    uniforms: { ...uniforms, uBox: { value: box }, uBoxCenter: { value: center } },
    transparent: true,
    depthWrite: false,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  return points;
}

/* ------------------------------------------------------ silver butterflies */

const flyVertex = /* glsl */ `
  uniform float uTime;
  uniform float uWind;
  attribute vec3 aCenter;
  attribute vec3 aRadius;
  attribute vec4 aParams; // phase, speed, scale, flap
  varying vec2 vUv;
  varying float vShine;
  void main() {
    float t = uTime * aParams.y + aParams.x;
    vec3 c = aCenter + vec3(sin(t) * aRadius.x + uWind * 0.6, sin(t * 1.7) * aRadius.y, cos(t * 0.8) * aRadius.z);
    vec3 d = vec3(cos(t) * aRadius.x, 1.7 * cos(t * 1.7) * aRadius.y, -0.8 * sin(t * 0.8) * aRadius.z);
    float yaw = atan(d.x, d.z);
    float flap = sin(uTime * aParams.w + aParams.x * 7.0) * 1.05;
    vec3 p = position;
    float side = sign(p.x);
    float r = abs(p.x);
    p = vec3(side * cos(flap) * r, sin(flap) * r + p.y, p.z);
    float cy = cos(yaw), sy = sin(yaw);
    p = vec3(cy * p.x + sy * p.z, p.y, -sy * p.x + cy * p.z) * aParams.z;
    vUv = uv;
    vShine = 0.5 + 0.5 * cos(flap * 2.0);
    gl_Position = projectionMatrix * viewMatrix * vec4(c + p, 1.0);
  }
`;

const flyFragment = /* glsl */ `
  varying vec2 vUv;
  varying float vShine;
  void main() {
    vec2 q = vec2(abs(vUv.x - 0.5) * 2.0, vUv.y - 0.5);
    float upper = length((q - vec2(0.48, 0.14)) / vec2(0.52, 0.34));
    float lower = length((q - vec2(0.36, -0.2)) / vec2(0.36, 0.26));
    float w = min(upper, lower);
    if (w > 1.0 || q.x < 0.04) discard;
    vec3 silver = mix(vec3(0.95, 0.97, 1.0), vec3(0.55, 0.6, 0.68), q.x);
    vec3 col = silver * (0.55 + 0.6 * vShine) + vec3(0.25, 0.3, 0.38) * pow(1.0 - w, 3.0);
    float edge = smoothstep(1.0, 0.82, w);
    gl_FragColor = vec4(col, edge * 0.92);
  }
`;

export function createButterflies(count: number, area: { center: THREE.Vector3; spread: THREE.Vector3 }, uniforms: Record<string, THREE.IUniform>) {
  const rng = createRng(2024 + count);
  const base = new THREE.PlaneGeometry(1, 0.8, 2, 1);
  base.rotateX(-Math.PI / 2);
  const geo = new THREE.InstancedBufferGeometry();
  geo.index = base.index;
  geo.setAttribute("position", base.getAttribute("position"));
  geo.setAttribute("uv", base.getAttribute("uv"));
  const centers = new Float32Array(count * 3);
  const radii = new Float32Array(count * 3);
  const params = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    centers.set(
      [
        area.center.x + rng.range(-1, 1) * area.spread.x,
        area.center.y + rng.range(-1, 1) * area.spread.y,
        area.center.z + rng.range(-1, 1) * area.spread.z,
      ],
      i * 3,
    );
    radii.set([rng.range(0.8, 2.6), rng.range(0.15, 0.5), rng.range(0.6, 2)], i * 3);
    params.set([rng.range(0, 6.28), rng.range(0.12, 0.3), rng.range(0.13, 0.24), rng.range(9, 14)], i * 4);
  }
  geo.setAttribute("aCenter", new THREE.InstancedBufferAttribute(centers, 3));
  geo.setAttribute("aRadius", new THREE.InstancedBufferAttribute(radii, 3));
  geo.setAttribute("aParams", new THREE.InstancedBufferAttribute(params, 4));
  geo.instanceCount = count;
  const mesh = new THREE.Mesh(
    geo,
    new THREE.ShaderMaterial({
      vertexShader: flyVertex,
      fragmentShader: flyFragment,
      uniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  mesh.frustumCulled = false;
  return mesh;
}

/* --------------------------------------------------------------- scene */

export function createMemorialGL(canvas: HTMLCanvasElement, _variant: GLVariant): MemorialGL {
  const small = window.innerWidth < 768;
  const lowPower = (navigator.hardwareConcurrency || 4) <= 4 || small;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  const maxRatio = lowPower ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
  let ratio = maxRatio;
  renderer.setPixelRatio(ratio);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 120);
  const uniforms = createSharedUniforms();
  uniforms.uPixelRatio.value = ratio;

  const disposables: { dispose: () => void }[] = [];
  const add = (obj: THREE.Mesh | THREE.Points | THREE.InstancedMesh) => {
    scene.add(obj);
    disposables.push(obj.geometry, obj.material as THREE.Material);
  };

  // Memorial mode: petals and a cloud of silver butterflies in front of the names.
  const camBase = new THREE.Vector3(0, 0, 8);
  const look = new THREE.Vector3(0, 0, 0);
  add(createPetals(90, 0.3, new THREE.Vector3(20, 14, 8), new THREE.Vector3(0, 0, 0), uniforms));
  add(createButterflies(small ? 14 : 28, { center: new THREE.Vector3(0, 0, 0), spread: new THREE.Vector3(7, 3.5, 2) }, uniforms));
  camera.position.copy(camBase);
  camera.lookAt(look);

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let raf = 0;
  let running = false;
  let elapsed = 0;
  let last = 0;
  let slow = 0;

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  const render = () => {
    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;
    uniforms.uWind.value = pointer.x * 0.6;
    camera.position.set(camBase.x + pointer.x * 0.6, camBase.y - pointer.y * 0.4, camBase.z);
    camera.lookAt(look);
    renderer.render(scene, camera);
  };

  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    elapsed += dt;
    uniforms.uTime.value = elapsed;
    // Adaptive resolution: drop pixel ratio if frames keep running long.
    slow = dt > 0.024 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 40 && ratio > 0.6) {
      ratio = Math.max(0.6, ratio * 0.8);
      renderer.setPixelRatio(ratio);
      uniforms.uPixelRatio.value = ratio;
      resize();
      slow = 0;
    }
    render();
    if (running) raf = requestAnimationFrame(frame);
  };

  return {
    setPointer(x, y) {
      pointer.tx = x;
      pointer.ty = y;
    },
    setScroll() {
      /* memorial mode has a fixed camera */
    },
    start() {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
    },
    renderOnce: render,
    dispose() {
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    },
  };
}
