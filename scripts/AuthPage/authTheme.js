/* ==========================================================================
   Log in / Sign up — theme
   One wide world: a riverside camp (Log in) and a mountain trail (Sign up),
   each with a day and a night version. auth.js talks to it with events:
   au:tab, au:progress, au:typing, au:login, au:logout, au:complete
   ========================================================================== */
import { setHeaderTint } from "../component/header.js";

const root = document.documentElement;
const calm = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches ||
  document.body.classList.contains("au-still");

/* seeded numbers, so the sky looks the same on every visit */
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const many = (n, make) => Array.from({ length: n }, (_, i) => make(i)).join("");

/* ---------- drawings ---------- */
const stretch = (cls, box, inner) =>
  `<svg class="${cls}" viewBox="${box}" preserveAspectRatio="none">${inner}</svg>`;
const prop = (cls, box, inner) =>
  `<svg class="${cls}" viewBox="${box}">${inner}</svg>`;

const pine = (cls, style) =>
  prop(
    `pine ${cls}`,
    "0 0 60 110",
    `<rect class="trunk" x="26" y="88" width="8" height="22"/>
     <path class="leaf" d="M30 2 50 36H40L56 64H43L60 94H0L17 64H4L20 36H10Z"/>`,
  ).replace("<svg", `<svg style="${style}"`);

const tent = (cls) =>
  `<div class="tent ${cls}"><i class="halo"></i>` +
  prop(
    "",
    "0 0 220 140",
    `<path class="cloth" d="M110 8 214 132H6Z"/><path class="side" d="M110 8 214 132h-52Z"/>
     <path class="door" d="M110 46 150 132H70Z"/><path class="flap left" d="M110 46 70 132h22Z"/>
     <path class="flap right" d="M110 46 150 132h-22Z"/><path class="rope" d="M110 8V0M32 100 0 136M188 100l32 36"/>`,
  ) +
  `</div>`;

const campfire =
  `<div class="fire"><i class="halo"></i>` +
  prop(
    "",
    "0 0 80 80",
    `<g class="flames"><path class="f1" d="M40 6c4 18 22 24 18 46-2 12-10 16-18 16s-18-6-18-18c0-14 14-20 18-44Z"/>
     <path class="f2" d="M40 30c3 10 12 14 10 26-1 8-5 11-10 11s-10-4-10-11c0-9 8-13 10-26Z"/></g>
     <path class="log" d="m12 66 56 10M68 66 12 76"/>`,
  ) +
  many(6, (i) => `<b class="spark x" style="--i:${i}"></b>`) +
  `</div>`;

const flag = (cls) =>
  `<div class="flag ${cls}">` +
  prop(
    "",
    "0 0 90 150",
    `<path class="pole" d="M8 150V6"/><path class="cloth" d="M10 10c24-10 40 12 70 2v40c-30 10-46-12-70-2Z"/>
   <path class="mark" d="M40 20c4 8 4 12 0 18-4-6-4-10 0-18Zm-12 9c8 0 11 3 12 10-7 0-11-3-12-10Zm24 0c-1 7-5 10-12 10 1-7 4-10 12-10Z"/>`,
  ) +
  `</div>`;

const cloud = (i) =>
  `<i class="cloud" style="--y:${8 + i * 11}%;--x:${[4, 78, 30, 90, 58][i]}%;--s:${(0.6 + rnd() * 0.7).toFixed(2)};--d:${55 + i * 17}s;--w:${-rnd() * 60}s">` +
  prop(
    "",
    "0 0 160 60",
    `<path d="M30 56a24 24 0 0 1 2-48c6 0 9 1 13 4C52 2 62-2 74-2c18 0 32 12 34 28 5-3 10-5 17-5a18 18 0 0 1 2 35Z"/>`,
  ) +
  `</i>`;

const balloon = (i) =>
  `<div class="balloon x b${i}">` +
  prop(
    "",
    "0 0 60 90",
    `<path class="env" d="M30 2C14 2 4 14 4 28c0 16 18 28 22 38h8c4-10 22-22 22-38C56 14 46 2 30 2Z"/>
   <path class="stripe" d="M30 2c-8 8-11 17-11 27 0 14 7 26 9 37h4c2-11 9-23 9-37 0-10-3-19-11-27Z"/>
   <path class="rope" d="m26 66 1 12M34 66l-1 12"/><rect class="basket" x="24" y="77" width="12" height="10" rx="2"/>`,
  ) +
  `</div>`;

