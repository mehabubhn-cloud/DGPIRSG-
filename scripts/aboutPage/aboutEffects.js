/* ==========================================================================
   aboutEffects.js
   Motion layer for the About page: nav placement, 3D tilt with glare,
   staggered card entrances, timeline progress, hero compass, magnetic
   buttons. Pure enhancement: the page works without it.
   ========================================================================== */

const page = document.getElementById("aboutPage");
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = window.matchMedia("(pointer: fine)").matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- nav sits under the (shrinking) header ---------- */
function placeNav() {
  const header = $("#mainHeader");
  const nav = $("#aboutSectionNav");
  const update = () => {
    const bottom = header ? header.getBoundingClientRect().bottom : 0;
    const gap = window.innerWidth < 768 ? 0 : 8;
    page.style.setProperty("--about-nav-top", `${Math.max(Math.round(bottom), 0) + gap}px`);
    if (nav) page.style.setProperty("--about-nav-h", `${nav.offsetHeight}px`);
  };
  update();
  window.addEventListener("resize", update, { passive: true });
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("load", update);
  if (header && "ResizeObserver" in window) new ResizeObserver(update).observe(header);
  header?.addEventListener("transitionend", update);
}

/* ---------- hero title: words rise one by one ---------- */
function splitHeroTitle() {
  const h1 = $(".aboutHeroContent h1");
  if (!h1 || reduce) return;
  let n = 0;
  const walk = (node) => {
    [...node.childNodes].forEach((c) => {
      if (c.nodeType === 3) {
        const frag = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach((part) => {
          if (!part.trim()) return frag.append(part);
          const w = document.createElement("span");
          w.className = "heroWord";
          w.style.setProperty("--w", n++);
          w.textContent = part;
          frag.append(w);
        });
        c.replaceWith(frag);
      } else if (c.nodeType === 1) walk(c);
    });
  };
  walk(h1);
  h1.classList.add("is-split");
}

/* ---------- cards in a grid arrive one after another ---------- */
const GRIDS = [
  ".aboutSubunitGrid", ".scoutMethodGrid", ".scoutingMythGrid", ".roverJourneyTimeline",
  ".roverProgrammeGrid", ".responsibilitiesGrid", ".scoutLawGrid", ".scoutPrinciplesGrid",
  ".valuesExamplesGrid", ".scoutSectionCards", ".comparisonGrid", "#dpiGroupLeadershipGrid",
  "#dpiOrganizationSubunitGrid", "#coreValuesGrid", "#roverImpactActivityGrid",
  ".worldScoutingOrganization", ".bangladeshScoutOrganizationVisual", ".worldScoutGallery",
  ".bangladeshScoutGallery", ".dpiHistoryGallery", ".roverImpactGallery", ".dpiHistorySubunits",
  ".dpiHistoryAchievements", ".missionVisionStatements", ".aboutHeroStatistics",
];

function setupStagger() {
  const items = [];
  GRIDS.forEach((sel) =>
    $$(sel).forEach((grid) =>
      [...grid.children].forEach((child, i) => {
        child.setAttribute("data-jy-item", "");
        child.style.setProperty("--i", Math.min(i, 8));
        items.push(child);
      }),
    ),
  );
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach((n) => n.classList.add("is-in"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      }),
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
  );
  items.forEach((n) => io.observe(n));
  document.documentElement.classList.add("jy-stagger");
}

/* ---------- timelines fill as you read, dots light up ---------- */
function setupTimelines() {
  const lines = $$(".worldScoutTimeline, .bangladeshScoutTimeline");
  if (!lines.length) return;
  lines.forEach((tl) => {
    const fill = document.createElement("span");
    fill.className = "jyTlFill";
    fill.setAttribute("aria-hidden", "true");
    tl.append(fill);
  });
  let queued = false;
  const run = () => {
    queued = false;
    const y = window.innerHeight * 0.58;
    lines.forEach((tl) => {
      const r = tl.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (y - r.top) / r.height));
      tl.style.setProperty("--tl", p.toFixed(3));
      $$(".historyTimelineItem", tl).forEach((it) => it.classList.toggle("is-passed", it.getBoundingClientRect().top < y));
    });
  };
  const req = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(run);
    }
  };
  window.addEventListener("scroll", req, { passive: true });
  window.addEventListener("resize", req, { passive: true });
  run();
}

