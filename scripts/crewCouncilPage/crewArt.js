/* Small drawings for each department. Parts with a class are animated in CSS. */
const times = (n, make) =>
  Array.from({ length: n }, (_, i) => make(i)).join("");
const G = 'viewBox="0 0 320 220" preserveAspectRatio="xMidYMax meet"';
const ground = (fill) =>
  `<ellipse cx="160" cy="206" rx="150" ry="14" fill="${fill}" opacity=".35"/>`;

const ART = {
  finance:
    ground("#7a5a10") +
    times(3, (s) =>
      times(
        3 + s * 2,
        (i) =>
          `<g class="drop" style="--i:${i + s}"><ellipse cx="${66 + s * 62}" cy="${196 - i * 13}" rx="27" ry="10" fill="#f4c542" stroke="#9a7212" stroke-width="3"/></g>`,
      ),
    ) +
    `<g class="bob"><circle cx="262" cy="62" r="30" fill="#ffd966" stroke="#9a7212" stroke-width="5"/><text x="262" y="74" text-anchor="middle" font-size="34" font-weight="800" fill="#7a5708">৳</text></g>`,
  food:
    ground("#5a2d12") +
    times(
      3,
      (i) =>
        `<path class="steam" style="--i:${i}" d="M${128 + i * 32} 92q-14-16 0-30t0-30" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`,
    ) +
    `<path d="M88 106h144l-12 62q-60 22-120 0Z" fill="#46525c"/><rect x="78" y="96" width="164" height="14" rx="7" fill="#65737f"/><path d="M78 118H62M242 118h16" stroke="#46525c" stroke-width="9" stroke-linecap="round"/>` +
    `<g class="flicker"><path d="M130 200q-12-22 8-34 0 14 10 16-2-20 16-28-4 16 10 26t0 20Z" fill="#ff8a2a"/></g><path d="m96 204 128-10M96 194l128 10" stroke="#6b4127" stroke-width="9" stroke-linecap="round"/>`,
  media:
    ground("#2a2350") +
    times(
      3,
      (i) =>
        `<circle class="ring" style="--i:${i}" cx="160" cy="132" r="72" fill="none" stroke="#fff" stroke-width="4"/>`,
    ) +
    `<rect x="78" y="90" width="164" height="100" rx="18" fill="#2c3550"/><rect x="108" y="72" width="58" height="24" rx="8" fill="#2c3550"/><circle cx="160" cy="140" r="38" fill="#8fd3ff" stroke="#e8ecf7" stroke-width="9"/><circle cx="148" cy="128" r="9" fill="#fff"/><circle class="flash" cx="218" cy="110" r="9" fill="#fff3a0"/>`,
  cultural:
    `<path class="beam" d="M70 0 20 206h100Z" fill="#fff" opacity=".18"/><path class="beam two" d="M250 0 200 206h100Z" fill="#fff" opacity=".18"/>` +
    ground("#4a1038") +
    `<circle cx="132" cy="166" r="34" fill="#b5651d"/><circle cx="162" cy="140" r="24" fill="#b5651d"/><path d="m176 126 62-60" stroke="#5a3b26" stroke-width="13" stroke-linecap="round"/><circle cx="140" cy="160" r="11" fill="#3b2314"/>` +
    times(
      4,
      (i) =>
        `<g class="note" style="--i:${i}"><text x="${52 + i * 68}" y="${110 - (i % 2) * 40}" font-size="34" fill="#fff">${i % 2 ? "♫" : "♪"}</text></g>`,
    ),
  sports:
    ground("#0f4a24") +
    `<path d="M70 200V92h180v108" fill="none" stroke="#fff" stroke-width="9"/>` +
    times(
      7,
      (i) =>
        `<path d="M${84 + i * 25} 96v104" stroke="#fff" stroke-width="2" opacity=".5"/>`,
    ) +
    `<g class="bounce"><circle cx="160" cy="172" r="28" fill="#fff" stroke="#1d2733" stroke-width="4"/><path d="m160 158 13 10-5 15h-16l-5-15Z" fill="#1d2733"/></g>`,
  training:
    ground("#173a55") +
    `<circle cx="112" cy="124" r="72" fill="#fdf6e3" stroke="#8a6a3a" stroke-width="10"/><g class="needle"><path d="m112 66 14 58h-28Z" fill="#d6402c"/><path d="m112 182-14-58h28Z" fill="#44536a"/></g><circle cx="112" cy="124" r="8" fill="#8a6a3a"/>` +
    `<path class="rope" d="M198 190c70 0 90-60 46-70s-52 52 0 52 56-70 34-104" fill="none" stroke="#e8b96a" stroke-width="11" stroke-linecap="round"/>`,
  service:
    ground("#3a2a10") +
    `<g class="sway"><path d="M160 170V84" stroke="#2c6e45" stroke-width="9"/><path d="M160 112q-52 4-58-44 52-6 58 44ZM160 92q4-52 58-48-4 52-58 48Z" fill="#4fae5f"/></g>` +
    `<path d="M62 160q42 52 98 40 56 12 98-40-26-12-54 14h-88q-28-26-54-14Z" fill="#c98e62"/>` +
    times(
      3,
      (i) =>
        `<g class="note" style="--i:${i}"><text x="${64 + i * 90}" y="${60 + (i % 2) * 24}" font-size="28" fill="#ff6b6b">♥</text></g>`,
    ),
  camp:
    times(
      14,
      (i) =>
        `<circle class="twinkle" style="--i:${i}" cx="${18 + ((i * 83) % 290)}" cy="${14 + ((i * 47) % 80)}" r="2.6" fill="#fff"/>`,
    ) +
    `<path d="M0 206 74 92l58 82 52-96 136 128Z" fill="#35546b"/>` +
    ground("#0d2418") +
    `<path d="m92 204 68-92 68 92Z" fill="#e0772e"/><path d="m134 204 26-48 26 48Z" fill="#3b1f0e"/><path d="M160 112V88" stroke="#5a3b26" stroke-width="5"/><path class="flag" d="M162 88h34l-10 9 10 9h-34Z" fill="#d6402c"/>`,
  stores:
    ground("#3a2410") +
    `<path d="M36 74h248M36 140h248M46 40v166M274 40v166" stroke="#7a4f2a" stroke-width="9" stroke-linecap="round"/>` +
    times(
      3,
      (i) =>
        `<g class="drop" style="--i:${i}"><rect x="${64 + i * 70}" y="${96 - (i % 2) * 8}" width="52" height="${40 + (i % 2) * 8}" rx="5" fill="#c58a4e" stroke="#6b4524" stroke-width="4"/></g>`,
    ) +
    `<g class="drop" style="--i:4"><circle cx="96" cy="176" r="26" fill="none" stroke="#e8c07a" stroke-width="11"/></g><g class="drop" style="--i:5"><path d="m146 202 34-52 34 52Z" fill="#3f7a45"/><rect x="228" y="158" width="30" height="44" rx="8" fill="#d6402c"/></g>`,
  health:
    ground("#5a1020") +
    `<rect x="84" y="86" width="152" height="112" rx="18" fill="#fff" stroke="#b3263c" stroke-width="7"/><path d="M132 86V68h56v18" fill="none" stroke="#b3263c" stroke-width="9"/><path class="beat-box" d="M147 112h26v18h18v26h-18v18h-26v-18h-18v-26h18Z" fill="#d6293f"/>` +
    `<path class="pulse" d="M4 46h80l14-28 22 52 18-38 12 14h166" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
};

export const sceneArt = (name) =>
  `<svg ${G} aria-hidden="true">${ART[name] ?? ART.camp}</svg>`;

/* each scene's sky (light, dark) and accent */
export const SKY = {
  finance: ["#ffe9a8", "#f3c65a", "#3b2c08", "#171104", "#9a7212", 44],
  food: ["#ffd2a8", "#f39b66", "#45200c", "#1a0d06", "#b0521d", 22],
  media: ["#cfd6ff", "#9aa6ee", "#1d2150", "#0c0e24", "#4a55b8", 232],
  cultural: ["#f6c1e6", "#c97fd0", "#421344", "#19071c", "#9a2f8f", 305],
  sports: ["#c8f0c0", "#76c884", "#0f3a20", "#06170d", "#1f7a3c", 135],
  training: ["#c4e6f7", "#7fbde0", "#0e2f45", "#06131d", "#1f6a94", 202],
  service: ["#e8f2b8", "#b7d46a", "#2b3710", "#111705", "#5f7d17", 74],
  camp: ["#7fb6d9", "#f4c58a", "#101a40", "#060a1c", "#2b5f8a", 214],
  stores: ["#efdcc0", "#cfa873", "#36240f", "#150e06", "#8a5a24", 32],
  health: ["#ffc9c9", "#f08890", "#46101a", "#1b060a", "#b3263c", 352],
};
