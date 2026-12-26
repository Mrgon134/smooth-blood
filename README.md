# Smooth — Blood edition

Konsep Smooth (bar, home panel, Start, window switcher buat Windows, aslinya
Rust ~3 MB) dibikin ulang pakai **Blood lang**, targetnya lebih enteng dan
tampilan lebih bagus. Ini prototipe web demo + core Blood beneran, bukan
pengganti shell Windows (itu butuh layer Win32 FFI, langkah berikutnya).

## Yang beneran Blood, bukan JS pura-pura

`blood/main.blood` — semua logika shell, integer milli-math, nol alokasi di
export, 7 test lolos (`blood test`, `blood check`, `blood lint` bersih):

- `smooth_ease` / `smooth_ease_back` — animasi panel & jendela (overshoot)
- `smooth_switcher_step` — Alt+Tab, wrap, skip window minimized
- `smooth_mru_touch` / `smooth_mru_get` — urutan MRU dipacking 4 bit/slot
- `smooth_search_score` — fuzzy search Start ("smo" → Smooth)
- `smooth_snap_zone` — drag ke tepi/kiri/kanan/atas/sudut
- `smooth_tile` — tiling 1/2/3/grid, rect dipacking ke u64
- `smooth_pill_width` — lebar floating bar

Core yang sama di-compile dua arah:

| Build | Ukuran |
|---|---|
| WASM cdylib (`web/smooth.wasm`) | 4.724 B (gzip 2.370 B) |
| Native Linux (`smooth-native`, --opt z) | 90.816 B |
| Web demo satu file (`web/index.html`, WASM embedded) | 34.699 B (gzip 13.110 B) |
| Smooth asli (klaim post X) | ~3 MB |

## Demo web

Buka `web/index.html` (atau serve folder `web/`). Isinya:

- **Bar** melayang glass: logo 4-tile (Start), dock app + indikator jalan,
  tombol tile, tombol switcher, workspace 1–3, jam → home panel
- **Start**: search fuzzy Blood, pinned grid, terakhir dibuka (MRU Blood)
- **Home panel**: jam/tanggal asli, widget Jakarta (demo), performa
  (FPS asli, ukuran core), now playing
- **Window switcher**: Alt+Tab / Shift+Alt+Tab, lepas Alt buat fokus,
  urutan MRU dari Blood
- **Jendela**: drag, snap preview ke tepi (Blood), minimize/maximize/close,
  tile semua (Blood), workspace terpisah, animasi ease-back Blood
- Wallpaper waves ungu animasi (canvas setengah resolusi, cap 30fps)

Catatan jujur: FPS di screenshot headless VM ini rendah (software rendering,
backdrop-blur berat) — bukan ukuran HP/desktop asli. Ukuran payload di atas
yang terverifikasi; kelancaran di iPhone bowo belum dites.

## Build ulang

```sh
./build.sh          # blood test/check/lint + WASM + assemble index.html
node shot.mjs       # screenshot verifikasi (Playwright lokal)
```

Blood 0.0.22 dari `~/workspace/tools/blood-home` (override via `BLOOD_HOME`).
Template shell ada di `web/index.template.txt`; `build.py` embed WASM
base64 jadi satu file `web/index.html` yang bisa dibuka offline.

## Berikutnya kalau mau jadi app Windows beneran

1. Layer Win32 via Blood FFI (`extern service`): `EnumWindows`,
   `SetForegroundWindow`, hook keyboard Alt+Tab, tray, DWM blur.
2. UI native pakai `pkg/ui` Blood (bukan DOM), core yang sama persis.
3. Cross-compile target Windows (Blood Windows masih eksperimental di 0.x,
   butuh Clang + MSVC Build Tools) — belum dicoba di VM Linux ini.
