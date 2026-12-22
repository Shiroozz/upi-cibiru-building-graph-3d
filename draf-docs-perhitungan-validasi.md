# DRAF DOKUMEN DATA — INTI PERHITUNGAN MATEMATIS, VALIDASI KOMPUTASI, DAN HASIL AKHIR SEMENTARA

**Judul Proyek:** Pemodelan Graf Berbobot dan Analisis Ketahanan Jalur Mobilisasi Gedung Baru 5 Lantai Kampus UPI Cibiru Menggunakan Algoritma Dijkstra (*Shortest Path Tree*) dan Algoritma Tarjan  
**Kelompok:** 15 — Mata Kuliah Matematika Diskrit (Topik: **Aplikasi Pohon**)  
**Anggota:** Gheysar Vattan Firdaus Dalimunthe (`2607775`), Maulana Akbar (`2608319`), Muhammad Syafiq Ghazwani (`2603698`), Aric Rashad (`2606080`)  
**Status Dokumen:** Draf Kerja & Lampiran Data Sementara (Siap Salin ke Google Docs / Word)  
**Prototype Visualisasi 3D:** `https://hcyxdd.csb.app/` (basis mesin komputasi `graph-engine.js`)

---

## BAGIAN A — INTI PERHITUNGAN MATEMATIS

### A.1 Formulasi Model Graf dan Invarians Struktural
Topologi fisik Gedung Baru 5 Lantai UPI Cibiru (sesuai denah 5 lantai `LANTAI 1.pdf`) dimodelkan dalam dua representasi matematis yang saling melengkapi:
1. **Graf Berbobot Berarah** $G_D = (V, A, w)$ untuk optimasi rute mobilisasi dan pembentukan **Pohon Jalur Terpendek (*Shortest Path Tree* / SPT)** menggunakan Algoritma Dijkstra.
2. **Graf Tak Berarah** $G_U = (V, E)$ untuk analisis ketahanan konektivitas (*Articulation Points*, *Bridges*, dan *Connected Components*) menggunakan Algoritma Tarjan.

#### 1. Kardinalitas Himpunan Simpul ($V$)
Pada kondisi operasional normal, himpunan simpul $V$ berjumlah $|V| = 62$ simpul yang terbagi ke dalam 6 partisi lokasi:

$$|V| = |V_{\text{kelas}}| + |V_{\text{perpus}}| + |V_{\text{toilet}}| + |V_{\text{tangga}}| + |V_{\text{lift}}| + |V_{\text{pintu}}| = 34 + 1 + 5 + 10 + 10 + 2 = 62$$

- **Lantai 1 (7 kelas + 2 pintu):** `R101–R107`, `T1`, `TT1`, `LFT1`, `TB1`, `LFB1`, `PU` (Pintu Utama), `PB` (Pintu Samping).
- **Lantai 2 & 3 (masing-masing 7 kelas):** `R201–R207`, `R301–R307`, `T2–T3`, core `TT/LFT/TB/LFB`.
- **Lantai 4 (1 Perpustakaan + 5 kelas):** `PERPUS` (blok besar Utara Timur–Tengah), `R401–R405`, `T4`, core `TT4/LFT4/TB4/LFB4`.
- **Lantai 5 (8 kelas; 5 Utara + 3 Selatan):** `R501–R508` (termasuk ruang tengah `R503`), `T5`, core `TT5/LFT5/TB5/LFB5`.

#### 2. Kardinalitas Himpunan Sisi Fisik ($E$) dan Busur Berarah ($A$)
- **Sisi fisik tak berarah ($G_U$):**
  $$|E| = |E_{\text{koridor}}| + |E_{\text{akses\_lift}}| + |E_{\text{tangga}}| + |E_{\text{poros\_lift}}| = 52 + 10 + 8 + 8 = 78$$
- **Busur berarah ($G_D$):**
  - Koridor dua arah: $52 \times 2 = 104$ busur (berkode nama jalan `K{lt}-{U/B/T/S}{no}`).
  - Akses lobi lift dua arah: $10 \times 2 = 20$ busur (`AL{lt}-T`, `AL{lt}-B`).
  - Tangga vertikal asimetris: $8 \times 2 = 16$ busur (`TGT`, `TGB`).
  - Lift langsung multi-lantai (2 poros $\times$ permutasi pasangan lantai $P(5,2) = 5 \times 4 = 20$): $2 \times 20 = 40$ busur (`LFT`, `LFB`).
  $$|A| = 104 + 20 + 16 + 40 = 180 \text{ busur berarah}$$

