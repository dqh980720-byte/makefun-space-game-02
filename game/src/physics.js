// Flight physics for HELIOFALL: thrust, gravity, the slingshot bank,
// drag and the soft speed cap. The whole game is a 2D plane (x, y)
// rendered in 3D; the star sits at the origin.
import { CONFIG } from './config.js';
import { clamp, dist, dist2 } from './random.js';
import { PLANETS } from './data.js';

// Current position of a body on a circular orbit at time t.
export function orbitPosition(body, t) {
  const a = body.angle + body.speed * t;
  return { x: Math.cos(a) * body.orbitR, y: Math.sin(a) * body.orbitR, angle: a };
}

export function planetPosition(planet, t) {
  return orbitPosition(planet, t);
}

export function stationPosition(station, t) {
  return orbitPosition(station, t);
}

// Gravity influence radius of a planet.
export function influenceRadius(planet) {
  return planet.radius * CONFIG.influenceMult + CONFIG.influencePad;
}

// Gravity acceleration on the ship from one planet at (px, py).
// Returns { ax, ay, d, inside } where inside means the ship is in the
// planet's gravity ring (the slingshot zone).
export function gravityFrom(planet, px, py, ship) {
  const d = dist(ship.x, ship.y, px, py);
  const infl = influenceRadius(planet);
  const inside = d < infl;
  if (d > infl * 1.6 || d < planet.radius + 2) return { ax: 0, ay: 0, d, inside, infl };
  const mass = planet.radius * planet.radius * 0.9;
  let g = (CONFIG.gravityG * mass) / (d * d);
  if (g > CONFIG.gravityCap) g = CONFIG.gravityCap;
  const ux = (px - ship.x) / d;
  const uy = (py - ship.y) / d;
  return { ax: ux * g, ay: uy * g, d, inside, infl };
}

// Slingshot bank gained this step while inside a planet's ring.
// Deeper + faster = more free delta-v. The bank is the fuel economy.
export function slingshotGain(planet, px, py, ship, dt) {
  const d = dist(ship.x, ship.y, px, py);
  const infl = influenceRadius(planet);
  if (d >= infl) return 0;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed < CONFIG.slingshotMinSpeed) return 0;
  const depth = 1 - d / infl; // 0 at the edge, 1 at the surface
  const speedFactor = clamp(speed / 160, 0.25, 1.6);
  return CONFIG.slingshotRate * depth * speedFactor * dt;
}

