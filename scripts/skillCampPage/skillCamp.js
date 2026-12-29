/* ==========================================================================
   Skill Camp — the hub: zones, game cards, pop-up, points, badges, scroll theme
   Each file in ./games exports a list of games. Progress lasts until the tab
   closes (saving it for good comes with the backend).
   ========================================================================== */
import { renderHeader, setHeaderTint, clearHeaderTint } from "../component/header.js";
import { renderFooter } from "../component/footer.js";
import { $, $$, esc, pick, rand } from "./core.js";
import { SCENES } from "./scenery.js";

renderHeader("#mainHeader", "off");
renderFooter("#footer");

/* a missing or broken game file only closes its own station */
const FILES = ["codes", "board", "brain", "scout", "quiz"];
const loaded = await Promise.allSettled(FILES.map((f) => import(`./games/${f}.js`)));
loaded.forEach((r, i) => r.status === "rejected" && console.warn(`Skill Camp: games/${FILES[i]}.js did not load`, r.reason));
const GAMES = loaded.flatMap((r) => (r.status === "fulfilled" ? r.value.default : []));
const FEATURES = Object.assign({}, ...loaded.map((r) => (r.status === "fulfilled" ? r.value.features ?? {} : {})));

const ZONES = [
  { id: "signal", name: "Signal Station", short: "Codes", icon: "📡", line: "Break codes, send signals and keep secrets.", hue: 205 },
  { id: "tent", name: "Game Tent", short: "Board", icon: "♟️", line: "Chess puzzles and table games for quiet afternoons.", hue: 28 },
  { id: "forest", name: "Puzzle Forest", short: "Puzzles", icon: "🌲", line: "Guess, remember, think fast.", hue: 135 },
  { id: "yard", name: "Scout Yard", short: "Scout", icon: "🧭", line: "Practise the skills a rover uses outdoors.", hue: 190 },
  { id: "fire", name: "Campfire Quiz", short: "Quiz", icon: "🔥", line: "Questions and answers around the fire.", hue: 14 },
].filter((z) => GAMES.some((g) => g.zone === z.id));

const body = document.body;
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches || body.classList.contains("sk-plain");
const smooth = () => (still() ? "auto" : "smooth");

/* ---------- progress ---------- */
let save = { xp: 0, wins: {}, best: {}, badges: [], played: [] };
try {
  save = { ...save, ...JSON.parse(sessionStorage.getItem("dgpirs-skill")) };
} catch {
  /* start fresh */
}
const keep = () => {
  try {
    sessionStorage.setItem("dgpirs-skill", JSON.stringify(save));
  } catch {
    /* storage blocked */
  }
};
const RANKS = [[0, "Tenderfoot"], [60, "Pathfinder"], [150, "Trailblazer"], [300, "Explorer"], [500, "Pioneer"], [800, "Camp Master"]];
const rank = () => {
  const i = RANKS.findLastIndex(([xp]) => save.xp >= xp);
  const [from, name] = RANKS[i];
  const next = RANKS[i + 1]?.[0];
  return { level: i + 1, name, next, pct: next ? ((save.xp - from) / (next - from)) * 100 : 100 };
};
const totalWins = () => Object.values(save.wins).reduce((a, b) => a + b, 0);
const zoneWins = (z) => GAMES.filter((g) => g.zone === z).reduce((a, g) => a + (save.wins[g.id] ?? 0), 0);
const BADGES = [
  { id: "first", icon: "🌱", name: "First win", need: "Win any game", test: () => totalWins() >= 1 },
  { id: "ten", icon: "🔟", name: "On a roll", need: "Win 10 times", test: () => totalWins() >= 10 },
  { id: "codes", icon: "📡", name: "Code breaker", need: "5 wins at Signal Station", test: () => zoneWins("signal") >= 5 },
  { id: "tent", icon: "♞", name: "Tent strategist", need: "3 wins in the Game Tent", test: () => zoneWins("tent") >= 3 },
  { id: "forest", icon: "🦉", name: "Forest thinker", need: "5 wins in Puzzle Forest", test: () => zoneWins("forest") >= 5 },
  { id: "yard", icon: "🧭", name: "Outdoor rover", need: "3 wins in Scout Yard", test: () => zoneWins("yard") >= 3 },
  { id: "fire", icon: "🔥", name: "Campfire sage", need: "3 wins at Campfire Quiz", test: () => zoneWins("fire") >= 3 },
  { id: "all", icon: "🗺️", name: "Camp explorer", need: "Win in all five stations", test: () => ["signal", "tent", "forest", "yard", "fire"].every((z) => zoneWins(z) > 0) },
  { id: "many", icon: "🎒", name: "Curious", need: "Try 15 different games", test: () => save.played.length >= 15 },
  { id: "xp", icon: "🏆", name: "Camp legend", need: "Earn 500 points", test: () => save.xp >= 500 },
];

