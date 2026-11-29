// 여러 그림이 함께 쓰는 부품: 위아래 단면이 다른 입체(loft), 병, 액체 층.
import * as k from "./kit/iso-kit.mjs";
import * as G from "./kit/lathe.mjs";

const pathOf = k.pathOf;

// 바닥 링 A(zA)에서 위 링 B(zB)로 이어지는 입체. 두 링은 점 개수가 같고 같은 방향이어야 한다.
export function loft(ringA, zA, ringB, zB, P, { cap = true } = {}) {
  const n = ringA.length;
  const A = ringA.map(([x, y]) => [x, y, zA]);
  const B = ringB.map(([x, y]) => [x, y, zB]);
  const V = G.viewOf(P);
  const shades = [[], [], [], []];
  const visible = [];
  // 링이 반시계인지
  let area = 0;
  for (let i = 0; i < n; i++) area += ringA[i][0] * ringA[(i + 1) % n][1] - ringA[(i + 1) % n][0] * ringA[i][1];
  const sign = area > 0 ? 1 : -1;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const e1 = G.sub3(A[j], A[i]);
    const e2 = G.sub3(B[i], A[i]);
    let nrm = G.cross3(e1, e2);
    nrm = G.mul3(nrm, sign);
    const facing = G.dot3(G.unit3(nrm), V) > 1e-6;
    visible.push(facing);
    if (!facing) continue;
    const tone = Math.min(3, G.toneOf(nrm, P));
    shades[tone].push(pathOf([A[i], A[j], B[j], B[i]].map((p) => k.iso(p, P)), true));
  }
  const all = [...A, ...B].map((p) => k.iso(p, P));
  const hull = G.hullOf(all);
  const top = cap ? pathOf(B.map((p) => k.iso(p, P)), true) : "";
  // 윗면과 보이는 옆면이 만나는 선
  const crease = [];
  for (let i = 0; i < n; i++) if (visible[i]) crease.push(pathOf([B[i], B[(i + 1) % n]].map((p) => k.iso(p, P))));
  return { fill: pathOf(hull, true), outline: pathOf(hull, true), crease: crease.join(""), top, shades: shades.map((s) => s.join("")) };
}

export const circlePoints = (cx, cy, r, n) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
});

// 둥근 모서리 삼각형 (꼭짓점 세 개)
export function roundTriangle(cx, cy, r, rc = 3, per = 8, turn = 0) {
  const pts = [];
  for (let c = 0; c < 3; c++) {
    const a = turn + (c / 3) * Math.PI * 2;
    const ccx = cx + Math.cos(a) * (r - 2 * rc);
    const ccy = cy + Math.sin(a) * (r - 2 * rc);
    for (let s = 0; s <= per; s++) {
      const t = a - Math.PI / 3 + ((2 * Math.PI) / 3) * (s / per);
      pts.push([ccx + rc * Math.cos(t), ccy + rc * Math.sin(t)]);
    }
  }
  return pts;
}

// 링의 각 점을 중심에서 반지름 r인 원 위의 같은 방향 점으로
const toCircle = (ring, cx, cy, r) => ring.map(([x, y]) => {
  const a = Math.atan2(y - cy, x - cx);
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
});
const grow = (ring, cx, cy, by) => ring.map(([x, y]) => {
  const dx = x - cx, dy = y - cy, l = Math.hypot(dx, dy) || 1;
  return [x + (dx / l) * by, y + (dy / l) * by];
});

const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (points, style) => k.dotsSvg(points, style);

