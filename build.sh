#!/bin/sh
# Rebuild Blood v2 core (WASM + native) and assemble the single-file web demo.
set -eu
BLOOD_BIN="${BLOOD_BIN:-}"
if [ -z "$BLOOD_BIN" ]; then
  if command -v blood >/dev/null 2>&1; then
    BLOOD_BIN="$(command -v blood)"
  elif [ -x "$HOME/.blood/toolchains/v0.0.23/blood" ]; then
    BLOOD_BIN="$HOME/.blood/toolchains/v0.0.23/blood"
  elif [ -x "${BLOOD_HOME:-$HOME/workspace/tools/blood-home}/bin/blood" ]; then
    BLOOD_BIN="${BLOOD_HOME:-$HOME/workspace/tools/blood-home}/bin/blood"
  else
    echo "blood compiler not found; set BLOOD_BIN or BLOOD_HOME" >&2
    exit 1
  fi
fi
cd "$(dirname "$0")/blood"
"$BLOOD_BIN" test
"$BLOOD_BIN" check
"$BLOOD_BIN" lint
"$BLOOD_BIN" build smooth.main --target wasm32-unknown-unknown --emit cdylib --opt z -o ../web/smooth.wasm
"$BLOOD_BIN" build smooth.main --opt z -o ../smooth-native
cd ..
python3 build.py
ls -lh web/smooth.wasm web/index.html smooth-native
