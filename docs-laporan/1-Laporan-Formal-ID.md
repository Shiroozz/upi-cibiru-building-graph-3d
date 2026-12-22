# Laporan Formal — Pemodelan Graf Berbobot dan Analisis Ketahanan Jalur Mobilisasi Gedung Baru 5 Lantai Kampus UPI Cibiru

**Judul Penelitian:**  
*Pemodelan Graf Berbobot dan Analisis Ketahanan Jalur Mobilisasi Gedung Baru 5 Lantai Kampus UPI Cibiru Menggunakan Algoritma Dijkstra (Shortest Path Tree) dan Algoritma Tarjan*

**Mata Kuliah:** Matematika Diskrit — Aplikasi Pohon  
**Kelompok:** 15  
**Program Studi / Kampus:** Kampus UPI di Cibiru  
**Anggota:**
- Gheysar Vattan Firdaus Dalimunthe (`2607775`)
- Maulana Akbar (`2608319`)
- Muhammad Syafiq Ghazwani (`2603698`)
- Aric Rashad (`2606080`)

**Tanggal Finalisasi:** 21 Desember 2026 (revisi 22 Desember 2026)

---

## Abstrak

Penelitian ini memodelkan struktur jalur mobilisasi vertikal dan horizontal pada Gedung Baru 5 Lantai (Gedung Perkuliahan B) Kampus UPI Cibiru sebagai graf berbobot berarah dan tak berarah $G = (V, E, w)$. Berbeda dari model awal yang menggunakan bobot waktu statis, versi akhir menjadikan **jarak fisik hasil pengukuran lapangan** (*tile/petak* keramik dengan skala $1\ \text{petak} = 0{,}8\ \text{m}$) sebagai sumber kebenaran tunggal (*source of truth*). Estimasi waktu tempuh horizontal diturunkan secara deterministik menggunakan asumsi kecepatan berjalan normal mahasiswa $v = 1{,}2\ \text{m/dtk}$, sedangkan perpindahan vertikal dimodelkan melalui parameter estimasi terpisah untuk tangga dan lift. Topologi bangunan terdiri atas $|V| = 62$ simpul, $|E| = 78$ sisi tak berarah, dan $|A| = 180$ busur berarah yang menaungi 35 ruang fungsional (34 kelas dan 1 Perpustakaan). Evaluasi rute dilakukan menggunakan Algoritma Dijkstra (*Shortest Path Tree*) dengan dua mode optimasi (**Waktu Tercepat** dan **Jarak Terpendek**), sementara ketahanan struktural dianalisis menggunakan Algoritma Tarjan (*Articulation Points*, *Bridges*, dan komponen terhubung). Hasil pengujian lima skenario (S1–S5) menunjukkan bahwa gedung memiliki redundansi penuh pada kondisi normal dan pemadaman listrik ($\text{AP} = 0,\ \text{Br} = 0$), mengalami penurunan ketahanan tajam saat dua koridor Lt.3 terblokir ($\text{AP} = 6,\ \text{Br} = 8$, waktu tempuh meningkat $11{,}00\times$), serta terpecah menjadi 2 komponen dengan 4 ruang terisolasi (`R301, R302, R305, R306`) apabila Tangga Timur (`TT`) ikut ditutup.

---

## 1. Pendahuluan & Orientasi Bangunan

Mobilitas harian mahasiswa dan dosen maupun skenario evakuasi darurat di gedung bertingkat memerlukan sistem analisis jalur yang akurat, terukur, dan mampu mendeteksi titik rawan kegagalan tunggal (*single point of failure*). Oleh karena itu, model graf ini dirancang dengan dua prinsip utama:

1. **Data Jarak sebagai Sumber Kebenaran:** Jarak horizontal dicatat langsung dalam satuan petak dari foto denah evakuasi resmi Gedung Perkuliahan B (Lt.1–Lt.2), lalu dikonversi ke meter.
2. **Orientasi Geografis Konsisten:** Pada tampilan 3D, grup bangunan diputar $-90^\circ$ (rotasi murni tanpa cermin) terhadap sumbu vertikal ($+Y$) sehingga posisi dunia mengikuti arah lapangan sebenarnya:
   - **Utara (U, $-Z$):** Sayap depan berisi **Pintu Utama (`PU`)** dan 4 ruang per lantai (Lt.1–3).
   - **Selatan (S, $+Z$):** Sayap belakang berisi **Zona Toilet (`T1–T5`)** dan 3 ruang per lantai.
   - **Timur (T, $+X$):** Core vertikal kanan berisi **Tangga Timur (`TT`)** dan **Lift Timur (`LFT`)**.
   - **Barat (B, $-X$):** Core vertikal kiri berisi **Tangga Barat (`TB`)**, **Lift Barat (`LFB`)**, dan **Pintu Samping (`PB`)** di Lt.1.

