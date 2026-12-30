// Everything below the top of the page.
import {
  LINKS,
  CODES,
  UNIT_COLORS,
  PLACES,
  KIT,
  STAGES,
  MOMENTS,
  RECORD,
  STEPS,
  QUIZ,
} from "../../data/homeData.js";
import {
  $,
  $$,
  esc,
  reduced,
  session,
  countUp,
  findUnit,
  memberCount,
  drawing,
  fallBack,
} from "./homeTools.js";

/* ---------- popup (notices and photos) ---------- */
const pop = $("#hpPop");
function openPop(title, html) {
  $("#hpPopTitle").textContent = title;
  $("#hpPopBody").innerHTML = html;
  if (!pop.open) pop.showModal();
}
$("#hpPopClose").addEventListener("click", () => pop.close());
pop.addEventListener("click", (e) => {
  if (e.target === pop) pop.close();
});

/* ==========================================================================
   The 3D subunit ring
   ========================================================================== */
function setupRing(data) {
  const stage = $("#hpRingStage");
  const ring = $("#hpRing");
  ring.innerHTML = CODES.map((code, i) => {
    const u = findUnit(data.units, code) || {};
    const line = u.tagline || u.identity?.slogan || u.identity?.motto || "";
    const count = memberCount(data, code);
    return `
      <article class="hpCard" data-ring="${code}" style="--n:${i};--c:${UNIT_COLORS[code].c}">
        <span class="letter">${code}</span>
        <h3>${esc(u.name || `Subunit ${code}`)}</h3>
        ${line ? `<p>${esc(line)}</p>` : ""}
        <small>${count} ${count === 1 ? "member" : "members"}</small>
        <a href="${LINKS.subunit}?unit=${code}">Open unit ${code}</a>
      </article>`;
  }).join("");

  const cards = [...ring.children];
  let angle = 0;
  let drag = null;
  let paused = false;
  let visible = false;

  function draw() {
    ring.style.setProperty("--angle", `${angle}deg`);
    const front = ((Math.round(-angle / 60) % 6) + 6) % 6;
    cards.forEach((card, i) => {
      card.style.opacity =
        0.35 + (0.65 * (Math.cos(((i * 60 + angle) * Math.PI) / 180) + 1)) / 2;
      card.classList.toggle("front", i === front);
      $("a", card).tabIndex = i === front ? 0 : -1;
    });
  }
  const step = (d) => {
    angle = Math.round(angle / 60) * 60 - d * 60;
    draw();
  };
  $("#hpRingPrev").addEventListener("click", () => step(-1));
  $("#hpRingNext").addEventListener("click", () => step(1));

  /* a card at the side turns to the front first */
  cards.forEach((card, i) =>
    card.addEventListener("click", (e) => {
      if (drag?.moved) return e.preventDefault();
      if (card.classList.contains("front")) return;
      e.preventDefault();
      angle += ((((-i * 60 - angle) % 360) + 540) % 360) - 180;
      draw();
    }),
  );

  stage.addEventListener(
    "pointerdown",
    (e) => (drag = { x: e.clientX, start: angle, moved: false }),
  );
  stage.addEventListener("pointermove", (e) => {
    if (!drag || drag.done) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) < 8) return;
    drag.moved = true;
    stage.setPointerCapture(e.pointerId);
    stage.classList.add("dragging");
    angle = drag.start + dx * 0.4;
    draw();
  });
  const release = () => {
    if (!drag || drag.done) return;
    drag.done = true;
    stage.classList.remove("dragging");
    if (drag.moved) {
      angle = Math.round(angle / 60) * 60;
      draw();
    }
  };
  stage.addEventListener("pointerup", release);
  stage.addEventListener("pointercancel", release);
  stage.addEventListener("dragstart", (e) => e.preventDefault());

  const section = $("#s-patrols");
  section.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") paused = true;
  });
  section.addEventListener("pointerleave", () => {
    paused = false;
    release();
  });
  section.addEventListener("focusin", () => (paused = true));
  section.addEventListener("focusout", () => (paused = false));
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(
    section,
  );
  if (!reduced)
    setInterval(() => {
      if (visible && !paused && !document.hidden) step(1);
    }, 3500);
  draw();
}

