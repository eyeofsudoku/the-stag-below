// film.js: the opening film, before the first steps into level 1. It stands by itself: index.html loads it after menu-song.js.
// It plays after the click on start: always before a fresh level 1, and once in front of a saved game. The menu keeps a button to see it again,
// and under "Admin" one to start like a new player, with saves of its own, so that the real ones stay untouched.
// Its last picture is the first picture of the game, so the game starts underneath and the film melts away.
// Without the film files (film-wren-7.mp4, film-rook-7.mp4; the number is the cut, raised so that no browser keeps an old one) nothing here shows and the game starts as before.
{
  const $ = i => document.getElementById(i), menu = $('menu'), go = $('go'), KEY = 'the-stag-below-film-seen';
  let saw = false; try { saw = !!localStorage.getItem(KEY); } catch (e) {}
  const seen = () => { saw = true; again.hidden = false; try { localStorage.setItem(KEY, 1); } catch (e) {} };
  const hero = () => { try { return +localStorage.getItem('the-stag-below-hero') === 1 ? 'rook' : 'wren'; } catch (e) { return 'wren'; } };
  const css = document.createElement('style'); css.textContent = `
#film{position:fixed;inset:0;z-index:9;background:#000;opacity:1;transition:opacity .9s;cursor:none}#film.end{opacity:0;pointer-events:none}
#film video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
@media(min-aspect-ratio:21/10),(max-aspect-ratio:13/10){#film video{object-fit:contain}}
#film p{position:absolute;right:26px;bottom:20px;margin:0;font-size:18px;color:#e6e4d3;text-shadow:0 1px 3px #000,0 0 8px #000;opacity:0;transition:opacity .3s}#film p.on{opacity:1}
#film-again[hidden]{display:none}`; document.head.append(css);
  const again = document.createElement('button'); again.id = 'film-again'; again.textContent = 'Watch the opening film'; again.hidden = true; go.parentNode.append(again);

  // On the website the film plays while it loads, so nobody waits, and a phone lets it start with the tap on the button.
  // Elsewhere it is fetched whole, because a page may only be allowed to play media that is already loaded.
  const web = !!FRESH, thumb = document.documentElement.classList.contains('thumb'), name = who => `film-${who}-7.mp4` + FRESH;
  const isFilm = r => r.ok && !/html/.test(r.headers.get('content-type') || ''), got = {}; let part = 0;
  const load = who => got[who] = got[who] || (async () => {
    const r = await fetch(name(who)); if (!isFilm(r)) return null;
    const all = +r.headers.get('content-length') || 28e6, bits = [], rd = r.body.getReader(); let n = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; bits.push(value); n += value.length; part = Math.min(.99, n / all); }
    return URL.createObjectURL(new Blob(bits, { type: 'video/mp4' }));
  })().catch(() => { got[who] = null; return null; });

  const alone = () => !window.DUO && !(GAME.net() && GAME.net().both());
  const fresh = () => GAME.film.fresh(); // level 1, and nobody has walked here yet
  let have = false, on = false, walked = false;
  const due = () => !walked && alone() && (fresh() || !saw && !onTheWay); // does the film come after the click on start?
  // Is there a film? Look at the first bytes only; load the rest at once if it is about to be needed.
  { const c = new AbortController(); fetch(name(hero()), { signal: c.signal }).then(r => { have = isFilm(r); c.abort(); if (!have) return; again.hidden = !saw; const ready = () => { if (go.disabled) return setTimeout(ready, 200); if (!GAME.film) { have = false; again.hidden = true; return; } if (due() && !web) load(hero()); }; ready(); }).catch(() => {}); }

  function show(then) { // then(whole): called while the film's last picture still covers the screen
    on = true; const box = document.createElement('div'), v = document.createElement('video'), note = document.createElement('p'); box.id = 'film'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'The opening film'); v.playsInline = true; note.setAttribute('role', 'status'); box.append(v, note); document.body.append(box);
    GAME.hold = true; window.FILM_ON = true; if (window.MENU_SONG) MENU_SONG.level(); // the game rests and the menu song is silent while the film plays
    const CLICK = thumb ? 'Tap' : 'Click'; let asked = -1e9, over = false, wait = 0;
    const tell = (t, ms) => { note.textContent = t; note.classList.add('on'); clearTimeout(wait); if (ms) wait = setTimeout(() => note.classList.remove('on'), ms); };
    const end = whole => { if (over) return; over = true; clearInterval(tick); clearTimeout(wait); note.remove(); v.pause(); removeEventListener('keydown', skip, true); removeEventListener('pointerdown', skip, true); removeEventListener('click', click, true); document.removeEventListener('visibilitychange', sleep);
      GAME.hold = false; window.FILM_ON = false; then(whole); if (window.MENU_SONG) MENU_SONG.level(); GAME.film.go();
      setTimeout(() => { box.classList.add('end'); on = false; setTimeout(() => { v.removeAttribute('src'); v.load(); box.remove(); }, 1000); }, whole ? 400 : 60); };
    // The first key or click only asks, so that nobody loses the film by accident.
    const skip = e => { if (/^(Shift|Control|Alt|Meta|Tab|Audio|F\d)/.test(e.key || '')) return; e.preventDefault(); e.stopPropagation(); if (e.repeat) return; if (v.src && v.paused && !v.ended) { if (e.type === 'keydown') resume(); return; } // a stopped film goes on; for a finger or the mouse the click below does it, because phones allow it only there
      if (performance.now() - asked < 3500) { end(false); return; } asked = performance.now(); tell(e.type === 'keydown' ? 'Press again to skip the film' : e.pointerType === 'mouse' ? 'Click again to skip the film' : 'Tap again to skip the film', 3500); };
    const resume = () => { v.play().catch(() => tell(CLICK + ' to start the film')); }, click = e => { if (over) return; e.preventDefault(); e.stopPropagation(); if (v.src && v.paused && !v.ended) resume(); };
    const sleep = () => { if (document.hidden) v.pause(); else if (!over && v.src) v.play().catch(() => {}); };
    const tick = setInterval(() => { if (!v.src && performance.now() - asked > 3500) tell(`The film is loading, ${Math.round(part * 100)} %`); }, 300);
    addEventListener('keydown', skip, true); addEventListener('pointerdown', skip, true); addEventListener('click', click, true); document.addEventListener('visibilitychange', sleep);
    v.volume = Math.min(1, $('vol').value / 70); v.addEventListener('ended', () => end(true)); v.addEventListener('error', () => { if (v.src) end(false); });
    v.addEventListener('waiting', () => { if (performance.now() - asked > 3500) tell('The film is loading'); }); v.addEventListener('playing', () => { if (note.textContent !== 'The film is loading') return; note.classList.remove('on'); if (thumb && innerHeight > innerWidth && v.currentTime < 3) tell('Turn your phone for a bigger picture', 4000); });
    if (web) { v.src = name(hero()); tell('The film is loading'); resume(); return; }
    load(hero()).then(url => { if (over) return; if (!url) { end(false); return; } note.classList.remove('on'); v.src = url; resume(); });
  }

  function walkIn(how) { const first = fresh(); walked = true; seen(); GAME.film.lock(); menu.hidden = true; // the mouse is caught now, by this click; the menu song hears the menu close and fades
    show(whole => { GAME.begin(how); if (whole && first) GAME.film.clear(); if (first) setTimeout(() => GAME.film.say('Find her.'), whole ? 1600 : 2600); }); }
  go.addEventListener('click', e => { if (on) { e.stopImmediatePropagation(); return; } if (!have || !GAME.film || !due()) { walked = true; return; } e.preventDefault(); e.stopImmediatePropagation(); walkIn({ pointerType: e.pointerType }); }, true);
  again.addEventListener('click', e => { if (on || go.disabled) return; if (fresh() && due()) walkIn({ pointerType: e.pointerType }); else show(() => {}); });

  // Start like a new player: the page loads again with an empty set of saves (names beginning with the-stag-below-new-). Another button leads back.
  const ses = (k, v) => { try { if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) {} }, NEW = 'the-stag-below-new';
  ses(NEW + '-first', null);
  const turn = start => { if (on || go.disabled) return; GAME.film.leave(); try { for (const k of Object.keys(localStorage)) if (k.startsWith(NEW + '-')) localStorage.removeItem(k); } catch (e) {} ses(NEW, start ? 1 : null); if (start) ses(NEW + '-first', 1); location.reload(); };
  const b = document.createElement('button'); let trial = false; try { trial = !!sessionStorage.getItem(NEW) && !window.DUO; } catch (e) {}
  b.id = 'film-new'; b.textContent = trial ? 'Back to my saved game' : 'Start like a new player'; b.addEventListener('click', () => turn(!trial)); if (trial) go.parentNode.append(b); else $('t-lev').parentNode.append(b);
}
