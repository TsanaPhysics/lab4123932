/**
 * assets/js/lab-calculator.js
 * Interactive Laboratory Calculators & Blank Data Table Evaluator
 * 1. 3-Trial Data Collector (Mean, SD, % Relative Error)
 * 2. Solution Dilution (C1V1 = C2V2) Calculator
 * 3. 5x5 Lab Safety Risk Matrix Calculator
 */

class LabCalculator {
  constructor(mountId) {
    this.mountId = mountId;
  }

  renderTool(toolType) {
    const container = document.getElementById(this.mountId);
    if (!container) return;

    if (toolType === 'stats') {
      this.renderStatsTable(container);
    } else if (toolType === 'dilution') {
      this.renderDilutionCalc(container);
    } else if (toolType === 'risk') {
      this.renderRiskMatrix(container);
    } else {
      container.innerHTML = '';
    }
  }

  // 1. Interactive 3-Trial Blank Data Table
  renderStatsTable(container) {
    container.innerHTML = `
      <div class="lab-calc-card">
        <div class="lab-calc-header">
          <span class="lab-calc-title">🧪 ตารางบันทึกผลการทดลองและประมวลผลสถิติแบบเรียลไทม์</span>
          <button class="btn btn-outline" onclick="window.labCalculator.resetTrials()" style="padding: 0.25rem 0.75rem; font-size: 0.8rem;">🔄 ล้างค่า</button>
        </div>
        <p style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 1rem;">
          กรอกข้อมูลการทดลอง 3 ซ้ำ (Trials) และค่าทางทฤษฎี (Theoretical Value) เพื่อคำนวณค่าเฉลี่ย ส่วนเบี่ยงเบนมาตรฐาน (SD) และร้อยละความคลาดเคลื่อนทันที
        </p>
        <div class="table-responsive">
          <table>
            <thead>
              <tr>
                <th>การทดลอง</th>
                <th>ครั้งที่ 1 (Trial 1)</th>
                <th>ครั้งที่ 2 (Trial 2)</th>
                <th>ครั้งที่ 3 (Trial 3)</th>
                <th>ค่าทฤษฎี (True Value)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>ค่าที่วัดได้</strong></td>
                <td><input type="number" step="any" class="data-input trial-input" id="t1" placeholder="0.00" oninput="window.labCalculator.calculateStats()"></td>
                <td><input type="number" step="any" class="data-input trial-input" id="t2" placeholder="0.00" oninput="window.labCalculator.calculateStats()"></td>
                <td><input type="number" step="any" class="data-input trial-input" id="t3" placeholder="0.00" oninput="window.labCalculator.calculateStats()"></td>
                <td><input type="number" step="any" class="data-input" id="t-true" placeholder="10.00" oninput="window.labCalculator.calculateStats()"></td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="stats-grid">
          <div class="stat-item-box">
            <div class="stat-item-label">ค่าเฉลี่ย (Mean, X̄)</div>
            <div class="stat-item-value" id="res-mean">-</div>
          </div>
          <div class="stat-item-box">
            <div class="stat-item-label">ส่วนเบี่ยงเบนมาตรฐาน (SD)</div>
            <div class="stat-item-value" id="res-sd">-</div>
          </div>
          <div class="stat-item-box">
            <div class="stat-item-label">% ความคลาดเคลื่อน (% Error)</div>
            <div class="stat-item-value" id="res-error">-</div>
          </div>
        </div>
      </div>
    `;
  }

  calculateStats() {
    const v1 = parseFloat(document.getElementById('t1').value);
    const v2 = parseFloat(document.getElementById('t2').value);
    const v3 = parseFloat(document.getElementById('t3').value);
    const tTrue = parseFloat(document.getElementById('t-true').value);

    const values = [v1, v2, v3].filter(v => !isNaN(v));

    if (values.length === 0) {
      document.getElementById('res-mean').textContent = '-';
      document.getElementById('res-sd').textContent = '-';
      document.getElementById('res-error').textContent = '-';
      return;
    }

    const mean = values.reduce((acc, curr) => acc + curr, 0) / values.length;
    document.getElementById('res-mean').textContent = mean.toFixed(3);

    if (values.length > 1) {
      const variance = values.reduce((acc, curr) => acc + Math.pow(curr - mean, 2), 0) / (values.length - 1);
      const sd = Math.sqrt(variance);
      document.getElementById('res-sd').textContent = sd.toFixed(3);
    } else {
      document.getElementById('res-sd').textContent = '-';
    }

    if (!isNaN(tTrue) && tTrue !== 0) {
      const err = Math.abs((mean - tTrue) / tTrue) * 100;
      document.getElementById('res-error').textContent = err.toFixed(2) + '%';
      if (err < 5) {
        document.getElementById('res-error').style.color = 'var(--color-success)';
      } else {
        document.getElementById('res-error').style.color = 'var(--color-danger)';
      }
    } else {
      document.getElementById('res-error').textContent = '-';
    }

    if (window.audioSynth && values.length === 3) {
      window.audioSynth.playClick();
    }
  }

