// ─── CURSOR ───────────────────────────────────────────────────────────────────
const cursor = document.getElementById('custom-cursor');
const follower = document.getElementById('cursor-follower');
let mx = 0, my = 0, fx = 0, fy = 0;
document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; cursor.style.left = mx+'px'; cursor.style.top = my+'px'; });
(function animF(){ fx+=(mx-fx)*0.12; fy+=(my-fy)*0.12; follower.style.left=fx+'px'; follower.style.top=fy+'px'; requestAnimationFrame(animF); })();
document.querySelectorAll('a,button').forEach(el=>{
  el.addEventListener('mouseenter',()=>{ cursor.style.transform='translate(-50%,-50%) scale(2)'; follower.style.width='56px'; follower.style.height='56px'; follower.style.borderColor='rgba(232,0,45,0.5)'; });
  el.addEventListener('mouseleave',()=>{ cursor.style.transform='translate(-50%,-50%) scale(1)'; follower.style.width='36px'; follower.style.height='36px'; follower.style.borderColor='rgba(255,255,255,0.4)'; });
});

// ─── HORIZONTAL SCROLL ────────────────────────────────────────────────────────
const track = document.getElementById('scroll-track');
const panels = Array.from(document.querySelectorAll('.panel'));
const progressBar = document.getElementById('progress-bar');
let currentIndex = 0, isAnimating = false;
const totalPanels = panels.length;

function goToPanel(index, smooth=true){
  index = Math.max(0, Math.min(index, totalPanels-1));
  currentIndex = index;
  track.style.transition = smooth ? 'transform 0.85s cubic-bezier(0.77,0,0.175,1)' : 'none';
  track.style.transform = `translateX(${-index * 100}vw)`;
  progressBar.style.width = ((index/(totalPanels-1))*100)+'%';
  panels.forEach((p,i) => p.classList.toggle('in-view', i===index));
  // Start/stop gallery animation
  if(panels[index] && panels[index].id === 'section-gallery') startGallery();
  else stopGallery();
  if(smooth){ isAnimating=true; setTimeout(()=>{ isAnimating=false; },900); }
}

let wheelAccum = 0;
window.addEventListener('wheel', e=>{ if(isAnimating) return; e.preventDefault(); wheelAccum+=e.deltaY; if(Math.abs(wheelAccum)>60){ goToPanel(currentIndex+(wheelAccum>0?1:-1)); wheelAccum=0; } },{passive:false});
window.addEventListener('keydown', e=>{ if(isAnimating)return; if(e.key==='ArrowRight'||e.key==='ArrowDown') goToPanel(currentIndex+1); if(e.key==='ArrowLeft'||e.key==='ArrowUp') goToPanel(currentIndex-1); });
let touchStartX=0;
window.addEventListener('touchstart',e=>{ touchStartX=e.touches[0].clientX; },{passive:true});
window.addEventListener('touchend',e=>{ if(isAnimating)return; const dx=touchStartX-e.changedTouches[0].clientX; if(Math.abs(dx)>50) goToPanel(currentIndex+(dx>0?1:-1)); });
document.querySelectorAll('a[href^="#section-"]').forEach(a=>{ a.addEventListener('click',e=>{ e.preventDefault(); const id=a.getAttribute('href').slice(1); const idx=panels.findIndex(p=>p.id===id); if(idx!==-1){goToPanel(idx);closeNav();} }); });
document.getElementById('know-the-man-btn').addEventListener('click',e=>{ e.preventDefault(); goToPanel(1); });

// ─── NAV OVERLAY ──────────────────────────────────────────────────────────────
const navOverlay = document.getElementById('nav-overlay');
function openNav(){ navOverlay.classList.add('open'); }
function closeNav(){ navOverlay.classList.remove('open'); }
document.getElementById('open-nav').addEventListener('click', openNav);
document.getElementById('close-nav').addEventListener('click', closeNav);
navOverlay.addEventListener('click', e=>{ if(e.target===navOverlay) closeNav(); });

