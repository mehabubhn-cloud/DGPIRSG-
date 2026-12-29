/* ==========================================================================
   DGPIRS Hub — profile "looks"
   Every visit rolls one value from each of the lists below, so the number of
   possible combinations is the product of all the list sizes (millions).
   Add a value to any list and it is picked up automatically.
   The switch in the section nav removes the whole layer and gives back the
   normal page.
   ========================================================================== */

import { setHeaderTint, clearHeaderTint } from "../component/header.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

const STORE = "dgpirs-profile-look"; // "off" when the visitor switched it off
const LAST = "dgpirs-profile-last-accent";

/* ------------------------------ THE LISTS ------------------------------ */

// 1. Main colour (hue / saturation). Light and dark shades are worked out from it.
const ACCENTS = [
  { n: "Forest", h: 152, s: 55 },
  { n: "Lagoon", h: 178, s: 60 },
  { n: "Ocean", h: 205, s: 65 },
  { n: "Indigo", h: 232, s: 55 },
  { n: "Violet", h: 265, s: 50 },
  { n: "Orchid", h: 300, s: 45 },
  { n: "Rose", h: 335, s: 60 },
  { n: "Ember", h: 12, s: 70 },
  { n: "Amber", h: 32, s: 75 },
  { n: "Olive", h: 75, s: 50 },
  { n: "Moss", h: 105, s: 45 },
  { n: "Slate", h: 210, s: 18 },
];
// 2. Highlight colour (replaces the gold): [light mode, dark mode]
const HIGHLIGHTS = [
  { n: "Gold", l: "#c9a24b", d: "#e0bd6c" },
  { n: "Copper", l: "#a85523", d: "#eb9a62" },
  { n: "Coral", l: "#c43a52", d: "#ff8a9b" },
  { n: "Mint", l: "#1a8a60", d: "#6fe0b0" },
  { n: "Sky", l: "#2271b8", d: "#8cc8ff" },
  { n: "Lilac", l: "#7355c7", d: "#c0a8ff" },
  { n: "Lime", l: "#7d9a14", d: "#c8e35a" },
  { n: "Sand", l: "#b49565", d: "#e8d3a8" },
];
// 3. Second hue used in gradients (shift away from the main hue)
const HUE_SHIFTS = [0, 15, -15, 30, -30, 45, -45];
// 4. Page background pattern
const BACKGROUNDS = [
  "plain",
  "dots",
  "grid",
  "contour",
  "stripes",
  "aurora",
  "stars",
  "waves",
  "crosses",
  "diamonds",
];
// 5. Profile photo shape
const SHAPES = [
  "circle",
  "squircle",
  "hexagon",
  "octagon",
  "shield",
  "blob",
  "leaf",
  "arch",
];
// 6. Little drawings that float around the photo
const GLYPHS = {
  sparkle: "M12 2 14 10 22 12 14 14 12 22 10 14 2 12 10 10Z",
  leaf: "M5 19C5 10 10 4 20 4c0 10-6 15-15 15Z",
  flame:
    "M12 2c1 5 7 7 7 13a7 7 0 0 1-14 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4 0-7 2-10Z",
  tent: "M12 3 2 21h20Z",
  diamond: "M12 2 22 12 12 22 2 12Z",
  drop: "M12 2S5 10 5 15a7 7 0 0 0 14 0c0-5-7-13-7-13Z",
  moon: "M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z",
  needle: "M12 2 16 12 12 22 8 12Z",
  hexagon: "M12 2 21 7v10l-9 5-9-5V7Z",
  chevron: "M4 16 12 6l8 10h-3l-5-6-5 6Z",
};
// 7. How they move
const MOTIONS = ["orbit", "drift", "twinkle", "rise"];
// 8. Mouse effect
const MOUSE = [
  "sparkle",
  "comet",
  "fireflies",
  "burst",
  "ripple",
  "ring",
  "lantern",
  "quiet",
];
// 9. Banner scenery
const SCENES = [
  "peaks",
  "dunes",
  "waves",
  "hills",
  "pines",
  "skyline",
  "camp",
  "alps",
];
// 10. Sun / moon / planet in the banner sky
const ORBS = ["sun", "moon", "planet", "none"];
// 11. Corner roundness
const RADII = [
  { n: "sharp", sm: 2, md: 4, lg: 8 },
  { n: "soft", sm: 10, md: 14, lg: 22 },
  { n: "round", sm: 16, md: 22, lg: 32 },
  { n: "pillowy", sm: 20, md: 30, lg: 44 },
];
// 12. Card outline
const BORDERS = [
  { s: "solid", w: 1 },
  { s: "dashed", w: 1 },
  { s: "double", w: 3 },
  { s: "solid", w: 2 },
];
// 13. Card shadow
const SHADOWS = ["soft", "flat", "hard", "glow"];
// 14. Button style
const BUTTONS = ["gradient", "solid", "outline", "highlight", "hard", "glass"];
// 15. Button colour
const BTN_COLORS = ["accent", "highlight", "ink", "complement"];
// 16. Heading font (system fonts only, so nothing is downloaded)
const FONTS = [
  { n: "Clean", f: "inherit", ls: "-0.025em" },
  { n: "Serif", f: "Georgia, 'Times New Roman', serif", ls: "-0.01em" },
  {
    n: "Rounded",
    f: "ui-rounded, 'Segoe UI Rounded', 'Trebuchet MS', system-ui, sans-serif",
    ls: "-0.015em",
  },
  {
    n: "Classic",
    f: "'Palatino Linotype', Palatino, 'Book Antiqua', serif",
    ls: "0",
  },
  {
    n: "Technical",
    f: "ui-monospace, 'SF Mono', Menlo, Consolas, monospace",
    ls: "-0.04em",
  },
  { n: "Humanist", f: "'Trebuchet MS', 'Segoe UI', sans-serif", ls: "-0.01em" },
];
// 17. How sections come in
const REVEALS = ["rise", "fan", "zoom", "slide", "blur"];
// 18. Timeline marker
const MARKERS = ["dot", "diamond", "square", "ring"];
// 19. How strongly cards tilt
const TILTS = [0.5, 1, 1.6];

