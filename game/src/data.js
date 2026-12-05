// HELIOFALL content data. All names, worlds and stories are original.
// Planets: id, name, zone (0 Ember Belt, 1 Green Band, 2 Frost Reaches,
// 3 Far Dark), orbit radius, starting angle, orbit speed, body radius,
// type, palette, resource richness (0-3), hazard, flavour, anomalies.
//
// Orbit speeds fall with distance (Kepler-ish) so the inner system
// visibly turns faster than the outer dark.
export const PLANETS = [
  // ---- Zone 0 · Ember Belt (radii 260-700) ----
  { id: 'p01', name: 'Cinder', zone: 0, orbitR: 268, angle: 0.40, speed: 0.0550, radius: 20, type: 'Magma World', c1: '#ff5a2a', c2: '#3a0d02', res: { he3: 0, ti: 3, xeno: 1, ice: 0 }, hazard: 'Radiation', flavour: 'A cracked ember of a world, its seas still molten.' },
  { id: 'p02', name: 'Veska', zone: 0, orbitR: 322, angle: 2.10, speed: 0.0490, radius: 16, type: 'Ash Desert', c1: '#c98a4b', c2: '#5e3a1c', res: { he3: 0, ti: 2, xeno: 0, ice: 0 }, hazard: 'Dust Storms', flavour: 'Glass dunes sing when the flare wind crosses them.' },
  { id: 'p03', name: 'Karnath', zone: 0, orbitR: 388, angle: 4.40, speed: 0.0435, radius: 26, type: 'Iron World', c1: '#8d97a8', c2: '#3c4450', res: { he3: 0, ti: 3, xeno: 2, ice: 0 }, hazard: 'Magnetic Shear', flavour: 'Its core hums loud enough to bend a compass.' },
  { id: 'p04', name: 'Solm', zone: 0, orbitR: 452, angle: 1.20, speed: 0.0390, radius: 14, type: 'Sulfur Moon-world', c1: '#e8c33c', c2: '#7a5b12', res: { he3: 1, ti: 1, xeno: 0, ice: 0 }, hazard: 'Sulfur Vents', flavour: 'Yellow geysers paint the sky every eleven minutes.' },
  { id: 'p05', name: 'Pyrel', zone: 0, orbitR: 530, angle: 5.30, speed: 0.0345, radius: 22, type: 'Basalt Plain', c1: '#b0492f', c2: '#40160c', res: { he3: 0, ti: 2, xeno: 1, ice: 0 }, hazard: 'Lava Fountains', flavour: 'Black basalt split by rivers of slow fire.' },
  { id: 'p06', name: 'Tarn', zone: 0, orbitR: 612, angle: 3.30, speed: 0.0310, radius: 18, type: 'Metallic Desert', c1: '#a8763e', c2: '#4a2f14', res: { he3: 1, ti: 3, xeno: 0, ice: 1 }, hazard: 'Static Fields', flavour: 'Copper sand drifts in dunes a kilometre high.' },
  // ---- Zone 1 · Green Band (radii 750-1250) ----
  { id: 'p07', name: 'Verdance', zone: 1, orbitR: 762, angle: 0.90, speed: 0.0275, radius: 30, type: 'Garden World', c1: '#3fae62', c2: '#123f22', res: { he3: 0, ti: 1, xeno: 1, ice: 2 }, hazard: 'Spore Blooms', flavour: 'The only green in the system; the flare will take it first.' },
  { id: 'p08', name: 'Mirell', zone: 1, orbitR: 838, angle: 2.60, speed: 0.0252, radius: 24, type: 'Ocean World', c1: '#2f7fc9', c2: '#0c2f52', res: { he3: 1, ti: 0, xeno: 1, ice: 3 }, hazard: 'Rogue Waves', flavour: 'One ocean, no land, and storms the size of moons.' },
  { id: 'p09', name: 'Halcyon', zone: 1, orbitR: 918, angle: 4.90, speed: 0.0232, radius: 28, type: 'Cloud World', c1: '#dfe9f2', c2: '#7d94a8', res: { he3: 2, ti: 0, xeno: 0, ice: 2 }, hazard: 'Lightning Reefs', flavour: 'Cities of cloud that never touch the ground.' },
  { id: 'p10', name: 'Bramble', zone: 1, orbitR: 1002, angle: 1.70, speed: 0.0214, radius: 19, type: 'Jungle World', c1: '#2e8b4a', c2: '#0f3d1e', res: { he3: 0, ti: 1, xeno: 3, ice: 1 }, hazard: 'Thorn Vines', flavour: 'A jungle that grows a metre a day and eats its own dead.' },
  { id: 'p11', name: 'Ostro', zone: 1, orbitR: 1090, angle: 5.80, speed: 0.0198, radius: 23, type: 'Steppe World', c1: '#b5a05a', c2: '#5c4d1e', res: { he3: 1, ti: 2, xeno: 0, ice: 1 }, hazard: 'Dust Devils', flavour: 'Golden grass to the horizon, and nothing else.' },
  { id: 'p12', name: 'Lumen', zone: 1, orbitR: 1180, angle: 3.90, speed: 0.0184, radius: 17, type: 'Crystal World', c1: '#b9a7ff', c2: '#4a3670', res: { he3: 0, ti: 0, xeno: 3, ice: 1 }, hazard: 'Resonance', flavour: 'The whole crust is one singing crystal.' },
  // ---- Zone 2 · Frost Reaches (radii 1300-1850) ----
  { id: 'p13', name: 'Glaciem', zone: 2, orbitR: 1312, angle: 0.30, speed: 0.0168, radius: 27, type: 'Ice Giant', c1: '#8fd0e8', c2: '#274b5e', res: { he3: 3, ti: 0, xeno: 1, ice: 3 }, hazard: 'Methane Winds', flavour: 'A blue giant whose storms have lasted a century.' },
  { id: 'p14', name: 'Nivalis', zone: 2, orbitR: 1408, angle: 2.30, speed: 0.0156, radius: 21, type: 'Snow World', c1: '#e8f2f8', c2: '#6d8a99', res: { he3: 1, ti: 1, xeno: 0, ice: 3 }, hazard: 'Whiteout', flavour: 'Snow that never melts, under a sun that never warms.' },
  { id: 'p15', name: 'Keth', zone: 2, orbitR: 1506, angle: 4.70, speed: 0.0146, radius: 32, type: 'Ringed Giant', c1: '#d8b06a', c2: '#6b4e1e', res: { he3: 3, ti: 1, xeno: 1, ice: 2 }, hazard: 'Ring Debris', flavour: 'Rings of ice a thousand kilometres wide.' },
  { id: 'p16', name: 'Morvain', zone: 2, orbitR: 1604, angle: 1.40, speed: 0.0137, radius: 18, type: 'Tundra World', c1: '#7a9a8a', c2: '#2e463c', res: { he3: 0, ti: 2, xeno: 1, ice: 2 }, hazard: 'Frost Quakes', flavour: 'Frozen seas that groan like old ships.' },
  { id: 'p17', name: 'Sable', zone: 2, orbitR: 1706, angle: 5.60, speed: 0.0129, radius: 24, type: 'Dark World', c1: '#4a4a5e', c2: '#14141e', res: { he3: 2, ti: 2, xeno: 2, ice: 1 }, hazard: 'Eclipse Cold', flavour: 'It turns its dark face to the sun and keeps it.' },
  { id: 'p18', name: 'Ithil', zone: 2, orbitR: 1812, angle: 3.10, speed: 0.0122, radius: 15, type: 'Comet World', c1: '#a8d8e0', c2: '#3c6a78', res: { he3: 2, ti: 0, xeno: 1, ice: 3 }, hazard: 'Outgassing', flavour: 'A captured comet, still shedding its tail.' },
  // ---- Zone 3 · Far Dark (radii 1900-2600) ----
  { id: 'p19', name: 'Umbral', zone: 3, orbitR: 1924, angle: 0.70, speed: 0.0114, radius: 20, type: 'Shadow World', c1: '#5e5e78', c2: '#1a1a26', res: { he3: 1, ti: 2, xeno: 2, ice: 1 }, hazard: 'Deep Cold', flavour: 'Twilight at noon, starlight at midnight.' },
  { id: 'p20', name: 'Vey', zone: 3, orbitR: 2052, angle: 2.90, speed: 0.0107, radius: 13, type: 'Dwarf World', c1: '#9a8a7a', c2: '#453a2e', res: { he3: 0, ti: 3, xeno: 1, ice: 0 }, hazard: 'Micro-impacts', flavour: 'A small world, pocked like old iron.' },
  { id: 'p21', name: 'Noctis', zone: 3, orbitR: 2180, angle: 4.20, speed: 0.0101, radius: 26, type: 'Nitrogen World', c1: '#7a6a9a', c2: '#2e2444', res: { he3: 2, ti: 0, xeno: 2, ice: 2 }, hazard: 'Nitrogen Rain', flavour: 'It rains liquid nitrogen and nobody has seen it stop.' },
  { id: 'p22', name: 'Hollow', zone: 3, orbitR: 2308, angle: 1.10, speed: 0.0096, radius: 17, type: 'Hollow World', c1: '#8a7a5a', c2: '#3a2e1a', res: { he3: 0, ti: 1, xeno: 3, ice: 0 }, hazard: 'Cave-ins', flavour: 'Seismic scans say it is empty inside. Nobody knows why.' },
  { id: 'p23', name: 'Pale', zone: 3, orbitR: 2440, angle: 5.10, speed: 0.0091, radius: 22, type: 'Pale World', c1: '#cfd4d8', c2: '#5e6a72', res: { he3: 1, ti: 1, xeno: 0, ice: 3 }, hazard: 'Glare Storms', flavour: 'White plains that blind the unwary.' },
  { id: 'p24', name: 'Terminus', zone: 3, orbitR: 2568, angle: 3.60, speed: 0.0087, radius: 19, type: 'Last World', c1: '#6a7a8a', c2: '#222e36', res: { he3: 2, ti: 1, xeno: 2, ice: 2 }, hazard: 'The Long Night', flavour: 'The last world before the dark. The Gate waits just beyond it.' },
];

