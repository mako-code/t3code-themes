#!/bin/bash
# New take. The T3 profile, login state and camera source are local only.
set -euo pipefail
umask 077
mkdir -p work/{check,takes,raw}
if [[ -e work/profile || -e work/state.json ]]; then
 echo "A previous shoot's local profile exists. Use a fresh work directory for a new shoot." >&2
 exit 1
fi
if curl -s -o /dev/null --max-time 1 http://127.0.0.1:17873/;then
 echo "Port 17873 is in use." >&2
 exit 1
fi
function launchChroma {
 bash start.sh >work/server.log 2>&1 &
 capture_pid=$!
 for i in {1..120}; do
   if grep -q 'pairingUrl:' work/server.log && kill -0 "$capture_pid" 2>/dev/null;then return 0;fi
   sleep 0.25
 done
 echo "Check the local T3 startup log." >&2
 exit 1
}
function stopChroma {
 if [[ -n ${capture_pid:-} ]]; then
   kill -TERM "$capture_pid" 2>/dev/null || true
   wait "$capture_pid" || true
   capture_pid=
 fi
}
trap stopChroma EXIT
mkdir -p work/art
node studio.mjs
launchChroma
t3 environment name --base-dir "$PWD/work/profile" 'Design Mac'
stopChroma
node seed.mjs
launchChroma
node onboard.mjs
node capture.mjs base daydream
