/* ============================================================
   DGPIRS HUB — MY SUBUNIT PAGE
   ------------------------------------------------------------
   Responsibilities:
   1. Render shared header and footer
   2. Load the logged-in member's subunit
   3. Render subunit information and statistics
   4. Render notices, leadership, members and activities
   5. Render gallery preview and achievements
   6. Render history, facilities and contact information
   7. Handle sticky navigation and mobile menu
============================================================ */

/* ============================================================
   1. IMPORTS
============================================================ */

import { renderHeader } from "../../component/header.js";
import { renderFooter } from "../../component/footer.js";

import {
  mySubunit,
  mySubunitMembers,
  mySubunitStats,
  hasSubunit,
} from "../../../data/mySubunites.js";

/* ============================================================
   2. SHARED HEADER AND FOOTER
============================================================ */

renderHeader("#mainHeader", "off");
renderFooter("#mainFooter");

/* ============================================================
   3. DOM ELEMENTS
============================================================ */

const page = document.querySelector("#mySubunitPage");
const emptyState = document.querySelector("#mySubunitEmptyState");

const nav = document.querySelector("#mySubunitNav");
const navLinks = document.querySelector("#subunitNavLinks");
const navMenuButton = document.querySelector("#subunitNavMenuBtn");

/* ============================================================
   4. HELPER FUNCTIONS
============================================================ */

/**
 * Safely convert a value into an array.
 */
function safeArray(value) {
  return Array.isArray(value) ? value : [];
}

/**
 * Safely convert a value into a string.
 */
function safeText(value, fallback = "") {
  if (value === undefined || value === null) return fallback;

  const text = String(value).trim();

  return text || fallback;
}

/**
 * Escape HTML before inserting dynamic data into innerHTML.
 */
function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}

/**
 * Format dates into a readable format.
 * Example: 2024-05-18 -> May 18, 2024
 */
function formatDate(dateValue, options = {}) {
  if (!dateValue) return "Date not available";

  const date = new Date(
    `${dateValue}`.length === 10 ? `${dateValue}T00:00:00` : dateValue,
  );

  if (Number.isNaN(date.getTime())) {
    return "Date not available";
  }

  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...options,
  }).format(date);
}

/**
 * Get a valid image path.
 *
 * Some demo gallery records currently contain only a folder path.
 * Those paths should not be rendered as actual images.
 */
function getValidImage(image) {
  if (typeof image !== "string") return "";

  const path = image.trim();

  if (!path) return "";

  if (path.endsWith("/")) return "";

  return path;
}

/**
 * Return the member's full name.
 */
function getMemberName(member) {
  return safeText(
    member?.personalInfo?.fullName || member?.name,
    "Unknown Member",
  );
}

/**
 * Return the member's profile image.
 */
function getMemberImage(member) {
  return getValidImage(
    member?.roverInfo?.profileImage ||
      member?.personalInfo?.profileImage ||
      member?.profileImage,
  );
}

/**
 * Return the member's rank.
 */
function getMemberRank(member) {
  return safeText(member?.roverInfo?.rank || member?.rank, "Rover Scout");
}

/**
 * Count the member's achievements.
 */
function getMemberAchievementCount(member) {
  const achievements = member?.achievements || {};

  return (
    safeArray(achievements.awards).length +
    safeArray(achievements.badges).length +
    safeArray(achievements.certificates).length
  );
}

/**
 * Return a member by ID.
 */
function findMemberById(memberId) {
  if (!memberId) return null;

  return mySubunitMembers.find((member) => member.id === memberId) || null;
}

/**
 * Update text content without creating HTML.
 */
function setText(selector, value, fallback = "") {
  const element = document.querySelector(selector);

  if (!element) return;

  element.textContent = safeText(value, fallback);
}

/**
 * Set an image only when its path is valid.
 */
function setImage(selector, imagePath, alt = "") {
  const image = document.querySelector(selector);

  if (!image) return;

  const path = getValidImage(imagePath);

  if (!path) {
    image.removeAttribute("src");
    image.hidden = true;
    return;
  }

  image.src = path;
  image.alt = alt;
  image.hidden = false;

  image.addEventListener(
    "error",
    () => {
      image.hidden = true;
    },
    { once: true },
  );
}

/**
 * Update a numeric text element.
 */
function setNumber(selector, value) {
  const element = document.querySelector(selector);

  if (!element) return;

  const number = Number(value);

  element.textContent = Number.isFinite(number)
    ? number.toLocaleString("en-US")
    : "0";
}

/**
 * Show or hide an empty-state element.
 */
