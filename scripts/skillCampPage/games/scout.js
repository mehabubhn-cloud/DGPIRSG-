/* ==========================================================================
   Scout Yard: outdoor skills as games. Practice only, not a replacement for
   training with a leader.
   ========================================================================== */
import { $, $$, rand, pick, range, shuffle, chooser } from "../core.js";
import { askRound } from "../ask.js";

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

/* ---------- Kim's game ---------- */
const THINGS = [["🔦", "Torch"], ["🧭", "Compass"], ["🗺️", "Map"], ["🔑", "Key"], ["🥄", "Spoon"], ["🕯️", "Candle"], ["✂️", "Scissors"], ["📎", "Clip"], ["🧵", "Thread"], ["🔔", "Bell"], ["📕", "Book"], ["⌚", "Watch"], ["🧤", "Gloves"], ["🪙", "Coin"], ["🍎", "Apple"], ["✏️", "Pencil"], ["🔍", "Lens"], ["🧢", "Cap"], ["🪢", "Rope"], ["🪓", "Axe"], ["🥾", "Boot"], ["🧦", "Socks"], ["🍌", "Banana"], ["📷", "Camera"]];
const tray = (list) => `<div class="skTray">${list.map(([icon, name], i) => `<figure style="--i:${i}"><span aria-hidden="true">${icon}</span><figcaption>${name}</figcaption></figure>`).join("")}</div>`;
function kims(box, api) {
  let mode = "recall", round = 0;
  box.innerHTML = `<div class="skSeg"></div><div data-stage></div>`;
  const stage = $("[data-stage]", box);
  const intro = () => {
    round += 1;
    stage.innerHTML = `<p class="skAsk">${mode === "recall" ? "Look at 12 things on the tray, then tick the ones you saw." : "Look at 10 things. One will be taken away. Which one?"}</p><div class="skRow"><button type="button" class="skBtn alt" data-go>▶ Uncover the tray</button></div>`;
  };
  const look = () => {
    const mine = ++round;
    const shown = shuffle(THINGS).slice(0, mode === "recall" ? 12 : 10);
    let left = mode === "recall" ? 25 : 20;
    stage.innerHTML = `<p class="skScore">Remember them · <b>${left}</b> s</p>${tray(shown)}<div class="skRow"><button type="button" class="skBtn" data-ready>I am ready</button></div>`;
    let asked = false;
    const hide = () => {
      if (asked || mine !== round) return;
      asked = true;
      clearInterval(timer);
      if (mode === "recall") recall(shown);
      else gone(shown);
    };
    const timer = api.every(1000, () => {
      if (mine !== round) return clearInterval(timer);
      left -= 1;
      const n = $(".skScore b", stage);
      if (n) n.textContent = left;
      if (left <= 0) hide();
    });
    $("[data-ready]", stage).addEventListener("click", hide);
  };
  const recall = (shown) => {
    const extra = shuffle(THINGS.filter((t) => !shown.includes(t))).slice(0, 8);
    const all = shuffle([...shown, ...extra]);
    stage.innerHTML = `<p class="skAsk">Tick everything that was on the tray.</p><div class="skPickGrid">${all.map(([icon, name]) => `<button type="button" aria-pressed="false" data-n="${name}"><span aria-hidden="true">${icon}</span>${name}</button>`).join("")}</div>
      <p class="skResult" role="status"></p><div class="skRow"><button type="button" class="skBtn" data-check>Check</button></div>`;
    $(".skPickGrid", stage).addEventListener("click", (e) => {
      const b = e.target.closest("[data-n]");
      if (b && !b.disabled) b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true"));
    });
    $("[data-check]", stage).addEventListener("click", (e) => {
      const names = shown.map((t) => t[1]);
      let right = 0, wrong = 0;
      $$("[data-n]", stage).forEach((b) => {
        const on = b.getAttribute("aria-pressed") === "true";
        const real = names.includes(b.dataset.n);
        b.disabled = true;
        if (real) b.classList.add(on ? "right" : "missed");
        else if (on) b.classList.add("wrong");
        right += on && real;
        wrong += on && !real;
      });
      const score = Math.max(0, right - wrong);
      const result = $(".skResult", stage);
      (score >= 8 ? good : bad)(result, `${right} of 12 remembered, ${wrong} wrong ticks.`);
      if (score >= 8) api.win(score * 3);
      api.best(score, { suffix: " / 12", key: "recall" });
      e.target.textContent = "Play again";
      e.target.removeAttribute("data-check");
      e.target.addEventListener("click", intro);
    }, { once: true });
  };
  const gone = (shown) => {
    const lost = pick(shown);
    const rest = shuffle(shown.filter((t) => t !== lost));
    const options = shuffle([lost, ...shuffle(THINGS.filter((t) => !shown.includes(t))).slice(0, 2), pick(rest)]);
    stage.innerHTML = `<p class="skAsk">One thing has gone. Which?</p>${tray(rest)}<div class="skChoices">${options.map(([icon, name]) => `<button type="button" data-n="${name}">${icon} ${name}</button>`).join("")}</div>
      <p class="skResult" role="status"></p><div class="skRow"><button type="button" class="skBtn alt" data-go>Play again</button></div>`;
    $(".skChoices", stage).addEventListener("click", (e) => {
      const b = e.target.closest("[data-n]");
      if (!b || b.disabled) return;
      $$("[data-n]", stage).forEach((x) => {
        x.disabled = true;
        if (x.dataset.n === lost[1]) x.classList.add("right");
      });
      const result = $(".skResult", stage);
      if (b.dataset.n === lost[1]) {
        good(result, "Sharp eyes!");
        api.win(15);
      } else {
        b.classList.add("wrong");
        bad(result, `It was the ${lost[1].toLowerCase()}.`);
      }
    });
  };
  stage.addEventListener("click", (e) => e.target.closest("[data-go]") && look());
  chooser($(".skSeg", box), [["recall", "Remember all"], ["gone", "What has gone?"]], mode, (v) => {
    mode = v;
    intro();
  });
  intro();
}

