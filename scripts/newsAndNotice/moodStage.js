/* moodStage.js - gives each detail page its own permanent look.
   A notice's mood comes from its priority/status, a news story's from its
   category. Adds a fixed animated SVG backdrop, re-tints the page tokens
   (via CSS, see moodStage.css) and tints the shared header.               */
import { setHeaderTint, clearHeaderTint } from "../component/header.js";

export const MOODS = {
  /* notices */
  urgent: { h: 4, s: 78, label: "Urgent notice" },
  high: { h: 38, s: 74, label: "High priority" },
  normal: { h: 150, s: 58, label: "Notice" },
  low: { h: 205, s: 52, label: "Information" },
  cancelled: { h: 220, s: 12, label: "Cancelled" },
  archive: { h: 32, s: 34, label: "Archived" },
  /* news */
  camp: { h: 252, s: 60, label: "Camp story" },
  service: { h: 138, s: 56, label: "Service story" },
  competition: { h: 18, s: 78, label: "Competition" },
  training: { h: 198, s: 62, label: "Training" },
  campus: { h: 214, s: 56, label: "Campus" },
  achievement: { h: 44, s: 80, label: "Achievement" },
  general: { h: 168, s: 52, label: "News" },
};

export function moodForNotice(n) {
  const st = n.publication?.status;
  if (st === "CANCELLED" || n.event?.eventStatus === "CANCELLED")
    return "cancelled";
  if (st === "ARCHIVED") return "archive";
  return { URGENT: "urgent", HIGH: "high", LOW: "low" }[n.priority] || "normal";
}
export const moodForNews = (n) => (MOODS[n.category] ? n.category : "general");

/* ---------- tiny scene builders ---------- */
let seed = 7;
const rnd = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const layer = (d, c) => `<path class="${c}" d="${d}"/>`;
const hills = () =>
  layer("M0 900V640Q260 560 520 630T1040 600T1600 640V900Z", "m1") +
  layer("M0 900V730Q300 660 600 720T1180 700T1600 740V900Z", "m2") +
  layer("M0 900V800Q380 760 800 800T1600 790V900Z", "m3");
const stars = (n) =>
  rep(
    n,
    (i) =>
      `<circle class="star" style="--i:${i}" cx="${rnd() * 1600}" cy="${rnd() * 520}" r="${0.8 + rnd() * 1.8}"/>`,
  );
const rise = (n, shape) =>
  rep(
    n,
    (i) =>
      `<g class="rise" style="--x:${rnd() * 1600}px;--d:${(8 + rnd() * 10).toFixed(1)}s;--dl:${(-rnd() * 14).toFixed(1)}s">${shape(i)}</g>`,
  );
const fall = (n, shape) =>
  rep(
    n,
    (i) =>
      `<g class="fall" style="--x:${rnd() * 1600}px;--d:${(7 + rnd() * 9).toFixed(1)}s;--dl:${(-rnd() * 14).toFixed(1)}s;--r:${(rnd() * 360) | 0}deg">${shape(i)}</g>`,
  );
const clouds = (n) =>
  rep(
    n,
    (i) =>
      `<g class="drift" style="--y:${60 + rnd() * 300}px;--d:${70 + rnd() * 60}s;--dl:${-rnd() * 90}s"><ellipse rx="90" ry="24" class="mw"/><ellipse cx="-34" cy="-14" rx="42" ry="26" class="mw"/><ellipse cx="30" cy="-18" rx="48" ry="30" class="mw"/></g>`,
  );
const rays = (n, cx, cy) =>
  `<g class="spin" style="transform-origin:${cx}px ${cy}px">${rep(n, (i) => {
    const a = (i / n) * 6.283;
    return `<path class="mray" d="M${cx} ${cy}L${cx + Math.cos(a - 0.05) * 1400} ${cy + Math.sin(a - 0.05) * 1400}L${cx + Math.cos(a + 0.05) * 1400} ${cy + Math.sin(a + 0.05) * 1400}Z"/>`;
  })}</g>`;
const skyline = () =>
  rep(11, (i) => {
    const w = 90 + rnd() * 70,
      h = 160 + rnd() * 280,
      x = i * 150;
    return (
      `<rect class="m${(i % 2) + 1}" x="${x}" y="${800 - h}" width="${w}" height="${h + 100}"/>` +
      rep(
        Math.floor(h / 50),
        (k) =>
          `<rect class="win" style="--i:${i + k}" x="${x + 14}" y="${820 - h + k * 46}" width="14" height="20"/><rect class="win" style="--i:${i * 2 + k}" x="${x + w - 30}" y="${820 - h + k * 46}" width="14" height="20"/>`,
      )
    );
  });
const rings = (cx, cy, n) =>
  rep(
    n,
    (i) =>
      `<circle class="ring" style="--i:${i}" cx="${cx}" cy="${cy}" r="60"/>`,
  );
const waves = () =>
  rep(
    3,
    (i) =>
      `<path class="wave m${i + 1}" style="--i:${i}" d="M-200 ${700 + i * 55}q100-34 200 0t200 0t200 0t200 0t200 0t200 0t200 0t200 0t200 0t200 0V900H-200Z"/>`,
  );
