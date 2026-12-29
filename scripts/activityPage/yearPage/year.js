/* year.js - one year of the archive (year.html?year=2026).
   Shares the viewer, gallery module, FX and the year theme with the main page. */
import { renderHeader } from "../../component/header.js";
import { renderFooter } from "../../component/footer.js";
import { createViewerModal } from "../viewerModal.js";
import { initGalleryModule } from "../galleryModule.js";
import { initActivityFX } from "../activityFX.js";
import { initActivityTheme } from "../activityTheme.js";
import {
  BANGLADESH_SEASONS,
  MONTH_NAMES,
  MONTH_SHORT,
  ACTIVITY_PAGE_URL,
  YEAR_PAGE_URL,
  countsFor,
  esc,
  eventsByYear,
  formatMonthYear,
  getBangladeshSeason,
  getEventCover,
  getYearsWithMedia,
  mediaByEvent,
  yearHue,
} from "../activityData.js";

renderHeader("#mainHeader", "off");
renderFooter();

const years = getYearsWithMedia(); // newest first
const asked = Number(new URLSearchParams(location.search).get("year"));
const year = years.includes(asked) ? asked : years[0];
const fmt = (n) => Number(n || 0).toLocaleString("en-US");

const img = (m, cls = "", eager = false) =>
  m
    ? `<img${cls ? ` class="${cls}"` : ""} src="${esc(m.thumbnail || m.src)}" alt="${esc(m.alt || m.title || "")}" width="${Number(m.width) || 1200}" height="${Number(m.height) || 900}" loading="${eager ? "eager" : "lazy"}" decoding="async" />`
    : "";

const page = document.getElementById("yearPage");
page.style.setProperty("--yh", yearHue(year));
document.title = `${year} in Review | DGPIRS Rover Scout Hub`;
document.querySelectorAll(".yrNum").forEach((el) => (el.textContent = year));

if (!years.length) {
  document.getElementById("yrLead").textContent =
    "No photos have been added yet.";
}

/* ---------- viewer + gallery ---------- */
const viewer = createViewerModal({ isYearPage: true });
const yearEvents = eventsByYear(year).filter(
  (ev) => mediaByEvent(ev.id).length > 0,
);
const stats = countsFor(year);

/* ---------- hero ---------- */
const nextY = years[years.indexOf(year) - 1];
const prevY = years[years.indexOf(year) + 1];
const prevA = document.querySelector(".yrPrev");
const nextA = document.querySelector(".yrNext");
if (prevY) {
  prevA.href = `${YEAR_PAGE_URL}?year=${prevY}`;
  prevA.innerHTML = `<span aria-hidden="true">←</span> ${prevY}`;
} else prevA.hidden = true;
if (nextY) {
  nextA.href = `${YEAR_PAGE_URL}?year=${nextY}`;
  nextA.innerHTML = `${nextY} <span aria-hidden="true">→</span>`;
} else nextA.hidden = true;

const activeMonths = new Set(
  yearEvents.map((ev) => Number(ev.eventDate.slice(5, 7))),
);
document.getElementById("yrLead").textContent =
  `${fmt(stats.events)} events and ${fmt(stats.media)} photos and videos across ${activeMonths.size} ${activeMonths.size === 1 ? "month" : "months"}. Click any photo for the story behind it.`;
document.querySelector(".actStats").innerHTML = `
  <li><b>${fmt(stats.events)}</b><small>events</small></li>
  <li><b>${fmt(stats.media)}</b><small>photos &amp; videos</small></li>
  <li><b>${stats.subunits}</b><small>subunits</small></li>
  <li><b>${activeMonths.size}</b><small>active months</small></li>`;

const picks = [...yearEvents]
  .sort(
    (a, b) =>
      Number(!!b.isFeatured) - Number(!!a.isFeatured) ||
      mediaByEvent(b.id).length - mediaByEvent(a.id).length,
  )
  .slice(0, 4);
const art = document.querySelector(".actHeroArt");
art.innerHTML =
  picks
    .map((ev, i) => {
      const cover = getEventCover(ev);
      return cover
        ? `<button type="button" class="fan f${i + 1}" data-event-open="${esc(ev.id)}" aria-label="${esc(ev.title)}">${img(cover, "", true)}<i>${esc(ev.shortTitle)}</i></button>`
        : "";
    })
    .join("") + `<span class="tape t1"></span><span class="tape t2"></span>`;

/* ---------- month ribbon ---------- */
const monthMedia = Array(12).fill(0);
const monthEvents = Array(12).fill(0);
for (const ev of yearEvents) {
  const m = Number(ev.eventDate.slice(5, 7)) - 1;
  monthMedia[m] += mediaByEvent(ev.id).length;
  monthEvents[m] += 1;
}
const maxM = Math.max(1, ...monthMedia);
document.getElementById("monRibbon").innerHTML = MONTH_SHORT.map((name, i) => {
  const season = BANGLADESH_SEASONS.find(
    (s) => s.id === getBangladeshSeason(i + 1),
  );
  const h = monthMedia[i]
    ? Math.max(12, Math.round((monthMedia[i] / maxM) * 100))
    : 4;
  return `<button type="button" class="monBtn" data-mon="${i + 1}" ${monthMedia[i] ? "" : "disabled"} style="--sh:${season?.hue ?? 150};--bh:${h}%" aria-label="${MONTH_NAMES[i]}: ${monthEvents[i]} events, ${monthMedia[i]} media">
    <span class="monBar"><i></i></span>
    <b>${esc(name)}</b>
    <small>${monthMedia[i] || "–"}</small>
  </button>`;
}).join("");

