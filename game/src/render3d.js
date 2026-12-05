// Three.js rendering for HELIOFALL. One scene, one camera, everything
// the player sees: the dying star, 24 orbiting planets with procedural
// surfaces, 12 moons, 6 stations, NPC traffic, the flare front, the
// ship and its trail, and a starfield with nebulae behind it all.
// World (x, y) maps to three.js (x, 0, y); the camera looks down at a
// tilt and follows the ship.
import * as THREE from 'three';
import { CONFIG } from './config.js';
import { PLANETS, MOONS, STATIONS, ZONES } from './data.js';
import { planetPosition, stationPosition, influenceRadius } from './physics.js';
import { planetTexture, starTexture, glowTexture, nebulaTexture, labelTexture, ringTexture, mixHex } from './textures.js';
import { newParticles, pushTrail, stepBursts, stepEmbers, burst } from './particles.js';
import { newTraffic, stepTraffic } from './ai.js';

export function createRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x04060f, 1);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x04060f, 0.00012);

  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 1, 12000);
  camera.position.set(0, CONFIG.camHeight, CONFIG.camDistance);

  // Lighting: the star is the only real light, plus a dim ambient.
  scene.add(new THREE.AmbientLight(0x334466, 0.9));
  const starLight = new THREE.PointLight(0xffb347, 2.2, 0, 0);
  starLight.position.set(0, 40, 0);
  scene.add(starLight);

  const state = {
    renderer, scene, camera, starLight,
    camDist: CONFIG.camDistance,
    camTarget: new THREE.Vector3(0, 0, 0),
    planetMeshes: new Map(),
    moonMeshes: [],
    stationMeshes: new Map(),
    ringMeshes: new Map(),
    labelSprites: [],
    flareRing: null,
    flareRing2: null,
    shipGroup: null,
    shipGlow: null,
    scanRings: [],
    particles: null,
    traffic: null,
    time: 0,
  };

  buildStarfield(state);
  buildNebulae(state);
  buildStar(state);
  buildFlareRings(state);
  buildPlanets(state);
  buildMoons(state);
  buildStations(state);
  buildAsteroidBelt(state);
  buildShip(state);
  state.particles = newParticles(scene);
  state.traffic = newTraffic(scene);

  window.addEventListener('resize', () => onResize(state));
  return state;
}

function onResize(state) {
  state.camera.aspect = window.innerWidth / window.innerHeight;
  state.camera.updateProjectionMatrix();
  state.renderer.setSize(window.innerWidth, window.innerHeight);
}

// ---- background ----