export const ZONES = [
  { name: 'Ember Belt', color: '#ff7a3c', desc: 'Scorched rock, first to burn.' },
  { name: 'Green Band', color: '#58d67a', desc: 'The living worlds, worth saving.' },
  { name: 'Frost Reaches', color: '#7fd4e8', desc: 'Ice giants and ringed cold.' },
  { name: 'Far Dark', color: '#a58cff', desc: 'The last light before the void.' },
];

// Zone briefs: what the helmsman says the first time you cross into
// a new zone. The system is a journey, and each zone gets its moment.
export const ZONE_BRIEFS = [
  'EMBER BELT — scorched rock and molten seas. The flare was born here; it burns fastest here.',
  'GREEN BAND — the living worlds. Verdance, Mirell, Halcyon: every survey here is a world saved on paper.',
  'FROST REACHES — ice giants and ringed cold. Helium-3 is thick here, and so is the dark.',
  'FAR DARK — the last light before the void. The Gate waits just beyond Terminus.',
];

export function zoneOfRadius(r) {
  if (r < 700) return 0;
  if (r < 1250) return 1;
  if (r < 1900) return 2;
  return 3;
}

// 12 moons, each orbiting a planet: planetId, name, orbit radius,
// starting angle, speed, body radius, colour.
export const MOONS = [
  { planetId: 'p01', name: 'Ash', orbitR: 44, angle: 1.0, speed: 0.30, radius: 6, c1: '#8a7a6a' },
  { planetId: 'p03', name: 'Anvil', orbitR: 58, angle: 2.4, speed: 0.24, radius: 8, c1: '#9aa4b4' },
  { planetId: 'p07', name: 'Sprout', orbitR: 62, angle: 0.4, speed: 0.22, radius: 7, c1: '#5fc47a' },
  { planetId: 'p08', name: 'Tide', orbitR: 56, angle: 3.6, speed: 0.26, radius: 6, c1: '#4a90c9' },
  { planetId: 'p09', name: 'Wisp', orbitR: 60, angle: 5.1, speed: 0.20, radius: 5, c1: '#dfe9f2' },
  { planetId: 'p12', name: 'Chime', orbitR: 48, angle: 1.8, speed: 0.28, radius: 6, c1: '#b9a7ff' },
  { planetId: 'p13', name: 'Floe', orbitR: 64, angle: 2.9, speed: 0.18, radius: 8, c1: '#8fd0e8' },
  { planetId: 'p15', name: 'Shard', orbitR: 70, angle: 4.4, speed: 0.16, radius: 7, c1: '#d8b06a' },
  { planetId: 'p15', name: 'Rime', orbitR: 88, angle: 0.8, speed: 0.13, radius: 5, c1: '#c8d8e0' },
  { planetId: 'p18', name: 'Tail', orbitR: 42, angle: 3.3, speed: 0.30, radius: 5, c1: '#a8d8e0' },
  { planetId: 'p21', name: 'Dusk', orbitR: 58, angle: 1.5, speed: 0.20, radius: 7, c1: '#7a6a9a' },
  { planetId: 'p24', name: 'Lantern', orbitR: 46, angle: 5.5, speed: 0.24, radius: 6, c1: '#e8d8a0' },
];