Catatan teknis: Laporan ini memakai kode tampilan (`PU`, `PB`, `TT`, `LFT`, `TB`, `LFB`). ID internal di `graph-engine.js` (`PB`, `PS`, `TU`, `LU`, `TS`, `LS`, dengan urutan yang sama) dipertahankan agar konsisten dengan struktur kode dan validasi sebelumnya, namun seluruh label antarmuka dan panduan rute sudah diselaraskan ke arah geografis di atas.

---

## 2. Metodologi & Spesifikasi Bobot Graf

### 2.1 Konstanta Dasar & Sumber Data

| Parameter | Nilai | Keterangan |
|---|---:|---|
| Skala ubin (`TILE_SIZE_M`) | `0,8 m/petak` | Pengukuran langsung denah evakuasi Lt.1–Lt.2 (`1 petak = 80 cm`) |
| Kecepatan jalan normal (`WALK_SPEED_MPS`) | `1,2 m/dtk` | Asumsi kecepatan jalan normal mahasiswa di koridor datar |
| Tangga naik (`stairUpTimeS` / `stairDistM`) | `22,0 dtk` / `14,0 m` | Asumsi estimasi terpisah per lantai |
| Tangga turun (`stairDownTimeS` / `stairDistM`) | `14,0 dtk` / `14,0 m` | Asumsi estimasi terpisah per lantai (asimetris) |
| Lift tunggu (`liftWaitTimeS`) | `12,0 dtk` | Waktu tunggu/naik kabin |
| Lift per lantai (`liftPerFloorTimeS` / `liftPerFloorDistM`) | `3,0 dtk` / `4,0 m` | Waktu dan jarak vertikal per selisih lantai |

Rumus konversi koridor datar:
$$d_e = t_e \times 0{,}8\ \text{m}, \qquad w_{\text{time}}(e) = \frac{d_e}{1{,}2}\ \text{dtk}$$

### 2.2 Rekap Pengukuran Lapangan (`FIELD_MEASUREMENTS`)

| Lantai | Segmen Terukur | Petak | Meter (`× 0,8`) | Estimasi Waktu (`/ 1,2`) | Status Data |
|---|---|---:|---:|---:|---|
| Lt.1 | `PU` → koridor tengah (`K1-U2`) | 8,0 | 6,4 m | 5,33 dtk | Terukur |
| Lt.1 | Koridor tengah → belokan tangga kiri (`K1-U1`) | 13,0 | 10,4 m | 8,67 dtk | Terukur |
| Lt.1 | Belokan (`6`) + stub tangga kiri (`1,5`) (`K1-T1`) | 7,5 | 6,0 m | 5,00 dtk | Terukur |
| **Lt.1** | **Total `PU → TT1`** | **28,5** | **22,8 m** | **19,00 dtk** | **Terukur** |
| Lt.1 | Stub (`1,5`) + belokan sisi tangga kanan (`5`) (`K1-B2`) | 6,5 | 5,2 m | 4,33 dtk | Terukur |
| Lt.1 | Belokan → R. Kerjasama Kelembagaan (`K1-B3`) | 5,0 | 4,0 m | 3,33 dtk | Terukur |
| **Lt.1** | **Total `TB1 → R107`** | **11,5** | **9,2 m** | **7,67 dtk** | **Terukur** |
| Lt.2 | Stub tangga kiri (`1,5`) + belokan ke koridor (`5`) (`K2-T1`, `K2-T2`) | 6,5 | 5,2 m | 4,33 dtk | Terukur |
| Lt.2 | Koridor lurus kiri → tengah area lift/toilet (`K2-S1 + K2-S2`) | 19,0 | 15,2 m | 12,67 dtk | Terukur |
| Lt.2 | Koridor lurus tengah → kanan (`R207` Labkom Bahasa, `K2-S3`) | 13,0 | 10,4 m | 8,67 dtk | Terukur |
| **Lt.2** | **Total Koridor Lurus Utama (`R205 → R207`)** | **32,0** | **25,6 m** | **21,33 dtk** | **Terukur** |
| Lt.2 | Stub barat ke Ruang Kelas kiri (referensi denah) | 6,0 | 4,8 m | 4,00 dtk | Terukur |
| Lt.1–5 | Akses lobi lift (`AL{f}-T` / `AL{f}-B`, rentang `2–5 petak` / `1,6–4,0 m`) | 3,5 (mid) | 2,8 m | 2,33 dtk | Terukur (rentang) |