/* ---------- trail signs ---------- */
const stick = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
const sign = (inner, label) => `<svg class="skSign" viewBox="0 0 100 100" role="img" aria-label="${label}"><g stroke="#8a5a32" stroke-width="7" stroke-linecap="round" fill="none">${inner}</g></svg>`;
const arrowUp = stick(50, 82, 50, 20) + stick(50, 20, 32, 40) + stick(50, 20, 68, 40);
export const SIGNS = [
  { id: "go", name: "Go this way", art: sign(arrowUp, "Arrow of sticks pointing ahead") },
  { id: "left", name: "Turn left", art: sign(`<g transform="rotate(-90 50 50)">${arrowUp}</g>`, "Arrow of sticks pointing left") },
  { id: "right", name: "Turn right", art: sign(`<g transform="rotate(90 50 50)">${arrowUp}</g>`, "Arrow of sticks pointing right") },
  { id: "no", name: "Do not go this way", art: sign(stick(24, 24, 76, 76) + stick(76, 24, 24, 76), "Two crossed sticks") },
  { id: "home", name: "I have gone home", art: sign('<circle cx="50" cy="50" r="30"/><circle cx="50" cy="50" r="4" fill="#8a5a32"/>', "A circle with a dot in the middle") },
  { id: "letter", name: "Message hidden 5 paces this way", art: sign(`${stick(30, 46, 70, 46)}${stick(70, 46, 70, 86)}${stick(70, 86, 30, 86)}${stick(30, 86, 30, 46)}${stick(50, 46, 50, 10)}${stick(50, 10, 39, 23)}${stick(50, 10, 61, 23)}<text x="50" y="76" stroke="none" fill="#8a5a32" font-size="28" font-weight="900" text-anchor="middle">5</text>`, "A square with the number five and an arrow") },
];
function signs(box, api) {
  let mode = "quiz";
  box.innerHTML = `<div class="skSeg"></div><div data-stage></div>`;
  const stage = $("[data-stage]", box);
  const items = () => SIGNS.map((s) => ({ q: "What does this trail sign tell you?", pic: s.art, a: s.name, wrong: shuffle(SIGNS.filter((x) => x !== s)).slice(0, 3).map((x) => x.name) }));
  const load = () => {
    const fresh = document.createElement("div");
    stage.replaceChildren(fresh);
    if (mode === "chart") {
      fresh.innerHTML = `<div class="skChart">${SIGNS.map((s) => `<figure>${s.art}<figcaption>${s.name}</figcaption></figure>`).join("")}</div><p class="skWhy">Signs can differ a little between groups, so agree on them before a hike.</p>`;
    } else askRound(fresh, api, { items: items(), count: 6, onAgain: load });
  };
  chooser($(".skSeg", box), [["quiz", "Quiz"], ["chart", "Sign chart"]], mode, (v) => {
    mode = v;
    load();
  });
  load();
}

