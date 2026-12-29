// Settings page — front-end demo only. Nothing is stored or sent anywhere.
import { renderHeader } from "../component/header.js";
import { renderFooter } from "../component/footer.js";

renderHeader("#mainHeader", "off");
renderFooter("#mainFooter");

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const form = $("#setForm");
const sections = $$(".setSection");
const links = $$(".setNav a");
const search = $("#setSearch");
const saveBar = $("#setSaveBar");
const toastBox = $("#setToast");
let current = sections[0].dataset.sec;

/* ---------- side navigation ---------- */
function show(id) {
  if (!sections.some((s) => s.dataset.sec === id)) id = sections[0].dataset.sec;
  current = id;
  sections.forEach((s) => (s.hidden = s.dataset.sec !== id));
  links.forEach((a) => {
    const on = a.dataset.sec === id;
    a.classList.toggle("active", on);
    on
      ? a.setAttribute("aria-current", "page")
      : a.removeAttribute("aria-current");
    // keep the active tab visible in the phone tab strip
    if (on)
      a.parentElement.scrollTo({ left: a.offsetLeft - 16, behavior: "smooth" });
  });
}

links.forEach((a) =>
  a.addEventListener("click", (ev) => {
    ev.preventDefault();
    clearSearch();
    history.replaceState(null, "", "#" + a.dataset.sec);
    show(a.dataset.sec);
    const top = $(".setShell").getBoundingClientRect().top + scrollY - 80;
    if (scrollY > top) scrollTo({ top, behavior: "smooth" });
  }),
);
addEventListener("hashchange", () => show(location.hash.slice(1)));

/* ---------- search ---------- */
const rows = $$(".setRow", form);
const titles = rows.map((r) => $(".setLabel", r).textContent);

function mark(el, text, words) {
  el.textContent = "";
  const lower = text.toLowerCase();
  const word = words.find((w) => lower.includes(w));
  if (!word) return el.append(text);
  const i = lower.indexOf(word);
  const m = document.createElement("mark");
  m.textContent = text.slice(i, i + word.length);
  el.append(text.slice(0, i), m, text.slice(i + word.length));
}

function runSearch() {
  const words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
  const searching = words.length > 0;
  let total = 0;

  rows.forEach((row, i) => {
    const card = row.closest(".setCard");
    const section = row.closest(".setSection");
    const hay = [
      $(".setText", row).textContent,
      row.dataset.keys,
      card.querySelector("h2").textContent,
      section.querySelector("h1").textContent,
    ]
      .join(" ")
      .toLowerCase();
    const hit = words.every((w) => hay.includes(w));
    row.hidden = !hit;
    if (hit) total++;
    mark($(".setLabel", row), titles[i], words);
  });

  $$(".setCard", form).forEach(
    (c) => (c.hidden = !$(".setRow:not([hidden])", c)),
  );
  sections.forEach((s) => {
    const n = $$(".setRow:not([hidden])", s).length;
    const link = links.find((a) => a.dataset.sec === s.dataset.sec);
    link.querySelector("em").textContent = searching && n ? n : "";
    link.classList.toggle("dim", searching && !n);
    if (searching) s.hidden = !n;
  });

  $("#setEmpty").hidden = !(searching && !total);
  $("#setResult").textContent =
    searching && total ? `${total} setting${total > 1 ? "s" : ""} found` : "";
  document.body.classList.toggle("set-searching", searching);
  if (!searching) show(current);
}

function clearSearch() {
  if (!search.value) return;
  search.value = "";
  runSearch();
}

search.addEventListener("input", runSearch);
addEventListener("keydown", (ev) => {
  const typing = ev.target.matches("input, textarea, select");
  const shortcuts = form.elements.shortcuts.checked;
  if (ev.key === "/" && !typing && shortcuts) {
    ev.preventDefault();
    search.focus();
  } else if (ev.key === "Escape" && ev.target === search) {
    clearSearch();
  }
});

/* ---------- unsaved changes ---------- */
const fields = $$("input, select, textarea", form).filter(
  (f) => f.type !== "file" && !f.readOnly && f.name !== "report",
);
const read = (f) =>
  f.type === "checkbox" || f.type === "radio" ? f.checked : f.value;
const write = (f, v) =>
  f.type === "checkbox" || f.type === "radio" ? (f.checked = v) : (f.value = v);
const defaults = fields.map(read);
let saved = [...defaults];
let photo = "";
let savedPhoto = "";

function refresh() {
  const dirty =
    photo !== savedPhoto || fields.some((f, i) => read(f) !== saved[i]);
  saveBar.classList.toggle("show", dirty);
  saveBar.inert = !dirty;
}

