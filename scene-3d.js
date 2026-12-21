/**
 * Three.js (r186) Interactive 3D Architectural Visualization
 * Exact 5-Story Ring Floor Plan from LANTAI 1.pdf:
 *  - Lantai 1: 7 Classrooms + Toilet + North/South (Tangga + Lift) + 2 Entrances (Barat & Selatan)
 *  - Lantai 2–5: Same perimeter ring layout WITHOUT the 2 ground entrances
 *  - Supports Isometric, Top-Down Denah (exact PDF match), Side Cutaway, Exploded Stack View & Floor Focus Filter
 */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import {
  NUM_FLOORS,
  LAYOUT,
  floorY,
  toiletId,
  stairNorthId,
  liftNorthId,
  stairSouthId,
  liftSouthId,
  ENTRANCE_WEST_ID,
  ENTRANCE_SOUTH_ID,
} from "./graph-engine.js";

// Color-coded vertex palette for "Konsep Pemodelan Graf" mode G = (V, E, w)
export const GRAPH_NODE_PALETTE = {
  room: { hex: 0xe2e8f0, css: "#e2e8f0", name: "Simpul Ruang Kelas (R101–R508)" },
  library: { hex: 0x38bdf8, css: "#38bdf8", name: "Simpul Perpustakaan (PERPUS Lt.4)" },
  entrance: { hex: 0x10b981, css: "#10b981", name: "Simpul Pintu Masuk Lt.1 (PB, PS)" },
  stair: { hex: 0xf59e0b, css: "#f59e0b", name: "Simpul Landing Tangga (TU, TS)" },
  lift: { hex: 0x3b82f6, css: "#3b82f6", name: "Simpul Lobi Lift (LU, LS)" },
  toilet: { hex: 0x14b8a6, css: "#14b8a6", name: "Simpul Toilet Timur (T1–T5)" },
};

const CAMERA_PRESETS = {
  isometric: {
    pos: new THREE.Vector3(27, 25, 30),
    target: new THREE.Vector3(0, 8.5, 0),
  },
  top: {
    // Matches exact orientation of LANTAI 1.pdf (North = top, South = bottom, West = left, East = right)
    pos: new THREE.Vector3(0, 44, 0.01),
    target: new THREE.Vector3(0, 5.0, 0),
  },
  side: {
    pos: new THREE.Vector3(-34, 11.5, 10),
    target: new THREE.Vector3(0, 8.8, 0),
  },
  front: {
    pos: new THREE.Vector3(0, 11.5, 36),
    target: new THREE.Vector3(0, 8.8, 0),
  },
};

function makeLabelTexture(text, opts = {}) {
  const {
    width = 256,
    height = 96,
    bg = "rgba(15, 23, 42, 0.92)",
    border = "rgba(148, 163, 184, 0.5)",
    color = "#f8fafc",
    font = "700 40px Inter, system-ui, sans-serif",
    radius = 16,
  } = opts;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(4, 4, width - 8, height - 8, radius);
  ctx.fill();

  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  ctx.fillStyle = color;
  ctx.font = font;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, width / 2, height / 2 + 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeEntranceArrowTexture(direction = "right") {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  // Door frame icon inspired by LANTAI 1.pdf
  ctx.fillStyle = "rgba(6, 78, 59, 0.92)";
  ctx.beginPath();
  ctx.roundRect(12, 12, 232, 232, 28);
  ctx.fill();

  ctx.strokeStyle = "#34d399";
  ctx.lineWidth = 10;
  ctx.stroke();

  ctx.save();
  ctx.translate(128, 128);
  if (direction === "up") ctx.rotate(-Math.PI / 2);

  // Open frame on left, arrow pointing right (+X)
  ctx.strokeStyle = "#ecfdf5";
  ctx.lineWidth = 14;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Door bracket (C shape facing left)
  ctx.beginPath();
  ctx.moveTo(-12, -58);
  ctx.lineTo(62, -58);
  ctx.lineTo(62, 58);
  ctx.lineTo(-12, 58);
  ctx.stroke();

  // Inward arrow
  ctx.strokeStyle = "#34d399";
  ctx.beginPath();
  ctx.moveTo(-72, 0);
  ctx.lineTo(28, 0);
  ctx.moveTo(-2, -30);
  ctx.lineTo(28, 0);
  ctx.lineTo(-2, 30);
  ctx.stroke();

  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeHazardTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#dc2626";
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = "#facc15";
  ctx.beginPath();
  for (let i = -128; i < 256; i += 32) {
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 16, 0);
    ctx.lineTo(i - 112, 128);
    ctx.lineTo(i - 128, 128);
    ctx.closePath();
  }
  ctx.fill();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeCompassTexture() {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  const c = size / 2;

  // Subtle frosted base disc (monochrome architectural ground rose)
  ctx.beginPath();
  ctx.arc(c, c, 388, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(10, 12, 15, 0.80)";
  ctx.fill();
  ctx.strokeStyle = "rgba(226, 232, 240, 0.30)";
  ctx.lineWidth = 6;
  ctx.stroke();

  // Inner ring + degree ticks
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
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const px = -dy;
    const py = dx;
    const tipX = c + dx * length;
    const tipY = c + dy * length;
    const midX = c + dx * length * 0.34;
    const midY = c + dy * length * 0.34;
    const leftX = midX + px * halfWidth;
    const leftY = midY + py * halfWidth;
    const rightX = midX - px * halfWidth;
    const rightY = midY - py * halfWidth;

    ctx.beginPath();
    ctx.moveTo(c, c);
    ctx.lineTo(tipX, tipY);
    ctx.lineTo(leftX, leftY);
    ctx.closePath();
    ctx.fillStyle = light;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(c, c);
    ctx.lineTo(tipX, tipY);
    ctx.lineTo(rightX, rightY);
    ctx.closePath();
    ctx.fillStyle = dark;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(c, c);
    ctx.lineTo(tipX, tipY);
    ctx.lineTo(leftX, leftY);
    ctx.lineTo(rightX, rightY);
    ctx.closePath();
    ctx.strokeStyle = "rgba(15, 23, 42, 0.85)";
    ctx.lineWidth = 3;
    ctx.stroke();
  };

  // Diagonal minor points
  for (const a of [-Math.PI / 4, Math.PI / 4, (3 * Math.PI) / 4, (-3 * Math.PI) / 4]) {
    drawPoint(a, 190, 34, "#64748b", "#334155");
  }

  // South (+Z), West (-X), East (+X) points
  drawPoint(Math.PI / 2, 292, 58, "#cbd5e1", "#64748b");
  drawPoint(Math.PI, 276, 56, "#cbd5e1", "#64748b");
  drawPoint(0, 276, 56, "#cbd5e1", "#64748b");

  // North (U, -Z): emphasized pointed arrow
  ctx.strokeStyle = "#f8fafc";
  ctx.lineWidth = 16;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(c, c);
  ctx.lineTo(c, c - 220);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(c, c - 330);
  ctx.lineTo(c + 74, c - 205);
  ctx.lineTo(c - 74, c - 205);
  ctx.closePath();
  ctx.fillStyle = "#f8fafc";
  ctx.fill();
  ctx.strokeStyle = "rgba(15, 23, 42, 0.9)";
  ctx.lineWidth = 4;
  ctx.stroke();

  // Center hub
  ctx.beginPath();
  ctx.arc(c, c, 30, 0, Math.PI * 2);
  ctx.fillStyle = "#0b0f17";
  ctx.fill();
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 6;
  ctx.stroke();

  // Cardinal letters: canvas top maps to world -Z (Utara) after X rotation
  ctx.fillStyle = "#f8fafc";
  ctx.font = "700 104px Inter, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("U", c, 56);
  ctx.fillText("S", c, size - 56);
  ctx.fillText("B", 56, c + 4);
  ctx.fillText("T", size - 56, c + 4);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function disposeGroup(group) {
  while (group.children.length > 0) {
    const child = group.children[0];
    group.remove(child);
    child.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          for (const val of Object.values(m)) {
            if (val && val.isTexture) val.dispose();
          }
          m.dispose();
        }
      }
      if (typeof obj.dispose === "function") obj.dispose();
    });
  }
}

