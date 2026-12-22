# Gedung Baru 5 Lantai 3D — Pemodelan Graf & Analisis Ketahanan Jalur Mobilisasi

Proyek **Matematika Diskrit — Aplikasi Pohon (Kelompok 15, Kampus UPI Cibiru)**.

**Judul:**  
*Pemodelan Graf Berbobot dan Analisis Ketahanan Jalur Mobilisasi Gedung Baru 5 Lantai Kampus UPI Cibiru Menggunakan Algoritma Dijkstra (Shortest Path Tree) dan Algoritma Tarjan*

## Menjalankan Secara Lokal
```bash
node server.mjs
```
Buka:
- Aplikasi 3D Utama: `http://localhost:5178/`
- Auto-Preview (CodeSandbox/CodePen): `http://localhost:5178/embed-preview.html`
- Deck Presentasi 5 Slide: `http://localhost:5178/ppt-presentasi-5-slide.html`

## Fitur Utama
- **Jarak Lapangan sebagai Sumber Kebenaran (`graph-engine.js`):** `TILE_SIZE_M = 0.8` (`1 petak = 80 cm`, foto denah evakuasi Gedung Perkuliahan B Lt.1–2). Waktu koridor datar dihitung otomatis (`distanceM / WALK_SPEED_MPS`, `WALK_SPEED_MPS = 1.2 m/dtk`). Asumsi vertikal terpisah (`VERTICAL_ASSUMPTIONS`: tangga naik `22 dtk`/turun `14 dtk`/`14 m`, lift tunggu `12 dtk + 3 dtk/lt`).
- **Orientasi Geografis Akurat (Tanpa Kompas Rose):** Grup bangunan diputar `-90°` (rotasi murni tanpa mirror, cocok 1:1 dengan poster) terhadap sumbu `+Y` sehingga **Pintu Utama (`PU`) menghadap Utara (`U`, `-Z`)**, Zona Toilet di **Selatan (`S`, `+Z`)**, core Tangga/Lift kanan di **Timur (`T`, `+X`)**, dan core kiri + Pintu Samping (`PB`) di **Barat (`B`, `-X`)**.
- **Toggle Optimasi Dijkstra:** **Waktu Tercepat (estimasi dtk)** vs **Jarak Terpendek (m)** (terbukti divergen pada `R301 → R201`: Tangga `22,7 dtk` vs Lift `20,0 m`).
- **Analisis Ketahanan Tarjan:** *Articulation Points*, *Bridges*, komponen terhubung, dan ruang terisolasi real-time.

## Ringkasan Pengukuran & Validasi S1–S5 (`|V|=62, |E|=78, |A|=180`)
- **`PU → TT1` (Lt.1):** `28,5 petak` = `22,8 m` ≈ `19,0 dtk`
- **`TB1 → R107` (Lt.1):** `11,5 petak` = `9,2 m` ≈ `7,7 dtk`
- **Koridor Lurus Lt.2 (`R205 → R207`):** `32 petak` = `25,6 m` ≈ `21,3 dtk` (`19 + 13 petak`)
- **Akses Lift (`AL`):** rentang `2–5 petak` (`1,6–4,0 m`), titik tengah `3,5 petak` (`2,8 m`)

| Skenario | Kondisi & Rute | Petak | Jarak | Waktu | AP / Br | Status |
|---|---|---:|---:|---:|---:|---|
| **S1 Normal** | `PU → R506` | 42,0 | 49,6 m | 52,0 dtk | 0 / 0 | Aman (`1,00×`) |
| **S2 Blackout** | `PU → R506` (lift mati) | 35,0 | 84,0 m | 111,3 dtk | 0 / 0 | Aman (`2,14×`) |
| **S3 Blackout** | `PU → PERPUS` (lift mati) | 35,0 | 70,0 m | 89,3 dtk | 0 / 0 | Aman (`1,82×`) |
| **S4 Gangguan Ganda** | `R302 → R303` (blok `K3-U2`, `K3-S2`) | 78,0 | 90,4 m | 88,0 dtk | 6 / 8 | Memutar (`11,00×`) |
| **S5 Terisolasi** | `R302 → PU` (+ tutup Tangga Timur `TT`) | ∞ | ∞ | **UNREACHABLE** | 10 / 12 | 2 Komponen (4 ruang) |

## Dokumentasi & PDF (`docs-laporan/` & `pdf-laporan/`)
- `1-Laporan-Formal-ID.pdf` — Laporan Formal (Bahasa Indonesia)
- `2-Formal-Report-EN.pdf` — Formal Report (English)
- `3-Laporan-ASD-STE100-ID.pdf` — Laporan Teknis Ringkas ASD-STE100 (Bahasa Indonesia)
- `4-Report-ASD-STE100-EN.pdf` — Technical Report ASD-STE100 (English)
- `5-Panduan-ELI5-ID-EN.pdf` — Panduan Presentasi ELI5 (ID & EN)
- `6-Cheatsheet-Kode.pdf` — Cheatsheet Kode & Rumus Proyek
- `7-Panduan-Presentasi-Kelompok-ID-EN.pdf` — Naskah presentasi poster untuk kelompok (ID & EN)
- `8-Presentasi-Gheysar-Pustaka-Metode-ID-EN.pdf` — Naskah presentasi Kajian Pustaka & Metode (ID & EN)
