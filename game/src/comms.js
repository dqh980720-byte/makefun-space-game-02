// Radio chatter for HELIOFALL: the system talks while you fly.
// Stations hail you when you pass, NPC ships cross the band, and the
// flare front gets its own grim countdown. Chatter is flavour with a
// purpose — it marks milestones and warns before the front arrives.
import { makeRng } from './random.js';

const STATION_HAILS = [
  (s) => `${s.name}: "Heliofall, this is ${s.name}. Tanks are full and the coffee is terrible. Dock any time."`,
  (s) => `${s.name}: "Survey office here — every world you scan is one more the Gate can carry."`,
  (s) => `${s.name}: "Watch the front, pilot. It took a freighter this morning."`,
  (s) => `${s.name}: "Ore prices are up. If your hold is full, now is the time."`,
  (s) => `${s.name}: "The Gate is waiting. Twelve worlds, pilot. Twelve."`,
];

const NPC_CHATTER = [
  'SS Lantern: "Fuel for ore, ore for fuel — the oldest trade in the system."',
  'SS Wayfarer: "I have surveyed eleven worlds. The twelfth is the one that matters."',
  'SS Emberline: "Tanker\'s life: full tanks, empty pockets, and a front on my heels."',
  'SS Quiet: "The flare sings on the long band. I record it so someone remembers."',
  'SS Pilgrim: "We carry seeds, songs, and one very old cat. The Gate will take us all."',
  'SS Longlight: "Ark Longlight, outbound. If you are reading this, the Gate held."',
];

const FLARE_CALLS = [
  (gap) => `Flare watch: front ${Math.round(gap)}u behind you. Keep burning outward.`,
  (gap) => `Flare watch: ${Math.round(gap)}u and closing. The inner system is already gone.`,
  (gap) => `Flare watch: ${Math.round(gap)}u. If you can read this, you are still ahead of it.`,
];

export function newComms(seed) {
  return {
    rng: makeRng(seed ^ 0xc0ffee),
    nextChatterIn: 25,
    nextFlareCallIn: 45,
    lastStationHaul: null,
    chatterCount: 0,
  };
}

// Periodic chatter: an NPC line or a station hail when one is near.
export function stepComms(comms, game, dt, addLog) {
  comms.nextChatterIn -= dt;
  if (comms.nextChatterIn <= 0) {
    comms.nextChatterIn = comms.rng.range(35, 70);
    comms.chatterCount += 1;
    if (game.nearStation && comms.rng.chance(0.6)) {
      const hail = STATION_HAILS[Math.floor(comms.rng.next() * STATION_HAILS.length)];
      addLog(game.scan, hail(game.nearStation), 'info', game.sol);
    } else {
      const line = NPC_CHATTER[Math.floor(comms.rng.next() * NPC_CHATTER.length)];
      addLog(game.scan, line, 'npc', game.sol);
    }
  }
  comms.nextFlareCallIn -= dt;
  if (comms.nextFlareCallIn <= 0) {
    comms.nextFlareCallIn = comms.rng.range(55, 90);
    const gap = game.ship.flareGap ?? 9999;
    if (gap < 1200 && gap > 0) {
      const call = FLARE_CALLS[Math.floor(comms.rng.next() * FLARE_CALLS.length)];
      addLog(game.scan, call(gap), 'info', game.sol);
    }
  }
}

// A hail when you dock: the station's welcome line.
export function dockHail(station, addLog, sol) {
  const lines = {
    s1: 'Ember Anchorage: "Cheap fuel, dear repairs — welcome back, pilot."',
    s2: 'Verdant Exchange: "The market is open. Everything is for sale, even hope."',
    s3: 'Keth Ringworks: "Bring ore, leave rich. That is the whole sermon."',
    s4: 'Frosthaven: "Ice in, fuel out. Coldest bar in the system, warmest welcome."',
    s5: 'Umbral Relay: "We hear the flare coming. You are the only one flying toward it."',
    s6: 'Exodus Gate: "The way out. Twelve worlds, pilot, and the dark lets go."',
  };
  addLog(lines[station.id] || `${station.name}: "Docked. Welcome aboard."`, 'info', sol);
}

// A line when a planet is surveyed, from the survey office.
export function surveyHail(planet, surveyedCount, addLog, sol) {
  const milestones = {
    1: 'Survey office: "First world logged. The Atlas has begun."',
    6: 'Survey office: "Six worlds. Halfway to the Gate\'s price."',
    12: 'Survey office: "Twelve worlds — the Gate is open. Come home, pilot."',
    24: 'Survey office: "All twenty-four. The whole system, in one log. Remarkable."',
  };
  if (milestones[surveyedCount]) addLog(milestones[surveyedCount], 'info', sol);
  if (planet.zone === 1 && surveyedCount <= 6) {
    addLog(`Survey office: "${planet.name} is safe in the log now, whatever the flare does."`, 'info', sol);
  }
}
export { STATION_HAILS, NPC_CHATTER };
