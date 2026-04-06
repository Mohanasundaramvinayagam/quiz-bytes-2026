// ───────────────────────────────────────────
//  Page: Admin Dashboard — Multi-Quiz Edition
// ───────────────────────────────────────────
const AdminDashboardPage = {
  _selectedQuizId: null,  // which quiz is being managed
  _editingQId:     null,  // question being edited

  render() {
    const quizzes   = QuizManager.getAll();
    const activeQ   = QuizManager.getActive();

    return `
      <div class="page-wrapper">
        ${topbarHTML(`
          <span class="badge badge-${activeQ ? 'green' : 'red'}">
            <span class="dot ${activeQ ? 'dot-pulse' : ''}"></span>
            ${activeQ ? activeQ.name + ' LIVE' : 'No Quiz Active'}
          </span>
          <button class="btn btn-secondary btn-sm" id="btn-results-page">🏆 Results</button>
          <button class="btn btn-danger btn-sm"    id="btn-admin-logout">⏻ Logout</button>
        `, 'Admin Control Panel')}

        <div class="dashboard-main">
          <div class="container">

            <!-- Top Stats -->
            <div class="dashboard-stats" style="grid-template-columns:repeat(auto-fit,minmax(180px,1fr));margin-bottom:32px;">
              <div class="stat-card" style="--gradient:linear-gradient(90deg,#9d00ff,#00d4ff)">
                <div class="stat-icon">🗂️</div>
                <div class="stat-value">${quizzes.length}</div>
                <div class="stat-label">Total Quizzes</div>
              </div>
              <div class="stat-card" style="--gradient:linear-gradient(90deg,${activeQ ? '#00ff88,#00cc66' : '#ff2444,#cc0022'})">
                <div class="stat-icon">${activeQ ? '🟢' : '🔴'}</div>
                <div class="stat-value" style="color:var(--accent-${activeQ ? 'green' : 'red'})">${activeQ ? 'LIVE' : 'OFF'}</div>
                <div class="stat-label">${activeQ ? activeQ.name + ' Active' : 'Quiz Stopped'}</div>
              </div>
              <div class="stat-card" style="--gradient:linear-gradient(90deg,#ffd700,#ff6b00)">
                <div class="stat-icon">📋</div>
                <div class="stat-value">${quizzes.reduce((t, q) => t + q.questions.length, 0)}</div>
                <div class="stat-label">Total Questions</div>
              </div>
              <div class="stat-card" style="--gradient:linear-gradient(90deg,#ff6b00,#ff9900)">
                <div class="stat-icon">👥</div>
                <div class="stat-value" id="stat-total-submissions">
                  ${quizzes.reduce((t, q) => t + QuizManager.getSubmitted(q.id).length, 0)}
                </div>
                <div class="stat-label">Total Submissions</div>
              </div>
            </div>

            <!-- Main Layout: Quiz List + Quiz Detail -->
            <div style="display:grid;grid-template-columns:320px 1fr;gap:24px;align-items:start;" id="dashboard-grid">

              <!-- LEFT: Quiz List Panel -->
              <div>
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;">
                  <div class="section-title" style="font-size:1rem;margin-bottom:0;">Quizzes</div>
                  <button class="btn btn-primary btn-sm" id="btn-create-quiz">+ New Quiz</button>
                </div>

                <div id="quiz-list" style="display:flex;flex-direction:column;gap:12px;">
                  ${quizzes.map(q => this._renderQuizCard(q)).join('')}
                </div>

                <!-- GAS Setup (collapsed) -->
                <div class="card card-orange" style="margin-top:20px;padding:16px 20px;">
                  <div style="display:flex;align-items:center;justify-content:space-between;cursor:pointer;" onclick="AdminDashboardPage._toggleGAS()">
                    <span style="font-family:var(--font-tech);font-size:0.78rem;font-weight:600;letter-spacing:1.5px;color:var(--accent-orange);text-transform:uppercase;">⚙️ Google Sheets</span>
                    <span id="gas-chevron" style="color:var(--accent-orange);">▼</span>
                  </div>
                  <div id="gas-setup-body" class="hidden" style="margin-top:14px;">
                    <div class="form-group" style="margin-bottom:10px;">
                      <label class="form-label">Apps Script URL</label>
                      <input class="form-input form-input-orange" type="url" id="gas-url-input"
                             placeholder="https://script.google.com/macros/s/..."
                             value="${CONFIG.GAS_URL}" style="font-size:0.78rem;" />
                    </div>
                    <div style="display:flex;gap:8px;">
                      <button class="btn btn-orange btn-sm" id="btn-save-gas">💾 Save</button>
                      <button class="btn btn-secondary btn-sm" id="btn-test-gas">🧪 Test</button>
                    </div>
                    <div id="gas-test-result" class="text-sm mt-2"></div>
                  </div>
                </div>
              </div>

              <!-- RIGHT: Quiz Detail Panel -->
              <div id="quiz-detail-panel">
                <div class="card" style="text-align:center;padding:60px 24px;">
                  <div style="font-size:3.5rem;margin-bottom:16px;">🗂️</div>
                  <div class="section-title" style="font-size:1rem;">Select a Quiz</div>
                  <div class="text-sm text-muted">Click "Manage" on any quiz to view and edit its settings and questions.</div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    `;
  },

  _renderQuizCard(q) {
    const submitted  = QuizManager.getSubmitted(q.id).length;
    const isSelected = this._selectedQuizId === q.id;
    return `
      <div class="card card-sm quiz-list-card ${q.active ? 'quiz-card-active' : ''} ${isSelected ? 'quiz-card-selected' : ''}"
           id="qcard-list-${q.id}"
           style="padding:16px 18px;cursor:pointer;transition:all 0.2s;border-color:${q.active ? 'var(--accent-green)' : isSelected ? 'var(--accent-cyan)' : 'var(--border-cyan)'};"
           onclick="AdminDashboardPage.selectQuiz(${q.id})">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
          <div style="font-family:var(--font-display);font-weight:700;font-size:0.95rem;color:var(--text-primary);">
            ${q.rapidFire ? '⚡ ' : ''}${q.name}
          </div>
          ${q.active
            ? `<span class="badge badge-green" style="font-size:0.65rem;"><span class="dot dot-pulse"></span>LIVE</span>`
            : `<span class="badge badge-red" style="font-size:0.65rem;">OFF</span>`}
        </div>
        <div style="display:flex;gap:12px;font-family:var(--font-tech);font-size:0.72rem;color:var(--text-secondary);">
          <span>⏱️ ${formatTime(q.duration)}</span>
          <span>❓ ${q.questions.length} Qs</span>
          <span>👥 ${submitted}</span>
        </div>
      </div>
    `;
  },

  _renderQuizDetail(quizId) {
    const q         = QuizManager.getById(quizId);
    if (!q) return;
    const submitted = QuizManager.getSubmitted(quizId).length;

    document.getElementById('quiz-detail-panel').innerHTML = `
      <div>
        <!-- Quiz Header Controls -->
        <div class="card" style="margin-bottom:20px;">
          <div style="display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:20px;">
            <div>
              <div style="font-family:var(--font-display);font-size:1.4rem;font-weight:800;color:var(--text-primary);"
                   id="detail-quiz-name">${q.rapidFire ? '⚡ ' : ''}${q.name}</div>
              <div class="text-sm text-muted" style="margin-top:4px;">
                ${q.questions.length} questions · ${q.questionsPerQuiz} shown per student · ${submitted} submissions
                ${q.rapidFire ? `<br><span style="color:var(--accent-orange);">Mode: Rapid Fire (${q.timePerQuestion}s per question)</span>` : `<br>Mode: Normal (${formatTime(q.duration)})`}
              </div>
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
                ${q.active 
                  ? `<button class="btn btn-danger btn-sm" id="btn-stop-this-quiz">⏹️ Stop Quiz</button>`
                  : `<button class="btn btn-success btn-sm" id="btn-start-this-quiz">▶️ Start Quiz</button>`
                }
                <button class="btn btn-secondary btn-sm" id="btn-edit-quiz-meta">✏️ Edit</button>
              <button class="btn btn-danger btn-sm" id="btn-clear-quiz-subs">🗑️ Clear Subs</button>
              <button class="btn btn-danger btn-sm" id="btn-delete-quiz">🗑️ Delete Quiz</button>
            </div>
          </div>

          <!-- Quiz Meta Edit Form (hidden by default) -->
          <div id="quiz-meta-form" class="hidden" style="border-top:1px solid var(--border-cyan);padding-top:16px;margin-top:4px;">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:end;margin-bottom:12px;">
              <div class="form-group" style="margin:0;">
                <label class="form-label">Quiz Name</label>
                <input class="form-input" type="text" id="meta-name" value="${q.name}" />
              </div>
              <div class="form-group" style="margin:0;">
                <label class="form-label">Mode</label>
                <select class="form-input" id="meta-rapid" style="background:#05050A;color:white;">
                  <option value="false" ${!q.rapidFire ? 'selected' : ''}>Normal Round</option>
                  <option value="true" ${q.rapidFire ? 'selected' : ''}>Rapid Fire Round</option>
                </select>
              </div>
              <div class="form-group" style="margin:0;">
                <label class="form-label">Total Duration (Seconds) [For Normal]</label>
                <input class="form-input" type="number" id="meta-duration" value="${q.duration}" min="30" />
              </div>
              <div class="form-group" style="margin:0;">
                <label class="form-label">Time Per Question (Seconds) [For Rapid]</label>
                <input class="form-input" type="number" id="meta-tpq" value="${q.timePerQuestion || 10}" min="3" />
              </div>
              <div class="form-group" style="margin:0;">
                <label class="form-label">Questions Per Student</label>
                <input class="form-input" type="number" id="meta-qperquiz" value="${q.questionsPerQuiz}" min="1" max="${q.questions.length}" />
              </div>
            </div>
            <div style="display:flex;gap:10px;margin-top:14px;">
              <button class="btn btn-success btn-sm" id="btn-save-quiz-meta">💾 Save</button>
              <button class="btn btn-secondary btn-sm" onclick="document.getElementById('quiz-meta-form').classList.add('hidden')">Cancel</button>
            </div>
          </div>

          <!-- Status Display -->
          <div class="quiz-status-big ${q.active ? 'active-status' : 'stopped-status'}" id="detail-status-big">
            ${q.active ? '🟢 LIVE — Students can join' : '🔴 Stopped — Activate to allow students in'}
          </div>
        </div>

        <!-- Questions Management for this quiz -->
        <div class="tabs" style="margin-bottom:20px;">
          <button class="tab-btn active" data-dtab="questions" id="dtab-questions">❓ Questions (${q.questions.length})</button>
          <button class="tab-btn"        data-dtab="add-q"     id="dtab-add-q">➕ Add Question</button>
        </div>

        <!-- Questions List -->
        <div class="tab-panel active" id="dtab-panel-questions">
          <div id="dq-form-container"></div>
          <div class="card" style="padding:0;overflow:hidden;">
            <div class="questions-table-wrap">
              <table class="questions-table">
                <thead>
                  <tr>
                    <th>#</th><th>Question</th><th>Correct Answer</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody id="detail-q-tbody">
                  ${this._renderDetailQRows(q)}
                </tbody>
              </table>
              ${q.questions.length === 0 ? `
                <div class="empty-state">
                  <div class="empty-icon">📭</div>
                  <div class="empty-title">No Questions</div>
                  <div class="empty-sub">Click "Add Question" to add some</div>
                </div>` : ''}
            </div>
          </div>
        </div>

        <!-- Add Question Form -->
        <div class="tab-panel" id="dtab-panel-add-q">
          ${this._questionFormHTML(quizId)}
        </div>
      </div>
    `;

    this._bindDetailEvents(q);
  },

  _renderDetailQRows(quiz) {
    return quiz.questions.map((q, i) => `
      <tr>
        <td style="font-family:var(--font-display);color:var(--accent-cyan);font-weight:700;">${i + 1}</td>
        <td class="q-text"><div class="q-text-full">${q.q}</div></td>
        <td style="max-width:200px;font-size:0.82rem;color:var(--accent-green);">${q.ans}</td>
        <td>
          <div style="display:flex;gap:8px;">
            <button class="btn btn-secondary btn-sm"
              onclick="AdminDashboardPage._openEditQ(${quiz.id}, ${q.id})">✏️ Edit</button>
            <button class="btn btn-danger btn-sm"
              onclick="AdminDashboardPage._deleteQ(${quiz.id}, ${q.id})">🗑️</button>
          </div>
        </td>
      </tr>
    `).join('');
  },

  _questionFormHTML(quizId, existing) {
    const vals = existing || { q: '', opts: ['', '', '', ''], ans: '' };
    return `
      <div class="q-form-card">
        <div class="q-form-title">${existing ? '✏️ EDIT QUESTION' : '➕ NEW QUESTION'}</div>
        <div class="form-group">
          <label class="form-label">Question Text</label>
          <textarea class="form-input" id="dqf-text" rows="3" placeholder="Enter question text...">${vals.q}</textarea>
        </div>
        <div class="options-grid">
          ${['A','B','C','D'].map((l, i) => `
            <div class="form-group">
              <label class="form-label">Option ${l}</label>
              <input class="form-input" type="text" id="dqf-opt-${i}"
                     placeholder="Option ${l}" value="${(vals.opts[i] || '').replace(/"/g,'&quot;')}" />
            </div>
          `).join('')}
        </div>
        <div class="form-group">
          <label class="form-label">Correct Answer (must match one option exactly)</label>
          <input class="form-input" type="text" id="dqf-ans"
                 placeholder="Paste exact correct option text"
                 value="${vals.ans.replace(/"/g,'&quot;')}"
                 style="border-color:var(--accent-green);" />
        </div>
        <div style="display:flex;gap:12px;margin-top:8px;">
          <button class="btn btn-success" id="btn-dq-save"
                  data-quiz="${quizId}" data-qid="${existing ? existing.id : ''}">
            ${existing ? '💾 Update' : '✅ Add Question'}
          </button>
          <button class="btn btn-secondary" id="btn-dq-cancel">Cancel</button>
        </div>
      </div>
    `;
  },

  _bindDetailEvents(q) {
    const quizId = q.id;

    // Detail Tabs
    document.querySelectorAll('[data-dtab]').forEach(btn => {
      btn.addEventListener('click', function () {
        document.querySelectorAll('[data-dtab]').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('[id^="dtab-panel-"]').forEach(p => p.classList.remove('active'));
        this.classList.add('active');
        document.getElementById(`dtab-panel-${this.dataset.dtab}`)?.classList.add('active');
      });
    });

    // Start/Stop
    document.getElementById('btn-start-this-quiz')?.addEventListener('click', () => {
      QuizManager.setActive(quizId);
      this._refreshQuizList();
      this._renderQuizDetail(quizId);
      showToast(`${q.name} is now LIVE!`, 'success');
    });
    document.getElementById('btn-stop-this-quiz')?.addEventListener('click', () => {
      QuizManager.stopAll();
      this._refreshQuizList();
      this._renderQuizDetail(quizId);
      showToast(`${q.name} stopped.`, 'warn');
    });

    // Edit meta toggle
    document.getElementById('btn-edit-quiz-meta')?.addEventListener('click', () => {
      document.getElementById('quiz-meta-form')?.classList.toggle('hidden');
    });

    // Save meta
    document.getElementById('btn-save-quiz-meta')?.addEventListener('click', () => {
      const name      = document.getElementById('meta-name').value.trim();
      const duration  = parseInt(document.getElementById('meta-duration').value);
      const qperquiz  = parseInt(document.getElementById('meta-qperquiz').value);
      const rapidFire = document.getElementById('meta-rapid').value === 'true';
      const timePerQuestion = parseInt(document.getElementById('meta-tpq').value);
      
      if (!name)          { showToast('Name required', 'error'); return; }
      if (!duration || duration < 30) { showToast('Min 30 seconds', 'error'); return; }
      QuizManager.update(quizId, { name, duration, questionsPerQuiz: qperquiz, rapidFire, timePerQuestion });
      this._refreshQuizList();
      this._renderQuizDetail(quizId);
      showToast('Quiz settings saved!', 'success');
    });

    // Clear submissions
    document.getElementById('btn-clear-quiz-subs')?.addEventListener('click', () => {
      showModal(`
        <div class="text-center">
          <div style="font-size:3rem;margin-bottom:16px;">⚠️</div>
          <div class="section-title" style="font-size:1.1rem;">Clear Submissions for ${q.name}?</div>
          <div class="text-sm text-muted" style="margin:12px 0 28px;">
            Students can re-take this quiz. Results in Google Sheets are NOT removed.
          </div>
          <div style="display:flex;gap:12px;justify-content:center;">
            <button class="btn btn-danger" id="modal-confirm-clear">Clear</button>
            <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
          </div>
        </div>
      `);
      setTimeout(() => {
        document.getElementById('modal-confirm-clear')?.addEventListener('click', () => {
          QuizManager.clearSubmissions(quizId);
          closeModal();
          this._renderQuizDetail(quizId);
          this._refreshQuizList();
          showToast('Submissions cleared!', 'success');
        });
      }, 50);
    });

    // Delete quiz
    document.getElementById('btn-delete-quiz')?.addEventListener('click', () => {
      if (q.active) { showToast('Stop the quiz before deleting', 'error'); return; }
      showModal(`
        <div class="text-center">
          <div style="font-size:3rem;margin-bottom:16px;">🗑️</div>
          <div class="section-title" style="font-size:1.1rem;">Delete "${q.name}"?</div>
          <div class="text-sm text-muted" style="margin:12px 0 28px;">This cannot be undone. All questions will be lost.</div>
          <div style="display:flex;gap:12px;justify-content:center;">
            <button class="btn btn-danger" id="modal-confirm-del">Delete</button>
            <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
          </div>
        </div>
      `);
      setTimeout(() => {
        document.getElementById('modal-confirm-del')?.addEventListener('click', () => {
          QuizManager.delete(quizId);
          this._selectedQuizId = null;
          closeModal();
          this._refreshQuizList();
          document.getElementById('quiz-detail-panel').innerHTML = `
            <div class="card" style="text-align:center;padding:60px 24px;">
              <div style="font-size:3rem;margin-bottom:12px;">✅</div>
              <div class="section-title" style="font-size:1rem;">Quiz Deleted</div>
              <div class="text-sm text-muted">Select another quiz to manage.</div>
            </div>`;
          showToast('Quiz deleted', 'info');
        });
      }, 50);
    });

    // Save Question (add or edit)
    document.getElementById('btn-dq-save')?.addEventListener('click', () => this._saveQuestion(quizId));
    document.getElementById('btn-dq-cancel')?.addEventListener('click', () => {
      document.getElementById('dqf-text').value = '';
      ['0','1','2','3'].forEach(i => { document.getElementById(`dqf-opt-${i}`).value = ''; });
      document.getElementById('dqf-ans').value = '';
      this._editingQId = null;
      document.getElementById('dtab-questions')?.click();
    });
  },

  _saveQuestion(quizId) {
    const text = document.getElementById('dqf-text')?.value.trim();
    const opts = [0,1,2,3].map(i => document.getElementById(`dqf-opt-${i}`)?.value.trim() || '');
    const ans  = document.getElementById('dqf-ans')?.value.trim();

    if (!text)             { showToast('Question text required', 'error'); return; }
    if (opts.some(o => !o)){ showToast('All 4 options required', 'error'); return; }
    if (!ans)              { showToast('Correct answer required', 'error'); return; }
    if (!opts.includes(ans)){ showToast('Answer must match one option exactly', 'warn'); return; }

    if (this._editingQId) {
      QuizManager.updateQuestion(quizId, this._editingQId, { q: text, opts, ans });
      this._editingQId = null;
      showToast('Question updated!', 'success');
    } else {
      QuizManager.addQuestion(quizId, { q: text, opts, ans });
      showToast('Question added!', 'success');
    }

    this._renderQuizDetail(quizId);
  },

  _openEditQ(quizId, questionId) {
    this._editingQId = questionId;
    const quiz = QuizManager.getById(quizId);
    const qn   = quiz?.questions.find(q => q.id === questionId);
    if (!qn) return;

    // Switch to Add Q tab and fill form
    document.getElementById('dtab-add-q')?.click();
    setTimeout(() => {
      document.getElementById('dqf-text').value  = qn.q;
      qn.opts.forEach((o, i) => { const el = document.getElementById(`dqf-opt-${i}`); if (el) el.value = o; });
      document.getElementById('dqf-ans').value   = qn.ans;
      const saveBtn = document.getElementById('btn-dq-save');
      if (saveBtn) saveBtn.textContent = '💾 Update Question';
    }, 50);
  },

  _deleteQ(quizId, questionId) {
    showModal(`
      <div class="text-center">
        <div style="font-size:2.5rem;margin-bottom:12px;">🗑️</div>
        <div class="section-title" style="font-size:1rem;">Delete this question?</div>
        <div style="display:flex;gap:12px;justify-content:center;margin-top:20px;">
          <button class="btn btn-danger" id="modal-dq-confirm">Delete</button>
          <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
        </div>
      </div>
    `);
    setTimeout(() => {
      document.getElementById('modal-dq-confirm')?.addEventListener('click', () => {
        QuizManager.deleteQuestion(quizId, questionId);
        closeModal();
        this._renderQuizDetail(quizId);
        showToast('Question deleted', 'info');
      });
    }, 50);
  },

  _refreshQuizList() {
    const quizzes = QuizManager.getAll();
    const listEl  = document.getElementById('quiz-list');
    if (listEl) listEl.innerHTML = quizzes.map(q => this._renderQuizCard(q)).join('');

    // Update total submissions stat
    const statEl = document.getElementById('stat-total-submissions');
    if (statEl) statEl.textContent = quizzes.reduce((t, q) => t + QuizManager.getSubmitted(q.id).length, 0);

    // Update topbar badge
    const active = QuizManager.getActive();
    const badge  = document.querySelector('.topbar-actions .badge');
    if (badge) {
      badge.className = `badge badge-${active ? 'green' : 'red'}`;
      badge.innerHTML  = `<span class="dot ${active ? 'dot-pulse' : ''}"></span>${active ? active.name + ' LIVE' : 'No Quiz Active'}`;
    }
  },

  selectQuiz(quizId) {
    this._selectedQuizId = quizId;
    this._renderQuizDetail(quizId);
    // Highlight selected card
    document.querySelectorAll('.quiz-list-card').forEach(el => {
      el.style.borderColor = 'var(--border-cyan)';
    });
    const card = document.getElementById(`qcard-list-${quizId}`);
    if (card) card.style.borderColor = 'var(--accent-cyan)';
  },

  _toggleGAS() {
    const body    = document.getElementById('gas-setup-body');
    const chevron = document.getElementById('gas-chevron');
    if (body) { body.classList.toggle('hidden'); chevron.textContent = body.classList.contains('hidden') ? '▼' : '▲'; }
  },

  init() {
    // Results page
    document.getElementById('btn-results-page')?.addEventListener('click', () => navigate('admin-results'));

    // Logout
    document.getElementById('btn-admin-logout')?.addEventListener('click', () => {
      showModal(`
        <div class="text-center">
          <div style="font-size:3rem;margin-bottom:16px;">👋</div>
          <div class="section-title" style="font-size:1.1rem;">Logout?</div>
          <div style="display:flex;gap:12px;justify-content:center;margin-top:20px;">
            <button class="btn btn-danger" onclick="APP_STATE.admin.loggedIn=false;closeModal();navigate('home')">Logout</button>
            <button class="btn btn-secondary" onclick="closeModal()">Stay</button>
          </div>
        </div>
      `);
    });

    // Create new quiz
    document.getElementById('btn-create-quiz')?.addEventListener('click', () => {
      const count = QuizManager.getAll().length + 1;
      showModal(`
        <div>
          <div class="section-title" style="font-size:1.1rem;margin-bottom:20px;">➕ Create New Quiz</div>
          <div class="form-group">
            <label class="form-label">Quiz Name</label>
            <input class="form-input" type="text" id="modal-new-name" value="Quiz ${count}" />
          </div>
          <div class="form-group">
            <label class="form-label">Duration (seconds)</label>
            <input class="form-input" type="number" id="modal-new-dur" value="600" min="30" />
          </div>
          <div class="form-group">
            <label class="form-label">Questions Per Student</label>
            <input class="form-input" type="number" id="modal-new-qpq" value="10" min="1" />
          </div>
          <div class="form-group">
            <label class="form-label">Mode</label>
            <select class="form-input" id="modal-new-rapid" style="background:#05050A;color:white;">
              <option value="false">Normal Round</option>
              <option value="true">Rapid Fire Round</option>
            </select>
          </div>
          <div style="display:flex;gap:12px;margin-top:8px;">
            <button class="btn btn-success" id="modal-create-quiz-btn">✅ Create</button>
            <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
          </div>
        </div>
      `);
      setTimeout(() => {
        document.getElementById('modal-create-quiz-btn')?.addEventListener('click', () => {
          const name = document.getElementById('modal-new-name').value.trim();
          const dur  = parseInt(document.getElementById('modal-new-dur').value);
          const qpq  = parseInt(document.getElementById('modal-new-qpq').value);
          const rap  = document.getElementById('modal-new-rapid').value === 'true';
          if (!name) { showToast('Name required','error'); return; }
          const nq = QuizManager.create(name, dur || 600, qpq || 10, rap, 10);
          closeModal();
          this._refreshQuizList();
          setTimeout(() => this.selectQuiz(nq.id), 100);
          showToast(`${name} created!`, 'success');
        });
      }, 50);
    });

    // GAS Save
    document.getElementById('btn-save-gas')?.addEventListener('click', () => {
      const url = document.getElementById('gas-url-input').value.trim();
      CONFIG.GAS_URL = url;
      localStorage.setItem('qb_gas_url', url);
      showToast('GAS URL saved!', 'success');
    });

    // GAS Test
    document.getElementById('btn-test-gas')?.addEventListener('click', async () => {
      const el = document.getElementById('gas-test-result');
      if (!CONFIG.GAS_URL) { if (el) el.innerHTML = '<span class="text-red">❌ No URL set.</span>'; return; }
      if (el) el.innerHTML = '<span class="text-muted">⏳ Testing...</span>';
      try {
        const res  = await fetch(CONFIG.GAS_URL);
        const json = await res.json();
        if (el) el.innerHTML = Array.isArray(json)
          ? `<span class="text-green">✅ Connected! ${json.length} record(s).</span>`
          : `<span class="text-orange">⚠️ Unexpected response.</span>`;
      } catch (e) {
        if (el) el.innerHTML = `<span class="text-red">❌ ${e.message}</span>`;
      }
    });

    // Load saved GAS URL
    const savedUrl = localStorage.getItem('qb_gas_url');
    if (savedUrl && !CONFIG.GAS_URL) {
      CONFIG.GAS_URL = savedUrl;
      const inp = document.getElementById('gas-url-input');
      if (inp) inp.value = savedUrl;
    }

    // Auto-select last managed quiz
    if (this._selectedQuizId) {
      setTimeout(() => this.selectQuiz(this._selectedQuizId), 100);
    }
  }
};
