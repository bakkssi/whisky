// Fig 3 · 즐기는 법: 바 카운터 위 매트에 잔 다섯 개. 잔 속 층의 높이가 섞는 비율 그대로다.
import * as k from "./kit/iso-kit.mjs";
import * as G from "./kit/lathe.mjs";
import { SERVES } from "./brands.mjs";

export function buildServe() {
  const WIDTH = 960;
  const HEIGHT = 460;
  const COUNTER = { x: -172, y: -44, w: 344, d: 104, r: 6 };
  const MAT = { x: -162, y: -30, w: 250, d: 58, r: 4 };
  const MAT_H = 2.2;
  const XS = [-136, -88, -38, 12, 62];
  const GY = -2;

  const P = k.fitProjection([...k.boxCorners(COUNTER, -16, 0), [COUNTER.x, COUNTER.y, 70], [COUNTER.x + COUNTER.w, COUNTER.y, 70]], WIDTH, HEIGHT, { pad: 22, azimuth: 66 });
  const at = (p) => k.iso(p, P);
  const S = (paths, style) => k.solidSvg(paths, style);
  const L = (d, style) => k.lineSvg(d, style);
  const D = (points, style) => k.dotsSvg(points, style);
  const depth = (p) => k.depthOf(p, P);
  const up = (x, y, z) => G.frameAlong([x, y, z], [0, 0, 1]);
  const [vx, vy] = k.towardViewer(P);

  const out = [];
  // 카운터
  out.push(`<path class="iso-halo" d="${k.haloOf(COUNTER, -16, 16, P)}"/>`);
  for (const [x, y] of k.corners(COUNTER, 16).sort((a, b) => depth([...a, 0]) - depth([...b, 0]))) out.push(S(k.cylinder(x, y, 6, -16, 4, P, 24), { tone: "lo" }));
  const grain = [];
  for (let z = -10; z < -1; z += 3) grain.push(k.sideSeam(COUNTER, z, P, 6));
  out.push(S(k.slabOf(COUNTER, -12, 12, P, 6, 1.2), { tone: "mid", inner: L(grain.join(""), { tone: "faint" }) }));
  out.push(D(k.corners(COUNTER, 6).map(([x, y]) => at([x, y, 0])), { size: 0.5 }));
  // 바 매트: 고무 판 + 위의 골
  out.push(S(k.slabOf(MAT, 0, MAT_H, P, 4, 0.4), { tone: "mid" }));
  const inner = k.insetPlan(MAT, 3);
  out.push(L(k.planOutline(inner, MAT_H, P, 4), { tone: "lo" }));
  const ribs = [];
  for (let y = inner.y + 4; y < inner.y + inner.d - 2; y += 4) ribs.push(k.lineOnTop([inner.x, y], [inner.x + inner.w, y], MAT_H, P));
  out.push(L(ribs.join(""), { tone: "faint" }));

  // 이름 새김 (매트 앞 띠)
  const strip = { x: MAT.x + 2, y: MAT.y + MAT.d + 4, w: MAT.w - 4, d: 9, r: 1 };
  out.push(S(k.slabOf(strip, 0, 0.6, P, 2), { tone: "lo", crease: "none" }));
  SERVES.forEach((s, i) => out.push(k.faceTextSvg(k.topMatrix([XS[i], strip.y + 6], 0.6, P, "x"), s.en, { size: 3.2, tone: "mid", anchor: "middle" })));
  const t = k.topTicks(strip.x + 3, strip.x + strip.w - 3, 4, 17, strip.y + 0.6, 0.6, [1.2, 2.2], P);
  out.push(L(t.minor, { tone: "faint" }), L(t.major, { tone: "lo" }));

  // 잔 정의: outer = 바깥 윤곽 [z, r], base = 잔 바닥 두께, rin(z) = 안쪽 반지름, top = 액체 높이
  const lin = (z0, r0, z1, r1) => (z) => r0 + ((r1 - r0) * (z - z0)) / (z1 - z0);
  const GLASSES = {
    shot: { outer: [[0, 7.6], [5, 7.8], [24, 8.8]], base: 5, rin: lin(5, 6.8, 24, 7.9), top: 15 },
    rocks: { outer: [[0, 13.6], [4.5, 13.6], [28, 14.6]], base: 4.5, rin: lin(4.5, 12.6, 28, 13.6), top: 16 },
    highball: { outer: [[0, 10.2], [4, 10.2], [62, 11]], base: 4, rin: lin(4, 9.2, 62, 10), top: 52 },
    mizuwari: { outer: [[0, 10.2], [4, 10.2], [56, 11]], base: 4, rin: lin(4, 9.2, 56, 10), top: 46 },
  };
  const COUPE_BOWL = (z) => {
    const t = Math.max(0, Math.min(1, (z - 23) / 9));
    return 1.2 + 13.4 * Math.sqrt(t);
  };

  const glassSvg = (s, x, y) => {
    const parts = [`<path class="iso-halo" d="${k.haloOf({ x: x - 13, y: y - 13, w: 26, d: 26, r: 13 }, MAT_H, 1, P)}" style="filter:blur(4px)"/>`];
    const z0 = MAT_H;
    const F = up(x, y, z0);
    const total = s.layers.reduce((a, [, v]) => a + v, 0);
    if (s.id === "cocktail") {
      // 쿠페: 받침, 다리, 그릇
      parts.push(`<g class="glass">${S(G.solidOf([[0, 10], [1.4, 10], [2.4, 3, 1], [4, 1.5, 1]], F, P), { tone: "mid", crease: "none" })}</g>`);
      parts.push(`<g class="glass">${S(G.solidOf([[3.5, 1.4], [12, 1.2, 1], [13, 2, 1], [14, 1.2, 1], [22, 1.6, 1], [23, 2.4]], F, P), { tone: "mid", crease: "none" })}</g>`);
      const bowl = [[23, 2.4], [24, 6.5, 1], [26, 10.2, 1], [29, 13.4, 1], [32, 14.8]];
      parts.push(`<g class="glass">${S(G.solidOf(bowl, F, P), { tone: "mid", crease: "none" })}</g>`);
      let za = 23.6;
      const zTop = 29.5;
      s.layers.forEach(([kind, v]) => {
        const zb = za + ((zTop - 23.6) * v) / total;
        const prof = [];
        for (let i = 0; i <= 6; i++) {
          const z = za + ((zb - za) * i) / 6;
          prof.push([z, Math.max(0.4, COUPE_BOWL(z) - 0.8), i > 0 && i < 6 ? 1 : 0]);
        }
        parts.push(`<g class="liq liq-${kind}">${S(G.solidOf(prof, F, P), { tone: "mid", crease: "none" })}</g>`);
        za = zb;
      });
      // 체리와 칵테일 픽
      const c = [x + vx * 2 - vy * 4, y + vy * 2 + vx * 4, z0 + 30.5];
      parts.push(L(k.segment([c[0] - vy * 3, c[1] + vx * 3, c[2] - 1], [c[0] + vy * 9, c[1] - vx * 9, c[2] + 6], P), { tone: "mid" }));
      parts.push(`<g class="cherry">${S(G.sphereOf(c, 2.6, P), { tone: "mid", crease: "none" })}</g>`);
      parts.push(D([at([c[0] + vy * 9, c[1] - vx * 9, c[2] + 6])], { size: 0.8, tone: "hi" }));
      parts.push(L(G.circleOf(F, 32, 14.8, P, 64), { tone: "hi" }));
      parts.push(L(G.solidOf(bowl, F, P).outline, { tone: "hi" }));
      return parts.join("");
    }
    const g = GLASSES[s.id];
    const outer = [...g.outer];
    const body = G.solidOf(outer, F, P);
    parts.push(`<g class="glass">${S(body, { tone: "mid", crease: "none" })}</g>`);
    // 액체 층
    let za = g.base;
    s.layers.forEach(([kind, v]) => {
      const zb = za + ((g.top - g.base) * v) / total;
      parts.push(`<g class="liq liq-${kind}">${S(G.solidOf([[za, g.rin(za)], [zb, g.rin(zb)]], F, P), { tone: "mid", crease: "none" })}</g>`);
      if (kind === "soda") {
        const bubbles = [];
        for (let i = 0; i < 26; i++) {
          const a = i * 2.39996;
          const rr = g.rin(za) * (0.25 + 0.65 * ((i * 0.37) % 1));
          const zz = za + 2 + ((i * 7.3) % (zb - za - 4));
          const p = [x + Math.cos(a) * rr, y + Math.sin(a) * rr, z0 + zz];
          if (G.dot3([Math.cos(a), Math.sin(a), 0], G.viewOf(P)) < -0.2) continue;
          bubbles.push(at(p));
        }
        parts.push(`<g class="bubbles">${D(bubbles, { size: 0.7, tone: "hi" })}</g>`);
      }
      za = zb;
    });
    // 얼음
    const cube = (cx, cy, cz, a) => `<g class="ice">${S(k.slabOf({ x: cx - a / 2, y: cy - a / 2, w: a, d: a, r: a * 0.14 }, cz, a, P, 4, 0.5), { tone: "hi", crease: "lo" })}</g>`;
    if (s.ice === "big") parts.push(cube(x, y, z0 + g.base + 0.4, 15));
    if (s.ice === "cubes") {
      [[-1.5, 1.2, 0], [1.6, -1.4, 13], [-1, -1, 26], [1.2, 1, 38]].forEach(([dx, dy, dz]) => {
        if (g.base + dz + 9 < g.top + 4) parts.push(cube(x + dx, y + dy, z0 + g.base + 0.5 + dz, 9));
      });
    }
    // 유리 윤곽, 테두리, 하이라이트
    const rimZ = outer[outer.length - 1][0];
    const rimR = outer[outer.length - 1][1];
    parts.push(L(G.circleOf(F, rimZ, rimR, P, 64), { tone: "hi" }));
    parts.push(L(G.circleOf(F, rimZ, rimR - 0.9, P, 64), { tone: "lo" }));
    parts.push(L(G.arcOf(F, g.base, g.rin(g.base) + 0.9, P), { tone: "mid" }));
    parts.push(L(body.outline, { tone: "hi" }));
    const hl = [];
    for (let z = g.base + 2; z <= rimZ - 3; z += 2) hl.push(at([x + (vx * 0.45 - vy * 0.88) * rimR, y + (vy * 0.45 + vx * 0.88) * rimR, z0 + z]));
    parts.push(k.fadeLineSvg(hl, { fade: [3, 3], tone: "hi" }));
    // 하이볼 레몬 껍질
    if (s.id === "highball") {
      const peel = [];
      for (let i = 0; i <= 14; i++) {
        const a = -0.6 + i * 0.12;
        peel.push(at([x + Math.cos(a) * (rimR - 1.5), y + Math.sin(a) * (rimR - 1.5), z0 + rimZ - 2 - i * 0.7]));
      }
      parts.push(`<path class="iso-line peel" d="${k.pathOf(peel)}"/>`);
    }
    return parts.join("");
  };

  const items = SERVES.map((s, i) => ({ key: depth([XS[i], GY, 0]), svg: `<g class="serve" data-serve="${s.id}" role="button" tabindex="-1" aria-label="${s.ko}">${glassSvg(s, XS[i], GY)}</g>` }));

  // 지거 (계량 컵): 30ml / 45ml
  const jx = 116, jy = -16;
  const J = up(jx, jy, 0);
  const jig = [`<path class="iso-halo" d="${k.haloOf({ x: jx - 6, y: jy - 6, w: 12, d: 12, r: 6 }, 0, 1, P)}" style="filter:blur(3px)"/>`];
  jig.push(S(G.solidOf([[0, 5.6], [0.6, 5.8], [9, 2.2, 1], [10.5, 2.2], [12, 2.4, 1], [21, 6.4], [21.6, 6.2]], J, P), { tone: "hi", crease: "none", inner: L(G.arcOf(J, 10.5, 2.25, P) + G.arcOf(J, 16, 4.4, P, { slope: 0.44 }) + G.arcOf(J, 18.5, 5.4, P, { slope: 0.44 }), { tone: "lo" }) }));
  jig.push(L(G.circleOf(J, 21.6, 6.2, P, 48), { tone: "mid" }));
  items.push({ key: depth([jx, jy, 0]), svg: jig.join("") });
  // 바 스푼 (누운 상태)
  const sp = [];
  const SA = G.frameAlong([96, 22, 1.4], [1, 0, 0]);
  sp.push(S(G.solidOf([[0, 0.7], [70, 0.7]], SA, P), { tone: "hi", crease: "none" }));
  sp.push(L(k.coil(108, 150, [22, 1.4], 0.75, 9, "x", P, 10).front, { tone: "lo" }));
  sp.push(S(G.sphereOf([93.5, 22, 1.6], 1.6, P), { tone: "hi" }));
  sp.push(`<g>${S(G.solidOf([[0, 0.4], [1, 2.6, 1], [5, 2.8, 1], [8, 0.6]], G.frameAlong([166, 22, 1.4], [1, 0, 0]), P), { tone: "hi" })}</g>`);
  items.push({ key: depth([130, 22, 0]), svg: sp.join("") });

  items.sort((a, b) => a.key - b.key);
  out.push(...items.map((i) => i.svg));

  const svg = k.figureSvg({
    width: WIDTH,
    height: HEIGHT,
    label: "바 카운터 위 매트에 잔 다섯 개가 놓여 있습니다. 왼쪽부터 샷 글라스, 큰 얼음이 든 온더록 잔, 얼음과 탄산수가 든 하이볼 잔, 물을 탄 미즈와리 잔, 체리를 올린 칵테일 쿠페. 잔 속 층의 높이는 위스키와 다른 재료를 섞는 비율입니다. 앞에는 계량 지거와 바 스푼이 있습니다.",
    body: out,
  });
  return { svg };
}
