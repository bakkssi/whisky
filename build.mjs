// node build.mjs  →  index.html (GitHub Pages에 그대로 올리면 되는 단일 파일)
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "./kit/iso-kit.mjs";
import * as G from "./kit/lathe.mjs";
import { tubePieces, tubeSvg } from "./kit/tube.mjs";
import { WHISKIES, GRAINS, GROUPS } from "./data.mjs";
import { BRANDS, CATEGORIES, SERVES } from "./brands.mjs";
import { buildBrands } from "./fig-brands.mjs";
import { buildServe } from "./fig-serve.mjs";
import { buildMap } from "./fig-map.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const WIDTH = 960;
const HEIGHT = 560;

// ── 세계 배치 (단위 ≈ 1px, x·y 바닥, z 위) ─────────────────────────────
const PLATE = { x: -205, y: -80, w: 410, d: 148, r: 10 };
const PLATE_H = 12;
const FOOT_H = 5;

const RACK = { x: -196, y: -58, w: 74, d: 26, r: 3 };
const RACK_H = 6;
const BIN_R = 5.7;
const BIN_Z = RACK_H + 4;
const BIN_H = 66; // 100% 높이
const BINS = [-187, -172.5, -158, -143.5, -129].map((x) => [x, -44]);
const BOARD = { x: -197, y: -63, w: 76, d: 4, r: 1 };
const BOARD_H = 88;

const KILN = { x: -112, y: -60, w: 30, d: 30, r: 1.5 };
const KILN_H = 36;

const DIAL = [-100, 10];
const DIAL_R = 15;
const DIAL_Z = 26;
const DIAL_H = 6;
const DIAL_TOP = DIAL_Z + DIAL_H;
const PEAT_MAX = 60;
const SWEEP = Math.PI * 1.5;
const SWEEP_FROM = -Math.PI * 0.75;

const COLUMN = [-48, -46];
const COLUMN_R = 9;
const COLUMN_TOP = 128;
const COLUMN_COND = [-48, -70];

const STILL_Y = -38;
const STILLS = [-6, 42, 90];
const COND_DX = 23;
const NECK_TOP = 58;

const CASK_O = [124, 6, 30];
const CASK_L = 52;
const caskR = (s) => 18 + 3.2 * Math.sin((Math.PI * s) / CASK_L);
const caskSlope = (s) => 3.2 * (Math.PI / CASK_L) * Math.cos((Math.PI * s) / CASK_L);

const GLASS = [38, 40];
const JAR = [92, 44];
const JAR_R = 7.5;
const JAR_H = 50;

const P = k.fitProjection(
  [...k.boxCorners(PLATE, -PLATE_H - FOOT_H, 0), [COLUMN[0], COLUMN[1], COLUMN_TOP + 14], [BOARD.x, BOARD.y, BOARD_H + 4]],
  WIDTH,
  HEIGHT,
  { pad: 26, azimuth: 55 },
);

