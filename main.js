import * as THREE from "https://unpkg.com/three@0.165.0/build/three.module.js";

const SAVE_KEY = "boomLand3D_save_v1";

const app = document.getElementById("app");
const canvas = document.getElementById("gameCanvas");

const rotateOverlay = document.getElementById("rotateOverlay");
const menuOverlay = document.getElementById("menuOverlay");
const bulletGuideModal = document.getElementById("bulletGuideModal");
const pauseModal = document.getElementById("pauseModal");

const startBtn = document.getElementById("startBtn");
const continueBtn = document.getElementById("continueBtn");
const guideBtn = document.getElementById("guideBtn");
const clearSaveBtn = document.getElementById("clearSaveBtn");
const difficultySelect = document.getElementById("difficultySelect");

const levelText = document.getElementById("levelText");
const difficultyText = document.getElementById("difficultyText");
const goalText = document.getElementById("goalText");
const destroyText = document.getElementById("destroyText");
const ammoBar = document.getElementById("ammoBar");

const pauseBtn = document.getElementById("pauseBtn");
const resetBtn = document.getElementById("resetBtn");
const focusTurretBtn = document.getElementById("focusTurretBtn");
const focusTargetBtn = document.getElementById("focusTargetBtn");
const musicBtn = document.getElementById("musicBtn");
const sfxBtn = document.getElementById("sfxBtn");

const fireBtn = document.getElementById("fireBtn");
const bulletGuideBtn = document.getElementById("bulletGuideBtn");
const helpBtn = document.getElementById("helpBtn");

const closeGuideBtn = document.getElementById("closeGuideBtn");
const resumeBtn = document.getElementById("resumeBtn");
const pauseResetBtn = document.getElementById("pauseResetBtn");
const pauseGuideBtn = document.getElementById("pauseGuideBtn");
const backToMenuBtn = document.getElementById("backToMenuBtn");

const bulletGuideContent = document.getElementById("bulletGuideContent");
const messageToast = document.getElementById("messageToast");

const moveButtons = [...document.querySelectorAll("[data-move]")];

const GOAL_RATIO = 0.85;
const LEVEL_COUNT = 30;
const QUALITY = {
  shadowMapSize: 1024,
  particleLimit: 240
};

const difficulties = {
  easy: {
    label: "簡單",
    weakpointHint: "full",
    autoAim: true,
    ammoBonus: 1.4,
    hpScale: 0.8
  },
  normal: {
    label: "普通",
    weakpointHint: "soft",
    autoAim: false,
    ammoBonus: 1.0,
    hpScale: 1.0
  },
  hard: {
    label: "困難",
    weakpointHint: "none",
    autoAim: false,
    ammoBonus: 0.8,
    hpScale: 1.2
  }
};

const materialDefs = {
  concrete: {
    label: "混凝土",
    color: 0xbfc4ca,
    hp: 190,
    weakness: { pierce: 1.8, normal: 1.0, blast: 0.85, shock: 1.15 },
    debrisColor: 0xd8dde4
  },
  glass: {
    label: "玻璃",
    color: 0x9de4ff,
    hp: 72,
    weakness: { blast: 2.2, normal: 1.2, pierce: 1.6, shock: 1.3 },
    debrisColor: 0xe2fbff
  },
  stone: {
    label: "石頭",
    color: 0xa6a29d,
    hp: 200,
    weakness: { shock: 1.7, blast: 1.0, normal: 0.95, pierce: 1.1 },
    debrisColor: 0xc6c1b8
  },
  tile: {
    label: "磁磚",
    color: 0xd9d2c4,
    hp: 80,
    weakness: { blast: 1.7, normal: 1.2, pierce: 1.1, shock: 1.15 },
    debrisColor: 0xf0e5d4
  },
  brick: {
    label: "磚牆",
    color: 0xc66d54,
    hp: 120,
    weakness: { blast: 1.4, shock: 1.2, normal: 1.0, pierce: 1.1 },
    debrisColor: 0xe2a38f
  },
  wood: {
    label: "木材",
    color: 0x9a6c39,
    hp: 90,
    weakness: { blast: 1.35, normal: 1.1, pierce: 1.0, shock: 1.0 },
    debrisColor: 0xc28f57
  },
  roofTile: {
    label: "瓦片",
    color: 0x7a3e31,
    hp: 65,
    weakness: { blast: 2.0, normal: 1.25, pierce: 0.9, shock: 1.0 },
    debrisColor: 0xa55f4d
  },
  metal: {
    label: "金屬",
    color: 0x7f8b95,
    hp: 150,
    weakness: { pierce: 1.5, shock: 1.0, blast: 0.8, normal: 0.9 },
    debrisColor: 0xbfc8d1
  },
  rubble: {
    label: "瓦礫",
    color: 0x948a7f,
    hp: 48,
    weakness: { blast: 1.6, normal: 1.3, pierce: 1.1, shock: 1.1 },
    debrisColor: 0xb7aa9b
  }
};

const ammoDefs = {
  normal: {
    label: "普通彈",
    color: "#d7dde7",
    radius: 0.22,
    speed: 18,
    blastRadius: 1.2,
    baseDamage: 50,
    description: "初始泛用彈。適合測試弱點與清理脆弱表面。",
    goodAgainst: ["玻璃", "磁磚", "瓦片"],
    unlockLevel: 1
  },
  blast: {
    label: "爆裂彈",
    color: "#ff8ee8",
    radius: 0.25,
    speed: 16,
    blastRadius: 2.3,
    baseDamage: 78,
    description: "大範圍破壞，最適合表層脆弱材質。",
    goodAgainst: ["玻璃", "磁磚", "瓦片", "磚牆"],
    unlockLevel: 3
  },
  pierce: {
    label: "穿甲彈",
    color: "#85dfff",
    radius: 0.18,
    speed: 22,
    blastRadius: 0.9,
    baseDamage: 86,
    description: "集中穿透，適合混凝土、金屬節點與承重弱點。",
    goodAgainst: ["混凝土", "金屬"],
    unlockLevel: 6
  },
  shock: {
    label: "震波彈",
    color: "#9ce9ff",
    radius: 0.22,
    speed: 17,
    blastRadius: 1.6,
    baseDamage: 66,
    description: "對石造結構接縫、老舊建築弱點效果更佳。",
    goodAgainst: ["石頭", "磚牆"],
    unlockLevel: 9
  }
};

