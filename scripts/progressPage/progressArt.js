// Drawn badges, used until a real image exists in assets/badges/.
export const TYPES = {
  event: { label: "Events", one: "Event", colour: "#1f7a8c" },
  badge: { label: "Badges", one: "Badge", colour: "#14804f" },
  certificate: { label: "Certificates", one: "Certificate", colour: "#3f5fb5" },
  award: { label: "Awards", one: "Award", colour: "#a9761b" },
  logbook: { label: "Log books", one: "Log book", colour: "#8a4b86" },
};

const SHAPES = {
  event: '<path d="M32 3 57 13v19c0 15-11 24-25 29C18 56 7 47 7 32V13z"/>',
  badge: '<path d="M32 2 58 17v30L32 62 6 47V17z"/>',
  certificate: '<rect x="8" y="5" width="48" height="54" rx="7"/>',
  award:
    '<path d="M32 2l8 7 11-1 3 11 9 7-5 10 2 11-11 3-6 10-11-4-11 4-6-10-11-3 2-11-5-10 9-7 3-11 11 1z"/>',
  logbook:
    '<path d="M10 8c9-4 17-2 22 3 5-5 13-7 22-3v48c-9-3-17-2-22 3-5-5-13-6-22-3z"/>',
};

const MOTIFS = [
  '<path d="M18 43 32 20l14 23zM32 31l-6 12h12z"/>', // tent
  '<path d="M32 18c9 9 11 14 11 18a11 11 0 01-22 0c0-4 3-8 5-10 0 4 2 6 4 6-2-5-1-9 2-14z"/>', // flame
  '<circle cx="32" cy="32" r="14"/><path d="M32 22l4 10-4 10-4-10z"/>', // compass
  '<path d="M20 44c-2-16 8-24 25-24 0 17-9 27-25 24zM22 42l14-13"/>', // leaf
  '<path d="M16 42l11-18 7 11 5-7 10 14z"/>', // hills
  '<path d="M32 18l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z"/>', // star
  '<path d="M22 24c10 0 10 16 20 16M42 24c-10 0-10 16-20 16"/><circle cx="32" cy="32" r="5"/>', // knot
  '<path d="M28 20h8v8h8v8h-8v8h-8v-8h-8v-8h8z"/>', // aid
];

const hash = (s) =>
  [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export function badgeSvg(item) {
  const t = TYPES[item.type];
  const motif = MOTIFS[hash(item.title) % MOTIFS.length];
  return `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="${t.colour}">${SHAPES[item.type]}</g>
    <g fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${motif}</g></svg>`;
}

// Swap in the real picture if it exists; otherwise the drawing stays.
const tried = new Map();
export function useRealImage(holder, item) {
  if (!item.image) return;
  const src = new URL(`../../assets/badges/${item.image}`, import.meta.url)
    .href;
  if (!tried.has(src)) {
    tried.set(
      src,
      new Promise((ok) => {
        const img = new Image();
        img.onload = () => ok(true);
        img.onerror = () => ok(false);
        img.src = src;
      }),
    );
  }
  tried.get(src).then((found) => {
    if (found && holder.isConnected)
      holder.innerHTML = `<img src="${src}" alt="">`;
  });
}