const at = (point) => k.iso(point, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (points, style) => k.dotsSvg(points, style);
const up = (x, y, z) => G.frameAlong([x, y, z], [0, 0, 1]);
const depth = (p) => k.depthOf(p, P);

// 그려질 항목들: 뒤에서 앞으로 정렬해서 칠한다.
const items = [];
const put = (point, svg, bias = 0) => items.push({ key: depth(point) + bias, svg });

// ── 받침판 ───────────────────────────────────────────────────────────
function plate() {
  const out = [`<path class="iso-halo" d="${k.haloOf(PLATE, -PLATE_H - FOOT_H, PLATE_H, P)}"/>`];
  const feet = k.corners(PLATE, 22).sort((a, b) => depth([...a, 0]) - depth([...b, 0]));
  for (const [x, y] of feet) {
    out.push(S(k.cylinder(x, y, 8, -PLATE_H - FOOT_H, 1.6, P, 28), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 6, -PLATE_H - FOOT_H + 1.6, FOOT_H - 1.6, P, 28), { tone: "mid" }));
  }
  out.push(S(k.slabOf(PLATE, -PLATE_H, PLATE_H, P, 8, 1.6), { tone: "mid", inner: L(k.sideSeam(PLATE, -PLATE_H + 4, P), { tone: "faint" }) }));
  out.push(L(k.planOutline(k.insetPlan(PLATE, 5), 0, P), { tone: "lo" }));
  const screws = k.corners(PLATE, 10);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.4, 0, P, 16)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.55 }));
  // 앞쪽 눈금자
  const strip = { x: -150, y: PLATE.y + PLATE.d - 13, w: 330, d: 7, r: 1 };
  out.push(S(k.slabOf(strip, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
  const ticks = k.topTicks(strip.x + 5, strip.x + strip.w - 5, 5, 5, strip.y + 0.8, 0.6, [2, 3.8], P);
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  out.push(D([at([strip.x + 2.2, strip.y + 3.5, 0.6]), at([strip.x + strip.w - 2.2, strip.y + 3.5, 0.6])], { size: 0.45 }));
  // 이름판
  const label = { x: -190, y: 28, w: 52, d: 26, r: 2 };
  out.push(S(k.slabOf(label, 0, 1.4, P, 3, 0.4), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(label, 2.5), 1.4, P, 3), { tone: "faint" }));
  out.push(k.faceTextSvg(k.topMatrix([label.x + 6, label.y + 9], 1.4, P, "x"), "WHISKY BENCH", { size: 4.2, tone: "mid" }));
  [15, 19, 23].forEach((y, i) => out.push(L(k.lineOnTop([label.x + 6, label.y + y - 2], [label.x + 6 + [36, 30, 22][i], label.y + y - 2], 1.4, P), { tone: "lo", free: true })));
  out.push(D(k.corners(label, 2.2).map(([x, y]) => at([x, y, 1.4])), { size: 0.45 }));
  return out.join("");
}

// ── 곡물 칸 (곡물 비율) ──────────────────────────────────────────────
function rack() {
  const out = [];
  // 눈금판 (뒤)
  out.push(S(k.slabOf(BOARD, 0, BOARD_H, P, 3, 0.4), { tone: "mid" }));
  const face = BOARD.y + BOARD.d;
  const minor = [];
  const major = [];
  const topTick = [];
  for (let i = 0; i <= 20; i++) {
    const z = BIN_Z + (BIN_H * i) / 20;
    const big = i % 5 === 0;
    for (const [x0, x1] of [[BOARD.x, BOARD.x + (big ? 6 : 3.5)]]) {
      (i === 20 ? topTick : big ? major : minor).push(k.segment([x0, face, z], [x1, face, z], P));
    }
  }
  out.push(L(minor.join(""), { tone: "lo" }), L(major.join(""), { tone: "mid" }));
  
  out.push(D([[BOARD.x + 3, face, BOARD_H - 3], [BOARD.x + BOARD.w - 3, face, BOARD_H - 3], [BOARD.x + 3, face, 3], [BOARD.x + BOARD.w - 3, face, 3]].map(at), { size: 0.5 }));
  out.push(k.faceTextSvg(k.sideMatrix([BOARD.x + 8, face], BOARD_H - 2.2, P, "left"), "MASH BILL %", { size: 3.4, tone: "lo" }));
  // 받침대
  out.push(S(k.slabOf(RACK, 0, RACK_H, P, 4, 0.6), { tone: "mid", inner: L(k.sideSeam(RACK, 2.5, P, 4), { tone: "faint" }) }));
  out.push(D(k.corners(RACK, 3).map(([x, y]) => at([x, y, RACK_H])), { size: 0.45 }));
  return out.join("");
}

function bin([x, y], index) {
  const out = [];
  const grain = GRAINS[index].id;
  out.push(S(k.cylinder(x, y, BIN_R + 1.4, RACK_H, BIN_Z - RACK_H, P, 28, 0.4), { tone: "mid" }));
  // 내용물(곡물): 살아 움직이는 원기둥, 페이지에서 높이를 다시 만든다
  const fill = k.cylinder(x, y, BIN_R - 0.5, BIN_Z, BIN_H, P, 28);
  out.push(
    `<g class="iso-solid grain grain-${grain}" data-bin="${index}">` +
      `<path class="iso-fill" d="${fill.fill}"/>${fill.shades.map((d, s) => `<path class="iso-shade" data-shade="${s}" d="${d}"/>`).join("")}` +
      `<path class="iso-top" d="${fill.top}"/><path class="iso-line iso-edge" data-tone="lo" d="${fill.outline}"/></g>`,
  );
  // 유리관: 외곽선과 테두리만
  const glass = k.cylinder(x, y, BIN_R, BIN_Z, BIN_H, P, 32);
  out.push(L(glass.outline, { tone: "mid" }));
  out.push(L(k.ring(x, y, BIN_R, BIN_Z + BIN_H, P, 32), { tone: "mid" }));
  out.push(k.fadeLineSvg([at([x + BIN_R * 0.2, y + BIN_R * 0.95, BIN_Z + 8]), at([x + BIN_R * 0.2, y + BIN_R * 0.95, BIN_Z + BIN_H - 8])], { fade: [8, 8], tone: "hi" }));
  // 뚜껑
  out.push(S(k.cylinder(x, y, BIN_R + 1.4, BIN_Z + BIN_H, 3.2, P, 28, 0.4), { tone: "mid" }));
  out.push(S(k.cylinder(x, y, 2.6, BIN_Z + BIN_H + 3.2, 3, P, 18), { tone: "mid" }));
  out.push(L(k.knurl(x, y, 2.6, BIN_Z + BIN_H + 3.2, BIN_Z + BIN_H + 6.2, 14, P), { tone: "lo" }));
  // 앞 받침의 태그
  out.push(S(k.slabOf({ x: x - 5, y: RACK.y + RACK.d - 0.2, w: 10, d: 1.2, r: 0.4 }, 1, 4, P, 2), { tone: "lo", crease: "none" }));
  out.push(k.faceTextSvg(k.sideMatrix([x - 4, RACK.y + RACK.d + 1], 4.2, P, "left"), GRAINS[index].en, { size: 2.3, tone: "mid" }));
  return out.join("");
}

// ── 피트 가마 (킬른) ─────────────────────────────────────────────────
function kiln() {
  const out = [`<path class="iso-halo" d="${k.haloOf(KILN, 0, 1, P)}" style="filter:blur(5px)"/>`];
  const seams = [];
  for (let z = 4; z < KILN_H; z += 4) seams.push(k.sideSeam(KILN, z, P, 3));
  out.push(S(k.slabOf(KILN, 0, KILN_H, P, 3, 0.5), { tone: "mid", inner: L(seams.join(""), { tone: "faint" }) }));
  // 아궁이 문 (앞면 y = KILN.y + KILN.d)
  const fy = KILN.y + KILN.d;
  const door = { x: KILN.x + 9, y: fy, w: 12, d: 1.6, r: 0.6 };
  out.push(S(k.slabOf(door, 3, 10, P, 2, 0.3), { tone: "lo" }));
  out.push(D([at([door.x + door.w - 2, fy + 1.6, 8])], { size: 0.6, tone: "hi" }));
  // 계단식 파고다 지붕
  let z = KILN_H;
  [[-1.5, 3], [3, 4], [7, 4], [10.5, 3]].forEach(([inset, h]) => {
    out.push(S(k.slabOf(k.insetPlan(KILN, inset), z, h, P, 3, 0.4), { tone: "mid" }));
    z += h;
  });
  const vent = k.insetPlan(KILN, 11.5);
  out.push(S(k.slabOf(vent, z, 6, P, 2, 0.3), { tone: "mid", inner: L([1.5, 3, 4.5].map((dz) => k.sideSeam(vent, z + dz, P, 2)).join(""), { tone: "lo" }) }));
  out.push(S(k.slabOf(k.insetPlan(KILN, 9.5), z + 6, 1.6, P, 2, 0.3), { tone: "mid" }));
  out.push(S(k.slabOf(k.insetPlan(KILN, 13), z + 7.6, 2, P, 2, 0.3), { tone: "mid" }));
  return out.join("");
}

// ── 피트 게이지 (ppm 다이얼) ─────────────────────────────────────────
function dial() {
  const out = [];
  const [x, y] = DIAL;
  out.push(S(k.cylinder(x, y, 9, 0, 3, P, 28, 0.5), { tone: "mid" }));
  out.push(D(G.dotsOf(up(x, y, 3), 0, 7, 6, P, { all: true }), { size: 0.45 }));
  out.push(S(k.cylinder(x, y, 2.6, 3, DIAL_Z - 3, P, 18), { tone: "mid", crease: "none" }));
  out.push(L(k.sideArc(x, y, 2.6, 12, P, 10), { tone: "lo" }));
  out.push(S(k.cylinder(x, y, DIAL_R, DIAL_Z, DIAL_H, P, 64, 0.7), { tone: "hi", crease: "lo", inner: L(k.sideArc(x, y, DIAL_R, DIAL_Z + 2, P, 40), { tone: "faint" }) }));
  out.push(L(k.knurl(x, y, DIAL_R, DIAL_TOP - 2.6, DIAL_TOP, 72, P, 0.3), { tone: "lo" }));
  out.push(L(k.ring(x, y, DIAL_R - 1.8, DIAL_TOP, P, 64), { tone: "lo" }));
  const ticks = k.radialTicks(x, y, DIAL_R - 2.6, 12, 2, DIAL_TOP, [1.2, 2.6], P, SWEEP_FROM, SWEEP);
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  // 강한 피트 구간 표시 호
  const arc = [];
  for (let i = 0; i <= 16; i++) {
    const a = SWEEP_FROM + SWEEP * (30 / PEAT_MAX + (i / 16) * (30 / PEAT_MAX));
    arc.push([x + Math.sin(a) * (DIAL_R - 6), y - Math.cos(a) * (DIAL_R - 6)]);
  }
  out.push(L(k.onTop(arc, DIAL_TOP, P), { tone: "mid", free: true }));
  out.push(k.faceTextSvg(k.topMatrix([x, y + 7.5], DIAL_TOP, P, "x"), "PEAT ppm", { size: 2.2, tone: "lo", anchor: "middle" }));
  out.push(L(k.ring(x, y, 1.5, DIAL_TOP, P, 16), { tone: "mid" }));
  // 가마로 가는 모세관
  const cap = G.fillet([[x, y - DIAL_R + 1, DIAL_Z + 2], [x, y - DIAL_R - 6, DIAL_Z + 2], [x, KILN.y + KILN.d + 6, 18], [x, KILN.y + KILN.d, 18]], 4, 7, { P, tube: 0.8 });
  return { body: out.join(""), cap };
}
const needleAt = (ppm) => {
  const a = SWEEP_FROM + SWEEP * Math.min(1, ppm / PEAT_MAX);
  const [x, y] = DIAL;
  return k.lineOnTop([x - Math.sin(a) * 3, y + Math.cos(a) * 3], [x + Math.sin(a) * (DIAL_R - 3.6), y - Math.cos(a) * (DIAL_R - 3.6)], DIAL_TOP + 0.2, P);
};

// ── 연속식(컬럼) 증류기 ───────────────────────────────────────────────
function column() {
  const [x, y] = COLUMN;
  const out = [`<path class="iso-halo" d="${k.haloOf({ x: x - 12, y: y - 12, w: 24, d: 24, r: 12 }, 0, 1, P)}" style="filter:blur(5px)"/>`];
  out.push(S(k.cylinder(x, y, 13, 0, 5, P, 40, 0.5), { tone: "mid" }));
  out.push(D(G.dotsOf(up(x, y, 5), 0, 11, 10, P, { fade: [0.04, 0.42] }), { size: 0.45 }));
  const bands = [];
  for (let z = 20; z < COLUMN_TOP - 4; z += 15) bands.push(k.sideArc(x, y, COLUMN_R, z, P, 28));
  out.push(S(k.cylinder(x, y, COLUMN_R, 5, COLUMN_TOP - 5, P, 40), { tone: "hi", crease: "none", inner: L(bands.join(""), { tone: "lo" }) }));
  // 단(트레이)마다 작은 점검창
  const [vx, vy] = k.towardViewer(P);
  const windows = [];
  for (let z = 27.5; z < COLUMN_TOP - 8; z += 15) windows.push(k.sideRing([x + vx * COLUMN_R, y + vy * COLUMN_R, z], 1.6, "y", P, 14));
  out.push(L(windows.join(""), { tone: "mid" }));
  out.push(S(G.solidOf([[0, COLUMN_R + 0.6], [2, COLUMN_R + 0.6], [3, COLUMN_R - 0.4, 1], [7, 6, 1], [9.5, 2.6, 1], [10, 2.6]], up(x, y, COLUMN_TOP), P), { tone: "hi" }));
  return out.join("");
}
function columnCondenser() {
  const [x, y] = COLUMN_COND;
  const out = [];
  out.push(S(k.cylinder(x, y, 5.4, 0, 2.4, P, 24), { tone: "mid" }));
  out.push(S(k.cylinder(x, y, 4, 2.4, 96, P, 28), { tone: "mid", crease: "none", inner: L([24, 50, 76].map((z) => k.sideArc(x, y, 4, z, P, 16)).join(""), { tone: "lo" }) }));
  out.push(S(k.cylinder(x, y, 4.6, 98.4, 2.2, P, 24), { tone: "mid" }));
  return out.join("");
}

// ── 단식(팟) 증류기 ──────────────────────────────────────────────────
const POT = [[0, 13], [1.5, 14.6, 1], [8, 16.4, 1], [15, 15, 1], [21, 10.6, 1], [25.5, 6.4, 1], [29, 4.8, 1], [50, 4.1], [54, 4.1]];
function potStill(x) {
  const y = STILL_Y;
  const out = [`<path class="iso-halo" d="${k.haloOf({ x: x - 15, y: y - 15, w: 30, d: 30, r: 15 }, 0, 1, P)}" style="filter:blur(6px)"/>`];
  out.push(S(k.cylinder(x, y, 15.5, 0, 4, P, 48, 0.5), { tone: "mid" }));
  const F = up(x, y, 4);
  const seam = L(G.arcOf(F, 15, 15, P, { slope: -0.25 }), { tone: "lo" }) + L(G.arcOf(F, 34, 4.6, P, { slope: -0.03 }), { tone: "lo" });
  out.push(S(G.solidOf(POT, F, P), { tone: "hi", inner: seam }));
  out.push(D(G.dotsOf(F, 15, 15, 18, P, { slope: -0.25, fade: [0.04, 0.42] }), { size: 0.42 }));
  // 맨홀(점검구) 뚜껑
  const [vx, vy] = k.towardViewer(P);
  out.push(L(k.sideRing([x + vx * 16.2, y + vy * 16.2, 12], 3, "y", P, 18), { tone: "mid" }));
  out.push(D([at([x + vx * 16.4, y + vy * 16.4, 12])], { size: 0.5, tone: "hi" }));
  return out.join("");
}
function condenser(x) {
  const y = STILL_Y;
  const out = [];
  out.push(S(k.cylinder(x, y, 5.2, 0, 2.2, P, 24), { tone: "mid" }));
  out.push(S(k.cylinder(x, y, 3.8, 2.2, 48, P, 28), { tone: "mid", crease: "none", inner: L([14, 30, 44].map((z) => k.sideArc(x, y, 3.8, z, P, 16)).join(""), { tone: "lo" }) }));
  out.push(S(k.cylinder(x, y, 4.5, 50.2, 2, P, 24), { tone: "mid" }));
  return out.join("");
}

// ── 오크통 ───────────────────────────────────────────────────────────
// ── 숯 여과통 (테네시 위스키의 링컨 카운티 공정) ──────────────────────
const VAT = [184, -54];
function charcoalVat() {
  const [x, y] = VAT;
  const out = [`<path class="iso-halo" d="${k.haloOf({ x: x - 11, y: y - 11, w: 22, d: 22, r: 11 }, 0, 1, P)}" style="filter:blur(5px)"/>`];
  out.push(S(k.cylinder(x, y, 11.5, 0, 3, P, 40, 0.5), { tone: "mid" }));
  out.push(D(G.dotsOf(up(x, y, 3), 0, 9.6, 10, P, { fade: [0.04, 0.42] }), { size: 0.45 }));
  const hoops = [7, 15, 25].map((z) => G.arcOf(up(x, y, 0), z, 10, P, { trim: 0 })).join("");
  const staves = [];
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const f = G.facingOf(up(x, y, 0), a, P, 0);
    if (f < 0.4) continue;
    staves.push({ d: k.segment(G.pointOf(up(x, y, 0), 7, 10, a), G.pointOf(up(x, y, 0), 25, 10, a), P), alpha: G.fadeOf(f, [0.4, 0.75]) });
  }
  out.push(S(k.cylinder(x, y, 10, 3, 30, P, 40), { tone: "hi", crease: "none", inner: k.fadedSvg(staves, { tone: "faint" }) + L(hoops, { tone: "mid" }) }));
  out.push(S(k.cylinder(x, y, 10.6, 33, 1.6, P, 40, 0.4), { tone: "mid" }));
  out.push(L(k.ring(x, y, 9, 34.6, P, 40), { tone: "lo" }));
  // 위에서 보이는 숯 조각들
  const coal = [];
  for (let i = 0; i < 46; i++) {
    const a = i * 2.39996, rr = 8 * Math.sqrt((i + 0.5) / 46);
    coal.push(at([x + Math.cos(a) * rr, y + Math.sin(a) * rr, 34.4]));
  }
  out.push(`<g class="coal">${D(coal, { size: 1.1, tone: "hi" })}</g>`);
  // 아래 배출구
  const [vx, vy] = k.towardViewer(P);
  const ta = Math.atan2(vy, vx) + 0.75;
  const tap = [x + Math.cos(ta) * 10, y + Math.sin(ta) * 10];
  out.push(S(G.disc(0, 4, 1.4, G.frameAlong([tap[0], tap[1], 4.6], [Math.cos(ta), Math.sin(ta), 0]), P), { tone: "mid" }));
  out.push(k.faceTextSvg(k.topMatrix([x, y + 13.5], 3, P, "x"), "CHARCOAL", { size: 2.2, tone: "lo", anchor: "middle" }));
  return out.join("");
}

