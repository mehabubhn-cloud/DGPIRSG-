/* Small helpers shared by every game */
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
export const rand = (n) => Math.floor(Math.random() * n);
export const pick = (list) => list[rand(list.length)];
export const range = (n) => Array.from({ length: n }, (_, i) => i);
export function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
/* compare answers without caring about case, spaces or punctuation */
export const clean = (t) => String(t).toUpperCase().replace(/[^A-Z0-9]/g, "");

/* a row of choices such as Easy / Hard. Calls back with the chosen value. */
export function chooser(box, options, value, onPick) {
  box.innerHTML = options.map(([v, label]) => `<button type="button" data-v="${v}" aria-pressed="${v === value}">${label}</button>`).join("");
  box.onclick = (e) => {
    const b = e.target.closest("[data-v]");
    if (!b) return;
    $$("button", box).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    onPick(b.dataset.v);
  };
}
