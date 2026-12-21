/**
 * Main Application Controller — Exact LANTAI 1.pdf 5-Story Ring Building
 */
import {
  NUM_FLOORS,
  toiletId,
  edgeKey,
  ENTRANCE_WEST_ID,
  ENTRANCE_SOUTH_ID,
  createBuildingModel,
  evaluateBuildingState,
} from "./graph-engine.js";
import { BuildingScene3D, GRAPH_NODE_PALETTE } from "./scene-3d.js";

const model = createBuildingModel();

const state = {
  appMode: "stress",        // "stress" | "graph"
  activePreset: "normal",   // "normal" | "blackout" | "detour" | "isolated" | "custom"
  northLiftOn: true,
  southLiftOn: true,
  northStairOn: true,
  southStairOn: true,
  blockedCorridors: new Set(),

  originId: ENTRANCE_WEST_ID,
  targetId: "R506",
  roomPickTarget: "origin",

  showCorridorLabels: true,
  showVulnerability: true,
  showBaseline: true,
  showSPT: false,

  explodedView: false,
  focusFloor: "all",        // "all" | 0..4
  activeCam: "isometric",

  // Konsep Pemodelan Graf layer controls
  xrayBuilding: true,
  showGraphNodes: true,
  showGraphCorridors: true,
  showGraphStairs: true,
  showGraphLifts: true,
  showGraphSPT: false,
};

const $ = (id) => document.getElementById(id);
const tooltipEl = $("tooltip");

function formatRoomOption(node) {
  const label = node.label || node.shortLabel || node.id;
  return node.shortLabel && !label.includes(node.shortLabel)
    ? `${node.shortLabel} — ${label}`
    : label;
}

function normalizeRoomName(name) {
  return (name || "")
    .toLowerCase()
    .replace(/^ruang\s+/, "")
    .replace(/^r\.\s*/, "")
    .replace(/\s+/g, " ")
    .trim();
}

function formatRoomTooltipTitle(node, fallbackLabel = "") {
  const label = node?.label || fallbackLabel;
  if (node?.shortLabel && label && !label.includes(node.shortLabel)) {
    return `${node.shortLabel} — ${label}`;
  }
  return label || fallbackLabel;
}

function roomRealNameNote(node) {
  if (!node?.realName) return "";
  if (normalizeRoomName(node.realName) === normalizeRoomName(node.label)) return "";
  return `<br/><span style="color:#cbd5e1">Nama ruang: ${node.realName}</span>`;
}

function populateRoomDropdowns() {
  const originSel = $("select-origin");
  const targetSel = $("select-target");

  const addEntrances = (sel, selectedId) => {
    const grp = document.createElement("optgroup");
    grp.label = "Pintu Masuk (Khusus Lt.1)";
    grp.appendChild(new Option("PB — Pintu Masuk Barat", ENTRANCE_WEST_ID, false, selectedId === ENTRANCE_WEST_ID));
    grp.appendChild(new Option("PS — Pintu Masuk Selatan", ENTRANCE_SOUTH_ID, false, selectedId === ENTRANCE_SOUTH_ID));
    sel.appendChild(grp);
  };

  addEntrances(originSel, state.originId);
  addEntrances(targetSel, state.targetId);

  for (let f = NUM_FLOORS - 1; f >= 0; f--) {
    const rooms = model.roomsByFloor[f];
    const floorTag = f === 3 ? "Perpus + 5 Kelas" : `${rooms.length} Kelas`;
    const grpO = document.createElement("optgroup");
    grpO.label = `Lantai ${f + 1} (${floorTag})`;
    const grpT = document.createElement("optgroup");
    grpT.label = `Lantai ${f + 1} (${floorTag})`;
    for (const r of rooms) {
      const optionText = formatRoomOption(r);
      const optOrigin = new Option(optionText, r.id, false, r.id === state.originId);
      const optTarget = new Option(optionText, r.id, false, r.id === state.targetId);
      if (r.realName) {
        const info = `${r.shortLabel} · ${r.realName}`;
        optOrigin.title = info;
        optTarget.title = info;
      }
      grpO.appendChild(optOrigin);
      grpT.appendChild(optTarget);
    }
    originSel.appendChild(grpO);
    targetSel.appendChild(grpT);
  }
}

