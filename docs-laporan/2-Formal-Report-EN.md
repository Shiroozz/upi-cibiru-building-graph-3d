# Formal Report — Weighted Graph Modeling and Mobilization Route Resilience Analysis of the 5-Story Building at UPI Cibiru Campus

**Research Title:**  
*Weighted Graph Modeling and Mobilization Route Resilience Analysis of the New 5-Story Building at UPI Cibiru Campus Using Dijkstra's Algorithm (Shortest Path Tree) and Tarjan's Algorithm*

**Course:** Discrete Mathematics — Tree Applications  
**Team:** Group 15  
**Campus:** Universitas Pendidikan Indonesia (UPI), Cibiru Campus  
**Members:**
- Gheysar Vattan Firdaus Dalimunthe (`2607775`)
- Maulana Akbar (`2608319`)
- Muhammad Syafiq Ghazwani (`2603698`)
- Aric Rashad (`2606080`)

**Finalization Date:** December 21, 2026 (revised December 22, 2026)

---

## Abstract

This report models horizontal and vertical mobilization routes in the New 5-Story Building (Academic Building B) at UPI Cibiru Campus as a weighted graph $G = (V, E, w)$. Unlike the earlier prototype with hardcoded travel times, the finalized model uses **field-measured physical distance** (floor tile counts at $1\ \text{tile} = 0.8\ \text{m}$) as the single source of truth. Horizontal walking time is automatically derived using a normal student walking speed of $v = 1.2\ \text{m/s}$, while vertical transitions are parameterized separately as explicit estimation assumptions for stairs and elevators. The graph contains $|V| = 62$ vertices, $|E| = 78$ undirected edges, and $|A| = 180$ directed arcs covering 35 functional rooms (34 classrooms and 1 Library). Route optimization uses Dijkstra's algorithm (*Shortest Path Tree*) supporting two modes (**Fastest Time** and **Shortest Distance**), and structural resilience is evaluated with Tarjan's algorithm (*Articulation Points*, *Bridges*, and connected components). Across five scenarios (S1–S5), the building remains fully redundant under normal operation and power outage ($\text{AP} = 0,\ \text{Br} = 0$), degrades sharply under dual Floor 3 corridor blockage ($\text{AP} = 6,\ \text{Br} = 8$, $11.00\times$ travel time), and disconnects into 2 components with 4 isolated rooms (`R301, R302, R305, R306`) when the East Stairwell (`TT`) is also closed.

---

## 1. Introduction & Building Orientation

Campus mobilization and emergency evacuation require measurable routing models capable of detecting single points of failure. The finalized model enforces two foundational rules:

1. **Distance as the Source of Truth:** Horizontal spans are transcribed directly in tile units from the official evacuation maps of Academic Building B (Floors 1–2) and converted to meters.
2. **Accurate Geographic Orientation:** The 3D building root group is rotated $-90^\circ$ (pure rigid rotation, no mirroring) around the vertical ($+Y$) axis so world directions match field orientation:
   - **North (`U`, $-Z$):** Front wing containing the **Main Entrance (`PU`)** and 4 rooms per floor (F1–F3).
   - **South (`S`, $+Z$):** Rear wing containing the **Toilet blocks (`T1–T5`)** and 3 rooms per floor.
   - **East (`T`, $+X$):** Right vertical core containing **East Stair (`TT`)** and **East Elevator (`LFT`)**.
   - **West (`B`, $-X$):** Left vertical core containing **West Stair (`TB`)**, **West Elevator (`LFB`)**, and **Side Entrance (`PB`)** on Floor 1.

Note: This report uses the display codes (`PU`, `PB`, `TT`, `LFT`, `TB`, `LFB`). The internal IDs in `graph-engine.js` (`PB`, `PS`, `TU`, `LU`, `TS`, `LS`, in the same order) are retained for code compatibility, while all UI labels and street descriptions reflect the corrected geographic directions.

---

## 2. Methodology & Weight Calibration

### 2.1 Core Constants & Assumptions

| Parameter | Value | Description |
|---|---:|---|
| Tile scale (`TILE_SIZE_M`) | `0.8 m/tile` | Measured from official Floor 1–2 evacuation maps (`1 tile = 80 cm`) |
| Walking speed (`WALK_SPEED_MPS`) | `1.2 m/s` | Normal student walking speed along flat corridors |
| Stair climb (`stairUpTimeS` / `stairDistM`) | `22.0 s` / `14.0 m` | Separate vertical estimation per floor |
| Stair descent (`stairDownTimeS` / `stairDistM`) | `14.0 s` / `14.0 m` | Asymmetric vertical estimation per floor |
| Elevator wait (`liftWaitTimeS`) | `12.0 s` | Cabin waiting and boarding overhead |
| Elevator travel (`liftPerFloorTimeS` / `liftPerFloorDistM`) | `3.0 s` / `4.0 m` | Per-floor travel time and vertical shaft distance |

Horizontal conversion equations:
$$d_e = t_e \times 0.8\ \text{m}, \qquad w_{\text{time}}(e) = \frac{d_e}{1.2}\ \text{s}$$

