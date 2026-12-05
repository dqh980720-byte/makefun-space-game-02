// Mission objectives for HELIOFALL: a nine-step chain that teaches
// the game in order — scan, slingshot, mine, dock, trade, survey,
// discover, open the Gate, leave. Each step pays credits when done,
// and the HUD always shows the current one, so a new pilot never
// wonders what to do next.
import { addLog } from './scan.js';

export const OBJECTIVES = [
  { id: 'ob1', name: 'First Light', text: 'Survey 1 planet (fly close, press E)', reward: 100,
    done: (g) => g.scan.surveyed.size >= 1 },
  { id: 'ob2', name: 'Free Thrust', text: 'Bank 25 delta-v in one slingshot dive', reward: 100,
    done: (g) => g.ship.bankEarned >= 25 },
  { id: 'ob3', name: 'First Ore', text: 'Mine 5 units of ore (hold M near a planet)', reward: 150,
    done: (g) => g.ship.minedTotal >= 5 },
  { id: 'ob4', name: 'Port of Call', text: 'Dock at 2 different stations (press F)', reward: 150,
    done: (g) => g.trade.dockedStations.size >= 2 },
  { id: 'ob5', name: 'Working Pilot', text: 'Complete 1 order from a station board', reward: 200,
    done: (g) => g.trade.ordersDone >= 1 },
  { id: 'ob6', name: 'Cartographer', text: 'Survey 6 planets', reward: 250,
    done: (g) => g.scan.surveyed.size >= 6 },
  { id: 'ob7', name: 'Relic Hunter', text: 'Log 5 discoveries (scan anomalies)', reward: 300,
    done: (g) => g.scan.discoveries.size >= 5 },
  { id: 'ob8', name: 'The Gate Opens', text: 'Survey 12 planets to open the Exodus Gate', reward: 500,
    done: (g) => g.scan.surveyed.size >= 12 },
  { id: 'ob9', name: 'Exodus', text: 'Dock at the Exodus Gate and complete the mission', reward: 1000,
    done: (g) => g.mission.exodusDone },
];

export function newObjectives() {
  return {
    index: 0,            // current objective in the chain
    doneIds: new Set(),
    creditsPaid: 0,
  };
}

// Check the current objective; returns it when it completes.
export function stepObjectives(objectives, game) {
  if (objectives.index >= OBJECTIVES.length) return null;
  const current = OBJECTIVES[objectives.index];
  if (!current.done(game)) return null;
  objectives.doneIds.add(current.id);
  objectives.index += 1;
  objectives.creditsPaid += current.reward;
  game.ship.credits += current.reward;
  addLog(game.scan, `OBJECTIVE — ${current.name}: ${current.text} · +${current.reward} cr`, 'objective', game.sol);
  return current;
}

export function currentObjective(objectives) {
  if (objectives.index >= OBJECTIVES.length) return null;
  return OBJECTIVES[objectives.index];
}

export function objectiveLine(objectives) {
  const current = currentObjective(objectives);
  if (!current) return 'All objectives complete — the Gate is yours.';
  const n = objectives.index + 1;
  return `OBJECTIVE ${n}/9 — ${current.name}: ${current.text} (+${current.reward} cr)`;
}

export function objectivesDone(objectives) {
  return objectives.index;
}