populateRoomDropdowns();

const scene3D = new BuildingScene3D($("canvas-container"), model, {
  onCorridorClick(key) {
    if (state.appMode !== "stress") return;
    if (state.blockedCorridors.has(key)) {
      state.blockedCorridors.delete(key);
    } else {
      state.blockedCorridors.add(key);
    }
    state.activePreset = "custom";
    refreshAll();
  },

  onRoomClick(id) {
    if (state.appMode !== "stress") return;
    if (state.roomPickTarget === "origin") {
      if (id !== state.targetId) state.originId = id;
    } else {
      if (id !== state.originId) state.targetId = id;
    }
    refreshAll();
  },

  onHover(data, x, y) {
    if (!data) {
      tooltipEl.classList.add("hidden");
      return;
    }
    const node = data.id ? model.nodes.get(data.id) : null;
    let html = `<strong>${formatRoomTooltipTitle(node, data.label)}</strong>`;
    html += roomRealNameNote(node);
    if (data.kind === "corridor" && state.appMode === "stress") {
      const isBlocked = state.blockedCorridors.has(data.key);
      html += `<br/><span style="color:${isBlocked ? "#fca5a5" : "#7dd3fc"}">${
        isBlocked ? "Status: DIBLOKIR (Klik untuk buka)" : "Klik untuk blokir koridor ini"
      }</span>`;
    } else if (data.kind === "room" && state.appMode === "stress") {
      html += `<br/><span style="color:#cbd5e1">Klik untuk set sebagai <strong>${
        state.roomPickTarget === "origin" ? "Asal" : "Tujuan"
      }</strong></span>`;
    } else if (data.kind === "room" && state.appMode === "graph") {
      const role = node?.isLibrary ? "Simpul Perpustakaan (Lt.4)" : node?.type === "entrance" ? "Simpul Pintu Masuk (Lt.1)" : "Simpul Ruang Kelas";
      html += `<br/><span style="color:#7dd3fc">${role} &bull; ID Simpul: ${node?.shortLabel || data.id}</span>`;
    } else if (data.kind === "corridor" && state.appMode === "graph") {
      const seg = model.corridorByKey.get(data.key);
      if (seg) {
        html += `<br/><span style="color:#6ee7b7">Sisi Koridor ${seg.code} &bull; Bobot: ${seg.time} dtk / ${seg.dist} m</span>`;
      }
    }
    tooltipEl.innerHTML = html;
    tooltipEl.style.left = `${x}px`;
    tooltipEl.style.top = `${y}px`;
    tooltipEl.classList.remove("hidden");
  },
});

function applyPreset(presetName) {
  state.activePreset = presetName;
  state.blockedCorridors.clear();

  if (presetName === "normal") {
    state.northLiftOn = true;
    state.southLiftOn = true;
    state.northStairOn = true;
    state.southStairOn = true;
    state.originId = ENTRANCE_WEST_ID;
    state.targetId = "R506";
  } else if (presetName === "blackout") {
    state.northLiftOn = false;
    state.southLiftOn = false;
    state.northStairOn = true;
    state.southStairOn = true;
    state.originId = ENTRANCE_WEST_ID;
    state.targetId = "R506";
  } else if (presetName === "detour") {
    // Double disruption on Ring Lantai 3: block West mid corridor (R302-R303) & East mid corridor (R306-T3)
    // Forces R302 -> R303 to go via Tangga Utara -> turun ke Lt.2 -> lintas Lt.2 -> naik Tangga Selatan!
    state.northLiftOn = false;
    state.southLiftOn = false;
    state.northStairOn = true;
    state.southStairOn = true;
    state.blockedCorridors.add(edgeKey("R302", "R303"));
    state.blockedCorridors.add(edgeKey("R306", toiletId(2)));
    state.originId = "R302";
    state.targetId = "R303";
  } else if (presetName === "isolated") {
    // Blackout + Close Tangga Utara + Block Lt.3 ring West & East -> Entire North Wing of Lt.3 (R301, R302, R305, R306) isolated!
    state.northLiftOn = false;
    state.southLiftOn = false;
    state.northStairOn = false;
    state.southStairOn = true;
    state.blockedCorridors.add(edgeKey("R302", "R303"));
    state.blockedCorridors.add(edgeKey("R306", toiletId(2)));
    state.originId = "R302";
    state.targetId = ENTRANCE_WEST_ID;
  }

  refreshAll();
}

