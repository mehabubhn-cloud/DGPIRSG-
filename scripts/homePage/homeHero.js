// The top of the page: three messages, the 3D camp or the orbit, and the subunit view.
import { LINKS, PLACES, CODES, UNIT_COLORS } from "../../data/homeData.js";
import {
  $,
  $$,
  esc,
  reduced,
  countUp,
  loadData,
  findUnit,
  memberCount,
} from "./homeTools.js";
import { createCamp } from "./camp3d.js";

const hero = $("#hpHero");
let slide = 0;
let timer = null;
let held = false;
let onScreen = true;

/* ---------- the three messages ---------- */
function show(i) {
  const slides = $$(".hpSlide");
  slide = (i + slides.length) % slides.length;
  slides.forEach((s, n) => {
    s.classList.toggle("on", n === slide);
    s.inert = n !== slide;
  });
  $$("#hpPhotos img").forEach((img, n) =>
    img.classList.toggle("on", n === slide),
  );
  $$("#hpDots button").forEach((d, n) =>
    d.setAttribute("aria-current", String(n === slide)),
  );
  hero.dataset.slide = slide;
}

function play() {
  clearInterval(timer);
  if (reduced) return;
  timer = setInterval(() => {
    if (!held && onScreen && !document.hidden && hero.dataset.mode === "all")
      show(slide + 1);
  }, 5500);
}

function setupSlides() {
  const copy = $("#hpCopy");
  $("#hpDots").innerHTML = $$(".hpSlide")
    .map(
      (_, i) =>
        `<button type="button" aria-label="Message ${i + 1}" aria-current="${i === 0}"></button>`,
    )
    .join("");
  $$("#hpDots button").forEach((d, i) =>
    d.addEventListener("click", () => {
      show(i);
      play();
    }),
  );
  $("#hpPrev").addEventListener("click", () => {
    show(slide - 1);
    play();
  });
  $("#hpNext").addEventListener("click", () => {
    show(slide + 1);
    play();
  });
  copy.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") held = true;
  });
  copy.addEventListener("pointerleave", () => (held = false));
  copy.addEventListener("focusin", () => (held = true));
  copy.addEventListener("focusout", () => (held = false));
  copy.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") show(slide + 1);
    if (e.key === "ArrowLeft") show(slide - 1);
  });
  let x = null;
  copy.addEventListener(
    "touchstart",
    (e) => (x = e.changedTouches[0].clientX),
    { passive: true },
  );
  copy.addEventListener(
    "touchend",
    (e) => {
      const dx = e.changedTouches[0].clientX - x;
      if (Math.abs(dx) > 50) {
        show(slide + (dx < 0 ? 1 : -1));
        play();
      }
    },
    { passive: true },
  );
  $$("#hpPhotos img").forEach((img) =>
    img.addEventListener("error", () => img.remove()),
  );
  new IntersectionObserver(([e]) => (onScreen = e.isIntersecting)).observe(
    hero,
  );
  play();
}

/* ---------- 3D camp: markers are real buttons that follow the buildings ---------- */
function setupCamp() {
  const pins = $("#hpPins");
  const info = $("#hpInfo");
  pins.innerHTML = PLACES.map(
    (p) =>
      `<button type="button" class="hpPin" data-place="${p.id}" aria-label="${esc(p.name)}" aria-pressed="false"><span aria-hidden="true">${p.icon}</span><b>${esc(p.name)}</b></button>`,
  ).join("");
  const els = Object.fromEntries(
    $$(".hpPin", pins).map((el) => [el.dataset.place, el]),
  );

  function movePins(points) {
    const width = pins.clientWidth;
    const size = width < 420 ? 31 : 38;
    const placed = [];
    [...points]
      .sort((a, b) => a.depth - b.depth)
      .forEach((q) => {
        let { x, y } = q;
        x = Math.max(size / 2, Math.min(width - size / 2, x));
        for (let tries = 0; tries < 12; tries++) {
          const hit = placed.find(
            (o) => Math.abs(o.x - x) < size - 4 && Math.abs(o.y - y) < size - 2,
          );
          if (!hit) break;
          y = hit.y - size + 1;
        }
        y = Math.max(size / 2, y);
        placed.push({ x, y });
        const el = els[q.id];
        el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
        el.style.zIndex = String(100 - Math.round(q.depth * 3));
        el.classList.toggle("far", q.depth > 4);
      });
  }
  const camp = createCamp($("#hpCanvas"), PLACES, movePins);

  info.innerHTML = `<span aria-hidden="true">🏕️</span><div><b>Our camp</b><p>Tap a marker to open a part of the site. Drag to look around.</p></div>`;
  pins.addEventListener("click", (e) => {
    const button = e.target.closest("[data-place]");
    if (!button) return;
    const p = PLACES.find((x) => x.id === button.dataset.place);
    $$(".hpPin", pins).forEach((el) =>
      el.setAttribute("aria-pressed", String(el === button)),
    );
    info.innerHTML = `<span aria-hidden="true">${p.icon}</span><div><b>${esc(p.name)}</b><p>${esc(p.spot)}. ${esc(p.text)}</p></div><a class="hpBtn gold small" href="${p.href}">Go</a>`;
  });
  $$(".hpTurn").forEach((b) =>
    b.addEventListener("click", () => camp.turn(Number(b.dataset.turn))),
  );
}