function toggleEmptyState(selector, shouldShow) {
  const element = document.querySelector(selector);

  if (element) {
    element.hidden = !shouldShow;
  }
}

/* ============================================================
   5. CHECK SUBUNIT AVAILABILITY
============================================================ */

function showNoSubunitState() {
  if (!page || !emptyState) return;

  // Hide the normal page sections.
  page
    .querySelectorAll(
      ":scope > section:not(#mySubunitEmptyState), :scope > nav",
    )
    .forEach((section) => {
      section.hidden = true;
    });

  // Display the empty state.
  emptyState.hidden = false;
}

function showSubunitPage() {
  if (!page || !emptyState) return;

  page
    .querySelectorAll(
      ":scope > section:not(#mySubunitEmptyState), :scope > nav",
    )
    .forEach((section) => {
      section.hidden = false;
    });

  emptyState.hidden = true;
}

/* ============================================================
   6. HERO SECTION
============================================================ */

function renderHero() {
  const identity = mySubunit.identity || {};
  const history = mySubunit.history || {};
  const media = mySubunit.media || {};

  const code = safeText(mySubunit.code, "?");
  const name = safeText(mySubunit.name, "My Subunit");

  setText("#navSubunitCode", code);
  setText("#navSubunitName", name);

  setText("#heroSubunitCode", code);
  setText("#mySubunitName", name);

  setText(
    "#mySubunitTagline",
    identity.slogan || identity.motto,
    "Together We Serve. Together We Lead.",
  );

  setText(
    "#mySubunitShortDescription",
    identity.shortDescription || identity.description,
    "Welcome to your Rover Scout subunit.",
  );

  setText(
    "#subunitEstablishedLabel",
    history.establishedDate
      ? `Established ${formatDate(history.establishedDate)}`
      : "Rover Scout Community",
  );

  setText("#subunitMottoLabel", identity.motto, "Service Before Self");

  setImage(
    "#mySubunitHeroImage",
    media.banner?.image,
    media.banner?.alt || `${name} banner`,
  );

  // Optional logo image.
  const logoContainer = document.querySelector("#mySubunitLogo");
  const logoPath = getValidImage(media.logo);

  if (logoContainer && logoPath) {
    logoContainer.innerHTML = `
      <img
        src="${escapeHTML(logoPath)}"
        alt="${escapeHTML(name)} logo"
      />
    `;
  }
}

/* ============================================================
   7. STATISTICS
============================================================ */

function calculateYearsActive() {
  const establishedDate = mySubunit.history?.establishedDate;

  if (!establishedDate) return 0;

  const established = new Date(`${establishedDate}T00:00:00`);

  if (Number.isNaN(established.getTime())) return 0;

  const now = new Date();

  let years = now.getFullYear() - established.getFullYear();

  const anniversaryHasPassed =
    now.getMonth() > established.getMonth() ||
    (now.getMonth() === established.getMonth() &&
      now.getDate() >= established.getDate());

  if (!anniversaryHasPassed) years -= 1;

  return Math.max(0, years);
}

function renderStatistics() {
  const stats = mySubunitStats || {};
  const members = safeArray(mySubunitMembers);

  const activities = safeArray(mySubunit.activities);
  const achievements = mySubunit.achievements || {};

  const achievementCount =
    safeArray(achievements.awards).length +
    safeArray(achievements.recognitions).length +
    safeArray(achievements.certificates).length;

  setNumber('[data-stat="members"]', stats.totalMembers ?? members.length);

  setNumber(
    '[data-stat="activities"]',
    stats.totalActivities ?? activities.length,
  );

  setNumber('[data-stat="achievements"]', achievementCount);

  setNumber('[data-stat="years"]', calculateYearsActive());
}

/* ============================================================
   8. ABOUT SECTION
============================================================ */

function renderAbout() {
  const identity = mySubunit.identity || {};
  const history = mySubunit.history || {};

  setText("#aboutSubunitName", mySubunit.name, "Our Subunit");

  setText("#subunitAboutTitle", `Welcome to ${mySubunit.name}`);

  setText(
    "#subunitFullDescription",
    identity.description,
    "Our subunit is a community of Rover Scouts dedicated to learning, leadership and service.",
  );

  setText("#subunitMotto", identity.motto, "Service Before Self");

  setText(
    "#subunitVision",
    identity.vision,
    "To develop responsible and service-minded individuals.",
  );

  setText(
    "#subunitMission",
    identity.mission,
    "To learn, lead, serve and grow together.",
  );

  setText(
    "#aboutEstablishedDate",
    history.establishedDate
      ? formatDate(history.establishedDate)
      : "Not available",
  );

  setText("#aboutSubunitCode", mySubunit.code);

  renderValues();
}

