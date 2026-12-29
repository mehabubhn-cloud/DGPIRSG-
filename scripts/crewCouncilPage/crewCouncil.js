/* ==========================================================================
   Crew Council — public page: round table, seats, departments, past councils
   ========================================================================== */
import {
  renderHeader,
  setHeaderTint,
  clearHeaderTint,
} from "../component/header.js";
import { renderFooter } from "../component/footer.js";
import { TERM, MAX_TEAMS, SEATS, DEPARTMENTS, PAST } from "./crewData.js";
import { sceneArt, SKY } from "./crewArt.js";

renderHeader("#mainHeader", "off");
renderFooter("#footer");

const AUTH = "../../HTML/authPage/auth.html";
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (t) =>
  String(t ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const body = document.body;
const still = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches ||
  body.classList.contains("cc-plain");
const go = (el, block = "start") =>
  el.scrollIntoView({ block, behavior: still() ? "auto" : "smooth" });

const dept = (id) => DEPARTMENTS.find((d) => d.seat === id);
const dutiesOf = (s) => s.duties ?? dept(s.id)?.duties ?? [];
const initials = (n) =>
  n
    .replace(/^Md\.\s*/, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
const hue = (n) =>
  [...n].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 11);
const face = (s) => {
  const p = s.holder;
  if (!p) return `<span class="ccFace empty">+</span>`;
  return `<span class="ccFace" style="--hue:${hue(p.name)}">${esc(initials(p.name))}${p.photo ? `<img src="${esc(p.photo)}" alt="" />` : ""}</span>`;
};
// a missing photo falls back to the initials
document.addEventListener(
  "error",
  (e) => e.target.matches?.(".ccFace img") && e.target.remove(),
  true,
);

/* ---------- term ---------- */
const start = new Date(TERM.from);
const end = new Date(start);
end.setMonth(end.getMonth() + TERM.months);
const fmt = (d) =>
  d.toLocaleDateString("en-GB", { month: "short", year: "numeric" });
const used = Math.min(
  100,
  Math.max(0, ((Date.now() - start) / (end - start)) * 100),
);
const daysLeft = Math.max(0, Math.ceil((end - Date.now()) / 86400000));
/* ---------- teams: who is where ---------- */
const matesOf = (s) => s.assistants ?? [];
const asstPost = (s) => s.assistantPost ?? `Assistant ${s.post}`;
const places = SEATS.flatMap((s) => [s.holder, ...matesOf(s)]);
const roles = new Map(); // name -> [{ seat, lead }]
SEATS.forEach((s) => {
  if (s.kind !== "Officer" && s.kind !== "Department") return;
  [s.holder, ...matesOf(s)].forEach(
    (p, i) =>
      p &&
      roles.set(p.name, [
        ...(roles.get(p.name) ?? []),
        { seat: s, lead: i === 0 },
      ]),
  );
});
const count = (p) => roles.get(p.name)?.length ?? 0;
const badge = (p) =>
  count(p)
    ? `<em class="ccCount ${count(p) > MAX_TEAMS ? "over" : ""}">${count(p)} of ${MAX_TEAMS} teams</em>`
    : "";
// tell whoever edits the data when the team rule is broken
const broken = [...roles]
  .flatMap(([name, list]) => [
    list.length > MAX_TEAMS
      ? `${name} is in ${list.length} teams (most allowed: ${MAX_TEAMS}).`
      : "",
    list.filter((r) => r.lead).length > 1
      ? `${name} leads more than one team.`
      : "",
  ])
  .filter(Boolean);

$("#ccFacts").innerHTML = [
  [new Set(places.filter(Boolean).map((p) => p.name)).size, "people"],
  [SEATS.filter((s) => s.assistants).length, "teams"],
  [places.filter((p) => !p).length, "open places"],
  [daysLeft, "days left in term"],
]
  .map(
    ([n, label]) =>
      `<li><b data-count="${n}">${n}</b><span>${label}</span></li>`,
  )
  .join("");

/* ---------- private room link: council members only ---------- */
let session = null;
try {
  session = JSON.parse(sessionStorage.getItem("dgpirs-session"));
} catch {
  /* treated as signed out */
}
$("#ccEnter").addEventListener("click", (e) => {
  if (session?.role === "council") return;
  e.preventDefault();
  $("#ccLockNote").innerHTML = session
    ? "🔒 The council room is only for council members."
    : `🔒 Only council members can enter. <a href="${AUTH}#login">Log in</a>`;
});

/* ---------- round table with team branches ---------- */
const stage = $("#ccStage");
const NS = "http://www.w3.org/2000/svg";
const wires = document.createElementNS(NS, "svg");
wires.setAttribute("class", "ccWires");
wires.setAttribute("aria-hidden", "true");
stage.prepend(wires);

const short = (p) =>
  p ? p.name.replace(/^Md\.\s*/, "").split(" ")[0] : "Empty";
const nodes = []; // { el, seat, slot (-1 = leader), person, path }
function chair(s, p, slot, i) {
  const el = document.createElement("button");
  el.type = "button";
  el.className = `ccChair ${slot < 0 ? "lead" : "mate"} ${p ? "" : "is-empty"}`;
  el.dataset.seat = s.id;
  el.style.setProperty("--i", i);
  el.setAttribute(
    "aria-label",
    `${slot < 0 ? s.post : asstPost(s)}: ${p?.name ?? "empty place"}`,
  );
  el.innerHTML = `${face({ holder: p })}<small>${esc(short(p))}</small>`;
  stage.append(el);
  let path = null;
  if (slot >= 0) {
    path = document.createElementNS(NS, "path");
    path.setAttribute("pathLength", "1");
    if (!p) path.classList.add("open");
    wires.append(path);
  }
  nodes.push({ el, seat: s, slot, person: p, path });
}
SEATS.forEach((s, i) => chair(s, s.holder, -1, i));
SEATS.forEach((s, i) =>
  matesOf(s).forEach((p, n) => chair(s, p, n, i + n + 1)),
);

let selected = "srm";
let tracing = null; // a person's name while their teams are lit

const view = $("#ccView");
let whole = false; // small screens: the whole table shrunk to fit

function layout() {
  const W = stage.clientWidth;
  const H = stage.clientHeight;
  const cx = W / 2;
  const cy = H / 2;
  const rx = W / 2 - 130;
  const ry = H / 2 - 130;
  wires.setAttribute("viewBox", `0 0 ${W} ${H}`);
  const step = (Math.PI * 2) / SEATS.length;
  const lead = {};
  nodes.forEach((n) => {
    const k = SEATS.indexOf(n.seat);
    const a = k * step;
    let x = cx + Math.sin(a) * rx;
    let y = cy - Math.cos(a) * ry;
    if (n.slot >= 0) {
      const total = matesOf(n.seat).length;
      const side = total === 1 ? 0 : n.slot * 2 - 1;
      // branch outwards, away from the table
      const b = a + side * step * 0.27;
      x = cx + Math.sin(b) * (rx + 96);
      y = cy - Math.cos(b) * (ry + 96);
      const from = lead[n.seat.id];
      const mx = (from.x + x) / 2;
      const my = (from.y + y) / 2;
      n.path.setAttribute(
        "d",
        `M${from.x} ${from.y}Q${mx + (from.y - y) * 0.16} ${my + (x - from.x) * 0.16} ${x} ${y}`,
      );
    } else lead[n.seat.id] = { x, y };
    n.el.style.left = `${x}px`;
    n.el.style.top = `${y}px`;
    n.x = x;
  });
  fit();
}

/* ---------- panning on small screens ---------- */
function fit() {
  const small = stage.offsetWidth > view.clientWidth + 1;
  $("#ccHint").hidden = !small && !whole;
  stage.style.zoom = whole ? view.clientWidth / stage.offsetWidth : "";
  lens();
}
/* like a watch screen: circles are biggest in the middle of the view */
function lens() {
  const flat = whole || stage.offsetWidth <= view.clientWidth + 1 || still();
  const mid = view.scrollLeft + view.clientWidth / 2;
  nodes.forEach((n) => {
    const far = Math.min(1, Math.abs(n.x - mid) / (view.clientWidth * 0.62));
    n.el.style.scale = flat ? "" : (1.2 - far * far * 0.5).toFixed(3);
  });
}
function centre(id, smooth = true) {
  const n = nodes.find((x) => x.seat.id === id && x.slot < 0);
  if (!n || whole) return;
  view.scrollTo({
    left: n.x - view.clientWidth / 2,
    behavior: smooth && !still() ? "smooth" : "instant",
  });
}
view.addEventListener("scroll", () => requestAnimationFrame(lens), {
  passive: true,
});
$("#ccWhole").addEventListener("click", (e) => {
  whole = !whole;
  e.currentTarget.setAttribute("aria-pressed", String(whole));
  e.currentTarget.textContent = whole
    ? "Back to close view"
    : "See whole table";
  fit();
  centre(selected, false);
  lens();
});
// with a mouse, drag to move
let drag = null;
view.addEventListener("pointerdown", (e) => {
  if (e.pointerType === "mouse")
    drag = { x: e.clientX, left: view.scrollLeft, moved: false };
});
addEventListener("pointermove", (e) => {
  if (!drag) return;
  if (Math.abs(e.clientX - drag.x) > 5) drag.moved = true;
  view.scrollLeft = drag.left - (e.clientX - drag.x);
});
addEventListener("pointerup", () => setTimeout(() => (drag = null)));
view.addEventListener("click", (e) => drag?.moved && e.stopPropagation(), true);

function light() {
  stage.classList.toggle("tracing", Boolean(tracing));
  nodes.forEach((n) => {
    const on = tracing ? n.person?.name === tracing : n.seat.id === selected;
    const teamShown = tracing ? on : n.seat.id === selected;
    n.el.classList.toggle("on", on);
    n.el.setAttribute("aria-pressed", String(!tracing && n.slot < 0 && on));
    n.path?.classList.toggle("on", teamShown);
    if (n.slot >= 0) n.el.classList.toggle("shown", teamShown);
  });
}

const who = (p, post, note) =>
  p
    ? `<button type="button" class="ccMate" data-person="${esc(p.name)}">${face({ holder: p })}<span><b>${esc(p.name)}</b><small>${esc(post)}${note}</small></span>${badge(p)}</button>`
    : `<div class="ccMate">${face({ holder: null })}<span><b>Empty place</b><small>${esc(post)}</small></span></div>`;

function select(id) {
  const s = SEATS.find((x) => x.id === id);
  selected = id;
  tracing = null;
  light();
  const box = $("#ccDetail");
  box.innerHTML = `
    <header>${face(s)}<div><p>${esc(s.kind)}</p><h3>${esc(s.post)}</h3>
      <strong>${s.holder ? `${esc(s.holder.name)} · ${esc(s.holder.subunit)}` : "This seat is empty"}</strong></div></header>
    ${
      s.assistants
        ? `<h4>The team</h4><div class="ccTeam">${who(s.holder, s.post, " · Leader")}${matesOf(
            s,
          )
            .map((p) => who(p, asstPost(s), " · can act for the leader"))
            .join("")}</div>
      <p class="ccTerm ccTrace" id="ccTrace">Tap a name to light up every team that person is in.</p>`
        : ""
    }
    <ul>${dutiesOf(s)
      .map((d, i) => `<li style="--i:${i}">${esc(d)}</li>`)
      .join("")}</ul>
    ${
      s.appointed
        ? `<p class="ccTerm">Adult leader: appointed, not elected.</p>`
        : `<p class="ccTerm">One term is ${TERM.months} months. One person may hold a post for up to ${TERM.maxTerms} terms.</p>
         <div class="ccBar" style="--p:${used.toFixed(0)}%"><i></i></div>
         <p class="ccDates"><span>${fmt(start)}</span><span>${daysLeft} days left</span><span>${fmt(end)}</span></p>`
    }
    ${dept(s.id) ? `<button type="button" class="ccBtn ghost" data-dept="${s.id}">Open ${esc(dept(s.id).name)} ↓</button>` : ""}`;
  box.classList.remove("swap");
  void box.offsetWidth;
  box.classList.add("swap");
}
stage.addEventListener("click", (e) => {
  const chairEl = e.target.closest(".ccChair");
  if (!chairEl) return;
  // from the overview, a tap zooms back in on that team
  if (whole) $("#ccWhole").click();
  select(chairEl.dataset.seat);
  centre(chairEl.dataset.seat);
});
$("#ccDetail").addEventListener("click", (e) => {
  const name = e.target.closest("[data-person]")?.dataset.person;
  if (!name) return;
  tracing = name;
  light();
  $("#ccTrace").innerHTML =
    `<b>${esc(name)}</b>: ${(roles.get(name) ?? []).map((r) => `${r.lead ? "leads" : "assists"} ${esc(dept(r.seat.id)?.name ?? r.seat.post)}`).join(", ")}.`;
});
$("#ccWarn").textContent = broken.join(" ");
stage.classList.add("wide");
new ResizeObserver(() => {
  layout();
  centre(selected, false);
}).observe(view);
layout();
select("srm");
centre("srm", false);

/* ---------- seat cards ---------- */
$("#ccGrid").innerHTML = SEATS.map(
  (
    s,
    i,
  ) => `<li class="ccReveal" data-kind="${s.kind}" data-empty="${!s.holder || matesOf(s).includes(null)}" style="--i:${i % 4}">
    <button type="button" class="ccSeat ccTilt" data-seat="${s.id}">${face(s)}
      <b>${esc(s.holder?.name ?? "Empty seat")}</b><span>${esc(s.post)}</span><small>${esc(s.holder?.subunit ?? "Waiting for someone")}</small>${
        s.assistants
          ? `<small class="ccWith">With ${matesOf(s)
              .map((p) => esc(p?.name ?? "an empty place"))
              .join(" and ")}</small>`
          : ""
      }</button></li>`,
).join("");
$("#ccGrid").addEventListener("click", (e) => {
  const card = e.target.closest("[data-seat]");
  if (!card) return;
  select(card.dataset.seat);
  go(view, "center");
  centre(card.dataset.seat, false);
});
$("#ccFilter").addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const kind = btn.dataset.kind;
  $$("button", e.currentTarget).forEach((b) =>
    b.setAttribute("aria-pressed", String(b === btn)),
  );
  $$("#ccGrid li").forEach((li) => {
    li.hidden = kind
      ? kind === "empty"
        ? li.dataset.empty !== "true"
        : li.dataset.kind !== kind
      : false;
    li.classList.add("in");
  });
});

