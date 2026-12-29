/* ==========================================================================
   scripts/activityPage/activityTree.js
   A real, living photo tree (replaces the old single-branch list).

   - Trunk + one branch per year (newest at the crown, oldest at the roots),
     all drawn as SVG paths that are re-measured whenever the layout changes.
   - The trunk "grows" as you scroll. Branches draw themselves when they
     arrive. Leaves sway. Falling leaves drift across the canopy.
   - Click a branch medallion to open it: event polaroids hang from the limb
     on strings and swing. Click a polaroid to open that event in the viewer.
   - Growth rings at the roots: one ring per year, click to jump to a branch.
   - Branch count is NOT hard-coded: it follows getYearsWithMedia().
   ========================================================================== */

import {
  YEAR_PAGE_URL,
  countsFor,
  esc,
  eventsByYear,
  formatMonthYear,
  getEventCover,
  getYearsWithMedia,
  mediaByEvent,
  yearHue,
} from "./activityData.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const LEAF_D = "M0 0 C 5 -7, 15 -7, 22 0 C 15 7, 5 7, 0 0 Z";
const FIRST_SHOWN = 6;

const reduce = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const fmt = (n) => Number(n || 0).toLocaleString("en-US");

function svgEl(name, attrs = {}) {
  const el = document.createElementNS(SVG_NS, name);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
}

function thumb(media, eager = false) {
  if (!media) return "";
  const w = Number(media.width) || 1200;
  const h = Number(media.height) || 900;
  return `<img src="${esc(media.thumbnail || media.src)}" alt="${esc(media.alt || media.title || "")}" width="${w}" height="${h}" loading="${eager ? "eager" : "lazy"}" decoding="async" />`;
}

