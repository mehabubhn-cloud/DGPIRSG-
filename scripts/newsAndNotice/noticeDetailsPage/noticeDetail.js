import { renderHeader } from "../../component/header.js";
import { renderFooter } from "../../component/footer.js";
import { noticeData as realNotices } from "../../../data/noticeData.js";
import { demoNotices } from "../../../data/noticeDataDemo.js";

// Real notices first, then the demo ones (set demoNotices to [] to hide them).
const noticeData = [...realNotices, ...demoNotices];
import { newsData } from "../../../data/newsData.js";
import { initPageFX } from "../pageFX.js";
import { initMoodStage, moodForNotice, MOODS } from "../moodStage.js";
import { coverArt } from "../coverArt.js";

renderHeader("#mainHeader", "off");
renderFooter();

/* ==========================================================================
   CONSTANTS & LABELS
   ========================================================================== */

const NOTICE_BOARD_PAGE = "notice.html";
const NEWS_DETAILS_PAGE = "newsDetails.html";
const NOTICE_DETAILS_PAGE = "noticeDetails.html";
const APPLICATIONS_STORAGE_KEY = "dgpirs-notice-applications";
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

const CATEGORY_LABELS = {
  CREW_MEETING: "Crew Meeting",
  TRAINING: "Training",
  COMMUNITY_SERVICE: "Community Service",
  COMPETITION: "Competition",
  CAMPUS: "Campus",
  ADMINISTRATIVE: "Administrative",
  DUTY: "Duty",
  CAMP: "Camp",
  GENERAL: "General",
  EMERGENCY: "Emergency",
};

const TYPE_LABELS = {
  ANNOUNCEMENT: "Announcement",
  EVENT: "Event",
  DUTY: "Duty",
  TRAINING: "Training",
};

const PRIORITY_LABELS = {
  LOW: "Low Priority",
  NORMAL: "Normal Priority",
  HIGH: "High Priority",
  URGENT: "Urgent Priority",
};