// 6 stations. The last is the Exodus Gate: dock there with 12+ planets
// surveyed to complete the mission.
export const STATIONS = [
  { id: 's1', name: 'Ember Anchorage', orbitR: 420, angle: 2.0, speed: 0.0410, radius: 16, kind: 'Fuel Depot', priceMult: 0.9, desc: 'Cheap fuel, dear repairs. The last cheap tank in the system.' },
  { id: 's2', name: 'Verdant Exchange', orbitR: 800, angle: 4.1, speed: 0.0262, radius: 18, kind: 'Trade Hub', priceMult: 1.0, desc: 'The Green Band market. Everything is for sale, even hope.' },
  { id: 's3', name: 'Keth Ringworks', orbitR: 1150, angle: 0.6, speed: 0.0190, radius: 18, kind: 'Shipyard', priceMult: 1.1, desc: 'Hull plating and xenocrystal buyers. Bring ore, leave rich.' },
  { id: 's4', name: 'Frosthaven', orbitR: 1500, angle: 3.2, speed: 0.0147, radius: 16, kind: 'Refinery', priceMult: 1.0, desc: 'Ice in, fuel out. The coldest bar in the system.' },
  { id: 's5', name: 'Umbral Relay', orbitR: 1950, angle: 5.4, speed: 0.0113, radius: 16, kind: 'Relay', priceMult: 1.2, desc: 'A listening post that hears the flare coming.' },
  { id: 's6', name: 'Exodus Gate', orbitR: 2500, angle: 1.9, speed: 0.0089, radius: 22, kind: 'Exodus Gate', priceMult: 1.0, desc: 'The way out. Dock with 12 worlds surveyed to go home.' },
];