/* ---------- compass ---------- */
const POINTS = [["N", 0], ["NE", 45], ["E", 90], ["SE", 135], ["S", 180], ["SW", 225], ["W", 270], ["NW", 315]];
export const nearest = (deg) => POINTS[Math.round((((deg % 360) + 360) % 360) / 45) % 8][0];
export const back = (deg) => (deg + 180) % 360;
const dial = () => `<svg class="skDial" viewBox="0 0 200 200" aria-hidden="true">
  <circle cx="100" cy="100" r="96" class="rim"/><circle cx="100" cy="100" r="86" class="face"/>
  ${range(72).map((i) => `<line x1="100" y1="17" x2="100" y2="${i % 9 === 0 ? 30 : 23}" transform="rotate(${i * 5} 100 100)" class="tick"/>`).join("")}
  ${POINTS.map(([n, d]) => `<text x="${100 + 58 * Math.sin((d * Math.PI) / 180)}" y="${105 - 58 * Math.cos((d * Math.PI) / 180)}" class="${n === "N" ? "n" : ""} ${n.length > 1 ? "minor" : ""}">${n}</text>`).join("")}
  <g class="needle"><path d="M100 24 L110 100 L90 100 Z" class="red"/><path d="M100 176 L110 100 L90 100 Z" class="white"/></g><circle cx="100" cy="100" r="8" class="hub"/></svg>`;
const bearingAt = (svg, e) => {
  const r = svg.getBoundingClientRect();
  return (Math.round((Math.atan2(e.clientX - r.left - r.width / 2, -(e.clientY - r.top - r.height / 2)) * 180) / Math.PI) + 360) % 360;
};
function compass(box, api) {
  let mode = "point", target = 0, value = 0, done = false, streak = 0;
  box.innerHTML = `<div class="skSeg"></div><p class="skAsk" data-ask></p><div data-stage></div><p class="skResult" role="status"></p><div class="skRow"><button type="button" class="skBtn alt" data-new>Next bearing</button></div>`;
  const stage = $("[data-stage]", box);
  const result = $(".skResult", box);
  const turn = (v) => {
    value = ((v % 360) + 360) % 360;
    $(".needle", stage).style.transform = `rotate(${value}deg)`;
    const r = $("input[type=range]", stage);
    if (r) r.value = value;
  };
  const score = (ok, text) => {
    done = true;
    streak = ok ? streak + 1 : 0;
    (ok ? good : bad)(result, text);
    if (ok) {
      api.win(12);
      api.best(streak, { suffix: " in a row" });
    }
  };
  const load = () => {
    done = false;
    plain(result);
    if (mode === "point") {
      const named = Math.random() < 0.4;
      target = named ? pick(POINTS)[1] : 5 * rand(72);
      $("[data-ask]", box).innerHTML = `Turn the red needle to <b>${named ? nearest(target) : `${target}°`}</b>. Drag it, or use the slider.`;
      stage.innerHTML = `<div class="skCompass">${dial()}</div><input type="range" min="0" max="359" step="1" value="0" aria-label="Needle bearing in degrees" /><div class="skRow"><button type="button" class="skBtn" data-check>Check</button></div>`;
      const svg = $(".skDial", stage);
      let dragging = false;
      svg.addEventListener("pointerdown", (e) => {
        if (done) return;
        dragging = true;
        svg.setPointerCapture(e.pointerId);
        turn(bearingAt(svg, e));
      });
      svg.addEventListener("pointermove", (e) => dragging && !done && turn(bearingAt(svg, e)));
      svg.addEventListener("pointerup", () => (dragging = false));
      $("input", stage).addEventListener("input", (e) => !done && turn(Number(e.target.value)));
      $("[data-check]", stage).addEventListener("click", () => {
        if (done) return;
        const off = Math.abs(((value - target + 540) % 360) - 180);
        score(off <= 5, off <= 5 ? `On course! You set ${value}°.` : `You set ${value}°. The target was ${target}°.`);
        if (off > 5) turn(target);
      });
      turn(0);
    } else {
      target = 5 * rand(72);
      $("[data-ask]", box).innerHTML = `You walk out on a bearing of <b>${target}°</b>. What bearing brings you back?`;
      stage.innerHTML = `<div class="skCompass">${dial()}</div><form class="skAnswer"><input name="a" type="number" min="0" max="360" inputmode="numeric" aria-label="Back bearing in degrees" placeholder="Degrees" /><button class="skBtn">Check</button></form>`;
      turn(target);
      $("form", stage).addEventListener("submit", (e) => {
        e.preventDefault();
        const raw = e.target.elements.a.value;
        if (done || raw === "") return;
        const ok = Number(raw) % 360 === back(target);
        score(ok, ok ? "Right, you will find the way home." : `The back bearing is ${back(target)}°. ${target < 180 ? "Add" : "Take away"} 180.`);
        turn(back(target));
      });
    }
  };
  chooser($(".skSeg", box), [["point", "Set a bearing"], ["back", "Back bearing"]], mode, (v) => {
    mode = v;
    load();
  });
  $("[data-new]", box).addEventListener("click", load);
  load();
}

