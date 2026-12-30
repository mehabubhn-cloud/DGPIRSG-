// DGPIRS Hub home page: header, section bar, scenery switch and start-up.
import {
  renderHeader,
  setHeaderTint,
  clearHeaderTint,
} from "../component/header.js";
import { renderFooter } from "../component/footer.js";
import { LINKS, UNIT_COLORS } from "../../data/homeData.js";
import { $, $$, esc, reduced, loadData, session } from "./homeTools.js";
import { setupHero, showUnit } from "./homeHero.js";
import { setupSections } from "./homeSections.js";
import { setupScenery } from "./homeScenery.js";
import { setupSearch } from "./homeSearch.js";

renderHeader("#mainHeader");
renderFooter("#mainFooter");

const root = document.documentElement;
const bar = $("#hpBar");
const links = $("#hpLinks");
const lamp = $(".hpLamp", links);

/* ---------- where the sticky bars end ---------- */
const headBox = $("#mainHeader .header-container");
function measure() {
  const head = headBox ? headBox.offsetHeight : 72;
  root.style.setProperty("--hp-head", `${head}px`);
  root.style.setProperty("--hp-stack", `${head + bar.offsetHeight}px`);
}
if ("ResizeObserver" in window) {
  const watch = new ResizeObserver(measure);
  if (headBox) watch.observe(headBox);
  watch.observe(bar);
}
addEventListener("resize", measure, { passive: true });
measure();

/* ---------- subunit buttons change the top of the page only ---------- */
let unit = "all";
let scenery = true;

function tint() {
  const colour = UNIT_COLORS[unit];
  if (scenery && colour)
    setHeaderTint({
      h: colour.h,
      s: 46,
      h2: colour.h + 14,
      hiL: "#8a6414",
      hiD: "#e8c877",
    });
  else clearHeaderTint();
}

async function choose(code) {
  unit = code;
  $$(".hpUnits [data-unit]").forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.unit === code)),
  );
  tint();
  await showUnit(code);
  if (scrollY > 8) scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
}

document.addEventListener("click", (e) => {
  const button = e.target.closest("[data-unit]");
  if (button?.matches("button, .hpNode")) choose(button.dataset.unit);
});
document.addEventListener("keydown", (e) => {
  const node = e.target.closest?.(".hpNode");
  if (node && (e.key === "Enter" || e.key === " ")) {
    e.preventDefault();
    choose(node.dataset.unit);
  }
});

/* ---------- section links: the gold lamp follows the section on screen ---------- */
const anchors = $$("a", links);
let current = null;

function moveLamp() {
  const a = anchors.find((x) => x.classList.contains("on"));
  lamp.style.opacity = a ? "1" : "0";
  if (!a) return;
  lamp.style.width = `${a.offsetWidth}px`;
  lamp.style.transform = `translateX(${a.offsetLeft}px)`;
}

function spy() {
  const mark = innerHeight * 0.42;
  let id = "";
  anchors.forEach((a) => {
    const section = $(a.hash);
    if (section && section.getBoundingClientRect().top <= mark) id = a.hash;
  });
  if (scrollY + innerHeight >= root.scrollHeight - 4) id = "#s-join";
  $("#hpTop").classList.toggle("on", scrollY > 700);
  if (id === current) return;
  current = id;
  anchors.forEach((a) => {
    a.classList.toggle("on", a.hash === id);
    if (a.hash === id) a.setAttribute("aria-current", "true");
    else a.removeAttribute("aria-current");
  });
  moveLamp();
  const on = $("a.on", links);
  links.scrollTo({
    left: on ? on.offsetLeft - links.clientWidth / 2 + on.offsetWidth / 2 : 0,
    behavior: reduced ? "auto" : "smooth",
  });
}

let waiting = false;
addEventListener(
  "scroll",
  () => {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(() => {
      waiting = false;
      spy();
    });
  },
  { passive: true },
);
addEventListener("resize", moveLamp, { passive: true });
document.fonts?.ready.then(moveLamp);

/* in-page links land below the two sticky bars */
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#s-"]');
  if (!a) return;
  const section = $(a.getAttribute("href"));
  if (!section) return;
  e.preventDefault();
  const land = () =>
    section.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  /* the header gets shorter on the way down, so settle once more on arrival */
  addEventListener("scrollend", land, { once: true });
  land();
});
$("#hpTop").addEventListener("click", () =>
  scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }),
);

/* ---------- scenery switch: off shows the standard look ---------- */
$("#hpSwitch").addEventListener("click", (e) => {
  scenery = e.currentTarget.getAttribute("aria-checked") !== "true";
  e.currentTarget.setAttribute("aria-checked", String(scenery));
  /* keep the reader at the same place while the page changes height */
  const anchor = $$("#hp > section").find(
    (s) => s.getBoundingClientRect().bottom > innerHeight * 0.4,
  );
  const before = anchor?.getBoundingClientRect().top;
  document.body.classList.toggle("hp-art", scenery);
  tint();
  if (anchor && scrollY > 8)
    scrollBy({
      top: anchor.getBoundingClientRect().top - before,
      behavior: "instant",
    });
  current = null;
  spy();
});

/* ---------- join buttons depend on who is here ---------- */
const hour = Number(
  new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    hourCycle: "h23",
    timeZone: "Asia/Dhaka",
  }).format(new Date()),
);
const hello =
  hour < 5
    ? "Good night"
    : hour < 12
      ? "Good morning"
      : hour < 17
        ? "Good afternoon"
        : "Good evening";
$("#hpHello").textContent = session?.name
  ? `${hello}, ${session.name}.`
  : `${hello}, and welcome.`;
$$("[data-join]").forEach((a) => {
  a.href = session ? LINKS.progress : LINKS.register;
  a.textContent = session ? "Open my progress" : "Join the group";
});

/* ---------- start ---------- */
loadData().then((data) => {
  setupSections(data);
  setupSearch(data.members);
  spy();
});
setupHero();
setupScenery();
