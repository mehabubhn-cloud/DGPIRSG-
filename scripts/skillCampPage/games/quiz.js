/* ==========================================================================
   Campfire Quiz: multiple choice, true or false, typed questions, clues
   and the question and answer cards on the page
   ========================================================================== */
import { $, $$, esc, range, clean, chooser } from "../core.js";
import { askRound, another } from "../ask.js";
import { QUIZ, FACTS, TYPED, CLUES, QNA } from "../../../data/skillQuizData.js";

const good = (el, text) => {
  el.className = "skResult good";
  el.textContent = text;
};
const bad = (el, text) => {
  el.className = "skResult bad";
  el.textContent = text;
};
const plain = (el, text = "") => {
  el.className = "skResult";
  el.textContent = text;
};

/* ---------- the big multiple choice quiz ---------- */
const CATS = [["mixed", "Mixed"], ["scouting", "Scouting"], ["bangladesh", "Bangladesh"], ["science", "Science"], ["general", "General"], ["computer", "Computer"]];
const toItem = ([q, a, ...wrong]) => ({ q, a, wrong });
function mcq(box, api) {
  let cat = "mixed";
  const menu = () => {
    box.innerHTML = `<p class="skAsk">Ten questions, 20 seconds each, with a 50 : 50 and one skip.</p><div class="skSeg"></div><div class="skRow"><button type="button" class="skBtn alt" data-go>▶ Start the quiz</button></div>`;
    chooser($(".skSeg", box), CATS, cat, (v) => (cat = v));
    $("[data-go]", box).addEventListener("click", play);
  };
  const play = () => {
    const rows = cat === "mixed" ? Object.values(QUIZ).flat() : QUIZ[cat];
    const fresh = document.createElement("div");
    box.replaceChildren(fresh);
    askRound(fresh, api, { items: rows.map(toItem), count: 10, seconds: 20, lifelines: true, onAgain: menu });
  };
  menu();
}

/* ---------- true or false ---------- */
function truefalse(box, api) {
  const load = () => {
    const fresh = document.createElement("div");
    box.replaceChildren(fresh);
    askRound(fresh, api, {
      items: FACTS.map(([q, yes, why]) => ({ q, a: yes ? "True" : "False", wrong: [yes ? "False" : "True"], why })),
      count: 8,
      onAgain: load,
    });
  };
  load();
}

/* ---------- typed questions ---------- */
function typed(box, api) {
  let at = -1, done, score = 0;
  box.innerHTML = `<div class="skFire small" aria-hidden="true"><span>🔥</span><i></i></div><p class="skRiddle"></p><form class="skAnswer"><input name="a" autocomplete="off" aria-label="Your answer" placeholder="Type your answer" /><button class="skBtn">Answer</button></form>
    <p class="skResult" role="status"></p><div class="skSecret" data-secret></div><div class="skRow"><button type="button" class="skBtn ghost" data-show>👁 Show answer</button><button type="button" class="skBtn alt" data-new>Next question</button></div>`;
  const form = $("form", box);
  const result = $(".skResult", box);
  const secret = $("[data-secret]", box);
  const show = () => {
    done = true;
    secret.textContent = TYPED[at][1][0].toUpperCase();
    secret.className = "skSecret open";
  };
  const load = () => {
    at = another(TYPED, at);
    done = false;
    $(".skRiddle", box).textContent = TYPED[at][0];
    secret.textContent = "Answer hidden";
    secret.className = "skSecret";
    plain(result);
    form.reset();
  };
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const given = clean(form.elements.a.value);
    if (done || !given) return;
    if (TYPED[at][1].some((a) => clean(a) === given)) {
      score += 1;
      good(result, `Correct! ${score} answered.`);
      show();
      api.win(10);
    } else bad(result, "Not quite. Try again.");
  });
  $("[data-show]", box).addEventListener("click", show);
  $("[data-new]", box).addEventListener("click", load);
  load();
}

