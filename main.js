(function () {
  "use strict";

  const SAVE_KEY = "boomLand3D_save_v4";
  const LEVEL_COUNT = 30;
  const GOAL_RATIO = 0.85;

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
  const resetCameraBtn = document.getElementById("resetCameraBtn");
  const zoomInBtn = document.getElementById("zoomInBtn");
  const zoomOutBtn = document.getElementById("zoomOutBtn");
  const musicBtn = document.getElementById("musicBtn");
  const sfxBtn = document.getElementById("sfxBtn");

  const bulletGuideBtn = document.getElementById("bulletGuideBtn");
  const helpBtn = document.getElementById("helpBtn");
  const closeGuideBtn = document.getElementById("closeGuideBtn");
  const resumeBtn = document.getElementById("resumeBtn");
  const pauseResetBtn = document.getElementById("pauseResetBtn");
  const pauseGuideBtn = document.getElementById("pauseGuideBtn");
  const backToMenuBtn = document.getElementById("backToMenuBtn");

  const bulletGuideContent = document.getElementById("bulletGuideContent");
  const messageToast = document.getElementById("messageToast");

  const joystickWrap = document.getElementById("joystickWrap");
  const joystickKnob = document.getElementById("joystickKnob");
  const aimPad = document.getElementById("aimPad");
  const aimReticle = document.getElementById("aimReticle");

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
    concrete: { label: "混凝土", color: 0xc5c9cf, hp: 220, weakness: { pierce: 1.9, normal: 0.95, blast: 0.8, shock: 1.1 }, debrisColor: 0xdfe3ea },
    glass: { label: "玻璃", color: 0x9fe9ff, hp: 78, weakness: { blast: 2.3, normal: 1.2, pierce: 1.7, shock: 1.2 }, debrisColor: 0xe4fbff },
    stone: { label: "石頭", color: 0xa59f98, hp: 240, weakness: { shock: 1.8, blast: 1.0, normal: 0.9, pierce: 1.1 }, debrisColor: 0xc3bcb4 },
    brick: { label: "磚牆", color: 0xc56a51, hp: 140, weakness: { blast: 1.45, shock: 1.2, normal: 1.0, pierce: 1.1 }, debrisColor: 0xe0a08f },
    wood: { label: "木材", color: 0x966636, hp: 90, weakness: { blast: 1.4, normal: 1.1, pierce: 1.0, shock: 1.0 }, debrisColor: 0xc88f56 },
    roofTile: { label: "瓦片", color: 0x7a3e31, hp: 72, weakness: { blast: 2.0, normal: 1.25, pierce: 0.9, shock: 1.0 }, debrisColor: 0xa65c4b },
    metal: { label: "金屬", color: 0x7f8a95, hp: 165, weakness: { pierce: 1.5, shock: 1.0, blast: 0.8, normal: 0.9 }, debrisColor: 0xc3cbd4 }
  };

  const ammoDefs = {
    normal: {
      label: "普通彈",
      color: "#d7dde7",
      radius: 0.24,
      blastRadius: 1.2,
      baseDamage: 52,
      description: "泛用，適合先試探表面與脆弱區。",
      goodAgainst: ["玻璃", "瓦片"],
      unlockLevel: 1
    },
    blast: {
      label: "爆裂彈",
      color: "#ff90ea",
      radius: 0.28,
      blastRadius: 2.4,
      baseDamage: 82,
      description: "大範圍表層破壞，打玻璃與瓦片最有效。",
      goodAgainst: ["玻璃", "瓦片", "磚牆"],
      unlockLevel: 3
    },
    pierce: {
      label: "穿甲彈",
      color: "#85dfff",
      radius: 0.2,
      blastRadius: 1.0,
      baseDamage: 92,
      description: "集中穿透，適合混凝土、金屬與承重節點。",
      goodAgainst: ["混凝土", "金屬"],
      unlockLevel: 6
    },
    shock: {
      label: "震波彈",
      color: "#9ce9ff",
      radius: 0.24,
      blastRadius: 1.6,
      baseDamage: 72,
      description: "對石造建築接縫與老建築弱點特別有效。",
      goodAgainst: ["石頭", "磚牆"],
      unlockLevel: 9
    }
  };

  let renderer = null;
  let scene = null;
  let camera = null;
  let clock = null;
  let turret = null;
  let buildings = [];
  let weakpointMarkers = [];
  let projectiles = [];
  let debrisParticles = [];
  let targetBuildingCenter = new THREE.Vector3(16, 6, 0);

  let audioCtx = null;
  let musicGain = null;
  let sfxGain = null;
  let musicLoopTimer = null;
  let musicStarted = false;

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
    moveIntent: new THREE.Vector2(0, 0),
    cameraTarget: new THREE.Vector3(0, 5, 0),
    cameraDistance: 28,
    cameraYaw: -0.35,
    cameraPitch: 0.42,
    aimDragging: false,
    aimVector: new THREE.Vector2(0, 0)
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
        unlockedLevels: { ...defaultSave().unlockedLevels, ...(parsed.unlockedLevels || {}) },
        bestProgress: { ...defaultSave().bestProgress, ...(parsed.bestProgress || {}) },
        settings: { ...defaultSave().settings, ...(parsed.settings || {}) },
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

  function syncSettingsFromSave() {
    state.musicOn = saveData.settings.musicOn;
    state.sfxOn = saveData.settings.sfxOn;
    state.difficulty = saveData.settings.difficulty;
    state.unlockedAmmo = [...saveData.unlockedAmmo];
    difficultySelect.value = state.difficulty;
    updateAudioButtonText();
  }

  function clearSave() {
    saveData = defaultSave();
    persistSave();
    syncSettingsFromSave();
    showToast("已清除本機資料");
  }

  function saveProgressOnWin() {
    const diff = state.difficulty;
    saveData.bestProgress[diff] = Math.max(saveData.bestProgress[diff], state.level + 1);
    saveData.unlockedLevels[diff] = Math.max(
      saveData.unlockedLevels[diff],
      Math.min(LEVEL_COUNT, state.level + 1)
    );

    Object.entries(ammoDefs).forEach(([key, ammo]) => {
      if (state.level >= ammo.unlockLevel && !saveData.unlockedAmmo.includes(key)) {
        saveData.unlockedAmmo.push(key);
        showToast("解鎖新子彈：" + ammo.label);
      }
    });

    saveData.settings.difficulty = state.difficulty;
    persistSave();
    syncSettingsFromSave();
  }

  function updateOrientationGate() {
    const landscape = window.innerWidth > window.innerHeight;
    rotateOverlay.classList.toggle("visible", !landscape);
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
    scene.fog = new THREE.Fog(0xbfe7ff, 55, 140);

    camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 400);
    clock = new THREE.Clock();

    const hemi = new THREE.HemisphereLight(0xf0fbff, 0x7daa69, 1.08);
    scene.add(hemi);

    const dir = new THREE.DirectionalLight(0xffffff, 1.2);
    dir.position.set(30, 38, 24);
    dir.castShadow = true;
    dir.shadow.mapSize.set(1024, 1024);
    dir.shadow.camera.left = -80;
    dir.shadow.camera.right = 80;
    dir.shadow.camera.top = 80;
    dir.shadow.camera.bottom = -80;
    scene.add(dir);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(260, 220),
      new THREE.MeshStandardMaterial({ color: 0x7fb06a, roughness: 0.95, metalness: 0.02 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const road = new THREE.Mesh(
      new THREE.BoxGeometry(220, 0.08, 18),
      new THREE.MeshStandardMaterial({ color: 0x8e9198, roughness: 0.9 })
    );
    road.position.set(0, 0.04, 18);
    road.receiveShadow = true;
    scene.add(road);

    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xf1cd62, roughness: 0.8 });
    for (let i = -36; i <= 36; i += 12) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(3, 0.1, 0.5), stripeMat);
      stripe.position.set(i, 0.06, 18);
      scene.add(stripe);
    }

    createTurret();
    updateCamera();
  }

  function createTurret() {
    const root = new THREE.Group();

    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(1.2, 1.5, 0.9, 24),
      new THREE.MeshStandardMaterial({ color: 0x556377, roughness: 0.66, metalness: 0.35 })
    );
    base.castShadow = true;
    base.receiveShadow = true;
    root.add(base);

    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.96, 22, 18),
      new THREE.MeshStandardMaterial({ color: 0x7284a3, roughness: 0.55, metalness: 0.28 })
    );
    dome.position.y = 0.78;
    dome.scale.y = 0.72;
    dome.castShadow = true;
    root.add(dome);

    const barrelPivot = new THREE.Group();
    barrelPivot.position.set(0, 0.96, 0);
    root.add(barrelPivot);

    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.24, 3.1, 18),
      new THREE.MeshStandardMaterial({ color: 0x263954, roughness: 0.5, metalness: 0.44 })
    );
    barrel.rotation.z = Math.PI / 2;
    barrel.position.x = 1.45;
    barrel.castShadow = true;
    barrelPivot.add(barrel);

    root.position.set(-22, 0.45, 18);
    scene.add(root);

    turret = {
      root,
      barrelPivot,
      barrel,
      yaw: 0,
      pitch: 0.12
    };
  }

  function resetDynamicScene() {
    projectiles.forEach(p => scene.remove(p.mesh));
    projectiles = [];

    debrisParticles.forEach(p => scene.remove(p.mesh));
    debrisParticles = [];

    buildings.forEach(b => scene.remove(b.group));
    buildings = [];

    weakpointMarkers.forEach(m => scene.remove(m));
    weakpointMarkers = [];
  }

  function makeLevelData(level) {
    const templates = [
      "castle",
      "modernOffice",
      "sanheyuan",
      "warehouse",
      "glassTower",
      "fortress",
      "brickHall"
    ];

    const buildingType = templates[(level - 1) % templates.length];

    const ammoRule =
      level % 5 === 0
        ? { mode: "fixed", fixedAmmo: level < 6 ? ["normal"] : level < 10 ? ["blast"] : ["pierce"] }
        : level % 3 === 0
          ? { mode: "choose_limited", allowed: level < 8 ? ["normal", "blast"] : ["normal", "blast", "pierce"] }
          : { mode: "free" };

    return {
      goal: GOAL_RATIO,
      buildingType,
      ammoRule
    };
  }

  function buildAmmoLoadout(levelData, diff) {
    const loadout = { normal: 0, blast: 0, pierce: 0, shock: 0 };

    function give(ammo, count) {
      if (!state.unlockedAmmo.includes(ammo)) return;
      loadout[ammo] += Math.max(0, Math.round(count * diff.ammoBonus));
    }

    if (levelData.ammoRule.mode === "fixed") {
      levelData.ammoRule.fixedAmmo.forEach(ammo => {
        give(ammo, ammo === "normal" ? 18 : 7);
      });
      return loadout;
    }

    if (levelData.ammoRule.mode === "choose_limited") {
      levelData.ammoRule.allowed.forEach(ammo => {
        give(ammo, ammo === "normal" ? 14 : 4);
      });
      return loadout;
    }

    give("normal", 18);
    give("blast", 5);
    give("pierce", 4);
    give("shock", 4);

    return loadout;
  }

  function createLevel(level, difficultyKey) {
    resetDynamicScene();

    state.level = level;
    state.difficulty = difficultyKey;
    state.selectedAmmo = "normal";
    state.destroyRatio = 0;
    state.cameraDistance = 28;
    state.cameraYaw = -0.35;
    state.cameraPitch = 0.42;

    const diff = difficulties[difficultyKey];
    const levelData = makeLevelData(level);
    state.ammoLoadout = buildAmmoLoadout(levelData, diff);

    if (!state.ammoLoadout[state.selectedAmmo] || state.ammoLoadout[state.selectedAmmo] <= 0) {
      const next = Object.keys(state.ammoLoadout).find(
        k => state.ammoLoadout[k] > 0 && state.unlockedAmmo.includes(k)
      );
      if (next) state.selectedAmmo = next;
    }

    const building = buildBuildingTemplate(levelData.buildingType, state.level, diff, 20, 0);
    buildings.push(building);
    scene.add(building.group);

    targetBuildingCenter.copy(building.center.clone());

    recalcDestroyRatio();
    updateHUD();
    updateAmmoBar();
    updateBulletGuide();
    updateWeakpointVisibility();
    focusOnTarget(true);
    showToast("主目標就在前方大建築");
  }

  function buildBuildingTemplate(type, level, diff, x, z) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    const building = {
      type,
      group,
      chunks: [],
      weakpoints: [],
      center: new THREE.Vector3(x, 6, z)
    };

    const levelScale = Math.floor(level / 5);

    switch (type) {
      case "castle":
        createCastle(building, 8 + levelScale, 14, "stone");
        building.center.set(x, 7, z - 2);
        break;
      case "modernOffice":
        createModernOffice(building, 11 + levelScale, 7, ["concrete", "glass"]);
        building.center.set(x, 8, z);
        break;
      case "sanheyuan":
        createSanheyuan(building);
        building.center.set(x, 4, z);
        break;
      case "warehouse":
        createWarehouse(building);
        building.center.set(x, 4, z);
        break;
      case "glassTower":
        createGlassTower(building, 12 + levelScale);
        building.center.set(x, 9, z);
        break;
      case "fortress":
        createFortress(building, 7 + levelScale, 16, "stone");
        building.center.set(x, 7, z);
        break;
      case "brickHall":
        createBrickHall(building, 8 + levelScale);
        building.center.set(x, 6, z);
        break;
      default:
        createCastle(building, 8, 14, "stone");
        building.center.set(x, 7, z - 2);
        break;
    }

    building.chunks.forEach(chunk => {
      chunk.hp *= diff.hpScale;
      chunk.maxHp = chunk.hp;
    });

    return building;
  }

  function createChunk(building, config) {
    const x = config.x;
    const y = config.y;
    const z = config.z;
    const w = config.w;
    const h = config.h;
    const d = config.d;
    const material = config.material || "concrete";
    const weakpoint = !!config.weakpoint;

    const matDef = materialDefs[material];

    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({
        color: matDef.color,
        roughness: material === "glass" ? 0.16 : 0.8,
        metalness: material === "metal" ? 0.58 : material === "glass" ? 0.05 : 0.08,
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
      destroyed: false
    };

    building.chunks.push(chunk);

    if (weakpoint) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(Math.max(w, d) * 0.38, 0.08, 12, 28),
        new THREE.MeshBasicMaterial({ color: 0xffd866, transparent: true, opacity: 0.9 })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.copy(mesh.position);
      ring.position.y += h * 0.65;
      ring.visible = false;
      building.group.add(ring);
      chunk.marker = ring;
      weakpointMarkers.push(ring);
      building.weakpoints.push(chunk);
    }

    return chunk;
  }

  function createCastle(building, height, width, material) {
    for (let i = 0; i < width; i++) {
      for (let h = 0; h < height; h++) {
        createChunk(building, {
          x: i - (width - 1) / 2,
          y: 0.65 + h * 1.15,
          z: -4.4,
          w: 1.05,
          h: 1.06,
          d: 1.05,
          material: material,
          weakpoint: h < 2 && (i === 3 || i === width - 4)
        });
      }
    }

    for (let towerX of [-width / 2 + 0.8, width / 2 - 0.8]) {
      for (let h = 0; h < height + 2; h++) {
        for (let dz = -1; dz <= 1; dz++) {
          createChunk(building, {
            x: towerX,
            y: 0.65 + h * 1.15,
            z: dz * 1.05,
            w: 1.05,
            h: 1.06,
            d: 1.05,
            material: "stone",
            weakpoint: h < 2 && dz === 0
          });
        }
      }
    }

    createChunk(building, {
      x: 0,
      y: 0.9,
      z: -4.35,
      w: 2.8,
      h: 1.8,
      d: 1.1,
      material: "wood",
      weakpoint: true
    });
  }

  function createModernOffice(building, floors, widthUnits, materials) {
    const w = widthUnits;
    const d = 5.5;

    for (let f = 0; f < floors; f++) {
      for (let i = 0; i < w; i++) {
        const edge = i === 0 || i === w - 1;

        createChunk(building, {
          x: i - (w - 1) / 2,
          y: 0.7 + f * 1.15,
          z: -d / 2,
          w: 1.0,
          h: 1.04,
          d: 0.95,
          material: edge ? materials[0] : materials[1],
          weakpoint: f < 2 && (i === 1 || i === w - 2)
        });

        createChunk(building, {
          x: i - (w - 1) / 2,
          y: 0.7 + f * 1.15,
          z: d / 2,
          w: 1.0,
          h: 1.04,
          d: 0.95,
          material: edge ? materials[0] : materials[1],
          weakpoint: f < 2 && (i === 1 || i === w - 2)
        });
      }
    }

    for (let z of [-2.2, 0, 2.2]) {
      for (let f = 0; f < floors; f++) {
        createChunk(building, {
          x: -3.6,
          y: 0.7 + f * 1.15,
          z: z,
          w: 0.95,
          h: 1.04,
          d: 0.95,
          material: "concrete",
          weakpoint: f < 2 && z === 0
        });
        createChunk(building, {
          x: 3.6,
          y: 0.7 + f * 1.15,
          z: z,
          w: 0.95,
          h: 1.04,
          d: 0.95,
          material: "concrete",
          weakpoint: f < 2 && z === 0
        });
      }
    }
  }

  function createSanheyuan(building) {
    for (let i = -5; i <= 5; i++) {
      for (let h = 0; h < 3; h++) {
        createChunk(building, {
          x: i * 0.95,
          y: 0.65 + h * 1.06,
          z: -4.6,
          w: 0.92,
          h: 0.95,
          d: 0.95,
          material: "brick",
          weakpoint: h === 0 && (i === -3 || i === 3)
        });
      }
    }

    for (let wing of [-6.2, 6.2]) {
      for (let i = -2; i <= 2; i++) {
        for (let h = 0; h < 3; h++) {
          createChunk(building, {
            x: wing,
            y: 0.65 + h * 1.06,
            z: i * 1.0,
            w: 0.92,
            h: 0.95,
            d: 0.95,
            material: "brick",
            weakpoint: h === 0 && i === 0
          });
        }
      }
    }

    for (let i = -5; i <= 5; i++) {
      createChunk(building, {
        x: i * 0.95,
        y: 3.9,
        z: -4.6,
        w: 0.95,
        h: 0.36,
        d: 1.1,
        material: "roofTile"
      });
    }
  }

  function createWarehouse(building) {
    for (let i = -6; i <= 6; i++) {
      for (let h = 0; h < 4; h++) {
        createChunk(building, {
          x: i * 0.92,
          y: 0.65 + h * 1.02,
          z: -3.6,
          w: 0.9,
          h: 0.96,
          d: 0.9,
          material: h === 3 ? "metal" : "concrete",
          weakpoint: h === 0 && (i === -3 || i === 3)
        });
      }
    }
  }

  function createGlassTower(building, floors) {
    createModernOffice(building, floors, 6, ["metal", "glass"]);
  }

  function createFortress(building, height, width, material) {
    for (let row of [-2.2, 2.2]) {
      for (let i = 0; i < width; i++) {
        for (let h = 0; h < height; h++) {
          createChunk(building, {
            x: i - (width - 1) / 2,
            y: 0.65 + h * 1.12,
            z: row,
            w: 1.0,
            h: 1.02,
            d: 1.0,
            material: material,
            weakpoint: h < 2 && i === Math.floor(width / 2)
          });
        }
      }
    }
  }

  function createBrickHall(building, floors) {
    for (let i = -5; i <= 5; i++) {
      for (let h = 0; h < floors; h++) {
        createChunk(building, {
          x: i * 0.95,
          y: 0.65 + h * 1.05,
          z: -3.2,
          w: 0.92,
          h: 0.98,
          d: 0.92,
          material: "brick",
          weakpoint: h < 2 && (i === -3 || i === 3)
        });
      }
    }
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
    destroyText.textContent = Math.round(state.destroyRatio * 100) + "%";
  }

  function updateHUD() {
    levelText.textContent = state.level + "/" + LEVEL_COUNT;
    difficultyText.textContent = difficulties[state.difficulty].label;
    goalText.textContent = Math.round(GOAL_RATIO * 100) + "%";
    destroyText.textContent = Math.round(state.destroyRatio * 100) + "%";
    updateAudioButtonText();
  }

  function updateAudioButtonText() {
    musicBtn.textContent = "音樂：" + (state.musicOn ? "開" : "關");
    sfxBtn.textContent = "音效：" + (state.sfxOn ? "開" : "關");
  }

  function updateWeakpointVisibility() {
    const mode = difficulties[state.difficulty].weakpointHint;
    buildings.forEach(building => {
      building.weakpoints.forEach(chunk => {
        if (!chunk.marker) return;
        chunk.marker.visible = false;

        if (mode === "full" && !chunk.destroyed) {
          chunk.marker.visible = true;
          chunk.marker.material.opacity = 0.95;
          chunk.marker.scale.setScalar(1.0);
        } else if (mode === "soft" && !chunk.destroyed) {
          chunk.marker.visible = true;
          chunk.marker.material.opacity = 0.35;
          chunk.marker.scale.setScalar(0.8);
        }
      });
    });
  }

  function updateAmmoBar() {
    ammoBar.innerHTML = "";

    Object.entries(ammoDefs).forEach(([key, def]) => {
      const card = document.createElement("button");
      card.className = "ammo-card";

      const count = state.ammoLoadout[key] || 0;
      const locked = !state.unlockedAmmo.includes(key);

      if (locked) card.classList.add("locked");
      if (state.selectedAmmo === key) card.classList.add("active");

      card.innerHTML =
        '<div class="name">' + def.label + '</div>' +
        '<div class="count">' + (locked ? "未解鎖" : ("剩餘 " + count)) + "</div>";

      card.disabled = locked || count <= 0;
      card.addEventListener("click", () => {
        if (locked || count <= 0) return;
        state.selectedAmmo = key;
        updateAmmoBar();
        showToast("切換：" + def.label);
      });

      ammoBar.appendChild(card);
    });
  }

  function updateBulletGuide() {
    bulletGuideContent.innerHTML =
      "<p>難度：" + difficulties[state.difficulty].label + " / " +
      (difficulties[state.difficulty].autoAim ? "有自動瞄準" : "無自動瞄準") +
      "</p>" +
      Object.entries(ammoDefs).map(([key, def]) => {
        return (
          '<div class="guide-item">' +
          "<h3>" + def.label + "</h3>" +
          "<p>" + def.description + "</p>" +
          "<p>推薦對付：" + def.goodAgainst.join("、") + "</p>" +
          "<p>解鎖關卡：" + def.unlockLevel + "</p>" +
          "<p>目前狀態：" + (state.unlockedAmmo.includes(key) ? "已解鎖" : "未解鎖") + "</p>" +
          "</div>"
        );
      }).join("");
  }

  function focusOnTurret(instant) {
    if (!turret) return;
    const t = turret.root.position.clone();
    t.y = 5;
    if (instant) state.cameraTarget.copy(t);
    else state.cameraTarget.lerp(t, 0.45);
  }

  function focusOnTarget(instant) {
    const t = targetBuildingCenter.clone();
    if (instant) state.cameraTarget.copy(t);
    else state.cameraTarget.lerp(t, 0.45);
  }

  function resetCamera() {
    state.cameraDistance = 28;
    state.cameraYaw = -0.35;
    state.cameraPitch = 0.42;
    focusOnTarget(true);
    showToast("已重設視角");
  }

  function updateCamera() {
    const x = state.cameraTarget.x + Math.sin(state.cameraYaw) * Math.cos(state.cameraPitch) * state.cameraDistance;
    const y = state.cameraTarget.y + Math.sin(state.cameraPitch) * state.cameraDistance;
    const z = state.cameraTarget.z + Math.cos(state.cameraYaw) * Math.cos(state.cameraPitch) * state.cameraDistance;
    camera.position.set(x, y, z);
    camera.lookAt(state.cameraTarget);
  }

  function setupJoystick() {
    let active = false;
    let centerX = 0;
    let centerY = 0;
    const maxR = 46;

    function reset() {
      active = false;
      state.moveIntent.set(0, 0);
      joystickKnob.style.left = "45px";
      joystickKnob.style.top = "45px";
    }

    function start(clientX, clientY) {
      const rect = joystickWrap.getBoundingClientRect();
      centerX = rect.left + rect.width / 2;
      centerY = rect.top + rect.height / 2;
      active = true;
      move(clientX, clientY);
    }

    function move(clientX, clientY) {
      if (!active) return;
      const dx = clientX - centerX;
      const dy = clientY - centerY;
      const dist = Math.min(maxR, Math.hypot(dx, dy));
      const angle = Math.atan2(dy, dx);
      const x = Math.cos(angle) * dist;
      const y = Math.sin(angle) * dist;

      joystickKnob.style.left = (45 + x) + "px";
      joystickKnob.style.top = (45 + y) + "px";

      state.moveIntent.x = x / maxR;
      state.moveIntent.y = y / maxR;
    }

    joystickWrap.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      start(e.clientX, e.clientY);
    });

    window.addEventListener("pointermove", (e) => move(e.clientX, e.clientY));
    window.addEventListener("pointerup", reset);
    window.addEventListener("pointercancel", reset);
  }

  function setupAimPad() {
    let active = false;
    let centerX = 0;
    let centerY = 0;
    const maxR = 78;

    function setReticle(x, y) {
      aimReticle.style.left = (74 + x) + "px";
      aimReticle.style.top = (74 + y) + "px";
    }

    function resetReticle() {
      setReticle(0, 0);
      state.aimVector.set(0, 0);
    }

    function start(clientX, clientY) {
      const rect = aimPad.getBoundingClientRect();
      centerX = rect.left + rect.width / 2;
      centerY = rect.top + rect.height / 2;
      active = true;
      state.aimDragging = true;
      move(clientX, clientY);
    }

    function move(clientX, clientY) {
      if (!active || !turret) return;

      const dx = clientX - centerX;
      const dy = clientY - centerY;
      const dist = Math.min(maxR, Math.hypot(dx, dy));
      const angle = Math.atan2(dy, dx);
      const x = Math.cos(angle) * dist;
      const y = Math.sin(angle) * dist;

      setReticle(x, y);

      state.aimVector.x = x / maxR;
      state.aimVector.y = y / maxR;

      turret.yaw = THREE.MathUtils.clamp(-state.aimVector.x * 0.9, -1.1, 1.1);
      turret.pitch = THREE.MathUtils.clamp(0.12 + (-state.aimVector.y) * 0.52, -0.08, 0.72);
    }

    function end() {
      if (!active) return;
      active = false;

      if (state.aimDragging) {
        const power = Math.min(1, state.aimVector.length());
        if (power > 0.08) {
          fireCurrentAmmo(power);
        }
      }

      state.aimDragging = false;
      resetReticle();
    }

    aimPad.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      start(e.clientX, e.clientY);
    });

    window.addEventListener("pointermove", (e) => move(e.clientX, e.clientY));
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  }

  function setupCameraDrag() {
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    canvas.addEventListener("pointerdown", (e) => {
      if (!state.running || state.paused) return;

      const aimRect = aimPad.getBoundingClientRect();
      const joyRect = joystickWrap.getBoundingClientRect();

      const inAim =
        e.clientX >= aimRect.left &&
        e.clientX <= aimRect.right &&
        e.clientY >= aimRect.top &&
        e.clientY <= aimRect.bottom;

      const inJoy =
        e.clientX >= joyRect.left &&
        e.clientX <= joyRect.right &&
        e.clientY >= joyRect.top &&
        e.clientY <= joyRect.bottom;

      if (inAim || inJoy) return;

      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    });

    window.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;

      state.cameraYaw -= dx * 0.0032;
      state.cameraPitch = THREE.MathUtils.clamp(state.cameraPitch + dy * 0.0022, 0.18, 0.85);
    });

    window.addEventListener("pointerup", () => {
      dragging = false;
    });
  }

  function getShotDirection() {
    if (!turret) return null;

    const start = turret.barrel.getWorldPosition(new THREE.Vector3());
    const dir = new THREE.Vector3(1, 0, 0);
    dir.applyQuaternion(turret.barrel.getWorldQuaternion(new THREE.Quaternion())).normalize();

    if (difficulties[state.difficulty].autoAim) {
      let best = null;
      let bestScore = -Infinity;

      buildings.forEach(building => {
        building.chunks.forEach(chunk => {
          if (chunk.destroyed) return;
          const wp = chunk.mesh.getWorldPosition(new THREE.Vector3());
          const to = wp.clone().sub(start);
          const dist = to.length();
          const dot = dir.dot(to.normalize());
          const score = dot * 10 - dist * 0.03 + (chunk.weakpoint ? 1.8 : 0);
          if (dot > 0.75 && score > bestScore) {
            bestScore = score;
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

  function fireCurrentAmmo(power) {
    if (!state.running || state.paused) return;

    const ammo = state.selectedAmmo;
    if (!state.ammoLoadout[ammo] || state.ammoLoadout[ammo] <= 0) {
      showToast("該彈種已用盡");
      return;
    }

    const aim = getShotDirection();
    if (!aim) return;

    state.ammoLoadout[ammo] -= 1;
    updateAmmoBar();

    const def = ammoDefs[ammo];
    const colorObj = new THREE.Color(def.color);

    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(def.radius, 12, 12),
      new THREE.MeshStandardMaterial({
        color: colorObj,
        emissive: colorObj,
        emissiveIntensity: 0.22,
        roughness: 0.42,
        metalness: 0.2
      })
    );

    mesh.castShadow = true;
    mesh.position.copy(aim.start);
    scene.add(mesh);

    projectiles.push({
      mesh,
      ammo,
      velocity: aim.dir.multiplyScalar(10 + power * 18),
      life: 3.2
    });

    playShootSfx(ammo);
  }

  function hitBuilding(projectile, building, chunk) {
    const ammo = ammoDefs[projectile.ammo];
    const mat = materialDefs[chunk.material];
    const mult = mat.weakness[projectile.ammo] || 1;
    const weakpointBonus = chunk.weakpoint ? 2.6 : 1.0;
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

    const pos = chunk.mesh.position.clone();
    const matDef = materialDefs[chunk.material];
    scene.remove(chunk.mesh);

    const pieces = 5 + Math.floor(Math.random() * 4);
    for (let i = 0; i < pieces; i++) {
      const piece = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.28, 0.28),
        new THREE.MeshStandardMaterial({
          color: matDef.debrisColor,
          roughness: 0.92
        })
      );
      piece.position.copy(building.group.localToWorld(pos.clone()));
      piece.position.x += (Math.random() - 0.5) * 0.5;
      piece.position.y += (Math.random() - 0.5) * 0.5;
      piece.position.z += (Math.random() - 0.5) * 0.5;
      piece.castShadow = true;
      scene.add(piece);

      debrisParticles.push({
        mesh: piece,
        velocity: new THREE.Vector3(
          (Math.random() - 0.5) * 5,
          2 + Math.random() * 4.5,
          (Math.random() - 0.5) * 5
        ),
        life: 1.2,
        isRing: false
      });
    }

    const affected = building.chunks.filter(other =>
      !other.destroyed &&
      other.mesh.position.y < pos.y + 1.0 &&
      other.mesh.position.distanceTo(pos) < 2.6
    );

    affected.forEach(other => {
      if (other !== chunk) {
        other.hp -= 24;
        if (other.hp <= 0 && !other.destroyed) {
          destroyChunk(building, other);
        }
      }
    });
  }

  function spawnImpactEffect(pos, materialKey, radius) {
    const color = materialDefs[materialKey].debrisColor;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.14, radius, 20),
      new THREE.MeshBasicMaterial({
        color: color,
        transparent: true,
        opacity: 0.78,
        side: THREE.DoubleSide
      })
    );
    ring.position.copy(pos);
    ring.lookAt(camera.position);
    scene.add(ring);

    debrisParticles.push({
      mesh: ring,
      velocity: new THREE.Vector3(),
      life: 0.22,
      isRing: true
    });
  }

  function updateProjectiles(dt) {
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      p.life -= dt;
      p.velocity.y -= 4.2 * dt;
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
          if (p.mesh.position.distanceTo(wp) < 0.78) {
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
        spawnImpactEffect(p.mesh.position.clone(), "stone", ammoDefs[p.ammo].blastRadius * 0.5);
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
        p.mesh.scale.multiplyScalar(1 + dt * 5);
        p.mesh.material.opacity = Math.max(0, p.life * 4);
      }

      if (p.life <= 0) {
        scene.remove(p.mesh);
        debrisParticles.splice(i, 1);
      }
    }
  }

  function updateTurret(dt) {
    if (!turret) return;

    const moveSpeed = 11 * dt;
    turret.root.position.x += state.moveIntent.x * moveSpeed;
    turret.root.position.z += state.moveIntent.y * moveSpeed;

    turret.root.position.x = THREE.MathUtils.clamp(turret.root.position.x, -28, -8);
    turret.root.position.z = THREE.MathUtils.clamp(turret.root.position.z, 8, 28);

    turret.root.rotation.y = turret.yaw;
    turret.barrelPivot.rotation.z = THREE.MathUtils.clamp(turret.pitch, -0.08, 0.72);

    if (!state.aimDragging) {
      state.cameraTarget.lerp(targetBuildingCenter, 0.02);
    }
  }

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.033);

    if (state.running && !state.paused) {
      updateTurret(dt);
      updateProjectiles(dt);
      updateDebris(dt);
    }

    updateCamera();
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

  function startGame(continueMode) {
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
      startMusicLoop();
      musicStarted = true;
    }
  }

  function startMusicLoop() {
    stopMusicLoop();
    if (!audioCtx || !state.musicOn) return;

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
    musicLoopTimer = setTimeout(() => {
      startMusicLoop();
    }, duration * 1000 - 100);
  }

  function stopMusicLoop() {
    if (musicLoopTimer) clearTimeout(musicLoopTimer);
    musicLoopTimer = null;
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
    osc.stop(time + duration + 0.04);
  }

  function scheduleKick(time, duration, volume) {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(105, time);
    osc.frequency.exponentialRampToValueAtTime(44, time + duration);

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
    const conf = map[ammo] || [150, "triangle", 0.1];
    oneShot(conf[0], 0.1, conf[1], conf[2]);
  }

  function playHitSfx(material, ammo) {
    if (!state.sfxOn) return;

    const matBase = {
      concrete: 160,
      glass: 520,
      stone: 180,
      brick: 220,
      wood: 190,
      roofTile: 300,
      metal: 260
    }[material] || 220;

    const mod = {
      normal: 1,
      blast: 0.82,
      pierce: 1.2,
      shock: 0.9
    }[ammo] || 1;

    oneShot(matBase * mod, 0.08, material === "metal" ? "square" : "triangle", 0.08);
  }

  function bindEvents() {
    startBtn.addEventListener("click", () => startGame(false));
    continueBtn.addEventListener("click", () => startGame(true));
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
    focusTargetBtn.addEventListener("click", () => focusOnTarget(false));
    resetCameraBtn.addEventListener("click", resetCamera);

    zoomInBtn.addEventListener("click", () => {
      state.cameraDistance = Math.max(18, state.cameraDistance - 4);
    });

    zoomOutBtn.addEventListener("click", () => {
      state.cameraDistance = Math.min(48, state.cameraDistance + 4);
    });

    musicBtn.addEventListener("click", () => {
      ensureAudioStarted();
      state.musicOn = !state.musicOn;
      saveData.settings.musicOn = state.musicOn;
      persistSave();
      updateAudioButtonText();
      if (musicGain) musicGain.gain.value = state.musicOn ? 0.12 : 0;
      if (state.musicOn) startMusicLoop();
      else stopMusicLoop();
    });

    sfxBtn.addEventListener("click", () => {
      ensureAudioStarted();
      state.sfxOn = !state.sfxOn;
      saveData.settings.sfxOn = state.sfxOn;
      persistSave();
      updateAudioButtonText();
      if (sfxGain) sfxGain.gain.value = state.sfxOn ? 0.18 : 0;
    });

    helpBtn.addEventListener("click", () => {
      showToast("左下搖桿移動炮台，右下拖曳瞄準並放開發射。");
    });

    difficultySelect.addEventListener("change", () => {
      state.difficulty = difficultySelect.value;
      saveData.settings.difficulty = state.difficulty;
      persistSave();
      updateHUD();
      updateBulletGuide();
    });

    window.addEventListener("resize", () => {
      if (renderer && camera) {
        renderer.setSize(window.innerWidth, window.innerHeight);
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
      }
      updateOrientationGate();
    });
  }

  function boot() {
    updateOrientationGate();
    syncSettingsFromSave();
    bindEvents();
    setupJoystick();
    setupAimPad();
    setupCameraDrag();

    try {
      initThree();
      updateHUD();
      updateBulletGuide();
    } catch (err) {
      console.error(err);
      showToast("初始化失敗，請重新整理");
    }
  }

  boot();
})();
