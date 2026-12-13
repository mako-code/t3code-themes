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

The maintainer imports accepted projects into the collection and generates the theme files and screenshots. Leave `themes/`, `screenshots/` and the generated lists unchanged. For fixes to an existing theme, [open an issue](https://github.com/mako-code/t3code-themes/issues/new/choose) so the change can be made in the private generator.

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
node scripts/check.mjs            # themes, lists, pictures and Studio parts
node studio/customize.mjs --check # every theme through the customizer
shellcheck -s sh install.sh
```

## Licence

By opening a pull request, you agree to license your contributions under the [MIT licence](LICENSE).
