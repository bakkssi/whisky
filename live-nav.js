// 화면(탭) 전환과 테마. 다른 화면의 코드가 window.WA로 서로 부른다.
window.WA = window.WA || {};
const views = [...document.querySelectorAll(".view")];
const viewTabs = [...document.querySelectorAll("[data-view-tab]")];
const names = viewTabs.map((t) => t.dataset.viewTab);

function show(name, { push = true, sub = "" } = {}) {
  if (!names.includes(name)) name = names[0];
  views.forEach((v) => { v.hidden = v.dataset.view !== name; });
  viewTabs.forEach((t) => {
    const on = t.dataset.viewTab === name;
    t.setAttribute("aria-selected", String(on));
    t.tabIndex = on ? 0 : -1;
  });
  const hash = "#" + name + (sub ? "/" + sub : "");
  if (push && location.hash !== hash) history.pushState(null, "", hash);
  window.scrollTo({ top: document.querySelector(".view-nav").offsetTop, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  window.dispatchEvent(new CustomEvent("wa:view", { detail: name }));
}
window.WA.show = show;
window.WA.setSub = (name, sub) => { try { history.replaceState(null, "", "#" + name + "/" + sub); } catch (e) {} };

viewTabs.forEach((t, i) => {
  t.addEventListener("click", () => show(t.dataset.viewTab));
  t.addEventListener("keydown", (e) => {
    let to = null;
    if (e.key === "ArrowRight") to = (i + 1) % viewTabs.length;
    if (e.key === "ArrowLeft") to = (i - 1 + viewTabs.length) % viewTabs.length;
    if (to === null) return;
    e.preventDefault();
    viewTabs[to].focus();
    show(viewTabs[to].dataset.viewTab);
  });
});

const fromHash = () => {
  const [name, sub] = location.hash.replace(/^#/, "").split("/");
  return { name: names.includes(name) ? name : names[0], sub: sub || "" };
};
window.addEventListener("popstate", () => {
  const h = fromHash();
  show(h.name, { push: false });
  if (h.sub) window.dispatchEvent(new CustomEvent("wa:sub", { detail: h }));
});
window.WA.initial = fromHash();
views.forEach((v) => { v.hidden = v.dataset.view !== window.WA.initial.name; });
viewTabs.forEach((t) => {
  const on = t.dataset.viewTab === window.WA.initial.name;
  t.setAttribute("aria-selected", String(on));
  t.tabIndex = on ? 0 : -1;
});

// 테마
const root = document.body;
const pref = document.documentElement.dataset.pref;
const systemLight = matchMedia("(prefers-color-scheme: light)");
root.setAttribute("data-theme", pref || (systemLight.matches ? "light" : "dark"));
document.querySelector(".theme").addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
  root.setAttribute("data-theme", next);
  try { localStorage.setItem("wa-theme", next); } catch (e) {}
});
