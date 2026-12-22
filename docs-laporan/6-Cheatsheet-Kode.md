# Cheatsheet Kode — Gedung Baru 5 Lantai 3D (Kelompok 15)

Referensi cepat struktur kode, fungsi inti, konstanta, rumus, dan perintah menjalankan/deploy proyek.

---

## 1. Peta File Penting

| File | Tugas Utama |
|---|---|
| `graph-engine.js` | Model graf 5 lantai (`62` simpul, `78` sisi, `180` busur), `FIELD_MEASUREMENTS`, konversi petak→meter→detik, Dijkstra (`time` \| `distance`), Tarjan |
| `scene-3d.js` | Visualisasi Three.js r186, `buildingRoot.rotation.y = -π/2` (Pintu Utama → Utara, **tanpa kompas**), overlay X-Ray, rute GPS `TubeGeometry`, highlight AP/Bridge |
| `main.js` | State UI, preset S1–S5, toggle metrik (`time` \| `distance`), binding dropdown, tooltip hover, panel statistik |
| `index.html` | Layout 2 tab (`Jalur Mobilisasi & Uji Gangguan` / `Konsep Pemodelan Graf`), tema *Smoked Frosted Glass × RE-Engine* |
| `styles.css` | CSS monokrom (`Barlow Condensed`, `Inter`, `JetBrains Mono`) |
| `embed-preview.html` | Preview auto-presentasi 1 file (`esm.sh/three@0.186.0`, loop `9.6s`, `?minimal=1`, `?record=1`) |
| `codepen/1-html.html`, `2-css.css`, `3-js.js` | Salinan sinkron 1:1 dari `embed-preview.html` |
| `ppt-presentasi-5-slide.html` | Deck presentasi web 5 slide (`←`/`→`/`Space`/`1–5`, `H` fokus 3D) |
| `full-app-standalone.html` | Arsip 1 file aplikasi interaktif penuh (**jangan dihapus**) |
| `server.mjs` | Server HTTP statis lokal di `http://localhost:5178` |

---

## 2. Konstanta & Rumus di `graph-engine.js`

```js
export const TILE_SIZE_M = 0.8;      // 1 petak keramik = 80 cm
export const WALK_SPEED_MPS = 1.2;   // kecepatan jalan kaki normal (m/dtk)

export const VERTICAL_ASSUMPTIONS = {
  stairUpTimeS: 22,       // naik tangga 1 lantai
  stairDownTimeS: 14,     // turun tangga 1 lantai
  stairDistM: 14,         // jarak langkah tangga per lantai
  liftWaitTimeS: 12,      // tunggu/boarding lift
  liftPerFloorTimeS: 3,   // jalan lift per lantai
  liftPerFloorDistM: 4,   // jarak vertikal poros per lantai
};

export const tilesToMeters = (tiles) => Math.round(tiles * TILE_SIZE_M * 100) / 100;
export const metersToWalkTime = (distM) => distM / WALK_SPEED_MPS;
```

---

## 3. Cara Kerja Orientasi di `scene-3d.js`

Seluruh arsitektur, simpul, rute, dan overlay berada di dalam **`this.buildingRoot`**:

```js
this.buildingRoot = new THREE.Group();
this.buildingRoot.rotation.y = -Math.PI / 2; // -90° murni (tanpa cermin)
// Pemetaan koordinat: lokal (x, y, z) → dunia (-z, y, x)
// PU (-X lokal)     → (0, y, -Z dunia) = UTARA (U)
// Toilet (+X lokal) → (0, y, +Z dunia) = SELATAN (S)
// TT/LFT (-Z lokal) → (+X dunia, y, 0) = TIMUR (T)
// TB/LFB (+Z lokal) → (-X dunia, y, 0) = BARAT (B)
```

---

## 4. Memanggil Engine dari Node.js (Audit Cepat)

```js
import { createBuildingModel, evaluateBuildingState, edgeKey, toiletId } from "./graph-engine.js";

const model = createBuildingModel();
const result = evaluateBuildingState(model, {
  originId: "PB",
  targetId: "R506",
  northLiftOn: true,
  southLiftOn: true,
  northStairOn: true,
  southStairOn: true,
  blockedCorridors: new Set(),
  metric: "time", // atau "distance"
});

console.log(
  result.activePath.totalTiles,     // 42
  result.activePath.totalDistanceM, // 49.6
  result.activePath.totalTimeS,     // 52
  result.resilience.articulationPoints.size,
  result.resilience.bridges.size
);
```

---

## 5. Return Object Penting

- **`activePath`:** `{ reachable, totalTiles, totalDistanceM, totalTimeS, metric, steps[] }`
- **`steps[i]`:** `{ from, to, code, streetName, kind, tiles, distanceM, timeS, isEstimated, rangeTiles, rangeDistM }`
- **`resilience`:** `{ articulationPoints: Set, bridges: Set, components: Array, isolatedRooms: Set }`
- **`graphStats`:** `{ vertexCount, undirectedEdgeCount, directedArcCount, avgDegree, minDegree, maxDegree, sptEdgeCount }`

---

## 6. Perintah Penting (Terminal)

```bash
# Jalankan aplikasi lokal
node server.mjs

# Cek syntax JS cepat
node --check graph-engine.js && node --check scene-3d.js && node --check main.js

# Cek status & push ke GitHub
git status
git remote add origin https://github.com/<USERNAME>/<REPO>.git
git push -u origin main

# Deploy ke Vercel (login sekali)
npx vercel login
npx vercel --prod
```

---

## 7. Guardrails Three.js r186
- Pakai `THREE.Timer` (bukan `THREE.Clock`).
- Import addon dari `three/addons/...` (bukan `examples/jsm/...`).
- Texture canvas memakai `tex.colorSpace = THREE.SRGBColorSpace`.
- Shadow map memakai `THREE.PCFShadowMap` + `ResizeObserver`.
- Tidak ada `physicallyCorrectLights`, `useLegacyLights`, `RGBELoader`, atau fitur Wi-Fi/DSATUR.
