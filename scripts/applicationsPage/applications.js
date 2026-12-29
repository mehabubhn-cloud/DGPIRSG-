/* ==========================================================================
   My Applications: the join request from the sign-up form and the event
   applications sent from the notice pages. Demo: nothing comes from a server.
   ========================================================================== */
import {
  renderHeader,
  setHeaderTint,
  clearHeaderTint,
} from "../component/header.js";
import { renderFooter } from "../component/footer.js";
import {
  NOTICE_PAGE,
  NOTICE_LIST,
  STATUS,
  EXAMPLES,
} from "../../data/applicationsData.js";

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
const APPS = "dgpirs-notice-applications"; // written by the notice details page

const read = (area, key) => {
  try {
    return JSON.parse(area().getItem(key));
  } catch {
    return null;
  }
};
const session = () => read(() => sessionStorage, "dgpirs-session");
const joinRequest = () => read(() => sessionStorage, "dgpirs-join");
const applications = () => read(() => localStorage, APPS) ?? {};

/* the notices give each application its title, date and place.
   The page still works if one of these files is missing. */
const load = (path, name) =>
  import(path).then((m) => m[name] ?? []).catch(() => []);
let notices = [];

let toastTimer;
function say(text) {
  const t = $("#apToast");
  t.textContent = text;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
}

/* ---------- dates ---------- */
const todayIso = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(
    new Date(),
  );
const day = (iso) => new Date(`${iso}T00:00:00Z`);
const nice = (iso) =>
  day(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
const sentOn = (stamp) =>
  stamp
    ? new Date(stamp).toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
        timeZone: "Asia/Dhaka",
      })
    : "";
function timing(event) {
  if (!event?.startDate) return { past: false, chip: "" };
  if (event.eventStatus === "CANCELLED")
    return { past: true, chip: "Event cancelled" };
  const today = todayIso();
  const end = event.endDate || event.startDate;
  if (end < today) return { past: true, chip: "Event is over" };
  if (event.startDate <= today) return { past: false, chip: "Happening now" };
  const days = Math.round((day(event.startDate) - day(today)) / 86400000);
  return { past: false, chip: days === 1 ? "Tomorrow" : `In ${days} days` };
}

/* ---------- pieces ---------- */
const steps = (labels, done) =>
  `<ol class="apSteps">${labels.map((l, i) => `<li class="${i < done ? "done" : i === done ? "now" : ""}">${l}</li>`).join("")}</ol>`;

function ticket({ key, title, meta, status, chip, extra, actions, example }) {
  const s = STATUS[status];
  return `<li class="apTicket apReveal ${status}${example ? " example" : ""}">
    <div class="apMain">
      <p class="apChips">${example ? "<span>Example</span>" : ""}${chip ? `<span>${esc(chip)}</span>` : ""}</p>
      <h3>${esc(title)}</h3>
      <p class="apMeta">${meta}</p>
      ${steps(["Sent", "Being checked", "Answered"], s.step)}
      <p class="apState">${s.text}</p>
      ${extra ?? ""}
      ${actions ? `<div class="apRow">${actions}</div>` : ""}
    </div>
    <div class="apStub"><span class="apStamp">${s.label}</span>${key ? `<small>${esc(key)}</small>` : ""}</div>
  </li>`;
}

