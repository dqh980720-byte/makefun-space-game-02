// HELIOFALL — tuning constants. One place for every number the design
// balances on, so a polish pass can retune the game without hunting.
export const CONFIG = {
  // World scale (world units; the star sits at 0,0).
  starRadius: 70,
  worldRadius: 2700,
  exodusGateOrbit: 2500,

  // Ship.
  shipAccel: 62,            // thrust acceleration, units / s^2
  shipMaxSpeed: 265,        // soft cap, units / s
  shipDrag: 0.12,           // exponential drag per second at speed
  shipTurnRate: 5.2,        // radians / s visual heading slew
  fuelCapacity: 100,
  fuelBurnPerSec: 1.15,     // at full thrust
  hullMax: 100,
  shieldMax: 100,
  bankMax: 100,             // banked delta-v, 0..100
  bankBoostAccel: 150,      // acceleration while spending bank (SHIFT)
  bankDrainPerSec: 9,       // bank spent per second of boost
  cargoCapacity: 40,        // units of ore/crystal/ice combined

  // Gravity + slingshot.
  gravityG: 2600,           // scaled G for planet pull
  gravityCap: 90,           // max gravity acceleration
  influenceMult: 6.5,       // influence radius = radius * mult + 60
  influencePad: 60,
  slingshotRate: 26,        // max bank gained per second, deep in the ring
  slingshotMinSpeed: 40,    // need some speed for the bank to grow

  // Flare front (the dying star).
  flareStartRadius: 150,
  flareBaseSpeed: 1.7,      // units / s
  flareRampPerSol: 0.15,    // +speed per sol survived
  flareSurge: 46,           // radius jump on a solar storm surge
  flareHullDrain: 7,        // hull / s while inside the front
  flareShieldDrain: 12,     // shield / s while inside the front
  flareWarnDistance: 420,   // HUD turns red inside this range

  // Solar storms.
  stormEveryMin: 42,        // seconds between storms
  stormEveryMax: 78,
  stormWarnSecs: 5,         // warning before the wind hits
  stormDuration: 9,
  stormWind: 26,            // wind acceleration
  stormShieldDrain: 2.2,    // shield / s during a storm

  // Time.
  solSeconds: 60,           // one mission sol = 60 s of play
  missionSols: 18,          // Exodus Gate opens after sol 1; deadline none

  // Scanning.
  scanRangePad: 230,        // scan range = planet radius + pad
  scanChannelSecs: 2.4,
  anomalyChannelSecs: 1.6,
  surveyCreditBase: 50,
  surveyCreditPerZone: 25,
  anomalyCredit: 120,

  // Mining.
  mineRangePad: 46,
  mineRatePerSec: 0.55,     // units / s at richness 1
  mineHazardDrain: 1.6,     // shield / s while mining a hazard planet
  refineIcePerFuel: 4,      // 4 ice -> 10 fuel (onboard refinery, slow)
  refineRatePerSec: 0.35,   // ice consumed / s while refining

  // Trade.
  fuelPrice: 6,             // credits per fuel unit
  repairPrice: 5,           // credits per hull point
  shieldPrice: 2,           // credits per shield point
  rescueCost: 400,
  rescueFuel: 40,
  startCredits: 220,
  startFuel: 85,

  // Orders.
  maxActiveOrders: 3,
  orderRewardBase: 180,
  orderRewardPerUnit: 22,

  // Camera.
  camHeight: 520,
  camDistance: 560,
  camMinZoom: 320,
  camMaxZoom: 980,

  // Render.
  starfieldCount: 2400,
  trailLength: 90,
};

// Resource catalogue: id, display name, base market price, colour.
export const RESOURCES = {
  he3: { name: 'Helium-3', price: 26, color: '#7fe7ff' },
  ti: { name: 'Titanium', price: 18, color: '#c8ccd4' },
  xeno: { name: 'Xenocrystal', price: 44, color: '#c58cff' },
  ice: { name: 'Water Ice', price: 9, color: '#9fd8ff' },
};
export const RESOURCE_IDS = ['he3', 'ti', 'xeno', 'ice'];

// The twelve named systems, listed for the HUD, the dossier and the
// settlement report. Every one of them is implemented, not a label.
export const SYSTEMS = [
  'Slingshot Gravity',
  'Fuel & Burns',
  'Flare Front',
  'Solar Storms',
  'Scanning',
  'Mining & Refining',
  'Trade & Orders',
  'Anomalies & Discovery Log',
  'Ship Systems',
  'Navigation Chart',
  'Feats & Medals',
  'Mission Clock',
];

export const NUMBERS_STRIP =
  '24 PLANETS · 12 MOONS · 6 STATIONS · 48 ANOMALIES · 36 DISCOVERIES · ' +
  '24 ORDERS · 18 FEATS · 60 MEDALS · 12 SYSTEMS';
