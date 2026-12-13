#!/bin/bash
set -eu
mkdir -p work/{Chroma,profile/userdata/themes,raw,check}
for theme in plainspoken inkstone daylight-plus space-white glacier-bay hotkey caliper rose-metal breakwater silk-road canopy noodle-bar matcha-run high-desert alpenglow cypress pixel-overworld night-owl water-garden wind-country blue-note ginkgo manta drive-in sea-turtle mistral bitter-orange nautical-mile; do
if test -f "../../themes/t3-$theme.json"; then cp "../../themes/t3-$theme.json" work/profile/userdata/themes/; fi
done
if test -f daydream.json; then cp daydream.json work/profile/userdata/themes/; fi
cp palette.cjs work/Chroma/
git -C work/Chroma init -q -b main
t3 theme set --base-dir "$PWD/work/profile" t3-plainspoken
exec t3 --base-dir "$PWD/work/profile" --port 17873 --host 127.0.0.1 --no-browser --auto-bootstrap-project-from-cwd "$PWD/work/Chroma"