/* ---------- three clues ---------- */
function clues(box, api) {
  let at = -1, shown, done;
  box.innerHTML = `<p class="skAsk">Guess it from as few clues as you can.</p><ol class="skSteps clues"></ol><form class="skAnswer"><input name="a" autocomplete="off" aria-label="Your guess" placeholder="One word" /><button class="skBtn">Guess</button></form>
    <p class="skResult" role="status"></p><div class="skRow"><button type="button" class="skBtn ghost" data-clue></button><button type="button" class="skBtn ghost" data-show>👁 Give up</button><button type="button" class="skBtn alt" data-new>Next one</button></div>`;
  const form = $("form", box);
  const result = $(".skResult", box);
  const more = $("[data-clue]", box);
  const draw = () => {
    $(".clues", box).innerHTML = range(3).map((i) => (i < shown ? `<li class="now">${CLUES[at][i + 1]}</li>` : "<li>Hidden clue</li>")).join("");
    more.textContent = `💡 Another clue (${3 - shown} left)`;
    more.disabled = shown === 3 || done;
  };
  const load = () => {
    at = another(CLUES, at);
    shown = 1;
    done = false;
    plain(result);
    form.reset();
    draw();
  };
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const given = clean(form.elements.a.value).replace(/^(A|AN|THE)(?=.{3})/, "");
    if (done || !given) return;
    if (given === clean(CLUES[at][0])) {
      done = true;
      good(result, `Yes, the ${CLUES[at][0]}! Solved with ${shown} clue${shown > 1 ? "s" : ""}.`);
      api.win((4 - shown) * 8);
      draw();
    } else bad(result, "No. Guess again or open another clue.");
  });
  more.addEventListener("click", () => {
    shown = Math.min(3, shown + 1);
    draw();
  });
  $("[data-show]", box).addEventListener("click", () => {
    done = true;
    plain(result, `It was the ${CLUES[at][0]}.`);
    draw();
  });
  $("[data-new]", box).addEventListener("click", load);
  load();
}

/* ---------- question and answer cards on the page ---------- */
export const features = {
  fire(host) {
    const topics = Object.keys(QNA);
    let topic = topics[0];
    host.innerHTML = `<div class="skQna"><p class="skNoteTag">💬 Questions and answers</p><div class="skSeg"></div><label class="skQnaFind"><span class="skSr">Search the questions</span><input type="search" placeholder="Search the questions" /></label><div class="skCards"></div><p class="skNoteSmall">Tap a card to turn it over.</p></div>`;
    const cards = $(".skCards", host);
    const find = $("input", host);
    const draw = () => {
      const q = find.value.trim().toLowerCase();
      const list = (q ? Object.values(QNA).flat() : QNA[topic]).filter(([a, b]) => `${a} ${b}`.toLowerCase().includes(q));
      cards.innerHTML = list.length
        ? list.map(([ask, reply], i) => `<button type="button" class="skFlipCard" aria-pressed="false" style="--i:${i % 4}"><span class="in"><span class="front"><b>?</b>${esc(ask)}</span><span class="rear" aria-hidden="true">${esc(reply)}</span></span></button>`).join("")
        : '<p class="skWhy">No question matches that. Try another word.</p>';
    };
    cards.addEventListener("click", (e) => {
      const c = e.target.closest(".skFlipCard");
      if (!c) return;
      const open = c.getAttribute("aria-pressed") !== "true";
      c.setAttribute("aria-pressed", String(open));
      $(".front", c).setAttribute("aria-hidden", String(open));
      $(".rear", c).setAttribute("aria-hidden", String(!open));
    });
    chooser($(".skSeg", host), topics.map((t) => [t, t]), topic, (v) => {
      topic = v;
      find.value = "";
      draw();
    });
    find.addEventListener("input", draw);
    draw();
  },
};

export default [
  { id: "quiz", zone: "fire", icon: "❓", name: "Big campfire quiz", tagline: "Multiple choice, five topics", how: "Pick a topic. Score six or more to earn points.", play: mcq },
  { id: "truefalse", zone: "fire", icon: "✅", name: "True or false", tagline: "Eight quick statements", how: "Read the reason after each answer.", play: truefalse },
  { id: "typed", zone: "fire", icon: "🎤", name: "Question time", tagline: "Type the answer", how: "The answer stays hidden until you get it or ask to see it.", play: typed },
  { id: "clues", zone: "fire", icon: "🕵️", name: "Three clues", tagline: "What am I?", how: "Fewer clues means more points.", play: clues },
];
