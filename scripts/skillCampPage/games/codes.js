/* ==========================================================================
   Signal Station: codes and ciphers.
   To add a new code, add one object to CODES with a name and an encode().
   ========================================================================== */
import { $, $$, esc, rand, pick, range, shuffle, clean, chooser } from "../core.js";
import { WORDS, PHRASES } from "../../../data/skillCampData.js";

const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
export const MORSE = Object.fromEntries(
  ".- -... -.-. -.. . ..-. --. .... .. .--- -.- .-.. -- -. --- .--. --.- .-. ... - ..- ...- .-- -..- -.-- --.."
    .split(" ")
    .map((m, i) => [A[i], m]),
);
const toMorse = (text) => [...text.toUpperCase()].map((c) => (c === " " ? "/" : MORSE[c] ?? "")).filter(Boolean).join(" ");
const pretty = (m) => m.replaceAll(".", "•").replaceAll("-", "−");
const shift = (text, n) => text.replace(/[A-Z]/g, (c) => A[(A.indexOf(c) + n + 26) % 26]);

/* ---------- beeps ---------- */
let audio;
function beep(freq, at, length) {
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.18, at);
  gain.gain.setValueAtTime(0.0001, at + length);
  osc.connect(gain).connect(audio.destination);
  osc.start(at);
  osc.stop(at + length + 0.02);
}
function playMorse(code, lamp, api) {
  audio ??= new (window.AudioContext || window.webkitAudioContext)();
  audio.resume();
  const unit = 0.09;
  let t = 0.05;
  for (const c of code) {
    if (c === "." || c === "-") {
      const len = c === "." ? unit : unit * 3;
      beep(620, audio.currentTime + t, len);
      if (lamp) {
        api.after(t * 1000, () => lamp.classList.add("on"));
        api.after((t + len) * 1000, () => lamp.classList.remove("on"));
      }
      t += len + unit;
    } else t += unit * (c === "/" ? 4 : 2);
  }
}

/* ---------- pictures for pigpen and semaphore ---------- */
function pigpen(letter) {
  const i = A.indexOf(letter);
  let d = "";
  let dot = "";
  if (i < 18) {
    const cell = i % 9;
    const col = cell % 3;
    const row = Math.floor(cell / 3);
    if (row > 0) d += "M4 4H36";
    if (row < 2) d += "M4 36H36";
    if (col > 0) d += "M4 4V36";
    if (col < 2) d += "M36 4V36";
    if (i >= 9) dot = '<circle cx="20" cy="20" r="4"/>';
  } else {
    const side = (i - 18) % 4; // top, left, right, bottom of an X
    d = ["M4 8 20 34 36 8", "M8 4 34 20 8 36", "M32 4 6 20 32 36", "M4 32 20 6 36 32"][side];
    if (i >= 22) dot = `<circle cx="${[20, 15, 25, 20][side]}" cy="${[15, 20, 20, 25][side]}" r="4"/>`;
  }
  return `<svg viewBox="0 0 40 40" class="skGlyph" role="img" aria-label="symbol"><path d="${d}"/>${dot}</svg>`;
}
/* flag positions 0 to 7, going round from straight down, as the sender holds them */
const FLAGS = { A: "01", B: "02", C: "03", D: "04", E: "05", F: "06", G: "07", H: "12", I: "13", K: "14", L: "15", M: "16", N: "17", O: "23", P: "24", Q: "25", R: "26", S: "27", T: "34", U: "35", Y: "36", J: "46", V: "47", W: "56", X: "57", Z: "67" };
function semaphore(letter) {
  const arm = (n) => {
    const a = (Number(n) * Math.PI) / 4;
    // mirrored, because we face the sender
    const x = 30 - Math.sin(a) * 24;
    const y = 30 + Math.cos(a) * 24;
    return `<path class="arm" d="M30 30 ${x.toFixed(1)} ${y.toFixed(1)}"/><rect x="${(x - 6).toFixed(1)}" y="${(y - 6).toFixed(1)}" width="12" height="12" fill="#d6293f"/><path d="M${(x - 6).toFixed(1)} ${(y + 6).toFixed(1)}h12v-12Z" fill="#ffd23f"/>`;
  };
  return `<svg viewBox="0 0 60 66" class="skSema" role="img" aria-label="flag signal"><circle cx="30" cy="18" r="6"/><path class="man" d="M30 26v22l-8 16M30 48l8 16"/>${[...FLAGS[letter]].map(arm).join("")}</svg>`;
}
const TAP = "ABCDEFGHIJLMNOPQRSTUVWXYZ"; // no K: C is used instead
const taps = (c) => {
  const i = TAP.indexOf(c === "K" ? "C" : c);
  return `${"•".repeat(Math.floor(i / 5) + 1)} ${"•".repeat((i % 5) + 1)}`;
};
const pictures = (text, draw) => `<span class="skWords">${text.split(" ").map((w) => `<span>${[...w].map(draw).join("")}</span>`).join("")}</span>`;
const grid = (list) => `<div class="skChart">${list.map(([k, v]) => `<span><b>${k}</b>${v}</span>`).join("")}</div>`;

