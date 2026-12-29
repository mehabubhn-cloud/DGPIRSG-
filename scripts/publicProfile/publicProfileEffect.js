/* ==========================================================================
   DGPIRS Hub — public profile effects
   Runs after the page has been filled from the member's data. Everything here
   only decorates what already exists; no content is invented.
   ========================================================================== */

import { initLooks } from "./profileLooks.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

export function initProfileEffects(member) {
  const page = $("#publicProfilePage");
  if (!page) return;

  document.documentElement.classList.add("pp-js");

  placeNav();
  setupNavSpy();
  setupScrollFX(page);
  setupPointer(page);
  setupTilt();
  buildHonourMap(member);
  setupReveal();
  setupCounters();
  setupGallery();
  setupContact();
  setupShare();
  addEventListener("pp:toast", (e) => toast(e.detail));
  initLooks();
}

/* ---------- Page nav sits right under the shared header ---------- */
function placeNav() {
  const host = $("#mainHeader");
  const root = document.documentElement;

  const update = () => {
    const h = host ? host.getBoundingClientRect().bottom : 0;
    root.style.setProperty("--pp-top", `${Math.max(Math.round(h), 0)}px`);
  };

  update();
  addEventListener("resize", update, { passive: true });
  addEventListener("load", update);
  // the header shrinks while scrolling, so keep following it
  if (host && "ResizeObserver" in window)
    new ResizeObserver(update).observe(host);
  if (host) host.addEventListener("transitionend", update);
}

/* ---------- Scroll spy with a sliding pill ---------- */
function setupNavSpy() {
  const wrap = $("#profileNavLinks");
  const pill = $(".nav-pill", wrap);
  const links = $$("a", wrap);
  const targets = links.map((a) => $(a.getAttribute("href")));

  function show(link) {
    if (!link) {
      pill.style.opacity = "0";
      return;
    }
    pill.style.width = `${link.offsetWidth}px`;
    pill.style.transform = `translate(${link.offsetLeft}px, -50%)`;
    pill.style.opacity = "1";
    // keep the current link visible on narrow screens
    const left = link.offsetLeft - wrap.clientWidth / 2 + link.offsetWidth / 2;
    if (wrap.scrollWidth > wrap.clientWidth)
      wrap.scrollTo({ left, behavior: calm ? "auto" : "smooth" });
  }

  let current = null;
  function pick() {
    const line = innerHeight * 0.38;
    let found = null;
    targets.forEach((t, i) => {
      if (t && t.getBoundingClientRect().top <= line) found = links[i];
    });
    if (found === current) return;
    current?.classList.remove("is-current");
    current = found;
    current?.classList.add("is-current");
    if (current) current.setAttribute("aria-current", "true");
    links.forEach((l) => l !== current && l.removeAttribute("aria-current"));
    show(current);
  }

  let queued = false;
  addEventListener(
    "scroll",
    () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(() => {
          queued = false;
          pick();
        });
      }
    },
    { passive: true },
  );
  addEventListener("resize", () => show(current), { passive: true });
  document.fonts?.ready.then(() => show(current));
  pick();
}

/* ---------- Scroll: parallax banner, progress, journey trail ---------- */
function setupScrollFX(page) {
  const banner = $(".member-identity-banner");
  const timeline = $("#journeyTimeline");
  const root = document.documentElement;
  let queued = false;

  function update() {
    queued = false;

    if (banner && !calm) {
      const r = banner.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight)
        banner.style.setProperty("--par", `${(-r.top * 0.25).toFixed(1)}px`);
    }

    if (timeline) {
      const r = timeline.getBoundingClientRect();
      const line = innerHeight * 0.6;
      const t = clamp((line - r.top) / Math.max(r.height, 1), 0, 1);
      timeline.style.setProperty("--trail", t.toFixed(4));
      [...timeline.children].forEach((c) =>
        c.classList.toggle("lit", c.getBoundingClientRect().top < line),
      );
    }
  }

  const queue = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue, { passive: true });
  update();
}

