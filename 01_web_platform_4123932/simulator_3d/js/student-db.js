/**
 * CS2027-Pattern Student Roster & Database Submission Client
 * เชื่อมต่อฐานข้อมูลนักศึกษา 4123932-62 SEC 1 (20 คน) ผ่าน api/submit.php พร้อม JSON Fallback
 */
export class StudentDatabaseClient {
  constructor(hud, audio, getAssessmentPayload) {
    this.hud = hud;
    this.audio = audio;
    this.getAssessmentPayload = getAssessmentPayload;
    this.students = [];
    this.currentStudent = null;
    this.dbEngine = 'offline';

    this.badgeBtn = document.getElementById('btn-student-profile');
    this.submitBtn = document.getElementById('btn-submit-db');

    if (this.badgeBtn) {
      this.badgeBtn.addEventListener('click', () => this.openRosterModal());
    }
    if (this.submitBtn) {
      this.submitBtn.addEventListener('click', () => this.openSubmitModal());
    }
  }

  async init() {
    try {
      const res = await fetch('api/submit.php?action=roster');
      if (res.ok) {
        const data = await res.json();
        if (data.ok && Array.isArray(data.students)) {
          this.students = data.students;
          this.dbEngine = data.db_engine || 'sqlite';
        }
      }
    } catch (_) {}

    // Fallback to static JSON roster if opened without PHP runtime (e.g. GitHub Pages)
    if (this.students.length === 0) {
      try {
        const raw = await fetch('data/students.json').then((r) => r.json());
        this.students = raw.students || [];
        this.dbEngine = location.hostname.includes('github.io') ? 'github-pages + gsheets' : 'json-local';
      } catch (_) {}
    }

    try {
      this.cloudConfig = await fetch('data/cloud-config.json').then((r) => r.json());
    } catch (_) {
      this.cloudConfig = {
        googleSheetUrl: 'https://docs.google.com/spreadsheets/d/19hYzsCglQL_Jz5pE3tyVBM64A8AmcosFCgtFuqPw1fw/edit',
        appsScriptWebAppUrl: ''
      };
    }

    const savedId = localStorage.getItem('interlab2027_student_id') || localStorage.getItem('lab4123932_student_id');
    if (savedId) {
      const found = this.students.find((s) => s.student_id === savedId);
      if (found) this.selectStudent(found, false);
    }
    this._updateBadge();
  }

  selectStudent(student, notify = true) {
    this.currentStudent = student;
    localStorage.setItem('lab4123932_student_id', student.student_id);
    localStorage.setItem('interlab2027_student_id', student.student_id);
    localStorage.setItem('interlab2027_student_name', student.full_name || student.student_id);
    this._updateBadge();
    if (notify) {
      this.audio.playSuccess();
      this.hud.showToast(`เข้าใช้งานในชื่อ ${student.student_id} ${student.full_name}`, 'success');
      this.hud.addLog(`ผู้ปฏิบัติการ ${student.student_id} ${student.full_name}`, 'ok');
    }
  }

  _updateBadge() {
    if (!this.badgeBtn) return;
    if (this.currentStudent) {
      this.badgeBtn.textContent = `👤 ${this.currentStudent.student_id}`;
      this.badgeBtn.title = `${this.currentStudent.full_name} (${this.currentStudent.section})`;
    } else {
      this.badgeBtn.textContent = '👤 เลือกรายชื่อนักศึกษา';
    }
  }

