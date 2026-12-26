# Smooth v2 — Blood edition

Konsep Smooth (floating bar, home panel, Start, Command Palette `⌘K`, Theme Studio, virtual workspaces, dan window switcher — aslinya Rust ~3 MB) dibikin ulang pakai **Blood lang** (0.0.23). Ini prototipe web demo satu-file + core Blood WASM beneran, bukan pengganti shell Windows penuh (itu butuh layer Win32 FFI di tahap berikutnya).

## Yang beneran Blood, bukan JS pura-pura

`blood/main.blood` — semua logika shell pakai **integer milli-math** (`1000 = 1.0`), nol alokasi di semua export, **13 simbol WASM**, **11 unit test lolos** (`blood test`, `blood check`, `blood lint` bersih):

### Motion & Physics
- `smooth_ease` / `smooth_ease_back` — kurva animasi panel & jendela (cubic + overshoot)
- `smooth_spring_step` *(baru di v2)* — semi-implicit Euler spring physics dalam integer milli-units (return `pos | vel << 32` di `u64`, nol float, nol alokasi)

### Windowing & Workspaces
- `smooth_switcher_step` — Alt+Tab wrap-around, skip window minimized
- `smooth_mru_touch` / `smooth_mru_get` — urutan MRU dipacking 4 bit/slot
- `smooth_snap_zone` — deteksi zona snap tepi & sudut (kiri/kanan/atas/4 sudut)
- `smooth_tile` — tiling 1/2/3/grid, rect dipacking ke `u64`
- `smooth_pill_width` — lebar adaptif floating bar
- `smooth_workspace_offset` *(baru di v2)* — offset piksel horizontal ter-easing untuk transisi virtual workspace 1–3

### Search & Theme Engine
- `smooth_search_score` — fuzzy subsequence scoring buat Start & Command Palette (`"smo"` → Smooth, `"term"` → Terminal)
- `smooth_palette_token` *(baru di v2)* — 5 palet warna terkurasi (`Violet Dusk`, `Crimson Blood`, `Cyber Cyan`, `Emerald Pulse`, `Amber Sunset`) dikembalikan sebagai `0x00RRGGBB`
- `smooth_color_mix` *(baru di v2)* — interpolasi warna RGB integer (`0..1000`) untuk transisi tema & gelombang wallpaper yang mulus

Core yang sama di-compile dua arah (Blood 0.0.23, `--opt z`):

| Build | Ukuran Terverifikasi |
|---|---|
| WASM cdylib (`web/smooth.wasm`) | **5.617 B** (5.5 KB · gzip **2.917 B**) |
| Native Linux (`smooth-native`, `--opt z`) | **85.056 B** (83.1 KB) |
| Web demo satu file (`web/index.html`, WASM embedded) | **49.883 B** (48.7 KB · gzip **17.408 B**) |
| Smooth asli (klaim post X) | ~3 MB |

## Demo web (v2)

Buka `web/index.html` langsung di browser (100% offline, WASM sudah di-embed):

- **Command Palette (`⌘K` / `Ctrl+K`)**: launcher & action runner ala Raycast dengan navigasi keyboard (`↑/↓/Enter/Esc`) dan animasi spring Blood
- **Theme Studio (`Alt+T`)**: 5 palet warna live dari `smooth_palette_token` + morphing halus via `smooth_color_mix`
- **Spring-Damped Window Physics**: buka jendela, snap ke tepi, dan auto-tile pakai `smooth_spring_step`
- **Virtual Workspaces (1–3)**: slide antar desktop pakai `smooth_workspace_offset`
- **Start Menu, Window Switcher (`Alt+Tab`), & Home Panel**: jam/tanggal live, telemetri Blood WASM, dan mini player

## Build ulang

```sh
./build.sh          # blood test/check/lint + WASM + native + assemble web/index.html
node shot.mjs       # screenshot verifikasi (Playwright lokal)
```

`build.sh` otomatis mencari binary `blood` di `PATH`, `~/.blood/toolchains/v0.0.23/blood`, atau `$BLOOD_HOME/bin/blood` (override via `BLOOD_BIN`).

## Berikutnya kalau mau jadi app Windows beneran

1. Layer Win32 via Blood FFI (`extern service`): `EnumWindows`, `SetForegroundWindow`, hook keyboard Alt+Tab, tray, DWM blur.
2. UI native pakai `pkg/ui` Blood (bukan DOM), core yang sama persis.
3. Cross-compile target Windows (butuh Clang + MSVC Build Tools).
