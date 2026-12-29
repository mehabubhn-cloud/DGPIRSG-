/* ============================================================
   IMPORTS
============================================================ */

import { renderHeader } from "../component/header.js";
import { renderFooter } from "../component/footer.js";

import { subunits, getSubunitOverviewStats } from "../../data/subUniteData.js";

import { mySubunit } from "../../data/mySubunites.js";

/* ============================================================
   SHARED COMPONENTS
============================================================ */

renderHeader("#mainHeader", "off");
renderFooter("#mainFooter");

/* ============================================================
   DOM ELEMENTS
============================================================ */

const subunitCardsGrid = document.querySelector("#subunitCardsGrid");
const subunitOverviewStats = document.querySelector("#subunitOverviewStats");
const subunitFilter = document.querySelector("#subunitFilter");
const mySubunitLink = document.querySelector("#mySubunitLink");
const mySubunitMessage = document.querySelector("#mySubunitMessage");

/* Default hues, used only when a subunit has no theme colour in the data. */
const DEFAULT_HUES = [152, 205, 28, 268, 96, 6];

/* ============================================================
   HELPER FUNCTIONS
============================================================ */

// Prevent HTML injection when displaying data.
function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };

    return entities[char];
  });
}

// Format dates into a readable format.
function formatDate(date) {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return escapeHTML(date);
  }

  return parsedDate.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// Return a valid image path or an empty string.
function getValidImage(image) {
  if (!image || typeof image !== "string") return "";

  const cleaned = image.trim();

  // Ignore incomplete image paths.
  if (!cleaned || cleaned.endsWith("/")) return "";

  return cleaned;
}

// Generate an image element with a fallback.
function createImage(image, alt, className = "") {
  const validImage = getValidImage(image);

  if (!validImage) {
    return `
      <div class="${className} image-placeholder">
        <span>✦</span>
      </div>
    `;
  }

  return `
    <img
      class="${className}"
      src="${escapeHTML(validImage)}"
      alt="${escapeHTML(alt)}"
      loading="lazy"
      onerror="this.style.display='none'; this.nextElementSibling.style.display='grid';"
    >
    <div class="${className} image-placeholder" style="display:none;">
      <span>✦</span>
    </div>
  `;
}

// Inline icons (stroke follows the text colour).
const ICONS = {
  units: "M5 21V3m0 1h13l-3 4.5 3 4.5H5",
  members:
    "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 10v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1M16 3.5a4 4 0 0 1 0 7.5M18 14.5a6 6 0 0 1 4 5.5v1",
  activities: "M12 3 2 21h20L12 3Zm0 9-5 9m5-9 5 9",
  award: "M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12Zm-3.5-1L7 22l5-3 5 3-1.5-8",
  recognition:
    "m12 3 2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9l-5.4 2.9 1.1-6.1-4.5-4.3 6.1-.8Z",
  certificate: "M6 3h9l4 4v14H6V3Zm9 0v4h4M9 12h7M9 16h7",
  badge: "M12 2l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 14.3 7.2 16.9l.9-5.4L4.2 7.7l5.4-.8Z",
  arrow: "M4 12h15m-6-6 6 6-6 6",
  up: "M12 19V5m-6 6 6-6 6 6",
};

function icon(name) {
  return `<svg class="su-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[name]}" /></svg>`;
}

// Hue (0-360) and saturation (%) of a hex colour such as "#1d7a5a".
function hueFromColour(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || "").trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  if (d < 0.04) return null; // grey: no usable hue
  let h;
  if (max === r) h = ((g - b) / d) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  const l = (max + min) / 2;
  const s = d / (1 - Math.abs(2 * l - 1));
  return { h: Math.round((h * 60 + 360) % 360), s: Math.round(Math.min(Math.max(s * 100, 38), 72)) };
}

function unitLook(subunit, index) {
  const fromData = hueFromColour(subunit.theme?.primary);
  return {
    h: fromData ? fromData.h : DEFAULT_HUES[index % DEFAULT_HUES.length],
    s: fromData ? fromData.s : 56,
  };
}

const STAT_FIELDS = [
  { key: "totalMembers", label: "Members", icon: "members" },
  { key: "activeMembers", label: "Active members", icon: "members" },
  { key: "totalActivities", label: "Activities", icon: "activities" },
  { key: "totalAwards", label: "Awards", icon: "award" },
  { key: "totalBadges", label: "Badges", icon: "badge" },
  { key: "totalCertificates", label: "Certificates", icon: "certificate" },
];

