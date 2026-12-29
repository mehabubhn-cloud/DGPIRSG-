/* ==========================================================================
   scripts/activityPage/activityFX.js
   Motion layer for the Activity & Gallery pages. Pure enhancement: the page
   works without it. It never reads data; it only decorates what the renderer
   puts in the DOM (and what gets added later by filters / "load more").

   - Scroll reveals with stagger (IntersectionObserver + MutationObserver)
   - 3D pointer tilt with glare on cards, tiles, polaroids
   - Hero: pointer + scroll parallax for the photo fan and the floating icons
   - Count-up numbers
   - Year sections: giant year numeral drifts as you scroll
   - Magnetic buttons
   - Calendar spotlight that follows the pointer
   ========================================================================== */

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = window.matchMedia("(pointer: fine)").matches;

const REVEAL = [
  ".secHead",
  ".actStats",
  ".calCard",
  ".dayPanel",
  ".heatCard",
  ".bentoCell",
  ".otd",
  ".otdCard",
  ".evCard",
  ".yearHead",
  ".seasonStrip",
  ".tile",
  ".privacy",
  ".reelTabs",
  ".reel",
  ".reelInfo",
  ".deckWrap",
  ".seasonsWrap",
  ".filters",
  ".yearMoreWrap",
].join(",");

const TILT = [
  ".bentoCell",
  ".otdCard",
  ".evCard",
  ".tile",
  ".twig2",
  ".twAll",
  ".reelCard.is-center",
  ".sCard",
  ".selTile",
  ".fan",
  ".tNode",
  ".calCard",
].join(",");

function setupReveal(page) {
  if (reduce || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("fx-in");
        io.unobserve(e.target);
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.04 },
  );

  const seen = new WeakSet();
  function scan(root) {
    const list = [];
    if (root.matches?.(REVEAL)) list.push(root);
    root.querySelectorAll?.(REVEAL).forEach((n) => list.push(n));
    let i = 0;
    list.forEach((el) => {
      if (seen.has(el)) return;
      seen.add(el);
      el.style.setProperty("--fi", String(i++ % 10));
      el.classList.add("fx-pre");
      io.observe(el);
    });
  }
  scan(page);

  let pending = false;
  const mo = new MutationObserver((muts) => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      muts.forEach((m) =>
        m.addedNodes.forEach((n) => n.nodeType === 1 && scan(n)),
      );
    });
  });
  mo.observe(page, { childList: true, subtree: true });

  // safety net: never leave anything invisible
  setTimeout(() => {
    page.querySelectorAll(".fx-pre:not(.fx-in)").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) el.classList.add("fx-in");
    });
  }, 2500);
}

