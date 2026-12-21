# DRAF DOKUMEN DATA — INTI PERHITUNGAN MATEMATIS, VALIDASI KOMPUTASI, DAN HASIL AKHIR SEMENTARA

**Judul Proyek:** Pemodelan Graf Berbobot dan Analisis Ketahanan Jalur Mobilisasi Gedung Baru 5 Lantai Kampus UPI Cibiru Menggunakan Algoritma Dijkstra (*Shortest Path Tree*) dan Algoritma Tarjan  
**Kelompok:** 15 — Mata Kuliah Matematika Diskrit (Topik: **Aplikasi Pohon**)  
**Anggota:** Gheysar Vattan Firdaus Dalimunthe (`2607775`), Maulana Akbar (`2608319`), Muhammad Syafiq Ghazwani (`2603698`), Aric Rashad (`2606080`)  
**Status Dokumen:** Draf Kerja & Lampiran Data Sementara (Siap Salin ke Google Docs / Word)  
**Prototype Visualisasi 3D:** `https://hcyxdd.csb.app/` (basis mesin komputasi [graph-engine.js](file:///C:/Users/Asus/Desktop/Coding/gedung-5-lantai-3d/graph-engine.js))

---

## BAGIAN A — INTI PERHITUNGAN MATEMATIS

### A.1 Formulasi Model Graf dan Invarians Struktural
Topologi fisik Gedung Baru 5 Lantai UPI Cibiru (sesuai denah 5 lantai [LANTAI 1.pdf](file:///C:/Users/Asus/Downloads/LANTAI%201.pdf)) dimodelkan dalam dua representasi matematis yang saling melengkapi:
1. **Graf Berbobot Berarah** $G_D = (V, A, w)$ untuk optimasi rute mobilisasi dan pembentukan **Pohon Jalur Terpendek (*Shortest Path Tree* / SPT)** menggunakan Algoritma Dijkstra.
2. **Graf Tak Berarah** $G_U = (V, E)$ untuk analisis ketahanan konektivitas (*Articulation Points*, *Bridges*, dan *Connected Components*) menggunakan Algoritma Tarjan.

#### 1. Kardinalitas Himpunan Simpul ($V$)
Pada kondisi operasional normal, himpunan simpul $V$ berjumlah $|V| = 62$ simpul yang terbagi ke dalam 6 partisi lokasi:

$$|V| = |V_{\text{kelas}}| + |V_{\text{perpus}}| + |V_{\text{toilet}}| + |V_{\text{tangga}}| + |V_{\text{lift}}| + |V_{\text{pintu}}| = 34 + 1 + 5 + 10 + 10 + 2 = 62$$

- **Lantai 1 (7 kelas + 2 pintu):** `R101–R107`, `T1`, `TU1`, `LU1`, `TS1`, `LS1`, `PB` (Pintu Barat), `PS` (Pintu Selatan).
- **Lantai 2 & 3 (masing-masing 7 kelas):** `R201–R207`, `R301–R307`, `T2–T3`, core `TU/LU/TS/LS`.
- **Lantai 4 (1 Perpustakaan + 5 kelas):** `PERPUS` (blok besar Barat Utara–Tengah), `R401–R405`, `T4`, core `TU4/LU4/TS4/LS4`.
- **Lantai 5 (8 kelas; 5 Barat + 3 Timur):** `R501–R508` (termasuk ruang tengah `R503`), `T5`, core `TU5/LU5/TS5/LS5`.

#### 2. Kardinalitas Himpunan Sisi Fisik ($E$) dan Busur Berarah ($A$)
- **Sisi fisik tak berarah ($G_U$):**
  $$|E| = |E_{\text{koridor}}| + |E_{\text{akses\_lift}}| + |E_{\text{tangga}}| + |E_{\text{poros\_lift}}| = 52 + 10 + 8 + 8 = 78$$
- **Busur berarah ($G_D$):**
  - Koridor dua arah: $52 \times 2 = 104$ busur (berkode nama jalan `K{lt}-{U/B/T/S}{no}`).
  - Akses lobi lift dua arah: $10 \times 2 = 20$ busur (`AL{lt}-U`, `AL{lt}-S`).
  - Tangga vertikal asimetris: $8 \times 2 = 16$ busur (`TGU`, `TGS`).
  - Lift langsung multi-lantai (2 poros $\times$ permutasi pasangan lantai $P(5,2) = 5 \times 4 = 20$): $2 \times 20 = 40$ busur (`LFU`, `LFS`).
  $$|A| = 104 + 20 + 16 + 40 = 180 \text{ busur berarah}$$

#### 3. Pembuktian Handshaking Lemma dan Teorema Pohon SPT
- **Handshaking Lemma pada $G_U$ (Normal):**
  $$\sum_{v \in V} \deg(v) = 2|E| = 2(78) = 156 \implies \bar{d}(G_U) = \frac{156}{62} \approx 2{,}52 \quad (\delta = 2,\ \Delta = 5)$$
- **Teorema Pohon (Aplikasi Pohon — Shortest Path Tree):**
  Setiap pohon $T$ dengan $n$ simpul memiliki tepat $n - 1$ sisi dan bebas siklus. Pada kondisi normal ($n = 62$ simpul terjangkau dari `PB`), Pohon SPT hasil Dijkstra memiliki tepat:
  $$|E(T_{\text{SPT}})| = |V_{\text{terjangkau}}| - 1 = 62 - 1 = 61 \text{ sisi}$$

---

### A.2 Fungsi Bobot Matematis $w(e)$
Setiap busur $e = (u, v) \in A$ memiliki bobot waktu $w_t(u, v)$ (detik) dan jarak $w_d(u, v)$ (meter) dengan asumsi kecepatan berjalan rata-rata $v_{\text{jalan}} \approx 1{,}25\text{ m/s}$:

| Kode / Jenis Ruas | Rumus / Nilai Bobot Waktu $w_t(e)$ | Jarak $w_d(e)$ | Sifat Bobot |
| :--- | :---: | :---: | :--- |
| Koridor pendek (`K1-B2/B3`, `K1-S2/S3`, `K5-B1..B4`) | $5\text{–}6\text{ dtk}$ | $6\text{–}7\text{ m}$ | Simetris |
| Koridor standar (`K*-U*`, `K*-B1/B3/B4`, `K*-T1`, `K*-S*`) | $8\text{ dtk}$ | $10\text{ m}$ | Simetris |
| Koridor panjang (`K2/3-B2`, `K4-B1`, `K*-T2/T3`) | $11\text{ dtk}$ | $14\text{ m}$ | Simetris |
| Akses lobi lift (`AL{lt}-U/S`) | $4\text{ dtk}$ | $4\text{ m}$ | Simetris |
| Tangga naik ($f \to f+1$) | **$22\text{ dtk}$** | $14\text{ m}$ | **Asimetris** ($w_{\text{naik}} \neq w_{\text{turun}}$) |
| Tangga turun ($f+1 \to f$) | **$14\text{ dtk}$** | $14\text{ m}$ | **Asimetris** |
| Lift langsung ($f \to g,\ f \neq g$) | **$12 + 3 \cdot |g - f|\text{ dtk}$** | $4 \cdot |g - f|\text{ m}$ | Waktu tunggu $12\text{ dtk}$ + $3\text{ dtk/lt}$ |

---

### A.3 Perhitungan Manual Step-by-Step Algoritma Dijkstra
Persamaan relaksasi Dijkstra untuk setiap busur $(u, v) \in A$:
$$d[v] = \min\big(d[v],\ d[u] + w_t(u, v)\big)$$

#### Contoh Perhitungan 1 — Skenario S1 (Normal: `PB` Lantai 1 $\to$ `R506` Lantai 5)
Inisialisasi: $d[\text{PB}] = 0\text{ dtk}$, simpul lain $= \infty$.

| Langkah | Busur $(u \to v)$ | Kode Jalan | Bobot $w_t$ | Bobot $w_d$ | Operasi Relaksasi $d[u] + w_t$ | Akumulasi Jarak |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: |
| 1 | `PB → R102` | `K1-B2` | 6 dtk | 7 m | $0 + 6 = 6\text{ dtk}$ | 7 m |
| 2 | `R102 → R101` | `K1-B1` | 8 dtk | 10 m | $6 + 8 = 14\text{ dtk}$ | 17 m |
| 3 | `R101 → TU1` | `K1-U1` | 8 dtk | 10 m | $14 + 8 = 22\text{ dtk}$ | 27 m |
| 4 | `TU1 → LU1` | `AL1-U` | 4 dtk | 4 m | $22 + 4 = 26\text{ dtk}$ | 31 m |
| 5 | `LU1 → LU5` | `LFU(1↑5)` | $12 + 3(4) = 24\text{ dtk}$ | $4(4) = 16\text{ m}$ | $26 + 24 = 50\text{ dtk}$ | 47 m |
| 6 | `LU5 → TU5` | `AL5-U` | 4 dtk | 4 m | $50 + 4 = 54\text{ dtk}$ | 51 m |
| 7 | `TU5 → R506` | `K5-U2` | 8 dtk | 10 m | $54 + 8 = \mathbf{62\text{ dtk}}$ | **61 m** |

- **Uji perbandingan terhadap jalur alternatif tangga (S2 — Mati Listrik):**
  Pada simpul `TU1` ($22\text{ dtk}$), jika memakai Tangga Utara 4 lantai (`TU1 → TU2 → TU3 → TU4 → TU5`), biaya vertikal menjadi $4 \times 22 = 88\text{ dtk}$, sehingga total waktu mencapai $22 + 88 + 8 = \mathbf{118\text{ dtk}}$ ($93\text{ m}$). Karena $62\text{ dtk} < 118\text{ dtk}$, Dijkstra secara deterministik memilih jalur Lift Utara pada S1, dan rasio keterlambatan mati listrik adalah:
  $$\rho_{\text{S2}} = \frac{118}{62} = 1{,}903 \approx \mathbf{1{,}90\times}$$

#### Contoh Perhitungan 2 — Skenario S4 (Gangguan Ganda: `R302 → R303` saat Lift Mati + Blokir `K3-B2` & `K3-T2`)
- **Kondisi normal (`K3-B2` terbuka):** Langsung 1 ruas `R302 → R303` $= \mathbf{11\text{ dtk}}$ ($14\text{ m}$).
- **Kondisi gangguan ganda:** Koridor cincin Lt.3 terputus pada sisi Barat (`K3-B2`) dan Timur (`K3-T2`). Terdapat dua kandidat rute memutar lintas lantai:
  1. **Kandidat A — Memutar naik melalui Lantai 4 (`PERPUS`):**
     | Langkah | Busur $(u \to v)$ | Kode Jalan | $w_t$ | $w_d$ | Akumulasi $d[v]$ |
     | :---: | :--- | :--- | :---: | :---: | :---: |
     | 1–2 | `R302 → R301 → TU3` | `K3-B1 → K3-U1` | $8+8$ | $20\text{ m}$ | $16\text{ dtk}$ |
     | 3 | `TU3 → TU4` (naik) | `TGU(3↑4)` | $22$ | $14\text{ m}$ | $38\text{ dtk}$ |
     | 4–7 | `TU4 → PERPUS → R401 → R402 → TS4` | `K4-U1 → K4-B1 → K4-B2 → K4-S1` | $8+11+8+8$ | $44\text{ m}$ | $73\text{ dtk}$ |
     | 8 | `TS4 → TS3` (turun) | `TGS(4↓3)` | $14$ | $14\text{ m}$ | $87\text{ dtk}$ |
     | 9–10 | `TS3 → R304 → R303` | `K3-S1 → K3-B3` | $8+8$ | $20\text{ m}$ | **103 dtk (112 m)** |
  2. **Kandidat B — Memutar turun melalui Lantai 2:**
     - Biaya vertikal identik: turun `TGU(3↓2)` ($14\text{ dtk}$) + naik `TGS(2↑3)` ($22\text{ dtk}$) $= 36\text{ dtk}$.
     - Namun koridor Barat Lantai 2 memiliki **3 segmen** (`K2-B1 + K2-B2 + K2-B3` $= 8 + 11 + 8 = 27\text{ dtk}$), sedangkan Lantai 4 hanya **2 segmen** (`K4-B1 + K4-B2` $= 11 + 8 = 19\text{ dtk}$) karena `PERPUS` menggabungkan 2 bentang ruang.
     - Total Kandidat B $= 16 + 14 + (8 + 27 + 8) + 22 + 16 = \mathbf{111\text{ dtk}}$.
  3. **Keputusan Optimal Dijkstra:** $\min(103,\ 111) = \mathbf{103\text{ dtk}}$ (memutar melalui Lantai 4, **lebih hemat 8 detik**), dengan rasio keterlambatan:
     $$\rho_{\text{S4}} = \frac{103}{11} = 9{,}363 \approx \mathbf{9{,}36\times}$$

---

### A.4 Perhitungan Manual Algoritma Tarjan (*DFS Low-Link*)
Pada graf tak berarah $G_U$, Algoritma Tarjan menghitung waktu kunjungan $\text{disc}[u]$ dan nilai tautan-rendah $\text{low}[u]$:
- Sisi pohon $(u, v)$ adalah **Jembatan Kritis (*Bridge*)** $\iff \text{low}[v] > \text{disc}[u]$.
- Simpul bukan akar $u$ adalah **Titik Rawan (*Articulation Point* / AP)** $\iff \exists\text{ anak } v$ dengan $\text{low}[v] \ge \text{disc}[u]$.

#### Pembuktian Tarjan pada Skenario S4 (Blokir `K3-B2` & `K3-T2`, Lift Mati)
Pemutusan koridor cincin Lt.3 mengubah sayap Utara dan Selatan Lt.3 menjadi cabang buntu (*tree branches*) yang tidak lagi memiliki *back-edge* menuju bagian gedung lain:

| Jenis Temuan | Simbol / Ruas | Nilai $\text{disc}[u]$ | Nilai $\text{low}[v]$ | Kondisi Matematis Tarjan | Status |
| :--- | :--- | :---: | :---: | :--- | :--- |
| **Bridge 1** | `K3-U1` (`TU3 – R301`) | $\text{disc}[\text{TU3}] = 22$ | $\text{low}[\text{R301}] = 23$ | $23 > 22$ (Terpenuhi) | Jembatan Kritis |
| **Bridge 2** | `K3-B1` (`R301 – R302`) | $\text{disc}[\text{R301}] = 23$ | $\text{low}[\text{R302}] = 24$ | $24 > 23$ (Terpenuhi) | Jembatan Kritis |
| **Bridge 3** | `K3-U2` (`TU3 – R305`) | $\text{disc}[\text{TU3}] = 22$ | $\text{low}[\text{R305}] = 25$ | $25 > 22$ (Terpenuhi) | Jembatan Kritis |
| **Bridge 4** | `K3-T1` (`R305 – R306`) | $\text{disc}[\text{R305}] = 25$ | $\text{low}[\text{R306}] = 26$ | $26 > 25$ (Terpenuhi) | Jembatan Kritis |
| **Bridge 5** | `K3-S1` (`TS3 – R304`) | $\text{disc}[\text{TS3}] = 36$ | $\text{low}[\text{R304}] = 37$ | $37 > 36$ (Terpenuhi) | Jembatan Kritis |
| **Bridge 6** | `K3-B3` (`R304 – R303`) | $\text{disc}[\text{R304}] = 37$ | $\text{low}[\text{R303}] = 38$ | $38 > 37$ (Terpenuhi) | Jembatan Kritis |
| **Bridge 7** | `K3-S2` (`TS3 – R307`) | $\text{disc}[\text{TS3}] = 36$ | $\text{low}[\text{R307}] = 39$ | $39 > 36$ (Terpenuhi) | Jembatan Kritis |
| **Bridge 8** | `K3-T3` (`R307 – T3`) | $\text{disc}[\text{R307}] = 39$ | $\text{low}[\text{T3}] = 40$ | $40 > 39$ (Terpenuhi) | Jembatan Kritis |

Dari 8 jembatan di atas, seluruh simpul penghubung non-daun langsung memenuhi syarat $\text{low}[v] \ge \text{disc}[u]$, menghasilkan tepat **6 Titik Rawan (AP)**:
$$\text{AP}_{\text{S4}} = \{\text{TU3},\ \text{R301},\ \text{R305},\ \text{TS3},\ \text{R304},\ \text{R307}\}$$

- **Implikasi pada Skenario S5 (Tangga Utara ditutup di atas S4):**
  Menghapus sisi vertikal Tangga Utara memutus akses terakhir ke simpul `TU3`. Graf terpecah menjadi **$c(G_U) = 2$ komponen**:
  - Komponen 1 (Utama, terhubung ke `PB` & `PS`): 47 simpul.
  - Komponen 2 (Terisolasi di sayap Utara Lt.3): 5 simpul $\{\text{TU3}, \text{R301}, \text{R302}, \text{R305}, \text{R306}\}$ → **4 ruang kelas terisolasi total**, dengan Pohon SPT dari `R302` menyusut menjadi tepat $5 - 1 = 4$ sisi.

---

## BAGIAN B — VALIDASI KOMPUTASI

Validasi dilakukan dengan membandingkan hasil **perhitungan manual** terhadap keluaran langsung program JavaScript ES Module ([graph-engine.js](file:///C:/Users/Asus/Desktop/Coding/gedung-5-lantai-3d/graph-engine.js)) yang dijalankan pada runtime Node.js serta dirender secara visual di browser melalui Three.js r186.

### B.1 Uji Silang Perhitungan Manual vs Output Program
| Skenario Uji | Rute ($s \to t$) | Hitungan Manual (Waktu / Jarak) | Output Program `graph-engine.js` | Galat ($\Delta$) | AP & Bridge (Manual vs Program) | Status Validasi |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **S1 — Normal** | `PB → R506` | `62 dtk / 61 m` | `62 dtk / 61 m` | `0,00` | `0 AP, 0 Br` vs `0 AP, 0 Br` | **VALID** |
| **S2 — Mati Listrik** | `PB → R506` | `118 dtk / 93 m` | `118 dtk / 93 m` | `0,00` | `0 AP, 0 Br` vs `0 AP, 0 Br` | **VALID** |
| **S3 — Mati Listrik (Perpus)** | `PB → PERPUS` | `96 dtk / 79 m` | `96 dtk / 79 m` | `0,00` | `0 AP, 0 Br` vs `0 AP, 0 Br` | **VALID** |
| **S4 — Gangguan Ganda** | `R302 → R303` | `103 dtk / 112 m` | `103 dtk / 112 m` | `0,00` | `6 AP, 8 Br` vs `6 AP, 8 Br` | **VALID** |
| **S5 — Sayap Terisolasi** | `R302 → PB` | `∞ (4 kelas isolasi)` | `UNREACHABLE (4 isolasi)` | `0,00` | `10 AP, 12 Br, 2 Komp.` vs Sama | **VALID** |

### B.2 Pengujian Invarians Matematis & Kompleksitas
1. **Validasi Pelabelan Koridor Unik:** Total `52` segmen koridor memiliki `52` kode jalan unik (`0` duplikasi kunci sisi).
2. **Validasi Properti Pohon SPT ($|E(T)| = |V_{\text{terjangkau}}| - 1$):**
   - S1 (Normal): $|V| = 62 \implies |E(T_{\text{SPT}})| = 61$ (**Terpenuhi**).
   - S2, S3, S4 (Lift nonaktif, graf tetap terhubung): $|V| = 52 \implies |E(T_{\text{SPT}})| = 51$ (**Terpenuhi**).
   - S5 (Dari `R302` pada komponen terisolasi berisi 5 simpul): $|V_{\text{terjangkau}}| = 5 \implies |E(T_{\text{SPT}})| = 4$ (**Terpenuhi**).
3. **Validasi Handshaking Lemma:** Jumlah total derajat pada S1 $= 156 = 2 \times 78$; pada S2/S3 $= 120 = 2 \times 60$; pada S4 $= 116 = 2 \times 58$; pada S5 $= 108 = 2 \times 54$ (**100% Terpenuhi**).
4. **Kompleksitas Waktu Komputasi:**
   - Implementasi Dijkstra berbasis seleksi linear: $O(|V|^2 + |A|)$ — pada $|V|=62, |A|=180$ hanya memerlukan $< 4.000$ operasi dasar ($< 1\text{ ms}$, real-time 60 fps).
   - Implementasi Tarjan DFS: $O(|V| + |E|)$ — pada $|V|=62, |E|=78$ hanya $140$ operasi dasar.
5. **Validasi Visual & Zero-Error Runtime:** Pengujian otomatis pada Chromium/WebGL (Playwright) mengonfirmasi `0` galat runtime JavaScript, seluruh 5 lantai sesuai denah PDF (termasuk Perpustakaan Lt.4 dan 5 kelas Barat Lt.5), serta jalur animasi 3D sesuai lintasan kode jalan yang dihitung.

---

## BAGIAN C — HASIL AKHIR SEMENTARA

### C.1 Ringkasan Komparatif 5 Skenario Mobilisasi
| Skenario | $|V|$ Aktif | $|E|$ Fisik | $|T_{\text{SPT}}|$ | Waktu Aktif | Rasio $\rho$ | Status Konektivitas | Lintasan Nama Jalan Utama |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| **S1 — Normal** (`PB → R506`) | 62 | 78 | 61 | **62 dtk** | 1,00× | Aman (2-Connected) | `K1-B2 → K1-B1 → K1-U1 → AL1-U → LFU(1↑5) → AL5-U → K5-U2` |
| **S2 — Mati Listrik** (`PB → R506`) | 52 | 60 | 51 | **118 dtk** | 1,90× | Aman (2-Connected) | `K1-B2 → K1-B1 → K1-U1 → TGU(1↑2→3→4→5) → K5-U2` |
| **S3 — Mati Listrik** (`PB → PERPUS`) | 52 | 60 | 51 | **96 dtk** | 1,63× | Aman (2-Connected) | `K1-B2 → K1-B1 → K1-U1 → TGU(1↑2→3→4) → K4-U1` |
| **S4 — Gangguan Ganda** (`R302 → R303`) | 52 | 58 | 51 | **103 dtk** | 9,36× | Rawan (6 AP, 8 Br) | `K3-B1 → K3-U1 → TGU(3↑4) → K4-U1 → K4-B1 → K4-B2 → K4-S1 → TGS(4↓3) → K3-S1 → K3-B3` |
| **S5 — Isolasi Sayap** (`R302 → PB`) | 52 | 54 | 4 | **Terputus** | $\infty$ | Kritis (2 Komp., 4 Isolasi) | Tidak ada lintasan ke pintu keluar Lt.1 (`PB` / `PS`) |

### C.2 Temuan Utama Sementara
1. **Ketahanan Dasar Topologi Cincin (2-Connected):** Pada kondisi normal maupun pemadaman listrik penuh (S1–S3), desain koridor melingkar dan dua inti tangga Utara–Selatan menjaga konektivitas tanpa satu pun Titik Rawan (`0 AP`, `0 Bridge`), meskipun waktu mobilisasi menuju lantai 4–5 naik $1{,}63\times$ hingga $1{,}90\times$.
2. **Kerentanan pada Gangguan Ganda Koridor Lt.3:** Pemblokiran serentak dua sisi koridor Lt.3 (`K3-B2` dan `K3-T2`) memecah cincin menjadi cabang buntu dengan `6 AP` dan `8 Bridge`, serta melonjakkan waktu tempuh antar kelas bersebelahan hingga **$9{,}36\times$** ($11\text{ dtk} \to 103\text{ dtk}$).
3. **Efek Geometri Perpustakaan Lt.4 (`PERPUS`) sebagai Jalur Pintas:** Dalam skenario memutar lintas lantai (S4), ruang Perpustakaan yang menggabungkan dua blok Barat Lt.4 memperpendek jumlah segmen koridor Barat sehingga rute memutar naik lewat Lt.4 (`103 dtk`) secara matematis **lebih cepat 8 detik** dibanding memutar turun lewat Lt.2 (`111 dtk`).
4. **Ambang Batas Isolasi:** Penutupan satu inti tangga (`Tangga Utara`) bersamaan dengan blokir cincin Lt.3 (S5) melampaui batas toleransi graf dan langsung mengisolasi **4 ruang kelas** (`R301, R302, R305, R306`) dari akses evakuasi lantai dasar.

### C.3 Catatan Status Sementara & Tahap Finalisasi
- **Sudah selesai & tervalidasi:** Pemodelan graf 5 lantai sesuai denah terbaru (termasuk `PERPUS` Lt.4 dan 5 kelas Barat Lt.5), pelabelan 62 simpul & 52 nama jalan koridor, mesin komputasi Dijkstra + SPT & Tarjan, verifikasi matematis manual vs program (`galat = 0`), serta visualisasi prototype 3D beranimasi.
- **Opsional untuk penguatan laporan final:** Kalibrasi parameter bobot waktu ($w_t$) dan jarak ($w_d$) menggunakan hasil pengukuran langsung (*stopwatch* dan meteran) pada koridor, tangga, dan lift Gedung Baru UPI Cibiru — struktur engine graf sudah mendukung pembaruan nilai `WEIGHTS` tanpa mengubah formulasi algoritma.