// 병 하나. 바닥 중심 (x, y, z0). 반환: svg 문자열과 높이.
export function bottleSvg(spec, x, y, z0, P) {
  const s = spec.shape;
  const NR = 3.6; // 목 반지름
  const out = [];
  const at = (p) => k.iso(p, P);
  const F = G.frameAlong([x, y, z0], [0, 0, 1]);
  const bodyTop = z0 + s.h;
  const neckBase = bodyTop + s.shoulder;
  const neckTop = neckBase + s.neck;
  const labelA = z0 + s.h * 0.2;
  const labelB = z0 + s.h * 0.78;
  out.push(`<path class="iso-halo" d="${k.haloOf({ x: x - 12, y: y - 12, w: 24, d: 24, r: 12 }, z0, 1, P)}" style="filter:blur(4px)"/>`);
  const body = [];
  let ring = null;
  if (s.type === "round" || s.type === "decanter") {
    const r = s.r;
    const prof = s.type === "round"
      ? [[0, r - 0.8], [0.9, r, 1], [s.h, r, 1], [s.h + s.shoulder * 0.4, r * 0.84, 1], [s.h + s.shoulder * 0.8, r * 0.45, 1], [s.h + s.shoulder, NR, 1], [s.h + s.shoulder + s.neck, NR]]
      : [[0, r - 1.2], [1.2, r, 1], [s.h * 0.45, r + 0.6, 1], [s.h, r * 0.9, 1], [s.h + s.shoulder * 0.5, r * 0.6, 1], [s.h + s.shoulder, NR, 1], [s.h + s.shoulder + s.neck, NR]];
    body.push(S(G.solidOf(prof, F, P), { tone: "hi", crease: "none" }));
    if (spec.label) {
      const lr = s.type === "round" ? r + 0.15 : r + 0.7;
      const band = G.lathe([[labelA - z0, lr], [labelB - z0, lr]], F, P, { rims: "none", fill: "facets" });
      band.top = "";
      band.outline = G.arcOf(F, labelA - z0, lr, P) + G.arcOf(F, labelB - z0, lr, P);
      const lines = [0.38, 0.5, 0.6].map((t) => G.arcOf(F, labelA - z0 + (labelB - labelA) * t, lr + 0.02, P, { from: 0, to: Math.PI * 2 })).join("");
      body.push(`<g class="lbl">${S(band, { tone: "mid", crease: "none", inner: L(lines, { tone: "faint" }) })}</g>`);
    }
    if (s.type === "decanter") {
      // 어깨의 깎은 면(패싯) 느낌
      const facets = G.ribsOf(F, s.h + 0.5, s.h + s.shoulder * 0.45, r * 0.88, 16, P, { r1: r * 0.62, fade: [0.12, 0.5] });
      body.push(k.fadedSvg(facets, { tone: "lo" }));
      body.push(L(G.arcOf(F, s.h * 0.45, r + 0.62, P), { tone: "faint" }));
    }
  } else {
    if (s.type === "tri") ring = roundTriangle(x, y, s.r, 3.2, 8, Math.PI / 4);
    else ring = k.ringOf({ x: x - s.w / 2, y: y - s.d / 2, w: s.w, d: s.d, r: s.type === "flask" ? 3 : 3.4 }, 6);
    const bodyPaths = k.extrude(ring, z0, s.h, P, { convex: true, bevel: 0 });
    bodyPaths.top = "";
    body.push(S(bodyPaths, { tone: "hi", crease: "none" }));
    // 어깨: 두 단계 loft로 부드럽게
    const mid = ring.map(([px, py]) => [x + (px - x) * 0.72, y + (py - y) * 0.72]);
    const midR = toCircle(ring, x, y, NR + 0.4);
    const half = mid.map(([px, py], i) => [(px + midR[i][0]) / 2 + (px - x) * 0.05, (py + midR[i][1]) / 2 + (py - y) * 0.05]);
    body.push(S(loft(ring, bodyTop, mid, bodyTop + s.shoulder * 0.45, P, { cap: false }), { tone: "hi", crease: "none" }));
    body.push(S(loft(mid, bodyTop + s.shoulder * 0.45, half, bodyTop + s.shoulder * 0.8, P, { cap: false }), { tone: "hi", crease: "none" }));
    body.push(S(loft(half, bodyTop + s.shoulder * 0.8, toCircle(ring, x, y, NR), neckBase, P, { cap: false }), { tone: "hi", crease: "none" }));
    body.push(S(k.cylinder(x, y, NR, neckBase, s.neck, P, 24), { tone: "hi", crease: "none" }));
    if (spec.label) {
      const lring = grow(ring, x, y, 0.3);
      const seams = [0.38, 0.5, 0.6].map((t) => k.ringSeam(lring, labelA + (labelB - labelA) * t, P)).join("");
      const lp = k.extrude(lring, labelA, labelB - labelA, P, { convex: true });
      lp.fill = lp.shades.filter(Boolean).join("");
      lp.top = "";
      lp.crease = "";
      lp.outline = k.ringSeam(lring, labelA, P) + k.ringSeam(lring, labelB, P);
      body.push(`<g class="lbl">${S(lp, { tone: "mid", crease: "none", inner: L(seams, { tone: "faint" }) })}</g>`);
    }
    if (spec.hex) {
      // 거북 등껍질 무늬: 보이는 두 면에 점 격자
      const dots = [];
      for (let zz = z0 + 3; zz < labelA - 1; zz += 3) for (let t = -0.4; t <= 0.41; t += 0.2) {
        dots.push(at([x + s.w / 2 + 0.1, y + t * s.d, zz]));
        dots.push(at([x + t * s.w, y + s.d / 2 + 0.1, zz]));
      }
      body.push(D(dots, { size: 0.5, tone: "lo" }));
    }
  }
  out.push(`<g class="btl">${body.join("")}</g>`);
  // 유리 하이라이트
  const [vx, vy] = k.towardViewer(P);
  const rr = s.type === "round" || s.type === "decanter" ? s.r : s.type === "tri" ? s.r * 0.6 : Math.min(s.w, s.d) / 2;
  const hl = [];
  for (let zz = z0 + 3; zz <= z0 + s.h * 0.18; zz += 1) hl.push(at([x + (vx * 0.45 + vy * 0.9) * rr, y + (vy * 0.45 - vx * 0.9) * rr, zz]));
  if (hl.length > 2) out.push(k.fadeLineSvg(hl, { fade: [1.5, 1.5], tone: "hi" }));
  // 목의 띠
  out.push(L(k.sideArc(x, y, NR, neckTop - 3, P, 16), { tone: "lo" }));
  // 마개
  const cap = [];
  if (s.capType === "cork") {
    cap.push(S(k.cylinder(x, y, NR + 0.5, neckTop, 1.4, P, 24), { tone: "mid" }));
    cap.push(S(k.cylinder(x, y, NR + 1.4, neckTop + 1.4, 5.5, P, 24, 0.4), { tone: "mid" }));
  } else if (s.capType === "screw") {
    cap.push(S(k.cylinder(x, y, NR + 0.7, neckTop - 4, 6.5, P, 24, 0.4), { tone: "mid" }));
    cap.push(L(k.knurl(x, y, NR + 0.7, neckTop - 4, neckTop + 2.5, 22, P), { tone: "lo" }));
  } else if (s.capType === "wax") {
    cap.push(S(k.cylinder(x, y, NR + 1.2, neckTop - 5, 7.5, P, 24, 0.4), { tone: "mid" }));
    const drips = [];
    for (let i = 0; i < 7; i++) {
      const a = Math.atan2(vy, vx) - 1.2 + i * 0.4;
      const len = [5, 8, 4, 10, 6, 7, 4][i];
      const px = x + Math.cos(a) * (NR + 1.25), py = y + Math.sin(a) * (NR + 1.25);
      drips.push(k.segment([px, py, neckTop - 5], [px, py, neckTop - 5 - len], P));
    }
    cap.push(`<path class="iso-line drip" d="${drips.join("")}"/>`);
  } else if (s.capType === "crown") {
    cap.push(S(G.solidOf([[0, NR + 0.6], [2.5, NR + 2.4, 1], [5, NR + 2.6, 1], [6.5, NR + 1, 1], [8.5, 1.4, 1], [9, 0.6]], G.frameAlong([x, y, neckTop - 2], [0, 0, 1]), P), { tone: "mid" }));
    cap.push(D(G.dotsOf(G.frameAlong([x, y, neckTop - 2], [0, 0, 1]), 4, NR + 2.65, 12, P, { fade: [0.05, 0.4] }), { size: 0.6, tone: "hi" }));
  }
  out.push(`<g class="cap">${cap.join("")}</g>`);
  return { svg: out.join(""), top: neckTop + 6 };
}
