/* ==========================================================================
   aboutInteractive.js
   Playful sections for the About page. Every piece reads the text that
   about.js already put on the page, so no content is repeated or invented:

     Myth cards       flip to bust a myth
     SPICES explorer  five areas on a ring
     Climb            a rover walks the four stages
     Law seals        tap each law to seal it
     Promise          words light up as you scroll
     Age slider       find your Scouting section
     Core value icons
     Plant a tree     a small toy in the impact chapter
   ========================================================================== */

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, cls = "", html = "") => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html) n.innerHTML = html;
  return n;
};

setupMythCards();
setupSpices();
setupClimb();
setupLawSeals();
setupPromiseWords();
setupAgeSlider();
setupValueIcons();
setupPlantTree();

/* ---------- tiny confetti ---------- */
let confettiCanvas;
function burst(x, y, colors = ["#e0bd6c", "#34c48b", "#ffffff", "#f4845f", "#7aa2ff"]) {
  if (reduce) return;
  if (!confettiCanvas) {
    confettiCanvas = el("canvas", "jyConfetti");
    confettiCanvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(confettiCanvas);
  }
  const c = confettiCanvas;
  const ctx = c.getContext("2d");
  c.width = window.innerWidth;
  c.height = window.innerHeight;
  const ps = Array.from({ length: 70 }, () => {
    const a = Math.random() * Math.PI * 2;
    const v = 3 + Math.random() * 7;
    return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 4, r: 3 + Math.random() * 4, rot: Math.random() * 6, c: colors[(Math.random() * colors.length) | 0], life: 1 };
  });
  (function tick() {
    ctx.clearRect(0, 0, c.width, c.height);
    let alive = 0;
    ps.forEach((p) => {
      p.vy += 0.28;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += 0.2;
      p.life -= 0.012;
      if (p.life <= 0) return;
      alive++;
      ctx.save();
      ctx.globalAlpha = Math.max(p.life, 0);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.c;
      ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
      ctx.restore();
    });
    if (alive) requestAnimationFrame(tick);
    else ctx.clearRect(0, 0, c.width, c.height);
  })();
}

/* ---------- 1. Myth cards ---------- */
function setupMythCards() {
  const grid = $("#scoutingMythGrid");
  if (!grid) return;
  const rows = $$(".mythFactRow", grid);
  if (!rows.length) return;
  let busted = 0;
  const score = el("p", "mythScore", `Myths busted: <b>0</b> / ${rows.length}`);
  $(".scoutingMyths .sectionHeader")?.append(score);

  rows.forEach((row) => {
    const myth = $(".mythHalf p", row)?.textContent || "";
    const fact = $(".factHalf p", row)?.textContent || "";
    const card = el("article", "mythFlip");
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-pressed", "false");
    card.setAttribute("aria-label", `Myth: ${myth} Press to reveal the reality.`);
    card.innerHTML = `
      <div class="mfInner">
        <div class="mfFace mfFront"><span class="mythBadge">Myth</span><p></p><span class="mfHint">Tap to bust it &rarr;</span></div>
        <div class="mfFace mfBack"><span class="factBadge">Reality</span><p></p><span class="mfStamp" aria-hidden="true">Busted</span></div>
      </div>`;
    $(".mfFront p", card).textContent = myth;
    $(".mfBack p", card).textContent = fact;
    const flip = () => {
      const on = card.classList.toggle("is-flipped");
      card.setAttribute("aria-pressed", String(on));
      if (on) {
        busted++;
        card.classList.add("is-stamped");
      } else busted--;
      $("b", score).textContent = busted;
      if (busted === rows.length && on) {
        const r = card.getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + r.height / 2);
      }
    };
    card.addEventListener("click", flip);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        flip();
      }
    });
    row.replaceWith(card);
  });
}

