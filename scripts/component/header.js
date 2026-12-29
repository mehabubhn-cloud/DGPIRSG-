/* ==========================================================================
   DGPIRS Hub — shared header
   ========================================================================== */

/* EDIT LINKS HERE ONLY. The desktop bar, the mobile menu and the logo all
   read from this list, so they can never disagree again.
   An entry with "items" becomes a dropdown on desktop and a group on phones. */
const NAV = [
  {
    page: "home",
    label: "Home",
    href: "../../HTML/homePage/home.html",
    icon: '<path d="M3 11 12 4l9 7M5 10v10h14V10M10 20v-6h4v6"/>',
  },
  {
    page: "activities",
    label: "Activity",
    href: "../../HTML/activityPage/activityGallary.html",
    icon: '<path d="M12 3c1 4 6 5.5 6 11a6 6 0 0 1-12 0c0-2 1-3.5 2.5-4.5C9 12 10 12.5 11 12c-1-3 0-6 1-9Z"/>',
  },
  {
    page: "notices",
    label: "News &amp; Notice",
    href: "../../HTML/newsAndNoticePage/newsAndNotice.html",
    icon: '<path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15L6 17ZM10 21.5h4"/>',
  },
  {
    group: "community",
    label: "Community",
    items: [
      {
        page: "members",
        label: "Members",
        href: "/pages/members.html",
        icon: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 5a3.5 3.5 0 0 1 0 6.5M18 14.5c2.2.8 3.5 2.8 3.5 5.5"/>',
      },
      {
        page: "subunits",
        label: "Subunits",
        href: "../../HTML/subUnitPage/subUnitView.html",
        icon: '<path d="M12 4 2.5 20h19L12 4ZM12 4v16M9 20l3-5 3 5"/>',
      },
      {
        page: "crew",
        label: "Crew Council",
        href: "../../HTML/crewCouncilPage/crewCouncil.html",
        icon: '<circle cx="12" cy="7" r="3"/><circle cx="5" cy="17" r="2.5"/><circle cx="19" cy="17" r="2.5"/><path d="m10 10-3.5 5M14 10l3.5 5M8 17h8"/>',
      },
      {
        page: "alumni",
        label: "Alumni",
        href: "../../HTML/alumniPage/alumni.html",
        icon: '<path d="M12 4 2 9l10 5 10-5-10-5ZM6 11.5V17c3.5 3 8.5 3 12 0v-5.5M22 9v6"/>',
      },
      {
        page: "leaderboard",
        label: "Leaderboard",
        href: "../../HTML/leaderboardPage/leaderboard.html",
        icon: '<path d="M4 21v-7h5v7M9 21V8h6v13M15 21v-9h5v9M3 21h18M12 3v2"/>',
      },
      {
        page: "polls",
        label: "Polls &amp; Suggestions",
        href: "../../HTML/pollsPage/polls.html",
        icon: '<path d="M4 20V4M4 20h16M8 17v-5M12 17V7M16 17v-8"/>',
      },
    ],
  },
  {
    group: "explore",
    label: "Explore",
    items: [
      {
        page: "resources",
        label: "Resource Library",
        href: "../../HTML/resourcePage/resourceLibrary.html",
        icon: '<path d="M4 5c3-1.5 6-1 8 1 2-2 5-2.5 8-1v14c-3-1-6-.5-8 1.5-2-2-5-2.5-8-1.5ZM12 6v14"/>',
      },
      {
        page: "skill",
        label: "Skill Camp",
        href: "../../HTML/skillCampPage/skillCamp.html",
        icon: '<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1-4.5-4.2 6.1-.8Z"/>',
      },
      {
        page: "faq",
        label: "Questions &amp; Answers",
        href: "../../HTML/faqPage/faq.html",
        icon: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17v.5"/>',
      },
      {
        page: "blood",
        label: "Blood Donors",
        href: "../../HTML/bloodPage/blood.html",
        icon: '<path d="M12 3s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11Z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>',
      },
      {
        page: "impact",
        label: "Service Impact",
        href: "../../HTML/serviceImpactPage/serviceImpact.html",
        icon: '<path d="M12 20s-8-4.6-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.4 12 20 12 20Z"/>',
      },
      {
        page: "contact",
        label: "Contact Us",
        href: "../../HTML/contactPage/contact.html",
        icon: '<path d="M3 6h18v12H3ZM3.5 6.5 12 13l8.5-6.5"/>',
      },
      {
        page: "about",
        label: "About",
        href: "../../HTML/aboutPage/about.html",
        icon: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
      },
      {
        page: "privacy",
        label: "Privacy &amp; Rules",
        href: "../../HTML/privacyPage/privacy.html",
        icon: '<path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3ZM9 12l2 2 4-4"/>',
      },
    ],
  },
];

