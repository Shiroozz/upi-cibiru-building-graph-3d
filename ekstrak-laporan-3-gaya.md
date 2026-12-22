# Ekstrak Laporan Tugas Akhir — Pemodelan Graf & Jalur Mobilisasi Gedung Baru 5 Lantai (UPI Cibiru)

**Kelompok 15 — Topik: Aplikasi Pohon (Matematika Diskrit)**
- **Anggota**: Gheysar Vattan Firdaus Dalimunthe (`2607775`), Maulana Akbar (`2608319`), Muhammad Syafiq Ghazwani (`2603698`), Aric Rashad (`2606080`)
- **Judul Terfokus (Sesuai Revisi Dosen)**: *Pemodelan Graf Berbobot dan Analisis Ketahanan Jalur Mobilisasi Gedung Baru 5 Lantai Kampus UPI Cibiru Menggunakan Algoritma Dijkstra (Shortest Path Tree) dan Algoritma Tarjan*
- **Sumber Data Verifikasi**: Seluruh angka, simpul, sisi, lintasan nama jalan, dan hasil komputasi diekstrak langsung dari engine graf `graph-engine.js` berdasarkan denah 5 lantai `LANTAI 1.pdf`.

---

# BAGIAN 1 — VERSI BAHASA AKADEMIK FORMAL & MATEMATIS
*(Siap disalin langsung ke dokumen Laporan BAB I – BAB V)*

## 1.1 Pendahuluan & Rumusan Masalah
Gedung Baru 5 Lantai Kampus UPI Cibiru dirancang dengan pola denah cincin (*rectangular perimeter ring*) yang menghubungkan ruang kelas, perpustakaan, toilet, dua pintu masuk di lantai dasar, serta dua inti sirkulasi vertikal (*East Core* dan *West Core*, masing-masing terdiri atas tangga dan lift). Pada kondisi operasional normal, seluruh jalur mobilisasi memiliki tingkat redundansi penuh. Namun, pada situasi darurat—seperti pemadaman listrik yang menonaktifkan seluruh lift, atau gangguan ganda berupa penutupan koridor dan tangga—diperlukan analisis kuantitatif untuk menentukan jalur evakuasi/mobilisasi tercepat serta mengidentifikasi titik kritis yang berpotensi mengisolasi sebagian ruang kelas.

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
| Perpustakaan ($V_{\text{perpus}}$) | `PERPUS` | Lt.4 sayap Utara Timur–Tengah (menggabungkan 2 blok ruang) | 1 |
| Toilet ($V_{\text{toilet}}$) | `T1–T5` | Sayap Selatan tengah-bawah pada setiap lantai $f \in \{1,\dots,5\}$ | 5 |
| Landing Tangga ($V_{\text{tangga}}$) | `TT1–TT5`, `TB1–TB5` | Inti Timur (`TT`) dan Inti Barat (`TB`) pada setiap lantai | 10 |
| Lobi Lift ($V_{\text{lift}}$) | `LFT1–LFT5`, `LFB1–LFB5` | Inti Timur (`LFT`) dan Inti Barat (`LFB`) pada setiap lantai | 10 |
| Pintu Masuk Lt.1 ($V_{\text{pintu}}$) | `PU`, `PB` | Khusus Lantai 1: Pintu Utama (`PU`) dan Pintu Samping (`PB`) | 2 |
| **Total Simpul ($|V|$)** | | | **62** |

### B. Definisi Himpunan Sisi ($E$), Busur Berarah ($A$), dan Konvensi Nama Jalan
Setiap ruas lintasan diberikan simbol unik (**nama jalan**) agar hasil rute dapat dibaca secara eksplisit dalam bentuk urutan simpul dan urutan ruas jalan:
- **Koridor Cincin Horizontal ($E_{\text{kor}}$)**: 52 sisi fisik (104 busur dua arah) dengan format `K{f}-{arah}{no}`, di mana $f \in \{1..5\}$ dan arah $\in \{\text{U (Utara)}, \text{B (Barat)}, \text{T (Timur)}, \text{S (Selatan)}\}$.
- **Akses Lobi Lift ($E_{\text{al}}$)**: 10 sisi fisik (20 busur) dengan format `AL{f}-T` (`TTf ↔ LFTf`) dan `AL{f}-B` (`TBf ↔ LFBf`).
- **Ruas Tangga Vertikal ($E_{\text{tga}}$)**: 8 ruas fisik antar lantai berurutan (16 busur berarah asimetris) dengan format `TGT(f↑f+1)` / `TGT(f+1↓f)` untuk Timur dan `TGB` untuk Barat.
- **Lintasan Lift Multi-Lantai ($A_{\text{lift}}$)**: 8 segmen poros fisik (`lift-shaft`) pada $G_U$, serta $2 \times P(5,2) = 2 \times 20 = 40$ busur berarah langsung antar semua pasangan lantai $(f, g)$ dengan $f \neq g$ pada $G_D$, berformat `LFT(f↑g)` dan `LFB(f↓g)`.