// 48 anomalies, two per planet. kind, name, flavour, and the discovery
// it unlocks (null = bonus cache instead of a codex entry).
export const ANOMALIES = [
  { id: 'a01', planetId: 'p01', kind: 'Wreck', name: 'Charred Freighter', disc: 'd01', flavour: 'A freighter that flew too close to the sun, twice.' },
  { id: 'a02', planetId: 'p01', kind: 'Signal', name: 'Magma Choir', disc: 'd02', flavour: 'The lava sings in three-part harmony. Nobody knows why.' },
  { id: 'a03', planetId: 'p02', kind: 'Ruin', name: 'Glass Obelisk', disc: 'd03', flavour: 'A black obelisk in the dunes, older than the system.' },
  { id: 'a04', planetId: 'p02', kind: 'Cache', name: 'Dust Vault', disc: null, flavour: 'A buried supply cache, still sealed, still full.' },
  { id: 'a05', planetId: 'p03', kind: 'Signal', name: 'Core Hum', disc: 'd04', flavour: 'The hum matches no known frequency. It matches a heartbeat.' },
  { id: 'a06', planetId: 'p03', kind: 'Wreck', name: 'Iron Hulk', disc: null, flavour: 'A mining barge, split open, its ore still aboard.' },
  { id: 'a07', planetId: 'p04', kind: 'Garden', name: 'Sulfur Blooms', disc: 'd05', flavour: 'Flowers that drink sulfur and bloom in the dark.' },
  { id: 'a08', planetId: 'p04', kind: 'Crystal', name: 'Vents of Gold', disc: null, flavour: 'Sulfur crystals worth a fortune to the right buyer.' },
  { id: 'a09', planetId: 'p05', kind: 'Ruin', name: 'Basalt Stair', disc: 'd06', flavour: 'A stair cut into the basalt, going down, and down.' },
  { id: 'a10', planetId: 'p05', kind: 'Signal', name: 'Fire Whisper', disc: null, flavour: 'A whisper on the emergency band, repeating a name.' },
  { id: 'a11', planetId: 'p06', kind: 'Cache', name: 'Copper Hoard', disc: null, flavour: 'A prospector\'s life savings, buried under the dunes.' },
  { id: 'a12', planetId: 'p06', kind: 'Crystal', name: 'Static Roses', disc: 'd07', flavour: 'Copper roses grown by lightning, petal by petal.' },
  { id: 'a13', planetId: 'p07', kind: 'Garden', name: 'The Last Grove', disc: 'd08', flavour: 'The greenest place left in the system. Guard it.' },
  { id: 'a14', planetId: 'p07', kind: 'Ruin', name: 'Seed Vault', disc: 'd09', flavour: 'A vault of seeds for worlds that no longer exist.' },
  { id: 'a15', planetId: 'p08', kind: 'Signal', name: 'Deep Song', disc: 'd10', flavour: 'Something in the ocean is singing back to the star.' },
  { id: 'a16', planetId: 'p08', kind: 'Wreck', name: 'Sunken Ark', disc: null, flavour: 'An ark ship, sunk, its cargo of animals still frozen.' },
  { id: 'a17', planetId: 'p09', kind: 'Crystal', name: 'Lightning Lace', disc: 'd11', flavour: 'Cloud crystal, light as air, hard as diamond.' },
  { id: 'a18', planetId: 'p09', kind: 'Garden', name: 'Sky Meadow', disc: null, flavour: 'A floating meadow, grass and all, held up by wind.' },
  { id: 'a19', planetId: 'p10', kind: 'Garden', name: 'Thorn Cathedral', disc: 'd12', flavour: 'Vines grown into arches, a church with no roof.' },
  { id: 'a20', planetId: 'p10', kind: 'Signal', name: 'Jungle Drum', disc: null, flavour: 'A drumbeat from the canopy, in perfect time.' },
  { id: 'a21', planetId: 'p11', kind: 'Ruin', name: 'Grass Kings', disc: 'd13', flavour: 'Stone kings on a grass sea, their crowns long gone.' },
  { id: 'a22', planetId: 'p11', kind: 'Cache', name: 'Nomad Cache', disc: null, flavour: 'A nomad caravan\'s winter store, never collected.' },
  { id: 'a23', planetId: 'p12', kind: 'Crystal', name: 'The Choir', disc: 'd14', flavour: 'A crystal field that hums a different note each dawn.' },
  { id: 'a24', planetId: 'p12', kind: 'Signal', name: 'Resonant Voice', disc: 'd15', flavour: 'The crystal speaks. It says: run.' },
  { id: 'a25', planetId: 'p13', kind: 'Signal', name: 'Storm Eye', disc: 'd16', flavour: 'In the eye of the century storm, perfect calm.' },
  { id: 'a26', planetId: 'p13', kind: 'Cache', name: 'Helium Rig', disc: null, flavour: 'An abandoned rig, its tanks still half full.' },
  { id: 'a27', planetId: 'p14', kind: 'Ruin', name: 'Snow Chapel', disc: 'd17', flavour: 'A chapel of ice, its candles frozen mid-flame.' },
  { id: 'a28', planetId: 'p14', kind: 'Wreck', name: 'Whiteout Wreck', disc: null, flavour: 'A surveyor lost in a whiteout, found a century later.' },
  { id: 'a29', planetId: 'p15', kind: 'Crystal', name: 'Ring Diamonds', disc: 'd18', flavour: 'Diamonds the size of fists, orbiting in the rings.' },
  { id: 'a30', planetId: 'p15', kind: 'Garden', name: 'Ice Roses', disc: 'd19', flavour: 'Roses of ice that never melt and never wilt.' },
  { id: 'a31', planetId: 'p16', kind: 'Signal', name: 'The Groan', disc: 'd20', flavour: 'The frozen sea groans a warning every winter.' },
  { id: 'a32', planetId: 'p16', kind: 'Wreck', name: 'Tundra Hauler', disc: null, flavour: 'A hauler frozen solid, its cargo manifest intact.' },
  { id: 'a33', planetId: 'p17', kind: 'Ruin', name: 'Dark Altar', disc: 'd21', flavour: 'An altar that faces away from the sun, always.' },
  { id: 'a34', planetId: 'p17', kind: 'Signal', name: 'Eclipse Call', disc: 'd22', flavour: 'A call that only sounds during an eclipse.' },
  { id: 'a35', planetId: 'p18', kind: 'Garden', name: 'Comet Garden', disc: 'd23', flavour: 'A garden grown on a comet, watered by its tail.' },
  { id: 'a36', planetId: 'p18', kind: 'Crystal', name: 'Tail Ice', disc: null, flavour: 'Comet ice, pure enough to drink, cold enough to burn.' },
  { id: 'a37', planetId: 'p19', kind: 'Signal', name: 'Shadow Broadcast', disc: 'd24', flavour: 'A broadcast from the shadow side, in a dead language.' },
  { id: 'a38', planetId: 'p19', kind: 'Ruin', name: 'Twilight Stones', disc: 'd25', flavour: 'Stones that mark the line between day and night.' },
  { id: 'a39', planetId: 'p20', kind: 'Wreck', name: 'Pocked Lander', disc: 'd26', flavour: 'A lander holed by micrometeorites, its crew gone.' },
  { id: 'a40', planetId: 'p20', kind: 'Cache', name: 'Iron Cache', disc: null, flavour: 'A dwarf world\'s whole iron output, one year\'s worth.' },
  { id: 'a41', planetId: 'p21', kind: 'Crystal', name: 'Nitrogen Falls', disc: 'd27', flavour: 'A waterfall of liquid nitrogen, falling upward.' },
  { id: 'a42', planetId: 'p21', kind: 'Signal', name: 'Rain Code', disc: 'd28', flavour: 'The rain falls in patterns. The patterns are numbers.' },
  { id: 'a43', planetId: 'p22', kind: 'Ruin', name: 'Hollow Halls', disc: 'd29', flavour: 'Halls inside the hollow world, lit by nothing.' },
  { id: 'a44', planetId: 'p22', kind: 'Signal', name: 'Empty Echo', disc: 'd30', flavour: 'An echo from inside the hollow world. It answers back.' },
  { id: 'a45', planetId: 'p23', kind: 'Garden', name: 'Mirror Field', disc: 'd31', flavour: 'A field of mirrors, each reflecting a different sky.' },
  { id: 'a46', planetId: 'p23', kind: 'Crystal', name: 'Glare Gems', disc: 'd32', flavour: 'Gems that store sunlight and give it back at night.' },
  { id: 'a47', planetId: 'p24', kind: 'Ruin', name: 'Last Beacon', disc: 'd33', flavour: 'The last beacon before the dark. It still burns.' },
  { id: 'a48', planetId: 'p24', kind: 'Signal', name: 'The Long Goodbye', disc: 'd34', flavour: 'A farewell message, broadcast on a loop, for a thousand years.' },
];

