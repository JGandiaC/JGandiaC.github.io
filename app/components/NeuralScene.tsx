"use client";

import { Html } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { GenStage, UseCase } from "../content";

/*
 * A small transformer drawn as a 3D graph: prompt tokens → embeddings → attention and
 * hidden layers → next-token probabilities, with the chosen token looping back to the input.
 * Signals travel along the edges as a wave; the active stage is lit and framed by the camera.
 */

const TONES = { cyan: "#00e5ff", violet: "#a855f7", pink: "#ff2e88" } as const;
const LAYER_X = [-6, -4, -1.8, 0.4, 2.6, 5.2];
const STAGE_LAYER: Record<GenStage, number> = { tokens: 0, embed: 1, attention: 2, layers: 3, probs: 5, loop: 6 };
const HIDDEN = 9;
const DIMS = 3;

type Node = { p: THREE.Vector3; layer: number; r: number };

function hash(i: number) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function buildGraph(tokens: number, outputs: number) {
  const nodes: Node[] = [];
  const layers: number[][] = [];
  const add = (layer: number, p: THREE.Vector3, r: number) => {
    (layers[layer] ??= []).push(nodes.length);
    nodes.push({ p, layer, r });
  };
  const ySpan = (i: number, n: number, gap: number) => (i - (n - 1) / 2) * -gap;
  for (let i = 0; i < tokens; i++) add(0, new THREE.Vector3(LAYER_X[0], ySpan(i, tokens, 0.72), 0), 0.13);
  for (let i = 0; i < tokens; i++)
    for (let d = 0; d < DIMS; d++) add(1, new THREE.Vector3(LAYER_X[1], ySpan(i, tokens, 0.72), (d - 1) * 0.36), 0.07);
  for (let l = 2; l <= 4; l++)
    for (let i = 0; i < HIDDEN; i++) {
      const a = (i / HIDDEN) * Math.PI * 2 + l * 0.4;
      add(l, new THREE.Vector3(LAYER_X[l], Math.cos(a) * 1.7, Math.sin(a) * 1.7), 0.1);
    }
  for (let i = 0; i < outputs; i++) add(5, new THREE.Vector3(LAYER_X[5], ySpan(i, outputs, 0.85), 0), 0.12);

  // Edges between consecutive layers; each vertex carries (layer + t) so a wave can run along them.
  const pos: number[] = [];
  const along: number[] = [];
  const weight: number[] = [];
  let k = 0;
  for (let l = 0; l < 5; l++)
    for (const a of layers[l])
      for (const b of layers[l + 1]) {
        if (l === 0 && Math.floor((b - layers[1][0]) / DIMS) !== a) continue; // a token feeds only its own embedding
        const w = 0.25 + hash(k++) * 0.75;
        pos.push(...nodes[a].p.toArray(), ...nodes[b].p.toArray());
        along.push(l, l + 1);
        weight.push(w, w);
      }
  const edges = new THREE.BufferGeometry();
  edges.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  edges.setAttribute("aAlong", new THREE.Float32BufferAttribute(along, 1));
  edges.setAttribute("aW", new THREE.Float32BufferAttribute(weight, 1));

  // Attention: arcs between every pair of prompt tokens, bulging toward the camera.
  const arcPos: number[] = [];
  const arcW: number[] = [];
  for (let i = 0; i < tokens; i++)
    for (let j = i + 1; j < tokens; j++) {
      const a = nodes[layers[0][i]].p;
      const b = nodes[layers[0][j]].p;
      const curve = new THREE.QuadraticBezierCurve3(a, new THREE.Vector3(a.x + 0.9 + (j - i) * 0.35, (a.y + b.y) / 2, 0.6 + (j - i) * 0.25), b);
      const pts = curve.getPoints(16);
      const w = j === tokens - 1 || hash(i * 31 + j) > 0.6 ? 1 : 0.3;
      for (let s = 0; s < pts.length - 1; s++) {
        arcPos.push(...pts[s].toArray(), ...pts[s + 1].toArray());
        arcW.push(w, w);
      }
    }
  const arcs = new THREE.BufferGeometry();
  arcs.setAttribute("position", new THREE.Float32BufferAttribute(arcPos, 3));
  arcs.setAttribute("aW", new THREE.Float32BufferAttribute(arcW, 1));

  return { nodes, layers, edges, arcs };
}