Total pada kondisi normal:
$$|E| = 52 + 10 + 8 + 8 = 78 \text{ sisi fisik tak berarah}, \qquad |A| = 104 + 20 + 16 + 40 = 180 \text{ busur berarah}$$
Derajat rata-rata graf tak berarah memenuhi *Handshaking Lemma*:
$$\bar{d}(G_U) = \frac{\sum_{v \in V} \deg(v)}{|V|} = \frac{2|E|}{|V|} = \frac{2(78)}{62} \approx 2{,}52, \quad \delta(G_U) = 2, \quad \Delta(G_U) = 5$$

### C. Fungsi Bobot Asimetris $w: A \to \mathbb{R}^+$
Setiap busur $e = (u, v) \in A$ memiliki bobot waktu tempuh $w_t(u, v)$ (detik) dan bobot jarak $w_d(u, v)$ (meter). Jarak koridor berasal dari jumlah petak denah evakuasi (1 petak $= 0{,}8$ m), dan waktunya memakai kecepatan jalan $1{,}2$ m/dtk:

| Jenis Ruas | Waktu $w_t(e)$ | Jarak $w_d(e)$ | Sifat / Sumber |
| :--- | :---: | :---: | :--- |
| Koridor (`K*`), 52 ruas | $w_d / 1{,}2$ dtk | petak $\times\ 0{,}8$ m | Simetris; 10 ruas terukur, 42 ruas estimasi proporsional |
| Akses lobi lift (`AL`) | $2{,}33$ dtk | $2{,}8$ m | Simetris; $3{,}5$ petak (titik tengah rentang 2–5 petak) |
| Tangga naik ($f \to f+1$) | **$22$ dtk** | $14$ m | **Asimetris**; asumsi |
| Tangga turun ($f+1 \to f$) | **$14$ dtk** | $14$ m | **Asimetris**; asumsi |
| Lift langsung ($f \to g$) | **$12 + 3\lvert g-f\rvert$ dtk** | $4\lvert g-f\rvert$ m | Asumsi: tunggu $12$ dtk + $3$ dtk per lantai |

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

| Skenario | Kondisi | Rute ($s \to t$) | Waktu Aktif | Waktu Normal | Rasio $\rho$ | Jarak | AP | Bridge | Terisolasi | Komponen |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **S1 — Normal** | Semua aktif | `PU → R506` | **52,00 dtk** | 52,00 dtk | **1,00×** | 49,6 m | 0 | 0 | 0 | 1 |
| **S2 — Mati Listrik** | Lift nonaktif | `PU → R506` | **111,33 dtk** | 52,00 dtk | **2,14×** | 84,0 m | 0 | 0 | 0 | 1 |
| **S3 — Mati Listrik (Perpus)** | Lift nonaktif | `PU → PERPUS` | **89,33 dtk** | 49,00 dtk | **1,82×** | 70,0 m | 0 | 0 | 0 | 1 |
| **S4 — Gangguan Ganda** | Lift nonaktif + blokir `K3-U2` & `K3-S2` | `R302 → R303` | **88,00 dtk** | 8,00 dtk | **11,00×** | 90,4 m | **6** | **8** | 0 | 1 |
| **S5 — Isolasi Sayap** | S4 + Tangga Timur ditutup | `R302 → PU` | **Terputus** | 52,67 dtk | $\infty$ | — | **10** | **12** | **4 ruang** | **2** |

**Penomoran poster:** S3 pada poster (Gangguan Ganda) sama dengan S4 pada laporan ini.

### Rincian Penjumlahan Per Skenario
1. **S1 — Normal (`PU → R506`)**:
   - Simpul: `PU → R102 → R101 → TT1 → LFT1 → LFT5 → TT5 → R506`
   - Waktu: $5{,}33 + 8{,}67 + 5{,}00 + 2{,}33 + 24{,}00 + 2{,}33 + 4{,}33 = \mathbf{52{,}00}$ dtk (tanpa pembulatan antara).
2. **S2 — Mati Listrik (`PU → R506`)**:
   - Lift dihapus: $\lvert V\rvert$ turun dari 62 ke 52, $\lvert E\rvert$ dari 78 ke 60, dan SPT memiliki 51 sisi.
   - Waktu: $19{,}00 + 4(22) + 4{,}33 = \mathbf{111{,}33}$ dtk, $\rho = 2{,}14\times$.
3. **S3 — Mati Listrik ke Perpustakaan (`PU → PERPUS`)**:
   - Normal lewat lift: $19{,}00 + 2{,}33 + 21{,}00 + 2{,}33 + 4{,}33 = 49{,}00$ dtk ($45{,}6$ m).
   - Mati listrik lewat tangga: $19{,}00 + 3(22) + 4{,}33 = \mathbf{89{,}33}$ dtk, $\rho = 1{,}82\times$.
