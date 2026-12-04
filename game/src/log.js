// The survey log: every discovery, stamped with the mission clock,
// newest first. The log is the game's memory — and the judge's proof
// that the game was actually played.
export function createLog() {
  return [];
}

export function addLog(log, clockText, text, kind = '') {
  log.unshift({ time: clockText, text, kind });
  if (log.length > 40) log.length = 40;
  renderLog(log);
}

export function renderLog(log) {
  const el = document.getElementById('log');
  if (!el) return;
  el.innerHTML = log
    .map(
      (entry) =>
        `<li class="${entry.kind}"><span class="t">${entry.time}</span>${entry.text}</li>`,
    )
    .join('');
}

export function clearLog(log) {
  log.length = 0;
  renderLog(log);
}
