"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

/* ── Physics (ported 1:1 from the prototype, scaled to world units by `gap`) ──
   Tune these to change the feel of the field.                                */
const REPEL_RADIUS = 5.0; //  ×gap — cursor influence reach (prototype: 140px / 28px)
const REPEL_FORCE = 0.1; //   ×gap — push per frame at the cursor (prototype: 2.8px)
const SPRING = 0.045; //       pull back toward home
const DAMP = 0.86; //          velocity damping
const SPEED_NORM = 0.2; //     ×gap — speed that maps to a "fully lit" particle

const vertexShader = /* glsl */ `
  attribute float aSpeed;
  varying float vAlpha;
  uniform float uPixelRatio;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (2.6 + aSpeed * 3.2) * uPixelRatio;
    vAlpha = 0.5 + aSpeed * 0.5;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    vec2 d = gl_PointCoord - 0.5;
    if (dot(d, d) > 0.25) discard; // round points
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
  pz: Float32Array;
  vx: Float32Array;
  vy: Float32Array;
  vz: Float32Array;
  hx: Float32Array;
  hy: Float32Array;
  hz: Float32Array;
  speed: Float32Array;
  pointPos: Float32Array;
  linePairs: Int32Array; // [a0,b0, a1,b1, ...] neighbour index pairs
  linePos: Float32Array;
};

function buildSim(vw: number, vh: number, dense: boolean, dpr: number): Sim {
  const cols = dense ? 70 : 34;
  const gap = vw / cols;
  const rows = Math.max(2, Math.round(vh / gap));
  const count = cols * rows;

  const px = new Float32Array(count);
  const py = new Float32Array(count);
  const pz = new Float32Array(count);
  const vx = new Float32Array(count);
  const vy = new Float32Array(count);
  const vz = new Float32Array(count);
  const hx = new Float32Array(count);
  const hy = new Float32Array(count);
  const hz = new Float32Array(count);
  const speed = new Float32Array(count);
  const pointPos = new Float32Array(count * 3);

  const jitter = gap * 0.1;
  const x0 = -vw / 2 + gap / 2;
  const y0 = -vh / 2 + gap / 2;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      const homeX = x0 + c * gap;
      const homeY = y0 + r * gap;
      const homeZ = (Math.random() - 0.5) * gap * 1.5; // depth
      hx[i] = homeX;
      hy[i] = homeY;
      hz[i] = homeZ;
      px[i] = homeX + (Math.random() - 0.5) * 2 * jitter;
      py[i] = homeY + (Math.random() - 0.5) * 2 * jitter;
      pz[i] = homeZ;
      pointPos[i * 3] = px[i];
      pointPos[i * 3 + 1] = py[i];
      pointPos[i * 3 + 2] = pz[i];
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
  const linePos = new Float32Array((linePairs.length / 2) * 3);

  // Points
  const pointsGeo = new THREE.BufferGeometry();
  pointsGeo.setAttribute("position", new THREE.BufferAttribute(pointPos, 3));
  pointsGeo.setAttribute("aSpeed", new THREE.BufferAttribute(speed, 1));
  const pointsMat = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uColor: { value: new THREE.Color("#0a0a0a") },
      uPixelRatio: { value: dpr },
    },
  });
  const points = new THREE.Points(pointsGeo, pointsMat);

  // Lines
  const linesGeo = new THREE.BufferGeometry();
  linesGeo.setAttribute("position", new THREE.BufferAttribute(linePos, 3));
  const linesMat = new THREE.LineBasicMaterial({
    color: new THREE.Color("#0a0a0a"),
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
  });
  const lines = new THREE.LineSegments(linesGeo, linesMat);

  return {
    points, lines, count, gap,
    px, py, pz, vx, vy, vz, hx, hy, hz, speed, pointPos, linePairs, linePos,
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
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      mouse.current.x = (nx * viewport.width) / 2;
      mouse.current.y = (ny * viewport.height) / 2;
      mouse.current.active = true;
    };
    const leave = () => (mouse.current.active = false);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerleave", leave);
    };
  }, [gl, viewport.width, viewport.height]);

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
          s.vz[i] += f * F * 0.5; // pop toward the camera
        }
      }
      s.vx[i] += (s.hx[i] - s.px[i]) * SPRING;
      s.vy[i] += (s.hy[i] - s.py[i]) * SPRING;
      s.vz[i] += (s.hz[i] - s.pz[i]) * SPRING;
      s.vx[i] *= DAMP;
      s.vy[i] *= DAMP;
      s.vz[i] *= DAMP;
      s.px[i] += s.vx[i];
      s.py[i] += s.vy[i];
      s.pz[i] += s.vz[i];

      s.pointPos[i * 3] = s.px[i];
      s.pointPos[i * 3 + 1] = s.py[i];
      s.pointPos[i * 3 + 2] = s.pz[i];
      s.speed[i] = Math.min(1, (Math.abs(s.vx[i]) + Math.abs(s.vy[i])) / norm);
    }

    // Lines follow the live particle positions.
    const lp = s.linePos;
    const pr = s.linePairs;
    for (let e = 0, o = 0; e < pr.length; e += 2, o += 6) {
      const a = pr[e] * 3;
      const b = pr[e + 1] * 3;
      lp[o] = s.pointPos[a];
      lp[o + 1] = s.pointPos[a + 1];
      lp[o + 2] = s.pointPos[a + 2];
      lp[o + 3] = s.pointPos[b];
      lp[o + 4] = s.pointPos[b + 1];
      lp[o + 5] = s.pointPos[b + 2];
    }

    s.points.geometry.attributes.position.needsUpdate = true;
    s.points.geometry.attributes.aSpeed.needsUpdate = true;
    s.lines.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <>
      <primitive object={sim.lines} />
      <primitive object={sim.points} />
    </>
  );
}

export default function ParticleField() {
  const dense = typeof window !== "undefined" ? window.innerWidth >= 820 : true;
  const frozen =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Own the positioning on a plain div — R3F puts `position:relative` inline on
  // its container, which would otherwise beat the stylesheet and leave the
  // canvas in flex flow beside the hero text.
  return (
    <div className="hero-canvas">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, 6], fov: 60 }}
        gl={{ antialias: true, alpha: true }}
        onCreated={({ gl }) => gl.setClearColor(0xfafafa, 1)}
      >
        <Field dense={dense} frozen={frozen} />
      </Canvas>
    </div>
  );
}