// 36 codex discoveries. id, title, body.
export const DISCOVERIES = [
  { id: 'd01', title: 'The Charred Freighter', body: 'Her log ends mid-sentence: "the sun blinked, and then—". The flare front was already moving when she wrote it.' },
  { id: 'd02', title: 'Magma Choir', body: 'Three lava flows sing in harmony. The pitch rises with the flare front, as if the planet knows.' },
  { id: 'd03', title: 'Glass Obelisk', body: 'Black glass, no seams, no maker\'s mark. It is older than Helios itself, and it points at the Gate.' },
  { id: 'd04', title: 'Core Hum', body: 'Karnath\'s core hums at the frequency of a resting heartbeat. A planet with a pulse.' },
  { id: 'd05', title: 'Sulfur Blooms', body: 'Flowers that drink poison and bloom in darkness. Life finds a way, even here.' },
  { id: 'd06', title: 'Basalt Stair', body: 'The stair descends past the survey range and keeps going. Something built it. Something still tends it.' },
  { id: 'd07', title: 'Static Roses', body: 'Copper roses, grown one lightning strike at a time. Each petal is a perfect conductor.' },
  { id: 'd08', title: 'The Last Grove', body: 'The greenest place left in the system. The grove will burn when the front arrives. Record it, then run.' },
  { id: 'd09', title: 'Seed Vault', body: 'Seeds for a hundred dead worlds, kept cold and dry. The Exodus carries them out.' },
  { id: 'd10', title: 'Deep Song', body: 'The ocean sings back to the star, note for note. The star has been singing first, all along.' },
  { id: 'd11', title: 'Lightning Lace', body: 'Cloud crystal, woven by storms. It stores a lightning bolt and gives it back as light.' },
  { id: 'd12', title: 'Thorn Cathedral', body: 'A jungle grown into a church. No one built it. The vines simply agreed on the shape.' },
  { id: 'd13', title: 'Grass Kings', body: 'Stone kings on a grass sea. Their faces are worn smooth by wind, but their crowns point at the Gate.' },
  { id: 'd14', title: 'The Choir', body: 'A crystal field that hums a different note each dawn. Together, the notes spell a warning.' },
  { id: 'd15', title: 'Resonant Voice', body: 'The crystal speaks one word, in every language at once: run.' },
  { id: 'd16', title: 'Storm Eye', body: 'In the eye of the century storm, perfect calm, and a view of the whole dying system.' },
  { id: 'd17', title: 'Snow Chapel', body: 'Candles frozen mid-flame. Whoever lit them believed the cold would keep them safe.' },
  { id: 'd18', title: 'Ring Diamonds', body: 'Diamonds the size of fists, orbiting Keth in its rings. The richest dead end in the system.' },
  { id: 'd19', title: 'Ice Roses', body: 'Roses of ice that never melt and never wilt. They bloom once a century, for one night.' },
  { id: 'd20', title: 'The Groan', body: 'The frozen sea groans a warning every winter. This winter, it groaned twice.' },
  { id: 'd21', title: 'Dark Altar', body: 'An altar that faces away from the sun, always. Its builders worshipped the dark, and the dark kept them.' },
  { id: 'd22', title: 'Eclipse Call', body: 'A call that only sounds during an eclipse. It says the flare front is faster than the charts claim.' },
  { id: 'd23', title: 'Comet Garden', body: 'A garden grown on a comet, watered by its tail. The gardener left a note: "keep it alive".' },
  { id: 'd24', title: 'Shadow Broadcast', body: 'A broadcast from the shadow side, in a language dead for a thousand years. It is a weather report.' },
  { id: 'd25', title: 'Twilight Stones', body: 'Stones that mark the line between day and night. The line moves. The stones do not.' },
  { id: 'd26', title: 'Pocked Lander', body: 'A lander holed by micrometeorites. Its crew is gone, but their footprints are still in the dust.' },
  { id: 'd27', title: 'Nitrogen Falls', body: 'A waterfall of liquid nitrogen, falling upward into the sky. The cold here has its own gravity.' },
  { id: 'd28', title: 'Rain Code', body: 'The rain falls in patterns, and the patterns are numbers. They count down to something.' },
  { id: 'd29', title: 'Hollow Halls', body: 'Halls inside the hollow world, lit by nothing, warm as summer. The walls hum when you touch them.' },
  { id: 'd30', title: 'Empty Echo', body: 'An echo from inside the hollow world. It answers back before you finish speaking.' },
  { id: 'd31', title: 'Mirror Field', body: 'A field of mirrors, each reflecting a different sky. One of them reflects a sky with two suns.' },
  { id: 'd32', title: 'Glare Gems', body: 'Gems that store sunlight and give it back at night. The last light the system will ever hold.' },
  { id: 'd33', title: 'Last Beacon', body: 'The last beacon before the dark. It still burns, and it will burn until the flare takes it.' },
  { id: 'd34', title: 'The Long Goodbye', body: 'A farewell message, broadcast on a loop for a thousand years. It ends: "tell them we were here".' },
  { id: 'd35', title: 'The Exodus Ledger', body: 'Unlocked at the Gate: the full ledger of every ship that left, and every world they carried with them.' },
  { id: 'd36', title: 'Helios, Remembered', body: 'Unlocked at the Gate: a recording of the star as it was — young, steady, gold — before it began to die.' },
];

