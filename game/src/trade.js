// Trade & orders: six stations, a live market, docking, and the 24
// delivery/survey contracts that pay for the Exodus. Prices drift with
// the sol and with each station's character.
import { CONFIG, RESOURCES, RESOURCE_IDS } from './config.js';
import { ORDERS, STATIONS, stationById, planetById } from './data.js';
import { dist } from './random.js';
import { stationPosition, cargoUsed } from './physics.js';
import { addLog } from './scan.js';

export function newTradeState() {
  return {
    dockedAt: null,             // station id or null
    activeOrders: [],           // order ids accepted
    completedOrders: [],        // order ids finished
    failedOrders: [],           // order ids failed (deadline / target lost)
    offeredOrders: [],          // order ids currently on the board
    dockedStations: new Set(),  // station ids ever docked at (feat f17)
    marketSeed: 0,
    ordersTaken: 0,
    ordersDone: 0,
    creditsEarned: 0,
  };
}

// Market price of a resource at a station on a given sol.
// Deterministic: same sol + station + resource always gives the same price.
export function marketPrice(station, resId, sol) {
  const base = RESOURCES[resId].price;
  const drift = Math.sin(sol * 1.7 + station.orbitR * 0.01 + resId.length * 2.3) * 0.18;
  const hub = station.kind === 'Trade Hub' ? 1.08 : 1;
  return Math.max(2, Math.round(base * station.priceMult * hub * (1 + drift)));
}

export function nearestStation(ship, t, maxD) {
  let best = null;
  let bestD = maxD;
  for (const s of STATIONS) {
    const pos = stationPosition(s, t);
    const d = dist(ship.x, ship.y, pos.x, pos.y) - s.radius;
    if (d < bestD) {
      bestD = d;
      best = { station: s, pos, d };
    }
  }
  return best;
}

export function dockRange(station) {
  return station.radius + 70;
}

export function dock(ship, trade, station, sol, scan) {
  trade.dockedAt = station.id;
  trade.dockedStations.add(station.id);
  ship.dockedAt = station.id;
  ship.vx = 0;
  ship.vy = 0;
  if (station.id === 's6') {
    // The Exodus Gate: docking with 12+ surveys completes the mission.
    if (scan.surveyed.size >= 12) {
      return { kind: 'exodusReady', station };
    }
  }
  addLog(scan, `Docked at ${station.name} — ${station.kind}`, 'dock', sol);
  return { kind: 'docked', station };
}

export function undock(ship, trade) {
  trade.dockedAt = null;
  ship.dockedAt = null;
}

// Buy fuel: returns units actually bought.
export function buyFuel(ship, trade, station, units) {
  const price = Math.round(CONFIG.fuelPrice * station.priceMult);
  const want = Math.min(units, CONFIG.fuelCapacity - ship.fuel);
  const afford = Math.floor(ship.credits / price);
  const bought = Math.max(0, Math.min(want, afford));
  ship.fuel += bought;
  ship.credits -= bought * price;
  return { bought, price };
}

export function buyShield(ship, trade, station, units) {
  const price = Math.round(CONFIG.shieldPrice * station.priceMult);
  const want = Math.min(units, CONFIG.shieldMax - ship.shield);
  const afford = Math.floor(ship.credits / price);
  const bought = Math.max(0, Math.min(want, afford));
  ship.shield += bought;
  ship.credits -= bought * price;
  return { bought, price };
}

export function repairHull(ship, trade, station, units) {
  const price = Math.round(CONFIG.repairPrice * station.priceMult);
  const want = Math.min(units, CONFIG.hullMax - ship.hull);
  const afford = Math.floor(ship.credits / price);
  const bought = Math.max(0, Math.min(want, afford));
  ship.hull += bought;
  ship.credits -= bought * price;
  return { bought, price };
}

// Sell all of one resource. Returns credits earned.
export function sellResource(ship, trade, station, resId, sol) {
  const amount = ship.cargo[resId];
  if (amount <= 0) return 0;
  const price = marketPrice(station, resId, sol);
  const earned = amount * price;
  ship.cargo[resId] = 0;
  ship.credits += earned;
  trade.creditsEarned += earned;
  return earned;
}

// Sell everything in the hold.
export function sellAll(ship, trade, station, sol) {
  let total = 0;
  for (const id of RESOURCE_IDS) total += sellResource(ship, trade, station, id, sol);
  return total;
}

// The order board: 3 orders offered per station, drawn from the 24,
// skipping completed/failed/active ones.
export function boardOrders(trade, station) {
  const used = new Set([...trade.activeOrders, ...trade.completedOrders, ...trade.failedOrders]);
  const pool = ORDERS.filter((o) => !used.has(o.id));
  // Deterministic pick by station orbit + sol-free hash.
  const start = (station.orbitR / 10) % Math.max(1, pool.length);
  const out = [];
  for (let i = 0; i < 3 && pool.length > 0; i++) {
    out.push(pool[(Math.floor(start) + i * 5) % pool.length]);
  }
  return out;
}

