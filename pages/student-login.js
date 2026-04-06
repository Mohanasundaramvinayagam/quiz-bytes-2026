// ───────────────────────────────────────────
//  Page: Student Login — Multi-Quiz Edition
// ───────────────────────────────────────────
const StudentLoginPage = {
  render() {
    const active = QuizManager.getActive();

    return `
      <div class="auth-page">
        <div class="auth-card auth-card-orange">
          <button class="auth-back" onclick="navigate('home')">← Back</button>

          <div class="auth-logo-wrap">
            <img src="assets/logo.png" alt="AIXORA" class="auth-logo"
                 onerror="this.outerHTML='<div class=\\'auth-logo-fallback\\'>AX</div>'" />
            <div class="auth-title"
                 style="background:linear-gradient(90deg,var(--accent-orange),var(--accent-gold));-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;">
              STUDENT LOGIN
            </div>
            <div class="auth-subtitle">Quiz Bytes 2026</div>
          </div>

          ${!active ? `
            <div class="card card-orange" style="padding:16px 20px;margin-bottom:20px;text-align:center;">
              <div style="font-size:1.8rem;margin-bottom:6px;">⏳</div>
              <div style="font-family:var(--font-display);font-size:0.85rem;color:var(--accent-orange);letter-spacing:1px;">
                NO QUIZ ACTIVE
              </div>
              <div class="text-sm text-muted" style="margin-top:6px;">
                Please wait for your instructor to start a quiz.
              </div>
            </div>
          ` : `
            <div style="background:rgba(0,255,136,0.08);border:1px solid rgba(0,255,136,0.3);border-radius:var(--radius-md);padding:14px 18px;margin-bottom:20px;text-align:center;">
              <div class="badge badge-green" style="font-size:0.85rem;padding:6px 16px;">
                <span class="dot dot-pulse"></span>
                ${active.name} is LIVE
              </div>
              <div class="text-sm text-muted" style="margin-top:8px;">
                ⏱️ Duration: ${formatTime(active.duration)} &nbsp;·&nbsp; ❓ ${active.questionsPerQuiz} questions
              </div>
            </div>
          `}

          <div class="divider"></div>

          <form id="student-login-form" autocomplete="off">
            <div class="form-group">
              <label class="form-label" for="student-name">👤 Full Name</label>
              <input class="form-input" type="text" id="student-name"
                     placeholder="Enter your full name" required
                     ${!active ? 'disabled' : ''} />
            </div>
            <div class="form-group">
              <label class="form-label" for="student-regno">🪪 Register Number</label>
              <input class="form-input" type="text" id="student-regno"
                     placeholder="e.g. 22AD001" required
                     style="text-transform:uppercase;"
                     ${!active ? 'disabled' : ''} />
            </div>

            <div id="student-login-error" class="text-red text-sm mt-2 mb-2 hidden"></div>

            <button type="submit" class="btn btn-orange btn-full btn-lg mt-4"
                    id="btn-student-submit"
                    ${!active ? 'disabled' : ''}>
              🚀 Start ${active ? active.name : 'Quiz'}
            </button>
          </form>

          <div class="text-center mt-4">
            <span class="text-sm text-muted">
              You can submit only <strong style="color:var(--accent-orange);">once per quiz</strong>.
            </span>
          </div>
        </div>
      </div>
    `;
  },

  init() {
    const form = document.getElementById('student-login-form');
    if (!form) return;

    // Auto-uppercase register number
    document.getElementById('student-regno')?.addEventListener('input', function () {
      this.value = this.value.toUpperCase();
    });

    form.addEventListener('submit', e => {
      e.preventDefault();

      const active = QuizManager.getActive();
      if (!active) { showToast('No quiz is active. Please wait.', 'warn'); return; }

      const name  = document.getElementById('student-name').value.trim();
      const regNo = document.getElementById('student-regno').value.trim().toUpperCase();
      const errEl = document.getElementById('student-login-error');

      if (!name)  { errEl.textContent = '❌ Please enter your name.';           errEl.classList.remove('hidden'); return; }
      if (!regNo) { errEl.textContent = '❌ Please enter your register number.'; errEl.classList.remove('hidden'); return; }

      // Check if already submitted THIS quiz
      if (QuizManager.hasSubmitted(active.id, regNo)) {
        errEl.innerHTML = `❌ You have already submitted <strong>${active.name}</strong>. Only one attempt allowed.`;
        errEl.classList.remove('hidden');
        showToast('Already submitted this quiz!', 'error');
        return;
      }

      // Check if session locked (they tried to refresh or navigate away mid-quiz)
      if (QuizManager.isSessionLocked(active.id, regNo)) {
        errEl.innerHTML = `❌ Session locked. You have an incomplete or abandoned attempt for <strong>${active.name}</strong>.`;
        errEl.classList.remove('hidden');
        showToast('Session is locked!', 'error');
        return;
      }

      // Set student state
      APP_STATE.student.name      = name;
      APP_STATE.student.regNo     = regNo;
      APP_STATE.student.submitted = false;
      APP_STATE.quiz.id           = active.id;
      APP_STATE.quiz.name         = active.name;
      APP_STATE.quiz.duration     = active.duration;
      APP_STATE.quiz.rapidFire    = active.rapidFire;
      APP_STATE.quiz.timePerQuestion = active.timePerQuestion;

      // Prepare questions for this student
      APP_STATE.activeQuestions = QuizManager.getQuestionsForStudent(active.id);

      const btn = document.getElementById('btn-student-submit');
      if (btn) { btn.textContent = '⏳ Loading...'; btn.disabled = true; }

      setTimeout(() => navigate('student-quiz'), 400);
    });

    document.getElementById('student-name')?.focus();
  }
};