export const CODES = {
  morse: { name: "Morse code", icon: "📡", line: "Dots and dashes, with sound", sound: true,
    how: "Each letter is a set of short (•) and long (−) signals. A slash / separates words.",
    encode: (t) => `<span class="skCode">${pretty(toMorse(t))}</span>`, chart: () => grid([...A].map((c) => [c, pretty(MORSE[c])])) },
  caesar: { name: "Caesar cipher", icon: "🏛️", line: "Every letter slides along",
    how: "Each letter is moved the same number of places along the alphabet. Move it back to read it.",
    key: () => 1 + rand(25), keyText: (k) => `Shift: ${k}`,
    encode: (t, k) => `<span class="skCode">${shift(t, k)}</span>`, chart: () => grid([...A].map((c, i) => [c, i + 1])) },
  atbash: { name: "Atbash", icon: "🪞", line: "The alphabet in a mirror",
    how: "A becomes Z, B becomes Y, C becomes X, and so on.",
    encode: (t) => `<span class="skCode">${t.replace(/[A-Z]/g, (c) => A[25 - A.indexOf(c)])}</span>`, chart: () => grid([...A].map((c) => [c, A[25 - A.indexOf(c)]])) },
  numbers: { name: "Number code", icon: "🔢", line: "Letters turned into numbers",
    how: "A is 1, B is 2, up to Z which is 26. A slash / separates words.",
    encode: (t) => `<span class="skCode">${t.split(" ").map((w) => [...w].map((c) => A.indexOf(c) + 1).join("-")).join(" / ")}</span>`, chart: () => grid([...A].map((c, i) => [c, i + 1])) },
  binary: { name: "Binary", icon: "💾", line: "Read like a computer",
    how: "Each letter is 8 bits (ASCII). A is 01000001, which is 65. B is 66, and so on.",
    encode: (t) => `<span class="skCode small">${[...t].map((c) => c.charCodeAt(0).toString(2).padStart(8, "0")).join(" ")}</span>`, chart: () => grid([...A].map((c) => [c, c.charCodeAt(0)])) },
  pigpen: { name: "Pigpen cipher", icon: "✳️", line: "Secret symbols from grids",
    how: "Each symbol is the shape of the box around a letter in two grids and two crosses. Open the chart to see them.",
    encode: (t) => pictures(t, pigpen), chart: () => grid([...A].map((c) => [c, pigpen(c)])) },
  semaphore: { name: "Semaphore", icon: "🚩", line: "Read the flag signals",
    how: "Each letter is a position of two flags. The pictures show the signaller facing you.",
    encode: (t) => pictures(t, semaphore), chart: () => grid([...A].map((c) => [c, semaphore(c)])) },
  rail: { name: "Zigzag cipher", icon: "〽️", line: "Letters on two rails",
    how: "Write the message in a zigzag on two lines (without spaces), then read the top line followed by the bottom line.",
    encode: (t) => { const s = t.replaceAll(" ", ""); return `<span class="skCode">${[...s].filter((_, i) => i % 2 === 0).join("")}${[...s].filter((_, i) => i % 2).join("")}</span>`; } },
  tap: { name: "Tap code", icon: "✊", line: "Knock it out: row, then column",
    how: "Letters sit in a 5 by 5 square. The first group of taps is the row and the second is the column. K is sent as C.",
    encode: (t) => `<span class="skCode taps">${t.split(" ").map((w) => [...w].map((c) => `<span>${taps(c)}</span>`).join("")).join("<b>/</b>")}</span>`,
    chart: () => `<div class="skTap">${[...TAP].map((c) => `<span>${c}</span>`).join("")}</div>` },
  backwards: { name: "Backwards", icon: "🔄", line: "Reversed and regrouped",
    how: "The message is written backwards and cut into groups of four.",
    encode: (t) => `<span class="skCode">${[...t.replaceAll(" ", "")].reverse().join("").match(/.{1,4}/g).join(" ")}</span>` },
};

