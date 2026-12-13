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
2. Choose **My themes → Back up project** and add the resulting file to your branch as `submissions/your-theme.t3studio`. The [Daydream project](film/kinetic/daydream.t3studio) is an example.
3. Open a pull request with the theme name, a short description and a preview. Include only artwork you have permission to share. Check the project for private images and custom CSS before publishing it.

The maintainer imports accepted projects into the collection and generates the theme files and screenshots. Leave `themes/`, `screenshots/` and the generated lists unchanged. For fixes to an existing theme, [open an issue](https://github.com/mako-code/t3code-themes/issues/new/choose) so the change can be made in the private generator.

## Other pull requests

Pull requests are welcome for everything written by hand:

- `README.md` and the other documents
- `install.sh` (POSIX `sh`, no bashisms; it must stay within T3 Code's limit of 32 theme files)
- `scripts/`
- `studio/customize.mjs`, the customizer
- `studio/index.html`, `studio/assets/studio.js` and `studio/assets/index.css`, the Studio interface

Edit the interface files directly. Run `node scripts/stamp-studio.mjs` after changes to refresh the cache key for GitHub Pages. To exercise the phone, tablet and desktop workflows, follow the setup instructions at the top of `scripts/check-mobile.mjs`.

Before you open one, run what the checks run:

```sh
node scripts/check.mjs            # themes, lists, pictures and Studio parts
node studio/customize.mjs --check # every theme through the customizer
shellcheck -s sh install.sh
```

## Licence

By opening a pull request, you agree to license your contributions under the [MIT licence](LICENSE).
