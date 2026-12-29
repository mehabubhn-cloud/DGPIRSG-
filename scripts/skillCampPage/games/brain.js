/* ==========================================================================
   Puzzle Forest: guessing, words, memory and speed
   ========================================================================== */
import { $, $$, esc, rand, pick, range, shuffle, clean, chooser } from "../core.js";
import { WORDS, PHRASES } from "../../../data/skillCampData.js";

const actions = (label) => `<div class="skRow"><button type="button" class="skBtn alt" data-new>${label}</button></div>`;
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

/* ---------- guess the number ---------- */
function number(box, api) {
  let secret, left, over, low, high;
  box.innerHTML = `<p class="skAsk">I am thinking of a number from 1 to 100. You have 7 guesses.</p><div class="skRange" aria-hidden="true"><i></i></div><p class="skBounds"></p>
    <form class="skAnswer"><input name="a" type="number" min="1" max="100" inputmode="numeric" aria-label="Your guess" placeholder="Your guess" /><button class="skBtn">Guess</button></form><p class="skResult" role="status"></p>${actions("New number")}`;
  const form = $("form", box);
  const result = $(".skResult", box);
  const bar = $(".skRange i", box);
  const draw = () => {
    bar.style.left = `${low - 1}%`;
    bar.style.right = `${100 - high}%`;
    $(".skBounds", box).innerHTML = `Between <b>${low}</b> and <b>${high}</b> · ${left} guesses left`;
  };
  const start = () => {
    secret = 1 + rand(100);
    left = 7;
    low = 1;
    high = 100;
    over = false;
    plain(result);
    form.reset();
    draw();
  };
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const g = Number(form.elements.a.value);
    if (over || !Number.isInteger(g) || g < 1 || g > 100) return;
    left -= 1;
    if (g === secret) {
      over = true;
      good(result, `Yes, it was ${secret}!`);
      api.win(10 + left * 3);
    } else {
      if (g < secret) low = Math.max(low, g + 1);
      else high = Math.min(high, g - 1);
      if (!left) {
        over = true;
        bad(result, `Out of guesses. It was ${secret}.`);
      } else plain(result, g < secret ? `${g} is too low ⬆️` : `${g} is too high ⬇️`);
    }
    draw();
    form.reset();
    form.elements.a.focus();
  });
  $("[data-new]", box).addEventListener("click", start);
  start();
}

