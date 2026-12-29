/* ==========================================================================
   Polls and suggestions — theme: a simple campfire meeting.
   By day a ballot paper flies to the box; at night an ember flies to the fire.
   ========================================================================== */
import { setHeaderTint, clearHeaderTint } from "../component/header.js";

const root = document.documentElement;
const body = document.body;
const still = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches ||
  body.classList.contains("pg-plain");
let seed = 5;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const many = (n, make) => Array.from({ length: n }, (_, i) => make(i)).join("");
const svg = (cls, box, inner, fit = "xMidYMax meet") =>
  `<svg class="${cls}" viewBox="${box}" preserveAspectRatio="${fit}">${inner}</svg>`;

const sitter = (cls, colour) =>
  svg(
    `sitter ${cls}`,
    "0 0 50 66",
    `<circle class="skin" cx="25" cy="12" r="9"/><path class="hat" d="M12 9h26l-5-3-3-5H20l-3 5Z"/><path fill="${colour}" d="M11 52q0-30 14-30t14 30Z"/><path class="leg" d="M14 52h28v12"/>`,
  );
const pine = (cls) =>
  svg(
    `pine ${cls}`,
    "0 0 60 110",
    `<path class="trunk" d="M26 88h8v22h-8Z"/><path class="leaf" d="M30 2 50 36H40L56 64H43L60 94H0L17 64H4L20 36H10Z"/>`,
  );

const world = document.createElement("div");
world.className = "pgWorld";
world.setAttribute("aria-hidden", "true");
world.innerHTML =
  `<i class="sky day"></i><i class="sky night"></i>` +
  `<div class="stars">${many(60, () => `<i style="--x:${(rnd() * 100).toFixed(1)}%;--y:${(rnd() * 65).toFixed(1)}%;--d:${(rnd() * 4).toFixed(2)}s"></i>`)}</div>` +
  `<i class="orb"></i><i class="cloud c1"></i><i class="cloud c2"></i>` +
  svg(
    "hills far",
    "0 0 1000 200",
    '<path d="M0 200V110q130-90 270-20t260-30 250 20 220-30v150Z"/>',
    "none",
  ) +
  svg(
    "hills near",
    "0 0 1000 200",
    '<path d="M0 200V150q180-50 360-10t360-16 280 10v66Z"/>',
    "none",
  ) +
  pine("p1") +
  pine("p2") +
  pine("p3") +
  pine("p4") +
  `<div class="meet">` +
  sitter("a", "#c4553a") +
  sitter("b", "#2f6f9d") +
  `<div class="fire"><i class="glow"></i>${svg("", "0 0 80 80", `<g class="flames"><path class="f1" d="M40 6c4 18 22 24 18 46-2 12-10 16-18 16s-18-6-18-18c0-14 14-20 18-44Z"/><path class="f2" d="M40 30c3 10 12 14 10 26-1 8-5 11-10 11s-10-4-10-11c0-9 8-13 10-26Z"/></g><path class="log" d="m12 68 56 8M68 68 12 76"/>`)}</div>` +
  sitter("c", "#3f7a45") +
  sitter("d", "#8a5ab0") +
  `</div>` +
  svg(
    "box",
    "0 0 90 74",
    '<path class="side" d="M8 24h74v48H8Z"/><path class="lid" d="M2 14h86v14H2Z"/><path class="slot" d="M28 20h34"/><path class="mark" d="M45 38v24M33 50h24"/>',
  );
body.prepend(world);
body.classList.add("pg-theme");

/* ---------- header colour follows light or dark and the tab ---------- */
let tab = "polls";
function tint() {
  if (body.classList.contains("pg-plain")) return clearHeaderTint();
  setHeaderTint(
    tab === "polls"
      ? { h: 22, s: 60, h2: 250, hiL: "#a5481a", hiD: "#ffb866" }
      : { h: 34, s: 45, h2: 140, hiL: "#7a5320", hiD: "#e8c48a" },
  );
}
document.addEventListener("pg:tab", (e) => {
  tab = e.detail.name;
  body.classList.toggle("pg-ideas", tab === "ideas");
  tint();
});

/* ---------- theme on / off ---------- */
const toggle = document.getElementById("pgSwitch");
toggle.addEventListener("click", () => {
  const plain = body.classList.toggle("pg-plain");
  toggle.setAttribute("aria-checked", String(!plain));
  tint();
});

/* ---------- a vote travels to the fire (night) or the ballot box (day) ---------- */
let votes = 0;
document.addEventListener("pg:vote", (e) => {
  votes += 1;
  world.style.setProperty("--grow", Math.min(1 + votes * 0.14, 1.7).toFixed(2));
  if (still()) return;
  const night = root.dataset.theme === "dark";
  const target = world
    .querySelector(night ? ".fire" : ".box")
    .getBoundingClientRect();
  const { from } = e.detail;
  const bit = document.createElement("i");
  bit.className = night ? "pgEmber" : "pgPaper";
  document.body.append(bit);
  const x0 = from.left + from.width / 2;
  const y0 = from.top + from.height / 2;
  const x1 = target.left + target.width / 2;
  const y1 = target.top + target.height * (night ? 0.55 : 0.2);
  bit.animate(
    [
      { transform: `translate(${x0}px, ${y0}px) scale(1.4) rotate(0)` },
      {
        transform: `translate(${(x0 + x1) / 2}px, ${Math.min(y0, y1) - 140}px) scale(1.1) rotate(200deg)`,
        offset: 0.5,
      },
      { transform: `translate(${x1}px, ${y1}px) scale(0.4) rotate(420deg)` },
    ],
    { duration: 1100, easing: "ease-in-out" },
  ).onfinish = () => {
    bit.remove();
    world.classList.remove("hit");
    void world.offsetWidth;
    world.classList.add("hit");
  };
});

/* ---------- cards rise into view ---------- */
const seen = new IntersectionObserver(
  (entries) =>
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in");
      seen.unobserve(entry.target);
    }),
  { rootMargin: "0px 0px -5% 0px" },
);
const watch = () =>
  document
    .querySelectorAll(".pgReveal:not(.in)")
    .forEach((el) => seen.observe(el));
document.addEventListener("pg:cards", watch);

/* ---------- tilt, and gentle depth while scrolling ---------- */
if (matchMedia("(pointer: fine)").matches) {
  const page = document.getElementById("pollsPage");
  let held;
  const level = () => {
    held?.style.removeProperty("--rx");
    held?.style.removeProperty("--ry");
  };
  page.addEventListener("pointermove", (e) => {
    const card = still() ? null : e.target.closest("article.pgCard");
    if (card !== held) level();
    held = card;
    // keep it steady while someone is typing in it
    if (!card || card.contains(document.activeElement)) return level();
    const box = card.getBoundingClientRect();
    card.style.setProperty(
      "--ry",
      `${(((e.clientX - box.left) / box.width - 0.5) * 7).toFixed(2)}deg`,
    );
    card.style.setProperty(
      "--rx",
      `${((0.5 - (e.clientY - box.top) / box.height) * 6).toFixed(2)}deg`,
    );
  });
  page.addEventListener("pointerleave", level);
}
let queued = false;
addEventListener(
  "scroll",
  () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      const room = root.scrollHeight - innerHeight;
      world.style.setProperty(
        "--s",
        still() || room <= 0 ? 0 : (scrollY / room).toFixed(3),
      );
    });
  },
  { passive: true },
);
