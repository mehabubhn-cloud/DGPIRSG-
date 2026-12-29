/* ============================================================
   MY SUBUNIT: THEME AND EXTRA INTERACTIONS
   Load after mySubUnitPage.js and mySubUnitPageEffect.js.
   The page works normally if this file is removed.

   - one shared backdrop for every subunit: morning -> day ->
     sunset -> night as you scroll
   - only the colour differs per unit (same colours as the
     Subunits overview page)
   - theme switch, 3D tilt, member rank chips, photo viewer,
     scroll-progress "back to top" button
============================================================ */

import { setHeaderTint, clearHeaderTint } from "../../component/header.js";
import { mySubunit, hasSubunit } from "../../../data/mySubunites.js";

const page = document.querySelector("#mySubunitPage");
const reduceMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;
const canHover = window.matchMedia(
  "(hover: hover) and (pointer: fine)",
).matches;
const clamp = (v, a = 0, b = 1) => Math.min(Math.max(v, a), b);

/* ---------- unit colour ---------- */
// Same list and rule as the Subunits overview page (A to F).
const DEFAULT_HUES = [152, 205, 28, 268, 96, 6];

function hueFromColour(colour) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(colour || "").trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  if (d < 0.04) return null;
  let h;
  if (max === r) h = ((g - b) / d) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  const l = max - d / 2;
  const s = d / (1 - Math.abs(2 * l - 1));
  return {
    h: Math.round((h * 60 + 360) % 360),
    s: Math.round(clamp(s * 100, 38, 72)),
  };
}

function unitColour() {
  const fromData = hueFromColour(mySubunit.theme?.primary);
  if (fromData) return fromData;
  const index =
    String(mySubunit.code || "A")
      .toUpperCase()
      .charCodeAt(0) - 65;
  return { h: DEFAULT_HUES[((index % 6) + 6) % 6] ?? 152, s: 56 };
}

function hex(h, s, l) {
  s /= 100;
  l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => {
    const k = (n + h / 30) % 12;
    return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))))
      .toString(16)
      .padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

/* ---------- backdrop (identical for every unit) ---------- */
let seed = 29;
const rnd = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
const rep = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const num = (v) => Number(v.toFixed(1));

const pine = (x, y, s, cls) =>
  `<g transform="translate(${num(x)} ${num(y)}) scale(${num(s)})"><g class="msSway" style="animation-delay:${num(-rnd() * 4)}s"><path class="${cls}" d="M0-140 28-80H14L38-32H17L44 10H-44L-17-32H-38L-14-80H-28Z"/></g></g>`;

function sceneMarkup() {
  return `
  <div class="msSky s1"></div><div class="msSky s2"></div><div class="msSky s3"></div><div class="msSky s4"></div>
  <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
    <g class="msStars">${rep(80, (i) => `<circle style="--i:${i}" cx="${num(rnd() * 1600)}" cy="${num(rnd() * 520)}" r="${num(0.8 + rnd() * 1.6)}"/>`)}</g>
    <g class="msSun"><circle class="halo" r="112"/><circle class="disc" r="58"/></g>
    <g class="msMoon"><circle class="halo" r="86"/><circle class="disc" r="44"/><circle class="dent" cx="-12" cy="-8" r="9"/><circle class="dent" cx="14" cy="12" r="6"/></g>
    <g class="msClouds">${rep(4, () => `<g class="msDrift" style="--y:${num(70 + rnd() * 250)}px;animation-duration:${num(90 + rnd() * 60)}s;animation-delay:${num(-rnd() * 120)}s"><ellipse rx="92" ry="23"/><ellipse cx="-36" cy="-14" rx="44" ry="26"/><ellipse cx="32" cy="-18" rx="50" ry="31"/></g>`)}</g>
    <g class="msBirds">${rep(6, (i) => `<g class="msDrift" style="--y:${num(130 + i * 22 + rnd() * 60)}px;animation-duration:${num(48 + rnd() * 20)}s;animation-delay:${num(-i * 3 - rnd() * 40)}s"><path d="M-13 0Q-6-11 0 0Q6-11 13 0"/></g>`)}</g>
    <g class="msFar"><path class="l1" d="M0 960V640L190 470 330 590 520 420 720 610 900 500 1100 640 1300 450 1450 570 1600 500V960Z"/></g>
    <g class="msMid"><path class="l2" d="M0 960V700Q260 600 560 690T1100 680T1600 660V960Z"/>${rep(12, (i) => pine(40 + i * 135 + rnd() * 70, 700 + rnd() * 20, 0.45 + rnd() * 0.3, "p2"))}</g>
    <g class="msNear">
      <path class="l3" d="M0 960V790Q340 720 700 790T1600 770V960Z"/>
      ${rep(7, (i) => pine(20 + i * 62 + rnd() * 24, 800 + rnd() * 30, 0.9 + rnd() * 0.5, "p3"))}
      ${rep(6, (i) => pine(1200 + i * 75 + rnd() * 24, 795 + rnd() * 30, 0.8 + rnd() * 0.6, "p3"))}
      <g transform="translate(980 800)">
        <path class="tent" d="M-80 20 0-86 80 20Z"/><path class="door" d="M0-48-24 20h48Z"/>
        <g transform="translate(130 14)"><circle class="fireGlow" r="52"/><path class="flame" d="M0-38C6-20 18-14 15 3c-3 11-9 15-15 15s-13-4-15-15C-17-12-4-18 0-38Z"/><path class="flame inner" d="M0-12C3-4 9 0 7 8c-2 6-4 8-7 8s-7-2-7-8c0-8 5-10 7-20Z"/><path class="log" d="m-22 14 44 10m0-10-44 10"/></g>
      </g>
    </g>
    <g class="msFlies">${rep(22, () => `<circle class="msFly" style="--x:${num(rnd() * 1600)}px;--y:${num(560 + rnd() * 300)}px;animation-duration:${num(5 + rnd() * 7)}s;animation-delay:${num(-rnd() * 9)}s" r="3"/>`)}</g>
  </svg>`;
}

