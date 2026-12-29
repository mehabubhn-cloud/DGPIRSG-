/* ==========================================================================
   Questions & Answers page: search, signpost, answers, pop-ups, problem
   solver, question box and the scenery that changes as you scroll.
   The words are in data/faqData.js.
   ========================================================================== */
import {
  renderHeader,
  setHeaderTint,
  clearHeaderTint,
} from "../component/header.js";
import { renderFooter } from "../component/footer.js";
import {
  GROUP,
  TOPICS,
  FAQ,
  LADDER,
  LAWS,
  GAINS,
  STAGES,
  JOIN,
  PAGES,
  FIXES,
} from "../../data/faqData.js";
import { SCENES } from "./faqScenery.js";

renderHeader("#mainHeader", "off");
renderFooter("#footer");

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (t) =>
  String(t ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
/* put the group's details into a sentence; empty ones are marked */
const fill = (t) =>
  esc(t).replace(/\{(\w+)\}/g, (_, key) =>
    GROUP[key]
      ? esc(GROUP[key])
      : '<mark class="qaTodo">Your group will add this</mark>',
  );
const plainText = (t) => t.replace(/\{(\w+)\}/g, (_, key) => GROUP[key] || "");

const body = document.body;
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const still = () => reduce.matches || body.classList.contains("qa-plain");
const smooth = () => (still() ? "auto" : "smooth");

const store = {
  read(key, fallback) {
    try {
      return JSON.parse(sessionStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  },
  write(key, value) {
    try {
      sessionStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage blocked */
    }
  },
};

/* ---------- the page ---------- */
const answer = (f) => `<details class="qaItem qaReveal" id="q-${f.id}">
  <summary><span>${esc(f.q)}</span><i aria-hidden="true"></i></summary>
  <div class="qaAnswer">
    ${f.a.map((p) => `<p>${fill(p)}</p>`).join("")}
    ${f.links ? `<div class="qaRow">${f.links.map(([label, href]) => `<a class="qaBtn small" href="${href}">${label} →</a>`).join("")}</div>` : ""}
    <div class="qaVote"><span>Did this help?</span>
      <button type="button" data-vote="yes" aria-pressed="false">👍 Yes</button>
      <button type="button" data-vote="no" aria-pressed="false">👎 No</button>
      <button type="button" data-copy="${f.id}">🔗 Copy link</button>
    </div>
  </div>
</details>`;

const list = (topic, title = "Questions people ask") => {
  const items = FAQ.filter((f) => f.topic === topic);
  return items.length
    ? `<div class="qaList"><h3 class="qaSub qaReveal">${title}</h3>${items.map(answer).join("")}</div>`
    : "";
};

const FEATURES = {
  scouting: () => `
    <h3 class="qaSub qaReveal">One movement, three steps</h3>
    <div class="qaLadder">${LADDER.map(
      (
        s,
        i,
      ) => `<button type="button" class="qaStep qaReveal qaTilt" data-ladder="${i}" style="--i:${i}">
      <span class="qaBig" aria-hidden="true">${s.icon}</span><b>${s.name}</b><small>${s.ages} years</small><em>“${s.motto}”</em></button>`,
    ).join("")}</div>
    <h3 class="qaSub qaReveal">The seven Scout Laws</h3>
    <p class="qaHint">A Scout is… tap a stone to see what it means.</p>
    <div class="qaLaws">${LAWS.map(([name], i) => `<button type="button" class="qaStone qaReveal" data-law="${i}" style="--i:${i}"><b>${i + 1}</b><span>${name}</span></button>`).join("")}</div>`,

  rover: () => `
    <h3 class="qaSub qaReveal">What you gain</h3>
    <div class="qaGains">${GAINS.map(
      (
        g,
        i,
      ) => `<button type="button" class="qaGain qaReveal qaTilt" data-gain="${i}" style="--i:${i % 4}">
      <span class="qaBig" aria-hidden="true">${g.icon}</span><b>${g.name}</b><small>Tap to see more</small></button>`,
    ).join("")}</div>
    <h3 class="qaSub qaReveal">The rover's climb</h3>
    <ol class="qaClimb" id="qaClimb">${STAGES.map(
      (
        s,
        i,
      ) => `<li class="qaReveal" style="--i:${i}"><span class="qaPeg" aria-hidden="true">${i + 1}</span>
      <div><b>${s.name}</b><small lang="bn">${s.bn}</small><p>${s.text}</p></div></li>`,
    ).join("")}
      <li class="qaSummit qaReveal"><span class="qaPeg" aria-hidden="true">🏔️</span><div><b>President's Rover Scout Award</b><p>The highest award for a Rover. Not a stage everyone must reach, but a goal to climb for.</p></div></li></ol>`,

  join: () => `
    <ol class="qaPath">${JOIN.map((s, i) => `<li class="qaReveal qaTilt" style="--i:${i}"><span class="qaBig" aria-hidden="true">${s.icon}</span><small>Step ${i + 1}</small><b>${s.title}</b><p>${fill(s.text)}</p></li>`).join("")}</ol>
    <div class="qaRow center qaReveal"><a class="qaBtn" href="../../HTML/authPage/auth.html#register">📝 Sign up now</a></div>`,

  site: () => `
    <p class="qaHint">Tap a page to learn what it is for and how to use it.</p>
    <div class="qaTiles">${PAGES.map((p, i) => `<button type="button" class="qaTile qaReveal qaTilt" data-site="${i}" style="--i:${i % 5}"><span aria-hidden="true">${p.icon}</span><b>${p.name}</b></button>`).join("")}</div>`,

  fix: () => `
    <p class="qaHint">What is going wrong?</p>
    <div class="qaFixes">${FIXES.map((f, i) => `<button type="button" class="qaFix qaReveal" data-fix="${f.id}" style="--i:${i % 4}"><span aria-hidden="true">${f.icon}</span><b>${f.title}</b></button>`).join("")}</div>`,

  ask: () => `
    <div class="qaLetter qaReveal">
      <form id="qaForm" novalidate>
        <label>About<select name="topic">${TOPICS.filter((t) => t.id !== "ask")
          .map((t) => `<option>${t.short}</option>`)
          .join("")}</select></label>
        <label>Your question<textarea name="text" rows="4" maxlength="400" placeholder="Write it in your own words"></textarea></label>
        <p class="qaCount"><span id="qaCount">0</span> / 400</p>
        <p class="qaErr" id="qaErr" role="alert"></p>
        <button class="qaBtn">✉️ Save my question</button>
      </form>
      <p class="qaNote">This is <b>not sent to anyone</b> yet. Save it, press Copy and send it to your leader.<br />Who to contact: ${fill("{contact}")}</p>
    </div>
    <ul class="qaMine" id="qaMine"></ul>`,
};

$("#qaSections").innerHTML = TOPICS.map(
  (
    t,
    n,
  ) => `<section class="qaSection" id="s-${t.id}" data-scene="${t.id}" style="--h:${t.hue}">
    <header class="qaBoard qaReveal"><span class="qaBoardIcon" aria-hidden="true">${t.icon}</span><p>Signpost ${n + 1} of ${TOPICS.length}</p><h2>${t.title}</h2><p>${t.line}</p></header>
    ${FEATURES[t.id]()}
    ${list(t.id, t.id === "fix" ? "More help" : "Questions people ask")}
  </section>`,
).join("");

$("#qaPost").innerHTML =
  `<span class="qaPole" aria-hidden="true"></span>${TOPICS.map(
    (t, i) =>
      `<a href="#s-${t.id}" class="${i % 2 ? "right" : "left"}" style="--i:${i};--h:${t.hue}"><span aria-hidden="true">${t.icon}</span> ${t.id === "ask" ? "Ask a question" : t.short}</a>`,
  ).join("")}`;
$("#qaNav").innerHTML = TOPICS.map(
  (t) =>
    `<a href="#s-${t.id}" data-nav="${t.id}"><span aria-hidden="true">${t.icon}</span> ${t.short}</a>`,
).join("");
const CHIPS = ["how-join", "what-rover", "gain", "login-with", "sections"];
$("#qaChips").innerHTML = CHIPS.map(
  (id) =>
    `<button type="button" data-open="${id}">${esc(FAQ.find((f) => f.id === id).q)}</button>`,
).join("");

/* ---------- jumping to an answer ---------- */
function openAnswer(id) {
  const item = document.getElementById(`q-${id}`);
  if (!item) return false;
  item.open = true;
  item.classList.add("seen");
  item.scrollIntoView({ behavior: smooth(), block: "center" });
  item.classList.remove("found");
  void item.offsetWidth; // start the highlight again
  item.classList.add("found");
  $("summary", item).focus({ preventScroll: true });
  return true;
}

/* ---------- search across questions, problems and pages ---------- */
const INDEX = [
  ...FAQ.map((f) => ({
    kind: "Question",
    title: f.q,
    text: `${f.q} ${f.a.map(plainText).join(" ")}`,
    go: () => openAnswer(f.id),
  })),
  ...FIXES.map((f) => ({
    kind: "Fix",
    title: f.title,
    text: `${f.title} ${f.steps.map((s) => `${s[0]} ${s[1]}`).join(" ")}`,
    go: () => openFix(f.id),
  })),
  ...PAGES.map((p, i) => ({
    kind: "Page",
    title: p.name,
    text: `${p.name} ${p.what} ${p.how.join(" ")}`,
    go: () => openSite(i),
  })),
  ...GAINS.map((g, i) => ({
    kind: "Gain",
    title: g.name,
    text: `${g.name} ${g.text}`,
    go: () => openGain(i),
  })),
  ...LAWS.map(([name, text], i) => ({
    kind: "Scout Law",
    title: name,
    text: `law ${name} ${text}`,
    go: () => openLaw(i),
  })),
];
/* words that say nothing on their own */
const SKIP = new Set(
  "a an the is are am i do does how what can to of in on for my me and or it this that with be".split(
    " ",
  ),
);
function search(query) {
  const all = query
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
  const words = all.filter((w) => !SKIP.has(w));
  const use = words.length ? words : all;
  if (!use.length) return [];
  /* a title that contains the typed words in order comes first */
  const norm = (t) =>
    t
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim();
  const phrase = norm(query);
  return INDEX.map((item) => {
    const title = item.title.toLowerCase();
    const text = item.text.toLowerCase();
    const starts = (hay, w) =>
      new RegExp(`(^|[^\\p{L}\\p{N}])${w}`, "u").test(hay);
    const found = use.filter((w) => starts(text, w)).length;
    const score =
      found * 2 +
      use.filter((w) => starts(title, w)).length * 3 +
      (norm(title).includes(phrase) ? 50 : 0);
    return { item, found, score };
  })
    .filter((r) => r.found >= Math.ceil(use.length / 2))
    .sort((a, b) => b.found - a.found || b.score - a.score)
    .slice(0, 6)
    .map((r) => r.item);
}

const find = $("#qaFind");
const hits = $("#qaHits");
let results = [];
function showHits() {
  results = search(find.value);
  hits.hidden = !find.value.trim();
  hits.innerHTML = results.length
    ? results
        .map(
          (r, i) =>
            `<button type="button" data-hit="${i}"><small>${r.kind}</small>${esc(r.title)}</button>`,
        )
        .join("")
    : '<p>Nothing found. Try another word, or <button type="button" data-ask>write your question</button>.</p>';
}
const closeHits = () => (hits.hidden = true);
find.addEventListener("input", showHits);
find.addEventListener("focus", () => find.value.trim() && showHits());
find.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeHits();
  if (e.key === "ArrowDown") {
    e.preventDefault();
    $("button", hits)?.focus();
  }
  if (e.key === "Enter" && results[0]) {
    e.preventDefault();
    closeHits();
    results[0].go();
  }
});
hits.addEventListener("keydown", (e) => {
  const buttons = $$("button", hits);
  const at = buttons.indexOf(document.activeElement);
  if (e.key === "ArrowDown")
    buttons[Math.min(at + 1, buttons.length - 1)]?.focus();
  else if (e.key === "ArrowUp") (at > 0 ? buttons[at - 1] : find).focus();
  else if (e.key === "Escape") {
    find.focus();
    closeHits();
  } else return;
  e.preventDefault();
});
hits.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  closeHits();
  if ("ask" in b.dataset) startQuestion(find.value);
  else results[Number(b.dataset.hit)].go();
});
document.addEventListener(
  "click",
  (e) => !e.target.closest(".qaSearch") && closeHits(),
);