/* ---------------------------- banner scenery ---------------------------- */
const W = 1200,
  H = 120;
const wave = (base, amp, freq, phase, amp2 = 0, freq2 = 0) => {
  let d = `M0 ${H}`;
  for (let x = 0; x <= W; x += 20) {
    const y =
      base +
      amp * Math.sin((x / W) * freq * 6.2832 + phase) +
      amp2 * Math.sin((x / W) * freq2 * 6.2832);
    d += ` L${x} ${y.toFixed(1)}`;
  }
  return `${d} L${W} ${H}Z`;
};
const zig = (minY, maxY, step) => {
  let d = `M0 ${H} L0 ${rnd(minY + 20, maxY).toFixed(0)}`,
    x = 0,
    up = true;
  while (x < W) {
    x += rnd(step * 0.6, step * 1.4);
    d += ` L${Math.min(x, W).toFixed(0)} ${(up ? rnd(minY, minY + 25) : rnd(maxY - 30, maxY)).toFixed(0)}`;
    up = !up;
  }
  return `${d} L${W} ${H}Z`;
};
const pines = (top, step) => {
  let d = `M0 ${H} L0 ${H - 10}`;
  for (let x = 0; x < W; x += step)
    d += ` L${x + step / 2} ${rnd(top, top + 26).toFixed(0)} L${x + step} ${H - 10}`;
  return `${d} L${W} ${H}Z`;
};
const skyline = (lo, hi) => {
  let d = `M0 ${H}`,
    x = 0;
  while (x < W) {
    const w = rnd(26, 60),
      h = rnd(lo, hi);
    d += ` L${x.toFixed(0)} ${(H - h).toFixed(0)} L${(x + w).toFixed(0)} ${(H - h).toFixed(0)}`;
    x += w;
  }
  return `${d} L${W} ${H}Z`;
};
const camp = () => {
  let d = `M0 ${H} L0 100`,
    x = 30;
  while (x < W) {
    d += ` L${x.toFixed(0)} 100 L${(x + 26).toFixed(0)} ${rnd(62, 74).toFixed(0)} L${(x + 52).toFixed(0)} 100`;
    x += 52 + rnd(50, 130);
  }
  return `${d} L${W} 100 L${W} ${H}Z`;
};
const SCENE_PATHS = {
  peaks: () => [zig(30, 90, 110), zig(60, 100, 90)],
  dunes: () => [wave(70, 18, 1.2, rnd(0, 6)), wave(92, 10, 2, rnd(0, 6))],
  waves: () => [wave(80, 10, 4, rnd(0, 6)), wave(98, 7, 6, rnd(0, 6))],
  hills: () => [
    wave(66, 16, 1.6, rnd(0, 6), 8, 3.7),
    wave(92, 12, 1.1, rnd(0, 6), 6, 4),
  ],
  pines: () => [pines(34, 34), pines(56, 26)],
  skyline: () => [skyline(30, 70), skyline(14, 44)],
  camp: () => [wave(80, 14, 1.5, rnd(0, 6)), camp()],
  alps: () => [zig(14, 80, 150), zig(46, 96, 120)],
};

