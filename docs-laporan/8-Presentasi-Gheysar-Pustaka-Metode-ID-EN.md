# Presentation Guide: Literature Review & Methodology

**Presenter:** Gheysar Vattan Firdaus Dalimunthe (`2607775`), Group 15

**Isi:** contekan 1 halaman, naskah bahasa Inggris + arti, penjelasan 3 gaya, dan tanya-jawab.

- **Formal** = bahasa laporan/poster. **STE** = kalimat pendek dan teknis. **ELI5** = bahasa paling gampang.
- Kotak bergaris tebal = kalimat yang diucapkan. Tabel = untuk kamu pahami, tidak perlu dibaca keras-keras.

## 1. One-Page Cheat Sheet / Contekan 1 Halaman

| Part | Remember this (EN) | Inti (ID) |
|---|---|---|
| **Literature 1: Graph** | Places are **vertices**. Paths are **edges**. Time and distance are **weights**. | Tempat = simpul. Jalan = sisi. Waktu dan jarak = bobot. |
| **Literature 2: Tarjan** | Finds **weak points**: articulation points and bridges. | Mencari titik dan jalan yang rawan memutus gedung. |
| **Literature 3: Dijkstra** | Finds the **fastest route** and builds a Shortest Path Tree. | Mencari rute tercepat dan membentuk pohon jalur terpendek. |
| **Method 1: Collect** | 1 tile = **0.8 m**. Walking speed = **1.2 m/s**. | Hitung petak, ubah ke meter, lalu ke detik. |
| **Method 2: Model** | **62** vertices, **78** edges, **180** directed arcs. | Gedung diubah menjadi graf. |
| **Method 3: Test** | **3** scenarios: normal, power outage, dual disruption. | Uji 3 kondisi dengan Dijkstra dan Tarjan. |

**One sentence to remember / Satu kalimat kunci:**

> **"Dijkstra tells us how long the route is. Tarjan tells us how fragile the building is."**
>
> *Dijkstra memberi tahu seberapa lama rutenya. Tarjan memberi tahu seberapa rapuh gedungnya.*

| Word | Cara baca | Arti |
|---|---|---|
| Dijkstra | DAIK-stra | nama algoritma rute terpendek |
| Tarjan | TAR-jen | nama algoritma titik rawan |
| vertex / vertices | VER-teks / VER-ti-siz | simpul (satu / banyak) |
| edge | EJ | sisi, jalan penghubung |
| weight / weighted | WEIT / WEI-ted | bobot / berbobot |
| articulation point | ar-tik-yu-LEI-syen point | titik rawan |
| corridor | KO-ri-dor | koridor |
| scenario | se-NA-ri-o | skenario |

### Be Careful With the Poster / Hati-hati dengan Teks Poster

- **"Comparing the total weight of the Shortest Path Tree"** (paragraf Dijkstra). Yang sebenarnya dibandingkan adalah **waktu rute** asal ke tujuan, bukan total bobot seluruh pohon. Ucapkan: *"We compare the travel time of the route before and after the disruption."*
- **References:** Brélaz (1979), Mähönen (2004), serta Welsh & Powell (1967) membahas pewarnaan graf yang sudah tidak dipakai. Lihat pertanyaan 8 di bagian 5.
- **Nomor skenario:** S3 di poster = S4 di aplikasi dan laporan. Saat presentasi, ikuti nomor poster.

<div class="pb"></div>

## 2. Full Script / Naskah Lengkap

**Opening / Pembuka**

> Good morning, everyone. My name is Gheysar. I will explain our **literature review** and our **methodology**.
>
> *Selamat pagi semuanya. Nama saya Gheysar. Saya akan menjelaskan kajian pustaka dan metode kami.*

**Literature Review / Kajian Pustaka**

> Our project uses three main ideas.
>
> **First, graph modeling.** We turn the building into a graph. Every place is a vertex. Every path is an edge. Each floor is a ring of corridors. Stairs and elevators connect the floors.
>
> **Second, Tarjan's algorithm.** It uses depth-first search to find weak points. An articulation point is a place that splits the building if we close it. A bridge is a path that does the same.
>
> **Third, Dijkstra's algorithm.** It finds the fastest route from one place to all other places. The result is a Shortest Path Tree.
>
> *Proyek kami memakai tiga gagasan utama. Pertama, pemodelan graf: gedung diubah menjadi graf, tempat menjadi simpul, jalan menjadi sisi. Tiap lantai berupa cincin koridor, dan tangga serta lift menghubungkan antarlantai. Kedua, algoritma Tarjan: memakai DFS untuk mencari titik rawan. Articulation point adalah tempat yang memecah gedung kalau ditutup. Bridge adalah jalan dengan akibat yang sama. Ketiga, algoritma Dijkstra: mencari rute tercepat dari satu tempat ke semua tempat lain. Hasilnya Shortest Path Tree.*

