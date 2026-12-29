/* ==========================================================================
   Leaderboard — theme. Scrolling takes you from the summit (rank 1) down
   through the clouds and the forest to base camp.
   ========================================================================== */
import { setHeaderTint } from "../component/header.js";

const root = document.documentElement;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
let seed = 11;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const many = (n, make) => Array.from({ length: n }, (_, i) => make(i)).join("");
const svg = (cls, box, inner, fit = "none") =>
  `<svg class="${cls}" viewBox="${box}" preserveAspectRatio="${fit}">${inner}</svg>`;

const pines = (cls, base, tall) => {
  let d = "M0 300";
  for (let x = 0; x <= 1000; x += 24) {
    const y = base + Math.sin(x / 120) * 18;
    const h = tall * (0.5 + rnd() * 0.7);
    d += `L${x - 16} ${y}L${x - 5} ${y - h * 0.55}L${x - 9} ${y - h * 0.55}L${x} ${y - h}L${x + 9} ${y - h * 0.55}L${x + 5} ${y - h * 0.55}L${x + 16} ${y}`;
  }
  return svg(cls, "0 0 1000 300", `<path d="${d}L1000 300Z"/>`);
};

const tent = (cls) =>
  svg(
    `tent ${cls}`,
    "0 0 160 100",
    `<path class="cloth" d="M80 6 156 96H4Z"/><path class="side" d="M80 6l76 90h-40Z"/><path class="door" d="M80 34l30 62H50Z"/>`,
    "xMidYMax meet",
  );

const world = document.createElement("div");
world.className = "lbWorld";
world.setAttribute("aria-hidden", "true");
world.innerHTML =
  many(4, (i) => `<i class="sky s${i}"></i>`) +
  `<div class="stars">${many(80, () => `<i style="--x:${(rnd() * 100).toFixed(1)}%;--y:${(rnd() * 65).toFixed(1)}%;--d:${(rnd() * 4).toFixed(2)}s"></i>`)}</div>` +
  `<div class="orb"></div>` +
  `<div class="peaks">` +
  svg(
    "back",
    "0 0 1000 500",
    `<path class="rock" d="M0 500V300l130-150 90 100 140-200 150 220 90-90 130 140 130-180 140 190v170Z"/>
      <path class="snow" d="m130 150-42 48 24-8 18 16 16-12 22 8Zm230-100-58 84 34-14 22 24 26-20 34 18Zm370 140-40 55 26-10 16 16 18-12 22 8Z"/>`,
  ) +
  svg(
    "front",
    "0 0 1000 500",
    `<path class="rock" d="M0 500V400l120-90 110 70 180-210 80 70 90-60 200 230 100-80 120 110v60Z"/>
      <path class="snow" d="m410 170-66 76 34-12 28 24 30-26 26 18 24-22-4-58Z"/>`,
  ) +
  `<div class="summitFlag">${svg("", "0 0 60 90", `<path class="pole" d="M6 90V4"/><path class="cloth" d="M8 6c16-7 28 8 48 2v28c-20 7-32-9-48-2Z"/>`, "xMidYMax meet")}</div>` +
  `</div>` +
  `<div class="clouds">${many(9, (i) => `<i style="--x:${(rnd() * 90 - 10).toFixed(0)}%;--y:${(30 + rnd() * 80).toFixed(0)}%;--w:${(180 + rnd() * 260).toFixed(0)}px;--d:${(18 + rnd() * 20).toFixed(0)}s;--depth:${(0.5 + (i % 3) * 0.45).toFixed(2)}"></i>`)}</div>` +
  `<div class="birds">${many(4, (i) => `<i style="--i:${i}">${svg("", "0 0 30 12", '<path d="M1 10Q8 0 15 8q7-8 14 2"/>', "xMidYMid meet")}</i>`)}</div>` +
  `<div class="woods">${pines("far", 190, 90)}${pines("near", 262, 130)}</div>` +
  `<div class="camp">${svg("ground", "0 0 1000 100", '<path d="M0 100V40q170-36 340 0t340-6 320 0v66Z"/>')}
     ${tent("t1")}${tent("t2")}
     <div class="fire"><i></i>${svg("", "0 0 80 80", `<g class="flames"><path class="f1" d="M40 6c4 18 22 24 18 46-2 12-10 16-18 16s-18-6-18-18c0-14 14-20 18-44Z"/><path class="f2" d="M40 30c3 10 12 14 10 26-1 8-5 11-10 11s-10-4-10-11c0-9 8-13 10-26Z"/></g><path class="log" d="m12 66 56 10M68 66 12 76"/>`, "xMidYMax meet")}</div></div>` +
  `<div class="flies">${many(16, () => `<i style="--x:${(rnd() * 100).toFixed(1)}%;--y:${(55 + rnd() * 40).toFixed(1)}%;--d:${(rnd() * 5).toFixed(2)}s"></i>`)}</div>` +
  `<div class="confetti"></div>`;
