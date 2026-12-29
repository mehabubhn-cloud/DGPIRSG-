/* ==========================================================================
   Service Impact — builds everything from data/serviceData.js
   ========================================================================== */
import { renderHeader } from "../component/header.js";
import { renderFooter } from "../component/footer.js";
import { SERVICES, GALLERY_URL, NOTICE_URL } from "./serviceData.js";

renderHeader("#mainHeader", "off");
renderFooter("#footer");

const $ = (sel, root = document) => root.querySelector(sel);
const esc = (text) =>
  String(text ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const nice = (n) => Number(n || 0).toLocaleString("en-US");

/* a drawing is either a file path or SVG code; both are shown as an image,
   so nothing inside an uploaded file can run on the page */
export function artUrl(art) {
  if (!art) return "";
  const text = art.trim();
  if (!text.startsWith("<svg")) return text;
  const full = text.includes("xmlns=")
    ? text
    : text.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(full)}`;
}

/* fill in whatever a new entry leaves out */
export const services = SERVICES.filter((s) => s.id && s.name).map((s) => ({
  tagline: "",
  summary: "",
  details: "",
  tasks: [],
  years: [],
  projects: [],
  image: "",
  ...s,
  theme: {
    sky: ["#e2f3e8", "#a9d8bc"],
    accent: "#1d6b47",
    hue: 150,
    ...s.theme,
  },
  art: { ...s.art },
}));

const sum = (rows, key) =>
  rows.reduce((total, row) => total + (row[key] || 0), 0);
const allYears = services.flatMap((s) => s.years);

/* ---------- headline numbers ---------- */
$("#siTotals").innerHTML = [
  ["Volunteer hours", sum(allYears, "hours")],
  ["People helped", sum(allYears, "people")],
  ["Events", sum(allYears, "events")],
  ["Areas of service", services.length],
]
  .map(
    ([label, v]) =>
      `<li class="siReveal"><b data-count="${v}">0</b><span>${label}</span></li>`,
  )
  .join("");

/* ---------- menu ---------- */
$("#siNav").innerHTML =
  services
    .map(
      (s) =>
        `<a href="#svc-${esc(s.id)}" data-for="${esc(s.id)}">${esc(s.name)}</a>`,
    )
    .join("") + `<a href="#years">Years</a><a href="#stories">Stories</a>`;

/* ---------- one section per service ---------- */
function header(s) {
  const bg = artUrl(s.art.background);
  const icon = artUrl(s.art.float);
  const picture = s.image
    ? `<img class="siPhoto" src="${esc(s.image)}" alt="${esc(s.name)}" loading="lazy" />`
    : `${bg ? `<span class="siScene" style="background-image:url(&quot;${esc(bg)}&quot;)"></span>` : ""}
       ${icon ? `<img class="siIcon" src="${esc(icon)}" alt="" />` : ""}
       <small class="siSoon">Photo to be added</small>`;
  return `<figure class="siBanner">${picture}<figcaption><h2>${esc(s.name)}</h2><p>${esc(s.tagline)}</p></figcaption></figure>`;
}

/* drawn stand-ins for the before and after photos */
const sketch = (after) =>
  artUrl(`<svg viewBox="0 0 600 300"><rect width="600" height="300" fill="${after ? "#bfe6f5" : "#cfc8bb"}"/>
    ${after ? '<circle cx="500" cy="60" r="32" fill="#ffd54a"/>' : ""}<path fill="${after ? "#63b56b" : "#a2927a"}" d="M0 190q150-50 300 0t300-10v120H0Z"/>
    ${[70, 210, 390, 520]
      .map((x, i) =>
        after
          ? `<path fill="#6b4528" d="M${x - 6} 230v-60h12v60Z"/><circle cx="${x}" cy="${150 - (i % 2) * 14}" r="38" fill="${i % 2 ? "#2f8f4e" : "#3fa45b"}"/>`
          : `<path stroke="#6f5a48" stroke-width="7" fill="none" d="M${x} 230v-70m0 30-24-28m24 12 22-30"/>`,
      )
      .join("")}
    ${after ? "" : [40, 130, 260, 310, 450, 560].map((x, i) => `<path fill="#7d746a" d="M${x} ${262 - (i % 3) * 8}l18-14 16 16-12 10Z"/>`).join("")}</svg>`);

function compare(s) {
  if (!s.beforeAfter) return "";
  const { before, after, caption } = s.beforeAfter;
  return `<figure class="siCompare" style="--cut:50%">
      <img src="${esc(after || sketch(true))}" alt="After" />
      <img class="siBefore" src="${esc(before || sketch(false))}" alt="Before" />
      <span class="siTag">Before</span><span class="siTag siTag--after">After</span><i></i>
      <input type="range" min="0" max="100" value="50" aria-label="Slide to compare before and after" />
      <figcaption>${esc(caption)}</figcaption>
    </figure>`;
}

$("#siServices").innerHTML = services
  .map((s) => {
    const numbers = [
      s.highlight && [s.highlight.label, s.highlight.value],
      ["Volunteer hours", sum(s.years, "hours")],
      ["People helped", sum(s.years, "people")],
    ].filter((n) => n && n[1]);
    return `
    <section class="siSection siService" id="svc-${esc(s.id)}" data-theme-id="${esc(s.id)}" style="--ac:${esc(s.theme.accent)}">
      <article class="siPanel siReveal">
        ${header(s)}
        <div class="siBody">
          <p class="siSummary">${esc(s.summary)}</p>
          <p>${esc(s.details)}</p>
          ${s.tasks.length ? `<ul class="siTasks">${s.tasks.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
          ${numbers.length ? `<dl class="siNumbers">${numbers.map(([l, v]) => `<div><dd data-count="${Number(v)}">0</dd><dt>${esc(l)}</dt></div>`).join("")}</dl>` : ""}
          ${compare(s)}
          <a class="siBtn" href="${esc(s.galleryUrl || `${GALLERY_URL}?category=${encodeURIComponent(s.id)}`)}">More photos in the gallery &rarr;</a>
        </div>
      </article>
    </section>`;
  })
  .join("");