/* ---------- grid references ---------- */
function grid(box, api) {
  let mode = "find", col, row, done, streak = 0;
  box.innerHTML = `<div class="skSeg"></div><p class="skAsk" data-ask></p><div class="skMap"></div><div data-form></div><p class="skResult" role="status"></p><div class="skRow"><button type="button" class="skBtn alt" data-new>Next</button></div>`;
  const map = $(".skMap", box);
  const result = $(".skResult", box);
  const ref = () => `${20 + col}${45 - row}`;
  const FEATURE = ["🌳", "🌳", "🏠", "⛰️", "🌉", "🌾", "💧"];
  const draw = () => {
    const scenery = shuffle(range(36)).slice(0, 10);
    map.innerHTML = range(6)
      .map((r) => `<span class="n">${45 - r}</span>${range(6).map((c) => `<button type="button" data-c="${c}" data-r="${r}" aria-label="Square ${c + 1} across, ${6 - r} up">${scenery.includes(r * 6 + c) ? `<i aria-hidden="true">${pick(FEATURE)}</i>` : ""}</button>`).join("")}`)
      .join("") + `<span></span>${range(6).map((c) => `<span class="e">${20 + c}</span>`).join("")}`;
  };
  const score = (ok, text) => {
    done = true;
    streak = ok ? streak + 1 : 0;
    (ok ? good : bad)(result, text);
    $(`[data-c="${col}"][data-r="${row}"]`, map).classList.add("right");
    if (ok) {
      api.win(12);
      api.best(streak, { suffix: " in a row" });
    }
  };
  const load = () => {
    done = false;
    col = rand(6);
    row = rand(6);
    draw();
    plain(result);
    const form = $("[data-form]", box);
    if (mode === "find") {
      $("[data-ask]", box).innerHTML = `Tap the square at grid reference <b>${ref()}</b>.`;
      form.innerHTML = "";
    } else {
      $("[data-ask]", box).textContent = "What is the four figure grid reference of the camp?";
      $(`[data-c="${col}"][data-r="${row}"]`, map).innerHTML = '<i aria-label="Camp">⛺</i>';
      form.innerHTML = `<form class="skAnswer"><input name="a" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="Grid reference" placeholder="4 figures" /><button class="skBtn">Check</button></form>`;
      $("form", form).addEventListener("submit", (e) => {
        e.preventDefault();
        const v = e.target.elements.a.value.replace(/\D/g, "");
        if (done || v.length !== 4) return;
        score(v === ref(), v === ref() ? "Correct!" : `It is ${ref()}: across first, then up.`);
      });
    }
  };
  map.addEventListener("click", (e) => {
    const b = e.target.closest("[data-c]");
    if (!b || done || mode !== "find") return;
    const ok = Number(b.dataset.c) === col && Number(b.dataset.r) === row;
    if (!ok) b.classList.add("wrong");
    score(ok, ok ? "Found it!" : "Not there. Read across first, then up.");
  });
  chooser($(".skSeg", box), [["find", "Find the square"], ["read", "Read the map"]], mode, (v) => {
    mode = v;
    load();
  });
  $("[data-new]", box).addEventListener("click", load);
  load();
}