export function initPhotoTree({ root, viewer } = {}) {
  if (!root) return null;
  const years = getYearsWithMedia();
  if (!years.length) {
    root.innerHTML = `<p class="galleryEmpty">The tree will grow as soon as the first photos are added.</p>`;
    return null;
  }

  /* ---------- markup ---------- */
  const branches = years.map((year, idx) => {
    const stats = countsFor(year);
    const evs = eventsByYear(year).filter((ev) => getEventCover(ev));
    const lead = evs.find((e) => e.isFeatured) || evs[0];
    const cover = lead ? getEventCover(lead) : null;
    const hue = yearHue(year);
    const side = idx % 2 === 0 ? "sideL" : "sideR";
    return { year, stats, evs, cover, hue, side, idx, shown: FIRST_SHOWN };
  });

  function twigsHtml(b) {
    const list = b.evs.slice(0, b.shown);
    const tw = list
      .map((ev, i) => {
        const c = getEventCover(ev);
        const n = mediaByEvent(ev.id).length;
        const rot = [-3, 2.5, -1.5, 3, -2.5, 1.5][i % 6];
        return `<button type="button" class="twig2" data-twig-event="${esc(ev.id)}" style="--i:${i};--r:${rot}deg;--d:${(i % 5) * 0.35}s" aria-label="Open ${esc(ev.title)} media">
          <span class="twPh">${thumb(c)}<i class="twCount">${n}</i></span>
          <span class="twTx"><b>${esc(ev.shortTitle)}</b><small>${esc(formatMonthYear(ev.eventDate))}</small></span>
        </button>`;
      })
      .join("");
    const more =
      b.evs.length > b.shown
        ? `<button type="button" class="twMore" data-twig-more="${b.year}"><b>+${b.evs.length - b.shown}</b><small>more events</small></button>`
        : "";
    return `${tw}${more}<a class="twAll" href="${YEAR_PAGE_URL}?year=${b.year}"><b>All of ${b.year}</b><small>Open year page →</small></a>`;
  }

  root.classList.add("treeLive");
  root.style.setProperty("--n", String(branches.length));
  root.innerHTML = `
    <svg class="tSvg" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="barkGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="var(--forest-500, #2f6b3a)"/>
          <stop offset="1" stop-color="var(--gold-700, #8a5a1c)"/>
        </linearGradient>
      </defs>
      <g class="tLeavesBack"></g>
      <path class="tTrunk" />
      <path class="tTrunkHi" />
      <g class="tBranchPaths"></g>
      <g class="tLeaves"></g>
    </svg>
    <div class="tFall" aria-hidden="true">${Array.from({ length: 9 }, (_, i) => `<svg class="fallLeaf" style="--i:${i}" viewBox="-2 -9 26 18"><path d="${LEAF_D}"/></svg>`).join("")}</div>
    <div class="tCrown" aria-hidden="true"><span>${esc(years[0])}</span></div>
    ${branches
      .map(
        (b) => `
      <article class="tBranch ${b.side}" data-year="${b.year}" style="--bh:${b.hue};--bi:${b.idx}">
        <button type="button" class="tNode" aria-expanded="false" aria-controls="twigs-${b.year}">
          <span class="tNodePh">${b.cover ? thumb(b.cover, b.idx < 2) : ""}</span>
          <span class="tNodeTx">
            <b class="tYear">${b.year}</b>
            <small>${fmt(b.stats.events)} events · ${fmt(b.stats.media)} media</small>
          </span>
          <span class="tNodeBtn" aria-hidden="true"><i></i></span>
        </button>
        <div class="tTwigsWrap" id="twigs-${b.year}"><div class="tTwigsIn"><div class="tTwigs">${twigsHtml(b)}</div></div></div>
      </article>`,
      )
      .join("")}
    <div class="tRoots">
      <svg viewBox="-185 -112 370 224" class="rings" role="group" aria-label="Growth rings, one per year">
        ${branches
          .slice()
          .reverse()
          .map((b, i, arr) => {
            const r = 14 + i * 14;
            return `<g class="ring" data-ring="${b.year}" tabindex="0" role="button" aria-label="Jump to ${b.year}"><ellipse rx="${r * 1.75}" ry="${r}" /><text y="${-r + 4}" text-anchor="middle">${b.year}</text></g>`;
          })
          .join("")}
      </svg>
      <p class="rootsNote">Every ring is a year of memories</p>
    </div>`;

  const svg = root.querySelector(".tSvg");
  const trunk = root.querySelector(".tTrunk");
  const trunkHi = root.querySelector(".tTrunkHi");
  const gPaths = root.querySelector(".tBranchPaths");
  const gLeaves = root.querySelector(".tLeaves");
  const gBack = root.querySelector(".tLeavesBack");
  const els = [...root.querySelectorAll(".tBranch")];

  /* ---------- branch paths & leaves (created once, re-positioned on layout) ---------- */
  const rng = (seed) => {
    let s = seed >>> 0;
    return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  };

  const parts = branches.map((b, i) => {
    const path = svgEl("path", { class: "brPath", pathLength: "1" });
    path.style.setProperty("--bh", b.hue);
    gPaths.appendChild(path);
    const r = rng(b.year * 31 + 7);
    const leaves = Array.from({ length: 9 }, () => {
      const g = svgEl("g", { class: "lf" });
      const p = svgEl("path", { class: "lfShape", d: LEAF_D });
      p.style.setProperty("--bh", b.hue + Math.round((r() - 0.5) * 30));
      p.style.setProperty("--sw", `${(3 + r() * 3).toFixed(2)}s`);
      p.style.setProperty("--sd", `${(-r() * 4).toFixed(2)}s`);
      g.appendChild(p);
      gLeaves.appendChild(g);
      return {
        g,
        t: 0.18 + r() * 0.8,
        off: (r() - 0.5) * 26,
        flip: r() < 0.5 ? -1 : 1,
        s: 0.7 + r() * 0.8,
        jitter: r() * 40 - 20,
      };
    });
    return { b, el: els[i], path, leaves };
  });

  const trunkLeaves = Array.from({ length: 16 }, (_, i) => {
    const g = svgEl("g", { class: "lf" });
    const p = svgEl("path", { class: "lfShape", d: LEAF_D });
    p.style.setProperty("--bh", 120 + ((i * 23) % 60));
    p.style.setProperty("--sw", `${3 + (i % 4)}s`);
    p.style.setProperty("--sd", `${-(i % 5)}s`);
    g.appendChild(p);
    gBack.appendChild(g);
    return {
      g,
      t: (i + 0.5) / 16,
      side: i % 2 ? 1 : -1,
      s: 0.8 + ((i * 7) % 5) / 8,
    };
  });

  /* ---------- layout ---------- */
  let trunkLen = 1;
  function layout() {
    const box = root.getBoundingClientRect();
    const W = box.width;
    const H = box.height;
    svg.setAttribute("width", W);
    svg.setAttribute("height", H);
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    root.style.setProperty("--th", `${Math.round(H)}px`);

    const mobile = W < 640 || window.innerWidth <= 760;
    const tx = mobile ? 22 : W / 2;
    const rootsEl = root.querySelector(".tRoots");
    const rootsTop = rootsEl
      ? rootsEl.getBoundingClientRect().top - box.top
      : H - 120;
    const crownY = 40;
    const endY = rootsTop + 30;

    // wavy trunk
    let d = `M ${tx} ${crownY}`;
    let hi = `M ${tx - 3} ${crownY}`;
    for (let y = crownY; y <= endY; y += 24) {
      const x = tx + Math.sin(y / 110) * (mobile ? 3 : 8);
      d += ` L ${x.toFixed(1)} ${y}`;
      hi += ` L ${(x - 3).toFixed(1)} ${y}`;
    }
    trunk.setAttribute("d", d);
    trunkHi.setAttribute("d", hi);
    trunkLen = trunk.getTotalLength();
    trunk.style.strokeDasharray = trunkHi.style.strokeDasharray = trunkLen;

    trunkLeaves.forEach((lf) => {
      const pt = trunk.getPointAtLength(lf.t * trunkLen);
      const ang = lf.side === 1 ? -25 : 205;
      lf.g.setAttribute(
        "transform",
        `translate(${pt.x + lf.side * 6} ${pt.y}) rotate(${ang}) scale(${lf.s})`,
      );
    });

    parts.forEach(({ b, el, path, leaves }) => {
      const nodeBtn = el.querySelector(".tNode");
      const nb = nodeBtn.getBoundingClientRect();
      const ph = el.querySelector(".tNodePh").getBoundingClientRect();
      const cy = ph.top - box.top + ph.height / 2;
      const dir = mobile ? 1 : b.side === "sideL" ? -1 : 1; // direction away from trunk
      const ex = mobile
        ? nb.left - box.left
        : dir === -1
          ? nb.right - box.left
          : nb.left - box.left;
      const sx = tx + Math.sin((cy + 60) / 110) * (mobile ? 3 : 8);
      const sy = cy + 80;
      const c1x = sx + dir * 6;
      const c1y = sy - 50;
      const c2x = ex - dir * 70;
      const c2y = cy + 30;
      path.setAttribute(
        "d",
        `M ${sx} ${sy} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${ex} ${cy}`,
      );
      const len = path.getTotalLength();
      leaves.forEach((lf) => {
        const pt = path.getPointAtLength(lf.t * len);
        const pt2 = path.getPointAtLength(Math.min(len, lf.t * len + 2));
        const ang = (Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * 180) / Math.PI;
        lf.g.setAttribute(
          "transform",
          `translate(${pt.x.toFixed(1)} ${(pt.y + lf.flip * 4).toFixed(1)}) rotate(${(ang + lf.flip * 45 + lf.jitter).toFixed(1)}) scale(${lf.s.toFixed(2)})`,
        );
      });
    });
    updateScroll();
  }

  /* ---------- scroll growth ---------- */
  let ticking = false;
  function updateScroll() {
    const box = root.getBoundingClientRect();
    const vh = window.innerHeight;
    const p = reduce()
      ? 1
      : Math.min(1, Math.max(0, (vh * 0.85 - box.top) / (box.height * 0.92)));
    trunk.style.strokeDashoffset = trunkHi.style.strokeDashoffset = String(
      trunkLen * (1 - p),
    );
    root.style.setProperty("--grow", p.toFixed(3));
    parts.forEach(({ el, path, leaves }) => {
      if (el.classList.contains("in")) return;
      const r = el.getBoundingClientRect();
      if (reduce() || r.top < vh * 0.9) {
        el.classList.add("in");
        path.classList.add("in");
        leaves.forEach((l) => l.g.classList.add("in"));
      }
    });
    // crown reveal
    root.classList.toggle("crowned", p > 0.96);
  }
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      updateScroll();
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => requestAnimationFrame(layout), {
    passive: true,
  });

  let rafLayout = 0;
  const ro = new ResizeObserver(() => {
    cancelAnimationFrame(rafLayout);
    rafLayout = requestAnimationFrame(layout);
  });
  ro.observe(root);
  els.forEach((el) => ro.observe(el));

  /* ---------- interactions ---------- */
  function setOpen(el, open) {
    el.classList.toggle("is-open", open);
    el.querySelector(".tNode")?.setAttribute("aria-expanded", String(open));
  }

  els.forEach((el, i) => {
    el.querySelector(".tNode").addEventListener("click", () => {
      setOpen(el, !el.classList.contains("is-open"));
    });
    if (i === 0) setOpen(el, true);
  });

  root.addEventListener("click", (e) => {
    const twig = e.target.closest("[data-twig-event]");
    if (twig) {
      const items = mediaByEvent(twig.dataset.twigEvent);
      if (items.length) viewer?.open(items[0].id, items);
      return;
    }
    const more = e.target.closest("[data-twig-more]");
    if (more) {
      const b = branches.find((x) => String(x.year) === more.dataset.twigMore);
      if (!b) return;
      b.shown = Math.min(b.evs.length, b.shown + 12);
      const holder = more.closest(".tTwigs");
      holder.innerHTML = twigsHtml(b);
      return;
    }
    const ring = e.target.closest("[data-ring]");
    if (ring) jumpTo(ring.dataset.ring);
  });
  root.addEventListener("keydown", (e) => {
    if (
      (e.key === "Enter" || e.key === " ") &&
      e.target.closest?.("[data-ring]")
    ) {
      e.preventDefault();
      jumpTo(e.target.closest("[data-ring]").dataset.ring);
    }
  });

  function jumpTo(year) {
    const el = root.querySelector(`.tBranch[data-year="${year}"]`);
    if (!el) return;
    setOpen(el, true);
    el.scrollIntoView({
      behavior: reduce() ? "auto" : "smooth",
      block: "center",
    });
  }

  layout();
  window.addEventListener("load", layout);
  return { layout, jumpTo };
}