/* the same links as one flat list */
const NAV_LINKS = NAV.flatMap((entry) => entry.items || [entry]);

const PROFILE_HREF = "../../HTML/privetProfilePage/privetProfile.html";

const AUTH_HREF = "../../HTML/authPage/auth.html";

/* DEMO SESSION — set by the log in page, kept until the tab closes.
   Phase 3 replaces this with the real signed-in user. */
function readSession() {
  try {
    return JSON.parse(sessionStorage.getItem("dgpirs-session"));
  } catch {
    return null;
  }
}

/* ACCOUNT DROPDOWN — edit links here. An item with no href shows "Soon";
   give it an href when that page is built. */
const ACCOUNT_LINKS = [
  { label: "My Profile", href: PROFILE_HREF, icon: "user" },
  {
    label: "My Subunit",
    href: "../../HTML/subUnitPage/mySubunit.html",
    icon: "tent",
  },
  {
    label: "My Progress",
    href: "../../HTML/progressPage/progress.html",
    icon: "trail",
  },
  /* members-only page, listed for council members only */
  {
    label: "Crew Council",
    href: "../../HTML/crewCouncilPage/crewPrivate.html",
    icon: "council",
    role: "council",
  },
  {
    label: "Settings",
    href: "../../HTML/settingsPage/settings.html",
    icon: "gear",
  },
  {
    label: "My Applications",
    href: "../../HTML/applicationsPage/applications.html",
    icon: "list",
  },
  { label: "Log out", href: AUTH_HREF, icon: "logout", logout: true },
];

const ICONS = {
  tent: '<path d="M12 4 2.5 20h19L12 4ZM12 4v16M9 20l3-5 3 5"/>',
  trail:
    '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h7a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h7"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3m0 13v3M2.5 12h3m13 0h3M5.3 5.3l2.1 2.1m9.2 9.2 2.1 2.1M5.3 18.7l2.1-2.1m9.2-9.2 2.1-2.1"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
  council:
    '<circle cx="12" cy="7" r="3"/><circle cx="5" cy="17" r="2.5"/><circle cx="19" cy="17" r="2.5"/><path d="m10 10-3.5 5M14 10l3.5 5M8 17h8"/>',
  logout: '<path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  search: '<circle cx="11" cy="11" r="7"></circle><path d="m16 16 4 4"></path>',
  user: '<circle cx="12" cy="8" r="4"></circle><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"></path>',
  sun: '<circle cx="12" cy="12" r="4"></circle><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"></path>',
  moon: '<path d="M20.5 15.5A8.5 8.5 0 0 1 8.5 3.5 8.5 8.5 0 1 0 20.5 15.5Z"></path>',
};

