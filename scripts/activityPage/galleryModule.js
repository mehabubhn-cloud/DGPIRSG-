/* ==========================================================================
   scripts/activityPage/galleryModule.js
   Reusable filterable masonry gallery module shared by activityGallary.html
   and year.html.

   Features:
   - Default: all visible media, newest first
   - Filters: year (locked when fixedYear is provided), month, subunit, sort,
     type chips, optional event filter
   - Syncs filters with URL query string (?year=2025&type=camp) on load & change
   - Removable active-filter tags, Clear all, live count
   - CSS-columns masonry using stored width/height as aspect-ratio, lazy loading
   - "Load more" adds 24 items at a time
   - Passes current filtered list into viewer.open() on tile click
   ========================================================================== */

import {
  MONTH_NAMES,
  SUBUNIT_LIST,
  TYPE_CHIPS,
  esc,
  filterGalleryMedia,
  formatMonthYear,
  getEvent,
  getYearsWithMedia,
} from "./activityData.js";

const PAGE_SIZE = 24;

function locationLabel(ev) {
  if (!ev?.locationType) return "";
  return ev.locationType === "out-campus" ? "Out campus" : "In campus";
}

function fmtNum(n) {
  return Number(n || 0).toLocaleString("en-US");
}

function ratioClass(media) {
  if (media.aspectRatio === "4:5") return "r1";
  if (media.aspectRatio === "1:1") return "r2";
  if (media.aspectRatio === "4:3" || media.aspectRatio === "16:9" || media.aspectRatio === "21:9") {
    return "r3";
  }
  return "r4";
}