const EVENT_STATUS_LABELS = {
  UPCOMING: "Upcoming",
  ONGOING: "Ongoing",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

const REGISTRATION_STATUS_LABELS = {
  NOT_REQUIRED: "Not Required",
  OPEN: "Open",
  CLOSED: "Closed",
  FULL: "Full",
};

const RANK_LABELS = {
  SRM: "SRM",
  RM: "RM",
  ARM: "ARM",
  MEMBER: "Member",
  SOHOCHAR: "Sohochar",
  ALL: "All Ranks",
};

const SHIFT_LABELS = {
  DAY: "Day Shift",
  MORNING: "Morning Shift",
  ALL: "All Shifts",
};

/* ==========================================================================
   INITIALIZATION
   ========================================================================== */

const params = new URLSearchParams(window.location.search);
const noticeId = params.get("id")?.trim();
const selectedNotice = noticeData.find((item) => item.id === noticeId);

init();

function init() {
  if (!selectedNotice) {
    renderNotFound(noticeId);
    return;
  }

  document.title = `${selectedNotice.title} — DGPIRS Notice`;
  const moodKey = moodForNotice(selectedNotice);
  initMoodStage(moodKey);
  setupTopbarActions();
  renderHero(selectedNotice);
  renderMoodExtras(selectedNotice, moodKey);
  renderDescriptionAndTags(selectedNotice);
  renderEventSection(selectedNotice);
  renderRegistrationSection(selectedNotice);
  renderApplicationSection(selectedNotice);
  renderMediaGallery(selectedNotice);
  renderResources(selectedNotice);
  renderAudience(selectedNotice);
  renderOrganizer(selectedNotice);
  renderMetadata(selectedNotice);
  renderRelatedNotices(selectedNotice);
  renderRelatedNews(selectedNotice);

  document
    .querySelectorAll(".detail-card, .sidebar-panel, .related-notices-section")
    .forEach((el) => (el.dataset.reveal = ""));
  initPageFX();
}

/* ==========================================================================
   HELPERS
   ========================================================================== */

function createEl(tag, className = "", text = "") {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

function setText(id, value, fallback = "—") {
  const el = document.getElementById(id);
  if (!el) return null;
  const text =
    value !== undefined && value !== null && String(value).trim() !== ""
      ? String(value).trim()
      : fallback;
  el.textContent = text;
  return el;
}

function formatDateTime(isoString) {
  if (!isoString) return "—";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return String(isoString);

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function formatDateOnly(dateString) {
  if (!dateString) return "—";
  const match = String(dateString).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return String(dateString);

  const date = new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
  );
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

function formatTime24To12(timeString) {
  if (!timeString || !timeString.includes(":")) return "";
  const [hoursStr, minsStr] = timeString.split(":");
  const hours = Number(hoursStr);
  const minutes = Number(minsStr);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return timeString;

  const period = hours >= 12 ? "PM" : "AM";
  const h12 = hours % 12 || 12;
  return `${h12}:${String(minutes).padStart(2, "0")} ${period}`;
}

function formatOrdinal(num) {
  const value = Number(num);
  if (!Number.isFinite(value)) return String(num);
  const mod100 = value % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${value}th`;
  switch (value % 10) {
    case 1:
      return `${value}st`;
    case 2:
      return `${value}nd`;
    case 3:
      return `${value}rd`;
    default:
      return `${value}th`;
  }
}

function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/* ==========================================================================
   NOT FOUND & TOPBAR ACTIONS
   ========================================================================== */

function renderNotFound(requestedId) {
  document.title = "Notice Not Found — DGPIRS";
  const content = document.getElementById("noticeDetailsContent");
  const notFound = document.getElementById("noticeNotFoundSection");
  const msg = document.getElementById("noticeNotFoundMessage");

  if (content) content.hidden = true;
  if (notFound) notFound.hidden = false;
  if (msg) {
    msg.textContent = requestedId
      ? `No notice was found matching reference ID "${requestedId}".`
      : "No notice ID was provided in the URL.";
  }
}

function setupTopbarActions() {
  const backLink = document.getElementById("backToNoticesLink");
  if (backLink && document.referrer) {
    try {
      const refUrl = new URL(document.referrer);
      if (
        refUrl.origin === window.location.origin &&
        /notices?\.html$/i.test(refUrl.pathname)
      ) {
        backLink.href = refUrl.pathname;
      }
    } catch {
      // Keep default NOTICE_BOARD_PAGE fallback
    }
  }

  const copyBtn = document.getElementById("copyNoticeLinkBtn");
  copyBtn?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      copyBtn.textContent = "Link Copied!";
    } catch {
      copyBtn.textContent = "Copy Unavailable";
    }
    setTimeout(() => {
      copyBtn.textContent = "Copy Link";
    }, 2000);
  });

  const printBtn = document.getElementById("printNoticeBtn");
  printBtn?.addEventListener("click", () => {
    window.print();
  });
}

/* ==========================================================================
   HERO & DESCRIPTION
   ========================================================================== */

function renderHero(notice) {
  const heroCard = document.getElementById("noticeHeroCard");
  if (heroCard) heroCard.dataset.priority = notice.priority;

  const coverWrap = document.getElementById("noticeCoverWrap");
  const coverImg = document.getElementById("noticeCoverImage");
  if (coverWrap && coverImg) {
    const kind =
      notice.priority === "URGENT"
        ? "urgent"
        : {
            CAMP: "camp",
            TRAINING: "training",
            COMMUNITY_SERVICE: "service",
            COMPETITION: "competition",
            CAMPUS: "campus",
          }[notice.category] || "general";
    coverImg.src = notice.media?.coverImage || coverArt(notice.id, kind);
    coverImg.alt = notice.title;
    coverImg.addEventListener("error", () => {
      coverWrap.hidden = true;
    });
    coverWrap.hidden = false;
  }

  const badgesWrap = document.getElementById("noticeHeroBadges");
  if (badgesWrap) {
    const badges = [];

    if (notice.featured) {
      badges.push(createEl("span", "detail-badge featured", "Featured"));
    }

    badges.push(
      createEl(
        "span",
        "detail-badge category",
        CATEGORY_LABELS[notice.category] || notice.category,
      ),
    );

    if (notice.type) {
      badges.push(
        createEl(
          "span",
          "detail-badge",
          TYPE_LABELS[notice.type] || notice.type,
        ),
      );
    }

    const priorityBadge = createEl(
      "span",
      "detail-badge",
      PRIORITY_LABELS[notice.priority] || notice.priority,
    );
    priorityBadge.dataset.priority = notice.priority;
    badges.push(priorityBadge);

    if (notice.publication?.status) {
      const statusBadge = createEl(
        "span",
        "detail-badge",
        notice.publication.status,
      );
      statusBadge.dataset.status = notice.publication.status;
      badges.push(statusBadge);
    }

    badgesWrap.replaceChildren(...badges);
  }

  setText("noticeIdBadge", notice.id);
  setText("noticeTitle", notice.title);
  setText("noticeSummary", notice.summary, "");

  const metaWrap = document.getElementById("noticeHeroMeta");
  if (metaWrap) {
    const items = [];
    if (notice.publication?.publishedAt) {
      items.push(
        createEl(
          "span",
          "",
          `Published: ${formatDateTime(notice.publication.publishedAt)}`,
        ),
      );
    }
    if (notice.publication?.updatedAt) {
      items.push(
        createEl(
          "span",
          "",
          `Updated: ${formatDateTime(notice.publication.updatedAt)}`,
        ),
      );
    }
    if (notice.publication?.expiresAt) {
      items.push(
        createEl(
          "span",
          "",
          `Expires: ${formatDateTime(notice.publication.expiresAt)}`,
        ),
      );
    }
    metaWrap.replaceChildren(...items);
  }
}

function renderDescriptionAndTags(notice) {
  const descEl = document.getElementById("noticeDescription");
  if (descEl) {
    const paragraphs = String(notice.description || "")
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean);

    if (paragraphs.length) {
      descEl.replaceChildren(
        ...paragraphs.map((text) => createEl("p", "", text)),
      );
    } else {
      descEl.replaceChildren(createEl("p", "", notice.summary || "—"));
    }
  }

  const tagsSection = document.getElementById("noticeTagsSection");
  const tagsList = document.getElementById("noticeTags");
  if (
    tagsSection &&
    tagsList &&
    Array.isArray(notice.tags) &&
    notice.tags.length
  ) {
    tagsSection.hidden = false;
    tagsList.replaceChildren(
      ...notice.tags.map((tag) =>
        createEl("span", "notice-tag-chip", `#${tag}`),
      ),
    );
  }
}

