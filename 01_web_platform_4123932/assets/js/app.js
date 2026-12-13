/**
 * assets/js/app.js
 * Main Application Orchestrator & Router
 */

class AppController {
  constructor() {
    this.curriculum = null;
    this.currentWeekData = null;
  }

  async init() {
    // 1. Fetch Curriculum Metadata
    try {
      const res = await fetch('data/curriculum.json');
      this.curriculum = await res.json();
      this.renderDrawer();
    } catch (e) {
      console.error('Failed to load curriculum.json', e);
    }

    // 2. Setup State Subscription
    if (window.appState) {
      window.appState.subscribe((state, changeKey) => {
        if (changeKey === 'currentWeek') {
          this.loadWeek(state.currentWeek);
          this.updateDrawerActive();
        } else if (changeKey === 'role') {
          this.updateRoleView(state.role);
        } else if (changeKey === 'completedWeeks') {
          this.updateDrawerActive();
        }
      });
    }

    // 3. Setup Hash Router
    window.addEventListener('hashchange', () => this.handleHashRoute());

    // 4. Setup Initial Route
    const initialWeek = this.getWeekFromHash() || (window.appState ? window.appState.getState().currentWeek : 1);
    this.loadWeek(initialWeek);

    // 5. Initial Role Setup
    const currentRole = window.appState ? window.appState.getState().role : 'learner';
    this.updateRoleView(currentRole);
  }