/* today's challenge: the same game all day, worth double */
const today = new Date().toLocaleDateString("en-CA");
const seed = [...today].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 100003, 7);
const daily = GAMES.filter((g) => !["maker"].includes(g.id))[seed % Math.max(1, GAMES.length - 1)];

/* ---------- build the camp ---------- */
const bestText = (id) => {
  const b = Object.entries(save.best).find(([k]) => k === id || k.startsWith(`${id}:`));
  return b ? `Best ${b[1].value}${b[1].suffix}` : save.wins[id] ? `Won ${save.wins[id]}×` : "Play";
};
const card = (g, i) => `<button type="button" class="skCard skReveal ${g.id === daily?.id ? "daily" : ""}" data-game="${g.id}" style="--i:${i % 6}">
  ${g.id === daily?.id ? '<span class="skFlag">Today ×2</span>' : ""}
  <span class="skToken" aria-hidden="true">${g.icon}</span><b>${esc(g.name)}</b><small>${esc(g.tagline)}</small><em data-best="${g.id}">${bestText(g.id)}</em></button>`;

$("#skZones").innerHTML =
  ZONES.map((z, n) => {
    const games = GAMES.filter((g) => g.zone === z.id);
    return `<section class="skZone" id="z-${z.id}" data-zone="${z.id}" style="--h:${z.hue}">
      <header class="skZoneHead skReveal"><span class="skToken big" aria-hidden="true">${z.icon}</span><p>Station ${n + 1} · ${games.length} activities</p><h2>${z.name}</h2><p class="skZoneLine">${z.line}</p></header>
      <div class="skFeature" data-feature="${z.id}"></div>
      <div class="skGrid">${games.map(card).join("")}</div>
      <p class="skNone" hidden>No game here matches your search.</p>
    </section>`;
  }).join("") +
  `<section class="skZone" id="z-trophy" data-zone="trophy" style="--h:45">
    <header class="skZoneHead skReveal"><span class="skToken big" aria-hidden="true">🏆</span><p>Your progress</p><h2>Trophy Hut</h2><p class="skZoneLine">Points and badges stay until you close this tab.</p></header>
    <div class="skRankCard skReveal" id="skRank"></div>
    <ul class="skBadges" id="skBadges"></ul>
  </section>`;

$("#skNav").innerHTML = [...ZONES.map((z) => [z.id, z.short, z.icon]), ["trophy", "Trophies", "🏆"]]
  .map(([id, label, icon]) => `<a href="#z-${id}" data-nav="${id}"><span aria-hidden="true">${icon}</span> ${label}</a>`)
  .join("");

function progress() {
  const r = rank();
  $("#skXp").innerHTML = `<b>Lv ${r.level}</b> ${save.xp} XP`;
  $("#skXp").style.setProperty("--p", `${r.pct}%`);
  $("#skStats").innerHTML = [[GAMES.length, "activities"], [save.xp, "points"], [totalWins(), "wins"], [`${save.badges.length}/${BADGES.length}`, "badges"]]
    .map(([n, label]) => `<li><b>${n}</b><span>${label}</span></li>`)
    .join("");
  $("#skRank").innerHTML = `<p>Level ${r.level}</p><h3>${r.name}</h3><div class="skMeter" style="--p:${r.pct}%"><i></i></div><p>${r.next ? `${r.next - save.xp} points to the next rank` : "Highest rank reached"}</p>`;
  $("#skBadges").innerHTML = BADGES.map((b) => {
    const got = save.badges.includes(b.id);
    return `<li><button type="button" class="skBadge ${got ? "got" : ""}" data-badge="${b.id}"><span aria-hidden="true">${got ? b.icon : "🔒"}</span><b>${b.name}</b><small>${b.need}</small></button></li>`;
  }).join("");
  $$("[data-best]").forEach((el) => (el.textContent = bestText(el.dataset.best)));
}

/* ---------- messages and confetti (inside the pop-up when it is open) ---------- */
const pop = $("#skPop");
let toastTimer;
function say(html) {
  const box = $("#skToast");
  (pop.open ? pop : $("#skillPage")).append(box);
  box.innerHTML = html;
  box.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.remove("show"), 3200);
}
function confetti() {
  if (still()) return;
  const host = document.createElement("div");
  host.className = "skConfetti";
  host.setAttribute("aria-hidden", "true");
  host.innerHTML = Array.from({ length: 36 }, (_, i) => `<i style="--x:${rand(100)}%;--r:${rand(720) - 360}deg;--d:${(rand(40) / 100).toFixed(2)}s;--c:hsl(${(i * 47) % 360} 85% 58%);--m:${rand(160) - 80}px"></i>`).join("");
  (pop.open ? pop : body).append(host);
  setTimeout(() => host.remove(), 2300);
}

