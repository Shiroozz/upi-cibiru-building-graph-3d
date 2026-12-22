# Group Presentation Guide / Panduan Presentasi Kelompok

**Group 15, 1A Computer Engineering, UPI Cibiru:** Gheysar Vattan Firdaus Dalimunthe (`2607775`), Maulana Akbar (`2608319`), Muhammad Syafiq Ghazwani (`2603698`), Aric Rashad (`2606080`)

**Isi:** mengikuti urutan poster. Tiap bagian punya naskah bahasa Inggris, arti, dan penjelasan 3 gaya.

- Kotak bergaris tebal = kalimat yang diucapkan. Tabel = untuk dipahami, tidak perlu dibaca keras-keras.
- **Formal** = bahasa poster. **STE** = kalimat pendek dan teknis. **ELI5** = bahasa paling gampang.

## 1. Know This First / Pahami Ini Dulu

> **"We turned a 5-story building into a map. Then we tested what happens when the elevators stop and corridors are blocked."**
>
> *Kami mengubah gedung 5 lantai menjadi peta. Lalu kami menguji apa yang terjadi saat lift mati dan koridor tertutup.*

| Poster scenario | Route | Time | Distance | Compared to normal | Weak points |
|---|---|---:|---:|---:|---:|
| **S1** Normal | PU → R506 | **52.00 s** | 49.6 m | 1.00× | 0 AP, 0 bridges |
| **S2** Power outage | PU → R506 | **111.33 s** | 84.0 m | **2.14×** | 0 AP, 0 bridges |
| **S3** Dual disruption | R302 → R303 | **88.00 s** | 90.4 m | **11.00×** (normal 8 s) | **6 AP, 8 bridges** |

| Symbol | English | Indonesia |
|---|---|---|
| **PU / PB** | Main door (north) / side door (west) | Pintu Utama (utara) / Pintu Samping (barat) |
| **TT / TB** | East stairs / west stairs | Tangga Timur / Tangga Barat |
| **LFT / LFB** | East elevator / west elevator | Lift Timur / Lift Barat |
| **K3-U2** | Floor 3, north corridor, segment 2 | Koridor Lt.3, sisi Utara, ruas 2 |
| **AP** | Articulation point: a place that splits the building if closed | Titik rawan: kalau ditutup, gedung terpecah |
| **Bridge** | A path that splits the building if closed | Jalan kritis: kalau ditutup, gedung terpecah |

**Cara baca:** Dijkstra = DAIK-stra. Tarjan = TAR-jen. Vertices = VER-ti-siz. Edge = EJ. Articulation = ar-tik-yu-LEI-syen.

## 2. Introduction / Pendahuluan

> Good morning, everyone. We are Group 15. Our project is about the New Building at UPI Cibiru. It has five floors, thirty-four classrooms, and one library.
>
> Sometimes the power goes out and the elevators stop. Sometimes a corridor is closed. So we ask two questions. How can we model the building as a graph? And how strong is the building when something goes wrong?
>
> *Selamat pagi semuanya. Kami Kelompok 15. Proyek kami tentang Gedung Baru UPI Cibiru, dengan 5 lantai, 34 kelas, dan 1 perpustakaan. Kadang listrik padam dan lift berhenti. Kadang koridor ditutup. Jadi ada dua pertanyaan: bagaimana memodelkan gedung sebagai graf, dan seberapa tahan gedung ini saat ada gangguan?*

| Style | English | Indonesia |
|---|---|---|
| **Formal** | This study models the building as a weighted graph and evaluates its connectivity resilience under disruption. | Studi ini memodelkan gedung sebagai graf berbobot dan menilai ketahanan konektivitasnya saat ada gangguan. |
| **STE** | The study finds the fastest route. The study finds the weak points. | Studi ini mencari rute tercepat. Studi ini mencari titik rawan. |
| **ELI5** | If the elevator stops, can you still get to class? How long does it take? | Kalau lift mati, masih bisa ke kelas tidak? Berapa lama? |

## 3. Literature Review / Kajian Pustaka

> We use three ideas. First, a graph: places are vertices and paths are edges. Second, Tarjan's algorithm finds weak points. Third, Dijkstra's algorithm finds the fastest route and builds a Shortest Path Tree.
>
> *Kami memakai tiga gagasan. Pertama, graf: tempat adalah simpul, jalan adalah sisi. Kedua, algoritma Tarjan mencari titik rawan. Ketiga, algoritma Dijkstra mencari rute tercepat dan membentuk Shortest Path Tree.*