function buildStarfield(state) {
  const count = CONFIG.starfieldCount;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const rng = (() => { let s = 12345; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();
  for (let i = 0; i < count; i++) {
    // Stars on a distant shell, flattened toward the plane.
    const a = rng() * Math.PI * 2;
    const r = 3200 + rng() * 1800;
    positions[i * 3] = Math.cos(a) * r;
    positions[i * 3 + 1] = (rng() - 0.5) * 900;
    positions[i * 3 + 2] = Math.sin(a) * r;
    const b = 0.5 + rng() * 0.5;
    const warm = rng() < 0.25;
    colors[i * 3] = b * (warm ? 1 : 0.85);
    colors[i * 3 + 1] = b * (warm ? 0.85 : 0.9);
    colors[i * 3 + 2] = b * (warm ? 0.7 : 1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const mat = new THREE.PointsMaterial({ size: 2.2, vertexColors: true, sizeAttenuation: false, transparent: true, opacity: 0.95 });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  state.scene.add(points);
}

function buildNebulae(state) {
  const defs = [
    { x: -1800, z: -1400, c1: 'rgba(80,40,140,1)', c2: 'rgba(20,60,140,1)', seed: 11, scale: 1500 },
    { x: 1900, z: 1200, c1: 'rgba(140,40,60,1)', c2: 'rgba(120,60,20,1)', seed: 23, scale: 1300 },
    { x: 600, z: -2200, c1: 'rgba(20,90,90,1)', c2: 'rgba(40,40,120,1)', seed: 37, scale: 1100 },
    { x: -2200, z: 900, c1: 'rgba(90,30,90,1)', c2: 'rgba(30,30,90,1)', seed: 51, scale: 1200 },
  ];
  for (const d of defs) {
    const tex = new THREE.CanvasTexture(nebulaTexture(d.c1, d.c2, d.seed));
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.8, depthWrite: false }));
    spr.position.set(d.x, -60, d.z);
    spr.scale.set(d.scale, d.scale * 0.6, 1);
    state.scene.add(spr);
  }
}

// ---- the star and the flare front ----

function buildStar(state) {
  const tex = new THREE.CanvasTexture(starTexture());
  const star = new THREE.Mesh(
    new THREE.SphereGeometry(CONFIG.starRadius, 48, 32),
    new THREE.MeshBasicMaterial({ map: tex }),
  );
  star.position.set(0, 0, 0);
  state.scene.add(star);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: new THREE.CanvasTexture(glowTexture('rgba(255,240,190,0.95)', 'rgba(255,110,30,0.4)')),
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  glow.scale.set(620, 620, 1);
  state.scene.add(glow);
  state.starGlow = glow;
  state.starMesh = star;
}

function buildFlareRings(state) {
  const geo = new THREE.RingGeometry(0.985, 1.0, 128);
  const mat = new THREE.MeshBasicMaterial({ color: 0xff3a00, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false });
  const ring = new THREE.Mesh(geo, mat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 2;
  state.scene.add(ring);
  state.flareRing = ring;
  const geo2 = new THREE.RingGeometry(0.94, 0.955, 128);
  const mat2 = new THREE.MeshBasicMaterial({ color: 0xff8a2a, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false });
  const ring2 = new THREE.Mesh(geo2, mat2);
  ring2.rotation.x = -Math.PI / 2;
  ring2.position.y = 2;
  state.scene.add(ring2);
  state.flareRing2 = ring2;
}

// ---- planets, moons, stations ----

function orbitLine(state, radius, color, opacity) {
  const points = [];
  for (let i = 0; i <= 128; i++) {
    const a = (i / 128) * Math.PI * 2;
    points.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
  }
  const geo = new THREE.BufferGeometry().setFromPoints(points);
  const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color, transparent: true, opacity }));
  state.scene.add(line);
  return line;
}

function buildPlanets(state) {
  for (const planet of PLANETS) {
    orbitLine(state, planet.orbitR, new THREE.Color(ZONES[planet.zone].color).getHex(), 0.16);
    const tex = new THREE.CanvasTexture(planetTexture(planet));
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(planet.radius, 32, 24),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, metalness: 0.08 }),
    );
    state.scene.add(mesh);
    // Gravity ring: the slingshot zone, faint until the ship enters it.
    const infl = influenceRadius(planet);
    const ringPts = [];
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      ringPts.push(new THREE.Vector3(Math.cos(a) * infl, 1, Math.sin(a) * infl));
    }
    const ringGeo = new THREE.BufferGeometry().setFromPoints(ringPts);
    const ring = new THREE.Line(ringGeo, new THREE.LineBasicMaterial({ color: 0x54d8ff, transparent: true, opacity: 0.10 }));
    state.scene.add(ring);
    state.ringMeshes.set(planet.id, ring);
    // Ringed giant Keth gets visible rings.
    if (planet.id === 'p15') {
      const ringTex = new THREE.CanvasTexture(ringTexture());
      const kethRing = new THREE.Mesh(
        new THREE.RingGeometry(planet.radius * 1.4, planet.radius * 2.6, 64),
        new THREE.MeshBasicMaterial({ map: ringTex, transparent: true, side: THREE.DoubleSide, opacity: 0.9, depthWrite: false }),
      );
      kethRing.rotation.x = -Math.PI / 2 + 0.35;
      mesh.add(kethRing);
    }
    // Name label.
    const label = new THREE.Sprite(new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(labelTexture(planet.name)),
      transparent: true, depthWrite: false,
    }));
    label.scale.set(110, 21, 1);
    state.scene.add(label);
    state.labelSprites.push(label);
    // Atmosphere glow for worlds with air.
    if (['Ocean World', 'Cloud World', 'Garden World', 'Jungle World', 'Steppe World', 'Crystal World', 'Snow World', 'Tundra World'].includes(planet.type)) {
      const atmo = new THREE.Sprite(new THREE.SpriteMaterial({
        map: new THREE.CanvasTexture(glowTexture(mixHex(planet.c1, '#ffffff', 0.55), mixHex(planet.c1, '#000000', 0.4))),
        transparent: true, opacity: 0.28, depthWrite: false, blending: THREE.AdditiveBlending,
      }));
      atmo.scale.set(planet.radius * 4.6, planet.radius * 4.6, 1);
      mesh.add(atmo);
    }
    state.planetMeshes.set(planet.id, { mesh, label, planet });
  }
}