/* ---------- start ---------- */
if (page && hasSubunit && mySubunit) start();

function start() {
  const look = unitColour();
  const body = document.body;
  let on = true;

  const stage = document.createElement("div");
  stage.className = "msStage";
  stage.setAttribute("aria-hidden", "true");
  stage.innerHTML = sceneMarkup();
  body.prepend(stage);

  body.style.setProperty("--mh", look.h);
  body.style.setProperty("--ms", `${look.s}%`);

  const sun = stage.querySelector(".msSun");
  const moon = stage.querySelector(".msMoon");
  const skies = [...stage.querySelectorAll(".msSky")];
  const stars = stage.querySelector(".msStars");
  const flies = stage.querySelector(".msFlies");
  const birds = stage.querySelector(".msBirds");
  const layers = [".msFar", ".msMid", ".msNear"].map((s) =>
    stage.querySelector(s),
  );

  /* back-to-top button */
  const top = document.createElement("button");
  top.type = "button";
  top.className = "msTop";
  top.setAttribute("aria-label", "Back to top");
  top.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 31V18m-6 6 6-6 6 6"/></svg>`;
  top.addEventListener("click", () =>
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }),
  );
  page.append(top);

  /* morning -> day -> sunset -> night */
  let queued = false;
  function paint() {
    queued = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? clamp(scrollY / max) : 0;

    top.classList.toggle("show", scrollY > innerHeight * 0.8);
    if (!on) return;

    skies[1].style.opacity = clamp((p - 0.08) / 0.24);
    skies[2].style.opacity = clamp((p - 0.45) / 0.22);
    skies[3].style.opacity = clamp((p - 0.74) / 0.2);

    const sp = clamp(p / 0.78);
    sun.setAttribute(
      "transform",
      `translate(${160 + sp * 1220} ${520 - Math.sin(sp * Math.PI * 0.86 + 0.14) * 380 + clamp((p - 0.66) / 0.14) * 420})`,
    );
    sun.style.opacity = 1 - clamp((p - 0.72) / 0.1);

    const night = clamp((p - 0.72) / 0.24);
    moon.setAttribute("transform", `translate(1280 ${640 - night * 470})`);
    moon.style.opacity = night;
    stars.style.opacity = night;
    flies.style.opacity = clamp((p - 0.55) / 0.2);
    birds.style.opacity = 1 - clamp((p - 0.6) / 0.15);

    if (!reduceMotion) {
      layers[0].setAttribute("transform", `translate(0 ${p * -30})`);
      layers[1].setAttribute("transform", `translate(0 ${p * -50})`);
      layers[2].setAttribute("transform", `translate(0 ${p * -70})`);
    }
    // the colour drifts a little on the way down, staying in the unit's family
    body.style.setProperty(
      "--mh",
      Math.round(look.h + Math.sin(p * Math.PI) * 10),
    );
  }
  const queue = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(paint);
    }
  };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  new ResizeObserver(queue).observe(page);

  /* theme switch in the page nav */
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "msSwitch";
  toggle.setAttribute("role", "switch");
  toggle.innerHTML = `<span class="track" aria-hidden="true"><i></i></span><span class="label">Theme</span>`;
  const menu = page.querySelector("#subunitNavMenuBtn");
  menu?.parentElement.insertBefore(toggle, menu);

  function setTheme(value) {
    on = value;
    body.classList.toggle("ms-on", on);
    toggle.setAttribute("aria-checked", String(on));
    toggle.title = on
      ? "Turn theme and effects off"
      : "Turn theme and effects on";
    if (on) {
      setHeaderTint({
        h: look.h,
        s: Math.max(look.s, 36),
        h2: look.h + 24,
        hiL: hex(look.h, Math.max(look.s, 40), 36),
        hiD: hex(look.h, Math.max(look.s, 40), 68),
      });
      queue();
    } else {
      clearHeaderTint();
      page
        .querySelectorAll(".ms-tilt")
        .forEach((el) => (el.style.transform = ""));
    }
  }
  toggle.addEventListener("click", () => setTheme(!on));
  setTheme(true);
  paint();

  setupTilt(() => on);
  setupRankChips();
  setupViewer();
}

