// Fig 4 · 맛 지도: 가로 = 가벼움 → 묵직함, 세로 = 순함 → 스모키. 20병을 점으로.
import { BRANDS, CATEGORIES } from "./brands.mjs";

export function buildMap() {
  const W = 960, H = 520;
  const L = 70, R = 30, T = 30, B = 60;
  const X = (v) => L + ((W - L - R) * v) / 10;
  // 세로축은 제곱근 눈금: 대부분의 병이 순한 쪽에 몰려 있어서 아래쪽을 넓게 편다
  const Y = (v) => H - B - (H - T - B) * Math.sqrt(Math.max(0, v) / 10);
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const out = [];
  // 사분면 배경
  out.push(`<rect class="map-q" x="${X(5)}" y="${Y(10)}" width="${X(10) - X(5)}" height="${Y(5) - Y(10)}"/>`);
  out.push(`<rect class="map-q" x="${X(0)}" y="${Y(5)}" width="${X(5) - X(0)}" height="${Y(0) - Y(5)}"/>`);
  // 격자
  for (let i = 0; i <= 10; i++) out.push(`<line class="map-grid${i === 5 ? " mid" : ""}" x1="${X(i)}" y1="${Y(0)}" x2="${X(i)}" y2="${Y(10)}"/>`);
  for (const v of [0.5, 1, 2, 3.5, 5, 7.5, 10]) out.push(`<line class="map-grid${v === 5 ? " mid" : ""}" x1="${X(0)}" y1="${Y(v)}" x2="${X(10)}" y2="${Y(v)}"/>`);
  out.push(`<line class="map-axis" x1="${X(0)}" y1="${Y(0)}" x2="${X(10)}" y2="${Y(0)}"/><line class="map-axis" x1="${X(0)}" y1="${Y(0)}" x2="${X(0)}" y2="${Y(10)}"/>`);
  out.push(`<text class="map-label" x="${X(0)}" y="${Y(0) + 28}">← 가볍고 산뜻</text><text class="map-label" x="${X(10)}" y="${Y(0) + 28}" text-anchor="end">묵직하고 진함 →</text>`);
  out.push(`<text class="map-label" transform="translate(${X(0) - 34} ${Y(0)}) rotate(-90)">순함</text><text class="map-label" transform="translate(${X(0) - 34} ${Y(10)}) rotate(-90)" text-anchor="end">스모키 →</text>`);
  out.push(`<text class="map-corner" x="${X(0.2)}" y="${Y(4.6)}">입문 · 하이볼 추천 구역</text><text class="map-corner" x="${X(9.8)}" y="${Y(9.5)}" text-anchor="end">개성파 · 천천히 니트로</text>`);
  // 점과 이름표 (겹치지 않는 자리를 고른다)
  const placed = [];
  const hit = (r) => placed.some((p) => r.x < p.x + p.w && r.x + r.w > p.x && r.y < p.y + p.h && r.y + r.h > p.y);
  const pts = BRANDS.map((b) => ({ b, x: X(b.taste[0]), y: Y(b.taste[1]) }));
  pts.forEach((p) => placed.push({ x: p.x - 7, y: p.y - 7, w: 14, h: 14 }));
  const labels = [];
  for (const p of [...pts].sort((a, b) => b.y - a.y)) {
    const w = p.b.ko.length * 12.5 + 6, h = 16;
    const tries = [[10, -8, "start"], [-10, -8, "end"], [10, -26, "start"], [-10, 10, "end"], [10, 10, "start"], [-10, -26, "end"], [14, -44, "start"], [-14, 26, "end"]];
    let chosen = tries[0];
    for (const t of tries) {
      const rx = t[2] === "start" ? p.x + t[0] : p.x + t[0] - w;
      const r = { x: rx, y: p.y + t[1], w, h };
      if (!hit(r) && rx > L && rx + w < W - 4) { chosen = t; break; }
    }
    const rx = chosen[2] === "start" ? p.x + chosen[0] : p.x + chosen[0] - w;
    placed.push({ x: rx, y: p.y + chosen[1], w, h });
    labels.push({ p, tx: p.x + chosen[0], ty: p.y + chosen[1] + 12.5, anchor: chosen[2] });
  }
  for (const { p, tx, ty, anchor } of labels) {
    out.push(`<g class="map-pt" data-map-brand="${p.b.id}" style="--c:${p.b.c}" tabindex="0" role="button" aria-label="${esc(p.b.ko)}"><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="12" class="map-hit"/><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="6.5" class="map-dot"/><text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="${anchor}">${esc(p.b.ko)}</text></g>`);
  }
  const legend = CATEGORIES.map((c) => `<span>${esc(c.ko)}</span>`).join("");
  return {
    svg: `<svg class="map-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="20개 위스키의 맛 지도. 가로축은 가벼움에서 묵직함, 세로축은 순함에서 스모키함.">${out.join("")}</svg>`,
    legend,
  };
}
