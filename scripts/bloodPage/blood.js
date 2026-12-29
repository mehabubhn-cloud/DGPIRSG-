/* ==========================================================================
   Blood Donors page: donor list, blood bag shelf, matching chart, request
   message, joining the list and the scenery. Demo only: nothing is sent.
   ========================================================================== */
import {
  renderHeader,
  setHeaderTint,
  clearHeaderTint,
} from "../component/header.js";
import { renderFooter } from "../component/footer.js";
import {
  COORDINATOR,
  GROUPS,
  AREAS,
  GIVES_TO,
  DONORS,
  CHECKS,
  CARE,
  MYTHS,
  SAFETY,
} from "../../data/bloodData.js";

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
const options = (list, first) =>
  `${first ? `<option value="">${first}</option>` : ""}${list.map((v) => `<option>${v}</option>`).join("")}`;

const body = document.body;
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const still = () => reduce.matches || body.classList.contains("bl-plain");
const smooth = () => (still() ? "auto" : "smooth");
const AUTH = "../../HTML/authPage/auth.html#login";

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
/* the demo log in: any role counts as a member */
let session = store.read("dgpirs-session", null);

/* ---------- donors ---------- */
let mine = store.read("dgpirs-donor", null); // the logged in person's own entry
const today = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};
const addDays = (date, n) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
const nice = (date) =>
  date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
const isoDay = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

function all() {
  const list = DONORS.map((d) => ({ ...d }));
  if (mine && session) {
    const ago = mine.last
      ? Math.round((today() - new Date(`${mine.last}T00:00`)) / 86400000)
      : null;
    list.unshift({
      id: "you",
      name: session.name,
      group: mine.group,
      area: mine.area,
      dept: "Your listing",
      ago,
      rest: mine.rest,
      phone: mine.phone,
      paused: mine.paused,
      you: true,
    });
  }
  return list;
}
function status(d) {
  if (d.paused) return { ready: false, label: "Paused", cls: "paused" };
  if (d.ago !== null && d.ago < d.rest)
    return {
      ready: false,
      label: `Resting until ${nice(addDays(today(), d.rest - d.ago))}`,
      cls: "rest",
    };
  return { ready: true, label: "Ready to donate", cls: "ready" };
}
const since = (ago) =>
  ago === null
    ? "Has not donated yet"
    : ago < 1
      ? "Gave today"
      : ago < 45
        ? `Gave ${ago} day${ago > 1 ? "s" : ""} ago`
        : ago < 365
          ? `Gave ${Math.round(ago / 30)} months ago`
          : "Gave over a year ago";
const canReceive = (group) => GROUPS.filter((g) => GIVES_TO[g].includes(group));

/* ---------- filters ---------- */
let limit = 8;
const filter = { group: "", area: "", ready: false, match: false };
const matches = () => {
  const groups = !filter.group
    ? GROUPS
    : filter.match
      ? canReceive(filter.group)
      : [filter.group];
  return all()
    .filter(
      (d) =>
        groups.includes(d.group) &&
        (!filter.area || d.area === filter.area) &&
        (!filter.ready || status(d).ready),
    )
    .sort(
      (a, b) =>
        Number(!!b.you) - Number(!!a.you) ||
        Number(status(b).ready) - Number(status(a).ready) ||
        Number(b.group === filter.group) - Number(a.group === filter.group) ||
        (b.ago ?? 9999) - (a.ago ?? 9999),
    );
};

const card = (d, i) => {
  const s = status(d);
  return `<button type="button" class="blCard blTilt ${s.cls}" data-donor="${d.id}" style="--i:${i % 8}">
    <span class="blDrop">${d.group}</span>
    <span class="blName">${esc(d.name)}${d.you ? " (you)" : ""}</span>
    <span class="blMeta">📍 ${esc(d.area)} · ${esc(d.dept)}</span>
    <span class="blMeta">🩸 ${since(d.ago)}</span>
    <span class="blState">${s.label}</span>
    <span class="blPhone">${session ? `📞 ${esc(d.phone)}` : "🔒 Log in to see number"}</span>
  </button>`;
};

