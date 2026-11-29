// 페이지에서 그림을 움직이는 코드. iso-kit 함수(cylinder, lineOnTop, translateAlong)와 CONFIG가 앞에 인라인된다.
const C = CONFIG;
const P = C.P;
const W = C.whiskies;
const stage = document.getElementById("bench-stage");
const svg = stage.querySelector("svg");
const readout = stage.closest(".iso-plate").querySelector("[data-readout]");
const info = document.getElementById("info");
const tabs = [...document.querySelectorAll(".view[data-view=anatomy] .tab")];
const still = matchMedia("(prefers-reduced-motion: reduce)");
const needle = svg.querySelector('[data-part="needle"]');
const hydro = svg.querySelector('[data-part="hydrometer"]');
const caskText = svg.querySelector("[data-cask-text] text");
const caskAge = svg.querySelector("[data-cask-age] text");
const stillGroups = [...svg.querySelectorAll("[data-still]")];
const bins = [...svg.querySelectorAll("[data-bin]")].map((g) => ({
  g,
  fill: g.querySelector(".iso-fill"),
  shades: [...g.querySelectorAll(".iso-shade")],
  top: g.querySelector(".iso-top"),
  edge: g.querySelector(".iso-edge"),
}));

// ── 상태 ──
let index = 0;
const now = { grains: [...W[0].grains], peat: W[0].peat, abv: W[0].abv };
let frame = 0, last = 0, visible = true, clock = 0;

const needleAt = (ppm, wobble) => {
  const a = C.SWEEP_FROM + C.SWEEP * Math.min(1, Math.max(0, ppm / C.PEAT_MAX)) + wobble;
  const [x, y] = C.DIAL;
  return lineOnTop([x - Math.sin(a) * 3, y + Math.cos(a) * 3], [x + Math.sin(a) * (C.DIAL_R - 3.6), y - Math.cos(a) * (C.DIAL_R - 3.6)], C.DIAL_TOP + 0.2, P);
};

function drawBins() {
  bins.forEach((b, i) => {
    const h = (C.BIN_H * now.grains[i]) / 100;
    if (h < 0.3) { b.g.style.display = "none"; return; }
    b.g.style.display = "";
    const [x, y] = C.bins[i];
    const p = cylinder(x, y, C.BIN_R - 0.5, C.BIN_Z, h, P, 28);
    b.fill.setAttribute("d", p.fill);
    b.shades.forEach((s, k) => s.setAttribute("d", p.shades[k] || ""));
    b.top.setAttribute("d", p.top);
    b.edge.setAttribute("d", p.outline);
  });
}

function draw() {
  drawBins();
  const calm = still.matches;
  const wobble = calm ? 0 : Math.sin(clock * 2.1) * 0.012 + Math.sin(clock * 5.3) * 0.005;
  needle.setAttribute("d", needleAt(now.peat, wobble));
  // 알코올이 많을수록 액체가 가벼워져 비중계가 더 깊이 가라앉는다 (40% → 기준, 1%마다 0.9 단위)
  const bob = calm ? 0 : Math.sin(clock * 1.3) * 0.35;
  hydro.setAttribute("transform", translateAlong(P, [0, 0, C.HYDRO_REST - (now.abv - 40) * 0.9 + bob]));
  const w = W[index];
  const text = `${w.en} · peat ${Math.round(now.peat)} ppm · ${now.abv.toFixed(1)}% ABV`;
  if (readout.textContent !== text) readout.textContent = text;
}

function tick(time) {
  const dt = last ? Math.min((time - last) / 1000, 1 / 30) : 1 / 60;
  last = time;
  clock += dt;
  const w = W[index];
  const calm = still.matches;
  const ease = (a, b, s) => (calm ? b : a + (b - a) * (1 - Math.exp(-dt / s)));
  now.grains = now.grains.map((g, i) => ease(g, w.grains[i], 0.35));
  now.peat = ease(now.peat, w.peat, 0.45);
  now.abv = ease(now.abv, w.abv, 0.5);
  draw();
  const settled = now.grains.every((g, i) => Math.abs(g - w.grains[i]) < 0.05) && Math.abs(now.peat - w.peat) < 0.05 && Math.abs(now.abv - w.abv) < 0.01;
  frame = visible && !(calm && settled) ? requestAnimationFrame(tick) : 0;
}
const run = () => { if (!frame && visible) { last = 0; frame = requestAnimationFrame(tick); } };
new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; if (visible) run(); }, { rootMargin: "80px 0px" }).observe(stage);

