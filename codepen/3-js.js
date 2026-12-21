import * as THREE from "https://esm.sh/three@0.186.0";
import { OrbitControls } from "https://esm.sh/three@0.186.0/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "https://esm.sh/three@0.186.0/examples/jsm/environments/RoomEnvironment.js";

const params = new URLSearchParams(window.location.search);
const isRecordMode = params.get("record") === "1";
if (params.get("minimal") === "1") {
  document.getElementById("info-card").classList.add("hidden");
  document.getElementById("legend-card").classList.add("hidden");
  document.getElementById("ticker").classList.add("hidden");
  document.getElementById("scale-badge").classList.add("hidden");
}
if (isRecordMode) {
  document.getElementById("btn-play").style.display = "none";
  document.getElementById("btn-explode").style.display = "none";
}

/* ===================== 1. GRAPH ENGINE (EXACT 5-FLOOR LANTAI 1.pdf) ===================== */
const NUM_FLOORS = 5;
const LAYOUT = {
  floorHeight: 3.7,
  explodedGap: 2.45,
  baseY: 0.55,
  width: 21.6,
  depth: 26.8,
  westRoomX: -8.1,
  eastRoomX: 8.1,
  westCorrX: -5.1,
  eastCorrX: 5.1,
  northCorrZ: -8.2,
  southCorrZ: 8.2,
  zRow1: -10.5,
  zRow2: -5.1,
  zMid: 0.0,
  zToilet: 2.5,
  zRow3: 5.1,
  zRow4: 10.5,
  perpusCenterZ: -5.2,
  perpusDepth: 14.4,
  stairX: -1.65,
  liftX: 1.55,
  northCoreZ: -10.8,
  southCoreZ: 10.8,
  westEntranceX: -10.5,
  westEntranceZ: 0.0,
  southEntranceX: 4.5,
  southEntranceZ: 11.4,
};

const floorY = (f, k = 0) => LAYOUT.baseY + f * (LAYOUT.floorHeight + k * LAYOUT.explodedGap);
const toiletId = (f) => `T${f + 1}`;
const stairNorthId = (f) => `TU${f + 1}`;
const liftNorthId = (f) => `LU${f + 1}`;
const stairSouthId = (f) => `TS${f + 1}`;
const liftSouthId = (f) => `LS${f + 1}`;
const ENTRANCE_WEST_ID = "PB";
const ENTRANCE_SOUTH_ID = "PS";
const PERPUS_ID = "PERPUS";
const edgeKey = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);

function getFloorSpec(f) {
  const fl = f + 1;
  if (f === 3) {
    return {
      west: [
        { id: PERPUS_ID, name: "PERPUS · Perpustakaan Lt.4", isLibrary: true, z: LAYOUT.perpusCenterZ, corrZ: LAYOUT.northCorrZ, boxDepth: LAYOUT.perpusDepth },
        { id: "R401", name: "R401 · Kelas Barat Lt.4", z: LAYOUT.zRow3, corrZ: LAYOUT.zRow3, boxDepth: 4.1 },
        { id: "R402", name: "R402 · Kelas Barat Lt.4", z: LAYOUT.zRow4, corrZ: LAYOUT.southCorrZ, boxDepth: 4.1 },
      ],
      east: [
        { id: "R403", name: "R403 · Kelas Timur Lt.4", z: LAYOUT.zRow1, corrZ: LAYOUT.northCorrZ, boxDepth: 4.1 },
        { id: "R404", name: "R404 · Kelas Timur Lt.4", z: LAYOUT.zRow2, corrZ: LAYOUT.zRow2, boxDepth: 4.1 },
        { id: "R405", name: "R405 · Kelas Timur Lt.4", z: LAYOUT.zRow4, corrZ: LAYOUT.southCorrZ, boxDepth: 4.1 },
      ],
    };
  }
  if (f === 4) {
    return {
      west: [
        { id: "R501", name: "R501 · Kelas Barat Lt.5", z: -10.5, corrZ: LAYOUT.northCorrZ, boxDepth: 3.9 },
        { id: "R502", name: "R502 · Kelas Barat Lt.5", z: -5.25, corrZ: -5.25, boxDepth: 3.9 },
        { id: "R503", name: "R503 · Kelas Barat Tengah Lt.5", z: 0.0, corrZ: 0.0, boxDepth: 3.9 },
        { id: "R504", name: "R504 · Kelas Barat Lt.5", z: 5.25, corrZ: 5.25, boxDepth: 3.9 },
        { id: "R505", name: "R505 · Kelas Barat Lt.5", z: 10.5, corrZ: LAYOUT.southCorrZ, boxDepth: 3.9 },
      ],
      east: [
        { id: "R506", name: "R506 · Kelas Timur Lt.5", z: LAYOUT.zRow1, corrZ: LAYOUT.northCorrZ, boxDepth: 4.1 },
        { id: "R507", name: "R507 · Kelas Timur Lt.5", z: LAYOUT.zRow2, corrZ: LAYOUT.zRow2, boxDepth: 4.1 },
        { id: "R508", name: "R508 · Kelas Timur Lt.5", z: LAYOUT.zRow4, corrZ: LAYOUT.southCorrZ, boxDepth: 4.1 },
      ],
    };
  }
  // Lantai 1: real Gedung Perkuliahan B room names (map rotated 90° CW)
  if (f === 0) {
    return {
      west: [
        { id: "R101", name: "R101 · R. Dosen P. Multimedia (Lt.1)", realName: "R. Dosen P. Multimedia", z: LAYOUT.zRow1, corrZ: LAYOUT.northCorrZ, boxDepth: 4.1 },
        { id: "R102", name: "R102 · R. Prodi P. Multimedia (Lt.1)", realName: "R. Prodi P. Multimedia", z: LAYOUT.zRow2, corrZ: LAYOUT.zRow2, boxDepth: 4.1 },
        { id: "R103", name: "R103 · R. Prodi Tekkom (Lt.1)", realName: "R. Prodi Tekkom", z: LAYOUT.zRow3, corrZ: LAYOUT.zRow3, boxDepth: 4.1 },
        { id: "R104", name: "R104 · R. Dosen Tekkom (Lt.1)", realName: "R. Dosen Tekkom", z: LAYOUT.zRow4, corrZ: LAYOUT.southCorrZ, boxDepth: 4.1 },
      ],
      east: [
        { id: "R105", name: "R105 · R. Dosen RPL (Lt.1)", realName: "R. Dosen RPL", z: LAYOUT.zRow1, corrZ: LAYOUT.northCorrZ, boxDepth: 4.1 },
        { id: "R106", name: "R106 · R. Prodi RPL (Lt.1)", realName: "R. Prodi RPL", z: LAYOUT.zRow2, corrZ: LAYOUT.zRow2, boxDepth: 4.1 },
        { id: "R107", name: "R107 · R. Kerjasama Kelembagaan (Lt.1)", realName: "R. Kerjasama Kelembagaan", z: LAYOUT.zRow4, corrZ: LAYOUT.southCorrZ, boxDepth: 4.1 },
      ],
    };
  }
  // Lantai 2: real Gedung Perkuliahan B room names (same poster orientation as Lt.1)
  if (f === 1) {
    return {
      west: [
        { id: "R201", name: "R201 · Ruang Kelas 2A (Lt.2)", realName: "Ruang Kelas 2A", z: LAYOUT.zRow1, corrZ: LAYOUT.northCorrZ, boxDepth: 4.1 },
        { id: "R202", name: "R202 · R. Microteaching (Lt.2)", realName: "R. Microteaching", z: LAYOUT.zRow2, corrZ: LAYOUT.zRow2, boxDepth: 4.1 },
        { id: "R203", name: "R203 · R. Prodi Mag. PGSD (Lt.2)", realName: "R. Prodi Mag. PGSD", z: LAYOUT.zRow3, corrZ: LAYOUT.zRow3, boxDepth: 4.1 },
        { id: "R204", name: "R204 · R. Dosen Mag. PGSD (Lt.2)", realName: "R. Dosen Mag. PGSD", z: LAYOUT.zRow4, corrZ: LAYOUT.southCorrZ, boxDepth: 4.1 },
      ],
      east: [
        { id: "R205", name: "R205 · Ruang Kelas 2B (Lt.2)", realName: "Ruang Kelas 2B", z: LAYOUT.zRow1, corrZ: LAYOUT.northCorrZ, boxDepth: 4.1 },
        { id: "R206", name: "R206 · Lab. RPL (Lt.2)", realName: "Lab. RPL", z: LAYOUT.zRow2, corrZ: LAYOUT.zRow2, boxDepth: 4.1 },
        { id: "R207", name: "R207 · Labkom Bahasa (Lt.2)", realName: "Labkom Bahasa", z: LAYOUT.zRow4, corrZ: LAYOUT.southCorrZ, boxDepth: 4.1 },
      ],
    };
  }
  return {
    west: [
      { id: `R${fl}01`, name: `R${fl}01 · Kelas Barat Lt.${fl}`, z: LAYOUT.zRow1, corrZ: LAYOUT.northCorrZ, boxDepth: 4.1 },
      { id: `R${fl}02`, name: `R${fl}02 · Kelas Barat Lt.${fl}`, z: LAYOUT.zRow2, corrZ: LAYOUT.zRow2, boxDepth: 4.1 },
      { id: `R${fl}03`, name: `R${fl}03 · Kelas Barat Lt.${fl}`, z: LAYOUT.zRow3, corrZ: LAYOUT.zRow3, boxDepth: 4.1 },
      { id: `R${fl}04`, name: `R${fl}04 · Kelas Barat Lt.${fl}`, z: LAYOUT.zRow4, corrZ: LAYOUT.southCorrZ, boxDepth: 4.1 },
    ],
    east: [
      { id: `R${fl}05`, name: `R${fl}05 · Kelas Timur Lt.${fl}`, z: LAYOUT.zRow1, corrZ: LAYOUT.northCorrZ, boxDepth: 4.1 },
      { id: `R${fl}06`, name: `R${fl}06 · Kelas Timur Lt.${fl}`, z: LAYOUT.zRow2, corrZ: LAYOUT.zRow2, boxDepth: 4.1 },
      { id: `R${fl}07`, name: `R${fl}07 · Kelas Timur Lt.${fl}`, z: LAYOUT.zRow4, corrZ: LAYOUT.southCorrZ, boxDepth: 4.1 },
    ],
  };
}