### 2.2 Field Measurement Registry (`FIELD_MEASUREMENTS`)

| Floor | Measured Segment | Tiles | Distance (`× 0.8`) | Est. Time (`/ 1.2`) | Provenance |
|---|---|---:|---:|---:|---|
| F1 | `PU` → mid corridor (`K1-U2`) | 8.0 | 6.4 m | 5.33 s | Measured |
| F1 | Mid corridor → left stair turn (`K1-U1`) | 13.0 | 10.4 m | 8.67 s | Measured |
| F1 | Turn (`6`) + left stair stub (`1.5`) (`K1-T1`) | 7.5 | 6.0 m | 5.00 s | Measured |
| **F1** | **Total `PU → TT1`** | **28.5** | **22.8 m** | **19.00 s** | **Measured** |
| F1 | Stub (`1.5`) + right stair side turn (`5`) (`K1-B2`) | 6.5 | 5.2 m | 4.33 s | Measured |
| F1 | Turn → Institutional Cooperation Room (`K1-B3`) | 5.0 | 4.0 m | 3.33 s | Measured |
| **F1** | **Total `TB1 → R107`** | **11.5** | **9.2 m** | **7.67 s** | **Measured** |
| F2 | Left stair stub (`1.5`) + turn to main hall (`5`) (`K2-T1`, `K2-T2`) | 6.5 | 5.2 m | 4.33 s | Measured |
| F2 | Straight corridor left → center lift/toilet (`K2-S1 + K2-S2`) | 19.0 | 15.2 m | 12.67 s | Measured |
| F2 | Straight corridor center → right (`R207` Language Lab, `K2-S3`) | 13.0 | 10.4 m | 8.67 s | Measured |
| **F2** | **Total Main Straight Corridor (`R205 → R207`)** | **32.0** | **25.6 m** | **21.33 s** | **Measured** |
| F2 | West stub toward left classroom (map reference) | 6.0 | 4.8 m | 4.00 s | Measured |
| F1–F5 | Elevator lobby access (`AL{f}-T` / `AL{f}-B`, range `2–5 tiles` / `1.6–4.0 m`) | 3.5 (mid) | 2.8 m | 2.33 s | Measured (range) |

Out of 52 horizontal corridor segments across all 5 floors, **10 segments** are directly measured from Floor 1–2 photos and **42 segments** (including all of Floors 3–5) scale proportionally to the measured $32\text{-tile} = 25.6\ \text{m}$ straight span and carry `isEstimated: true` (`~est` in the UI).

### 2.3 Graph Inventory & Handshaking Lemma Check

Normal state:
- **Vertices ($|V| = 62$):** 34 classrooms + 1 Library (`PERPUS`, F4) + 5 toilet blocks (`T1–T5`) + 10 stair landings (`TT1–TT5`, `TB1–TB5`) + 10 elevator lobbies (`LFT1–LFT5`, `LFB1–LFB5`) + 2 entrances (`PU`, `PB`).
- **Undirected edges ($|E| = 78$):** 52 ring corridors + 10 elevator lobby accesses + 8 stairwell segments + 8 shaft links.
- **Directed arcs ($|A| = 180$):** $(52 + 10 + 8) \times 2 = 140$ bidirectional arcs + $2 \times (5 \times 4) = 40$ direct multi-floor elevator arcs.
- **Handshaking Lemma:** $\sum_{v \in V} \deg(v) = 156 = 2|E|$, $\delta = 2$, $\Delta = 5$, $\bar{d} = 2.52$.

Blackout state (10 elevator vertices disabled): $|V| = 52$, $|E| = 60$, $|A| = 120$, $\sum \deg(v) = 120$, $\bar{d} = 2.31$.

---

## 3. Algorithms

1. **Dijkstra's Algorithm (*Shortest Path Tree*):** $O((|V|+|A|)\log|V|)$ in theory with a priority queue. The project code uses linear selection, which is $O(|V|^2+|A|)$. It supports a selectable non-negative cost metric:
   - `metric = 'time'`: minimizes estimated travel time $w_{\text{time}}(e)$ (s).
   - `metric = 'distance'`: minimizes total distance $d_e$ (m).
   Outputs `totalTiles`, `totalDistanceM`, `totalTimeS`, and full segment-level `steps`.
2. **Tarjan's Algorithm (DFS):** $O(|V|+|E|)$ using discovery timestamps `disc[u]` and low-link values `low[u]`:
   - *Articulation Point* ($u$): root with $\ge 2$ DFS children, or non-root with child $v$ where $\text{low}[v] \ge \text{disc}[u]$.
   - *Bridge* $(u, v)$: $\text{low}[v] > \text{disc}[u]$.

---

## 4. Five-Scenario Evaluation (S1–S5)

