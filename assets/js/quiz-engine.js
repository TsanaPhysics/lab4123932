/**
 * assets/js/quiz-engine.js
 * Formative Diagnostic Quiz Engine for B.Ed. Science Teacher Students
 */

class QuizEngine {
  constructor(mountId) {
    this.mountId = mountId;
    this.currentQuestions = [];
    this.weekNumber = 1;
    this.userAnswers = {};
  }

  loadQuiz(weekNumber, questions) {
    this.weekNumber = weekNumber;
    this.currentQuestions = questions || [];
    this.userAnswers = {};
    this.render();
  }

  render() {
    const container = document.getElementById(this.mountId);
    if (!container) return;

    if (!this.currentQuestions || this.currentQuestions.length === 0) {
      container.innerHTML = '';
      return;
    }

    const letters = ['A', 'B', 'C', 'D'];
    let html = '<div class="quiz-widget">';
    html += '<div class="quiz-header">';
    html += '<span class="quiz-tag"><span>🎯</span> แบบทดสอบวินิจฉัยความเข้าใจท้ายสัปดาห์ที่ ' + this.weekNumber + '</span>';
    html += '<span class="quiz-score-pill" id="quiz-live-score">คำถาม ' + this.currentQuestions.length + ' ข้อ</span>';
    html += '</div>';

    this.currentQuestions.forEach((q, qIndex) => {
      html += '<div class="quiz-item" data-qindex="' + qIndex + '" style="margin-bottom: 2rem;">';
      html += '<div class="quiz-question-text"><strong style="color: var(--primary);">ข้อ ' + (qIndex + 1) + ':</strong> ' + q.question + '</div>';
      html += '<div class="quiz-options-list">';
      
      q.options.forEach((opt, optIndex) => {
        html += '<button class="quiz-option-btn" onclick="window.quizEngine.handleSelect(' + qIndex + ', ' + optIndex + ')" data-option="' + optIndex + '">';
        html += '<span class="quiz-option-letter">' + letters[optIndex] + '</span>';
        html += '<span class="quiz-option-text">' + opt + '</span>';
        html += '</button>';
      });

      html += '</div>';
      html += '<div class="quiz-explanation-box" id="explanation-' + qIndex + '">';
      html += '<div class="quiz-explanation-title"><span id="result-icon-' + qIndex + '"></span> <span id="result-text-' + qIndex + '"></span></div>';
      html += '<p style="margin: 0; font-size: 0.92rem; color: var(--text-muted);"><strong>คำอธิบายเฉลย:</strong> ' + q.explanation + '</p>';
      html += '</div>';
      html += '</div>';
    });

    html += '</div>';
    container.innerHTML = html;
  }

  handleSelect(qIndex, optIndex) {
    const q = this.currentQuestions[qIndex];
    if (!q) return;
    if (this.userAnswers[qIndex] !== undefined) return;

    this.userAnswers[qIndex] = optIndex;
    const isCorrect = (optIndex === q.answerIndex);

    if (window.audioSynth) {
      if (isCorrect) window.audioSynth.playSuccess();
      else window.audioSynth.playError();
    }

    const container = document.getElementById(this.mountId);
    if (container) {
      const qEl = container.querySelector('.quiz-item[data-qindex="' + qIndex + '"]');
      if (qEl) {
        const buttons = qEl.querySelectorAll('.quiz-option-btn');
        buttons.forEach((btn, idx) => {
          btn.disabled = true;
          if (idx === q.answerIndex) {
            btn.classList.add('correct');
          } else if (idx === optIndex && !isCorrect) {
            btn.classList.add('incorrect');
          }
        });

        const expBox = document.getElementById('explanation-' + qIndex);
        const iconEl = document.getElementById('result-icon-' + qIndex);
        const textEl = document.getElementById('result-text-' + qIndex);

        if (expBox && iconEl && textEl) {
          expBox.classList.add('show');
          if (isCorrect) {
            expBox.style.background = '#dcfce7';
            expBox.style.borderColor = '#86efac';
            iconEl.textContent = '✅';
            textEl.textContent = 'ถูกต้องยอดเยี่ยม!';
            textEl.style.color = '#15803d';
          } else {
            expBox.style.background = '#fee2e2';
            expBox.style.borderColor = '#fca5a5';
            iconEl.textContent = '❌';
            textEl.textContent = 'คำตอบยังไม่ถูกต้อง';
            textEl.style.color = '#b91c1c';
          }
        }
      }
    }

    this.updateScore();
  }

  updateScore() {
    const answeredCount = Object.keys(this.userAnswers).length;
    let correctCount = 0;

    Object.keys(this.userAnswers).forEach(idx => {
      const q = this.currentQuestions[idx];
      if (q && this.userAnswers[idx] === q.answerIndex) {
        correctCount++;
      }
    });

    const scorePill = document.getElementById('quiz-live-score');
    if (scorePill) {
      scorePill.textContent = 'คะแนน: ' + correctCount + ' / ' + this.currentQuestions.length;
    }

    if (answeredCount === this.currentQuestions.length) {
      if (window.appState) {
        window.appState.saveQuizScore(this.weekNumber, correctCount, this.currentQuestions.length);
        window.appState.markWeekCompleted(this.weekNumber);
      }
    }
  }
}

window.quizEngine = new QuizEngine('quiz-mount-point');
