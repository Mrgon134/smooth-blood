#!/usr/bin/env python3
"""Assemble the single-file web demo: template + Blood WASM embedded as base64."""
import base64
from pathlib import Path

root = Path(__file__).parent
wasm = (root / "web" / "smooth.wasm").read_bytes()
tpl = (root / "web" / "index.template.txt").read_text()
out = tpl.replace("__WASM_B64__", base64.b64encode(wasm).decode())
dest = root / "web" / "index.html"
dest.write_text(out)
print(f"wasm {len(wasm)} B -> {dest} {len(out.encode())} B")
