/* ==========================================================================
   A tiny 3D camp drawn on a canvas. No library.
   Every object is a list of flat faces. Each frame the faces are turned,
   projected to the screen, and painted from the farthest to the nearest.
   ========================================================================== */

const PITCH = 0.6; // how far we look down (radians)
const COS_P = Math.cos(PITCH);
const SIN_P = Math.sin(PITCH);
const CAMERA = 46; // bigger = flatter perspective
const LIGHT = normalise([-0.5, 0.85, -0.35]);

function normalise([x, y, z]) {
  const l = Math.hypot(x, y, z) || 1;
  return [x / l, y / l, z / l];
}

export function spotOf(angle, dist) {
  const a = (angle * Math.PI) / 180;
  return [dist * Math.sin(a), -dist * Math.cos(a)];
}

/* ---------- shapes (all in local units, y is up) ---------- */
const face = (pts, color, extra) => ({ pts, color, ...extra });

function turnLocal([x, y, z], deg, ox, oz) {
  const a = (deg * Math.PI) / 180;
  return [
    ox + x * Math.cos(a) + z * Math.sin(a),
    y,
    oz - x * Math.sin(a) + z * Math.cos(a),
  ];
}
/* move a set of faces to (ox, oz) and spin them by deg */
function place(faces, ox, oz, deg = 0) {
  return faces.map((f) => ({
    ...f,
    pts: f.pts.map((p) => turnLocal(p, deg, ox, oz)),
  }));
}

function box(cx, y0, cz, w, h, d, color) {
  const x0 = cx - w / 2,
    x1 = cx + w / 2,
    z0 = cz - d / 2,
    z1 = cz + d / 2,
    y1 = y0 + h;
  return [
    face(
      [
        [x0, y0, z0],
        [x1, y0, z0],
        [x1, y1, z0],
        [x0, y1, z0],
      ],
      color,
    ),
    face(
      [
        [x1, y0, z1],
        [x0, y0, z1],
        [x0, y1, z1],
        [x1, y1, z1],
      ],
      color,
    ),
    face(
      [
        [x0, y0, z1],
        [x0, y0, z0],
        [x0, y1, z0],
        [x0, y1, z1],
      ],
      color,
    ),
    face(
      [
        [x1, y0, z0],
        [x1, y0, z1],
        [x1, y1, z1],
        [x1, y1, z0],
      ],
      color,
    ),
    face(
      [
        [x0, y1, z0],
        [x1, y1, z0],
        [x1, y1, z1],
        [x0, y1, z1],
      ],
      color,
    ),
  ];
}

function cone(cx, y0, cz, r, h, sides, color) {
  const top = [cx, y0 + h, cz];
  return Array.from({ length: sides }, (_, i) => {
    const a = (i / sides) * Math.PI * 2,
      b = ((i + 1) / sides) * Math.PI * 2;
    return face(
      [
        [cx + r * Math.cos(a), y0, cz + r * Math.sin(a)],
        [cx + r * Math.cos(b), y0, cz + r * Math.sin(b)],
        top,
      ],
      color,
    );
  });
}

function drum(cx, y0, cz, r, h, sides, color, topColor = color) {
  const ring = (y) =>
    Array.from({ length: sides }, (_, i) => {
      const a = (i / sides) * Math.PI * 2;
      return [cx + r * Math.cos(a), y, cz + r * Math.sin(a)];
    });
  const lo = ring(y0),
    hi = ring(y0 + h);
  const faces = lo.map((p, i) =>
    face([p, lo[(i + 1) % sides], hi[(i + 1) % sides], hi[i]], color),
  );
  faces.push(face(hi, topColor));
  return faces;
}

