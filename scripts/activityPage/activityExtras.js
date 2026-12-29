/* ==========================================================================
   scripts/activityPage/activityExtras.js
   Three extra interactive sections for the Activity page:
     1. Film reel      (#reel)    - 3D cover-flow of a year's events
     2. Memory deck    (#deck)    - drag / throw a random memory off a card stack
     3. Season wheel   (#seasons) - Bangladesh's six seasons across every year
   All content comes from activityData.js. Sections hide themselves when
   there is nothing to show.
   ========================================================================== */

import {
  BANGLADESH_SEASONS,
  MONTH_SHORT,
  esc,
  formatReadableDate,
  formatMonthYear,
  getAllVisibleEvents,
  getAllVisibleMedia,
  getBangladeshSeason,
  getEvent,
  getEventCover,
  getYearsWithMedia,
  eventsByYear,
  mediaByEvent,
  yearHue,
} from "./activityData.js";

const reduce = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const fmt = (n) => Number(n || 0).toLocaleString("en-US");
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function img(media, eager = false) {
  if (!media) return "";
  return `<img src="${esc(media.thumbnail || media.src)}" alt="${esc(media.alt || media.title || "")}" width="${Number(media.width) || 1200}" height="${Number(media.height) || 900}" loading="${eager ? "eager" : "lazy"}" decoding="async" draggable="false" />`;
}

function openEvent(viewer, eventId, startId) {
  const items = mediaByEvent(eventId);
  if (!items.length) return;
  viewer?.open(startId || items[0].id, items);
}

/* ======================================================================
   1. FILM REEL
   ====================================================================== */
