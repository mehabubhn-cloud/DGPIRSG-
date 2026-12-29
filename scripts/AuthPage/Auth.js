/* ==========================================================================
   Log in / Sign up — front-end demo.
   Nothing is checked, sent or saved. Passwords are never stored.
   The demo session (role + name) lives in sessionStorage until the tab closes.
   ========================================================================== */
import { renderHeader } from "../component/header.js";
import { renderFooter } from "../component/footer.js";

renderHeader("#mainHeader", "off");
renderFooter("#footer");

/* EDIT: departments shown in the sign-up form */
const DEPARTMENTS = [
  "Architecture",
  "Automobile",
  "Chemical",
  "Civil",
  "Computer",
  "Electrical",
  "Electronics",
  "Environmental",
  "Food",
  "Mechanical",
  "Power",
  "Refrigeration and Air Conditioning",
];

const PROFILE = "../../HTML/privetProfilePage/privetProfile.html";
const DEMO = {
  rover: { role: "rover", name: "Demo Rover" },
  council: { role: "council", name: "Demo Council Member" },
  alumni: { role: "alumni", name: "Demo Alumni" },
};

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const emit = (name, detail) =>
  document.dispatchEvent(new CustomEvent(name, { detail }));

const card = $(".auCard");
const loginForm = $("#loginForm");
const forgotForm = $("#forgotForm");
const regForm = $("#regForm");
const narrow = matchMedia("(max-width: 860px)");
const calm = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches ||
  document.body.classList.contains("au-still");

