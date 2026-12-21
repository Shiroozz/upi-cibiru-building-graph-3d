# Gedung Baru 5 Lantai 3D — Pemodelan Graf & Analisis Ketahanan Jalur Mobilisasi

Proyek **Matematika Diskrit — Aplikasi Pohon (Kelompok 15, Kampus UPI Cibiru)**.

**Judul:**  
*Pemodelan Graf Berbobot dan Analisis Ketahanan Jalur Mobilisasi Gedung Baru 5 Lantai Kampus UPI Cibiru Menggunakan Algoritma Dijkstra (Shortest Path Tree) dan Algoritma Tarjan*

## Anggota Kelompok 15
- Gheysar Vattan Firdaus Dalimunthe (`2607775`)
- Maulana Akbar (`2608319`)
- Muhammad Syafiq Ghazwani (`2603698`)
- Aric Rashad (`2606080`)

## Menjalankan Secara Lokal
```bash
node server.mjs
```
Lalu buka `http://127.0.0.1:5178` di browser.

## Fitur Utama
- **Visualisasi 3D Interaktif (Three.js r186):** Geometri 5 lantai (`35` ruang: 34 kelas + 1 Perpustakaan, `T1–T5`, `TU/TS`, `LU/LS`, `PB/PS`), kompas orientasi **`U / S / B / T`**, mode Exploded View, dan X-Ray graf 3D.
- **Algoritma Dijkstra & SPT:** Pencarian rute tercepat/terpendek asimetris (naik tangga `22s`, turun `14s`, lift tunggu `12s + 3s/lt`).
- **Algoritma Tarjan:** Deteksi otomatis *Articulation Points*, *Bridges*, komponen terhubung, dan ruang terisolasi saat terjadi gangguan.
- **Skenario Siap Presentasi (S1–S5):** Normal (`62s`), Blackout Lt.5 (`118s`), Blackout Perpus (`96s`), Gangguan Ganda R302→R303 (`103s` lewat Lt.4), dan Sayap Terisolasi (`UNREACHABLE`).
- **Deck Presentasi 5 Slide:** `ppt-presentasi-5-slide.html` (navigasi `←`/`→`/`Space`/`1–5`, `H` fokus 3D).
- **Embed & CodePen:** `embed-preview.html` (`?minimal=1`, `?record=1`) dan folder `codepen/` (`1-html.html`, `2-css.css`, `3-js.js`).

## Data Lapangan & Orientasi Denah
- **Skala Petak (`FIELD_MEASUREMENTS` di `graph-engine.js`):** `1 petak = 0,8 m` (Denah Evakuasi Gedung Perkuliahan B, Lt.1–2).
  - Lt.1: pintu utama → koridor `8 petak` (`6,4 m`), koridor ke tangga `13 petak` (`10,4 m`), belok tangga `6 petak` (`4,8 m`), stub tangga `1,5 petak` (`1,2 m`), sisi timur `5 + 5 petak` (`4,0 + 4,0 m`).
  - Lt.2: jarak lurus total **`32 petak` (`25,6 m` = `19 + 13 petak`)**, stub barat `6 petak` (`4,8 m`), belok tangga `5 petak` (`4,0 m`), akses lift `2–5 petak` (`1,6–4,0 m`).
- **Orientasi:** Poster denah evakuasi diputar **90° searah jarum jam** agar selaras dengan model 3D (`B` = sayap pintu utama `PB`, `T` = sayap toilet `T1–T5`, `U` = `TU/LU`, `S` = `TS/LS`).
- **Nama Ruang Asli Lt.1–Lt.2:** Dimuat pada `label` & `realName` di `graph-engine.js`, tampil pada dropdown, tooltip, dan `embed-preview.html`.

## Struktur File Penting
- `index.html`, `main.js`, `graph-engine.js`, `scene-3d.js`, `styles.css`, `server.mjs` — Aplikasi 3D utama
- `embed-preview.html` & `codepen/` — Prototype auto-presentasi & sinkronisasi CodePen/CodeSandbox
- `full-app-standalone.html` — Salinan satu file aplikasi interaktif penuh
- `ppt-presentasi-5-slide.html` & `ppt-5-slide/` — Deck presentasi 5 slide (web, PDF, PPTX)
- `draf-docs-perhitungan-validasi.md`, `ekstrak-laporan-3-gaya.md`, `pdf-laporan/` — Laporan & validasi matematis (`Δ = 0,00`)