Dari total 52 ruas koridor horizontal pada gedung 5 lantai, **10 ruas** merupakan data terukur langsung dari foto denah evakuasi Lt.1–Lt.2, sedangkan **42 ruas** lainnya (termasuk seluruh lantai 3–5) menggunakan proporsi simetris bentang lurus $32\ \text{petak} = 25{,}6\ \text{m}$ dan ditandai `isEstimated: true` (`~est` pada antarmuka).

### 2.3 Verifikasi Inventaris Simpul & Handshaking Lemma

Pada kondisi normal:
- **Simpul ($|V| = 62$):** 34 ruang kelas + 1 Perpustakaan (`PERPUS`, Lt.4) + 5 blok toilet (`T1–T5`) + 10 pendaratan tangga (`TT1–TT5`, `TB1–TB5`) + 10 lobi lift (`LFT1–LFT5`, `LFB1–LFB5`) + 2 pintu masuk (`PU`, `PB`).
- **Sisi tak berarah ($|E| = 78$):** 52 koridor cincin + 10 akses lobi lift + 8 ruas tangga + 8 segmen poros lift.
- **Busur berarah ($|A| = 180$):** $(52 + 10 + 8) \times 2 = 140$ busur dua arah + $2 \times (5 \times 4) = 40$ busur lift langsung antar-lantai.
- **Handshaking Lemma:** $\sum_{v \in V} \deg(v) = 156 = 2|E| = 2(78)$, dengan $\delta = 2$, $\Delta = 5$, dan derajat rata-rata $\bar{d} = 2{,}52$.

Pada kondisi *blackout* (lift mati, 10 simpul lift nonaktif):
- $|V| = 52$, $|E| = 60$, $|A| = 120$, $\sum \deg(v) = 120 = 2(60)$, $\bar{d} = 2{,}31$.

---

## 3. Algoritma yang Digunakan

1. **Algoritma Dijkstra (*Shortest Path Tree*):** Kompleksitas teoretis $O((|V|+|A|)\log|V|)$ dengan *priority queue*. Implementasi proyek memakai seleksi linear, yaitu $O(|V|^2+|A|)$. Mendukung dua fungsi bobot non-negatif:
   - `metric = 'time'`: meminimalkan total estimasi waktu $w_{\text{time}}(e)$ (dtk).
   - `metric = 'distance'`: meminimalkan total jarak fisik $d_e$ (m).
   Keluarannya mencakup `totalTiles`, `totalDistanceM`, `totalTimeS`, serta rincian langkah segmen (`steps`).
2. **Algoritma Tarjan (DFS):** Kompleksitas $O(|V|+|E|)$ menggunakan waktu kunjungan `disc[u]` dan nilai terendah `low[u]`:
   - *Articulation Point* ($u$): $u$ adalah root dengan $\ge 2$ anak DFS, atau memiliki anak $v$ dengan $\text{low}[v] \ge \text{disc}[u]$.
   - *Bridge* $(u, v)$: $\text{low}[v] > \text{disc}[u]$.

---

## 4. Hasil Evaluasi Lima Skenario (S1–S5)

| Skenario | Kondisi & Rute | $|V|/|E|/|A|$ | Petak (Horiz.) | Jarak Total (m) | Estimasi Waktu (dtk) | Rasio Detour | SPT | AP / Br | Komponen |
|---|---|---|---:|---:|---:|---|---:|---:|---:|
| **S1 Normal** | `PU → R506`, semua aktif | 62 / 78 / 180 | 42,0 | 49,6 m | 52,0 dtk | 1,00× / 1,00× | 61 | 0 / 0 | 1 |
| **S2 Blackout** | `PU → R506`, lift mati | 52 / 60 / 120 | 35,0 | 84,0 m | 111,3 dtk | 2,14× wkt / 1,69× jrk | 51 | 0 / 0 | 1 |
| **S3 Blackout** | `PU → PERPUS`, lift mati | 52 / 60 / 120 | 35,0 | 70,0 m | 89,3 dtk | 1,82× wkt / 1,54× jrk | 51 | 0 / 0 | 1 |
| **S4 Gangguan Ganda** | `R302 → R303`, lift mati + blok `K3-U2`, `K3-S2` | 52 / 58 / 116 | 78,0 | 90,4 m | 88,0 dtk | 11,00× wkt / 9,42× jrk | 51 | 6 / 8 | 1 |
| **S5 Terisolasi** | `R302 → PU`, S4 + tutup Tangga Timur (`TT`) | 52 / 54 / 108 | ∞ | ∞ | **UNREACHABLE** | — | 4 | 10 / 12 | **2** |

**Penomoran poster:** poster memuat tiga skenario. S1 dan S2 poster sama dengan S1 dan S2 laporan, sedangkan **S3 poster (Gangguan Ganda) = S4 laporan**.