function drawShelf() {
  const ready = GROUPS.map(
    (g) => all().filter((d) => d.group === g && status(d).ready).length,
  );
  const top = Math.max(1, ...ready);
  $("#blShelf").innerHTML = GROUPS.map(
    (
      g,
      i,
    ) => `<button type="button" class="blBag" data-bag="${g}" aria-pressed="${filter.group === g}" aria-label="${g}: ${ready[i]} ready donors">
      <span class="blHang" aria-hidden="true"></span><span class="blSac"><i style="--fill:${ready[i] / top}"></i><b>${g}</b></span><small>${ready[i]} ready</small></button>`,
  ).join("");
}

function drawDonors() {
  const list = matches();
  $("#blCards").innerHTML = list.length
    ? list.slice(0, limit).map(card).join("")
    : `<div class="blEmpty"><p>No donor matches this.</p><p>Try another area${filter.match ? "" : ", or include compatible groups"}. You can also contact the coordinator.</p><button type="button" class="blBtn" data-coord>Coordinator</button></div>`;
  const readyCount = list.filter((d) => status(d).ready).length;
  $("#blCount").textContent =
    `${list.length} donor${list.length === 1 ? "" : "s"} found, ${readyCount} ready now`;
  $("#blMore").hidden = list.length <= limit;
  $("#blWho").innerHTML = session
    ? `✅ Logged in as <b>${esc(session.name)}</b>. You can see phone numbers. Use them only for blood.`
    : `🔒 Phone numbers are for logged in members. <a href="${AUTH}">Log in</a>, or <button type="button" class="blLink" data-coord>contact the coordinator</button>.`;
}

function setFilter(change) {
  Object.assign(filter, change);
  $("#blGroup").value = filter.group;
  $("#blArea").value = filter.area;
  $("#blReady").checked = filter.ready;
  $("#blMatch").checked = filter.match;
  limit = 8;
  drawShelf();
  drawDonors();
}

$("#blGroup").innerHTML = options(GROUPS, "All groups");
$("#blArea").innerHTML = options(AREAS, "All areas");
$("#blGroup").addEventListener("change", (e) =>
  setFilter({ group: e.target.value }),
);
$("#blArea").addEventListener("change", (e) =>
  setFilter({ area: e.target.value }),
);
$("#blReady").addEventListener("change", (e) =>
  setFilter({ ready: e.target.checked }),
);
$("#blMatch").addEventListener("change", (e) =>
  setFilter({ match: e.target.checked }),
);
$("#blShelf").addEventListener("click", (e) => {
  const b = e.target.closest("[data-bag]");
  if (!b) return;
  setFilter({ group: filter.group === b.dataset.bag ? "" : b.dataset.bag });
  $(`[data-bag="${b.dataset.bag}"]`).focus({ preventScroll: true });
});
$("#blMore").addEventListener("click", () => {
  limit += 8;
  drawDonors();
});

/* ---------- quick "need blood" box ---------- */
let quick = "";
$("#blQuick").innerHTML = GROUPS.map(
  (g) =>
    `<button type="button" class="blDrop" data-q="${g}" aria-pressed="false">${g}</button>`,
).join("");
$("#blQuickArea").innerHTML = options(AREAS, "Any area");
$("#blQuick").addEventListener("click", (e) => {
  const b = e.target.closest("[data-q]");
  if (!b) return;
  quick = b.dataset.q;
  $$("[data-q]").forEach((x) =>
    x.setAttribute("aria-pressed", String(x === b)),
  );
});
$("#blQuickGo").addEventListener("click", () => {
  if (!quick) return say("First tap the patient's blood group.");
  setFilter({
    group: quick,
    area: $("#blQuickArea").value,
    ready: true,
    match: true,
  });
  pickGroup(quick, "receive");
  $("#s-find").scrollIntoView({ behavior: smooth() });
});

/* ---------- pop-up ---------- */
const pop = $("#blPop");
function popup(mark, title, html) {
  $("#blPopDrop").textContent = mark;
  $("#blPopTitle").textContent = title;
  $("#blPopBody").innerHTML = html;
  if (!pop.open) pop.showModal();
  body.classList.add("bl-locked");
  pop.focus({ preventScroll: true });
  pop.scrollTop = 0;
}
pop.addEventListener("close", () => {
  if (pop.open) return;
  body.classList.remove("bl-locked");
  $("#bloodPage").append($("#blToast"));
});
$("#blClose").addEventListener("click", () => pop.close());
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

const dial = (phone) => phone.replace(/[^\d+]/g, "");
const politeText = (d) =>
  `Assalamu alaikum / Hello ${d.name}. I got your number from the DGPIRS blood donor list. A patient needs blood and your group (${d.group}) can help. Are you able to donate? Thank you.`;