function initReel(viewer) {
  const sec = document.getElementById("reel");
  if (!sec) return;
  const years = getYearsWithMedia();
  if (!years.length) {
    sec.hidden = true;
    return;
  }
  const tabsEl = sec.querySelector(".reelTabs");
  const reel = sec.querySelector(".reel");
  const track = sec.querySelector(".reelTrack");
  const info = sec.querySelector(".reelInfo");
  const prev = sec.querySelector("[data-reel-prev]");
  const next = sec.querySelector("[data-reel-next]");
  let year = years[0];
  let cards = [];
  let centerIdx = 0;

  tabsEl.innerHTML = years
    .map(
      (y) =>
        `<button type="button" role="tab" class="reelTab${y === year ? " on" : ""}" data-reel-year="${y}" aria-selected="${y === year}" style="--yh:${yearHue(y)}">${y}</button>`,
    )
    .join("");

  function build() {
    const evs = eventsByYear(year, { newestFirst: false }).filter((e) =>
      getEventCover(e),
    );
    track.innerHTML = evs
      .map((ev, i) => {
        const c = getEventCover(ev);
        const n = mediaByEvent(ev.id).length;
        return `<button type="button" class="reelCard" data-reel-event="${esc(ev.id)}" data-i="${i}" aria-label="${esc(ev.title)}">
          <span class="rcStrip" aria-hidden="true"></span>
          <span class="rcPh">${img(c, i < 4)}<i class="rcNum">${String(i + 1).padStart(2, "0")}</i></span>
          <span class="rcStrip" aria-hidden="true"></span>
          <span class="rcTx"><b>${esc(ev.shortTitle)}</b><small>${esc(formatMonthYear(ev.eventDate))} · ${n} items</small></span>
        </button>`;
      })
      .join("");
    cards = [...track.children];
    reel.scrollLeft = 0;
    centerIdx = 0;
    measure();
  }

  let raf = 0;
  function measure() {
    raf = 0;
    if (!cards.length) return;
    const rc = reel.getBoundingClientRect();
    const mid = rc.left + rc.width / 2;
    let best = 0;
    let bestD = Infinity;
    cards.forEach((c, i) => {
      const r = c.getBoundingClientRect();
      const d = (r.left + r.width / 2 - mid) / (rc.width / 2);
      c.style.setProperty("--d", clamp(d, -1.6, 1.6).toFixed(3));
      c.style.setProperty("--ad", Math.min(1.6, Math.abs(d)).toFixed(3));
      if (Math.abs(d) < bestD) {
        bestD = Math.abs(d);
        best = i;
      }
    });
    if (best !== centerIdx || !info.dataset.ready) {
      centerIdx = best;
      cards.forEach((c, i) => c.classList.toggle("is-center", i === best));
      renderInfo();
    }
  }
  function schedule() {
    if (!raf) raf = requestAnimationFrame(measure);
  }

  function renderInfo() {
    const card = cards[centerIdx];
    const ev = card ? getEvent(card.dataset.reelEvent) : null;
    info.dataset.ready = "1";
    if (!ev) {
      info.innerHTML = "";
      return;
    }
    const n = mediaByEvent(ev.id).length;
    info.innerHTML = `
      <div class="riTx">
        <p class="eyebrow">${esc(formatReadableDate(ev.eventDate))}</p>
        <h3>${esc(ev.title)}</h3>
        <p>${esc([ev.venue, n + " photos & videos"].filter(Boolean).join(" · "))}</p>
      </div>
      <button type="button" class="btn btnSolid" data-reel-open="${esc(ev.id)}">Open this event <span aria-hidden="true">→</span></button>`;
  }

  function centerOn(i) {
    const c = cards[clamp(i, 0, cards.length - 1)];
    if (!c) return;
    const target = c.offsetLeft - reel.clientWidth / 2 + c.offsetWidth / 2;
    reel.scrollTo({ left: target, behavior: reduce() ? "auto" : "smooth" });
  }

  reel.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
  prev?.addEventListener("click", () => centerOn(centerIdx - 1));
  next?.addEventListener("click", () => centerOn(centerIdx + 1));
  reel.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      centerOn(centerIdx + 1);
    }
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      centerOn(centerIdx - 1);
    }
  });

  tabsEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-reel-year]");
    if (!b) return;
    year = Number(b.dataset.reelYear);
    tabsEl.querySelectorAll(".reelTab").forEach((t) => {
      const on = t === b;
      t.classList.toggle("on", on);
      t.setAttribute("aria-selected", String(on));
    });
    sec.style.setProperty("--yh", yearHue(year));
    build();
  });

  // click: centre first, open when already centred
  let moved = false;
  track.addEventListener("click", (e) => {
    if (moved) return;
    const c = e.target.closest(".reelCard");
    if (!c) return;
    const i = Number(c.dataset.i);
    if (i === centerIdx) openEvent(viewer, c.dataset.reelEvent);
    else centerOn(i);
  });
  info.addEventListener("click", (e) => {
    const b = e.target.closest("[data-reel-open]");
    if (b) openEvent(viewer, b.dataset.reelOpen);
  });

  // mouse drag-to-scroll
  let down = null;
  reel.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") return;
    down = { x: e.clientX, left: reel.scrollLeft };
    moved = false;
  });
  window.addEventListener("pointermove", (e) => {
    if (!down) return;
    const dx = e.clientX - down.x;
    if (Math.abs(dx) > 6) {
      moved = true;
      reel.classList.add("dragging");
    }
    if (moved) reel.scrollLeft = down.left - dx;
  });
  window.addEventListener("pointerup", () => {
    if (!down) return;
    down = null;
    reel.classList.remove("dragging");
    setTimeout(() => (moved = false), 0);
  });

  sec.style.setProperty("--yh", yearHue(year));
  build();
  // start near the middle of the first year so the 3D effect is visible immediately
  requestAnimationFrame(() => centerOn(Math.min(1, cards.length - 1)));
}

/* ======================================================================
   2. MEMORY DECK
   ====================================================================== */
