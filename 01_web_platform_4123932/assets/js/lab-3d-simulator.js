/**
 * assets/js/lab-3d-simulator.js
 * NextGen 3D Virtual Laboratory Suite with Three.js & PBR Shaders
 * Implements interactive-3d-lab-builder architecture with 6 Full Practical Stations
 */

class Lab3DSimulator {
  constructor(canvasId, containerId) {
    this.canvasId = canvasId;
    this.containerId = containerId;
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;
    this.animId = null;

    // Simulation Global State
    this.currentStation = 'heating'; // 'heating' | 'cabinet' | 'fire' | 'waste' | 'audit' | 'smartlab'
    this.mode = '3d'; // '3d' | 'ar' | 'gesture'
    
    // Station Specific States
    // Station 1: Heating
    this.tempK = 298;
    this.heatPower = 0;
    this.phValue = 7.0;

    // Station 2: Cabinet Storage
    this.bottles = [
      { id: 'b1', name: 'HCl เข้มข้น (กรดแก่)', type: 'acid', shelf: 'none', mesh: null },
      { id: 'b2', name: 'NaOH เข้มข้น (ด่างแก่)', type: 'base', shelf: 'none', mesh: null },
      { id: 'b3', name: 'Ethanol (สารไวไฟ)', type: 'flammable', shelf: 'none', mesh: null },
      { id: 'b4', name: 'H2O2 30% (สารออกซิไดซ์)', type: 'oxidizer', shelf: 'none', mesh: null }
    ];
    this.selectedBottleId = 'b1';

    // Station 3: Fire PASS
    this.passStep = 0; // 0: Idle Fire, 1: Pulled, 2: Aimed, 3: Squeezed, 4: Extinguished
    this.fireIntensity = 1.0;
    this.eyewashActive = false;

    // Station 4: Waste Neutralization
    this.wastePH = 2.0;
    this.titrationDrops = 0;

    // Station 5: Hazard Hunt
    this.hazardsFound = new Set();

    // Station 6: Smart Lab
    this.sashHeight = 0.35; // 35 cm
    this.gasPpm = 12;

    // Groups & Meshes
    this.activeStationGroup = null;
    this.arBookMesh = null;
    this.particleSystems = [];
  }

  init() {
    const canvas = document.getElementById(this.canvasId);
    const container = document.getElementById(this.containerId);
    if (!canvas || !container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    // 1. Scene & Camera
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x060c18);
    this.scene.fog = new THREE.FogExp2(0x060c18, 0.04);

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    this.camera.position.set(0, 1.8, 3.8);

    // 2. WebGL Renderer with PBR Tone Mapping
    this.renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // 3. Orbit Controls
    if (typeof THREE.OrbitControls !== 'undefined') {
      this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.05;
      this.controls.maxPolarAngle = Math.PI / 2 + 0.02;
      this.controls.minDistance = 1.0;
      this.controls.maxDistance = 8.0;
      this.controls.target.set(0, 0.7, 0);
    }

    // 4. Lighting Rig
    this.setupLighting();

    // 5. Base Environment
    this.buildBaseEnvironment();

    // 6. Load Initial Station
    this.loadStation(this.currentStation);

    // 7. Event Listeners
    window.addEventListener('resize', () => this.onResize());

    // 8. Animation Loop
    this.animate();
  }

