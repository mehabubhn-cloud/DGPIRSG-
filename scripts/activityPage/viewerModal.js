/* ==========================================================================
   scripts/activityPage/viewerModal.js
   Single JS-driven accessible media viewer dialog shared by activityGallary.html
   and year.html.

   Features:
   - Replaces CSS :target viewers with one dialog toggled via `.is-open`
   - Deep links via URL hash `#media=<id>`
   - Prev / Next inside the current filtered list (buttons + Arrow keys)
   - Esc key & backdrop click to close, full focus trap & focus return
   - Photo stage: zoom buttons, wheel zoom, two-finger pinch zoom, drag-to-pan, fit/reset
   - Video stage: native <video controls> inside the same panel (with clean
     fallback poster view for demo .svg video placeholders)
   - Details panel: hides missing fields, links people chips to publicProfile.html?id=,
     Download, Copy link, calendar jump link, Request tag removal scroll
   ========================================================================== */

import {
  ACTIVITY_PAGE_URL,
  esc,
  formatEventSubunits,
  formatReadableDate,
  getAllVisibleMedia,
  getCategoryLabel,
  getEvent,
  getMediaItem,
  mediaByEvent,
  resolvePeopleForMedia,
} from "./activityData.js";

function isVideoBinaryUrl(src = "") {
  return /\.(mp4|webm|ogg|mov)(\?|$)/i.test(src);
}

function getFocusable(root) {
  return [
    ...root.querySelectorAll(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"]), video[controls]',
    ),
  ].filter((el) => el.offsetParent !== null);
}

function prefersReducedMotion() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