/* ============================================================
   VISIT YOUR UNIT
============================================================ */

function initializeMySubunitLink() {
  if (!mySubunitLink) return;

  if (mySubunit) {
    const code = encodeURIComponent(mySubunit.code);

    mySubunitLink.href = `./mySubunit.html?unit=${code}`;

    if (mySubunitMessage) {
      mySubunitMessage.textContent = `You belong to Subunit ${mySubunit.code}. Visit your team page.`;
    }
  } else {
    mySubunitLink.href = "#";
    mySubunitLink.setAttribute("aria-disabled", "true");

    if (mySubunitMessage) {
      mySubunitMessage.textContent =
        "You are not currently assigned to a subunit.";
    }

    mySubunitLink.addEventListener("click", (event) => {
      event.preventDefault();
    });
  }
}

/* ============================================================
   OVERVIEW STATISTICS
============================================================ */

function renderOverviewStats() {
  if (!subunitOverviewStats) return;

  const stats = getSubunitOverviewStats();

  const overviewItems = [
    { icon: "units", value: stats.totalSubunits, label: "Active subunits" },
    { icon: "members", value: stats.totalMembers, label: "Total members" },
    { icon: "activities", value: stats.totalActivities, label: "Activities" },
    { icon: "award", value: stats.totalAwards, label: "Awards" },
  ];

  subunitOverviewStats.innerHTML = overviewItems
    .map((item) => {
      const value = item.value ?? 0;
      return `
      <article class="overview-stat-card" data-tilt="7">

        <span class="overview-stat-icon">
          ${icon(item.icon)}
        </span>

        <div class="overview-stat-info">

          <h3 data-count="${value}">${Number(value).toLocaleString()}</h3>

          <p>${escapeHTML(item.label)}</p>

        </div>

      </article>
    `;
    })
    .join("");
}

/* ============================================================
   STICKY NAVIGATION  (Overview, A, B, C ...)
============================================================ */

function renderNav() {
  if (!subunitFilter) return;

  const buttons = subunits
    .map((unit, index) => {
      const look = unitLook(unit, index);
      return `
        <button type="button" class="subunit-filter-btn" data-filter="${escapeHTML(unit.code)}"
          style="--cu-h:${look.h};--cu-s:${look.s}%" aria-label="Subunit ${escapeHTML(unit.code)}: ${escapeHTML(unit.name || "")}">
          ${escapeHTML(unit.code)}
        </button>`;
    })
    .join("");

  subunitFilter.innerHTML = `
    <span class="suNavInk" aria-hidden="true"></span>
    <button type="button" class="subunit-filter-btn active" data-filter="all">Overview</button>
    ${buttons}
  `;
}

/* ============================================================
   COMPARE, TIMELINE AND LATEST ACTIVITY
   (everything here is calculated from the subunit data)
============================================================ */

function renderCompare() {
  const tabs = document.querySelector("#suCompareTabs");
  const bars = document.querySelector("#suCompareBars");
  if (!tabs || !bars || !subunits.length) return;

  const metrics = STAT_FIELDS.filter((field) =>
    subunits.some((unit) => Number(unit.statistics?.[field.key]) > 0),
  );

  if (!metrics.length) {
    document.querySelector("#suCompare")?.setAttribute("hidden", "");
    return;
  }

  tabs.innerHTML = metrics
    .map(
      (field, index) => `
      <button type="button" class="su-metric-tab${index === 0 ? " active" : ""}" role="tab"
        aria-selected="${index === 0}" data-metric="${field.key}">${escapeHTML(field.label)}</button>`,
    )
    .join("");

  bars.innerHTML = subunits
    .map((unit, index) => {
      const look = unitLook(unit, index);
      const values = Object.fromEntries(
        metrics.map((field) => [field.key, Number(unit.statistics?.[field.key]) || 0]),
      );

      return `
        <button type="button" class="su-bar" data-unit="${escapeHTML(unit.code)}" data-values='${escapeHTML(JSON.stringify(values))}'
          style="--cu-h:${look.h};--cu-s:${look.s}%;--v:0" data-tilt="4"
          aria-label="Go to Subunit ${escapeHTML(unit.code)}">
          <span class="su-bar-label">
            <b>${escapeHTML(unit.code)}</b>
            <small>${escapeHTML(unit.name || `Subunit ${unit.code}`)}</small>
          </span>
          <span class="su-bar-track"><i></i></span>
          <span class="su-bar-value">0</span>
        </button>`;
    })
    .join("");
}