const difficultyRuleLabel = {
  full: "弱點直接提示",
  soft: "低配弱點提示",
  none: "無提示"
};

let renderer, scene, camera, clock;
let terrain;
let turret = null;
let projectiles = [];
let debrisParticles = [];
let buildings = [];
let weakpointMarkers = [];
let dragState = null;

let audioCtx = null;
let musicGain = null;
let sfxGain = null;
let musicStarted = false;
let musicTimers = [];

const state = {
  running: false,
  paused: false,
  level: 1,
  difficulty: "normal",
  selectedAmmo: "normal",
  destroyRatio: 0,
  totalHealth: 1,
  remainingHealth: 1,
  musicOn: true,
  sfxOn: true,
  unlockedAmmo: ["normal"],
  ammoLoadout: {},
  suggestedAmmo: [],
  lastSavedFocus: "turret",
  cameraMode: "free",
  moveIntent: { x: 0, z: 0 }
};

function defaultSave() {
  return {
    saveVersion: 1,
    unlockedLevels: { easy: 1, normal: 1, hard: 1 },
    bestProgress: { easy: 1, normal: 1, hard: 1 },
    unlockedAmmo: ["normal"],
    settings: {
      musicOn: true,
      sfxOn: true,
      difficulty: "normal"
    }
  };
}

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return defaultSave();
    const parsed = JSON.parse(raw);
    return {
      ...defaultSave(),
      ...parsed,
      settings: {
        ...defaultSave().settings,
        ...(parsed.settings || {})
      },
      unlockedLevels: {
        ...defaultSave().unlockedLevels,
        ...(parsed.unlockedLevels || {})
      },
      bestProgress: {
        ...defaultSave().bestProgress,
        ...(parsed.bestProgress || {})
      },
      unlockedAmmo: Array.isArray(parsed.unlockedAmmo) ? parsed.unlockedAmmo : ["normal"]
    };
  } catch {
    return defaultSave();
  }
}

let saveData = loadSave();

function persistSave() {
  localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
}

function clearSave() {
  saveData = defaultSave();
  persistSave();
  syncSettingsFromSave();
  showToast("已清除本機資料");
}

function syncSettingsFromSave() {
  state.musicOn = saveData.settings.musicOn;
  state.sfxOn = saveData.settings.sfxOn;
  state.difficulty = saveData.settings.difficulty;
  difficultySelect.value = state.difficulty;
  state.unlockedAmmo = [...saveData.unlockedAmmo];
  updateAudioButtonText();
}

function saveProgressOnWin() {
  const diff = state.difficulty;
  saveData.bestProgress[diff] = Math.max(saveData.bestProgress[diff], state.level + 1);
  saveData.unlockedLevels[diff] = Math.max(saveData.unlockedLevels[diff], Math.min(LEVEL_COUNT, state.level + 1));

  Object.entries(ammoDefs).forEach(([key, ammo]) => {
    if (state.level >= ammo.unlockLevel && !saveData.unlockedAmmo.includes(key)) {
      saveData.unlockedAmmo.push(key);
      showToast(`解鎖新子彈：${ammo.label}`);
    }
  });

  saveData.settings.difficulty = state.difficulty;
  persistSave();
  syncSettingsFromSave();
}

function initThree() {
  renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0xbfe7ff);
  scene.fog = new THREE.Fog(0xbfe7ff, 40, 120);

  camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 400);
  camera.position.set(0, 16, 24);

  clock = new THREE.Clock();

  const hemi = new THREE.HemisphereLight(0xeef8ff, 0x7ea26b, 1.1);
  scene.add(hemi);

  const dir = new THREE.DirectionalLight(0xffffff, 1.15);
  dir.position.set(24, 36, 18);
  dir.castShadow = true;
  dir.shadow.mapSize.set(QUALITY.shadowMapSize, QUALITY.shadowMapSize);
  dir.shadow.camera.left = -60;
  dir.shadow.camera.right = 60;
  dir.shadow.camera.top = 60;
  dir.shadow.camera.bottom = -60;
  scene.add(dir);

  const groundGeo = new THREE.PlaneGeometry(240, 240);
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0x88c76f,
    roughness: 0.95,
    metalness: 0.02
  });
  terrain = new THREE.Mesh(groundGeo, groundMat);
  terrain.rotation.x = -Math.PI / 2;
  terrain.receiveShadow = true;
  scene.add(terrain);

  addScenery();
  createTurret();
  setupGestureHandlers();
  syncSettingsFromSave();
  updateBulletGuide();
  updateHUD();
  animate();
}

function addScenery() {
  const roadMat = new THREE.MeshStandardMaterial({ color: 0x8f9196, roughness: 0.9 });
  const road = new THREE.Mesh(new THREE.BoxGeometry(160, 0.06, 18), roadMat);
  road.position.set(0, 0.03, 18);
  road.receiveShadow = true;
  scene.add(road);

  const stripeMat = new THREE.MeshStandardMaterial({ color: 0xf4d570, roughness: 0.8 });
  for (let i = -24; i <= 24; i += 8) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(2, 0.08, 0.4), stripeMat);
    stripe.position.set(i, 0.05, 18);
    scene.add(stripe);
  }
}