/* ---------- departments ---------- */
$("#ccDeptNav").innerHTML = DEPARTMENTS.map(
  (d) => `<button type="button" data-dept="${d.seat}">${esc(d.name)}</button>`,
).join("");
$("#ccDepts").innerHTML = DEPARTMENTS.map((d, i) => {
  const s = SEATS.find((x) => x.id === d.seat);
  const [l1, l2, d1, d2, accent] = SKY[d.scene] ?? SKY.camp;
  return `<section class="ccDept ${i % 2 ? "flip" : ""}" id="dept-${d.seat}" data-scene="${d.scene}" style="--l1:${l1};--l2:${l2};--d1:${d1};--d2:${d2};--c:${accent}">
    <div class="ccScene ccReveal"><button type="button" class="ccPlay" aria-label="Play the ${esc(d.name)} picture again">${sceneArt(d.scene)}</button></div>
    <article class="ccInfo ccTilt ccReveal">
      <p class="ccNum">Department ${i + 1} of ${DEPARTMENTS.length}</p>
      <h3>${esc(d.name)}</h3>
      <p class="ccLine">${esc(d.line)}</p>
      <div class="ccHead">${face(s)}<span><b>${esc(s.holder?.name ?? "Seat empty")}</b><small>${esc(s.post)}</small></span></div>
      <div class="ccAssist"><p>Assistants · can act for the leader</p>${matesOf(
        s,
      )
        .map(
          (p) =>
            `<div class="ccHead">${face({ holder: p })}<span><b>${esc(p?.name ?? "Empty place")}</b><small>${esc(asstPost(s))}</small></span></div>`,
        )
        .join("")}</div>
      <ul>${d.duties.map((x, n) => `<li style="--i:${n}">${esc(x)}</li>`).join("")}</ul>
      <button type="button" class="ccBtn ghost" data-table="${d.seat}">See the seat at the table ↑</button>
    </article>
  </section>`;
}).join("");