const svg = (path, cls = "") =>
  `<svg ${cls ? `class="${cls}" ` : ""}viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/* desktop dropdown rows and phone menu tiles come from the same list */
function accountItem(link, i) {
  const inner = `${svg(ICONS[link.icon])}<span>${link.label}</span>`;
  if (!link.href) {
    return `<span class="account-item is-soon" aria-disabled="true" style="--i:${i}">${inner}<small>Soon</small></span>`;
  }
  const here = location.pathname.endsWith(link.href.split("/").pop());
  return `<a class="account-item${here ? " active" : ""}" href="${link.href}"${here ? ' aria-current="page"' : ""}${link.logout ? " data-logout" : ""} style="--i:${i}">${inner}</a>`;
}

/* Storage can be blocked (private windows), so never let it break the header */
function readTheme() {
  try {
    return localStorage.getItem("dgpirs-theme");
  } catch {
    return null;
  }
}
function saveTheme(theme) {
  try {
    localStorage.setItem("dgpirs-theme", theme);
  } catch {
    /* ignore */
  }
}

export function renderHeader(
  target = "#mainHeader",
  search = "on",
  access,
  name = "",
) {
  const container = document.querySelector(target);

  if (!container) {
    console.error(`Header container not found: ${target}`);
    return;
  }

  const isSearchEnabled = search === "on";
  const session = readSession();
  const safeName = escapeHtml(name || session?.name || "").trim();
  const links = ACCOUNT_LINKS.filter(
    (l) => !l.role || l.role === session?.role,
  );
  const homeHref = NAV_LINKS[0].href;

  let center = "";

  if (isSearchEnabled) {
    center = `
      <form class="header-search" id="header-search-form" role="search">
        ${svg(ICONS.search)}
        <input type="search" id="header-search-input"
          placeholder="Search members..." aria-label="Search" />
        <button type="submit">Search</button>
      </form>`;
  } else if (search === "off" && access === "public") {
    center = `
      <p class="header-context-note" title="Visiting ${safeName ? `${safeName}'s ` : ""}profile">
        <span class="header-context-dot" aria-hidden="true"></span>
        <span>Visiting </span>${safeName ? `<span class="header-context-name">${safeName}'s </span>` : ""}<span>profile</span>
      </p>`;
  } else if (
    search === "off" &&
    (access === "private" || access === "privet")
  ) {
    center = `
      <p class="header-context-note" title="Welcome back${safeName ? `, ${safeName}` : ""}">
        <span class="header-context-dot" aria-hidden="true"></span>
        <span>Welcome back</span>${safeName ? `<span class="header-context-name">, ${safeName}</span>` : ""}
      </p>`;
  }

  let order = 0;
  const desktopLink = (link) => `
      <a href="${link.href}" class="nav-link" data-page="${link.page}" style="--i:${order++}">${link.label}</a>`;

  const desktopLinks = NAV.map((entry) => {
    if (!entry.items) return desktopLink(entry);
    return `
      <div class="nav-group">
        <button type="button" class="nav-link nav-group-toggle" id="nav-${entry.group}-toggle"
          aria-expanded="false" aria-controls="nav-${entry.group}-panel" style="--i:${order++}">
          ${entry.label}${svg(ICONS.down)}
        </button>
        <div class="nav-group-panel" id="nav-${entry.group}-panel" hidden>
          ${entry.items
            .map(
              (link) =>
                `<a href="${link.href}" data-page="${link.page}">${svg(link.icon)}<span>${link.label}</span></a>`,
            )
            .join("")}
        </div>
      </div>`;
  }).join("");

  /* phone menu: the plain links first, then each group under its own title */
  let tile = 0;
  const tiles = (links) =>
    links
      .map(
        (link) => `
      <a href="${link.href}" data-page="${link.page}" style="--i:${tile++}">${svg(link.icon)}<span>${link.label}</span></a>`,
      )
      .join("");

  const mobileLinks =
    `<nav aria-label="Mobile navigation">${tiles(NAV.filter((e) => !e.items))}</nav>` +
    NAV.filter((e) => e.items)
      .map(
        (e) =>
          `<p class="mobile-group-title">${e.label}</p><nav aria-label="${e.label}">${tiles(e.items)}</nav>`,
      )
      .join("");

  container.innerHTML = `
    <div class="site-header">
      <div class="header-container">

        <!-- Decorative night sky, ridge line and scroll trail -->
        <div class="hdr-scene" aria-hidden="true">
          <i class="hdr-star" style="--x:18%;--y:22%;--d:0s"></i>
          <i class="hdr-star" style="--x:37%;--y:64%;--d:1.1s"></i>
          <i class="hdr-star" style="--x:58%;--y:18%;--d:2.3s"></i>
          <i class="hdr-star" style="--x:76%;--y:52%;--d:.6s"></i>
          <i class="hdr-star" style="--x:91%;--y:26%;--d:1.7s"></i>
          <svg class="hdr-ridge hdr-ridge-back" viewBox="0 0 1200 60" preserveAspectRatio="none">
            <path d="M0 60V44L90 22l70 18 110-32 90 30 80-16 120 26 100-34 110 30 90-20 100 28 90-30 150 34V60Z"/>
          </svg>
          <svg class="hdr-ridge hdr-ridge-front" viewBox="0 0 1200 60" preserveAspectRatio="none">
            <path d="M0 60V50l120-16 90 18 130-22 100 20 140-26 110 28 130-18 100 16 120-24 160 28v6Z"/>
          </svg>
        </div>
        <div class="hdr-trail" aria-hidden="true"><span></span></div>

        <a href="${homeHref}" class="brand-logo" aria-label="DGPIRS home">
          <span class="brand-mark">
            <svg class="brand-ring" viewBox="0 0 48 48" aria-hidden="true">
              <circle class="brand-ring-dash" cx="24" cy="24" r="22"></circle>
              <circle class="brand-ring-fill" cx="24" cy="24" r="22" pathLength="100"></circle>
            </svg>
            <span class="brand-icon">D</span>
          </span>
          <span class="brand-text">
            <span class="brand-name">DGPIRS</span>
            <span class="brand-sub">Rover Scout Group</span>
          </span>
        </a>

        ${center}

        <nav class="main-navigation" id="main-navigation" aria-label="Main navigation">
          <span class="nav-lamp" aria-hidden="true"></span>
          ${desktopLinks}
        </nav>

        <div class="header-actions">
          <button class="theme-toggle" id="theme-toggle" type="button" title="Toggle light and dark mode"></button>

          ${
            session
              ? `
          <div class="account">
            <a href="${PROFILE_HREF}" class="profile-button" aria-label="My profile">${svg(ICONS.user)}</a>
            <button class="account-toggle" id="account-menu-toggle" type="button"
              aria-label="Account menu" aria-expanded="false" aria-controls="account-menu-panel">
              ${svg(ICONS.down)}
            </button>
            <nav class="account-menu" id="account-menu-panel" aria-label="Account" hidden>
              <p class="account-head">${safeName || "My account"}</p>
              ${links.map(accountItem).join("")}
            </nav>
          </div>`
              : `<a class="login-button" href="${AUTH_HREF}">${svg(ICONS.user)}<span>Log in</span></a>`
          }

          ${
            isSearchEnabled
              ? `
          <button class="mobile-search-toggle" id="mobile-search-toggle" type="button"
            aria-label="Search" aria-expanded="false" aria-controls="mobile-search-panel">
            ${svg(ICONS.search)}
          </button>`
              : ""
          }

          <button class="mobile-nav-toggle" id="mobile-nav-toggle" type="button"
            aria-label="Menu" aria-expanded="false" aria-controls="mobile-nav-panel">
            <span class="burger" aria-hidden="true"><i></i><i></i><i></i></span>
          </button>
        </div>
      </div>

      <div class="header-drop">
        <div class="header-backdrop" aria-hidden="true"></div>

        ${
          isSearchEnabled
            ? `
        <div class="mobile-search-panel" id="mobile-search-panel" hidden>
          <form id="mobile-search-form" role="search">
            <input type="search" id="mobile-search-input"
              placeholder="Search DGPIRS Hub..." aria-label="Search DGPIRS Hub" />
            <button type="submit">Search</button>
          </form>
        </div>`
            : ""
        }

        <div class="mobile-nav-panel" id="mobile-nav-panel" hidden>
          ${mobileLinks}
          <p class="mobile-group-title">My account</p>
          <nav class="mobile-account" aria-label="Account">
            ${
              session
                ? links.map((link, i) => accountItem(link, tile + i)).join("")
                : `<a class="account-item" href="${AUTH_HREF}#login" style="--i:${tile}">${svg(ICONS.user)}<span>Log in</span></a>
                 <a class="account-item" href="${AUTH_HREF}#register" style="--i:${tile + 1}">${svg(ICONS.trail)}<span>Sign up</span></a>`
            }
          </nav>
        </div>
      </div>
    </div>`;

  container.querySelectorAll("[data-logout]").forEach((link) =>
    link.addEventListener("click", () => {
      try {
        sessionStorage.removeItem("dgpirs-session");
      } catch {
        /* ignore */
      }
      // already on the log in page: reload so it shows the form again
      if (location.pathname.endsWith("auth.html"))
        setTimeout(() => location.reload());
    }),
  );

  setupTheme(container);
  setupPanels(container);
  highlightCurrentPage(container);
  setupNavLamp(container);
  setupScroll(container);
}

/* ---------- Theme ---------- */
function setupTheme(container) {
  const button = container.querySelector("#theme-toggle");

  function apply(theme) {
    document.documentElement.dataset.theme = theme;
    button.innerHTML = svg(theme === "dark" ? ICONS.sun : ICONS.moon);
    button.setAttribute(
      "aria-label",
      theme === "dark" ? "Switch to light mode" : "Switch to dark mode",
    );
  }

  apply(readTheme() || "light");

  button.addEventListener("click", () => {
    const next =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    apply(next);
    saveTheme(next);
  });
}

/* ---------- Mobile panels + search event ---------- */
function setupPanels(container) {
  const groups = NAV.filter((e) => e.items).map((e) => `nav-${e.group}`);
  const pairs = ["mobile-search", "mobile-nav", "account-menu", ...groups]
    .map((id) => ({
      toggle: container.querySelector(`#${id}-toggle`),
      panel: container.querySelector(`#${id}-panel`),
    }))
    .filter(({ toggle, panel }) => toggle && panel);

  const backdrop = container.querySelector(".header-backdrop");

  function sync() {
    const open = pairs.some(({ panel }) => !panel.hidden);
    container.classList.toggle("is-open", open);
  }

  function closePanels() {
    pairs.forEach(({ toggle, panel }) => {
      panel.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
    });
  }

  pairs.forEach(({ toggle, panel }) => {
    toggle.addEventListener("click", () => {
      const shouldOpen = panel.hidden;
      closePanels();
      panel.hidden = !shouldOpen;
      toggle.setAttribute("aria-expanded", String(shouldOpen));
      if (shouldOpen) panel.querySelector("input")?.focus();
    });

    // other scripts may close a panel themselves, so watch the attribute
    new MutationObserver(sync).observe(panel, {
      attributes: true,
      attributeFilter: ["hidden"],
    });
  });

  // Pages can listen for this event
  function handleSearch(event) {
    event.preventDefault();
    const input = event.currentTarget.querySelector('input[type="search"]');
    const query = input?.value.trim();
    if (!query) return;

    container.dispatchEvent(
      new CustomEvent("dgpirs:search", { bubbles: true, detail: { query } }),
    );
    input.blur();
    closePanels();
  }

  container
    .querySelectorAll("#header-search-form, #mobile-search-form")
    .forEach((form) => form.addEventListener("submit", handleSearch));

  container
    .querySelectorAll(
      ".mobile-nav-panel a, .account-menu a, .nav-group-panel a",
    )
    .forEach((link) => link.addEventListener("click", closePanels));

  backdrop?.addEventListener("click", closePanels);

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const open = pairs.find(({ panel }) => !panel.hidden);
    closePanels();
    open?.toggle.focus();
  });

  document.addEventListener("click", (event) => {
    // a dropdown closes on any click outside itself, including elsewhere in the header
    const open = pairs.find(({ panel }) => !panel.hidden);
    const wrap = open?.toggle.closest(".account, .nav-group");
    if (
      !container.contains(event.target) ||
      (wrap && !wrap.contains(event.target))
    ) {
      closePanels();
    }
  });

  // tabbing out of a dropdown closes it
  container.querySelectorAll(".account, .nav-group").forEach((wrap) => {
    wrap.addEventListener("focusout", (event) => {
      if (event.relatedTarget && !wrap.contains(event.relatedTarget))
        closePanels();
    });
  });

  // Rotating a tablet to desktop width must not leave a menu "open"
  matchMedia("(max-width: 960px)").addEventListener("change", closePanels);
}