// The Shatter Belt: a ring of broken rock between the Ember Belt and
// the Green Band — all that is left of a world that did not survive
// the last flare cycle. One InstancedMesh, slowly turning.
function buildAsteroidBelt(state) {
  const count = 380;
  const geo = new THREE.TetrahedronGeometry(2.4);
  const mat = new THREE.MeshStandardMaterial({ color: 0x8a7a68, roughness: 0.95, metalness: 0.1 });
  const belt = new THREE.InstancedMesh(geo, mat, count);
  const dummy = new THREE.Object3D();
  let seed = 777;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < count; i++) {
    const a = rand() * Math.PI * 2;
    const r = 690 + (rand() - 0.5) * 56;
    dummy.position.set(Math.cos(a) * r, (rand() - 0.5) * 26, Math.sin(a) * r);
    dummy.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
    const s = 0.5 + rand() * 1.6;
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    belt.setMatrixAt(i, dummy.matrix);
  }
  belt.instanceMatrix.needsUpdate = true;
  state.scene.add(belt);
  state.belt = belt;
}

function buildMoons(state) {
  for (const moon of MOONS) {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(moon.radius, 16, 12),
      new THREE.MeshStandardMaterial({ color: moon.c1, roughness: 0.9, metalness: 0.05 }),
    );
    state.scene.add(mesh);
    state.moonMeshes.push({ mesh, moon });
  }
}

function buildStations(state) {
  for (const station of STATIONS) {
    orbitLine(state, station.orbitR, 0x9fd8ff, 0.10);
    const group = new THREE.Group();
    const isGate = station.id === 's6';
    const mat = new THREE.MeshStandardMaterial({
      color: isGate ? 0x7fe7ff : 0xb8c4d4, metalness: 0.7, roughness: 0.35,
      emissive: isGate ? 0x1a5a7a : 0x223344, emissiveIntensity: 0.6,
    });
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 18, 12), mat);
    hub.rotation.x = Math.PI / 2;
    group.add(hub);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(16, 2.4, 10, 28), mat);
    group.add(ring);
    const dock = new THREE.Mesh(new THREE.BoxGeometry(10, 4, 22), mat);
    dock.position.set(0, 0, 20);
    group.add(dock);
    const beacon = new THREE.Sprite(new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(glowTexture('rgba(160,230,255,0.9)', 'rgba(60,140,255,0.3)')),
      transparent: true, depthWrite: false,
    }));
    beacon.scale.set(46, 46, 1);
    group.add(beacon);
    if (isGate) {
      // The Exodus Gate wears a big cyan gate ring.
      const gate = new THREE.Mesh(
        new THREE.TorusGeometry(42, 3, 10, 48),
        new THREE.MeshBasicMaterial({ color: 0x54e8ff, transparent: true, opacity: 0.8 }),
      );
      group.add(gate);
      state.gateRing = gate;
    }
    state.scene.add(group);
    const label = new THREE.Sprite(new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(labelTexture(station.name, '#bfe8ff')),
      transparent: true, depthWrite: false,
    }));
    label.scale.set(150, 28, 1);
    state.scene.add(label);
    state.stationMeshes.set(station.id, { group, label, station });
  }
}

// ---- the ship ----

