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
  // 글자 폭: 한글 ≈ 글자 크기, 영문·숫자 ≈ 0.6배 (14px 기준)
  const widthOf = (t) => [...t].reduce((s, ch) => s + (/[가-힣]/.test(ch) ? 12.6 : ch === " " ? 3.8 : 7.8), 0) + 6;
  const h = 18;
  // 빽빽한 곳부터: 이웃이 많은 점을 먼저 자리 잡게 한다
  const crowd = (p) => pts.filter((q) => Math.hypot(q.x - p.x, q.y - p.y) < 90).length;
  for (const p of [...pts].sort((a, b) => crowd(b) - crowd(a))) {
    const w = widthOf(p.b.ko);
    const cands = [];
    for (const r of [11, 24, 38, 54]) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, -1], [0, 1], [1, -1], [-1, -1], [1, 1], [-1, 1]]) {
        // 라벨 상자의 기준점: 오른쪽이면 왼쪽 끝을, 왼쪽이면 오른쪽 끝을, 위·아래면 가운데를 점에 맞춘다
        const ax = p.x + dx * r, ay = p.y + dy * r * 0.8;
        const x = dx > 0 ? ax : dx < 0 ? ax - w : ax - w / 2;
        const y = ay - h / 2 + (dy < 0 ? -h / 2 + 4 : dy > 0 ? h / 2 - 4 : 0);
        cands.push({ x, y, r, dx, dy });
      }
    }
    let best = null;
    for (const c of cands) {
      const rect = { x: c.x, y: c.y, w, h };
      if (rect.x < L + 4 || rect.x + w > W - R || rect.y < T || rect.y + h > H - B) continue;
      if (hit(rect)) continue;
      best = c;
      break;
    }
    if (!best) best = cands[0];
    placed.push({ x: best.x, y: best.y, w, h });
    labels.push({ p, x: best.x, y: best.y, w, far: best.r > 12 });
  }
  for (const { p, x, y, w, far } of labels) {
    // 점에서 멀리 떨어진 이름표는 가장 가까운 상자 모서리까지 가는 선으로 잇는다
    const cx = Math.max(x, Math.min(x + w, p.x)), cy = Math.max(y + 2, Math.min(y + h - 2, p.y));
    const lead = far ? `<line class="map-lead" x1="${p.x.toFixed(1)}" y1="${p.y.toFixed(1)}" x2="${cx.toFixed(1)}" y2="${cy.toFixed(1)}"/>` : "";
    out.push(`<g class="map-pt" data-map-brand="${p.b.id}" style="--c:${p.b.c}" tabindex="0" role="button" aria-label="${esc(p.b.ko)}">${lead}<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="12" class="map-hit"/><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="6.5" class="map-dot"/><text x="${(x + 3).toFixed(1)}" y="${(y + h - 4.5).toFixed(1)}">${esc(p.b.ko)}</text></g>`);
  }
  const legend = CATEGORIES.map((c) => `<span>${esc(c.ko)}</span>`).join("");
  return {
    svg: `<svg class="map-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="20개 위스키의 맛 지도. 가로축은 가벼움에서 묵직함, 세로축은 순함에서 스모키함.">${out.join("")}</svg>`,
    legend,
  };
}