/* ---------- pop-up ---------- */
const pop = $("#qaPop");
const popBody = $("#qaPopBody");
function popup(icon, title, html, hue) {
  $("#qaPopIcon").textContent = icon;
  $("#qaPopTitle").textContent = title;
  popBody.innerHTML = html;
  pop.style.setProperty("--h", hue);
  if (!pop.open) pop.showModal();
  body.classList.add("qa-locked");
  pop.focus({ preventScroll: true });
  pop.scrollTop = 0;
}
pop.addEventListener("close", () => {
  if (pop.open) return;
  body.classList.remove("qa-locked");
  $("#faqPage").append($("#qaToast"));
});
$("#qaClose").addEventListener("click", () => pop.close());
pop.addEventListener("pointerdown", (e) => {
  if (e.target !== pop) return;
  const r = pop.getBoundingClientRect();
  if (
    e.clientX < r.left ||
    e.clientX > r.right ||
    e.clientY < r.top ||
    e.clientY > r.bottom
  )
    pop.close();
});

const stepper = (kind, i, count) =>
  `<div class="qaRow between"><button type="button" class="qaBtn ghost" data-${kind}="${(i + count - 1) % count}">← Back</button><span>${i + 1} / ${count}</span><button type="button" class="qaBtn" data-${kind}="${(i + 1) % count}">Next →</button></div>`;