export class BuildingScene3D {
  constructor(container, model, callbacks) {
    this.container = container;
    this.model = model;
    this.callbacks = callbacks;

    this.floorGroups = [];
    this.roomMeshes = new Map();
    this.toiletMeshes = new Map();
    this.entranceMeshes = new Map();
    this.corridorMeshes = new Map();
    this.nodeMarkers = new Map();
    this.stairFlights = { north: [], south: [] };
    this.stairBarricades = { north: [], south: [] };
    this.liftShafts = { north: null, south: null };
    this.liftCabins = { north: null, south: null };
    this.liftState = { north: true, south: true };

    this.clickableMeshes = [];
    this.exploded = false;
    this.focusFloor = "all"; // "all" | 0..4

    this.pathGroup = new THREE.Group();
    this.baselinePathGroup = new THREE.Group();
    this.sptGroup = new THREE.Group();
    this.graphModelGroup = new THREE.Group();

    this.pathCurve = null;
    this.pathPulses = [];
    this.pulseMarkers = [];
    this.hoveredObject = null;

    this.camTransition = null;
    this.pointer = new THREE.Vector2();
    this.raycaster = new THREE.Raycaster();
    this.pointerDownPos = { x: 0, y: 0 };
    this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    this._initRendererAndScene();
    this._buildEnvironment();
    this._buildFloorsAndArchitecture();
    this._buildVerticalCores();

    this.scene.add(
      this.baselinePathGroup,
      this.sptGroup,
      this.pathGroup,
      this.graphModelGroup,
    );

    this._bindEvents();

    // r186 Timer
    this.timer = new THREE.Timer();
    this.timer.connect(document);

    this.renderer.setAnimationLoop(() => this._animate());
  }

