import { browser, pageFor, delay } from "./rig.mjs";
import fs from "node:fs";
const test = process.argv.includes("--test");
const p = await pageFor(false, test ? 1 : 2);
p.setDefaultTimeout(5000);
const cdp = await p.context().newCDPSession(p);
const points = [],
  shot = async (n) => {
    await p.evaluate((n) => {
      for (let doc of [
        document,
        ...[...document.querySelectorAll("iframe")]
          .map((f) => f.contentDocument)
          .filter(Boolean),
      ])
        for (const a of doc.getAnimations()) {
          if (a.effect.getTiming().iterations === Infinity) {
            a.pause();
            a.currentTime = 2150 + (n * 1000) / 60;
          }
        }
    }, n);
    const { data } = await cdp.send("Page.captureScreenshot", {
      format: "jpeg",
      clip: { x: 0, y: 0, width: 1280, height: 800, scale: 2 },
      quality: 99,
      optimizeForSpeed: true,
    });
    fs.writeFileSync(
      "work/takes/studio-" + n + ".jpg",
      Buffer.from(data, "base64"),
    );
  };
let frame = 0;
async function roll(to, fn) {
  let from = frame;
  while (frame < to) {
    if (fn) await fn((frame - from) / (to - from - 1));
    if (!test && frame >= Number(process.env.FROM || 0)) await shot(frame);
    frame++;
  }
}
const center = async (sel) => {
  let e = p.locator(sel).first();
  await e.scrollIntoViewIfNeeded();
  const { x, y, width, height } = await e.boundingBox();
  return [Math.round(x + width / 2), Math.round(y + height / 2)];
};
async function press(to, sel, after = 350, label) {
  await roll(to);
  const xy = await center(sel);
  points.push([to, ...xy]);
  console.log(to, sel, xy);
  await p.locator(sel).first().click();
  await delay(after);
  if (label) await check(label);
}
async function check(label) {
  await p.screenshot({ path: "work/check/s-" + label + ".png", scale: "css" });
}
async function download(to, sel, name) {
  await roll(to);
  const job = p.waitForEvent("download", { timeout: 45000 });
  await press(to, sel);
  const f = await job;
  await f.saveAs(name);
}
const ease = (t) => t * t * (3 - 2 * t);
async function slide(start, end, sel, goal) {
  await roll(start);
  const e = p.locator(sel),
    { x, y, width, height } = await e.boundingBox();
  const [initial, min, max] = await e.evaluate((el) => [
    +el.value,
    +el.min,
    +el.max,
  ]);
  let move = (v) => [
    Math.round(x + 8 + ((width - 16) * (v - min)) / (max - min)),
    Math.round(y + height / 2),
  ];
  console.log(sel, initial, min, max, move(initial), move(goal));
  points.push([start, ...move(initial)]);
  await roll(end, async (t) => {
    const v = Math.round(initial + (goal - initial) * ease(t));
    await e.evaluate((el, v) => {
      el.value = v;
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }, v);
    points.push([frame, ...move(v), "drag"]);
  });
  await e.dispatchEvent("change");
  await delay(240);
}
async function typeText(selector, text, times) {
  await p.locator(selector).selectText();
  for (let i = 0; i < times.length; i++) {
    await roll(times[i]);
    await p.locator(selector).fill(text.slice(0, i + 1));
  }
}
await check("browse");
await press(30, "#create", 680, "simple");
await press(71, "#projectName", 70);
await typeText(
  "#projectName",
  "Daydream",
  [78, 83, 87, 94, 100, 103, 109, 114],
);
await press(141, '[data-style="t3-apricot-jam"]', 500);
await press(176, '[data-seed="#f18158"]', 450, "seed");
await press(207, '[data-pick="serif"]', 450);
await press(249, "#findArt", 80);
await typeText("#findArt", "Mistral", [255, 260, 264, 271, 274, 279, 284]);
await delay(200);
await press(301, '[data-scene="t3-mistral"]', 650, "land");
await press(352, "#presets", 550, "mix");
await press(401, '[data-pick="inlay-afterimage"]', 500, "tune");
await slide(432, 477, "[data-tweak=rate]", 169);
await press(501, "#closeMix", 500);
await press(529, "#advanced", 450);
await press(557, '#tabs button:text-is("Layers")', 380, "layers");
await press(594, '[data-fill="Aurora"]', 450, "aurora");
await press(647, "#compare", 420, "compare");
await slide(670, 704, "#divider", 81);
await slide(704, 755, "#divider", 5);
await press(779, "#compare", 470);
await press(810, "#download", 500, "get");
await download(854, "#save", "daydream.json");
await press(909, "#share", 180, "share");
await roll(964);
fs.writeFileSync("work/actions.json", JSON.stringify(points));
await press(964, "#drafts");
await download(964, "#port", "daydream.t3studio");
await browser.close();
