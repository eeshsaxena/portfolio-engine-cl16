// ══════════════════════════════════════════════════════════════════
//  EESH SAXENA PORTFOLIO — CL16-INSPIRED CURVED ARC SCROLL ENGINE
//  Complete JavaScript: preloader, curved path, cursor, nav overlay,
//  parallax, panel transitions, keyboard nav, and resize handling.
// ══════════════════════════════════════════════════════════════════

const VW = () => window.innerWidth;
const VH = () => window.innerHeight;

// ── PRELOADER ─────────────────────────────────────────────────────
const preloader = document.getElementById('preloader');
const preBar    = document.getElementById('pre-bar');
const preCount  = document.getElementById('pre-count');

let loadPct = 0;
const loadInterval = setInterval(() => {
  // Accelerate near end for snappy feel
  const step = loadPct < 70
    ? Math.random() * 14 + 2
    : Math.random() * 6 + 1;
  loadPct = Math.min(loadPct + step, 100);

  const pct = Math.floor(loadPct);
  preCount.textContent = pct;
  preBar.style.width = pct + '%';

  if (loadPct >= 100) {
    clearInterval(loadInterval);
    setTimeout(finishPreload, 500);
  }
}, 60);

function finishPreload() {
  preloader.classList.add('done');
  setTimeout(() => { preloader.style.display = 'none'; }, 900);
}

// ── CURSOR ────────────────────────────────────────────────────────
const curEl  = document.getElementById('cur');
const curFEl = document.getElementById('cur-f');
let mx = 0, my = 0, fx = 0, fy = 0;

document.addEventListener('mousemove', e => {
  mx = e.clientX; my = e.clientY;
  curEl.style.left = mx + 'px';
  curEl.style.top  = my + 'px';
});

(function lf() {
  fx += (mx - fx) * 0.12;
  fy += (my - fy) * 0.12;
  curFEl.style.left = fx + 'px';
  curFEl.style.top  = fy + 'px';
  requestAnimationFrame(lf);
})();

// Add hover effects for interactive elements
document.querySelectorAll('a, button, .dc, .lc, .pss-link, .tl').forEach(el => {
  el.addEventListener('mouseenter', () => {
    curFEl.classList.add('hover');
    curEl.classList.add('hover-big');
  });
  el.addEventListener('mouseleave', () => {
    curFEl.classList.remove('hover');
    curEl.classList.remove('hover-big');
  });
});

// ── CURVED ARC PATH ENGINE ────────────────────────────────────────
// Panels sit on an S-curve: x progresses linearly left→right
// while y oscillates with a sine wave for a flowing arc feel.

const world  = document.getElementById('world');
const panels = Array.from(document.querySelectorAll('.panel'));
const N      = panels.length;

// S-Curve: x = linear, y = sine oscillation
function bezierPoint(u) {
  const vw = VW(), vh = VH();
  const AY     = vh * 2.8;          // amplitude of vertical swing
  const totalX = vw * (N - 1) * 1.3;
  return {
    x: u * totalX,
    y: AY * Math.sin(u * 2 * Math.PI),
  };
}

// Reposition all panels along the curve
function repositionPanels() {
  panels.forEach((panel, i) => {
    const u   = N > 1 ? i / (N - 1) : 0;
    const pos = bezierPoint(u);
    panel.style.left   = pos.x + 'px';
    panel.style.top    = pos.y + 'px';
    panel.style.width  = VW() + 'px';
    panel.style.height = VH() + 'px';
  });
}
repositionPanels();

let targetT  = 0;
let currentT = 0;
const EASE   = 0.08;
const MAX_T  = N - 1;

function clamp(v, a, b) { return Math.max(a, Math.min(v, b)); }

// ── MOUSE WHEEL ───────────────────────────────────────────────────
const SCROLL_SPEED = 0.0012;
window.addEventListener('wheel', e => {
  e.preventDefault();
  targetT = clamp(targetT + e.deltaY * SCROLL_SPEED, 0, MAX_T);
}, { passive: false });

// ── TOUCH ─────────────────────────────────────────────────────────
let touchY0 = 0;
window.addEventListener('touchstart', e => { touchY0 = e.touches[0].clientY; }, { passive: true });
window.addEventListener('touchmove', e => {
  e.preventDefault();
  const dy = touchY0 - e.touches[0].clientY;
  touchY0 = e.touches[0].clientY;
  targetT = clamp(targetT + dy * SCROLL_SPEED * 2.5, 0, MAX_T);
}, { passive: false });

