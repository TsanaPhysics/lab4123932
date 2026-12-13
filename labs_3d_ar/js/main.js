/**
 * InterLab 2027 — 3D & AR Interactive Virtual Lab Suite Main Controller
 * Course 4123932 Science Laboratory Management (2/2569, RBRU)
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { LabAudioSFX } from './audio-sfx.js';
import { createAllStations } from './lab-stations.js';
import { ArGestureController } from './ar-gesture-controller.js';

const MSDS_DB = {
  HCl: {
    name: 'Hydrochloric Acid (HCl 37%)',
    ghs: 'GHS05 กัดกร่อน · GHS07 ระคายเคือง',
    nfpa: 'H:3  F:0  R:1',
    storage: 'ตู้เก็บกรดทนการกัดกร่อน แยกจากด่าง (NaOH) และสารอินทรีย์ไวไฟ',
    firstAid: 'ล้างตา/ผิวหนังด้วยน้ำสะอาดอย่างน้อย 15 นาที ห้ามเทน้ำลงในกรดเข้มข้น'
  },
  NaOH: {
    name: 'Sodium Hydroxide (NaOH 0.1M)',
    ghs: 'GHS05 กัดกร่อนรุนแรงต่อตาและผิวหนัง',
    nfpa: 'H:3  F:0  R:1',
    storage: 'ภาชนะพลาสติก HDPE ปิดสนิท แยกห่างจากกรดแก่และโลหะเบา (Al, Zn)',
    firstAid: 'ล้างออกด้วยน้ำไหลผ่าน 15–20 นาที รีบพบแพทย์หากเข้าตา'
  },
  Ethanol: {
    name: 'Ethanol 95% (C₂H₅OH)',
    ghs: 'GHS02 ของเหลวไวไฟสูง · GHS07 ระคายเคืองตา',
    nfpa: 'H:2  F:3  R:0',
    storage: 'ตู้เก็บสารไวไฟ (Flammable Cabinet) ห่างจากประกายไฟและสารออกซิไดซ์',
    firstAid: 'ดับเพลิงด้วยถัง CO₂ หรือผงเคมีแห้ง หากสูดดมให้นำออกไปรับอากาศบริสุทธิ์'
  }
};

// Pre-allocated zero-GC math objects
const _pointer = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();
const _clock = new THREE.Clock();

const sfx = new LabAudioSFX();

// DOM references
const canvasContainer = document.getElementById('scene-container');
const arBackdrop = document.getElementById('ar-backdrop');
const arVideo = document.getElementById('ar-video');
const arSynthetic = document.getElementById('ar-synthetic-marker');
const pipBox = document.getElementById('gesture-pip');
const pipVideo = document.getElementById('pip-video');
const pipCanvas = document.getElementById('pip-canvas');
const hoverTooltip = document.getElementById('hover-tooltip');
const statusText = document.getElementById('mode-status-text');
const toastEl = document.getElementById('toast');

// Three.js Renderer + Scene + RoomEnvironment PBR IBL (with WebGL safety fallback)
let renderer = null;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (err) {
  const fb = document.getElementById('webgl-fallback');
  const fbMsg = document.getElementById('webgl-fallback-msg');
  if (fb) fb.classList.add('visible');
  if (fbMsg && err?.message) {
    fbMsg.textContent = `ไม่สามารถเปิด WebGL 3D ได้ (${err.message}) — กรุณาเปิด Hardware Acceleration หรือใช้งานห้องแล็บ 2D Interactive`;
  }
  throw err;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
canvasContainer.appendChild(renderer.domElement);

renderer.domElement.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  showToast('⚠️ สัญญาณกราฟิก WebGL ถูกพักชั่วคราว กำลังกู้คืนฉาก 3D...', 'warn');
});

const scene = new THREE.Scene();
const pmremGenerator = new THREE.PMREMGenerator(renderer);
const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environment = envTex;
pmremGenerator.dispose();

// Studio background grid (hidden in AR mode)
const studioBgColor = new THREE.Color(0x070b14);
scene.background = studioBgColor;

const gridHelper = new THREE.GridHelper(12, 24, 0x38bdf8, 0x1e293b);
gridHelper.position.y = -1.0;
gridHelper.material.transparent = true;
gridHelper.material.opacity = 0.28;
scene.add(gridHelper);

// Key + Fill + Rim Lights
const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x0f172a, 0.75);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 1.35);
dirLight.position.set(3.2, 5.2, 4.0);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(1024, 1024);
scene.add(dirLight);

const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.65);
rimLight.position.set(-3.5, 2.5, -3.0);
scene.add(rimLight);

// Camera & OrbitControls + Smooth Camera Presets
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 40);
camera.position.set(0.2, 1.45, 3.65);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.target.set(0, 0.45, 0);
controls.minDistance = 1.4;
controls.maxDistance = 8.5;
controls.maxPolarAngle = Math.PI * 0.56;

const CAMERA_PRESETS = {
  1: {
    overview:  { pos: [0.2, 1.45, 3.65],  target: [0, 0.45, 0] },
    equipment: { pos: [-1.15, 0.95, 1.65], target: [-1.15, 0.45, 0.18] },
    hazard:    { pos: [0.75, 1.15, 2.05], target: [0.65, 0.52, 0.0] }
  },
  2: {
    overview:  { pos: [0.2, 1.45, 3.65],  target: [0, 0.45, 0] },
    equipment: { pos: [0.45, 0.88, 1.72], target: [0.45, 0.45, 0.15] },
    hazard:    { pos: [-0.85, 1.18, 2.0], target: [-0.92, 0.72, -0.05] }
  },
  3: {
    overview:  { pos: [0.2, 1.45, 3.65],  target: [0, 0.45, 0] },
    equipment: { pos: [-0.55, 0.85, 1.85], target: [-0.45, 0.3, 0.12] },
    hazard:    { pos: [1.18, 1.05, 1.85], target: [1.25, 0.65, -0.05] }
  }
};

const camLerp = {
  active: false,
  pos: new THREE.Vector3(),
  target: new THREE.Vector3()
};

function applyCameraPreset(presetName = 'overview', silent = false) {
  const stPresets = CAMERA_PRESETS[activeStationId] || CAMERA_PRESETS[1];
  const p = stPresets[presetName] || stPresets.overview;
  camLerp.pos.set(...p.pos);
  camLerp.target.set(...p.target);
  camLerp.active = true;
  document.querySelectorAll('[data-cam-preset]').forEach((b) => {
    b.classList.toggle('active', b.dataset.camPreset === presetName);
  });
  if (!silent) sfx.click(620);
}

const STATION_CHALLENGES = {
  1: [
    { key: 's1_objective', text: '<strong>⚡ Micro-Challenge S1:</strong> คลิกกล้องจุลทรรศน์ 3D เพื่อหมุนเลนส์วัตถุ (4x → 40x)!' },
    { key: 's1_focus', text: '<strong>🔬 โฟกัสให้คมเป๊ะ:</strong> เลื่อนสไลเดอร์โฟกัสไปช่วง <strong>62%–74%</strong> จนภาพเซลล์คมชัด!' },
    { key: 's1_bsc_ac', text: '<strong>🧫 คุมตู้ BSL-2:</strong> คลิกเปิดหลอด UV-C หรือเริ่มรอบฆ่าเชื้อ Autoclave 121°C!' }
  ],
  2: [
    { key: 's2_sash', text: '<strong>🌬️ Micro-Challenge S2:</strong> ปรับกระจก Fume Hood ให้ลมอยู่ในช่วงปลอดภัย <strong>80–120 fpm</strong>!' },
    { key: 's2_titrate', text: '<strong>💖 ล่าจุดยุติสีชมพู:</strong> หยด NaOH ลงขวดจน pH แตะ <strong>8.2–10.5</strong> (Phenolphthalein)!' },
    { key: 's2_msds', text: '<strong>☢️ สแกนฉลาก GHS:</strong> คลิกขวดสารเคมี 3D (HCl / NaOH / Ethanol) เพื่อตรวจ SDS!' }
  ],
  3: [
    { key: 's3_beamstop', text: '<strong>🛡️ Micro-Challenge S3:</strong> กดเปิด <strong>Beam-Stop Interlock</strong> กั้นลำแสงเลเซอร์ Class 3B!' },
    { key: 's3_loto', text: '<strong>🔒 ตัดไฟแรงสูง 380V:</strong> คลิกตู้ไฟแรงสูงเพื่อล็อกกุญแจ <strong>LOTO → 0V</strong> อย่างปลอดภัย!' },
    { key: 'mode_ar_ai', text: '<strong>🖐️ โบนัส Gen Z:</strong> ลองสลับเป็นโหมด <strong>AR หนังสือ</strong> หรือ <strong>AI ควบคุมด้วยมือ</strong>!' }
  ]
};

// Lab Pivot & Stations
const labPivot = new THREE.Group();
scene.add(labPivot);

const stations = createAllStations();
let activeStationId = 1;
Object.entries(stations).forEach(([id, st]) => {
  st.group.visible = Number(id) === activeStationId;
  labPivot.add(st.group);
});

// Mastery & Score System (0..100 pts, CLO1)
const tasks = {
  s1_objective: { pts: 10, done: false, label: 'หมุนเลนส์วัตถุกล้องจุลทรรศน์' },
  s1_focus: { pts: 10, done: false, label: 'ปรับโฟกัสสไลด์ให้อยู่ในระยะคมชัด' },
  s1_bsc_ac: { pts: 10, done: false, label: 'ควบคุมตู้ BSL-2 UV/Airflow หรือ Autoclave' },
  s2_sash: { pts: 10, done: false, label: 'ปรับกระจก Fume Hood ในช่วงปลอดภัย 80–120 fpm' },
  s2_titrate: { pts: 15, done: false, label: 'ไทเทรตถึงจุดยุติ Phenolphthalein (pH 8.2–10.5)' },
  s2_msds: { pts: 10, done: false, label: 'ตรวจสอบฉลาก MSDS/GHS บนขวดสารเคมี 3D' },
  s3_beamstop: { pts: 10, done: false, label: 'เปิดใช้งาน Beam-Stop Interlock กั้นลำแสงเลเซอร์' },
  s3_loto: { pts: 15, done: false, label: 'ล็อกกุญแจ LOTO ตัดไฟแรงสูง 380V → 0V' },
  mode_ar_ai: { pts: 10, done: false, label: 'ทดลองใช้งานโหมด AR หรือ AI Gesture' }
};

function getTotalScore() {
  let sum = 0;
  for (const key in tasks) {
    if (tasks[key].done) sum += tasks[key].pts;
  }
  return sum;
}

function completeTask(key) {
  if (!tasks[key] || tasks[key].done) return;
  tasks[key].done = true;
  sfx.successFanfare();
  showToast(`✓ ผ่านภารกิจ (+${tasks[key].pts} คะแนน) ${tasks[key].label}`, 'success');
  renderScoreUI();
}

function renderScoreUI() {
  const score = getTotalScore();
  const totalTasks = Object.keys(tasks).length;
  const doneTasks = Object.values(tasks).filter((t) => t.done).length;

  const scoreValEl = document.getElementById('hud-score-val');
  const scoreBarEl = document.getElementById('hud-score-bar');
  const passBadgeEl = document.getElementById('hud-pass-badge');
  if (scoreValEl) scoreValEl.textContent = `${score} / 100`;
  if (scoreBarEl) scoreBarEl.style.width = `${score}%`;
  if (passBadgeEl) {
    passBadgeEl.textContent = score >= 80 ? 'ผ่านเกณฑ์ มคอ.3 (≥80%)' : 'เป้าหมายผ่านเกณฑ์ ≥80%';
    passBadgeEl.className = score >= 80 ? 'badge-pass ok' : 'badge-pass';
  }
  const checklistEl = document.getElementById('task-checklist');
  if (checklistEl) {
    checklistEl.innerHTML = Object.values(tasks)
      .map(
        (t) =>
          `<div class="task-row ${t.done ? 'done' : ''}"><span>${t.done ? '✅' : '⬜'} ${t.label}</span><b>+${t.pts}</b></div>`
      )
      .join('');
  }

  // Update Floating Gen Z Mission HUD
  const stepLbl = document.getElementById('mission-step-label');
  const xpPill = document.getElementById('mission-xp-pill');
  const progBar = document.getElementById('mission-progress-bar');
  const chalEl = document.getElementById('mission-challenge-text');
  if (stepLbl) stepLbl.textContent = `🚀 MISSION S${activeStationId} · ${doneTasks}/${totalTasks} ขั้นตอน`;
  if (xpPill) xpPill.textContent = `${score * 10} XP · ${score}%`;
  if (progBar) progBar.style.width = `${score}%`;
  if (chalEl) {
    const list = STATION_CHALLENGES[activeStationId] || [];
    const nextItem = list.find((c) => tasks[c.key] && !tasks[c.key].done);
    if (nextItem) {
      chalEl.innerHTML = nextItem.text;
    } else if (doneTasks === totalTasks) {
      chalEl.innerHTML = '<strong>🏆 ALL CLEAR 100%!</strong> ผ่านครบทุกภารกิจ 3D/AR — กดปุ่ม <strong>ส่งผลเข้า LMS</strong> ได้เลย!';
    } else {
      chalEl.innerHTML = `<strong>✅ สถานี ${activeStationId} ครบแล้ว!</strong> สลับไปทำภารกิจในสถานีอื่นเพื่อเก็บคะแนนให้ถึง ≥80%`;
    }
  }

  // Sync 3D pulsing hotspots completion state
  Object.values(stations).forEach((st) => {
    if (!st.hotspots) return;
    st.hotspots.forEach((hGrp) => {
      const h = hGrp.userData.hotspot;
      if (!h) return;
      const isDone = Boolean(tasks[h.taskKey] && tasks[h.taskKey].done);
      if (isDone && !h.done) {
        h.done = true;
        h.ringMat.color.setHex(0x10b981);
        h.orbMat.color.setHex(0x10b981);
      }
    });
  });
}

let toastTimer = null;
function showToast(msg, type = 'info') {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.className = `toast show ${type}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.className = 'toast';
  }, 3400);
}

// Station Switching
function selectStation(id) {
  activeStationId = Number(id);
  sfx.click(580 + activeStationId * 90);
  Object.entries(stations).forEach(([k, st]) => {
    st.group.visible = Number(k) === activeStationId;
  });

  document.querySelectorAll('[data-station]').forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.station) === activeStationId);
  });
  document.querySelectorAll('.station-panel').forEach((p) => {
    p.classList.toggle('active', Number(p.dataset.panel) === activeStationId);
  });

  // Reset camera smoothly via preset
  labPivot.rotation.y = 0;
  applyCameraPreset('overview', true);
  renderScoreUI();
  updateStationReadouts();
}

// Unified AR & MediaPipe Gesture Controller
const arGesture = new ArGestureController({
  videoEl: arVideo,
  pipVideoEl: pipVideo,
  pipCanvasEl: pipCanvas,
  sfx,
  onStatus: (code, msg) => {
    if (statusText) statusText.textContent = msg;
    if (code === 'ar-fallback') {
      arSynthetic.classList.add('visible');
    } else if (code === 'ar') {
      arSynthetic.classList.remove('visible');
    }
  },
  onGesture: (evt) => {
    if (evt.type === 'orbit') {
      labPivot.rotation.y += evt.deltaY;
    } else if (evt.type === 'pinch') {
      triggerPrimaryStationAction();
      showToast(evt.label, 'info');
    }
  }
});

async function selectDisplayMode(mode) {
  sfx.click(700);
  document.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mode === mode);
  });

  const res = await arGesture.setMode(mode);

  if (mode === '3d') {
    scene.background = studioBgColor;
    gridHelper.visible = true;
    arBackdrop.classList.remove('active');
    arSynthetic.classList.remove('visible');
    pipBox.classList.remove('active');
    labPivot.scale.setScalar(1.0);
  } else if (mode === 'ar') {
    scene.background = null; // transparent canvas over webcam / textbook marker
    gridHelper.visible = false;
    arBackdrop.classList.add('active');
    arSynthetic.classList.toggle('visible', !res.cameraOk);
    pipBox.classList.remove('active');
    labPivot.scale.setScalar(0.86);
    completeTask('mode_ar_ai');
  } else if (mode === 'gesture') {
    scene.background = studioBgColor;
    gridHelper.visible = true;
    arBackdrop.classList.remove('active');
    arSynthetic.classList.remove('visible');
    pipBox.classList.add('active');
    labPivot.scale.setScalar(1.0);
    completeTask('mode_ar_ai');
  }
}

function triggerPrimaryStationAction() {
  if (activeStationId === 1) {
    cycleObjective();
  } else if (activeStationId === 2) {
    dripOnce(2.5);
  } else if (activeStationId === 3) {
    toggleLoto();
  }
}

/* ============================================================================
 * STATION INTERACTIONS
 * ========================================================================== */
