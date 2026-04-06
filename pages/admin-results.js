// ───────────────────────────────────────────
//  Page: Admin Results — Multi-Quiz Edition
// ───────────────────────────────────────────
const AdminResultsPage = {
  _timer:         null,
  _results:       [],
  _selectedQuizId: null,

  render() {
    const quizzes = QuizManager.getAll();

    return `
      <div class="page-wrapper">
        ${topbarHTML(`
          <button class="btn btn-secondary btn-sm" id="btn-back-dashboard">← Dashboard</button>
          <button class="btn btn-primary   btn-sm" id="btn-refresh-results">🔄 Refresh</button>
          <button class="btn btn-danger    btn-sm" id="btn-admin-logout-r">⏻ Logout</button>
        `, 'Results & Leaderboard')}

        <div class="dashboard-main">
          <div class="container">

            <!-- Quiz Selector -->
            <div style="margin-bottom:28px;">
              <div class="section-title">🏆 Results</div>
              <div class="section-sub">Select a quiz to view its leaderboard and submissions</div>

              <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px;" id="results-quiz-tabs">
                ${quizzes.map(q => `
                  <button class="tab-btn results-quiz-tab" data-qid="${q.id}" id="rtab-${q.id}">
                    ${q.active ? '🟢 ' : ''}${q.name}
                  </button>
                `).join('')}
              </div>
            </div>

            <!-- Auto-refresh badge -->
            <div style="display:flex;justify-content:flex-end;margin-bottom:16px;">
              <div class="badge badge-cyan">
                <span class="dot dot-pulse"></span>Auto-refresh <span id="refresh-countdown">30</span>s
              </div>
            </div>

            <!-- Loading -->
            <div id="results-loading" class="text-center" style="padding:40px 0;">
              <div class="spinner"></div>
              <div class="text-muted text-sm">Select a quiz to load results</div>
            </div>

            <!-- Content -->
            <div id="results-content" class="hidden">

              <!-- Podium -->
              <div id="podium-container" class="hidden" style="margin-bottom:40px;"></div>

              <!-- Top 10 Table -->
              <div class="card" style="margin-bottom:32px;padding:0;overflow:hidden;">
                <div style="padding:16px 24px;border-bottom:1px solid var(--border-cyan);display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
                  <span class="badge badge-gold">🥇 Top ${CONFIG.TOP_N_LEADERBOARD}</span>
                  <span id="results-quiz-label" class="text-sm text-muted"></span>
                </div>
                <div class="leaderboard-wrap">
                  <table class="leaderboard-table">
                    <thead>
                      <tr>
                        <th style="text-align:center;">Rank</th>
                        <th>Name</th><th>Register No</th><th>Score</th><th>Time Taken</th>
                      </tr>
                    </thead>
                    <tbody id="leaderboard-tbody"></tbody>
                  </table>
                </div>
              </div>

              <!-- All Results -->
              <div class="card" style="padding:0;overflow:hidden;">
                <div style="padding:16px 24px;border-bottom:1px solid var(--border-cyan);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
                  <div>
                    <div style="font-family:var(--font-display);font-size:0.9rem;font-weight:700;letter-spacing:1px;">📋 All Participants</div>
                    <div class="text-sm text-muted">Total: <span id="total-count" class="text-cyan">0</span></div>
                  </div>
                  <button class="btn btn-secondary btn-sm" id="btn-export-csv">⬇️ Export CSV</button>
                </div>
                <div class="leaderboard-wrap">
                  <table class="leaderboard-table">
                    <thead>
                      <tr>
                        <th style="text-align:center;">#</th>
                        <th>Name</th><th>Register No</th><th>Score</th><th>Time</th><th>Submitted</th>
                      </tr>
                    </thead>
                    <tbody id="all-results-tbody"></tbody>
                  </table>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    `;
  },

  _sortResults(results) {
    return [...results].sort((a, b) =>
      b.score !== a.score ? b.score - a.score : a.timeTaken - b.timeTaken
    );
  },

  _podiumHTML(top3) {
    const initials = name => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    const medals = ['🥇','🥈','🥉'];
    const classes = ['podium-1','podium-2','podium-3'];
    const order   = [1, 0, 2];
    const items   = order.map(i => {
      if (!top3[i]) return '<div class="podium-item"></div>';
      const p = top3[i];
      return `
        <div class="podium-item ${classes[i]}">
          <div class="podium-avatar">${initials(p.name)}</div>
          <div class="podium-name">${p.name}</div>
          <div class="podium-score">${p.score} pts</div>
          <div class="podium-block">${medals[i]}</div>
        </div>`;
    });
    return `<div class="podium">${items.join('')}</div>`;
  },

  async loadResults(quizId) {
    this._selectedQuizId = quizId;
    const quiz = QuizManager.getById(quizId);

    const loading = document.getElementById('results-loading');
    const content = document.getElementById('results-content');
    if (loading) { loading.classList.remove('hidden'); loading.innerHTML = '<div class="spinner"></div><div class="text-muted text-sm">Loading...</div>'; }
    if (content) content.classList.add('hidden');

    const results = await SheetsDB.fetchResults(quizId);
    const sorted  = this._sortResults(results);
    const top10   = sorted.slice(0, CONFIG.TOP_N_LEADERBOARD);

    if (loading) loading.classList.add('hidden');
    if (content) content.classList.remove('hidden');

    // Update quiz label
    const label = document.getElementById('results-quiz-label');
    if (label && quiz) label.textContent = `${quiz.name} · Sorted by Score ↑ then Time ↓`;

    // Podium
    const podCont = document.getElementById('podium-container');
    if (podCont) {
      if (sorted.length >= 1) { podCont.innerHTML = this._podiumHTML(sorted.slice(0, 3)); podCont.classList.remove('hidden'); }
      else                    { podCont.classList.add('hidden'); }
    }

    // Leaderboard
    const lbTbody = document.getElementById('leaderboard-tbody');
    if (lbTbody) {
      lbTbody.innerHTML = top10.length === 0
        ? `<tr><td colspan="5" class="text-center" style="padding:32px;color:var(--text-muted);">No results yet.</td></tr>`
        : top10.map((r, i) => {
            const rank = i + 1;
            const medals = ['🥇','🥈','🥉'];
            const rowCls = rank <= 3 ? `top-${rank}` : '';
            return `
              <tr class="${rowCls}">
                <td class="rank-cell">
                  ${rank <= 3
                    ? `<span class="rank-medal">${medals[rank-1]}</span>`
                    : `<span style="color:var(--text-muted);font-size:0.85rem;">#${rank}</span>`}
                </td>
                <td class="name-cell">${r.name}</td>
                <td style="font-family:var(--font-tech);font-size:0.88rem;color:var(--text-secondary);">${r.regNo}</td>
                <td class="score-cell">${r.score}</td>
                <td class="time-cell">${formatTime(r.timeTaken)} <span style="font-size:0.75rem;color:var(--text-muted);">(${r.timeTaken}s)</span></td>
              </tr>`;
          }).join('');
    }

    // All results
    const allTbody = document.getElementById('all-results-tbody');
    const totalEl  = document.getElementById('total-count');
    if (totalEl) totalEl.textContent = results.length;
    if (allTbody) {
      allTbody.innerHTML = results.length === 0
        ? `<tr><td colspan="6" class="text-center" style="padding:32px;color:var(--text-muted);">No submissions yet.</td></tr>`
        : results.map((r, i) => `
            <tr>
              <td style="text-align:center;color:var(--text-secondary);font-size:0.85rem;">${i+1}</td>
              <td class="name-cell">${r.name}</td>
              <td style="font-family:var(--font-tech);font-size:0.88rem;color:var(--text-secondary);">${r.regNo}</td>
              <td class="score-cell">${r.score}</td>
              <td class="time-cell">${formatTime(r.timeTaken)}</td>
              <td style="font-size:0.78rem;color:var(--text-muted);">${r.timestamp ? new Date(r.timestamp).toLocaleString() : '—'}</td>
            </tr>`).join('');
    }

    this._results = results;
  },

  _startAutoRefresh() {
    let countdown = 30;
    this._timer = setInterval(() => {
      countdown--;
      const el = document.getElementById('refresh-countdown');
      if (el) el.textContent = countdown;
      if (countdown <= 0) {
        countdown = 30;
        if (this._selectedQuizId) this.loadResults(this._selectedQuizId);
      }
    }, 1000);
  },

  _exportCSV() {
    const sorted = this._sortResults(this._results || []);
    const quiz   = QuizManager.getById(this._selectedQuizId);
    if (sorted.length === 0) { showToast('No data to export', 'warn'); return; }
    const rows = [
      ['Rank','Name','Register No','Score','Time Taken (s)','Submitted At'],
      ...sorted.map((r, i) => [i+1, r.name, r.regNo, r.score, r.timeTaken, r.timestamp || '']),
    ];
    const csv  = rows.map(r => r.map(c => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url;
    a.download = `${quiz ? quiz.name.replace(/\s+/g,'_') : 'quiz'}_results.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('CSV exported!', 'success');
  },

  init() {
    this._results = [];

    // Quiz tab buttons
    document.querySelectorAll('.results-quiz-tab').forEach(btn => {
      btn.addEventListener('click', function () {
        document.querySelectorAll('.results-quiz-tab').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        AdminResultsPage.loadResults(parseInt(this.dataset.qid));
      });
    });

    // Auto-select first quiz
    const quizzes = QuizManager.getAll();
    if (quizzes.length > 0) {
      setTimeout(() => {
        const firstTab = document.getElementById(`rtab-${quizzes[0].id}`);
        if (firstTab) { firstTab.classList.add('active'); this.loadResults(quizzes[0].id); }
      }, 100);
    }

    this._startAutoRefresh();

    document.getElementById('btn-back-dashboard')?.addEventListener('click', () => {
      clearInterval(this._timer);
      navigate('admin-dashboard');
    });
    document.getElementById('btn-refresh-results')?.addEventListener('click', () => {
      if (this._selectedQuizId) this.loadResults(this._selectedQuizId);
    });
    document.getElementById('btn-export-csv')?.addEventListener('click', () => this._exportCSV());
    document.getElementById('btn-admin-logout-r')?.addEventListener('click', () => {
      clearInterval(this._timer);
      APP_STATE.admin.loggedIn = false;
      navigate('home');
    });
  }
};