/* ridge tent with a door on the front (local -z) */
function tent(w, h, d, color, dark) {
  const x = w / 2,
    z = d / 2;
  return [
    face(
      [
        [-x, 0, -z],
        [-x, 0, z],
        [0, h, z],
        [0, h, -z],
      ],
      color,
    ),
    face(
      [
        [x, 0, z],
        [x, 0, -z],
        [0, h, -z],
        [0, h, z],
      ],
      color,
    ),
    face(
      [
        [-x, 0, z],
        [x, 0, z],
        [0, h, z],
      ],
      dark,
    ),
    face(
      [
        [-x, 0, -z],
        [x, 0, -z],
        [0, h, -z],
      ],
      dark,
    ),
    face(
      [
        [-x * 0.42, 0.02, -z - 0.03],
        [x * 0.42, 0.02, -z - 0.03],
        [0, h * 0.68, -z - 0.03],
      ],
      [58, 45, 30],
      { glow: [255, 196, 96], lift: 0.4 },
    ),
  ];
}

const pine = (x, z, s = 1) => [
  ...drum(x, 0, z, 0.16 * s, 0.7 * s, 5, [110, 78, 48]),
  ...cone(x, 0.6 * s, z, 0.95 * s, 1.3 * s, 7, [38, 112, 74]),
  ...cone(x, 1.35 * s, z, 0.72 * s, 1.15 * s, 7, [47, 132, 85]),
  ...cone(x, 2.05 * s, z, 0.48 * s, 0.95 * s, 7, [60, 150, 96]),
];

const WOOD = [150, 104, 62],
  WOOD_D = [112, 76, 46],
  CANVAS = [222, 196, 138],
  CANVAS_D = [184, 154, 100];

