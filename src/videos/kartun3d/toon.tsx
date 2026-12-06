/* toon.tsx - 2D canvas cartoon characters as camera-facing cards inside the 3D world.
   House style (bible/characters.md): 600x1000 design canvas, soles at y=975, bean head
   (wide v3), stick limbs ~0.055 of head width, ink-dot hands, plum variable-width outline
   (thicker on the bottom/shadow side), face set high with the eyes on the head's middle
   line and a big chin below, flat fills, cards lit by the scene light (no emissive). */
import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Env, robotAt, blinkAt, sweepAt, clamp, smoother } from "./story";

const DW = 600;
const DH = 1000;
const SOLE = 975;
// head width lives in drawToon (HWID)
const INK = "#241726";     // plum ink
const SKIN = "#f6e3d3";
const SKIN_SH = "#e2c3ae";
const SHIRT = "#efe6d8";
const OVER = "#2f6f6b";    // teal overalls
const CAP = "#d4713f";     // rust cap
const SHOE = "#33292a";
const STRAW = "#e6b455";
const WOOD = "#8f6a44";
const SEEDC = "#7fd05a";

type Pose = {
  stride: number;   // -1..1 leg swing
  armL: number;     // shoulder pitch, rad (+ forward/up)
  armR: number;
  lean: number;     // body lean forward (deg)
  headTurn: number; // -1..1
  blink: number;    // 0 open .. 1 closed
  sweep: number;    // 0..1 broom swing
  seed: boolean;
  smile: number;    // 0 deadpan .. 1 smile
  bob: number;      // px, breathing
};

const mk = () => {
  const c = document.createElement("canvas");
  c.width = DW;
  c.height = DH;
  return c;
};

/** stroke the path in plum ink (thicker offset copy = thicker on the bottom/shadow side), then flat fill */
const inkShape = (c: CanvasRenderingContext2D, fill: string, w: number, path: () => void, bias = 1) => {
  if (bias > 0) {
    c.save();
    c.translate(0, 2.4);
    c.strokeStyle = INK;
    c.lineWidth = w * 1.6;
    c.lineJoin = "round";
    c.lineCap = "round";
    c.beginPath();
    path();
    c.stroke();
    c.restore();
  }
  c.strokeStyle = INK;
  c.lineWidth = w;
  c.lineJoin = "round";
  c.lineCap = "round";
  c.beginPath();
  path();
  c.stroke();
  c.fillStyle = fill;
  c.beginPath();
  path();
  c.fill();
};

const limb = (c: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, t: number, fill: string) => {
  c.strokeStyle = INK;
  c.lineWidth = t + 7;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.stroke();
  c.strokeStyle = fill;
  c.lineWidth = t;
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.stroke();
};

const rrect = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  c.moveTo(x + r, y);
  c.lineTo(x + w - r, y);
  c.quadraticCurveTo(x + w, y, x + w, y + r);
  c.lineTo(x + w, y + h - r);
  c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  c.lineTo(x + r, y + h);
  c.quadraticCurveTo(x, y + h, x, y + h - r);
  c.lineTo(x, y + r);
  c.quadraticCurveTo(x, y, x + r, y);
};