function createTurret() {
  const root = new THREE.Group();

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(1.1, 1.4, 0.8, 24),
    new THREE.MeshStandardMaterial({ color: 0x58657a, roughness: 0.65, metalness: 0.35 })
  );
  base.castShadow = true;
  base.receiveShadow = true;
  root.add(base);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.92, 20, 16),
    new THREE.MeshStandardMaterial({ color: 0x7487a5, roughness: 0.55, metalness: 0.3 })
  );
  dome.position.y = 0.7;
  dome.scale.y = 0.7;
  dome.castShadow = true;
  root.add(dome);

  const barrelPivot = new THREE.Group();
  barrelPivot.position.set(0, 0.95, 0);
  root.add(barrelPivot);

  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.17, 0.23, 2.8, 18),
    new THREE.MeshStandardMaterial({ color: 0x2b3f5e, roughness: 0.48, metalness: 0.45 })
  );
  barrel.rotation.z = Math.PI / 2;
  barrel.position.x = 1.25;
  barrel.castShadow = true;
  barrelPivot.add(barrel);

  root.position.set(-18, 0.4, 18);
  scene.add(root);

  turret = {
    root,
    barrelPivot,
    barrel,
    yaw: 0,
    pitch: 0.08
  };
}

function resetSceneDynamic() {
  projectiles.forEach(p => scene.remove(p.mesh));
  projectiles = [];

  debrisParticles.forEach(p => scene.remove(p.mesh));
  debrisParticles = [];

  buildings.forEach(b => scene.remove(b.group));
  buildings = [];

  weakpointMarkers.forEach(m => scene.remove(m));
  weakpointMarkers = [];
}

function createLevel(level, difficultyKey) {
  resetSceneDynamic();

  state.level = level;
  state.difficulty = difficultyKey;
  state.destroyRatio = 0;
  state.selectedAmmo = "normal";
  state.lastSavedFocus = "turret";
  state.cameraMode = "free";

  const diff = difficulties[difficultyKey];
  const levelData = makeLevelData(level);

  state.suggestedAmmo = levelData.suggestedAmmo;
  state.ammoLoadout = buildAmmoLoadout(levelData, diff);
  if (!state.ammoLoadout[state.selectedAmmo] || state.ammoLoadout[state.selectedAmmo] <= 0) {
    const nextAvailable = Object.keys(state.ammoLoadout).find(
      k => state.ammoLoadout[k] > 0 && state.unlockedAmmo.includes(k)
    );
    if (nextAvailable) state.selectedAmmo = nextAvailable;
  }

  buildLevelBuildings(levelData, diff);
  recalcDestroyRatio();
  updateHUD();
  updateAmmoBar();
  updateWeakpointVisibility();
  focusOnTurret(true);
}

function makeLevelData(level) {
  const templates = [
    "modernOffice",
    "castle",
    "fortress",
    "sanheyuan",
    "residentialTower",
    "arcadeHouse",
    "warehouse",
    "bellTower",
    "brickHall",
    "glassTower"
  ];

  const buildingCount = level <= 4 ? 1 : level <= 10 ? 2 : level <= 18 ? 3 : 4;
  const baseX = 12;
  const spacing = 12;
  const buildingTypes = [];

  for (let i = 0; i < buildingCount; i++) {
    buildingTypes.push(templates[(level + i) % templates.length]);
  }

  const fixedRule = level % 5 === 0;
  const ammoRule = fixedRule
    ? { mode: "fixed", fixedAmmo: level < 6 ? ["normal"] : level < 10 ? ["blast"] : ["pierce"] }
    : level % 3 === 0
      ? { mode: "choose_limited", allowed: level < 8 ? ["normal", "blast"] : ["normal", "blast", "pierce"] }
      : { mode: "free" };

  return {
    id: `level_${String(level).padStart(3, "0")}`,
    goal: GOAL_RATIO,
    buildingTypes,
    spacing,
    baseX,
    ammoRule,
    suggestedAmmo:
      level < 5 ? ["normal"] :
      level < 9 ? ["blast"] :
      level < 14 ? ["pierce"] :
      ["shock", "pierce"]
  };
}

function buildAmmoLoadout(levelData, diff) {
  const loadout = { normal: 0, blast: 0, pierce: 0, shock: 0 };

  const give = (ammo, count) => {
    if (!state.unlockedAmmo.includes(ammo)) return;
    loadout[ammo] += Math.max(0, Math.round(count * diff.ammoBonus));
  };

  if (levelData.ammoRule.mode === "fixed") {
    levelData.ammoRule.fixedAmmo.forEach(ammo => {
      give(ammo, ammo === "normal" ? 16 : 6);
    });
    return loadout;
  }

  if (levelData.ammoRule.mode === "choose_limited") {
    levelData.ammoRule.allowed.forEach(ammo => {
      give(ammo, ammo === "normal" ? 12 : 4);
    });
    return loadout;
  }

  give("normal", 16);
  give("blast", 5);
  give("pierce", 4);
  give("shock", 4);

  return loadout;
}

function buildLevelBuildings(levelData, diff) {
  let cursorX = 10;

  levelData.buildingTypes.forEach((type, index) => {
    const x = cursorX + index * levelData.spacing;
    const z = 0;
    const group = buildBuildingTemplate(type, state.level, diff, x, z);
    buildings.push(group);
    scene.add(group.group);
  });
}

function buildBuildingTemplate(type, level, diff, x, z) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const building = {
    type,
    group,
    chunks: [],
    weakpoints: [],
    destroyed: false
  };

  const heightBoost = Math.floor(level / 5);

  switch (type) {
    case "castle":
      createCastle(building, 6 + heightBoost, 10, "stone");
      break;
    case "fortress":
      createFortress(building, 5 + Math.floor(heightBoost / 2), 12, "stone");
      break;
    case "modernOffice":
      createModernOffice(building, 8 + heightBoost, 5, ["concrete", "glass"]);
      break;
    case "sanheyuan":
      createSanheyuan(building);
      break;
    case "residentialTower":
      createResidentialTower(building, 9 + heightBoost);
      break;
    case "arcadeHouse":
      createArcadeHouse(building, 6 + Math.floor(heightBoost / 2));
      break;
    case "warehouse":
      createWarehouse(building);
      break;
    case "bellTower":
      createBellTower(building, 7 + heightBoost);
      break;
    case "brickHall":
      createBrickHall(building, 6 + Math.floor(heightBoost / 2));
      break;
    case "glassTower":
      createGlassTower(building, 9 + heightBoost);
      break;
    default:
      createModernOffice(building, 8, 5, ["concrete", "glass"]);
      break;
  }

  building.chunks.forEach(chunk => {
    chunk.hp *= diff.hpScale;
    chunk.maxHp = chunk.hp;
  });

  return building;
}

