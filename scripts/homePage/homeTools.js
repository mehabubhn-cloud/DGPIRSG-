// Small helpers shared by the home page scripts.
export const $ = (s, root = document) => root.querySelector(s);
export const $$ = (s, root = document) => [...root.querySelectorAll(s)];
export const esc = (s = "") =>
  String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

export let session = null;
try {
  session = JSON.parse(sessionStorage.getItem("dgpirs-session"));
} catch {
  /* storage blocked */
}

/* Your data files. The page still works if one of them is missing. */
let loaded;
export function loadData() {
  return (loaded ??= Promise.all([
    import("../../data/subUniteData.js").catch(() => null),
    import("../../data/memberData.js")
      .then((m) => m.members || [])
      .catch(() => []),
    import("../../data/noticeData.js")
      .then((m) => m.noticeData || [])
      .catch(() => []),
    import("../../data/noticeDemoData.js")
      .then((m) => m.demoNotices || [])
      .catch(() => []),
  ]).then(([units, members, notices, demo]) => ({
    units,
    members,
    notices,
    demo,
  })));
}

export function findUnit(units, code) {
  return (
    units?.getSubunitByCode?.(code) ||
    units?.subunits?.find((u) => u.code === code) ||
    null
  );
}

export function memberCount(data, code) {
  const stats = data.units?.getSubunitStats?.(code);
  if (stats?.totalMembers != null) return stats.totalMembers;
  return data.members.filter(
    (m) => String(m.roverInfo?.subunit).toUpperCase() === code,
  ).length;
}

export function countUp(el, text = el.textContent) {
  const [, digits, suffix] =
    String(text)
      .trim()
      .match(/^(\d+)(\D*)$/) || [];
  el.textContent = text;
  if (!digits || reduced) return;
  const start = performance.now();
  (function step(now) {
    const t = Math.min(Math.max((now - start) / 1100, 0), 1);
    el.textContent =
      t < 1
        ? String(Math.round(digits * (1 - (1 - t) ** 3))).padStart(
            digits.length,
            "0",
          ) + suffix
        : text;
    if (t < 1) requestAnimationFrame(step);
  })(start);
}

/* drawings used when a photo file is not there */
const ART = {
  people:
    '<circle cx="62" cy="62" r="15"/><circle cx="100" cy="52" r="17"/><circle cx="140" cy="64" r="14"/><path d="M36 130c0-48 52-48 52 0ZM70 130c0-64 60-64 60 0ZM116 130c0-46 50-46 50 0Z"/>',
  plant:
    '<path d="M96 130V66h8v64ZM100 74C62 76 54 52 54 38c30-2 46 12 46 36ZM100 90c36 2 48-22 48-36-30-2-48 12-48 36Z"/>',
  hill: '<path d="M0 130 66 44l30 38 28-30 76 78Z"/><circle cx="152" cy="34" r="16"/>',
  tent: '<path d="M100 34 34 122h132ZM100 68l-26 54h52Z" fill-rule="evenodd"/><path d="M20 122h160v8H20Z"/>',
};
export const drawing = (name) =>
  `<svg class="hpDraw ${name}" viewBox="0 0 200 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${ART[name]}</svg>`;

export function fallBack(img, name) {
  const swap = () => (img.outerHTML = drawing(name));
  if (img.complete && !img.naturalWidth) swap();
  else img.addEventListener("error", swap, { once: true });
}