  openRosterModal() {
    this.audio.playClick();
    const listHtml = `
      <p style="margin-bottom:10px;color:#cbd5e1;">
        เลือกรหัสนักศึกษาที่ลงทะเบียนรายวิชา <strong>4123932-62 (SEC 1 · 2/2569)</strong> เพื่อบันทึกคะแนนปฏิบัติการ 3 มิติลงฐานข้อมูล (Engine · ${this.dbEngine.toUpperCase()})
      </p>
      <input type="text" id="roster-search" placeholder="🔍 ค้นหารหัสนักศึกษา หรือ ชื่อ-นามสกุล..." style="width:100%;padding:9px 12px;border-radius:9px;border:1px solid rgba(56,189,248,0.35);background:#0b1325;color:#fff;font-family:inherit;margin-bottom:10px;">
      <div id="roster-list" style="display:flex;flex-direction:column;gap:6px;max-height:320px;overflow-y:auto;"></div>
    `;
    this.hud.openModal('🎓 ทะเบียนรายชื่อนักศึกษา 4123932-62 (20 คน)', listHtml);

    const renderList = (q = '') => {
      const box = document.getElementById('roster-list');
      const filtered = this.students.filter((s) =>
        s.student_id.toLowerCase().includes(q) || s.full_name.toLowerCase().includes(q)
      );
      box.innerHTML = filtered.map((s) => {
        const active = this.currentStudent && this.currentStudent.student_id === s.student_id;
        return `
          <button class="action-btn ${active ? 'done' : ''}" data-pick-stu="${s.student_id}">
            <span><strong>${s.student_id}</strong> — ${s.full_name}</span>
            <small>${s.section}</small>
          </button>
        `;
      }).join('');

      box.querySelectorAll('[data-pick-stu]').forEach((b) => {
        b.addEventListener('click', () => {
          const stu = this.students.find((s) => s.student_id === b.dataset.pickStu);
          if (stu) {
            this.selectStudent(stu, true);
            this.hud.closeModal();
          }
        });
      });
    };

    renderList();
    document.getElementById('roster-search').addEventListener('input', (e) => {
      renderList(e.target.value.trim().toLowerCase());
    });
  }

