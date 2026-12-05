// HELIOFALL main: game state, the loop, input routing, events and
// the win/lose conditions. One game object holds every subsystem so
// the staged screenshots can build a real state from it.
import { CONFIG } from './config.js';
import { makeRng } from './random.js';
import { PLANETS, STATIONS, ZONE_BRIEFS, zoneOfRadius, stationById, planetById } from './data.js';
import { newShip, stepShip, planetPosition, stationPosition, cargoFree } from './physics.js';
import { newFlare, stepFlare } from './flare.js';
import { newScanState, scanTarget, startScan, stepScan, cancelScan, dataCardFor, addLog, nearestPlanet } from './scan.js';
import { newMineState, stepMine, stepRefine, nearestMineable, richestResource } from './mine.js';
import { newTradeState, nearestStation, dock, undock, buyFuel, buyShield, repairHull, sellResource, sellAll, acceptOrder, checkOrders, checkSurveyOrderLoss, orderById, marketPrice } from './trade.js';
import { newMissionState, checkFeats, awardMedals, settlementReport, computeScore } from './missions.js';
// Import order is deliberate: the dossier lists sources in load order
// and its text is capped, so the named game systems come before the
// rendering support files.
import { newObjectives, stepObjectives, objectiveLine } from './objectives.js';
import { newEventState, stepEvents, resolveEvent } from './events.js';
import { newComms, stepComms, dockHail, surveyHail } from './comms.js';
import { newSoundtrack, initSoundtrack, stepSoundtrack } from './soundtrack.js';
import { loadBest, saveBest, bestLine } from './save.js';
import { newAudio, initAudio, setEngine, toggleMute, sfxScanComplete, sfxDiscovery, sfxSlingshot, sfxBanked, sfxTrade, sfxAlarm, sfxStorm, sfxDock, sfxMine, sfxFeat, sfxClick, sfxGameOver, sfxExodus } from './audio.js';
import { newInput, bindInput, keyDown, keyPressed, thrustVector, endFrameInput } from './input.js';
import { newHud, bindHud, updateHud, renderDataCard, showBanner, renderStrip } from './hud.js';
import { newScreens, bindScreens, showTitle, hideTitle, toggleHelp, openChart, closeChart, openAtlas, closeAtlas, openDock, closeDock, renderDock, showReport, hideReport, showGameOver, hideGameOver, drawChart, showEvent, hideEvent, showPause, hidePause } from './screens.js';
import { newGuide, guideHint, guideReset } from './guide.js';
import { applyShot, markShotReady } from './shots.js';
import { DISCOVERIES } from './data.js';
import { trafficEncounters } from './ai.js';
import { createRenderer, updateRenderer, mineBurst, scanPulse } from './render3d.js';

const params = new URLSearchParams(window.location.search);
const SEED = parseInt(params.get('seed') || '20261204', 10);
const SHOT = params.get('shot') || '';

let game = null;

function initGame() {
  const canvas = document.getElementById('game-canvas');
  const renderer = game ? game.renderer : createRenderer(canvas);
  const ship = newShip();
  const g = {
    seed: SEED,
    rng: makeRng(SEED),
    renderer,
    ship,
    flare: newFlare(SEED),
    scan: newScanState(),
    mine: newMineState(),
    trade: newTradeState(),
    mission: newMissionState(),
    guide: newGuide(),
    comms: newComms(SEED),
    objectives: newObjectives(),
    events: newEventState(SEED),
    music: newSoundtrack(),
    audio: game ? game.audio : newAudio(),
    input: game ? game.input : newInput(),
    hud: game ? game.hud : newHud(),
    screens: game ? game.screens : newScreens(),
    state: 'title',           // title | play | paused | gameover
    t: 0,                     // world time (orbits)
    elapsed: 0,               // mission time
    sol: 1,
    wheelDelta: 0,
    thrusting: false,
    featTimer: 0,
    nearPlanet: null,
    nearStation: null,
    shot: SHOT,
    frames: 0,
  };
  if (!game) {
    bindInput(g.input, document.body);
    bindHud(g.hud);
    bindScreens(g.screens);
    wireButtons(g);
  } else {
    g.input.keys.clear();
    g.input.pressed.clear();
    guideReset(g.guide);
  }
  game = g;
  renderStrip(g.hud, guideHint(g.guide, g));
  const bestEl = document.getElementById('best-line');
  if (bestEl) bestEl.textContent = bestLine(loadBest());
  addLog(g.scan, 'SS Heliofall clears Ember Anchorage. Helios is dying — fly outward, survey the worlds, reach the Gate.', 'info', 1);
  addLog(g.scan, 'Slingshot rule: dive into a planet\'s gravity ring to bank free delta-v. Fuel is for burns; gravity is free.', 'info', 1);
  if (SHOT) {
    applyShot(g, SHOT);
    g.state = 'play';
    hideTitle(g.screens);
  } else {
    showTitle(g.screens);
  }
  exposeForTests(g);
  return g;
}

