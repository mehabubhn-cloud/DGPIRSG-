/* Background scenes, one for each part of the page. Positions are percentages
   of the window so they work on any screen. */
const n = (count, fn) =>
  Array.from({ length: count }, (_, i) => fn(i)).join("");
/* the same "random" places every visit */
const spot = (i, step, size) =>
  Math.floor(Math.abs(Math.sin((i + 1) * step * 12.9898) * 43758.5453) % size);

const hills = (
  back,
  front,
) => `<svg class="qsHills" viewBox="0 0 1200 240" preserveAspectRatio="none">
  <path fill="${back}" d="M0 130 C160 60 320 70 470 130 S760 190 920 110 S1120 80 1200 120 V240 H0Z"/>
  <path fill="${front}" d="M0 190 C190 140 360 160 560 190 S900 150 1200 185 V240 H0Z"/></svg>`;
const clouds = () =>
  n(
    5,
    (i) =>
      `<span class="qsCloud" style="top:${8 + spot(i, 13, 34)}%;--d:${60 + i * 14}s;--delay:-${i * 19}s;--s:${0.6 + spot(i, 3, 5) / 8}"></span>`,
  );
const tree = (x, b, s) =>
  `<span class="qsTree" style="left:${x}%;bottom:${b}%;--s:${s}"></span>`;
const tent = (x, b, c, s = 1) =>
  `<span class="qsTent" style="left:${x}%;bottom:${b}%;--c:${c};--s:${s}"></span>`;
const stars = (count) =>
  n(
    count,
    (i) =>
      `<span class="qsStar" style="left:${spot(i, 37, 100)}%;top:${spot(i, 23, 62)}%;--delay:-${spot(i, 7, 40) / 10}s"></span>`,
  );

export const SCENES = {
  /* morning at base camp */
  hero: `<span class="qsSun"></span>${stars(30)}${clouds()}${hills("var(--q-hill)", "var(--q-ground)")}
    ${tree(5, 8, 1.1)}${tree(12, 6, 0.8)}${tree(91, 9, 1.2)}${tent(20, 4, "#e2762c")}${tent(76, 6, "#2f7f93", 0.8)}`,
  /* a tall flag and tents */
  scouting: `<span class="qsSun"></span>${stars(30)}${clouds()}${hills("var(--q-hill)", "var(--q-ground)")}
    <span class="qsFlag"><i></i></span>${tent(70, 7, "#c8503c")}${tent(81, 5, "#d99a26", 0.75)}${tree(92, 8, 1)}`,
  /* forest trail */
  rover: `${stars(24)}${hills("var(--q-hill)", "var(--q-ground)")}
    ${n(14, (i) => tree(i < 7 ? i * 4.5 - 2 : 68 + (i - 7) * 4.8, 3 + spot(i, 5, 11), 0.7 + spot(i, 3, 6) / 8))}
    ${n(16, (i) => `<span class="qsFly" style="left:${spot(i, 29, 96)}%;top:${30 + spot(i, 17, 60)}%;--delay:-${i * 0.7}s"></span>`)}`,
  /* camp by the river */
  join: `<span class="qsSun low"></span>${stars(30)}${clouds()}${hills("var(--q-hill)", "var(--q-ground)")}
    <span class="qsRiver"></span><span class="qsBoat">⛵</span>${tent(8, 20, "#e2762c", 0.9)}${tent(84, 21, "#4a7fc4", 0.8)}${tree(16, 21, 0.8)}${tree(94, 20, 1)}`,
  /* map table: contour lines and a turning compass */
  site: `<span class="qsGrid"></span><svg class="qsContour" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice">
    ${n(7, (i) => `<ellipse cx="90" cy="110" rx="${30 + i * 26}" ry="${20 + i * 20}" transform="rotate(${i * 7} 90 110)"/>`)}
    ${n(6, (i) => `<ellipse cx="330" cy="320" rx="${24 + i * 24}" ry="${18 + i * 17}" transform="rotate(${-i * 9} 330 320)"/>`)}</svg>
    <span class="qsCompass">🧭</span>`,
  /* a shower passing over */
  fix: `<span class="qsRainbow"></span>${clouds()}${n(46, (i) => `<span class="qsRain" style="left:${spot(i, 31, 100)}%;--d:${0.8 + spot(i, 7, 9) / 10}s;--delay:-${spot(i, 11, 30) / 10}s"></span>`)}
    ${hills("var(--q-hill)", "var(--q-ground)")}${tent(10, 6, "#d99a26")}${tree(88, 8, 1.1)}`,
  /* night post: moon, stars and lanterns */
  ask: `<span class="qsMoon"></span>${stars(55)}${hills("var(--q-hill)", "var(--q-ground)")}
    ${n(4, (i) => `<span class="qsLantern" style="left:${[6, 17, 80, 92][i]}%;--delay:-${i * 0.9}s"></span>`)}${tree(3, 6, 0.9)}${tree(95, 7, 1.1)}`,
};