/* ---------- five letter word ---------- */
const FIVES = ["ROVER", "SCOUT", "BADGE", "TRAIL", "RIVER", "FLAME", "HIKER", "NORTH", "SOUTH", "CANOE", "EMBER", "TORCH", "ROPES", "FLAGS", "PEACE", "CLOUD", "STORM", "GRASS", "PLANT", "WATER", "HONEY", "TIGER", "EAGLE", "BRAVE", "TRUST", "SMILE", "LIGHT", "NIGHT", "EARTH", "MARCH"];
/* green: right place. yellow: in the word, elsewhere. Repeated letters count only once each. */
export function mark(guess, word) {
  const out = Array(5).fill("miss");
  const spare = {};
  for (let i = 0; i < 5; i++) {
    if (guess[i] === word[i]) out[i] = "hit";
    else spare[word[i]] = (spare[word[i]] ?? 0) + 1;
  }
  for (let i = 0; i < 5; i++) {
    if (out[i] === "miss" && spare[guess[i]]) {
      out[i] = "near";
      spare[guess[i]] -= 1;
    }
  }
  return out;
}
function wordle(box, api) {
  let word, row, typed, over;
  const KEYS = ["QWERTYUIOP", "ASDFGHJKL", "⏎ZXCVBNM⌫"];
  box.innerHTML = `<p class="skAsk">Find the five letter camp word in 6 tries. 🟩 right place, 🟨 wrong place.</p>
    <div class="skTiles" tabindex="-1" aria-label="Guess grid">${range(30).map(() => "<span></span>").join("")}</div><p class="skResult" role="status"></p>
    <div class="skKeys">${KEYS.map((r) => `<div>${[...r].map((k) => `<button type="button" data-k="${k}" aria-label="${k === "⏎" ? "Enter" : k === "⌫" ? "Delete" : k}">${k}</button>`).join("")}</div>`).join("")}</div>${actions("New word")}`;
  const tiles = $$(".skTiles span", box);
  const result = $(".skResult", box);
  const draw = () => range(5).forEach((i) => (tiles[row * 5 + i].textContent = typed[i] ?? ""));
  const start = () => {
    word = pick(FIVES);
    row = 0;
    typed = "";
    over = false;
    tiles.forEach((t) => {
      t.textContent = "";
      t.className = "";
    });
    $$("[data-k]", box).forEach((k) => (k.className = ""));
    plain(result);
  };
  const press = (k) => {
    if (over) return;
    if (k === "⌫") typed = typed.slice(0, -1);
    else if (k === "⏎") {
      if (typed.length < 5) return plain(result, "Five letters are needed.");
      const marks = mark(typed, word);
      marks.forEach((m, i) => {
        const t = tiles[row * 5 + i];
        t.className = m;
        t.style.setProperty("--d", `${i * 0.12}s`);
        const key = $(`[data-k="${typed[i]}"]`, box);
        const order = ["miss", "near", "hit"];
        if (order.indexOf(m) > order.indexOf(key.className)) key.className = m;
      });
      if (typed === word) {
        over = true;
        good(result, "You found it!");
        api.win(40 - row * 4);
        return;
      }
      row += 1;
      typed = "";
      if (row === 6) {
        over = true;
        return bad(result, `The word was ${word}.`);
      }
      return plain(result);
    } else if (typed.length < 5) typed += k;
    draw();
  };
  $(".skKeys", box).addEventListener("click", (e) => {
    const k = e.target.closest("[data-k]")?.dataset.k;
    if (k) press(k);
  });
  api.on(box.closest("dialog"), "keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Enter") {
      /* a button reached with the Tab key keeps its own job; otherwise Enter sends the word */
      if (e.target.closest("button")?.matches(":focus-visible")) return;
      e.preventDefault();
      press("⏎");
    } else if (e.key === "Backspace") press("⌫");
    else if (/^[a-z]$/i.test(e.key)) press(e.key.toUpperCase());
  });
  $("[data-new]", box).addEventListener("click", start);
  start();
  $(".skTiles", box).focus({ preventScroll: true }); // so physical typing works straight away
}

/* ---------- save the campfire (guess letters before it goes out) ---------- */
function campfire(box, api) {
  let word, tried, lives, over;
  box.innerHTML = `<p class="skAsk">Guess the word letter by letter. Each wrong letter cools the fire.</p>
    <div class="skFire"><span>🔥</span><i></i></div><p class="skLives"></p><div class="skTarget"></div>
    <div class="skLetters">${[..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].map((c) => `<button type="button" data-l="${c}">${c}</button>`).join("")}</div>
    <p class="skResult" role="status"></p>${actions("New word")}`;
  const result = $(".skResult", box);
  const draw = () => {
    $(".skTarget", box).innerHTML = [...word].map((c) => `<span class="${tried.has(c) ? "ok" : over ? "no" : ""}">${tried.has(c) || over ? c : "&nbsp;"}</span>`).join("");
    $(".skFire", box).style.setProperty("--heat", lives / 6);
    $(".skLives", box).textContent = lives ? `${"🪵".repeat(lives)} ${lives} mistakes left` : "The fire is out";
  };
  const start = () => {
    word = pick(WORDS.filter((w) => w.length >= 5));
    tried = new Set();
    lives = 6;
    over = false;
    $$("[data-l]", box).forEach((b) => {
      b.disabled = false;
      b.className = "";
    });
    plain(result);
    draw();
  };
  const guess = (c) => {
    const b = $(`[data-l="${c}"]`, box);
    if (over || tried.has(c)) return;
    tried.add(c);
    b.disabled = true;
    b.className = word.includes(c) ? "ok" : "no";
    if (!word.includes(c)) lives -= 1;
    if ([...word].every((x) => tried.has(x))) {
      over = true;
      good(result, "The fire is safe!");
      api.win(10 + lives * 3);
    } else if (!lives) {
      over = true;
      bad(result, `The word was ${word}.`);
    }
    draw();
  };
  $(".skLetters", box).addEventListener("click", (e) => {
    const b = e.target.closest("[data-l]");
    if (b) guess(b.dataset.l);
  });
  api.on(box.closest("dialog"), "keydown", (e) => !e.ctrlKey && !e.metaKey && /^[a-z]$/i.test(e.key) && guess(e.key.toUpperCase()));
  $("[data-new]", box).addEventListener("click", start);
  start();
}