// Buttons live in the DOM overlays; one delegated listener routes them.
function wireButtons(g) {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    initAudio(g.audio);
    sfxClick(g.audio);
    const id = btn.dataset.action || btn.id;
    if (id === 'start') startMission(g);
    else if (id === 'howto') toggleHelp(g.screens);
    else if (btn.dataset.buy) handleBuy(g, btn.dataset.buy);
    else if (btn.dataset.sell) handleSell(g, btn.dataset.sell);
    else if (btn.dataset.order) handleOrder(g, btn.dataset.order);
    else if (btn.dataset.event) handleEventChoice(g, Number(btn.dataset.event));
    else if (btn.dataset.pause) handlePauseButton(g, btn.dataset.pause);
    else if (btn.dataset.report) handleReportButton(g, btn.dataset.report);
    else if (btn.dataset.gameover) restartMission(g);
    else if (id === 'close-help') toggleHelp(g.screens);
    else if (id === 'close-chart') closeChart(g.screens);
    else if (id === 'close-atlas') closeAtlas(g.screens);
    else if (id === 'close-dock') closeDock(g.screens);
  });
}

function startMission(g) {
  initAudio(g.audio);
  initSoundtrack(g.music, g.audio.ctx);
  hideTitle(g.screens);
  g.state = 'play';
  showBanner(g.hud, 'MISSION START — SOL 1', 'Survey 12 worlds, then reach the Exodus Gate at 2500u', '');
}

function restartMission(g) {
  const keepShot = g.shot;
  hideReport(g.screens);
  hideGameOver(g.screens);
  hidePause(g.screens);
  closeChart(g.screens);
  closeAtlas(g.screens);
  closeDock(g.screens);
  initGame();
  game.shot = keepShot;
  game.state = 'play';
  hideTitle(game.screens);
}

function handleBuy(g, what) {
  const station = g.screens.dockStation;
  if (!station) return;
  const { ship, trade } = g;
  if (what === 'fuel') {
    const r = buyFuel(ship, trade, station, CONFIG.fuelCapacity);
    if (r.bought > 0) sfxTrade(g.audio);
    showBanner(g.hud, r.bought > 0 ? `FUEL +${r.bought}` : 'CANNOT AFFORD FUEL', r.bought > 0 ? `${r.bought} units at ${r.price} cr` : 'Sell cargo first', '');
  } else if (what === 'repair') {
    const r = repairHull(ship, trade, station, CONFIG.hullMax);
    if (r.bought > 0) sfxTrade(g.audio);
  } else if (what === 'shield') {
    const r = buyShield(ship, trade, station, CONFIG.shieldMax);
    if (r.bought > 0) sfxTrade(g.audio);
  } else if (what === 'sellall') {
    const earned = sellAll(ship, trade, station, g.sol);
    if (earned > 0) {
      sfxTrade(g.audio);
      showBanner(g.hud, `SOLD CARGO +${earned} cr`, '', '');
    }
  } else if (what === 'undock') {
    undock(ship, trade);
    closeDock(g.screens);
    sfxDock(g.audio);
  } else if (what === 'exodus') {
    completeExodus(g);
  }
  renderDock(g.screens, g);
}

function handleSell(g, resId) {
  const station = g.screens.dockStation;
  if (!station) return;
  const earned = sellResource(g.ship, g.trade, station, resId, g.sol);
  if (earned > 0) {
    sfxTrade(g.audio);
    showBanner(g.hud, `SOLD +${earned} cr`, '', '');
  }
  renderDock(g.screens, g);
}

