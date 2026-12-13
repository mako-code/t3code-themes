import { createCanvas, GlobalFonts, Path2D } from "@napi-rs/canvas";
import fs from "node:fs";
import { once } from "node:events";
import { createHash } from "node:crypto";
const { cos, sin, PI, pow, abs, min, max, exp, round, floor } = Math;
const black = "#11141b",
  cream = "#fff9ec",
  orange = "#f77752",
  gold = "#ffca71",
  sky = "#81b6cb",
  navy = "#253953",
  tangerine = "#ff5526";
const json = (f) => JSON.parse(fs.readFileSync(f));
const actions = json("work/actions.json"),
  kit = json("../../studio/parts.json");
const themes = Object.fromEntries(kit.palettes.map((p) => [p.id.slice(3), p]));
const sec = 60,
  beat = 60 / 128;
const L = (a, b, t) => a + (b - a) * t,
  sat = (x) => min(1, max(0, x)),
  R = (x, a, b) => sat((x - a) / (b - a)),
  E = (x, a, b) => {
    let u = R(x, a, b);
    return u * u * u * (10 + u * (6 * u - 15));
  },
  O = (x, a, b) => 1 - (1 - R(x, a, b)) ** 4,
  S = (x, a, b) => {
    let t = R(x, a, b);
    return t === 1 ? 1 : 1 - exp(-6 * t) * cos(8 * t);
  };
const event = (x, a, b, len = 0.33) =>
  E(x, a, a + len) * (1 - E(x, b - len, b));
let list = [],
  t,
  frame;
const col = (s) =>
  s
    ? [
        ...s
          .slice(1)
          .match(/../g)
          .map((a) => parseInt(a, 16) / 255),
        1,
      ]
    : [0, 0, 0, 0];
