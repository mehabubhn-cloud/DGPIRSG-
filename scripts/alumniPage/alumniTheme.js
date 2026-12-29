// Alumni wall theme: scroll-changing sky and header, 3D motion, a random scene for every profile.
import { setHeaderTint } from "../component/header.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
const rnd = (a, b) => a + Math.random() * (b - a);
const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");

document.body.classList.add("al-theme");

/* ================= page sky ================= */
const SCENES = [
  { key: "night", h: 232, h2: 260, hiL: "#8a5a10", hiD: "#f6c667" },
  { key: "dawn", h: 30, h2: 12, hiL: "#a85523", hiD: "#ffb46b" },
  { key: "morning", h: 196, h2: 165, hiL: "#8a6a10", hiD: "#f2d27a" },
  { key: "forest", h: 140, h2: 110, hiL: "#8a6a10", hiD: "#d9d76a" },
  { key: "autumn", h: 18, h2: 40, hiL: "#9a4a14", hiD: "#f0a35e" },
  { key: "dusk", h: 278, h2: 325, hiL: "#9a3f76", hiD: "#f29ac4" },
  { key: "fire", h: 218, h2: 20, hiL: "#a04a12", hiD: "#ff9d4d" },
];

const trees = (y, n, size, seed) =>
  many(n, (i) => {
    const x = (i * 1440) / n + ((i * seed) % 60);
    const h = size + ((i * 17) % 26);
    return `<path d="M${x} ${y}l${h * 0.3} ${-h}l${h * 0.3} ${h}z"/>`;
  });

const sky = document.createElement("div");
sky.className = "alSky";
sky.setAttribute("aria-hidden", "true");
sky.innerHTML = `
  ${SCENES.map((s) => `<i class="lay ${s.key}"></i>`).join("")}
  <div class="orb"></div>
  <div class="stars">${many(70, (i) => `<b style="left:${(i * 41) % 100}%;top:${(i * 29) % 70}%;--d:${(i % 9) * 0.5}s"></b>`)}</div>
  <div class="clouds">${many(4, (i) => `<span style="top:${10 + i * 14}%;--t:${55 + i * 17}s;--d:${-i * 19}s;--s:${0.7 + (i % 3) * 0.35}"></span>`)}</div>
  <div class="lanterns">${many(9, (i) => `<span style="left:${(i * 23 + 6) % 96}%;--t:${16 + (i % 4) * 4}s;--d:${-i * 2.7}s"></span>`)}</div>
  <div class="leaves">${many(14, (i) => `<span style="left:${(i * 31) % 100}%;--t:${11 + (i % 5) * 2}s;--d:${-i * 1.9}s"></span>`)}</div>
  <svg class="land" viewBox="0 0 1440 360" preserveAspectRatio="xMidYMax slice">
    <g class="l1"><path d="M0 250 170 110l140 100 200-150 190 160 170-100 190 130 180-150 200 130v130H0z"/></g>
    <g class="l2"><path d="M0 280c220-80 420 20 660-30s420-40 560 10 150-10 220-30v130H0z"/>${trees(268, 16, 42, 13)}</g>
    <g class="l3"><path d="M0 330c260-50 480 20 760-10s460-10 680 0v40H0z"/>${trees(338, 22, 56, 29)}</g>
  </svg>`;
document.body.prepend(sky);
const layers = SCENES.map((s) => $(".lay." + s.key, sky));
const land = $$(".land g", sky);

/* where each scene starts, as positions in the page */
function stops() {
  const top = (el) => el.getBoundingClientRect().top + scrollY;
  const blocks = $$("#alumniPage > section");
  const wall = $(".alWall");
  const w = top(wall),
    hgt = wall.offsetHeight;
  return [
    0,
    top(blocks[1]),
    w,
    w + hgt * 0.34,
    w + hgt * 0.67,
    top(blocks[3]),
    top(blocks[4]),
  ];
}

