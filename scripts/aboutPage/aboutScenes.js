/* ==========================================================================
   aboutScenes.js
   The scenery for each chapter of the About journey.

   Every scene is a full-screen SVG that sits behind the page. Colours come
   from CSS (see aboutJourney.css), so the same drawing works in light and
   dark mode and takes the chapter's hue. Shapes are generated from a fixed
   seed, so a chapter always looks the same.

   Classes used inside the scenes
     par   : a layer that drifts with the pointer and the scroll (--d = depth)
     pop   : rises into view when the chapter becomes active (--k = order)
     f1-f4 : land / water layers, far to near
     fa    : accent fill    sa : accent stroke    sw : soft stroke
   ========================================================================== */

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const W = 1440;
const H = 900;
const f = (n) => Math.round(n * 10) / 10;

/* soft rolling ridge, closed along the bottom */
function ridge(seed, y, amp, n = 8) {
  const r = rng(seed);
  const pts = [];
  for (let i = 0; i <= n; i++) pts.push([(i * W) / n, y + (r() - 0.5) * 2 * amp]);
  let d = `M0 ${H} L0 ${f(pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) {
    const [px, py] = pts[i - 1];
    const [x, yy] = pts[i];
    d += ` Q${f(px + (x - px) * 0.5)} ${f(py)} ${f((px + x) / 2)} ${f((py + yy) / 2)}`;
  }
  return `${d} L${W} ${f(pts[n][1])} L${W} ${H}Z`;
}

/* sharp mountain ridge */
function peaks(seed, y, amp, n = 9) {
  const r = rng(seed);
  let d = `M0 ${H} L0 ${f(y)}`;
  for (let i = 1; i <= n; i++) {
    const x = (i * W) / n;
    const up = i % 2 === 1;
    d += ` L${f(x - W / n / 2 + (r() - 0.5) * 40)} ${f(y - (up ? amp * (0.55 + r() * 0.45) : -amp * 0.15 * r()))}`;
    d += ` L${f(x)} ${f(y + (r() - 0.5) * amp * 0.3)}`;
  }
  return `${d} L${W} ${H}Z`;
}

function wave(y, amp, len, w = W * 2) {
  let d = `M0 ${y}`;
  for (let x = 0; x < w; x += len) {
    d += ` q${len / 4} ${-amp} ${len / 2} 0 t${len / 2} 0`;
  }
  return `${d} V${H} H0Z`;
}

function bird(x, y, s = 1, delay = 0, dur = 24) {
  return `<g class="bird" style="--bx:${x}px;--by:${y}px;--s:${s};--dl:${delay}s;--du:${dur}s"><path class="sw" d="M0 0 q8 -9 16 0 q8 -9 16 0" fill="none" stroke-width="2.2" stroke-linecap="round"/></g>`;
}

function stars(seed, count, yMax = 520) {
  const r = rng(seed);
  let out = "";
  for (let i = 0; i < count; i++) {
    const s = r() < 0.12 ? 2.6 : r() < 0.4 ? 1.8 : 1.1;
    out += `<circle class="star" cx="${f(r() * W)}" cy="${f(r() * yMax)}" r="${s}" style="--tw:${f(2 + r() * 4)}s;--td:${f(r() * 5)}s"/>`;
  }
  return out;
}

function pines(seed, y, count, scale = 1) {
  const r = rng(seed);
  let out = "";
  for (let i = 0; i < count; i++) {
    const x = r() * W;
    const h = (70 + r() * 90) * scale;
    const w = h * 0.38;
    out += `<path d="M${f(x)} ${f(y - h)} l${f(w)} ${f(h * 0.45)} h${f(-w * 0.55)} l${f(w * 0.7)} ${f(h * 0.4)} h${f(-w * 1.9)} l${f(w * 0.7)} ${f(-h * 0.4)} h${f(-w * 0.55)}Z"/>`;
  }
  return out;
}

const svg = (inner, extra = "") =>
  `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false" ${extra}>${inner}</svg>`;

/* ---------------------------------------------------------------------- */

const SCENES = {
  /* 1. Trailhead: sun rising over soft hills */
  dawn: () =>
    svg(`
    <g class="par" style="--d:.15"><circle class="glow" cx="720" cy="560" r="300"/><g class="sunLift"><circle class="fa pop" style="--k:2" cx="720" cy="560" r="78"/></g></g>
    <g class="par drift" style="--d:.25"><g class="pop" style="--k:1"><ellipse class="cloud" cx="300" cy="200" rx="120" ry="22"/><ellipse class="cloud" cx="370" cy="184" rx="70" ry="20"/></g></g>
    <g class="par drift2" style="--d:.2"><g class="pop" style="--k:1"><ellipse class="cloud" cx="1090" cy="150" rx="140" ry="24"/><ellipse class="cloud" cx="1020" cy="170" rx="80" ry="18"/></g></g>
    ${bird(180, 330, 1, 0, 30)}${bird(260, 370, 0.8, 3, 34)}${bird(120, 390, 0.7, 6, 28)}
    <g class="par" style="--d:.35"><path class="f1 pop" style="--k:3" d="${ridge(11, 620, 50)}"/></g>
    <g class="par" style="--d:.6"><path class="f2 pop" style="--k:4" d="${ridge(12, 710, 55)}"/></g>
    <g class="par" style="--d:.9"><path class="f3 pop" style="--k:5" d="${ridge(13, 790, 45)}"/></g>
  `),

  /* 2. Meadow: hills, tent, trees, kite, drifting seeds */
  meadow: () => {
    const r = rng(21);
    let seeds = "";
    for (let i = 0; i < 12; i++) {
      seeds += `<g class="seed" style="--sx:${f(80 + r() * 1280)}px;--sd:${f(r() * 12)}s;--su:${f(14 + r() * 10)}s"><line class="sw" x1="0" y1="0" x2="0" y2="12" stroke-width="1.2"/><circle class="seedHead" cx="0" cy="-2" r="3.4"/></g>`;
    }
    const tree = (x, y, s) => `<g class="tree" transform="translate(${x} ${y}) scale(${s})"><rect class="f4" x="-4" y="-40" width="8" height="40"/><circle class="f3" cx="0" cy="-62" r="34"/><circle class="f3" cx="-22" cy="-46" r="22"/><circle class="f3" cx="22" cy="-46" r="22"/></g>`;
    return svg(`
    <g class="par drift" style="--d:.2"><g class="pop" style="--k:1"><ellipse class="cloud" cx="420" cy="170" rx="130" ry="24"/><ellipse class="cloud" cx="500" cy="152" rx="70" ry="20"/></g></g>
    <g class="par" style="--d:.3"><g class="kite pop" style="--k:2"><path class="fa" d="M1180 160 l36 46 l-36 46 l-36 -46Z"/><path class="sa" d="M1180 160 V252 M1144 206 H1216" stroke-width="1.5" fill="none"/><path class="sw kiteTail" d="M1180 252 q-16 30 0 54 t0 56 t0 56" fill="none" stroke-width="2"/></g></g>
    <g class="par" style="--d:.4"><path class="f1 pop" style="--k:3" d="${ridge(22, 640, 60)}"/></g>
    <g class="par" style="--d:.55"><path class="f2 pop" style="--k:4" d="${ridge(23, 730, 50)}"/>
      <g class="pop" style="--k:5">${tree(210, 700, 0.9)}${tree(300, 716, 0.65)}${tree(1180, 704, 1)}</g></g>
    <g class="par" style="--d:.8"><path class="f3 pop" style="--k:6" d="${ridge(24, 800, 40)}"/>
      <g class="pop" style="--k:7"><g transform="translate(980 790)"><path class="f4" d="M0 0 L60 -86 L120 0Z"/><path class="fa" d="M60 -86 L60 0 L40 0 Z" opacity=".55"/><path class="sa" d="M60 -86 V-130" stroke-width="3"/><path class="fa flag" d="M60 -130 l36 11 l-36 11Z"/></g></g></g>
    <g class="seeds">${seeds}</g>
  `);
  },

  /* 3. Voyage: sea, island, boat, gulls, slow compass */
  sea: () =>
    svg(`
    <g class="par" style="--d:.2"><g class="compassSky pop" style="--k:1"><circle class="sw" cx="1180" cy="190" r="96" fill="none" stroke-width="1.5" stroke-dasharray="3 7"/><circle class="sw" cx="1180" cy="190" r="64" fill="none" stroke-width="1.2"/><path class="fa" d="M1180 112 L1190 190 L1180 268 L1170 190Z" opacity=".55"/><path class="sw" d="M1102 190 H1258" stroke-width="1.2"/></g></g>
    <g class="par" style="--d:.3"><g class="pop" style="--k:2"><circle class="fa" cx="880" cy="200" r="46"/></g></g>
    ${bird(640, 250, 1, 0, 36)}${bird(710, 290, 0.75, 4, 40)}${bird(580, 310, 0.6, 8, 32)}
    <g class="par" style="--d:.4"><g class="pop" style="--k:3">
      <path class="f1" d="M180 640 Q330 520 520 600 Q600 630 640 640Z"/>
      <g class="f3">${pines(5, 612, 6, 0.8)}</g>
      <path class="f4" d="M340 598 l26 -42 l26 42Z"/></g></g>
    <g class="par" style="--d:.6"><path class="f1 waveA pop" style="--k:4" d="${wave(650, 12, 220)}"/></g>
    <g class="par" style="--d:.7"><g class="boat pop" style="--k:5"><g class="bob"><path class="f4" d="M0 0 H150 L128 30 H24Z"/><path class="f3" d="M74 -6 V-120 L132 -14Z"/><path class="f2" d="M70 -6 V-100 L22 -14Z"/><path class="sa" d="M74 -6 V-128" stroke-width="3"/></g></g></g>
    <g class="par" style="--d:.8"><path class="f2 waveB pop" style="--k:6" d="${wave(730, 16, 260)}"/></g>
    <g class="par" style="--d:1"><path class="f3 waveC pop" style="--k:7" d="${wave(810, 20, 300)}"/></g>
  `),

  /* 4. Delta: red sun, river, country boat, reeds and rain */
  delta: () => {
    const r = rng(41);
    let rain = "";
    for (let i = 0; i < 46; i++) {
      const x = f(r() * W);
      const y = f(r() * H);
      rain += `<line x1="${x}" y1="${y}" x2="${f(x - 10)}" y2="${f(y + 34)}"/><line x1="${x}" y1="${f(y - H)}" x2="${f(x - 10)}" y2="${f(y - H + 34)}"/>`;
    }
    let reeds = "";
    for (let i = 0; i < 20; i++) {
      const x = 20 + i * 72 + r() * 40;
      const h = 120 + r() * 120;
      reeds += `<g class="reed" style="--rd:${f(r() * 3)}s;--rh:${f(2 + r() * 2)}s" transform="translate(${f(x)} 900)"><path class="reedStem" d="M0 0 Q${f(-8 + r() * 16)} ${f(-h / 2)} ${f(-6 + r() * 12)} ${f(-h)}"/><path class="f4" d="M${f(-6)} ${f(-h)} q6 -34 12 0 q-6 6 -12 0Z"/></g>`;
    }
    return svg(`
    <g class="par" style="--d:.2"><circle class="glow" cx="1090" cy="260" r="260"/><circle class="redSun pop" style="--k:1" cx="1090" cy="260" r="92"/></g>
    <g class="par" style="--d:.35"><path class="f1 pop" style="--k:2" d="${ridge(42, 560, 24)}"/></g>
    <g class="par" style="--d:.5"><path class="f2 pop" style="--k:3" d="${ridge(43, 640, 30)}"/></g>
    <g class="par" style="--d:.6"><g class="pop" style="--k:4"><rect class="riverBand" x="0" y="640" width="1440" height="260"/></g>
      <g class="shimmer"><path class="sw" d="M120 700 h140 M420 740 h200 M860 710 h160 M1160 760 h180 M280 800 h120" stroke-width="2" stroke-linecap="round" stroke-dasharray="14 12"/></g></g>
    <g class="par" style="--d:.8"><g class="boat pop" style="--k:5"><g class="bob"><path class="f4" d="M0 18 Q90 52 190 18 L168 36 Q90 62 22 36Z"/><path class="f3" d="M36 16 Q96 -52 156 16Z"/><path class="sa" d="M96 -26 V-70" stroke-width="3"/><path class="fa" d="M96 -70 l30 9 l-30 9Z"/></g></g></g>
    <g class="par" style="--d:1"><path class="f3 pop" style="--k:6" d="${ridge(44, 840, 20)}"/><g class="reeds pop" style="--k:7;color:inherit">${reeds}</g>
      <g class="lily pop" style="--k:8"><ellipse class="f2" cx="360" cy="800" rx="46" ry="11"/><ellipse class="fa" cx="360" cy="796" rx="12" ry="5"/><ellipse class="f2" cx="1020" cy="770" rx="38" ry="9"/><ellipse class="fa" cx="1020" cy="767" rx="10" ry="4"/></g></g>
    <g class="rain"><g class="rainFall">${rain}</g></g>
  `);
  },

  /* 5. Archive: photographs on a string, film strip, dust, books */
  archive: () => {
    const r = rng(51);
    let dust = "";
    for (let i = 0; i < 26; i++) {
      dust += `<circle class="dust" cx="${f(r() * W)}" cy="${f(r() * H)}" r="${f(1 + r() * 2)}" style="--dd:${f(r() * 10)}s;--du:${f(14 + r() * 12)}s"/>`;
    }
    const frame = (x, y, rot, i) =>
      `<g class="hang" style="--hr:${rot}deg;--hd:${i * 0.7}s" transform="translate(${x} ${y})"><g class="swing"><line class="sw" x1="0" y1="0" x2="0" y2="22" stroke-width="2"/><rect class="paper" x="-62" y="22" width="124" height="150" rx="4"/><rect class="photo" x="-52" y="32" width="104" height="100"/><path class="f3" d="M-52 132 L-20 90 L2 112 L24 78 L52 132Z"/><circle class="fa" cx="26" cy="56" r="11"/><rect class="tape" x="-18" y="14" width="36" height="14" rx="2"/></g></g>`;
    let books = "";
    let bx = 0;
    const rb = rng(52);
    while (bx < W) {
      const w = 26 + rb() * 28;
      const h = 120 + rb() * 130;
      books += `<rect class="${rb() < 0.3 ? "f3" : "f4"}" x="${f(bx)}" y="${f(H - h)}" width="${f(w)}" height="${f(h)}" rx="2"/>`;
      bx += w + 2;
    }
    let holes = "";
    for (let i = 0; i < 34; i++) holes += `<rect x="${i * 56 + 12}" y="14" width="26" height="14" rx="3"/>`;
    return svg(`
    <g class="par" style="--d:.2"><path class="sw hangString" d="M0 90 Q360 190 720 100 T1440 110" fill="none" stroke-width="2.2"/></g>
    <g class="par" style="--d:.3"><g class="pop" style="--k:1">${frame(210, 128, 5, 0)}${frame(520, 156, -4, 1)}${frame(850, 138, 6, 2)}${frame(1160, 140, -5, 3)}</g></g>
    <g class="par" style="--d:.7"><g class="f4 pop" style="--k:3">${books}</g></g>
    <g class="par" style="--d:.9"><g class="filmStrip pop" style="--k:4"><rect class="film" x="-60" y="860" width="1600" height="42"/><g class="filmHoles" transform="translate(-60 860)">${holes}</g></g></g>
    <g class="dusts">${dust}</g>
  `);
  },

  /* 6. Trail: mountains, switchback path that draws as you scroll, a walker */
  trail: () =>
    svg(`
    <g class="par" style="--d:.15"><circle class="glow" cx="1080" cy="420" r="260"/><circle class="fa pop" style="--k:1" cx="1080" cy="420" r="64"/></g>
    <g class="par drift" style="--d:.25"><g class="pop" style="--k:1"><ellipse class="cloud" cx="330" cy="190" rx="130" ry="22"/></g></g>
    <g class="par" style="--d:.3"><path class="f1 pop" style="--k:2" d="${peaks(61, 600, 260)}"/></g>
    <g class="par" style="--d:.5"><path class="f2 pop" style="--k:3" d="${peaks(62, 700, 230)}"/></g>
    <g class="par" style="--d:.8"><path class="f3 pop" style="--k:4" d="${peaks(63, 800, 170)}"/>
      <path id="trailPath" class="sa trailLine" pathLength="1000" d="M180 890 C420 850 300 800 560 780 C800 760 640 710 860 690 C1040 672 940 620 1130 590 C1250 570 1200 540 1250 500" fill="none" stroke-width="5" stroke-linecap="round" stroke-dasharray="12 14"/>
      <g class="pop" style="--k:6"><path class="sa" d="M1250 500 V430" stroke-width="3"/><path class="fa flag" d="M1250 430 l38 12 l-38 12Z"/></g>
      <g id="trailWalker"><circle class="walker" r="9"/><circle class="walkerRing" r="9" fill="none"/></g></g>
    ${bird(920, 210, 0.9, 0, 30)}${bird(990, 250, 0.7, 5, 34)}
  `),

  /* 7. Night sky: stars, moon, constellation, falling star, pines */
  night: () =>
    svg(`
    <g class="starfield par" style="--d:.2"><g class="spin">${stars(71, 90, 560)}</g></g>
    <g class="par" style="--d:.15"><g class="pop" style="--k:1"><circle class="moonGlow" cx="300" cy="190" r="120"/><path class="moon" d="M300 142 A48 48 0 1 0 300 238 A64 64 0 0 1 300 142Z"/></g></g>
    <g class="par" style="--d:.3"><polyline class="constel" pathLength="1" points="860,150 940,210 1020,170 1100,250 1190,210 1270,300 1330,260" fill="none" stroke-width="1.6"/>
      <g class="constelStars"><circle cx="860" cy="150" r="4"/><circle cx="940" cy="210" r="3.4"/><circle cx="1020" cy="170" r="4.4"/><circle cx="1100" cy="250" r="3.4"/><circle cx="1190" cy="210" r="4"/><circle cx="1270" cy="300" r="3.4"/><circle cx="1330" cy="260" r="4.4"/></g></g>
    <g class="shoot"><path class="sw" d="M0 0 L-120 60" stroke-width="2.4" stroke-linecap="round"/></g>
    <g class="par" style="--d:.5"><path class="f1 pop" style="--k:2" d="${ridge(72, 700, 60)}"/></g>
    <g class="par" style="--d:.75"><path class="f3 pop" style="--k:3" d="${ridge(73, 800, 40)}"/><g class="f4 pop" style="--k:4">${pines(74, 830, 14, 1.1)}</g></g>
  `),

  /* 8. Campfire: tents, fire with flicker, rising sparks, smoke */
  camp: () => {
    const r = rng(81);
    let sparks = "";
    for (let i = 0; i < 16; i++) {
      sparks += `<circle class="spark" cx="${f(690 + r() * 60)}" cy="780" r="${f(1.6 + r() * 2)}" style="--sx:${f((r() - 0.5) * 140)}px;--sd:${f(r() * 5)}s;--su:${f(3 + r() * 3)}s"/>`;
    }
    const tent = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="f4" d="M0 0 L110 -150 L220 0Z"/><path class="tentDoor" d="M110 -150 L84 0 H136Z"/></g>`;
    return svg(`
    <g class="par" style="--d:.15"><g>${stars(82, 40, 380)}</g></g>
    <g class="par" style="--d:.4"><path class="f1 pop" style="--k:1" d="${ridge(83, 650, 50)}"/><g class="f2 pop" style="--k:2">${pines(84, 680, 12, 1.2)}</g></g>
    <g class="par" style="--d:.7"><path class="f3 pop" style="--k:3" d="${ridge(85, 790, 30)}"/>
      <g class="pop" style="--k:4">${tent(150, 800, 1.05)}${tent(1060, 804, 1.2)}</g></g>
    <g class="par" style="--d:.9"><g class="fire pop" style="--k:5">
      <circle class="fireGlow" cx="720" cy="770" r="260"/>
      <g class="smoke"><path class="sw" d="M718 690 q-20 -40 0 -80 t0 -80 t0 -80" fill="none" stroke-width="3" stroke-linecap="round"/></g>
      <path class="flame f-a" d="M720 800 C672 780 676 736 700 712 C700 738 716 744 722 722 C732 694 722 676 722 676 C770 700 778 760 720 800Z"/>
      <path class="flame f-b" d="M720 800 C694 790 692 762 708 746 C710 762 722 764 724 750 C730 736 724 728 724 728 C750 742 752 780 720 800Z"/>
      <path class="logs" d="M660 806 L780 790 M664 790 L784 806" stroke-width="12" stroke-linecap="round"/>
      <g>${sparks}</g></g></g>
  `);
  },

  /* 9. Blueprint: gears, institute facade and compass lines drawn on a grid */
  blueprint: () => {
    const gear = (cx, cy, rOut, rIn, teeth) => {
      let d = "";
      for (let i = 0; i < teeth; i++) {
        const a0 = (i / teeth) * Math.PI * 2;
        const a1 = a0 + (Math.PI * 2) / teeth / 2;
        const p = (a, r) => `${f(cx + Math.cos(a) * r)} ${f(cy + Math.sin(a) * r)}`;
        d += `${i ? "L" : "M"}${p(a0, rIn)} L${p(a0 + 0.04, rOut)} L${p(a1 - 0.04, rOut)} L${p(a1, rIn)} `;
      }
      return `${d}Z`;
    };
    return svg(`
    <g class="par" style="--d:.3"><g class="gearA" style="transform-origin:300px 300px"><path class="bp" pathLength="1" d="${gear(300, 300, 130, 108, 14)}"/><circle class="bp" pathLength="1" cx="300" cy="300" r="40"/><path class="bp" pathLength="1" d="M300 260 V340 M260 300 H340"/></g></g>
    <g class="par" style="--d:.45"><g class="gearB" style="transform-origin:476px 410px"><path class="bp" pathLength="1" d="${gear(476, 410, 70, 56, 9)}"/><circle class="bp" pathLength="1" cx="476" cy="410" r="20"/></g></g>
    <g class="par" style="--d:.6"><g class="facade">
      <path class="bp" pathLength="1" d="M760 800 V560 H1380 V800"/>
      <path class="bp" pathLength="1" d="M740 560 L1070 430 L1400 560Z"/>
      <path class="bp" pathLength="1" d="M800 560 V800 M880 560 V800 M960 560 V800 M1180 560 V800 M1260 560 V800 M1340 560 V800"/>
      <path class="bp" pathLength="1" d="M1000 800 V680 Q1070 640 1140 680 V800"/>
      <path class="bp" pathLength="1" d="M720 800 H1420 M740 820 H1400 M760 840 H1380"/>
      <circle class="bp" pathLength="1" cx="1070" cy="505" r="26"/>
    </g></g>
    <g class="par" style="--d:.4"><g class="dims"><path class="bp thin" pathLength="1" d="M760 520 H1380 M760 508 V532 M1380 508 V532"/><path class="bp thin" pathLength="1" d="M1420 560 V800 M1408 560 H1432 M1408 800 H1432"/><circle class="bp thin" pathLength="1" cx="1070" cy="260" r="110" stroke-dasharray="1"/><path class="bp thin" pathLength="1" d="M1070 260 L1148 182"/></g></g>
    <g class="par" style="--d:.2"><path class="bp thin" pathLength="1" d="M90 620 L240 620 L240 760 M90 620 L240 760"/><path class="bp thin" pathLength="1" d="M520 640 q60 -80 120 0"/></g>
  `);
  },

  /* 10. Horizon: sun rays opening over distant mountains */
  sunrise: () => {
    let rays = "";
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      rays += `<path class="ray" d="M1080 640 L${f(1080 + Math.cos(a) * 1500)} ${f(640 + Math.sin(a) * 1500)} L${f(1080 + Math.cos(a + 0.06) * 1500)} ${f(640 + Math.sin(a + 0.06) * 1500)}Z"/>`;
    }
    return svg(`
    <g class="par" style="--d:.1"><g class="rays" style="transform-origin:1080px 640px">${rays}</g></g>
    <g class="par" style="--d:.2"><circle class="glow" cx="1080" cy="640" r="340"/><g class="sunLift"><circle class="fa pop" style="--k:1" cx="1080" cy="640" r="100"/></g></g>
    ${bird(300, 360, 1, 0, 28)}${bird(380, 400, 0.8, 4, 32)}${bird(1020, 330, 0.9, 2, 36)}
    <g class="par" style="--d:.4"><path class="f1 pop" style="--k:2" d="${peaks(91, 680, 200, 7)}"/></g>
    <g class="par" style="--d:.7"><path class="f2 pop" style="--k:3" d="${ridge(92, 770, 40)}"/></g>
    <g class="par" style="--d:.9"><path class="f3 pop" style="--k:4" d="${ridge(93, 840, 24)}"/></g>
  `);
  },

  /* 11. Seeds: saplings grow, ripples spread, butterflies */
  seeds: () => {
    const plant = (x, s, i) => `<g class="plant pop" style="--k:${2 + i};--pd:${i * 0.18}s" transform="translate(${x} 860) scale(${s})"><g class="grow"><path class="sa" d="M0 0 C-6 -50 6 -90 0 -140" stroke-width="5" fill="none" stroke-linecap="round"/><path class="f3 leafL" d="M0 -70 C-50 -86 -64 -50 -60 -40 C-34 -40 -10 -50 0 -70Z"/><path class="f2 leafR" d="M0 -100 C46 -124 64 -86 58 -76 C34 -72 10 -80 0 -100Z"/><path class="f3 leafT" d="M0 -140 C-20 -170 10 -192 0 -204 C26 -190 24 -160 0 -140Z"/></g></g>`;
    return svg(`
    <g class="par" style="--d:.15"><circle class="glow" cx="1180" cy="200" r="220"/><circle class="fa pop" style="--k:1" cx="1180" cy="200" r="54"/></g>
    <g class="par drift" style="--d:.25"><g class="pop" style="--k:1"><ellipse class="cloud" cx="360" cy="170" rx="120" ry="22"/></g></g>
    <g class="par" style="--d:.4"><g class="ripples"><circle class="ripple" cx="720" cy="760" r="60" style="--rd:0s"/><circle class="ripple" cx="720" cy="760" r="60" style="--rd:1.4s"/><circle class="ripple" cx="720" cy="760" r="60" style="--rd:2.8s"/></g></g>
    <g class="par" style="--d:.55"><path class="f1 pop" style="--k:1" d="${ridge(101, 740, 40)}"/></g>
    <g class="par" style="--d:.85"><path class="f2 pop" style="--k:2" d="${ridge(102, 830, 22)}"/>
      ${plant(160, 1.1, 0)}${plant(420, 0.8, 1)}${plant(690, 1.3, 2)}${plant(960, 0.9, 3)}${plant(1230, 1.15, 4)}</g>
    <g class="par" style="--d:.5"><g class="butterfly" style="--bx:0"><path class="fa wingL" d="M0 0 C-22 -22 -30 6 -4 8Z"/><path class="fa wingR" d="M0 0 C22 -22 30 6 4 8Z"/></g><g class="butterfly b2"><path class="fa wingL" d="M0 0 C-22 -22 -30 6 -4 8Z"/><path class="fa wingR" d="M0 0 C22 -22 30 6 4 8Z"/></g></g>
  `);
  },
};

/* The trail scene needs a walker that follows the path. */
export function bindTrailWalker(sceneEl) {
  const path = sceneEl.querySelector("#trailPath");
  const walker = sceneEl.querySelector("#trailWalker");
  if (!path || !walker) return () => {};
  const len = path.getTotalLength();
  return (p) => {
    const pt = path.getPointAtLength(Math.max(0.001, Math.min(1, p)) * len);
    walker.setAttribute("transform", `translate(${f(pt.x)} ${f(pt.y)})`);
  };
}

export function buildScene(key) {
  const make = SCENES[key];
  return make ? make() : "";
}

export const SCENE_KEYS = Object.keys(SCENES);
