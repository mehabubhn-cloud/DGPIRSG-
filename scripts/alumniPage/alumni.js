// Alumni wall. Front-end demo: all people come from data/alumniData.js.
import { renderHeader } from "../component/header.js";
import { renderFooter } from "../component/footer.js";
import { alumni } from "../../data/alumniData.js";
import { TYPES, badgeSvg } from "../progressPage/badgeArt.js";

renderHeader("#mainHeader", "off");
renderFooter("#mainFooter");

const $ = (s) => document.querySelector(s);
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const month = (d) =>
  new Date(d + "T00:00").toLocaleDateString("en-GB", {
    month: "short",
    year: "numeric",
  });
const year = (d) => d.slice(0, 4);
const RANKS = {
  sohochar: "Sohochar",
  member: "Member",
  arm: "ARM",
  rm: "RM",
  srm: "SRM",
  alumni: "Alumni",
};
const HUES = { A: 152, B: 208, C: 28, D: 268, E: 96, F: 6 };
const people = [...alumni].sort(
  (a, b) => b.batch - a.batch || a.name.localeCompare(b.name),
);
const points = (p) => p.highlights.reduce((n, h) => n + h.points, 0);
const count = (p, type) => p.highlights.filter((h) => h.type === type).length;

/* ---------- photos: initials until a real file exists ---------- */
const found = new Map();
const face = (p, cls = "") => `
  <span class="alFace ${cls}" style="--h:${HUES[p.subunit.slice(-1)] ?? 152}" data-photo="${esc(p.photo)}">
    ${esc(
      p.name
        .split(" ")
        .map((w) => w[0])
        .slice(0, 2)
        .join(""),
    )}
  </span>`;
function loadPhotos(root) {
  root.querySelectorAll("[data-photo]").forEach((box) => {
    const src = new URL(
      `../../assets/alumni/${box.dataset.photo}`,
      import.meta.url,
    ).href;
    if (!found.has(src)) {
      found.set(
        src,
        new Promise((done) => {
          const img = new Image();
          img.onload = () => done(true);
          img.onerror = () => done(false);
          img.src = src;
        }),
      );
    }
    found.get(src).then((ok) => {
      if (ok) box.innerHTML = `<img src="${src}" alt="">`;
    });
  });
}

/* ---------- top of page ---------- */
const srms = people
  .filter((p) => p.journey.srm)
  .sort((a, b) => a.journey.srm.localeCompare(b.journey.srm));
$("#alStats").innerHTML = [
  [people.length, "Alumni"],
  [new Set(people.map((p) => p.batch)).size, "Batches"],
  [srms.length, "Past SRMs"],
  [
    people.reduce((n, p) => n + p.serviceHours, 0).toLocaleString("en-GB"),
    "Service hours",
  ],
]
  .map(([n, label]) => `<div><dt>${label}</dt><dd>${n}</dd></div>`)
  .join("");

$("#alSrms").innerHTML = srms
  .map(
    (p) => `
  <button type="button" class="alSrm" data-id="${p.id}">
    <span>${year(p.journey.srm)}–${year(p.journey.alumni)}</span>
    ${face(p)}
    <b>${esc(p.name)}</b>
    <small>${esc(p.department)} · ${esc(p.subunit)}</small>
  </button>`,
  )
  .join("");

/* ---------- wall ---------- */
const options = (label, values) =>
  `<option value="">${label}</option>` +
  values.map((v) => `<option>${esc(v)}</option>`).join("");
$("#alDept").innerHTML = options(
  "All departments",
  [...new Set(people.map((p) => p.department))].sort(),
);
$("#alUnit").innerHTML = options(
  "All subunits",
  [...new Set(people.map((p) => p.subunit))].sort(),
);
$("#alRank").innerHTML = options("Any rank", ["SRM", "RM", "ARM", "Member"]);

let shown = people;
let batch = 0;

