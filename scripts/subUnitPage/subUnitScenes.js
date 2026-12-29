/* ============================================================
   SUBUNIT SCENES
   One animated SVG backdrop per subunit, drawn from small
   builders. Colours come from CSS (subUnitTheme.css) through
   --sh / --ss set on each scene, so nothing here holds a colour.
   The sixth scene is used for the overview (no unit selected).
============================================================ */

export const SCENE_KEYS = ["trail", "river", "dune", "night", "meadow", "ember"];

let seed = 11;
const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
const rep = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const num = (v) => Number(v.toFixed(1));

const layer = (d, cls) => `<path class="${cls}" d="${d}"/>`;

const hills = (a = 640, b = 730, c = 810) =>
  layer(`M0 900V${a}Q260 ${a - 80} 520 ${a - 10}T1040 ${a - 40}T1600 ${a}V900Z`, "l1") +
  layer(`M0 900V${b}Q300 ${b - 70} 600 ${b - 10}T1180 ${b - 30}T1600 ${b + 10}V900Z`, "l2") +
  layer(`M0 900V${c}Q380 ${c - 40} 800 ${c}T1600 ${c - 10}V900Z`, "l3");

const stars = (n, h = 520) =>
  rep(n, (i) => `<circle class="star" style="--i:${i}" cx="${num(rnd() * 1600)}" cy="${num(rnd() * h)}" r="${num(0.7 + rnd() * 1.7)}"/>`);

const rise = (n, shape, cls = "rise") =>
  rep(n, () => `<g class="${cls}" style="--x:${num(rnd() * 1600)}px;--d:${num(8 + rnd() * 10)}s;--dl:${num(-rnd() * 16)}s"><g>${shape()}</g></g>`);

const clouds = (n) =>
  rep(n, () => `<g class="drift" style="--y:${num(50 + rnd() * 260)}px;--d:${num(80 + rnd() * 60)}s;--dl:${num(-rnd() * 120)}s"><ellipse rx="92" ry="24" class="cloud"/><ellipse cx="-36" cy="-14" rx="44" ry="26" class="cloud"/><ellipse cx="32" cy="-19" rx="50" ry="31" class="cloud"/></g>`);

const rays = (n, cx, cy, cls = "ray") =>
  `<g class="spin" style="transform-origin:${cx}px ${cy}px">${rep(n, (i) => {
    const a = (i / n) * 6.283;
    return `<path class="${cls}" d="M${cx} ${cy}L${num(cx + Math.cos(a - 0.04) * 1500)} ${num(cy + Math.sin(a - 0.04) * 1500)}L${num(cx + Math.cos(a + 0.04) * 1500)} ${num(cy + Math.sin(a + 0.04) * 1500)}Z"/>`;
  })}</g>`;

const pine = (x, y, s) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><g class="sway" style="--dl:${num(-rnd() * 4)}s"><path class="tree" d="M0-150 30-84H15L40-34H18L46 10H-46L-18-34H-40L-15-84H-30Z"/><rect class="tree" x="-5" y="8" width="10" height="16"/></g></g>`;

const tuft = (x, y, s) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><g class="sway" style="--dl:${num(-rnd() * 3)}s"><path class="grass" d="M-10 0Q-12-26-20-34Q-6-24-2 0ZM0 0Q-2-40 6-52Q10-30 8 0ZM8 0Q14-22 26-28Q16-10 14 0Z"/></g></g>`;