  resetTrials() {
    ['t1', 't2', 't3', 't-true'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = '';
    });
    this.calculateStats();
  }

  // 2. Interactive Risk Matrix 5x5 Calculator
  renderRiskMatrix(container) {
    container.innerHTML = `
      <div class="lab-calc-card">
        <div class="lab-calc-header">
          <span class="lab-calc-title">⚠️ เครื่องมือประเมินระดับความเสี่ยงในห้องแล็บโรงเรียน (5x5 Risk Matrix)</span>
        </div>
        <p style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 1.25rem;">
          สูตรการประเมิน: <strong>ระดับความเสี่ยง (Risk Level) = โอกาสเกิด (Likelihood 1-5) x ความรุนแรงของผลกระทบ (Severity 1-5)</strong>
        </p>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1.25rem;">
          <div>
            <label style="display: block; font-weight: 600; font-size: 0.9rem; margin-bottom: 0.35rem;">โอกาสเกิดอันตราย (Likelihood 1-5):</label>
            <select id="risk-likelihood" class="data-input" style="width: 100%; height: 42px; text-align: left; padding: 0.5rem;" onchange="window.labCalculator.calcRisk()">
              <option value="1">1 - แทบไม่เคยเกิด (Rare / Unlikely)</option>
              <option value="2">2 - เกิดขึ้นได้น้อย (Possible / Seldom)</option>
              <option value="3">3 - เกิดขึ้นได้ปานกลาง (Occasional / Moderate)</option>
              <option value="4">4 - มีโอกาสเกิดบ่อย (Likely / Frequent)</option>
              <option value="5">5 - เกิดขึ้นเกือบแน่นอน (Almost Certain)</option>
            </select>
          </div>
          <div>
            <label style="display: block; font-weight: 600; font-size: 0.9rem; margin-bottom: 0.35rem;">ความรุนแรงของผลกระทบ (Severity 1-5):</label>
            <select id="risk-severity" class="data-input" style="width: 100%; height: 42px; text-align: left; padding: 0.5rem;" onchange="window.labCalculator.calcRisk()">
              <option value="1">1 - เล็กน้อย ไม่บาดเจ็บ (Insignificant)</option>
              <option value="2">2 - บาดเจ็บเล็กน้อย ปฐมพยาบาลได้ (Minor)</option>
              <option value="3">3 - บาดเจ็บปานกลาง ต้องพบแพทย์ (Moderate)</option>
              <option value="4">4 - บาดเจ็บรุนแรง พิการ หรือสารรั่วไหลมาก (Major)</option>
              <option value="5">5 - รุนแรงถึงแก่ชีวิต หรือไฟไหม้ทำลายอาคาร (Catastrophic)</option>
            </select>
          </div>
        </div>
        <div style="margin-top: 1.5rem; padding: 1.25rem; border-radius: var(--radius-md); text-align: center;" id="risk-result-box">
          <div style="font-size: 0.85rem; color: var(--text-muted);">คะแนนความเสี่ยงรวม (Risk Score)</div>
          <div style="font-size: 2.2rem; font-weight: 800; font-family: var(--font-family-en);" id="risk-score-display">1</div>
          <div style="font-size: 1.1rem; font-weight: 700; margin-top: 0.35rem;" id="risk-level-badge">ความเสี่ยงต่ำมาก (Low Risk)</div>
          <div style="font-size: 0.85rem; margin-top: 0.5rem;" id="risk-action-text">สามารถดำเนินการทดลองต่อได้ตามแผน พร้อมตรวจเช็ก PPE ตามปกติ</div>
        </div>
      </div>
    `;
    this.calcRisk();
  }

  calcRisk() {
    const L = parseInt(document.getElementById('risk-likelihood').value, 10);
    const S = parseInt(document.getElementById('risk-severity').value, 10);
    const score = L * S;

    const box = document.getElementById('risk-result-box');
    const scoreDisplay = document.getElementById('risk-score-display');
    const badge = document.getElementById('risk-level-badge');
    const actionText = document.getElementById('risk-action-text');

    if (!box || !scoreDisplay) return;
    scoreDisplay.textContent = score;

    if (score <= 4) {
      box.style.background = '#dcfce7';
      box.style.border = '2px solid #86efac';
      scoreDisplay.style.color = '#15803d';
      badge.textContent = '🟢 ความเสี่ยงต่ำ (Low Risk)';
      badge.style.color = '#15803d';
      actionText.textContent = 'สามารถทำการทดลองได้ตามแผนปกติ พร้อมปฏิบัติตามกฎความปลอดภัยพื้นฐาน';
    } else if (score <= 9) {
      box.style.background = '#fef3c7';
      box.style.border = '2px solid #fcd34d';
      scoreDisplay.style.color = '#b45309';
      badge.textContent = '🟡 ความเสี่ยงปานกลาง (Medium Risk)';
      badge.style.color = '#b45309';
      actionText.textContent = 'ต้องมีมาตรการควบคุมเพิ่มเติม ครูผู้สอนต้องตรวจเช็กอุปกรณ์และเฝ้าระวังอย่างใกล้ชิด';
    } else if (score <= 15) {
      box.style.background = '#ffedd5';
      box.style.border = '2px solid #fdba74';
      scoreDisplay.style.color = '#c2410c';
      badge.textContent = '🟠 ความเสี่ยงสูง (High Risk)';
      badge.style.color = '#c2410c';
      actionText.textContent = 'ห้ามเริ่มทดลองจนกว่าจะมีมาตรการลดความเสี่ยง (Hierarchy of Controls) และผ่านการอนุมัติ';
    } else {
      box.style.background = '#fee2e2';
      box.style.border = '2px solid #fca5a5';
      scoreDisplay.style.color = '#b91c1c';
      badge.textContent = '🔴 ความเสี่ยงวิกฤต (Extreme / Critical Risk)';
      badge.style.color = '#b91c1c';
      actionText.textContent = 'อันตรายสูงสุด! ไม่อนุญาตให้นักเรียนทำแล็บนี้ ต้องเปลี่ยนไปใช้ Virtual Lab หรือครูสาธิตแทน';
    }

    if (window.audioSynth) {
      window.audioSynth.playClick();
    }
  }
}

window.labCalculator = new LabCalculator('lab-tools-mount-point');