function renderTimeline() {
  const root = document.querySelector("#suTimeline");
  if (!root) return;

  const dated = subunits
    .map((unit, index) => ({
      unit,
      index,
      time: new Date(unit.history?.establishedDate).getTime(),
    }))
    .filter((item) => Number.isFinite(item.time))
    .sort((a, b) => a.time - b.time);

  const section = document.querySelector("#suTimelineWrap");

  if (dated.length < 2) {
    section?.setAttribute("hidden", "");
    return;
  }

  const min = dated[0].time;
  const max = dated[dated.length - 1].time;
  const span = max - min;
  const now = Date.now();

  root.innerHTML = `
    <div class="su-tl-line" aria-hidden="true"></div>
    ${dated
      .map(({ unit, index, time }, position) => {
        const look = unitLook(unit, index);
        const left = span ? 6 + ((time - min) / span) * 88 : 6 + (position / (dated.length - 1)) * 88;
        const years = Math.max(0, Math.floor((now - time) / (365.25 * 86400000)));
        return `
          <button type="button" class="su-tl-node ${position % 2 ? "below" : "above"}" data-unit="${escapeHTML(unit.code)}"
            style="--cu-h:${look.h};--cu-s:${look.s}%;left:${left.toFixed(2)}%;--i:${position}" data-tilt="8">
            <span class="su-tl-dot"><b>${escapeHTML(unit.code)}</b></span>
            <span class="su-tl-card">
              <strong>${new Date(time).getFullYear()}</strong>
              <small>${escapeHTML(unit.name || `Subunit ${unit.code}`)}</small>
              <em>${years} ${years === 1 ? "year" : "years"}</em>
            </span>
          </button>`;
      })
      .join("")}
  `;
}

function renderLatestFeed() {
  const root = document.querySelector("#suFeed");
  if (!root) return;

  const items = subunits
    .flatMap((unit, index) =>
      (unit.activities || []).map((activity) => ({ unit, index, activity })),
    )
    .map((item) => ({ ...item, time: new Date(item.activity.date).getTime() }))
    .filter((item) => Number.isFinite(item.time))
    .sort((a, b) => b.time - a.time)
    .slice(0, 6);

  if (!items.length) {
    document.querySelector("#suFeedWrap")?.setAttribute("hidden", "");
    return;
  }

  root.innerHTML = items
    .map(({ unit, index, activity }) => {
      const look = unitLook(unit, index);
      return `
        <button type="button" class="su-feed-card" data-unit="${escapeHTML(unit.code)}"
          style="--cu-h:${look.h};--cu-s:${look.s}%" data-tilt="6" data-reveal>
          <span class="su-feed-unit">Subunit ${escapeHTML(unit.code)}</span>
          <time>${formatDate(activity.date)}</time>
          <strong>${escapeHTML(activity.title || "Activity")}</strong>
          <small>${escapeHTML(activity.category || "Activity")}${activity.location ? `, ${escapeHTML(activity.location)}` : ""}</small>
          ${activity.description ? `<p>${escapeHTML(activity.description)}</p>` : ""}
          <span class="su-feed-go">${icon("arrow")}</span>
        </button>`;
    })
    .join("");
}

/* ============================================================
   CHAPTER: LEADERSHIP
============================================================ */

function renderLeadership(leadership = {}) {
  const leaders = [];

  if (leadership.seniorRoverMate) {
    leaders.push({ label: "Senior Rover Mate", person: leadership.seniorRoverMate });
  }

  (leadership.roverMates || []).forEach((person) => {
    leaders.push({ label: "Rover Mate", person });
  });

  (leadership.assistantRoverMates || []).forEach((person) => {
    leaders.push({ label: "Assistant Rover Mate", person });
  });

  if (leaders.length === 0) {
    return `
      <p class="subunit-empty-text">
        Leadership information will be updated soon.
      </p>
    `;
  }

  return leaders
    .map(({ label, person }) => {
      const name =
        typeof person === "string"
          ? person
          : person?.name || person?.fullName || "Unnamed";

      const photo = getValidImage(person?.image || person?.photo);

      const initials = name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => Array.from(word)[0])
        .join("")
        .toUpperCase();

      return `
      <div class="subunit-leader-item" data-tilt="8" data-reveal>

        <span class="leader-symbol">
          ${escapeHTML(initials)}
          ${photo ? `<img src="${escapeHTML(photo)}" alt="" loading="lazy" onerror="this.remove()">` : ""}
        </span>

        <div>
          <strong>${escapeHTML(name)}</strong>
          <small>${escapeHTML(label)}</small>
        </div>

      </div>
    `;
    })
    .join("");
}

