// ==========================================
// DGPIRS Hub — Private Profile Effects
// Visual layer only: reveal, count-up, section nav, pointer 3D (tilt, glow,
// parallax, compass), scroll effects, ripple, magnetic buttons.
// Load AFTER privetPage.js. Pairs with style/privateProfileFX.css.
// Removing this file leaves a fully working, fully visible page.
// ==========================================

const page = document.querySelector(".privateProfilePage");

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

const hasFinePointer = window.matchMedia(
  "(hover: hover) and (pointer: fine)",
).matches;

const $ = (selector, root = document) => root.querySelector(selector);

if (page) {
  page.classList.add("fx-ready");

  placeNav();
  splitName();
  setupReveal();
  setupCountUp();
  setupProfileNavigation();
  setupScrollEffects();

  if (!prefersReducedMotion) {
    setupRipple();
  }

  if (!prefersReducedMotion && hasFinePointer) {
    setupPointer();
    setupCompass();
  }
}

// ==========================================
// 0. STICKY NAV FOLLOWS THE (shrinking) HEADER
// ==========================================

function placeNav() {
  const header = $("#mainHeader");

  const update = () => {
    const bottom = header ? header.getBoundingClientRect().bottom : 0;
    const gap = window.innerWidth < 768 ? 0 : 8;

    page.style.setProperty(
      "--pp-nav-top",
      `${Math.max(Math.round(bottom), 0) + gap}px`,
    );
  };

  update();
  window.addEventListener("resize", update, { passive: true });
  window.addEventListener("load", update);

  if (header && "ResizeObserver" in window) {
    new ResizeObserver(update).observe(header);
  }

  header?.addEventListener("transitionend", update);
}

// ==========================================
// 1. NAME: LETTERS RISE IN
// ==========================================

function splitName() {
  const heading = $("#profileName");
  if (!heading || prefersReducedMotion) return;

  const text = heading.textContent.trim();
  if (!text) return;

  heading.setAttribute("aria-label", text);
  heading.textContent = "";

  let n = 0;

  text.split(/(\s+)/).forEach((part) => {
    if (/^\s+$/.test(part)) {
      heading.append(" ");
      return;
    }

    const word = document.createElement("span");
    word.className = "nameWord";
    word.setAttribute("aria-hidden", "true");

    [...part].forEach((char) => {
      const span = document.createElement("span");
      span.className = "nameChar";
      span.style.setProperty("--n", n++);
      span.textContent = char;
      word.append(span);
    });

    heading.append(word);
  });
}

// ==========================================
// 2. SECTION REVEAL + STAGGERED CARDS
// ==========================================

function setupReveal() {
  const blocks = page.querySelectorAll(".profileSection, .sidebarCard");

  // Notice rows animate themselves (they are rendered later by profileNotices.js)
  const itemSelector = [
    ".overviewCard",
    ".chartCard",
    ".createPostCard",
    ".postCard",
    ".informationItem",
    ".roverInfoItem",
    ".achievementCard",
    ".activityItem",
    ".mediaItem",
  ].join(",");

  blocks.forEach((block) => {
    block.setAttribute("data-reveal", "");

    block.querySelectorAll(itemSelector).forEach((item, index) => {
      item.setAttribute("data-reveal-item", "");
      item.style.setProperty("--i", Math.min(index, 8));
    });
  });

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    blocks.forEach((block) => block.classList.add("is-revealed"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0, rootMargin: "0px 0px -10% 0px" },
  );

  blocks.forEach((block) => observer.observe(block));
}

// ==========================================
// 3. NUMBER COUNT-UP (hero facts, stat cards, ring centres)
// ==========================================

function setupCountUp() {
  if (prefersReducedMotion || !("IntersectionObserver" in window)) return;

  const elements = page.querySelectorAll(
    "[data-countup], .progressChartInner strong, .attendanceChartInner strong",
  );

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        observer.unobserve(entry.target);
        setTimeout(() => countUp(entry.target), 200);
      });
    },
    { threshold: 0.5 },
  );

  elements.forEach((element) => {
    const finalText = element.textContent.trim();
    const match = finalText.match(/^(\d+(?:\.\d+)?)(.*)$/);

    if (!match) return;

    const decimals = (match[1].split(".")[1] || "").length;

    element.dataset.final = finalText;
    element.dataset.value = match[1];
    element.dataset.suffix = match[2];
    element.dataset.decimals = decimals;
    element.textContent = `${(0).toFixed(decimals)}${match[2]}`;

    observer.observe(element);
  });
}

