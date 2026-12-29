// Rover progress: a skill-tree style trail. Public page, front-end demo data.
import { renderHeader } from "../component/header.js";
import { renderFooter } from "../component/footer.js";
import { progressMembers } from "./progressData.js";
import { TYPES, badgeSvg, useRealImage } from "./badgeArt.js";

renderHeader("#mainHeader", "off");
renderFooter("#mainFooter");

const LEVELS = [
  { key: "sohochar", name: "Sohochar", mark: "S" },
  { key: "member", name: "Member", mark: "M" },
  { key: "arm", name: "ARM", mark: "ARM" },
  { key: "rm", name: "RM", mark: "RM" },
  { key: "srm", name: "SRM", mark: "SRM" },
  { key: "alumni", name: "Alumni", mark: "" },
];
const CAMPFIRE =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#ffb347" d="M12 2c5 5 6 8 6 10a6 6 0 01-12 0c0-2 1-4 3-5 0 2 1 3 2 3-1-3-1-5 1-8z"/><path stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M4 22l16-3M4 19l16 3"/></svg>';

const $ = (s) => document.querySelector(s);
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fmt = (d) =>
  new Date(d + "T00:00").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

function span(from, to) {
  const a = new Date(from),
    b = new Date(to);
  let m =
    (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth();
  if (b.getDate() < a.getDate()) m--;
  if (m < 1) return "less than a month";
  const y = Math.floor(m / 12);
  return [
    y && `${y} year${y > 1 ? "s" : ""}`,
    m % 12 && `${m % 12} month${m % 12 > 1 ? "s" : ""}`,
  ]
    .filter(Boolean)
    .join(" ");
}

// Same seed gives the same tree on every visit.
function seeded(text) {
  let a = [...text].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 11);
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const params = new URLSearchParams(location.search);
const id = params.get("id") || "demo-alumni";
const member = Object.hasOwn(progressMembers, id) ? progressMembers[id] : null;

if (!member) {
  $("#progressPage").innerHTML =
    `<section class="pgPanel"><h2>No progress found</h2><p>This rover does not have a progress record yet.</p><a class="pgBtn" href="?id=demo-rm">See the demo</a></section>`;
} else {
  start();
}

function start() {
  const items = [...member.items].sort((a, b) => a.date.localeCompare(b.date));
  const reached = LEVELS.filter((l) => member.levels[l.key]);
  const currentIndex = reached.length - 1;
  const current = reached[currentIndex];
  const total = items.reduce((n, i) => n + i.points, 0);
  const today = new Date().toISOString().slice(0, 10);
  const rankAt = (date) =>
    [...reached].reverse().find((l) => member.levels[l.key] <= date) ||
    reached[0];
  let filter = "all";

  /* ---------- header card ---------- */
  const initials = member.name
    .split(" ")
    .map((w) => w[0])
    .slice(-2)
    .join("");
  const stats = [
    member.showPoints && [total, "Points"],
    [items.filter((i) => i.type === "event").length, "Events"],
    [items.filter((i) => i.type === "badge").length, "Badges"],
    [items.filter((i) => i.type === "certificate").length, "Certificates"],
    [items.filter((i) => i.type === "award").length, "Awards"],
  ].filter(Boolean);
  const activeEnd = member.levels.alumni || today;
  $("#pgHero").innerHTML = `
    <div class="pgWho">
      <div class="pgAvatar">${esc(initials)}</div>
      <div>
        <p class="pgKicker">Rover progress · demo</p>
        <h1>${esc(member.name)}</h1>
        <p>${esc(member.subunit)} · <b>${current.name}</b> · ${span(member.levels.sohochar, activeEnd)} ${member.levels.alumni ? "as an active rover" : "in scouting"}</p>
      </div>
    </div>
    <dl class="pgStats">${stats.map(([n, l]) => `<div><dt>${l}</dt><dd data-count="${n}">${n}</dd></div>`).join("")}</dl>
    <nav class="pgDemo" aria-label="Demo rovers">
      ${Object.entries(progressMembers)
        .map(
          ([k, m]) =>
            `<a href="?id=${k}"${k === id ? ' aria-current="page"' : ""}>${esc(m.name)} (${LEVELS.filter((l) => m.levels[l.key]).pop().name})</a>`,
        )
        .join("")}
    </nav>`;

  /* ---------- filters ---------- */
  const types = Object.keys(TYPES).filter((t) =>
    items.some((i) => i.type === t),
  );
  $("#pgFilters").innerHTML =
    `<button type="button" data-f="all" aria-pressed="true">All</button>` +
    types
      .map(
        (t) =>
          `<button type="button" data-f="${t}" aria-pressed="false" style="--c:${TYPES[t].colour}"><i></i>${TYPES[t].label}</button>`,
      )
      .join("") +
    `<button type="button" data-f="replay" class="pgReplay">Grow again</button>`;
  $("#pgFilters").addEventListener("click", (ev) => {
    const b = ev.target.closest("button");
    if (!b) return;
    if (b.dataset.f === "replay") return replay();
    filter = b.dataset.f;
    document
      .querySelectorAll("#pgFilters [aria-pressed]")
      .forEach((x) => x.setAttribute("aria-pressed", x === b));
    applyFilter();
  });
  const applyFilter = () =>
    document
      .querySelectorAll("#pgTree [data-type]")
      .forEach((el) =>
        el.classList.toggle(
          "dim",
          filter !== "all" && el.dataset.type !== filter,
        ),
      );

  /* ---------- the tree ---------- */
  const tree = $("#pgTree");
  let growers = [];
  let width = 0;
  let litEnd = 0;
  let grown = 0;

  function build() {
    width = tree.clientWidth;
    const phone = width < 720;
    const rand = seeded(id);
    const gap = phone ? 84 : 80;
    const trunkBase = phone ? 30 : width / 2;
    const points = [];
    const branches = [];
    const nodes = [];
    const camps = [];
    let y = 40;

    // gentle, uneven trunk
    const trunkX = () => trunkBase + (rand() - 0.5) * (phone ? 14 : 70);

    LEVELS.forEach((level, li) => {
      const date = member.levels[level.key];
      const x = trunkX();
      const campY = y + 34;
      points.push([x, campY]);
      const prev = LEVELS[li - 1] && member.levels[LEVELS[li - 1].key];
      camps.push({
        level,
        li,
        date,
        x,
        y: campY,
        took: date && prev ? span(prev, date) : "",
      });
      if (li === currentIndex) litEnd = campY;
      y = campY + (phone ? 92 : 130);
      if (li === LEVELS.length - 1) return;

      const next = member.levels[LEVELS[li + 1].key];
      const list = date
        ? items.filter((i) => i.date >= date && (!next || i.date < next))
        : [];
      // longer periods get more trail, busy ones still get room per item
      const months = date
        ? (new Date(next || today) - new Date(date)) / 2.63e9
        : 6;
      const height = Math.max(
        date ? 130 : 110,
        months * 12,
        list.length * gap + 30,
      );
      const step = list.length ? height / list.length : 0;
      const last = {}; // latest node on each side, so branches can fork off it
      let side = rand() > 0.5 ? 1 : -1;

      list.forEach((item, n) => {
        const ny = y + step * n + step / 2 + (rand() - 0.5) * 8;
        side = phone ? 1 : -side;
        const tx = trunkX();
        points.push([tx, ny - 30]);
        const parent = last[side];
        const fork = parent && !phone && rand() < 0.42 && parent.reach < 230;
        const reach = fork
          ? parent.reach + 45 + rand() * 40
          : phone
            ? 36 + rand() * 52
            : 80 + rand() * 170;
        const nx = trunkBase + side * reach;
        const from = fork ? [parent.x, parent.y + 26] : [tx, ny - 30];
        const bend = (rand() - 0.5) * 30;
        const d = fork
          ? `M${from[0]} ${from[1]} C ${from[0] + bend} ${from[1] + 44}, ${nx - side * 44} ${ny + bend}, ${nx} ${ny}`
          : `M${from[0]} ${from[1]} C ${tx + side * reach * 0.15} ${ny + 4 + bend}, ${tx + side * reach * 0.55} ${ny - 24 + bend}, ${nx} ${ny}`;
        branches.push({ d, item, y: ny });
        nodes.push({ item, x: nx, y: ny, side });
        last[side] = { x: nx, y: ny, reach };
        if (li === currentIndex) litEnd = ny; // the trail is lit up to the latest achievement
      });
      y += height + 10;
    });

    const height = y + 30;
    const curve = points.reduce((d, [x, py], i) => {
      if (!i) return `M${x} ${py}`;
      const [ax, ay] = points[i - 1];
      const mid = (ay + py) / 2;
      return `${d} C ${ax} ${mid}, ${x} ${mid}, ${x} ${py}`;
    }, "");
    if (member.levels.alumni) litEnd = height;

    tree.style.height = height + "px";
    tree.classList.toggle("phone", phone);
    tree.innerHTML = `
      <svg class="pgLines" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" aria-hidden="true">
        <defs><clipPath id="pgClip"><rect id="pgClipRect" x="0" y="0" width="${width}" height="0"/></clipPath></defs>
        <path class="pgTrunkGhost" d="${curve}"/>
        <g clip-path="url(#pgClip)"><path class="pgTrunkGlow" d="${curve}"/><path class="pgTrunk" d="${curve}"/></g>
        ${branches.map((b) => `<path class="pgBranch" data-type="${b.item.type}" data-y="${b.y}" style="--c:${TYPES[b.item.type].colour}" pathLength="1" d="${b.d}"/>`).join("")}
      </svg>
      ${camps
        .map(
          (c) => `
        <div class="pgCamp ${c.date ? "" : "ahead"} ${c.li === currentIndex ? "now" : ""}" data-y="${c.y}" style="left:${c.x}px;top:${c.y}px">
          <span class="pgMedal">${c.level.mark || CAMPFIRE}</span>
          <span class="pgCampCard">
            <b>${c.level.name}</b>
            <small>${c.date ? fmt(c.date) : "Still ahead"}${c.took ? ` · after ${c.took}` : ""}</small>
            ${c.li === currentIndex && c.level.key !== "alumni" ? "<em>Current rank</em>" : ""}
          </span>
        </div>`,
        )
        .join("")}
      ${nodes
        .map(
          (n) => `
        <button type="button" class="pgNode ${n.side < 0 ? "left" : "right"}" data-type="${n.item.type}" data-id="${n.item.id}" data-y="${n.y}"
          style="left:${n.x}px;top:${n.y}px;--c:${TYPES[n.item.type].colour};--room:${Math.min(190, n.side < 0 ? n.x - 40 : width - n.x - 40)}px">
          <span class="pgArt">${badgeSvg(n.item)}</span>
          <span class="pgLabel"><b>${esc(n.item.title)}</b><small>${fmt(n.item.date)}${member.showPoints ? ` · +${n.item.points}` : ""}</small></span>
        </button>`,
        )
        .join("")}`;

    const byId = Object.fromEntries(items.map((i) => [i.id, i]));
    tree
      .querySelectorAll(".pgNode")
      .forEach((el) =>
        useRealImage(el.querySelector(".pgArt"), byId[el.dataset.id]),
      );
    growers = [...tree.querySelectorAll("[data-y]")];
    applyFilter();
    grow(true);
  }

  // grow the tree down to a line 80% of the way down the screen
  function grow(force) {
    const line = reduced
      ? 1e7
      : innerHeight * 0.8 - tree.getBoundingClientRect().top;
    if (!force && line <= grown) return;
    grown = force ? Math.max(line, grown) : line;
    tree
      .querySelector("#pgClipRect")
      ?.setAttribute("height", Math.max(0, Math.min(grown, litEnd)));
    growers.forEach((el) =>
      el.classList.toggle("grown", +el.dataset.y <= grown),
    );
  }

  function replay() {
    tree.classList.add("reset");
    grown = 0;
    growers.forEach((el) => el.classList.remove("grown"));
    tree.querySelector("#pgClipRect").setAttribute("height", 0);
    scrollTo({
      top: tree.getBoundingClientRect().top + scrollY - 140,
      behavior: "instant",
    });
    tree.getBoundingClientRect();
    tree.classList.remove("reset");
    requestAnimationFrame(() => grow(true));
  }

  /* ---------- trophy shelf ---------- */
  const order = { award: 0, certificate: 1, badge: 2 };
  const trophies = items
    .filter((i) => i.type in order)
    .sort(
      (a, b) => order[a.type] - order[b.type] || b.date.localeCompare(a.date),
    );
  $("#pgShelf").innerHTML =
    trophies
      .map(
        (i) => `
    <button type="button" class="pgTrophy ${i.type}" data-id="${i.id}" style="--c:${TYPES[i.type].colour}">
      <span class="pgArt">${badgeSvg(i)}</span><b>${esc(i.title)}</b><small>${TYPES[i.type].one} · ${fmt(i.date)}</small>
    </button>`,
      )
      .join("") || "<p>Nothing on the shelf yet.</p>";
  document.querySelectorAll("#pgShelf .pgTrophy").forEach((el) =>
    useRealImage(
      el.querySelector(".pgArt"),
      items.find((i) => i.id === el.dataset.id),
    ),
  );

  /* ---------- points story ---------- */
  if (!member.showPoints) $("#pgPointsSection").hidden = true;
  else {
    const t0 = +new Date(member.levels.sohochar);
    const t1 = +new Date(items.at(-1).date);
    let sum = 0;
    const pts = [
      [0, 200],
      ...items.map((i) => {
        sum += i.points;
        return [
          ((new Date(i.date) - t0) / (t1 - t0)) * 600,
          200 - (sum / total) * 180,
        ];
      }),
    ];
    const line = pts
      .map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`)
      .join(" ");
    const byType = types
      .map((t) => [
        t,
        items.filter((i) => i.type === t).reduce((n, i) => n + i.points, 0),
      ])
      .sort((a, b) => b[1] - a[1]);
    $("#pgPoints").innerHTML = `
      <figure>
        <figcaption>Total over time: <b>${total}</b></figcaption>
        <svg viewBox="-4 0 608 210" role="img" aria-label="Points grew from 0 to ${total}">
          <path class="pgArea" d="${line} L600 200 L0 200 Z"/><path class="pgLine" d="${line}"/>
          <circle cx="600" cy="20" r="4"/>
        </svg>
        <div class="pgAxis"><span>${fmt(member.levels.sohochar)}</span><span>${fmt(items.at(-1).date)}</span></div>
      </figure>
      <ul>${byType.map(([t, n]) => `<li style="--c:${TYPES[t].colour};--w:${(n / byType[0][1]) * 100}%"><span>${TYPES[t].label}</span><b>${n}</b><i></i></li>`).join("")}</ul>`;
  }

  /* ---------- details ---------- */
  const dialog = $("#pgDialog");
  let open = 0;
  function showItem(index) {
    open = (index + items.length) % items.length;
    const i = items[open];
    dialog.innerHTML = `
      <button type="button" class="pgClose" data-d="close" aria-label="Close">×</button>
      <span class="pgArt big">${badgeSvg(i)}</span>
      <p class="pgKicker" style="color:${TYPES[i.type].colour}">${TYPES[i.type].one}</p>
      <h3 id="dlgTitle">${esc(i.title)}</h3>
      <p>${esc(i.note)}</p>
      <dl><div><dt>Date</dt><dd>${fmt(i.date)}</dd></div><div><dt>Rank then</dt><dd>${rankAt(i.date).name}</dd></div>${member.showPoints ? `<div><dt>Points</dt><dd>+${i.points}</dd></div>` : ""}</dl>
      <div class="pgStep"><button type="button" class="pgBtn" data-d="prev">← Earlier</button><button type="button" class="pgBtn" data-d="next">Later →</button></div>`;
    useRealImage(dialog.querySelector(".pgArt"), i);
    if (!dialog.open) dialog.showModal();
  }
  $("#progressPage").addEventListener("click", (ev) => {
    const el = ev.target.closest("[data-id]");
    if (el) showItem(items.findIndex((i) => i.id === el.dataset.id));
  });
  dialog.addEventListener("click", (ev) => {
    if (ev.target === dialog) return dialog.close();
    const d = ev.target.closest("[data-d]")?.dataset.d;
    if (d === "close") dialog.close();
    if (d === "prev" || d === "next") {
      showItem(open + (d === "next" ? 1 : -1));
      dialog.querySelector(`[data-d="${d}"]`).focus();
    }
  });
  dialog.addEventListener("keydown", (ev) => {
    if (ev.key === "ArrowLeft") showItem(open - 1);
    if (ev.key === "ArrowRight") showItem(open + 1);
  });

  /* ---------- sky ---------- */
  const sky = $(".pgSky");
  const fire = (x) =>
    `<g transform="translate(${x} 262)"><circle r="34" fill="#ffb347" opacity=".22"/><path fill="#ff9d3b" d="M0-26c12 12 14 18 14 23A14 14 0 01-14-3c0-6 4-10 7-12 0 5 3 7 5 7-3-7-2-12 2-18z"/><path stroke="#5b3a24" stroke-width="6" stroke-linecap="round" d="M-20 14 20 6M-20 6l40 8"/></g>`;
  sky.innerHTML = `
    <i class="s0"></i><i class="s1"></i><i class="s2"></i><i class="s3"></i><i class="s4"></i>
    <div class="pgStars"></div><div class="pgSun"></div>
    <svg viewBox="0 0 1440 320" preserveAspectRatio="xMidYMax slice">
      <path class="h1" d="M0 190 190 80l150 90 190-130 200 150 160-90 180 110 180-120 190 120v110H0z"/>
      <path class="h2" d="M0 250c200-70 380 20 600-20s420-60 560 0 200 0 280-20v110H0z"/>
      <g class="pgFire">${fire(1180)}</g>
    </svg>`;
  const stars = seeded("stars");
  sky.querySelector(".pgStars").innerHTML = Array.from(
    { length: 60 },
    () =>
      `<b style="left:${stars() * 100}%;top:${stars() * 65}%;--d:${stars() * 4}s"></b>`,
  ).join("");

  function paintSky() {
    const rect = $("#pgTreeSection").getBoundingClientRect();
    const p = Math.min(
      1,
      Math.max(0, (innerHeight * 0.5 - rect.top) / rect.height),
    );
    const at = p * 4;
    sky
      .querySelectorAll("i")
      .forEach(
        (layer, i) =>
          (layer.style.opacity = i ? Math.min(1, Math.max(0, at - i + 1)) : 1),
      );
    sky.style.setProperty("--p", p.toFixed(3));
    sky.classList.toggle("night", p > 0.82);
  }

  let queued = false;
  const onScroll = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      grow();
      paintSky();
    });
  };
  addEventListener("scroll", onScroll, { passive: true });
  new ResizeObserver(() => {
    if (tree.clientWidth !== width) build();
    onScroll();
  }).observe(tree);
  build();
  paintSky();
}