let scene = -1;
function paint() {
  const mid = scrollY + innerHeight * 0.6;
  const marks = stops();
  const atEnd =
    scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
  let i = atEnd
    ? SCENES.length - 1
    : marks.reduce((found, y, k) => (mid >= y ? k : found), 0);

  if (!reduced) {
    land.forEach(
      (g, k) =>
        (g.style.transform = `translateY(${Math.max(0, 46 - scrollY * 0.012 * (k + 1))}px)`),
    );
    sky.style.setProperty(
      "--sun",
      `${Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))}`,
    );
  }
  $(".alTop")?.classList.toggle("show", scrollY > innerHeight * 0.9);

  if (i === scene) return;
  scene = i;
  const s = SCENES[i];
  layers.forEach((l, k) => l.classList.toggle("on", k <= i));
  sky.dataset.scene = s.key;
  document.body.style.setProperty("--ah", s.h);
  setHeaderTint({ h: s.h, s: 55, h2: s.h2, hiL: s.hiL, hiD: s.hiD });
}

let queued = false;
const queue = () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    paint();
  });
};
addEventListener("scroll", queue, { passive: true });
addEventListener("resize", queue);
new ResizeObserver(queue).observe($("#alumniPage"));

/* ================= entrance and tilt ================= */
const seen = new IntersectionObserver(
  (entries) => {
    let n = 0;
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.style.transitionDelay = `${(n++ % 6) * 70}ms`;
      e.target.classList.remove("al-pre");
      seen.unobserve(e.target);
      // drop the delay afterwards so hover stays quick
      setTimeout(() => (e.target.style.transitionDelay = ""), 900);
    });
  },
  { threshold: 0.08 },
);

function prepare(root) {
  if (reduced) return;
  $$(
    ".alCard, .alSrm, .alQuotes figure, .alJoin, #alList h3, .alBlock > h2",
    root,
  ).forEach((el) => {
    el.classList.add("al-pre");
    seen.observe(el);
  });
}
prepare($("#alumniPage"));
new MutationObserver(() => prepare($("#alList"))).observe($("#alList"), {
  childList: true,
});

if (fine && !reduced) {
  let tilted = null;
  const reset = () => {
    if (tilted) tilted.style.transform = "";
    tilted = null;
  };
  $("#alumniPage").addEventListener("pointermove", (ev) => {
    const card = ev.target.closest(".alCard, .alQuotes figure");
    if (card !== tilted) reset();
    if (!card) return;
    tilted = card;
    const r = card.getBoundingClientRect();
    const x = (ev.clientX - r.left) / r.width - 0.5,
      y = (ev.clientY - r.top) / r.height - 0.5;
    card.style.transform = `perspective(700px) rotateX(${-y * 12}deg) rotateY(${x * 14}deg) translateY(-5px)`;
    card.style.setProperty("--mx", `${(x + 0.5) * 100}%`);
    card.style.setProperty("--my", `${(y + 0.5) * 100}%`);
  });
  $("#alumniPage").addEventListener("pointerleave", reset);
}

/* ================= past SRMs as a 3D carousel ================= */
const rail = $("#alSrms");
const wrap = document.createElement("div");
wrap.className = "alRail";
rail.before(wrap);
wrap.append(rail);
wrap.insertAdjacentHTML(
  "beforeend",
  `
  <button type="button" class="alArrow prev" aria-label="Earlier Senior Rover Mates">‹</button>
  <button type="button" class="alArrow next" aria-label="Later Senior Rover Mates">›</button>`,
);

function curve() {
  const box = rail.getBoundingClientRect();
  const centre = box.left + box.width / 2;
  $$(".alSrm", rail).forEach((card) => {
    const r = card.getBoundingClientRect();
    const d = Math.max(
      -1,
      Math.min(1, (r.left + r.width / 2 - centre) / (box.width / 2)),
    );
    if (!reduced) {
      card.style.rotate = `0 1 0 ${-d * 38}deg`;
      card.style.scale = `${1.08 - Math.abs(d) * 0.18}`;
    }
  });
  $(".alArrow.prev", wrap).disabled = rail.scrollLeft < 8;
  $(".alArrow.next", wrap).disabled =
    rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 8;
}
rail.addEventListener("scroll", () => requestAnimationFrame(curve), {
  passive: true,
});
addEventListener("resize", curve);
$$(".alArrow", wrap).forEach((b) =>
  b.addEventListener("click", () =>
    rail.scrollBy({
      left: (b.classList.contains("next") ? 1 : -1) * 374,
      behavior: reduced ? "auto" : "smooth",
    }),
  ),
);
curve();