const plane = `<path class="mw" d="M0 0 120-52 70 40 52 8 28 52 24-12Z"/>`;
const triangle = `<path class="ma" d="M0-26 24 16H-24Z" opacity=".5"/>`;
const heart = `<path class="ma" d="M0 8C-22-14-8-30 0-18 8-30 22-14 0 8Z" opacity=".55"/>`;
const leaf = `<path class="ma" d="M0 0q16-22 0-34-16 12 0 34z" opacity=".5"/>`;
const spark = `<circle class="ma" r="3.2" opacity=".85"/>`;
const conf = (i) => `<rect class="c${i % 4}" width="9" height="15" rx="2"/>`;
const drop = `<rect class="mw" width="2" height="34" opacity=".55" transform="rotate(14)"/>`;
const mote = `<circle class="mw" r="2.4" opacity=".5"/>`;

const SCENES = {
  urgent: () =>
    `<rect class="hazard" width="1600" height="26"/>${rings(1250, 250, 4)}<circle class="ma" cx="1250" cy="250" r="24"/>${rise(12, () => triangle)}${hills()}`,
  high: () =>
    rays(14, 1240, 220) +
    `<circle class="ma" cx="1240" cy="220" r="64"/>${rise(26, () => spark)}${hills()}`,
  normal: () =>
    `<circle class="ma" cx="1260" cy="190" r="62" opacity=".85"/>${clouds(4)}${hills()}${fall(10, () => leaf)}`,
  low: () =>
    `<circle class="ma" cx="1230" cy="200" r="54" opacity=".7"/>${clouds(5)}${waves()}`,
  cancelled: () =>
    `${fall(46, () => drop)}<g opacity=".35"><circle class="mw" cx="1240" cy="250" r="90" fill="none" stroke-width="10" stroke="currentColor"/><path d="M1176 186 1304 314" stroke="currentColor" stroke-width="10"/></g>${hills()}`,
  archive: () =>
    `${rise(24, () => mote)}<g opacity=".25">${rep(5, (i) => `<rect class="m${(i % 3) + 1}" x="${900 + i * 18}" y="${140 + i * 14}" width="420" height="300" rx="8" transform="rotate(${-6 + i * 3} 1100 300)"/>`)}</g>${hills()}`,
  camp: () =>
    stars(70) +
    `<circle class="ma" cx="1280" cy="150" r="52"/>${hills()}<path class="m3" d="M900 800 1020 600 1140 800Z"/><path class="m2" d="M1060 800 1170 640 1280 800Z"/>${rise(10, () => `<circle class="ma" r="3"/>`)}`,
  service: () =>
    `<circle class="ma" cx="1240" cy="190" r="58" opacity=".85"/>${clouds(3)}${hills()}${rise(12, () => heart)}${fall(8, () => leaf)}`,
  competition: () =>
    fall(60, conf) +
    hills() +
    `<path class="ma" d="M1180 260h150v70c0 50-34 80-75 80s-75-30-75-80z" opacity=".85"/><rect class="ma" x="1235" y="404" width="40" height="46"/><rect class="ma" x="1200" y="450" width="110" height="24" rx="6"/>`,
  training: () =>
    `<g class="spin slow" style="transform-origin:1240px 270px"><circle class="cmp" cx="1240" cy="270" r="170"/>${rep(
      24,
      (i) => {
        const a = (i / 24) * 6.283;
        return `<line class="cmp" x1="${1240 + Math.cos(a) * 170}" y1="${270 + Math.sin(a) * 170}" x2="${1240 + Math.cos(a) * 146}" y2="${270 + Math.sin(a) * 146}"/>`;
      },
    )}<path class="ma" d="M1240 110 1262 270 1240 430 1218 270Z"/></g>${waves()}`,
  campus: () =>
    `<circle class="ma" cx="1260" cy="170" r="52" opacity=".85"/>${clouds(3)}${skyline()}<rect class="mw" x="1380" y="470" width="4" height="120"/><path class="ma flag" d="M1384 472h70l-16 20 16 20h-70z"/>`,
  achievement: () =>
    rays(18, 1240, 260) +
    `<circle class="ma" cx="1240" cy="260" r="90"/><circle class="mw" cx="1240" cy="260" r="66" opacity=".35"/>${rise(30, () => spark)}${hills()}`,
  general: () => clouds(5) + `<g class="fly">${plane}</g>` + hills(),
};

export function initMoodStage(moodKey) {
  const mood = MOODS[moodKey] || MOODS.normal;
  const root = document.documentElement;
  const page = document.querySelector("[data-mood-page]");
  document.body.dataset.mood = moodKey;
  page?.classList.add("mood-on");
  [document.body].forEach((el) => {
    el.style.setProperty("--mh", mood.h);
    el.style.setProperty("--ms", mood.s + "%");
  });

  seed = [...moodKey].reduce((a, c) => a + c.charCodeAt(0), 7);
  const stage = document.createElement("div");
  stage.className = "moodStage";
  stage.setAttribute("aria-hidden", "true");
  stage.innerHTML = `<div class="moodSky"></div><svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">${(SCENES[moodKey] || SCENES.normal)()}</svg><div class="moodShade"></div>`;
  document.body.prepend(stage);

  /* header follows the mood */
  const hex = (h, s, l) => {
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
  };
  setHeaderTint({
    h: mood.h,
    s: Math.max(mood.s, 30),
    h2: mood.h + 24,
    hiL: hex(mood.h, Math.max(mood.s, 40), 36),
    hiD: hex(mood.h, Math.max(mood.s, 40), 68),
  });

  return {
    mood,
    destroy() {
      stage.remove();
      clearHeaderTint();
      page?.classList.remove("mood-on");
    },
  };
}
