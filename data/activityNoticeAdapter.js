/* ==========================================================================
   activityNoticeAdapter.js
   Single-source-of-truth adapter connecting data/noticeData.js to the
   Activity & Gallery archive.

   Guarantees:
   - Only notices with `notice.event?.isEvent === true` become calendar events.
   - Uses actual event dates (`event.startDate` / `event.endDate`), NEVER
     publication dates (`publication.publishedAt`) or registration windows.
   - Never duplicates notice dates inside activityData.js.
   - Updates to noticeData.js are immediately reflected on the Activity page.
   - Notices with no matching override in `noticeActivityOverrides` still
     appear seamlessly as scheduled events with empty media arrays.
   ========================================================================== */

import { noticeData } from "./noticeData.js";
import { BANGLADESH_SEASONS, noticeActivityOverrides } from "./activityData.js";

const ALL_SUBUNITS = ["A", "B", "C", "D", "E", "F"];

const NOTICE_CATEGORY_FALLBACK = {
  CREW_MEETING: { category: "regular-meeting", eventType: "weekly-crew-meeting" },
  TRAINING: { category: "training", eventType: "scout-skills-training" },
  COMMUNITY_SERVICE: { category: "community-service", eventType: "community-service" },
  COMPETITION: { category: "inter-group", eventType: "inter-group-competition" },
  CAMPUS: { category: "institutional-national", eventType: "campus-program" },
  DUTY: { category: "community-service", eventType: "volunteer-duty" },
  CAMP: { category: "camping-outdoor", eventType: "winter-camp" },
  GENERAL: { category: "institutional-national", eventType: "orientation" },
  EMERGENCY: { category: "community-service", eventType: "disaster-preparedness" },
  ADMINISTRATIVE: { category: "regular-meeting", eventType: "group-meeting" },
};

/**
 * Format local Date or ISO string into YYYY-MM-DD.
 */
