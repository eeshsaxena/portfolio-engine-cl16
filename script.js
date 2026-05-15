// ══════════════════════════════════════════════════════════════
//  CL16 — CURVED ARC SCROLL ENGINE
//  Panels are placed along a quadratic Bézier arc.
//  Scroll → moves world along the same arc, giving a curvature
//  feel — like one giant wallpaper viewed through a flowing path.
// ══════════════════════════════════════════════════════════════

const VW = () => window.innerWidth;
const VH = () => window.innerHeight;

// ── CURSOR ────────────────────────────────────────────────────
const curEl  = document.getElementById('cur');
const curFEl = document.getElementById('cur-f');
let mx=0,my=0,fx=0,fy=0;
document.addEventListener('mousemove',e=>{
  mx=e.clientX; my=e.clientY;
  curEl.style.left=mx+'px'; curEl.style.top=my+'px';
});
(function lf(){
  fx+=(mx-fx)*.11; fy+=(my-fy)*.11;
  curFEl.style.left=fx+'px'; curFEl.style.top=fy+'px';
  requestAnimationFrame(lf);
})();
document.querySelectorAll('a,button').forEach(el=>{
  el.addEventListener('mouseenter',()=>{ curFEl.style.width='52px';curFEl.style.height='52px';curFEl.style.borderColor='rgba(232,0,45,.45)'; });
  el.addEventListener('mouseleave',()=>{ curFEl.style.width='32px';curFEl.style.height='32px';curFEl.style.borderColor='rgba(255,255,255,.3)'; });
});

// ── CURVED ARC PATH ENGINE ────────────────────────────────────
// We define a quadratic Bézier arc across the full "world" space.
// Panels are placed at evenly-spaced t-values along this curve.
// The camera (world transform) follows the exact same curve.
// Result: scrolling feels like gliding along a sweeping arc —
// one giant wallpaper, not a straight diagonal line.

const world  = document.getElementById('world');
const panels = Array.from(document.querySelectorAll('.panel'));
const N      = panels.length;

// ── SINE-ARCH PATH DEFINITION ────────────────────────────────
// Instead of a one-directional Bézier, we use a sine arch:
//   path(u) = diagonal(u)  +  sin(π·u) · SWING · perpendicular
//
// sin(π·u) is 0 at start, peaks at u=0.5 (midpoint), returns to 0 at end.
// This means the path swings strongly to the side, then comes BACK
// in the same direction — exactly "increases then decreases."
//
// The swing is perpendicular to the SE diagonal → NE direction (right & slightly up).
// SWING controls how many viewport-widths the path bulges off the diagonal.
const SWING = 2.5;
const SPACING = 0.72; // panels are 72% of a viewport apart — closer together

function bezierPoint(u){
  const vw = VW(), vh = VH();
  const ex = (N - 1) * vw * SPACING;
  const ey = (N - 1) * vh * SPACING;

  // Straight diagonal baseline
  const bx = u * ex;
  const by = u * ey;

  // Arch via sin(π·√u):
  //   sin(π·u)   peaks at u=0.5  → feels flat at the very start
  //   sin(π·√u)  peaks at u=0.25 → curvature is felt immediately on first scroll
  // Both are 0 at u=0 and u=1 (returns to diagonal), but √u front-loads the swing.
  const arch = Math.sin(Math.PI * Math.sqrt(u)) * SWING * vw;

  return {
    x: bx + arch,
    y: by - arch * 0.35   // slight upward component for depth
  };
}

// Panel i sits at curve parameter u = i / (N-1)
// Place each panel at its curve position
function repositionPanels(){
  panels.forEach((panel, i) => {
    const u   = N > 1 ? i / (N - 1) : 0;
    const pos = bezierPoint(u);
    panel.style.left = pos.x + 'px';
    panel.style.top  = pos.y + 'px';
    // Override the inline vw/vh units that were set in HTML
    panel.style.width  = VW() + 'px';
    panel.style.height = VH() + 'px';
  });
}
// Initial placement on load
repositionPanels();

let targetT  = 0;
let currentT = 0;
const EASE   = 0.08;
const MAX_T  = N - 1;

function clamp(v,a,b){ return Math.max(a,Math.min(v,b)); }

// ── MOUSE WHEEL ───────────────────────────────────────────────
const SCROLL_SPEED = 0.0012;
window.addEventListener('wheel', e=>{
  e.preventDefault();
  targetT = clamp(targetT + e.deltaY * SCROLL_SPEED, 0, MAX_T);
},{passive:false});

// ── TOUCH ─────────────────────────────────────────────────────
let touchY0 = 0;
window.addEventListener('touchstart',e=>{ touchY0 = e.touches[0].clientY; },{passive:true});
window.addEventListener('touchmove',e=>{
  e.preventDefault();
  const dy = touchY0 - e.touches[0].clientY;
  touchY0 = e.touches[0].clientY;
  targetT = clamp(targetT + dy * SCROLL_SPEED * 2, 0, MAX_T);
},{passive:false});

// ── KEYBOARD ──────────────────────────────────────────────────
window.addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'||e.key==='ArrowRight') targetT=clamp(targetT+0.85,0,MAX_T);
  if(e.key==='ArrowUp'  ||e.key==='ArrowLeft')  targetT=clamp(targetT-0.85,0,MAX_T);
  if(e.key==='End')   targetT=MAX_T;
  if(e.key==='Home')  targetT=0;
});