**Methodology / Metode**

> Our method has three stages.
>
> **Stage one is data collection.** We counted floor tiles on the evacuation map. One tile is zero point eight meters. We use a walking speed of one point two meters per second.
>
> **Stage two is graph modeling.** Our graph has sixty-two vertices. Each edge has two weights: time and distance. Going up the stairs takes twenty-two seconds per floor. Going down takes only fourteen.
>
> **Stage three is implementation and testing.** We built a 3D simulation and tested three scenarios: normal condition, power outage, and dual disruption.
>
> *Metode kami punya tiga tahap. Tahap satu, pengumpulan data: kami menghitung petak lantai pada denah evakuasi. Satu petak 0,8 meter, kecepatan jalan 1,2 meter per detik. Tahap dua, pemodelan graf: ada 62 simpul, dan tiap sisi punya dua bobot, waktu dan jarak. Naik tangga 22 detik per lantai, turun hanya 14. Tahap tiga, implementasi dan pengujian: kami membuat simulasi 3D dan menguji tiga skenario, yaitu normal, mati listrik, dan gangguan ganda.*

**Closing / Penutup dan oper ke teman**

> In short, Dijkstra tells us how long the route is, and Tarjan tells us how fragile the building is. Next, my friend will explain the results. Thank you.
>
> *Singkatnya, Dijkstra memberi tahu seberapa lama rutenya, dan Tarjan memberi tahu seberapa rapuh gedungnya. Selanjutnya teman saya akan menjelaskan hasilnya. Terima kasih.*

<div class="pb"></div>

## 3. Literature Review: Understand It / Pahami Kajian Pustaka

### Point 1. Layered Graph Modeling / Pemodelan Graf Berlapis

| Style | English | Indonesia |
|---|---|---|
| **Formal** | A building is represented as a graph G = (V, E). V is a non-empty set of vertices and E is a set of edges. Each floor forms a cycle, and vertical edges connect the floors. | Gedung direpresentasikan sebagai graf G = (V, E). V adalah himpunan simpul tak kosong dan E himpunan sisi. Tiap lantai membentuk siklus, dan sisi vertikal menghubungkan antarlantai. |
| **STE** | A vertex is a place. An edge is a path between two places. A weight is the cost of the path. | Simpul adalah tempat. Sisi adalah jalan antara dua tempat. Bobot adalah biaya jalan itu. |
| **ELI5** | It is Google Maps inside a building. Rooms are dots and corridors are roads. | Seperti Google Maps di dalam gedung. Ruangan jadi titik, koridor jadi jalan. |

### Point 2. DFS Tree and Tarjan's Algorithm / Pohon DFS dan Algoritma Tarjan

| Style | English | Indonesia |
|---|---|---|
| **Formal** | Tarjan's algorithm compares the discovery time `disc` with the low-link value `low`. It runs in linear time, O(V + E). | Algoritma Tarjan membandingkan waktu kunjungan `disc` dengan nilai `low`. Waktunya linear, O(V + E). |
| **STE** | The algorithm visits each vertex once. It checks if a second path exists. If no second path exists, it marks a weak point. | Algoritma mengunjungi tiap simpul satu kali. Algoritma memeriksa apakah ada jalan kedua. Jika tidak ada, algoritma menandai titik rawan. |
| **ELI5** | A safety inspector asks: "If I close this door, is anyone trapped?" | Inspektur bertanya: "Kalau pintu ini ditutup, ada yang terjebak tidak?" |

- `disc[u]` = nomor urut saat simpul dikunjungi. `low[u]` = nomor paling awal yang masih bisa dicapai lewat jalan lain.
- Bridge jika `low[v] > disc[u]`. Articulation point jika `low[v] ≥ disc[u]` (khusus akar: punya 2 anak atau lebih).

