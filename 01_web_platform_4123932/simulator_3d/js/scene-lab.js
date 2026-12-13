import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { LabPBRRealism } from './pbr-realism-upgrade.js?v=202705';

/**
 * Full 3D PBR Science Laboratory Scene Builder
 * Includes: Central Lab Bench, Fume Hood, 4-Zone Chemical Cabinets,
 * 5-Bin Hazardous Waste Station, Emergency Station (Eyewash/Shower/Extinguishers/Alarm/Spill Kit),
 * SDS Board, Exit Door, ESPreL Hazard Props, and Particle FX.
 */
export class LabScene3D {
  constructor(container) {
    this.container = container;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b1325);
    this.scene.fog = new THREE.FogExp2(0x0b1325, 0.028);

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(48, w / h, 0.1, 100);
    this.camera.position.set(0, 6.2, 10.5);

    try {
      this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (err) {
      const fb = document.getElementById('sim-webgl-fallback');
      if (fb) fb.classList.remove('hidden');
      throw err;
    }
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    container.appendChild(this.renderer.domElement);

    this.renderer.domElement.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.maxPolarAngle = Math.PI / 2.04;
    this.controls.minDistance = 2.2;
    this.controls.maxDistance = 17;
    this.controls.target.set(0, 1.2, 0);

    // Camera transition state
    this.camLerp = { active: false, pos: new THREE.Vector3(), target: new THREE.Vector3() };

    // Registry of interactive objects
    this.interactables = [];
    this.namedGroups = {};
    this.hazardMarkers = {};
    this.bottleMeshes = {};
    this.equipmentGroup = new THREE.Group();
    this.scene.add(this.equipmentGroup);

    // Particle FX pools (fire, smoke, water)
    this.fx = {
      fireActive: false,
      spillActive: false,
      waterActive: false,
      smokeTimer: 0,
      smokePos: new THREE.Vector3(0, 1.3, 0),
      particles: []
    };

    this._setupLights();
    this._buildRoom();
    this._buildCentralBench();
    this._buildFumeHood();
    this._buildChemicalCabinets();
    this._buildWasteStation();
    this._buildEmergencyStation();
    this._buildSDSBoardAndExit();
    this._buildBioPhysicsZones();
    this._buildDynamicFXMeshes();
    this.realism = new LabPBRRealism(this);

    window.addEventListener('resize', () => this._onResize());
  }

  setLightingPreset(mode) {
    if (this.realism) this.realism.setLightingPreset(mode);
  }

  _setupLights() {
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.75);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight(0xffffff, 1.25);
    key.position.set(5, 11, 7);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 30;
    const d = 9;
    key.shadow.camera.left = -d;
    key.shadow.camera.right = d;
    key.shadow.camera.top = d;
    key.shadow.camera.bottom = -d;
    key.shadow.bias = -0.0005;
    this.scene.add(key);

    // Overhead fluorescent ceiling glow strips
    const fill1 = new THREE.PointLight(0x38bdf8, 0.6, 14);
    fill1.position.set(-4, 4.2, -1);
    this.scene.add(fill1);

