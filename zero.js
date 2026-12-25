// zero.js: "Start the whole game over" in the settings. It erases everything the game keeps in this browser, in all levels, after a question.
// Only names that begin with the-stag-below are touched: other pages of the same address keep theirs.
{
  const $ = i => document.getElementById(i), KEY = 'the-stag-below', all = s => Object.keys(s).filter(k => k.startsWith(KEY));
  // For a while there was a way to start like a new player, with saves of its own, and the last level did not know them.
  // Her things and the pages found that way belong to the player: bring them over once.
  try { sessionStorage.removeItem(KEY + '-new'); sessionStorage.removeItem(KEY + '-new-first');
    const get = k => JSON.parse(localStorage.getItem(k) || 'null'), n = get(KEY + '-new-tale');
    if (n && !n.moved) { const o = get(KEY + '-tale') || {}, both = k => [...new Set([...(o[k] || []), ...(n[k] || [])])]; localStorage.setItem(KEY + '-tale', JSON.stringify({ ...o, seen: o.seen || [], kept: both('kept'), pages: both('pages'), max: Math.max(o.max || 1, n.max || 1) })); localStorage.setItem(KEY + '-new-tale', JSON.stringify({ ...n, moved: 1 })); } } catch (e) {}

  const b = $('zero'), ask = $('zero-ask'), open = v => { ask.hidden = !v; b.setAttribute('aria-expanded', v); ($(v ? 'zero-no' : 'zero')).focus(); };
  b.addEventListener('click', () => open(ask.hidden)); $('zero-no').addEventListener('click', () => open(false));
  $('zero-yes').addEventListener('click', () => {
    if (window.L8) L8.wipe(); else if (window.GAME && GAME.film) GAME.film.leave(); // no last save on the way out
    try { for (const s of [localStorage, sessionStorage]) for (const k of all(s)) s.removeItem(k); } catch (e) {}
    window.name = ''; if (location.hash) history.replaceState(null, '', location.pathname + location.search); location.reload();
  });
}