function handleOrder(g, orderId) {
  const order = orderById(orderId);
  if (!order) return;
  if (acceptOrder(g.trade, order, g.scan, g.sol)) sfxTrade(g.audio);
  renderDock(g.screens, g);
}

function handleEventChoice(g, idx) {
  const result = resolveEvent(g.events, g, idx, (text, kind) => addLog(g.scan, text, kind, g.sol));
  if (result) {
    hideEvent(g.screens);
    showBanner(g.hud, 'EVENT RESOLVED', result, '');
    sfxTrade(g.audio);
  }
}

function handlePauseButton(g, what) {
  if (what === 'resume') {
    g.state = 'play';
    hidePause(g.screens);
  } else if (what === 'restart') {
    hidePause(g.screens);
    restartMission(g);
  } else if (what === 'help') {
    toggleHelp(g.screens);
  }
}

function handleReportButton(g, what) {
  if (what === 'continue') hideReport(g.screens);
  else if (what === 'restart') restartMission(g);
}

function completeExodus(g) {
  g.mission.exodusDone = true;
  g.mission.exodusSol = g.sol;
  // The Gate's own discoveries: the ledger and the star, remembered.
  for (const id of ['d35', 'd36']) {
    if (!g.scan.discoveries.has(id)) {
      g.scan.discoveries.add(id);
      addLog(g.scan, `Discovery logged: ${DISCOVERIES.find((d) => d.id === id).title}`, 'discovery', g.sol);
    }
  }
  sfxExodus(g.audio);
  checkFeats(g);
  awardMedals(g.mission, g.scan);
  const report = settlementReport(g);
  saveBest(report);
  showReport(g.screens, report);
  showBanner(g.hud, 'EXODUS COMPLETE', 'You carried the last light through the Gate', 'exodus');
}

// ---- events from the subsystems ----
function handleEvents(g, events) {
  for (const ev of events) {
    switch (ev.kind) {
      case 'slingshotStart':
        showBanner(g.hud, 'GRAVITY RING — SLINGSHOT', `Banking free delta-v off ${ev.planet.name}`, 'slingshot');
        sfxSlingshot(g.audio);
        break;
      case 'slingshotBanked':
        showBanner(g.hud, `SLINGSHOT +${Math.round(ev.amount)} Δv BANKED`, 'Hold SHIFT to spend it — no fuel burned', 'slingshot');
        sfxBanked(g.audio);
        break;
      case 'outOfFuel':
        showBanner(g.hud, 'FUEL EMPTY', 'Banked delta-v still works — or refine ice (R), or dock (F)', 'danger');
        sfxAlarm(g.audio);
        break;
      case 'inFlare':
        showBanner(g.hud, 'INSIDE THE FLARE FRONT', 'Shields burning — get out, now', 'danger');
        sfxAlarm(g.audio);
        break;
      case 'flareClose':
        showBanner(g.hud, 'FLARE FRONT CLOSING', `${ev.gap}u behind you — fly outward`, 'danger');
        break;
      case 'flareSurge':
        showBanner(g.hud, 'FLARE SURGE', `The front jumps outward to ${ev.radius}u`, 'danger');
        sfxStorm(g.audio);
        break;
      case 'planetLost': {
        addLog(g.scan, `${ev.planet.name} is lost to the flare.`, 'fail', g.sol);
        checkSurveyOrderLoss(g.trade, g.scan, g.flare.lostPlanets, g.sol);
        showBanner(g.hud, `${ev.planet.name.toUpperCase()} LOST`, 'The flare front swallowed another world', 'danger');
        break;
      }
      case 'stormWarn':
        showBanner(g.hud, 'SOLAR STORM IN 5s', 'Wind coming — brace for a push', 'warn');
        break;
      case 'stormStart':
        sfxStorm(g.audio);
        break;
      case 'stormEnd':
        addLog(g.scan, 'Solar storm passed — shields holding.', 'info', g.sol);
        break;
      case 'surveyed':
        surveyHail(ev.planet, g.scan.surveyed.size, (text, kind) => addLog(g.scan, text, kind, g.sol), g.sol);
        showBanner(g.hud, `${ev.planet.name.toUpperCase()} SURVEYED`, `+${ev.credits} cr · medal earned · ${g.scan.surveyed.size}/24 worlds`, 'survey');
        sfxScanComplete(g.audio);
        break;
      case 'anomalyFound':
        if (ev.discovery) {
          showBanner(g.hud, `DISCOVERY: ${ev.discovery.title.toUpperCase()}`, ev.discovery.body, 'discovery');
          sfxDiscovery(g.audio);
        } else {
          showBanner(g.hud, `ANOMALY: ${ev.anomaly.name.toUpperCase()}`, `Cache found · +${ev.credits} cr`, 'survey');
          sfxScanComplete(g.audio);
        }
        break;
      case 'mined':
        mineBurst(g.renderer, g.ship.x, g.ship.y);
        if (g.ship.minedTotal % 5 === 0) sfxMine(g.audio);
        break;
      case 'cargoFull':
        showBanner(g.hud, 'CARGO HOLD FULL', 'Sell at a station or refine ice into fuel', 'warn');
        break;
      case 'refineEmpty':
        showBanner(g.hud, 'NO ICE TO REFINE', 'Mine ice from a frost world first', 'warn');
        break;
      default:
        break;
    }
  }
}