/* ---------- membership ---------- */
function drawJoin() {
  const host = $("#apJoin");
  const member = session();
  const sent = joinRequest();
  if (member) {
    host.innerHTML = `<div class="apCard apReveal seen"><span class="apBig" aria-hidden="true">🎖️</span><h3>You are a member</h3><p>Logged in as <b>${esc(member.name)}</b> (demo account).</p>
      <div class="apRow apCentre"><a class="apBtn" href="../../HTML/progressPage/progress.html">My progress</a></div></div>`;
    return;
  }
  if (sent) {
    const rows = [
      ["Name", sent.name],
      ["Department", sent.department],
      ["Semester", sent.semester],
      ["Pass year", sent.year],
      ["Shift", sent.shift],
      ["Sent", sentOn(sent.sentAt)],
    ].filter(([, v]) => v);
    host.innerHTML = `<div class="apCard apReveal seen"><span class="apBig" aria-hidden="true">⏳</span><h3>Your join request is waiting</h3>
      ${steps(["Form sent", "An admin checks it", "You can log in"], 1)}
      <dl class="apFacts">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
      <p class="apSmall">Demo: kept in this tab only. No admin can see it yet.</p>
      <div class="apRow apCentre"><button type="button" class="apBtn ghost" data-cancel-join>Cancel my request</button></div></div>`;
    return;
  }
  host.innerHTML = `<div class="apCard apReveal seen"><span class="apBig" aria-hidden="true">⛺</span><h3>No join request here</h3><p>Already a member? Log in. New here? Send a request to join.</p>
    <div class="apRow apCentre"><a class="apBtn" href="../../HTML/authPage/auth.html#register">Join the group</a><a class="apBtn ghost" href="../../HTML/authPage/auth.html#login">Log in</a></div></div>`;
}

/* ---------- events ---------- */
let filter = "all";
function myEvents() {
  return Object.entries(applications())
    .map(([id, a]) => {
      const notice = notices.find((n) => n.id === id);
      return { id, a, notice, ...timing(notice?.event) };
    })
    .sort((x, y) =>
      String(y.a.submittedAt).localeCompare(String(x.a.submittedAt)),
    );
}
function drawEvents() {
  const all = myEvents();
  const shown = all.filter(
    (e) => filter === "all" || (filter === "past") === e.past,
  );
  $("#apFilters").innerHTML = all.length
    ? [
        ["all", "All"],
        ["next", "Coming up"],
        ["past", "Over"],
      ]
        .map(
          ([v, l]) =>
            `<button type="button" data-filter="${v}" aria-pressed="${filter === v}">${l}</button>`,
        )
        .join("")
    : "";
  $("#apEvents").innerHTML =
    shown
      .map(({ id, a, notice, past, chip }) => {
        const ev = notice?.event;
        const meta =
          [
            ev?.startDate
              ? `📅 ${nice(ev.startDate)}${ev.endDate && ev.endDate !== ev.startDate ? ` to ${nice(ev.endDate)}` : ""}`
              : "",
            ev?.venue ? `📍 ${esc(ev.venue)}` : "",
          ]
            .filter(Boolean)
            .join("<br />") || "Details of this notice are not available.";
        return ticket({
          key: id,
          title: notice?.title ?? id,
          meta,
          status: "waiting",
          chip,
          extra: `<p class="apSmall">Sent by ${esc(a.fullName)} (${esc(a.memberId)}) on ${sentOn(a.submittedAt)}${a.fileName ? `<br />📎 ${esc(a.fileName)}` : ""}</p>`,
          actions: `${notice ? `<a class="apBtn small" href="${NOTICE_PAGE}?id=${encodeURIComponent(id)}">View notice</a>` : ""}<button type="button" class="apBtn small ghost" data-withdraw="${esc(id)}">${past ? "Remove from list" : "Withdraw"}</button>`,
        });
      })
      .join("") ||
    `<li class="apEmpty">${all.length ? "Nothing in this list." : `<span aria-hidden="true">🎟️</span><b>No event applications yet</b><a class="apBtn" href="${NOTICE_LIST}">See notices and events</a>`}</li>`;
  watch();
}

function drawCounts() {
  const all = myEvents();
  const items = [
    [all.length, "events applied"],
    [all.filter((e) => !e.past).length, "coming up"],
    [!session() && joinRequest() ? 1 : 0, "join request waiting"],
  ];
  $("#apCounts").innerHTML = items
    .map(([n, label]) => `<div><b>${n}</b><span>${label}</span></div>`)
    .join("");
  const who = session()?.name ?? joinRequest()?.name;
  $("#apLead").textContent = who
    ? `${who}, this is everything you have sent.`
    : "Your join request and event applications, in one place.";
}
function drawAll() {
  drawCounts();
  drawJoin();
  drawEvents();
}