/* ---------- unscramble ---------- */
function scramble(box, api) {
  let word, done, streak = 0;
  box.innerHTML = `<p class="skAsk">Put the letters back in order.</p><div class="skTarget"></div>
    <form class="skAnswer"><input name="a" autocomplete="off" autocapitalize="characters" aria-label="The word" placeholder="The word" /><button class="skBtn">Check</button></form><p class="skResult" role="status"></p>
    <div class="skRow"><button type="button" class="skBtn ghost" data-mix>🔀 Mix again</button><button type="button" class="skBtn ghost" data-show>👁 Show</button><button type="button" class="skBtn alt" data-new>Next word</button></div>`;
  const form = $("form", box);
  const result = $(".skResult", box);
  const mix = () => {
    let out = word;
    while (out === word) out = shuffle([...word]).join("");
    $(".skTarget", box).innerHTML = [...out].map((c, i) => `<span style="--i:${i}">${c}</span>`).join("");
  };
  const start = () => {
    word = pick(WORDS);
    done = false;
    plain(result);
    form.reset();
    mix();
  };
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (done) return;
    if (clean(form.elements.a.value) === word) {
      done = true;
      streak += 1;
      good(result, `Correct! Streak: ${streak}`);
      api.win(10);
      api.best(streak, { suffix: " in a row" });
    } else {
      streak = 0;
      bad(result, "Not that one.");
    }
  });
  $("[data-mix]", box).addEventListener("click", mix);
  $("[data-show]", box).addEventListener("click", () => {
    done = true;
    streak = 0;
    plain(result, `It is ${word}.`);
  });
  $("[data-new]", box).addEventListener("click", start);
  start();
}

/* ---------- riddles ---------- */
export const RIDDLES = [
  ["What has keys but cannot open a single lock?", ["piano", "keyboard"]],
  ["The more you take from me, the bigger I get. What am I?", ["hole", "a hole"]],
  ["What has hands but cannot clap?", ["clock", "watch"]],
  ["What gets wetter the more it dries?", ["towel"]],
  ["What has a neck but no head?", ["bottle", "shirt"]],
  ["What can travel around the world while staying in a corner?", ["stamp"]],
  ["What has many teeth but never bites?", ["comb", "saw"]],
  ["What goes up but never comes down?", ["age"]],
  ["I speak without a mouth and answer when you shout. What am I?", ["echo"]],
  ["What has one eye but cannot see?", ["needle"]],
  ["The more of them you take, the more you leave behind. What are they?", ["footsteps", "steps"]],
  ["What can you catch but not throw?", ["cold", "a cold"]],
  ["I am always in front of you but can never be seen. What am I?", ["future", "the future"]],
  ["What has a face and a tail but no body?", ["coin"]],
  ["What belongs to you, but other people use it more than you do?", ["name", "your name", "my name"]],
];
function riddles(box, api) {
  let at = rand(RIDDLES.length), done;
  box.innerHTML = `<p class="skRiddle"></p><form class="skAnswer"><input name="a" autocomplete="off" aria-label="Your answer" placeholder="Your answer" /><button class="skBtn">Answer</button></form>
    <p class="skResult" role="status"></p><div class="skSecret" data-secret></div><div class="skRow"><button type="button" class="skBtn ghost" data-show>👁 Show answer</button><button type="button" class="skBtn alt" data-new>Next riddle</button></div>`;
  const form = $("form", box);
  const result = $(".skResult", box);
  const secret = $("[data-secret]", box);
  const show = () => {
    done = true;
    secret.textContent = RIDDLES[at][1][0].toUpperCase();
    secret.className = "skSecret open";
  };
  const load = () => {
    done = false;
    $(".skRiddle", box).textContent = `🦉 ${RIDDLES[at][0]}`;
    secret.textContent = "Answer hidden";
    secret.className = "skSecret";
    plain(result);
    form.reset();
  };
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (done) return;
    const g = clean(form.elements.a.value).replace(/^(A|AN|THE)(?=.{3})/, "");
    if (!g) return;
    if (RIDDLES[at][1].some((a) => clean(a).replace(/^(A|AN|THE)(?=.{3})/, "") === g)) {
      good(result, "Well solved!");
      show();
      api.win(15);
    } else bad(result, "Think again.");
  });
  $("[data-show]", box).addEventListener("click", show);
  $("[data-new]", box).addEventListener("click", () => {
    at = (at + 1) % RIDDLES.length;
    load();
  });
  load();
}