function cycleObjective() {
  const st = stations[1].state;
  st.objectiveIdx = (st.objectiveIdx + 1) % 4;
  st.targetTurretAngle = (st.objectiveIdx * Math.PI) / 2;
  sfx.turretClick();
  completeTask('s1_objective');
  updateStationReadouts();
}

function setFocus(val) {
  const st = stations[1].state;
  st.focusPercent = Number(val);
  if (Math.abs(st.focusPercent - 68) <= 6) {
    completeTask('s1_focus');
  }
  updateStationReadouts();
}

function toggleUV() {
  const st = stations[1].state;
  st.uvOn = !st.uvOn;
  sfx.uvHum(st.uvOn);
  completeTask('s1_bsc_ac');
  updateStationReadouts();
}

function toggleAirflow() {
  const st = stations[1].state;
  st.airflowOn = !st.airflowOn;
  sfx.click(480);
  completeTask('s1_bsc_ac');
  updateStationReadouts();
}

function runAutoclave() {
  const st = stations[1].state;
  st.autoclaveRunning = true;
  st.autoclaveProgress = 0;
  sfx.uvHum(true);
  showToast('เริ่มรอบ Autoclave 121°C / 15 psi (15 นาทีจำลอง)', 'info');
  completeTask('s1_bsc_ac');
  updateStationReadouts();
}