function openLadder(i) {
  const s = LADDER[i];
  popup(
    s.icon,
    s.name,
    `<p class="qaPill">${s.ages} years · “${s.motto}”</p><p>${s.text}</p>${stepper("ladder", i, LADDER.length)}`,
    205,
  );
}
function openLaw(i) {
  const [name, text] = LAWS[i];
  popup(
    "⚜️",
    name,
    `<p class="qaPill">Scout Law ${i + 1} of ${LAWS.length}</p><p>${text}</p>${stepper("law", i, LAWS.length)}`,
    205,
  );
}
function openGain(i) {
  const g = GAINS[i];
  popup(
    g.icon,
    g.name,
    `<p>${g.text}</p><p class="qaTry"><b>Try this</b>${g.try}</p>${stepper("gain", i, GAINS.length)}`,
    135,
  );
}
function openSite(i) {
  const p = PAGES[i];
  popup(
    p.icon,
    p.name,
    `<p>${p.what}</p><ol class="qaHow">${p.how.map((h) => `<li>${h}</li>`).join("")}</ol><div class="qaRow center"><a class="qaBtn" href="${p.href}">Open this page →</a></div>`,
    262,
  );
}

/* ---------- the problem solver: one thing to try at a time ---------- */
let fixing = null;
let step = 0;
function drawFix(state) {
  const f = fixing;
  const dots = `<div class="qaDots" aria-hidden="true">${f.steps.map((_, i) => `<i class="${i < step || state === "none" ? "done" : i === step ? "now" : ""}"></i>`).join("")}</div>`;
  let html;
  if (state === "fixed") {
    html = `<div class="qaDone"><span aria-hidden="true">🎉</span><h3>Sorted!</h3><p>Glad that worked.</p><button type="button" class="qaBtn" data-shut>Close</button></div>`;
  } else if (state === "none") {
    html = `${dots}<div class="qaDone"><span aria-hidden="true">🧭</span><h3>Still not working</h3><p>Write it down with what you tried, then send it to your leader.</p>
      <div class="qaRow center"><button type="button" class="qaBtn" data-report>Write it down</button><button type="button" class="qaBtn ghost" data-restart>Start again</button></div></div>`;
  } else {
    const [title, text, href] = f.steps[step];
    html = `${dots}<div class="qaFixStep"><p class="qaPill">Try this · ${step + 1} of ${f.steps.length}</p><h3>${title}</h3><p>${text}</p>
      ${href ? `<a class="qaBtn small" href="${href}">Open →</a>` : ""}</div>
      <p class="qaAskLine">Did that fix it?</p>
      <div class="qaRow center"><button type="button" class="qaBtn" data-yes>✅ Yes</button><button type="button" class="qaBtn alt" data-no>Not yet →</button></div>
      ${step ? '<div class="qaRow center"><button type="button" class="qaLink" data-prev>← Previous step</button></div>' : ""}`;
  }
  popup(f.icon, f.title, html, 354);
}
function openFix(id) {
  fixing = FIXES.find((f) => f.id === id);
  step = 0;
  drawFix();
}

