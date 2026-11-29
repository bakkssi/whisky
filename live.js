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

// ── 부품 위에 마우스를 올리면 말풍선 설명 ──
const bubble = document.getElementById("bench-tip");
const plateBox = stage.closest(".iso-plate");
const used = (key) => W[index].stills.includes(key);
const usedNote = (key) => (used(key) ? "이 위스키에 사용" : "이 위스키에는 쓰지 않음");
const TIPS = {
  board: () => ["매시빌 눈금판", "1 · 곡물 배합", "유리관 높이를 읽는 눈금이에요. 다섯 관을 합치면 100%."],
  bin: (g) => { const i = +g.dataset.i; const gr = C.grains[i]; const v = W[index].grains[i]; return [`${gr.ko} 관`, "1 · 곡물 배합", `${W[index].ko}에는 ${gr.ko}가 ${v}% 들어가요.`]; },
  kiln: () => ["킬른 (건조 가마)", "2 · 몰팅과 건조", "싹 틔운 보리를 말리는 가마. 바닥에서 피트를 태우면 그 연기가 보리에 배요."],
  dial: () => ["피트 다이얼", "2 · 훈연 정도", `몰트에 밴 페놀 함량을 ppm으로 표시해요. 지금 ${W[index].peat} ppm.`],
  column: () => ["연속식 (컬럼) 증류기", "3 · 증류", `기둥 안의 여러 단을 거치며 쉬지 않고 증류해요. 가볍고 깨끗한 원액이 나와요. ${usedNote("column")}.`],
  p1: () => ["1차 단식 증류기 (워시 스틸)", "3 · 증류", `발효액(약 8%)을 끓여 20%대의 로우 와인을 받아요. ${usedNote("p1")}.`],
  p2: () => ["2차 단식 증류기 (스피릿 스틸)", "3 · 증류", `로우 와인을 다시 증류해 70% 안팎의 원액을 받아요. ${usedNote("p2")}.`],
  p3: () => ["3차 단식 증류기", "3 · 증류", `한 번 더 증류하면 더 가볍고 부드러워져요. 아이리시가 주로 써요. ${usedNote("p3")}.`],
  charcoal: () => ["숯 여과통", "3-1 · 숯 여과", `통에 넣기 전 사탕단풍 숯으로 원액을 거르는 '링컨 카운티 공정'. ${usedNote("charcoal")}.`],
  cask: () => ["오크통", "4 · 숙성", `${W[index].caskNote}. 숙성 ${W[index].age}.`],
  bottle: () => ["병입", "5 · 병입", "숙성한 원액에 물을 타 도수를 맞추고 병에 담아요."],
  glass: () => ["테이스팅 글라스", "6 · 시음", `색은 ${W[index].colorNote}. 대부분 통에서 배어 나온 색이에요.`],
  jar: () => ["비중계", "도수 재기", `알코올이 많을수록 액체가 가벼워져 비중계가 더 깊이 가라앉아요. 지금 ${W[index].abv}%.`],
};
let tipFor = null;
function showTip(g, e) {
  const [name, step, text] = TIPS[g.dataset.tip](g);
  bubble.innerHTML = `<span class="bubble-step">${esc(step)}</span><b>${esc(name)}</b><span>${esc(text)}</span>`;
  bubble.hidden = false;
  tipFor = g;
  moveTip(e);
}
function moveTip(e) {
  const box = plateBox.getBoundingClientRect();
  const w = bubble.offsetWidth, h = bubble.offsetHeight;
  let x = e.clientX - box.left - w / 2;
  x = Math.max(8, Math.min(box.width - w - 8, x));
  let y = e.clientY - box.top - h - 18;
  const below = y < 8;
  if (below) y = e.clientY - box.top + 22;
  bubble.classList.toggle("below", below);
  bubble.style.setProperty("--arrow", `${e.clientX - box.left - x}px`);
  bubble.style.transform = `translate(${x}px, ${y}px)`;
}
svg.addEventListener("pointermove", (e) => {
  const g = e.target.closest("[data-tip]");
  if (!g) { bubble.hidden = true; tipFor = null; return; }
  if (g !== tipFor) showTip(g, e); else moveTip(e);
});
svg.addEventListener("pointerleave", () => { bubble.hidden = true; tipFor = null; });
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
