/**
 * Graph Theory & Mobilization Routing Engine — Exact 5-Floor Architectural Model (from LANTAI 1.pdf)
 *
 * Focus: Pemodelan Graf Jalur Mobilisasi Gedung Baru 5 Lantai (UPI Cibiru)
 *
 * Compass orientation (pure rigid rotateY(-90°), NO mirroring — exact match to official poster):
 *   old west  (-X) -> UTARA   (-Z): Pintu Utama (PU), K{f}-U*
 *   old east  (+X) -> SELATAN (+Z): Toilet T1-T5,     K{f}-S*
 *   old north (-Z) -> TIMUR   (+X): TT/LFT cores,     K{f}-T*
 *   old south (+Z) -> BARAT   (-X): TB/LFB cores,     K{f}-B*, Pintu Samping (PB)
 *   - legacy -X (PB / main-entrance wing) -> UTARA (U)
 *   - legacy +X (T1–T5 toilet wing)      -> SELATAN (S)
 *   - legacy -Z (TU / LU core)           -> BARAT (B)
 *   - legacy +Z (TS / LS + PS)           -> TIMUR (T)
 * Internal IDs and edge codes (U/B/T/S) are preserved for compatibility with
 * the 3D scene; only human-readable labels/street names use the real compass.
 *
 * Total: 62 Vertices |V| (34 Classrooms + 1 Perpustakaan + 5 Toilets + 10 Stair Landings + 10 Lift Lobbies + 2 Entrances)
 * Every vertex (ruang/simpul) and every edge (koridor/tangga/lift) has a unique graph symbol ("Nama Jalan").
 */

export const NUM_FLOORS = 5;

/**
 * Real-world scale. 1 petak (tile) on the official UPI Cibiru Gedung
 * Perkuliahan B evacuation map measures 0.8 m; normal walking speed is
 * 1.2 m/s. These two measurements are the source of truth for every
 * horizontal corridor weight in this engine.
 */
export const TILE_SIZE_M = 0.8;
export const WALK_SPEED_MPS = 1.2;

/**
 * Vertical travel cannot be measured on the flat evacuation poster, so it is
 * kept as a separate, explicit set of assumptions instead of being folded
 * into the horizontal tile measurements.
 */
export const VERTICAL_ASSUMPTIONS = {
  stairUpTimeS: 22,
  stairDownTimeS: 14,
  stairDistM: 14,
  liftWaitTimeS: 12,
  liftPerFloorTimeS: 3,
  liftPerFloorDistM: 4,
};

/**
 * Field measurements transcribed from Syafiq's photos of the official
 * UPI Cibiru Gedung Perkuliahan B evacuation map (1 petak = 0.8 m).
 * Main entrance faces NORTH (UTARA); the 3D model is the poster rotated
 * +90° CW around +Y, so internal IDs/codes keep their historical letters.
 * All `*Tiles` values are tile counts; metre equivalents are noted inline.
 */
export const FIELD_MEASUREMENTS = {
  tileSizeM: TILE_SIZE_M,
  walkSpeedMps: WALK_SPEED_MPS,
  lt1: {
    mainEntranceToMidTiles: 8,        // 6.4 m
    midToLeftStairTurnTiles: 13,      // 10.4 m
    leftStairTurnToFrontTiles: 6,     // 4.8 m
    leftStairStubTiles: 1.5,          // 1.2 m
    mainToLeftStairTotalTiles: 28.5,  // 22.8 m (~19.0 s)
    rightStairStubTiles: 1.5,         // 1.2 m
    rightStairSideTurnTiles: 5,       // 4.0 m
    rightTurnToKerjasamaTiles: 5,     // 4.0 m
    rightStairToKerjasamaTotalTiles: 11.5, // 9.2 m (~7.7 s)
  },
  lt2: {
    leftStairStubTiles: 1.5,          // 1.2 m
    leftStairTurnToMainTiles: 5,      // 4.0 m
    westStubToClassTiles: 6,          // 4.8 m
    mainLeftToMidTiles: 19,           // 15.2 m
    mainMidToRightTiles: 13,          // 10.4 m
    mainTotalStraightTiles: 32,       // 25.6 m (~21.3 s)
    liftAccessMinTiles: 2,            // 1.6 m
    liftAccessMaxTiles: 5,            // 4.0 m
    liftAccessMidTiles: 3.5,          // 2.8 m (~2.3 s)
  },
};

