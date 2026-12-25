// tale.js: one thing to keep in every level, the pages of the journal, and the knocking. The words themselves are in tale-text.js.
// Where each one lies: x, z, and a height just above the floor there (or the exact height of the thing itself).
const KEEP_AT = { 1: { mark: 1 }, 2: { x: -49, z: -3.4, near: -2, stand: 1 }, 3: { x: 47.4, z: 31.4, near: 3, stand: 1 }, 4: { x: -26, z: -58.15, top: 1.2 }, 5: { x: 0, z: -88.6, near: -10.2, stand: 1 }, 7: { x: 15.3, z: 6.7, f: .42 } }[LV.n];
if (LV.n === 1) { // on the outside of the hollow oak: five old cuts and a nail
  const a = 8 / 10 * 6.283 + .31, c = Math.cos(a), s = Math.sin(a), X = SPOTS.oak[0], Z = SPOTS.oak[1], y = groundH(X + c * 3.4, Z + s * 3.4) + 1.5, at = (r, side, up) => [X + c * r - s * side, y + up, Z + s * r + c * side], lean = .136; Object.assign(KEEP_AT, { c, s, y, at });
  for (const [k, o] of [.32, .2, .08, -.16, -.28].entries()) beam(B('skin'), at(2.80 - Math.abs(o) * .16 - .15 * lean, o, .17 + (k % 2) * .02), at(2.80 - Math.abs(o) * .16 + .15 * lean, o + .02, -.15), .012, .026, 4, { sky: 1, tint: [.74, .58, .36] });
  beam(B('rock'), at(2.78, 0, -.34), at(2.95, 0, -.33), .018, .026, 5, { sky: 1, tint: [.5, .42, .4] });
} else if (KEEP_AT && KEEP_AT.stand) { // a low stone, so that it does not lie on the ground
  const k = KEEP_AT, f = underTemple(k.x, k.z, k.near) ? LV.floor(k.x, k.z, k.near) : groundH(k.x, k.z); k.f = f; beam(B('carved'), [k.x, f - .4, k.z], [k.x, f + .5, k.z], .42, .34, 6, { sky: f < groundH(k.x, k.z) - 2 ? 0 : 1, k: 1.3 }); posts.push({ x: k.x, z: k.z, r: .36, y0: f - .5, y1: f + .5, hid: 1 });
}
function makeTale(C) {
  const { P, scene, snd } = C, L = LV.n, $ = id => document.getElementById(id), kept = new Set(), pages = new Set(), seen = new Set(), NAMES = { 1: 'The Stag Below', 2: 'The Blue Hollow', 3: 'The Green Below', 4: 'The Ashen Star', 5: 'The Drowned Cathedral', 6: 'The House of Memories', 7: 'The Black Mass' }; let max = L;
  const words = (t, n) => t.replaceAll('{her}', TALE.her).replace(/\{k\|([^|}]*)\|([^}]*)\}/g, (_, a, b) => kept.has(n) ? a : b), page = n => words(TALE.pages[n], n);
  const save = () => { try { localStorage.setItem(C.key + 'tale', JSON.stringify(state())); } catch (e) {} }, state = () => ({ kept: [...kept], pages: [...pages], seen: [...seen], max });
  const load = (d, first) => { if (!d || typeof d !== 'object') return; for (const [k, s] of [['kept', kept], ['pages', pages]]) if (Array.isArray(d[k])) d[k].forEach(n => TALE.keep[n] && s.add(+n)); if (first && Array.isArray(d.seen)) d.seen.forEach(n => seen.add(String(n))); max = Math.min(7, Math.max(max, +d.max || 1)); };
  { let own = null; try { own = JSON.parse(localStorage.getItem(C.key + 'tale')); } catch (e) {} load(own, true); load(C.bag, !own); /* what was seen: only from its own place, or a level started over would be told that everything was seen already */ // levels that were finished before there was a journal
    for (const n in TALE.pages) try { const s = JSON.parse(localStorage.getItem(C.key + n)); if (s) max = Math.max(max, +n); if (s && s.done || C.gifts[n]) pages.add(+n); } catch (e) {} save(); }

  /* ---------- the thing itself ---------- */
  const K = KEEP_AT, it = K && (K.mark ? K.at(2.92, 0, -.5) : [K.x, K.top ? LV.floor(-26, -53) + K.top + .3 : K.f + .8, K.z]), spr = (m, k, o) => { const s = new THREE.Sprite(m); s.scale.set(k, k, 1); s.renderOrder = o; s.visible = false; if (it) s.position.set(...it); scene.add(s); return s; };
  const thing = spr(new THREE.SpriteMaterial({ map: ICON[TALE.keep[L][1]], alphaTest: .5 }), .42, 5), shine = spr(C.puffMat(0xcfe0ff, .3, 1), 1, 6), sight = spr(new THREE.SpriteMaterial({ map: TEX.puff, color: 0xcfe0ff, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending }), 1, 9);
  // In level 4 it lies there again each time you come, and with it the room behind the glass wakes again: g4, sh, pn (star.js, mirror.js).
  const again4 = L === 4; let took = false; const lies = 'lies' + L, there = () => !kept.has(L) || seen.has(lies) || again4 && !took; // lies: the level was started over; what you kept stays yours, and can be found again
  if (again4) { ['g4', 'sh', 'pn'].forEach(k => seen.delete(k)); save(); }
  const restart = keys => { keys.forEach(k => seen.delete(k)); if (kept.has(L) && it) seen.add(lies); save(); };
  function take(quiet, who) { if (quiet ? kept.has(L) : !there()) return; if (!quiet) { took = true; seen.delete(lies); } nextCall = Math.max(nextCall, 60); kept.add(L); save(); if (quiet) return; const k = TALE.keep[L]; snd.keep(); if (!who) C.kept(); C.say(k[0]); C.toast(who ? `${who} found: ${k[0]}` : k[0], k[1]); C.toast(k[2]); C.toast(TALE.ui.stays); }
  const uses = []; if (it) uses.push({ x: it[0], y: it[1], z: it[2], r: 2.1, on: there, verb: () => 'Take it', act: () => C.emit('k') });
  let knocked = -99; if (K && K.mark) { const m = K.at(2.9, 0, 0); uses.push({ x: m[0], y: m[1], z: m[2], r: 2.2, on: () => !there() && T0 - knocked > 6.5, verb: () => TALE.ui.knock, act() { knocked = T0; snd.knock(3, 'wood', .7); setTimeout(() => snd.knock(2, 'under', 1), 3300); } }); }

  /* ---------- the page ---------- */
  const show = (n, then) => sheet(page(n), then);
  function sheet(text, then) {
    const R = $('page'), p = $('page-text'), b = $('page-go'); let done = false, t0 = 0; p.textContent = ''; p.style.fontSize = text.length > 330 ? 'clamp(17px,min(2.4vw,3.7vh),25px)' : ''; text.split(' ').forEach((w, i) => { const s = document.createElement('span'); s.textContent = w + ' '; s.style.animationDelay = `${.5 + i * .15}s`; p.append(s); }); R.classList.remove('all'); R.hidden = false; snd.start(); snd.hush(false); snd.paper(); snd.box(.5); t0 = performance.now();
    const go = () => { if (done) return; if (!R.classList.contains('all') && performance.now() - t0 < 600 + p.childNodes.length * 150) { R.classList.add('all'); return; } done = true; R.hidden = true; R.onclick = null; snd.paper(); then(); }; R.onclick = go; b.focus(); // the first press shows the whole page, the second turns it
  }
  // Is there a page to read before the magic map? Only the first time.
  const ending = then => { if (pages.has(L)) { then(); return; } pages.add(L); save(); show(L, then); };

  /* ---------- sounds that come and go ---------- */
  let T0 = 0, tuneT = 2, humT = 40, calm = 0, nextCall = 45, lastCall = 0, knockT = 6, told = false, hums = 0; const line = $('line');
  // Calls from far away (call.wav): once at one place in each level, later very seldom, from a direction you are not looking in.
  const CALL_AT = { 1: LV.n === 1 && SPOTS.well, 2: [-33, 33], 3: [-25, 17], 4: [48, 58], 5: [0, -21] }[L];
  function calling(dt) {
    nextCall -= dt; calm = C.quiet() && (!it || kept.has(L) || Math.hypot(P.x - it[0], P.z - it[2]) > 36) ? calm + dt : 0; if (nextCall > 0 || calm < 4) return; const k = 'final' + L, first = !seen.has(k), said = [1, 2, 3, 4, 5].filter(n => n <= L && n !== lastCall), n = first ? L : said[Math.random() * said.length | 0] || 1; if (first ? !CALL_AT || Math.hypot(P.x - CALL_AT[0], P.z - CALL_AT[1]) > (L === 5 ? 13 : 8) : false) return;
    if (!snd.call(P.yaw + Math.PI + (Math.random() < .5 ? -1 : 1) * (.5 + Math.random() * .7), first ? 1 : .55 + Math.random() * .3, n)) { nextCall = 5; return; } lastCall = n; nextCall = 540 + Math.random() * 420; humT = Math.max(humT, 25); if (first) { seen.add(k); save(); if (L === 1) C.answer('p1', 7.6); } // the hero answers her
  }
  function whisper(w = TALE.whisper[L], g) { if (w !== TALE.whisper[L] || !snd.said(L)) snd.whisper(w[1], g); line.textContent = w[0]; line.classList.add('on'); setTimeout(() => line.classList.remove('on'), 4200); }
  return {
    speak: whisper, sheet, uses, kept, took: () => took, restart, pages, page, ending, state, max: () => max, name: n => NAMES[n], seen: k => seen.has(k), again: (...k) => { k.forEach(q => seen.delete(q)); save(); }, once: k => { if (seen.has(k)) return false; seen.add(k); save(); return true; },
    event(id, quiet, who) { if (id === 'k') take(quiet, who); },
    opened() { setTimeout(() => snd.knock(2, 'under', 1.1), 2600); },
    step(dt, T, play) {
      T0 = T; const on = !!it && there(), d = it ? Math.hypot(P.x - it[0], P.z - it[2], P.y + 1 - it[1]) : 99; thing.visible = on && d < 26; shine.visible = on && d < 30; sight.visible = on && C.sight() && d < 48; if (on) { const b = Math.sin(T * 1.5); thing.position.y = it[1] + (K.mark ? 0 : b * .03); const k = .95 + b * .12; shine.scale.set(k, k, 1); if (sight.visible) { const q = 1 + d * .05; sight.scale.set(q, q, 1); } }
      if (!play) return;
      if (on && !K.mark && (tuneT -= dt) < 0 && d < 15) { tuneT = 8.5; snd.box(clamp(1.15 - d / 15)); if (LV.n > 1) C.tip('tune', TALE.ui.near, 0); }
      if (on && K.mark && (knockT -= dt) < 0 && d < 34) { knockT = 13; snd.knock(3, 'wood', .5 * clamp(1.2 - d / 34)); setTimeout(() => snd.knock(2, 'under', clamp(1.3 - d / 34)), 2700); }
      if (K && K.mark && d < 3.2) C.tip('mark', TALE.ui.mark, 0);
      calling(dt); const pet = C.pet(); if (pet && (humT -= dt) < 0) { humT = 55 + Math.random() * 50; if (hums++ % 3 === 1) { const t = snd.hum(.9, 4 + Math.random() * 3 | 0); C.odd(t); humT += 30; } else snd.hum(.9); } // sometimes it breaks off
      const g = C.portal(); if (g && !told && L !== 7 && Math.hypot(P.x - g.x, P.z - g.z) < 9 && Math.abs(P.y - g.y) < 5) { told = true; whisper(); }
    },
    bar(el, pic) { const out = []; for (let n = 1; n <= max; n++) { if (kept.has(n)) { const i = pic(TALE.keep[n][1], 'x'); i.title = TALE.keep[n][0]; out.push(i); } else out.push(el('i')); } return out; },
    journal(b, el, pic, travel) {
      b.append(el('h2', 'first', TALE.ui.journal)); const g = el('div', 'keeps'); for (const n of [...kept].sort()) { const d = el('div'), t = el('div'), k = TALE.keep[n]; t.append(el('h3', '', k[0]), el('p', '', k[2])); d.append(pic(k[1]), t); g.append(d); } b.append(kept.size ? g : el('p', 'note', TALE.ui.none));
      for (let n = 1; n <= max; n++) if (!kept.has(n)) { const r = el('div', 'missing'); r.append(el('span', '', TALE.ui.missing.replace('{level}', NAMES[n]))); if (n !== L && travel) { const q = el('button', '', TALE.ui.back); q.onclick = () => travel(n); r.append(q); } b.append(r); }
      if (L < max && travel) { const q = el('button', '', `Return to level ${max}`); q.onclick = () => travel(max); const r = el('div', 'missing'); r.append(el('span', '', `You have been as far as ${NAMES[max]}.`), q); b.append(r); }
      for (const n of [...pages].sort()) { b.append(el('h2', '', NAMES[n]), el('p', 'hand', page(n))); }
    }
  };
}
