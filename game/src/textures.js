// Procedural textures for HELIOFALL. Every texture is drawn on a
// canvas at load time — no image files, no network. Planets get banded
// or cratered surfaces from their two palette colours; the star gets a
// roiling fireball; the glow, nebula and label sprites are radial or
// text canvases.
import { makeRng } from './random.js';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

// Mix two hex colours by t (0..1).
export function mixHex(a, b, t) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const r = Math.round(((pa >> 16) & 255) * (1 - t) + ((pb >> 16) & 255) * t);
  const g = Math.round(((pa >> 8) & 255) * (1 - t) + ((pb >> 8) & 255) * t);
  const bl = Math.round((pa & 255) * (1 - t) + (pb & 255) * t);
  return `rgb(${r},${g},${bl})`;
}

// A planet surface: horizontal bands with noise, plus craters for
// rocky types and swirls for gas types.
export function planetTexture(planet) {
  const size = 256;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const rng = makeRng(planet.id.charCodeAt(1) * 7919 + planet.id.charCodeAt(2) * 131);
  const gas = planet.type.includes('Giant') || planet.type.includes('Cloud') || planet.type.includes('Ocean');
  // Base bands.
  const bands = gas ? 14 : 9;
  for (let i = 0; i < bands; i++) {
    const y0 = (i / bands) * size;
    const t = rng.next();
    ctx.fillStyle = mixHex(planet.c1, planet.c2, t * 0.85);
    ctx.fillRect(0, y0, size, size / bands + 1);
    // Wavy band edge.
    ctx.fillStyle = mixHex(planet.c1, planet.c2, rng.next() * 0.85);
    for (let x = 0; x < size; x += 8) {
      const wob = Math.sin((x / size) * Math.PI * 2 * (1 + rng.next() * 2) + i) * 3;
      ctx.fillRect(x, y0 + size / bands - 2 + wob, 8, 4);
    }
  }
  if (gas) {
    // Storm swirls: pale ellipses drifting across the bands.
    for (let i = 0; i < 7; i++) {
      const x = rng.range(0, size);
      const y = rng.range(0, size);
      ctx.fillStyle = mixHex('#ffffff', planet.c1, rng.range(0.3, 0.7));
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.ellipse(x, y, rng.range(14, 34), rng.range(5, 10), rng.range(-0.4, 0.4), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else {
    // Craters: dark rings with a light rim.
    for (let i = 0; i < 26; i++) {
      const x = rng.range(8, size - 8);
      const y = rng.range(8, size - 8);
      const r = rng.range(2, 9);
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.25)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, r, Math.PI * 0.9, Math.PI * 1.9);
      ctx.stroke();
    }
  }
  // Polar caps for cold worlds.
  if (planet.type.includes('Ice') || planet.type.includes('Snow') || planet.type.includes('Tundra') || planet.type.includes('Frost')) {
    ctx.fillStyle = 'rgba(240,248,255,0.85)';
    ctx.fillRect(0, 0, size, 14);
    ctx.fillRect(0, size - 14, size, 14);
  }
  // Hot glow for magma worlds.
  if (planet.type.includes('Magma')) {
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = 'rgba(255,220,120,0.8)';
      ctx.beginPath();
      ctx.arc(rng.range(0, size), rng.range(0, size), rng.range(1, 4), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return c;
}

// The dying star: roiling orange fireball with dark sunspots.
export function starTexture() {
  const size = 256;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const rng = makeRng(4242);
  const grad = ctx.createRadialGradient(size / 2, size / 2, 8, size / 2, size / 2, size / 2);
  grad.addColorStop(0, '#fff6c8');
  grad.addColorStop(0.45, '#ffb347');
  grad.addColorStop(0.8, '#ff6a1f');
  grad.addColorStop(1, '#c22e00');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  // Granulation cells.
  for (let i = 0; i < 260; i++) {
    ctx.fillStyle = rng.chance(0.5) ? 'rgba(255,240,180,0.5)' : 'rgba(200,60,0,0.45)';
    ctx.beginPath();
    ctx.arc(rng.range(0, size), rng.range(0, size), rng.range(2, 7), 0, Math.PI * 2);
    ctx.fill();
  }
  // Sunspots.
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = 'rgba(60,10,0,0.7)';
    ctx.beginPath();
    ctx.arc(rng.range(30, size - 30), rng.range(30, size - 30), rng.range(5, 11), 0, Math.PI * 2);
    ctx.fill();
  }
  return c;
}

// Soft radial glow sprite (star halo, engine glow, flare embers).
export function glowTexture(inner, outer) {
  const size = 128;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.4, outer);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return c;
}

// A nebula puff: several soft blobs in two colours.
export function nebulaTexture(c1, c2, seed) {
  const size = 256;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const rng = makeRng(seed);
  for (let i = 0; i < 22; i++) {
    const x = rng.range(30, size - 30);
    const y = rng.range(30, size - 30);
    const r = rng.range(18, 60);
    const grad = ctx.createRadialGradient(x, y, 1, x, y, r);
    const col = rng.chance(0.5) ? c1 : c2;
    grad.addColorStop(0, col);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = rng.range(0.08, 0.22);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  return c;
}

// Text label sprite for a planet/station name.
export function labelTexture(text, color) {
  const c = makeCanvas(256, 48);
  const ctx = c.getContext('2d');
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.9)';
  ctx.shadowBlur = 6;
  ctx.fillStyle = color || '#e8f0ff';
  ctx.fillText(text.toUpperCase(), 128, 24);
  return c;
}

// Ring texture for ringed planets (Keth): a band with gaps.
export function ringTexture() {
  const size = 256;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const rng = makeRng(777);
  ctx.clearRect(0, 0, size, size);
  for (let r = 60; r < 126; r += 2) {
    const alpha = rng.range(0.1, 0.55) * (r < 90 ? 1 : 0.7);
    ctx.strokeStyle = `rgba(216,176,106,${alpha.toFixed(2)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  return c;
}
