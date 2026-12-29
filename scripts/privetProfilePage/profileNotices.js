// ==========================================
// DGPIRS Hub — "My Events & Notices" section
// Renders the member's event participations (with status) and saved notices.
// Load after privetPage.js. Needs only #noticeActivity in the HTML.
// ==========================================

// ---- 1. CONFIG — adjust these lines to your project ----
import { privateProfileData as member } from "../../data/privetProfileData.js";

const NOTICE_DATA_PATH = "../../data/noticeData.js"; // path to your notice data file
const NOTICE_PAGE = "notice.html"; // link target: notice.html?id=NOTICE-001

// Loaded with a dynamic import so a wrong path shows a message instead of
// silently breaking the section. Uses the first array of notices it finds.
let notices = [];
let loadProblem = "";

try {
  const noticeModule = await import(NOTICE_DATA_PATH);
  const candidates = [
    noticeModule.notices,
    noticeModule.noticeData,
    noticeModule.noticeList,
    noticeModule.default,
    ...Object.values(noticeModule),
  ];
  notices = candidates.find((value) => Array.isArray(value)) ?? [];

  if (!notices.length) {
    loadProblem = `No notice array found in ${NOTICE_DATA_PATH}. Export your notices as an array.`;
  }
} catch (error) {
  loadProblem = `Could not load ${NOTICE_DATA_PATH}. Check NOTICE_DATA_PATH in profileNotices.js.`;
  console.error("[profileNotices]", loadProblem, error);
}

// ---- 2. MEMBER STATE ----
// Add this to the member object in privetProfileData.js (or fill it from
// wherever your notice page stores participation / saves):
//
// noticeActivity: {
//   saved:          [{ noticeId: "NOTICE-001", savedAt: "2026-11-26" }],
//   participations: [{ noticeId: "NOTICE-002", status: "PENDING",
//                      registeredAt: "2026-11-27" }],
// }
//
// status: "PENDING" | "IN_PROGRESS" | "COMPLETED"
// If status is left out, it is worked out from the event dates.
const activity = member?.noticeActivity ?? { saved: [], participations: [] };

const STATUS = {
  PENDING: { label: "Pending", hint: "Registered, event not started" },
  IN_PROGRESS: { label: "In progress", hint: "Event is happening now" },
  COMPLETED: { label: "Completed", hint: "Event finished" },
};

const root = document.querySelector("#noticeActivity");

if (root) init();

// ---- 3. HELPERS ----
function esc(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}

function findNotice(id) {
  const notice = notices.find((item) => item.id === id);
  if (!notice && notices.length) {
    console.warn(
      `[profileNotices] No notice with id "${id}" in the notice data.`,
    );
  }
  return notice;
}

function eventStart(notice) {
  const { startDate, startTime } = notice.event ?? {};
  return startDate
    ? new Date(`${startDate}T${startTime || "00:00"}:00+06:00`)
    : null;
}

function eventEnd(notice) {
  const { startDate, endDate, endTime } = notice.event ?? {};
  const day = endDate || startDate;
  return day ? new Date(`${day}T${endTime || "23:59"}:00+06:00`) : null;
}

function deriveStatus(notice) {
  const start = eventStart(notice);
  const end = eventEnd(notice);
  const now = new Date();

  if (!start || !end) return "PENDING";
  if (now > end) return "COMPLETED";
  if (now >= start) return "IN_PROGRESS";
  return "PENDING";
}

function shortDate(value) {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function dateBlock(notice) {
  const date = eventStart(notice) ?? new Date(notice.publication?.publishedAt);
  if (Number.isNaN(date.getTime())) return { day: "–", month: "" };

  return {
    day: date.toLocaleDateString("en-GB", {
      day: "2-digit",
      timeZone: "Asia/Dhaka",
    }),
    month: date.toLocaleDateString("en-GB", {
      month: "short",
      timeZone: "Asia/Dhaka",
    }),
  };
}

function label(code) {
  return String(code ?? "")
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/^\w/, (c) => c.toUpperCase());
}

function icon(name) {
  return `<svg class="icon" aria-hidden="true"><use href="#icon-${name}"></use></svg>`;
}

// ---- 4. BUILD ITEMS ----
function participationItems() {
  return activity.participations
    .map((entry) => {
      const notice = findNotice(entry.noticeId);
      if (!notice) return null;

      const status = STATUS[entry.status] ? entry.status : deriveStatus(notice);
      return { entry, notice, status };
    })
    .filter(Boolean);
}

function savedItems() {
  return activity.saved
    .map((entry) => {
      const notice = findNotice(entry.noticeId);
      return notice ? { entry, notice } : null;
    })
    .filter(Boolean);
}

// ---- 5. TEMPLATES ----
function participationCard({ entry, notice, status }, index) {
  const { day, month } = dateBlock(notice);
  const event = notice.event ?? {};
  const time = event.startTime
    ? `${esc(event.startTime)}${event.endTime ? `–${esc(event.endTime)}` : ""}`
    : "";

  return `
    <li class="noticeItem" data-status="${status}" style="--i:${Math.min(index, 8)}">
      <div class="noticeDate" aria-hidden="true">
        <strong>${esc(day)}</strong><span>${esc(month)}</span>
      </div>

      <div class="noticeBody">
        <h4><a href="${NOTICE_PAGE}?id=${encodeURIComponent(notice.id)}">${esc(notice.title)}</a></h4>
        <p class="noticeMeta">
          <span>${esc(label(notice.category))}</span>
          ${event.venue ? `<span>${icon("map-pin")}${esc(event.venue)}</span>` : ""}
          ${time ? `<span>${icon("clock")}${time}</span>` : ""}
        </p>
        ${entry.registeredAt ? `<p class="noticeNote">Joined ${esc(shortDate(entry.registeredAt))}</p>` : ""}
      </div>

      <span class="statusPill" data-status="${status}" title="${esc(STATUS[status].hint)}">
        ${esc(STATUS[status].label)}
      </span>
    </li>`;
}