function countUp(element) {
  const value = parseFloat(element.dataset.value);
  const suffix = element.dataset.suffix || "";
  const decimals = Number(element.dataset.decimals || 0);
  const finalText = element.dataset.final;
  const duration = 1400;
  const start = performance.now();

  element.dataset.counting = "";

  const tick = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 4);

    if (progress === 1) {
      element.textContent = finalText;
      delete element.dataset.counting;
      return;
    }

    element.textContent = `${(value * eased).toFixed(decimals)}${suffix}`;
    requestAnimationFrame(tick);
  };

  requestAnimationFrame(tick);
}

// ==========================================
// 4. PROFILE NAVIGATION (sliding pill + scroll spy)
// ==========================================

function setupProfileNavigation() {
  const nav = $("#profileNavigation");
  if (!nav) return;

  const links = [...nav.querySelectorAll('a[href^="#"]')];

  const pairs = links
    .map((link) => ({
      link,
      section: document.querySelector(link.getAttribute("href")),
    }))
    .filter((pair) => pair.section);

  if (!pairs.length) return;

  const indicator = document.createElement("span");
  indicator.className = "profileNavIndicator";
  indicator.setAttribute("aria-hidden", "true");
  nav.prepend(indicator);
  nav.classList.add("has-indicator");

  let current = null;

  const moveIndicator = (link) => {
    indicator.style.width = `${link.offsetWidth}px`;
    indicator.style.transform = `translateX(${link.offsetLeft}px)`;
  };

  const setActive = (link) => {
    if (link === current) return;
    current = link;

    links.forEach((item) => {
      const isActive = item === link;
      item.classList.toggle("active", isActive);

      if (isActive) item.setAttribute("aria-current", "location");
      else item.removeAttribute("aria-current");
    });

    moveIndicator(link);

    // Keep the active tab visible inside a horizontally scrolling bar
    if (nav.scrollWidth > nav.clientWidth) {
      nav.scrollTo({
        left: link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    }
  };

  const spy = () => {
    const line = nav.getBoundingClientRect().bottom + 32;
    let active = pairs[0];

    pairs.forEach((pair) => {
      if (pair.section.getBoundingClientRect().top <= line) active = pair;
    });

    const atBottom =
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 4;

    if (atBottom) active = pairs[pairs.length - 1];

    setActive(active.link);

    // Stronger shadow once the bar is pinned under the header
    const top = parseFloat(getComputedStyle(nav).top) || 0;
    nav.classList.toggle("isStuck", nav.getBoundingClientRect().top <= top + 1);
  };

  let ticking = false;

  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;

      requestAnimationFrame(() => {
        spy();
        ticking = false;
      });
    },
    { passive: true },
  );

  window.addEventListener("resize", () => current && moveIndicator(current));

  links.forEach((link) => {
    link.addEventListener("click", () => setActive(link));
  });

  spy();

  // Re-measure once web fonts settle (tab widths can change)
  document.fonts?.ready.then(() => current && moveIndicator(current));
}

// ==========================================
// 5. SCROLL EFFECTS (cover parallax, back-to-top)
// ==========================================

function setupScrollEffects() {
  const hero = $(".profileHero");
  const toTop = $("#toTop");
  let ticking = false;

  const update = () => {
    ticking = false;
    const y = window.scrollY;

    if (hero && !prefersReducedMotion && y < 900) {
      hero.style.setProperty("--scroll", Math.min(y, 700));
    }

    toTop?.classList.toggle("isShown", y > 700);
  };

  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    },
    { passive: true },
  );

  update();

  toTop?.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  });
}

// ==========================================
// 6. POINTER 3D: tilt, glow, parallax, magnetic buttons
//    One delegated listener, so cards added later (notices, posts, media)
//    get the same behaviour automatically.
// ==========================================

// [selector, max tilt in degrees]
const TILT = [
  [".overviewCard", 8],
  [".achievementCard", 7],
  [".chartCard", 3],
  [".roverInformationCard", 2.5],
  [".noticeItem", 3],
  [".mediaItem", 5],
  [".passCard", 11],
  [".profileAvatarWrapper", 16],
];

const TILT_SELECTOR = TILT.map(([selector]) => selector).join(",");

const GLOW_SELECTOR = [
  ".informationItem",
  ".heroFact",
  ".chartCard",
  ".noticeItem",
  ".roverInformationCard",
  ".passCard",
  ".overviewCard",
  ".achievementCard",
].join(",");

const MAGNETIC_SELECTOR = ".profileActions .btn, .editCoverBtn";

