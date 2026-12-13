import { browser, pageFor, delay } from "./rig.mjs";
import fs from "node:fs";
const shots = [
  ["plainspoken", "chat"],
  ["inkstone", "chat"],
  ["daylight-plus", "chat", "light"],
  ["space-white", "chat", "light"],
  ["glacier-bay", "review"],
  ["hotkey", "terminal"],
  ["caliper", "chat"],
  ["rose-metal", "review", "light"],
  ["breakwater", 98],
  ["silk-road", 85, "light"],
  ["canopy", 93],
  ["noodle-bar", 90],
  ["matcha-run", 92],
  ["high-desert", 92],
  ["alpenglow", 93],
  ["cypress", 63, "light"],
  ["pixel-overworld", 40],
  ["night-owl", 25],
  ["water-garden", 30],
  ["wind-country", 40],
  ["blue-note", 44],
  ["ginkgo", 45, "light"],
  ["manta", 30],
  ["drive-in", 45],
  ["sea-turtle", 45],
  ["mistral", 40],
  ["bitter-orange", 30],
  ["nautical-mile", 25],
  ["daydream", 245],
  ["daydream", 138, "light"],
];
async function capture([id, kind, mode = "dark"]) {
  const name = id === "daydream" ? id + (mode === "light" ? "-light" : "") : id;
  let p = await pageFor(true, 2, id === "daydream" ? id : "t3-" + id, mode);
  p.setDefaultTimeout(4500);
  if (typeof kind === "string")
    await p
      .getByText(
        kind === "review" ? "Review the gradient" : "Blend two colours",
        { exact: true },
      )
      .first()
      .click();
  if (
    typeof kind === "number" &&
    !(await p.locator("[data-draft-project-trigger]").count())
  ) {
    await p
      .getByRole("button", { name: "New thread", exact: true })
      .first()
      .click();
    await delay(600);
    if (!(await p.locator("[data-draft-project-trigger]").count()))
      await p.getByText("Chroma", { exact: true }).last().click();
  }
  await delay(450);
  if (await p.getByText("Open in VS Code", { exact: true }).first().isVisible())
    await p
      .locator('[aria-label="Toggle thread details panel"]')
      .first()
      .click();
  if (kind === "terminal") {
    await p.locator('[aria-label="Toggle terminal drawer"]').first().click();
    await delay(850);
    await p.keyboard.type("export PS1='chroma % '; clear && node palette.cjs");
    await p.keyboard.press("Enter");
    await delay(450);
  }
  await p.mouse.move(0, 0);
  await delay(380);
  if (typeof kind === "number")
    await p
      .locator("[data-draft-project-trigger]")
      .first()
      .waitFor({ state: "visible" });
  const stats = await p.evaluate(() => [
    localStorage["t3code:theme"],
    document.documentElement.className,
    document.body.innerText.includes("Unavailable"),
    document.body.innerText.includes("Design Mac"),
    document.getAnimations().map((a) => a.animationName),
  ]);
  console.log(name, stats.join(" | "));
  if (stats[0] !== (id === "daydream" ? id : "t3-" + id) || !stats[3])
    throw Error("wrong theme or profile");
  const cdp = await p.context().newCDPSession(p);
  const save = async (n) => {
    const { data } = await cdp.send("Page.captureScreenshot", {
      format: "jpeg",
      clip: { x: 0, y: 0, width: 1280, height: 800, scale: 2 },
      quality: 99,
      fromSurface: true,
      optimizeForSpeed: true,
    });
    fs.writeFileSync(
      "work/raw/" + name + "-" + n + ".jpg",
      Buffer.from(data, "base64"),
    );
  };
  let start = Date.now();
  let count = typeof kind === "string" ? 1 : kind;
  for (let n = 0; n < count; n++) {
    await p.evaluate(
      (t) => {
        for (const a of document.getAnimations()) {
          if (a.animationName && a.effect.getTiming().iterations === Infinity) {
            a.pause();
            a.currentTime = t;
          }
        }
      },
      2230 + (n * 1000) / 60,
    );
    await save(n);
    if (n === 0)
      await p.screenshot({ path: "work/check/" + name + ".png", scale: "css" });
  }
  console.log(name, count, Date.now() - start);
  await p.context().close();
}
const queue = shots
  .filter(([id, , m]) => !process.env.LIGHT_ONLY || m === "light")
  .filter(
    ([id, , mode]) =>
      process.argv.slice(2).includes(id) ||
      (process.argv[2] === "base" && id !== "daydream"),
  );
await Promise.all(
  Array.from({ length: 3 }, async () => {
    while (queue.length) await capture(queue.shift());
  }),
);
await browser.close();