#### 3. Pembuktian Handshaking Lemma dan Teorema Pohon SPT
- **Handshaking Lemma pada $G_U$ (Normal):**
  $$\sum_{v \in V} \deg(v) = 2|E| = 2(78) = 156 \implies \bar{d}(G_U) = \frac{156}{62} \approx 2{,}52 \quad (\delta = 2,\ \Delta = 5)$$
- **Teorema Pohon (Aplikasi Pohon — Shortest Path Tree):**
  Setiap pohon $T$ dengan $n$ simpul memiliki tepat $n - 1$ sisi dan bebas siklus. Pada kondisi normal ($n = 62$ simpul terjangkau dari `PU`), Pohon SPT hasil Dijkstra memiliki tepat:
  $$|E(T_{\text{SPT}})| = |V_{\text{terjangkau}}| - 1 = 62 - 1 = 61 \text{ sisi}$$

---

### A.2 Fungsi Bobot Matematis $w(e)$
Setiap busur $e = (u, v) \in A$ memiliki bobot waktu $w_t(u, v)$ (detik) dan jarak $w_d(u, v)$ (meter). Jarak koridor berasal dari jumlah petak denah evakuasi (1 petak $= 0{,}8$ m). Waktu koridor memakai kecepatan jalan $1{,}2$ m/dtk:

| Jenis Ruas | Waktu $w_t(e)$ | Jarak $w_d(e)$ | Sifat / Sumber |
| :--- | :---: | :---: | :--- |
| Koridor (`K*`), 52 ruas | $w_d / 1{,}2$ dtk | petak $\times\ 0{,}8$ m | Simetris; 10 ruas terukur, 42 ruas estimasi proporsional |
| Akses lobi lift (`AL`) | $2{,}33$ dtk | $2{,}8$ m | Simetris; $3{,}5$ petak (titik tengah rentang 2–5 petak) |
| Tangga naik ($f \to f+1$) | **$22$ dtk** | $14$ m | **Asimetris**; asumsi |
| Tangga turun ($f+1 \to f$) | **$14$ dtk** | $14$ m | **Asimetris**; asumsi |
| Lift langsung ($f \to g$) | **$12 + 3\lvert g-f\rvert$ dtk** | $4\lvert g-f\rvert$ m | Asumsi: tunggu $12$ dtk + $3$ dtk per lantai |

---

### A.3 Perhitungan Manual Step-by-Step Algoritma Dijkstra
Persamaan relaksasi Dijkstra untuk setiap busur $(u, v) \in A$:
$$d[v] = \min\big(d[v],\ d[u] + w_t(u, v)\big)$$

#### Contoh Perhitungan 1 — Skenario S1 (Normal: `PU` Lantai 1 $\to$ `R506` Lantai 5)
Inisialisasi: $d[\text{PU}] = 0$ dtk, simpul lain $= \infty$. Nilai ditampilkan dua desimal, sedangkan program menghitung tanpa pembulatan.

| Langkah | Busur $(u \to v)$ | Kode Jalan | Petak | $w_t$ (dtk) | $w_d$ (m) | Akumulasi $d[v]$ | Akumulasi Jarak |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| 1 | `PU → R102` | `K1-U2` | 8 | 5,33 | 6,4 | 5,33 | 6,4 m |
| 2 | `R102 → R101` | `K1-U1` | 13 | 8,67 | 10,4 | 14,00 | 16,8 m |
| 3 | `R101 → TT1` | `K1-T1` | 7,5 | 5,00 | 6,0 | 19,00 | 22,8 m |
| 4 | `TT1 → LFT1` | `AL1-T` | 3,5 | 2,33 | 2,8 | 21,33 | 25,6 m |
| 5 | `LFT1 → LFT5` | `LFT(1↑5)` | — | $12 + 3(4) = 24$ | 16,0 | 45,33 | 41,6 m |
| 6 | `LFT5 → TT5` | `AL5-T` | 3,5 | 2,33 | 2,8 | 47,67 | 44,4 m |
| 7 | `TT5 → R506` | `K5-T2` | 6,5 | 4,33 | 5,2 | **52,00** | **49,6 m** |

