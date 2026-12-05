// Mining & refining: pull ore from a planet's surface and turn ice
// into fuel. Mining is the slow, risky income; refining is the
// lifeline when the tanks run dry far from a station.
import { CONFIG, RESOURCES } from './config.js';
import { cargoFree } from './physics.js';
import { dist } from './random.js';
import { planetPosition } from './physics.js';
import { PLANETS } from './data.js';

export function newMineState() {
  return {
    mining: null,       // { planetId, res, progress }
    minedThisRun: 0,
    refinedTotal: 0,
  };
}

export function mineRange(planet) {
  return planet.radius + CONFIG.mineRangePad;
}

// The richest resource on a planet (what the MINE key pulls first).
export function richestResource(planet) {
  let best = null;
  let bestRich = 0;
  for (const id of ['xeno', 'he3', 'ti', 'ice']) {
    if (planet.res[id] > bestRich) {
      bestRich = planet.res[id];
      best = id;
    }
  }
  return best ? { id: best, richness: bestRich } : null;
}

export function nearestMineable(ship, t) {
  let best = null;
  let bestD = Infinity;
  for (const p of PLANETS) {
    const pos = planetPosition(p, t);
    const d = dist(ship.x, ship.y, pos.x, pos.y) - p.radius;
    if (d < mineRange(p) && d < bestD) {
      bestD = d;
      best = { planet: p, pos, d };
    }
  }
  return best;
}

// Advance mining. Returns events (units extracted, hazards).
export function stepMine(mine, ship, scan, dt, t, events) {
  const near = nearestMineable(ship, t);
  if (!near) {
    mine.mining = null;
    return events;
  }
  const { planet } = near;
  const rich = richestResource(planet);
  if (!rich) {
    mine.mining = null;
    return events;
  }
  if (cargoFree(ship) <= 0) {
    mine.mining = null;
    if (!mine.cargoFullWarned) {
      mine.cargoFullWarned = true;
      events.push({ kind: 'cargoFull' });
    }
    return events;
  }
  mine.cargoFullWarned = false;

  // Hazard planets chew the shield while you mine them.
  if (planet.hazard) {
    ship.shield = Math.max(0, ship.shield - CONFIG.mineHazardDrain * dt * 0.5);
  }

  if (!mine.mining || mine.mining.planetId !== planet.id) {
    mine.mining = { planetId: planet.id, res: rich.id, progress: 0 };
  }
  const rate = CONFIG.mineRatePerSec * rich.richness;
  mine.mining.progress += rate * dt;
  while (mine.mining.progress >= 1) {
    mine.mining.progress -= 1;
    if (cargoFree(ship) <= 0) break;
    ship.cargo[rich.id] += 1;
    ship.minedTotal += 1;
    mine.minedThisRun += 1;
    events.push({ kind: 'mined', res: rich.id, planet });
  }
  return events;
}

// Onboard refinery: hold R (or docked refinery) to turn ice into fuel.
// Returns true while refining.
export function stepRefine(ship, mine, dt, events) {
  if (!ship.refining) return false;
  if (ship.cargo.ice <= 0) {
    ship.refining = false;
    events.push({ kind: 'refineEmpty' });
    return false;
  }
  if (ship.fuel >= CONFIG.fuelCapacity) {
    ship.refining = false;
    return false;
  }
  const use = Math.min(ship.cargo.ice, CONFIG.refineRatePerSec * dt);
  const fuelGain = (use / CONFIG.refineIcePerFuel) * 10;
  ship.cargo.ice -= use;
  ship.fuel = Math.min(CONFIG.fuelCapacity, ship.fuel + fuelGain);
  mine.refinedTotal += use;
  return true;
}

export function stopMining(mine) {
  mine.mining = null;
}
export { RESOURCES };