/* ==========================================================================
   EVENT & REGISTRATION SECTIONS
   ========================================================================== */

function renderEventSection(notice) {
  const section = document.getElementById("noticeEventSection");
  if (!section || !notice.event?.isEvent) return;

  section.hidden = false;
  const ev = notice.event;

  const statusEl = setText(
    "noticeEventStatus",
    EVENT_STATUS_LABELS[ev.eventStatus] || ev.eventStatus || "Scheduled",
  );
  if (statusEl && ev.eventStatus) {
    statusEl.dataset.status = ev.eventStatus;
  }

  const dateText =
    ev.endDate && ev.endDate !== ev.startDate
      ? `${formatDateOnly(ev.startDate)} – ${formatDateOnly(ev.endDate)}`
      : formatDateOnly(ev.startDate);
  setText("eventDateValue", dateText);

  const startFormatted = formatTime24To12(ev.startTime);
  const endFormatted = formatTime24To12(ev.endTime);
  const timeText =
    startFormatted && endFormatted
      ? `${startFormatted} – ${endFormatted}`
      : startFormatted || "To be announced";
  setText("eventTimeValue", timeText);

  setText("eventVenueValue", ev.venue || "To be announced");

  const participantsWrap = document.getElementById("eventParticipantsWrap");
  if (
    ev.requiredParticipants !== null &&
    ev.requiredParticipants !== undefined
  ) {
    setText("eventParticipantsValue", `${ev.requiredParticipants} Members`);
  } else if (participantsWrap) {
    participantsWrap.hidden = true;
  }

  const venueDetailsWrap = document.getElementById("eventVenueDetailsWrap");
  if (ev.venueDetails) {
    setText("eventVenueDetailsValue", ev.venueDetails);
  } else if (venueDetailsWrap) {
    venueDetailsWrap.hidden = true;
  }
}

function renderRegistrationSection(notice) {
  const section = document.getElementById("noticeRegistrationSection");
  const reg = notice.event?.registration;
  if (!section || !notice.event?.isEvent || !reg?.required) return;

  section.hidden = false;

  const badge = setText(
    "registrationStatusBadge",
    REGISTRATION_STATUS_LABELS[reg.registrationStatus] ||
      reg.registrationStatus,
  );
  if (badge && reg.registrationStatus) {
    badge.dataset.status = reg.registrationStatus;
  }

  setText("registrationOpensValue", formatDateTime(reg.opensAt));
  setText("registrationClosesValue", formatDateTime(reg.closesAt));
  setText(
    "registrationCapacityValue",
    reg.capacity ? `${reg.capacity} Seats` : "Open",
  );
}

