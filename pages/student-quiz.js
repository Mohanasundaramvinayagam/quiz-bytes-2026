// ───────────────────────────────────────────
//  Page: Student Quiz — Multi-Quiz Edition
//  Supports Standard Mode & Rapid Fire Mode
//  Includes Anti-Cheat Kiosk Lock
// ───────────────────────────────────────────
const StudentQuizPage = {
  _timerInterval: null,
  _timeRemaining: 0,
  _startTime:     null,
  _answers:       {},

  // Rapid Fire state
  _currentIndex:   0,
  _qTimeRemaining: 0,

  // Anti-cheat
  _visibilityHandler: null,
  _blurHandler:       null,
  _strikes:           0,
  _cheatOverlayHtml:  '',

  render() {
    const isRapid    = APP_STATE.quiz.rapidFire;
    const questions  = APP_STATE.activeQuestions;
    const total      = questions.length;
    const quizName   = APP_STATE.quiz.name || 'Quiz';

    return `
      <div class="page-wrapper" id="quiz-full-container">

        <!-- Anti-Cheat Overlay (Hidden until triggered) -->
        <div id="cheat-overlay" class="hidden" style="position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(20,0,0,0.95);z-index:9999;display:flex;align-items:center;justify-content:center;flex-direction:column;text-align:center;padding:20px;">
          <div style="font-size:5rem;margin-bottom:20px;">🚨</div>
          <div style="font-family:var(--font-display);font-size:2rem;color:var(--accent-red);margin-bottom:10px;" id="cheat-title">WARNING</div>
          <div style="color:var(--text-secondary);max-width:500px;font-size:1.1rem;margin-bottom:30px;" id="cheat-msg">
            You have violated the quiz rules by switching tabs or minimizing the window.
          </div>
          <button class="btn btn-danger hidden" id="btn-cheat-dismiss" onclick="document.getElementById('cheat-overlay').classList.add('hidden')">I Understand</button>
          <div class="spinner hidden" id="cheat-spinner" style="border-color:var(--accent-red);border-top-color:transparent;"></div>
        </div>

        <!-- Sticky Header -->
        <div class="quiz-header">
          <div class="quiz-info">
            ${logoHTML(36)}
            <div>
              <div style="font-family:var(--font-display);font-size:0.75rem;font-weight:700;color:var(--accent-cyan);letter-spacing:2px;">${quizName.toUpperCase()}${isRapid ? ' ⚡' : ''}</div>
              <div class="quiz-student-name">👤 ${APP_STATE.student.name} · ${APP_STATE.student.regNo}</div>
            </div>
          </div>

          <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;">
            ${isRapid
              ? `<div class="quiz-progress-text" id="quiz-progress-text">Question 1 of ${total}</div>`
              : `<div class="quiz-progress-text" id="quiz-progress-text">0/${total} answered</div>`
            }
            <div class="timer-wrap" id="timer-wrap">
              <span class="timer-icon">⏱️</span>
              <span class="timer-display" id="timer-display">
                ${formatTime(isRapid ? APP_STATE.quiz.timePerQuestion : APP_STATE.quiz.duration)}
              </span>
            </div>
          </div>
        </div>

        <!-- Progress Bar -->
        <div class="quiz-progress-bar">
          <div class="quiz-progress-inner" id="quiz-progress-inner" style="width:0%"></div>
        </div>

        <!-- Questions Container -->
        <div class="quiz-body" id="quiz-questions-container">
          <div style="margin-bottom:24px;">
            <div class="section-title" style="font-size:1.2rem;">${quizName}</div>
            <div class="section-sub">
              ${isRapid
                ? `<span style="color:var(--accent-orange);">⚡ RAPID FIRE MODE:</span> You have ${APP_STATE.quiz.timePerQuestion} seconds per question. It will automatically advance.`
                : `Select one answer per question. You can change answers before submitting.`
              }
            </div>
            <!-- Anti cheat warning -->
            <div style="margin-top:12px;padding:10px 14px;background:rgba(255,36,68,0.1);border:1px solid rgba(255,36,68,0.2);border-radius:4px;font-size:0.8rem;color:var(--accent-red);display:flex;align-items:center;gap:8px;">
               <span>⚠️</span> DO NOT switch tabs or minimize this window. Doing so will automatically submit your quiz.
            </div>
          </div>

          <!-- Dynamic Injection Point for Questions -->
          <div id="q-render-target"></div>

          <div style="height:100px;"></div>
        </div>

        <!-- Sticky Footer -->
        <div class="quiz-footer">
          ${isRapid ? `
             <div>
               <span class="quiz-answered-pill" id="rapid-info" style="background:rgba(255,107,0,0.15);color:var(--accent-orange);border-color:rgba(255,107,0,0.3);">
                 ⚡ Rapid Fire Active
               </span>
             </div>
          ` : `
             <div>
               <span class="quiz-answered-pill" id="answered-count-footer">0 answered</span>
               <span class="unanswered-count"   id="unanswered-count-footer"> · ${total} remaining</span>
             </div>
             <button class="btn btn-success btn-lg" id="btn-submit-quiz">✅ Submit Quiz</button>
          `}
        </div>

      </div>
    `;
  },

  _renderQuestions() {
    const target    = document.getElementById('q-render-target');
    const questions = APP_STATE.activeQuestions;
    const isRapid   = APP_STATE.quiz.rapidFire;

    if (!target) return;

    if (isRapid) {
      // Render ONLY the current question
      const q = questions[this._currentIndex];
      target.innerHTML = this._buildQuestionCardHTML(q, this._currentIndex, questions.length);

      // Restore previously clicked option if any (though rapid fire normally prevents going back, we just ensure UI reflects state)
      const ansKey = this._answers[q.id];
      if (ansKey) {
        const rad = document.querySelector(`input[name="q${q.id}"][value="${ansKey.replace(/"/g,'&quot;')}"]`);
        if (rad) rad.checked = true;
      }
    } else {
      // Render ALL questions
      target.innerHTML = questions.map((q, i) => this._buildQuestionCardHTML(q, i, questions.length)).join('');
    }
  },

  _buildQuestionCardHTML(q, index, total) {
    return `
      <div class="question-card" id="qcard-${q.id}" data-qid="${q.id}">
        <div class="question-num">
          <span class="question-num-badge">${index + 1}</span>
          Question ${index + 1} of ${total}
        </div>
        <div class="question-text">${q.q}</div>
        <div class="options-list">
          ${q.opts.map((opt, oi) => {
            const keys = ['A','B','C','D'];
            const safeOpt = opt.replace(/\\/g,'\\\\').replace(/'/g,"\\'");
            return `
              <label class="option-label" for="q${q.id}_opt${oi}">
                <input type="radio" name="q${q.id}" id="q${q.id}_opt${oi}"
                       value="${opt.replace(/"/g,'&quot;')}" data-qid="${q.id}"
                       onchange="StudentQuizPage.onAnswer(${q.id}, '${safeOpt}')" />
                <div class="option-indicator"></div>
                <span class="option-key">${keys[oi]}</span>
                <span class="option-text">${opt}</span>
              </label>
            `;
          }).join('')}
        </div>
      </div>
    `;
  },

  onAnswer(qid, value) {
    this._answers[qid] = value;
    const card = document.getElementById(`qcard-${qid}`);
    if (card) card.classList.add('answered');

    const isRapid = APP_STATE.quiz.rapidFire;

    if (isRapid) {
      // In rapid fire, selecting an answer DOES NOT auto-advance immediately,
      // it waits for the 10 seconds to finish. But we record it.
      // (Optionally, we could auto-advance on click, but instruction says "10s and passes to next")
    } else {
      this._updateProgress();
    }
  },

  _updateProgress() {
    const total    = APP_STATE.activeQuestions.length;
    const answered = Object.keys(this._answers).length;
    const pct      = total > 0 ? (answered / total) * 100 : 0;

    const bar = document.getElementById('quiz-progress-inner');
    if (bar) bar.style.width = `${pct}%`;

    const pt = document.getElementById('quiz-progress-text');
    if (pt) pt.textContent = `${answered}/${total} answered`;

    const af  = document.getElementById('answered-count-footer');
    const uf  = document.getElementById('unanswered-count-footer');
    if (af) af.textContent = `${answered} answered`;
    if (uf) {
      const rem = total - answered;
      uf.textContent  = rem > 0 ? ` · ${rem} remaining` : ' · All done! ✅';
      uf.style.color  = rem === 0 ? 'var(--accent-green)' : '';
    }
  },

  _updateRapidProgress() {
    const total = APP_STATE.activeQuestions.length;
    const pct   = ((this._currentIndex) / total) * 100;
    const bar = document.getElementById('quiz-progress-inner');
    if (bar) bar.style.width = `${pct}%`;

    const pt = document.getElementById('quiz-progress-text');
    if (pt) pt.textContent = `Question ${this._currentIndex + 1} of ${total}`;
  },

  _startTimer() {
    this._startTime = Date.now();
    const isRapid   = APP_STATE.quiz.rapidFire;

    if (isRapid) {
      this._qTimeRemaining = APP_STATE.quiz.timePerQuestion || 10;
      this._updateRapidProgress();

      this._timerInterval = setInterval(() => {
        this._qTimeRemaining--;
        this._updateTimerUI(this._qTimeRemaining);

        if (this._qTimeRemaining <= 0) {
          // Time up for this question, go to next
          this._currentIndex++;
          if (this._currentIndex >= APP_STATE.activeQuestions.length) {
            // End of rapid fire
            clearInterval(this._timerInterval);
            this._doSubmit(false, true); // true = isRapidEnd
          } else {
            // Render next question
            this._qTimeRemaining = APP_STATE.quiz.timePerQuestion || 10;
            this._renderQuestions();
            this._updateRapidProgress();
            this._updateTimerUI(this._qTimeRemaining);
          }
        }
      }, 1000);

    } else {
      // Standard timer spanning the whole duration
      this._timeRemaining = APP_STATE.quiz.duration;

      this._timerInterval = setInterval(() => {
        this._timeRemaining--;
        this._updateTimerUI(this._timeRemaining);

        if (this._timeRemaining <= 0) {
          clearInterval(this._timerInterval);
          showToast('⏰ Time is up! Auto-submitting...', 'warn');
          setTimeout(() => this._doSubmit(), 1000);
        }
      }, 1000);
    }
  },

  _updateTimerUI(secs) {
    const display   = document.getElementById('timer-display');
    const timerWrap = document.getElementById('timer-wrap');
    if (display) display.textContent = formatTime(secs);
    if (timerWrap) {
      timerWrap.classList.remove('warning', 'critical');
      const isRapid = APP_STATE.quiz.rapidFire;
      const thresCrit = isRapid ? 3 : 30;
      const thresWarn = isRapid ? 5 : 120;

      if      (secs <= thresCrit) timerWrap.classList.add('critical');
      else if (secs <= thresWarn) timerWrap.classList.add('warning');
    }
  },

  _calculateScore() {
    let score = 0;
    APP_STATE.activeQuestions.forEach(q => {
      if (this._answers[q.id] === q.ans) score++;
    });
    return score;
  },

  _submit(autoSubmit = false) {
    clearInterval(this._timerInterval);
    const total      = APP_STATE.activeQuestions.length;
    const answered   = Object.keys(this._answers).length;
    const unanswered = total - answered;

    if (!autoSubmit && unanswered > 0) {
      showModal(`
        <div class="text-center">
          <div style="font-size:3rem;margin-bottom:16px;">⚠️</div>
          <div class="section-title" style="font-size:1.1rem;">Submit with ${unanswered} unanswered?</div>
          <div class="text-sm text-muted" style="margin:12px 0 24px;">
            Unanswered questions will be marked incorrect.
          </div>
          <div style="display:flex;gap:12px;justify-content:center;">
            <button class="btn btn-success" id="modal-confirm-submit">Submit Anyway</button>
            <button class="btn btn-secondary" onclick="closeModal();StudentQuizPage._resumeTimer()">Keep Answering</button>
          </div>
        </div>
      `);
      setTimeout(() => {
        document.getElementById('modal-confirm-submit')?.addEventListener('click', () => {
          closeModal(); this._doSubmit();
        });
      }, 50);
      return;
    }
    this._doSubmit();
  },

  _resumeTimer() {
    // Only standard mode can pause/resume natively this way
    if (!APP_STATE.quiz.rapidFire && this._timeRemaining > 0) {
       // Re-init interval
       this._timerInterval = setInterval(() => {
         this._timeRemaining--;
         this._updateTimerUI(this._timeRemaining);
         if (this._timeRemaining <= 0) {
           clearInterval(this._timerInterval);
           this._doSubmit();
         }
       }, 1000);
    }
  },

  async _doSubmit(isCheat = false, isRapidEnd = false) {
    clearInterval(this._timerInterval);

    // Remove anti-cheat listeners cleanly
    this._removeAntiCheat();
    window.onbeforeunload = null;

    if (isCheat) {
       document.getElementById('cheat-overlay')?.classList.remove('hidden');
    }

    const score     = this._calculateScore();
    const elapsed   = Math.floor((Date.now() - this._startTime) / 1000);
    const timeTaken = isCheat ? APP_STATE.quiz.duration : Math.min(elapsed, APP_STATE.quiz.duration);
    const quizId    = APP_STATE.quiz.id;
    const quizName  = APP_STATE.quiz.name;

    const btn = document.getElementById('btn-submit-quiz');
    if (btn) { btn.disabled = true; btn.textContent = '⏳ Submitting...'; }

    APP_STATE.student.score     = score;
    APP_STATE.student.timeTaken = timeTaken;
    APP_STATE.student.submitted = true;

    // Mark submitted for this specific quiz tracking
    QuizManager.markSubmitted(quizId, APP_STATE.student.regNo);

    // Ensure state displays correctly if rapid
    if (isRapidEnd) {
      const bar = document.getElementById('quiz-progress-inner');
      if (bar) bar.style.width = '100%';
    }

    try {
      await SheetsDB.submitResult(
        APP_STATE.student.name,
        APP_STATE.student.regNo,
        score,
        timeTaken,
        quizId,
        quizName,
      );
    } catch (err) {
      console.error('[Quiz] Submission error:', err);
    }

    // Delay slight redirect if cheat overlay is shown
    setTimeout(() => {
      document.getElementById('cheat-overlay')?.classList.add('hidden');
      navigate('student-result');
    }, isCheat ? 2500 : 0);
  },

  _setupAntiCheat() {
    this._visibilityHandler = () => {
      if (document.hidden || document.visibilityState === 'hidden') {
        this._triggerCheatDetection();
      }
    };

    this._blurHandler = () => {
       this._triggerCheatDetection();
    };

    document.addEventListener('visibilitychange', this._visibilityHandler);
    window.addEventListener('blur', this._blurHandler);

    // Prevent right click / text selection / copy paste via CSS mostly, but add some JS rules
    document.addEventListener('contextmenu', e => e.preventDefault());
  },

  _triggerCheatDetection() {
    if (this._answers === null || APP_STATE.student.submitted) return; // already done

    this._strikes++;
    const overlay = document.getElementById('cheat-overlay');
    const title   = document.getElementById('cheat-title');
    const msg     = document.getElementById('cheat-msg');
    const btn     = document.getElementById('btn-cheat-dismiss');
    const spin    = document.getElementById('cheat-spinner');
    
    if (!overlay) return;

    overlay.classList.remove('hidden');

    if (this._strikes === 1) {
      title.textContent = 'FIRST WARNING';
      title.style.color = 'var(--accent-orange)';
      msg.innerHTML = `You switched tabs or lost window focus. This is a strict examination environment. <strong>One more warning and you will be disqualified.</strong>`;
      btn.classList.remove('hidden');
      spin.classList.add('hidden');
      // Briefly pause timer behind the scenes (optional, keeping it running is harsher)
    } else if (this._strikes === 2) {
      title.textContent = 'FINAL WARNING';
      title.style.color = 'var(--accent-red)';
      msg.innerHTML = `You have switched tabs again. <strong>This is your FINAL WARNING.</strong> If you switch tabs one more time, your quiz will be instantly terminated with a zero score.`;
      btn.classList.remove('hidden');
      spin.classList.add('hidden');
    } else {
      title.textContent = 'QUIZ TERMINATED';
      title.style.color = 'var(--accent-red)';
      msg.innerHTML = `You have violated the strict exam conditions a 3rd time. Your quiz session has been terminated and auto-submitted.`;
      btn.classList.add('hidden');
      spin.classList.remove('hidden');
      // Wait a moment for them to read it, then submit
      setTimeout(() => this._doSubmit(true), 2500);
    }
  },

  _removeAntiCheat() {
    if (this._visibilityHandler) document.removeEventListener('visibilitychange', this._visibilityHandler);
    if (this._blurHandler) window.removeEventListener('blur', this._blurHandler);
  },

  // Attempt to enter fullscreen
  _requestFullscreen() {
    const el = document.documentElement;
    if (el.requestFullscreen) {
       el.requestFullscreen().catch(err => { console.warn('Fullscreen denied by browser.'); });
    } else if (el.webkitRequestFullscreen) {
       el.webkitRequestFullscreen().catch(err => { console.warn('Fullscreen denied by browser.'); });
    }
  },

  init() {
    this._answers       = {};
    this._currentIndex  = 0;
    this._strikes       = 0;

    // Lock session (prevent refresh cheating)
    QuizManager.lockSession(APP_STATE.quiz.id, APP_STATE.student.regNo);

    // Anti-cheat initialization
    this._requestFullscreen();
    this._setupAntiCheat();

    window.onbeforeunload = () => 'Are you sure? Your progress will be lost and it will count as submitted.';

    this._renderQuestions();
    this._startTimer();

    document.getElementById('btn-submit-quiz')?.addEventListener('click', () => {
      clearInterval(this._timerInterval);
      this._submit(false);
    });
  }
};