function cask() {
  const F = G.frameOf(CASK_O, [1, 0, 0], [0, 1, 0], [0, 0, 1]);
  const out = [];
  const [x0, y, zc] = CASK_O;
  // 받침목 두 개
  for (const s of [9, CASK_L - 9]) {
    const plan = { x: x0 + s - 4, y: y - 15, w: 8, d: 30, r: 1 };
    out.push(S(k.slabOf(plan, 0, 7, P, 2, 0.4), { tone: "mid" }));
    out.push(S(k.slabOf({ x: plan.x + 1, y: y - 13, w: 6, d: 5, r: 0.6 }, 7, 4, P, 2, 0.3), { tone: "lo" }));
    out.push(S(k.slabOf({ x: plan.x + 1, y: y + 8, w: 6, d: 5, r: 0.6 }, 7, 4, P, 2, 0.3), { tone: "lo" }));
  }
  const profile = [];
  for (let i = 0; i <= 26; i++) {
    const s = (CASK_L * i) / 26;
    profile.push([s, caskR(s), i > 0 && i < 26 ? 1 : 0]);
  }
  const hoops = [4, 11, CASK_L - 11, CASK_L - 4].map((s) => L(G.arcOf(F, s, caskR(s) + 0.05, P, { slope: caskSlope(s) }), { tone: "mid" })).join("");
  out.push(S(G.solidOf(profile, F, P, { smooth: { slope: caskSlope, radius: caskR } }), { tone: "hi", inner: hoops }));
  // 판재(스테이브) 선: 테 사이에서 끝나도록
  const staves = [];
  for (const [s0, s1] of [[11, CASK_L - 11]]) {
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2;
      const pts = [];
      for (let j = 0; j <= 8; j++) {
        const s = s0 + ((s1 - s0) * j) / 8;
        pts.push(G.pointOf(F, s, caskR(s), a));
      }
      const mid = G.pointOf(F, CASK_L / 2, 1, a);
      const facing = G.facingOf(F, a, P, 0);
      if (facing < 0.15) continue;
      staves.push({ d: k.pathOf(pts.map(at)), alpha: G.fadeOf(facing, [0.15, 0.55]) });
      void mid;
    }
  }
  out.push(k.fadedSvg(staves, { tone: "faint" }));
  // 마개(벙)
  const bungX = x0 + CASK_L / 2;
  out.push(S(k.cylinder(bungX, y, 2.6, zc + caskR(CASK_L / 2) - 0.6, 2, P, 18), { tone: "mid" }));
  // 통 머리(헤드) 위의 글자
  const head = x0 + CASK_L;
  out.push(L(G.circleOf(F, CASK_L, 15.2, P, 64), { tone: "lo" }));
  out.push(L(G.circleOf(F, CASK_L, 13.6, P, 64), { tone: "faint" }));
  out.push(L(k.segment([head, y - 12, zc - 5.5], [head, y + 12, zc - 5.5], P), { tone: "faint" }));
  out.push(`<g data-cask-text>${k.faceTextSvg(k.sideMatrix([head, y], zc + 1.2, P, "right"), WHISKIES[0].cask, { size: 2.1, tone: "hi", anchor: "middle" })}</g>`);
  out.push(k.faceTextSvg(k.sideMatrix([head, y + 6], zc - 7.2, P, "right"), "AGE", { size: 2, tone: "lo" }));
  out.push(`<g data-cask-age>${k.faceTextSvg(k.sideMatrix([head, y - 0.5], zc - 7.2, P, "right"), WHISKIES[0].age === "NAS" ? "NAS" : WHISKIES[0].age.replace("년", " YRS"), { size: 2, tone: "mid" })}</g>`);
  return out.join("");
}

