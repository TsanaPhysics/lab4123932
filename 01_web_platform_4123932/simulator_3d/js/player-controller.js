import * as THREE from 'three';

/**
 * Playable 3D Male/Female Scientist Character + Keyboard/Mouse Movement +
 * Dynamic Game-State Scene Environment Controller
 */
export class PlayerAndSceneController {
  constructor(labScene, hud, audio, onProximityInteract) {
    this.labScene = labScene;
    this.hud = hud;
    this.audio = audio;
    this.onProximityInteract = onProximityInteract;

    this.gender = localStorage.getItem('lab4123932_gender') || 'female';
    this.role = localStorage.getItem('lab4123932_role') || 'scientist';
    this.followCam = false;
    this.moveSpeed = 3.4;
    this.sprintMultiplier = 1.65;
    this.playerRadius = 0.34;
    this.blockedFrames = 0;

    // Solid 2D AABB obstacles in the 3D laboratory (prevents walking through tables/cabinets/props)
    this.obstacles = [
      { name: 'central_bench', minX: -2.75, maxX: 2.75, minZ: -0.45, maxZ: 1.65 },
      { name: 'fume_hood',     minX: -5.55, maxX: -4.25, minZ: -3.55, maxZ: -1.45 },
      { name: 'bio_bsl2',      minX: -3.45, maxX: -0.95, minZ: -4.15, maxZ: -2.85 },
      { name: 'chem_cabinets', minX: -0.05, maxX: 4.85,  minZ: -4.15, maxZ: -2.95 },
      { name: 'waste_bins',    minX: 4.65,  maxX: 5.95,  minZ: -0.20, maxZ: 3.75 },
      { name: 'spill_exting',  minX: -6.00, maxX: -5.05, minZ: -0.75, maxZ: 1.75 },
      { name: 'eyewash_unit',  minX: -5.25, maxX: -4.15, minZ: 2.35,  maxZ: 3.25 },
      { name: 'physics_bench', minX: 1.15,  maxX: 4.25,  minZ: 2.75,  maxZ: 3.85 }
    ];

    // Movement state
    this.keys = { w: false, a: false, s: false, d: false, shift: false };
    this.targetPos = null; // For mouse click-to-walk on floor
    this.velocity = new THREE.Vector3();
    this.walkCycle = 0;
    this.actionWaveTimer = 0;
    this.nearestInteractable = null;

    // Scene environment state
    this.currentTheme = 'theme_audit';
    this.sirenActive = false;
    this.laserEnabled = true;
    this.bscEnabled = true;
    this.sashOpen = false;

    this._buildAvatar();
    this._buildFloorClickTarget();
    this._buildDynamicSceneLightsAndProps();
    this._bindInputs();
    this._bindUIControls();
  }