function setSash(val) {
  const st = stations[2].state;
  st.sashPercent = Number(val);
  const fpm = Math.round(Math.max(40, Math.min(190, 4280 / (st.sashPercent + 0.5))));
  if (fpm >= 80 && fpm <= 120) {
    completeTask('s2_sash');
  } else if (fpm < 80) {
    sfx.alarmBeep();
  }
  updateStationReadouts();
}

function dripOnce(amount = 1.0) {
  const st = stations[2].state;
  st.titrantMl = Math.min(50, Number((st.titrantMl + amount).toFixed(2)));
  st.dripTimer = 0.35;
  sfx.dropPlink(st.pH);
  updateStationReadouts();
}

function toggleAutoDrip() {
  const st = stations[2].state;
  st.dripping = !st.dripping;
  sfx.click(620);
  updateStationReadouts();
}

function resetTitration() {
  const st = stations[2].state;
  st.titrantMl = 0;
  st.dripping = false;
  sfx.click(420);
  updateStationReadouts();
}

function inspectMsds(key) {
  const st = stations[2].state;
  st.selectedMsds = key;
  sfx.click(760);
  completeTask('s2_msds');
  const data = MSDS_DB[key] || MSDS_DB.HCl;
  const box = document.getElementById('msds-card');
  if (box) {
    box.innerHTML = `
      <div class="msds-title">🧪 ${data.name}</div>
      <div class="msds-row"><b>GHS</b> ${data.ghs}</div>
      <div class="msds-row"><b>NFPA 704</b> <code>${data.nfpa}</code></div>
      <div class="msds-row"><b>การจัดเก็บ</b> ${data.storage}</div>
      <div class="msds-row"><b>ปฐมพยาบาล</b> ${data.firstAid}</div>
    `;
  }
}