function createBuildingModel() {
  const nodes = new Map();
  const roomsByFloor = Array.from({ length: NUM_FLOORS }, () => []);
  const corridorSegments = [];

  for (let f = 0; f < NUM_FLOORS; f++) {
    const fl = f + 1;
    const y = floorY(f, 0);
    const spec = getFloorSpec(f);

    for (const r of spec.west) {
      const n = { id: r.id, name: r.name, realName: r.realName, type: "room", isLibrary: Boolean(r.isLibrary), wing: "west", floor: f, boxDepth: r.boxDepth, pos: { x: LAYOUT.westCorrX, y, z: r.corrZ }, roomCenter: { x: LAYOUT.westRoomX, y: y + 1.35, z: r.z } };
      nodes.set(r.id, n); roomsByFloor[f].push(n);
    }
    for (const r of spec.east) {
      const n = { id: r.id, name: r.name, realName: r.realName, type: "room", isLibrary: false, wing: "east", floor: f, boxDepth: r.boxDepth, pos: { x: LAYOUT.eastCorrX, y, z: r.corrZ }, roomCenter: { x: LAYOUT.eastRoomX, y: y + 1.35, z: r.z } };
      nodes.set(r.id, n); roomsByFloor[f].push(n);
    }

    const tId = toiletId(f);
    nodes.set(tId, { id: tId, name: `Toilet Lt.${fl}`, type: "toilet", floor: f, pos: { x: LAYOUT.eastCorrX, y, z: LAYOUT.zToilet }, roomCenter: { x: LAYOUT.eastRoomX, y: y + 1.35, z: LAYOUT.zToilet } });
    nodes.set(stairNorthId(f), { id: stairNorthId(f), name: `Tangga Utara Lt.${fl}`, type: "stair", side: "north", floor: f, pos: { x: LAYOUT.stairX, y, z: LAYOUT.northCorrZ } });
    nodes.set(liftNorthId(f), { id: liftNorthId(f), name: `Lift Utara Lt.${fl}`, type: "lift", side: "north", floor: f, pos: { x: LAYOUT.liftX, y, z: LAYOUT.northCorrZ } });
    nodes.set(stairSouthId(f), { id: stairSouthId(f), name: `Tangga Selatan Lt.${fl}`, type: "stair", side: "south", floor: f, pos: { x: LAYOUT.stairX, y, z: LAYOUT.southCorrZ } });
    nodes.set(liftSouthId(f), { id: liftSouthId(f), name: `Lift Selatan Lt.${fl}`, type: "lift", side: "south", floor: f, pos: { x: LAYOUT.liftX, y, z: LAYOUT.southCorrZ } });

    if (f === 0) {
      nodes.set(ENTRANCE_WEST_ID, { id: ENTRANCE_WEST_ID, name: "PB · Pintu Barat Lt.1", type: "entrance", floor: 0, pos: { x: LAYOUT.westCorrX, y, z: LAYOUT.zMid }, doorPos: { x: LAYOUT.westEntranceX, y, z: LAYOUT.westEntranceZ } });
      nodes.set(ENTRANCE_SOUTH_ID, { id: ENTRANCE_SOUTH_ID, name: "PS · Pintu Selatan Lt.1", type: "entrance", floor: 0, pos: { x: LAYOUT.southEntranceX, y, z: LAYOUT.southCorrZ }, doorPos: { x: LAYOUT.southEntranceX, y, z: LAYOUT.southEntranceZ } });
    }

    const pushSeg = (code, a, b, dist, time) => corridorSegments.push({ key: edgeKey(a, b), code, a, b, floor: f, dist, time });
    const fW = spec.west[0].id, lW = spec.west[spec.west.length - 1].id;
    const fE = spec.east[0].id, sE = spec.east[1].id, lE = spec.east[spec.east.length - 1].id;

    pushSeg(`K${fl}-U1`, fW, stairNorthId(f), 10, 8);
    pushSeg(`K${fl}-U2`, stairNorthId(f), fE, 10, 8);
    if (f === 0) {
      pushSeg("K1-B1", "R101", "R102", 10, 8);
      pushSeg("K1-B2", "R102", ENTRANCE_WEST_ID, 7, 6);
      pushSeg("K1-B3", ENTRANCE_WEST_ID, "R103", 7, 6);
      pushSeg("K1-B4", "R103", "R104", 10, 8);
    } else if (f === 3) {
      pushSeg("K4-B1", PERPUS_ID, "R401", 14, 11);
      pushSeg("K4-B2", "R401", "R402", 10, 8);
    } else if (f === 4) {
      pushSeg("K5-B1", "R501", "R502", 7, 6);
      pushSeg("K5-B2", "R502", "R503", 7, 6);
      pushSeg("K5-B3", "R503", "R504", 7, 6);
      pushSeg("K5-B4", "R504", "R505", 7, 6);
    } else {
      pushSeg(`K${fl}-B1`, `R${fl}01`, `R${fl}02`, 10, 8);
      pushSeg(`K${fl}-B2`, `R${fl}02`, `R${fl}03`, 14, 11);
      pushSeg(`K${fl}-B3`, `R${fl}03`, `R${fl}04`, 10, 8);
    }
    pushSeg(`K${fl}-T1`, fE, sE, 10, 8);
    pushSeg(`K${fl}-T2`, sE, tId, 14, 11);
    pushSeg(`K${fl}-T3`, tId, lE, 14, 11);
    pushSeg(`K${fl}-S1`, lW, stairSouthId(f), 10, 8);
    if (f === 0) {
      pushSeg("K1-S2", stairSouthId(0), ENTRANCE_SOUTH_ID, 7, 6);
      pushSeg("K1-S3", ENTRANCE_SOUTH_ID, lE, 6, 5);
    } else {
      pushSeg(`K${fl}-S2`, stairSouthId(f), lE, 10, 8);
    }
  }
  return { nodes, roomsByFloor, allRooms: roomsByFloor.flat(), corridorSegments };
}

function evaluateScenario(model, sc) {
  const dir = new Map(), und = new Map(), active = new Set();
  const addN = (id) => { active.add(id); if (!dir.has(id)) dir.set(id, []); if (!und.has(id)) und.set(id, []); };

  for (const r of model.allRooms) addN(r.id);
  for (let f = 0; f < NUM_FLOORS; f++) {
    addN(toiletId(f)); addN(stairNorthId(f)); addN(stairSouthId(f));
    if (sc.northLiftOn) addN(liftNorthId(f));
    if (sc.southLiftOn) addN(liftSouthId(f));
  }
  addN(ENTRANCE_WEST_ID); addN(ENTRANCE_SOUTH_ID);

  const addD = (a, b, time, dist, kind, meta = {}) => { if (active.has(a) && active.has(b)) dir.get(a).push({ to: b, time, dist, kind, ...meta }); };
  const addU = (a, b, kind) => { if (active.has(a) && active.has(b)) { const k = edgeKey(a, b); und.get(a).push({ to: b, key: k, kind }); und.get(b).push({ to: a, key: k, kind }); } };

  const blocked = new Set(sc.blocked || []);
  for (const s of model.corridorSegments) {
    if (blocked.has(s.key)) continue;
    addD(s.a, s.b, s.time, s.dist, "corridor", { key: s.key, code: s.code });
    addD(s.b, s.a, s.time, s.dist, "corridor", { key: s.key, code: s.code });
    addU(s.a, s.b, "corridor");
  }
  for (let f = 0; f < NUM_FLOORS; f++) {
    const fl = f + 1;
    if (sc.northLiftOn) { addD(stairNorthId(f), liftNorthId(f), 4, 4, "lift-access", { code: `AL${fl}-U` }); addD(liftNorthId(f), stairNorthId(f), 4, 4, "lift-access", { code: `AL${fl}-U` }); addU(stairNorthId(f), liftNorthId(f), "lift-access"); }
    if (sc.southLiftOn) { addD(stairSouthId(f), liftSouthId(f), 4, 4, "lift-access", { code: `AL${fl}-S` }); addD(liftSouthId(f), stairSouthId(f), 4, 4, "lift-access", { code: `AL${fl}-S` }); addU(stairSouthId(f), liftSouthId(f), "lift-access"); }
  }
  for (let f = 0; f < NUM_FLOORS - 1; f++) {
    const a = f + 1, b = f + 2;
    if (sc.northStairOn) { addD(stairNorthId(f), stairNorthId(f + 1), 22, 14, "stair-up", { side: "north", code: `TGU(${a}↑${b})` }); addD(stairNorthId(f + 1), stairNorthId(f), 14, 14, "stair-down", { side: "north", code: `TGU(${b}↓${a})` }); addU(stairNorthId(f), stairNorthId(f + 1), "stair"); }
    if (sc.southStairOn) { addD(stairSouthId(f), stairSouthId(f + 1), 22, 14, "stair-up", { side: "south", code: `TGS(${a}↑${b})` }); addD(stairSouthId(f + 1), stairSouthId(f), 14, 14, "stair-down", { side: "south", code: `TGS(${b}↓${a})` }); addU(stairSouthId(f), stairSouthId(f + 1), "stair"); }
  }
  for (let f = 0; f < NUM_FLOORS; f++) {
    for (let g = 0; g < NUM_FLOORS; g++) {
      if (f === g) continue;
      const diff = Math.abs(g - f), t = 12 + diff * 3, d = diff * 4, arr = g > f ? "↑" : "↓";
      if (sc.northLiftOn) addD(liftNorthId(f), liftNorthId(g), t, d, "lift-ride", { side: "north", code: `LFU(${f + 1}${arr}${g + 1})` });
      if (sc.southLiftOn) addD(liftSouthId(f), liftSouthId(g), t, d, "lift-ride", { side: "south", code: `LFS(${f + 1}${arr}${g + 1})` });
    }
    if (f < NUM_FLOORS - 1) {
      if (sc.northLiftOn) addU(liftNorthId(f), liftNorthId(f + 1), "lift-shaft");
      if (sc.southLiftOn) addU(liftSouthId(f), liftSouthId(f + 1), "lift-shaft");
    }
  }

  const distT = new Map([...dir.keys()].map((k) => [k, Infinity]));
  const distM = new Map([...dir.keys()].map((k) => [k, Infinity]));
  const prev = new Map(), vis = new Set();
  if (sc.originId && distT.has(sc.originId)) { distT.set(sc.originId, 0); distM.set(sc.originId, 0); }
  while (true) {
    let u = null, best = Infinity;
    for (const [k, d] of distT) if (!vis.has(k) && d < best) { best = d; u = k; }
    if (!u) break;
    vis.add(u);
    for (const e of dir.get(u)) {
      if (!vis.has(e.to) && best + e.time < distT.get(e.to)) {
        distT.set(e.to, best + e.time);
        distM.set(e.to, distM.get(u) + e.dist);
        prev.set(e.to, { from: u, edge: e });
      }
    }
  }

  const sptEdges = [];
  for (const [to, info] of prev.entries()) sptEdges.push({ from: info.from, to, edge: info.edge });

  const steps = [], nodesPath = [];
  let reachable = Boolean(sc.targetId) && Number.isFinite(distT.get(sc.targetId));
  if (reachable) {
    let cur = sc.targetId;
    nodesPath.push(cur);
    while (cur !== sc.originId) {
      const p = prev.get(cur);
      if (!p) break;
      steps.push({ from: p.from, to: cur, ...p.edge });
      nodesPath.push(p.from);
      cur = p.from;
    }
    steps.reverse();
    nodesPath.reverse();
  }

  const disc = new Map(), low = new Map(), parent = new Map();
  const aps = new Set(), bridges = new Set(), comps = [];
  let tm = 0;
  const dfs = (u, c) => {
    disc.set(u, tm); low.set(u, tm++); c.push(u);
    let ch = 0;
    for (const { to: v, key } of und.get(u)) {
      if (!disc.has(v)) {
        ch++; parent.set(v, u); dfs(v, c);
        low.set(u, Math.min(low.get(u), low.get(v)));
        if ((!parent.has(u) && ch > 1) || (parent.has(u) && low.get(v) >= disc.get(u))) aps.add(u);
        if (low.get(v) > disc.get(u)) bridges.add(key);
      } else if (v !== parent.get(u)) {
        low.set(u, Math.min(low.get(u), disc.get(v)));
      }
    }
  };
  for (const id of und.keys()) if (!disc.has(id)) { const c = []; dfs(id, c); comps.push(c); }
  comps.sort((a, b) => (b.includes(ENTRANCE_WEST_ID) ? 1000 : 0) + b.length - ((a.includes(ENTRANCE_WEST_ID) ? 1000 : 0) + a.length));
  const isolated = new Set();
  for (let i = 1; i < comps.length; i++) for (const id of comps[i]) if (model.nodes.get(id)?.type === "room") isolated.add(id);

  return {
    active, und, sptEdges, reachable, steps, nodesPath,
    totalTime: distT.get(sc.targetId),
    totalDist: distM.get(sc.targetId),
    aps, bridges, isolated, blocked,
  };
}