/* ---------- what stands at each place; t = time in seconds ---------- */
const BUILDERS = {
  activity(t) {
    const f = [];
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      f.push(
        ...box(
          Math.cos(a) * 0.95,
          0,
          Math.sin(a) * 0.95,
          0.34,
          0.22,
          0.34,
          [142, 140, 132],
        ),
      );
    }
    f.push(
      ...place(box(0, 0.05, 0, 1.4, 0.2, 0.24, WOOD_D), 0, 0, 35),
      ...place(box(0, 0.05, 0, 1.4, 0.2, 0.24, WOOD), 0, 0, -45),
    );
    const k = (o) =>
      1 + 0.14 * Math.sin(t * 9 + o) + 0.08 * Math.sin(t * 17 + o * 3);
    const hot = (pts, c) => pts.map((p) => ({ ...p, color: c, flame: true }));
    f.push(...hot(cone(0, 0.15, 0, 0.55, 1.5 * k(0), 6, []), [244, 116, 40]));
    f.push(
      ...hot(cone(0.22, 0.15, -0.2, 0.3, 1.0 * k(2), 5, []), [255, 160, 46]),
    );
    f.push(
      ...hot(cone(-0.2, 0.15, -0.28, 0.24, 0.8 * k(4), 5, []), [255, 214, 90]),
    );
    return f;
  },
  notices(t) {
    const f = [
      ...drum(0, 0, 0, 0.55, 0.25, 8, [160, 156, 146]),
      ...drum(0, 0.2, 0, 0.08, 4.6, 6, [222, 216, 200]),
    ];
    const N = 7;
    const pt = (i, y) => [
      0.08 + (i / N) * 2,
      y + Math.sin(t * 3.2 - i * 0.8) * 0.1 * (i / N),
      Math.sin(t * 3.2 - i * 0.8) * 0.24 * (i / N),
    ];
    for (let i = 0; i < N; i++) {
      f.push(
        face(
          [pt(i, 3.55), pt(i + 1, 3.55), pt(i + 1, 4.7), pt(i, 4.7)],
          i < 3 ? [201, 162, 75] : [15, 122, 83],
          { flat: true },
        ),
      );
    }
    return f;
  },
  resources() {
    return [
      ...box(0, 0, 0, 2.4, 1.3, 1.8, [176, 128, 80]),
      ...[
        [-1.45, -1.1],
        [1.45, -1.1],
      ].flatMap(() => []),
      face(
        [
          [-1.45, 1.25, -1.15],
          [1.45, 1.25, -1.15],
          [1.45, 2.25, 0],
          [-1.45, 2.25, 0],
        ],
        [144, 62, 46],
      ),
      face(
        [
          [1.45, 1.25, 1.15],
          [-1.45, 1.25, 1.15],
          [-1.45, 2.25, 0],
          [1.45, 2.25, 0],
        ],
        [144, 62, 46],
      ),
      face(
        [
          [-1.2, 1.3, -0.9],
          [-1.2, 1.3, 0.9],
          [-1.2, 2.1, 0],
        ],
        [176, 128, 80],
      ),
      face(
        [
          [1.2, 1.3, 0.9],
          [1.2, 1.3, -0.9],
          [1.2, 2.1, 0],
        ],
        [176, 128, 80],
      ),
      face(
        [
          [-0.35, 0, -0.92],
          [0.35, 0, -0.92],
          [0.35, 0.95, -0.92],
          [-0.35, 0.95, -0.92],
        ],
        [84, 58, 36],
      ),
      face(
        [
          [0.6, 0.55, -0.92],
          [1, 0.55, -0.92],
          [1, 0.95, -0.92],
          [0.6, 0.95, -0.92],
        ],
        [120, 170, 190],
        { glow: [255, 208, 110], lift: 0.3 },
      ),
      face(
        [
          [-1, 0.55, -0.92],
          [-0.6, 0.55, -0.92],
          [-0.6, 0.95, -0.92],
          [-1, 0.95, -0.92],
        ],
        [120, 170, 190],
        { glow: [255, 208, 110], lift: 0.3 },
      ),
    ];
  },
  blood() {
    return [
      ...tent(2.2, 1.6, 2.2, [240, 238, 230], [214, 212, 204]),
      /* a red drop on a small board */
      ...box(1.55, 0, -0.9, 0.1, 0.9, 0.1, WOOD),
      face(
        [
          [1.55, 1.75, -0.96],
          [1.88, 1.22, -0.96],
          [1.76, 0.95, -0.96],
          [1.55, 0.86, -0.96],
          [1.34, 0.95, -0.96],
          [1.22, 1.22, -0.96],
        ],
        [205, 46, 58],
        { flat: true, lift: 0.2 },
      ),
    ];
  },
  skill() {
    const f = [];
    for (const x of [-0.85, 0.85])
      for (const z of [-0.65, 0.65])
        f.push(...box(x, 0, z, 0.16, 2.9, 0.16, WOOD_D));
    f.push(...box(0, 2.0, 0, 2.1, 0.14, 1.7, WOOD));
    f.push(...cone(0, 2.9, 0, 1.45, 0.9, 4, [233, 143, 58]));
    for (let i = 0; i < 6; i++)
      f.push(...box(0, 0.25 + i * 0.3, -0.8, 0.8, 0.07, 0.07, [222, 196, 138]));
    f.push(
      ...box(-0.42, 0, -0.82, 0.06, 2.0, 0.06, CANVAS_D),
      ...box(0.42, 0, -0.82, 0.06, 2.0, 0.06, CANVAS_D),
    );
    return f;
  },
  contact() {
    return [
      ...box(0, 0, 0, 0.18, 2.3, 0.18, WOOD_D),
      face(
        [
          [-0.05, 1.7, -0.12],
          [1.1, 1.7, -0.12],
          [1.4, 1.93, -0.12],
          [1.1, 2.16, -0.12],
          [-0.05, 2.16, -0.12],
        ],
        [201, 162, 75],
        { flat: true },
      ),
      face(
        [
          [0.05, 1.1, -0.12],
          [-1, 1.1, -0.12],
          [-1.3, 1.33, -0.12],
          [-1, 1.56, -0.12],
          [0.05, 1.56, -0.12],
        ],
        [176, 128, 80],
        { flat: true },
      ),
      ...box(0.95, 0, 0.1, 0.12, 0.7, 0.12, WOOD_D),
      ...box(0.95, 0.7, 0.1, 0.6, 0.45, 0.4, [190, 62, 54]),
    ];
  },
  leader() {
    return [
      ...box(0, 0, 0, 0.8, 1.1, 0.8, [222, 184, 90]),
      ...box(-0.85, 0, 0, 0.8, 0.75, 0.8, [196, 200, 204]),
      ...box(0.85, 0, 0, 0.8, 0.5, 0.8, [190, 128, 84]),
      ...drum(0, 1.1, 0, 0.08, 0.3, 6, [201, 162, 75]),
      ...cone(0, 1.95, 0, 0.36, -0.6, 8, [232, 190, 80]),
    ];
  },
  subunits() {
    const tones = [
      [
        [86, 146, 108],
        [62, 112, 82],
      ],
      [
        [210, 122, 70],
        [168, 94, 52],
      ],
      [
        [86, 130, 178],
        [62, 98, 138],
      ],
      [
        [196, 164, 74],
        [156, 128, 54],
      ],
      [
        [150, 112, 170],
        [116, 84, 134],
      ],
      [
        [182, 82, 82],
        [142, 60, 62],
      ],
    ];
    return tones.flatMap(([c, d], i) =>
      place(
        tent(0.95, 0.8, 1.1, c, d),
        ((i % 3) - 1) * 1.25,
        i < 3 ? -0.75 : 0.8,
      ),
    );
  },
  crew() {
    const f = [
      ...drum(0, 0, 0, 0.22, 0.6, 6, WOOD_D),
      ...drum(0, 0.6, 0, 1.05, 0.16, 12, WOOD, [190, 142, 92]),
    ];
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      f.push(
        ...drum(
          Math.cos(a) * 1.65,
          0,
          Math.sin(a) * 1.65,
          0.26,
          0.45,
          7,
          WOOD_D,
          [204, 164, 112],
        ),
      );
    }
    return f;
  },
  alumni(t) {
    const sway = Math.sin(t * 1.1) * 0.05;
    return [
      ...drum(0, 0, 0, 0.38, 1.9, 7, [112, 80, 52]),
      ...[
        [0, 2.6, 0, 1.5],
        [-0.95, 2.1, 0.2, 0.95],
        [1, 2.2, -0.2, 0.9],
        [0.2, 3.4, 0.1, 0.95],
      ].flatMap(([x, y, z, r], i) => [
        ...cone(
          x + sway,
          y,
          z,
          r,
          r * 0.9,
          7,
          i % 2 ? [88, 150, 76] : [70, 134, 68],
        ),
        ...cone(x + sway, y, z, r, -r * 0.6, 7, [52, 108, 56]),
      ]),
    ];
  },
  polls() {
    return [
      ...box(-0.75, 0, 0, 0.12, 1.6, 0.12, WOOD_D),
      ...box(0.75, 0, 0, 0.12, 1.6, 0.12, WOOD_D),
      ...box(0, 0.7, 0, 1.6, 1, 0.12, [196, 150, 98]),
      ...[
        [-0.45, 1.1, [250, 246, 232]],
        [0.02, 0.9, [255, 214, 110]],
        [0.46, 1.16, [168, 214, 196]],
      ].map(([x, y, c]) =>
        face(
          [
            [x - 0.17, y, -0.09],
            [x + 0.17, y, -0.09],
            [x + 0.17, y + 0.42, -0.09],
            [x - 0.17, y + 0.42, -0.09],
          ],
          c,
          { flat: true },
        ),
      ),
    ];
  },
  impact() {
    const f = [...box(0, 0, 0, 2.1, 0.18, 1.5, [126, 90, 62])];
    [
      [-0.65, -0.35],
      [0, -0.35],
      [0.65, -0.35],
      [-0.65, 0.4],
      [0, 0.4],
      [0.65, 0.4],
    ].forEach(([x, z], i) => {
      const s = 0.3 + (i % 3) * 0.08;
      f.push(
        ...box(x, 0.18, z, 0.05, s, 0.05, [110, 78, 48]),
        ...cone(x, 0.18 + s * 0.6, z, s * 0.65, s, 5, [92, 176, 92]),
      );
    });
    return f;
  },
};

