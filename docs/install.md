# Installing the themes

A theme is one `.json` file. T3 Code looks for them in its themes folder:

| | Themes folder |
| --- | --- |
| macOS, Linux | `~/.t3/userdata/themes` |
| Windows | `%USERPROFILE%\.t3\userdata\themes` |

> [!IMPORTANT]
> T3 Code reads at most 32 theme files, the first 32 by name, and ignores the rest. The install script counts what is in the folder, your own themes included, and never goes past the limit.

## Updating an existing installation

Run `./install.sh --update` from a current clone to refresh installed themes. The installer keeps earlier filenames so T3 Code can still find the selected theme. New files use the `t3-` prefix. If you have a script that downloads JSON directly, use the current file paths in [themes.json](../themes.json).

## The install script (macOS, Linux)

```sh
# the starter set of twelve
curl -fsSL https://raw.githubusercontent.com/mako-code/t3code-themes/main/install.sh | sh

# the themes you name
curl -fsSL https://raw.githubusercontent.com/mako-code/t3code-themes/main/install.sh | sh -s -- hanami tidewater pixel-overworld

# a whole family
curl -fsSL https://raw.githubusercontent.com/mako-code/t3code-themes/main/install.sh | sh -s -- --group pixel

# six quiet themes for reviewing code
curl -fsSL https://raw.githubusercontent.com/mako-code/t3code-themes/main/install.sh | sh -s -- --group review
```

From a clone the same script also lists, updates and removes:

```sh
./install.sh --list             # every theme by family; the ones you have are marked
./install.sh --group diorama    # all six isometric scenes
./install.sh dispatch save-point kingfisher
./install.sh --update           # fetch the latest copy of the themes you have
./install.sh --remove hanami    # remove one   (--remove-all: every theme from here)
```

It needs `curl` and touches only its own theme files.

## In the app (any system)

1. Extract the [60 new themes](https://mako-code.github.io/t3code-themes/downloads/560/New-Themes.zip) or the [full collection](https://mako-code.github.io/t3code-themes/downloads/560/T3-Themes.zip) outside your themes folder. You can also choose individual files in [`themes/`](../themes) using **Download raw file**.
2. In T3 Code open **Settings → Appearance → Add theme → Choose files** and select the JSON files you want.
3. Check the filename and click **Add theme** to apply it.

## Make a custom theme

Choose **Effects** in [T3 Theme Studio](https://mako-code.github.io/t3code-themes/studio/#moon-jelly?presets=1) to change individual parts. **Export → Download JSON** bundles both appearances and your mix in one file. Use **Add theme** in T3 Code as above.

From a local clone, you can also list the available presets and export a mix without installing it.

```sh
node studio/customize.mjs --effects-list
node studio/customize.mjs moon-jelly --effects inlay-high-tide,companion-jelly,rim-northern-arc --print > tide.json
```

The `--effects` option replaces the theme’s mix. Choose one preset per component or use `--effects none` to remove the mix. Use `--no-motion` for a still version.

## Windows (PowerShell)

```powershell
$dir = "$env:USERPROFILE\.t3\userdata\themes"; New-Item -ItemType Directory -Force $dir | Out-Null
foreach ($t in 'hanami', 'tidewater') { Invoke-WebRequest "https://raw.githubusercontent.com/mako-code/t3code-themes/main/themes/t3-$t.json" -OutFile "$dir\t3-$t.json" }
```

## Switching and going back

Press <kbd>⌘</kbd><kbd>⌥</kbd><kbd>A</kbd> (<kbd>Ctrl</kbd><kbd>Alt</kbd><kbd>A</kbd> on Windows and Linux), or run `t3 theme set t3-classic`. `t3 theme set t3-chat` brings back the standard look.

## Trouble

- **The JSON has colours but the CSS is missing.** T3 Code [v0.1.16](https://github.com/pingdotgg/t3code/blob/v0.1.16/packages/contracts/src/server.ts#L1019-L1036) accepts up to 100,000 CSS characters. Older versions can have a lower limit. Check the meter under **More → CSS** and update T3 Code if needed.
- **A theme is missing from the list.** There are more than 32 files in the themes folder; `./install.sh --list` counts them.
- **Something looks off after a T3 Code update.** The themes restyle the app with CSS. Please [open an issue](https://github.com/mako-code/t3code-themes/issues/new/choose) with the theme name, your T3 Code version and a screenshot.
- **The backdrop is too much.** Turn it down in the [Studio](https://mako-code.github.io/t3code-themes/studio/), or switch on *Reduce motion* in your system settings: everything then holds still.
- **The mobile app** has its own themes; these do not apply there.

A theme file is colours and CSS. It holds no script and loads nothing from the network. Every theme is also listed in [`themes.json`](../themes.json) and [`themes.tsv`](../themes.tsv).