function render() {
  const words = $("#alSearch").value.toLowerCase().split(/\s+/).filter(Boolean);
  const dept = $("#alDept").value,
    unit = $("#alUnit").value,
    rank = $("#alRank").value;
  const matched = people.filter((p) => {
    const text = [p.name, p.work.role, p.work.place, p.work.city, p.batch]
      .join(" ")
      .toLowerCase();
    return (
      (!dept || p.department === dept) &&
      (!unit || p.subunit === unit) &&
      (!rank || p.rank === rank) &&
      words.every((w) => text.includes(w))
    );
  });
  const years = [...new Set(matched.map((p) => p.batch))];
  if (batch && !years.includes(batch)) batch = 0;
  shown = batch ? matched.filter((p) => p.batch === batch) : matched;

  $("#alYears").innerHTML = [0, ...years]
    .map(
      (y) => `
    <button type="button" data-year="${y}" aria-pressed="${y === batch}">${y || "All years"}
      <small>${y ? matched.filter((p) => p.batch === y).length : matched.length}</small></button>`,
    )
    .join("");
  $("#alCount").textContent =
    `${shown.length} ${shown.length === 1 ? "person" : "people"}`;

  $("#alList").innerHTML = shown.length
    ? [...new Set(shown.map((p) => p.batch))]
        .map(
          (y) => `
        <h3>Passed out ${y}</h3>
        <div class="alGrid">${shown
          .filter((p) => p.batch === y)
          .map(
            (p) => `
          <button type="button" class="alCard" data-id="${p.id}">
            ${face(p)}
            <span class="alRank">${p.rank}</span>
            <b>${esc(p.name)}</b>
            <small>${esc(p.department)} · ${esc(p.subunit)}</small>
            <em>${esc(p.work.role)}</em>
          </button>`,
          )
          .join("")}
        </div>`,
        )
        .join("")
    : `<div class="alEmpty"><p>No one matches that yet.</p><button type="button" class="alBtn" data-clear>Clear filters</button></div>`;
  loadPhotos($("#alList"));
}

["alSearch", "alDept", "alUnit", "alRank"].forEach((id) =>
  $("#" + id).addEventListener("input", render),
);

$("#alQuotes").innerHTML = srms
  .slice(-6)
  .reverse()
  .map(
    (p) => `
  <figure>
    <blockquote>${esc(p.advice)}</blockquote>
    <figcaption><button type="button" data-id="${p.id}">${face(p, "small")}<span><b>${esc(p.name)}</b>SRM, passed out ${p.batch}</span></button></figcaption>
  </figure>`,
  )
  .join("");

/* ---------- profile ---------- */
const dialog = $("#alDialog");
let open = null;
let list = people;
let tab = "overview";

function panel(p) {
  if (tab === "journey") {
    // ranks and highlights on one timeline
    const entries = [
      ...Object.keys(RANKS)
        .filter((k) => p.journey[k])
        .map((k) => ({
          date: p.journey[k],
          rank: true,
          title:
            k === "sohochar"
              ? "Joined as Sohochar"
              : k === "alumni"
                ? "Became an alumnus"
                : `Became ${RANKS[k]}`,
        })),
      ...p.highlights,
    ].sort((a, b) => a.date.localeCompare(b.date));
    return `<ol class="alTimeline">${entries
      .map(
        (e) => `
      <li class="${e.rank ? "rank" : ""}" style="--c:${e.rank ? "var(--gold)" : TYPES[e.type].colour}">
        <time>${month(e.date)}</time><b>${esc(e.title)}</b>${e.rank ? "" : `<small>${TYPES[e.type].one}</small>`}
      </li>`,
      )
      .join("")}</ol>`;
  }
  if (tab === "achievements") {
    return ["award", "certificate", "badge", "logbook", "event"]
      .filter((t) => count(p, t))
      .map(
        (t) => `
      <h4>${TYPES[t].label} <span>${count(p, t)}</span></h4>
      <ul class="alAwards">${p.highlights
        .filter((h) => h.type === t)
        .map(
          (h) => `
        <li>${badgeSvg(h)}<span><b>${esc(h.title)}</b><small>${month(h.date)}</small></span></li>`,
        )
        .join("")}</ul>`,
      )
      .join("");
  }
  const facts = [
    ["Department", p.department],
    ["Subunit", p.subunit],
    ["Highest rank", p.rank],
    ["Active years", `${year(p.journey.sohochar)}–${year(p.journey.alumni)}`],
    ["Now", `${p.work.role}, ${p.work.place}`],
    ["Lives in", p.work.city],
  ];
  const awards = p.highlights.filter((h) => h.type === "award");
  return `
    <dl class="alFacts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
    <dl class="alNumbers">
      ${[
        [p.camps, "Camps"],
        [p.serviceHours, "Service hours"],
        [points(p), "Points"],
        [count(p, "badge"), "Badges"],
        [count(p, "certificate"), "Certificates"],
        [awards.length, "Awards"],
      ]
        .map(([n, k]) => `<div><dt>${k}</dt><dd>${n}</dd></div>`)
        .join("")}
    </dl>
    ${awards.length ? `<p class="alBest">★ ${awards.map((a) => esc(a.title)).join(" · ")}</p>` : ""}
    <h4>A favourite memory</h4><p>${esc(p.memory)}</p>
    <h4>Advice for new rovers</h4><p>${esc(p.advice)}</p>
    ${p.showContact && p.email ? `<h4>Contact</h4><p><a href="mailto:${esc(p.email)}">${esc(p.email)}</a></p>` : ""}`;
}