| Scenario | Condition & Route | $|V|/|E|/|A|$ | Tiles (Horiz.) | Total Dist (m) | Est. Time (s) | Detour Ratio | SPT | AP / Br | Comp. |
|---|---|---|---:|---:|---:|---|---:|---:|---:|
| **S1 Normal** | `PU → R506`, all active | 62 / 78 / 180 | 42.0 | 49.6 m | 52.0 s | 1.00× / 1.00× | 61 | 0 / 0 | 1 |
| **S2 Blackout** | `PU → R506`, lifts off | 52 / 60 / 120 | 35.0 | 84.0 m | 111.3 s | 2.14× time / 1.69× dist | 51 | 0 / 0 | 1 |
| **S3 Blackout** | `PU → PERPUS`, lifts off | 52 / 60 / 120 | 35.0 | 70.0 m | 89.3 s | 1.82× time / 1.54× dist | 51 | 0 / 0 | 1 |
| **S4 Dual Failure** | `R302 → R303`, lifts off + `K3-U2`, `K3-S2` blocked | 52 / 58 / 116 | 78.0 | 90.4 m | 88.0 s | 11.00× time / 9.42× dist | 51 | 6 / 8 | 1 |
| **S5 Isolated Wing** | `R302 → PU`, S4 + East Stair (`TT`) closed | 52 / 54 / 108 | ∞ | ∞ | **UNREACHABLE** | — | 4 | 10 / 12 | **2** |

**Poster numbering:** the poster shows three scenarios. Poster S1 and S2 match report S1 and S2, while **poster S3 (Dual Disruption) = report S4**.

Normal baselines:
- **S3 (`PU → PERPUS`):** `42.0 tiles | 45.6 m | 49.0 s`.
- **S4 (`R302 → R303`):** `12.0 tiles | 9.6 m | 8.0 s`.

### 4.1 Complete Route Breakdown: `PU → R506` (S1 Normal)

| Code | Segment (`from → to`) | Kind | Tiles | Dist (m) | Est. Time (s) | Provenance |
|---|---|---|---:|---:|---:|---|
| `K1-U2` | `PU → R102` | corridor | 8.0 | 6.4 | 5.33 | Measured |
| `K1-U1` | `R102 → R101` | corridor | 13.0 | 10.4 | 8.67 | Measured |
| `K1-T1` | `R101 → TT1` | corridor | 7.5 | 6.0 | 5.00 | Measured |
| `AL1-T` | `TT1 → LFT1` | lift-access | 3.5 | 2.8 | 2.33 | Measured (`2–5 tiles`) |
| `LFT(1↑5)` | `LFT1 → LFT5` | lift-ride | — | 16.0 | 24.00 | Estimated |
| `AL5-T` | `LFT5 → TT5` | lift-access | 3.5 | 2.8 | 2.33 | Measured (`2–5 tiles`) |
| `K5-T2` | `TT5 → R506` | corridor | 6.5 | 5.2 | 4.33 | Estimated |
| **Total** | **`PU → R506`** | | **42.0** | **49.6 m** | **52.00 s** | |

### 4.2 Why S4 Changed After Field Calibration

In the pre-calibration prototype, S4 (`R302 → R303`) favored Floor 4 (`103 s`) due to arbitrary uncalibrated corridor weights. After normalizing every floor to the measured Floor 2 straight span (**`32 tiles = 25.6 m`**), detouring via **Floor 2** and **Floor 4** yields the exact same total cost (`78 tiles | 90.4 m | 88.0 s`):
- Horizontal total: $10 + 6.5 + 6.5 + 32 + 6.5 + 6.5 + 10 = 78\ \text{tiles} = 62.4\ \text{m}\ (52.0\ \text{s})$.
- Vertical stair total: $14\ \text{m}\ (14\ \text{s})$ down + $14\ \text{m}\ (22\ \text{s})$ up = $28\ \text{m}\ (36.0\ \text{s})$.
- Dijkstra breaks the tie deterministically toward Floor 2.

### 4.3 Metric Divergence Proof (`R301 → R201`)

| Metric | Optimal Route | Tiles | Distance (m) | Est. Time (s) | Reason |
|---|---|---:|---:|---:|---|
| `time` (Fastest) | `R301 → TT3 → TT2 → R201` | 13.0 | 24.4 m | **22.67 s** | Descending stair (`14 s`) beats elevator wait + ride (`19.67 s`) |
| `distance` (Shortest) | `R301 → TT3 → LFT3 → LFT2 → TT2 → R201` | 20.0 | **20.0 m** | 28.33 s | Shaft (`4 m`) + 2 lobbies (`5.6 m`) = `9.6 m` < stair (`14.0 m`) |

---

## 5. Conclusions

1. Anchoring corridor weights to measured tile distances (`1 tile = 0.8 m`) and deriving walking time from `1.2 m/s` ensures full auditability and clean future recalibration.
2. Rotating the building $-90^\circ$ places the **Main Entrance (`PU`) facing North (`U`)**, aligning the 3D scene with Academic Building B in the field.
3. The ring topology and dual vertical cores maintain zero single points of failure during power outages (S2–S3), while dual corridor blockage on Floor 3 creates 6 articulation points (`R301, R304, R305, R307, TB3, TT3`) and 8 critical bridges.
4. Closing the East Stairwell (`TT`) during S4 disconnects the graph into 2 components and isolates 4 rooms (`R301, R302, R305, R306`), emphasizing unobstructed stairwell access for building safety.