// ── 테이스팅 글라스 ──────────────────────────────────────────────────
const GLASS_PROFILE = [[0, 10.5], [3.5, 10.5], [5, 8.4, 1], [8, 10.6, 1], [14, 13, 1], [22, 12.2, 1], [30, 9.8, 1], [37, 8.3, 1], [40, 8.5]];
const LIQUID_PROFILE = [[5.6, 7.6], [8, 9.8, 1], [12, 11.8, 1], [15.5, 12.2]];
function glass() {
  const [x, y] = GLASS;
  const F = up(x, y, 0);
  const paths = G.solidOf(GLASS_PROFILE, F, P);
  const out = [`<path class="iso-halo" d="${k.haloOf({ x: x - 11, y: y - 11, w: 22, d: 22, r: 11 }, 0, 1, P)}" style="filter:blur(4px)"/>`];
  out.push(`<g class="glass">${S(paths, { tone: "hi", crease: "none" })}</g>`);
  const liquid = G.solidOf(LIQUID_PROFILE, F, P);
  out.push(`<g class="dram">${S(liquid, { tone: "mid", crease: "none" })}</g>`);
  out.push(L(G.circleOf(F, 40, 8.5, P, 64), { tone: "hi" }));
  out.push(L(G.arcOf(F, 3.5, 10.5, P), { tone: "mid" }));
  out.push(L(paths.outline, { tone: "lit" }));
  // 유리 하이라이트
  const [vx, vy] = k.towardViewer(P);
  const side = [-vy, vx];
  const hl = [];
  for (let s = 18; s <= 32; s += 2) {
    const r = s < 14 ? 10.6 + (s - 8) * 0.4 : 13 - (s - 14) * 0.2;
    hl.push(at([x + (vx * 0.55 - side[0] * 0.8) * r, y + (vy * 0.55 - side[1] * 0.8) * r, s]));
  }
  out.push(k.fadeLineSvg(hl, { fade: [4, 4], tone: "hi" }));
  return out.join("");
}

