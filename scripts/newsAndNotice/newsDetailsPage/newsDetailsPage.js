import { renderHeader } from "../../component/header.js";
import { renderFooter } from "../../component/footer.js";
import { initPageFX } from "../pageFX.js";
import { initMoodStage, moodForNews } from "../moodStage.js";
import {
  CATEGORY_LABELS,
  PRIORITY_LABELS,
  NEWS_CATEGORY_LABELS,
  createEl,
  formatReadableDate,
  formatDateRange,
  newsUrl,
  noticeUrl,
  newsCover,
  newsGalleryArt,
  newsDate,
  getNews,
  findNews,
  findNotice,
} from "../noticeCommon.js";

renderHeader("#mainHeader", "off");
renderFooter();

const $ = (id) => document.getElementById(id);
const id = new URLSearchParams(location.search).get("id")?.trim();
const story = findNews(id);

if (!story) {
  document.title = "Story not found - DGPIRS";
  $("newsContent").hidden = true;
  $("newsNotFound").hidden = false;
  $("newsNotFoundMessage").textContent = id
    ? `No story matches reference "${id}".`
    : "No story ID was provided in the URL.";
} else {
  boot(story);
}

function boot(s) {
  document.title = `${s.title} - DGPIRS News`;
  initMoodStage(moodForNews(s));

  /* hero */
  const img = $("nsHeroImg");
  img.src = newsCover(s);
  img.alt = s.title;
  $("nsTitle").textContent = s.title;
  $("nsLead").textContent = s.summary;
  const tags = $("nsTags");
  tags.append(
    createEl(
      "span",
      "ns-tag cat",
      NEWS_CATEGORY_LABELS[s.category] || s.category,
    ),
  );
  if (s.featured)
    tags.append(createEl("span", "ns-tag star", "Featured story"));
  tags.append(createEl("span", "ns-tag", `${s.readMinutes} min read`));
  const meta = $("nsMeta");
  meta.append(
    createEl("span", "", `By ${s.author?.name || "Rover Media Desk"}`),
    createEl("span", "", `Published ${formatReadableDate(s.publishedAt)}`),
  );
  if (s.venue) meta.append(createEl("span", "", `⌖ ${s.venue}`));

  /* facts */
  if (s.highlights?.length) {
    const ul = $("nsFacts");
    s.highlights.forEach((h) => {
      const li = createEl("li");
      li.dataset.reveal = "";
      li.append(
        createEl("strong", "", h.value),
        createEl("small", "", h.label),
      );
      ul.append(li);
    });
    ul.hidden = false;
  }

  /* body */
  const body = $("nsBody");
  s.body.forEach((p, i) => {
    const el = createEl("p", i === 0 ? "ns-first" : "", p);
    el.dataset.reveal = "";
    body.append(el);
    if (i === 1 && s.quote) {
      /* place the pull-quote after the second paragraph */
      const q = $("nsQuote");
      $("nsQuoteText").textContent = s.quote.text;
      $("nsQuoteBy").textContent = s.quote.by ? `- ${s.quote.by}` : "";
      q.hidden = false;
      q.dataset.reveal = "";
      body.append(q);
    }
  });
  if (s.quote && s.body.length < 2) {
    $("nsQuoteText").textContent = s.quote.text;
    $("nsQuoteBy").textContent = s.quote.by ? `- ${s.quote.by}` : "";
    $("nsQuote").hidden = false;
    body.append($("nsQuote"));
  }

  /* gallery + lightbox */
  const pics = (s.gallery || []).map((g, i) => ({
    src: newsGalleryArt(s, i),
    caption: g.caption || "",
  }));
  if (pics.length) {
    const grid = $("nsGallery");
    grid.dataset.n = String(Math.min(pics.length, 5));
    pics.forEach((p, i) => {
      const b = createEl("button", "ns-shot");
      b.type = "button";
      b.dataset.tilt = "4";
      b.dataset.reveal = "";
      const im = document.createElement("img");
      im.src = p.src;
      im.alt = p.caption;
      im.loading = "lazy";
      b.append(im, createEl("span", "", p.caption));
      b.addEventListener("click", () => openLb(i));
      grid.append(b);
    });
    $("nsGallerySec").hidden = false;
  }
  let cur = 0;
  const lb = $("nsLightbox");
  function showLb() {
    $("lbImg").src = pics[cur].src;
    $("lbImg").alt = pics[cur].caption;
    $("lbCap").textContent =
      `${pics[cur].caption}  (${cur + 1}/${pics.length})`;
  }
  function openLb(i) {
    cur = i;
    showLb();
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    $("lbClose").focus();
  }
  function closeLb() {
    lb.hidden = true;
    document.body.style.overflow = "";
  }
  const step = (d) => {
    cur = (cur + d + pics.length) % pics.length;
    showLb();
  };
  $("lbClose").onclick = closeLb;
  $("lbPrev").onclick = () => step(-1);
  $("lbNext").onclick = () => step(1);
  lb.addEventListener("click", (e) => e.target === lb && closeLb());
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLb();
    else if (e.key === "ArrowLeft") step(-1);
    else if (e.key === "ArrowRight") step(1);
  });

  /* tags */
  if (s.tags?.length) {
    $("nsTagList").append(
      ...s.tags.map((t) => createEl("span", "ns-tagchip", `#${t}`)),
    );
    $("nsTagRow").hidden = false;
  }

  /* sidebar */
  const dl = $("nsDl");
  const row = (k, v) => {
    if (!v) return;
    const d = createEl("div");
    d.append(createEl("dt", "", k), createEl("dd", "", v));
    dl.append(d);
  };
  row("Story date", formatReadableDate(newsDate(s)));
  row("Published", formatReadableDate(s.publishedAt));
  row("Where", s.venue);
  row("Written by", s.author?.name);
  row("Desk", s.author?.role);
  row("Reading time", `${s.readMinutes} minutes`);

  const rn = s.relatedNoticeId && findNotice(s.relatedNoticeId);
  if (rn) {
    $("nsRelNotice").hidden = false;
    $("nsRelNoticeLink").href = noticeUrl(rn);
    $("nsRnPill").textContent =
      `${CATEGORY_LABELS[rn.category] || rn.category} · ${PRIORITY_LABELS[rn.priority]}`;
    $("nsRnTitle").textContent = rn.title;
    $("nsRnMeta").textContent = rn.event?.isEvent
      ? formatDateRange(rn.event.startDate, rn.event.endDate)
      : formatReadableDate(rn.publication?.publishedAt);
  }

  const all = [...getNews()].sort(
    (a, b) => new Date(b.publishedAt) - new Date(a.publishedAt),
  );
  const others = all
    .filter((n) => n.id !== s.id)
    .map((n) => ({
      n,
      score:
        (n.category === s.category ? 3 : 0) +
        (n.tags || []).filter((t) => (s.tags || []).includes(t)).length * 2,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.n);
  const list = $("nsMoreList");
  others.forEach((n) => {
    const a = createEl("a", "ns-more");
    a.href = newsUrl(n);
    a.dataset.tilt = "3";
    const im = document.createElement("img");
    im.src = newsCover(n);
    im.alt = "";
    im.loading = "lazy";
    const t = createEl("div");
    t.append(
      createEl("small", "", NEWS_CATEGORY_LABELS[n.category]),
      createEl("strong", "", n.title),
      createEl("time", "", formatReadableDate(n.publishedAt)),
    );
    a.append(im, t);
    list.append(a);
  });
  if (!others.length) $("nsMoreSide").hidden = true;

  /* older / newer */
  const idx = all.findIndex((n) => n.id === s.id);
  const older = all[idx + 1],
    newer = all[idx - 1];
  const setPg = (el, n) => {
    if (n) {
      el.href = newsUrl(n);
      el.querySelector("strong").textContent = n.title;
    } else el.classList.add("off");
  };
  setPg($("nsPrev"), older);
  setPg($("nsNext"), newer);
  $("nsPager").hidden = !older && !newer;

  /* top actions */
  $("nsCopy").onclick = async () => {
    const b = $("nsCopy");
    try {
      await navigator.clipboard.writeText(location.href);
      b.textContent = "Link copied!";
    } catch {
      b.textContent = "Copy unavailable";
    }
    setTimeout(() => (b.textContent = "Copy link"), 2000);
  };
  $("nsPrint").onclick = () => window.print();

  /* hero parallax on scroll */
  const hero = $("nsHero");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce) {
    let q = false;
    addEventListener(
      "scroll",
      () => {
        if (q) return;
        q = true;
        requestAnimationFrame(() => {
          q = false;
          const r = hero.getBoundingClientRect();
          if (r.bottom > 0)
            hero.style.setProperty("--sy", `${Math.max(0, -r.top) * 0.25}px`);
        });
      },
      { passive: true },
    );
  }

  document
    .querySelectorAll(".ns-side .ns-panel, .ns-pg")
    .forEach((el) => (el.dataset.reveal = ""));
  initPageFX();
}