function createChunk(building, {
  x, y, z, w, h, d,
  material = "concrete",
  weakpoint = false
}) {
  const matDef = materialDefs[material];
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({
      color: matDef.color,
      roughness: material === "glass" ? 0.15 : 0.8,
      metalness: material === "metal" ? 0.55 : material === "glass" ? 0.05 : 0.1,
      transparent: material === "glass",
      opacity: material === "glass" ? 0.72 : 1
    })
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  building.group.add(mesh);

  const hp = matDef.hp;
  const chunk = {
    mesh,
    material,
    weakpoint,
    hp,
    maxHp: hp,
    destroyed: false,
    voxelized: false
  };

  building.chunks.push(chunk);

  if (weakpoint) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(Math.max(w, d) * 0.35, 0.06, 12, 24),
      new THREE.MeshBasicMaterial({ color: 0xffd866 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.copy(mesh.position);
    ring.position.y += h * 0.6;
    ring.visible = false;
    building.group.add(ring);
    chunk.marker = ring;
    weakpointMarkers.push(ring);
    building.weakpoints.push(chunk);
  }

  return chunk;
}

/* 建築模板 */
function createModernOffice(building, floors, widthUnits, materials) {
  const w = widthUnits;
  const d = 4;

  for (let f = 0; f < floors; f++) {
    for (let i = 0; i < w; i++) {
      const edge = i === 0 || i === w - 1;
      createChunk(building, {
        x: i - (w - 1) / 2,
        y: 0.6 + f * 1.2,
        z: -d / 2,
        w: 0.95,
        h: 1.1,
        d: 0.9,
        material: edge ? materials[0] : materials[1],
        weakpoint: f < 2 && (i === 1 || i === w - 2)
      });

      createChunk(building, {
        x: i - (w - 1) / 2,
        y: 0.6 + f * 1.2,
        z: d / 2,
        w: 0.95,
        h: 1.1,
        d: 0.9,
        material: edge ? materials[0] : materials[1],
        weakpoint: f < 2 && (i === 1 || i === w - 2)
      });
    }
  }
}

function createCastle(building, height, width, material) {
  for (let i = 0; i < width; i++) {
    for (let h = 0; h < height; h++) {
      createChunk(building, {
        x: i - (width - 1) / 2,
        y: 0.6 + h * 1.2,
        z: -3,
        w: 0.95, h: 1.1, d: 0.95,
        material,
        weakpoint: h < 2 && (i === 2 || i === width - 3)
      });
    }
  }

  for (let t of [-width / 2 + 0.5, width / 2 - 0.5]) {
    for (let h = 0; h < height + 2; h++) {
      for (let dz = -1; dz <= 1; dz++) {
        createChunk(building, {
          x: t,
          y: 0.6 + h * 1.2,
          z: dz,
          w: 0.95, h: 1.1, d: 0.95,
          material: "stone",
          weakpoint: h < 2 && dz === 0
        });
      }
    }
  }

  createChunk(building, {
    x: 0, y: 0.7, z: -3,
    w: 2.2, h: 1.4, d: 1,
    material: "wood",
    weakpoint: true
  });
}

function createFortress(building, height, width, material) {
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < width; i++) {
      for (let h = 0; h < height; h++) {
        createChunk(building, {
          x: i - (width - 1) / 2,
          y: 0.6 + h * 1.2,
          z: row === 0 ? -2 : 2,
          w: 0.95, h: 1.1, d: 0.95,
          material,
          weakpoint: h < 2 && i === Math.floor(width / 2)
        });
      }
    }
  }
}

function createSanheyuan(building) {
  // 主體
  for (let i = -3; i <= 3; i++) {
    for (let h = 0; h < 3; h++) {
      createChunk(building, {
        x: i,
        y: 0.6 + h * 1.15,
        z: -3,
        w: 0.95, h: 1.0, d: 0.95,
        material: "brick",
        weakpoint: h === 0 && (i === -2 || i === 2)
      });
    }
  }

  // 側翼
  for (let wing of [-5, 5]) {
    for (let i = -1; i <= 1; i++) {
      for (let h = 0; h < 3; h++) {
        createChunk(building, {
          x: wing,
          y: 0.6 + h * 1.15,
          z: i,
          w: 0.95, h: 1.0, d: 0.95,
          material: "brick",
          weakpoint: h === 0 && i === 0
        });
      }
    }
  }

  // 屋頂瓦片
  for (let i = -3; i <= 3; i++) {
    createChunk(building, {
      x: i,
      y: 4.0,
      z: -3,
      w: 0.95, h: 0.4, d: 1.1,
      material: "roofTile"
    });
  }
}

function createResidentialTower(building, floors) {
  createModernOffice(building, floors, 4, ["brick", "tile"]);
}

function createArcadeHouse(building, floors) {
  for (let i = -2; i <= 2; i++) {
    for (let h = 0; h < floors; h++) {
      createChunk(building, {
        x: i,
        y: 0.6 + h * 1.15,
        z: -2,
        w: 0.95, h: 1.0, d: 0.95,
        material: h === 0 ? "concrete" : "tile",
        weakpoint: h === 0 && (i === -1 || i === 1)
      });
    }
  }
}

function createWarehouse(building) {
  for (let i = -4; i <= 4; i++) {
    for (let h = 0; h < 3; h++) {
      createChunk(building, {
        x: i,
        y: 0.6 + h * 1.15,
        z: -2,
        w: 0.95, h: 1.0, d: 0.95,
        material: h === 2 ? "metal" : "concrete",
        weakpoint: h === 0 && (i === -2 || i === 2)
      });
    }
  }
}

function createBellTower(building, floors) {
  for (let dz = -1; dz <= 1; dz++) {
    for (let h = 0; h < floors; h++) {
      createChunk(building, {
        x: 0,
        y: 0.6 + h * 1.2,
        z: dz,
        w: 0.95, h: 1.05, d: 0.95,
        material: "stone",
        weakpoint: h < 2 && dz === 0
      });
    }
  }
}