export function createViewerModal({
  onJumpToCalendar = null,
  isYearPage = false,
} = {}) {
  // Remove legacy static :target viewer markup if present so only ONE dialog exists
  document.getElementById("view-photo")?.remove();
  document.getElementById("view-video")?.remove();
  document.getElementById("actViewerModal")?.remove();

  const modal = document.createElement("div");
  modal.id = "actViewerModal";
  modal.className = "viewer";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-label", "Media viewer");
  modal.setAttribute("aria-hidden", "true");
  modal.innerHTML = `
    <div class="vBackdrop" data-viewer-close></div>
    <div class="vPanel" role="document">
      <button class="vClose" type="button" data-viewer-close aria-label="Close viewer">✕</button>
      <div class="vMain">
        <button class="vNav vPrev" type="button" data-viewer-prev aria-label="Previous media">‹</button>
        <div class="vStage" data-viewer-stage></div>
        <button class="vNav vNext" type="button" data-viewer-next aria-label="Next media">›</button>
        <div class="vThumbs" data-viewer-thumbs aria-label="Media thumbnails"></div>
      </div>
      <aside class="vInfo" data-viewer-info></aside>
    </div>
  `;
  document.body.appendChild(modal);

  const stage = modal.querySelector("[data-viewer-stage]");
  const thumbsEl = modal.querySelector("[data-viewer-thumbs]");
  const infoEl = modal.querySelector("[data-viewer-info]");
  const prevBtn = modal.querySelector("[data-viewer-prev]");
  const nextBtn = modal.querySelector("[data-viewer-next]");
  const closeBtn = modal.querySelector(".vClose");

  const state = {
    isOpen: false,
    mediaId: null,
    scope: [],
    lastFocus: null,
    zoom: 1,
    panX: 0,
    panY: 0,
    dragging: false,
    dragStartX: 0,
    dragStartY: 0,
    pinchStartDist: null,
    pinchStartZoom: 1,
  };

  function setHashMedia(mediaId) {
    const url = new URL(window.location.href);
    url.hash = mediaId ? `media=${encodeURIComponent(mediaId)}` : "";
    history.replaceState(null, "", url.toString());
  }

  function applyPhotoTransform() {
    const img = stage.querySelector(".vBigImg");
    const pct = stage.querySelector("[data-zoom-pct]");
    if (img) {
      img.style.transform = `translate(${state.panX}px, ${state.panY}px) scale(${state.zoom})`;
      img.style.cursor = state.zoom > 1 ? (state.dragging ? "grabbing" : "grab") : "default";
    }
    if (pct) pct.textContent = `${Math.round(state.zoom * 100)}%`;
  }

  function setZoom(nextZoom) {
    state.zoom = Math.max(1, Math.min(4, Number(nextZoom)));
    if (state.zoom <= 1) {
      state.panX = 0;
      state.panY = 0;
    }
    applyPhotoTransform();
  }

  function bindPhotoInteractions(img) {
    // Wheel zoom
    stage.onwheel = (e) => {
      if (!img) return;
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.25 : -0.25;
      setZoom(state.zoom + delta);
    };

    // Drag to pan (mouse)
    img.addEventListener("pointerdown", (e) => {
      if (state.zoom <= 1) return;
      state.dragging = true;
      state.dragStartX = e.clientX - state.panX;
      state.dragStartY = e.clientY - state.panY;
      img.setPointerCapture?.(e.pointerId);
      applyPhotoTransform();
    });

    img.addEventListener("pointermove", (e) => {
      if (!state.dragging) return;
      state.panX = e.clientX - state.dragStartX;
      state.panY = e.clientY - state.dragStartY;
      applyPhotoTransform();
    });

    const stopDrag = () => {
      if (!state.dragging) return;
      state.dragging = false;
      applyPhotoTransform();
    };
    img.addEventListener("pointerup", stopDrag);
    img.addEventListener("pointercancel", stopDrag);

    // Two-finger pinch zoom (touch)
    stage.ontouchstart = (e) => {
      if (e.touches.length === 2) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        state.pinchStartDist = Math.hypot(dx, dy);
        state.pinchStartZoom = state.zoom;
      }
    };
    stage.ontouchmove = (e) => {
      if (e.touches.length === 2 && state.pinchStartDist) {
        e.preventDefault();
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const dist = Math.hypot(dx, dy);
        setZoom((dist / state.pinchStartDist) * state.pinchStartZoom);
      }
    };
    stage.ontouchend = () => {
      state.pinchStartDist = null;
    };
  }

  function renderStage(media) {
    state.zoom = 1;
    state.panX = 0;
    state.panY = 0;
    stage.onwheel = null;
    stage.ontouchstart = null;
    stage.ontouchmove = null;
    stage.ontouchend = null;

    if (media.type === "video") {
      stage.className = "vStage vidStage";
      if (isVideoBinaryUrl(media.src)) {
        stage.innerHTML = `
          <video class="vVideoPlayer" controls preload="metadata" poster="${esc(media.thumbnail || "")}" playsinline aria-label="${esc(media.alt || media.title || "Video")}">
            <source src="${esc(media.src)}" />
            Your browser does not support HTML5 video playback.
          </video>
        `;
      } else {
        // Demo SVG video placeholder (native <video> cannot decode SVG as a media stream)
        stage.innerHTML = `
          <div class="vDemoVideoWrap">
            <img class="vBigImg" src="${esc(media.src)}" alt="${esc(media.alt || media.title || "Demo video poster")}" decoding="async" />
            <p class="vDemoNote">Demo video poster (${esc(media.duration || "preview")}) — replace <code>src</code> with an MP4/WebM file to enable native playback.</p>
          </div>
        `;
      }
      return;
    }

    stage.className = "vStage zoomStage";
    stage.innerHTML = `
      <img class="vBigImg" src="${esc(media.src)}" alt="${esc(media.alt || media.title || "Photo")}" width="${Number(media.width) || 1200}" height="${Number(media.height) || 900}" decoding="async" draggable="false" />
      <div class="zoomTools">
        <button type="button" data-zoom-in aria-label="Zoom in">+</button>
        <span data-zoom-pct>100%</span>
        <button type="button" data-zoom-out aria-label="Zoom out">−</button>
        <button type="button" data-zoom-fit aria-label="Fit to screen">⤢</button>
      </div>
    `;
    const img = stage.querySelector(".vBigImg");
    stage.querySelector("[data-zoom-in]")?.addEventListener("click", () => setZoom(state.zoom + 0.25));
    stage.querySelector("[data-zoom-out]")?.addEventListener("click", () => setZoom(state.zoom - 0.25));
    stage.querySelector("[data-zoom-fit]")?.addEventListener("click", () => setZoom(1));
    bindPhotoInteractions(img);
  }

  function renderThumbs(media) {
    if (state.scope.length <= 1) {
      thumbsEl.innerHTML = "";
      thumbsEl.hidden = true;
      return;
    }
    thumbsEl.hidden = false;
    const idx = Math.max(0, state.scope.findIndex((m) => m.id === media.id));
    const windowSize = 14;
    const start = Math.max(0, Math.min(state.scope.length - windowSize, idx - Math.floor(windowSize / 2)));
    const slice = state.scope.slice(start, start + windowSize);

    thumbsEl.innerHTML = slice
      .map(
        (m) => `
        <button type="button" class="vThumb${m.id === media.id ? " on" : ""}" data-thumb-id="${esc(m.id)}" aria-label="View ${esc(m.title || m.id)}">
          <img src="${esc(m.thumbnail || m.src)}" alt="" loading="lazy" decoding="async" />
        </button>`,
      )
      .join("");

    thumbsEl.querySelectorAll("[data-thumb-id]").forEach((btn) => {
      btn.addEventListener("click", () => showMedia(btn.dataset.thumbId));
    });
  }

  function renderInfo(media, ev) {
    const typeText = media.type === "video" ? "Video" : "Photo";
    const metaMeta = [typeText, media.aspectRatio, media.duration].filter(Boolean).join(" · ");

    const rows = [];
    if (ev?.eventDate) {
      rows.push(`<div><dt>Date</dt><dd>${esc(formatReadableDate(ev.eventDate))}</dd></div>`);
    }
    if (media.venue || ev?.venue) {
      rows.push(`<div><dt>Venue</dt><dd>${esc(media.venue || ev.venue)}</dd></div>`);
    }
    const subLabel = formatEventSubunits(ev);
    if (subLabel) {
      rows.push(`<div><dt>Subunit</dt><dd>${esc(subLabel)}</dd></div>`);
    }
    if (ev?.locationType || ev?.category) {
      const loc = ev.locationType === "out-campus" ? "Out campus" : ev.locationType === "in-campus" ? "In campus" : "";
      const cat = ev.category ? getCategoryLabel(ev.category) : "";
      rows.push(`<div><dt>Type</dt><dd>${esc([loc, cat].filter(Boolean).join(" · "))}</dd></div>`);
    }
    if (ev?.eventDate) {
      const calHref = isYearPage
        ? `${ACTIVITY_PAGE_URL}?cal=${encodeURIComponent(ev.eventDate)}#calendar`
        : `#calendar`;
      rows.push(
        `<div><dt>Event</dt><dd><a href="${calHref}" data-jump-cal="${esc(ev.eventDate)}">Open on calendar →</a></dd></div>`,
      );
    }

    const { people, totalCount } = resolvePeopleForMedia(media);
    let peopleSection = "";
    if (people.length > 0 || totalCount > 0) {
      const maxVisible = 6;
      const chips = people.slice(0, maxVisible).map(
        (p) =>
          `<a class="pChip" href="${esc(p.profileUrl)}" title="${esc([p.rank, p.subunit ? `Subunit ${p.subunit}` : ""].filter(Boolean).join(" · "))}"><i>${esc(p.name[0])}</i>${esc(p.name)}</a>`,
      );
      const remaining = Math.max(0, totalCount - Math.min(people.length, maxVisible));
      if (remaining > 0) {
        chips.push(`<span class="pChip"><i>+</i>+${remaining} more</span>`);
      }
      peopleSection = `
        <h4>People in this ${media.type === "video" ? "video" : "photo"}</h4>
        <div class="pRow">${chips.join("")}</div>
      `;
    }

    const captionSection = media.caption
      ? `<h4>Caption</h4><p class="vCap">${esc(media.caption)}</p>`
      : "";

    const downloadExt = media.src.split(".").pop()?.split("?")[0] || "svg";
    const privacyHref = isYearPage ? `${ACTIVITY_PAGE_URL}#privacy` : "#privacy";

    infoEl.innerHTML = `
      <p class="eyebrow">${esc(metaMeta)}</p>
      <h3>${esc(ev?.title || media.title || "Media item")}</h3>
      ${rows.length ? `<dl>${rows.join("")}</dl>` : ""}
      ${peopleSection}
      ${captionSection}
      <div class="vActs">
        <a class="btn btnSolid" href="${esc(media.src)}" download="${esc(`${media.id.toLowerCase()}.${downloadExt}`)}">Download</a>
        <button class="btn btnGhost" type="button" data-copy-link>Copy link</button>
      </div>
      <a class="tagRemove" href="${privacyHref}" data-tag-remove>Request tag removal</a>
    `;

    infoEl.querySelector("[data-copy-link]")?.addEventListener("click", (e) => {
      const url = new URL(window.location.href);
      url.hash = `media=${encodeURIComponent(media.id)}`;
      const btn = e.currentTarget;
      navigator.clipboard?.writeText(url.toString()).catch(() => {});
      const prevText = btn.textContent;
      btn.textContent = "Copied!";
      setTimeout(() => {
        btn.textContent = prevText;
      }, 1500);
    });

    infoEl.querySelector("[data-jump-cal]")?.addEventListener("click", (e) => {
      const dateKey = e.currentTarget.dataset.jumpCal;
      if (!isYearPage && typeof onJumpToCalendar === "function") {
        e.preventDefault();
        close();
        onJumpToCalendar(dateKey);
      }
    });

    infoEl.querySelector("[data-tag-remove]")?.addEventListener("click", (e) => {
      if (!isYearPage) {
        e.preventDefault();
        close();
        document.getElementById("privacy")?.scrollIntoView({
          behavior: prefersReducedMotion() ? "auto" : "smooth",
          block: "start",
        });
      }
    });
  }

  function showMedia(mediaId) {
    const media = getMediaItem(mediaId);
    if (!media) return;
    const ev = getEvent(media.eventId);

    state.mediaId = media.id;
    renderStage(media);
    renderThumbs(media);
    renderInfo(media, ev);

    const multiple = state.scope.length > 1;
    prevBtn.hidden = !multiple;
    nextBtn.hidden = !multiple;
    setHashMedia(media.id);
  }

  function step(delta) {
    if (state.scope.length <= 1) return;
    const idx = state.scope.findIndex((m) => m.id === state.mediaId);
    const nextIdx = (idx + delta + state.scope.length) % state.scope.length;
    showMedia(state.scope[nextIdx].id);
  }

  function open(mediaId, scopeList = null) {
    const media = getMediaItem(mediaId);
    if (!media) return;

    state.lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (Array.isArray(scopeList) && scopeList.length > 0) {
      state.scope = scopeList.filter(Boolean);
    } else {
      const eventItems = mediaByEvent(media.eventId);
      state.scope = eventItems.length ? eventItems : getAllVisibleMedia();
    }

    state.isOpen = true;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.documentElement.classList.add("viewer-open");

    showMedia(media.id);
    closeBtn.focus();
  }

  function close() {
    if (!state.isOpen) return;
    state.isOpen = false;
    // Pause any active video element
    const vid = stage.querySelector("video");
    if (vid) vid.pause();

    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.documentElement.classList.remove("viewer-open");
    setHashMedia("");

    if (state.lastFocus && typeof state.lastFocus.focus === "function") {
      state.lastFocus.focus();
    }
    state.lastFocus = null;
  }

  // Controls
  modal.querySelectorAll("[data-viewer-close]").forEach((el) => {
    el.addEventListener("click", close);
  });
  prevBtn.addEventListener("click", () => step(-1));
  nextBtn.addEventListener("click", () => step(1));

  // Keyboard navigation + Esc + Focus trap
  document.addEventListener("keydown", (e) => {
    if (!state.isOpen) return;
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    } else if (e.key === "Tab") {
      const focusable = getFocusable(modal);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // Handle #media=<id> deep links on load and hashchange
  function openFromHash() {
    const match = window.location.hash.match(/^#media=([^&]+)/);
    if (match) {
      const id = decodeURIComponent(match[1]);
      if (getMediaItem(id)) {
        open(id);
      }
    } else if (state.isOpen) {
      close();
    }
  }

  window.addEventListener("hashchange", openFromHash);

  return { open, close, openFromHash };
}
