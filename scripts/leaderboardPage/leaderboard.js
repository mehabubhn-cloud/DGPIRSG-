/* ==========================================================================
   Leaderboard — ranking, filters and the member rows
   ========================================================================== */
import { renderHeader } from "../component/header.js";
import { renderFooter } from "../component/footer.js";
import { leaderboardMembers as members } from "../../data/leaderBoardData.js";
// import { members } from "../../data/memberData.js";

renderHeader("#mainHeader", "off");
renderFooter("#footer");

/* EDIT: where "View profile" goes */
const PROFILE_URL = "../../publicProfile.html?id=";

const SORTS = [
  {
    key: "points",
    tab: "Points",
    title: "Ranked by points",
    unit: "pts",
    note: "Everything added together.",
  },
  {
    key: "events",
    tab: "Events",
    title: "Most events completed",
    unit: "events",
    note: "Events finished so far.",
  },
  {
    key: "meetings",
    tab: "Crew meetings",
    title: "Crew meeting attendance",
    unit: "of 24",
    note: "Crew meetings attended out of the last 24.",
  },
  {
    key: "active",
    tab: "Most active",
    title: "Most active right now",
    unit: "in 3 mo.",
    note: "Events and meetings joined in the last 3 months.",
  },
  {
    key: "hours",
    tab: "Service hours",
    title: "Most service hours",
    unit: "hours",
    note: "Hours of community service.",
  },
  {
    key: "honours",
    tab: "Badges & awards",
    title: "Badges and awards",
    unit: "earned",
    note: "Badges and awards counted together.",
  },
];

const value = (m, key) => (key === "honours" ? m.badges + m.awards : m[key]);
const order = (key) => (a, b) =>
  value(b, key) - value(a, key) ||
  b.awards - a.awards ||
  b.badges - a.badges ||
  a.name.localeCompare(b.name);

const $ = (sel, root = document) => root.querySelector(sel);
const esc = (text) =>
  String(text).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const unitName = (u) =>
  !u ? "No subunit" : /^.{1,3}$/.test(u) ? `Subunit ${u}` : u;

const list = $("#lbList");
const state = { sort: "points", search: "", unit: "" };
const open = new Set();

/* ---------- drawings ---------- */
const METALS = ["gold", "silver", "bronze"];
const crown = (rank) =>
  `<svg class="lbCrown ${METALS[rank - 1]}" viewBox="0 0 48 36" aria-hidden="true">
     <path class="c" d="M5 30 2 8l13 10L24 3l9 15L46 8l-3 22Z"/><path class="band" d="M5 30h38v5H5Z"/>
     <circle cx="2.5" cy="7" r="2.5"/><circle cx="24" cy="3" r="3"/><circle cx="45.5" cy="7" r="2.5"/>
     <circle class="gem" cx="24" cy="23" r="3.5"/><path class="shine" d="m12 20 3 9"/>
   </svg>`;

function avatar(m) {
  const initials = m.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  const hue = [...(m.id + m.name)].reduce(
    (sum, c) => (sum * 31 + c.charCodeAt(0)) % 360,
    0,
  );
  const image = m.photo
    ? `<img src="${esc(m.photo)}" alt="" loading="lazy" />`
    : "";
  return `<span class="lbFace" style="--hue:${hue}"><b>${esc(initials)}</b>${image}</span>`;
}

/* ---------- one row per member, built once ---------- */
const rows = new Map();
members.forEach((m) => {
  const li = document.createElement("li");
  li.className = "lbRow";
  li.dataset.id = m.id;
  const stat = (label, v) => `<div><dt>${label}</dt><dd>${v}</dd></div>`;
  li.innerHTML = `
    <div class="lbCard">
      <button type="button" class="lbMain" aria-expanded="false">
        <span class="lbRank"></span>
        ${avatar(m)}
        <span class="lbWho"><b>${esc(m.name)}</b><small>${esc(unitName(m.subunit))}</small></span>
        <span class="lbScore"><b></b><small></small><em></em></span>
      </button>
      <div class="lbMore" inert><div>
        <dl>
          ${stat("Points", m.points)}${stat("Events", m.events)}${stat("Meetings", `${m.meetings}/24`)}${stat("Last 3 months", m.active)}
          ${stat("Service hours", m.hours)}${stat("Badges", m.badges)}${stat("Certificates", m.certificates)}${stat("Awards", m.awards)}
        </dl>
        <a href="${PROFILE_URL}${encodeURIComponent(m.id)}">View profile &rarr;</a>
      </div></div>
    </div>`;
  $("img", li)?.addEventListener("error", (e) => e.target.remove());
  $(".lbMain", li).addEventListener("click", () => toggle(m.id));
  rows.set(m.id, li);
});

function toggle(id, force) {
  const on = force ?? !open.has(id);
  on ? open.add(id) : open.delete(id);
  const li = rows.get(id);
  li.classList.toggle("is-open", on);
  $(".lbMain", li).setAttribute("aria-expanded", String(on));
  $(".lbMore", li).inert = !on;
  if (on && li.classList.contains("top1"))
    document.dispatchEvent(new CustomEvent("lb:champion", { detail: li }));
}