// ── KEYBOARD ──────────────────────────────────────────────────────
window.addEventListener('keydown', e => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowRight') targetT = clamp(targetT + 1, 0, MAX_T);
  if (e.key === 'ArrowUp'   || e.key === 'ArrowLeft')  targetT = clamp(targetT - 1, 0, MAX_T);
  if (e.key === 'End')   targetT = MAX_T;
  if (e.key === 'Home')  targetT = 0;
  // Page down / up for faster jumping
  if (e.key === 'PageDown') targetT = clamp(targetT + 2, 0, MAX_T);
  if (e.key === 'PageUp')   targetT = clamp(targetT - 2, 0, MAX_T);
});

// ── PROGRESS & UI ELEMENTS ────────────────────────────────────────
const prog       = document.getElementById('prog');
const scrollHint = document.getElementById('scroll-hint');
const vThumb     = document.getElementById('v-thumb');
const panelIndex = document.getElementById('panel-index');

// ── PARALLAX WITHIN EACH PANEL ────────────────────────────────────
function applyParallax(t) {
  panels.forEach((panel, i) => {
    const dt = t - i;
    if (Math.abs(dt) > 1.8) return;

    // Hero background parallax
    const bg = panel.querySelector('.bg-img');
    if (bg) {
      const pxX = -dt * VW() * 0.3;
      const pxY = -dt * VH() * 0.3;
      bg.style.transform = `translate(${pxX}px,${pxY}px) scale(1.15)`;
    }

    // Cinematic quote horizontal drift
    const quote = panel.querySelector('.cin-quote');
    if (quote) {
      const qX = dt * VW() * 0.06;
      quote.style.transform = `translateY(-46%) translateX(${qX}px)`;
    }

    // Hero text drift
    const heroTxt = panel.querySelector('.hero-text');
    if (heroTxt) {
      const hX = dt * VW() * 0.08;
      const hY = dt * VH() * 0.04;
      heroTxt.style.transform = `translate(${hX}px,${hY}px)`;
    }

    // Train-panel heading: CSS class-based show/hide
    const trainHead = panel.querySelector('.train-heading');
    if (trainHead) {
      trainHead.classList.toggle('th-active', Math.abs(dt) < 0.4);
    }

    // Project slideshow panels: fade in content
    const pssContent = panel.querySelector('.pss-content');
    if (pssContent) {
      const alpha = Math.max(0, 1 - Math.abs(dt) * 2.5);
      const ty = dt * 40;
      pssContent.style.transform = `translateY(${ty}px)`;
      pssContent.style.opacity   = alpha;
    }

    // Stagger card appearance for About/Skills panels
    const cards = panel.querySelectorAll('.dc, .lc');
    cards.forEach((card, ci) => {
      const delay = ci * 0.04;
      const cardAlpha = Math.max(0, 1 - Math.abs(dt + delay) * 3);
      const cardY = dt * 30;
      card.style.transform = `translateY(${cardY}px)`;
      card.style.opacity   = cardAlpha;
    });
  });
}

// ── SECTION TRANSITION ────────────────────────────────────────────
const transOverlay = document.getElementById('trans-overlay');
let lastRoundedT   = 0;
let wipeTimeout    = null;

function triggerWipe() {
  transOverlay.classList.remove('wipe');
  void transOverlay.offsetWidth; // force reflow
  transOverlay.classList.add('wipe');
  clearTimeout(wipeTimeout);
  wipeTimeout = setTimeout(() => transOverlay.classList.remove('wipe'), 900);
}

// ── PANEL INDEX LABEL ─────────────────────────────────────────────
// Map content panels (skip train panels) to display numbers
function getPanelDisplayIndex(t) {
  const i = Math.round(t);
  const id = panels[i] ? panels[i].id : '';
  // Simple map by position — show 1-based count
  const section = Math.round(t) + 1;
  return String(section).padStart(2, '0');
}