/* ================= hero: depth and counting numbers ================= */
const hero = $(".alHero");
hero.insertAdjacentHTML(
  "beforeend",
  `<div class="alFloat" aria-hidden="true">${many(
    6,
    (i) =>
      `<span style="left:${8 + i * 16}%;--t:${7 + (i % 3) * 2}s;--d:${-i * 1.7}s"></span>`,
  )}</div>`,
);
if (fine && !reduced) {
  hero.addEventListener("pointermove", (ev) => {
    const r = hero.getBoundingClientRect();
    const x = (ev.clientX - r.left) / r.width - 0.5,
      y = (ev.clientY - r.top) / r.height - 0.5;
    hero.style.transform = `perspective(1200px) rotateX(${-y * 4}deg) rotateY(${x * 5}deg)`;
    hero.style.setProperty("--px", x);
  });
  hero.addEventListener("pointerleave", () => {
    hero.style.transform = "";
    hero.style.setProperty("--px", 0);
  });
}
if (!reduced) {
  $$(".alStats dd").forEach((dd) => {
    const text = dd.textContent;
    const end = +text.replace(/,/g, "");
    let start;
    requestAnimationFrame(function step(now) {
      start ??= now;
      const t = Math.min(1, (now - start) / 1400);
      dd.textContent =
        t < 1
          ? Math.round(end * (1 - (1 - t) ** 3)).toLocaleString("en-GB")
          : text;
      if (t < 1) requestAnimationFrame(step);
    });
  });
}

const up = document.createElement("button");
up.type = "button";
up.className = "alTop";
up.setAttribute("aria-label", "Back to top");
up.textContent = "↑";
up.addEventListener("click", () =>
  scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }),
);
$("#alumniPage").append(up);

