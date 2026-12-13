import { chromium } from "playwright-core";
import fs from "node:fs";
import { resolve, extname } from "node:path";
export const delay = (ms) => new Promise((r) => setTimeout(r, ms));
export const browser = await chromium.launch({
  args: [
    "--force-color-profile=srgb",
    "--hide-scrollbars",
    "--disable-background-timer-throttling",
    "--disable-renderer-backgrounding",
  ],
});
export async function pageFor(
  client = true,
  dpr = 2,
  theme = "t3-plainspoken",
  mode = "dark",
) {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: dpr,
    colorScheme: "dark",
    acceptDownloads: true,
    ...(client && fs.existsSync("work/state.json")
      ? { storageState: "work/state.json" }
      : {}),
  });
  page.on("pageerror", (err) => console.log(err.message.slice(0, 130)));
  if (client) {
    let url = "http://127.0.0.1:17873/";
    if (!fs.existsSync("work/state.json"))
      url = fs
        .readFileSync("work/server.log", "utf8")
        .match(/pairingUrl: .*?(http[^\s'"]+)/)[1];
    await page.addInitScript(
      ([t, m]) => {
        localStorage.setItem("t3code:theme", t);
        localStorage.setItem("t3code:theme-appearance-mode", m);
      },
      [theme, mode],
    );
    await page.goto(url);
    await delay(980);
  } else {
    await page.route("https://studio.test/**", async (route) => {
      const p = resolve("../../" + new URL(route.request().url()).pathname);
      if (!p.startsWith(resolve("../..") + "/") || !fs.existsSync(p))
        return route.abort();
      await route.fulfill({
        path: p,
        ...([".mjs", ".js"].includes(extname(p))
          ? { contentType: "text/javascript" }
          : {}),
      });
    });
    await page.goto("https://studio.test/studio/index.html");
    await delay(650);
  }
  return page;
}
