// ═══════════════════════════════════════════
//  Quiz Bytes 2026 — Google Sheets Integration
//  via Google Apps Script Web App
// ═══════════════════════════════════════════

const SheetsDB = {

  /* Submit a student result (includes quizId and quizName) */
  async submitResult(name, regNo, score, timeTaken, quizId, quizName) {
    const payload = { name, regNo, score, timeTaken, quizId: quizId || 0, quizName: quizName || '' };

    // Always store locally as backup
    this._storeLocal(quizId, { name, regNo, score, timeTaken, quizId, quizName, timestamp: new Date().toISOString() });

    if (!CONFIG.GAS_URL) {
      console.warn('[SheetsDB] No GAS_URL configured. Stored locally only.');
      return { success: true, local: true };
    }

    try {
      const res = await fetch(CONFIG.GAS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      return json;
    } catch (err) {
      console.error('[SheetsDB] POST failed:', err);
      return { success: false, error: err.message, local: true };
    }
  },

  /* Fetch results — optionally filtered by quizId */
  async fetchResults(quizId) {
    let remote = [];

    if (CONFIG.GAS_URL) {
      try {
        const url = CONFIG.GAS_URL + (quizId ? `?quizId=${quizId}` : '');
        const res  = await fetch(url, { method: 'GET' });
        const json = await res.json();
        if (Array.isArray(json)) remote = json;
      } catch (err) {
        console.error('[SheetsDB] GET failed:', err);
      }
    }

    // Merge with local (remote takes priority; local is fallback)
    const local = this._getLocal(quizId);
    if (remote.length > 0) return remote;
    return local;
  },

  /* ── Local Storage (per-quiz) ── */
  _keyFor(quizId) {
    return quizId ? `qb_results_quiz_${quizId}` : 'qb_results';
  },

  _storeLocal(quizId, record) {
    const key = this._keyFor(quizId);
    const all = this._getLocal(quizId);
    all.push(record);
    localStorage.setItem(key, JSON.stringify(all));
  },

  _getLocal(quizId) {
    try {
      return JSON.parse(localStorage.getItem(this._keyFor(quizId))) || [];
    } catch (e) {
      return [];
    }
  },

  clearLocal(quizId) {
    localStorage.removeItem(this._keyFor(quizId));
  },
};
