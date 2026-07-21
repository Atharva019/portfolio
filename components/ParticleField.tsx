"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";

/* ── Physics (ported 1:1 from the prototype) ─────────────────────────────────
   Orthographic camera at zoom 1 means world units ARE CSS pixels, so these
   are the prototype's exact numbers. Tune to change the feel of the field.  */
const REPEL_RADIUS = 5.0; //  ×gap — cursor influence reach (prototype: 140px / 28px)
const REPEL_FORCE = 0.1; //   ×gap — push per frame at the cursor (prototype: 2.8px)
const SPRING = 0.045; //       pull back toward home
const DAMP = 0.86; //          velocity damping
const SPEED_NORM = 0.2; //     ×gap — speed that maps to a "fully lit" particle
const LINE_REACH = 1.5; //     ×gap — distance where a line fades to zero (prototype: 42px)
const LINE_ALPHA = 0.2; //     line opacity at zero distance (prototype: 0.2)

const pointsVert = /* glsl */ `
  attribute float aSpeed;
  varying float vAlpha;
  uniform float uPixelRatio;
  void main() {
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = (2.6 + aSpeed * 3.2) * uPixelRatio;
    vAlpha = 0.5 + aSpeed * 0.5;
  }
`;

const pointsFrag = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    vec2 d = gl_PointCoord - 0.5;
    if (dot(d, d) > 0.25) discard; // round points
    gl_FragColor = vec4(uColor, vAlpha);
  }
`;

const linesVert = /* glsl */ `
  attribute float aAlpha;
  varying float vAlpha;
  void main() {
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    vAlpha = aAlpha;
  }
`;

const linesFrag = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    gl_FragColor = vec4(uColor, vAlpha);
  }
`;

type Sim = {
  points: THREE.Points;
  lines: THREE.LineSegments;
  count: number;
  gap: number;
  px: Float32Array;
  py: Float32Array;
  vx: Float32Array;
  vy: Float32Array;
  hx: Float32Array;
  hy: Float32Array;
  speed: Float32Array;
  pointPos: Float32Array;
  linePairs: Int32Array; // [a0,b0, a1,b1, ...] neighbour index pairs
  linePos: Float32Array;
  lineAlpha: Float32Array; // per-vertex, distance-faded like the prototype
};

/** Prototype line rule: opacity 0.2 · (1 − d/42px), i.e. LINE_ALPHA · (1 − d/(LINE_REACH·gap)).
    At resting spacing (d = gap) that's ~0.07 — the field reads as dots, and
    lines only brighten where the cursor compresses particles together. */
function lineAlphaFor(d: number, gap: number) {
  return Math.max(0, LINE_ALPHA * (1 - d / (LINE_REACH * gap)));
}

function buildSim(vw: number, vh: number, dense: boolean, dpr: number): Sim {
  const cols = dense ? 70 : 34; // ≈28px gap on desktop, like the prototype
  const gap = vw / cols;
  const rows = Math.max(2, Math.round(vh / gap));
  const count = cols * rows;

  const px = new Float32Array(count);
  const py = new Float32Array(count);
  const vx = new Float32Array(count);
  const vy = new Float32Array(count);
  const hx = new Float32Array(count);
  const hy = new Float32Array(count);
  const speed = new Float32Array(count);
  const pointPos = new Float32Array(count * 3); // z stays 0 — the prototype is flat

  const jitter = gap * 0.1;
  const x0 = -vw / 2 + gap / 2;
  const y0 = -vh / 2 + gap / 2;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      hx[i] = x0 + c * gap;
      hy[i] = y0 + r * gap;
      px[i] = hx[i] + (Math.random() - 0.5) * 2 * jitter;
      py[i] = hy[i] + (Math.random() - 0.5) * 2 * jitter;
      pointPos[i * 3] = px[i];
      pointPos[i * 3 + 1] = py[i];
    }
  }

  // Neighbour mesh — connect each cell to its right + down neighbour (O(n) lines,
  // equivalent to the prototype which only linked points within ~1.5×gap).
  const pairs: number[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      if (c + 1 < cols) pairs.push(i, i + 1);
      if (r + 1 < rows) pairs.push(i, i + cols);
    }
  }
  const linePairs = new Int32Array(pairs);
  const segs = linePairs.length / 2;
  const linePos = new Float32Array(segs * 6);
  const lineAlpha = new Float32Array(segs * 2);

  // Seed line positions/alphas from the resting grid so the frozen
  // (reduced-motion) path renders correctly without a single frame update.
  for (let e = 0, o = 0; e < linePairs.length; e += 2, o += 6) {
    const a = linePairs[e];
    const b = linePairs[e + 1];
    linePos[o] = px[a];
    linePos[o + 1] = py[a];
    linePos[o + 3] = px[b];
    linePos[o + 4] = py[b];
    const alpha = lineAlphaFor(Math.hypot(px[a] - px[b], py[a] - py[b]), gap);
    lineAlpha[e] = alpha;
    lineAlpha[e + 1] = alpha;
  }

  const pointsGeo = new THREE.BufferGeometry();
  pointsGeo.setAttribute("position", new THREE.BufferAttribute(pointPos, 3));
  pointsGeo.setAttribute("aSpeed", new THREE.BufferAttribute(speed, 1));
  const pointsMat = new THREE.ShaderMaterial({
    vertexShader: pointsVert,
    fragmentShader: pointsFrag,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uColor: { value: new THREE.Color("#0a0a0a") },
      uPixelRatio: { value: dpr },
    },
  });
  const points = new THREE.Points(pointsGeo, pointsMat);

  const linesGeo = new THREE.BufferGeometry();
  linesGeo.setAttribute("position", new THREE.BufferAttribute(linePos, 3));
  linesGeo.setAttribute("aAlpha", new THREE.BufferAttribute(lineAlpha, 1));
  const linesMat = new THREE.ShaderMaterial({
    vertexShader: linesVert,
    fragmentShader: linesFrag,
    transparent: true,
    depthWrite: false,
    uniforms: { uColor: { value: new THREE.Color("#0a0a0a") } },
  });
  const lines = new THREE.LineSegments(linesGeo, linesMat);

  return {
    points, lines, count, gap,
    px, py, vx, vy, hx, hy, speed, pointPos, linePairs, linePos, lineAlpha,
  };
}

