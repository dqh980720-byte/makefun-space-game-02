// Staged screenshot scenes for HELIOFALL. Each ?shot= scene builds a
// real game state — a real render of the game's own code, never a
// mockup — then the screenshot script waits for window.__shotReady.
//   cover  — gameplay peak: mid-slingshot at ringed Keth, flare close
//   chart  — Navigation Chart systems view
//   report — Exodus settlement report
//   atlas  — Atlas / compendium, content-volume proof
import { PLANETS, STATIONS, ANOMALIES } from './data.js';
import { planetPosition, stationPosition } from './physics.js';
import { addLog } from './scan.js';
import { showBanner } from './hud.js';
import { openChart, openAtlas, showReport } from './screens.js';
import { settlementReport } from './missions.js';
import { clamp } from './random.js';

function surveySome(game, count, startIdx) {
  const ids = PLANETS.slice(startIdx || 0, (startIdx || 0) + count).map((p) => p.id);
  for (const id of ids) game.scan.surveyed.add(id);
  return ids;
}

// Planets inside the flare radius are already lost — mark them so the
// shot does not flood the log with fresh loss events.
function markLost(game) {
  for (const p of PLANETS) {
    if (p.orbitR < game.flare.radius) game.flare.lostPlanets.add(p.id);
  }
}

function discoverSome(game, count) {
  const discs = ANOMALIES.filter((a) => a.disc).slice(0, count);
  for (const a of discs) {
    game.scan.anomaliesFound.add(a.id);
    game.scan.discoveries.add(a.disc);
  }
  return discs;
}

function seedLog(game, lines) {
  for (const [text, kind] of lines) addLog(game.scan, text, kind, game.sol);
}

// Park the ship in Keth's gravity ring, mid-slingshot, bank high.
function parkAtKeth(game) {
  const keth = PLANETS.find((p) => p.id === 'p15');
  const pos = planetPosition(keth, game.t);
  // Ship just inside the influence ring, off the planet's shoulder.
  const infl = keth.radius * 6.5 + 60;
  const a = Math.atan2(pos.y, pos.x) + 0.6;
  game.ship.x = pos.x + Math.cos(a) * infl * 0.62;
  game.ship.y = pos.y + Math.sin(a) * infl * 0.62;
  // Tangential velocity, fast enough to slingshot visibly.
  const tang = a + Math.PI / 2;
  game.ship.vx = Math.cos(tang) * 185;
  game.ship.vy = Math.sin(tang) * 185;
  game.ship.heading = tang;
  game.ship.bank = 62;
  game.ship.bankEarned = 42;
  game.ship.bankSession = 42;
  game.ship.ringPlanet = keth;
  game.ship.ringDepth = 0.55;
  game.ship.inSlingshot = true;
  game.ship.speed = 185;
}

