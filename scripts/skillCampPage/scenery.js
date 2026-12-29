/* One painted background per part of the camp. Colours and movement are in skillTheme.css */
const times = (n, make) => Array.from({ length: n }, (_, i) => make(i)).join("");
let seed = 11;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const dots = (cls, n, top = 100) =>
  times(n, () => `<i class="${cls}" style="--x:${(rnd() * 100).toFixed(1)}%;--y:${(rnd() * top).toFixed(1)}%;--d:${(rnd() * 6).toFixed(2)}s;--s:${(0.6 + rnd()).toFixed(2)}"></i>`);
const svg = (cls, box, inner, fit = "xMidYMax meet") => `<svg class="${cls}" viewBox="${box}" preserveAspectRatio="${fit}">${inner}</svg>`;
const hills = (cls) => svg(`hill ${cls}`, "0 0 1000 200", '<path d="M0 200V120q120-80 260-24t250-20 260 30 230-46v140Z"/>', "none");
const tree = (cls) => svg(`tree ${cls}`, "0 0 60 110", `<path class="trunk" d="M26 88h8v22h-8Z"/><path class="leaf" d="M30 2 50 36H40L56 64H43L60 94H0L17 64H4L20 36H10Z"/>`);
const tent = (cls, colour) => svg(`camptent ${cls}`, "0 0 120 80", `<path fill="${colour}" d="M0 78 60 6l60 72Z"/><path fill="rgba(0,0,0,.35)" d="m40 78 20-44 20 44Z"/><path stroke="#5a3b26" stroke-width="3" d="M60 6V0"/>`);
const flags = (n) => `<div class="bunting">${times(n, (i) => `<i style="--i:${i}"></i>`)}</div>`;

export const SCENES = {
  hero: `${dots("cloudlet", 6, 40)}<i class="orb"></i>${flags(18)}${hills("far")}${hills("near")}${tree("t1")}${tree("t2")}${tent("a", "#e0772e")}${tent("b", "#2f7d8f")}`,
  signal: `${dots("star", 40, 70)}${hills("far")}${svg("mast", "0 0 120 300", `<path d="M60 40 20 300M60 40l40 260M40 170h40M30 236h60M48 118h24M40 170l50 66M80 170l-50 66"/><circle class="beacon" cx="60" cy="34" r="9"/>${times(3, (i) => `<g class="wave" style="--i:${i}"><path d="M${36 - i * 12} ${58 + i * 6}q-18-24 0-48M${84 + i * 12} ${58 + i * 6}q18-24 0-48"/></g>`)}`)}${hills("near")}${dots("bit", 14, 90)}`,
  tent: `<i class="drape left"></i><i class="drape right"></i><i class="floor"></i>${flags(14)}${times(2, (i) => `<div class="hang h${i}">${svg("", "0 0 40 80", '<path d="M20 0v24" stroke="#3b2614" stroke-width="3" fill="none"/><rect x="8" y="26" width="24" height="34" rx="9" fill="#ffd978" stroke="#3b2614" stroke-width="3"/><path d="M6 62h28v7H6z" fill="#3b2614"/>')}</div>`)}${times(6, (i) => `<span class="piece p${i}">${"♜♞♝♛♚♟"[i]}&#xFE0E;</span>`)}`,
  forest: `${times(9, (i) => tree(`f f${i}`))}${hills("near")}${dots("fly", 22)}`,
  yard: `<i class="orb"></i>${dots("cloudlet", 5, 35)}${hills("far")}${svg("kite", "0 0 80 130", '<path class="k" d="M40 4 70 40 40 84 10 40Z"/><path d="M40 4v80M10 40h60" stroke="#fff" stroke-width="3"/><path d="M40 84q-18 14 0 24t-4 20" stroke="#5a3b26" stroke-width="2.5" fill="none"/>')}${hills("near")}${tree("t1")}${tree("t2")}`,
  fire: `${dots("star", 26, 55)}${hills("far")}${hills("near")}<div class="bonfire"><i class="glow"></i>${svg("", "0 0 80 80", '<g class="flames"><path fill="#ff7a1f" d="M40 4c4 18 24 26 20 48-2 12-10 18-20 18s-18-6-18-20c0-14 14-20 18-46Z"/><path fill="#ffd34f" d="M40 32c3 10 12 14 10 26-1 7-5 10-10 10s-10-3-10-11c0-9 8-12 10-25Z"/></g><path d="m10 68 60 9M70 68 10 77" stroke="#5a3820" stroke-width="8" stroke-linecap="round"/>')}</div>${dots("spark", 16)}`,
  trophy: `${dots("star", 70, 90)}<i class="orb moon"></i>${hills("far")}${hills("near")}<i class="shoot"></i><i class="shoot two"></i>`,
};
