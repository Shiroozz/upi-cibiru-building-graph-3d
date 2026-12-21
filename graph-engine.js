/**
 * Graph Theory & Mobilization Routing Engine — Exact 5-Floor Architectural Model (from LANTAI 1.pdf)
 *
 * Focus: Pemodelan Graf Jalur Mobilisasi Gedung Baru 5 Lantai (UPI Cibiru)
 *  - North Core (-Z center): Tangga Utara (TU) + Lift Utara (LU)
 *  - South Core (+Z center): Tangga Selatan (TS) + Lift Selatan (LS)
 *  - East Wing (+X, all 5 floors): 2 Upper Classrooms + TOILET block (T1–T5) + 1 Lower Classroom
 *  - West Wing (-X, varies per floor matching Pages 1–5 of LANTAI 1.pdf):
 *      • Lantai 1: 4 Classrooms (R101–R104) + Pintu Masuk Barat (PB) + Pintu Masuk Selatan (PS)
 *      • Lantai 2: 4 Classrooms (R201–R204)
 *      • Lantai 3: 4 Classrooms (R301–R304)
 *      • Lantai 4: PERPUSTAKAAN (besar, sayap barat utara-tengah) + 2 Classrooms (R401–R402) + 3 Timur (R403–R405)
 *      • Lantai 5: 5 Classrooms Barat (R501–R505, termasuk ruang tengah) + 3 Timur (R506–R508)
 *
 * Total: 62 Vertices |V| (34 Classrooms + 1 Perpustakaan + 5 Toilets + 10 Stair Landings + 10 Lift Lobbies + 2 Entrances)
 * Every vertex (ruang/simpul) and every edge (koridor/tangga/lift) has a unique graph symbol ("Nama Jalan").
 */

export const NUM_FLOORS = 5;

/**
 * Field measurements transcribed from Syafiq's photos of the official
 * UPI Cibiru Gedung Perkuliahan B evacuation map (1 petak = 0.8 m).
 * Poster orientation rotated 90° CW to match this model:
 * poster bottom = West wing, poster top = East wing,
 * poster left = North (TU/LU), poster right = South (TS/LS).
 * All `*Tiles` values are tile counts; metre equivalents are noted in the comments.
 */
export const FIELD_MEASUREMENTS = {
  tileSizeM: 0.8,
  lt1MainEntranceTiles: 8,          // 6.4 m
  lt1WestCorridorToStairTiles: 13,  // 10.4 m
  lt1WestStairTurnTiles: 6,         // 4.8 m
  lt1StairStubTiles: 1.5,           // 1.2 m
  lt1EastStairToCornerTiles: 5,     // 4.0 m
  lt1EastCornerToRoomTiles: 5,      // 4.0 m
  lt2TotalStraightTiles: 32,        // 25.6 m
  lt2WestToMidTiles: 19,            // 15.2 m
  lt2MidToEastTiles: 13,            // 10.4 m
  lt2StairSideTurnTiles: 5,         // 4.0 m
  lt2WestStubTiles: 6,              // 4.8 m
  lt2LiftAccessMinTiles: 2,         // 1.6 m
  lt2LiftAccessMaxTiles: 5,         // 4.0 m
};

export const WEIGHTS = {
  corridorDist: 10,     // 10m standard corridor segment
  corridorTime: 8,      // 8s walking (~1.25 m/s)
  longCorridorDist: 14, // 14m across toilet / mid lobby span
  longCorridorTime: 11, // 11s
  shortCorridorDist: 7, // 7m half-span segment (Lt.1 entrance / Lt.5 5-room west wing)
  shortCorridorTime: 6, // 6s
  liftAccessDist: 4,    // 4m between stair landing and lift lobby
  liftAccessTime: 4,    // 4s
  stairUpTime: 22,      // 22s climbing 1 floor
  stairDownTime: 14,    // 14s descending 1 floor
  stairDist: 14,        // 14m stepped path per floor
  liftWaitTime: 12,     // 12s elevator wait/boarding
  liftPerFloorTime: 3,  // 3s per floor traveled
  liftPerFloorDist: 4,  // 4m vertical per floor
};

// 3D Spatial Layout matching exact aspect ratio of LANTAI 1.pdf (Pages 1–5)
// Top-down view (+X = East/Right, +Z = South/Bottom, -Z = North/Top, -X = West/Left)
export const LAYOUT = {
  floorHeight: 3.7,
  explodedGap: 3.1,
  baseY: 0.55,

  // Building outer perimeter
  width: 21.6,      // X: -10.8 to +10.8
  depth: 26.8,      // Z: -13.4 to +13.4

  // Room & corridor centers
  westRoomX: -8.1,
  eastRoomX: 8.1,
  westCorrX: -5.1,
  eastCorrX: 5.1,
  northCorrZ: -8.2,
  southCorrZ: 8.2,

  // Z positions along West & East wings (North -Z to South +Z)
  zRow1: -10.5, // Top corner room
  zRow2: -5.1,  // Upper-mid room
  zMid: 0.0,    // Center-west (Lt.1 Pintu Barat, Lt.5 R503)
  zToilet: 2.5, // TOILET block (East mid-lower)
  zRow3: 5.1,   // Lower-mid room
  zRow4: 10.5,  // Bottom corner room

  // Lantai 4 Perpustakaan elongated West-North block (spans zRow1 through zMid)
  perpusCenterZ: -5.2,
  perpusDepth: 14.4,

  // North & South vertical cores (Stairs on left, Lift on right — exact match to PDF)
  stairX: -1.65,
  liftX: 1.55,
  northCoreZ: -10.8,
  southCoreZ: 10.8,

  // Lantai 1 Entrances
  westEntranceX: -10.5,
  westEntranceZ: 0.0,
  southEntranceX: 4.5,
  southEntranceZ: 11.4,
};