const rgb = (a, b, r) =>
  "#" +
  col(a)
    .slice(0, 3)
    .map((v, i) =>
      round(255 * L(v, col(b)[i], r))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");
function plane(mode, x, y, w, h, o = {}) {
  const {
    file = "",
    rx = 0,
    ry = 0,
    rz = 0,
    z = 0,
    a = 1,
    r = 0,
    sh = 0,
    ink,
    paper,
    variant = [0, 0, 0, 0],
    glow,
  } = o;
  if (a <= 0.0002 || w <= 0.01 || h <= 0.01) return;
  list.push([
    file,
    x,
    y,
    z,
    min(1, a),
    rx,
    ry,
    rz,
    mode,
    w,
    h,
    r,
    sh,
    ...col(ink),
    ...col(paper),
    ...variant,
    ...col(glow),
  ]);
}
function bg(ink, paper, glow, fold = 0.08, a = 1) {
  plane(0, 960, 540, 1920, 1080, {
    ink,
    paper,
    glow,
    variant: [t, fold, 0, 0],
    a,
  });
}
function rect(x, y, w, h, ink, o = {}) {
  plane(4, x, y, w, h, { ink, ...o });
}
function window(id, n, x, y, w, o = {}) {
  const file =
    id === "studio"
      ? "work/takes/studio-" + n + ".jpg"
      : "work/raw/" + id + "-" + n + ".jpg";
  plane(1, x, y, w, w * 0.625, { r: w * 0.018, sh: w * 0.045, file, ...o });
}
function loc(x, y, z, rx, ry, rz, dx, dy, dz = 0) {
  let u = dx * cos(rz) - dy * sin(rz),
    v = dx * sin(rz) + dy * cos(rz),
    w = dz * cos(rx) + v * sin(rx);
  return [
    x + u * cos(ry) + w * sin(ry),
    y + v * cos(rx) - dz * sin(rx),
    z + w * cos(ry) - u * sin(ry),
  ];
}
const inks = [
  ["#42698c", sky],
  ["#dd943e", gold],
  ["#be492d", orange],
];
function sweepStrip(i, x, y, w, rz) {
  const h = (w * 36) / 14,
    rx = 0.12,
    ry = 0.05;
  const [cx, cy, z] = loc(x, y, 0, rx, ry, rz, 0, (-h * 11) / 36);
  plane(3, cx, cy, w, h, {
    rx,
    ry,
    rz,
    z,
    r: w * 0.25,
    ink: inks[i][0],
    paper: inks[i][1],
  });
}
// The three Studio inks, carried around the hue circle on a single book screw.
// Each plate is printed at 960 x 4800, including the ink formula and index.
const deck = [
  ["Violet", "#9453d9"],
  ["Iris", "#6865ee"],
  ["Denim", "#4683c9"],
  ["Lagoon", "#41add4"],
  ["Jade", "#26b9ad"],
  ["Fern", "#56b970"],
  ["Lime", "#acc946"],
  ["Citron", "#f0d432"],
  ["Honey", "#ffb33a"],
  ["Apricot", "#ff8937"],
  ["Vermilion", "#fb562e"],
  ["Coral", "#ed3748"],
];
function printCard(i) {
  const [name, hue] = deck[i];
  const key = "proof-6-" + name + hue;
  if (memory.has(key)) return memory.get(key);
  const plate = art(
    key,
    960,
    4800,
    (q) => {
      q.fillStyle = "#fffaf0";
      q.fillRect(0, 0, 960, 4800);
      const id = String(deck.length - i).padStart(2, "0");
      const shades = [
        rgb(hue, "#fff4dd", 0.62),
        rgb(hue, "#fff4dd", 0.31),
        hue,
        rgb(hue, "#250b31", 0.23),
        rgb(hue, "#210c2b", 0.48),
      ];
      shades.forEach((c, j) => {
        const y = 26 + 794 * j;
        q.fillStyle = c;
        q.fillRect(21, y, 918, 778);
        const [r, g, b] = col(c);
        q.fillStyle =
          r * 0.24 + g * 0.64 + b * 0.12 > 0.57 ? "#1e1820" : "#fffaf0";
        q.font = "68px KDisplay";
        q.fillText("T3", 60, y + 706);
        q.font = "37px KMono";
        q.fillText(id + " – " + (j + 1) + " C", 173, y + 704);
        q.font = "37px KMono";
        q.fillText(c.toUpperCase(), 738, y + 704);
        q.fillRect(60, y + 600, 836, 3);
      });
      q.fillStyle = "#221d28";
      q.font = "85px KDisplay";
      q.fillText(name, 52, 4124);
      q.font = "42px KMono";
      q.fillText("T3 THEMES   /   " + id, 515, 4119);
      q.fillRect(52, 4183, 856, 3);
      for (let j = 0; j < 18; j++)
        q.fillRect(52 + j * 11, 4610, j % 4 === 0 ? 7 : 3, 95);
      q.font = "34px KMono";
      q.fillText("STUDIO", 759, 4700);
    },
    1,
  );
  memory.set(key, plate);
  return plate;
}
function fan(x, y, len, open, rz = 0, rx = 0, ry = 0, a = 1) {
  if (a < 0.001) return;
  const w = len / 4.55,
    h = 5 * w;
  for (let i = 0; i < deck.length; i++) {
    const f = i / (deck.length - 1);
    const angle =
      rz +
      1.23 * (1 - 2 * f) * open +
      0.28 * sin(PI * sat(open)) * (1 - 4 * (f - 0.5) ** 2);
    const [cx, cy, cz] = loc(x, y, 0, rx, ry, angle, 0, -2.05 * w);
    plane(6, cx, cy, w, h, {
      rx,
      ry,
      rz: angle,
      z: cz,
      r: w * 0.045,
      sh: w * (i === 0 ? 0.19 : 0.115),
      file: printCard(i),
      a,
      variant: [i === deck.length - 1 ? 1 : 0, f, 0, 0],
    });
  }
}
// Zoom through the exposed face, then pull the deck into the Studio mark.
function flyThrough() {
  const u = t - 15.9375;
  const launch = E(u, 2.035, 2.865),
    dock = E(u, 2.765, 3.39);
  const lift = O(u, 0.69, 1.26),
    release = E(u, 0.77, 1.27);
  const open = S(u, 0.92, 1.91);
  const len = L(400, 5950, launch ** 2.5);
  const tx = 960 - (610 * 1562) / 1280,
    ty = 545 - (361 * 1562) / 1280;
  let k = (1 - dock) ** 2;
  fan(
    L(tx, 960 - 575 * launch ** 2, k),
    L(ty, 474 + 1530 * (1 - lift) + 0.61 * (len - 400), k),
    L(15, len, k),
    open * (1 - 0.86 * dock),
    (-0.94 * (1 - release) + 1.23 * launch) * (1 - dock),
    -0.115 * (1 - launch),
    0.16 * (1 - launch),
    1 - E(u, 3.21, 3.36),
  );
}
for (let n of ["Display", "Italic", "Body", "Mono"])
  GlobalFonts.registerFromPath("work/" + n + ".ttf", "K" + n);
const memory = new Map();
function art(key, w, h, paint, ss = 1.6) {
  const file =
    "work/art/" + createHash("sha1").update(key).digest("hex") + ".png";
  if (!fs.existsSync(file)) {
    const res = min(ss, 6100 / w, 4800 / h);
    const ca = createCanvas(Math.ceil(w * res), Math.ceil(h * res)),
      ctx = ca.getContext("2d");
    ctx.scale(res, res);
    paint(ctx);
    fs.writeFileSync(file, ca.toBuffer("image/png"));
  }
  return file;
}
function label(
  s,
  size,
  color,
  face = "Display",
  tracking = face === "Mono" ? -0.022 : -0.045,
) {
  const key = JSON.stringify([s, size, color, face, tracking]);
  if (memory.has(key)) return memory.get(key);
  function setup(q) {
    q.font = size + "px K" + face;
    q.letterSpacing = tracking * size + "px";
    q.fillStyle = color;
    q.textBaseline = "alphabetic";
  }
  const m = createCanvas(1, 1).getContext("2d");
  setup(m);
  const width = m.measureText(s).width,
    pad = size * 0.23,
    w = width + pad * 2,
    h = size * 1.65;
  const file = art(
    key,
    w,
    h,
    (q) => {
      setup(q);
      q.fillText(s, pad, size * 1.16);
    },
    size > 260 ? 1.18 : 2,
  );
  const l = { w, h, width, file };
  memory.set(key, l);
  return l;
}
function txt(s, x, y, size, color = cream, o = {}) {
  const {
    face = "Display",
    tracking,
    align = "center",
    zoom = 1,
    mw = 3000,
  } = o;
  let l = label(s, size, color, face, tracking),
    r = zoom * min(1, mw / l.width);
  plane(
    2,
    x + (align === "left" ? 1 : align === "right" ? -1 : 0) * l.width * r * 0.5,
    y,
    l.w * r,
    l.h * r,
    { ...o, file: l.file },
  );
}
const left = { align: "left" },
  mono = { face: "Mono" },
  serif = { face: "Italic" };
function words(str, x, y, size, color, progress, opts = {}) {
  const chunks = str.split(" "),
    gap = 0.23 * size,
    widths = chunks.map(
      (w) => label(w, size, color, opts.face, opts.tracking).width,
    );
  let pos =
    x -
    (opts.align === "left"
      ? 0
      : (widths.reduce((p, c) => p + c, 0) + (chunks.length - 1) * gap) * 0.5);
  chunks.forEach((s, i) => {
    let v = O(progress - i * 0.105, 0, 0.84);
    txt(s, pos + widths[i] * 0.5, y + (1 - v) * size * 0.73, size, color, {
      ...opts,
      a: v,
      rx: (1 - v) * -1.25,
      align: "center",
    });
    pos += widths[i] + gap;
  });
}
const plates = [
  "plainspoken",
  "inkstone",
  "daylight-plus",
  "space-white",
  "glacier-bay",
  "hotkey",
  "caliper",
  "rose-metal",
];
const artIds = [
  "breakwater",
  "silk-road",
  "canopy",
  "noodle-bar",
  "matcha-run",
  "high-desert",
  "alpenglow",
  "cypress",
  "pixel-overworld",
  "night-owl",
  "water-garden",
  "wind-country",
  "blue-note",
  "ginkgo",
  "manta",
  "drive-in",
  "sea-turtle",
  "mistral",
  "bitter-orange",
  "nautical-mile",
];
const lights = new Set([
  "daylight-plus",
  "space-white",
  "rose-metal",
  "silk-road",
  "cypress",
  "ginkgo",
]);
function footer(id, at, until, x = 95, y = 994) {
  const a = event(t, at - 0.04, until + 0.04, 0.18);
  if (a < 0.01) return;
  let n = themes[id].name;
  let pal = themes[id][lights.has(id) ? "light" : "dark"];
  let w = label(n, 40, cream, "Body").width + 130;
  let tx = x - 80 * (1 - a);
  rect(tx + w / 2, y, w, 69, black, { a, r: 34.5, sh: 9 });
  for (let i = 0; i < 3; i++)
    rect(tx + 30 + i * 17, y, 14, 34, pal[[3, 2, 4][i]], { a, r: 5, rz: 0.17 });
  txt(n, tx + 92, y, 40, cream, { face: "Body", ...left, a });
}
function openingPlate(x, y, w, pose = {}) {
  const mix = E(t, 1.71, 2.04);
  const sh = L(37, w * 0.045, E(t, 1.14, 2.27));
  if (mix < 1) window("plainspoken", 0, x, y, w, { ...pose, sh });
  if (mix > 0)
    window("inkstone", 0, x, y, w, { ...pose, sh: mix < 1 ? 0 : sh, a: mix });
}
function intro() {
  const v = E(t, 0.94, 1.81),
    start = O(t, -0.24, 0.81),
    op = 1 - E(t, 1.02, 1.59);
  bg("#ffb961", "#fca990", "#ffedb9", 0.12);
  const x = 960 + 38 * (1 - start),
    y = L(695, 540, v) + 130 * (1 - start),
    width = L(1335, 1530, v) + 105 * (1 - start);
  for (let i = 2; i > 0; i--) {
    let d = i * (1 - v);
    for (let dir of [-1, 1]) {
      window(
        plates[i],
        0,
        x + dir * d * (157 + 70 * start),
        y + 17 * d + 65 * (1 - start),
        width,
        {
          ry: dir * 0.26 * d,
          rx: 0.12 * (1 - v),
          rz: dir * 0.098 * d * (0.4 + start * 0.6) - 0.04 * (1 - start),
          z: -d * 220,
          sh: 16,
          a: 1 - E(t, 1.05, 1.68),
        },
      );
    }
  }
  openingPlate(x, y + 65 * (1 - start), width, {
    rx: 0.12 * (1 - v),
    rz: -0.04 * (1 - start),
  });
  const offset = 388 * v;
  fan(
    410,
    222 - offset,
    185,
    S(t, -0.09, 0.73),
    -0.29 * (1 - start),
    -0.07,
    0.13,
    op,
  );
  txt("T3 Themes", 648, 146 - offset, 172, black, {
    ...left,
    zoom: 0.95 + 0.05 * start,
    tracking: -0.042,
    a: op,
  });
  footer("plainspoken", 0.74, 1.83);
}
function basics() {
  const d = t - 1.875;
  const idx = d < 0.936 ? 1 : 2;
  const a = E(d, 0.7, 1.14),
    s = E(d, 1.32, 1.875);
  bg("#ffb961", "#fca990", "#ffedb9", 0.12);
  bg("#f2e7d4", "#a2b9c9", "#f9d1c2", 0.09, E(d, 0, 0.85));
  let y = 540,
    w = 1530 + 80 * E(d, 0, 1.875);
  if (a < 1)
    openingPlate(960 - 2200 * a, y + 80 * a, w, {
      ry: 0.13 * a,
      rz: -a * 0.05,
    });
  if (a > 0)
    window("daylight-plus", 0, 960 + 2290 * (1 - a), y + 410 * (1 - a), w, {
      a: E(a, 0, 0.14) * (1 - E(s, 0.69, 1)),
      rz: -0.14 * (1 - a),
      ry: -0.45 * (1 - a),
    });
  if (s > 0)
    window("space-white", 0, 960 + 340 * (1 - s), y + 1320 * (1 - s), w, {
      a: E(s, 0, 0.12),
      rx: -0.52 * (1 - s),
      rz: -0.08 * (1 - s),
    });
  footer(plates[idx], idx === 1 ? 1.88 : 2.99, idx === 1 ? 2.73 : 3.64);
}
function pro() {
  let d = t - 3.75;
  bg("#f2e7d4", "#a2b9c9", "#f9d1c2", 0.09);
  bg("#91aeca", "#474b72", "#efb7ad", 0.095, E(d, 0, 0.7));
  let a = E(d, 0.61, 1.17),
    b = E(d, 1.77, 2.39),
    push = E(d, 2.45, 3.54);
  let sy = E(d, 0.02, 0.67);
  if (a < 1)
    window(
      "space-white",
      0,
      960 - 270 * sy - 2290 * a,
      540 + 250 * sy,
      1610 + 600 * sy,
      { rx: 0.07 * sy, ry: 0.2 * sy - a * 0.42, rz: 0.035 * sy },
    );
  if (a > 0 && b < 1)
    window(
      "glacier-bay",
      0,
      795 + 2760 * (1 - a),
      710 - 1930 * b,
      2210 + 100 * E(d, 1.15, 1.7),
      {
        a: E(a, 0, 0.12) * (1 - E(b, 0.82, 1)),
        ry: -0.1 - 0.34 * (1 - a),
        rx: -0.045 - 0.3 * b,
        rz: -0.02 - 0.055 * b,
      },
    );
  if (b > 0)
    window(
      "hotkey",
      0,
      960 + 290 * (1 - b) + 115 * push,
      540 + 1690 * (1 - b) - 451 * push,
      1550 + 1160 * push,
      { rx: 0.38 * (1 - b) + 0.08 * push, ry: 0.105 * push, rz: 0.02 * push },
    );
  if (d < 1) footer("space-white", 3.76, 4.59);
  else if (d < 2.1) footer("glacier-bay", 4.78, 5.75);
  else footer("hotkey", 6.06, 7.17);
}
const lengths = {
  breakwater: 98,
  "silk-road": 85,
  canopy: 93,
  "noodle-bar": 90,
  "matcha-run": 92,
  "high-desert": 92,
  alpenglow: 93,
  cypress: 63,
};
const colors = [
  "#155053",
  "#ffc372",
  "#709e68",
  "#c54335",
  "#75a052",
  "#ff805f",
  "#65759b",
  "#f4e3bf",
];
function arts() {
  const v = (t - 7.5) / 0.9375;
  let k = min(5, max(0, round(v - 0.5)));
  const a = E(v, k + 0.71, k + 1.29),
    b = 1 - E(v, k - 0.29, k + 0.29);
  let pos = k + a - b,
    rot = sin(v * PI) * 0.012;
  if (k === 0) pos = max(0, pos);
  if (k === 5) pos = min(5, pos);
  let ci = floor(pos),
    cc = rgb(colors[ci], colors[ci + 1], pos - ci);
  bg(cc, "#191a2d", cc, 0.13);
  const zoom = O(t, 7.44, 7.92),
    final = E(t, 12.6, 13.125);
  const settle = E(t, 12.69, 13.125);
  for (let delta of [-2, 2, -1, 1, 0]) {
    let j = round(pos) + delta;
    if (j < 0 || j > 5) continue;
    let dx = j - pos,
      ad = abs(dx);
    if (ad > 1.5) continue;
    let id = artIds[j],
      n = max(0, min(lengths[id] - 1, round((t - 7.5 - j * 0.9375) * 60) + 16));
    window(
      id,
      n,
      960 + dx * (1420 + 135 * sin(PI * min(1, ad)) ** 2),
      535 + 5 * settle + 15 * ad + 60 * sin(dx * 2.7),
      1500 + (1 - zoom) * 300 + final * 30,
      {
        z: -380 * ad,
        a: j === 5 ? 1 : 1 - settle,
        rz: rot * (1 - settle) - dx * 0.044,
        rx: 0.028 * cos(v * 3) * (1 - settle),
        ry: -0.68 * dx,
        sh: 65,
      },
    );
  }
  footer(
    artIds[k],
    7.5 + k * 0.9375 + 0.045,
    7.5 + (k + 1) * 0.9375 - 0.05,
    72,
    966,
  );
}
function sweep(center, span = 1) {
  let u = (t - center) / span;
  if (abs(u) > 0.46) return;
  let p = R(u, -0.46, 0.46),
    travel = E(p, 0, 1);
  for (let i = 0; i < 3; i++) {
    let x = L(-2910, 4650, travel) + i * 612 - 612;
    sweepStrip(
      i,
      x,
      1550 - 220 * cos(p * PI),
      1570,
      0.42 - p * 0.76 + 0.09 * i,
    );
  }
}
function wall() {
  let u = t - 13.125,
    p = E(u, 0, 0.99),
    pop = O(u, 0.48, 1.24),
    motion = E(u, 1.99, 2.95);
  bg(colors[5], "#191a2d", colors[5], 0.13);
  bg("#0e1219", "#11192a", "#32505c", 0.08, E(u, 0, 0.61));
  const ids = [...artIds, ...plates];
  let w = L(1530, 381, p) - motion * 68;
  const cx = 960,
    cy = 540;
  for (let j = -2; j <= 2; j++)
    for (let i = -3; i <= 3; i++) {
      let id =
        i || j ? ids[((i + 4) * 3 + (j + 3) * 7) % ids.length] : "high-desert";
      let q = sin(u * 1.5 + j * 0.33) * p;
      let x = i * (w + 17) + q * 70,
        y = j * (w * 0.625 + 17);
      if (abs(x) > 1250 + w / 2 || abs(y) > 800 + w * 0.34) continue;
      let a = 0.08 * p,
        c = cos(a),
        s = sin(a);
      const center = !i && !j;
      window(
        id,
        center ? min(91, round(72.25 + u * 60)) : 0,
        cx + x * c - y * s,
        cy + x * s + y * c,
        w,
        {
          z: -16 * (i * i + j * j) * p + motion * 120 * sin(j + i),
          ry: -0.09 * i * p,
          rz: a + 0.08 * motion * q,
          sh: center ? L(65, 9, p) : 9,
          a: center ? 1 : E(u, 0, 0.37),
          r: w * (0.018 + 0.002 * p),
        },
      );
    }
  rect(960, 540, 1928, 1086, "#090e18", { a: 0.61 * pop });
  for (let i = 0; i < 3; i++) {
    const digit = ["5", "0", "0"][i],
      d = O(u, 0.52 + 0.1 * i, 1.12 + 0.1 * i);
    txt(digit, 960 + (i - 1) * 265, 415 - (1 - d) * 330, 417, cream, {
      a: d,
      rx: (1 - d) * 1.6,
      zoom: 0.58 + 0.42 * S(u, 0.54 + i * 0.085, 1.38 + i * 0.085),
    });
  }
  words("themes", 960, 681, 197, gold, (u - 0.82) / 0.62, {
    ...serif,
    tracking: -0.04,
  });
  txt("LIGHT   +   DARK", 960, 863, 43, cream, {
    ...mono,
    tracking: 0.025,
    a: O(u, 1.09, 1.58),
  });
}
function pivot() {
  const u = t - 15.9375,
    turn = E(u, 1.99, 2.64);
  bg("#fff5df", "#f3c793", "#ffede2", 0.045);
  let z = E(u, 0.63, 1.09);
  if (z < 1) {
    txt("Not enough?", 960, 550 - 770 * z, 243, black, {
      tracking: -0.043,
      zoom: 0.72 + 0.28 * S(u, -0.18, 0.6),
      rx: -1.22 * z,
    });
  }
  if (z > 0) {
    const a = O(u, 0.79, 1.29);
    txt(
      "Build your",
      960 - 1580 * turn,
      665 + (1 - a) * 630 - 390 * turn,
      218,
      black,
      { tracking: -0.045, a: a * (1 - E(turn, 0.02, 0.57)), rz: -0.27 * turn },
    );
    txt(
      "own.",
      960 + 680 * turn,
      887 + (1 - a) * 740 + 500 * turn,
      252,
      "#c14722",
      {
        ...serif,
        tracking: -0.04,
        a: a * (1 - E(turn, 0.12, 0.76)),
        rz: 0.24 * turn,
      },
    );
  }
  flyThrough();
}
function scene(f, shift) {
  frame = f;
  t = (f + shift) / 60;
  list = [];
  if (t < 1.875) intro();
  else if (t < 3.75) basics();
  else if (t < 7.5) pro();
  else if (t < 13.125) arts();
  else if (t < 15.9375) wall();
  else if (t < 18.75) pivot();
  else finish();
  sweep(7.5, 0.9);
  sweep(15.9375, 0.7);
  sweep(34.2, 0.6);
  sweep(43.125, 0.86);
  return list;
}
function camera(n, keys) {
  const j = max(
      0,
      keys.findLastIndex(([f]) => n >= f),
    ),
    [f, ...start] = keys[j],
    [g, ...stop] = keys[j + 1] || [f + 100, ...start];
  return start.map((v, i) => L(v, stop[i], E(n, f, g)));
}
function point(n) {
  let i = actions.findLastIndex(([f]) => f <= n);
  let [at, ax, ay, drag] = actions[i] || [-3, 121, 120],
    [end, bx, by] = actions[i + 1] || [985, 1111, 30];
  let m = E(n, max(at, end - 23), end),
    dx = bx - ax,
    dy = by - ay,
    d = Math.hypot(dx, dy);
  return [
    L(ax, bx, m),
    L(ay, by, m) - sin(m * PI) * min(48, d * 0.11),
    n - at,
    drag,
  ];
}
function pointer(n, x, y, w, rx, ry, rz, z) {
  let [cx, cy, hit, drag] = point(n);
  let [px, py, pz] = loc(
    x,
    y,
    z,
    rx,
    ry,
    rz,
    ((cx - 640) * w) / 1280,
    ((cy - 400) * w) / 1280,
  );
  let file = art(
    "cursor2",
    66,
    84,
    (q) => {
      q.shadowColor = "#08081269";
      q.shadowBlur = 8;
      q.shadowOffsetY = 3;
      let a = new Path2D("M10 9 L14 65 L27 51 L39 75 L50 69 L38 46 L58 45 Z");
      q.lineWidth = 4.5;
      q.strokeStyle = "#15141b";
      q.lineJoin = "round";
      q.stroke(a);
      q.fillStyle = "#fff9ed";
      q.fill(a);
    },
    3,
  );
  let u = R(hit, 0, 20),
    s = 0.74 + 0.17 * R(w, 1500, 3000);
  if (hit >= 0 && hit < 21 && !drag) {
    let size = 30 + 111 * O(hit, 0, 21);
    plane(5, px, py, size, size, {
      z: pz + 1,
      ink: gold,
      r: size / 2,
      a: 1 - u,
      variant: [6 * (1 - u), 0, 0, 0],
    });
  }
  if (!drag) s *= 1 - 0.27 * sin(PI * R(hit, -3, 8));
  plane(2, px + 23 * s, py + 33 * s, 66 * s, 84 * s, { file, z: pz + 2 });
}
function caption(str, x, y, progress, col = cream, opacity = 1) {
  const l = label(str, 49, black, "Body", -0.04);
  let w = l.width + 72;
  const a = O(progress, 0, 0.37) * opacity;
  rect(x, y + 21 * (1 - a), w, 89, col, { r: 44.5, a, sh: 10 });
  txt(str, x, y + 21 * (1 - a), 49, black, {
    a,
    face: "Body",
    tracking: -0.04,
  });
}
const cams = [
  [0, 960, 545, 1522, -0.08, 0.12, -0.03],
  [31, 960, 545, 1562, 0, 0, 0],
  [64, -140, 925, 2640, -0.045, 0.09, 0.024],
  [118, -145, 900, 2660, 0.015, 0.1, 0.018],
  [142, -2, 567, 2390, 0.015, 0.05, 0.016],
  [187, 3, 378, 2430, 0.04, 0.05, -0.015],
  [211, -95, 88, 2470, 0.046, 0.078, -0.01],
  [218, -93, 86, 2470, 0.046, 0.078, -0.01],
  [245, 1542, 801, 2160, -0.04, -0.14, 0.026],
  [283, 1564, 837, 2180, -0.06, -0.13, 0.027],
  [305, 950, 550, 1570, 0.04, 0.055, -0.015],
  [326, 972, 548, 1660, 0.034, 0.045, -0.012],
  [353, 946, 546, 1550, 0, 0, 0],
  [390, 292, 615, 2430, -0.025, 0.07, 0.02],
  [405, 299, 612, 2440, -0.025, 0.08, 0.019],
  [432, 1174, -148, 2230, 0.088, -0.085, -0.013],
  [477, 1191, -189, 2310, 0.065, -0.065, -0.009],
  [500, 960, 540, 1530, 0, 0, 0],
  [537, 3, 924, 2430, -0.05, 0.1, 0.01],
  [593, -11, 843, 2520, -0.045, 0.076, 0.014],
  [608, 3, 826, 2490, -0.05, 0.075, 0.016],
  [639, 955, 538, 1540, 0, 0, 0],
  [658, 957, 544, 1570, 0, 0, 0],
  [689, 1021, 553, 2420, -0.018, 0.032, -0.004],
  [756, 1021, 553, 2510, 0.01, -0.028, 0.002],
  [785, 960, 540, 1580, 0, 0, 0],
  [809, 963, 540, 1550, 0, 0, 0],
  [835, 960, 716, 2810, -0.066, 0.022, 0.015],
  [854, 960, 725, 2880, -0.012, 0, 0],
  [873, 966, 539, 1540, 0, 0, 0],
];
function studio(n) {
  bg("#4e2034", "#140f1d", "#a34246", 0.12);
  const tn = n + (t * 60 - frame);
  const [x, y, w, rx, ry, rz] = camera(tn, cams);
  if (n > 48 && n < 312) {
    const h = event(n, 48, 310, 25);
    const m = 1 - E(n, 203, 251);
    fan(
      1350 * m + 480,
      1600,
      857,
      h,
      -0.21 + 0.035 * sin(n * 0.04),
      -0.07,
      0.04,
      h,
    );
  }
  const change = [
    30, 141, 176, 207, 301, 352, 401, 501, 529, 557, 594, 647, 779, 810, 854,
  ].find((f) => n >= f && n < f + 8);
  const mix = change ? E(tn, change - 0.75, change + 6.6) : 1;
  if (mix < 1) window("studio", change - 1, x, y, w, { rx, ry, rz, sh: 70 });
  window("studio", n, x, y, w, { rx, ry, rz, sh: mix < 1 ? 0 : 70, a: mix });
  pointer(n, x, y, w, rx, ry, rz, 0);
  if (n < 35) flyThrough();
  if (n >= 61 && n < 226) {
    let a = event(n, 61, 226, 14),
      z = E(n, 108, 140);
    txt("Your", 1585, 398 + 45 * (1 - a), 112, cream, { a, tracking: -0.055 });
    txt("palette.", 1585, 521 + 45 * (1 - a), 127, gold, { ...serif, a });
    for (let i = 0; i < 5; i++) {
      let h = 105 * (0.56 + 0.44 * O(n, 78 + i * 5, 130 + i * 5)),
        col = ["#522e3a", "#bb6367", "#f77752", "#fcad82", "#fff6db"][i];
      rect(1442 + 72 * i, 633, 61, h, col, { r: 11, rz: 0.1, a });
    }
  }
  if (n >= 244 && n < 309) {
    let a = event(n, 244, 309, 12);
    txt("194", 275, 429, 163, cream, { a, zoom: 0.65 + 0.35 * a });
    txt("backdrops", 270, 558, 93, gold, { ...serif, a });
  }
  if (n > 360 && n < 423)
    caption(
      "302 presets",
      286,
      125,
      (tn - 360) / 60,
      gold,
      1 - E(tn, 409, 422),
    );
  if (n >= 427 && n < 492) {
    let a = event(n, 427, 492, 9);
    txt("Motion", 960, 825 + 30 * (1 - a), 109, cream, { ...serif, a });
    let v = E(n, 432, 477);
    for (let i = 0; i < 19; i++) {
      let h = 12 + 64 * (0.5 + 0.5 * cos(i * 0.38 + n * 0.11 + v * 5));
      rect(960 + (i - 9) * 36, 935, 17, h, gold, { r: 8, a });
    }
  }
  if (n >= 535 && n < 627) {
    let a = event(n, 535, 627, 14);
    for (let i = 0; i < 3; i++) {
      let k = O(n, 539 + i * 6, 566 + i * 6);
      rect(
        1555,
        540 - 66 * i + 90 * (1 - k),
        235,
        228,
        [orange, gold, cream][i],
        { rx: 1.04, rz: 0.785, ry: -0.08, r: 30, sh: 15, a: k * a },
      );
    }
    txt("Layers", 1567, 735, 111, cream, { ...serif, a });
  }
  if (n >= 669 && n < 771)
    caption("Compare", 961, 939, (tn - 669) / 60, gold, 1 - E(tn, 753, 770));
}
function permutations() {
  let u = t - 31.875;
  const dissolve = E(u, -0.19, 0.175);
  if (dissolve < 1) studio(min(787, frame - 1125));
  bg("#131b30", "#0b0d13", "#332648", 0.05, dissolve);
  const p = O(u, 0, 0.57),
    up = E(u, 1.95, 2.38);
  for (let i = 0; i < 18; i++) {
    let k = i % 9,
      z = i < 9 ? -1 : 1,
      theta = (k * PI * 2) / 9 + u * 0.36 + (1 - p) * 1.5;
    let d = cos(theta) * 0.5 + 0.5;
    let id = artIds[i],
      y = 540 + z * (548 + 240 * (1 - d) - 100 * (1 - p) + up * 302);
    window(id, 0, 960 + sin(theta) * 1220, y, 519 - 96 * (1 - d), {
      rx: z * 0.45,
      ry: sin(theta) * 0.81,
      rz: 0.06 * cos(theta),
      z: -450 * (1 - d),
      sh: 9,
      r: 16,
      a: p,
    });
  }
  txt("302 presets   /   18 components", 960, 317, 49, cream, {
    ...mono,
    a: p,
  });
  let v = O(u, 0.52, 1.05);
  if (u < 0.74) {
    let s = "5,437,830,680,260,653,674,993,500";
    txt(s, 960, 531 + 87 * (1 - p), 82, gold, {
      ...mono,
      a: p * (1 - E(u, 0.5, 0.7)),
      tracking: -0.06,
    });
  }
  if (u > 0.55) {
    let q = O(u, 0.58, 1.02);
    txt("5.4", 507, 541, 247, orange, {
      a: q,
      zoom: 0.53 + 0.47 * S(u, 0.56, 1.13),
      tracking: -0.0455,
    });
    txt("septillion", 1208, 562, 222, cream, {
      ...serif,
      tracking: -0.054,
      a: q,
      rx: -1.4 * (1 - q),
    });
    txt("OVER", 188, 549, 54, cream, { ...mono, a: q });
  }
  txt("preset combinations", 960, 749, 78, gold, { a: p, face: "Body" });
}
function showcase() {
  const u = t - 35.625,
    s = E(u, -0.045, 0.62),
    v = E(u, 1.23, 2.4);
  const appear = E(u, -0.12, 0.2);
  if (appear < 1) studio(min(873, 788 + frame - 2052));
  bg("#421c2c", "#a35569", "#fb8a73", 0.09, appear);
  bg("#ffcfac", "#e28f77", "#fff2bc", 0.03, v);
  const d = round((t - 35.625) * 60),
    z = -2050 * (1 - s);
  let w = 1520 + 90 * E(u, 0, 3.75);
  let shot = (light, x, y, ang, depth, tilt) => {
    let name = light ? "daydream-light" : "daydream";
    let n = light ? max(0, min(137, d - 85)) : max(0, min(244, d));
    window(name, n, x - 55 * (1 - s), y, w, {
      ry: ang,
      rx: -0.12 * (1 - s) + 0.022 * cos(u * 3),
      rz: tilt,
      z: z + depth,
      sh: 60,
      a:
        E(u, -0.155, 0.025) *
        (light ? E(v, 0.001, 0.21) : 1 - E(v, 0.8, 0.999)),
    });
  };
  let dx = 602 * sin(v * PI);
  let first = () =>
    shot(
      false,
      960 - dx - 435 * v,
      532 + 164 * v,
      -0.13 * (1 - s) + 0.19 * v,
      -570 * v,
      -0.06 * v,
    );
  let second = () =>
    shot(
      true,
      960 + dx + 435 * (1 - v),
      538 - 134 * (1 - v),
      -0.23 * (1 - v),
      -730 * (1 - v),
      0.1 * (1 - v),
    );
  if (v < 0.5) {
    if (v > 0.001) second();
    first();
  } else {
    if (v < 0.999) first();
    second();
  }
  const a = event(u, 0.14, 3.735, 0.295) * (1 - event(u, 1.61, 2.02, 0.185));
  caption(
    v < 0.5 ? "Daydream  /  Dark" : "Daydream  /  Light",
    961,
    975,
    u - 0.14,
    cream,
    a,
  );
}
function outro() {
  let u = t - 39.375,
    h = E(u, 0, 0.55),
    j = E(u, 1.37, 2.08);
  bg("#ffcfac", "#e28f77", "#fff2bc", 0.03);
  bg("#1a1c28", "#191834", "#70305b", 0.13, E(u, 0, 0.39));
  const cx = 960 + 535 * h;
  if (j < 1) {
    const pose = {
      rz: 0.076 * h + 0.12 * j,
      ry: -0.25 * h,
      rx: 0.022 * cos((u + 3.75) * 3) * (1 - h) + 0.12 * j,
      sh: 60 + 8 * h,
    };
    const y = 538 - 3 * h - 1390 * j,
      w = 1610 - 290 * h,
      night = E(u, 0, 0.49);
    if (night < 1) window("daydream-light", 137, cx, y, w, pose);
    window("daydream", min(244, round(138 + u * 42)), cx, y, w, {
      ...pose,
      a: night > 0 ? 1 : 0,
      variant: [night, 1, 0, 0],
      sh: night < 1 ? 0 : pose.sh,
    });
  }
  if (j > 0) {
    const n = max(864, min(963, round(865 + (u - 1.42) * 60)));
    let x = 356,
      y = 1118 + 1600 * (1 - j),
      width = 3120,
      ry = 0.085,
      rx = -0.046,
      rz = 0.025;
    // A tightly cropped view of the native Studio chain-link action.

    window("studio", n, x, y, width, { rx, ry, rz, sh: 50 });
    pointer(n, x, y, width, rx, ry, rz, 0);
  }
  if (j > 0) rect(80, 540, 1536, 1110, "#1c1b2b", { a: j });
  if (j > 0.8) caption("Copy link", 1440, 564, (j - 0.8) * 3, gold);
  let a = O(u, 0.16, 0.64);
  const pad = 92;
  txt("Love it?", pad - 245 * (1 - h), 259, 140, cream, {
    ...left,
    ...serif,
    a: E(u, 0.12, 0.42),
  });
  words("Open a PR.", pad, 437, 137, gold, (u - 0.2) / 0.51, {
    ...left,
    tracking: -0.045,
  });
  txt("We’ll add it to the collection.", pad + 4, 560, 50, cream, {
    ...left,
    face: "Body",
    a: O(u, 0.43, 0.78),
    mw: 718,
  });
  words("Or share it", pad, 744, 94, sky, (u - 1.57) / 0.49, {
    ...left,
    tracking: -0.048,
  });
  txt("anywhere.", pad, 851, 110, sky, {
    ...left,
    ...serif,
    a: O(u, 1.84, 2.31),
  });
}
function endcard() {
  let u = t - 43.125,
    p = O(u, 0, 0.5);
  bg("#fff7e9", "#ffce94", "#f4e3de", 0.065);
  fan(
    960,
    487,
    397,
    S(u, -0.09, 0.65),
    -0.29 * (1 - p),
    -0.07 * (1 - p),
    0.2 * (1 - p),
  );
  txt("T3 Themes", 960, 682, 192, black, {
    tracking: -0.06,
    zoom: 0.91 + 0.09 * p,
  });
  txt("github.com/mako-code/t3code-themes", 960, 885, 56, black, {
    ...mono,
    tracking: -0.04,
    a: O(u, 0.06, 0.37),
  });
}
function finish() {
  if (t < 31.685) studio(max(0, frame - 1125));
  else if (t < 34.2) permutations();
  else if (t < 35.435) studio(788 + frame - 2052);
  else if (t < 39.375) showcase();
  else if (t < 43.125) outro();
  else endcard();
}

const args = process.argv.slice(2);
// Use more shutter samples where the edge travels many pixels in one frame.
function exposureSamples(f, n) {
  const time = f / 60;
  if (n === 1) return n;
  if ((time >= 18.07 && time <= 18.68) || (time >= 18.84 && time <= 19.2))
    return 32;
  if ([7.5, 15.9375, 34.2, 43.125].some((c) => abs(c - time) < 0.195))
    return 24;
  if (
    [
      2.795, 3.47, 4.64, 5.83, 8.4375, 9.375, 10.3125, 11.25, 12.1875, 13.61,
      16.91, 22.61, 25.72, 37.44, 41.1,
    ].some((c) => abs(c - time) < 0.24)
  )
    return 16;
  if (
    [
      0.065, 19.5, 21, 23.69, 24.94, 26.86, 27.39, 29.15, 30, 31.58, 34.75,
      35.47, 35.89, 39.65, 43.3,
    ].some((c) => abs(c - time) < 0.23)
  )
    return 10;
  return n;
}
async function emit(f, n) {
  n = exposureSamples(f, n);
  let line = JSON.stringify(
    Array.from({ length: n }, (_, i) => scene(f, ((i + 0.5) / n - 0.5) * 0.48)),
    (k, v) => (typeof v === "number" ? round(v * 10000) / 10000 : v),
  );
  if (!process.stdout.write(line + "\n")) await once(process.stdout, "drain");
}
if (args[0] === "cover") {
  list = [];
  t = 0.67;
  frame = 0;
  bg("#ffcf89", "#f36b47", "#ffe0b6", 0.18);
  fan(1040, 1990, 1900, 1, -0.12, 0, 0, 0.43);
  window("breakwater", 20, 430, 744, 1105, {
    rz: -0.21,
    ry: 0.36,
    rx: 0.09,
    z: -218,
    sh: 36,
  });
  window("matcha-run", 12, 1480, 762, 1105, {
    rz: 0.19,
    ry: -0.34,
    rx: 0.09,
    z: -165,
    sh: 36,
  });
  window("daydream", 12, 960, 728, 1250, { sh: 52, rx: 0.025, ry: 0 });
  fan(397, 219, 180, 1, -0.027, -0.13, 0.14);
  txt("T3 Themes", 623, 128, 172, black, { ...left, tracking: -0.021 });
  txt("500 themes for T3 Code", 985, 258, 55, black, {
    face: "Body",
    tracking: -0.028,
  });
  console.log(JSON.stringify([list]));
} else if (args[0] === "proof") {
  for (let s of args.slice(1)) await emit(Math.round(s * 60), 1);
} else
  for (let f = Number(args[0]); f < Number(args[1]); f++)
    await emit(f, Number(args[2] || 3));