function syncControlsUI() {
  document.querySelectorAll(".mode-tab").forEach((btn) => {
    const active = btn.dataset.appMode === state.appMode;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", String(active));
  });

  const isStress = state.appMode === "stress";
  $("controls-stress").classList.toggle("hidden", !isStress);
  $("analytics-stress").classList.toggle("hidden", !isStress);
  $("legend-stress").classList.toggle("hidden", !isStress);

  $("controls-graph").classList.toggle("hidden", isStress);
  $("analytics-graph").classList.toggle("hidden", isStress);
  $("legend-graph").classList.toggle("hidden", isStress);

  document.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.preset === state.activePreset);
  });

  $("toggle-north-lift").checked = state.northLiftOn;
  $("toggle-south-lift").checked = state.southLiftOn;
  $("toggle-north-stair").checked = state.northStairOn;
  $("toggle-south-stair").checked = state.southStairOn;

  $("blocked-count-badge").textContent = `${state.blockedCorridors.size} diblokir`;
  $("select-origin").value = state.originId;
  $("select-target").value = state.targetId;

  $("btn-exploded").setAttribute("aria-pressed", String(state.explodedView));

  document.querySelectorAll(".floor-pill").forEach((btn) => {
    const val = btn.dataset.floor === "all" ? "all" : Number(btn.dataset.floor);
    btn.classList.toggle("active", val === state.focusFloor);
  });
}

