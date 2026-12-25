// menu-song.js: the song of the menu. It stands by itself: index.html loads it, and it only watches the menu.
// Browsers allow sound only after a click or a key, so the menu first shows its title and asks for one.
// It plays until the player walks in, then fades. It does not come back when the game is paused.
// When the page loads again on the way (from one level to the next, or while two players connect) the menu opens at once,
// and the song begins as soon as the browser allows it. A refresh is no such way: it begins like a first visit.
let onTheWay = false; try { onTheWay = !sessionStorage.getItem('the-stag-below-new-first') && !!(sessionStorage.getItem('the-stag-below-walking') || sessionStorage.getItem('the-stag-below-duo')); sessionStorage.removeItem('the-stag-below-walking'); } catch (e) {}
{
  const $ = i => document.getElementById(i), menu = $('menu'), LOOP = [.5, 67.7], LEN = LOOP[1] - LOOP[0], WORDS = [[9.6,11.94,"Nox est longa","the night is long"],[12.0,14.34,"silva tacet","the forest is silent"],[14.4,16.74,"ventus dormit","the wind is asleep"],[16.8,19.14,"luna pallet","the moon is pale"],[19.2,21.54,"Nox est longa","the night is long"],[21.6,23.94,"silva tacet","the forest is silent"],[24.0,26.34,"ventus dormit","the wind is asleep"],[26.4,28.74,"luna pallet","the moon is pale"],[28.8,31.14,"No, no, no"],[31.2,33.54,"No, no, no"],[33.6,35.94,"No, no, no"],[36.0,38.34,"Amen"],[38.4,40.74,"Voca me","call me"],[40.8,43.14,"sub silvam","beneath the forest"],[43.2,45.54,"in noctem","into the night"],[45.6,47.94,"Amen"],[48.0,50.34,"No, no, no"],[50.4,52.74,"No, no, no"],[52.8,55.14,"No, no, no"],[55.2,57.54,"Amen"],[57.6,59.94,"Voca me","call me"],[60.0,62.34,"sub silvam","beneath the forest"],[62.4,64.74,"in noctem","into the night"],[64.8,67.14,"Amen"]];
  const css = document.createElement('style'); css.textContent = `
#sung{position:fixed;left:min(560px,44vw);right:0;bottom:9%;padding:0 18px;text-align:center;pointer-events:none;opacity:0;transition:opacity .25s;text-shadow:0 2px 0 #000,0 0 14px #000}#sung.on{opacity:1}
#sung b{display:block;font:400 clamp(24px,3.4vw,38px)/1.25 Metamorphous,Georgia,serif}#sung i{font-style:normal;font-size:clamp(17px,1.8vw,21px);color:#cfd2c0}
#menu.wait #panel>*:not(h1):not(#wake){display:none}#wake{font-size:21px;color:#cfd2c0;background:none;border:0;padding:0;text-align:left}#menu.wait{cursor:pointer}
@media(max-width:900px){#sung{left:0;bottom:0;padding:26px 14px 12px;background:linear-gradient(#0a100c00,#0a100cf2 45%)}}`; document.head.append(css);
  const box = document.createElement('div'), la = document.createElement('b'), en = document.createElement('i'); box.id = 'sung'; box.setAttribute('aria-hidden', 'true'); box.append(la, en); document.body.append(box);
  const wake = document.createElement('button'); wake.id = 'wake'; wake.textContent = document.documentElement.classList.contains('thumb') ? 'Tap to begin' : 'Click, or press any key'; if (!onTheWay) { $('title').after(wake); menu.classList.add('wait'); }
  const AC = window.AudioContext || window.webkitAudioContext, file = fetch('menu-song.mp3' + FRESH).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null);
  let A = null, out = null, t0 = 0, over = false, now = null;
  window.MENU_SONG = { caw: n => { round = n; caw(); }, level: () => level(.4), time: () => A && t0 && !over ? Math.max(0, A.currentTime - t0) : -1 }; // where the song is, for menu-scene.js; -1 while there is none
  const want = () => over || window.FILM_ON || document.hidden || $('tune').getAttribute('aria-pressed') === 'false' ? 0 : $('vol').value / 100;
  const level = s => { if (out) out.gain.setTargetAtTime(want(), A.currentTime, window.FILM_ON ? .12 : s); };
  let crow = null, round = 0; const RAVEN = [[19.28, .56], [19.98, .65], [21.41, .55]]; fetch('wild.mp3' + FRESH).then(r => r.ok ? r.arrayBuffer() : null).then(a => { crow = a; }).catch(() => {});
  const caw = async () => { try { if (crow && !crow.duration) crow = await A.decodeAudioData(crow); } catch (e) { crow = null; } if (!crow || over || !out) return; const s = A.createBufferSource(), g = A.createGain(), p = A.createStereoPanner(); s.buffer = crow; g.gain.value = .5; p.pan.value = round % 4 ? -.5 : .5; s.connect(g).connect(p).connect(out); s.start(0, ...RAVEN[(round / 2 | 0) % 3]); };
  const show = w => { if (w === now) return; now = w; if (w) { la.textContent = w[2]; en.textContent = w[3] || ''; } box.classList.toggle('on', !!w); };
  const tick = () => { if (over) { show(null); return; } const t = A.currentTime - t0 - (A.outputLatency || 0); show(t >= 0 && want() > 0 ? WORDS.find(w => t % LEN >= w[0] && t % LEN < w[1]) || null : null); requestAnimationFrame(tick); };
  const start = async () => {
    try { A = new AC(); A.resume(); const d = await file; if (!d || over) return; const buf = await A.decodeAudioData(d); if (over) return;
      const s = A.createBufferSource(); s.buffer = buf; s.loop = true; [s.loopStart, s.loopEnd] = LOOP; out = A.createGain(); out.gain.value = want(); s.connect(out).connect(A.destination); t0 = A.currentTime + .1; s.start(t0, LOOP[0]); tick(); } catch (e) {} // no song: the menu works as before
  };
  const open = e => { if (!menu.classList.contains('wait') || e.type === 'keydown' && /^(Shift|Control|Alt|Meta|Tab|Escape)/.test(e.key)) return; e.preventDefault(); e.stopPropagation(); menu.classList.remove('wait'); wake.remove(); $('go').focus({ preventScroll: true }); if (AC) start(); };
  addEventListener('click', open, true); addEventListener('keydown', open, true);
  // On the way: try at once; a browser that still wants a click gets the next one that is not the start itself.
  if (onTheWay && AC) { start(); const go = e => { if (over) return; if (!e.target.closest || !e.target.closest('#go')) A.resume(); }; addEventListener('click', go, true); addEventListener('keydown', go, true); }
  $('vol').addEventListener('input', () => level(.05)); document.addEventListener('visibilitychange', () => level(.2));
  new MutationObserver(() => level(.3)).observe($('tune'), { attributes: true, attributeFilter: ['aria-pressed'] });
  new MutationObserver((_, o) => { if (!menu.hidden) return; o.disconnect(); over = true; menu.classList.remove('wait'); wake.remove(); level(.9); if (A) setTimeout(() => A.close(), 6000); }).observe(menu, { attributes: true, attributeFilter: ['hidden'] });
}
