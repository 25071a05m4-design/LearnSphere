/* ═══════════════════════════════════════════
   GyanGuru — Core JavaScript Utilities
═══════════════════════════════════════════ */

// ─── NAVBAR SCROLL EFFECT ───
const navbar = document.getElementById('navbar');
if (navbar) {
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  });
}

// ─── MOBILE NAV TOGGLE ───
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');
if (navToggle && navMenu) {
  navToggle.addEventListener('click', () => {
    navMenu.classList.toggle('open');
    navToggle.classList.toggle('active');
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!navToggle.contains(e.target) && !navMenu.contains(e.target)) {
      navMenu.classList.remove('open');
    }
  });
}

// ─── LOCAL STORAGE HELPERS ───
const Storage = {
  get: (key, fallback = '') => {
    try { return localStorage.getItem(key) || fallback; }
    catch { return fallback; }
  },
  set: (key, val) => {
    try { localStorage.setItem(key, val); }
    catch { console.warn('localStorage unavailable'); }
  }
};

// ─── GET API KEYS ───
function getApiKeys() {
  return {
    gemini: Storage.get('gemini_api_key'),
    hf: Storage.get('hf_api_key')
  };
}

// ─── TOAST NOTIFICATIONS ───
function showToast(message, type = 'info', duration = 4000) {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const icons = {
    success: 'fa-check-circle',
    error: 'fa-exclamation-circle',
    info: 'fa-info-circle',
    warning: 'fa-exclamation-triangle'
  };

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <i class="fas ${icons[type] || icons.info} toast-icon"></i>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(20px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

// ─── LOADING STATE ───
function setLoading(btn, loading, originalText = null) {
  if (!btn) return;
  if (loading) {
    btn._originalContent = btn.innerHTML;
    btn.innerHTML = '<div class="spinner"></div><span>Generating...</span>';
    btn.disabled = true;
  } else {
    btn.innerHTML = originalText || btn._originalContent || 'Generate';
    btn.disabled = false;
  }
}

// ─── COPY TO CLIPBOARD ───
async function copyToClipboard(text, successMsg = 'Copied to clipboard!') {
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMsg, 'success');
  } catch {
    // Fallback
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showToast(successMsg, 'success');
  }
}

// ─── DOWNLOAD TEXT FILE ───
function downloadTextFile(content, filename) {
  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
  showToast('File downloaded!', 'success');
}

// ─── FORMAT TEXT (strip leftover markdown) ───
function formatContent(text) {
  if (!text) return '';
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code style="background:rgba(0,229,255,0.1);padding:2px 6px;border-radius:4px;font-family:var(--font-mono);font-size:0.9em;">$1</code>')
    .split('\n')
    .map(line => line || '<br>')
    .join('\n');
}

// ─── CHECK API KEY ───
function requireApiKey() {
  const keys = getApiKeys();
  if (!keys.gemini) {
    showToast('Please configure your Gemini API key in Settings first.', 'error', 5000);
    setTimeout(() => { window.location.href = '/settings'; }, 2000);
    return false;
  }
  return keys;
}

// ─── ANIMATE NUMBERS ───
function animateNumber(el, target, suffix = '') {
  let start = 0;
  const duration = 1500;
  const step = (timestamp) => {
    if (!start) start = timestamp;
    const progress = Math.min((timestamp - start) / duration, 1);
    el.textContent = Math.floor(progress * target) + suffix;
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ─── INTERSECTION OBSERVER FOR ANIMATIONS ───
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.animationPlayState = 'running';
      entry.target.classList.add('in-view');
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.feature-card, .step-card, .card').forEach(el => {
  observer.observe(el);
});

// Make utilities globally available
window.GyanGuru = {
  showToast,
  setLoading,
  copyToClipboard,
  downloadTextFile,
  formatContent,
  requireApiKey,
  getApiKeys,
  Storage
};