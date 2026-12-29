/* ==========================================================================
   DGPIRS Hub — Theme engine (shared by every page)

   All the randomness lives in this one file. Each visit rolls one value from
   every list below, so the number of possible looks is the product of all the
   list sizes (hundreds of millions). Add a value to any list and every page
   that uses the engine picks it up automatically.

   A page only needs two small things:
     1. this engine            (scripts/component/themeEngine.js)
     2. its own look stylesheet (e.g. style/privateLooks.css) that turns the
        data-lk-* attributes and --lk-* variables into styling for ITS markup.

   Usage (see scripts/privetPage/privateLooks.js for a full example):

     import { createThemeEngine } from "../component/themeEngine.js";

     createThemeEngine({
       root: "#privateProfilePage",           // element that receives the look
       mount: navElement,                      // where the on/off switch goes
       storeKey: "dgpirs-looks",               // "off" is remembered here
       scopes: [".composer", ".toast"],        // extra elements outside root
       lists: { SCENES: ["peaks", "pines"] },  // optional: narrow/extend a list
       intro: { title: "Welcome back", sub: () => "Arafat" },
       toast: (text) => showToast(text),
       onApply(look, ctx) { ... },             // page specific drawing
       onClear() { ... },
     });

   What the engine writes (so page CSS can use it):
     on <html>   : --lk-h --lk-s --lk-h2 --lk-hi-l --lk-hi-d ... and class lk-active
     on root     : class look-on and data-lk-bg / -shape / -btn / -shadow / -reveal /
                   -marker / -orb / -motion / -scene / -frame / -divider / -view /
                   -texture / -case / -ambient / -mouse
   Everything is removed again by the switch, giving back the standard page.
   ========================================================================== */

import { setHeaderTint, clearHeaderTint } from "./header.js";

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const rnd = (a, b) => a + Math.random() * (b - a);
export const pick = (list) => list[Math.floor(Math.random() * list.length)];

const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
const HTML = document.documentElement;

/* ======================================================================== */
/*  THE LISTS                                                               */
/* ======================================================================== */

// 1. Main colour (hue / saturation). Light and dark shades are worked out from it.
export const ACCENTS = [
  { n: "Forest", h: 152, s: 55 }, { n: "Lagoon", h: 178, s: 60 }, { n: "Ocean", h: 205, s: 65 },
  { n: "Indigo", h: 232, s: 55 }, { n: "Violet", h: 265, s: 50 }, { n: "Orchid", h: 300, s: 45 },
  { n: "Rose", h: 335, s: 60 }, { n: "Ember", h: 12, s: 70 }, { n: "Amber", h: 32, s: 75 },
  { n: "Olive", h: 75, s: 50 }, { n: "Moss", h: 105, s: 45 }, { n: "Slate", h: 210, s: 18 },
  // new
  { n: "Teal", h: 188, s: 70 }, { n: "Plum", h: 318, s: 38 }, { n: "Brick", h: 5, s: 52 },
  { n: "Sage", h: 130, s: 24 },
];

// 2. Highlight colour (replaces the gold): [light mode, dark mode]
export const HIGHLIGHTS = [
  { n: "Gold", l: "#c9a24b", d: "#e0bd6c" }, { n: "Copper", l: "#a85523", d: "#eb9a62" },
  { n: "Coral", l: "#c43a52", d: "#ff8a9b" }, { n: "Mint", l: "#1a8a60", d: "#6fe0b0" },
  { n: "Sky", l: "#2271b8", d: "#8cc8ff" }, { n: "Lilac", l: "#7355c7", d: "#c0a8ff" },
  { n: "Lime", l: "#7d9a14", d: "#c8e35a" }, { n: "Sand", l: "#b49565", d: "#e8d3a8" },
  // new
  { n: "Peach", l: "#bf5b2c", d: "#ffb38a" }, { n: "Aqua", l: "#12808f", d: "#7fe3ef" },
  { n: "Berry", l: "#a82c6a", d: "#f59cc9" }, { n: "Citrine", l: "#856a08", d: "#f2d84a" },
];

// 3. Second hue used in gradients (shift away from the main hue)
export const HUE_SHIFTS = [0, 15, -15, 30, -30, 45, -45, 60, -60];

// 4. Page background pattern
export const BACKGROUNDS = [
  "plain", "dots", "grid", "contour", "stripes", "aurora", "stars", "waves", "crosses", "diamonds",
  // new
  "hex", "mesh", "rings", "bokeh",
];

// 5. Photo shape: border-radius and/or clip-path
export const SHAPES = [
  { n: "circle", r: "50%", c: "none" },
  { n: "squircle", r: "36%", c: "none" },
  { n: "leaf", r: "0 50% 0 50%", c: "none" },
  { n: "arch", r: "50% 50% 14px 14px / 42% 42% 14px 14px", c: "none" },
  { n: "blob", r: "62% 38% 54% 46% / 48% 58% 42% 52%", c: "none" },
  { n: "hexagon", r: "0", c: "polygon(25% 3%, 75% 3%, 100% 50%, 75% 97%, 25% 97%, 0 50%)" },
  { n: "octagon", r: "0", c: "polygon(30% 0, 70% 0, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0 70%, 0 30%)" },
  { n: "shield", r: "0", c: "polygon(0 0, 100% 0, 100% 56%, 50% 100%, 0 56%)" },
  // new
  { n: "diamond", r: "0", c: "polygon(50% 0, 100% 50%, 50% 100%, 0 50%)" },
  { n: "star", r: "0", c: "polygon(50% 0, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)" },
  { n: "ticket", r: "18%", c: "polygon(0 8%, 8% 0, 92% 0, 100% 8%, 100% 92%, 92% 100%, 8% 100%, 0 92%)" },
  { n: "cloud", r: "46% 54% 40% 60% / 60% 40% 60% 40%", c: "none" },
];