function createBrickHall(building, floors) {
  for (let i = -3; i <= 3; i++) {
    for (let h = 0; h < floors; h++) {
      createChunk(building, {
        x: i,
        y: 0.6 + h * 1.15,
        z: -2,
        w: 0.95, h: 1.0, d: 0.95,
        material: "brick",
        weakpoint: h < 2 && (i === -2 || i === 2)
      });
    }
  }
}

function createGlassTower(building, floors) {
  createModernOffice(building, floors, 4, ["metal", "glass"]);
}

function recalcDestroyRatio() {
  let total = 0;
  let remain = 0;

  buildings.forEach(building => {
    building.chunks.forEach(chunk => {
      total += chunk.maxHp;
      remain += Math.max(chunk.hp, 0);
    });
  });

  state.totalHealth = Math.max(1, total);
  state.remainingHealth = Math.max(0, remain);
  state.destroyRatio = 1 - state.remainingHealth / state.totalHealth;
  destroyText.textContent = `${Math.round(state.destroyRatio * 100)}%`;
}

function getCurrentDifficulty() {
  return difficulties[state.difficulty];
}

function updateWeakpointVisibility() {
  const mode = getCurrentDifficulty().weakpointHint;
  buildings.forEach(building => {
    building.weakpoints.forEach(chunk => {
      if (!chunk.marker) return;
      chunk.marker.visible = false;
      if (mode === "full") {
        chunk.marker.visible = !chunk.destroyed;
      }
      if (mode === "soft" && !chunk.destroyed) {
        chunk.marker.material.color.setHex(0xffe89a);
        chunk.marker.material.opacity = 0.35;
        chunk.marker.material.transparent = true;
        chunk.marker.visible = true;
      }
    });
  });

  if (mode === "soft") {
    weakpointMarkers.forEach(m => {
      m.scale.setScalar(0.8);
    });
  } else {
    weakpointMarkers.forEach(m => {
      m.scale.setScalar(1.0);
    });
  }
}

function updateHUD() {
  levelText.textContent = `${state.level}/${LEVEL_COUNT}`;
  difficultyText.textContent = difficulties[state.difficulty].label;
  goalText.textContent = `${Math.round(GOAL_RATIO * 100)}%`;
  destroyText.textContent = `${Math.round(state.destroyRatio * 100)}%`;
  updateAudioButtonText();
}

function updateAudioButtonText() {
  musicBtn.textContent = `音樂：${state.musicOn ? "開" : "關"}`;
  sfxBtn.textContent = `音效：${state.sfxOn ? "開" : "關"}`;
}

function updateAmmoBar() {
  ammoBar.innerHTML = "";

  Object.entries(ammoDefs).forEach(([key, def]) => {
    const card = document.createElement("button");
    card.className = "ammo-card";
    if (!state.unlockedAmmo.includes(key)) card.classList.add("locked");
    if (state.selectedAmmo === key) card.classList.add("active");

    const count = state.ammoLoadout[key] ?? 0;
    const locked = !state.unlockedAmmo.includes(key);

    card.innerHTML = `
      <div class="name">${def.label}</div>
      <div class="count">${locked ? "未解鎖" : `剩餘 ${count}`}</div>
    `;

    card.disabled = locked || count <= 0;
    card.addEventListener("click", () => {
      if (locked || count <= 0) return;
      state.selectedAmmo = key;
      updateAmmoBar();
      showToast(`切換：${def.label}`);
    });

    ammoBar.appendChild(card);
  });
}

function updateBulletGuide() {
  bulletGuideContent.innerHTML = `
    <p>難度說明：${difficultyRuleLabel[getCurrentDifficulty().weakpointHint]} / ${
      getCurrentDifficulty().autoAim ? "有自動瞄準" : "無自動瞄準"
    }</p>
    ${Object.entries(ammoDefs).map(([key, def]) => `
      <div class="guide-item">
        <h3>${def.label}</h3>
        <p>${def.description}</p>
        <p>推薦對付：${def.goodAgainst.join("、")}</p>
        <p>解鎖關卡：${def.unlockLevel}</p>
        <p>目前狀態：${state.unlockedAmmo.includes(key) ? "已解鎖" : "未解鎖"}</p>
      </div>
    `).join("")}
  `;
}

function setupGestureHandlers() {
  let touchStartDist = 0;
  let cameraTarget = new THREE.Vector3(0, 5, 0);
  let cameraDistance = 28;
  let yaw = 0;
  let pitch = 0.42;

  function applyCamera() {
    const x = cameraTarget.x + Math.sin(yaw) * Math.cos(pitch) * cameraDistance;
    const y = cameraTarget.y + Math.sin(pitch) * cameraDistance;
    const z = cameraTarget.z + Math.cos(yaw) * Math.cos(pitch) * cameraDistance;
    camera.position.set(x, y, z);
    camera.lookAt(cameraTarget);
  }

  applyCamera();

  function setTargetTo(vec3, instant = false) {
    if (instant) {
      cameraTarget.copy(vec3);
      applyCamera();
    } else {
      cameraTarget.lerp(vec3, 0.3);
      applyCamera();
    }
  }

  focusOnTurret = function(instant = false) {
    if (!turret) return;
    state.lastSavedFocus = "turret";
    const t = turret.root.position.clone();
    t.y = 5;
    setTargetTo(t, instant);
  };

  focusOnBuildings = function() {
    if (!buildings.length) return;
    state.lastSavedFocus = "target";
    const box = new THREE.Box3();
    buildings.forEach(b => box.expandByObject(b.group));
    const center = box.getCenter(new THREE.Vector3());
    center.y += 4;
    setTargetTo(center, false);
  };

  canvas.addEventListener("pointerdown", (e) => {
    if (!state.running || state.paused) return;
    dragState = {
      x: e.clientX,
      y: e.clientY,
      active: true
    };
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!dragState?.active) return;

    const dx = e.clientX - dragState.x;
    const dy = e.clientY - dragState.y;
    dragState.x = e.clientX;
    dragState.y = e.clientY;

    yaw -= dx * 0.003;
    pitch = THREE.MathUtils.clamp(pitch + dy * 0.002, 0.18, 1.0);
    applyCamera();
  });

  window.addEventListener("pointerup", () => {
    dragState = null;
  });

  canvas.addEventListener("touchstart", (e) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      touchStartDist = Math.hypot(dx, dy);
    }
  }, { passive: false });

  canvas.addEventListener("touchmove", (e) => {
    if (e.touches.length === 2) {
      e.preventDefault();
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const delta = dist - touchStartDist;
      touchStartDist = dist;
      cameraDistance = THREE.MathUtils.clamp(cameraDistance - delta * 0.03, 10, 70);
      applyCamera();
    }
  }, { passive: false });

  window.addEventListener("resize", () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    updateOrientationGate();
  });

  updateCameraController = function(dt) {
    if (!turret) return;

    const moveSpeed = 10 * dt;
    turret.root.position.x += state.moveIntent.x * moveSpeed;
    turret.root.position.z += state.moveIntent.z * moveSpeed;

    turret.root.position.x = THREE.MathUtils.clamp(turret.root.position.x, -28, 6);
    turret.root.position.z = THREE.MathUtils.clamp(turret.root.position.z, 8, 28);

    turret.root.rotation.y = turret.yaw;
    turret.barrelPivot.rotation.z = THREE.MathUtils.clamp(turret.pitch, -0.2, 0.65);

    if (state.lastSavedFocus === "turret" && state.running && !state.paused) {
      const t = turret.root.position.clone();
      t.y = 5;
      cameraTarget.lerp(t, 0.03);
      applyCamera();
    }
  };
}

