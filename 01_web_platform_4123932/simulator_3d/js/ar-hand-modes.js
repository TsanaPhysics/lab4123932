/**
 * /interactive-3d-lab-builder — 3 Unified Display & Interaction Modes
 * Mode 1: Interactive 3D Virtual Lab
 * Mode 2: AR Book Marker & Simulation Mode (Synthetic Textbook Backdrop / Webcam)
 * Mode 3: Touchless AI Hand Tracking (MediaPipe Hands 21-Point + Auto Gesture Fallback)
 */
export class UnifiedLabModes {
  constructor(labScene, hud, audio) {
    this.labScene = labScene;
    this.hud = hud;
    this.audio = audio;
    this.mode = '3d';
    this.origBg = labScene.scene.background;

    this.arOverlay = document.getElementById('ar-backdrop');
    this.arVideo = document.getElementById('ar-webcam');
    this.handPip = document.getElementById('hand-pip');
    this.handVideo = document.getElementById('hand-video');
    this.handCanvas = document.getElementById('hand-canvas');
    this.handStatus = document.getElementById('hand-status');

    this.stream = null;
    this.autoGestureTimer = null;
    this.handsDetector = null;
    this.handLoopActive = false;

    document.querySelectorAll('.mode-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.playClick();
        this.setMode(btn.dataset.mode);
      });
    });

    const btnAuto = document.getElementById('btn-auto-gesture');
    if (btnAuto) {
      btnAuto.addEventListener('click', () => this.toggleAutoGesture());
    }

    const btnArCam = document.getElementById('btn-ar-cam');
    if (btnArCam) {
      btnArCam.addEventListener('click', () => this._startWebcam(this.arVideo));
    }
  }

  setMode(newMode) {
    this._cleanupMedia();
    this.mode = newMode;

    document.querySelectorAll('.mode-pill').forEach((b) => {
      b.classList.toggle('active', b.dataset.mode === newMode);
    });

    if (newMode === '3d') {
      this.arOverlay.classList.add('hidden');
      this.handPip.classList.add('hidden');
      this.labScene.scene.background = this.origBg;
      this.labScene.renderer.setClearAlpha(1);
      this.hud.addLog('เปลี่ยนเป็น โหมด 1 — 3D เสมือนจริง');
    } else if (newMode === 'ar') {
      this.handPip.classList.add('hidden');
      this.arOverlay.classList.remove('hidden');
      this.labScene.scene.background = null;
      this.labScene.renderer.setClearAlpha(0);
      this.labScene.focusCamera('bench');
      this.hud.showToast('เปิดโหมด AR สแกนหน้าหนังสือ (สามารถใช้ฉากหนังสือจำลอง หรือเปิดกล้องจริงได้)', 'info', 3600);
      this.hud.addLog('เปลี่ยนเป็น โหมด 2 — AR สแกนหน้าหนังสือ');
    } else if (newMode === 'hand') {
      this.arOverlay.classList.add('hidden');
      this.labScene.scene.background = this.origBg;
      this.labScene.renderer.setClearAlpha(1);
      this.handPip.classList.remove('hidden');
      this._startHandTracking();
      this.hud.addLog('เปลี่ยนเป็น โหมด 3 — AI ควบคุมด้วยมือไร้สัมผัส (MediaPipe Hands)');
    }
  }

  async _startWebcam(videoEl) {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        this.hud.showToast('เบราว์เซอร์ไม่รองรับกล้อง ใช้โหมดจำลองแทนได้ทันที', 'info');
        return false;
      }
      this.stream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 } });
      videoEl.srcObject = this.stream;
      await videoEl.play();
      return true;
    } catch (err) {
      this.hud.showToast('ไม่ได้รับสิทธิ์เปิดกล้อง สามารถกดปุ่ม "ทดสอบ Gesture อัตโนมัติ" แทนได้', 'info', 3800);
      return false;
    }
  }

  async _startHandTracking() {
    this.handStatus.textContent = 'กำลังเชื่อมต่อกล้อง MediaPipe Hands...';
    const ok = await this._startWebcam(this.handVideo);
    if (!ok) {
      this.handStatus.textContent = 'ไม่มีกล้อง — กด "ทดสอบ Gesture อัตโนมัติ"';
      return;
    }

    if (typeof window.Hands === 'function') {
      this.handsDetector = new window.Hands({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
      });
      this.handsDetector.setOptions({
        maxNumHands: 1,
        modelComplexity: 0,
        minDetectionConfidence: 0.6,
        minTrackingConfidence: 0.5
      });
      this.handsDetector.onResults((results) => this._onHandResults(results));
      this.handLoopActive = true;
      this.handErrorCount = 0;
      this.handStatus.textContent = 'กำลังตรวจจับโครงกระดูกมือ 21 จุด';
      this._pumpHandFrames();
    } else {
      this.handStatus.textContent = 'MediaPipe ออฟไลน์ — กด "ทดสอบ Gesture อัตโนมัติ"';
    }
  }

  async _pumpHandFrames() {
    if (!this.handLoopActive || !this.handsDetector) return;
    if (this.handVideo.readyState >= 2) {
      try {
        await this.handsDetector.send({ image: this.handVideo });
        this.handErrorCount = 0;
      } catch (_) {
        this.handErrorCount = (this.handErrorCount || 0) + 1;
        if (this.handErrorCount >= 3) {
          this.handLoopActive = false;
          this.handStatus.textContent = 'MediaPipe ออฟไลน์ — กด "ทดสอบ Gesture อัตโนมัติ"';
          return;
        }
      }
    }
    requestAnimationFrame(() => this._pumpHandFrames());
  }

  _onHandResults(results) {
    const ctx = this.handCanvas.getContext('2d');
    const w = this.handCanvas.width;
    const h = this.handCanvas.height;
    ctx.clearRect(0, 0, w, h);

    if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) {
      this.handStatus.textContent = 'ยกมือขึ้นหน้ากล้องเพื่อควบคุมฉาก 3 มิติ';
      return;
    }

    const lm = results.multiHandLandmarks[0];
    ctx.fillStyle = '#38bdf8';
    lm.forEach((p) => {
      ctx.beginPath();
      ctx.arc((1 - p.x) * w, p.y * h, 3, 0, Math.PI * 2);
      ctx.fill();
    });

    // Wrist Y maps to camera height & Fume Hood sash elevation
    const wristY = lm[0].y;
    const thumb = lm[4];
    const index = lm[8];
    const pinchDist = Math.hypot(thumb.x - index.x, thumb.y - index.y);

    this.labScene.camera.position.y = 2.0 + (1 - wristY) * 5.0;
    const sash = this.labScene.namedGroups['fumehood_sash'];
    if (sash) {
      sash.position.y = 1.35 + (1 - wristY) * 0.75;
    }

    if (pinchDist < 0.055) {
      this.handStatus.textContent = '🤏 ตรวจพบ Pinch Gesture — สลับมุมมองสถานี';
      this.audio.playClick();
    } else {
      this.handStatus.textContent = `✋ ระดับมือ ${Math.round((1 - wristY) * 100)}% (ควบคุมความสูงกล้อง/Sash)`;
    }
  }

  toggleAutoGesture() {
    this.audio.playClick();
    if (this.autoGestureTimer) {
      clearInterval(this.autoGestureTimer);
      this.autoGestureTimer = null;
      this.handStatus.textContent = 'หยุดจำลอง Gesture อัตโนมัติแล้ว';
      return;
    }

    let step = 0;
    const presets = ['overview', 'bench', 'fumehood', 'cabinets', 'waste', 'emergency'];
    this.handStatus.textContent = '🤖 กำลังจำลอง Gesture อัตโนมัติ (หมุนสำรวจ 6 สถานี)';
    this.autoGestureTimer = setInterval(() => {
      const p = presets[step % presets.length];
      this.labScene.focusCamera(p);
      this.hud.setCameraActive(p);
      const ctx = this.handCanvas.getContext('2d');
      ctx.clearRect(0, 0, this.handCanvas.width, this.handCanvas.height);
      ctx.fillStyle = '#10b981';
      for (let i = 0; i < 21; i++) {
        const x = 60 + Math.sin(step + i * 0.5) * 40 + (i % 5) * 16;
        const y = 30 + Math.cos(step + i * 0.3) * 20 + Math.floor(i / 5) * 18;
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      step += 1;
    }, 2400);
  }

  _cleanupMedia() {
    this.handLoopActive = false;
    if (this.autoGestureTimer) {
      clearInterval(this.autoGestureTimer);
      this.autoGestureTimer = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
    if (this.arVideo) this.arVideo.srcObject = null;
    if (this.handVideo) this.handVideo.srcObject = null;
  }
}