/** the sweeper: bean head + cap, stick limbs, broom. All design-px, soles at y=SOLE. */
export const drawToon = (c: CanvasRenderingContext2D, p: Pose, night: number, mini = false) => {
  c.clearRect(0, 0, DW, DH);
  const cx = DW / 2;
  const breathe = p.bob;                 // design px
  const HWID = 296;                      // head width (wide head v3)
  const HHT = 266;                       // head height
  const hy = 236 + breathe;              // head centre (bean head sits on a compact body)
  const hipY = 700 + breathe * 0.35;
  const footY = 971;
  const turn = p.headTurn * 20;

  // ---- legs: short and stubby, feet on the ground ----
  const swing = p.stride * 20;
  limb(c, cx - 32, hipY, cx - 36 - swing, footY - 44, 30, SKIN);
  limb(c, cx + 32, hipY, cx + 36 + swing, footY - 44, 30, SKIN);
  inkShape(c, SHOE, 8, () => { rrect(c, cx - 88 - swing, footY - 48, 88, 48, 18); });
  inkShape(c, SHOE, 8, () => { rrect(c, cx - 4 + swing, footY - 48, 88, 48, 18); });

  // ---- body: teal overalls over a cream shirt ----
  inkShape(c, OVER, 9, () => { rrect(c, cx - 78, 402, 156, 296, 46); });
  inkShape(c, SHIRT, 9, () => { rrect(c, cx - 85, 382, 170, 122, 48); });
  inkShape(c, OVER, 7, () => { rrect(c, cx - 46, 440, 92, 108, 18); });
  inkShape(c, "#cfd8d4", 5, () => { rrect(c, cx - 30, 512, 60, 15, 6); });
  inkShape(c, "#d7cbb4", 6, () => { rrect(c, cx - 80, 616, 160, 23, 9); });
  limb(c, cx - 76, 624, cx + 76, 624, 5, "#a2988a");

  // ---- arms (shoulder pitch) + broom in the right hand ----
  const shY = 436 + breathe * 0.3;
  const shL = -96;
  const arm = (side: number, ang: number, hold: boolean) => {
    const sx = cx + side * shL;
    const elx = sx + Math.sin(ang) * 76 + side * 4;
    const ely = shY + 66;
    const hx = sx + Math.sin(ang) * 156 + side * 10;
    const hy2 = shY + 104 - Math.cos(ang) * 44;
    limb(c, sx, shY, elx, ely, 27, SKIN);
    limb(c, elx, ely, hx, hy2, 25, SKIN);
    c.fillStyle = INK;
    c.beginPath();
    c.arc(hx, hy2, 20, 0, Math.PI * 2);
    c.fill();
    if (hold) {
      const sa = 0.5 + p.sweep * 0.8;
      const bx = hx + Math.sin(sa) * 176;
      const by = hy2 + Math.cos(sa) * 176;
      limb(c, hx, hy2, bx, by, 15, WOOD);
      inkShape(c, STRAW, 8, () => { rrect(c, bx - 62, by - 4, 124, 38, 12); });
      c.strokeStyle = "#b8893a";
      c.lineWidth = 4;
      for (let i = -4; i <= 4; i++) {
        c.beginPath();
        c.moveTo(bx + i * 13, by + 4);
        c.lineTo(bx + i * 15, by + 33);
        c.stroke();
      }
    } else if (p.seed) {
      inkShape(c, SEEDC, 7, () => { c.ellipse(hx + 16, hy2 - 20, 18, 23, 0.2, 0, Math.PI * 2); });
    }
  };
  arm(-1, p.armL + 0.14, false);
  arm(1, p.armR, true);

  // ---- head: neck, bean, cap, face set high with a big chin ----
  limb(c, cx + turn * 0.4, hy + HHT * 0.42, cx + turn * 0.4, 404, 40, SKIN);
  inkShape(c, SKIN, 9, () => { c.ellipse(cx + turn, hy, HWID / 2, HHT / 2, 0, 0, Math.PI * 2); });
  c.save();
  c.globalAlpha = 0.32 + night * 0.18;
  c.fillStyle = SKIN_SH;
  c.beginPath();
  c.ellipse(cx + turn - HWID * 0.20, hy + HHT * 0.26, HWID * 0.24, HHT * 0.22, -0.35, 0, Math.PI * 2);
  c.fill();
  c.restore();

  // cap: rust dome + brim + teal band (the sweeper silhouette)
  inkShape(c, CAP, 7, () => { c.ellipse(cx + turn, hy - HHT * 0.26, HWID * 0.47, HHT * 0.38, 0, Math.PI, Math.PI * 2); });
  inkShape(c, "#a9532c", 6, () => { rrect(c, cx + turn - HWID * 0.50, hy - HHT * 0.36, HWID * 1.0, 26, 10); });
  inkShape(c, OVER, 5, () => { rrect(c, cx + turn - HWID * 0.33, hy - HHT * 0.40, HWID * 0.66, 16, 7); });

  // eyes on the head's middle line (0.32 W apart), ink dots + shine; blink squashes them
  const eyeDX = HWID * 0.16;
  const eyeY = hy + 4;
  const er = 23;
  const open = clamp(1 - p.blink, 0.09, 1);
  [-1, 1].forEach((s) => {
    const ex = cx + turn + s * eyeDX;
    c.save();
    c.translate(ex, eyeY);
    c.scale(1, open);
    c.fillStyle = INK;
    c.beginPath();
    c.arc(0, 0, er, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#ffffff";
    c.beginPath();
    c.arc(-er * 0.34, -er * 0.38, er * 0.32, 0, Math.PI * 2);
    c.fill();
    c.restore();
  });
  // brows (flat = deadpan, raised when smiling)
  const browY = eyeY - 50 - p.smile * 9;
  c.strokeStyle = INK;
  c.lineWidth = 8;
  [-1, 1].forEach((s) => {
    c.beginPath();
    c.moveTo(cx + turn + s * (eyeDX - 24), browY + 6);
    c.lineTo(cx + turn + s * (eyeDX + 24), browY - p.smile * 4);
    c.stroke();
  });
  // mouth
  c.strokeStyle = INK;
  c.lineWidth = 7;
  c.beginPath();
  if (p.smile > 0.5) {
    c.arc(cx + turn, eyeY + 56, 30, 0.12 * Math.PI, 0.88 * Math.PI);
  } else {
    c.moveTo(cx + turn - 20, eyeY + 74);
    c.lineTo(cx + turn + 20, eyeY + 74);
  }
  c.stroke();
  if (mini) {
    // minis keep the same face, just a smaller card
  }
};

/** camera-facing card, lit by the scene light (cardshade: no emissive) */
const Card: React.FC<{ h: number; pose: Pose; night: number; mini?: boolean; flip?: number }> = ({ h, pose, night, mini, flip = 0 }) => {
  const mesh = useRef<THREE.Mesh>(null);
  const tex = useMemo(() => {
    const cv = mk();
    drawToon(cv.getContext("2d")!, pose, night, mini);   // draw at mount so stills never show a blank card
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 2;
    return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.35, roughness: 0.92, metalness: 0, side: THREE.DoubleSide }), [tex]);
  const geo = useMemo(() => new THREE.PlaneGeometry(h * 0.6, h), [h]);
  useFrame(({ camera }) => {
    const cv = tex.image as HTMLCanvasElement;
    const c = cv.getContext("2d")!;
    drawToon(c, pose, night, mini);
    tex.needsUpdate = true;
    const m = mesh.current;
    if (m) {
      m.quaternion.copy(camera.quaternion);
      if (flip) m.rotateY(flip);
    }
  });
  return <mesh ref={mesh} geometry={geo} material={mat} position={[0, SOLE / DH * h - h * 0.5, 0]} />;
};