/**
 * Render the values list.
 */
function renderValues() {
  const container = document.querySelector("#subunitValues");

  if (!container) return;

  const values = safeArray(mySubunit.identity?.values);

  if (!values.length) {
    container.innerHTML = `
      <p class="section-footnote">
        Subunit values have not been added yet.
      </p>
    `;
    return;
  }

  container.innerHTML = values
    .map(
      (value) => `
      <span class="subunit-value-item">
        <span aria-hidden="true">✦</span>
        ${escapeHTML(value)}
      </span>
    `,
    )
    .join("");
}

/* ============================================================
   9. NOTICE BOARD
============================================================ */

/**
 * Render one notice card.
 *
 * Expected notice properties may include:
 * title, category, priority, publishedAt, deadline,
 * dutyDate, venue, description and status.
 */
function createNoticeCard(notice) {
  const title = escapeHTML(safeText(notice.title, "Untitled Notice"));

  const category = escapeHTML(safeText(notice.category, "Announcement"));

  const priority = safeText(notice.priority, "normal").toLowerCase();

  const description = escapeHTML(
    safeText(notice.description, "Read the notice for more information."),
  );

  const date = notice.publishedAt
    ? formatDate(notice.publishedAt)
    : "Recently published";

  const deadline = notice.deadline
    ? `
      <span class="notice-deadline">
        Deadline: ${escapeHTML(formatDate(notice.deadline))}
      </span>
    `
    : "";

  return `
    <article
      class="subunit-notice-card"
      data-priority="${escapeHTML(priority)}"
    >
      <div class="notice-card-top">
        <span class="notice-category">${category}</span>
        <span class="notice-priority">
          ${escapeHTML(priority)}
        </span>
      </div>

      <h3>${title}</h3>

      <p>${description}</p>

      ${
        notice.dutyDate || notice.venue
          ? `<div class="notice-extra">
              ${notice.dutyDate ? `<span>Duty date: ${escapeHTML(formatDate(notice.dutyDate))}</span>` : ""}
              ${notice.venue ? `<span>Venue: ${escapeHTML(notice.venue)}</span>` : ""}
            </div>`
          : ""
      }

      <div class="notice-card-footer">
        <span>${escapeHTML(date)}</span>
        ${deadline}
      </div>
    </article>
  `;
}

function renderNotices() {
  const notices = safeArray(mySubunit.notices);

  const featuredContainer = document.querySelector("#featuredSubunitNotice");

  const listContainer = document.querySelector("#subunitNoticeList");

  if (!featuredContainer || !listContainer) return;

  // Newest notices first.
  const sortedNotices = [...notices].sort((a, b) => {
    const dateA = new Date(a.publishedAt || 0).getTime();
    const dateB = new Date(b.publishedAt || 0).getTime();

    return dateB - dateA;
  });

  if (!sortedNotices.length) {
    featuredContainer.innerHTML = "";
    listContainer.innerHTML = "";

    toggleEmptyState("#subunitNoticeEmpty", true);
    return;
  }

  toggleEmptyState("#subunitNoticeEmpty", false);

  const featuredNotice = sortedNotices[0];
  const otherNotices = sortedNotices.slice(1, 5);

  featuredContainer.innerHTML = `
    <div class="featured-notice-card">
      <span class="featured-notice-label">
        Latest announcement
      </span>

      ${createNoticeCard(featuredNotice)}
    </div>
  `;

  listContainer.innerHTML = otherNotices.map(createNoticeCard).join("");
}

/* ============================================================
   10. LEADERSHIP
============================================================ */

/**
 * Leadership data can eventually contain either member objects
 * or member IDs. This helper supports both.
 */
function resolveLeader(leader) {
  if (!leader) return null;

  if (typeof leader === "string") {
    return findMemberById(leader);
  }

  if (leader.memberId) {
    return findMemberById(leader.memberId) || leader;
  }

  if (leader.id && !leader.personalInfo) {
    return findMemberById(leader.id) || leader;
  }

  return leader;
}

function createLeaderCard(leader, position) {
  const member = resolveLeader(leader);

  if (!member) return "";

  const name = escapeHTML(getMemberName(member));

  const image = getMemberImage(member);

  const rank = escapeHTML(getMemberRank(member));

  const department = escapeHTML(safeText(member?.academicInfo?.department));

  return `
    <article class="subunit-leader-card">

      <div class="leader-card-image">
        ${
          image
            ? `
              <img
                src="${escapeHTML(image)}"
                alt="${name}"
                loading="lazy"
              />
            `
            : `<span class="leader-image-placeholder">♙</span>`
        }
      </div>

      <div class="leader-card-content">
        <span class="leader-position">
          ${escapeHTML(position)}
        </span>

        <h3>${name}</h3>

        <p>${rank}</p>

        ${
          department
            ? `<span class="leader-department">${department}</span>`
            : ""
        }
      </div>

    </article>
  `;
}