function initDeck(viewer) {
  const sec = document.getElementById("deck");
  if (!sec) return;
  const photos = getAllVisibleMedia().filter(
    (m) => m.type === "photo" && getEvent(m.eventId),
  );
  if (photos.length < 3) {
    sec.hidden = true;
    return;
  }
  const stack = sec.querySelector(".deckStack");
  const countEl = sec.querySelector("[data-deck-count]");
  const noteEl = sec.querySelector("[data-deck-note]");
  const yearsN = getYearsWithMedia().length;
  if (noteEl)
    noteEl.textContent = `${fmt(photos.length)} photos from ${yearsN} ${yearsN === 1 ? "year" : "years"} are in this deck.`;

  const VISIBLE = 5;
  let queue = [];
  let drawn = 0;
  let busy = false;

  function pick() {
    if (queue.length < VISIBLE + 2) {
      const pool = photos.slice();
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      queue.push(...pool.slice(0, 30));
    }
    return queue.shift();
  }

  let cardsData = [];
  function cardHtml(m, k) {
    const ev = getEvent(m.eventId);
    return `<div class="dCard" data-media="${esc(m.id)}" data-k="${k}" style="--k:${k}" ${k === 0 ? 'tabindex="0"' : 'aria-hidden="true"'}>
      <span class="dPh">${img(m, k === 0)}</span>
      <span class="dCap"><b>${esc(ev?.shortTitle || m.title)}</b><small>${esc(ev ? formatMonthYear(ev.eventDate) : "")}</small></span>
    </div>`;
  }
  function render() {
    stack.innerHTML = cardsData
      .map((m, i) => cardHtml(m, i))
      .reverse()
      .join("");
    if (countEl) countEl.textContent = String(drawn);
    bindTop();
  }
  function fill() {
    while (cardsData.length < VISIBLE) cardsData.push(pick());
  }

  function bindTop() {
    const top = stack.querySelector('.dCard[data-k="0"]');
    if (!top) return;
    let s = null;
    top.addEventListener("pointerdown", (e) => {
      if (busy) return;
      s = { x: e.clientX, y: e.clientY, moved: false };
      top.setPointerCapture?.(e.pointerId);
      top.classList.add("drag");
    });
    top.addEventListener("pointermove", (e) => {
      if (!s) return;
      const dx = e.clientX - s.x;
      const dy = e.clientY - s.y;
      if (Math.abs(dx) + Math.abs(dy) > 6) s.moved = true;
      top.style.transform = `translate3d(${dx}px, ${dy}px, 40px) rotate(${dx / 14}deg)`;
    });
    const end = (e) => {
      if (!s) return;
      const dx = e.clientX - s.x;
      const was = s;
      s = null;
      top.classList.remove("drag");
      if (Math.abs(dx) > 110) {
        throwTop(dx > 0 ? 1 : -1);
      } else {
        top.style.transform = "";
        if (!was.moved) openTop();
      }
    };
    top.addEventListener("pointerup", end);
    top.addEventListener("pointercancel", () => {
      s = null;
      top.classList.remove("drag");
      top.style.transform = "";
    });
    top.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        throwTop(1);
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        throwTop(-1);
      }
      if (e.key === "Enter") {
        e.preventDefault();
        openTop();
      }
    });
  }

  function throwTop(dir) {
    if (busy) return;
    const top = stack.querySelector('.dCard[data-k="0"]');
    if (!top) return;
    busy = true;
    top.style.transform = "";
    top.style.setProperty("--tx", `${dir * 520}px`);
    top.style.setProperty("--tr", `${dir * 28}deg`);
    top.classList.add("gone");
    cardsData.shift();
    drawn += 1;
    fill();
    setTimeout(
      () => {
        render();
        busy = false;
      },
      reduce() ? 0 : 420,
    );
  }
  function openTop() {
    const id = cardsData[0]?.id;
    const m = cardsData[0];
    if (m) openEvent(viewer, m.eventId, id);
  }
  function shuffle() {
    if (busy) return;
    busy = true;
    stack.classList.add("shuffling");
    setTimeout(
      () => {
        queue = [];
        cardsData = [];
        fill();
        drawn += 1;
        render();
        stack.classList.remove("shuffling");
        busy = false;
      },
      reduce() ? 0 : 520,
    );
  }

  sec
    .querySelector("[data-deck-next]")
    ?.addEventListener("click", () => throwTop(1));
  sec.querySelector("[data-deck-shuffle]")?.addEventListener("click", shuffle);
  sec.querySelector("[data-deck-open]")?.addEventListener("click", openTop);

  fill();
  render();
}

/* ======================================================================
   3. SEASON WHEEL
   ====================================================================== */
const SEASON_BLURB = {
  Sheet: "Dry, cool and foggy: hill camps and bonfire nights.",
  Boshonto: "Spring colours, tree plantation and cultural days.",
  Grishmo: "Long hot days: early-morning drills and shade-side training.",
  Borsha: "Monsoon rain, river hikes and flood-relief work.",
  Shorot:
    "Clear skies and soft light: the favourite season for outdoor programmes.",
  Hemonto: "Harvest mood, cooler evenings and year-end preparations.",
};