<div class="fig">
<svg viewBox="0 0 640 170" xmlns="http://www.w3.org/2000/svg" font-family="Inter,sans-serif" font-size="12">
<g fill="none" stroke="#222" stroke-width="2"><rect x="60" y="35" width="180" height="80" rx="4"/></g>
<g fill="#fff" stroke="#222" stroke-width="2"><circle cx="60" cy="35" r="11"/><circle cx="240" cy="35" r="11"/><circle cx="60" cy="115" r="11"/><circle cx="240" cy="115" r="11"/><circle cx="150" cy="35" r="11"/><circle cx="150" cy="115" r="11"/></g>
<text x="150" y="80" text-anchor="middle" font-weight="600">0 weak points</text>
<text x="150" y="155" text-anchor="middle">Ring: always a second way / Cincin: selalu ada jalan lain</text>
<g stroke="#222" stroke-width="2"><path d="M400 75H580"/></g>
<g stroke="#222" stroke-width="2"><circle cx="400" cy="75" r="11" fill="#fff"/><circle cx="490" cy="75" r="13" fill="#b3261e"/><circle cx="580" cy="75" r="11" fill="#fff"/></g>
<text x="490" y="45" text-anchor="middle" font-weight="600" fill="#b3261e">articulation point</text>
<text x="445" y="100" text-anchor="middle">bridge</text><text x="535" y="100" text-anchor="middle">bridge</text>
<text x="490" y="155" text-anchor="middle">Line: close the middle, it splits / Garis: tutup tengah, putus</text>
</svg>
</div>

### Point 3. Dijkstra's Algorithm / Algoritma Dijkstra

| Style | English | Indonesia |
|---|---|---|
| **Formal** | Dijkstra's algorithm solves the single-source shortest path problem on a graph with non-negative weights. It is greedy and forms a Shortest Path Tree. | Algoritma Dijkstra menyelesaikan masalah jalur terpendek dari satu sumber pada graf berbobot tak negatif. Sifatnya greedy dan membentuk Shortest Path Tree. |
| **STE** | Start with zero. Select the nearest unvisited vertex. Update its neighbors. Repeat for all vertices. | Mulai dari nol. Pilih simpul terdekat yang belum dikunjungi. Perbarui tetangganya. Ulangi untuk semua simpul. |
| **ELI5** | It is a GPS. It always checks the closest place first. | Seperti GPS. Selalu memeriksa tempat paling dekat dulu. |

**Quick example / Contoh cepat:** A→B = 5, A→C = 2, C→B = 1. The direct way costs 5. The way through C costs 2 + 1 = **3**, so Dijkstra selects A→C→B.

<div class="pb"></div>

## 4. Methodology: Understand It / Pahami Metode

### Stage 1. Data Collection / Pengumpulan Data

| Style | English | Indonesia |
|---|---|---|
| **Formal** | Horizontal distance is derived from tile counts on the official evacuation map, at 0.8 m per tile. Time is distance divided by 1.2 m/s. | Jarak horizontal diturunkan dari jumlah petak pada denah evakuasi resmi, 0,8 m per petak. Waktu adalah jarak dibagi 1,2 m/s. |
| **STE** | Count the tiles. Multiply by 0.8 to get meters. Divide by 1.2 to get seconds. | Hitung petak. Kalikan 0,8 untuk meter. Bagi 1,2 untuk detik. |
| **ELI5** | We counted floor tiles, so we did not just guess the distance. | Kami menghitung petak lantai, jadi jaraknya bukan asal tebak. |

**Example / Contoh:** 13 tiles × 0.8 = 10.4 m. Then 10.4 ÷ 1.2 = **8.67 s**.

### Stage 2. Graph Modeling / Pemodelan Graf

| Vertices / Simpul | Count | | Weight / Bobot | Time | Distance |
|---|---:|---|---|---:|---:|
| Classrooms / Kelas | 34 | | Corridor / Koridor | distance ÷ 1.2 | tiles × 0.8 |
| Library / Perpustakaan | 1 | | Stairs up / Naik tangga | 22 s | 14 m |
| Restrooms / Toilet | 5 | | Stairs down / Turun tangga | 14 s | 14 m |
| Stair accesses / Tangga | 10 | | Elevator / Lift | 12 + 3 × floors s | 4 × floors m |
| Elevator accesses / Lift | 10 | | | | |
| Doors / Pintu | 2 | | | | |
| **Total** | **62** | | | | |