/* ---------- knots ---------- */
export const KNOTS = [
  { name: "Reef knot", use: "tie the two ends of a bandage together", about: "Joins two ends of the same rope, or two ropes of equal thickness. Not for ropes that carry a load.", steps: ["Hold one end in each hand.", "Cross the right end over the left and tuck it under.", "Now cross the left end over the right and tuck it under.", "Pull the ends and the long parts. It should lie flat, with each end beside its own long part."] },
  { name: "Clove hitch", use: "fasten a rope to a pole to start a lashing", about: "A quick way to fasten a rope to a pole. It can work loose if the pull keeps changing direction.", steps: ["Pass the free end around the pole.", "Cross over the long part and go around the pole a second time.", "Tuck the end under the turn you have just made.", "Pull both sides tight. You should see two turns side by side with one bar across them."] },
  { name: "Bowline", use: "make a fixed loop that will not slip or tighten", about: "Makes a loop that keeps its size under load and is easy to untie afterwards.", steps: ["Make a small loop in the long part, with the side that leads to your free end on top.", "Bring the free end up through the small loop from underneath: the rabbit leaves its hole.", "Take it around behind the long part: around the tree.", "Send it back down into the small loop: back into the hole.", "Hold the end with the side of the big loop and pull the long part to tighten."] },
  { name: "Sheet bend", use: "join two ropes of different thickness", about: "Joins two ropes, even when one is much thicker than the other.", steps: ["Fold the end of the thicker rope into a U shape and hold it.", "Bring the thinner rope up through the U from underneath.", "Take it around the back of both sides of the U.", "Tuck it under itself, not under the thick rope.", "Pull tight. Both short ends should be on the same side."] },
  { name: "Round turn and two half hitches", use: "tie a rope to a post or ring so it can take a steady pull", about: "A dependable way to tie up to a post or a ring.", steps: ["Take the free end right around the post, then around once more.", "Cross it over the long part and tuck it through to make a half hitch.", "Make a second half hitch in the same direction.", "Slide the hitches up to the post and pull tight."] },
];
function knots(box, api) {
  let mode = "learn", at = 0, step = 0;
  box.innerHTML = `<div class="skSeg" data-mode></div><div data-stage></div>`;
  const stage = $("[data-stage]", box);
  const load = () => {
    const fresh = document.createElement("div");
    stage.replaceChildren(fresh);
    if (mode === "quiz") {
      askRound(fresh, api, {
        items: KNOTS.map((k) => ({ q: `Which knot would you use to ${k.use}?`, a: k.name, wrong: shuffle(KNOTS.filter((x) => x !== k)).slice(0, 3).map((x) => x.name), why: k.about })),
        count: 5,
        onAgain: load,
      });
      return;
    }
    fresh.innerHTML = `<div class="skSeg" data-knot></div><div data-view></div>`;
    const view = $("[data-view]", fresh);
    const draw = () => {
      const k = KNOTS[at];
      view.innerHTML = `<p class="skWhy">${k.about}</p><ol class="skSteps">${k.steps.map((s, i) => `<li class="${i < step ? "done" : i === step ? "now" : ""}">${s}</li>`).join("")}</ol>
        <div class="skRow"><button type="button" class="skBtn ghost" data-go="-1" ${step ? "" : "disabled"}>← Back</button><button type="button" class="skBtn" data-go="1">${step === k.steps.length - 1 ? "↺ Start again" : "Next step →"}</button></div>`;
    };
    view.addEventListener("click", (e) => {
      const b = e.target.closest("[data-go]");
      if (!b) return;
      const n = step + Number(b.dataset.go);
      step = n >= KNOTS[at].steps.length ? 0 : Math.max(0, n);
      draw();
      $(`[data-go="${b.dataset.go}"]:not(:disabled)`, view)?.focus({ preventScroll: true });
    });
    chooser($("[data-knot]", fresh), KNOTS.map((k, i) => [String(i), k.name]), String(at), (v) => {
      at = Number(v);
      step = 0;
      draw();
    });
    draw();
  };
  chooser($("[data-mode]", box), [["learn", "Learn"], ["quiz", "Quiz"]], mode, (v) => {
    mode = v;
    load();
  });
  load();
}

