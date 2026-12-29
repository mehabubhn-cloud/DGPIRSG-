/* ==========================================================================
   Contact page: the Dhaka clock, contact cards, the postcard, the compass
   map and the scout family. Nothing is sent by this website.
   ========================================================================== */
import {
  renderHeader,
  setHeaderTint,
  clearHeaderTint,
} from "../component/header.js";
import { renderFooter } from "../component/footer.js";
import { buildScenery } from "./contactScenery.js";
import {
  CHECKED,
  GROUP,
  PLACE,
  INSTITUTE,
  HOURS,
  NEARBY,
  FAMILY,
  RECORD,
  TOPICS,
  QUESTIONS,
  SOURCES,
} from "../../data/contactData.js";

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

const body = document.body;
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const still = () => reduce.matches || body.classList.contains("ct-plain");
const smooth = () => (still() ? "auto" : "smooth");
const outside = 'target="_blank" rel="noopener"';

/* ---------- small helpers ---------- */
let toastTimer;
function say(text) {
  const t = $("#ctToast");
  ($("#ctPop").open ? $("#ctPop") : $("#contactPage")).append(t);
  t.textContent = text;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
}
async function copy(text, done) {
  try {
    await navigator.clipboard.writeText(text);
    say(done);
    return true;
  } catch {
    say("Could not copy. Press and hold the text to copy it.");
    return false;
  }
}
const address = () => `${PLACE.name}\n${PLACE.lines.join("\n")}`;

/* ---------- the clock in Dhaka ---------- */
const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
function dhakaNow() {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Dhaka",
      weekday: "long",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      day: "numeric",
      month: "short",
      year: "numeric",
    })
      .formatToParts(new Date())
      .map((p) => [p.type, p.value]),
  );
  return {
    day: DAYS.indexOf(parts.weekday),
    h: Number(parts.hour),
    m: Number(parts.minute),
    date: `${parts.day} ${parts.month.slice(0, 3)} ${parts.year}`,
  };
}
function tick() {
  const { day, h, m, date } = dhakaNow();
  const hello =
    h < 5
      ? "Good night"
      : h < 12
        ? "Good morning"
        : h < 17
          ? "Good afternoon"
          : h < 20
            ? "Good evening"
            : "Good night";
  $("#ctTime").textContent =
    `${hello}. It is ${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}, ${DAYS[day]} in Dhaka.`;
  const open = HOURS.days.includes(day) && h >= HOURS.open && h < HOURS.close;
  let next = "today";
  if (!(HOURS.days.includes(day) && h < HOURS.open)) {
    let d = (day + 1) % 7;
    while (!HOURS.days.includes(d)) d = (d + 1) % 7;
    next = d === (day + 1) % 7 ? "tomorrow" : `on ${DAYS[d]}`;
  }
  $("#ctOpen").className = `ctOpen ${open ? "yes" : "no"}`;
  $("#ctOpen").textContent = open
    ? "Government offices are usually open now"
    : `Offices are usually closed now. They open ${next} at 9 am`;
  $("#ctHandH").style.rotate = `${(h % 12) * 30 + m / 2}deg`;
  $("#ctHandM").style.rotate = `${m * 6}deg`;
  $("#ctMark").innerHTML = `TEJGAON<br />${date}`;
}
tick();
setInterval(tick, 20000);

/* ---------- pop-up ---------- */
const pop = $("#ctPop");
function popup(icon, title, html) {
  $("#ctPopIcon").textContent = icon;
  $("#ctPopTitle").textContent = title;
  $("#ctPopBody").innerHTML = html;
  if (!pop.open) pop.showModal();
  body.classList.add("ct-locked");
  pop.focus({ preventScroll: true });
  pop.scrollTop = 0;
}
pop.addEventListener("close", () => {
  if (pop.open) return;
  body.classList.remove("ct-locked");
  $("#contactPage").append($("#ctToast"));
});
$("#ctClose").addEventListener("click", () => pop.close());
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