document.addEventListener("click", (e) => {
  const open = e.target.closest("[data-dept]");
  if (open) return go($(`#dept-${open.dataset.dept}`));
  const seat = e.target.closest("[data-table]");
  if (seat) {
    select(seat.dataset.table);
    go(view, "center");
    return centre(seat.dataset.table, false);
  }
  const play = e.target.closest(".ccPlay");
  if (play) {
    play.classList.remove("go");
    void play.offsetWidth;
    play.classList.add("go");
  }
});

/* ---------- past councils ---------- */
const years = Object.keys(PAST);
function showYear(year) {
  $("#ccYears").innerHTML = years
    .map(
      (y) =>
        `<button type="button" data-year="${y}" aria-pressed="${y === year}">${y}</button>`,
    )
    .join("");
  $("#ccPast").innerHTML = PAST[year]
    .map(
      ([post, name], i) =>
        `<li style="--i:${i}">${face({ holder: { name } })}<span><b>${esc(name)}</b><small>${esc(post)}</small></span></li>`,
    )
    .join("");
}
$("#ccYears").addEventListener("click", (e) => {
  const year = e.target.closest("[data-year]")?.dataset.year;
  if (!year) return;
  showYear(year);
  $(`[data-year="${year}"]`).focus({ preventScroll: true });
});
if (years.length) showYear(years[0]);
else $("#past").remove();