/* ---------- count up ---------- */
function count(el, to) {
  const from = Number(el.textContent.replace(/,/g, "")) || 0;
  const show = (n) => (el.textContent = n.toLocaleString("en-US"));
  el.dataset.to = to;
  if (calm() || from === to) return void show(to);
  const start = performance.now();
  const tick = (now) => {
    if (Number(el.dataset.to) !== to) return;
    const k = Math.min((now - start) / 800, 1);
    show(Math.round(from + (to - from) * (1 - (1 - k) ** 3)));
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ---------- draw the board ---------- */
function render() {
  const sort = SORTS.find((s) => s.key === state.sort);
  const pool = members.filter((m) => !state.unit || m.subunit === state.unit);
  const ranked = [...pool].sort(order(sort.key));
  const byPoints = [...pool].sort(order("points"));
  const query = state.search.trim().toLowerCase();
  const shown = ranked.filter((m) => m.name.toLowerCase().includes(query));

  // remember where rows are, so they can glide to the new place
  const before = new Map(
    [...list.children].map((li) => [li, li.getBoundingClientRect().top]),
  );

  shown.forEach((m) => {
    const rank = ranked.indexOf(m) + 1;
    const li = rows.get(m.id);
    li.classList.remove("top1", "top2", "top3");
    if (rank <= 3) li.classList.add(`top${rank}`);
    $(".lbRank", li).innerHTML =
      `${rank <= 3 ? crown(rank) : ""}<i>${rank}</i>`;
    count($(".lbScore b", li), value(m, sort.key));
    $(".lbScore small", li).textContent = sort.unit;
    const move = byPoints.indexOf(m) + 1 - rank;
    const em = $(".lbScore em", li);
    em.className =
      sort.key === "points" || !move ? "" : move > 0 ? "up" : "down";
    em.textContent = em.className
      ? `${move > 0 ? "▲" : "▼"}${Math.abs(move)}`
      : "";
    em.title = em.className
      ? `${Math.abs(move)} places ${move > 0 ? "higher" : "lower"} than on points`
      : "";
  });

  list.replaceChildren(...shown.map((m) => rows.get(m.id)));
  $("#lbEmpty").hidden = shown.length > 0;
  $("#lbHeading").textContent = sort.title;
  $("#lbNote").textContent =
    sort.key === "points"
      ? sort.note
      : `${sort.note} ▲▼ compares with the points rank.`;
  $("#lbLive").textContent = `${sort.title}: ${shown.length} members shown.`;

  if (!calm()) {
    shown.forEach((m, i) => {
      const li = rows.get(m.id);
      const old = before.get(li);
      if (old === undefined) return;
      const delta = old - li.getBoundingClientRect().top;
      const near = Math.max(-innerHeight, Math.min(innerHeight, delta));
      if (delta)
        li.animate(
          [{ transform: `translateY(${near}px)` }, { transform: "none" }],
          {
            duration: 650,
            delay: Math.min(i, 12) * 18,
            easing: "cubic-bezier(.22,1,.36,1)",
            fill: "backwards",
          },
        );
    });
  }
  document.dispatchEvent(new CustomEvent("lb:rows"));
}

/* ---------- controls ---------- */
const tabs = $("#lbTabs");
tabs.innerHTML = SORTS.map(
  (s) =>
    `<button type="button" data-sort="${s.key}" aria-pressed="${s.key === state.sort}">${s.tab}</button>`,
).join("");
tabs.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-sort]");
  if (!btn) return;
  state.sort = btn.dataset.sort;
  tabs
    .querySelectorAll("button")
    .forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
  tabs.scrollTo({
    left: btn.offsetLeft - (tabs.clientWidth - btn.offsetWidth) / 2,
    behavior: calm() ? "auto" : "smooth",
  });
  render();
});
const units = [
  ...new Set(members.map((m) => m.subunit).filter(Boolean)),
].sort();
units.forEach((u) => $("#lbUnit").add(new Option(unitName(u), u)));
$("#lbUnit").addEventListener("change", (e) => {
  state.unit = e.target.value;
  render();
});
$("#lbSearch").addEventListener("input", (e) => {
  state.search = e.target.value;
  render();
});

/* "Find me" appears after a demo log in */
let me;
try {
  const session = JSON.parse(sessionStorage.getItem("dgpirs-session"));
  me = session && members.find((m) => m.name === session.name);
} catch {
  /* storage blocked */
}
if (me) {
  rows.get(me.id).classList.add("is-me");
  $("#lbFind").hidden = false;
  $("#lbFind").addEventListener("click", () => {
    state.search = state.unit = "";
    $("#lbSearch").value = $("#lbUnit").value = "";
    render();
    const li = rows.get(me.id);
    toggle(me.id, true);
    li.classList.add("in");
    li.scrollIntoView({
      block: "center",
      behavior: calm() ? "auto" : "smooth",
    });
    li.classList.remove("ping");
    void li.offsetWidth;
    li.classList.add("ping");
  });
}

/* ---------- numbers in the heading ---------- */
const total = (key) => members.reduce((sum, m) => sum + m[key], 0);
$("#lbStats").innerHTML = [
  ["Members", members.length],
  ["Events completed", total("events")],
  ["Service hours", total("hours")],
]
  .map(
    ([label, v]) => `<li><b data-count="${v}">0</b><span>${label}</span></li>`,
  )
  .join("");
document
  .querySelectorAll("[data-count]")
  .forEach((el) => count(el, Number(el.dataset.count)));

render();