const SCENES = {
  /* A — forest trail: pines, fireflies, light through the canopy */
  trail: () =>
    `<circle class="sun" cx="1260" cy="230" r="74"/>${rays(16, 1260, 230)}` +
    hills(620, 710, 800) +
    rep(13, (i) => pine(40 + i * 130 + rnd() * 70, 735 + rnd() * 30, 0.7 + rnd() * 0.45)) +
    rep(11, (i) => pine(rnd() * 1600, 840 + rnd() * 40, 1.2 + rnd() * 0.8)) +
    rise(26, () => `<circle class="fly" r="3.4"/>`, "wander"),

  /* B — river: waves, a boat, drifting birds */
  river: () =>
    `<circle class="sun" cx="1220" cy="210" r="62"/>${clouds(4)}` +
    rep(3, (i) => `<path class="wave w${i + 1}" style="--i:${i}" d="M-200 ${640 + i * 70}q100-40 200 0t200 0t200 0t200 0t200 0t200 0t200 0t200 0t200 0t200 0t200 0t200 0V900H-200Z"/>`) +
    `<g transform="translate(560 690)"><g class="bob"><path class="boat" d="M-70 0H70L48 34H-48Z"/><rect class="mast" x="-3" y="-120" width="6" height="120"/><path class="sail" d="M6-116 74-14H6Z"/><path class="sail s2" d="M-6-92-56-14H-6Z"/></g></g>` +
    rep(5, () => `<g class="drift" style="--y:${num(120 + rnd() * 200)}px;--d:${num(40 + rnd() * 30)}s;--dl:${num(-rnd() * 60)}s"><path class="bird" d="M-14 0Q-7-12 0 0Q7-12 14 0"/></g>`),

  /* C — dunes: a huge sun, mesas, blowing sand */
  dune: () =>
    `<circle class="halo" cx="1180" cy="330" r="150"/><circle class="halo h2" cx="1180" cy="330" r="150"/><circle class="sun" cx="1180" cy="330" r="96"/>` +
    `<path class="l1" d="M120 700V560H200L236 520H400L430 560H520V700Z"/><path class="l1" d="M900 700V600H980L1010 566H1130L1150 600H1230V700Z"/>` +
    layer("M0 900V650Q300 560 640 640T1250 610T1600 660V900Z", "l1") +
    layer("M0 900V740Q420 650 800 730T1600 700V900Z", "l2") +
    layer("M0 900V820Q500 750 900 810T1600 790V900Z", "l3") +
    rep(7, (i) => `<path class="shimmer" style="--i:${i}" d="M${100 + i * 210} ${720 + (i % 3) * 20}q40-14 80 0t80 0"/>`) +
    rise(28, () => `<circle class="dust" r="2.2"/>`, "blow"),

  /* D — night: stars, moon, aurora, snowy peaks */
  night: () =>
    stars(90) +
    `<path class="aurora a1" d="M-100 320Q300 120 700 260T1500 200V420Q1100 330 700 430T-100 420Z"/><path class="aurora a2" d="M-100 380Q400 220 800 340T1700 280V470Q1200 400 800 500T-100 490Z"/>` +
    `<g><circle class="moon" cx="1290" cy="170" r="58"/></g>` +
    `<path class="shoot" d="M0 0 120-40"/>` +
    layer("M0 900V640L150 470L260 600L420 400L560 590L720 480L880 620L1040 440L1200 610L1360 500L1600 640V900Z", "l1") +
    layer("M0 900V740L200 590L340 700L520 560L700 720L900 620L1100 730L1300 600L1600 740V900Z", "l2") +
    `<path class="snow" d="M150 470 120 510 150 500 180 515ZM420 400 388 446 420 436 452 452ZM1040 440 1010 484 1040 474 1070 490Z"/>` +
    layer("M0 900V820Q400 770 800 815T1600 800V900Z", "l3"),

  /* E — meadow: hills, grass, a windmill, butterflies */
  meadow: () =>
    `<circle class="sun" cx="260" cy="200" r="64"/>${clouds(4)}` +
    hills(660, 740, 820) +
    `<g transform="translate(1190 560)"><path class="tree" d="M-26 150 -16 0H16L26 150Z"/><g class="spin fast" style="transform-origin:0 0"><path class="blade" d="M-6 0-18-170H18L6 0ZM0 6 170 18V-18L0-6ZM6 0 18 170H-18L-6 0ZM0-6-170-18V18L0 6Z"/></g><circle class="hub" r="12"/></g>` +
    rep(34, (i) => tuft(30 + i * 48 + rnd() * 30, 800 + rnd() * 60, 0.8 + rnd() * 0.9)) +
    rep(6, () => `<g class="flutter" style="--y:${num(300 + rnd() * 300)}px;--d:${num(26 + rnd() * 20)}s;--dl:${num(-rnd() * 40)}s"><g class="flap"><path class="wing" d="M0 0Q-18-20-26-6Q-20 10 0 0ZM0 0Q18-20 26-6Q20 10 0 0Z"/></g></g>`),

  /* F — ember: a rising sun, ridges, embers and lanterns */
  ember: () =>
    rays(22, 800, 700, "ray") +
    `<circle class="sun big" cx="800" cy="700" r="170"/>` +
    layer("M0 900V690L200 640L360 690L560 620L760 700L980 630L1180 690L1400 620L1600 680V900Z", "l1") +
    layer("M0 900V760L260 700L520 760L800 720L1100 770L1380 710L1600 760V900Z", "l2") +
    layer("M0 900V830Q300 790 700 830T1600 810V900Z", "l3") +
    rise(34, () => `<circle class="ember" r="3"/>`, "rise") +
    rep(7, () => `<g class="lantern" style="--x:${num(rnd() * 1600)}px;--d:${num(26 + rnd() * 16)}s;--dl:${num(-rnd() * 40)}s"><g><rect class="lamp" x="-12" y="-16" width="24" height="32" rx="9"/><rect class="lampTop" x="-7" y="-20" width="14" height="5" rx="2"/></g></g>`),

  /* home — calm overview scene */
  home: () =>
    `<circle class="sun" cx="1260" cy="200" r="60"/>${clouds(4)}` + hills() + rise(12, () => `<circle class="fly" r="2.6"/>`, "wander"),
};

export function buildScene(key, id = 1) {
  seed = 11 + id * 977;
  return (SCENES[key] || SCENES.home)();
}