function updateStressAnalytics(analysis) {
  const { activePath, normalPath, detourTimeRatio, resilience } = analysis;
  const apCount = resilience.articulationPoints.size;
  const bridgeCount = resilience.bridges.size;
  const isoCount = resilience.isolatedRooms.size;
  const compCount = resilience.components.length;

  const banner = $("status-banner");
  const titleEl = $("status-title");
  const descEl = $("status-desc");
  banner.classList.remove("status-safe", "status-warn", "status-danger");

  if (isoCount > 0 || !activePath.reachable) {
    banner.classList.add("status-danger");
    titleEl.textContent = "KRITIS — ADA SAYAP TERISOLASI";
    descEl.textContent = `${isoCount} ruang kelas terputus dari pintu keluar Lt.1 (${compCount} komponen graf terpisah).`;
  } else if (apCount > 0 || bridgeCount > 0) {
    banner.classList.add("status-warn");
    titleEl.textContent = "RAWAN PUTUS (ADA TITIK KRITIS)";
    descEl.textContent = `Cincin koridor terpotong: muncul ${apCount} Titik Rawan (AP) & ${bridgeCount} Jembatan Kritis.`;
  } else {
    banner.classList.add("status-safe");
    titleEl.textContent = "GEDUNG AMAN (2-CONNECTED)";
    descEl.textContent =
      !state.northLiftOn && !state.southLiftOn
        ? "Lift mati, namun koridor cincin + Tangga Utara & Selatan tetap bebas titik rawan tunggal."
        : "Koridor cincin + 2 core Utara–Selatan menjaga redundansi penuh.";
  }

  const origNode = model.nodes.get(state.originId);
  const targNode = model.nodes.get(state.targetId);
  const origShort = origNode?.shortLabel || state.originId;
  const targShort = targNode?.shortLabel || state.targetId;
  const pairEl = $("route-pair-label");
  pairEl.textContent = `${origShort} → ${targShort}`;
  pairEl.title = `${origNode?.label || origShort} → ${targNode?.label || targShort}`;

  const detourBadge = $("detour-badge");
  detourBadge.classList.remove("neutral", "warning", "critical");

  if (!activePath.reachable) {
    $("metric-active-time").textContent = "TERPUTUS";
    $("metric-active-dist").textContent = "Tidak ada jalur";
    detourBadge.textContent = "∞ TERISOLASI";
    detourBadge.classList.add("critical");
  } else {
    $("metric-active-time").textContent = `${activePath.totalTime} dtk`;
    $("metric-active-dist").textContent = `${activePath.totalDist} m`;
    if (detourTimeRatio !== null && detourTimeRatio > 1.05) {
      detourBadge.textContent = `${detourTimeRatio.toFixed(1)}× Lebih Lama`;
      detourBadge.classList.add(detourTimeRatio >= 3 ? "critical" : "warning");
    } else {
      detourBadge.textContent = "1.0× Optimal";
      detourBadge.classList.add("neutral");
    }
  }

  $("metric-normal-time").textContent = `${normalPath.totalTime} dtk`;
  $("metric-normal-dist").textContent = `${normalPath.totalDist} m`;

  const stepsEl = $("route-steps-list");
  const streetsEl = $("route-streets-list");
  const guideEl = $("route-guide-list");
  stepsEl.innerHTML = "";
  streetsEl.innerHTML = "";
  guideEl.innerHTML = "";

  if (!activePath.reachable) {
    stepsEl.innerHTML = `<span class="step-chip" style="color:#fecaca">Tidak ada rute menuju ${targShort}.</span>`;
    streetsEl.innerHTML = `<span class="street-chip" style="color:#fecaca">Jalur terputus</span>`;
  } else {
    // 1. Vertex Path (Simpul)
    activePath.nodes.forEach((nId, idx) => {
      const node = model.nodes.get(nId);
      const chip = document.createElement("span");
      chip.className = "step-chip";
      if (node.type === "stair") chip.classList.add("stair");
      if (node.type === "lift") chip.classList.add("lift");
      if (node.type === "entrance") chip.classList.add("entrance");
      if (node.isLibrary) chip.classList.add("lift");
      chip.textContent = node.shortLabel;
      chip.title = node.realName
        ? `${node.label} · ${node.realName}`
        : node.label;
      stepsEl.appendChild(chip);

      if (idx < activePath.steps.length) {
        const arrow = document.createElement("span");
        arrow.style.color = "#94a3b8";
        arrow.style.fontSize = "10px";
        const kind = activePath.steps[idx].kind;
        arrow.textContent = kind === "stair-up" ? "↑" : kind === "stair-down" ? "↓" : kind === "lift-ride" ? "⇅" : "→";
        stepsEl.appendChild(arrow);
      }
    });

    // 2. Edge Street-Symbol Path (Nama Jalan: K1-B2 → K1-B1 → K1-U1 → ...)
    activePath.steps.forEach((st, idx) => {
      const chip = document.createElement("span");
      chip.className = "street-chip";
      if (st.kind === "stair-up" || st.kind === "stair-down") chip.classList.add("stair");
      else if (st.kind === "lift-ride" || st.kind === "lift-access") chip.classList.add("lift");
      chip.textContent = st.code || `${st.from}-${st.to}`;
      chip.title = `${st.streetName} (${st.time} dtk, ${st.dist} m)`;
      streetsEl.appendChild(chip);

      if (idx < activePath.steps.length - 1) {
        const sep = document.createElement("span");
        sep.style.color = "#8b867d";
        sep.style.fontSize = "10px";
        sep.textContent = "→";
        streetsEl.appendChild(sep);
      }

      // 3. Step-by-Step Street Guidance List
      const fromShort = model.nodes.get(st.from)?.shortLabel || st.from;
      const toShort = model.nodes.get(st.to)?.shortLabel || st.to;
      const li = document.createElement("li");
      li.innerHTML = `<span class="guide-code mono">${st.code}</span> <span class="guide-desc">${st.streetName} <em>(${fromShort}→${toShort})</em></span> <span class="guide-time mono">${st.time}s</span>`;
      guideEl.appendChild(li);
    });
  }

  $("stat-ap").textContent = apCount;
  $("stat-bridges").textContent = bridgeCount;
  $("stat-isolated").textContent = isoCount;
  $("stat-components").textContent = compCount;

  const vulnEl = $("vulnerability-detail");
  if (isoCount > 0) {
    const isoList = [...resilience.isolatedRooms].sort().join(", ");
    vulnEl.innerHTML = `<strong style="color:#fecaca">Ruang Kelas Terisolasi:</strong> ${isoList}`;
  } else if (apCount > 0) {
    const apSample = [...resilience.articulationPoints].slice(0, 10).join(", ");
    const extra = apCount > 10 ? ` (+${apCount - 10} lainnya)` : "";
    vulnEl.innerHTML = `<strong style="color:#fed7aa">Titik Rawan Putus (AP):</strong> ${apSample}${extra}. Jika satu titik lagi terhalang, sebagian kelas langsung terisolasi.`;
  } else {
    vulnEl.innerHTML = `<strong>Observasi Denah Cincin:</strong> Karena setiap lantai berbentuk lintasan melingkar + 2 tangga (Utara &amp; Selatan), memblokir 1 lorong saja masih bisa memutar di lantai yang sama. Blokir 2 sisi (Preset 3) untuk memaksa jalur memutar lintas lantai!`;
  }
}