function savedCard({ entry, notice }, index) {
  const { day, month } = dateBlock(notice);
  const expires = notice.publication?.expiresAt;
  const expired = expires && new Date(expires) < new Date();

  return `
    <li class="noticeItem" data-saved style="--i:${Math.min(index, 8)}">
      <div class="noticeDate" aria-hidden="true">
        <strong>${esc(day)}</strong><span>${esc(month)}</span>
      </div>

      <div class="noticeBody">
        <h4><a href="${NOTICE_PAGE}?id=${encodeURIComponent(notice.id)}">${esc(notice.title)}</a></h4>
        <p class="noticeSummary">${esc(notice.summary)}</p>
        <p class="noticeMeta">
          <span>${esc(label(notice.category))}</span>
          ${notice.priority && notice.priority !== "NORMAL" ? `<span class="priorityTag">${esc(label(notice.priority))}</span>` : ""}
          ${entry.savedAt ? `<span>${icon("bookmark")}Saved ${esc(shortDate(entry.savedAt))}</span>` : ""}
        </p>
      </div>

      ${expired ? `<span class="statusPill" data-status="EXPIRED">Expired</span>` : ""}
    </li>`;
}

function emptyState(iconName, title, text) {
  return `
    <div class="emptyState">
      <span class="emptyStateIcon" aria-hidden="true">${icon(iconName)}</span>
      <h3>${esc(title)}</h3>
      <p>${esc(text)}</p>
    </div>`;
}

// ---- 6. RENDER + INTERACTION ----
function init() {
  if (loadProblem) {
    root.innerHTML = `<div class="emptyState"><span class="emptyStateIcon" aria-hidden="true">${icon("bookmark")}</span><h3>Notices unavailable</h3><p>${esc(loadProblem)}</p></div>`;
    return;
  }

  const participations = participationItems();
  const saved = savedItems();

  let view = "participations";
  let filter = "ALL";

  const tabsEl = root.querySelector("[data-notice-tabs]");
  const filtersEl = root.querySelector("[data-notice-filters]");
  const listEl = root.querySelector("[data-notice-list]");

  const counts = (code) =>
    code === "ALL"
      ? participations.length
      : participations.filter((item) => item.status === code).length;

  function renderTabs() {
    tabsEl.innerHTML = [
      ["participations", "Participation", participations.length, "calendar"],
      ["saved", "Saved", saved.length, "bookmark"],
    ]
      .map(
        ([key, text, count, iconName]) => `
        <button type="button" role="tab" id="noticeTab-${key}"
          aria-selected="${view === key}" data-view="${key}"
          aria-controls="noticePanel" tabindex="${view === key ? 0 : -1}">
          ${icon(iconName)}<span>${text}</span><b>${count}</b>
        </button>`,
      )
      .join("");
  }

  function renderFilters() {
    filtersEl.hidden = view !== "participations";

    filtersEl.innerHTML = [
      ["ALL", "All"],
      ...Object.entries(STATUS).map(([k, v]) => [k, v.label]),
    ]
      .map(
        ([code, text]) => `
        <button type="button" class="filterChip" data-filter="${code}"
          aria-pressed="${filter === code}" data-status="${code}">
          ${esc(text)} <b>${counts(code)}</b>
        </button>`,
      )
      .join("");
  }

  function renderList() {
    listEl.setAttribute("aria-labelledby", `noticeTab-${view}`);

    if (view === "saved") {
      listEl.innerHTML = saved.length
        ? `<ul class="noticeList">${saved.map(savedCard).join("")}</ul>`
        : emptyState(
            "bookmark",
            "No saved notices",
            "Save a notice from the notice page and it will show up here.",
          );
      return;
    }

    const shown =
      filter === "ALL"
        ? participations
        : participations.filter((item) => item.status === filter);

    listEl.innerHTML = shown.length
      ? `<ul class="noticeList">${shown.map(participationCard).join("")}</ul>`
      : participations.length
        ? emptyState(
            "calendar",
            "Nothing here",
            `You have no ${STATUS[filter]?.label.toLowerCase()} events.`,
          )
        : emptyState(
            "calendar",
            "No events joined yet",
            "Join a program or event from the notice page to track it here.",
          );
  }

  function render() {
    renderTabs();
    renderFilters();
    renderList();
  }

  tabsEl.addEventListener("click", (event) => {
    const button = event.target.closest("[data-view]");
    if (!button) return;
    view = button.dataset.view;
    render();
    tabsEl.querySelector(`[data-view="${view}"]`).focus();
  });

  // Arrow keys move between the two tabs
  tabsEl.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    view = view === "participations" ? "saved" : "participations";
    render();
    tabsEl.querySelector(`[data-view="${view}"]`).focus();
  });

  filtersEl.addEventListener("click", (event) => {
    const chip = event.target.closest("[data-filter]");
    if (!chip) return;
    filter = chip.dataset.filter;
    renderFilters();
    renderList();
  });

  render();
}
