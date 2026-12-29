/* ==========================================================================
   aboutJourney.js
   Turns the About page into a journey. Each chapter has:
     - a palette (CSS, keyed by data-ch)
     - a full-screen scene that fades in behind the page
     - an entry gate between the previous chapter and this one
     - a header tint, so the main header follows the page colour
   Nothing here is random: a chapter always looks the same.
   ========================================================================== */

import { setHeaderTint, clearHeaderTint } from "../component/header.js";
import { buildScene, bindTrailWalker } from "./aboutScenes.js";

const page = document.getElementById("aboutPage");
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer: fine)").matches;

const ICONS = {
  meadow: ["M6 38 L24 8 L42 38Z", "M24 8 V38", "M17 38 L24 26 L31 38"],
  sea: ["M10 34 H38 L33 41 H15Z", "M24 8 V34", "M24 10 L36 30 H24", "M22 14 L12 30 H22"],
  delta: ["M6 30 Q24 44 42 30", "M14 28 Q24 12 34 28", "M24 14 V8", "M6 40 q4 -3 8 0 t8 0 t8 0 t8 0"],
  archive: ["M8 12 H40 V38 H8Z", "M13 17 H35 V30 H13Z", "M13 30 L21 22 L27 28 L31 24 L35 30", "M20 8 L24 12 L28 8"],
  trail: ["M4 40 L18 16 L26 28 L32 20 L44 40Z", "M18 16 V6", "M18 6 L27 9 L18 12"],
  night: ["M30 8 A16 16 0 1 0 40 30 A12 12 0 0 1 30 8Z", "M12 10 V18 M8 14 H16"],
  camp: ["M24 6 C14 18 12 26 18 34 C20 38 28 38 30 34 C36 26 32 18 24 6Z", "M24 24 C20 30 22 34 24 34 C28 34 28 28 24 24Z", "M10 43 H38"],
  blueprint: ["M24 16 A8 8 0 1 0 24 32 A8 8 0 1 0 24 16Z", "M24 6 V12 M24 36 V42 M6 24 H12 M36 24 H42 M11 11 L15 15 M33 33 L37 37 M37 11 L33 15 M15 33 L11 37"],
  sunrise: ["M6 34 H42", "M14 34 A10 10 0 0 1 34 34", "M24 10 V16 M10 18 L14 22 M38 18 L34 22 M4 28 H10 M38 28 H44"],
  seeds: ["M24 42 V22", "M24 28 C14 28 10 20 10 14 C20 14 24 20 24 28Z", "M24 24 C32 24 38 18 38 10 C28 10 24 16 24 24Z"],
  dawn: ["M24 6 A18 18 0 1 0 24.01 6Z", "M24 12 L29 24 L24 36 L19 24Z"],
};

/* palette = the data-ch name, scene = which drawing to show,
   before = what the gate sits in front of (null: the page start). */
const CHAPTERS = [
  { id: "dawn", pal: "dawn", scene: "dawn", label: "Trailhead", sub: "Where our story begins", hue: [155, 42], marker: "#aboutHero" },
  { id: "meadow", pal: "meadow", scene: "meadow", label: "The Meadow", sub: "What Scouting is", hue: [105, 46], before: "#understandingScouting" },
  { id: "sea", pal: "sea", scene: "sea", label: "The Voyage", sub: "Scouting around the world", hue: [200, 34], before: "#scoutHistory" },
  { id: "delta", pal: "delta", scene: "delta", label: "The Delta", sub: "Scouting in Bangladesh", hue: [148, 4], before: "#bangladeshScoutHistory" },
  { id: "archive", pal: "archive", scene: "archive", label: "The Archive", sub: "The story of our own group", hue: [34, 18], before: "#dpiRoverHistory" },
  { id: "trail", pal: "trail", scene: "trail", label: "The Trail", sub: "The Rover programme", hue: [18, 44], before: "#roverProgramme" },
  { id: "night", pal: "night", scene: "night", label: "The Night Sky", sub: "Promise, law and principles", hue: [255, 46], before: "#scoutValues" },
  { id: "camp", pal: "camp", scene: "camp", label: "The Campfire", sub: "Cubs, Scouts and Rovers", hue: [10, 38], before: "#scoutSections" },
  { id: "blueprint", pal: "blueprint", scene: "blueprint", label: "The Blueprint", sub: "How our group is built", hue: [214, 188], before: "#dpiOrganization" },
  { id: "sunrise", pal: "sunrise", scene: "sunrise", label: "The Horizon", sub: "Mission and vision", hue: [334, 40], before: "#ourMission" },
  { id: "seeds", pal: "seeds", scene: "seeds", label: "The Seeds", sub: "Our impact", hue: [170, 84], before: "#roverImpact" },
  { id: "home", pal: "dawn", scene: "dawn", label: "Back at Camp", sub: "The journey continues", hue: [155, 42], before: "#aboutClosing" },
];

