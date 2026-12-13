const swatches = [
  [247, 119, 82],
  [255, 168, 91],
  [255, 202, 113],
  [202, 221, 176],
  [129, 182, 203],
  [66, 105, 140],
];
console.log("\n  \x1b[96mChroma\x1b[0m   /   palette preview\n");
console.log(
  "  " +
    swatches
      .map((rgb) => "\x1b[48;2;" + rgb.join(";") + "m         \x1b[0m ")
      .join("") +
    "\n",
);
console.log(
  "  " +
    swatches
      .map(
        (rgb) =>
          "#" +
          rgb.map((i) => i.toString(16).padStart(2, "0")).join("") +
          "   ",
      )
      .join("") +
    "\n",
);
setTimeout(() => {}, 6000);