// ── 보틀 ─────────────────────────────────────────────────────────────
const BOTTLE = [-24, 44];
function bottle() {
  const [x, y] = BOTTLE;
  const F = up(x, y, 0);
  const out = [`<path class="iso-halo" d="${k.haloOf({ x: x - 11, y: y - 11, w: 22, d: 22, r: 11 }, 0, 1, P)}" style="filter:blur(5px)"/>`];
  const body = [[0, 10.4], [0.8, 11.2, 1], [2, 11.4], [36, 11.4], [37.5, 11, 1], [42, 8, 1], [46, 4.8, 1], [49, 3.9, 1], [60, 3.7]];
  out.push(`<g class="dram dram-bottle">${S(G.solidOf(body, F, P), { tone: "mid", crease: "none" })}</g>`);
  // 라벨: 몸통을 감싼 종이 띠
  const label = G.lathe([[12, 11.55], [31, 11.55]], F, P, { rims: "all" });
  out.push(S(label, { tone: "mid", crease: "none", inner: L(G.arcOf(F, 15, 11.55, P) + G.arcOf(F, 28, 11.55, P), { tone: "faint" }) }));
  out.push(D(G.dotsOf(F, 21.5, 11.6, 1, P, { phase: G.angleToward(F, [Math.cos((55 * Math.PI) / 180), Math.sin((55 * Math.PI) / 180), 0]), least: -1 }), { size: 1.4, tone: "hi" }));
  // 코르크 마개
  out.push(S(G.solidOf([[0, 4.1], [1.2, 4.1], [1.2, 5.4], [7, 5.4, 1], [8, 4.8]], up(x, y, 58), P), { tone: "mid" }));
  out.push(L(k.knurl(x, y, 5.4, 60.6, 64.6, 26, P), { tone: "lo" }));
  // 유리 하이라이트
  const [vx, vy] = k.towardViewer(P);
  const hl = [];
  for (let s = 3; s <= 35; s += 2) hl.push(at([x + (vx * 0.5 + vy * 0.86) * 11.45, y + (vy * 0.5 - vx * 0.86) * 11.45, s]));
  out.push(k.fadeLineSvg(hl, { fade: [5, 5], tone: "hi" }));
  return out.join("");
}

// ── 비중계 (도수 측정) ───────────────────────────────────────────────
function jar() {
  const [x, y] = JAR;
  const out = [`<path class="iso-halo" d="${k.haloOf({ x: x - 9, y: y - 9, w: 18, d: 18, r: 9 }, 0, 1, P)}" style="filter:blur(4px)"/>`];
  out.push(S(k.cylinder(x, y, JAR_R + 2.5, 0, 3, P, 36, 0.5), { tone: "mid" }));
  const body = k.cylinder(x, y, JAR_R, 3, JAR_H, P, 40);
  out.push(`<g class="glass">${S(body, { tone: "mid", crease: "none" })}</g>`);
  return out.join("");
}
const HYDRO_REST = 18; // 40%에서 구 아래가 놓이는 높이
function hydrometer() {
  const [x, y] = JAR;
  const F = up(x, y, 0);
  const out = [];
  out.push(S(G.solidOf([[0, 0.6], [1, 2.4, 1], [3, 3.4, 1], [10, 3.4, 1], [13, 1.4, 1], [14, 1]], F, P), { tone: "hi", lit: true }));
  out.push(S(k.cylinder(x, y, 1, 14, 30, P, 16), { tone: "hi", crease: "none", lit: true }));
  const ticks = [];
  for (let i = 0; i <= 10; i++) {
    const z = 22 + i * 2;
    const [vx, vy] = k.towardViewer(P);
    ticks.push(k.segment([x + vx * 1, y + vy * 1, z], [x + vx * 1 + (i % 5 === 0 ? -1.6 : -0.9) * vy, y + vy * 1 + (i % 5 === 0 ? 1.6 : 0.9) * vx, z], P));
  }
  out.push(L(ticks.join(""), { tone: "mid", free: "end" }));
  return out.join("");
}
function jarFront() {
  const [x, y] = JAR;
  const out = [];
  const liquidH = 38;
  const liquid = k.cylinder(x, y, JAR_R - 0.6, 3.4, liquidH, P, 40);
  out.push(`<g class="dram dram-thin">${S(liquid, { tone: "mid", crease: "none" })}</g>`);
  const body = k.cylinder(x, y, JAR_R, 3, JAR_H, P, 40);
  out.push(L(body.outline, { tone: "hi" }));
  out.push(L(k.ring(x, y, JAR_R, 3 + JAR_H, P, 40), { tone: "hi" }));
  out.push(L(k.ring(x, y, JAR_R - 0.8, 3 + JAR_H, P, 40), { tone: "lo" }));
  const ticks = [];
  for (let i = 0; i <= 8; i++) ticks.push(k.sideArc(x, y, JAR_R, 8 + i * 5, P, 6).replace(/^M/, "M"));
  out.push(L([10, 20, 30, 40].map((z) => k.sideArc(x, y, JAR_R + 0.05, z, P, 30)).join(""), { tone: "faint" }));
  return out.join("");
}

// ── 파이프 ───────────────────────────────────────────────────────────
function pipe(points, r, bend, tone = "hi") {
  const route = G.fillet(points, bend, 9, { P, tube: r });
  for (const piece of tubePieces(route, r, P, { maxLength: 10 })) put(piece.mid, tubeSvg(piece, { tone }), 0);
}
function pipeInto(points, r, bend, list, tone = "hi") {
  const route = G.fillet(points, bend, 9, { P, tube: r });
  for (const piece of tubePieces(route, r, P, { maxLength: 400 })) list.push(tubeSvg(piece, { tone }));
}

// ── 조립 ─────────────────────────────────────────────────────────────
const wrap = (attr, svg) => `<g ${attr}>${svg}</g>`;

const tipped = (key, svg, extra = "") => `<g data-tip="${key}"${extra}>${svg}</g>`;
put([RACK.x + RACK.w / 2, BOARD.y, 0], tipped("board", rack()), -40);
BINS.forEach((b, i) => put([b[0], b[1], 0], tipped("bin", bin(b, i), ` data-i="${i}"`)));
put([KILN.x + KILN.w / 2, KILN.y + KILN.d / 2, 0], tipped("kiln", kiln()));

const D0 = dial();
const capPieces = [];
for (const piece of tubePieces(D0.cap, 0.8, P, { maxLength: 400 })) capPieces.push(tubeSvg(piece, { tone: "mid" }));
put([DIAL[0], DIAL[1] - DIAL_R - 4, 0], tipped("dial", capPieces.join("")));
put([DIAL[0], DIAL[1], 0], `<g data-tip="dial">` + D0.body + `<path data-part="needle" class="iso-line" data-tone="lit" data-free="" d="${needleAt(WHISKIES[0].peat)}" style="stroke-width:1.2"/>` + D([at([DIAL[0], DIAL[1], DIAL_TOP + 0.3])], { size: 0.9, tone: "hi" }) + `</g>`);