const edgeVertex = /* glsl */ `
  attribute float aAlong;
  attribute float aW;
  varying float vAlong;
  varying float vW;
  void main() {
    vAlong = aAlong;
    vW = aW;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const edgeFragment = /* glsl */ `
  uniform float uFlow;
  uniform float uFocus;
  uniform vec3 uColor;
  varying float vAlong;
  varying float vW;
  void main() {
    float wave = exp(-pow(vAlong - uFlow, 2.0) * 6.0);
    float focus = 1.0 - smoothstep(0.0, 1.2, abs(vAlong - uFocus));
    float a = 0.05 + vW * 0.08 + wave * vW * 0.9 + focus * 0.18;
    gl_FragColor = vec4(mix(vec3(0.55, 0.6, 0.75), uColor, clamp(wave + focus, 0.0, 1.0)), a);
  }
`;

type SceneProps = { stage: GenStage; useCase: UseCase; playing: boolean; reduce: boolean };

function Graph({ stage, useCase, playing, reduce }: SceneProps) {
  const T = useCase.prompt.length;
  const O = useCase.next.length;
  const graph = useMemo(() => buildGraph(T, O), [T, O]);
  const tone = useMemo(() => new THREE.Color(TONES[useCase.tone]), [useCase.tone]);
  const nodesRef = useRef<THREE.InstancedMesh>(null);
  const bars = useRef<THREE.Group>(null);
  const traveler = useRef<THREE.Mesh>(null);
  const flow = useRef(0);
  const { camera } = useThree();
  const look = useRef(new THREE.Vector3());
  const tmp = useMemo(() => ({ m: new THREE.Matrix4(), c: new THREE.Color(), base: new THREE.Color("#3a4560"), v: new THREE.Vector3() }), []);

  const edgeMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: edgeVertex,
        fragmentShader: edgeFragment,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uFlow: { value: 0 }, uFocus: { value: 0 }, uColor: { value: new THREE.Color() } },
      }),
    [],
  );
  const arcMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uOn: { value: 0 }, uColor: { value: new THREE.Color() }, uTime: { value: 0 } },
        vertexShader: `attribute float aW; varying float vW; void main(){ vW = aW; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `uniform float uOn; uniform vec3 uColor; uniform float uTime; varying float vW; void main(){ gl_FragColor = vec4(uColor, uOn * vW * (0.55 + 0.25 * sin(uTime * 3.0))); }`,
      }),
    [],
  );
  const loopCurve = useMemo(() => {
    const top = graph.nodes[graph.layers[5][0]].p;
    const end = new THREE.Vector3(LAYER_X[0], graph.nodes[graph.layers[0][T - 1]].p.y - 0.72, 0);
    return new THREE.CubicBezierCurve3(top, new THREE.Vector3(top.x + 1.5, 4.2, -1.5), new THREE.Vector3(end.x - 1.5, 4.2, -1.5), end);
  }, [graph, T]);
  const loopGeo = useMemo(() => new THREE.TubeGeometry(loopCurve, 64, 0.012, 6, false), [loopCurve]);

  const focus = STAGE_LAYER[stage];
  const extraIn = useCase.extra.side === "in";
  const extraPos: [number, number, number] = extraIn ? [LAYER_X[0] - 2, -2.2, 0] : [LAYER_X[5] + 2.2, -2.2, 0];

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    // The wave sweeps input → output; paused or reduced, it rests on the active stage.
    if (playing && !reduce) flow.current = (flow.current + dt * 1.6) % 7.5;
    else flow.current += (Math.min(focus, 5) - flow.current) * Math.min(1, dt * 4);
    edgeMat.uniforms.uFlow.value = flow.current;
    edgeMat.uniforms.uFocus.value = focus === 6 ? -9 : focus === 3 ? 3 : focus;
    edgeMat.uniforms.uColor.value.lerp(tone, Math.min(1, dt * 3));
    arcMat.uniforms.uColor.value.copy(edgeMat.uniforms.uColor.value);
    arcMat.uniforms.uTime.value = t;
    arcMat.uniforms.uOn.value += ((stage === "attention" ? 1 : 0.06) - arcMat.uniforms.uOn.value) * Math.min(1, dt * 3);

    const mesh = nodesRef.current;
    if (mesh) {
      graph.nodes.forEach((n, i) => {
        const wave = Math.exp(-Math.pow(n.layer - flow.current, 2) * 3);
        const lit = n.layer === focus || (focus === 3 && n.layer >= 2 && n.layer <= 4) || focus === 6 ? 1 : 0;
        const pulse = 1 + wave * 0.5 + lit * 0.25;
        tmp.m.makeScale(n.r * pulse, n.r * pulse, n.r * pulse).setPosition(n.p);
        mesh.setMatrixAt(i, tmp.m);
        mesh.setColorAt(i, tmp.c.copy(tmp.base).lerp(edgeMat.uniforms.uColor.value, Math.min(1, wave + lit * 0.7)));
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (!mesh.userData.colored) {
        (mesh.material as THREE.Material).needsUpdate = true; // recompile with per-instance colour
        mesh.userData.colored = true;
      }
      mesh.instanceColor!.needsUpdate = true;
    }

    // Probability bars grow when the output layer is in focus.
    if (bars.current) {
      const show = focus >= 5 ? 1 : 0.25;
      bars.current.children.forEach((b, i) => {
        const target = Math.max(0.02, useCase.next[i].p * 2.6 * show);
        b.scale.x += (target - b.scale.x) * Math.min(1, dt * 4);
        b.position.x = LAYER_X[5] + 0.3 + b.scale.x / 2;
      });
    }

    // The chosen token travels back to the end of the prompt.
    if (traveler.current) {
      traveler.current.visible = focus === 6;
      if (focus === 6) traveler.current.position.copy(loopCurve.getPoint(reduce ? 1 : (t * 0.45) % 1));
    }

    // Camera frames the active stage, with a little pointer parallax.
    const wide = focus === 3 || focus === 6;
    const fx = wide ? 0 : focus === 5 ? LAYER_X[5] + 0.6 : LAYER_X[Math.min(focus, 5)] + 0.6;
    const narrow = state.size.width < 700;
    tmp.v.set(fx * (wide ? 1 : 0.55) + state.pointer.x * 0.8, 0.9 + state.pointer.y * 0.5, wide ? (narrow ? 16 : 12.5) : narrow ? 10 : 7.5);
    camera.position.lerp(tmp.v, Math.min(1, dt * 2.2));
    look.current.lerp(tmp.v.set(fx, 0, 0), Math.min(1, dt * 2.2));
    camera.lookAt(look.current);
  });

  const tokenY = (i: number) => graph.nodes[graph.layers[0][i]].p.y;
  const outY = (i: number) => graph.nodes[graph.layers[5][i]].p.y;

  return (
    <group>
      <lineSegments geometry={graph.edges} material={edgeMat} />
      <lineSegments geometry={graph.arcs} material={arcMat} />
      <instancedMesh key={graph.nodes.length} ref={nodesRef} args={[undefined, undefined, graph.nodes.length]}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <mesh geometry={loopGeo} visible={focus === 6}>
        <meshBasicMaterial color={TONES[useCase.tone]} transparent opacity={0.6} toneMapped={false} />
      </mesh>
      <mesh ref={traveler}>
        <sphereGeometry args={[0.11, 16, 12]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
      </mesh>
      <group ref={bars}>
        {useCase.next.map((n, i) => (
          <mesh key={`${useCase.id}-${i}`} position={[LAYER_X[5] + 0.3, outY(i), 0]} scale={[0.02, 0.16, 0.16]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshBasicMaterial color={i === 0 ? TONES[useCase.tone] : "#55607a"} toneMapped={false} />
          </mesh>
        ))}
      </group>

      {useCase.prompt.map((tok, i) => (
        <Html key={`${useCase.id}-t${i}`} position={[LAYER_X[0] - 0.3, tokenY(i), 0]} center={false} className="nn-label nn-token" zIndexRange={[2, 0]}>
          {tok.trim() || "␣"}
        </Html>
      ))}
      {useCase.next.map((n, i) => (
        <Html key={`${useCase.id}-o${i}`} position={[LAYER_X[5] + 0.35, outY(i) + 0.32, 0]} className={`nn-label nn-out${i === 0 ? " top" : ""}`} zIndexRange={[2, 0]}>
          {n.token} <span>{Math.round(n.p * 100)}%</span>
        </Html>
      ))}
      <Html position={extraPos} center className={`nn-label nn-extra ${useCase.tone}`} zIndexRange={[2, 0]}>
        {extraIn ? "→ " : ""}
        {useCase.extra.label}
        {extraIn ? "" : " ←"}
      </Html>
      {focus === 6 && (
        <Html position={[LAYER_X[0] - 0.3, loopCurve.getPoint(1).y, 0]} className={`nn-label nn-token appended ${useCase.tone}`} zIndexRange={[2, 0]}>
          {useCase.next[0].token}
        </Html>
      )}
    </group>
  );
}

export default function NeuralScene({ active, ...props }: SceneProps & { active: boolean }) {
  return (
    <Canvas
      className="nn-canvas"
      dpr={[1, 1.75]}
      frameloop={active ? "always" : "never"}
      camera={{ fov: 42, position: [-3, 1, 9], near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      aria-hidden="true"
    >
      <Graph {...props} />
    </Canvas>
  );
}
