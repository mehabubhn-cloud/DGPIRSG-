/* ============================================================
   SUBUNIT PAGE: THEME, NAVIGATION AND INTERACTIONS
   Runs after subUniteView.js has drawn the page.
   The page is fully readable if this file never runs.

   - six unit themes that follow the scroll and the sticky nav
   - animated SVG backdrop per unit (crossfades)
   - scroll reveal, 3D tilt, parallax, count-up
   - compare bars, timeline, achievement tabs, gallery lightbox
============================================================ */

import { setHeaderTint, clearHeaderTint } from "../component/header.js";
import { SCENE_KEYS, buildScene } from "./subUnitScenes.js";

const page = document.querySelector("#subunitPage");
const nav = document.querySelector("#subunitFilter");
const navWrap = document.querySelector("#suNavWrap");
const navName = document.querySelector("#suNavName");
const fxToggle = document.querySelector("#suFxToggle");
const hero = document.querySelector("#subunitHero");
const chapters = [...document.querySelectorAll(".su-chapter")];

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

const HOME = { h: 158, s: 52 };
let fxOn = true;
let activeIndex = -1; // -1 = overview
let lockUntil = 0;

const unitData = chapters.map((el) => ({
  el,
  code: el.dataset.subunit,
  h: Number(el.dataset.h),
  s: Number(el.dataset.s),
  name: el.querySelector(".subunit-banner-content h2")?.textContent.trim() || "",
}));

if (!page) throw new Error("subunit page missing");

/* ---------- helpers ---------- */

const headerHeight = () =>
  document.querySelector("#mainHeader")?.getBoundingClientRect().height || 72;
const navHeight = () => navWrap?.getBoundingClientRect().height || 56;
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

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

function scrollToEl(el, offsetExtra = 12) {
  if (!el) return;
  const y = el.getBoundingClientRect().top + window.scrollY - headerHeight() - navHeight() - offsetExtra;
  window.scrollTo({ top: Math.max(0, y), behavior: reduceMotion ? "auto" : "smooth" });
}

/* ============================================================
   BACKDROP STAGE
============================================================ */

const stage = document.createElement("div");
stage.className = "suStage";
stage.setAttribute("aria-hidden", "true");

const sceneEls = [];
function addScene(key, look, id) {
  const el = document.createElement("div");
  el.className = "suScene";
  el.dataset.scene = key;
  el.style.setProperty("--sh", look.h);
  el.style.setProperty("--ss", `${look.s}%`);
  el.innerHTML = `<div class="suSky"></div><svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">${buildScene(key, id)}</svg>`;
  stage.append(el);
  return el;
}

const homeScene = addScene("home", HOME, 0);
unitData.forEach((unit, index) => {
  sceneEls.push(addScene(SCENE_KEYS[index % SCENE_KEYS.length], unit, index + 1));
});
const shade = document.createElement("div");
shade.className = "suShade";
stage.append(shade);
document.body.prepend(stage);
homeScene.classList.add("on");

/* ============================================================
   THEME  (colours, scene, header tint)
============================================================ */

function applyTheme(index) {
  const look = index >= 0 ? unitData[index] : HOME;
  const body = document.body;

  body.dataset.unit = index >= 0 ? unitData[index].code : "";

  if (fxOn) {
    body.style.setProperty("--uh", look.h);
    body.style.setProperty("--us", `${look.s}%`);
    setHeaderTint({
      h: look.h,
      s: Math.max(look.s, 36),
      h2: look.h + 24,
      hiL: hex(look.h, Math.max(look.s, 40), 36),
      hiD: hex(look.h, Math.max(look.s, 40), 68),
    });
  }

  homeScene.classList.toggle("on", index < 0);
  sceneEls.forEach((el, i) => el.classList.toggle("on", i === index));
}

function markActive(index) {
  const code = index >= 0 ? unitData[index].code : "all";

  nav.querySelectorAll(".subunit-filter-btn").forEach((btn) => {
    const on = btn.dataset.filter === code;
    btn.classList.toggle("active", on);
    btn.setAttribute("aria-pressed", String(on));
    if (on) btn.setAttribute("aria-current", "true");
    else btn.removeAttribute("aria-current");
  });

  document.querySelectorAll("#subunitPage .pennant").forEach((p) => {
    p.classList.toggle("is-active", p.dataset.unit === code);
  });

  chapters.forEach((el, i) => el.classList.toggle("is-current", i === index));

  if (navName) {
    navName.textContent = index >= 0 ? unitData[index].name : "";
    navName.classList.toggle("on", index >= 0);
  }

  moveInk();

  try {
    history.replaceState(null, "", index >= 0 ? `#unit-${unitData[index].code}` : location.pathname + location.search);
  } catch {
    /* ignored */
  }
}

