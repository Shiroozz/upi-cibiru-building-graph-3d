# Project Handoff — Gedung Baru 5 Lantai 3D (Kelompok 15, UPI Cibiru)

> File ini dibuat agar sesi Antigravity baru di `/home/shiroo/Projects/gedung-5-lantai-3d` langsung memahami konteks penuh proyek tanpa perlu membaca ulang seluruh riwayat chat.

> **Diperbarui 22 Desember 2026.** Angka di bawah diverifikasi dengan menjalankan `graph-engine.js`. Jika berbeda, kode yang benar.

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
4. **Skenario 4 (S4) Detour:** Memutar lewat Lt.2 dan Lt.4 bernilai **sama** (`88,0 dtk / 90,4 m`). Program memilih Lt.2 karena urutan relaksasi. Klaim lama "Lt.4 lebih hemat 8 detik" tidak berlaku lagi.
5. **Canva Embed:** Canva memblokir iframe WebGL/JS live dari CodeSandbox/CodePen (muncul kartu putih). Solusi untuk Canva: upload MP4 native atau gunakan file PDF/PPTX yang sudah diekspor.

6. **Kode tampilan vs ID internal:** `PU`=`PB`, `PB`=`PS`, `TT`=`TU`, `TB`=`TS`, `LFT`=`LU`, `LFB`=`LS` (tampilan = ID di `graph-engine.js`). Awas: `PB` di tampilan (Pintu Samping, Barat) berbeda dengan ID `PB` (Pintu Utama, Utara).
7. **Penomoran poster:** poster hanya punya 3 skenario. **S3 poster (Gangguan Ganda) = S4 aplikasi/laporan.**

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
  - PDF/PPTX bertanggal 7 Des, **sebelum** kalibrasi bobot 21 Des. Belum diekspor ulang.
- **Laporan (`docs-laporan/*.md` = sumber, `pdf-laporan/*.pdf` = hasil)**
  - `1-Laporan-Formal-ID`, `2-Formal-Report-EN` — laporan formal
  - `3-Laporan-ASD-STE100-ID`, `4-Report-ASD-STE100-EN` — laporan teknis ringkas
  - `5-Panduan-ELI5-ID-EN` — penjelasan paling mudah
  - `6-Cheatsheet-Kode` — referensi kode
  - `7-Panduan-Presentasi-Kelompok-ID-EN` — naskah poster lengkap untuk kelompok (Inggris + arti, 3 gaya, tanya-jawab)
  - `8-Presentasi-Gheysar-Pustaka-Metode-ID-EN` — naskah khusus Gheysar (Kajian Pustaka & Metode)
- **Draf Laporan**
  - `draf-docs-perhitungan-validasi.md` → `pdf-laporan/1-Draf-Data-Perhitungan-Validasi-Formal.pdf`
  - `ekstrak-laporan-3-gaya.md` → Bagian 2: `pdf-laporan/2-Laporan-Teknis-ASD-STE100-Indonesia.pdf`, Bagian 3: `pdf-laporan/3-Panduan-Presentasi-ELI5-Indonesia.pdf`
- **Aset Lama (Sebelum Revisi)**
  - `preview-gedung-5-lantai.mp4` — **Sudah usang** (direkam sebelum hapus Wi-Fi & update denah 5 lantai). Rekam ulang dari `embed-preview.html?record=1` jika diperlukan.

## 4. Spesifikasi Model & Hasil Terverifikasi (`Δ = 0,00`)
- **Struktur Denah (`LANTAI 1.pdf`, 5 halaman)**
  - Total: **35 ruang** (34 kelas + 1 Perpustakaan), **62 simpul (`|V|`)**, **78 sisi tak berarah (`|E|`)**, **180 busur berarah (`|A|`)**, **52 kode jalan koridor (`K{f}-{U/B/T/S}{no}`)**.
  - Lt.1: 7 kelas (`R101–R107`) + `T1` + pintu masuk `PU` (Utara) & `PB` (Barat).
  - Lt.2–Lt.3: masing-masing 7 kelas + `T2`, `T3`.
  - Lt.4: `PERPUSTAKAAN` (`PERPUS`, memanjang di sisi utara, timur–tengah) + `R401–R402` (sisi utara, barat) + `R403–R405` (sisi selatan) + `T4`.
  - Lt.5: 5 kelas sisi utara (`R501–R505`, termasuk ruang tengah `R503`) + 3 kelas sisi selatan (`R506–R508`) + `T5`.
- **Bobot (`graph-engine.js`)**
  - Koridor: `1 petak = 0,8 m`, kecepatan jalan `1,2 m/dtk`. 10 dari 52 ruas terukur (Lt.1–2), 42 ruas estimasi proporsional
  - Akses lift: `2,8 m / 2,33 dtk` (3,5 petak)
  - Asumsi vertikal: tangga naik `14 m / 22 dtk`, turun `14 m / 14 dtk`; lift tunggu `12 dtk` + `3 dtk/lantai` (`4 m/lantai`)
- **Mode Dijkstra:** `time` (tercepat) atau `distance` (terpendek). Implementasi seleksi linear `O(V² + A)`, bukan *priority queue*
- **Hasil 5 Skenario (mode `time`, kode tampilan)**
  - **S1 Normal** (`PU → R506`): `52,00 dtk / 49,6 m`, `1,00×`, `0 AP / 0 Br`, SPT `61`, 62/78/180
  - **S2 Blackout** (`PU → R506`): `111,33 dtk / 84,0 m`, `2,14×`, `0 AP / 0 Br`, SPT `51`, 52/60/120
  - **S3 Blackout** (`PU → PERPUS`): `89,33 dtk / 70,0 m` (normal `49,00 dtk / 45,6 m`), `1,82×`, `0 AP / 0 Br`, SPT `51`
  - **S4 Gangguan Ganda** (`R302 → R303`, blackout + blok `K3-U2` & `K3-S2`): `88,00 dtk / 90,4 m` (normal `8,00 dtk / 9,6 m`), `11,00×`, `6 AP`, `8 Bridges`, SPT `51`, 52/58/116
  - **S5 Sayap Terisolasi** (S4 + tutup Tangga Timur `TT`, `R302 → PU`): `UNREACHABLE`, `10 AP`, `12 Bridges`, `2 komponen`, 4 ruang terisolasi (`R301, R302, R305, R306`), SPT `4`, 52/54/108

## 5. Status Lingkungan & Opsi Tindak Lanjut
- **Lingkungan baru:** Linux (`/home/shiroo/Projects/gedung-5-lantai-3d`). URL CodeSandbox lama user: `https://hcyxdd.csb.app/` (perlu paste manual isi `embed-preview.html` jika ingin update).
- **Percakapan lama (referensi):** `8fde9664-e56c-4763-945f-cb7da080cd49` (berasal dari cwd Windows `/C:/Users/Asus/Desktop`).
- **Tindak lanjut yang mungkin diminta user:**
  1. Rekam ulang `preview-gedung-5-lantai.mp4` dari `embed-preview.html?record=1` (jika user minta video terbaru tanpa Wi-Fi).
  2. Revisi isi `ppt-presentasi-5-slide.html` lalu ekspor ulang PDF/PPTX.
  3. Jalankan `server.mjs` lokal atau deploy aplikasi/deck ke Vercel.
  4. Kalibrasi `FIELD_MEASUREMENTS` dan `VERTICAL_ASSUMPTIONS` di `graph-engine.js` jika ada data stopwatch/meteran lapangan.