/* ---------- section menu, header colour ---------- */
const sections = [
  ["table", "Table"],
  ["members", "Seats"],
  ["departments", "Departments"],
  ["past", "Past"],
];
$("#ccLinks").innerHTML = sections
  .map(([id, label]) => `<a href="#${id}">${label}</a>`)
  .join("");

let scene = null;
function tint() {
  if (body.classList.contains("cc-plain")) return clearHeaderTint();
  const h = scene ? SKY[scene][5] : 28;
  setHeaderTint({
    h,
    s: 50,
    h2: (h + 40) % 360,
    hiL: `hsl(${h} 65% 32%)`,
    hiD: `hsl(${h} 80% 72%)`,
  });
}
let queued = false;
let current = "";
function onScroll() {
  queued = false;
  const mid = innerHeight * 0.45;
  const at = (el) => el.getBoundingClientRect().top < mid;
  const inDept = $$(".ccDept").filter(at).at(-1);
  const next =
    inDept && inDept.getBoundingClientRect().bottom > mid
      ? inDept.dataset.scene
      : null;
  if (next !== scene) {
    scene = next;
    tint();
  }
  const now =
    sections
      .map(([id]) => id)
      .filter(
        (id) => document.getElementById(id) && at(document.getElementById(id)),
      )
      .at(-1) ?? "";
  if (now === current) return;
  current = now;
  $$("#ccLinks a").forEach((a) => {
    const on = a.hash === `#${now}`;
    a.classList.toggle("on", on);
    if (on)
      a.parentElement.scrollTo({
        left: a.offsetLeft - 40,
        behavior: still() ? "auto" : "smooth",
      });
  });
}
addEventListener(
  "scroll",
  () => {
    if (!queued) requestAnimationFrame(onScroll);
    queued = true;
  },
  { passive: true },
);
tint();
onScroll();

