# Technical Report (ASD-STE100 — Simplified Technical English)

**Project:** 3D 5-Story Building — Mobilization Graph Model  
**Team:** Group 15 (UPI Cibiru Campus)  
**Date:** December 22, 2026  

---

## 1. System Purpose
This system models movement routes in the New 5-Story Building (Academic Building B) as a weighted graph.  
The system finds the best route with **Dijkstra's algorithm**.  
The system finds weak points with **Tarjan's algorithm**.

## 2. Data Rules and Orientation
- **Primary source of truth:** real distance measured in floor tiles.
- **Tile scale:** `1 tile = 0.8 m` (`80 cm`).
- **Distance formula:** `distance (m) = tiles × 0.8`.
- **Flat walking time formula:** `time (s) = distance (m) ÷ 1.2`.
- **Walking speed assumption:** `1.2 m/s`.
- **Vertical assumptions (separate):**
  - Stair up: `22 s` / `14 m` per floor.
  - Stair down: `14 s` / `14 m` per floor.
  - Elevator: wait `12 s` + ride `3 s/floor` (`4 m/floor`).
- **Building orientation (no compass rose on canvas):**
  - **North (`U`):** Main Entrance (`PU`).
  - **South (`S`):** Toilet zone (`T1–T5`) and rear wing.
  - **East (`T`):** East Stair (`TT`) and East Elevator (`LFT`).
  - **West (`B`):** West Stair (`TB`), West Elevator (`LFB`), and Side Entrance (`PB`).

## 3. Field Measurement Data (Floors 1–2)
| Floor | Segment | Tiles | Distance | Est. Time |
|---|---|---:|---:|---:|
| F1 | Main Entrance `PU` → mid corridor | 8.0 | 6.4 m | 5.3 s |
| F1 | Mid corridor → left stair turn | 13.0 | 10.4 m | 8.7 s |
| F1 | Turn (`6`) + left stair stub (`1.5`) | 7.5 | 6.0 m | 5.0 s |
| **F1** | **Total `PU → TT1`** | **28.5** | **22.8 m** | **19.0 s** |
| F1 | Stub (`1.5`) + right stair turn (`5`) | 6.5 | 5.2 m | 4.3 s |
| F1 | Turn → Cooperation Room (`R107`) | 5.0 | 4.0 m | 3.3 s |
| **F1** | **Total `TB1 → R107`** | **11.5** | **9.2 m** | **7.7 s** |
| F2 | Left stair stub (`1.5`) + turn (`5`) | 6.5 | 5.2 m | 4.3 s |
| F2 | Main straight left → lift/toilet area | 19.0 | 15.2 m | 12.7 s |
| F2 | Main straight center → `R207` (Language Lab) | 13.0 | 10.4 m | 8.7 s |
| **F2** | **Total straight corridor (`R205 → R207`)** | **32.0** | **25.6 m** | **21.3 s** |
| F1–F5 | Elevator lobby access (`2–5 tiles`, mid `3.5`) | 3.5 | 2.8 m | 2.3 s |

*Note:* 10 segments use direct measurements from Floor 1–2 photos. 42 segments use proportional estimates based on the `32-tile` (`25.6 m`) straight span and carry the `~est` marker.

## 4. Graph Size
- **Normal state:** `62 vertices`, `78 undirected edges`, `180 directed arcs`.
- **Elevators off (blackout):** `52 vertices`, `60 undirected edges`, `120 directed arcs`.
- **Rooms:** 34 classrooms + 1 Library (`PERPUS`, Floor 4).

## 5. Test Results (Scenarios S1–S5)
| Scenario | Condition | Tiles | Distance | Est. Time | AP / Bridges | Status |
|---|---|---:|---:|---:|---:|---|
| S1 | Normal (`PU → R506`) | 42.0 | 49.6 m | 52.0 s | 0 / 0 | Safe |
| S2 | Lifts off (`PU → R506`) | 35.0 | 84.0 m | 111.3 s | 0 / 0 | Safe (`2.14×`) |
| S3 | Lifts off (`PU → PERPUS`) | 35.0 | 70.0 m | 89.3 s | 0 / 0 | Safe (`1.82×`) |
| S4 | Lifts off + 2 F3 blocks (`R302 → R303`) | 78.0 | 90.4 m | 88.0 s | 6 / 8 | Detour (`11.0×`) |
| S5 | S4 + East Stair closed (`R302 → PU`) | — | — | — | 10 / 12 | **Isolated (4 rooms)** |

*Note:* Poster S3 (Dual Disruption) = S4 in this table.

## 6. Optimization Mode Comparison (`R301 → R201`)
- **Fastest Time mode:** selects **Stair Down** (`13 tiles`, `24.4 m`, `22.7 s`).
- **Shortest Distance mode:** selects **Elevator Down** (`20 tiles`, `20.0 m`, `28.3 s`).

## 7. Operating Procedure
1. Run `node server.mjs`.
2. Open `http://localhost:5178`.
3. Select **Fastest Time (s)** or **Shortest Distance (m)**.
4. Click a corridor in the 3D model to block or unblock it.
5. Read the right panel for total distance (m & tiles), estimated time (s), and Tarjan status.
6. Keep East Stair (`TT`) and West Stair (`TB`) clear at all times for emergencies.
