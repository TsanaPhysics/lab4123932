/**
 * InterLab 2027 — Unified AR Textbook Overlay & MediaPipe Hands 21-Point Controller
 * Includes desktop fallbacks: Synthetic Textbook Marker & Auto Gesture Demo.
 */

const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17]
];

export class ArGestureController {
  constructor({ videoEl, pipVideoEl, pipCanvasEl, onGesture, onStatus, sfx }) {
    this.videoEl = videoEl;
    this.pipVideoEl = pipVideoEl;
    this.pipCanvasEl = pipCanvasEl;
    this.pipCtx = pipCanvasEl ? pipCanvasEl.getContext('2d') : null;
    this.onGesture = onGesture || (() => {});
    this.onStatus = onStatus || (() => {});
    this.sfx = sfx;

    this.mode = '3d'; // '3d' | 'ar' | 'gesture'
    this.stream = null;
    this.hands = null;
    this.mpLoopActive = false;
    this.autoDemoActive = false;
    this.autoDemoTime = 0;
    this.lastPinchTime = 0;
    this.syntheticPoints = Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.5 }));
  }

  async setMode(nextMode) {
    this.mode = nextMode;
    this.autoDemoActive = false;
    this.mpLoopActive = false;

    if (nextMode === '3d') {
      this.stopCamera();
      this.onStatus('3d', 'โหมด 3D PBR เสมือนจริง · OrbitControls 360° & Raycasting');
      return { mode: '3d', cameraOk: false };
    }

    if (nextMode === 'ar') {
      const ok = await this.startCamera(this.videoEl, { facingMode: 'environment' });
      if (ok) {
        this.onStatus('ar', 'AR Webcam พร้อมใช้งาน · ล็อกตำแหน่งโมเดล 3D บนหน้าหนังสือ');
      } else {
        this.onStatus('ar-fallback', 'โหมด AR สำรอง (Synthetic Textbook Marker สำหรับเดสก์ท็อป)');
      }
      if (this.sfx) this.sfx.pinchChime();
      return { mode: 'ar', cameraOk: ok };
    }

    if (nextMode === 'gesture') {
      const ok = await this.startCamera(this.pipVideoEl, { facingMode: 'user', width: 240, height: 180 });
      if (ok && typeof window.Hands === 'function') {
        await this._initMediaPipe();
        this.onStatus('gesture', 'MediaPipe Hands 21 จุด ทำงานอยู่ · 🤏 บีบนิ้ว = สั่งงาน · ✊ เอียงมือ = หมุน 360°');
      } else {
        this.onStatus('gesture-fallback', 'ไม่พบกล้อง/MediaPipe · กด "ทดสอบ Gesture อัตโนมัติ" เพื่อจำลองมือ AI 21 จุด');
      }
      return { mode: 'gesture', cameraOk: ok };
    }

    return { mode: nextMode, cameraOk: false };
  }

  async startCamera(targetVideo, videoConstraints) {
    this.stopCamera();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return false;
    }
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: videoConstraints || { width: 640, height: 480 },
        audio: false
      });
      if (targetVideo) {
        targetVideo.srcObject = this.stream;
        await targetVideo.play().catch(() => {});
      }
      return true;
    } catch {
      return false;
    }
  }

  stopCamera() {
    this.mpLoopActive = false;
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
    if (this.videoEl) this.videoEl.srcObject = null;
    if (this.pipVideoEl) this.pipVideoEl.srcObject = null;
  }

  async _initMediaPipe() {
    if (!this.hands && typeof window.Hands === 'function') {
      this.hands = new window.Hands({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
      });
      this.hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 0,
        minDetectionConfidence: 0.65,
        minTrackingConfidence: 0.6
      });
      this.hands.onResults((res) => this._handleResults(res));
    }

    this.mpLoopActive = true;
    let consecutiveErrors = 0;
    const pump = async () => {
      if (!this.mpLoopActive || this.mode !== 'gesture') return;
      if (this.pipVideoEl && this.pipVideoEl.readyState >= 2 && this.hands) {
        try {
          await this.hands.send({ image: this.pipVideoEl });
          consecutiveErrors = 0;
        } catch {
          consecutiveErrors += 1;
          if (consecutiveErrors >= 3) {
            this.mpLoopActive = false;
            this.onStatus('gesture-fallback', 'MediaPipe ออฟไลน์ · กด "ทดสอบ Gesture อัตโนมัติ" เพื่อจำลองมือ AI 21 จุด');
            return;
          }
        }
      }
      requestAnimationFrame(pump);
    };
    requestAnimationFrame(pump);
  }

  _handleResults(results) {
    if (!this.pipCtx) return;
    const w = this.pipCanvasEl.width;
    const h = this.pipCanvasEl.height;
    this.pipCtx.clearRect(0, 0, w, h);

    const landmarks = results && results.multiHandLandmarks && results.multiHandLandmarks[0];
    if (!landmarks) return;

    this._drawSkeleton(landmarks, false);
    this._interpretLandmarks(landmarks);
  }

  _interpretLandmarks(lm) {
    const thumb = lm[4];
    const index = lm[8];
    const wrist = lm[0];
    const midMcp = lm[9];

    const dx = index.x - thumb.x;
    const dy = index.y - thumb.y;
    const pinchDist = Math.hypot(dx, dy);

    // Tilt angle for 360° spatial orbit
    const tiltDeg = Math.atan2(midMcp.x - wrist.x, -(midMcp.y - wrist.y)) * (180 / Math.PI);
    if (Math.abs(tiltDeg) > 18) {
      this.onGesture({ type: 'orbit', deltaY: tiltDeg * 0.0012, label: `✊ หมุนมุมมอง ${Math.round(tiltDeg)}°` });
    }

    const now = performance.now();
    if (pinchDist < 0.08 && now - this.lastPinchTime > 950) {
      this.lastPinchTime = now;
      if (this.sfx) this.sfx.pinchChime();
      this.onGesture({ type: 'pinch', label: '🤏 Pinch ตรวจจับได้ · สั่งงานอุปกรณ์ 3D' });
    }
  }

  toggleAutoDemo() {
    this.autoDemoActive = !this.autoDemoActive;
    if (this.autoDemoActive) {
      this.autoDemoTime = 0;
      this.onStatus('gesture-demo', '🤖 กำลังทดสอบ AI Gesture อัตโนมัติ (21 จุดจำลอง)');
      if (this.sfx) this.sfx.pinchChime();
    } else {
      this.onStatus('gesture-fallback', 'หยุดการทดสอบ Gesture อัตโนมัติแล้ว');
    }
    return this.autoDemoActive;
  }

  update(dt) {
    if (this.mode !== 'gesture' || !this.autoDemoActive || !this.pipCtx) return;

    this.autoDemoTime += dt;
    const t = this.autoDemoTime;
    const w = this.pipCanvasEl.width;
    const h = this.pipCanvasEl.height;
    this.pipCtx.clearRect(0, 0, w, h);

    // Dark cyber grid background inside PIP
    this.pipCtx.fillStyle = 'rgba(5, 11, 24, 0.92)';
    this.pipCtx.fillRect(0, 0, w, h);
    this.pipCtx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
    this.pipCtx.lineWidth = 1;
    for (let gx = 0; gx <= w; gx += 24) {
      this.pipCtx.beginPath();
      this.pipCtx.moveTo(gx, 0);
      this.pipCtx.lineTo(gx, h);
      this.pipCtx.stroke();
    }
    for (let gy = 0; gy <= h; gy += 24) {
      this.pipCtx.beginPath();
      this.pipCtx.moveTo(0, gy);
      this.pipCtx.lineTo(w, gy);
      this.pipCtx.stroke();
    }

    // Cycle every 4.5s: 0..2.2s Orbit tilt, 2.2..3.2s Pinch action, 3.2..4.5s Open palm scan
    const phase = t % 4.5;
    const isPinch = phase > 2.2 && phase < 3.0;
    const tilt = phase <= 2.2 ? Math.sin(t * 2.2) * 0.18 : 0;

    // Generate 21 realistic hand landmarks (reusing syntheticPoints — zero GC)
    const cx = 0.5 + tilt * 0.45;
    const cy = 0.78;
    const pts = this.syntheticPoints;
    pts[0].x = cx; pts[0].y = cy;

    // Thumb (1..4)
    const pinchPull = isPinch ? 0.11 : 0;
    pts[1].x = cx - 0.08; pts[1].y = cy - 0.06;
    pts[2].x = cx - 0.13 + pinchPull * 0.3; pts[2].y = cy - 0.14;
    pts[3].x = cx - 0.16 + pinchPull * 0.7; pts[3].y = cy - 0.24;
    pts[4].x = cx - 0.17 + pinchPull * 1.1; pts[4].y = cy - 0.33;

    // Index (5..8)
    pts[5].x = cx - 0.06; pts[5].y = cy - 0.22;
    pts[6].x = cx - 0.07; pts[6].y = cy - 0.34;
    pts[7].x = cx - 0.07 + pinchPull * 0.15; pts[7].y = cy - 0.44 + pinchPull * 0.5;
    pts[8].x = cx - 0.06; pts[8].y = cy - 0.53 + pinchPull * 1.7;

    // Middle (9..12)
    pts[9].x = cx; pts[9].y = cy - 0.24;
    pts[10].x = cx + tilt * 0.15; pts[10].y = cy - 0.37;
    pts[11].x = cx + tilt * 0.25; pts[11].y = cy - 0.49;
    pts[12].x = cx + tilt * 0.3; pts[12].y = cy - 0.58;

    // Ring (13..16)
    pts[13].x = cx + 0.06; pts[13].y = cy - 0.22;
    pts[14].x = cx + 0.08; pts[14].y = cy - 0.34;
    pts[15].x = cx + 0.09; pts[15].y = cy - 0.45;
    pts[16].x = cx + 0.1; pts[16].y = cy - 0.53;

    // Pinky (17..20)
    pts[17].x = cx + 0.12; pts[17].y = cy - 0.18;
    pts[18].x = cx + 0.15; pts[18].y = cy - 0.28;
    pts[19].x = cx + 0.17; pts[19].y = cy - 0.36;
    pts[20].x = cx + 0.18; pts[20].y = cy - 0.43;

    this._drawSkeleton(pts, isPinch);

    if (phase <= 2.2) {
      this.onGesture({ type: 'orbit', deltaY: Math.cos(t * 2.2) * 0.018, label: '✊ AI Orbit หมุนฉาก 360° อัตโนมัติ' });
    } else if (isPinch) {
      const now = performance.now();
      if (now - this.lastPinchTime > 2600) {
        this.lastPinchTime = now;
        if (this.sfx) this.sfx.pinchChime();
        this.onGesture({ type: 'pinch', label: '🤏 AI Pinch อัตโนมัติ · สั่งงานอุปกรณ์ 3D' });
      }
    }
  }

  _drawSkeleton(landmarks, highlightPinch) {
    const ctx = this.pipCtx;
    const w = this.pipCanvasEl.width;
    const h = this.pipCanvasEl.height;

    ctx.strokeStyle = highlightPinch ? '#facc15' : '#38bdf8';
    ctx.lineWidth = 2;
    for (let i = 0; i < HAND_CONNECTIONS.length; i++) {
      const [a, b] = HAND_CONNECTIONS[i];
      ctx.beginPath();
      ctx.moveTo(landmarks[a].x * w, landmarks[a].y * h);
      ctx.lineTo(landmarks[b].x * w, landmarks[b].y * h);
      ctx.stroke();
    }

    for (let i = 0; i < landmarks.length; i++) {
      const isTip = i === 4 || i === 8;
      ctx.beginPath();
      ctx.arc(landmarks[i].x * w, landmarks[i].y * h, isTip ? 4.5 : 2.5, 0, Math.PI * 2);
      ctx.fillStyle = isTip ? (highlightPinch ? '#f43f5e' : '#facc15') : '#34d399';
      ctx.fill();
    }
  }
}