// 24 orders: deliver resource X to station Y, or survey a planet.
// kind 'deliver' | 'survey'; reward scales with amount and distance.
export const ORDERS = [
  { id: 'o01', kind: 'deliver', res: 'ti', amount: 6, to: 's3', reward: 320, deadlineSol: 4, giver: 'Keth Ringworks', text: 'Deliver 6 Titanium to Keth Ringworks' },
  { id: 'o02', kind: 'deliver', res: 'he3', amount: 5, to: 's4', reward: 340, deadlineSol: 5, giver: 'Frosthaven', text: 'Deliver 5 Helium-3 to Frosthaven' },
  { id: 'o03', kind: 'deliver', res: 'ice', amount: 8, to: 's1', reward: 260, deadlineSol: 3, giver: 'Ember Anchorage', text: 'Deliver 8 Water Ice to Ember Anchorage' },
  { id: 'o04', kind: 'survey', planetId: 'p07', to: 's2', reward: 300, deadlineSol: 4, giver: 'Verdant Exchange', text: 'Survey Verdance for Verdant Exchange' },
  { id: 'o05', kind: 'deliver', res: 'xeno', amount: 4, to: 's3', reward: 420, deadlineSol: 6, giver: 'Keth Ringworks', text: 'Deliver 4 Xenocrystal to Keth Ringworks' },
  { id: 'o06', kind: 'deliver', res: 'ti', amount: 8, to: 's5', reward: 380, deadlineSol: 6, giver: 'Umbral Relay', text: 'Deliver 8 Titanium to Umbral Relay' },
  { id: 'o07', kind: 'survey', planetId: 'p13', to: 's4', reward: 340, deadlineSol: 5, giver: 'Frosthaven', text: 'Survey Glaciem for Frosthaven' },
  { id: 'o08', kind: 'deliver', res: 'he3', amount: 6, to: 's2', reward: 360, deadlineSol: 5, giver: 'Verdant Exchange', text: 'Deliver 6 Helium-3 to Verdant Exchange' },
  { id: 'o09', kind: 'deliver', res: 'ice', amount: 10, to: 's3', reward: 300, deadlineSol: 4, giver: 'Keth Ringworks', text: 'Deliver 10 Water Ice to Keth Ringworks' },
  { id: 'o10', kind: 'survey', planetId: 'p12', to: 's2', reward: 360, deadlineSol: 6, giver: 'Verdant Exchange', text: 'Survey Lumen for Verdant Exchange' },
  { id: 'o11', kind: 'deliver', res: 'xeno', amount: 3, to: 's5', reward: 400, deadlineSol: 7, giver: 'Umbral Relay', text: 'Deliver 3 Xenocrystal to Umbral Relay' },
  { id: 'o12', kind: 'deliver', res: 'ti', amount: 10, to: 's4', reward: 400, deadlineSol: 7, giver: 'Frosthaven', text: 'Deliver 10 Titanium to Frosthaven' },
  { id: 'o13', kind: 'survey', planetId: 'p15', to: 's4', reward: 380, deadlineSol: 6, giver: 'Frosthaven', text: 'Survey Keth for Frosthaven' },
  { id: 'o14', kind: 'deliver', res: 'he3', amount: 8, to: 's6', reward: 460, deadlineSol: 8, giver: 'Exodus Gate', text: 'Deliver 8 Helium-3 to the Exodus Gate' },
  { id: 'o15', kind: 'deliver', res: 'ice', amount: 12, to: 's6', reward: 380, deadlineSol: 8, giver: 'Exodus Gate', text: 'Deliver 12 Water Ice to the Exodus Gate' },
  { id: 'o16', kind: 'survey', planetId: 'p21', to: 's5', reward: 420, deadlineSol: 8, giver: 'Umbral Relay', text: 'Survey Noctis for Umbral Relay' },
  { id: 'o17', kind: 'deliver', res: 'xeno', amount: 5, to: 's2', reward: 480, deadlineSol: 8, giver: 'Verdant Exchange', text: 'Deliver 5 Xenocrystal to Verdant Exchange' },
  { id: 'o18', kind: 'deliver', res: 'ti', amount: 12, to: 's6', reward: 460, deadlineSol: 9, giver: 'Exodus Gate', text: 'Deliver 12 Titanium to the Exodus Gate' },
  { id: 'o19', kind: 'survey', planetId: 'p24', to: 's6', reward: 500, deadlineSol: 9, giver: 'Exodus Gate', text: 'Survey Terminus for the Exodus Gate' },
  { id: 'o20', kind: 'deliver', res: 'he3', amount: 10, to: 's3', reward: 500, deadlineSol: 9, giver: 'Keth Ringworks', text: 'Deliver 10 Helium-3 to Keth Ringworks' },
  { id: 'o21', kind: 'survey', planetId: 'p08', to: 's2', reward: 320, deadlineSol: 5, giver: 'Verdant Exchange', text: 'Survey Mirell for Verdant Exchange' },
  { id: 'o22', kind: 'deliver', res: 'ice', amount: 6, to: 's5', reward: 300, deadlineSol: 6, giver: 'Umbral Relay', text: 'Deliver 6 Water Ice to Umbral Relay' },
  { id: 'o23', kind: 'survey', planetId: 'p18', to: 's4', reward: 400, deadlineSol: 7, giver: 'Frosthaven', text: 'Survey Ithil for Frosthaven' },
  { id: 'o24', kind: 'deliver', res: 'xeno', amount: 6, to: 's6', reward: 560, deadlineSol: 10, giver: 'Exodus Gate', text: 'Deliver 6 Xenocrystal to the Exodus Gate' },
];

