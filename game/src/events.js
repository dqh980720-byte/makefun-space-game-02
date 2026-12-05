// Random space events for HELIOFALL: the system talks back. Every
// 50–90 seconds something happens — a drifting derelict, a comet
// shower, a trader with a one-time offer, a flare hiccup — and the
// player chooses whether to engage. Events are the discoveries that
// change the next move.
import { makeRng } from './random.js';
import { planetById } from './data.js';

export function newEventState(seed) {
  return {
    rng: makeRng((seed ^ 0x3e7a1) >>> 0),
    nextIn: 55,
    active: null,      // { id, title, text, choices, expiresIn }
    cooldown: 0,
    seen: new Set(),
  };
}

const EVENT_DEFS = [
  {
    id: 'derelict',
    title: 'DRIFTING DERELICT',
    text: 'A dead hauler tumbles past, transponder dark, cargo hatch open. Salvage it?',
    choices: [
      { label: 'Salvage it (+2 Titanium, +1 Xenocrystal)', apply: (g) => { g.ship.cargo.ti += 2; g.ship.cargo.xeno += 1; return 'Salvaged 2 Titanium, 1 Xenocrystal.'; } },
      { label: 'Leave it — the dead deserve quiet', apply: () => 'You let the hauler drift on. The log notes your respect.' },
    ],
  },
  {
    id: 'comet',
    title: 'COMET SHOWER',
    text: 'A comet breaks up ahead, shedding glittering ice. Fly through the shower to scoop it?',
    choices: [
      { label: 'Scoop the ice (+6 Ice, −8 Shield)', apply: (g) => { g.ship.cargo.ice = Math.min(g.ship.cargo.ice + 6, 40); g.ship.shield = Math.max(0, g.ship.shield - 8); return 'Scooped 6 Water Ice; the shower scored your shields.'; } },
      { label: 'Steer clear', apply: () => 'You watch the glitter pass. Safe, and a little poorer.' },
    ],
  },
  {
    id: 'trader',
    title: 'WANDERING TRADER',
    text: 'The trader SS Lantern hails you: "Fuel for ore? I\'ll take 4 Titanium for a full tank."',
    choices: [
      { label: 'Trade 4 Titanium for a full tank', apply: (g) => { if (g.ship.cargo.ti >= 4) { g.ship.cargo.ti -= 4; g.ship.fuel = 100; return 'Traded 4 Titanium — tanks full, no questions asked.'; } return 'You don\'t have 4 Titanium. The Lantern moves on.'; } },
      { label: 'Decline politely', apply: () => 'The Lantern winks its running lights and pulls away.' },
    ],
  },
  {
    id: 'signal',
    title: 'GHOST SIGNAL',
    text: 'A signal on the old survey band, repeating a set of coordinates — a world not on any chart.',
    choices: [
      { label: 'Log the coordinates (+1 Discovery, +150 cr)', apply: (g) => { g.ship.credits += 150; return 'Coordinates logged as a discovery. The chart grows stranger.'; }, discovery: 'd34' },
      { label: 'Ignore it — ghost signals lie', apply: () => 'You let the signal fade. Some doors stay shut.' },
    ],
  },
  {
    id: 'hiccup',
    title: 'FLARE HICCUP',
    text: 'The star stutters — the flare front pauses, then steadies. A breather, or a warning?',
    choices: [
      { label: 'Push on while the front holds', apply: (g) => { g.flare.radius -= 20; return 'The front pulls back 20u. You use the gift.'; } },
      { label: 'Hold position and watch', apply: () => 'The front resumes. The breather was a gift; you spent it watching.' },
    ],
  },
  {
    id: 'stowaway',
    title: 'STOWAWAY',
    text: 'A stowaway is found in the airlock — a kid from Verdance, hiding to see the Gate.',
    choices: [
      { label: 'Take them aboard (+1 crew, they know a shortcut)', apply: (g) => { g.ship.credits += 100; return 'The kid knows a slingshot line past Keth. +100 cr in saved fuel.'; } },
      { label: 'Drop them at the next station', apply: () => 'You drop the kid at the next station. They wave all the way down.' },
    ],
  },
  {
    id: 'debris',
    title: 'DEBRIS FIELD',
    text: 'A fresh debris field — a station\'s wreck, still warm. Pick through it?',
    choices: [
      { label: 'Pick through it (+3 Titanium, −5 Hull)', apply: (g) => { g.ship.cargo.ti += 3; g.ship.hull = Math.max(1, g.ship.hull - 5); return 'Salvaged 3 Titanium; a sharp edge kissed the hull.'; } },
      { label: 'Fly around it', apply: () => 'You give the wreck a wide berth and a moment of silence.' },
    ],
  },
  {
    id: 'aurora',
    title: 'STAR AURORA',
    text: 'The dying star throws an aurora across the whole sky — green fire, beautiful and useless.',
    choices: [
      { label: 'Record it (+1 Discovery, +80 cr)', apply: (g) => { g.ship.credits += 80; return 'The recording sells to a museum on Verdant Exchange.'; }, discovery: 'd36' },
      { label: 'Just watch', apply: () => 'You watch the sky burn. Some things are not for sale.' },
    ],
  },
  {
    id: 'refugee',
    title: 'REFUGEE POD',
    text: 'A refugee pod, cold and quiet, drifts across your bow. Its beacon blinks once, twice.',
    choices: [
      { label: 'Take the pod aboard (+200 cr from the Gate fund)', apply: (g) => { g.ship.credits += 200; return 'Three souls aboard. The Gate fund pays for every life saved.'; } },
      { label: 'Tow it to the nearest station', apply: (g) => { g.ship.fuel = Math.max(0, g.ship.fuel - 10); return 'You tow the pod in. It costs fuel, and it is worth it.'; } },
    ],
  },
  {
    id: 'solar-sail',
    title: 'SOLAR SAIL',
    text: 'A solar sail, torn and tumbling, crosses your path. Its fabric could patch your own sail — or sell well.',
    choices: [
      { label: 'Salvage the fabric (+2 Xenocrystal)', apply: (g) => { g.ship.cargo.xeno += 2; return 'Salvaged 2 Xenocrystal from the sail\'s weave.'; } },
      { label: 'Leave it to the dark', apply: () => 'The sail tumbles on, a flag for a fleet that is gone.' },
    ],
  },
  {
    id: 'flare-echo',
    title: 'FLARE ECHO',
    text: 'Your own distress call, bounced back off the flare front — from a version of you that did not make it.',
    choices: [
      { label: 'Answer it (+1 Discovery, +120 cr)', apply: (g) => { g.ship.credits += 120; return 'You answer. The echo says: bank deeper, burn less. You will.'; }, discovery: 'd15' },
      { label: 'Let it go', apply: () => 'You let the echo fade. Some warnings are for other pilots.' },
    ],
  },
  {
    id: 'iceberg',
    title: 'ROGUE ICEBERG',
    text: 'A rogue iceberg the size of a station drifts through the Frost Reaches, shedding pure water ice.',
    choices: [
      { label: 'Harvest it (+8 Ice)', apply: (g) => { g.ship.cargo.ice = Math.min(g.ship.cargo.ice + 8, 40); return 'Harvested 8 Water Ice — fuel, once refined.'; } },
      { label: 'Chart it and move on (+100 cr)', apply: (g) => { g.ship.credits += 100; return 'Charted for the survey office. They pay for good ice.'; } },
    ],
  },
];

