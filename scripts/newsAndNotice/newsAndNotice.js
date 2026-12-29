import { renderHeader } from "../component/header.js";
import { renderFooter } from "../component/footer.js";
import { initPageFX } from "./pageFX.js";
import { coverArt } from "./coverArt.js";
import {
  CATEGORY_LABELS,
  PRIORITY_LABELS,
  PRIORITY_WEIGHT,
  REGISTRATION_LABELS,
  NEWS_CATEGORY_LABELS,
  NEWS_TO_CATEGORY,
  pad2,
  toDateKey,
  todayKey,
  parseDateKey,
  formatReadableDate,
  formatDateRange,
  createEl,
  noticeUrl,
  newsUrl,
  getNoticeDateRange,
  expandNoticeDates,
  newsDate,
  newsCover,
  getNotices,
  getNews,
  matchesNotice,
  matchesNews,
} from "./noticeCommon.js";

renderHeader("#mainHeader", "on");
renderFooter();

const PAGE = { notice: 5, news: 4 };
const NOTICES = getNotices();
const NEWS = getNews();
const today = new Date();

const state = {
  scope: "all",
  ptab: "notice",
  view: "published",
  search: "",
  headerQuery: "",
  headerScope: "all",
  category: "all",
  priority: "all",
  type: "all",
  dateScope: "all",
  selectedDate: null,
  calendarYear: today.getFullYear(),
  calendarMonth: today.getMonth(),
  noticeVisible: PAGE.notice,
  newsVisible: PAGE.news,
};

const $ = (id) => document.getElementById(id);
const dom = {
  mainHeader: $("mainHeader"),
  layout: $("nnLayout"),
  searchInput: $("noticeSearchInput"),
  clearSearch: $("clearNoticeSearch"),
  category: $("noticeCategoryFilter"),
  priority: $("noticePriorityFilter"),
  type: $("noticeTypeFilter"),
  date: $("noticeDateFilter"),
  summary: $("noticeActiveFilterSummary"),
  reset: $("clearNoticeFilters"),
  dayBar: $("nnDayBar"),
  dayTitle: $("nnDayTitle"),
  daySub: $("nnDaySub"),
  clearDate: $("clearCalendarDate"),
  monthLabel: $("calendarMonthLabel"),
  prev: $("calendarPreviousMonth"),
  next: $("calendarNextMonth"),
  todayBtn: $("calendarTodayButton"),
  days: $("noticeCalendarDays"),
  calMsg: $("calendarSelectionMessage"),
  noticeList: $("noticeList"),
  noticeCount: $("noticeResultCount"),
  noticeMore: $("loadMoreNotices"),
  noticeEmpty: $("noticeEmptyState"),
  newsList: $("newsList"),
  newsCount: $("newsResultCount"),
  newsMore: $("loadMoreNews"),
  newsEmpty: $("newsEmptyState"),
  pubTab: $("publishedNoticesTab"),
  arcTab: $("archivedNoticesTab"),
  listTitle: $("noticeListTitle"),
  listDesc: $("noticeListDescription"),
  tabNoticeCount: $("tabNoticeCount"),
  tabNewsCount: $("tabNewsCount"),
  hSection: $("headerNoticeSearchSection"),
  hSummary: $("headerSearchSummary"),
  hCount: $("headerSearchCount"),
  hClose: $("closeHeaderSearch"),
  hResults: $("headerSearchResults"),
  hEmpty: $("headerSearchEmpty"),
  hFooter: $("headerSearchFooter"),
  hApply: $("headerSearchApplyToBoard"),
  hDesktop: $("header-search-input"),
  hMobile: $("mobile-search-input"),
};

/* ============================================================ filtering */
const noticeView = () =>
  NOTICES.filter((n) =>
    state.view === "archived"
      ? n.publication?.status === "ARCHIVED"
      : n.publication?.status !== "ARCHIVED",
  );