/* ---------- put it in order ---------- */
const JOBS = {
  tent: ["Pitch a tent", ["Choose flat, dry ground away from dead branches", "Clear away stones and sticks", "Lay out the tent and the groundsheet", "Fit the poles and raise the tent", "Peg down the corners", "Put on the flysheet", "Tighten the guy lines"]],
  fire: ["Make a safe campfire", ["Get permission and choose a safe spot", "Clear dry leaves from around the spot", "Put water or sand close by", "Lay dry tinder", "Add small sticks as kindling", "Light the tinder", "Add bigger wood a little at a time", "Put it out with water and stir until cold"]],
  camp: ["Leave a campsite", ["Put out every fire completely", "Take down and dry the tents", "Pack the group equipment", "Fill in any holes", "Sweep the site for litter", "Check once more and thank the owner"]],
};
function order(box, api) {
  let job = "tent", at, slips;
  box.innerHTML = `<div class="skSeg"></div><p class="skAsk">Tap the steps in the right order.</p><ol class="skSteps" data-done></ol><div class="skChoices one" data-pool></div><p class="skResult" role="status"></p><div class="skRow"><button type="button" class="skBtn alt" data-new>Start again</button></div>`;
  const pool = $("[data-pool]", box);
  const list = $("[data-done]", box);
  const result = $(".skResult", box);
  const load = () => {
    at = 0;
    slips = 0;
    list.innerHTML = "";
    plain(result);
    pool.innerHTML = shuffle(JOBS[job][1].map((t, i) => [t, i])).map(([t, i]) => `<button type="button" data-i="${i}">${t}</button>`).join("");
  };
  pool.addEventListener("click", (e) => {
    const b = e.target.closest("[data-i]");
    if (!b) return;
    if (Number(b.dataset.i) !== at) {
      slips += 1;
      b.classList.remove("wrong");
      void b.offsetWidth; // restart the shake
      b.classList.add("wrong");
      return bad(result, "Not yet. Something comes before that.");
    }
    list.insertAdjacentHTML("beforeend", `<li class="done">${b.textContent}</li>`);
    b.remove();
    at += 1;
    plain(result);
    if (at === JOBS[job][1].length) {
      good(result, slips ? `Done, with ${slips} slip${slips > 1 ? "s" : ""}.` : "Perfect, not one slip!");
      if (slips <= 2) api.win(slips ? 15 : 25);
      api.best(slips, { low: true, suffix: " slips", key: job });
    }
  });
  chooser($(".skSeg", box), Object.entries(JOBS).map(([k, [name]]) => [k, name]), job, (v) => {
    job = v;
    load();
  });
  $("[data-new]", box).addEventListener("click", load);
  load();
}

/* ---------- first aid choices ---------- */
export const AID = [
  { q: "A friend burns a finger on a cooking pot. What first?", a: "Cool it under cool running water for at least 20 minutes", wrong: ["Spread toothpaste on it", "Hold ice directly on it", "Rub butter or oil on it"], why: "Cool water takes the heat out. Ice, paste and oil can harm the skin." },
  { q: "Someone has a nosebleed. What should they do?", a: "Sit, lean forward and pinch the soft part of the nose", wrong: ["Lie flat on their back", "Tip the head far back", "Blow the nose hard"], why: "Hold for 10 to 15 minutes. Leaning back sends blood down the throat." },
  { q: "A cut is bleeding heavily.", a: "Press firmly on it with a clean cloth and get help", wrong: ["Wash it for a long time and wait", "Leave it open to dry", "Cover it with soil or ash"], why: "Firm, steady pressure slows the bleeding while help is on the way." },
  { q: "A snake bites a camper on the leg.", a: "Keep them calm and still, and get them to hospital fast", wrong: ["Cut the bite and suck out the venom", "Tie a very tight band above the bite", "Make them walk to shake it off"], why: "Moving spreads venom faster. Cutting, sucking and tight ties cause harm." },
  { q: "On a hot hike a rover feels dizzy, weak and very sweaty.", a: "Rest in the shade, loosen clothing and sip water or saline", wrong: ["Keep walking to reach camp sooner", "Wrap them in a blanket", "Give nothing to drink"], why: "These are signs of heat exhaustion. If they become confused or pass out, call for emergency help." },
  { q: "A person is unconscious but breathing normally.", a: "Turn them on their side in the recovery position and call for help", wrong: ["Give them water to drink", "Sit them up in a chair", "Leave them alone to sleep"], why: "On their side the airway stays clear. Keep checking their breathing." },
  { q: "An adult is choking and cannot cough or speak.", a: "Give up to 5 back blows, then up to 5 abdominal thrusts, and call for help", wrong: ["Give them water", "Lay them on their back and wait", "Put your fingers blindly down the throat"], why: "Back blows first, then thrusts, repeated until the object comes out or help arrives." },
  { q: "You see someone struggling in a pond.", a: "Shout for help and reach or throw something from the bank", wrong: ["Jump in straight away", "Wait to see if they manage", "Run home to tell someone"], why: "Reach or throw, do not go: rescuers who jump in often get into trouble too." },
  { q: "A twisted ankle is swelling.", a: "Rest it and hold a cold pack wrapped in cloth on it", wrong: ["Keep playing on it", "Massage it hard", "Put it in very hot water"], why: "Cold for about 15 to 20 minutes helps. If they cannot stand on it, see a doctor." },
  { q: "Someone says they feel faint.", a: "Help them lie down and raise their legs", wrong: ["Ask them to stand up and walk", "Splash water and pull them up", "Give them a big meal"], why: "Lying down helps blood reach the head." },
  { q: "What is the national emergency number in Bangladesh?", a: "999", wrong: ["911", "112", "100"], why: "999 connects to police, fire service and ambulance." },
];
function aid(box, api) {
  const load = () => {
    box.innerHTML = `<p class="skWhy">Practice only. Real first aid is learned from a trained instructor. In an emergency in Bangladesh, call 999.</p><div data-stage></div>`;
    const fresh = document.createElement("div");
    $("[data-stage]", box).append(fresh);
    askRound(fresh, api, { items: AID, count: 6, onAgain: load });
  };
  load();
}

