/* ==========================================================================
   activityArchiveHelpers.js
   Complete query, calendar, filtering, statistics, and metadata resolution API
   for the DGPIRS 7-Year Activity & Gallery archive (2020–2026).

   Combines:
   - Historical & upcoming demo events from `activityData.js`
   - Live notice-derived scheduled events from `activityNoticeAdapter.js`
   - Normalized media collection from `activityMediaData.js`
   - Live member records from `memberData.js`
   - Subunit metadata from `subUniteData.js`
   ========================================================================== */

import { members } from "./memberData.js";
import { subunits } from "./subUniteData.js";
import { noticeData } from "./noticeData.js";
import {
  ACTIVITY_CATEGORIES,
  ACTIVITY_YEARS,
  BANGLADESH_SEASONS,
  activityEvents,
} from "./activityData.js";
import { activityMedia } from "./activityMediaData.js";
import {
  getAdaptedNoticeEvents,
  getNoticeEventRecords,
  getSeasonForMonth,
  resolveEventStatus,
  toIsoDateKey,
} from "./activityNoticeAdapter.js";

/* ---------- Lookup Indexes (O(1) access) ---------- */
const mediaByIdMap = new Map(activityMedia.map((m) => [m.id, m]));
const mediaByEventMap = new Map();
for (const item of activityMedia) {
  if (!mediaByEventMap.has(item.eventId)) mediaByEventMap.set(item.eventId, []);
  mediaByEventMap.get(item.eventId).push(item);
}
const memberByIdMap = new Map(members.map((m) => [m.id, m]));
const subunitByCodeMap = new Map(subunits.map((s) => [s.code, s]));