/* ================= a different scene for every profile ================= */
const flame = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><circle r="26" fill="#ffb347" opacity=".25"/><path class="flick" fill="#ff9d3b" d="M0-22c10 10 12 16 12 20a12 12 0 01-24 0c0-5 3-8 6-10 0 4 3 6 5 6-3-6-2-10 1-16z"/></g>`;
const hills = (c, y) =>
  `<path fill="${c}" d="M0 ${y}q90 -46 180 -8t200-14 240 10v${200 - y}H0z"/>`;
const pines = (c, list) =>
  list
    .map(
      ([x, s]) =>
        `<path fill="${c}" d="M${x} 150l${14 * s} ${-44 * s}l${14 * s} ${44 * s}z"/>`,
    )
    .join("");

const LOOKS = [
  {
    name: "Campfire night",
    h: 24,
    sky: ["#0a1030", "#3b2a4a"],
    bits: "star",
    art: () =>
      hills("#141a30", 112) +
      pines("#0c1122", [
        [40, 1.3],
        [80, 1],
        [520, 1.2],
        [560, 0.9],
      ]) +
      flame(440, 126),
  },
  {
    name: "Misty hills",
    h: 190,
    sky: ["#294a5c", "#7ea6ad"],
    bits: "cloud",
    art: () =>
      hills("#4f7a82", 78) + hills("#355d66", 108) + hills("#22434c", 132),
  },
  {
    name: "Sunrise lake",
    h: 14,
    sky: ["#6b2f52", "#f29a62"],
    bits: "bird",
    art: () =>
      `<circle cx="430" cy="104" r="34" fill="#ffe08a"/>` +
      hills("#5b2e4e", 112) +
      `<rect y="122" width="620" height="30" fill="#8a3f55"/><path class="ripple" stroke="#ffd9a0" stroke-width="3" stroke-dasharray="26 18" d="M330 132h200M360 142h140"/>`,
  },
  {
    name: "Monsoon",
    h: 208,
    sky: ["#1b2a3d", "#4a6076"],
    bits: "rain",
    art: () =>
      hills("#243648", 100) +
      `<path fill="#17222f" d="M430 150l40-56 40 56z"/><path fill="#e8c577" d="M462 150l8-22 8 22z"/>` +
      hills("#101a26", 136),
  },
  {
    name: "Autumn forest",
    h: 28,
    sky: ["#4a2218", "#b9642c"],
    bits: "leaf",
    art: () =>
      hills("#6b3017", 104) +
      pines("#3d1b0f", [
        [20, 1.1],
        [60, 1.5],
        [110, 1],
        [450, 1.4],
        [500, 1],
        [545, 1.6],
      ]) +
      hills("#2a130b", 140),
  },
  {
    name: "Lantern sky",
    h: 282,
    sky: ["#1d1142", "#73397a"],
    bits: "lantern",
    art: () => hills("#2a1747", 116) + hills("#180d30", 136),
  },
  {
    name: "Snow peaks",
    h: 222,
    sky: ["#14235a", "#6c8fd0"],
    bits: "snow",
    art: () =>
      `<path fill="#3a5299" d="M0 150 120 50l90 100 130-126 140 126 70-60 70 60z"/><path fill="#eef3ff" d="M120 50l-24 20 16-4 10 9 9-7 16 6zM340 24l-30 29 19-6 12 11 12-9 20 8z"/>` +
      hills("#1c2d66", 138),
  },
  {
    name: "River boat",
    h: 172,
    sky: ["#0f4a4c", "#69b5a2"],
    bits: "bird",
    art: () =>
      hills("#2c7268", 98) +
      `<rect y="118" width="620" height="34" fill="#175b60"/><g class="bob"><path fill="#3a2416" d="M380 126h90l-16 14h-58z"/><path fill="#f3e6c4" d="M424 76v48h-34zM428 88v36h24z"/></g><path class="ripple" stroke="#a8e0d0" stroke-width="3" stroke-dasharray="20 22" d="M60 134h240M120 144h180"/>`,
  },
  {
    name: "Firefly meadow",
    h: 96,
    sky: ["#0d2418", "#2f5a34"],
    bits: "fly",
    art: () =>
      hills("#1d4226", 110) +
      pines("#10281a", [
        [30, 1.4],
        [520, 1.5],
      ]) +
      hills("#0b1d12", 134),
  },
  {
    name: "Kite day",
    h: 204,
    sky: ["#1f6fb2", "#8fd0ee"],
    bits: "cloud",
    art: () =>
      `<g class="bob"><path fill="#ffd166" d="M470 24l24 30-24 34-24-34z"/><path fill="none" stroke="#fff" stroke-width="1.5" d="M470 88q-20 24-60 40"/></g>` +
      hills("#3f8f5a", 118) +
      hills("#2a6b42", 136),
  },
];
const MOVES = ["flip", "zoom", "rise", "swing", "drop"];

function bits(kind) {
  const n = {
    rain: 34,
    snow: 26,
    star: 24,
    fly: 16,
    leaf: 12,
    lantern: 7,
    cloud: 3,
    bird: 5,
  }[kind];
  return many(
    n,
    (i) =>
      `<b style="left:${rnd(0, 96)}%;top:${rnd(4, kind === "fly" ? 92 : 62)}%;--t:${rnd(2.5, 7)}s;--d:${-rnd(0, 7)}s;--s:${rnd(0.7, 1.3)}"></b>`,
  );
}

const dialog = $("#alDialog");
let last = -1;
function dress() {
  const head = $("header", dialog);
  if (!head || $(".alScene", head)) return;
  let i = Math.floor(rnd(0, LOOKS.length - (last < 0 ? 0 : 1)));
  if (last >= 0 && i >= last) i++; // never the same scene twice in a row
  last = i;
  const look = LOOKS[i];
  const move = MOVES[Math.floor(rnd(0, MOVES.length))];
  dialog.style.setProperty("--ph", look.h + Math.round(rnd(-8, 8)));
  dialog.dataset.move = move;
  head.style.background = `linear-gradient(${look.sky[0]}, ${look.sky[1]})`;
  head.insertAdjacentHTML(
    "afterbegin",
    `
    <div class="alScene" aria-hidden="true">
      <svg viewBox="0 0 620 150" preserveAspectRatio="xMidYMax slice" style="transform:scaleX(${Math.random() < 0.5 ? -1 : 1})">${look.art()}</svg>
      <div class="bits ${look.bits}">${bits(look.bits)}</div>
    </div>
    <span class="alMood">${look.name}</span>`,
  );
  // restart the entrance animation when moving between profiles
  dialog.style.animation = "none";
  dialog.offsetWidth;
  dialog.style.animation = "";
}
new MutationObserver(dress).observe(dialog, { childList: true });
dress(); // a profile may already be open from the link
paint();
