// ───────────────────────────────────────────
//  Page: Home / Landing
//  Admin button is HIDDEN.
//  Secret access: click the logo 5 times within 3 seconds.
// ───────────────────────────────────────────
const HomePage = {
  render() {
    const active = QuizManager.getActive();
    const all    = QuizManager.getAll();

    return `
      <div class="home-page">
        <div class="home-eyebrow">⚡ Welcome to</div>

        <!-- Logo: click 5× rapidly to unlock admin -->
        <img src="assets/logo.png" alt="AIXORA Logo" class="home-logo"
             id="home-logo-secret"
             title="AIXORA — Dept. of AI &amp; Data Science"
             onerror="this.outerHTML='<div class=\\'home-logo-fallback\\'  id=\\'home-logo-secret\\'>AX</div>'" />

        <h1 class="home-title">QUIZ BYTES</h1>
        <div class="home-year">2026</div>

        <p class="home-tagline">
          The ultimate AI &amp; Data Science quiz battle — test your knowledge, beat the clock, claim the crown.
        </p>
        <div class="home-dept">🐉 ${CONFIG.DEPT_NAME}</div>

        <!-- Only Student Login is visible -->
        <div class="home-cta-row">
          <button class="btn btn-lg home-cta-student" onclick="navigate('student-login')" id="btn-student-login">
            🎓 Enter Quiz
          </button>
        </div>

        <!-- Active Quiz Badge -->
        ${active ? `
          <div style="margin-top:28px;">
            <span class="badge badge-green" style="font-size:0.85rem;padding:8px 20px;">
              <span class="dot dot-pulse"></span>
              ${active.name} is LIVE · ${formatTime(active.duration)}
            </span>
          </div>
        ` : `
          <div style="margin-top:28px;">
            <span class="badge badge-red" style="font-size:0.85rem;padding:8px 20px;">
              <span class="dot"></span>
              No Quiz Active
            </span>
          </div>
        `}

        <!-- Stats -->
        <div class="home-stats">
          <div class="home-stat">
            <div class="home-stat-value">${all.length}</div>
            <div class="home-stat-label">Quizzes</div>
          </div>
          <div class="home-stat">
            <div class="home-stat-value">${CONFIG.QUESTIONS_PER_QUIZ}</div>
            <div class="home-stat-label">Qs Per Quiz</div>
          </div>
          <div class="home-stat">
            <div class="home-stat-value home-stat-status" id="hs-status"
                 style="color:var(--accent-${active ? 'green' : 'red'});">
              ${active ? 'LIVE' : 'CLOSED'}
            </div>
            <div class="home-stat-label">Status</div>
          </div>
          <div class="home-stat">
            <div class="home-stat-value">${active ? formatTime(active.duration) : '—'}</div>
            <div class="home-stat-label">Duration</div>
          </div>
        </div>

        <!-- Hidden hint (invisible text, just for admin to know) -->
        <div id="admin-secret-hint" class="hidden"
             style="margin-top:20px;font-size:0.75rem;color:var(--text-muted);letter-spacing:1px;">
          🔓 Admin mode unlocked — navigating...
        </div>
      </div>
    `;
  },

  init() {
    /* ── Secret admin access: click logo 5× within 3 seconds ── */
    let clickCount  = 0;
    let resetTimer  = null;

    const logoEl = document.getElementById('home-logo-secret');
    if (logoEl) {
      logoEl.style.cursor = 'pointer';
      logoEl.addEventListener('click', () => {
        clickCount++;
        clearTimeout(resetTimer);

        if (clickCount >= 5) {
          clickCount = 0;
          const hint = document.getElementById('admin-secret-hint');
          if (hint) hint.classList.remove('hidden');
          showToast('🔒 Admin access granted', 'info', 1500);
          setTimeout(() => navigate('admin-login'), 800);
          return;
        }

        // Visual feedback on each click (subtle glow pulse)
        logoEl.style.filter = `drop-shadow(0 0 ${clickCount * 12}px rgba(157,0,255,${0.4 + clickCount * 0.12}))`;
        setTimeout(() => {
          if (logoEl)
            logoEl.style.filter = 'drop-shadow(0 0 40px rgba(157,0,255,0.7)) drop-shadow(0 0 80px rgba(0,212,255,0.3))';
        }, 300);

        resetTimer = setTimeout(() => { clickCount = 0; }, 3000);
      });
    }
  }
};