export function tilesToMeters(tiles) {
  return Math.round(tiles * TILE_SIZE_M * 100) / 100;
}

/**
 * Walking time in seconds. Deliberately returns the exact float (no rounding)
 * so Dijkstra never accumulates rounding drift.
 */
export function metersToWalkTime(distM) {
  return distM / WALK_SPEED_MPS;
}

// Backwards-compatible aggregate weights derived from the measured constants.
export const WEIGHTS = {
  corridorDist: tilesToMeters(13),
  corridorTime: metersToWalkTime(tilesToMeters(13)),
  longCorridorDist: tilesToMeters(13),
  longCorridorTime: metersToWalkTime(tilesToMeters(13)),
  shortCorridorDist: tilesToMeters(6.5),
  shortCorridorTime: metersToWalkTime(tilesToMeters(6.5)),
  liftAccessDist: tilesToMeters(FIELD_MEASUREMENTS.lt2.liftAccessMidTiles),
  liftAccessTime: metersToWalkTime(tilesToMeters(FIELD_MEASUREMENTS.lt2.liftAccessMidTiles)),
  stairUpTime: VERTICAL_ASSUMPTIONS.stairUpTimeS,
  stairDownTime: VERTICAL_ASSUMPTIONS.stairDownTimeS,
  stairDist: VERTICAL_ASSUMPTIONS.stairDistM,
  liftWaitTime: VERTICAL_ASSUMPTIONS.liftWaitTimeS,
  liftPerFloorTime: VERTICAL_ASSUMPTIONS.liftPerFloorTimeS,
  liftPerFloorDist: VERTICAL_ASSUMPTIONS.liftPerFloorDistM,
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
  zMid: 0.0,    // Center-north (Lt.1 Pintu Utama Utara PB, Lt.5 R503)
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
          label: "Perpustakaan (Lt.4 Utara)",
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
          label: "Ruang R401 (Utara-Barat, Lt.4)",
          z: LAYOUT.zRow3,
          corrZ: LAYOUT.zRow3,
          boxDepth: 4.1,
          zMin: LAYOUT.zRow3 - 2.05,
          zMax: LAYOUT.zRow3 + 2.05,
        },
        {
          id: "R402",
          shortLabel: "R402",
          label: "Ruang R402 (Utara-Barat, Lt.4)",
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
          label: "Ruang R403 (Selatan-Timur, Lt.4)",
          z: LAYOUT.zRow1,
          corrZ: LAYOUT.northCorrZ,
          boxDepth: 4.1,
          zMin: LAYOUT.zRow1 - 2.05,
          zMax: LAYOUT.zRow1 + 2.05,
        },
        {
          id: "R404",
          shortLabel: "R404",
          label: "Ruang R404 (Selatan-Timur, Lt.4)",
          z: LAYOUT.zRow2,
          corrZ: LAYOUT.zRow2,
          boxDepth: 4.1,
          zMin: LAYOUT.zRow2 - 2.05,
          zMax: LAYOUT.zRow2 + 2.05,
        },
        {
          id: "R405",
          shortLabel: "R405",
          label: "Ruang R405 (Selatan-Barat, Lt.4)",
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
      { id: "R501", z: -10.5, corrZ: LAYOUT.northCorrZ, desc: "Utara-Timur 1" },
      { id: "R502", z: -5.25, corrZ: -5.25, desc: "Utara-Timur 2" },
      { id: "R503", z: 0.0, corrZ: 0.0, desc: "Utara-Tengah 3" },
      { id: "R504", z: 5.25, corrZ: 5.25, desc: "Utara-Barat 4" },
      { id: "R505", z: 10.5, corrZ: LAYOUT.southCorrZ, desc: "Utara-Barat 5" },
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
          label: "Ruang R506 (Selatan-Timur, Lt.5)",
          z: LAYOUT.zRow1,
          corrZ: LAYOUT.northCorrZ,
          boxDepth: 4.1,
          zMin: LAYOUT.zRow1 - 2.05,
          zMax: LAYOUT.zRow1 + 2.05,
        },
        {
          id: "R507",
          shortLabel: "R507",
          label: "Ruang R507 (Selatan-Timur, Lt.5)",
          z: LAYOUT.zRow2,
          corrZ: LAYOUT.zRow2,
          boxDepth: 4.1,
          zMin: LAYOUT.zRow2 - 2.05,
          zMax: LAYOUT.zRow2 + 2.05,
        },
        {
          id: "R508",
          shortLabel: "R508",
          label: "Ruang R508 (Selatan-Barat, Lt.5)",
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
      { id: `R${fl}01`, shortLabel: `R${fl}01`, label: `Ruang R${fl}01 (Utara-Timur 1, Lt.${fl})`, z: LAYOUT.zRow1, corrZ: LAYOUT.northCorrZ, boxDepth: 4.1, zMin: LAYOUT.zRow1 - 2.05, zMax: LAYOUT.zRow1 + 2.05 },
      { id: `R${fl}02`, shortLabel: `R${fl}02`, label: `Ruang R${fl}02 (Utara-Timur 2, Lt.${fl})`, z: LAYOUT.zRow2, corrZ: LAYOUT.zRow2, boxDepth: 4.1, zMin: LAYOUT.zRow2 - 2.05, zMax: LAYOUT.zRow2 + 2.05 },
      { id: `R${fl}03`, shortLabel: `R${fl}03`, label: `Ruang R${fl}03 (Utara-Barat 3, Lt.${fl})`, z: LAYOUT.zRow3, corrZ: LAYOUT.zRow3, boxDepth: 4.1, zMin: LAYOUT.zRow3 - 2.05, zMax: LAYOUT.zRow3 + 2.05 },
      { id: `R${fl}04`, shortLabel: `R${fl}04`, label: `Ruang R${fl}04 (Utara-Barat 4, Lt.${fl})`, z: LAYOUT.zRow4, corrZ: LAYOUT.southCorrZ, boxDepth: 4.1, zMin: LAYOUT.zRow4 - 2.05, zMax: LAYOUT.zRow4 + 2.05 },
    ],
    east: [
      { id: `R${fl}05`, shortLabel: `R${fl}05`, label: `Ruang R${fl}05 (Selatan-Timur 5, Lt.${fl})`, z: LAYOUT.zRow1, corrZ: LAYOUT.northCorrZ, boxDepth: 4.1, zMin: LAYOUT.zRow1 - 2.05, zMax: LAYOUT.zRow1 + 2.05 },
      { id: `R${fl}06`, shortLabel: `R${fl}06`, label: `Ruang R${fl}06 (Selatan-Timur 6, Lt.${fl})`, z: LAYOUT.zRow2, corrZ: LAYOUT.zRow2, boxDepth: 4.1, zMin: LAYOUT.zRow2 - 2.05, zMax: LAYOUT.zRow2 + 2.05 },
      { id: `R${fl}07`, shortLabel: `R${fl}07`, label: `Ruang R${fl}07 (Selatan-Barat 7, Lt.${fl})`, z: LAYOUT.zRow4, corrZ: LAYOUT.southCorrZ, boxDepth: 4.1, zMin: LAYOUT.zRow4 - 2.05, zMax: LAYOUT.zRow4 + 2.05 },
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

    // West Core (legacy internal id `north`, actual compass = BARAT):
    // Tangga Barat (TU) + Lift Barat (LU)
    nodes.set(stairNorthId(f), {
      id: stairNorthId(f),
      label: `Tangga Timur Lt.${fl} (TT${fl})`,
      shortLabel: `TT${fl}`,
      type: "stair",
      side: "north",
      floor: f,
      pos: { x: LAYOUT.stairX, y, z: LAYOUT.northCorrZ },
      shaftCenter: { x: LAYOUT.stairX, y, z: LAYOUT.northCoreZ },
    });
    nodes.set(liftNorthId(f), {
      id: liftNorthId(f),
      label: `Lift Timur Lt.${fl} (LFT${fl})`,
      shortLabel: `LFT${fl}`,
      type: "lift",
      side: "north",
      floor: f,
      pos: { x: LAYOUT.liftX, y, z: LAYOUT.northCorrZ },
      shaftCenter: { x: LAYOUT.liftX, y, z: LAYOUT.northCoreZ },
    });

    // East Core (legacy internal id `south`, actual compass = TIMUR):
    // Tangga Timur (TS) + Lift Timur (LS)
    nodes.set(stairSouthId(f), {
      id: stairSouthId(f),
      label: `Tangga Barat Lt.${fl} (TB${fl})`,
      shortLabel: `TB${fl}`,
      type: "stair",
      side: "south",
      floor: f,
      pos: { x: LAYOUT.stairX, y, z: LAYOUT.southCorrZ },
      shaftCenter: { x: LAYOUT.stairX, y, z: LAYOUT.southCoreZ },
    });
    nodes.set(liftSouthId(f), {
      id: liftSouthId(f),
      label: `Lift Barat Lt.${fl} (LFB${fl})`,
      shortLabel: `LFB${fl}`,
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
        label: "Pintu Utama Utara Lt.1 (PU)",
        shortLabel: "PU",
        type: "entrance",
        side: "west",
        floor: 0,
        pos: { x: LAYOUT.westCorrX, y, z: LAYOUT.zMid },
        doorPos: { x: LAYOUT.westEntranceX, y, z: LAYOUT.westEntranceZ },
      });
      nodes.set(ENTRANCE_SOUTH_ID, {
        id: ENTRANCE_SOUTH_ID,
        label: "Pintu Samping Barat Lt.1 (PB)",
        shortLabel: "PB",
        type: "entrance",
        side: "south",
        floor: 0,
        pos: { x: LAYOUT.southEntranceX, y, z: LAYOUT.southCorrZ },
        doorPos: { x: LAYOUT.southEntranceX, y, z: LAYOUT.southEntranceZ },
      });
    }

    // --- Perimeter Ring Corridor Segments with Unique Street Symbols ("Nama Jalan") ---
    // Horizontal weights are derived from measured petak tiles; no hand-tuned
    // metre/second constants are accepted here.
    const pushSeg = (code, streetName, a, b, tiles, isEstimated, extra = {}) => {
      const nA = nodes.get(a);
      const nB = nodes.get(b);
      const distanceM = extra.distanceM ?? tilesToMeters(tiles);
      const timeS = extra.timeS ?? metersToWalkTime(distanceM);
      corridorSegments.push({
        key: edgeKey(a, b),
        code,
        streetName,
        a,
        b,
        floor: f,
        tiles,
        distanceM,
        timeS,
        dist: distanceM,
        time: timeS,
        isEstimated,
        label: `${code} · ${streetName} (${nA.shortLabel} ↔ ${nB.shortLabel})`,
        ...(extra.rangeTiles !== undefined ? { rangeTiles: extra.rangeTiles } : {}),
        ...(extra.rangeDistM !== undefined ? { rangeDistM: extra.rangeDistM } : {}),
      });
    };

    const firstWest = spec.west[0].id;
    const lastWest = spec.west[spec.west.length - 1].id;
    const firstEast = spec.east[0].id;
    const secondEast = spec.east[1].id;
    const lastEast = spec.east[spec.east.length - 1].id;

    // 1. West-side core corridor (legacy code U): firstWest -- TU -- firstEast
    if (f === 0) {
      pushSeg(`K${fl}-T1`, `Jl. Timur Utara Lt.${fl}`, firstWest, stairNorthId(f), 7.5, false);
      pushSeg(`K${fl}-T2`, `Jl. Timur Selatan Lt.${fl}`, stairNorthId(f), firstEast, 11.5, true);
    } else {
      const estimated = f >= 2;
      pushSeg(`K${fl}-T1`, `Jl. Timur Utara Lt.${fl}`, firstWest, stairNorthId(f), 6.5, estimated);
      pushSeg(`K${fl}-T2`, `Jl. Timur Selatan Lt.${fl}`, stairNorthId(f), firstEast, 6.5, estimated);
    }

    // 2. North-side main corridor (legacy code B): varies per floor!
    if (f === 0) {
      // Lantai 1: R101 -- R102 -- PB -- R103 -- R104
      pushSeg("K1-U1", "Jl. Utara Timur 1 Lt.1", "R101", "R102", 13, false);
      pushSeg("K1-U2", "Jl. Utara Pintu Utama Lt.1", "R102", ENTRANCE_WEST_ID, 8, false);
      pushSeg("K1-U3", "Jl. Utara Barat 3 Lt.1", ENTRANCE_WEST_ID, "R103", 8, true);
      pushSeg("K1-U4", "Jl. Utara Barat 4 Lt.1", "R103", "R104", 13, true);
    } else if (f === 3) {
      // Lantai 4: PERPUS -- R401 -- R402
      pushSeg("K4-U1", "Jl. Utara Perpustakaan Lt.4", PERPUS_ID, "R401", 22, true);
      pushSeg("K4-U2", "Jl. Utara Barat Lt.4", "R401", "R402", 10, true);
    } else if (f === 4) {
      // Lantai 5: R501 -- R502 -- R503 -- R504 -- R505 (5 rooms on North Wing!)
      pushSeg("K5-U1", "Jl. Utara Timur 1 Lt.5", "R501", "R502", 8, true);
      pushSeg("K5-U2", "Jl. Utara Timur 2 Lt.5", "R502", "R503", 8, true);
      pushSeg("K5-U3", "Jl. Utara Barat 3 Lt.5", "R503", "R504", 8, true);
      pushSeg("K5-U4", "Jl. Utara Barat 4 Lt.5", "R504", "R505", 8, true);
    } else {
      // Lantai 2 & 3: R*01 -- R*02 -- R*03 -- R*04
      pushSeg(`K${fl}-U1`, `Jl. Utara Timur 1 Lt.${fl}`, `R${fl}01`, `R${fl}02`, 10, true);
      pushSeg(`K${fl}-U2`, `Jl. Utara Tengah Lt.${fl}`, `R${fl}02`, `R${fl}03`, 12, true);
      pushSeg(`K${fl}-U3`, `Jl. Utara Barat 3 Lt.${fl}`, `R${fl}03`, `R${fl}04`, 10, true);
    }

    // 3. South-side corridor (legacy code T): firstEast -- secondEast -- Toilet -- lastEast
    const tEstimated = f !== 1;
    pushSeg(`K${fl}-S1`, `Jl. Selatan Timur 1 Lt.${fl}`, firstEast, secondEast, 13, tEstimated);
    pushSeg(`K${fl}-S2`, `Jl. Selatan Toilet-T Lt.${fl}`, secondEast, tId, 6, tEstimated);
    pushSeg(`K${fl}-S3`, `Jl. Selatan Toilet-B Lt.${fl}`, tId, lastEast, 13, tEstimated);

    // 4. East-side corridor (legacy code S): lastWest -- TS -- (Lt.1: PS) -- lastEast
    if (f === 0) {
      pushSeg("K1-B1", "Jl. Barat Utara Lt.1", lastWest, stairSouthId(0), 7.5, true);
      pushSeg("K1-B2", "Jl. Barat Pintu Samping Lt.1", stairSouthId(0), ENTRANCE_SOUTH_ID, 6.5, false);
      pushSeg("K1-B3", "Jl. Barat Selatan Lt.1", ENTRANCE_SOUTH_ID, lastEast, 5, false);
    } else {
      pushSeg(`K${fl}-B1`, `Jl. Barat Utara Lt.${fl}`, lastWest, stairSouthId(f), 6.5, true);
      pushSeg(`K${fl}-B2`, `Jl. Barat Selatan Lt.${fl}`, stairSouthId(f), lastEast, 6.5, true);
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

  const addDirected = (from, to, timeS, distanceM, kind, meta = {}) => {
    if (!activeNodeIds.has(from) || !activeNodeIds.has(to)) return;
    directedAdj.get(from).push({
      to,
      timeS,
      distanceM,
      time: timeS, // backwards-compatible alias
      dist: distanceM, // backwards-compatible alias
      kind,
      tiles: meta.tiles ?? 0,
      isEstimated: meta.isEstimated ?? false,
      ...meta,
    });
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
    const meta = {
      key: seg.key,
      code: seg.code,
      streetName: seg.streetName,
      tiles: seg.tiles,
      isEstimated: seg.isEstimated,
      rangeTiles: seg.rangeTiles ?? null,
      rangeDistM: seg.rangeDistM ?? null,
    };
    addDirected(seg.a, seg.b, seg.timeS, seg.distanceM, "corridor", meta);
    addDirected(seg.b, seg.a, seg.timeS, seg.distanceM, "corridor", meta);
    addUndirected(seg.a, seg.b, "corridor");
  }

  // 2. Lift lobby access (TU <-> LU, TS <-> LS) — measured range 2–5 petak,
  //    represented by its 3.5-petak (2.8 m) midpoint.
  const liftAccessTiles = FIELD_MEASUREMENTS.lt2.liftAccessMidTiles;
  const liftAccessDistM = tilesToMeters(liftAccessTiles);
  const liftAccessTimeS = metersToWalkTime(liftAccessDistM);
  const liftAccessMeta = () => ({
    tiles: liftAccessTiles,
    isEstimated: false,
    rangeTiles: `${FIELD_MEASUREMENTS.lt2.liftAccessMinTiles}-${FIELD_MEASUREMENTS.lt2.liftAccessMaxTiles}`,
    rangeDistM: `${tilesToMeters(FIELD_MEASUREMENTS.lt2.liftAccessMinTiles)}-${tilesToMeters(FIELD_MEASUREMENTS.lt2.liftAccessMaxTiles).toFixed(1)}`,
  });
  for (let f = 0; f < NUM_FLOORS; f++) {
    const fl = f + 1;
    if (state.northLiftOn) {
      const meta = {
        ...liftAccessMeta(),
        code: `AL${fl}-T`,
        streetName: `Akses Lobi Lift Timur Lt.${fl}`,
      };
      addDirected(stairNorthId(f), liftNorthId(f), liftAccessTimeS, liftAccessDistM, "lift-access", meta);
      addDirected(liftNorthId(f), stairNorthId(f), liftAccessTimeS, liftAccessDistM, "lift-access", meta);
      addUndirected(stairNorthId(f), liftNorthId(f), "lift-access");
    }
    if (state.southLiftOn) {
      const meta = {
        ...liftAccessMeta(),
        code: `AL${fl}-B`,
        streetName: `Akses Lobi Lift Barat Lt.${fl}`,
      };
      addDirected(stairSouthId(f), liftSouthId(f), liftAccessTimeS, liftAccessDistM, "lift-access", meta);
      addDirected(liftSouthId(f), stairSouthId(f), liftAccessTimeS, liftAccessDistM, "lift-access", meta);
      addUndirected(stairSouthId(f), liftSouthId(f), "lift-access");
    }
  }

  // 3. Vertical Stairwells (West & East cores, asymmetric up/down assumptions)
  const stairVerticalMeta = {
    tiles: 0,
    isEstimated: true,
    rangeTiles: null,
    rangeDistM: null,
  };
  for (let f = 0; f < NUM_FLOORS - 1; f++) {
    const flA = f + 1;
    const flB = f + 2;
    if (state.northStairOn) {
      const a = stairNorthId(f);
      const b = stairNorthId(f + 1);
      addDirected(a, b, VERTICAL_ASSUMPTIONS.stairUpTimeS, VERTICAL_ASSUMPTIONS.stairDistM, "stair-up", {
        ...stairVerticalMeta,
        side: "north", fromFloor: f, toFloor: f + 1,
        code: `TGT(${flA}↑${flB})`, streetName: `Tangga Timur Naik Lt.${flA}→Lt.${flB}`,
      });
      addDirected(b, a, VERTICAL_ASSUMPTIONS.stairDownTimeS, VERTICAL_ASSUMPTIONS.stairDistM, "stair-down", {
        ...stairVerticalMeta,
        side: "north", fromFloor: f + 1, toFloor: f,
        code: `TGT(${flB}↓${flA})`, streetName: `Tangga Timur Turun Lt.${flB}→Lt.${flA}`,
      });
      addUndirected(a, b, "stair");
    }
    if (state.southStairOn) {
      const a = stairSouthId(f);
      const b = stairSouthId(f + 1);
      addDirected(a, b, VERTICAL_ASSUMPTIONS.stairUpTimeS, VERTICAL_ASSUMPTIONS.stairDistM, "stair-up", {
        ...stairVerticalMeta,
        side: "south", fromFloor: f, toFloor: f + 1,
        code: `TGB(${flA}↑${flB})`, streetName: `Tangga Barat Naik Lt.${flA}→Lt.${flB}`,
      });
      addDirected(b, a, VERTICAL_ASSUMPTIONS.stairDownTimeS, VERTICAL_ASSUMPTIONS.stairDistM, "stair-down", {
        ...stairVerticalMeta,
        side: "south", fromFloor: f + 1, toFloor: f,
        code: `TGB(${flB}↓${flA})`, streetName: `Tangga Barat Turun Lt.${flB}→Lt.${flA}`,
      });
      addUndirected(a, b, "stair");
    }
  }

  // 4. Vertical Elevators (West & East cores)
  for (let f = 0; f < NUM_FLOORS; f++) {
    for (let g = 0; g < NUM_FLOORS; g++) {
      if (f === g) continue;
      const diff = Math.abs(g - f);
      const timeS = VERTICAL_ASSUMPTIONS.liftWaitTimeS + diff * VERTICAL_ASSUMPTIONS.liftPerFloorTimeS;
      const distanceM = diff * VERTICAL_ASSUMPTIONS.liftPerFloorDistM;
      const arrow = g > f ? "↑" : "↓";
      if (state.northLiftOn) {
        addDirected(liftNorthId(f), liftNorthId(g), timeS, distanceM, "lift-ride", {
          tiles: 0, isEstimated: true, rangeTiles: null, rangeDistM: null,
          side: "north", fromFloor: f, toFloor: g,
          code: `LFT(${f + 1}${arrow}${g + 1})`, streetName: `Lift Timur Lt.${f + 1}→Lt.${g + 1}`,
        });
      }
      if (state.southLiftOn) {
        addDirected(liftSouthId(f), liftSouthId(g), timeS, distanceM, "lift-ride", {
          tiles: 0, isEstimated: true, rangeTiles: null, rangeDistM: null,
          side: "south", fromFloor: f, toFloor: g,
          code: `LFB(${f + 1}${arrow}${g + 1})`, streetName: `Lift Barat Lt.${f + 1}→Lt.${g + 1}`,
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
 * Directed Dijkstra from `sourceId`.
 * `metric`: 'time' (default, edge.timeS) or 'distance' (edge.distanceM).
 */
export function runDijkstra(directedAdj, sourceId, metric = "time") {
  const activeMetric = metric === "distance" ? "distance" : "time";
  const useDistance = activeMetric === "distance";
  const distances = new Map();
  const prev = new Map();
  const visited = new Set();

  for (const id of directedAdj.keys()) {
    distances.set(id, Infinity);
  }
  if (!directedAdj.has(sourceId)) {
    return {
      distances,
      distTime: new Map(distances),
      distMeters: new Map(distances),
      prev,
      sptEdges: [],
      metric: activeMetric,
    };
  }

  distances.set(sourceId, 0);

  while (true) {
    let u = null;
    let best = Infinity;
    for (const [id, d] of distances.entries()) {
      if (!visited.has(id) && d < best) {
        best = d;
        u = id;
      }
    }
    if (u === null) break;
    visited.add(u);

    for (const edge of directedAdj.get(u) || []) {
      if (visited.has(edge.to)) continue;
      const weight = useDistance
        ? (edge.distanceM ?? edge.dist ?? 0)
        : (edge.timeS ?? edge.time ?? 0);
      const candidate = best + weight;
      if (candidate < distances.get(edge.to) - 1e-9) {
        distances.set(edge.to, candidate);
        prev.set(edge.to, { from: u, edge });
      }
    }
  }

  const sptEdges = [];
  for (const [to, info] of prev.entries()) {
    sptEdges.push({ from: info.from, to, edge: info.edge });
  }

  // Derive both physical time and distance along the chosen shortest-path tree
  // so compatibility maps always report real values for the selected metric.
  const distTime = new Map();
  const distMeters = new Map();
  for (const id of directedAdj.keys()) {
    let timeS = 0;
    let distanceM = 0;
    let curr = id;
    let stepsGuard = 0;
    let reachable = true;
    while (curr !== sourceId) {
      const p = prev.get(curr);
      if (!p || stepsGuard++ > directedAdj.size + 1) {
        reachable = false;
        break;
      }
      timeS += p.edge.timeS ?? p.edge.time ?? 0;
      distanceM += p.edge.distanceM ?? p.edge.dist ?? 0;
      curr = p.from;
    }
    distTime.set(id, reachable ? timeS : Infinity);
    distMeters.set(id, reachable ? distanceM : Infinity);
  }

  return { distances, distTime, distMeters, prev, sptEdges, metric: activeMetric };
}

export function reconstructPath(dijkstraResult, sourceId, targetId) {
  const metric = dijkstraResult.metric === "distance" ? "distance" : "time";
  const probe = dijkstraResult.distances || dijkstraResult.distTime;
  const targetMetricValue = probe?.get(targetId);
  if (targetMetricValue === undefined || !Number.isFinite(targetMetricValue)) {
    return {
      reachable: false,
      nodes: [],
      steps: [],
      edgeCodes: [],
      metric,
      totalDistanceM: Infinity,
      totalTiles: Infinity,
      totalTimeS: Infinity,
      totalDist: Infinity,
      totalTime: Infinity,
    };
  }

  const nodes = [targetId];
  const steps = [];
  let curr = targetId;
  while (curr !== sourceId) {
    const p = dijkstraResult.prev.get(curr);
    if (!p) break;
    const e = p.edge;
    const distanceM = e.distanceM ?? e.dist ?? 0;
    const timeS = e.timeS ?? e.time ?? 0;
    steps.push({
      from: p.from,
      to: curr,
      key: e.key ?? null,
      side: e.side ?? null,
      fromFloor: e.fromFloor ?? null,
      toFloor: e.toFloor ?? null,
      code: e.code ?? null,
      streetName: e.streetName ?? "",
      kind: e.kind,
      tiles: e.tiles ?? 0,
      distanceM,
      timeS,
      dist: distanceM,
      time: timeS,
      isEstimated: e.isEstimated ?? false,
      rangeTiles: e.rangeTiles ?? null,
      rangeDistM: e.rangeDistM ?? null,
    });
    nodes.push(p.from);
    curr = p.from;
  }
  nodes.reverse();
  steps.reverse();

  const totalDistanceRaw = steps.reduce((sum, s) => sum + s.distanceM, 0);
  const totalTilesRaw = steps.reduce((sum, s) => sum + s.tiles, 0);
  const totalTimeS = steps.reduce((sum, s) => sum + s.timeS, 0);
  const totalDistanceM = Math.round(totalDistanceRaw * 100) / 100;
  const totalTiles = Math.round(totalTilesRaw * 100) / 100;

  return {
    reachable: true,
    nodes,
    steps,
    edgeCodes: steps.map((s) => s.code).filter(Boolean),
    metric,
    totalDistanceM,
    totalTiles,
    totalTimeS,
    totalDist: totalDistanceM,
    totalTime: totalTimeS,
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
  const metric = state.metric === "distance" ? "distance" : "time";
  const active = buildActiveGraphs(model, state);
  const dijkstraActive = runDijkstra(active.directedAdj, state.originId, metric);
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
  const dijkstraNormal = runDijkstra(normal.directedAdj, state.originId, metric);
  const normalPath = reconstructPath(dijkstraNormal, state.originId, state.targetId);

  const detourTimeRatio =
    activePath.reachable && normalPath.reachable && normalPath.totalTimeS > 0
      ? activePath.totalTimeS / normalPath.totalTimeS
      : null;
  const detourDistRatio =
    activePath.reachable && normalPath.reachable && normalPath.totalDistanceM > 0
      ? activePath.totalDistanceM / normalPath.totalDistanceM
      : null;

  return {
    active,
    dijkstraActive,
    activePath,
    normalPath,
    detourTimeRatio,
    detourDistRatio,
    metric,
    resilience,
    graphStats,
    totalRooms: model.allRooms.length,
  };
}
