// levels.js: a row of buttons under "Admin" in the menu that go straight to each level. Every level keeps its save.
// index.html loads it before menu-song.js, so that a click on them is not taken for the one that wakes the menu.
{
  const row = document.createElement('div'), css = document.createElement('style'), COUNT = 8; row.id = 'levels'; row.className = 'row'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'Go straight to a level');
  css.textContent = '#levels button{padding:8px 13px}#levels [aria-current]{background:var(--moss);border-color:var(--moss);color:#12180f;font-weight:700}#admin #l8-test{display:block!important}'; document.head.append(css);
  for (let n = 1; n <= COUNT; n++) { const b = document.createElement('button'); b.textContent = 'Level ' + n; b.dataset.n = n; row.append(b); }
  document.getElementById('ways').append(row);
  const ready = f => window.GAME && !document.getElementById('go').disabled ? f() : setTimeout(ready, 100, f); let going = false;
  ready(() => { row.children[GAME.LV.n - 1].setAttribute('aria-current', 'true'); });
  addEventListener('click', e => { const b = e.target.closest && e.target.closest('#levels button'); if (!b || going) return; const n = +b.dataset.n; if (window.GAME && n === GAME.LV.n) return; // here already: the click only wakes the menu
    e.preventDefault(); e.stopImmediatePropagation(); going = true; b.textContent = 'Opening…'; ready(() => { try { sessionStorage.setItem('the-stag-below-walking', 1); } catch (e) {} GAME.travel(n); }); }, true);
}