/* ---------- ways to reach ---------- */
const METHODS = [
  {
    id: "facebook",
    icon: "👍",
    title: "Facebook page",
    value: "facebook.com/dpirover",
    badge: "The group's page",
    best: true,
    note: "The best way we found to reach the group itself.",
    sources: ["fb"],
    text: GROUP.facebook,
    actions: `<a class="ctBtn small" href="${GROUP.facebook}" ${outside}>Open page</a>`,
  },
  GROUP.email && {
    id: "gmail",
    icon: "💌",
    title: "Group email",
    value: GROUP.email,
    badge: "The group",
    note: "Goes to the Rover Scout Group.",
    sources: [],
    text: GROUP.email,
    actions: `<a class="ctBtn small" href="mailto:${esc(GROUP.email)}">Email</a>`,
  },
  GROUP.phone && {
    id: "gphone",
    icon: "📱",
    title: "Group phone",
    value: GROUP.phone,
    badge: "The group",
    note: "Please call at a sensible hour.",
    sources: [],
    text: GROUP.phone,
    actions: `<a class="ctBtn small" href="tel:${esc(GROUP.phone.replace(/[^\d+]/g, ""))}">Call</a>`,
  },
  GROUP.whatsapp && {
    id: "wa",
    icon: "💬",
    title: "WhatsApp",
    value: `+${GROUP.whatsapp}`,
    badge: "The group",
    note: "Message the group on WhatsApp.",
    sources: [],
    text: `+${GROUP.whatsapp}`,
    actions: `<a class="ctBtn small" href="https://wa.me/${esc(GROUP.whatsapp)}" ${outside}>Open WhatsApp</a>`,
  },
  {
    id: "phone",
    icon: "📞",
    title: "Institute phone",
    value: INSTITUTE.phone,
    badge: "Public directory",
    note: "This is the institute's number, not the group's. Ask for the Rover Scout Group.",
    sources: ["dir"],
    text: INSTITUTE.phone,
    actions: `<a class="ctBtn small" href="tel:${INSTITUTE.dial}">Call</a>`,
  },
  {
    id: "email",
    icon: "✉️",
    title: "Institute email",
    value: INSTITUTE.email,
    badge: "Education board record",
    note: "“Politechnic” is how the board's record spells it. Put “Rover Scout Group” in the subject.",
    sources: ["bteb"],
    text: INSTITUTE.email,
    actions: `<a class="ctBtn small" href="mailto:${INSTITUTE.email}?subject=${encodeURIComponent("For the Rover Scout Group")}">Email</a>`,
  },
  {
    id: "web",
    icon: "🌐",
    title: "Institute website",
    value: "dhaka.polytech.gov.bd",
    badge: "Government website",
    note: "For admission, results and institute notices.",
    sources: ["wiki"],
    text: INSTITUTE.web,
    actions: `<a class="ctBtn small" href="${INSTITUTE.web}" ${outside}>Visit</a>`,
  },
  {
    id: "post",
    icon: "📮",
    title: "Visit or post",
    value: PLACE.lines.join(", "),
    badge: "Campus address",
    note: "Write “Rover Scout Group” on the envelope.",
    sources: ["wiki", "dir"],
    text: address(),
    actions: `<button type="button" class="ctBtn small" data-driver>Show to a driver</button>`,
  },
].filter(Boolean);

$("#ctCards").innerHTML = METHODS.map(
  (
    m,
    i,
  ) => `<article class="ctContact ctTilt ctReveal${m.best ? " best" : ""}" style="--i:${i % 3}">
  <span class="ctIcon" aria-hidden="true">${m.icon}</span>
  <h3>${m.title}</h3>
  <p class="ctValue">${esc(m.value)}</p>
  <button type="button" class="ctBadge" data-about="${m.id}">${m.badge} <span aria-hidden="true">ⓘ</span></button>
  <div class="ctRow ctCentre">${m.actions}<button type="button" class="ctBtn small ghost" data-copy="${m.id}">Copy</button></div>
</article>`,
).join("");

const sourceList = (ids) =>
  ids
    .map(
      (id) =>
        `<li><a href="${SOURCES[id][1]}" ${outside}>${esc(SOURCES[id][0])}</a></li>`,
    )
    .join("");

/* a contact file the phone can add to its address book */
function vcard() {
  const rows = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    "FN:DPI Rover Scout Group",
    "N:;DPI Rover Scout Group;;;",
    `ORG:${PLACE.name}`,
    GROUP.phone ? `TEL;TYPE=CELL:${GROUP.phone}` : "",
    `TEL;TYPE=WORK:${INSTITUTE.dial}`,
    GROUP.email ? `EMAIL:${GROUP.email}` : "",
    `EMAIL;TYPE=WORK:${INSTITUTE.email}`,
    `ADR;TYPE=WORK:;;${PLACE.lines[0]}, ${PLACE.lines[1]};Dhaka;;1208;Bangladesh`,
    `URL:${GROUP.facebook}`,
    "NOTE:The work phone and email belong to the institute. Ask for the Rover Scout Group.",
    "END:VCARD",
  ];
  return rows.filter(Boolean).join("\r\n");
}
$("#ctCard").addEventListener("click", () => {
  const url = URL.createObjectURL(new Blob([vcard()], { type: "text/vcard" }));
  const a = Object.assign(document.createElement("a"), {
    href: url,
    download: "DPI Rover Scout Group.vcf",
  });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  say("Contact file saved. Open it to add it.");
});