function openDonor(id) {
  const d = all().find((x) => x.id === id);
  if (!d) return;
  const s = status(d);
  popup(
    d.group,
    d.you ? `${d.name} (you)` : d.name,
    `<p class="blState ${s.cls}">${s.label}</p>
    <dl class="blFacts"><div><dt>Area</dt><dd>${esc(d.area)}</dd></div><div><dt>Department</dt><dd>${esc(d.dept)}</dd></div><div><dt>Last donation</dt><dd>${since(d.ago)}</dd></div><div><dt>Can give to</dt><dd>${GIVES_TO[d.group].join(", ")}</dd></div></dl>
    ${
      session
        ? `<p class="blNumber">${esc(d.phone)}</p><div class="blRow blCentre"><a class="blBtn" href="tel:${dial(d.phone)}">📞 Call</a><button type="button" class="blBtn ghost" data-copyphone="${d.id}">Copy number</button><button type="button" class="blBtn ghost" data-copymsg="${d.id}">Copy a polite message</button></div>`
        : `<p class="blLocked">🔒 Log in to see the phone number.</p><div class="blRow blCentre"><a class="blBtn" href="${AUTH}">Log in</a><button type="button" class="blBtn ghost" data-coord>Contact coordinator</button></div>`
    }
    ${s.ready ? "" : '<p class="blSmall">Please do not ask a resting or paused donor to give blood.</p>'}`,
  );
}
function openCoordinator() {
  popup(
    "📞",
    COORDINATOR.name,
    `<p>${COORDINATOR.note}</p><p class="blNumber">${COORDINATOR.phone}</p><div class="blRow blCentre"><a class="blBtn" href="tel:${dial(COORDINATOR.phone)}">📞 Call</a><button type="button" class="blBtn ghost" data-copycoord>Copy number</button></div><p class="blSmall">Demo contact. The real name and number still need to be added.</p>`,
  );
}

/* ---------- messages and copying ---------- */
let toastTimer;
function say(text) {
  const box = $("#blToast");
  (pop.open ? pop : $("#bloodPage")).append(box);
  box.textContent = text;
  box.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.remove("show"), 2800);
}
async function copy(text, done) {
  try {
    await navigator.clipboard.writeText(text);
    say(done);
  } catch {
    say("Copying is blocked here. Select the text and copy it yourself.");
  }
}

/* ---------- matching chart ---------- */
const view = { group: "O+", way: "give" };
const row = (i) => 26 + i * 44;
function drawChart() {
  const { group, way } = view;
  const linked = way === "give" ? GIVES_TO[group] : canReceive(group);
  const from = GROUPS.indexOf(group);
  /* donors are on the left, patients on the right */
  const lines = linked
    .map((g) => {
      const a = way === "give" ? from : GROUPS.indexOf(g);
      const b = way === "give" ? GROUPS.indexOf(g) : from;
      return `<path d="M66 ${row(a)} C160 ${row(a)} 160 ${row(b)} 254 ${row(b)}"/>`;
    })
    .join("");
  const side = (x, donors) =>
    GROUPS.map((g, i) => {
      const chosen = donors === (way === "give") && g === group;
      const hit = donors !== (way === "give") && linked.includes(g);
      return `<g class="${chosen ? "chosen" : hit ? "hit" : ""}"><circle cx="${x}" cy="${row(i)}" r="18"/><text x="${x}" y="${row(i) + 4.5}">${g}</text></g>`;
    }).join("");
  $("#blChart").innerHTML =
    `<svg class="blChartSvg" viewBox="0 0 320 376" role="img" aria-label="${group} ${way === "give" ? "can give to" : "can receive from"} ${linked.join(", ")}">
    <text class="head" x="46" y="368">Donor</text><text class="head" x="274" y="368">Patient</text>${lines}${side(46, true)}${side(274, false)}</svg>`;
  $("#blSay").innerHTML =
    `<b>${group}</b> ${way === "give" ? "can give to" : "can receive from"} <b>${linked.join(", ")}</b>${
      group === "O−" && way === "give"
        ? ". O− is often called the universal donor."
        : group === "AB+" && way === "receive"
          ? ". AB+ is often called the universal receiver."
          : "."
    }`;
  $$("[data-m]").forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.m === group)),
  );
  $$("[data-way]").forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.way === way)),
  );
}
function pickGroup(group, way = view.way) {
  view.group = group;
  view.way = way;
  drawChart();
}
$("#blPick").innerHTML = GROUPS.map(
  (g) =>
    `<button type="button" class="blDrop" data-m="${g}" aria-pressed="false">${g}</button>`,
).join("");
$("#blWay").innerHTML =
  '<button type="button" data-way="give">Can give to</button><button type="button" data-way="receive">Can receive from</button>';
