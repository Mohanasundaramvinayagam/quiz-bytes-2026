// ───────────────────────────────────────────
//  Page: Rapid Fire Projector View
//  (Admin Stage Presentation Mode)
// ───────────────────────────────────────────
const ProjectorRapidPage = {
  _quizId: null,
  _questions: [],
  _currentIndex: 0,
  _timeRemaining: 0,
  _timerInterval: null,
  _isPaused: true,
  _isCompleted: false,

  render(params) {
    this._quizId = parseInt(params.id) || null;
    const quiz = QuizManager.getById(this._quizId);
    
    if (!quiz) {
      return `<div style="text-align:center;padding:100px;color:red;font-size:2rem;">Quiz Not Found</div>`;
    }

    return `
      <div id="projector-container" class="projector-mode">
        
        <!-- Background Overlay -->
        <div class="projector-bg"></div>

        <!-- Header -->
        <div class="projector-header">
          <div class="projector-brand">
            ${logoHTML(48)}
            <div style="font-family:var(--font-display);font-size:1.5rem;font-weight:700;letter-spacing:4px;color:var(--text-primary);margin-left:16px;">
              QUIZ BYTES 2026
            </div>
          </div>
          <div class="projector-badge">
            ⚡ RAPID FIRE ROUND
          </div>
        </div>

        <!-- Main Display Area -->
        <div id="projector-main" class="projector-main">
          
          <!-- Start Screen -->
          <div id="proj-start-screen" class="proj-screen active-screen">
            <h1 class="proj-gigantic-title">${quiz.name}</h1>
            <div class="proj-subtitle">Get ready. ${quiz.timePerQuestion} seconds per question.</div>
            <div class="text-sm text-muted mt-4">Admin: Use the remote control below to begin.</div>
          </div>

          <!-- Question Screen -->
          <div id="proj-question-screen" class="proj-screen">
            <div class="proj-q-number" id="proj-q-idx">Question 1</div>
            <div class="proj-q-text" id="proj-q-text">Loading question text...</div>
            <div class="proj-timer" id="proj-timer">${quiz.timePerQuestion}</div>
          </div>

          <!-- End Screen -->
          <div id="proj-end-screen" class="proj-screen">
            <h1 class="proj-gigantic-title" style="color:var(--accent-green);">ROUND COMPLETED</h1>
            <div class="proj-subtitle">Excellent work.</div>
            <div class="text-sm text-muted mt-4">Admin: You may exit projector mode now.</div>
          </div>

        </div>

        <!-- Admin Remote Control (Hidden subtly at bottom until hover) -->
        <div class="projector-remote">
          <div style="font-size:0.75rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:2px;margin-bottom:8px;">Admin Remote</div>
          <div style="display:flex;gap:12px;justify-content:center;">
            <button class="btn btn-success" id="btn-proj-play" style="font-size:1.2rem;padding:8px 24px;">▶️ START ROUND</button>
            <button class="btn btn-primary" id="btn-proj-fullscreen" style="font-size:1.2rem;padding:8px 24px;">📺 FULLSCREEN</button>
            <button class="btn btn-danger" id="btn-proj-exit" style="font-size:1.2rem;padding:8px 24px;" onclick="navigate('admin-dashboard')">⏏️ EXIT</button>
          </div>
        </div>

      </div>
    `;
  },

  _updateUI() {
    const quiz = QuizManager.getById(this._quizId);
    
    // Switch screens
    document.querySelectorAll('.proj-screen').forEach(el => el.classList.remove('active-screen'));
    
    if (this._isCompleted) {
      document.getElementById('proj-end-screen')?.classList.add('active-screen');
      document.getElementById('btn-proj-play').innerHTML = '🔄 RESTART ROUND';
      document.getElementById('btn-proj-play').className = 'btn btn-secondary';
    } else if (this._currentIndex === -1) {
      document.getElementById('proj-start-screen')?.classList.add('active-screen');
      document.getElementById('btn-proj-play').innerHTML = '▶️ START ROUND';
      document.getElementById('btn-proj-play').className = 'btn btn-success';
    } else {
      document.getElementById('proj-question-screen')?.classList.add('active-screen');
      document.getElementById('btn-proj-play').innerHTML = this._isPaused ? '▶️ RESUME' : '⏸️ PAUSE';
      document.getElementById('btn-proj-play').className = this._isPaused ? 'btn btn-success' : 'btn btn-orange';
      
      // Update text
      const q = this._questions[this._currentIndex];
      const idxEl = document.getElementById('proj-q-idx');
      const textEl = document.getElementById('proj-q-text');
      const timerEl = document.getElementById('proj-timer');
      
      if (idxEl) idxEl.innerHTML = `Question <span style="color:var(--accent-cyan);">${this._currentIndex + 1}</span> of ${this._questions.length}`;
      if (textEl) {
        textEl.textContent = q.q;
        // Reset slide-in animation
        textEl.style.animation = 'none';
        textEl.offsetHeight; // trigger reflow
        textEl.style.animation = 'slideUpFadeIn 0.6s cubic-bezier(0.2, 0.8, 0.2, 1) forwards';
      }
      if (timerEl) {
        timerEl.textContent = this._timeRemaining;
        timerEl.classList.remove('timer-danger');
        if (this._timeRemaining <= 3) timerEl.classList.add('timer-danger');
      }
    }
  },

  _startTimer() {
    if (this._timerInterval) clearInterval(this._timerInterval);
    const quiz = QuizManager.getById(this._quizId);

    this._timerInterval = setInterval(() => {
      this._timeRemaining--;
      
      const timerEl = document.getElementById('proj-timer');
      if (timerEl) {
        timerEl.textContent = this._timeRemaining;
        
        // Warning effect
        if (this._timeRemaining === 3) timerEl.classList.add('timer-danger');
        
        // Warning Beeps! (3, 2, 1)
        if (this._timeRemaining <= 3 && this._timeRemaining > 0) {
          playBeep('normal');
          
          // Pulse text
          timerEl.style.transform = 'scale(1.2)';
          setTimeout(() => { timerEl.style.transform = 'scale(1)'; }, 200);
        }
      }

      if (this._timeRemaining <= 0) {
        // End of question beep
        playBeep('end');
        clearInterval(this._timerInterval);
        
        // Auto pass to next
        setTimeout(() => this._advanceQuestion(), 500); // slight delay for dramatic effect
      }
    }, 1000);
  },

  _advanceQuestion() {
    this._currentIndex++;
    if (this._currentIndex >= this._questions.length) {
      this._isCompleted = true;
      this._isPaused = true;
      this._currentIndex = -1;
      // Fireworks logic could go here
    } else {
      const quiz = QuizManager.getById(this._quizId);
      this._timeRemaining = quiz.timePerQuestion || 10;
      this._startTimer();
    }
    this._updateUI();
  },

  _togglePlay() {
    const quiz = QuizManager.getById(this._quizId);
    
    // If it was completed, restart
    if (this._isCompleted) {
      this._isCompleted = false;
      this._isPaused = false;
      this._currentIndex = 0;
      this._timeRemaining = quiz.timePerQuestion || 10;
      this._startTimer();
      this._updateUI();
      return;
    }

    // Toggle pause/play
    this._isPaused = !this._isPaused;
    
    if (this._isPaused) {
      clearInterval(this._timerInterval);
    } else {
      // If we are just starting from screen 0
      if (this._currentIndex === -1) {
        this._currentIndex = 0;
        this._timeRemaining = quiz.timePerQuestion || 10;
      }
      this._startTimer();
      
      // Initialize audio context on first click
      if (audioCtx.state === 'suspended') audioCtx.resume();
    }
    this._updateUI();
  },

  init(params) {
    this._quizId = parseInt(params.id) || null;
    const quiz = QuizManager.getById(this._quizId);
    if (!quiz) return;

    // Load questions but we don't shuffle for projector, we just use the raw array, 
    // or we can shuffle. Usually for projectors, you just play the array to the crowd.
    // Let's use the exact order they arranged in dash.
    this._questions = quiz.questions;
    
    this._currentIndex = -1;
    this._isPaused = true;
    this._isCompleted = false;
    this._timeRemaining = quiz.timePerQuestion || 10;

    const playBtn = document.getElementById('btn-proj-play');
    if (playBtn) playBtn.addEventListener('click', () => this._togglePlay());

    const fsBtn = document.getElementById('btn-proj-fullscreen');
    if (fsBtn) {
      fsBtn.addEventListener('click', () => {
        const el = document.documentElement;
        if (!document.fullscreenElement) {
          if (el.requestFullscreen) el.requestFullscreen();
          fsBtn.innerHTML = '🗗 EXIT FULLSCREEN';
        } else {
          if (document.exitFullscreen) document.exitFullscreen();
          fsBtn.innerHTML = '📺 FULLSCREEN';
        }
      });
    }

    this._updateUI();
  }
};
