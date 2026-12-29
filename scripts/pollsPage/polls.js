/* ==========================================================================
   Polls and suggestions — front-end demo.
   Votes and ideas are kept in sessionStorage until the tab closes.
   Secret written answers are not stored or sent at all.
   ========================================================================== */
import { renderHeader } from "../component/header.js";
import { renderFooter } from "../component/footer.js";
import { POLLS, SUGGESTIONS, CATEGORIES } from "./pollsData.js";

renderHeader("#mainHeader", "off");
renderFooter("#footer");

const AUTH = "../../HTML/authPage/auth.html";
const STATUS = {
  new: "New",
  review: "Under review",
  planned: "Planned",
  done: "Done",
};

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (text) =>
  String(text ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const calm = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches ||
  document.body.classList.contains("pg-plain");
const emit = (name, detail) =>
  document.dispatchEvent(new CustomEvent(name, { detail }));

/* ---------- who is here, and what they did ---------- */
function read(key, fallback) {
  try {
    return JSON.parse(sessionStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
const session = read("dgpirs-session", null);
const me = session?.name ?? null;
const store = read("dgpirs-polls", { users: {}, posts: [], comments: {} });
const mine = me
  ? (store.users[me] ??= { votes: {}, up: [] })
  : { votes: {}, up: [] };
function save() {
  try {
    sessionStorage.setItem("dgpirs-polls", JSON.stringify(store));
  } catch {
    /* storage blocked: the page still works until it is reloaded */
  }
}

let toastTimer;
function toast(html) {
  const box = $("#pgToast");
  box.innerHTML = html;
  box.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.remove("show"), 3600);
}
const needLogin = (what) =>
  toast(`Please <a href="${AUTH}">log in</a> to ${what}.`);

$("#pgWho").innerHTML = me
  ? `Voting as <strong>${esc(me)}</strong>`
  : `You can read everything. <a href="${AUTH}">Log in</a> to vote or suggest.`;

/* ==========================================================================
   Polls
   ========================================================================== */
const isClosed = (p) => new Date(p.closes) <= Date.now();
function timeLeft(p) {
  const ms = new Date(p.closes) - Date.now();
  if (ms <= 0)
    return `Closed ${new Date(p.closes).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`;
  const d = Math.floor(ms / 86400000);
  const h = Math.floor((ms % 86400000) / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return d
    ? `${d}d ${h}h left`
    : h
      ? `${h}h ${m}m left`
      : `${Math.max(m, 1)}m left`;
}

/* counts including this visitor's vote */
function tally(p) {
  const vote = mine.votes[p.id];
  if (p.type === "rating")
    return p.ratings
      .map((n, i) => ({
        label: `${i + 1} star${i ? "s" : ""}`,
        votes: n + (vote === i + 1 ? 1 : 0),
        mine: vote === i + 1,
      }))
      .reverse();
  return p.options.map((o) => ({
    label: o.label,
    votes: o.votes + (vote?.includes(o.id) ? 1 : 0),
    mine: Boolean(vote?.includes(o.id)),
  }));
}

function results(p) {
  const rows = tally(p);
  const total = rows.reduce((sum, r) => sum + r.votes, 0);
  const voters = p.type === "multiple" ? "choices" : "votes";
  const best = Math.max(...rows.map((r) => r.votes));
  const average =
    p.type === "rating"
      ? rows.reduce((sum, r) => sum + parseInt(r.label, 10) * r.votes, 0) /
        total
      : 0;
  return `${average ? `<p class="pgAverage"><b>${average.toFixed(1)}</b> out of 5</p>` : ""}
    <ul class="pgResults">${rows
      .map((r) => {
        const pct = total ? Math.round((r.votes / total) * 100) : 0;
        const win = isClosed(p) && r.votes === best;
        return `<li class="${r.mine ? "mine" : ""} ${win ? "win" : ""}" style="--p:${pct}%">
          <span>${win ? "🏆 " : ""}${esc(r.label)}${r.mine ? " <em>your vote</em>" : ""}</span><b>${pct}%</b></li>`;
      })
      .join("")}</ul><p class="pgTotal">${total} ${voters}</p>`;
}

function ballot(p) {
  if (p.type === "text") {
    return `<form class="pgForm" data-kind="text">
      <textarea name="answer" rows="3" maxlength="500" placeholder="Write here…" aria-label="Your answer" required></textarea>
      <button class="pgBtn">Send secretly</button></form>`;
  }
  if (p.type === "rating") {
    return `<div class="pgStars" role="group" aria-label="Rating">${[
      1, 2, 3, 4, 5,
    ]
      .map(
        (n) =>
          `<button type="button" data-star="${n}" aria-label="${n} star${n > 1 ? "s" : ""}">★</button>`,
      )
      .join("")}</div>`;
  }
  const kind = p.type === "multiple" ? "checkbox" : "radio";
  return `<form class="pgForm" data-kind="${p.type}">
    <div class="pgChoices">${p.options
      .map(
        (o) =>
          `<label><input type="${kind}" name="${esc(p.id)}" value="${o.id}" /><span>${esc(o.label)}</span></label>`,
      )
      .join("")}</div>
    <button class="pgBtn" disabled>Vote</button></form>`;
}

function pollBody(p) {
  if (p.type === "text") {
    if (mine.votes[p.id])
      return `<p class="pgSent"><b>✓</b> Sent. Only the admin can read it.</p><p class="pgTotal">Demo: your words were not saved or sent anywhere.</p>`;
    return isClosed(p)
      ? `<p class="pgTotal">This question is closed.</p>`
      : ballot(p);
  }
  return isClosed(p) || mine.votes[p.id] !== undefined
    ? results(p)
    : `${ballot(p)}<p class="pgTotal">Results appear after you vote.</p>`;
}

const LABEL = {
  single: "Choose one",
  multiple: "Choose several",
  rating: "Rating",
  text: "Secret answer",
};
const pollCard = (p) => `
  <article class="pgCard pgReveal ${isClosed(p) ? "is-closed" : ""}" data-poll="${esc(p.id)}">
    <p class="pgMeta"><span>${LABEL[p.type]}</span><time data-left="${esc(p.id)}">${timeLeft(p)}</time></p>
    <h3>${esc(p.question)}</h3>
    ${p.note && !isClosed(p) ? `<p class="pgNote">${esc(p.note)}</p>` : ""}
    <div class="pgBody">${pollBody(p)}</div>
  </article>`;

$("#pgOpen").innerHTML =
  POLLS.filter((p) => !isClosed(p))
    .map(pollCard)
    .join("") || `<p class="pgEmpty">No poll is open right now.</p>`;
$("#pgClosed").innerHTML = POLLS.filter(isClosed).map(pollCard).join("");

function cast(card, value) {
  const p = POLLS.find((x) => x.id === card.dataset.poll);
  if (!me) return needLogin("vote");
  if (isClosed(p) || mine.votes[p.id] !== undefined) return;
  const from = card.getBoundingClientRect();
  mine.votes[p.id] = value;
  save();
  $(".pgBody", card).innerHTML = pollBody(p);
  card.classList.add("voted");
  emit("pg:vote", { from });
}

$("#panel-polls").addEventListener("change", (e) => {
  const form = e.target.closest("form[data-kind]");
  if (!form || form.dataset.kind === "text") return;
  const p = POLLS.find(
    (x) => x.id === form.closest("[data-poll]").dataset.poll,
  );
  const picked = $$("input:checked", form);
  $(".pgBtn", form).disabled = !picked.length;
  if (p.type === "multiple")
    $$("input", form).forEach(
      (i) => (i.disabled = !i.checked && picked.length >= p.max),
    );
});
$("#panel-polls").addEventListener("submit", (e) => {
  e.preventDefault();
  const card = e.target.closest("[data-poll]");
  if (e.target.dataset.kind === "text") {
    if (!e.target.elements.answer.value.trim())
      return toast("Write something first.");
    cast(card, true); // only the fact that it was sent is remembered
  } else {
    const picked = $$("input:checked", e.target).map((i) => i.value);
    if (picked.length) cast(card, picked);
  }
});
$("#panel-polls").addEventListener("click", (e) => {
  const star = e.target.closest("[data-star]");
  if (star) cast(star.closest("[data-poll]"), Number(star.dataset.star));
});
setInterval(
  () =>
    $$("[data-left]").forEach(
      (el) =>
        (el.textContent = timeLeft(
          POLLS.find((p) => p.id === el.dataset.left),
        )),
    ),
  30000,
);

/* ==========================================================================
   Suggestions
   ========================================================================== */
const view = { sort: "votes", category: "" };
const openThreads = new Set();
const ideas = () => [...SUGGESTIONS, ...store.posts];
const votesOf = (s) =>
  s.votes +
  Object.values(store.users).filter((u) => u.up.includes(s.id)).length;
const commentsOf = (s) => [...s.comments, ...(store.comments[s.id] ?? [])];

function ago(date) {
  const days = Math.floor((Date.now() - new Date(date)) / 86400000);
  return days <= 0
    ? "today"
    : days === 1
      ? "yesterday"
      : days < 31
        ? `${days} days ago`
        : `${Math.floor(days / 30)} mo ago`;
}
const initials = (name) =>
  name === "Anonymous"
    ? "?"
    : name
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0])
        .join("")
        .toUpperCase();
const hue = (name) =>
  [...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);

function ideaCard(s, i) {
  const up = mine.up.includes(s.id);
  const votes = votesOf(s);
  const comments = commentsOf(s);
  const open = openThreads.has(s.id);
  return `<li class="pgIdea pgReveal" data-idea="${esc(s.id)}" style="--i:${i}">
    <article class="pgCard">
      <header><span class="pgFace" style="--hue:${hue(s.author)}">${esc(initials(s.author))}</span>
        <span><b>${esc(s.author)}</b><small>${ago(s.date)} · ${esc(s.category)}</small></span>
        <span class="pgStatus ${s.status}">${STATUS[s.status]}</span></header>
      <h3>${esc(s.title)}</h3>
      <p>${esc(s.details)}</p>
      ${votes >= 30 && s.status !== "done" ? `<p class="pgHot">🔥 Getting attention</p>` : ""}
      <footer>
        <button type="button" class="pgUp" data-up aria-pressed="${up}" aria-label="Upvote, ${votes} so far">▲ <b>${votes}</b></button>
        <button type="button" class="pgTalk" data-talk aria-expanded="${open}">💬 ${comments.length} comment${comments.length === 1 ? "" : "s"}</button>
      </footer>
      <div class="pgThread" ${open ? "" : "hidden"}>
        <ul>${comments.map((c) => `<li><b>${esc(c.author)}</b> ${esc(c.text)}</li>`).join("")}</ul>
        ${
          me
            ? `<form class="pgReply"><input name="text" maxlength="200" placeholder="Add a comment" aria-label="Add a comment" required /><button class="pgBtn">Post</button></form>`
            : `<p class="pgTotal"><a href="${AUTH}">Log in</a> to comment.</p>`
        }
      </div>
    </article>
  </li>`;
}

function drawIdeas() {
  const list = ideas()
    .filter((s) => !view.category || s.category === view.category)
    .sort((a, b) =>
      view.sort === "votes"
        ? votesOf(b) - votesOf(a)
        : new Date(b.date) - new Date(a.date),
    );
  $("#pgIdeas").innerHTML = list.map(ideaCard).join("");
  $("#pgEmpty").hidden = list.length > 0;
  emit("pg:cards");
}

/* redraw one card without moving the others */
function refresh(li) {
  const s = ideas().find((x) => x.id === li.dataset.idea);
  const box = document.createElement("ul");
  box.innerHTML = ideaCard(s, 0);
  li.innerHTML = box.firstElementChild.innerHTML;
  return li;
}

$("#pgIdeas").addEventListener("click", (e) => {
  const li = e.target.closest("[data-idea]");
  if (!li) return;
  const id = li.dataset.idea;
  if (e.target.closest("[data-up]")) {
    if (!me) return needLogin("upvote");
    const at = mine.up.indexOf(id);
    at < 0 ? mine.up.push(id) : mine.up.splice(at, 1);
    save();
    const button = $("[data-up]", refresh(li));
    button.focus({ preventScroll: true });
    if (at < 0) button.classList.add("pop");
  } else if (e.target.closest("[data-talk]")) {
    openThreads.has(id) ? openThreads.delete(id) : openThreads.add(id);
    $("[data-talk]", refresh(li)).focus({ preventScroll: true });
  }
});
$("#pgIdeas").addEventListener("submit", (e) => {
  e.preventDefault();
  const li = e.target.closest("[data-idea]");
  const text = e.target.elements.text.value.trim();
  if (!text || !me) return;
  (store.comments[li.dataset.idea] ??= []).push({ author: me, text });
  save();
  $("input", refresh(li)).focus({ preventScroll: true });
});

const category = $("#pgCategory");
CATEGORIES.forEach((c) => category.add(new Option(c)));
category.addEventListener("change", () => {
  view.category = category.value;
  drawIdeas();
});
$("#pgSort").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-sort]");
  if (!btn) return;
  view.sort = btn.dataset.sort;
  $$("#pgSort button").forEach((b) =>
    b.setAttribute("aria-pressed", String(b === btn)),
  );
  drawIdeas();
});

