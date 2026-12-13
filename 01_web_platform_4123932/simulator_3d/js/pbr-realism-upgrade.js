import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/**
 * Photorealistic PBR Studio Upgrade for InterLab 2027 3D Virtual Lab
 * Adds: RoomEnvironment IBL, Procedural PBR Epoxy/Wall/Bench Textures,
 * Ceiling LED Troffers, Cleanroom Window, Borosilicate Glassware + Animated Bubbles,
 * Burette Stand, Digital Analytical Balance, Bunsen Burner Plasma Flame,
 * Fume Hood Airflow Particles, and 3-Mode Lighting Presets (studio / cyber / emergency).
 */
export class LabPBRRealism {
  constructor(labScene) {
    this.lab = labScene;
    this.scene = labScene.scene;
    this.renderer = labScene.renderer;
    this.preset = 'studio';
    this.bubbles = [];
    this.airflowParticles = [];
    this.emberParticles = [];
    this.bunsenFlameOuter = null;
    this.bunsenFlameInner = null;
    this.bunsenLight = null;
    this.emergencyBeaconLight = null;
    this.ceilingLights = [];

    this._initIBL();
    this._upgradeExistingSurfaces();
    this._buildCeilingTroffers();
    this._buildCleanroomWindowAndPosters();
    this._buildRbruWallSign();
    this._buildRealisticGlasswareAndInstruments();
    this._buildFumeHoodAirflowFX();
    this._buildEmergencyEmberFX();
    this.setLightingPreset('studio');
  }

  _initIBL() {
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    pmrem.compileEquirectangularShader();
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = envTex;
    this.renderer.physicallyCorrectLights = true;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    pmrem.dispose();
  }

  _makeEpoxyFloorTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle terrazzo/epoxy mineral speckles
    for (let i = 0; i < 3200; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const r = Math.random() * 1.6 + 0.4;
      const shade = Math.random() > 0.5 ? 'rgba(226,232,240,0.14)' : 'rgba(15,23,42,0.18)';
      ctx.fillStyle = shade;
      ctx.fillRect(x, y, r, r);
    }

