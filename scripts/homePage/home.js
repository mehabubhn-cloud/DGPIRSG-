/* ============================================================
   IMPORTS
============================================================ */

import { getSubunitByCode, getSubunitStats } from "../../data/subUniteData.js";

/* ============================================================
   SECTION 1 — CONFIGURATION & STATE
============================================================ */

const MEMBERS_PER_PAGE = 20;

let membersData = [];
let displayedMemberCount = MEMBERS_PER_PAGE;
let currentSubunit = "all";

const filters = {
  search: "",
  rank: "all",
  gender: "all",
  department: "all",
  semester: "all",
  shift: "all", // FIX: shift filter was missing completely
};

/* ============================================================
   SECTION 2 — HELPER FUNCTIONS
============================================================ */

function escapeHTML(value = "") {
  return String(value ?? "").replace(/[&<>"']/g, (character) => {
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

function normalize(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase();
}

function getAchievements(member) {
  return member?.achievements ?? {};
}

function capitalize(value = "") {
  const text = String(value ?? "");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/* ------------------------------------------------------------
   Department code map
   Maps the long department name in memberData.js to the short
   value used by <select id="memberDepartmentFilter">.
------------------------------------------------------------ */
const DEPARTMENT_CODE_MAP = {
  "computer science & technology": "cst",
  "computer science and technology": "cst",
  "civil technology": "civil",
  "electrical technology": "electrical",
  "electronics technology": "electronics",
  "power technology": "power",
  "architecture technology": "architecture",
  "automobile technology": "automobile",
  "chemical technology": "chemical",
  "food technology": "food",
  "environmental technology": "environment",
  "environment technology": "environment",
  "refrigeration and air conditioning": "rac",
  "refrigeration & air conditioning": "rac",
  "mechanical technology": "mechanical",
};

function getDepartmentCode(member) {
  const dept = normalize(member?.academicInfo?.department);
  // Unknown names fall back to the normalized text so a short code
  // stored directly in the data (e.g. "cst") still works.
  return DEPARTMENT_CODE_MAP[dept] ?? dept;
}

/* ============================================================
   SECTION 3 — MEMBER CARD GENERATION
============================================================ */

function createMemberCard(member) {
  const { id, personalInfo = {}, academicInfo = {}, roverInfo = {} } = member;
  const achievements = getAchievements(member);

  const name = escapeHTML(personalInfo.fullName);
  const rank = escapeHTML(roverInfo.rank);
  const position = escapeHTML(roverInfo.position);
  const department = escapeHTML(academicInfo.department);
  const subunit = escapeHTML(roverInfo.subunit);
  const semester = escapeHTML(academicInfo.semester);
  const shift = escapeHTML(capitalize(academicInfo.shift)); // FIX: shift now shown
  const image = escapeHTML(roverInfo.profileImage);
  const bio = escapeHTML(personalInfo.bio);
  const memberId = escapeHTML(id);

  const awardCount = achievements.awards?.length ?? 0;
  const badgeCount = achievements.badges?.length ?? 0;
  const certificateCount = achievements.certificates?.length ?? 0;

  return `
    <article class="member-card" data-member-id="${memberId}">

      <div class="member-card-image">
        <img src="${image}" alt="${name}" loading="lazy" />
        <span class="member-rank">${rank}</span>
      </div>

      <div class="member-card-content">

        <div class="member-card-heading">
          <h3>${name}</h3>
          <span class="member-subunit">Subunit ${subunit}</span>
        </div>

        <p class="member-position">${position}</p>
        <p class="member-bio">${bio}</p>

        <div class="member-academic-info">
          <span>${department}</span>
          <span>Semester ${semester}</span>
          <span>${shift} Shift</span>
        </div>

        <div class="member-achievements">
          <span>Awards: ${awardCount}</span>
          <span>Badges: ${badgeCount}</span>
          <span>Certificates: ${certificateCount}</span>
        </div>

        <a class="member-view-profile" href="../../HTML/publicProfilePage/publicProfile.html?id=${memberId}">
          View Profile
        </a>

      </div>
    </article>
  `;
}

/* ============================================================
   SECTION 4 — MEMBER SEARCH & FILTERING
============================================================ */

function memberMatchesSearch(member, query) {
  if (!query) return true;

  const searchableFields = [
    member.id,
    member.personalInfo?.fullName,
    member.personalInfo?.nickname,
    member.personalInfo?.bio,
    member.academicInfo?.instituteRoll,
    member.academicInfo?.department,
    getDepartmentCode(member),
    member.academicInfo?.semester,
    member.academicInfo?.semester != null
      ? `${member.academicInfo.semester} semester`
      : "",
    member.academicInfo?.shift,
    member.roverInfo?.rank,
    member.roverInfo?.position,
    member.roverInfo?.subunit,
    member.roverInfo?.status,
  ];

  return searchableFields.some((field) => normalize(field).includes(query));
}

function memberPassesFilters(member) {
  const academic = member.academicInfo ?? {};
  const rover = member.roverInfo ?? {};
  const personal = member.personalInfo ?? {};

  if (
    currentSubunit !== "all" &&
    normalize(rover.subunit) !== normalize(currentSubunit)
  ) {
    return false;
  }

  if (
    filters.rank !== "all" &&
    normalize(rover.rank) !== normalize(filters.rank)
  ) {
    return false;
  }

  if (
    filters.gender !== "all" &&
    normalize(personal.gender) !== normalize(filters.gender)
  ) {
    return false;
  }

  // FIX: compare the SHORT code, not the long department name
  if (
    filters.department !== "all" &&
    getDepartmentCode(member) !== normalize(filters.department)
  ) {
    return false;
  }

  if (
    filters.semester !== "all" &&
    String(academic.semester) !== String(filters.semester)
  ) {
    return false;
  }

  // FIX: shift filter
  if (
    filters.shift !== "all" &&
    normalize(academic.shift) !== normalize(filters.shift)
  ) {
    return false;
  }

  if (!memberMatchesSearch(member, filters.search)) {
    return false;
  }

  return true;
}

function getCurrentlyFilteredMembers() {
  return membersData.filter(memberPassesFilters);
}

/* ============================================================
   SECTION 5 — MEMBER DIRECTORY RENDERING
============================================================ */

function renderMembers(memberList) {
  const memberGrid = document.querySelector("#memberGrid");
  const emptyState = document.querySelector("#memberEmptyState");
  const loadMoreButton = document.querySelector("#loadMoreMember");

  if (!memberGrid) {
    console.error("Member grid #memberGrid not found!");
    return;
  }

  if (memberList.length === 0) {
    memberGrid.innerHTML = "";
    if (emptyState) emptyState.hidden = false;
    if (loadMoreButton) loadMoreButton.hidden = true;
    return;
  }

  if (emptyState) emptyState.hidden = true;

  const visibleMembers = memberList.slice(0, displayedMemberCount);
  memberGrid.innerHTML = visibleMembers.map(createMemberCard).join("");

  if (loadMoreButton) {
    loadMoreButton.hidden = displayedMemberCount >= memberList.length;
  }
}

function applyMemberFilters() {
  displayedMemberCount = MEMBERS_PER_PAGE;
  renderMembers(getCurrentlyFilteredMembers());
}

function loadMoreMembers() {
  displayedMemberCount += MEMBERS_PER_PAGE;
  renderMembers(getCurrentlyFilteredMembers());
}

/* ============================================================
   SECTION 6 — FILTER INPUT EVENTS
============================================================ */

function bindSelectFilter(selector, key) {
  const element = document.querySelector(selector);
  if (!element || element.dataset.bound === "1") return;

  element.dataset.bound = "1";
  element.addEventListener("change", (event) => {
    filters[key] = event.target.value;
    applyMemberFilters();
  });
}

function bindMemberFilters() {
  const searchInput = document.querySelector("#memberSearch");

  if (searchInput && searchInput.dataset.bound !== "1") {
    searchInput.dataset.bound = "1";
    searchInput.addEventListener("input", (event) => {
      filters.search = normalize(event.target.value);
      applyMemberFilters();
    });
  }

  bindSelectFilter("#memberRankFilter", "rank");
  bindSelectFilter("#memberGenderFilter", "gender");
  bindSelectFilter("#memberDepartmentFilter", "department");
  bindSelectFilter("#memberSemesterFilter", "semester");
  bindSelectFilter("#memberShiftFilter", "shift"); // FIX: was never bound
}

/* ============================================================
   SECTION 7 — SUBUNIT HERO
============================================================ */

function showAllHero() {
  const mainHero = document.getElementById("mainHero");
  const subHero = document.getElementById("subunitHero");

  if (mainHero) mainHero.hidden = false;
  if (subHero) subHero.hidden = true;
}

function showSubunitHero(code) {
  const sub = getSubunitByCode(code);

  if (!sub) {
    showAllHero();
    return;
  }

  const stats = getSubunitStats(sub.code);
  const getElement = (id) => document.getElementById(id);

  const imageEl = getElement("subunitHeroImage");
  if (imageEl) {
    const src = sub.media?.banner?.image;
    if (src) {
      imageEl.src = src;
      imageEl.alt = sub.media?.banner?.alt || `${sub.name} banner`;
    } else {
      imageEl.removeAttribute("src");
      imageEl.alt = `${sub.name} banner`;
    }
  }

  const eyebrow = getElement("subunitHeroEyebrow");
  if (eyebrow) eyebrow.textContent = `SUBUNIT ${sub.code}`;

  const title = getElement("subunitHeroTitle");
  if (title) title.textContent = sub.name;

  const description = getElement("subunitHeroDescription");
  if (description) {
    description.textContent =
      sub.identity?.shortDescription || sub.identity?.description || "";
  }

  const memberCount = getElement("subunitMemberCount");
  if (memberCount) memberCount.textContent = stats.totalMembers ?? 0;

  const activityCount = getElement("subunitActivityCount");
  if (activityCount) activityCount.textContent = sub.activities?.length ?? 0;

  const awardCount = getElement("subunitAwardCount");
  if (awardCount) {
    awardCount.textContent =
      (sub.achievements?.awards?.length ?? 0) +
      (sub.achievements?.recognitions?.length ?? 0) +
      (sub.achievements?.certificates?.length ?? 0);
  }

  const explore = getElement("subunitExploreLink");
  if (explore) {
    explore.href = `/pages/subunits.html?subunit=${encodeURIComponent(sub.code)}`;
  }

  const mainHero = getElement("mainHero");
  const subHero = getElement("subunitHero");
  if (mainHero) mainHero.hidden = true;
  if (subHero) subHero.hidden = false;
}

/* ============================================================
   SECTION 8 — SUBUNIT BUTTONS
============================================================ */

function syncButtonState(code) {
  document.querySelectorAll(".subunit-btn").forEach((button) => {
    const buttonCode = button.dataset.subunit || "all";
    const active = buttonCode === code;

    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

function handleSubunitChange(code) {
  currentSubunit = code || "all";

  if (currentSubunit === "all") {
    showAllHero();
  } else {
    showSubunitHero(currentSubunit);
  }

  syncButtonState(currentSubunit);
  applyMemberFilters();
}

function bindSubunitButtons() {
  document.querySelectorAll(".subunit-btn").forEach((button) => {
    if (button.dataset.bound === "1") return;
    button.dataset.bound = "1";

    button.addEventListener("click", () => {
      handleSubunitChange(button.dataset.subunit || "all");
    });
  });
}

/* ============================================================
   SECTION 9 — HEADER SEARCH SUGGESTIONS
   A small dropdown attached to the header search box (desktop) or to the
   mobile search panel. Each row shows: avatar, name, rank. Nothing else.
============================================================ */

const SUGGEST_LIMIT = 6; // rows shown
const SUGGEST_MIN_CHARS = 1; // letters before suggestions appear
const SUGGEST_DELAY = 120; // ms pause while typing

// Fields the suggestion search looks at (kept short on purpose)
function suggestFields(member) {
  return [
    member.personalInfo?.fullName,
    member.personalInfo?.nickname,
    member.id,
    member.academicInfo?.instituteRoll,
    member.academicInfo?.department,
    getDepartmentCode(member),
    member.roverInfo?.rank,
    member.roverInfo?.position,
  ];
}

// Best matches first: name starts with > a word starts with > name contains
function getSuggestions(query) {
  const scored = [];

  for (const member of membersData) {
    if (!suggestFields(member).some((f) => normalize(f).includes(query))) {
      continue;
    }

    const name = normalize(member.personalInfo?.fullName);
    const score = name.startsWith(query)
      ? 0
      : name.split(/\s+/).some((word) => word.startsWith(query))
        ? 1
        : name.includes(query)
          ? 2
          : 3;

    scored.push({ member, name, score });
  }

  scored.sort((a, b) => a.score - b.score || a.name.localeCompare(b.name));
  return scored.map((item) => item.member);
}

function highlightMatch(text, query) {
  const value = String(text ?? "");
  const index = query ? value.toLowerCase().indexOf(query) : -1;

  if (index === -1) return escapeHTML(value);

  return (
    escapeHTML(value.slice(0, index)) +
    "<mark>" +
    escapeHTML(value.slice(index, index + query.length)) +
    "</mark>" +
    escapeHTML(value.slice(index + query.length))
  );
}

function getInitials(name) {
  return String(name ?? "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}

function createSuggestionRow(member, query, domId) {
  const name = member.personalInfo?.fullName ?? "";
  const rank = member.roverInfo?.rank ?? "";
  const image = member.roverInfo?.profileImage ?? "";

  return `
    <li class="suggest-item" role="option" id="${domId}" data-member-id="${escapeHTML(member.id)}">
      <span class="suggest-avatar">
        <span class="suggest-initials">${escapeHTML(getInitials(name))}</span>
        ${image ? `<img src="${escapeHTML(image)}" alt="" loading="lazy" />` : ""}
      </span>
      <span class="suggest-name">${highlightMatch(name, query)}</span>
      <span class="suggest-rank">${escapeHTML(rank)}</span>
    </li>`;
}

// Jump to the member's card in the directory (or just to the directory)
function goToMember(memberId) {
  document.dispatchEvent(
    new CustomEvent("dgpirs:member-select", { detail: { id: memberId } }),
  );

  const card = document.querySelector(
    `#memberGrid .member-card[data-member-id="${CSS.escape(memberId)}"]`,
  );

  if (card) {
    card.scrollIntoView({ behavior: "smooth", block: "center" });
    card.classList.add("is-found");
    setTimeout(() => card.classList.remove("is-found"), 2200);
  } else {
    document
      .getElementById("memberDirectory")
      ?.scrollIntoView({ behavior: "smooth" });
  }
}

function mountSuggestions({ input, host, mode }) {
  if (!input || !host || input.dataset.suggestBound === "1") return null;
  input.dataset.suggestBound = "1";

  const uid = `suggest-${mode}`;
  const box = document.createElement("div");
  box.className = `search-suggest search-suggest--${mode}`;
  box.hidden = true;
  box.innerHTML = `
    <ul class="suggest-list" role="listbox" id="${uid}-list"></ul>
    <p class="suggest-more" hidden></p>`;
  host.appendChild(box);

  const list = box.querySelector(".suggest-list");
  const more = box.querySelector(".suggest-more");
  let activeIndex = -1;
  let timer = null;

  input.setAttribute("autocomplete", "off");
  input.setAttribute("aria-controls", `${uid}-list`);
  input.setAttribute("aria-expanded", "false");

  const items = () => [...list.querySelectorAll(".suggest-item")];

  function setActive(index) {
    const rows = items();
    activeIndex = rows.length ? (index + rows.length) % rows.length : -1;

    rows.forEach((row, i) => {
      row.classList.toggle("is-active", i === activeIndex);
      row.setAttribute("aria-selected", String(i === activeIndex));
    });

    if (activeIndex >= 0) {
      input.setAttribute("aria-activedescendant", rows[activeIndex].id);
      rows[activeIndex].scrollIntoView({ block: "nearest" });
    } else {
      input.removeAttribute("aria-activedescendant");
    }
  }

  function close() {
    box.hidden = true;
    activeIndex = -1;
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
  }

  function update() {
    const raw = input.value.trim();
    const query = normalize(raw);

    if (query.length < SUGGEST_MIN_CHARS) {
      close();
      return;
    }

    const results = getSuggestions(query);
    const shown = results.slice(0, SUGGEST_LIMIT);

    if (shown.length) {
      list.innerHTML = shown
        .map((member, i) => createSuggestionRow(member, query, `${uid}-${i}`))
        .join("");
    } else {
      list.innerHTML = `<li class="suggest-empty">No members found for “${escapeHTML(raw)}”</li>`;
    }

    if (results.length > shown.length) {
      more.textContent = `Showing ${shown.length} of ${results.length} — keep typing to narrow it down`;
      more.hidden = false;
    } else {
      more.hidden = true;
    }

    activeIndex = -1;
    box.hidden = false;
    input.setAttribute("aria-expanded", "true");
  }

  function choose(row) {
    if (!row) return;
    const id = row.dataset.memberId;

    close();
    input.blur();

    // phones: also fold the header search panel away
    if (mode === "mobile") {
      host.hidden = true;
      document
        .getElementById("mobile-search-toggle")
        ?.setAttribute("aria-expanded", "false");
    }

    goToMember(id);
  }

  input.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(update, SUGGEST_DELAY);
  });

  input.addEventListener("focus", () => {
    if (input.value.trim()) update();
  });

  input.addEventListener("keydown", (event) => {
    if (box.hidden) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive(activeIndex + 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive(activeIndex - 1);
    } else if (event.key === "Escape") {
      close();
    }
  });

  // mousedown keeps focus in the input so the list doesn't blink shut
  list.addEventListener("mousedown", (event) => event.preventDefault());
  list.addEventListener("click", (event) => {
    choose(event.target.closest(".suggest-item"));
  });

  // Broken avatar image: drop it and the initials show instead
  list.addEventListener(
    "error",
    (event) => {
      if (event.target.tagName === "IMG") event.target.remove();
    },
    true,
  );

  // Click anywhere else closes the dropdown
  document.addEventListener("click", (event) => {
    if (!host.contains(event.target)) close();
  });

  return {
    close,
    // Enter: use the highlighted row, otherwise the best match
    submit() {
      if (box.hidden) update();
      const rows = items();
      choose(rows[activeIndex] ?? rows[0]);
    },
  };
}

export function initHeaderSearch() {
  const desktop = mountSuggestions({
    input: document.getElementById("header-search-input"),
    host: document.getElementById("header-search-form"),
    mode: "desktop",
  });

  const mobile = mountSuggestions({
    input: document.getElementById("mobile-search-input"),
    host: document.getElementById("mobile-search-panel"),
    mode: "mobile",
  });

  // The header's own submit handler would blur the box and close the mobile
  // panel. On this page Enter should just pick the best match instead.
  const header = document.getElementById("mainHeader");

  if (header && header.dataset.suggestSubmit !== "1") {
    header.dataset.suggestSubmit = "1";

    header.addEventListener(
      "submit",
      (event) => {
        const id = event.target?.id;
        if (id !== "header-search-form" && id !== "mobile-search-form") return;

        event.preventDefault();
        event.stopPropagation();

        (id === "header-search-form" ? desktop : mobile)?.submit();
      },
      true,
    );
  }

  // Escape anywhere closes both dropdowns
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      desktop?.close();
      mobile?.close();
    }
  });
}

/* ============================================================
   SECTION 9B — STICKY LAYOUT (header + subunit nav)
   Both bars are sticky. The subunit nav and the floating search panel
   need to know how tall the header is, so measure it and publish it as
   CSS variables (--header-offset, --sticky-stack).
============================================================ */

export function initStickyLayout() {
  const root = document.documentElement;
  const bar = document.querySelector("#mainHeader .header-container");
  const subunitNav = document.getElementById("subunitNavigation");

  function update() {
    // bottom edge of the floating header bar (its top padding + its height)
    const headerOffset = bar ? bar.offsetTop + bar.offsetHeight : 0;
    const navHeight = subunitNav ? subunitNav.offsetHeight : 0;

    if (headerOffset) {
      root.style.setProperty("--header-offset", `${headerOffset}px`);
      root.style.setProperty("--sticky-stack", `${headerOffset + navHeight}px`);
    }
  }

  update();
  window.addEventListener("resize", update, { passive: true });

  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(update);
    if (bar) observer.observe(bar);
    if (subunitNav) observer.observe(subunitNav);
  }

  // Fonts / images can change heights after first paint
  window.addEventListener("load", update);
}

/* On the home page the header's "Members" link scrolls to the directory
   instead of leaving for /pages/members.html (works for desktop + mobile). */
function bindMembersShortcut() {
  if (document.body.dataset.membersLinkBound === "1") return;
  document.body.dataset.membersLinkBound = "1";

  document.addEventListener("click", (event) => {
    if (document.body.dataset.page !== "home") return;

    const link = event.target.closest(
      '#mainHeader a[data-page="members"], a[href="#memberDirectory"]',
    );
    if (!link) return;

    const section = document.getElementById("memberDirectory");
    if (!section) return;

    event.preventDefault();

    // On phones the header's dropdown panel is still collapsing (0.3s) and
    // pushes the page down, so wait for it before measuring the scroll target.
    const delay = window.innerWidth <= 960 ? 350 : 0;
    setTimeout(() => section.scrollIntoView({ behavior: "smooth" }), delay);
  });
}

/* ============================================================
   SECTION 10 — INITIALIZE MEMBER DIRECTORY
============================================================ */

export function initializeMembers(data) {
  membersData = Array.isArray(data) ? data : [];

  currentSubunit = "all";

  filters.search = "";
  filters.rank = "all";
  filters.gender = "all";
  filters.department = "all";
  filters.semester = "all";
  filters.shift = "all";

  displayedMemberCount = MEMBERS_PER_PAGE;

  renderMembers(getCurrentlyFilteredMembers());

  bindMemberFilters();
  bindSubunitButtons();
  bindMembersShortcut();

  const loadMoreButton = document.getElementById("loadMoreMember");
  if (loadMoreButton && loadMoreButton.dataset.bound !== "1") {
    loadMoreButton.dataset.bound = "1";
    loadMoreButton.addEventListener("click", loadMoreMembers);
  }

  showAllHero();
  syncButtonState("all");
}