/* ============================================================
   CHAPTER: ACHIEVEMENTS  (tabs when there is more than one kind)
============================================================ */

function renderAchievements(achievements = {}, code = "") {
  const groups = [
    { type: "award", heading: "Awards", items: achievements.awards || [] },
    { type: "recognition", heading: "Recognitions", items: achievements.recognitions || [] },
    { type: "certificate", heading: "Certificates", items: achievements.certificates || [] },
  ].filter((group) => group.items.length);

  if (groups.length === 0) {
    return `
      <p class="subunit-empty-text">
        No achievements have been added yet.
      </p>
    `;
  }

  const tabs =
    groups.length > 1
      ? `<div class="su-ach-tabs" role="tablist">
          ${groups
            .map(
              (group, index) => `
            <button type="button" role="tab" class="su-ach-tab${index === 0 ? " active" : ""}"
              aria-selected="${index === 0}" data-tab="${group.type}-${escapeHTML(code)}">
              ${icon(group.type)}<span>${group.heading}</span><b>${group.items.length}</b>
            </button>`,
            )
            .join("")}
        </div>`
      : "";

  return `
    ${tabs}
    <div class="subunit-achievement-list">
      ${groups
        .map(
          (group, index) => `
        <div class="subunit-achievement-group${index === 0 ? " active" : ""}" data-type="${group.type}" data-panel="${group.type}-${escapeHTML(code)}" role="tabpanel">
          ${groups.length === 1 ? `<h4>${group.heading}</h4>` : ""}
          ${group.items
            .map(
              (item) => `
            <div class="subunit-achievement-item">
              <span class="achievement-symbol">${icon(group.type)}</span>
              <div>
                <strong>${escapeHTML(item.title || "Achievement")}</strong>
                ${item.year ? `<small>${escapeHTML(item.year)}</small>` : ""}
                ${item.description ? `<p>${escapeHTML(item.description)}</p>` : ""}
              </div>
            </div>
          `,
            )
            .join("")}
        </div>
      `,
        )
        .join("")}
    </div>
  `;
}

/* ============================================================
   CHAPTER: GALLERY  (opens in a lightbox)
============================================================ */

function renderGallery(gallery = [], unitName = "") {
  const valid = gallery.filter((item) => getValidImage(item.image)).slice(0, 4);

  if (valid.length === 0) {
    return `
      <p class="subunit-empty-text">
        Activity photos will be added soon.
      </p>
    `;
  }

  return `
    <div class="subunit-gallery-preview">

      ${valid
        .map(
          (item, index) => `
        <button type="button" class="subunit-gallery-item" data-tilt="7" data-reveal
          data-src="${escapeHTML(item.image)}" data-title="${escapeHTML(item.title || "Activity")}"
          data-alt="${escapeHTML(item.alt || item.title || unitName)}" data-index="${index}">

          <img
            src="${escapeHTML(item.image)}"
            alt="${escapeHTML(item.alt || item.title || "Subunit activity")}"
            loading="lazy"
            onerror="this.remove()"
          >

          <span>${escapeHTML(item.title || "Activity")}</span>

        </button>
      `,
        )
        .join("")}

    </div>
  `;
}

/* ============================================================
   CHAPTER: RECENT ACTIVITIES
============================================================ */

function renderActivities(activities = []) {
  if (!activities.length) {
    return `
      <p class="subunit-empty-text">
        No activities have been added yet.
      </p>
    `;
  }

  return `
    <div class="subunit-activity-list">

      ${activities
        .slice(0, 4)
        .map(
          (activity) => `
        <div class="subunit-activity-item" data-reveal>

          <span class="activity-date">
            ${formatDate(activity.date)}
          </span>

          <div>
            <strong>${escapeHTML(activity.title)}</strong>

            <small>${escapeHTML(activity.category || "Activity")}${activity.location ? `, ${escapeHTML(activity.location)}` : ""}</small>

            ${activity.description ? `<p>${escapeHTML(activity.description)}</p>` : ""}
          </div>

        </div>
      `,
        )
        .join("")}

    </div>
  `;
}

/* ============================================================
   CHAPTER: STATISTICS  (count-up tiles and an "active" ring)
============================================================ */