$("#blPick").addEventListener("click", (e) => {
  const b = e.target.closest("[data-m]");
  if (b) pickGroup(b.dataset.m);
});
$("#blWay").addEventListener("click", (e) => {
  const b = e.target.closest("[data-way]");
  if (b) pickGroup(view.group, b.dataset.way);
});

/* ---------- request message ---------- */
const reqForm = $("#blReqForm");
const soon = new Date(Date.now() + 6 * 3600000);
const local = (d) => `${isoDay(d)}T${String(d.getHours()).padStart(2, "0")}:00`;
reqForm.innerHTML = `
  <div class="blTwo"><label>Patient's group<select name="group">${options(GROUPS, "Choose")}</select></label>
  <label>Bags needed<input name="bags" type="number" min="1" max="10" value="1" inputmode="numeric" /></label></div>
  <label>Hospital and ward<input name="hospital" maxlength="80" placeholder="For example: DMCH, ward 5" autocomplete="off" /></label>
  <div class="blTwo"><label>Area<select name="area">${options(AREAS, "Choose")}</select></label>
  <label>Needed by<input name="when" type="datetime-local" value="${local(soon)}" min="${local(new Date())}" /></label></div>
  <label>Contact number<input name="phone" type="tel" inputmode="tel" maxlength="15" placeholder="01XXXXXXXXX" autocomplete="tel" /></label>
  <label>Note (optional)<input name="note" maxlength="100" placeholder="For example: surgery tomorrow" autocomplete="off" /></label>
  <p class="blErr" role="alert"></p>
  <button class="blBtn">Save this request</button>`;

const values = () => Object.fromEntries(new FormData(reqForm));
const goodPhone = (p) => /^01\d{9}$/.test(p.replace(/[\s-]/g, ""));
const whenText = (v) =>
  v
    ? new Date(v).toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      })
    : "";
const message = (v) =>
  [
    `🩸 BLOOD NEEDED: ${v.group || "___"}`,
    `Bags: ${v.bags || "___"}`,
    `Hospital: ${v.hospital.trim() || "___"}${v.area ? ` (${v.area})` : ""}`,
    `Needed by: ${whenText(v.when) || "___"}`,
    `Contact: ${v.phone.trim() || "___"}`,
    v.note.trim() ? `Note: ${v.note.trim()}` : "",
    "Please do not ask for or give payment.",
  ]
    .filter(Boolean)
    .join("\n");
function problemWith(v) {
  if (!v.group) return "Choose the patient's blood group.";
  const bags = Number(v.bags);
  if (!Number.isInteger(bags) || bags < 1 || bags > 10)
    return "Bags needed should be 1 to 10.";
  if (v.hospital.trim().length < 3) return "Write the hospital name.";
  if (!v.when) return "Say when the blood is needed.";
  if (!goodPhone(v.phone))
    return "Write an 11 digit mobile number that starts with 01.";
  return "";
}
function drawTicket() {
  const v = values();
  const ok = !problemWith(v);
  const donors = v.group
    ? all().filter(
        (d) => canReceive(v.group).includes(d.group) && status(d).ready,
      ).length
    : 0;
  $("#blTicket").innerHTML =
    `<p class="blTicketTag">${ok ? "Ready to send" : "Your message"}</p><pre>${esc(message(v))}</pre>
    ${v.group ? `<button type="button" class="blLink" data-matching="${v.group}">${donors} compatible donor${donors === 1 ? " is" : "s are"} ready. See them ↑</button>` : ""}`;
  $("#blShare").innerHTML = ok
    ? `<button type="button" class="blBtn" data-reqcopy>📋 Copy</button><a class="blBtn wa" href="https://wa.me/?text=${encodeURIComponent(message(v))}" target="_blank" rel="noopener">WhatsApp</a>${navigator.share ? '<button type="button" class="blBtn ghost" data-reqshare>Share…</button>' : ""}`
    : '<p class="blSmall">Fill in the form to copy or share the message.</p>';
}
reqForm.addEventListener("input", () => {
  $(".blErr", reqForm).textContent = "";
  drawTicket();
});

