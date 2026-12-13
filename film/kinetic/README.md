# T3 Themes · Kinetic

[![T3 Themes, the 45-second film](../../assets/film-poster.webp)](../t3-themes.mp4?raw=true)

[Download the X cut](../t3-themes.mp4?raw=true) or [open the editable Daydream project](daydream.t3studio).

The soundtrack combines an original ElevenLabs instrumental, a custom beat edit, separate keyboard and mouse performances, paper sounds and magnetic snaps. The build also produces two local files, `kinetic-foley.mp4` with just the effects and `kinetic-master.mp4` at a higher bitrate.

All three versions contain 2,700 frames at 1920 × 1080 and 60 fps. Video is H.264 in Rec. 709 with 48 kHz stereo AAC. The cover is `kinetic-cover.png`.

## Production

A fresh T3 Code Nightly profile hosted Chroma, a fictional colour tool with seeded threads. The client and the local Studio build were captured at 2560 × 1600. Studio exported the Daydream theme shown in the closing sequence. Import `daydream.t3studio` through My themes → Open file to edit it, or add `daydream.json` in T3 Code’s Appearance settings.

The timeline in `film.mjs` sends animated surfaces to the Metal renderer in `metal.mm` and `surface.metal`. The renderer uses 4 to 32 time samples per frame, with the highest sampling during the fast swatch close-up. The hinged fan uses twelve 960 × 4800 print textures and 60 colour chips. Shots containing the fan render at 3840 × 2160 before downsampling to 1080p. The opening windows share one shadow as Plainspoken fades into Inkstone. The camera and composited pointer follow the recorded Studio controls. The soundtrack edit in `mix.py` follows a 128 BPM grid, with individual key strikes and mouse press and release sounds placed against the captured interaction frames.

The product claims refer to the 500-theme release. The combination total counts one preset or none for each of the 18 components, for every starting theme. Run `node verify.mjs` to check the published cut, the counts and the Daydream export without running a new shoot.

## Local build

Run from this directory on a Metal-capable Mac with Xcode command line tools, FFmpeg with libx264, Node 26 and Python 3.15. For a new shoot, use the matching T3 Code Nightly CLI (v0.1.16-nightly.20261211.6068). The isolated demo fixture relies on its SQLite schema.

```sh
npm ci
npx playwright-core install chromium
python3 -m venv "$HOME/.cache/kinetic-film"
export KINETIC_PYTHON="$HOME/.cache/kinetic-film/bin/python"
"$KINETIC_PYTHON" -m pip install -r requirements.txt
bash shoot.sh
bash render.sh
bash deliver.sh
bash cover.sh
node verify.mjs --all
```

With the local frames and recorded actions already in `work/`, skip the shoot. A fresh shoot rewrites those frames and the Daydream exports. Keep the temporary demo profile and browser state private. Only the six audio files in `audio/` are needed to reproduce the sound edit. The generation prompts are archived separately in `commission.py`. Rebuilding the film needs no API key or additional audio generation.
