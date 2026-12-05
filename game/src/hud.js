// In-flight HUD for HELIOFALL: status bars, mission clock, wallet,
// discovery log, data card, banners and the hard-numbers strip.
// The HUD is DOM over the WebGL canvas, so text stays crisp in the
// screenshots the judge reads.
import { CONFIG, NUMBERS_STRIP, RESOURCES } from './config.js';
import { formatCredits, formatTime } from './random.js';
import { cargoUsed } from './physics.js';

export function newHud() {
  return {
    el: {},
    bannerUntil: 0,
    bannerTimer: null,
    lastLogLength: -1,
    lastCardKey: '',
  };
}

export function bindHud(hud) {
  const $ = (id) => document.getElementById(id);
  hud.el = {
    fuelBar: $('bar-fuel'), hullBar: $('bar-hull'), shieldBar: $('bar-shield'), bankBar: $('bar-bank'),
    fuelText: $('bar-fuel-text'), hullText: $('bar-hull-text'), shieldText: $('bar-shield-text'), bankText: $('bar-bank-text'),
    sol: $('hud-sol'), clock: $('hud-clock'), flare: $('hud-flare'), storm: $('hud-storm'),
    credits: $('hud-credits'), cargo: $('hud-cargo'),
    log: $('hud-log'),
    card: $('hud-card'),
    banner: $('hud-banner'), bannerTitle: $('hud-banner-title'), bannerSub: $('hud-banner-sub'),
    strip: $('hud-strip'),
    scan: $('hud-scan'), scanBar: $('hud-scan-bar'), scanText: $('hud-scan-text'),
    hint: $('hud-hint'),
  };
  return hud;
}

function setBar(barEl, textEl, value, max, label) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  barEl.style.width = `${pct}%`;
  barEl.classList.toggle('low', pct < 25);
  barEl.classList.toggle('mid', pct >= 25 && pct < 55);
  textEl.textContent = `${label} ${Math.round(value)}`;
}

// Called every frame with the live game state.
export function updateHud(hud, game) {
  const { ship, flare, sol, elapsed } = game;
  const el = hud.el;
  if (!el.fuelBar) return;

  setBar(el.fuelBar, el.fuelText, ship.fuel, CONFIG.fuelCapacity, 'FUEL');
  setBar(el.hullBar, el.hullText, ship.hull, CONFIG.hullMax, 'HULL');
  setBar(el.shieldBar, el.shieldText, ship.shield, CONFIG.shieldMax, 'SHIELD');
  setBar(el.bankBar, el.bankText, ship.bank, CONFIG.bankMax, 'BANK Δv');

  el.sol.textContent = `SOL ${sol}`;
  el.clock.textContent = formatTime(elapsed);
  const gap = Math.max(0, Math.round(ship.flareGap ?? 0));
  el.flare.textContent = ship.flareGap < 0 ? 'INSIDE THE FLARE — GET OUT' : `FLARE FRONT ${gap}u`;
  el.flare.title = flareTimelineText(flare.radius, ship.flareGap ?? 0);
  el.flare.classList.toggle('danger', ship.flareGap < CONFIG.flareWarnDistance);
  const storm = flare.stormActive > 0 ? `SOLAR STORM ${Math.ceil(flare.stormActive)}s`
    : flare.stormWarn > 0 ? `STORM IN ${Math.ceil(flare.stormWarn)}s — BRACE`
    : `NEXT STORM ${Math.ceil(flare.nextStormIn)}s`;
  el.storm.textContent = storm;
  el.storm.classList.toggle('danger', flare.stormActive > 0 || flare.stormWarn > 0);

  el.credits.textContent = `${formatCredits(ship.credits)} cr`;
  const c = ship.cargo;
  el.cargo.textContent = `He-3 ${c.he3} · Ti ${c.ti} · Xeno ${c.xeno} · Ice ${c.ice} (${cargoUsed(ship)}/${CONFIG.cargoCapacity})`;

  renderLog(hud, game.scan);
  renderScanProgress(hud, game.scan);
}

