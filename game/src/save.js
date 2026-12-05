// Best-run records for HELIOFALL. The best mission is kept in
// localStorage (the hosted entry blocks cookies, not localStorage)
// and shown on the title screen, so a returning pilot can chase it.
const KEY = 'heliofall.best.v1';

export function loadBest() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (typeof data.score !== 'number') return null;
    return data;
  } catch (err) {
    return null;
  }
}

export function saveBest(report) {
  try {
    const best = loadBest();
    if (best && best.score >= report.score) return best;
    const record = {
      score: report.score,
      credits: report.credits,
      surveyed: report.surveyed,
      discoveries: report.discoveries,
      ordersDone: report.ordersDone,
      medals: report.medals,
      feats: report.feats.length,
      sol: report.sol,
      exodus: report.exodus,
      date: new Date().toISOString().slice(0, 10),
    };
    window.localStorage.setItem(KEY, JSON.stringify(record));
    return record;
  } catch (err) {
    return null;
  }
}

export function bestLine(best) {
  if (!best) return 'No mission flown yet — be the first to outrun the sun.';
  const outcome = best.exodus ? 'Exodus complete' : 'Mission ended';
  return `Best run: ${best.score.toLocaleString('en-US')} pts · ${outcome} · ` +
    `${best.surveyed}/24 worlds · ${best.discoveries}/36 discoveries · ` +
    `${best.ordersDone} orders · Sol ${best.sol} · ${best.date}`;
}

export function clearBest() {
  try {
    window.localStorage.removeItem(KEY);
  } catch (err) {
    // Storage unavailable — nothing to clear.
  }
}