function dateScopeOk(start, end, isUpcomingFlag) {
  if (state.dateScope === "all") return true;
  if (state.dateScope === "today")
    return start && start <= todayKey && end >= todayKey;
  if (state.dateScope === "upcoming") return isUpcomingFlag || start > todayKey;
  if (state.dateScope === "past") return end && end < todayKey;
  return true;
}
function filterNotices() {
  return noticeView()
    .filter((n) => {
      if (state.category !== "all" && n.category !== state.category)
        return false;
      if (state.priority !== "all" && n.priority !== state.priority)
        return false;
      if (state.type !== "all" && n.type !== state.type) return false;
      const { start, end } = getNoticeDateRange(n);
      if (
        !dateScopeOk(
          start,
          end,
          n.event?.isEvent && n.event.eventStatus === "UPCOMING",
        )
      )
        return false;
      if (
        state.selectedDate &&
        !expandNoticeDates(n).includes(state.selectedDate)
      )
        return false;
      return matchesNotice(n, state.search);
    })
    .sort((a, b) =>
      state.selectedDate
        ? (PRIORITY_WEIGHT[b.priority] || 0) -
            (PRIORITY_WEIGHT[a.priority] || 0) ||
          (a.event?.startTime || "").localeCompare(b.event?.startTime || "")
        : new Date(b.publication?.publishedAt || 0) -
          new Date(a.publication?.publishedAt || 0),
    );
}
function filterNews() {
  return NEWS.filter((n) => {
    if (
      state.category !== "all" &&
      NEWS_TO_CATEGORY[n.category] !== state.category
    )
      return false;
    const d = newsDate(n);
    if (state.dateScope === "upcoming") return false;
    if (!dateScopeOk(d, d, false)) return false;
    if (state.selectedDate && d !== state.selectedDate) return false;
    return matchesNews(n, state.search);
  }).sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
}

/* ============================================================ hero stats, ticker, spotlight */
function renderStats() {
  const pub = NOTICES.filter((n) => n.publication?.status === "PUBLISHED");
  const upcoming = pub.filter(
    (n) =>
      n.event?.isEvent &&
      (["UPCOMING", "ONGOING"].includes(n.event.eventStatus) ||
        n.event.endDate >= todayKey),
  );
  const set = (id, v) => {
    const el = $(id);
    if (el) el.dataset.count = String(v);
  };
  set("activeNoticeCount", pub.length);
  set("upcomingEventCount", upcoming.length);
  set("urgentNoticeCount", pub.filter((n) => n.priority === "URGENT").length);
  set("newsCount", NEWS.length);
}

function renderTicker() {
  const sec = $("nnTicker"),
    track = $("nnTickTrack");
  const items = [
    ...NOTICES.filter(
      (n) =>
        n.publication?.status === "PUBLISHED" &&
        ["URGENT", "HIGH"].includes(n.priority),
    )
      .sort((a, b) => PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority])
      .map((n) => ({
        href: noticeUrl(n),
        tag: n.priority === "URGENT" ? "Urgent" : "Notice",
        cls: n.priority.toLowerCase(),
        text: n.title,
      })),
    ...[...NEWS]
      .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
      .slice(0, 3)
      .map((n) => ({
        href: newsUrl(n),
        tag: "News",
        cls: "news",
        text: n.title,
      })),
  ];
  if (!items.length) return;
  const make = () =>
    items
      .map(
        (it) =>
          `<a class="tk ${it.cls}" href="${it.href}"><b>${it.tag}</b><span></span></a>`,
      )
      .join("");
  track.innerHTML = make() + make();
  const spans = track.querySelectorAll("span");
  spans.forEach((s, i) => (s.textContent = items[i % items.length].text));
  track.style.setProperty("--tk-t", `${Math.max(30, items.length * 9)}s`);
  sec.hidden = false;
}

