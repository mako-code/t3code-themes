import { readFileSync as read } from "node:fs";
import { execFileSync } from "node:child_process";
import { deepStrictEqual as equal, ok } from "node:assert";
import {
  EFFECTS,
  EFFECT_SLOTS,
  compose,
  customize,
} from "../../studio/customize.mjs";
const json = (p) => JSON.parse(read(p));
const catalog = json("../../themes.json"),
  parts = json("../../studio/parts.json");
const ids = (a) => new Set(a.map((e) => e.id));
equal(ids(catalog), ids(parts.palettes));
// The film ends with the original 500-theme release. Later collections are
// appended after Quiet. Check the on-screen figures against the filmed set.
const recorded = catalog.slice(0, catalog.findIndex((t) => t.id === "t3-quiet-high-contrast") + 1);
const recordedIds = ids(recorded);
equal(
  [
    recorded.length,
    recordedIds.size,
    parts.backdrops.filter((part) => recordedIds.has(part.id)).length,
    ids(EFFECTS).size,
    Object.keys(EFFECT_SLOTS).length,
  ],
  [500, 500, 194, 302, 18],
);
const total = Object.keys(EFFECT_SLOTS).reduce(
  (n, k) => n * BigInt(EFFECTS.filter((e) => e.slot === k).length + 1),
  BigInt(recorded.length),
);
equal(total, 5437830680260653674993500n);
console.log(
  recorded.length,
  "themes in the film,",
  EFFECTS.length,
  "presets,",
  total.toLocaleString("en-US"),
  "combinations",
);
const { state: s } = json("daydream.t3studio"),
  theme = (id) => json("../../themes/" + id + ".json");
const model = compose(
  theme(s.id),
  Object.fromEntries(Object.entries(s.parts).map(([k, v]) => [k, theme(v)])),
  { own: s.own },
);
equal(customize(model, s.options), json("daydream.json"));
console.log("Studio project reproduces both appearances in the exported JSON.");
for (const path of [
  "../t3-themes.mp4",
  ...(process.argv.includes("--all")
    ? ["kinetic-master.mp4", "kinetic-foley.mp4"]
    : []),
]) {
  const {
    streams: [v, a],
    format,
  } = JSON.parse(
    execFileSync("ffprobe", [
      "-v",
      "error",
      "-show_streams",
      "-show_format",
      "-of",
      "json",
      path,
    ]),
  );
  equal(
    [
      v.width,
      v.height,
      v.avg_frame_rate,
      v.r_frame_rate,
      +v.nb_frames,
      +v.duration,
      v.codec_name,
      v.pix_fmt,
      v.color_space,
    ],
    [1920, 1080, "60/1", "60/1", 2700, 45, "h264", "yuv420p", "bt709"],
  );
  equal([a.codec_name, +a.sample_rate, a.channels], ["aac", 48000, 2]);
  ok(Math.abs(+a.duration - 45) < 0.03);
  const pts = execFileSync("ffprobe", [
    "-v",
    "error",
    "-select_streams",
    "v",
    "-show_entries",
    "packet=pts_time",
    "-of",
    "csv=p=0",
    path,
  ])
    .toString()
    .trim()
    .split("\n")
    .map(Number)
    .sort((a, b) => a - b);
  equal(pts.length, 2700);
  ok(pts.every((p, i) => Math.abs(p - i / 60) < 0.00001));
  console.log(
    path,
    (format.size / 1e6).toFixed(2) + " MB",
    v.nb_frames + " frames,",
    v.avg_frame_rate,
    "fps,",
    a.duration + "s audio",
  );
}