function updateGraphModelAnalytics(analysis) {
  const gs = analysis.graphStats;
  $("gm-vertices").textContent = gs.vertexCount;
  $("gm-edges").textContent = gs.undirectedEdgeCount;
  $("gm-arcs").textContent = gs.directedArcCount;
  $("gm-spt").textContent = gs.sptEdgeCount;

  const connPill = $("graph-conn-pill");
  connPill.classList.remove("yes", "no");
  if (gs.is2VertexConnected) {
    connPill.textContent = "2-CONNECTED";
    connPill.classList.add("yes");
  } else if (gs.isConnected) {
    connPill.textContent = "1-CONNECTED";
    connPill.classList.add("no");
  } else {
    connPill.textContent = "TERPISAH";
    connPill.classList.add("no");
  }

  const nodeRows = [
    { pal: GRAPH_NODE_PALETTE.room, count: `${gs.counts.classrooms} simpul` },
    { pal: GRAPH_NODE_PALETTE.library, count: `${gs.counts.library} simpul` },
    { pal: GRAPH_NODE_PALETTE.entrance, count: `${gs.counts.entrances} simpul` },
    { pal: GRAPH_NODE_PALETTE.stair, count: `${gs.counts.stairs} simpul` },
    { pal: GRAPH_NODE_PALETTE.lift, count: `${gs.counts.lifts} simpul` },
    { pal: GRAPH_NODE_PALETTE.toilet, count: `${gs.counts.toilets} simpul` },
  ];

  const legendEl = $("graph-node-legend");
  legendEl.innerHTML = "";
  for (const r of nodeRows) {
    const row = document.createElement("div");
    row.className = "zone-row";
    row.innerHTML = `
      <div class="zone-row-left">
        <span class="zone-swatch" style="background:${r.pal.css}"></span>
        <span>${r.pal.name}</span>
      </div>
      <strong class="mono">${r.count}</strong>
    `;
    legendEl.appendChild(row);
  }

  $("graph-edge-breakdown").innerHTML = `
    <li><span>Koridor Cincin Aktif</span><span>${gs.edgeKinds.corridor} sisi</span></li>
    <li><span>Akses Lobi Lift (AL)</span><span>${gs.edgeKinds.liftAccess} sisi</span></li>
    <li><span>Ruas Tangga Vertikal</span><span>${gs.edgeKinds.stair} ruas (${gs.stairArcCount} arah)</span></li>
    <li><span>Lintasan Lift Multi-Lantai</span><span>${gs.liftArcCount} busur</span></li>
    <li><span>Derajat Simpul (min / rata / maks)</span><span>${gs.minDegree} / ${gs.avgDegree.toFixed(2)} / ${gs.maxDegree}</span></li>
  `;
}

