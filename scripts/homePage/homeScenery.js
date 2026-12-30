// The animated scenery: SVG drawings behind the hero and every section.
import { $, $$, reduced } from "./homeTools.js";

/* spreads things evenly without real randomness, so every visit looks the same */
const spot = (i, step, offset = 0) => (i * step + offset) % 100;
const dots = (n, cls, top = 100) =>
  Array.from(
    { length: n },
    (_, i) =>
      `<i class="${cls}" style="left:${spot(i, 61.8, 7)}%;top:${(spot(i, 37.3, 11) * top) / 100}%;animation-delay:-${(i % 9) * 0.7}s"></i>`,
  ).join("");

const svg = (cls, box, body, fit = "xMidYMax slice") =>
  `<svg class="${cls}" viewBox="0 0 ${box}" preserveAspectRatio="${fit}">${body}</svg>`;

const pine = (x, y, h, cls = "pine") =>
  `<path class="${cls}" d="M${x} ${y - h}l${h * 0.2} ${h * 0.34}h-${h * 0.09}l${h * 0.22} ${h * 0.32}h-${h * 0.1}l${h * 0.24} ${h * 0.34}h-${h * 0.74}l${h * 0.24}-${h * 0.34}h-${h * 0.1}l${h * 0.22}-${h * 0.32}h-${h * 0.09}Z"/>`;
const forest = (y, list, cls) =>
  list.map(([x, h]) => pine(x, y, h, cls)).join("");