/* ---------- standard look: the orbit of subunits ---------- */
function setupOrbit() {
  const spots = [
    [200, 50],
    [330, 125],
    [330, 275],
    [200, 350],
    [70, 275],
    [70, 125],
  ];
  $("#hpOrbit").innerHTML = `
    <svg viewBox="0 0 400 400" role="group" aria-label="Choose a subunit">
      <circle class="ring" cx="200" cy="200" r="150" />
      <circle class="ring dash" cx="200" cy="200" r="112" />
      <path class="emblem" d="M200 112c22 24 26 52 8 80 14-22 38-30 52-18 16 14 6 44-22 40 10-2 16-14 6-20-12-6-24 8-26 34h-36c-2-26-14-40-26-34-10 6-4 18 6 20-28 4-38-26-22-40 14-12 38-4 52 18-18-28-14-56 8-80ZM164 236h72v14h-72Zm36 22c4 14 14 22 28 24-16 2-24 8-28 18-4-10-12-16-28-18 14-2 24-10 28-24Z" />
      <g class="spin">${CODES.map((c, i) => {
        const [x, y] = spots[i];
        return `<g class="hpNode" data-unit="${c}" role="button" tabindex="0" aria-label="Show Subunit ${c}"><g class="upright" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="27" /><text x="${x}" y="${y + 8}">${c}</text></g></g>`;
      }).join("")}</g>
    </svg>`;
}

/* ---------- one subunit ---------- */
const crest = (code) => `
  <svg viewBox="0 0 420 420">
    <g class="rays">${Array.from({ length: 24 }, (_, i) => `<path d="M210 210 L${(210 + 205 * Math.cos((i / 24) * 6.283)).toFixed(1)} ${(210 + 205 * Math.sin((i / 24) * 6.283)).toFixed(1)} L${(210 + 205 * Math.cos(((i + 0.4) / 24) * 6.283)).toFixed(1)} ${(210 + 205 * Math.sin(((i + 0.4) / 24) * 6.283)).toFixed(1)}Z"/>`).join("")}</g>
    <circle class="disc" cx="210" cy="210" r="150" />
    <circle class="stitch" cx="210" cy="210" r="138" />
    <g class="camp">
      <path class="hill" d="M75 285c40-34 90-20 135-30s100-14 135 30c-30 46-80 70-135 70s-105-24-135-70Z" />
      <path class="tentSide" d="M210 165 125 285h85Z" /><path class="tentFace" d="m210 165 85 120h-85Z" />
      <path class="tentDoor" d="m210 215-30 70h60Z" />
      <path class="pole" d="M210 167V88" /><path class="flag" d="M210 90h78l-18 22 18 22h-78Z" />
      <text x="244" y="125">${code}</text>
      <g class="fire"><path class="f1" d="M322 292c0-16 14-20 10-36 14 10 18 24 14 36-2 9-8 13-12 13s-12-4-12-13Z" /><path class="f2" d="M329 296c0-7 7-9 6-17 7 6 9 12 7 17-1 4-3 6-6 6s-7-2-7-6Z" /></g>
      <g class="pine"><path d="m98 300 20-48 20 48Zm4-22 16-40 16 40Z" /><path d="M115 300h6v12h-6Z" /></g>
    </g>
  </svg>`;

export async function showUnit(code) {
  const all = $("#hpAll");
  const one = $("#hpUnitHero");
  if (code === "all") {
    hero.dataset.mode = "all";
    hero.style.removeProperty("--unit");
    all.hidden = false;
    one.hidden = true;
    return;
  }
  const data = await loadData();
  const u = findUnit(data.units, code) || {};
  hero.dataset.mode = "unit";
  hero.style.setProperty("--unit", UNIT_COLORS[code].c);
  all.hidden = true;
  one.hidden = false;

  $("#hpUnitCode").textContent = `Subunit ${code}`;
  $("#hpUnitName").textContent = u.name || `Subunit ${code}`;
  const slogan = u.identity?.slogan || u.identity?.motto || u.tagline || "";
  $("#hpUnitSlogan").textContent = slogan ? `“${slogan}”` : "";
  $("#hpUnitSlogan").hidden = !slogan;
  $("#hpUnitText").textContent =
    u.identity?.shortDescription ||
    u.identity?.description ||
    "Meet its Rovers and see what they have been doing on the subunit page.";
  const a = u.achievements || {};
  countUp($("#hpUnitMembers"), String(memberCount(data, code)));
  countUp($("#hpUnitActs"), String(u.activities?.length ?? 0));
  countUp(
    $("#hpUnitAwards"),
    String(
      (a.awards?.length ?? 0) +
        (a.recognitions?.length ?? 0) +
        (a.certificates?.length ?? 0),
    ),
  );
  const go = $("#hpUnitGo");
  go.href = `${LINKS.subunit}?unit=${encodeURIComponent(code)}`;
  go.textContent = `Explore Subunit ${code}`;

  const img = $("#hpUnitImg");
  const src = u.media?.banner?.image;
  img.hidden = !src;
  if (src) {
    img.onerror = () => (img.hidden = true);
    img.src = src;
    img.alt = u.media.banner.alt || `${u.name || `Subunit ${code}`} banner`;
  }
  $("#hpCrest").innerHTML = crest(code);
  $("#hpCrest").dataset.letter = code;
  one.classList.remove("enter");
  void one.offsetWidth;
  one.classList.add("enter");
}

export function setupHero() {
  setupSlides();
  setupOrbit();
  setupCamp();
  /* the group numbers count up once */
  new IntersectionObserver(([e], watch) => {
    if (!e.isIntersecting) return;
    $$("[data-count]").forEach((el) => countUp(el, el.dataset.count));
    watch.disconnect();
  }).observe($(".hpStats"));
}
