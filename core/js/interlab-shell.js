/**
 * InterLab 2027 Universal Shell & Command Palette (Quantum Obsidian Standard)
 * Adapted from Modern Physics 2027 Ecosystem
 */
window.InterLabShell = (function () {
  let paletteItems = [];
  let audioCtx = null;

  function playClick(freq = 680, dur = 0.045) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch (_) {}
  }

  function applySavedTheme() {
    const saved = localStorage.getItem('interlab2027_theme') || 'dark';
    document.documentElement.setAttribute('data-theme', saved);
  }

  function toggleTheme() {
    playClick(760);
    const cur = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('interlab2027_theme', next);
  }

  function toggleFullscreen() {
    playClick(820);
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  function registerPaletteItems(items) {
    paletteItems = items || [];
  }

  function ensurePaletteModal() {
    if (document.getElementById('cmdPaletteOverlay')) return;
    const overlay = document.createElement('div');
    overlay.id = 'cmdPaletteOverlay';
    overlay.style.cssText = [
      'position:fixed;inset:0;z-index:2000;display:none;align-items:flex-start;justify-content:center;',
      'padding:10vh 1rem 1rem;background:rgba(3,7,18,0.72);backdrop-filter:blur(10px);'
    ].join('');
    overlay.innerHTML = `
      <div style="width:min(660px,100%);background:var(--bg-surface);border:1px solid var(--border-glow);border-radius:16px;overflow:hidden;box-shadow:0 28px 70px rgba(0,0,0,0.65);">
        <div style="display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid var(--border-subtle);">
          <span style="font-size:1.1rem;">🔍</span>
          <input id="cmdPaletteInput" type="search" placeholder="ค้นหาบทเรียน 15 สัปดาห์ แล็บ 3D เกมเคมี มคอ.3/5 ข้อสอบ..." style="flex:1;background:transparent;border:none;outline:none;color:var(--text-primary);font-size:1rem;font-family:var(--font-ui);" autocomplete="off" />
          <kbd style="font-family:var(--font-mono);font-size:0.75rem;padding:2px 7px;border-radius:5px;border:1px solid var(--border-subtle);color:var(--text-muted);">ESC</kbd>
        </div>
        <div id="cmdPaletteList" style="max-height:55vh;overflow-y:auto;padding:8px;"></div>
      </div>
    `;
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeCommandPalette();
    });
    document.body.appendChild(overlay);

    const input = document.getElementById('cmdPaletteInput');
    input.addEventListener('input', () => renderPaletteResults(input.value));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeCommandPalette();
      if (e.key === 'Enter') {
        const first = document.querySelector('#cmdPaletteList a');
        if (first) first.click();
      }
    });
  }

  function renderPaletteResults(q) {
    const list = document.getElementById('cmdPaletteList');
    if (!list) return;
    const term = (q || '').trim().toLowerCase();
    const matches = paletteItems.filter((item) => {
      if (!term) return true;
      return `${item.title} ${item.subtitle} ${item.category}`.toLowerCase().includes(term);
    }).slice(0, 18);

    if (!matches.length) {
      list.innerHTML = `<div style="padding:1.5rem;text-align:center;color:var(--text-muted);">ไม่พบรายการที่ตรงกับคำค้นหา</div>`;
      return;
    }

    list.innerHTML = matches.map((item) => `
      <a href="${item.url}" ${item.external ? 'target="_blank" rel="noopener"' : ''}
         style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 12px;border-radius:10px;text-decoration:none;color:var(--text-primary);transition:background 0.15s;"
         onmouseover="this.style.background='var(--bg-control-hover)'"
         onmouseout="this.style.background='transparent'">
        <div style="display:flex;align-items:center;gap:10px;min-width:0;">
          <span style="font-size:1.25rem;flex-shrink:0;">${item.icon || '📄'}</span>
          <div style="min-width:0;">
            <div style="font-weight:600;font-size:0.94rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${item.title}</div>
            <div style="font-size:0.8rem;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${item.subtitle || ''}</div>
          </div>
        </div>
        <span style="font-size:0.74rem;padding:3px 8px;border-radius:999px;background:rgba(56,189,248,0.12);color:var(--accent-cyan);white-space:nowrap;">${item.badge || item.category}</span>
      </a>
    `).join('');
  }

  function openCommandPalette() {
    ensurePaletteModal();
    playClick(620);
    const overlay = document.getElementById('cmdPaletteOverlay');
    const input = document.getElementById('cmdPaletteInput');
    overlay.style.display = 'flex';
    input.value = '';
    renderPaletteResults('');
    setTimeout(() => input.focus(), 30);
  }

  function closeCommandPalette() {
    const overlay = document.getElementById('cmdPaletteOverlay');
    if (overlay) overlay.style.display = 'none';
  }

  function resolveSiteBase() {
    const scripts = document.querySelectorAll('script[src*="interlab-shell.js"]');
    if (scripts.length > 0) {
      const src = scripts[scripts.length - 1].getAttribute('src') || '';
      const idx = src.indexOf('core/js/interlab-shell.js');
      if (idx !== -1) return src.slice(0, idx);
    }
    return '';
  }

  function loadAgentBot() {
    if (window.InterLabAgentBot || document.querySelector('script[src*="ai-agent-bot.js"]')) return;
    const base = resolveSiteBase();
    const s = document.createElement('script');
    s.src = base + 'core/js/ai-agent-bot.js?v=202705';
    s.async = true;
    document.head.appendChild(s);
  }

  function injectHybridNavLink() {
    const tools = document.querySelector('.lab-header .header-tools');
    if (!tools || tools.querySelector('a[href*="labs_hybrid/"]')) return;
    const base = resolveSiteBase();
    const a = document.createElement('a');
    a.href = base + 'labs_hybrid/index.html';
    a.className = 'btn-tool';
    a.style.cssText = 'border-color:rgba(16,185,129,0.55);color:#34d399;';
    a.textContent = '◫ Hybrid 2D+3D';
    const themeBtn = tools.querySelector('button[onclick*="toggleTheme"]');
    if (themeBtn) tools.insertBefore(a, themeBtn);
    else tools.appendChild(a);
  }

  function touchDailyStreak() {
    try {
      const today = new Date().toISOString().slice(0, 10);
      const raw = JSON.parse(localStorage.getItem('interlab2027_streak') || '{"count":0,"last":""}');
      if (raw.last === today) return Math.max(1, Number(raw.count) || 1);
      let nextCount = 1;
      if (raw.last) {
        const diffDays = Math.round((new Date(today) - new Date(raw.last)) / 86400000);
        if (diffDays === 1) nextCount = (Number(raw.count) || 0) + 1;
      }
      localStorage.setItem('interlab2027_streak', JSON.stringify({ count: nextCount, last: today }));
      return nextCount;
    } catch (_) {
      return 1;
    }
  }

  function getGamificationState(extra) {
    const opts = extra || {};
    const streak = touchDailyStreak();
    let doneWeeks = 0;
    try { doneWeeks = JSON.parse(localStorage.getItem('interlab2027_done_weeks') || '[]').length; } catch (_) {}

    let gameBest = null;
    try { gameBest = JSON.parse(localStorage.getItem('interlab2027_chemsafe_best') || 'null'); } catch (_) {}
    const gameScore = gameBest && typeof gameBest.score === 'number' ? gameBest.score : 0;

    let bookState = { quizCorrect: 0, flashDone: 0 };
    try { bookState = JSON.parse(localStorage.getItem('interlab2027_book_xp') || '{"quizCorrect":0,"flashDone":0}'); } catch (_) {}

    const sid = opts.studentId || localStorage.getItem('interlab2027_student_id') || '';
    let scores = Array.isArray(opts.scores) ? opts.scores : [];
    let assignments = Array.isArray(opts.assignments) ? opts.assignments : [];
    if (!scores.length && sid) {
      try { scores = JSON.parse(localStorage.getItem(`interlab2027_local_scores_${sid}`) || '[]'); } catch (_) {}
    }
    if (!assignments.length && sid) {
      try { assignments = JSON.parse(localStorage.getItem(`interlab2027_local_assign_${sid}`) || '[]'); } catch (_) {}
    }

    const avgPct = typeof opts.avgPct === 'number'
      ? opts.avgPct
      : (scores.length ? Math.round(scores.reduce((a, s) => a + Math.min(100, ((Number(s.score) || 0) / (Number(s.max_score) || 100)) * 100), 0) / scores.length) : 0);

    const xpFromWeeks = doneWeeks * 40;
    const xpFromBook = (Number(bookState.quizCorrect) || 0) * 25 + (Number(bookState.flashDone) || 0) * 30;
    const xpFromGame = Math.min(300, Math.round(gameScore * 0.5));
    const xpFromLms = scores.reduce((a, s) => a + Math.min(120, Math.round(((Number(s.score) || 0) / (Number(s.max_score) || 100)) * 100)), 0) + (assignments.length * 110);
    const xp = xpFromWeeks + xpFromBook + xpFromGame + xpFromLms + (streak * 15);

    const tiers = [
      { level: 1, title: 'Rookie Observer', min: 0, next: 250 },
      { level: 2, title: 'Lab Safety Cadet', min: 250, next: 600 },
      { level: 3, title: 'Hazard Decoder', min: 600, next: 1100 },
      { level: 4, title: 'Biosafety & GHS Specialist', min: 1100, next: 1700 },
      { level: 5, title: 'Lab Guardian Master', min: 1700, next: 2500 }
    ];
    let tier = tiers[0];
    for (let i = 0; i < tiers.length; i++) {
      if (xp >= tiers[i].min) tier = tiers[i];
    }
    const levelPct = tier.next > tier.min
      ? Math.min(100, Math.round(((xp - tier.min) / (tier.next - tier.min)) * 100))
      : 100;

    const badges = [
      {
        id: 'esprel',
        icon: '🛡️',
        label: 'ESPreL Guardian',
        unlocked: doneWeeks >= 3 || scores.some(s => {
          const mid = String(s.module_id || '');
          return mid.includes('bio') || mid === 'lab_labkit_builder' || mid === 'lab_iso17025_calib' || String(s.clo || '').includes('CLO1');
        })
      },
      {
        id: 'ghs',
        icon: '☣️',
        label: 'GHS & SDS Decoder',
        unlocked: gameScore >= 200 || scores.some(s => {
          const mid = String(s.module_id || '');
          return mid.includes('chem') || mid === 'lab_fume_dilution' || mid === 'lab_spill_firstaid' || String(s.clo || '').includes('CLO2');
        })
      },
      {
        id: 'loto',
        icon: '⚡',
        label: 'LOTO & Laser Sentinel',
        unlocked: doneWeeks >= 13 || scores.some(s => {
          const mid = String(s.module_id || '');
          return mid.includes('phys') || mid.includes('3d') || mid === 'lab_iso17025_calib';
        })
      },
      {
        id: 'obe80',
        icon: '🏆',
        label: '80% OBE Champion',
        unlocked: avgPct >= 80 && (scores.length > 0 || assignments.length > 0)
      }
    ];

    return {
      xp,
      streak,
      level: tier.level,
      levelTitle: tier.title,
      nextXp: tier.next,
      levelPct,
      doneWeeks,
      bookQuizCorrect: Number(bookState.quizCorrect) || 0,
      bookFlashDone: Number(bookState.flashDone) || 0,
      badges,
      unlockedCount: badges.filter(b => b.unlocked).length
    };
  }

  function init() {
    applySavedTheme();
    touchDailyStreak();
    injectHybridNavLink();
    loadAgentBot();
    window.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openCommandPalette();
      } else if (e.key === 'Escape') {
        closeCommandPalette();
      }
    });
  }

  return { init, toggleTheme, toggleFullscreen, openCommandPalette, closeCommandPalette, registerPaletteItems, playClick, getGamificationState, touchDailyStreak };
})();

window.openCommandPalette = () => window.InterLabShell.openCommandPalette();