/* delete buttons ask for a second tap */
function sure(button) {
  if (button.dataset.sure) return true;
  button.dataset.sure = "1";
  const label = button.textContent;
  button.textContent = "Tap again";
  setTimeout(() => {
    delete button.dataset.sure;
    button.textContent = label;
  }, 3000);
  return false;
}
$("#appsPage").addEventListener("click", (e) => {
  const t = e.target.closest("button");
  if (!t) return;
  if (t.dataset.filter) {
    filter = t.dataset.filter;
    drawEvents();
    $(`[data-filter="${filter}"]`)?.focus({ preventScroll: true });
  } else if (t.dataset.withdraw && sure(t)) {
    const map = applications();
    delete map[t.dataset.withdraw];
    try {
      localStorage.setItem(APPS, JSON.stringify(map));
    } catch {
      return say("Your browser blocks storage.");
    }
    drawAll();
    say("Application removed.");
  } else if ("cancelJoin" in t.dataset && sure(t)) {
    try {
      sessionStorage.removeItem("dgpirs-join");
    } catch {
      /* storage blocked */
    }
    drawAll();
    say("Join request cancelled.");
  }
});

/* ---------- section buttons, theme switch, reveal ---------- */
function tint() {
  if (body.classList.contains("ap-plain")) return clearHeaderTint();
  setHeaderTint({
    h: 26,
    s: 56,
    h2: 350,
    hiL: "hsl(22 68% 33%)",
    hiD: "hsl(30 85% 74%)",
  });
}
function onScroll() {
  const atEnd =
    innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
  const id = atEnd
    ? "s-guide"
    : $$(".apSection").findLast(
        (s) => s.getBoundingClientRect().top <= innerHeight * 0.45,
      )?.id;
  $$("#apNav a").forEach((a) => {
    const on = a.hash === `#${id}`;
    if (on && !a.classList.contains("on"))
      a.parentElement.scrollTo({
        left: a.offsetLeft - (a.parentElement.clientWidth - a.offsetWidth) / 2,
      });
    a.classList.toggle("on", on);
  });
}
addEventListener("scroll", onScroll, { passive: true });
$("#apSwitch").addEventListener("click", (e) => {
  const anchor = $$(".apSection").find(
    (s) => s.getBoundingClientRect().bottom > innerHeight * 0.4,
  );
  const before = anchor?.getBoundingClientRect().top;
  const plain = body.classList.toggle("ap-plain");
  e.currentTarget.setAttribute("aria-checked", String(!plain));
  if (anchor)
    scrollBy({
      top: anchor.getBoundingClientRect().top - before,
      behavior: "instant",
    });
  tint();
});

const seen = new IntersectionObserver((entries) =>
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add("seen");
    seen.unobserve(en.target);
  }),
);
function watch() {
  $$(".apReveal:not(.seen)").forEach((el) => seen.observe(el));
}

$("#apExamples").innerHTML = EXAMPLES.map((x) =>
  ticket({
    title: x.title,
    meta: `📅 ${esc(x.when)}<br />📍 ${esc(x.where)}`,
    status: x.status,
    example: true,
  }),
).join("");
body.classList.add("ap-ready");
drawAll();
tint();
onScroll();
Promise.all([
  load("../../data/noticeData.js", "noticeData"),
  load("../../data/noticeDemoData.js", "demoNotices"),
]).then(([real, demo]) => {
  notices = [...real, ...demo];
  drawAll();
});
/* coming back after applying, or changes made in another tab */
addEventListener("pageshow", drawAll);
addEventListener("storage", drawAll);
