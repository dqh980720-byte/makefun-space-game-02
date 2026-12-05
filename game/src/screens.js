// Screens for HELIOFALL: title, help, navigation chart, atlas,
// dock/trade panel, settlement report and game over. The chart is a
// 2D canvas overlay drawn from the live simulation; the rest are DOM.
import { CONFIG, RESOURCES, RESOURCE_IDS, NUMBERS_STRIP } from './config.js';
import { PLANETS, STATIONS, ANOMALIES, DISCOVERIES, ZONES, ZONE_BRIEFS, zoneOfRadius, anomaliesForPlanet, discoveryById } from './data.js';
import { formatCredits, formatTime } from './random.js';
import { planetPosition, stationPosition } from './physics.js';
import { marketPrice, boardOrders, orderById, stationServiceLine, bestSellStation } from './trade.js';
import { scoreBreakdown } from './missions.js';
import { escapeHtml } from './hud.js';
import { solsToFront } from './flare.js';

export function newScreens() {
  return {
    chartOpen: false,
    atlasOpen: false,
    dockOpen: false,
    helpOpen: false,
    reportOpen: false,
    gameOverOpen: false,
    dockStation: null,
  };
}

export function bindScreens(screens) {
  screens.el = {
    title: document.getElementById('screen-title'),
    help: document.getElementById('screen-help'),
    chart: document.getElementById('screen-chart'),
    chartCanvas: document.getElementById('chart-canvas'),
    atlas: document.getElementById('screen-atlas'),
    atlasBody: document.getElementById('atlas-body'),
    dock: document.getElementById('screen-dock'),
    dockBody: document.getElementById('dock-body'),
    pause: document.getElementById('screen-pause'),
    pauseBody: document.getElementById('pause-body'),
    report: document.getElementById('screen-report'),
    reportBody: document.getElementById('report-body'),
    event: document.getElementById('screen-event'),
    eventBody: document.getElementById('event-body'),
    gameover: document.getElementById('screen-gameover'),
    gameoverBody: document.getElementById('gameover-body'),
    hud: document.getElementById('hud'),
  };
  return screens;
}

function show(el) { if (el) el.classList.remove('hidden'); }
function hide(el) { if (el) el.classList.add('hidden'); }

export function showTitle(screens) {
  show(screens.el.title);
  hide(screens.el.hud);
}
export function hideTitle(screens) {
  hide(screens.el.title);
  show(screens.el.hud);
}

export function toggleHelp(screens) {
  screens.helpOpen = !screens.helpOpen;
  screens.el.help.classList.toggle('hidden', !screens.helpOpen);
  return screens.helpOpen;
}