| Style | English | Indonesia |
|---|---|---|
| **Formal** | Dijkstra solves single-source shortest paths on non-negative weights. Tarjan finds cut vertices and bridges in O(V + E). | Dijkstra menyelesaikan jalur terpendek satu sumber pada bobot tak negatif. Tarjan menemukan cut vertex dan bridge dalam O(V + E). |
| **STE** | Dijkstra measures the route. Tarjan checks the structure. | Dijkstra mengukur rute. Tarjan memeriksa struktur. |
| **ELI5** | Dijkstra is a GPS. Tarjan is a safety inspector. | Dijkstra itu GPS. Tarjan itu inspektur keselamatan. |

## 4. Methodology / Metode

> Our method has three stages. First, we collect data: one tile is zero point eight meters, and walking speed is one point two meters per second. Second, we build the graph with sixty-two vertices. Third, we test three scenarios in a 3D simulation.
>
> *Metode kami punya tiga tahap. Pertama, mengumpulkan data: satu petak 0,8 meter dan kecepatan jalan 1,2 meter per detik. Kedua, membangun graf dengan 62 simpul. Ketiga, menguji tiga skenario dalam simulasi 3D.*

| Style | English | Indonesia |
|---|---|---|
| **Formal** | G = (V, E, W) has 62 vertices, 78 undirected edges, and 180 directed arcs, with time and distance weights. | G = (V, E, W) memiliki 62 simpul, 78 sisi tak berarah, dan 180 busur berarah, dengan bobot waktu dan jarak. |
| **STE** | Stairs up: 22 s. Stairs down: 14 s. Elevator: 12 s wait, plus 3 s per floor. | Naik tangga: 22 dtk. Turun tangga: 14 dtk. Lift: tunggu 12 dtk, tambah 3 dtk per lantai. |
| **ELI5** | We count tiles, turn them into meters, then into seconds. | Hitung petak, ubah jadi meter, lalu jadi detik. |

**62 = 34 classrooms + 1 library + 5 restrooms + 10 stair accesses + 10 elevator accesses + 2 doors**

## 5. Results / Hasil

### S1. Normal Condition / Kondisi Normal

> In scenario one, everything works. From the main door to room R506, the fastest way is the elevator. It takes fifty-two seconds. There are no weak points.
>
> *Di skenario satu semuanya berfungsi. Dari Pintu Utama ke R506, cara tercepat adalah lift. Waktunya 52 detik. Tidak ada titik rawan.*

**Route / Rute:** PU → R102 → R101 → TT1 → LFT1 → LFT5 → TT5 → R506

**Calculation / Hitungan:** corridors 19.00 + elevator access 2.33 + elevator 24.00 + elevator access 2.33 + corridor 4.33 = **52.00 s**

### S2. Power Outage / Mati Listrik

> In scenario two, the elevators are off, so we take the east stairs. The time goes up from fifty-two to about one hundred eleven seconds. That is two point one four times longer. But the building is still safe: there are still no weak points.
>
> *Di skenario dua lift mati, jadi lewat Tangga Timur. Waktunya naik dari 52 menjadi sekitar 111 detik, atau 2,14 kali lebih lama. Tetapi gedung masih aman: tetap tidak ada titik rawan.*

**Route / Rute:** PU → R102 → R101 → TT1 → TT2 → TT3 → TT4 → TT5 → R506

**Calculation / Hitungan:** corridors 23.33 + stairs 4 × 22 = 88.00, total **111.33 s**. Ratio 111.33 ÷ 52 = **2.14×**

### S3. Dual Disruption / Gangguan Ganda

> Scenario three is the most interesting. The elevators are off, and two corridors on floor three are blocked. Room R302 and room R303 are neighbors. Normally it takes only eight seconds. Now we must go down to floor two and come back up. It takes eighty-eight seconds. That is eleven times longer. Tarjan finds six articulation points and eight bridges.
>
> *Skenario tiga paling menarik. Lift mati dan dua koridor di lantai 3 tertutup. R302 dan R303 bersebelahan, normalnya hanya 8 detik. Sekarang harus turun ke lantai 2 lalu naik lagi, jadi 88 detik, atau 11 kali lipat. Tarjan menemukan 6 articulation point dan 8 bridge.*

**Route / Rute:** R302 → R301 → TT3 → TT2 → R201 → R202 → R203 → R204 → TB2 → TB3 → R304 → R303

**Calculation / Hitungan:** corridors 52.00 + stairs down 14.00 + stairs up 22.00 = **88.00 s**

