// story.ts — SHOT PLAN "Si Penyapu" (The Little Sweeper).
// Kartun 3D 1 menit (1800 frame @30fps, 1080x1920, 12 adegan x 150 frame).
// Cerita orisinal tanpa dialog dan tanpa teks di layar (aturan skill
// cartoon-3d-short: tidak ada caption / label / title card di video).
//
// Genre: 3D cartoon story short (acuan gaya dipelajari secara privat;
// cerita, karakter, dan audio SELURUHNYA milik kita sendiri).
//
// Premis: di kota beton yang kelabu, seorang robot penyapu kecil
// menemukan satu biji hijau, menanamnya di celah trotoar, lalu hujan,
// tunas, pohon, dan warna kembali ke kota.

export const FPS = 30;
export const TOTAL = 1800;
export const SCENE = 150;
export const NPHASE = 13; // 12 adegan + kunci kamera akhir

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smoother = (t: number) => {
  const x = clamp(t, 0, 1);
  return x * x * x * (x * (x * 6 - 15) + 10);
};
export const smooth = (t: number) => {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
};

/* Keadaan dunia per fase (diinterpolasi halus antar kunci). */
export type Env = {
  skyTop: string;
  skyMid: string;
  skyBot: string;
  amb: number;
  ambCol: string;
  hem: number;
  sun: number;
  sunCol: string;
  sunPos: [number, number, number];
  fog: number;
  fogCol: string;
  fogNear: number;
  fogFar: number;
  rain: number;
  star: number;
  night: number;
  green: number;
  tree: number;
  sprout: number;
  warm: number;
  bird: number;
  robots: number;
};

const E = (o: Partial<Env>): Env => ({
  skyTop: "#8ea3b8",
  skyMid: "#b6c3cd",
  skyBot: "#d8dbd5",
  amb: 0.55,
  ambCol: "#dfe6ee",
  hem: 0.6,
  sun: 0.75,
  sunCol: "#f2f0e6",
  sunPos: [4, 9, 3],
  fog: 1,
  fogCol: "#c9d2d6",
  fogNear: 16,
  fogFar: 60,
  rain: 0,
  star: 0,
  night: 0,
  green: 0,
  tree: 0,
  sprout: 0,
  warm: 0.05,
  bird: 0,
  robots: 0,
  ...o,
});

