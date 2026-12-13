/**
 * InterLab 2027 — 3D PBR Virtual Lab Stations (Three.js 0.160)
 * Zero-GC per-frame update loops & interactive raycast metadata.
 */

import * as THREE from 'three';

// Shared reusable PBR materials
function createSharedMaterials() {
  return {
    benchTop: new THREE.MeshStandardMaterial({
      color: 0x161c28,
      roughness: 0.38,
      metalness: 0.18
    }),
    benchEdge: new THREE.MeshStandardMaterial({
      color: 0x263248,
      roughness: 0.45,
      metalness: 0.55
    }),
    brushedSteel: new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.24,
      metalness: 0.88
    }),
    darkMetal: new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.35,
      metalness: 0.78
    }),
    whiteEnamel: new THREE.MeshPhysicalMaterial({
      color: 0xe2e8f0,
      roughness: 0.22,
      metalness: 0.1,
      clearcoat: 0.65,
      clearcoatRoughness: 0.15
    }),
    borosilicate: new THREE.MeshPhysicalMaterial({
      color: 0xdff6ff,
      roughness: 0.05,
      metalness: 0.0,
      transmission: 0.88,
      thickness: 0.14,
      ior: 1.47,
      transparent: true,
      opacity: 0.92
    }),
    sashGlass: new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      roughness: 0.08,
      metalness: 0.05,
      transmission: 0.76,
      thickness: 0.06,
      ior: 1.5,
      transparent: true,
      opacity: 0.42
    }),
    brass: new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.25,
      metalness: 0.9
    }),
    safetyYellow: new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.35,
      metalness: 0.25
    }),
    safetyRed: new THREE.MeshStandardMaterial({
      color: 0xef4444,
      roughness: 0.3,
      metalness: 0.35
    }),
    safetyGreen: new THREE.MeshStandardMaterial({
      color: 0x10b981,
      roughness: 0.3,
      metalness: 0.25
    })
  };
}

function tagInteractive(obj, meta) {
  obj.traverse((child) => {
    if (child.isMesh) {
      child.userData.interactive = meta;
    }
  });
}

function createHotspotPulse(x, y, z, colorHex, taskKey, meta) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);

  const ringMat = new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.065, 0.092, 24), ringMat);
  ring.rotation.x = -Math.PI / 2;
  grp.add(ring);

  const orbMat = new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0.92
  });
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.032, 14, 14), orbMat);
  orb.position.y = 0.06;
  grp.add(orb);

  if (meta) {
    tagInteractive(grp, meta);
  }
  grp.userData.hotspot = { taskKey, ring, ringMat, orb, orbMat, baseY: y, done: false };
  return grp;
}

function updateHotspots(hotspots, elapsed) {
  for (let i = 0; i < hotspots.length; i++) {
    const h = hotspots[i].userData.hotspot;
    if (!h) continue;
    const wave = 0.5 + 0.5 * Math.sin(elapsed * 4.2 + i * 1.4);
    if (h.done) {
      h.ring.scale.setScalar(0.85);
      h.ringMat.opacity = 0.25;
      h.orb.position.y = 0.05;
      h.orbMat.opacity = 0.45;
    } else {
      h.ring.scale.setScalar(0.9 + wave * 0.55);
      h.ringMat.opacity = 0.85 - wave * 0.55;
      h.orb.position.y = 0.06 + wave * 0.05;
      h.orbMat.opacity = 0.75 + wave * 0.25;
    }
  }
}

let _sharedRbruPlaqueTex = null;
let _sharedRbruCrestTex = null;

function getSharedRbruTextures() {
  if (!_sharedRbruPlaqueTex) {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 384;
    const ctx = c.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 1024, 384);
    grad.addColorStop(0, '#071024');
    grad.addColorStop(0.55, '#0f1e3d');
    grad.addColorStop(1, '#09142b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 384);

    ctx.strokeStyle = 'rgba(245, 158, 11, 0.85)';
    ctx.lineWidth = 6;
    ctx.strokeRect(14, 14, 996, 356);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, 976, 336);

    // Left medallion backdrop for RBRU crest
    const glow = ctx.createRadialGradient(148, 192, 18, 148, 192, 104);
    glow.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
    glow.addColorStop(0.76, 'rgba(248, 250, 252, 0.92)');
    glow.addColorStop(0.84, 'rgba(245, 158, 11, 0.85)');
    glow.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(148, 192, 104, 0, Math.PI * 2);
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 44px Sarabun, sans-serif';
    ctx.fillText('มหาวิทยาลัยราชภัฏรำไพพรรณี', 284, 134);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 20px "Chakra Petch", sans-serif';
    ctx.fillText('RAMBHAI BARNI RAJABHAT UNIVERSITY', 284, 174);

    const barGrad = ctx.createLinearGradient(284, 0, 960, 0);
    barGrad.addColorStop(0, '#f59e0b');
    barGrad.addColorStop(0.65, '#38bdf8');
    barGrad.addColorStop(1, 'rgba(56, 189, 248, 0.1)');
    ctx.fillStyle = barGrad;
    ctx.fillRect(284, 196, 668, 4);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 32px "Chakra Petch", sans-serif';
    ctx.fillText('4123932 INTERNATIONAL SCIENCE LAB', 284, 258);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 22px Sarabun, sans-serif';
    ctx.fillText('3D / AR Interactive Virtual Lab Suite • คณะวิทยาศาสตร์และเทคโนโลยี', 284, 312);

    _sharedRbruPlaqueTex = new THREE.CanvasTexture(c);
    _sharedRbruPlaqueTex.colorSpace = THREE.SRGBColorSpace;
  }

  if (!_sharedRbruCrestTex) {
    const loader = new THREE.TextureLoader();
    _sharedRbruCrestTex = loader.load(
      'assets/logo_rbru.png',
      undefined,
      undefined,
      () => {
        // Fallback silently if texture unavailable offline
      }
    );
    _sharedRbruCrestTex.colorSpace = THREE.SRGBColorSpace;
  }

  return { plaqueTex: _sharedRbruPlaqueTex, crestTex: _sharedRbruCrestTex };
}