// One physics step. input: { thrustX, thrustY (unit vector, may be 0),
// boost (spend bank), } — returns events for the HUD/audio.
export function stepShip(ship, input, planets, t, dt, events) {
  let ax = 0;
  let ay = 0;
  let inRing = null;
  let ringDepth = 0;

  // Planet gravity, and the slingshot bank.
  for (const planet of planets) {
    const pos = planetPosition(planet, t);
    const g = gravityFrom(planet, pos.x, pos.y, ship);
    ax += g.ax;
    ay += g.ay;
    if (g.inside) {
      const gain = slingshotGain(planet, pos.x, pos.y, ship, dt);
      if (gain > 0) {
        const before = ship.bank;
        ship.bank = clamp(ship.bank + gain, 0, CONFIG.bankMax);
        ship.bankEarned += ship.bank - before;
        ship.slingshotStreak += dt;
        if (ship.bank - before > 0 && !ship.inSlingshot) {
          ship.inSlingshot = true;
          events.push({ kind: 'slingshotStart', planet });
        }
        const depth = 1 - g.d / g.infl;
        if (depth > ringDepth) {
          ringDepth = depth;
          inRing = planet;
        }
      }
    }
  }
  if (!inRing && ship.inSlingshot) {
    ship.inSlingshot = false;
    if (ship.slingshotStreak > 0.4 && ship.bankSession > 0) {
      events.push({ kind: 'slingshotBanked', amount: ship.bankSession, planet: ship.lastRingPlanet });
    }
    ship.bankSession = 0;
    ship.slingshotStreak = 0;
  }
  if (inRing) {
    ship.lastRingPlanet = inRing;
    ship.bankSession = Math.max(ship.bankSession, ship.bank);
  }
  ship.ringPlanet = inRing;
  ship.ringDepth = ringDepth;

  // Thrust burns fuel; bank boost (SHIFT) is free but drains the bank.
  const thrusting = input.thrustX !== 0 || input.thrustY !== 0;
  if (thrusting) {
    if (input.boost && ship.bank > 0) {
      const use = Math.min(ship.bank, CONFIG.bankDrainPerSec * dt);
      ship.bank -= use;
      ax += input.thrustX * CONFIG.bankBoostAccel;
      ay += input.thrustY * CONFIG.bankBoostAccel;
      ship.boosting = true;
    } else if (ship.fuel > 0) {
      ax += input.thrustX * CONFIG.shipAccel;
      ay += input.thrustY * CONFIG.shipAccel;
      ship.fuel = Math.max(0, ship.fuel - CONFIG.fuelBurnPerSec * dt);
      ship.boosting = false;
      ship.fuelBurned += CONFIG.fuelBurnPerSec * dt;
    } else {
      ship.boosting = false;
      if (!ship.outOfFuelWarned) {
        ship.outOfFuelWarned = true;
        events.push({ kind: 'outOfFuel' });
      }
    }
  } else {
    ship.boosting = false;
  }

  // Solar storm wind, if a storm is blowing (set by flare.js).
  if (ship.stormWindX || ship.stormWindY) {
    ax += ship.stormWindX;
    ay += ship.stormWindY;
  }

  // Integrate with a touch of drag so speeds stay sane.
  ship.vx += ax * dt;
  ship.vy += ay * dt;
  const drag = Math.exp(-CONFIG.shipDrag * dt);
  ship.vx *= drag;
  ship.vy *= drag;
  let speed = Math.hypot(ship.vx, ship.vy);
  if (speed > CONFIG.shipMaxSpeed) {
    ship.vx = (ship.vx / speed) * CONFIG.shipMaxSpeed;
    ship.vy = (ship.vy / speed) * CONFIG.shipMaxSpeed;
    speed = CONFIG.shipMaxSpeed;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;

  // Heading follows velocity for the rendered ship model.
  if (speed > 8) {
    const target = Math.atan2(ship.vy, ship.vx);
    let diff = target - ship.heading;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    ship.heading += clamp(diff, -CONFIG.shipTurnRate * dt, CONFIG.shipTurnRate * dt);
  }

  // Track the longest fuel-free glide (feat f04).
  if (!thrusting && speed > 60) {
    ship.glideDistance += speed * dt;
    if (ship.glideDistance > ship.bestGlide) ship.bestGlide = ship.glideDistance;
  } else if (thrusting) {
    ship.glideDistance = 0;
  }

  ship.speed = speed;
  return events;
}

// Fresh ship state at the start of a mission.
export function newShip() {
  return {
    x: 330, y: 60, vx: 0, vy: 0, heading: 0,
    fuel: CONFIG.startFuel, hull: CONFIG.hullMax, shield: CONFIG.shieldMax,
    bank: 0, credits: CONFIG.startCredits,
    cargo: { he3: 0, ti: 0, xeno: 0, ice: 0 },
    speed: 0, boosting: false, inSlingshot: false,
    bankEarned: 0, bankSession: 0, slingshotStreak: 0,
    lastRingPlanet: null, ringPlanet: null, ringDepth: 0,
    fuelBurned: 0, bestGlide: 0, glideDistance: 0,
    outOfFuelWarned: false, stormWindX: 0, stormWindY: 0,
    minedTotal: 0, stormsSurvived: 0, closestFlare: Infinity,
    dockedAt: null, refining: false,
  };
}

export function cargoUsed(ship) {
  return ship.cargo.he3 + ship.cargo.ti + ship.cargo.xeno + ship.cargo.ice;
}

export function cargoFree(ship) {
  return CONFIG.cargoCapacity - cargoUsed(ship);
}