/* ---------- Pointer: spotlight, banner depth ---------- */
function setupPointer(page) {
  if (calm || !finePointer) return;
  const banner = $(".member-identity-banner");

  page.addEventListener("pointermove", (e) => {
    page.classList.add("has-pointer");
    page.style.setProperty("--mx", `${e.clientX}px`);
    page.style.setProperty("--my", `${e.clientY}px`);

    if (banner) {
      const r = banner.getBoundingClientRect();
      if (e.clientY > r.top && e.clientY < r.bottom) {
        banner.style.setProperty(
          "--sx",
          ((e.clientX - r.left) / r.width - 0.5).toFixed(3),
        );
        banner.style.setProperty(
          "--sy",
          ((e.clientY - r.top) / r.height - 0.5).toFixed(3),
        );
      }
    }
  });
  page.addEventListener("pointerleave", () =>
    page.classList.remove("has-pointer"),
  );
}

/* ---------- 3D tilt (profile card + every card on the page) ---------- */
const TILT =
  ".information-panel, .achievement-grid > *, .member-program-grid > *, .member-gallery-grid > *, .member-contact-panel, .journey-timeline > *";

function tilt(el, target, max, glareHost) {
  let raf = 0;
  const move = (e) => {
    const r = el.getBoundingClientRect();
    const px = clamp((e.clientX - r.left) / r.width, 0, 1);
    const py = clamp((e.clientY - r.top) / r.height, 0, 1);
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      target.style.setProperty(
        "--ry",
        `${((px - 0.5) * 2 * max * k).toFixed(2)}deg`,
      );
      target.style.setProperty(
        "--rx",
        `${((0.5 - py) * 2 * max * k).toFixed(2)}deg`,
      );
      glareHost.style.setProperty("--gx", `${(px * 100).toFixed(0)}%`);
      glareHost.style.setProperty("--gy", `${(py * 100).toFixed(0)}%`);
    });
  };
  let k = 1;
  el.addEventListener("pointerenter", () => {
    glareHost.classList.add("is-tilting");
    k =
      parseFloat(
        getComputedStyle(
          document.getElementById("publicProfilePage"),
        ).getPropertyValue("--lk-tilt-k"),
      ) || 1;
  });
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerleave", () => {
    cancelAnimationFrame(raf);
    glareHost.classList.remove("is-tilting");
    target.style.setProperty("--rx", "0deg");
    target.style.setProperty("--ry", "0deg");
  });
}

function setupTilt() {
  if (calm || !finePointer) return;

  const card = $("#profileCard");
  const wrap = $(".member-profile-image-wrap", card || document);
  if (card && wrap) tilt(card, wrap, 16, card);

  $$(TILT).forEach((el) => {
    if (el.dataset.tilt) return;
    el.dataset.tilt = "1";
    const glare = document.createElement("span");
    glare.className = "tilt-glare";
    glare.setAttribute("aria-hidden", "true");
    el.append(glare);
    tilt(el, el, el.matches(".journey-timeline > *") ? 3 : 6, el);
  });
}

/* ---------- Reveal on scroll (staggered) ---------- */
function setupReveal() {
  const groups = [
    [".profile-section-heading", 0],
    [".member-quick-stats .quick-stat", 90],
    [".information-panel", 120],
    [".achievement-category-heading, .program-category-heading", 0],
    [".achievement-grid > *", 70],
    [".member-program-grid > *", 90],
    [".member-gallery-grid > *", 60],
    [".journey-timeline > *", 0],
    [".member-contact-panel", 120],
    [".honour-map", 0],
    [".profile-ending-content", 0],
  ];

  const items = [];
  groups.forEach(([sel, step]) => {
    $$(sel)
      .filter((el) => !el.hidden)
      .forEach((el, i) => {
        el.classList.add("pp-reveal");
        if (el.matches(".journey-timeline > *")) el.classList.add("from-left");
        el.style.setProperty("--stagger", `${Math.min(i, 8) * step}ms`);
        items.push(el);
      });
  });

  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("in"));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add("in");
        // clear the delay afterwards so hover transitions stay snappy
        setTimeout(() => en.target.style.removeProperty("--stagger"), 1600);
        io.unobserve(en.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
  );

  items.forEach((el) => io.observe(el));
}

