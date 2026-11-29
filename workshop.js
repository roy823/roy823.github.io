import { WIDTH, HEIGHT, createScene, advance, visit, interact, walkTo, sprites } from './workshop-scene.js?v=engawa1';

const lab = document.querySelector('#workshop .lab-journey');
const map = lab.querySelector('.lab-map');
const demo = lab.querySelector('.lab-demo');
const still = demo.querySelector('source');
const canvas = lab.querySelector('canvas');
const ctx = canvas.getContext('2d');
const stations = lab.querySelector('.lab-stations');
const controls = lab.querySelector('.lab-controls');
const enter = lab.querySelector('.lab-enter');
const play = lab.querySelector('.lab-play');
const status = lab.querySelector('#lab-status');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const atlas = new Image();
const held = new Set();
const directions = {
  ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0],
  ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1]
};
let reportedSamples = 0;
let scene, tick = 0, last = 0, onScreen = true, demoOverride = null;
function syncDemo() {
  const paused = demoOverride ?? (reduced.matches || document.documentElement.hasAttribute('data-paused'));
  still.media = paused ? 'all' : 'not all';
  play.textContent = paused ? 'Play demo' : 'Stop demo';
  play.dataset.paused = String(paused);
}
function paint() {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  ctx.imageSmoothingEnabled = false;
  const actors = sprites(scene);
  ctx.fillStyle = 'rgba(32,20,36,.57)';
  for (const [, row, x, y] of actors) {
    if (row < 6) {
      ctx.beginPath(); ctx.ellipse(x, y, 8, 2, 0, 0, 2*Math.PI); ctx.fill();
    }
  }
  for (const [col, row, x, y] of actors) {
    ctx.drawImage(atlas, 30*col, 38*row, 30, 38, x-15, y-37, 30, 38);
  }
  if (status.textContent !== scene.notice) status.textContent = scene.notice;
  stations.dataset.next = String(scene.progress % 3);
  if (scene.samples > reportedSamples) {
    reportedSamples = scene.samples;
    lab.dispatchEvent(new Event('lab-sample-filed', {bubbles:true}));
  }
}
function stop() {
  cancelAnimationFrame(tick); tick = 0; last = 0; held.clear();
}
function render(now) {
  tick = 0;
  if (!scene || document.hidden || !onScreen || reduced.matches) return;
  let dx = 0, dy = 0;
  for (const key of held) { dx += directions[key][0]; dy += directions[key][1]; }
  advance(scene, last ? Math.min((now-last)/1000, .05) : 0, dx, dy);
  last = now;
  paint();
  tick = requestAnimationFrame(render);
}
function resume() {
  if (scene && !tick && onScreen && !document.hidden && !reduced.matches) tick = requestAnimationFrame(render);
}
function settle() {
  // A deliberate action still works in reduced-motion mode without playing a cutscene.
  if (reduced.matches && scene) {
    while (scene.route.length || scene.task) advance(scene, .05);
    paint();
  }
}
function start() {
  if (!scene) {
    scene = createScene(); reportedSamples = 0;
    demo.hidden = true; canvas.hidden = false;
    enter.textContent = 'Leave lab'; play.hidden = true;
    paint(); resume();
  }
  map.focus({preventScroll:true});
}
function leave() {
  stop(); scene = null;
  canvas.hidden = true; demo.hidden = false;
  enter.textContent = 'Enter lab'; play.hidden = false;
  status.textContent = ''; delete stations.dataset.next;
  lab.dispatchEvent(new Event('lab-journey-ended', {bubbles:true}));
}
play.addEventListener('click', () => { demoOverride = play.dataset.paused !== 'true'; syncDemo(); });
enter.addEventListener('click', () => scene ? leave() : start());
map.addEventListener('click', event => {
  if (!ctx || !atlas.naturalWidth) return;
  start();
  const target = event.target.closest('[data-station]');
  if (target) visit(scene, Number(target.dataset.station));
  else {
    const rect = map.getBoundingClientRect();
    walkTo(scene, (event.clientX-rect.left)/rect.width*WIDTH, (event.clientY-rect.top)/rect.height*HEIGHT);
  }
  settle();
});
lab.addEventListener('keydown', event => {
  if (!scene || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === 'Escape') { event.preventDefault(); leave(); return; }
  if (event.target !== map) return;
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  if (Object.hasOwn(directions, key)) {
    event.preventDefault();
    if (reduced.matches) { advance(scene, .17, ...directions[key]); paint(); }
    else {
      if (!held.has(key)) { advance(scene, .055, ...directions[key]); paint(); }
      held.add(key);
    }
  } else if ((key === ' ' || key === 'Enter' || key === 'e') && !event.repeat) {
    event.preventDefault(); interact(scene); settle();
  }
});
window.addEventListener('keyup', event => held.delete(event.key.length === 1 ? event.key.toLowerCase() : event.key));
map.addEventListener('blur', () => held.clear());
window.addEventListener('blur', () => held.clear());
document.addEventListener('visibilitychange', () => document.hidden ? stop() : resume());
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) resume(); else stop();
  }).observe(map);
}
function preferencesChanged() {
  demoOverride = null; syncDemo(); stop(); settle(); resume();
}
if (reduced.addEventListener) reduced.addEventListener('change', preferencesChanged);
else reduced.addListener(preferencesChanged);
document.querySelector('.motion-toggle').addEventListener('click', () => { demoOverride = null; syncDemo(); });
syncDemo();
enter.hidden = true; controls.hidden = false;
if (ctx) {
  atlas.onload = () => { enter.hidden = false; stations.hidden = false; lab.dispatchEvent(new Event('lab-journey-ready')); };
  atlas.src = new URL('./assets/lab-actors.png', import.meta.url).href;
}

lab.addEventListener('lab-journey-open', () => { if (atlas.naturalWidth && ctx) start(); });
