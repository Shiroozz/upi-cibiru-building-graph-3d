# Ekstrak Laporan Tugas Akhir — Pemodelan Graf & Jalur Mobilisasi Gedung Baru 5 Lantai (UPI Cibiru)

**Kelompok 15 — Topik: Aplikasi Pohon (Matematika Diskrit)**
- **Anggota**: Gheysar Vattan Firdaus Dalimunthe (`2607775`), Maulana Akbar (`2608319`), Muhammad Syafiq Ghazwani (`2603698`), Aric Rashad (`2606080`)
- **Judul Terfokus (Sesuai Revisi Dosen)**: *Pemodelan Graf Berbobot dan Analisis Ketahanan Jalur Mobilisasi Gedung Baru 5 Lantai Kampus UPI Cibiru Menggunakan Algoritma Dijkstra (Shortest Path Tree) dan Algoritma Tarjan*
- **Sumber Data Verifikasi**: Seluruh angka, simpul, sisi, lintasan nama jalan, dan hasil komputasi diekstrak langsung dari engine graf [graph-engine.js](file:///C:/Users/Asus/Desktop/Coding/gedung-5-lantai-3d/graph-engine.js) berdasarkan denah 5 lantai [LANTAI 1.pdf](file:///C:/Users/Asus/Downloads/LANTAI%201.pdf).

---

# BAGIAN 1 — VERSI BAHASA AKADEMIK FORMAL & MATEMATIS
*(Siap disalin langsung ke dokumen Laporan BAB I – BAB V)*

## 1.1 Pendahuluan & Rumusan Masalah
Gedung Baru 5 Lantai Kampus UPI Cibiru dirancang dengan pola denah cincin (*rectangular perimeter ring*) yang menghubungkan ruang kelas, perpustakaan, toilet, dua pintu masuk di lantai dasar, serta dua inti sirkulasi vertikal (*North Core* dan *South Core*, masing-masing terdiri atas tangga dan lift). Pada kondisi operasional normal, seluruh jalur mobilisasi memiliki tingkat redundansi penuh. Namun, pada situasi darurat—seperti pemadaman listrik yang menonaktifkan seluruh lift, atau gangguan ganda berupa penutupan koridor dan tangga—diperlukan analisis kuantitatif untuk menentukan jalur evakuasi/mobilisasi tercepat serta mengidentifikasi titik kritis yang berpotensi mengisolasi sebagian ruang kelas.

**Rumusan Masalah:**
1. Bagaimana memodelkan topologi fisik Gedung Baru 5 Lantai UPI Cibiru ke dalam representasi matematis graf berbobot berarah $G = (V, E, w)$ lengkap dengan pelabelan simbol simpul dan nama jalan koridor?
2. Bagaimana penerapan Algoritma Dijkstra membentuk Pohon Jalur Terpendek (*Shortest Path Tree* / SPT) untuk menentukan rute mobilisasi optimal serta rasio keterlambatan (*detour ratio*) saat terjadi pemadaman lift dan pemblokiran koridor?
3. Bagaimana penerapan Algoritma Tarjan mengidentifikasi Titik Rawan (*Articulation Points*), Jembatan Kritis (*Bridges*), dan pemisahan komponen terhubung (*Connected Components*) pada skenario gangguan ganda?

## 1.2 Formulasi Matematis Pemodelan Graf $G = (V, E, w)$

Sistem mobilisasi gedung dimodelkan sebagai graf berbobot berarah $G_D = (V, A, w)$ untuk pencarian rute terpendek (Dijkstra) dan graf tak berarah $G_U = (V, E)$ untuk uji ketahanan konektivitas struktural (Tarjan).

### A. Definisi Himpunan Simpul ($V$)
Pada kondisi normal, himpunan simpul $V$ merupakan gabungan disjoin dari enam partisi lokasi fungsional dengan kardinalitas $|V| = 62$:

$$V = V_{\text{kelas}} \cup V_{\text{perpus}} \cup V_{\text{toilet}} \cup V_{\text{tangga}} \cup V_{\text{lift}} \cup V_{\text{pintu}}$$

| Kategori Simpul | Notasi / Simbol | Rincian Per Lantai (Sesuai Denah 5 Lantai) | Jumlah |
| :--- | :--- | :--- | :---: |
| Ruang Kelas ($V_{\text{kelas}}$) | `R101–R508` | Lt.1 (7), Lt.2 (7), Lt.3 (7), Lt.4 (5), Lt.5 (8; termasuk `R503` barat tengah) | 34 |
| Perpustakaan ($V_{\text{perpus}}$) | `PERPUS` | Lt.4 sayap Barat Utara–Tengah (menggabungkan 2 blok ruang) | 1 |
| Toilet ($V_{\text{toilet}}$) | `T1–T5` | Sayap Timur tengah-bawah pada setiap lantai $f \in \{1,\dots,5\}$ | 5 |
| Landing Tangga ($V_{\text{tangga}}$) | `TU1–TU5`, `TS1–TS5` | Inti Utara (`TU`) dan Inti Selatan (`TS`) pada setiap lantai | 10 |
| Lobi Lift ($V_{\text{lift}}$) | `LU1–LU5`, `LS1–LS5` | Inti Utara (`LU`) dan Inti Selatan (`LS`) pada setiap lantai | 10 |
| Pintu Masuk Lt.1 ($V_{\text{pintu}}$) | `PB`, `PS` | Khusus Lantai 1: Pintu Barat (`PB`) dan Pintu Selatan (`PS`) | 2 |
| **Total Simpul ($|V|$)** | | | **62** |

### B. Definisi Himpunan Sisi ($E$), Busur Berarah ($A$), dan Konvensi Nama Jalan
Setiap ruas lintasan diberikan simbol unik (**nama jalan**) agar hasil rute dapat dibaca secara eksplisit dalam bentuk urutan simpul dan urutan ruas jalan:
- **Koridor Cincin Horizontal ($E_{\text{kor}}$)**: 52 sisi fisik (104 busur dua arah) dengan format `K{f}-{arah}{no}`, di mana $f \in \{1..5\}$ dan arah $\in \{\text{U (Utara)}, \text{B (Barat)}, \text{T (Timur)}, \text{S (Selatan)}\}$.
- **Akses Lobi Lift ($E_{\text{al}}$)**: 10 sisi fisik (20 busur) dengan format `AL{f}-U` (`TUf ↔ LUf`) dan `AL{f}-S` (`TSf ↔ LSf`).
- **Ruas Tangga Vertikal ($E_{\text{tga}}$)**: 8 ruas fisik antar lantai berurutan (16 busur berarah asimetris) dengan format `TGU(f↑f+1)` / `TGU(f+1↓f)` untuk Utara dan `TGS` untuk Selatan.
- **Lintasan Lift Multi-Lantai ($A_{\text{lift}}$)**: 8 segmen poros fisik (`lift-shaft`) pada $G_U$, serta $2 \times P(5,2) = 2 \times 20 = 40$ busur berarah langsung antar semua pasangan lantai $(f, g)$ dengan $f \neq g$ pada $G_D$, berformat `LFU(f↑g)` dan `LFS(f↓g)`.

Total pada kondisi normal:
$$|E| = 52 + 10 + 8 + 8 = 78 \text{ sisi fisik tak berarah}, \qquad |A| = 104 + 20 + 16 + 40 = 180 \text{ busur berarah}$$
Derajat rata-rata graf tak berarah memenuhi *Handshaking Lemma*:
$$\bar{d}(G_U) = \frac{\sum_{v \in V} \deg(v)}{|V|} = \frac{2|E|}{|V|} = \frac{2(78)}{62} \approx 2{,}52, \quad \delta(G_U) = 2, \quad \Delta(G_U) = 5$$

### C. Fungsi Bobot Asimetris $w: A \to \mathbb{R}^+$
Setiap busur $e = (u, v) \in A$ memiliki bobot waktu tempuh $w_t(u, v)$ (detik) dan bobot jarak $w_d(u, v)$ (meter) berbasis kecepatan jalan kaki rata-rata $\approx 1{,}25\text{ m/s}$:

| Jenis Ruas ($e$) | Jarak $w_d(e)$ | Waktu $w_t(e)$ | Keterangan Matematis |
| :--- | :---: | :---: | :--- |
| Koridor pendek (Lt.1 sekitar pintu & Lt.5 sayap barat) | $6\text{–}7\text{ m}$ | $5\text{–}6\text{ dtk}$ | Segmen setengah bentang |
| Koridor standar | $10\text{ m}$ | $8\text{ dtk}$ | Antar kelas/inti normal |
| Koridor panjang (lintas toilet / lobby tengah / Perpus) | $14\text{ m}$ | $11\text{ dtk}$ | Bentang panjang sayap |
| Akses lobi lift (`AL`) | $4\text{ m}$ | $4\text{ dtk}$ | Transisi landing tangga ↔ lift |
| **Tangga Naik** ($f \to f+1$) | $14\text{ m}$ | **$22\text{ dtk}$** | **Asimetris**: $w_t(f, f+1) > w_t(f+1, f)$ |
| **Tangga Turun** ($f+1 \to f$) | $14\text{ m}$ | **$14\text{ dtk}$** | Lebih cepat dibanding naik |
| **Lift** ($f \to g,\ f \neq g$) | $4|g-f|\text{ m}$ | **$12 + 3|g-f|\text{ dtk}$** | $12\text{ dtk}$ waktu tunggu + $3\text{ dtk/lantai}$ |

## 1.3 Landasan Algoritma (Aplikasi Pohon & Ketahanan Graf)

### 1. Algoritma Dijkstra dan Pohon Jalur Terpendek (*Shortest Path Tree* / SPT)
Diberikan simpul asal $s \in V$, Algoritma Dijkstra memelihara estimasi jarak waktu minimum $d[v]$ dengan inisialisasi $d[s] = 0$ dan $d[v] = \infty$ untuk $v \neq s$. Pada setiap iterasi, dipilih simpul $u \notin S$ dengan nilai $d[u]$ terkecil, lalu dilakukan relaksasi pada setiap busur $(u, v) \in A$:

$$\text{Jika } d[u] + w_t(u, v) < d[v], \text{ maka } d[v] \leftarrow d[u] + w_t(u, v) \text{ dan } \pi[v] \leftarrow u$$

Himpunan sisi pendahulu $T_s = \{(\pi[v], v) \mid v \in V_{\text{terjangkau}} \setminus \{s\}\}$ membentuk **Pohon Jalur Terpendek (SPT)** yang berakar di $s$, bersifat asiklik, dan memiliki tepat $|T_s| = |V_{\text{terjangkau}}| - 1$ sisi ($61$ sisi pada kondisi normal). Rasio keterlambatan (*Detour Time Ratio*) terhadap kondisi normal didefinisikan sebagai:

$$\rho(s, t) = \frac{d_{\text{aktif}}(s, t)}{d_{\text{normal}}(s, t)}$$

### 2. Algoritma Tarjan (*DFS Tree*, *Articulation Points*, dan *Bridges*)
Algoritma Tarjan melakukan penelusuran *Depth-First Search* (DFS) pada $G_U$ untuk membentuk *DFS Spanning Tree* sambil mencatat waktu kunjungan $\text{disc}[u]$ dan nilai *low-link*:

$$\text{low}[u] = \min\Big(\text{disc}[u],\ \min_{(u,w)\text{ back-edge}} \text{disc}[w],\ \min_{(u,v)\text{ tree-edge}} \text{low}[v]\Big)$$

- **Titik Rawan (*Articulation Point* / AP)**: Simpul $u$ adalah AP jika (i) $u$ akar DFS dengan $\ge 2$ anak pada pohon DFS, atau (ii) $u$ bukan akar dan memiliki anak $v$ dengan $\text{low}[v] \ge \text{disc}[u]$.
- **Jembatan Kritis (*Bridge*)**: Sisi $(u, v)$ pada pohon DFS adalah jembatan jika dan hanya jika $\text{low}[v] > \text{disc}[u]$.
- Suatu gedung tergolong aman secara topologis (**2-vertex-connected**) jika jumlah komponen terhubung $c(G_U) = 1$ dan himpunan $\text{AP} = \emptyset$.

## 1.4 Hasil Perhitungan Matematis & Analisis 5 Skenario Eksperimen

| Skenario | Kondisi Gangguan | Rute ($s \to t$) | Waktu Aktif | Waktu Normal | Rasio $\rho$ | Jarak | AP | Bridge | Terisolasi | Komponen |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **S1 — Normal** | Semua lift, tangga & koridor aktif | `PB → R506` | **62 dtk** | 62 dtk | **1,00×** | 61 m | 0 | 0 | 0 | 1 |
| **S2 — Mati Listrik** | Lift Utara & Selatan nonaktif | `PB → R506` | **118 dtk** | 62 dtk | **1,90×** | 93 m | 0 | 0 | 0 | 1 |
| **S3 — Mati Listrik (Perpus)** | Lift Utara & Selatan nonaktif | `PB → PERPUS` | **96 dtk** | 59 dtk | **1,63×** | 79 m | 0 | 0 | 0 | 1 |
| **S4 — Gangguan Ganda** | Mati listrik + blokir `K3-B2` & `K3-T2` (Lt.3) | `R302 → R303` | **103 dtk** | 11 dtk | **9,36×** | 112 m | **6** | **8** | 0 | 1 |
| **S5 — Isolasi Sayap** | S4 + Tangga Utara ditutup | `R302 → PB` | **$\infty$ (Putus)** | 64 dtk | **$\infty$** | — | **10** | **12** | **4 kelas** | **2** |

### Rincian Penjumlahan Matematis Per Skenario
1. **S1 — Normal (`PB → R506`)**:
   - Lintasan Simpul: `PB → R102 → R101 → TU1 → LU1 → LU5 → TU5 → R506`
   - Lintasan Nama Jalan: `K1-B2 → K1-B1 → K1-U1 → AL1-U → LFU(1↑5) → AL5-U → K5-U2`
   - Total Waktu: $6 + 8 + 8 + 4 + (12 + 3|5-1|) + 4 + 8 = 6 + 8 + 8 + 4 + 24 + 4 + 8 = \mathbf{62\text{ dtk}}$ ($61\text{ m}$).
2. **S2 — Mati Listrik (`PB → R506`)**:
   - Lift dihapus dari $V$ ($|V|$ turun dari $62 \to 52$, $|E|$ turun $78 \to 60$, $|T_{\text{SPT}}| = 51$).
   - Lintasan Nama Jalan: `K1-B2 → K1-B1 → K1-U1 → TGU(1↑2) → TGU(2↑3) → TGU(3↑4) → TGU(4↑5) → K5-U2`
   - Total Waktu: $6 + 8 + 8 + 4(22) + 8 = \mathbf{118\text{ dtk}}$ ($93\text{ m}$), $\rho = 118/62 = \mathbf{1{,}90\times}$.
3. **S3 — Mati Listrik Menuju Perpustakaan Lt.4 (`PB → PERPUS`)**:
   - Normal (via Lift Utara `LFU(1↑4)` = $12 + 3(3) = 21\text{ dtk}$): $6 + 8 + 8 + 4 + 21 + 4 + 8 = 59\text{ dtk}$ ($57\text{ m}$).
   - Mati Listrik (via Tangga Utara 3 lantai): $6 + 8 + 8 + 3(22) + 8 = \mathbf{96\text{ dtk}}$ ($79\text{ m}$), $\rho = 96/59 = \mathbf{1{,}63\times}$.
4. **S4 — Gangguan Ganda Memutar (`R302 → R303`) — Temuan Kritis Efek Geometri Perpustakaan Lt.4**:
   - Normal (1 ruas koridor `K3-B2`): $\mathbf{11\text{ dtk}}$ ($14\text{ m}$).
   - Aktif (blokir `K3-B2` dan `K3-T2` + mati listrik):
     - Lintasan Simpul: `R302 → R301 → TU3 → TU4 → PERPUS → R401 → R402 → TS4 → TS3 → R304 → R303`
     - Lintasan Nama Jalan: `K3-B1 → K3-U1 → TGU(3↑4) → K4-U1 → K4-B1 → K4-B2 → K4-S1 → TGS(4↓3) → K3-S1 → K3-B3`
     - Total Waktu: $8 + 8 + 22 + 8 + 11 + 8 + 8 + 14 + 8 + 8 = \mathbf{103\text{ dtk}}$ ($112\text{ m}$), $\rho = 103/11 = \mathbf{9{,}36\times}$.
   - **Analisis Matematis Menarik**: Secara vertikal, memutar lewat Lt.4 (naik $22\text{ dtk}$ + turun $14\text{ dtk} = 36\text{ dtk}$) sama biayanya dengan lewat Lt.2 (turun $14\text{ dtk}$ + naik $22\text{ dtk} = 36\text{ dtk}$). Namun Dijkstra secara optimal memilih **memutar naik ke Lantai 4** karena keberadaan blok besar `PERPUS` meringkas sisi Barat Lt.4 menjadi hanya 2 segmen (`K4-B1 + K4-B2` $= 19\text{ dtk}$) dibandingkan 3 segmen pada Lt.2 (`K2-B1 + K2-B2 + K2-B3` $= 27\text{ dtk}$), sehingga **lebih hemat $8\text{ detik}$** ($103\text{ dtk}$ vs $111\text{ dtk}$).
   - Analisis Tarjan mendeteksi **6 Titik Rawan (AP)**: $\{R301, TU3, R305, R304, TS3, R307\}$ dan **8 Jembatan Kritis**.
5. **S5 — Gangguan Ganda Terisolasi (`R302 → PB`)**:
   - Ketika `Tangga Utara` ikut ditutup di atas S4, jembatan terakhir menuju sayap Utara Lt.3 terputus. Graf terpecah menjadi **$c(G_U) = 2$ komponen**, dengan **4 ruang kelas terisolasi total**: $\{R301, R302, R305, R306\}$, dan Pohon SPT dari `R302` menyusut drastis menjadi hanya $4$ sisi.

## 1.5 Kesimpulan
1. Pemodelan Gedung Baru 5 Lantai UPI Cibiru sebagai graf $G = (V, E, w)$ dengan $62$ simpul, $78$ sisi fisik ($180$ busur berarah), serta simbol nama jalan unik berhasil merepresentasikan jalur mobilisasi secara presisi.
2. Pada kondisi normal dan pemadaman listrik tunggal, topologi koridor cincin + dua inti tangga mempertahankan sifat *2-vertex-connected* ($\text{AP} = 0$, $\text{Bridge} = 0$), meskipun waktu tempuh ke Lt.5 meningkat $1{,}90\times$.
3. Kerentanan struktural muncul pada gangguan ganda (S4–S5): pemblokiran dua koridor Lt.3 melonjakkan waktu tempuh antar kelas bersebelahan hingga $9{,}36\times$ (memutar lewat Lantai 4 karena efisiensi geometri `PERPUS`), dan kegagalan tambahan pada Tangga Utara langsung mengisolasi 4 ruang kelas sayap Utara Lt.3.

---

# BAGIAN 2 — VERSI GAYA ASD-STE100 (BAHASA INDONESIA TEKNIS TERKENDALI)
*(Menerapkan prinsip ketat **ASD-STE100** dalam Bahasa Indonesia: kalimat aktif, maksimal 20 kata untuk prosedur dan 25 kata untuk deskripsi, satu gagasan per kalimat, satu istilah untuk satu makna, tanpa kata sifat berlebih.)*

## 2.1 Ringkasan Sistem
Dokumen ini menetapkan model graf untuk pergerakan manusia di dalam gedung 5 lantai UPI Cibiru. Model ini memakai graf berarah berbobot untuk menghitung rute tercepat. Model ini memakai graf tak berarah untuk memeriksa ketahanan struktur jalur.

## 2.2 Definisi Model Graf
Tetapkan jaringan pergerakan sebagai graf $G = (V, E, w)$.

1. **Himpunan Simpul ($V$):** Pada kondisi normal, graf memiliki 62 simpul.
   - 34 simpul ruang kelas (`R101` sampai `R508`).
   - 1 simpul perpustakaan (`PERPUS`) di Lantai 4.
   - 5 simpul toilet (`T1` sampai `T5`).
   - 10 simpul landing tangga (`TU1–TU5` di Utara, `TS1–TS5` di Selatan).
   - 10 simpul lobi lift (`LU1–LU5` di Utara, `LS1–LS5` di Selatan).
   - 2 simpul pintu masuk (`PB` di Barat, `PS` di Selatan) di Lantai 1.
2. **Himpunan Sisi ($E$) dan Busur ($A$):** Pada kondisi normal, graf memiliki 78 sisi fisik dan 180 busur berarah.
   - 52 sisi koridor cincin (`K{lantai}-{arah}{nomor}`).
   - 10 sisi akses lobi lift (`AL{lantai}-U`, `AL{lantai}-S`).
   - 8 ruas tangga (`TGU`, `TGS`) dengan 16 busur berarah asimetris.
   - 8 sisi poros lift dengan 40 busur langsung antar lantai (`LFU`, `LFS`).
3. **Fungsi Bobot ($w$):** Setiap busur memiliki bobot waktu tempuh (detik) dan jarak (meter).
   - Koridor pendek: 5–6 detik (6–7 meter).
   - Koridor standar: 8 detik (10 meter).
   - Koridor panjang: 11 detik (14 meter).
   - Akses lobi lift: 4 detik (4 meter).
   - Naik tangga (1 lantai): 22 detik (14 meter).
   - Turun tangga (1 lantai): 14 detik (14 meter).
   - Naik atau turun lift ($\Delta f$ lantai): $12 + 3\Delta f$ detik ($4\Delta f$ meter).

## 2.3 Prosedur Algoritma

### Prosedur A — Jalur Terpendek dan Pohon SPT (Dijkstra)
1. Tetapkan waktu tempuh simpul asal $s$ sebesar $0$.
2. Tetapkan waktu tempuh semua simpul lain sebesar $\infty$.
3. Pilih simpul $u$ yang belum terkunjungi dengan waktu tempuh terkecil.
4. Untuk setiap busur keluar $(u, v)$, hitung waktu kandidat $d[u] + w_t(u, v)$.
5. Jika waktu kandidat lebih kecil dari $d[v]$, perbarui $d[v]$ dan tetapkan induk $v$ ke $u$.
6. Ulangi Langkah 3 sampai Langkah 5 hingga algoritma mengunjungi semua simpul terjangkau.
7. Kumpulkan semua tautan induk untuk membentuk Pohon Jalur Terpendek (SPT) berisi $|V_{\text{terjangkau}}| - 1$ sisi.
8. Telusuri tautan induk dari tujuan $t$ ke asal $s$ untuk mencetak urutan simpul dan simbol nama jalan.

### Prosedur B — Pemeriksaan Ketahanan Jalur (Tarjan)
1. Jalankan pencarian DFS pada graf tak berarah $G_U$.
2. Catat waktu kunjungan $\text{disc}[u]$ dan nilai tautan-rendah $\text{low}[u]$ untuk setiap simpul $u$.
3. Tandai simpul $u$ sebagai Titik Rawan (AP) jika anak $v$ memenuhi $\text{low}[v] \ge \text{disc}[u]$.
4. Tandai akar DFS $u$ sebagai Titik Rawan (AP) jika akar memiliki dua anak atau lebih.
5. Tandai sisi $(u, v)$ sebagai Jembatan Kritis jika $\text{low}[v] > \text{disc}[u]$.
6. Hitung jumlah komponen terhubung. Tandai setiap ruang di luar komponen pintu masuk sebagai ruang terisolasi.

## 2.4 Hasil Pengujian

| Skenario | Kondisi Gangguan | Rute | Waktu Aktif | Waktu Normal | Rasio | AP | Jembatan | Ruang Terisolasi |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **S1** | Operasi normal | `PB → R506` | 62 dtk | 62 dtk | 1,00× | 0 | 0 | 0 |
| **S2** | Mati listrik (lift nonaktif) | `PB → R506` | 118 dtk | 62 dtk | 1,90× | 0 | 0 | 0 |
| **S3** | Mati listrik (ke perpustakaan) | `PB → PERPUS` | 96 dtk | 59 dtk | 1,63× | 0 | 0 | 0 |
| **S4** | Mati listrik + blokir `K3-B2`, `K3-T2` | `R302 → R303` | 103 dtk | 11 dtk | 9,36× | 6 | 8 | 0 |
| **S5** | S4 + tutup Tangga Utara | `R302 → PB` | Terputus | 64 dtk | $\infty$ | 10 | 12 | 4 (`R301, R302, R305, R306`) |

**Temuan Rekayasa Utama (Skenario S4):** Pada Skenario S4, Dijkstra mengarahkan jalur memutar ke atas melalui Lantai 4 (`K4-U1 → K4-B1 → K4-B2 → K4-S1`, 103 detik). Rute melalui Lantai 2 membutuhkan 111 detik. Perpustakaan Lantai 4 (`PERPUS`) memangkas koridor Barat menjadi dua segmen, bukan tiga segmen. Geometri ini menghemat 8 detik waktu tempuh.

---

# BAGIAN 3 — VERSI ELI5 (*EXPLAIN LIKE I'M 5*)
*(Cocok banget buat kamu pahami di luar kepala saat presentasi lisan & tanya-jawab sama dosen!)*

## 3.1 Bayangkan Gedung 5 Lantai Itu Seperti "Peta Jalan Mini"
Bayangkan gedung baru 5 lantai UPI Cibiru itu kita ubah jadi **peta Google Maps mini**:
- **Titik / Simpul ($V = 62$ titik)** = Semua tempat yang bisa kamu datangi atau lewati: 34 ruang kelas, 1 Perpustakaan besar di Lantai 4, 5 Toilet, 10 pintu tangga, 10 pintu lift, dan 2 pintu masuk di Lantai 1 (`PB` di kiri, `PS` di bawah).
- **Garis / Sisi ($E = 78$ ruas jalan)** = Semua jalan yang menghubungkan titik-titik itu. Supaya nggak bingung waktu ngasih petunjuk arah, **tiap koridor kita kasih "nama jalan"**, misalnya `K1-B2` (Koridor Lantai 1 Barat segmen 2).
- **Bobot ($w$)** = **Waktu tempuh** buat lewat jalan itu. Jalan biasa 8 detik. Tapi **tangga itu nggak adil** (asimetris): naik tangga capek jadi butuh **22 detik**, kalau turun tangga gampang cuma **14 detik**! Kalau lift, kita harus nunggu pintu terbuka dulu **12 detik**, habis itu meluncur cepat cuma **3 detik per lantai**.

## 3.2 Dua "Otak" yang Kita Pakai
1. **Algoritma Dijkstra + Pohon Jalur Terpendek (Topik: Aplikasi Pohon)**:
   - Bayangkan kamu berdiri di Pintu Barat (`PB`) sambil menyebar kurir ke semua ruangan sekaligus. Dari jalur tercepat ke semua 61 titik lain, terbentuklah sebuah **Pohon** (*Shortest Path Tree*) — nggak ada jalan yang muter-muter sia-sia, semua pasti lurus menuju jalur tercepat!
   - Contoh: Mau ke `R506` di Lantai 5? Dijkstra langsung kasih petunjuk nama jalan: lewat `K1-B2 → K1-B1 → K1-U1`, masuk lift `LFU(1↑5)`, keluar di `K5-U2`. Total cuma **62 detik**!
2. **Algoritma Tarjan (Pendeteksi "Jalan Rawan Putus")**:
   - Tarjan itu seperti **inspektur keselamatan**. Dia ngecek: *"Kalau ada 1 titik atau 1 lorong ditutup, apakah ada mahasiswa yang bakal kejebak nggak bisa keluar?"*
   - Titik yang kalau ditutup bikin orang kejebak disebut **Titik Rawan (*Articulation Point*)**. Lorong yang kalau ditutup bikin ruangan terpisah disebut **Jembatan Kritis (*Bridge*)**.

## 3.3 Cerita 5 Skenario Eksperimen Kita
1. **Hari Biasa (Normal)**: Lift nyala, tangga aman, lorong lancar. Dari Pintu Barat ke `R506` cuma **62 detik**. Karena tiap lantai bentuknya melingkar (cincin) dan ada 2 tangga (Utara & Selatan), gedung ini punya **0 titik rawan** — super aman!
2. **Mati Listrik (Lift Padam)**: Semua lift mendadak hilang dari peta! Mau ke `R506` (Lt.5) wajib naik tangga 4 lantai → waktunya bengkak jadi **118 detik** (hampir **2× lipat** lebih lama!).
3. **Mati Listrik Mau ke Perpustakaan Lt.4**: Normalnya cuma **59 detik** pakai lift. Pas mati listrik wajib naik tangga 3 lantai jadi **96 detik** (**1,6× lebih lama**).
4. **Gangguan Ganda — Kejadian Unik di Lantai 3!**:
   - Bayangkan listrik mati, terus koridor kiri (`K3-B2`) dan kanan (`K3-T2`) di Lantai 3 keblokir barengan. Kamu di `R302` mau ke ruang sebelahnya `R303` yang biasanya cuma **11 detik**.
   - Karena ketutup, kamu harus **memutar lewat lantai lain**! Waktunya meledak jadi **103 detik** (**9,4× lebih lama**!), dan Tarjan langsung bunyi alarm: ada **6 Titik Rawan** & **8 Jembatan Kritis**!
   - **Fun fact buat pamer ke dosen**: Uniknya, Dijkstra nyuruh kita **naik memutar lewat Lantai 4 (Perpustakaan)**, bukan turun ke Lantai 2! Kenapa? Karena Perpustakaan di Lantai 4 itu ukurannya gede (menggabungkan 2 blok ruang), jadi koridor baratnya lebih ringkas dan **lebih cepat 8 detik** ($103\text{ dtk}$) daripada muter lewat Lantai 2 ($111\text{ dtk}$)!
5. **Bencana Total — 4 Kelas Kejebak (Terisolasi)**:
   - Kalau di atas kondisi tadi **Tangga Utara ikut ditutup**, habislah jalan keluar! Peta gedung resmi **terbelah jadi 2 pulau terpisah**, dan **4 kelas di sayap Utara Lantai 3** (`R301, R302, R305, R306`) **terisolasi total** nggak bisa sampai ke pintu keluar Lantai 1.