/* ===================== 2. PRESENTATION PLAYLIST (MOBILISASI ONLY) ===================== */
const SCENARIOS = [
  {
    mode: "graph",
    kicker: "Konsep Pemodelan Graf",
    title: "PEMODELAN GRAF MOBILISASI G = (V, E, w)",
    sub: "Gedung Baru 5 Lantai → 62 Simpul, 78 Sisi Fisik & 61 Sisi Pohon SPT",
    pill: "|V|=62 • |E|=78 • 2-CONNECTED",
    pillClass: "safe",
    northLiftOn: true, southLiftOn: true, northStairOn: true, southStairOn: true,
    blocked: [],
    originId: ENTRANCE_WEST_ID, targetId: "R506",
  },
  {
    mode: "stress",
    kicker: "Navigasi Normal (Dijkstra)",
    title: "MOBILISASI NORMAL — PB (LT.1) → R506 (LT.5)",
    sub: "Rute optimal memanfaatkan koridor cincin + Lift Utara",
    pillClass: "safe",
    northLiftOn: true, southLiftOn: true, northStairOn: true, southStairOn: true,
    blocked: [],
    originId: ENTRANCE_WEST_ID, targetId: "R506",
    note: "<strong>Aplikasi Dijkstra:</strong> Algoritma memilih koridor <code>K1-B2 → K1-B1 → K1-U1</code> lalu naik <strong>Lift Utara</strong> ke Lt.5 karena bobot lift (<code>24 dtk</code>) jauh lebih cepat dibanding naik tangga 4 lantai (<code>88 dtk</code>).",
  },
  {
    mode: "stress",
    kicker: "Uji Darurat Mati Listrik",
    title: "MATI LISTRIK — PB (LT.1) → PERPUSTAKAAN (LT.4)",
    sub: "Lift padam — navigasi beralih mendaki Tangga Utara (↑22 dtk/lt)",
    pillClass: "warn",
    northLiftOn: false, southLiftOn: false, northStairOn: true, southStairOn: true,
    blocked: [],
    originId: ENTRANCE_WEST_ID, targetId: PERPUS_ID,
    showBaseline: true,
    note: "<strong>Bobot Graf Berarah Asimetris:</strong> Tanpa lift, jalur menuju <code>PERPUS</code> (Lt.4) beralih ke <code>TGU(1↑2→3→4)</code>. Garis biru putus-putus menunjukkan rute normal via Lift Utara.",
  },
  {
    mode: "stress",
    kicker: "Gangguan Ganda (Memutar)",
    title: "BLOKIR KORIDOR LT.3 — R302 → R303 MEMUTAR",
    sub: "Koridor K3-B2 & K3-T2 diblokir — rute memutar lewat Lt.4 (Perpus)",
    pillClass: "warn",
    northLiftOn: false, southLiftOn: false, northStairOn: true, southStairOn: true,
    blocked: [edgeKey("R302", "R303"), edgeKey("R306", toiletId(2))],
    originId: "R302", targetId: "R303",
    showBaseline: true,
    note: "<strong>Redundansi 3D &amp; Tarjan:</strong> Pemotongan cincin Lt.3 memunculkan <strong>6 Titik Rawan (AP)</strong> &amp; <strong>8 Jembatan Kritis</strong> (oranye). Rute memutar lewat <code>Lt.4 (PERPUS)</code> karena lebih hemat 8 dtk dibanding Lt.2.",
  },
  {
    mode: "stress",
    kicker: "Deteksi Isolasi (Tarjan)",
    title: "SAYAP UTARA LT.3 TERISOLASI TOTAL",
    sub: "Tangga Utara ditutup + blokir K3-B2 & K3-T2 → 4 kelas terputus",
    pillClass: "danger",
    northLiftOn: false, southLiftOn: false, northStairOn: false, southStairOn: true,
    blocked: [edgeKey("R302", "R303"), edgeKey("R306", toiletId(2))],
    originId: "R302", targetId: ENTRANCE_WEST_ID,
    note: "<strong>Komponen Graf Terpisah:</strong> Penutupan <strong>Tangga Utara</strong> memutus jembatan terakhir sayap Utara Lt.3 — 4 kelas (<code>R301, R302, R305, R306</code>) terisolasi dari pintu keluar Lt.1!",
  },
];

/* ===================== 3. THREE.JS r186 SCENE ===================== */
const container = document.getElementById("stage");
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x090908);
scene.fog = new THREE.FogExp2(0x090908, 0.0068);

const pmrem = new THREE.PMREMGenerator(renderer);
const roomEnv = new RoomEnvironment();
scene.environment = pmrem.fromScene(roomEnv, 0.04).texture;
scene.environmentIntensity = 0.42;
roomEnv.dispose();
pmrem.dispose();

// Generous zoomed-out cinematic framing so all 5 expanded floors fit cleanly inside viewport
const camera = new THREE.PerspectiveCamera(38, container.clientWidth / container.clientHeight, 0.1, 280);
camera.position.set(46, 36, 52);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.target.set(0, 10.5, 0);
controls.minDistance = 24;
controls.maxDistance = 120;
controls.maxPolarAngle = Math.PI * 0.485;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.68;
controls.update();

let idleResumeTimer = null;
controls.addEventListener("start", () => {
  controls.autoRotate = false;
  clearTimeout(idleResumeTimer);
});
controls.addEventListener("end", () => {
  clearTimeout(idleResumeTimer);
  idleResumeTimer = setTimeout(() => { controls.autoRotate = true; }, 5500);
});

scene.add(new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.98));
const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.25);
keyLight.position.set(28, 52, 30);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.left = -30; keyLight.shadow.camera.right = 30;
keyLight.shadow.camera.top = 34; keyLight.shadow.camera.bottom = -26;
keyLight.shadow.normalBias = 0.03;
scene.add(keyLight);
const rimLight = new THREE.DirectionalLight(0x60a5fa, 0.85);
rimLight.position.set(-30, 26, -26);
scene.add(rimLight);

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(200, 200),
  new THREE.MeshStandardMaterial({ color: 0x0b0b0a, roughness: 0.94, metalness: 0.04 }),
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);
const grid = new THREE.GridHelper(120, 60, 0x2d2c28, 0x171715);
grid.position.y = 0.015;
scene.add(grid);

const plinth = new THREE.Mesh(
  new THREE.BoxGeometry(LAYOUT.width + 2, 0.5, LAYOUT.depth + 2),
  new THREE.MeshStandardMaterial({ color: 0x1c1c1a, roughness: 0.85, metalness: 0.12 }),
);
plinth.position.set(0, 0.25, 0);
plinth.receiveShadow = true;
scene.add(plinth);

