/* ==========================================================================
   scripts/activityPage/activityScenes.js
   Seven full-screen SVG sceneries for the Activity & Gallery theme layer.
   Colours are NOT baked in: every shape uses a class (.f1-.f4, .fa, .fw ...)
   that activityTheme.css fills from the live theme variables, so one drawing
   re-colours itself smoothly for every year and season.
   Layers wrapped in <g class="par" style="--d:N"> move with scroll / pointer.
   All drawings are seeded: the same scene is always the same picture.
   ========================================================================== */

export const SCENE_KEYS = [
  "hills",
  "lake",
  "forest",
  "paddy",
  "city",
  "peaks",
  "coast",
];

export const SCENE_INFO = {
  hills: { name: "Green Hills", tag: "Rolling hills and long walks" },
  lake: { name: "Still Water", tag: "Quiet lakes and slow mornings" },
  forest: { name: "Pine Night", tag: "Pines, bonfires and fireflies" },
  paddy: { name: "Paddy & River", tag: "Rice fields and river boats" },
  city: { name: "Kite Skyline", tag: "Kites above the city" },
  peaks: { name: "High Peaks", tag: "Cold summits, clear stars" },
  coast: { name: "Lighthouse Coast", tag: "Salt wind and a long beam" },
};

function rng(seed) {
  let s = seed >>> 0;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}
const f = (n) => Math.round(n * 10) / 10;