function setActive(index, force = false) {
  if (index === activeIndex && !force) return;
  activeIndex = index;
  applyTheme(index);
  markActive(index);
}

/* ============================================================
   STICKY NAV
============================================================ */

const ink = nav.querySelector(".suNavInk");

function moveInk() {
  const active = nav.querySelector(".subunit-filter-btn.active");
  if (!active || !ink) return;
  ink.style.width = `${active.offsetWidth}px`;
  ink.style.transform = `translateX(${active.offsetLeft}px)`;
  // keep the active button visible when the bar scrolls sideways
  const left = active.offsetLeft - nav.clientWidth / 2 + active.offsetWidth / 2;
  nav.scrollTo({ left, behavior: reduceMotion ? "auto" : "smooth" });
}
window.addEventListener("resize", moveInk);

function goTo(code) {
  lockUntil = performance.now() + 1100;
  if (code === "all" || code === "top") {
    setActive(-1);
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    return;
  }
  const index = unitData.findIndex((u) => u.code === code);
  if (index < 0) return;
  setActive(index);
  scrollToEl(unitData[index].el, 0);
}

nav.addEventListener("click", (event) => {
  const btn = event.target.closest(".subunit-filter-btn");
  if (!btn) return;
  goTo(btn.dataset.filter);
});

nav.addEventListener("keydown", (event) => {
  if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
  const buttons = [...nav.querySelectorAll(".subunit-filter-btn")];
  const at = buttons.indexOf(document.activeElement);
  if (at < 0) return;
  event.preventDefault();
  const next = buttons[(at + (event.key === "ArrowRight" ? 1 : -1) + buttons.length) % buttons.length];
  next.focus();
});

/* anything marked with data-unit (pennants, bars, feed, timeline, chapter links) */
document.addEventListener("click", (event) => {
  const target = event.target.closest(".pennant, .su-bar, .su-tl-node, .su-feed-card, .su-ch-link");
  if (!target || !page.contains(target)) return;
  goTo(target.dataset.unit);
});
document.querySelectorAll("#subunitPage .pennant").forEach((pennant) => {
  pennant.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    goTo(pennant.dataset.unit);
  });
});

/* ============================================================
   SCROLL SPY + PARALLAX  (one rAF loop)
============================================================ */

let ticking = false;

function syncHeader() {
  page.style.setProperty("--hdr", `${Math.round(headerHeight())}px`);
}
new ResizeObserver(syncHeader).observe(document.querySelector("#mainHeader") || document.body);
syncHeader();

function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    ticking = false;
    syncHeader();
    const vh = window.innerHeight;

    if (performance.now() > lockUntil) {
      const probe = headerHeight() + navHeight() + vh * 0.18;
      let found = -1;
      chapters.forEach((el, i) => {
        const r = el.getBoundingClientRect();
        if (r.top <= probe && r.bottom > probe) found = i;
      });
      setActive(found);
    }

    if (fxOn && !reduceMotion) {
      chapters.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        el.style.setProperty("--p", clamp((vh - r.top) / (vh + r.height), 0, 1).toFixed(3));
      });

      const hr = hero?.getBoundingClientRect();
      if (hr && hr.bottom > 0) hero.style.setProperty("--hs", String(clamp(-hr.top / hr.height, 0, 1).toFixed(3)));
    }

    // the timeline draws itself as it scrolls through
    const tl = document.querySelector("#suTimeline");
    if (tl) {
      const r = tl.getBoundingClientRect();
      tl.style.setProperty("--tp", clamp((vh * 0.9 - r.top) / (r.height + vh * 0.3), 0, 1).toFixed(3));
    }
  });
}
window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll);

/* ============================================================
   REVEAL, COUNT-UP, RING
============================================================ */

function countUp(el) {
  const finalText = el.textContent.trim();
  const target = Number(finalText.replace(/,/g, ""));
  if (!Number.isFinite(target) || target <= 0 || reduceMotion || !fxOn) return;

  const start = performance.now();
  const duration = 1100;

  function frame(now) {
    const progress = clamp((now - start) / duration, 0, 1);
    const eased = 1 - (1 - progress) ** 3;
    el.textContent = progress < 1 ? Math.round(target * eased).toLocaleString() : finalText;
    if (progress < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

const seen = new WeakSet();

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting || seen.has(target)) return;
      seen.add(target);
      revealObserver.unobserve(target);
      target.classList.add("fx-in");
      if (target.matches("[data-count]")) countUp(target);
      target.querySelectorAll?.("[data-count]").forEach(countUp);
      if (target.matches(".su-ring")) target.style.setProperty("--pct", target.dataset.pct);
      if (target.matches(".su-bar, .su-bars")) setBars(true);
    });
  },
  { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
);