/* ---------- the decoding game, shared by every code ---------- */
function decoder(box, api, id) {
  let level = "easy";
  let code, answer, key, hints, solved;
  let streak = 0;
  const mystery = id === "mystery";
  box.innerHTML = `
    <div class="skSeg" data-level></div>
    <p class="skAsk"></p>
    <div class="skScreen" aria-live="polite"></div>
    <div class="skRow" data-sound hidden><button type="button" class="skBtn alt" data-play>🔊 Play the signal</button><i class="skLamp"></i></div>
    <form class="skAnswer"><input name="a" autocomplete="off" autocapitalize="characters" placeholder="Type the message" aria-label="Your answer" /><button class="skBtn">Check</button></form>
    <p class="skResult" role="status"></p>
    <div class="skSecret" data-secret></div>
    <div class="skRow"><button type="button" class="skBtn ghost" data-hint>💡 Hint</button><button type="button" class="skBtn ghost" data-show>👁 Show answer</button><button type="button" class="skBtn ghost" data-chart>📋 Key chart</button><button type="button" class="skBtn alt" data-new>🎲 New code</button></div>
    <div data-chartbox hidden></div>`;
  const form = $("form", box);
  const result = $(".skResult", box);
  const secret = $("[data-secret]", box);
  const chartBox = $("[data-chartbox]", box);

  function next() {
    code = mystery ? CODES[pick(Object.keys(CODES))] : CODES[id];
    answer = level === "easy" ? pick(WORDS) : pick(PHRASES);
    key = code.key?.();
    hints = 0;
    solved = false;
    $(".skAsk", box).innerHTML = mystery ? "A mystery code. Work out which one it is." : `Decode this ${level === "easy" ? "word" : "message"}.${key ? ` <b>${level === "easy" ? code.keyText(key) : "Find the shift yourself."}</b>` : ""}`;
    $(".skScreen", box).innerHTML = code.encode(answer, key);
    $("[data-sound]", box).hidden = !code.sound;
    $("[data-chart]", box).hidden = mystery || !code.chart;
    chartBox.hidden = true;
    chartBox.innerHTML = "";
    secret.textContent = "Answer hidden";
    secret.className = "skSecret";
    result.textContent = "";
    result.className = "skResult";
    form.reset();
  }
  const reveal = () => {
    secret.textContent = answer;
    secret.className = "skSecret open";
  };
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const guess = form.elements.a.value;
    if (!clean(guess)) return;
    if (clean(guess) === clean(answer)) {
      result.className = "skResult good";
      if (solved) return (result.textContent = "That is right, but this one no longer earns points. Try a new code.");
      solved = true;
      streak += 1;
      reveal();
      const xp = (level === "easy" ? 10 : 25) + (mystery ? 10 : 0) - Math.min(hints * 3, 9);
      result.textContent = `Correct! ${mystery ? `It was ${code.name}. ` : ""}Streak: ${streak}`;
      api.win(xp);
      api.best(streak, { suffix: " in a row" });
    } else {
      streak = 0;
      result.className = "skResult bad";
      result.textContent = "Not yet. Try again.";
      form.classList.remove("shake");
      void form.offsetWidth;
      form.classList.add("shake");
    }
  });
  box.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.matches("[data-new]")) next();
    else if (b.matches("[data-show]")) {
      if (!solved) streak = 0;
      solved = true;
      reveal();
      if (mystery) result.textContent = `It was ${code.name}.`;
    } else if (b.matches("[data-hint]")) {
      hints = Math.min(hints + 1, clean(answer).length - 1);
      const shown = [...answer].reduce((out, c) => (c === " " ? { ...out, text: out.text + " " } : { n: out.n + 1, text: out.text + (out.n < hints ? c : "·") }), { n: 0, text: "" }).text;
      secret.textContent = shown;
    } else if (b.matches("[data-chart]")) {
      chartBox.hidden = !chartBox.hidden;
      if (!chartBox.innerHTML) chartBox.innerHTML = code.chart();
    } else if (b.matches("[data-play]")) playMorse(toMorse(answer), $(".skLamp", box), api);
  });
  chooser($("[data-level]", box), [["easy", "Easy: one word"], ["hard", "Hard: a message"]], level, (v) => {
    level = v;
    streak = 0;
    next();
  });
  next();
}

