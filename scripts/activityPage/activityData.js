/* ==========================================================================
   scripts/activityPage/activityData.js
   Page-level data facade for Activity & Gallery (activityGallary.html & year.html).

   - Reads events live from data/activityData.js + data/activityNoticeAdapter.js
     (which reads data/noticeData.js — the exact same source Notice page uses).
   - Joins visible media (hides flagged hidden/no-consent/unapproved items).
   - Resolves people[] IDs to real member names & profile links (publicProfile.html?id=).
   - Exports: eventsByYear, mediaByEvent, mediaByDate, getEvent, countsFor, eventState,
     plus shared gallery/calendar/tree/featured helpers.
   ========================================================================== */

import { members } from "../../data/memberData.js";
import { subunits } from "../../data/subUniteData.js";
import {
  BANGLADESH_SEASONS,
  ACTIVITY_CATEGORIES,
} from "../../data/activityData.js";
import { activityMedia } from "../../data/activityMediaData.js";
import {
  MONTH_NAMES,
  MONTH_SHORT,
  expandEventDates,
  formatMonthYear,
  formatReadableDate,
  getAllEvents,
  getBangladeshSeason,
  getCategoryLabel,
  getSubunitLabel,
  parseIsoDate,
} from "../../data/activityArchiveHelpers.js";
import { toIsoDateKey } from "../../data/activityNoticeAdapter.js";

export {
  BANGLADESH_SEASONS,
  ACTIVITY_CATEGORIES,
  MONTH_NAMES,
  MONTH_SHORT,
  expandEventDates,
  formatMonthYear,
  formatReadableDate,
  getBangladeshSeason,
  getCategoryLabel,
  getSubunitLabel,
  parseIsoDate,
  toIsoDateKey,
};

export const PROFILE_PAGE_URL = "publicProfile.html";
export const NOTICE_DETAIL_URL = "noticeDetails.html";
export const ACTIVITY_PAGE_URL = "activityGallary.html";
export const YEAR_PAGE_URL = "year.html";

export const TYPE_CHIPS = [
  { value: "all", label: "All" },
  { value: "crew-meeting", label: "Crew meeting" },
  { value: "in-campus", label: "In campus" },
  { value: "out-campus", label: "Out campus" },
  { value: "camp", label: "Camp" },
  { value: "community-service", label: "Community service" },
  { value: "training", label: "Training" },
];

export const YEAR_HUES = {
  2026: 150,
  2025: 197,
  2024: 244,
  2023: 291,
  2022: 338,
  2021: 25,
  2020: 72,
};

export function yearHue(year) {
  return YEAR_HUES[year] ?? ((Number(year) * 47) % 360);
}

/**
 * HTML-safe escaping for any text inserted via template strings.
 */