function buildRbruStudioWallPlaque(mats, width = 4.1) {
  const wallGroup = new THREE.Group();
  wallGroup.position.set(0, 0, -1.04);

  // Subtle architectural back wall panel behind the bench
  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.5, 2.6, 0.06),
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.72,
      metalness: 0.18
    })
  );
  backWall.position.set(0, 1.15, -0.05);
  backWall.receiveShadow = true;
  wallGroup.add(backWall);

  // Framed RBRU Official Laboratory Plaque mounted cleanly above bench apparatus
  const plaqueGroup = new THREE.Group();
  plaqueGroup.position.set(0, 1.98, 0.02);

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    metalness: 0.88,
    roughness: 0.22
  });
  const frame = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.82, 0.045), goldMat);
  plaqueGroup.add(frame);

  const { plaqueTex, crestTex } = getSharedRbruTextures();
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(2.06, 0.74),
    new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.35, metalness: 0.14 })
  );
  face.position.z = 0.025;
  plaqueGroup.add(face);

  const crest = new THREE.Mesh(
    new THREE.PlaneGeometry(0.4, 0.4),
    new THREE.MeshStandardMaterial({
      map: crestTex,
      transparent: true,
      alphaTest: 0.04,
      roughness: 0.28,
      metalness: 0.1
    })
  );
  crest.position.set(-0.73, 0, 0.03);
  plaqueGroup.add(crest);

  // Subtle top LED accent bar
  const ledBar = new THREE.Mesh(
    new THREE.BoxGeometry(1.98, 0.018, 0.03),
    new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.7
    })
  );
  ledBar.position.set(0, 0.425, 0.045);
  plaqueGroup.add(ledBar);

  wallGroup.add(plaqueGroup);
  return wallGroup;
}

function buildLabBench(mats, width = 3.8, depth = 1.75) {
  const group = new THREE.Group();
  group.add(buildRbruStudioWallPlaque(mats, width));
  const top = new THREE.Mesh(new THREE.BoxGeometry(width, 0.09, depth), mats.benchTop);
  top.position.y = -0.045;
  top.receiveShadow = true;
  group.add(top);

  const trim = new THREE.Mesh(new THREE.BoxGeometry(width + 0.04, 0.03, depth + 0.04), mats.benchEdge);
  trim.position.y = -0.095;
  group.add(trim);

  // Legs
  const legGeo = new THREE.BoxGeometry(0.08, 0.9, 0.08);
  const lx = width / 2 - 0.16;
  const lz = depth / 2 - 0.16;
  [
    [-lx, -lz],
    [lx, -lz],
    [-lx, lz],
    [lx, lz]
  ].forEach(([x, z]) => {
    const leg = new THREE.Mesh(legGeo, mats.darkMetal);
    leg.position.set(x, -0.55, z);
    group.add(leg);
  });

  // Subtle cyan edge strip
  const strip = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.1, 0.012, 0.012),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 1.2 })
  );
  strip.position.set(0, -0.04, depth / 2 + 0.008);
  group.add(strip);

  return group;
}

/* ============================================================================
 * STATION 1: 3D Bio-Microscopy & BSL-2 Biosafety Cabinet (Weeks 1–7)
 * ========================================================================== */