/* ---------- code maker: write a secret message for a friend ---------- */
function maker(box, api) {
  let id = "morse";
  box.innerHTML = `<p class="skAsk">Write a message, choose a code, then copy it to a friend.</p>
    <input data-text maxlength="40" value="HELLO ROVER" aria-label="Your message" />
    <select data-code aria-label="Code">${Object.entries(CODES).map(([k, c]) => `<option value="${k}">${c.name}</option>`).join("")}</select>
    <div class="skScreen" aria-live="polite"></div>
    <div class="skRow"><button type="button" class="skBtn" data-copy>📋 Copy</button><button type="button" class="skBtn alt" data-play>🔊 Play in Morse</button><i class="skLamp"></i></div>
    <p class="skResult" role="status"></p>`;
  let key = 3;
  const text = () => $("[data-text]", box).value.toUpperCase().replace(/[^A-Z ]/g, "").replace(/\s+/g, " ").trim();
  const draw = () => {
    const c = CODES[id];
    $(".skScreen", box).innerHTML = text() ? c.encode(text(), key) : "Type something with letters.";
    $(".skResult", box).textContent = c.key ? `Shift used: ${key}` : "";
  };
  box.addEventListener("input", draw);
  $("select", box).addEventListener("change", (e) => {
    id = e.target.value;
    draw();
  });
  $("[data-copy]", box).addEventListener("click", async () => {
    const screen = $(".skScreen", box);
    const words = screen.textContent.trim();
    try {
      if (!words) throw new Error("pictures");
      await navigator.clipboard.writeText(words);
      $(".skResult", box).textContent = "Copied.";
    } catch {
      $(".skResult", box).textContent = words ? "Could not copy. Select the code and copy it." : "Picture codes cannot be copied. Take a screenshot.";
    }
  });
  $("[data-play]", box).addEventListener("click", () => playMorse(toMorse(text()), $(".skLamp", box), api));
  draw();
}

/* ---------- Morse key: tap out a word yourself ---------- */
function morseKey(box, api) {
  let word, typed, signal, downAt, gap;
  box.innerHTML = `<p class="skAsk">Send this word. Tap the key for a dot, hold it for a dash. Pause to finish a letter. On a keyboard use the space bar.</p>
    <div class="skTarget"></div>
    <div class="skScreen"><span class="skCode" data-signal>&nbsp;</span></div>
    <button type="button" class="skKey">TAP</button>
    <p class="skResult" role="status"></p>
    <div class="skRow"><button type="button" class="skBtn ghost" data-undo>⌫ Undo letter</button><button type="button" class="skBtn ghost" data-help>📋 Show the code</button><button type="button" class="skBtn alt" data-new>🎲 New word</button></div>
    <p class="skCheat" hidden></p>`;
  const target = $(".skTarget", box);
  const view = $("[data-signal]", box);
  const key = $(".skKey", box);
  const result = $(".skResult", box);
  const draw = () => {
    target.innerHTML = [...word].map((c, i) => `<span class="${typed[i] ? (typed[i] === c ? "ok" : "no") : ""}">${c}<small>${typed[i] ?? ""}</small></span>`).join("");
    view.textContent = pretty(signal) || "\u00a0";
  };
  const next = () => {
    word = pick(WORDS.filter((w) => w.length <= 6));
    typed = [];
    signal = "";
    result.textContent = "";
    $(".skCheat", box).textContent = [...word].map((c) => `${c} ${pretty(MORSE[c])}`).join("   ");
    draw();
  };
  const finish = () => {
    if (!signal || typed.length >= word.length) return;
    typed.push(Object.keys(MORSE).find((k) => MORSE[k] === signal) ?? "?");
    signal = "";
    draw();
    if (typed.length === word.length) {
      const good = typed.join("") === word;
      result.className = `skResult ${good ? "good" : "bad"}`;
      result.textContent = good ? "Message received!" : "Some letters were wrong. Undo and try again.";
      if (good) api.win(20);
    }
  };
  const press = () => {
    if (downAt || typed.length >= word.length) return;
    clearTimeout(gap);
    downAt = performance.now();
    key.classList.add("on");
  };
  const release = () => {
    if (!downAt) return;
    signal += performance.now() - downAt < 220 ? "." : "-";
    downAt = 0;
    key.classList.remove("on");
    draw();
    gap = api.after(750, finish);
  };
  key.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    press();
  });
  api.on(window, "pointerup", release);
  api.on(window, "pointercancel", release);
  api.on(box.closest("dialog"), "keydown", (e) => {
    if (e.code !== "Space" || (e.target.closest("button") && e.target !== key)) return;
    e.preventDefault();
    if (!e.repeat) press();
  });
  api.on(box.closest("dialog"), "keyup", (e) => e.code === "Space" && release());
  $("[data-new]", box).addEventListener("click", next);
  $("[data-help]", box).addEventListener("click", () => ($(".skCheat", box).hidden = !$(".skCheat", box).hidden));
  $("[data-undo]", box).addEventListener("click", () => {
    clearTimeout(gap);
    signal ? (signal = "") : typed.pop();
    result.textContent = "";
    draw();
  });
  next();
}