/* ---------- options ---------- */
function fill(select, items) {
  items.forEach((item) => select.add(new Option(item)));
}
const f = regForm.elements;
fill(f.department, DEPARTMENTS);
fill(f.semester, ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"]);
const thisYear = new Date().getFullYear();
fill(
  f.year,
  Array.from({ length: 45 }, (_, i) => thisYear - i),
);

/* ---------- switching between Log in and Sign up ---------- */
let switching = false;

function paint(view) {
  card.dataset.view = view;
  $$(".auTabs [data-go]").forEach((tab) =>
    tab.setAttribute("aria-selected", String(tab.dataset.go === view)),
  );
  $$(".auPane").forEach((pane) => {
    const on = pane.id === `pane-${view}`;
    pane.classList.toggle("is-on", on);
    pane.inert = !on;
  });
  $$(".auSlideFace").forEach(
    (face) => (face.inert = !face.classList.contains(`auSlideFace--${view}`)),
  );
  document.title = `${view === "login" ? "Log in" : "Sign up"} | DGPIRS Rover Hub`;
}

function go(view, animate = true) {
  if (view === card.dataset.view && animate) return;
  if (switching) return;
  history.replaceState(null, "", `#${view}`);
  emit("au:tab", { view });

  // phones: the card turns over; wide screens: CSS slides the picture panel
  if (!animate || !narrow.matches || calm() || !card.animate) {
    paint(view);
    return;
  }
  switching = true;
  const way = view === "register" ? 1 : -1;
  const out = card.animate(
    [
      { transform: "perspective(1200px) rotateY(0)" },
      { transform: `perspective(1200px) rotateY(${90 * way}deg)` },
    ],
    { duration: 280, easing: "ease-in", fill: "forwards" },
  );
  out.onfinish = () => {
    paint(view);
    out.cancel();
    const back = card.animate(
      [
        { transform: `perspective(1200px) rotateY(${-90 * way}deg)` },
        { transform: "perspective(1200px) rotateY(0)" },
      ],
      { duration: 340, easing: "cubic-bezier(.22,1,.36,1)" },
    );
    back.onfinish = back.oncancel = () => (switching = false);
  };
}

$$("[data-go]").forEach((btn) =>
  btn.addEventListener("click", () => go(btn.dataset.go)),
);
addEventListener("hashchange", () =>
  go(location.hash === "#register" ? "register" : "login"),
);

function stage(name) {
  const el = $(`[data-stage="${name}"]`);
  $$(".auStage", el.parentElement).forEach((s) => (s.hidden = s !== el));
  $("input, a, button", el)?.focus({ preventScroll: true });
}
$$("[data-stage-go]").forEach((btn) =>
  btn.addEventListener("click", () => stage(btn.dataset.stageGo)),
);

/* ---------- show / hide password ---------- */
$$("[data-eye]").forEach((btn) =>
  btn.addEventListener("click", () => {
    const input = btn.previousElementSibling;
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    btn.textContent = show ? "Hide" : "Show";
    btn.setAttribute("aria-pressed", String(show));
    btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
  }),
);

/* ---------- validation ---------- */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^(?:\+?88)?01[3-9]\d{8}$/;
const cleanPhone = (v) => v.replace(/[\s-]/g, "");

const RULES = {
  id: (v) =>
    EMAIL.test(v) || PHONE.test(cleanPhone(v)) || /^[a-z0-9-]{4,20}$/i.test(v)
      ? ""
      : "Enter a valid email, phone number or BS ID.",
  name: (v) => (v.length >= 3 ? "" : "Enter your full name."),
  email: (v) => (EMAIL.test(v) ? "" : "Enter a valid email address."),
  phone: (v) =>
    PHONE.test(cleanPhone(v))
      ? ""
      : "Enter an 11-digit number starting with 01.",
  roll: (v) =>
    /^\d{4,10}$/.test(v) ? "" : "Enter your roll number (digits only).",
  bsid: (v) =>
    !v || /^[a-z0-9-]{4,20}$/i.test(v)
      ? ""
      : "Use 4–20 letters, numbers or hyphens.",
  password: (v, form) =>
    form === loginForm ? "" : v.length >= 8 ? "" : "Use at least 8 characters.",
  confirm: (v) => (v === f.password.value ? "" : "The passwords don't match."),
};

function problem(input, form) {
  if (input.type === "checkbox")
    return input.checked ? "" : "Please tick this to continue.";
  const value = input.type === "password" ? input.value : input.value.trim();
  if (!value)
    return input.required
      ? input.tagName === "SELECT"
        ? "Choose one."
        : "This is needed."
      : "";
  return RULES[input.name]?.(value, form) ?? "";
}

function check(input, form, show = true) {
  const message = problem(input, form);
  if (show) {
    const box = input.closest(".auField, .auCheck");
    const err = $(".auErr", box);
    box.classList.toggle("is-bad", Boolean(message));
    box.classList.toggle(
      "is-good",
      !message && Boolean(input.value) && input.type !== "checkbox",
    );
    input.setAttribute("aria-invalid", String(Boolean(message)));
    if (err) err.textContent = message;
  }
  return !message;
}

const active = (root) =>
  $$("input:not([type=radio]), select", root).filter(
    (el) => !el.closest("[data-when][hidden]"),
  );

function validate(root, form) {
  const bad = active(root).filter((el) => !check(el, form));
  if (bad.length) {
    bad[0].focus();
    shake();
  }
  return !bad.length;
}

function shake() {
  if (calm()) return;
  card.animate(
    [0, -9, 8, -5, 3, 0].map((x) => ({ transform: `translateX(${x}px)` })),
    { duration: 380 },
  );
}

/* While a finger or mouse button is down, wait before showing an error:
   the new line of text would move the control out from under the click. */
let pressing = false;
addEventListener("pointerdown", () => (pressing = true), true);
["pointerup", "pointercancel"].forEach((type) =>
  addEventListener(type, () => setTimeout(() => (pressing = false)), true),
);
function afterPress(run) {
  if (!pressing) return run();
  const done = () => {
    removeEventListener("pointerup", done);
    removeEventListener("pointercancel", done);
    setTimeout(run);
  };
  addEventListener("pointerup", done);
  addEventListener("pointercancel", done);
}

[loginForm, forgotForm, regForm].forEach((form) => {
  form.addEventListener("input", (e) => {
    if (e.target.closest(".is-bad")) check(e.target, form);
  });
  form.addEventListener("focusout", (e) => {
    if (
      e.target.matches(
        "input:not([type=radio]):not([type=checkbox]), select",
      ) &&
      e.target.value
    )
      afterPress(() => check(e.target, form));
  });
});

/* ---------- log in ---------- */
function readSession() {
  try {
    return JSON.parse(sessionStorage.getItem("dgpirs-session"));
  } catch {
    return null;
  }
}
function writeSession(session) {
  try {
    if (session)
      sessionStorage.setItem("dgpirs-session", JSON.stringify(session));
    else sessionStorage.removeItem("dgpirs-session");
    return true;
  } catch {
    return false;
  }
}

function showSigned(session, title) {
  $("#signedTitle").textContent = title;
  $("#signedText").textContent = `Signed in as ${session.name} (demo).`;
  stage("signed");
}

function signIn(session) {
  const kept = writeSession(session);
  renderHeader("#mainHeader", "off");
  showSigned(session, "You're in");
  if (!kept)
    $("#signedText").textContent +=
      " Your browser blocks storage, so other pages won't remember it.";
  emit("au:login");
  if (kept) redirect = setTimeout(() => location.assign(PROFILE), 3200);
}
let redirect;

loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!validate(loginForm, loginForm)) return;
  signIn(DEMO.rover);
  loginForm.reset();
});
$$("[data-demo]").forEach((btn) =>
  btn.addEventListener("click", () => signIn(DEMO[btn.dataset.demo])),
);
loginForm.addEventListener("input", () => {
  const { id, password } = loginForm.elements;
  emit("au:typing", {
    ratio: Math.min((id.value.length + password.value.length) / 24, 1),
  });
});

$("#logoutHere").addEventListener("click", () => {
  clearTimeout(redirect);
  writeSession(null);
  renderHeader("#mainHeader", "off");
  emit("au:logout");
  stage("login");
});

forgotForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!validate(forgotForm, forgotForm)) return;
  $("#forgotNote").textContent =
    "In the finished site a reset link would be sent now. Nothing is sent in this demo.";
});