**Example / Contoh:** elevator from floor 1 to 5 = 12 + 3 × 4 = **24 s**. *Asymmetric* means up and down have different times (22 s and 14 s).

### Stage 3. Implementation and Testing / Implementasi dan Pengujian

| Poster | Condition / Kondisi | Route / Rute | Question / Yang diuji |
|---|---|---|---|
| **S1** | Normal, all active / semua aktif | PU → R506 | Baseline / pembanding |
| **S2** | Power outage, elevators off / lift mati | PU → R506 | How much slower? / Seberapa lebih lama? |
| **S3** | Elevators off, K3-U2 and K3-S2 blocked | R302 → R303 | Is there a detour? / Ada jalan memutar? |

- **PU** = main door (*Pintu Utama*). **K3-U2** = floor 3, north corridor, segment 2. **K3-S2** = floor 3, south corridor, segment 2.
- Hasil singkat kalau ditanya: S1 = **52 s**, S2 = **111.33 s (2.14×)**, S3 = **88 s (11×)** dengan **6** articulation points dan **8** bridges.

## 5. Questions You May Get / Kemungkinan Pertanyaan

**1. Why do you use two algorithms? / Kenapa dua algoritma?**

> They answer different questions. Dijkstra measures the route. Tarjan checks the structure.
>
> *Pertanyaannya berbeda. Dijkstra mengukur rute, Tarjan memeriksa struktur.*

**2. What is the connection with trees? / Apa hubungannya dengan pohon?**

> Both algorithms build a tree. Dijkstra builds a Shortest Path Tree. Tarjan builds a DFS tree. With 62 vertices, each tree has 61 edges.
>
> *Keduanya membentuk pohon: Shortest Path Tree dan pohon DFS. Dengan 62 simpul, masing-masing punya 61 sisi.*

**3. Why Dijkstra and not BFS? / Kenapa bukan BFS?**

> BFS counts the number of edges. Our edges have different weights, so we need Dijkstra.
>
> *BFS hanya menghitung jumlah sisi. Bobot sisi kami berbeda-beda, jadi perlu Dijkstra.*

**4. Is all the data measured? / Apakah semua data hasil ukur?** *(paling penting, jawab jujur)*

> No. Ten of the fifty-two corridor segments are measured from the map of floors one and two. The other forty-two are proportional estimates. Stair and elevator times are assumptions. We can update them with a stopwatch test.
>
> *Tidak. 10 dari 52 ruas koridor diukur dari denah lantai 1 dan 2. Sisanya, 42 ruas, adalah estimasi proporsional. Waktu tangga dan lift adalah asumsi. Nilainya bisa diperbarui dengan uji stopwatch.*

**5. Does your code use a priority queue? / Kodenya memakai priority queue?**

> No. O(E log V) is the complexity with a priority queue. Our program uses a simple linear search, so it is O(V squared). With 62 vertices, the result is the same and it is still fast.
>
> *Tidak. O(E log V) berlaku dengan priority queue. Program kami memakai pencarian linear, jadi O(V²). Dengan 62 simpul, hasilnya sama dan tetap cepat.*

**6. What is the difference between an articulation point and a bridge? / Apa bedanya?**

> An articulation point is a vertex. A bridge is an edge. If we remove either one, the graph splits.
>
> *Articulation point adalah simpul, bridge adalah sisi. Kalau salah satunya dihapus, graf terpecah.*

**7. Why is Dijkstra directed but Tarjan undirected? / Kenapa grafnya berbeda?**

> For Dijkstra, direction matters because going up is slower than going down. For Tarjan, we only ask if two places are connected.
>
> *Untuk Dijkstra arah penting karena naik lebih lambat daripada turun. Untuk Tarjan kami hanya bertanya apakah dua tempat terhubung.*

**8. Why are there graph coloring papers in the references? / Kenapa ada referensi pewarnaan graf?**

> They come from an earlier version of our project. The final version does not use graph coloring.
>
> *Itu dari versi awal proyek kami. Versi akhir tidak memakai pewarnaan graf.*

**If you do not know the answer / Kalau tidak tahu jawabannya:**

> That is a good question. We have not tested that yet, but we can add it to the model.
>
> *Pertanyaan bagus. Kami belum mengujinya, tetapi bisa ditambahkan ke model.*