let focusOnTurret = () => {};
let focusOnBuildings = () => {};
let updateCameraController = () => {};

function updateOrientationGate() {
  const landscape = window.innerWidth > window.innerHeight;
  rotateOverlay.classList.toggle("visible", !landscape);
}

function raycastAimTarget() {
  if (!turret) return null;

  const start = turret.barrel.getWorldPosition(new THREE.Vector3());
  const dir = new THREE.Vector3(1, 0, 0);
  dir.applyQuaternion(turret.barrel.getWorldQuaternion(new THREE.Quaternion())).normalize();

  if (getCurrentDifficulty().autoAim) {
    let best = null;
    let bestDist = Infinity;

    buildings.forEach(building => {
      building.chunks.forEach(chunk => {
        if (chunk.destroyed) return;
        const toChunk = chunk.mesh.getWorldPosition(new THREE.Vector3()).sub(start);
        const dist = toChunk.length();
        toChunk.normalize();
        const dot = dir.dot(toChunk);
        if (dot > 0.93 && dist < bestDist) {
          bestDist = dist;
          best = chunk;
        }
      });
    });

    if (best) {
      const targetPos = best.mesh.getWorldPosition(new THREE.Vector3());
      dir.copy(targetPos.sub(start).normalize());
    }
  }

  return { start, dir };
}

function fireCurrentAmmo() {
  if (!state.running || state.paused) return;
  const ammo = state.selectedAmmo;
  if (!state.ammoLoadout[ammo] || state.ammoLoadout[ammo] <= 0) {
    showToast("該彈種已用盡");
    return;
  }

  const aim = raycastAimTarget();
  if (!aim) return;

  state.ammoLoadout[ammo] -= 1;
  updateAmmoBar();

  const def = ammoDefs[ammo];
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(def.radius, 12, 12),
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(def.color).getHex(),
      emissive: new THREE.Color(def.color).getHex(),
      emissiveIntensity: 0.22,
      roughness: 0.4,
      metalness: 0.2
    })
  );
  mesh.castShadow = true;
  mesh.position.copy(aim.start);
  scene.add(mesh);

  projectiles.push({
    mesh,
    ammo,
    velocity: aim.dir.multiplyScalar(def.speed),
    life: 3
  });

  playShootSfx(ammo);
}

function hitBuilding(projectile, building, chunk) {
  const ammo = ammoDefs[projectile.ammo];
  const mat = materialDefs[chunk.material];
  const mult = mat.weakness[projectile.ammo] || 1;
  const weakpointBonus = chunk.weakpoint ? 2.4 : 1.0;
  const damage = ammo.baseDamage * mult * weakpointBonus;

  chunk.hp -= damage;

  const impactPos = chunk.mesh.getWorldPosition(new THREE.Vector3());
  spawnImpactEffect(impactPos, chunk.material, ammo.blastRadius);
  playHitSfx(chunk.material, projectile.ammo);

  if (chunk.hp <= 0 && !chunk.destroyed) {
    destroyChunk(building, chunk);
  }

  recalcDestroyRatio();

  if (state.destroyRatio >= GOAL_RATIO) {
    handleLevelClear();
  }
}

function destroyChunk(building, chunk) {
  chunk.destroyed = true;
  if (chunk.marker) chunk.marker.visible = false;

  // 顆粒化瓦解：由下往上優先
  const pos = chunk.mesh.position.clone();
  const matDef = materialDefs[chunk.material];
  scene.remove(chunk.mesh);

  const pieces = 4 + Math.floor(Math.random() * 4);
  for (let i = 0; i < pieces && debrisParticles.length < QUALITY.particleLimit; i++) {
    const piece = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.24, 0.24),
      new THREE.MeshStandardMaterial({
        color: matDef.debrisColor,
        roughness: 0.92
      })
    );
    piece.position.copy(building.group.localToWorld(pos.clone()));
    piece.position.x += (Math.random() - 0.5) * 0.4;
    piece.position.y += (Math.random() - 0.5) * 0.4;
    piece.position.z += (Math.random() - 0.5) * 0.4;
    piece.castShadow = true;
    scene.add(piece);

    debrisParticles.push({
      mesh: piece,
      velocity: new THREE.Vector3(
        (Math.random() - 0.5) * 4,
        2 + Math.random() * 4,
        (Math.random() - 0.5) * 4
      ),
      life: 1.2
    });
  }

  // 由下往上逐步瓦解
  const lowerChunks = building.chunks.filter(other =>
    !other.destroyed &&
    other.mesh.position.y < pos.y + 1.0 &&
    other.mesh.position.distanceTo(pos) < 2.2
  );

  lowerChunks.forEach(other => {
    if (other !== chunk) {
      other.hp -= 20;
      if (other.hp <= 0 && !other.destroyed) {
        destroyChunk(building, other);
      }
    }
  });
}