export function applyShot(game, name) {
  const hud = game.hud;
  if (name === 'cover') {
    game.t = 120;
    game.sol = 6;
    game.elapsed = 342;
    game.flare.radius = 700;
    markLost(game);
    surveySome(game, 9, 6); // Verdance..Keth: the Green Band + Frost
    discoverSome(game, 8);
    game.trade.ordersDone = 3;
    game.trade.completedOrders = ['o01', 'o03', 'o04'];
    game.trade.creditsEarned = 2140;
    game.ship.credits = 2840;
    game.ship.fuel = 64;
    game.ship.hull = 88;
    game.ship.shield = 72;
    game.ship.cargo = { he3: 4, ti: 6, xeno: 2, ice: 5 };
    game.ship.minedTotal = 17;
    game.mission.featsEarned.add('f01');
    game.mission.featsEarned.add('f02');
    game.mission.featsEarned.add('f03');
    game.mission.featsEarned.add('f05');
    game.mission.featsEarned.add('f10');
    game.mission.featsEarned.add('f16');
    parkAtKeth(game);
    seedLog(game, [
      ['Anomaly: Ring Diamonds (Crystal) · +200 cr', 'anomaly'],
      ['Discovery logged: Ring Diamonds', 'discovery'],
      ['Surveyed Lumen — Crystal World · +100 cr', 'survey'],
      ['Surveyed Verdance — Garden World · +75 cr', 'survey'],
      ['Order complete: Deliver 6 Titanium to Keth Ringworks — +320 cr', 'order'],
      ['Surveyed Bramble — Jungle World · +100 cr', 'survey'],
    ]);
    showBanner(hud, 'SLINGSHOT +42 Δv BANKED', 'Keth\'s gravity is free thrust — hold SHIFT to spend it', 'slingshot');
    return true;
  }

  if (name === 'chart') {
    game.t = 200;
    game.sol = 8;
    game.elapsed = 470;
    game.flare.radius = 1300;
    game.flare.nextStormIn = 18;
    markLost(game);
    surveySome(game, 14);
    discoverSome(game, 12);
    game.trade.ordersDone = 5;
    game.ship.credits = 4120;
    game.ship.fuel = 71;
    game.ship.hull = 92;
    game.ship.shield = 80;
    game.ship.x = 1650;
    game.ship.y = -420;
    game.ship.vx = 40;
    game.ship.vy = 90;
    game.ship.heading = 1.1;
    seedLog(game, [
      ['Surveyed Keth — Ringed Giant · +125 cr', 'survey'],
      ['Anomaly: Ice Roses (Garden) · +200 cr', 'anomaly'],
      ['Order complete: Deliver 5 Helium-3 to Frosthaven — +340 cr', 'order'],
      ['Solar storm passed — shields holding.', 'info'],
    ]);
    openChart(game.screens, game);
    return true;
  }

  if (name === 'report') {
    game.t = 620;
    game.sol = 11;
    game.elapsed = 640;
    game.flare.radius = 1980;
    markLost(game);
    surveySome(game, 18);
    discoverSome(game, 22);
    for (const a of ANOMALIES.slice(0, 30)) game.scan.anomaliesFound.add(a.id);
    game.trade.ordersDone = 8;
    game.trade.completedOrders = ['o01', 'o02', 'o03', 'o04', 'o05', 'o07', 'o08', 'o13'];
    game.ship.credits = 6840;
    game.ship.fuel = 58;
    game.ship.hull = 76;
    game.ship.shield = 64;
    // Park at the Exodus Gate — the ship that finished the mission.
    const gate = STATIONS.find((s) => s.id === 's6');
    const gpos = stationPosition(gate, game.t);
    game.ship.x = gpos.x + 60;
    game.ship.y = gpos.y;
    game.ship.vx = 0;
    game.ship.vy = 0;
    game.ship.heading = 0.4;
    game.ship.minedTotal = 34;
    game.ship.bankEarned = 612;
    game.ship.stormsSurvived = 4;
    game.mission.exodusDone = true;
    game.mission.exodusSol = 11;
    for (const f of ['f01', 'f02', 'f05', 'f06', 'f08', 'f10', 'f11', 'f13', 'f14', 'f17', 'f18']) {
      game.mission.featsEarned.add(f);
    }
    game.mission.medals.clear();
    for (const id of game.scan.surveyed) game.mission.medals.add(`planet:${id}`);
    for (const id of game.scan.discoveries) game.mission.medals.add(`disc:${id}`);
    const report = settlementReport(game);
    showReport(game.screens, report);
    return true;
  }

  if (name === 'atlas') {
    game.t = 300;
    game.sol = 9;
    game.elapsed = 540;
    game.flare.radius = 1420;
    markLost(game);
    surveySome(game, 16);
    discoverSome(game, 18);
    for (const a of ANOMALIES.slice(0, 26)) game.scan.anomaliesFound.add(a.id);
    game.trade.ordersDone = 6;
    game.ship.credits = 5230;
    game.mission.medals.clear();
    for (const id of game.scan.surveyed) game.mission.medals.add(`planet:${id}`);
    for (const id of game.scan.discoveries) game.mission.medals.add(`disc:${id}`);
    openAtlas(game.screens, game);
    return true;
  }

  return false;
}

export function markShotReady() {
  window.__shotReady = true;
}
export { clamp };