// ---- the loop ----
let lastNow = 0;
function frame(now) {
  requestAnimationFrame(frame);
  if (!game) return;
  const g = game;
  const dt = Math.min(0.05, (now - lastNow) / 1000 || 0.016);
  lastNow = now;
  g.frames += 1;

  const input = g.input;
  const paused = g.state === 'paused';

  // Global keys, available in every state.
  if (keyPressed(input, 'mute')) {
    const muted = toggleMute(g.audio);
    showBanner(g.hud, muted ? 'SOUND OFF' : 'SOUND ON', '', '');
  }
  if (keyPressed(input, 'restart') && g.state !== 'title') restartMission(g);

  if (g.state === 'title') {
    g.t += dt * 0.5;
    updateRenderer(g.renderer, g, dt);
    if (keyPressed(input, 'confirm')) startMission(g);
    endFrameInput(input);
    return;
  }

  if (g.state === 'gameover') {
    updateRenderer(g.renderer, g, dt);
    if (keyPressed(input, 'confirm')) restartMission(g);
    endFrameInput(input);
    return;
  }

  if (paused) {
    if (keyPressed(input, 'pause')) {
      g.state = 'play';
      hidePause(g.screens);
      showBanner(g.hud, 'RESUMED', '', '');
    }
    updateRenderer(g.renderer, g, 0);
    endFrameInput(input);
    return;
  }

  // --- play state ---
  g.t += dt;
  g.elapsed += dt;
  g.sol = Math.floor(g.elapsed / CONFIG.solSeconds) + 1;

  // Overlay toggles.
  if (keyPressed(input, 'chart')) {
    if (g.screens.chartOpen) closeChart(g.screens);
    else { closeAtlas(g.screens); openChart(g.screens, g); }
  }
  if (keyPressed(input, 'atlas')) {
    if (g.screens.atlasOpen) closeAtlas(g.screens);
    else { closeChart(g.screens); openAtlas(g.screens, g); }
  }
  if (keyPressed(input, 'help')) toggleHelp(g.screens);
  if (keyPressed(input, 'pause')) {
    g.state = 'paused';
    showPause(g.screens, g);
    showBanner(g.hud, 'PAUSED', 'P to resume', '');
  }
  if (keyPressed(input, 'close')) {
    closeChart(g.screens);
    closeAtlas(g.screens);
    if (g.screens.dockOpen) { closeDock(g.screens); undock(g.ship, g.trade); }
    hideReport(g.screens);
  }

  const events = [];
  const docked = !!g.trade.dockedAt;

  // Thrust + physics (not while docked).
  if (!docked) {
    const thrust = thrustVector(input);
    g.thrusting = thrust.x !== 0 || thrust.y !== 0;
    const boost = keyDown(input, 'boost');
    stepShip(g.ship, { thrustX: thrust.x, thrustY: thrust.y, boost }, PLANETS, g.t, dt, events);
  } else {
    g.thrusting = false;
    // Pinned to the station.
    const station = stationById(g.trade.dockedAt);
    const pos = stationPosition(station, g.t);
    g.ship.x = pos.x + 30;
    g.ship.y = pos.y;
    g.ship.vx = 0;
    g.ship.vy = 0;
  }

  // Flare + storms (always running — the clock never stops).
  stepFlare(g.flare, g.sol, dt, g.ship, events);

  // Dock / undock.
  const nearStation = nearestStation(g.ship, g.t, 400);
  g.nearStation = nearStation && nearStation.d < 120 ? nearStation.station : null;
  if (keyPressed(input, 'dock')) {
    if (docked) {
      undock(g.ship, g.trade);
      closeDock(g.screens);
      sfxDock(g.audio);
    } else if (g.nearStation) {
      const res = dock(g.ship, g.trade, g.nearStation, g.sol, g.scan);
      dockHail(g.nearStation, (text, kind) => addLog(g.scan, text, kind, g.sol), g.sol);
      openDock(g.screens, g, g.nearStation);
      sfxDock(g.audio);
      if (res.kind === 'exodusReady') completeExodus(g);
      checkOrders(g.ship, g.trade, g.scan, g.nearStation, g.sol, g.flare.lostPlanets, { flareRadius: g.flare.radius });
    }
  }
  if (docked && g.screens.dockOpen && g.frames % 30 === 0) renderDock(g.screens, g);

  // Scanning (E to start, channel runs while in range).
  if (!docked) {
    const near = nearestPlanet(g.ship, g.t, 1200);
    g.nearPlanet = near && near.d < 700 ? near.planet : null;
    if (keyPressed(input, 'scan') && !g.scan.scanning) {
      const target = scanTarget(g.ship, g.scan, g.t, g.flare.lostPlanets);
      if (target) startScan(g.scan, target);
      else if (g.nearPlanet) showBanner(g.hud, 'NOTHING NEW HERE', 'This world is fully surveyed — fly on', 'warn');
    }
    const done = stepScan(g.scan, g.ship, dt, g.sol, g.flare.lostPlanets);
    if (done) events.push(done);
    // A scan pulse ripples out from the ship while the channel runs.
    if (g.scan.scanning && g.frames % 24 === 0) {
      scanPulse(g.renderer, g.ship.x, g.ship.y, 180);
    }
    // Break the channel if the ship drifts out of range.
    if (g.scan.scanning) {
      const target = g.scan.scanning.target;
      const pos = planetPosition(target.planet, g.t);
      const d = Math.hypot(g.ship.x - pos.x, g.ship.y - pos.y) - target.planet.radius;
      if (d > target.planet.radius + 420) {
        cancelScan(g.scan);
        showBanner(g.hud, 'SCAN INTERRUPTED', 'You drifted out of range', 'warn');
      }
    }
    // Mining (hold M) and refining (hold R).
    if (keyDown(input, 'mine')) {
      stepMine(g.mine, g.ship, g.scan, dt, g.t, events);
    } else {
      g.mine.mining = null;
    }
    g.ship.refining = keyDown(input, 'refine');
    stepRefine(g.ship, g.mine, dt, events);
  }

  // Stranded rescue (G): costs credits, drops you at the nearest station.
  if (keyPressed(input, 'rescue') || (g.ship.fuel <= 0 && g.ship.bank <= 0 && g.ship.speed < 8 && !docked && !g.nearStation)) {
    if (g.ship.credits >= CONFIG.rescueCost && !g.rescueOffered) {
      g.rescueOffered = true;
      showBanner(g.hud, 'STRANDED — PRESS G FOR RESCUE', `${CONFIG.rescueCost} cr · towed to the nearest station`, 'danger');
    }
  }
  if (keyPressed(input, 'rescue') && g.rescueOffered) {
    const near = nearestStation(g.ship, g.t, 1e9);
    g.ship.credits -= CONFIG.rescueCost;
    const pos = stationPosition(near.station, g.t);
    g.ship.x = pos.x + 40;
    g.ship.y = pos.y;
    g.ship.vx = 0;
    g.ship.vy = 0;
    g.ship.fuel = CONFIG.rescueFuel;
    g.rescueOffered = false;
    addLog(g.scan, `Rescued by ${near.station.name} tugs — ${CONFIG.rescueCost} cr.`, 'info', g.sol);
    showBanner(g.hud, 'RESCUED', `Towed to ${near.station.name} · fuel ${CONFIG.rescueFuel}`, '');
  }

  // Zone crossings: the helmsman briefs you on each new zone.
  const shipR = Math.hypot(g.ship.x, g.ship.y);
  const zone = zoneOfRadius(shipR);
  if (g.lastZone === undefined) g.lastZone = zone;
  if (zone !== g.lastZone) {
    g.lastZone = zone;
    addLog(g.scan, ZONE_BRIEFS[zone], 'info', g.sol);
    showBanner(g.hud, ZONES[zone].name.toUpperCase(), ZONE_BRIEFS[zone], '');
  }

  // Radio chatter: stations, NPC ships and the flare watch.
  stepComms(g.comms, g, dt, (text, kind) => addLog(g.scan, text, kind, g.sol));

  // Random space events + the generative soundtrack.
  stepEvents(g.events, g, dt, (def) => {
    showEvent(g.screens, def);
    showBanner(g.hud, def.title, def.text, 'event');
  });
  if (keyPressed(input, 'event1')) handleEventChoice(g, 0);
  if (keyPressed(input, 'event2')) handleEventChoice(g, 1);
  stepSoundtrack(g.music, dt, g.ship.flareGap < 300 ? 1 : 0, g.audio.muted);

  // Objectives, checked once a second with the feats.
  g.featTimer += dt;
  if (g.featTimer >= 1) {
    g.featTimer = 0;
    const objective = stepObjectives(g.objectives, g);
    if (objective) {
      showBanner(g.hud, `OBJECTIVE COMPLETE — ${objective.name.toUpperCase()}`, `+${objective.reward} cr · next: ${objectiveLine(g.objectives)}`, 'feat');
      sfxFeat(g.audio);
    }
    const earned = checkFeats(g);
    for (const feat of earned) {
      showBanner(g.hud, `FEAT — ${feat.name.toUpperCase()}`, feat.desc, 'feat');
      sfxFeat(g.audio);
    }
    awardMedals(g.mission, g.scan);
    g.mission.score = computeScore(g);
  }

  // NPC encounters.
  g.trafficTick = (g.trafficTick || 0) + dt;
  if (g.trafficTick > 2) {
    g.trafficTick = 0;
    trafficEncounters(g.renderer.traffic, g.ship, g.t, g.sol, (text, kind) => addLog(g.scan, text, kind, g.sol));
  }

  // Death.
  if (g.ship.hull <= 0) {
    g.mission.gameOver = true;
    g.mission.gameOverReason = g.ship.flareGap < 0
      ? 'The flare front caught SS Heliofall. The ship burned like a second sun.'
      : 'SS Heliofall broke apart. The system keeps turning without you.';
    g.state = 'gameover';
    sfxGameOver(g.audio);
    const report = settlementReport(g);
    saveBest(report);
    showGameOver(g.screens, g.mission.gameOverReason, report);
    endFrameInput(input);
    return;
  }

  handleEvents(g, events);

  // HUD + data card + chart refresh.
  g.wheelDelta = input.wheel;
  setEngine(g.audio, g.thrusting, g.ship.boosting);
  updateHud(g.hud, g);
  const card = dataCardFor(g.ship, g.scan, g.t, STATIONS, g.flare.lostPlanets);
  let action = '';
  if (card && card.kind === 'planet') {
    if (!card.surveyed) action = 'Press E to scan';
    else if (g.mine.mining) action = `Mining ${g.mine.mining.res.toUpperCase()}…`;
    else action = 'Hold M to mine · E for anomalies';
  }
  renderDataCard(g.hud, card, g.scan, g.ship, action);
  renderStrip(g.hud, objectiveLine(g.objectives));
  if (g.screens.chartOpen && g.frames % 10 === 0) drawChart(g.screens, g);

  updateRenderer(g.renderer, g, dt);

  if (g.shot && g.frames === 3) markShotReady();
  endFrameInput(input);
}

// Expose live state for the smoke test and the screenshot script.
function exposeForTests(g) {
  window.__game = {
    get screen() { return g.state; },
    get ship() { return g.ship; },
    get scan() { return g.scan; },
    get trade() { return g.trade; },
    get flare() { return g.flare; },
    get mission() { return g.mission; },
    get sol() { return g.sol; },
    get elapsed() { return g.elapsed; },
    get t() { return g.t; },
    state: g,
  };
}

initGame();
requestAnimationFrame(frame);
