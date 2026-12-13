/**
 * InterLab 2027 — 2D Virtual Labs Shared Utilities
 * Procedural Web Audio API SFX (Zero external audio files) + LMS Score Sync Engine
 * Course 4123932 การจัดการห้องปฏิบัติการวิทยาศาสตร์สากล (2/2569, RBRU)
 */

window.LabAudio = (function () {
  let ctx = null;
  let muted = localStorage.getItem('interlab2027_muted') === '1';

  function getCtx() {
    if (muted) return null;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ctx) ctx = new AC();
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    } catch (_) {
      return null;
    }
  }

  function tone(freq, dur = 0.08, type = 'sine', vol = 0.08, delay = 0, slideTo = null) {
    const c = getCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
    }
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.01);
  }

  function noise(dur = 0.12, vol = 0.06, highpass = 800) {
    const c = getCtx();
    if (!c) return;
    const sampleRate = c.sampleRate;
    const buffer = c.createBuffer(1, Math.floor(sampleRate * dur), sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (data.length * 0.35));
    }
    const src = c.createBufferSource();
    src.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = highpass;
    const gain = c.createGain();
    gain.gain.setValueAtTime(vol, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start();
  }

  return {
    isMuted: () => muted,
    toggleMute: () => {
      muted = !muted;
      localStorage.setItem('interlab2027_muted', muted ? '1' : '0');
      if (!muted) tone(720, 0.06, 'triangle', 0.07);
      return muted;
    },
    click: () => tone(680, 0.04, 'triangle', 0.06),
    focusTick: (pitch = 420) => tone(pitch, 0.025, 'sine', 0.035),
    drop: () => tone(920, 0.07, 'sine', 0.06, 0, 380),
    correct: () => {
      tone(523.25, 0.09, 'triangle', 0.08, 0);
      tone(659.25, 0.09, 'triangle', 0.08, 0.07);
      tone(783.99, 0.16, 'triangle', 0.09, 0.14);
    },
    wrong: () => {
      tone(220, 0.14, 'sawtooth', 0.07, 0, 155);
      tone(165, 0.18, 'sawtooth', 0.07, 0.12, 120);
    },
    alarm: () => {
      tone(880, 0.12, 'square', 0.06, 0);
      tone(660, 0.12, 'square', 0.06, 0.14);
      tone(880, 0.14, 'square', 0.06, 0.28);
    },
    spark: () => {
      noise(0.18, 0.12, 1400);
      tone(140, 0.16, 'sawtooth', 0.08, 0, 55);
    },
    switchFlip: (on = true) => {
      noise(0.04, 0.07, 1200);
      tone(on ? 480 : 300, 0.05, 'square', 0.05);
    },
    lockClick: () => {
      tone(980, 0.035, 'square', 0.05, 0);
      tone(1320, 0.06, 'triangle', 0.06, 0.04);
    },
    success: () => {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        tone(f, 0.18, 'triangle', 0.08, idx * 0.08);
      });
    },
    combo: (streak = 1) => {
      const base = 523.25 * Math.pow(1.122, Math.min(6, Math.max(0, streak - 1)));
      tone(base, 0.08, 'triangle', 0.075, 0);
      tone(base * 1.25, 0.12, 'triangle', 0.08, 0.06);
    },
    shieldBreak: () => {
      noise(0.14, 0.1, 600);
      tone(195, 0.15, 'sawtooth', 0.08, 0, 110);
    }
  };
})();