/* ---------- 2. SPICES explorer ---------- */
function setupSpices() {
  const host = $("#scoutingDevelopmentGrid");
  if (!host) return;
  const areas = $$(".developmentAreaCard", host).map((c) => ({
    glyph: $(".developmentGlyph", c)?.textContent || "",
    title: $("h4", c)?.textContent || "",
    desc: $("p", c)?.textContent || "",
  }));
  if (areas.length < 3) return;

  const n = areas.length;
  const pts = areas.map((_, i) => {
    const a = (-90 + (i * 360) / n) * (Math.PI / 180);
    return [50 + Math.cos(a) * 38, 50 + Math.sin(a) * 38];
  });
  const poly = pts.map((p) => p.join(",")).join(" ");
  const star = [0, 2, 4, 1, 3, 0].filter((i) => i < n).map((i) => pts[i].join(",")).join(" ");

  host.classList.add("is-explorer");
  const wrap = el("div", "spiceExplorer");
  wrap.innerHTML = `
    <div class="spiceRing">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="38" class="spRing"/>
        <polygon points="${poly}" class="spPoly"/>
        <polyline points="${star}" class="spStar"/>
        <circle cx="50" cy="50" r="15" class="spCore"/>
      </svg>
      <div class="spiceCoreText" aria-hidden="true"></div>
      ${areas.map((a, i) => `<button type="button" class="spiceNode" style="left:${pts[i][0]}%;top:${pts[i][1]}%" aria-label="${a.title}" data-i="${i}">${a.glyph}</button>`).join("")}
    </div>
    <div class="spiceDetail" aria-live="polite">
      <span class="spiceGlyph"></span>
      <h4></h4>
      <p></p>
      <div class="spiceDots">${areas.map((_, i) => `<i data-i="${i}"></i>`).join("")}</div>
    </div>`;
  host.replaceChildren(wrap);

  const nodes = $$(".spiceNode", wrap);
  const dots = $$(".spiceDots i", wrap);
  let cur = 0;
  let paused = false;
  const show = (i) => {
    cur = i;
    nodes.forEach((b, k) => b.classList.toggle("is-on", k === i));
    dots.forEach((d, k) => d.classList.toggle("is-on", k === i));
    $(".spiceGlyph", wrap).textContent = areas[i].glyph;
    $(".spiceDetail h4", wrap).textContent = areas[i].title;
    $(".spiceDetail p", wrap).textContent = areas[i].desc;
    $(".spiceCoreText", wrap).textContent = areas[i].glyph;
    wrap.style.setProperty("--sa", `${(i * 360) / n}deg`);
    const d = $(".spiceDetail", wrap);
    d.classList.remove("swap");
    void d.offsetWidth;
    d.classList.add("swap");
  };
  nodes.forEach((b) => {
    b.addEventListener("click", () => {
      paused = true;
      show(Number(b.dataset.i));
    });
    b.addEventListener("pointerenter", () => {
      paused = true;
      show(Number(b.dataset.i));
    });
  });
  dots.forEach((d) => d.addEventListener("click", () => { paused = true; show(Number(d.dataset.i)); }));
  show(0);

  let visible = false;
  new IntersectionObserver((e) => (visible = e[0].isIntersecting)).observe(wrap);
  if (!reduce) {
    setInterval(() => {
      if (!paused && visible) show((cur + 1) % n);
    }, 3800);
  }
}

/* ---------- 3. Climb: a rover walks the four stages ---------- */
function setupClimb() {
  const host = $("#roverJourneyTimeline");
  if (!host) return;
  const cards = $$(".journeyStageCard", host);
  if (cards.length < 2) return;

  const ns = "http://www.w3.org/2000/svg";
  const wrap = el("div", "jyClimb");
  wrap.setAttribute("aria-hidden", "true");
  wrap.innerHTML = `<svg viewBox="0 0 1000 170" preserveAspectRatio="xMidYMid meet">
      <path class="ckBase" d="M30 140 C170 140 210 60 350 92 S520 150 650 86 S860 30 970 50"/>
      <path class="ckDone" d="M30 140 C170 140 210 60 350 92 S520 150 650 86 S860 30 970 50"/>
      <g class="ckStops"></g>
      <g class="ckRover"><circle r="15" class="ckRing"/><circle r="9" class="ckDot"/><path d="M0 -26 V-44 M0 -44 L14 -39 L0 -34" class="ckFlag"/></g>
    </svg>`;
  host.before(wrap);
  const svg = $("svg", wrap);
  const path = $(".ckBase", svg);
  const done = $(".ckDone", svg);
  const rover = $(".ckRover", svg);
  const len = path.getTotalLength();
  done.style.strokeDasharray = `${len}`;
  const stops = cards.map((_, i) => len * (i / (cards.length - 1)));
  const stopG = $(".ckStops", svg);
  stops.forEach((l, i) => {
    const p = path.getPointAtLength(l);
    const g = document.createElementNS(ns, "g");
    g.setAttribute("transform", `translate(${p.x} ${p.y})`);
    g.innerHTML = `<circle r="13" class="ckStop"/><text y="4.5" text-anchor="middle" class="ckNum">${i + 1}</text>`;
    stopG.appendChild(g);
  });

  let pos = 0;
  let raf = 0;
  const place = (l) => {
    pos = l;
    const p = path.getPointAtLength(l);
    rover.setAttribute("transform", `translate(${p.x} ${p.y})`);
    done.style.strokeDashoffset = `${len - l}`;
  };
  const walk = (i) => {
    cancelAnimationFrame(raf);
    const from = pos;
    const to = stops[i];
    const t0 = performance.now();
    const dur = reduce ? 1 : 900;
    const step = (now) => {
      const t = Math.min(1, (now - t0) / dur);
      place(from + (to - from) * (1 - Math.pow(1 - t, 3)));
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    $$(".ckStop", svg).forEach((c, k) => c.classList.toggle("is-on", k <= i));
  };
  place(0);
  walk(0);
  cards.forEach((c, i) => {
    c.addEventListener("click", () => walk(i));
    c.addEventListener("focus", () => walk(i));
  });
  host.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const i = cards.indexOf(document.activeElement);
    if (i < 0) return;
    const n = Math.min(cards.length - 1, Math.max(0, i + (e.key === "ArrowRight" ? 1 : -1)));
    cards[n].focus();
    cards[n].click();
  });
}