/* ---------- pack the bag ---------- */
/* [name, icon, kg, day hike, overnight]  2 = must take, 1 = fine, 0 = leave it */
const GEAR = [
  ["Water, 2 litres", "💧", 2, 2, 2], ["Map and compass", "🧭", 0.2, 2, 2], ["First aid kit", "⛑️", 0.5, 2, 2], ["Snacks", "🥜", 0.5, 2, 2], ["Torch", "🔦", 0.2, 2, 2], ["Cap", "🧢", 0.1, 2, 2], ["Rain cover", "🌂", 0.4, 2, 2], ["Whistle", "📣", 0.05, 2, 2],
  ["Tent", "⛺", 2.5, 0, 2], ["Sleeping sheet", "🛌", 0.8, 0, 2], ["Mosquito net", "🕸️", 0.4, 0, 2], ["Spare clothes", "👕", 0.9, 1, 2], ["Plate and mug", "🍽️", 0.3, 1, 2], ["Toothbrush and soap", "🪥", 0.4, 0, 2],
  ["Camera", "📷", 0.5, 1, 1], ["Notebook and pen", "📓", 0.2, 1, 1], ["Power bank", "🔋", 0.35, 1, 1],
  ["Television", "📺", 8, 0, 0], ["Clothes iron", "👔", 1.5, 0, 0], ["Big story books", "📚", 3, 0, 0], ["Fireworks", "🎆", 1, 0, 0], ["Glass bottles", "🍾", 1.2, 0, 0], ["Loudspeaker", "🔊", 2.5, 0, 0], ["Big pillow", "🛏️", 1.8, 0, 0],
];
const TRIPS = { day: ["Day hike", 6, 3], night: ["Overnight camp", 11, 4] };
function pack(box, api) {
  let trip = "day", bag = new Set();
  box.innerHTML = `<div class="skSeg"></div><div class="skBag"><span aria-hidden="true">🎒</span><p></p><div class="skWeight"><i></i></div></div><div class="skPickGrid"></div><p class="skResult" role="status"></p><p class="skWhy" hidden></p><div class="skRow"><button type="button" class="skBtn" data-check>Check my bag</button><button type="button" class="skBtn ghost" data-empty>Empty it</button></div>`;
  const grid = $(".skPickGrid", box);
  const result = $(".skResult", box);
  const why = $(".skWhy", box);
  const weight = () => [...bag].reduce((sum, i) => sum + GEAR[i][2], 0);
  const meter = () => {
    const [, limit] = TRIPS[trip];
    const w = weight();
    $(".skBag p", box).innerHTML = `<b>${w.toFixed(1)} kg</b> of ${limit} kg · ${bag.size} things`;
    $(".skWeight i", box).style.width = `${Math.min(100, (w / limit) * 100)}%`;
    $(".skBag", box).classList.toggle("heavy", w > limit);
  };
  const clear = () => {
    plain(result);
    why.hidden = true;
    $$("button", grid).forEach((b) => b.classList.remove("wrong"));
  };
  const load = () => {
    bag = new Set();
    grid.innerHTML = shuffle(range(GEAR.length)).map((i) => `<button type="button" data-i="${i}" aria-pressed="false"><span aria-hidden="true">${GEAR[i][1]}</span>${GEAR[i][0]}<small>${GEAR[i][2]} kg</small></button>`).join("");
    clear();
    meter();
  };
  grid.addEventListener("click", (e) => {
    const b = e.target.closest("[data-i]");
    if (!b) return;
    const i = Number(b.dataset.i);
    if (!bag.delete(i)) bag.add(i);
    b.setAttribute("aria-pressed", String(bag.has(i)));
    clear();
    meter();
  });
  $("[data-check]", box).addEventListener("click", () => {
    clear();
    const [, limit, col] = TRIPS[trip];
    const missing = GEAR.filter((g, i) => g[col] === 2 && !bag.has(i)).length;
    const junk = [...bag].filter((i) => GEAR[i][col] === 0);
    junk.forEach((i) => $(`[data-i="${i}"]`, grid).classList.add("wrong"));
    const over = weight() > limit;
    if (!missing && !junk.length && !over) {
      good(result, "A well packed bag. Ready to march!");
      api.win(trip === "day" ? 15 : 22);
      return;
    }
    bad(result, "Not ready yet.");
    why.hidden = false;
    why.textContent = [missing ? `${missing} important thing${missing > 1 ? "s are" : " is"} missing.` : "", junk.length ? "Leave behind what is marked red." : "", over ? "The bag is too heavy." : ""].filter(Boolean).join(" ");
  });
  $("[data-empty]", box).addEventListener("click", load);
  chooser($(".skSeg", box), Object.entries(TRIPS).map(([k, [name]]) => [k, name]), trip, (v) => {
    trip = v;
    load();
  });
  load();
}