const TRAIL =
  "M-10 478C150 440 270 500 430 462S640 430 735 470S905 455 880 380S800 300 865 250S945 190 915 130";

/* a row of tiny distant pines along a gently rolling line */
const forest = (cls, base, roll) => {
  let d = `M0 100`;
  for (let x = 0; x <= 1000; x += 11) {
    const y = base + Math.sin(x / 90) * roll;
    const h = 22 + rnd() * 34;
    d += `L${x - 7} ${y.toFixed(0)}L${x} ${(y - h).toFixed(0)}L${x + 7} ${y.toFixed(0)}`;
  }
  return stretch(`forest ${cls}`, "0 0 1000 100", `<path d="${d}L1000 100Z"/>`);
};

/* small things scattered on the ground */
const at_ = (x, y, extra = "") =>
  `left:${x.toFixed(1)}%;bottom:${y.toFixed(1)}%;${extra}`;
const item = (cls, box, inner, style = "") =>
  prop(cls, box, inner).replace("<svg", `<svg style="${style}"`);
const tufts = (n, top) =>
  many(n, () =>
    item(
      "tuft",
      "0 0 24 14",
      `<path d="M2 14Q4 6 1 2q6 4 7 12Q10 4 12 0q2 6 2 14q2-9 9-11q-4 5-4 11Z"/>`,
      at_(rnd() * 98, rnd() * top, `scale:${(0.7 + rnd() * 0.8).toFixed(2)}`),
    ),
  );
const flowers = (n, top) =>
  many(n, (i) =>
    item(
      `bloom c${i % 3}`,
      "0 0 16 24",
      `<path class="stem" d="M8 24V9"/><g class="petals"><circle cx="8" cy="4" r="3"/><circle cx="4" cy="8" r="3"/><circle cx="12" cy="8" r="3"/><circle cx="8" cy="11" r="3"/></g><circle class="eye" cx="8" cy="8" r="2"/>`,
      at_(rnd() * 98, rnd() * top),
    ),
  );
const rocks = (list) =>
  list
    .map(([x, y, s]) =>
      item(
        "rock",
        "0 0 60 34",
        `<path class="r1" d="M2 34Q4 14 20 12Q28 0 42 8q16 4 16 26Z"/><path class="r2" d="M20 12Q28 0 42 8L30 16Z"/>`,
        at_(x, y, `scale:${s}`),
      ),
    )
    .join("");
const bushes = (list) =>
  list
    .map(([x, y, s]) =>
      item(
        "bush",
        "0 0 80 44",
        `<path d="M4 44a16 16 0 0 1 8-28a18 18 0 0 1 28-8a19 19 0 0 1 28 9a15 15 0 0 1 8 27Z"/><g class="berry"><circle cx="24" cy="24" r="2.5"/><circle cx="48" cy="18" r="2.5"/><circle cx="62" cy="30" r="2.5"/></g>`,
        at_(x, y, `scale:${s}`),
      ),
    )
    .join("");

/* lashed bamboo lookout tower */
const tower = prop(
  "tower",
  "0 0 120 220",
  `<path class="pole" d="M28 216 40 62M92 216 80 62M33 160h54M37 112h46M33 160l50-48M87 160 37 112M30 212l57-52M90 212l-57-52"/>
   <path class="deck" d="M22 62h76v10H22Z"/><path class="pole" d="M28 62V34M92 62V34M28 44h64"/>
   <path class="roof" d="M14 36 60 6l46 30Z"/><circle class="skin" cx="60" cy="42" r="7"/><path class="shirt" d="M51 62q1-14 9-14t9 14Z"/>
   <path class="ladder" d="M52 216V72M68 216V72M52 90h16M52 108h16M52 126h16M52 144h16M52 162h16M52 180h16M52 198h16"/>`,
);