function armReveal() {
  let i = 0;
  page
    .querySelectorAll(
      "[data-reveal], [data-count], .su-ring, .su-bars, .su-tl-node, .subunit-card-section, .subunit-directory > .section-heading, .su-section-head, .subunit-closing-content, .subunit-overview-stats",
    )
    .forEach((el) => {
      if (el.dataset.armed) return;
      el.dataset.armed = "1";
      if (el.matches(".su-ring") && fxOn && !reduceMotion) el.style.setProperty("--pct", "0");
      if (!el.matches(".su-ring, .su-bars") && !el.matches("[data-count]")) {
        el.style.setProperty("--fi", String(i++ % 7));
        if (fxOn && !reduceMotion) el.classList.add("fx-pre");
      }
      revealObserver.observe(el);
    });
}
armReveal();

/* ============================================================
   COMPARE BARS
============================================================ */

const bars = [...document.querySelectorAll(".su-bar")];
const metricTabs = [...document.querySelectorAll(".su-metric-tab")];
let metric = metricTabs[0]?.dataset.metric;
let barsVisible = false;

function setBars(visible) {
  if (visible) barsVisible = true;
  if (!metric || !bars.length) return;

  const values = bars.map((bar) => JSON.parse(bar.dataset.values || "{}")[metric] || 0);
  const max = Math.max(...values, 1);
  const top = Math.max(...values);

  bars.forEach((bar, i) => {
    const out = bar.querySelector(".su-bar-value");
    bar.style.setProperty("--v", barsVisible ? (values[i] / max).toFixed(3) : "0");
    bar.classList.toggle("is-top", values[i] === top && top > 0);
    if (barsVisible && out) {
      const from = Number(out.dataset.now || 0);
      const to = values[i];
      out.dataset.now = String(to);
      if (reduceMotion || !fxOn) {
        out.textContent = to.toLocaleString();
        return;
      }
      const t0 = performance.now();
      const step = (now) => {
        const p = clamp((now - t0) / 800, 0, 1);
        out.textContent = Math.round(from + (to - from) * (1 - (1 - p) ** 3)).toLocaleString();
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
  });
}

metricTabs.forEach((tab) =>
  tab.addEventListener("click", () => {
    metric = tab.dataset.metric;
    metricTabs.forEach((t) => {
      const on = t === tab;
      t.classList.toggle("active", on);
      t.setAttribute("aria-selected", String(on));
    });
    setBars(true);
  }),
);

/* ============================================================
   ACHIEVEMENT TABS
============================================================ */

document.addEventListener("click", (event) => {
  const tab = event.target.closest(".su-ach-tab");
  if (!tab) return;
  const root = tab.closest(".su-achievements");
  root.querySelectorAll(".su-ach-tab").forEach((t) => {
    t.classList.toggle("active", t === tab);
    t.setAttribute("aria-selected", String(t === tab));
  });
  root.querySelectorAll("[data-panel]").forEach((panel) => {
    panel.classList.toggle("active", panel.dataset.panel === tab.dataset.tab);
  });
});

/* ============================================================
   3D TILT  (pointer devices only)
============================================================ */

if (canHover && !reduceMotion) {
  let current = null;

  const release = (el) => {
    el.style.transform = "";
    el.classList.remove("is-tilting");
  };

  document.addEventListener("pointermove", (event) => {
    if (!fxOn) return;
    const el = event.target.closest?.("[data-tilt]");
    if (current && current !== el) release(current);
    if (!el || !page.contains(el)) {
      current = null;
      return;
    }
    current = el;
    const r = el.getBoundingClientRect();
    const x = (event.clientX - r.left) / r.width - 0.5;
    const y = (event.clientY - r.top) / r.height - 0.5;
    const max = Number(el.dataset.tilt) || 6;
    el.style.setProperty("--gx", `${(x + 0.5) * 100}%`);
    el.style.setProperty("--gy", `${(y + 0.5) * 100}%`);
    el.style.transform = `perspective(900px) rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg)`;
    el.classList.add("is-tilting");
  });

  document.addEventListener("pointerleave", () => current && release(current));

  hero?.addEventListener("pointermove", (event) => {
    if (!fxOn) return;
    const r = hero.getBoundingClientRect();
    hero.style.setProperty("--hx", ((event.clientX - r.left) / r.width - 0.5).toFixed(3));
    hero.style.setProperty("--hy", ((event.clientY - r.top) / r.height - 0.5).toFixed(3));
  });
}

/* ============================================================
   GALLERY LIGHTBOX
============================================================ */

const box = document.createElement("div");
box.className = "suLightbox";
box.hidden = true;
box.setAttribute("role", "dialog");
box.setAttribute("aria-modal", "true");
box.setAttribute("aria-label", "Photo viewer");
box.innerHTML = `
  <button type="button" class="lb-close" aria-label="Close">&times;</button>
  <button type="button" class="lb-nav prev" aria-label="Previous photo">&lsaquo;</button>
  <figure>
    <div class="lb-frame"><img alt=""><div class="lb-missing">Photo not available</div></div>
    <figcaption></figcaption>
  </figure>
  <button type="button" class="lb-nav next" aria-label="Next photo">&rsaquo;</button>`;
document.body.append(box);

let lbItems = [];
let lbAt = 0;
let lbReturn = null;

function lbShow() {
  const item = lbItems[lbAt];
  const img = box.querySelector("img");
  const missing = box.querySelector(".lb-missing");
  missing.style.display = "none";
  img.style.display = "";
  img.onerror = () => {
    img.style.display = "none";
    missing.style.display = "grid";
  };
  img.src = item.dataset.src;
  img.alt = item.dataset.alt || "";
  box.querySelector("figcaption").textContent = `${item.dataset.title || ""}  (${lbAt + 1} / ${lbItems.length})`;
}

function lbOpen(item) {
  lbItems = [...item.closest(".subunit-gallery-preview").querySelectorAll(".subunit-gallery-item")];
  lbAt = lbItems.indexOf(item);
  lbReturn = item;
  box.hidden = false;
  document.documentElement.classList.add("su-lb-open");
  lbShow();
  box.querySelector(".lb-close").focus();
}

function lbClose() {
  box.hidden = true;
  document.documentElement.classList.remove("su-lb-open");
  lbReturn?.focus();
}

const lbStep = (d) => {
  lbAt = (lbAt + d + lbItems.length) % lbItems.length;
  lbShow();
};

document.addEventListener("click", (event) => {
  const item = event.target.closest(".subunit-gallery-item");
  if (item && page.contains(item)) lbOpen(item);
});
box.addEventListener("click", (event) => {
  if (event.target === box || event.target.closest(".lb-close")) lbClose();
  else if (event.target.closest(".prev")) lbStep(-1);
  else if (event.target.closest(".next")) lbStep(1);
});
document.addEventListener("keydown", (event) => {
  if (box.hidden) return;
  if (event.key === "Escape") lbClose();
  else if (event.key === "ArrowLeft") lbStep(-1);
  else if (event.key === "ArrowRight") lbStep(1);
});

/* ============================================================
   EFFECTS TOGGLE
============================================================ */

function setFx(on) {
  fxOn = on;
  document.body.classList.toggle("su-fx-off", !on);
  fxToggle?.setAttribute("aria-checked", String(on));
  fxToggle?.setAttribute("title", on ? "Turn theme and effects off" : "Turn theme and effects on");

  if (!on) {
    clearHeaderTint();
    document.body.style.removeProperty("--uh");
    document.body.style.removeProperty("--us");
    document.querySelectorAll("[data-tilt]").forEach((el) => {
      el.style.transform = "";
    });
    page.querySelectorAll(".fx-pre").forEach((el) => el.classList.remove("fx-pre"));
  } else {
    page.querySelectorAll("[data-armed]:not(.fx-in)").forEach((el) => {
      if (!reduceMotion && !el.matches(".su-ring, .su-bars, [data-count]")) el.classList.add("fx-pre");
    });
    applyTheme(activeIndex);
  }
  setBars(barsVisible);
}

fxToggle?.addEventListener("click", () => setFx(!fxOn));

/* ============================================================
   START
============================================================ */

// deep link: #unit-C or ?unit=C
const wanted = (
  location.hash.startsWith("#unit-")
    ? decodeURIComponent(location.hash.slice(6))
    : new URLSearchParams(location.search).get("unit") || ""
).toUpperCase();

if (reduceMotion) document.body.classList.add("su-reduce");

setFx(true);
setActive(-1, true);
setBars(false);

if (wanted) {
  const index = unitData.findIndex((u) => u.code.toUpperCase() === wanted);
  if (index >= 0) {
    requestAnimationFrame(() => {
      lockUntil = performance.now() + 600;
      setActive(index, true);
      const y = unitData[index].el.getBoundingClientRect().top + window.scrollY - headerHeight() - navHeight();
      window.scrollTo({ top: Math.max(0, y), behavior: "auto" });
    });
  }
}

onScroll();
setTimeout(moveInk, 60);
document.fonts?.ready?.then(moveInk);