/* ---------- sign up ---------- */
const sets = $$("fieldset", regForm);
const steps = $$("#auSteps [data-step]");
let step = 0;

function syncStatus() {
  const alumni = f.alumni.value === "yes";
  // an alumnus of the group has already left the institute
  const current = $('input[name="status"][value="current"]', regForm);
  current.disabled = alumni;
  if (alumni) f.status.value = "former";
  $$("[data-when]", regForm).forEach(
    (el) => (el.hidden = el.dataset.when !== f.status.value),
  );
}

function progress() {
  const need = sets.flatMap((set) => active(set)).filter((el) => el.required);
  const done = need.filter(
    (el) => (el.value || el.type === "checkbox") && !problem(el, regForm),
  ).length;
  const ratio = done / need.length;
  emit("au:progress", { ratio });
  $("#auSteps").style.setProperty("--walk", ratio.toFixed(3));
  steps.forEach((btn, i) => {
    const req = active(sets[i]).filter((el) => el.required);
    btn.classList.toggle(
      "done",
      req.every(
        (el) => !problem(el, regForm) && (el.type !== "checkbox" || el.checked),
      ),
    );
  });
}

function showStep(next) {
  const way = next > step ? 1 : -1;
  step = next;
  sets.forEach((set, i) => (set.hidden = i !== step));
  steps.forEach((btn, i) => btn.toggleAttribute("aria-current", i === step));
  $("#regBack").hidden = step === 0;
  $("#regNext").textContent =
    step === sets.length - 1 ? "Send request" : "Next";
  if (!calm()) {
    sets[step].animate?.(
      [
        { opacity: 0, transform: `translateX(${36 * way}px)` },
        { opacity: 1, transform: "none" },
      ],
      { duration: 380, easing: "cubic-bezier(.22,1,.36,1)" },
    );
  }
}

steps.forEach((btn) =>
  btn.addEventListener("click", () => {
    const target = Number(btn.dataset.step);
    if (target > step) {
      for (let i = step; i < target; i++) {
        showStep(i);
        if (!validate(sets[i], regForm)) return;
      }
    }
    showStep(target);
  }),
);
$("#regBack").addEventListener("click", () => showStep(step - 1));

regForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!validate(sets[step], regForm)) return;
  if (step < sets.length - 1) {
    showStep(step + 1);
    $("input:not([type=radio]), select", sets[step])?.focus({
      preventScroll: true,
    });
    return;
  }
  const missed = sets.findIndex((set) =>
    active(set).some((el) => problem(el, regForm)),
  );
  if (missed > -1) {
    showStep(missed);
    validate(sets[missed], regForm);
    return;
  }
  const first = f.name.value.trim().split(/\s+/)[0];
  $("#waitText").textContent =
    `Thanks, ${first}. You can use your account after an admin approves it.`;
  keepRequest();
  stage("waiting");
  emit("au:complete");
});

/* DEMO: keep the join request in this tab so "My Applications" can show it.
   The password is never kept. Phase 3 sends this to the server instead. */
function keepRequest() {
  const sent = Object.fromEntries(
    [...new FormData(regForm)].filter(
      ([key, value]) =>
        value && !["password", "confirm", "agree"].includes(key),
    ),
  );
  try {
    sessionStorage.setItem(
      "dgpirs-join",
      JSON.stringify({ ...sent, sentAt: new Date().toISOString() }),
    );
  } catch {
    /* storage blocked */
  }
}

regForm.addEventListener("input", progress);
regForm.addEventListener("change", () => {
  syncStatus();
  progress();
});
f.password.addEventListener("input", () => {
  const v = f.password.value;
  const score =
    v.length < 8
      ? v
        ? 1
        : 0
      : /\d/.test(v) &&
          /[a-z]/i.test(v) &&
          (v.length >= 12 || /[^a-z0-9]/i.test(v))
        ? 3
        : 2;
  const meter = $("#auMeter");
  meter.dataset.score = score;
  $("b", meter).textContent = [
    "At least 8 characters",
    "Too short",
    "Good",
    "Strong",
  ][score];
});

$("#regAgain").addEventListener("click", () => {
  regForm.reset();
  $$(".is-bad, .is-good", regForm).forEach((el) =>
    el.classList.remove("is-bad", "is-good"),
  );
  $$(".auErr", regForm).forEach((el) => (el.textContent = ""));
  delete $("#auMeter").dataset.score;
  $("#auMeter b").textContent = "At least 8 characters";
  syncStatus();
  showStep(0);
  stage("form");
  progress();
});

/* ---------- start ---------- */
// opening straight on #register should not play the slide
document.body.classList.add("au-boot");
requestAnimationFrame(() =>
  requestAnimationFrame(() => document.body.classList.remove("au-boot")),
);
paint(location.hash === "#register" ? "register" : "login");
emit("au:tab", { view: card.dataset.view });
syncStatus();
showStep(0);
progress();
const session = readSession();
if (session?.name) showSigned(session, "You're already in");