/* ---------- 4. Law seals ---------- */
function setupLawSeals() {
  const items = $$(".scoutLawItem");
  if (!items.length) return;
  const score = el("p", "lawScore", `Tap each law to seal it: <b>0</b> / ${items.length}`);
  $(".scoutLaw .sectionHeader")?.append(score);
  let sealed = 0;
  items.forEach((it) => {
    it.tabIndex = 0;
    it.setAttribute("role", "button");
    it.setAttribute("aria-pressed", "false");
    it.append(el("span", "lawSeal", `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M7.5 12.5 L10.7 15.5 L16.5 9"/></svg>`));
    const toggle = () => {
      const on = it.classList.toggle("is-sealed");
      it.setAttribute("aria-pressed", String(on));
      sealed += on ? 1 : -1;
      $("b", score).textContent = sealed;
      score.classList.toggle("is-done", sealed === items.length);
      if (sealed === items.length && on) {
        const r = it.getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + r.height / 2);
      }
    };
    it.addEventListener("click", toggle);
    it.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggle();
      }
    });
  });
}

/* ---------- 5. Promise words light up with scroll ---------- */
function setupPromiseWords() {
  const q = $(".promiseQuote");
  if (!q || reduce) return;
  const words = q.textContent.trim().split(/\s+/);
  q.setAttribute("aria-label", q.textContent.trim());
  q.replaceChildren(...words.flatMap((w, i) => {
    const s = el("span", "pw");
    s.textContent = w;
    s.setAttribute("aria-hidden", "true");
    return [s, document.createTextNode(" ")];
  }));
  q.classList.add("is-words");
  const spans = $$(".pw", q);
  let queued = false;
  const run = () => {
    queued = false;
    const r = q.getBoundingClientRect();
    const vh = window.innerHeight;
    const p = Math.min(1, Math.max(0, (vh * 0.88 - r.top) / (vh * 0.5 + r.height * 0.5)));
    const lit = Math.round(p * spans.length * 1.1);
    spans.forEach((s, i) => s.classList.toggle("lit", i < lit));
  };
  window.addEventListener("scroll", () => !queued && ((queued = true), requestAnimationFrame(run)), { passive: true });
  run();
}

/* ---------- 6. Age slider ---------- */
function setupAgeSlider() {
  const cards = $(".scoutSectionCards");
  if (!cards) return;
  const stages = [
    { key: "cub", id: "cubScoutSection", name: "Cub Scouts", max: 10 },
    { key: "scout", id: "scoutSection", name: "Scouts", max: 16 },
    { key: "rover", id: "roverScoutSection", name: "Rover Scouts", max: 99 },
  ];
  const box = el("div", "ageCard");
  box.innerHTML = `
    <label for="ageRange">Slide to your age</label>
    <div class="ageRow">
      <input id="ageRange" type="range" min="6" max="25" value="18" />
      <output for="ageRange">18</output>
    </div>
    <div class="ageScale" aria-hidden="true"><span style="flex:5">Cub</span><span style="flex:6">Scout</span><span style="flex:9">Rover</span></div>
    <p class="ageResult" aria-live="polite"></p>`;
  cards.before(box);
  const input = $("input", box);
  const out = $("output", box);
  const res = $(".ageResult", box);
  const cmp = $("#scoutSectionComparison");
  const update = () => {
    const age = Number(input.value);
    const idx = stages.findIndex((s) => age <= s.max);
    const st = stages[idx];
    out.textContent = age;
    res.innerHTML = `At ${age}, you fit into <strong>${st.name}</strong>.`;
    cards.dataset.lit = st.key;
    stages.forEach((s, i) => document.getElementById(s.id)?.classList.toggle("is-lit", i === idx));
    if (cmp) cmp.dataset.lit = String(idx);
    const pct = ((age - 6) / 19) * 100;
    input.style.setProperty("--pct", `${pct}%`);
  };
  input.addEventListener("input", update);
  update();
}