/* ==========================================================================
   Notices, countdown and subunit events
   ========================================================================== */
const fmt = (d, options = { day: "numeric", month: "short" }) =>
  new Date(d).toLocaleDateString("en-GB", {
    ...options,
    timeZone: "Asia/Dhaka",
  });
const dayKey = (date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(date);
const daysUntil = (day) =>
  Math.round((Date.parse(day) - Date.parse(dayKey(new Date()))) / 864e5);
const clean = (title) => title.replace(/^Urgent:\s*/i, "");

function noticePop(n) {
  const ev = n.event?.isEvent ? n.event : null;
  openPop(
    n.title,
    `
    <p>${esc(n.summary || "")}</p>
    ${
      ev
        ? `<dl class="hpFacts">
      <div><dt>Date</dt><dd>${fmt(ev.startDate)}${ev.startTime ? `, ${esc(ev.startTime)}` : ""}</dd></div>
      ${ev.venue ? `<div><dt>Place</dt><dd>${esc(ev.venue)}</dd></div>` : ""}
    </dl>`
        : ""
    }
    <a class="hpBtn solid" href="${LINKS.notice}?id=${encodeURIComponent(n.id)}">Read the full notice</a>`,
  );
}

function setupNotices(data) {
  const now = Date.now();
  const weight = { URGENT: 3, HIGH: 2, NORMAL: 1, LOW: 0 };
  const live = [...data.notices, ...data.demo]
    .filter((n) => {
      const pub = n.publication || {};
      return (
        n.title &&
        (pub.status || "PUBLISHED") === "PUBLISHED" &&
        (!pub.expiresAt || Date.parse(pub.expiresAt) > now)
      );
    })
    .sort(
      (a, b) =>
        (weight[b.priority] ?? 1) - (weight[a.priority] ?? 1) ||
        Date.parse(b.publication?.publishedAt || 0) -
          Date.parse(a.publication?.publishedAt || 0),
    );
  const list = live.slice(0, 4);
  const board = $("#hpBoard");

  board.innerHTML = list.length
    ? list
        .map(
          (n, i) => `
      <button type="button" class="hpPaper ${esc(String(n.priority || "normal").toLowerCase())}" data-i="${i}" style="--r:${[-2, 1.5, 1.1, -1.4][i]}deg">
        <span class="pin" aria-hidden="true"></span>
        <span class="tag">${n.priority === "URGENT" ? "Urgent" : n.event?.isEvent ? "Event" : "Notice"}</span>
        <b>${esc(clean(n.title))}</b>
        <span class="when">${n.event?.isEvent && n.event.startDate ? `Happens ${fmt(n.event.startDate)}` : `Posted ${fmt(n.publication?.publishedAt || now)}`}</span>
      </button>`,
        )
        .join("")
    : `<p class="hpEmpty">Nothing is pinned right now. New calls will appear here.</p>`;
  board.addEventListener("click", (e) => {
    const b = e.target.closest("[data-i]");
    if (b) noticePop(list[b.dataset.i]);
  });
  $("#hpDemo").hidden = !list.some((n) => data.demo.includes(n));

  const next = live
    .filter(
      (n) =>
        n.event?.isEvent &&
        n.event.startDate &&
        daysUntil(n.event.startDate) >= 0,
    )
    .sort((a, b) => a.event.startDate.localeCompare(b.event.startDate))[0];
  if (!next) return;
  const days = daysUntil(next.event.startDate);
  const box = $("#hpNextEvent");
  box.hidden = false;
  box.innerHTML = `
    <p class="num">${days === 0 ? "Today" : days}</p>
    <p>${days === 0 ? "it is happening" : days === 1 ? "day to go" : "days to go"}</p>
    <h3>${esc(clean(next.title))}</h3>
    <button type="button" class="hpBtn gold small">Details</button>`;
  $("button", box).addEventListener("click", () => noticePop(next));
}

function setupEvents(data) {
  const events = (data.units?.subunits || [])
    .flatMap((u) =>
      (u.activities || []).map((a) => ({
        ...a,
        unit: u.code,
        day: String(a.date || "").slice(0, 10),
      })),
    )
    .filter(
      (a) =>
        a.day.length === 10 &&
        daysUntil(a.day) >= 0 &&
        !["completed", "cancelled"].includes(String(a.status).toLowerCase()),
    )
    .sort((a, b) => a.day.localeCompare(b.day))
    .slice(0, 3);
  $("#hpEvents").innerHTML = events.length
    ? events
        .map((a) => {
          const days = daysUntil(a.day);
          return `
        <a class="hpEvent hpTilt" href="${LINKS.subunit}?unit=${encodeURIComponent(a.unit)}">
          <span class="date"><b>${fmt(a.day, { day: "numeric" })}</b>${fmt(a.day, { month: "short" })}</span>
          <h4>${esc(a.title || "Upcoming program")}</h4>
          <p>${esc(a.description || a.category || "")}</p>
          <span class="foot"><span>${esc(a.location || `Subunit ${a.unit}`)}</span><strong>${days === 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`}</strong></span>
        </a>`;
        })
        .join("")
    : `<p class="hpEmpty">No upcoming events yet. New programs will appear here.</p>`;
}

/* ==========================================================================
   Rucksack
   ========================================================================== */
const ICONS = {
  care: '<rect x="10" y="20" width="44" height="32" rx="7" fill="#f4f1e8"/><path d="M24 20v-6h16v6" fill="none" stroke="#b9b2a0" stroke-width="4"/><path d="M32 27c5 6 8 9 8 13a8 8 0 0 1-16 0c0-4 3-7 8-13Z" fill="#d0303f"/>',
  wild: '<circle cx="32" cy="34" r="23" fill="#c4a35a"/><circle cx="32" cy="34" r="17" fill="#fbf7ea"/><path d="m32 19 6 15H26Z" fill="#d94a3d"/><path d="m32 49-6-15h12Z" fill="#2f5d7c"/><circle cx="32" cy="8" r="4" fill="none" stroke="#c4a35a" stroke-width="3"/>',
  make: '<g fill="none" stroke="#c08a4a" stroke-width="6" stroke-linecap="round"><ellipse cx="30" cy="32" rx="19" ry="21"/><ellipse cx="34" cy="34" rx="12" ry="14"/><path d="M45 46c6 5 9 8 8 12"/></g>',
  lead: '<path d="M22 18c0-14 20-14 20 0" fill="none" stroke="#6b7d74" stroke-width="4"/><rect x="18" y="18" width="28" height="8" rx="3" fill="#35594a"/><rect x="21" y="26" width="22" height="22" rx="5" fill="#ffd873"/><path d="M32 30c5 6 6 8 6 11a6 6 0 0 1-12 0c0-3 1-5 6-11Z" fill="#ef7b35"/><rect x="18" y="48" width="28" height="9" rx="3" fill="#35594a"/>',
  play: '<rect x="12" y="14" width="40" height="40" rx="9" fill="#6b8fd0"/><path d="M32 14v12a6 6 0 1 1 0 12v16M12 34h12a6 6 0 1 0 12 0h16" fill="none" stroke="#f4f6ff" stroke-width="3.5"/>',
  voice:
    '<circle cx="39" cy="38" r="17" fill="#c7ced2"/><path d="M8 22h32v15H20Z" fill="#c7ced2"/><circle cx="39" cy="38" r="7" fill="#5c6a70"/><path d="M45 17l5-9M52 22l8-5" stroke="#ef7b35" stroke-width="4" stroke-linecap="round"/>',
};
const icon = (id) =>
  `<svg viewBox="0 0 64 64" aria-hidden="true">${ICONS[id]}</svg>`;

function setupKit() {
  const packed = [];
  $("#hpShelf").innerHTML = KIT.map(
    (k) =>
      `<button type="button" class="hpItem hpTilt" data-kit="${k.id}" aria-pressed="false">${icon(k.id)}<b>${esc(k.label)}</b><span>${esc(k.means)}</span></button>`,
  ).join("");

  function draw() {
    $$(".hpItem").forEach((b) =>
      b.setAttribute("aria-pressed", String(packed.includes(b.dataset.kit))),
    );
    $("#hpPacked").innerHTML = packed
      .map(
        (id) =>
          `<button type="button" data-out="${id}" aria-label="Take out the ${esc(KIT.find((k) => k.id === id).label)}">${icon(id)}</button>`,
      )
      .join("");
    $("#hpCount").textContent = packed.length
      ? `${packed.length} of 3 packed`
      : "Your rucksack is empty";
    $("#hpPlan").innerHTML = packed.length
      ? `<h3>Start here</h3><ul>${packed
          .map((id) => {
            const k = KIT.find((x) => x.id === id),
              p = PLACES.find((x) => x.id === k.go);
            return `<li><a href="${p.href}"><span aria-hidden="true">${p.icon}</span><b>${esc(p.name)}</b><small>${esc(k.why)}</small></a></li>`;
          })
          .join("")}</ul>`
      : `<p>Pick something from the shelf to see your starting points.</p>`;
  }
  function toggle(id) {
    const at = packed.indexOf(id);
    if (at >= 0) packed.splice(at, 1);
    else {
      if (packed.length === 3) packed.shift(); // the oldest one makes room
      packed.push(id);
    }
    draw();
    const bag = $("#hpBag");
    bag.classList.remove("bump");
    void bag.offsetWidth;
    bag.classList.add("bump");
  }
  $("#hpShelf").addEventListener("click", (e) => {
    const b = e.target.closest("[data-kit]");
    if (b) toggle(b.dataset.kit);
  });
  $("#hpPacked").addEventListener("click", (e) => {
    const b = e.target.closest("[data-out]");
    if (b) toggle(b.dataset.out);
  });
  draw();
}

/* ==========================================================================
   The climb
   ========================================================================== */
function setupClimb() {
  const way = $("#hpWalked");
  const length = way.getTotalLength();
  const at = [0.02, 0.27, 0.52, 0.76, 1];
  const mountain = $("#hpMountain");
  at.forEach((t, i) => {
    const pt = way.getPointAtLength(length * t);
    mountain.insertAdjacentHTML(
      "beforeend",
      `<button type="button" class="hpCampPin${i === 4 ? " summit" : ""}" data-stage="${i}" aria-pressed="false" aria-label="${esc(STAGES[i].name)}" style="left:${pt.x / 4}%;top:${pt.y / 5.4}%">${i === 4 ? "★" : i + 1}</button>`,
    );
  });

  let now = 0;
  function show(i) {
    now = i;
    const s = STAGES[i];
    $$(".hpCampPin").forEach((b) =>
      b.setAttribute("aria-pressed", String(Number(b.dataset.stage) === i)),
    );
    $("#hpStageCard").innerHTML = `
      <p class="where">${i === 4 ? "The summit" : `Stage ${i + 1} of 4`}</p>
      <h3>${esc(s.name)}</h3>
      ${s.bn ? `<p class="bn" lang="bn">${s.bn}</p>` : ""}
      <p>${esc(s.text)}</p>
      <div class="hpActions">
        <button type="button" class="hpBtn line small" data-step="-1" ${i === 0 ? "disabled" : ""}>Back down</button>
        <button type="button" class="hpBtn solid small" data-step="1" ${i === 4 ? "disabled" : ""}>Climb on</button>
      </div>
      <a class="hpLink" href="${LINKS.progress}">See a Rover's progress trail</a>`;
    way.style.strokeDashoffset = String(1 - at[i]);
    const pt = way.getPointAtLength(length * at[i]);
    $("#hpHiker").style.transform = `translate(${pt.x}px, ${pt.y}px)`;
  }
  mountain.addEventListener("click", (e) => {
    const b = e.target.closest("[data-stage]");
    if (b) show(Number(b.dataset.stage));
  });
  $("#hpStageCard").addEventListener("click", (e) => {
    const b = e.target.closest("[data-step]");
    if (b) show(now + Number(b.dataset.step));
  });
  show(0);
}

/* ==========================================================================
   Photos and record
   ========================================================================== */
function setupMoments() {
  const line = $("#hpLine");
  line.innerHTML = MOMENTS.map(
    (m, i) => `
    <button type="button" class="hpPhoto" data-i="${i}" style="--i:${i}">
      <span class="peg" aria-hidden="true"></span>
      <span class="shot"><img src="${m.src}" alt="" loading="lazy" /></span>
      <span class="cap"><span>${esc(m.tag)}</span><b>${esc(m.title)}</b></span>
    </button>`,
  ).join("");
  $$("img", line).forEach((img, i) => fallBack(img, MOMENTS[i].art));
  $$("img[data-fallback]").forEach((img) =>
    fallBack(img, img.dataset.fallback),
  );

  let at = 0;
  function view(i) {
    at = (i + MOMENTS.length) % MOMENTS.length;
    const shot = $$(".shot", line)[at];
    openPop(
      MOMENTS[at].title,
      `<div class="hpBig">${shot.innerHTML}</div>
      <div class="hpPager"><button type="button" class="hpBtn line small" data-go="-1">Previous</button><span>${at + 1} of ${MOMENTS.length}</span><button type="button" class="hpBtn line small" data-go="1">Next</button></div>`,
    );
  }
  line.addEventListener("click", (e) => {
    const b = e.target.closest("[data-i]");
    if (b) view(Number(b.dataset.i));
  });
  $("#hpPopBody").addEventListener("click", (e) => {
    const b = e.target.closest("[data-go]");
    if (b) view(at + Number(b.dataset.go));
  });

  $("#hpRecord").innerHTML = RECORD.map(
    (r) => `
    <a class="hpStat hpTilt" href="${r.href}" target="_blank" rel="noopener">
      <span class="yr">${r.year}</span>
      <span><b data-to="${r.people}">${r.people}</b> people</span>
      <span><b data-to="${r.hours}">${r.hours}</b> scouting hours</span>
      <small>${esc(r.what)}, as reported to World Scouting</small>
    </a>`,
  ).join("");
  const counters = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        countUp(e.target, e.target.dataset.to);
        counters.unobserve(e.target);
      }),
    { threshold: 1 },
  );
  $$("[data-to]").forEach((el) => counters.observe(el));
}