/* pick white or dark text, whichever reads better on a colour */
function toRgb(c) {
  if (c.startsWith("#")) {
    const n = parseInt(c.slice(1), 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
  }
  const [h, s, l] = c.match(/[\d.]+/g).map(Number);
  const k = (n) => (n + h / 30) % 12,
    a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const f = (n) =>
    Math.round(
      255 *
        (l / 100 - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))),
    );
  return [f(0), f(8), f(4)];
}
function lum([r, g, b]) {
  const f = (v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
function textOn(bg) {
  const L = lum(toRgb(bg));
  const white = 1.05 / (L + 0.05),
    dark = (L + 0.05) / (lum([23, 40, 29]) + 0.05);
  return white >= dark ? "#fff" : "#17281d";
}

/* ------------------------------- the state ------------------------------- */
let page,
  nav,
  toggle,
  shuffle,
  ctrl,
  current = null,
  originals = null;
let abort = null;

const store = {
  get: (k) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* ignore */
    }
  },
};

function roll() {
  // never repeat the main colour of the last visit
  const lastIdx = Number(store.get(LAST));
  let ai;
  do {
    ai = Math.floor(Math.random() * ACCENTS.length);
  } while (ai === lastIdx && ACCENTS.length > 1);
  store.set(LAST, String(ai));

  return {
    accent: ACCENTS[ai],
    highlight: pick(HIGHLIGHTS),
    shift: pick(HUE_SHIFTS),
    bg: pick(BACKGROUNDS),
    shape: pick(SHAPES),
    glyph: pick(Object.keys(GLYPHS)),
    glyph2: pick(Object.keys(GLYPHS)),
    motion: pick(MOTIONS),
    mouse: pick(MOUSE),
    scene: pick(SCENES),
    orb: pick(ORBS),
    radius: pick(RADII),
    border: pick(BORDERS),
    shadow: pick(SHADOWS),
    button: pick(BUTTONS),
    btnColor: pick(BTN_COLORS),
    font: pick(FONTS),
    reveal: pick(REVEALS),
    marker: pick(MARKERS),
    tilt: pick(TILTS),
  };
}

