/* ==========================================================================
   Privacy and rules: fills the page, and shows (and deletes) what this
   website has kept in the visitor's own browser.
   ========================================================================== */
import {
  renderHeader,
  setHeaderTint,
  clearHeaderTint,
} from "../component/header.js";
import { renderFooter } from "../component/footer.js";
import {
  APPROVED,
  UPDATED,
  NOW,
  STORED,
  COLLECT,
  RULES,
  RIGHTS,
} from "../../data/privacyData.js";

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
const still = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches ||
  body.classList.contains("pv-plain");

$("#pvUpdated").textContent = `Last updated ${UPDATED}`;
$("#pvDraft").hidden = APPROVED;
const cards = (list) =>
  list
    .map(
      ([icon, title, text], i) =>
        `<article class="pvCard pvReveal" style="--i:${i}"><span aria-hidden="true">${icon}</span><h3>${esc(title)}</h3><p>${esc(text)}</p></article>`,
    )
    .join("");
$("#pvNow").innerHTML = cards(NOW);
$("#pvRights").innerHTML = cards(RIGHTS);
$("#pvCollect").innerHTML = COLLECT.map(
  ([what, why, who]) =>
    `<details class="pvLine pvReveal" name="collect"><summary>${esc(what)}</summary><dl><dt>Why</dt><dd>${esc(why)}</dd><dt>Who sees it</dt><dd>${esc(who)}</dd></dl></details>`,
).join("");
$("#pvRules").innerHTML = RULES.map(
  ([title, text], i) =>
    `<li class="pvReveal" style="--i:${i % 2}"><b>${esc(title)}</b><span>${esc(text)}</span></li>`,
).join("");

/* ---------- this browser ---------- */
const area = (where) => (where === "tab" ? sessionStorage : localStorage);
function held() {
  return STORED.filter(([key, , , where]) => {
    try {
      return area(where).getItem(key) !== null;
    } catch {
      return false;
    }
  });
}
function drawStore() {
  const list = held();
  $("#pvStore").innerHTML = list.length
    ? list
        .map(
          ([
            key,
            name,
            text,
            where,
          ]) => `<li><div><b>${esc(name)}</b><span>${esc(text)}</span><small>${where === "tab" ? "Kept until you close this tab" : "Kept on this device until deleted"}</small></div>
      <div class="pvActs"><button type="button" class="pvBtn small ghost" data-see="${key}">See it</button><button type="button" class="pvBtn small" data-drop="${key}">Delete</button></div></li>`,
        )
        .join("")
    : '<li class="pvEmpty">✨ Nothing from this website is stored in this browser.</li>';
  $("#pvWipe").hidden = !list.length;
}

/* a stored value as a readable list, never as markup */
function readable(value) {
  if (value === null || value === "") return "<i>empty</i>";
  if (Array.isArray(value))
    return value.length
      ? `<ol>${value.map((v) => `<li>${readable(v)}</li>`).join("")}</ol>`
      : "<i>empty</i>";
  if (typeof value === "object") {
    const rows = Object.entries(value);
    return rows.length
      ? `<dl>${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${readable(v)}</dd>`).join("")}</dl>`
      : "<i>empty</i>";
  }
  return esc(value);
}

const pop = $("#pvPop");
pop.addEventListener("close", () => body.classList.remove("pv-locked"));
$("#pvClose").addEventListener("click", () => pop.close());
pop.addEventListener("click", (e) => e.target === pop && pop.close());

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
function remove(key, where) {
  try {
    area(where).removeItem(key);
  } catch {
    /* storage blocked */
  }
}
function afterDelete() {
  /* the header shows who is logged in and the colour choice */
  renderHeader("#mainHeader", "off");
  drawStore();
  tint();
}
$("#pvStore").addEventListener("click", (e) => {
  const t = e.target.closest("button");
  if (!t) return;
  const item = STORED.find(
    ([key]) => key === (t.dataset.see ?? t.dataset.drop),
  );
  const [key, name, , where] = item;
  if (t.dataset.see) {
    const raw = area(where).getItem(key);
    let value;
    try {
      value = JSON.parse(raw);
    } catch {
      value = raw;
    }
    $("#pvPopTitle").textContent = name;
    $("#pvPopBody").innerHTML = readable(value);
    body.classList.add("pv-locked");
    pop.showModal();
    pop.focus({ preventScroll: true });
    pop.scrollTop = 0;
  } else if (sure(t)) {
    remove(key, where);
    afterDelete();
  }
});
$("#pvWipe").addEventListener("click", (e) => {
  if (!sure(e.currentTarget)) return;
  e.currentTarget.textContent = "Delete everything";
  delete e.currentTarget.dataset.sure;
  held().forEach(([key, , , where]) => remove(key, where));
  afterDelete();
});

/* ---------- section buttons, theme switch, reveal ---------- */
function tint() {
  if (body.classList.contains("pv-plain")) return clearHeaderTint();
  setHeaderTint({
    h: 222,
    s: 46,
    h2: 260,
    hiL: "hsl(222 60% 36%)",
    hiD: "hsl(222 85% 78%)",
  });
}
function onScroll() {
  const current = $$(".pvSection").findLast(
    (s) => s.getBoundingClientRect().top <= innerHeight * 0.45,
  );
  const atEnd =
    innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
  const id = atEnd ? "s-rights" : current?.id;
  $$("#pvNav a").forEach((a) => {
    const on = a.hash === `#${id}`;
    if (on && !a.classList.contains("on"))
      a.parentElement.scrollTo({
        left: a.offsetLeft - (a.parentElement.clientWidth - a.offsetWidth) / 2,
      });
    a.classList.toggle("on", on);
  });
}
addEventListener("scroll", onScroll, { passive: true });
$("#pvSwitch").addEventListener("click", (e) => {
  const anchor = $$(".pvSection").find(
    (s) => s.getBoundingClientRect().bottom > innerHeight * 0.4,
  );
  const before = anchor?.getBoundingClientRect().top;
  const plain = body.classList.toggle("pv-plain");
  e.currentTarget.setAttribute("aria-checked", String(!plain));
  if (anchor)
    scrollBy({
      top: anchor.getBoundingClientRect().top - before,
      behavior: "instant",
    });
  tint();
});

body.classList.add("pv-ready");
const seen = new IntersectionObserver(
  (entries) =>
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("seen");
      seen.unobserve(en.target);
    }),
  { rootMargin: "0px 0px -6% 0px" },
);
$$(".pvReveal").forEach((el) => seen.observe(el));
if (still()) $$(".pvReveal").forEach((el) => el.classList.add("seen"));

drawStore();
/* coming back to this tab after using another page */
addEventListener("pageshow", drawStore);
tint();
onScroll();
