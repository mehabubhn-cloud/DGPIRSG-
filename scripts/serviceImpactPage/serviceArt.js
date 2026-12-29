/* Drawings used by the service sections. Three per service:
   background: a wide strip along the bottom (viewBox 1200 x 300)
   top:        hangs from the top corner     (viewBox 200 x 180)
   float:      a small shape that drifts     (viewBox 80 x 80)        */
const svg = (w, h, inner) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${inner}</svg>`;
const wide = (inner) => svg(1200, 300, inner);
const top = (inner) => svg(200, 180, inner);
const small = (inner) => svg(80, 80, inner);
const repeat = (n, step, make) =>
  Array.from({ length: n }, (_, i) => make(i * step, i)).join("");

const tree = (x, y, s, leaf) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path fill="#6b4528" d="M-6 0V-50H6V0Z"/><g fill="${leaf}"><circle cy="-70" r="34"/><circle cx="-24" cy="-52" r="22"/><circle cx="24" cy="-52" r="22"/></g></g>`;
const bare = (x, y, s) =>
  `<g transform="translate(${x} ${y}) scale(${s})" stroke="#6f5a48" stroke-width="7" stroke-linecap="round" fill="none"><path d="M0 0V-80M0-45l-28-30M0-60l26-32M-16-62l-4-20M14-77l20-4"/></g>`;
const house = (x, y, wall, roof, win) =>
  `<g transform="translate(${x} ${y})"><path fill="${wall}" d="M0 0V-48H80V0Z"/><path fill="${roof}" d="M-10-46 40-84 90-46Z"/><path fill="#4a3020" d="M32 0v-30h18V0Z"/><path fill="${win}" d="M10-34h14v14H10ZM58-34h14v14H58Z"/></g>`;
const person = (x, y, colour) =>
  `<g transform="translate(${x} ${y})"><circle cy="-46" r="10" fill="#c98e62"/><path fill="${colour}" d="M-13 0q1-36 13-36t13 36Z"/></g>`;

