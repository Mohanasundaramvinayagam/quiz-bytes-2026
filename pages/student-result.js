// ───────────────────────────────────────────
//  Page: Student Result
// ───────────────────────────────────────────
const StudentResultPage = {
  render() {
    const { name, regNo, score, timeTaken } = APP_STATE.student;
    const total    = APP_STATE.activeQuestions.length || CONFIG.QUESTIONS_PER_QUIZ;
    const pct      = Math.round((score / total) * 100);
    const grade    = pct >= 90 ? 'S' : pct >= 80 ? 'A' : pct >= 70 ? 'B' : pct >= 60 ? 'C' : pct >= 50 ? 'D' : 'F';
    const emoji    = pct >= 80 ? '🎉' : pct >= 60 ? '👍' : pct >= 40 ? '💪' : '😓';
    const message  = pct >= 80 ? 'Outstanding Performance!' : pct >= 60 ? 'Good Job!' : pct >= 40 ? 'Keep Practicing!' : 'Better Luck Next Time!';

    const gradeColor = {
      S: 'var(--accent-gold)', A: 'var(--accent-green)', B: 'var(--accent-cyan)',
      C: 'var(--accent-orange)', D: 'var(--accent-purple)', F: 'var(--accent-red)'
    }[grade];

    return `
      <div class="result-page">
        <div class="card result-card" style="max-width:600px;">

          <!-- Brand -->
          <div style="text-align:center;margin-bottom:16px;">
            <img src="assets/logo.png" alt="AIXORA" style="width:60px;height:60px;border-radius:50%;margin-bottom:8px;"
                 onerror="this.style.display='none'" />
            <div style="font-family:var(--font-display);font-size:0.75rem;color:var(--text-secondary);letter-spacing:3px;">QUIZ BYTES 2026</div>
          </div>

          <div class="divider divider-center"></div>

          <!-- Result Icon + Message -->
          <div class="result-badge-wrap" style="margin:24px 0;">
            <span class="result-icon">${emoji}</span>
            <div style="font-family:var(--font-display);font-size:1.3rem;font-weight:800;color:var(--text-primary);margin-top:12px;letter-spacing:1px;">
              ${message}
            </div>
            <div class="result-name" style="margin-top:8px;">
              ${name} · <span style="color:var(--text-muted);font-size:0.85rem;">${regNo}</span>
            </div>
          </div>

          <!-- Score Display -->
          <div class="result-score-wrap">
            <div class="result-score-label">Your Score</div>
            <div class="result-score-big">
              ${score}<span class="result-total">/${total}</span>
            </div>
          </div>

          <!-- Stats Grid -->
          <div class="result-meta">
            <div class="result-meta-item">
              <div class="result-meta-val" style="color:${gradeColor};">${grade}</div>
              <div class="result-meta-key">Grade</div>
            </div>
            <div class="result-meta-item">
              <div class="result-meta-val">${pct}%</div>
              <div class="result-meta-key">Accuracy</div>
            </div>
            <div class="result-meta-item">
              <div class="result-meta-val" style="color:var(--accent-orange);">${formatTime(timeTaken)}</div>
              <div class="result-meta-key">Time Taken</div>
            </div>
          </div>

          <!-- Score Bar -->
          <div style="margin:20px 0;">
            <div style="display:flex;justify-content:space-between;font-family:var(--font-tech);font-size:0.75rem;color:var(--text-secondary);margin-bottom:8px;">
              <span>Performance</span><span>${pct}%</span>
            </div>
            <div style="height:8px;background:rgba(255,255,255,0.06);border-radius:99px;overflow:hidden;">
              <div style="height:100%;width:0%;background:linear-gradient(90deg,var(--accent-cyan),var(--accent-orange));border-radius:99px;transition:width 1.5s ease;animation:scoreBarFill 1.5s ease 0.5s forwards;" id="score-bar"></div>
            </div>
          </div>

          <style>
            @keyframes scoreBarFill { to { width: ${pct}%; } }
          </style>

          <div class="divider"></div>

          <!-- Message -->
          <div style="background:rgba(0,212,255,0.06);border:1px solid var(--border-cyan);border-radius:var(--radius-md);padding:14px 18px;margin-bottom:24px;font-size:0.88rem;color:var(--text-secondary);text-align:center;">
            ✅ Your result has been submitted and recorded. Check the leaderboard for rankings.
          </div>

          <!-- Actions -->
          <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center;">
            <button class="btn btn-primary" onclick="navigate('home')">🏠 Home</button>
          </div>

          <div style="text-align:center;margin-top:20px;font-size:0.75rem;color:var(--text-muted);">
            ${CONFIG.DEPT_NAME} · Quiz Bytes 2026
          </div>
        </div>
      </div>
    `;
  },

  init() {
    // Remove beforeunload warning
    window.onbeforeunload = null;

    // Double-check student has submitted
    if (!APP_STATE.student.submitted) {
      navigate('student-login');
    }
  }
};
