// The helmsman: contextual tips that teach the game as it is played.
// Tips appear in the hint line and as log entries at the right moment,
// never all at once.
export function newGuide() {
  return {
    shown: new Set(),
  };
}

const TIPS = [
  {
    id: 'move', when: (g) => g.elapsed > 1 && g.elapsed < 6,
    text: 'WASD / arrows thrust — your ship drifts, so burn early and coast.',
  },
  {
    id: 'slingshot', when: (g) => g.ship.ringPlanet && !g.guide.shown.has('slingshot'),
    text: 'IN A GRAVITY RING — you are banking free delta-v. Dive deeper for more.',
  },
  {
    id: 'bank', when: (g) => g.ship.bank > 40 && !g.guide.shown.has('bank'),
    text: 'Bank full — hold SHIFT to spend it as a free boost. No fuel burned.',
  },
  {
    id: 'fuel', when: (g) => g.ship.fuel < 30 && !g.guide.shown.has('fuel'),
    text: 'Fuel low — dock at a station (F) or refine ice with R.',
  },
  {
    id: 'scan', when: (g) => g.nearPlanet && !g.scan.surveyed.has(g.nearPlanet.id) && !g.guide.shown.has('scan'),
    text: 'Unsusurveyed world — press E to scan it. Surveys pay and earn medals.',
  },
  {
    id: 'mine', when: (g) => g.nearPlanet && g.scan.surveyed.has(g.nearPlanet.id) && !g.guide.shown.has('mine'),
    text: 'Hold M near a planet to mine its richest ore. Cargo holds 40 units.',
  },
  {
    id: 'flare', when: (g) => g.ship.flareGap < 300 && !g.guide.shown.has('flare'),
    text: 'The flare front is close. It swallows planets — and ships. Fly outward.',
  },
  {
    id: 'chart', when: (g) => g.elapsed > 40 && !g.guide.shown.has('chart'),
    text: 'Press C for the Navigation Chart — the whole system, the flare, your route.',
  },
  {
    id: 'atlas', when: (g) => g.scan.surveyed.size >= 3 && !g.guide.shown.has('atlas'),
    text: 'Press X for the Atlas — 24 planets, 48 anomalies, 36 discoveries.',
  },
  {
    id: 'gate', when: (g) => g.scan.surveyed.size >= 10 && !g.guide.shown.has('gate'),
    text: 'Almost there — the Exodus Gate opens at 12 surveyed worlds. It waits at 2500u.',
  },
  {
    id: 'storm', when: (g) => g.flare.stormWarn > 0 && !g.guide.shown.has('storm'),
    text: 'Solar storm incoming — the wind will push you. Point into it or ride it.',
  },
  {
    id: 'orders', when: (g) => g.trade.dockedStations && g.trade.dockedStations.size >= 1 && !g.guide.shown.has('orders'),
    text: 'Check the order board — deliveries pay far more than raw ore.',
  },
  {
    id: 'anomaly', when: (g) => g.scan.surveyed.size >= 1 && !g.guide.shown.has('anomaly'),
    text: 'A surveyed world reveals its anomalies — press E again to scan them for discoveries.',
  },
  {
    id: 'refine', when: (g) => g.ship.cargo.ice >= 4 && g.ship.fuel < 50 && !g.guide.shown.has('refine'),
    text: 'You carry ice — hold R to refine it into fuel, 4 ice for 10 fuel.',
  },
  {
    id: 'dock', when: (g) => g.nearStation && !g.guide.shown.has('dock'),
    text: 'A station is close — press F to dock: fuel, repairs, trade, orders.',
  },
  {
    id: 'storm-ride', when: (g) => g.ship.stormsSurvived >= 1 && !g.guide.shown.has('storm-ride'),
    text: 'You rode out a storm. The wind can also push you outward — use it.',
  },
];

// Returns the current hint text for the HUD hint line.
export function guideHint(guide, game) {
  for (const tip of TIPS) {
    if (!guide.shown.has(tip.id) && tip.when({ ...game, guide })) {
      guide.shown.add(tip.id);
      return tip.text;
    }
  }
  // Default hints, rotating by mission phase.
  if (game.ship.flareGap < 200) return 'FLARE CLOSE — burn outward, slingshot if you can.';
  if (game.ship.bank > 20) return 'SHIFT spends banked delta-v — free thrust.';
  if (game.nearPlanet && !game.scan.surveyed.has(game.nearPlanet.id)) return 'Press E to scan this world.';
  if (game.nearStation) return 'Press F to dock at this station.';
  if (game.scan.surveyed.size < 12) return `Survey ${12 - game.scan.surveyed.size} more worlds to open the Exodus Gate.`;
  return 'The Exodus Gate is open — dock at 2500u to complete the mission.';
}

export function guideReset(guide) {
  guide.shown.clear();
}