const jetty = prop(
  "jetty",
  "0 0 160 40",
  `<path class="post" d="M16 16v24M62 16v24M108 16v24M150 16v24"/><path class="plank" d="M0 8h158v10H0Z"/><path class="gap" d="M26 8v10M52 8v10M78 8v10M104 8v10M130 8v10"/>`,
);
const ducks = prop(
  "ducks",
  "0 0 130 30",
  [0, 46, 86]
    .map(
      (x, i) =>
        `<g transform="translate(${x} ${i ? 4 : 0}) scale(${i ? 0.7 : 1})"><path class="duck" d="M2 18q4 10 20 9q14-1 14-13q-8 6-14 2q4-12-5-14q-9 0-7 10q-4 6-8 6Z"/><path class="bill" d="m24 8 9 2-8 3Z"/></g>`,
    )
    .join(""),
);
const reeds = (cls) =>
  prop(
    `reeds ${cls}`,
    "0 0 60 70",
    `<path class="blade" d="M10 70Q8 40 2 22M18 70V16M28 70Q32 44 44 26M38 70V30M46 70q4-22 12-32"/><path class="head" d="M18 8v18M38 22v16M2 16l3 12"/>`,
  );
const logSeat = (cls) =>
  prop(
    `seat ${cls}`,
    "0 0 90 30",
    `<path class="wood" d="M8 6h70v20H8Z"/><ellipse class="end" cx="78" cy="16" rx="9" ry="10"/><ellipse class="ring" cx="78" cy="16" rx="4" ry="5"/><path class="bark" d="M14 12h30M22 20h36"/>`,
  );
const bag = prop(
  "bag",
  "0 0 44 54",
  `<path class="roll" d="M6 2h32v12H6Z"/><path class="sack" d="M6 14h32q6 18 0 38H6Q0 32 6 14Z"/><path class="pocket" d="M11 30h22v17H11Z"/><path class="strap" d="M12 14v16M32 14v16"/>`,
);
const pot =
  `<div class="cook">` +
  prop(
    "",
    "0 0 90 96",
    `<path class="tripod" d="M45 6 8 94M45 6l37 88M45 6v38"/><path class="pot" d="M28 46h34q2 22-17 22T28 46Z"/><path class="lid" d="M26 44h38v5H26Z"/>`,
  ) +
  `</div>`;
const owl = prop(
  "owl",
  "0 0 30 36",
  `<path class="body" d="M3 6l6 4q6-3 12 0l6-4v20q-2 10-12 10T3 26Z"/><circle class="eye" cx="10" cy="17" r="4"/><circle class="eye" cx="20" cy="17" r="4"/><circle class="pupil" cx="10" cy="17" r="1.8"/><circle class="pupil" cx="20" cy="17" r="1.8"/><path class="beak" d="m13 22 2 4 2-4Z"/>`,
);

/* ---------- signs on the trail ---------- */
const nameSign = `<div class="sign name"><span class="board"><b>Dhaka Polytechnic</b><b>Rover Scout Group</b></span><i class="post"></i></div>`;
const waySign = `<div class="sign way-to"><span class="board arrow"><b>Summit camp</b></span><i class="post"></i></div>`;

/* ---------- the end of the trail: a pioneering camp gate ---------- */
const gate =
  `<div class="gate"><i class="halo"></i>` +
  flag("summit") +
  prop(
    "",
    "0 0 200 170",
    `<path class="tentBack" d="M0 168 24 130l24 38ZM152 168l24-38 24 38Z"/>
     <path class="bamboo" d="M56 168V24M144 168V24M42 42h116M42 80h116"/>
     <path class="bamboo thin" d="M28 168 56 100M172 168l-28-68M56 82l18 24M144 82l-18 24"/>
     <path class="lash" d="m50 36 12 12m-12 0 12-12m76 0 12 12m-12 0 12-12M50 74l12 12m-12 0 12-12m76 0 12 12m-12 0 12-12"/>
     <path class="banner" d="M62 46h76v28l-10-5-9 5-10-5-9 5-10-5-9 5-10-5-9 5Z"/>
     <text x="100" y="62">WELCOME</text>
     <g class="hang"><path d="M44 46v14M156 46v14"/><rect x="38" y="60" width="12" height="15" rx="4"/><rect x="150" y="60" width="12" height="15" rx="4"/></g>`,
  ) +
  `<div class="friends">` +
  prop(
    "",
    "0 0 90 50",
    `<g class="a"><circle cx="18" cy="12" r="7"/><path d="M8 48q1-28 10-28t10 28Z"/><path class="arm" d="m23 27 11-15"/></g>
     <g class="b"><circle cx="66" cy="14" r="7"/><path d="M56 48q1-26 10-26t10 26Z"/><path class="arm" d="m61 28-12-14"/></g>`,
  ) +
  `</div></div>`;