let requests = store.read("dgpirs-blood-requests", []);
function drawRequests() {
  $("#blMine").innerHTML = requests.length
    ? `<li class="blMineHead">Your saved requests (kept in this tab only)</li>${requests
        .map(
          (
            r,
            i,
          ) => `<li class="${r.done ? "done" : ""}"><span class="blDrop small">${r.group}</span><div><b>${esc(r.hospital)}</b><small>${esc(r.bags)} bag${r.bags === "1" ? "" : "s"} · ${whenText(r.when)}${r.done ? " · Found ✓" : ""}</small></div>
          <div class="blRow"><button type="button" class="blBtn small ghost" data-rcopy="${i}">Copy</button>${r.done ? "" : `<button type="button" class="blBtn small" data-rdone="${i}">Blood found</button>`}<button type="button" class="blBtn small ghost" data-rdrop="${i}">Remove</button></div></li>`,
        )
        .join("")}`
    : "";
}
reqForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const v = values();
  const problem = problemWith(v);
  $(".blErr", reqForm).textContent = problem;
  if (problem) return;
  requests.unshift(v);
  requests = requests.slice(0, 5);
  store.write("dgpirs-blood-requests", requests);
  drawRequests();
  drawTicket();
  say("Saved. Now copy or share the message.");
});

