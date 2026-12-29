/* ==========================================================================
   scripts/activityPage/activityRenderer.js
   Connects every section of activityGallary.html to scripts/activityPage/activityData.js,
   sharing galleryModule.js and viewerModal.js with year.html.
   ========================================================================== */

import {
  BANGLADESH_SEASONS,
  MONTH_NAMES,
  NOTICE_DETAIL_URL,
  TODAY_KEY,
  YEAR_PAGE_URL,
  buildEventIcs,
  buildMonthCalendar,
  buildYearHeatmap,
  countsFor,
  esc,
  eventState,
  eventsByYear,
  formatEventSubunits,
  formatMonthYear,
  formatReadableDate,
  getAllVisibleEvents,
  getEvent,
  getEventCover,
  getFeaturedBentoEvents,
  getHeroCounts,
  getOnThisDayStrict,
  getYearsWithEvents,
  getYearsWithMedia,
  mediaByEvent,
  yearHue,
} from "./activityData.js";
import { createViewerModal } from "./viewerModal.js";
import { initGalleryModule } from "./galleryModule.js";

function fmtNum(n) {
  return Number(n || 0).toLocaleString("en-US");
}

function downloadFile(filename, content, mime = "text/calendar;charset=utf-8") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function prefersReducedMotion() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

function imgTag(media, cls = "", eager = false) {
  if (!media) return "";
  const w = Number(media.width) || 1200;
  const h = Number(media.height) || 900;
  const loadAttr = eager ? 'loading="eager"' : 'loading="lazy"';
  return `<img${cls ? ` class="${esc(cls)}"` : ""} src="${esc(media.thumbnail || media.src)}" alt="${esc(media.alt || media.title || "")}" width="${w}" height="${h}" ${loadAttr} decoding="async" />`;
}