4. **S4 — Gangguan Ganda (`R302 → R303`)**:
   - Simpul: `R302 → R301 → TT3 → TT2 → R201 → R202 → R203 → R204 → TB2 → TB3 → R304 → R303`
   - Waktu: $11{,}00 + 14{,}00 + 30{,}00 + 22{,}00 + 11{,}00 = \mathbf{88{,}00}$ dtk ($90{,}4$ m), $\rho = 11{,}00\times$.
   - Rute lewat Lantai 4 juga tepat $88{,}00$ dtk dan $90{,}4$ m. Program memilih Lantai 2 karena urutan relaksasi simpul.
   - Tarjan mendeteksi **6 Titik Rawan (AP)**: `R301, TT3, R305, R304, TB3, R307`, dan **8 Jembatan Kritis**.
5. **S5 — Sayap Terisolasi (`R302 → PU`)**:
   - Saat Tangga Timur ikut ditutup, graf terpecah menjadi **2 komponen**. **4 ruang terisolasi**: `R301, R302, R305, R306`. SPT dari `R302` tinggal 4 sisi.

## 1.5 Kesimpulan
1. Pemodelan Gedung Baru 5 Lantai UPI Cibiru sebagai graf $G = (V, E, w)$ dengan $62$ simpul, $78$ sisi fisik ($180$ busur berarah), serta simbol nama jalan unik berhasil merepresentasikan jalur mobilisasi secara presisi.
2. Pada kondisi normal dan pemadaman listrik tunggal, topologi koridor cincin + dua inti tangga mempertahankan sifat *2-vertex-connected* ($\text{AP} = 0$, $\text{Bridge} = 0$), meskipun waktu tempuh ke Lt.5 meningkat $2{,}14\times$.
3. Kerentanan struktural muncul pada gangguan ganda (S4–S5): pemblokiran dua koridor Lt.3 melonjakkan waktu tempuh antar kelas bersebelahan hingga $11{,}00\times$ (memutar lewat Lantai 2, setara dengan lewat Lantai 4), dan kegagalan tambahan pada Tangga Timur langsung mengisolasi 4 ruang kelas sayap Timur Lt.3.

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
   - 10 simpul landing tangga (`TT1–TT5` di Timur, `TB1–TB5` di Barat).
   - 10 simpul lobi lift (`LFT1–LFT5` di Timur, `LFB1–LFB5` di Barat).
   - 2 simpul pintu masuk (`PU` di Utara, `PB` di Barat) di Lantai 1.
2. **Himpunan Sisi ($E$) dan Busur ($A$):** Pada kondisi normal, graf memiliki 78 sisi fisik dan 180 busur berarah.
   - 52 sisi koridor cincin (`K{lantai}-{arah}{nomor}`).
   - 10 sisi akses lobi lift (`AL{lantai}-T`, `AL{lantai}-B`).
   - 8 ruas tangga (`TGT`, `TGB`) dengan 16 busur berarah asimetris.
   - 8 sisi poros lift dengan 40 busur langsung antar lantai (`LFT`, `LFB`).
3. **Fungsi Bobot ($w$):** Setiap busur memiliki bobot waktu tempuh (detik) dan jarak (meter).
   - Koridor: jarak = petak × 0,8 meter. Waktu = jarak ÷ 1,2 detik.
   - Akses lobi lift: 2,33 detik (2,8 meter).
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

| Skenario | Kondisi | Rute | Waktu Aktif | Waktu Normal | Rasio | AP | Jembatan | Ruang Terisolasi |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **S1** | Operasi normal | `PU → R506` | 52,00 dtk | 52,00 dtk | 1,00× | 0 | 0 | 0 |
| **S2** | Mati listrik | `PU → R506` | 111,33 dtk | 52,00 dtk | 2,14× | 0 | 0 | 0 |
| **S3** | Mati listrik (ke perpustakaan) | `PU → PERPUS` | 89,33 dtk | 49,00 dtk | 1,82× | 0 | 0 | 0 |
| **S4** | Mati listrik + blokir `K3-U2`, `K3-S2` | `R302 → R303` | 88,00 dtk | 8,00 dtk | 11,00× | 6 | 8 | 0 |
| **S5** | S4 + tutup Tangga Timur | `R302 → PU` | Terputus | 52,67 dtk | $\infty$ | 10 | 12 | 4 (`R301, R302, R305, R306`) |

**Temuan Utama (S4):** Rute memutar melalui Lantai 2 membutuhkan 88 detik. Rute melalui Lantai 4 juga membutuhkan 88 detik. Program memilih Lantai 2.

---