// 컬럼 + 응축기 + 증기관
const colGroup = [];
colGroup.push(columnCondenser());
pipeInto([[COLUMN[0], COLUMN[1], COLUMN_TOP + 9], [COLUMN[0], COLUMN[1], COLUMN_TOP + 15], [COLUMN_COND[0], COLUMN_COND[1], COLUMN_TOP + 15], [COLUMN_COND[0], COLUMN_COND[1], 100.6]], 2.2, 7, colGroup);
colGroup.push(column());
put([COLUMN[0], COLUMN[1], 0], wrap('data-still="column" data-tip="column" class="still"', colGroup.join("")));

STILLS.forEach((x, i) => {
  const parts = [];
  parts.push(potStill(x));
  const cx = x + COND_DX;
  pipeInto([[x, STILL_Y, NECK_TOP - 1], [x, STILL_Y, NECK_TOP + 5], [x + 9, STILL_Y, NECK_TOP + 7], [cx, STILL_Y, NECK_TOP + 1], [cx, STILL_Y, 52.2]], 2.4, 5, parts);
  parts.push(condenser(cx));
  put([x + 4, STILL_Y, 0], wrap(`data-still="p${i + 1}" data-tip="p${i + 1}" class="still"`, parts.join("")));
});
// 마지막 응축기 → 통
const last = STILLS[2] + COND_DX;
pipe([[last + 3.8, STILL_Y, 7], [CASK_O[0] + CASK_L / 2, STILL_Y, 7], [CASK_O[0] + CASK_L / 2, STILL_Y, 64], [CASK_O[0] + CASK_L / 2, CASK_O[1], 64], [CASK_O[0] + CASK_L / 2, CASK_O[1], CASK_O[2] + caskR(CASK_L / 2) + 1.4]], 1.6, 6, "mid");

put([CASK_O[0] + CASK_L / 2, CASK_O[1], 0], tipped("cask", cask()), 4);
put([VAT[0], VAT[1], 0], wrap('data-still="charcoal" data-tip="charcoal" class="still"', charcoalVat()));
put([GLASS[0], GLASS[1], 0], tipped("glass", glass()));
put([BOTTLE[0], BOTTLE[1], 0], tipped("bottle", bottle()));
put([JAR[0], JAR[1], 0], `<g data-tip="jar">` + jar() + `<g data-part="hydrometer" transform="${k.translateAlong(P, [0, 0, HYDRO_REST])}">${hydrometer()}</g>` + jarFront() + `</g>`);

items.sort((a, b) => a.key - b.key);

const svg = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label:
    "위스키 작업대. 왼쪽부터 곡물 비율을 보여주는 유리관 네 개, 피트 가마와 피트 수치 다이얼, 연속식 증류기 하나와 단식 증류기 세 개, 오크통, 그리고 앞쪽에 테이스팅 글라스와 도수를 재는 비중계가 있습니다. 위스키를 고르면 곡물 높이, 다이얼 바늘, 사용하는 증류기, 통 종류, 술의 색과 비중계 높이가 바뀝니다.",
  body: [plate(), ...items.map((item) => item.svg)],
});