export function initActivityPage() {
  const page = document.getElementById("activityPage");
  if (!page) return;

  const yearsWithEvents = getYearsWithEvents();
  const yearsWithMedia = getYearsWithMedia();
  const allEvents = getAllVisibleEvents();
  const params = new URLSearchParams(window.location.search);

  // Determine initial calendar date (supports ?cal=YYYY-MM-DD from year.html)
  const calParam = params.get("cal");
  const parsedCal =
    calParam && /^\d{4}-\d{2}-\d{2}$/.test(calParam) ? calParam : null;
  const initialDateKey = parsedCal || TODAY_KEY;
  const [initY, initM] = initialDateKey.split("-").map(Number);

  const calState = {
    year: initY,
    month: initM, // 1–12
    selectedDate: parsedCal || pickInitialSelectedDate(initY, initM),
  };

  function pickInitialSelectedDate(y, m) {
    const grid = buildMonthCalendar(y, m);
    const withMedia = [...grid.days].reverse().find((d) => d.hasPast);
    const todayMatch = grid.days.find((d) => d.isToday);
    return (
      withMedia?.dateKey ||
      todayMatch?.dateKey ||
      grid.days[0]?.dateKey ||
      TODAY_KEY
    );
  }

  let galleryCtrl = null;

  const viewer = createViewerModal({
    isYearPage: false,
    onJumpToCalendar(dateKey) {
      if (!dateKey || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return;
      const [y, m] = dateKey.split("-").map(Number);
      calState.year = y;
      calState.month = m;
      calState.selectedDate = dateKey;
      renderCalendar();
      document.getElementById("calendar")?.scrollIntoView({
        behavior: prefersReducedMotion() ? "auto" : "smooth",
        block: "start",
      });
    },
  });

  /* ---------- 1. Hero Stats & Fan Art ---------- */
  function renderHero() {
    const counts = getHeroCounts();
    const statsEl = page.querySelector(".actStats");
    if (statsEl) {
      statsEl.innerHTML = `
        <li><b>${fmtNum(counts.years)}</b><small>${counts.years === 1 ? "year" : "years"}</small></li>
        <li><b>${fmtNum(counts.events)}</b><small>${counts.events === 1 ? "event" : "events"}</small></li>
        <li><b>${fmtNum(counts.media)}</b><small>photos &amp; videos</small></li>
        <li><b>${fmtNum(counts.upcoming)}</b><small>upcoming</small></li>
      `;
    }

    const fanArt = page.querySelector(".actHeroArt");
    if (fanArt) {
      const picks = getFeaturedBentoEvents(4);
      const slots = ["f1", "f2", "f3", "f4"];
      const cards = picks
        .map((ev, i) => {
          const cover = getEventCover(ev);
          if (!cover) return "";
          return `<button type="button" class="fan ${slots[i]}" data-event-open="${esc(ev.id)}" aria-label="${esc(ev.title)}">${imgTag(cover, "", true)}<i>${esc(ev.shortTitle)}</i></button>`;
        })
        .join("");
      fanArt.innerHTML = `${cards}<span class="tape t1"></span><span class="tape t2"></span>`;
      fanArt.querySelectorAll("[data-event-open]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const items = mediaByEvent(btn.dataset.eventOpen);
          if (items.length) viewer.open(items[0].id, items);
        });
      });
    }
  }

  /* ---------- 2. Calendar, Selected Day, Agenda & Heatmap ---------- */
  function initCalendarControls() {
    const calTop = page.querySelector("#calendar .calTop");
    if (!calTop) return;

    const [monthSel, yearSel] = calTop.querySelectorAll("select");
    if (monthSel) {
      monthSel.innerHTML = MONTH_NAMES.map(
        (name, i) => `<option value="${i + 1}">${name}</option>`,
      ).join("");
      monthSel.addEventListener("change", () => {
        calState.month = Number(monthSel.value);
        calState.selectedDate = `${calState.year}-${String(calState.month).padStart(2, "0")}-01`;
        renderCalendar();
      });
    }
    if (yearSel) {
      yearSel.innerHTML = yearsWithEvents
        .map((y) => `<option value="${y}">${y}</option>`)
        .join("");
      yearSel.addEventListener("change", () => {
        calState.year = Number(yearSel.value);
        calState.selectedDate = `${calState.year}-${String(calState.month).padStart(2, "0")}-01`;
        renderCalendar();
      });
    }

    calTop
      .querySelector('button[aria-label="Previous month"]')
      ?.addEventListener("click", () => {
        calState.month -= 1;
        if (calState.month < 1) {
          calState.month = 12;
          calState.year -= 1;
        }
        renderCalendar();
      });
    calTop
      .querySelector('button[aria-label="Next month"]')
      ?.addEventListener("click", () => {
        calState.month += 1;
        if (calState.month > 12) {
          calState.month = 1;
          calState.year += 1;
        }
        renderCalendar();
      });
    calTop.querySelector(".btnGhost")?.addEventListener("click", () => {
      const [ty, tm] = TODAY_KEY.split("-").map(Number);
      calState.year = ty;
      calState.month = tm;
      calState.selectedDate = TODAY_KEY;
      renderCalendar();
    });
  }

  function renderCalendar() {
    const calSec = document.getElementById("calendar");
    if (!calSec) return;

    const data = buildMonthCalendar(calState.year, calState.month);

    // Sync heading & jump selects
    const h3 = calSec.querySelector(".calTop h3");
    if (h3) h3.textContent = `${data.monthName} ${data.year}`;
    const [monthSel, yearSel] = calSec.querySelectorAll(".calTop select");
    if (monthSel) monthSel.value = String(calState.month);
    if (yearSel) {
      if (
        ![...yearSel.options].some((o) => Number(o.value) === calState.year)
      ) {
        const opt = document.createElement("option");
        opt.value = String(calState.year);
        opt.textContent = String(calState.year);
        yearSel.appendChild(opt);
      }
      yearSel.value = String(calState.year);
    }

    // Grid
    const gridEl = calSec.querySelector(".calGrid");
    if (gridEl) {
      const dow = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
        .map((d) => `<div class="calDow">${d}</div>`)
        .join("");
      const pads =
        `<div class="calDay calPad" aria-hidden="true"></div>`.repeat(
          data.firstDow,
        );
      const cells = data.days
        .map((d) => {
          const cls = ["calDay"];
          if (d.hasPast) cls.push("is-past");
          else if (d.hasPastNoMedia) cls.push("is-past", "is-nomedia");
          if (d.hasUpcoming) cls.push("is-up");
          if (d.isToday) cls.push("is-today");
          if (calState.selectedDate === d.dateKey) cls.push("is-selected");

          const titleText = d.primaryEvent
            ? `${d.primaryEvent.shortTitle}${d.events.length > 1 ? ` +${d.events.length - 1}` : ""}`
            : "";
          const mark =
            d.events.length > 0
              ? `<span class="calMark" aria-hidden="true"></span>`
              : "";
          const name = titleText
            ? `<span class="calName">${esc(titleText)}</span>`
            : "";
          const count =
            d.mediaCount > 0
              ? `<span class="calCount">${d.mediaCount}</span>`
              : "";
          const thumb = d.primaryCover
            ? imgTag(d.primaryCover, "ph calThumb")
            : "";

          return `<button type="button" class="${cls.join(" ")}" data-date="${d.dateKey}" aria-label="${esc(formatReadableDate(d.dateKey))}${d.events.length ? `, ${d.events.length} event${d.events.length > 1 ? "s" : ""}` : ""}"${calState.selectedDate === d.dateKey ? ' aria-pressed="true"' : ""}>
            <span class="calNum">${d.day}</span>${mark}${name}${count}${thumb}
          </button>`;
        })
        .join("");

      gridEl.innerHTML = dow + pads + cells;
      gridEl.querySelectorAll("[data-date]").forEach((btn) => {
        btn.addEventListener("click", () => {
          calState.selectedDate = btn.dataset.date;
          renderCalendar();
        });
      });
    }

    // Selected Day panel
    const panel = calSec.querySelector(".dayPanel");
    if (panel) {
      const selKey =
        calState.selectedDate ||
        `${data.year}-${String(data.month).padStart(2, "0")}-01`;
      const dayEntry = data.days.find((d) => d.dateKey === selKey) || {
        dateKey: selKey,
        events: allEvents.filter(
          (ev) =>
            ev.eventDate <= selKey && (ev.endDate || ev.eventDate) >= selKey,
        ),
      };

      const eventsHtml = dayEntry.events
        .map((ev) => {
          const items = mediaByEvent(ev.id);
          const cover = getEventCover(ev);
          const st = eventState(ev);
          const photos = items.filter((m) => m.type === "photo").length;
          const videos = items.filter((m) => m.type === "video").length;

          const subParts = [
            ev.locationType === "out-campus"
              ? "Out campus"
              : ev.locationType === "in-campus"
                ? "In campus"
                : "",
            formatEventSubunits(ev),
            ev.venue,
          ].filter(Boolean);

          const countText =
            ev.status === "cancelled"
              ? "Event cancelled"
              : st === "upcoming"
                ? `Upcoming${ev.startTime ? ` · ${ev.startTime}` : ""}`
                : items.length > 0
                  ? `${photos} photo${photos === 1 ? "" : "s"}${videos ? ` & ${videos} video${videos === 1 ? "" : "s"}` : ""}`
                  : "Media not uploaded yet";

          const actions = [];
          if (items.length > 0) {
            actions.push(
              `<button type="button" class="linkBtn" data-day-open-event="${esc(ev.id)}">Open event media →</button>`,
            );
          } else if (st === "upcoming") {
            actions.push(
              `<button type="button" class="linkBtn" data-ics-id="${esc(ev.id)}">Add to my calendar (.ics)</button>`,
            );
          }
          if (ev.noticeId) {
            actions.push(
              `<a href="${NOTICE_DETAIL_URL}?id=${encodeURIComponent(ev.noticeId)}">View notice →</a>`,
            );
          }

          const gridThumbs =
            items.length > 0
              ? `<div class="selGrid">
                  ${items
                    .slice(0, 8)
                    .map(
                      (m) =>
                        `<button type="button" class="selTile" data-day-media="${esc(m.id)}" data-day-event="${esc(ev.id)}" aria-label="${esc(m.alt || m.title)}">${imgTag(m)}</button>`,
                    )
                    .join("")}
                  ${
                    items.length > 8
                      ? `<button type="button" class="selTile selMore" data-day-filter-event="${esc(ev.id)}" aria-label="Show all ${items.length} items in gallery"><b>+${items.length - 8}</b><small>more</small></button>`
                      : ""
                  }
                </div>`
              : "";

          return `
            <div style="margin-bottom:1rem">
              <div class="dayEvent">
                ${cover ? imgTag(cover, "ph dayPh") : `<span class="ph dayPh" style="--h:${st === "upcoming" ? 42 : 200};--s:40%" aria-hidden="true"></span>`}
                <div>
                  <b>${esc(ev.title)}</b>
                  ${subParts.length ? `<small>${esc(subParts.join(" · "))}</small>` : ""}
                  <div style="display:flex;gap:0.75rem;flex-wrap:wrap;margin-top:0.2rem">${actions.join("")}</div>
                </div>
              </div>
              <p class="dayCount">${esc(countText)}</p>
              ${gridThumbs}
            </div>`;
        })
        .join("");

      const emptyHtml = `
        <div class="dayEmpty">
          <span aria-hidden="true">🗓</span>
          <b>No events on this day</b>
          <small>Select a marked date to inspect its event details and media.</small>
        </div>`;

      panel.innerHTML = `
        <p class="eyebrow">Selected day</p>
        <h3>${esc(formatReadableDate(selKey, true))}</h3>
        ${eventsHtml || emptyHtml}
      `;

      panel.querySelectorAll("[data-day-open-event]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const items = mediaByEvent(btn.dataset.dayOpenEvent);
          if (items.length) viewer.open(items[0].id, items);
        });
      });
      panel.querySelectorAll("[data-day-media]").forEach((btn) => {
        btn.addEventListener("click", () => {
          viewer.open(btn.dataset.dayMedia, mediaByEvent(btn.dataset.dayEvent));
        });
      });
      panel.querySelectorAll("[data-day-filter-event]").forEach((btn) => {
        btn.addEventListener("click", () => {
          galleryCtrl?.applyFilters(
            {
              eventId: btn.dataset.dayFilterEvent,
              year: "all",
              month: "all",
              subunit: "all",
              type: "all",
            },
            { scroll: true },
          );
        });
      });
      panel.querySelectorAll("[data-ics-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const ev = getEvent(btn.dataset.icsId);
          if (ev) downloadFile(`${ev.slug || ev.id}.ics`, buildEventIcs(ev));
        });
      });
    }

    // Mobile agenda list
    const agendaEl = calSec.querySelector(".agenda");
    if (agendaEl) {
      agendaEl.setAttribute("aria-label", `Agenda for ${data.monthName}`);
      agendaEl.innerHTML = data.monthEvents
        .map((ev) => {
          const st = eventState(ev);
          const count = mediaByEvent(ev.id).length;
          const dayNum = Number(ev.eventDate.slice(8, 10));
          const sub =
            ev.status === "cancelled"
              ? "Cancelled"
              : st === "upcoming"
                ? "Upcoming programme"
                : count > 0
                  ? `${count} photos & videos`
                  : "Media not uploaded yet";
          return `<li class="agItem ${st === "upcoming" ? "is-up" : "is-past"}" data-date="${esc(ev.eventDate)}">
            <span class="agDate"><b>${dayNum}</b>${data.monthShort}</span>
            <span class="agText"><strong>${esc(ev.title)}</strong><small>${esc(sub)}</small></span>
          </li>`;
        })
        .join("");
      agendaEl.querySelectorAll("[data-date]").forEach((li) => {
        li.addEventListener("click", () => {
          calState.selectedDate = li.dataset.date;
          renderCalendar();
        });
      });
    }

    // Year heat-strip
    const heatCard = calSec.querySelector(".heatCard");
    if (heatCard) {
      const heatTitle = heatCard.querySelector(".heatTop h3");
      if (heatTitle) heatTitle.textContent = `${data.year} at a glance`;
      const heatEl = heatCard.querySelector(".heat");
      if (heatEl) {
        const cells = buildYearHeatmap(data.year);
        heatEl.innerHTML = cells
          .map(
            (c) =>
              `<i class="hl${c.level}" data-date="${c.dateKey}" title="${esc(`${formatReadableDate(c.dateKey)}: ${c.count} media item${c.count === 1 ? "" : "s"}`)}"></i>`,
          )
          .join("");
        heatEl.querySelectorAll("[data-date]").forEach((cell) => {
          cell.addEventListener("click", () => {
            const [, m] = cell.dataset.date.split("-").map(Number);
            calState.month = m;
            calState.selectedDate = cell.dataset.date;
            renderCalendar();
          });
        });
      }
    }
  }

  /* ---------- 3. Featured Bento & Strict On This Day ---------- */
  function renderFeatured() {
    const bentoEl = page.querySelector("#featured .bento");
    if (bentoEl) {
      const picks = getFeaturedBentoEvents(5);
      const slots = ["b1", "b2", "b3", "b4", "b5"];
      bentoEl.innerHTML = picks
        .map((ev, i) => {
          const cover = getEventCover(ev);
          if (!cover) return "";
          return `<button type="button" class="bentoCell ${slots[i]}" data-feat-event="${esc(ev.id)}" aria-label="${esc(ev.title)}">
            ${imgTag(cover)}
            <span class="bentoCap"><small>${esc(ev.eventDate.slice(0, 4))}</small><b>${esc(ev.shortTitle)}</b></span>
          </button>`;
        })
        .join("");
      bentoEl.querySelectorAll("[data-feat-event]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const items = mediaByEvent(btn.dataset.featEvent);
          if (items.length) viewer.open(items[0].id, items);
        });
      });
    }

    const otdEl = page.querySelector("#featured .otd");
    if (otdEl) {
      const matches = getOnThisDayStrict(new Date(), 4);
      if (matches.length === 0) {
        otdEl.hidden = true;
        return;
      }
      otdEl.hidden = false;
      const small = otdEl.querySelector(".otdHead small");
      if (small) {
        small.textContent = `${formatReadableDate(TODAY_KEY).replace(/\s+\d{4}$/, "")}, in earlier years`;
      }
      const row = otdEl.querySelector(".otdRow");
      if (row) {
        row.innerHTML = matches
          .map((ev) => {
            const cover = getEventCover(ev);
            if (!cover) return "";
            return `<button type="button" class="otdCard" data-otd-event="${esc(ev.id)}" aria-label="${esc(ev.title)}">
              ${imgTag(cover)}
              <span><b>${esc(ev.eventDate.slice(0, 4))}</b>${esc(ev.shortTitle)}</span>
            </button>`;
          })
          .join("");
        row.querySelectorAll("[data-otd-event]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const items = mediaByEvent(btn.dataset.otdEvent);
            if (items.length) viewer.open(items[0].id, items);
          });
        });
      }
    }
  }

  /* ---------- 4. Photo Tree ----------
     The tree now lives in scripts/activityPage/activityTree.js and is started
     from activity.js together with the other interactive sections. */

  /* ---------- 5. Year-by-Year Sections (First 8 + Show More) ---------- */
  function renderYearSections() {
    const yearsSec = document.getElementById("years");
    if (!yearsSec) return;
    const head = yearsSec.querySelector(".secHead");

    const sectionsHtml = yearsWithMedia
      .map((year) => {
        const stats = countsFor(year);
        const hue = yearHue(year);
        const yEvents = eventsByYear(year).filter(
          (ev) => mediaByEvent(ev.id).length > 0,
        );
        const seasonStrip = BANGLADESH_SEASONS.map(
          (s) =>
            `<span class="seas" style="--sh:${s.hue}"><b>${esc(s.label)}</b><small>${esc(s.english)} · ${stats.seasonCounts[s.id] || 0}</small></span>`,
        ).join("");

        return `<section class="yearSec" id="year-${year}" data-year-sec="${year}" style="--yh:${hue}">
          <div class="yearHead">
            <h3 class="yearNum">${year}</h3>
            <div class="yearMeta">
              <span><b>${fmtNum(stats.events)}</b> events</span>
              <span><b>${fmtNum(stats.media)}</b> media</span>
              <span><b>${stats.subunits}</b> subunits</span>
            </div>
            <a class="btn btnSolid" href="${YEAR_PAGE_URL}?year=${year}">View all media of ${year} <span aria-hidden="true">→</span></a>
          </div>
          <div class="seasonStrip" aria-label="Bangladesh seasons">${seasonStrip}</div>
          <div class="evGrid" data-year-grid="${year}"></div>
          ${yEvents.length > 8 ? `<div class="yearMoreWrap"><button type="button" class="btn btnGhost btnSm" data-year-more="${year}">Show all ${yEvents.length} events with media</button></div>` : ""}
        </section>`;
      })
      .join("");

    yearsSec.innerHTML = `${head ? head.outerHTML : ""}${sectionsHtml}`;

    function fillYearGrid(year, showAll = false) {
      const grid = yearsSec.querySelector(`[data-year-grid="${year}"]`);
      if (!grid) return;
      const yEvents = eventsByYear(year).filter(
        (ev) => mediaByEvent(ev.id).length > 0,
      );
      const slice = showAll ? yEvents : yEvents.slice(0, 8);
      grid.innerHTML = slice
        .map((ev, i) => {
          const items = mediaByEvent(ev.id);
          const c1 = items[0];
          const c2 = items[1] || c1;
          const c3 = items[2] || c1;
          const rot = [-1.4, 1, -1, 1.5, -1.2, 1.3, 2, -0.9][i % 8];
          return `<button type="button" class="evCard" data-ev-open="${esc(ev.id)}" style="--r:${rot}deg" aria-label="Open ${esc(ev.title)}">
            <span class="evStack">
              ${c3 ? imgTag(c3, "ph s3") : ""}
              ${c2 ? imgTag(c2, "ph s2") : ""}
              ${c1 ? imgTag(c1, "ph s1") : ""}
            </span>
            <span class="evTx"><b>${esc(ev.shortTitle)}</b><small>${esc(formatMonthYear(ev.eventDate))} · ${items.length} items</small></span>
          </button>`;
        })
        .join("");
      grid.querySelectorAll("[data-ev-open]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const items = mediaByEvent(btn.dataset.evOpen);
          if (items.length) viewer.open(items[0].id, items);
        });
      });
    }

    yearsWithMedia.forEach((y) => fillYearGrid(y, false));

    yearsSec.querySelectorAll("[data-year-more]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const y = Number(btn.dataset.yearMore);
        const expanded = btn.dataset.expanded === "true";
        fillYearGrid(y, !expanded);
        btn.dataset.expanded = String(!expanded);
        const total = eventsByYear(y).filter(
          (ev) => mediaByEvent(ev.id).length > 0,
        ).length;
        btn.textContent = expanded
          ? `Show all ${total} events with media`
          : "Show fewer events";
      });
    });
  }

  /* ---------- Boot All Sections ---------- */
  renderHero();
  initCalendarControls();
  renderCalendar();
  renderFeatured();
  renderYearSections();
  galleryCtrl = initGalleryModule({
    root: document.getElementById("gallery"),
    viewer,
    fixedYear: null,
    syncUrl: true,
  });

  // Open deep-linked #media=<id> if present on load
  viewer.openFromHash();

  // shared with activityTree.js / activityExtras.js so ONE viewer serves every section
  return { viewer, getGallery: () => galleryCtrl };
}