const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function renderInfo(w) {
  const grains = C.grains.map((g, i) => ({ ...g, v: w.grains[i] })).filter((g) => g.v > 0);
  info.style.setProperty("--dram", w.color);
  info.innerHTML = `
    <div class="info-head">
      <span class="info-swatch" aria-hidden="true"></span>
      <div>
        <p class="info-region">${esc(w.region)}</p>
        <h2>${esc(w.ko)} <span>${esc(w.en)}</span></h2>
        <p class="info-tag">${esc(w.tagline)}</p>
      </div>
    </div>
    <div class="facts">
      <div class="fact"><span>곡물</span><b>${esc(w.grainNote)}</b><div class="bar">${grains.map((g) => `<i class="bar-${g.id}" style="width:${g.v}%" title="${esc(g.ko)} ${g.v}%"></i>`).join("")}</div><small>${grains.map((g) => `${esc(g.ko)} ${g.v}%`).join(" · ")}</small></div>
      <div class="fact"><span>피트</span><b>${esc(w.peatNote)}</b><div class="meter"><i style="width:${Math.min(100, (w.peat / C.PEAT_MAX) * 100)}%"></i></div><small>${w.peat} ppm</small></div>
      <div class="fact"><span>증류</span><b>${esc(w.stillNote)}</b></div>
      <div class="fact"><span>숙성 통</span><b>${esc(w.caskNote)}</b></div>
      <div class="fact"><span>색 · 도수</span><b>${esc(w.colorNote)} · ${w.abv}%</b></div>
    </div>
    <div class="cols">
      <div><h3>이런 맛이 나요</h3><ul class="notes">${w.notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul></div>
      <div><h3>이렇게 마셔 보세요</h3><ul class="list">${w.serve.map((n) => `<li>${esc(n)}</li>`).join("")}</ul></div>
      <div><h3>입문 추천 보틀</h3><ul class="list">${w.bottles.map((n) => `<li>${esc(n)}</li>`).join("")}</ul></div>
    </div>
    <p class="rule"><b>규칙 한 줄</b> ${esc(w.rule)}</p>
    <p class="tip">💡 ${esc(w.tip)}</p>`;
}

function select(next, focus = false, fromUser = true) {
  index = (next + W.length) % W.length;
  const w = W[index];
  tabs.forEach((t, i) => {
    t.setAttribute("aria-selected", String(i === index));
    t.tabIndex = i === index ? 0 : -1;
  });
  openGroup(tabs[index].closest(".tab-group"));
  if (focus) tabs[index].focus();
  svg.style.setProperty("--dram", w.color);
  stillGroups.forEach((g) => g.toggleAttribute("data-on", w.stills.includes(g.dataset.still)));
  caskText.textContent = w.cask;
  caskAge.textContent = w.age === "NAS" ? "NAS" : w.age.replace("년", " YRS");
  renderInfo(w);
  if (fromUser) window.WA.setSub("anatomy", w.id);
  run();
}

tabs.forEach((t, i) => t.addEventListener("click", () => select(i)));
// 나라별 아코디언: 한 번에 한 묶음만 펼친다
const groups = [...document.querySelectorAll(".view[data-view=anatomy] .tab-group")];
function openGroup(g, toggle = false) {
  const open = toggle ? !g.hasAttribute("data-open") : true;
  groups.forEach((x) => {
    const on = x === g ? open : false;
    x.toggleAttribute("data-open", on);
    x.querySelector(".tab-group-label").setAttribute("aria-expanded", String(on));
  });
}
groups.forEach((g) => g.querySelector(".tab-group-label").addEventListener("click", () => openGroup(g, true)));
const keys = (e) => {
  let to = null;
  if (e.key === "ArrowRight" || e.key === "ArrowDown") to = index + 1;
  if (e.key === "ArrowLeft" || e.key === "ArrowUp") to = index - 1;
  if (e.key === "Home") to = 0;
  if (e.key === "End") to = W.length - 1;
  if (to === null) return;
  e.preventDefault();
  select(to, e.currentTarget !== stage);
};
document.querySelector(".view[data-view=anatomy] .tabs").addEventListener("keydown", keys);
stage.addEventListener("keydown", keys);

const start = W.findIndex((w) => w.id === window.WA.sub("anatomy"));
window.addEventListener("wa:sub", (e) => { if (e.detail.name === "anatomy") { const i = W.findIndex((w) => w.id === e.detail.sub); if (i >= 0) select(i, false, false); } });
now.grains = [...W[Math.max(0, start)].grains];
now.peat = W[Math.max(0, start)].peat;
now.abv = W[Math.max(0, start)].abv;
select(Math.max(0, start), false, false);
draw();