/* ==========================================================================
   Signal lamp and quiz
   ========================================================================== */
const MORSE = Object.fromEntries(
  "A.- B-... C-.-. D-.. E. F..-. G--. H.... I.. J.--- K-.- L.-.. M-- N-. O--- P.--. Q--.- R.-. S... T- U..- V...- W.-- X-..- Y-.-- Z--.. 0----- 1.---- 2..--- 3...-- 4....- 5..... 6-.... 7--... 8---.. 9----."
    .split(" ")
    .map((e) => [e[0], e.slice(1)]),
);

function setupMorse() {
  const lamp = $("#hpMorseLamp");
  const input = $("#hpMorseIn");
  const out = $("#hpMorseOut");
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const encode = () =>
    [...input.value.toUpperCase()]
      .map((c) => (c === " " ? "/" : MORSE[c] || ""))
      .filter(Boolean);
  const UNIT = 220; // keeps flashing under three per second
  let run = 0;
  const write = () => (out.textContent = encode().join("  "));
  input.addEventListener("input", () => {
    run++;
    lamp.classList.remove("on");
    write();
  });
  $("#hpMorse").addEventListener("submit", async (e) => {
    e.preventDefault();
    const mine = ++run;
    write();
    for (const letter of encode()) {
      for (const mark of letter) {
        if (mine !== run) return;
        if (mark !== "/") lamp.classList.add("on");
        await wait(mark === "-" ? UNIT * 3 : UNIT);
        lamp.classList.remove("on");
        await wait(UNIT);
      }
      await wait(UNIT * 2);
    }
  });
  write();
}

