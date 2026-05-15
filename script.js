// ─── CURSOR ───────────────────────────────────────────────────────────────────
const cursor = document.getElementById('custom-cursor');
const follower = document.getElementById('cursor-follower');
let mx = 0, my = 0, fx = 0, fy = 0;

document.addEventListener('mousemove', e => {
  mx = e.clientX; my = e.clientY;
  cursor.style.left = mx + 'px';
  cursor.style.top  = my + 'px';
});

(function animFollower() {
  fx += (mx - fx) * 0.12;
  fy += (my - fy) * 0.12;
  follower.style.left = fx + 'px';
  follower.style.top  = fy + 'px';
  requestAnimationFrame(animFollower);
})();

document.querySelectorAll('a, button').forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursor.style.transform = 'translate(-50%,-50%) scale(2)';
    cursor.style.background = '#e8002d';
    follower.style.width = '56px';
    follower.style.height = '56px';
    follower.style.borderColor = 'rgba(232,0,45,0.5)';
  });
  el.addEventListener('mouseleave', () => {
    cursor.style.transform = 'translate(-50%,-50%) scale(1)';
    cursor.style.background = '#e8002d';
    follower.style.width = '36px';
    follower.style.height = '36px';
    follower.style.borderColor = 'rgba(255,255,255,0.4)';
  });
});

// ─── HORIZONTAL SCROLL ────────────────────────────────────────────────────────
const track = document.getElementById('scroll-track');
const panels = Array.from(document.querySelectorAll('.panel'));
const progressBar = document.getElementById('progress-bar');
let currentIndex = 0;
let isAnimating = false;
let totalPanels = panels.length;

function goToPanel(index, smooth = true) {
  index = Math.max(0, Math.min(index, totalPanels - 1));
  currentIndex = index;
  const offset = -index * 100;
  track.style.transition = smooth ? 'transform 0.85s cubic-bezier(0.77,0,0.175,1)' : 'none';
  track.style.transform = `translateX(${offset}vw)`;
  progressBar.style.width = ((index / (totalPanels - 1)) * 100) + '%';
  panels.forEach((p, i) => p.classList.toggle('in-view', i === index));
  // unlock after transition
  if (smooth) {
    isAnimating = true;
    setTimeout(() => { isAnimating = false; }, 900);
  }
}

// Wheel
let wheelAccum = 0;
window.addEventListener('wheel', e => {
  if (isAnimating) return;
  e.preventDefault();
  wheelAccum += e.deltaY;
  if (Math.abs(wheelAccum) > 60) {
    goToPanel(currentIndex + (wheelAccum > 0 ? 1 : -1));
    wheelAccum = 0;
  }
}, { passive: false });

// Keyboard
window.addEventListener('keydown', e => {
  if (isAnimating) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') goToPanel(currentIndex + 1);
  if (e.key === 'ArrowLeft'  || e.key === 'ArrowUp')   goToPanel(currentIndex - 1);
});

// Touch
let touchStartX = 0;
window.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
window.addEventListener('touchend', e => {
  if (isAnimating) return;
  const dx = touchStartX - e.changedTouches[0].clientX;
  if (Math.abs(dx) > 50) goToPanel(currentIndex + (dx > 0 ? 1 : -1));
});

// Anchor links
document.querySelectorAll('a[href^="#section-"]').forEach(a => {
  a.addEventListener('click', e => {
    e.preventDefault();
    const id = a.getAttribute('href').slice(1);
    const idx = panels.findIndex(p => p.id === id);
    if (idx !== -1) { goToPanel(idx); closeNav(); }
  });
});

// Hero CTA
document.getElementById('know-the-man-btn').addEventListener('click', e => {
  e.preventDefault();
  goToPanel(1);
});

// ─── NAV OVERLAY ──────────────────────────────────────────────────────────────
const navOverlay = document.getElementById('nav-overlay');

function openNav()  { navOverlay.classList.add('open'); }
function closeNav() { navOverlay.classList.remove('open'); }

document.getElementById('open-nav').addEventListener('click', openNav);
document.getElementById('close-nav').addEventListener('click', closeNav);

navOverlay.addEventListener('click', e => {
  if (e.target === navOverlay) closeNav();
});

// ─── COOKIE BANNER ────────────────────────────────────────────────────────────
const banner = document.getElementById('cookie-banner');
document.getElementById('cookie-accept').addEventListener('click', () => {
  banner.style.opacity = '0';
  banner.style.transform = 'translateY(20px)';
  banner.style.transition = 'opacity 0.4s, transform 0.4s';
  setTimeout(() => banner.remove(), 420);
});
document.getElementById('cookie-reject').addEventListener('click', () => {
  banner.style.opacity = '0';
  banner.style.transform = 'translateY(20px)';
  banner.style.transition = 'opacity 0.4s, transform 0.4s';
  setTimeout(() => banner.remove(), 420);
});

// ─── INIT ─────────────────────────────────────────────────────────────────────
goToPanel(0, false);
panels[0].classList.add('in-view');