/* ---------- Current page ---------- */
function highlightCurrentPage(container) {
  const current = document.body.dataset.page;
  if (!current) return;

  container.querySelectorAll("[data-page]").forEach((link) => {
    if (link.dataset.page === current) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
      // light up the group that holds the current page
      link
        .closest(".nav-group")
        ?.querySelector(".nav-group-toggle")
        .classList.add("active");
    }
  });
}

/* ---------- Gold highlight that slides between desktop links ---------- */
function setupNavLamp(container) {
  const nav = container.querySelector(".main-navigation");
  const lamp = nav.querySelector(".nav-lamp");

  function move(link) {
    if (!link || !link.offsetWidth) {
      lamp.style.opacity = "0";
      return;
    }
    // group buttons sit inside a wrapper, so measure against the whole nav
    const left =
      link.getBoundingClientRect().left - nav.getBoundingClientRect().left;
    lamp.style.width = `${link.offsetWidth}px`;
    lamp.style.transform = `translateX(${left}px)`;
    lamp.style.opacity = "1";
  }

  const rest = () => move(nav.querySelector(".nav-link.active"));

  nav.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("pointerenter", () => move(link));
    link.addEventListener("focus", () => move(link));
  });
  nav.addEventListener("pointerleave", rest);
  nav.addEventListener("focusout", rest);

  if ("ResizeObserver" in window) new ResizeObserver(rest).observe(nav);
  document.fonts?.ready.then(rest);
  rest();
}

