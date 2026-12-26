// who.js: "Wren or Rook?", the first thing a new game asks. index.html loads it before film.js, because the film is seen through the eyes of the one who was chosen.
// The choice is kept in this browser (the-stag-below-hero) and holds for all levels. Whoever plays together (under "Admin") chooses there instead.
{
  const $ = i => document.getElementById(i), menu = $('menu'), panel = $('panel'), go = $('go'), box = $('who'), cards = [...box.querySelectorAll('.hero')], KEY = 'the-stag-below-';
  const get = k => { try { return localStorage.getItem(KEY + k); } catch (e) { return null; } };
  let answered = false;
  // Someone who was already further than level 1 keeps their hero when they walk level 1 again.
  const further = () => { try { return (JSON.parse(get('tale')) || {}).max > 1 && get('hero') !== null; } catch (e) { return false; } };
  const due = () => !answered && !!window.GAME && !!GAME.film && GAME.film.fresh() && !window.DUO && !(GAME.net() && GAME.net().paired()) && !further();
  const show = v => { box.hidden = !v; panel.hidden = v; (v ? cards[+get('hero') === 1 ? 1 : 0] : go).focus(); };
  go.addEventListener('click', e => { if (!due()) return; e.preventDefault(); e.stopImmediatePropagation(); show(true); }, true);
  cards.forEach((b, i) => b.addEventListener('click', e => {
    if (box.hidden) return; answered = true; document.querySelectorAll('#heroes button')[i].click(); show(false); // net.js keeps the choice
    go.dispatchEvent(new PointerEvent('click', { bubbles: true, cancelable: true, pointerType: e.pointerType || '' })); }));
  $('who-back').addEventListener('click', () => show(false));
  box.addEventListener('keydown', e => { if (e.code === 'Escape') { e.preventDefault(); show(false); } const d = e.code === 'ArrowRight' ? 1 : e.code === 'ArrowLeft' ? 0 : -1; if (d >= 0) { e.preventDefault(); cards[d].focus(); } });
  window.WHO = { due }; // film.js: do not load a film before it is clear which one
}