export function toIsoDateKey(input = new Date()) {
  if (typeof input === "string" && /^\d{4}-\d{2}-\d{2}/.test(input)) {
    return input.slice(0, 10);
  }
  const d = input instanceof Date ? input : new Date(input);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * Map month (1–12) to Bangladesh six-season name.
 */
export function getSeasonForMonth(month1) {
  const m = Number(month1);
  const found = BANGLADESH_SEASONS.find((s) => s.months.includes(m));
  return found ? found.id : "Sheet";
}

/**
 * Compute dynamic event status relative to a reference date (defaults to today).
 * Preserves explicit "cancelled" and "postponed" states.
 */
export function resolveEventStatus(rawStatus, startDate, endDate, referenceDate = new Date()) {
  const todayKey = toIsoDateKey(referenceDate);
  const normalized = String(rawStatus || "").toLowerCase();

  if (normalized === "cancelled" || normalized === "canceled") return "cancelled";
  if (normalized === "postponed") return "postponed";

  const effectiveEnd = endDate && endDate >= startDate ? endDate : startDate;
  if (!startDate) return "upcoming";
  if (startDate > todayKey) return "upcoming";
  if (effectiveEnd >= todayKey) return "upcoming"; // Ongoing events treated as active/upcoming on calendar
  return "completed";
}

function inferLocationType(venue = "", fallback = "in-campus") {
  const lower = String(venue).toLowerCase();
  if (!lower) return fallback;
  if (lower.includes("dpi") || lower.includes("dhaka polytechnic") || lower.includes("campus") || lower.includes("electronics lab") || lower.includes("chemical technology")) {
    return "in-campus";
  }
  return "out-campus";
}

function resolveSubunits(notice, overrideSubunits) {
  if (Array.isArray(overrideSubunits) && overrideSubunits.length > 0) {
    return [...overrideSubunits];
  }
  const orgSubunit = notice.organizer?.subunit;
  if (orgSubunit && orgSubunit !== "ALL") return [orgSubunit];
  const targetSubunits = notice.audience?.targets?.subunits;
  if (Array.isArray(targetSubunits) && targetSubunits.length > 0 && !targetSubunits.includes("ALL")) {
    return [...targetSubunits];
  }
  return [...ALL_SUBUNITS];
}

/**
 * Return raw event notices from noticeData.js (excludes non-event announcements).
 */
export function getNoticeEventRecords(sourceNotices = noticeData) {
  return sourceNotices.filter(
    (notice) => notice?.event?.isEvent === true && Boolean(notice.event.startDate),
  );
}

/**
 * Convert a single event notice into the normalized Activity Event schema.
 * Always pulls date, time, venue, title, and cancellation state live from noticeData.
 */
export function adaptNoticeToEvent(notice, referenceDate = new Date()) {
  if (!notice?.event?.isEvent || !notice.event.startDate) return null;

  const override = noticeActivityOverrides[notice.id] || null;
  const fallbackCat = NOTICE_CATEGORY_FALLBACK[notice.category] || NOTICE_CATEGORY_FALLBACK.GENERAL;

  const startDate = notice.event.startDate;
  const rawEnd = notice.event.endDate;
  const endDate = rawEnd && rawEnd !== startDate ? rawEnd : null;

  const pubStatus = String(notice.publication?.status || "").toUpperCase();
  const rawEventStatus =
    pubStatus === "CANCELLED" ? "cancelled" : notice.event.eventStatus || "upcoming";
  const status = resolveEventStatus(rawEventStatus, startDate, endDate, referenceDate);

  const month1 = Number(startDate.slice(5, 7));
  const yearStr = startDate.slice(0, 4);
  const season = getSeasonForMonth(month1);
  const venue = notice.event.venue || "Venue TBA";
  const location = notice.event.venueDetails
    ? `${venue} — ${notice.event.venueDetails}`
    : venue;

  // Guard against showing media for upcoming or cancelled events
  const allowMedia = status === "completed";
  const media = allowMedia && Array.isArray(override?.media) ? [...override.media] : [];
  const coverMediaId =
    allowMedia && override?.coverMediaId && media.includes(override.coverMediaId)
      ? override.coverMediaId
      : media[0] || null;

  const cleanShortTitle =
    override?.shortTitle ||
    String(notice.title || "Rover Program")
      .replace(/^Cancelled:\s*/i, "")
      .split("—")[0]
      .trim()
      .slice(0, 32);

  return {
    id: override?.eventId || `EVT-N-${notice.id}`,
    slug: notice.slug || `${notice.id.toLowerCase()}-event`,
    title: notice.title,
    shortTitle: cleanShortTitle,
    description: notice.description || notice.summary || "",
    shortDescription: override?.shortDescription || notice.summary || "",
    category: override?.category || fallbackCat.category,
    eventType: override?.eventType || fallbackCat.eventType,
    eventDate: startDate,
    startTime: notice.event.startTime || null,
    endTime: notice.event.endTime || null,
    endDate,
    venue,
    location,
    locationType: override?.locationType || inferLocationType(venue),
    subunits: resolveSubunits(notice, override?.subunits),
    organizer: notice.organizer?.name || "Dhaka Polytechnic Institute Rover Scout Group",
    participants: Array.isArray(override?.participants) ? [...override.participants] : [],
    participantCount:
      override?.participantCount ?? notice.event.requiredParticipants ?? 0,
    status,
    rawNoticeStatus: notice.event.eventStatus || null,
    noticePublicationStatus: notice.publication?.status || null,
    noticePriority: notice.priority || "NORMAL",
    noticeId: notice.id,
    media,
    coverMediaId,
    isFeatured: Boolean(override?.isFeatured ?? notice.featured),
    isPublic: (notice.audience?.visibility || "PUBLIC").toUpperCase() === "PUBLIC",
    tags: [...new Set([...(override?.tags || []), ...(notice.tags || []), "notice-linked", season.toLowerCase(), yearStr])],
    season,
    isDemo: true,
    demoNote:
      override?.demoNote ||
      "Imported live from noticeData.js (no matching archive media uploaded yet).",
    source: "notice",
  };
}

/**
 * Extract all scheduled event records from noticeData.js in normalized Event shape.
 */
export function getAdaptedNoticeEvents(referenceDate = new Date(), sourceNotices = noticeData) {
  const seenIds = new Set();
  const adapted = [];

  for (const notice of getNoticeEventRecords(sourceNotices)) {
    const ev = adaptNoticeToEvent(notice, referenceDate);
    if (!ev || seenIds.has(ev.id)) continue;
    seenIds.add(ev.id);
    adapted.push(ev);
  }

  return adapted;
}
