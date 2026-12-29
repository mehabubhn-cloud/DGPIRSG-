/* ==========================================================================
   Council room — front-end demo. Members only in appearance: real protection
   needs the backend. Changes are kept in sessionStorage until the tab closes.
   ========================================================================== */
import {
  renderHeader,
  setHeaderTint,
  clearHeaderTint,
} from "../../component/header.js";
import { renderFooter } from "../../component/footer.js";
import { SEATS, DEPARTMENTS } from "../crewData.js";
import {
  NOTICES,
  TALK,
  MEETING,
  DECISIONS,
  TASKS,
  GUIDE,
  PROGRAMME,
  ASSIGNMENTS,
} from "./councilRoomData.js";

renderHeader("#mainHeader", "off");
renderFooter("#footer");

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (t) =>
  String(t ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const body = document.body;
const date = (d) =>
  new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
function read(key, fallback) {
  try {
    return JSON.parse(sessionStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

const session = read("dgpirs-session", null);
if (session?.role !== "council") {
  $("#rmGate").hidden = false;
  if (session) {
    $("#rmWhy").textContent =
      "You are logged in, but this room is only for council members and their assistants.";
    $("#rmLogin").remove();
  }
  body.classList.add("rm-plain");
} else {
  enter(session.name);
}

function enter(me) {
  $("#rmInside").hidden = false;
  body.classList.add("rm-night");
  const store = read("dgpirs-room", {
    notices: [],
    talk: [],
    tasks: [],
    moved: {},
    going: {},
  });
  store.ticks ??= {};
  const save = () => {
    try {
      sessionStorage.setItem("dgpirs-room", JSON.stringify(store));
    } catch {
      /* storage blocked: works until reload */
    }
  };

  /* ---------- notices ---------- */
  function notices(fresh) {
    const list = [...NOTICES, ...store.notices].sort(
      (a, b) => b.pinned - a.pinned || new Date(b.date) - new Date(a.date),
    );
    $("#rmNotices").innerHTML = list
      .map(
        (
          n,
          i,
        ) => `<li class="rmCard ${n.pinned ? "pinned" : ""} ${n.id === fresh ? "fresh" : ""}" style="--i:${i}">
        ${n.pinned ? `<p class="rmTag">📌 Important</p>` : ""}<h2>${esc(n.title)}</h2><p>${esc(n.text)}</p><small>${esc(n.by)} · ${date(n.date)}</small></li>`,
      )
      .join("");
  }
  $("#rmNoticeForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const { title, text, pinned } = e.target.elements;
    if (!title.value.trim() || !text.value.trim()) return;
    const id = `u${Date.now()}`;
    store.notices.push({
      id,
      title: title.value.trim(),
      text: text.value.trim(),
      pinned: pinned.checked,
      by: me,
      date: new Date().toISOString(),
    });
    save();
    e.target.reset();
    notices(id);
  });

  /* ---------- talk ---------- */
  function talk() {
    const box = $("#rmChat");
    box.innerHTML = [...TALK, ...store.talk]
      .map(
        (m) =>
          `<li class="${m.by === me ? "mine" : ""}"><b>${esc(m.by)}</b><span>${esc(m.text)}</span><small>${date(m.date)}</small></li>`,
      )
      .join("");
    box.scrollTop = box.scrollHeight;
  }
  $("#rmTalkForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const text = e.target.elements.text.value.trim();
    if (!text) return;
    store.talk.push({ by: me, text, date: new Date().toISOString() });
    save();
    e.target.reset();
    talk();
  });

  /* ---------- meetings ---------- */
  function meeting() {
    const days = Math.max(
      0,
      Math.ceil((new Date(MEETING.date) - Date.now()) / 86400000),
    );
    const going = store.going[me];
    $("#rmMeeting").innerHTML = `<h2>Next meeting</h2>
      <p class="rmCount"><b>${days}</b> days to go</p>
      <p>${date(MEETING.date)} · ${esc(MEETING.place)}</p>
      <h3>Agenda</h3><ol>${MEETING.agenda.map((a) => `<li>${esc(a)}</li>`).join("")}</ol>
      <div class="rmLine" role="group" aria-label="Will you come?">
        <button type="button" class="rmBtn ghost" data-go="yes" aria-pressed="${going === "yes"}">I will come</button>
        <button type="button" class="rmBtn ghost" data-go="no" aria-pressed="${going === "no"}">I cannot</button>
      </div>`;
  }
  $("#rmMeeting").addEventListener("click", (e) => {
    const answer = e.target.closest("[data-go]")?.dataset.go;
    if (!answer) return;
    store.going[me] = answer;
    save();
    meeting();
    $(`[data-go="${answer}"]`).focus({ preventScroll: true });
  });
  $("#rmDecisions").innerHTML = DECISIONS.map(
    (d) => `<li><time>${date(d.date)}</time>${esc(d.text)}</li>`,
  ).join("");

  /* ---------- tasks ---------- */
  const COLUMNS = [
    ["todo", "To do"],
    ["doing", "Doing"],
    ["done", "Done"],
  ];
  const teams = SEATS.filter((s) => s.assistants);
  const teamName = (id) => teams.find((s) => s.id === id)?.post ?? "Council";
  const people = (id) => {
    const s = teams.find((x) => x.id === id);
    const names = s
      ? [s.holder, ...s.assistants].filter(Boolean).map((p) => p.name)
      : [];
    return names.join(", ") || "Nobody yet";
  };
  $("#rmTaskForm [name=team]").innerHTML = teams
    .map((s) => `<option value="${s.id}">${esc(s.post)}</option>`)
    .join("");

  function tasks() {
    const all = [...TASKS, ...store.tasks].map((t) => ({
      ...t,
      status: store.moved[t.id] ?? t.status,
    }));
    $("#rmBoard").innerHTML = COLUMNS.map(([key, label], col) => {
      const mine = all.filter((t) => t.status === key);
      return `<div class="rmCol"><h2>${label} <span>${mine.length}</span></h2><ul>${
        mine
          .map((t) => {
            const late =
              key !== "done" && new Date(t.due).setHours(23, 59) < Date.now();
            return `<li class="rmCard" data-id="${esc(t.id)}"><b>${esc(t.text)}</b><p>${esc(teamName(t.team))}</p><small>${esc(people(t.team))}</small>
            <small class="${late ? "late" : ""}">${late ? "Late · " : ""}due ${date(t.due)}</small>
            <div class="rmLine">${col > 0 ? `<button type="button" data-move="${COLUMNS[col - 1][0]}" aria-label="Move back to ${COLUMNS[col - 1][1]}">←</button>` : ""}
            ${col < 2 ? `<button type="button" data-move="${COLUMNS[col + 1][0]}" aria-label="Move to ${COLUMNS[col + 1][1]}">→</button>` : ""}</div></li>`;
          })
          .join("") || `<li class="rmNone">Nothing here</li>`
      }</ul></div>`;
    }).join("");
  }
  $("#rmBoard").addEventListener("click", (e) => {
    const to = e.target.closest("[data-move]")?.dataset.move;
    if (!to) return;
    const id = e.target.closest("[data-id]").dataset.id;
    store.moved[id] = to;
    save();
    tasks();
    $(`[data-id="${id}"] button`)?.focus({ preventScroll: true });
  });
  $("#rmTaskForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const { text, team, due } = e.target.elements;
    if (!text.value.trim() || !due.value) return;
    store.tasks.push({
      id: `u${Date.now()}`,
      text: text.value.trim(),
      team: team.value,
      due: due.value,
      status: "todo",
    });
    save();
    e.target.reset();
    tasks();
  });

  /* ---------- who am I: my posts and what each one asks of me ---------- */
  const everyone = [
    ...new Set(
      SEATS.flatMap((s) => [s.holder, ...(s.assistants ?? [])])
        .filter(Boolean)
        .map((p) => p.name),
    ),
  ];
  // the demo login has no real member behind it, so start with someone who is in three teams
  let person = everyone.includes(me)
    ? me
    : everyone.includes(store.viewAs)
      ? store.viewAs
      : "Rakib Hossain";
  if (!everyone.includes(person)) person = everyone[0];

  const postsOf = (name) =>
    SEATS.flatMap((s) => {
      const lead = s.holder?.name === name;
      if (!lead && !(s.assistants ?? []).some((p) => p?.name === name))
        return [];
      const dept = DEPARTMENTS.find((d) => d.seat === s.id);
      return [
        {
          seat: s,
          lead,
          post: lead ? s.post : (s.assistantPost ?? `Assistant ${s.post}`),
          team: dept?.name ?? s.post,
          duties: s.duties ?? dept?.duties ?? [],
        },
      ];
    }).sort((a, b) => b.lead - a.lead);

  function profile() {
    me = person;
    const posts = postsOf(person);
    $("#rmHello").textContent = "Welcome to the council room";
    $("#rmName").textContent = person;
    $("#rmPosts").innerHTML = posts
      .map(
        (p) =>
          `<li>${esc(p.post)}${p.lead && p.seat.assistants ? " · Leader" : ""}</li>`,
      )
      .join("");
    $("#rmRoles").innerHTML = posts
      .map((p, i) => {
        const mates = [p.seat.holder, ...(p.seat.assistants ?? [])]
          .filter((m) => m && m.name !== person)
          .map((m) => m.name);
        return `<article class="rmCard rmRole" style="--i:${i}">
          <p class="rmTag">${p.lead ? "You lead this" : "You assist here"}</p>
          <h2>${esc(p.team)}</h2>
          <p>${esc(GUIDE[p.seat.id] ?? GUIDE.member)}</p>
          ${p.lead ? "" : `<p><b>When ${esc(p.seat.holder?.name ?? "the leader")} is away, you act as leader.</b></p>`}
          <ul>${p.duties.map((d) => `<li>${esc(d)}</li>`).join("")}</ul>
          ${mates.length ? `<small>With ${esc(mates.join(", "))}</small>` : ""}
        </article>`;
      })
      .join("");
    $("#rmRoles").classList.toggle("single", posts.length < 2);
    $("#rmRoles").scrollLeft = 0;
    pager();
    assignments();
  }

  const rail = $("#rmRoles");
  const current = () => {
    const mid = rail.scrollLeft + rail.clientWidth / 2;
    const gaps = [...rail.children].map((c) =>
      Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid),
    );
    // at either end, the first or last card is the current one
    if (rail.scrollLeft < 8) return 0;
    if (rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 8)
      return gaps.length - 1;
    return gaps.indexOf(Math.min(...gaps));
  };
  function pager() {
    const n = rail.children.length;
    $("#rmPager").hidden = n < 2;
    if (n < 2) return;
    const at = current();
    $("#rmAt").textContent = `Team ${at + 1} of ${n}`;
  }
  rail.addEventListener("scroll", () => requestAnimationFrame(pager), {
    passive: true,
  });
  $("#rmPager").addEventListener("click", (e) => {
    const step = Number(e.target.closest("[data-step]")?.dataset.step);
    if (!step) return;
    const card =
      rail.children[
        Math.min(rail.children.length - 1, Math.max(0, current() + step))
      ];
    rail.scrollTo({
      left: card.offsetLeft - (rail.clientWidth - card.offsetWidth) / 2,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  });

  const viewAs = $("#rmViewAs");
  everyone.forEach((n) => viewAs.add(new Option(n)));
  viewAs.value = person;
  viewAs.addEventListener("change", () => {
    person = store.viewAs = viewAs.value;
    save();
    profile();
    meeting();
    talk();
  });

  /* ---------- assignments ---------- */
  const teamOf = (id) =>
    DEPARTMENTS.find((d) => d.seat === id)?.name ??
    SEATS.find((s) => s.id === id)?.post ??
    "Council";
  const ticked = (a) => (store.ticks[a.id] ?? []).length;
  const whole = (a) => Math.max(a.steps.length, 1);
  const body_ = (a, own) => `
    ${a.note ? `<p>${esc(a.note)}</p>` : ""}
    ${
      a.steps.length
        ? `<ol class="rmSteps">${a.steps
            .map((s, i) =>
              own
                ? `<li><label><input type="checkbox" data-job="${a.id}" data-step-no="${i}" ${store.ticks[a.id]?.includes(i) ? "checked" : ""} /><span>${esc(s)}</span></label></li>`
                : `<li>${esc(s)}</li>`,
            )
            .join("")}</ol>`
        : own
          ? `<label class="rmDone"><input type="checkbox" data-job="${a.id}" data-step-no="0" ${ticked(a) ? "checked" : ""} /> Done</label>`
          : ""
    }`;

  function mineList() {
    const mine = ASSIGNMENTS.filter((a) => a.person === person);
    $("#rmMine").innerHTML = mine.length
      ? mine
          .map(
            (
              a,
              i,
            ) => `<li class="rmCard rmJob ${ticked(a) === whole(a) ? "complete" : ""}" data-card="${a.id}" style="--i:${i}">
          <p class="rmTag"><span>${esc(teamOf(a.team))}</span><time>${esc(a.time)}</time></p>
          <h2>${esc(a.title)}</h2>${body_(a, true)}
          <div class="rmBar" style="--p:${(ticked(a) / whole(a)) * 100}%"><i></i></div></li>`,
          )
          .join("")
      : `<li class="rmCard">No assignment for you in this programme yet.</li>`;
  }
  function allList() {
    const team = $("#rmTeam").value;
    const list = ASSIGNMENTS.filter((a) => !team || a.team === team);
    $("#rmAll").innerHTML = list.length
      ? list
          .map(
            (a) => `<details class="rmCard" data-view="${a.id}">
          <summary><b>${esc(a.person)}${a.person === person ? " (you)" : ""}</b><span>${esc(a.title)}</span><small>${esc(teamOf(a.team))} · ${esc(a.time)}${ticked(a) === whole(a) ? " · ✓ done" : ""}</small></summary>
          ${body_(a, false)}</details>`,
          )
          .join("")
      : `<p class="rmCard">No assignment for this team yet.</p>`;
  }
  function assignments() {
    mineList();
    allList();
  }
  const days = Math.max(
    0,
    Math.ceil((new Date(PROGRAMME.date) - Date.now()) / 86400000),
  );
  $("#rmProg").innerHTML =
    `<p class="rmTag">Coming programme</p><h2>${esc(PROGRAMME.name)}</h2><p>${date(PROGRAMME.date)} · ${esc(PROGRAMME.place)} · <b>${days} days to go</b></p>`;
  $("#rmTeam").add(new Option("All teams", ""));
  [...new Set(ASSIGNMENTS.map((a) => a.team))].forEach((id) =>
    $("#rmTeam").add(new Option(teamOf(id), id)),
  );
  $("#rmTeam").addEventListener("change", allList);
  $("#rmMine").addEventListener("change", (e) => {
    const box = e.target.closest("[data-job]");
    if (!box) return;
    const id = box.dataset.job;
    const n = Number(box.dataset.stepNo);
    const set = new Set(store.ticks[id] ?? []);
    box.checked ? set.add(n) : set.delete(n);
    store.ticks[id] = [...set];
    save();
    // update this card in place so nothing jumps
    const a = ASSIGNMENTS.find((x) => x.id === id);
    const card = box.closest("[data-card]");
    card.classList.toggle("complete", ticked(a) === whole(a));
    $(".rmBar", card).style.setProperty(
      "--p",
      `${(ticked(a) / whole(a)) * 100}%`,
    );
    allList();
  });

  /* ---------- tabs ---------- */
  const names = $$("[data-tab]").map((t) => t.dataset.tab);
  function show(name, focus) {
    $$("[data-tab]").forEach((t) => {
      const on = t.dataset.tab === name;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    $$(".rmPanel").forEach((p) => (p.hidden = p.id !== `panel-${name}`));
    history.replaceState(null, "", `#${name}`);
    if (name === "talk") talk();
  }
  $$("[data-tab]").forEach((t) => {
    t.addEventListener("click", () => show(t.dataset.tab));
    t.addEventListener("keydown", (e) => {
      const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (step)
        show(
          names[
            (names.indexOf(t.dataset.tab) + step + names.length) % names.length
          ],
          true,
        );
    });
  });

  profile();
  notices();
  meeting();
  tasks();
  show(
    names.includes(location.hash.slice(1)) ? location.hash.slice(1) : "mine",
  );

  /* ---------- the tent ---------- */
  const tent = document.createElement("div");
  tent.className = "rmWorld";
  tent.setAttribute("aria-hidden", "true");
  tent.innerHTML = `<i class="wall"></i><i class="flap left"></i><i class="flap right"></i><i class="light"></i>
    <svg class="lantern" viewBox="0 0 60 120"><path class="cord" d="M30 0v34"/><path class="cap" d="M16 44h28l-6-12H22Z"/><rect class="glass" x="17" y="44" width="26" height="40" rx="9"/><path class="flame" d="M30 54c3 8 8 11 8 18a8 8 0 0 1-16 0c0-7 5-10 8-18Z"/><path class="cap" d="M14 84h32v9H14Z"/></svg>
    ${Array.from({ length: 16 }, (_, i) => `<i class="mote" style="--x:${(i * 61) % 100}%;--y:${(i * 37) % 90}%;--d:${(i % 7) * 0.8}s"></i>`).join("")}`;
  body.prepend(tent);
  const tint = () =>
    body.classList.contains("rm-plain")
      ? clearHeaderTint()
      : setHeaderTint({ h: 34, s: 60, h2: 14, hiL: "#8a5312", hiD: "#ffcf7a" });
  tint();
  $("#rmSwitch").addEventListener("click", (e) => {
    const plain = body.classList.toggle("rm-plain");
    e.currentTarget.setAttribute("aria-checked", String(!plain));
    tint();
  });

  /* lantern light follows the pointer; cards tilt */
  if (
    matchMedia("(pointer: fine)").matches &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    let held;
    addEventListener("pointermove", (e) => {
      if (body.classList.contains("rm-plain")) return;
      tent.style.setProperty(
        "--mx",
        `${((e.clientX / innerWidth) * 100).toFixed(1)}%`,
      );
      tent.style.setProperty(
        "--my",
        `${((e.clientY / innerHeight) * 100).toFixed(1)}%`,
      );
      const card = e.target.closest?.(
        ".rmList .rmCard:not(details), .rmBoard .rmCard, .rmRole",
      );
      if (card?.contains(document.activeElement)) return;
      if (card !== held) held?.style.removeProperty("transform");
      held = card;
      if (!card) return;
      const b = card.getBoundingClientRect();
      card.style.transform = `perspective(800px) rotateY(${(((e.clientX - b.left) / b.width - 0.5) * 7).toFixed(2)}deg) rotateX(${((0.5 - (e.clientY - b.top) / b.height) * 7).toFixed(2)}deg)`;
    });
  }
}