// 6. Little drawings that float around the photo
export const GLYPHS = {
  sparkle: "M12 2 14 10 22 12 14 14 12 22 10 14 2 12 10 10Z",
  leaf: "M5 19C5 10 10 4 20 4c0 10-6 15-15 15Z",
  flame: "M12 2c1 5 7 7 7 13a7 7 0 0 1-14 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4 0-7 2-10Z",
  tent: "M12 3 2 21h20Z",
  diamond: "M12 2 22 12 12 22 2 12Z",
  drop: "M12 2S5 10 5 15a7 7 0 0 0 14 0c0-5-7-13-7-13Z",
  moon: "M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z",
  needle: "M12 2 16 12 12 22 8 12Z",
  hexagon: "M12 2 21 7v10l-9 5-9-5V7Z",
  chevron: "M4 16 12 6l8 10h-3l-5-6-5 6Z",
  // new
  heart: "M12 21S3 14.5 3 8.5A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 9 2.5C21 14.5 12 21 12 21Z",
  bolt: "M13 2 4 14h6l-1 8 9-12h-6Z",
  pine: "M12 2 6 11h3l-4 6h5v5h4v-5h5l-4-6h3Z",
  anchor: "M12 2a3 3 0 0 0-1 5.8V10H8v2h3v7a6 6 0 0 1-6-6H3a9 9 0 0 0 18 0h-2a6 6 0 0 1-6 6v-7h3v-2h-3V7.8A3 3 0 0 0 12 2Z",
  paw: "M7 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm10 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM4 15a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm16 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM12 12c-3 0-6 3-6 6 0 2 2 3 4 2l2-.5 2 .5c2 1 4 0 4-2 0-3-3-6-6-6Z",
};

// 7. How they move
export const MOTIONS = ["orbit", "drift", "twinkle", "rise", "swing"];

// 8. Mouse effect
export const MOUSE = [
  "sparkle", "comet", "fireflies", "burst", "ripple", "ring", "lantern", "quiet",
  // new
  "bubbles", "leaves", "ink", "dots",
];

// 9. Banner scenery
export const SCENES = ["peaks", "dunes", "waves", "hills", "pines", "skyline", "camp", "alps", "islands", "city2"];

// 10. Sun / moon / planet in the banner sky
export const ORBS = ["sun", "moon", "planet", "none", "eclipse"];

// 11. Corner roundness
export const RADII = [
  { n: "sharp", sm: 2, md: 4, lg: 8 }, { n: "soft", sm: 10, md: 14, lg: 22 },
  { n: "round", sm: 16, md: 22, lg: 32 }, { n: "pillowy", sm: 20, md: 30, lg: 44 },
];

// 12. Card outline
export const BORDERS = [{ s: "solid", w: 1 }, { s: "dashed", w: 1 }, { s: "double", w: 3 }, { s: "solid", w: 2 }, { s: "dotted", w: 2 }];

// 13. Card shadow
export const SHADOWS = ["soft", "flat", "hard", "glow", "lifted"];

// 14. Button style
export const BUTTONS = ["gradient", "solid", "outline", "highlight", "hard", "glass"];

// 15. Button colour
export const BTN_COLORS = ["accent", "highlight", "ink", "complement"];

// 16. Heading font (system fonts only, so nothing is downloaded)
export const FONTS = [
  { n: "Clean", f: "inherit", ls: "-0.025em" },
  { n: "Serif", f: "Georgia, 'Times New Roman', serif", ls: "-0.01em" },
  { n: "Rounded", f: "ui-rounded, 'Segoe UI Rounded', 'Trebuchet MS', system-ui, sans-serif", ls: "-0.015em" },
  { n: "Classic", f: "'Palatino Linotype', Palatino, 'Book Antiqua', serif", ls: "0" },
  { n: "Technical", f: "ui-monospace, 'SF Mono', Menlo, Consolas, monospace", ls: "-0.04em" },
  { n: "Humanist", f: "'Trebuchet MS', 'Segoe UI', sans-serif", ls: "-0.01em" },
  // new
  { n: "Display", f: "Impact, 'Arial Narrow Bold', 'Helvetica Neue', sans-serif", ls: "0.01em" },
  { n: "Typewriter", f: "'Courier New', Courier, monospace", ls: "-0.02em" },
];

// 17. How sections come in
export const REVEALS = ["rise", "fan", "zoom", "slide", "blur", "flip", "swing"];

// 18. Marker shape (timeline dots, heading bullets)
export const MARKERS = ["dot", "diamond", "square", "ring", "bar"];

// 19. How strongly cards tilt
export const TILTS = [0.5, 1, 1.6, 2.2];

// ---- new lists ----

// 20. Particles drifting over the whole page
export const AMBIENTS = ["fireflies", "embers", "snow", "leaves", "bubbles", "petals", "stardust", "rain", "none", "none"];