export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
export const MONTH_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/* ---------- Date Utilities ---------- */
export function parseIsoDate(dateStr) {
  if (!dateStr || typeof dateStr !== "string") return null;
  const m = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

export function formatReadableDate(dateStr, includeWeekday = false) {
  const dt = parseIsoDate(dateStr);
  if (!dt) return "";
  return new Intl.DateTimeFormat("en-GB", {
    ...(includeWeekday ? { weekday: "long" } : {}),
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(dt);
}

export function formatMonthYear(dateStr) {
  const dt = parseIsoDate(dateStr);
  if (!dt) return "";
  return `${MONTH_SHORT[dt.getMonth()]} ${dt.getFullYear()}`;
}

export function addDaysIso(dateStr, deltaDays) {
  const dt = parseIsoDate(dateStr);
  if (!dt) return dateStr;
  dt.setDate(dt.getDate() + deltaDays);
  return toIsoDateKey(dt);
}

/**
 * Expand single-day or multi-day event into its active event date keys (YYYY-MM-DD).
 * Never uses publication dates or registration windows.
 */
export function expandEventDates(event) {
  if (!event?.eventDate) return [];
  const start = event.eventDate;
  const end = event.endDate && event.endDate >= start ? event.endDate : start;
  const out = [];
  let cursor = start;
  let guard = 0;
  while (cursor <= end && guard < 31) {
    out.push(cursor);
    cursor = addDaysIso(cursor, 1);
    guard += 1;
  }
  return out;
}

export function getBangladeshSeason(month1) {
  return getSeasonForMonth(month1);
}

export function getEffectiveEventStatus(event, referenceDate = new Date()) {
  if (!event) return "completed";
  return resolveEventStatus(event.status, event.eventDate, event.endDate, referenceDate);
}

export function isEventPast(event, referenceDate = new Date()) {
  const todayKey = toIsoDateKey(referenceDate);
  const end = event?.endDate && event.endDate >= event.eventDate ? event.endDate : event?.eventDate;
  return Boolean(end && end < todayKey);
}

/* ---------- Core Merged Event Retrieval ---------- */
/**
 * Combine historical/upcoming demo events with live notice-derived events.
 * Notice-derived events always read authoritative dates directly from noticeData.js.
 */
export function getAllEvents(referenceDate = new Date()) {
  const noticeEvents = getAdaptedNoticeEvents(referenceDate);
  const noticeIds = new Set(noticeEvents.map((e) => e.noticeId).filter(Boolean));
  const seenEventIds = new Set(noticeEvents.map((e) => e.id));

  const merged = [...noticeEvents];

  for (const raw of activityEvents) {
    // Prevent duplicate entries if a noticeId ever appeared in both collections
    if (raw.noticeId && noticeIds.has(raw.noticeId)) continue;
    if (seenEventIds.has(raw.id)) continue;

    const status = resolveEventStatus(raw.status, raw.eventDate, raw.endDate, referenceDate);
    const allowMedia = status === "completed";
    const media = allowMedia && Array.isArray(raw.media) ? [...raw.media] : [];
    const coverMediaId =
      allowMedia && raw.coverMediaId && media.includes(raw.coverMediaId)
        ? raw.coverMediaId
        : media[0] || null;

    seenEventIds.add(raw.id);
    merged.push({
      ...raw,
      status,
      media,
      coverMediaId,
    });
  }

  merged.sort(
    (a, b) =>
      (a.eventDate || "").localeCompare(b.eventDate || "") ||
      (a.startTime || "").localeCompare(b.startTime || "") ||
      a.id.localeCompare(b.id),
  );
  return merged;
}

export function getAvailableYears(referenceDate = new Date()) {
  const years = new Set(ACTIVITY_YEARS);
  for (const ev of getAllEvents(referenceDate)) {
    const y = Number(ev.eventDate?.slice(0, 4));
    if (y) years.add(y);
  }
  return [...years].sort((a, b) => b - a);
}

export function getEventsByYear(year, referenceDate = new Date()) {
  const prefix = `${Number(year)}-`;
  return getAllEvents(referenceDate).filter((e) => e.eventDate?.startsWith(prefix));
}

export function getEventsByMonth(year, month1, referenceDate = new Date()) {
  const prefix = `${Number(year)}-${String(Number(month1)).padStart(2, "0")}-`;
  return getAllEvents(referenceDate).filter((e) => e.eventDate?.startsWith(prefix));
}

export function getEventsByDate(dateStr, referenceDate = new Date()) {
  const target = toIsoDateKey(dateStr);
  return getAllEvents(referenceDate).filter((ev) => expandEventDates(ev).includes(target));
}

export function getEventById(eventId, referenceDate = new Date()) {
  return getAllEvents(referenceDate).find((e) => e.id === eventId) || null;
}

export function getEventByNoticeId(noticeId, referenceDate = new Date()) {
  return getAllEvents(referenceDate).find((e) => e.noticeId === noticeId) || null;
}

export function getEventsBySubunit(subunitCode, referenceDate = new Date()) {
  const normalized = String(subunitCode || "").toUpperCase().replace("DPI-SU-", "").trim();
  if (!normalized || normalized === "ALL") return getAllEvents(referenceDate);
  return getAllEvents(referenceDate).filter((ev) =>
    Array.isArray(ev.subunits) &&
    (ev.subunits.includes(normalized) || ev.subunits.includes("ALL")),
  );
}

export function getEventsByCategory(category, referenceDate = new Date()) {
  const norm = String(category || "").toLowerCase().trim();
  if (!norm || norm === "all") return getAllEvents(referenceDate);
  return getAllEvents(referenceDate).filter((ev) => ev.category === norm);
}

export function getFeaturedEvents(referenceDate = new Date()) {
  return getAllEvents(referenceDate)
    .filter((ev) => ev.isFeatured && ev.coverMediaId)
    .sort((a, b) => b.eventDate.localeCompare(a.eventDate));
}

export function getUpcomingEvents(referenceDate = new Date()) {
  const todayKey = toIsoDateKey(referenceDate);
  return getAllEvents(referenceDate).filter((ev) => {
    if (ev.status === "cancelled" || ev.status === "postponed") return false;
    const end = ev.endDate && ev.endDate >= ev.eventDate ? ev.endDate : ev.eventDate;
    return end >= todayKey;
  });
}

export function getPastEvents(referenceDate = new Date()) {
  return getAllEvents(referenceDate).filter((ev) => isEventPast(ev, referenceDate));
}

export function getEventsWithNoMedia(referenceDate = new Date()) {
  return getAllEvents(referenceDate).filter(
    (ev) => ev.status !== "cancelled" && (!ev.media || ev.media.length === 0),
  );
}

/* ---------- Media Retrieval ---------- */
export function getAllMedia() {
  return activityMedia;
}

export function getMediaById(mediaId) {
  return mediaByIdMap.get(mediaId) || null;
}

export function getMediaByEvent(eventId) {
  return mediaByEventMap.get(eventId) || [];
}

export function getMediaByYear(year) {
  const prefix = `${Number(year)}-`;
  return activityMedia.filter((m) => m.takenAt?.startsWith(prefix));
}

export function getMediaByMonth(year, month1) {
  const prefix = `${Number(year)}-${String(Number(month1)).padStart(2, "0")}-`;
  return activityMedia.filter((m) => m.takenAt?.startsWith(prefix));
}

export function getMediaByDate(dateStr) {
  const target = toIsoDateKey(dateStr);
  const eventsOnDay = getEventsByDate(target);
  const ids = new Set();
  for (const ev of eventsOnDay) {
    for (const id of ev.media || []) ids.add(id);
  }
  return [...ids].map((id) => getMediaById(id)).filter(Boolean);
}

export function getMediaByPerson(memberId) {
  if (!memberId) return [];
  return activityMedia.filter((m) => Array.isArray(m.people) && m.people.includes(memberId));
}

export function getFeaturedMedia() {
  return activityMedia
    .filter((m) => m.isFeatured)
    .sort((a, b) => (b.takenAt || "").localeCompare(a.takenAt || ""));
}

/* ---------- Normalized Year -> Month -> Events -> Media IDs Tree ---------- */
export function getArchiveTree(referenceDate = new Date()) {
  const years = getAvailableYears(referenceDate);
  const allEvents = getAllEvents(referenceDate);

  return years.map((year) => {
    const yearEvents = allEvents.filter((e) => e.eventDate.startsWith(`${year}-`));
    const months = [];
    for (let m = 1; m <= 12; m++) {
      const prefix = `${year}-${String(m).padStart(2, "0")}-`;
      const monthEvents = yearEvents.filter((e) => e.eventDate.startsWith(prefix));
      months.push({
        month: m,
        name: MONTH_NAMES[m - 1],
        shortName: MONTH_SHORT[m - 1],
        season: getBangladeshSeason(m),
        eventCount: monthEvents.length,
        mediaCount: monthEvents.reduce((acc, ev) => acc + (ev.media?.length || 0), 0),
        events: monthEvents.map((ev) => ({
          id: ev.id,
          title: ev.title,
          shortTitle: ev.shortTitle,
          eventDate: ev.eventDate,
          status: ev.status,
          coverMediaId: ev.coverMediaId,
          mediaIds: [...(ev.media || [])],
        })),
      });
    }
    return {
      year,
      eventCount: yearEvents.length,
      mediaCount: yearEvents.reduce((acc, ev) => acc + (ev.media?.length || 0), 0),
      months,
    };
  });
}

/* ---------- Statistics ---------- */
export function getYearArchiveStats(year, referenceDate = new Date()) {
  const events = getEventsByYear(year, referenceDate);
  const mediaIds = new Set();
  const subunitSet = new Set();
  const seasonCounts = {};
  for (const s of BANGLADESH_SEASONS) seasonCounts[s.id] = 0;

  let photos = 0;
  let videos = 0;
  let completed = 0;
  let upcoming = 0;
  let cancelled = 0;
  let withoutMedia = 0;

  for (const ev of events) {
    if (ev.status === "completed") completed++;
    else if (ev.status === "upcoming") upcoming++;
    else if (ev.status === "cancelled") cancelled++;
    if (ev.status !== "cancelled" && (!ev.media || ev.media.length === 0)) withoutMedia++;

    const season = ev.season || getBangladeshSeason(Number(ev.eventDate.slice(5, 7)));
    seasonCounts[season] = (seasonCounts[season] || 0) + 1;

    for (const su of ev.subunits || []) {
      if (su !== "ALL") subunitSet.add(su);
    }
    for (const mid of ev.media || []) {
      if (mediaIds.has(mid)) continue;
      mediaIds.add(mid);
      const item = getMediaById(mid);
      if (item?.type === "video") videos++;
      else if (item?.type === "photo") photos++;
    }
  }

  return {
    year: Number(year),
    totalEvents: events.length,
    completedEvents: completed,
    upcomingEvents: upcoming,
    cancelledEvents: cancelled,
    eventsWithoutMedia: withoutMedia,
    totalMedia: photos + videos,
    totalPhotos: photos,
    totalVideos: videos,
    subunitCount: subunitSet.size,
    subunitsActive: [...subunitSet].sort(),
    seasonCounts,
  };
}

export function getActivityArchiveStats(referenceDate = new Date()) {
  const years = getAvailableYears(referenceDate);
  const allEvents = getAllEvents(referenceDate);
  const photos = activityMedia.filter((m) => m.type === "photo").length;
  const videos = activityMedia.filter((m) => m.type === "video").length;
  const upcoming = getUpcomingEvents(referenceDate).length;
  const past = getPastEvents(referenceDate).length;
  const noMedia = getEventsWithNoMedia(referenceDate).length;
  const noticeLinked = allEvents.filter((e) => Boolean(e.noticeId)).length;

  const byCategory = {};
  for (const cat of ACTIVITY_CATEGORIES) byCategory[cat.id] = 0;
  for (const ev of allEvents) {
    byCategory[ev.category] = (byCategory[ev.category] || 0) + 1;
  }

  return {
    totalYears: years.length,
    years,
    totalMonths: years.length * 12,
    totalEvents: allEvents.length,
    pastEvents: past,
    upcomingEvents: upcoming,
    cancelledEvents: allEvents.filter((e) => e.status === "cancelled").length,
    eventsWithoutMedia: noMedia,
    noticeLinkedEvents: noticeLinked,
    demoOnlyEvents: allEvents.length - noticeLinked,
    totalMedia: activityMedia.length,
    totalPhotos: photos,
    totalVideos: videos,
    byCategory,
    yearBreakdown: years.map((y) => getYearArchiveStats(y, referenceDate)),
  };
}

/* ---------- Calendar & Heatmap Helpers ---------- */
export function getCalendarMonthData(year, month1, referenceDate = new Date()) {
  const todayKey = toIsoDateKey(referenceDate);
  const y = Number(year);
  const m = Number(month1);
  const daysInMonth = new Date(y, m, 0).getDate();
  const firstDow = new Date(y, m - 1, 1).getDay();

  // Build map using ALL events (handles multi-day events spanning into this month)
  const dayMap = new Map();
  const monthPrefix = `${y}-${String(m).padStart(2, "0")}-`;
  const monthEvents = [];

  for (const ev of getAllEvents(referenceDate)) {
    const dates = expandEventDates(ev);
    let touchesMonth = false;
    for (const dKey of dates) {
      if (dKey.startsWith(monthPrefix)) {
        touchesMonth = true;
        if (!dayMap.has(dKey)) dayMap.set(dKey, []);
        dayMap.get(dKey).push(ev);
      }
    }
    if (touchesMonth) monthEvents.push(ev);
  }

  const days = [];
  for (let day = 1; day <= daysInMonth; day++) {
    const dateKey = `${monthPrefix}${String(day).padStart(2, "0")}`;
    const events = dayMap.get(dateKey) || [];
    const mediaIds = new Set();
    let hasUpcoming = false;
    let hasPastWithMedia = false;
    let hasPastNoMedia = false;
    let hasCancelled = false;

    for (const ev of events) {
      for (const mid of ev.media || []) mediaIds.add(mid);
      if (ev.status === "cancelled") {
        hasCancelled = true;
      } else if (ev.status === "upcoming") {
        hasUpcoming = true;
      } else if (ev.media && ev.media.length > 0) {
        hasPastWithMedia = true;
      } else {
        hasPastNoMedia = true;
      }
    }

    const primaryEvent = events.find((e) => e.coverMediaId) || events[0] || null;
    const thumbMedia = primaryEvent?.coverMediaId ? getMediaById(primaryEvent.coverMediaId) : null;

    days.push({
      day,
      dateKey,
      isToday: dateKey === todayKey,
      events,
      mediaCount: mediaIds.size,
      hasUpcoming,
      hasPastWithMedia,
      hasPastNoMedia,
      hasCancelled,
      primaryEvent,
      thumbSrc: thumbMedia?.thumbnail || null,
    });
  }

  return {
    year: y,
    month: m,
    monthName: MONTH_NAMES[m - 1],
    firstDow,
    daysInMonth,
    monthEvents,
    days,
  };
}

export function getYearHeatmapData(year, referenceDate = new Date()) {
  const y = Number(year);
  const start = new Date(y, 0, 1);
  const end = new Date(y, 11, 31);
  const dayCounts = new Map();

  for (const ev of getAllEvents(referenceDate)) {
    const count = ev.media?.length || (ev.status === "upcoming" ? 1 : 0);
    if (count === 0) continue;
    for (const dKey of expandEventDates(ev)) {
      if (dKey.startsWith(`${y}-`)) {
        dayCounts.set(dKey, (dayCounts.get(dKey) || 0) + count);
      }
    }
  }

  const cells = [];
  const cur = new Date(start);
  while (cur <= end) {
    const dateKey = toIsoDateKey(cur);
    const count = dayCounts.get(dateKey) || 0;
    const level =
      count === 0 ? 0 : count <= 5 ? 1 : count <= 10 ? 2 : count <= 18 ? 3 : 4;
    cells.push({ dateKey, count, level });
    cur.setDate(cur.getDate() + 1);
  }
  return cells;
}

/* ---------- On This Day ---------- */
export function getOnThisDayEvents(referenceDate = new Date(), limit = 4) {
  const todayKey = toIsoDateKey(referenceDate);
  const currentYear = Number(todayKey.slice(0, 4));
  const mmdd = todayKey.slice(5, 10);

  const exact = getAllEvents(referenceDate)
    .filter(
      (ev) =>
        Number(ev.eventDate.slice(0, 4)) < currentYear &&
        ev.eventDate.slice(5, 10) === mmdd &&
        ev.coverMediaId,
    )
    .sort((a, b) => b.eventDate.localeCompare(a.eventDate));

  if (exact.length >= limit) {
    return { isExact: true, label: formatReadableDate(todayKey).replace(/\s+\d{4}$/, ""), events: exact.slice(0, limit) };
  }

  // Fallback: same month in earlier years if fewer than 4 exact day hits
  const mm = todayKey.slice(5, 7);
  const extras = getAllEvents(referenceDate)
    .filter(
      (ev) =>
        Number(ev.eventDate.slice(0, 4)) < currentYear &&
        ev.eventDate.slice(5, 7) === mm &&
        ev.coverMediaId &&
        !exact.some((x) => x.id === ev.id),
    )
    .sort((a, b) => b.eventDate.localeCompare(a.eventDate));

  return {
    isExact: exact.length > 0,
    label: formatReadableDate(todayKey).replace(/\s+\d{4}$/, ""),
    events: [...exact, ...extras].slice(0, limit),
  };
}

/* ---------- Gallery Filtering & Sorting ---------- */
export function filterMedia(filters = {}, referenceDate = new Date()) {
  const {
    year = "all",
    month = "all",
    subunit = "all",
    chip = "all",
    category = "all",
    sort = "newest",
  } = filters;

  const eventMap = new Map(getAllEvents(referenceDate).map((e) => [e.id, e]));

  const filtered = activityMedia.filter((item) => {
    const ev = eventMap.get(item.eventId);
    if (!ev) return false;

    if (year !== "all" && !ev.eventDate.startsWith(`${year}-`)) return false;
    if (month !== "all") {
      const mPad = String(Number(month)).padStart(2, "0");
      if (ev.eventDate.slice(5, 7) !== mPad) return false;
    }
    if (subunit !== "all") {
      const sNorm = String(subunit).toUpperCase().replace("CREW ", "").replace("SUBUNIT ", "").trim();
      const inMedia = Array.isArray(item.subunitsPresent) && item.subunitsPresent.includes(sNorm);
      const inEvent = Array.isArray(ev.subunits) && (ev.subunits.includes(sNorm) || ev.subunits.includes("ALL"));
      if (!inMedia && !inEvent) return false;
    }
    if (category !== "all" && ev.category !== category) return false;

    if (chip !== "all") {
      const c = String(chip).toLowerCase();
      if (c === "in campus" && ev.locationType !== "in-campus") return false;
      else if (c === "out campus" && ev.locationType !== "out-campus") return false;
      else if (c === "crew meeting" && ev.category !== "regular-meeting") return false;
      else if (c === "camp" && ev.category !== "camping-outdoor") return false;
      else if (c === "community service" && ev.category !== "community-service") return false;
      else if (c === "training" && ev.category !== "training") return false;
    }

    return true;
  });

  if (sort === "oldest") {
    filtered.sort((a, b) => (a.takenAt || "").localeCompare(b.takenAt || ""));
  } else if (sort === "most-media") {
    filtered.sort((a, b) => {
      const ea = eventMap.get(a.eventId)?.media?.length || 0;
      const eb = eventMap.get(b.eventId)?.media?.length || 0;
      if (eb !== ea) return eb - ea;
      return (b.takenAt || "").localeCompare(a.takenAt || "");
    });
  } else {
    filtered.sort((a, b) => (b.takenAt || "").localeCompare(a.takenAt || ""));
  }

  return filtered;
}

/* ---------- Member & Subunit Resolution Helpers ---------- */
export function resolveMemberSummary(memberId) {
  const m = memberByIdMap.get(memberId);
  if (!m) return null;
  return {
    id: m.id,
    name: m.personalInfo?.fullName || m.id,
    nickname: m.personalInfo?.nickname || m.personalInfo?.fullName?.split(" ")[0] || m.id,
    rank: m.roverInfo?.rank || "",
    subunit: m.roverInfo?.subunit || "",
    profileImage: m.roverInfo?.profileImage || null,
  };
}

export function resolvePeopleChips(media, maxVisible = 3) {
  const ids = Array.isArray(media?.people) ? media.people : [];
  const resolved = ids.map(resolveMemberSummary).filter(Boolean);
  const totalCount = Math.max(media?.peopleCount || 0, resolved.length);
  const visible = resolved.slice(0, maxVisible);
  const remaining = Math.max(0, totalCount - visible.length);
  return { visible, remaining, totalCount, allResolved: resolved };
}

export function getSubunitLabel(code) {
  if (!code || code === "ALL") return "All subunits";
  const su = subunitByCodeMap.get(String(code).toUpperCase());
  return su ? su.name : `Subunit ${code}`;
}

export function getCategoryLabel(categoryId) {
  const found = ACTIVITY_CATEGORIES.find((c) => c.id === categoryId);
  return found ? found.label : categoryId;
}

export function getAdjacentMedia(mediaId, scopeList = activityMedia) {
  const idx = scopeList.findIndex((m) => m.id === mediaId);
  if (idx === -1 || scopeList.length === 0) return { prev: null, next: null, index: -1 };
  const prev = scopeList[(idx - 1 + scopeList.length) % scopeList.length];
  const next = scopeList[(idx + 1) % scopeList.length];
  return { prev, next, index: idx };
}

/* ---------- Notice Calendar Sync Verification Helper ---------- */
export function getNoticeCalendarSyncReport(referenceDate = new Date()) {
  const noticeEvents = getNoticeEventRecords(noticeData);
  const activityByNotice = new Map(
    getAllEvents(referenceDate)
      .filter((e) => e.noticeId)
      .map((e) => [e.noticeId, e]),
  );

  const mismatches = [];
  const missing = [];

  for (const n of noticeEvents) {
    const linked = activityByNotice.get(n.id);
    if (!linked) {
      missing.push(n.id);
      continue;
    }
    const nEnd = n.event.endDate && n.event.endDate !== n.event.startDate ? n.event.endDate : null;
    if (linked.eventDate !== n.event.startDate || linked.endDate !== nEnd) {
      mismatches.push({
        noticeId: n.id,
        noticeDates: [n.event.startDate, nEnd],
        activityDates: [linked.eventDate, linked.endDate],
      });
    }
  }

  return {
    totalNoticeEvents: noticeEvents.length,
    totalLinkedInActivity: activityByNotice.size,
    missing,
    mismatches,
    inSync: missing.length === 0 && mismatches.length === 0,
  };
}

/* ---------- ICS Export Helper for Upcoming Events ---------- */
export function buildEventIcsContent(event) {
  if (!event?.eventDate) return "";
  const compactDate = (d) => d.replace(/-/g, "");
  const startTime = (event.startTime || "09:00").replace(":", "");
  const endTime = (event.endTime || "11:00").replace(":", "");
  const endDate = event.endDate || event.eventDate;
  const esc = (s) => String(s || "").replace(/[\\,;]/g, "\\$&").replace(/\n/g, "\\n");

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//DGPIRS Rover Scout Hub//Activity Calendar//EN",
    "BEGIN:VEVENT",
    `UID:${event.id}@dgpirs-hub.local`,
    `DTSTART:${compactDate(event.eventDate)}T${startTime}00`,
    `DTEND:${compactDate(endDate)}T${endTime}00`,
    `SUMMARY:${esc(event.title)}`,
    `LOCATION:${esc(event.location || event.venue)}`,
    `DESCRIPTION:${esc(event.shortDescription || event.description)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