/* ==========================================================================
   EVENT APPLICATION COUNTER, APPLY & REQUIREMENT UPLOAD
   ========================================================================== */

function loadSavedApplications() {
  try {
    const raw = localStorage.getItem(APPLICATIONS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveApplicationsMap(map) {
  try {
    localStorage.setItem(APPLICATIONS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors in restricted browsers
  }
}

function getBaselineAppliedCount(notice) {
  const reg = notice.event?.registration || {};
  if (typeof reg.appliedCount === "number") return reg.appliedCount;

  const cap = reg.capacity || notice.event?.requiredParticipants || 30;
  const seedNum = Number(String(notice.id).replace(/\D/g, "")) || 5;

  if (reg.registrationStatus === "FULL") return cap;
  if (
    reg.registrationStatus === "CLOSED" ||
    notice.event?.eventStatus === "COMPLETED"
  ) {
    return Math.max(1, Math.min(cap, Math.round(cap * 0.85)));
  }
  if (
    notice.publication?.status === "CANCELLED" ||
    notice.event?.eventStatus === "CANCELLED"
  ) {
    return Math.max(0, seedNum % 8);
  }

  return Math.max(3, Math.min(cap - 2, Math.round(cap * 0.4) + (seedNum % 7)));
}

function getRequirementConfig(notice) {
  const reg = notice.event?.registration || {};
  if (typeof reg.requiresUpload === "boolean") {
    return {
      required: reg.requiresUpload,
      note:
        reg.requirementNote ||
        "Please upload the requested photo or supporting document before submitting.",
    };
  }

  const desc = `${notice.title} ${notice.description}`.toLowerCase();
  if (desc.includes("consent") || notice.category === "CAMP") {
    return {
      required: true,
      note: "Upload a clear photo or PDF of your signed guardian consent slip or Rover ID.",
    };
  }

  if (
    reg.required &&
    (notice.category === "TRAINING" || notice.category === "COMPETITION")
  ) {
    return {
      required: true,
      note: "Upload your Rover ID photo or required participation document (JPG, PNG, PDF).",
    };
  }

  return {
    required: false,
    note: "Attach a supporting photo or file if requested by your Subunit Leader (optional).",
  };
}

function renderApplicationSection(notice) {
  const section = document.getElementById("noticeApplicationSection");
  if (!section || !notice.event?.isEvent) return;

  section.hidden = false;

  const reg = notice.event.registration || {};
  const isCancelled =
    notice.publication?.status === "CANCELLED" ||
    notice.event.eventStatus === "CANCELLED";
  const isCompleted = notice.event.eventStatus === "COMPLETED";
  const isClosed = reg.registrationStatus === "CLOSED";
  const isFull = reg.registrationStatus === "FULL";

  const capacity = reg.capacity || notice.event.requiredParticipants || null;
  const baseApplied = getBaselineAppliedCount(notice);
  const requirement = getRequirementConfig(notice);

  const badge = document.getElementById("applicationAvailabilityBadge");
  const countEl = document.getElementById("appliedCountNumber");
  const capacityEl = document.getElementById("appliedCapacityText");
  const progressWrap = document.getElementById("applicationProgressWrap");
  const progressFill = document.getElementById("applicationProgressFill");

  const applyBtn = document.getElementById("applyToEventBtn");
  const requireBtn = document.getElementById("toggleRequirementBtn");
  const requireBadge = document.getElementById("requirementBtnBadge");

  const form = document.getElementById("applicationForm");
  const memberIdInput = document.getElementById("applicantMemberId");
  const fullNameInput = document.getElementById("applicantFullName");
  const reqBox = document.getElementById("applicationRequirementBox");
  const reqPrompt = document.getElementById("requirementPromptText");
  const fileInput = document.getElementById("applicationFileInput");
  const previewBox = document.getElementById("uploadedFilePreview");
  const photoPreview = document.getElementById("uploadedPhotoPreview");
  const fileNameEl = document.getElementById("uploadedFileName");
  const fileSizeEl = document.getElementById("uploadedFileSize");
  const removeFileBtn = document.getElementById("removeUploadedFileBtn");
  const errorBox = document.getElementById("applicationFormError");
  const cancelBtn = document.getElementById("cancelApplicationBtn");

  const submittedBanner = document.getElementById("applicationSubmittedBanner");
  const submittedMeta = document.getElementById("submittedApplicationMeta");
  const withdrawBtn = document.getElementById("withdrawApplicationBtn");

  let selectedFile = null;
  let previewObjectUrl = null;

  if (reqPrompt) reqPrompt.textContent = requirement.note;
  if (requireBadge) {
    requireBadge.textContent = requirement.required ? "Required" : "Optional";
    requireBadge.classList.toggle("required", requirement.required);
  }

  function clearSelectedFile() {
    selectedFile = null;
    if (previewObjectUrl) {
      URL.revokeObjectURL(previewObjectUrl);
      previewObjectUrl = null;
    }
    if (fileInput) fileInput.value = "";
    if (previewBox) previewBox.hidden = true;
    if (photoPreview) {
      photoPreview.hidden = true;
      photoPreview.removeAttribute("src");
    }
  }

  function showError(message) {
    if (!errorBox) return;
    errorBox.textContent = message;
    errorBox.hidden = !message;
  }

  function syncApplicationUI() {
    const savedMap = loadSavedApplications();
    const userSubmission = savedMap[notice.id] || null;
    const totalApplied = baseApplied + (userSubmission ? 1 : 0);

    if (countEl) countEl.textContent = String(totalApplied);

    if (capacity && capacityEl && progressWrap && progressFill) {
      const effectiveCap = Math.max(capacity, totalApplied);
      const remaining = Math.max(0, effectiveCap - totalApplied);
      const pct = Math.min(
        100,
        Math.round((totalApplied / effectiveCap) * 100),
      );

      capacityEl.textContent = `${effectiveCap} Capacity • ${remaining} spots left`;
      progressWrap.hidden = false;
      progressFill.style.width = `${pct}%`;
      progressFill.setAttribute("aria-valuenow", String(pct));
    } else if (capacityEl) {
      capacityEl.textContent = "Open group participation";
      if (progressWrap) progressWrap.hidden = true;
    }

    const canApply = !isCancelled && !isCompleted && !isClosed && !isFull;

    if (badge) {
      if (userSubmission) {
        badge.textContent = "Applied ✓";
        badge.dataset.status = "OPEN";
      } else if (isCancelled) {
        badge.textContent = "Cancelled";
        badge.dataset.status = "CANCELLED";
      } else if (isCompleted) {
        badge.textContent = "Completed";
        badge.dataset.status = "CLOSED";
      } else if (isFull) {
        badge.textContent = "Full";
        badge.dataset.status = "FULL";
      } else if (isClosed) {
        badge.textContent = "Closed";
        badge.dataset.status = "CLOSED";
      } else {
        badge.textContent = "Open";
        badge.dataset.status = "OPEN";
      }
    }

    if (userSubmission) {
      if (form) form.hidden = true;
      if (applyBtn) {
        applyBtn.disabled = true;
        applyBtn.textContent = "Applied ✓";
      }
      if (requireBtn) requireBtn.disabled = true;
      if (submittedBanner) submittedBanner.hidden = false;
      if (submittedMeta) {
        const fileNote = userSubmission.fileName
          ? ` • Attached: ${userSubmission.fileName}`
          : "";
        submittedMeta.textContent = `${userSubmission.fullName} (${userSubmission.memberId}) • ${formatDateTime(userSubmission.submittedAt)}${fileNote}`;
      }
    } else {
      if (submittedBanner) submittedBanner.hidden = true;
      if (applyBtn) {
        applyBtn.disabled = !canApply;
        applyBtn.textContent = canApply
          ? "Apply to Event"
          : "Applications Closed";
      }
      if (requireBtn) requireBtn.disabled = !canApply;
    }
  }

  applyBtn?.addEventListener("click", () => {
    if (!form) return;
    form.hidden = false;
    if (requirement.required && reqBox) {
      reqBox.hidden = false;
      requireBtn?.setAttribute("aria-expanded", "true");
    }
    showError("");
    memberIdInput?.focus();
  });

  requireBtn?.addEventListener("click", () => {
    if (!form || !reqBox) return;
    if (form.hidden) {
      form.hidden = false;
      reqBox.hidden = false;
      requireBtn.setAttribute("aria-expanded", "true");
    } else {
      const nextOpen = reqBox.hidden;
      reqBox.hidden = !nextOpen;
      requireBtn.setAttribute("aria-expanded", String(nextOpen));
    }
    showError("");
  });

  fileInput?.addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    showError("");

    if (!file) {
      clearSelectedFile();
      return;
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      clearSelectedFile();
      showError(
        "Selected file exceeds the 5 MB limit. Please choose a smaller file.",
      );
      return;
    }

    if (previewObjectUrl) {
      URL.revokeObjectURL(previewObjectUrl);
      previewObjectUrl = null;
    }

    selectedFile = file;
    if (fileNameEl) fileNameEl.textContent = file.name;
    if (fileSizeEl) fileSizeEl.textContent = formatFileSize(file.size);
    if (previewBox) previewBox.hidden = false;

    if (photoPreview && file.type.startsWith("image/")) {
      previewObjectUrl = URL.createObjectURL(file);
      photoPreview.src = previewObjectUrl;
      photoPreview.hidden = false;
    } else if (photoPreview) {
      photoPreview.hidden = true;
      photoPreview.removeAttribute("src");
    }
  });

  removeFileBtn?.addEventListener("click", () => {
    clearSelectedFile();
    showError("");
  });

  cancelBtn?.addEventListener("click", () => {
    if (form) form.hidden = true;
    if (reqBox) reqBox.hidden = true;
    requireBtn?.setAttribute("aria-expanded", "false");
    showError("");
  });

  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    showError("");

    const memberId = memberIdInput?.value.trim();
    const fullName = fullNameInput?.value.trim();

    if (!memberId || !fullName) {
      showError("Please enter both your Rover ID and Full Name.");
      return;
    }

    if (requirement.required && !selectedFile) {
      if (reqBox) reqBox.hidden = false;
      requireBtn?.setAttribute("aria-expanded", "true");
      showError(
        "This notice requires a photo or document upload before submitting.",
      );
      return;
    }

    const savedMap = loadSavedApplications();
    savedMap[notice.id] = {
      memberId,
      fullName,
      fileName: selectedFile ? selectedFile.name : null,
      fileSize: selectedFile ? selectedFile.size : null,
      submittedAt: new Date().toISOString(),
    };
    saveApplicationsMap(savedMap);

    clearSelectedFile();
    if (form) form.reset();
    syncApplicationUI();
  });

  withdrawBtn?.addEventListener("click", () => {
    const savedMap = loadSavedApplications();
    delete savedMap[notice.id];
    saveApplicationsMap(savedMap);
    syncApplicationUI();
  });

  syncApplicationUI();
}

