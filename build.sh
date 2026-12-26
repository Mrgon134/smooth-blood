#!/bin/sh
# Rebuild Blood core (WASM + native check) and assemble the web demo.
set -eu
export BLOOD_HOME="${BLOOD_HOME:-$HOME/workspace/tools/blood-home}"
export PATH="$BLOOD_HOME/bin:$PATH"
cd "$(dirname "$0")/blood"
blood test
blood check
blood lint
blood build smooth.main --target wasm32-unknown-unknown --emit cdylib --opt z -o ../web/smooth.wasm
cd ..
python3 build.py
ls -lh web/smooth.wasm web/index.html
