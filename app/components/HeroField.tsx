"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";

/*
 * Hero backdrop: a slow 3D lattice of nodes and links, a nod to the platform map below it.
 * Everything moves in the vertex shader; the CPU only updates two uniforms per frame.
 */

const COLORS = ["#00e5ff", "#a855f7", "#ff2e88"].map((c) => new THREE.Color(c));

function hash(i: number) {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

const vertex = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uScroll;
  attribute vec3 aColor;
  attribute float aSeed;
  varying vec3 vColor;
  varying float vFade;
  vec3 drift(vec3 p, float s) {
    p.y += sin(uTime * 0.35 + p.x * 0.45 + s * 6.28) * 0.35;
    p.z += cos(uTime * 0.3 + p.y * 0.5 + s * 3.0) * 0.3;
    // the field bends toward the pointer
    vec2 d = p.xy - uPointer * vec2(9.0, 5.0);
    p.z += 1.2 * exp(-dot(d, d) * 0.06);
    p.y += uScroll * (0.6 + s);
    return p;
  }
  void main() {
    vec3 p = drift(position, aSeed);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vColor = aColor;
    vFade = smoothstep(-26.0, -6.0, mv.z);
    gl_PointSize = (2.0 + aSeed * 3.0) * (12.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;

function Lattice() {
  const { points, lines, material, lineMaterial } = useMemo(() => {
    const n = 420;
    const pos = new Float32Array(n * 3);
    const col = new Float32Array(n * 3);
    const seed = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      pos.set([(hash(i) - 0.5) * 30, (hash(i + 99) - 0.5) * 14, -4 - hash(i + 7) * 18], i * 3);
      COLORS[i % 3].toArray(col, i * 3);
      seed[i] = hash(i + 3);
    }
    const pointGeo = new THREE.BufferGeometry();
    pointGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    pointGeo.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
    pointGeo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));

    // Link each node to its nearest neighbours (computed once).
    const lp: number[] = [];
    const lc: number[] = [];
    const ls: number[] = [];
    const v = (i: number) => new THREE.Vector3(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
    for (let i = 0; i < n; i++) {
      const a = v(i);
      let links = 0;
      for (let j = i + 1; j < n && links < 2; j++) {
        if (a.distanceTo(v(j)) > 2.6) continue;
        lp.push(...a.toArray(), ...v(j).toArray());
        lc.push(col[i * 3], col[i * 3 + 1], col[i * 3 + 2], col[j * 3], col[j * 3 + 1], col[j * 3 + 2]);
        ls.push(seed[i], seed[j]);
        links++;
      }
    }
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(lp, 3));
    lineGeo.setAttribute("aColor", new THREE.Float32BufferAttribute(lc, 3));
    lineGeo.setAttribute("aSeed", new THREE.Float32BufferAttribute(ls, 1));

    const uniforms = { uTime: { value: 0 }, uPointer: { value: new THREE.Vector2() }, uScroll: { value: 0 } };
    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: vertex,
      fragmentShader: `varying vec3 vColor; varying float vFade; void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; gl_FragColor = vec4(vColor, vFade * (1.0 - d * 1.6)); }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const lineMaterial = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: vertex.replace("gl_PointSize = (2.0 + aSeed * 3.0) * (12.0 / -mv.z);", ""),
      fragmentShader: `varying vec3 vColor; varying float vFade; void main(){ gl_FragColor = vec4(vColor, vFade * 0.16); }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { points: pointGeo, lines: lineGeo, material, lineMaterial };
  }, []);

  useFrame((state, delta) => {
    const u = material.uniforms;
    u.uTime.value += Math.min(delta, 0.05);
    (u.uPointer.value as THREE.Vector2).lerp(state.pointer, 0.05);
    u.uScroll.value = window.scrollY / Math.max(1, window.innerHeight);
  });

  return (
    <>
      <points geometry={points} material={material} />
      <lineSegments geometry={lines} material={lineMaterial} />
    </>
  );
}

export default function HeroField({ active }: { active: boolean }) {
  return (
    <Canvas
      className="hero-field"
      dpr={[1, 1.5]}
      frameloop={active ? "always" : "never"}
      camera={{ fov: 50, position: [0, 0, 6] }}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      eventSource={typeof document !== "undefined" ? document.body : undefined}
      eventPrefix="client"
      aria-hidden="true"
    >
      <Lattice />
    </Canvas>
  );
}
