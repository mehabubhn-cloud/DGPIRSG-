/* ============================================================
   MY SUBUNIT: INTERACTIONS
   Runs after mySubUnitPage.js. The page stays readable without it.
============================================================ */

import {
  mySubunit,
  mySubunitMembers,
  hasSubunit,
} from "../../../data/mySubunites.js";

const page = document.querySelector("#mySubunitPage");
const $ = (selector) => page.querySelector(selector);
const $$ = (selector) => [...page.querySelectorAll(selector)];
const list = (value) => (Array.isArray(value) ? value : []);
const reduceMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;
const nav = $("#mySubunitNav");

/* Keep the page nav just below the shared header, whatever its height. */
function placeNav() {
  const host = document.querySelector("#mainHeader");
  const header = [host, ...(host?.children || [])].find(
    (el) => el && ["fixed", "sticky"].includes(getComputedStyle(el).position),
  );

  page.style.setProperty("--sub-top", `${header ? header.offsetHeight : 0}px`);
}

/* Replace any photo that fails to load with a plain placeholder. */
function handleBrokenImages() {
  const hide = (img) => {
    img
      .closest(
        ".leader-card-image, .member-preview-image, .activity-card-image, .achievement-card-image, .subunit-gallery-item, .subunit-hero-logo",
      )
      ?.classList.add("image-failed");
    img.hidden = true;
  };

  page.addEventListener(
    "error",
    (e) => e.target.tagName === "IMG" && hide(e.target),
    true,
  );
  $$("img[src]").forEach(
    (img) => img.complete && !img.naturalWidth && hide(img),
  );
}

/* ---------- Base camp map ---------- */
function setupCamp() {
  const identity = mySubunit.identity || {};
  const leadership = mySubunit.leadership || {};
  const achievements = mySubunit.achievements || {};
  const newest = (items, key) =>
    [...list(items)].sort(
      (a, b) => new Date(b[key] || 0) - new Date(a[key] || 0),
    )[0];
  const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

  const notice = newest(mySubunit.notices, "publishedAt");
  const activity = newest(mySubunit.activities, "date");
  const leaders =
    (leadership.seniorRoverMate ? 1 : 0) +
    list(leadership.roverMates).length +
    list(leadership.assistantRoverMates).length +
    list(leadership.otherPositions).length;
  const senior = $("#subunitSeniorLeader h3")?.textContent.trim();
  const members =
    $("#memberCountTotal")?.textContent.trim() ||
    String(list(mySubunitMembers).length);

  const spots = {
    about: [
      "Our story",
      identity.motto
        ? `Our motto: “${identity.motto}”`
        : "Read who we are and what we stand for.",
      "#subunitAbout",
    ],
    leadership: [
      "Leaders",
      leadership.seniorRoverMate && senior
        ? `${senior} serves as Senior Rover Mate.`
        : leaders
          ? `${count(leaders, "leader")} in this unit.`
          : "Leadership profiles are coming soon.",
      "#subunitLeadership",
    ],
    members: [
      "Members",
      members === "0"
        ? "No members are listed yet."
        : `${members} on the roll of this unit.`,
      "#subunitMembers",
    ],
    notices: [
      "Notices",
      notice
        ? `Latest: ${notice.title || "Untitled notice"}`
        : "No new notices right now.",
      "#subunitNotices",
    ],
    activities: [
      "Activities",
      activity
        ? `Latest: ${activity.title || "Untitled activity"}`
        : "No activities recorded yet.",
      "#subunitActivities",
    ],
    achievements: [
      "Awards",
      [
        count(list(achievements.awards).length, "award"),
        count(list(achievements.recognitions).length, "recognition"),
        count(list(achievements.certificates).length, "certificate"),
      ].join(", ") + ".",
      "#subunitAchievements",
    ],
  };

  const chips = $("#campChips");
  chips.innerHTML = Object.entries(spots)
    .map(
      ([key, [title]]) =>
        `<button type="button" data-chip="${key}">${title}</button>`,
    )
    .join("");

  function select(key) {
    const [title, text, href] = spots[key];

    $("#campTitle").textContent = title;
    $("#campText").textContent = text;
    $("#campLink").setAttribute("href", href);

    $$(".camp-spot").forEach((s) =>
      s.setAttribute("aria-pressed", String(s.dataset.spot === key)),
    );
    $$("[data-chip]").forEach((c) =>
      c.setAttribute("aria-pressed", String(c.dataset.chip === key)),
    );

    const panel = $("#campPanel");
    panel.classList.remove("is-changing");
    void panel.offsetWidth; // restart the animation
    panel.classList.add("is-changing");
  }

  $$(".camp-spot").forEach((spot) => {
    spot.addEventListener("click", () => select(spot.dataset.spot));
    spot.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      select(spot.dataset.spot);
    });
  });

  $$("[data-chip]").forEach((chip) =>
    chip.addEventListener("click", () => select(chip.dataset.chip)),
  );

  select("about");
}

/* ---------- Achievement filter ---------- */
function setupAchievementFilter() {
  const cards = $$(".subunit-achievement-card");
  const buttons = $$("#subunitAchievementSummary button");

  $("#achievementTotal").textContent = cards.length;

  buttons.forEach((button) => {
    const kind = button.dataset.kind;
    button.disabled =
      kind !== "all" && !cards.some((c) => c.dataset.achievementType === kind);

    button.addEventListener("click", () => {
      buttons.forEach((b) =>
        b.setAttribute("aria-pressed", String(b === button)),
      );
      cards.forEach((card) => {
        card.hidden = kind !== "all" && card.dataset.achievementType !== kind;
      });
    });
  });
}

