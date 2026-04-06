// ═══════════════════════════════════════════
//  Quiz Bytes 2026 — Utility Functions
// ═══════════════════════════════════════════

/* ── Fisher-Yates Shuffle ── */
function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/* ── Format seconds → mm:ss ── */
function formatTime(totalSeconds) {
  const m = Math.floor(Math.max(totalSeconds, 0) / 60).toString().padStart(2, '0');
  const s = Math.floor(Math.max(totalSeconds, 0) % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

// ───────────────────────────────────────────
//  Audio (Synthesizer Beep for Projector)
// ───────────────────────────────────────────
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playBeep(type = 'normal') {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  
  if (type === 'end') {
    // Longer, deeper beep
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(300, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(150, audioCtx.currentTime + 0.8);
    gain.gain.setValueAtTime(0.5, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.8);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.8);
  } else {
    // Sharp high pitch
    osc.type = 'square';
    osc.frequency.setValueAtTime(800, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.15);
  }
}

/* ── Toast Notifications ── */
function showToast(message, type = 'info', duration = 4000) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const icons = { success: '✅', error: '❌', info: 'ℹ️', warn: '⚠️' };
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<span>${icons[type] || 'ℹ️'}</span><span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => toast.remove(), duration);
}

/* ── Modal ── */
function showModal(html, onClose) {
  const overlay = document.getElementById('modal-overlay');
  const box     = document.getElementById('modal-box');
  if (!overlay || !box) return;
  box.innerHTML = html;
  overlay.classList.remove('hidden');

  overlay.onclick = function(e) {
    if (e.target === overlay) closeModal(onClose);
  };
}
function closeModal(cb) {
  const overlay = document.getElementById('modal-overlay');
  if (overlay) overlay.classList.add('hidden');
  if (cb) cb();
}

/* ── Simple Particle Canvas ── */
function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
  resize();
  window.addEventListener('resize', resize);

  const N = 80;
  const particles = Array.from({ length: N }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 1.8 + 0.3,
    vx: (Math.random() - 0.5) * 0.35,
    vy: (Math.random() - 0.5) * 0.35,
    color: Math.random() > 0.6
      ? `rgba(0,212,255,${Math.random() * 0.6 + 0.2})`
      : Math.random() > 0.5
        ? `rgba(255,107,0,${Math.random() * 0.5 + 0.15})`
        : `rgba(157,0,255,${Math.random() * 0.5 + 0.15})`,
  }));

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = canvas.width;
      if (p.x > canvas.width) p.x = 0;
      if (p.y < 0) p.y = canvas.height;
      if (p.y > canvas.height) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
    });

    // Draw connecting lines
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(0,212,255,${0.12 * (1 - dist / 120)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  }
  draw();
}

/* ── Logo helper ── */
function logoHTML(size = 44, className = '') {
  return `
    <img src="assets/logo.png" alt="AIXORA"
         style="width:${size}px;height:${size}px;border-radius:50%;object-fit:cover;"
         class="${className}"
         onerror="this.outerHTML='<div class=\\'topbar-logo-fallback\\'><span>AX</span></div>'" />
  `;
}

/* ── Topbar HTML ── */
function topbarHTML(rightContent = '', subtitle = '') {
  return `
    <nav class="topbar">
      <div class="topbar-brand">
        ${logoHTML(44)}
        <div>
          <div class="topbar-title">QUIZ BYTES 2026</div>
          <div class="topbar-subtitle">${subtitle || CONFIG.DEPT_NAME}</div>
        </div>
      </div>
      <div class="topbar-actions">${rightContent}</div>
    </nav>
  `;
}
