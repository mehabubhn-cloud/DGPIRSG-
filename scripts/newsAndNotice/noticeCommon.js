/* noticeCommon.js - labels, date helpers and data accessors shared by the
   Notice board, Notice details and News details pages. */
import { noticeData as realNotices } from "../../data/noticeData.js";
import { demoNotices } from "../../data/noticeDataDemo.js";

// Real notices first, then the demo ones (set demoNotices to [] to hide them).
const noticeData = [...realNotices, ...demoNotices];
import { newsData } from "../../data/newsData.js";
import { coverArt } from "./coverArt.js";

export const NOTICE_BOARD_PAGE = "notice.html";
export const NOTICE_DETAILS_PAGE = "noticeDetails.html";
export const NEWS_DETAILS_PAGE = "newsDetails.html";

export const CATEGORY_LABELS = {
  CREW_MEETING: "Crew Meeting",
  TRAINING: "Training",
  COMMUNITY_SERVICE: "Community Service",
  COMPETITION: "Competition",
  CAMPUS: "Campus",
  ADMINISTRATIVE: "Administrative",
  DUTY: "Duty",
  CAMP: "Camp",
  ACHIEVEMENT: "Achievement",
  GENERAL: "General",
  EMERGENCY: "Emergency",
};
export const PRIORITY_LABELS = {
  LOW: "Low",
  NORMAL: "Normal",
  HIGH: "High",
  URGENT: "Urgent",
};
export const PRIORITY_WEIGHT = { URGENT: 4, HIGH: 3, NORMAL: 2, LOW: 1 };
export const REGISTRATION_LABELS = {
  OPEN: "Registration Open",
  CLOSED: "Registration Closed",
  FULL: "Registration Full",
  NOT_REQUIRED: "No Registration",
};

/* news categories are lower-case; map them onto the shared category filter */
export const NEWS_CATEGORY_LABELS = {
  camp: "Camp",
  service: "Community Service",
  competition: "Competition",
  training: "Training",
  campus: "Campus",
  achievement: "Achievement",
  general: "General",
};
export const NEWS_TO_CATEGORY = {
  camp: "CAMP",
  service: "COMMUNITY_SERVICE",
  competition: "COMPETITION",
  training: "TRAINING",
  campus: "CAMPUS",
  achievement: "ACHIEVEMENT",
  general: "GENERAL",
};

export const pad2 = (n) => String(n).padStart(2, "0");
export const toDateKey = (y, m, d) => `${y}-${pad2(m + 1)}-${pad2(d)}`;
const now = new Date();
export const todayKey = toDateKey(
  now.getFullYear(),
  now.getMonth(),
  now.getDate(),
);

export function parseDateKey(s) {
  const m = typeof s === "string" && s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
}
export function formatReadableDate(s) {
  const d = parseDateKey(s);
  return d
    ? new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }).format(d)
    : "";
}
export function formatDateRange(a, b) {
  if (!a) return "";
  return !b || a === b
    ? formatReadableDate(a)
    : `${formatReadableDate(a)} – ${formatReadableDate(b)}`;
}
export function createEl(tag, cls = "", text = "") {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text) el.textContent = text;
  return el;
}

export const noticeUrl = (n) =>
  `${NOTICE_DETAILS_PAGE}?id=${encodeURIComponent(n.id)}`;
export const newsUrl = (n) =>
  `${NEWS_DETAILS_PAGE}?id=${encodeURIComponent(n.id)}`;

export function getNoticeDateRange(n) {
  const start =
    n.event?.isEvent && n.event?.startDate
      ? n.event.startDate
      : n.publication?.publishedAt?.slice(0, 10) || "";
  const end = n.event?.isEvent && n.event?.endDate ? n.event.endDate : start;
  return { start, end };
}
export function expandNoticeDates(n) {
  const { start, end } = getNoticeDateRange(n);
  const s = parseDateKey(start),
    e = parseDateKey(end) || s;
  if (!s) return [];
  const keys = [],
    c = new Date(s);
  for (let g = 0; c <= e && g < 31; g++) {
    keys.push(toDateKey(c.getFullYear(), c.getMonth(), c.getDate()));
    c.setDate(c.getDate() + 1);
  }
  return keys;
}

/* ---------- news ---------- */
export const newsDate = (n) => n.eventDate || n.publishedAt?.slice(0, 10) || "";
export const newsCover = (n) => n.coverImage || coverArt(n.id, n.category);
export const newsGalleryArt = (n, i) =>
  n.gallery?.[i]?.src || coverArt(`${n.id}-g${i}`, n.category);
export const getNotices = () => noticeData;
export const getNews = () => newsData.filter((n) => n.status !== "DRAFT");
export const findNotice = (id) => noticeData.find((n) => n.id === id);
export const findNews = (id) => newsData.find((n) => n.id === id);

const hay = (parts) => parts.filter(Boolean).join(" ").toLowerCase();
export function matchesNotice(n, q) {
  if (!q) return true;
  return hay([
    n.id,
    n.title,
    n.summary,
    n.description,
    CATEGORY_LABELS[n.category],
    n.type,
    n.priority,
    n.organizer?.name,
    n.event?.venue,
    ...(n.tags || []),
  ]).includes(q.toLowerCase());
}
export function matchesNews(n, q) {
  if (!q) return true;
  return hay([
    n.id,
    n.title,
    n.summary,
    ...(n.body || []),
    NEWS_CATEGORY_LABELS[n.category],
    n.venue,
    n.author?.name,
    ...(n.tags || []),
  ]).includes(q.toLowerCase());
}