// Monochrome architectural compass rose on ground plane (canvas top → world -Z = Utara)
// U = -Z, S = +Z, B = -X, T = +X (matches 90° CW rotated evacuation map orientation)
function makeCompassTex() {
  const size = 1024;
  const cvs = document.createElement("canvas");
  cvs.width = size; cvs.height = size;
  const ctx = cvs.getContext("2d");
  const c = size / 2;

  ctx.beginPath();
  ctx.arc(c, c, 388, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(10, 12, 15, 0.80)";
  ctx.fill();
  ctx.strokeStyle = "rgba(226, 232, 240, 0.30)";
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(c, c, 344, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.save();
  ctx.translate(c, c);
  for (let i = 0; i < 36; i++) {
    const major = i % 9 === 0;
    const mid = i % 3 === 0;
    const a = (i * Math.PI) / 18 - Math.PI / 2;
    const r0 = 344;
    const r1 = major ? 384 : mid ? 370 : 360;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
    ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
    ctx.strokeStyle = major ? "rgba(226, 232, 240, 0.55)" : "rgba(148, 163, 184, 0.32)";
    ctx.lineWidth = major ? 6 : 3;
    ctx.stroke();
  }
  ctx.restore();

  const drawPoint = (angle, length, halfWidth, light, dark) => {
    const dx = Math.cos(angle), dy = Math.sin(angle);
    const px = -dy, py = dx;
    const tipX = c + dx * length, tipY = c + dy * length;
    const midX = c + dx * length * 0.34, midY = c + dy * length * 0.34;
    const leftX = midX + px * halfWidth, leftY = midY + py * halfWidth;
    const rightX = midX - px * halfWidth, rightY = midY - py * halfWidth;

    ctx.beginPath(); ctx.moveTo(c, c); ctx.lineTo(tipX, tipY); ctx.lineTo(leftX, leftY); ctx.closePath();
    ctx.fillStyle = light; ctx.fill();
    ctx.beginPath(); ctx.moveTo(c, c); ctx.lineTo(tipX, tipY); ctx.lineTo(rightX, rightY); ctx.closePath();
    ctx.fillStyle = dark; ctx.fill();
    ctx.beginPath(); ctx.moveTo(c, c); ctx.lineTo(tipX, tipY); ctx.lineTo(leftX, leftY); ctx.lineTo(rightX, rightY); ctx.closePath();
    ctx.strokeStyle = "rgba(15, 23, 42, 0.85)"; ctx.lineWidth = 3; ctx.stroke();
  };

  for (const a of [-Math.PI / 4, Math.PI / 4, (3 * Math.PI) / 4, (-3 * Math.PI) / 4]) {
    drawPoint(a, 190, 34, "#64748b", "#334155");
  }
  // South (+Z), West (-X), East (+X)
  drawPoint(Math.PI / 2, 292, 58, "#cbd5e1", "#64748b");
  drawPoint(Math.PI, 276, 56, "#cbd5e1", "#64748b");
  drawPoint(0, 276, 56, "#cbd5e1", "#64748b");

  // North (U, -Z): emphasized pointed arrow
  ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 16; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(c, c); ctx.lineTo(c, c - 220); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(c, c - 330); ctx.lineTo(c + 74, c - 205); ctx.lineTo(c - 74, c - 205); ctx.closePath();
  ctx.fillStyle = "#f8fafc"; ctx.fill();
  ctx.strokeStyle = "rgba(15, 23, 42, 0.9)"; ctx.lineWidth = 4; ctx.stroke();

  // Center hub
  ctx.beginPath(); ctx.arc(c, c, 30, 0, Math.PI * 2);
  ctx.fillStyle = "#0b0f17"; ctx.fill();
  ctx.strokeStyle = "#e2e8f0"; ctx.lineWidth = 6; ctx.stroke();

  // Cardinal letters: U (top = -Z), S (bottom = +Z), B (left = -X), T (right = +X)
  ctx.fillStyle = "#f8fafc";
  ctx.font = "700 104px Inter, system-ui, sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("U", c, 56);
  ctx.fillText("S", c, size - 56);
  ctx.fillText("B", 56, c + 4);
  ctx.fillText("T", size - 56, c + 4);

  const t = new THREE.CanvasTexture(cvs);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

const compassTex = makeCompassTex();
const compass = new THREE.Mesh(
  new THREE.PlaneGeometry(5.6, 5.6),
  new THREE.MeshBasicMaterial({ map: compassTex, transparent: true, depthWrite: false }),
);
compass.rotation.x = -Math.PI / 2;
compass.position.set(LAYOUT.width / 2 + 3.2, 0.04, -7.0);
scene.add(compass);

function makeLabelTex(text, opts = {}) {
  const { w = 224, h = 88, bg = "rgba(15,23,42,0.92)", border = "rgba(148,163,184,0.55)", color = "#f8fafc", font = "800 40px Inter, sans-serif", radius = 12 } = opts;
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const ctx = c.getContext("2d");
  ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(4, 4, w - 8, h - 8, radius); ctx.fill();
  ctx.strokeStyle = border; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = color; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const lines = String(text).split("\n");
  if (lines.length === 1) {
    ctx.font = font;
    ctx.fillText(lines[0], w / 2, h / 2 + 2);
  } else {
    const m = font.match(/(\d+)px/);
    const basePx = m ? Number(m[1]) : 40;
    const subFont = font.replace(/\d+px/, `${Math.max(14, Math.round(basePx * 0.44))}px`);
    ctx.font = font;
    ctx.fillText(lines[0], w / 2, h * 0.40);
    ctx.font = subFont;
    ctx.fillText(lines.slice(1).join(" "), w / 2, h * 0.72);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function makeHazardTex() {
  const c = document.createElement("canvas"); c.width = 128; c.height = 128;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#dc2626"; ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = "#facc15"; ctx.beginPath();
  for (let i = -128; i < 256; i += 32) { ctx.moveTo(i, 0); ctx.lineTo(i + 16, 0); ctx.lineTo(i - 112, 128); ctx.lineTo(i - 128, 128); ctx.closePath(); }
  ctx.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function disposeGroup(g) {
  while (g.children.length) {
    const ch = g.children[0]; g.remove(ch);
    ch.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        const ms = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of ms) { for (const v of Object.values(m)) if (v?.isTexture) v.dispose(); m.dispose(); }
      }
      if (typeof o.dispose === "function") o.dispose();
    });
  }
}

const hazardTex = makeHazardTex();
const model = createBuildingModel();

const floorGroups = [];
const roomMeshes = new Map();
const corridorMeshes = new Map();
const stairFlights = { north: [], south: [] };
const stairBarricades = { north: [], south: [] };
const liftShafts = {};
const liftCabins = {};

const slabMat = new THREE.MeshStandardMaterial({ color: 0x243040, roughness: 0.8, metalness: 0.16 });
const colMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65, metalness: 0.3 });
const stepMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.65, metalness: 0.25 });
const ringGeo = new THREE.TorusGeometry(0.55, 0.095, 12, 28);