  getWeekFromHash() {
    const hash = window.location.hash;
    const match = hash.match(/#week-?(\d+)/i);
    return match ? parseInt(match[1], 10) : null;
  }

  handleHashRoute() {
    const w = this.getWeekFromHash();
    if (w && w >= 1 && w <= 15) {
      if (window.appState) {
        window.appState.setWeek(w);
      } else {
        this.loadWeek(w);
      }
    }
  }

  async loadWeek(weekNum) {
    const num = parseInt(weekNum, 10);
    const padded = String(num).padStart(2, '0');
    const filename = 'data/weeks/week-' + padded + '.json';

    // Show loading skeleton
    const contentMount = document.getElementById('week-content-mount');
    if (contentMount) {
      contentMount.style.opacity = '0.5';
    }

    try {
      const res = await fetch(filename);
      this.currentWeekData = await res.json();
      this.renderWeekModule(this.currentWeekData);
      window.location.hash = 'week-' + padded;
    } catch (err) {
      console.error('Failed to load week data', err);
    } finally {
      if (contentMount) {
        contentMount.style.opacity = '1';
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }

  renderWeekModule(data) {
    // 1. Update Hero Header
    const heroTitle = document.getElementById('hero-week-title');
    const heroSubtitle = document.getElementById('hero-week-subtitle');
    const heroClo = document.getElementById('hero-week-clo');

    if (heroTitle) heroTitle.textContent = data.title;
    if (heroSubtitle) heroSubtitle.textContent = data.subtitle;
    if (heroClo && data.clos) {
      heroClo.textContent = data.clos.join(' | ');
    }

    // 2. Update Teacher Guide Banner
    const teacherBanner = document.getElementById('teacher-guide-content');
    if (teacherBanner && data.teacherGuide) {
      const tg = data.teacherGuide;
      teacherBanner.innerHTML = `
        <div style="display: grid; gap: 0.85rem; font-size: 0.93rem;">
          <div>
            <strong style="color: #b45309;">💡 มโนทัศน์ที่มักเข้าใจคลาดเคลื่อน (Common Misconception):</strong>
            <p style="margin: 0.2rem 0 0; color: #451a03;">${tg.misconception}</p>
          </div>
          <div>
            <strong style="color: #b45309;">❓ คำถามกระตุ้นการสืบเสาะ (Inquiry Prompts):</strong>
            <ul style="margin: 0.2rem 0 0 1.25rem; color: #451a03;">
              ${tg.inquiryQuestions.map(q => `<li>${q}</li>`).join('')}
            </ul>
          </div>
          <div style="background: #fef3c7; padding: 0.65rem 0.85rem; border-radius: 6px;">
            <strong style="color: #92400e;">🛡️ ข้อควรระวังพิเศษด้านความปลอดภัย:</strong>
            <span style="color: #78350f;"> ${tg.safetyAlert}</span>
          </div>
        </div>
      `;
    }

    // 3. Render Main Content HTML
    const contentMount = document.getElementById('week-content-mount');
    if (contentMount) {
      contentMount.innerHTML = data.contentHtml;
      this.attachLegacyTabListeners(contentMount);
    }

    // 4. Render Lab Tool (Risk Matrix on Week 12, Stats on others)
    if (window.labCalculator) {
      if (data.week === 12) {
        window.labCalculator.renderTool('risk');
      } else if ([2, 4, 6, 9, 10, 11].includes(data.week)) {
        window.labCalculator.renderTool('stats');
      } else {
        window.labCalculator.renderTool(null);
      }
    }

    
    // Auto-sync 3D Virtual Lab station with the week content
    if (window.lab3DSimulator && window.lab3DSimulator.scene) {
      const weekStationMap = {
        1: 'fire',
        2: 'cabinet',
        3: 'cabinet',
        4: 'cabinet',
        5: 'waste',
        6: 'heating',
        7: 'fire',
        8: 'audit',
        9: 'heating',
        10: 'waste',
        11: 'heating',
        12: 'audit',
        13: 'smartlab',
        14: 'smartlab',
        15: 'smartlab'
      };
      const st = weekStationMap[data.week] || 'heating';
      window.lab3DSimulator.loadStation(st);
    }

    // 5. Mount Quiz
    if (window.quizEngine && data.quiz) {
      window.quizEngine.loadQuiz(data.week, data.quiz);
    }
  }

  attachLegacyTabListeners(container) {
    const tabs = container.querySelectorAll('.tab-btn');
    const sections = container.querySelectorAll('.content-section');

    tabs.forEach(tab => {
      tab.addEventListener('click', (e) => {
        e.preventDefault();
        const targetTab = tab.getAttribute('onclick')?.match(/openTab\(event,\s*['"]([^'"]+)['"]\)/);
        const targetId = targetTab ? targetTab[1] : null;

        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        if (targetId) {
          sections.forEach(sec => {
            if (sec.id === targetId) sec.classList.add('active');
            else sec.classList.remove('active');
          });
        }

        if (window.audioSynth) window.audioSynth.playClick();
      });
    });
  }

  renderDrawer() {
    const listContainer = document.getElementById('drawer-week-list');
    if (!listContainer || !this.curriculum) return;

    let html = '';
    this.curriculum.weeks.forEach(w => {
      html += `
        <div class="week-nav-item" data-week="${w.week}" onclick="window.appController.selectWeek(${w.week})">
          <div class="week-nav-number">${w.week}</div>
          <div class="week-nav-info">
            <div class="week-nav-title">${w.title}: ${w.subtitle}</div>
            <div class="week-nav-badge">${w.clos.join(', ')}</div>
          </div>
          <span class="week-status-icon" id="drawer-status-${w.week}"></span>
        </div>
      `;
    });
    listContainer.innerHTML = html;
    this.updateDrawerActive();
  }

  updateDrawerActive() {
    const current = window.appState ? window.appState.getState().currentWeek : 1;
    const completed = window.appState ? window.appState.getState().completedWeeks : [];

    document.querySelectorAll('.week-nav-item').forEach(el => {
      const w = parseInt(el.getAttribute('data-week'), 10);
      if (w === current) el.classList.add('active');
      else el.classList.remove('active');

      const icon = document.getElementById('drawer-status-' + w);
      if (icon) {
        if (completed.includes(w)) {
          icon.textContent = '✅';
        } else {
          icon.textContent = '';
        }
      }
    });
  }

  selectWeek(weekNum) {
    if (window.audioSynth) window.audioSynth.playClick();
    if (window.appState) window.appState.setWeek(weekNum);
    this.closeDrawer();
  }

  openDrawer() {
    if (window.audioSynth) window.audioSynth.playClick();
    document.getElementById('curriculum-drawer')?.classList.add('open');
    document.getElementById('drawer-overlay')?.classList.add('open');
  }

  closeDrawer() {
    document.getElementById('curriculum-drawer')?.classList.remove('open');
    document.getElementById('drawer-overlay')?.classList.remove('open');
  }

  updateRoleView(role) {
    document.body.classList.remove('mode-learner', 'mode-teacher');
    document.body.classList.add('mode-' + role);

    document.querySelectorAll('.role-btn').forEach(btn => {
      if (btn.getAttribute('data-role') === role) btn.classList.add('active');
      else btn.classList.remove('active');
    });

    if (window.audioSynth) window.audioSynth.playModeSwitch();
  }

  toggleSound() {
    if (window.audioSynth) {
      const isMuted = window.audioSynth.toggleMute();
      const btn = document.getElementById('sound-toggle-btn');
      if (btn) {
        if (isMuted) {
          btn.innerHTML = '🔇 ปิดเสียง';
          btn.classList.add('muted');
        } else {
          btn.innerHTML = '🔊 เปิดเสียง';
          btn.classList.remove('muted');
          window.audioSynth.playClick();
        }
      }
    }
  }

  prevWeek() {
    const cur = window.appState ? window.appState.getState().currentWeek : 1;
    if (cur > 1) {
      if (window.audioSynth) window.audioSynth.playClick();
      window.appState.setWeek(cur - 1);
    }
  }

  nextWeek() {
    const cur = window.appState ? window.appState.getState().currentWeek : 1;
    if (cur < 15) {
      if (window.audioSynth) window.audioSynth.playClick();
      window.appState.setWeek(cur + 1);
    }
  }
}

window.appController = new AppController();
document.addEventListener('DOMContentLoaded', () => window.appController.init());