function renderLeadership() {
  const leadership = mySubunit.leadership || {};

  const seniorContainer = document.querySelector("#subunitSeniorLeader");

  const gridContainer = document.querySelector("#subunitLeadershipGrid");

  if (!seniorContainer || !gridContainer) return;

  const senior = leadership.seniorRoverMate;

  if (senior) {
    seniorContainer.innerHTML = createLeaderCard(senior, "Senior Rover Mate");
  } else {
    seniorContainer.innerHTML = "";
  }

  const leaders = [
    ...safeArray(leadership.roverMates).map((leader) => ({
      leader,
      position: "Rover Mate",
    })),

    ...safeArray(leadership.assistantRoverMates).map((leader) => ({
      leader,
      position: "Assistant Rover Mate",
    })),

    ...safeArray(leadership.otherPositions).map((leader) => ({
      leader,
      position: leader.position || "Leadership Team",
    })),
  ];

  gridContainer.innerHTML = leaders
    .map(({ leader, position }) => createLeaderCard(leader, position))
    .join("");

  if (!senior && !leaders.length) {
    seniorContainer.innerHTML = `
      <div class="section-empty-message">
        <span>✧</span>
        <h3>Leadership Information Coming Soon</h3>
        <p>
          Leadership profiles will appear here when they are added.
        </p>
      </div>
    `;
  }
}

/* ============================================================
   11. MEMBER SECTION
============================================================ */

/**
 * Sort members by Rover rank.
 */
function sortMembersByRank(members) {
  const rankOrder = {
    SRM: 1,
    RM: 2,
    ARM: 3,
    MEMBER: 4,
    SOHOCHAR: 5,
  };

  return [...members].sort((a, b) => {
    const rankA = String(getMemberRank(a)).toUpperCase();
    const rankB = String(getMemberRank(b)).toUpperCase();

    return (rankOrder[rankA] || 99) - (rankOrder[rankB] || 99);
  });
}

/**
 * Create a member preview card.
 */
function createSubunitMemberCard(member) {
  const name = escapeHTML(getMemberName(member));

  const rank = escapeHTML(getMemberRank(member));

  const image = getMemberImage(member);

  const department = escapeHTML(safeText(member?.academicInfo?.department));

  const semester = escapeHTML(safeText(member?.academicInfo?.semester));

  const position = escapeHTML(safeText(member?.roverInfo?.position, rank));

  const achievements = getMemberAchievementCount(member);

  return `
    <article
      class="subunit-member-card"
      data-member-id="${escapeHTML(member.id || "")}"
    >

      <div class="member-preview-image">

        ${
          image
            ? `
              <img
                src="${escapeHTML(image)}"
                alt="${name}"
                loading="lazy"
              />
            `
            : `<span class="member-image-placeholder">♙</span>`
        }

        <span class="member-preview-rank">
          ${rank}
        </span>

      </div>

      <div class="member-preview-content">

        <h3>${name}</h3>

        ${position !== rank ? `<p class="member-preview-position">${position}</p>` : ""}

        <div class="member-preview-academic">
          <span>Unit ${escapeHTML(safeText(mySubunit.code, "?"))}</span>
          ${department ? `<span>${department}</span>` : ""}
          ${semester ? `<span>Semester ${semester}</span>` : ""}
        </div>

        ${
          achievements
            ? `<div class="member-preview-achievements">✦ ${achievements} ${achievements === 1 ? "achievement" : "achievements"}</div>`
            : ""
        }

      </div>

    </article>
  `;
}

function renderMembers() {
  const container = document.querySelector("#subunitMembersGrid");

  if (!container) return;

  const members = safeArray(mySubunitMembers);

  const stats = mySubunitStats || {};

  // Summary.
  setNumber("#memberCountTotal", stats.totalMembers ?? members.length);

  // Show "--" instead of a misleading zero when the data is missing.
  [
    ["#memberCountBoys", stats.demographics?.male],
    ["#memberCountGirls", stats.demographics?.female],
  ].forEach(([selector, value]) => {
    if (value === undefined || value === null) setText(selector, "--");
    else setNumber(selector, value);
  });

  if (!members.length) {
    container.innerHTML = `
      <div class="section-empty-message">
        <span>♙</span>
        <h3>No Members Found</h3>
        <p>
          No members are currently assigned to this subunit.
        </p>
      </div>
    `;
    return;
  }

  // Show only a small selection.
  const featuredMembers = sortMembersByRank(members).slice(0, 6);

  container.innerHTML = featuredMembers.map(createSubunitMemberCard).join("");
}