function toggleLaser() {
  const st = stations[3].state;
  st.laserOn = !st.laserOn;
  sfx.laserBuzz(st.laserOn);
  updateStationReadouts();
}

function setWavelength(nm) {
  const st = stations[3].state;
  st.wavelengthNm = Number(nm);
  sfx.click(720);
  updateStationReadouts();
}

function toggleBeamStop() {
  const st = stations[3].state;
  st.beamStopEngaged = !st.beamStopEngaged;
  sfx.lotoClunk(st.beamStopEngaged);
  if (st.beamStopEngaged) completeTask('s3_beamstop');
  updateStationReadouts();
}

function toggleLoto() {
  const st = stations[3].state;
  st.lotoLocked = !st.lotoLocked;
  sfx.lotoClunk(st.lotoLocked);
  if (st.lotoLocked) {
    completeTask('s3_loto');
    showToast('🔒 ล็อกกุญแจ LOTO สำเร็จ — ตัดไฟ 380V เหลือ 0V (ปลอดภัย)', 'success');
  } else {
    sfx.alarmBeep();
    showToast('⚡ ปลดล็อก LOTO — ตู้ไฟฟ้ามีแรงดัน 380V AC', 'warn');
  }
  updateStationReadouts();
}

function updateStationReadouts() {
  // Station 1
  const s1 = stations[1].state;
  const elObj = document.getElementById('s1-obj-val');
  if (elObj) elObj.textContent = s1.objectiveLabels[s1.objectiveIdx];
  const elFocus = document.getElementById('s1-focus-val');
  if (elFocus) {
    const sharpness = Math.max(0, 100 - Math.abs(s1.focusPercent - 68) * 3.2);
    elFocus.textContent = `${s1.focusPercent}% (ความคมชัด ${Math.round(sharpness)}%)`;
  }
  const btnUv = document.getElementById('btn-uv');
  if (btnUv) btnUv.textContent = s1.uvOn ? '🟣 ปิดหลอด UV-C' : '🟣 เปิดหลอด UV-C ฆ่าเชื้อ';
  const btnAir = document.getElementById('btn-airflow');
  if (btnAir) btnAir.textContent = s1.airflowOn ? '💨 ปิด Laminar Airflow' : '💨 เปิด Laminar Airflow';
  const elAc = document.getElementById('s1-ac-val');
  if (elAc) {
    elAc.textContent = `${s1.autoclaveTemp.toFixed(0)}°C · ${s1.autoclavePsi.toFixed(1)} psi (${Math.round(s1.autoclaveProgress)}%)`;
  }

  // Station 2
  const s2 = stations[2].state;
  const elFpm = document.getElementById('s2-fpm-val');
  if (elFpm) {
    const ok = s2.faceVelocityFpm >= 80 && s2.faceVelocityFpm <= 120;
    elFpm.textContent = `${s2.faceVelocityFpm} fpm ${ok ? '✓ ปลอดภัย' : '⚠ นอกเกณฑ์ 80–120'}`;
    elFpm.style.color = ok ? '#34d399' : '#f43f5e';
  }
  const elVol = document.getElementById('s2-vol-val');
  if (elVol) elVol.textContent = `${s2.titrantMl.toFixed(1)} mL`;
  const elPh = document.getElementById('s2-ph-val');
  if (elPh) {
    elPh.textContent = `pH ${s2.pH.toFixed(2)}`;
    elPh.style.color = s2.pH >= 8.2 && s2.pH <= 10.5 ? '#f472b6' : '#38bdf8';
  }
  if (s2.pH >= 8.2 && s2.pH <= 10.5) {
    completeTask('s2_titrate');
  }
  const btnDrip = document.getElementById('btn-auto-drip');
  if (btnDrip) btnDrip.textContent = s2.dripping ? '⏸ หยุดหยดอัตโนมัติ' : '💧 หยดต่อเนื่อง';

  // Station 3
  const s3 = stations[3].state;
  const btnLaser = document.getElementById('btn-laser');
  if (btnLaser) btnLaser.textContent = s3.laserOn ? '🔴 ปิดเลเซอร์' : '🟢 เปิดเลเซอร์';
  const btnStop = document.getElementById('btn-beamstop');
  if (btnStop) btnStop.textContent = s3.beamStopEngaged ? '🛡 ปลด Beam-Stop Interlock' : '🛡 เปิด Beam-Stop กั้นแสง';
  const btnLoto = document.getElementById('btn-loto');
  if (btnLoto) btnLoto.textContent = s3.lotoLocked ? '🔓 ปลดกุญแจ LOTO (380V)' : '🔒 ล็อกกุญแจ LOTO (ตัดไฟ 0V)';
  const elVolt = document.getElementById('s3-volt-val');
  if (elVolt) {
    elVolt.textContent = s3.lotoLocked ? '0 V AC (LOCKED SAFE)' : '380 V AC · 50 Hz (ENERGIZED)';
    elVolt.style.color = s3.lotoLocked ? '#34d399' : '#f43f5e';
  }
}