popBody.addEventListener("click", (e) => {
  const t = e.target.closest("button");
  if (!t) return;
  const d = t.dataset;
  if (d.ladder) openLadder(Number(d.ladder));
  else if (d.law) openLaw(Number(d.law));
  else if (d.gain) openGain(Number(d.gain));
  else if ("yes" in d) drawFix("fixed");
  else if ("no" in d) {
    step += 1;
    if (step < fixing.steps.length) drawFix();
    else drawFix("none");
  } else if ("prev" in d) {
    step -= 1;
    drawFix();
  } else if ("restart" in d) openFix(fixing.id);
  else if ("shut" in d) pop.close();
  else if ("report" in d) {
    const tried = fixing.steps.map((s) => s[0]).join(", ");
    const text = `${fixing.title}. I tried: ${tried}.`;
    pop.close();
    startQuestion(text, "Fix a problem");
  }
});

/* ---------- small messages ---------- */
let toastTimer;
function say(text) {
  const box = $("#qaToast");
  box.textContent = text;
  box.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.remove("show"), 2600);
}
async function copy(text, done) {
  try {
    await navigator.clipboard.writeText(text);
    say(done);
  } catch {
    say("Copying is blocked here. Select the text and copy it yourself.");
  }
}

/* ---------- the question box ---------- */
const form = $("#qaForm");
let mine = store.read("dgpirs-questions", []);
function drawMine() {
  $("#qaMine").innerHTML = mine.length
    ? `<li class="qaMineHead">Saved in this tab (${mine.length})</li>${mine
        .map(
          (m, i) =>
            `<li><small>${esc(m.topic)}</small><p>${esc(m.text)}</p><div class="qaRow"><button type="button" class="qaBtn small" data-take="${i}">📋 Copy</button><button type="button" class="qaBtn small ghost" data-drop="${i}">Remove</button></div></li>`,
        )
        .join("")}`
    : "";
}
function count() {
  $("#qaCount").textContent = form.elements.text.value.length;
}
function startQuestion(text, topic) {
  const box = form.elements.text;
  box.value = text.slice(0, 400);
  if (topic) form.elements.topic.value = topic;
  count();
  $("#s-ask .qaLetter").classList.add("seen");
  $("#s-ask .qaLetter").scrollIntoView({ behavior: smooth(), block: "center" });
  box.focus({ preventScroll: true });
}
form.addEventListener("input", () => {
  count();
  $("#qaErr").textContent = "";
});
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = form.elements.text.value.trim();
  if (text.length < 8 || /^About “.*”:$/.test(text)) {
    $("#qaErr").textContent = "Please write a little more.";
    return;
  }
  mine.unshift({ topic: form.elements.topic.value, text });
  mine = mine.slice(0, 10);
  store.write("dgpirs-questions", mine);
  form.elements.text.value = "";
  count();
  drawMine();
  say("Saved. Press Copy to send it to someone.");
  if (!still()) {
    const plane = document.createElement("span");
    plane.className = "qaPlane";
    plane.setAttribute("aria-hidden", "true");
    plane.textContent = "✈️";
    $(".qaLetter").append(plane);
    setTimeout(() => plane.remove(), 1500);
  }
});
$("#qaMine").addEventListener("click", (e) => {
  const t = e.target.closest("button");
  if (!t) return;
  if (t.dataset.take) {
    const m = mine[Number(t.dataset.take)];
    copy(`Question (${m.topic}): ${m.text}`, "Copied.");
  } else {
    mine.splice(Number(t.dataset.drop), 1);
    store.write("dgpirs-questions", mine);
    drawMine();
  }
});
drawMine();