/* ---------- the pop-up ---------- */
let cleanups = [];
let current = null;
function tidy() {
  cleanups.forEach((fn) => fn());
  cleanups = [];
}
const api = (game) => ({
  every(ms, fn) {
    const t = setInterval(fn, ms);
    cleanups.push(() => clearInterval(t));
    return t;
  },
  after(ms, fn) {
    const t = setTimeout(fn, ms);
    cleanups.push(() => clearTimeout(t));
    return t;
  },
  on(target, type, fn, options) {
    target.addEventListener(type, fn, options);
    cleanups.push(() => target.removeEventListener(type, fn, options));
  },
  cleanup: (fn) => cleanups.push(fn),
  still,
  say,
  win(xp = 10) {
    const gain = game.id === daily?.id ? xp * 2 : xp;
    const before = rank().level;
    save.xp += gain;
    save.wins[game.id] = (save.wins[game.id] ?? 0) + 1;
    const fresh = BADGES.filter((b) => !save.badges.includes(b.id) && b.test());
    save.badges.push(...fresh.map((b) => b.id));
    keep();
    progress();
    confetti();
    const r = rank();
    say([`<b>+${gain} XP</b>`, r.level > before ? `⬆️ You are now a <b>${r.name}</b>` : "", ...fresh.map((b) => `${b.icon} Badge: <b>${b.name}</b>`)].filter(Boolean).join("<br>"));
  },
  /* keep the best score; low = smaller is better */
  best(value, { low = false, suffix = "", key } = {}) {
    const id = key ? `${game.id}:${key}` : game.id;
    const old = save.best[id]?.value;
    if (old !== undefined && (low ? value >= old : value <= old)) return false;
    save.best[id] = { value, suffix };
    keep();
    progress();
    return true;
  },
});

function show(title, icon, how) {
  $("#skPopTitle").textContent = title;
  $("#skPopIcon").textContent = icon;
  const help = $("#skHow");
  help.textContent = how ?? "";
  help.hidden = true;
  $("#skHowBtn").hidden = !how;
  $("#skHowBtn").setAttribute("aria-expanded", "false");
  tidy();
  const box = document.createElement("div");
  box.className = "skBox";
  $(".skBox", pop).replaceWith(box);
  if (!pop.open) pop.showModal();
  pop.focus({ preventScroll: true }); // a game can still move focus to its own field
  body.classList.add("sk-locked");
  pop.scrollTop = 0;
  return box;
}
function openGame(id) {
  const game = GAMES.find((g) => g.id === id);
  if (!game) return;
  current = game;
  if (!save.played.includes(id)) {
    save.played.push(id);
    keep();
  }
  const box = show(game.name, game.icon, game.how);
  pop.dataset.zone = game.zone;
  pop.style.setProperty("--h", ZONES.find((z) => z.id === game.zone)?.hue ?? 45);
  box.dataset.kind = game.id;
  game.play(box, api(game));
}
pop.addEventListener("close", () => {
  if (pop.open) return; // a new game opened before this late "close" arrived
  tidy();
  body.classList.remove("sk-locked");
  $(".skBox", pop).innerHTML = "";
  $("#skillPage").append($("#skToast"));
});
$("#skClose").addEventListener("click", () => pop.close());
pop.addEventListener("pointerdown", (e) => {
  if (e.target !== pop) return;
  const r = pop.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) pop.close();
});
$("#skHowBtn").addEventListener("click", (e) => {
  const help = $("#skHow");
  help.hidden = !help.hidden;
  e.currentTarget.setAttribute("aria-expanded", String(!help.hidden));
});

/* ---------- clicks on the page ---------- */
$("#skillPage").addEventListener("click", (e) => {
  const game = e.target.closest("[data-game]");
  if (game) return openGame(game.dataset.game);
  const badge = e.target.closest("[data-badge]");
  if (badge) {
    const b = BADGES.find((x) => x.id === badge.dataset.badge);
    const got = save.badges.includes(b.id);
    const box = show(b.name, got ? b.icon : "🔒");
    box.innerHTML = `<div class="skBigBadge ${got ? "got" : ""}">${got ? b.icon : "🔒"}</div><p class="skAsk">${got ? "You earned this badge." : `To earn it: ${b.need.toLowerCase()}.`}</p>`;
  }
});
$("#skSurprise").addEventListener("click", () => openGame(pick(GAMES.filter((g) => g.id !== current?.id)).id));
$("#skDaily").addEventListener("click", () => daily && openGame(daily.id));
$("#skDaily").textContent = daily ? `⭐ Today: ${daily.name} (×2)` : "⭐ Today's challenge";