/* ==========================================================================
   MEDIA & RESOURCES
   ========================================================================== */

function renderMediaGallery(notice) {
  const section = document.getElementById("noticeMediaSection");
  const grid = document.getElementById("noticeGalleryGrid");
  const gallery = notice.media?.gallery;

  if (!section || !grid || !Array.isArray(gallery) || !gallery.length) return;

  section.hidden = false;
  const fragment = document.createDocumentFragment();

  gallery.forEach((item) => {
    const src = typeof item === "string" ? item : item?.url || item?.src;
    if (!src) return;

    const img = document.createElement("img");
    img.src = src;
    img.alt = (typeof item === "object" && item.alt) || notice.title;
    img.loading = "lazy";
    img.addEventListener("error", () => img.remove());
    fragment.appendChild(img);
  });

  grid.replaceChildren(fragment);
}

function renderResources(notice) {
  const section = document.getElementById("noticeResourcesSection");
  const attBlock = document.getElementById("noticeAttachmentsBlock");
  const attList = document.getElementById("noticeAttachmentsList");
  const linkBlock = document.getElementById("noticeLinksBlock");
  const linkList = document.getElementById("noticeLinksList");

  const attachments = Array.isArray(notice.attachments)
    ? notice.attachments
    : [];
  const links = Array.isArray(notice.relatedLinks) ? notice.relatedLinks : [];

  if (!section || (!attachments.length && !links.length)) return;

  section.hidden = false;

  if (attachments.length && attBlock && attList) {
    attBlock.hidden = false;
    attList.replaceChildren(
      ...attachments.map((file) => {
        const li = document.createElement("li");
        const a = createEl(
          "a",
          "",
          typeof file === "string"
            ? file
            : file.name || file.title || "Attachment",
        );
        a.href = typeof file === "string" ? file : file.url || "#";
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        li.appendChild(a);
        return li;
      }),
    );
  }

  if (links.length && linkBlock && linkList) {
    linkBlock.hidden = false;
    linkList.replaceChildren(
      ...links.map((link) => {
        const li = document.createElement("li");
        const a = createEl(
          "a",
          "",
          typeof link === "string"
            ? link
            : link.label || link.title || link.url,
        );
        a.href = typeof link === "string" ? link : link.url || "#";
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        li.appendChild(a);
        return li;
      }),
    );
  }
}

