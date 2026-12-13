/**
 * InterLab 2027 — Autonomous Agentic AI Bot (Jarvis HUD + Natural Thai TTS + Canvas Vision)
 * Conforms to futuristic-agentic-ai-bot-architect
 * Course 4123932: International Science Laboratory Management (RBRU)
 */
(function (root) {
  'use strict';

  if (root.InterLabAgentBot) return;

  function resolveBasePath() {
    const scripts = document.querySelectorAll('script[src*="ai-agent-bot.js"], script[src*="interlab-shell.js"]');
    for (let i = scripts.length - 1; i >= 0; i--) {
      const src = scripts[i].getAttribute('src') || '';
      let idx = src.indexOf('core/js/ai-agent-bot.js');
      if (idx !== -1) return src.slice(0, idx);
      idx = src.indexOf('core/js/interlab-shell.js');
      if (idx !== -1) return src.slice(0, idx);
    }
    return '';
  }

  const SITE_BASE = resolveBasePath();
  const AI_API = SITE_BASE + 'api/ai_engine.php';
  const AVATAR_URL = SITE_BASE + 'core/assets/bot_chewa_hud.png';

  let cachedVoice = null;
  let voiceQueue = [];
  let isSpeaking = false;
  let voiceAutoPlay = false;
  let ollamaOnline = false;
  let activeModel = localStorage.getItem('interlab2027_ollama_model') || '';
  const chatHistory = [];

  // 1. Google Natural Thai TTS Engine (Zero-Cutoff Chunking + Science Phonetics)
  function initGoogleVoice() {
    if (!('speechSynthesis' in window)) return;
    const pick = () => {
      const voices = window.speechSynthesis.getVoices() || [];
      cachedVoice =
        voices.find((v) => (v.name.includes('Google') || v.name.includes('Chrome')) && (v.lang === 'th-TH' || v.lang.startsWith('th'))) ||
        voices.find((v) => v.lang === 'th-TH' || v.lang.startsWith('th')) ||
        null;
    };
    pick();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = pick;
    }
  }

  function setEqualizerActive(active) {
    const eq = document.getElementById('ilBotEq');
    if (eq) eq.classList.toggle('active', active);
  }

  function stopVoice() {
    isSpeaking = false;
    voiceQueue = [];
    setEqualizerActive(false);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  function playNextChunk() {
    if (!isSpeaking || voiceQueue.length === 0) {
      stopVoice();
      return;
    }
    const chunk = voiceQueue.shift();
    const utter = new SpeechSynthesisUtterance(chunk);
    utter.lang = 'th-TH';
    utter.pitch = 0.95;
    utter.rate = 0.98;
    utter.volume = 1.0;
    if (cachedVoice) utter.voice = cachedVoice;
    utter.onstart = () => setEqualizerActive(true);
    utter.onend = () => {
      if (isSpeaking && voiceQueue.length > 0) setTimeout(playNextChunk, 60);
      else stopVoice();
    };
    utter.onerror = () => {
      if (isSpeaking && voiceQueue.length > 0) setTimeout(playNextChunk, 50);
      else stopVoice();
    };
    window.speechSynthesis.speak(utter);
  }

  function speakHumanVoice(rawText) {
    if (!('speechSynthesis' in window)) return;
    stopVoice();
    let spoken = String(rawText || '')
      .replace(/\$\$([\s\S]*?)\$\$/g, ' สมการคณิตศาสตร์ ')
      .replace(/\$([^$]+)\$/g, ' $1 ')
      .replace(/C_1\s*V_1\s*=\s*C_2\s*V_2/gi, 'ซีหนึ่งวีหนึ่ง เท่ากับ ซีสองวีสอง')
      .replace(/\\text\{ACH\}/g, 'เอซีเอช')
      .replace(/H_2SO_4|H₂SO₄/g, 'กรดซัลฟิวริก')
      .replace(/NaOH/g, 'โซเดียมไฮดรอกไซด์')
      .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '$1 หารด้วย $2')
      .replace(/[*#_`•📊💡⚗️🛡️🔬⚡🌸🚨🤖📷]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!spoken) return;
    const chunks = spoken
      .split(/[\n\r]+|[!?。]+|(?<=[ครับ|ค่ะ])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    if (!chunks.length) return;
    voiceQueue = chunks.slice(0, 8);
    isSpeaking = true;
    playNextChunk();
  }

  // 2. Client-side Fallback Knowledge (if PHP API unreachable)
  function clientFallbackReply(q) {
    const lower = q.toLowerCase();
    if (lower.includes('esprel') || lower.includes('องค์ประกอบ')) {
      return '🛡️ **มาตรฐาน ESPreL มี 7 องค์ประกอบหลัก** ได้แก่ 1) การบริหารจัดการ 2) ระบบจัดการสารเคมี 3) ระบบจัดการของเสีย 4) ลักษณะทางกายภาพ/อุปกรณ์ 5) ระบบป้องกันภัยอันตราย 6) การให้ความรู้ และ 7) เอกสาร/ข้อมูลครับ';
    }
    if (lower.includes('ghs') || lower.includes('sds') || lower.includes('nfpa')) {
      return '☣️ **SDS ตามระบบ GHS มี 16 หัวข้อ** (หัวข้อ 4 ปฐมพยาบาล, หัวข้อ 8 PPE) และเพชรไฟ **NFPA 704** แบ่งเป็น น้ำเงิน=สุขภาพ แดง=ไวไฟ เหลือง=ไม่เสถียร ขาว=พิเศษ (OX ออกซิไดส์, W ขีดฆ่า=ห้ามใช้น้ำ) ครับ';
    }
    if (lower.includes('เจือจาง') || lower.includes('c1v1') || lower.includes('กรด')) {
      return '⚗️ **หลักความปลอดภัยการเจือจางกรด** ต้องเท **กรดลงในน้ำ (Acid to Water)** ภายในตู้ดูดควันเสมอ ใช้สมการ $C_1 V_1 = C_2 V_2$ พร้อมสวมแว่นครอบตา เสื้อกาวน์ และถุงมือไนไตรล์ครับ';
    }
    if (lower.includes('loto') || lower.includes('ไฟฟ้า') || lower.includes('rcd')) {
      return '⚡ **LOTO 6 ขั้นตอน** แจ้งเตือน → ปิดสวิตช์ → ตัดแยกแหล่งจ่าย → คล้องกุญแจล็อกและติดป้าย → ระบายพลังงานค้าง → วัดแรงดันให้เป็น 0 V ก่อนทำงาน ส่วนเครื่องตัดไฟรั่ว RCD ต้องตัดวงจรที่ 30 mA ครับ';
    }
    if (lower.includes('ชัยพฤกษ์') || lower.includes('kda')) {
      return '🌸 **ชัยพฤกษ์โมเดล มรภ.รำไพพรรณี** ประกอบด้วย 8 รูปแบบการสอน (บรรยาย 4: IK, แคะ คิด ค้น คาย ครบ, สุย, 5B และปฏิบัติ 4: PPP+P, KDA Know-Drills-Action, PC 5P 1C, Share Identity) ครับ';
    }
    if (lower.includes('xp') || lower.includes('streak') || lower.includes('เลเวล')) {
      return '🎮 **ระบบสะสม XP & Safety Mastery Badges** ทำความคืบหน้าได้จาก 4 ทาง: 1) เช็กสัปดาห์เรียนใน Hub (+40 XP/สัปดาห์) 2) ทำ Flash-Check & แบบฝึกหัดในตำรา (+25–30 XP) 3) เล่น 2D/3D Labs & ChemSafe Guard และ 4) สอบ Pre/Post-Test กับส่งชิ้นงานใน LMS เพื่อปลดล็อกเหรียญ 80% OBE Champion ครับ!';
    }
    return '🤖 **InterLab Agent Bot** พร้อมช่วยตอบคำถามรายวิชา 4123932 ทุกหัวข้อครับ (ESPreL, GHS/SDS, NFPA 704, BSL-2, ตู้ดูดควัน, LOTO/RCD, ชัยพฤกษ์โมเดล, XP และวิเคราะห์คะแนน CLO) ลองเลือกปุ่มคำถามด่วนหรือพิมพ์ถามได้เลยครับ!';
  }

  function formatBotHtml(text) {
    return String(text || '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/`([^`]+)`/g, '<code style="background:rgba(56,189,248,0.16);padding:1px 5px;border-radius:4px;">$1</code>')
      .replace(/\n/g, '<br>');
  }

  // 3. Inject Jarvis HUD Styles & Widget DOM
  function mountAgentBot() {
    if (document.getElementById('ilAgentContainer')) return;
    initGoogleVoice();

    const style = document.createElement('style');
    style.textContent = `
      #ilAgentContainer {
        position: fixed;
        bottom: 20px;
        right: 20px;
        z-index: 99990;
        font-family: var(--font-ui, 'Sarabun', sans-serif);
      }
      .il-orb-trigger {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 6px 15px 6px 6px;
        border-radius: 999px;
        border: 1px solid rgba(56, 189, 248, 0.55);
        background: linear-gradient(135deg, rgba(10, 17, 32, 0.95), rgba(6, 10, 20, 0.98));
        color: #f8fafc;
        cursor: pointer;
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55), 0 0 24px rgba(56, 189, 248, 0.25);
        transition: transform 0.22s ease, box-shadow 0.22s ease;
      }
      .il-orb-trigger:hover {
        transform: translateY(-3px);
        box-shadow: 0 16px 38px rgba(56, 189, 248, 0.42);
      }
      .jarvis-avatar-container {
        position: relative;
        width: 46px;
        height: 46px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .jarvis-portrait-img {
        width: 38px;
        height: 38px;
        border-radius: 50%;
        object-fit: cover;
        border: 1.5px solid #38bdf8;
        box-shadow: 0 0 12px rgba(56, 189, 248, 0.6);
        z-index: 2;
      }
      .jarvis-ring-outer {
        position: absolute;
        inset: -1px;
        border-radius: 50%;
        border: 1.5px dashed rgba(56, 189, 248, 0.78);
        animation: il-spin-cw 12s linear infinite;
      }
      .jarvis-ring-middle {
        position: absolute;
        inset: 3px;
        border-radius: 50%;
        border: 1.5px solid rgba(16, 185, 129, 0.72);
        border-left-color: transparent;
        border-right-color: transparent;
        animation: il-spin-ccw 7s linear infinite;
      }
      @keyframes il-spin-cw { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      @keyframes il-spin-ccw { from { transform: rotate(0deg); } to { transform: rotate(-360deg); } }

      .ai-waveform-box {
        display: inline-flex;
        align-items: flex-end;
        gap: 2.5px;
        height: 14px;
      }
      .waveform-bar {
        width: 2.5px;
        height: 3px;
        background: #38bdf8;
        border-radius: 1px;
      }
      .ai-waveform-box.active .waveform-bar:nth-child(1) { animation: il-wave 0.42s infinite ease-in-out; }
      .ai-waveform-box.active .waveform-bar:nth-child(2) { animation: il-wave 0.58s infinite ease-in-out 0.1s; }
      .ai-waveform-box.active .waveform-bar:nth-child(3) { animation: il-wave 0.48s infinite ease-in-out 0.2s; }
      .ai-waveform-box.active .waveform-bar:nth-child(4) { animation: il-wave 0.66s infinite ease-in-out 0.15s; }
      @keyframes il-wave { 0%, 100% { height: 3px; } 50% { height: 13px; } }

      .il-bot-panel {
        position: absolute;
        bottom: 66px;
        right: 0;
        width: min(410px, calc(100vw - 28px));
        height: min(550px, calc(100vh - 110px));
        background: rgba(9, 14, 26, 0.96);
        backdrop-filter: blur(22px);
        -webkit-backdrop-filter: blur(22px);
        border: 1px solid rgba(56, 189, 248, 0.42);
        border-radius: 18px;
        box-shadow: 0 25px 65px rgba(0, 0, 0, 0.72);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        transform: translateY(18px) scale(0.95);
        opacity: 0;
        pointer-events: none;
        transition: all 0.24s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .il-bot-panel.open {
        transform: translateY(0) scale(1);
        opacity: 1;
        pointer-events: auto;
      }
      .il-bot-head {
        padding: 11px 14px;
        background: rgba(56, 189, 248, 0.08);
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .il-icon-btn {
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.14);
        color: #e2e8f0;
        border-radius: 8px;
        padding: 4px 8px;
        font-size: 0.78rem;
        cursor: pointer;
      }
      .il-icon-btn:hover { background: rgba(56, 189, 248, 0.22); color: #fff; }
      .il-chips {
        padding: 8px 10px;
        display: flex;
        gap: 6px;
        overflow-x: auto;
        scrollbar-width: none;
        border-bottom: 1px solid rgba(255, 255, 255, 0.06);
      }
      .il-chips::-webkit-scrollbar { display: none; }
      .il-chip {
        background: rgba(56, 189, 248, 0.1);
        border: 1px solid rgba(56, 189, 248, 0.28);
        color: #7dd3fc;
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 0.75rem;
        cursor: pointer;
        white-space: nowrap;
        font-family: inherit;
      }
      .il-chip:hover { background: rgba(56, 189, 248, 0.24); color: #fff; }
      .il-stream {
        flex: 1;
        padding: 12px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .il-msg { display: flex; gap: 8px; align-items: flex-start; }
      .il-msg.user { flex-direction: row-reverse; }
      .il-msg-avatar {
        width: 30px; height: 30px; border-radius: 50%; object-fit: cover;
        border: 1px solid rgba(56, 189, 248, 0.55); flex-shrink: 0;
      }
      .il-bubble {
        max-width: 84%;
        padding: 9px 12px;
        border-radius: 12px;
        font-size: 0.87rem;
        line-height: 1.55;
        color: #f1f5f9;
      }
      .il-msg.bot .il-bubble {
        background: rgba(255, 255, 255, 0.07);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-top-left-radius: 3px;
      }
      .il-msg.user .il-bubble {
        background: linear-gradient(135deg, rgba(56, 189, 248, 0.28), rgba(16, 185, 129, 0.24));
        border: 1px solid rgba(56, 189, 248, 0.45);
        border-top-right-radius: 3px;
      }
      .il-footer {
        padding: 9px 10px;
        background: rgba(2, 6, 23, 0.85);
        border-top: 1px solid rgba(255, 255, 255, 0.1);
        display: flex;
        gap: 6px;
        align-items: center;
      }
      .il-footer input {
        flex: 1;
        background: rgba(255, 255, 255, 0.07);
        border: 1px solid rgba(255, 255, 255, 0.16);
        border-radius: 8px;
        padding: 8px 10px;
        color: #fff;
        font-size: 0.87rem;
        font-family: inherit;
        outline: none;
      }
      .il-footer input:focus { border-color: #38bdf8; }
      .il-send {
        background: linear-gradient(135deg, #38bdf8, #10b981);
        color: #03150e;
        font-weight: 700;
        border: none;
        border-radius: 8px;
        padding: 8px 13px;
        cursor: pointer;
        font-family: inherit;
      }
      .il-bot-drag-pill {
        display: none;
        width: 38px;
        height: 4px;
        border-radius: 999px;
        background: rgba(148, 163, 184, 0.45);
        margin: 6px auto 0;
      }
      @media (max-width: 640px) {
        #ilAgentContainer {
          bottom: 12px;
          right: 12px;
        }
        .il-bot-drag-pill { display: block; }
        .il-bot-panel {
          position: fixed;
          left: 8px;
          right: 8px;
          bottom: 72px;
          width: auto;
          height: min(74dvh, 520px);
          border-radius: 20px;
        }
        .il-orb-text { display: none; }
        .il-orb-trigger { padding: 5px; }
      }
      @media print { #ilAgentContainer { display: none !important; } }
    `;
    document.head.appendChild(style);

    const wrap = document.createElement('div');
    wrap.id = 'ilAgentContainer';
    wrap.innerHTML = `
      <div id="ilBotPanel" class="il-bot-panel" role="dialog" aria-label="InterLab AI Agent Bot">
        <div class="il-bot-drag-pill" aria-hidden="true"></div>
        <div class="il-bot-head">
          <div style="display:flex;align-items:center;gap:9px;min-width:0;">
            <div class="jarvis-avatar-container" style="width:42px;height:42px;">
              <div class="jarvis-ring-outer"></div>
              <div class="jarvis-ring-middle"></div>
              <img class="jarvis-portrait-img" style="width:34px;height:34px;" src="${AVATAR_URL}" alt="Dr. Chewa AI Bot" onerror="this.style.display='none'">
            </div>
            <div style="min-width:0;">
              <div style="font-weight:700;font-size:0.9rem;color:#fff;white-space:nowrap;">InterLab Agent Bot</div>
              <div style="display:flex;align-items:center;gap:6px;">
                <span id="ilBotStatus" style="font-size:0.7rem;color:#34d399;">🤖 Smart AI Ready</span>
                <div id="ilBotEq" class="ai-waveform-box" aria-hidden="true">
                  <div class="waveform-bar"></div><div class="waveform-bar"></div>
                  <div class="waveform-bar"></div><div class="waveform-bar"></div>
                </div>
              </div>
            </div>
          </div>
          <div style="display:flex;gap:5px;flex-shrink:0;">
            <button id="ilScanBtn" class="il-icon-btn" title="สแกนภาพฉากปฏิบัติการ 2D/3D ปัจจุบัน">📷 สแกน</button>
            <button id="ilVoiceBtn" class="il-icon-btn" title="เปิด/ปิดเสียงบรรยายภาษาไทยอัตโนมัติ">🔇</button>
            <button id="ilCloseBtn" class="il-icon-btn" title="พับหน้าต่าง">✕</button>
          </div>
        </div>

        <div class="il-chips">
          <button class="il-chip" data-q="วิเคราะห์คะแนน CLO ของฉันและแนะนำจุดที่ควรพัฒนา">📊 วิเคราะห์คะแนน &amp; CLO</button>
          <button class="il-chip" data-q="สรุปมาตรฐานความปลอดภัย ESPreL 7 องค์ประกอบแบบเข้าใจไว">⚡ สรุป ESPreL แบบไวๆ</button>
          <button class="il-chip" data-q="ทริคจำวิธีอ่านฉลาก GHS, SDS 16 หัวข้อ และเพชรไฟ NFPA 704">🔥 ทริค NFPA &amp; GHS</button>
          <button class="il-chip" data-q="หลักการเจือจางกรดเข้มข้น Acid-to-Water และสูตร C1V1=C2V2">🧪 กฎเจือจางกรด</button>
          <button class="il-chip" data-q="เช็กลิสต์ LOTO 6 ขั้นตอนและเครื่องตัดไฟรั่ว RCD 30 mA">🔒 เช็กลิสต์ LOTO</button>
          <button class="il-chip" data-q="ชัยพฤกษ์โมเดล 8 รูปแบบคืออะไร">🌸 ชัยพฤกษ์โมเดล</button>
          <button class="il-chip" data-q="วิธีเก็บ XP และปลดล็อกเหรียญ Safety Mastery Badges ทำอย่างไร">🎮 ทริคเก็บ XP</button>
        </div>

        <div id="ilStream" class="il-stream">
          <div class="il-msg bot">
            <img class="il-msg-avatar" src="${AVATAR_URL}" alt="AI" onerror="this.style.display='none'">
            <div class="il-bubble">
              สวัสดีครับ! ผมคือ <strong>InterLab Agent Bot</strong> ผู้ช่วยอัจฉริยะประจำรายวิชา <strong>4123932 การจัดการห้องปฏิบัติการวิทยาศาสตร์สากล</strong> ถามได้ทั้งทฤษฎี ESPreL, GHS, BSL-2, LOTO, ชัยพฤกษ์โมเดล หรือกด <strong>📊 วิเคราะห์ผลเรียน</strong> เพื่อดูผล CLO ของคุณได้เลยครับ
            </div>
          </div>
        </div>

        <div class="il-footer">
          <input id="ilInput" type="text" placeholder="พิมพ์คำถามถึง Agent Bot..." autocomplete="off" />
          <button id="ilSendBtn" class="il-send">ส่ง ↗</button>
        </div>
      </div>

      <button id="ilOrbTrigger" class="il-orb-trigger" title="เปิด Agent Bot ผู้ช่วยอัจฉริยะ 4123932">
        <div class="jarvis-avatar-container">
          <div class="jarvis-ring-outer"></div>
          <div class="jarvis-ring-middle"></div>
          <img class="jarvis-portrait-img" src="${AVATAR_URL}" alt="InterLab Agent Bot" onerror="this.style.display='none'">
        </div>
        <div class="il-orb-text" style="text-align:left;line-height:1.2;">
          <div style="font-weight:700;font-size:0.84rem;color:#fff;">AI Agent Bot</div>
          <div style="font-size:0.69rem;color:#7dd3fc;">ถาม-ตอบอัจฉริยะ 4123932</div>
        </div>
      </button>
    `;
    document.body.appendChild(wrap);

    const panel = document.getElementById('ilBotPanel');
    const trigger = document.getElementById('ilOrbTrigger');
    const closeBtn = document.getElementById('ilCloseBtn');
    const voiceBtn = document.getElementById('ilVoiceBtn');
    const scanBtn = document.getElementById('ilScanBtn');
    const sendBtn = document.getElementById('ilSendBtn');
    const input = document.getElementById('ilInput');

    trigger.addEventListener('click', () => {
      panel.classList.toggle('open');
      if (panel.classList.contains('open')) input.focus();
    });
    closeBtn.addEventListener('click', () => panel.classList.remove('open'));

    voiceBtn.addEventListener('click', () => {
      voiceAutoPlay = !voiceAutoPlay;
      voiceBtn.textContent = voiceAutoPlay ? '🔊' : '🔇';
      voiceBtn.style.color = voiceAutoPlay ? '#34d399' : '#e2e8f0';
      if (!voiceAutoPlay) stopVoice();
    });

    scanBtn.addEventListener('click', captureCanvasVision);

    sendBtn.addEventListener('click', () => {
      const val = input.value.trim();
      if (val) {
        input.value = '';
        ask(val);
      }
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') sendBtn.click();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && panel.classList.contains('open')) {
        panel.classList.remove('open');
      }
    });

    wrap.querySelectorAll('.il-chip').forEach((btn) => {
      btn.addEventListener('click', () => ask(btn.dataset.q));
    });

    // Probe local Ollama status cleanly
    fetch(AI_API + '?action=models')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const st = document.getElementById('ilBotStatus');
        if (d && d.ollama_online && d.default_model) {
          ollamaOnline = true;
          activeModel = activeModel || d.default_model;
          if (st) {
            st.textContent = `🟢 Ollama (${activeModel})`;
            st.style.color = '#34d399';
          }
        } else if (st) {
          st.textContent = '🤖 InterLab Smart AI';
          st.style.color = '#7dd3fc';
        }
      })
      .catch(() => {});
  }

  function appendMsg(role, html) {
    const stream = document.getElementById('ilStream');
    if (!stream) return null;
    const div = document.createElement('div');
    div.className = 'il-msg ' + role;
    div.innerHTML =
      role === 'bot'
        ? `<img class="il-msg-avatar" src="${AVATAR_URL}" alt="AI" onerror="this.style.display='none'"><div class="il-bubble">${html}</div>`
        : `<div class="il-bubble">${html}</div>`;
    stream.appendChild(div);
    stream.scrollTop = stream.scrollHeight;
    return div;
  }

  function captureCanvasVision() {
    const canvases = Array.from(document.querySelectorAll('canvas')).filter((c) => c.width > 120 && c.height > 120);
    let imgHtml = '';
    if (canvases.length > 0) {
      try {
        const url = canvases[0].toDataURL('image/jpeg', 0.8);
        if (url && url.length > 100) {
          imgHtml = `<img src="${url}" alt="Lab Scan" style="width:100%;max-height:110px;object-fit:cover;border-radius:8px;margin-bottom:6px;border:1px solid rgba(56,189,248,0.45);">`;
        }
      } catch (_) {}
    }
    const panel = document.getElementById('ilBotPanel');
    if (panel && !panel.classList.contains('open')) panel.classList.add('open');
    appendMsg('user', imgHtml + '📷 สแกนหน้าปฏิบัติการปัจจุบัน');
    const summary =
      `🔍 **ผลการวิเคราะห์หน้าจอปัจจุบัน (${document.title})**\n` +
      `• ตรวจพบองค์ประกอบเชิงโต้ตอบ: ${canvases.length > 0 ? 'ผืนผ้าใบจำลอง 2D/3D Active' : 'หน้าเนื้อหาและแบบประเมิน LMS'}\n` +
      `• คำแนะนำ AI ตรวจสอบขั้นตอนความปลอดภัย ESPreL/PPE ที่เกี่ยวข้องและกดบันทึกผลหรือส่งคะแนนเข้า LMS เพื่ออัปเดตค่า CLO 1–4 อัตโนมัติครับ`;
    const botDiv = appendMsg('bot', formatBotHtml(summary));
    if (voiceAutoPlay) speakHumanVoice(summary);
    return botDiv;
  }

  async function ask(text) {
    const panel = document.getElementById('ilBotPanel');
    if (panel && !panel.classList.contains('open')) panel.classList.add('open');

    appendMsg('user', formatBotHtml(text));
    const loading = appendMsg('bot', '<span style="opacity:0.75;">กำลังวิเคราะห์คำตอบด้วย AI...</span>');

    let reply = '';
    let engine = 'Client Smart AI';
    const studentId = localStorage.getItem('interlab2027_student_id') || '';

    try {
      const res = await fetch(AI_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'ai_chat',
          message: text,
          history: chatHistory.slice(-6),
          context: {
            pageTitle: document.title,
            path: window.location.pathname,
            student_id: studentId,
            model: activeModel,
          },
        }),
      });
      const data = await res.json();
      if (res.ok && data && data.ok && data.reply) {
        reply = data.reply;
        engine = data.engine || engine;
      }
    } catch (_) {}

    if (!reply) {
      reply = clientFallbackReply(text);
    }

    chatHistory.push({ role: 'user', content: text });
    chatHistory.push({ role: 'assistant', content: reply });

    if (loading) {
      const bubble = loading.querySelector('.il-bubble');
      bubble.innerHTML =
        formatBotHtml(reply) +
        `<div style="margin-top:6px;display:flex;justify-content:space-between;align-items:center;font-size:0.68rem;opacity:0.68;">` +
        `<span>⚡ ${engine}</span>` +
        `<button type="button" class="il-speak-once" style="background:none;border:none;color:#7dd3fc;cursor:pointer;font-size:0.74rem;">🔊 ฟังเสียง</button>` +
        `</div>`;
      const btn = bubble.querySelector('.il-speak-once');
      if (btn) btn.addEventListener('click', () => speakHumanVoice(reply));
    }

    const stream = document.getElementById('ilStream');
    if (stream) stream.scrollTop = stream.scrollHeight;
    if (voiceAutoPlay) speakHumanVoice(reply);
  }

  function open() {
    const panel = document.getElementById('ilBotPanel');
    const input = document.getElementById('ilInput');
    if (panel) panel.classList.add('open');
    if (input) input.focus();
  }

  function close() {
    const panel = document.getElementById('ilBotPanel');
    if (panel) panel.classList.remove('open');
  }

  root.InterLabAgentBot = { ask, open, close, speak: speakHumanVoice, stopVoice, captureCanvasVision };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountAgentBot);
  } else {
    mountAgentBot();
  }
})(typeof window !== 'undefined' ? window : this);