- **Perbandingan dengan jalur tangga (S2 — Mati Listrik):** dari `TT1` ($19{,}00$ dtk), Tangga Timur 4 lantai butuh $4 \times 22 = 88$ dtk. Total waktu menjadi $19{,}00 + 88{,}00 + 4{,}33 = \mathbf{111{,}33}$ dtk ($84{,}0$ m). Karena $52{,}00 < 111{,}33$, Dijkstra memilih Lift Timur pada S1. Rasio keterlambatan saat mati listrik:
  $$\rho_{\text{S2}} = \frac{111{,}33}{52{,}00} \approx \mathbf{2{,}14\times}$$

#### Contoh Perhitungan 2 — Skenario S4 (Gangguan Ganda: `R302 → R303`, Lift Mati + Blokir `K3-U2` & `K3-S2`)
*Skenario ini sama dengan S3 pada poster.*

- **Kondisi normal (`K3-U2` terbuka):** satu ruas `R302 → R303`, 12 petak $= 9{,}6$ m $= \mathbf{8{,}00}$ dtk.
- **Kondisi gangguan ganda:** cincin koridor Lt.3 terputus di sisi Utara (`K3-U2`) dan Selatan (`K3-S2`), sehingga rute harus memutar lewat lantai lain.

| Bagian Rute | Kandidat A: lewat Lantai 2 | Kandidat B: lewat Lantai 4 |
| :--- | :---: | :---: |
| `R302 → R301 → TT3` | $6{,}67 + 4{,}33 = 11{,}00$ | $11{,}00$ |
| Tangga Timur | turun $14{,}00$ | naik $22{,}00$ |
| Koridor sisi Utara | $4{,}33 + 6{,}67 + 8{,}00 + 6{,}67 + 4{,}33 = 30{,}00$ | $4{,}33 + 14{,}67 + 6{,}67 + 4{,}33 = 30{,}00$ |
| Tangga Barat | naik $22{,}00$ | turun $14{,}00$ |
| `TB3 → R304 → R303` | $4{,}33 + 6{,}67 = 11{,}00$ | $11{,}00$ |
| **Total** | **88,00 dtk (90,4 m)** | **88,00 dtk (90,4 m)** |

- **Keputusan Dijkstra:** kedua kandidat bernilai **sama**. Program memilih Lantai 2 karena urutan relaksasi simpul, bukan karena lebih cepat. Rasio keterlambatan:
  $$\rho_{\text{S4}} = \frac{88{,}00}{8{,}00} = \mathbf{11{,}00\times}$$

---

### A.4 Perhitungan Manual Algoritma Tarjan (*DFS Low-Link*)
Pada graf tak berarah $G_U$, Algoritma Tarjan menghitung waktu kunjungan $\text{disc}[u]$ dan nilai tautan-rendah $\text{low}[u]$:
- Sisi pohon $(u, v)$ adalah **Jembatan Kritis (*Bridge*)** $\iff \text{low}[v] > \text{disc}[u]$.
- Simpul bukan akar $u$ adalah **Titik Rawan (*Articulation Point* / AP)** $\iff \exists\text{ anak } v$ dengan $\text{low}[v] \ge \text{disc}[u]$.

#### Pembuktian Tarjan pada Skenario S4 (Blokir `K3-U2` & `K3-S2`, Lift Mati)
Pemutusan koridor cincin Lt.3 mengubah sayap Timur dan Barat Lt.3 menjadi cabang buntu (*tree branches*) yang tidak lagi memiliki *back-edge* menuju bagian gedung lain:

| Jenis Temuan | Simbol / Ruas | Nilai $\text{disc}[u]$ | Nilai $\text{low}[v]$ | Kondisi Matematis Tarjan | Status |
| :--- | :--- | :---: | :---: | :--- | :--- |
| **Bridge 1** | `K3-T1` (`TT3 – R301`) | $\text{disc}[\text{TT3}] = 22$ | $\text{low}[\text{R301}] = 23$ | $23 > 22$ (Terpenuhi) | Jembatan Kritis |
| **Bridge 2** | `K3-U1` (`R301 – R302`) | $\text{disc}[\text{R301}] = 23$ | $\text{low}[\text{R302}] = 24$ | $24 > 23$ (Terpenuhi) | Jembatan Kritis |
| **Bridge 3** | `K3-T2` (`TT3 – R305`) | $\text{disc}[\text{TT3}] = 22$ | $\text{low}[\text{R305}] = 25$ | $25 > 22$ (Terpenuhi) | Jembatan Kritis |
| **Bridge 4** | `K3-S1` (`R305 – R306`) | $\text{disc}[\text{R305}] = 25$ | $\text{low}[\text{R306}] = 26$ | $26 > 25$ (Terpenuhi) | Jembatan Kritis |
| **Bridge 5** | `K3-B1` (`TB3 – R304`) | $\text{disc}[\text{TB3}] = 36$ | $\text{low}[\text{R304}] = 37$ | $37 > 36$ (Terpenuhi) | Jembatan Kritis |
| **Bridge 6** | `K3-U3` (`R304 – R303`) | $\text{disc}[\text{R304}] = 37$ | $\text{low}[\text{R303}] = 38$ | $38 > 37$ (Terpenuhi) | Jembatan Kritis |
| **Bridge 7** | `K3-B2` (`TB3 – R307`) | $\text{disc}[\text{TB3}] = 36$ | $\text{low}[\text{R307}] = 39$ | $39 > 36$ (Terpenuhi) | Jembatan Kritis |
| **Bridge 8** | `K3-S3` (`R307 – T3`) | $\text{disc}[\text{R307}] = 39$ | $\text{low}[\text{T3}] = 40$ | $40 > 39$ (Terpenuhi) | Jembatan Kritis |

Dari 8 jembatan di atas, seluruh simpul penghubung non-daun langsung memenuhi syarat $\text{low}[v] \ge \text{disc}[u]$, menghasilkan tepat **6 Titik Rawan (AP)**:
$$\text{AP}_{\text{S4}} = \{\text{TT3},\ \text{R301},\ \text{R305},\ \text{TB3},\ \text{R304},\ \text{R307}\}$$

- **Implikasi pada Skenario S5 (Tangga Timur ditutup di atas S4):**
  Menghapus sisi vertikal Tangga Timur memutus akses terakhir ke simpul `TT3`. Graf terpecah menjadi **$c(G_U) = 2$ komponen**:
  - Komponen 1 (Utama, terhubung ke `PU` & `PB`): 47 simpul.
  - Komponen 2 (Terisolasi di sayap Timur Lt.3): 5 simpul $\{\text{TT3}, \text{R301}, \text{R302}, \text{R305}, \text{R306}\}$ → **4 ruang kelas terisolasi total**, dengan Pohon SPT dari `R302` menyusut menjadi tepat $5 - 1 = 4$ sisi.

---

## BAGIAN B — VALIDASI KOMPUTASI

Validasi dilakukan dengan membandingkan hasil **perhitungan manual** terhadap keluaran langsung program JavaScript ES Module (`graph-engine.js`) yang dijalankan pada runtime Node.js serta dirender secara visual di browser melalui Three.js r186.

### B.1 Uji Silang Perhitungan Manual vs Output Program
| Skenario Uji | Rute ($s \to t$) | Hitungan Manual (Waktu / Jarak) | Output `graph-engine.js` | Galat ($\Delta$) | AP & Bridge | Status |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **S1 — Normal** | `PU → R506` | 52,00 dtk / 49,6 m | 52,00 dtk / 49,6 m | 0,00 | 0 AP, 0 Br | **VALID** |
| **S2 — Mati Listrik** | `PU → R506` | 111,33 dtk / 84,0 m | 111,33 dtk / 84,0 m | 0,00 | 0 AP, 0 Br | **VALID** |
| **S3 — Mati Listrik (Perpus)** | `PU → PERPUS` | 89,33 dtk / 70,0 m | 89,33 dtk / 70,0 m | 0,00 | 0 AP, 0 Br | **VALID** |
| **S4 — Gangguan Ganda** | `R302 → R303` | 88,00 dtk / 90,4 m | 88,00 dtk / 90,4 m | 0,00 | 6 AP, 8 Br | **VALID** |
| **S5 — Sayap Terisolasi** | `R302 → PU` | ∞ (4 kelas terisolasi) | UNREACHABLE (4 terisolasi) | — | 10 AP, 12 Br, 2 komponen | **VALID** |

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
5. **Validasi Visual & Zero-Error Runtime:** Pengujian otomatis pada Chromium/WebGL (Playwright) mengonfirmasi `0` galat runtime JavaScript, seluruh 5 lantai sesuai denah PDF (termasuk Perpustakaan Lt.4 dan 5 kelas Utara Lt.5), serta jalur animasi 3D sesuai lintasan kode jalan yang dihitung.

