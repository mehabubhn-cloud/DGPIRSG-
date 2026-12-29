/* ==========================================================================
   scripts/activityPage/activityTheme.js
   Theme journey for Activity & Gallery (and year.html).

   - Every YEAR has its own theme: hue, second hue, scenery, radius, motif.
     It is generated from the year number alone, so a year always looks the
     same on every visit, and a NEW year automatically gets a NEW look.
     (Scenes step by 3 through a list of 7, so neighbouring years never share
     a scenery.)
   - Every MONTH nudges that theme through Bangladesh's six seasons: a small
     hue shift, a seasonal sky tint and its own weather (mist, petals, heat
     shimmer, rain, kash flowers, falling leaves).
   - The page "journey": as you scroll, the active section decides which
     year / month the page is showing, and the colours, scenery, header tint
     and weather glide to it. Browse the calendar, pick a reel year, flip a
     deck card, spin the season wheel or filter the gallery: the theme follows.
   - A Theme switch in the sub-nav turns the whole layer off (state is kept
     in memory only; saving it waits for the real data flow in phase 3).
   ========================================================================== */

import { setHeaderTint, clearHeaderTint } from "../component/header.js";
import {
  BANGLADESH_SEASONS,
  MONTH_NAMES,
  getBangladeshSeason,
  getEvent,
  getMediaItem,
  getYearsWithMedia,
  yearHue,
} from "./activityData.js";
import { SCENE_INFO, SCENE_KEYS, buildScenes } from "./activityScenes.js";

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = window.matchMedia("(pointer: fine)").matches;

/* ---------------------------------------------------------------- *
 *  1. Theme generation (deterministic)
 * ---------------------------------------------------------------- */
function hash(n) {
  let x = (Math.imul(n, 2654435761) >>> 0) ^ 0x9e3779b9;
  x = Math.imul(x ^ (x >>> 15), 2246822519) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 3266489917) >>> 0;
  return (x ^ (x >>> 16)) >>> 0;
}
const HARMONY = [28, 150, 120, 180, -34, 62, -90, 42];
const cache = new Map();

export function yearTheme(year) {
  const y = Number(year);
  if (cache.has(y)) return cache.get(y);
  const hs = hash(y);
  const h = ((yearHue(y) % 360) + 360) % 360;
  const t = {
    year: y,
    h,
    h2: (h + HARMONY[hs % HARMONY.length] + 360) % 360,
    s: 50 + ((hs >>> 4) % 20), // saturation 50..69
    scene: SCENE_KEYS[(y * 3 + 2) % SCENE_KEYS.length],
    radius: [0.85, 1, 1.2, 1.45][(hs >>> 9) % 4],
  };
  Object.assign(t, SCENE_INFO[t.scene]);
  cache.set(y, t);
  return t;
}

/* Bangladesh's six seasons: subtle nudges + weather */
const SEASONS = {
  Sheet: {
    dh: -12,
    ds: -10,
    a: 0.3,
    sea: 214,
    amb: "mist",
    motif: "snow",
    label: "Winter",
  },
  Boshonto: {
    dh: 14,
    ds: 6,
    a: 0.26,
    sea: 335,
    amb: "petal",
    motif: "flower",
    label: "Spring",
  },
  Grishmo: {
    dh: -5,
    ds: 8,
    a: 0.3,
    sea: 40,
    amb: "heat",
    motif: "sun",
    label: "Summer",
  },
  Borsha: {
    dh: 7,
    ds: -4,
    a: 0.34,
    sea: 186,
    amb: "rain",
    motif: "drop",
    label: "Monsoon",
  },
  Shorot: {
    dh: -8,
    ds: 4,
    a: 0.22,
    sea: 204,
    amb: "kash",
    motif: "kash",
    label: "Autumn",
  },
  Hemonto: {
    dh: 10,
    ds: 0,
    a: 0.3,
    sea: 28,
    amb: "leaf",
    motif: "leaf",
    label: "Late autumn",
  },
};
const MOTIFS = {
  snow: "M24 6V42M8.5 15L39.5 33M8.5 33L39.5 15M18 9l6 5 6-5M18 39l6-5 6 5",
  flower:
    "M24 20C20 8 28 8 24 20M28 24C40 20 40 28 28 24M24 28C28 40 20 40 24 28M20 24C8 28 8 20 20 24M24 22.5a1.5 1.5 0 1 0 .01 0",
  sun: "M24 15a9 9 0 1 0 .01 0M24 4v6M24 38v6M4 24h6M38 24h6M10 10l4 4M34 34l4 4M38 10l-4 4M14 34l-4 4",
  drop: "M24 6C16 18 12 24 12 30a12 12 0 0 0 24 0c0-6-4-12-12-24Z",
  kash: "M24 42V20M24 30C18 26 14 20 12 12M24 28C30 24 34 18 36 10M24 34C20 30 18 26 16 20M24 34C28 30 30 26 32 20",
  leaf: "M10 38C10 18 24 8 40 8C40 26 30 38 10 38ZM10 38L30 18",
};