// ── 페이지 ───────────────────────────────────────────────────────────
const kitSource = readFileSync(join(HERE, "kit", "iso-kit.mjs"), "utf8").replace(/^export /gm, "");
const live = readFileSync(join(HERE, "live.js"), "utf8");
const config = {
  P,
  bins: BINS,
  BIN_R,
  BIN_Z,
  BIN_H,
  DIAL,
  DIAL_R,
  DIAL_TOP,
  PEAT_MAX,
  SWEEP,
  SWEEP_FROM,
  HYDRO_REST,
  whiskies: WHISKIES,
  grains: GRAINS,
};
const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const tabs = GROUPS.map((g, gi) => `<div class="tab-group"${gi === 0 ? " data-open" : ""}><button type="button" class="tab-group-label" aria-expanded="${gi === 0}">${esc(g.ko)} <small>${WHISKIES.filter((w) => w.group === g.id).length}</small><span class="caret" aria-hidden="true"></span></button><div class="acc-body"><div class="tab-row">${WHISKIES.map((w, i) => ({ w, i })).filter(({ w }) => w.group === g.id).map(
  ({ w, i }) =>
    `<button class="tab" role="tab" id="tab-${w.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-index="${i}" style="--dram:${w.color}"><span class="tab-dot"></span><span class="tab-ko">${esc(w.ko)}</span></button>`,
).join("")}</div></div></div>`).join("");

const STYLE_BRANDS = { speyside: ["glenfiddich", "macallan", "balvenie"], islay: ["laphroaig"], "blended-scotch": ["jw-black", "ballantines-17", "chivas-12"], bourbon: ["buffalo-trace", "jim-beam", "wild-turkey-101"], tennessee: ["jack-daniels"], wheated: ["makers-mark"], rye: ["bulleit-rye", "rittenhouse", "wild-turkey-rye"], irish: ["jameson"], canadian: ["crown-royal", "canadian-club"], japanese: ["yamazaki", "kakubin"] };
const table = `<table class="compare"><thead><tr><th>스타일</th><th>곡물</th><th>증류</th><th>통</th><th>피트</th><th>도수</th><th>도감에서 보기</th></tr></thead><tbody>${WHISKIES.map(
  (w) => `<tr><th><span class="chip-dot" style="--dram:${w.color}"></span>${esc(w.ko)}</th><td>${esc(w.grainNote)}</td><td>${esc(w.stillNote)}</td><td>${esc(w.caskNote)}</td><td>${esc(w.peatNote)}</td><td>${w.abv}%</td><td class="go-cell">${(STYLE_BRANDS[w.id] || []).map((id) => { const b = BRANDS.find((x) => x.id === id); return `<button type="button" class="chip chip-sm" data-go-brand="${id}" style="--c:${b.c}"><i></i>${esc(b.ko)}</button>`; }).join("")}</td></tr>`,
).join("")}</tbody></table>`;

const glossary = [
  ["몰트 (Malt)", "싹을 틔운 뒤 말린 보리. 싹이 트면서 생긴 효소가 전분을 당으로 바꿔 줍니다."],
  ["매시빌 (Mash bill)", "어떤 곡물을 어떤 비율로 섞었는지. 그림 왼쪽 유리관 높이가 바로 이것."],
  ["피트 (Peat)", "수천 년 쌓인 이탄. 태운 연기로 보리를 말리면 훈연향이 생깁니다. 다이얼 단위는 ppm."],
  ["단식 증류기 (Pot still)", "한 번에 한 솥씩 끓이는 구리 솥. 무겁고 풍부한 맛. 보통 2번, 아이리시는 3번."],
  ["연속식 증류기 (Column still)", "기둥 안의 여러 단을 따라 쉬지 않고 증류. 가볍고 깨끗한 원액을 많이 만듭니다."],
  ["캐스크 (Cask)", "숙성하는 오크통. 위스키 색과 향의 절반 이상이 통에서 옵니다."],
  ["NAS", "No Age Statement. 숙성 연수를 표기하지 않은 보틀."],
  ["ABV", "알코올 도수(부피 기준). 비중계는 알코올이 많을수록 더 깊이 가라앉아요."],
  ["니트 / 온더록 / 하이볼", "그대로 / 얼음 위에 / 탄산수를 섞어 길게."],
];


// ── 새 그림들 ─────────────────────────────────────────────────────────
const brandsFig = buildBrands();
const serveFig = buildServe();
const mapFig = buildMap();
const liveFile = (name, view) => (view ? `window.WA.init[${JSON.stringify(view)}] = () => {\n${readFileSync(join(HERE, name), "utf8")}\n};` : `{\n${readFileSync(join(HERE, name), "utf8")}\n}`);
// 그림은 따로 파일로: 보는 탭의 그림만 먼저 불러온다
mkdirSync(join(HERE, "figs"), { recursive: true });
const FIG_VERSION = {};
for (const [name, markup] of [["types", svg], ["brands", brandsFig.svg], ["serve", serveFig.svg]]) {
  const js = `(window.WA_FIG = window.WA_FIG || {})[${JSON.stringify(name)}] = ${JSON.stringify(markup)};\n`;
  writeFileSync(join(HERE, "figs", name + ".js"), js);
  FIG_VERSION[name] = createHash("sha1").update(js).digest("hex").slice(0, 8);
}

const brandChips = CATEGORIES.map((c) => `<div class="chip-group"><span class="chip-cat">${esc(c.ko)}</span>${BRANDS.filter((b) => b.cat === c.id).map((b) => `<button type="button" class="chip" data-brand-chip="${b.id}" style="--c:${b.c}"><i></i>${esc(b.ko)}</button>`).join("")}</div>`).join("");
const serveChips = SERVES.map((s, i) => `<button type="button" class="chip serve-chip" data-serve-chip="${s.id}"><b>${String(i + 1).padStart(2, "0")}</b>${esc(s.ko)}</button>`).join("");

const VIEWS = [
  { id: "types", ko: "위스키 해부도", sub: "21가지 종류" },
  { id: "brands", ko: "브랜드 도감", sub: "20병 · 레시피" },
  { id: "serve", ko: "즐기는 법", sub: "샷 · 온더록 · 칵테일" },
  { id: "guide", ko: "맛 지도 · 용어", sub: "나에게 맞는 병 찾기" },
  { id: "compare", ko: "병 찾기 · 비교", sub: "취향으로 고르기 · 21종 표" },
];
const viewNav = VIEWS.map((v, i) => `<button type="button" class="view-tab" role="tab" data-view-tab="${v.id}" aria-selected="${i === 0}"><span class="vt-no">${String(i + 1).padStart(2, "0")}</span><span class="vt-ko">${v.ko}</span><span class="vt-sub">${v.sub}</span></button>`).join("");

const html = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>인포그래픽으로 말아주는 위스키</title>
<meta name="description" content="대표 위스키 5가지 스타일, 브랜드 20병과 레시피, 즐기는 법을 아이소메트릭 인포그래픽으로 보는 위스키 입문 가이드.">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css">
<style>${k.ISO_CSS}${readFileSync(join(HERE, "page.css"), "utf8")}</style>
<script>try{var t=localStorage.getItem("wa-theme");document.documentElement.dataset.pref=t||"";}catch(e){}</script>
</head>
<body class="iso" data-theme="dark">
<div class="splash" aria-hidden="true"><style>.splash{position:fixed;inset:0;z-index:9999;display:grid;place-content:center;justify-items:center;gap:14px;background:#0d0d0d;color:#d8d2c6;font:600 14px/1.4 "Pretendard",system-ui,sans-serif;letter-spacing:.02em;animation:sp-out .3s ease 1.4s forwards}@media (prefers-color-scheme:light){.splash{background:#f4f2ee;color:#3d3a35}}.sp-g{position:relative;width:34px;height:42px;border:2px solid currentColor;border-top:0;border-radius:0 0 9px 9px;overflow:hidden}.sp-g i{position:absolute;inset:auto 0 0;height:0;background:#d9a03f;animation:sp-fill 1.05s cubic-bezier(.3,.7,.4,1) .1s forwards}.splash p{margin:0}@keyframes sp-fill{to{height:68%}}@keyframes sp-out{to{opacity:0;visibility:hidden}}@media (prefers-reduced-motion:reduce){.sp-g i{animation:none;height:68%}}</style><div class="sp-g"><i></i></div><p>한 잔 말아 오는 중</p></div>
<header class="top">
  <div class="wrap">
    <a class="home-link" href="https://bakkssi.github.io/sul-home/">← 전체 목록</a>
    <p class="eyebrow">WHISKY · 21 TYPES</p>
    <h1>인포그래픽으로 말아주는 <em>위스키</em></h1>
    <p class="lede">위스키 맛은 곡물, 피트 연기, 증류기, 숙성 통에 따라 달라집니다. 종류 21가지와 브랜드 20병을 그림으로 비교해 볼 수 있어요. <a class="lede-link" href="https://bakkssi.github.io/whisky-pro/">애주가 편 보기 →</a></p>
    <button class="theme" type="button" aria-label="밝은/어두운 테마 바꾸기"><span class="theme-sun">☀</span><span class="theme-moon">☾</span></button>
  </div>
</header>
<nav class="view-nav" role="tablist" aria-label="화면 고르기"><div class="wrap view-tabs">${viewNav}</div></nav>
<main class="wrap">
<section class="view view-split" data-view="types" role="tabpanel">
  <aside class="side"><p class="side-title">종류 고르기</p><nav class="tabs" role="tablist" aria-label="위스키 고르기">${tabs}</nav></aside>
  <div class="center">
  ${k.plateHtml({
    fig: "Fig 1",
    title: "Whisky bench",
    hint: "탭을 누르거나 ← → 키",
    readout: "",
    keys: [
      { mark: "raised", label: "① 유리관: 곡물 비율 (맥아·옥수수·호밀·밀·비맥아 보리)" },
      { mark: "lit", label: "② 다이얼 바늘: 피트(훈연) ppm" },
      { mark: "raised", label: "③ 진하게 보이는 증류기만 실제로 사용" },
      { mark: "flat", label: "④ 통 머리에 새긴 캐스크 종류" },
      { mark: "lit", label: "⑤ 글라스 색 · 비중계가 가라앉는 깊이 = 도수" },
      { mark: "raised", label: "⑥ 숯 여과통: 테네시 위스키에서만 켜져요" },
    ],
    caption: "모든 수치는 각 종류의 대표 보틀 기준 대략값입니다. 피트 ppm은 몰트 단계의 페놀 수치이고, 블렌드·캐나디안·콘 위스키 등의 곡물 비율은 대표적인 예시입니다.",
    body: `<div class="iso-stage" id="bench-stage" tabindex="0" aria-label="위스키 작업대 그림" data-fig="types" style="aspect-ratio:${WIDTH}/${HEIGHT}"></div><div class="bubble" id="bench-tip" role="tooltip" hidden></div>`,
  })}
  </div>
  <section class="card" id="info" aria-live="polite"></section>
</section>
<section class="view view-split" data-view="brands" role="tabpanel" hidden>
  <aside class="side"><p class="side-title">병 고르기</p><div class="chips">${brandChips}</div></aside>
  <div class="center">
  ${k.plateHtml({
    fig: "Fig 2",
    title: "Back bar",
    hint: "병을 누르거나 ← → 키",
    readout: "",
    keys: [
      { mark: "raised", label: "뒤쪽 위 단부터 싱글몰트 · 블렌디드 · 버번 · 라이" },
      { mark: "lit", label: "고른 병은 위로 들리고 테두리가 밝아져요" },
    ],
    caption: "병 모양은 실제 병을 참고해 단순화한 그림이며 로고는 그리지 않았습니다. 도수는 국내에서 흔히 보는 표준 보틀 기준입니다.",
    body: `<div class="iso-stage" id="brands-stage" tabindex="0" aria-label="브랜드 진열대 그림" data-fig="brands" style="aspect-ratio:${brandsFig.size}"></div><div class="peek" id="brand-peek" aria-live="polite"></div><div class="hover-tip" hidden></div>`,
  })}
  </div>
  <section class="card" id="brand-info" aria-live="polite"></section>
</section>
<section class="view view-split" data-view="serve" role="tabpanel" hidden>
  <aside class="side"><p class="side-title">마시는 방법</p><div class="chips chips-row">${serveChips}</div></aside>
  <div class="center">
  ${k.plateHtml({
    fig: "Fig 3",
    title: "How to drink",
    hint: "잔을 누르거나 ← → 키",
    readout: "",
    keys: [
      { mark: "raised", label: "잔 속 층의 높이 = 섞는 비율" },
      { mark: "flat", label: "앞쪽: 지거(30/45ml 계량컵)와 바 스푼" },
    ],
    caption: "층은 이해를 돕기 위해 나눠 그렸어요. 실제로는 저으면 섞입니다.",
    body: `<div class="iso-stage" id="serve-stage" tabindex="0" aria-label="즐기는 법 그림" data-fig="serve" style="aspect-ratio:${serveFig.size}"></div><div class="peek" id="serve-peek" aria-live="polite"></div><div class="hover-tip" hidden></div>`,
  })}
  </div>
  <section class="card" id="serve-info" aria-live="polite"></section>
</section>
<section class="view" data-view="guide" role="tabpanel" hidden>
  <div class="guide-split">
  <div class="guide-map">
  ${k.plateHtml({
    fig: "Fig 4",
    title: "Flavor map",
    hint: "점을 누르면 도감으로",
    readout: "20 bottles",
    keys: [{ mark: "raised", label: "가로: 가볍고 산뜻 → 묵직하고 진함" }, { mark: "raised", label: "세로: 순함 → 스모키" }],
    caption: "위치는 대표 보틀을 기준으로 한 대략적인 느낌이에요. 왼쪽 아래일수록 입문하기 쉽고, 오른쪽 위로 갈수록 개성이 강해요.",
    body: `<div class="map-stage">${mapFig.svg}</div>`,
  })}
  </div>
  <section class="section guide-terms">
    <h2>알아두면 편한 용어</h2>
    <dl class="glossary">${glossary.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join("")}</dl>
  </section>
  </div>
</section>
<section class="view" data-view="compare" role="tabpanel" hidden>
  <section class="finder" id="finder" aria-labelledby="finder-h">
    <div class="finder-q">
      <h2 id="finder-h">나에게 맞는 위스키 찾기</h2>
      <p class="section-note">원하는 것을 고르면 브랜드 20병 가운데 잘 맞는 병을 골라 드려요.</p>
      <div class="fq"><span class="fq-label">맛 <small>여러 개 가능</small></span><div class="fq-opts" data-q="flavor" data-multi>${[["fruit","과일 · 꽃"],["honey","꿀 · 바닐라"],["wood","캐러멜 · 나무"],["spice","스파이시"],["sherry","셰리 · 건과일"],["smoky","스모키 · 피트"]].map(([v,t])=>`<button type="button" class="chip" data-v="${v}" aria-pressed="false">${t}</button>`).join("")}</div></div>
      <div class="fq"><span class="fq-label">도수</span><div class="fq-opts" data-q="abv">${[["any","상관없음"],["40","40% 안팎"],["45","43~46%"],["50","50% 이상"]].map(([v,t],i)=>`<button type="button" class="chip" data-v="${v}" aria-pressed="${i===0}">${t}</button>`).join("")}</div></div>
      <div class="fq"><span class="fq-label">느낌</span><div class="fq-opts" data-q="body">${[["any","상관없음"],["light","가볍고 산뜻"],["mid","중간"],["rich","묵직하고 진함"]].map(([v,t],i)=>`<button type="button" class="chip" data-v="${v}" aria-pressed="${i===0}">${t}</button>`).join("")}</div></div>
    </div>
    <div class="finder-result" id="finder-result" aria-live="polite"></div>
  </section>
  <section class="section compare-sec">
    <h2>21가지 종류 한눈에 비교</h2>
    <p class="section-note">곡물, 증류, 통, 피트, 도수를 나란히 놓았어요. 오른쪽 칸의 병을 누르면 브랜드 도감으로 넘어가요.</p>
    <div class="table-wrap">${table}</div>
  </section>
</section>
  <footer class="foot">
    <p>음주는 만 19세 이상, 적당히. 과음은 건강을 해칩니다.</p>
  </footer>
</main>
<script type="module">
${kitSource.replace(/<\/(script)/gi, "<\\/$1")}
const CONFIG = ${JSON.stringify(config)};
const BRAND_CFG = ${JSON.stringify({ P: brandsFig.config.P, order: brandsFig.config.order, brands: BRANDS, cats: CATEGORIES, serves: SERVES.map((s) => ({ id: s.id, ko: s.ko })) })};
const SERVE_CFG = ${JSON.stringify({ serves: SERVES, brands: BRANDS.map((b) => ({ id: b.id, ko: b.ko, c: b.c })) })};
const FIG_VERSION = ${JSON.stringify(FIG_VERSION)};
${liveFile("live-nav.js")}
${liveFile("live.js", "types")}
${liveFile("live-brands.js", "brands")}
${liveFile("live-serve.js", "serve")}
${liveFile("live-guide.js")}
${liveFile("live-finder.js")}
window.WA.boot();
</script>
</body>
</html>
`;
writeFileSync(join(HERE, "index.html"), html);
console.log("wrote index.html", (html.length / 1024).toFixed(0) + " KB");