  setupLighting() {
    const ambientLight = new THREE.AmbientLight(0xe2e8f0, 0.45);
    this.scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.2);
    keyLight.position.set(3, 5, 3.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.65);
    rimLight.position.set(-3, 3, -3);
    this.scene.add(rimLight);
  }

  buildBaseEnvironment() {
    // Chemical-Resistant Epoxy Phenolic Benchtop
    const benchGeo = new THREE.BoxGeometry(4.8, 0.12, 2.4);
    const benchMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.2,
      roughness: 0.4
    });
    const bench = new THREE.Mesh(benchGeo, benchMat);
    bench.position.set(0, 0, 0);
    bench.receiveShadow = true;
    this.scene.add(bench);

    // Optical Alignment Grid
    const grid = new THREE.GridHelper(4.4, 22, 0x0ea5e9, 0x1e3a5f);
    grid.position.set(0, 0.065, 0);
    this.scene.add(grid);

    // AR Textbook Backdrop
    const bookGeo = new THREE.BoxGeometry(1.8, 0.02, 1.2);
    const bookMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.8 });
    this.arBookMesh = new THREE.Mesh(bookGeo, bookMat);
    this.arBookMesh.position.set(0, 0.075, 0);
    this.arBookMesh.visible = false;
    this.scene.add(this.arBookMesh);
  }

  // Clear current station group
  clearActiveStation() {
    if (this.activeStationGroup) {
      this.scene.remove(this.activeStationGroup);
      this.activeStationGroup = null;
    }
    this.particleSystems = [];
  }

  // Switch Stations
  loadStation(stationKey) {
    this.currentStation = stationKey;
    this.clearActiveStation();
    this.activeStationGroup = new THREE.Group();
    this.scene.add(this.activeStationGroup);

    // Update Dropdown in UI if available
    const sel = document.getElementById('station-select-dropdown');
    if (sel && sel.value !== stationKey) {
      sel.value = stationKey;
    }

    if (stationKey === 'heating') {
      this.buildHeatingStation();
    } else if (stationKey === 'cabinet') {
      this.buildCabinetStation();
    } else if (stationKey === 'fire') {
      this.buildFireStation();
    } else if (stationKey === 'waste') {
      this.buildWasteStation();
    } else if (stationKey === 'audit') {
      this.buildAuditStation();
    } else if (stationKey === 'smartlab') {
      this.buildSmartLabStation();
    }

    this.updateHUDControls();
    this.updateTelemetry();
    if (window.audioSynth) window.audioSynth.playClick();
  }

  // =========================================================================
  // STATION 1: Heating Apparatus & Borosilicate Glassware
  // =========================================================================
  buildHeatingStation() {
    const g = this.activeStationGroup;

    // Bunsen Base & Barrel
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8, roughness: 0.4 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.85, roughness: 0.25 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.2 });

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.05, 32), ironMat);
    base.position.set(0, 0.09, 0);
    g.add(base);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.06, 24), brassMat);
    collar.position.set(0, 0.16, 0);
    g.add(collar);

    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.35, 24), chromeMat);
    barrel.position.set(0, 0.33, 0);
    g.add(barrel);

    // Flame
    const flameGeo = new THREE.ConeGeometry(0.06, 0.28, 16);
    flameGeo.translate(0, 0.14, 0);
    this.flameMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending
    });
    this.flameMesh = new THREE.Mesh(flameGeo, this.flameMat);
    this.flameMesh.position.set(0, 0.50, 0);
    this.flameMesh.scale.set(0.001, 0.001, 0.001);
    g.add(this.flameMesh);

    // Tripod & Gauze
    const tripodRing = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.02, 16, 32).rotateX(Math.PI / 2), ironMat);
    tripodRing.position.set(0, 0.65, 0);
    g.add(tripodRing);

    for (let i = 0; i < 3; i++) {
      const angle = (i * Math.PI * 2) / 3;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.62, 12), ironMat);
      leg.position.set(Math.cos(angle) * 0.26, 0.34, Math.sin(angle) * 0.26);
      leg.rotation.z = Math.sin(angle) * 0.15;
      leg.rotation.x = -Math.cos(angle) * 0.15;
      g.add(leg);
    }

    const gauze = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.01, 32), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.85 }));
    gauze.position.set(0, 0.66, 0);
    g.add(gauze);

    // Erlenmeyer Flask
    const flaskPoints = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.26, 0.02),
      new THREE.Vector2(0.25, 0.06),
      new THREE.Vector2(0.12, 0.40),
      new THREE.Vector2(0.07, 0.48),
      new THREE.Vector2(0.07, 0.62),
      new THREE.Vector2(0.08, 0.63)
    ];
    const flask = new THREE.Mesh(
      new THREE.LatheGeometry(flaskPoints, 32),
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transmission: 0.95,
        transparent: true,
        roughness: 0.06,
        ior: 1.54,
        clearcoat: 1.0
      })
    );
    flask.position.set(0, 0.67, 0);
    g.add(flask);

    // Liquid
    this.liquidMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.24, 0.22, 32),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, transparent: true, opacity: 0.75 })
    );
    this.liquidMesh.position.set(0, 0.79, 0);
    g.add(this.liquidMesh);
  }

  // =========================================================================
  // STATION 2: Chemical Compatibility Storage Cabinet
  // =========================================================================
  buildCabinetStation() {
    const g = this.activeStationGroup;

    // Safety Storage Cabinet (Yellow Steel)
    const cabGeo = new THREE.BoxGeometry(1.6, 1.4, 0.6);
    const cabMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.4, roughness: 0.35 });
    const cab = new THREE.Mesh(cabGeo, cabMat);
    cab.position.set(0, 0.76, -0.2);
    g.add(cab);

    // Shelves (Top, Middle, Bottom)
    const shelfGeo = new THREE.BoxGeometry(1.5, 0.03, 0.5);
    const shelfMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.6 });

    const topShelf = new THREE.Mesh(shelfGeo, shelfMat);
    topShelf.position.set(0, 1.15, -0.2);
    g.add(topShelf);

    const midShelf = new THREE.Mesh(shelfGeo, shelfMat);
    midShelf.position.set(0, 0.75, -0.2);
    g.add(midShelf);

    const botShelf = new THREE.Mesh(shelfGeo, shelfMat);
    botShelf.position.set(0, 0.35, -0.2);
    g.add(botShelf);

    // Hazard Label
    const label = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.2), new THREE.MeshBasicMaterial({ color: 0xdc2626 }));
    label.position.set(0, 1.35, 0.11);
    g.add(label);

    // Render 4 Chemical Bottles on Bench
    const bottleColors = [0xef4444, 0x3b82f6, 0xf97316, 0xa855f7];
    this.bottles.forEach((b, idx) => {
      const bGroup = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.28, 20), new THREE.MeshStandardMaterial({ color: bottleColors[idx], roughness: 0.3 }));
      body.position.set(0, 0.14, 0);
      bGroup.add(body);

      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.08, 16), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
      cap.position.set(0, 0.30, 0);
      bGroup.add(cap);

      bGroup.position.set(-0.75 + idx * 0.5, 0.07, 0.5);
      b.mesh = bGroup;
      g.add(bGroup);
    });
  }

  // =========================================================================
  // STATION 3: Fire Extinguisher PASS & Eyewash Station
  // =========================================================================
  buildFireStation() {
    const g = this.activeStationGroup;

    // Simulated Waste Bin Fire
    const canGeo = new THREE.CylinderGeometry(0.25, 0.22, 0.45, 24);
    const can = new THREE.Mesh(canGeo, new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.6 }));
    can.position.set(-0.6, 0.28, 0);
    g.add(can);

    // Fire Flame Mesh
    const fireGeo = new THREE.ConeGeometry(0.22, 0.55, 16);
    this.fireMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending });
    this.stationFireMesh = new THREE.Mesh(fireGeo, this.fireMat);
    this.stationFireMesh.position.set(-0.6, 0.65, 0);
    g.add(this.stationFireMesh);

    // CO2 Fire Extinguisher
    this.extinguisherGroup = new THREE.Group();
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.6, 24), new THREE.MeshStandardMaterial({ color: 0xef4444, metalness: 0.5 }));
    tank.position.set(0, 0.35, 0);
    this.extinguisherGroup.add(tank);

    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.25, 16).rotateZ(-Math.PI / 4), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
    horn.position.set(0.18, 0.55, 0);
    this.extinguisherGroup.add(horn);

    this.extinguisherGroup.position.set(0.5, 0.07, 0);
    g.add(this.extinguisherGroup);

    // Emergency Eyewash Basin
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.16, 24), new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.4 }));
    basin.position.set(1.4, 0.8, -0.2);
    g.add(basin);

    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.8, 16), new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8 }));
    pipe.position.set(1.4, 0.4, -0.2);
    g.add(pipe);
  }

  // =========================================================================
  // STATION 4: Waste Neutralization & Segregation
  // =========================================================================
  buildWasteStation() {
    const g = this.activeStationGroup;

    // 4 Colored Waste Bins
    const binColors = [
      { name: 'Halogenated', color: 0xfacc15, x: -1.2 },
      { name: 'Non-Halogenated', color: 0x3b82f6, x: -0.6 },
      { name: 'Heavy Metals', color: 0xef4444, x: 0.6 },
      { name: 'Acid-Base Waste', color: 0x10b981, x: 1.2 }
    ];

    binColors.forEach(bin => {
      const binMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.15, 0.42, 20),
        new THREE.MeshStandardMaterial({ color: bin.color, metalness: 0.3, roughness: 0.5 })
      );
      binMesh.position.set(bin.x, 0.27, -0.4);
      g.add(binMesh);
    });

    // Neutralization Reaction Beaker
    const beaker = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.2, 0.35, 24),
      new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 0.92, transparent: true, ior: 1.5 })
    );
    beaker.position.set(0, 0.24, 0.2);
    g.add(beaker);

    // Neutralizing Liquid
    this.wasteLiquid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.25, 24),
      new THREE.MeshStandardMaterial({ color: 0xef4444, transparent: true, opacity: 0.8 })
    );
    this.wasteLiquid.position.set(0, 0.20, 0.2);
    g.add(this.wasteLiquid);

    // Burette Assembly
    const burette = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.65, 16), new THREE.MeshStandardMaterial({ color: 0xffffff, transmission: 0.9 }));
    burette.position.set(0, 0.72, 0.2);
    g.add(burette);
  }

  // =========================================================================
  // STATION 5: 3D Hazard Hunt & Risk Assessment Audit
  // =========================================================================
  buildAuditStation() {
    const g = this.activeStationGroup;

    // 5 Interactive Hazard Objects
    // 1. Unlabeled chemical bottle
    const unlabelBottle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.25, 16), new THREE.MeshStandardMaterial({ color: 0x64748b }));
    unlabelBottle.position.set(-1.0, 0.18, 0.3);
    unlabelBottle.name = 'hazard_unlabeled';
    g.add(unlabelBottle);

    // 2. High Acid Bottle (stored on high shelf)
    const highAcid = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.3, 16), new THREE.MeshStandardMaterial({ color: 0xdc2626 }));
    highAcid.position.set(0, 1.45, -0.5);
    highAcid.name = 'hazard_high_acid';
    g.add(highAcid);

    // 3. Blocked Eyewash Chair
    const chair = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.6, 0.4), new THREE.MeshStandardMaterial({ color: 0x78716c }));
    chair.position.set(1.1, 0.35, 0.1);
    chair.name = 'hazard_blocked_eyewash';
    g.add(chair);

    // 4. Frayed Cord (Red coil)
    const cord = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.02, 12, 24), new THREE.MeshStandardMaterial({ color: 0xf59e0b }));
    cord.position.set(-0.3, 0.08, 0.6);
    cord.name = 'hazard_frayed_cord';
    g.add(cord);
  }

  // =========================================================================
  // STATION 6: School Lab & Smart IoT Telemetry
  // =========================================================================
  buildSmartLabStation() {
    const g = this.activeStationGroup;

    // Fume Hood Enclosure
    const hoodFrame = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.6, 0.8), new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.5 }));
    hoodFrame.position.set(0, 0.86, -0.3);
    g.add(hoodFrame);

    // Fume Hood Sliding Glass Sash
    this.sashMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 0.8, 0.04),
      new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transmission: 0.88, transparent: true, roughness: 0.1 })
    );
    this.sashMesh.position.set(0, 0.85, 0.1);
    g.add(this.sashMesh);

    // IoT Gas Sensor Module with LED Beacon
    const sensor = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 0.08), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
    sensor.position.set(0.65, 1.4, 0.1);
    g.add(sensor);

    this.iotLed = new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 16), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
    this.iotLed.position.set(0.65, 1.4, 0.15);
    g.add(this.iotLed);
  }

  // =========================================================================
  // Interactive UI Updates for Left Panel
  // =========================================================================
  updateHUDControls() {
    const leftPanel = document.getElementById('hud-left-panel');
    if (!leftPanel) return;

    let html = `
      <div class="hud-panel-header">
        <h3 class="hud-panel-title"><span>⚙️</span> ควบคุมปฏิบัติการ</h3>
        <button class="btn-collapse-hud" onclick="window.lab3DSimulator.toggleLeftPanel()">◀</button>
      </div>

      <div style="margin-bottom: 1.15rem;">
        <label style="display: block; font-size: 0.8rem; color: #94a3b8; margin-bottom: 0.35rem; font-weight: 600;">เลือกสถานีแล็บ 3D:</label>
        <select id="station-select-dropdown" class="hud-slider" style="height: 38px; background: rgba(15,23,42,0.8); color: #fff; padding: 0.4rem; border-radius: 6px;" onchange="window.lab3DSimulator.loadStation(this.value)">
          <option value="heating" ${this.currentStation === 'heating' ? 'selected' : ''}>สถานี 1: การให้ความร้อน & เครื่องแก้ว</option>
          <option value="cabinet" ${this.currentStation === 'cabinet' ? 'selected' : ''}>สถานี 2: ตู้เก็บสารเคมี & ความเข้ากันได้</option>
          <option value="fire" ${this.currentStation === 'fire' ? 'selected' : ''}>สถานี 3: ดับเพลิง PASS & ล้างตาฉุกเฉิน</option>
          <option value="waste" ${this.currentStation === 'waste' ? 'selected' : ''}>สถานี 4: คัดแยกของเสีย & สะเทินกรด-ด่าง</option>
          <option value="audit" ${this.currentStation === 'audit' ? 'selected' : ''}>สถานี 5: สำรวจจุดเสี่ยง (Hazard Hunt)</option>
          <option value="smartlab" ${this.currentStation === 'smartlab' ? 'selected' : ''}>สถานี 6: ผังห้องแล็บ & Smart IoT</option>
        </select>
      </div>
    `;

    if (this.currentStation === 'heating') {
      html += `
        <div class="hud-control-group">
          <div class="hud-control-label"><span>เปลวไฟบุนเซน</span><span id="label-heat-power">${this.heatPower}%</span></div>
          <input type="range" min="0" max="100" value="${this.heatPower}" class="hud-slider" oninput="window.lab3DSimulator.setHeatPower(this.value); document.getElementById('label-heat-power').textContent = this.value + '%';">
        </div>
        <div class="hud-control-group">
          <div class="hud-control-label"><span>ค่า pH สารละลาย</span><span id="label-ph-val">${this.phValue}</span></div>
          <input type="range" min="1" max="14" step="0.5" value="${this.phValue}" class="hud-slider" oninput="window.lab3DSimulator.setPH(this.value); document.getElementById('label-ph-val').textContent = this.value;">
        </div>
      `;
    } else if (this.currentStation === 'cabinet') {
      html += `
        <div style="font-size: 0.85rem; color: #cbd5e1; margin-bottom: 0.75rem;">จัดเก็บสารเคมีตามกลุ่มความเข้ากันได้:</div>
        <div style="display: grid; gap: 0.4rem; margin-bottom: 0.75rem;">
          <button class="btn-nav-action" onclick="window.lab3DSimulator.placeBottle(0, 'top')" style="color: #fff; font-size: 0.78rem;">🧪 กรดแก่ ➔ ชั้นบน</button>
          <button class="btn-nav-action" onclick="window.lab3DSimulator.placeBottle(1, 'top')" style="color: #fff; font-size: 0.78rem;">🧪 ด่างแก่ ➔ ชั้นบน (เสี่ยง!)</button>
          <button class="btn-nav-action" onclick="window.lab3DSimulator.placeBottle(1, 'bot')" style="color: #fff; font-size: 0.78rem;">🧪 ด่างแก่ ➔ ชั้นล่าง</button>
          <button class="btn-nav-action" onclick="window.lab3DSimulator.placeBottle(2, 'mid')" style="color: #fff; font-size: 0.78rem;">🧪 สารไวไฟ ➔ ชั้นกลาง</button>
        </div>
        <button class="btn btn-primary" style="width: 100%; padding: 0.45rem; font-size: 0.82rem;" onclick="window.lab3DSimulator.testCabinetCompatibility()">
          🔍 ตรวจสอบความปลอดภัยตู้สารเคมี
        </button>
      `;
    } else if (this.currentStation === 'fire') {
      html += `
        <div style="font-size: 0.85rem; color: #f87171; margin-bottom: 0.65rem;">⚠️ เกิดเพลิงไหม้ถังขยะ! ใช้หลักการ PASS:</div>
        <div style="display: grid; gap: 0.45rem;">
          <button class="btn-nav-action" onclick="window.lab3DSimulator.doPassStep(1)" style="color: #fff; font-size: 0.8rem;">1. Pull (ดึงสลักนิรภัย)</button>
          <button class="btn-nav-action" onclick="window.lab3DSimulator.doPassStep(2)" style="color: #fff; font-size: 0.8rem;">2. Aim (เล็งหัวฉีดที่ฐานไฟ)</button>
          <button class="btn-nav-action" onclick="window.lab3DSimulator.doPassStep(3)" style="color: #fff; font-size: 0.8rem;">3. Squeeze (บีบคันโยก)</button>
          <button class="btn-nav-action" onclick="window.lab3DSimulator.doPassStep(4)" style="color: #fff; font-size: 0.8rem;">4. Sweep (ส่ายหัวฉีดดับไฟ)</button>
          <button class="btn btn-outline" onclick="window.lab3DSimulator.toggleEyewash()" style="color: #34d399; font-size: 0.8rem; margin-top: 0.5rem;">🚿 ทดสอบเปิดอ่างล้างตาฉุกเฉิน</button>
        </div>
      `;
    } else if (this.currentStation === 'waste') {
      html += `
        <div style="font-size: 0.85rem; color: #cbd5e1; margin-bottom: 0.65rem;">ไทเทรตปรับสภาพกรด (Neutralization):</div>
        <div style="margin-bottom: 0.75rem;">
          <div style="font-size: 0.8rem; color: #94a3b8;">สถานะ pH: <strong id="waste-ph-text" style="color: #f87171;">${this.wastePH.toFixed(1)} (กรดแก่)</strong></div>
        </div>
        <button class="btn btn-primary" style="width: 100%; padding: 0.5rem; font-size: 0.85rem; margin-bottom: 0.5rem;" onclick="window.lab3DSimulator.dropNeutralizer()">
          💧 หยดเบส NaOH ปรับ pH (+1.0)
        </button>
        <button class="btn btn-outline" style="width: 100%; padding: 0.4rem; font-size: 0.78rem;" onclick="window.lab3DSimulator.resetWaste()">
          🔄 รีเซ็ตของเสีย
        </button>
      `;
    } else if (this.currentStation === 'audit') {
      html += `
        <div style="font-size: 0.85rem; color: #38bdf8; margin-bottom: 0.65rem;">คลิกวัตถุอันตรายในฉาก 3D (ตรวจค้น 4 จุด):</div>
        <div style="display: grid; gap: 0.4rem;">
          <button class="btn-nav-action" onclick="window.lab3DSimulator.flagHazard('unlabeled')" style="font-size: 0.78rem; color: #fff;">🔍 สารเคมีไม่มีฉลาก</button>
          <button class="btn-nav-action" onclick="window.lab3DSimulator.flagHazard('high_acid')" style="font-size: 0.78rem; color: #fff;">🔍 กรดเก็บสูงเกินระดับสายตา</button>
          <button class="btn-nav-action" onclick="window.lab3DSimulator.flagHazard('blocked_eyewash')" style="font-size: 0.78rem; color: #fff;">🔍 เก้าอี้กีดขวางอ่างล้างตา</button>
          <button class="btn-nav-action" onclick="window.lab3DSimulator.flagHazard('frayed_cord')" style="font-size: 0.78rem; color: #fff;">🔍 สายไฟเปื่อยชำรุด</button>
        </div>
      `;
    } else if (this.currentStation === 'smartlab') {
      html += `
        <div class="hud-control-group">
          <div class="hud-control-label"><span>ความสูงหน้าต่างตู้ดูดควัน (Sash)</span><span id="sash-val">35 cm</span></div>
          <input type="range" min="15" max="60" value="35" class="hud-slider" oninput="window.lab3DSimulator.setSash(this.value);">
        </div>
        <button class="btn btn-primary" style="width: 100%; padding: 0.5rem; font-size: 0.82rem; margin-top: 0.5rem;" onclick="window.lab3DSimulator.toggleGasLeak()">
          🚨 จำลองแก๊สรั่ว (Gas Sensor Alert)
        </button>
      `;
    }

    leftPanel.innerHTML = html;
  }

  // Interactive Station Actions
  setHeatPower(percent) {
    this.heatPower = Math.max(0, Math.min(100, percent));
    const n = this.heatPower / 100;
    this.tempK = Math.round(298 + n * 1052);

    if (this.flameMesh) {
      if (this.heatPower > 0) {
        this.flameMesh.scale.set(1 + n * 0.4, 0.3 + n * 1.2, 1 + n * 0.4);
        if (n < 0.35) this.flameMat.color.setHex(0xf59e0b);
        else this.flameMat.color.setHex(0x06b6d4);
      } else {
        this.flameMesh.scale.set(0.001, 0.001, 0.001);
      }
    }
    this.updateTelemetry();
  }

  setPH(val) {
    this.phValue = parseFloat(val);
    if (!this.liquidMesh) return;
    if (this.phValue < 6.5) this.liquidMesh.material.color.setHex(0xef4444);
    else if (this.phValue > 7.5) this.liquidMesh.material.color.setHex(0x6366f1);
    else this.liquidMesh.material.color.setHex(0x10b981);
    this.updateTelemetry();
  }

  placeBottle(bIdx, shelf) {
    const b = this.bottles[bIdx];
    if (!b || !b.mesh) return;
    b.shelf = shelf;
    if (shelf === 'top') b.mesh.position.set(-0.4 + bIdx * 0.25, 1.18, -0.2);
    else if (shelf === 'mid') b.mesh.position.set(-0.4 + bIdx * 0.25, 0.78, -0.2);
    else if (shelf === 'bot') b.mesh.position.set(-0.4 + bIdx * 0.25, 0.38, -0.2);
    if (window.audioSynth) window.audioSynth.playClick();
  }

  testCabinetCompatibility() {
    const acid = this.bottles[0];
    const base = this.bottles[1];
    const alertBox = document.getElementById('station-alert-box');

    if (acid.shelf === base.shelf && acid.shelf !== 'none') {
      if (window.audioSynth) window.audioSynth.playError();
      if (alertBox) {
        alertBox.innerHTML = '❌ <strong>อันตรายร้ายแรง!</strong> วางกรดแก่และด่างแก่ไว้บนชั้นเดียวกัน เสี่ยงเกิดปฏิกิริยาสะเทินคายความร้อนระเบิด!';
        alertBox.style.background = 'rgba(239, 68, 68, 0.25)';
        alertBox.style.borderColor = '#ef4444';
      }
    } else {
      if (window.audioSynth) window.audioSynth.playSuccess();
      if (alertBox) {
        alertBox.innerHTML = '✅ <strong>ถูกต้องตามมาตรฐาน!</strong> แยกกรดและด่างคนละชั้นตามหลัก Chemical Compatibility';
        alertBox.style.background = 'rgba(34, 197, 94, 0.25)';
        alertBox.style.borderColor = '#22c55e';
      }
    }
  }

  doPassStep(step) {
    this.passStep = step;
    const alertBox = document.getElementById('station-alert-box');

    if (step === 1) {
      if (alertBox) alertBox.innerHTML = '📍 <strong>P - Pull:</strong> ดึงสลักนิรภัยสำเร็จ';
    } else if (step === 2) {
      if (alertBox) alertBox.innerHTML = '📍 <strong>A - Aim:</strong> เล็งปลายหัวฉีดไปที่ฐานเปลวไฟ';
    } else if (step === 3) {
      if (alertBox) alertBox.innerHTML = '📍 <strong>S - Squeeze:</strong> บีบคันโยกปล่อยก๊าซ CO2!';
      if (this.stationFireMesh) this.stationFireMesh.scale.set(0.5, 0.5, 0.5);
    } else if (step === 4) {
      if (alertBox) alertBox.innerHTML = '✅ <strong>S - Sweep:</strong> ส่ายหัวฉีดไปมา ดับเพลิงสำเร็จ 100%!';
      if (this.stationFireMesh) this.stationFireMesh.visible = false;
      if (window.audioSynth) window.audioSynth.playSuccess();
    }
    if (window.audioSynth && step < 4) window.audioSynth.playClick();
  }

  toggleEyewash() {
    this.eyewashActive = !this.eyewashActive;
    const alertBox = document.getElementById('station-alert-box');
    if (this.eyewashActive) {
      if (alertBox) alertBox.innerHTML = '🚿 <strong>อ่างล้างตาทำงาน:</strong> ล้างตาต่อเนื่องอย่างน้อย 15 นาทีตามมาตรฐานสากล';
      if (window.audioSynth) window.audioSynth.playSuccess();
    }
  }

  dropNeutralizer() {
    this.wastePH = Math.min(12, this.wastePH + 1.0);
    this.titrationDrops++;
    if (this.wasteLiquid) {
      if (this.wastePH < 6.0) this.wasteLiquid.material.color.setHex(0xef4444);
      else if (this.wastePH <= 8.5) this.wasteLiquid.material.color.setHex(0x10b981);
      else this.wasteLiquid.material.color.setHex(0x3b82f6);
    }

    const txt = document.getElementById('waste-ph-text');
    if (txt) {
      if (this.wastePH >= 6.5 && this.wastePH <= 8.0) {
        txt.innerHTML = `${this.wastePH.toFixed(1)} (เป็นกลาง สมบูรณ์ ทิ้งได้)`;
        txt.style.color = '#34d399';
        if (window.audioSynth) window.audioSynth.playSuccess();
      } else {
        txt.innerHTML = `${this.wastePH.toFixed(1)}`;
        if (window.audioSynth) window.audioSynth.playClick();
      }
    }
    this.updateTelemetry();
  }

  resetWaste() {
    this.wastePH = 2.0;
    this.titrationDrops = 0;
    if (this.wasteLiquid) this.wasteLiquid.material.color.setHex(0xef4444);
    this.updateHUDControls();
    this.updateTelemetry();
  }

  flagHazard(hazardId) {
    this.hazardsFound.add(hazardId);
    const alertBox = document.getElementById('station-alert-box');
    if (window.audioSynth) window.audioSynth.playSuccess();

    if (alertBox) {
      alertBox.innerHTML = `🔍 <strong>พบจุดเสี่ยง (${this.hazardsFound.size}/4):</strong> บันทึกคะแนนความเสี่ยงลง Risk Matrix เรียบร้อยแล้ว`;
      alertBox.style.background = 'rgba(56, 189, 248, 0.25)';
      alertBox.style.borderColor = '#38bdf8';
    }
    this.updateTelemetry();
  }

  setSash(val) {
    this.sashHeight = parseInt(val, 10) / 100;
    const sashLabel = document.getElementById('sash-val');
    if (sashLabel) sashLabel.textContent = val + ' cm';
    if (this.sashMesh) {
      this.sashMesh.position.y = 0.5 + this.sashHeight;
    }
    this.updateTelemetry();
  }

  toggleGasLeak() {
    this.gasPpm = (this.gasPpm === 12) ? 145 : 12;
    if (this.iotLed) {
      this.iotLed.material.color.setHex(this.gasPpm > 50 ? 0xef4444 : 0x22c55e);
    }
    const alertBox = document.getElementById('station-alert-box');
    if (this.gasPpm > 50) {
      if (window.audioSynth) window.audioSynth.playError();
      if (alertBox) {
        alertBox.innerHTML = '🚨 <strong>สัญญาณเตือนแก๊สรั่ว (145 ppm):</strong> วาล์วแก๊สตัดอัตโนมัติ พัดลมดูดอากาศเร่งความเร็วสูงสุด!';
        alertBox.style.background = 'rgba(239, 68, 68, 0.3)';
        alertBox.style.borderColor = '#ef4444';
      }
    } else {
      if (window.audioSynth) window.audioSynth.playClick();
      if (alertBox) {
        alertBox.innerHTML = '✅ <strong>ระดับแก๊สปกติ (12 ppm):</strong> ระบบปลอดภัย';
      }
    }
    this.updateTelemetry();
  }

  // Update Right Telemetry Panel
  updateTelemetry() {
    const tempEl = document.getElementById('metric-temp');
    const phEl = document.getElementById('metric-ph');
    const flameEl = document.getElementById('metric-flame');
    const airflowEl = document.getElementById('metric-airflow');

    if (tempEl) tempEl.textContent = this.tempK + ' K (' + (this.tempK - 273) + ' °C)';
    if (phEl) phEl.textContent = (this.currentStation === 'waste' ? this.wastePH.toFixed(1) : this.phValue.toFixed(1));
    if (flameEl) {
      if (this.heatPower === 0) flameEl.textContent = 'ดับสนิท (Safe Off)';
      else if (this.heatPower < 35) flameEl.textContent = 'เปลวไฟไม่สมบูรณ์ (Yellow 600°C)';
      else flameEl.textContent = 'เปลวไฟสมบูรณ์ (Blue Roaring 1100°C)';
    }
    if (airflowEl) {
      // Airflow inversely proportional to sash opening
      const v = 0.50 * (0.35 / this.sashHeight);
      airflowEl.textContent = v.toFixed(2) + ' m/s (ESPreL 0.4-0.6)';
    }
  }

  // Modes
  setMode(newMode) {
    this.mode = newMode;
    const descEl = document.getElementById('mode-desc-text');

    if (newMode === '3d') {
      if (this.arBookMesh) this.arBookMesh.visible = false;
      if (this.activeStationGroup) this.activeStationGroup.position.set(0, 0, 0);
      if (descEl) descEl.textContent = 'โหมด 3D หมุนซูมตรวจเช็กอุปกรณ์และระบบความปลอดภัยอิสระ';
    } else if (newMode === 'ar') {
      if (this.arBookMesh) this.arBookMesh.visible = true;
      if (this.activeStationGroup) this.activeStationGroup.position.set(0, 0.08, 0);
      if (descEl) descEl.textContent = 'โหมด AR จำลองภาพ 3D ลอยตัวเหนือหน้าตำราเรียนวิทยาศาสตร์';
    } else if (newMode === 'gesture') {
      if (this.arBookMesh) this.arBookMesh.visible = false;
      if (descEl) descEl.textContent = 'โหมด AI ยกมือขึ้น/ลง เพื่อปรับเปลวไฟบุนเซน และจีบนิ้วเพื่อหยดสาร';
    }
    if (window.audioSynth) window.audioSynth.playModeSwitch();
  }

  simulateHandGesture() {
    if (this.currentStation === 'heating') {
      const newP = (this.heatPower === 0) ? 75 : 0;
      this.setHeatPower(newP);
    } else if (this.currentStation === 'waste') {
      this.dropNeutralizer();
    }
  }

  setCameraPreset(preset) {
    if (!this.camera || !this.controls) return;
    if (preset === 'front') {
      this.camera.position.set(0, 1.4, 3.2);
      this.controls.target.set(0, 0.7, 0);
    } else if (preset === 'top') {
      this.camera.position.set(0, 3.8, 0.5);
      this.controls.target.set(0, 0.5, 0);
    } else if (preset === 'close') {
      this.camera.position.set(0.3, 0.9, 1.2);
      this.controls.target.set(0, 0.75, 0);
    }
    this.controls.update();
    if (window.audioSynth) window.audioSynth.playClick();
  }

  toggleZenMode() {
    const vp = document.getElementById('lab-3d-viewport');
    if (vp) vp.classList.toggle('zen-mode');
    if (window.audioSynth) window.audioSynth.playClick();
  }

  toggleLeftPanel() {
    const p = document.getElementById('hud-left-panel');
    const pill = document.getElementById('left-edge-pill');
    if (p) p.classList.toggle('collapsed');
    if (pill) pill.classList.toggle('show');
    if (window.audioSynth) window.audioSynth.playClick();
  }

  toggleRightPanel() {
    const p = document.getElementById('hud-right-panel');
    const pill = document.getElementById('right-edge-pill');
    if (p) p.classList.toggle('collapsed');
    if (pill) pill.classList.toggle('show');
    if (window.audioSynth) window.audioSynth.playClick();
  }

  onResize() {
    const container = document.getElementById(this.containerId);
    if (!container || !this.renderer || !this.camera) return;
    const w = container.clientWidth;
    const h = container.clientHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  animate() {
    this.animId = requestAnimationFrame(() => this.animate());
    const time = performance.now() * 0.003;

    // Station 1 Flame & liquid animation
    if (this.flameMesh && this.heatPower > 0) {
      const flicker = 1 + Math.sin(time * 8) * 0.05 + Math.cos(time * 15) * 0.03;
      this.flameMesh.scale.x = flicker;
      this.flameMesh.scale.z = flicker;
    }

    if (this.liquidMesh && this.heatPower > 30) {
      this.liquidMesh.rotation.y = time * 0.2;
      this.liquidMesh.position.y = 0.79 + Math.sin(time * 6) * 0.003;
    }

    // Station 3 Fire flicker
    if (this.stationFireMesh && this.stationFireMesh.visible) {
      this.stationFireMesh.scale.y = 1 + Math.sin(time * 12) * 0.15;
      this.stationFireMesh.rotation.y = time * 0.5;
    }

    if (this.controls) {
      this.controls.update();
    }

    if (this.renderer && this.scene && this.camera) {
      this.renderer.render(this.scene, this.camera);
    }
  }
}

window.lab3DSimulator = new Lab3DSimulator('lab-3d-canvas', 'lab-3d-viewport');