export const PHASES: Env[] = [
  E({}),
  E({ skyBot: "#dcded8", sun: 0.8 }),
  E({ skyTop: "#93a8bc", sun: 0.78, warm: 0.08 }),
  E({ skyTop: "#8496ab", skyBot: "#d2d3cc", amb: 0.5, sun: 0.6, warm: 0.12 }),
  E({
    skyTop: "#4d5a78", skyMid: "#8a7580", skyBot: "#c69270",
    amb: 0.4, ambCol: "#cec4d8", hem: 0.5, sun: 0.32, sunCol: "#ffb070",
    sunPos: [-6, 1.6, -8], fog: 1, fogCol: "#7d7286", fogNear: 14, fogFar: 55,
    night: 0.45, star: 0.15, warm: 0.2,
  }),
  E({
    skyTop: "#242c3c", skyMid: "#3a4356", skyBot: "#57616e",
    amb: 0.3, ambCol: "#b4c4e4", hem: 0.44, sun: 0.12, sunCol: "#9fb4d8",
    sunPos: [-6, 2.5, -8], fogCol: "#4a5462", fogNear: 12, fogFar: 45,
    rain: 1, star: 0.25, night: 1, sprout: 0.18, warm: 0.05,
  }),
  E({
    skyTop: "#6b80a8", skyMid: "#c2a091", skyBot: "#f2c896",
    amb: 0.42, ambCol: "#e8d6c0", hem: 0.5, sun: 0.85, sunCol: "#ffcf94",
    sunPos: [-5, 3.2, -9], fogCol: "#c3a894", fogNear: 14, fogFar: 55,
    rain: 0.35, night: 0.25, sprout: 0.5, tree: 0.1, warm: 0.5,
  }),
  E({
    skyTop: "#5d9bd6", skyMid: "#a8cbe8", skyBot: "#e8dfbc",
    amb: 0.52, ambCol: "#e8f0f8", hem: 0.6, sun: 1.05, sunCol: "#ffeec8",
    sunPos: [-3, 6.5, -6], fogCol: "#cfe0ea", fogNear: 16, fogFar: 60,
    tree: 0.6, sprout: 1, green: 0.2, bird: 0.4, warm: 0.7,
  }),
  E({
    skyTop: "#4f92d8", skyMid: "#a6ccee", skyBot: "#e2e8cc",
    amb: 0.55, hem: 0.65, sun: 1.1, sunCol: "#fff4d8", sunPos: [2, 7.5, -5],
    fog: 0.85, fogCol: "#d6e4ee", fogNear: 18, fogFar: 66,
    tree: 1, sprout: 1, green: 0.7, bird: 0.75, warm: 0.75,
  }),
  E({
    skyTop: "#4d90d6", skyMid: "#a6ccee", skyBot: "#e6ebd0",
    sun: 1.12, sunPos: [3, 7.5, -5], tree: 1, sprout: 1, green: 1, bird: 1, warm: 0.8,
  }),
  E({
    skyTop: "#5292d4", skyMid: "#abcfec", skyBot: "#e8eccf",
    sun: 1.1, tree: 1, sprout: 1, green: 1, bird: 1, warm: 0.82, robots: 1,
  }),
  E({
    skyTop: "#5c8fd2", skyMid: "#eeb078", skyBot: "#ffdc9e",
    amb: 0.48, ambCol: "#ffe6c8", hem: 0.55, sun: 1.0, sunCol: "#ffb268",
    sunPos: [-6.5, 3.4, -7], fogCol: "#e8bf94", fogNear: 15, fogFar: 60,
    tree: 1, sprout: 1, green: 1, bird: 1, warm: 1, robots: 1,
  }),
  E({
    skyTop: "#5c8fd2", skyMid: "#eeb078", skyBot: "#ffdc9e",
    amb: 0.46, ambCol: "#ffe6c8", hem: 0.5, sun: 0.95, sunCol: "#ffa85c",
    sunPos: [-7, 3.0, -7], fogCol: "#e8bf94", fogNear: 15, fogFar: 60,
    tree: 1, sprout: 1, green: 1, bird: 1, warm: 1, robots: 1,
  }),
];

const mixHex = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const c = pa.map((v, i) => Math.round(lerp(v, pb[i], t)));
  return "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");
};

export const envAt = (frame: number): Env => {
  const s = clamp(frame, 0, TOTAL - 1) / SCENE;
  const i = clamp(Math.floor(s), 0, NPHASE - 1);
  const j = clamp(i + 1, 0, NPHASE - 1);
  const t = smoother(s - i);
  const A = PHASES[i];
  const B = PHASES[j];
  if (i === j || t === 0) return A;
  return {
    skyTop: mixHex(A.skyTop, B.skyTop, t),
    skyMid: mixHex(A.skyMid, B.skyMid, t),
    skyBot: mixHex(A.skyBot, B.skyBot, t),
    amb: lerp(A.amb, B.amb, t),
    ambCol: mixHex(A.ambCol, B.ambCol, t),
    hem: lerp(A.hem, B.hem, t),
    sun: lerp(A.sun, B.sun, t),
    sunCol: mixHex(A.sunCol, B.sunCol, t),
    sunPos: [
      lerp(A.sunPos[0], B.sunPos[0], t),
      lerp(A.sunPos[1], B.sunPos[1], t),
      lerp(A.sunPos[2], B.sunPos[2], t),
    ],
    fog: lerp(A.fog, B.fog, t),
    fogCol: mixHex(A.fogCol, B.fogCol, t),
    fogNear: lerp(A.fogNear, B.fogNear, t),
    fogFar: lerp(A.fogFar, B.fogFar, t),
    rain: lerp(A.rain, B.rain, t),
    star: lerp(A.star, B.star, t),
    night: lerp(A.night, B.night, t),
    green: lerp(A.green, B.green, t),
    tree: lerp(A.tree, B.tree, t),
    sprout: lerp(A.sprout, B.sprout, t),
    warm: lerp(A.warm, B.warm, t),
    bird: lerp(A.bird, B.bird, t),
    robots: lerp(A.robots, B.robots, t),
  };
};