/* ---------- Scroll animation ---------- */
function setupScroll(container) {
  const bar = container.querySelector(".header-container");
  let queued = false;

  function update() {
    queued = false;
    const y = Math.max(window.scrollY, 0);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? Math.min(y / max, 1) : 0;

    // two different thresholds stop it flickering at the boundary
    if (y > 48) container.classList.add("is-condensed");
    else if (y < 8) container.classList.remove("is-condensed");

    container.style.setProperty("--progress", progress.toFixed(4));
    container.style.setProperty("--drift", `${-(y * 0.08) % 120}px`);
  }

  function queue() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  }

  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue, { passive: true });
  window.addEventListener("load", queue);

  // Pages with their own sticky bar re-measure the header on "resize"
  bar.addEventListener("transitionend", (event) => {
    if (event.target === bar && event.propertyName === "min-height") {
      window.dispatchEvent(new Event("resize"));
    }
  });

  update();
}

/* ==========================================================================
   Page tint
   Any page can recolour the header (light AND dark mode) by calling
   setHeaderTint() and put it back with clearHeaderTint().

     setHeaderTint({ h: 232, s: 55, h2: 250, hiL: "#a85523", hiD: "#eb9a62" })

   h / h2 : main hue and second hue (0-360)      s : saturation in percent
   hiL    : highlight colour for light mode      hiD : highlight colour for dark mode
   ========================================================================== */