// ── PROGRESS & SCROLL HINT ────────────────────────────────────
const prog      = document.getElementById('prog');
const scrollHint= document.getElementById('scroll-hint');

// ── PARALLAX within each panel ────────────────────────────────
function applyParallax(t){
  panels.forEach((panel, i)=>{
    const dt = t - i;
    if(Math.abs(dt) > 1.5) return;

    const bg = panel.querySelector('.bg-img');
    if(bg){
      const pxX = -dt * VW() * 0.3;
      const pxY = -dt * VH() * 0.3;
      bg.style.transform = `translate(${pxX}px,${pxY}px) scale(1.15)`;
    }

    const quote = panel.querySelector('.cin-quote');
    if(quote){
      const qX = dt * VW() * 0.08;
      quote.style.transform = `translateY(-46%) translateX(${qX}px)`;
    }

    const heroTxt = panel.querySelector('.hero-text');
    if(heroTxt){
      const hX = dt * VW() * 0.1;
      const hY = dt * VH() * 0.05;
      heroTxt.style.transform = `translate(${hX}px,${hY}px)`;
    }

    // Train-panel heading: slides left → right as you scroll through
    // dt = -0.5 → text off-screen left, dt=0 → centred, dt=+0.5 → off-screen right
    const trainHead = panel.querySelector('.train-heading');
    if(trainHead){
      const tx = dt * VW() * 1.8;
      trainHead.style.transform = `translateY(-50%) translateX(${tx}px)`;
    }

    // Depth-scatter project cards — 3D circular depth orbit
    // Each card moves on a curved arc (not flat line) with rotateY + scale
    panel.querySelectorAll('.proj-scatter-item').forEach(item => {
      const sx  = parseFloat(item.dataset.sx ?? 0.5);
      const sy  = parseFloat(item.dataset.sy ?? 0.15);

      // X: linear but speed-weighted
      const tx = -dt * VW() * sx;

      // Y: quadratic arc — items dip/rise as they pass through center
      // dt=0 → ty=0 (at rest); dt=±1 → ty = positive (arc low)
      const ty = (dt * dt * VH() * 0.25) - (dt * VH() * sy);

      // Depth: Z oscillates giving circular feel
      // foreground (sx≈1) goes deeper; background (sx≈0.2) stays flat
      const tz = Math.sin(dt * Math.PI * 0.5) * 280 * sx;

      // Scale: items are smaller when off-center (approaching/leaving)
      const scale = 1 - Math.abs(dt) * 0.22 * (1 - sx * 0.5);

      // Y-axis rotation: background rotates more (parallax perspective)
      const rotY = dt * 18 * (1.2 - sx);

      item.style.transform =
        `translate(${tx}px, ${ty}px) translateZ(${tz}px)
         rotateY(${rotY}deg) scale(${Math.max(0.5, scale)})`;
    });
  });
}

// ── MAIN RENDER LOOP ──────────────────────────────────────────
function render(){
  currentT += (targetT - currentT) * EASE;
  if(Math.abs(targetT - currentT) < 0.0005) currentT = targetT;

  const t = currentT;

  // Camera follows the same Bézier arc as the panels
  const u   = MAX_T > 0 ? t / MAX_T : 0;
  const pos = bezierPoint(u);
  world.style.transform = `translate(${-pos.x}px,${-pos.y}px)`;

  // Progress bars
  const pct = MAX_T > 0 ? (t / MAX_T) : 0;
  prog.style.width = (pct * 100) + '%';

  // Vertical scroll thumb (84% of track is the travel range)
  const vThumb = document.getElementById('v-thumb');
  if(vThumb) vThumb.style.top = (pct * 84) + '%';


  // Scroll hint
  scrollHint.classList.toggle('gone', t > 0.1);

  applyParallax(t);
  requestAnimationFrame(render);
}
render();

// ── RESIZE: recompute all pixel positions ─────────────────────
window.addEventListener('resize',()=>{
  repositionPanels();
  targetT  = clamp(targetT, 0, MAX_T);
  currentT = clamp(currentT, 0, MAX_T);
});

// ── NAV OVERLAY ───────────────────────────────────────────────
const navOverlay = document.getElementById('nav-overlay');
function openNav(){ navOverlay.classList.add('open'); }
function closeNav(){ navOverlay.classList.remove('open'); }
document.getElementById('chapters-btn').addEventListener('click', openNav);
document.getElementById('menu-btn').addEventListener('click', openNav);
document.getElementById('nav-close').addEventListener('click', closeNav);
navOverlay.addEventListener('click',e=>{ if(e.target===navOverlay) closeNav(); });

// Chapter nav clicks jump to that section index
document.querySelectorAll('.nav-ch[data-idx]').forEach(a=>{
  a.addEventListener('click',()=>{
    const idx = parseInt(a.dataset.idx);
    targetT = clamp(idx, 0, MAX_T);
    closeNav();
  });
});

// "Hire Me" button → mailto (let the browser handle it)
// no preventDefault needed

// Logo → home
document.getElementById('logo-link').addEventListener('click',e=>{
  e.preventDefault();
  targetT = 0;
});

// ── FOOTER NAV JUMP LINKS ─────────────────────────────────────
document.querySelectorAll('[data-jump]').forEach(a=>{
  a.addEventListener('click',e=>{
    e.preventDefault();
    const idx = parseInt(a.dataset.jump);
    targetT = clamp(idx, 0, MAX_T);
  });
});