function buildStation1(mats) {
  const root = new THREE.Group();
  root.add(buildLabBench(mats, 4.1, 1.8));

  const state = {
    objectiveIdx: 1, // 0:4x, 1:10x, 2:40x, 3:100x
    objectiveLabels: ['4x (Scanning)', '10x (Low)', '40x (High Dry)', '100x (Oil Immersion)'],
    objectiveMags: [4, 10, 40, 100],
    targetTurretAngle: Math.PI / 2,
    currentTurretAngle: Math.PI / 2,
    focusPercent: 52, // optimal around 68%
    uvOn: false,
    airflowOn: true,
    autoclaveRunning: false,
    autoclaveProgress: 0, // 0..100
    autoclaveTemp: 26,
    autoclavePsi: 0
  };

  // --- 1A. Compound Microscope (Left-Center) ---
  const scope = new THREE.Group();
  scope.position.set(-1.15, 0, 0.18);

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.07, 0.56), mats.whiteEnamel);
  base.position.y = 0.035;
  base.castShadow = true;
  scope.add(base);

  // LED illuminator in base
  const illuminator = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.075, 0.03, 24),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x7dd3fc, emissiveIntensity: 1.8 })
  );
  illuminator.position.set(0, 0.08, 0.06);
  scope.add(illuminator);

  // Curved Arm
  const armVertical = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.62, 0.12), mats.whiteEnamel);
  armVertical.position.set(0, 0.38, -0.18);
  armVertical.castShadow = true;
  scope.add(armVertical);

  const armTop = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.34), mats.whiteEnamel);
  armTop.position.set(0, 0.68, -0.04);
  scope.add(armTop);

  // Stage Assembly (moves vertically with focus slider)
  const stageGroup = new THREE.Group();
  stageGroup.position.set(0, 0.31, 0.04);
  const stagePlate = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.025, 0.3), mats.darkMetal);
  stageGroup.add(stagePlate);

  // Glass Specimen Slide
  const slide = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.008, 0.08), mats.borosilicate);
  slide.position.set(0, 0.018, 0);
  stageGroup.add(slide);

  const specimenDot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.024, 0.004, 16),
    new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.7 })
  );
  specimenDot.position.set(0, 0.023, 0);
  stageGroup.add(specimenDot);
  scope.add(stageGroup);

  // Coarse/Fine Focus Knobs
  const knobGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.24, 20);
  knobGeo.rotateZ(Math.PI / 2);
  const focusKnob = new THREE.Mesh(knobGeo, mats.darkMetal);
  focusKnob.position.set(0, 0.25, -0.18);
  scope.add(focusKnob);

  // Rotating Objective Turret (Nosepiece)
  const turretGroup = new THREE.Group();
  turretGroup.position.set(0, 0.56, 0.06);
  const turretDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.04, 24), mats.darkMetal);
  turretGroup.add(turretDisc);

  const objColors = [0xef4444, 0xfacc15, 0x3b82f6, 0xf8fafc]; // 4x red, 10x yellow, 40x blue, 100x white
  const objLengths = [0.09, 0.12, 0.15, 0.175];
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2;
    const objGroup = new THREE.Group();
    objGroup.position.set(Math.sin(angle) * 0.062, -0.02, Math.cos(angle) * 0.062);

    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.014, objLengths[i], 16), mats.brushedSteel);
    barrel.position.y = -objLengths[i] / 2;
    objGroup.add(barrel);

    const ring = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0195, 0.0195, 0.015, 16),
      new THREE.MeshStandardMaterial({ color: objColors[i], roughness: 0.3 })
    );
    ring.position.y = -objLengths[i] * 0.65;
    objGroup.add(ring);

    turretGroup.add(objGroup);
  }
  scope.add(turretGroup);

  // Binocular Head & Eyepieces
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.13, 0.18), mats.whiteEnamel);
  head.position.set(0, 0.77, 0.02);
  scope.add(head);

  [-0.042, 0.042].forEach((ex) => {
    const ep = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 0.16, 16), mats.darkMetal);
    ep.position.set(ex, 0.87, 0.11);
    ep.rotation.x = Math.PI / 4;
    scope.add(ep);
  });

  tagInteractive(scope, {
    station: 1,
    action: 'cycleObjective',
    label: 'กล้องจุลทรรศน์ Compound Microscope (คลิกเพื่อหมุนเลนส์วัตถุ)'
  });
  root.add(scope);

  // --- 1B. BSL-2 Biosafety Cabinet (Center-Right) ---
  const bsc = new THREE.Group();
  bsc.position.set(0.28, 0, -0.14);

  const bscBack = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.12, 0.08), mats.whiteEnamel);
  bscBack.position.set(0, 0.56, -0.34);
  bsc.add(bscBack);

  const bscTop = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.24, 0.76), mats.whiteEnamel);
  bscTop.position.set(0, 1.18, 0);
  bsc.add(bscTop);

  // HEPA Header Badge
  const hepaStrip = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.08, 0.02),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x0284c7, emissiveIntensity: 0.5 })
  );
  hepaStrip.position.set(0, 1.18, 0.385);
  bsc.add(hepaStrip);

  // Side walls
  [-0.67, 0.67].forEach((sx) => {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.08, 0.74), mats.brushedSteel);
    side.position.set(sx, 0.54, 0);
    bsc.add(side);
  });

  // Stainless work floor
  const bscFloor = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.03, 0.68), mats.brushedSteel);
  bscFloor.position.set(0, 0.02, 0);
  bsc.add(bscFloor);

  // Petri dishes inside BSC
  [-0.25, 0.0, 0.25].forEach((px, idx) => {
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.022, 20), mats.borosilicate);
    dish.position.set(px, 0.05, 0.05);
    bsc.add(dish);
    const agar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.072, 0.072, 0.008, 20),
      new THREE.MeshStandardMaterial({
        color: idx === 1 ? 0xf59e0b : 0x34d399,
        roughness: 0.2
      })
    );
    agar.position.set(px, 0.044, 0.05);
    bsc.add(agar);
  });

  // Angled Front Sash Glass
  const bscSash = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.72, 0.02), mats.sashGlass);
  bscSash.position.set(0, 0.68, 0.33);
  bscSash.rotation.x = -0.14;
  bsc.add(bscSash);

  // UV-C Sterilization Lamp + Point Light
  const uvMat = new THREE.MeshStandardMaterial({
    color: 0x6d28d9,
    emissive: 0xa855f7,
    emissiveIntensity: 0.0
  });
  const uvTube = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.08, 14), uvMat);
  uvTube.rotation.z = Math.PI / 2;
  uvTube.position.set(0, 1.0, -0.18);
  bsc.add(uvTube);

  const uvLight = new THREE.PointLight(0xa855f7, 0, 2.8);
  uvLight.position.set(0, 0.78, 0);
  bsc.add(uvLight);

  // Laminar Airflow Particles (Zero-GC Instanced/Points)
  const flowCount = 96;
  const flowPos = new Float32Array(flowCount * 3);
  for (let i = 0; i < flowCount; i++) {
    flowPos[i * 3] = (Math.random() - 0.5) * 1.15;
    flowPos[i * 3 + 1] = 0.08 + Math.random() * 0.92;
    flowPos[i * 3 + 2] = (Math.random() - 0.5) * 0.52;
  }
  const flowGeo = new THREE.BufferGeometry();
  flowGeo.setAttribute('position', new THREE.BufferAttribute(flowPos, 3));
  const flowMat = new THREE.PointsMaterial({
    color: 0x38bdf8,
    size: 0.026,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const flowPoints = new THREE.Points(flowGeo, flowMat);
  bsc.add(flowPoints);

  tagInteractive(bsc, {
    station: 1,
    action: 'toggleUV',
    label: 'ตู้ปลอดเชื้อ BSL-2 Biosafety Cabinet (คลิกเพื่อเปิด/ปิดหลอด UV-C)'
  });
  root.add(bsc);

  // --- 1C. Benchtop Autoclave Sterilizer (Far Right) ---
  const autoclave = new THREE.Group();
  autoclave.position.set(1.48, 0, 0.14);

  const acBody = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.56, 0.68), mats.whiteEnamel);
  acBody.position.y = 0.28;
  acBody.castShadow = true;
  autoclave.add(acBody);

  const acDoorRing = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.05, 28), mats.brushedSteel);
  acDoorRing.rotation.x = Math.PI / 2;
  acDoorRing.position.set(0, 0.3, 0.34);
  autoclave.add(acDoorRing);

  const acWindowMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    emissive: 0xf97316,
    emissiveIntensity: 0.05,
    roughness: 0.2
  });
  const acWindow = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.06, 24), acWindowMat);
  acWindow.rotation.x = Math.PI / 2;
  acWindow.position.set(0, 0.3, 0.345);
  autoclave.add(acWindow);

  const acLedMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x10b981,
    emissiveIntensity: 1.4
  });
  const acLed = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 12), acLedMat);
  acLed.position.set(0.22, 0.48, 0.345);
  autoclave.add(acLed);

  tagInteractive(autoclave, {
    station: 1,
    action: 'runAutoclave',
    label: 'เครื่องนึ่งฆ่าเชื้อ Autoclave 121°C / 15 psi (คลิกเพื่อเริ่มรอบฆ่าเชื้อ)'
  });
  root.add(autoclave);

  const hotspots = [
    createHotspotPulse(-1.15, 0.98, 0.18, 0x38bdf8, 's1_objective', {
      station: 1,
      action: 'cycleObjective',
      label: '🎯 Hotspot: คลิกหมุนเลนส์วัตถุกล้องจุลทรรศน์'
    }),
    createHotspotPulse(0.28, 1.35, 0.18, 0xa855f7, 's1_bsc_ac', {
      station: 1,
      action: 'toggleUV',
      label: '🎯 Hotspot: คลิกควบคุมตู้ BSL-2 (UV-C / Airflow)'
    }),
    createHotspotPulse(1.48, 0.65, 0.14, 0xf59e0b, 's1_bsc_ac', {
      station: 1,
      action: 'runAutoclave',
      label: '🎯 Hotspot: คลิกเริ่มรอบ Autoclave 121°C / 15 psi'
    })
  ];
  hotspots.forEach((h) => root.add(h));

  function update(dt, elapsed) {
    // Smooth turret rotation
    state.currentTurretAngle += (state.targetTurretAngle - state.currentTurretAngle) * Math.min(1, dt * 8);
    turretGroup.rotation.y = state.currentTurretAngle;

    // Stage vertical focus position (0.24..0.38)
    const targetStageY = 0.23 + (state.focusPercent / 100) * 0.16;
    stageGroup.position.y += (targetStageY - stageGroup.position.y) * Math.min(1, dt * 10);
    focusKnob.rotation.x = (state.focusPercent / 100) * Math.PI * 3;

    // UV-C lamp & light
    const targetUv = state.uvOn ? 2.6 : 0;
    uvMat.emissiveIntensity += (targetUv - uvMat.emissiveIntensity) * Math.min(1, dt * 8);
    uvLight.intensity = state.uvOn ? 2.2 + Math.sin(elapsed * 6) * 0.18 : 0;

    // Laminar Airflow particles
    flowPoints.visible = state.airflowOn;
    if (state.airflowOn) {
      const posAttr = flowGeo.attributes.position;
      const arr = posAttr.array;
      for (let i = 0; i < flowCount; i++) {
        arr[i * 3 + 1] -= dt * 0.48;
        if (arr[i * 3 + 1] < 0.06) {
          arr[i * 3 + 1] = 0.98;
        }
      }
      posAttr.needsUpdate = true;
    }

    // Autoclave cycle
    if (state.autoclaveRunning) {
      state.autoclaveProgress = Math.min(100, state.autoclaveProgress + dt * 14);
      const ratio = state.autoclaveProgress / 100;
      state.autoclaveTemp = 26 + ratio * 95; // up to 121°C
      state.autoclavePsi = ratio * 15; // up to 15 psi
      acWindowMat.emissiveIntensity = 0.4 + Math.sin(elapsed * 5) * 0.25 + ratio * 1.1;
      acLedMat.color.setHex(0xf59e0b);
      acLedMat.emissive.setHex(0xf59e0b);
      if (state.autoclaveProgress >= 100) {
        state.autoclaveRunning = false;
        acLedMat.color.setHex(0x10b981);
        acLedMat.emissive.setHex(0x10b981);
      }
    } else {
      acWindowMat.emissiveIntensity = Math.max(0.05, acWindowMat.emissiveIntensity - dt * 0.8);
    }

    updateHotspots(hotspots, elapsed);
  }

  return { group: root, state, hotspots, update };
}

