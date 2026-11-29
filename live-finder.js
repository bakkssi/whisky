// 비교 화면의 '나에게 맞는 위스키 찾기': 맛·도수·느낌을 고르면 브랜드 20병에 점수를 매긴다
const box = document.getElementById("finder-result");
if (box) {
  const B = BRAND_CFG.brands;
  const FLAVOR = {
    fruit: { ko: "과일 · 꽃", keys: ["배", "사과", "오렌지", "감", "복숭아", "레몬", "시트러스", "바나나", "체리", "꽃"] },
    honey: { ko: "꿀 · 바닐라", keys: ["꿀", "바닐라", "메이플", "단맛", "흑설탕", "코코넛"] },
    wood: { ko: "캐러멜 · 나무", keys: ["캐러멜", "토피", "오크", "나무", "구운 빵", "헤이즐넛", "백단향"] },
    spice: { ko: "스파이시", keys: ["후추", "스파이스", "시나몬", "생강", "호밀", "민트"] },
    sherry: { ko: "셰리 · 건과일", keys: ["셰리", "건포도", "말린 과일", "초콜릿"] },
    smoky: { ko: "스모키 · 피트", keys: ["스모크", "피트", "요오드", "숯"] },
  };
  const BODY = { light: [0, 4], mid: [4, 6.2], rich: [6.2, 10] };
  const ABV = { 40: (a) => a < 42, 45: (a) => a >= 42 && a < 48, 50: (a) => a >= 48 };
  const state = { flavor: new Set(), abv: "any", body: "any" };
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;");

  function score(b) {
    let s = 0;
    const why = [];
    for (const f of state.flavor) {
      const hits = b.notes.filter((n) => FLAVOR[f].keys.some((k) => n.includes(k)));
      if (f === "smoky" && b.taste[1] >= 3) hits.push(b.taste[1] >= 6 ? "강한 피트" : "스모크");
      if (hits.length) { s += 2 + hits.length * 0.6; why.push(`${FLAVOR[f].ko}: ${[...new Set(hits)].join(", ")}`); }
      else s -= 1;
    }
    // 스모키를 고르지 않았는데 연기가 강한 병은 뒤로
    if (state.flavor.size && !state.flavor.has("smoky") && b.taste[1] >= 4) s -= 1.5 + (b.taste[1] - 4) * 0.5;
    if (state.abv !== "any") { if (ABV[state.abv](b.abv)) { s += 1.5; why.push(`도수 ${b.abv}%`); } else s -= 2.5; }
    if (state.body !== "any") {
      const [lo, hi] = BODY[state.body];
      const r = b.taste[0];
      const d = r < lo ? lo - r : r > hi ? r - hi : 0;
      s += d === 0 ? 1.5 : -d * 0.9;
      if (d === 0) why.push({ light: "가볍고 산뜻한 편", mid: "무게감 중간", rich: "묵직하고 진한 편" }[state.body]);
    }
    return { b, s, why };
  }

  const goBrand = (id) => {
    window.WA.show("brands", { sub: id });
    window.WA.loadFig("brands").then(() => window.WA.selectBrand && window.WA.selectBrand(id));
  };

  function render() {
    const picked = state.flavor.size || state.abv !== "any" || state.body !== "any";
    if (!picked) {
      box.innerHTML = `<p class="finder-empty">맛, 도수, 느낌을 하나 이상 골라 보세요.</p>`;
      return;
    }
    const ranked = B.map(score).sort((a, b) => b.s - a.s || a.b.abv - b.b.abv);
    const top = ranked.slice(0, 3);
    const max = Math.max(1, top[0].s);
    box.innerHTML = `<p class="finder-title">잘 맞는 병 ${top.length}개</p><ol class="finder-list">${top.map(({ b, s, why }, i) => `
      <li style="--c:${b.c}">
        <span class="fr-rank">${i + 1}</span>
        <div class="fr-body">
          <p class="fr-name">${esc(b.ko)} <small>${b.abv}% · ${esc(BRAND_CFG.cats.find((c) => c.id === b.cat).ko)}</small></p>
          <div class="meter fr-meter"><i style="width:${Math.max(8, Math.round((Math.max(0, s) / max) * 100))}%"></i></div>
          <p class="fr-why">${why.length ? why.map(esc).join(" · ") : "고른 조건에 가장 가까워요"}</p>
          <p class="fr-notes">${b.notes.map(esc).join(" · ")}</p>
        </div>
        <button type="button" class="peek-btn" data-go="${b.id}">도감에서 보기</button>
      </li>`).join("")}</ol>
      <p class="finder-more">그다음 후보: ${ranked.slice(3, 6).map(({ b }) => `<button type="button" class="chip chip-sm" data-go="${b.id}" style="--c:${b.c}"><i></i>${esc(b.ko)}</button>`).join("")}</p>`;
    box.querySelectorAll("[data-go]").forEach((el) => el.addEventListener("click", () => goBrand(el.dataset.go)));
  }

  document.querySelectorAll("#finder [data-q]").forEach((group) => {
    const q = group.dataset.q;
    const multi = group.hasAttribute("data-multi");
    group.querySelectorAll("[data-v]").forEach((btn) => btn.addEventListener("click", () => {
      const v = btn.dataset.v;
      if (multi) {
        state.flavor.has(v) ? state.flavor.delete(v) : state.flavor.add(v);
        btn.setAttribute("aria-pressed", String(state.flavor.has(v)));
      } else {
        state[q] = v;
        group.querySelectorAll("[data-v]").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.v === v)));
      }
      render();
    }));
  });
  render();
}