---

## BAGIAN C — HASIL AKHIR SEMENTARA

### C.1 Ringkasan Komparatif 5 Skenario Mobilisasi
| Skenario | $\lvert V\rvert$ | $\lvert E\rvert$ | SPT | Waktu | Rasio $\rho$ | Status | Lintasan Nama Jalan |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| **S1 — Normal** (`PU → R506`) | 62 | 78 | 61 | **52,00 dtk** | 1,00× | Aman (2-Connected) | `K1-U2 → K1-U1 → K1-T1 → AL1-T → LFT(1↑5) → AL5-T → K5-T2` |
| **S2 — Mati Listrik** (`PU → R506`) | 52 | 60 | 51 | **111,33 dtk** | 2,14× | Aman (2-Connected) | `K1-U2 → K1-U1 → K1-T1 → TGT(1↑2→3→4→5) → K5-T2` |
| **S3 — Mati Listrik** (`PU → PERPUS`) | 52 | 60 | 51 | **89,33 dtk** | 1,82× | Aman (2-Connected) | `K1-U2 → K1-U1 → K1-T1 → TGT(1↑2→3→4) → K4-T1` |
| **S4 — Gangguan Ganda** (`R302 → R303`) | 52 | 58 | 51 | **88,00 dtk** | 11,00× | Rawan (6 AP, 8 Br) | `K3-U1 → K3-T1 → TGT(3↓2) → K2-T1 → K2-U1 → K2-U2 → K2-U3 → K2-B1 → TGB(2↑3) → K3-B1 → K3-U3` |
| **S5 — Isolasi Sayap** (`R302 → PU`) | 52 | 54 | 4 | **Terputus** | $\infty$ | Kritis (2 komponen, 4 terisolasi) | Tidak ada lintasan ke pintu Lt.1 (`PU` / `PB`) |

### C.2 Temuan Utama Sementara
1. **Ketahanan Dasar Topologi Cincin (2-Connected):** Pada kondisi normal maupun pemadaman listrik penuh (S1–S3), desain koridor melingkar dan dua inti tangga Timur–Barat menjaga konektivitas tanpa satu pun Titik Rawan (`0 AP`, `0 Bridge`), meskipun waktu mobilisasi menuju lantai 4–5 naik $1{,}82\times$ hingga $2{,}14\times$.
2. **Kerentanan pada Gangguan Ganda Koridor Lt.3:** Pemblokiran serentak dua sisi koridor Lt.3 (`K3-U2` dan `K3-S2`) memecah cincin menjadi cabang buntu dengan `6 AP` dan `8 Bridge`, serta melonjakkan waktu tempuh antar kelas bersebelahan hingga **$11{,}00\times$** ($8\text{ dtk} \to 88\text{ dtk}$).
3. **Rute Memutar Setara:** Pada S4, memutar lewat Lt.2 dan lewat Lt.4 sama-sama butuh `88,00 dtk` dan `90,4 m`. Setelah kalibrasi petak, `PERPUS` tidak lagi menjadi jalur pintas.
4. **Ambang Batas Isolasi:** Penutupan satu inti tangga (`Tangga Timur`) bersamaan dengan blokir cincin Lt.3 (S5) melampaui batas toleransi graf dan langsung mengisolasi **4 ruang kelas** (`R301, R302, R305, R306`) dari akses evakuasi lantai dasar.

### C.3 Catatan Status Sementara & Tahap Finalisasi
- **Sudah selesai & tervalidasi:** Pemodelan graf 5 lantai sesuai denah terbaru (termasuk `PERPUS` Lt.4 dan 5 kelas Utara Lt.5), pelabelan 62 simpul & 52 nama jalan koridor, mesin komputasi Dijkstra + SPT & Tarjan, verifikasi matematis manual vs program (`galat = 0`), serta visualisasi prototype 3D beranimasi.
- **Keterbatasan data:** 10 dari 52 ruas koridor terukur dari denah evakuasi Lt.1–Lt.2. Sebanyak 42 ruas lain adalah estimasi proporsional. Waktu dan jarak tangga serta lift adalah asumsi dan perlu dikalibrasi dengan pengukuran *stopwatch*.
