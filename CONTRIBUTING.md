# Contributing

Thank you for wanting to help. This is an unofficial community project: themes for T3 Code, not T3 Code itself.
Problems with the app belong with [its own repository](https://github.com/pingdotgg/t3code).

## What helps most

- **A theme that is hard to read somewhere.** Say which theme, dark or light, and where; a screenshot settles it.
- **Something a T3 Code update broke.** The themes restyle the app with CSS, so a change in the app can undo part of
  one. Say which version of T3 Code you are on.
- **A theme you would like to see.** A mood, a palette, a scene, a holiday.

[Open an issue](https://github.com/mako-code/t3code-themes/issues/new/choose) for any of these.

## Submit a theme

1. In [Studio](https://mako-code.github.io/t3code-themes/studio/), check your theme in light and dark. Try a conversation and a code review.
2. Choose **Export → Back up project** and add the resulting file to your branch as `submissions/your-theme.t3studio`. The [Daydream project](film/kinetic/daydream.t3studio) is an example.
3. Open a pull request with the theme name, a short description and a preview. Include only artwork you have permission to share. Check the project for private images and custom CSS before publishing it.

The maintainer imports accepted projects into the collection and generates the theme files and screenshots. Leave `themes/`, `screenshots/` and the generated lists unchanged in a submission. For fixes to an existing theme, [open an issue](https://github.com/mako-code/t3code-themes/issues/new/choose) with the theme name and appearance.

## Other pull requests

Pull requests are welcome for everything written by hand:

- `README.md` and the other documents
- `install.sh` (POSIX `sh`, no bashisms; it must stay within T3 Code's limit of 32 theme files)
- `scripts/`
- `studio/customize.mjs`, the customizer
- `studio/index.html` and `studio/src/`, the Studio interface
- `studio/tests/`, the catalogue and browser checks

## Working on Studio

Use Node.js 22 or newer and run the following from the repository root.

```sh
npm ci --prefix studio
npm run build --prefix studio
npm run validate --prefix studio
```

Serve the repository root over HTTP and open `/studio/`. The gallery requests themes and screenshots from its parent directory. Edit the source and rerun the build after changes. Commit the generated JavaScript, stylesheet, font, notices and cache keys alongside the source so GitHub Pages serves the same files you tested. The Somnus controls ship as a [compiled dependency](studio/vendor/README.md).

For phone, tablet and desktop regression tests, install the Playwright browsers once and run the checks.

```sh
(cd studio && npx playwright-core install chromium webkit)
node scripts/check-mobile.mjs
```

The runner uses a temporary loopback site and writes results to `studio/verification/latest/`. Pass suite names to run a subset, for example `node scripts/check-mobile.mjs loading-check migration-check`. Set `STUDIO_OLD_ROOT` to an earlier checkout to create migration inputs in that version. By default the test uses representative saved records.

Before opening a pull request, also check the collection and installer.

```sh
node scripts/collection/refine.mjs --check
node scripts/collection/build.mjs --check
node scripts/check.mjs            # themes, lists, pictures and Studio parts
node studio/customize.mjs --check # every theme through the customizer
shellcheck -s sh install.sh
```

## Checking the artwork

The [theme audit](docs/theme-audit.md) shows examples and explains what the measurements cover. With the Studio dependencies and Playwright browsers installed, render a theme in both appearances using the same fixtures as Studio.

Run `node studio/tests/audit-themes.mjs hanami save-point` to repeat all 68 views for two themes. Omit the IDs to check the whole collection. This produces a summary and separate reports for each scenario. For pictures or a quicker check, choose a specific scenario below.

```sh
node studio/tests/render-themes.mjs --scan --mobile save-point torii
node studio/tests/render-themes.mjs --scan --reduced --viewport 585x440 --frames draft save-point torii
node studio/tests/render-themes.mjs --scan --mobile --typing --frames draft,working hanami
node studio/tests/render-themes.mjs --scan --mobile --long-code swiss-grid carbon
node studio/tests/render-themes.mjs --scan --fields strata strata-sand
node studio/tests/render-themes.mjs --scan --webkit --reduced --viewport 320x568 --frames draft,controls pixel-express
node studio/tests/backdrop-text.mjs --viewport 430x932 pixel-dungeon pixel-metropolis
node studio/tests/tracks.mjs
```

The renderer writes PNGs and `report.json` to `studio/verification/render/`. Use `--out` to keep runs separate, `--no-images` to keep just the report and `--jobs 2` to limit concurrency. Omit the theme names to check the full catalogue. The default views are `draft,working,program`. Add `resting,controls` to include an idle conversation and the settings samples. Use `--typing` to focus a filled composer and check its focus ring and artwork.

Use `--long-code` to check that a long identifier wraps in a reply while code blocks retain their formatting. Use `--fields` to include the sidebar search hint and the value in the controls preview. Form contents need separate measurement because they have no text nodes. The [comparison instructions](docs/theme-audit.md#repeating-the-comparison) use `--root` to load an earlier catalogue and `--system-fonts` to keep the typography the same in both runs.

The backdrop check tests possible text positions as a conversation scrolls. Without arguments it covers every backdrop in a phone, tablet and desktop layout. Repeat `--viewport` to specify multiple sizes. The tracks check follows the gondola, pinball and marbles through their animations in Chromium and WebKit.

### Regenerating the collection

The original 500 JSON files are the inputs for the maintenance pass. Run it after an export from the original generator. The ten newer families have their artwork and colour recipes in [scripts/collection](scripts/collection/). Their builder reuses interaction rules from the original themes. Both commands with `--check` above verify the checked-in files without writing them.

Maintainers can regenerate the release from the repository root.

```sh
node scripts/collection/refine.mjs
node scripts/collection/build.mjs
npm run build --prefix studio
node studio/tests/render-gallery.mjs
node studio/tests/theme-sheets.mjs
node studio/tests/studio-pictures.mjs
```

The gallery renderer accepts theme names too. It uses Chromium, bundled fonts and still poses for the four WebP screenshots per theme and both appearances of each backdrop. Run `node studio/tests/render-gallery.mjs --scenes` to generate just the Art picker thumbnails. Rebuild the sheets after the pictures. Review the [gallery](GALLERY.md) captions and family counts when membership changes.

## Licence

By opening a pull request, you agree to license your contributions under the [MIT licence](LICENSE).