/* ============================================================================
 * STATION 2: 3D Chemistry Fume Hood & Titration/MSDS Bench (Weeks 8–12)
 * ========================================================================== */
function buildStation2(mats) {
  const root = new THREE.Group();
  root.add(buildLabBench(mats, 4.1, 1.8));

  const state = {
    sashPercent: 42, // optimal 30..55% -> 80..120 fpm
    faceVelocityFpm: 102,
    titrantMl: 0.0, // 0..50 mL NaOH into 25 mL 0.1M HCl
    pH: 1.0,
    dripping: false,
    dripTimer: 0,
    selectedMsds: 'HCl'
  };

  // Helper: strong acid (25 mL 0.1M HCl) + strong base (0.1M NaOH) pH curve
  function computePH(volMl) {
    const vAcid = 25.0;
    const diff = vAcid - volMl;
    const total = vAcid + volMl;
    if (Math.abs(diff) < 0.05) return 7.0;
    if (diff > 0) {
      const hConc = (diff * 0.1) / total;
      return Math.max(1.0, -Math.log10(hConc));
    } else {
      const ohConc = (-diff * 0.1) / total;
      const pOH = -Math.log10(ohConc);
      return Math.min(13.0, 14.0 - pOH);
    }
  }

  // --- 2A. Chemical Fume Hood (Left) ---
  const hood = new THREE.Group();
  hood.position.set(-0.92, 0, -0.08);

  const hoodBack = new THREE.Mesh(new THREE.BoxGeometry(1.52, 1.32, 0.08), mats.whiteEnamel);
  hoodBack.position.set(0, 0.66, -0.38);
  hood.add(hoodBack);

  const hoodTop = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.22, 0.84), mats.whiteEnamel);
  hoodTop.position.set(0, 1.38, 0);
  hood.add(hoodTop);

  // Exhaust duct chimney
  const duct = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.4, 20), mats.brushedSteel);
  duct.position.set(0, 1.65, -0.1);
  hood.add(duct);

  [-0.74, 0.74].forEach((sx) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.3, 0.8), mats.whiteEnamel);
    wall.position.set(sx, 0.65, 0);
    hood.add(wall);
  });

  // Fume hood status LED bar
  const hoodLedMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x10b981,
    emissiveIntensity: 1.6
  });
  const hoodLed = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.035, 0.03), hoodLedMat);
  hoodLed.position.set(0, 1.38, 0.42);
  hood.add(hoodLed);

  // Movable Glass Sash
  const sashGroup = new THREE.Group();
  sashGroup.position.set(0, 0.62, 0.39);
  const sashGlass = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.92, 0.022), mats.sashGlass);
  sashGroup.add(sashGlass);
  const sashHandle = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.045, 0.045), mats.darkMetal);
  sashHandle.position.y = -0.46;
  sashGroup.add(sashHandle);
  hood.add(sashGroup);

  // Exhaust Airflow Particles inside hood
  const exhaustCount = 72;
  const exhaustPos = new Float32Array(exhaustCount * 3);
  for (let i = 0; i < exhaustCount; i++) {
    exhaustPos[i * 3] = (Math.random() - 0.5) * 1.2;
    exhaustPos[i * 3 + 1] = 0.08 + Math.random() * 1.1;
    exhaustPos[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
  }
  const exhaustGeo = new THREE.BufferGeometry();
  exhaustGeo.setAttribute('position', new THREE.BufferAttribute(exhaustPos, 3));
  const exhaustMat = new THREE.PointsMaterial({
    color: 0x34d399,
    size: 0.025,
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const exhaustPoints = new THREE.Points(exhaustGeo, exhaustMat);
  hood.add(exhaustPoints);

  tagInteractive(hood, {
    station: 2,
    action: 'optimizeSash',
    label: 'ตู้ดูดควัน Chemical Fume Hood (คลิกเพื่อปรับ Sash สู่ช่วงปลอดภัย 100 fpm)'
  });
  root.add(hood);

  // --- 2B. Borosilicate Titration Stand (Center-Right) ---
  const titration = new THREE.Group();
  titration.position.set(0.45, 0, 0.15);

  const standBase = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.035, 0.36), mats.darkMetal);
  standBase.position.y = 0.018;
  titration.add(standBase);

  // Magnetic Stirrer Plate
  const stirrerPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.05, 24), mats.whiteEnamel);
  stirrerPlate.position.set(0.05, 0.06, 0.02);
  titration.add(stirrerPlate);

  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.25, 14), mats.brushedSteel);
  rod.position.set(-0.14, 0.64, -0.08);
  titration.add(rod);

  const clampArm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.022, 0.022), mats.brushedSteel);
  clampArm.position.set(-0.04, 0.88, -0.02);
  titration.add(clampArm);

  // 50 mL Graduated Borosilicate Burette
  const burette = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.72, 20, 1, true), mats.borosilicate);
  burette.position.set(0.05, 0.88, 0.02);
  titration.add(burette);

  // Burette Liquid Column
  const buretteLiqMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    roughness: 0.1,
    transparent: true,
    opacity: 0.65
  });
  const buretteLiquid = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.62, 16), buretteLiqMat);
  buretteLiquid.position.set(0.05, 0.86, 0.02);
  titration.add(buretteLiquid);

  // Stopcock Valve
  const stopcock = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.022, 0.022), mats.safetyRed);
  stopcock.position.set(0.05, 0.51, 0.02);
  titration.add(stopcock);

  // Falling Droplet
  const droplet = new THREE.Mesh(
    new THREE.SphereGeometry(0.013, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.9 })
  );
  droplet.position.set(0.05, 0.46, 0.02);
  droplet.visible = false;
  titration.add(droplet);

  // Erlenmeyer Flask (Borosilicate Glass)
  const flaskBody = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.135, 0.24, 28, 1, true), mats.borosilicate);
  flaskBody.position.set(0.05, 0.21, 0.02);
  titration.add(flaskBody);

  const flaskNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.045, 0.09, 24, 1, true), mats.borosilicate);
  flaskNeck.position.set(0.05, 0.37, 0.02);
  titration.add(flaskNeck);

  // Color-changing Titration Liquid inside Flask
  const flaskLiqMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    emissive: 0x000000,
    emissiveIntensity: 0.25,
    roughness: 0.12,
    transparent: true,
    opacity: 0.86
  });
  const flaskLiquid = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.128, 0.11, 24), flaskLiqMat);
  flaskLiquid.position.set(0.05, 0.145, 0.02);
  titration.add(flaskLiquid);

  // Magnetic Stir Bar spinning inside flask
  const stirBar = new THREE.Mesh(new THREE.CapsuleGeometry(0.009, 0.045, 6, 10), mats.whiteEnamel);
  stirBar.rotation.z = Math.PI / 2;
  stirBar.position.set(0.05, 0.1, 0.02);
  titration.add(stirBar);

  tagInteractive(titration, {
    station: 2,
    action: 'dripTitration',
    label: 'ชุดไทเทรตแก้วโบโรซิลิเกต (คลิกเพื่อหยด NaOH 0.1M +1 mL)'
  });
  root.add(titration);

  // --- 2C. 3D MSDS / GHS Reagent Bottles (Far Right) ---
  const bottlesData = [
    { key: 'HCl', x: 1.22, color: 0xf59e0b, label: 'ขวดกรด HCl 37% (GHS05 กัดกร่อน · คลิกดู MSDS)' },
    { key: 'NaOH', x: 1.48, color: 0x3b82f6, label: 'ขวดด่าง NaOH 0.1M (GHS05 กัดกร่อน · คลิกดู MSDS)' },
    { key: 'Ethanol', x: 1.74, color: 0xef4444, label: 'ขวด Ethanol 95% (GHS02 ไวไฟ · คลิกดู MSDS)' }
  ];
  bottlesData.forEach((b) => {
    const bGroup = new THREE.Group();
    bGroup.position.set(b.x, 0, 0.16);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.24, 20), mats.borosilicate);
    body.position.y = 0.12;
    bGroup.add(body);

    const inner = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.075, 0.17, 18),
      new THREE.MeshStandardMaterial({ color: b.color, roughness: 0.25, transparent: true, opacity: 0.78 })
    );
    inner.position.y = 0.095;
    bGroup.add(inner);

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.06, 16), mats.darkMetal);
    cap.position.y = 0.27;
    bGroup.add(cap);

    // GHS Diamond badge
    const diamond = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, 0.055, 0.008),
      new THREE.MeshStandardMaterial({ color: b.color, emissive: b.color, emissiveIntensity: 0.45 })
    );
    diamond.rotation.z = Math.PI / 4;
    diamond.position.set(0, 0.14, 0.086);
    bGroup.add(diamond);

    tagInteractive(bGroup, {
      station: 2,
      action: 'inspectMsds',
      msdsKey: b.key,
      label: b.label
    });
    root.add(bGroup);
  });

  const hotspots = [
    createHotspotPulse(-0.92, 1.56, 0.25, 0x10b981, 's2_sash', {
      station: 2,
      action: 'optimizeSash',
      label: '🎯 Hotspot: คลิกปรับกระจก Fume Hood สู่ 80–120 fpm'
    }),
    createHotspotPulse(0.5, 1.32, 0.17, 0xf472b6, 's2_titrate', {
      station: 2,
      action: 'dripTitration',
      label: '🎯 Hotspot: คลิกหยด NaOH ไทเทรตถึงจุดยุติสีชมพู'
    }),
    createHotspotPulse(1.48, 0.38, 0.16, 0xf59e0b, 's2_msds', {
      station: 2,
      action: 'inspectMsds',
      msdsKey: 'HCl',
      label: '🎯 Hotspot: คลิกตรวจฉลาก MSDS / GHS'
    })
  ];
  hotspots.forEach((h) => root.add(h));

  // Pre-allocated colors for zero-GC lerp
  const _colClear = new THREE.Color(0xdbeafe);
  const _colFaintPink = new THREE.Color(0xf9a8d4);
  const _colMagenta = new THREE.Color(0xec4899);
  const _colWork = new THREE.Color();

  function update(dt, elapsed) {
    // Sash vertical animation (10%..100%)
    const targetSashY = 0.48 + (state.sashPercent / 100) * 0.54;
    sashGroup.position.y += (targetSashY - sashGroup.position.y) * Math.min(1, dt * 8);

    // Face velocity model: inversely proportional to sash opening
    // At 42% sash -> ~102 fpm; at 80% -> ~58 fpm (danger); at 15% -> ~165 fpm (turbulent)
    state.faceVelocityFpm = Math.round(Math.max(40, Math.min(190, 4280 / (state.sashPercent + 0.5))));
    const inSafeZone = state.faceVelocityFpm >= 80 && state.faceVelocityFpm <= 120;
    const ledHex = inSafeZone ? 0x10b981 : state.faceVelocityFpm < 80 ? 0xef4444 : 0xf59e0b;
    hoodLedMat.color.setHex(ledHex);
    hoodLedMat.emissive.setHex(ledHex);

    // Exhaust particles moving upward into duct
    const posAttr = exhaustGeo.attributes.position;
    const arr = posAttr.array;
    const speed = 0.35 + (state.faceVelocityFpm / 120) * 0.45;
    for (let i = 0; i < exhaustCount; i++) {
      arr[i * 3 + 1] += dt * speed;
      if (arr[i * 3 + 1] > 1.22) arr[i * 3 + 1] = 0.08;
    }
    posAttr.needsUpdate = true;
    exhaustMat.color.setHex(ledHex);

    // Continuous dripping if enabled
    if (state.dripping && state.titrantMl < 50) {
      state.titrantMl = Math.min(50, state.titrantMl + dt * 3.2);
      droplet.visible = true;
      droplet.position.y = 0.46 - ((elapsed * 3.5) % 1) * 0.28;
      stopcock.rotation.y = Math.PI / 2;
    } else if (state.dripTimer > 0) {
      state.dripTimer -= dt;
      droplet.visible = true;
      droplet.position.y = 0.46 - (1 - state.dripTimer / 0.35) * 0.28;
      stopcock.rotation.y = Math.PI / 3;
    } else {
      droplet.visible = false;
      stopcock.rotation.y = 0;
    }

    // Update pH & Phenolphthalein color
    state.pH = computePH(state.titrantMl);
    if (state.pH < 8.0) {
      _colWork.copy(_colClear);
      flaskLiqMat.emissive.setHex(0x000000);
    } else if (state.pH < 9.5) {
      const t = (state.pH - 8.0) / 1.5;
      _colWork.copy(_colClear).lerp(_colFaintPink, t);
      flaskLiqMat.emissive.setHex(0xdb2777);
      flaskLiqMat.emissiveIntensity = t * 0.28;
    } else {
      const t = Math.min(1, (state.pH - 9.5) / 2.0);
      _colWork.copy(_colFaintPink).lerp(_colMagenta, t);
      flaskLiqMat.emissive.setHex(0xec4899);
      flaskLiqMat.emissiveIntensity = 0.3 + t * 0.35;
    }
    flaskLiqMat.color.copy(_colWork);

    // Burette & Flask liquid scale
    const fracUsed = state.titrantMl / 50;
    buretteLiquid.scale.y = Math.max(0.05, 1 - fracUsed * 0.92);
    buretteLiquid.position.y = 0.55 + buretteLiquid.scale.y * 0.31;
    flaskLiquid.scale.y = 0.8 + fracUsed * 0.55;
    flaskLiquid.position.y = 0.09 + flaskLiquid.scale.y * 0.055;

    // Spin magnetic stir bar
    stirBar.rotation.y = elapsed * 10;

    updateHotspots(hotspots, elapsed);
  }

  return { group: root, state, hotspots, update };
}

