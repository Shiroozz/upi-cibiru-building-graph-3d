# Project Handoff — Gedung Baru 5 Lantai 3D (Kelompok 15, UPI Cibiru)

> File ini dibuat agar sesi Antigravity baru di `/home/shiroo/Projects/gedung-5-lantai-3d` langsung memahami konteks penuh proyek tanpa perlu membaca ulang seluruh riwayat chat.

## 1. Ringkasan Proyek
- **Judul (sesuai revisi dosen):** *Pemodelan Graf Berbobot dan Analisis Ketahanan Jalur Mobilisasi Gedung Baru 5 Lantai Kampus UPI Cibiru Menggunakan Algoritma Dijkstra (Shortest Path Tree) dan Algoritma Tarjan*
- **Mata Kuliah / Topik:** Matematika Diskrit — *Aplikasi Pohon* (Kelompok 15)
- **Anggota:**
  - Gheysar Vattan Firdaus Dalimunthe (`2607775`)
  - Maulana Akbar (`2608319`)
  - Muhammad Syafiq Ghazwani (`2603698`)
  - Aric Rashad (`2606080`)
- **Bahasa Komunikasi:** Bahasa Indonesia (singkat, jelas, dengan tautan file `file:///`).

## 2. Aturan & Batasan Penting
1. **TIDAK ADA fitur Wi-Fi / jaringan / pewarnaan graf DSATUR.** Semua sudah dihapus sesuai arahan dosen. Proyek 100% fokus pada **pemodelan graf $G = (V, E, w)$** dan **jalur mobilisasi gedung 5 lantai**.
2. **Jangan hapus `full-app-standalone.html`.** File ini sengaja disimpan sebagai salinan tunggal aplikasi interaktif penuh.
3. **UI & Three.js r186:** Pertahankan gaya **Smoked Frosted Glass × RE-Engine monochrome** (`Barlow Condensed`, `Inter`, `JetBrains Mono`). Gunakan `THREE.Timer`, `three/addons/`, `SRGBColorSpace`, `PCFShadowMap`, dan `ResizeObserver`.
4. **Skenario 4 (S4) Detour:** Rute tercepat S4 melewati **Lantai 4 (`PERPUS`)** = `103s`, bukan Lantai 2 (`111s`), karena `PERPUS` menggabungkan 2 blok barat menjadi lebih sedikit segmen koridor (hemat 8 detik).
5. **Canva Embed:** Canva memblokir iframe WebGL/JS live dari CodeSandbox/CodePen (muncul kartu putih). Solusi untuk Canva: upload MP4 native atau gunakan file PDF/PPTX yang sudah diekspor.

## 3. Peta File di `/home/shiroo/Projects/gedung-5-lantai-3d`
- **Aplikasi 3D Utama**
  - `index.html` — Layout 2 tab: `1. Jalur Mobilisasi & Uji Gangguan` dan `2. Konsep Pemodelan Graf`
  - `graph-engine.js` — Topologi graf 5 lantai sesuai `LANTAI 1.pdf`, Dijkstra asimetris + SPT, Tarjan AP/Bridges/Components, `computeGraphModelStats`
  - `scene-3d.js` — Visualisasi Three.js r186, geometri per lantai (`PERPUS` Lt.4, `R501–R505` Lt.5 Barat, `T1–T5`, `PB`/`PS`), label kode jalan koridor 3D, overlay X-Ray graf 3D
  - `main.js` — Controller UI, simulasi skenario, toggle layer & label
  - `styles.css` — Tema Smoked Frosted Glass × RE-Engine
  - `server.mjs` — Static HTTP server lokal di `127.0.0.1:5178`
- **Prototype Standalone (CodeSandbox / CodePen)**
  - `embed-preview.html` — Prototype presentasi otomatis satu file (`esm.sh/three@0.186.0`), kamera zoomed-out, auto-orbit, 5 skenario mobilisasi (`9.6s/skenario`: renggang → animasi GPS `TubeGeometry` → tahan → nutup), mendukung `?minimal=1` & `?record=1`
  - `full-app-standalone.html` — Salinan satu file aplikasi interaktif penuh (**jangan dihapus**)
  - `codepen/1-html.html`, `codepen/2-css.css`, `codepen/3-js.js` — Tersinkron dari `embed-preview.html`
- **Presentasi 5 Slide (Maks. 5 Halaman)**
  - `ppt-presentasi-5-slide.html` — Deck web interaktif 5 slide dengan gedung Three.js live di kanan (`←`/`→`/`Space`/`1–5`, tombol `S1/S2/S3` di Slide 3, `H` / `Fokus 3D`)
  - `ppt-5-slide/PPT-Progress-Kelompok-15-5-Slide.pdf` (5 halaman, 16:9 HD)
  - `ppt-5-slide/PPT-Progress-Kelompok-15-5-Slide.pptx` (5 slide, 16:9 HD + speaker notes ELI5)