for (let f = 0; f < NUM_FLOORS; f++) {
  const fg = new THREE.Group();
  fg.position.y = floorY(f, 0);
  scene.add(fg);
  floorGroups.push(fg);

  const slab = new THREE.Mesh(new THREE.BoxGeometry(LAYOUT.width, 0.22, LAYOUT.depth), slabMat);
  slab.position.set(0, -0.11, 0); slab.receiveShadow = true; slab.castShadow = true;
  fg.add(slab);

  const frame = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(LAYOUT.width + 0.06, 0.24, LAYOUT.depth + 0.06)),
    new THREE.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.45 }),
  );
  frame.position.set(0, -0.11, 0);
  fg.add(frame);

  const hallLbl = new THREE.Mesh(
    new THREE.PlaneGeometry(7.2, 2.2),
    new THREE.MeshBasicMaterial({ map: makeLabelTex(`LANTAI ${f + 1}`, { w: 512, h: 150, bg: "rgba(15,23,42,0.42)", border: "rgba(148,163,184,0.22)", font: "800 68px Inter, sans-serif" }), transparent: true, depthWrite: false }),
  );
  hallLbl.rotation.x = -Math.PI / 2; hallLbl.position.set(0, 0.03, 0);
  fg.add(hallLbl);

  // Exterior floor badge (LT 1..LT 5)
  const ltTex = makeLabelTex(`LT ${f + 1}`, { w: 140, h: 68, bg: "rgba(15,23,42,0.92)", border: "#38bdf8", font: "800 34px Inter, sans-serif" });
  const ltMat = new THREE.MeshBasicMaterial({ map: ltTex, transparent: true });
  const b1 = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.78), ltMat);
  b1.position.set(-LAYOUT.width / 2 - 0.1, 1.35, LAYOUT.depth / 2 - 1.5);
  b1.rotation.y = -Math.PI / 2;
  const b2 = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.78), ltMat);
  b2.position.set(-LAYOUT.width / 2 + 1.5, 1.35, LAYOUT.depth / 2 + 0.1);
  fg.add(b1, b2);

  for (const sx of [-LAYOUT.width / 2 + 0.2, LAYOUT.width / 2 - 0.2]) {
    for (const sz of [-LAYOUT.depth / 2 + 0.2, 0, LAYOUT.depth / 2 - 0.2]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.3, LAYOUT.floorHeight, 0.3), colMat);
      col.position.set(sx, LAYOUT.floorHeight / 2 - 0.1, sz);
      fg.add(col);
    }
  }

  // Rooms + Perpustakaan Lt.4
  for (const n of model.roomsByFloor[f]) {
    const isLib = n.isLibrary;
    const boxW = isLib ? 4.35 : 4.2;
    const boxD = n.boxDepth || 4.1;
    const rGeo = new THREE.BoxGeometry(boxW, 2.55, boxD);
    const boxMat = new THREE.MeshStandardMaterial({
      color: isLib ? 0x1e3a5f : 0x334155,
      emissive: isLib ? 0x0c4a6e : 0x0f172a,
      emissiveIntensity: isLib ? 0.34 : 0.25,
      roughness: 0.36, metalness: 0.15, transparent: true, opacity: isLib ? 0.66 : 0.54,
    });
    const box = new THREE.Mesh(rGeo, boxMat);
    box.position.set(n.roomCenter.x, 1.32, n.roomCenter.z);
    fg.add(box);

    const edgesMat = new THREE.LineBasicMaterial({ color: isLib ? 0x38bdf8 : 0x64748b, transparent: true, opacity: isLib ? 0.85 : 0.7 });
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(rGeo), edgesMat);
    edges.position.copy(box.position);
    fg.add(edges);

    if (isLib) {
      const topLbl = new THREE.Mesh(
        new THREE.PlaneGeometry(11.6, 2.3),
        new THREE.MeshBasicMaterial({ map: makeLabelTex("PERPUSTAKAAN", { w: 512, h: 112, bg: "rgba(9,13,22,0.92)", border: "#38bdf8", font: "800 50px Inter, sans-serif", radius: 20 }), transparent: true, depthWrite: false }),
      );
      topLbl.rotation.x = -Math.PI / 2; topLbl.rotation.z = Math.PI / 2;
      topLbl.position.set(n.roomCenter.x, 2.63, n.roomCenter.z);
      fg.add(topLbl);
    } else {
      const hasRealName = Boolean(n.realName);
      const lblTex = makeLabelTex(
        hasRealName ? `${n.id}\n${n.realName}` : n.id,
        hasRealName ? { w: 420, h: 150, font: "800 46px Inter, sans-serif", radius: 16 } : {},
      );
      const lblMat = new THREE.MeshBasicMaterial({ map: lblTex, transparent: true, depthWrite: false });
      const topLbl = new THREE.Mesh(new THREE.PlaneGeometry(hasRealName ? 3.35 : 2.2, hasRealName ? 1.2 : 0.85), lblMat);
      topLbl.rotation.x = -Math.PI / 2; topLbl.position.set(n.roomCenter.x, 2.63, n.roomCenter.z);
      fg.add(topLbl);

      const sideMat = hasRealName
        ? new THREE.MeshBasicMaterial({ map: makeLabelTex(n.id), transparent: true, depthWrite: false })
        : lblMat;
      const sideLbl = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.66), sideMat);
      sideLbl.position.set(n.wing === "west" ? n.roomCenter.x + boxW / 2 + 0.04 : n.roomCenter.x - boxW / 2 - 0.04, 2.0, n.roomCenter.z);
      sideLbl.rotation.y = n.wing === "west" ? Math.PI / 2 : -Math.PI / 2;
      fg.add(sideLbl);
    }

    const ringMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2; ring.position.set(n.pos.x, 0.16, n.pos.z); ring.visible = false;
    fg.add(ring);
    roomMeshes.set(n.id, { isLibrary: isLib, boxMat, edgesMat, ring, ringMat });
  }

  // East Toilet Block
  const tNode = model.nodes.get(toiletId(f));
  const tGeo = new THREE.BoxGeometry(3.8, 2.4, 8.2);
  const tBox = new THREE.Mesh(tGeo, new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x0f766e, emissiveIntensity: 0.28, transparent: true, opacity: 0.8 }));
  tBox.position.set(tNode.roomCenter.x, 1.24, tNode.roomCenter.z);
  fg.add(tBox);
  const tEdges = new THREE.LineSegments(new THREE.EdgesGeometry(tGeo), new THREE.LineBasicMaterial({ color: 0x14b8a6, transparent: true, opacity: 0.72 }));
  tEdges.position.copy(tBox.position);
  fg.add(tEdges);
  const tLbl = new THREE.Mesh(
    new THREE.PlaneGeometry(5.4, 1.85),
    new THREE.MeshBasicMaterial({ map: makeLabelTex(`TOILET (${tNode.id})`, { w: 384, h: 112, bg: "#090d16", border: "#2dd4bf", font: "800 44px Inter, sans-serif", radius: 22 }), transparent: true, depthWrite: false }),
  );
  tLbl.rotation.x = -Math.PI / 2; tLbl.rotation.z = -Math.PI / 2; tLbl.position.set(tNode.roomCenter.x, 2.48, tNode.roomCenter.z);
  fg.add(tLbl);

  // Lantai 1 Entrances
  if (f === 0) {
    const addEnt = (id, rotY, label) => {
      const n = model.nodes.get(id);
      const p = new THREE.Group(); p.position.set(n.doorPos.x, 0, n.doorPos.z); p.rotation.y = rotY;
      const m = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.75 });
      const lPost = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.7, 0.45), m); lPost.position.set(-1.35, 1.35, 0);
      const rPost = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.7, 0.45), m); rPost.position.set(1.35, 1.35, 0);
      const top = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.26, 1.5), m); top.position.set(0, 2.68, 0.3);
      const lbl = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.8), new THREE.MeshBasicMaterial({ map: makeLabelTex(label, { w: 320, h: 76, bg: "rgba(6,78,59,0.92)", border: "#34d399", font: "800 28px Inter, sans-serif" }), transparent: true, depthWrite: false }));
      lbl.position.set(0, 3.25, 0.4);
      p.add(lPost, rPost, top, lbl);
      fg.add(p);
    };
    addEnt(ENTRANCE_WEST_ID, -Math.PI / 2, "PB • PINTU BARAT");
    addEnt(ENTRANCE_SOUTH_ID, 0, "PS • PINTU SELATAN");
  }

  // Ring Corridors + Street-Name Symbol Labels
  for (const seg of model.corridorSegments.filter((s) => s.floor === f)) {
    const a = model.nodes.get(seg.a), b = model.nodes.get(seg.b);
    const dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z;
    const len = Math.max(0.5, Math.hypot(dx, dz) - 0.5);
    const mx = (a.pos.x + b.pos.x) / 2, mz = (a.pos.z + b.pos.z) / 2;
    const ang = Math.atan2(dx, dz);

    const stripMat = new THREE.MeshStandardMaterial({ color: 0x3b4d6b, emissive: 0x0f172a, emissiveIntensity: 0.28 });
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.09, len), stripMat);
    strip.position.set(mx, 0.055, mz); strip.rotation.y = ang;
    fg.add(strip);

    const corrLblMat = new THREE.MeshBasicMaterial({
      map: makeLabelTex(seg.code, { w: 192, h: 64, bg: "rgba(9,13,22,0.9)", border: "rgba(148,163,184,0.65)", font: "700 30px JetBrains Mono, monospace", radius: 10 }),
      color: 0xffffff, transparent: true, depthWrite: false,
    });
    const corrLbl = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.55), corrLblMat);
    corrLbl.rotation.x = -Math.PI / 2;
    corrLbl.rotation.z = Math.abs(dx) > Math.abs(dz) ? 0 : Math.PI / 2;
    corrLbl.position.set(mx, 0.14, mz);
    fg.add(corrLbl);

    const bar = new THREE.Group(); bar.position.set(mx, 0, mz); bar.rotation.y = ang;
    const wall = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.55, 0.34), new THREE.MeshStandardMaterial({ map: hazardTex, emissive: 0x991b1b, emissiveIntensity: 0.55 }));
    wall.position.y = 0.8;
    const xGeo = new THREE.BoxGeometry(0.16, 1.7, 0.16), xMat = new THREE.MeshBasicMaterial({ color: 0xff3b3b });
    const x1 = new THREE.Mesh(xGeo, xMat); x1.position.set(0, 0.9, 0.24); x1.rotation.z = Math.PI / 4;
    const x2 = new THREE.Mesh(xGeo, xMat); x2.position.set(0, 0.9, 0.24); x2.rotation.z = -Math.PI / 4;
    bar.add(wall, x1, x2); bar.visible = false;
    fg.add(bar);
    corridorMeshes.set(seg.key, { stripMat, bar, corrLbl, corrLblMat });
  }
}

// North & South Stairs + Elevators
for (const [side, cz] of [["north", LAYOUT.northCoreZ], ["south", LAYOUT.southCoreZ]]) {
  for (let f = 0; f < NUM_FLOORS - 1; f++) {
    const fg = floorGroups[f];
    const flight = new THREE.Group();
    const dy = LAYOUT.floorHeight / 9;
    for (let s = 0; s < 9; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, 0.38), stepMat);
      step.position.set(LAYOUT.stairX, (s + 0.5) * dy, cz + (side === "north" ? 1.3 - (s / 9) * 2.6 : -1.3 + (s / 9) * 2.6));
      flight.add(step);
    }
    const bar = new THREE.Group();
    const blk = new THREE.Mesh(new THREE.BoxGeometry(2.5, LAYOUT.floorHeight - 0.3, 3.2), new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x991b1b, emissiveIntensity: 0.5, transparent: true, opacity: 0.38 }));
    blk.position.set(LAYOUT.stairX, LAYOUT.floorHeight / 2, cz);
    bar.add(blk); bar.visible = false;
    fg.add(flight, bar);
    stairFlights[side].push(flight);
    stairBarricades[side].push(bar);
  }

  const totalH = NUM_FLOORS * LAYOUT.floorHeight;
  const shaftMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.2, roughness: 0.12, transparent: true, opacity: 0.24, depthWrite: false });
  const shaftBox = new THREE.Mesh(new THREE.BoxGeometry(2.5, totalH, 2.8), shaftMat);
  shaftBox.position.set(LAYOUT.liftX, LAYOUT.baseY + totalH / 2 - 0.1, cz);
  const frameMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 });
  const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(2.54, totalH, 2.84)), frameMat);
  frame.position.copy(shaftBox.position);

  const cabinMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.75, roughness: 0.25, metalness: 0.5 });
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.05, 2.25, 2.25), cabinMat);
  cabin.position.set(LAYOUT.liftX, floorY(side === "north" ? 0 : 2, 0) + 1.15, cz);

  scene.add(shaftBox, frame, cabin);
  liftShafts[side] = { shaftBox, frame, shaftMat, frameMat, cabinMat };
  liftCabins[side] = cabin;
}

const overlayGroup = new THREE.Group();
scene.add(overlayGroup);

/* ===================== 4. CHOREOGRAPHED PRESENTATION TIMELINE ===================== */
// Per-Scenario Cycle (9.6s):
//   0.00s – 1.45s : Smooth EXPAND (explodeFactor 0 -> 1)
//   1.45s – 6.60s : Hold Expanded + Animated GPS Navigation Trace (draw 0 -> 1) / Graph Reveal
//   6.60s – 8.15s : Hold Full Illuminated Route + Traveling Pulses
//   8.15s – 9.60s : Fade Overlay & Smooth COLLAPSE (explodeFactor 1 -> 0)
const SCENARIO_DURATION = 9.6;
const T_EXPAND_END = 1.45;
const T_TRACE_END = 6.6;
const T_COLLAPSE_START = 8.15;

