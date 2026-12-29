/* ============================================================
   HOME PAGE EFFECTS AND INTERACTIVE ZONES
============================================================ */

import { subunits, getSubunitByCode } from "../../data/subUniteData.js";

const CODES = ["A", "B", "C", "D", "E", "F"];
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia(
  "(hover: hover) and (pointer: fine)",
).matches;
const behavior = calm ? "auto" : "smooth";

const escapeHTML = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/* Choose a subunit using the existing buttons, then show its hero. */
function openUnit(code) {
  $(`.subunit-btn[data-subunit="${code}"]`)?.click();
}

function onActivate(element, handler) {
  element.addEventListener("click", handler);
  element.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    handler();
  });
}

/* ---------- Scroll: progress bar, back to top, ridge parallax ---------- */
function setupScroll() {
  const bar = $("#scrollProgressBar");
  const top = $("#backToTop");
  const ridge = $(".ridge");
  let queued = false;

  function update() {
    queued = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.width = `${max > 0 ? (scrollY / max) * 100 : 0}%`;
    top?.classList.toggle("visible", scrollY > 500);

    if (ridge && !calm) {
      const box = ridge.getBoundingClientRect();
      const t = Math.min(
        Math.max((innerHeight - box.top) / (innerHeight + box.height), 0),
        1,
      );
      ridge.style.setProperty("--shift", t.toFixed(3));
    }
  }

  addEventListener(
    "scroll",
    () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  top?.addEventListener("click", () => scrollTo({ top: 0, behavior }));
  update();

  // Changing unit far down the page: bring the new hero into view.
  $$(".subunit-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const hero =
        button.dataset.subunit === "all" ? $("#mainHero") : $("#subunitHero");
      const nav = $("#subunitNavigation");
      const y =
        scrollY +
        hero.getBoundingClientRect().top -
        nav.getBoundingClientRect().bottom;
      if (Math.abs(y - scrollY) > 40)
        scrollTo({ top: Math.max(y, 0), behavior });
      $("#subunitHero").dataset.letter = button.dataset.subunit;
    });
  });
}

/* ---------- Pointer: hero depth, 3D tilt, magnetic buttons ---------- */
const TILT =
  ".value-card, .member-card, .event-card, .gallery-item, .about-image, .skill-card, .featured-activity-image";

function setupPointer() {
  if (calm || !finePointer) return;

  let tilted = null;
  const release = () => {
    if (!tilted) return;
    tilted.classList.remove("tilting");
    tilted = null;
  };

  document.addEventListener("pointermove", (e) => {
    const card = e.target.closest?.(TILT);
    if (card !== tilted) release();

    if (card) {
      tilted = card;
      const box = card.getBoundingClientRect();
      const x = (e.clientX - box.left) / box.width;
      const y = (e.clientY - box.top) / box.height;
      const strength = card.matches(".skill-card") ? 3 : 10;

      card.style.setProperty("--rx", `${(0.5 - y) * strength}deg`);
      card.style.setProperty("--ry", `${(x - 0.5) * strength}deg`);
      card.style.setProperty("--gx", `${x * 100}%`);
      card.style.setProperty("--gy", `${y * 100}%`);
      card.classList.add("tilting");
    }

    const hero = e.target.closest?.("#mainHero, #subunitHero");
    if (hero) {
      hero.style.setProperty("--px", (e.clientX / innerWidth - 0.5).toFixed(3));
      hero.style.setProperty(
        "--py",
        (e.clientY / innerHeight - 0.5).toFixed(3),
      );
    }
  });
  document.documentElement.addEventListener("pointerleave", release);

  $$(".hero-btn").forEach((button) => {
    button.addEventListener("pointermove", (e) => {
      const box = button.getBoundingClientRect();
      button.style.translate = `${(e.clientX - box.left - box.width / 2) * 0.15}px ${(e.clientY - box.top - box.height / 2) * 0.3}px`;
    });
    button.addEventListener("pointerleave", () => {
      button.style.translate = "";
    });
  });
}

/* ---------- Counting numbers, keeping "150+" and "06" formats ---------- */
function countUp(element) {
  const text = element.textContent.trim();
  const [, digits, suffix] = text.match(/^(\d+)(\D*)$/) || [];
  if (!digits) return;

  const start = performance.now();
  (function frame(now) {
    const t = Math.min(Math.max((now - start) / 1400, 0), 1);
    element.textContent =
      t < 1
        ? String(Math.round(digits * (1 - (1 - t) ** 3))).padStart(
            digits.length,
            "0",
          ) + suffix
        : text;
    if (t < 1) requestAnimationFrame(frame);
  })(start);
}