function renderSubunitStats(stats = {}) {
  const total = Number(stats.totalMembers) || 0;
  const active = Number(stats.activeMembers) || 0;
  const percent = total > 0 ? Math.min(100, Math.round((active / total) * 100)) : null;

  const tiles = STAT_FIELDS.filter((field) => field.key !== "activeMembers")
    .map((field) => {
      const value = Number(stats[field.key]) || 0;
      return `
        <div class="subunit-card-stat" data-tilt="9">
          <strong data-count="${value}">${value.toLocaleString()}</strong>
          <span>${escapeHTML(field.label)}</span>
        </div>`;
    })
    .join("");

  const ring =
    percent === null
      ? ""
      : `
      <div class="su-ring" data-pct="${percent}" style="--pct:${percent}">
        <svg viewBox="0 0 84 84" aria-hidden="true">
          <circle class="bg" cx="42" cy="42" r="35" />
          <circle class="fg" cx="42" cy="42" r="35" pathLength="100" />
        </svg>
        <div>
          <strong><span data-count="${percent}">${percent}</span>%</strong>
          <small>${active.toLocaleString()} of ${total.toLocaleString()} members active</small>
        </div>
      </div>`;

  return `
    <div class="su-stats-layout">
      ${ring}
      <div class="subunit-card-stats">${tiles}</div>
    </div>
  `;
}

/* ============================================================
   COMPLETE SUBUNIT CHAPTER
============================================================ */