  openSubmitModal() {
    this.audio.playClick();
    if (!this.currentStudent) {
      this.hud.showToast('กรุณาเลือกรายชื่อนักศึกษาก่อนส่งงาน', 'info');
      this.openRosterModal();
      return;
    }

    const p = this.getAssessmentPayload();
    const savedPin = sessionStorage.getItem('interlab2027_pin') || '';
    const defaultPinHint = this.currentStudent.student_id === 'TEACHER01'
      ? '0000'
      : String(this.currentStudent.student_id || '').slice(-4);
    const body = `
      <div class="sds-grid" style="margin-bottom:12px;">
        <div class="sds-row"><strong>นักศึกษาผู้ส่งงาน</strong>${this.currentStudent.student_id} — ${this.currentStudent.full_name} (${this.currentStudent.section})</div>
        <div class="sds-row"><strong>ผลคะแนน 3D Simulator</strong>คะแนนความปลอดภัยรวม <strong>${p.overall} / 100</strong> · ผ่านครบ <strong>${p.completed} / 10 โมดูล</strong> (CLO1, CLO4)</div>
      </div>
      <label style="display:block;font-size:13px;margin-bottom:5px;color:#7dd3fc;">รหัส PIN 4 หลักสำหรับซิงค์คะแนนเข้า InterLab 2027 LMS (ค่าเริ่มต้น ${defaultPinHint})</label>
      <input type="password" id="student-pin-input" maxlength="6" value="${savedPin}" placeholder="${defaultPinHint}" style="width:100%;padding:8px 10px;border-radius:9px;border:1px solid rgba(56,189,248,0.35);background:#0b1325;color:#fff;font-family:inherit;margin-bottom:10px;">
      <label style="display:block;font-size:13px;margin-bottom:6px;color:#7dd3fc;">บันทึกสะท้อนการเรียนรู้ (Reflection Note สำหรับอาจารย์ผู้สอน)</label>
      <textarea id="student-note-input" rows="3" placeholder="สรุปสิ่งที่ได้เรียนรู้จากมาตรฐาน ESPreL, GHS, การจัดเก็บสารเคมี หรือการระงับเหตุฉุกเฉิน..." style="width:100%;padding:10px;border-radius:10px;border:1px solid rgba(56,189,248,0.35);background:#0b1325;color:#fff;font-family:inherit;"></textarea>
      <div id="submit-status-msg" style="margin-top:8px;font-size:13px;"></div>
    `;
    const footer = `
      <button class="hud-btn" id="modal-ok-btn">ยกเลิก</button>
      <button class="hud-btn accent" id="btn-confirm-submit">📤 ยืนยันส่งงานเข้าฐานข้อมูล LMS</button>
    `;
    this.hud.openModal('📤 ส่งผลการฝึกปฏิบัติการ 3 มิติ (4123932-62)', body, footer);

    document.getElementById('btn-confirm-submit').addEventListener('click', async () => {
      const note = document.getElementById('student-note-input').value.trim();
      const pinInputVal = (document.getElementById('student-pin-input')?.value || '').trim();
      const pin = pinInputVal || defaultPinHint;
      const msgEl = document.getElementById('submit-status-msg');
      msgEl.textContent = 'กำลังบันทึกข้อมูลลงฐานข้อมูล LMS...';

      if (pin) sessionStorage.setItem('interlab2027_pin', pin);

      const payloadObj = {
        student_id: this.currentStudent.student_id,
        full_name: this.currentStudent.full_name,
        module_id: 'all',
        completed_count: p.completed,
        total_modules: 10,
        auto_score: p.overall,
        clo: p.cloScores,
        payload: p.progress,
        student_note: note,
        submitted_at: new Date().toLocaleString('th-TH')
      };

      const lmsPayload = {
        action: 'submit_score',
        student_id: this.currentStudent.student_id,
        pin,
        module_id: 'lab_3d_ar_suite',
        module_type: 'lab_3d_ar',
        title: '3D Virtual Lab Simulator (10 ปฏิบัติการ)',
        score: p.overall,
        max_score: 100,
        clo: 'CLO1,CLO4',
        payload: {
          completed_modules: p.completed,
          total_modules: 10,
          clo_scores: p.cloScores,
          progress: p.progress,
          student_note: note
        }
      };

      // Always store in local browser history as backup (works offline / GitHub Pages)
      const localSubs = JSON.parse(localStorage.getItem('lab4123932_submissions') || '{}');
      localSubs[this.currentStudent.student_id] = payloadObj;
      localStorage.setItem('lab4123932_submissions', JSON.stringify(localSubs));

      // Optional Google Apps Script Web App sync to Google Sheets
      const gasUrl = localStorage.getItem('lab4123932_gas_url') || (this.cloudConfig && this.cloudConfig.appsScriptWebAppUrl) || '';
      if (gasUrl) {
        try {
          await fetch(gasUrl, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify(payloadObj)
          });
        } catch (_) {}
      }

      let lmsOk = false;
      let lmsError = '';
      try {
        const lmsRes = await fetch('../../api/lms.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(lmsPayload)
        });
        const lmsData = await lmsRes.json();
        if (lmsRes.ok && lmsData.ok) {
          lmsOk = true;
        } else {
          lmsError = lmsData.error || 'LMS rejected';
        }
      } catch (e) {
        lmsError = e?.message || 'LMS offline';
      }

      if (!lmsOk) {
        try {
          const offlineQueue = JSON.parse(localStorage.getItem('interlab2027_offline_scores') || '[]');
          offlineQueue.push({ ...lmsPayload, saved_at: new Date().toISOString() });
          localStorage.setItem('interlab2027_offline_scores', JSON.stringify(offlineQueue));
        } catch (_) {}
      }

      let simDbOk = false;
      let simSubId = '';
      try {
        const res = await fetch('api/submit.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payloadObj)
        }).then((r) => r.json());

        if (res.ok) {
          simDbOk = true;
          simSubId = res.submission_id ? ` #${res.submission_id}` : '';
        }
      } catch (_) {}

      if (lmsOk || simDbOk) {
        this.audio.playSuccess();
        const syncTag = lmsOk && simDbOk ? 'LMS + Simulator DB' : lmsOk ? 'InterLab 2027 LMS' : `Simulator DB${simSubId}`;
        this.hud.addLog(`ส่งงานเข้าฐานข้อมูลสำเร็จ (${syncTag}) คะแนน ${p.overall}/100`, 'ok');
        this.hud.showToast(
          `บันทึกคะแนน ${p.overall}/100 สำเร็จ (${syncTag})${!lmsOk && lmsError ? ` · LMS: ${lmsError}` : ''}`,
          'success',
          4500
        );
        this.hud.closeModal();
        return;
      }

      // Fallback success for GitHub Pages / Static Hosting + Google Sheets Sync
      this.audio.playSuccess();
      this.hud.addLog(`บันทึกผลคะแนนสำรอง ${p.overall}/100 (${this.currentStudent.student_id}) สำเร็จ`, 'ok');
      this.hud.showToast(`บันทึกงานสำรองสำเร็จ (${gasUrl ? 'Google Sheets Cloud' : 'Offline Cache'}) คะแนน ${p.overall}/100`, 'success', 4200);
      this.hud.closeModal();
    });
  }
}