/* ---------- Reveal on scroll ---------- */
function setupReveal() {
  if (calm || !("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        observer.unobserve(target);
        target.classList.add("in");
        if (target.matches(".hero-statistics"))
          target.querySelectorAll(".stat-number").forEach(countUp);
        setTimeout(() => target.classList.remove("reveal", "in"), 1600);
      });
    },
    { rootMargin: "0px 0px -30px 0px" },
  );

  $$(
    ".hero-statistics, .about-text, .about-image, .value-card, .section-heading, .featured-activity, .gallery-item, .event-card, .skill-card, .unit-ring-section > .section-container, .home-cta .section-container",
  ).forEach((element) => {
    const index = [...element.parentElement.children].indexOf(element);
    element.style.setProperty(
      "--i",
      element.matches(".value-card, .gallery-item, .event-card")
        ? index % 4
        : 0,
    );
    element.classList.add("reveal");
    observer.observe(element);
  });
}

/* ---------- Six-unit 3D ring ---------- */
function setupRing(members) {
  const stage = $("#ringStage");
  const ring = $("#ring");
  if (!stage || !ring) return;

  ring.innerHTML = CODES.map((code, i) => {
    const unit = getSubunitByCode(code) || {};
    const count = members.filter(
      (m) => String(m.roverInfo?.subunit).toUpperCase() === code,
    ).length;
    const line =
      unit.tagline || unit.identity?.slogan || unit.identity?.motto || "";

    return `
      <article class="ring-card" data-unit="${code}" style="--n:${i}">
        <span class="ring-letter">${code}</span>
        <h3>${escapeHTML(unit.name || `Subunit ${code}`)}</h3>
        <p>${escapeHTML(line)}</p>
        <small>${count} ${count === 1 ? "member" : "members"}</small>
        <button type="button">Open unit ${code}</button>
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
        0.3 + (0.7 * (Math.cos(((i * 60 + angle) * Math.PI) / 180) + 1)) / 2;
      card.classList.toggle("is-front", i === front);
      card.querySelector("button").tabIndex = i === front ? 0 : -1;
    });
  }

  const step = (direction) => {
    angle = Math.round(angle / 60) * 60 - direction * 60;
    draw();
  };
  $("#ringPrev").addEventListener("click", () => step(-1));
  $("#ringNext").addEventListener("click", () => step(1));

  cards.forEach((card, i) => {
    card.addEventListener("click", () => {
      if (drag?.moved) return;
      if (card.classList.contains("is-front"))
        return openUnit(card.dataset.unit);
      angle += ((((-i * 60 - angle) % 360) + 540) % 360) - 180;
      draw();
    });
  });

  stage.addEventListener("pointerdown", (e) => {
    drag = { x: e.clientX, start: angle, moved: false };
  });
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

  const section = $("#unitRing");
  section.addEventListener("pointerenter", () => {
    paused = true;
  });
  section.addEventListener("pointerleave", () => {
    paused = false;
    release();
  });
  section.addEventListener("focusin", () => {
    paused = true;
  });
  section.addEventListener("focusout", () => {
    paused = false;
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  }).observe(section);
  if (!calm)
    setInterval(() => {
      if (visible && !paused) step(1);
    }, 3500);

  draw();
}

/* ---------- Signal lamp (Morse) ---------- */
const MORSE = Object.fromEntries(
  "A.- B-... C-.-. D-.. E. F..-. G--. H.... I.. J.--- K-.- L.-.. M-- N-. O--- P.--. Q--.- R.-. S... T- U..- V...- W.-- X-..- Y-.-- Z--.. 0----- 1.---- 2..--- 3...-- 4....- 5..... 6-.... 7--... 8---.. 9----."
    .split(" ")
    .map((entry) => [entry[0], entry.slice(1)]),
);

function setupMorse() {
  const form = $("#morseForm");
  if (!form) return;

  const lamp = $("#lamp");
  const input = $("#morseInput");
  const output = $("#morseOutput");
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const encode = () =>
    [...input.value.toUpperCase()]
      .map((c) => (c === " " ? "/" : MORSE[c] || ""))
      .filter(Boolean);
  const UNIT = 220; // keeps flashing under three per second
  let run = 0;

  const show = () => {
    output.textContent = encode().join("  ");
  };
  input.addEventListener("input", () => {
    run++;
    lamp.classList.remove("on");
    show();
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const mine = ++run;
    show();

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
  show();
}

/* ---------- Quiz ---------- */
const QUIZ = [
  ["What is the Scout motto?", ["Be Prepared", "Be Brave", "Always Ahead"], 0],
  [
    "Who founded the Scout Movement?",
    ["Henry Dunant", "Robert Baden-Powell", "Pierre de Coubertin"],
    1,
  ],
  [
    "Where was the first experimental Scout camp held in 1907?",
    ["Hyde Park", "Gilwell Park", "Brownsea Island"],
    2,
  ],
  [
    "Which symbol appears on the World Scout emblem?",
    ["Fleur-de-lis", "Olive branch", "Torch"],
    0,
  ],
  [
    "Which knot joins two ropes of equal thickness?",
    ["Clove hitch", "Reef knot", "Bowline"],
    1,
  ],
];

function setupQuiz() {
  const options = $("#quizOptions");
  if (!options) return;

  const question = $("#quizQuestion");
  const feedback = $("#quizFeedback");
  const next = $("#quizNext");
  let index = 0;
  let score = 0;

  function render() {
    feedback.textContent = "";
    next.hidden = true;
    $("#quizBar").style.width = `${(index / QUIZ.length) * 100}%`;

    if (index === QUIZ.length) {
      question.textContent = `You scored ${score} out of ${QUIZ.length}.`;
      options.innerHTML = "";
      next.textContent = "Play again";
      next.hidden = false;
      return;
    }

    const [text, answers, correct] = QUIZ[index];
    question.textContent = text;
    options.innerHTML = answers
      .map((a) => `<button type="button">${a}</button>`)
      .join("");

    [...options.children].forEach((button, i) => {
      button.addEventListener("click", () => {
        const right = i === correct;
        score += right;
        button.classList.add(right ? "right" : "wrong");
        options.children[correct].classList.add("right");
        [...options.children].forEach((b) => {
          b.disabled = true;
        });
        feedback.textContent = right
          ? "Correct!"
          : `The answer is ${answers[correct]}.`;
        next.textContent =
          index === QUIZ.length - 1 ? "See score" : "Next question";
        next.hidden = false;
      });
    });
  }

  next.addEventListener("click", () => {
    if (index === QUIZ.length) {
      index = 0;
      score = 0;
    } else index++;
    render();
  });
  render();
}

/* ---------- Upcoming events from the subunit data ---------- */
function renderEvents() {
  const grid = $("#eventGrid");
  if (!grid || grid.children.length) return;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const events = (subunits || [])
    .flatMap((unit) =>
      (unit.activities || []).map((a) => ({ ...a, unit: unit.code })),
    )
    .map((a) => ({
      ...a,
      when: new Date(`${String(a.date).slice(0, 10)}T00:00:00`),
    }))
    .filter(
      (a) =>
        a.when >= today &&
        !["completed", "cancelled"].includes(String(a.status).toLowerCase()),
    )
    .sort((a, b) => a.when - b.when)
    .slice(0, 3);

  if (!events.length) {
    grid.innerHTML = `<p class="event-empty">No upcoming events yet. New programs will appear here.</p>`;
    return;
  }

  grid.innerHTML = events
    .map((event) => {
      const days = Math.round((event.when - today) / 86400000);
      return `
      <article class="event-card">
        <div class="event-date-badge">
          <span class="day">${event.when.getDate()}</span>
          <span class="month">${event.when.toLocaleDateString("en-US", { month: "short" })}</span>
        </div>
        <h3>${escapeHTML(event.title || "Upcoming program")}</h3>
        <p>${escapeHTML(event.description || event.category || "")}</p>
        <div class="event-card-footer">
          <span>${escapeHTML(event.location || `Subunit ${event.unit}`)}</span>
          <strong>${days === 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`}</strong>
        </div>
      </article>`;
    })
    .join("");
}

/* ---------- Gallery viewer ---------- */
function setupLightbox() {
  const box = $("#lightbox");
  const items = $$(".gallery-item");
  if (!box?.showModal || !items.length) return;

  const image = box.querySelector("img");
  const caption = box.querySelector("figcaption");
  let current = 0;

  function show(i) {
    current = (i + items.length) % items.length;
    const source = items[current].querySelector("img");
    image.src = source.currentSrc || source.src;
    image.alt = source.alt;
    caption.textContent =
      items[current].querySelector("h3")?.textContent || source.alt;
  }

  items.forEach((item, i) => {
    item.tabIndex = 0;
    item.setAttribute("role", "button");
    onActivate(item, () => {
      show(i);
      box.showModal();
    });
  });

  box
    .querySelector(".lightbox-close")
    .addEventListener("click", () => box.close());
  box
    .querySelector(".lightbox-prev")
    .addEventListener("click", () => show(current - 1));
  box
    .querySelector(".lightbox-next")
    .addEventListener("click", () => show(current + 1));
  box.addEventListener("click", (e) => {
    if (e.target === box) box.close();
  });
  box.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "ArrowRight") show(current + 1);
  });
}

/* ---------- Campfire ---------- */
function setupCampfire() {
  const fire = $("#campfire");
  if (!fire) return;
  let logs = 0;

  fire.addEventListener("click", () => {
    logs = (logs + 1) % 6;
    fire.style.setProperty("--size", 1 + logs * 0.12);
    $("#campfireHint").textContent = logs
      ? `${logs} ${logs === 1 ? "log" : "logs"} on the fire.`
      : "The fire settles. Tap to build it up again.";
  });
}

export function initHomeEffects(members = []) {
  setupScroll();
  $$(".orbit-node").forEach((node) =>
    onActivate(node, () => openUnit(node.dataset.unit)),
  );
  setupRing(members);
  renderEvents();
  setupMorse();
  setupQuiz();
  setupLightbox();
  setupCampfire();
  setupPointer();
  setupReveal();
}