  _initRendererAndScene() {
    const w = this.container.clientWidth || 1280;
    const h = this.container.clientHeight || 720;

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(w, h);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x090908);
    this.scene.fog = new THREE.FogExp2(0x090908, 0.0085);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.scene.environment = pmrem.fromScene(roomEnv, 0.04).texture;
    this.scene.environmentIntensity = 0.42;
    roomEnv.dispose();
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 220);
    this.camera.position.copy(CAMERA_PRESETS.isometric.pos);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.copy(CAMERA_PRESETS.isometric.target);
    this.controls.minDistance = 14;
    this.controls.maxDistance = 85;
    this.controls.maxPolarAngle = Math.PI * 0.495;
    this.controls.update();

    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.95);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.2);
    keyLight.position.set(24, 42, 26);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.left = -26;
    keyLight.shadow.camera.right = 26;
    keyLight.shadow.camera.top = 28;
    keyLight.shadow.camera.bottom = -22;
    keyLight.shadow.camera.near = 5;
    keyLight.shadow.camera.far = 110;
    keyLight.shadow.normalBias = 0.03;
    keyLight.shadow.bias = -0.0002;
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x60a5fa, 0.85);
    rimLight.position.set(-28, 22, -24);
    this.scene.add(rimLight);

    this.hazardTex = makeHazardTexture();
  }

  _buildEnvironment() {
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(160, 160),
      new THREE.MeshStandardMaterial({ color: 0x0b0b0a, roughness: 0.94, metalness: 0.04 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    const grid = new THREE.GridHelper(100, 50, 0x2d2c28, 0x181816);
    grid.position.y = 0.015;
    this.scene.add(grid);

    // Architectural foundation plinth matching building footprint
    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(LAYOUT.width + 2.0, 0.5, LAYOUT.depth + 2.0),
      new THREE.MeshStandardMaterial({ color: 0x1c1c1a, roughness: 0.85, metalness: 0.12 }),
    );
    plinth.position.set(0, 0.25, 0);
    plinth.receiveShadow = true;
    plinth.castShadow = true;
    this.scene.add(plinth);

    // Ground compass/orientation labels so Top-Down view aligns clearly with PDF
    const addGroundTag = (text, x, z, rotY = 0, w = 8.4) => {
      const tex = makeLabelTexture(text, {
        width: 512,
        height: 76,
        bg: "rgba(15, 23, 42, 0.92)",
        border: "rgba(56, 189, 248, 0.5)",
        color: "#bae6fd",
        font: "700 28px Inter, system-ui, sans-serif",
      });
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(w, 1.2),
        new THREE.MeshBasicMaterial({ map: tex, transparent: true }),
      );
      mesh.rotation.x = -Math.PI / 2;
      mesh.rotation.z = rotY;
      mesh.position.set(x, 0.04, z);
      this.scene.add(mesh);
    };

    addGroundTag("U · UTARA — TANGGA & LIFT UTARA", 0, -LAYOUT.depth / 2 - 2.3, 0, 9.2);
    addGroundTag("S · SELATAN — PINTU PS & LIFT", 0, LAYOUT.depth / 2 + 2.3, 0, 10.6);
    addGroundTag("B · BARAT — PINTU UTAMA PB", -LAYOUT.width / 2 - 2.4, 0, Math.PI / 2, 9.4);
    addGroundTag("T · TIMUR — TOILET & KELAS", LAYOUT.width / 2 + 2.4, 0, -Math.PI / 2, 9.4);

    // Monochrome architectural compass rose (y = 0.04) outside the east perimeter
    const compassTex = makeCompassTexture();
    const compass = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 5.6),
      new THREE.MeshBasicMaterial({ map: compassTex, transparent: true, depthWrite: false }),
    );
    compass.rotation.x = -Math.PI / 2;
    compass.position.set(LAYOUT.width / 2 + 3.2, 0.04, -7.0);
    this.scene.add(compass);
  }

  _buildFloorsAndArchitecture() {
    const slabMat = new THREE.MeshStandardMaterial({
      color: 0x243247,
      roughness: 0.8,
      metalness: 0.16,
    });
    const edgeAccentMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.3,
      roughness: 0.4,
      metalness: 0.5,
    });
    const ringGeo = new THREE.TorusGeometry(0.55, 0.095, 12, 28);

    const W = LAYOUT.width;
    const D = LAYOUT.depth;

    for (let f = 0; f < NUM_FLOORS; f++) {
      const fGroup = new THREE.Group();
      fGroup.position.y = floorY(f, false);
      fGroup.userData = { floor: f };
      this.scene.add(fGroup);
      this.floorGroups.push(fGroup);

      // Floor slab (full clean architectural deck with central subtle atrium watermark)
      const slab = new THREE.Mesh(new THREE.BoxGeometry(W, 0.22, D), slabMat);
      slab.position.set(0, -0.11, 0);
      slab.receiveShadow = true;
      slab.castShadow = true;
      fGroup.add(slab);

      // Perimeter glowing trim outline
      const frameEdges = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(W + 0.06, 0.24, D + 0.06)),
        new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 }),
      );
      frameEdges.position.set(0, -0.11, 0);
      fGroup.add(frameEdges);

      // Central Lobby / Hall Watermark matching "LANTAI 1" / "LANTAI 2" text in PDF!
      const hallTex = makeLabelTexture(f === 0 ? "LANTAI 1" : `LANTAI ${f + 1}`, {
        width: 512,
        height: 160,
        bg: "rgba(15, 23, 42, 0.45)",
        border: "rgba(148, 163, 184, 0.28)",
        color: f === 0 ? "#e2e8f0" : "#cbd5e1",
        font: "800 72px Inter, system-ui, sans-serif",
        radius: 22,
      });
      const hallMat = new THREE.MeshBasicMaterial({
        map: hallTex,
        transparent: true,
        depthWrite: false,
      });
      const hallWatermark = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 2.25), hallMat);
      hallWatermark.rotation.x = -Math.PI / 2;
      hallWatermark.position.set(0, 0.025, 0);
      fGroup.add(hallWatermark);

      // Side Floor Tag Badge (LT 1..LT 5) visible from Isometric / Side view
      const badgeTex = makeLabelTexture(`LT ${f + 1}`, {
        width: 160,
        height: 80,
        bg: "rgba(15, 23, 42, 0.94)",
        border: "#38bdf8",
        color: "#e0f2fe",
        font: "800 38px Inter, system-ui, sans-serif",
      });
      const badgeMat = new THREE.MeshBasicMaterial({ map: badgeTex, transparent: true });
      const frontBadge = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 0.85), badgeMat);
      frontBadge.position.set(-W / 2 - 0.1, 1.35, D / 2 - 1.5);
      frontBadge.rotation.y = -Math.PI / 2;
      fGroup.add(frontBadge);

      const southBadge = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 0.85), badgeMat);
      southBadge.position.set(-W / 2 + 1.5, 1.35, D / 2 + 0.1);
      fGroup.add(southBadge);

      // Corner architectural columns per floor
      const colGeo = new THREE.BoxGeometry(0.32, LAYOUT.floorHeight, 0.32);
      const colMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65, metalness: 0.3 });
      for (const sx of [-W / 2 + 0.2, W / 2 - 0.2]) {
        for (const sz of [-D / 2 + 0.2, 0, D / 2 - 0.2]) {
          const col = new THREE.Mesh(colGeo, colMat);
          col.position.set(sx, LAYOUT.floorHeight / 2 - 0.1, sz);
          fGroup.add(col);
        }
      }

      // --- Dynamic Classrooms & Perpustakaan per floor (matching Pages 1–5 of LANTAI 1.pdf) ---
      const floorRooms = this.model.roomsByFloor[f];
      for (const node of floorRooms) {
        const id = node.id;
        const rx = node.roomCenter.x;
        const rz = node.roomCenter.z;
        const isLib = node.isLibrary;
        const boxW = isLib ? 4.35 : 4.2;
        const boxD = node.boxDepth || 4.1;

        const roomGeo = new THREE.BoxGeometry(boxW, 2.55, boxD);
        const roomEdgesGeo = new THREE.EdgesGeometry(roomGeo);
        const padGeo = new THREE.BoxGeometry(boxW - 0.2, 0.1, boxD - 0.2);

        const boxMat = new THREE.MeshStandardMaterial({
          color: isLib ? 0x1e3a5f : 0x334155,
          emissive: isLib ? 0x0c4a6e : 0x0f172a,
          emissiveIntensity: isLib ? 0.34 : 0.25,
          roughness: 0.36,
          metalness: 0.15,
          transparent: true,
          opacity: isLib ? 0.68 : 0.56,
        });
        const box = new THREE.Mesh(roomGeo, boxMat);
        box.position.set(rx, 1.32, rz);
        box.userData = { kind: "room", id, label: node.label, floor: f };
        fGroup.add(box);
        this.clickableMeshes.push(box);

        const edgesMat = new THREE.LineBasicMaterial({
          color: isLib ? 0x38bdf8 : 0x64748b,
          transparent: true,
          opacity: isLib ? 0.88 : 0.72,
        });
        const edges = new THREE.LineSegments(roomEdgesGeo, edgesMat);
        edges.position.copy(box.position);
        fGroup.add(edges);

        const padMat = new THREE.MeshStandardMaterial({
          color: isLib ? 0x0284c7 : 0x475569,
          emissive: isLib ? 0x0369a1 : 0x1e293b,
          emissiveIntensity: 0.32,
          roughness: 0.5,
        });
        const pad = new THREE.Mesh(padGeo, padMat);
        pad.position.set(rx, 0.06, rz);
        fGroup.add(pad);

        // Dual-orientation Room / Perpustakaan Symbol Label (Top roof + Corridor-facing plaque)
        if (isLib) {
          // Vertical "PERPUSTAKAAN" roof signage matching Page 4 of LANTAI 1.pdf
          const perpusTopTex = makeLabelTexture("PERPUSTAKAAN", {
            width: 512,
            height: 112,
            bg: "rgba(9, 13, 22, 0.94)",
            border: "#38bdf8",
            color: "#f8fafc",
            font: "800 50px Inter, system-ui, sans-serif",
            radius: 20,
          });
          const perpusTopMat = new THREE.MeshBasicMaterial({ map: perpusTopTex, transparent: true, depthWrite: false });
          const topLabel = new THREE.Mesh(new THREE.PlaneGeometry(11.6, 2.4), perpusTopMat);
          topLabel.rotation.x = -Math.PI / 2;
          topLabel.rotation.z = Math.PI / 2; // vertical text along Z matching PDF!
          topLabel.position.set(rx, 2.63, rz);
          fGroup.add(topLabel);

          const perpusSideTex = makeLabelTexture("PERPUS (Lt.4)", {
            width: 300,
            height: 84,
            bg: "rgba(12, 74, 110, 0.94)",
            border: "#38bdf8",
            color: "#e0f2fe",
            font: "800 34px Inter, system-ui, sans-serif",
          });
          const sideLabel = new THREE.Mesh(
            new THREE.PlaneGeometry(3.4, 0.92),
            new THREE.MeshBasicMaterial({ map: perpusSideTex, transparent: true, depthWrite: false }),
          );
          sideLabel.position.set(rx + boxW / 2 + 0.05, 2.0, rz);
          sideLabel.rotation.y = Math.PI / 2;
          fGroup.add(sideLabel);
        } else {
          const lblTex = makeLabelTexture(node.shortLabel, {
            width: 224,
            height: 88,
            bg: "rgba(15, 23, 42, 0.92)",
            border: "rgba(148, 163, 184, 0.55)",
            color: "#f8fafc",
            font: "800 42px Inter, system-ui, sans-serif",
          });
          const lblMat = new THREE.MeshBasicMaterial({ map: lblTex, transparent: true, depthWrite: false });

          const topLabel = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.9), lblMat);
          topLabel.rotation.x = -Math.PI / 2;
          topLabel.position.set(rx, 2.63, rz);
          fGroup.add(topLabel);

          const sideLabel = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 0.68), lblMat);
          sideLabel.position.set(
            node.wing === "west" ? rx + boxW / 2 + 0.04 : rx - boxW / 2 - 0.04,
            2.05,
            rz,
          );
          sideLabel.rotation.y = node.wing === "west" ? Math.PI / 2 : -Math.PI / 2;
          fGroup.add(sideLabel);
        }

        // Corridor junction beacon & AP ring
        const dotMat = new THREE.MeshStandardMaterial({ color: 0x64748b, emissive: 0x1e293b, emissiveIntensity: 0.4 });
        const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.1, 20), dotMat);
        dot.position.set(node.pos.x, 0.06, node.pos.z);
        fGroup.add(dot);

        const apRingMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });
        const apRing = new THREE.Mesh(ringGeo, apRingMat);
        apRing.rotation.x = Math.PI / 2;
        apRing.position.set(node.pos.x, 0.16, node.pos.z);
        apRing.visible = false;
        fGroup.add(apRing);

        this.roomMeshes.set(id, {
          id,
          floor: f,
          isLibrary: isLib,
          box,
          boxMat,
          edgesMat,
          padMat,
          dotMat,
          apRing,
          apRingMat,
        });
      }

      // --- TOILET Block on East Mid-Lower Side (exact match to PDF!) ---
      const tId = toiletId(f);
      const tNode = this.model.nodes.get(tId);
      const toiletGeo = new THREE.BoxGeometry(3.8, 2.4, 8.2);
      const toiletMat = new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        emissive: 0x0f766e,
        emissiveIntensity: 0.28,
        roughness: 0.45,
        metalness: 0.25,
        transparent: true,
        opacity: 0.82,
      });
      const toiletBox = new THREE.Mesh(toiletGeo, toiletMat);
      toiletBox.position.set(tNode.roomCenter.x, 1.24, tNode.roomCenter.z);
      toiletBox.userData = { kind: "toilet", id: tId, label: `TOILET (Lantai ${f + 1})`, floor: f };
      fGroup.add(toiletBox);

      const toiletEdges = new THREE.LineSegments(
        new THREE.EdgesGeometry(toiletGeo),
        new THREE.LineBasicMaterial({ color: 0x14b8a6, transparent: true, opacity: 0.75 }),
      );
      toiletEdges.position.copy(toiletBox.position);
      fGroup.add(toiletEdges);

      // Vertical "TOILET" signage matching PDF black pill + symbol code (T1..T5)
      const toiletTex = makeLabelTexture(`TOILET (${tId})`, {
        width: 384,
        height: 112,
        bg: "#090d16",
        border: "#2dd4bf",
        color: "#f8fafc",
        font: "800 44px Inter, system-ui, sans-serif",
        radius: 26,
      });
      const toiletLblMat = new THREE.MeshBasicMaterial({ map: toiletTex, transparent: true, depthWrite: false });
      const toiletTopLbl = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.95), toiletLblMat);
      toiletTopLbl.rotation.x = -Math.PI / 2;
      toiletTopLbl.rotation.z = -Math.PI / 2; // vertical text along Z just like the PDF!
      toiletTopLbl.position.set(tNode.roomCenter.x, 2.48, tNode.roomCenter.z);
      fGroup.add(toiletTopLbl);

      const tApRingMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });
      const tApRing = new THREE.Mesh(ringGeo, tApRingMat);
      tApRing.rotation.x = Math.PI / 2;
      tApRing.position.set(tNode.pos.x, 0.16, tNode.pos.z);
      tApRing.visible = false;
      fGroup.add(tApRing);
      this.nodeMarkers.set(tId, { apRing: tApRing, apRingMat: tApRingMat, floor: f });
      this.toiletMeshes.set(tId, { box: toiletBox });

      // --- North & South Stair/Lift Landing Markers + Per-Floor Vertex Symbol Badges ---
      for (const nId of [stairNorthId(f), liftNorthId(f), stairSouthId(f), liftSouthId(f)]) {
        const n = this.model.nodes.get(nId);
        const isLift = n.type === "lift";
        const mMat = new THREE.MeshStandardMaterial({
          color: isLift ? 0x0ea5e9 : 0x38bdf8,
          emissive: 0x0369a1,
          emissiveIntensity: 0.45,
        });
        const marker = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 18), mMat);
        marker.position.set(n.pos.x, 0.06, n.pos.z);
        fGroup.add(marker);

        // Floor-level vertex symbol badge (TU1, LU1, TS1, LS1 ...)
        const nodeBadgeTex = makeLabelTexture(n.shortLabel, {
          width: 140,
          height: 60,
          bg: isLift ? "rgba(12, 74, 110, 0.92)" : "rgba(15, 23, 42, 0.92)",
          border: isLift ? "#38bdf8" : "#94a3b8",
          color: "#f8fafc",
          font: "800 30px JetBrains Mono, monospace",
          radius: 10,
        });
        const nodeBadge = new THREE.Mesh(
          new THREE.PlaneGeometry(1.35, 0.56),
          new THREE.MeshBasicMaterial({ map: nodeBadgeTex, transparent: true, depthWrite: false }),
        );
        nodeBadge.rotation.x = -Math.PI / 2;
        const zShift = n.side === "north" ? 0.95 : -0.95;
        nodeBadge.position.set(n.pos.x, 0.13, n.pos.z + zShift);
        fGroup.add(nodeBadge);

        const apRingMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });
        const apRing = new THREE.Mesh(ringGeo, apRingMat);
        apRing.rotation.x = Math.PI / 2;
        apRing.position.set(n.pos.x, 0.16, n.pos.z);
        apRing.visible = false;
        fGroup.add(apRing);

        this.nodeMarkers.set(nId, { marker, nodeBadge, apRing, apRingMat, floor: f });
      }

      // --- LANTAI 1 ONLY: 2 Architectural Entrance Portals (West & South) ---
      if (f === 0) {
        this._buildGroundEntrances(fGroup, ringGeo);
      }

      // --- Clickable Ring Corridor Segments on this floor ---
      const floorSegs = this.model.corridorSegments.filter((s) => s.floor === f);
      for (const seg of floorSegs) {
        this._buildCorridorSegment(fGroup, seg);
      }
    }
  }

  _buildGroundEntrances(fGroup, ringGeo) {
    const buildPortal = (id, node, rotY, arrowDir, badgeText) => {
      const group = new THREE.Group();
      const dx = node.doorPos.x;
      const dz = node.doorPos.z;

      // Glowing emerald entrance canopy / archway
      const frameMat = new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x059669,
        emissiveIntensity: 0.65,
        roughness: 0.25,
        metalness: 0.35,
      });

      const portal = new THREE.Group();
      portal.position.set(dx, 0, dz);
      portal.rotation.y = rotY;

      // Left & right door pillars + lintel canopy
      const postGeo = new THREE.BoxGeometry(0.28, 2.7, 0.45);
      const leftPost = new THREE.Mesh(postGeo, frameMat);
      leftPost.position.set(-1.35, 1.35, 0);
      const rightPost = new THREE.Mesh(postGeo, frameMat);
      rightPost.position.set(1.35, 1.35, 0);
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.26, 1.6), frameMat);
      canopy.position.set(0, 2.68, 0.35);
      portal.add(leftPost, rightPost, canopy);

      // Clickable translucent entrance doorway glass
      const doorHitMat = new THREE.MeshStandardMaterial({
        color: 0x34d399,
        emissive: 0x10b981,
        emissiveIntensity: 0.4,
        transparent: true,
        opacity: 0.34,
      });
      const doorHit = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.5, 1.2), doorHitMat);
      doorHit.position.set(0, 1.28, 0);
      doorHit.userData = { kind: "room", id, label: node.label, floor: 0 };
      portal.add(doorHit);
      this.clickableMeshes.push(doorHit);

      // Ground & Roof Entrance Icon matching PDF door+arrow symbol!
      const iconTex = makeEntranceArrowTexture(arrowDir);
      const iconMat = new THREE.MeshBasicMaterial({ map: iconTex, transparent: true, depthWrite: false });
      const topIcon = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.3), iconMat);
      topIcon.rotation.x = -Math.PI / 2;
      topIcon.position.set(dx, 2.86, dz);
      group.add(topIcon);

      const lblTex = makeLabelTexture(badgeText, {
        width: 320,
        height: 76,
        bg: "rgba(6, 78, 59, 0.94)",
        border: "#34d399",
        color: "#ecfdf5",
        font: "800 30px Inter, system-ui, sans-serif",
      });
      const lbl = new THREE.Mesh(
        new THREE.PlaneGeometry(3.4, 0.8),
        new THREE.MeshBasicMaterial({ map: lblTex, transparent: true, depthWrite: false }),
      );
      lbl.position.set(0, 3.25, 0.5);
      portal.add(lbl);

      // Corridor entry link strip from door to ring corridor
      const linkLen = Math.hypot(node.pos.x - dx, node.pos.z - dz);
      const linkStrip = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.08, linkLen),
        new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.5 }),
      );
      linkStrip.position.set((node.pos.x + dx) / 2, 0.05, (node.pos.z + dz) / 2);
      linkStrip.rotation.y = Math.atan2(node.pos.x - dx, node.pos.z - dz);
      group.add(linkStrip);

      // AP ring at entrance corridor node
      const apRingMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });
      const apRing = new THREE.Mesh(ringGeo, apRingMat);
      apRing.rotation.x = Math.PI / 2;
      apRing.position.set(node.pos.x, 0.16, node.pos.z);
      apRing.visible = false;
      group.add(apRing);

      group.add(portal);
      fGroup.add(group);

      this.entranceMeshes.set(id, { id, doorHit, doorHitMat, frameMat, apRing, apRingMat });
      this.nodeMarkers.set(id, { apRing, apRingMat, floor: 0 });
    };

    // West Entrance (center-left of Lantai 1, arrow pointing right/inward)
    buildPortal(
      ENTRANCE_WEST_ID,
      this.model.nodes.get(ENTRANCE_WEST_ID),
      -Math.PI / 2,
      "right",
      "PB · PINTU BARAT",
    );

    // South Entrance (bottom-right of Lantai 1, between Lift Selatan & R107, arrow pointing up/inward)
    buildPortal(
      ENTRANCE_SOUTH_ID,
      this.model.nodes.get(ENTRANCE_SOUTH_ID),
      0,
      "up",
      "PS · PINTU SELATAN",
    );
  }

  _buildCorridorSegment(fGroup, seg) {
    const nA = this.model.nodes.get(seg.a);
    const nB = this.model.nodes.get(seg.b);
    const dx = nB.pos.x - nA.pos.x;
    const dz = nB.pos.z - nA.pos.z;
    const len = Math.max(0.5, Math.hypot(dx, dz) - 0.5);
    const midX = (nA.pos.x + nB.pos.x) / 2;
    const midZ = (nA.pos.z + nB.pos.z) / 2;
    const angleY = Math.atan2(dx, dz);

    const stripMat = new THREE.MeshStandardMaterial({
      color: 0x3b4d6b,
      emissive: 0x0f172a,
      emissiveIntensity: 0.28,
      roughness: 0.55,
      metalness: 0.22,
    });
    const stripMesh = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.09, len), stripMat);
    stripMesh.position.set(midX, 0.055, midZ);
    stripMesh.rotation.y = angleY;
    fGroup.add(stripMesh);

    // Generous hover/click hitbox along corridor segment
    const hitMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    });
    const hitMesh = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.0, len + 0.1), hitMat);
    hitMesh.position.set(midX, 0.52, midZ);
    hitMesh.rotation.y = angleY;
    hitMesh.userData = { kind: "corridor", key: seg.key, label: seg.label, floor: seg.floor };
    fGroup.add(hitMesh);
    this.clickableMeshes.push(hitMesh);

    // 3D Hazard Barricade (shown when corridor is blocked!)
    const barricadeGroup = new THREE.Group();
    barricadeGroup.position.set(midX, 0, midZ);
    barricadeGroup.rotation.y = angleY;

    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 1.55, 0.34),
      new THREE.MeshStandardMaterial({
        map: this.hazardTex,
        emissive: 0x991b1b,
        emissiveIntensity: 0.55,
        roughness: 0.4,
      }),
    );
    wall.position.y = 0.8;
    barricadeGroup.add(wall);

    const xGeo = new THREE.BoxGeometry(0.16, 1.75, 0.16);
    const xMat = new THREE.MeshBasicMaterial({ color: 0xff3b3b });
    const x1 = new THREE.Mesh(xGeo, xMat);
    x1.position.set(0, 0.92, 0.25);
    x1.rotation.z = Math.PI / 4;
    const x2 = new THREE.Mesh(xGeo, xMat);
    x2.position.set(0, 0.92, 0.25);
    x2.rotation.z = -Math.PI / 4;
    barricadeGroup.add(x1, x2);

    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 14, 14),
      new THREE.MeshBasicMaterial({ color: 0xef4444 }),
    );
    beacon.position.set(0, 1.82, 0);
    barricadeGroup.add(beacon);

    barricadeGroup.visible = false;
    fGroup.add(barricadeGroup);

    // 3D Corridor Street-Sign Symbol Plaque (e.g. K1-B1, K4-B1, K5-U2)
    const corrTex = makeLabelTexture(seg.code, {
      width: 200,
      height: 68,
      bg: "rgba(9, 13, 22, 0.90)",
      border: "rgba(148, 163, 184, 0.65)",
      color: "#e2e8f0",
      font: "700 32px JetBrains Mono, monospace",
      radius: 10,
    });
    const corrLabelMat = new THREE.MeshBasicMaterial({
      map: corrTex,
      color: 0xffffff,
      transparent: true,
      depthWrite: false,
    });
    const corrLabel = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 0.58), corrLabelMat);
    corrLabel.rotation.x = -Math.PI / 2;
    // Keep text upright in Top-Down PDF orientation (horizontal corridors stay 0°, vertical rotate 90°)
    const isHorizontal = Math.abs(dx) > Math.abs(dz);
    corrLabel.rotation.z = isHorizontal ? 0 : Math.PI / 2;
    corrLabel.position.set(midX, 0.145, midZ);
    fGroup.add(corrLabel);

    this.corridorMeshes.set(seg.key, {
      seg,
      stripMesh,
      stripMat,
      hitMesh,
      hitMat,
      barricadeGroup,
      corrLabel,
      corrLabelMat,
    });
  }

  _buildVerticalCores() {
    const stepMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.65, metalness: 0.25 });
    const railMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.35,
    });

    const buildCore = (side, coreZ) => {
      // 1. Stepped Stairwell flights attached to each floor group (so Exploded View keeps stairs aligned!)
      const numSteps = 9;
      for (let f = 0; f < NUM_FLOORS - 1; f++) {
        const fGroup = this.floorGroups[f];
        const flight = new THREE.Group();
        const dy = LAYOUT.floorHeight / numSteps;

        for (let s = 0; s < numSteps; s++) {
          const t = s / numSteps;
          const step = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, 0.38), stepMat);
          const zOffset = side === "north" ? 1.3 - t * 2.6 : -1.3 + t * 2.6;
          step.position.set(LAYOUT.stairX, (s + 0.5) * dy, coreZ + zOffset);
          step.castShadow = true;
          flight.add(step);
        }

        // Top stair badge on floor 0 & 4
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 3.8), railMat);
        rail.position.set(LAYOUT.stairX - 1.1, LAYOUT.floorHeight * 0.55, coreZ);
        rail.rotation.x = side === "north" ? Math.atan2(LAYOUT.floorHeight, 2.6) : -Math.atan2(LAYOUT.floorHeight, 2.6);
        flight.add(rail);

        // Barricade when stairwell is closed
        const barricade = new THREE.Group();
        const block = new THREE.Mesh(
          new THREE.BoxGeometry(2.5, LAYOUT.floorHeight - 0.3, 3.2),
          new THREE.MeshStandardMaterial({
            color: 0xdc2626,
            emissive: 0x991b1b,
            emissiveIntensity: 0.5,
            transparent: true,
            opacity: 0.38,
          }),
        );
        block.position.set(LAYOUT.stairX, LAYOUT.floorHeight / 2, coreZ);
        const tape = new THREE.Mesh(
          new THREE.BoxGeometry(2.65, 0.4, 0.14),
          new THREE.MeshBasicMaterial({ map: this.hazardTex }),
        );
        tape.position.set(LAYOUT.stairX, 1.35, coreZ + (side === "north" ? 1.65 : -1.65));
        barricade.add(block, tape);
        barricade.visible = false;

        fGroup.add(flight, barricade);
        this.stairFlights[side].push(flight);
        this.stairBarricades[side].push(barricade);
      }

      // Stairwell roof icon label on top floor
      const stairLblTex = makeLabelTexture(side === "north" ? "TANGGA UTARA" : "TANGGA SELATAN", {
        width: 280,
        height: 76,
        bg: "rgba(15, 23, 42, 0.94)",
        border: "#38bdf8",
        color: "#e0f2fe",
        font: "800 28px Inter, system-ui, sans-serif",
      });
      const stairLbl = new THREE.Mesh(
        new THREE.PlaneGeometry(2.7, 0.72),
        new THREE.MeshBasicMaterial({ map: stairLblTex, transparent: true, depthWrite: false }),
      );
      stairLbl.rotation.x = -Math.PI / 2;
      stairLbl.position.set(LAYOUT.stairX, 2.6, coreZ);
      this.floorGroups[NUM_FLOORS - 1].add(stairLbl);

      // 2. Glass Elevator Shaft (spans full building height dynamically)
      const totalH = NUM_FLOORS * LAYOUT.floorHeight;
      const shaftGroup = new THREE.Group();

      const shaftMat = new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.2,
        roughness: 0.12,
        metalness: 0.1,
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
      });
      const shaftBox = new THREE.Mesh(new THREE.BoxGeometry(2.5, totalH, 2.8), shaftMat);
      shaftBox.position.set(LAYOUT.liftX, LAYOUT.baseY + totalH / 2 - 0.1, coreZ);
      shaftGroup.add(shaftBox);

      const frameMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 });
      const frame = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(2.54, totalH, 2.84)),
        frameMat,
      );
      frame.position.copy(shaftBox.position);
      shaftGroup.add(frame);

      const liftLblTex = makeLabelTexture(side === "north" ? "LIFT UTARA" : "LIFT SELATAN", {
        width: 256,
        height: 76,
        bg: "rgba(12, 74, 110, 0.94)",
        border: "#38bdf8",
        color: "#e0f2fe",
        font: "800 30px Inter, system-ui, sans-serif",
      });
      const liftLbl = new THREE.Mesh(
        new THREE.PlaneGeometry(2.5, 0.72),
        new THREE.MeshBasicMaterial({ map: liftLblTex, transparent: true, depthWrite: false }),
      );
      liftLbl.rotation.x = -Math.PI / 2;
      liftLbl.position.set(LAYOUT.liftX, 2.6, coreZ);
      this.floorGroups[NUM_FLOORS - 1].add(liftLbl);

      // Animated elevator cabin
      const cabinGroup = new THREE.Group();
      const cabinMat = new THREE.MeshStandardMaterial({
        color: 0x0ea5e9,
        emissive: 0x0284c7,
        emissiveIntensity: 0.75,
        roughness: 0.25,
        metalness: 0.5,
      });
      cabinGroup.add(new THREE.Mesh(new THREE.BoxGeometry(2.05, 2.25, 2.25), cabinMat));
      cabinGroup.position.set(LAYOUT.liftX, floorY(side === "north" ? 0 : 2, false) + 1.15, coreZ);

      this.scene.add(shaftGroup, cabinGroup);
      this.liftShafts[side] = { shaftGroup, shaftBox, frame, shaftMat, frameMat, cabinMat, coreZ };
      this.liftCabins[side] = cabinGroup;
    };

    buildCore("north", LAYOUT.northCoreZ);
    buildCore("south", LAYOUT.southCoreZ);
  }

  setCameraPreset(presetName) {
    const preset = CAMERA_PRESETS[presetName];
    if (!preset) return;
    const yScale = this.exploded ? 1.55 : 1.0;
    const endPos = preset.pos.clone();
    const endTarget = preset.target.clone();
    if (presetName !== "top") {
      endPos.y *= yScale;
      endTarget.y *= yScale;
    } else if (this.focusFloor !== "all") {
      endTarget.y = floorY(this.focusFloor, this.exploded);
      endPos.y = endTarget.y + 38;
    }

    if (this.reducedMotion) {
      this.camera.position.copy(endPos);
      this.controls.target.copy(endTarget);
      this.controls.update();
      return;
    }

    this.camTransition = {
      startPos: this.camera.position.clone(),
      endPos,
      startTarget: this.controls.target.clone(),
      endTarget,
      progress: 0,
      duration: 0.65,
    };
  }

  _nodeWorldPos(nodeId, yOffset = 0.42) {
    const n = this.model.nodes.get(nodeId);
    const y = floorY(n.floor, this.exploded) + yOffset;
    return new THREE.Vector3(n.pos.x, y, n.pos.z);
  }

  _roomCenterWorldPos(nodeId) {
    const n = this.model.nodes.get(nodeId);
    const y = floorY(n.floor, this.exploded) + 1.35;
    return new THREE.Vector3(n.roomCenter.x, y, n.roomCenter.z);
  }

  _buildPathWaypoints(steps, yOffset = 0.45) {
    const pts = [];
    if (!steps || steps.length === 0) return pts;

    const pushUnique = (v) => {
      if (pts.length === 0 || pts[pts.length - 1].distanceToSquared(v) > 0.001) {
        pts.push(v);
      }
    };

    for (let i = 0; i < steps.length; i++) {
      const s = steps[i];
      const a = this.model.nodes.get(s.from);
      const b = this.model.nodes.get(s.to);
      if (!a || !b) continue;

      const yA = floorY(a.floor, this.exploded) + yOffset;
      const yB = floorY(b.floor, this.exploded) + yOffset;
      const pA = new THREE.Vector3(a.pos.x, yA, a.pos.z);
      const pB = new THREE.Vector3(b.pos.x, yB, b.pos.z);

      if (i === 0) {
        if (a.type === "room") {
          pushUnique(new THREE.Vector3(a.roomCenter.x, yA, a.roomCenter.z));
        } else if (a.type === "entrance") {
          pushUnique(new THREE.Vector3(a.doorPos.x, yA, a.doorPos.z));
        }
      }

      pushUnique(pA);

      if (s.kind === "stair-up" || s.kind === "stair-down") {
        const coreZ = s.side === "north" ? LAYOUT.northCoreZ : LAYOUT.southCoreZ;
        pushUnique(new THREE.Vector3(LAYOUT.stairX, yA, coreZ));
        pushUnique(new THREE.Vector3(LAYOUT.stairX, yB, coreZ));
      } else if (s.kind === "lift-ride") {
        const coreZ = s.side === "north" ? LAYOUT.northCoreZ : LAYOUT.southCoreZ;
        pushUnique(new THREE.Vector3(LAYOUT.liftX, yA, coreZ));
        pushUnique(new THREE.Vector3(LAYOUT.liftX, yB, coreZ));
      }

      pushUnique(pB);

      if (i === steps.length - 1) {
        if (b.type === "room") {
          pushUnique(new THREE.Vector3(b.roomCenter.x, yB, b.roomCenter.z));
        } else if (b.type === "entrance") {
          pushUnique(new THREE.Vector3(b.doorPos.x, yB, b.doorPos.z));
        }
      }
    }
    return pts;
  }

  updateVisualization(state, analysis) {
    this.liftState.north = state.northLiftOn;
    this.liftState.south = state.southLiftOn;
    this.exploded = state.explodedView;
    this.focusFloor = state.focusFloor;
    this.pulseMarkers = [];
    const isGraphMode = state.appMode === "graph";
    const isXray = isGraphMode && state.xrayBuilding;

    // 1. Floor vertical spacing (Exploded View) & Floor Focus Filter
    const totalH =
      floorY(NUM_FLOORS - 1, this.exploded) + LAYOUT.floorHeight - LAYOUT.baseY;
    for (let f = 0; f < NUM_FLOORS; f++) {
      this.floorGroups[f].position.y = floorY(f, this.exploded);
      const visible = this.focusFloor === "all" || this.focusFloor === f;
      this.floorGroups[f].visible = visible;
    }

    // Resize elevator shafts to span current exploded/compact height
    for (const side of ["north", "south"]) {
      const sh = this.liftShafts[side];
      const scaleY = totalH / (NUM_FLOORS * LAYOUT.floorHeight);
      sh.shaftBox.scale.y = scaleY;
      sh.frame.scale.y = scaleY;
      const centerY = LAYOUT.baseY + totalH / 2 - 0.1;
      sh.shaftBox.position.y = centerY;
      sh.frame.position.y = centerY;

      // Hide tall shafts when focusing on a single floor in Top-Down view so nothing obscures that floor
      const hideShaft = this.focusFloor !== "all";
      sh.shaftGroup.visible = !hideShaft;
      this.liftCabins[side].visible = !hideShaft;
    }

    // 2. Update Lifts ON / OFF styling
    for (const side of ["north", "south"]) {
      const on = side === "north" ? state.northLiftOn : state.southLiftOn;
      const sh = this.liftShafts[side];
      if (on) {
        sh.shaftMat.color.setHex(0x38bdf8);
        sh.shaftMat.emissive.setHex(0x0284c7);
        sh.shaftMat.opacity = 0.24;
        sh.frameMat.color.setHex(0x38bdf8);
        sh.frameMat.opacity = 0.85;
        sh.cabinMat.color.setHex(0x0ea5e9);
        sh.cabinMat.emissive.setHex(0x0284c7);
      } else {
        sh.shaftMat.color.setHex(0x475569);
        sh.shaftMat.emissive.setHex(0x7f1d1d);
        sh.shaftMat.opacity = 0.08;
        sh.frameMat.color.setHex(0xef4444);
        sh.frameMat.opacity = 0.35;
        sh.cabinMat.color.setHex(0x450a0a);
        sh.cabinMat.emissive.setHex(0x991b1b);
      }
    }

    // 3. Update Stairwell Barricades
    for (const side of ["north", "south"]) {
      const on = side === "north" ? state.northStairOn : state.southStairOn;
      for (const bar of this.stairBarricades[side]) {
        bar.visible = !on;
      }
    }

    // 4. Update Corridors (Normal, Blocked, Bridge, Active-Path Street Highlight & Label Visibility)
    const bridges = analysis.resilience.bridges;
    const activeEdgeKeys = new Set(
      (analysis.activePath?.steps || []).filter((s) => s.key).map((s) => s.key),
    );
    const showCorrLabels = state.showCorridorLabels !== false;

    for (const [key, item] of this.corridorMeshes.entries()) {
      const isBlocked = state.blockedCorridors.has(key);
      const isBridge =
        !isBlocked &&
        state.showVulnerability &&
        bridges.has(key) &&
        state.appMode === "stress";
      const isOnPath =
        !isBlocked && state.appMode === "stress" && activeEdgeKeys.has(key);

      item.barricadeGroup.visible = isBlocked;
      if (item.corrLabel) {
        item.corrLabel.visible = showCorrLabels && !isBlocked;
        if (isOnPath) {
          item.corrLabelMat.color.setHex(0x6ee7b7);
          item.corrLabel.scale.set(1.14, 1.14, 1);
        } else if (isBridge) {
          item.corrLabelMat.color.setHex(0xfdba74);
          item.corrLabel.scale.set(1.06, 1.06, 1);
        } else {
          item.corrLabelMat.color.setHex(0xffffff);
          item.corrLabel.scale.set(1.0, 1.0, 1);
        }
      }

      if (isBlocked) {
        item.stripMat.color.setHex(0x7f1d1d);
        item.stripMat.emissive.setHex(0xdc2626);
        item.stripMat.emissiveIntensity = 0.65;
      } else if (isBridge) {
        item.stripMat.color.setHex(0xf97316);
        item.stripMat.emissive.setHex(0xea580c);
        item.stripMat.emissiveIntensity = 0.95;
      } else if (isOnPath) {
        item.stripMat.color.setHex(0x059669);
        item.stripMat.emissive.setHex(0x10b981);
        item.stripMat.emissiveIntensity = 0.5;
      } else {
        item.stripMat.color.setHex(0x3b4d6b);
        item.stripMat.emissive.setHex(0x0f172a);
        item.stripMat.emissiveIntensity = 0.25;
      }
    }

    // 5. Update Node Markers (Stairs, Lifts, Toilets, Entrances APs)
    const aps = analysis.resilience.articulationPoints;
    for (const [id, item] of this.nodeMarkers.entries()) {
      const isActive = analysis.active.activeNodeIds.has(id);
      if (item.marker) item.marker.visible = isActive;
      if (item.nodeBadge) item.nodeBadge.visible = isActive && showCorrLabels;
      const showAP =
        state.appMode === "stress" &&
        state.showVulnerability &&
        isActive &&
        aps.has(id);
      item.apRing.visible = showAP;
      if (showAP) {
        item.apRingMat.color.setHex(0xf97316);
        this.pulseMarkers.push(item.apRing);
      }
    }

    // Highlight Ground Entrances when selected as Origin or Target
    for (const [id, em] of this.entranceMeshes.entries()) {
      const isOrigin = state.appMode === "stress" && state.originId === id;
      const isTarget = state.appMode === "stress" && state.targetId === id;
      if (isOrigin) {
        em.frameMat.color.setHex(0x10b981);
        em.frameMat.emissive.setHex(0x10b981);
        em.frameMat.emissiveIntensity = 1.1;
      } else if (isTarget) {
        em.frameMat.color.setHex(0xf59e0b);
        em.frameMat.emissive.setHex(0xd97706);
        em.frameMat.emissiveIntensity = 1.1;
      } else {
        em.frameMat.color.setHex(0x10b981);
        em.frameMat.emissive.setHex(0x059669);
        em.frameMat.emissiveIntensity = 0.55;
      }
    }

    // 6. Update 35 Spaces (34 Classrooms + 1 Perpustakaan)
    const isolated = analysis.resilience.isolatedRooms;

    for (const [id, rm] of this.roomMeshes.entries()) {
      rm.apRing.visible = false;

      if (isGraphMode) {
        if (isXray) {
          rm.boxMat.color.setHex(rm.isLibrary ? 0x1e3a5f : 0x1e293b);
          rm.boxMat.emissive.setHex(0x090d16);
          rm.boxMat.emissiveIntensity = 0.1;
          rm.boxMat.opacity = 0.15;
          rm.edgesMat.color.setHex(rm.isLibrary ? 0x38bdf8 : 0x475569);
          rm.edgesMat.opacity = 0.35;
          rm.padMat.color.setHex(0x1e293b);
          rm.padMat.emissive.setHex(0x0f172a);
          rm.dotMat.color.setHex(0x475569);
        } else {
          rm.boxMat.color.setHex(rm.isLibrary ? 0x1e3a5f : 0x334155);
          rm.boxMat.emissive.setHex(rm.isLibrary ? 0x0c4a6e : 0x0f172a);
          rm.boxMat.emissiveIntensity = 0.24;
          rm.boxMat.opacity = 0.44;
          rm.edgesMat.color.setHex(rm.isLibrary ? 0x38bdf8 : 0x64748b);
          rm.edgesMat.opacity = 0.65;
          rm.padMat.color.setHex(0x334155);
          rm.padMat.emissive.setHex(0x1e293b);
          rm.dotMat.color.setHex(0x64748b);
        }
      } else {
        const isOrigin = id === state.originId;
        const isTarget = id === state.targetId;
        const isIsolated =
          isolated.has(id) || !Number.isFinite(analysis.dijkstraActive.distTime.get(id));
        const isAP = state.showVulnerability && aps.has(id);

        if (isOrigin) {
          rm.boxMat.color.setHex(0x10b981);
          rm.boxMat.emissive.setHex(0x059669);
          rm.boxMat.emissiveIntensity = 0.68;
          rm.boxMat.opacity = 0.82;
          rm.edgesMat.color.setHex(0x34d399);
          rm.edgesMat.opacity = 0.9;
          rm.padMat.color.setHex(0x10b981);
          rm.padMat.emissive.setHex(0x10b981);
          rm.dotMat.color.setHex(0x10b981);
        } else if (isTarget) {
          const dead = !analysis.activePath.reachable;
          const col = dead ? 0xef4444 : 0xf59e0b;
          rm.boxMat.color.setHex(col);
          rm.boxMat.emissive.setHex(dead ? 0xb91c1c : 0xd97706);
          rm.boxMat.emissiveIntensity = 0.68;
          rm.boxMat.opacity = 0.82;
          rm.edgesMat.color.setHex(dead ? 0xf87171 : 0xfbbf24);
          rm.edgesMat.opacity = 0.9;
          rm.padMat.color.setHex(col);
          rm.padMat.emissive.setHex(col);
          rm.dotMat.color.setHex(col);
        } else if (isIsolated) {
          rm.boxMat.color.setHex(0xef4444);
          rm.boxMat.emissive.setHex(0x991b1b);
          rm.boxMat.emissiveIntensity = 0.65;
          rm.boxMat.opacity = 0.76;
          rm.edgesMat.color.setHex(0xf87171);
          rm.edgesMat.opacity = 0.85;
          rm.padMat.color.setHex(0xef4444);
          rm.padMat.emissive.setHex(0xdc2626);
          rm.dotMat.color.setHex(0xef4444);
          rm.apRing.visible = true;
          rm.apRingMat.color.setHex(0xef4444);
          this.pulseMarkers.push(rm.apRing);
        } else if (isAP) {
          rm.boxMat.color.setHex(0x475569);
          rm.boxMat.emissive.setHex(0x9a3412);
          rm.boxMat.emissiveIntensity = 0.44;
          rm.boxMat.opacity = 0.62;
          rm.edgesMat.color.setHex(0xf97316);
          rm.edgesMat.opacity = 0.85;
          rm.padMat.color.setHex(0xf97316);
          rm.padMat.emissive.setHex(0xea580c);
          rm.dotMat.color.setHex(0xf97316);
          rm.apRing.visible = true;
          rm.apRingMat.color.setHex(0xf97316);
          this.pulseMarkers.push(rm.apRing);
        } else if (rm.isLibrary) {
          rm.boxMat.color.setHex(0x1e3a5f);
          rm.boxMat.emissive.setHex(0x0c4a6e);
          rm.boxMat.emissiveIntensity = 0.34;
          rm.boxMat.opacity = 0.66;
          rm.edgesMat.color.setHex(0x38bdf8);
          rm.edgesMat.opacity = 0.88;
          rm.padMat.color.setHex(0x0284c7);
          rm.padMat.emissive.setHex(0x0369a1);
          rm.dotMat.color.setHex(0x38bdf8);
        } else {
          rm.boxMat.color.setHex(0x334155);
          rm.boxMat.emissive.setHex(0x0f172a);
          rm.boxMat.emissiveIntensity = 0.24;
          rm.boxMat.opacity = 0.52;
          rm.edgesMat.color.setHex(0x64748b);
          rm.edgesMat.opacity = 0.72;
          rm.padMat.color.setHex(0x475569);
          rm.padMat.emissive.setHex(0x1e293b);
          rm.dotMat.color.setHex(0x64748b);
        }
      }
    }

    // 7. Dynamic Path / Baseline / SPT / Abstract Graph Model Overlay
    disposeGroup(this.pathGroup);
    disposeGroup(this.baselinePathGroup);
    disposeGroup(this.sptGroup);
    disposeGroup(this.graphModelGroup);
    this.pathCurve = null;
    this.pathPulses = [];

    if (!isGraphMode) {
      this._renderShortestPath(analysis.activePath);

      if (
        state.showBaseline &&
        analysis.normalPath.reachable &&
        (!analysis.activePath.reachable ||
          Math.abs(analysis.activePath.totalTime - analysis.normalPath.totalTime) > 0.5)
      ) {
        this._renderBaselinePath(analysis.normalPath);
      }

      if (state.showSPT) {
        this._renderSPT(analysis.dijkstraActive.sptEdges);
      }
    } else {
      this._renderGraphModelOverlay(state, analysis);
      if (state.showGraphSPT) {
        this._renderSPT(analysis.dijkstraActive.sptEdges);
      }
    }
  }

  _renderShortestPath(pathResult) {
    if (!pathResult.reachable || pathResult.steps.length === 0) return;
    const pts = this._buildPathWaypoints(pathResult.steps, 0.52);
    if (pts.length < 2) return;

    const curvePath = new THREE.CurvePath();
    for (let i = 0; i < pts.length - 1; i++) {
      curvePath.add(new THREE.LineCurve3(pts[i], pts[i + 1]));
    }
    this.pathCurve = curvePath;

    const totalLen = curvePath.getLength();
    const segs = Math.max(40, Math.min(420, Math.round(totalLen * 6)));

    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curvePath, segs, 0.16, 10, false),
      new THREE.MeshStandardMaterial({
        color: 0x34d399,
        emissive: 0x10b981,
        emissiveIntensity: 1.4,
        roughness: 0.2,
      }),
    );
    this.pathGroup.add(tube);

    const glow = new THREE.Mesh(
      new THREE.TubeGeometry(curvePath, segs, 0.29, 10, false),
      new THREE.MeshBasicMaterial({
        color: 0x34d399,
        transparent: true,
        opacity: 0.2,
        depthWrite: false,
      }),
    );
    this.pathGroup.add(glow);

    const count = Math.max(3, Math.min(12, Math.floor(totalLen / 6)));
    const pGeo = new THREE.SphereGeometry(0.28, 14, 14);
    const pMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(pGeo, pMat);
      this.pathGroup.add(m);
      this.pathPulses.push({ mesh: m, offset: i / count });
    }
  }

  _renderBaselinePath(normalPath) {
    const pts = this._buildPathWaypoints(normalPath.steps, 0.88);
    if (pts.length < 2) return;
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineDashedMaterial({
      color: 0x38bdf8,
      dashSize: 0.55,
      gapSize: 0.35,
      transparent: true,
      opacity: 0.9,
    });
    const line = new THREE.Line(geo, mat);
    line.computeLineDistances();
    this.baselinePathGroup.add(line);
  }

  _renderSPT(sptEdges) {
    if (!sptEdges || sptEdges.length === 0) return;
    const pos = [];
    for (const item of sptEdges) {
      const a = this.model.nodes.get(item.from);
      const b = this.model.nodes.get(item.to);
      if (!a || !b) continue;
      if (this.focusFloor !== "all" && a.floor !== this.focusFloor && b.floor !== this.focusFloor) {
        continue;
      }
      const pA = this._nodeWorldPos(item.from, 0.3);
      const pB = this._nodeWorldPos(item.to, 0.3);

      if (item.edge.kind === "stair-up" || item.edge.kind === "stair-down") {
        const cz = item.edge.side === "north" ? LAYOUT.northCoreZ : LAYOUT.southCoreZ;
        pos.push(
          pA.x, pA.y, pA.z, LAYOUT.stairX, pA.y, cz,
          LAYOUT.stairX, pA.y, cz, LAYOUT.stairX, pB.y, cz,
          LAYOUT.stairX, pB.y, cz, pB.x, pB.y, pB.z,
        );
      } else if (item.edge.kind === "lift-ride") {
        const cz = item.edge.side === "north" ? LAYOUT.northCoreZ : LAYOUT.southCoreZ;
        pos.push(
          pA.x, pA.y, pA.z, LAYOUT.liftX, pA.y, cz,
          LAYOUT.liftX, pA.y, cz, LAYOUT.liftX, pB.y, cz,
          LAYOUT.liftX, pB.y, cz, pB.x, pB.y, pB.z,
        );
      } else {
        pos.push(pA.x, pA.y, pA.z, pB.x, pB.y, pB.z);
      }
    }
    if (pos.length === 0) return;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    this.sptGroup.add(
      new THREE.LineSegments(
        geo,
        new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.72 }),
      ),
    );
  }

  _renderGraphModelOverlay(state, analysis) {
    const showNodes = state.showGraphNodes !== false;
    const showCorridors = state.showGraphCorridors !== false;
    const showStairs = state.showGraphStairs !== false;
    const showLifts = state.showGraphLifts !== false;

    const getGraphPos = (id) => {
      const n = this.model.nodes.get(id);
      if (!n) return null;
      const y = floorY(n.floor, this.exploded) + 0.65;
      return new THREE.Vector3(n.pos.x, y, n.pos.z);
    };

    // 1. Render Vertex Spheres |V|
    if (showNodes) {
      const stdGeo = new THREE.SphereGeometry(0.42, 16, 16);
      const bigGeo = new THREE.SphereGeometry(0.56, 18, 18);

      for (const id of analysis.active.activeNodeIds) {
        const n = this.model.nodes.get(id);
        if (!n) continue;
        if (this.focusFloor !== "all" && n.floor !== this.focusFloor) continue;

        let pal = GRAPH_NODE_PALETTE.room;
        let geo = stdGeo;
        if (n.type === "room" && n.isLibrary) {
          pal = GRAPH_NODE_PALETTE.library;
          geo = bigGeo;
        } else if (n.type === "entrance") {
          pal = GRAPH_NODE_PALETTE.entrance;
          geo = bigGeo;
        } else if (n.type === "stair") {
          pal = GRAPH_NODE_PALETTE.stair;
        } else if (n.type === "lift") {
          pal = GRAPH_NODE_PALETTE.lift;
        } else if (n.type === "toilet") {
          pal = GRAPH_NODE_PALETTE.toilet;
        }

        const mat = new THREE.MeshStandardMaterial({
          color: pal.hex,
          emissive: pal.hex,
          emissiveIntensity: 0.72,
          roughness: 0.25,
          metalness: 0.2,
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.copy(getGraphPos(id));
        this.graphModelGroup.add(mesh);

        // Link dashed connector from corridor vertex to room center so mapping is unmistakable
        if (n.type === "room") {
          const pCorr = getGraphPos(id);
          const pRoom = new THREE.Vector3(n.roomCenter.x, floorY(n.floor, this.exploded) + 0.65, n.roomCenter.z);
          const linkGeo = new THREE.BufferGeometry().setFromPoints([pCorr, pRoom]);
          const linkLine = new THREE.Line(
            linkGeo,
            new THREE.LineBasicMaterial({ color: pal.hex, transparent: true, opacity: 0.4 }),
          );
          this.graphModelGroup.add(linkLine);
        }
      }
    }

    // 2. Render Undirected Edge Layers |E| (Corridors, Stairs, Lifts)
    const seen = new Set();
    const corrMat = new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.85 });
    const stairMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    const liftMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

    for (const [u, neighbors] of analysis.active.undirectedAdj.entries()) {
      const nA = this.model.nodes.get(u);
      if (!nA) continue;
      for (const nb of neighbors) {
        if (seen.has(nb.key)) continue;
        seen.add(nb.key);
        const nB = this.model.nodes.get(nb.to);
        if (!nB) continue;
        if (this.focusFloor !== "all" && nA.floor !== this.focusFloor && nB.floor !== this.focusFloor) {
          continue;
        }

        const pA = getGraphPos(u);
        const pB = getGraphPos(nb.to);

        if (nb.kind === "corridor" && showCorridors) {
          const tube = new THREE.Mesh(
            new THREE.TubeGeometry(new THREE.LineCurve3(pA, pB), 4, 0.09, 8, false),
            corrMat,
          );
          this.graphModelGroup.add(tube);
        } else if (nb.kind === "stair" && showStairs) {
          const cz = nA.side === "north" ? LAYOUT.northCoreZ : LAYOUT.southCoreZ;
          const cp = new THREE.CurvePath();
          const mA = new THREE.Vector3(LAYOUT.stairX, pA.y, cz);
          const mB = new THREE.Vector3(LAYOUT.stairX, pB.y, cz);
          cp.add(new THREE.LineCurve3(pA, mA));
          cp.add(new THREE.LineCurve3(mA, mB));
          cp.add(new THREE.LineCurve3(mB, pB));
          this.graphModelGroup.add(
            new THREE.Mesh(new THREE.TubeGeometry(cp, 14, 0.13, 8, false), stairMat),
          );
        } else if ((nb.kind === "lift-shaft" || nb.kind === "lift-access") && showLifts) {
          if (nb.kind === "lift-access") {
            this.graphModelGroup.add(
              new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(pA, pB), 4, 0.09, 8, false), liftMat),
            );
          } else {
            const cz = nA.side === "north" ? LAYOUT.northCoreZ : LAYOUT.southCoreZ;
            const cp = new THREE.CurvePath();
            const mA = new THREE.Vector3(LAYOUT.liftX, pA.y, cz);
            const mB = new THREE.Vector3(LAYOUT.liftX, pB.y, cz);
            cp.add(new THREE.LineCurve3(pA, mA));
            cp.add(new THREE.LineCurve3(mA, mB));
            cp.add(new THREE.LineCurve3(mB, pB));
            this.graphModelGroup.add(
              new THREE.Mesh(new THREE.TubeGeometry(cp, 14, 0.13, 8, false), liftMat),
            );
          }
        }
      }
    }
  }

  _visibleClickables() {
    if (this.focusFloor === "all") return this.clickableMeshes;
    return this.clickableMeshes.filter((m) => m.userData.floor === this.focusFloor);
  }

  _bindEvents() {
    const dom = this.renderer.domElement;

    const updatePointer = (ev) => {
      const rect = dom.getBoundingClientRect();
      this.pointer.set(
        ((ev.clientX - rect.left) / rect.width) * 2 - 1,
        -((ev.clientY - rect.top) / rect.height) * 2 + 1,
      );
    };

    dom.addEventListener("pointerdown", (ev) => {
      this.pointerDownPos.x = ev.clientX;
      this.pointerDownPos.y = ev.clientY;
      this.camTransition = null;
    });

    dom.addEventListener("pointermove", (ev) => {
      updatePointer(ev);
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this._visibleClickables(), false);

      if (this.hoveredObject) {
        if (this.hoveredObject.userData.kind === "corridor") {
          this.hoveredObject.material.opacity = 0.0;
        }
        this.hoveredObject = null;
      }

      if (hits.length > 0) {
        const hitObj = hits[0].object;
        this.hoveredObject = hitObj;
        dom.style.cursor = "pointer";
        if (hitObj.userData.kind === "corridor") {
          hitObj.material.opacity = 0.28;
        }
        this.callbacks.onHover?.(hitObj.userData, ev.clientX, ev.clientY);
      } else {
        dom.style.cursor = "grab";
        this.callbacks.onHover?.(null, 0, 0);
      }
    });

    dom.addEventListener("pointerup", (ev) => {
      const moved = Math.hypot(
        ev.clientX - this.pointerDownPos.x,
        ev.clientY - this.pointerDownPos.y,
      );
      if (moved > 6) return;

      updatePointer(ev);
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this._visibleClickables(), false);
      if (hits.length > 0) {
        const data = hits[0].object.userData;
        if (data.kind === "corridor") {
          this.callbacks.onCorridorClick?.(data.key);
        } else if (data.kind === "room") {
          this.callbacks.onRoomClick?.(data.id);
        }
      }
    });

    // Container-relative resize (Three.js stack best practice!)
    this._resizeObserver = new ResizeObserver(() => {
      const w = this.container.clientWidth;
      const h = this.container.clientHeight;
      if (w <= 0 || h <= 0) return;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    });
    this._resizeObserver.observe(this.container);
  }

  _animate() {
    this.timer.update();
    const delta = Math.min(this.timer.getDelta(), 0.1);
    const elapsed = this.timer.getElapsed();

    if (this.camTransition) {
      const tr = this.camTransition;
      tr.progress += delta / tr.duration;
      const t = Math.min(tr.progress, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      this.camera.position.lerpVectors(tr.startPos, tr.endPos, ease);
      this.controls.target.lerpVectors(tr.startTarget, tr.endTarget, ease);
      if (t >= 1) this.camTransition = null;
    }

    this.controls.update(delta);

    if (!this.reducedMotion) {
      const minY = floorY(0, this.exploded) + 1.15;
      const maxY = floorY(NUM_FLOORS - 1, this.exploded) + 1.15;
      const midY = (minY + maxY) / 2;
      const amp = (maxY - minY) / 2;

      if (this.liftState.north && this.liftCabins.north) {
        this.liftCabins.north.position.y = midY + Math.sin(elapsed * 0.5) * amp;
      }
      if (this.liftState.south && this.liftCabins.south) {
        this.liftCabins.south.position.y = midY + Math.cos(elapsed * 0.44 + 0.7) * amp;
      }

      if (this.pathCurve && this.pathPulses.length > 0) {
        for (const p of this.pathPulses) {
          const u = (elapsed * 0.16 + p.offset) % 1;
          this.pathCurve.getPointAt(u, p.mesh.position);
        }
      }

      if (this.pulseMarkers.length > 0) {
        const s = 1 + Math.sin(elapsed * 4.2) * 0.16;
        for (const ring of this.pulseMarkers) {
          ring.scale.set(s, s, 1);
        }
      }
    }

    this.renderer.render(this.scene, this.camera);
  }
}