/* smooth ridge: closed path that extends well below the viewBox */
function ridge(r, y, amp, steps = 9, W = 1700) {
  const pts = [];
  for (let i = 0; i <= steps; i++)
    pts.push([-50 + (W / steps) * i, y + (r() - 0.5) * 2 * amp]);
  let d = `M ${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) {
    const [px, py] = pts[i - 1];
    const [x, yy] = pts[i];
    const cx = (px + x) / 2;
    d += ` C ${f(cx)} ${f(py)}, ${f(cx)} ${f(yy)}, ${f(x)} ${f(yy)}`;
  }
  return `${d} L 1650 1500 L -50 1500 Z`;
}
function jagged(r, y, amp, n, W = 1700) {
  let d = `M -50 1500 L -50 ${f(y)}`;
  for (let i = 0; i <= n; i++) {
    const x = -50 + (W / n) * i;
    d += ` L ${f(x - W / n / 2 + (r() - 0.5) * 30)} ${f(y - amp * (0.4 + r() * 0.6))} L ${f(x)} ${f(y + (r() - 0.3) * amp * 0.25)}`;
  }
  return `${d} L 1650 1500 Z`;
}
const cloud = (x, y, s, t, delay) =>
  `<g class="drift" style="--t:${t}s;--dl:${delay}s"><g transform="translate(${x} ${y}) scale(${s})" class="fw"><ellipse cx="0" cy="0" rx="90" ry="26"/><ellipse cx="-50" cy="-14" rx="44" ry="26"/><ellipse cx="22" cy="-26" rx="52" ry="32"/><ellipse cx="68" cy="-8" rx="38" ry="22"/></g></g>`;
const bird = (x, y, s, t, delay) =>
  `<g class="fly" style="--t:${t}s;--dl:${delay}s"><path class="sk flap" transform="translate(${x} ${y}) scale(${s})" d="M0 0 q9 -10 18 0 q9 -10 18 0" /></g>`;
const stars = (r, n, maxY) =>
  Array.from(
    { length: n },
    (_, i) =>
      `<circle class="star" style="--i:${i % 9}" cx="${f(r() * 1600)}" cy="${f(r() * maxY)}" r="${f(0.8 + r() * 1.8)}"/>`,
  ).join("");

/* ------------------------------------------------------------------ */
const SCENES = {
  hills() {
    const r = rng(11);
    return `
    <g class="par" style="--d:1"><circle class="fa sunDisc" cx="1260" cy="190" r="74"/><circle class="fa halo" cx="1260" cy="190" r="130"/></g>
    <g class="par" style="--d:2">${cloud(220, 150, 1.2, 90, -20)}${cloud(760, 100, 0.8, 120, -70)}${cloud(1300, 260, 1, 100, -40)}</g>
    <g class="par" style="--d:3">${bird(300, 240, 1, 40, -5)}${bird(380, 270, 0.7, 46, -12)}${bird(900, 190, 0.9, 52, -30)}</g>
    <g class="par" style="--d:6"><path class="f1" d="${ridge(r, 520, 55)}"/></g>
    <g class="par" style="--d:10"><path class="f2" d="${ridge(r, 620, 60)}"/></g>
    <g class="par" style="--d:16"><path class="f3" d="${ridge(r, 720, 55)}"/>
      ${Array.from({ length: 7 }, (_, i) => `<g class="sway" style="--i:${i}" transform="translate(${120 + i * 230 + r() * 60} ${700 + r() * 40})"><rect class="f4" x="-3" y="-34" width="6" height="40"/><ellipse class="f4" cx="0" cy="-48" rx="22" ry="28"/></g>`).join("")}</g>
    <g class="par" style="--d:24"><path class="f4" d="${ridge(r, 840, 40)}"/></g>`;
  },

  lake() {
    const r = rng(23);
    const mount = (y, a, n, cls, d) =>
      `<g class="par" style="--d:${d}"><path class="${cls}" d="${jagged(r, y, a, n)}"/></g>`;
    return `
    <g class="par" style="--d:1"><circle class="fa sunDisc" cx="1180" cy="230" r="70"/><circle class="fa halo" cx="1180" cy="230" r="125"/></g>
    <g class="par" style="--d:2">${cloud(300, 170, 1, 110, -10)}${cloud(900, 120, 0.7, 130, -80)}</g>
    ${mount(470, 230, 7, "f1", 4)}${mount(540, 170, 9, "f2", 8)}
    <g class="par" style="--d:12">
      <rect class="water" x="-50" y="560" width="1700" height="950"/>
      <g class="glintWrap">${Array.from({ length: 9 }, (_, i) => `<ellipse class="glint" style="--i:${i}" cx="1180" cy="${590 + i * 32}" rx="${70 - i * 4}" ry="4"/>`).join("")}</g>
      ${Array.from({ length: 10 }, (_, i) => `<path class="sk rip" style="--i:${i}" d="M${100 + ((i * 163) % 1300)} ${600 + i * 38} q30 -8 60 0 t60 0 t60 0"/>`).join("")}
    </g>
    <g class="par" style="--d:18"><g class="boatTrack"><g class="bob"><path class="f4" d="M0 0 H110 L92 24 H18Z"/><path class="fa" d="M56 -6 V-110 L116 -22Z"/><path class="f3" d="M50 -6 V-96 L8 -22Z"/></g></g></g>
    <g class="par" style="--d:28"><path class="f4" d="${ridge(r, 900, 24)}"/></g>`;
  },

  forest() {
    const r = rng(37);
    const pines = (n, y, h, cls, d, seed) => {
      const rr = rng(seed);
      return `<g class="par" style="--d:${d}">${Array.from(
        { length: n },
        (_, i) => {
          const x = -40 + (1720 / n) * i + rr() * 40;
          const hh = h * (0.7 + rr() * 0.6);
          const w = hh * 0.34;
          return `<g class="sway" style="--i:${i % 7}" transform="translate(${f(x)} ${y})"><path class="${cls}" d="M0 ${-hh} L${w} ${-hh * 0.55} H${w * 0.55} L${w * 1.15} ${-hh * 0.18} H${w * 0.4} V0 H${-w * 0.4} V${-hh * 0.18} H${-w * 1.15} L${-w * 0.55} ${-hh * 0.55} H${-w}Z"/></g>`;
        },
      ).join(
        "",
      )}<rect class="${cls}" x="-50" y="${y - 4}" width="1700" height="900"/></g>`;
    };
    return `
    <g class="par" style="--d:1">${stars(r, 70, 380)}<circle class="fa sunDisc" cx="1230" cy="170" r="60"/><circle class="fw" opacity=".5" cx="1250" cy="155" r="52"/><circle class="fa halo" cx="1230" cy="170" r="120"/></g>
    ${pines(16, 600, 260, "f1", 5, 5)}${pines(14, 690, 320, "f2", 10, 9)}${pines(11, 790, 400, "f3", 17, 13)}
    <g class="par" style="--d:14"><rect class="mist" x="-50" y="560" width="1700" height="140"/></g>
    <g class="par" style="--d:22">${Array.from({ length: 18 }, (_, i) => `<circle class="ff" style="--i:${i}" cx="${f(r() * 1600)}" cy="${f(520 + r() * 340)}" r="${f(2 + r() * 2.6)}"/>`).join("")}</g>
    ${pines(8, 900, 520, "f4", 28, 21)}`;
  },

  paddy() {
    const r = rng(53);
    const palm = (x, y, s, i) =>
      `<g class="par" style="--d:${14 + (i % 3) * 4}"><g transform="translate(${x} ${y}) scale(${s})"><path class="f4" d="M0 0 C6 -80 -6 -150 4 -230 L12 -230 C4 -150 16 -80 12 0Z"/><g class="sway" style="--i:${i}" transform="translate(8 -230)">${[-70, -40, -10, 20, 50, 80].map((a) => `<path class="f4" transform="rotate(${a} 0 0)" d="M0 0 C30 -40 80 -40 120 -10 C80 -22 40 -18 0 0Z"/>`).join("")}</g></g></g>`;
    return `
    <g class="par" style="--d:1"><circle class="fa halo" cx="1160" cy="470" r="240"/><circle class="fa sunDisc" cx="1160" cy="470" r="110"/></g>
    <g class="par" style="--d:2">${cloud(300, 170, 1.1, 110, -10)}${cloud(980, 130, 0.9, 140, -60)}</g>
    <g class="par" style="--d:3">${bird(600, 260, 0.9, 50, -8)}${bird(680, 290, 0.6, 56, -18)}</g>
    <g class="par" style="--d:5"><path class="f1" d="${ridge(r, 540, 22, 14)}"/></g>
    <g class="par" style="--d:9">
      <path class="f2" d="M-50 600 H1650 V1500 H-50Z"/>
      ${[0, 1, 2, 3].map((i) => `<path class="f3 strip" style="--i:${i}" d="M-50 ${640 + i * 62} H1650 V${672 + i * 62} H-50Z"/>`).join("")}
    </g>
    <g class="par" style="--d:13"><path class="water" d="M-50 740 C300 700 520 800 820 760 S1400 690 1700 740 V860 C1400 810 1100 880 800 870 S300 800 -50 850Z"/>
      ${Array.from({ length: 6 }, (_, i) => `<path class="sk rip" style="--i:${i}" d="M${100 + i * 260} ${780 + (i % 2) * 30} q24 -6 48 0 t48 0"/>`).join("")}</g>
    <g class="par" style="--d:17"><g class="boatTrack slow"><g class="bob"><path class="f4" d="M0 0 C40 20 120 20 160 0 L146 -10 H14Z"/><path class="fa" d="M80 -10 V-100 C130 -80 150 -40 150 -10Z"/><path class="f3" d="M74 -10 V-84 C40 -70 26 -40 26 -10Z"/></g></g></g>
    ${palm(120, 760, 1.1, 0)}${palm(260, 800, 0.8, 1)}${palm(1420, 780, 1.2, 2)}${palm(1530, 830, 0.8, 3)}
    <g class="par" style="--d:26"><path class="f4" d="${ridge(r, 900, 20)}"/></g>`;
  },

  city() {
    const r = rng(71);
    const skyline = (y, n, cls, d, hmax) => {
      let x = -30;
      let out = "";
      let i = 0;
      while (x < 1650) {
        const w = 60 + r() * 90;
        const h = 60 + r() * hmax;
        out += `<rect class="${cls}" x="${f(x)}" y="${f(y - h)}" width="${f(w)}" height="${f(h + 1000)}"/>`;
        if (r() < 0.22)
          out += `<path class="${cls}" d="M${f(x + w * 0.2)} ${f(y - h)} a${f(w * 0.3)} ${f(w * 0.3)} 0 0 1 ${f(w * 0.6)} 0Z"/><rect class="${cls}" x="${f(x + w * 0.46)}" y="${f(y - h - w * 0.5)}" width="3" height="${f(w * 0.3)}"/>`;
        else if (r() < 0.15)
          out += `<rect class="${cls}" x="${f(x + w * 0.4)}" y="${f(y - h - 90)}" width="${f(w * 0.18)}" height="92"/><path class="${cls}" d="M${f(x + w * 0.4)} ${f(y - h - 90)} l${f(w * 0.09)} -26 l${f(w * 0.09)} 26Z"/>`;
        if (cls === "f2" && r() < 0.8)
          for (let k = 0; k < 3; k++)
            out += `<rect class="win" style="--i:${i % 11}" x="${f(x + 10 + k * (w / 3.4))}" y="${f(y - h + 16 + r() * 30)}" width="7" height="9"/>`;
        x += w + 4 + r() * 14;
        i++;
      }
      return `<g class="par" style="--d:${d}">${out}</g>`;
    };
    const kite = (x, y, s, hOff, i) =>
      `<g class="par" style="--d:${3 + (i % 3)}"><g class="kite" style="--i:${i}" transform="translate(${x} ${y}) scale(${s})"><path class="sk kstr" d="M0 60 C-30 160 30 260 -10 380"/><path class="kt" style="--ko:${hOff}" d="M0 -50 L30 0 L0 60 L-30 0Z"/><path class="sk kx" d="M0 -50 V60 M-30 0 H30"/><path class="sk kt2" d="M0 66 l-12 24 M0 66 l12 24 M0 66 v28"/></g></g>`;
    return `
    <g class="par" style="--d:1"><circle class="fa sunDisc" cx="1260" cy="210" r="66"/><circle class="fa halo" cx="1260" cy="210" r="120"/></g>
    <g class="par" style="--d:2">${cloud(240, 190, 1, 100, -30)}${cloud(900, 140, 0.8, 120, -70)}</g>
    ${kite(300, 200, 1.1, 0, 0)}${kite(520, 330, 0.8, 70, 1)}${kite(1000, 170, 1, -60, 2)}${kite(1400, 360, 0.7, 140, 3)}${kite(760, 120, 0.6, 200, 4)}
    ${skyline(660, 18, "f1", 6, 190)}${skyline(760, 14, "f2", 12, 230)}${skyline(880, 12, "f3", 20, 150)}`;
  },

  peaks() {
    const r = rng(89);
    const peak = (y, a, n, cls, d, snow) => {
      const rr = rng(Math.floor(y));
      return `<g class="par" style="--d:${d}"><path class="${cls}" d="${jagged(rr, y, a, n)}"/>${
        snow
          ? `<path class="fw snow" opacity=".85" d="${jagged(
              rng(Math.floor(y)),
              y,
              a,
              n,
            )
              .replace("L 1650 1500 Z", "L 1650 " + (y + 40) + " Z")
              .replace("M -50 1500", "M -50 " + (y + 40))}"/>`
          : ""
      }</g>`;
    };
    return `
    <g class="par" style="--d:1">${stars(r, 110, 420)}</g>
    <g class="par" style="--d:2"><path class="aur a1" d="M-100 260 C200 140 420 380 760 240 S1300 120 1700 260"/><path class="aur a2" d="M-100 330 C250 220 480 430 820 310 S1320 220 1700 330"/></g>
    <g class="par" style="--d:1"><circle class="fa sunDisc" cx="1330" cy="150" r="52"/><circle class="fa halo" cx="1330" cy="150" r="100"/></g>
    ${peak(520, 260, 6, "f1", 5, true)}${peak(620, 220, 8, "f2", 10, true)}${peak(740, 150, 10, "f3", 17, false)}
    <g class="par" style="--d:24"><path class="f4" d="${ridge(r, 860, 40)}"/></g>`;
  },

  coast() {
    const r = rng(97);
    const wave = (y, cls, d, t, i) =>
      `<g class="par" style="--d:${d}"><path class="${cls} wave" style="--t:${t}s;--i:${i}" d="M-1600 ${y} q100 -34 200 0 t200 0 t200 0 t200 0 t200 0 t200 0 t200 0 t200 0 t200 0 t200 0 t200 0 t200 0 t200 0 t200 0 t200 0 t200 0 V1500 H-1600Z"/></g>`;
    return `
    <g class="par" style="--d:1"><circle class="fa halo" cx="560" cy="360" r="220"/><circle class="fa sunDisc" cx="560" cy="360" r="96"/></g>
    <g class="par" style="--d:2">${cloud(980, 150, 1.1, 120, -50)}${cloud(220, 120, 0.8, 100, -10)}</g>
    <g class="par" style="--d:3">${bird(820, 260, 1, 38, -4)}${bird(900, 240, 0.7, 44, -14)}${bird(1180, 300, 0.8, 50, -26)}</g>
    <g class="par" style="--d:5"><path class="f1" d="M-50 560 H1650 V1500 H-50Z"/></g>
    ${wave(590, "f2", 7, 52, 0)}${wave(650, "f3", 11, 40, 1)}
    <g class="par" style="--d:14">
      <path class="f4" d="M1180 800 L1210 560 H1290 L1320 800Z" transform="translate(0 -20)"/>
      <path class="fa" d="M1204 640 H1296 L1290 600 H1210Z"/><path class="fa" d="M1198 700 H1302 L1296 666 H1204Z" opacity=".8"/>
      <rect class="f4" x="1214" y="506" width="72" height="34"/><path class="f4" d="M1204 506 L1250 468 L1296 506Z"/>
      <g class="beamWrap" transform="translate(1250 524)"><path class="beam" d="M0 0 L-720 -120 V120Z"/><path class="beam" d="M0 0 L720 -120 V120Z"/></g>
      <path class="f4" d="M1100 820 Q1250 760 1400 820 V1500 H1100Z"/>
    </g>
    ${wave(730, "f4", 18, 32, 2)}${wave(820, "f4", 26, 26, 3)}`;
  },
};

export function buildScenes() {
  return SCENE_KEYS.map(
    (k) =>
      `<div class="thScene" data-scene="${k}"><svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${SCENES[k]()}</svg></div>`,
  ).join("");
}