/* ---------- joining the list ---------- */
let answers = {};
let step = mine ? "card" : "check";
const saveMine = () => {
  store.write("dgpirs-donor", mine);
  setFilter({});
  drawTicket();
};
function verdict() {
  if (Object.keys(answers).length < CHECKS.length) return "";
  const failed = CHECKS.filter((c, i) => answers[i] !== c.ok);
  return failed.some((c) => c.kind === "stop")
    ? "stop"
    : failed.length
      ? "wait"
      : "ok";
}
function drawJoin() {
  const host = $("#blJoin");
  if (!session) {
    host.innerHTML = `<div class="blPanel blLock"><span aria-hidden="true">🔒</span><h3>Log in to join the list</h3><p>Only logged in members can be donors or see phone numbers.</p><a class="blBtn" href="${AUTH}">Log in</a></div>`;
    return;
  }
  if (step === "card" && mine) {
    const d = all().find((x) => x.you);
    const s = status(d);
    host.innerHTML = `<div class="blPanel blMe"><span class="blDrop big">${mine.group}</span><h3>You are on the donor list</h3><p class="blState ${s.cls}">${s.label}</p>
      <p>${esc(mine.area)} · ${esc(mine.phone)}</p><p class="blSmall">${mine.last ? `Last donation: ${nice(new Date(`${mine.last}T00:00`))}` : "No donation recorded yet"}</p>
      <div class="blRow blCentre"><button type="button" class="blBtn" data-gave>I gave blood today</button><button type="button" class="blBtn ghost" data-pause>${mine.paused ? "Resume" : "Pause"}</button><button type="button" class="blBtn ghost" data-edit>Edit</button><button type="button" class="blBtn ghost" data-leave>Remove me</button></div>
      <p class="blSmall">Demo: your listing lasts until you close this tab.</p></div>`;
    return;
  }
  if (step === "form") {
    const m = mine ?? {};
    const sel = (list, value) =>
      list
        .map((v) => `<option ${v === value ? "selected" : ""}>${v}</option>`)
        .join("");
    host.innerHTML = `<form class="blPanel" id="blDonorForm" novalidate>
      <div class="blTwo"><label>Your blood group<select name="group"><option value="">Choose</option>${sel(GROUPS, m.group)}</select></label>
      <label>Your area<select name="area"><option value="">Choose</option>${sel(AREAS, m.area)}</select></label></div>
      <label>Mobile number<input name="phone" type="tel" inputmode="tel" maxlength="15" placeholder="01XXXXXXXXX" value="${esc(m.phone)}" /></label>
      <div class="blTwo"><label>Last donation (leave empty if never)<input name="last" type="date" max="${isoDay(today())}" value="${esc(m.last)}" /></label>
      <label>Waiting time between donations<select name="rest"><option value="120" ${m.rest === 120 ? "selected" : ""}>4 months (usual for men)</option><option value="180" ${m.rest === 180 ? "selected" : ""}>6 months (usual for women)</option></select></label></div>
      <label class="blTick"><input type="checkbox" name="agree" ${mine ? "checked" : ""} /> I agree that logged in members can see my name, group, area and number.</label>
      <p class="blErr" role="alert"></p>
      <div class="blRow blCentre"><button class="blBtn">${mine ? "Save changes" : "Add me to the list"}</button><button type="button" class="blBtn ghost" data-cancel>Cancel</button></div></form>`;
    return;
  }
  const v = verdict();
  const done = Object.keys(answers).length;
  host.innerHTML = `<div class="blPanel"><h3>Can I donate?</h3><p class="blSmall">Answer ${CHECKS.length} quick questions. Your answers are not saved.</p>
    <div class="blMeter"><i style="width:${(done / CHECKS.length) * 100}%"></i></div>
    <ol class="blChecks">${CHECKS.map((c, i) => `<li><span>${c.q}</span><span class="blSeg">${["yes", "no"].map((a) => `<button type="button" data-ans="${a}" data-i="${i}" aria-pressed="${answers[i] === a}">${a === "yes" ? "Yes" : "No"}</button>`).join("")}</span></li>`).join("")}</ol>
    <div class="blVerdict ${v}" role="status">${
      v === "ok"
        ? '<b>You can likely donate.</b><p>The blood centre will check you on the day.</p><button type="button" class="blBtn" data-go>Continue →</button>'
        : v === "wait"
          ? "<b>Not right now.</b><p>One of your answers means you should wait or ask a doctor first. Come back when it has passed.</p>"
          : v === "stop"
            ? "<b>Please do not list yourself.</b><p>Talk to a doctor. There are other ways to help, such as organising a blood camp or finding donors.</p>"
            : ""
    }</div>
    ${mine ? '<div class="blRow blCentre"><button type="button" class="blBtn ghost" data-cancel>Back to my listing</button></div>' : ""}</div>`;
}
$("#blJoin").addEventListener("click", (e) => {
  const t = e.target.closest("button");
  if (!t) return;
  const d = t.dataset;
  if (d.ans) {
    answers[d.i] = d.ans;
    drawJoin();
    $(`#blJoin [data-i="${d.i}"][data-ans="${d.ans}"]`)?.focus({
      preventScroll: true,
    });
  } else if ("go" in d) {
    step = "form";
    drawJoin();
  } else if ("cancel" in d) {
    step = mine ? "card" : "check";
    drawJoin();
  } else if ("edit" in d) {
    step = "form";
    drawJoin();
  } else if ("pause" in d) {
    mine.paused = !mine.paused;
    saveMine();
    drawJoin();
  } else if ("gave" in d) {
    mine.last = isoDay(today());
    saveMine();
    drawJoin();
    say("Thank you. You are now resting.");
  } else if ("leave" in d) {
    if (t.dataset.sure !== "1") {
      t.dataset.sure = "1";
      t.textContent = "Tap again to remove";
      return;
    }
    mine = null;
    answers = {};
    step = "check";
    saveMine();
    drawJoin();
    say("You were removed from the list.");
  }
});
$("#blJoin").addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.target;
  const v = Object.fromEntries(new FormData(form));
  const problem = !v.group
    ? "Choose your blood group."
    : !v.area
      ? "Choose your area."
      : !goodPhone(v.phone)
        ? "Write an 11 digit mobile number that starts with 01."
        : v.last && v.last > isoDay(today())
          ? "The last donation cannot be in the future."
          : !v.agree
            ? "Tick the box to agree before you are listed."
            : "";
  $(".blErr", form).textContent = problem;
  if (problem) return;
  mine = {
    group: v.group,
    area: v.area,
    phone: v.phone.trim(),
    last: v.last,
    rest: Number(v.rest),
    paused: mine?.paused ?? false,
  };
  step = "card";
  saveMine();
  drawJoin();
  say("Thank you for being a donor.");
});

/* ---------- learn ---------- */
const care = (title, list) =>
  `<div class="blCare blReveal"><h3>${title}</h3><ul>${list.map(([icon, name, text]) => `<li><span aria-hidden="true">${icon}</span><div><b>${name}</b><p>${text}</p></div></li>`).join("")}</ul></div>`;
