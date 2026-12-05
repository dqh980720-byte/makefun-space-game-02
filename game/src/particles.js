// Particles for HELIOFALL: engine trail, mining sparks, flare embers
// and slingshot streaks. All lightweight THREE.Points clouds updated
// in place — no per-frame allocation.
import * as THREE from 'three';
import { makeRng } from './random.js';

export function newParticles(scene) {
  const rng = makeRng(99);
  const trail = makeTrail(scene, 90);
  const sparks = makeBurstPool(scene, 120, 0xffc46a);
  const embers = makeEmberField(scene, 300, rng);
  return { trail, sparks, embers, rng };
}

// Engine trail: a fading line of the ship's recent positions.
function makeTrail(scene, length) {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(length * 3);
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.LineBasicMaterial({ color: 0x7fd4ff, transparent: true, opacity: 0.75 });
  const line = new THREE.Line(geo, mat);
  line.frustumCulled = false;
  scene.add(line);
  return { line, positions, length, head: 0, count: 0 };
}

export function pushTrail(trail, x, y, z) {
  const i = trail.head;
  trail.positions[i * 3] = x;
  trail.positions[i * 3 + 1] = y;
  trail.positions[i * 3 + 2] = z;
  trail.head = (trail.head + 1) % trail.length;
  if (trail.count < trail.length) trail.count += 1;
  // Reorder so the line draws oldest -> newest.
  const ordered = new Float32Array(trail.length * 3);
  for (let k = 0; k < trail.count; k++) {
    const src = (trail.head - trail.count + k + trail.length * 2) % trail.length;
    ordered[k * 3] = trail.positions[src * 3];
    ordered[k * 3 + 1] = trail.positions[src * 3 + 1];
    ordered[k * 3 + 2] = trail.positions[src * 3 + 2];
  }
  trail.line.geometry.setAttribute('position', new THREE.BufferAttribute(ordered, 3));
  trail.line.geometry.setDrawRange(0, trail.count);
  trail.line.geometry.attributes.position.needsUpdate = true;
}

export function clearTrail(trail) {
  trail.head = 0;
  trail.count = 0;
  trail.line.geometry.setDrawRange(0, 0);
}

// Burst pool: mining sparks and impact flashes. Points with a life.
function makeBurstPool(scene, max, color) {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(max * 3);
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({ color, size: 4, transparent: true, opacity: 0.95, sizeAttenuation: false });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  scene.add(points);
  const parts = [];
  for (let i = 0; i < max; i++) parts.push({ life: 0, vx: 0, vy: 0, x: 0, y: 0 });
  return { points, positions, parts, max, next: 0 };
}

export function burst(pool, x, y, count, speed) {
  for (let i = 0; i < count; i++) {
    const p = pool.parts[pool.next];
    pool.next = (pool.next + 1) % pool.max;
    const a = Math.random() * Math.PI * 2;
    const s = speed * (0.4 + Math.random() * 0.8);
    p.x = x;
    p.y = y;
    p.vx = Math.cos(a) * s;
    p.vy = Math.sin(a) * s;
    p.life = 0.5 + Math.random() * 0.5;
  }
}

export function stepBursts(pool, dt) {
  for (let i = 0; i < pool.max; i++) {
    const p = pool.parts[i];
    if (p.life > 0) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy *= 0.96;
      pool.positions[i * 3] = p.x;
      pool.positions[i * 3 + 1] = 6;
      pool.positions[i * 3 + 2] = p.y;
    } else {
      pool.positions[i * 3 + 1] = -1000;
    }
  }
  pool.points.geometry.attributes.position.needsUpdate = true;
}

// Flare embers: a slow ring of glowing motes riding the flare front.
function makeEmberField(scene, count, rng) {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const angles = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    angles[i] = rng.range(0, Math.PI * 2);
    positions[i * 3] = Math.cos(angles[i]) * 150;
    positions[i * 3 + 1] = rng.range(2, 26);
    positions[i * 3 + 2] = Math.sin(angles[i]) * 150;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({ color: 0xff7a2a, size: 5, transparent: true, opacity: 0.85, sizeAttenuation: false });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  scene.add(points);
  return { points, positions, angles, count };
}

export function stepEmbers(embers, flareRadius, dt, time) {
  for (let i = 0; i < embers.count; i++) {
    const a = embers.angles[i] + dt * 0.05;
    embers.angles[i] = a;
    const r = flareRadius + Math.sin(time * 0.7 + i) * 8;
    embers.positions[i * 3] = Math.cos(a) * r;
    embers.positions[i * 3 + 1] = 4 + Math.sin(time * 1.3 + i * 0.7) * 6;
    embers.positions[i * 3 + 2] = Math.sin(a) * r;
  }
  embers.points.geometry.attributes.position.needsUpdate = true;
}