// 21. Texture laid over the page (very faint)
export const TEXTURES = ["none", "grain", "paper", "scanlines", "halftone", "linen"];

// 22. Card ornament
export const FRAMES = ["plain", "corners", "tape", "stitch", "inset", "ticks"];

// 23. Line under section headings
export const DIVIDERS = ["line", "wave", "zigzag", "dots", "peaks", "dash"];

// 24. Page viewing style: how the whole page behaves while you look at it
export const VIEWS = ["flow", "spotlight", "stack", "zoomscroll", "perspective", "stagger", "cinema"];

// 25. Opening animation (once per visit)
export const INTROS = ["curtain", "iris", "rise", "fade", "split", "none", "none"];

// 26. Heading letter case
export const CASES = ["normal", "normal", "upper", "smallcaps"];

export const LISTS = {
  ACCENTS, HIGHLIGHTS, HUE_SHIFTS, BACKGROUNDS, SHAPES, GLYPHS: Object.keys(GLYPHS), MOTIONS, MOUSE, SCENES,
  ORBS, RADII, BORDERS, SHADOWS, BUTTONS, BTN_COLORS, FONTS, REVEALS, MARKERS, TILTS,
  AMBIENTS, TEXTURES, FRAMES, DIVIDERS, VIEWS, INTROS, CASES,
};

/* ======================================================================== */
/*  SCENERY GENERATORS (banner ridges). Paths are drawn in a 1200 x 120 box. */
/* ======================================================================== */

const W = 1200, H = 120;
const wave = (base, amp, freq, phase, amp2 = 0, freq2 = 0) => {
  let d = `M0 ${H}`;
  for (let x = 0; x <= W; x += 20) {
    const y = base + amp * Math.sin((x / W) * freq * 6.2832 + phase) + amp2 * Math.sin((x / W) * freq2 * 6.2832);
    d += ` L${x} ${y.toFixed(1)}`;
  }
  return `${d} L${W} ${H}Z`;
};
const zig = (minY, maxY, step) => {
  let d = `M0 ${H} L0 ${rnd(minY + 20, maxY).toFixed(0)}`, x = 0, up = true;
  while (x < W) {
    x += rnd(step * 0.6, step * 1.4);
    d += ` L${Math.min(x, W).toFixed(0)} ${(up ? rnd(minY, minY + 25) : rnd(maxY - 30, maxY)).toFixed(0)}`;
    up = !up;
  }
  return `${d} L${W} ${H}Z`;
};
const pines = (top, step) => {
  let d = `M0 ${H} L0 ${H - 10}`;
  for (let x = 0; x < W; x += step) d += ` L${x + step / 2} ${rnd(top, top + 26).toFixed(0)} L${x + step} ${H - 10}`;
  return `${d} L${W} ${H}Z`;
};
const skyline = (lo, hi) => {
  let d = `M0 ${H}`, x = 0;
  while (x < W) { const w = rnd(26, 60), h = rnd(lo, hi); d += ` L${x.toFixed(0)} ${(H - h).toFixed(0)} L${(x + w).toFixed(0)} ${(H - h).toFixed(0)}`; x += w; }
  return `${d} L${W} ${H}Z`;
};
const camp = () => {
  let d = `M0 ${H} L0 100`, x = 30;
  while (x < W) { d += ` L${x.toFixed(0)} 100 L${(x + 26).toFixed(0)} ${rnd(62, 74).toFixed(0)} L${(x + 52).toFixed(0)} 100`; x += 52 + rnd(50, 130); }
  return `${d} L${W} 100 L${W} ${H}Z`;
};
const islands = (base) => {
  let d = `M0 ${H}`, x = 0;
  while (x < W) {
    const w = rnd(120, 260), h = rnd(26, 58);
    d += ` L${x.toFixed(0)} ${base}`;
    for (let i = 0; i <= 8; i++) d += ` L${(x + (w * i) / 8).toFixed(0)} ${(base - Math.sin((i / 8) * Math.PI) * h).toFixed(0)}`;
    x += w + rnd(30, 120);
  }
  return `${d} L${W} ${base} L${W} ${H}Z`;
};
const towers = () => {
  let d = `M0 ${H}`, x = 0;
  while (x < W) {
    const w = rnd(18, 34), h = rnd(30, 96), tip = rnd(0, 1) > 0.6;
    d += ` L${x.toFixed(0)} ${(H - h).toFixed(0)}`;
    if (tip) d += ` L${(x + w / 2).toFixed(0)} ${(H - h - 14).toFixed(0)}`;
    d += ` L${(x + w).toFixed(0)} ${(H - h).toFixed(0)}`;
    x += w + rnd(2, 14);
  }
  return `${d} L${W} ${H}Z`;
};

export const SCENE_PATHS = {
  peaks: () => [zig(30, 90, 110), zig(60, 100, 90)],
  dunes: () => [wave(70, 18, 1.2, rnd(0, 6)), wave(92, 10, 2, rnd(0, 6))],
  waves: () => [wave(80, 10, 4, rnd(0, 6)), wave(98, 7, 6, rnd(0, 6))],
  hills: () => [wave(66, 16, 1.6, rnd(0, 6), 8, 3.7), wave(92, 12, 1.1, rnd(0, 6), 6, 4)],
  pines: () => [pines(34, 34), pines(56, 26)],
  skyline: () => [skyline(30, 70), skyline(14, 44)],
  camp: () => [wave(80, 14, 1.5, rnd(0, 6)), camp()],
  alps: () => [zig(14, 80, 150), zig(46, 96, 120)],
  islands: () => [islands(96), wave(104, 5, 5, rnd(0, 6))],
  city2: () => [towers(), skyline(10, 36)],
};