/* ---------- picture words ---------- */
const EMOJI = [["🏕️ 🔥", "CAMPFIRE"], ["⭐ 🐟", "STARFISH"], ["☀️ 🌼", "SUNFLOWER"], ["🌧️ 🏹", "RAINBOW"], ["🦶 ⚽", "FOOTBALL"], ["🌙 💡", "MOONLIGHT"], ["📖 🐛", "BOOKWORM"], ["🍯 🐝", "HONEYBEE"], ["❄️ 👨", "SNOWMAN"], ["🔥 🐶", "HOTDOG"], ["🚪 🔔", "DOORBELL"], ["🌊 🐴", "SEAHORSE"], ["☕ 🍰", "CUPCAKE"], ["👁️ ⚽", "EYEBALL"], ["✋ 👜", "HANDBAG"], ["🦷 🖌️", "TOOTHBRUSH"]];
function emoji(box, api) {
  let left = [], item, done, score = 0;
  box.innerHTML = `<p class="skAsk">Two pictures, one English word.</p><div class="skEmoji"></div><p class="skBounds"></p>
    <form class="skAnswer"><input name="a" autocomplete="off" aria-label="The word" placeholder="The word" /><button class="skBtn">Check</button></form><p class="skResult" role="status"></p>
    <div class="skRow"><button type="button" class="skBtn ghost" data-show>👁 Show</button><button type="button" class="skBtn alt" data-new>Next</button></div>`;
  const form = $("form", box);
  const result = $(".skResult", box);
  const load = () => {
    if (!left.length) left = shuffle(EMOJI);
    item = left.pop();
    done = false;
    $(".skEmoji", box).textContent = item[0];
    $(".skBounds", box).textContent = `${item[1].length} letters`;
    plain(result);
    form.reset();
  };
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (done) return;
    if (clean(form.elements.a.value) === item[1]) {
      done = true;
      score += 1;
      good(result, `Correct! ${score} solved.`);
      api.win(10);
    } else bad(result, "Not yet.");
  });
  $("[data-show]", box).addEventListener("click", () => {
    done = true;
    plain(result, `It is ${item[1]}.`);
  });
  $("[data-new]", box).addEventListener("click", load);
  load();
}

/* ---------- a 30 second round, shared by the timed games ---------- */
function countdown(api, seconds, onTick, onEnd) {
  const end = Date.now() + seconds * 1000;
  const id = api.every(100, () => {
    const left = Math.max(0, (end - Date.now()) / 1000);
    onTick(left);
    if (!left) {
      clearInterval(id);
      onEnd();
    }
  });
  return id;
}
const timeBar = `<div class="skTime"><i></i></div>`;

/* ---------- quick sums ---------- */
function sums(box, api) {
  let answer, score, timer, running;
  box.innerHTML = `<p class="skAsk">As many sums as you can in 30 seconds.</p>${timeBar}<p class="skScore"></p><div class="skSum">?</div>
    <form class="skAnswer"><input name="a" inputmode="numeric" autocomplete="off" aria-label="Answer" placeholder="Answer" /><button class="skBtn">Enter</button></form><p class="skResult" role="status"></p>${actions("▶ Start")}`;
  const form = $("form", box);
  const input = form.elements.a;
  const result = $(".skResult", box);
  const bar = $(".skTime i", box);
  const ask = () => {
    const kind = pick(["+", "−", "×"]);
    let a = kind === "×" ? 2 + rand(11) : 10 + rand(60);
    let b = kind === "×" ? 2 + rand(11) : 2 + rand(40);
    if (kind === "−" && b > a) [a, b] = [b, a];
    answer = kind === "+" ? a + b : kind === "−" ? a - b : a * b;
    $(".skSum", box).textContent = `${a} ${kind} ${b}`;
    input.value = "";
  };
  const start = () => {
    clearInterval(timer);
    score = 0;
    running = true;
    plain(result);
    $(".skScore", box).innerHTML = "Score <b>0</b>";
    ask();
    input.focus();
    timer = countdown(api, 30, (s) => (bar.style.width = `${(s / 30) * 100}%`), () => {
      running = false;
      good(result, `Time! ${score} correct.`);
      $("[data-new]", box).textContent = "▶ Again";
      if (score >= 5) api.win(Math.min(score * 2, 40));
      if (score) api.best(score, { suffix: " sums" });
    });
  };
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!running || input.value.trim() === "") return;
    if (Number(input.value) === answer) {
      score += 1;
      good(result, "✓");
    } else bad(result, `✗ it was ${answer}`);
    $(".skScore", box).innerHTML = `Score <b>${score}</b>`;
    ask();
  });
  $("[data-new]", box).addEventListener("click", start);
}