function refreshAll() {
  syncControlsUI();
  const analysis = evaluateBuildingState(model, state);

  scene3D.updateVisualization(state, analysis);

  if (state.appMode === "stress") {
    updateStressAnalytics(analysis);
  } else {
    updateGraphModelAnalytics(analysis);
  }
}

// Event bindings
document.querySelectorAll(".mode-tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.appMode = btn.dataset.appMode;
    refreshAll();
  });
});

document.querySelectorAll(".cam-btn[data-cam]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".cam-btn[data-cam]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.activeCam = btn.dataset.cam;
    scene3D.setCameraPreset(btn.dataset.cam);
  });
});

$("btn-exploded").addEventListener("click", () => {
  state.explodedView = !state.explodedView;
  refreshAll();
  scene3D.setCameraPreset(state.activeCam);
});

$("btn-toggle-hud").addEventListener("click", () => {
  document.body.classList.toggle("hud-collapsed");
});

document.querySelectorAll(".floor-pill").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.focusFloor = btn.dataset.floor === "all" ? "all" : Number(btn.dataset.floor);
    refreshAll();
    // If user focuses a single floor while in Top-Down PDF view, re-center cleanly on that floor
    if (state.activeCam === "top") {
      scene3D.setCameraPreset("top");
    }
  });
});

document.querySelectorAll(".preset-btn").forEach((btn) => {
  btn.addEventListener("click", () => applyPreset(btn.dataset.preset));
});

$("toggle-north-lift").addEventListener("change", (e) => {
  state.northLiftOn = e.target.checked;
  state.activePreset = "custom";
  refreshAll();
});

$("toggle-south-lift").addEventListener("change", (e) => {
  state.southLiftOn = e.target.checked;
  state.activePreset = "custom";
  refreshAll();
});

$("toggle-north-stair").addEventListener("change", (e) => {
  state.northStairOn = e.target.checked;
  state.activePreset = "custom";
  refreshAll();
});

$("toggle-south-stair").addEventListener("change", (e) => {
  state.southStairOn = e.target.checked;
  state.activePreset = "custom";
  refreshAll();
});

$("btn-clear-blocks").addEventListener("click", () => {
  state.blockedCorridors.clear();
  state.activePreset = "custom";
  refreshAll();
});

$("select-origin").addEventListener("change", (e) => {
  state.originId = e.target.value;
  refreshAll();
});

$("select-target").addEventListener("change", (e) => {
  state.targetId = e.target.value;
  refreshAll();
});

document.querySelectorAll(".seg-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".seg-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.roomPickTarget = btn.dataset.roomPick;
  });
});

$("chk-corridor-labels").addEventListener("change", (e) => {
  state.showCorridorLabels = e.target.checked;
  refreshAll();
});

$("chk-vulnerability").addEventListener("change", (e) => {
  state.showVulnerability = e.target.checked;
  refreshAll();
});

$("chk-baseline").addEventListener("change", (e) => {
  state.showBaseline = e.target.checked;
  refreshAll();
});

$("chk-spt").addEventListener("change", (e) => {
  state.showSPT = e.target.checked;
  refreshAll();
});

$("chk-xray").addEventListener("change", (e) => {
  state.xrayBuilding = e.target.checked;
  refreshAll();
});

$("chk-graph-nodes").addEventListener("change", (e) => {
  state.showGraphNodes = e.target.checked;
  refreshAll();
});

$("chk-graph-corridors").addEventListener("change", (e) => {
  state.showGraphCorridors = e.target.checked;
  refreshAll();
});

$("chk-graph-stairs").addEventListener("change", (e) => {
  state.showGraphStairs = e.target.checked;
  refreshAll();
});

$("chk-graph-lifts").addEventListener("change", (e) => {
  state.showGraphLifts = e.target.checked;
  refreshAll();
});

$("chk-graph-spt").addEventListener("change", (e) => {
  state.showGraphSPT = e.target.checked;
  refreshAll();
});

applyPreset("normal");