/* ============================================================
   12. ACTIVITIES
============================================================ */

/**
 * Create one activity card.
 */
function createActivityCard(activity, featured = false) {
  const title = escapeHTML(safeText(activity.title, "Untitled Activity"));

  const category = escapeHTML(safeText(activity.category, "Rover Activity"));

  const description = escapeHTML(
    safeText(activity.description, "Activity details are not available."),
  );

  const location = escapeHTML(
    safeText(activity.location, "Location not available"),
  );

  const date = escapeHTML(formatDate(activity.date));

  const image = getValidImage(activity.coverImage || activity.image);

  const status = escapeHTML(safeText(activity.status, "completed"));

  return `
    <article
      class="${featured ? "featured-activity-card" : "subunit-activity-card"}"
    >

      ${
        image
          ? `
            <div class="activity-card-image">
              <img
                src="${escapeHTML(image)}"
                alt="${title}"
                loading="lazy"
              />
            </div>
          `
          : `
            <div class="activity-card-image activity-image-placeholder">
              <span>✧</span>
            </div>
          `
      }

      <div class="activity-card-content">

        <div class="activity-card-meta">
          <span>${category}</span>
          <span class="activity-status">${status}</span>
        </div>

        <h3>${title}</h3>

        <p>${description}</p>

        <div class="activity-card-details">
          <span>◷ ${date}</span>
          <span>⌖ ${location}</span>
        </div>

      </div>

    </article>
  `;
}

function renderActivities() {
  const activities = safeArray(mySubunit.activities);

  const featuredContainer = document.querySelector("#featuredSubunitActivity");

  const gridContainer = document.querySelector("#subunitActivitiesGrid");

  if (!featuredContainer || !gridContainer) return;

  if (!activities.length) {
    featuredContainer.innerHTML = "";
    gridContainer.innerHTML = "";

    toggleEmptyState("#subunitActivityEmpty", true);
    return;
  }

  toggleEmptyState("#subunitActivityEmpty", false);

  // Sort newest first.
  const sortedActivities = [...activities].sort((a, b) => {
    const dateA = new Date(a.date || 0).getTime();
    const dateB = new Date(b.date || 0).getTime();

    return dateB - dateA;
  });

  const featured = sortedActivities[0];
  const remaining = sortedActivities.slice(1, 4);

  featuredContainer.innerHTML = createActivityCard(featured, true);

  gridContainer.innerHTML = remaining
    .map((activity) => createActivityCard(activity))
    .join("");
}

/* ============================================================
   13. GALLERY PREVIEW
============================================================ */

/**
 * Collect gallery images from:
 * 1. Subunit media.gallery
 * 2. Activity galleries
 * 3. Activity cover images
 *
 * Invalid or empty placeholder paths are ignored.
 */
function getGalleryImages() {
  const images = [];

  const subunitGallery = safeArray(mySubunit.media?.gallery);

  subunitGallery.forEach((item) => {
    const image = getValidImage(item.image);

    if (!image) return;

    images.push({
      id: item.id,
      image,
      title: item.title,
      caption: item.caption,
      date: item.date,
      alt: item.alt,
    });
  });

  const activities = safeArray(mySubunit.activities);

  activities.forEach((activity) => {
    const coverImage = getValidImage(activity.coverImage);

    if (coverImage) {
      images.push({
        id: `${activity.id}-cover`,
        image: coverImage,
        title: activity.title,
        caption: activity.description,
        date: activity.date,
        alt: activity.title,
      });
    }

    safeArray(activity.gallery).forEach((item, index) => {
      const image = getValidImage(typeof item === "string" ? item : item.image);

      if (!image) return;

      images.push({
        id: item.id || `${activity.id}-gallery-${index}`,
        image,
        title: item.title || activity.title,
        caption: item.caption || activity.description,
        date: item.date || activity.date,
        alt: item.alt || activity.title,
      });
    });
  });

  // Remove duplicate image paths.
  const uniqueImages = [];
  const usedPaths = new Set();

  images.forEach((item) => {
    if (usedPaths.has(item.image)) return;

    usedPaths.add(item.image);
    uniqueImages.push(item);
  });

  return uniqueImages;
}

/**
 * Render one gallery preview card.
 */
