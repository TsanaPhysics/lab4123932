/**
 * HUD, Modals, Telemetry, CLO Progress & Printable Report Manager
 */
export class LabHUD {
  constructor(audio, onRoleChange, onCameraPreset) {
    this.audio = audio;
    this.toastTimer = null;
    this.role = 'student';

    this.elLeft = document.getElementById('left-panel');
    this.elRight = document.getElementById('right-panel');
    this.elPillLeft = document.getElementById('pill-left');
    this.elPillRight = document.getElementById('pill-right');
    this.elToast = document.getElementById('alert-toast');
    this.elLog = document.getElementById('lab-log');
    this.elTeacherBox = document.getElementById('teacher-guide-box');
    this.elTeacherContent = document.getElementById('teacher-guide-content');

    this.elModalBackdrop = document.getElementById('modal-backdrop');
    this.elModalTitle = document.getElementById('modal-title');
    this.elModalBody = document.getElementById('modal-body');
    this.elModalFooter = document.getElementById('modal-footer');

    // Panel collapse toggles
    document.getElementById('collapse-left').addEventListener('click', () => this.toggleLeft(true));
    document.getElementById('collapse-right').addEventListener('click', () => this.toggleRight(true));
    this.elPillLeft.addEventListener('click', () => this.toggleLeft(false));
    this.elPillRight.addEventListener('click', () => this.toggleRight(false));

    // Zen mode
    document.getElementById('btn-zen').addEventListener('click', () => this.toggleZen());
    window.addEventListener('keydown', (e) => {
      if ((e.key === 'h' || e.key === 'H') && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
        this.toggleZen();
      }
    });

    // Sound toggle
    const soundBtn = document.getElementById('btn-sound');
    soundBtn.addEventListener('click', () => {
      const on = this.audio.toggle();
      soundBtn.textContent = on ? '🔊 เสียง' : '🔇 ปิดเสียง';
    });

    // Role switcher
    document.querySelectorAll('.role-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.playClick();
        this.role = btn.dataset.role;
        document.querySelectorAll('.role-pill').forEach((b) => b.classList.toggle('active', b === btn));
        this.elTeacherBox.classList.toggle('hidden', this.role !== 'teacher');
        onRoleChange(this.role);
      });
    });

    // Camera station dock + Floating Quick Camera Presets
    document.querySelectorAll('.cam-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.playClick();
        document.querySelectorAll('.cam-btn').forEach((b) => b.classList.toggle('active', b === btn));
        onCameraPreset(btn.dataset.cam);
      });
    });

    document.querySelectorAll('.quick-cam-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.playClick();
        const cam = btn.dataset.quickCam;
        document.querySelectorAll('.quick-cam-btn').forEach((b) => b.classList.toggle('active', b === btn));
        this.setCameraActive(cam);
        onCameraPreset(cam);
      });
    });

    // Modal close
    document.getElementById('modal-close').addEventListener('click', () => this.closeModal());
    this.elModalBackdrop.addEventListener('click', (e) => {
      if (e.target === this.elModalBackdrop) this.closeModal();
    });
  }

  toggleLeft(collapse) {
    this.audio.playClick();
    this.elLeft.classList.toggle('collapsed', collapse);
    this.elPillLeft.classList.toggle('hidden', !collapse);
  }

  toggleRight(collapse) {
    this.audio.playClick();
    this.elRight.classList.toggle('collapsed', collapse);
    this.elPillRight.classList.toggle('hidden', !collapse);
  }

  toggleZen() {
    this.audio.playClick();
    document.body.classList.toggle('zen-mode');
  }

  setCameraActive(camName) {
    document.querySelectorAll('.cam-btn').forEach((b) => b.classList.toggle('active', b.dataset.cam === camName));
    document.querySelectorAll('.quick-cam-btn').forEach((b) => b.classList.toggle('active', b.dataset.quickCam === camName));
  }

  setMissionHud(badgeText, pct, promptText) {
    const badgeEl = document.getElementById('sim-mission-badge');
    const pctEl = document.getElementById('sim-mission-pct');
    const barEl = document.getElementById('sim-mission-bar');
    const promptEl = document.getElementById('sim-mission-prompt');
    const safePct = Math.max(0, Math.min(100, Math.round(pct || 0)));
    if (badgeEl) badgeEl.textContent = badgeText;
    if (pctEl) pctEl.textContent = `${safePct}%`;
    if (barEl) barEl.style.width = `${safePct}%`;
    if (promptEl) promptEl.textContent = promptText;
  }

  setTeacherGuide(html) {
    this.elTeacherContent.innerHTML = html;
  }

  showToast(msg, type = 'info', duration = 3500) {
    this.elToast.textContent = msg;
    this.elToast.className = `alert-toast ${type}`;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.elToast.classList.add('hidden');
    }, duration);
  }

  addLog(text, type = '') {
    const li = document.createElement('li');
    if (type) li.className = type;
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    li.textContent = `[${time}] ${text}`;
    this.elLog.prepend(li);
    while (this.elLog.children.length > 25) {
      this.elLog.removeChild(this.elLog.lastChild);
    }
  }

  updateProgress(progress) {
    const modKeys = ['m1', 'm2', 'm3', 'm4', 'm5_bio', 'm6_micro', 'm7_phys_elec', 'm8_phys_laser', 'm5', 'm6'];
    let total = 0;
    let completed = 0;

    modKeys.forEach((k) => {
      const pct = Math.round(progress[k] || 0);
      total += pct;
      if (pct >= 100) completed += 1;
      const el = document.getElementById(`status-${k}`);
      if (el) el.textContent = `${pct}%`;
    });

    const overall = Math.round(total / modKeys.length);
    document.getElementById('metric-score').textContent = `${overall} / 100`;
    document.getElementById('metric-score-bar').style.width = `${overall}%`;
    document.getElementById('metric-done').textContent = `${completed} / 10 ปฏิบัติการ`;

    let grade = 'รอการประเมิน';
    if (overall >= 85) grade = 'ดีเยี่ยม (มาตรฐานสากล)';
    else if (overall >= 70) grade = 'ผ่านเกณฑ์ ESPreL';
    else if (overall > 0) grade = 'กำลังฝึกปฏิบัติ';
    document.getElementById('metric-grade').textContent = grade;

    // Map all 10 modules to CLOs 1-5
    const cloScores = {
      1: Math.round(((progress.m1 || 0) + (progress.m2 || 0)) / 2),
      2: Math.round(((progress.m3 || 0) + (progress.m4 || 0) + (progress.m5_bio || 0) + (progress.m6_micro || 0) + (progress.m7_phys_elec || 0) + (progress.m8_phys_laser || 0)) / 6),
      3: Math.round(((progress.m5 || 0) + (progress.m5_bio || 0)) / 2),
      4: Math.round(((progress.m1 || 0) + (progress.m6 || 0) + (progress.m7_phys_elec || 0) + (progress.m8_phys_laser || 0)) / 4),
      5: Math.round(((progress.m5 || 0) + (progress.m6 || 0)) / 2)
    };

    for (let i = 1; i <= 5; i++) {
      document.getElementById(`clo-pct-${i}`).textContent = `${cloScores[i]}%`;
      document.getElementById(`clo-bar-${i}`).style.width = `${cloScores[i]}%`;
    }

    return { overall, completed, cloScores };
  }

  openModal(title, bodyHtml, footerHtml = '') {
    this.elModalTitle.textContent = title;
    this.elModalBody.innerHTML = bodyHtml;
    this.elModalFooter.innerHTML = footerHtml || `<button class="hud-btn" id="modal-ok-btn">ปิดหน้าต่าง</button>`;
    const okBtn = document.getElementById('modal-ok-btn');
    if (okBtn) okBtn.addEventListener('click', () => this.closeModal());
    this.elModalBackdrop.classList.remove('hidden');
  }

  closeModal() {
    this.elModalBackdrop.classList.add('hidden');
  }
}