/* ---------- Count-up for the quick stats ---------- */
function setupCounters() {
  $$(".quick-stat-value").forEach((el) => {
    const end = parseInt(el.textContent, 10);
    if (!Number.isFinite(end) || end <= 0 || calm) return;
    el.textContent = "0";

    const io = new IntersectionObserver(
      ([en]) => {
        if (!en.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const dur = 1100;
        const tick = (now) => {
          const t = clamp((now - start) / dur, 0, 1);
          el.textContent = Math.round(end * (1 - Math.pow(1 - t, 3)));
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
  });
}

/* ---------- Honour map: every real award / certificate / badge as a star ---------- */
function buildHonourMap(member) {
  const a = member.achievements || {};
  const items = [
    ...(a.awards || []).map((x) => ({
      kind: "award",
      label: "Award",
      title: x.title,
      sub: [x.organization, x.year].filter(Boolean).join(" · "),
      target: "#awardCards",
    })),
    ...(a.certificates || []).map((x) => ({
      kind: "cert",
      label: "Certificate",
      title: x.title,
      sub: x.issuingOrganization || "",
      target: "#certificateCards",
    })),
    ...(a.badges || []).map((x) => ({
      kind: "badge",
      label: "Badge",
      title: x.title,
      sub: x.category || "",
      target: "#badgeCards",
    })),
  ]
    .filter((x) => x.title)
    .slice(0, 30);

  const wrap = $("#honourMapWrap");
  const svg = $("#honourMap");
  if (!wrap || !svg || items.length < 2) return;
  wrap.hidden = false;

  const NS = "http://www.w3.org/2000/svg";
  const W = 1000,
    H = 260,
    pad = 60;
  const n = items.length;
  const pts = items.map((it, i) => ({
    ...it,
    x: pad + (n === 1 ? 0.5 : i / (n - 1)) * (W - pad * 2),
    // gentle wave so the trail reads like a path, not a ruler
    y: H / 2 + Math.sin(i * 1.15) * 62 + Math.cos(i * 0.5) * 22,
  }));

  const d = pts
    .map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");
  const line = document.createElementNS(NS, "path");
  line.setAttribute("d", d);
  line.setAttribute("class", "hm-line draw");
  svg.append(line);
  line.style.setProperty("--len", Math.ceil(line.getTotalLength?.() || 2000));

  const tip = $("#honourTip");
  pts.forEach((p, i) => {
    const g = document.createElementNS(NS, "g");
    g.setAttribute("class", `hm-node hm-${p.kind}`);
    g.setAttribute("tabindex", "0");
    g.setAttribute("role", "link");
    g.setAttribute("aria-label", `${p.label}: ${p.title}`);
    g.style.setProperty("--i", i);
    g.innerHTML = `<circle class="hm-halo" cx="${p.x}" cy="${p.y}" r="16"/><circle class="hm-core" cx="${p.x}" cy="${p.y}" r="7"/>`;

    const showTip = () => {
      tip.innerHTML = "";
      const s = document.createElement("small");
      s.textContent = p.label;
      const t = document.createElement("span");
      t.textContent = p.title;
      tip.append(s, t);
      if (p.sub) {
        const u = document.createElement("small");
        u.style.color = "#9db5a6";
        u.textContent = p.sub;
        tip.append(u);
      }
      const box = svg.getBoundingClientRect(),
        host = wrap.getBoundingClientRect();
      tip.style.left = `${clamp(box.left - host.left + (p.x / W) * box.width, 120, host.width - 120)}px`;
      tip.style.top = `${box.top - host.top + (p.y / H) * box.height - 18}px`;
      tip.hidden = false;
    };
    const hide = () => {
      tip.hidden = true;
    };
    const go = () => {
      const grid = $(p.target);
      if (!grid) return;
      grid.scrollIntoView({
        behavior: calm ? "auto" : "smooth",
        block: "center",
      });
      const card =
        grid.children[pts.filter((q) => q.kind === p.kind).indexOf(p)];
      card?.classList.remove("is-pinged");
      void card?.offsetWidth;
      card?.classList.add("is-pinged");
    };

    g.addEventListener("pointerenter", showTip);
    g.addEventListener("pointerleave", hide);
    g.addEventListener("focus", showTip);
    g.addEventListener("blur", hide);
    g.addEventListener("click", () => {
      showTip();
      go();
    });
    g.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        go();
      }
    });
    svg.append(g);
  });

  // draw the trail when the map scrolls into view
  if (!("IntersectionObserver" in window) || calm) {
    svg.classList.add("in");
    return;
  }
  const io = new IntersectionObserver(
    ([en]) => {
      if (en.isIntersecting) {
        svg.classList.add("in");
        io.disconnect();
      }
    },
    { threshold: 0.3 },
  );
  io.observe(svg);
}

/* ---------- Gallery lightbox ---------- */
function setupGallery() {
  const figures = $$("#memberActivityGallery > *");
  if (!figures.length) return;

  const dlg = document.createElement("dialog");
  dlg.className = "pp-lightbox";
  dlg.setAttribute("aria-label", "Photo viewer");
  dlg.innerHTML = `<div><img alt="" /><p></p></div>
    <button class="lb-close" type="button" aria-label="Close">✕</button>
    <button class="lb-prev" type="button" aria-label="Previous photo">‹</button>
    <button class="lb-next" type="button" aria-label="Next photo">›</button>`;
  document.body.append(dlg);

  const img = $("img", dlg),
    cap = $("p", dlg);
  let index = 0;

  const show = (i) => {
    index = (i + figures.length) % figures.length;
    const src = $("img", figures[index]);
    img.src = src.currentSrc || src.src;
    img.alt = src.alt;
    cap.textContent = `${src.alt}  ·  ${index + 1} / ${figures.length}`;
  };

  figures.forEach((f, i) => {
    f.tabIndex = 0;
    f.setAttribute("role", "button");
    f.setAttribute("aria-label", `Open photo ${i + 1}`);
    const open = () => {
      show(i);
      dlg.showModal();
    };
    f.addEventListener("click", open);
    f.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open();
      }
    });
  });

  $(".lb-close", dlg).addEventListener("click", () => dlg.close());
  $(".lb-prev", dlg).addEventListener("click", () => show(index - 1));
  $(".lb-next", dlg).addEventListener("click", () => show(index + 1));
  dlg.addEventListener("click", (e) => {
    if (e.target === dlg || e.target.tagName === "DIV") dlg.close();
  });
  dlg.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") show(index - 1);
    if (e.key === "ArrowRight") show(index + 1);
  });
}