function spawnImpactEffect(pos, materialKey, radius) {
  const color = materialDefs[materialKey].debrisColor;
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.12, radius, 18),
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.8,
      side: THREE.DoubleSide
    })
  );
  ring.position.copy(pos);
  ring.lookAt(camera.position);
  scene.add(ring);

  debrisParticles.push({
    mesh: ring,
    velocity: new THREE.Vector3(0, 0, 0),
    life: 0.25,
    isRing: true
  });
}

function updateProjectiles(dt) {
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i];
    p.life -= dt;
    p.mesh.position.addScaledVector(p.velocity, dt);

    if (p.life <= 0) {
      scene.remove(p.mesh);
      projectiles.splice(i, 1);
      continue;
    }

    let hit = false;
    for (const building of buildings) {
      for (const chunk of building.chunks) {
        if (chunk.destroyed) continue;
        const wp = chunk.mesh.getWorldPosition(new THREE.Vector3());
        const hitDist = p.mesh.position.distanceTo(wp);
        if (hitDist < 0.65) {
          hitBuilding(p, building, chunk);
          scene.remove(p.mesh);
          projectiles.splice(i, 1);
          hit = true;
          break;
        }
      }
      if (hit) break;
    }

    if (hit) continue;

    if (p.mesh.position.y < 0) {
      spawnImpactEffect(p.mesh.position.clone(), "rubble", ammoDefs[p.ammo].blastRadius * 0.5);
      scene.remove(p.mesh);
      projectiles.splice(i, 1);
    }
  }
}

function updateDebris(dt) {
  for (let i = debrisParticles.length - 1; i >= 0; i--) {
    const p = debrisParticles[i];
    p.life -= dt;

    if (!p.isRing) {
      p.velocity.y -= 9.8 * dt;
      p.mesh.position.addScaledVector(p.velocity, dt);
      p.mesh.rotation.x += dt * 4;
      p.mesh.rotation.y += dt * 5;
    } else {
      p.mesh.scale.multiplyScalar(1 + dt * 4);
      p.mesh.material.opacity = Math.max(0, p.life * 3);
    }

    if (p.life <= 0) {
      scene.remove(p.mesh);
      debrisParticles.splice(i, 1);
    }
  }
}

function moveTurretYaw(delta) {
  if (!turret) return;
  turret.yaw += delta;
}

function moveTurretPitch(delta) {
  if (!turret) return;
  turret.pitch = THREE.MathUtils.clamp(turret.pitch + delta, -0.1, 0.65);
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.033);

  if (state.running && !state.paused) {
    updateCameraController(dt);
    updateProjectiles(dt);
    updateDebris(dt);
  }

  renderer.render(scene, camera);
}

function handleLevelClear() {
  state.running = false;
  saveProgressOnWin();

  if (state.level >= LEVEL_COUNT) {
    menuOverlay.classList.add("visible");
    showToast("全部通關！");
    return;
  }

  showToast("過關！");
  setTimeout(() => {
    createLevel(state.level + 1, state.difficulty);
    state.running = true;
  }, 900);
}

function openGuide() {
  updateBulletGuide();
  bulletGuideModal.classList.remove("hidden");
}

function closeGuide() {
  bulletGuideModal.classList.add("hidden");
}

function openPause() {
  state.paused = true;
  pauseModal.classList.remove("hidden");
}

function closePause() {
  state.paused = false;
  pauseModal.classList.add("hidden");
}

function startGame({ continueMode = false } = {}) {
  ensureAudioStarted();

  const diff = difficultySelect.value || state.difficulty || "normal";
  state.difficulty = diff;
  saveData.settings.difficulty = diff;
  persistSave();

  const targetLevel = continueMode
    ? Math.max(1, Math.min(LEVEL_COUNT, saveData.unlockedLevels[diff] || 1))
    : 1;

  menuOverlay.classList.remove("visible");
  createLevel(targetLevel, diff);
  state.running = true;
  state.paused = false;
}

function resetLevel() {
  if (!confirm("是否重置本關？")) return;
  createLevel(state.level, state.difficulty);
  state.running = true;
  state.paused = false;
}

function showToast(text) {
  messageToast.textContent = text;
  messageToast.classList.add("show");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    messageToast.classList.remove("show");
  }, 1800);
}

/* 音效 / BGM */
function ensureAudioStarted() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    musicGain = audioCtx.createGain();
    sfxGain = audioCtx.createGain();
    musicGain.connect(audioCtx.destination);
    sfxGain.connect(audioCtx.destination);
  }

  if (audioCtx.state === "suspended") audioCtx.resume();

  musicGain.gain.value = state.musicOn ? 0.12 : 0;
  sfxGain.gain.value = state.sfxOn ? 0.18 : 0;

  if (!musicStarted) {
    startMusic();
    musicStarted = true;
  }
}

function startMusic() {
  stopMusic();
  if (!audioCtx) return;

  const tempo = 108;
  const beat = 60 / tempo;
  const start = audioCtx.currentTime + 0.05;
  const notes = [261.63, 293.66, 329.63, 392.0, 349.23, 329.63, 293.66, 261.63];

  for (let bar = 0; bar < 16; bar++) {
    const root = notes[bar % notes.length];
    const t = start + bar * beat * 2;
    scheduleTone(root, t, beat * 1.6, "triangle", 0.08);
    scheduleTone(root * 2, t + beat * 0.25, beat * 0.22, "sine", 0.05);
    scheduleTone(root * 1.5, t + beat * 0.9, beat * 0.22, "sine", 0.045);
    scheduleKick(t, 0.05, 0.18);
    scheduleKick(t + beat, 0.04, 0.14);
  }

  const duration = beat * 2 * 16;
  const timer = setTimeout(() => {
    if (state.musicOn) startMusic();
  }, duration * 1000 - 100);
  musicTimers.push(timer);
}