/* ---------- clicks on the page ---------- */
$("#faqPage").addEventListener("click", (e) => {
  if (e.target.closest("#qaPop")) return;
  const t = e.target.closest("button");
  if (!t) return;
  const d = t.dataset;
  if (d.open) openAnswer(d.open);
  else if (d.ladder) openLadder(Number(d.ladder));
  else if (d.law) openLaw(Number(d.law));
  else if (d.gain) openGain(Number(d.gain));
  else if (d.site) openSite(Number(d.site));
  else if (d.fix) openFix(d.fix);
  else if (d.copy)
    copy(`${location.href.split("#")[0]}#q-${d.copy}`, "Link copied.");
  else if (d.vote) {
    $$("[data-vote]", t.parentElement).forEach((b) =>
      b.setAttribute("aria-pressed", String(b === t)),
    );
    if (d.vote === "yes") say("Thank you!");
    else {
      const q = $("summary span", t.closest(".qaItem")).textContent;
      say("Sorry. You can write what is missing below.");
      startQuestion(`About “${q}”: `);
    }
  }
});

/* ---------- scenery that follows the reading ---------- */
const world = document.createElement("div");
world.className = "qaWorld";
world.setAttribute("aria-hidden", "true");
world.innerHTML = Object.entries(SCENES)
  .map(
    ([id, html]) =>
      `<div class="qaScene qs-${id}" data-id="${id}">${html}</div>`,
  )
  .join("");