// ── MAIN RENDER LOOP ──────────────────────────────────────────────
function render() {
  currentT += (targetT - currentT) * EASE;
  if (Math.abs(targetT - currentT) < 0.0005) currentT = targetT;

  const t = currentT;

  // Camera follows the same Bézier arc as the panels
  const u   = MAX_T > 0 ? t / MAX_T : 0;
  const pos = bezierPoint(u);
  world.style.transform = `translate(${-pos.x}px,${-pos.y}px)`;

  // Progress bars & indicators
  const pct = MAX_T > 0 ? (t / MAX_T) : 0;
  prog.style.width = (pct * 100) + '%';
  if (vThumb) vThumb.style.top = (pct * 90) + '%';

  // Scroll hint disappears after first movement
  scrollHint.classList.toggle('gone', t > 0.1);

  // Panel index label
  if (panelIndex) {
    panelIndex.textContent = getPanelDisplayIndex(t);
  }

  // Section change → fire wipe transition
  const roundedT = Math.round(t);
  if (roundedT !== lastRoundedT) {
    lastRoundedT = roundedT;
    triggerWipe();
  }

  applyParallax(t);
  requestAnimationFrame(render);
}
render();

// ── RESIZE ───────────────────────────────────────────────────────
window.addEventListener('resize', () => {
  repositionPanels();
  targetT  = clamp(targetT, 0, MAX_T);
  currentT = clamp(currentT, 0, MAX_T);
});

// ── NAV OVERLAY ───────────────────────────────────────────────────
const navOverlay = document.getElementById('nav-overlay');
function openNav()  { navOverlay.classList.add('open'); }
function closeNav() { navOverlay.classList.remove('open'); }

document.getElementById('chapters-btn').addEventListener('click', openNav);
document.getElementById('menu-btn').addEventListener('click', openNav);
document.getElementById('nav-close').addEventListener('click', closeNav);
navOverlay.addEventListener('click', e => {
  if (e.target === navOverlay) closeNav();
});

// Chapter nav clicks — jump to that panel
document.querySelectorAll('.nav-ch[data-idx]').forEach(a => {
  a.addEventListener('click', () => {
    const idx = parseInt(a.dataset.idx);
    targetT = clamp(idx, 0, MAX_T);
    closeNav();
  });
});

// ── LOGO → HOME ───────────────────────────────────────────────────
document.getElementById('logo-link').addEventListener('click', e => {
  e.preventDefault();
  targetT = 0;
});

// ── FOOTER NAV JUMP LINKS ─────────────────────────────────────────
document.querySelectorAll('[data-jump]').forEach(a => {
  a.addEventListener('click', e => {
    e.preventDefault();
    const idx = parseInt(a.dataset.jump);
    targetT = clamp(idx, 0, MAX_T);
  });
});

// ── BACK TO TOP ───────────────────────────────────────────────────
const backTopBtn = document.getElementById('back-top');
if (backTopBtn) {
  backTopBtn.addEventListener('click', () => { targetT = 0; });
}

// ── HERO CTA / EXPLORE BUTTON ─────────────────────────────────────
// Jump to About panel on hero button click (if it exists)
const heroCTA = document.querySelector('.hero-cta');
if (heroCTA) {
  heroCTA.addEventListener('click', () => { targetT = 2; });
}

// ── KNOW (HIRE ME) BUTTON — pulsing glow ──────────────────────────
const knowBtn = document.getElementById('know-btn');
if (knowBtn) {
  // Animate the button in after preload
  setTimeout(() => {
    knowBtn.style.opacity = '1';
    knowBtn.style.transform = 'translateY(0)';
  }, 1200);
}

// ── SECTION CHAPTERS DROPDOWN (simple toggle) ─────────────────────
// The chapters button opens the full nav overlay
// Already wired above. No additional logic needed.

// ── KEYBOARD HINT (show once) ─────────────────────────────────────
let keyHintShown = false;
window.addEventListener('keydown', () => {
  if (!keyHintShown) {
    keyHintShown = true;
    scrollHint.classList.add('gone');
  }
}, { once: false });

// ── SECTION TITLES PARALLAX (train headings) ─────────────────────
// Already handled in applyParallax via .train-heading.th-active class toggling.

// ── REDUCED MOTION SUPPORT ───────────────────────────────────────
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (prefersReducedMotion) {
  // Skip animations — jump directly
  document.documentElement.style.setProperty('--ease-out', 'linear');
  finishPreload();
}

// ── DEBUG: Log panel count ────────────────────────────────────────
console.log(`%c ES PORTFOLIO — ${N} panels on arc path`, 'color:#e8002d;font-weight:bold;font-size:12px');