/* ---------- 7. Core value icons ---------- */
function setupValueIcons() {
  const icons = {
    integrity: '<path d="M12 3 L20 6 V12 C20 16.5 16.5 19.8 12 21 C7.5 19.8 4 16.5 4 12 V6Z"/><path d="M8.5 12 L11 14.5 L15.5 9.5"/>',
    service: '<path d="M12 20 C5 15 3 11.5 3 8.5 A4.5 4.5 0 0 1 12 7 A4.5 4.5 0 0 1 21 8.5 C21 11.5 19 15 12 20Z"/>',
    discipline: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><path d="M12 3.5 V6 M12 18 V20.5 M3.5 12 H6 M18 12 H20.5"/>',
    brotherhood: '<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M2.5 19 C3 15.5 5 14 8 14 C9.5 14 10.6 14.4 11.5 15 M21.5 19 C21 15.5 19 14 16 14 C14.5 14 13.4 14.4 12.5 15"/>',
  };
  $$(".coreValueCard").forEach((c) => {
    const key = ($("h4", c)?.textContent || "").trim().toLowerCase();
    const svg = icons[key] || '<path d="M12 3 L14.5 9.5 L21 12 L14.5 14.5 L12 21 L9.5 14.5 L3 12 L9.5 9.5Z"/>';
    c.prepend(el("span", "cvIcon", `<svg viewBox="0 0 24 24" aria-hidden="true">${svg}</svg>`));
  });
}

/* ---------- 8. Plant a tree ---------- */
function setupPlantTree() {
  const host = $("#roverImpactPlant");
  if (!host) return;
  host.innerHTML = `
    <div class="plantHead">
      <div>
        <h3>Plant a Tree</h3>
        <p>Tree plantation is part of our campus work. Plant a few here, just for fun.</p>
      </div>
      <div class="plantControls">
        <span class="plantCount" aria-live="polite"><b>0</b> planted</span>
        <button type="button" class="btn" id="plantBtn">Plant a tree</button>
        <button type="button" class="btn secondaryBtn" id="plantClear" hidden>Clear</button>
      </div>
    </div>
    <div class="plantField" id="plantField" aria-hidden="true"><i class="plantGround"></i></div>`;
  const field = $("#plantField");
  const count = $(".plantCount b", host);
  const clear = $("#plantClear");
  const kinds = [
    '<circle cx="20" cy="18" r="15"/><rect x="18" y="30" width="4" height="14"/>',
    '<path d="M20 2 L32 22 H8Z M20 12 L35 34 H5Z"/><rect x="18" y="34" width="4" height="10"/>',
    '<ellipse cx="20" cy="17" rx="12" ry="16"/><rect x="18" y="30" width="4" height="14"/>',
  ];
  let n = 0;
  const plant = (x) => {
    if (n >= 28) return;
    n++;
    const t = el("span", "plantTree");
    const s = 0.7 + Math.random() * 0.9;
    t.style.left = `${x ?? 4 + Math.random() * 92}%`;
    t.style.setProperty("--s", s.toFixed(2));
    t.style.setProperty("--tone", String(Math.round(Math.random() * 40 - 15)));
    t.innerHTML = `<svg viewBox="0 0 40 46">${kinds[(Math.random() * kinds.length) | 0]}</svg>`;
    field.appendChild(t);
    count.textContent = n;
    clear.hidden = false;
  };
  $("#plantBtn").addEventListener("click", () => plant());
  field.parentElement.addEventListener("click", (e) => {
    const r = field.getBoundingClientRect();
    if (e.target.closest("button") || e.clientY < r.top - 20 || e.clientY > r.bottom + 10) return;
    plant(Math.min(96, Math.max(4, ((e.clientX - r.left) / r.width) * 100)));
  });
  clear.addEventListener("click", () => {
    $$(".plantTree", field).forEach((t) => t.remove());
    n = 0;
    count.textContent = 0;
    clear.hidden = true;
  });
}