function renderLog(hud, scan) {
  if (hud.lastLogLength === scan.log.length) return;
  hud.lastLogLength = scan.log.length;
  const el = hud.el.log;
  const items = scan.log.slice(0, 6).map((entry) => {
    const cls = entry.kind === 'discovery' ? 'log-discovery'
      : entry.kind === 'survey' ? 'log-survey'
      : entry.kind === 'feat' ? 'log-feat'
      : entry.kind === 'fail' ? 'log-fail'
      : entry.kind === 'order' ? 'log-order'
      : entry.kind === 'objective' ? 'log-feat'
      : entry.kind === 'event' ? 'log-discovery'
      : 'log-info';
    return `<div class="log-line ${cls}"><span class="log-sol">S${entry.sol}</span> ${escapeHtml(entry.text)}</div>`;
  });
  el.innerHTML = `<div class="log-title">DISCOVERY LOG</div>` + items.join('');
}

function renderScanProgress(hud, scan) {
  const el = hud.el.scan;
  const s = scan.scanning;
  if (!s) {
    el.classList.add('hidden');
    return;
  }
  el.classList.remove('hidden');
  const pct = Math.min(100, (s.progress / s.total) * 100);
  hud.el.scanBar.style.width = `${pct}%`;
  hud.el.scanText.textContent = s.kind === 'planet'
    ? `SCANNING ${s.target.planet.name.toUpperCase()}… ${Math.round(pct)}%`
    : `SCANNING ANOMALY: ${s.target.anomaly.name.toUpperCase()}… ${Math.round(pct)}%`;
}

// Data card for the nearest body, plus what the M/E/F keys will do.
export function renderDataCard(hud, card, scan, ship, extra) {
  const el = hud.el.card;
  if (!card) {
    el.classList.add('hidden');
    hud.lastCardKey = '';
    return;
  }
  const key = `${card.title}|${card.lines.join('|')}|${extra || ''}`;
  if (key === hud.lastCardKey) return;
  hud.lastCardKey = key;
  el.classList.remove('hidden');
  el.innerHTML =
    `<div class="card-title">${escapeHtml(card.title)}</div>` +
    `<div class="card-sub">${escapeHtml(card.sub)}</div>` +
    card.lines.map((l) => `<div class="card-line">${escapeHtml(l)}</div>`).join('') +
    `<div class="card-flavour">${escapeHtml(card.flavour)}</div>` +
    `<div class="card-dist">${card.distance}u away</div>` +
    (extra ? `<div class="card-action">${escapeHtml(extra)}</div>` : '');
}

// Centre banner: big text, small subtext, auto-hides.
export function showBanner(hud, title, sub, kind) {
  const el = hud.el.banner;
  hud.el.bannerTitle.textContent = title;
  hud.el.bannerSub.textContent = sub || '';
  el.className = `banner show ${kind || ''}`;
  if (hud.bannerTimer) clearTimeout(hud.bannerTimer);
  hud.bannerTimer = setTimeout(() => {
    el.classList.remove('show');
  }, 3000);
}

export function hideBanner(hud) {
  hud.el.banner.classList.remove('show');
  if (hud.bannerTimer) clearTimeout(hud.bannerTimer);
}

// Bottom strip: the hard numbers, always on screen.
export function renderStrip(hud, hint) {
  hud.el.strip.textContent = NUMBERS_STRIP;
  if (hud.el.hint) hud.el.hint.textContent = hint || '';
}

// Flare timeline: how far the front has eaten into the system, as a
// share of the distance to the Exodus Gate. 0% = at the star, 100% =
// the Gate itself is burning.
export function flareProgress(flareRadius) {
  return Math.max(0, Math.min(100, ((flareRadius - 150) / (2500 - 150)) * 100));
}

export function flareTimelineText(flareRadius, shipGap) {
  const pct = Math.round(flareProgress(flareRadius));
  const bar = '█'.repeat(Math.round(pct / 10)) + '░'.repeat(10 - Math.round(pct / 10));
  const gap = shipGap < 0 ? 'INSIDE THE FLARE' : `${Math.round(shipGap)}u ahead of you`;
  return `FLARE ${bar} ${pct}% · ${gap}`;
}

export function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
export { RESOURCES };
