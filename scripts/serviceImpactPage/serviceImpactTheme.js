/* ==========================================================================
   Service Impact — theme. Every section has one layer made the same way:
   sky colours, a background drawing, a top drawing and floating shapes.
   ========================================================================== */
import { setHeaderTint, clearHeaderTint } from "../component/header.js";
import { services, artUrl } from "./serviceImpact.js";
import { ART } from "./serviceArt.js";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/* fixed places, so a new service is laid out like all the others */
const FLOATS = [
  { x: 5, y: 26, s: 54, d: 7 },
  { x: 90, y: 40, s: 40, d: 9 },
  { x: 11, y: 62, s: 34, d: 8 },
  { x: 84, y: 68, s: 52, d: 10 },
  { x: 93, y: 18, s: 26, d: 6 },
];

const themes = [
  { id: "hero", sky: ["#e9e2d4", "#cdbfa6"], hue: 40, art: ART.before },
  ...services.map((s) => ({
    id: s.id,
    sky: s.theme.sky,
    hue: s.theme.hue,
    art: s.art,
  })),
  { id: "join", sky: ["#bfe6f7", "#e9f8dd"], hue: 140, art: ART.after },
];

const world = document.createElement("div");
world.className = "siWorld";
world.setAttribute("aria-hidden", "true");
const layers = new Map(
  themes.map((t) => {
    const layer = document.createElement("div");
    layer.className = "siLayer";
    layer.style.setProperty("--a", t.sky[0]);
    layer.style.setProperty("--b", t.sky[1]);
    const add = (cls, src) => {
      if (!src) return null;
      const img = document.createElement("img");
      img.className = cls;
      img.alt = "";
      img.src = src;
      img.addEventListener("error", () => img.remove());
      layer.append(img);
      return img;
    };
    const ground = artUrl(t.art.background);
    if (ground) {
      const strip = document.createElement("div");
      strip.className = "siGround";
      strip.style.backgroundImage = `url("${ground.replace(/"/g, "%22")}")`;
      layer.append(strip);
    }
    add("siTopArt", artUrl(t.art.top));
    const float = artUrl(t.art.float);
    FLOATS.forEach((f) => {
      const img = add("siFloat", float);
      img?.setAttribute(
        "style",
        `--x:${f.x}%;--y:${f.y}%;--s:${f.s}px;--d:${f.d}s`,
      );
    });
    world.append(layer);
    return [t.id, { layer, hue: t.hue }];
  }),
);
document.body.prepend(world);
document.body.classList.add("si-theme");

/* ---------- follow the section in the middle of the screen ---------- */
const sections = [...document.querySelectorAll("[data-theme-id]")];
const links = [...document.querySelectorAll("#siNav a")];
const nav = document.getElementById("siNav");
let current;
let linked;
let queued = false;
function frame() {
  queued = false;
  const middle = innerHeight * 0.5;
  let section = sections[0];
  sections.forEach((s) => {
    if (s.getBoundingClientRect().top <= middle) section = s;
  });
  const id = section.dataset.themeId;
  if (id !== current) {
    layers.get(current)?.layer.classList.remove("on");
    current = id;
    const { layer, hue } = layers.get(id);
    layer.classList.add("on");
    if (!document.body.classList.contains("si-plain"))
      setHeaderTint({
        h: hue,
        s: 55,
        h2: (hue + 35) % 360,
        hiL: `hsl(${hue} 65% 32%)`,
        hiD: `hsl(${hue} 80% 72%)`,
      });
  }
  const key = section.id.startsWith("svc-")
    ? `#${section.id}`
    : section.id
      ? `#${section.id}`
      : "";
  if (key !== linked) {
    linked = key;
    links.forEach((a) => {
      const on = a.getAttribute("href") === key;
      a.classList.toggle("on", on);
      if (on)
        nav.scrollTo({
          left: a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2,
          behavior: calm() ? "auto" : "smooth",
        });
    });
  }
  toTop.classList.toggle("show", scrollY > innerHeight);
  document.documentElement.style.setProperty(
    "--drift",
    calm()
      ? 0
      : Math.max(
          -1,
          Math.min(
            1,
            (middle - section.getBoundingClientRect().top) / innerHeight - 0.5,
          ),
        ).toFixed(3),
  );
}
const queue = () => {
  if (!queued) {
    queued = true;
    requestAnimationFrame(frame);
  }
};

const toTop = document.createElement("button");
toTop.type = "button";
toTop.className = "siTop";
toTop.setAttribute("aria-label", "Back to top");
toTop.textContent = "↑";
toTop.addEventListener("click", () =>
  scrollTo({ top: 0, behavior: calm() ? "auto" : "smooth" }),
);
document.body.append(toTop);
addEventListener("scroll", queue, { passive: true });
addEventListener("resize", queue);

/* ---------- theme on / off ---------- */
const themeSwitch = document.getElementById("siSwitch");
// stop the browser moving the page on its own while the layout changes
document.documentElement.style.overflowAnchor = "none";
themeSwitch.addEventListener("click", () => {
  // the two styles have different heights: keep the reader on the same section
  const here =
    sections
      .filter((s) => s.getBoundingClientRect().top <= innerHeight * 0.5)
      .pop() ?? sections[0];
  const offset = here.getBoundingClientRect().top;
  const plain = document.body.classList.toggle("si-plain");
  themeSwitch.setAttribute("aria-checked", String(!plain));
  if (scrollY > 0)
    scrollTo({
      top: scrollY + here.getBoundingClientRect().top - Math.max(offset, 60),
      behavior: "instant",
    });
  if (plain) clearHeaderTint();
  current = undefined;
  layers.forEach(({ layer }) => layer.classList.remove("on"));
  frame();
});

/* ---------- reveal, count up, grow the bars ---------- */
function count(el) {
  const to = Number(el.dataset.count);
  if (calm()) return void (el.textContent = to.toLocaleString("en-US"));
  const start = performance.now();
  const tick = (now) => {
    const k = Math.min((now - start) / 1100, 1);
    el.textContent = Math.round(to * (1 - (1 - k) ** 3)).toLocaleString(
      "en-US",
    );
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
const seen = new IntersectionObserver(
  (entries) =>
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in");
      seen.unobserve(entry.target);
    }),
  { rootMargin: "0px 0px -6% 0px" },
);
document.querySelectorAll(".siReveal").forEach((el) => seen.observe(el));
const counter = new IntersectionObserver((entries) =>
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    count(entry.target);
    counter.unobserve(entry.target);
  }),
);
document.querySelectorAll("[data-count]").forEach((el) => counter.observe(el));

/* ---------- 3D tilt on the header pictures ---------- */
if (matchMedia("(pointer: fine)").matches) {
  document.querySelectorAll(".siBanner").forEach((banner) => {
    banner.addEventListener("pointermove", (e) => {
      if (calm() || document.body.classList.contains("si-plain")) return;
      const box = banner.getBoundingClientRect();
      banner.style.setProperty(
        "--ry",
        `${(((e.clientX - box.left) / box.width - 0.5) * 8).toFixed(2)}deg`,
      );
      banner.style.setProperty(
        "--rx",
        `${((0.5 - (e.clientY - box.top) / box.height) * 8).toFixed(2)}deg`,
      );
    });
    banner.addEventListener("pointerleave", () => {
      banner.style.removeProperty("--rx");
      banner.style.removeProperty("--ry");
    });
  });
}
frame();
if (location.hash)
  document
    .querySelector(
      CSS.escape ? `#${CSS.escape(location.hash.slice(1))}` : location.hash,
    )
    ?.scrollIntoView();