const camp =
  stretch(
    "ridge distant",
    "0 0 1000 300",
    `<path d="M0 300V150l130-60 90 50 140-110 110 80 90-40 120 70 130-100 90 60 100-40v240Z"/>`,
  ) +
  stretch(
    "ridge far",
    "0 0 1000 300",
    `<path d="M0 300V170L90 90l80 70 120-110 130 120 90-70 110 90 130-140 110 110 70-50 70 60v130Z"/>`,
  ) +
  stretch(
    "ridge near",
    "0 0 1000 300",
    `<path d="M0 300V190q110-70 240-20t250 10 260-40 250 40v120Z"/>`,
  ) +
  forest("shore", 82, 6) +
  `<div class="river">${many(14, () => `<i class="glint" style="--x:${(rnd() * 96).toFixed(1)}%;--y:${(8 + rnd() * 80).toFixed(1)}%;--d:${(rnd() * 3).toFixed(2)}s"></i>`)}
     <i class="reflect"></i></div>` +
  `<div class="boat x">` +
  prop(
    "",
    "0 0 120 60",
    `<circle class="head" cx="56" cy="16" r="8"/><path class="body" d="M46 38q1-16 10-16t10 16Z"/><path class="oar" d="M66 30l30 24"/><path class="hull" d="M4 36h112q-12 20-30 20H34Q16 56 4 36Z"/>`,
  ) +
  `</div>` +
  stretch(
    "bank",
    "0 0 1000 100",
    `<path d="M0 100V30q160-30 320 0t340-4 340-6v80Z"/>`,
  ) +
  tower +
  `<div class="ground">` +
  tufts(46, 8) +
  flowers(22, 5) +
  `</div>` +
  reeds("e1") +
  reeds("e2") +
  reeds("e3") +
  jetty +
  ducks +
  pine("p1", "") +
  pine("p2", "") +
  pine("p3", "") +
  pine("p4", "") +
  pine("p5", "") +
  owl +
  tent("t1") +
  tent("t2") +
  pot +
  campfire +
  flag("campFlag") +
  logSeat("s1") +
  logSeat("s2") +
  bag +
  bushes([
    [0, 2, 1],
    [93, 1, 1.1],
    [56, 8, 0.7],
  ]) +
  rocks([
    [29, 2, 0.8],
    [44, 6, 0.6],
    [69, 1, 1],
    [88, 7, 0.5],
  ]);

const trail =
  stretch(
    "ridge distant",
    "0 0 1000 300",
    `<path d="M0 300V120l110 60 100-120 90 90 120-60 100 100 110-90 100 60 140-130 130 100v170Z"/>`,
  ) +
  stretch(
    "ridge far",
    "0 0 1000 300",
    `<path d="M0 300V190L130 60l90 100 90-70 130 140 140-200 120 150 110-90 190 150v70Z"/>
    <path class="snow" d="M130 60 96 93l22-6 14 14 14-12 22 8Zm450-30-46 66 26-10 18 18 20-16 28 14Zm230 60-30 25 20-4 14 12 14-10 18 6Z"/>`,
  ) +
  stretch(
    "ridge near",
    "0 0 1000 300",
    `<path d="M0 300V220q130-50 260 0t270-20q120-40 210-60t150-90 110 0v250Z"/>`,
  ) +
  forest("mid", 70, 16) +
  balloon(1) +
  balloon(2) +
  `<div class="kite x">` +
  prop(
    "",
    "0 0 60 130",
    `<path class="k1" d="M30 2 54 32 30 70 6 32Z"/><path class="k2" d="M30 2v68M6 32h48"/><path class="tail" d="M30 70q-12 14 0 28t-4 30"/>`,
  ) +
  `</div>` +
  `<div class="path">` +
  stretch(
    "way",
    "0 0 1000 500",
    `<path class="dirt" d="${TRAIL}"/><path class="done" d="${TRAIL}" pathLength="100"/>`,
  ) +
  many(6, (i) => `<i class="lamp" data-at="${0.1 + i * 0.16}"><b></b></i>`) +
  gate +
  `<div class="walker">` +
  prop(
    "",
    "0 0 40 56",
    `<circle class="skin" cx="22" cy="11" r="7"/><path class="hat" d="M12 8h20l-4-2-2-5h-8l-2 5Z"/>
    <path class="pack" d="M6 20h10v18H6Z"/><path class="shirt" d="M13 19h16l3 18H13Z"/><path class="scarf" d="m17 19 6 9 5-9Z"/>
    <path class="leg l" d="m18 37-4 17"/><path class="leg r" d="m26 37 5 17"/><path class="stick" d="m31 26 5 28"/>`,
  ) +
  `</div></div>` +
  `<div class="ground">` +
  tufts(50, 9) +
  flowers(30, 7) +
  `</div>` +
  bushes([
    [9, 1, 0.9],
    [38, 0, 0.7],
    [61, 1, 0.8],
    [94, 12, 0.8],
  ]) +
  rocks([
    [31, 3, 0.9],
    [52, 1, 0.6],
    [74, 2, 1.1],
    [87, 5, 0.6],
  ]) +
  pine("p1", "") +
  pine("p2", "") +
  pine("p3", "") +
  pine("p4", "") +
  nameSign +
  waySign;