/* ------------------------------------------------------------------ */
/* Editing style: CUT CEPAT. 42 shot hard-cut (~1,4 dtk per shot), tiap */
/* shot kameranya SELALU bergerak; sesekali dutch roll + shake pada     */
/* impact. Rasa "gaya editing" padat, bukan adegan statis 5 detik.      */
/* ------------------------------------------------------------------ */

/* [from,to, px,py,pz, lx,ly,lz, fov0,fov1, push,lat,vert, roll,shake] */
export type ShotRow = [number, number, number, number, number, number, number, number, number, number, number, number, number, number, number];

export const SHOTROWS: ShotRow[] = [
  [0, 44, 6.5, 4.0, 9.5, -0.2, 1.6, -2.6, 62, 56, 0.16, 0.06, 0.02, 0, 0.1],
  [45, 95, 2.9, 1.3, 2.6, 1.1, 0.62, -0.1, 52, 47, 0.13, 0.07, 0.0, 0, 0.12],
  [96, 140, 2.2, 0.85, 1.9, 0.95, 0.45, -0.1, 48, 44, 0.12, 0.04, -0.02, 0, 0.1],
  [141, 176, 1.75, 1.25, 1.55, 0.5, 0.66, -0.15, 44, 40, 0.1, 0.0, 0.0, -1.6, 0.08],
  [177, 216, 2.0, 0.8, 2.0, 0.5, 0.4, -0.15, 46, 42, 0.12, 0.03, -0.02, 1.8, 0.06],
  [217, 256, 1.65, 1.35, 1.7, 0.48, 0.6, -0.15, 44, 40, 0.12, 0.02, 0.0, -2.2, 0.1],
  [257, 296, 1.9, 0.7, 1.5, 0.55, 0.35, -0.15, 42, 36, 0.13, -0.02, 0.0, 2.4, 0.06],
  [297, 336, 1.35, 1.45, 0.95, 0.47, 0.72, -0.18, 40, 36, 0.18, 0.0, 0.0, -3.0, 0.14],
  [337, 380, 1.9, 0.5, 1.9, 0.6, 0.25, -0.1, 44, 40, 0.14, 0.03, 0.02, 0, 0.24],
  [381, 420, 1.55, 0.8, 1.35, 0.75, 0.26, -0.15, 42, 36, 0.14, 0.0, 0.0, 1.2, 0.06],
  [421, 465, 1.9, 0.5, 2.1, 0.32, 0.62, -0.12, 48, 54, 0.1, 0.0, 0.12, -3.4, 0.08],
  [466, 505, 4.6, 1.9, 5.2, 0.3, 0.9, -0.6, 56, 52, 0.14, -0.06, 0.0, 0, 0.1],
  [506, 545, -1.3, 0.95, 0.6, -0.35, 0.05, -0.35, 30, 26, 0.18, 0.0, 0.0, 2.8, 0.05],
  [546, 590, 1.35, 1.0, 2.2, -0.1, 0.6, -0.2, 50, 46, 0.16, 0.05, 0.0, -1.8, 0.12],
  [591, 635, 0.55, 0.8, 1.2, -0.6, 0.32, -0.3, 44, 40, 0.14, 0.0, 0.0, -2.5, 0.22],
  [636, 676, -2.55, 1.0, 0.95, -0.7, 0.28, -0.3, 46, 42, 0.14, 0.0, 0.0, 1.6, 0.3],
  [677, 720, -2.8, 1.9, 4.2, -1.1, 1.1, -0.6, 56, 52, 0.15, 0.0, 0.06, 0, 0.1],
  [721, 760, -2.5, 1.0, 3.0, -1.32, 0.5, -0.3, 48, 44, 0.14, -0.04, 0.0, 1.4, 0.06],
  [761, 800, -2.05, 0.95, 1.6, -1.3, 0.58, -0.2, 40, 34, 0.16, 0.0, 0.0, -2.0, 0.08],
  [801, 845, 1.8, 3.0, 5.0, -0.8, 1.4, -1.2, 58, 54, 0.16, -0.14, 0.0, 0, 0.14],
  [846, 885, -0.15, 0.9, 0.75, -0.45, 0.06, -0.35, 30, 26, 0.18, 0.0, -0.02, 2.2, 0.16],
  [886, 925, -2.35, 1.1, 2.5, -1.3, 0.62, -0.2, 44, 40, 0.13, 0.05, 0.0, -1.4, 0.1],
  [926, 965, -4.6, 1.6, 6.2, -1.0, 1.2, -1.3, 56, 58, 0.05, 0.1, 0.08, 0, 0.08],
  [966, 1005, -2.6, 0.9, 1.9, -0.6, 0.7, -0.4, 48, 44, 0.14, 0.0, 0.03, -2.4, 0.07],
  [1006, 1050, -2.3, 1.05, 2.0, -1.35, 0.55, -0.2, 42, 39, 0.13, 0.0, 0.02, 2.0, 0.06],
  [1051, 1090, -3.1, 1.5, 3.8, -0.5, 1.25, -0.9, 50, 47, 0.15, 0.04, 0.06, 0, 0.1],
  [1091, 1130, -3.9, 1.6, 5.0, -0.5, 1.7, -1.0, 52, 56, 0.08, 0.0, 0.22, 0, 0.1],
  [1131, 1175, -3.4, 1.2, 3.6, -0.4, 2.6, -0.9, 56, 52, 0.12, 0.0, 0.14, 1.6, 0.08],
  [1176, 1215, -2.5, 1.5, 1.0, -1.0, 1.2, -0.5, 40, 36, 0.14, 0.03, 0.0, -2.2, 0.08],
  [1216, 1255, -4.0, 2.9, 3.2, -0.5, 3.1, -0.7, 30, 26, 0.15, 0.04, 0.06, 0, 0.06],
  [1256, 1300, -2.6, 1.35, 4.4, -1.1, 0.5, -0.7, 56, 52, 0.06, 0.34, 0.0, 0, 0.16],
  [1301, 1340, -1.35, 0.6, 1.5, -0.75, 0.25, -0.45, 30, 26, 0.17, 0.0, 0.0, 1.8, 0.06],
  [1341, 1380, -4.4, 1.9, 3.6, -7.2, 2.4, -2.0, 52, 48, 0.12, 0.06, 0.0, 0, 0.1],
  [1381, 1420, -2.6, 1.55, 3.4, -1.4, 0.85, -0.1, 48, 44, 0.14, 0.0, 0.1, -2.6, 0.26],
  [1421, 1465, -2.3, 1.05, 2.3, -1.38, 0.66, -0.15, 44, 40, 0.15, 0.04, 0.0, 2.4, 0.1],
  [1466, 1505, -4.0, 2.9, 5.0, -0.4, 2.5, -0.8, 54, 50, 0.13, 0.0, 0.06, 0, 0.12],
  [1506, 1550, -10.0, 3.9, 11.8, 0.2, 1.7, -2.6, 62, 58, 0.12, 0.1, 0.0, 0, 0.1],
  [1551, 1590, -5.6, 1.5, 0.3, -4.4, 0.55, -1.2, 46, 42, 0.14, -0.06, 0.0, -1.8, 0.1],
  [1591, 1635, -11.0, 4.3, 13.6, 0.0, 1.9, -2.4, 58, 54, 0.14, 0.1, 0.0, 0, 0.1],
  [1636, 1685, -2.9, 1.05, 2.6, -1.4, 0.5, -0.2, 46, 42, 0.14, 0.0, 0.0, 1.6, 0.05],
  [1686, 1745, -12.2, 5.0, 15.3, 0.0, 1.9, -2.4, 54, 50, 0.14, 0.08, 0.0, 0, 0.1],
  [1746, 1799, -8.6, 2.9, 10.4, -0.5, 1.9, -1.9, 50, 45, 0.16, -0.05, 0.05, -1.2, 0.07],

];