export function floorY(floorIdx, exploded = false) {
  const step = LAYOUT.floorHeight + (exploded ? LAYOUT.explodedGap : 0);
  return LAYOUT.baseY + floorIdx * step;
}

export function toiletId(floorIdx) {
  return `T${floorIdx + 1}`;
}

export function stairNorthId(floorIdx) {
  return `TU${floorIdx + 1}`;
}

export function liftNorthId(floorIdx) {
  return `LU${floorIdx + 1}`;
}

export function stairSouthId(floorIdx) {
  return `TS${floorIdx + 1}`;
}

export function liftSouthId(floorIdx) {
  return `LS${floorIdx + 1}`;
}

export const ENTRANCE_WEST_ID = "PB";
export const ENTRANCE_SOUTH_ID = "PS";
export const PERPUS_ID = "PERPUS";

export function edgeKey(a, b) {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

/**
 * Per-floor room specification matching Pages 1–5 of LANTAI 1.pdf
 */
function getFloorSpec(f) {
  const fl = f + 1;

  // Lantai 4: PERPUSTAKAAN (besar di Barat Utara-Tengah) + 2 kelas Barat-Selatan + 3 kelas Timur
  if (f === 3) {
    return {
      west: [
        {
          id: PERPUS_ID,
          shortLabel: "PERPUS",
          label: "Perpustakaan (Lt.4 Barat)",
          isLibrary: true,
          z: LAYOUT.perpusCenterZ,
          corrZ: LAYOUT.northCorrZ,
          boxDepth: LAYOUT.perpusDepth,
          zMin: LAYOUT.perpusCenterZ - LAYOUT.perpusDepth / 2,
          zMax: LAYOUT.perpusCenterZ + LAYOUT.perpusDepth / 2,
        },
        {
          id: "R401",
          shortLabel: "R401",
          label: "Ruang R401 (Barat-Selatan, Lt.4)",
          z: LAYOUT.zRow3,
          corrZ: LAYOUT.zRow3,
          boxDepth: 4.1,
          zMin: LAYOUT.zRow3 - 2.05,
          zMax: LAYOUT.zRow3 + 2.05,
        },
        {
          id: "R402",
          shortLabel: "R402",
          label: "Ruang R402 (Barat-Selatan, Lt.4)",
          z: LAYOUT.zRow4,
          corrZ: LAYOUT.southCorrZ,
          boxDepth: 4.1,
          zMin: LAYOUT.zRow4 - 2.05,
          zMax: LAYOUT.zRow4 + 2.05,
        },
      ],
      east: [
        {
          id: "R403",
          shortLabel: "R403",
          label: "Ruang R403 (Timur-Utara, Lt.4)",
          z: LAYOUT.zRow1,
          corrZ: LAYOUT.northCorrZ,
          boxDepth: 4.1,
          zMin: LAYOUT.zRow1 - 2.05,
          zMax: LAYOUT.zRow1 + 2.05,
        },
        {
          id: "R404",
          shortLabel: "R404",
          label: "Ruang R404 (Timur-Utara, Lt.4)",
          z: LAYOUT.zRow2,
          corrZ: LAYOUT.zRow2,
          boxDepth: 4.1,
          zMin: LAYOUT.zRow2 - 2.05,
          zMax: LAYOUT.zRow2 + 2.05,
        },
        {
          id: "R405",
          shortLabel: "R405",
          label: "Ruang R405 (Timur-Selatan, Lt.4)",
          z: LAYOUT.zRow4,
          corrZ: LAYOUT.southCorrZ,
          boxDepth: 4.1,
          zMin: LAYOUT.zRow4 - 2.05,
          zMax: LAYOUT.zRow4 + 2.05,
        },
      ],
    };
  }

  // Lantai 5: 5 Kelas di Sayap Barat (termasuk ruang tengah) + 3 Kelas di Sayap Timur
  if (f === 4) {
    const westPositions = [
      { id: "R501", z: -10.5, corrZ: LAYOUT.northCorrZ, desc: "Barat-Utara 1" },
      { id: "R502", z: -5.25, corrZ: -5.25, desc: "Barat-Utara 2" },
      { id: "R503", z: 0.0, corrZ: 0.0, desc: "Barat-Tengah 3" },
      { id: "R504", z: 5.25, corrZ: 5.25, desc: "Barat-Selatan 4" },
      { id: "R505", z: 10.5, corrZ: LAYOUT.southCorrZ, desc: "Barat-Selatan 5" },
    ];
    return {
      west: westPositions.map((r) => ({
        id: r.id,
        shortLabel: r.id,
        label: `Ruang ${r.id} (${r.desc}, Lt.5)`,
        z: r.z,
        corrZ: r.corrZ,
        boxDepth: 3.9,
        zMin: r.z - 1.95,
        zMax: r.z + 1.95,
      })),
      east: [
        {
          id: "R506",
          shortLabel: "R506",
          label: "Ruang R506 (Timur-Utara, Lt.5)",
          z: LAYOUT.zRow1,
          corrZ: LAYOUT.northCorrZ,
          boxDepth: 4.1,
          zMin: LAYOUT.zRow1 - 2.05,
          zMax: LAYOUT.zRow1 + 2.05,
        },
        {
          id: "R507",
          shortLabel: "R507",
          label: "Ruang R507 (Timur-Utara, Lt.5)",
          z: LAYOUT.zRow2,
          corrZ: LAYOUT.zRow2,
          boxDepth: 4.1,
          zMin: LAYOUT.zRow2 - 2.05,
          zMax: LAYOUT.zRow2 + 2.05,
        },
        {
          id: "R508",
          shortLabel: "R508",
          label: "Ruang R508 (Timur-Selatan, Lt.5)",
          z: LAYOUT.zRow4,
          corrZ: LAYOUT.southCorrZ,
          boxDepth: 4.1,
          zMin: LAYOUT.zRow4 - 2.05,
          zMax: LAYOUT.zRow4 + 2.05,
        },
      ],
    };
  }

  // Lantai 1: official Gedung Perkuliahan B occupancy (map rotated 90° CW:
  // poster bottom = West wing, poster top = East wing, left = North, right = South)
  if (f === 0) {
    return {
      west: [
        { id: "R101", shortLabel: "R101", label: "Ruang Dosen P. Multimedia", realName: "R. Dosen P. Multimedia", z: LAYOUT.zRow1, corrZ: LAYOUT.northCorrZ, boxDepth: 4.1, zMin: LAYOUT.zRow1 - 2.05, zMax: LAYOUT.zRow1 + 2.05 },
        { id: "R102", shortLabel: "R102", label: "Ruang Prodi P. Multimedia", realName: "R. Prodi P. Multimedia", z: LAYOUT.zRow2, corrZ: LAYOUT.zRow2, boxDepth: 4.1, zMin: LAYOUT.zRow2 - 2.05, zMax: LAYOUT.zRow2 + 2.05 },
        { id: "R103", shortLabel: "R103", label: "Ruang Prodi Teknik Komputer", realName: "R. Prodi Tekkom", z: LAYOUT.zRow3, corrZ: LAYOUT.zRow3, boxDepth: 4.1, zMin: LAYOUT.zRow3 - 2.05, zMax: LAYOUT.zRow3 + 2.05 },
        { id: "R104", shortLabel: "R104", label: "Ruang Dosen Teknik Komputer", realName: "R. Dosen Tekkom", z: LAYOUT.zRow4, corrZ: LAYOUT.southCorrZ, boxDepth: 4.1, zMin: LAYOUT.zRow4 - 2.05, zMax: LAYOUT.zRow4 + 2.05 },
      ],
      east: [
        { id: "R105", shortLabel: "R105", label: "Ruang Dosen RPL", realName: "R. Dosen RPL", z: LAYOUT.zRow1, corrZ: LAYOUT.northCorrZ, boxDepth: 4.1, zMin: LAYOUT.zRow1 - 2.05, zMax: LAYOUT.zRow1 + 2.05 },
        { id: "R106", shortLabel: "R106", label: "Ruang Prodi RPL", realName: "R. Prodi RPL", z: LAYOUT.zRow2, corrZ: LAYOUT.zRow2, boxDepth: 4.1, zMin: LAYOUT.zRow2 - 2.05, zMax: LAYOUT.zRow2 + 2.05 },
        { id: "R107", shortLabel: "R107", label: "Ruang Kerjasama Kelembagaan", realName: "R. Kerjasama Kelembagaan", z: LAYOUT.zRow4, corrZ: LAYOUT.southCorrZ, boxDepth: 4.1, zMin: LAYOUT.zRow4 - 2.05, zMax: LAYOUT.zRow4 + 2.05 },
      ],
    };
  }

  // Lantai 2: official Gedung Perkuliahan B occupancy (same poster orientation as Lt.1)
  if (f === 1) {
    return {
      west: [
        { id: "R201", shortLabel: "R201", label: "Ruang Kelas 2A", realName: "Ruang Kelas", z: LAYOUT.zRow1, corrZ: LAYOUT.northCorrZ, boxDepth: 4.1, zMin: LAYOUT.zRow1 - 2.05, zMax: LAYOUT.zRow1 + 2.05 },
        { id: "R202", shortLabel: "R202", label: "Ruang Microteaching", realName: "R. Microteaching", z: LAYOUT.zRow2, corrZ: LAYOUT.zRow2, boxDepth: 4.1, zMin: LAYOUT.zRow2 - 2.05, zMax: LAYOUT.zRow2 + 2.05 },
        { id: "R203", shortLabel: "R203", label: "Ruang Prodi Magister PGSD", realName: "R. Prodi Mag. PGSD", z: LAYOUT.zRow3, corrZ: LAYOUT.zRow3, boxDepth: 4.1, zMin: LAYOUT.zRow3 - 2.05, zMax: LAYOUT.zRow3 + 2.05 },
        { id: "R204", shortLabel: "R204", label: "Ruang Dosen Magister PGSD", realName: "R. Dosen Mag. PGSD", z: LAYOUT.zRow4, corrZ: LAYOUT.southCorrZ, boxDepth: 4.1, zMin: LAYOUT.zRow4 - 2.05, zMax: LAYOUT.zRow4 + 2.05 },
      ],
      east: [
        { id: "R205", shortLabel: "R205", label: "Ruang Kelas 2B", realName: "Ruang Kelas", z: LAYOUT.zRow1, corrZ: LAYOUT.northCorrZ, boxDepth: 4.1, zMin: LAYOUT.zRow1 - 2.05, zMax: LAYOUT.zRow1 + 2.05 },
        { id: "R206", shortLabel: "R206", label: "Ruang Lab. RPL", realName: "Lab. RPL", z: LAYOUT.zRow2, corrZ: LAYOUT.zRow2, boxDepth: 4.1, zMin: LAYOUT.zRow2 - 2.05, zMax: LAYOUT.zRow2 + 2.05 },
        { id: "R207", shortLabel: "R207", label: "Labkom Bahasa", realName: "Labkom Bahasa", z: LAYOUT.zRow4, corrZ: LAYOUT.southCorrZ, boxDepth: 4.1, zMin: LAYOUT.zRow4 - 2.05, zMax: LAYOUT.zRow4 + 2.05 },
      ],
    };
  }

  // Lantai 3: 4 Kelas Barat + 3 Kelas Timur
  return {
    west: [
      { id: `R${fl}01`, shortLabel: `R${fl}01`, label: `Ruang R${fl}01 (Barat-Utara 1, Lt.${fl})`, z: LAYOUT.zRow1, corrZ: LAYOUT.northCorrZ, boxDepth: 4.1, zMin: LAYOUT.zRow1 - 2.05, zMax: LAYOUT.zRow1 + 2.05 },
      { id: `R${fl}02`, shortLabel: `R${fl}02`, label: `Ruang R${fl}02 (Barat-Utara 2, Lt.${fl})`, z: LAYOUT.zRow2, corrZ: LAYOUT.zRow2, boxDepth: 4.1, zMin: LAYOUT.zRow2 - 2.05, zMax: LAYOUT.zRow2 + 2.05 },
      { id: `R${fl}03`, shortLabel: `R${fl}03`, label: `Ruang R${fl}03 (Barat-Selatan 3, Lt.${fl})`, z: LAYOUT.zRow3, corrZ: LAYOUT.zRow3, boxDepth: 4.1, zMin: LAYOUT.zRow3 - 2.05, zMax: LAYOUT.zRow3 + 2.05 },
      { id: `R${fl}04`, shortLabel: `R${fl}04`, label: `Ruang R${fl}04 (Barat-Selatan 4, Lt.${fl})`, z: LAYOUT.zRow4, corrZ: LAYOUT.southCorrZ, boxDepth: 4.1, zMin: LAYOUT.zRow4 - 2.05, zMax: LAYOUT.zRow4 + 2.05 },
    ],
    east: [
      { id: `R${fl}05`, shortLabel: `R${fl}05`, label: `Ruang R${fl}05 (Timur-Utara 5, Lt.${fl})`, z: LAYOUT.zRow1, corrZ: LAYOUT.northCorrZ, boxDepth: 4.1, zMin: LAYOUT.zRow1 - 2.05, zMax: LAYOUT.zRow1 + 2.05 },
      { id: `R${fl}06`, shortLabel: `R${fl}06`, label: `Ruang R${fl}06 (Timur-Utara 6, Lt.${fl})`, z: LAYOUT.zRow2, corrZ: LAYOUT.zRow2, boxDepth: 4.1, zMin: LAYOUT.zRow2 - 2.05, zMax: LAYOUT.zRow2 + 2.05 },
      { id: `R${fl}07`, shortLabel: `R${fl}07`, label: `Ruang R${fl}07 (Timur-Selatan 7, Lt.${fl})`, z: LAYOUT.zRow4, corrZ: LAYOUT.southCorrZ, boxDepth: 4.1, zMin: LAYOUT.zRow4 - 2.05, zMax: LAYOUT.zRow4 + 2.05 },
    ],
  };
}

/**
 * Builds the 5-story architectural node registry and labeled perimeter ring corridor segments.
 */
export function createBuildingModel() {
  const nodes = new Map();
  const roomsByFloor = Array.from({ length: NUM_FLOORS }, () => []);
  const corridorSegments = [];

  for (let f = 0; f < NUM_FLOORS; f++) {
    const fl = f + 1;
    const y = floorY(f, false);
    const spec = getFloorSpec(f);

    // Register West Wing rooms
    for (const r of spec.west) {
      const node = {
        id: r.id,
        label: r.label,
        realName: r.realName,
        shortLabel: r.shortLabel,
        type: "room",
        isLibrary: Boolean(r.isLibrary),
        wing: "west",
        floor: f,
        boxDepth: r.boxDepth,
        zMin: r.zMin,
        zMax: r.zMax,
        pos: { x: LAYOUT.westCorrX, y, z: r.corrZ },
        roomCenter: { x: LAYOUT.westRoomX, y: y + 1.35, z: r.z },
      };
      nodes.set(r.id, node);
      roomsByFloor[f].push(node);
    }

    // Register East Wing rooms
    for (const r of spec.east) {
      const node = {
        id: r.id,
        label: r.label,
        realName: r.realName,
        shortLabel: r.shortLabel,
        type: "room",
        isLibrary: false,
        wing: "east",
        floor: f,
        boxDepth: r.boxDepth,
        zMin: r.zMin,
        zMax: r.zMax,
        pos: { x: LAYOUT.eastCorrX, y, z: r.corrZ },
        roomCenter: { x: LAYOUT.eastRoomX, y: y + 1.35, z: r.z },
      };
      nodes.set(r.id, node);
      roomsByFloor[f].push(node);
    }

    // Toilet block on East mid-lower side (every floor)
    const tId = toiletId(f);
    nodes.set(tId, {
      id: tId,
      label: `Toilet Lt.${fl} (${tId})`,
      shortLabel: tId,
      type: "toilet",
      wing: "east",
      floor: f,
      pos: { x: LAYOUT.eastCorrX, y, z: LAYOUT.zToilet },
      roomCenter: { x: LAYOUT.eastRoomX, y: y + 1.35, z: LAYOUT.zToilet },
    });

    // North Core: Tangga Utara (TU) + Lift Utara (LU)
    nodes.set(stairNorthId(f), {
      id: stairNorthId(f),
      label: `Tangga Utara Lt.${fl} (${stairNorthId(f)})`,
      shortLabel: stairNorthId(f),
      type: "stair",
      side: "north",
      floor: f,
      pos: { x: LAYOUT.stairX, y, z: LAYOUT.northCorrZ },
      shaftCenter: { x: LAYOUT.stairX, y, z: LAYOUT.northCoreZ },
    });
    nodes.set(liftNorthId(f), {
      id: liftNorthId(f),
      label: `Lift Utara Lt.${fl} (${liftNorthId(f)})`,
      shortLabel: liftNorthId(f),
      type: "lift",
      side: "north",
      floor: f,
      pos: { x: LAYOUT.liftX, y, z: LAYOUT.northCorrZ },
      shaftCenter: { x: LAYOUT.liftX, y, z: LAYOUT.northCoreZ },
    });

    // South Core: Tangga Selatan (TS) + Lift Selatan (LS)
    nodes.set(stairSouthId(f), {
      id: stairSouthId(f),
      label: `Tangga Selatan Lt.${fl} (${stairSouthId(f)})`,
      shortLabel: stairSouthId(f),
      type: "stair",
      side: "south",
      floor: f,
      pos: { x: LAYOUT.stairX, y, z: LAYOUT.southCorrZ },
      shaftCenter: { x: LAYOUT.stairX, y, z: LAYOUT.southCoreZ },
    });
    nodes.set(liftSouthId(f), {
      id: liftSouthId(f),
      label: `Lift Selatan Lt.${fl} (${liftSouthId(f)})`,
      shortLabel: liftSouthId(f),
      type: "lift",
      side: "south",
      floor: f,
      pos: { x: LAYOUT.liftX, y, z: LAYOUT.southCorrZ },
      shaftCenter: { x: LAYOUT.liftX, y, z: LAYOUT.southCoreZ },
    });

    // Lantai 1 Unique Entrances (Page 1 of LANTAI 1.pdf)
    if (f === 0) {
      nodes.set(ENTRANCE_WEST_ID, {
        id: ENTRANCE_WEST_ID,
        label: "Pintu Masuk Barat Lt.1 (PB)",
        shortLabel: "PB",
        type: "entrance",
        side: "west",
        floor: 0,
        pos: { x: LAYOUT.westCorrX, y, z: LAYOUT.zMid },
        doorPos: { x: LAYOUT.westEntranceX, y, z: LAYOUT.westEntranceZ },
      });
      nodes.set(ENTRANCE_SOUTH_ID, {
        id: ENTRANCE_SOUTH_ID,
        label: "Pintu Masuk Selatan Lt.1 (PS)",
        shortLabel: "PS",
        type: "entrance",
        side: "south",
        floor: 0,
        pos: { x: LAYOUT.southEntranceX, y, z: LAYOUT.southCorrZ },
        doorPos: { x: LAYOUT.southEntranceX, y, z: LAYOUT.southEntranceZ },
      });
    }

    // --- Perimeter Ring Corridor Segments with Unique Street Symbols ("Nama Jalan") ---
    const pushSeg = (code, streetName, a, b, dist, time) => {
      const nA = nodes.get(a);
      const nB = nodes.get(b);
      corridorSegments.push({
        key: edgeKey(a, b),
        code,
        streetName,
        a,
        b,
        floor: f,
        dist,
        time,
        label: `${code} · ${streetName} (${nA.shortLabel} ↔ ${nB.shortLabel})`,
      });
    };

    const firstWest = spec.west[0].id;
    const lastWest = spec.west[spec.west.length - 1].id;
    const firstEast = spec.east[0].id;
    const secondEast = spec.east[1].id;
    const lastEast = spec.east[spec.east.length - 1].id;

    // 1. North corridor (Utara): firstWest -- TU -- firstEast
    pushSeg(`K${fl}-U1`, `Jl. Utara Barat Lt.${fl}`, firstWest, stairNorthId(f), WEIGHTS.corridorDist, WEIGHTS.corridorTime);
    pushSeg(`K${fl}-U2`, `Jl. Utara Timur Lt.${fl}`, stairNorthId(f), firstEast, WEIGHTS.corridorDist, WEIGHTS.corridorTime);

    // 2. West corridor (Barat): varies per floor!
    if (f === 0) {
      // Lantai 1: R101 -- R102 -- PB -- R103 -- R104
      pushSeg("K1-B1", "Jl. Barat 1 Lt.1", "R101", "R102", WEIGHTS.corridorDist, WEIGHTS.corridorTime);
      pushSeg("K1-B2", "Jl. Barat Pintu-U Lt.1", "R102", ENTRANCE_WEST_ID, WEIGHTS.shortCorridorDist, WEIGHTS.shortCorridorTime);
      pushSeg("K1-B3", "Jl. Barat Pintu-S Lt.1", ENTRANCE_WEST_ID, "R103", WEIGHTS.shortCorridorDist, WEIGHTS.shortCorridorTime);
      pushSeg("K1-B4", "Jl. Barat 4 Lt.1", "R103", "R104", WEIGHTS.corridorDist, WEIGHTS.corridorTime);
    } else if (f === 3) {
      // Lantai 4: PERPUS -- R401 -- R402
      pushSeg("K4-B1", "Jl. Perpustakaan Lt.4", PERPUS_ID, "R401", WEIGHTS.longCorridorDist, WEIGHTS.longCorridorTime);
      pushSeg("K4-B2", "Jl. Barat Selatan Lt.4", "R401", "R402", WEIGHTS.corridorDist, WEIGHTS.corridorTime);
    } else if (f === 4) {
      // Lantai 5: R501 -- R502 -- R503 -- R504 -- R505 (5 rooms on West Wing!)
      pushSeg("K5-B1", "Jl. Barat 1 Lt.5", "R501", "R502", WEIGHTS.shortCorridorDist, WEIGHTS.shortCorridorTime);
      pushSeg("K5-B2", "Jl. Barat 2 Lt.5", "R502", "R503", WEIGHTS.shortCorridorDist, WEIGHTS.shortCorridorTime);
      pushSeg("K5-B3", "Jl. Barat 3 Lt.5", "R503", "R504", WEIGHTS.shortCorridorDist, WEIGHTS.shortCorridorTime);
      pushSeg("K5-B4", "Jl. Barat 4 Lt.5", "R504", "R505", WEIGHTS.shortCorridorDist, WEIGHTS.shortCorridorTime);
    } else {
      // Lantai 2 & 3: R*01 -- R*02 -- R*03 -- R*04
      pushSeg(`K${fl}-B1`, `Jl. Barat 1 Lt.${fl}`, `R${fl}01`, `R${fl}02`, WEIGHTS.corridorDist, WEIGHTS.corridorTime);
      pushSeg(`K${fl}-B2`, `Jl. Barat Tengah Lt.${fl}`, `R${fl}02`, `R${fl}03`, WEIGHTS.longCorridorDist, WEIGHTS.longCorridorTime);
      pushSeg(`K${fl}-B3`, `Jl. Barat 3 Lt.${fl}`, `R${fl}03`, `R${fl}04`, WEIGHTS.corridorDist, WEIGHTS.corridorTime);
    }

    // 3. East corridor (Timur): firstEast -- secondEast -- Toilet -- lastEast
    pushSeg(`K${fl}-T1`, `Jl. Timur 1 Lt.${fl}`, firstEast, secondEast, WEIGHTS.corridorDist, WEIGHTS.corridorTime);
    pushSeg(`K${fl}-T2`, `Jl. Timur Toilet-U Lt.${fl}`, secondEast, tId, WEIGHTS.longCorridorDist, WEIGHTS.longCorridorTime);
    pushSeg(`K${fl}-T3`, `Jl. Timur Toilet-S Lt.${fl}`, tId, lastEast, WEIGHTS.longCorridorDist, WEIGHTS.longCorridorTime);

    // 4. South corridor (Selatan): lastWest -- TS -- (Lt.1: PS) -- lastEast
    pushSeg(`K${fl}-S1`, `Jl. Selatan Barat Lt.${fl}`, lastWest, stairSouthId(f), WEIGHTS.corridorDist, WEIGHTS.corridorTime);
    if (f === 0) {
      pushSeg("K1-S2", "Jl. Selatan Pintu-B Lt.1", stairSouthId(0), ENTRANCE_SOUTH_ID, 7, 6);
      pushSeg("K1-S3", "Jl. Selatan Pintu-T Lt.1", ENTRANCE_SOUTH_ID, lastEast, 6, 5);
    } else {
      pushSeg(`K${fl}-S2`, `Jl. Selatan Timur Lt.${fl}`, stairSouthId(f), lastEast, WEIGHTS.corridorDist, WEIGHTS.corridorTime);
    }
  }

  const allRooms = roomsByFloor.flat();
  const corridorByKey = new Map(corridorSegments.map((s) => [s.key, s]));

  return { nodes, roomsByFloor, allRooms, corridorSegments, corridorByKey };
}

/**
 * Builds active directed (Dijkstra) and undirected (Tarjan) graphs for the current failure state.
 * Every edge carries `code` (graph street symbol) and `streetName` (human-readable route label).
 */
export function buildActiveGraphs(model, state) {
  const directedAdj = new Map();
  const undirectedAdj = new Map();
  const activeNodeIds = new Set();

  const addNode = (id) => {
    activeNodeIds.add(id);
    if (!directedAdj.has(id)) directedAdj.set(id, []);
    if (!undirectedAdj.has(id)) undirectedAdj.set(id, []);
  };

  for (const r of model.allRooms) addNode(r.id);
  for (let f = 0; f < NUM_FLOORS; f++) {
    addNode(toiletId(f));
    addNode(stairNorthId(f));
    addNode(stairSouthId(f));
    if (state.northLiftOn) addNode(liftNorthId(f));
    if (state.southLiftOn) addNode(liftSouthId(f));
  }
  addNode(ENTRANCE_WEST_ID);
  addNode(ENTRANCE_SOUTH_ID);

  const addDirected = (from, to, time, dist, kind, meta = {}) => {
    if (!activeNodeIds.has(from) || !activeNodeIds.has(to)) return;
    directedAdj.get(from).push({ to, time, dist, kind, ...meta });
  };

  const addUndirected = (a, b, kind) => {
    if (!activeNodeIds.has(a) || !activeNodeIds.has(b)) return;
    const k = edgeKey(a, b);
    undirectedAdj.get(a).push({ to: b, key: k, kind });
    undirectedAdj.get(b).push({ to: a, key: k, kind });
  };

  // 1. Horizontal perimeter ring corridors (minus user-blocked segments)
  for (const seg of model.corridorSegments) {
    if (state.blockedCorridors.has(seg.key)) continue;
    const meta = { key: seg.key, code: seg.code, streetName: seg.streetName };
    addDirected(seg.a, seg.b, seg.time, seg.dist, "corridor", meta);
    addDirected(seg.b, seg.a, seg.time, seg.dist, "corridor", meta);
    addUndirected(seg.a, seg.b, "corridor");
  }

  // 2. Lift lobby access (TU <-> LU, TS <-> LS)
  for (let f = 0; f < NUM_FLOORS; f++) {
    const fl = f + 1;
    if (state.northLiftOn) {
      const meta = { code: `AL${fl}-U`, streetName: `Akses Lobi Lift Utara Lt.${fl}` };
      addDirected(stairNorthId(f), liftNorthId(f), WEIGHTS.liftAccessTime, WEIGHTS.liftAccessDist, "lift-access", meta);
      addDirected(liftNorthId(f), stairNorthId(f), WEIGHTS.liftAccessTime, WEIGHTS.liftAccessDist, "lift-access", meta);
      addUndirected(stairNorthId(f), liftNorthId(f), "lift-access");
    }
    if (state.southLiftOn) {
      const meta = { code: `AL${fl}-S`, streetName: `Akses Lobi Lift Selatan Lt.${fl}` };
      addDirected(stairSouthId(f), liftSouthId(f), WEIGHTS.liftAccessTime, WEIGHTS.liftAccessDist, "lift-access", meta);
      addDirected(liftSouthId(f), stairSouthId(f), WEIGHTS.liftAccessTime, WEIGHTS.liftAccessDist, "lift-access", meta);
      addUndirected(stairSouthId(f), liftSouthId(f), "lift-access");
    }
  }

  // 3. Vertical Stairwells (North & South, asymmetric up/down weights)
  for (let f = 0; f < NUM_FLOORS - 1; f++) {
    const flA = f + 1;
    const flB = f + 2;
    if (state.northStairOn) {
      const a = stairNorthId(f);
      const b = stairNorthId(f + 1);
      addDirected(a, b, WEIGHTS.stairUpTime, WEIGHTS.stairDist, "stair-up", {
        side: "north", fromFloor: f, toFloor: f + 1,
        code: `TGU(${flA}↑${flB})`, streetName: `Tangga Utara Naik Lt.${flA}→Lt.${flB}`,
      });
      addDirected(b, a, WEIGHTS.stairDownTime, WEIGHTS.stairDist, "stair-down", {
        side: "north", fromFloor: f + 1, toFloor: f,
        code: `TGU(${flB}↓${flA})`, streetName: `Tangga Utara Turun Lt.${flB}→Lt.${flA}`,
      });
      addUndirected(a, b, "stair");
    }
    if (state.southStairOn) {
      const a = stairSouthId(f);
      const b = stairSouthId(f + 1);
      addDirected(a, b, WEIGHTS.stairUpTime, WEIGHTS.stairDist, "stair-up", {
        side: "south", fromFloor: f, toFloor: f + 1,
        code: `TGS(${flA}↑${flB})`, streetName: `Tangga Selatan Naik Lt.${flA}→Lt.${flB}`,
      });
      addDirected(b, a, WEIGHTS.stairDownTime, WEIGHTS.stairDist, "stair-down", {
        side: "south", fromFloor: f + 1, toFloor: f,
        code: `TGS(${flB}↓${flA})`, streetName: `Tangga Selatan Turun Lt.${flB}→Lt.${flA}`,
      });
      addUndirected(a, b, "stair");
    }
  }

  // 4. Vertical Elevators (North & South)
  for (let f = 0; f < NUM_FLOORS; f++) {
    for (let g = 0; g < NUM_FLOORS; g++) {
      if (f === g) continue;
      const diff = Math.abs(g - f);
      const time = WEIGHTS.liftWaitTime + diff * WEIGHTS.liftPerFloorTime;
      const dist = diff * WEIGHTS.liftPerFloorDist;
      const arrow = g > f ? "↑" : "↓";
      if (state.northLiftOn) {
        addDirected(liftNorthId(f), liftNorthId(g), time, dist, "lift-ride", {
          side: "north", fromFloor: f, toFloor: g,
          code: `LFU(${f + 1}${arrow}${g + 1})`, streetName: `Lift Utara Lt.${f + 1}→Lt.${g + 1}`,
        });
      }
      if (state.southLiftOn) {
        addDirected(liftSouthId(f), liftSouthId(g), time, dist, "lift-ride", {
          side: "south", fromFloor: f, toFloor: g,
          code: `LFS(${f + 1}${arrow}${g + 1})`, streetName: `Lift Selatan Lt.${f + 1}→Lt.${g + 1}`,
        });
      }
    }
    if (f < NUM_FLOORS - 1) {
      if (state.northLiftOn) addUndirected(liftNorthId(f), liftNorthId(f + 1), "lift-shaft");
      if (state.southLiftOn) addUndirected(liftSouthId(f), liftSouthId(f + 1), "lift-shaft");
    }
  }

  return { directedAdj, undirectedAdj, activeNodeIds };
}

/**
 * Directed Dijkstra from `sourceId`
 */
export function runDijkstra(directedAdj, sourceId) {
  const distTime = new Map();
  const distMeters = new Map();
  const prev = new Map();
  const visited = new Set();

  for (const id of directedAdj.keys()) {
    distTime.set(id, Infinity);
    distMeters.set(id, Infinity);
  }
  if (!directedAdj.has(sourceId)) {
    return { distTime, distMeters, prev, sptEdges: [] };
  }

  distTime.set(sourceId, 0);
  distMeters.set(sourceId, 0);

  while (true) {
    let u = null;
    let best = Infinity;
    for (const [id, d] of distTime.entries()) {
      if (!visited.has(id) && d < best) {
        best = d;
        u = id;
      }
    }
    if (u === null) break;
    visited.add(u);

    for (const edge of directedAdj.get(u) || []) {
      if (visited.has(edge.to)) continue;
      const candTime = best + edge.time;
      const candDist = distMeters.get(u) + edge.dist;
      if (candTime < distTime.get(edge.to) - 1e-9) {
        distTime.set(edge.to, candTime);
        distMeters.set(edge.to, candDist);
        prev.set(edge.to, { from: u, edge });
      }
    }
  }

  const sptEdges = [];
  for (const [to, info] of prev.entries()) {
    sptEdges.push({ from: info.from, to, edge: info.edge });
  }

  return { distTime, distMeters, prev, sptEdges };
}

export function reconstructPath(dijkstraResult, sourceId, targetId) {
  const totalTime = dijkstraResult.distTime.get(targetId);
  if (totalTime === undefined || !Number.isFinite(totalTime)) {
    return { reachable: false, nodes: [], steps: [], edgeCodes: [], totalTime: Infinity, totalDist: Infinity };
  }

  const nodes = [targetId];
  const steps = [];
  let curr = targetId;
  while (curr !== sourceId) {
    const p = dijkstraResult.prev.get(curr);
    if (!p) break;
    steps.push({ from: p.from, to: curr, ...p.edge });
    nodes.push(p.from);
    curr = p.from;
  }
  nodes.reverse();
  steps.reverse();

  return {
    reachable: true,
    nodes,
    steps,
    edgeCodes: steps.map((s) => s.code).filter(Boolean),
    totalTime,
    totalDist: dijkstraResult.distMeters.get(targetId),
  };
}

/**
 * Tarjan's Algorithm for Articulation Points (Cut Vertices), Bridges (Cut Edges),
 * and Connected Components — anchored to the ground-floor entrances component.
 */
export function analyzeResilience(undirectedAdj, model) {
  const disc = new Map();
  const low = new Map();
  const parent = new Map();
  const articulationPoints = new Set();
  const bridges = new Set();
  const components = [];
  let timer = 0;

  function dfs(u, comp) {
    disc.set(u, timer);
    low.set(u, timer);
    timer++;
    comp.push(u);

    let children = 0;
    for (const { to: v, key } of undirectedAdj.get(u) || []) {
      if (!disc.has(v)) {
        children++;
        parent.set(v, u);
        dfs(v, comp);

        low.set(u, Math.min(low.get(u), low.get(v)));
        if (!parent.has(u) && children > 1) articulationPoints.add(u);
        if (parent.has(u) && low.get(v) >= disc.get(u)) articulationPoints.add(u);
        if (low.get(v) > disc.get(u)) bridges.add(key);
      } else if (v !== parent.get(u)) {
        low.set(u, Math.min(low.get(u), disc.get(v)));
      }
    }
  }

  for (const id of undirectedAdj.keys()) {
    if (!disc.has(id)) {
      const comp = [];
      dfs(id, comp);
      components.push(comp);
    }
  }

  const scoreComp = (comp) => {
    const hasEnt = comp.includes(ENTRANCE_WEST_ID) || comp.includes(ENTRANCE_SOUTH_ID) ? 1000 : 0;
    const roomCount = comp.filter((id) => model.nodes.get(id)?.type === "room").length;
    return hasEnt + roomCount;
  };
  components.sort((a, b) => scoreComp(b) - scoreComp(a));

  const mainComponent = new Set(components[0] || []);
  const isolatedRooms = new Set();
  for (let i = 1; i < components.length; i++) {
    for (const id of components[i]) {
      if (model.nodes.get(id)?.type === "room") {
        isolatedRooms.add(id);
      }
    }
  }

  const activeComponents = components.filter((c) =>
    c.some((id) => {
      const t = model.nodes.get(id)?.type;
      return t === "room" || t === "entrance";
    }),
  );

  return {
    articulationPoints,
    bridges,
    components: activeComponents,
    mainComponent,
    isolatedRooms,
  };
}

/**
 * Computes formal mathematical properties of the mobilization graph G = (V, E, w)
 * for the "Konsep Pemodelan Graf" inspection mode.
 */
export function computeGraphModelStats(model, active, resilience, dijkstraActive) {
  const counts = {
    classrooms: 0,
    library: 0,
    toilets: 0,
    stairs: 0,
    lifts: 0,
    entrances: 0,
  };

  for (const id of active.activeNodeIds) {
    const n = model.nodes.get(id);
    if (!n) continue;
    if (n.type === "room") {
      if (n.isLibrary) counts.library++;
      else counts.classrooms++;
    } else if (n.type === "toilet") counts.toilets++;
    else if (n.type === "stair") counts.stairs++;
    else if (n.type === "lift") counts.lifts++;
    else if (n.type === "entrance") counts.entrances++;
  }

  // Count unique undirected edges & degrees
  const uniqueUndirected = new Set();
  const edgeKinds = { corridor: 0, liftAccess: 0, stair: 0, liftShaft: 0 };
  let degreeSum = 0;
  let minDegree = Infinity;
  let maxDegree = 0;

  for (const [u, neighbors] of active.undirectedAdj.entries()) {
    const deg = neighbors.length;
    degreeSum += deg;
    if (deg < minDegree) minDegree = deg;
    if (deg > maxDegree) maxDegree = deg;
    for (const nb of neighbors) {
      if (!uniqueUndirected.has(nb.key)) {
        uniqueUndirected.add(nb.key);
        if (nb.kind === "corridor") edgeKinds.corridor++;
        else if (nb.kind === "lift-access") edgeKinds.liftAccess++;
        else if (nb.kind === "stair") edgeKinds.stair++;
        else if (nb.kind === "lift-shaft") edgeKinds.liftShaft++;
      }
    }
  }

  // Count directed arcs in Dijkstra graph (asymmetric stair weights + multi-floor lift arcs)
  let directedArcCount = 0;
  let liftArcCount = 0;
  let stairArcCount = 0;
  for (const edges of active.directedAdj.values()) {
    directedArcCount += edges.length;
    for (const e of edges) {
      if (e.kind === "lift-ride") liftArcCount++;
      else if (e.kind === "stair-up" || e.kind === "stair-down") stairArcCount++;
    }
  }

  const vertexCount = active.activeNodeIds.size;
  const undirectedEdgeCount = uniqueUndirected.size;
  const avgDegree = vertexCount > 0 ? degreeSum / vertexCount : 0;

  return {
    vertexCount,
    undirectedEdgeCount,
    directedArcCount,
    counts,
    edgeKinds,
    liftArcCount,
    stairArcCount,
    avgDegree,
    minDegree: Number.isFinite(minDegree) ? minDegree : 0,
    maxDegree,
    sptEdgeCount: dijkstraActive.sptEdges.length,
    isConnected: resilience.components.length === 1,
    is2EdgeConnected: resilience.components.length === 1 && resilience.bridges.size === 0,
    is2VertexConnected: resilience.components.length === 1 && resilience.articulationPoints.size === 0,
  };
}

export function evaluateBuildingState(model, state) {
  const active = buildActiveGraphs(model, state);
  const dijkstraActive = runDijkstra(active.directedAdj, state.originId);
  const activePath = reconstructPath(dijkstraActive, state.originId, state.targetId);
  const resilience = analyzeResilience(active.undirectedAdj, model);
  const graphStats = computeGraphModelStats(model, active, resilience, dijkstraActive);

  const normalState = {
    northLiftOn: true,
    southLiftOn: true,
    northStairOn: true,
    southStairOn: true,
    blockedCorridors: new Set(),
  };
  const normal = buildActiveGraphs(model, normalState);
  const dijkstraNormal = runDijkstra(normal.directedAdj, state.originId);
  const normalPath = reconstructPath(dijkstraNormal, state.originId, state.targetId);

  const detourTimeRatio =
    activePath.reachable && normalPath.reachable && normalPath.totalTime > 0
      ? activePath.totalTime / normalPath.totalTime
      : null;

  return {
    active,
    dijkstraActive,
    activePath,
    normalPath,
    detourTimeRatio,
    resilience,
    graphStats,
    totalRooms: model.allRooms.length,
  };
}
