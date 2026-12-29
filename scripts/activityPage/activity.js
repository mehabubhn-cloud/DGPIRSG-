/* activity.js - header/footer + sub-nav placement + active link + archive data hydration + FX. */
import { renderHeader } from "../component/header.js";
import { renderFooter } from "../component/footer.js";
import { initActivityPage } from "./activityRenderer.js";
import { initPhotoTree } from "./activityTree.js";
import { initExtras } from "./activityExtras.js";
import { initActivityFX } from "./activityFX.js";
import { initActivityTheme } from "./activityTheme.js";

renderHeader("#mainHeader", "off");
renderFooter();

const app = initActivityPage();
const viewer = app?.viewer;

initPhotoTree({ root: document.querySelector("#tree .tree"), viewer });
initExtras({ viewer });
initActivityFX();
initActivityTheme({ mode: "main" });

const page = document.getElementById("activityPage");
const header = document.getElementById("mainHeader");
const nav = document.getElementById("actNav");

function place() {
  const bottom = header ? header.getBoundingClientRect().bottom : 0;
  const gap = window.innerWidth < 768 ? 0 : 8;
  page.style.setProperty(
    "--act-nav-top",
    `${Math.max(Math.round(bottom), 0) + gap}px`,
  );
  if (nav) page.style.setProperty("--act-nav-h", `${nav.offsetHeight}px`);
}
place();
window.addEventListener("resize", place, { passive: true });
window.addEventListener("scroll", place, { passive: true });
window.addEventListener("load", place);

const links = [...document.querySelectorAll(".actNav a")];
const map = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
const io = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (e.isIntersecting) {
        links.forEach((l) => l.classList.remove("on"));
        map.get(e.target.id)?.classList.add("on");
      }
    }),
  { rootMargin: "-40% 0px -55% 0px" },
);
map.forEach((_, id) => {
  const s = document.getElementById(id);
  if (s) io.observe(s);
});