/* ---------- code lock: find the secret digits ---------- */
function codeLock(box, api) {
  let length = 3;
  let secret, tries, open;
  box.innerHTML = `<div class="skSeg" data-level></div>
    <p class="skAsk">Crack the lock. The digits are all different. 🟢 means right digit in the right place, 🟡 means right digit in the wrong place.</p>
    <form class="skAnswer"><input name="a" inputmode="numeric" autocomplete="off" aria-label="Your guess" /><button class="skBtn">Try</button></form>
    <p class="skResult" role="status"></p>
    <ol class="skLog"></ol>
    <div class="skRow"><button type="button" class="skBtn alt" data-new>🔒 New lock</button></div>`;
  const form = $("form", box);
  const input = form.elements.a;
  const result = $(".skResult", box);
  const next = () => {
    secret = shuffle(range(10)).slice(0, length).join("");
    tries = 0;
    open = false;
    input.maxLength = length;
    input.placeholder = `${length} different digits`;
    $(".skLog", box).innerHTML = "";
    result.textContent = "";
    result.className = "skResult";
    form.reset();
  };
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const g = input.value.trim();
    if (open) return;
    if (!new RegExp(`^\\d{${length}}$`).test(g) || new Set(g).size !== length) return (result.textContent = `Enter ${length} different digits.`);
    tries += 1;
    const exact = [...g].filter((d, i) => secret[i] === d).length;
    const near = [...g].filter((d, i) => secret[i] !== d && secret.includes(d)).length;
    $(".skLog", box).insertAdjacentHTML("afterbegin", `<li><code>${esc(g)}</code><span>${"🟢".repeat(exact)}${"🟡".repeat(near) || (exact ? "" : "⚫ none")}</span></li>`);
    result.textContent = "";
    if (exact === length) {
      open = true;
      result.className = "skResult good";
      result.textContent = `🔓 Unlocked in ${tries} tries!`;
      api.win(length === 3 ? 20 : 35);
      api.best(tries, { low: true, suffix: " tries", key: `lock${length}` });
    }
    input.select();
  });
  $("[data-new]", box).addEventListener("click", next);
  chooser($("[data-level]", box), [["3", "3 digits"], ["4", "4 digits"]], "3", (v) => {
    length = Number(v);
    next();
  });
  next();
}