export function scanPulse(state, x, y, radius) {
  // Expanding scan ring, shown while a scan channels.
  const geo = new THREE.RingGeometry(0.96, 1.0, 64);
  const mat = new THREE.MeshBasicMaterial({ color: 0x54d8ff, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false });
  const ring = new THREE.Mesh(geo, mat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(x, 3, y);
  ring.scale.set(10, 10, 1);
  state.scene.add(ring);
  state.scanRings.push({ ring, age: 0, max: radius });
}

export function stepScanRings(state, dt) {
  for (const entry of [...state.scanRings]) {
    entry.age += dt;
    const t = entry.age / 1.2;
    if (t >= 1) {
      state.scene.remove(entry.ring);
      entry.ring.geometry.dispose();
      entry.ring.material.dispose();
      state.scanRings = state.scanRings.filter((e) => e !== entry);
      continue;
    }
    const r = 10 + t * entry.max;
    entry.ring.scale.set(r, r, 1);
    entry.ring.material.opacity = 0.8 * (1 - t);
  }
}

function buildShip(state) {
  const group = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0xd8e2ec, metalness: 0.75, roughness: 0.3, emissive: 0x223344, emissiveIntensity: 0.4 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0xff7a3c, metalness: 0.6, roughness: 0.4, emissive: 0x7a2a00, emissiveIntensity: 0.7 });
  // Nose cone pointing +X.
  const noseGeo = new THREE.ConeGeometry(4.2, 14, 8);
  noseGeo.rotateZ(-Math.PI / 2);
  const nose = new THREE.Mesh(noseGeo, hullMat);
  nose.position.set(7, 0, 0);
  group.add(nose);
  // Body.
  const body = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 4.2, 12, 8), hullMat);
  body.rotation.z = Math.PI / 2;
  body.position.set(-2, 0, 0);
  group.add(body);
  // Wings.
  const wing = new THREE.Mesh(new THREE.BoxGeometry(7, 0.7, 20), accentMat);
  wing.position.set(-3, 0, 0);
  group.add(wing);
  // Tail fins.
  const fin = new THREE.Mesh(new THREE.BoxGeometry(4, 6, 0.7), accentMat);
  fin.position.set(-7, 2.5, 0);
  group.add(fin);
  // Cockpit.
  const cockpit = new THREE.Mesh(new THREE.SphereGeometry(2.2, 12, 8), new THREE.MeshStandardMaterial({ color: 0x54d8ff, metalness: 0.2, roughness: 0.1, emissive: 0x1a6a8a, emissiveIntensity: 0.9 }));
  cockpit.position.set(3, 2.4, 0);
  cockpit.scale.set(1.4, 0.7, 1);
  group.add(cockpit);
  // Engine glow at the tail.
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: new THREE.CanvasTexture(glowTexture('rgba(180,230,255,0.95)', 'rgba(60,140,255,0.4)')),
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  glow.scale.set(16, 16, 1);
  glow.position.set(-10, 0, 0);
  group.add(glow);
  state.shipGlow = glow;
  state.shipGroup = group;
  state.scene.add(group);
}

// ---- per-frame update ----