/* ---------- Toast + copy helpers ---------- */
let toastTimer;
function toast(message) {
  let el = $(".pp-toast");
  if (!el) {
    el = document.createElement("div");
    el.className = "pp-toast";
    el.setAttribute("role", "status");
    document.body.append(el);
  }
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
}

async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const t = document.createElement("textarea");
    t.value = text;
    t.style.position = "fixed";
    t.style.opacity = "0";
    document.body.append(t);
    t.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      /* ignore */
    }
    t.remove();
    return ok;
  }
}

function setupContact() {
  [
    ["#memberEmail", "email"],
    ["#memberPhone", "phone number"],
  ].forEach(([sel, label]) => {
    const dd = $(sel);
    const link = dd && $("a", dd);
    if (!link) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "copy-btn";
    btn.textContent = "Copy";
    btn.setAttribute("aria-label", `Copy ${label}`);
    btn.addEventListener("click", async () => {
      const ok = await copy(link.textContent.trim());
      btn.classList.toggle("done", ok);
      btn.textContent = ok ? "Copied" : "Failed";
      toast(ok ? `Copied ${label}` : "Couldn't copy");
      setTimeout(() => {
        btn.classList.remove("done");
        btn.textContent = "Copy";
      }, 1600);
    });
    dd.append(btn);
  });
}

function setupShare() {
  $("#shareProfile")?.addEventListener("click", async () => {
    const url = location.href;
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title: document.title, url });
        return;
      } catch {
        /* fall through to copy */
      }
    }
    toast((await copy(url)) ? "Profile link copied" : "Couldn't copy the link");
  });
}