function Field({ dense, frozen }: { dense: boolean; frozen: boolean }) {
  const { viewport, size, gl } = useThree();
  const dpr = Math.min(gl.getPixelRatio(), 2);

  const sim = useMemo(
    () => buildSim(viewport.width, viewport.height, dense, dpr),
    // rebuild on a real resize, not on every viewport tick
    [size.width, size.height, dense, dpr], // eslint-disable-line react-hooks/exhaustive-deps
  );

  // Dispose GPU resources when the sim is replaced or on unmount.
  useEffect(() => {
    const { points, lines } = sim;
    return () => {
      points.geometry.dispose();
      (points.material as THREE.Material).dispose();
      lines.geometry.dispose();
      (lines.material as THREE.Material).dispose();
    };
  }, [sim]);

  // Cursor in world space, with an active flag (prototype parks it at -9999).
  const mouse = useRef({ x: 0, y: 0, active: false });
  useEffect(() => {
    const el = gl.domElement;
    const move = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      // ortho zoom 1: world = CSS pixels, origin at canvas centre, y up
      mouse.current.x = e.clientX - rect.left - rect.width / 2;
      mouse.current.y = -(e.clientY - rect.top - rect.height / 2);
      mouse.current.active = true;
    };
    const leave = () => (mouse.current.active = false);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerleave", leave);
    };
  }, [gl]);

  useFrame(() => {
    if (frozen) return; // reduced motion: static grid
    const s = sim;
    const R = s.gap * REPEL_RADIUS;
    const F = s.gap * REPEL_FORCE;
    const norm = s.gap * SPEED_NORM;
    const m = mouse.current;

    for (let i = 0; i < s.count; i++) {
      if (m.active) {
        const dx = s.px[i] - m.x;
        const dy = s.py[i] - m.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < R) {
          const f = (R - d) / R;
          s.vx[i] += (dx / d) * f * F;
          s.vy[i] += (dy / d) * f * F;
        }
      }
      s.vx[i] += (s.hx[i] - s.px[i]) * SPRING;
      s.vy[i] += (s.hy[i] - s.py[i]) * SPRING;
      s.vx[i] *= DAMP;
      s.vy[i] *= DAMP;
      s.px[i] += s.vx[i];
      s.py[i] += s.vy[i];

      s.pointPos[i * 3] = s.px[i];
      s.pointPos[i * 3 + 1] = s.py[i];
      s.speed[i] = Math.min(1, (Math.abs(s.vx[i]) + Math.abs(s.vy[i])) / norm);
    }

    // Lines follow live positions; alpha fades with distance like the prototype.
    const lp = s.linePos;
    const la = s.lineAlpha;
    const pr = s.linePairs;
    for (let e = 0, o = 0; e < pr.length; e += 2, o += 6) {
      const a = pr[e];
      const b = pr[e + 1];
      const ax = s.px[a];
      const ay = s.py[a];
      const bx = s.px[b];
      const by = s.py[b];
      lp[o] = ax;
      lp[o + 1] = ay;
      lp[o + 3] = bx;
      lp[o + 4] = by;
      const alpha = lineAlphaFor(Math.hypot(ax - bx, ay - by), s.gap);
      la[e] = alpha;
      la[e + 1] = alpha;
    }

    s.points.geometry.attributes.position.needsUpdate = true;
    s.points.geometry.attributes.aSpeed.needsUpdate = true;
    s.lines.geometry.attributes.position.needsUpdate = true;
    s.lines.geometry.attributes.aAlpha.needsUpdate = true;
  });

  return (
    <>
      <primitive object={sim.lines} />
      <primitive object={sim.points} />
    </>
  );
}

/** The field is decorative. If WebGL context creation throws, swallow it and
    render nothing — the hero text on the paper background stands on its own,
    instead of R3F's throw unmounting the whole page. */
class WebGLBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    /* decorative subtree — nothing to report */
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function webglSupported() {
  try {
    const c = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (c.getContext("webgl2") || c.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

export default function ParticleField() {
  // Client-only (parent imports this with ssr:false), so window is safe here.
  const [ok] = useState(webglSupported);
  if (!ok) return null; // no GPU → skip the field, keep the hero

  const dense = window.innerWidth >= 820;
  const frozen = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Own the positioning on a plain div — R3F puts `position:relative` inline on
  // its container, which would otherwise beat the stylesheet and leave the
  // canvas in flex flow beside the hero text.
  return (
    <div className="hero-canvas">
      {/* Orthographic, zoom 1 → world units are CSS pixels; the flat 2D grid
          matches the prototype exactly. Perspective + z-depth warped it. */}
      <WebGLBoundary>
        <Canvas
          orthographic
          dpr={[1, 2]}
          camera={{ position: [0, 0, 100], zoom: 1 }}
          gl={{ antialias: true, alpha: true }}
          onCreated={({ gl }) => gl.setClearColor(0xfafafa, 1)}
        >
          <Field dense={dense} frozen={frozen} />
        </Canvas>
      </WebGLBoundary>
    </div>
  );
}