/* a live compass on the page: it follows the pointer or a finger */
export const features = {
  yard(host, { still }) {
    host.innerHTML = `<div class="skNote skLive"><p class="skNoteTag">🧭 Try the camp compass</p><div class="skCompass tilt" tabindex="0" role="slider" aria-label="Compass bearing" aria-valuemin="0" aria-valuemax="359" aria-valuenow="0">${dial()}</div><p class="skReading"></p><p class="skNoteSmall">Point or drag on the dial. Arrow keys work too.</p></div>`;
    const wrap = $(".skCompass", host);
    const svg = $(".skDial", host);
    const needle = $(".needle", host);
    let angle = 0;
    const turn = (deg) => {
      /* go the short way round */
      angle += ((deg - angle) % 360 + 540) % 360 - 180;
      const b = ((Math.round(angle) % 360) + 360) % 360;
      needle.style.transform = `rotate(${angle}deg)`;
      $(".skReading", host).innerHTML = `<b>${b}°</b> ${nearest(b)} · back bearing ${back(b)}°`;
      wrap.setAttribute("aria-valuenow", b);
    };
    svg.addEventListener("pointermove", (e) => {
      turn(bearingAt(svg, e));
      if (still() || e.pointerType !== "mouse") return;
      const r = svg.getBoundingClientRect();
      svg.style.transform = `rotateX(${((e.clientY - r.top) / r.height - 0.5) * -22}deg) rotateY(${((e.clientX - r.left) / r.width - 0.5) * 22}deg)`;
    });
    svg.addEventListener("pointerdown", (e) => turn(bearingAt(svg, e)));
    svg.addEventListener("pointerleave", () => (svg.style.transform = ""));
    wrap.addEventListener("keydown", (e) => {
      const d = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key];
      if (!d) return;
      e.preventDefault();
      turn(angle + d);
    });
    turn(45);
  },
};

export default [
  { id: "kims", zone: "yard", icon: "🧺", name: "Kim's game", tagline: "Train your memory", how: "A classic scout game of looking carefully and remembering.", play: kims },
  { id: "signs", zone: "yard", icon: "🪵", name: "Trail signs", tagline: "Read the path", how: "Signs made of sticks tell the people behind you where to go.", play: signs },
  { id: "compass", zone: "yard", icon: "🧭", name: "Compass course", tagline: "Set and reverse bearings", how: "Bearings are measured clockwise from north. A back bearing is 180 degrees different.", play: compass },
  { id: "gridref", zone: "yard", icon: "🗺️", name: "Grid references", tagline: "Find your way on a map", how: "A four figure reference names the line to the left of the square, then the line below it.", play: grid },
  { id: "knots", zone: "yard", icon: "🪢", name: "Knot tutor", tagline: "Five useful knots", how: "Read the steps with a real piece of rope in your hands.", play: knots },
  { id: "order", zone: "yard", icon: "⛺", name: "Camp set up", tagline: "Put the steps in order", how: "Two slips or fewer earns points.", play: order },
  { id: "aid", zone: "yard", icon: "⛑️", name: "First aid choices", tagline: "What would you do?", how: "Six situations. Read the reason after each one.", play: aid },
  { id: "pack", zone: "yard", icon: "🎒", name: "Pack the bag", tagline: "Take what matters", how: "Pack everything important, leave the silly things and stay under the weight limit.", play: pack },
];