    const fill2 = new THREE.PointLight(0x34d399, 0.5, 14);
    fill2.position.set(4, 4.2, 1);
    this.scene.add(fill2);
  }

  _registerInteractable(mesh, meta) {
    mesh.userData = { ...mesh.userData, ...meta, interactive: true };
    this.interactables.push(mesh);
    if (meta.id) this.namedGroups[meta.id] = mesh;
  }

  _makeLabelSprite(text, bgColor = '#0f172a', borderColor = '#38bdf8') {
    const canvas = document.createElement('canvas');
    canvas.width = 384;
    canvas.height = 96;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.roundRect(6, 6, 372, 84, 18);
    ctx.fill();
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 30px Sarabun, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 192, 48);

    const tex = new THREE.CanvasTexture(canvas);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(1.6, 0.4, 1);
    return sprite;
  }

  _buildRoom() {
    // Floor
    const floorGeo = new THREE.PlaneGeometry(14, 10);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.45,
      metalness: 0.15
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    const grid = new THREE.GridHelper(14, 28, 0x334155, 0x1e293b);
    grid.position.y = 0.005;
    this.scene.add(grid);

    // Walls (Back, Left, Right)
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x162238, roughness: 0.85, metalness: 0.05 });
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(14, 4.6, 0.2), wallMat);
    backWall.position.set(0, 2.3, -4.2);
    backWall.receiveShadow = true;
    this.scene.add(backWall);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 4.6, 10), wallMat);
    leftWall.position.set(-6.2, 2.3, 0.7);
    leftWall.receiveShadow = true;
    this.scene.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 4.6, 10), wallMat);
    rightWall.position.set(6.2, 2.3, 0.7);
    rightWall.receiveShadow = true;
    this.scene.add(rightWall);

    // Safety yellow floor tape around emergency zone
    const tapeMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const tape = new THREE.Mesh(new THREE.RingGeometry(0.85, 0.95, 32), tapeMat);
    tape.rotation.x = -Math.PI / 2;
    tape.position.set(-4.7, 0.01, 2.8);
    this.scene.add(tape);
  }

  _buildCentralBench() {
    const benchGroup = new THREE.Group();
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6, metalness: 0.25 });
    const topMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.22, metalness: 0.35 });

    const base = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.88, 1.8), baseMat);
    base.position.set(0, 0.44, 0.6);
    base.castShadow = true;
    base.receiveShadow = true;
    benchGroup.add(base);

    const top = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.08, 2.0), topMat);
    top.position.set(0, 0.92, 0.6);
    top.castShadow = true;
    top.receiveShadow = true;
    benchGroup.add(top);

    // Stainless sink & faucet on right side of bench
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.2 });
    const sink = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.05, 0.55), steelMat);
    sink.position.set(2.15, 0.95, 0.6);
    benchGroup.add(sink);

    const faucet = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.36, 12), steelMat);
    faucet.position.set(2.15, 1.13, 0.35);
    benchGroup.add(faucet);

    const benchLabel = this._makeLabelSprite('โต๊ะปฏิบัติการกลาง (Lab Bench)', '#0f172a', '#10b981');
    benchLabel.position.set(0, 2.05, 0.6);
    benchGroup.add(benchLabel);

    this.scene.add(benchGroup);

    // Hazard Prop: Coffee Cup on lab bench (hz_food_drink)
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.06, 0.18, 16),
      new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 })
    );
    cup.position.set(1.8, 1.05, 0.9);
    cup.castShadow = true;
    this.scene.add(cup);
    this.namedGroups['prop_hz_food_drink'] = cup;

    // Hazard Prop: Unlabeled mystery bottle (hz_unlabeled)
    const mystery = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.24, 16),
      new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, transmission: 0.82, roughness: 0.1, transparent: true })
    );
    mystery.position.set(-2.2, 1.08, 0.4);
    mystery.castShadow = true;
    this.scene.add(mystery);
    this.namedGroups['prop_hz_unlabeled'] = mystery;
  }

  _buildFumeHood() {
    const group = new THREE.Group();
    group.position.set(-4.9, 0, -2.5);
    group.rotation.y = Math.PI / 2;

    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45, metalness: 0.2 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });

    const base = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.9, 1.0), bodyMat);
    base.position.y = 0.45;
    base.castShadow = true;
    group.add(base);

    const back = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.5, 0.14), bodyMat);
    back.position.set(0, 1.65, -0.43);
    group.add(back);

    const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.5, 1.0), bodyMat);
    sideL.position.set(-0.94, 1.65, 0);
    group.add(sideL);

    const sideR = sideL.clone();
    sideR.position.x = 0.94;
    group.add(sideR);

    const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.45, 1.05), darkMat);
    canopy.position.set(0, 2.58, 0);
    group.add(canopy);

    // Movable Glass Sash (starts dangerously high for ESPreL audit)
    const sashMat = new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      transmission: 0.72,
      roughness: 0.08,
      transparent: true,
      opacity: 0.65
    });
    const sash = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.85, 0.04), sashMat);
    sash.position.set(0, 2.02, 0.46);
    group.add(sash);
    this.namedGroups['fumehood_sash'] = sash;

    const label = this._makeLabelSprite('ตู้ดูดควัน (Fume Hood)', '#0f172a', '#38bdf8');
    label.position.set(0, 3.1, 0);
    group.add(label);

    this.scene.add(group);
  }

  _buildChemicalCabinets() {
    const zones = [
      { id: 'flammable', label: 'ตู้สารไวไฟ', color: 0xeab308, x: 1.5 },
      { id: 'acid', label: 'ตู้เก็บกรด', color: 0x2563eb, x: 2.85 },
      { id: 'base', label: 'ตู้เก็บเบส', color: 0x7c3aed, x: 4.2 },
      { id: 'oxidizer', label: 'ตู้สารออกซิไดซ์', color: 0x059669, x: 5.55 }
    ];

    this.cabinetSlots = {};

    zones.forEach((z) => {
      const grp = new THREE.Group();
      grp.position.set(z.x - 1.2, 0, -3.55);

      const mat = new THREE.MeshStandardMaterial({ color: z.color, roughness: 0.42, metalness: 0.35 });
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.05, 0.75), mat);
      cab.position.y = 1.025;
      cab.castShadow = true;
      cab.receiveShadow = true;
      grp.add(cab);

      // Shelf ledge in front for placed bottles
      const shelf = new THREE.Mesh(
        new THREE.BoxGeometry(1.12, 0.06, 0.38),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })
      );
      shelf.position.set(0, 1.05, 0.52);
      grp.add(shelf);

      const lbl = this._makeLabelSprite(z.label, '#0f172a', `#${z.color.toString(16).padStart(6, '0')}`);
      lbl.position.set(0, 2.38, 0.2);
      lbl.scale.set(1.2, 0.32, 1);
      grp.add(lbl);

      this._registerInteractable(cab, {
        id: `cabinet_${z.id}`,
        type: 'cabinet',
        zoneId: z.id,
        title: `${z.label} (คลิกเพื่อวางสารเคมีที่เลือก)`
      });

      this.cabinetSlots[z.id] = {
        worldPos: new THREE.Vector3(z.x - 1.2, 1.2, -3.02),
        count: 0
      };

      this.scene.add(grp);
    });
  }

  _buildWasteStation() {
    const bins = [
      { id: 'acid_base', label: '1. กรด-เบส', color: 0x2563eb, z: 0.1 },
      { id: 'non_halogen', label: '2. ตัวทำละลาย', color: 0xeab308, z: 1.0 },
      { id: 'heavy_metal', label: '3. โลหะหนัก', color: 0x9333ea, z: 1.9 },
      { id: 'broken_glass', label: '4. เศษแก้วแตก', color: 0x0891b2, z: 2.8 },
      { id: 'biohazard', label: '5. ขยะติดเชื้อ', color: 0xdc2626, z: 3.7 }
    ];

    bins.forEach((b) => {
      const grp = new THREE.Group();
      grp.position.set(5.2, 0, b.z);

      const binMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.24, 0.72, 18),
        new THREE.MeshStandardMaterial({ color: b.color, roughness: 0.45, metalness: 0.2 })
      );
      binMesh.position.y = 0.36;
      binMesh.castShadow = true;
      grp.add(binMesh);

      const lid = new THREE.Mesh(
        new THREE.CylinderGeometry(0.29, 0.29, 0.06, 18),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 })
      );
      lid.position.y = 0.75;
      grp.add(lid);

      const lbl = this._makeLabelSprite(b.label, '#0f172a', `#${b.color.toString(16).padStart(6, '0')}`);
      lbl.position.set(0, 1.15, 0);
      lbl.scale.set(1.05, 0.28, 1);
      grp.add(lbl);

      this._registerInteractable(binMesh, {
        id: `waste_${b.id}`,
        type: 'waste_bin',
        binId: b.id,
        title: `ถังคัดแยก: ${b.label}`
      });

      this.scene.add(grp);
    });
  }

  _buildEmergencyStation() {
    // 1. Safety Shower + Eyewash Station (-4.7, 0, 2.8)
    const ewGroup = new THREE.Group();
    ewGroup.position.set(-4.7, 0, 2.8);

    const greenPipeMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, metalness: 0.6, roughness: 0.3 });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.5, 14), greenPipeMat);
    pole.position.y = 1.25;
    ewGroup.add(pole);

    const showerHead = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.18, 16), new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 }));
    showerHead.position.set(0.32, 2.38, 0);
    ewGroup.add(showerHead);

    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.12, 0.14, 18), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.7, roughness: 0.2 }));
    bowl.position.set(0.32, 1.05, 0);
    ewGroup.add(bowl);

    const ewHit = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.4, 0.9), new THREE.MeshBasicMaterial({ visible: false }));
    ewHit.position.set(0.15, 1.2, 0);
    ewGroup.add(ewHit);
    this._registerInteractable(ewHit, {
      id: 'eyewash_station',
      type: 'emergency',
      title: 'สถานีอ่างล้างตาและฝักบัวฉุกเฉิน (Eyewash & Safety Shower)'
    });

    const ewLabel = this._makeLabelSprite('ฝักบัว & อ่างล้างตาฉุกเฉิน', '#064e3b', '#34d399');
    ewLabel.position.set(0.15, 2.8, 0);
    ewGroup.add(ewLabel);
    this.scene.add(ewGroup);

    // Hazard Prop: Blocking bucket in front of eyewash (hz_eyewash_blocked)
    const bucket = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.16, 0.38, 14),
      new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.6 })
    );
    bucket.position.set(-4.35, 0.19, 2.8);
    this.scene.add(bucket);
    this.namedGroups['prop_hz_eyewash_blocked'] = bucket;

    // 2. Fire Extinguisher (CO2 Red) + Water Extinguisher (Blue)
    const co2 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.13, 0.68, 16),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.5, roughness: 0.3 })
    );
    co2.position.set(-5.5, 0.34, 0.6);
    co2.castShadow = true;
    this.scene.add(co2);
    this._registerInteractable(co2, {
      id: 'extinguisher_co2',
      type: 'emergency',
      title: 'ถังดับเพลิงก๊าซ CO2 (สำหรับไฟเคมี Class B & ไฟฟ้า Class C)'
    });

    const co2Lbl = this._makeLabelSprite('ถังดับเพลิง CO2', '#7f1d1d', '#f87171');
    co2Lbl.position.set(-5.5, 1.05, 0.6);
    co2Lbl.scale.set(1.0, 0.26, 1);
    this.scene.add(co2Lbl);

    const waterExt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.12, 0.62, 16),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.5, roughness: 0.3 })
    );
    waterExt.position.set(-5.5, 0.31, 1.35);
    this.scene.add(waterExt);
    this._registerInteractable(waterExt, {
      id: 'extinguisher_water',
      type: 'emergency',
      title: 'ถังน้ำแรงดัน (ใช้เฉพาะไฟ Class A เท่านั้น)'
    });

    // 3. Emergency Alarm Pull-Box on Left Wall
    const alarm = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.26, 0.2),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x7f1d1d, emissiveIntensity: 0.6 })
    );
    alarm.position.set(-6.02, 1.55, 0.95);
    this.scene.add(alarm);
    this._registerInteractable(alarm, {
      id: 'emergency_alarm',
      type: 'emergency',
      title: 'ปุ่มกดสัญญาณเตือนภัยฉุกเฉิน (Emergency Alarm)'
    });

    // 4. Chemical Spill Kit Box (Yellow)
    const spillKit = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.42, 0.4),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 })
    );
    spillKit.position.set(-5.45, 0.21, -0.35);
    spillKit.castShadow = true;
    this.scene.add(spillKit);
    this._registerInteractable(spillKit, {
      id: 'spill_kit',
      type: 'emergency',
      title: 'ชุดเก็บกู้สารเคมีหกรั่วไหล (Chemical Spill Kit)'
    });

    const skLbl = this._makeLabelSprite('Spill Kit', '#713f12', '#facc15');
    skLbl.position.set(-5.45, 0.72, -0.35);
    skLbl.scale.set(0.85, 0.24, 1);
    this.scene.add(skLbl);
  }

  _buildSDSBoardAndExit() {
    // SDS Board on back wall
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 1.2, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 })
    );
    board.position.set(-0.2, 1.75, -4.06);
    this.scene.add(board);
    this._registerInteractable(board, {
      id: 'sds_board',
      type: 'emergency',
      title: 'บอร์ดเอกสาร SDS และแผนผังความปลอดภัยฉุกเฉิน'
    });

    const bLbl = this._makeLabelSprite('บอร์ด SDS & แผนฉุกเฉิน', '#0f172a', '#38bdf8');
    bLbl.position.set(-0.2, 2.6, -4.0);
    this.scene.add(bLbl);

    // Emergency Exit Door (back-right)
    const door = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 2.25, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.5 })
    );
    door.position.set(5.4, 1.125, -4.06);
    this.scene.add(door);

    const exitSign = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.2, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 0.9 })
    );
    exitSign.position.set(5.4, 2.45, -4.04);
    this.scene.add(exitSign);

    // Hazard Prop: Blocking box in front of exit (hz_blocked_exit)
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.65, 0.65),
      new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.8 })
    );
    box.position.set(5.1, 0.325, -3.2);
    box.castShadow = true;
    this.scene.add(box);
    this.namedGroups['prop_hz_blocked_exit'] = box;
  }

  _buildBioPhysicsZones() {
    // 1. Biology & Microbiology Station (Back-Left: BSC Class II + Microscope + Autoclave)
    const bioGrp = new THREE.Group();
    bioGrp.position.set(-2.5, 0, -3.45);

    const bscBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.45, 2.0, 0.78),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35, metalness: 0.25 })
    );
    bscBody.position.y = 1.0;
    bscBody.castShadow = true;
    bioGrp.add(bscBody);

    const bscGlow = new THREE.Mesh(
      new THREE.BoxGeometry(1.25, 0.72, 0.06),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.5 })
    );
    bscGlow.position.set(0, 1.32, 0.38);
    bioGrp.add(bscGlow);

    const autoclave = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.72, 18),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.2 })
    );
    autoclave.position.set(1.05, 0.36, 0.05);
    autoclave.castShadow = true;
    bioGrp.add(autoclave);

    const bioLbl = this._makeLabelSprite('โซนชีวะ & จุลชีวะ (BSC / Autoclave)', '#0c4a6e', '#38bdf8');
    bioLbl.position.set(0.3, 2.38, 0.15);
    bioGrp.add(bioLbl);

    this._registerInteractable(bscBody, {
      id: 'station_bio_micro',
      type: 'zone',
      title: 'ตู้ชีวนิรภัย BSC Class II & หม้อนึ่ง Autoclave (Lab 05–06)'
    });
    this.scene.add(bioGrp);

    // Load Real .glb 3D Models (Compound Microscope & BSL-2 Virus/Bacteria Microbes) via GLTFLoader
    this.gltfLoader = new GLTFLoader();
    this.loadedGlbMicrobes = null;

    this.gltfLoader.load('assets/models/microscope_lab.glb', (gltf) => {
      const model = gltf.scene;
      model.position.set(-1.35, 0.96, 0.15);
      model.scale.set(0.85, 0.85, 0.85);
      model.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          this._registerInteractable(child, {
            id: 'glb_microscope',
            type: 'zone',
            title: '🔬 โมเดล 3D (.glb) กล้องจุลทรรศน์แบบใช้แสง (Lab 05 ชีววิทยา)'
          });
        }
      });
      this.scene.add(model);
    }, undefined, () => {});

    this.gltfLoader.load('assets/models/microbes_bsl2.glb', (gltf) => {
      const model = gltf.scene;
      model.position.set(-2.5, 1.12, -3.18);
      model.scale.set(0.95, 0.95, 0.95);
      model.traverse((child) => {
        if (child.isMesh) {
          this._registerInteractable(child, {
            id: 'glb_microbes',
            type: 'zone',
            title: '🦠 โมเดล 3D (.glb) เชื้อจุลินทรีย์และไวรัส BSL-2 ในตู้ BSC (Lab 06)'
          });
        }
      });
      this.scene.add(model);
      this.loadedGlbMicrobes = model;
    }, undefined, () => {});

    // 2. Physics Station (Front-Right Bench: DC Power Supply, Oscilloscope, Laser Rail & Chained Gas Cylinder)
    const physGrp = new THREE.Group();
    physGrp.position.set(2.4, 0, 3.3);

    const physTable = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.86, 1.1),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.35 })
    );
    physTable.position.y = 0.43;
    physTable.castShadow = true;
    physGrp.add(physTable);

    // Oscilloscope / High-Volt DC box
    const scope = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.36, 0.35),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.5, roughness: 0.3 })
    );
    scope.position.set(-0.75, 1.04, 0);
    physGrp.add(scope);

    // Optical Laser Emitter + Glowing Green Beam + Beam Stop
    const emitter = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.16, 0.16),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.7, roughness: 0.25 })
    );
    emitter.position.set(-0.05, 0.98, 0.15);
    physGrp.add(emitter);

    const laserBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 1.05, 8),
      new THREE.MeshBasicMaterial({ color: 0x22c55e })
    );
    laserBeam.rotation.z = Math.PI / 2;
    laserBeam.position.set(0.52, 0.98, 0.15);
    physGrp.add(laserBeam);

    const beamStop = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.24, 0.24),
      new THREE.MeshStandardMaterial({ color: 0x020617, roughness: 0.6 })
    );
    beamStop.position.set(1.06, 0.98, 0.15);
    physGrp.add(beamStop);

    // Chained High-Pressure Gas Cylinder
    const gasCyl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.15, 1.35, 16),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.65, roughness: 0.28 })
    );
    gasCyl.position.set(1.65, 0.68, -0.2);
    physGrp.add(gasCyl);

    const physLbl = this._makeLabelSprite('โซนฟิสิกส์ (ไฟฟ้าแรงสูง & เลเซอร์)', '#1e1b4b', '#a855f7');
    physLbl.position.set(0.25, 1.85, 0);
    physGrp.add(physLbl);

    this._registerInteractable(physTable, {
      id: 'station_physics',
      type: 'zone',
      title: 'สถานีฟิสิกส์ — ไฟฟ้าแรงสูง LOTO, รางเลเซอร์ & ถังแก๊ส (Lab 07–08)'
    });
    this.scene.add(physGrp);
  }

  _buildDynamicFXMeshes() {
    // Emergency Fire Zone on central bench
    const fireGrp = new THREE.Group();
    fireGrp.position.set(-0.3, 1.02, 0.6);
    const flame1 = new THREE.Mesh(
      new THREE.ConeGeometry(0.28, 0.72, 12),
      new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.85 })
    );
    flame1.position.y = 0.36;
    const flame2 = new THREE.Mesh(
      new THREE.ConeGeometry(0.18, 0.5, 10),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.9 })
    );
    flame2.position.y = 0.25;
    fireGrp.add(flame1, flame2);
    fireGrp.visible = false;
    this.scene.add(fireGrp);
    this.namedGroups['fire_hazard_zone'] = fireGrp;
    this._registerInteractable(flame1, {
      id: 'fire_hazard_zone',
      type: 'emergency',
      title: 'จุดเพลิงไหม้สารเคมีไวไฟ (คลิกเพื่อฉีดดับไฟ)'
    });

    // Emergency Chemical Spill Puddle on floor
    const spill = new THREE.Mesh(
      new THREE.CircleGeometry(0.75, 24),
      new THREE.MeshStandardMaterial({
        color: 0xa3e635,
        emissive: 0x65a30d,
        emissiveIntensity: 0.55,
        roughness: 0.15,
        transparent: true,
        opacity: 0.88
      })
    );
    spill.rotation.x = -Math.PI / 2;
    spill.position.set(-1.5, 0.02, 2.3);
    spill.visible = false;
    this.scene.add(spill);
    this._registerInteractable(spill, {
      id: 'spill_hazard_zone',
      type: 'emergency',
      title: 'จุดสารเคมีกรดหกรั่วไหล (คลิกเพื่อโรยสารดูดซับ)'
    });

    // Eyewash Water Stream
    const water = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.16, 0.45, 12),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.75 })
    );
    water.position.set(-4.38, 1.32, 2.8);
    water.visible = false;
    this.scene.add(water);
    this.namedGroups['eyewash_water'] = water;
  }

  /**
   * Populate 3D Chemical Bottles on the central bench
   */
  spawnChemicalBottles(chemicals) {
    Object.values(this.bottleMeshes).forEach((m) => this.scene.remove(m));
    this.bottleMeshes = {};

    chemicals.forEach((chem, idx) => {
      const grp = new THREE.Group();
      const x = -1.6 + (idx % 4) * 0.9;
      const z = idx < 4 ? 0.35 : 0.95;
      grp.position.set(x, 0.96, z);

      const glassMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(chem.bottleColor),
        roughness: 0.15,
        metalness: 0.05,
        transmission: 0.38,
        transparent: true,
        opacity: 0.92
      });
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.32, 18), glassMat);
      body.position.y = 0.16;
      body.castShadow = true;
      grp.add(body);

      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.055, 0.09, 14), glassMat);
      neck.position.y = 0.36;
      grp.add(neck);

      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.054, 0.054, 0.05, 14),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 })
      );
      cap.position.y = 0.42;
      grp.add(cap);

      const lbl = this._makeLabelSprite(chem.formula, '#0f172a', '#facc15');
      lbl.position.set(0, 0.62, 0);
      lbl.scale.set(0.68, 0.2, 1);
      grp.add(lbl);

      this._registerInteractable(body, {
        id: `chem_${chem.id}`,
        type: 'chemical',
        chemId: chem.id,
        title: `${chem.nameTh} (${chem.formula})`
      });

      this.scene.add(grp);
      this.bottleMeshes[chem.id] = grp;
    });
  }

  moveBottleToCabinet(chemId, zoneId) {
    const grp = this.bottleMeshes[chemId];
    const slot = this.cabinetSlots[zoneId];
    if (!grp || !slot) return;
    const offset = (slot.count % 3 - 1) * 0.28;
    grp.position.set(slot.worldPos.x + offset, slot.worldPos.y - 0.12, slot.worldPos.z);
    slot.count += 1;
  }

  /**
   * Spawn pulsing ESPreL hazard markers in 3D space
   */
  spawnHazardMarkers(hazards) {
    Object.values(this.hazardMarkers).forEach((m) => this.scene.remove(m));
    this.hazardMarkers = {};

    hazards.forEach((hz) => {
      const marker = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.16, 0),
        new THREE.MeshStandardMaterial({
          color: 0xef4444,
          emissive: 0xef4444,
          emissiveIntensity: 0.85,
          roughness: 0.2
        })
      );
      marker.position.set(hz.pos[0], hz.pos[1] + 0.35, hz.pos[2]);
      marker.userData.baseY = hz.pos[1] + 0.35;

      // Pulsing hotspot halo ring around each active ESPreL hazard
      const haloRing = new THREE.Mesh(
        new THREE.RingGeometry(0.19, 0.25, 24),
        new THREE.MeshBasicMaterial({
          color: 0xef4444,
          transparent: true,
          opacity: 0.72,
          side: THREE.DoubleSide,
          depthWrite: false
        })
      );
      haloRing.rotation.x = -Math.PI / 2;
      haloRing.position.y = -0.22;
      marker.add(haloRing);
      marker.userData.haloRing = haloRing;

      this._registerInteractable(marker, {
        id: `hazard_${hz.id}`,
        type: 'hazard',
        hazardId: hz.id,
        title: `⚠️ จุดเสี่ยง ESPreL: ${hz.title}`
      });
      this.scene.add(marker);
      this.hazardMarkers[hz.id] = marker;
    });
  }

  resolveHazardVisual(hazardId) {
    const marker = this.hazardMarkers[hazardId];
    if (marker) {
      marker.material.color.setHex(0x10b981);
      marker.material.emissive.setHex(0x10b981);
      marker.scale.set(0.65, 0.65, 0.65);
      marker.userData.resolved = true;
      if (marker.userData.haloRing) {
        marker.userData.haloRing.material.color.setHex(0x10b981);
        marker.userData.haloRing.material.opacity = 0.25;
      }
    }
    if (hazardId === 'hz_fumehood_sash' && this.namedGroups['fumehood_sash']) {
      this.namedGroups['fumehood_sash'].position.y = 1.48;
    }
    const prop = this.namedGroups[`prop_${hazardId}`];
    if (prop) prop.visible = false;
  }

  setHazardMarkersVisible(visible) {
    Object.values(this.hazardMarkers).forEach((m) => {
      m.visible = visible;
    });
  }

  /**
   * Render selected 3D school equipment on bench for Module 5
   */
  renderEquipmentPreview(selectedIds) {
    while (this.equipmentGroup.children.length > 0) {
      this.equipmentGroup.remove(this.equipmentGroup.children[0]);
    }
    selectedIds.forEach((id, i) => {
      const x = -1.35 + i * 0.85;
      const matGlass = new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transmission: 0.78, roughness: 0.08, transparent: true });
      const matMetal = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.25 });
      let mesh;
      if (id.includes('erlenmeyer') || id.includes('funnel')) {
        mesh = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 18), matGlass);
      } else if (id.includes('burette')) {
        mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.75, 12), matMetal);
      } else if (id.includes('magnet')) {
        mesh = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 0.09), new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 }));
      } else {
        mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.28, 18), matGlass);
      }
      mesh.position.set(x, 1.15, 0.65);
      mesh.castShadow = true;
      this.equipmentGroup.add(mesh);
    });
  }

  triggerSmokeBurst(pos) {
    this.fx.smokePos.copy(pos);
    this.fx.smokeTimer = 2.2;
  }

  setEmergencyVisual(mode) {
    if (this.namedGroups['fire_hazard_zone']) {
      this.namedGroups['fire_hazard_zone'].visible = (mode === 'fire');
    }
    if (this.namedGroups['spill_hazard_zone']) {
      this.namedGroups['spill_hazard_zone'].visible = (mode === 'spill');
    }
    if (this.namedGroups['eyewash_water']) {
      this.namedGroups['eyewash_water'].visible = (mode === 'eyewash');
    }
  }

  focusCamera(preset) {
    const presets = {
      overview: { pos: [0, 6.2, 10.5], target: [0, 1.2, 0] },
      equipment: { pos: [0, 2.8, 3.8], target: [0, 1.0, 0.6] },
      hazard: { pos: [-1.8, 2.3, 3.2], target: [-4.9, 1.2, 1.4] },
      bench: { pos: [0, 2.8, 3.8], target: [0, 1.0, 0.6] },
      fumehood: { pos: [-2.1, 2.2, -2.1], target: [-4.9, 1.5, -2.5] },
      cabinets: { pos: [2.2, 2.3, 0.9], target: [2.3, 1.3, -3.5] },
      waste: { pos: [2.2, 2.2, 2.2], target: [5.2, 0.6, 1.9] },
      emergency: { pos: [-1.8, 2.3, 3.2], target: [-4.9, 1.2, 1.4] },
      bio: { pos: [-2.2, 2.2, -0.2], target: [-2.2, 1.2, -3.45] },
      physics: { pos: [2.4, 2.3, 6.2], target: [2.5, 0.95, 3.3] }
    };
    const p = presets[preset] || presets.overview;
    this.camLerp.pos.set(...p.pos);
    this.camLerp.target.set(...p.target);
    this.camLerp.active = true;
  }

  update(dt, elapsed) {
    if (this.camLerp.active) {
      this.camera.position.lerp(this.camLerp.pos, Math.min(1, dt * 4.5));
      this.controls.target.lerp(this.camLerp.target, Math.min(1, dt * 4.5));
      if (this.camera.position.distanceTo(this.camLerp.pos) < 0.05) {
        this.camLerp.active = false;
      }
    }

    // Animate ESPreL hazard beacons + pulsing hotspot rings
    Object.values(this.hazardMarkers).forEach((m, idx) => {
      if (m.visible) {
        m.rotation.y = elapsed * 1.8 + idx;
        const baseY = m.userData.baseY !== undefined ? m.userData.baseY : m.position.y;
        m.position.y = baseY + Math.sin(elapsed * 3.5 + idx) * 0.06;
        if (m.userData.haloRing && !m.userData.resolved) {
          const pulse = 0.5 + 0.5 * Math.sin(elapsed * 4.2 + idx);
          m.userData.haloRing.scale.setScalar(0.9 + pulse * 0.65);
          m.userData.haloRing.material.opacity = 0.85 - pulse * 0.55;
        }
      }
    });

    // Animate emergency flame flicker
    const fire = this.namedGroups['fire_hazard_zone'];
    if (fire && fire.visible) {
      const s = 0.9 + Math.sin(elapsed * 22) * 0.14;
      fire.scale.set(s, 0.95 + Math.cos(elapsed * 18) * 0.18, s);
    }

    // Animate loaded .glb BSL-2 Microbes hologram rotation
    if (this.loadedGlbMicrobes) {
      this.loadedGlbMicrobes.rotation.y = elapsed * 1.1;
      this.loadedGlbMicrobes.position.y = 1.12 + Math.sin(elapsed * 2.5) * 0.03;
    }

    if (this.realism) {
      this.realism.update(dt, elapsed);
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  _onResize() {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }
}
