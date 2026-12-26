# Theme audit

The collection grew from 500 to **560 themes in 74 families**. The first 500 keep their names and IDs. Each theme still contains both appearances in one JSON file.

[Browse the gallery](../GALLERY.md) · [See the 60 additions](../assets/new-themes.webp) · [See all 560](../assets/all-themes.webp)

In the [interactive comparison](https://mako-code.github.io/t3code-themes/downloads/560/showcase.html), choose **Updated**, select a theme and switch between **Original** and **Updated**. Expand the checks below the preview to see its results. For themes with a low-contrast example, select a close-up to open that view.

[Per-theme results](../downloads/560/results.csv) · [Test log](../downloads/560/Checks.txt) · [Raw measurements](https://mako-code.github.io/t3code-themes/downloads/560/Measurements.zip) · [Download checksums](../downloads/560/SHA256SUMS)

## What changed

[![Before and after examples showing the composer, illustrated backdrops and Studio controls](../assets/theme-comparison.webp)](../assets/theme-comparison.webp)

| Area | Finding and repair |
| --- | --- |
| Composer | Hanami’s flowers stretched across the input and Blue Note’s equalizer ran behind the model picker. Repeating patterns keep their proportions and fade near the text. A keyboard focus ring now follows the composer. |
| Reading | Some muted labels disappeared against the selected thread, bright artwork or a translucent field. The updated palettes separate those colours. A slim marker distinguishes subtle selections from hover. |
| Candor High Contrast | The dark preview matched standard Candor pixel for pixel. In light mode only a hover colour differed. Stronger dividers, input hints and secondary labels now distinguish both appearances. The selected “web” label in the light sidebar went from 4.47∶1 to 7.09∶1. |
| Code review | Inline code outlines touched punctuation. A little spacing separates them. In Carbon Copy, a long identifier ran 103 pixels past the right edge of a phone. It now wraps in prose. Full code blocks still scroll horizontally and their frames sit outside the text, including the double line on Oxford Blue. |
| Artwork behind text | Strata’s ridges and Atoll’s reef are quieter behind sidebar rows. The CRT phosphor glow is narrower. Laserdisc dims the sunset behind the last lines of a reply. |
| Composition | Sgraffito’s pots, Breakwater’s lighthouse and the Pixel Express train now clear the composer. The eight Postcards have new travel illustrations, including a lakeside Torii. |
| Motion | Emblems have still poses. Subjects such as the Alpenglow cable car stay on their paths as the window changes shape. A companion such as Pixel Campfire’s bear has space to bounce clear of the last line. Studio’s motion switch also stops animation inside SVG backgrounds. |
| Art picker | The old thumbnails lost about 29% of their width inside a tile. The new ones show the whole scene around each emblem. Check the lighthouse in Breakwater and the cat in Window Seat. |
| Studio | The controls preview gives the menu and popover separate space. The switch thumb sits inside its track. The preview loads the bundled typefaces, and the backdrop slider reaches illustrations with percentage dimensions. |

The audit changed CSS in all 500 originals and adjusted 1,510 colour values across 497 themes. The comparison above includes improvements to the **Studio preview** as well as the theme files. Studio uses a sample T3 Code interface. An installed app can differ in layout, font rendering and content.

## Ten new families

Each family adds six designs. Choose **Explore → New** in Studio. The first ten results show one design from each family.

[![Studio’s New filter with the first twelve designs](../assets/library.webp)](../assets/library.webp)

| Family | Art direction | Example |
| --- | --- | --- |
| [Office](../GALLERY.md#family-office) | Quiet editor surfaces, clear diffs and restrained focus colours | [Dispatch](../screenshots/t3-dispatch/dark.webp) |
| [Bindery](../GALLERY.md#family-bindery) | Cloth covers, warm paper and editorial typography | [Letterpress](../screenshots/t3-letterpress/light.webp) |
| [Deco](../GALLERY.md#family-deco) | Engraving, brass fans and architectural symmetry | [Hotel Regent](../screenshots/t3-hotel-regent/new-thread.webp) |
| [Panorama](../GALLERY.md#family-panorama) | Layered landscape illustrations | [Pacific Line](../screenshots/t3-pacific-line/new-thread.webp) |
| [Bitmaps](../GALLERY.md#family-bitmaps) | Pixel sprites, tiles and little animated worlds | [Save Point](../screenshots/t3-save-point/new-thread.webp) |
| [Diorama](../GALLERY.md#family-diorama) | Isometric miniatures drawn from projected geometry | [Pocket Park](../screenshots/t3-pocket-park/new-thread.webp) |
| [Fieldwork](../GALLERY.md#family-fieldwork) | Wildlife illustrations and botanical details | [Kingfisher](../screenshots/t3-kingfisher/new-thread.webp) |
| [Glass](../GALLERY.md#family-glass) | Translucent objects, polished edges and coloured light | [Opal](../screenshots/t3-opal/new-thread.webp) |
| [Papercraft](../GALLERY.md#family-papercraft) | Cut paper, folds and layered shadows | [Bramble Den](../screenshots/t3-bramble-den/new-thread.webp) |
| [Screenprint](../GALLERY.md#family-screenprint) | Bold poster shapes, halftones and offset ink | [Grand Prix](../screenshots/t3-grand-prix/new-thread.webp) |

## Measuring contrast

Two tests catch different problems.

**Rendered text.** The comparison uses the original 500 themes from `47eaac8` in Chromium. Each pass renders both appearances of the same three Studio views with system fonts. The new thread, conversation and code review give 3,000 frames per size. The scan includes the artwork and translucent panels behind the text.

| Viewport | Samples per pass | Below 4.5∶1 before | Below 4.5∶1 after |
| --- | ---: | ---: | ---: |
| 1200 × 750 | 127,000 | 806 | 0 |
| 390 × 760 | 67,000 | 713 | 0 |
| **Both** | **194,000** | **1,519** | **0** |

The earlier failures affected 270 distinct themes. A single issue can repeat in several views. Most involved the composer prompt. The counts come from one matched run. Embedded SVGs play on independent clocks, so a moving highlight can change a result close to the threshold. Another desktop run on the original themes found 804 misses, with the differences confined to Strata.

The lowest desktop sample went from 3.146∶1 to 4.608∶1. The lowest phone sample went from 3.201∶1 to 4.636∶1. The layout check also flagged 18 original themes where a companion could reach into the conversation. All 18 passed after reserving the height of the sprite and its bounce.

The [render check](../studio/tests/render-themes.mjs) temporarily hides the glyphs to capture the background behind them. After the screenshot it measures the text ranges, including the visible ends of horizontally scrolling code. For each range it compares the computed text colour with those pixels and takes the fifth percentile. When a label repeats in a frame, it keeps the lowest result. This catches broad patches of poor contrast without treating an isolated antialiased edge as a whole label. The measurement samples specific content and poses. It cannot certify every possible conversation, animation frame or custom mix.

**Colour roles.** The [palette check](../scripts/collection/contrast.mjs) blends translucent fills over their underlying surfaces and compares 73 foreground and background pairs per appearance. The targets are 4.5∶1 for text and the terminal cursor, and 3∶1 for muted icons and focus indicators. The original set missed 123 targets, including 122 light terminal cursors. All 81,760 pairs in the expanded collection meet the targets.

## Checking all 560 themes

The expanded test used Studio’s bundled typefaces. I tested **68 views per theme**, including both appearances. All 38,080 renders passed the layout checks. The lowest of 1,049,536 text samples was 4.591∶1. The count includes repeated observations of the same text across screens, states and browsers.

| Browser | Size | What I checked | Renders | Text samples |
| --- | --- | --- | ---: | ---: |
| Chromium and WebKit | 1200 × 750 | Five Studio views | 11,200 | 434,560 |
| Chromium and WebKit | 390 × 760 | Five Studio views | 11,200 | 264,320 |
| Chromium | 320 × 568 | Five Studio views with reduced motion | 5,600 | 108,928 |
| Chromium | 585 × 440 | A new thread above the phone editor | 1,120 | 8,960 |
| Chromium | 390 × 760 | Typing in a new thread and an active conversation | 2,240 | 46,104 |
| Chromium | 390 × 760 | Long inline code | 1,120 | 38,048 |
| Chromium and WebKit | 320 × 568 | Long inline code | 2,240 | 48,936 |
| Chromium | 1200 × 750 and 320 × 568 | Search hints, form values and surrounding text | 3,360 | 99,680 |

The five views are a new thread, conversation, code review, idle conversation and controls. The desktop and phone passes used motion in Chromium and reduced motion in WebKit. I also reviewed contact sheets in both appearances, checked short windows and tried eight additional screen sizes with a selection of 73 themes.

## Other checks

- **Motion.** I checked both CSS animations and animated images in reduced motion mode. The [track test](../studio/tests/tracks.mjs) follows the train, gondola, pinball and four marbles in Pacific Line, Alpenglow, High Score and Marble Run. The largest displacement from the path was 0.71 CSS pixels across 5,820 positions in Chromium and WebKit. The train also cleared the composer by at least 10 pixels across 31 window sizes in each browser.
- **Scrolled replies.** The [backdrop test](../studio/tests/backdrop-text.mjs) scans each drawing behind the conversation for areas where a reply, activity label or filename might land. It flags a text-sized rectangle if more than 5% of the pixels fall below 4.5∶1. All 242 backdrops passed in both appearances at 375 × 667, 390 × 760, 430 × 932, 768 × 1024 and 1200 × 750.
- **Customisation.** I checked 68,320 colour values across the two appearances, 1,672 backdrop layers at three strengths, 271 composer patterns and 302 effects. All 560 themes passed exact and customised JSON round trips. I downloaded each addition through Studio’s export dialog in desktop Chromium and phone-sized WebKit. All 120 files matched their sources byte for byte.
- **Studio.** All 21 [Studio test suites](../studio/tests/verify.mjs) passed across the test runs. These cover the catalogue, editing, import, keyboard navigation, dialogs and saved projects. The accessibility check reported no findings in 23 screens at each of four sizes. I reran tests that timed out under load and fixed a timing issue in the virtual keyboard check.
- **Build and installation.** I rebuilt the collection from the original 500 files and compared all 560 themes, both catalogue lists and the Studio parts file byte for byte. I checked the embedded SVGs for invalid XML and broken references, decoded the gallery files and installed each of the 74 families into a separate temporary directory. I also checked updates, removal, preservation of a personal theme and the 32-file limit.

## Repeating the comparison

Follow the [Studio setup instructions](../CONTRIBUTING.md#working-on-studio) to install the browser dependencies. From the repository root, repeat all 68 views for a few themes or run the full collection.

```sh
node studio/tests/audit-themes.mjs hanami letterpress pacific-line
node studio/tests/audit-themes.mjs --jobs 4
```

The [audit runner](../studio/tests/audit-themes.mjs) writes a `summary.json` with each theme’s lowest-scoring text, view and appearance. It also keeps the label scores and layout findings in a folder per test under `studio/verification/audit/`. Use `--out` to keep separate runs. The full collection takes considerably longer than the three-theme example.

To compare the original 500 themes, run these commands in a clone with the original commit. They extract the baseline into a temporary directory, leaving the working tree and installed themes alone.

```sh
out=$(mktemp -d)
mkdir "$out/original"
git archive 47eaac8 themes themes.json themes.tsv | tar -x -C "$out/original"
ids=$(cut -f1 "$out/original/themes.tsv")

for size in 1200x750 390x760
do
  node studio/tests/render-themes.mjs --scan --no-images --system-fonts \
    --viewport "$size" --root "$out/original" --out "$out/before-$size" $ids
  node studio/tests/render-themes.mjs --scan --no-images --system-fonts \
    --viewport "$size" --out "$out/after-$size" $ids
done
```

Run the loop in a shell that continues after a failed check. The original renders are expected to return a nonzero status. Each command prints the total and the number of misses and writes a `report.json` with the scores and layout findings per view. Remove `--no-images` to keep PNGs too.

For a quick visual check, render individual themes before and after the change. These commands produce the two Carbon Copy examples on the comparison sheet.

```sh
node studio/tests/render-themes.mjs --mobile --long-code --root "$out/original" \
  --out "$out/old-code" carbon-copy
node studio/tests/render-themes.mjs --mobile --long-code --out "$out/new-code" carbon-copy
```

The [artwork checks](../CONTRIBUTING.md#checking-the-artwork) cover more scenarios, including typing, compact windows and reduced motion.