function setupTilt(page) {
  if (reduce || !fine) return;
  let cur = null;
  let raf = 0;
  let lx = 0;
  let ly = 0;

  function apply() {
    raf = 0;
    if (!cur) return;
    const r = cur.getBoundingClientRect();
    const x = (lx - r.left) / r.width;
    const y = (ly - r.top) / r.height;
    const max = cur.classList.contains("calCard")
      ? 2.5
      : cur.classList.contains("tile")
        ? 7
        : 10;
    const rx = (0.5 - y) * max;
    const ry = (x - 0.5) * max;
    cur.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateZ(6px)`;
    cur.style.setProperty("--gx", `${(x * 100).toFixed(1)}%`);
    cur.style.setProperty("--gy", `${(y * 100).toFixed(1)}%`);
  }
  function release(el) {
    if (!el) return;
    el.style.transform = "";
    el.classList.remove("fx-tilting");
  }

  page.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const t = e.target.closest?.(TILT);
    if (t !== cur) {
      release(cur);
      cur = t;
      if (cur) {
        cur.classList.add("fx-tilting");
        if (!cur.querySelector(":scope > .fxGlare")) {
          const g = document.createElement("span");
          g.className = "fxGlare";
          g.setAttribute("aria-hidden", "true");
          cur.appendChild(g);
        }
      }
    }
    if (!cur) return;
    lx = e.clientX;
    ly = e.clientY;
    if (!raf) raf = requestAnimationFrame(apply);
  });
  page.addEventListener("pointerleave", () => {
    release(cur);
    cur = null;
  });
  window.addEventListener(
    "scroll",
    () => {
      if (cur && !cur.matches(":hover")) {
        release(cur);
        cur = null;
      }
    },
    { passive: true },
  );
}

function setupHero(page) {
  const art = page.querySelector(".actHeroArt");
  const hero = page.querySelector(".actHero");
  if (!hero) return;
  if (!reduce && fine) {
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty(
        "--px",
        (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3),
      );
      hero.style.setProperty(
        "--py",
        (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3),
      );
    });
    hero.addEventListener("pointerleave", () => {
      hero.style.setProperty("--px", "0");
      hero.style.setProperty("--py", "0");
    });
  }
  if (!reduce) {
    let t = false;
    const onScroll = () => {
      if (t) return;
      t = true;
      requestAnimationFrame(() => {
        t = false;
        const y = Math.min(window.scrollY, 900);
        hero.style.setProperty("--sy", String(y));
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
  }
  if (art) art.classList.add("fx-fan");
}

function countUp(el) {
  const raw = el.textContent.replace(/,/g, "");
  const target = Number(raw);
  if (!Number.isFinite(target) || target <= 0) return;
  if (reduce) return;
  const dur = 1100;
  const t0 = performance.now();
  const step = (t) => {
    const p = Math.min(1, (t - t0) / dur);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(target * eased).toLocaleString("en-US");
    if (p < 1) requestAnimationFrame(step);
  };
  el.textContent = "0";
  requestAnimationFrame(step);
}

function setupCounters(page) {
  const stats = page.querySelector(".actStats");
  if (!stats || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(
    (es) => {
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        stats.querySelectorAll("b").forEach(countUp);
        io.disconnect();
      });
    },
    { threshold: 0.4 },
  );
  io.observe(stats);
}

function setupYearDrift(page) {
  if (reduce) return;
  let t = false;
  const secs = () => page.querySelectorAll(".yearSec");
  function update() {
    t = false;
    const vh = window.innerHeight;
    secs().forEach((s) => {
      const r = s.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const p = (vh - r.top) / (vh + r.height); // 0..1 as it crosses the screen
      s.style.setProperty("--yp", p.toFixed(3));
    });
  }
  window.addEventListener(
    "scroll",
    () => {
      if (!t) {
        t = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  update();
}

function setupMagnetic(page) {
  if (reduce || !fine) return;
  page.addEventListener("pointermove", (e) => {
    const b = e.target.closest?.(
      ".heroBtns .btn, .yearHead .btn, .reelInfo .btn",
    );
    if (!b) return;
    const r = b.getBoundingClientRect();
    const x = e.clientX - (r.left + r.width / 2);
    const y = e.clientY - (r.top + r.height / 2);
    b.style.translate = `${(x * 0.18).toFixed(1)}px ${(y * 0.28).toFixed(1)}px`;
  });
  page.addEventListener("pointerout", (e) => {
    const b = e.target.closest?.(
      ".heroBtns .btn, .yearHead .btn, .reelInfo .btn",
    );
    if (b) b.style.translate = "";
  });
}

function setupCalendarSpotlight(page) {
  if (reduce || !fine) return;
  const card = page.querySelector(".calCard");
  if (!card) return;
  card.addEventListener("pointermove", (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - r.left}px`);
    card.style.setProperty("--my", `${e.clientY - r.top}px`);
  });
}

export function initActivityFX() {
  const page =
    document.getElementById("activityPage") ||
    document.getElementById("yearPage");
  if (!page) return;
  page.classList.add("fx-on");
  setupReveal(page);
  setupTilt(page);
  setupHero(page);
  setupCounters(page);
  setupYearDrift(page);
  setupMagnetic(page);
  setupCalendarSpotlight(page);
}