/* ---------- "In 5 days" on upcoming programs ---------- */
function addCountdowns() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  $$(".upcoming-program-card[data-date]").forEach((card) => {
    const days = Math.round(
      (new Date(`${card.dataset.date}T00:00:00`) - today) / 86400000,
    );
    const badge = document.createElement("strong");

    badge.className = "upcoming-countdown";
    badge.textContent =
      days === 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`;
    card.querySelector(".upcoming-program-content").append(badge);
  });
}

/* ---------- Compass needle follows the pointer ---------- */
function setupCompass() {
  const hero = $("#mySubunitHero");
  const compass = $(".hero-compass");
  const needle = $(".compass-needle");

  $("#compassCode").textContent = mySubunit.code || "?";

  if (reduceMotion) return;

  let angle = 0;

  hero.addEventListener("pointermove", (e) => {
    const box = compass.getBoundingClientRect();
    const target =
      (Math.atan2(
        e.clientY - box.top - box.height / 2,
        e.clientX - box.left - box.width / 2,
      ) *
        180) /
        Math.PI +
      90;

    angle += ((((target - angle) % 360) + 540) % 360) - 180; // shortest turn
    needle.classList.add("is-following");
    needle.style.transform = `rotate(${angle}deg)`;
  });

  hero.addEventListener("pointerleave", () => {
    needle.classList.remove("is-following");
    needle.style.transform = "";
    angle = 0;
  });
}

/* ---------- Scroll progress and history trail ---------- */
function setupScrollProgress() {
  const timeline = $("#subunitHistoryTimeline");
  let queued = false;

  function update() {
    queued = false;

    const max = document.documentElement.scrollHeight - innerHeight;
    nav.style.setProperty("--read", max > 0 ? Math.min(scrollY / max, 1) : 0);

    // Above the first linked section, "Overview" is the current one.
    if ($("#subunitAbout").getBoundingClientRect().top > innerHeight * 0.35) {
      $$("#subunitNavLinks a").forEach((a, i) =>
        a.classList.toggle("active", i === 0),
      );
    }

    const box = timeline.getBoundingClientRect();
    const passed = Math.min(
      Math.max((innerHeight * 0.7 - box.top) / (box.height || 1), 0),
      1,
    );
    timeline.style.setProperty("--trail", passed);

    $$(".history-timeline-item").forEach((item) => {
      item.classList.toggle(
        "is-reached",
        item.getBoundingClientRect().top < innerHeight * 0.7,
      );
    });
  }

  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  };

  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", () => {
    placeNav();
    queue();
  });
  update();
}

/* ---------- Soft light that follows the pointer on cards ---------- */
function setupSpotlight() {
  page.addEventListener("pointermove", (e) => {
    const card = e.target.closest(
      ".subunit-member-card, .subunit-achievement-card, .subunit-leader-card",
    );
    if (!card) return;

    const box = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - box.left}px`);
    card.style.setProperty("--my", `${e.clientY - box.top}px`);
  });
}

/* ---------- Reveal on scroll and counting numbers ---------- */
function countUp(element) {
  const text = element.textContent.trim();
  const target = Number(text.replace(/,/g, ""));

  if (!Number.isFinite(target) || target <= 0) return;

  const start = performance.now();

  (function frame(now) {
    const t = Math.min(Math.max((now - start) / 1100, 0), 1);
    element.textContent =
      t < 1
        ? Math.round(target * (1 - (1 - t) ** 3)).toLocaleString("en-US")
        : text;
    if (t < 1) requestAnimationFrame(frame);
  })(start);
}

function setupReveal() {
  if (reduceMotion || !("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;

        observer.unobserve(target);
        target.classList.add("is-visible");
        target
          .querySelectorAll(
            "[data-stat], .member-summary-item strong, .achievement-summary strong",
          )
          .forEach(countUp);

        // Drop the classes afterwards so hover effects behave normally.
        setTimeout(() => target.classList.remove("reveal", "is-visible"), 1800);
      });
    },
    { rootMargin: "0px 0px -40px 0px" },
  );

  $$(
    ".section-heading, .my-subunit-stats, .camp-layout, .subunit-about-grid, .subunit-values-wrapper, .notice-featured, .subunit-notice-list, .subunit-leadership-highlight, .subunit-leadership-grid, .member-summary, .subunit-members-grid, .featured-subunit-activity, .subunit-activities-grid, .subunit-gallery-grid, .achievement-summary, .subunit-achievements-grid, .subunit-focus-grid, .subunit-upcoming-grid, .subunit-contact-card",
  ).forEach((element) => {
    [...element.children].forEach((child, i) =>
      child.style.setProperty("--i", Math.min(i, 8)),
    );
    element.classList.add("reveal");
    observer.observe(element);
  });
}

if (page && hasSubunit && mySubunit) {
  // Use this unit's own colour when the data file provides one.
  if (mySubunit.theme?.primary)
    page.style.setProperty("--unit", mySubunit.theme.primary);

  placeNav();
  handleBrokenImages();
  setupCamp();
  setupAchievementFilter();
  addCountdowns();
  setupCompass();
  setupScrollProgress();
  setupSpotlight();
  setupReveal();

  addEventListener("load", placeNav);
  addEventListener("keydown", (e) => {
    if (
      e.key === "Escape" &&
      $("#subunitNavLinks").classList.contains("is-open")
    ) {
      $("#subunitNavMenuBtn").click();
    }
  });
}