document.body.prepend(world);
document.body.classList.add("lb-theme");

/* ---------- scroll: summit → clouds → forest → base camp ---------- */
const ZONES = [
  { h: 32, s: 75, h2: 210, hiL: "#a55b12", hiD: "#ffd27a" },
  { h: 207, s: 60, h2: 235, hiL: "#2463a8", hiD: "#8fc4ff" },
  { h: 150, s: 45, h2: 170, hiL: "#1d6b47", hiD: "#8fe0b0" },
  { h: 18, s: 60, h2: 265, hiL: "#b0452c", hiD: "#ffab7a" },
];
let zone = -1;
let queued = false;
function frame() {
  queued = false;
  const room = root.scrollHeight - innerHeight;
  const s = room > 0 ? Math.min(Math.max(scrollY / room, 0), 1) : 0;
  world.style.setProperty("--s", calm() ? 0 : s.toFixed(4));
  const next = Math.min(3, Math.floor(s * 4));
  if (next !== zone) {
    zone = next;
    world.dataset.zone = zone;
    setHeaderTint(ZONES[zone]);
  }
  toTop.classList.toggle("show", scrollY > innerHeight);
}
const queue = () => {
  if (!queued) {
    queued = true;
    requestAnimationFrame(frame);
  }
};

const toTop = document.createElement("button");
toTop.type = "button";
toTop.className = "lbTop";
toTop.setAttribute("aria-label", "Back to the summit");
toTop.innerHTML = svg(
  "",
  "0 0 24 24",
  '<path d="m5 15 7-7 7 7"/>',
  "xMidYMid meet",
);
toTop.addEventListener("click", () =>
  scrollTo({ top: 0, behavior: calm() ? "auto" : "smooth" }),
);
document.body.append(toTop);

addEventListener("scroll", queue, { passive: true });
addEventListener("resize", queue);
new ResizeObserver(queue).observe(document.body);

/* ---------- rows rise into view ---------- */
const seen = new IntersectionObserver(
  (entries) => {
    let i = 0;
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.style.setProperty("--wait", `${Math.min(i++, 10) * 60}ms`);
      entry.target.classList.add("in");
      seen.unobserve(entry.target);
    });
  },
  { rootMargin: "0px 0px -4% 0px" },
);
function watch() {
  if (calm()) return;
  document
    .querySelectorAll(".lbRow:not(.in)")
    .forEach((row) => seen.observe(row));
}
document.addEventListener("lb:rows", watch);
watch();

/* ---------- 3D tilt under the mouse ---------- */
if (matchMedia("(pointer: fine)").matches) {
  const list = document.getElementById("lbList");
  let tilted;
  const level = () => {
    tilted?.style.removeProperty("--rx");
    tilted?.style.removeProperty("--ry");
  };
  list.addEventListener("pointermove", (e) => {
    if (calm()) return;
    const card = e.target.closest(".lbMain");
    if (card?.parentElement !== tilted) level();
    tilted = card?.parentElement;
    if (!card) return;
    const box = card.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width;
    const y = (e.clientY - box.top) / box.height;
    tilted.style.setProperty("--rx", `${((0.5 - y) * 7).toFixed(2)}deg`);
    tilted.style.setProperty("--ry", `${((x - 0.5) * 4).toFixed(2)}deg`);
    tilted.style.setProperty("--mx", `${(x * 100).toFixed(0)}%`);
  });
  list.addEventListener("pointerleave", level);
}

/* ---------- a little party for the champion ---------- */
const bits = world.querySelector(".confetti");
function party() {
  if (calm()) return;
  const colors = [
    "#ffd04d",
    "#ff7a6b",
    "#4cc9a4",
    "#6aa8ff",
    "#d58cff",
    "#fff",
  ];
  bits.innerHTML = many(
    70,
    (i) =>
      `<i style="--x:${(rnd() * 100).toFixed(1)}vw;--r:${Math.round(rnd() * 720)}deg;--d:${(rnd() * 0.6).toFixed(2)}s;--t:${(2 + rnd() * 1.5).toFixed(2)}s;background:${colors[i % colors.length]}"></i>`,
  );
  setTimeout(() => (bits.innerHTML = ""), 4300);
}
document.addEventListener("lb:champion", party);
setTimeout(party, 700);
frame();