/* ============================================================================
 * LIVE 2D CANVASES: Eyepiece Viewfinder (St.1) & Oscilloscope (St.3)
 * ========================================================================== */
const eyepieceCanvas = document.getElementById('eyepiece-canvas');
const eyepieceCtx = eyepieceCanvas ? eyepieceCanvas.getContext('2d') : null;
const scopeCanvas = document.getElementById('oscilloscope-canvas');
const scopeCtx = scopeCanvas ? scopeCanvas.getContext('2d') : null;

function drawEyepiece(elapsed) {
  if (!eyepieceCtx || activeStationId !== 1) return;
  const s1 = stations[1].state;
  const w = eyepieceCanvas.width;
  const h = eyepieceCanvas.height;
  const cx = w / 2;
  const cy = h / 2;
  const blurPx = Math.min(8, Math.abs(s1.focusPercent - 68) * 0.24);
  const magScale = 0.65 + s1.objectiveIdx * 0.42;

  eyepieceCtx.clearRect(0, 0, w, h);
  eyepieceCtx.save();
  eyepieceCtx.beginPath();
  eyepieceCtx.arc(cx, cy, w * 0.46, 0, Math.PI * 2);
  eyepieceCtx.clip();

  // Illuminated field of view
  const grad = eyepieceCtx.createRadialGradient(cx, cy, 4, cx, cy, w * 0.46);
  grad.addColorStop(0, '#ecfeff');
  grad.addColorStop(0.85, '#bae6fd');
  grad.addColorStop(1, '#0c4a6e');
  eyepieceCtx.fillStyle = grad;
  eyepieceCtx.fillRect(0, 0, w, h);

  eyepieceCtx.filter = blurPx > 0.3 ? `blur(${blurPx.toFixed(1)}px)` : 'none';
  eyepieceCtx.translate(cx, cy);
  eyepieceCtx.scale(magScale, magScale);

  // Draw crisp biological cells (Onion epithelium / E. coli)
  eyepieceCtx.strokeStyle = '#047857';
  eyepieceCtx.lineWidth = 1.6;
  for (let r = -2; r <= 2; r++) {
    for (let c = -2; c <= 2; c++) {
      const x = c * 28 + (r % 2) * 10;
      const y = r * 20;
      eyepieceCtx.fillStyle = 'rgba(16, 185, 129, 0.22)';
      eyepieceCtx.fillRect(x - 12, y - 8, 24, 16);
      eyepieceCtx.strokeRect(x - 12, y - 8, 24, 16);
      // Nucleus
      eyepieceCtx.beginPath();
      eyepieceCtx.arc(x + Math.sin(elapsed + r + c) * 1.2, y, 3.2, 0, Math.PI * 2);
      eyepieceCtx.fillStyle = '#065f46';
      eyepieceCtx.fill();
    }
  }
  eyepieceCtx.restore();

  // Crosshair reticle
  eyepieceCtx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
  eyepieceCtx.lineWidth = 1;
  eyepieceCtx.beginPath();
  eyepieceCtx.moveTo(cx - 48, cy);
  eyepieceCtx.lineTo(cx + 48, cy);
  eyepieceCtx.moveTo(cx, cy - 48);
  eyepieceCtx.lineTo(cx, cy + 48);
  eyepieceCtx.stroke();
}

