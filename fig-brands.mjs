// Fig 2 · 브랜드 도감: 계단식 바 진열대 네 단, 단마다 병 다섯 개.
import * as k from "./kit/iso-kit.mjs";
import * as G from "./kit/lathe.mjs";
import { bottleSvg } from "./parts.mjs";
import { BRANDS, CATEGORIES } from "./brands.mjs";

export function buildBrands() {
  const WIDTH = 960;
  const HEIGHT = 560;
  const TIER_D = 48;
  const RISE = 46;
  const X0 = -140;
  const W = 316;
  const Y0 = -2 * TIER_D;
  const BASE = { x: X0 - 12, y: Y0 - 10, w: W + 24, d: TIER_D * 4 + 22, r: 6 };
  const tierTop = (i) => 8 + (3 - i) * RISE;
  const tierPlan = (i) => ({ x: X0, y: Y0 + i * TIER_D, w: W, d: TIER_D, r: 2 });
  const SLOTS = [-112, -56, 0, 56, 112];

  const P = k.fitProjection(
    [...k.boxCorners(BASE, -14, 0), [X0, Y0, tierTop(0) + 76], [X0 + W, Y0, tierTop(0) + 76]],
    WIDTH,
    HEIGHT,
    { pad: 10, azimuth: 62 },
  );
  const at = (p) => k.iso(p, P);
  const S = (paths, style) => k.solidSvg(paths, style);
  const L = (d, style) => k.lineSvg(d, style);
  const D = (points, style) => k.dotsSvg(points, style);
  const depth = (p) => k.depthOf(p, P);

  const out = [];
  // 받침대
  out.push(`<path class="iso-halo" d="${k.haloOf(BASE, -14, 14, P)}"/>`);
  for (const [x, y] of k.corners(BASE, 14).sort((a, b) => depth([...a, 0]) - depth([...b, 0]))) {
    out.push(S(k.cylinder(x, y, 6, -14, 4, P, 24), { tone: "lo" }));
  }
  out.push(S(k.slabOf(BASE, -10, 10, P, 6, 1.2), { tone: "mid", inner: L(k.sideSeam(BASE, -6, P, 6), { tone: "faint" }) }));
  out.push(D(k.corners(BASE, 6).map(([x, y]) => at([x, y, 0])), { size: 0.5 }));

  const bottles = [];
  CATEGORIES.forEach((cat, i) => {
    const plan = tierPlan(i);
    const top = tierTop(i);
    // 단(계단): 나무 판 느낌의 이음선
    const seams = [];
    for (let z = 10; z < top - 2; z += 10) seams.push(k.sideSeam(plan, z, P, 2));
    out.push(S(k.slabOf(plan, 0, top, P, 2, 0.5), { tone: "mid", inner: L(seams.join(""), { tone: "faint" }) }));
    // 윗면 앞쪽 가장자리 레일과 눈금
    const rail = { x: X0 + 4, y: plan.y + plan.d - 7, w: W - 8, d: 4, r: 0.8 };
    out.push(S(k.slabOf(rail, top, 0.6, P, 2), { tone: "lo", crease: "none" }));
    const t = k.topTicks(rail.x + 4, rail.x + rail.w - 4, 4, 7, rail.y + 0.5, top + 0.6, [1.4, 2.6], P);
    out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
    // 앞면 이름판
    // 오른쪽 옆면의 이름판
    // 진열대 오른쪽 끝, 앞면의 이름판 (병이 가리지 않는 자리)
    const face = plan.y + plan.d;
    const px0 = 134;
    const pw = X0 + W - px0 - 4;
    const ph = i === 3 ? 7.5 : 11;
    const pz = top - ph - 1.5;
    const plate = { x: px0, y: face, w: pw, d: 1.2, r: 0.5 };
    out.push(S(k.slabOf(plate, pz, ph, P, 2, 0.3), { tone: "lo" }));
    out.push(k.faceTextSvg(k.sideMatrix([px0 + 3, face + 1.2], pz + ph / 2 + 1.8, P, "left"), cat.short, { size: 5, tone: "hi" }));
    out.push(D([at([px0 + 1.5, face + 1.2, pz + ph / 2]), at([px0 + pw - 1.5, face + 1.2, pz + ph / 2])], { size: 0.45 }));
    // 이 단의 병들
    const list = BRANDS.filter((b) => b.cat === cat.id);
    const items = list.map((b, j) => {
      const x = SLOTS[j];
      const y = plan.y + plan.d / 2 - 3;
      // 병 아래 작은 받침(코스터)
      const coaster = S(k.cylinder(x, y, 14, top, 1.2, P, 40, 0.3), { tone: "lo" });
      const num = k.faceTextSvg(k.topMatrix([x - 1.2, y + 17.5], top + 0.6, P, "x"), String(j + 1).padStart(2, "0"), { size: 2.4, tone: "lo" });
      const bottle = bottleSvg(b, x, y, top + 1.2, P);
      return { key: depth([x, y, top]), svg: coaster + num, bottle: `<g class="brand" data-brand="${b.id}" style="--c:${b.c};--l:${b.label || "transparent"};--cap:${b.cap}" tabindex="-1" role="button" aria-label="${b.ko}">${bottle.svg}</g>` };
    });
    items.sort((a, b) => a.key - b.key);
    out.push(...items.map((it) => it.svg));
    out.push(...items.map((it) => it.bottle));
    bottles.push(...list.map((b) => b.id));
  });

  const svg = k.figureSvg({
    width: WIDTH,
    height: HEIGHT,
    label: "네 단으로 된 계단식 바 진열대. 뒤쪽 위 단부터 싱글몰트, 블렌디드, 버번과 테네시, 라이와 캐나디안 위스키가 다섯 병씩 놓여 있습니다. 병을 누르면 들려 올라가며 그 위스키의 특징과 레시피가 아래에 나옵니다.",
    body: out,
  });
  return { svg, size: `${WIDTH}/${HEIGHT}`, config: { P, order: bottles } };
}
