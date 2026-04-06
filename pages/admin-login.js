// ───────────────────────────────────────────
//  Page: Admin Login
// ───────────────────────────────────────────
const AdminLoginPage = {
  render() {
    return `
      <div class="auth-page">
        <div class="auth-card">
          <button class="auth-back" onclick="navigate('home')">← Back to Home</button>

          <div class="auth-logo-wrap">
            <img src="assets/logo.png" alt="AIXORA" class="auth-logo"
                 onerror="this.outerHTML='<div class=\\'auth-logo-fallback\\'>AX</div>'" />
            <div class="auth-title">ADMIN LOGIN</div>
            <div class="auth-subtitle">Quiz Bytes 2026 — Control Panel</div>
          </div>

          <div class="divider"></div>

          <form id="admin-login-form" autocomplete="off">
            <div class="form-group">
              <label class="form-label" for="admin-username">👤 Username</label>
              <input class="form-input" type="text" id="admin-username"
                     placeholder="Enter admin username" required autocomplete="off" />
            </div>
            <div class="form-group">
              <label class="form-label" for="admin-password">🔑 Password</label>
              <input class="form-input" type="password" id="admin-password"
                     placeholder="Enter password" required autocomplete="off" />
            </div>

            <div id="admin-login-error" class="text-red text-sm mt-2 mb-2 hidden"></div>

            <button type="submit" class="btn btn-purple btn-full btn-lg mt-4" id="btn-admin-submit">
              🚀 Access Dashboard
            </button>
          </form>

          <div class="text-center mt-4">
            <span class="text-sm text-muted">Protected area — Authorized personnel only</span>
          </div>
        </div>
      </div>
    `;
  },

  init() {
    const form = document.getElementById('admin-login-form');
    if (!form) return;

    form.addEventListener('submit', function(e) {
      e.preventDefault();
      const username = document.getElementById('admin-username').value.trim();
      const password = document.getElementById('admin-password').value;
      const errEl   = document.getElementById('admin-login-error');
      const btn     = document.getElementById('btn-admin-submit');

      if (username === CONFIG.ADMIN_USERNAME && password === CONFIG.ADMIN_PASSWORD) {
        APP_STATE.admin.loggedIn = true;
        btn.textContent = '✅ Authenticated!';
        btn.disabled = true;
        showToast('Welcome, Admin!', 'success');
        setTimeout(() => navigate('admin-dashboard'), 600);
      } else {
        errEl.textContent = '❌ Invalid credentials. Check username and password.';
        errEl.classList.remove('hidden');
        const input = document.getElementById('admin-username');
        input.style.borderColor = 'var(--accent-red)';
        setTimeout(() => { errEl.classList.add('hidden'); input.style.borderColor = ''; }, 3000);
      }
    });

    // Key icon on password show/hide (optional UX touch)
    document.getElementById('admin-username').focus();
  }
};