# BAGIAN 3 — VERSI ELI5 (*EXPLAIN LIKE I'M 5*)
*(Cocok banget buat kamu pahami di luar kepala saat presentasi lisan & tanya-jawab sama dosen!)*

## 3.1 Bayangkan Gedung 5 Lantai Itu Seperti "Peta Jalan Mini"
Bayangkan gedung baru 5 lantai UPI Cibiru itu kita ubah jadi **peta Google Maps mini**:
- **Titik / Simpul ($V = 62$ titik)** = Semua tempat yang bisa kamu datangi atau lewati: 34 ruang kelas, 1 Perpustakaan besar di Lantai 4, 5 Toilet, 10 pintu tangga, 10 pintu lift, dan 2 pintu masuk di Lantai 1 (`PU` di utara, `PB` di barat).
- **Garis / Sisi ($E = 78$ ruas jalan)** = Semua jalan yang menghubungkan titik-titik itu. Supaya nggak bingung waktu ngasih petunjuk arah, **tiap koridor kita kasih "nama jalan"**, misalnya `K1-U2` (Koridor Lantai 1 sisi Utara, ruas 2).
- **Bobot ($w$)** = **Waktu tempuh** buat lewat jalan itu. Waktu koridor dihitung dari jumlah petak: **1 petak = 0,8 meter**, kecepatan jalan **1,2 meter per detik**. Tapi **tangga itu nggak adil** (asimetris): naik tangga capek jadi butuh **22 detik**, kalau turun tangga gampang cuma **14 detik**! Kalau lift, kita harus nunggu pintu terbuka dulu **12 detik**, habis itu meluncur cepat cuma **3 detik per lantai**.

## 3.2 Dua "Otak" yang Kita Pakai
1. **Algoritma Dijkstra + Pohon Jalur Terpendek (Topik: Aplikasi Pohon)**:
   - Bayangkan kamu berdiri di Pintu Utama (`PU`) sambil menyebar kurir ke semua ruangan sekaligus. Dari jalur tercepat ke semua 61 titik lain, terbentuklah sebuah **Pohon** (*Shortest Path Tree*) — nggak ada jalan yang muter-muter sia-sia, semua pasti lurus menuju jalur tercepat!
   - Contoh: Mau ke `R506` di Lantai 5? Dijkstra langsung kasih petunjuk nama jalan: lewat `K1-U2 → K1-U1 → K1-T1`, masuk lift `LFT(1↑5)`, keluar di `K5-T2`. Total cuma **52 detik**!
2. **Algoritma Tarjan (Pendeteksi "Jalan Rawan Putus")**:
   - Tarjan itu seperti **inspektur keselamatan**. Dia ngecek: *"Kalau ada 1 titik atau 1 lorong ditutup, apakah ada mahasiswa yang bakal kejebak nggak bisa keluar?"*
   - Titik yang kalau ditutup bikin orang kejebak disebut **Titik Rawan (*Articulation Point*)**. Lorong yang kalau ditutup bikin ruangan terpisah disebut **Jembatan Kritis (*Bridge*)**.

## 3.3 Cerita 5 Skenario Eksperimen Kita
1. **Hari Biasa (Normal)**: Lift nyala, tangga aman, lorong lancar. Dari Pintu Utama ke `R506` cuma **52 detik**. Tiap lantai berbentuk cincin dan ada 2 tangga (Timur & Barat), jadi ada **0 titik rawan**.
2. **Mati Listrik (Lift Padam)**: Semua lift hilang dari peta. Ke `R506` wajib naik tangga 4 lantai, waktunya jadi **111 detik** (**2,14×** lebih lama).
3. **Mati Listrik Mau ke Perpustakaan Lt.4**: Normalnya **49 detik** pakai lift. Saat mati listrik jadi **89 detik** (**1,82×** lebih lama).
4. **Gangguan Ganda di Lantai 3** (S3 di poster):
   - Listrik mati, lalu koridor Utara (`K3-U2`) dan Selatan (`K3-S2`) di Lantai 3 tertutup bersamaan. Dari `R302` ke ruang sebelahnya `R303` biasanya cuma **8 detik**.
   - Sekarang kamu harus **memutar lewat lantai lain**, jadi **88 detik** (**11×** lebih lama). Tarjan menemukan **6 Titik Rawan** dan **8 Jembatan Kritis**.
   - **Kalau dosen tanya "kenapa lewat Lantai 2?"**: lewat Lantai 2 dan Lantai 4 waktunya **sama persis**, 88 detik. Program kebetulan memilih Lantai 2 lebih dulu.
5. **4 Ruang Terjebak (Terisolasi)**: Kalau **Tangga Timur ikut ditutup**, peta gedung **terbelah jadi 2 pulau**. Empat ruang di Lantai 3 (`R301, R302, R305, R306`) tidak bisa sampai ke pintu keluar.