  /* =========================================================
     1. 3D MALE / FEMALE SCIENTIST AVATAR BUILDER
     ========================================================= */
  _buildAvatar() {
    if (this.avatarGroup) {
      this.labScene.scene.remove(this.avatarGroup);
    }

    this.avatarGroup = new THREE.Group();
    this.avatarGroup.position.set(0, 0, 2.35);

    const isFemale = this.gender === 'female';
    const role = this.role || 'scientist';
    const isSchool = role === 'school_student';
    const isUniv = role === 'univ_student';

    // Role-based outfit colors & proportions (visually unmistakable in 3D)
    const coatColor = isSchool ? 0xffffff : isUniv ? 0x38bdf8 : 0xf8fafc;
    const pantsColor = isSchool ? 0x1d4ed8 : isUniv ? 0x1e293b : 0x0f172a;
    const accentColor = isSchool ? (isFemale ? 0xef4444 : 0x2563eb) : isUniv ? 0x10b981 : (isFemale ? 0xec4899 : 0x0ea5e9);

    // Materials
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xfcd5b5, roughness: 0.45 });
    const coatMat = new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.35, metalness: 0.05 });
    const pantsMat = new THREE.MeshStandardMaterial({
      color: pantsColor,
      roughness: 0.55
    });
    const gloveMat = new THREE.MeshStandardMaterial({ color: isSchool ? 0xfcd5b5 : 0x38bdf8, roughness: 0.35 });
    const hairMat = new THREE.MeshStandardMaterial({
      color: isFemale ? 0x271709 : 0x111827,
      roughness: 0.6
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: accentColor,
      roughness: 0.3,
      emissive: accentColor,
      emissiveIntensity: 0.28
    });

    // Legs (pivoted at hip y = 0.58)
    this.leftLeg = new THREE.Group();
    this.leftLeg.position.set(-0.11, 0.58, 0);
    const legGeo = new THREE.CylinderGeometry(0.065, 0.055, 0.56, 14);
    const lLegMesh = new THREE.Mesh(legGeo, pantsMat);
    lLegMesh.position.y = -0.28;
    lLegMesh.castShadow = true;
    this.leftLeg.add(lLegMesh);

    this.rightLeg = new THREE.Group();
    this.rightLeg.position.set(0.11, 0.58, 0);
    const rLegMesh = lLegMesh.clone();
    this.rightLeg.add(rLegMesh);
    this.avatarGroup.add(this.leftLeg, this.rightLeg);

    // Torso (White Lab Coat)
    const torsoGeo = isFemale
      ? new THREE.CylinderGeometry(0.16, 0.21, 0.62, 16)
      : new THREE.CylinderGeometry(0.19, 0.18, 0.64, 16);
    this.torso = new THREE.Mesh(torsoGeo, coatMat);
    this.torso.position.y = 0.88;
    this.torso.castShadow = true;
    this.avatarGroup.add(this.torso);

    // Collar / ID Lanyard Accent
    const lanyard = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 8, 20), accentMat);
    lanyard.rotation.x = Math.PI / 2;
    lanyard.position.set(0, 1.16, 0.03);
    this.avatarGroup.add(lanyard);

    // Arms (pivoted at shoulder y = 1.12)
    const armGeo = new THREE.CylinderGeometry(0.048, 0.042, 0.48, 12);
    const handGeo = new THREE.SphereGeometry(0.052, 12, 12);

    this.leftArm = new THREE.Group();
    this.leftArm.position.set(isFemale ? -0.22 : -0.25, 1.12, 0);
    const lArmMesh = new THREE.Mesh(armGeo, coatMat);
    lArmMesh.position.y = -0.22;
    const lHand = new THREE.Mesh(handGeo, gloveMat);
    lHand.position.y = -0.47;
    this.leftArm.add(lArmMesh, lHand);

    this.rightArm = new THREE.Group();
    this.rightArm.position.set(isFemale ? 0.22 : 0.25, 1.12, 0);
    const rArmMesh = lArmMesh.clone();
    const rHand = lHand.clone();
    this.rightArm.add(rArmMesh, rHand);
    this.avatarGroup.add(this.leftArm, this.rightArm);

    // Head + Safety Goggles + Hair
    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 1.36, 0);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 20), skinMat);
    head.castShadow = true;
    this.headGroup.add(head);

    // Safety Goggles
    const goggles = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.075, 0.1),
      new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        transmission: 0.7,
        roughness: 0.1,
        transparent: true,
        opacity: 0.85
      })
    );
    goggles.position.set(0, 0.02, 0.13);
    this.headGroup.add(goggles);

    // Hair Cap
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.168, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.58),
      hairMat
    );
    hairCap.rotation.x = -0.18;
    this.headGroup.add(hairCap);

    if (isFemale) {
      // Ponytail + side bangs for Female avatar
      const ponytail = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.18, 8, 12), hairMat);
      ponytail.position.set(0, -0.02, -0.18);
      ponytail.rotation.x = 0.45;
      this.headGroup.add(ponytail);
    } else {
      // Short structured crown for Male avatar
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.14), hairMat);
      visor.position.set(0, 0.14, 0.06);
      this.headGroup.add(visor);
    }

    this.avatarGroup.add(this.headGroup);

    // Glowing Footprint Ring under character
    const ringGeo = new THREE.RingGeometry(0.28, 0.36, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: isFemale ? 0xf472b6 : 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85
    });
    this.footRing = new THREE.Mesh(ringGeo, ringMat);
    this.footRing.rotation.x = -Math.PI / 2;
    this.footRing.position.y = 0.015;
    this.avatarGroup.add(this.footRing);

    // Floating Name/Role Badge above head
    const roleTitles = {
      scientist:      isFemale ? '👩‍🔬 นักวิทยาศาสตร์หญิง' : '👨‍🔬 นักวิทยาศาสตร์ชาย',
      univ_student:   isFemale ? '👩‍🎓 นักศึกษาหญิง' : '👨‍🎓 นักศึกษาชาย',
      school_student: isFemale ? '👧 นักเรียนหญิง' : '👦 นักเรียนชาย'
    };
    const title = roleTitles[role] || roleTitles.scientist;
    this.nameSprite = this.labScene._makeLabelSprite(
      title,
      '#0f172a',
      isFemale ? '#ec4899' : '#38bdf8'
    );
    this.nameSprite.position.set(0, 1.78, 0);
    this.nameSprite.scale.set(1.22, 0.28, 1);
    this.avatarGroup.add(this.nameSprite);

    // Optional Backpack for School / University Students
    if (isSchool || isUniv) {
      const pack = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.32, 0.12),
        new THREE.MeshStandardMaterial({ color: isSchool ? 0x2563eb : 0x0f766e, roughness: 0.55 })
      );
      pack.position.set(0, 0.93, -0.21);
      pack.castShadow = true;
      this.avatarGroup.add(pack);
    }

    // Scale by character age/role
    const roleScale = isSchool ? 0.84 : isUniv ? 0.96 : 1.0;
    this.avatarGroup.scale.set(roleScale, roleScale, roleScale);

    // Load .glb AI Companion Drone next to character shoulder
    if (this.labScene.gltfLoader) {
      const droneFile = isFemale ? 'assets/models/scientist_drone_female.glb' : 'assets/models/scientist_drone_male.glb';
      this.labScene.gltfLoader.load(droneFile, (gltf) => {
        this.companionDrone = gltf.scene;
        this.companionDrone.position.set(0.38, 1.48, -0.15);
        this.companionDrone.scale.set(0.85, 0.85, 0.85);
        this.avatarGroup.add(this.companionDrone);
      }, undefined, () => {});
    }

    this.labScene.scene.add(this.avatarGroup);
  }

  setGender(gender, notify = true) {
    if (gender !== 'male' && gender !== 'female') return;
    const oldPos = this.avatarGroup ? this.avatarGroup.position.clone() : new THREE.Vector3(0, 0, 2.35);
    const oldRot = this.avatarGroup ? this.avatarGroup.rotation.y : 0;
    this.gender = gender;
    localStorage.setItem('lab4123932_gender', gender);
    this._buildAvatar();
    this.avatarGroup.position.copy(oldPos);
    this.avatarGroup.rotation.y = oldRot;

    document.querySelectorAll('.avatar-gender-btn[data-gender]').forEach((b) => {
      b.classList.toggle('active', b.dataset.gender === gender);
    });

    if (notify) {
      this.audio.playClick();
      const label = gender === 'female' ? '👩‍🔬 ตัวละครหญิง' : '👨‍🔬 ตัวละครชาย';
      this.hud.showToast(`เปลี่ยนตัวละครเป็น ${label} แล้ว (บังคับด้วย WASD / ลูกศร หรือคลิกพื้นเพื่อเดิน)`, 'info', 2800);
      this.hud.addLog(`เลือกตัวละคร ${label}`);
    }
  }

  /* =========================================================
     2. FLOOR CLICK-TO-WALK & KEYBOARD MOVEMENT
     ========================================================= */
  _buildFloorClickTarget() {
    // Invisible floor plane for click-to-walk raycasting
    this.walkPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(12, 8.2),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    this.walkPlane.rotation.x = -Math.PI / 2;
    this.walkPlane.position.set(0, 0.01, 0.4);
    this.labScene.scene.add(this.walkPlane);

    // Visual destination beacon when clicking on floor
    this.destMarker = new THREE.Mesh(
      new THREE.RingGeometry(0.14, 0.22, 24),
      new THREE.MeshBasicMaterial({ color: 0x10b981, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
    );
    this.destMarker.rotation.x = -Math.PI / 2;
    this.destMarker.position.y = 0.02;
    this.destMarker.visible = false;
    this.labScene.scene.add(this.destMarker);
  }

  _bindInputs() {
    window.addEventListener('keydown', (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      const k = e.key.toLowerCase();
      if (k === 'w' || e.key === 'ArrowUp') this.keys.w = true;
      if (k === 's' || e.key === 'ArrowDown') this.keys.s = true;
      if (k === 'a' || e.key === 'ArrowLeft') this.keys.a = true;
      if (k === 'd' || e.key === 'ArrowRight') this.keys.d = true;
      if (e.key === 'Shift') this.keys.shift = true;

      if (this.keys.w || this.keys.s || this.keys.a || this.keys.d) {
        this.targetPos = null;
        this.destMarker.visible = false;
      }

      if (k === 'e' || e.key === ' ') {
        e.preventDefault();
        this.triggerProximityInteract();
      }
      if (k === 'c') {
        this.toggleFollowCamera();
      }
    });

    window.addEventListener('keyup', (e) => {
      const k = e.key.toLowerCase();
      if (k === 'w' || e.key === 'ArrowUp') this.keys.w = false;
      if (k === 's' || e.key === 'ArrowDown') this.keys.s = false;
      if (k === 'a' || e.key === 'ArrowLeft') this.keys.a = false;
      if (k === 'd' || e.key === 'ArrowRight') this.keys.d = false;
      if (e.key === 'Shift') this.keys.shift = false;
    });

    // Click on floor to walk character there
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const dom = this.labScene.renderer.domElement;
    dom.addEventListener('pointerdown', (e) => {
      downX = e.clientX;
      downY = e.clientY;
    });

    dom.addEventListener('pointerup', (e) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = dom.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, this.labScene.camera);

      // Check if an interactive object was clicked first
      const visibleInteractables = this.labScene.interactables.filter((o) => {
        let cur = o;
        while (cur) {
          if (cur.visible === false) return false;
          cur = cur.parent;
        }
        return true;
      });
      const objHits = raycaster.intersectObjects(visibleInteractables, false);
      if (objHits.length > 0) {
        // Walk toward clicked object!
        const p = new THREE.Vector3();
        objHits[0].object.getWorldPosition(p);
        this.walkTo(p.x, p.z + 0.55);
        this.actionWaveTimer = 0.6;
        return;
      }

      // Otherwise check floor click
      const floorHits = raycaster.intersectObject(this.walkPlane, false);
      if (floorHits.length > 0) {
        const pt = floorHits[0].point;
        this.walkTo(pt.x, pt.z);
      }
    });
  }

  setRole(role, notify = true) {
    if (!['scientist', 'univ_student', 'school_student'].includes(role)) return;
    const oldPos = this.avatarGroup ? this.avatarGroup.position.clone() : new THREE.Vector3(0, 0, 2.35);
    const oldRot = this.avatarGroup ? this.avatarGroup.rotation.y : 0;
    this.role = role;
    localStorage.setItem('lab4123932_role', role);
    this._buildAvatar();
    this.avatarGroup.position.copy(oldPos);
    this.avatarGroup.rotation.y = oldRot;

    document.querySelectorAll('.avatar-role-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.role === role);
    });

    if (notify) {
      this.audio.playClick();
      const names = {
        scientist: '🔬 นักวิทยาศาสตร์',
        univ_student: '🎓 นักศึกษา',
        school_student: '🎒 นักเรียน'
      };
      const gText = this.gender === 'female' ? 'หญิง' : 'ชาย';
      this.hud.showToast(`เปลี่ยนบทบาทเป็น ${names[role]} (${gText}) แล้ว`, 'info', 2600);
      this.hud.addLog(`เปลี่ยนตัวละครเป็น ${names[role]} (${gText})`);
    }
  }

  _isBlocked(x, z) {
    const r = this.playerRadius;
    if (x < -5.45 || x > 5.45 || z < -3.35 || z > 4.05) return true;
    for (const box of this.obstacles) {
      if (x > box.minX - r && x < box.maxX + r && z > box.minZ - r && z < box.maxZ + r) {
        return true;
      }
    }
    return false;
  }

  _pushOutOfObstacles(x, z) {
    const r = this.playerRadius;
    let rx = Math.max(-5.45, Math.min(5.45, x));
    let rz = Math.max(-3.35, Math.min(4.05, z));
    for (const box of this.obstacles) {
      const minX = box.minX - r;
      const maxX = box.maxX + r;
      const minZ = box.minZ - r;
      const maxZ = box.maxZ + r;
      if (rx > minX && rx < maxX && rz > minZ && rz < maxZ) {
        const dLeft = Math.abs(rx - minX);
        const dRight = Math.abs(maxX - rx);
        const dTop = Math.abs(rz - minZ);
        const dBottom = Math.abs(maxZ - rz);
        const m = Math.min(dLeft, dRight, dTop, dBottom);
        if (m === dLeft) rx = minX - 0.02;
        else if (m === dRight) rx = maxX + 0.02;
        else if (m === dTop) rz = minZ - 0.02;
        else rz = maxZ + 0.02;
      }
    }
    return { x: Math.max(-5.45, Math.min(5.45, rx)), z: Math.max(-3.35, Math.min(4.05, rz)) };
  }

  _moveWithCollision(dx, dz) {
    const curX = this.avatarGroup.position.x;
    const curZ = this.avatarGroup.position.z;
    let nextX = curX;
    let nextZ = curZ;

    // Axis-separated sliding so character glides smoothly along lab tables & walls
    if (!this._isBlocked(curX + dx, curZ)) {
      nextX = curX + dx;
    }
    if (!this._isBlocked(nextX, curZ + dz)) {
      nextZ = curZ + dz;
    }

    const moved = Math.hypot(nextX - curX, nextZ - curZ);
    this.avatarGroup.position.x = nextX;
    this.avatarGroup.position.z = nextZ;
    return moved;
  }

  walkTo(x, z) {
    const safe = this._pushOutOfObstacles(x, z);
    this.targetPos = new THREE.Vector3(safe.x, 0, safe.z);
    this.destMarker.position.set(safe.x, 0.02, safe.z);
    this.destMarker.visible = true;
    this.blockedFrames = 0;
  }

  triggerProximityInteract() {
    this.actionWaveTimer = 0.65;
    if (this.nearestInteractable) {
      this.onProximityInteract(this.nearestInteractable.userData, this.nearestInteractable);
    } else {
      this.audio.playClick();
      this.hud.showToast('เดินเข้าไปใกล้วัตถุหรือสถานีในห้องแล็บ แล้วกด E เพื่อโต้ตอบ', 'info', 2200);
    }
  }

  toggleFollowCamera() {
    this.followCam = !this.followCam;
    this.audio.playClick();
    const btn = document.getElementById('btn-cam-follow');
    if (btn) {
      btn.classList.toggle('active', this.followCam);
      btn.textContent = this.followCam ? '🎥 กล้องตามตัวละคร' : '🎥 กล้องอิสระ';
    }
    this.hud.showToast(
      this.followCam ? 'เปิดโหมดกล้องติดตามตัวละคร (กด C เพื่อสลับ)' : 'เปิดโหมดหมุนกล้องอิสระ 360°',
      'info',
      2200
    );
  }

  /* =========================================================
     3. DYNAMIC GAME-STATE SCENE CONTROLLER & PROP ANIMATIONS
     ========================================================= */
  _buildDynamicSceneLightsAndProps() {
    // Dynamic Zone Spotlight Ring on floor that morphs color/position per active game module
    this.zoneRing = new THREE.Mesh(
      new THREE.RingGeometry(1.1, 1.28, 48),
      new THREE.MeshBasicMaterial({
        color: 0x10b981,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.6
      })
    );
    this.zoneRing.rotation.x = -Math.PI / 2;
    this.zoneRing.position.set(0, 0.012, 0.6);
    this.labScene.scene.add(this.zoneRing);

    // Code Red Emergency Strobe PointLight
    this.sirenLight = new THREE.PointLight(0xef4444, 0, 18);
    this.sirenLight.position.set(0, 4.1, 0);
    this.labScene.scene.add(this.sirenLight);

    // Theme Accent PointLight
    this.themeLight = new THREE.PointLight(0x10b981, 0.8, 15);
    this.themeLight.position.set(0, 3.8, 0);
    this.labScene.scene.add(this.themeLight);
  }

  /**
   * Transform 3D scene atmosphere, lighting, zone spotlight, and props according to active module / theme
   */
  applyGameSceneState(modId) {
    const themeMap = {
      m1: { theme: 'theme_audit', bg: 0x0b1325, light: 0xf59e0b, ringPos: [0, 0.6], ringScale: 2.2, siren: false, label: 'โหมดสแกนจุดเสี่ยง ESPreL' },
      m2: { theme: 'theme_chem', bg: 0x071a1e, light: 0x10b981, ringPos: [0, 0.6], ringScale: 1.6, siren: false, label: 'โหมดห้องปฏิบัติการเคมี (GHS/SDS)' },
      m3: { theme: 'theme_chem', bg: 0x071a1e, light: 0xeab308, ringPos: [2.3, -3.2], ringScale: 1.8, siren: false, label: 'โหมดคลังสารเคมี 4 โซน' },
      m4: { theme: 'theme_chem', bg: 0x0c192c, light: 0x38bdf8, ringPos: [5.1, 1.9], ringScale: 1.5, siren: false, label: 'โหมดสถานีคัดแยกของเสียอันตราย' },
      m5_bio: { theme: 'theme_bio', bg: 0x061c24, light: 0x06b6d4, ringPos: [-2.3, -3.2], ringScale: 1.4, siren: false, label: 'โหมดห้องปฏิบัติการชีววิทยา' },
      m6_micro: { theme: 'theme_bio', bg: 0x041628, light: 0x38bdf8, ringPos: [-2.3, -3.2], ringScale: 1.5, siren: false, label: 'โหมดห้องชีวนิรภัย BSL-2 & Autoclave' },
      m7_phys_elec: { theme: 'theme_physics', bg: 0x130d26, light: 0xa855f7, ringPos: [2.4, 3.3], ringScale: 1.5, siren: false, label: 'โหมดห้องปฏิบัติการฟิสิกส์ไฟฟ้าแรงสูง' },
      m8_phys_laser: { theme: 'theme_physics', bg: 0x0f0b24, light: 0x22c55e, ringPos: [2.4, 3.3], ringScale: 1.5, siren: false, label: 'โหมดสนามแสงเลเซอร์และกลศาสตร์' },
      m5: { theme: 'theme_classroom', bg: 0x0f2138, light: 0x34d399, ringPos: [0, 0.6], ringScale: 1.7, siren: false, label: 'โหมดห้องเรียนวิทยาศาสตร์ ป.6–ม.ต้น' },
      m6: { theme: 'theme_codered', bg: 0x1f0910, light: 0xef4444, ringPos: [-4.7, 1.6], ringScale: 1.6, siren: true, label: '🚨 CODE RED โหมดระงับวิกฤตฉุกเฉิน' }
    };

    const cfg = themeMap[modId] || themeMap.m1;
    this.currentTheme = cfg.theme;
    this.sirenActive = cfg.siren;

    // Update background & fog color if not in transparent AR mode
    const bgColor = new THREE.Color(cfg.bg);
    this.labScene.scene.fog.color.copy(bgColor);
    if (this.labScene.scene.background) {
      this.labScene.scene.background.copy(bgColor);
    }

    // Update theme light & floor zone spotlight ring
    this.themeLight.color.setHex(cfg.light);
    this.zoneRing.material.color.setHex(cfg.light);
    this.zoneRing.position.set(cfg.ringPos[0], 0.015, cfg.ringPos[1]);
    this.zoneRing.scale.set(cfg.ringScale, cfg.ringScale, 1);

    // Auto-walk character near active zone
    this.walkTo(cfg.ringPos[0] * 0.65, Math.max(-2.3, Math.min(3.2, cfg.ringPos[1] + 1.1)));

    const badgeEl = document.getElementById('scene-state-badge');
    if (badgeEl) badgeEl.textContent = cfg.label;
  }

  /**
   * Direct Interactive Scene Prop Toggles (Fume hood sash, Eyewash water, Fire drill, Siren)
   */
  toggleSceneProp(propName) {
    this.audio.playClick();
    if (propName === 'sash') {
      this.sashOpen = !this.sashOpen;
      const sash = this.labScene.namedGroups['fumehood_sash'];
      if (sash) sash.position.y = this.sashOpen ? 2.02 : 1.48;
      this.hud.showToast(this.sashOpen ? 'เปิดบานกระจกตู้ดูดควันขึ้นสุด' : 'ปรับบานกระจกตู้ดูดควันลงระดับปลอดภัย (ESPreL)', 'info', 2200);
    } else if (propName === 'eyewash') {
      const w = this.labScene.namedGroups['eyewash_water'];
      if (w) {
        w.visible = !w.visible;
        if (w.visible) this.audio.playSpray();
        this.hud.showToast(w.visible ? '💦 เปิดน้ำอ่างล้างตาและฝักบัวฉุกเฉิน' : 'ปิดน้ำอ่างล้างตาฉุกเฉิน', 'info', 2200);
      }
    } else if (propName === 'fire') {
      const f = this.labScene.namedGroups['fire_hazard_zone'];
      if (f) {
        f.visible = !f.visible;
        this.hud.showToast(f.visible ? '🔥 จำลองเพลิงไหม้สารเคมีบนโต๊ะกลาง' : 'ดับเพลิงจำลองแล้ว', 'info', 2200);
      }
    } else if (propName === 'siren') {
      this.sirenActive = !this.sirenActive;
      if (this.sirenActive) this.audio.playAlarm();
      this.hud.showToast(this.sirenActive ? '🚨 เปิดไฟไซเรนฉุกเฉิน CODE RED' : 'ปิดไฟไซเรนฉุกเฉิน', 'info', 2200);
    }
  }

  _bindUIControls() {
    // Gender selector buttons (strictly [data-gender] only so role buttons are unaffected)
    document.querySelectorAll('.avatar-gender-btn[data-gender]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.gender === this.gender);
      btn.addEventListener('click', () => this.setGender(btn.dataset.gender, true));
    });

    // Camera follow button
    const btnFollow = document.getElementById('btn-cam-follow');
    if (btnFollow) {
      btnFollow.addEventListener('click', () => this.toggleFollowCamera());
    }

    // On-screen D-Pad controls (Mouse / Touch hold)
    const bindDpad = (id, keyName) => {
      const el = document.getElementById(id);
      if (!el) return;
      const start = (e) => {
        e.preventDefault();
        this.keys[keyName] = true;
        this.targetPos = null;
        this.destMarker.visible = false;
      };
      const end = () => {
        this.keys[keyName] = false;
      };
      el.addEventListener('pointerdown', start);
      el.addEventListener('pointerup', end);
      el.addEventListener('pointerleave', end);
    };

    bindDpad('dpad-up', 'w');
    bindDpad('dpad-down', 's');
    bindDpad('dpad-left', 'a');
    bindDpad('dpad-right', 'd');

    const btnInteract = document.getElementById('dpad-act');
    if (btnInteract) {
      btnInteract.addEventListener('click', () => this.triggerProximityInteract());
    }

    // Character role selector buttons (Scientist / University Student / School Student)
    document.querySelectorAll('.avatar-role-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.role === this.role);
      btn.addEventListener('click', () => this.setRole(btn.dataset.role));
    });

    // Scene environment prop buttons
    document.querySelectorAll('[data-scene-prop]').forEach((btn) => {
      btn.addEventListener('click', () => this.toggleSceneProp(btn.dataset.sceneProp));
    });
  }

  /* =========================================================
     4. PER-FRAME UPDATE (60 FPS MOVEMENT, ANIMATION & PROXIMITY)
     ========================================================= */
  update(dt, elapsed) {
    if (!this.avatarGroup) return;

    let moveX = 0;
    let moveZ = 0;

    if (this.keys.w) moveZ -= 1;
    if (this.keys.s) moveZ += 1;
    if (this.keys.a) moveX -= 1;
    if (this.keys.d) moveX += 1;

    let isMoving = false;
    const speed = this.moveSpeed * (this.keys.shift ? this.sprintMultiplier : 1);

    if (moveX !== 0 || moveZ !== 0) {
      // Relative to camera horizontal yaw
      const camForward = new THREE.Vector3();
      this.labScene.camera.getWorldDirection(camForward);
      camForward.y = 0;
      camForward.normalize();
      const camRight = new THREE.Vector3().crossVectors(camForward, new THREE.Vector3(0, 1, 0)).normalize();

      const dir = new THREE.Vector3()
        .addScaledVector(camForward, -moveZ)
        .addScaledVector(camRight, moveX)
        .normalize();

      const moved = this._moveWithCollision(dir.x * speed * dt, dir.z * speed * dt);
      this.avatarGroup.rotation.y = Math.atan2(dir.x, dir.z);
      isMoving = moved > 0.0005;
    } else if (this.targetPos) {
      const toTarget = new THREE.Vector3().subVectors(this.targetPos, this.avatarGroup.position);
      toTarget.y = 0;
      const dist = toTarget.length();
      if (dist > 0.08) {
        toTarget.normalize();
        const step = Math.min(dist, speed * dt);
        const moved = this._moveWithCollision(toTarget.x * step, toTarget.z * step);
        this.avatarGroup.rotation.y = Math.atan2(toTarget.x, toTarget.z);
        if (moved < 0.002) {
          this.blockedFrames += 1;
          if (this.blockedFrames > 10) {
            this.targetPos = null;
            this.destMarker.visible = false;
            this.blockedFrames = 0;
          }
        } else {
          this.blockedFrames = 0;
          isMoving = true;
        }
      } else {
        this.targetPos = null;
        this.destMarker.visible = false;
      }
    }

    // Safety clamp & push-out guarantee (never inside tables or outside walls)
    const safePos = this._pushOutOfObstacles(this.avatarGroup.position.x, this.avatarGroup.position.z);
    this.avatarGroup.position.x = safePos.x;
    this.avatarGroup.position.z = safePos.z;

    // Procedural Walk / Idle / Action Animation
    if (isMoving) {
      this.walkCycle += dt * (this.keys.shift ? 15 : 10);
      const swing = Math.sin(this.walkCycle) * 0.55;
      this.leftLeg.rotation.x = swing;
      this.rightLeg.rotation.x = -swing;
      this.leftArm.rotation.x = -swing * 0.8;
      this.rightArm.rotation.x = swing * 0.8;
      this.torso.position.y = 0.88 + Math.abs(Math.sin(this.walkCycle)) * 0.025;
    } else {
      this.leftLeg.rotation.x *= 0.85;
      this.rightLeg.rotation.x *= 0.85;
      this.leftArm.rotation.x *= 0.85;
      this.torso.position.y = 0.88 + Math.sin(elapsed * 2.5) * 0.01;
      if (this.actionWaveTimer <= 0) {
        this.rightArm.rotation.x *= 0.85;
      }
    }

    if (this.actionWaveTimer > 0) {
      this.actionWaveTimer -= dt;
      this.rightArm.rotation.x = -1.2 + Math.sin(elapsed * 18) * 0.35;
    }

    // Follow Camera & Near-Camera Label Fade
    const camDist = this.labScene.camera.position.distanceTo(this.avatarGroup.position);
    if (this.nameSprite) {
      this.nameSprite.visible = camDist > 2.4;
    }

    if (this.followCam) {
      const charPos = this.avatarGroup.position;
      this.labScene.controls.target.lerp(new THREE.Vector3(charPos.x, 1.15, charPos.z), Math.min(1, dt * 6));
      if (isMoving) {
        this.labScene.camLerp.active = false;
        const desiredCam = new THREE.Vector3(charPos.x, 3.4, charPos.z + 3.8);
        this.labScene.camera.position.lerp(desiredCam, Math.min(1, dt * 3.5));
      }
    }

    // Pulse zone ring & emergency siren strobe
    this.zoneRing.rotation.z = elapsed * 0.8;
    const pulse = 1 + Math.sin(elapsed * 3.5) * 0.06;
    this.footRing.scale.set(pulse, pulse, 1);

    if (this.sirenActive) {
      this.sirenLight.intensity = (Math.sin(elapsed * 14) + 1) * 1.3;
    } else {
      this.sirenLight.intensity = 0;
    }

    // Find nearest interactive object for [E] proximity prompt
    this._updateProximityPrompt();
  }

  _updateProximityPrompt() {
    const charPos = this.avatarGroup.position;
    let best = null;
    let bestDist = 1.95; // Max interaction radius in meters
    const tempV = new THREE.Vector3();

    for (const obj of this.labScene.interactables) {
      let cur = obj;
      let vis = true;
      while (cur) {
        if (cur.visible === false) { vis = false; break; }
        cur = cur.parent;
      }
      if (!vis) continue;

      obj.getWorldPosition(tempV);
      const d = Math.hypot(tempV.x - charPos.x, tempV.z - charPos.z);
      if (d < bestDist) {
        bestDist = d;
        best = obj;
      }
    }

    this.nearestInteractable = best;
    const promptEl = document.getElementById('proximity-prompt');
    if (!promptEl) return;

    if (best && best.userData?.title) {
      promptEl.textContent = `⚡ กด [E] หรือคลิก — ${best.userData.title}`;
      promptEl.classList.remove('hidden');
    } else {
      promptEl.classList.add('hidden');
    }
  }
}