export function stepEvents(events, game, dt, onEvent) {
  if (events.active) {
    events.active.expiresIn -= dt;
    if (events.active.expiresIn <= 0) {
      events.active = null;
      events.nextIn = events.rng.range(50, 90);
    }
    return;
  }
  events.nextIn -= dt;
  if (events.nextIn > 0) return;
  const pool = EVENT_DEFS.filter((d) => !events.seen.has(d.id));
  const def = pool.length ? pool[Math.floor(events.rng.next() * pool.length)] : EVENT_DEFS[Math.floor(events.rng.next() * EVENT_DEFS.length)];
  events.seen.add(def.id);
  events.active = { ...def, expiresIn: 25 };
  onEvent(def);
}

export function resolveEvent(events, game, choiceIdx, addLog) {
  const active = events.active;
  if (!active) return null;
  const choice = active.choices[choiceIdx];
  if (!choice) return null;
  const result = choice.apply(game);
  if (choice.discovery && !game.scan.discoveries.has(choice.discovery)) {
    game.scan.discoveries.add(choice.discovery);
  }
  addLog(game.scan, `${active.title}: ${result}`, 'event', game.sol);
  events.active = null;
  events.nextIn = events.rng.range(50, 90);
  return result;
}

export function eventCount(events) {
  return events.seen.size;
}
export { EVENT_DEFS };