function drawPanel() {
  dialog
    .querySelectorAll("[role=tab]")
    .forEach((t) => t.setAttribute("aria-selected", t.dataset.tab === tab));
  const box = dialog.querySelector(".alPanel");
  box.innerHTML = panel(open);
  box.scrollTop = 0;
}

function show(id) {
  open = people.find((p) => p.id === id);
  if (!open) return;
  if (!list.includes(open)) list = people;
  dialog.innerHTML = `
    <header>
      <button type="button" class="alClose" data-d="close" aria-label="Close">×</button>
      ${face(open, "big")}
      <div><h2 id="alName">${esc(open.name)}</h2><p>${open.rank} · passed out ${open.batch}</p></div>
    </header>
    <div class="alTabs" role="tablist">
      ${[
        ["overview", "Overview"],
        ["journey", "Rover journey"],
        ["achievements", "Achievements"],
      ]
        .map(
          ([k, label]) =>
            `<button type="button" role="tab" data-tab="${k}">${label}</button>`,
        )
        .join("")}
    </div>
    <div class="alPanel" role="tabpanel" tabindex="0"></div>
    <footer>
      <button type="button" class="alBtn" data-d="-1">← Previous</button>
      ${open.progressId ? `<a class="alBtn primary" href="../progressPage/progress.html?id=${encodeURIComponent(open.progressId)}">Full progress trail</a>` : ""}
      <button type="button" class="alBtn" data-d="1">Next →</button>
    </footer>`;
  drawPanel();
  loadPhotos(dialog);
  if (!dialog.open) dialog.showModal();
  // the content was replaced, so keep focus inside for the arrow keys
  if (!dialog.contains(document.activeElement))
    dialog.querySelector(".alPanel").focus({ preventScroll: true });
  history.replaceState(null, "", "#" + id);
}

const step = (n) =>
  show(list[(list.indexOf(open) + n + list.length) % list.length].id);

dialog.addEventListener("click", (ev) => {
  if (ev.target === dialog) return dialog.close();
  const t = ev.target.closest("[data-tab]");
  if (t) {
    tab = t.dataset.tab;
    return drawPanel();
  }
  const d = ev.target.closest("[data-d]")?.dataset.d;
  if (d === "close") dialog.close();
  else if (d) {
    step(+d);
    dialog.querySelector(`[data-d="${d}"]`).focus();
  }
});
dialog.addEventListener("keydown", (ev) => {
  if (ev.key === "ArrowLeft") step(-1);
  if (ev.key === "ArrowRight") step(1);
});
dialog.addEventListener("close", () =>
  history.replaceState(null, "", location.pathname + location.search),
);

$("#alumniPage").addEventListener("click", (ev) => {
  if (ev.target.closest("dialog")) return;
  const b = ev.target.closest("button");
  if (!b) return;
  if (b.dataset.id) {
    tab = "overview";
    list = b.closest("#alList") ? shown : b.closest("#alSrms") ? srms : people;
    show(b.dataset.id);
  } else if (b.dataset.year !== undefined) {
    batch = +b.dataset.year;
    render();
    $(`#alYears [data-year="${batch}"]`).focus({ preventScroll: true });
  } else if (b.hasAttribute("data-clear")) {
    ["alSearch", "alDept", "alUnit", "alRank"].forEach(
      (id) => ($("#" + id).value = ""),
    );
    batch = 0;
    render();
  }
});

$("#alForm").addEventListener("submit", (ev) => {
  ev.preventDefault();
  ev.target.reset();
  $("#alSent").textContent = "Thank you. This is a demo, so nothing was sent.";
});

const stars = $(".alStars");
stars.innerHTML = Array.from(
  { length: 40 },
  (_, i) =>
    `<i style="left:${(i * 37) % 100}%;top:${(i * 53) % 62}%;--d:${(i % 7) * 0.6}s"></i>`,
).join("");

render();
loadPhotos($("#alSrms"));
loadPhotos($("#alQuotes"));
const route = () => {
  if (location.hash) show(location.hash.slice(1));
};
addEventListener("hashchange", route);
route();