Catatan pembanding normal:
- **S3 (`PU → PERPUS`, normal):** `42,0 petak | 45,6 m | 49,0 dtk`.
- **S4 (`R302 → R303`, normal):** `12,0 petak | 9,6 m | 8,0 dtk`.

### 4.1 Rincian Langkah Rute Utama: `PU → R506` (S1 Normal)

| Kode | Ruas (`dari → ke`) | Jenis | Petak | Jarak (m) | Estimasi (dtk) | Status |
|---|---|---|---:|---:|---:|---|
| `K1-U2` | `PU → R102` | koridor | 8,0 | 6,4 | 5,33 | Terukur |
| `K1-U1` | `R102 → R101` | koridor | 13,0 | 10,4 | 8,67 | Terukur |
| `K1-T1` | `R101 → TT1` | koridor | 7,5 | 6,0 | 5,00 | Terukur |
| `AL1-T` | `TT1 → LFT1` | akses lift | 3,5 | 2,8 | 2,33 | Terukur (`2–5 petak`) |
| `LFT(1↑5)` | `LFT1 → LFT5` | lift naik | — | 16,0 | 24,00 | Estimasi |
| `AL5-T` | `LFT5 → TT5` | akses lift | 3,5 | 2,8 | 2,33 | Terukur (`2–5 petak`) |
| `K5-T2` | `TT5 → R506` | koridor | 6,5 | 5,2 | 4,33 | Estimasi |
| **Total** | **`PU → R506`** | | **42,0** | **49,6 m** | **52,00 dtk** | |

### 4.2 Analisis Perubahan pada S4 Setelah Kalibrasi Lapangan

Pada model sebelum kalibrasi, S4 (`R302 → R303`) tampak lebih cepat melalui Lt.4 (`103 s`) karena bobot koridor lama ditetapkan berbeda secara arbitrer. Setelah seluruh lantai dinormalisasi ke bentang lurus hasil pengukuran lapangan Lt.2 (**`32 petak = 25,6 m`**), lintasan memutar via **Lt.2** dan **Lt.4** memiliki panjang dan waktu yang tepat sama:
- Total segmen horizontal: $10 + 6{,}5 + 6{,}5 + 32 + 6{,}5 + 6{,}5 + 10 = 78\ \text{petak} = 62{,}4\ \text{m}\ (52{,}0\ \text{dtk})$.
- Total vertikal tangga: turun $14\ \text{m}\ (14\ \text{dtk})$ + naik $14\ \text{m}\ (22\ \text{dtk}) = 28\ \text{m}\ (36{,}0\ \text{dtk})$.
- **Total S4:** `78 petak | 90,4 m | 88,0 dtk`. Algoritma memilih lintasan Lt.2 secara deterministik sesuai urutan relaksasi simpul.

### 4.3 Bukti Divergensi Mode Optimasi (`R301 → R201`)

| Mode Bobot | Rute Optimal | Petak | Jarak (m) | Estimasi (dtk) | Alasan Matematis |
|---|---|---:|---:|---:|---|
| `time` (Waktu Tercepat) | `R301 → TT3 → TT2 → R201` | 13,0 | 24,4 m | **22,67 dtk** | Tangga turun (`14 s`) lebih cepat daripada tunggu + naik lift (`19,67 s`) |
| `distance` (Jarak Terpendek) | `R301 → TT3 → LFT3 → LFT2 → TT2 → R201` | 20,0 | **20,0 m** | 28,33 dtk | Poros lift (`4 m`) + 2 akses (`5,6 m`) = `9,6 m` < tangga (`14,0 m`) |

---

## 5. Kesimpulan

1. Pemisahan antara **jarak lapangan terukur** (`1 petak = 0,8 m`) dan **estimasi waktu** (`1,2 m/dtk` + asumsi vertikal) menghasilkan model yang transparan, dapat diaudit, dan mudah dikalibrasi ulang tanpa merusak struktur graf.
2. Rotasi orientasi bangunan $-90^\circ$ menempatkan **Pintu Utama (`PU`) menghadap Utara (`U`)**, selaras dengan kondisi lapangan Gedung Perkuliahan B Kampus UPI Cibiru.
3. Redundansi cincin koridor dan dua *core* vertikal menjaga gedung tetap 2-terhubung hingga tingkat pemadaman listrik penuh (S2–S3), tetapi blokir ganda di Lt.3 memicu 6 *articulation points* (`R301, R304, R305, R307, TB3, TT3`) dan 8 *bridges* kritis.
4. Penutupan Tangga Timur (`TT`) pada kondisi S4 (menjadi S5) memutus jaringan menjadi 2 komponen dan mengisolasi 4 ruang (`R301, R302, R305, R306`), menegaskan bahwa pemeliharaan akses tangga vertikal bebas hambatan merupakan prioritas utama keselamatan gedung.