/* ---------- build ---------- */
const world = document.createElement("div");
world.className = "auWorld";
world.setAttribute("aria-hidden", "true");
world.innerHTML =
  `<i class="sky ld"></i><i class="sky ln"></i><i class="sky rd"></i><i class="sky rn"></i>` +
  `<div class="stars">${many(90, () => `<i style="--x:${(rnd() * 100).toFixed(1)}%;--y:${(rnd() * 62).toFixed(1)}%;--s:${(1 + rnd() * 2).toFixed(1)}px;--d:${(rnd() * 4).toFixed(2)}s"></i>`)}</div>` +
  `<div class="milky">${many(70, () => {
    const k = rnd();
    return `<i style="--x:${(k * 100).toFixed(1)}%;--y:${(k * 70 + rnd() * 24 - 6).toFixed(1)}%"></i>`;
  })}</div>` +
  `<div class="aurora x">${many(3, (i) => `<i style="--i:${i}"></i>`)}</div>` +
  `<i class="shoot x"></i><i class="shoot s2 x"></i>` +
  `<div class="sun"><i class="rays"></i><b></b></div><div class="moon"><b></b></div>` +
  `<div class="clouds">${many(5, cloud)}</div>` +
  `<div class="birds x">${many(5, (i) => `<i style="--i:${i}">${prop("", "0 0 30 12", '<path d="M1 10Q8 0 15 8q7-8 14 2"/>')}</i>`)}</div>` +
  `<div class="pan"><div class="place camp">${camp}</div><div class="place trail">${trail}</div></div>` +
  `<div class="flies x">${many(22, () => `<i style="--x:${(rnd() * 100).toFixed(1)}%;--y:${(52 + rnd() * 44).toFixed(1)}%;--d:${(rnd() * 6).toFixed(2)}s;--t:${(5 + rnd() * 6).toFixed(1)}s"></i>`)}</div>` +
  `<div class="confetti x"></div>`;
document.body.prepend(world);
document.body.classList.add("au-theme");

/* ---------- theme on / off ---------- */
const toggle = document.createElement("button");
toggle.type = "button";
toggle.className = "auSwitch";
toggle.setAttribute("role", "switch");
toggle.setAttribute("aria-checked", "true");
toggle.innerHTML = `<span>Theme</span><i></i>`;
document.getElementById("authPage").append(toggle);
toggle.addEventListener("click", () => {
  const still = document.body.classList.toggle("au-still");
  toggle.setAttribute("aria-checked", String(!still));
  root.style.setProperty("--px", 0);
  root.style.setProperty("--py", 0);
});