/* ==========================================================================
   SIDEBAR: AUDIENCE, ORGANIZER, METADATA
   ========================================================================== */

function renderChipList(containerId, values, formatter) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const list = Array.isArray(values) && values.length ? values : ["ALL"];
  const wrap = createEl("div", "audience-chip-group");

  list.forEach((val) => {
    const label = formatter ? formatter(val) : String(val);
    const chip = createEl("span", "audience-chip", label);
    if (String(val).toUpperCase() === "ALL") chip.classList.add("all");
    wrap.appendChild(chip);
  });

  container.replaceChildren(wrap);
}

function renderAudience(notice) {
  const targets = notice.audience?.targets || {};
  setText(
    "audienceVisibilityValue",
    notice.audience?.visibility === "PUBLIC"
      ? "Public (All Visitors)"
      : notice.audience?.visibility,
  );

  renderChipList(
    "audienceRanksValue",
    targets.ranks,
    (val) => RANK_LABELS[val] || val,
  );
  renderChipList("audienceSubunitsValue", targets.subunits, (val) =>
    val === "ALL" ? "All Subunits" : `Subunit ${val}`,
  );
  renderChipList("audienceDepartmentsValue", targets.departments, (val) =>
    val === "ALL" ? "All Departments" : val,
  );
  renderChipList("audienceSemestersValue", targets.semesters, (val) =>
    val === "ALL" ? "All Semesters" : `${formatOrdinal(val)} Sem`,
  );
  renderChipList(
    "audienceShiftsValue",
    targets.shifts,
    (val) => SHIFT_LABELS[val] || val,
  );
}