function createSubunitCard(subunit, index) {
  const identity = subunit.identity || {};
  const history = subunit.history || {};
  const media = subunit.media || {};
  const look = unitLook(subunit, index);
  const previous = subunits[index - 1];
  const next = subunits[index + 1];

  const banner = media.banner?.image || subunit.images?.banner;

  const values = subunit.focusAreas || [];

  const focusAreas = values.length
    ? values
        .map(
          (value) => `
        <span class="focus-tag" data-reveal>${escapeHTML(value)}</span>
      `,
        )
        .join("")
    : `<span class="subunit-empty-text">Information coming soon</span>`;

  const established = new Date(history.establishedDate);
  const age = Number.isNaN(established.getTime())
    ? ""
    : Math.max(0, Math.floor((Date.now() - established.getTime()) / (365.25 * 86400000)));

  const card = document.createElement("article");

  card.className = "subunit-card su-chapter";
  card.id = `unit-${subunit.code}`;
  card.dataset.subunit = subunit.code;
  card.dataset.index = String(index);
  card.dataset.h = String(look.h);
  card.dataset.s = String(look.s);
  card.style.setProperty("--cu-h", look.h);
  card.style.setProperty("--cu-s", `${look.s}%`);
  card.setAttribute("aria-label", `Subunit ${subunit.code}`);

  card.innerHTML = `

    <!-- CHAPTER BANNER -->
    <div class="subunit-card-banner" data-letter="${escapeHTML(subunit.code)}">

      <span class="su-ch-letter" aria-hidden="true">${escapeHTML(subunit.code)}</span>

      <div class="su-ch-art" data-tilt="2.5">
        ${createImage(banner, `${subunit.name} banner`, "subunit-banner-image")}
        <svg class="su-ch-motif" viewBox="0 0 200 200" aria-hidden="true"><use href="#suMotif${index % 6}"/></svg>
      </div>

      <div class="subunit-banner-overlay">
        <div class="subunit-banner-content">
          <span class="subunit-code">Subunit ${escapeHTML(subunit.code)}</span>
          <h2>${escapeHTML(subunit.name)}</h2>
          <p>${escapeHTML(subunit.tagline || identity.slogan || "")}</p>
        </div>
      </div>

    </div>


    <!-- CHAPTER BODY -->
    <div class="subunit-card-body">

      <!-- IDENTITY -->
      <section class="subunit-card-section">

        <div class="subunit-section-heading">
          <h3>Identity</h3>
        </div>

        <h4 class="${identity.motto ? "subunit-motto" : "subunit-empty-text"}">
          ${identity.motto ? `“${escapeHTML(identity.motto)}”` : "Motto coming soon."}
        </h4>

        <p class="subunit-description">
          ${escapeHTML(identity.description || identity.shortDescription || "")}
        </p>

      </section>


      <!-- FOCUS AREAS -->
      <section class="subunit-card-section">

        <div class="subunit-section-heading">
          <h3>Values and focus</h3>
        </div>

        <div class="subunit-focus-tags">
          ${focusAreas}
        </div>

      </section>


      <!-- STATISTICS -->
      <section class="subunit-card-section subunit-card-section-stats">

        <div class="subunit-section-heading">
          <h3>At a glance</h3>
        </div>

        ${renderSubunitStats(subunit.statistics)}

      </section>


      <!-- VISION AND MISSION -->
      <section class="subunit-card-section subunit-vision-mission">

        <div data-tilt="5" data-reveal>
          <h3>Our vision</h3>
          <p>${escapeHTML(identity.vision || "Vision information coming soon.")}</p>
        </div>

        <div data-tilt="5" data-reveal>
          <h3>Our mission</h3>
          <p>${escapeHTML(identity.mission || "Mission information coming soon.")}</p>
        </div>

      </section>


      <!-- HISTORY -->
      <section class="subunit-card-section">

        <div class="subunit-section-heading">
          <h3>History</h3>
        </div>

        <div class="subunit-history">

          <span class="history-date">
            Established: ${formatDate(history.establishedDate)}
          </span>
          ${age !== "" ? `<span class="history-age">${age} ${age === 1 ? "year" : "years"} of service</span>` : ""}

          <p>
            ${escapeHTML(history.shortHistory || "History information coming soon.")}
          </p>

        </div>

      </section>


      <!-- LEADERSHIP -->
      <section class="subunit-card-section">

        <div class="subunit-section-heading">
          <h3>Leadership</h3>
        </div>

        <div class="subunit-leadership">
          ${renderLeadership(subunit.leadership)}
        </div>

      </section>


      <!-- ACHIEVEMENTS -->
      <section class="subunit-card-section">

        <div class="subunit-section-heading">
          <h3>Achievements</h3>
        </div>

        <div class="su-achievements">
          ${renderAchievements(subunit.achievements, subunit.code)}
        </div>

      </section>


      <!-- ACTIVITIES -->
      <section class="subunit-card-section">

        <div class="subunit-section-heading">
          <h3>Recent activities</h3>
        </div>

        ${renderActivities(subunit.activities)}

      </section>


      <!-- GALLERY -->
      <section class="subunit-card-section">

        <div class="subunit-section-heading">
          <h3>Memories</h3>
        </div>

        ${renderGallery(subunit.gallery?.length ? subunit.gallery : media.gallery, subunit.name)}

      </section>

    </div>

    <!-- CHAPTER FOOTER -->
    <div class="subunit-card-footer">

      <span>
        DGPIRS Subunit ${escapeHTML(subunit.code)}
      </span>

      <span class="su-ch-links">
        ${previous ? `<button type="button" class="su-ch-link" data-unit="${escapeHTML(previous.code)}">&larr; Subunit ${escapeHTML(previous.code)}</button>` : ""}
        ${next ? `<button type="button" class="su-ch-link" data-unit="${escapeHTML(next.code)}">Subunit ${escapeHTML(next.code)} &rarr;</button>` : `<button type="button" class="su-ch-link" data-unit="top">${icon("up")}Back to top</button>`}
      </span>

    </div>

  `;

  return card;
}

/* ============================================================
   RENDER ALL SUBUNIT CHAPTERS
============================================================ */

function renderSubunitCards(data = subunits) {
  if (!subunitCardsGrid) return;

  if (!data.length) {
    subunitCardsGrid.innerHTML = `
      <div class="subunit-no-results">
        <h3>No subunits found</h3>
        <p>Subunit information will be added soon.</p>
      </div>
    `;

    return;
  }

  const fragment = document.createDocumentFragment();

  data.forEach((subunit, index) => {
    fragment.appendChild(createSubunitCard(subunit, index));
  });

  subunitCardsGrid.replaceChildren(fragment);
}

// Use the data file's theme colour for the hero pennants.
function applyUnitColours() {
  subunits.forEach((subunit, index) => {
    const look = unitLook(subunit, index);

    document
      .querySelectorAll(`#subunitPage .pennant[data-unit="${subunit.code}"]`)
      .forEach((el) => {
        el.style.setProperty("--cu-h", look.h);
        el.style.setProperty("--cu-s", `${look.s}%`);
      });
  });
}

/* ============================================================
   PAGE INITIALIZATION
============================================================ */

function initializeSubunitPage() {
  initializeMySubunitLink();

  renderOverviewStats();

  renderNav();

  renderCompare();

  renderTimeline();

  renderSubunitCards();

  renderLatestFeed();

  applyUnitColours();
}

initializeSubunitPage();