/* ---------- header and button colours ---------- */
const LOOK = {
  "login-light": {
    h: 24,
    s: 70,
    h2: 345,
    hiL: "#a5431a",
    hiD: "#f2b24e",
    a: "#c2521f",
    b: "#8f2f4a",
  },
  "login-dark": {
    h: 225,
    s: 52,
    h2: 245,
    hiL: "#8a5a10",
    hiD: "#f2b24e",
    a: "#35509e",
    b: "#232f66",
  },
  "register-light": {
    h: 214,
    s: 58,
    h2: 150,
    hiL: "#b0452c",
    hiD: "#ff9b7a",
    a: "#2463a8",
    b: "#1d7a5c",
  },
  "register-dark": {
    h: 262,
    s: 45,
    h2: 170,
    hiL: "#6b4bb0",
    hiD: "#7ff0c4",
    a: "#5b3f9e",
    b: "#146a63",
  },
};
let view = "login";
function colours() {
  const look =
    LOOK[`${view}-${root.dataset.theme === "dark" ? "dark" : "light"}`];
  setHeaderTint(look);
  document.body.style.setProperty("--au-a", look.a);
  document.body.style.setProperty("--au-b", look.b);
}
new MutationObserver(colours).observe(root, {
  attributes: true,
  attributeFilter: ["data-theme"],
});

/* ---------- the trail follows the form ---------- */
const route = world.querySelector(".way .done");
const walker = world.querySelector(".walker");
const lamps = [...world.querySelectorAll(".lamp")];
const total = route.getTotalLength();
const spot = (t) => route.getPointAtLength(total * t);

function place(el, t) {
  const p = spot(t);
  el.style.left = `${p.x / 10}%`;
  el.style.top = `${p.y / 5}%`;
}
lamps.forEach((lamp) => place(lamp, Number(lamp.dataset.at)));

let at = 0;
let frame;
function walk(to) {
  cancelAnimationFrame(frame);
  const from = at;
  const start = performance.now();
  const time = calm() ? 1 : 900;
  walker.classList.toggle("back", to < from);
  walker.classList.add("moving");
  const tick = (now) => {
    const k = Math.min((now - start) / time, 1);
    at = from + (to - from) * (1 - (1 - k) ** 3);
    // the walker starts just inside the screen and stops at the cabin door
    place(walker, 0.04 + at * 0.93);
    route.style.strokeDashoffset = 100 - at * 100;
    lamps.forEach((lamp) =>
      lamp.classList.toggle("lit", at + 0.02 >= Number(lamp.dataset.at)),
    );
    if (k < 1) frame = requestAnimationFrame(tick);
    else walker.classList.remove("moving");
  };
  frame = requestAnimationFrame(tick);
}
walk(0);

/* ---------- confetti ---------- */
const bits = world.querySelector(".confetti");
function party() {
  if (calm()) return;
  const colors = [
    "#f2b24e",
    "#ff7a6b",
    "#4cc9a4",
    "#6aa8ff",
    "#d58cff",
    "#fff",
  ];
  bits.innerHTML = many(
    90,
    (i) =>
      `<i style="--x:${(rnd() * 100).toFixed(1)}vw;--r:${Math.round(rnd() * 720)}deg;--d:${(rnd() * 0.7).toFixed(2)}s;--t:${(2 + rnd() * 1.6).toFixed(2)}s;background:${colors[i % colors.length]}"></i>`,
  );
  setTimeout(() => (bits.innerHTML = ""), 4600);
}

/* ---------- events from the page ---------- */
document.addEventListener("au:tab", (e) => {
  view = e.detail.view;
  world.classList.toggle("is-reg", view === "register");
  colours();
});
document.addEventListener("au:progress", (e) => {
  if (e.detail.ratio < 1) world.classList.remove("at-top");
  walk(e.detail.ratio);
});
document.addEventListener("au:typing", (e) =>
  root.style.setProperty("--warm", e.detail.ratio.toFixed(2)),
);
document.addEventListener("au:login", () => {
  root.style.setProperty("--warm", 1);
  world.classList.add("is-in");
  party();
});
document.addEventListener("au:logout", () => {
  root.style.setProperty("--warm", 0);
  world.classList.remove("is-in");
});
document.addEventListener("au:complete", () => {
  world.classList.add("at-top");
  walk(1);
  party();
});

/* ---------- gentle depth with the mouse ---------- */
if (matchMedia("(pointer: fine)").matches) {
  let queued = false;
  addEventListener("pointermove", (e) => {
    if (queued || calm()) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      root.style.setProperty(
        "--px",
        ((e.clientX / innerWidth) * 2 - 1).toFixed(3),
      );
      root.style.setProperty(
        "--py",
        ((e.clientY / innerHeight) * 2 - 1).toFixed(3),
      );
    });
  });
}
colours();