function drawOscilloscope(elapsed) {
  if (!scopeCtx || activeStationId !== 3) return;
  const s3 = stations[3].state;
  const w = scopeCanvas.width;
  const h = scopeCanvas.height;

  scopeCtx.fillStyle = '#040914';
  scopeCtx.fillRect(0, 0, w, h);

  // Graticule grid
  scopeCtx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
  scopeCtx.lineWidth = 1;
  for (let x = 0; x <= w; x += 26) {
    scopeCtx.beginPath();
    scopeCtx.moveTo(x, 0);
    scopeCtx.lineTo(x, h);
    scopeCtx.stroke();
  }
  for (let y = 0; y <= h; y += 22) {
    scopeCtx.beginPath();
    scopeCtx.moveTo(0, y);
    scopeCtx.lineTo(w, y);
    scopeCtx.stroke();
  }

  // CH1: HV 380V 50Hz AC Waveform (yellow/red)
  scopeCtx.beginPath();
  scopeCtx.strokeStyle = s3.lotoLocked ? '#10b981' : '#facc15';
  scopeCtx.lineWidth = 2;
  const hvAmp = s3.lotoLocked ? 0.5 : h * 0.28;
  for (let x = 0; x < w; x++) {
    const phase = (x / w) * Math.PI * 6 - elapsed * 6;
    const y = h * 0.36 + Math.sin(phase) * hvAmp;
    if (x === 0) scopeCtx.moveTo(x, y);
    else scopeCtx.lineTo(x, y);
  }
  scopeCtx.stroke();

  // CH2: Laser Photodiode Signal (cyan/green/red)
  const laserActive = s3.laserOn && !s3.lotoLocked && !s3.beamStopEngaged;
  scopeCtx.beginPath();
  scopeCtx.strokeStyle = laserActive
    ? s3.wavelengthNm === 532
      ? '#22c55e'
      : s3.wavelengthNm === 450
        ? '#38bdf8'
        : '#f43f5e'
    : '#475569';
  scopeCtx.lineWidth = 2;
  for (let x = 0; x < w; x++) {
    const pulse = laserActive ? (Math.sin((x / w) * Math.PI * 12 - elapsed * 10) > 0 ? -14 : 6) : 6;
    const y = h * 0.76 + pulse;
    if (x === 0) scopeCtx.moveTo(x, y);
    else scopeCtx.lineTo(x, y);
  }
  scopeCtx.stroke();

  // Channel legend
  scopeCtx.fillStyle = '#94a3b8';
  scopeCtx.font = '10px "JetBrains Mono", monospace';
  scopeCtx.fillText(s3.lotoLocked ? 'CH1: 0V SAFE (LOTO)' : 'CH1: 380V 50Hz AC', 6, 13);
  scopeCtx.fillText(laserActive ? `CH2: PD ${s3.wavelengthNm}nm ON` : 'CH2: PD BLOCKED/OFF', 6, h - 6);
}

/* ============================================================================
 * 3D RAYCASTING (Hover Tooltip & Click Action)
 * ========================================================================== */