document
  .querySelectorAll(".siCompare input")
  .forEach((input) =>
    input.addEventListener("input", () =>
      input.parentElement.style.setProperty("--cut", `${input.value}%`),
    ),
  );
/* a wrong file path leaves a gap, not a broken-picture box (stories are redrawn, so listen on the page) */
document
  .getElementById("impactPage")
  .addEventListener(
    "error",
    (e) => e.target.matches?.(".siPhoto, .siIcon") && e.target.remove(),
    true,
  );

/* ---------- year by year ---------- */
const yearList = [...new Set(allYears.map((y) => y.year))].sort();
const chart = $("#siChart");
chart.innerHTML = yearList
  .map((y) => `<li><b></b><span class="siBar"></span><em>${y}</em></li>`)
  .join("");
function draw(metric) {
  const totals = yearList.map((year) =>
    sum(
      allYears.filter((r) => r.year === year),
      metric,
    ),
  );
  const max = Math.max(...totals, 1);
  [...chart.children].forEach((li, i) => {
    $("b", li).textContent = nice(totals[i]);
    li.style.setProperty("--h", totals[i] / max);
  });
}
$("#siMetric").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-metric]");
  if (!btn) return;
  $("#siMetric")
    .querySelectorAll("button")
    .forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
  draw(btn.dataset.metric);
});
draw("hours");

/* ---------- project stories ---------- */
const stories = services
  .flatMap((s) => s.projects.map((p) => ({ ...p, service: s })))
  .sort((a, b) => String(b.date).localeCompare(String(a.date)));
const area = $("#siArea");
const year = $("#siYear");
services.forEach((s) => area.add(new Option(s.name, s.id)));
[...new Set(stories.map((p) => String(p.date).slice(0, 4)))].forEach((y) =>
  year.add(new Option(y)),
);
const date = (text) => {
  const d = new Date(`${text}T00:00:00`);
  return Number.isNaN(d.getTime())
    ? text
    : d.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
};
function showStories() {
  const found = stories.filter(
    (p) =>
      (!area.value || p.service.id === area.value) &&
      (!year.value || String(p.date).startsWith(year.value)),
  );
  $("#siStories").innerHTML = found
    .map((p, i) => {
      const icon = artUrl(p.service.art.float);
      const picture = p.image
        ? `<img class="siPhoto" src="${esc(p.image)}" alt="" />`
        : icon
          ? `<img class="siIcon" src="${esc(icon)}" alt="" />`
          : "";
      return `<li style="--ac:${esc(p.service.theme.accent)};--a:${esc(p.service.theme.sky[0])};--b:${esc(p.service.theme.sky[1])};--i:${i}">
        <div class="siThumb">${picture}</div>
        <div><small>${esc(p.service.name)}</small><h3>${esc(p.title)}</h3>
          <p class="siWhen">${esc(date(p.date))} · ${esc(p.place)}</p><p>${esc(p.did)}</p><p><strong>${esc(p.result)}</strong></p></div></li>`;
    })
    .join("");
  $("#siNone").hidden = found.length > 0;
}
area.addEventListener("change", showStories);
year.addEventListener("change", showStories);
showStories();
$("#siApply").href = NOTICE_URL;