$("#blLearn").innerHTML = `
  <div class="blCareRow">${care("Before you donate", CARE.before)}${care("After you donate", CARE.after)}</div>
  <h3 class="blSub blReveal">Myth or fact? Tap a card</h3>
  <div class="blMyths">${MYTHS.map(([myth, truth], i) => `<button type="button" class="blFlip blReveal" aria-pressed="false" style="--i:${i}"><span class="in"><span class="front">“${myth}”</span><span class="rear" aria-hidden="true">${truth}</span></span></button>`).join("")}</div>
  <h3 class="blSub blReveal">Stay safe</h3>
  <ul class="blSafety">${SAFETY.map((s, i) => `<li class="blReveal" style="--i:${i}">${s}</li>`).join("")}</ul>
  <div class="blCentre blReveal"><button type="button" class="blBtn" data-coord>📞 Contact the blood coordinator</button></div>`;

/* ---------- clicks anywhere on the page ---------- */
$("#bloodPage").addEventListener("click", (e) => {
  const t = e.target.closest("button");
  if (!t) return;
  const d = t.dataset;
  if (d.donor) openDonor(d.donor);
  else if ("coord" in d) openCoordinator();
  else if (d.copyphone)
    copy(all().find((x) => x.id === d.copyphone).phone, "Number copied.");
  else if (d.copymsg)
    copy(politeText(all().find((x) => x.id === d.copymsg)), "Message copied.");
  else if ("copycoord" in d) copy(COORDINATOR.phone, "Number copied.");
  else if (d.matching) {
    setFilter({ group: d.matching, area: "", ready: true, match: true });
    $("#s-find").scrollIntoView({ behavior: smooth() });
  } else if ("reqcopy" in d) copy(message(values()), "Request copied.");
  else if ("reqshare" in d)
    navigator.share({ text: message(values()) }).catch(() => {});
  else if (d.rcopy) copy(message(requests[Number(d.rcopy)]), "Request copied.");
  else if (d.rdone || d.rdrop) {
    if (d.rdone) requests[Number(d.rdone)].done = true;
    else requests.splice(Number(d.rdrop), 1);
    store.write("dgpirs-blood-requests", requests);
    drawRequests();
  } else if (t.classList.contains("blFlip")) {
    const open = t.getAttribute("aria-pressed") !== "true";
    t.setAttribute("aria-pressed", String(open));
    $(".front", t).setAttribute("aria-hidden", String(open));
    $(".rear", t).setAttribute("aria-hidden", String(!open));
  }
});

/* ---------- section buttons ---------- */
const SECTIONS = [
  ["find", "🔍", "Find", 352],
  ["match", "🔗", "Match", 265],
  ["request", "📣", "Request", 24],
  ["donate", "❤️", "Donate", 338],
  ["learn", "📘", "Learn", 160],
];
$("#blNav").innerHTML = SECTIONS.map(
  ([id, icon, label]) =>
    `<a href="#s-${id}" data-nav="${id}"><span aria-hidden="true">${icon}</span> ${label}</a>`,
).join("");

/* ---------- scenery ---------- */
const n = (count, fn) =>
  Array.from({ length: count }, (_, i) => fn(i)).join("");
const rnd = (i, k, size) =>
  Math.floor(Math.abs(Math.sin((i + 1) * k * 12.9898) * 43758.5453) % size);
const cells = (count, seed) =>
  n(
    count,
    (i) =>
      `<span class="blCell" style="left:${rnd(i, seed, 98)}%;--s:${14 + rnd(i, seed + 1, 34)}px;--d:${14 + rnd(i, seed + 2, 18)}s;--delay:-${rnd(i, seed + 3, 30)}s"></span>`,
  );