// 18 feats. check(state) is filled in missions.js by id.
export const FEATS = [
  { id: 'f01', name: 'First Light', desc: 'Survey your first planet.' },
  { id: 'f02', name: 'Slingshot Apprentice', desc: 'Bank 25 delta-v in one dive.' },
  { id: 'f03', name: 'Slingshot Master', desc: 'Bank 60 delta-v in one dive.' },
  { id: 'f04', name: 'Full Tank, Free Ride', desc: 'Travel 800 units without burning fuel.' },
  { id: 'f05', name: 'Cartographer', desc: 'Survey 6 planets.' },
  { id: 'f06', name: 'System Mapper', desc: 'Survey 12 planets.' },
  { id: 'f07', name: 'Completionist', desc: 'Survey all 24 planets.' },
  { id: 'f08', name: 'Relic Hunter', desc: 'Log 10 discoveries.' },
  { id: 'f09', name: 'Archivist', desc: 'Log 24 discoveries.' },
  { id: 'f10', name: 'First Contract', desc: 'Complete your first order.' },
  { id: 'f11', name: 'Reliable Courier', desc: 'Complete 6 orders.' },
  { id: 'f12', name: 'Tycoon', desc: 'Hold 5,000 credits at once.' },
  { id: 'f13', name: 'Deep Miner', desc: 'Mine 30 units of ore in one run.' },
  { id: 'f14', name: 'Storm Rider', desc: 'Survive 3 solar storms.' },
  { id: 'f15', name: 'Too Close', desc: 'Fly within 60 units of the flare front and live.' },
  { id: 'f16', name: 'Green Band Savior', desc: 'Survey every Green Band world before the flare takes one.' },
  { id: 'f17', name: 'Gatekeeper', desc: 'Dock at all 6 stations.' },
  { id: 'f18', name: 'Exodus', desc: 'Complete the Exodus at the Gate.' },
];