export type ShotCam = {
  pos: [number, number, number];
  look: [number, number, number];
  fov: number;
  roll: number;
  shake: number;
  index: number;
  t: number;
};

const norm = (v: [number, number, number]): [number, number, number] => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};

/** Kamera pada frame absolut: hard cut antar shot + gerak halus di dalam shot. */
export const shotAt = (frame: number): ShotCam => {
  const f = clamp(frame, 0, TOTAL - 1);
  let idx = 0;
  for (let i = 0; i < SHOTROWS.length; i++) if (SHOTROWS[i][0] <= f) idx = i;
  const r = SHOTROWS[idx];
  const t = smoother((f - r[0]) / Math.max(1, r[1] - r[0]));
  const pos: [number, number, number] = [r[2], r[3], r[4]];
  const look: [number, number, number] = [r[5], r[6], r[7]];
  const dir = norm([look[0] - pos[0], look[1] - pos[1], look[2] - pos[2]]);
  const dist = Math.hypot(look[0] - pos[0], look[1] - pos[1], look[2] - pos[2]);
  const lat = norm([dir[2], 0, -dir[0]]);
  const amt = t * dist;
  const end: [number, number, number] = [
    pos[0] + dir[0] * amt * r[10] + lat[0] * amt * r[11],
    pos[1] + dir[1] * amt * r[10] + amt * r[12],
    pos[2] + dir[2] * amt * r[10] + lat[2] * amt * r[11],
  ];
  const elook: [number, number, number] = [
    look[0] + dir[0] * amt * r[10] * 0.3,
    look[1] + dir[1] * amt * r[10] * 0.3 + amt * r[12] * 0.3,
    look[2] + dir[2] * amt * r[10] * 0.3,
  ];
  return {
    pos: end,
    look: elook,
    fov: lerp(r[8], r[9], t),
    roll: r[13],
    shake: r[14],
    index: idx,
    t,
  };
};