function createGalleryCard(item, index) {
  const title = escapeHTML(safeText(item.title, "Subunit Memory"));

  const image = escapeHTML(item.image);

  const alt = escapeHTML(safeText(item.alt, title));

  const date = item.date ? formatDate(item.date) : "";

  return `
    <a
      href="./activity.html"
      class="subunit-gallery-item gallery-item-${index + 1}"
      aria-label="View ${title} in Activity and Gallery"
    >

      <img
        src="${image}"
        alt="${alt}"
        loading="lazy"
      />

      <div class="gallery-item-overlay">
        <span class="gallery-item-title">${title}</span>

        ${
          date
            ? `<span class="gallery-item-date">${escapeHTML(date)}</span>`
            : ""
        }

        <span class="gallery-item-open">↗</span>
      </div>

    </a>
  `;
}

function renderGallery() {
  const container = document.querySelector("#subunitGalleryGrid");

  if (!container) return;

  const images = getGalleryImages();

  // Keep the preview small.
  const previewImages = images.slice(0, 6);

  if (!previewImages.length) {
    container.innerHTML = `
      <div class="section-empty-message">
        <span>▧</span>
        <h3>Memories Coming Soon</h3>
        <p>
          Photos from subunit activities will appear here.
        </p>
        <a href="./activity.html">
          Explore Activity & Gallery →
        </a>
      </div>
    `;
    return;
  }

  container.innerHTML = previewImages.map(createGalleryCard).join("");
}

/* ============================================================
   14. ACHIEVEMENTS
============================================================ */

function createAchievementCard(item, category) {
  const title = escapeHTML(safeText(item.title, "Achievement"));

  const organization = escapeHTML(
    safeText(item.organization, "Organization not specified"),
  );

  const description = escapeHTML(safeText(item.description, ""));

  const year = escapeHTML(safeText(item.year, "Year unavailable"));

  const image = getValidImage(item.image);

  return `
    <article
      class="subunit-achievement-card"
      data-achievement-type="${escapeHTML(category)}"
    >

      ${
        image
          ? `
            <div class="achievement-card-image">
              <img
                src="${escapeHTML(image)}"
                alt="${title}"
                loading="lazy"
              />
            </div>
          `
          : `
            <div class="achievement-icon">
              <span>✦</span>
            </div>
          `
      }

      <div class="achievement-card-content">

        <span class="achievement-category">
          ${escapeHTML(category)}
        </span>

        <h3>${title}</h3>

        <p>${description}</p>

        <div class="achievement-card-footer">
          <span>${organization}</span>
          <strong>${year}</strong>
        </div>

      </div>

    </article>
  `;
}

function renderAchievements() {
  const achievements = mySubunit.achievements || {};

  const awards = safeArray(achievements.awards);
  const recognitions = safeArray(achievements.recognitions);
  const certificates = safeArray(achievements.certificates);

  const allAchievements = [
    ...awards.map((item) => ({
      item,
      category: "Award",
    })),

    ...recognitions.map((item) => ({
      item,
      category: "Recognition",
    })),

    ...certificates.map((item) => ({
      item,
      category: "Certificate",
    })),
  ];

  const container = document.querySelector("#subunitAchievementsGrid");

  if (!container) return;

  // Summary counts.
  setNumber('[data-achievement="awards"]', awards.length);

  setNumber('[data-achievement="recognitions"]', recognitions.length);

  setNumber('[data-achievement="certificates"]', certificates.length);

  if (!allAchievements.length) {
    container.innerHTML = `
      <div class="section-empty-message">
        <span>✦</span>
        <h3>Achievements Will Appear Here</h3>
        <p>
          Subunit awards and recognitions have not been added yet.
        </p>
      </div>
    `;
    return;
  }

  container.innerHTML = allAchievements
    .map(({ item, category }) => createAchievementCard(item, category))
    .join("");
}

/* ============================================================
   15. HISTORY TIMELINE
============================================================ */