- **Laporan & Export PDF**
  - `ekstrak-laporan-3-gaya.md` — 3 gaya (Formal, ASD-STE100 Bahasa Indonesia, ELI5)
  - `draf-docs-perhitungan-validasi.md` — Draf data perhitungan matematis, tabel relaksasi Dijkstra, bukti `disc[u]`/`low[v]` Tarjan, Handshaking Lemma, validasi silang (`Δ = 0,00`)
  - `pdf-laporan/1-Draf-Data-Perhitungan-Validasi-Formal.pdf` (6 hal)
  - `pdf-laporan/2-Laporan-Teknis-ASD-STE100-Indonesia.pdf` (2 hal)
  - `pdf-laporan/3-Panduan-Presentasi-ELI5-Indonesia.pdf` (2 hal)
- **Aset Lama (Sebelum Revisi)**
  - `preview-gedung-5-lantai.mp4` — **Sudah usang** (direkam sebelum hapus Wi-Fi & update denah 5 lantai). Rekam ulang dari `embed-preview.html?record=1` jika diperlukan.

## 4. Spesifikasi Model & Hasil Terverifikasi (`Δ = 0,00`)
- **Struktur Denah (`LANTAI 1.pdf`, 5 halaman)**
  - Total: **35 ruang** (34 kelas + 1 Perpustakaan), **62 simpul (`|V|`)**, **78 sisi tak berarah (`|E|`)**, **180 busur berarah (`|A|`)**, **52 kode jalan koridor (`K{f}-{U/B/T/S}{no}`)**.
  - Lt.1: 7 kelas (`R101–R107`) + `T1` + pintu masuk `PB` (Barat) & `PS` (Selatan).
  - Lt.2–Lt.3: masing-masing 7 kelas + `T2`, `T3`.
  - Lt.4: `PERPUSTAKAAN` (`PERPUS`, memanjang di barat utara–tengah) + `R401–R402` (barat selatan) + `R403–R405` (timur) + `T4`.
  - Lt.5: 5 kelas barat (`R501–R505`, termasuk ruang tengah `R503`) + 3 kelas timur (`R506–R508`) + `T5`.
- **Bobot (`WEIGHTS` di `graph-engine.js`)**
  - Koridor standar: `10m / 8s` | panjang: `14m / 11s` | pendek: `7m / 6s` | akses lift: `4m / 4s`
  - Tangga naik: `14m / 22s` | turun: `14m / 14s`
  - Lift: tunggu `12s` + `3s/lantai` (`4m/lantai` vertikal)
- **Hasil 5 Skenario**
  - **S1 Normal** (`PB → R506`): `62s / 61m`, `1.00×`, `0 AP / 0 Br`, SPT `61`, `|V|=62, |E|=78, |A|=180`
  - **S2 Blackout** (`PB → R506`): `118s / 93m`, `1.90×`, `0 AP / 0 Br`, SPT `51`, `|V|=52, |E|=60, |A|=120`
  - **S3 Blackout** (`PB → PERPUS`): `96s / 79m` (vs `59s / 57m` normal), `1.63×`, `0 AP / 0 Br`, SPT `51`
  - **S4 Gangguan Ganda** (`R302 → R303`, blackout + blok `K3-B2` & `K3-T2`): `103s / 112m` (vs `11s / 14m` normal), `9.36×`, `6 AP`, `8 Bridges`, SPT `51` (lewat Lt.4 `PERPUS`, hemat 8s dibanding Lt.2)
  - **S5 Sayap Terisolasi** (S4 + tutup Tangga Utara, `R302 → PB`): `UNREACHABLE`, `10 AP`, `12 Bridges`, `2 Komponen`, 4 ruang terisolasi (`R301, R302, R305, R306`), SPT dari `R302` tinggal `4`

## 5. Status Lingkungan & Opsi Tindak Lanjut
- **Lingkungan baru:** Linux (`/home/shiroo/Projects/gedung-5-lantai-3d`). URL CodeSandbox lama user: `https://hcyxdd.csb.app/` (perlu paste manual isi `embed-preview.html` jika ingin update).
- **Percakapan lama (referensi):** `8fde9664-e56c-4763-945f-cb7da080cd49` (berasal dari cwd Windows `/C:/Users/Asus/Desktop`).
- **Tindak lanjut yang mungkin diminta user:**
  1. Rekam ulang `preview-gedung-5-lantai.mp4` dari `embed-preview.html?record=1` (jika user minta video terbaru tanpa Wi-Fi).
  2. Revisi isi `ppt-presentasi-5-slide.html` lalu ekspor ulang PDF/PPTX.
  3. Jalankan `server.mjs` lokal atau deploy aplikasi/deck ke Vercel.
  4. Kalibrasi `WEIGHTS` di `graph-engine.js` jika user membawa data stopwatch/meteran lapangan.