$("#skFind").addEventListener("input", (e) => {
  const q = e.target.value.trim().toLowerCase();
  $$(".skZone").forEach((z) => {
    let n = 0;
    $$(".skCard", z).forEach((c) => {
      c.hidden = q !== "" && !c.textContent.toLowerCase().includes(q);
      if (!c.hidden) n += 1;
      if (q) c.classList.add("in");
    });
    const none = $(".skNone", z);
    if (none) none.hidden = n > 0;
  });
});
$("#skFind").addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  e.preventDefault();
  const first = $$(".skCard").find((c) => !c.hidden);
  first?.scrollIntoView({ block: "center", behavior: smooth() });
});

ZONES.forEach((z) => FEATURES[z.id]?.($(`[data-feature="${z.id}"]`), { openGame, still }));
progress();

/* ---------- the painted world follows the scroll ---------- */
const world = document.createElement("div");
world.className = "skWorld";
world.setAttribute("aria-hidden", "true");
world.innerHTML = Object.entries(SCENES).map(([id, art]) => `<div class="scene ${id}" data-scene="${id}">${art}</div>`).join("");
body.prepend(world);

const HUES = { hero: 200, trophy: 250, ...Object.fromEntries(ZONES.map((z) => [z.id, z.hue])) };
let zone = "";
let navDone = "";
function tint() {
  if (body.classList.contains("sk-plain")) return clearHeaderTint();
  const h = HUES[zone] ?? 200;
  setHeaderTint({ h, s: 52, h2: (h + 45) % 360, hiL: `hsl(${h} 70% 30%)`, hiD: `hsl(${h} 82% 72%)` });
}
let queued = false;
function onScroll() {
  queued = false;
  const mid = innerHeight * 0.45;
  const now = $$(".skZone").filter((z) => z.getBoundingClientRect().top < mid).at(-1)?.dataset.zone ?? "hero";
  const room = document.documentElement.scrollHeight - innerHeight;
  world.style.setProperty("--s", still() || room <= 0 ? 0 : (scrollY / room).toFixed(4));
  world.style.setProperty("--y", still() ? "0px" : `${-(scrollY % 4000) * 0.02}px`);
  if (now !== zone) {
    zone = now;
    body.dataset.zone = now;
    $$(".scene", world).forEach((s) => s.classList.toggle("on", s.dataset.scene === now));
    tint();
  }
  if (now !== navDone) {
    navDone = now;
    const nav = $("#skNav");
    $$("a", nav).forEach((a) => a.classList.toggle("on", a.dataset.nav === now));
    const on = $("a.on", nav);
    if (on) nav.scrollTo({ left: on.offsetLeft - 40, behavior: smooth() });
  }
}
addEventListener("scroll", () => {
  if (!queued) requestAnimationFrame(onScroll);
  queued = true;
}, { passive: true });
onScroll();

/* ---------- theme on / off ---------- */
document.documentElement.style.overflowAnchor = "none";
$("#skSwitch").addEventListener("click", (e) => {
  const anchor = $$(".skHero, .skZone").filter((el) => el.getBoundingClientRect().top < innerHeight * 0.45).at(-1);
  const before = anchor?.getBoundingClientRect().top;
  const plain = body.classList.toggle("sk-plain");
  e.currentTarget.setAttribute("aria-checked", String(!plain));
  if (anchor) scrollBy({ top: anchor.getBoundingClientRect().top - before, behavior: "instant" });
  tint();
});

/* ---------- entrance and tilt ---------- */
const seen = new IntersectionObserver(
  (list) => list.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add("in");
    seen.unobserve(en.target);
  }),
  { rootMargin: "0px 0px -4% 0px" },
);
$$(".skReveal").forEach((el) => seen.observe(el));

if (matchMedia("(pointer: fine)").matches) {
  let held;
  const level = () => {
    held?.style.removeProperty("--rx");
    held?.style.removeProperty("--ry");
  };
  $("#skillPage").addEventListener("pointermove", (e) => {
    const el = still() ? null : e.target.closest(".skCard, .skRankCard, .skTilt");
    if (el !== held) level();
    held = el;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--ry", `${((x - 0.5) * 14).toFixed(2)}deg`);
    el.style.setProperty("--rx", `${((0.5 - y) * 12).toFixed(2)}deg`);
    el.style.setProperty("--gx", `${(x * 100).toFixed(0)}%`);
    el.style.setProperty("--gy", `${(y * 100).toFixed(0)}%`);
  });
  $("#skillPage").addEventListener("pointerleave", level);
}
body.classList.add("sk-ready");