function renderOrganizer(notice) {
  const org = notice.organizer || {};
  setText("organizerNameValue", org.name);
  setText(
    "organizerSubunitValue",
    org.subunit === "ALL" || !org.subunit
      ? "All Subunits (Group-Wide)"
      : `Subunit ${org.subunit}`,
  );

  if (org.contactPerson) {
    document.getElementById("organizerContactPersonRow").hidden = false;
    setText("organizerContactPersonValue", org.contactPerson);
  }

  if (org.contactPhone) {
    document.getElementById("organizerContactPhoneRow").hidden = false;
    setText("organizerContactPhoneValue", org.contactPhone);
  }
}

function renderMetadata(notice) {
  const meta = notice.metadata || {};
  setText("metaIdValue", notice.id);
  setText("metaCreatedByValue", meta.createdBy);
  setText("metaCreatedAtValue", formatDateTime(meta.createdAt));
  setText("metaUpdatedByValue", meta.updatedBy);
  setText("metaUpdatedAtValue", formatDateTime(notice.publication?.updatedAt));

  if (notice.publication?.expiresAt) {
    document.getElementById("metaExpiresRow").hidden = false;
    setText("metaExpiresAtValue", formatDateTime(notice.publication.expiresAt));
  }
}

/* ==========================================================================
   05. RELATED NOTICES
   ========================================================================== */

