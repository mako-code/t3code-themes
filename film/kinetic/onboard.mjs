import { pageFor, browser, delay } from "./rig.mjs";
try {
  const p = await pageFor(true, 1);
  const start = p.getByText("Start", { exact: true });
  if (await start.isVisible()) await start.click();
  await delay(700);
  await p
    .getByText("Design Mac", { exact: true })
    .first()
    .waitFor({ timeout: 8000 });
  await p
    .getByText("Blend two colours", { exact: true })
    .first()
    .waitFor({ timeout: 5000 });
  await p.context().storageState({ path: "work/state.json" });
} finally {
  await browser.close();
}
