import * as THREE from 'three';
import { LabScene3D } from './scene-lab.js?v=202705';
import { LabAudioSynth } from './audio-synth.js';
import { LabInteraction } from './interaction.js';
import { LabHUD } from './hud-ui.js';
import { LabModulesController } from './modules/lab-modules.js';
import { UnifiedLabModes } from './ar-hand-modes.js';
import { StudentDatabaseClient } from './student-db.js';
import { PlayerAndSceneController } from './player-controller.js?v=202705';

async function bootstrap() {
  const container = document.getElementById('canvas-container');
  const audio = new LabAudioSynth();
  const labScene = new LabScene3D(container);

  let modulesCtrl = null;
  let playerCtrl = null;

  const hud = new LabHUD(
    audio,
    (role) => {
      hud.addLog(role === 'teacher' ? 'สลับเป็นโหมดครูผู้สอน (แสดงเกณฑ์และเฉลย)' : 'สลับเป็นโหมดนักศึกษาปฏิบัติการ');
    },
    (preset) => {
      labScene.focusCamera(preset);
    }
  );

  // Initialize Playable 3D Male/Female Character & Dynamic Scene Controller
  playerCtrl = new PlayerAndSceneController(labScene, hud, audio, (userData) => {
    if (modulesCtrl) modulesCtrl.handle3DClick(userData);
  });

  // Initialize 3 Unified Modes (3D / AR Textbook / MediaPipe Hands)
  new UnifiedLabModes(labScene, hud, audio);

  // Initialize CS2027-pattern Student Roster & DB Client
  const studentDb = new StudentDatabaseClient(hud, audio, () => {
    const summary = hud.updateProgress(modulesCtrl ? modulesCtrl.progress : {});
    return {
      ...summary,
      progress: modulesCtrl ? modulesCtrl.progress : {}
    };
  });

  // Hook student selection to auto-select Male/Female avatar based on prefix (นาย / นางสาว)
  const origSelect = studentDb.selectStudent.bind(studentDb);
  studentDb.selectStudent = (student, notify = true) => {
    origSelect(student, notify);
    if (student && student.full_name && playerCtrl) {
      if (student.full_name.startsWith('นาย')) {
        playerCtrl.setGender('male', false);
      } else if (student.full_name.startsWith('นางสาว')) {
        playerCtrl.setGender('female', false);
      }
    }
  };

  // Load course datasets & student roster in parallel
  try {
    const [chemicals, esprel, scenarios, labs10] = await Promise.all([
      fetch('data/chemicals-sds.json').then((r) => r.json()),
      fetch('data/esprel-hazards.json').then((r) => r.json()),
      fetch('data/scenarios.json').then((r) => r.json()),
      fetch('data/labs10-boardgame.json').then((r) => r.json()),
      studentDb.init()
    ]);

    modulesCtrl = new LabModulesController(labScene, hud, audio, { chemicals, esprel, scenarios, labs10 });
    const origSwitch = modulesCtrl.switchModule.bind(modulesCtrl);
    modulesCtrl.switchModule = (modId) => {
      origSwitch(modId);
      if (playerCtrl) playerCtrl.applyGameSceneState(modId);
    };
    modulesCtrl.init();

    // Support direct ?mod=m1..m6 deep-linking from InterLab 2027 Dashboard
    const urlMod = new URLSearchParams(window.location.search).get('mod');
    if (urlMod && modulesCtrl.switchModule) {
      modulesCtrl.switchModule(urlMod);
    }

    // Photorealistic PBR Lighting Preset Switcher (studio / cyber / emergency)
    const pbrBtn = document.getElementById('btn-pbr-light');
    if (pbrBtn) {
      const modes = [
        { key: 'studio', label: '💡 PBR: Studio' },
        { key: 'cyber', label: '🌙 PBR: Night' },
        { key: 'emergency', label: '🚨 PBR: Code-Red' }
      ];
      let modeIdx = 0;
      pbrBtn.addEventListener('click', () => {
        modeIdx = (modeIdx + 1) % modes.length;
        const m = modes[modeIdx];
        labScene.setLightingPreset(m.key);
        pbrBtn.textContent = m.label;
        hud.addLog(`เปลี่ยนบรรยากาศแสงห้องปฏิบัติการ 3D เป็นโหมด ${m.label}`, 'ok');
      });
    }

    new LabInteraction(labScene, (userData) => {
      if (modulesCtrl) modulesCtrl.handle3DClick(userData);
    });

    hud.addLog('โหลดตัวละคร 3 มิติ (ชาย/หญิง) ระบบควบคุม WASD/เมาส์ และฉากไดนามิก 10 ปฏิบัติการสำเร็จ', 'ok');
  } catch (err) {
    console.error('Failed to load simulator datasets:', err);
    hud.showToast('ไม่สามารถโหลดไฟล์ข้อมูล JSON ได้ กรุณาเปิดผ่าน XAMPP (http://localhost)', 'error', 6000);
  }

  // 60 FPS Animation Loop
  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.getElapsedTime();
    if (playerCtrl) playerCtrl.update(dt, elapsed);
    labScene.update(dt, elapsed);
  }
  animate();
}

bootstrap();