function setupPointer() {
  const hero = $(".profileHero");
  const cover = $(".profileCover");

  let touched = new Set();
  let frame = null;
  let last = null;

  const maxTiltFor = (element) => {
    const found = TILT.find(([selector]) => element.matches(selector));
    // "looks" can make cards tilt more or less (--lk-tilt-k, set on <html>)
    const k = parseFloat(getComputedStyle(page).getPropertyValue("--lk-tilt-k"));
    return found ? found[1] * (k || 1) : 0;
  };

  const reset = (element) => {
    ["--rx", "--ry", "--px", "--py", "--tx", "--ty"].forEach((name) =>
      element.style.removeProperty(name),
    );
    element.classList.remove("isTilting");
  };

  const apply = () => {
    frame = null;
    if (!last) return;

    const event = last;
    const target = event.target instanceof Element ? event.target : null;
    const next = new Set();

    if (target && page.contains(target)) {
      const section = target.closest(".profileSection");
      const glow = target.closest(GLOW_SELECTOR);
      const tilt = target.closest(TILT_SELECTOR);
      const magnet = target.closest(MAGNETIC_SELECTOR);

      [section, glow, tilt].forEach((element) => {
        if (!element) return;
        next.add(element);

        const rect = element.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;

        element.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
        element.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
        element.style.setProperty("--px", ((x - 0.5) * 2).toFixed(3));
        element.style.setProperty("--py", ((y - 0.5) * 2).toFixed(3));
      });

      if (tilt) {
        const rect = tilt.getBoundingClientRect();
        const max = maxTiltFor(tilt);
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;

        tilt.style.setProperty("--ry", `${((x - 0.5) * max * 2).toFixed(2)}deg`);
        tilt.style.setProperty("--rx", `${((0.5 - y) * max * 2).toFixed(2)}deg`);
        tilt.classList.add("isTilting");
      }

      if (magnet) {
        const rect = magnet.getBoundingClientRect();
        const dx = event.clientX - (rect.left + rect.width / 2);
        const dy = event.clientY - (rect.top + rect.height / 2);

        magnet.style.setProperty("--tx", `${(dx * 0.18).toFixed(1)}px`);
        magnet.style.setProperty("--ty", `${(dy * 0.28).toFixed(1)}px`);
        next.add(magnet);
      }
    }

    touched.forEach((element) => {
      if (!next.has(element)) reset(element);
    });

    touched = next;
  };

  page.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType === "touch") return;

      last = event;
      if (!frame) frame = requestAnimationFrame(apply);
    },
    { passive: true },
  );

  page.addEventListener("pointerleave", () => {
    touched.forEach(reset);
    touched = new Set();
  });

  // Hero scenery parallax + spotlight
  if (hero && cover) {
    hero.addEventListener(
      "pointermove",
      (event) => {
        const rect = hero.getBoundingClientRect();
        const coverRect = cover.getBoundingClientRect();

        hero.style.setProperty(
          "--cx",
          (((event.clientX - rect.left) / rect.width - 0.5) * 2).toFixed(3),
        );
        hero.style.setProperty(
          "--cy",
          (((event.clientY - coverRect.top) / coverRect.height - 0.5) * 2)
            .toFixed(3),
        );
        hero.style.setProperty("--hx", `${event.clientX - coverRect.left}px`);
        hero.style.setProperty("--hy", `${event.clientY - coverRect.top}px`);
      },
      { passive: true },
    );

    hero.addEventListener("pointerleave", () => {
      hero.style.setProperty("--cx", "0");
      hero.style.setProperty("--cy", "0");
    });
  }
}

// ==========================================
// 7. COMPASS NEEDLE POINTS AT THE CURSOR
// ==========================================

function setupCompass() {
  const compass = $(".coverCompass");
  if (!compass) return;

  let frame = null;
  let point = null;

  const update = () => {
    frame = null;
    const rect = compass.getBoundingClientRect();
    if (!rect.width) return;

    const dx = point.x - (rect.left + rect.width / 2);
    const dy = point.y - (rect.top + rect.height / 2);
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;

    compass.style.setProperty("--needle", `${angle.toFixed(1)}deg`);
  };

  window.addEventListener(
    "pointermove",
    (event) => {
      point = { x: event.clientX, y: event.clientY };
      if (!frame) frame = requestAnimationFrame(update);
    },
    { passive: true },
  );
}

// ==========================================
// 8. CLICK RIPPLE (works for touch too)
// ==========================================

function setupRipple() {
  const selector = [
    ".privateProfilePage .btn",
    ".sectionEditBtn",
    ".createPostActions button",
    ".noticeTabs button",
    ".filterChip",
    ".cpPost",
  ].join(",");

  document.addEventListener("pointerdown", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const button = target?.closest(selector);

    if (!button || button.disabled) return;

    const rect = button.getBoundingClientRect();
    const ripple = document.createElement("span");

    ripple.className = "fxRipple";
    ripple.setAttribute("aria-hidden", "true");
    ripple.style.left = `${event.clientX - rect.left}px`;
    ripple.style.top = `${event.clientY - rect.top}px`;

    button.append(ripple);
    ripple.addEventListener("animationend", () => ripple.remove());
  });
}
