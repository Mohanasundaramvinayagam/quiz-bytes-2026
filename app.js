// ═══════════════════════════════════════════
//  Quiz Bytes 2026 — Application Router & State
// ═══════════════════════════════════════════

/* ──────────────────────────────────────────
   Global Application State
─────────────────────────────────────────── */
const APP_STATE = {
  currentPage: 'home',
  params: {},

  admin: {
    loggedIn: false,
  },

  student: {
    name:      '',
    regNo:     '',
    startTime: null,
    submitted: false,
    score:     0,
    timeTaken: 0,
  },

  quiz: {
    active:   false,
    duration: CONFIG.QUIZ_DURATION,
    id:       null,
    name:     '',
    rapidFire: false,
    timePerQuestion: 10,
  },

  activeQuestions: [],
};

/* ──────────────────────────────────────────
   Quiz State Persistence (localStorage)
─────────────────────────────────────────── */
function saveQuizState() {
  localStorage.setItem('qb_quiz_state', JSON.stringify({
    active:   APP_STATE.quiz.active,
    duration: APP_STATE.quiz.duration,
  }));
}

function loadQuizState() {
  try {
    // Load from QuizManager (authoritative source)
    const active = QuizManager.getActive();
    if (active) {
      APP_STATE.quiz.active          = true;
      APP_STATE.quiz.duration        = active.duration;
      APP_STATE.quiz.id              = active.id;
      APP_STATE.quiz.name            = active.name;
      APP_STATE.quiz.rapidFire       = active.rapidFire || false;
      APP_STATE.quiz.timePerQuestion = active.timePerQuestion || 10;
    } else {
      // Fallback: legacy key
      const saved = localStorage.getItem('qb_quiz_state');
      if (saved) {
        const state = JSON.parse(saved);
        APP_STATE.quiz.active   = !!state.active;
        APP_STATE.quiz.duration = state.duration || CONFIG.QUIZ_DURATION;
      }
    }
    // Load saved GAS URL
    const savedUrl = localStorage.getItem('qb_gas_url');
    if (savedUrl) CONFIG.GAS_URL = savedUrl;
  } catch (e) {
    console.warn('[App] Failed to load quiz state:', e);
  }
}

/* ──────────────────────────────────────────
   Page Registry
─────────────────────────────────────────── */
const PAGES = {
  'home':             { module: HomePage,           requiresAuth: null      },
  'admin-login':      { module: AdminLoginPage,     requiresAuth: null      },
  'admin-dashboard':  { module: AdminDashboardPage, requiresAuth: 'admin'   },
  'admin-results':    { module: AdminResultsPage,   requiresAuth: 'admin'   },
  'student-login':    { module: StudentLoginPage,   requiresAuth: null      },
  'student-quiz':     { module: StudentQuizPage,    requiresAuth: 'student' },
  'student-result':   { module: StudentResultPage,  requiresAuth: 'student' },
  'projector-rapid':  { module: ProjectorRapidPage, requiresAuth: 'admin'   },
};

/* ──────────────────────────────────────────
   Navigation / Router
─────────────────────────────────────────── */
function navigate(page, params = {}) {
  const pageConfig = PAGES[page];
  if (!pageConfig) { navigate('home'); return; }

  // Auth guard: admin routes
  if (pageConfig.requiresAuth === 'admin' && !APP_STATE.admin.loggedIn) {
    navigate('admin-login');
    return;
  }

  // Auth guard: student routes
  if (pageConfig.requiresAuth === 'student' && !APP_STATE.student.name) {
    navigate('student-login');
    return;
  }

  // Stop any ongoing quiz timer when navigating away
  if (APP_STATE.currentPage === 'student-quiz' && page !== 'student-quiz') {
    if (StudentQuizPage._timerInterval) {
      clearInterval(StudentQuizPage._timerInterval);
    }
    window.onbeforeunload = null;
  }

  // Stop results auto-refresh when navigating away
  if (APP_STATE.currentPage === 'admin-results' && page !== 'admin-results') {
    if (AdminResultsPage._timer) {
      clearInterval(AdminResultsPage._timer);
    }
  }

  APP_STATE.currentPage = page;
  APP_STATE.params      = params;

  const app = document.getElementById('app');
  if (!app) return;

  // Page transition
  app.style.opacity    = '0';
  app.style.transform  = 'translateY(12px)';
  app.style.transition = 'opacity 0.2s ease, transform 0.2s ease';

  setTimeout(() => {
    app.innerHTML = pageConfig.module.render(params);

    app.style.opacity   = '1';
    app.style.transform = 'translateY(0)';

    if (pageConfig.module.init) {
      try {
        pageConfig.module.init(params);
      } catch (e) {
        console.error(`[Router] init() error on page "${page}":`, e);
      }
    }

    // Scroll to top
    window.scrollTo(0, 0);
  }, 200);

  // Update hash
  history.replaceState(null, '', `#${page}`);
}

/* ──────────────────────────────────────────
   Application Boot
─────────────────────────────────────────── */
window.addEventListener('load', function () {
  // Initialize particles background
  initParticles();

  // Initialize question bank + quiz manager FIRST

  QuizManager.init();

  // Load persisted quiz state (reads from QuizManager)
  loadQuizState();

  // Determine initial route from hash (or default home)
  const hash = window.location.hash.replace('#', '').trim();
  const initialPage = (hash && PAGES[hash]) ? hash : 'home';

  // Show loading screen for 1.5s then navigate
  const loadingFill = document.querySelector('.loading-bar-fill');
  if (loadingFill) {
    setTimeout(() => {
      const app = document.getElementById('app');
      if (app) {
        app.style.opacity   = '0';
        app.style.transition = 'opacity 0.3s ease';
        setTimeout(() => {
          app.style.transition = '';
          navigate(initialPage);
        }, 300);
      } else {
        navigate(initialPage);
      }
    }, 1500);
  } else {
    navigate(initialPage);
  }
});

/* ──────────────────────────────────────────
   Browser Back/Forward Support
─────────────────────────────────────────── */
window.addEventListener('popstate', function () {
  const hash = window.location.hash.replace('#', '').trim();
  if (hash && hash !== APP_STATE.currentPage && PAGES[hash]) {
    navigate(hash);
  }
});