const easeOutCubic = (x) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
const easeInOutCubic = (x) => {
  const t = Math.max(0, Math.min(1, x));
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

let activeScenarioIdx = 0;
let isPlaying = true;
let lockExploded = false;
let scenarioElapsed = 0;
let explodeFactor = 0;

let currentEval = null;
let currentNormEval = null;
let overlayBuiltAtExpanded = false;

// Animated navigation handles
let pathCurve = null;
let mainTubeGeo = null;
let mainTubeMat = null;
let glowTubeGeo = null;
let glowTubeMat = null;
let totalTubeIndices = 0;
let navHead = null;
let navHalo = null;
let pathPulses = [];
let pulsingRings = [];
let graphNodeMeshes = [];
let graphEdgeMeshes = [];
let graphSptLine = null;
let liftOnState = { north: true, south: true };

function setBuildingExpansion(k) {
  explodeFactor = k;
  const totalH = floorY(NUM_FLOORS - 1, k) + LAYOUT.floorHeight - LAYOUT.baseY;
  for (let f = 0; f < NUM_FLOORS; f++) {
    floorGroups[f].position.y = floorY(f, k);
  }
  const stairScaleY = (LAYOUT.floorHeight + k * LAYOUT.explodedGap) / LAYOUT.floorHeight;
  for (const side of ["north", "south"]) {
    for (const fl of stairFlights[side]) fl.scale.y = stairScaleY;
    const sh = liftShafts[side];
    const sY = totalH / (NUM_FLOORS * LAYOUT.floorHeight);
    sh.shaftBox.scale.y = sY;
    sh.frame.scale.y = sY;
    const cY = LAYOUT.baseY + totalH / 2 - 0.1;
    sh.shaftBox.position.y = cY;
    sh.frame.position.y = cY;
  }
  // Gently lift orbit target so expanded building stays centered
  if (!isRecordMode) {
    controls.target.y = 8.6 + k * 4.4;
  }
}

function buildWaypoints(steps, k, yOff = 0.52) {
  const pts = [];
  const push = (v) => { if (!pts.length || pts[pts.length - 1].distanceToSquared(v) > 0.001) pts.push(v); };
  for (let i = 0; i < steps.length; i++) {
    const s = steps[i], a = model.nodes.get(s.from), b = model.nodes.get(s.to);
    const yA = floorY(a.floor, k) + yOff, yB = floorY(b.floor, k) + yOff;
    if (i === 0) push(new THREE.Vector3(a.type === "entrance" ? a.doorPos.x : a.roomCenter.x, yA, a.type === "entrance" ? a.doorPos.z : a.roomCenter.z));
    push(new THREE.Vector3(a.pos.x, yA, a.pos.z));
    if (s.kind === "stair-up" || s.kind === "stair-down") {
      const cz = s.side === "north" ? LAYOUT.northCoreZ : LAYOUT.southCoreZ;
      push(new THREE.Vector3(LAYOUT.stairX, yA, cz)); push(new THREE.Vector3(LAYOUT.stairX, yB, cz));
    } else if (s.kind === "lift-ride") {
      const cz = s.side === "north" ? LAYOUT.northCoreZ : LAYOUT.southCoreZ;
      push(new THREE.Vector3(LAYOUT.liftX, yA, cz)); push(new THREE.Vector3(LAYOUT.liftX, yB, cz));
    }
    push(new THREE.Vector3(b.pos.x, yB, b.pos.z));
    if (i === steps.length - 1) push(new THREE.Vector3(b.type === "entrance" ? b.doorPos.x : b.roomCenter.x, yB, b.type === "entrance" ? b.doorPos.z : b.roomCenter.z));
  }
  return pts;
}

function clearOverlay() {
  disposeGroup(overlayGroup);
  pathCurve = null;
  mainTubeGeo = null; mainTubeMat = null;
  glowTubeGeo = null; glowTubeMat = null;
  totalTubeIndices = 0;
  navHead = null; navHalo = null;
  pathPulses = [];
  graphNodeMeshes = [];
  graphEdgeMeshes = [];
  graphSptLine = null;
  overlayBuiltAtExpanded = false;
}

function buildExpandedOverlay() {
  clearOverlay();
  const sc = SCENARIOS[activeScenarioIdx];
  const res = currentEval;
  const k = 1.0;

  if (sc.mode === "graph") {
    // Progressive X-Ray Graph Reveal (Vertices -> Edges -> SPT Tree)
    const getPos = (id) => {
      const n = model.nodes.get(id);
      return new THREE.Vector3(n.pos.x, floorY(n.floor, k) + 0.65, n.pos.z);
    };
    const stdGeo = new THREE.SphereGeometry(0.42, 14, 14);
    const bigGeo = new THREE.SphereGeometry(0.56, 16, 16);

    for (const id of res.active) {
      const n = model.nodes.get(id);
      const col = n.type === "entrance" ? 0x10b981 : n.isLibrary ? 0x38bdf8 : n.type === "stair" ? 0xf59e0b : n.type === "lift" ? 0x3b82f6 : n.type === "toilet" ? 0x14b8a6 : 0xe2e8f0;
      const m = new THREE.Mesh(
        n.isLibrary || n.type === "entrance" ? bigGeo : stdGeo,
        new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.78 }),
      );
      m.position.copy(getPos(id));
      m.scale.setScalar(0.001);
      m.userData.floor = n.floor;
      overlayGroup.add(m);
      graphNodeMeshes.push(m);
    }

    const seen = new Set();
    const cMat = new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.0 });
    const sMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.0 });
    const lMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.0 });
    for (const [u, nbs] of res.und) {
      const nA = model.nodes.get(u);
      for (const nb of nbs) {
        if (seen.has(nb.key)) continue;
        seen.add(nb.key);
        const pA = getPos(u), pB = getPos(nb.to);
        let mesh;
        if (nb.kind === "corridor" || nb.kind === "lift-access") {
          mesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(pA, pB), 4, 0.09, 8, false), nb.kind === "corridor" ? cMat : lMat);
        } else {
          const isStair = nb.kind === "stair";
          const x = isStair ? LAYOUT.stairX : LAYOUT.liftX;
          const cz = nA.side === "north" ? LAYOUT.northCoreZ : LAYOUT.southCoreZ;
          const cp = new THREE.CurvePath();
          const mA = new THREE.Vector3(x, pA.y, cz), mB = new THREE.Vector3(x, pB.y, cz);
          cp.add(new THREE.LineCurve3(pA, mA)); cp.add(new THREE.LineCurve3(mA, mB)); cp.add(new THREE.LineCurve3(mB, pB));
          mesh = new THREE.Mesh(new THREE.TubeGeometry(cp, 14, 0.13, 8, false), isStair ? sMat : lMat);
        }
        overlayGroup.add(mesh);
        graphEdgeMeshes.push(mesh);
      }
    }

    // SPT Tree overlay (illuminates in second half of Graph Model scenario!)
    const sptPos = [];
    for (const item of res.sptEdges) {
      const a = model.nodes.get(item.from), b = model.nodes.get(item.to);
      if (!a || !b) continue;
      const pA = getPos(item.from), pB = getPos(item.to);
      pA.y += 0.22; pB.y += 0.22;
      if (item.edge.kind === "stair-up" || item.edge.kind === "stair-down") {
        const cz = item.edge.side === "north" ? LAYOUT.northCoreZ : LAYOUT.southCoreZ;
        sptPos.push(pA.x, pA.y, pA.z, LAYOUT.stairX, pA.y, cz, LAYOUT.stairX, pA.y, cz, LAYOUT.stairX, pB.y, cz, LAYOUT.stairX, pB.y, cz, pB.x, pB.y, pB.z);
      } else if (item.edge.kind === "lift-ride") {
        const cz = item.edge.side === "north" ? LAYOUT.northCoreZ : LAYOUT.southCoreZ;
        sptPos.push(pA.x, pA.y, pA.z, LAYOUT.liftX, pA.y, cz, LAYOUT.liftX, pA.y, cz, LAYOUT.liftX, pB.y, cz, LAYOUT.liftX, pB.y, cz, pB.x, pB.y, pB.z);
      } else {
        sptPos.push(pA.x, pA.y, pA.z, pB.x, pB.y, pB.z);
      }
    }
    const sptGeo = new THREE.BufferGeometry();
    sptGeo.setAttribute("position", new THREE.Float32BufferAttribute(sptPos, 3));
    graphSptLine = new THREE.LineSegments(sptGeo, new THREE.LineBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.0 }));
    overlayGroup.add(graphSptLine);
  } else {
    // Animated Live Navigation Path Tube + Glowing GPS Head
    if (res.reachable && res.steps.length) {
      const pts = buildWaypoints(res.steps, k, 0.54);
      const cp = new THREE.CurvePath();
      for (let i = 0; i < pts.length - 1; i++) cp.add(new THREE.LineCurve3(pts[i], pts[i + 1]));
      pathCurve = cp;
      const segs = Math.max(80, Math.min(480, Math.round(cp.getLength() * 7)));

      mainTubeGeo = new THREE.TubeGeometry(cp, segs, 0.19, 10, false);
      totalTubeIndices = mainTubeGeo.index.count;
      mainTubeGeo.setDrawRange(0, 0);
      mainTubeMat = new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x10b981, emissiveIntensity: 1.55, transparent: true, opacity: 1.0 });
      overlayGroup.add(new THREE.Mesh(mainTubeGeo, mainTubeMat));

      glowTubeGeo = new THREE.TubeGeometry(cp, segs, 0.34, 10, false);
      glowTubeGeo.setDrawRange(0, 0);
      glowTubeMat = new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.25, depthWrite: false });
      overlayGroup.add(new THREE.Mesh(glowTubeGeo, glowTubeMat));

      // Leading GPS Navigator Head (bright yellow-white sphere + pulsing ring)
      navHead = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xfef08a }),
      );
      navHalo = new THREE.Mesh(
        new THREE.TorusGeometry(0.75, 0.08, 10, 24),
        new THREE.MeshBasicMaterial({ color: 0x6ee7b7, transparent: true, opacity: 0.9 }),
      );
      navHalo.rotation.x = Math.PI / 2;
      navHead.position.copy(pts[0]);
      navHalo.position.copy(pts[0]);
      overlayGroup.add(navHead, navHalo);

      // Traveling pulses along drawn route
      const pGeo = new THREE.SphereGeometry(0.24, 12, 12), pMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
      const cnt = Math.max(4, Math.min(10, Math.floor(cp.getLength() / 7)));
      for (let i = 0; i < cnt; i++) {
        const m = new THREE.Mesh(pGeo, pMat);
        m.visible = false;
        overlayGroup.add(m);
        pathPulses.push({ mesh: m, offset: i / cnt });
      }
    }

    // Dashed normal baseline comparison
    if (sc.showBaseline && currentNormEval?.reachable && currentNormEval.steps.length) {
      const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(buildWaypoints(currentNormEval.steps, k, 0.94)),
        new THREE.LineDashedMaterial({ color: 0x38bdf8, dashSize: 0.6, gapSize: 0.38, transparent: true, opacity: 0.9 }),
      );
      line.computeLineDistances();
      overlayGroup.add(line);
    }
  }
  overlayBuiltAtExpanded = true;
}