export const ART = {
  blood: {
    background:
      wide(`<path fill="#e05a64" opacity=".55" d="M0 190q150-70 300 0t300 0 300 0 300 0v110H0Z"/><path fill="#b8293c" d="M0 240q150-50 300 0t300 0 300 0 300 0v60H0Z"/>
      <path fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round" d="M0 262h140l20-30 26 58 24-78 26 50h200l20-30 26 58 24-78 26 50h200l20-30 26 58 24-78 26 50h372"/>`),
    top: top(
      `<path stroke="#8d99a6" stroke-width="4" fill="none" d="M100 0v18"/><rect x="62" y="18" width="76" height="100" rx="16" fill="#fff" stroke="#c9d1da" stroke-width="4"/><path fill="#c5283d" d="M68 58h64v44q0 10-12 10H80q-12 0-12-10Z"/><path fill="#c5283d" d="M100 26c6 10 12 16 12 22a12 12 0 0 1-24 0c0-6 6-12 12-22Z"/><path stroke="#c5283d" stroke-width="4" fill="none" d="M100 118c0 30 50 14 50 60"/>`,
    ),
    float: small(
      `<path fill="#d7263d" d="M40 4c12 20 26 34 26 48a26 26 0 0 1-52 0C14 38 28 24 40 4Z"/><path fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" d="M26 52q1 12 12 16"/>`,
    ),
  },
  trees: {
    background: wide(
      `<path fill="#6fbf73" d="M0 210q200-90 420-20t420-10 360-10v130H0Z"/>${repeat(8, 148, (x, i) => tree(64 + x, 230 + (i % 3) * 12, 0.8 + (i % 3) * 0.25, i % 2 ? "#2f8f4e" : "#3fa45b"))}<path fill="#3d8b52" d="M0 262q300-40 600 0t600-6v44H0Z"/>`,
    ),
    top: top(
      `<path stroke="#6b4528" stroke-width="9" stroke-linecap="round" fill="none" d="M200 8Q130 30 70 90M140 36q-6 34 8 56M100 62q-30-4-54 6"/><g fill="#3fa45b">${[
        [70, 92],
        [46, 68],
        [150, 94],
        [110, 50],
        [160, 24],
        [96, 84],
      ]
        .map(([x, y]) => `<path d="M${x} ${y}q18-14 34 0q-16 20-34 0Z"/>`)
        .join("")}</g>`,
    ),
    float: small(
      `<path fill="#4cb564" d="M10 68Q8 22 70 10Q72 62 26 62Z"/><path stroke="#eaffee" stroke-width="3" fill="none" d="M12 70 54 26"/>`,
    ),
  },
  relief: {
    background:
      wide(`${house(150, 214, "#e8c48a", "#a5532f", "#ffe08a")}<path stroke="#5b4027" stroke-width="7" d="M160 214v40M220 214v40"/>${house(900, 208, "#d9b27a", "#7a4a8a", "#ffe08a")}<path stroke="#5b4027" stroke-width="7" d="M910 208v44M970 208v44"/>
      <path fill="#6f4a2a" d="M520 222h170q-18 30-48 30h-74q-30 0-48-30Z"/>${person(575, 224, "#e8483b")}${person(635, 224, "#f2a93b")}<path fill="#3f8fc0" opacity=".9" d="M0 242q50-22 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0v58H0Z"/><path fill="#2a6d9c" d="M0 270q50-18 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0v30H0Z"/>`),
    top: top(
      `<path fill="#8b9bb0" d="M52 76a30 30 0 0 1 4-60q10 0 16 5Q84 2 112 6q30 6 34 34 34-2 34 20t-30 16Z"/><g stroke="#4f9bd0" stroke-width="5" stroke-linecap="round">${repeat(6, 22, (x, i) => `<path d="M${54 + x} ${92 + (i % 2) * 18}l-10 26"/>`)}</g>`,
    ),
    float: small(
      `<circle cx="40" cy="40" r="26" fill="none" stroke="#f2f2f2" stroke-width="18"/><circle cx="40" cy="40" r="26" fill="none" stroke="#e8483b" stroke-width="18" stroke-dasharray="20.4 20.4"/>`,
    ),
  },
  clean: {
    background: wide(
      `${repeat(10, 122, (x, i) => `<path fill="${i % 2 ? "#9fd3d0" : "#c4e6de"}" d="M${x + 14} 240V${120 + (i % 4) * 22}h92v${120 - (i % 4) * 22}Z"/>`)}<path fill="#5f8f8a" d="M0 236h1200v64H0Z"/>${repeat(4, 310, (x, i) => `<g transform="translate(${90 + x} 236)"><path fill="${["#2e9d5b", "#2f7fd0", "#e0a020", "#2e9d5b"][i]}" d="M0-52h46L40 8H6Z"/><path fill="#24434a" d="M-5-60h56v9H-5Z"/></g>${person(180 + x, 244, "#2b7a6f")}<path stroke="#7a5330" stroke-width="5" d="m${190 + x} 214 26 36"/><path fill="#d9a441" d="m${210 + x} 244 22 6-8 18Z"/>`)}`,
    ),
    top: top(
      `<g stroke="#ffb627" stroke-width="7" stroke-linecap="round">${repeat(8, 45, (a) => `<path d="M130 62V26" transform="rotate(${a} 130 70)"/>`)}</g><circle cx="130" cy="70" r="28" fill="#ffd54a"/>`,
    ),
    float: small(
      `<path fill="#35c4b5" d="M40 4l8 26 26 8-26 8-8 30-8-30-26-8 26-8Z"/><circle cx="66" cy="64" r="7" fill="#9ae6dc"/>`,
    ),
  },
  traffic: {
    background: wide(
      `<path fill="#4a515c" d="M0 214h1200v86H0Z"/><path stroke="#f6d24a" stroke-width="6" stroke-dasharray="40 30" d="M0 258h1200"/>${repeat(6, 34, (x) => `<path fill="#f4f4f4" d="M${500 + x} 218h18l-6 78h-18Z"/>`)}${repeat(5, 250, (x) => `<g transform="translate(${70 + x} 214)"><path fill="#f26b21" d="m-16 0 12-46h8L16 0Z"/><path fill="#fff" d="m-9-26h18l3 11h-24Z"/><path fill="#c24e10" d="M-22 0h44v7h-44Z"/></g>`)}${person(430, 214, "#e3b341")}${person(760, 214, "#2f6f4e")}`,
    ),
    top: top(
      `<path fill="#555d69" d="M120 0h10v30h-10Z"/><rect x="96" y="24" width="58" height="136" rx="16" fill="#2b313b"/><circle cx="125" cy="52" r="17" fill="#ff5148"/><circle cx="125" cy="92" r="17" fill="#ffc53d"/><circle cx="125" cy="132" r="17" fill="#35d07f"/>`,
    ),
    float: small(
      `<path fill="#fff" stroke="#d7322b" stroke-width="8" stroke-linejoin="round" d="M40 10 72 68H8Z"/><path stroke="#20252c" stroke-width="7" stroke-linecap="round" d="M40 34v14M40 58v1"/>`,
    ),
  },
  awareness: {
    background: wide(
      `<path fill="#7557b8" opacity=".55" d="M0 228q300-50 600 0t600 0v72H0Z"/>${repeat(14, 88, (x, i) => `${person(40 + x, 262 + (i % 3) * 10, ["#e8483b", "#f2a93b", "#2e9d8f", "#4f7fe0"][i % 4])}${i % 3 === 0 ? `<path stroke="#7a5330" stroke-width="5" d="M${56 + x} 250v-70"/><rect x="${30 + x}" y="146" width="54" height="38" rx="5" fill="#fff" stroke="#5b3f9e" stroke-width="4"/><path stroke="#5b3f9e" stroke-width="5" d="M${40 + x} 160h34M${44 + x} 172h26"/>` : ""}`)}<path fill="#4b358a" d="M0 280h1200v20H0Z"/>`,
    ),
    top: top(
      `<path fill="#f2a93b" d="M70 70 160 30v110L70 100Z"/><rect x="42" y="66" width="32" height="38" rx="8" fill="#5b3f9e"/><path fill="#5b3f9e" d="M54 104h16l8 40H64Z"/><path stroke="#f2a93b" stroke-width="7" stroke-linecap="round" fill="none" d="M172 60q14 24 0 50M184 44q26 40 0 84"/>`,
    ),
    float: small(
      `<path fill="#fff" d="M8 12h64v42H38L22 68V54H8Z"/><g fill="#6d4fc2"><circle cx="26" cy="33" r="5"/><circle cx="40" cy="33" r="5"/><circle cx="54" cy="33" r="5"/></g>`,
    ),
  },

  /* opening and closing views */
  before: {
    background: wide(
      `<path fill="#a8957a" d="M0 220q300-60 600 0t600-10v90H0Z"/>${bare(100, 236, 1)}${bare(420, 228, 0.8)}${bare(1080, 232, 1.1)}${house(230, 242, "#a9998a", "#75665a", "#4c4740")}${house(760, 238, "#b0a090", "#6e5f54", "#4c4740")}<path fill="#8d7a60" d="M0 268q300-30 600 0t600-6v38H0Z"/>`,
    ),
  },
  after: {
    background: wide(
      `<path fill="#6fbf73" d="M0 220q300-60 600 0t600-10v90H0Z"/>${tree(100, 236, 1, "#2f8f4e")}${tree(420, 228, 0.9, "#3fa45b")}${tree(640, 238, 0.7, "#3fa45b")}${tree(1080, 232, 1.2, "#2f8f4e")}${house(230, 242, "#f1d4a0", "#c4552a", "#ffe27a")}${house(760, 238, "#f4e2bd", "#2f7f8f", "#ffe27a")}<path fill="#3d8b52" d="M0 268q300-30 600 0t600-6v38H0Z"/>${person(360, 272, "#e8483b")}${person(560, 276, "#4f7fe0")}${person(900, 270, "#f2a93b")}<path stroke="#e9ddc6" stroke-width="6" d="M980 272V170"/><path fill="#1d7a4f" d="M983 172q30-12 60 4v34q-30-14-60-4Z"/>`,
    ),
    top: top(
      `<circle cx="130" cy="66" r="34" fill="#ffd54a"/><circle cx="130" cy="66" r="50" fill="#ffd54a" opacity=".3"/>`,
    ),
    float: small(
      `<path fill="none" stroke="#2b4663" stroke-width="6" stroke-linecap="round" d="M8 46q16-22 32-4 16-18 32 4"/>`,
    ),
  },
};