export const CUTS: number[] = SHOTROWS.map((r) => r[0]);

/** 1 pada frame cut, 0,55 pada frame sesudahnya, 0 lainnya. */
export const isCut = (frame: number): number => {
  for (const c of CUTS) {
    if (frame === c) return 1;
    if (frame === c + 1) return 0.55;
  }
  return 0;
};

/* Posisi penting. */
export const SEED_SPOT: [number, number, number] = [0.62, 0.06, -0.12];
export const CRACK: [number, number, number] = [-0.35, 0, -0.35];
export const TREE_SPOT: [number, number, number] = [-0.35, 0, -0.42];

/* Robot: keyframe pose (x,y,z = pusat badan; dasar melayang 0.55). */
export type RKey = {
  f: number;
  x: number; y: number; z: number;
  ry: number;
  tilt: number;
  armA: number; armB: number;
  elbA: number; elbB: number;
  eye: number;
  seed: number;
  broom: number;
  lean: number;
};

const K = (o: Partial<RKey> & { f: number }): RKey => ({
  x: 0, y: 0.55, z: -0.1, ry: -0.9, tilt: 0.1,
  armA: 0.5, armB: 0.5, elbA: 0.4, elbB: 0.4,
  eye: 1, seed: 0, broom: 0, lean: 0,
  ...o,
});