/* ---------- write a new idea ---------- */
$("#pgComposer").innerHTML = me
  ? `<form id="pgPost" class="pgCard">
      <h2>Share your idea</h2>
      <input name="title" maxlength="80" placeholder="Title of your idea" aria-label="Title" required />
      <textarea name="details" rows="3" maxlength="600" placeholder="What should we do, and why?" aria-label="Details" required></textarea>
      <div class="pgRow">
        <select name="category" aria-label="Category">${CATEGORIES.map((c) => `<option>${c}</option>`).join("")}</select>
        <label class="pgAnon"><input type="checkbox" name="anon" /> Post anonymously</label>
        <button class="pgBtn">Post</button>
      </div>
    </form>`
  : `<div class="pgCard pgLocked"><h2>Have an idea?</h2><p>Log in as a member to post it, upvote and comment.</p><a class="pgBtn" href="${AUTH}">Log in</a></div>`;

$("#pgPost")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const { title, details, category: cat, anon } = e.target.elements;
  if (!title.value.trim() || !details.value.trim())
    return toast("Add a title and some details.");
  const id = `u${Date.now()}`;
  store.posts.push({
    id,
    title: title.value.trim(),
    details: details.value.trim(),
    category: cat.value,
    author: anon.checked ? "Anonymous" : me,
    date: new Date().toISOString(),
    votes: 0,
    status: "new",
    comments: [],
  });
  save();
  e.target.reset();
  view.sort = "date";
  view.category = category.value = "";
  $$("#pgSort button").forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.sort === "date")),
  );
  drawIdeas();
  const card = $(`[data-idea="${id}"]`);
  card.classList.add("in", "fresh");
  card.scrollIntoView({
    block: "center",
    behavior: calm() ? "auto" : "smooth",
  });
  toast("Your idea is on the board.");
});

/* ---------- tabs ---------- */
function show(name, focus) {
  $$("[data-tab]").forEach((t) => {
    const on = t.dataset.tab === name;
    t.setAttribute("aria-selected", String(on));
    t.tabIndex = on ? 0 : -1;
    if (on && focus) t.focus();
  });
  $("#panel-polls").hidden = name !== "polls";
  $("#panel-ideas").hidden = name !== "ideas";
  history.replaceState(null, "", `#${name}`);
  emit("pg:tab", { name });
  emit("pg:cards");
}
$$("[data-tab]").forEach((t) => {
  t.addEventListener("click", () => show(t.dataset.tab));
  t.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight")
      show(t.dataset.tab === "polls" ? "ideas" : "polls", true);
  });
});

drawIdeas();
show(location.hash === "#ideas" ? "ideas" : "polls");
