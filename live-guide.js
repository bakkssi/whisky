// 맛 지도와 비교표: 누르면 브랜드 도감으로
const goBrand = (id) => {
  window.WA.show("brands", { sub: id });
  window.WA.loadFig("brands").then(() => window.WA.selectBrand && window.WA.selectBrand(id));
};
document.querySelectorAll("[data-map-brand]").forEach((g) => {
  g.addEventListener("click", () => goBrand(g.dataset.mapBrand));
  g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); goBrand(g.dataset.mapBrand); } });
});
document.querySelectorAll(".compare [data-go-brand]").forEach((b) => b.addEventListener("click", () => goBrand(b.dataset.goBrand)));