/* ---------- theme on / off ---------- */
document.documentElement.style.overflowAnchor = "none";
$("#ccSwitch").addEventListener("click", (e) => {
  const anchor = $$(".ccHero, .ccSec, .ccDept")
    .filter((el) => el.getBoundingClientRect().top < innerHeight * 0.45)
    .at(-1);
  const before = anchor?.getBoundingClientRect().top;
  const plain = body.classList.toggle("cc-plain");
  e.currentTarget.setAttribute("aria-checked", String(!plain));
  lens();
  if (anchor)
    scrollBy({
      top: anchor.getBoundingClientRect().top - before,
      behavior: "instant",
    });
  tint();
});

/* ---------- entrance, count-up, tilt ---------- */
const seen = new IntersectionObserver(
  (entries) =>
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("in");
      seen.unobserve(en.target);
    }),
  { rootMargin: "0px 0px -6% 0px" },
);
$$(".ccReveal, .ccStage, .ccDept").forEach((el) => seen.observe(el));

if (!still()) {
  $$("[data-count]").forEach((el) => {
    const to = Number(el.dataset.count);
    let t0;
    const step = (t) => {
      t0 ??= t;
      const k = Math.min(1, (t - t0) / 1200);
      el.textContent = Math.round(to * (1 - (1 - k) ** 3));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

if (matchMedia("(pointer: fine)").matches) {
  let held;
  const level = () => {
    held?.style.removeProperty("--rx");
    held?.style.removeProperty("--ry");
  };
  $("#crewPage").addEventListener("pointermove", (e) => {
    const card = still() ? null : e.target.closest(".ccTilt, .ccStage");
    if (card !== held) level();
    held = card;
    if (!card) return;
    const box = card.getBoundingClientRect();
    const force = card.matches(".ccStage") ? 4 : 9;
    card.style.setProperty(
      "--ry",
      `${(((e.clientX - box.left) / box.width - 0.5) * force).toFixed(2)}deg`,
    );
    card.style.setProperty(
      "--rx",
      `${((0.5 - (e.clientY - box.top) / box.height) * force).toFixed(2)}deg`,
    );
  });
  $("#crewPage").addEventListener("pointerleave", level);
}
