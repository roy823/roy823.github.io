'use strict';

// Optional enhancements; text, links, and disclosure notes also work without JS.
const themeToggle = document.querySelector('.theme-toggle');
function syncThemeLabel() {
  const night = document.documentElement.dataset.theme === 'night';
  themeToggle.setAttribute('aria-label', night ? 'Use day theme' : 'Use night theme');
  themeToggle.title = night ? 'Back to daylight' : 'After hours';
  document.querySelector('meta[name="theme-color"]').content = night ? '#12111c' : '#f8f5ef';
}
themeToggle.hidden = false;
syncThemeLabel();
themeToggle.addEventListener('click', () => {
  const night = document.documentElement.dataset.theme !== 'night';
  if (night) document.documentElement.dataset.theme = 'night';
  else document.documentElement.dataset.theme = 'day';
  try { localStorage.setItem('cx-palette', night ? 'night' : 'day'); } catch (_) {}
  syncThemeLabel();
});

const figureDialog = document.querySelector('.figure-dialog');
let figureTrigger;
document.querySelectorAll('[data-figure]').forEach(link => {
  link.addEventListener('click', event => {
    if (typeof figureDialog.showModal !== 'function' || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    figureTrigger = link;
    const img = figureDialog.querySelector('img');
    img.src = link.getAttribute('href');
    figureDialog.querySelector('.original-link').href = img.src;
    img.alt = link.querySelector('img').alt;
    figureDialog.querySelector('#figure-caption').textContent = link.dataset.caption;
    figureDialog.showModal();
  });
});
figureDialog.querySelector('.dialog-close').addEventListener('click', () => figureDialog.close());
figureDialog.addEventListener('close', () => figureTrigger?.focus());

// The original homepage's Touhou motif lives here, out of the reading flow.
const extra = document.querySelector('.extra-dialog');
const secret = document.querySelector('.secret-toggle');
const canvas = extra.querySelector('canvas');
const ctx = canvas.getContext('2d');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let animationFrame = 0;
function drawPattern(t) {
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  // Two sources share the same curve, winding in opposite directions.
  const sources = [
    {x: w * .31, y: h * .45, turn: -1, tint: [185, 200, 237]},
    {x: w * .69, y: h * .55, turn: 1, tint: [231, 141, 114]}
  ];
  for (const {x, y, turn, tint} of sources) {
    const halo = ctx.createRadialGradient(x, y, 5, x, y, h * .32);
    halo.addColorStop(0, 'rgba(' + tint.join(',') + ',.1)');
    halo.addColorStop(1, 'rgba(' + tint.join(',') + ',0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, w, h);
    for (let ring = 0; ring < 13; ring++) {
      const r = 24 + ((ring * 21 + t * 17) % 273);
      const alpha = .82 * Math.sin(Math.PI * (r - 24) / 273);
      ctx.fillStyle = 'rgba(' + tint.join(',') + ',' + alpha + ')';
      ctx.beginPath();
      for (let arm = 0; arm < 7; arm++) {
        const angle = arm * Math.PI * 2 / 7 + turn * (r * .008 + t * .1);
        const px = x + r * Math.cos(angle);
        const py = y + .85 * r * Math.sin(angle);
        ctx.moveTo(px, py);
        ctx.ellipse(px, py, 1.75, 4.4, angle + turn * .64, 0, 2 * Math.PI);
      }
      ctx.fill();
    }
  }
  // Kaguya's crescent and a three-stroke plume for Mokou sit at the two origins.
  ctx.save();
  ctx.translate(sources[0].x, sources[0].y);
  ctx.fillStyle = '#f4e6c6';
  ctx.beginPath();
  ctx.moveTo(6, -14);
  ctx.bezierCurveTo(-16, -18, -23, 10, -5, 16);
  ctx.bezierCurveTo(3, 19, 11, 14, 14, 8);
  ctx.bezierCurveTo(-4, 17, -15, -5, 6, -14);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(sources[1].x, sources[1].y);
  ctx.strokeStyle = '#f4bd99';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-9, 13); ctx.bezierCurveTo(-4, 4, 6, 2, 10, -14);
  ctx.moveTo(-4, 7); ctx.bezierCurveTo(-10, 3, -9, -2, -9, -6);
  ctx.moveTo(0, 3); ctx.bezierCurveTo(7, 3, 12, -1, 16, -7);
  ctx.stroke();
  ctx.restore();
}
function stopPattern() { cancelAnimationFrame(animationFrame); animationFrame = 0; }
function playPattern() {
  stopPattern();
  if (reducedMotion.matches) { drawPattern(3); return; }
  const start = performance.now();
  function frame(now) {
    if (!extra.open || document.hidden) { stopPattern(); return; }
    const seconds = (now - start) / 1000;
    drawPattern(Math.min(seconds, 8));
    if (seconds < 8) animationFrame = requestAnimationFrame(frame);
    else animationFrame = 0;
  }
  animationFrame = requestAnimationFrame(frame);
}
if (ctx && typeof extra.showModal === 'function') {
  secret.hidden = false;
  secret.addEventListener('click', () => { extra.showModal(); playPattern(); });
  extra.querySelector('.replay').addEventListener('click', playPattern);
  extra.querySelector('.extra-close').addEventListener('click', () => extra.close());
  extra.addEventListener('close', () => { stopPattern(); secret.focus(); });
  reducedMotion.addEventListener('change', () => { if (extra.open) playPattern(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopPattern(); });
}
for (const dialog of [figureDialog, extra]) {
  dialog.addEventListener('click', event => {
    const r = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom)) dialog.close();
  });
}

// Give readers a persistent pause control for the lower-page scientific motifs.
const motionToggles = document.querySelectorAll('.motion-toggle');
const specimens = document.querySelectorAll('.specimen-svg');
let motionChoice;
try { motionChoice = localStorage.getItem('cx-motion'); } catch (_) {}

function syncMotion() {
  const paused = motionChoice === 'paused' || (motionChoice !== 'playing' && reducedMotion.matches);
  document.documentElement.toggleAttribute('data-paused', paused);
  for (const svg of specimens) {
    if (paused) svg.pauseAnimations();
    else svg.unpauseAnimations();
  }
  document.documentElement.setAttribute('data-motion-ready', '');
  for (const button of motionToggles) {
    const item = button.classList.contains('specimen-toggle') ? 'animation' : 'background';
    button.textContent = (paused ? 'Play ' : 'Pause ') + item;
    button.hidden = false;
  }
}
for (const button of motionToggles) {
  button.addEventListener('click', () => {
    motionChoice = document.documentElement.hasAttribute('data-paused') ? 'playing' : 'paused';
    try { localStorage.setItem('cx-motion', motionChoice); } catch (_) {}
    syncMotion();
  });
}
syncMotion();
reducedMotion.addEventListener('change', syncMotion);