**6 AP:** R301, TT3, R305, R304, TB3, R307

| Style | English | Indonesia |
|---|---|---|
| **Formal** | Removing both corridor segments breaks the floor 3 cycle. The graph stays connected but is no longer 2-connected. | Hilangnya dua ruas koridor memutus siklus lantai 3. Graf tetap terhubung, tetapi tidak lagi 2-connected. |
| **STE** | The building has one component. No room is isolated. One more closure can isolate rooms. | Gedung punya satu komponen. Tidak ada ruang terisolasi. Satu penutupan lagi dapat mengisolasi ruang. |
| **ELI5** | A ring always has a second way. Cut the ring twice, and you get dead ends. | Cincin selalu punya jalan lain. Potong di dua tempat, jadilah jalan buntu. |

## 6. Conclusion / Kesimpulan

> To conclude, we successfully modeled the building as a weighted graph. In a power outage, the building is slower but still safe. The real danger is a combination of problems. So, please keep the stairs and corridors clear. Thank you. Do you have any questions?
>
> *Kesimpulannya, kami berhasil memodelkan gedung sebagai graf berbobot. Saat listrik padam, gedung lebih lambat tetapi tetap aman. Bahaya sebenarnya adalah gabungan beberapa gangguan. Jadi, jaga tangga dan koridor tetap bebas hambatan. Terima kasih. Ada pertanyaan?*

## 7. Questions and Answers / Tanya-Jawab

**1. Is all the data measured? / Apakah semua data hasil ukur?** *(semua anggota wajib tahu)*

> No. Ten of fifty-two corridor segments are measured from the map of floors one and two. The others are proportional estimates. Stair and elevator times are assumptions.
>
> *Tidak. 10 dari 52 ruas koridor diukur dari denah lantai 1 dan 2. Sisanya estimasi proporsional. Waktu tangga dan lift adalah asumsi.*

**2. Why does S3 go through floor 2, not floor 4? / Kenapa lewat lantai 2, bukan lantai 4?**

> Both routes take exactly eighty-eight seconds. It is a tie, and our program selects floor two first.
>
> *Kedua rute sama-sama 88 detik. Hasilnya seri, dan program kami memilih lantai 2 lebih dulu.*

**3. When do rooms become isolated? / Kapan ruangan terisolasi?**

> If we also close the east stairs in scenario three, four rooms are cut off: R301, R302, R305, and R306.
>
> *Kalau Tangga Timur juga ditutup di skenario tiga, empat ruang terputus: R301, R302, R305, dan R306.*

**4. What is the connection with trees? / Apa hubungannya dengan pohon?**

> Dijkstra builds a Shortest Path Tree. Tarjan builds a DFS tree. With 62 vertices, each tree has 61 edges.
>
> *Dijkstra membentuk Shortest Path Tree, Tarjan membentuk pohon DFS. Dengan 62 simpul, masing-masing punya 61 sisi.*

**5. Why is the fastest route not always the shortest? / Kenapa tercepat tidak selalu terpendek?**

> From R301 to R201, the stairs take 22.67 seconds for 24.4 meters. The elevator route is only 20 meters, but it takes 28.33 seconds because we must wait.
>
> *Dari R301 ke R201, tangga butuh 22,67 detik untuk 24,4 meter. Rute lift hanya 20 meter, tetapi butuh 28,33 detik karena harus menunggu.*

**6. How can the building be improved? / Apa saran perbaikannya?**

> Keep both stairs open, and do not block two corridors on the same floor at the same time.
>
> *Jaga kedua tangga tetap terbuka, dan jangan menutup dua koridor di lantai yang sama secara bersamaan.*

## 8. Be Careful With the Poster / Hati-hati dengan Teks Poster

- **"Five restrooms on each floor (T1–T5)"** di bagian Results salah. Yang benar satu per lantai, total lima. Ucapkan: *"one restroom on each floor, five in total."*
- **"LB/LT"** di Results = **LFB/LFT** di bagian lain. Keduanya berarti lift Barat/Timur.
- **References** masih memuat tiga makalah pewarnaan graf (Brélaz, Mähönen, Welsh & Powell). Jika ditanya: *"They come from an earlier version of our project. The final version does not use graph coloring."*
- **Nomor skenario:** S3 di poster = S4 di aplikasi dan laporan. Aplikasi juga punya S3 lain (PU → Perpustakaan) dan S5 (ruang terisolasi). Saat presentasi, ikuti nomor poster.