function setupQuiz() {
  const options = $("#hpOptions");
  const next = $("#hpQuizNext");
  const feedback = $("#hpFeedback");
  let index = 0;
  let score = 0;

  function draw() {
    feedback.textContent = "";
    next.hidden = true;
    $("#hpQuizBar").style.width = `${(index / QUIZ.length) * 100}%`;
    if (index === QUIZ.length) {
      $("#hpQ").textContent = `You scored ${score} out of ${QUIZ.length}.`;
      options.innerHTML = "";
      next.textContent = "Play again";
      next.hidden = false;
      return;
    }
    const [question, answers, correct] = QUIZ[index];
    $("#hpQ").textContent = question;
    options.innerHTML = answers
      .map((a) => `<button type="button">${esc(a)}</button>`)
      .join("");
    [...options.children].forEach((button, i) =>
      button.addEventListener("click", () => {
        const right = i === correct;
        score += right;
        button.classList.add(right ? "right" : "wrong");
        options.children[correct].classList.add("right");
        [...options.children].forEach((b) => (b.disabled = true));
        feedback.textContent = right
          ? "Correct!"
          : `The answer is ${answers[correct]}.`;
        next.textContent =
          index === QUIZ.length - 1 ? "See score" : "Next question";
        next.hidden = false;
      }),
    );
  }
  next.addEventListener("click", () => {
    if (index === QUIZ.length) {
      index = 0;
      score = 0;
    } else index++;
    draw();
  });
  draw();
}