function renderRelatedNotices(current) {
  const section = document.getElementById("relatedNoticesSection");
  const grid = document.getElementById("relatedNoticesGrid");
  if (!section || !grid) return;

  const currentTags = new Set(Array.isArray(current.tags) ? current.tags : []);

  const related = noticeData
    .filter(
      (item) =>
        item.id !== current.id && item.publication?.status === "PUBLISHED",
    )
    .map((item) => {
      let score = 0;
      if (item.category === current.category) score += 3;
      if (item.type === current.type) score += 1;
      if (Array.isArray(item.tags)) {
        item.tags.forEach((tag) => {
          if (currentTags.has(tag)) score += 2;
        });
      }
      return { item, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((entry) => entry.item);

  if (!related.length) return;

  section.hidden = false;
  const fragment = document.createDocumentFragment();

  related.forEach((notice) => {
    const card = createEl("a", "related-notice-card");
    card.href = `${NOTICE_DETAILS_PAGE}?id=${encodeURIComponent(notice.id)}`;
    card.dataset.tilt = "4";

    const badge = createEl(
      "span",
      "detail-badge category",
      CATEGORY_LABELS[notice.category] || notice.category,
    );
    badge.style.alignSelf = "flex-start";

    const title = createEl("h3", "", notice.title);
    const summary = createEl("p", "", notice.summary);

    const footer = createEl("div", "related-card-footer");
    const dateLabel =
      notice.event?.isEvent && notice.event?.startDate
        ? formatDateOnly(notice.event.startDate)
        : formatDateOnly(notice.publication?.publishedAt?.slice(0, 10));
    footer.append(
      createEl("span", "", dateLabel),
      createEl("span", "", "Read →"),
    );

    card.append(badge, title, summary, footer);
    fragment.appendChild(card);
  });

  grid.replaceChildren(fragment);

  const allLink = section.querySelector(".related-all-link");
  if (allLink) allLink.href = NOTICE_BOARD_PAGE;
}

/* ==========================================================================
   MOOD EXTRAS: stamp, countdown
   ========================================================================== */

function renderMoodExtras(notice, moodKey) {
  const stamp = document.getElementById("noticeStamp");
  const stampText = {
    cancelled: "Cancelled",
    archive: "Archived",
    urgent: "Urgent",
  }[moodKey];
  if (stamp && stampText) {
    stamp.textContent = stampText;
    stamp.dataset.kind = moodKey;
    stamp.hidden = false;
  }

  const box = document.getElementById("noticeCountdown");
  const ev = notice.event;
  if (!box || !ev?.isEvent || !ev.startDate || moodKey === "cancelled") return;
  const start = new Date(`${ev.startDate}T00:00:00`);
  const end = new Date(`${ev.endDate || ev.startDate}T23:59:59`);
  const now = new Date();
  const days = Math.ceil(
    (start - new Date(now.getFullYear(), now.getMonth(), now.getDate())) /
      86400000,
  );
  let text;
  if (now > end) text = "This event has ended";
  else if (now >= start)
    text =
      days === 0 && now < new Date(`${ev.startDate}T23:59:59`)
        ? "Happening today"
        : "Happening now";
  else text = days === 1 ? "Starts tomorrow" : `Starts in ${days} days`;
  box.textContent = `◷ ${text}`;
  box.dataset.state = now > end ? "past" : days <= 2 ? "soon" : "later";
  box.hidden = false;
}

/* ==========================================================================
   RELATED NEWS
   ========================================================================== */

function renderRelatedNews(notice) {
  const section = document.getElementById("relatedNewsSection");
  const grid = document.getElementById("relatedNewsGrid");
  if (!section || !grid) return;

  const tags = new Set(notice.tags || []);
  const stories = newsData
    .filter((n) => n.status !== "DRAFT")
    .map((n) => ({
      n,
      score:
        (n.relatedNoticeId === notice.id ? 10 : 0) +
        (n.tags || []).filter((t) => tags.has(t)).length * 2,
    }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.n);
  if (!stories.length) return;

  section.hidden = false;
  grid.replaceChildren(
    ...stories.map((n) => {
      const card = createEl("a", "related-notice-card related-news-card");
      card.href = `${NEWS_DETAILS_PAGE}?id=${encodeURIComponent(n.id)}`;
      card.dataset.tilt = "4";
      const fig = createEl("div", "rn-fig");
      const img = document.createElement("img");
      img.src = n.coverImage || coverArt(n.id, n.category);
      img.alt = "";
      img.loading = "lazy";
      fig.append(img);
      const badge = createEl("span", "detail-badge category", "News");
      badge.style.alignSelf = "flex-start";
      const footer = createEl("div", "related-card-footer");
      footer.append(
        createEl("span", "", formatDateOnly(n.publishedAt.slice(0, 10))),
        createEl("span", "", "Read story →"),
      );
      card.append(
        fig,
        badge,
        createEl("h3", "", n.title),
        createEl("p", "", n.summary),
        footer,
      );
      return card;
    }),
  );
}