/* ------------------------------- applying ------------------------------- */
function apply(look) {
  clear();
  current = look;
  abort = new AbortController();
  const { signal } = abort;
  const a = look.accent,
    h = a.h,
    s = a.s,
    hi = look.highlight;
  const st = page.style;

  st.setProperty("--lk-h", h);
  st.setProperty("--lk-s", `${s}%`);
  st.setProperty("--lk-h2", (h + look.shift + 360) % 360);
  st.setProperty("--lk-ang", `${Math.round(rnd(110, 160))}deg`);
  st.setProperty("--lk-hi-l", hi.l);
  st.setProperty("--lk-hi-d", hi.d);
  st.setProperty("--lk-rsm", `${look.radius.sm}px`);
  st.setProperty("--lk-rmd", `${look.radius.md}px`);
  st.setProperty("--lk-rlg", `${look.radius.lg}px`);
  st.setProperty("--lk-bs", look.border.s);
  st.setProperty("--lk-bw", `${look.border.w}px`);
  st.setProperty("--lk-font", look.font.f);
  st.setProperty("--lk-ls", look.font.ls);
  st.setProperty("--lk-tilt-k", look.tilt);

  const pairs = {
    accent: [`hsl(${h} ${s}% 30%)`, `hsl(${h} ${s}% 68%)`],
    highlight: [hi.l, hi.d],
    ink: ["#12271d", "#eaf3ec"],
    complement: [
      `hsl(${(h + 180) % 360} 55% 34%)`,
      `hsl(${(h + 180) % 360} 60% 68%)`,
    ],
  }[look.btnColor];
  st.setProperty("--lk-btn-l", pairs[0]);
  st.setProperty("--lk-btn-d", pairs[1]);
  st.setProperty("--lk-btn-tl", textOn(pairs[0]));
  st.setProperty("--lk-btn-td", textOn(pairs[1]));
  st.setProperty("--lk-hi-tl", textOn(hi.l));
  st.setProperty("--lk-hi-td", textOn(hi.d));

  const d = page.dataset;
  d.bg = look.bg;
  d.shape = look.shape;
  d.btn = look.button;
  d.shadow = look.shadow;
  d.reveal = look.reveal;
  d.marker = look.marker;
  d.orb = look.orb;
  d.motion = look.motion;
  d.scene = look.scene;
  page.classList.add("look-on");

  // the shared header follows the page colours (light and dark mode)
  setHeaderTint({
    h,
    s,
    h2: (h + look.shift + 360) % 360,
    hiL: hi.l,
    hiD: hi.d,
  });

  buildBackground();
  buildScene(look);
  buildFloaters(look);
  if (!calm) mountMouse(look.mouse, signal);

  toggle.setAttribute("aria-checked", "true");
  ctrl.classList.add("is-on");
  const name = `${a.n} · ${hi.n} · ${look.scene} · ${look.mouse === "quiet" ? "no cursor effect" : look.mouse}`;
  toggle.title = `Extra effects on — ${name}`;
  shuffle.hidden = false;
  return name;
}

function clear() {
  abort?.abort();
  abort = null;
  current = null;
  page.classList.remove("look-on");
  clearHeaderTint();
  [
    "bg",
    "shape",
    "btn",
    "shadow",
    "reveal",
    "marker",
    "orb",
    "motion",
    "scene",
  ].forEach((k) => delete page.dataset[k]);
  [...page.style]
    .filter((p) => p.startsWith("--lk-"))
    .forEach((p) => page.style.removeProperty(p));
  $$(
    ".look-bg, .look-float, .bs-orb, .look-canvas, .look-ring, .look-lantern",
  ).forEach((el) => el.remove());
  document.body.classList.remove("look-ring-on");

  if (originals) {
    $$(".bs-ridge path").forEach(
      (p, i) => originals[i] && p.setAttribute("d", originals[i]),
    );
  }
  toggle?.setAttribute("aria-checked", "false");
  ctrl?.classList.remove("is-on");
  if (toggle) toggle.title = "Extra effects off — showing the standard look";
  if (shuffle) shuffle.hidden = true;
}

function buildBackground() {
  const bg = document.createElement("div");
  bg.className = "look-bg";
  bg.setAttribute("aria-hidden", "true");
  page.prepend(bg);
}

function buildScene(look) {
  const paths = $$(".bs-ridge path");
  if (paths.length && !originals)
    originals = paths.map((p) => p.getAttribute("d"));
  const [back, front] = SCENE_PATHS[look.scene]();
  paths[0]?.setAttribute("d", back);
  paths[1]?.setAttribute("d", front);

  const scene = $(".banner-scene");
  if (scene && look.orb !== "none") {
    const orb = document.createElement("span");
    orb.className = "bs-orb";
    orb.style.left = `${rnd(58, 88).toFixed(0)}%`;
    orb.style.top = `${rnd(12, 34).toFixed(0)}%`;
    scene.append(orb);
  }
}

function buildFloaters(look) {
  const card = $("#profileCard");
  if (!card) return;
  const wrap = document.createElement("div");
  wrap.className = "look-float";
  wrap.setAttribute("aria-hidden", "true");
  const n = look.motion === "rise" ? 9 : look.motion === "orbit" ? 7 : 10;

  for (let i = 0; i < n; i++) {
    const g = document.createElement("span");
    g.className = "lf";
    g.style.setProperty("--a", `${((i / n) * 360 + rnd(-8, 8)).toFixed(0)}deg`);
    g.style.setProperty("--x", rnd(0, 1).toFixed(2));
    g.style.setProperty("--dl", `${(-rnd(0, 6)).toFixed(2)}s`);
    g.style.setProperty("--du", `${rnd(3.5, 7).toFixed(2)}s`);
    g.style.setProperty("--sz", `${rnd(0.75, 1.35).toFixed(2)}`);
    g.dataset.alt = i % 2;
    const key = i % 2 ? look.glyph2 : look.glyph;
    g.innerHTML = `<svg viewBox="0 0 24 24"><path d="${GLYPHS[key]}"/></svg>`;
    wrap.append(g);
  }
  card.append(wrap);
}