/* ---------- program output: what will this code print? ---------- */
const SNIPPETS = [
  () => { const a = 2 + rand(8), b = 2 + rand(8); return [`let a = ${a};\nlet b = ${b};\na = a + b;\nconsole.log(a * 2);`, (a + b) * 2]; },
  () => { const n = 3 + rand(4); return [`let sum = 0;\nfor (let i = 1; i <= ${n}; i++) {\n  sum += i;\n}\nconsole.log(sum);`, (n * (n + 1)) / 2]; },
  () => { const x = 10 + rand(40), y = 3 + rand(6); return [`console.log(${x} % ${y});`, x % y]; },
  () => { const list = shuffle(range(9)).slice(0, 4).map((v) => v + 1); const i = rand(3); return [`const n = [${list.join(", ")}];\nconsole.log(n[${i}] + n[n.length - 1]);`, list[i] + list[3]]; },
  () => { const w = pick(WORDS); return [`const word = "${w}";\nconsole.log(word.length + word[0]);`, `${w.length}${w[0]}`]; },
  () => { const a = 1 + rand(5); return [`let x = ${a};\nwhile (x < 20) {\n  x = x * 2;\n}\nconsole.log(x);`, (() => { let x = a; while (x < 20) x *= 2; return x; })()]; },
  () => { const a = 1 + rand(9); return [`console.log("${a}" + ${a} + ${a});`, `${a}${a}${a}`]; },
  () => { const n = 4 + rand(12); return [`const n = ${n};\nif (n % 2 === 0) {\n  console.log("even");\n} else if (n > 9) {\n  console.log("big");\n} else {\n  console.log("odd");\n}`, n % 2 === 0 ? "even" : n > 9 ? "big" : "odd"]; },
];
function output(box, api) {
  let answer, done, streak = 0;
  box.innerHTML = `<p class="skAsk">Read the JavaScript. What will it print?</p>
    <pre class="skScreen"><code></code></pre>
    <form class="skAnswer"><input name="a" autocomplete="off" placeholder="Output" aria-label="Output" /><button class="skBtn">Run</button></form>
    <p class="skResult" role="status"></p><div class="skSecret" data-secret></div>
    <div class="skRow"><button type="button" class="skBtn ghost" data-show>👁 Show answer</button><button type="button" class="skBtn alt" data-new>🎲 New program</button></div>`;
  const form = $("form", box);
  const result = $(".skResult", box);
  const secret = $("[data-secret]", box);
  const next = () => {
    const [src, out] = pick(SNIPPETS)();
    $("code", box).textContent = src;
    answer = String(out);
    done = false;
    result.textContent = "";
    secret.textContent = "Answer hidden";
    secret.className = "skSecret";
    form.reset();
  };
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const g = form.elements.a.value.trim();
    if (!g || done) return;
    const good = g.toLowerCase() === answer.toLowerCase();
    result.className = `skResult ${good ? "good" : "bad"}`;
    streak = good ? streak + 1 : 0;
    result.textContent = good ? `Correct! Streak: ${streak}` : "That is not what it prints. Try again.";
    if (good) {
      done = true;
      secret.textContent = answer;
      secret.className = "skSecret open";
      api.win(15);
      api.best(streak, { suffix: " in a row" });
    }
  });
  $("[data-show]", box).addEventListener("click", () => {
    done = true;
    streak = 0;
    secret.textContent = answer;
    secret.className = "skSecret open";
  });
  $("[data-new]", box).addEventListener("click", next);
  next();
}

export default [
  ...Object.entries(CODES).map(([id, c]) => ({ id, zone: "signal", icon: c.icon, name: c.name, tagline: c.line, how: c.how, play: (box, api) => decoder(box, api, id) })),
  { id: "mystery", zone: "signal", icon: "❓", name: "Mystery code", tagline: "Which code is it?", how: "Any of the codes can appear. Spot the pattern, then decode it. Extra points.", play: (box, api) => decoder(box, api, "mystery") },
  { id: "key", zone: "signal", icon: "👆", name: "Morse key", tagline: "Send it with your finger", how: "A quick tap is a dot and a long press is a dash. Wait a moment and the letter is finished.", play: morseKey },
  { id: "maker", zone: "signal", icon: "✍️", name: "Code maker", tagline: "Write your own secret note", how: "Type any message and see it in every code.", play: maker },
  { id: "lock", zone: "signal", icon: "🔐", name: "Crack the lock", tagline: "Deduce the secret digits", how: "Use the coloured dots from each try to work out the digits.", play: codeLock },
  { id: "output", zone: "signal", icon: "💻", name: "Program output", tagline: "Guess what the code prints", how: "Follow the program line by line, as the computer would.", play: output },
];