/* ---------- 3D tilt ---------- */
function setupTilt(isOn) {
  if (!canHover || reduceMotion) return;
  const cards =
    ".subunit-stat-card, .subunit-purpose-card, .subunit-leader-card, .subunit-member-card, .subunit-achievement-card, .featured-activity-card, .subunit-activity-card, .subunit-gallery-item, .subunit-focus-card, .upcoming-program-card";
  let current = null;
  const release = () => {
    if (current) current.style.transform = "";
    current = null;
  };
  page.addEventListener("pointermove", (e) => {
    const card = isOn() ? e.target.closest(cards) : null;
    if (card !== current) release();
    if (!card) return;
    current = card;
    card.classList.add("ms-tilt");
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    const max = r.width > 600 ? 3 : 8;
    card.style.transform = `perspective(900px) rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg) translateY(-4px)`;
  });
  page.addEventListener("pointerleave", release);
}

/* ---------- filter the shown members by rank ---------- */
function setupRankChips() {
  const grid = page.querySelector("#subunitMembersGrid");
  const cards = [...(grid?.querySelectorAll(".subunit-member-card") || [])];
  const rankOf = (card) =>
    card.querySelector(".member-preview-rank")?.textContent.trim() || "";
  const ranks = [...new Set(cards.map(rankOf).filter(Boolean))];
  if (ranks.length < 2) return;

  const bar = document.createElement("div");
  bar.className = "msChips";
  bar.setAttribute("aria-label", "Filter the members shown here by rank");
  ["All", ...ranks].forEach((rank, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = rank;
    b.setAttribute("aria-pressed", String(i === 0));
    b.addEventListener("click", () => {
      bar
        .querySelectorAll("button")
        .forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      cards.forEach((card) => (card.hidden = i !== 0 && rankOf(card) !== rank));
    });
    bar.append(b);
  });
  grid.before(bar);
}

/* ---------- photo viewer for the gallery preview ---------- */
function setupViewer() {
  const grid = page.querySelector("#subunitGalleryGrid");
  const items = [...(grid?.querySelectorAll(".subunit-gallery-item") || [])];
  if (!items.length) return;

  const box = document.createElement("div");
  box.className = "msViewer";
  box.hidden = true;
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-label", "Photo viewer");
  box.innerHTML = `
    <button type="button" class="close" aria-label="Close">&times;</button>
    <button type="button" class="prev" aria-label="Previous photo">&lsaquo;</button>
    <figure><img alt=""><p class="missing" hidden>Photo not available</p><figcaption></figcaption><a href="./activity.html">Open Activity and Gallery &rarr;</a></figure>
    <button type="button" class="next" aria-label="Next photo">&rsaquo;</button>`;
  document.body.append(box);

  const img = box.querySelector("img");
  const missing = box.querySelector(".missing");
  img.addEventListener("error", () => {
    img.hidden = true;
    missing.hidden = false;
  });
  let at = 0;

  function show(i) {
    at = (i + items.length) % items.length;
    const source = items[at].querySelector("img");
    missing.hidden = true;
    img.hidden = false;
    img.src = source?.getAttribute("src") || "";
    img.alt = source?.alt || "";
    const title =
      items[at].querySelector(".gallery-item-title")?.textContent || "";
    const date =
      items[at].querySelector(".gallery-item-date")?.textContent || "";
    box.querySelector("figcaption").textContent = [
      title,
      date,
      `${at + 1} / ${items.length}`,
    ]
      .filter(Boolean)
      .join("  ·  ");
  }
  function close() {
    box.hidden = true;
    document.documentElement.style.overflow = "";
    items[at].focus();
  }

  items.forEach((item, i) =>
    item.addEventListener("click", (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      box.hidden = false;
      document.documentElement.style.overflow = "hidden";
      show(i);
      box.querySelector(".close").focus();
    }),
  );
  box.addEventListener("click", (e) => {
    if (e.target === box || e.target.closest(".close")) close();
    else if (e.target.closest(".prev")) show(at - 1);
    else if (e.target.closest(".next")) show(at + 1);
  });
  addEventListener("keydown", (e) => {
    if (box.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(at - 1);
    if (e.key === "ArrowRight") show(at + 1);
  });
}
