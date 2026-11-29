// Both modes use the same full-width walking plane. Stations stay in the original interior.
import {mapWidth} from './workshop-world.js?v=engawa1';
export const WIDTH = mapWidth, HEIGHT = 120;
export const stations = [{ x: 66, y: 83 }, { x: 173, y: 83 }, { x: 292, y: 83 }];
const durations = [0.64, 1.52, 0.82];
export const hints = [
  'Take a molecular fragment from the left shelf.',
  'Bring the fragment to the synthesis bench.',
  'Place the crystal in the lit cabinet.',
  'Crystal filed. Visit the shelf for another sample.'
];
const limit = (v, low, high) => Math.min(high, Math.max(low, v));
export function createScene() {
  return { x: 108, y: 100, face: 1, distance: 0, moving: false, time: 0, progress: 0,
    task: null, route: [], destination: null, notice: hints[0], samples: 0 };
}
export function walkTo(s, x, y) {
  if (s.task) return;
  s.destination = null;
  s.route = [{ x: limit(x, 14, WIDTH-14), y: limit(y, 81, 114) }];
}
export function visit(s, index) {
  if (s.task) return;
  const dest = stations[index];
  s.destination = index;
  // Approach each instrument from the aisle, then turn to face the counter.
  s.route = Math.abs(dest.x - s.x) > 10
    ? [{ x: s.x, y: 98 }, { x: dest.x, y: 98 }, dest] : [dest];
}
export function interact(s) {
  const near = stations.findIndex(p => Math.hypot(p.x - s.x, p.y - s.y) < 35);
  if (near >= 0) visit(s, near);
  else s.notice = hints[s.progress];
}
function arrive(s) {
  const index = s.destination;
  s.destination = null;
  if (index === null) return;
  s.face = 3;
  if (s.progress === 3 && index === 0) s.progress = 0;
  if (s.progress !== index) { s.notice = hints[s.progress]; return; }
  s.task = { index, elapsed: 0 };
  s.notice = ['Picking up a fragment…', 'Fitting the bonds…', 'Filing the crystal…'][index];
}
function move(s, dx, dy) {
  s.x = limit(s.x + dx, 14, WIDTH-14);
  s.y = limit(s.y + dy, 81, 114);
  s.distance += Math.hypot(dx, dy);
  s.moving = true;
  s.face = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 2 : 1) : (dy > 0 ? 0 : 3);
}
export function advance(s, dt, dx = 0, dy = 0) {
  s.time += dt;
  s.moving = false;
  if (s.task) {
    s.task.elapsed += dt;
    if (s.task.elapsed >= durations[s.task.index]) {
      s.progress = s.task.index + 1;
      if (s.progress === 3) s.samples++;
      s.task = null;
      s.notice = hints[s.progress];
    }
    return;
  }
  const speed = 57 * dt;
  if (dx || dy) {
    s.route = []; s.destination = null;
    const magnitude = Math.hypot(dx, dy);
    move(s, dx * speed / magnitude, dy * speed / magnitude);
    return;
  }
  const dest = s.route[0];
  if (!dest) return;
  const vx = dest.x - s.x, vy = dest.y - s.y;
  const distance = Math.hypot(vx, vy), step = Math.min(distance, speed);
  if (distance > 0.01) move(s, vx * step / distance, vy * step / distance);
  if (distance <= speed) {
    s.route.shift();
    if (!s.route.length) arrive(s);
  }
}
export function demoStep(s, dt) {
  if (!s.task && !s.route.length) {
    if (s.progress < 3) visit(s, s.progress);
    else if (Math.hypot(s.x - 108, s.y - 100) > 0.1) walkTo(s, 108, 100);
    else return true;
  }
  advance(s, dt);
  return false;
}
// Sprites occupy 30 × 38 cells. Rows 0–3 are the player's four directions,
// 4–5 are the two workmates, and 6 contains the fragment, crystal and glint.
export function sprites(s) {
  const out = [];
  function add(col, row, x, y) { out.push([col, row, Math.round(x), Math.round(y)]); }
  const t = s.time, job = s.task;
  const phase = job ? Math.min(1, job.elapsed / durations[job.index]) : 0;
  const pulse = job ? Math.sin(Math.PI * phase) : 0;
  const working = job?.index === 1, filing = job?.index === 2;
  const benchX = 200 - (working ? 6 * pulse : 0);
  const keeperX = 314 - (filing ? 5 * pulse : 0);
  add(working ? Math.floor(phase * 6) % 2 : +(t % 3.4 > 2.65), 4, benchX, 82);
  add(filing ? +(phase > .12 && phase < .88) : +((t + .6) % 4.2 > 3.5), 5, keeperX, 83);
  const walkPhase = Math.floor(s.distance / 5) % 4;
  const pose = s.moving ? [0, 1, 2, 1][walkPhase] : 1;
  const bob = s.moving ? +(pose !== 1) : job ? Math.round(pulse) : +(t % 3.6 > 3.12);
  add(pose, s.face, s.x, s.y - bob);
  const handX = s.x + (s.face === 1 ? -8 : 8);
  const handY = s.y - 16 - bob;
  if (!job && (s.progress === 1 || s.progress === 2)) add(s.progress - 1, 6, handX, handY);
  if (job?.index === 0) add(0, 6, s.x + 7, s.y - 26 + phase * 10 - 3 * pulse);
  if (working) {
    if (phase < .63) add(0, 6, s.x + 8 + phase * 14, s.y - 20 - pulse * 8);
    else add(1, 6, s.x + 13, s.y - 23 - pulse * 6);
    if (phase > .3 && phase < .84) add(2, 6, s.x + 17 + (phase > .55 ? 3 : -4), s.y - 32);
  }
  if (filing) add(1, 6, s.x + 8 - 12 * phase, s.y - 16 - 14 * phase - 5 * pulse);
  if (s.samples) add(1, 6, 288, 53);
  return out;
}
