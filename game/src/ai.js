// NPC traffic for HELIOFALL: six named ships on slow orbits — traders,
// surveyors, a tanker, a pilgrim ark — that give the system life and
// something to meet on the long dark between worlds. They never collide
// with the player; they are ambience with names and a log line each.
import * as THREE from 'three';
import { NPC_SHIPS } from './data.js';
import { glowTexture } from './textures.js';

export function newTraffic(scene) {
  const ships = NPC_SHIPS.map((def) => {
    const group = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: def.color, metalness: 0.6, roughness: 0.4, emissive: def.color, emissiveIntensity: 0.15 });
    const hull = new THREE.Mesh(new THREE.ConeGeometry(3.2, 12, 6), bodyMat);
    hull.rotation.x = Math.PI / 2;
    group.add(hull);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(12, 0.8, 4), bodyMat);
    group.add(wing);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(glowTexture('rgba(255,220,140,0.9)', 'rgba(255,120,40,0.35)')),
      transparent: true, depthWrite: false,
    }));
    glow.scale.set(10, 10, 1);
    glow.position.set(0, 0, -6.5);
    group.add(glow);
    scene.add(group);
    return { def, group, angle: def.angle, lastLogSol: -99 };
  });
  return { ships };
}

// NPCs fly their orbit circles; the group is rotated to face travel.
export function stepTraffic(traffic, t, dt) {
  for (const ship of traffic.ships) {
    const a = ship.def.angle + ship.def.speed * t;
    const x = Math.cos(a) * ship.def.orbitR;
    const y = Math.sin(a) * ship.def.orbitR;
    ship.group.position.set(x, 0, y);
    // Face along the orbit tangent: cone points local +Z, so rotate
    // about Y by -a to face (-sin a, 0, cos a).
    ship.group.rotation.y = -a;
  }
  return traffic;
}

// A passing NPC near the player gets a log line, at most once per sol.
export function trafficEncounters(traffic, ship, t, sol, addLog) {
  for (const npc of traffic.ships) {
    const dx = npc.group.position.x - ship.x;
    const dy = npc.group.position.z - ship.y;
    const d = Math.hypot(dx, dy);
    if (d < 160 && npc.lastLogSol !== sol) {
      npc.lastLogSol = sol;
      addLog(`The ${npc.def.kind.toLowerCase()} ${npc.def.name} passes, running lights on, heading outward.`, 'npc', sol);
    }
  }
}

export function trafficPositions(traffic) {
  return traffic.ships.map((s) => ({
    name: s.def.name,
    kind: s.def.kind,
    x: s.group.position.x,
    y: s.group.position.z,
  }));
}