/** long fake ground shadow along the low sun, offset away from it */
const LongShadow: React.FC<{ w: number; o: number; rot?: number }> = ({ w, o, rot = -0.5 }) => {
  const tex = useMemo(() => {
    const cv = mk();
    const c = cv.getContext("2d")!;
    const g = c.createRadialGradient(300, 500, 8, 300, 500, 290);
    g.addColorStop(0, "rgba(0,0,0,0.85)");
    g.addColorStop(0.55, "rgba(0,0,0,0.42)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, DW, DH);
    const t = new THREE.CanvasTexture(cv);
    return t;
  }, []);
  return (
    <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, rot]} scale={[w * 2.9, w * 1.1, 1]}>
      <planeGeometry args={[0.62, 0.62]} />
      <meshBasicMaterial map={tex} transparent opacity={o} depthWrite={false} color="#000000" />
    </mesh>
  );
};

/** the lead: hovering sweeper, now a 2D card in the 3D world */
export const Robot: React.FC<{ frame: number; env: Env }> = ({ frame, env }) => {
  const r = robotAt(frame);
  const bob = Math.sin(frame * 0.09) * 5 + Math.sin(frame * 0.21) * 2;   // design px
  const next = robotAt(Math.min(frame + 1, 1799));
  const speed = Math.hypot(next.x - r.x, next.z - r.z) * 30;
  const moving = smoother(clamp(speed / 0.02, 0, 1));
  return (
    <group position={[r.x, 0, r.z]} rotation={[0, r.ry, 0]}>
      <Card
        h={0.88}
        night={env.night}
        pose={{
          stride: Math.sin(frame * 0.34) * moving,
          armL: r.armA,
          armR: r.armB,
          lean: -r.lean * 40 + 6,
          headTurn: r.eye - 1,
          blink: blinkAt(frame),
          sweep: sweepAt(frame) * clamp(r.broom, 0, 1),
          seed: r.seed > 0.5,
          smile: 0,
          bob,
        }}
      />
      <LongShadow w={0.9} o={0.34} rot={-0.55} />
      {env.night > 0.4 ? <pointLight position={[0, 0.3, 0]} color="#8fc7ff" intensity={env.night * 2.1} distance={7.5} decay={1.6} /> : null}
    </group>
  );
};

/** extras that show up once the city turns green */
export const LilRobot: React.FC<{ env: Env; frame: number; x: number; z: number; ry: number; delay: number; k: number }> = ({ env, frame, x, z, ry, delay, k }) => {
  const show = clamp((env.robots - delay) / 0.35, 0, 1);
  if (show <= 0.02) return null;
  const planting = frame > 1560 + k * 12;
  return (
    <group position={[x, 0, z]} rotation={[0, ry, 0]} scale={[show, show, show]}>
      <Card
        h={0.78}
        mini
        night={env.night}
        pose={{
          stride: Math.sin((frame + k * 9) * 0.3) * 0.35,
          armL: planting ? 0.5 : 0.35,
          armR: planting ? 1.35 : 0.5,
          lean: planting ? 7 : 3,
          headTurn: 0.2,
          blink: blinkAt(frame + k * 7),
          sweep: planting ? 0 : 0.5,
          seed: !planting,
          smile: 0.6,
          bob: Math.sin(frame * 0.1 + k) * 4,
        }}
      />
      <LongShadow w={0.9} o={0.3 * show} rot={-0.5} />
    </group>
  );
};