function renderHistory() {
  const history = mySubunit.history || {};

  setText("#subunitHistoryTitle", `The Beginning of ${mySubunit.name}`);

  setText(
    "#subunitFoundingStory",
    history.foundingStory || history.shortHistory,
    "The story of this subunit will be added soon.",
  );

  const container = document.querySelector("#subunitHistoryTimeline");

  if (!container) return;

  const milestones = safeArray(history.milestones);

  if (!milestones.length) {
    container.innerHTML = `
      <div class="section-empty-message">
        <span>◷</span>
        <h3>History Timeline Coming Soon</h3>
        <p>
          Important milestones will be displayed here.
        </p>
      </div>
    `;
    return;
  }

  const sortedMilestones = [...milestones].sort((a, b) => {
    const dateA = new Date(a.date || 0).getTime();
    const dateB = new Date(b.date || 0).getTime();

    return dateA - dateB;
  });

  container.innerHTML = sortedMilestones
    .map(
      (milestone) => `
      <article class="history-timeline-item">

        <span class="history-timeline-dot"></span>

        <div class="history-timeline-content">

          <span class="history-timeline-date">
            ${escapeHTML(formatDate(milestone.date))}
          </span>

          <h3>${escapeHTML(safeText(milestone.title, "Milestone"))}</h3>

          <p>${escapeHTML(safeText(milestone.description))}</p>

        </div>

      </article>
    `,
    )
    .join("");
}

/* ============================================================
   16. FOCUS AREAS AND FACILITIES
============================================================ */

function renderFocusAreas() {
  const container = document.querySelector("#subunitFocusAreas");

  if (!container) return;

  const focusAreas = safeArray(mySubunit.focusAreas);

  if (!focusAreas.length) {
    container.innerHTML = `
      <p class="section-footnote">
        Focus areas have not been added yet.
      </p>
    `;
    return;
  }

  container.innerHTML = focusAreas
    .map(
      (area) => `
      <span class="focus-tag">
        ${escapeHTML(area)}
      </span>
    `,
    )
    .join("");
}

function renderFacilities() {
  const container = document.querySelector("#subunitFacilities");

  if (!container) return;

  const facilities = safeArray(mySubunit.facilities);

  if (!facilities.length) {
    container.innerHTML = `
      <li>Facility information is not available yet.</li>
    `;
    return;
  }

  container.innerHTML = facilities
    .map(
      (facility) => `
      <li class="facility-item">

        <span class="facility-icon">✓</span>

        <div>
          <strong>
            ${escapeHTML(safeText(facility.name, "Facility"))}
          </strong>

          <p>
            ${escapeHTML(safeText(facility.description))}
          </p>
        </div>

      </li>
    `,
    )
    .join("");
}

/* ============================================================
   17. UPCOMING PROGRAMS
============================================================ */

function renderUpcomingPrograms() {
  const container = document.querySelector("#subunitUpcomingGrid");

  if (!container) return;

  const activities = safeArray(mySubunit.activities);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcoming = activities
    .filter((activity) => {
      if (!activity.date) return false;

      const activityDate = new Date(
        `${String(activity.date).slice(0, 10)}T00:00:00`,
      );

      if (Number.isNaN(activityDate.getTime())) return false;

      const status = String(activity.status || "").toLowerCase();

      return (
        activityDate >= today &&
        status !== "completed" &&
        status !== "cancelled"
      );
    })
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  if (!upcoming.length) {
    container.innerHTML = "";

    toggleEmptyState("#subunitUpcomingEmpty", true);
    return;
  }

  toggleEmptyState("#subunitUpcomingEmpty", false);

  container.innerHTML = upcoming
    .slice(0, 3)
    .map(
      (activity) => `
      <article class="upcoming-program-card" data-date="${escapeHTML(String(activity.date).slice(0, 10))}">

        <div class="upcoming-date">
          <strong>
            ${escapeHTML(
              new Date(`${String(activity.date).slice(0, 10)}T00:00:00`)
                .getDate()
                .toString(),
            )}
          </strong>

          <span>
            ${escapeHTML(
              new Intl.DateTimeFormat("en-US", {
                month: "short",
              }).format(
                new Date(`${String(activity.date).slice(0, 10)}T00:00:00`),
              ),
            )}
          </span>
        </div>

        <div class="upcoming-program-content">

          <span>
            ${escapeHTML(safeText(activity.category, "Upcoming Program"))}
          </span>

          <h3>
            ${escapeHTML(safeText(activity.title, "Untitled Program"))}
          </h3>

          <p>
            ${escapeHTML(safeText(activity.location, "Location not announced"))}
          </p>

        </div>

      </article>
    `,
    )
    .join("");
}

/* ============================================================
   18. CONTACT INFORMATION
============================================================ */