function resolveTheme(ctx) {
  const yt = yearTheme(ctx.year);
  const sid = ctx.season || (ctx.month ? getBangladeshSeason(ctx.month) : null);
  const se = sid ? SEASONS[sid] : null;
  const bs = sid ? BANGLADESH_SEASONS.find((s) => s.id === sid) : null;
  const k = ctx.strong ? 2.2 : 1;
  let h = yt.h + (se ? se.dh * k : 0);
  let h2 = yt.h2 + (se ? se.dh * -0.8 * k : 0);
  if (ctx.strong && bs) {
    h = bs.hue;
    h2 = (bs.hue + 40) % 360;
  }
  return {
    year: yt.year,
    season: sid,
    scene: yt.scene,
    name: yt.name,
    tag: yt.tag,
    h,
    h2,
    s: Math.max(30, Math.min(80, yt.s + (se ? se.ds : 0))),
    radius: yt.radius,
    seaH: se ? se.sea : yt.h,
    seaA: se ? se.a : 0,
    amb: se ? se.amb : "none",
    motif: se ? se.motif : "leaf",
    seasonLabel: se ? `${bs?.label || sid} · ${se.label}` : "",
  };
}

const hslHex = (h, s, l) => {
  h = ((h % 360) + 360) % 360;
  s /= 100;
  l /= 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const c = (n) =>
    l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return `#${[c(0), c(8), c(4)]
    .map((v) =>
      Math.round(v * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
};
const nearestAngle = (cur, target) =>
  cur + ((((target - cur) % 360) + 540) % 360) - 180;

/* ---------------------------------------------------------------- *
 *  2. Stage (fixed scenery, weather, tint) + HUD + toast
 * ---------------------------------------------------------------- */
function buildStage() {
  const stage = document.createElement("div");
  stage.className = "thStage th-sync";
  stage.setAttribute("aria-hidden", "true");
  const amb = Array.from({ length: 22 }, (_, i) => {
    const r = hash(i + 7);
    return `<i style="--i:${i};--x:${r % 100}%;--d:${-((r >>> 4) % 20)}s;--t:${8 + ((r >>> 8) % 10)}s;--s:${(0.6 + ((r >>> 12) % 10) / 10).toFixed(2)}"></i>`;
  }).join("");
  stage.innerHTML = `
    <div class="thSky"></div>
    ${buildScenes()}
    <div class="thSeasonTint"></div>
    <div class="thAmbient" data-amb="none">${amb}</div>
    <div class="thShade"></div>
    <div class="thPops"></div>`;
  document.body.prepend(stage);
  return stage;
}

function buildHud() {
  const hud = document.createElement("div");
  hud.className = "thHud";
  hud.setAttribute("aria-hidden", "true");
  hud.innerHTML = `<svg viewBox="0 0 48 48"><path class="hudIcon"/></svg><span><b class="hudYear"></b><small class="hudSeason"></small></span>`;
  document.body.appendChild(hud);
  const toast = document.createElement("div");
  toast.className = "thToast";
  toast.setAttribute("role", "status");
  toast.setAttribute("aria-live", "polite");
  document.body.appendChild(toast);
  return { hud, toast };
}

/* ---------------------------------------------------------------- *
 *  3. Main
 * ---------------------------------------------------------------- */
export function initActivityTheme({ mode = "main", year = null } = {}) {
  const page =
    document.getElementById("activityPage") ||
    document.getElementById("yearPage");
  if (!page) return null;

  const years = getYearsWithMedia();
  const latest = year || years[0] || new Date().getFullYear();
  const nowMonth = new Date().getMonth() + 1;

  const stage = buildStage();
  const { hud, toast } = buildHud();
  const viewerEl = () => document.getElementById("actViewerModal");
  const targets = () => [page, stage, hud, toast, viewerEl()].filter(Boolean);

  page.classList.add("th-on", "th-sync");
  let enabled = true;
  let cur = { h: 0, h2: 0, s: 0, seaH: 0, seaA: 0 };
  let firstApply = true;
  let lastKey = "";
  let lastYear = null;
  let annTimer = 0;
  let lastScene = "";

  /* ---------- apply a theme ---------- */
  function apply(th) {
    const first = firstApply;
    firstApply = false;
    const h = first ? th.h : nearestAngle(cur.h, th.h);
    const h2 = first ? th.h2 : nearestAngle(cur.h2, th.h2);
    const seaH = first ? th.seaH : nearestAngle(cur.seaH, th.seaH);
    cur = { h, h2, s: th.s, seaH, seaA: th.seaA };

    targets().forEach((el) => {
      el.classList.add("th-sync");
      if (el === viewerEl()) el.classList.add("th-on");
      el.style.setProperty("--th-h", h.toFixed(1));
      el.style.setProperty("--th-h2", h2.toFixed(1));
      el.style.setProperty("--th-s", th.s);
      el.style.setProperty("--sea-h", seaH.toFixed(1));
      el.style.setProperty("--sea-a", th.seaA);
      el.style.setProperty("--th-r", th.radius);
    });

    if (th.scene !== lastScene) {
      stage
        .querySelectorAll(".thScene")
        .forEach((s) =>
          s.classList.toggle("is-on", s.dataset.scene === th.scene),
        );
      lastScene = th.scene;
    }
    const amb = stage.querySelector(".thAmbient");
    if (amb.dataset.amb !== th.amb) amb.dataset.amb = th.amb;

    // header follows the page colour
    setHeaderTint({
      h: ((h % 360) + 360) % 360,
      s: 54,
      h2: ((h2 % 360) + 360) % 360,
      hiL: hslHex(h2, 72, 29),
      hiD: hslHex(h2, 82, 68),
    });
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = hslHex(h, 55, 18);

    // HUD
    hud.querySelector(".hudYear").textContent = th.year;
    hud.querySelector(".hudSeason").textContent = th.seasonLabel || th.name;
    hud
      .querySelector(".hudIcon")
      .setAttribute("d", MOTIFS[th.motif] || MOTIFS.leaf);

    // year change: toast + pop-up motifs
    if (lastYear !== th.year) {
      if (lastYear !== null) {
        clearTimeout(annTimer);
        annTimer = setTimeout(() => announce(th), 700);
      }
      lastYear = th.year;
    }
  }

  /* ---------- toast + pop-up SVGs ---------- */
  let toastTimer = 0;
  function announce(th) {
    toast.innerHTML = `<svg viewBox="0 0 48 48"><path d="${MOTIFS[th.motif] || MOTIFS.leaf}"/></svg><span><b>${th.year}</b><small>${th.name}</small><em>${th.tag}</em></span>`;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
    if (reduce) return;
    const pops = stage.querySelector(".thPops");
    pops.innerHTML = "";
    for (let i = 0; i < 9; i++) {
      const r = hash(th.year * 13 + i) >>> 0;
      const el = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      el.setAttribute("viewBox", "0 0 48 48");
      el.setAttribute("class", "thPop");
      el.style.setProperty("--x", `${6 + (r % 88)}%`);
      el.style.setProperty("--s", `${30 + ((r >>> 5) % 40)}px`);
      el.style.setProperty("--dl", `${(i * 0.12).toFixed(2)}s`);
      el.style.setProperty("--rot", `${((r >>> 9) % 60) - 30}deg`);
      el.innerHTML = `<path d="${MOTIFS[th.motif] || MOTIFS.leaf}"/>`;
      pops.appendChild(el);
    }
    setTimeout(() => (pops.innerHTML = ""), 3600);
  }

  /* ---------- context from the page ---------- */
  const vh = () => window.innerHeight;
  function nearest(nodes, line = 0.5) {
    let best = null;
    let bd = Infinity;
    const y = vh() * line;
    for (const n of nodes) {
      const r = n.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh()) continue;
      const d =
        r.top <= y && r.bottom >= y
          ? 0
          : Math.min(Math.abs(r.top - y), Math.abs(r.bottom - y));
      if (d < bd) {
        bd = d;
        best = n;
      }
    }
    return best;
  }
  const eventOfMedia = (id) => {
    const m = getMediaItem(id);
    return m ? getEvent(m.eventId) : null;
  };
  const ymOf = (ev) =>
    ev?.eventDate
      ? {
          year: Number(ev.eventDate.slice(0, 4)),
          month: Number(ev.eventDate.slice(5, 7)),
        }
      : null;

  function activeSectionId() {
    const ids = [
      "top",
      "calendar",
      "featured",
      "tree",
      "reel",
      "deck",
      "seasons",
      "years",
      "gallery",
      "privacy",
    ];
    let cur = "top";
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= vh() * 0.45) cur = id;
    }
    return cur;
  }

  function galleryContext(fixedYear) {
    const g = document.getElementById("gallery");
    const sels = g ? [...g.querySelectorAll(".fRow select")] : [];
    const yearSel = fixedYear ? null : sels[0];
    const monthSel = fixedYear ? sels[0] : sels[1];
    let y =
      fixedYear ||
      (yearSel && yearSel.value !== "all" ? Number(yearSel.value) : null);
    let m =
      monthSel && monthSel.value !== "all" ? Number(monthSel.value) : null;
    if (!y || !m) {
      const tile = nearest(g ? g.querySelectorAll(".tile") : [], 0.5);
      const ym = tile ? ymOf(eventOfMedia(tile.dataset.openMedia)) : null;
      if (ym) {
        if (!y) y = ym.year;
        if (!m) m = ym.month;
      }
    }
    return { year: y || latest, month: m || null };
  }

  function mainContext() {
    const sec = activeSectionId();
    const base = { year: latest, month: nowMonth };
    switch (sec) {
      case "calendar": {
        const t =
          document.querySelector("#calendar .calTop h3")?.textContent || "";
        const mm = t.match(/([A-Za-z]+)\s+(\d{4})/);
        const mi = mm ? MONTH_NAMES.indexOf(mm[1]) : -1;
        return mi >= 0 ? { year: Number(mm[2]), month: mi + 1 } : base;
      }
      case "tree": {
        const br = nearest(document.querySelectorAll("#tree .tBranch"), 0.5);
        return br ? { year: Number(br.dataset.year), month: null } : base;
      }
      case "reel": {
        const tab = document.querySelector("#reel .reelTab.on");
        const y = tab ? Number(tab.dataset.reelYear) : latest;
        const c = document.querySelector("#reel .reelCard.is-center");
        const ev = c ? getEvent(c.dataset.reelEvent) : null;
        return { year: y, month: ev ? Number(ev.eventDate.slice(5, 7)) : null };
      }
      case "deck": {
        const c = document.querySelector("#deck .dCard[data-k='0']");
        const ym = c ? ymOf(eventOfMedia(c.dataset.media)) : null;
        return ym || base;
      }
      case "seasons": {
        const b = document.querySelector("#seasons .wSeason.on");
        return b
          ? { year: latest, season: b.dataset.season, strong: true }
          : base;
      }
      case "years": {
        const ys = nearest(document.querySelectorAll("#years .yearSec"), 0.45);
        if (!ys) return base;
        const y = Number(ys.dataset.yearSec);
        const card = nearest(ys.querySelectorAll(".evCard"), 0.5);
        const ev = card ? getEvent(card.dataset.evOpen) : null;
        return { year: y, month: ev ? Number(ev.eventDate.slice(5, 7)) : null };
      }
      case "gallery":
        return galleryContext(null);
      default:
        return base;
    }
  }
  const yearPageContext = () => galleryContext(latest);

  let raf = 0;
  function update(force = false) {
    raf = 0;
    if (!enabled) return;
    const ctx = mode === "year" ? yearPageContext() : mainContext();
    const th = resolveTheme(ctx);
    const key = `${th.year}|${th.season}|${ctx.strong ? 1 : 0}`;
    if (!force && key === lastKey) return;
    lastKey = key;
    apply(th);
  }
  const schedule = () => {
    if (!raf) raf = requestAnimationFrame(() => update());
  };

  /* ---------- scroll + pointer parallax ---------- */
  let pt = false;
  function onScroll() {
    schedule();
    if (pt || reduce) return;
    pt = true;
    requestAnimationFrame(() => {
      pt = false;
      const max = Math.max(1, document.documentElement.scrollHeight - vh());
      stage.style.setProperty(
        "--sp",
        Math.min(1, window.scrollY / max).toFixed(4),
      );
      const showHud = window.scrollY > vh() * 0.6;
      hud.classList.toggle("show", enabled && showHud);
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
  document.addEventListener("scroll", schedule, {
    passive: true,
    capture: true,
  }); // inner scrollers (reel)
  if (fine && !reduce) {
    window.addEventListener(
      "pointermove",
      (e) => {
        stage.style.setProperty(
          "--px",
          ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3),
        );
        stage.style.setProperty(
          "--py",
          ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3),
        );
      },
      { passive: true },
    );
  }
  ["click", "change", "keyup", "transitionend"].forEach((ev) =>
    page.addEventListener(ev, () => setTimeout(schedule, 80)),
  );
  document.addEventListener("click", () => setTimeout(schedule, 120));
  // calendar title / reel info / deck cards / gallery tiles are rewritten by other modules
  const mo = new MutationObserver(schedule);
  [
    "#calendar .calTop h3",
    "#reel .reelInfo",
    "#deck .deckStack",
    "#gallery .masonry",
    "#seasons .wheel",
  ].forEach((sel) => {
    const el = document.querySelector(sel);
    if (el)
      mo.observe(el, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ["class"],
      });
  });

  /* ---------- Theme switch in the sub-nav ---------- */
  function addSwitch() {
    const holder = document.querySelector(".actNavIn");
    if (!holder) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "thToggle";
    btn.setAttribute("role", "switch");
    btn.setAttribute("aria-checked", "true");
    btn.title = "Turn the scenery and colour journey on or off";
    btn.innerHTML = `<span class="thTrack"><i></i></span><span>Theme</span>`;
    btn.addEventListener("click", () => {
      enabled = !enabled;
      btn.setAttribute("aria-checked", String(enabled));
      page.classList.toggle("th-on", enabled);
      stage.classList.toggle("th-off", !enabled);
      const v = viewerEl();
      if (v) v.classList.toggle("th-on", enabled);
      document.documentElement.classList.toggle("th-disabled", !enabled);
      if (!enabled) {
        clearHeaderTint();
        hud.classList.remove("show");
      } else {
        update(true);
        onScroll();
      }
    });
    holder.appendChild(btn);
  }
  addSwitch();

  update(true);
  onScroll();
  return { update: () => update(true), yearTheme };
}