/* ----------------------------- mouse effects ----------------------------- */
let ink = { gold: "#e0bd6c", accent: "#34c48b" };
function readInk() {
  const cs = getComputedStyle(page);
  ink = {
    gold: cs.getPropertyValue("--gold").trim() || ink.gold,
    accent: cs.getPropertyValue("--accent").trim() || ink.accent,
  };
}

function mountMouse(kind, signal) {
  if (kind === "quiet") return;
  readInk();
  const themeWatch = new MutationObserver(readInk);
  themeWatch.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  signal.addEventListener("abort", () => themeWatch.disconnect());

  const opts = { signal, passive: true };

  if (kind === "ripple") {
    addEventListener(
      "pointerdown",
      (e) => {
        const r = document.createElement("span");
        r.className = "look-ring look-ripple";
        r.style.left = `${e.clientX}px`;
        r.style.top = `${e.clientY}px`;
        document.body.append(r);
        r.addEventListener("animationend", () => r.remove());
      },
      opts,
    );
    return;
  }

  if (kind === "lantern") {
    if (!finePointer) return;
    const el = document.createElement("div");
    el.className = "look-lantern";
    el.setAttribute("aria-hidden", "true");
    document.body.append(el);
    addEventListener(
      "pointermove",
      (e) => {
        el.style.setProperty("--lx", `${e.clientX}px`);
        el.style.setProperty("--ly", `${e.clientY}px`);
        el.classList.add("on");
      },
      opts,
    );
    document.addEventListener(
      "pointerleave",
      () => el.classList.remove("on"),
      opts,
    );
    return;
  }

  if (kind === "ring") {
    if (!finePointer) return;
    const el = document.createElement("div");
    el.className = "look-ring look-cursor";
    el.setAttribute("aria-hidden", "true");
    document.body.append(el);
    let x = -100,
      y = -100,
      tx = -100,
      ty = -100,
      raf = 0;
    const loop = () => {
      x += (tx - x) * 0.18;
      y += (ty - y) * 0.18;
      el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
      raf = requestAnimationFrame(loop);
    };
    addEventListener(
      "pointermove",
      (e) => {
        tx = e.clientX;
        ty = e.clientY;
        el.classList.toggle(
          "big",
          !!e.target.closest?.(
            "a, button, [role=button], input, .member-gallery-grid > *",
          ),
        );
        if (!raf) loop();
      },
      opts,
    );
    signal.addEventListener("abort", () => cancelAnimationFrame(raf));
    return;
  }

  /* canvas based: sparkle, comet, fireflies, burst */
  const cv = document.createElement("canvas");
  cv.className = "look-canvas";
  cv.setAttribute("aria-hidden", "true");
  document.body.append(cv);
  const ctx = cv.getContext("2d");
  let dpr = 1,
    raf = 0,
    parts = [],
    trail = [],
    mx = -999,
    my = -999,
    inside = false;
  const flies = Array.from({ length: 6 }, (_, i) => ({
    x: -99,
    y: -99,
    k: 0.04 + i * 0.012,
    ph: rnd(0, 6.28),
    r: rnd(2, 3.6),
  }));

  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = innerWidth * dpr;
    cv.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  size();
  addEventListener("resize", size, opts);

  const star = (x, y, r, rot) => {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const rad = i % 2 ? r * 0.28 : r,
        a = rot + (i * Math.PI) / 4;
      ctx[i ? "lineTo" : "moveTo"](
        x + Math.cos(a) * rad,
        y + Math.sin(a) * rad,
      );
    }
    ctx.closePath();
    ctx.fill();
  };

  const colour = () => (Math.random() < 0.5 ? ink.gold : ink.accent);

  function frame(t) {
    ctx.clearRect(0, 0, innerWidth, innerHeight);

    if (kind === "sparkle" || kind === "burst") {
      parts = parts.filter((p) => p.life > 0);
      parts.forEach((p) => {
        p.life -= 0.022;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.g;
        p.rot += 0.05;
        ctx.globalAlpha = Math.max(p.life, 0);
        ctx.fillStyle = p.c;
        star(p.x, p.y, p.r * (0.4 + p.life * 0.6), p.rot);
      });
    }

    if (kind === "comet") {
      trail = trail.filter((p) => p.life > 0);
      trail.forEach((p) => (p.life -= 0.045));
      for (let i = 1; i < trail.length; i++) {
        const a = trail[i - 1],
          b = trail[i];
        ctx.globalAlpha = Math.max(b.life, 0) * 0.8;
        ctx.strokeStyle = ink.gold;
        ctx.lineWidth = 1 + b.life * 5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }

    if (kind === "fireflies" && inside) {
      flies.forEach((f, i) => {
        const wob = Math.sin(t / 420 + f.ph) * 18;
        f.x += (mx + Math.cos(f.ph + t / 700) * 34 + wob - f.x) * f.k;
        f.y += (my + Math.sin(f.ph + t / 560) * 30 - f.y) * f.k;
        const glow = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 5);
        const c = i % 2 ? ink.gold : ink.accent;
        glow.addColorStop(0, c);
        glow.addColorStop(1, "transparent");
        ctx.globalAlpha = 0.55 + 0.4 * Math.sin(t / 300 + f.ph);
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r * 5, 0, 6.2832);
        ctx.fill();
      });
    }

    const alive =
      parts.length || trail.length || (kind === "fireflies" && inside);
    raf = alive ? requestAnimationFrame(frame) : 0;
    if (!alive) ctx.clearRect(0, 0, innerWidth, innerHeight);
  }
  const wake = () => {
    if (!raf) raf = requestAnimationFrame(frame);
  };

  addEventListener(
    "pointermove",
    (e) => {
      mx = e.clientX;
      my = e.clientY;
      inside = true;
      if (kind === "sparkle") {
        parts.push({
          x: mx + rnd(-4, 4),
          y: my + rnd(-4, 4),
          vx: rnd(-0.5, 0.5),
          vy: rnd(-0.2, 0.7),
          g: 0.012,
          r: rnd(5, 10),
          rot: rnd(0, 3),
          life: 1,
          c: colour(),
        });
        if (parts.length > 70) parts.shift();
      }
      if (kind === "comet") {
        trail.push({ x: mx, y: my, life: 1 });
        if (trail.length > 28) trail.shift();
      }
      wake();
    },
    opts,
  );
  document.addEventListener(
    "pointerleave",
    () => {
      inside = false;
    },
    opts,
  );

  if (kind === "burst") {
    addEventListener(
      "pointerdown",
      (e) => {
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * 6.2832 + rnd(-0.2, 0.2),
            sp = rnd(1.5, 4.5);
          parts.push({
            x: e.clientX,
            y: e.clientY,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp - 1,
            g: 0.09,
            r: rnd(5, 10),
            rot: rnd(0, 3),
            life: 1,
            c: colour(),
          });
        }
        wake();
      },
      opts,
    );
  }

  signal.addEventListener("abort", () => cancelAnimationFrame(raf));
}

/* ------------------------------ nav controls ------------------------------ */
export function initLooks() {
  page = $("#publicProfilePage");
  ctrl = $("#lookControls");
  toggle = $("#lookToggle");
  shuffle = $("#lookShuffle");
  if (!page || !ctrl || !toggle || !shuffle) return;

  const say = (text) =>
    window.dispatchEvent(new CustomEvent("pp:toast", { detail: text }));

  const turnOn = (announce) => {
    const name = apply(roll());
    if (announce) say(name);
  };

  toggle.addEventListener("click", () => {
    if (current) {
      clear();
      store.set(STORE, "off");
      say("Standard look");
    } else {
      store.set(STORE, "on");
      turnOn(true);
    }
  });
  shuffle.addEventListener("click", () => turnOn(true));

  if (store.get(STORE) === "off") clear();
  else turnOn(false);
}