function hslHex(h, s, l) {
  s /= 100;
  l /= 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const c = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return `#${[c(0), c(8), c(4)].map((v) => Math.round(v * 255).toString(16).padStart(2, "0")).join("")}`;
}

function init() {
  const stage = document.createElement("div");
  stage.className = "jyStage";
  stage.setAttribute("aria-hidden", "true");
  document.body.prepend(stage);

  /* scenes, one per drawing */
  const scenes = {};
  const seen = new Set();
  const unbind = {};
  CHAPTERS.forEach((c) => {
    if (seen.has(c.scene)) return;
    seen.add(c.scene);
    const el = document.createElement("div");
    el.className = "jyScene";
    el.dataset.ch = c.pal;
    el.dataset.scene = c.scene;
    el.innerHTML = buildScene(c.scene);
    stage.appendChild(el);
    scenes[c.scene] = el;
    if (c.scene === "trail") unbind.trail = bindTrailWalker(el);
  });

  /* gates */
  CHAPTERS.forEach((c, i) => {
    if (!c.before) {
      c.el = document.querySelector(c.marker);
      return;
    }
    const target = document.querySelector(c.before);
    if (!target) return;
    const gate = document.createElement("div");
    gate.className = "jyGate";
    gate.dataset.ch = c.pal;
    gate.id = `journey-${c.id}`;
    gate.setAttribute("aria-hidden", "true");
    gate.innerHTML = `
      <span class="jyGateBig">${String(i + 1).padStart(2, "0")}</span>
      <span class="jyGateChip">Chapter ${String(i + 1).padStart(2, "0")} <i>of ${CHAPTERS.length}</i></span>
      <p class="jyGateTitle">${c.label}</p>
      <p class="jyGateSub">${c.sub}</p>
      <svg class="jyGatePath" viewBox="0 0 1200 56" preserveAspectRatio="none">
        <path d="M0 30 C200 -6 320 60 540 28 S880 4 1200 34"/>
        <path class="gpDraw" pathLength="1" d="M0 30 C200 -6 320 60 540 28 S880 4 1200 34"/>
      </svg>
      <div class="jyGateEmblem"><svg viewBox="0 0 48 48">${(ICONS[c.id] || ICONS.dawn)
        .map((d) => `<path pathLength="1" d="${d}"/>`)
        .join("")}</svg></div>`;
    target.before(gate);
    c.el = gate;
  });
  const chapters = CHAPTERS.filter((c) => c.el);

  /* gates fade in */
  const gateIO = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add("in")),
    { threshold: 0.25 },
  );
  document.querySelectorAll(".jyGate").forEach((g) => gateIO.observe(g));

  /* trail HUD on the right */
  const hud = document.createElement("nav");
  hud.className = "jyTrail";
  hud.setAttribute("aria-label", "Journey chapters");
  hud.dataset.ch = "dawn";
  hud.innerHTML = `<ol>${chapters
    .map((c, i) => `<li><a href="#" data-i="${i}" data-label="${String(i + 1).padStart(2, "0")} · ${c.label}" aria-label="${c.label}"></a></li>`)
    .join("")}</ol>`;
  document.body.appendChild(hud);
  const hudLinks = [...hud.querySelectorAll("a")];
  hud.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a) return;
    e.preventDefault();
    const c = chapters[Number(a.dataset.i)];
    const y = c.el.getBoundingClientRect().top + window.scrollY - (c.id === "dawn" ? 0 : 20);
    window.scrollTo({ top: Math.max(0, y), behavior: reduce ? "auto" : "smooth" });
  });

  /* chapter toast */
  const toast = document.createElement("div");
  toast.className = "jyToast";
  toast.setAttribute("role", "status");
  toast.dataset.ch = "dawn";
  document.body.appendChild(toast);
  let toastTimer = 0;
  const showToast = (c, i) => {
    toast.dataset.ch = c.pal;
    toast.innerHTML = `<b>${String(i + 1).padStart(2, "0")}</b>${c.label} <span>${c.sub}</span>`;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  };

  const nav = document.getElementById("aboutSectionNav");
  const top = document.getElementById("aboutBackToTop");
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const themed = [nav, top, hud].filter(Boolean);

  let active = -1;
  function activate(i, announce) {
    if (i === active) return;
    active = i;
    const c = chapters[i];
    page.dataset.now = c.id;
    const hnav = document.querySelector(".historyChapterNav");
    if (hnav && ["sea", "delta", "archive"].includes(c.pal)) hnav.dataset.ch = c.pal;
    themed.forEach((n) => (n.dataset.ch = c.pal));
    Object.entries(scenes).forEach(([k, el]) => el.classList.toggle("is-on", k === c.scene));
    hudLinks.forEach((a, n) => (n === i ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));

    const [h, h2] = c.hue;
    setHeaderTint({ h, s: 54, h2, hiL: hslHex(h2, 72, 29), hiD: hslHex(h2, 82, 68) });
    if (themeMeta) themeMeta.content = hslHex(h, 55, 18);
    if (announce) showToast(c, i);
  }

  /* one frame of scroll work */
  let px = 0;
  let py = 0;
  let queued = false;
  let on = true;
  function frame() {
    queued = false;
    if (!on) return;
    const vh = window.innerHeight;
    const line = vh * 0.45;
    const tops = chapters.map((c) => c.el.getBoundingClientRect().top);

    let idx = 0;
    for (let i = 0; i < tops.length; i++) if (tops[i] <= line) idx = i;
    activate(idx, started);

    const end = idx + 1 < tops.length ? tops[idx + 1] : document.documentElement.scrollHeight - window.scrollY;
    const span = Math.max(end - tops[idx], 1);
    const cp = Math.min(1, Math.max(0, (line - tops[idx]) / span));
    const max = document.documentElement.scrollHeight - vh;
    const tp = max > 0 ? Math.min(1, window.scrollY / max) : 0;

    stage.style.setProperty("--cp", cp.toFixed(4));
    hud.style.setProperty("--tp", tp.toFixed(4));
    if (chapters[idx].id === "trail") unbind.trail?.(cp);

    document.querySelectorAll(".jyGate").forEach((g) => {
      const r = g.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      g.style.setProperty("--gp", Math.max(-1, Math.min(1, r.top / vh)).toFixed(3));
    });
  }
  const request = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(frame);
    }
  };

  let started = false;
  frame();
  setTimeout(() => (started = true), 900);
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request, { passive: true });

  if (finePointer && !reduce) {
    window.addEventListener(
      "pointermove",
      (e) => {
        px = (e.clientX / window.innerWidth - 0.5) * 2;
        py = (e.clientY / window.innerHeight - 0.5) * 2;
        stage.style.setProperty("--px", px.toFixed(3));
        stage.style.setProperty("--py", py.toFixed(3));
      },
      { passive: true },
    );
  }

  /* switch in the contents nav: turns the chapter theme off and on */
  const bar = document.querySelector(".aboutNavContainer");
  if (bar) {
    const sw = document.createElement("button");
    sw.type = "button";
    sw.className = "jyToggle";
    sw.setAttribute("role", "switch");
    sw.setAttribute("aria-checked", "true");
    sw.setAttribute("aria-label", "Chapter theme");
    sw.innerHTML = '<span class="jyToggleTrack"><i></i></span><span class="jyToggleLabel">Theme</span>';
    bar.appendChild(sw);
    sw.addEventListener("click", () => {
      on = !on;
      sw.setAttribute("aria-checked", String(on));
      document.documentElement.classList.toggle("jy-off", !on);
      if (!on) {
        document.querySelectorAll("[data-ch]").forEach((n) => {
          n.dataset.chOff = n.dataset.ch;
          delete n.dataset.ch;
        });
        toast.classList.remove("show");
        clearHeaderTint();
      } else {
        document.querySelectorAll("[data-ch-off]").forEach((n) => {
          n.dataset.ch = n.dataset.chOff;
          delete n.dataset.chOff;
        });
        active = -1;
        frame();
      }
    });
  }

  document.getElementById("aboutRestart")?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  });
}

if (page) init();