function renderSpotlight() {
  const slides = [
    ...NOTICES.filter(
      (n) => n.featured && n.publication?.status === "PUBLISHED",
    ).map((n) => ({
      kind: "notice",
      href: noticeUrl(n),
      title: n.title,
      text: n.summary,
      pr: n.priority,
      tags: [
        CATEGORY_LABELS[n.category],
        `${PRIORITY_LABELS[n.priority]} priority`,
      ],
      meta: n.event?.isEvent
        ? formatDateRange(n.event.startDate, n.event.endDate)
        : formatReadableDate(n.publication.publishedAt),
      venue: n.event?.venue,
      art: coverArt(
        n.id,
        n.priority === "URGENT"
          ? "urgent"
          : n.category === "CAMP"
            ? "camp"
            : "general",
      ),
    })),
    ...NEWS.filter((n) => n.featured).map((n) => ({
      kind: "news",
      href: newsUrl(n),
      title: n.title,
      text: n.summary,
      pr: "news",
      tags: [NEWS_CATEGORY_LABELS[n.category], `${n.readMinutes} min read`],
      meta: formatReadableDate(n.publishedAt),
      venue: n.venue,
      art: newsCover(n),
    })),
  ];
  if (!slides.length) return;
  const stage = $("spotStage"),
    dots = $("spotDots");
  stage.innerHTML = slides
    .map(
      (s, i) => `
    <article class="spotSlide${i === 0 ? " on" : ""}" data-kind="${s.kind}" data-pr="${s.pr}" data-i="${i}" aria-hidden="${i !== 0}">
      <div class="spotText">
        <div class="spotTags"><span class="spotKind">${s.kind === "news" ? "News" : "Notice"}</span>${s.tags.map((t) => `<span>${t}</span>`).join("")}</div>
        <h3></h3><p></p>
        <div class="spotMeta"><span>◷ ${s.meta}</span>${s.venue ? `<span>⌖ </span>` : ""}</div>
        <a class="nnBtn nnBtnSolid" href="${s.href}">${s.kind === "news" ? "Read the story" : "View notice"} →</a>
      </div>
      <a class="spotArt" href="${s.href}" tabindex="-1" aria-hidden="true" data-tilt="5"><img src="${s.art}" alt="" /></a>
    </article>`,
    )
    .join("");
  stage.querySelectorAll(".spotSlide").forEach((el, i) => {
    el.querySelector("h3").textContent = slides[i].title;
    el.querySelector("p").textContent = slides[i].text;
    const v = el.querySelectorAll(".spotMeta span")[1];
    if (v) v.textContent = `⌖ ${slides[i].venue}`;
  });
  dots.innerHTML = slides
    .map(
      (_, i) =>
        `<button type="button" aria-label="Slide ${i + 1}" class="${i === 0 ? "on" : ""}" data-i="${i}"></button>`,
    )
    .join("");
  let cur = 0,
    timer = 0;
  const go = (i) => {
    cur = (i + slides.length) % slides.length;
    stage.querySelectorAll(".spotSlide").forEach((el, k) => {
      el.classList.toggle("on", k === cur);
      el.setAttribute("aria-hidden", String(k !== cur));
    });
    dots
      .querySelectorAll("button")
      .forEach((b, k) => b.classList.toggle("on", k === cur));
  };
  const auto = () => {
    clearInterval(timer);
    if (slides.length > 1) timer = setInterval(() => go(cur + 1), 7000);
  };
  $("spotPrev").onclick = () => {
    go(cur - 1);
    auto();
  };
  $("spotNext").onclick = () => {
    go(cur + 1);
    auto();
  };
  dots.onclick = (e) => {
    const b = e.target.closest("button");
    if (b) {
      go(Number(b.dataset.i));
      auto();
    }
  };
  $("nnSpot").addEventListener("pointerenter", () => clearInterval(timer));
  $("nnSpot").addEventListener("pointerleave", auto);
  $("nnSpot").hidden = false;
  auto();
}