// NPC flavour: drifting survey ships and traders that give the system life.
export const NPC_SHIPS = [
  { name: 'SS Lantern', color: '#ffd27f', orbitR: 700, speed: 0.020, angle: 1.2, kind: 'Trader' },
  { name: 'SS Wayfarer', color: '#9fd8ff', orbitR: 1050, speed: 0.016, angle: 3.8, kind: 'Surveyor' },
  { name: 'SS Emberline', color: '#ff9a5a', orbitR: 500, speed: 0.030, angle: 5.0, kind: 'Tanker' },
  { name: 'SS Quiet', color: '#c58cff', orbitR: 1650, speed: 0.012, angle: 0.5, kind: 'Surveyor' },
  { name: 'SS Pilgrim', color: '#8affc1', orbitR: 2250, speed: 0.009, angle: 2.7, kind: 'Pilgrim' },
  { name: 'SS Longlight', color: '#e8e8e8', orbitR: 2400, speed: 0.008, angle: 4.6, kind: 'Ark' },
  { name: 'SS Copperfield', color: '#d8b06a', orbitR: 850, speed: 0.022, angle: 2.2, kind: 'Miner' },
  { name: 'SS Nightjar', color: '#7fd4e8', orbitR: 1350, speed: 0.015, angle: 5.6, kind: 'Surveyor' },
  { name: 'SS Honeybee', color: '#ffe14a', orbitR: 600, speed: 0.028, angle: 0.9, kind: 'Courier' },
  { name: 'SS Vagabond', color: '#ff8a6a', orbitR: 1900, speed: 0.011, angle: 3.1, kind: 'Trader' },
  { name: 'SS Second Dawn', color: '#b8ffd8', orbitR: 2100, speed: 0.010, angle: 4.9, kind: 'Ark' },
  { name: 'SS Cartographer', color: '#a8c8ff', orbitR: 1150, speed: 0.018, angle: 1.6, kind: 'Surveyor' },
];

export function planetById(id) {
  return PLANETS.find((p) => p.id === id);
}

// Survey notes: what the scanner actually says about each world once
// you have been there. Shown in the data card of a surveyed planet.
export const SURVEY_NOTES = {
  p01: 'Magma seas cover 60% of the surface. Landing is impossible; orbit scans only.',
  p02: 'Glass dunes hold old shipwrecks. The ash preserves everything it buries.',
  p03: 'Core hum at 7 Hz. The iron here is the purest in the system.',
  p04: 'Sulfur geysers erupt on a strict eleven-minute cycle. Set your watch by them.',
  p05: 'Basalt plains, still warm. Lava fountains reach two kilometres high.',
  p06: 'Copper sand a kilometre deep. Static discharges light the dunes at night.',
  p07: 'The last garden. Sixty species found nowhere else. Worth the whole mission.',
  p08: 'One ocean, no land. Storms the size of moons roll across it endlessly.',
  p09: 'Cloud cities drift at 40 km altitude. Nobody lives in them now.',
  p10: 'The jungle grows a metre a day. It has already eaten three survey drones.',
  p11: 'Golden grass to the horizon. The steppe hides old nomad roads.',
  p12: 'The crust is one crystal. It sings when the sun hits it — a warning.',
  p13: 'Storms have lasted a century. Helium-3 scoops work best at the poles.',
  p14: 'Snow that never melts. Whiteout conditions 300 days a year.',
  p15: 'Rings a thousand kilometres wide. Ice diamonds orbit in them like slow rain.',
  p16: 'Frozen seas groan like old ships. The groan is getting louder.',
  p17: 'It keeps its dark face to the sun. Something lives in the dark, and it watches.',
  p18: 'A captured comet, still shedding its tail. Outgassing makes landing tricky.',
  p19: 'Twilight at noon. The shadow side has never seen the sun.',
  p20: 'Pocked like old iron. Micro-impacts make the surface a slow hazard.',
  p21: 'It rains liquid nitrogen. The rain falls in patterns — the patterns are numbers.',
  p22: 'Seismic scans say it is empty inside. The halls inside say otherwise.',
  p23: 'White plains that blind the unwary. Mirror fields reflect a different sky.',
  p24: 'The last world. Beyond it, only the Gate and the dark.',
};
export function stationById(id) {
  return STATIONS.find((s) => s.id === id);
}
export function discoveryById(id) {
  return DISCOVERIES.find((d) => d.id === id);
}
export function anomaliesForPlanet(planetId) {
  return ANOMALIES.filter((a) => a.planetId === planetId);
}
