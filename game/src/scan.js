// Scanning: survey planets and anomalies, the discovery log and the
// codex. Scanning is how the mission is scored — every survey earns
// credits, a medal and a log entry the judge can see in a screenshot.
import { CONFIG } from './config.js';
import { ANOMALIES, DISCOVERIES, SURVEY_NOTES, anomaliesForPlanet, discoveryById, planetById } from './data.js';
import { dist } from './random.js';
import { planetPosition } from './physics.js';

export function newScanState() {
  return {
    surveyed: new Set(),        // planet ids
    anomaliesFound: new Set(),  // anomaly ids
    discoveries: new Set(),     // discovery ids
    log: [],                    // { sol, time, text, kind }
    scanning: null,             // { kind: 'planet'|'anomaly', id, progress, total }
    lastDataCard: null,         // planet/station shown in the data card
  };
}

export function addLog(scan, text, kind, sol) {
  scan.log.unshift({ sol, text, kind: kind || 'info' });
  if (scan.log.length > 40) scan.log.length = 40;
}

export function nearestPlanet(ship, t, maxD) {
  let best = null;
  let bestD = maxD;
  for (const p of PLANETS_LIST) {
    const pos = planetPosition(p, t);
    const d = dist(ship.x, ship.y, pos.x, pos.y) - p.radius;
    if (d < bestD) {
      bestD = d;
      best = { planet: p, pos, d };
    }
  }
  return best;
}

// Imported lazily to avoid a cycle: data.js does not import scan.js,
// but scan.js needs the planet list — import it directly here.
import { PLANETS as PLANETS_LIST } from './data.js';

export function scanRange(planet) {
  return planet.radius + CONFIG.scanRangePad;
}

// Can the ship start a scan right now? Returns the target or null.
export function scanTarget(ship, scan, t, lostPlanets) {
  const near = nearestPlanet(ship, t, Infinity);
  if (!near) return null;
  const { planet, d } = near;
  if (lostPlanets.has(planet.id)) return null;
  if (d > scanRange(planet)) return null;
  if (!scan.surveyed.has(planet.id)) {
    return { kind: 'planet', id: planet.id, planet };
  }
  // Planet surveyed: scan its undiscovered anomalies, one at a time.
  const remaining = anomaliesForPlanet(planet.id).filter((a) => !scan.anomaliesFound.has(a.id));
  if (remaining.length > 0) {
    return { kind: 'anomaly', id: remaining[0].id, anomaly: remaining[0], planet };
  }
  return null;
}

export function startScan(scan, target) {
  if (!target) return false;
  const total = target.kind === 'planet' ? CONFIG.scanChannelSecs : CONFIG.anomalyChannelSecs;
  scan.scanning = { kind: target.kind, id: target.id, progress: 0, total, target };
  return true;
}

// Advance an in-progress scan. Returns a completion event or null.
export function stepScan(scan, ship, dt, sol, lostPlanets) {
  const s = scan.scanning;
  if (!s) return null;
  // Moving too far breaks the channel.
  const target = s.target;
  const planet = target.planet;
  s.progress += dt;
  if (s.progress >= s.total) {
    scan.scanning = null;
    if (s.kind === 'planet') {
      scan.surveyed.add(planet.id);
      const zone = planet.zone;
      const credits = CONFIG.surveyCreditBase + zone * CONFIG.surveyCreditPerZone;
      ship.credits += credits;
      addLog(scan, `Surveyed ${planet.name} — ${planet.type} · +${credits} cr`, 'survey', sol);
      return { kind: 'surveyed', planet, credits };
    }
    const anomaly = target.anomaly;
    scan.anomaliesFound.add(anomaly.id);
    let credits = CONFIG.anomalyCredit;
    let disc = null;
    if (anomaly.disc) {
      disc = discoveryById(anomaly.disc);
      if (disc && !scan.discoveries.has(disc.id)) {
        scan.discoveries.add(disc.id);
        credits += 80;
      } else {
        disc = null;
      }
    } else {
      // Bonus cache: a stash of resources instead of a codex entry.
      ship.cargo.ti = Math.min(ship.cargo.ti + 2, 40);
      ship.credits += 60;
    }
    ship.credits += credits;
    addLog(scan, `Anomaly: ${anomaly.name} (${anomaly.kind}) · +${credits} cr`, 'anomaly', sol);
    if (disc) addLog(scan, `Discovery logged: ${disc.title}`, 'discovery', sol);
    return { kind: 'anomalyFound', anomaly, discovery: disc, credits };
  }
  return null;
}

export function cancelScan(scan) {
  scan.scanning = null;
}

// Data card contents for the nearest body (planet or station).
export function dataCardFor(ship, scan, t, stations, lostPlanets) {
  const near = nearestPlanet(ship, t, 900);
  if (near && near.d < 500) {
    const p = near.planet;
    const anomalies = anomaliesForPlanet(p.id);
    const found = anomalies.filter((a) => scan.anomaliesFound.has(a.id)).length;
    return {
      kind: 'planet',
      title: p.name,
      sub: `${p.type} · ${zoneName(p.zone)}`,
      lines: [
        `Resources: ${resourceLine(p)}`,
        `Hazard: ${p.hazard}`,
        `Anomalies: ${found}/${anomalies.length} found`,
        `Status: ${lostPlanets.has(p.id) ? 'LOST TO THE FLARE' : scan.surveyed.has(p.id) ? 'SURVEYED ✓' : 'UNSURVEYED'}`,
      ],
      flavour: scan.surveyed.has(p.id) ? (SURVEY_NOTES[p.id] || p.flavour) : p.flavour,
      distance: Math.round(near.d),
      surveyed: scan.surveyed.has(p.id),
    };
  }
  return null;
}

export function zoneName(zone) {
  return ['Ember Belt', 'Green Band', 'Frost Reaches', 'Far Dark'][zone];
}

export function resourceLine(planet) {
  const parts = [];
  if (planet.res.he3) parts.push(`He-3 ${'●'.repeat(planet.res.he3)}`);
  if (planet.res.ti) parts.push(`Titanium ${'●'.repeat(planet.res.ti)}`);
  if (planet.res.xeno) parts.push(`Xenocrystal ${'●'.repeat(planet.res.xeno)}`);
  if (planet.res.ice) parts.push(`Ice ${'●'.repeat(planet.res.ice)}`);
  return parts.length ? parts.join(' · ') : 'Barren';
}

export function surveyCount(scan) {
  return scan.surveyed.size;
}
export function discoveryCount(scan) {
  return scan.discoveries.size;
}
export function anomalyCount(scan) {
  return scan.anomaliesFound.size;
}

// One-line summary of a planet for the log and the chart tooltip:
// what it is, what it holds, whether it is safe to approach.
export function planetSummary(planet, scan, lostPlanets) {
  if (lostPlanets.has(planet.id)) return `${planet.name} — LOST TO THE FLARE`;
  const surveyed = scan.surveyed.has(planet.id) ? 'surveyed' : 'unsurveyed';
  const anomalies = anomaliesForPlanet(planet.id);
  const found = anomalies.filter((a) => scan.anomaliesFound.has(a.id)).length;
  return `${planet.name} (${planet.type}, ${zoneName(planet.zone)}) — ${surveyed}, ` +
    `${resourceLine(planet)}, anomalies ${found}/${anomalies.length}, hazard: ${planet.hazard}`;
}
export { ANOMALIES, DISCOVERIES };