/* ============================================================ calendar */
function buildDateMap() {
  const map = new Map();
  const add = (k, kind, item) => {
    if (!map.has(k)) map.set(k, { notices: [], news: [] });
    map.get(k)[kind].push(item);
  };
  noticeView().forEach((n) =>
    expandNoticeDates(n).forEach((k) => add(k, "notices", n)),
  );
  if (state.view === "published")
    NEWS.forEach((n) => add(newsDate(n), "news", n));
  return map;
}
function renderCalendar() {
  const monthDate = new Date(state.calendarYear, state.calendarMonth, 1);
  dom.monthLabel.textContent = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(monthDate);
  const map = buildDateMap();
  const first = monthDate.getDay();
  const dim = new Date(
    state.calendarYear,
    state.calendarMonth + 1,
    0,
  ).getDate();
  const prevDim = new Date(
    state.calendarYear,
    state.calendarMonth,
    0,
  ).getDate();
  const cells = first + dim > 35 ? 42 : 35;
  const frag = document.createDocumentFragment();

  for (let i = 0; i < cells; i++) {
    let y = state.calendarYear,
      m = state.calendarMonth,
      d,
      outside = false;
    if (i < first) {
      outside = true;
      m--;
      if (m < 0) {
        m = 11;
        y--;
      }
      d = prevDim - first + i + 1;
    } else if (i >= first + dim) {
      outside = true;
      m++;
      if (m > 11) {
        m = 0;
        y++;
      }
      d = i - first - dim + 1;
    } else d = i - first + 1;
    const key = toDateKey(y, m, d);
    const entry = map.get(key) || { notices: [], news: [] };
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.date = key;
    if (outside) b.classList.add("is-outside");
    if (key === todayKey) {
      b.classList.add("is-today");
      b.setAttribute("aria-current", "date");
    }
    if (key === state.selectedDate) {
      b.classList.add("is-selected");
      b.setAttribute("aria-selected", "true");
    }
    const total = entry.notices.length + entry.news.length;
    let label = formatReadableDate(key);
    if (total) {
      b.classList.add("has-items");
      const top = entry.notices.reduce(
        (best, n) =>
          (PRIORITY_WEIGHT[n.priority] || 0) > (PRIORITY_WEIGHT[best] || 0)
            ? n.priority
            : best,
        "LOW",
      );
      if (entry.notices.length) b.dataset.priority = top;
      label += `, ${entry.notices.length} notice${entry.notices.length === 1 ? "" : "s"}, ${entry.news.length} news`;
    }
    b.setAttribute("aria-label", label);
    b.append(createEl("span", "dn", String(d)));
    if (total) {
      const dots = createEl("span", "dots");
      dots.setAttribute("aria-hidden", "true");
      [...entry.notices]
        .sort(
          (a, b2) => PRIORITY_WEIGHT[b2.priority] - PRIORITY_WEIGHT[a.priority],
        )
        .slice(0, 2)
        .forEach((n) =>
          dots.append(
            createEl(
              "i",
              `dot ${n.priority === "URGENT" ? "urgent" : n.priority === "HIGH" ? "high" : "normal"}`,
            ),
          ),
        );
      if (entry.news.length) dots.append(createEl("i", "dot news"));
      b.append(dots);
    }
    b.addEventListener("click", () => {
      if (outside) {
        state.calendarYear = y;
        state.calendarMonth = m;
      }
      state.selectedDate = state.selectedDate === key ? null : key;
      state.noticeVisible = PAGE.notice;
      state.newsVisible = PAGE.news;
      renderAll();
      if (state.selectedDate && innerWidth < 1000)
        dom.dayBar.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    frag.append(b);
  }
  dom.days.replaceChildren(frag);

  if (!state.selectedDate)
    dom.calMsg.textContent = "Select a date to see its notices and news.";
  else {
    const e = map.get(state.selectedDate);
    dom.calMsg.textContent = e
      ? `${formatReadableDate(state.selectedDate)}: ${e.notices.length} notice${e.notices.length === 1 ? "" : "s"} and ${e.news.length} news ${e.news.length === 1 ? "story" : "stories"}.`
      : `Nothing on ${formatReadableDate(state.selectedDate)}.`;
  }
}

/* ============================================================ cards */
function noticeCard(n) {
  const a = createEl("a", `nCard pr-${n.priority.toLowerCase()}`);
  a.href = noticeUrl(n);
  a.dataset.tilt = "4";
  a.dataset.reveal = "";
  a.dataset.priority = n.priority;
  if (n.publication?.status === "CANCELLED") a.classList.add("is-cancelled");

  const { start } = getNoticeDateRange(n);
  const dt = parseDateKey(start);
  const tile = createEl("div", "nDate");
  tile.append(
    createEl("b", "", dt ? pad2(dt.getDate()) : "–"),
    createEl(
      "small",
      "",
      dt ? dt.toLocaleString("en-US", { month: "short" }) : "",
    ),
  );
  tile.title = n.event?.isEvent ? "Event date" : "Published";

  const body = createEl("div", "nBody");
  const badges = createEl("div", "nBadges");
  badges.append(
    createEl("span", "tag cat", CATEGORY_LABELS[n.category] || n.category),
  );
  const pr = createEl(
    "span",
    `tag pr ${n.priority.toLowerCase()}`,
    PRIORITY_LABELS[n.priority],
  );
  badges.append(pr);
  if (n.publication?.status === "CANCELLED")
    badges.append(createEl("span", "tag bad", "Cancelled"));
  else if (n.publication?.status === "ARCHIVED")
    badges.append(createEl("span", "tag", "Archived"));
  const reg = n.event?.registration;
  if (n.event?.isEvent && reg?.required && reg.registrationStatus)
    badges.append(
      createEl(
        "span",
        `tag reg ${reg.registrationStatus.toLowerCase()}`,
        REGISTRATION_LABELS[reg.registrationStatus],
      ),
    );

  const meta = createEl("div", "nMeta");
  if (n.event?.isEvent && n.event.startDate)
    meta.append(
      createEl(
        "span",
        "",
        `◷ ${formatDateRange(n.event.startDate, n.event.endDate)}`,
      ),
    );
  else
    meta.append(
      createEl(
        "span",
        "",
        `Published ${formatReadableDate(n.publication?.publishedAt)}`,
      ),
    );
  if (n.event?.venue) meta.append(createEl("span", "", `⌖ ${n.event.venue}`));

  body.append(
    badges,
    createEl("h4", "", n.title),
    createEl("p", "", n.summary),
    meta,
  );
  const go = createEl("span", "nGo", "Details");
  go.setAttribute("aria-hidden", "true");
  a.append(tile, body, go);
  return a;
}
function newsCard(n) {
  const a = createEl("a", `wCard cat-${n.category}`);
  a.href = newsUrl(n);
  a.dataset.tilt = "4";
  a.dataset.reveal = "";
  const fig = createEl("div", "wFig");
  const img = document.createElement("img");
  img.src = newsCover(n);
  img.alt = "";
  img.loading = "lazy";
  img.decoding = "async";
  fig.append(
    img,
    createEl("span", "wCat", NEWS_CATEGORY_LABELS[n.category]),
    createEl("span", "wRead", `${n.readMinutes} min`),
  );
  const body = createEl("div", "wBody");
  const meta = createEl("div", "wMeta");
  meta.append(createEl("time", "", formatReadableDate(n.publishedAt)));
  if (n.venue) meta.append(createEl("span", "", `⌖ ${n.venue}`));
  body.append(
    meta,
    createEl("h4", "", n.title),
    createEl("p", "", n.summary),
    createEl("span", "wGo", "Read story →"),
  );
  a.append(fig, body);
  return a;
}

/* ============================================================ rendering */
function updateViewTabs() {
  const pub = state.view === "published";
  dom.pubTab.classList.toggle("active", pub);
  dom.pubTab.setAttribute("aria-selected", String(pub));
  dom.arcTab.classList.toggle("active", !pub);
  dom.arcTab.setAttribute("aria-selected", String(!pub));
  dom.listTitle.textContent = pub ? "Notices" : "Archived notices";
  dom.listDesc.textContent = pub
    ? "Announcements and programs from the group."
    : "Past announcements and completed programs.";
}
function renderLists() {
  const notices = filterNotices(),
    news = filterNews();
  dom.noticeCount.textContent = `${notices.length} ${notices.length === 1 ? "notice" : "notices"}`;
  dom.newsCount.textContent = `${news.length} ${news.length === 1 ? "story" : "stories"}`;
  dom.tabNoticeCount.textContent = String(notices.length);
  dom.tabNewsCount.textContent = String(news.length);

  const ns = notices.slice(0, state.noticeVisible);
  dom.noticeList.replaceChildren(...ns.map(noticeCard));
  dom.noticeEmpty.hidden = notices.length > 0;
  dom.noticeMore.hidden = notices.length <= ns.length;
  dom.noticeMore.textContent = `Load more notices (${notices.length - ns.length} left)`;

  const ws = news.slice(0, state.newsVisible);
  dom.newsList.replaceChildren(...ws.map(newsCard));
  dom.newsEmpty.hidden = news.length > 0;
  dom.newsMore.hidden = news.length <= ws.length;
  dom.newsMore.textContent = `Load more stories (${news.length - ws.length} left)`;

  /* day bar */
  if (state.selectedDate) {
    const d = parseDateKey(state.selectedDate);
    dom.dayBar.hidden = false;
    dom.dayTitle.textContent = new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(d);
    dom.daySub.textContent = `${notices.length} notice${notices.length === 1 ? "" : "s"} · ${news.length} news ${news.length === 1 ? "story" : "stories"}`;
  } else dom.dayBar.hidden = true;

  /* summary */
  const f = [];
  if (state.search) f.push(`Search: "${state.search}"`);
  if (state.category !== "all")
    f.push(`Category: ${CATEGORY_LABELS[state.category]}`);
  if (state.priority !== "all")
    f.push(`Priority: ${PRIORITY_LABELS[state.priority]} (notices)`);
  if (state.type !== "all")
    f.push(`Type: ${state.type.toLowerCase()} (notices)`);
  if (state.dateScope !== "all") f.push(`Date: ${state.dateScope}`);
  if (state.selectedDate)
    f.push(`Day: ${formatReadableDate(state.selectedDate)}`);
  dom.summary.textContent = f.length
    ? `Showing ${notices.length} notices and ${news.length} stories · ${f.join(" · ")}`
    : `Showing ${notices.length} ${state.view === "archived" ? "archived " : ""}notices and ${news.length} stories`;
}
function renderAll() {
  updateViewTabs();
  renderCalendar();
  renderLists();
}

function applyScope() {
  dom.layout.dataset.scope = state.scope;
  document.querySelectorAll(".nnScope button").forEach((b) => {
    const on = b.dataset.scope === state.scope;
    b.classList.toggle("on", on);
    b.setAttribute("aria-checked", String(on));
  });
  if (state.scope !== "all") state.ptab = state.scope;
  applyPtab();
}
function applyPtab() {
  dom.layout.dataset.ptab = state.ptab;
  document.querySelectorAll("#nnPanelTabs button").forEach((b) => {
    const on = b.dataset.ptab === state.ptab;
    b.classList.toggle("on", on);
    b.setAttribute("aria-selected", String(on));
  });
}
function resetAll() {
  Object.assign(state, {
    search: "",
    category: "all",
    priority: "all",
    type: "all",
    dateScope: "all",
    selectedDate: null,
    noticeVisible: PAGE.notice,
    newsVisible: PAGE.news,
  });
  dom.searchInput.value = "";
  dom.clearSearch.hidden = true;
  dom.category.value =
    dom.priority.value =
    dom.type.value =
    dom.date.value =
      "all";
  renderAll();
}

/* ============================================================ header live search */
function headerMatches(q) {
  const out = [];
  if (state.headerScope !== "news")
    NOTICES.filter((n) => matchesNotice(n, q)).forEach((n) =>
      out.push({
        kind: "notice",
        href: noticeUrl(n),
        title: n.title,
        sub: [CATEGORY_LABELS[n.category], n.event?.venue]
          .filter(Boolean)
          .join(" • "),
        badge: PRIORITY_LABELS[n.priority],
        pr: n.priority,
        date: formatReadableDate(getNoticeDateRange(n).start),
        rank:
          (n.title.toLowerCase().includes(q) ? 10 : 0) +
          (PRIORITY_WEIGHT[n.priority] || 0),
      }),
    );
  if (state.headerScope !== "notice")
    NEWS.filter((n) => matchesNews(n, q)).forEach((n) =>
      out.push({
        kind: "news",
        href: newsUrl(n),
        title: n.title,
        sub: [NEWS_CATEGORY_LABELS[n.category], n.venue]
          .filter(Boolean)
          .join(" • "),
        badge: "News",
        pr: "NEWS",
        date: formatReadableDate(newsDate(n)),
        rank: (n.title.toLowerCase().includes(q) ? 10 : 0) + 1,
      }),
    );
  return out.sort((a, b) => b.rank - a.rank);
}
function positionHeaderDropdown() {
  const r = dom.mainHeader?.getBoundingClientRect();
  if (r)
    dom.hSection.style.setProperty(
      "--header-bottom",
      `${Math.max(r.bottom + 8, 64)}px`,
    );
}
function closeHeaderDropdown() {
  dom.hSection.hidden = true;
}
function renderHeaderResults() {
  const q = state.headerQuery.toLowerCase();
  if (!q) return closeHeaderDropdown();
  positionHeaderDropdown();
  const matches = headerMatches(q);
  dom.hCount.textContent = String(matches.length);
  dom.hSummary.textContent = `Results for "${state.headerQuery}"`;
  dom.hSection.hidden = false;
  dom.hEmpty.hidden = matches.length > 0;
  dom.hFooter.hidden = matches.length === 0;
  const frag = document.createDocumentFragment();
  matches.slice(0, 8).forEach((m) => {
    const a = createEl("a", `header-search-item kind-${m.kind}`);
    a.href = m.href;
    a.setAttribute("role", "listitem");
    const main = createEl("div", "header-search-item-main");
    const head = createEl("h4", "header-search-item-title", m.title);
    main.append(head, createEl("span", "header-search-item-sub", m.sub));
    const meta = createEl("div", "header-search-item-meta");
    const kind = createEl(
      "span",
      `header-search-kind ${m.kind}`,
      m.kind === "news" ? "News" : "Notice",
    );
    const pr = createEl("span", "header-search-priority", m.badge);
    pr.dataset.priority = m.pr;
    meta.append(
      kind,
      ...(m.kind === "notice" ? [pr] : []),
      createEl("time", "header-search-date", m.date),
      createEl("span", "header-search-arrow", "→"),
    );
    a.append(main, meta);
    frag.append(a);
  });
  dom.hResults.replaceChildren(frag);
}
function bindHeaderSearch() {
  const inputs = [dom.hDesktop, dom.hMobile].filter(Boolean);
  inputs.forEach((input) => {
    input.placeholder = "Search notices and news...";
    input.addEventListener("input", (e) => {
      state.headerQuery = e.target.value.trim();
      inputs.forEach((o) => o !== e.target && (o.value = e.target.value));
      renderHeaderResults();
    });
    input.addEventListener("focus", () => {
      if (input.value.trim()) {
        state.headerQuery = input.value.trim();
        renderHeaderResults();
      }
    });
  });
  document.addEventListener("dgpirs:search", (e) => {
    const q = e.detail?.query?.trim();
    if (!q) return;
    state.headerQuery = q;
    requestAnimationFrame(renderHeaderResults);
  });
  document.querySelectorAll("[data-hscope]").forEach((b) =>
    b.addEventListener("click", () => {
      state.headerScope = b.dataset.hscope;
      document.querySelectorAll("[data-hscope]").forEach((x) => {
        const on = x === b;
        x.classList.toggle("on", on);
        x.setAttribute("aria-checked", String(on));
      });
      renderHeaderResults();
    }),
  );
  dom.hClose.addEventListener("click", closeHeaderDropdown);
  dom.hApply.addEventListener("click", () => {
    if (!state.headerQuery) return;
    state.search = state.headerQuery;
    state.scope = state.headerScope;
    dom.searchInput.value = state.headerQuery;
    dom.clearSearch.hidden = false;
    state.noticeVisible = PAGE.notice;
    state.newsVisible = PAGE.news;
    closeHeaderDropdown();
    applyScope();
    renderLists();
    $("noticeBoard").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  document.addEventListener(
    "keydown",
    (e) => e.key === "Escape" && !dom.hSection.hidden && closeHeaderDropdown(),
  );
  document.addEventListener("click", (e) => {
    if (dom.hSection.hidden) return;
    if (!dom.mainHeader?.contains(e.target) && !dom.hSection.contains(e.target))
      closeHeaderDropdown();
  });
  addEventListener(
    "resize",
    () => !dom.hSection.hidden && positionHeaderDropdown(),
  );
}

/* ============================================================ events */
function bind() {
  dom.searchInput.addEventListener("input", (e) => {
    state.search = e.target.value.trim();
    state.noticeVisible = PAGE.notice;
    state.newsVisible = PAGE.news;
    dom.clearSearch.hidden = !state.search;
    renderAll();
  });
  dom.clearSearch.addEventListener("click", () => {
    dom.searchInput.value = "";
    state.search = "";
    dom.clearSearch.hidden = true;
    dom.searchInput.focus();
    renderAll();
  });
  [
    ["category", dom.category],
    ["priority", dom.priority],
    ["type", dom.type],
    ["dateScope", dom.date],
  ].forEach(([k, el]) =>
    el.addEventListener("change", (e) => {
      state[k] = e.target.value;
      state.noticeVisible = PAGE.notice;
      state.newsVisible = PAGE.news;
      renderAll();
    }),
  );
  [dom.reset, $("emptyStateResetFilters"), $("newsEmptyReset")].forEach((b) =>
    b.addEventListener("click", resetAll),
  );
  dom.clearDate.addEventListener("click", () => {
    state.selectedDate = null;
    renderAll();
  });
  document.querySelectorAll(".nnScope button").forEach((b) =>
    b.addEventListener("click", () => {
      state.scope = b.dataset.scope;
      applyScope();
    }),
  );
  document.querySelectorAll("#nnPanelTabs button").forEach((b) =>
    b.addEventListener("click", () => {
      state.ptab = b.dataset.ptab;
      applyPtab();
    }),
  );
  [dom.pubTab, dom.arcTab].forEach((t) =>
    t.addEventListener("click", () => {
      const v = t.dataset.noticeView;
      if (v === state.view) return;
      state.view = v;
      state.selectedDate = null;
      state.noticeVisible = PAGE.notice;
      renderAll();
    }),
  );
  dom.prev.addEventListener("click", () => {
    if (--state.calendarMonth < 0) {
      state.calendarMonth = 11;
      state.calendarYear--;
    }
    renderCalendar();
  });
  dom.next.addEventListener("click", () => {
    if (++state.calendarMonth > 11) {
      state.calendarMonth = 0;
      state.calendarYear++;
    }
    renderCalendar();
  });
  dom.todayBtn.addEventListener("click", () => {
    state.calendarYear = today.getFullYear();
    state.calendarMonth = today.getMonth();
    state.selectedDate = todayKey;
    state.noticeVisible = PAGE.notice;
    state.newsVisible = PAGE.news;
    renderAll();
  });
  dom.noticeMore.addEventListener("click", () => {
    state.noticeVisible += PAGE.notice;
    renderLists();
  });
  dom.newsMore.addEventListener("click", () => {
    state.newsVisible += PAGE.news;
    renderLists();
  });
}

/* ============================================================ boot */
renderStats();
renderTicker();
renderSpotlight();
bind();
bindHeaderSearch();
applyScope();
renderAll();
initPageFX();