// ---- Navigation Chart: the whole system on one canvas ----
export function drawChart(screens, game) {
  const canvas = screens.el.chartCanvas;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  const cx = W / 2;
  const cy = H / 2;
  const scale = (Math.min(W, H) / 2 - 30) / CONFIG.worldRadius;
  const px = (x) => cx + x * scale;
  const py = (y) => cy + y * scale;
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(4,8,18,0.96)';
  ctx.fillRect(0, 0, W, H);

  // Orbit circles.
  for (const p of PLANETS) {
    ctx.strokeStyle = ZONES[p.zone].color;
    ctx.globalAlpha = 0.22;
    ctx.beginPath();
    ctx.arc(cx, cy, p.orbitR * scale, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Flare front.
  ctx.strokeStyle = '#ff3a00';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, game.flare.radius * scale, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,58,0,0.14)';
  ctx.beginPath();
  ctx.arc(cx, cy, game.flare.radius * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff8a2a';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(`FLARE FRONT — ${Math.round(game.flare.radius)}u`, cx - game.flare.radius * scale - 8, cy);
  ctx.textAlign = 'left';
  ctx.lineWidth = 1;

  // Star.
  const starGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 26);
  starGrad.addColorStop(0, '#fff6c8');
  starGrad.addColorStop(0.5, '#ffb347');
  starGrad.addColorStop(1, 'rgba(255,106,31,0)');
  ctx.fillStyle = starGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff6c8';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('HELIOS — DYING STAR', cx + 12, cy + 4);

  // Planets.
  for (const p of PLANETS) {
    const pos = planetPosition(p, game.t);
    const x = px(pos.x);
    const y = py(pos.y);
    const lost = game.flare.lostPlanets.has(p.id);
    const surveyed = game.scan.surveyed.has(p.id);
    ctx.fillStyle = lost ? '#5a2418' : p.c1;
    ctx.beginPath();
    ctx.arc(x, y, lost ? 3 : Math.max(4, p.radius * 0.32), 0, Math.PI * 2);
    ctx.fill();
    if (surveyed) {
      ctx.strokeStyle = '#7fe7ff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y, Math.max(6, p.radius * 0.32) + 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 1;
    }
    if (lost) {
      ctx.strokeStyle = '#ff3a00';
      ctx.beginPath();
      ctx.moveTo(x - 5, y - 5);
      ctx.lineTo(x + 5, y + 5);
      ctx.moveTo(x + 5, y - 5);
      ctx.lineTo(x - 5, y + 5);
      ctx.stroke();
    }
    ctx.fillStyle = lost ? '#8a6a5a' : '#dfe9f2';
    ctx.font = '11px Georgia, serif';
    // Lost worlds get no name — only the X, so the inner chart stays readable.
    if (!lost) ctx.fillText(p.name, x + 7, y + 4);
  }

  // Stations.
  for (const s of STATIONS) {
    const pos = stationPosition(s, game.t);
    const x = px(pos.x);
    const y = py(pos.y);
    ctx.fillStyle = s.id === 's6' ? '#54e8ff' : '#ffd27f';
    ctx.fillRect(x - 4, y - 4, 8, 8);
    // Stations inside the flare front get a marker only — their names
    // would pile onto the star label in the crowded inner system.
    if (pos && Math.hypot(pos.x, pos.y) > game.flare.radius) {
      ctx.fillStyle = '#bfe8ff';
      ctx.font = 'bold 11px Georgia, serif';
      ctx.fillText(s.name.toUpperCase(), x + 7, y - 4);
    }
  }

  // Ship + slingshot arc (recent trail).
  const ship = game.ship;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(px(ship.x), py(ship.y), 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7fd4ff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(px(ship.x), py(ship.y), 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1;
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText('YOU — SS HELIOFALL', px(ship.x) + 12, py(ship.y) - 10);

  // Legend.
  ctx.fillStyle = '#dfe9f2';
  ctx.font = '13px Georgia, serif';
  const legend = [
    'NAVIGATION CHART — the whole Helios system',
    `Flare front ${Math.round(game.flare.radius)}u · next storm in ${Math.max(0, Math.ceil(game.flare.nextStormIn))}s`,
    `Surveyed ${game.scan.surveyed.size}/24 planets · ${game.scan.discoveries.size}/36 discoveries · ${game.trade.ordersDone} orders done`,
    'Circle = surveyed · X = lost to the flare · ◆ = station · ring = Exodus Gate',
  ];
  legend.forEach((line, i) => ctx.fillText(line, 16, 24 + i * 20));
  ctx.fillStyle = '#8aa0b8';
  ctx.font = '12px Georgia, serif';
  ctx.fillText('C / ESC to close · the flare keeps moving while you look', 16, H - 14);
}

export function openChart(screens, game) {
  screens.chartOpen = true;
  show(screens.el.chart);
  drawChart(screens, game);
}
export function closeChart(screens) {
  screens.chartOpen = false;
  hide(screens.el.chart);
}

// ---- Atlas: the compendium proving content volume ----
export function renderAtlas(screens, game) {
  const { scan, flare } = game;
  const rows = PLANETS.map((p) => {
    const anomalies = anomaliesForPlanet(p.id);
    const found = anomalies.filter((a) => scan.anomaliesFound.has(a.id)).length;
    const lost = flare.lostPlanets.has(p.id);
    const sols = lost ? 'LOST' : `${solsToFront(flare, p.orbitR, game.sol).toFixed(1)} sols`;
    const res = ['he3', 'ti', 'xeno', 'ice'].filter((r) => p.res[r] > 0)
      .map((r) => `${RESOURCES[r].name} ${'●'.repeat(p.res[r])}`).join(', ') || 'Barren';
    return `<tr class="${lost ? 'lost' : ''}"><td>${p.name}</td><td>${ZONES[p.zone].name}</td><td>${p.type}</td>` +
      `<td>${res}</td><td>${p.hazard}</td><td>${scan.surveyed.has(p.id) ? '✓ SURVEYED' : '—'}</td>` +
      `<td>${found}/${anomalies.length}</td><td>${sols}</td></tr>`;
  }).join('');
  const discs = DISCOVERIES.map((d) => {
    const found = scan.discoveries.has(d.id);
    return `<div class="disc ${found ? 'found' : ''}"><b>${found ? '✓' : '·'} ${escapeHtml(d.title)}</b>${found ? `<span>${escapeHtml(d.body)}</span>` : '<span>Undiscovered — scan its anomaly.</span>'}</div>`;
  }).join('');
  const anoms = ANOMALIES.map((a) => {
    const found = scan.anomaliesFound.has(a.id);
    const planet = PLANETS.find((p) => p.id === a.planetId);
    return `<div class="anom ${found ? 'found' : ''}">${found ? '✓' : '·'} ${escapeHtml(a.name)} <i>(${a.kind} · ${planet.name})</i></div>`;
  }).join('');
  screens.el.atlasBody.innerHTML =
    `<h2>ATLAS OF HELIOS — 24 planets · 48 anomalies · 36 discoveries</h2>` +
    `<p class="atlas-sub">Surveyed ${scan.surveyed.size}/24 · Anomalies ${scan.anomaliesFound.size}/48 · Discoveries ${scan.discoveries.size}/36 · Medals ${game.mission.medals.size}/60</p>` +
    `<table class="atlas-table"><tr><th>Planet</th><th>Zone</th><th>Type</th><th>Resources</th><th>Hazard</th><th>Survey</th><th>Anom.</th><th>Flare in</th></tr>${rows}</table>` +
    `<h3>Discoveries — the Codex</h3><div class="disc-list">${discs}</div>` +
    `<h3>Anomalies — 48 sites</h3><div class="anom-list">${anoms}</div>` +
    `<p class="atlas-sub">X / ESC to close</p>`;
}

export function openAtlas(screens, game) {
  screens.atlasOpen = true;
  renderAtlas(screens, game);
  show(screens.el.atlas);
}
export function closeAtlas(screens) {
  screens.atlasOpen = false;
  hide(screens.el.atlas);
}

// ---- Pause: live mission stats while the clock holds ----
export function showPause(screens, game) {
  const { ship, scan, trade, flare, mission, sol, elapsed } = game;
  const gap = Math.max(0, Math.round(ship.flareGap ?? 0));
  screens.el.pauseBody.innerHTML =
    `<h2>PAUSED — SOL ${sol}</h2>` +
    `<p class="report-sub">The flare front holds at ${Math.round(flare.radius)}u — ${gap}u behind you. It waits for no one, but it waits for this screen.</p>` +
    `<div class="report-grid">` +
    `<div><b>${formatCredits(ship.credits)}</b><span>credits</span></div>` +
    `<div><b>${scan.surveyed.size}/24</b><span>planets surveyed</span></div>` +
    `<div><b>${scan.discoveries.size}/36</b><span>discoveries</span></div>` +
    `<div><b>${scan.anomaliesFound.size}/48</b><span>anomalies</span></div>` +
    `<div><b>${trade.ordersDone}</b><span>orders done</span></div>` +
    `<div><b>${mission.medals.size}/60</b><span>medals</span></div>` +
    `<div><b>${mission.featsEarned.size}/18</b><span>feats</span></div>` +
    `<div><b>${Math.round(ship.bankEarned)} Δv</b><span>banked free</span></div>` +
    `<div><b>${ship.minedTotal}</b><span>units mined</span></div>` +
    `<div><b>${Math.round(ship.fuel)}</b><span>fuel left</span></div>` +
    `<div><b>${formatTime(elapsed)}</b><span>mission time</span></div>` +
    `<div><b>${formatCredits(mission.score)}</b><span>score so far</span></div>` +
    `</div>` +
    `<p class="report-sub">Systems: ${['Slingshot Gravity', 'Fuel & Burns', 'Flare Front', 'Solar Storms', 'Scanning', 'Mining & Refining', 'Trade & Orders', 'Anomalies & Discovery Log', 'Ship Systems', 'Navigation Chart', 'Feats & Medals', 'Mission Clock'].join(' · ')}</p>` +
    `<p><button data-pause="resume">RESUME (P)</button> <button data-pause="restart">NEW MISSION (T)</button> <button data-pause="help">HOW TO FLY (H)</button></p>`;
  show(screens.el.pause);
}
export function hidePause(screens) {
  hide(screens.el.pause);
}

// ---- Dock / trade panel ----
export function renderDock(screens, game) {
  const station = screens.dockStation;
  if (!station) return;
  const { ship, trade, sol } = game;
  const board = boardOrders(trade, station);
  // Best-price hint: where each resource in the hold would sell best.
  const bestHints = RESOURCE_IDS.filter((id) => ship.cargo[id] > 0).map((id) => {
    const best = bestSellStation(id, sol);
    const here = marketPrice(station, id, sol);
    return best.station.id === station.id
      ? `${RESOURCES[id].name}: best price here (${here} cr)`
      : `${RESOURCES[id].name}: ${here} cr here, ${best.price} cr at ${best.station.name}`;
  }).join(' · ') || 'Hold is empty — mine ore (M) or take an order.';
  const priceRows = RESOURCE_IDS.map((id) => {
    const price = marketPrice(station, id, sol);
    return `<tr><td>${RESOURCES[id].name}</td><td>${price} cr</td><td>${ship.cargo[id]} in hold</td>` +
      `<td><button data-sell="${id}">SELL ALL</button></td></tr>`;
  }).join('');
  const orderRows = board.map((o) => {
    const target = o.kind === 'deliver' ? STATIONS.find((s) => s.id === o.to).name
      : `${PLANETS.find((p) => p.id === o.planetId).name} → ${STATIONS.find((s) => s.id === o.to).name}`;
    const active = trade.activeOrders.includes(o.id);
    return `<tr><td>${escapeHtml(o.text)}</td><td>${target}</td><td>${o.reward} cr</td><td>Sol ${o.deadlineSol}</td>` +
      `<td>${active ? 'ACCEPTED' : `<button data-order="${o.id}">ACCEPT</button>`}</td></tr>`;
  }).join('');
  const activeRows = trade.activeOrders.map((id) => {
    const o = orderById(id);
    return `<tr><td>${escapeHtml(o.text)}</td><td>${o.reward} cr</td><td>Sol ${o.deadlineSol}</td></tr>`;
  }).join('') || '<tr><td colspan="3">No active orders.</td></tr>';
  screens.el.dockBody.innerHTML =
    `<h2>${escapeHtml(station.name)} — ${escapeHtml(station.kind)}</h2>` +
    `<p class="dock-desc">${escapeHtml(station.desc)}</p>` +
    `<p class="dock-desc"><b>Station speciality:</b> ${escapeHtml(stationServiceLine(station))}</p>` +
    `<p class="dock-wallet">Credits: <b>${formatCredits(ship.credits)} cr</b> · Fuel ${Math.round(ship.fuel)}/${CONFIG.fuelCapacity} · Hull ${Math.round(ship.hull)} · Shield ${Math.round(ship.shield)}</p>` +
    `<p class="dock-desc">Best prices: ${escapeHtml(bestHints)}</p>` +
    `<div class="dock-cols"><div><h3>Services</h3>` +
    `<button data-buy="fuel">BUY FUEL — ${Math.round(CONFIG.fuelPrice * station.priceMult)} cr/u (fill)</button> ` +
    `<button data-buy="repair">REPAIR HULL — ${Math.round(CONFIG.repairPrice * station.priceMult)} cr/pt (full)</button> ` +
    `<button data-buy="shield">RECHARGE SHIELD — ${Math.round(CONFIG.shieldPrice * station.priceMult)} cr/pt (full)</button> ` +
    `<button data-buy="sellall">SELL ALL CARGO</button> ` +
    `<button data-buy="undock">UNDOCK (F)</button></div>` +
    `<div><h3>Market — sell your ore</h3><table class="dock-table">${priceRows}</table></div></div>` +
    `<h3>Order board — 24 contracts in the system</h3><table class="dock-table">${orderRows}</table>` +
    `<h3>Your active orders (${trade.activeOrders.length}/3)</h3><table class="dock-table">${activeRows}</table>` +
    (station.id === 's6'
      ? `<p class="dock-gate">${game.scan.surveyed.size >= 12
        ? 'THE EXODUS GATE IS OPEN. Surveyed ' + game.scan.surveyed.size + '/24 worlds. <button data-buy="exodus">COMPLETE THE EXODUS</button>'
        : 'The Gate needs 12 surveyed worlds before it opens. You have ' + game.scan.surveyed.size + '.'}</p>`
      : '');
}

export function openDock(screens, game, station) {
  screens.dockOpen = true;
  screens.dockStation = station;
  renderDock(screens, game);
  show(screens.el.dock);
}
export function closeDock(screens) {
  screens.dockOpen = false;
  screens.dockStation = null;
  hide(screens.el.dock);
}

// ---- Random space event ----
export function showEvent(screens, def) {
  const choices = def.choices.map((c, i) =>
    `<button data-event="${i}">${i + 1}. ${escapeHtml(c.label)}</button>`).join(' ');
  screens.el.eventBody.innerHTML =
    `<h2>${escapeHtml(def.title)}</h2><p class="report-sub">${escapeHtml(def.text)}</p>` +
    `<p class="btn-row">${choices}</p><p class="atlas-sub">Press 1 or 2, or click. The event fades in 25 s.</p>`;
  show(screens.el.event);
}
export function hideEvent(screens) {
  hide(screens.el.event);
}

// ---- Settlement report ----
export function showReport(screens, report) {
  screens.reportOpen = true;
  const featRows = report.feats.map((f) => `★ ${escapeHtml(f.name)}`).join(' · ')
    || 'No feats yet — fly more.';
  const scoreRows = report.scoreRows.map(([label, value]) =>
    `<tr><td>${escapeHtml(label)}</td><td>${formatCredits(value)}</td></tr>`).join('');
  screens.el.reportBody.innerHTML =
    `<h2>${report.exodus ? 'EXODUS COMPLETE' : 'MISSION REPORT'}</h2>` +
    `<p class="report-sub">${report.exodus
      ? 'You carried the system\'s last light through the Gate. Helios dies behind you; its worlds live on in your log.'
      : 'The mission continues — dock at the Exodus Gate with 12 worlds surveyed to complete the Exodus.'}</p>` +
    `<div class="report-grid">` +
    `<div><b>${formatCredits(report.credits)}</b><span>credits</span></div>` +
    `<div><b>${report.surveyed}/${report.planetsTotal}</b><span>planets surveyed</span></div>` +
    `<div><b>${report.discoveries}/36</b><span>discoveries</span></div>` +
    `<div><b>${report.anomalies}/48</b><span>anomalies</span></div>` +
    `<div><b>${report.ordersDone}</b><span>orders done</span></div>` +
    `<div><b>${report.medals}/60</b><span>medals</span></div>` +
    `<div><b>${report.feats.length}/18</b><span>feats</span></div>` +
    `<div><b>${report.bankEarned} Δv</b><span>banked free</span></div>` +
    `<div><b>${report.mined}</b><span>units mined</span></div>` +
    `<div><b>${report.storms}</b><span>storms survived</span></div>` +
    `<div><b>Sol ${report.sol}</b><span>mission time ${formatTime(report.elapsed)}</span></div>` +
    `<div><b>${formatCredits(report.score)}</b><span>SCORE</span></div>` +
    `</div><h3>How the score is made</h3><table class="dock-table">${scoreRows}</table><h3>Feats earned (${report.feats.length}/18)</h3><p class="feat-line">${featRows}</p>` +
    `<p class="report-sub">${NUMBERS_STRIP}</p>` +
    `<p><button data-report="continue">KEEP FLYING</button> <button data-report="restart">NEW MISSION</button></p>`;
  show(screens.el.report);
}
export function hideReport(screens) {
  screens.reportOpen = false;
  hide(screens.el.report);
}

// ---- Game over ----
export function showGameOver(screens, reason, report) {
  screens.gameOverOpen = true;
  screens.el.gameoverBody.innerHTML =
    `<h2>SHIP LOST</h2><p class="report-sub">${escapeHtml(reason)}</p>` +
    `<p>Score <b>${formatCredits(report.score)}</b> · Surveyed ${report.surveyed}/24 · Discoveries ${report.discoveries}/36 · Orders ${report.ordersDone} · Sol ${report.sol}</p>` +
    `<p><button data-gameover="restart">FLY AGAIN (T)</button></p>`;
  show(screens.el.gameover);
}
export function hideGameOver(screens) {
  screens.gameOverOpen = false;
  hide(screens.el.gameover);
}