let hoveredMeta = null;

function handlePointerMove(e) {
  const rect = renderer.domElement.getBoundingClientRect();
  _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  _raycaster.setFromCamera(_pointer, camera);

  const hits = _raycaster.intersectObjects(stations[activeStationId].group.children, true);
  let found = null;
  for (let i = 0; i < hits.length; i++) {
    if (hits[i].object.userData && hits[i].object.userData.interactive) {
      found = hits[i].object.userData.interactive;
      break;
    }
  }
  hoveredMeta = found;
  renderer.domElement.style.cursor = found ? 'pointer' : 'grab';

  if (found && hoverTooltip) {
    hoverTooltip.textContent = found.label;
    hoverTooltip.style.left = `${e.clientX + 14}px`;
    hoverTooltip.style.top = `${e.clientY - 12}px`;
    hoverTooltip.classList.add('show');
  } else if (hoverTooltip) {
    hoverTooltip.classList.remove('show');
  }
}

let pointerDownPos = { x: 0, y: 0 };
renderer.domElement.addEventListener('pointerdown', (e) => {
  pointerDownPos.x = e.clientX;
  pointerDownPos.y = e.clientY;
});
renderer.domElement.addEventListener('pointermove', handlePointerMove);
renderer.domElement.addEventListener('pointerup', (e) => {
  const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  if (moved > 7 || !hoveredMeta) return;
  const act = hoveredMeta.action;
  if (act === 'cycleObjective') cycleObjective();
  else if (act === 'toggleUV') toggleUV();
  else if (act === 'runAutoclave') runAutoclave();
  else if (act === 'optimizeSash') {
    const slider = document.getElementById('s2-sash-slider');
    if (slider) slider.value = '42';
    setSash(42);
  } else if (act === 'dripTitration') dripOnce(1.5);
  else if (act === 'inspectMsds') inspectMsds(hoveredMeta.msdsKey);
  else if (act === 'toggleLaser') toggleLaser();
  else if (act === 'toggleBeamStop') toggleBeamStop();
  else if (act === 'toggleLoto') toggleLoto();
});

/* ============================================================================
 * LMS SCORE SUBMISSION (POST ../api/lms.php + Offline Fallback)
 * ========================================================================== */
const lmsModal = document.getElementById('lms-modal');
const lmsIdInput = document.getElementById('lms-student-id');
const lmsPinInput = document.getElementById('lms-pin');
const lmsStatusMsg = document.getElementById('lms-submit-msg');

function openLmsModal() {
  sfx.click(660);
  const savedId = localStorage.getItem('interlab2027_student_id') || '';
  const savedPin = sessionStorage.getItem('interlab2027_pin') || '';
  if (lmsIdInput) lmsIdInput.value = savedId;
  if (lmsPinInput) lmsPinInput.value = savedPin;
  const scorePreview = document.getElementById('lms-score-preview');
  if (scorePreview) scorePreview.textContent = `${getTotalScore()} / 100 คะแนน (CLO1, CLO4)`;
  if (lmsStatusMsg) lmsStatusMsg.textContent = '';
  if (lmsModal) lmsModal.classList.add('open');
}

async function submitScoreToLms() {
  const student_id = (lmsIdInput?.value || '').trim();
  const pin = (lmsPinInput?.value || '').trim();
  if (!student_id || !pin) {
    if (lmsStatusMsg) lmsStatusMsg.textContent = '⚠ กรุณากรอกรหัสนักศึกษาและรหัส PIN 4 หลัก';
    return;
  }

  localStorage.setItem('interlab2027_student_id', student_id);
  sessionStorage.setItem('interlab2027_pin', pin);

  const score = getTotalScore();
  const payloadBody = {
    action: 'submit_score',
    student_id,
    pin,
    module_id: 'lab_3d_ar_suite',
    module_type: 'lab_3d_ar',
    title: 'ชุดปฏิบัติการเสมือนจริง 3D/AR & AI Gesture (3 สถานี มคอ.3)',
    score,
    max_score: 100,
    clo: 'CLO1,CLO4',
    payload: {
      completed_tasks: Object.entries(tasks)
        .filter(([, v]) => v.done)
        .map(([k]) => k),
      active_station: activeStationId
    }
  };

  if (lmsStatusMsg) lmsStatusMsg.textContent = '⏳ กำลังส่งคะแนนเข้าสู่ระบบ LMS...';

  try {
    const resp = await fetch('../api/lms.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payloadBody)
    });
    const data = await resp.json();
    if (resp.ok && (data.ok || data.success || data.status === 'ok')) {
      sfx.successFanfare();
      if (lmsStatusMsg) lmsStatusMsg.textContent = `✅ บันทึกคะแนน ${score}/100 เข้าระบบ LMS เรียบร้อยแล้ว!`;
      showToast(`ส่งผลปฏิบัติการ 3D/AR (${score}/100) เข้า LMS สำเร็จ`, 'success');
    } else {
      throw new Error(data.error || data.message || 'API rejected');
    }
  } catch (err) {
    // Graceful localStorage fallback when offline or API not reachable
    const offlineKey = 'interlab2027_offline_scores';
    const existing = JSON.parse(localStorage.getItem(offlineKey) || '[]');
    existing.push({ ...payloadBody, saved_at: new Date().toISOString() });
    localStorage.setItem(offlineKey, JSON.stringify(existing));
    if (lmsStatusMsg) {
      lmsStatusMsg.textContent = `💾 บันทึกสำรองในเครื่องแล้ว (${score}/100) — เซิร์ฟเวอร์ LMS ออฟไลน์หรือตรวจสอบ PIN (${err.message})`;
    }
    showToast('บันทึกคะแนนสำรองลง LocalStorage แล้ว', 'warn');
  }
}