/* ==========================================================================
   Join
   ========================================================================== */
function setupJoin() {
  $("#hpSteps").innerHTML = STEPS.map(
    (s, i) =>
      `<li><span>${i + 1}</span><b>${esc(s.title)}</b><p>${esc(s.text)}</p></li>`,
  ).join("");
  $("#hpJoinRow").innerHTML = `
    ${session ? `<a class="hpBtn gold" href="${LINKS.progress}">Open my progress</a>` : `<a class="hpBtn gold" href="${LINKS.register}">Sign up</a>`}
    <a class="hpBtn glass" href="${LINKS.about}">Discover DGPIRS</a>
    <a class="hpBtn glass" href="${LINKS.faq}">Ask a question</a>`;

  let logs = 0;
  $("#hpFire").addEventListener("click", (e) => {
    logs = (logs + 1) % 6;
    e.currentTarget.style.setProperty("--size", 1 + logs * 0.13);
    $("#hpFireSay").textContent = logs
      ? `${logs} ${logs === 1 ? "log" : "logs"} on the fire.`
      : "The fire settles. Tap to build it up again.";
  });
}

/* ---------- gentle reveal and 3D tilt ---------- */
function setupMotion() {
  if (reduced) return;
  const seen = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("seen");
        seen.unobserve(e.target);
      }),
    { threshold: 0.12 },
  );
  $$(".hpReveal").forEach((el) => {
    el.classList.add("wait");
    seen.observe(el);
  });

  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  document.addEventListener("pointermove", (e) => {
    const el = e.target.closest?.(".hpTilt");
    $$(".hpTilt.tilting").forEach((o) => {
      if (o !== el) o.classList.remove("tilting");
    });
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.classList.add("tilting");
    el.style.setProperty(
      "--ry",
      `${((e.clientX - r.left) / r.width - 0.5) * 10}deg`,
    );
    el.style.setProperty(
      "--rx",
      `${(0.5 - (e.clientY - r.top) / r.height) * 10}deg`,
    );
  });
}

export function setupSections(data) {
  setupRing(data);
  setupNotices(data);
  setupEvents(data);
  setupKit();
  setupClimb();
  setupMoments();
  setupMorse();
  setupQuiz();
  setupJoin();
  setupMotion();
}
