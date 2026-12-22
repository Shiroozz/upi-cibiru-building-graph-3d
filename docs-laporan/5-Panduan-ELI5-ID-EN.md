# Panduan Presentasi ELI5 (Explain Like I'm 5) — ID & EN

**Proyek:** Gedung Baru 5 Lantai 3D (Kelompok 15, UPI Cibiru)  
**Tujuan:** Biar siapa pun — dosen, teman, atau orang awam — langsung paham dalam **60 detik**.

---

## Bagian A — Versi Bahasa Indonesia (Santai & Jelas)

### 1. Kita Sebenarnya Bikin Apa?
Bayangkan gedung 5 lantai seperti **peta Google Maps di dalam gedung**:
- Setiap **ruangan, tangga, lift, toilet, dan pintu** = **titik (simpul)**. Total ada **62 titik**.
- Setiap **koridor, tangga, dan lift** yang menghubungkan titik = **jalan (sisi)**. Total ada **78 jalan dua arah** (`180` arah kalau lift langsung lompat lantai ikut dihitung).

### 2. Kenapa Pakai Petak Keramik (`0,8 m`)?
Biar nggak asal nebak! Teman kami mengukur langsung **ubin keramik** dari foto denah evakuasi gedung:
- **1 petak ubin = 80 cm (`0,8 m`)**.
- Kalau ada 10 petak, berarti jaraknya `10 × 0,8 = 8 meter`.
- Nah, kalau orang jalan normal itu kira-kira **`1,2 meter per detik`**, jadi waktu jalannya tinggal **`jarak ÷ 1,2`**!
- Contoh gampang: dari **Pintu Utama (`PU`, Utara)** ke **Tangga Timur (`TT1`)** = **`28,5 petak` = `22,8 m` ≈ `19 detik`**.

### 3. Dua Algoritma Keren di Baliknya
- **Dijkstra = GPS Terpintar:** Cari jalur paling oke! Bisa pilih mode:
  - **Waktu Tercepat (dtk):** kadang lebih enak **turun tangga** (`14 dtk`) daripada nunggu lift (`19,7 dtk`).
  - **Jarak Terpendek (m):** lift itu lurus (`9,6 m`), lebih pendek dari belokan tangga (`14 m`).
- **Tarjan = Detektif Titik Rawan:** Cari titik mana (*Articulation Point*) atau jalan mana (*Bridge*) yang **kalau ditutup, gedung langsung putus**.

### 4. Cerita 5 Skenario (Skrip Ngomong 45 Detik)
1. **S1 Normal (`PU → R506`):** Naik lift super cepat: **`49,6 m` (`42 petak`) ≈ `52 detik`**. Nol titik rawan!
2. **S2 Mati Listrik (`PU → R506`):** Lift mati, wajib tangga. Jadi **`84,0 m` ≈ `111,3 detik`** (`2,14×` lebih lama), tapi **tetap aman** karena ada 2 tangga (Barat & Timur).
3. **S3 Mati Listrik ke Perpus (`PU → PERPUS`):** Jalan kaki naik ke Lt.4: **`70,0 m` ≈ `89,3 detik`**.
4. **S4 Gangguan Ganda (Lt.3 Diblok Kiri & Kanan):** Mau ke ruang seberang (`R302 → R303`) yang tadinya cuma `8 detik`, **terpaksa muter lewat lantai lain!** Jaraknya melonjak jadi **`90,4 m` (`78 petak`) ≈ `88 detik`** (`11×` lebih lama!), dan muncul **6 titik rawan + 8 jalan kritis**.
5. **S5 Sayap Terisolasi (Tangga Timur Ikut Ditutup):** **MAMPET TOTAL (`UNREACHABLE`)!** Gedung terbelah jadi **2 pulau terpisah**, dan **4 kelas (`R301, R302, R305, R306`) terkunci**.

*Catatan:* S3 di poster (Gangguan Ganda) = S4 di daftar ini.

### 5. Pesan Kunci untuk Penutup Presentasi
> *"Selama kedua tangga bebas hambatan, gedung ini tahan banting bahkan saat mati listrik. Bahaya terbesar baru muncul kalau koridor + satu tangga sama-sama terhalang."*

---

## Part B — English Version (Simple & Clear)

### 1. What Did We Build?
Think of it like **indoor Google Maps** for a 5-story campus building:
- Every **room, stair, elevator, toilet, and entrance** is a **dot (vertex)** — **62 dots** total.
- Every **hallway, stair, and elevator shaft** connecting them is a **road (edge)** — **78 two-way roads** (`180` directed moves).

### 2. Why Tile Counts (`0.8 m`)?
Instead of guessing numbers, we counted real **floor tiles** from the official evacuation maps:
- **1 tile = 80 cm (`0.8 m`)**.
- Normal student walking speed = **`1.2 m/s`**, so `walking time = distance ÷ 1.2`.
- Example: **Main Entrance (`PU`, North)** to **East Stair (`TT1`)** = **`28.5 tiles` = `22.8 m` ≈ `19.0 s`**.

### 3. Two Algorithms Doing the Heavy Lifting
- **Dijkstra = Smart GPS:** Finds the best route by **Fastest Time (s)** or **Shortest Distance (m)**. Example (`R301 → R201` going down 1 floor): Fastest picks **Stairs** (`22.7 s`), Shortest picks **Elevator** (`20.0 m`).
- **Tarjan = Weak-Point Detective:** Flags critical nodes (*Articulation Points*) and corridors (*Bridges*) whose removal splits the building apart.

### 4. Five-Scenario Storyline
1. **S1 Normal (`PU → R506`):** Elevator takes **`49.6 m` (`42 tiles`) ≈ `52.0 s`**, zero weak points.
2. **S2 Power Outage (`PU → R506`):** Stairs only — **`84.0 m` ≈ `111.3 s`** (`2.14×` slower), still safe.
3. **S3 Power Outage to Library (`PU → PERPUS`):** **`70.0 m` ≈ `89.3 s`**.
4. **S4 Dual Blockage (F3):** Normal `8 s` trip becomes **`90.4 m` (`78 tiles`) ≈ `88.0 s`** (`11×` slower!) with **6 APs & 8 Bridges**.
5. **S5 Isolated Wing (East Stair Closed):** **`UNREACHABLE`** — splits into **2 disconnected components**, locking **4 rooms (`R301, R302, R305, R306`)**.

*Note:* Poster S3 (Dual Disruption) = S4 in this list.
