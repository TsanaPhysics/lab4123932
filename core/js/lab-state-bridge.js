/**
 * InterLab 2027 — Unified 2D + 3D State Bridge & Shared LMS Telemetry Contract
 * Exposes window.InterLabBridge.create(initialState, options)
 */
(function (root) {
  'use strict';

  let toastTimer = null;
  function showBridgeToast(msg, type = 'info') {
    let el = document.getElementById('hybrid-bridge-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'hybrid-bridge-toast';
      el.className = 'hybrid-toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.className = `hybrid-toast show ${type}`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.className = 'hybrid-toast';
    }, 3600);
  }

  function ensureLmsModal() {
    let backdrop = document.getElementById('hybrid-lms-modal');
    if (backdrop) return backdrop;
    backdrop = document.createElement('div');
    backdrop.id = 'hybrid-lms-modal';
    backdrop.className = 'hybrid-lms-backdrop';
    backdrop.innerHTML = `
      <div class="hybrid-lms-card">
        <h3 style="font-family:'Chakra Petch',sans-serif;color:#38bdf8;font-size:1rem;">📤 ส่งคะแนนปฏิบัติการ Hybrid 2D+3D เข้า LMS</h3>
        <p id="hlms-summary" style="font-size:0.82rem;color:#cbd5e1;line-height:1.45;"></p>
        <div style="display:flex;flex-direction:column;gap:4px;">
          <label for="hlms-student-id" style="font-size:0.78rem;color:#94a3b8;">รหัสนักศึกษา (เช่น 6714611001)</label>
          <input id="hlms-student-id" class="hs-input" type="text" placeholder="6714611001">
        </div>
        <div style="display:flex;flex-direction:column;gap:4px;">
          <label for="hlms-pin" style="font-size:0.78rem;color:#94a3b8;">รหัส PIN 4 หลัก (ค่าเริ่มต้นเลข 4 ตัวท้ายรหัสนักศึกษา)</label>
          <input id="hlms-pin" class="hs-input" type="password" maxlength="6" placeholder="1001">
        </div>
        <div id="hlms-msg" style="font-size:0.8rem;color:#fcd34d;min-height:18px;"></div>
        <div id="hlms-guest-cert-wrap" style="display:none;padding:10px 12px;border-radius:10px;background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.45);margin:4px 0;">
          <div style="font-size:0.78rem;color:#fde68a;margin-bottom:6px;">🌍 บุคคลภายนอก / นักเรียน (ไม่ต้องใช้รหัสนักศึกษาและ PIN)</div>
          <a id="hlms-guest-cert-link" href="../certificate/index.html" class="hs-btn" style="display:block;text-align:center;text-decoration:none;background:linear-gradient(135deg,#f59e0b,#d97706);color:#0b1120;font-weight:700;border:none;">🏆 รับใบเกียรติบัตรออนไลน์ (ผ่านเกณฑ์ ≥ 80%)</a>
        </div>
        <div class="hs-btn-row">
          <button id="hlms-cancel" class="hs-btn" type="button">ปิดหน้าต่าง</button>
          <button id="hlms-confirm" class="hs-btn primary" type="button">ยืนยันส่งคะแนนเข้า LMS</button>
        </div>
      </div>
    `;
    document.body.appendChild(backdrop);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.classList.remove('open');
    });
    backdrop.querySelector('#hlms-cancel').addEventListener('click', () => {
      backdrop.classList.remove('open');
    });
    return backdrop;
  }

  function resolveApiUrl(explicitUrl) {
    if (explicitUrl) return explicitUrl;
    return '../api/lms.php';
  }

  function create(initialState = {}, options = {}) {
    let state = {
      shieldHp: 100,
      combo: 1,
      maxCombo: 1,
      xp: 0,
      score: 0,
      viewportVisible: true,
      ...initialState
    };

    const listeners = new Set();
    const reducer = typeof options.reducer === 'function' ? options.reducer : null;
    const apiUrl = resolveApiUrl(options.apiUrl);

    function notify(action) {
      listeners.forEach((fn) => {
        try {
          fn(state, action);
        } catch (err) {
          console.error('[InterLabBridge] listener error:', err);
        }
      });
    }

    function getState() {
      return state;
    }

    function dispatch(type, payload = {}) {
      const action = { type, payload };
      if (reducer) {
        const next = reducer(state, action);
        if (next && typeof next === 'object') {
          state = next;
        }
      } else if (type === 'SET' || type === 'PATCH') {
        state = { ...state, ...payload };
      } else if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
        state = { ...state, ...payload };
      }
      notify(action);
      return state;
    }

    function subscribe(fn) {
      if (typeof fn !== 'function') return () => {};
      listeners.add(fn);
      return () => listeners.delete(fn);
    }

    function triggerHazard(msg, hpDelta = -15) {
      const delta = Number.isFinite(hpDelta) ? hpDelta : -15;
      const nextHp = Math.max(0, Math.min(100, (Number(state.shieldHp) || 0) + delta));
      state = {
        ...state,
        shieldHp: nextHp,
        combo: delta < 0 ? 1 : state.combo
      };
      const action = { type: 'hazard:trigger', payload: { msg, hpDelta: delta, shieldHp: nextHp } };
      showBridgeToast(msg || '⚠️ ตรวจพบความเสี่ยงด้านความปลอดภัย', delta < 0 ? 'error' : 'warn');
      notify(action);
      return state;
    }

    function focusCamera(preset) {
      const action = { type: 'camera:focus', payload: { preset } };
      if (typeof options.onCameraFocus === 'function') {
        options.onCameraFocus(preset);
      }
      notify(action);
    }

    function setViewportVisible(visible) {
      const vis = Boolean(visible);
      if (state.viewportVisible === vis) return;
      state = { ...state, viewportVisible: vis };
      notify({ type: 'viewport:visibility', payload: { visible: vis } });
    }

    async function postScorePayload(studentId, pin, params) {
      const safeScore = Math.max(0, Math.min(100, Math.round(Number(params.score || 0) * 100) / 100));
      const body = {
        action: 'submit_score',
        student_id: studentId,
        pin,
        module_id: params.moduleId || 'lab_hybrid',
        module_type: params.moduleType || 'hybrid_2d_3d',
        title: params.title || params.moduleId || 'Hybrid 2D+3D Lab',
        score: safeScore,
        max_score: 100,
        clo: params.clo || 'CLO1,CLO4',
        payload: {
          mode: 'hybrid_2d_3d',
          shield_hp: state.shieldHp,
          max_combo: state.maxCombo || state.combo || 1,
          xp: state.xp || 0,
          ...(params.payload || {})
        }
      };

      try {
        const res = await fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });
        const data = await res.json();
        if (res.ok && (data.ok || data.success)) {
          showBridgeToast(`✅ บันทึกคะแนน ${safeScore}/100 เข้า LMS สำเร็จ`, 'success');
          return { ok: true, online: true, data };
        }
        throw new Error(data.error || data.message || `HTTP ${res.status}`);
      } catch (err) {
        try {
          const queueKey = 'interlab2027_offline_scores';
          const list = JSON.parse(localStorage.getItem(queueKey) || '[]');
          list.push({ ...body, saved_at: new Date().toISOString() });
          localStorage.setItem(queueKey, JSON.stringify(list));
        } catch (_) {}
        showBridgeToast(`💾 บันทึกคะแนนสำรองในเครื่องแล้ว (${safeScore}/100) · ${err.message}`, 'warn');
        return { ok: false, offlineSaved: true, error: err.message };
      }
    }

    function submitToLMS(params = {}) {
      const safeScorePre = Math.max(0, Math.min(100, Math.round(Number(params.score || 0) * 100) / 100));
      if (root.InterLabCloudSync && typeof root.InterLabCloudSync.recordGuestScore === 'function') {
        root.InterLabCloudSync.recordGuestScore(params.moduleId || 'lab_hybrid', safeScorePre, params.title || params.moduleId);
      }

      const savedId = (localStorage.getItem('interlab2027_student_id') || '').trim();
      const savedPin = (sessionStorage.getItem('interlab2027_pin') || localStorage.getItem('interlab2027_pin') || '').trim();

      if (savedId && savedPin && !params.forcePrompt) {
        return postScorePayload(savedId, savedPin, params);
      }

      return new Promise((resolve) => {
        const backdrop = ensureLmsModal();
        const idInput = backdrop.querySelector('#hlms-student-id');
        const pinInput = backdrop.querySelector('#hlms-pin');
        const msgEl = backdrop.querySelector('#hlms-msg');
        const summaryEl = backdrop.querySelector('#hlms-summary');
        const confirmBtn = backdrop.querySelector('#hlms-confirm');
        const certWrap = backdrop.querySelector('#hlms-guest-cert-wrap');
        const certLink = backdrop.querySelector('#hlms-guest-cert-link');

        const safeScore = Math.max(0, Math.min(100, Math.round(Number(params.score || 0))));
        summaryEl.textContent = `${params.title || params.moduleId} — คะแนน ${safeScore} / 100 (${params.clo || 'CLO1,CLO4'})`;
        if (certWrap && certLink) {
          if (safeScore >= 80) {
            certWrap.style.display = 'block';
            certLink.href = `../certificate/index.html?module=${encodeURIComponent(params.moduleId || 'lab_fume_dilution')}&score=${encodeURIComponent(safeScore)}`;
          } else {
            certWrap.style.display = 'none';
          }
        }
        idInput.value = savedId;
        pinInput.value = savedPin;
        msgEl.textContent = '';
        backdrop.classList.add('open');

        const onConfirm = async () => {
          const sid = idInput.value.trim();
          const pin = pinInput.value.trim();
          if (!sid || !pin) {
            msgEl.textContent = '⚠️ กรุณากรอกรหัสนักศึกษาและรหัส PIN 4 หลัก';
            return;
          }
          localStorage.setItem('interlab2027_student_id', sid);
          sessionStorage.setItem('interlab2027_pin', pin);
          msgEl.textContent = '⏳ กำลังส่งคะแนนเข้า LMS...';
          const result = await postScorePayload(sid, pin, params);
          if (result.ok) {
            msgEl.textContent = `✅ บันทึกคะแนน ${safeScore}/100 สำเร็จ!`;
            setTimeout(() => backdrop.classList.remove('open'), 750);
          } else {
            msgEl.textContent = `💾 บันทึกสำรองในเครื่องแล้ว (${result.error})`;
          }
          confirmBtn.removeEventListener('click', onConfirm);
          resolve(result);
        };

        confirmBtn.onclick = onConfirm;
      });
    }

    return {
      getState,
      dispatch,
      subscribe,
      triggerHazard,
      focusCamera,
      setViewportVisible,
      submitToLMS,
      showToast: showBridgeToast
    };
  }

  root.InterLabBridge = { create, showToast: showBridgeToast };
})(window);