function applyScenario(idx) {
  activeScenarioIdx = idx;
  scenarioElapsed = 0;
  const sc = SCENARIOS[idx];

  currentEval = evaluateScenario(model, sc);
  currentNormEval = evaluateScenario(model, {
    ...sc, northLiftOn: true, southLiftOn: true, northStairOn: true, southStairOn: true, blocked: [],
  });
  clearOverlay();
  pulsingRings = [];

  // Compute dynamic ticker pill from real Dijkstra + Tarjan results
  let pillText = sc.pill;
  if (sc.mode === "stress") {
    if (!currentEval.reachable) {
      pillText = `${currentEval.isolated.size} KELAS TERISOLASI`;
    } else if (currentNormEval.reachable && currentEval.totalTime > currentNormEval.totalTime + 1) {
      const ratio = (currentEval.totalTime / currentNormEval.totalTime).toFixed(1);
      pillText = `${currentEval.totalTime} DTK • ${ratio}× LEBIH LAMA`;
    } else {
      pillText = `${currentEval.totalTime} DTK • ${currentEval.aps.size} TITIK RAWAN`;
    }
  }

  document.getElementById("step-idx").textContent = `0${idx + 1} / 0${SCENARIOS.length}`;
  document.getElementById("scenario-title").textContent = sc.title;
  document.getElementById("scenario-sub").textContent = sc.sub;
  const pill = document.getElementById("metric-pill");
  pill.textContent = pillText;
  pill.className = `metric-pill ${sc.pillClass}`;
  document.querySelectorAll(".dot-btn").forEach((b, i) => b.classList.toggle("active", i === idx));

  // Update Top-Left Presentation Card
  document.getElementById("card-kicker-title").textContent = sc.kicker;
  const isGraph = sc.mode === "graph";
  document.getElementById("view-graph-meta").classList.toggle("hidden", !isGraph);
  document.getElementById("view-route-meta").classList.toggle("hidden", isGraph);

  if (!isGraph) {
    const origNode = model.nodes.get(sc.originId);
    const targNode = model.nodes.get(sc.targetId);
    document.getElementById("ep-origin").textContent = origNode?.name || sc.originId;
    document.getElementById("ep-target").textContent = targNode?.name || sc.targetId;
    document.getElementById("route-note").innerHTML = sc.note || "";

    // Caption real Lt.1–2 room names whenever scenario descriptions mention them
    const routeRoomsEl = document.getElementById("route-rooms");
    const mentioned = new Set();
    const corpus = `${sc.title || ""} ${sc.sub || ""} ${(sc.note || "").replace(/<[^>]+>/g, " ")} ${origNode?.name || ""} ${targNode?.name || ""}`;
    for (const m of corpus.matchAll(/\bR(?:10[1-7]|20[1-7])\b/g)) mentioned.add(m[0]);
    for (const id of [sc.originId, sc.targetId]) {
      const nd = model.nodes.get(id);
      if (nd?.realName) mentioned.add(`${nd.id} ${nd.realName}`);
    }
    const roomCaptions = [...mentioned].filter((v) => {
      const id = v.slice(0, 4);
      return model.nodes.get(id)?.realName;
    }).map((v) => {
      const id = v.slice(0, 4);
      return v.length > 4 ? v : `${id} ${model.nodes.get(id).realName}`;
    });
    if (roomCaptions.length) {
      routeRoomsEl.innerHTML = `<strong>Nama Ruang Lt.1–2:</strong> ${roomCaptions.join(" · ")}`;
      routeRoomsEl.classList.remove("hidden");
    } else {
      routeRoomsEl.innerHTML = "";
      routeRoomsEl.classList.add("hidden");
    }

    if (!currentEval.reachable) {
      document.getElementById("tel-time").textContent = "TERPUTUS";
      document.getElementById("tel-dist").textContent = `${currentEval.isolated.size} ruang terisolasi`;
      document.getElementById("tel-tarjan").textContent = `${currentEval.aps.size} AP · ${currentEval.bridges.size} Br`;
      document.getElementById("tel-compare").textContent = "∞ Tidak ada jalur";
    } else {
      document.getElementById("tel-time").textContent = `0 / ${currentEval.totalTime} dtk`;
      document.getElementById("tel-dist").textContent = `Jarak: ${currentEval.totalDist} m`;
      document.getElementById("tel-tarjan").textContent = `${currentEval.aps.size} AP · ${currentEval.bridges.size} Br`;
      const ratio = currentNormEval.totalTime > 0 ? currentEval.totalTime / currentNormEval.totalTime : 1;
      document.getElementById("tel-compare").textContent = ratio > 1.05 ? `${ratio.toFixed(1)}× vs Normal (${currentNormEval.totalTime}s)` : "1.0× Rute Optimal";
    }

    // Render Vertex Chips & Street-Name Chips (animated highlight as navigator moves!)
    const nodesEl = document.getElementById("chip-nodes");
    const streetsEl = document.getElementById("chip-streets");
    nodesEl.innerHTML = "";
    streetsEl.innerHTML = "";
    if (!currentEval.reachable) {
      nodesEl.innerHTML = `<span class="chip" style="color:#fca5a5;border-color:rgba(240,110,110,0.5)">Terisolasi dari pintu keluar Lt.1</span>`;
      streetsEl.innerHTML = `<span class="chip" style="color:#fca5a5;border-color:rgba(240,110,110,0.5)">K3-B2, K3-T2 &amp; Tangga Utara terputus</span>`;
    } else {
      currentEval.nodesPath.forEach((nId, i) => {
        const sp = document.createElement("span");
        sp.className = "chip";
        sp.dataset.nodeIdx = String(i);
        sp.textContent = nId;
        sp.title = model.nodes.get(nId)?.name || nId;
        nodesEl.appendChild(sp);
        if (i < currentEval.steps.length) {
          const sep = document.createElement("span");
          sep.className = "sep";
          const k = currentEval.steps[i].kind;
          sep.textContent = k === "stair-up" ? "↑" : k === "stair-down" ? "↓" : k === "lift-ride" ? "⇅" : "→";
          nodesEl.appendChild(sep);
        }
      });
      currentEval.steps.forEach((st, i) => {
        const sp = document.createElement("span");
        sp.className = "chip street";
        sp.dataset.stepIdx = String(i);
        sp.textContent = st.code;
        streetsEl.appendChild(sp);
        if (i < currentEval.steps.length - 1) {
          const sep = document.createElement("span");
          sep.className = "sep";
          sep.textContent = "→";
          streetsEl.appendChild(sep);
        }
      });
    }
  }

  // Lifts & Stairs visuals
  liftOnState.north = sc.northLiftOn;
  liftOnState.south = sc.southLiftOn;
  for (const side of ["north", "south"]) {
    const on = side === "north" ? sc.northLiftOn : sc.southLiftOn;
    const sh = liftShafts[side];
    sh.shaftMat.color.setHex(on ? 0x38bdf8 : 0x475569);
    sh.shaftMat.emissive.setHex(on ? 0x0284c7 : 0x7f1d1d);
    sh.shaftMat.opacity = on ? 0.24 : 0.08;
    sh.frameMat.color.setHex(on ? 0x38bdf8 : 0xef4444);
    sh.cabinMat.color.setHex(on ? 0x0ea5e9 : 0x450a0a);
    sh.cabinMat.emissive.setHex(on ? 0x0284c7 : 0x991b1b);

    const sOn = side === "north" ? sc.northStairOn : sc.southStairOn;
    for (const bar of stairBarricades[side]) bar.visible = !sOn;
  }

  // Rooms & Corridors styling
  if (isGraph) {
    for (const [, cm] of corridorMeshes) {
      cm.bar.visible = false;
      cm.corrLbl.visible = true;
      cm.corrLblMat.color.setHex(0xffffff);
      cm.stripMat.color.setHex(0x243044); cm.stripMat.emissive.setHex(0x0f172a); cm.stripMat.emissiveIntensity = 0.2;
    }
    for (const [, rm] of roomMeshes) {
      rm.ring.visible = false;
      rm.boxMat.color.setHex(rm.isLibrary ? 0x1e3a5f : 0x1e293b);
      rm.boxMat.emissive.setHex(0x090d16);
      rm.boxMat.emissiveIntensity = 0.12;
      rm.boxMat.opacity = 0.16;
      rm.edgesMat.color.setHex(rm.isLibrary ? 0x38bdf8 : 0x475569);
    }
  } else {
    const activeKeys = new Set(currentEval.steps.filter((s) => s.key).map((s) => s.key));
    for (const [k, cm] of corridorMeshes) {
      const blk = currentEval.blocked.has(k);
      const br = !blk && currentEval.bridges.has(k);
      const onPath = !blk && activeKeys.has(k);
      cm.bar.visible = blk;
      cm.corrLbl.visible = !blk;
      cm.corrLblMat.color.setHex(onPath ? 0x6ee7b7 : br ? 0xfdba74 : 0xffffff);
      cm.stripMat.color.setHex(blk ? 0x7f1d1d : br ? 0xf97316 : onPath ? 0x059669 : 0x3b4d6b);
      cm.stripMat.emissive.setHex(blk ? 0xdc2626 : br ? 0xea580c : onPath ? 0x10b981 : 0x0f172a);
      cm.stripMat.emissiveIntensity = blk ? 0.65 : br ? 0.95 : onPath ? 0.5 : 0.25;
    }

    for (const [id, rm] of roomMeshes) {
      rm.ring.visible = false;
      const isO = id === sc.originId, isT = id === sc.targetId;
      const isIso = currentEval.isolated.has(id);
      const isAP = currentEval.aps.has(id);
      if (isO) {
        rm.boxMat.color.setHex(0x10b981); rm.boxMat.emissive.setHex(0x059669); rm.boxMat.emissiveIntensity = 0.72; rm.boxMat.opacity = 0.84; rm.edgesMat.color.setHex(0x34d399);
      } else if (isT) {
        const col = currentEval.reachable ? 0xf59e0b : 0xef4444;
        rm.boxMat.color.setHex(col); rm.boxMat.emissive.setHex(currentEval.reachable ? 0xd97706 : 0xb91c1c); rm.boxMat.emissiveIntensity = 0.72; rm.boxMat.opacity = 0.84; rm.edgesMat.color.setHex(col);
      } else if (isIso) {
        rm.boxMat.color.setHex(0xef4444); rm.boxMat.emissive.setHex(0x991b1b); rm.boxMat.emissiveIntensity = 0.72; rm.boxMat.opacity = 0.78; rm.edgesMat.color.setHex(0xf87171);
        rm.ring.visible = true; rm.ringMat.color.setHex(0xef4444); pulsingRings.push(rm.ring);
      } else if (isAP) {
        rm.boxMat.color.setHex(0x475569); rm.boxMat.emissive.setHex(0x9a3412); rm.boxMat.emissiveIntensity = 0.45; rm.boxMat.opacity = 0.62; rm.edgesMat.color.setHex(0xf97316);
        rm.ring.visible = true; rm.ringMat.color.setHex(0xf97316); pulsingRings.push(rm.ring);
      } else if (rm.isLibrary) {
        rm.boxMat.color.setHex(0x1e3a5f); rm.boxMat.emissive.setHex(0x0c4a6e); rm.boxMat.emissiveIntensity = 0.34; rm.boxMat.opacity = 0.66; rm.edgesMat.color.setHex(0x38bdf8);
      } else {
        rm.boxMat.color.setHex(0x334155); rm.boxMat.emissive.setHex(0x0f172a); rm.boxMat.emissiveIntensity = 0.24; rm.boxMat.opacity = 0.5; rm.edgesMat.color.setHex(0x64748b);
      }
    }
  }

  // If lockExploded is active, start expanded immediately!
  if (lockExploded) {
    setBuildingExpansion(1.0);
    buildExpandedOverlay();
  } else {
    setBuildingExpansion(0.0);
  }
}