function initSeasons(viewer) {
  const sec = document.getElementById("seasons");
  if (!sec) return;
  const evs = getAllVisibleEvents().filter((e) => getEventCover(e));
  if (!evs.length) {
    sec.hidden = true;
    return;
  }
  const wheel = sec.querySelector(".wheel");
  const core = sec.querySelector(".wheelCore");
  const collage = sec.querySelector(".seasCollage");
  const monthsEl = sec.querySelector(".seasMonths");

  const bySeason = new Map(BANGLADESH_SEASONS.map((s) => [s.id, []]));
  for (const ev of evs) {
    const sid = getBangladeshSeason(Number(ev.eventDate.slice(5, 7)));
    bySeason.get(sid)?.push(ev);
  }

  wheel.insertAdjacentHTML(
    "beforeend",
    `<span class="wheelRing" aria-hidden="true"></span>` +
      BANGLADESH_SEASONS.map((s, i) => {
        const n = (bySeason.get(s.id) || []).length;
        return `<button type="button" class="wSeason" data-season="${esc(s.id)}" style="--a:${i * 60}deg;--sh:${s.hue}" aria-pressed="false" aria-label="${esc(s.label)} (${esc(s.english)}), ${n} events"><b>${esc(s.label)}</b><small>${esc(s.english)}</small></button>`;
      }).join(""),
  );

  function show(id) {
    const s =
      BANGLADESH_SEASONS.find((x) => x.id === id) || BANGLADESH_SEASONS[0];
    const list = (bySeason.get(s.id) || [])
      .slice()
      .sort((a, b) => b.eventDate.localeCompare(a.eventDate));
    const media = list.reduce((a, e) => a + mediaByEvent(e.id).length, 0);
    sec.style.setProperty("--sh", s.hue);
    wheel.querySelectorAll(".wSeason").forEach((b) => {
      const on = b.dataset.season === s.id;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", String(on));
    });
    core.innerHTML = `<small>${esc(s.english)}</small><b>${esc(s.label)}</b><span>${fmt(list.length)} events · ${fmt(media)} media</span>`;
    monthsEl.innerHTML = `<p>${esc(SEASON_BLURB[s.id] || "")}</p><div class="smRow">${s.months
      .map((m) => `<span class="smChip">${MONTH_SHORT[m - 1]}</span>`)
      .join("")}</div>`;

    // one per year first so every year is represented, then the rest by date
    const seenYears = new Set();
    const first = [];
    const rest = [];
    for (const ev of list) {
      const y = ev.eventDate.slice(0, 4);
      if (!seenYears.has(y)) {
        seenYears.add(y);
        first.push(ev);
      } else rest.push(ev);
    }
    const picks = [...first, ...rest].slice(0, 10);
    collage.innerHTML = picks.length
      ? picks
          .map((ev, i) => {
            const rot = [-3, 2, -1.5, 3, -2.5, 1.5, -2, 2.5, -1, 1][i % 10];
            return `<button type="button" class="sCard" data-season-event="${esc(ev.id)}" style="--i:${i};--r:${rot}deg" aria-label="Open ${esc(ev.title)}">
              <span class="sPh">${img(getEventCover(ev))}</span>
              <span class="sTx"><b>${esc(ev.shortTitle)}</b><small>${esc(formatMonthYear(ev.eventDate))}</small></span>
            </button>`;
          })
          .join("")
      : `<p class="galleryEmpty">No ${esc(s.english.toLowerCase())} memories yet.</p>`;
  }

  wheel.addEventListener("click", (e) => {
    const b = e.target.closest("[data-season]");
    if (b) show(b.dataset.season);
  });
  collage.addEventListener("click", (e) => {
    const c = e.target.closest("[data-season-event]");
    if (c) openEvent(viewer, c.dataset.seasonEvent);
  });

  // start on the season that matches today
  const todaySeason = getBangladeshSeason(new Date().getMonth() + 1);
  show(todaySeason);
}

export function initExtras({ viewer } = {}) {
  initReel(viewer);
  initDeck(viewer);
  initSeasons(viewer);
}