const PIN_HEIGHT = {
  activity: 2.3,
  notices: 5.2,
  resources: 2.8,
  blood: 2.3,
  skill: 4.3,
  contact: 2.9,
  leader: 2.4,
  subunits: 1.7,
  crew: 1.7,
  alumni: 5,
  polls: 2.3,
  impact: 1.2,
};

/* trees and rocks around the edge, kept away from the places */
const SCENERY = [
  [-20, 9, 1],
  [-58, 9, 0.85],
  [-100, 9.1, 1.05],
  [-140, 9, 0.9],
  [180, 8.6, 1.15],
  [163, 8.9, 0.8],
  [112, 9.1, 1],
  [100, 8.3, 0.7],
  [58, 9.2, 0.95],
  [21, 9.1, 0.75],
  [-178, 9, 0.7],
  [-60, 3.6, 0.55],
  [118, 4.6, 0.6],
];

const R = 10.4;
const island = Array.from({ length: 18 }, (_, i) => {
  const a = (i / 18) * Math.PI * 2,
    r = R + Math.sin(i * 2.7) * 0.35;
  return [r * Math.cos(a), r * Math.sin(a)];
});

const circle = (cx, cz, r, n = 22, squash = 1) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return [cx + r * Math.cos(a), 0.01, cz + r * squash * Math.sin(a)];
  });