function driverCard() {
  popup(
    "🛺",
    "Show this to your driver",
    `<p class="ctDriver" lang="bn">${PLACE.bangla.map(esc).join("<br />")}</p><p class="ctDriverEn">${[PLACE.name, ...PLACE.lines].map(esc).join("<br />")}</p>
    <div class="ctRow ctCentre"><button type="button" class="ctBtn" data-copybn>Copy in Bangla</button><button type="button" class="ctBtn ghost" data-copyaddr>Copy in English</button></div>`,
  );
}

/* one listener for the buttons drawn into the page and the pop-up */
$("#contactPage").addEventListener("click", (e) => {
  const t = e.target.closest("button, [data-go]");
  if (!t) return;
  const d = t.dataset;
  const method = METHODS.find((m) => m.id === (d.copy ?? d.about));
  if (d.copy) copy(method.text, "Copied.");
  else if (d.about)
    popup(
      method.icon,
      method.title,
      `<p class="ctBig">${esc(method.value)}</p><p>${esc(method.note)}</p>${method.sources.length ? `<p class="ctSmall">Found here, checked on ${CHECKED}:</p><ul class="ctLinks">${sourceList(method.sources)}</ul>` : '<p class="ctSmall">Added by the group.</p>'}`,
    );
  else if ("driver" in d) driverCard();
  else if ("copybn" in d)
    copy(PLACE.bangla.join("\n"), "Bangla address copied.");
  else if ("copyaddr" in d) copy(address(), "Address copied.");
  else if (d.go) {
    e.preventDefault();
    $(`#s-${d.go}`).scrollIntoView({ behavior: smooth() });
  }
});

/* ---------- the postcard ---------- */
const form = $("#ctForm");
let draft;
try {
  draft = JSON.parse(sessionStorage.getItem("dgpirs-contact-draft")) || {};
} catch {
  draft = {};
}
let topic = TOPICS.find((t) => t.id === draft.topic) ?? TOPICS[0];
["name", "reply", "message"].forEach(
  (k) => (form.elements[k].value = draft[k] ?? ""),
);

$("#ctTopics").innerHTML = TOPICS.map(
  (t) =>
    `<button type="button" data-topic="${t.id}"><span aria-hidden="true">${t.icon}</span> ${t.label}</button>`,
).join("");
const values = () => ({
  name: form.elements.name.value.trim(),
  reply: form.elements.reply.value.trim(),
  message: form.elements.message.value.trim(),
});
const letter = () => {
  const v = values();
  return [
    `Subject: ${topic.label}`,
    "",
    v.message || "…",
    "",
    `From: ${v.name || "…"}`,
    v.reply ? `Reply to: ${v.reply}` : "",
  ]
    .filter((line, i) => line || i === 1 || i === 3)
    .join("\n");
};
const problem = () => {
  const v = values();
  return v.name.length < 2
    ? "Write your name first."
    : v.message.length < 10
      ? "Write a message of at least 10 letters."
      : "";
};
function drawPostcard() {
  $$("[data-topic]").forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.topic === topic.id)),
  );
  $("#ctHint").innerHTML =
    `${esc(topic.hint)}${topic.id === "blood" ? ' <a href="../../HTML/bloodPage/blood.html">Open Blood Donors</a>' : ""}${topic.id === "join" ? ' <a href="../../HTML/authPage/auth.html#register">Register here</a>' : ""}`;
  form.elements.message.placeholder = topic.ph;
  $("#ctPreview").textContent = letter();
  $("#ctLeft").textContent =
    `${400 - form.elements.message.value.length} letters left`;
  try {
    sessionStorage.setItem(
      "dgpirs-contact-draft",
      JSON.stringify({ topic: topic.id, ...values() }),
    );
  } catch {
    /* storage blocked */
  }
}
$("#ctSend").innerHTML = [
  `<button type="button" class="ctBtn" data-send="fb">Copy and open Facebook</button>`,
  GROUP.whatsapp
    ? `<button type="button" class="ctBtn wa" data-send="wa">WhatsApp</button>`
    : "",
  GROUP.email
    ? `<button type="button" class="ctBtn ghost" data-send="mail">Email</button>`
    : "",
  navigator.share
    ? `<button type="button" class="ctBtn ghost" data-send="share">Share…</button>`
    : "",
  `<button type="button" class="ctBtn ghost" data-send="copy">Copy</button>`,
].join("");
$("#ctSendNote").textContent =
  "“Copy and open Facebook” copies your postcard. On the page, tap Message and paste it.";