function renderContact() {
  const contact = mySubunit.contact || {};

  const container = document.querySelector("#subunitContactDetails");

  if (!container) return;

  const contactItems = [];

  setText("#contactSubunitCode", mySubunit.code);

  if (contact.email) {
    contactItems.push(`
      <a href="mailto:${escapeHTML(contact.email)}">
        <span>✉</span>
        <span>${escapeHTML(contact.email)}</span>
      </a>
    `);
  }

  if (contact.phone) {
    contactItems.push(`
      <a href="tel:${escapeHTML(contact.phone)}">
        <span>☎</span>
        <span>${escapeHTML(contact.phone)}</span>
      </a>
    `);
  }

  if (contact.address) {
    contactItems.push(`
      <div>
        <span>⌖</span>
        <span>${escapeHTML(contact.address)}</span>
      </div>
    `);
  }

  safeArray(contact.socialLinks).forEach((social) => {
    if (!/^https?:\/\//i.test(social.url || "")) return;

    contactItems.push(`
      <a
        href="${escapeHTML(social.url)}"
        target="_blank"
        rel="noopener noreferrer"
      >
        <span>↗</span>
        <span>
          ${escapeHTML(safeText(social.platform, "Social Link"))}
        </span>
      </a>
    `);
  });

  if (!contactItems.length) {
    container.innerHTML = `
      <p class="contact-information-empty">
        Contact information will be available here soon.
      </p>
    `;
    return;
  }

  container.innerHTML = contactItems.join("");
}

/* ============================================================
   19. MOBILE NAVIGATION
============================================================ */

function closeMobileNavigation() {
  if (!navLinks || !navMenuButton) return;

  navLinks.classList.remove("is-open");

  navMenuButton.classList.remove("is-active");

  navMenuButton.setAttribute("aria-expanded", "false");
}

function toggleMobileNavigation() {
  if (!navLinks || !navMenuButton) return;

  const isOpen = navLinks.classList.toggle("is-open");

  navMenuButton.classList.toggle("is-active", isOpen);

  navMenuButton.setAttribute("aria-expanded", String(isOpen));
}

function initializeMobileNavigation() {
  if (!navMenuButton || !navLinks) return;

  navMenuButton.addEventListener("click", toggleMobileNavigation);

  // Close after clicking a navigation link.
  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMobileNavigation);
  });

  // Close when clicking outside the navigation.
  document.addEventListener("click", (event) => {
    if (!nav) return;

    if (!nav.contains(event.target)) {
      closeMobileNavigation();
    }
  });

  // Close the mobile menu when returning to desktop width.
  window.addEventListener("resize", () => {
    if (window.innerWidth > 900) {
      closeMobileNavigation();
    }
  });
}

/* ============================================================
   20. STICKY NAVIGATION AND ACTIVE SECTION
============================================================ */

function initializeSectionNavigation() {
  if (!nav || !navLinks) return;

  const links = [...navLinks.querySelectorAll('a[href^="#"]')];

  const sections = links
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if (!sections.length) return;

  // Smooth scrolling with sticky-nav offset.
  links.forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");
      const target = document.querySelector(targetId);

      if (!target) return;

      event.preventDefault();

      const navHeight = nav.offsetHeight;

      const targetPosition =
        target.getBoundingClientRect().top +
        window.scrollY -
        navHeight -
        (parseFloat(getComputedStyle(nav).top) || 0) -
        12;

      window.scrollTo({
        top: targetPosition,
        behavior: "smooth",
      });

      closeMobileNavigation();
    });
  });

  // Update the active navigation link as the user scrolls.
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        links.forEach((link) => {
          const isActive = link.getAttribute("href") === `#${entry.target.id}`;

          link.classList.toggle("active", isActive);
        });
      });
    },
    {
      root: null,
      rootMargin: "-25% 0px -65% 0px",
      threshold: 0,
    },
  );

  sections.forEach((section) => observer.observe(section));
}

/* ============================================================
   21. SCROLL EFFECTS
============================================================ */

function initializeScrollEffects() {
  if (!nav) return;

  function updateNavigation() {
    nav.classList.toggle("is-scrolled", window.scrollY > 80);
  }

  updateNavigation();

  window.addEventListener("scroll", updateNavigation, { passive: true });
}

/* ============================================================
   22. INITIALIZE THE PAGE
============================================================ */

function initializeMySubunitPage() {
  // Check whether the logged-in member has a subunit.
  if (!hasSubunit || !mySubunit) {
    showNoSubunitState();
    return;
  }

  showSubunitPage();

  // Main page sections.
  renderHero();
  renderStatistics();
  renderAbout();

  // Information sections.
  renderNotices();
  renderLeadership();
  renderMembers();

  // Activities and media.
  renderActivities();
  renderGallery();

  // Other subunit information.
  renderAchievements();
  renderHistory();
  renderFocusAreas();
  renderFacilities();
  renderUpcomingPrograms();
  renderContact();

  // Interactions.
  initializeMobileNavigation();
  initializeSectionNavigation();
  initializeScrollEffects();
}

/* ============================================================
   23. RUN
============================================================ */

initializeMySubunitPage();
