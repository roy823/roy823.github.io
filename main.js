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
  const cx = w / 2, cy = h / 2;
  for (let ring = 0; ring < 17; ring++) {
    const r = ((ring * 21 + t * 23) % 350) + 9;
    const fade = Math.max(0, 1 - r / 375);
    for (let petal = 0; petal < 12; petal++) {
      const a = petal * Math.PI / 6 + ring * .19 + t * .21;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r * .84;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = ring % 2 ? `rgba(199,125,255,${fade})` : `rgba(255,144,183,${fade})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, 2.1, 5.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.fillStyle = '#e3caff';
  ctx.font = '25px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('☆', cx, cy);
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
const motionToggle = document.querySelector('.motion-toggle');
function syncMotion() {
  const paused = document.documentElement.hasAttribute('data-paused');
  motionToggle.textContent = paused ? 'Resume background' : 'Pause background';
  motionToggle.setAttribute('aria-pressed', String(paused));
  motionToggle.hidden = reducedMotion.matches;
}
try {
  if (localStorage.getItem('cx-motion') === 'paused') {
    document.documentElement.setAttribute('data-paused', '');
  }
} catch (_) {}
syncMotion();
reducedMotion.addEventListener('change', syncMotion);
motionToggle.addEventListener('click', () => {
  const paused = document.documentElement.toggleAttribute('data-paused');
  try { localStorage.setItem('cx-motion', paused ? 'paused' : 'playing'); } catch (_) {}
  syncMotion();
});