const skyline = `<svg class="blCity" viewBox="0 0 1200 200" preserveAspectRatio="none"><path d="M0 200V120h70V80h60v60h50V60h90v90h40v-50h80v70h60V40h110v120h40V90h90v60h50V70h80v80h70V110h60v50h50V50h90v90h60v-40h50v100Z"/></svg>`;
const hills = `<svg class="blHills" viewBox="0 0 1200 220" preserveAspectRatio="none"><path class="back" d="M0 120C200 50 380 70 560 120S940 170 1200 80V220H0Z"/><path class="front" d="M0 170C220 120 420 150 640 180S1000 130 1200 160V220H0Z"/></svg>`;
const SCENES = {
  hero: `${cells(16, 3)}${hills}`,
  find: `${skyline}<span class="blCross">✚</span>${cells(7, 11)}`,
  match: `<svg class="blNet" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">${n(14, (i) => `<line x1="${rnd(i, 5, 400)}" y1="${rnd(i, 7, 300)}" x2="${rnd(i + 1, 5, 400)}" y2="${rnd(i + 1, 7, 300)}"/>`)}${n(15, (i) => `<circle cx="${rnd(i, 5, 400)}" cy="${rnd(i, 7, 300)}" r="${3 + rnd(i, 9, 6)}" style="--delay:-${i * 0.4}s"/>`)}</svg>`,
  request: `<span class="blPulse"></span><span class="blPulse two"></span>${skyline}`,
  donate: `${n(18, (i) => `<span class="blHeart" style="left:${rnd(i, 13, 96)}%;--d:${10 + rnd(i, 17, 14)}s;--delay:-${rnd(i, 19, 24)}s;--s:${12 + rnd(i, 23, 20)}px">♥</span>`)}${hills}`,
  learn: `<span class="blSun"></span>${hills}${n(10, (i) => `<span class="blLeaf" style="left:${rnd(i, 29, 96)}%;--d:${12 + rnd(i, 31, 10)}s;--delay:-${rnd(i, 37, 22)}s">🍃</span>`)}`,
};
const world = document.createElement("div");
world.className = "blWorld";
world.setAttribute("aria-hidden", "true");
world.innerHTML = Object.entries(SCENES)
  .map(
    ([id, html]) =>
      `<div class="blScene blS-${id}" data-id="${id}">${html}</div>`,
  )
  .join("");
body.prepend(world);

let scene = "";
function tint() {
  if (body.classList.contains("bl-plain")) return clearHeaderTint();
  const h = SECTIONS.find((s) => s[0] === scene)?.[3] ?? 352;
  setHeaderTint({
    h,
    s: 52,
    h2: (h + 35) % 360,
    hiL: `hsl(${h} 68% 34%)`,
    hiD: `hsl(${h} 85% 74%)`,
  });
}
function setScene(id) {
  if (id === scene) return;
  scene = id;
  $$(".blScene", world).forEach((s) =>
    s.classList.toggle("on", s.dataset.id === id),
  );
  $$("#blNav a").forEach((a) => {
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
    const current = $$("#bloodPage [data-scene]").findLast(
      (s) => s.getBoundingClientRect().top <= innerHeight * 0.45,
    );
    setScene(current?.dataset.scene ?? "hero");
  });
}
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", onScroll);

/* ---------- first draw ---------- */
setFilter({});
pickGroup("O+");
drawTicket();
drawRequests();
drawJoin();
/* coming back after logging in (the browser may reuse the old page) */
addEventListener("pageshow", (e) => {
  if (!e.persisted) return;
  session = store.read("dgpirs-session", null);
  setFilter({});
  drawJoin();
});

body.classList.add("bl-ready");
const seen = new IntersectionObserver(
  (entries) =>
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("seen");
      seen.unobserve(en.target);
    }),
  { rootMargin: "0px 0px -6% 0px" },
);
$$(".blReveal").forEach((el) => seen.observe(el));

if (matchMedia("(pointer: fine)").matches) {
  let tilted = null;
  const level = () => {
    tilted?.style.removeProperty("--rx");
    tilted?.style.removeProperty("--ry");
    tilted = null;
  };
  $("#bloodPage").addEventListener("pointermove", (e) => {
    const c = e.target.closest(".blTilt");
    if (c !== tilted) level();
    if (!c || still()) return;
    tilted = c;
    const r = c.getBoundingClientRect();
    c.style.setProperty(
      "--rx",
      `${((e.clientY - r.top) / r.height - 0.5) * -12}deg`,
    );
    c.style.setProperty(
      "--ry",
      `${((e.clientX - r.left) / r.width - 0.5) * 14}deg`,
    );
  });
  $("#bloodPage").addEventListener("pointerleave", level);
}

$("#blSwitch").addEventListener("click", (e) => {
  const anchor = $$(".blSection").find(
    (s) => s.getBoundingClientRect().bottom > innerHeight * 0.4,
  );
  const before = anchor?.getBoundingClientRect().top;
  const plain = body.classList.toggle("bl-plain");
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