export function initGalleryModule({
  root,
  viewer,
  fixedYear = null,
  syncUrl = true,
} = {}) {
  if (!root) return null;

  const availableYears = getYearsWithMedia();
  const params = new URLSearchParams(window.location.search);

  const state = {
    year: fixedYear ? String(fixedYear) : params.get("year") || "all",
    month: params.get("month") || "all",
    subunit: params.get("subunit") || "all",
    type: params.get("type") || "all",
    sort: params.get("sort") || "newest",
    eventId: params.get("event") || "",
    visibleCount: PAGE_SIZE,
    currentList: [],
  };

  // Validate query values so bad params fall back gracefully
  if (state.year !== "all" && !availableYears.includes(Number(state.year)) && !fixedYear) {
    state.year = "all";
  }
  if (state.month !== "all") {
    const m = Number(state.month);
    if (!Number.isInteger(m) || m < 1 || m > 12) state.month = "all";
  }
  if (state.type !== "all" && !TYPE_CHIPS.some((c) => c.value === state.type)) {
    state.type = "all";
  }
  if (!["newest", "oldest", "most-media"].includes(state.sort)) {
    state.sort = "newest";
  }

  // Locate DOM inside root (#gallery)
  const selects = root.querySelectorAll(".fRow select");
  const yearSelect = fixedYear ? null : selects[0];
  const monthSelect = fixedYear ? selects[0] : selects[1];
  const subunitSelect = fixedYear ? selects[1] : selects[2];
  const sortSelect = fixedYear ? selects[2] : selects[3];
  const chipsWrap = root.querySelector(".chips");
  const countEl = root.querySelector(".fState .count");
  const activeTagsEl = root.querySelector(".fState .active");
  const clearAllBtn = root.querySelector(".fState .linkBtn");
  const masonryEl = root.querySelector(".masonry");
  const loadMoreBtn = root.querySelector(".loadMore button");
  const loadMoreText = root.querySelector(".loadMore small");

  // Populate dropdowns
  if (yearSelect) {
    yearSelect.innerHTML =
      `<option value="all">All years</option>` +
      availableYears.map((y) => `<option value="${y}">${y}</option>`).join("");
  }
  if (monthSelect) {
    monthSelect.innerHTML =
      `<option value="all">All months</option>` +
      MONTH_NAMES.map((name, i) => `<option value="${i + 1}">${name}</option>`).join("");
  }
  if (subunitSelect) {
    subunitSelect.innerHTML =
      `<option value="all">All subunits</option>` +
      SUBUNIT_LIST.map((s) => `<option value="${esc(s.code)}">${esc(s.name)}</option>`).join("");
  }
  if (sortSelect) {
    sortSelect.innerHTML = `
      <option value="newest">Newest first</option>
      <option value="oldest">Oldest first</option>
      <option value="most-media">Most media</option>
    `;
  }
  if (chipsWrap) {
    chipsWrap.innerHTML = TYPE_CHIPS.map(
      (chip) => `
      <label class="chip">
        <input type="radio" name="gallery-type" value="${esc(chip.value)}"${state.type === chip.value ? " checked" : ""} />
        <span>${esc(chip.label)}</span>
      </label>`,
    ).join("");
  }

  function writeUrlQuery() {
    if (!syncUrl) return;
    const url = new URL(window.location.href);
    const sp = url.searchParams;
    if (fixedYear) sp.set("year", String(fixedYear));
    else if (state.year !== "all") sp.set("year", state.year);
    else sp.delete("year");

    if (state.month !== "all") sp.set("month", state.month);
    else sp.delete("month");

    if (state.subunit !== "all") sp.set("subunit", state.subunit);
    else sp.delete("subunit");

    if (state.type !== "all") sp.set("type", state.type);
    else sp.delete("type");

    if (state.sort !== "newest") sp.set("sort", state.sort);
    else sp.delete("sort");

    if (state.eventId) sp.set("event", state.eventId);
    else sp.delete("event");

    history.replaceState(null, "", url.toString());
  }

  function syncControls() {
    if (yearSelect) yearSelect.value = state.year;
    if (monthSelect) monthSelect.value = state.month;
    if (subunitSelect) subunitSelect.value = state.subunit;
    if (sortSelect) sortSelect.value = state.sort;
    chipsWrap?.querySelectorAll('input[type="radio"]').forEach((r) => {
      r.checked = r.value === state.type;
    });
  }

  function renderActiveTags() {
    if (!activeTagsEl) return;
    const tags = [];
    if (!fixedYear && state.year !== "all") {
      tags.push({ key: "year", label: `Year: ${state.year}` });
    }
    if (state.month !== "all") {
      tags.push({ key: "month", label: `Month: ${MONTH_NAMES[Number(state.month) - 1]}` });
    }
    if (state.subunit !== "all") {
      const match = SUBUNIT_LIST.find((s) => s.code === state.subunit);
      tags.push({ key: "subunit", label: `Subunit: ${match ? match.name : state.subunit}` });
    }
    if (state.type !== "all") {
      const match = TYPE_CHIPS.find((c) => c.value === state.type);
      tags.push({ key: "type", label: `Type: ${match ? match.label : state.type}` });
    }
    if (state.eventId) {
      const ev = getEvent(state.eventId);
      tags.push({ key: "eventId", label: `Event: ${ev ? ev.shortTitle : state.eventId}` });
    }

    activeTagsEl.innerHTML = tags
      .map(
        (t) =>
          `<button class="fTag" type="button" data-clear-filter="${esc(t.key)}" aria-label="Remove ${esc(t.label)} filter">${esc(t.label)} ✕</button>`,
      )
      .join("");

    activeTagsEl.querySelectorAll("[data-clear-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.clearFilter;
        state[key] = key === "eventId" ? "" : "all";
        state.visibleCount = PAGE_SIZE;
        syncControls();
        render();
      });
    });

    if (clearAllBtn) {
      clearAllBtn.hidden = tags.length === 0 && state.sort === "newest";
    }
  }

  function render() {
    state.currentList = filterGalleryMedia({
      year: fixedYear ? String(fixedYear) : state.year,
      month: state.month,
      subunit: state.subunit,
      type: state.type,
      eventId: state.eventId,
      sort: state.sort,
    });

    const total = state.currentList.length;
    const slice = state.currentList.slice(0, state.visibleCount);

    if (countEl) {
      countEl.innerHTML = `<b>${fmtNum(total)}</b> ${total === 1 ? "item" : "items"}`;
    }
    renderActiveTags();
    writeUrlQuery();

    if (masonryEl) {
      if (slice.length === 0) {
        masonryEl.innerHTML = `<p class="galleryEmpty">No media matches your current filters.</p>`;
      } else {
        masonryEl.innerHTML = slice
          .map((item) => {
            const ev = getEvent(item.eventId);
            const w = Number(item.width) || 1200;
            const h = Number(item.height) || 900;
            const capTitle = ev?.shortTitle || item.title || "";
            const capSub = [locationLabel(ev), ev?.eventDate ? formatMonthYear(ev.eventDate) : ""]
              .filter(Boolean)
              .join(" · ");
            const badge =
              item.type === "video" && item.duration
                ? `<span class="vidBadge">▶ ${esc(item.duration)}</span>`
                : item.type === "video"
                  ? `<span class="vidBadge">▶ Video</span>`
                  : "";
            return `
              <button class="tile ${ratioClass(item)}" type="button" data-open-media="${esc(item.id)}" style="aspect-ratio:${w} / ${h}" aria-label="${esc(item.alt || capTitle || "Open media")}">
                <img class="tileImg" src="${esc(item.thumbnail || item.src)}" alt="${esc(item.alt || capTitle)}" width="${w}" height="${h}" loading="lazy" decoding="async" />
                ${badge}
                ${
                  capTitle || capSub
                    ? `<span class="tileCap">${capTitle ? `<b>${esc(capTitle)}</b>` : ""}${capSub ? `<small>${esc(capSub)}</small>` : ""}</span>`
                    : ""
                }
              </button>`;
          })
          .join("");

        masonryEl.querySelectorAll("[data-open-media]").forEach((btn) => {
          btn.addEventListener("click", () => {
            viewer?.open(btn.dataset.openMedia, state.currentList);
          });
        });
      }
    }

    const remaining = total - slice.length;
    if (loadMoreBtn) {
      loadMoreBtn.hidden = remaining <= 0;
      if (remaining > 0) {
        loadMoreBtn.textContent = `Load more (${Math.min(PAGE_SIZE, remaining)} of ${fmtNum(remaining)} left)`;
      }
    }
    if (loadMoreText) {
      loadMoreText.textContent = `Showing ${fmtNum(slice.length)} of ${fmtNum(total)}`;
    }
  }

  // Bind controls
  yearSelect?.addEventListener("change", () => {
    state.year = yearSelect.value;
    state.eventId = "";
    state.visibleCount = PAGE_SIZE;
    render();
  });
  monthSelect?.addEventListener("change", () => {
    state.month = monthSelect.value;
    state.eventId = "";
    state.visibleCount = PAGE_SIZE;
    render();
  });
  subunitSelect?.addEventListener("change", () => {
    state.subunit = subunitSelect.value;
    state.eventId = "";
    state.visibleCount = PAGE_SIZE;
    render();
  });
  sortSelect?.addEventListener("change", () => {
    state.sort = sortSelect.value;
    state.visibleCount = PAGE_SIZE;
    render();
  });
  chipsWrap?.querySelectorAll('input[type="radio"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      if (!radio.checked) return;
      state.type = radio.value;
      state.visibleCount = PAGE_SIZE;
      render();
    });
  });
  clearAllBtn?.addEventListener("click", () => {
    state.year = fixedYear ? String(fixedYear) : "all";
    state.month = "all";
    state.subunit = "all";
    state.type = "all";
    state.sort = "newest";
    state.eventId = "";
    state.visibleCount = PAGE_SIZE;
    syncControls();
    render();
  });
  loadMoreBtn?.addEventListener("click", () => {
    state.visibleCount += PAGE_SIZE;
    render();
  });

  syncControls();
  render();

  return {
    applyFilters(patch = {}, { scroll = false } = {}) {
      Object.assign(state, patch);
      if (fixedYear) state.year = String(fixedYear);
      state.visibleCount = PAGE_SIZE;
      syncControls();
      render();
      if (scroll) {
        const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        root.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      }
    },
    getCurrentList: () => state.currentList,
  };
}