export function updateRenderer(state, game, dt) {
  const { ship, flare, t } = game;
  state.time += dt;

  // Star pulse as it dies.
  const pulse = 1 + Math.sin(state.time * 0.8) * 0.02 + Math.sin(state.time * 2.3) * 0.008;
  state.starMesh.scale.set(pulse, pulse, pulse);
  state.starGlow.material.opacity = 0.85 + Math.sin(state.time * 1.1) * 0.08;
  state.starLight.intensity = 2.2 + Math.sin(state.time * 0.8) * 0.15;
  // The corona breathes with the flare: wider and redder as the front grows.
  const coronaScale = 620 + flare.radius * 0.12;
  state.starGlow.scale.set(coronaScale, coronaScale, 1);

  // Flare front rings track the front.
  state.flareRing.scale.set(flare.radius, flare.radius, 1);
  state.flareRing2.scale.set(flare.radius, flare.radius, 1);
  state.flareRing.material.opacity = 0.7 + Math.sin(state.time * 3) * 0.15;

  // Planets on their orbits; labels above them; gravity rings brighten
  // when the ship is inside.
  for (const [id, entry] of state.planetMeshes) {
    const pos = planetPosition(entry.planet, t);
    entry.mesh.position.set(pos.x, 0, pos.y);
    entry.mesh.rotation.y += dt * 0.05;
    entry.label.position.set(pos.x, entry.planet.radius + 26, pos.y);
    const ring = state.ringMeshes.get(id);
    ring.position.set(pos.x, 1, pos.y);
    const inside = ship.ringPlanet && ship.ringPlanet.id === id;
    ring.material.opacity = inside ? 0.55 + Math.sin(state.time * 6) * 0.15 : 0.10;
    // Scorched planets inside the front go dark.
    const lost = flare.lostPlanets.has(id);
    entry.mesh.material.color.setHex(lost ? 0x331a12 : 0xffffff);
    entry.label.material.opacity = lost ? 0.25 : 0.95;
  }

  // Moons orbit their planets.
  for (const { mesh, moon } of state.moonMeshes) {
    const planet = PLANETS.find((p) => p.id === moon.planetId);
    const pp = planetPosition(planet, t);
    const a = moon.angle + moon.speed * t;
    mesh.position.set(pp.x + Math.cos(a) * moon.orbitR, 0, pp.y + Math.sin(a) * moon.orbitR);
  }

  // Stations on their orbits, slowly rotating.
  for (const [id, entry] of state.stationMeshes) {
    const pos = stationPosition(entry.station, t);
    entry.group.position.set(pos.x, 0, pos.y);
    entry.group.rotation.y = state.time * 0.25;
    entry.label.position.set(pos.x, 34, pos.y);
  }
  if (state.gateRing) state.gateRing.rotation.z = state.time * 0.4;

  // The Shatter Belt turns, slowly, like the rest of the system.
  if (state.belt) state.belt.rotation.y += dt * 0.004;

  // Ship.
  state.shipGroup.position.set(ship.x, 0, ship.y);
  state.shipGroup.rotation.y = -ship.heading;
  state.shipGlow.material.opacity = ship.boosting ? 1 : (ship.fuel > 0 && game.thrusting ? 0.85 : 0.35);
  const glowScale = ship.boosting ? 26 : 16;
  state.shipGlow.scale.set(glowScale, glowScale, 1);
  // Navigation light: a slow blink so the ship reads at a glance.
  const blink = (Math.sin(state.time * 4) > 0.6) ? 1 : 0.25;
  state.shipGroup.children.forEach((child) => {
    if (child.material && child.material.emissive) {
      child.material.emissiveIntensity = 0.4 + blink * 0.25;
    }
  });
  pushTrail(state.particles.trail, ship.x, 0, ship.y);
  stepBursts(state.particles.sparks, dt);
  stepScanRings(state, dt);
  stepEmbers(state.particles.embers, flare.radius, dt, state.time);

  // NPC traffic.
  stepTraffic(state.traffic, t, dt);

  // Camera follows the ship, smoothed, with wheel zoom.
  state.camDist = THREE.MathUtils.clamp(state.camDist + (game.wheelDelta || 0) * 0.4, CONFIG.camMinZoom, CONFIG.camMaxZoom);
  const targetX = ship.x;
  const targetZ = ship.y;
  state.camTarget.x += (targetX - state.camTarget.x) * Math.min(1, dt * 3.5);
  state.camTarget.z += (targetZ - state.camTarget.z) * Math.min(1, dt * 3.5);
  const camY = state.camDist * 0.92;
  const camZ = state.camTarget.z + state.camDist * 0.62;
  state.camera.position.set(state.camTarget.x, camY, camZ);
  state.camera.lookAt(state.camTarget.x, 0, state.camTarget.z);

  state.renderer.render(state.scene, state.camera);
}

export function mineBurst(state, x, y) {
  burst(state.particles.sparks, x, y, 10, 40);
}

export function resizeRenderer(state) {
  onResize(state);
}