/* ============================================================================
 * UI EVENT BINDINGS
 * ========================================================================== */
document.querySelectorAll('[data-station]').forEach((btn) => {
  btn.addEventListener('click', () => selectStation(btn.dataset.station));
});
document.querySelectorAll('[data-mode]').forEach((btn) => {
  btn.addEventListener('click', () => selectDisplayMode(btn.dataset.mode));
});
document.querySelectorAll('[data-cam-preset]').forEach((btn) => {
  btn.addEventListener('click', () => applyCameraPreset(btn.dataset.camPreset));
});

// Station 1 controls
document.getElementById('btn-cycle-obj')?.addEventListener('click', cycleObjective);
document.getElementById('s1-focus-slider')?.addEventListener('input', (e) => setFocus(e.target.value));
document.getElementById('btn-uv')?.addEventListener('click', toggleUV);
document.getElementById('btn-airflow')?.addEventListener('click', toggleAirflow);
document.getElementById('btn-autoclave')?.addEventListener('click', runAutoclave);

// Station 2 controls
document.getElementById('s2-sash-slider')?.addEventListener('input', (e) => setSash(e.target.value));
document.getElementById('btn-drip-once')?.addEventListener('click', () => dripOnce(1.0));
document.getElementById('btn-drip-fast')?.addEventListener('click', () => dripOnce(5.0));
document.getElementById('btn-auto-drip')?.addEventListener('click', toggleAutoDrip);
document.getElementById('btn-reset-titration')?.addEventListener('click', resetTitration);
document.querySelectorAll('[data-msds]').forEach((btn) => {
  btn.addEventListener('click', () => inspectMsds(btn.dataset.msds));
});

// Station 3 controls
document.getElementById('btn-laser')?.addEventListener('click', toggleLaser);
document.querySelectorAll('[data-wl]').forEach((btn) => {
  btn.addEventListener('click', () => setWavelength(btn.dataset.wl));
});
document.getElementById('btn-beamstop')?.addEventListener('click', toggleBeamStop);
document.getElementById('btn-loto')?.addEventListener('click', toggleLoto);

// Viewport & HUD Controls
document.getElementById('btn-toggle-hud')?.addEventListener('click', () => {
  document.getElementById('hud-drawer')?.classList.toggle('collapsed');
  sfx.click(540);
});
document.getElementById('btn-elevate-up')?.addEventListener('click', () => {
  labPivot.position.y = Math.min(0.6, labPivot.position.y + 0.12);
  sfx.click(680);
});
document.getElementById('btn-elevate-down')?.addEventListener('click', () => {
  labPivot.position.y = Math.max(-0.5, labPivot.position.y - 0.12);
  sfx.click(480);
});
document.getElementById('btn-reset-view')?.addEventListener('click', () => {
  labPivot.position.set(0, 0, 0);
  labPivot.rotation.set(0, 0, 0);
  applyCameraPreset('overview', true);
  sfx.click(600);
});
document.getElementById('btn-sfx')?.addEventListener('click', (e) => {
  const on = sfx.toggle();
  e.currentTarget.textContent = on ? '🔊 เสียง SFX เปิด' : '🔇 เสียง SFX ปิด';
});
document.getElementById('btn-auto-gesture')?.addEventListener('click', (e) => {
  const running = arGesture.toggleAutoDemo();
  e.currentTarget.textContent = running ? '⏹ หยุดทดสอบ Gesture อัตโนมัติ' : '🤖 ทดสอบ Gesture อัตโนมัติ';
  if (running) completeTask('mode_ar_ai');
});

// LMS Modal bindings
document.getElementById('btn-open-lms')?.addEventListener('click', openLmsModal);
document.getElementById('btn-close-lms')?.addEventListener('click', () => lmsModal?.classList.remove('open'));
document.getElementById('btn-confirm-lms')?.addEventListener('click', submitScoreToLms);

// Resize handler
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Initialize default readouts
inspectMsds('HCl');
renderScoreUI();
updateStationReadouts();

// 60 FPS Animation Loop
let uiTick = 0;
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, _clock.getDelta());
  const elapsed = _clock.elapsedTime;

  stations[activeStationId].update(dt, elapsed);
  arGesture.update(dt);

  if (camLerp.active) {
    camera.position.lerp(camLerp.pos, Math.min(1, dt * 6));
    controls.target.lerp(camLerp.target, Math.min(1, dt * 6));
    if (camera.position.distanceTo(camLerp.pos) < 0.03) {
      camLerp.active = false;
    }
  }
  controls.update();

  drawEyepiece(elapsed);
  drawOscilloscope(elapsed);

  uiTick += dt;
  if (uiTick >= 0.15) {
    uiTick = 0;
    updateStationReadouts();
  }

  renderer.render(scene, camera);
}

animate();
