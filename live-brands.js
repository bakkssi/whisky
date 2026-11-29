// Fig 2 · 브랜드 도감: 병을 고르면 들려 올라가고 아래에 특징과 레시피가 나온다.
const B = BRAND_CFG;
const stage = document.getElementById("brands-stage");
const readout = stage.closest(".iso-plate").querySelector("[data-readout]");
const card = document.getElementById("brand-info");
const chips = [...document.querySelectorAll("[data-brand-chip]")];
const groups = new Map([...stage.querySelectorAll("[data-brand]")].map((g) => [g.dataset.brand, g]));
const byId = new Map(B.brands.map((b) => [b.id, b]));
const catOf = new Map(B.cats.map((c) => [c.id, c]));
const serveName = new Map(B.serves.map((s) => [s.id, s.ko]));
const still = matchMedia("(prefers-reduced-motion: reduce)");
const LIFT = 12;
const HOVER = 4;
const peek = document.getElementById("brand-peek");
const tip = stage.closest(".iso-plate").querySelector(".hover-tip");
let hovered = null;
const lift = new Map(B.order.map((id) => [id, { at: 0, rate: 0 }]));
let current = B.order[0];
let frame = 0, last = 0, visible = true;

const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function render(b) {
  const cat = catOf.get(b.cat);
  const r = b.recipe;
  card.style.setProperty("--dram", b.c);
  card.innerHTML = `
    <div class="info-head">
      <span class="mini-bottle" aria-hidden="true"></span>
      <div>
        <p class="info-region">${esc(cat.ko)} · ${esc(b.origin)}</p>
        <h2>${esc(b.ko)} <span>${esc(b.en)}</span></h2>
        <p class="info-tag">${esc(b.point)}</p>
      </div>
    </div>
    <div class="facts facts-3">
      <div class="fact"><span>도수</span><b>${b.abv}%</b></div>
      <div class="fact"><span>분류</span><b>${esc(cat.ko)}</b></div>
      <div class="fact"><span>추천 음용</span><b>${esc(serveName.get(r.serve) || "")}</b></div>
    </div>
    <div><h3 class="h3">이런 맛이 나요</h3><ul class="notes">${b.notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul></div>
    <div class="recipe">
      <div class="recipe-head"><span class="recipe-badge">추천 레시피</span><h3>${esc(r.name)}</h3></div>
      <div class="recipe-body">
        <table class="ingredients"><tbody>${r.items.map(([n, a]) => `<tr><td>${esc(n)}</td><td>${esc(a)}</td></tr>`).join("")}</tbody></table>
        <ol class="steps">${r.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
      </div>
      <button type="button" class="link-btn" data-go-serve="${r.serve}">'${esc(serveName.get(r.serve) || "")}' 마시는 법 그림으로 보기 →</button>
    </div>`;
  const g = groups.get(b.id);
  const box = g.getBBox();
  const pad = 3;
  const clone = g.cloneNode(true);
  clone.removeAttribute("transform");
  clone.removeAttribute("data-on");
  clone.removeAttribute("tabindex");
  clone.removeAttribute("role");
  clone.querySelectorAll(".iso-halo").forEach((h) => h.remove());
  card.querySelector(".mini-bottle").innerHTML = `<svg class="iso-svg" viewBox="${box.x - pad} ${box.y - pad} ${box.width + pad * 2} ${box.height + pad * 2}">${clone.outerHTML}</svg>`;
  card.querySelector("[data-go-serve]").addEventListener("click", (e) => {
    window.WA.show("serve", { sub: e.currentTarget.dataset.goServe });
    window.WA.selectServe && window.WA.selectServe(e.currentTarget.dataset.goServe);
  });
}

function select(id, { focus = false, fromUser = true } = {}) {
  if (!byId.has(id)) id = B.order[0];
  current = id;
  const b = byId.get(id);
  groups.forEach((g, gid) => g.toggleAttribute("data-on", gid === id));
  chips.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.brandChip === id)));
  readout.textContent = `${b.en} · ${b.abv}% ABV`;
  render(b);
  peek.style.setProperty("--c", b.c);
  peek.innerHTML = `<p class="peek-cat">${esc(catOf.get(b.cat).ko)} · ${b.abv}%</p><p class="peek-name">${esc(b.ko)}</p><p class="peek-sub">추천 레시피 · <b>${esc(b.recipe.name)}</b></p><button type="button" class="peek-btn">레시피 보기 ↓</button>`;
  peek.querySelector(".peek-btn").addEventListener("click", () => card.scrollIntoView({ behavior: still.matches ? "auto" : "smooth", block: "start" }));
  if (focus) groups.get(id).focus();
  if (fromUser) requestAnimationFrame(() => window.WA.centerOn(stage, groups.get(id)));
  if (fromUser) window.WA.setSub("brands", id);
  run();
}
window.WA.selectBrand = (id) => select(id, { fromUser: false });
// 숨은 탭에서는 병 크기를 잴 수 없으니, 탭이 열릴 때 카드를 다시 그린다
window.addEventListener("wa:view", (e) => { if (e.detail === "brands") requestAnimationFrame(() => render(byId.get(current))); });

function tick(time) {
  const dt = last ? Math.min((time - last) / 1000, 1 / 30) : 1 / 60;
  last = time;
  const calm = still.matches;
  let moving = false;
  lift.forEach((s, id) => {
    const want = id === current ? LIFT : id === hovered ? HOVER : 0;
    if (calm) { s.at = want; s.rate = 0; }
    else {
      for (let i = 0; i < 4; i++) { s.rate += ((want - s.at) * 260 - s.rate * 22) * dt / 4; s.at += s.rate * dt / 4; }
      if (Math.abs(want - s.at) < 0.01 && Math.abs(s.rate) < 0.01) { s.at = want; s.rate = 0; } else moving = true;
    }
    groups.get(id).setAttribute("transform", s.at ? translateAlong(B.P, [0, 0, s.at]) : "");
  });
  frame = visible && moving ? requestAnimationFrame(tick) : 0;
}
const run = () => { if (!frame && visible) { last = 0; frame = requestAnimationFrame(tick); } };
new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; if (visible) run(); }).observe(stage);

groups.forEach((g, id) => {
  g.addEventListener("click", () => select(id));
  g.addEventListener("pointerenter", () => { hovered = id; tip.textContent = byId.get(id).ko + " · " + byId.get(id).abv + "%"; tip.hidden = false; run(); });
  g.addEventListener("pointerleave", () => { if (hovered === id) hovered = null; tip.hidden = true; run(); });
});
stage.addEventListener("pointermove", (e) => {
  const box = stage.closest(".iso-plate").getBoundingClientRect();
  tip.style.transform = `translate(${e.clientX - box.left + 14}px, ${e.clientY - box.top - 30}px)`;
});
chips.forEach((c) => c.addEventListener("click", () => select(c.dataset.brandChip)));
stage.addEventListener("keydown", (e) => {
  const i = B.order.indexOf(current);
  let to = null;
  if (e.key === "ArrowRight") to = i + 1;
  if (e.key === "ArrowLeft") to = i - 1;
  if (e.key === "ArrowDown") to = i + 5;
  if (e.key === "ArrowUp") to = i - 5;
  if (to === null) return;
  e.preventDefault();
  select(B.order[(to + B.order.length) % B.order.length]);
});
window.addEventListener("wa:sub", (e) => { if (e.detail.name === "brands") select(e.detail.sub, { fromUser: false }); });

select(byId.has(window.WA.sub("brands")) ? window.WA.sub("brands") : B.order[0], { fromUser: false });
