/* coverArt.js - original SVG cover illustrations made in code, so the demo
   data needs no image files. Replace with real photos any time: just put a
   real URL in `media.coverImage` / `coverImage` and these are skipped.     */

const BASE_HUE = {
  camp: 252,
  service: 138,
  competition: 18,
  training: 198,
  campus: 214,
  achievement: 44,
  general: 168,
  urgent: 4,
  high: 38,
  normal: 150,
  low: 205,
};

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const MOTIFS = {
  camp: (r, h) => {
    let o = "";
    for (let i = 0; i < 38; i++)
      o += `<circle cx="${r() * 800}" cy="${r() * 240}" r="${0.8 + r() * 1.8}" fill="#fff" opacity="${0.4 + r() * 0.6}"/>`;
    o += `<circle cx="640" cy="92" r="40" fill="hsl(${h + 30} 90% 88%)"/><circle cx="656" cy="84" r="36" fill="hsl(${h} 50% 22%)" opacity=".55"/>`;
    o += `<path d="M0 500V380Q200 330 400 372T800 350V500Z" fill="hsl(${h} 35% 14%)"/>`;
    o += `<path d="M110 400 230 250 350 400Z" fill="hsl(${h + 20} 55% 46%)"/><path d="M230 250 280 400H180Z" fill="hsl(${h + 20} 55% 30%)"/>`;
    o += `<path d="M420 410 530 290 640 410Z" fill="hsl(${h - 20} 60% 52%)"/><path d="M530 290 575 410H485Z" fill="hsl(${h - 20} 60% 34%)"/>`;
    o += `<path d="M395 430c-22-26 6-44 2-74 24 16 40 42 22 74z" fill="hsl(28 98% 56%)"/><path d="M399 430c-10-14 3-24 1-40 12 9 20 24 11 40z" fill="hsl(48 100% 70%)"/>`;
    return o;
  },
  service: (r, h) => {
    let o = `<circle cx="150" cy="110" r="56" fill="hsl(${h + 50} 90% 86%)" opacity=".9"/>`;
    o += `<path d="M0 500V360Q220 290 420 350T800 320V500Z" fill="hsl(${h} 45% 30%)"/><path d="M0 500V420Q260 380 480 420T800 400V500Z" fill="hsl(${h} 50% 22%)"/>`;
    for (let i = 0; i < 6; i++) {
      const x = 90 + i * 125 + r() * 30,
        s = 0.7 + r() * 0.7;
      o += `<g transform="translate(${x} ${390 - r() * 30}) scale(${s})"><rect x="-5" y="-30" width="10" height="46" fill="hsl(${h - 100} 40% 20%)"/><circle cx="0" cy="-52" r="34" fill="hsl(${h + 8 * i} 55% 42%)"/><circle cx="-18" cy="-36" r="22" fill="hsl(${h} 55% 36%)"/></g>`;
    }
    o += `<path d="M600 190c-34-40-90 6-60 52 22 32 60 52 60 52s38-20 60-52c30-46-26-92-60-52z" fill="hsl(350 80% 60%)" opacity=".92"/>`;
    return o;
  },
  competition: (r, h) => {
    let o = "";
    for (let i = 0; i < 46; i++)
      o += `<rect x="${r() * 780}" y="${r() * 420}" width="${6 + r() * 8}" height="${10 + r() * 12}" fill="hsl(${r() * 360} 85% 62%)" transform="rotate(${r() * 360} 400 250)" opacity=".85"/>`;
    o += `<path d="M0 500V430Q400 380 800 430V500Z" fill="hsl(${h} 45% 20%)"/>`;
    o += `<path d="M310 130h180v90c0 60-40 96-90 96s-90-36-90-96z" fill="hsl(46 92% 56%)"/><path d="M310 150h-48c0 50 24 80 60 86M490 150h48c0 50-24 80-60 86" fill="none" stroke="hsl(46 92% 56%)" stroke-width="14"/><rect x="376" y="316" width="48" height="40" fill="hsl(40 80% 44%)"/><rect x="334" y="356" width="132" height="30" rx="6" fill="hsl(${h} 50% 28%)"/><path d="M345 150h24v100c-18-10-24-40-24-100z" fill="#fff" opacity=".35"/>`;
    return o;
  },
  training: (r, h) => {
    let o = `<circle cx="400" cy="250" r="150" fill="hsl(${h} 40% 14%)" stroke="hsl(${h + 20} 70% 70%)" stroke-width="8"/>`;
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2,
        l = i % 9 === 0 ? 24 : 12;
      o += `<line x1="${400 + Math.cos(a) * 138}" y1="${250 + Math.sin(a) * 138}" x2="${400 + Math.cos(a) * (138 - l)}" y2="${250 + Math.sin(a) * (138 - l)}" stroke="hsl(${h + 20} 70% 80%)" stroke-width="3"/>`;
    }
    o += `<path d="M400 250 440 168 460 250 440 332Z" fill="hsl(8 85% 58%)" transform="rotate(-38 400 250)"/><path d="M400 250 360 332 340 250 360 168Z" fill="hsl(${h} 30% 86%)" transform="rotate(-38 400 250)"/><circle cx="400" cy="250" r="12" fill="hsl(${h} 40% 14%)" stroke="#fff" stroke-width="3"/>`;
    o += `<path d="M40 440c120-60 200 40 320-10s200-40 400 10" fill="none" stroke="hsl(${h + 40} 65% 66%)" stroke-width="10" stroke-linecap="round" opacity=".8"/><path d="M40 470c120-50 200 30 320-8s200-30 400 8" fill="none" stroke="hsl(${h + 40} 65% 76%)" stroke-width="5" stroke-linecap="round" opacity=".6"/>`;
    return o;
  },
  campus: (r, h) => {
    let o = `<circle cx="120" cy="100" r="46" fill="hsl(${h + 40} 90% 88%)" opacity=".85"/>`;
    o += `<rect x="0" y="420" width="800" height="80" fill="hsl(${h} 30% 18%)"/>`;
    const bs = [
      [60, 200, 140],
      [210, 140, 110],
      [330, 240, 170],
      [510, 170, 120],
      [640, 220, 130],
    ];
    bs.forEach(([x, hh, w], i) => {
      o += `<rect x="${x}" y="${420 - hh}" width="${w}" height="${hh}" fill="hsl(${h + i * 6} 38% ${24 + i * 4}%)"/>`;
      for (let yy = 440 - hh; yy < 400; yy += 34)
        for (let xx = x + 14; xx < x + w - 18; xx += 30)
          o += `<rect x="${xx}" y="${yy}" width="14" height="18" fill="hsl(46 95% ${r() > 0.35 ? 72 : 30}%)"/>`;
    });
    o += `<rect x="408" y="120" width="5" height="70" fill="#ddd"/><path d="M413 122h60l-14 16 14 16h-60z" fill="hsl(${h - 120} 70% 52%)"/>`;
    return o;
  },
  achievement: (r, h) => {
    let o = "";
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      o += `<path d="M400 230 L${400 + Math.cos(a - 0.08) * 520} ${230 + Math.sin(a - 0.08) * 520} L${400 + Math.cos(a + 0.08) * 520} ${230 + Math.sin(a + 0.08) * 520}Z" fill="hsl(${h} 90% 70%)" opacity=".16"/>`;
    }
    o += `<path d="M340 250l-40 190 70-38 30 50 30-200z" fill="hsl(352 70% 50%)"/><path d="M460 250l40 190-70-38-30 50-30-200z" fill="hsl(352 70% 40%)"/>`;
    o += `<circle cx="400" cy="230" r="110" fill="hsl(${h} 90% 56%)"/><circle cx="400" cy="230" r="86" fill="hsl(${h} 90% 66%)" stroke="hsl(${h} 70% 40%)" stroke-width="6"/>`;
    o += `<path d="M400 168l17 36 40 5-29 28 8 39-36-20-36 20 8-39-29-28 40-5z" fill="hsl(${h} 90% 94%)"/>`;
    return o;
  },
  general: (r, h) => {
    let o = `<circle cx="660" cy="100" r="50" fill="hsl(${h + 50} 90% 88%)" opacity=".9"/>`;
    for (let i = 0; i < 4; i++)
      o += `<g opacity=".85" transform="translate(${r() * 700} ${60 + r() * 220})"><ellipse rx="70" ry="22" fill="#fff"/><ellipse cx="-30" cy="-12" rx="34" ry="22" fill="#fff"/><ellipse cx="26" cy="-16" rx="40" ry="26" fill="#fff"/></g>`;
    o += `<path d="M180 330 560 170 430 360 380 318 330 392 318 304Z" fill="#fff"/><path d="M318 304 560 170 380 318Z" fill="hsl(${h} 30% 80%)"/><path d="M180 330c-80 40-110 90-150 130" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="4 14" stroke-linecap="round"/>`;
    o += `<path d="M0 500V440Q200 400 420 440T800 420V500Z" fill="hsl(${h} 42% 24%)"/>`;
    return o;
  },
  alert: (r, h) => {
    let o = "";
    for (let i = 0; i < 4; i++)
      o += `<circle cx="400" cy="270" r="${70 + i * 54}" fill="none" stroke="hsl(${h} 90% 62%)" stroke-width="5" opacity="${0.55 - i * 0.12}"/>`;
    o += `<path d="M400 120 560 390H240Z" fill="hsl(${h} 85% 54%)" stroke="#fff" stroke-width="10" stroke-linejoin="round"/><rect x="388" y="212" width="24" height="100" rx="10" fill="#fff"/><circle cx="400" cy="346" r="14" fill="#fff"/>`;
    return o;
  },
};
MOTIFS.urgent = MOTIFS.alert;

export function coverArt(seed, kind = "general") {
  const key = MOTIFS[kind] ? kind : "general";
  const h = (BASE_HUE[key] ?? 168) + (hash(seed) % 26) - 13;
  const r = rng(hash(seed + key));
  const dark = key === "camp" || key === "training" || key === "alert";
  const top = dark ? `hsl(${h} 60% 16%)` : `hsl(${h} 70% 74%)`;
  const bot = dark ? `hsl(${h + 30} 55% 30%)` : `hsl(${h + 40} 65% 90%)`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient></defs><rect width="800" height="500" fill="url(#g)"/>${MOTIFS[key](r, h)}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