function syncExtras() {
  $$("[data-count]", form).forEach(
    (t) =>
      (t.nextElementSibling.textContent = `${t.value.length} / ${t.maxLength}`),
  );

  const quiet = form.elements.quiet.checked;
  form.elements.quietFrom.disabled = form.elements.quietTo.disabled = !quiet;

  const pw = form.elements.pwNew.value;
  const again = form.elements.pwAgain.value;
  const score = [
    pw.length >= 8,
    /[a-z]/.test(pw) && /[A-Z]/.test(pw),
    /\d/.test(pw),
    /[^A-Za-z0-9]/.test(pw),
  ].filter(Boolean).length;
  const meter = $(".setMeter");
  meter.dataset.score = pw ? Math.max(score, 1) : 0;
  $("#pwHint").textContent = pw
    ? ["Weak", "Weak", "Fair", "Good", "Strong"][score]
    : "";
  const match = $("#pwMatch");
  match.textContent = again
    ? again === pw
      ? "Passwords match"
      : "Passwords do not match"
    : "";
  match.classList.toggle("bad", !!again && again !== pw);
}

function setPhoto(src) {
  photo = src;
  const box = $("#avatar");
  box.style.backgroundImage = src ? `url("${src}")` : "";
  box.classList.toggle("has", !!src);
}

form.addEventListener("submit", (ev) => ev.preventDefault());
form.addEventListener("input", () => {
  syncExtras();
  refresh();
});
form.addEventListener("change", () => {
  syncExtras();
  refresh();
});

$("#photoInput").addEventListener("change", (ev) => {
  const file = ev.target.files[0];
  ev.target.value = "";
  if (!file) return;
  if (!/^image\/(png|jpeg)$/.test(file.type) || file.size > 2 * 1024 * 1024)
    return toast("Choose a JPG or PNG under 2 MB.");
  const reader = new FileReader();
  reader.onload = () => {
    setPhoto(reader.result);
    refresh();
  };
  reader.readAsDataURL(file);
});

function restore(values) {
  fields.forEach((f, i) => write(f, values[i]));
  syncExtras();
  refresh();
}

/* ---------- toast and dialog ---------- */
let toastTimer;
function toast(text) {
  toastBox.textContent = text;
  toastBox.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastBox.classList.remove("show"), 2600);
}

const dialog = $("#setDialog");
const dialogInput = $("#dialogInput");
dialogInput.addEventListener(
  "input",
  () => ($("#dialogOk").disabled = dialogInput.value.trim() !== "CONFIRM"),
);
dialogInput.addEventListener("keydown", (ev) => {
  if (ev.key !== "Enter") return;
  ev.preventDefault();
  if (!$("#dialogOk").disabled) dialog.close("ok");
});
dialog.addEventListener("close", () => {
  if (dialog.returnValue === "ok")
    toast("Demo only: your account was not changed.");
});

/* ---------- buttons ---------- */
const actions = {
  demo: (b) => toast("Demo: " + b.dataset.msg),
  reveal(b) {
    const input = b.previousElementSibling;
    const on = input.type === "password";
    input.type = on ? "text" : "password";
    b.textContent = on ? "Hide" : "Show";
    b.setAttribute("aria-label", on ? "Hide password" : "Show password");
    b.setAttribute("aria-pressed", on);
  },
  removePhoto() {
    setPhoto("");
    refresh();
  },
  clearSearch() {
    clearSearch();
    search.focus();
  },
  discard() {
    setPhoto(savedPhoto);
    restore(saved);
    toast("Changes discarded.");
  },
  save() {
    const { pwNew, pwAgain } = form.elements;
    if (pwNew.value !== pwAgain.value)
      return toast("The new passwords do not match.");
    const bad = fields.find((f) => !f.checkValidity());
    if (bad) {
      clearSearch();
      show(bad.closest(".setSection").dataset.sec);
      bad.focus();
      return toast("Please check the highlighted field.");
    }
    // passwords are never kept
    fields.forEach((f) => {
      if (/^pw/.test(f.name)) f.value = "";
    });
    saved = fields.map(read);
    savedPhoto = photo;
    syncExtras();
    refresh();
    toast("Demo only: changes are kept until you reload.");
  },
  reset() {
    setPhoto("");
    restore(defaults);
    toast("Settings returned to default. Save to keep them.");
  },
  confirm(b) {
    $("#dialogTitle").textContent = b.dataset.msg;
    dialogInput.value = "";
    $("#dialogOk").disabled = true;
    dialog.returnValue = "";
    dialog.showModal();
  },
};

$("#settingsPage").addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-act]");
  if (b) actions[b.dataset.act](b);
});

syncExtras();
show(location.hash.slice(1));