/* ---------- 3D tilt with a moving glare ---------- */
const TILT = {
  ".aboutSubunitCard": 7, ".aboutStatCard": 6, ".methodPillar": 8, ".mythFlip": 6,
  ".journeyStageCard": 6, ".programmeActivityCard": 6, ".principleCard": 8,
  ".valueExampleItem": 7, ".scoutSectionCard": 5, ".comparisonColumn": 5,
  ".leaderProfileCard": 8, ".orgTierCard": 7, ".coreValueCard": 9,
  ".missionStatementCard": 6, ".archiveGalleryCard": 7, ".responsibilityItem": 4,
  ".scoutLawItem": 5, ".archivalPlate": 7, ".scoutingIntroduction": 2, ".aboutHeroContainer": 2,
  ".roverProgrammeIntroduction": 2, ".roverMissionIntroduction": 2, ".spiceDetail": 4,
  ".ageCard": 4,
};
const TILT_SEL = Object.keys(TILT).join(",");

function setupTilt() {
  let cur = null;
  const glare = (el) => {
    if (el.querySelector(":scope > .jyGlare")) return;
    if (getComputedStyle(el).position === "static") el.style.position = "relative";
    const g = document.createElement("span");
    g.className = "jyGlare";
    g.setAttribute("aria-hidden", "true");
    el.append(g);
  };
  const reset = (el) => {
    el.classList.remove("is-tilting");
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };
  document.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    const el = e.target.closest?.(TILT_SEL);
    if (cur && cur !== el) reset(cur);
    cur = el || null;
    if (!el) return;
    if (!el.classList.contains("jyTilt")) {
      el.classList.add("jyTilt");
      glare(el);
    }
    const max = Object.entries(TILT).find(([s]) => el.matches(s))[1];
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.classList.add("is-tilting");
    el.style.setProperty("--ry", `${((x - 0.5) * 2 * max).toFixed(2)}deg`);
    el.style.setProperty("--rx", `${((0.5 - y) * 2 * max).toFixed(2)}deg`);
    el.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
  });
  document.addEventListener("pointerleave", () => cur && reset(cur), true);
  window.addEventListener("blur", () => cur && reset(cur));
}

/* ---------- hero: compass needle follows the pointer ---------- */
function setupHeroCompass() {
  const hero = $("#aboutHero");
  const needle = $(".heroNeedle");
  const svg = $(".heroCompassIllustration");
  if (!hero || !needle || !svg) return;
  const visual = $("#aboutHeroSvg");
  hero.addEventListener("pointermove", (e) => {
    const r = needle.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const a = (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI + 90;
    needle.style.setProperty("--na", `${a.toFixed(1)}deg`);
    const vr = visual.getBoundingClientRect();
    visual.style.setProperty("--hx", (((e.clientX - vr.left) / vr.width - 0.5) * 2).toFixed(3));
    visual.style.setProperty("--hy", (((e.clientY - vr.top) / vr.height - 0.5) * 2).toFixed(3));
  });
  hero.addEventListener("pointerleave", () => {
    needle.style.setProperty("--na", "0deg");
    visual.style.setProperty("--hx", "0");
    visual.style.setProperty("--hy", "0");
  });
}

/* ---------- buttons lean toward the pointer ---------- */
function setupMagnetic() {
  $$(".about-page .btn, .historyChapterChip").forEach((b) => {
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      b.style.setProperty("--bx", `${((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1)}px`);
      b.style.setProperty("--by", `${((e.clientY - r.top - r.height / 2) * 0.28).toFixed(1)}px`);
    });
    b.addEventListener("pointerleave", () => {
      b.style.setProperty("--bx", "0px");
      b.style.setProperty("--by", "0px");
    });
  });
}

if (page) {
  placeNav();
  splitHeroTitle();
  setupStagger();
  setupTimelines();
  if (!reduce && fine) {
    setupTilt();
    setupHeroCompass();
    setupMagnetic();
  }
}