export const RKEYS: RKey[] = [
  K({ f: 0, x: 1.75, y: 0.56, z: -0.12, ry: -1.5, tilt: 0.14, armA: 0.30, armB: 1.05, elbA: 0.30, elbB: 0.20, broom: 1 }),
  K({ f: 90, x: 0.9, y: 0.54, z: -0.12, ry: -1.42, tilt: 0.16, armA: 0.28, armB: 1.02, elbA: 0.28, elbB: 0.18, broom: 1 }),
  K({ f: 149, x: 0.42, y: 0.55, z: -0.12, ry: -1.25, tilt: 0.18, armA: 0.26, armB: 1.0, elbA: 0.26, elbB: 0.16, broom: 1 }),
  K({ f: 176, x: 0.4, y: 0.54, z: -0.12, ry: -1.0, tilt: 0.24, armA: 0.24, armB: 0.8, elbA: 0.24, elbB: 0.16, broom: 1 }),
  K({ f: 216, x: 0.44, y: 0.52, z: -0.12, ry: -0.92, tilt: 0.34, armA: 0.22, armB: 0.5, elbA: 0.22, elbB: 0.18, broom: 0.55, eye: 1.1 }),
  K({ f: 256, x: 0.5, y: 0.5, z: -0.12, ry: -0.9, tilt: 0.36, armA: 0.20, armB: 0.4, elbA: 0.20, elbB: 0.20, broom: 0.2, eye: 1.18 }),
  K({ f: 296, x: 0.5, y: 0.5, z: -0.12, ry: -0.9, tilt: 0.36, armA: 0.20, armB: 0.4, elbA: 0.20, elbB: 0.20, broom: 0, eye: 1.18 }),
  K({ f: 336, x: 0.5, y: 0.50, z: -0.12, ry: -0.9, tilt: 0.38, armA: 0.20, armB: 0.38, elbA: 0.20, elbB: 0.22, broom: 0, eye: 1.30 }),
  K({ f: 360, x: 0.36, y: 0.5, z: -0.12, ry: -0.88, tilt: 0.36, armA: 0.18, armB: 0.32, elbA: 0.18, elbB: 0.18, broom: 0, eye: 1.2 }),
  K({ f: 381, x: 0.30, y: 0.5, z: -0.12, ry: -0.86, tilt: 0.34, armA: 0.18, armB: 0.36, elbA: 0.18, elbB: 0.22, seed: 1, eye: 1.24 }),
  K({ f: 430, x: 0.30, y: 0.64, z: -0.12, ry: -0.7, tilt: -0.06, armA: 0.35, armB: 2.35, elbA: 0.35, elbB: 0.12, seed: 1, eye: 1.4 }),
  K({ f: 466, x: 0.30, y: 0.64, z: -0.12, ry: -0.6, tilt: 0.0, armA: 0.35, armB: 2.45, elbA: 0.35, elbB: 0.10, seed: 1, eye: 1.36 }),
  K({ f: 506, x: 0.28, y: 0.56, z: -0.10, ry: -0.3, tilt: 0.16, armA: 0.25, armB: 1.7, elbA: 0.25, elbB: 0.25, seed: 1, eye: 1.2, lean: 0.05 }),
  K({ f: 546, x: -0.16, y: 0.58, z: -0.10, ry: -0.10, tilt: 0.24, armA: 0.24, armB: 1.4, elbA: 0.24, elbB: 0.25, seed: 1, eye: 1.2, lean: 0.08 }),
  K({ f: 591, x: -0.72, y: 0.52, z: -0.05, ry: 0.08, tilt: 0.34, armA: 0.20, armB: 0.70, elbA: 0.20, elbB: 0.30, seed: 1, lean: 0.10 }),
  K({ f: 610, x: -0.78, y: 0.48, z: -0.08, ry: 0.08, tilt: 0.40, armA: 0.18, armB: 0.42, elbA: 0.18, elbB: 0.42, seed: 1, lean: 0.16 }),
  K({ f: 625, x: -0.78, y: 0.48, z: -0.08, ry: 0.08, tilt: 0.40, armA: 0.18, armB: 0.55, elbA: 0.18, elbB: 0.30, seed: 0, lean: 0.16 }),
  K({ f: 641, x: -0.78, y: 0.46, z: -0.08, ry: 0.08, tilt: 0.42, armA: 0.16, armB: 0.38, elbA: 0.16, elbB: 0.40, lean: 0.18 }),
  K({ f: 656, x: -0.78, y: 0.46, z: -0.08, ry: 0.08, tilt: 0.42, armA: 0.16, armB: 0.52, elbA: 0.16, elbB: 0.28, lean: 0.18 }),
  K({ f: 676, x: -0.82, y: 0.55, z: -0.08, ry: 0.10, tilt: 0.20, armA: 0.22, armB: 0.40, elbA: 0.22, elbB: 0.25, lean: 0 }),
  K({ f: 700, x: -1.20, y: 0.50, z: -0.02, ry: 0.42, tilt: 0.20, armA: 0.22, armB: 0.30, elbA: 0.22, elbB: 0.35 }),
  K({ f: 760, x: -1.32, y: 0.46, z: -0.02, ry: 0.44, tilt: 0.14, armA: 0.20, armB: 0.26, elbA: 0.20, elbB: 0.32, eye: 0.95 }),
  K({ f: 800, x: -1.32, y: 0.45, z: -0.02, ry: 0.44, tilt: 0.10, armA: 0.20, armB: 0.26, elbA: 0.20, elbB: 0.30, eye: 1.02 }),
  K({ f: 845, x: -1.32, y: 0.5, z: -0.02, ry: 0.4, tilt: -0.22, armA: 0.55, armB: 0.55, elbA: 0.55, elbB: 0.55, eye: 1.2 }),
  K({ f: 905, x: -1.32, y: 0.52, z: -0.02, ry: 0.36, tilt: -0.30, armA: 0.62, armB: 0.62, elbA: 0.58, elbB: 0.58, eye: 1.15 }),
  K({ f: 945, x: -1.30, y: 0.5, z: -0.02, ry: 0.38, tilt: -0.14, armA: 0.45, armB: 0.45, elbA: 0.45, elbB: 0.45, eye: 1.1 }),
  K({ f: 985, x: -1.28, y: 0.5, z: -0.02, ry: 0.34, tilt: 0.22, armA: 0.25, armB: 0.34, elbA: 0.25, elbB: 0.28, eye: 1.25 }),
  K({ f: 1035, x: -1.35, y: 0.53, z: -0.06, ry: 0.30, tilt: 0.12, armA: 0.22, armB: 0.30, elbA: 0.22, elbB: 0.25, eye: 1.3 }),
  K({ f: 1090, x: -1.40, y: 0.55, z: -0.06, ry: 0.30, tilt: -0.04, armA: 0.22, armB: 0.28, elbA: 0.22, elbB: 0.25, eye: 1.32 }),
  K({ f: 1140, x: -1.55, y: 0.56, z: -0.04, ry: 0.28, tilt: -0.26, armA: 0.24, armB: 0.32, elbA: 0.24, elbB: 0.26, eye: 1.42 }),
  K({ f: 1199, x: -1.55, y: 0.6, z: -0.04, ry: 0.30, tilt: -0.34, armA: 0.26, armB: 0.36, elbA: 0.26, elbB: 0.28, eye: 1.38 }),
  K({ f: 1250, x: -1.45, y: 0.56, z: -0.02, ry: 0.75, tilt: 0.08, armA: 0.24, armB: 0.40, elbA: 0.24, elbB: 0.30, eye: 1.2 }),
  K({ f: 1340, x: -1.40, y: 0.55, z: -0.02, ry: 0.60, tilt: 0.12, armA: 0.24, armB: 0.44, elbA: 0.24, elbB: 0.30, eye: 1.22 }),
  K({ f: 1390, x: -1.38, y: 0.62, z: -0.02, ry: 0.20, tilt: -0.16, armA: 2.55, armB: 2.60, elbA: 0.10, elbB: 0.10, eye: 1.45 }),
  K({ f: 1428, x: -1.38, y: 0.80, z: -0.02, ry: -0.5, tilt: -0.20, armA: 2.65, armB: 2.70, elbA: 0.08, elbB: 0.08, eye: 1.5 }),
  K({ f: 1458, x: -1.38, y: 0.58, z: -0.02, ry: 0.5, tilt: -0.12, armA: 2.30, armB: 2.35, elbA: 0.12, elbB: 0.12, eye: 1.4 }),
  K({ f: 1490, x: -1.35, y: 0.55, z: -0.02, ry: 0.30, tilt: 0.04, armA: 0.45, armB: 0.50, elbA: 0.35, elbB: 0.35, eye: 1.3 }),
  K({ f: 1560, x: -1.35, y: 0.52, z: -0.02, ry: 0.20, tilt: 0.10, armA: 0.28, armB: 0.34, elbA: 0.25, elbB: 0.28, eye: 1.2 }),
  K({ f: 1649, x: -1.35, y: 0.50, z: -0.02, ry: 0.22, tilt: 0.12, armA: 0.24, armB: 0.30, elbA: 0.22, elbB: 0.26, eye: 1.1 }),
  K({ f: 1700, x: -1.38, y: 0.46, z: -0.02, ry: 0.26, tilt: 0.18, armA: 0.20, armB: 0.26, elbA: 0.20, elbB: 0.24, eye: 0.95 }),
  K({ f: 1799, x: -1.40, y: 0.42, z: -0.02, ry: 0.30, tilt: 0.20, armA: 0.16, armB: 0.20, elbA: 0.18, elbB: 0.20, eye: 0.72 }),
];