// ─── COOKIE BANNER ────────────────────────────────────────────────────────────
const banner = document.getElementById('cookie-banner');
function dismissBanner(){ banner.style.transition='opacity 0.4s,transform 0.4s'; banner.style.opacity='0'; banner.style.transform='translateY(20px)'; setTimeout(()=>banner.remove(),420); }
document.getElementById('cookie-accept').addEventListener('click', dismissBanner);
document.getElementById('cookie-reject').addEventListener('click', dismissBanner);

// ─── CINEMATIC GALLERY ANIMATION ─────────────────────────────────────────────
const canvas   = document.getElementById('streak-canvas');
const ctx      = canvas.getContext('2d');
const galCar   = document.getElementById('gallery-car');
const galCap   = document.getElementById('gallery-caption');
const gPhotos  = Array.from(document.querySelectorAll('.gphoto'));

const CAPTIONS = [
  'Monza — September 2019',
  'Belgium — September 2019',
  'Bahrain — March 2022',
  'Monaco — May 2023',
  'Monza — September 2024',
];

// Speed streak data
const STREAK_COUNT = 28;
let streaks = [];

function initStreaks(){
  streaks = [];
  for(let i=0; i<STREAK_COUNT; i++){
    streaks.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      len: 60 + Math.random() * 220,
      speed: 4 + Math.random() * 10,
      alpha: 0.04 + Math.random() * 0.13,
      width: 0.5 + Math.random() * 2,
    });
  }
}

function resizeCanvas(){
  canvas.width  = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;
  initStreaks();
}

// Photo parallax state
const photoState = gPhotos.map((_,i)=>({
  baseX: [18, 40, 66][i],   // % of viewport
  baseY: [48, 30, 52][i],
  offY: 0,
  targetOffY: 0,
  depth: parseFloat(gPhotos[i].dataset.depth || 1),
  dir: i%2===0 ? 1 : -1,
  phase: i * (Math.PI * 2/3),
}));

// Car state
let carX = -300;
const CAR_SPEED = 1.8;   // px per frame
let captionIndex = 0;
let captionTimer = 0;

let galleryRAF = null;
let galleryT   = 0;

function galleryTick(){
  galleryT++;

  // ── streak canvas ──────────────────────────────────
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  streaks.forEach(s=>{
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(s.x + s.len, s.y);
    const grad = ctx.createLinearGradient(s.x, s.y, s.x+s.len, s.y);
    grad.addColorStop(0, `rgba(255,255,255,0)`);
    grad.addColorStop(0.5, `rgba(255,255,255,${s.alpha})`);
    grad.addColorStop(1, `rgba(255,255,255,0)`);
    ctx.strokeStyle = grad;
    ctx.lineWidth = s.width;
    ctx.stroke();
    s.x -= s.speed;
    if(s.x + s.len < 0) s.x = canvas.width + Math.random()*200;
  });

  // ── floating photos (slow sine wave drift) ────────
  gPhotos.forEach((el, i)=>{
    const st = photoState[i];
    const driftY = Math.sin(galleryT * 0.008 + st.phase) * 18 * st.depth;
    const driftX = Math.cos(galleryT * 0.005 + st.phase) * 8  * st.depth;
    el.style.transform = `translate(${driftX}px, ${driftY}px)`;
  });

  // ── F1 car sweep ──────────────────────────────────
  carX += CAR_SPEED;
  if(carX > window.innerWidth + 320) carX = -320;
  galCar.style.transform = `translateX(${carX}px)`;

  // ── caption cycling ───────────────────────────────
  captionTimer++;
  if(captionTimer > 260){
    captionTimer = 0;
    galCap.style.opacity = '0';
    setTimeout(()=>{
      captionIndex = (captionIndex+1) % CAPTIONS.length;
      galCap.textContent = CAPTIONS[captionIndex];
      galCap.style.opacity = '1';
    }, 650);
  }

  galleryRAF = requestAnimationFrame(galleryTick);
}

function startGallery(){
  if(galleryRAF) return;
  resizeCanvas();
  carX = -320;
  galleryTick();
}
function stopGallery(){
  if(galleryRAF){ cancelAnimationFrame(galleryRAF); galleryRAF=null; }
}

window.addEventListener('resize', ()=>{ if(galleryRAF) resizeCanvas(); });

// ─── INIT ─────────────────────────────────────────────────────────────────────
goToPanel(0, false);
panels[0].classList.add('in-view');