export function acceptOrder(trade, order, scan, sol) {
  if (trade.activeOrders.length >= CONFIG.maxActiveOrders) return false;
  if (trade.activeOrders.includes(order.id)) return false;
  trade.activeOrders.push(order.id);
  trade.ordersTaken += 1;
  addLog(scan, `Order accepted: ${order.text} — ${order.reward} cr by Sol ${order.deadlineSol}`, 'order', sol);
  return true;
}

// Check every active order for completion or failure at a station.
export function checkOrders(ship, trade, scan, station, sol, lostPlanets, events) {
  for (const id of [...trade.activeOrders]) {
    const order = ORDERS.find((o) => o.id === id);
    if (!order) continue;
    // Target station lost to the flare: the order fails.
    const targetStation = stationById(order.to);
    if (targetStation && targetStation.orbitR < currentFlareRadius(events)) {
      failOrder(trade, scan, order, sol, 'target lost to the flare');
      continue;
    }
    if (sol > order.deadlineSol) {
      failOrder(trade, scan, order, sol, 'deadline passed');
      continue;
    }
    if (order.kind === 'deliver') {
      if (station.id === order.to && ship.cargo[order.res] >= order.amount) {
        ship.cargo[order.res] -= order.amount;
        completeOrder(trade, scan, order, sol, ship);
      }
    } else if (order.kind === 'survey') {
      if (scan.surveyed.has(order.planetId) && station.id === order.to) {
        completeOrder(trade, scan, order, sol, ship);
      }
    }
  }
  return events;
}

// The flare radius is passed through events' shared state by main.js.
function currentFlareRadius(events) {
  return events.flareRadius ?? Infinity;
}

function completeOrder(trade, scan, order, sol, ship) {
  trade.activeOrders = trade.activeOrders.filter((x) => x !== order.id);
  trade.completedOrders.push(order.id);
  trade.ordersDone += 1;
  ship.credits += order.reward;
  trade.creditsEarned += order.reward;
  addLog(scan, `Order complete: ${order.text} — +${order.reward} cr`, 'order', sol);
}

function failOrder(trade, scan, order, sol, why) {
  trade.activeOrders = trade.activeOrders.filter((x) => x !== order.id);
  trade.failedOrders.push(order.id);
  addLog(scan, `Order failed: ${order.text} (${why})`, 'fail', sol);
}

// Orders whose target planet was swallowed also fail (survey orders).
export function checkSurveyOrderLoss(trade, scan, lostPlanets, sol) {
  for (const id of [...trade.activeOrders]) {
    const order = ORDERS.find((o) => o.id === id);
    if (order && order.kind === 'survey' && lostPlanets.has(order.planetId)) {
      failOrder(trade, scan, order, sol, 'planet lost to the flare');
    }
  }
}

// Per-station specialities: what each station is best for, shown on
// its dock panel so a pilot plans routes instead of wandering.
export const STATION_SERVICES = {
  s1: { best: 'Cheapest fuel in the system (0.9x)', tip: 'Fill up here before the long dark outward.' },
  s2: { best: 'Best sell prices (Trade Hub, 1.08x)', tip: 'Sell ore here — the market pays over the odds.' },
  s3: { best: 'Best buyer of Titanium and Xenocrystal', tip: 'Bring ore here for the biggest payouts.' },
  s4: { best: 'Cheapest repairs and refinery work', tip: 'Ice is cheapest here; refine before you leave.' },
  s5: { best: 'Best buyer of Helium-3', tip: 'The Relay pays a premium for He-3 — bring it from the giants.' },
  s6: { best: 'The way out — the Exodus Gate', tip: 'Dock with 12 worlds surveyed to complete the mission.' },
};

export function stationServiceLine(station) {
  const s = STATION_SERVICES[station.id];
  if (!s) return '';
  return `${s.best}. ${s.tip}`;
}

// A station's buy price for fuel, with its own multiplier applied.
export function stationFuelPrice(station) {
  return Math.round(CONFIG.fuelPrice * station.priceMult);
}

// Which station pays most for a resource right now? The pilot plans
// routes around it — selling at the wrong station is money lost.
export function bestSellStation(resId, sol) {
  let best = null;
  let bestPrice = -1;
  for (const station of STATIONS) {
    const price = marketPrice(station, resId, sol);
    if (price > bestPrice) {
      bestPrice = price;
      best = station;
    }
  }
  return { station: best, price: bestPrice };
}

// The cheapest fuel in the system right now, for the dock panel.
export function cheapestFuelStation() {
  let best = null;
  let bestPrice = Infinity;
  for (const station of STATIONS) {
    const price = stationFuelPrice(station);
    if (price < bestPrice) {
      bestPrice = price;
      best = station;
    }
  }
  return { station: best, price: bestPrice };
}

export function orderById(id) {
  return ORDERS.find((o) => o.id === id);
}

export { STATIONS, ORDERS };
