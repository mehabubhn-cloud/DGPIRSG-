// Resource library + camp checklist. Front-end only; content lives in data/resources/.
import { renderHeader } from "../component/header.js";
import { renderFooter } from "../component/footer.js";
import { knots } from "./knots.js";
import { lashings } from "./lashings.js";
import { firstAid } from "./firstAid.js";
import { campCraft } from "./campCraft.js";
import { scoutBasics } from "./scoutBasics.js";
import { training } from "./training.js";
import { logBook } from "./logBook.js";
import { camps } from "./camps.js";

renderHeader("#mainHeader", "off");
renderFooter("#mainFooter");

const CATS = [
  {
    id: "knots",
    name: "Knots",
    items: knots,
    c: "#8a5a2b",
    icon: '<path d="M4 8c8 0 8 8 16 8M4 16c8 0 8-8 16-8"/><circle cx="12" cy="12" r="2.5"/>',
  },
  {
    id: "lashings",
    name: "Lashings",
    items: lashings,
    c: "#a2701d",
    icon: '<path d="M10 3h4v18h-4zM3 10h18v4H3zM8 8l8 8M16 8l-8 8"/>',
  },
  {
    id: "firstaid",
    name: "First Aid",
    items: firstAid,
    c: "#b33a3a",
    icon: '<path d="M9 4h6v5h5v6h-5v5H9v-5H4V9h5z"/>',
  },
  {
    id: "campcraft",
    name: "Camp Craft",
    items: campCraft,
    c: "#14804f",
    icon: '<path d="M12 4 2.5 20h19zM12 4v16M9 20l3-5 3 5"/>',
  },
  {
    id: "basics",
    name: "Scout Basics",
    items: scoutBasics,
    c: "#3f5fb5",
    icon: '<path d="M12 3c2 3 2 6 0 9-2-3-2-6 0-9ZM12 12c-1-4-7-5-7 0 0 2 2 3 4 2M12 12c1-4 7-5 7 0 0 2-2 3-4 2M8 17h8M12 12v9"/>',
  },
  {
    id: "training",
    name: "Training PDFs",
    items: training,
    c: "#5a6772",
    icon: '<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7"/>',
  },
  {
    id: "logbook",
    name: "Log Book Help",
    items: logBook,
    c: "#8a4b86",
    icon: '<path d="M4 5c3-1.5 6-1 8 1 2-2 5-2.5 8-1v14c-3-1-6-.5-8 1.5-2-2-5-2.5-8-1.5ZM12 6v14"/>',
  },
];
const ALL = CATS.flatMap((cat) => cat.items.map((item) => ({ ...item, cat })));
const byId = new Map(ALL.map((i) => [i.id, i]));

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const icon = (path) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;

/* saved guides and ticked items stay in this browser only */
function load(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value && typeof value === typeof fallback ? value : fallback;
  } catch {
    return fallback;
  }
}
function store(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage blocked: the page still works until reload */
  }
}

/* ---------- pictures: real file if it exists, otherwise a plain placeholder ---------- */
const found = new Map();
const picture = (item) => `
  <span class="rsPic" style="--c:${item.cat.c}" data-img="${esc(item.image)}">
    ${icon(item.cat.icon)}<small>Picture coming soon</small>
  </span>`;