/* ---------- what comes next ---------- */
function sequence(box, api) {
  let answer, rule, done, streak = 0;
  box.innerHTML = `<p class="skAsk">What number comes next?</p><div class="skSum"></div>
    <form class="skAnswer"><input name="a" type="number" inputmode="numeric" aria-label="Next number" placeholder="Next number" /><button class="skBtn">Check</button></form><p class="skResult" role="status"></p>
    <div class="skRow"><button type="button" class="skBtn ghost" data-show>👁 Show rule</button><button type="button" class="skBtn alt" data-new>Next</button></div>`;
  const form = $("form", box);
  const result = $(".skResult", box);
  const MAKERS = [
    () => { const a = 1 + rand(20), d = 2 + rand(9); return [range(6).map((i) => a + d * i), `Add ${d} each time.`]; },
    () => { const a = 1 + rand(4), r = 2 + rand(2); return [range(6).map((i) => a * r ** i), `Multiply by ${r} each time.`]; },
    () => { const s = 1 + rand(6); return [range(6).map((i) => (s + i) ** 2), "Square numbers."]; },
    () => { const list = [1 + rand(4), 2 + rand(5)]; while (list.length < 6) list.push(list.at(-1) + list.at(-2)); return [list, "Add the two numbers before."]; },
    () => { const a = 2 + rand(9); const list = [a]; for (let i = 1; i < 6; i++) list.push(list.at(-1) + i); return [list, "Add 1, then 2, then 3, and so on."]; },
  ];
  const load = () => {
    const [list, why] = pick(MAKERS)();
    answer = list[5];
    rule = why;
    done = false;
    $(".skSum", box).textContent = `${list.slice(0, 5).join(", ")}, ?`;
    plain(result);
    form.reset();
  };
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (done || form.elements.a.value === "") return;
    if (Number(form.elements.a.value) === answer) {
      done = true;
      streak += 1;
      good(result, `Correct! ${rule}`);
      api.win(10);
      api.best(streak, { suffix: " in a row" });
    } else {
      streak = 0;
      bad(result, "Try again.");
    }
  });
  $("[data-show]", box).addEventListener("click", () => {
    done = true;
    streak = 0;
    plain(result, `${rule} The answer is ${answer}.`);
  });
  $("[data-new]", box).addEventListener("click", load);
  load();
}

/* ---------- repeat the signal ---------- */
let audio;
function tone(freq) {
  audio ??= new (window.AudioContext || window.webkitAudioContext)();
  audio.resume();
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.15, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.35);
  osc.connect(gain).connect(audio.destination);
  osc.start();
  osc.stop(audio.currentTime + 0.36);
}
function simon(box, api) {
  let seq, at, listening, round = 0;
  const FREQ = [330, 415, 494, 587];
  box.innerHTML = `<p class="skAsk">Watch the lamps, then tap them in the same order.</p><p class="skScore">Round <b>0</b></p>
    <div class="skSimon">${["Red", "Blue", "Green", "Yellow"].map((n, i) => `<button type="button" data-pad="${i}" aria-label="${n}"></button>`).join("")}</div><p class="skResult" role="status"></p>${actions("▶ Start")}`;
  const pads = $$("[data-pad]", box);
  const result = $(".skResult", box);
  const flash = (i) => {
    pads[i].classList.add("lit");
    tone(FREQ[i]);
    api.after(300, () => pads[i].classList.remove("lit"));
  };
  const next = (game) => {
    listening = false;
    seq.push(rand(4));
    at = 0;
    $(".skScore", box).innerHTML = `Round <b>${seq.length}</b>`;
    plain(result, "Watch…");
    seq.forEach((p, k) => api.after(600 + k * 520, () => game === round && flash(p)));
    api.after(600 + seq.length * 520, () => {
      if (game !== round) return;
      listening = true;
      plain(result, "Your turn.");
    });
  };
  $("[data-new]", box).addEventListener("click", () => {
    seq = [];
    $("[data-new]", box).textContent = "↺ Restart";
    next(++round);
  });
  $(".skSimon", box).addEventListener("click", (e) => {
    const b = e.target.closest("[data-pad]");
    if (!b || !listening) return;
    const i = Number(b.dataset.pad);
    flash(i);
    if (i !== seq[at]) {
      listening = false;
      const got = seq.length - 1;
      bad(result, `Wrong lamp. You remembered ${got}.`);
      if (got >= 4) api.win(Math.min(got * 4, 40));
      if (got) api.best(got, { suffix: " lamps" });
      return;
    }
    at += 1;
    if (at === seq.length) {
      listening = false;
      good(result, "Good!");
      const game = round;
      api.after(500, () => game === round && next(game));
    }
  });
}

