// The dying star: the flare front and solar storms. The flare front is
// the mission clock — an expanding ring that swallows planets from the
// inside out. Solar storms are the weather: a warning, then wind that
// pushes the ship and drains shields, sometimes with a flare surge.
import { CONFIG } from './config.js';
import { clamp, makeRng } from './random.js';
import { PLANETS } from './data.js';

export function newFlare(seed) {
  return {
    radius: CONFIG.flareStartRadius,
    rng: makeRng(seed ^ 0x5f1a7e),
    nextStormIn: 30,          // seconds until the next storm
    stormWarn: 0,             // seconds left of warning
    stormActive: 0,           // seconds left of wind
    stormDirX: 0,
    stormDirY: 0,
    stormCount: 0,
    surgePending: false,
    lostPlanets: new Set(),   // planet ids swallowed by the front
    message: '',
  };
}

// Flare speed grows slowly with each sol survived.
export function flareSpeed(sol) {
  return CONFIG.flareBaseSpeed + sol * CONFIG.flareRampPerSol;
}

export function stepFlare(flare, sol, dt, ship, events) {
  flare.radius += flareSpeed(sol) * dt;

  // Planets swallowed by the front are lost (surveys/orders on them fail).
  for (const planet of PLANETS) {
    if (!flare.lostPlanets.has(planet.id) && planet.orbitR < flare.radius) {
      flare.lostPlanets.add(planet.id);
      events.push({ kind: 'planetLost', planet });
    }
  }

  // The ship inside the front takes damage: shields first, then hull.
  const shipR = Math.hypot(ship.x, ship.y);
  const gap = shipR - flare.radius;
  ship.closestFlare = Math.min(ship.closestFlare, Math.max(0, gap));
  if (gap < 0) {
    if (ship.shield > 0) {
      ship.shield = Math.max(0, ship.shield - CONFIG.flareShieldDrain * dt);
    } else {
      ship.hull = Math.max(0, ship.hull - CONFIG.flareHullDrain * dt);
    }
    if (!ship.inFlareWarned) {
      ship.inFlareWarned = true;
      events.push({ kind: 'inFlare' });
    }
  } else {
    ship.inFlareWarned = false;
    if (gap < 60 && !ship.closeFlareWarned) {
      ship.closeFlareWarned = true;
      events.push({ kind: 'flareClose', gap: Math.round(gap) });
    } else if (gap >= 120) {
      ship.closeFlareWarned = false;
    }
    // Shields recharge slowly in the clear — the ship recovers
    // between hazards, so one mistake is not a death sentence.
    if (gap > 50 && flare.stormActive <= 0) {
      ship.shield = Math.min(CONFIG.shieldMax, ship.shield + 1.5 * dt);
    }
  }
  ship.flareGap = gap;

  // Storm scheduling: warn, then blow, then a surge pushes the front out.
  if (flare.stormActive > 0) {
    flare.stormActive -= dt;
    ship.stormWindX = flare.stormDirX * CONFIG.stormWind;
    ship.stormWindY = flare.stormDirY * CONFIG.stormWind;
    ship.shield = Math.max(0, ship.shield - CONFIG.stormShieldDrain * dt);
    if (flare.stormActive <= 0) {
      ship.stormWindX = 0;
      ship.stormWindY = 0;
      ship.stormsSurvived += 1;
      flare.stormCount += 1;
      if (flare.surgePending) {
        flare.surgePending = false;
        flare.radius += CONFIG.flareSurge;
        events.push({ kind: 'flareSurge', radius: Math.round(flare.radius) });
      }
      events.push({ kind: 'stormEnd' });
      flare.nextStormIn = flare.rng.range(CONFIG.stormEveryMin, CONFIG.stormEveryMax);
    }
  } else if (flare.stormWarn > 0) {
    flare.stormWarn -= dt;
    if (flare.stormWarn <= 0) {
      flare.stormActive = CONFIG.stormDuration;
      const a = flare.rng.range(0, Math.PI * 2);
      flare.stormDirX = Math.cos(a);
      flare.stormDirY = Math.sin(a);
      flare.surgePending = flare.rng.chance(0.6);
      events.push({ kind: 'stormStart' });
    }
  } else {
    flare.nextStormIn -= dt;
    if (flare.nextStormIn <= 0) {
      flare.stormWarn = CONFIG.stormWarnSecs;
      events.push({ kind: 'stormWarn' });
    }
  }

  return events;
}

// How many sols until the front reaches a given orbit radius.
export function solsToFront(flare, orbitR, sol) {
  const gap = orbitR - flare.radius;
  if (gap <= 0) return 0;
  return gap / (flareSpeed(sol) * CONFIG.solSeconds);
}

export function flareStateForHud(flare) {
  if (flare.stormActive > 0) return { kind: 'storm', secs: flare.stormActive };
  if (flare.stormWarn > 0) return { kind: 'warn', secs: flare.stormWarn };
  return { kind: 'calm', secs: flare.nextStormIn };
}

export { clamp };