    // Precision cleanroom tile grout lines (4x4 tiles)
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.lineWidth = 3;
    for (let g = 0; g <= 512; g += 128) {
      ctx.beginPath(); ctx.moveTo(g, 0); ctx.lineTo(g, 512); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, g); ctx.lineTo(512, g); ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(7, 5);
    return tex;
  }

  _makeCleanroomWallTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#cbd5e1');
    grad.addColorStop(0.72, '#94a3b8');
    grad.addColorStop(0.74, '#38bdf8');
    grad.addColorStop(0.76, '#475569');
    grad.addColorStop(1, '#334155');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Vertical acoustic panel seams
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.16)';
    ctx.lineWidth = 2;
    for (let x = 0; x <= 512; x += 128) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 1);
    return tex;
  }

  _makePhenolicBenchTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 2400; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(148,163,184,0.08)' : 'rgba(0,0,0,0.22)';
      ctx.fillRect(Math.random() * 512, Math.random() * 256, 2, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 1);
    return tex;
  }

  _upgradeExistingSurfaces() {
    const floorTex = this._makeEpoxyFloorTexture();
    const wallTex = this._makeCleanroomWallTexture();
    const benchTex = this._makePhenolicBenchTexture();

    this.scene.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      // Upgrade main floor plane
      if (obj.geometry && obj.geometry.type === 'PlaneGeometry' && obj.position.y === 0) {
        obj.material = new THREE.MeshStandardMaterial({
          map: floorTex,
          roughness: 0.28,
          metalness: 0.12,
          envMapIntensity: 0.9
        });
      }
      // Upgrade room walls
      if (obj.geometry && obj.geometry.type === 'BoxGeometry' && obj.geometry.parameters && obj.geometry.parameters.height === 4.6) {
        obj.material = new THREE.MeshStandardMaterial({
          map: wallTex,
          roughness: 0.62,
          metalness: 0.08,
          envMapIntensity: 0.6
        });
      }
      // Upgrade phenolic central bench top
      if (obj.geometry && obj.geometry.type === 'BoxGeometry' && obj.geometry.parameters && obj.geometry.parameters.width === 5.4 && obj.geometry.parameters.height === 0.08) {
        obj.material = new THREE.MeshPhysicalMaterial({
          map: benchTex,
          roughness: 0.22,
          metalness: 0.15,
          clearcoat: 0.45,
          clearcoatRoughness: 0.25
        });
      }
    });
  }

  _buildCeilingTroffers() {
    const ceilingGroup = new THREE.Group();
    const frameMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.65, roughness: 0.3 });
    const diffuserMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xe0f2fe,
      emissiveIntensity: 1.6,
      roughness: 0.15
    });

    const positions = [
      [-3.2, 4.42, -1.6], [0, 4.42, -1.6], [3.2, 4.42, -1.6],
      [-3.2, 4.42, 1.8],  [0, 4.42, 1.8],  [3.2, 4.42, 1.8]
    ];

    positions.forEach(([x, y, z], idx) => {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.08, 0.46), frameMat);
      frame.position.set(x, y, z);
      ceilingGroup.add(frame);

      const panel = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 0.36), diffuserMat);
      panel.rotation.x = Math.PI / 2;
      panel.position.set(x, y - 0.045, z);
      ceilingGroup.add(panel);

      if (idx === 1 || idx === 4) {
        const pt = new THREE.PointLight(0xe0f2fe, 1.8, 12, 1.5);
        pt.position.set(x, y - 0.35, z);
        ceilingGroup.add(pt);
        this.ceilingLights.push(pt);
      }
    });

    // Emergency rotating strobe light mounted on back wall
    const beacon = new THREE.PointLight(0xef4444, 0, 14, 1.4);
    beacon.position.set(0, 3.8, -3.8);
    ceilingGroup.add(beacon);
    this.emergencyBeaconLight = beacon;

    this.scene.add(ceilingGroup);
  }

  _buildCleanroomWindowAndPosters() {
    const group = new THREE.Group();

    // Cleanroom panoramic glass observation window on back wall center-left
    const mullionMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.22 });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      transmission: 0.72,
      roughness: 0.06,
      ior: 1.5,
      thickness: 0.08,
      transparent: true
    });
    const winFrame = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.45, 0.1), mullionMat);
    winFrame.position.set(-0.2, 2.85, -4.08);
    group.add(winFrame);

    const winPane = new THREE.Mesh(new THREE.BoxGeometry(3.22, 1.28, 0.12), glassMat);
    winPane.position.set(-0.2, 2.85, -4.08);
    group.add(winPane);

    // GHS 9-Pictogram Wall Poster
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 512;
    pCanvas.height = 320;
    const ctx = pCanvas.getContext('2d');
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 512, 320);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, 500, 308);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 26px Sarabun, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GHS & ESPreL SAFETY STANDARD 4123932', 256, 44);

    const icons = ['🔥 ไวไฟ', '☠️ พิษเฉียบพลัน', '🧪 กัดกร่อน', '💥 ระเบิด', '⭕ ออกซิไดส์', '⚠️ ระวัง', '🫁 อันตรายสุขภาพ', '🐟 สิ่งแวดล้อม'];
    icons.forEach((lbl, i) => {
      const col = i % 4;
      const row = Math.floor(i / 4);
      const cx = 76 + col * 120;
      const cy = 122 + row * 110;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-26, -26, 52, 52);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 5;
      ctx.strokeRect(-26, -26, 52, 52);
      ctx.restore();
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 16px Sarabun, sans-serif';
      ctx.fillText(lbl, cx, cy + 52);
    });

    const posterTex = new THREE.CanvasTexture(pCanvas);
    posterTex.colorSpace = THREE.SRGBColorSpace;
    const poster = new THREE.Mesh(
      new THREE.PlaneGeometry(1.85, 1.15),
      new THREE.MeshStandardMaterial({ map: posterTex, roughness: 0.45 })
    );
    poster.position.set(2.8, 2.85, -4.08);
    group.add(poster);

    this.scene.add(group);
  }

  _buildRbruWallSign() {
    const signGroup = new THREE.Group();
    signGroup.position.set(-3.35, 2.95, -4.07);

    // Metallic brushed gold outer frame
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      metalness: 0.88,
      roughness: 0.22
    });
    const navyMat = new THREE.MeshStandardMaterial({
      color: 0x0b132b,
      metalness: 0.45,
      roughness: 0.32
    });

    const outerFrame = new THREE.Mesh(new THREE.BoxGeometry(2.42, 1.22, 0.055), goldMat);
    signGroup.add(outerFrame);

    const backing = new THREE.Mesh(new THREE.BoxGeometry(2.32, 1.12, 0.065), navyMat);
    signGroup.add(backing);

    // High-resolution CanvasTexture for crisp Thai + English plaque typography
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 512;
    const ctx = c.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 1024, 512);
    grad.addColorStop(0, '#071024');
    grad.addColorStop(0.55, '#0f1e3d');
    grad.addColorStop(1, '#09142b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 512);

    // Subtle double gold border
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.85)';
    ctx.lineWidth = 6;
    ctx.strokeRect(18, 18, 988, 476);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 30, 964, 452);

    // Medallion halo on left for RBRU crest
    const glow = ctx.createRadialGradient(176, 256, 24, 176, 256, 132);
    glow.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
    glow.addColorStop(0.76, 'rgba(248, 250, 252, 0.92)');
    glow.addColorStop(0.84, 'rgba(245, 158, 11, 0.85)');
    glow.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(176, 256, 132, 0, Math.PI * 2);
    ctx.fill();

    // Right-side typography
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 46px Sarabun, sans-serif';
    ctx.fillText('มหาวิทยาลัยราชภัฏรำไพพรรณี', 332, 168);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 22px "Chakra Petch", sans-serif';
    ctx.fillText('RAMBHAI BARNI RAJABHAT UNIVERSITY', 332, 214);

    // Gold accent rule
    const barGrad = ctx.createLinearGradient(332, 0, 950, 0);
    barGrad.addColorStop(0, '#f59e0b');
    barGrad.addColorStop(0.65, '#38bdf8');
    barGrad.addColorStop(1, 'rgba(56, 189, 248, 0.1)');
    ctx.fillStyle = barGrad;
    ctx.fillRect(332, 242, 620, 5);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 34px "Chakra Petch", sans-serif';
    ctx.fillText('4123932 INTERNATIONAL SCIENCE LAB', 332, 310);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 24px Sarabun, sans-serif';
    ctx.fillText('ห้องปฏิบัติการวิทยาศาสตร์สากล • ESPreL / GHS / ISO', 332, 368);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 20px Sarabun, sans-serif';
    ctx.fillText('คณะวิทยาศาสตร์และเทคโนโลยี  อาคาร 9  ห้อง 9210', 332, 416);

    const plaqueTex = new THREE.CanvasTexture(c);
    plaqueTex.colorSpace = THREE.SRGBColorSpace;
    const plaqueFace = new THREE.Mesh(
      new THREE.PlaneGeometry(2.28, 1.08),
      new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.35, metalness: 0.15 })
    );
    plaqueFace.position.z = 0.036;
    signGroup.add(plaqueFace);

    // Official RBRU University Crest mounted on left medallion
    const loader = new THREE.TextureLoader();
    const crestTex = loader.load('assets/logo_rbru.png');
    crestTex.colorSpace = THREE.SRGBColorSpace;
    const crestMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.56, 0.56),
      new THREE.MeshStandardMaterial({
        map: crestTex,
        transparent: true,
        alphaTest: 0.04,
        roughness: 0.3,
        metalness: 0.1
      })
    );
    crestMesh.position.set(-0.74, 0, 0.042);
    signGroup.add(crestMesh);

    // Top LED accent light bar + subtle point light
    const ledBar = new THREE.Mesh(
      new THREE.BoxGeometry(2.22, 0.025, 0.04),
      new THREE.MeshStandardMaterial({
        color: 0xe0f2fe,
        emissive: 0x38bdf8,
        emissiveIntensity: 1.8
      })
    );
    ledBar.position.set(0, 0.635, 0.06);
    signGroup.add(ledBar);

    const accentLight = new THREE.PointLight(0xe0f2fe, 0.85, 3.2, 1.6);
    accentLight.position.set(0, 0.45, 0.55);
    signGroup.add(accentLight);

    this.scene.add(signGroup);
  }

  _buildRealisticGlasswareAndInstruments() {
    const group = new THREE.Group();
    const benchY = 0.96;

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      transmission: 0.92,
      roughness: 0.04,
      ior: 1.47,
      thickness: 0.18,
      clearcoat: 1.0,
      transparent: true
    });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.9, roughness: 0.18 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.88, roughness: 0.22 });

    // 1. Borosilicate Erlenmeyer Flasks with glowing chemical solutions & animated bubbles
    const flasks = [
      { x: -1.35, z: 0.42, color: 0x06b6d4, name: 'CuSO4' },
      { x: -0.98, z: 0.72, color: 0xa855f7, name: 'KMnO4' },
      { x: -0.64, z: 0.48, color: 0x10b981, name: 'NiCl2' }
    ];
    flasks.forEach((f, idx) => {
      const fGroup = new THREE.Group();
      fGroup.position.set(f.x, benchY, f.z);

      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.115, 0.22, 24, 1, true), glassMat);
      body.position.y = 0.11;
      body.castShadow = true;
      fGroup.add(body);

      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.09, 20, 1, true), glassMat);
      neck.position.y = 0.265;
      fGroup.add(neck);

      const liqMat = new THREE.MeshPhysicalMaterial({
        color: f.color,
        emissive: f.color,
        emissiveIntensity: 0.28,
        transmission: 0.55,
        roughness: 0.08,
        transparent: true,
        opacity: 0.88
      });
      const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.106, 0.105, 22), liqMat);
      liquid.position.y = 0.056;
      fGroup.add(liquid);

      // Rising micro-bubbles inside each flask
      for (let b = 0; b < 5; b++) {
        const bubble = new THREE.Mesh(
          new THREE.SphereGeometry(0.008 + Math.random() * 0.005, 8, 8),
          new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 })
        );
        bubble.position.set((Math.random() - 0.5) * 0.09, 0.02 + Math.random() * 0.08, (Math.random() - 0.5) * 0.09);
        fGroup.add(bubble);
        this.bubbles.push({ mesh: bubble, baseY: 0.02, maxY: 0.105, speed: 0.035 + Math.random() * 0.035, phase: idx + b });
      }
      group.add(fGroup);
    });

    // 2. Titration Burette & Stainless Retort Stand
    const stand = new THREE.Group();
    stand.position.set(0.35, benchY, 0.35);
    const standBase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.025, 0.22), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.5 }));
    standBase.position.y = 0.0125;
    stand.add(standBase);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.78, 12), steelMat);
    rod.position.set(-0.1, 0.4, -0.05);
    stand.add(rod);
    const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 0.03), brassMat);
    clamp.position.set(-0.03, 0.54, -0.02);
    stand.add(clamp);
    const burette = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.52, 16), glassMat);
    burette.position.set(0.03, 0.46, 0.0);
    stand.add(burette);
    const recBeaker = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.13, 20), glassMat);
    recBeaker.position.set(0.03, 0.09, 0.0);
    stand.add(recBeaker);
    const recLiq = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.068, 0.06, 20),
      new THREE.MeshPhysicalMaterial({ color: 0xf43f5e, emissive: 0xf43f5e, emissiveIntensity: 0.25, transparent: true, opacity: 0.78 })
    );
    recLiq.position.set(0.03, 0.055, 0.0);
    stand.add(recLiq);
    group.add(stand);

    // 3. Digital Analytical Balance (0.0000 g LCD)
    const bal = new THREE.Group();
    bal.position.set(1.15, benchY, 0.45);
    const balBody = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.09, 0.36), new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.28, metalness: 0.15 }));
    balBody.position.y = 0.045;
    balBody.castShadow = true;
    bal.add(balBody);
    const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.012, 24), steelMat);
    pan.position.set(0, 0.1, -0.03);
    bal.add(pan);
    const draftShield = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.26), glassMat);
    draftShield.position.set(0, 0.21, -0.03);
    bal.add(draftShield);

    // Glowing LCD readout
    const lcdCanvas = document.createElement('canvas');
    lcdCanvas.width = 256; lcdCanvas.height = 64;
    const lctx = lcdCanvas.getContext('2d');
    lctx.fillStyle = '#020617'; lctx.fillRect(0, 0, 256, 64);
    lctx.fillStyle = '#38bdf8'; lctx.font = 'bold 34px monospace'; lctx.textAlign = 'center';
    lctx.fillText('12.4500 g', 128, 44);
    const lcd = new THREE.Mesh(
      new THREE.PlaneGeometry(0.18, 0.045),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(lcdCanvas) })
    );
    lcd.position.set(0, 0.06, 0.182);
    lcd.rotation.x = -0.25;
    bal.add(lcd);
    group.add(bal);

    // 4. Bunsen Burner with Animated Blue Plasma Flame
    const burner = new THREE.Group();
    burner.position.set(-0.22, benchY, 0.92);
    const bBase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.025, 20), steelMat);
    bBase.position.y = 0.0125;
    burner.add(bBase);
    const bTube = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.2, 16), brassMat);
    bTube.position.y = 0.12;
    burner.add(bTube);

    this.bunsenFlameOuter = new THREE.Mesh(
      new THREE.ConeGeometry(0.024, 0.12, 16),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    this.bunsenFlameOuter.position.y = 0.28;
    burner.add(this.bunsenFlameOuter);

    this.bunsenFlameInner = new THREE.Mesh(
      new THREE.ConeGeometry(0.012, 0.065, 14),
      new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    this.bunsenFlameInner.position.y = 0.252;
    burner.add(this.bunsenFlameInner);

    this.bunsenLight = new THREE.PointLight(0x38bdf8, 0.55, 2.6, 2);
    this.bunsenLight.position.y = 0.3;
    burner.add(this.bunsenLight);
    group.add(burner);

    this.scene.add(group);
  }

  _buildFumeHoodAirflowFX() {
    // Rising translucent airflow particles inside the fume hood (-4.9, 1.0..2.2, -2.5)
    const mat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const geo = new THREE.CylinderGeometry(0.008, 0.008, 0.16, 6);
    for (let i = 0; i < 18; i++) {
      const m = new THREE.Mesh(geo, mat);
      const zOff = (Math.random() - 0.5) * 1.4;
      const xOff = (Math.random() - 0.5) * 0.45;
      m.position.set(-4.85 + xOff, 1.05 + Math.random() * 1.1, -2.5 + zOff);
      this.scene.add(m);
      this.airflowParticles.push({ mesh: m, speed: 0.55 + Math.random() * 0.45 });
    }
  }

  _buildEmergencyEmberFX() {
    const geo = new THREE.SphereGeometry(0.022, 6, 6);
    for (let i = 0; i < 24; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xf97316 : 0xfacc15,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const m = new THREE.Mesh(geo, mat);
      m.visible = false;
      this.scene.add(m);
      this.emberParticles.push({
        mesh: m,
        vx: (Math.random() - 0.5) * 0.45,
        vy: 0.8 + Math.random() * 1.1,
        vz: (Math.random() - 0.5) * 0.45,
        life: Math.random()
      });
    }
  }

  setLightingPreset(mode) {
    this.preset = mode;
    if (mode === 'studio') {
      this.scene.background = new THREE.Color(0x162238);
      this.scene.fog = new THREE.FogExp2(0x162238, 0.016);
      this.renderer.toneMappingExposure = 1.28;
      this.ceilingLights.forEach((l) => { l.intensity = 2.4; l.color.setHex(0xf0f9ff); });
      if (this.emergencyBeaconLight) this.emergencyBeaconLight.intensity = 0;
    } else if (mode === 'cyber') {
      this.scene.background = new THREE.Color(0x070d1d);
      this.scene.fog = new THREE.FogExp2(0x070d1d, 0.028);
      this.renderer.toneMappingExposure = 1.02;
      this.ceilingLights.forEach((l) => { l.intensity = 1.0; l.color.setHex(0x38bdf8); });
      if (this.emergencyBeaconLight) this.emergencyBeaconLight.intensity = 0;
    } else if (mode === 'emergency') {
      this.scene.background = new THREE.Color(0x18070c);
      this.scene.fog = new THREE.FogExp2(0x18070c, 0.032);
      this.renderer.toneMappingExposure = 0.95;
      this.ceilingLights.forEach((l) => { l.intensity = 0.4; l.color.setHex(0xfca5a5); });
    }
  }

  update(dt, elapsed) {
    // 1. Rising chemical bubbles
    for (const b of this.bubbles) {
      b.mesh.position.y += b.speed * dt;
      if (b.mesh.position.y > b.maxY) b.mesh.position.y = b.baseY;
    }

    // 2. Bunsen burner plasma flame flicker
    if (this.bunsenFlameOuter && this.bunsenFlameInner) {
      const f = 1 + Math.sin(elapsed * 28) * 0.09 + Math.cos(elapsed * 41) * 0.05;
      this.bunsenFlameOuter.scale.set(1, f, 1);
      this.bunsenFlameInner.scale.set(1, 0.95 + Math.sin(elapsed * 33) * 0.07, 1);
      if (this.bunsenLight) this.bunsenLight.intensity = 0.5 + Math.sin(elapsed * 26) * 0.14;
    }

    // 3. Fume hood exhaust airflow streams
    for (const p of this.airflowParticles) {
      p.mesh.position.y += p.speed * dt;
      if (p.mesh.position.y > 2.25) p.mesh.position.y = 1.02;
    }

    // 4. Emergency strobe & fire ember burst
    if (this.preset === 'emergency' && this.emergencyBeaconLight) {
      this.emergencyBeaconLight.intensity = 3.2 + Math.sin(elapsed * 10) * 3.0;
    }

    const fireZone = this.lab.namedGroups['fire_hazard_zone'];
    const fireOn = Boolean(fireZone && fireZone.visible);
    for (const e of this.emberParticles) {
      e.mesh.visible = fireOn;
      if (!fireOn) continue;
      e.life += dt * 1.1;
      if (e.life >= 1) {
        e.life = 0;
        e.mesh.position.set(
          fireZone.position.x + (Math.random() - 0.5) * 0.35,
          fireZone.position.y + 0.1,
          fireZone.position.z + (Math.random() - 0.5) * 0.35
        );
      } else {
        e.mesh.position.x += e.vx * dt;
        e.mesh.position.y += e.vy * dt;
        e.mesh.position.z += e.vz * dt;
        e.mesh.material.opacity = Math.max(0, 1 - e.life);
      }
    }
  }
}