/* ---------- reaction time ---------- */
function reaction(box, api) {
  let state = "idle", began, timer;
  box.innerHTML = `<p class="skAsk">Tap when the pad turns green.</p><button type="button" class="skReact">Tap to start</button><p class="skResult" role="status"></p>`;
  const pad = $(".skReact", box);
  const result = $(".skResult", box);
  const set = (s, text) => {
    state = s;
    pad.className = `skReact ${s}`;
    pad.textContent = text;
  };
  pad.addEventListener("pointerdown", () => act());
  pad.addEventListener("click", (e) => e.detail === 0 && act()); // keyboard
  function act() {
    if (state === "idle") {
      set("wait", "Wait for green…");
      plain(result);
      timer = api.after(1200 + rand(2500), () => {
        began = performance.now();
        set("go", "TAP!");
      });
    } else if (state === "wait") {
      clearTimeout(timer);
      set("idle", "Tap to try again");
      bad(result, "Too soon!");
    } else {
      const ms = Math.round(performance.now() - began);
      set("idle", "Tap to try again");
      good(result, `${ms} ms ${ms < 250 ? "⚡ lightning" : ms < 400 ? "quick" : "steady"}`);
      if (ms < 500) api.win(ms < 250 ? 15 : 8);
      api.best(ms, { low: true, suffix: " ms" });
    }
  }
}

/* ---------- odd one out ---------- */
function colours(box, api) {
  let level, odd, timer, running = false;
  box.innerHTML = `<p class="skAsk">One square is a different shade. Find as many as you can in 30 seconds.</p>${timeBar}<p class="skScore">Found <b>0</b></p><div class="skShades"></div><p class="skResult" role="status"></p>${actions("▶ Start")}`;
  const host = $(".skShades", box);
  const result = $(".skResult", box);
  const bar = $(".skTime i", box);
  const draw = () => {
    const n = Math.min(2 + Math.floor((level + 2) / 3), 7);
    const hue = rand(360);
    const diff = Math.max(4, 20 - level);
    odd = rand(n * n);
    host.style.setProperty("--n", n);
    host.innerHTML = range(n * n).map((i) => `<button type="button" data-i="${i}" style="background:hsl(${hue} 65% ${i === odd ? 52 + diff : 52}%)" aria-label="Square ${i + 1}"></button>`).join("");
    $(".skScore", box).innerHTML = `Found <b>${level}</b>`;
  };
  host.addEventListener("click", (e) => {
    const c = e.target.closest("[data-i]");
    if (!c || !running) return;
    if (Number(c.dataset.i) === odd) {
      level += 1;
      draw();
    } else c.classList.add("wrong");
  });
  $("[data-new]", box).addEventListener("click", () => {
    clearInterval(timer);
    level = 0;
    running = true;
    plain(result);
    draw();
    timer = countdown(api, 30, (s) => (bar.style.width = `${(s / 30) * 100}%`), () => {
      running = false;
      good(result, `Time! You found ${level}.`);
      $("[data-new]", box).textContent = "▶ Again";
      if (level >= 6) api.win(Math.min(level * 2, 40));
      if (level) api.best(level, { suffix: " found" });
    });
  });
}

