/**
 * Core 6 Interactive 3D Course Modules for 4123932
 * M1: ESPreL 7-Element 3D Safety Audit & Risk Matrix
 * M2: GHS & SDS Chemical Inspector
 * M3: Chemical Storage & Compatibility 3D
 * M4: Hazardous Waste Segregation Station
 * M5: School Lab Equipment Setup (Primary & Lower Secondary)
 * M6: Emergency Response Drill (Timed 3D Scenarios)
 */
export class LabModulesController {
  constructor(labScene, hud, audio, datasets) {
    this.labScene = labScene;
    this.hud = hud;
    this.audio = audio;
    this.data = datasets;

    this.activeModule = 'm1';
    this.controlsEl = document.getElementById('module-controls');

    // Module state tracking
    this.state = {
      m1Resolved: new Set(),
      m2Completed: new Set(),
      m2SelectedChem: datasets.chemicals.chemicals[0].id,
      m3Placed: new Set(),
      m3SelectedChem: null,
      m4Sorted: new Set(),
      m4SelectedWaste: datasets.scenarios.wasteItems[0].id,
      m5CompletedMissions: new Set(),
      m5ActiveMissionIdx: 0,
      m5SelectedEquip: new Set(),
      m6CompletedDrills: new Set(),
      m6ActiveDrill: null,
      m6StepIdx: 0,
      m6TimeLeft: 0,
      m6TimerId: null,
      extSolved: new Set(),
      safetyHp: 100
    };

    this.progress = {
      m1: 0, m2: 0, m3: 0, m4: 0,
      m5_bio: 0, m6_micro: 0, m7_phys_elec: 0, m8_phys_laser: 0,
      m5: 0, m6: 0
    };

    const btnTwist = document.getElementById('btn-plot-twist');
    if (btnTwist) {
      btnTwist.addEventListener('click', () => this.drawPlotTwistCard());
    }

    // Bind module navigation buttons
    document.querySelectorAll('.mod-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.playClick();
        this.switchModule(btn.dataset.module);
      });
    });

    // Report button
    document.getElementById('btn-report').addEventListener('click', () => this.openAssessmentReport());
  }

  init() {
    this.labScene.spawnChemicalBottles(this.data.chemicals.chemicals);
    this.labScene.spawnHazardMarkers(this.data.esprel.hazards);
    this.switchModule('m1');
  }

  switchModule(modId) {
    this._stopDrillTimer();
    this.labScene.setEmergencyVisual(null);
    this.activeModule = modId;

    document.querySelectorAll('.mod-btn').forEach((b) => b.classList.toggle('active', b.dataset.module === modId));
    this.labScene.setHazardMarkersVisible(modId === 'm1');

    const camMap = {
      m1: 'overview',
      m2: 'bench',
      m3: 'cabinets',
      m4: 'waste',
      m5_bio: 'bio',
      m6_micro: 'bio',
      m7_phys_elec: 'physics',
      m8_phys_laser: 'physics',
      m5: 'bench',
      m6: 'emergency'
    };
    this.labScene.focusCamera(camMap[modId]);
    this.hud.setCameraActive(camMap[modId]);

    this.renderActiveModule();
    this._syncMissionHud();
    if (this.controlsEl && typeof this.controlsEl.scrollIntoView === 'function') {
      this.controlsEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  _syncMissionHud() {
    if (!this.hud || typeof this.hud.setMissionHud !== 'function') return;
    const modMeta = {
      m1: { badge: '🚀 LAB 01 · ESPreL 3D Audit', prompt: '⚡ Micro-Challenge: คลิกหมุดสีแดงที่กำลังกะพริบในห้อง 3 มิติ แก้ไขให้ครบ 8 จุด!' },
      m2: { badge: '🏷️ LAB 02 · GHS & SDS Decoder', prompt: '⚡ Micro-Challenge: คลิกขวดสารบนโต๊ะ อ่าน SDS แล้วติดฉลาก GHS ให้ครบทุกชนิด!' },
      m3: { badge: '🗄️ LAB 03 · Incompatibility Vault', prompt: '⚡ Micro-Challenge: หยิบขวดสารเคมีแล้วจัดเก็บเข้าตู้ 4 โซนให้ปลอดภัย ห้ามวางผิดตู้!' },
      m4: { badge: '♻️ LAB 04 · Zero-Leak Waste', prompt: '⚡ Micro-Challenge: คัดแยกของเสียอันตรายลงถังทั้ง 5 ประเภทให้ถูกต้อง 100%!' },
      m5_bio: { badge: '🔬 LAB 05 · Bio-Lab Tactics', prompt: '⚡ Micro-Challenge: ตอบภารกิจความปลอดภัยกล้องจุลทรรศน์ มีดผ่าตัด และฟอร์มาลิน!' },
      m6_micro: { badge: '🦠 LAB 06 · BSL-2 Containment', prompt: '⚡ Micro-Challenge: คุมมาตรฐานตู้ BSC Class II และ Autoclave 121°C / 15 psi!' },
      m7_phys_elec: { badge: '⚡ LAB 07 · High-Volt Grid & LOTO', prompt: '⚡ Micro-Challenge: ตรวจจุดลัดวงจร กฎมือเดียว และระบบล็อกป้าย LOTO!' },
      m8_phys_laser: { badge: '🔦 LAB 08 · Laser & Mechanics', prompt: '⚡ Micro-Challenge: ป้องกันอันตรายเลเซอร์ Class 3B/4 และล่ามโซ่ถังแก๊ส 2 ระดับ!' },
      m5: { badge: '🎓 LAB 09 · Classroom Architect', prompt: '⚡ Micro-Challenge: คัดเลือกชุดอุปกรณ์ทดลองที่ปลอดภัยสำหรับนักเรียน ป.6 และ ม.ต้น!' },
      m6: { badge: '🚨 LAB 10 · CODE RED Boss Raid', prompt: '⚡ Micro-Challenge: ระงับเหตุฉุกเฉิน 3 มิติ (ไฟไหม้ / กรดเข้าตา / สารหก) ให้ทันเวลา!' }
    };
    const m = modMeta[this.activeModule] || modMeta.m1;
    const pct = this.progress[this.activeModule] || 0;
    const prompt = pct >= 100
      ? '🏆 เคลียร์ภารกิจนี้ 100% แล้ว! เลือกโมดูลถัดไปทางซ้าย หรือกด "📤 ส่งงาน" เพื่อซิงค์คะแนนเข้า LMS'
      : m.prompt;
    this.hud.setMissionHud(m.badge, pct, prompt);
  }

  renderActiveModule() {
    this._syncMissionHud();
    switch (this.activeModule) {
      case 'm1': this._renderM1(); break;
      case 'm2': this._renderM2(); break;
      case 'm3': this._renderM3(); break;
      case 'm4': this._renderM4(); break;
      case 'm5': this._renderM5(); break;
      case 'm6': this._renderM6(); break;
      case 'm5_bio':
      case 'm6_micro':
      case 'm7_phys_elec':
      case 'm8_phys_laser':
        this._renderExtendedLab(this.activeModule);
        break;
    }
  }

  _adjustHp(delta) {
    this.state.safetyHp = Math.max(0, Math.min(100, this.state.safetyHp + delta));
    const valEl = document.getElementById('hp-value');
    const barEl = document.getElementById('hp-bar');
    if (valEl) valEl.textContent = `${this.state.safetyHp} / 100`;
    if (barEl) barEl.style.width = `${this.state.safetyHp}%`;
  }

  drawPlotTwistCard() {
    const cards = (this.data.labs10 && this.data.labs10.plotTwists) || [];
    if (cards.length === 0) return;
    const card = cards[Math.floor(Math.random() * cards.length)];
    this._adjustHp(card.hpDelta);
    if (card.hpDelta > 0) this.audio.playSuccess();
    else this.audio.playAlarm();
    this.hud.addLog(`🃏 Plot Twist ${card.title} (${card.hpDelta > 0 ? '+' : ''}${card.hpDelta} HP)`, card.hpDelta > 0 ? 'ok' : 'warn');
    this.hud.openModal(
      `🃏 การ์ดวิกฤต (Plot Twist!) — ${card.title}`,
      `<p style="font-size:14.5px;margin-bottom:10px;">${card.effect}</p>
       <div class="sds-row"><strong>ผลกระทบต่อทีม</strong>Safety HP เปลี่ยนแปลง <strong>${card.hpDelta > 0 ? '+' : ''}${card.hpDelta}</strong> (คงเหลือ ${this.state.safetyHp}/100)</div>`
    );
  }

  _renderExtendedLab(modKey) {
    const lab = this.data.labs10 && this.data.labs10.extendedLabs && this.data.labs10.extendedLabs[modKey];
    if (!lab) return;
    const doneCount = lab.questions.filter((q) => this.state.extSolved.has(q.id)).length;
    this.hud.setTeacherGuide(
      `<strong>${lab.code} (${lab.zone})</strong> — เป้าหมาย ${lab.clo} ให้นักศึกษาวิเคราะห์สถานการณ์จริงในห้องปฏิบัติการเฉพาะสาขาและเชื่อมโยงกับโมเดล 3 มิติในฉาก`
    );

    this.controlsEl.innerHTML = `
      <div class="task-box">
        <img src="${lab.image}" alt="${lab.title}" style="width:100%;height:115px;object-fit:cover;border-radius:8px;margin-bottom:8px;border:1px solid rgba(56,189,248,0.3);">
        <h4>${lab.code} — ${lab.title}</h4>
        <p>${lab.zone} · สำเร็จ ${doneCount}/${lab.questions.length} ภารกิจ</p>
      </div>
      ${lab.questions.map((q, qi) => {
        const solved = this.state.extSolved.has(q.id);
        return `
          <div class="task-box" style="${solved ? 'border-color:#10b981;' : ''}">
            <p style="font-weight:600;color:#f8fafc;margin-bottom:6px;">${solved ? '✅' : '🎯'} ภารกิจ ${qi + 1} — ${q.prompt}</p>
            <div style="display:flex;flex-direction:column;gap:5px;">
              ${q.options.map((opt, oi) => `
                <button class="action-btn ${solved && opt.ok ? 'done' : ''}" data-ext-q="${q.id}" data-ext-o="${oi}">
                  <span>${opt.text}</span>
                </button>
              `).join('')}
            </div>
          </div>
        `;
      }).join('')}
    `;

    this.controlsEl.querySelectorAll('[data-ext-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const q = lab.questions.find((item) => item.id === btn.dataset.extQ);
        const opt = q && q.options[Number(btn.dataset.extO)];
        if (!opt) return;
        if (opt.ok) {
          this.state.extSolved.add(q.id);
          this.audio.playSuccess();
          const solvedNow = lab.questions.filter((item) => this.state.extSolved.has(item.id)).length;
          this.progress[modKey] = (solvedNow / lab.questions.length) * 100;
          this.hud.updateProgress(this.progress);
          this._syncMissionHud();
          this.hud.addLog(`ผ่าน ${lab.code} (${lab.zone})`, 'ok');
          this.hud.showToast(opt.note, 'success', 3800);
          this._renderExtendedLab(modKey);
        } else {
          this._adjustHp(-10);
          this.audio.playError();
          this.hud.addLog(`⚠️ ผิดมาตรฐาน ${lab.code} (-10 Safety HP)`, 'warn');
          this.hud.showToast(`${opt.note} (-10 HP)`, 'error', 4200);
        }
      });
    });
  }

  handle3DClick(userData) {
    this.audio.playClick();
    if (this.activeModule === 'm1' && userData.type === 'hazard') {
      this._openHazardModal(userData.hazardId);
      return;
    }
    if (this.activeModule === 'm2' && userData.type === 'chemical') {
      this.state.m2SelectedChem = userData.chemId;
      this._renderM2();
      this.hud.showToast(`เลือกตรวจสอบ: ${userData.title}`, 'info', 2000);
      return;
    }
    if (this.activeModule === 'm3') {
      if (userData.type === 'chemical') {
        if (this.state.m3Placed.has(userData.chemId)) return;
        this.state.m3SelectedChem = userData.chemId;
        this._renderM3();
        this.hud.showToast(`หยิบ ${userData.title} แล้ว — คลิกที่ตู้เก็บสารเคมีที่ถูกต้อง`, 'info', 2500);
      } else if (userData.type === 'cabinet') {
        this._placeChemicalInCabinet(userData.zoneId);
      }
      return;
    }
    if (this.activeModule === 'm4' && userData.type === 'waste_bin') {
      this._sortWasteToBin(userData.binId);
      return;
    }
    if (this.activeModule === 'm6' && userData.type === 'emergency') {
      this._handleEmergency3DClick(userData.id);
      return;
    }

    // Generic inspection fallback
    this.hud.showToast(userData.title || 'วัตถุในห้องปฏิบัติการ 3 มิติ', 'info', 2200);
  }

  /* =========================================================
     MODULE 1: ESPreL 7-Element 3D Safety Audit & Risk Matrix
     ========================================================= */
  _renderM1() {
    const hazards = this.data.esprel.hazards;
    const done = this.state.m1Resolved.size;
    this.hud.setTeacherGuide(
      `<strong>แนวทางการสอน (ESPreL &amp; Risk Matrix):</strong> ให้นักศึกษาหมุนกล้อง 3 มิติสำรวจจุดสีแดงทั้ง 8 จุด เชื่อมโยงกับ <em>องค์ประกอบ ESPreL 1-7</em> และคำนวณคะแนนความเสี่ยง $L \\times S$ ก่อนลงมือแก้ไขจริงในห้องปฏิบัติการโรงเรียน`
    );

    this.controlsEl.innerHTML = `
      <div class="task-box">
        <h4>🛡️ ภารกิจ M1: ตรวจความปลอดภัย 3 มิติ (ESPreL)</h4>
        <p>คลิกที่ <strong>หมุดสีแดงในห้อง 3 มิติ</strong> หรือเลือกรายการด้านล่าง เพื่อประเมินความเสี่ยงและแก้ไขให้ครบ ${done}/${hazards.length} จุด</p>
      </div>
      ${hazards.map((hz) => {
        const isDone = this.state.m1Resolved.has(hz.id);
        return `<button class="action-btn ${isDone ? 'done' : ''}" data-hz="${hz.id}">
          <span>${isDone ? '✅' : '⚠️'} ${hz.title}</span>
          <small>E${hz.esprel}</small>
        </button>`;
      }).join('')}
    `;

    this.controlsEl.querySelectorAll('[data-hz]').forEach((btn) => {
      btn.addEventListener('click', () => this._openHazardModal(btn.dataset.hz));
    });
  }

  _openHazardModal(hazardId) {
    const hz = this.data.esprel.hazards.find((h) => h.id === hazardId);
    if (!hz) return;
    const elem = this.data.esprel.esprelElements.find((e) => e.id === hz.esprel);
    const isDone = this.state.m1Resolved.has(hz.id);
    const scoreLS = hz.likelihood * hz.severity;

    const body = `
      <p><strong>ลักษณะความเสี่ยง:</strong> ${hz.desc}</p>
      <div class="sds-grid">
        <div class="sds-row"><strong>เกณฑ์มาตรฐาน ESPreL</strong>${elem ? elem.name : ''}</div>
        <div class="sds-row"><strong>การประเมินความเสี่ยง (Risk Matrix)</strong>โอกาสเกิด (L) = ${hz.likelihood} × ความรุนแรง (S) = ${hz.severity} → คะแนน <strong>${scoreLS} (${hz.correctRisk})</strong></div>
        <div class="sds-row"><strong>มาตรการแก้ไขตามหลักสากล</strong>${hz.fix}</div>
      </div>
    `;

    const footer = isDone
      ? `<button class="hud-btn accent" id="modal-ok-btn">แก้ไขเรียบร้อยแล้ว ✓</button>`
      : `<button class="hud-btn" id="modal-ok-btn">ยกเลิก</button>
         <button class="hud-btn accent" id="btn-fix-hazard">🛠️ ดำเนินการแก้ไขจุดเสี่ยงนี้</button>`;

    this.hud.openModal(`⚠️ จุดเสี่ยง: ${hz.title}`, body, footer);

    const fixBtn = document.getElementById('btn-fix-hazard');
    if (fixBtn) {
      fixBtn.addEventListener('click', () => {
        this.state.m1Resolved.add(hz.id);
        this.labScene.resolveHazardVisual(hz.id);
        this.audio.playSuccess();
        this.progress.m1 = (this.state.m1Resolved.size / this.data.esprel.hazards.length) * 100;
        this.hud.updateProgress(this.progress);
        this._syncMissionHud();
        this.hud.addLog(`แก้ไขจุดเสี่ยง ESPreL: ${hz.title}`, 'ok');
        this.hud.showToast(`แก้ไข "${hz.title}" สำเร็จ!`, 'success');
        this.hud.closeModal();
        this._renderM1();
      });
    }
  }

  /* =========================================================
     MODULE 2: GHS & SDS Chemical Inspector
     ========================================================= */
  _renderM2() {
    const chems = this.data.chemicals.chemicals;
    const active = chems.find((c) => c.id === this.state.m2SelectedChem) || chems[0];
    const isDone = this.state.m2Completed.has(active.id);

    this.hud.setTeacherGuide(
      `<strong>เฉลย M2 (${active.formula}):</strong> สัญลักษณ์ GHS หลักคือ <strong>${active.primaryGhs}</strong> (${active.ghs.join(', ')}) | PPE ที่จำเป็น: ${active.requiredPPE.join(', ')}`
    );

    const ghsChoices = this.data.chemicals.ghsPictograms.filter((g) =>
      ['GHS02', 'GHS03', 'GHS05', 'GHS06', 'GHS07', 'GHS09'].includes(g.id)
    );

    this.controlsEl.innerHTML = `
      <div class="task-box">
        <h4>🏷️ ภารกิจ M2: ตรวจสอบ SDS &amp; ติดฉลาก GHS</h4>
        <p>คลิกขวดสารเคมีบนโต๊ะ 3 มิติ อ่านเอกสาร SDS แล้วระบุสัญลักษณ์ GHS หลักให้ถูกต้อง (${this.state.m2Completed.size}/${chems.length} ชนิด)</p>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:5px;">
        ${chems.map((c) => `
          <button class="ghs-chip ${c.id === active.id ? 'selected' : ''}" data-sel-chem="${c.id}">
            ${this.state.m2Completed.has(c.id) ? '✅' : '🧪'} ${c.formula}
          </button>
        `).join('')}
      </div>
      <div class="task-box">
        <h4>${active.nameTh} (${active.formula})</h4>
        <p>CAS No: ${active.cas} • คำสัญญาณ: <strong>${active.signalWord}</strong></p>
        <button class="action-btn" id="btn-open-sds" style="margin-top:8px;">📄 เปิดอ่านเอกสาร SDS (หมวด 2, 4, 7, 8)</button>
      </div>
      <div class="task-box">
        <h4>เลือกสัญลักษณ์ GHS หลักของ ${active.formula}</h4>
        <div class="chip-grid" style="margin-top:6px;">
          ${ghsChoices.map((g) => `
            <button class="ghs-chip" data-pick-ghs="${g.id}">
              <span class="ghs-diamond"></span>
              <span>${g.id} ${g.nameTh}</span>
            </button>
          `).join('')}
        </div>
        ${isDone ? '<p style="color:#6ee7b7;margin-top:8px;">✅ ตรวจสอบและติดฉลาก GHS สำเร็จแล้ว</p>' : ''}
      </div>
    `;

    this.controlsEl.querySelectorAll('[data-sel-chem]').forEach((b) => {
      b.addEventListener('click', () => {
        this.audio.playClick();
        this.state.m2SelectedChem = b.dataset.selChem;
        this._renderM2();
      });
    });

    document.getElementById('btn-open-sds').addEventListener('click', () => {
      this.audio.playClick();
      const body = `
        <p><strong>${active.nameTh}</strong> (${active.nameEn}) | สูตรเคมี: <strong>${active.formula}</strong> | CAS: ${active.cas}</p>
        <div class="sds-grid">
          <div class="sds-row"><strong>หมวดที่ 2 การระบุความเป็นอันตราย</strong>${active.sds.sec2}</div>
          <div class="sds-row"><strong>หมวดที่ 4 มาตรการปฐมพยาบาล</strong>${active.sds.sec4}</div>
          <div class="sds-row"><strong>หมวดที่ 7 การขนถ่ายและการจัดเก็บ</strong>${active.sds.sec7}</div>
          <div class="sds-row"><strong>หมวดที่ 8 การควบคุมการรับสัมผัสและ PPE</strong>${active.sds.sec8}</div>
        </div>
      `;
      this.hud.openModal(`📄 เอกสารข้อมูลความปลอดภัย (SDS) — ${active.formula}`, body);
    });

    this.controlsEl.querySelectorAll('[data-pick-ghs]').forEach((b) => {
      b.addEventListener('click', () => {
        const picked = b.dataset.pickGhs;
        if (active.ghs.includes(picked)) {
          this.state.m2Completed.add(active.id);
          this.audio.playSuccess();
          this.progress.m2 = (this.state.m2Completed.size / chems.length) * 100;
          this.hud.updateProgress(this.progress);
          this._syncMissionHud();
          this.hud.addLog(`ติดฉลาก GHS (${picked}) ให้ ${active.formula} ถูกต้อง`, 'ok');
          this.hud.showToast(`ถูกต้อง! ${active.formula} อยู่ในกลุ่ม ${picked}`, 'success');
          // Auto-select next incomplete chemical for smoother Gen Z gameplay
          const nextChem = chems.find((c) => !this.state.m2Completed.has(c.id));
          if (nextChem) this.state.m2SelectedChem = nextChem.id;
          this._renderM2();
        } else {
          this._adjustHp(-5);
          this.audio.playError();
          this.hud.showToast(`ยังไม่ถูกต้อง! (-5 HP) กรุณาเปิดอ่าน SDS หมวดที่ 2 ของ ${active.formula} อีกครั้ง`, 'error');
        }
      });
    });
  }

  /* =========================================================
     MODULE 3: Chemical Storage & Compatibility 3D
     ========================================================= */
  _renderM3() {
    const chems = this.data.chemicals.chemicals;
    const zones = this.data.chemicals.storageZones;
    const sel = chems.find((c) => c.id === this.state.m3SelectedChem);

    this.hud.setTeacherGuide(
      `<strong>หลักการจัดเก็บตามความเข้ากัน (Chemical Compatibility):</strong> แยก 4 กลุ่มหลัก — สารไวไฟ (Ethanol, Acetone) | กรด (HCl, H2SO4) | เบส (NaOH, NH4OH) | ออกซิไดซ์ (KMnO4, H2O2)`
    );

    this.controlsEl.innerHTML = `
      <div class="task-box">
        <h4>🗄️ ภารกิจ M3: จัดเก็บสารเคมีเข้าตู้ 4 โซน</h4>
        <p>1) เลือกขวดสารเคมี (หรือคลิกขวดในฉาก 3 มิติ) 2) คลิกตู้เก็บสารเคมีในฉาก 3 มิติหรือปุ่มด้านล่าง (${this.state.m3Placed.size}/${chems.length} ขวด)</p>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;">
        ${chems.map((c) => {
          const placed = this.state.m3Placed.has(c.id);
          const isSel = this.state.m3SelectedChem === c.id;
          return `<button class="action-btn ${placed ? 'done' : isSel ? 'selected' : ''}" data-pick-chem="${c.id}" ${placed ? 'disabled' : ''}>
            <span>${placed ? '✅' : '🧪'} ${c.formula}</span>
          </button>`;
        }).join('')}
      </div>
      <div class="task-box">
        <h4>เลือกตู้เก็บสารสำหรับ: ${sel ? `${sel.nameTh} (${sel.formula})` : 'กรุณาเลือกขวดสารก่อน'}</h4>
        <div style="display:flex;flex-direction:column;gap:5px;margin-top:6px;">
          ${zones.map((z) => `
            <button class="action-btn" data-place-zone="${z.id}" ${!sel ? 'disabled' : ''}>
              <span>🗄️ ${z.nameTh}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;

    this.controlsEl.querySelectorAll('[data-pick-chem]').forEach((b) => {
      b.addEventListener('click', () => {
        this.audio.playClick();
        this.state.m3SelectedChem = b.dataset.pickChem;
        this._renderM3();
      });
    });

    this.controlsEl.querySelectorAll('[data-place-zone]').forEach((b) => {
      b.addEventListener('click', () => this._placeChemicalInCabinet(b.dataset.placeZone));
    });
  }

  _placeChemicalInCabinet(zoneId) {
    if (!this.state.m3SelectedChem) {
      this.hud.showToast('กรุณาเลือกขวดสารเคมีก่อนนำไปวางในตู้', 'info');
      return;
    }
    const chem = this.data.chemicals.chemicals.find((c) => c.id === this.state.m3SelectedChem);
    if (!chem) return;

    if (chem.storageZone === zoneId) {
      this.state.m3Placed.add(chem.id);
      this.state.m3SelectedChem = null;
      this.labScene.moveBottleToCabinet(chem.id, zoneId);
      this.audio.playSuccess();
      this.progress.m3 = (this.state.m3Placed.size / this.data.chemicals.chemicals.length) * 100;
      this.hud.updateProgress(this.progress);
      this._syncMissionHud();
      this.hud.addLog(`จัดเก็บ ${chem.formula} เข้าตู้ที่ถูกต้อง`, 'ok');
      this.hud.showToast(`จัดเก็บ ${chem.nameTh} ถูกต้องตามหลักความเข้ากันของสาร!`, 'success');
      this._renderM3();
    } else {
      this._adjustHp(-5);
      this.audio.playAlarm();
      this.hud.addLog(`⚠️ เตือน! วาง ${chem.formula} ผิดตู้ (${zoneId})`, 'warn');
      this.hud.showToast(`อันตราย! (-5 HP) วางผิดตู้ — ${chem.incompatibilityNote}`, 'error', 5000);
    }
  }

  /* =========================================================
     MODULE 4: Hazardous Waste Segregation Station
     ========================================================= */
  _renderM4() {
    const items = this.data.scenarios.wasteItems;
    const bins = this.data.scenarios.wasteBins;
    const active = items.find((w) => w.id === this.state.m4SelectedWaste && !this.state.m4Sorted.has(w.id))
      || items.find((w) => !this.state.m4Sorted.has(w.id));

    if (active) this.state.m4SelectedWaste = active.id;

    this.hud.setTeacherGuide(
      `<strong>เกณฑ์คัดแยกของเสีย (ESPreL องค์ประกอบที่ 3):</strong> แยกตามสมบัติเคมี (กรด-เบส, ตัวทำละลายไร้ฮาโลเจน, โลหะหนัก, เศษแก้วแตก, ขยะติดเชื้อ) ห้ามเทรวมเพื่อป้องกันปฏิกิริยาระเบิดในถังของเสีย`
    );

    this.controlsEl.innerHTML = `
      <div class="task-box">
        <h4>♻️ ภารกิจ M4: คัดแยกของเสีย 5 ประเภท</h4>
        <p>คลิกที่ถังคัดแยก 3 มิติ (ฝั่งขวาของห้อง) หรือเลือกปุ่มถังด้านล่างให้ตรงกับของเสีย (${this.state.m4Sorted.size}/${items.length} รายการ)</p>
      </div>
      ${active ? `
        <div class="task-box" style="border-color:#f59e0b;">
          <h4>ของเสียปัจจุบันที่ต้องคัดแยก:</h4>
          <p style="font-size:13.5px;color:#fef3c7;font-weight:600;">${active.name}</p>
        </div>
        <div style="display:flex;flex-direction:column;gap:5px;">
          ${bins.map((b) => `
            <button class="action-btn" data-waste-bin="${b.id}">
              <span>🗑️ ${b.nameTh}</span>
            </button>
          `).join('')}
        </div>
      ` : `
        <div class="task-box" style="border-color:#10b981;">
          <h4>🎉 คัดแยกของเสียครบทุกรายการแล้ว!</h4>
          <p>ผ่านเกณฑ์การจัดการของเสียอันตรายในห้องปฏิบัติการตามมาตรฐานสากล</p>
        </div>
      `}
    `;

    this.controlsEl.querySelectorAll('[data-waste-bin]').forEach((b) => {
      b.addEventListener('click', () => this._sortWasteToBin(b.dataset.wasteBin));
    });
  }

  _sortWasteToBin(binId) {
    const item = this.data.scenarios.wasteItems.find((w) => w.id === this.state.m4SelectedWaste);
    if (!item || this.state.m4Sorted.has(item.id)) return;

    if (item.correctBin === binId) {
      this.state.m4Sorted.add(item.id);
      this.audio.playSuccess();
      this.progress.m4 = (this.state.m4Sorted.size / this.data.scenarios.wasteItems.length) * 100;
      this.hud.updateProgress(this.progress);
      this._syncMissionHud();
      this.hud.addLog(`คัดแยกของเสียถูกต้อง: ${item.name}`, 'ok');
      this.hud.showToast(`ถูกต้อง! ${item.explain}`, 'success', 3800);
      this._renderM4();
    } else {
      this._adjustHp(-5);
      this.audio.playError();
      this.hud.addLog(`⚠️ ทิ้งของเสียผิดประเภท: ${item.name}`, 'warn');
      this.hud.showToast(`ผิดถัง! (-5 HP) ${item.explain}`, 'error', 4500);
    }
  }

  /* =========================================================
     MODULE 5: School Lab Equipment Setup (Primary & Secondary)
     ========================================================= */
  _renderM5() {
    const missions = this.data.scenarios.equipmentMissions;
    const m = missions[this.state.m5ActiveMissionIdx];
    const isDone = this.state.m5CompletedMissions.has(m.id);

    this.hud.setTeacherGuide(
      `<strong>แนวทางการจัดแล็บโรงเรียน (${m.level}):</strong> เลือกอุปกรณ์ที่ปลอดภัยและสอดคล้องกับวัยของผู้เรียน หลีกเลี่ยงอุปกรณ์ชำรุด สารกัดกร่อนเข้มข้นเกินระดับชั้น หรือปิเปตต์ดูดด้วยปาก`
    );

    this.controlsEl.innerHTML = `
      <div class="task-box">
        <h4>🔬 ภารกิจ M5: จัดเตรียมอุปกรณ์สอนวิทยาศาสตร์</h4>
        <div style="display:flex;gap:6px;margin-top:6px;">
          ${missions.map((ms, idx) => `
            <button class="ghs-chip ${idx === this.state.m5ActiveMissionIdx ? 'selected' : ''}" data-m5-idx="${idx}">
              ${this.state.m5CompletedMissions.has(ms.id) ? '✅' : '📋'} ${idx === 0 ? 'ป.6' : 'ม.ต้น'}
            </button>
          `).join('')}
        </div>
      </div>
      <div class="task-box">
        <h4>${m.level}: ${m.title}</h4>
        <p>${m.objective}</p>
      </div>
      <div style="display:flex;flex-direction:column;gap:5px;">
        ${m.allOptions.map((opt) => {
          const picked = this.state.m5SelectedEquip.has(opt.id);
          return `<button class="action-btn ${picked ? 'selected' : ''}" data-eq-opt="${opt.id}">
            <span>${picked ? '☑️' : '⬜'} ${opt.name}</span>
          </button>`;
        }).join('')}
      </div>
      <button class="action-btn primary" id="btn-verify-m5">${isDone ? '✅ ผ่านภารกิจนี้แล้ว (ตรวจซ้ำ)' : '✔ ตรวจสอบชุดอุปกรณ์บนโต๊ะ 3 มิติ'}</button>
    `;

    this.controlsEl.querySelectorAll('[data-m5-idx]').forEach((b) => {
      b.addEventListener('click', () => {
        this.audio.playClick();
        this.state.m5ActiveMissionIdx = Number(b.dataset.m5Idx);
        this.state.m5SelectedEquip.clear();
        this.labScene.renderEquipmentPreview([]);
        this._renderM5();
      });
    });

    this.controlsEl.querySelectorAll('[data-eq-opt]').forEach((b) => {
      b.addEventListener('click', () => {
        this.audio.playClick();
        const id = b.dataset.eqOpt;
        if (this.state.m5SelectedEquip.has(id)) this.state.m5SelectedEquip.delete(id);
        else this.state.m5SelectedEquip.add(id);
        this.labScene.renderEquipmentPreview([...this.state.m5SelectedEquip]);
        this._renderM5();
      });
    });

    document.getElementById('btn-verify-m5').addEventListener('click', () => {
      const selected = [...this.state.m5SelectedEquip];
      const unsafe = m.allOptions.find((o) => selected.includes(o.id) && !o.safeForLevel);
      if (unsafe) {
        this.audio.playError();
        this.hud.showToast(`ไม่ปลอดภัย! ${unsafe.name}: ${unsafe.note}`, 'error', 4800);
        return;
      }
      const allReq = m.requiredIds.every((id) => selected.includes(id));
      if (!allReq) {
        this.audio.playError();
        this.hud.showToast(`ยังเลือกอุปกรณ์ที่จำเป็นไม่ครบ (ต้องการครบทั้ง ${m.requiredIds.length} ชิ้น)`, 'error');
        return;
      }
      this.state.m5CompletedMissions.add(m.id);
      this.audio.playSuccess();
      this.progress.m5 = (this.state.m5CompletedMissions.size / missions.length) * 100;
      this.hud.updateProgress(this.progress);
      this._syncMissionHud();
      this.hud.addLog(`จัดเตรียมอุปกรณ์แล็บ ${m.level} สำเร็จ`, 'ok');
      this.hud.showToast(`ยอดเยี่ยม! ชุดอุปกรณ์สำหรับ ${m.level} ปลอดภัยและครบถ้วนตามมาตรฐาน`, 'success');
      this._renderM5();
    });
  }

  /* =========================================================
     MODULE 6: 3D Emergency Response Drill (Timed)
     ========================================================= */
  _renderM6() {
    const drills = this.data.scenarios.emergencyDrills;
    const active = this.state.m6ActiveDrill;

    this.hud.setTeacherGuide(
      `<strong>การซ้อมเผชิญเหตุฉุกเฉิน 3 มิติ:</strong> ฝึกการตัดสินใจภายใต้เวลาจำกัด (1) ไฟเคมี Class B ใช้ CO2 ตามหลัก PASS ห้ามใช้น้ำ (2) กรดเข้าตาล้าง Eyewash 15 นาที (3) กรดหกใช้ Spill Kit ล้อมจากนอกเข้าใน`
    );

    if (!active) {
      this.controlsEl.innerHTML = `
        <div class="task-box">
          <h4>🚨 ภารกิจ M6: จำลองเหตุฉุกเฉินแบบจับเวลา</h4>
          <p>เลือกสถานการณ์ฉุกเฉินเพื่อฝึกตอบสนองในฉาก 3 มิติ (${this.state.m6CompletedDrills.size}/${drills.length} สถานการณ์)</p>
        </div>
        ${drills.map((d) => `
          <button class="action-btn ${this.state.m6CompletedDrills.has(d.id) ? 'done' : 'danger'}" data-start-drill="${d.id}">
            <span>${this.state.m6CompletedDrills.has(d.id) ? '✅' : '🔥'} ${d.title}</span>
          </button>
        `).join('')}
      `;

      this.controlsEl.querySelectorAll('[data-start-drill]').forEach((b) => {
        b.addEventListener('click', () => this._startEmergencyDrill(b.dataset.startDrill));
      });
      return;
    }

    const curStep = active.steps[this.state.m6StepIdx];
    this.controlsEl.innerHTML = `
      <div class="task-box" style="border-color:#ef4444;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <strong style="color:#fca5a5;">🚨 กำลังเกิดเหตุฉุกเฉิน</strong>
          <span class="timer-badge" id="drill-timer">⏱️ ${this.state.m6TimeLeft}s</span>
        </div>
        <p>${active.alertText}</p>
      </div>
      <div class="task-box">
        <h4>ขั้นตอนที่ต้องทำ (คลิกวัตถุในฉาก 3 มิติ หรือกดปุ่มปฏิบัติการ):</h4>
        <div style="display:flex;flex-direction:column;gap:6px;margin-top:6px;">
          ${active.steps.map((st, idx) => `
            <button class="action-btn ${idx < this.state.m6StepIdx ? 'done' : idx === this.state.m6StepIdx ? 'selected' : ''}"
              data-drill-target="${st.targetObject}" ${idx !== this.state.m6StepIdx ? 'disabled' : ''}>
              <span>${idx < this.state.m6StepIdx ? '✅' : '👉'} ${st.label}</span>
            </button>
          `).join('')}
        </div>
      </div>
      <button class="action-btn" id="btn-cancel-drill">ยกเลิกสถานการณ์นี้</button>
    `;

    this.controlsEl.querySelectorAll('[data-drill-target]').forEach((b) => {
      b.addEventListener('click', () => this._handleEmergency3DClick(b.dataset.drillTarget));
    });
    document.getElementById('btn-cancel-drill').addEventListener('click', () => {
      this._stopDrillTimer();
      this.state.m6ActiveDrill = null;
      this.labScene.setEmergencyVisual(null);
      this._renderM6();
    });
  }

  _startEmergencyDrill(drillId) {
    const drill = this.data.scenarios.emergencyDrills.find((d) => d.id === drillId);
    if (!drill) return;

    this.state.m6ActiveDrill = drill;
    this.state.m6StepIdx = 0;
    this.state.m6TimeLeft = drill.timeLimit;

    this.audio.playAlarm();
    if (drill.id === 'drill_fire') {
      this.labScene.setEmergencyVisual('fire');
      this.labScene.focusCamera('overview');
    } else if (drill.id === 'drill_spill') {
      this.labScene.setEmergencyVisual('spill');
      this.labScene.focusCamera('emergency');
    } else {
      this.labScene.setEmergencyVisual(null);
      this.labScene.focusCamera('emergency');
    }

    this.hud.showToast(drill.alertText, 'error', 4000);
    this._renderM6();

    this._stopDrillTimer();
    this.state.m6TimerId = setInterval(() => {
      this.state.m6TimeLeft -= 1;
      const el = document.getElementById('drill-timer');
      if (el) el.textContent = `⏱️ ${this.state.m6TimeLeft}s`;
      if (this.state.m6TimeLeft <= 0) {
        this._stopDrillTimer();
        this.audio.playError();
        this.hud.showToast('หมดเวลาการตอบสนองฉุกเฉิน! กรุณาลองใหม่อีกครั้ง', 'error', 4000);
        this.state.m6ActiveDrill = null;
        this.labScene.setEmergencyVisual(null);
        this._renderM6();
      }
    }, 1000);
  }

  _handleEmergency3DClick(objectId) {
    const drill = this.state.m6ActiveDrill;
    if (!drill) return;

    if (drill.wrongFeedback && drill.wrongFeedback[objectId]) {
      this.audio.playError();
      this.hud.showToast(drill.wrongFeedback[objectId], 'error', 5000);
      return;
    }

    const expected = drill.steps[this.state.m6StepIdx];
    if (expected && expected.targetObject === objectId) {
      if (objectId === 'fire_hazard_zone' || objectId === 'eyewash_station') {
        this.audio.playSpray();
        if (objectId === 'eyewash_station') this.labScene.setEmergencyVisual('eyewash');
      } else {
        this.audio.playSuccess();
      }

      this.state.m6StepIdx += 1;
      if (this.state.m6StepIdx >= drill.steps.length) {
        this._stopDrillTimer();
        this.state.m6CompletedDrills.add(drill.id);
        this.state.m6ActiveDrill = null;
        this.labScene.setEmergencyVisual(null);
        this.progress.m6 = (this.state.m6CompletedDrills.size / this.data.scenarios.emergencyDrills.length) * 100;
        this.hud.updateProgress(this.progress);
        this._syncMissionHud();
        this.hud.addLog(`ระงับเหตุฉุกเฉินสำเร็จ: ${drill.title}`, 'ok');
        this.hud.showToast(`🎉 ระงับเหตุฉุกเฉินสำเร็จอย่างปลอดภัย!`, 'success', 4000);
      }
      this._renderM6();
    } else {
      this.audio.playError();
      this.hud.showToast(`กรุณาปฏิบัติตามลำดับ: ${expected.label}`, 'info', 3000);
    }
  }

  _stopDrillTimer() {
    if (this.state.m6TimerId) {
      clearInterval(this.state.m6TimerId);
      this.state.m6TimerId = null;
    }
  }

  /* =========================================================
     PRINTABLE ASSESSMENT REPORT (CLO 1-5)
     ========================================================= */
  openAssessmentReport() {
    this.audio.playClick();
    const summary = this.hud.updateProgress(this.progress);
    if (window.InterLabCloudSync && typeof window.InterLabCloudSync.recordGuestScore === 'function') {
      window.InterLabCloudSync.recordGuestScore(
        'lab_3d_ar_suite',
        summary.overall,
        'ชุดห้องปฏิบัติการเสมือนจริง 3D PBR & WebAR (10 ภารกิจ ESPreL/BSL-2/LOTO)'
      );
    }
    const nowStr = new Date().toLocaleString('th-TH');
    const certUrl = `../../certificate/index.html?module=lab_3d_ar_suite&score=${encodeURIComponent(summary.overall)}`;
    const body = `
      <div style="margin-bottom:10px;">
        <strong>รายวิชา:</strong> 4123932 การจัดการห้องปฏิบัติการวิทยาศาสตร์สากล (คณะครุศาสตร์ มรภ.รำไพพรรณี)<br>
        <strong>วันที่ประเมิน:</strong> ${nowStr}<br>
        <strong>คะแนนความปลอดภัยรวม:</strong> <span style="color:#34d399;font-weight:700;font-size:16px;">${summary.overall} / 100</span>
      </div>
      <div class="sds-grid">
        <div class="sds-row"><strong>01 ESPreL 3D Safety Audit</strong>ความคืบหน้า ${Math.round(this.progress.m1)}% (${this.state.m1Resolved.size}/${this.data.esprel.hazards.length} จุดเสี่ยง)</div>
        <div class="sds-row"><strong>02 GHS &amp; SDS Decoder</strong>ความคืบหน้า ${Math.round(this.progress.m2)}% (${this.state.m2Completed.size}/${this.data.chemicals.chemicals.length} สารเคมี)</div>
        <div class="sds-row"><strong>03 Incompatibility Vault</strong>ความคืบหน้า ${Math.round(this.progress.m3)}% (${this.state.m3Placed.size}/${this.data.chemicals.chemicals.length} ขวด)</div>
        <div class="sds-row"><strong>04 Zero-Leak Waste Station</strong>ความคืบหน้า ${Math.round(this.progress.m4)}% (${this.state.m4Sorted.size}/${this.data.scenarios.wasteItems.length} รายการ)</div>
        <div class="sds-row"><strong>05 Bio-Lab Tactics</strong>ความคืบหน้า ${Math.round(this.progress.m5_bio || 0)}%</div>
        <div class="sds-row"><strong>06 BSL-2 Containment</strong>ความคืบหน้า ${Math.round(this.progress.m6_micro || 0)}%</div>
        <div class="sds-row"><strong>07 High-Volt Grid &amp; LOTO</strong>ความคืบหน้า ${Math.round(this.progress.m7_phys_elec || 0)}%</div>
        <div class="sds-row"><strong>08 Laser &amp; Mechanics</strong>ความคืบหน้า ${Math.round(this.progress.m8_phys_laser || 0)}%</div>
        <div class="sds-row"><strong>09 Classroom Architect (ป.6 &amp; ม.ต้น)</strong>ความคืบหน้า ${Math.round(this.progress.m5)}% (${this.state.m5CompletedMissions.size}/${this.data.scenarios.equipmentMissions.length} ภารกิจ)</div>
        <div class="sds-row"><strong>10 CODE RED Boss Raid</strong>ความคืบหน้า ${Math.round(this.progress.m6)}% (${this.state.m6CompletedDrills.size}/${this.data.scenarios.emergencyDrills.length} สถานการณ์)</div>
      </div>
    `;
    const footer = `
      <button class="hud-btn" id="modal-ok-btn">ปิด</button>
      <a class="hud-btn" href="${certUrl}" style="border-color:rgba(245,158,11,0.65);color:#fcd34d;text-decoration:none;">🏆 รับเกียรติบัตร (บุคคลภายนอก${summary.overall >= 80 ? ' · ผ่านแล้ว!' : ' · ต้อง ≥80%'})</a>
      <button class="hud-btn accent" id="btn-print-report">🖨️ พิมพ์ / บันทึกเป็น PDF</button>
    `;
    this.hud.openModal('📋 รายงานผลการฝึกปฏิบัติการเสมือนจริง 3 มิติ (Lab Audit Report)', body, footer);
    document.getElementById('btn-print-report').addEventListener('click', () => window.print());
  }
}