/* ======================================================================== */
/*  COLOUR HELPERS                                                          */
/* ======================================================================== */

export function toRgb(c) {
  if (c.startsWith("#")) { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  const [h, s, l] = c.match(/[\d.]+/g).map(Number);
  const k = (n) => (n + h / 30) % 12, a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const f = (n) => Math.round(255 * (l / 100 - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))));
  return [f(0), f(8), f(4)];
}
export function lum([r, g, b]) {
  const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
/* white or dark text, whichever reads better on a colour */
export function textOn(bg) {
  const L = lum(toRgb(bg));
  const white = 1.05 / (L + 0.05), dark = (L + 0.05) / (lum([23, 40, 29]) + 0.05);
  return white >= dark ? "#fff" : "#17281d";
}

const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* ignore */ } },
};

/* ======================================================================== */
/*  THE ENGINE                                                              */
/* ======================================================================== */

export function createThemeEngine(cfg) {
  const root = typeof cfg.root === "string" ? $(cfg.root) : cfg.root;
  if (!root) return null;

  const STORE = cfg.storeKey || "dgpirs-looks";
  const LAST = `${STORE}-last-accent`;
  const lists = { ...LISTS, ...(cfg.lists || {}) };
  const say = (text) => cfg.toast?.(text);

  let current = null, abort = null, ui = null;

  /* ---- roll: one value from every list ---- */
  function roll() {
    const lastIdx = Number(store.get(LAST));
    let ai;
    do { ai = Math.floor(Math.random() * lists.ACCENTS.length); } while (ai === lastIdx && lists.ACCENTS.length > 1);
    store.set(LAST, String(ai));

    return {
      accent: lists.ACCENTS[ai], highlight: pick(lists.HIGHLIGHTS), shift: pick(lists.HUE_SHIFTS),
      bg: pick(lists.BACKGROUNDS), shape: pick(lists.SHAPES), glyph: pick(lists.GLYPHS), glyph2: pick(lists.GLYPHS),
      motion: pick(lists.MOTIONS), mouse: pick(lists.MOUSE), scene: pick(lists.SCENES), orb: pick(lists.ORBS),
      radius: pick(lists.RADII), border: pick(lists.BORDERS), shadow: pick(lists.SHADOWS), button: pick(lists.BUTTONS),
      btnColor: pick(lists.BTN_COLORS), font: pick(lists.FONTS), reveal: pick(lists.REVEALS), marker: pick(lists.MARKERS),
      tilt: pick(lists.TILTS), ambient: pick(lists.AMBIENTS), texture: pick(lists.TEXTURES), frame: pick(lists.FRAMES),
      divider: pick(lists.DIVIDERS), view: pick(lists.VIEWS), intro: pick(lists.INTROS), letterCase: pick(lists.CASES),
    };
  }

  /* ---- apply ---- */
  function apply(look, { intro = false } = {}) {
    clear(true);
    current = look;
    abort = new AbortController();
    const { signal } = abort;

    const a = look.accent, h = a.h, s = a.s, hi = look.highlight;
    const h2 = (h + look.shift + 360) % 360;
    const vars = HTML.style;

    vars.setProperty("--lk-h", h);
    vars.setProperty("--lk-s", `${s}%`);
    vars.setProperty("--lk-h2", h2);
    vars.setProperty("--lk-ang", `${Math.round(rnd(110, 160))}deg`);
    vars.setProperty("--lk-hi-l", hi.l);
    vars.setProperty("--lk-hi-d", hi.d);
    vars.setProperty("--lk-rsm", `${look.radius.sm}px`);
    vars.setProperty("--lk-rmd", `${look.radius.md}px`);
    vars.setProperty("--lk-rlg", `${look.radius.lg}px`);
    vars.setProperty("--lk-bs", look.border.s);
    vars.setProperty("--lk-bw", `${look.border.w}px`);
    vars.setProperty("--lk-font", look.font.f);
    vars.setProperty("--lk-ls", look.font.ls);
    vars.setProperty("--lk-tilt-k", look.tilt);
    vars.setProperty("--lk-rad", look.shape.r);
    vars.setProperty("--lk-clip", look.shape.c);

    const pairs = {
      accent: [`hsl(${h} ${s}% 30%)`, `hsl(${h} ${s}% 68%)`],
      highlight: [hi.l, hi.d],
      ink: ["#12271d", "#eaf3ec"],
      complement: [`hsl(${(h + 180) % 360} 55% 34%)`, `hsl(${(h + 180) % 360} 60% 68%)`],
    }[look.btnColor];
    vars.setProperty("--lk-btn-l", pairs[0]);
    vars.setProperty("--lk-btn-d", pairs[1]);
    vars.setProperty("--lk-btn-tl", textOn(pairs[0]));
    vars.setProperty("--lk-btn-td", textOn(pairs[1]));
    // second colour for gradient buttons: pushes AWAY from the text colour so it stays readable
    const endFor = (bg) => (textOn(bg) === "#fff" ? `hsl(${h2} 55% 16%)` : `hsl(${h2} 70% 82%)`);
    vars.setProperty("--lk-end-l", endFor(pairs[0]));
    vars.setProperty("--lk-end-d", endFor(pairs[1]));
    vars.setProperty("--lk-hi-tl", textOn(hi.l));
    vars.setProperty("--lk-hi-td", textOn(hi.d));

    // scrollbars follow the colours too
    vars.setProperty("--lk-scroll-l", `hsl(${h} ${s}% 40%)`);
    vars.setProperty("--lk-scroll-d", `hsl(${h} ${s}% 60%)`);

    const d = root.dataset;
    d.lkBg = look.bg; d.lkShape = look.shape.n; d.lkBtn = look.button; d.lkShadow = look.shadow;
    d.lkReveal = look.reveal; d.lkMarker = look.marker; d.lkOrb = look.orb; d.lkMotion = look.motion;
    d.lkScene = look.scene; d.lkFrame = look.frame; d.lkDivider = look.divider; d.lkView = look.view;
    d.lkTexture = look.texture; d.lkCase = look.letterCase; d.lkAmbient = look.ambient; d.lkMouse = look.mouse;
    root.classList.add("look-on");
    HTML.classList.add("lk-active");
    (cfg.scopes || []).forEach((sel) => $$(sel).forEach((el) => el.classList.add("look-scope")));

    // the shared header follows the page colours (light and dark mode)
    setHeaderTint({ h, s, h2, hiL: hi.l, hiD: hi.d });

    buildBackground();
    buildTexture(look.texture);
    if (!calm) {
      mountAmbient(look.ambient, signal);
      mountMouse(look.mouse, signal);
    }
    mountView(look.view, signal);

    cfg.onApply?.(look, { root, signal, intro });
    if (intro && !calm && look.intro !== "none") playIntro(look);

    const name = `${a.n} · ${hi.n} · ${look.scene} · ${look.view}`;
    ui?.set(true, name);
    return name;
  }

  function clear(keepUi = false) {
    abort?.abort();
    abort = null;
    current = null;

    root.classList.remove("look-on");
    HTML.classList.remove("lk-active");
    clearHeaderTint();
    [...root.attributes].filter((x) => x.name.startsWith("data-lk-")).forEach((x) => root.removeAttribute(x.name));
    [...HTML.style].filter((p) => p.startsWith("--lk-")).forEach((p) => HTML.style.removeProperty(p));
    $$(".look-scope").forEach((el) => el.classList.remove("look-scope"));
    $$(".look-bg, .look-canvas, .look-ambient, .look-ring, .look-lantern, .look-tex, .look-intro").forEach((el) => el.remove());

    cfg.onClear?.({ root });
    if (!keepUi) ui?.set(false, "");
  }

  /* ---- background layer + blobs ---- */
  function buildBackground() {
    const bg = document.createElement("div");
    bg.className = "look-bg";
    bg.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 3; i++) {
      const b = document.createElement("i");
      b.className = "look-blob";
      b.style.setProperty("--bx", `${rnd(5, 85).toFixed(0)}%`);
      b.style.setProperty("--by", `${rnd(8, 80).toFixed(0)}%`);
      b.style.setProperty("--bs", `${rnd(220, 420).toFixed(0)}px`);
      b.style.setProperty("--bd", `${rnd(0.4, 1.4).toFixed(2)}`);
      bg.append(b);
    }
    root.prepend(bg);
  }

  function buildTexture(kind) {
    if (kind === "none") return;
    const tex = document.createElement("div");
    tex.className = "look-tex";
    tex.dataset.kind = kind;
    tex.setAttribute("aria-hidden", "true");
    document.body.append(tex);
  }

  /* ---- opening animation ---- */
  function playIntro(look) {
    const el = document.createElement("div");
    el.className = "look-intro";
    el.dataset.kind = look.intro;
    el.setAttribute("aria-hidden", "true");
    const x = rnd(25, 75).toFixed(0), y = rnd(30, 60).toFixed(0);
    el.style.setProperty("--ix", `${x}%`);
    el.style.setProperty("--iy", `${y}%`);
    const title = cfg.intro?.title || "";
    const sub = cfg.intro?.sub?.() || "";
    el.innerHTML = `
      <span class="li-a"></span><span class="li-b"></span>
      <div class="li-mark">
        <svg viewBox="0 0 24 24"><path d="${GLYPHS[look.glyph]}"/></svg>
        ${title ? `<b></b>` : ""}${sub ? `<em></em>` : ""}
      </div>`;
    if (title) $("b", el).textContent = title;
    if (sub) $("em", el).textContent = sub;
    document.body.append(el);
    setTimeout(() => el.classList.add("go"), 650);
    setTimeout(() => el.remove(), 1900);
  }

  /* ---- page viewing style: pointer driven kinds ---- */
  function mountView(kind, signal) {
    if (calm || !finePointer || kind !== "perspective") return;
    let raf = 0, ex = 0, ey = 0;
    const loop = () => { raf = 0; root.style.setProperty("--lk-vx", ex.toFixed(3)); root.style.setProperty("--lk-vy", ey.toFixed(3)); };
    addEventListener("pointermove", (e) => {
      ex = (e.clientX / innerWidth - 0.5) * 2;
      ey = (e.clientY / innerHeight - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(loop);
    }, { signal, passive: true });
    signal.addEventListener("abort", () => { cancelAnimationFrame(raf); root.style.removeProperty("--lk-vx"); root.style.removeProperty("--lk-vy"); });
  }

  /* ---- ink colours for canvas effects ---- */
  let ink = { gold: "#e0bd6c", accent: "#34c48b" };
  function readInk() {
    const cs = getComputedStyle(root);
    ink = { gold: cs.getPropertyValue("--gold").trim() || ink.gold, accent: cs.getPropertyValue("--accent").trim() || ink.accent };
  }

  /* ---- ambient particles over the page ---- */
  function mountAmbient(kind, signal) {
    if (kind === "none") return;
    readInk();
    const cv = document.createElement("canvas");
    cv.className = "look-canvas look-ambient";
    cv.setAttribute("aria-hidden", "true");
    root.append(cv);
    const ctx = cv.getContext("2d");
    const dark = () => HTML.dataset.theme === "dark";
    let w = 0, h = 0, raf = 0;
    const size = () => { w = cv.width = innerWidth; h = cv.height = innerHeight; };
    size();
    addEventListener("resize", size, { signal, passive: true });
    const themeWatch = new MutationObserver(readInk);
    themeWatch.observe(HTML, { attributes: true, attributeFilter: ["data-theme"] });
    signal.addEventListener("abort", () => { themeWatch.disconnect(); cancelAnimationFrame(raf); });

    const count = Math.round(Math.min(70, Math.max(24, (innerWidth * innerHeight) / 26000)));
    const fall = ["snow", "leaves", "petals", "rain"].includes(kind);
    const make = (initial) => ({
      x: rnd(0, w), y: initial ? rnd(0, h) : (fall ? -20 : h + 20),
      r: kind === "rain" ? rnd(8, 16) : rnd(1.5, kind === "leaves" || kind === "petals" ? 7 : kind === "bubbles" ? 9 : 3.4),
      v: kind === "rain" ? rnd(9, 15) : rnd(0.3, 1.1), ph: rnd(0, 6.28), rot: rnd(0, 6.28), c: Math.random() < 0.5 ? 0 : 1,
    });
    const ps = Array.from({ length: count }, () => make(true));

    const leaf = (x, y, r, rot) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      ctx.beginPath(); ctx.moveTo(0, -r); ctx.quadraticCurveTo(r, 0, 0, r); ctx.quadraticCurveTo(-r, 0, 0, -r); ctx.fill(); ctx.restore();
    };

    const frame = (t) => {
      ctx.clearRect(0, 0, w, h);
      const col = (p) => (p.c ? ink.gold : ink.accent);
      ps.forEach((p, i) => {
        if (kind === "fireflies" || kind === "stardust") {
          p.x += Math.cos(p.ph + t / 2200) * 0.35; p.y += Math.sin(p.ph + t / 1800) * 0.3;
          const a = 0.25 + 0.6 * Math.abs(Math.sin(t / 900 + p.ph));
          ctx.globalAlpha = a; ctx.fillStyle = col(p);
          if (kind === "fireflies") {
            const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
            g.addColorStop(0, col(p)); g.addColorStop(1, "transparent");
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 5, 0, 6.2832); ctx.fill();
          } else { ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.55, 0, 6.2832); ctx.fill(); }
        } else if (kind === "embers") {
          p.y -= p.v * 1.3; p.x += Math.sin(p.ph + t / 700) * 0.6;
          ctx.globalAlpha = Math.max(0, Math.min(1, p.y / h)) * 0.8; ctx.fillStyle = p.c ? ink.gold : ink.accent;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.7, 0, 6.2832); ctx.fill();
        } else if (kind === "bubbles") {
          p.y -= p.v; p.x += Math.sin(p.ph + t / 900) * 0.5;
          ctx.globalAlpha = 0.5; ctx.strokeStyle = col(p); ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.stroke();
          ctx.globalAlpha = 0.25; ctx.beginPath(); ctx.arc(p.x - p.r * 0.3, p.y - p.r * 0.3, p.r * 0.25, 0, 6.2832); ctx.fillStyle = col(p); ctx.fill();
        } else if (kind === "rain") {
          p.y += p.v; p.x -= p.v * 0.25;
          ctx.globalAlpha = 0.35; ctx.strokeStyle = ink.accent; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + p.r * 0.25, p.y - p.r); ctx.stroke();
        } else { // snow, leaves, petals
          p.y += p.v * 0.9; p.x += Math.sin(p.ph + t / 1100) * 0.7; p.rot += 0.012;
          ctx.globalAlpha = kind === "snow" ? 0.7 : 0.6; ctx.fillStyle = kind === "petals" ? ink.gold : col(p);
          if (kind === "snow") { ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.7, 0, 6.2832); ctx.fill(); }
          else leaf(p.x, p.y, p.r, p.rot);
        }
        const out = fall ? p.y > h + 24 || p.x < -24 : kind === "fireflies" || kind === "stardust" ? false : p.y < -24;
        if (out) ps[i] = make(false);
      });
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    document.addEventListener("visibilitychange", () => { if (document.hidden) cancelAnimationFrame(raf); else raf = requestAnimationFrame(frame); }, { signal });
    void dark;
  }

  /* ---- mouse effects ---- */
  function mountMouse(kind, signal) {
    if (kind === "quiet") return;
    readInk();
    const themeWatch = new MutationObserver(readInk);
    themeWatch.observe(HTML, { attributes: true, attributeFilter: ["data-theme"] });
    signal.addEventListener("abort", () => themeWatch.disconnect());
    const opts = { signal, passive: true };

    if (kind === "ripple") {
      addEventListener("pointerdown", (e) => {
        const r = document.createElement("span");
        r.className = "look-ring look-ripple";
        r.style.left = `${e.clientX}px`; r.style.top = `${e.clientY}px`;
        document.body.append(r);
        r.addEventListener("animationend", () => r.remove());
      }, opts);
      return;
    }

    if (kind === "lantern") {
      if (!finePointer) return;
      const el = document.createElement("div");
      el.className = "look-lantern";
      el.setAttribute("aria-hidden", "true");
      document.body.append(el);
      addEventListener("pointermove", (e) => {
        el.style.setProperty("--lx", `${e.clientX}px`); el.style.setProperty("--ly", `${e.clientY}px`); el.classList.add("on");
      }, opts);
      document.addEventListener("pointerleave", () => el.classList.remove("on"), opts);
      return;
    }

    if (kind === "ring") {
      if (!finePointer) return;
      const el = document.createElement("div");
      el.className = "look-ring look-cursor";
      el.setAttribute("aria-hidden", "true");
      document.body.append(el);
      let x = -100, y = -100, tx = -100, ty = -100, raf = 0;
      const loop = () => { x += (tx - x) * 0.18; y += (ty - y) * 0.18; el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`; raf = requestAnimationFrame(loop); };
      addEventListener("pointermove", (e) => {
        tx = e.clientX; ty = e.clientY;
        el.classList.toggle("big", !!e.target.closest?.("a, button, [role=button], input, summary, [data-copy]"));
        if (!raf) loop();
      }, opts);
      signal.addEventListener("abort", () => cancelAnimationFrame(raf));
      return;
    }

    /* canvas based: sparkle, comet, fireflies, burst, bubbles, leaves, ink, dots */
    const cv = document.createElement("canvas");
    cv.className = "look-canvas";
    cv.setAttribute("aria-hidden", "true");
    document.body.append(cv);
    const ctx = cv.getContext("2d");
    let dpr = 1, raf = 0, parts = [], trail = [], mx = -999, my = -999, inside = false;
    const flies = Array.from({ length: 6 }, (_, i) => ({ x: -99, y: -99, k: 0.04 + i * 0.012, ph: rnd(0, 6.28), r: rnd(2, 3.6) }));
    const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size();
    addEventListener("resize", size, opts);

    const star = (x, y, r, rot) => {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) { const rad = i % 2 ? r * 0.28 : r, a = rot + (i * Math.PI) / 4; ctx[i ? "lineTo" : "moveTo"](x + Math.cos(a) * rad, y + Math.sin(a) * rad); }
      ctx.closePath(); ctx.fill();
    };
    const leafShape = (x, y, r, rot) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      ctx.beginPath(); ctx.moveTo(0, -r); ctx.quadraticCurveTo(r, 0, 0, r); ctx.quadraticCurveTo(-r, 0, 0, -r); ctx.fill(); ctx.restore();
    };
    const colour = () => (Math.random() < 0.5 ? ink.gold : ink.accent);

    function frame(t) {
      ctx.clearRect(0, 0, innerWidth, innerHeight);

      if (kind === "sparkle" || kind === "burst") {
        parts = parts.filter((p) => p.life > 0);
        parts.forEach((p) => {
          p.life -= 0.022; p.x += p.vx; p.y += p.vy; p.vy += p.g; p.rot += 0.05;
          ctx.globalAlpha = Math.max(p.life, 0); ctx.fillStyle = p.c;
          star(p.x, p.y, p.r * (0.4 + p.life * 0.6), p.rot);
        });
      }

      if (kind === "bubbles" || kind === "leaves" || kind === "dots") {
        parts = parts.filter((p) => p.life > 0);
        parts.forEach((p) => {
          p.life -= kind === "dots" ? 0.03 : 0.012; p.x += p.vx + Math.sin(t / 300 + p.rot) * 0.3; p.y += p.vy; p.rot += 0.04;
          ctx.globalAlpha = Math.max(p.life, 0) * 0.85; ctx.fillStyle = p.c; ctx.strokeStyle = p.c;
          if (kind === "bubbles") { ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.stroke(); }
          else if (kind === "leaves") leafShape(p.x, p.y, p.r, p.rot);
          else { ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(p.r * p.life, 0), 0, 6.2832); ctx.fill(); }
        });
      }

      if (kind === "ink") {
        trail = trail.filter((p) => p.life > 0);
        trail.forEach((p) => {
          p.life -= 0.018;
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
          g.addColorStop(0, p.c); g.addColorStop(1, "transparent");
          ctx.globalAlpha = Math.max(p.life, 0) * 0.45; ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
        });
      }

      if (kind === "comet") {
        trail = trail.filter((p) => p.life > 0);
        trail.forEach((p) => (p.life -= 0.045));
        for (let i = 1; i < trail.length; i++) {
          const a = trail[i - 1], b = trail[i];
          ctx.globalAlpha = Math.max(b.life, 0) * 0.8; ctx.strokeStyle = ink.gold; ctx.lineWidth = 1 + b.life * 5; ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }

      if (kind === "fireflies" && inside) {
        flies.forEach((f, i) => {
          const wob = Math.sin(t / 420 + f.ph) * 18;
          f.x += (mx + Math.cos(f.ph + t / 700) * 34 + wob - f.x) * f.k;
          f.y += (my + Math.sin(f.ph + t / 560) * 30 - f.y) * f.k;
          const glow = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 5);
          const c = i % 2 ? ink.gold : ink.accent;
          glow.addColorStop(0, c); glow.addColorStop(1, "transparent");
          ctx.globalAlpha = 0.55 + 0.4 * Math.sin(t / 300 + f.ph); ctx.fillStyle = glow;
          ctx.beginPath(); ctx.arc(f.x, f.y, f.r * 5, 0, 6.2832); ctx.fill();
        });
      }

      const alive = parts.length || trail.length || (kind === "fireflies" && inside);
      raf = alive ? requestAnimationFrame(frame) : 0;
      if (!alive) ctx.clearRect(0, 0, innerWidth, innerHeight);
    }
    const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };

    addEventListener("pointermove", (e) => {
      mx = e.clientX; my = e.clientY; inside = true;
      if (kind === "sparkle") {
        parts.push({ x: mx + rnd(-4, 4), y: my + rnd(-4, 4), vx: rnd(-0.5, 0.5), vy: rnd(-0.2, 0.7), g: 0.012, r: rnd(5, 10), rot: rnd(0, 3), life: 1, c: colour() });
        if (parts.length > 70) parts.shift();
      }
      if (kind === "comet") { trail.push({ x: mx, y: my, life: 1 }); if (trail.length > 28) trail.shift(); }
      if (kind === "ink") { trail.push({ x: mx, y: my, r: rnd(26, 46), life: 1, c: colour() }); if (trail.length > 40) trail.shift(); }
      if (kind === "bubbles" && Math.random() < 0.35) parts.push({ x: mx + rnd(-6, 6), y: my, vx: rnd(-0.3, 0.3), vy: rnd(-1.4, -0.5), r: rnd(3, 9), rot: rnd(0, 6), life: 1, c: colour() });
      if (kind === "leaves" && Math.random() < 0.3) parts.push({ x: mx + rnd(-6, 6), y: my, vx: rnd(-0.4, 0.4), vy: rnd(0.6, 1.5), r: rnd(4, 8), rot: rnd(0, 6), life: 1, c: colour() });
      if (kind === "dots") { parts.push({ x: mx, y: my, vx: 0, vy: 0, r: rnd(3, 6), rot: 0, life: 1, c: colour() }); if (parts.length > 24) parts.shift(); }
      wake();
    }, opts);
    document.addEventListener("pointerleave", () => { inside = false; }, opts);

    if (kind === "burst") {
      addEventListener("pointerdown", (e) => {
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * 6.2832 + rnd(-0.2, 0.2), sp = rnd(1.5, 4.5);
          parts.push({ x: e.clientX, y: e.clientY, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1, g: 0.09, r: rnd(5, 10), rot: rnd(0, 3), life: 1, c: colour() });
        }
        wake();
      }, opts);
    }
    signal.addEventListener("abort", () => cancelAnimationFrame(raf));
  }

  /* ---- the on/off switch + shuffle button ---- */
  function buildControls(mount) {
    const wrap = document.createElement("div");
    wrap.className = "look-controls";
    wrap.id = "lookControls";
    wrap.innerHTML = `
      <button class="look-switch" id="lookToggle" type="button" role="switch" aria-checked="false">
        <span class="look-track" aria-hidden="true"></span>
        <span class="look-label">Effects</span>
      </button>
      <button class="look-shuffle" id="lookShuffle" type="button" aria-label="Shuffle the look" title="Shuffle the look" hidden>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 3h5v5"/><path d="M4 20 21 3"/><path d="M21 16v5h-5"/><path d="m15 15 6 6"/><path d="M4 4l5 5"/></svg>
      </button>`;
    mount.append(wrap);

    const toggle = $("#lookToggle", wrap), shuffle = $("#lookShuffle", wrap);
    return {
      toggle, shuffle,
      set(on, name) {
        toggle.setAttribute("aria-checked", String(on));
        wrap.classList.toggle("is-on", on);
        toggle.title = on ? `Extra effects on — ${name}` : "Extra effects off — showing the standard look";
        shuffle.hidden = !on;
      },
    };
  }

  /* ---- public API ---- */
  const turnOn = (announce, intro = false) => {
    const name = apply(roll(), { intro });
    if (announce) say(name);
  };

  if (cfg.mount) {
    ui = buildControls(cfg.mount);
    ui.toggle.addEventListener("click", () => {
      if (current) { clear(); store.set(STORE, "off"); say("Standard look"); }
      else { store.set(STORE, "on"); turnOn(true); }
    });
    ui.shuffle.addEventListener("click", () => turnOn(true));
  }

  if (store.get(STORE) === "off") clear();
  else turnOn(false, true);

  return {
    get look() { return current; },
    on: () => turnOn(true),
    off: () => { clear(); store.set(STORE, "off"); },
    shuffle: () => turnOn(true),
  };
}
