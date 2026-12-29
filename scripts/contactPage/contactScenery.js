/* Contact page scenery: one fixed scene behind each section. */
const n = (count, fn) =>
  Array.from({ length: count }, (_, i) => fn(i)).join("");
const rnd = (i, k, size) =>
  Math.floor(Math.abs(Math.sin((i + 1) * k * 12.9898) * 43758.5453) % size);

const hills = `<svg class="ctHills" viewBox="0 0 1200 220" preserveAspectRatio="none"><path class="back" d="M0 130C180 60 390 60 580 120S960 180 1200 70V220H0Z"/><path class="front" d="M0 175C240 120 430 150 660 182S1010 130 1200 165V220H0Z"/></svg>`;
const clouds = (seed) =>
  n(
    5,
    (i) =>
      `<span class="ctCloud" style="top:${6 + rnd(i, seed, 50)}%;--s:${0.6 + rnd(i, seed + 1, 8) / 10};--d:${50 + rnd(i, seed + 2, 50)}s;--delay:-${rnd(i, seed + 3, 90)}s"></span>`,
  );
const planes = (count, seed) =>
  n(
    count,
    (i) =>
      `<span class="ctFly" style="top:${10 + rnd(i, seed, 60)}%;--d:${18 + rnd(i, seed + 1, 18)}s;--delay:-${rnd(i, seed + 2, 34)}s">➤</span>`,
  );
const kites = n(
  4,
  (i) =>
    `<span class="ctKite" style="left:${[6, 84, 16, 92][i]}%;top:${[18, 14, 58, 52][i]}%;--c:${["#e0574f", "#f0a63c", "#2f9a8f", "#7a63c9"][i]};--delay:-${i * 1.3}s"></span>`,
);
const contours = `<svg class="ctContour" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">${n(
  9,
  (i) => {
    const r = 22 + i * 24;
    return `<path d="M${200 - r} 150C${200 - r} ${150 - r * 0.9} ${200 - r * 0.2} ${150 - r * 0.6} 200 ${150 - r * 0.8}S${200 + r * 1.2} ${150 - r * 0.5} ${200 + r} 150S${200 + r * 0.4} ${150 + r * 1.1} 200 ${150 + r * 0.75}S${200 - r} ${150 + r * 0.7} ${200 - r} 150Z"/>`;
  },
)}</svg>`;
const stars = n(
  36,
  (i) =>
    `<span class="ctStar" style="left:${rnd(i, 7, 100)}%;top:${rnd(i, 11, 70)}%;--delay:-${rnd(i, 13, 30) / 10}s"></span>`,
);

const SCENES = {
  hero: `<span class="ctSun"></span>${clouds(3)}${planes(3, 5)}${hills}`,
  reach: `${kites}${clouds(17)}${hills}`,
  write: `${n(12, (i) => `<span class="ctMail" style="left:${rnd(i, 19, 94)}%;--d:${16 + rnd(i, 23, 16)}s;--delay:-${rnd(i, 29, 32)}s;--s:${16 + rnd(i, 31, 18)}px">✉</span>`)}${planes(2, 41)}`,
  find: `${contours}<span class="ctRose">✦</span>`,
  family: `${stars}<span class="ctMoon"></span>${hills}<span class="ctFire"><i></i><i></i><i></i></span>`,
  about: `<span class="ctSun low"></span>${n(16, (i) => `<span class="ctFirefly" style="left:${rnd(i, 37, 98)}%;top:${30 + rnd(i, 41, 65)}%;--d:${5 + rnd(i, 43, 6)}s;--delay:-${rnd(i, 47, 9)}s"></span>`)}${hills}`,
};

export function buildScenery() {
  const world = document.createElement("div");
  world.className = "ctWorld";
  world.setAttribute("aria-hidden", "true");
  world.innerHTML = Object.entries(SCENES)
    .map(
      ([id, html]) =>
        `<div class="ctScene ctS-${id}" data-id="${id}">${html}</div>`,
    )
    .join("");
  document.body.prepend(world);
  return world;
}