const TINT_VARS = [
  "--hdr-h",
  "--hdr-s",
  "--hdr-h2",
  "--hdr-hi-l",
  "--hdr-hi-d",
  "--hdr-hi-d2",
  "--hdr-on-hi-d",
];

function hexToRgb(hex) {
  const n = parseInt(hex.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function luminance([r, g, b]) {
  const f = (v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

/* white or dark text, whichever reads better on this colour */
function readableOn(hex) {
  const L = luminance(hexToRgb(hex));
  const white = 1.05 / (L + 0.05);
  const dark = (L + 0.05) / (luminance([23, 40, 29]) + 0.05);
  return white >= dark ? "#ffffff" : "#17281d";
}

function lighten(hex, amount) {
  const out = hexToRgb(hex).map((v) => Math.round(v + (255 - v) * amount));
  return `#${out.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

export function setHeaderTint({ h, s = 58, h2 = h, hiL, hiD }) {
  const root = document.documentElement.style;
  root.setProperty("--hdr-h", h);
  root.setProperty("--hdr-s", `${s}%`);
  root.setProperty("--hdr-h2", h2);
  if (hiL) root.setProperty("--hdr-hi-l", hiL);
  if (hiD) {
    root.setProperty("--hdr-hi-d", hiD);
    root.setProperty("--hdr-hi-d2", lighten(hiD, 0.35));
    root.setProperty("--hdr-on-hi-d", readableOn(hiD));
  }
}

export function clearHeaderTint() {
  TINT_VARS.forEach((name) =>
    document.documentElement.style.removeProperty(name),
  );
}