document.getElementById("yrSeasons").innerHTML = BANGLADESH_SEASONS.map(
  (s) =>
    `<span class="seas" style="--sh:${s.hue}"><b>${esc(s.label)}</b><small>${esc(s.english)} · ${stats.seasonCounts[s.id] || 0}</small></span>`,
).join("");

/* ---------- events grouped by month ---------- */
const evHost = document.getElementById("yrEvents");
const groups = new Map();
for (const ev of yearEvents) {
  const m = Number(ev.eventDate.slice(5, 7));
  if (!groups.has(m)) groups.set(m, []);
  groups.get(m).push(ev);
}
const rots = [-1.4, 1, -1, 1.5, -1.2, 1.3, 2, -0.9];
evHost.innerHTML =
  [...groups.keys()]
    .sort((a, b) => b - a)
    .map((m) => {
      const list = groups.get(m);
      const season = BANGLADESH_SEASONS.find(
        (s) => s.id === getBangladeshSeason(m),
      );
      const cards = list
        .map((ev, i) => {
          const items = mediaByEvent(ev.id);
          const [c1, c2 = items[0], c3 = items[0]] = items;
          return `<button type="button" class="evCard" data-ev-open="${esc(ev.id)}" style="--r:${rots[i % 8]}deg" aria-label="Open ${esc(ev.title)}">
          <span class="evStack">${img(c3, "ph s3")}${img(c2, "ph s2")}${img(c1, "ph s1")}</span>
          <span class="evTx"><b>${esc(ev.shortTitle)}</b><small>${esc(formatMonthYear(ev.eventDate))} · ${items.length} items</small></span>
        </button>`;
        })
        .join("");
      return `<div class="monGroup" id="m-${m}" data-month="${m}" style="--sh:${season?.hue ?? 150}">
      <h3 class="monHead"><span>${MONTH_NAMES[m - 1]}</span><small>${esc(season?.label || "")} · ${list.length} ${list.length === 1 ? "event" : "events"}</small></h3>
      <div class="evGrid">${cards}</div>
    </div>`;
    })
    .join("") || `<p class="yrEmpty">No events with photos in ${year} yet.</p>`;

page.addEventListener("click", (e) => {
  const b = e.target.closest("[data-ev-open], [data-event-open]");
  if (!b) return;
  const items = mediaByEvent(b.dataset.evOpen || b.dataset.eventOpen);
  if (items.length) viewer.open(items[0].id, items);
});

/* ---------- gallery (year locked) ---------- */
const gallery = initGalleryModule({
  root: document.getElementById("gallery"),
  viewer,
  fixedYear: year,
});

document.getElementById("monRibbon").addEventListener("click", (e) => {
  const b = e.target.closest(".monBtn");
  if (!b || b.disabled) return;
  document
    .getElementById(`m-${b.dataset.mon}`)
    ?.scrollIntoView({ behavior: "smooth", block: "start" });
});
// clicking a month group heading filters the gallery to that month
evHost.addEventListener("click", (e) => {
  const h = e.target.closest(".monHead");
  if (!h) return;
  const sel = document.querySelector("#gallery .fRow select");
  sel.value = h.parentElement.dataset.month;
  sel.dispatchEvent(new Event("change", { bubbles: true }));
  document.getElementById("gallery").scrollIntoView({ behavior: "smooth" });
});

/* ---------- other years ---------- */
document.getElementById("yrPicker").innerHTML =
  years
    .map((y) => {
      const c = countsFor(y);
      return `<a class="yrChip${y === year ? " on" : ""}" href="${YEAR_PAGE_URL}?year=${y}" style="--yh:${yearHue(y)}" ${y === year ? 'aria-current="page"' : ""}>
      <b>${y}</b><small>${fmt(c.events)} events · ${fmt(c.media)} media</small></a>`;
    })
    .join("") +
  `<a class="yrChip yrAll" href="${ACTIVITY_PAGE_URL}#years"><b>All years</b><small>Back to Activity &amp; Gallery</small></a>`;

/* ---------- sub-nav placement + active link ---------- */
const header = document.getElementById("mainHeader");
const nav = document.getElementById("actNav");
function place() {
  const bottom = header ? header.getBoundingClientRect().bottom : 0;
  const gap = window.innerWidth < 768 ? 0 : 8;
  page.style.setProperty(
    "--act-nav-top",
    `${Math.max(Math.round(bottom), 0) + gap}px`,
  );
  if (nav) page.style.setProperty("--act-nav-h", `${nav.offsetHeight}px`);
}
place();
window.addEventListener("resize", place, { passive: true });
window.addEventListener("scroll", place, { passive: true });
window.addEventListener("load", place);
const links = [...document.querySelectorAll(".actNav a")];
const map = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
const io = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (e.isIntersecting) {
        links.forEach((l) => l.classList.remove("on"));
        map.get(e.target.id)?.classList.add("on");
      }
    }),
  { rootMargin: "-40% 0px -55% 0px" },
);
map.forEach((_, id) => {
  const s = document.getElementById(id);
  if (s) io.observe(s);
});

initActivityFX();
initActivityTheme({ mode: "year", year });
viewer.openFromHash?.();