export function esc(value = "") {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/* ---------- Member & Subunit Indexes ---------- */
const memberMap = new Map(members.map((m) => [m.id, m]));
export const SUBUNIT_LIST = subunits.map((s) => ({
  code: s.code,
  name: s.name,
}));

export function resolveMember(memberId) {
  const m = memberMap.get(memberId);
  if (!m) return null;
  const name = m.personalInfo?.fullName || "";
  if (!name) return null;
  return {
    id: m.id,
    name,
    rank: m.roverInfo?.rank || "",
    subunit: m.roverInfo?.subunit || "",
    profileUrl: `${PROFILE_PAGE_URL}?id=${encodeURIComponent(m.id)}`,
  };
}

export function resolvePeopleForMedia(media) {
  const ids = Array.isArray(media?.people) ? media.people : [];
  const people = ids.map(resolveMember).filter(Boolean);
  const totalCount = Math.max(Number(media?.peopleCount) || 0, people.length);
  return { people, totalCount };
}

/* ---------- Consent & Visibility Filtering ---------- */
export function isMediaVisible(item) {
  if (!item || !item.id || !item.src) return false;
  if (item.hidden === true || item.isHidden === true) return false;
  if (item.consent === false) return false;
  const privacy = String(item.privacy || "public").toLowerCase();
  if (privacy === "private" || privacy === "hidden") return false;
  const approval = String(item.approvalStatus || "approved").toLowerCase();
  if (approval === "rejected" || approval === "pending" || approval === "removed") {
    return false;
  }
  return true;
}

/* ---------- Joined Snapshot Built Once Per Load ---------- */
const TODAY = new Date();
export const TODAY_KEY = toIsoDateKey(TODAY);

// Load all events dynamically (combines archive + live noticeData.js events)
const allEventsList = getAllEvents(TODAY);
const eventByIdMap = new Map(allEventsList.map((e) => [e.id, e]));

// Filter media for consent/visibility and ensure valid parent event exists
const visibleMediaList = activityMedia.filter(
  (item) => isMediaVisible(item) && eventByIdMap.has(item.eventId),
);
const visibleMediaByIdMap = new Map(visibleMediaList.map((m) => [m.id, m]));
const visibleMediaByEventMap = new Map();
for (const item of visibleMediaList) {
  if (!visibleMediaByEventMap.has(item.eventId)) {
    visibleMediaByEventMap.set(item.eventId, []);
  }
  visibleMediaByEventMap.get(item.eventId).push(item);
}

// Sort each event's media chronologically (capture time asc)
for (const list of visibleMediaByEventMap.values()) {
  list.sort((a, b) => (a.takenAt || "").localeCompare(b.takenAt || ""));
}

/* ---------- Required Public API ---------- */

/**
 * Determine event state compared with today's date:
 * Returns "upcoming" | "past" | "pastNoMedia"
 * (Cancelled events have no media and report "pastNoMedia" visually if past, or can check event.status === "cancelled".)
 */
export function eventState(event, referenceDate = TODAY) {
  if (!event?.eventDate) return "upcoming";
  const refKey = toIsoDateKey(referenceDate);
  const start = event.eventDate;
  const end = event.endDate && event.endDate >= start ? event.endDate : start;

  if (event.status === "cancelled") return "pastNoMedia";
  if (start > refKey || end >= refKey) return "upcoming";

  const attached = visibleMediaByEventMap.get(event.id) || [];
  return attached.length > 0 ? "past" : "pastNoMedia";
}

export function getAllVisibleEvents() {
  return allEventsList;
}

export function getAllVisibleMedia() {
  return visibleMediaList;
}

export function getMediaItem(mediaId) {
  return visibleMediaByIdMap.get(mediaId) || null;
}

/**
 * Get event by ID (joined with visible media count & cover object).
 */
export function getEvent(id) {
  return eventByIdMap.get(id) || null;
}

/**
 * Get all visible media items belonging to an event.
 */
export function mediaByEvent(eventId) {
  return visibleMediaByEventMap.get(eventId) || [];
}

/**
 * Get the resolved cover media object for an event (or null if none).
 */
export function getEventCover(event) {
  if (!event) return null;
  if (event.coverMediaId && visibleMediaByIdMap.has(event.coverMediaId)) {
    return visibleMediaByIdMap.get(event.coverMediaId);
  }
  const list = mediaByEvent(event.id);
  return list[0] || null;
}

/**
 * Get all events occurring in a given year (sorted newest first by default).
 */
export function eventsByYear(year, { newestFirst = true } = {}) {
  const prefix = `${Number(year)}-`;
  const list = allEventsList.filter((e) => e.eventDate?.startsWith(prefix));
  list.sort((a, b) =>
    newestFirst
      ? b.eventDate.localeCompare(a.eventDate)
      : a.eventDate.localeCompare(b.eventDate),
  );
  return list;
}

/**
 * Get all visible media associated with events happening on a given YYYY-MM-DD date.
 */
export function mediaByDate(dateStr) {
  const key = toIsoDateKey(dateStr);
  const items = [];
  const seen = new Set();
  for (const ev of allEventsList) {
    if (!expandEventDates(ev).includes(key)) continue;
    for (const m of mediaByEvent(ev.id)) {
      if (!seen.has(m.id)) {
        seen.add(m.id);
        items.push(m);
      }
    }
  }
  return items;
}

/**
 * Return all distinct years that have at least one event (newest first).
 */
export function getYearsWithEvents() {
  const years = new Set();
  for (const ev of allEventsList) {
    const y = Number(ev.eventDate?.slice(0, 4));
    if (y) years.add(y);
  }
  return [...years].sort((a, b) => b - a);
}

/**
 * Return all distinct years that have at least one visible media item (newest first).
 */
export function getYearsWithMedia() {
  const years = new Set();
  for (const m of visibleMediaList) {
    const ev = eventByIdMap.get(m.eventId);
    const y = Number((ev?.eventDate || m.takenAt)?.slice(0, 4));
    if (y) years.add(y);
  }
  return [...years].sort((a, b) => b - a);
}

/**
 * Compute aggregate counts for a given year.
 */
export function countsFor(year) {
  const yEvents = eventsByYear(year);
  const mediaSet = new Set();
  const subunitSet = new Set();
  const seasonCounts = {};
  for (const s of BANGLADESH_SEASONS) seasonCounts[s.id] = 0;

  let photos = 0;
  let videos = 0;
  let upcoming = 0;
  let past = 0;
  let pastNoMedia = 0;

  for (const ev of yEvents) {
    const st = eventState(ev);
    if (st === "upcoming") upcoming += 1;
    else if (st === "past") past += 1;
    else pastNoMedia += 1;

    const m = Number(ev.eventDate.slice(5, 7));
    const season = getBangladeshSeason(m);
    seasonCounts[season] = (seasonCounts[season] || 0) + 1;

    for (const su of ev.subunits || []) {
      if (su && su !== "ALL") subunitSet.add(su);
    }

    for (const item of mediaByEvent(ev.id)) {
      if (mediaSet.has(item.id)) continue;
      mediaSet.add(item.id);
      if (item.type === "video") videos += 1;
      else photos += 1;
    }
  }

  return {
    year: Number(year),
    events: yEvents.length,
    media: photos + videos,
    photos,
    videos,
    upcoming,
    past,
    pastNoMedia,
    subunits: subunitSet.size,
    seasonCounts,
  };
}

/**
 * Global hero statistics computed from live joined data.
 */
export function getHeroCounts() {
  const years = getYearsWithEvents();
  let upcoming = 0;
  for (const ev of allEventsList) {
    if (eventState(ev) === "upcoming") upcoming += 1;
  }
  return {
    years: years.length,
    events: allEventsList.length,
    media: visibleMediaList.length,
    upcoming,
  };
}

/**
 * Featured events (max 5) with valid cover media.
 */
export function getFeaturedBentoEvents(limit = 5) {
  return allEventsList
    .filter((ev) => ev.isFeatured && getEventCover(ev))
    .sort((a, b) => b.eventDate.localeCompare(a.eventDate))
    .slice(0, limit);
}

/**
 * Exact month-day match in earlier years only. Returns empty array if none.
 */
export function getOnThisDayStrict(referenceDate = TODAY, limit = 4) {
  const refKey = toIsoDateKey(referenceDate);
  const currentYear = Number(refKey.slice(0, 4));
  const mmdd = refKey.slice(5, 10);

  return allEventsList
    .filter((ev) => {
      const y = Number(ev.eventDate?.slice(0, 4));
      return y > 0 && y < currentYear && ev.eventDate.slice(5, 10) === mmdd && getEventCover(ev);
    })
    .sort((a, b) => b.eventDate.localeCompare(a.eventDate))
    .slice(0, limit);
}

/**
 * Build normalized month calendar grid (marks ONLY event days / multi-day spans).
 */
export function buildMonthCalendar(year, month1) {
  const y = Number(year);
  const m = Number(month1);
  const monthPrefix = `${y}-${String(m).padStart(2, "0")}-`;
  const daysInMonth = new Date(y, m, 0).getDate();
  const firstDow = new Date(y, m - 1, 1).getDay();

  const dayEventsMap = new Map();
  const monthEvents = [];

  for (const ev of allEventsList) {
    const dates = expandEventDates(ev);
    let inMonth = false;
    for (const dKey of dates) {
      if (dKey.startsWith(monthPrefix)) {
        inMonth = true;
        if (!dayEventsMap.has(dKey)) dayEventsMap.set(dKey, []);
        dayEventsMap.get(dKey).push(ev);
      }
    }
    if (inMonth) monthEvents.push(ev);
  }

  monthEvents.sort((a, b) => a.eventDate.localeCompare(b.eventDate));

  const days = [];
  for (let day = 1; day <= daysInMonth; day++) {
    const dateKey = `${monthPrefix}${String(day).padStart(2, "0")}`;
    const events = dayEventsMap.get(dateKey) || [];
    const seenMedia = new Set();
    let hasUpcoming = false;
    let hasPast = false;
    let hasPastNoMedia = false;

    for (const ev of events) {
      const st = eventState(ev);
      if (st === "upcoming") hasUpcoming = true;
      else if (st === "past") hasPast = true;
      else hasPastNoMedia = true;
      for (const item of mediaByEvent(ev.id)) seenMedia.add(item.id);
    }

    const primaryEvent = events.find((e) => getEventCover(e)) || events[0] || null;
    const primaryCover = primaryEvent ? getEventCover(primaryEvent) : null;

    days.push({
      day,
      dateKey,
      isToday: dateKey === TODAY_KEY,
      events,
      mediaCount: seenMedia.size,
      hasUpcoming,
      hasPast,
      hasPastNoMedia,
      primaryEvent,
      primaryCover,
    });
  }

  return {
    year: y,
    month: m,
    monthName: MONTH_NAMES[m - 1],
    monthShort: MONTH_SHORT[m - 1],
    firstDow,
    daysInMonth,
    monthEvents,
    days,
  };
}

/**
 * Year heat-strip data (one entry per calendar day, based on media count).
 */
export function buildYearHeatmap(year) {
  const y = Number(year);
  const start = new Date(y, 0, 1);
  const end = new Date(y, 11, 31);
  const countMap = new Map();

  for (const ev of allEventsList) {
    const mediaLen = mediaByEvent(ev.id).length;
    if (mediaLen === 0) continue;
    for (const dKey of expandEventDates(ev)) {
      if (dKey.startsWith(`${y}-`)) {
        countMap.set(dKey, (countMap.get(dKey) || 0) + mediaLen);
      }
    }
  }

  const cells = [];
  const cur = new Date(start);
  while (cur <= end) {
    const dateKey = toIsoDateKey(cur);
    const count = countMap.get(dateKey) || 0;
    const level = count === 0 ? 0 : count <= 5 ? 1 : count <= 10 ? 2 : count <= 18 ? 3 : 4;
    cells.push({ dateKey, count, level });
    cur.setDate(cur.getDate() + 1);
  }
  return cells;
}

/**
 * Filter & sort visible media for the Gallery and Year pages.
 */
export function filterGalleryMedia({
  year = "all",
  month = "all",
  subunit = "all",
  type = "all",
  eventId = "",
  sort = "newest",
} = {}) {
  const list = visibleMediaList.filter((item) => {
    const ev = eventByIdMap.get(item.eventId);
    if (!ev) return false;

    if (eventId && ev.id !== eventId) return false;
    if (year !== "all" && !ev.eventDate.startsWith(`${year}-`)) return false;
    if (month !== "all") {
      const mPad = String(Number(month)).padStart(2, "0");
      if (ev.eventDate.slice(5, 7) !== mPad) return false;
    }
    if (subunit !== "all") {
      const code = String(subunit).toUpperCase().replace("CREW ", "").replace("SUBUNIT ", "").trim();
      const inMedia = Array.isArray(item.subunitsPresent) && item.subunitsPresent.includes(code);
      const inEvent = Array.isArray(ev.subunits) && (ev.subunits.includes(code) || ev.subunits.includes("ALL"));
      if (!inMedia && !inEvent) return false;
    }
    if (type !== "all") {
      const t = String(type).toLowerCase();
      if (t === "in-campus" && ev.locationType !== "in-campus") return false;
      else if (t === "out-campus" && ev.locationType !== "out-campus") return false;
      else if (t === "crew-meeting" && ev.category !== "regular-meeting") return false;
      else if (t === "camp" && ev.category !== "camping-outdoor") return false;
      else if (t === "community-service" && ev.category !== "community-service") return false;
      else if (t === "training" && ev.category !== "training") return false;
    }
    return true;
  });

  if (sort === "oldest") {
    list.sort((a, b) => (a.takenAt || "").localeCompare(b.takenAt || ""));
  } else if (sort === "most-media") {
    list.sort((a, b) => {
      const ea = mediaByEvent(a.eventId).length;
      const eb = mediaByEvent(b.eventId).length;
      if (eb !== ea) return eb - ea;
      return (b.takenAt || "").localeCompare(a.takenAt || "");
    });
  } else {
    list.sort((a, b) => (b.takenAt || "").localeCompare(a.takenAt || ""));
  }

  return list;
}

/**
 * Format event's subunit label cleanly.
 */
export function formatEventSubunits(event) {
  if (!event?.subunits || event.subunits.length === 0) return "";
  if (event.subunits.length >= 6 || event.subunits.includes("ALL")) return "All subunits";
  return event.subunits.map((c) => getSubunitLabel(c)).join(", ");
}

/**
 * Build ICS calendar file content for an event.
 */
export function buildEventIcs(event) {
  if (!event?.eventDate) return "";
  const compact = (d) => d.replace(/-/g, "");
  const startTime = (event.startTime || "09:00").replace(":", "");
  const endTime = (event.endTime || "11:00").replace(":", "");
  const endDate = event.endDate || event.eventDate;
  const escIcs = (s) => String(s || "").replace(/[\\,;]/g, "\\$&").replace(/\n/g, "\\n");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//DGPIRS Rover Scout Hub//Activity Calendar//EN",
    "BEGIN:VEVENT",
    `UID:${event.id}@dgpirs-hub.local`,
    `DTSTART:${compact(event.eventDate)}T${startTime}00`,
    `DTEND:${compact(endDate)}T${endTime}00`,
    `SUMMARY:${escIcs(event.title)}`,
    `LOCATION:${escIcs(event.location || event.venue || "")}`,
    `DESCRIPTION:${escIcs(event.shortDescription || event.description || "")}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