window.LabCanvas = (function () {
  function setupHiDPI(canvas, logicalW, logicalH) {
    if (!canvas) return null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(logicalW * dpr);
    canvas.height = Math.round(logicalH * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }
  return { setupHiDPI };
})();

window.LabDebrief = (function () {
  function render(targetEl, { ok = true, title = '', summary = '', whyMatters = '', standardRef = '', pts = 0, streak = 1 } = {}) {
    if (!targetEl) return;
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const accent = ok ? (isLight ? '#047857' : '#34d399') : (isLight ? '#be123c' : '#fb7185');
    const bg = ok
      ? (isLight ? 'rgba(16,185,129,0.12)' : 'rgba(16,185,129,0.13)')
      : (isLight ? 'rgba(244,63,94,0.10)' : 'rgba(244,63,94,0.15)');
    const border = ok ? 'rgba(16,185,129,0.5)' : 'rgba(244,63,94,0.55)';
    targetEl.style.background = bg;
    targetEl.style.borderColor = border;
    targetEl.style.color = isLight ? '#0f172a' : '#e2e8f0';
    const badgePts = pts > 0 ? `<span style="padding:2px 8px;border-radius:999px;background:rgba(16,185,129,0.2);color:${accent};font-family:var(--font-mono);font-size:0.76rem;font-weight:700;">+${pts} XP${streak > 1 ? ` · 🔥 x${streak}` : ''}</span>` : '';
    const refTag = standardRef ? `<span style="padding:2px 8px;border-radius:999px;background:rgba(56,189,248,0.16);color:${isLight ? '#0369a1' : '#7dd3fc'};font-family:var(--font-mono);font-size:0.74rem;">📘 ${standardRef}</span>` : '';
    targetEl.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:4px;">
        <strong style="color:${accent};font-size:0.94rem;">${title}</strong>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">${badgePts}${refTag}</div>
      </div>
      ${summary ? `<div style="font-size:0.86rem;margin-bottom:6px;">${summary}</div>` : ''}
      ${whyMatters ? `<div style="font-size:0.82rem;padding:6px 10px;border-radius:8px;background:${isLight ? 'rgba(255,255,255,0.65)' : 'rgba(2,6,23,0.45)'};border-left:3px solid ${accent};"><strong>💡 Why this matters:</strong> ${whyMatters}</div>` : ''}
    `;
  }
  return { render };
})();

window.LabLMS = (function () {
  const LS_STUDENT_KEY = 'interlab2027_student_id';
  const SS_PIN_KEY = 'interlab2027_pin';
  const LS_OFFLINE_KEY = 'interlab2027_lab2d_scores';

  function getSavedScores() {
    try {
      return JSON.parse(localStorage.getItem(LS_OFFLINE_KEY) || '{}');
    } catch (_) {
      return {};
    }
  }

  function saveLocalScore(moduleId, data) {
    const all = getSavedScores();
    const prev = all[moduleId]?.score || 0;
    all[moduleId] = {
      ...data,
      score: Math.max(prev, Number(data.score) || 0),
      last_score: Number(data.score) || 0,
      updated_at: new Date().toISOString()
    };
    localStorage.setItem(LS_OFFLINE_KEY, JSON.stringify(all));
  }

  function showToast(msg, type = 'info') {
    let el = document.getElementById('lab2dToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'lab2dToast';
      el.style.cssText = [
        'position:fixed;bottom:22px;right:22px;z-index:9999;max-width:400px;',
        'padding:14px 18px;border-radius:12px;font-family:var(--font-ui);font-size:0.92rem;',
        'backdrop-filter:blur(16px);box-shadow:0 16px 40px rgba(0,0,0,0.5);',
        'transition:all 0.25s ease;opacity:0;transform:translateY(12px);'
      ].join('');
      document.body.appendChild(el);
    }
    const palette = {
      success: { bg: 'rgba(16,185,129,0.2)', border: 'rgba(16,185,129,0.65)', color: '#a7f3d0' },
      warn: { bg: 'rgba(245,158,11,0.2)', border: 'rgba(245,158,11,0.65)', color: '#fde68a' },
      error: { bg: 'rgba(244,63,94,0.22)', border: 'rgba(244,63,94,0.65)', color: '#fecdd3' },
      info: { bg: 'rgba(56,189,248,0.2)', border: 'rgba(56,189,248,0.65)', color: '#bae6fd' }
    }[type] || {};
    el.style.background = palette.bg;
    el.style.border = `1px solid ${palette.border}`;
    el.style.color = palette.color;
    el.innerHTML = msg;
    requestAnimationFrame(() => {
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    });
    clearTimeout(el._timer);
    el._timer = setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(12px)';
    }, 4500);
  }

  function promptCredentials() {
    return new Promise((resolve) => {
      const existing = document.getElementById('labLmsAuthModal');
      if (existing) existing.remove();

      const curId = localStorage.getItem(LS_STUDENT_KEY) || '';
      const curPin = sessionStorage.getItem(SS_PIN_KEY) || '';

      const modal = document.createElement('div');
      modal.id = 'labLmsAuthModal';
      modal.style.cssText = [
        'position:fixed;inset:0;z-index:9998;display:flex;align-items:center;justify-content:center;',
        'padding:1rem;background:rgba(3,7,18,0.78);backdrop-filter:blur(10px);'
      ].join('');
      modal.innerHTML = `
        <div class="glass-panel" style="width:min(440px,100%);padding:1.6rem;background:var(--bg-surface);border:1px solid var(--border-glow);">
          <h3 style="font-family:var(--font-heading);font-size:1.2rem;margin-bottom:0.4rem;color:var(--accent-cyan);">
            🔐 ยืนยันตัวตนนักศึกษา (LMS 4123932)
          </h3>
          <p style="font-size:0.86rem;color:var(--text-muted);margin-bottom:1.1rem;">
            กรอกรหัสนักศึกษา (เช่น <code>6714611001</code>) และรหัส PIN 4 หลัก (ค่าเริ่มต้นคือเลข 4 ตัวท้ายของรหัสนักศึกษา)
          </p>
          <div style="display:flex;flex-direction:column;gap:0.85rem;">
            <div>
              <label style="display:block;font-size:0.84rem;color:var(--text-secondary);margin-bottom:0.3rem;">รหัสนักศึกษา (Student ID)</label>
              <input id="lmsModalSid" type="text" value="${curId}" placeholder="6714611001"
                style="width:100%;padding:10px 12px;border-radius:8px;border:1px solid var(--border-subtle);background:var(--bg-control);color:var(--text-primary);font-family:var(--font-mono);font-size:0.95rem;" />
            </div>
            <div>
              <label style="display:block;font-size:0.84rem;color:var(--text-secondary);margin-bottom:0.3rem;">รหัส PIN 4 หลัก</label>
              <input id="lmsModalPin" type="password" maxlength="8" value="${curPin}" placeholder="เช่น 1001"
                style="width:100%;padding:10px 12px;border-radius:8px;border:1px solid var(--border-subtle);background:var(--bg-control);color:var(--text-primary);font-family:var(--font-mono);font-size:0.95rem;" />
            </div>
          </div>
          <div style="display:flex;justify-content:flex-end;gap:0.65rem;margin-top:1.3rem;">
            <button id="lmsModalCancel" class="btn-tool" type="button">ยกเลิก</button>
            <button id="lmsModalConfirm" class="btn-tool primary" type="button">บันทึกและส่งคะแนน</button>
          </div>
        </div>
      `;
      document.body.appendChild(modal);

      const sidInput = modal.querySelector('#lmsModalSid');
      const pinInput = modal.querySelector('#lmsModalPin');
      sidInput.focus();

      const submitModal = () => {
        const sid = sidInput.value.trim();
        let pin = pinInput.value.trim();
        if (!sid) {
          sidInput.style.borderColor = 'var(--accent-rose)';
          return;
        }
        if (!pin && sid.length >= 4) {
          pin = sid === 'TEACHER01' ? '0000' : sid.slice(-4);
        }
        if (!pin) {
          pinInput.style.borderColor = 'var(--accent-rose)';
          return;
        }
        localStorage.setItem(LS_STUDENT_KEY, sid);
        sessionStorage.setItem(SS_PIN_KEY, pin);
        modal.remove();
        resolve({ student_id: sid, pin });
      };

      modal.querySelector('#lmsModalCancel').addEventListener('click', () => {
        modal.remove();
        resolve(null);
      });
      modal.querySelector('#lmsModalConfirm').addEventListener('click', submitModal);
      [sidInput, pinInput].forEach((inp) => {
        inp.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') submitModal();
        });
      });
    });
  }

  async function submitScore({ module_id, module_type = 'lab_2d', title, score, max_score = 100, clo = 'CLO1,CLO2', payload = null }) {
    let student_id = localStorage.getItem(LS_STUDENT_KEY) || '';
    let pin = sessionStorage.getItem(SS_PIN_KEY) || '';

    if (!student_id || !pin) {
      const creds = await promptCredentials();
      if (!creds) return { ok: false, cancelled: true };
      student_id = creds.student_id;
      pin = creds.pin;
    }

    const body = {
      action: 'submit_score',
      student_id,
      pin,
      module_id,
      module_type,
      title,
      score: Math.round(score),
      max_score,
      clo,
      payload
    };

    saveLocalScore(module_id, {
      title,
      score: Math.round(score),
      max_score,
      clo,
      student_id,
      synced: false
    });

    try {
      const res = await fetch('../api/lms.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && (json.ok || json.success || json.status === 'ok')) {
        saveLocalScore(module_id, { title, score: Math.round(score), max_score, clo, student_id, synced: true });
        window.LabAudio?.success();
        showToast(`✅ ส่งคะแนน <b>${Math.round(score)}/${max_score}</b> เข้าระบบ LMS สำเร็จ! (รหัส ${student_id})`, 'success');
        return { ok: true, online: true, data: json };
      } else {
        if (res.status === 401) {
          sessionStorage.removeItem(SS_PIN_KEY);
        }
        const errMsg = json.error || json.message || `HTTP ${res.status}`;
        window.LabAudio?.wrong();
        showToast(`⚠️ LMS ตอบกลับ: ${errMsg} — บันทึกสำรองในเครื่องเรียบร้อย`, 'warn');
        return { ok: false, online: true, error: errMsg };
      }
    } catch (_) {
      window.LabAudio?.click();
      showToast(`💾 โหมดออฟไลน์: บันทึกคะแนน <b>${Math.round(score)}/${max_score}</b> ลง LocalStorage แล้ว (พร้อมซิงก์ภายหลัง)`, 'info');
      return { ok: true, online: false };
    }
  }

  function initShell() {
    if (window.InterLabShell) {
      window.InterLabShell.init();
      window.InterLabShell.registerPaletteItems([
        { title: 'หน้าหลัก InterLab 2027', subtitle: '4123932 การจัดการห้องปฏิบัติการวิทยาศาสตร์สากล', category: 'Hub', icon: '🏠', url: '../index.html' },
        { title: 'ระบบเรียนรู้ออนไลน์ LMS', subtitle: 'Pre/Post-Test, ส่งงาน, รายงาน CLO', category: 'LMS', icon: '🎓', url: '../lms/index.html' },
        { title: 'ศูนย์แล็บเสมือนจริง 2D (Hub)', subtitle: 'รวมแล็บ 2D ครบ 3 ระยะตาม มคอ.3', category: '2D Lab', icon: '🧪', url: 'index.html' },
        { title: 'Bio Lab 2D: กล้องจุลทรรศน์ & BSL-2', subtitle: 'สัปดาห์ 1–7 ชีวภาพ — ผศ.ดร.วิญญู ภักดี', category: 'Bio', icon: '🔬', url: 'bio_lab_2d.html' },
        { title: 'Chem Lab 2D: MSDS, ไทเทรต & ของเสีย 5 ถัง', subtitle: 'สัปดาห์ 8–12 เคมี & MSDS — ผศ.ดร.ชีวะ ทัศนา', category: 'Chem', icon: '⚗️', url: 'chem_msds_2d.html' },
        { title: 'Physics Lab 2D: ไฟฟ้า LOTO, RCD & เลเซอร์', subtitle: 'สัปดาห์ 13–15 ไฟฟ้า & ฟิสิกส์ — ผศ.ดร.ชีวะ ทัศนา', category: 'Physics', icon: '⚡', url: 'physics_elec_2d.html' },
        { title: 'เกมความปลอดภัยสารเคมี ChemSafe', subtitle: 'ChemSafe 2D Interactive Game', category: 'Game', icon: '🎮', url: '../chem_safety_game/index.html' }
      ]);
    }
  }

  return {
    getSavedScores,
    saveLocalScore,
    submitScore,
    promptCredentials,
    showToast,
    initShell,
    getStudentId: () => localStorage.getItem(LS_STUDENT_KEY) || ''
  };
})();