/* ---------- typing speed ---------- */
function typing(box, api) {
  let line, began, done;
  box.innerHTML = `<p class="skAsk">Type the line exactly. The clock starts with your first letter.</p><p class="skType" aria-label="Line to type"></p>
    <input data-type autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" aria-label="Type here" placeholder="Start typing" /><p class="skResult" role="status"></p>${actions("New line")}`;
  const input = $("[data-type]", box);
  const result = $(".skResult", box);
  const view = $(".skType", box);
  const draw = () => {
    const v = input.value.toUpperCase();
    view.innerHTML = [...line].map((c, i) => `<span class="${i < v.length ? (v[i] === c ? "ok" : "no") : ""}">${c}</span>`).join("");
  };
  const start = () => {
    line = shuffle(PHRASES).slice(0, 2).join(" AND ");
    began = 0;
    done = false;
    input.value = "";
    input.readOnly = false;
    plain(result);
    draw();
  };
  input.addEventListener("input", () => {
    began ||= performance.now();
    draw();
    if (done || input.value.toUpperCase() !== line) return;
    done = true;
    input.readOnly = true;
    const wpm = Math.round(line.length / 5 / Math.max((performance.now() - began) / 60000, 0.005));
    good(result, `${wpm} words per minute`);
    api.win(Math.min(10 + Math.floor(wpm / 4), 30));
    api.best(wpm, { suffix: " wpm" });
  });
  input.addEventListener("paste", (e) => e.preventDefault());
  $("[data-new]", box).addEventListener("click", start);
  start();
}

/* a riddle shown right on the page */
export const features = {
  forest(host) {
    const day = Math.floor(Date.now() / 86400000);
    const [q, a] = RIDDLES[day % RIDDLES.length];
    host.innerHTML = `<div class="skNote skTilt"><p class="skNoteTag">🦉 The owl's riddle of the day</p><p class="skRiddle">${esc(q)}</p>
      <button type="button" class="skBtn alt" aria-expanded="false">Reveal the answer</button><p class="skOwl" hidden>${esc(a[0].toUpperCase())}</p></div>`;
    const btn = $("button", host);
    btn.addEventListener("click", () => {
      const p = $(".skOwl", host);
      p.hidden = !p.hidden;
      btn.textContent = p.hidden ? "Reveal the answer" : "Hide the answer";
      btn.setAttribute("aria-expanded", String(!p.hidden));
    });
  },
};

export default [
  { id: "number", zone: "forest", icon: "🔮", name: "Guess the number", tagline: "1 to 100 in seven tries", how: "Guessing the middle of the remaining range is the fastest way.", play: number },
  { id: "word", zone: "forest", icon: "🔤", name: "Word trail", tagline: "Five letters, six tries", how: "Green letters are in the right place. Yellow letters belong somewhere else in the word.", play: wordle },
  { id: "campfire", zone: "forest", icon: "🔥", name: "Save the campfire", tagline: "Guess before it goes out", how: "Pick letters. Six wrong ones and the fire goes out.", play: campfire },
  { id: "scramble", zone: "forest", icon: "🔀", name: "Word scramble", tagline: "Untangle the letters", how: "All the words are about camping and scouting.", play: scramble },
  { id: "riddles", zone: "forest", icon: "🦉", name: "Riddles", tagline: "Ask the wise owl", how: "Answer in one word if you can.", play: riddles },
  { id: "emoji", zone: "forest", icon: "🖼️", name: "Picture words", tagline: "Two pictures, one word", how: "Say what you see and join the two words.", play: emoji },
  { id: "sums", zone: "forest", icon: "➗", name: "Quick sums", tagline: "30 seconds of maths", how: "Press Enter after each answer. Five or more earns points.", play: sums },
  { id: "sequence", zone: "forest", icon: "📈", name: "What comes next", tagline: "Find the pattern", how: "Look at how each number changes from the one before.", play: sequence },
  { id: "simon", zone: "forest", icon: "🚨", name: "Lamp memory", tagline: "Repeat the lights", how: "The pattern grows by one every round. Sound helps.", play: simon },
  { id: "reaction", zone: "forest", icon: "⚡", name: "Reaction time", tagline: "How fast are you?", how: "Under half a second earns points.", play: reaction },
  { id: "colours", zone: "forest", icon: "🎨", name: "Odd shade", tagline: "Sharp eyes wanted", how: "It gets harder as you go. Six or more earns points.", play: colours },
  { id: "typing", zone: "forest", icon: "⌨️", name: "Typing race", tagline: "Words per minute", how: "Capital letters are not needed. Fix any red letter to finish.", play: typing },
];