const tent = (x, y, s, hue) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path fill="hsl(${hue} 46% 32%)" d="M0-60-56 0h56Z"/><path fill="hsl(${hue} 52% 44%)" d="M0-60 56 0H0Z"/><path class="door" d="M0-30-20 0h40Z"/><path class="pole" d="M0-60v-20"/><path class="pennant" fill="hsl(${hue} 70% 55%)" d="M0-80h24l-7 6 7 6H0Z"/></g>`;

const bird = (x, y, s, d) =>
  `<g class="bird" style="animation-delay:-${d}s"><path transform="translate(${x} ${y}) scale(${s})" d="M0 6q8-10 16 0q8-10 16 0"/></g>`;
const cloud = (x, y, s, d) =>
  `<g class="cloud" style="animation-delay:-${d}s"><path transform="translate(${x} ${y}) scale(${s})" d="M20 40a20 20 0 0 1 4-39 30 30 0 0 1 56-2 22 22 0 0 1 30 20 16 16 0 0 1-4 31H24a12 12 0 0 1-4-10Z"/></g>`;

/* ---------- hero: sky, mountains, trees ---------- */
const HERO = `
  <div class="orb"></div>
  ${dots(46, "star", 60)}
  <i class="shoot"></i>
  ${svg("flockTop", "130 60", `<g class="birds">${bird(50, 6, 1, 0)}${bird(92, 28, 0.7, 0.3)}${bird(8, 32, 0.6, 0.6)}</g>`, "xMidYMid meet")}
  ${svg(
    "land",
    "1440 420",
    `
    ${cloud(90, 40, 1, 6)}${cloud(620, 10, 0.7, 31)}${cloud(1100, 80, 1.15, 17)}
    <path class="m1" d="M0 420V250l150-96 130 80 190-150 180 140 150-90 190 130 170-120 140 80 140-60v256Z"/>
    <path class="snow" d="m470 84 46 36-26-4-14 14-18-16-30 16ZM1160 144l34 24-22-2-12 12-12-12-20 8Z"/>
    <path class="m2" d="M0 420V300c120-60 230-60 350-10s230 20 360-30 250-20 360 20 250 30 370-30v170Z"/>
    ${forest(
      352,
      [
        [40, 62],
        [78, 46],
        [112, 70],
        [520, 44],
        [548, 60],
        [1310, 72],
        [1348, 50],
        [1390, 66],
      ],
      "p2",
    )}
    <path class="river" d="M760 318c-40 30 60 40 20 60s-140 20-150 42h150c0-20 90-30 110-50s-70-30-60-52Z"/>
    <path class="m3" d="M0 420v-62c190-40 330 10 520 16s330-44 520-20 260 26 400-6v72Z"/>
    ${forest(
      400,
      [
        [16, 92],
        [62, 66],
        [180, 52],
        [1200, 60],
        [1262, 98],
        [1420, 80],
      ],
      "p3",
    )}
  `,
  )}`;

/* ---------- one drawing for each section ---------- */
const ART = {
  about: () => `
    ${svg(
      "top",
      "1440 200",
      `${cloud(150, 30, 0.8, 3)}${cloud(1150, 70, 1, 24)}<g class="birds">${bird(900, 70, 1, 0)}${bird(940, 90, 0.7, 0.4)}</g>
      <g class="kite"><path class="k1" d="m1320 40 28 36-28 50-28-50Z"/><path class="k2" d="m1320 40 28 36h-28Zm0 36v50l-28-50Z"/><path class="string" d="M1320 126q-20 30 6 50t-8 40"/></g>`,
      "xMidYMin slice",
    )}
    ${svg(
      "foot",
      "1440 200",
      `<path class="h1" d="M0 200V110c220-70 420 20 640 0s420-90 800-10v100Z"/>
      ${forest(
        150,
        [
          [90, 70],
          [128, 50],
          [1240, 58],
          [1280, 84],
          [1325, 52],
        ],
        "p2",
      )}
      <path class="h2" d="M0 200v-48c260-40 500 30 760 8s440-40 680 0v40Z"/>`,
    )}`,
  patrols: () => `
    ${dots(40, "star")}
    ${svg(
      "top",
      "1440 240",
      `<g class="constellation"><path d="m90 60 60 40 50-20 40 56M1180 40l40 60 70-10 30 60"/>${[
        [90, 60],
        [150, 100],
        [200, 80],
        [240, 136],
        [1180, 40],
        [1220, 100],
        [1290, 90],
        [1320, 150],
      ]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4"/>`)
        .join("")}</g>
      <path class="moon" d="M1070 40a44 44 0 1 0 40 62 36 36 0 0 1-40-62Z"/>`,
      "xMidYMin slice",
    )}
    ${svg(
      "foot",
      "1440 220",
      `<path class="h1" d="M0 220V130l200-80 220 90 260-110 260 110 240-80 260 70v90Z"/>
      ${forest(
        196,
        [
          [60, 80],
          [100, 58],
          [1330, 66],
          [1372, 92],
        ],
        "p2",
      )}
      <path class="h2" d="M0 220v-34c300-30 520 16 760 4s440-30 680 6v24Z"/>
      ${tent(230, 198, 0.9, 22)}${tent(360, 204, 0.6, 150)}${tent(1130, 200, 0.8, 205)}`,
    )}`,
  news: () => `
    ${svg(
      "top",
      "1440 120",
      `<path class="rope" d="M-10 20Q180 90 360 26T720 26t360 0 370-6"/>
      ${Array.from({ length: 30 }, (_, i) => {
        const x = 20 + i * 48,
          k = ((x + 10) % 360) / 360,
          y = 24 + Math.sin(k * Math.PI) * 30;
        return `<g class="flag" style="animation-delay:-${(i % 5) * 0.4}s;transform-origin:${x + 14}px ${y}px"><path fill="hsl(${[152, 43, 8, 205, 263][i % 5]} 55% 46%)" d="M${x} ${y}h28l-14 32Z"/></g>`;
      }).join("")}`,
      "xMidYMin slice",
    )}
    <i class="plane p1"><svg viewBox="0 0 48 32"><path d="M2 14 46 2 30 30 22 20Z"/><path class="fold" d="m22 20 24-18-28 14Z"/></svg></i>
    <i class="plane p2"><svg viewBox="0 0 48 32"><path d="M2 14 46 2 30 30 22 20Z"/><path class="fold" d="m22 20 24-18-28 14Z"/></svg></i>`,
  kit: () => `
    ${svg(
      "fill",
      "1440 700",
      `<g class="contour">${[0, 1, 2, 3, 4, 5]
        .map((i) => {
          const r = 40 + i * 34;
          return `<path d="M${170 - r} ${170}c0 ${-r} ${r * 0.7} ${-r * 0.8} ${r * 1.2} ${-r * 0.7}s${r} ${r * 0.3} ${r * 0.8} ${r * 0.9}-${r * 0.5} ${r * 0.9}-${r * 1.1} ${r * 0.8}-${r * 0.9}-${r * 0.3}-${r * 0.9}-${r}Z"/><path d="M${1270 - r} ${540}c0 ${-r * 0.8} ${r * 0.8} ${-r} ${r * 1.3} ${-r * 0.7}s${r * 0.8} ${r * 0.7} ${r * 0.5} ${r * 1.1}-${r} ${r * 0.6}-${r * 1.4} ${r * 0.3}-${r * 0.4}-${r * 0.3}-${r * 0.4}-${r * 0.7}Z"/>`;
        })
        .join("")}</g>
      <path class="trail" d="M-20 610C220 520 320 680 560 620S860 500 1040 560s260-240 440-300"/>`,
      "xMidYMid slice",
    )}
    <i class="compass"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46"/><circle cx="50" cy="50" r="36" class="inner"/><g class="needle"><path class="n" d="m50 14 9 36H41Z"/><path class="s" d="m50 86-9-36h18Z"/></g></svg></i>`,
  climb: () => `
    ${svg(
      "top",
      "1440 240",
      `${cloud(80, 50, 1.2, 8)}${cloud(560, 20, 0.7, 40)}${cloud(1020, 90, 0.9, 22)}
      <g class="eagle"><path d="M1180 80q30-26 52 2q22-28 52-2q-30-10-52 14q-22-24-52-14Z"/></g>`,
      "xMidYMin slice",
    )}
    ${svg(
      "foot",
      "1440 260",
      `<path class="h1" d="M0 260V170l170-110 130 90 160-130 190 150 180-90 170 100 160-120 280 140v60Z"/>
      <path class="snow" d="m460 20 42 34-22-4-14 14-16-16-30 14ZM1160 60l40 30-24-4-12 14-14-16-24 10Z"/>
      <path class="h2" d="M0 260v-60c200-30 380 20 620 6s460-50 820 6v48Z"/>`,
    )}`,
  moments: () => `
    ${svg(
      "top",
      "1440 130",
      `<path class="rope" d="M-10 10Q240 110 480 20T960 20t490-8"/>
      ${Array.from({ length: 24 }, (_, i) => {
        const x = 30 + i * 60,
          k = (x + 10) / 490,
          t = k - Math.floor(k),
          y = 16 + 4 * t * (1 - t) * 48;
        return `<g class="bulb" style="animation-delay:-${(i % 6) * 0.5}s"><circle class="halo" cx="${x}" cy="${y + 16}" r="17"/><path d="M${x - 3} ${y}h6v8h-6Z"/><circle cx="${x}" cy="${y + 15}" r="8"/></g>`;
      }).join("")}`,
      "xMidYMin slice",
    )}
    ${dots(16, "mote")}`,
  skills: () => `
    ${svg(
      "foot",
      "1440 320",
      `<path class="h1" d="M0 320V250c260-60 420 10 700-6s480-60 740-4v80Z"/>
      <g class="mast" transform="translate(110 260)"><path d="M-34 0 0-170 34 0M-22-56h44M-12-112h24M-34 0l56-56M34 0l-56-56"/><circle cy="-178" r="8"/><path class="wave w1" d="M20-206q22 26 0 56M-20-206q-22 26 0 56"/><path class="wave w2" d="M36-222q40 44 0 88M-36-222q-40 44 0 88"/></g>
      <g class="signaller" transform="translate(1320 262)"><circle cx="0" cy="-86" r="13"/><path class="body" d="M-12-70h24l6 44h-10l2 30h-9l-1-26-1 26h-9l2-30h-10Z"/><g class="arm a1"><path class="pole" d="M-8-64-44-96"/><path class="f" d="M-44-96l-24 3 5 22 22-4Z"/></g><g class="arm a2"><path class="pole" d="M8-64l38-10"/><path class="f" d="m46-74 4-24 22 6-4 22Z"/></g></g>
      <path class="h2" d="M0 320v-40c300-34 560 20 800 6s420-30 640 0v34Z"/>`,
    )}`,
  join: () => `
    ${dots(56, "star", 75)}
    <i class="shoot"></i>
    ${svg(
      "foot",
      "1440 260",
      `<path class="h1" d="M0 260V150l180-70 210 76 250-110 260 96 220-72 320 100v90Z"/>
      ${forest(
        220,
        [
          [50, 100],
          [96, 70],
          [140, 56],
          [1290, 64],
          [1340, 108],
          [1396, 76],
        ],
        "p2",
      )}
      <path class="h2" d="M0 260v-46c300-34 500 20 760 6s440-34 680 6v34Z"/>
      ${tent(250, 228, 1.05, 30)}${tent(1180, 226, 0.95, 165)}`,
    )}
    <div class="flies">${dots(14, "fly")}</div>`,
};

export function setupScenery() {
  $("#hpSky").innerHTML = HERO;
  $$("[data-art]").forEach((section) => {
    const layer = document.createElement("div");
    layer.className = `hpArt art-${section.dataset.art}`;
    layer.setAttribute("aria-hidden", "true");
    layer.innerHTML = ART[section.dataset.art]();
    section.prepend(layer);
  });
  /* only what is on screen keeps moving */
  if (reduced) return;
  const live = new IntersectionObserver((entries) =>
    entries.forEach((e) => e.target.classList.toggle("live", e.isIntersecting)),
  );
  $$("#hp > section").forEach((s) => live.observe(s));
}
