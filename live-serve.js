// Fig 3 · 즐기는 법: 잔을 고르면 나머지가 흐려지고 아래에 방법이 나온다.
const C = SERVE_CFG;
const stage = document.getElementById("serve-stage");
const readout = stage.closest(".iso-plate").querySelector("[data-readout]");
const card = document.getElementById("serve-info");
const chips = [...document.querySelectorAll("[data-serve-chip]")];
const groups = new Map([...stage.querySelectorAll("[data-serve]")].map((g) => [g.dataset.serve, g]));
const byId = new Map(C.serves.map((s) => [s.id, s]));
const brand = new Map(C.brands.map((b) => [b.id, b]));
const order = C.serves.map((s) => s.id);
const LABEL = { whisky: "위스키", soda: "탄산수", water: "물", vermouth: "베르무트" };
let current = order[0];
const peek = document.getElementById("serve-peek");
const tip = stage.closest(".iso-plate").querySelector(".hover-tip");
const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function render(s) {
  const total = s.layers.reduce((a, [, v]) => a + v, 0);
  card.innerHTML = `
    <div class="info-head">
      <div>
        <p class="info-region">${esc(s.en)}</p>
        <h2>${esc(s.ko)}</h2>
        <p class="info-tag">${esc(s.summary)}</p>
      </div>
    </div>
    <div class="facts facts-3">
      <div class="fact"><span>잔</span><b>${esc(s.glass)}</b></div>
      <div class="fact"><span>양 · 비율</span><b>${esc(s.amount)}</b></div>
      <div class="fact"><span>온도</span><b>${esc(s.temp)}</b></div>
    </div>
    <div class="ratio">${s.layers.map(([kind, v]) => `<i class="r-${kind}" style="flex:${v}"><span>${LABEL[kind]} ${Math.round((v / total) * 100)}%</span></i>`).join("")}</div>
    <div class="cols cols-2">
      <div><h3>이렇게 만들어요</h3><ol class="steps">${s.steps.map((t) => `<li>${esc(t)}</li>`).join("")}</ol></div>
      <div><h3>이 방법에 어울리는 보틀</h3><div class="suits">${s.suits.map((id) => brand.get(id)).filter(Boolean).map((b) => `<button type="button" class="chip" data-go-brand="${b.id}" style="--c:${b.c}"><i></i>${esc(b.ko)}</button>`).join("")}</div>
      <p class="tip">💡 ${esc(s.tip)}</p></div>
    </div>`;
  card.querySelectorAll("[data-go-brand]").forEach((btn) => btn.addEventListener("click", () => {
    window.WA.show("brands", { sub: btn.dataset.goBrand });
    window.WA.selectBrand(btn.dataset.goBrand);
  }));
}

function select(id, { fromUser = true } = {}) {
  if (!byId.has(id)) id = order[0];
  current = id;
  const s = byId.get(id);
  groups.forEach((g, gid) => g.toggleAttribute("data-on", gid === id));
  stage.setAttribute("data-picked", "");
  chips.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.serveChip === id)));
  readout.textContent = `${s.en} · ${s.amount}`;
  render(s);
  const total = s.layers.reduce((a, [, v]) => a + v, 0);
  peek.innerHTML = `<p class="peek-cat">${esc(s.en)}</p><p class="peek-name">${esc(s.ko)}</p><div class="ratio ratio-mini">${s.layers.map(([kind, v]) => `<i class="r-${kind}" style="flex:${v}"><span>${LABEL[kind]} ${Math.round((v / total) * 100)}%</span></i>`).join("")}</div><p class="peek-sub">${esc(s.amount)} · ${esc(s.temp)}</p><button type="button" class="peek-btn">만드는 법 보기 ↓</button>`;
  peek.querySelector(".peek-btn").addEventListener("click", () => card.scrollIntoView({ behavior: "smooth", block: "start" }));
  if (fromUser) { window.WA.setSub("serve", id); requestAnimationFrame(() => window.WA.centerOn(stage, groups.get(id))); }
}
window.WA.selectServe = (id) => select(id, { fromUser: false });

groups.forEach((g, id) => {
  g.addEventListener("click", () => select(id));
  g.addEventListener("pointerenter", () => { tip.textContent = byId.get(id).ko + " · " + byId.get(id).amount; tip.hidden = false; g.setAttribute("data-hover", ""); });
  g.addEventListener("pointerleave", () => { tip.hidden = true; g.removeAttribute("data-hover"); });
});
stage.addEventListener("pointermove", (e) => {
  const box = stage.closest(".iso-plate").getBoundingClientRect();
  tip.style.transform = `translate(${e.clientX - box.left + 14}px, ${e.clientY - box.top - 30}px)`;
});
chips.forEach((c) => c.addEventListener("click", () => select(c.dataset.serveChip)));
stage.addEventListener("keydown", (e) => {
  const i = order.indexOf(current);
  let to = null;
  if (e.key === "ArrowRight") to = i + 1;
  if (e.key === "ArrowLeft") to = i - 1;
  if (to === null) return;
  e.preventDefault();
  select(order[(to + order.length) % order.length]);
});
window.addEventListener("wa:sub", (e) => { if (e.detail.name === "serve") select(e.detail.sub, { fromUser: false }); });
const init = window.WA.initial;
select(init.name === "serve" && byId.has(init.sub) ? init.sub : order[0], { fromUser: false });
