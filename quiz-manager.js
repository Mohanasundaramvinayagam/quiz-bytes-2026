// ═══════════════════════════════════════════
//  Quiz Bytes 2026 — Multi-Quiz Manager
//  Manages multiple independent quizzes
// ═══════════════════════════════════════════

const QuizManager = {
  KEY: 'qb_quizzes',

  _defaults() {
    return [
      { id: 1, name: 'Quiz 1', duration: 1200, questionsPerQuiz: 20, rapidFire: false, timePerQuestion: 10, active: false, questions: JSON.parse(JSON.stringify(ROUND1_QUESTIONS)), createdAt: new Date().toISOString() },
      { id: 2, name: 'Quiz 2', duration: 1200, questionsPerQuiz: 15, rapidFire: false, timePerQuestion: 10, active: false, questions: JSON.parse(JSON.stringify(ROUND2_QUESTIONS)), createdAt: new Date().toISOString() },
      { id: 3, name: 'Quiz 3', duration: 125, questionsPerQuiz: 25, rapidFire: true, timePerQuestion: 5, active: false, questions: JSON.parse(JSON.stringify(ROUND3_QUESTIONS)), createdAt: new Date().toISOString() },
    ];
  },

  init() {
    // Force reset localStorage to apply exactly what you requested
    localStorage.removeItem(this.KEY);
    
    if (!localStorage.getItem(this.KEY)) {
      this.save(this._defaults());
    }
  },

  getAll() {
    try {
      return JSON.parse(localStorage.getItem(this.KEY)) || this._defaults();
    } catch (e) {
      return this._defaults();
    }
  },

  getById(id) {
    return this.getAll().find(q => q.id === id) || null;
  },

  getActive() {
    return this.getAll().find(q => q.active) || null;
  },

  save(quizzes) {
    localStorage.setItem(this.KEY, JSON.stringify(quizzes));
  },

  create(name, duration, questionsPerQuiz, rapidFire, timePerQuestion) {
    const all  = this.getAll();
    const maxId = all.reduce((m, q) => Math.max(m, q.id), 0);
    const nq = {
      id: maxId + 1,
      name: name || `Quiz ${maxId + 1}`,
      duration: duration || 600,
      questionsPerQuiz: questionsPerQuiz || 20,
      rapidFire: rapidFire || false,
      timePerQuestion: timePerQuestion || 10,
      active: false,
      questions: JSON.parse(JSON.stringify(DEFAULT_QUESTIONS)),
      createdAt: new Date().toISOString(),
    };
    all.push(nq);
    this.save(all);
    return nq;
  },

  update(id, data) {
    const all = this.getAll().map(q =>
      q.id === id ? { ...q, ...data, id, questions: data.questions !== undefined ? data.questions : q.questions } : q
    );
    this.save(all);
  },

  delete(id) {
    // Cannot delete if it is active
    const quiz = this.getById(id);
    if (quiz && quiz.active) return false;
    this.save(this.getAll().filter(q => q.id !== id));
    return true;
  },

  /* Activate one quiz, deactivate all others */
  setActive(id) {
    const all = this.getAll().map(q => ({ ...q, active: q.id === id }));
    this.save(all);
    // Sync APP_STATE
    const active = all.find(q => q.id === id);
    if (active) {
      APP_STATE.quiz.active   = true;
      APP_STATE.quiz.duration = active.duration;
      APP_STATE.quiz.id       = active.id;
      APP_STATE.quiz.name     = active.name;
    }
    saveQuizState();
  },

  stopAll() {
    const all = this.getAll().map(q => ({ ...q, active: false }));
    this.save(all);
    APP_STATE.quiz.active = false;
    APP_STATE.quiz.id     = null;
    APP_STATE.quiz.name   = '';
    saveQuizState();
  },

  /* Get ALL questions for a student quiz session — shuffled order, options shuffled */
  getQuestionsForStudent(quizId) {
    const quiz = this.getById(quizId);
    if (!quiz) return [];
    // Always return ALL questions, just in a random order unique per student session
    return shuffle([...quiz.questions]).map(q => ({ ...q, opts: shuffle([...q.opts]) }));
  },

  /* ── Per-quiz question CRUD ── */
  addQuestion(quizId, question) {
    const all  = this.getAll();
    const quiz = all.find(q => q.id === quizId);
    if (!quiz) return;
    const maxId = quiz.questions.reduce((m, q) => Math.max(m, q.id), 0);
    question.id = maxId + 1;
    quiz.questions.push(question);
    this.save(all);
    return question;
  },

  updateQuestion(quizId, questionId, updated) {
    const all  = this.getAll();
    const quiz = all.find(q => q.id === quizId);
    if (!quiz) return;
    quiz.questions = quiz.questions.map(q => q.id === questionId ? { ...q, ...updated, id: questionId } : q);
    this.save(all);
  },

  deleteQuestion(quizId, questionId) {
    const all  = this.getAll();
    const quiz = all.find(q => q.id === quizId);
    if (!quiz) return;
    quiz.questions = quiz.questions.filter(q => q.id !== questionId);
    this.save(all);
  },

  /* Per-quiz submission tracking key */
  submittedKey(quizId) {
    return `qb_submitted_quiz_${quizId}`;
  },
  getSubmitted(quizId) {
    try { return JSON.parse(localStorage.getItem(this.submittedKey(quizId))) || []; }
    catch (e) { return []; }
  },
  markSubmitted(quizId, regNo) {
    const arr = this.getSubmitted(quizId);
    if (!arr.includes(regNo)) { arr.push(regNo); localStorage.setItem(this.submittedKey(quizId), JSON.stringify(arr)); }
  },

  lockSession(quizId, regNo) {
    localStorage.setItem(`qb_locked_${quizId}_${regNo.toUpperCase()}`, 'true');
  },

  isSessionLocked(quizId, regNo) {
    return localStorage.getItem(`qb_locked_${quizId}_${regNo.toUpperCase()}`) === 'true';
  },

  hasSubmitted(quizId, regNo) {
    return this.getSubmitted(quizId).includes(regNo);
  },
  clearSubmissions(quizId) {
    localStorage.removeItem(this.submittedKey(quizId));
    SheetsDB.clearLocal(quizId);
  },
};