export const robotAt = (frame: number): RKey => {
  const f = clamp(frame, 0, TOTAL - 1);
  let i = 0;
  for (let k = 0; k < RKEYS.length; k++) if (RKEYS[k].f <= f) i = k;
  const A = RKEYS[i];
  const B = RKEYS[Math.min(i + 1, RKEYS.length - 1)];
  if (A === B) return A;
  const t = smoother((f - A.f) / Math.max(1, B.f - A.f));
  return {
    f,
    x: lerp(A.x, B.x, t), y: lerp(A.y, B.y, t), z: lerp(A.z, B.z, t),
    ry: lerp(A.ry, B.ry, t), tilt: lerp(A.tilt, B.tilt, t),
    armA: lerp(A.armA, B.armA, t), armB: lerp(A.armB, B.armB, t),
    elbA: lerp(A.elbA, B.elbA, t), elbB: lerp(A.elbB, B.elbB, t),
    eye: lerp(A.eye, B.eye, t), seed: lerp(A.seed, B.seed, t),
    broom: lerp(A.broom, B.broom, t), lean: lerp(A.lean, B.lean, t),
  };
};

export const BLINKS = [
  38, 74, 121, 186, 233, 297, 341, 388, 431, 486, 523, 578, 641, 703, 758, 821,
  869, 918, 967, 1022, 1081, 1136, 1194, 1247, 1302, 1361, 1418, 1471, 1523,
  1578, 1636, 1692, 1748, 1786,
];

export const blinkAt = (frame: number): number => {
  let blink = 0;
  for (const b of BLINKS) {
    const d = frame - b;
    if (d >= -1 && d <= 5) blink = Math.max(blink, d < 2 ? d / 2 : (5 - d) / 3);
  }
  return clamp(blink, 0, 1);
};

export const sweepAt = (frame: number) => Math.sin(frame * 0.55 * 0.14);