function loadPictures(root) {
  root.querySelectorAll("[data-img]").forEach((box) => {
    const src = new URL(
      `../../assets/resources/${box.dataset.img}`,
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

/* ---------- library ---------- */
let saved = load("dgpirs-saved", []);
if (!Array.isArray(saved)) saved = [];
let category = "";
let savedOnly = false;

const card = (item) => `
  <article class="rsCard">
    <button type="button" class="rsOpen" data-open="${item.id}">
      ${picture(item)}
      <span class="rsText"><em style="color:${item.cat.c}">${item.cat.name} · ${item.level}</em><b>${esc(item.title)}</b><span>${esc(item.summary)}</span></span>
    </button>
    <button type="button" class="rsStar" data-save="${item.id}" aria-pressed="${saved.includes(item.id)}" aria-label="Save ${esc(item.title)}">★</button>
  </article>`;

function renderList() {
  const words = $("#rsSearch").value.toLowerCase().split(/\s+/).filter(Boolean);
  const level = $("#rsLevel").value;
  const list = ALL.filter((i) => {
    const text = [i.title, i.summary, i.uses, i.cat.name, ...i.steps]
      .join(" ")
      .toLowerCase();
    return (
      (!category || i.cat.id === category) &&
      (!level || i.level === level) &&
      (!savedOnly || saved.includes(i.id)) &&
      words.every((w) => text.includes(w))
    );
  });
  $("#rsCount").textContent =
    `${list.length} ${list.length === 1 ? "resource" : "resources"}`;
  $("#rsList").innerHTML = list.length
    ? CATS.filter((c) => list.some((i) => i.cat === c))
        .map(
          (c) =>
            `<h2 class="rsGroupTitle">${c.name}</h2><div class="rsGrid">${list
              .filter((i) => i.cat === c)
              .map(card)
              .join("")}</div>`,
        )
        .join("")
    : `<div class="rsEmpty"><p>${savedOnly && !saved.length ? "Nothing saved yet. Tap ★ on a guide to keep it here." : "No resources match your search."}</p><button type="button" class="rsBtn" data-clear>Show everything</button></div>`;
  loadPictures($("#rsList"));
}

function renderCats() {
  $("#rsCats").innerHTML = CATS.map(
    (c) => `
    <button type="button" data-cat="${c.id}" aria-pressed="${category === c.id}" style="--c:${c.c}">
      ${icon(c.icon)}<b>${c.name}</b><small>${c.items.length}</small>
    </button>`,
  ).join("");
}

function toggleSave(id) {
  saved = saved.includes(id) ? saved.filter((x) => x !== id) : [...saved, id];
  store("dgpirs-saved", saved);
  $$(`[data-save="${id}"]`).forEach((b) =>
    b.setAttribute("aria-pressed", saved.includes(id)),
  );
}

/* ---------- reader ---------- */
const dialog = $("#rsDialog");
const youtube = (url) =>
  /^https:\/\/(www\.)?(youtube\.com|youtu\.be)\//.test(url);

function openGuide(id) {
  const i = byId.get(id);
  if (!i) return;
  const needsVideo = ["knots", "lashings", "campcraft", "firstaid"].includes(
    i.cat.id,
  );
  const video = youtube(i.video)
    ? `<a class="rsBtn video" href="${esc(i.video)}" target="_blank" rel="noopener">▶ Watch on YouTube</a>`
    : needsVideo
      ? `<a class="rsBtn" href="https://www.youtube.com/results?search_query=${encodeURIComponent(i.title + " scout tutorial")}" target="_blank" rel="noopener">Search on YouTube ↗</a>`
      : "";
  const file =
    i.cat.id !== "training"
      ? ""
      : i.file
        ? `<a class="rsBtn primary" href="${esc(i.file)}" download>Download PDF</a>`
        : `<button type="button" class="rsBtn" disabled>PDF not added yet</button>`;
  dialog.innerHTML = `
    <button type="button" class="rsClose" data-close aria-label="Close">×</button>
    ${picture(i)}
    <p class="rsKicker" style="color:${i.cat.c}">${i.cat.name} · ${i.level}</p>
    <h2 id="rsDialogTitle">${esc(i.title)}</h2>
    <p>${esc(i.summary)}</p>
    ${i.uses ? `<p class="rsUses"><b>Used for:</b> ${esc(i.uses)}</p>` : ""}
    ${i.steps.length ? `<ol>${i.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>` : ""}
    ${i.cat.id === "firstaid" ? `<p class="rsWarn">In an emergency, call 999 or get to a hospital. This page does not replace first aid training.</p>` : ""}
    <div class="rsDialogActions">
      ${video}${file}
      <button type="button" class="rsBtn rsSaveBtn" data-save="${i.id}" aria-pressed="${saved.includes(i.id)}">★ Save</button>
    </div>`;
  loadPictures(dialog);
  if (!dialog.open) dialog.showModal();
}
dialog.addEventListener("click", (ev) => {
  if (ev.target === dialog || ev.target.closest("[data-close]")) dialog.close();
});
dialog.addEventListener("close", () => {
  if (savedOnly) renderList();
});

/* ---------- checklist ---------- */
const state = load("dgpirs-checklist", {});
let camp = camps.find((c) => c.id === state.last) || camps[0];
const current = () => (state[camp.id] ||= { done: [], own: [] });
const allItems = () => [
  ...camp.items,
  ...current().own.map((name) => ({ name, group: "My items", own: true })),
];

function renderCamps() {
  $("#rsCamps").innerHTML = camps
    .map(
      (c) => `
    <button type="button" data-camp="${c.id}" aria-pressed="${c === camp}"><b>${c.name}</b><small>${c.days} ${c.days > 1 ? "days" : "day"}</small></button>`,
    )
    .join("");
}

function renderMeter() {
  const items = allItems();
  const done = items.filter((i) => current().done.includes(i.name)).length;
  const percent = items.length ? Math.round((done / items.length) * 100) : 0;
  $("#bagFill").style.transform = `translateY(${134 - 1.06 * percent}px)`;
  $("#rsPercent").textContent = `${percent}%`;
  $("#rsPacked").textContent =
    done === items.length
      ? "All packed. Ready to go!"
      : `${done} of ${items.length} packed`;
  $$("#rsGroups h3[data-group]").forEach((h) => {
    const mine = items.filter((i) => i.group === h.dataset.group);
    h.querySelector("span").textContent =
      `${mine.filter((i) => current().done.includes(i.name)).length}/${mine.length}`;
  });
}

function renderChecklist() {
  renderCamps();
  $("#rsCampName").textContent =
    `${camp.name} · ${camp.days} ${camp.days > 1 ? "days" : "day"}`;
  $("#rsCampNote").textContent = camp.note;
  const items = allItems();
  const groups = [...new Set(items.map((i) => i.group))];
  $("#rsGroups").innerHTML = groups
    .map(
      (g) => `
    <div class="rsGroup">
      <h3 data-group="${g}">${g}<span></span></h3>
      <ul>${items
        .filter((i) => i.group === g)
        .map(
          (i) => `
        <li>
          <label><input type="checkbox" value="${esc(i.name)}"${current().done.includes(i.name) ? " checked" : ""}><span>${esc(i.name)}</span></label>
          ${byId.has(i.guide) ? `<button type="button" class="rsLink" data-open="${i.guide}">Guide</button>` : ""}
          ${i.own ? `<button type="button" class="rsLink" data-remove="${esc(i.name)}" aria-label="Remove ${esc(i.name)}">Remove</button>` : ""}
        </li>`,
        )
        .join("")}
      </ul>
    </div>`,
    )
    .join("");
  renderMeter();
}

const saveList = () => {
  state.last = camp.id;
  store("dgpirs-checklist", state);
};

$("#rsGroups").addEventListener("change", (ev) => {
  const list = current();
  list.done = list.done.filter((n) => n !== ev.target.value);
  if (ev.target.checked) list.done.push(ev.target.value);
  saveList();
  renderMeter();
});

$("#rsAdd").addEventListener("submit", (ev) => {
  ev.preventDefault();
  const input = $("#rsNewItem");
  const name = input.value.trim();
  if (!name) return;
  if (allItems().some((i) => i.name.toLowerCase() === name.toLowerCase())) {
    input.setCustomValidity("That item is already on the list.");
    return input.reportValidity();
  }
  current().own.push(name);
  input.value = "";
  saveList();
  renderChecklist();
});
$("#rsNewItem").addEventListener("input", (ev) =>
  ev.target.setCustomValidity(""),
);
$("#rsPrint").addEventListener("click", () => window.print());
$("#rsReset").addEventListener("click", () => {
  if (!confirm(`Clear ticks and your own items for ${camp.name}?`)) return;
  state[camp.id] = { done: [], own: [] };
  saveList();
  renderChecklist();
});

/* ---------- tabs and clicks ---------- */
function showTab(name) {
  $$("[data-tab]").forEach((t) => {
    const on = t.dataset.tab === name;
    t.setAttribute("aria-selected", on);
    t.tabIndex = on ? 0 : -1;
    $(`#view-${t.dataset.tab}`).hidden = !on;
  });
}
$(".rsTabs").addEventListener("keydown", (ev) => {
  if (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight") return;
  const next = $$("[data-tab]").find((t) => t !== ev.target);
  next.focus();
  next.click();
});

$("#resourcePage").addEventListener("click", (ev) => {
  const b = ev.target.closest("button");
  if (!b) return;
  const d = b.dataset;
  if (d.tab) {
    history.replaceState(null, "", "#" + d.tab);
    showTab(d.tab);
  } else if (d.open) openGuide(d.open);
  else if (d.save) toggleSave(d.save);
  else if (d.cat) {
    category = category === d.cat ? "" : d.cat;
    renderCats();
    renderList();
  } else if (d.camp) {
    camp = camps.find((c) => c.id === d.camp);
    saveList();
    renderChecklist();
  } else if (d.remove) {
    const list = current();
    list.own = list.own.filter((n) => n !== d.remove);
    list.done = list.done.filter((n) => n !== d.remove);
    saveList();
    renderChecklist();
  } else if (b.hasAttribute("data-clear")) {
    category = "";
    savedOnly = false;
    $("#rsSearch").value = "";
    $("#rsLevel").value = "";
    $("#rsSavedOnly").setAttribute("aria-pressed", "false");
    renderCats();
    renderList();
  } else if (b.id === "rsSavedOnly") {
    savedOnly = !savedOnly;
    b.setAttribute("aria-pressed", savedOnly);
    renderList();
  }
});
$("#rsSearch").addEventListener("input", renderList);
$("#rsLevel").addEventListener("change", renderList);

/* #checklist opens the list; #guide-reef-knot opens one guide (handy for notices) */
function route() {
  const hash = location.hash.slice(1);
  showTab(hash === "checklist" ? "checklist" : "library");
  if (hash.startsWith("guide-")) openGuide(hash.slice(6));
}
addEventListener("hashchange", route);

renderCats();
renderList();
renderChecklist();
route();
