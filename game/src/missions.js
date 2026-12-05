// Feats, medals and the mission itself: what counts as winning,
// what the settlement report shows, and how the score is built.
import { CONFIG } from './config.js';
import { FEATS, PLANETS } from './data.js';
import { addLog } from './scan.js';

export function newMissionState() {
  return {
    featsEarned: new Set(),     // feat ids
    medals: new Set(),          // 'planet:<id>' | 'disc:<id>'
    exodusDone: false,
    exodusSol: null,
    gameOver: false,
    gameOverReason: '',
    score: 0,
    startTime: 0,
  };
}

// Medals: one per surveyed planet, one per discovery. 24 + 36 = 60.
export function awardMedals(mission, scan) {
  for (const id of scan.surveyed) mission.medals.add(`planet:${id}`);
  for (const id of scan.discoveries) mission.medals.add(`disc:${id}`);
  return mission.medals.size;
}

export function medalCount(mission) {
  return mission.medals.size;
}

// Feat checks, evaluated every second from the live game state.
// state: { ship, scan, trade, flare, sol, elapsed, mission }
export function checkFeats(state) {
  const { ship, scan, trade, flare, sol, mission } = state;
  const earned = [];
  const grant = (id) => {
    if (!mission.featsEarned.has(id)) {
      mission.featsEarned.add(id);
      const feat = FEATS.find((f) => f.id === id);
      earned.push(feat);
      addLog(scan, `FEAT — ${feat.name}: ${feat.desc}`, 'feat', sol);
    }
  };

  if (scan.surveyed.size >= 1) grant('f01');
  if (ship.bankSession >= 25 || ship.bankEarned >= 25) grant('f02');
  if (ship.bankSession >= 60 || ship.bankEarned >= 60) grant('f03');
  if (ship.bestGlide >= 800) grant('f04');
  if (scan.surveyed.size >= 6) grant('f05');
  if (scan.surveyed.size >= 12) grant('f06');
  if (scan.surveyed.size >= 24) grant('f07');
  if (scan.discoveries.size >= 10) grant('f08');
  if (scan.discoveries.size >= 24) grant('f09');
  if (trade.ordersDone >= 1) grant('f10');
  if (trade.ordersDone >= 6) grant('f11');
  if (ship.credits >= 5000) grant('f12');
  if (ship.minedTotal >= 30) grant('f13');
  if (ship.stormsSurvived >= 3) grant('f14');
  if (ship.closestFlare < 60) grant('f15');
  const green = PLANETS.filter((p) => p.zone === 1);
  const greenSurveyed = green.filter((p) => scan.surveyed.has(p.id)).length;
  const greenLost = green.filter((p) => flare.lostPlanets.has(p.id)).length;
  if (greenSurveyed === green.length && greenLost === 0) grant('f16');
  if (trade.dockedStations && trade.dockedStations.size >= 6) grant('f17');
  if (mission.exodusDone) grant('f18');
  return earned;
}

// The score: credits + surveys + discoveries + orders + feats + medals,
// with a time bonus for finishing the Exodus early.
export function computeScore(state) {
  const { ship, scan, trade, mission, sol } = state;
  let score = 0;
  score += Math.floor(ship.credits);
  score += scan.surveyed.size * 150;
  score += scan.discoveries.size * 200;
  score += scan.anomaliesFound.size * 60;
  score += trade.ordersDone * 250;
  score += mission.featsEarned.size * 120;
  score += mission.medals.size * 40;
  score += ship.minedTotal * 8;
  if (mission.exodusDone && mission.exodusSol != null) {
    score += Math.max(0, (18 - mission.exodusSol) * 200);
  }
  return score;
}

// Settlement report data for the end-of-mission screen.
export function settlementReport(state) {
  const { ship, scan, trade, mission, sol, elapsed } = state;
  awardMedals(mission, scan);
  return {
    exodus: mission.exodusDone,
    sol,
    elapsed,
    credits: Math.floor(ship.credits),
    surveyed: scan.surveyed.size,
    planetsTotal: PLANETS.length,
    discoveries: scan.discoveries.size,
    anomalies: scan.anomaliesFound.size,
    ordersDone: trade.ordersDone,
    ordersFailed: trade.failedOrders.length,
    mined: ship.minedTotal,
    bankEarned: Math.round(ship.bankEarned),
    storms: ship.stormsSurvived,
    feats: [...mission.featsEarned].map((id) => FEATS.find((f) => f.id === id)),
    medals: mission.medals.size,
    score: computeScore(state),
    scoreRows: scoreBreakdown(state),
  };
}

// The score, broken down so the settlement report can show its work.
export function scoreBreakdown(state) {
  const { ship, scan, trade, mission, sol } = state;
  const rows = [
    ['Credits held', Math.floor(ship.credits)],
    ['Planets surveyed', scan.surveyed.size * 150],
    ['Discoveries logged', scan.discoveries.size * 200],
    ['Anomalies found', scan.anomaliesFound.size * 60],
    ['Orders completed', trade.ordersDone * 250],
    ['Feats earned', mission.featsEarned.size * 120],
    ['Medals earned', mission.medals.size * 40],
    ['Units mined', ship.minedTotal * 8],
  ];
  if (mission.exodusDone && mission.exodusSol != null) {
    rows.push(['Exodus time bonus', Math.max(0, (18 - mission.exodusSol) * 200)]);
  }
  return rows;
}

// The closest unearned feat, for the HUD hint line: always something
// in reach, never a dead end.
export function nextFeatHint(state) {
  const { ship, scan, trade, mission } = state;
  const earned = mission.featsEarned;
  const candidates = [
    ['f01', 'Survey your first planet', scan.surveyed.size, 1],
    ['f05', 'Survey 6 planets', scan.surveyed.size, 6],
    ['f06', 'Survey 12 planets', scan.surveyed.size, 12],
    ['f08', 'Log 10 discoveries', scan.discoveries.size, 10],
    ['f10', 'Complete your first order', trade.ordersDone, 1],
    ['f13', 'Mine 30 units of ore', ship.minedTotal, 30],
    ['f02', 'Bank 25 delta-v in one dive', Math.round(ship.bankEarned), 25],
  ];
  for (const [id, text, have, need] of candidates) {
    if (!earned.has(id)) return `${text} — ${have}/${need}`;
  }
  return 'Every feat in reach is earned. The Gate is the last one.';
}

export function missionProgress(scan, trade) {
  return {
    surveyed: scan.surveyed.size,
    discoveries: scan.discoveries.size,
    ordersDone: trade.ordersDone,
    exodusReady: scan.surveyed.size >= 12,
  };
}

export { FEATS };
