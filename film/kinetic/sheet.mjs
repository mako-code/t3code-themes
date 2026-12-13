import { createCanvas, loadImage } from "@napi-rs/canvas";
import fs from "node:fs";
let names = process.argv.slice(2),
  w = +(process.env.W || 400),
  cols = +(process.env.C || 3),
  h = w * (process.env.FR ? 9 / 16 : 10 / 16);
const can = createCanvas(w * cols, Math.ceil(names.length / cols) * (h + 21)),
  c = can.getContext("2d");
c.fillStyle = "#24252b";
c.fillRect(0, 0, can.width, can.height);
for (const [i, n] of names.entries()) {
  let x = (i % cols) * w,
    y = Math.floor(i / cols) * (h + 21);
  let file = n.includes("/")
    ? n
    : "work/check/" + n + (process.env.FR ? ".jpg" : ".png");
  if (!fs.existsSync(file)) continue;
  let im = await loadImage(file);
  c.drawImage(im, x, y, w, h);
  c.fillStyle = "white";
  c.font = "15px Arial";
  c.fillText(n, x + 8, y + h + 16);
}
fs.writeFileSync("work/check/sheet.jpg", can.toBuffer("image/jpeg", 96));