/* flat things painted straight on the grass */
function groundMarks(places) {
  const marks = [face(circle(0, 0, 2.5), [190, 162, 112])];
  places
    .filter((p) => p.dist > 1)
    .forEach((p) => {
      const [x, z] = spotOf(p.angle, p.dist);
      const len = Math.hypot(x, z),
        nx = (-z / len) * 0.27,
        nz = (x / len) * 0.27;
      marks.push(
        face(
          [
            [nx, 0.02, nz],
            [x + nx, 0.02, z + nz],
            [x - nx, 0.02, z - nz],
            [-nx, 0.02, -nz],
          ],
          [190, 162, 112],
        ),
      );
    });
  const [px, pz] = spotOf(-20, 5);
  marks.push(
    face(circle(px, pz, 1.55, 16, 0.7), [176, 154, 110]),
    face(circle(px, pz, 1.3, 16, 0.7), [88, 166, 190], { water: true }),
  );
  return marks;
}

/* ==========================================================================
   createCamp(canvas, places, onFrame)
   onFrame gets the screen position of every place so buttons can follow it.
   ========================================================================== */
export function createCamp(canvas, places, onFrame) {
  const ctx = canvas.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const marks = groundMarks(places);
  const trees = SCENERY.map(([a, d, s]) => {
    const [x, z] = spotOf(a, d);
    return { x, z, faces: pine(x, z, s) };
  });

  let W = 0,
    H = 0,
    unit = 1,
    cx = 0,
    cy = 0;
  let yaw = 0.35,
    target = null,
    spin = !still,
    dragging = false,
    velocity = 0;
  let night = document.documentElement.dataset.theme === "dark" ? 1 : 0;
  let visible = true,
    last = 0,
    raf = 0,
    cos = 1,
    sin = 0;

  function resize() {
    const box = canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    W = box.width;
    H = box.height;
    canvas.width = Math.round(W * ratio);
    canvas.height = Math.round(H * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    unit = Math.min(W / 22.6, H / 17);
    cx = W / 2;
    cy = H * 0.46;
    draw(last);
  }

  function project([x, y, z]) {
    const x1 = x * cos - z * sin,
      z1 = x * sin + z * cos;
    const up = y * COS_P + z1 * SIN_P;
    const depth = z1 * COS_P - y * SIN_P;
    const s = (CAMERA / (CAMERA + depth)) * unit;
    return { x: cx + x1 * s, y: cy - up * s, depth, s };
  }

  function shade(f, centre) {
    const [a, b, c] = f.pts;
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let n = normalise([
      u[1] * v[2] - u[2] * v[1],
      u[2] * v[0] - u[0] * v[2],
      u[0] * v[1] - u[1] * v[0],
    ]);
    const out = [a[0] - centre[0], a[1] - centre[1], a[2] - centre[2]];
    if (n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0) n = n.map((k) => -k);
    let light = f.flat
      ? 1
      : 0.62 +
        0.46 * Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
    light += f.lift || 0;
    return tone(f.color, light, f);
  }

  /* day colour -> night colour, with lit windows and flames staying warm */
  function tone(color, light, f = {}) {
    let c = color.map((k) => k * light);
    if (f.flame) return `rgb(${c.map(Math.round)})`;
    const dim = [0.5, 0.63, 0.9];
    c = c.map((k, i) => k * (1 - night) + k * dim[i] * night);
    if (f.glow) c = c.map((k, i) => k * (1 - night) + f.glow[i] * night);
    return `rgb(${c.map((k) => Math.min(255, Math.round(k)))})`;
  }

  function poly(points, fill) {
    ctx.beginPath();
    points.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = fill; // hides the hairline gaps between faces
    ctx.lineWidth = 0.6;
    ctx.stroke();
  }

  function paint(faces) {
    const n = faces.reduce((m, f) => m + f.pts.length, 0);
    const centre = [0, 0, 0];
    faces.forEach((f) =>
      f.pts.forEach((p) => {
        centre[0] += p[0] / n;
        centre[1] += p[1] / n;
        centre[2] += p[2] / n;
      }),
    );
    faces
      .map((f) => {
        const pts = f.pts.map(project);
        return {
          f,
          pts,
          depth: pts.reduce((s, p) => s + p.depth, 0) / pts.length,
        };
      })
      .sort((a, b) => b.depth - a.depth)
      .forEach(({ f, pts }) => poly(pts, shade(f, centre)));
  }

  function glow(point, radius, rgb, alpha) {
    const g = ctx.createRadialGradient(
      point.x,
      point.y,
      0,
      point.x,
      point.y,
      radius,
    );
    g.addColorStop(0, `rgba(${rgb},${alpha})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(point.x - radius, point.y - radius, radius * 2, radius * 2);
  }

  function drawIsland() {
    const top = island.map(([x, z]) => project([x, 0, z]));
    const rock = island.map(([x, z]) => project([x * 0.88, -2.9, z * 0.88]));
    const tip = project([0, -6.4, 0]);
    const sides = island
      .map((_, i) => {
        const j = (i + 1) % island.length;
        return { i, j, depth: top[i].depth + top[j].depth };
      })
      .sort((a, b) => b.depth - a.depth);
    sides.forEach(({ i, j }) => {
      const l = 0.8 + 0.25 * Math.sin((i / island.length) * Math.PI * 2 + yaw);
      poly([rock[i], rock[j], tip], tone([104, 82, 66], l));
      poly([top[i], top[j], rock[j], rock[i]], tone([142, 106, 76], l));
    });
    poly(top, tone([112, 172, 92], 1));
    poly(
      island.map(([x, z]) => project([x * 0.86, 0, z * 0.86])),
      tone([122, 184, 98], 1),
    );
  }

  function draw(t) {
    if (!W) return;
    cos = Math.cos(yaw);
    sin = Math.sin(yaw);
    ctx.clearRect(0, 0, W, H);
    drawIsland();
    marks.forEach((m) => {
      const l = m.water ? 1 + 0.06 * Math.sin(t * 2) : 1;
      poly(m.pts.map(project), tone(m.color, l, m));
    });

    const fire = project([0, 0.5, 0]);
    if (night > 0.05) glow(fire, unit * 6.5, "255,150,60", 0.42 * night);

    const things = [
      ...trees,
      ...places.map((p) => {
        const [x, z] = spotOf(p.angle, p.dist);
        /* buildings turn so their front faces the fire */
        const faces =
          p.dist > 1 && p.id !== "notices"
            ? place(BUILDERS[p.id](t), x, z, -p.angle + 180)
            : place(BUILDERS[p.id](t), x, z);
        return { x, z, faces };
      }),
    ];
    things
      .map((o) => ({ o, depth: project([o.x, 0, o.z]).depth }))
      .sort((a, b) => b.depth - a.depth)
      .forEach(({ o }) => {
        const base = project([o.x, 0.02, o.z]);
        ctx.fillStyle = "rgba(20,40,24,.16)";
        ctx.beginPath();
        ctx.ellipse(
          base.x,
          base.y,
          base.s * 1.15,
          base.s * 0.6,
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();
        paint(o.faces);
      });

    /* smoke by day, sparks and fireflies by night */
    for (let i = 0; i < 6; i++) {
      const k = (t * 0.24 + i / 6) % 1;
      const p = project([
        Math.sin(k * 5 + i) * 0.4 + k * 0.8,
        1.6 + k * 3.4,
        0,
      ]);
      ctx.fillStyle = `rgba(225,228,232,${0.34 * (1 - k) * (1 - night)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.s * (0.16 + k * 0.45), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(255,${170 + i * 10},80,${(1 - k) * night})`;
      const q = project([
        Math.sin(k * 9 + i * 2) * 0.6,
        1.2 + k * 3,
        Math.cos(k * 7 + i) * 0.4,
      ]);
      ctx.fillRect(q.x, q.y, 2, 2);
    }
    if (night > 0.3) {
      for (let i = 0; i < 14; i++) {
        const p = project([
          Math.sin(i * 7.3 + t * 0.2) * 8,
          0.8 + Math.sin(t + i) * 0.5 + (i % 3) * 0.5,
          Math.cos(i * 4.1 + t * 0.16) * 8,
        ]);
        glow(
          p,
          6,
          "214,255,140",
          night * (0.5 + 0.5 * Math.sin(t * 3 + i * 2)),
        );
      }
    }

    onFrame(
      places.map((p) => {
        const [x, z] = spotOf(p.angle, p.dist);
        const q = project([x, PIN_HEIGHT[p.id], z]);
        return { id: p.id, x: q.x, y: q.y, depth: q.depth };
      }),
    );
  }

  function frame(now) {
    raf = 0;
    const t = now / 1000;
    const dt = Math.min(t - last, 0.05) || 0.016;
    last = t;
    const wanted = document.documentElement.dataset.theme === "dark" ? 1 : 0;
    night = still ? wanted : night + (wanted - night) * Math.min(1, dt * 3);

    if (!dragging) {
      if (target !== null) {
        const diff = Math.atan2(Math.sin(target - yaw), Math.cos(target - yaw));
        yaw += still ? diff : diff * Math.min(1, dt * 5);
        if (Math.abs(diff) < 0.004) target = null;
      } else if (Math.abs(velocity) > 0.05) {
        yaw += velocity * dt;
        velocity *= 0.93;
      } else if (spin) yaw += dt * 0.09;
    }
    draw(still ? 0 : t);
    if (!still) run();
  }
  function run() {
    if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
  }
  /* when motion is reduced, only draw after something changes */
  const redraw = () => (still ? (raf ||= requestAnimationFrame(frame)) : run());

  /* drag to turn; a vertical swipe still scrolls the page */
  let lastX = 0,
    lastT = 0;
  canvas.addEventListener("pointerdown", (e) => {
    dragging = true;
    spin = false;
    target = null;
    velocity = 0;
    lastX = e.clientX;
    lastT = e.timeStamp;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const step = (lastX - e.clientX) * (3.4 / Math.max(W, 320));
    yaw += step;
    velocity = step / Math.max((e.timeStamp - lastT) / 1000, 0.008);
    lastX = e.clientX;
    lastT = e.timeStamp;
    redraw();
  });
  const release = (e) => {
    if (!dragging) return;
    dragging = false;
    if (e.timeStamp - lastT > 90 || still) velocity = 0;
    velocity = Math.max(-4, Math.min(4, velocity));
  };
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointercancel", release);

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    redraw();
  }).observe(canvas);
  document.addEventListener("visibilitychange", redraw);
  new MutationObserver(redraw).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  redraw();

  return {
    face(id) {
      const p = places.find((x) => x.id === id);
      spin = false;
      velocity = 0;
      if (p.dist > 0) target = (-p.angle * Math.PI) / 180;
      redraw();
    },
    turn(step) {
      spin = false;
      velocity = 0;
      target = (target ?? yaw) + step;
      redraw();
    },
    redraw,
  };
}