function fly() {
  const plane = $("#ctPlane");
  plane.classList.remove("go");
  if (still()) return;
  void plane.offsetWidth;
  plane.classList.add("go");
}
$("#ctSend").addEventListener("click", async (e) => {
  const way = e.target.closest("[data-send]")?.dataset.send;
  if (!way) return;
  const wrong = problem();
  $("#ctErr").textContent = wrong;
  if (wrong) {
    form.elements[values().name.length < 2 ? "name" : "message"].focus();
    return;
  }
  const text = letter();
  if (way === "fb") {
    /* start copying first, while this tab still has the focus */
    const copied = copy(text, "Copied. Now tap Message on our page and paste.");
    window.open(GROUP.facebook, "_blank", "noopener");
    if (await copied) fly();
  } else if (way === "copy") {
    if (await copy(text, "Postcard copied.")) fly();
  } else if (way === "wa") {
    window.open(
      `https://wa.me/${GROUP.whatsapp}?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener",
    );
    fly();
  } else if (way === "mail") {
    location.href = `mailto:${GROUP.email}?subject=${encodeURIComponent(topic.label)}&body=${encodeURIComponent(text)}`;
    fly();
  } else {
    try {
      await navigator.share({ text });
      fly();
    } catch {
      /* sharing was cancelled */
    }
  }
});
$("#ctTopics").addEventListener("click", (e) => {
  const b = e.target.closest("[data-topic]");
  if (!b) return;
  topic = TOPICS.find((t) => t.id === b.dataset.topic);
  drawPostcard();
});
function turn(front) {
  $("#ctWrap").classList.toggle("turned", front);
  $("#ctTurn").setAttribute("aria-pressed", String(front));
}
$("#ctTurn").addEventListener("click", () =>
  turn(!$("#ctWrap").classList.contains("turned")),
);
form.addEventListener("input", () => {
  $("#ctErr").textContent = "";
  turn(false);
  drawPostcard();
});
form.addEventListener("submit", (e) => e.preventDefault());
drawPostcard();

/* ---------- the compass map ---------- */
const C = 180; // centre of the drawing
const reach = (m) => Math.sqrt(m / 1500) * 140; // square root keeps near places apart
const spot = (p) => {
  const a = (p.deg * Math.PI) / 180;
  return [C + Math.sin(a) * reach(p.m), C - Math.cos(a) * reach(p.m)];
};
const far = (m) => (m < 1000 ? `${m} m` : `${m / 1000} km`);
$("#ctRadar").innerHTML =
  `<svg viewBox="0 0 360 360" role="img" aria-label="Places around the campus, north at the top">
  ${[250, 750, 1500].map((m) => `<circle class="ring" cx="${C}" cy="${C}" r="${reach(m)}"/><text class="scale" x="${C + 4}" y="${C + reach(m) - 4}">${far(m)}</text>`).join("")}
  <path class="cross" d="M${C} 26V334M26 ${C}H334"/>
  <text class="card" x="${C}" y="18">N</text><text class="card" x="${C}" y="354">S</text><text class="card" x="12" y="${C + 5}">W</text><text class="card" x="348" y="${C + 5}">E</text>
  <g class="sweep"><path d="M${C} ${C}V${C - 140}A140 140 0 0 1 ${C + 99} ${C - 99}Z"/></g>
  <g class="needle" id="ctNeedle"><path d="M${C} ${C - 62}l9 62h-18Z" class="n"/><path d="M${C} ${C + 62}l9-62h-18Z" class="s"/></g>
  <g class="home"><circle cx="${C}" cy="${C}" r="17"/><text x="${C}" y="${C + 6}">⛺</text></g>
  ${NEARBY.map((p, i) => {
    const [x, y] = spot(p);
    return `<g class="place" data-place="${i}"><circle cx="${x}" cy="${y}" r="16"/><text x="${x}" y="${y + 5}">${p.icon}</text></g>`;
  }).join("")}
</svg><p class="ctSmall">The tent in the middle is our campus.</p>`;
$("#ctNear").innerHTML = NEARBY.map(
  (p, i) =>
    `<li><button type="button" data-place="${i}" aria-pressed="false"><span aria-hidden="true">${p.icon}</span><b>${esc(p.name)}</b><small>${far(p.m)} ${p.dir}</small></button></li>`,
).join("");
let needle = 0;
function point(i) {
  const p = NEARBY[i];
  /* turn the short way round */
  needle += ((((p.deg - needle) % 360) + 540) % 360) - 180;
  $("#ctNeedle").style.rotate = `${needle}deg`;
  $$("#ctRadar .place").forEach((g) =>
    g.classList.toggle("on", Number(g.dataset.place) === i),
  );
  $$("#ctNear button").forEach((b) =>
    b.setAttribute("aria-pressed", String(Number(b.dataset.place) === i)),
  );
  $("#ctSay").textContent =
    `${p.name} is about ${far(p.m)} ${p.dir} of the campus.`;
}
["#ctRadar", "#ctNear"].forEach((sel) =>
  $(sel).addEventListener("click", (e) => {
    const t = e.target.closest("[data-place]");
    if (t) point(Number(t.dataset.place));
  }),
);

$("#ctAddress").innerHTML =
  `<b>${esc(PLACE.name)}</b><br />${PLACE.lines.map(esc).join("<br />")}`;
const mapsName = encodeURIComponent(`${PLACE.name}, Tejgaon, Dhaka`);
$("#ctMapBtns").innerHTML =
  `<a class="ctBtn" href="https://www.google.com/maps/dir/?api=1&destination=${mapsName}" ${outside}>🧭 Directions</a>
  <a class="ctBtn ghost" href="https://www.google.com/maps/search/?api=1&query=${mapsName}" ${outside}>Google Maps</a>
  <button type="button" class="ctBtn ghost" data-copyaddr>Copy address</button>
  <button type="button" class="ctBtn ghost" data-driver>Show to a driver</button>`;

/* the real map is loaded only when asked for */
function drawLive() {
  const { lat, lon } = PLACE;
  const box = [lon - 0.006, lat - 0.004, lon + 0.006, lat + 0.004]
    .map((x) => x.toFixed(5))
    .join(",");
  $("#ctLive").innerHTML =
    `<button type="button" class="ctBtn ghost" id="ctLoadMap">🗺️ Show the live map</button><p class="ctSmall">Loads a map from OpenStreetMap. Needs internet.</p>`;
  $("#ctLoadMap").addEventListener("click", () => {
    $("#ctLive").innerHTML =
      `<iframe title="Map showing ${PLACE.name}" src="https://www.openstreetmap.org/export/embed.html?bbox=${box}&layer=mapnik&marker=${lat},${lon}" referrerpolicy="strict-origin-when-cross-origin"></iframe>
      <p class="ctSmall">Map © OpenStreetMap contributors. <a href="https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=17/${lat}/${lon}" ${outside}>Open bigger map</a></p>`;
  });
}
drawLive();

/* ---------- scout family ---------- */
$("#ctRope").innerHTML = FAMILY.map(
  (
    f,
    i,
  ) => `<details class="ctKnot ctReveal" ${i === 0 ? "open" : ""} name="knot">
  <summary><span class="ctKnotIcon" aria-hidden="true">${f.icon}</span><span><b>${esc(f.title)}</b><small>${esc(f.place)}</small></span></summary>
  <div class="ctKnotBody"><p>${esc(f.about)}</p>
    <div class="ctRow">${f.links.map(([label, href]) => `<a class="ctBtn small ghost" href="${href}" ${href.startsWith("http") ? outside : ""}>${esc(label)}</a>`).join("")}</div>
    ${f.note ? `<p class="ctSmall">${esc(f.note)}</p>` : ""}
    ${i === 0 && GROUP.room ? `<p class="ctSmall">Find us at: ${esc(GROUP.room)}</p>` : ""}
    ${f.source ? `<p class="ctSmall">Source: <a href="${SOURCES[f.source][1]}" ${outside}>${esc(SOURCES[f.source][0])}</a></p>` : ""}
  </div>
</details>`,
).join("");

/* ---------- who you are writing to ---------- */
const STATS = [
  [1955, "Our institute opened", false],
  [23, "Acres of campus", true],
  [111, "At the 2019 Rover orientation", true],
  [333, "Service hours recorded that day", true],
];
$("#ctStats").innerHTML = STATS.map(
  ([value, label, count], i) =>
    `<div class="ctStat ctTilt ctReveal" style="--i:${i}"><b ${count ? `data-count="${value}"` : ""}>${value}</b><span>${label}</span></div>`,
).join("");
$("#ctTrail").innerHTML = RECORD.map(
  (
    r,
  ) => `<li class="ctReveal"><p class="ctDate">${r.date}</p><h3>${esc(r.title)}</h3><p>${esc(r.text)}</p>
  <p class="ctChips"><span>👥 ${r.people} took part</span><span>⏱ ${r.hours} service hours</span></p>
  <a href="${SOURCES[r.source][1]}" ${outside}>Read the report ↗</a></li>`,
).join("");
$("#ctAsk").innerHTML =
  QUESTIONS.map(
    ([q, a]) =>
      `<details class="ctQ ctReveal" name="ask"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`,
  ).join("") +
  '<p class="ctMore"><a href="../../HTML/faqPage/faq.html">More questions and answers →</a></p>';
$("#ctSources").innerHTML = sourceList(Object.keys(SOURCES));
$("#ctChecked").textContent =
  `Checked on ${CHECKED}. Numbers and hours can change.`;

function countUp(el) {
  const end = Number(el.dataset.count);
  if (still()) return;
  const start = performance.now();
  const step = (now) => {
    const k = Math.min(1, (now - start) / 1100);
    el.textContent = Math.round(end * (1 - (1 - k) ** 3));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ---------- section buttons, scenery, movement ---------- */
const SECTIONS = [
  ["reach", "📞", "Reach", 190],
  ["write", "✉️", "Write", 24],
  ["find", "🗺️", "Find", 150],
  ["family", "⚜️", "Family", 252],
  ["about", "⛺", "About us", 36],
];
$("#ctNav").innerHTML = SECTIONS.map(
  ([id, icon, label]) =>
    `<a href="#s-${id}" data-nav="${id}"><span aria-hidden="true">${icon}</span> ${label}</a>`,
).join("");

const world = buildScenery();
let scene = "";
function tint() {
  if (body.classList.contains("ct-plain")) return clearHeaderTint();
  const h = SECTIONS.find((s) => s[0] === scene)?.[3] ?? 172;
  setHeaderTint({
    h,
    s: 50,
    h2: (h + 35) % 360,
    hiL: `hsl(${h} 70% 28%)`,
    hiD: `hsl(${h} 80% 74%)`,
  });
}
function setScene(id) {
  if (id === scene) return;
  scene = id;
  $$(".ctScene", world).forEach((s) =>
    s.classList.toggle("on", s.dataset.id === id),
  );
  $$("#ctNav a").forEach((a) => {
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
let waiting = false;
function onScroll() {
  if (waiting) return;
  waiting = true;
  requestAnimationFrame(() => {
    waiting = false;
    const atEnd =
      innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    const current = $$("#contactPage [data-scene]").findLast(
      (s) => s.getBoundingClientRect().top <= innerHeight * 0.45,
    );
    setScene(atEnd ? "about" : (current?.dataset.scene ?? "hero"));
  });
}
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", onScroll);

body.classList.add("ct-ready");
const seen = new IntersectionObserver(
  (entries) =>
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("seen");
      $$("[data-count]", en.target).forEach(countUp);
      seen.unobserve(en.target);
    }),
  { rootMargin: "0px 0px -6% 0px" },
);
$$(".ctReveal").forEach((el) => seen.observe(el));

if (matchMedia("(pointer: fine)").matches) {
  let tilted = null;
  const level = () => {
    tilted?.style.removeProperty("--rx");
    tilted?.style.removeProperty("--ry");
    tilted = null;
  };
  $("#contactPage").addEventListener("pointermove", (e) => {
    const c = e.target.closest(".ctTilt, .ctCardWrap");
    if (c !== tilted) level();
    if (!c || still()) return;
    tilted = c;
    const r = c.getBoundingClientRect();
    c.style.setProperty(
      "--rx",
      `${((e.clientY - r.top) / r.height - 0.5) * -10}deg`,
    );
    c.style.setProperty(
      "--ry",
      `${((e.clientX - r.left) / r.width - 0.5) * 12}deg`,
    );
  });
  $("#contactPage").addEventListener("pointerleave", level);
}

$("#ctSwitch").addEventListener("click", (e) => {
  const anchor = $$(".ctSection").find(
    (s) => s.getBoundingClientRect().bottom > innerHeight * 0.4,
  );
  const before = anchor?.getBoundingClientRect().top;
  const plain = body.classList.toggle("ct-plain");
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
