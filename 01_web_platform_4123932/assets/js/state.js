/**
 * assets/js/state.js
 * Central Reactive Application State & Persistence
 */

class AppStateManager {
  constructor() {
    this.STORAGE_KEY = 'rbru_sci_lab_state_v1';
    this.subscribers = [];
    this.state = this.loadState();
  }

  loadState() {
    const defaults = {
      currentWeek: 1,
      role: 'learner', // 'learner' | 'teacher'
      soundEnabled: true,
      completedWeeks: [],
      quizScores: {},
      notes: {}
    };

    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      return saved ? { ...defaults, ...JSON.parse(saved) } : defaults;
    } catch (e) {
      console.warn('LocalStorage not available, using in-memory state', e);
      return defaults;
    }
  }

  saveState() {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.state));
    } catch (e) {
      console.warn('Could not save state to LocalStorage', e);
    }
  }

  getState() {
    return this.state;
  }

  subscribe(callback) {
    this.subscribers.push(callback);
    return () => {
      this.subscribers = this.subscribers.filter(cb => cb !== callback);
    };
  }

  notify(changeKey) {
    this.subscribers.forEach(cb => cb(this.state, changeKey));
  }

  setWeek(weekNum) {
    const num = parseInt(weekNum, 10);
    if (num >= 1 && num <= 15 && this.state.currentWeek !== num) {
      this.state.currentWeek = num;
      this.saveState();
      this.notify('currentWeek');
    }
  }

  setRole(role) {
    if ((role === 'learner' || role === 'teacher') && this.state.role !== role) {
      this.state.role = role;
      this.saveState();
      this.notify('role');
    }
  }

  markWeekCompleted(weekNum) {
    const num = parseInt(weekNum, 10);
    if (!this.state.completedWeeks.includes(num)) {
      this.state.completedWeeks.push(num);
      this.saveState();
      this.notify('completedWeeks');
    }
  }

  saveQuizScore(weekNum, score, total) {
    this.state.quizScores[weekNum] = { score, total, timestamp: Date.now() };
    this.saveState();
    this.notify('quizScores');
  }
}

window.appState = new AppStateManager();