body.prepend(world);

let scene = "";
function setScene(id) {
  if (id === scene) return;
  scene = id;
  body.dataset.scene = id;
  $$(".qaScene", world).forEach((s) =>
    s.classList.toggle("on", s.dataset.id === id),
  );
  $$("#qaNav a").forEach((a) => {
    const on = a.dataset.nav === id;
    a.classList.toggle("on", on);
    if (on) {
      a.setAttribute("aria-current", "true");
      const nav = a.parentElement;
      nav.scrollTo({
        left: a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2,
        behavior: smooth(),
      });
    } else a.removeAttribute("aria-current");
  });
  tint();
}
function tint() {
  if (body.classList.contains("qa-plain")) return clearHeaderTint();
  const h = TOPICS.find((t) => t.id === scene)?.hue ?? 205;
  setHeaderTint({
    h,
    s: 52,
    h2: (h + 45) % 360,
    hiL: `hsl(${h} 70% 30%)`,
    hiD: `hsl(${h} 82% 72%)`,
  });
}

let waiting = false;
function onScroll() {
  if (waiting) return;
  waiting = true;
  requestAnimationFrame(() => {
    waiting = false;
    const line = innerHeight * 0.45;
    const current = $$("[data-scene]", $("#faqPage")).findLast(
      (s) => s.getBoundingClientRect().top <= line,
    );
    setScene(current?.dataset.scene ?? "hero");
    /* the climbing line fills as you pass the stages */
    const climb = $("#qaClimb");
    const r = climb.getBoundingClientRect();
    climb.style.setProperty(
      "--p",
      Math.min(1, Math.max(0, (innerHeight * 0.75 - r.top) / r.height)),
    );
    world.style.setProperty("--y", still() ? 0 : Math.min(scrollY, 4000));
  });
}
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", onScroll);

/* ---------- reveal on scroll ---------- */
body.classList.add("qa-ready");
const seen = new IntersectionObserver(
  (entries) =>
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("seen");
      seen.unobserve(en.target);
    }),
  { rootMargin: "0px 0px -6% 0px" },
);
$$(".qaReveal").forEach((el) => seen.observe(el));

/* ---------- tilt on computers with a mouse ---------- */
if (matchMedia("(pointer: fine)").matches) {
  let tilted = null;
  const level = () => {
    tilted?.style.removeProperty("--rx");
    tilted?.style.removeProperty("--ry");
    tilted = null;
  };
  $("#faqPage").addEventListener("pointermove", (e) => {
    const card = e.target.closest(".qaTilt");
    if (card !== tilted) level();
    if (!card || still()) return;
    tilted = card;
    const r = card.getBoundingClientRect();
    card.style.setProperty(
      "--rx",
      `${((e.clientY - r.top) / r.height - 0.5) * -14}deg`,
    );
    card.style.setProperty(
      "--ry",
      `${((e.clientX - r.left) / r.width - 0.5) * 16}deg`,
    );
  });
  $("#faqPage").addEventListener("pointerleave", level);
}

/* ---------- theme switch ---------- */
$("#qaSwitch").addEventListener("click", (e) => {
  const anchor = $$(".qaSection").find(
    (s) => s.getBoundingClientRect().bottom > innerHeight * 0.4,
  );
  const before = anchor?.getBoundingClientRect().top;
  const plain = body.classList.toggle("qa-plain");
  e.currentTarget.setAttribute("aria-checked", String(!plain));
  if (anchor)
    scrollBy({
      top: anchor.getBoundingClientRect().top - before,
      behavior: "instant",
    });
  tint();
});
document.documentElement.style.overflowAnchor = "none";

setScene("hero");
onScroll();
/* a shared link such as faq.html#q-fee opens that answer */
const fromHash = () =>
  location.hash.startsWith("#q-") && openAnswer(location.hash.slice(3));
addEventListener("hashchange", fromHash);
if (location.hash.startsWith("#q-")) setTimeout(fromHash, 150);
