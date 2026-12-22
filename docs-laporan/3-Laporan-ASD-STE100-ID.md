# Laporan Teknis Ringkas (Gaya ASD-STE100 — Bahasa Indonesia)

**Proyek:** Gedung Baru 5 Lantai 3D — Pemodelan Graf Jalur Mobilisasi  
**Kelompok:** 15 (Kampus UPI Cibiru)  
**Tanggal:** 22 Desember 2026  

---

## 1. Tujuan Sistem
Sistem ini memodelkan jalur gerak di Gedung Baru 5 Lantai (Gedung Perkuliahan B) sebagai graf berbobot.  
Sistem menghitung rute terbaik memakai **Algoritma Dijkstra**.  
Sistem mencari titik rawan putus memakai **Algoritma Tarjan**.

## 2. Aturan Data & Orientasi
- **Sumber data utama:** jarak nyata dalam satuan petak keramik.
- **Skala petak:** `1 petak = 0,8 m` (`80 cm`).
- **Rumus jarak:** `jarak (m) = petak × 0,8`.
- **Rumus waktu jalan datar:** `waktu (dtk) = jarak (m) ÷ 1,2`.
- **Asumsi kecepatan jalan:** `1,2 m/dtk`.
- **Asumsi vertikal (terpisah):**
  - Naik tangga: `22 dtk` / `14 m` per lantai.
  - Turun tangga: `14 dtk` / `14 m` per lantai.
  - Lift: tunggu `12 dtk` + jalan `3 dtk/lantai` (`4 m/lantai`).
- **Orientasi gedung (tanpa kompas):**
  - **Utara (`U`):** Pintu Utama (`PU`).
  - **Selatan (`S`):** Zona Toilet (`T1–T5`) & sisi belakang.
  - **Timur (`T`):** Tangga Timur (`TT`) & Lift Timur (`LFT`).
  - **Barat (`B`):** Tangga Barat (`TB`), Lift Barat (`LFB`), & Pintu Samping (`PB`).

## 3. Data Pengukuran Lapangan (Lt.1–Lt.2)
| Lantai | Ruas | Petak | Meter | Estimasi Waktu |
|---|---|---:|---:|---:|
| Lt.1 | Pintu Utama `PU` → koridor tengah | 8,0 | 6,4 m | 5,3 dtk |
| Lt.1 | Koridor tengah → belokan tangga kiri | 13,0 | 10,4 m | 8,7 dtk |
| Lt.1 | Belokan (`6`) + stub tangga kiri (`1,5`) | 7,5 | 6,0 m | 5,0 dtk |
| **Lt.1** | **Total `PU → TT1`** | **28,5** | **22,8 m** | **19,0 dtk** |
| Lt.1 | Stub (`1,5`) + belokan tangga kanan (`5`) | 6,5 | 5,2 m | 4,3 dtk |
| Lt.1 | Belokan → R. Kerjasama Kelembagaan (`R107`) | 5,0 | 4,0 m | 3,3 dtk |
| **Lt.1** | **Total `TB1 → R107`** | **11,5** | **9,2 m** | **7,7 dtk** |
| Lt.2 | Stub tangga kiri (`1,5`) + belokan (`5`) | 6,5 | 5,2 m | 4,3 dtk |
| Lt.2 | Koridor lurus kiri → area lift/toilet | 19,0 | 15,2 m | 12,7 dtk |
| Lt.2 | Koridor lurus tengah → `R207` (Labkom) | 13,0 | 10,4 m | 8,7 dtk |
| **Lt.2** | **Total lurus utama (`R205 → R207`)** | **32,0** | **25,6 m** | **21,3 dtk** |
| Lt.1–5 | Akses lobi lift (`2–5 petak`, tengah `3,5`) | 3,5 | 2,8 m | 2,3 dtk |

*Catatan:* 10 ruas berasal dari pengukuran langsung foto Lt.1–2. 42 ruas lainnya memakai estimasi proporsional bentang lurus `32 petak` (`25,6 m`) dan diberi tanda `~est`.

## 4. Ukuran Graf
- **Kondisi normal:** `62 simpul`, `78 sisi tak berarah`, `180 busur berarah`.
- **Lift mati (blackout):** `52 simpul`, `60 sisi tak berarah`, `120 busur berarah`.
- **Ruang:** 34 kelas + 1 Perpustakaan (`PERPUS`, Lt.4).

## 5. Hasil Uji 5 Skenario
| Skenario | Kondisi | Petak | Jarak | Waktu | AP / Bridge | Status |
|---|---|---:|---:|---:|---:|---|
| S1 | Normal (`PU → R506`) | 42,0 | 49,6 m | 52,0 dtk | 0 / 0 | Aman |
| S2 | Lift mati (`PU → R506`) | 35,0 | 84,0 m | 111,3 dtk | 0 / 0 | Aman (`2,14×`) |
| S3 | Lift mati (`PU → PERPUS`) | 35,0 | 70,0 m | 89,3 dtk | 0 / 0 | Aman (`1,82×`) |
| S4 | Lift mati + 2 blok Lt.3 (`R302 → R303`) | 78,0 | 90,4 m | 88,0 dtk | 6 / 8 | Memutar (`11,0×`) |
| S5 | S4 + Tangga Timur tutup (`R302 → PU`) | — | — | — | 10 / 12 | **Terputus (4 ruang)** |

*Catatan:* S3 di poster (Gangguan Ganda) = S4 di tabel ini.

## 6. Perbedaan Mode Bobot (`R301 → R201`)
- **Mode Waktu Tercepat:** pilih **Tangga Turun** (`13 petak`, `24,4 m`, `22,7 dtk`).
- **Mode Jarak Terpendek:** pilih **Lift Turun** (`20 petak`, `20,0 m`, `28,3 dtk`).

## 7. Prosedur Operasional
1. Jalankan `node server.mjs`.
2. Buka `http://localhost:5178`.
3. Pilih mode **Waktu Tercepat (dtk)** atau **Jarak Terpendek (m)**.
4. Klik koridor di model 3D untuk memblokir atau membuka jalur.
5. Baca panel kanan untuk total jarak (m & petak), estimasi waktu (dtk), dan status Tarjan.
6. Pastikan Tangga Timur (`TT`) dan Tangga Barat (`TB`) selalu bebas hambatan saat darurat.