function stopMusic() {
  musicTimers.forEach(t => clearTimeout(t));
  musicTimers = [];
}

function scheduleTone(freq, time, duration, type, volume) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, time);

  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.linearRampToValueAtTime(volume, time + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

  osc.connect(gain);
  gain.connect(musicGain);
  osc.start(time);
  osc.stop(time + duration + 0.05);
}

function scheduleKick(time, duration, volume) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(110, time);
  osc.frequency.exponentialRampToValueAtTime(42, time + duration);

  gain.gain.setValueAtTime(volume, time);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

  osc.connect(gain);
  gain.connect(musicGain);
  osc.start(time);
  osc.stop(time + duration + 0.02);
}

function oneShot(freq, duration, type, volume, output) {
  if (!audioCtx || !state.sfxOn) return;
  const time = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, time);
  osc.frequency.exponentialRampToValueAtTime(Math.max(35, freq * 0.7), time + duration);

  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.linearRampToValueAtTime(volume, time + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

  osc.connect(gain);
  gain.connect(output || sfxGain);
  osc.start(time);
  osc.stop(time + duration + 0.02);
}

function playShootSfx(ammo) {
  if (!state.sfxOn) return;
  const map = {
    normal: [140, "triangle", 0.11],
    blast: [170, "sawtooth", 0.12],
    pierce: [260, "square", 0.09],
    shock: [210, "sine", 0.09]
  };
  const [f, t, v] = map[ammo] || [150, "triangle", 0.1];
  oneShot(f, 0.1, t, v);
}

function playHitSfx(material, ammo) {
  if (!state.sfxOn) return;
  const matBase = {
    concrete: 160,
    glass: 520,
    stone: 180,
    tile: 340,
    brick: 220,
    wood: 190,
    roofTile: 300,
    metal: 260,
    rubble: 200
  }[material] || 220;

  const mod = {
    normal: 1,
    blast: 0.82,
    pierce: 1.2,
    shock: 0.9
  }[ammo] || 1;

  oneShot(matBase * mod, 0.08, material === "metal" ? "square" : "triangle", 0.08);
}

/* 事件 */
startBtn.addEventListener("click", () => startGame({ continueMode: false }));
continueBtn.addEventListener("click", () => startGame({ continueMode: true }));
guideBtn.addEventListener("click", openGuide);
bulletGuideBtn.addEventListener("click", openGuide);
closeGuideBtn.addEventListener("click", closeGuide);
pauseGuideBtn.addEventListener("click", openGuide);

clearSaveBtn.addEventListener("click", () => {
  if (!confirm("是否清除本機所有進度？")) return;
  clearSave();
});

pauseBtn.addEventListener("click", openPause);
resumeBtn.addEventListener("click", closePause);
backToMenuBtn.addEventListener("click", () => {
  closePause();
  state.running = false;
  menuOverlay.classList.add("visible");
});

resetBtn.addEventListener("click", resetLevel);
pauseResetBtn.addEventListener("click", resetLevel);

focusTurretBtn.addEventListener("click", () => focusOnTurret(false));
focusTargetBtn.addEventListener("click", () => focusOnBuildings());

musicBtn.addEventListener("click", () => {
  ensureAudioStarted();
  state.musicOn = !state.musicOn;
  saveData.settings.musicOn = state.musicOn;
  persistSave();
  updateAudioButtonText();
  if (musicGain) musicGain.gain.value = state.musicOn ? 0.12 : 0;
  if (state.musicOn && musicStarted === false) {
    startMusic();
    musicStarted = true;
  }
});

sfxBtn.addEventListener("click", () => {
  ensureAudioStarted();
  state.sfxOn = !state.sfxOn;
  saveData.settings.sfxOn = state.sfxOn;
  persistSave();
  updateAudioButtonText();
  if (sfxGain) sfxGain.gain.value = state.sfxOn ? 0.18 : 0;
});

fireBtn.addEventListener("click", fireCurrentAmmo);

helpBtn.addEventListener("click", () => {
  showToast("拖曳畫面平移視角，雙指縮放；左下控制炮台移動。");
});

moveButtons.forEach(btn => {
  const move = btn.dataset.move;
  const apply = (active) => {
    if (!active) {
      if (move === "up" || move === "down") state.moveIntent.z = 0;
      if (move === "left" || move === "right") state.moveIntent.x = 0;
      return;
    }
    if (move === "up") state.moveIntent.z = -1;
    if (move === "down") state.moveIntent.z = 1;
    if (move === "left") state.moveIntent.x = -1;
    if (move === "right") state.moveIntent.x = 1;
  };

  btn.addEventListener("pointerdown", () => apply(true));
  btn.addEventListener("pointerup", () => apply(false));
  btn.addEventListener("pointerleave", () => apply(false));
  btn.addEventListener("pointercancel", () => apply(false));
});

window.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") state.moveIntent.x = -1;
  if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") state.moveIntent.x = 1;
  if (e.key === "ArrowUp" || e.key.toLowerCase() === "w") state.moveIntent.z = -1;
  if (e.key === "ArrowDown" || e.key.toLowerCase() === "s") state.moveIntent.z = 1;
  if (e.key === "q") moveTurretYaw(0.08);
  if (e.key === "e") moveTurretYaw(-0.08);
  if (e.key === "r") moveTurretPitch(0.04);
  if (e.key === "f") moveTurretPitch(-0.04);
  if (e.key === " ") {
    e.preventDefault();
    fireCurrentAmmo();
  }
});

window.addEventListener("keyup", (e) => {
  if (["ArrowLeft", "ArrowRight", "a", "d", "A", "D"].includes(e.key)) state.moveIntent.x = 0;
  if (["ArrowUp", "ArrowDown", "w", "s", "W", "S"].includes(e.key)) state.moveIntent.z = 0;
});

difficultySelect.addEventListener("change", () => {
  state.difficulty = difficultySelect.value;
  saveData.settings.difficulty = state.difficulty;
  persistSave();
  updateHUD();
  updateBulletGuide();
});

updateOrientationGate();
syncSettingsFromSave();
initThree();