function updateNavigationProgressUI(frac) {
  const sc = SCENARIOS[activeScenarioIdx];
  if (sc.mode !== "stress" || !currentEval?.reachable) return;

  const curTime = Math.round(frac * currentEval.totalTime);
  document.getElementById("tel-time").textContent = `${curTime} / ${currentEval.totalTime} dtk`;

  const nCount = currentEval.nodesPath.length;
  const sCount = currentEval.steps.length;
  const activeNodeIdx = Math.min(nCount - 1, Math.floor(frac * nCount));
  const activeStepIdx = Math.min(sCount - 1, Math.floor(frac * sCount));

  document.querySelectorAll("#chip-nodes .chip").forEach((el) => {
    const i = Number(el.dataset.nodeIdx);
    el.classList.toggle("visited", i < activeNodeIdx || frac >= 0.99);
    el.classList.toggle("current", i === activeNodeIdx && frac > 0.01 && frac < 0.99);
  });
  document.querySelectorAll("#chip-streets .chip").forEach((el) => {
    const i = Number(el.dataset.stepIdx);
    el.classList.toggle("visited", i < activeStepIdx || frac >= 0.99);
    el.classList.toggle("current", i === activeStepIdx && frac > 0.01 && frac < 0.99);
  });
}

function updateChoreography(localSec, globalT) {
  const sc = SCENARIOS[activeScenarioIdx];
  const phaseTag = document.getElementById("phase-tag");
  const progEl = document.getElementById("ticker-progress");
  progEl.style.width = `${Math.min(100, (localSec / SCENARIO_DURATION) * 100)}%`;

  // 1. Compute smooth Expand -> Hold -> Collapse factor
  let k = 1.0;
  if (lockExploded) {
    k = 1.0;
  } else if (localSec < T_EXPAND_END) {
    k = easeOutCubic(localSec / T_EXPAND_END);
    phaseTag.textContent = "MERENGGANG";
    phaseTag.className = "phase-tag";
  } else if (localSec < T_COLLAPSE_START) {
    k = 1.0;
  } else {
    const cFrac = (localSec - T_COLLAPSE_START) / (SCENARIO_DURATION - T_COLLAPSE_START);
    k = 1.0 - easeInOutCubic(cFrac);
    phaseTag.textContent = "MENUTUP";
    phaseTag.className = "phase-tag";
  }

  setBuildingExpansion(k);

  // Build overlay right as expansion finishes
  if (k >= 0.995 && !overlayBuiltAtExpanded) {
    buildExpandedOverlay();
  }
  // Hide overlay cleanly while collapsing so geometry never detaches from floors
  if (k < 0.96 && overlayBuiltAtExpanded && !lockExploded) {
    clearOverlay();
  }
  if (localSec >= T_TRACE_END) {
    updateNavigationProgressUI(1.0);
  }

  // 2. Animate Live Navigation Trace / Graph Reveal while Expanded
  if (overlayBuiltAtExpanded) {
    const traceFrac = Math.max(0, Math.min(1, (localSec - T_EXPAND_END) / (T_TRACE_END - T_EXPAND_END)));
    const fadeOut = localSec >= T_COLLAPSE_START - 0.35 && !lockExploded
      ? Math.max(0, (T_COLLAPSE_START - localSec) / 0.35)
      : 1.0;

    if (sc.mode === "graph") {
      phaseTag.textContent = traceFrac < 0.65 ? "MEMETAKAN GRAF" : "POHON SPT (61)";
      phaseTag.className = "phase-tag nav";

      // Floor-by-floor vertex pop-in (0.0 -> 0.45)
      for (const m of graphNodeMeshes) {
        const start = m.userData.floor * 0.08;
        const s = easeOutCubic((traceFrac - start) / 0.14) * fadeOut;
        m.scale.setScalar(Math.max(0.001, s));
      }
      // Edge fade-in (0.28 -> 0.62)
      const edgeOp = easeOutCubic((traceFrac - 0.28) / 0.32) * 0.88 * fadeOut;
      for (const em of graphEdgeMeshes) em.material.opacity = edgeOp;
      // SPT Tree reveal (0.62 -> 0.92)
      if (graphSptLine) {
        graphSptLine.material.opacity = easeOutCubic((traceFrac - 0.62) / 0.28) * 0.92 * fadeOut;
      }
    } else if (currentEval.reachable && pathCurve && mainTubeGeo) {
      phaseTag.textContent = traceFrac < 0.99 ? "NAVIGASI AKTIF" : "RUTE SELESAI";
      phaseTag.className = sc.pillClass === "warn" ? "phase-tag warn" : "phase-tag nav";

      const drawnCount = Math.floor(traceFrac * totalTubeIndices);
      mainTubeGeo.setDrawRange(0, drawnCount);
      glowTubeGeo.setDrawRange(0, drawnCount);
      mainTubeMat.opacity = fadeOut;
      glowTubeMat.opacity = 0.24 * fadeOut;

      // Move live GPS Navigator Head along curve tip
      const headPos = pathCurve.getPointAt(Math.max(0.0001, Math.min(0.9999, traceFrac)));
      navHead.position.copy(headPos);
      navHalo.position.copy(headPos);
      const hs = 1 + Math.sin(globalT * 6.5) * 0.22;
      navHalo.scale.set(hs, hs, 1);
      navHead.visible = fadeOut > 0.1;
      navHalo.visible = fadeOut > 0.1;

      // Traveling pulses along already-drawn portion
      for (const p of pathPulses) {
        const u = (globalT * 0.24 + p.offset) % 1;
        if (u <= traceFrac && fadeOut > 0.2) {
          p.mesh.visible = true;
          pathCurve.getPointAt(u, p.mesh.position);
        } else {
          p.mesh.visible = false;
        }
      }

      updateNavigationProgressUI(traceFrac);
    } else {
      phaseTag.textContent = "TERISOLASI";
      phaseTag.className = "phase-tag danger";
    }
  }

  // 3. Elevator cabins & AP ring pulse
  const minY = floorY(0, k) + 1.15, maxY = floorY(NUM_FLOORS - 1, k) + 1.15;
  const midY = (minY + maxY) / 2, amp = (maxY - minY) / 2;
  if (liftOnState.north) liftCabins.north.position.y = midY + Math.sin(globalT * 0.65) * amp;
  if (liftOnState.south) liftCabins.south.position.y = midY + Math.cos(globalT * 0.58 + 0.8) * amp;
  if (pulsingRings.length) {
    const s = 1 + Math.sin(globalT * 4.8) * 0.18;
    for (const r of pulsingRings) r.scale.set(s, s, 1);
  }
}

// Build Scenario Dots & Minimal Controls
const dotsEl = document.getElementById("dots");
SCENARIOS.forEach((sc, i) => {
  const b = document.createElement("button");
  b.className = "dot-btn";
  b.title = sc.title;
  b.addEventListener("click", () => applyScenario(i));
  dotsEl.appendChild(b);
});

const btnPlay = document.getElementById("btn-play");
btnPlay.addEventListener("click", () => {
  isPlaying = !isPlaying;
  btnPlay.setAttribute("aria-pressed", String(isPlaying));
  document.getElementById("icon-pause").style.display = isPlaying ? "" : "none";
  document.getElementById("icon-play").style.display = isPlaying ? "none" : "";
});

const btnExplode = document.getElementById("btn-explode");
btnExplode.addEventListener("click", () => {
  lockExploded = !lockExploded;
  btnExplode.setAttribute("aria-pressed", String(lockExploded));
  if (lockExploded) {
    setBuildingExpansion(1.0);
    if (!overlayBuiltAtExpanded) buildExpandedOverlay();
  }
});

new ResizeObserver(() => {
  const w = container.clientWidth, h = container.clientHeight;
  if (w > 0 && h > 0) {
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
}).observe(container);

applyScenario(0);

const timer = new THREE.Timer();
timer.connect(document);

if (isRecordMode) {
  controls.autoRotate = false;
  controls.enableDamping = false;
  window.__ready = true;
  window.__stepFrame = (frameIdx, totalFrames) => {
    const fps = 30;
    const t = frameIdx / fps;
    const framesPerScenario = totalFrames / SCENARIOS.length;
    const scIdx = Math.min(SCENARIOS.length - 1, Math.floor(frameIdx / framesPerScenario));
    const localSec = ((frameIdx % framesPerScenario) / framesPerScenario) * SCENARIO_DURATION;
    if (scIdx !== activeScenarioIdx) applyScenario(scIdx);

    updateChoreography(localSec, t);
    const angle = (frameIdx / totalFrames) * Math.PI * 2 + Math.PI * 0.22;
    const radius = 66.0;
    camera.position.set(Math.cos(angle) * radius, 36.0 + Math.sin(angle * 2) * 2.0, Math.sin(angle) * radius);
    camera.lookAt(0, 8.6 + explodeFactor * 4.4, 0);
    renderer.render(scene, camera);
  };
  window.__stepFrame(0, 900);
} else {
  renderer.setAnimationLoop(() => {
    timer.update();
    const dt = Math.min(timer.getDelta(), 0.1);
    const t = timer.getElapsed();
    controls.update(dt);

    if (isPlaying) {
      scenarioElapsed += dt;
      if (scenarioElapsed >= SCENARIO_DURATION) {
        applyScenario((activeScenarioIdx + 1) % SCENARIOS.length);
      }
    }

    updateChoreography(scenarioElapsed, t);
    renderer.render(scene, camera);
  });
}