/* ============================================================================
 * STATION 3: 3D Modern Physics Laser Optics & High-Volt LOTO Bench (Weeks 13–15)
 * ========================================================================== */
function buildStation3(mats) {
  const root = new THREE.Group();
  root.add(buildLabBench(mats, 4.1, 1.8));

  const state = {
    laserOn: true,
    wavelengthNm: 632.8, // 632.8 red, 532 green, 450 blue
    beamStopEngaged: false,
    lotoLocked: false, // true = Safe 0V locked with padlock; false = Energized 380V
    voltageV: 380,
    freqHz: 50
  };

  // --- 3A. Optical Breadboard & Volumetric Laser Bench (Left-Center) ---
  const optBench = new THREE.Group();
  optBench.position.set(-0.62, 0, 0.12);

  const breadboard = new THREE.Mesh(
    new THREE.BoxGeometry(2.35, 0.07, 0.95),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.32, metalness: 0.82 })
  );
  breadboard.position.y = 0.035;
  optBench.add(breadboard);

  // Laser Emitter Housing
  const emitter = new THREE.Group();
  emitter.position.set(-0.92, 0.28, 0);
  const laserTube = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.42, 20), mats.darkMetal);
  laserTube.rotation.z = Math.PI / 2;
  emitter.add(laserTube);
  const laserPost = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.24, 16), mats.brushedSteel);
  laserPost.position.y = -0.14;
  emitter.add(laserPost);
  const laserWarningBand = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.06, 20), mats.safetyYellow);
  laserWarningBand.rotation.z = Math.PI / 2;
  laserWarningBand.position.x = 0.12;
  emitter.add(laserWarningBand);

  tagInteractive(emitter, {
    station: 3,
    action: 'toggleLaser',
    label: 'เลเซอร์ Class 3B He-Ne / Diode (คลิกเพื่อเปิด/ปิดลำแสง)'
  });
  optBench.add(emitter);

  // Optical Focusing Lens
  const lensGroup = new THREE.Group();
  lensGroup.position.set(-0.22, 0.28, 0);
  const lensRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 12, 24), mats.darkMetal);
  lensRing.rotation.y = Math.PI / 2;
  lensGroup.add(lensRing);
  const lensGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.02, 24), mats.borosilicate);
  lensGlass.rotation.z = Math.PI / 2;
  lensGroup.add(lensGlass);
  const lensPost = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.026, 0.18, 14), mats.brushedSteel);
  lensPost.position.y = -0.17;
  lensGroup.add(lensPost);
  optBench.add(lensGroup);

  // Animated Mechanical Beam-Stop Interlock
  const beamStopGroup = new THREE.Group();
  beamStopGroup.position.set(0.32, 0.28, 0);
  const stopBase = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.18), mats.darkMetal);
  stopBase.position.y = -0.18;
  beamStopGroup.add(stopBase);

  const stopBlade = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.22, 0.22), mats.safetyYellow);
  stopBlade.position.set(0, -0.12, 0); // moves up to y=0 when engaged
  beamStopGroup.add(stopBlade);

  const interlockLedMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 1.5
  });
  const interlockLed = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 12), interlockLedMat);
  interlockLed.position.set(0, -0.16, 0.1);
  beamStopGroup.add(interlockLed);

  tagInteractive(beamStopGroup, {
    station: 3,
    action: 'toggleBeamStop',
    label: 'ชุดกั้นลำแสง Beam-Stop Interlock (คลิกเพื่อเปิด/ปิดระบบนิรภัย)'
  });
  optBench.add(beamStopGroup);

  // Photodiode Target Detector (Right end of optical bench)
  const detector = new THREE.Group();
  detector.position.set(0.95, 0.28, 0);
  const detBox = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.22), mats.darkMetal);
  detector.add(detBox);
  const detSensorMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    emissive: 0xef4444,
    emissiveIntensity: 1.4
  });
  const detSensor = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 20), detSensorMat);
  detSensor.rotation.z = Math.PI / 2;
  detSensor.position.x = -0.075;
  detector.add(detSensor);
  const detPost = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.028, 0.16, 14), mats.brushedSteel);
  detPost.position.y = -0.18;
  detector.add(detPost);
  optBench.add(detector);

  // Volumetric Laser Beam (Upstream: emitter -> beamStop; Downstream: beamStop -> detector)
  const coreMat = new THREE.MeshBasicMaterial({ color: 0xff2244 });
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xff0033,
    transparent: true,
    opacity: 0.34,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const beamUpCore = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.04, 12), coreMat);
  beamUpCore.rotation.z = Math.PI / 2;
  beamUpCore.position.set(-0.2, 0.28, 0);
  optBench.add(beamUpCore);

  const beamUpHalo = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.04, 14), haloMat);
  beamUpHalo.rotation.z = Math.PI / 2;
  beamUpHalo.position.set(-0.2, 0.28, 0);
  optBench.add(beamUpHalo);

  const beamDownCore = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.62, 12), coreMat);
  beamDownCore.rotation.z = Math.PI / 2;
  beamDownCore.position.set(0.62, 0.28, 0);
  optBench.add(beamDownCore);

  const beamDownHalo = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.62, 14), haloMat);
  beamDownHalo.rotation.z = Math.PI / 2;
  beamDownHalo.position.set(0.62, 0.28, 0);
  optBench.add(beamDownHalo);

  const laserPointLight = new THREE.PointLight(0xff2244, 1.5, 2.2);
  laserPointLight.position.set(0.3, 0.32, 0.15);
  optBench.add(laserPointLight);

  root.add(optBench);

  // --- 3B. High-Voltage 380V Panel with Animated LOTO Padlock (Right) ---
  const hvPanel = new THREE.Group();
  hvPanel.position.set(1.28, 0, -0.05);

  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(0.78, 1.18, 0.42), mats.darkMetal);
  cabinet.position.y = 0.59;
  cabinet.castShadow = true;
  hvPanel.add(cabinet);

  // Yellow High-Voltage Warning Triangle Plate
  const warnPlate = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.015), mats.safetyYellow);
  warnPlate.rotation.z = Math.PI / 4;
  warnPlate.position.set(0, 0.92, 0.215);
  hvPanel.add(warnPlate);

  // Top Strobe Beacon
  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 2.0
  });
  const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.13, 18), beaconMat);
  beacon.position.set(0, 1.24, 0);
  hvPanel.add(beacon);

  // Breaker Lever
  const breakerPivot = new THREE.Group();
  breakerPivot.position.set(-0.1, 0.56, 0.21);
  const breakerHandle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.05), mats.safetyRed);
  breakerHandle.position.set(0, 0.08, 0.05);
  breakerPivot.add(breakerHandle);
  hvPanel.add(breakerPivot);

  // Animated LOTO Red Padlock + Danger Tag
  const lotoGroup = new THREE.Group();
  lotoGroup.position.set(0.14, 0.54, 0.28);

  const lockBody = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.13, 0.05), mats.safetyRed);
  lotoGroup.add(lockBody);

  const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.01, 10, 18, Math.PI), mats.brushedSteel);
  shackle.position.y = 0.065;
  lotoGroup.add(shackle);

  const dangerTag = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.15, 0.01), mats.safetyYellow);
  dangerTag.position.set(0, -0.15, 0.01);
  lotoGroup.add(dangerTag);

  hvPanel.add(lotoGroup);

  tagInteractive(hvPanel, {
    station: 3,
    action: 'toggleLoto',
    label: 'ตู้ไฟฟ้าแรงสูง 380V + กุญแจ LOTO (คลิกเพื่อล็อก/ปลดล็อก Lockout/Tagout)'
  });
  root.add(hvPanel);

  const hotspots = [
    createHotspotPulse(-0.3, 0.54, 0.12, 0xfacc15, 's3_beamstop', {
      station: 3,
      action: 'toggleBeamStop',
      label: '🎯 Hotspot: คลิกเปิด Beam-Stop Interlock กั้นลำแสงเลเซอร์'
    }),
    createHotspotPulse(1.28, 1.38, 0.05, 0xf43f5e, 's3_loto', {
      station: 3,
      action: 'toggleLoto',
      label: '🎯 Hotspot: คลิกตู้ไฟแรงสูง 380V เพื่อล็อกกุญแจ LOTO'
    })
  ];
  hotspots.forEach((h) => root.add(h));

  function getLaserHex(nm) {
    if (nm === 532) return 0x22c55e;
    if (nm === 450) return 0x3b82f6;
    return 0xff2244;
  }

  function update(dt, elapsed) {
    const hex = getLaserHex(state.wavelengthNm);
    coreMat.color.setHex(hex);
    haloMat.color.setHex(hex);
    laserPointLight.color.setHex(hex);

    // Beam-stop blade animation
    const targetBladeY = state.beamStopEngaged ? 0.0 : -0.17;
    stopBlade.position.y += (targetBladeY - stopBlade.position.y) * Math.min(1, dt * 10);

    const beamActive = state.laserOn && !state.lotoLocked;
    beamUpCore.visible = beamActive;
    beamUpHalo.visible = beamActive;
    const downActive = beamActive && !state.beamStopEngaged;
    beamDownCore.visible = downActive;
    beamDownHalo.visible = downActive;

    haloMat.opacity = beamActive ? 0.28 + Math.sin(elapsed * 12) * 0.08 : 0;
    laserPointLight.intensity = beamActive ? 1.6 : 0;

    detSensorMat.emissive.setHex(downActive ? hex : 0x1e293b);
    detSensorMat.emissiveIntensity = downActive ? 2.0 : 0.1;

    const safeInterlockHex = state.beamStopEngaged ? 0x10b981 : 0xef4444;
    interlockLedMat.color.setHex(safeInterlockHex);
    interlockLedMat.emissive.setHex(safeInterlockHex);

    // LOTO Padlock & Breaker animation
    state.voltageV = state.lotoLocked ? 0 : 380;
    const targetBreakerRot = state.lotoLocked ? 0.72 : -0.35;
    breakerPivot.rotation.x += (targetBreakerRot - breakerPivot.rotation.x) * Math.min(1, dt * 8);

    const targetLotoX = state.lotoLocked ? -0.1 : 0.24;
    const targetLotoZ = state.lotoLocked ? 0.29 : 0.24;
    lotoGroup.position.x += (targetLotoX - lotoGroup.position.x) * Math.min(1, dt * 8);
    lotoGroup.position.z += (targetLotoZ - lotoGroup.position.z) * Math.min(1, dt * 8);
    lotoGroup.rotation.z = state.lotoLocked ? Math.sin(elapsed * 2) * 0.04 : 0;

    if (state.lotoLocked) {
      beaconMat.color.setHex(0x10b981);
      beaconMat.emissive.setHex(0x10b981);
      beaconMat.emissiveIntensity = 1.2;
    } else {
      beaconMat.color.setHex(0xef4444);
      beaconMat.emissive.setHex(0xef4444);
      beaconMat.emissiveIntensity = 1.0 + Math.abs(Math.sin(elapsed * 6)) * 2.2;
    }

    updateHotspots(hotspots, elapsed);
  }

  return { group: root, state, hotspots, update };
}

export function createAllStations() {
  const mats = createSharedMaterials();
  return {
    1: buildStation1(mats),
    2: buildStation2(mats),
    3: buildStation3(mats)
  };
}
