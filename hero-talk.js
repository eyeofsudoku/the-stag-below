// hero-talk.js: what the two heroes say in the levels (say1.mp3 and so on, one file for each level). Every moment happens once in a level.
// One moment, one voice: whoever sets it off speaks, and the other player hears it from where that hero stands. p1: w and r, where each piece begins and how long it is.
const SAY_AT = {p1: {w: [[0.15, 0.64], [1.04, 0.68], [1.97, 2.813]], r: [[5.033, 0.77], [6.053, 0.62], [6.923, 2.452]]}, p2: {w: [[0.15, 1.08], [1.48, 2.161]], r: [[3.891, 1.12], [5.261, 2.138]]}, p3: {w: [[7.649, 0.51], [8.409, 0.88], [9.539, 1.41], [11.199, 1.05]], r: [[12.499, 0.48], [13.229, 0.8], [14.279, 1.3], [15.829, 0.94]]}, p4: {w: [[0.15, 0.71], [1.11, 0.81], [2.17, 0.97], [3.39, 2.51], [6.15, 2.21]], r: [[8.61, 0.56], [9.42, 0.71], [10.38, 0.76], [11.39, 2.28], [13.92, 2.01]]}, p5: {w: [[17.019, 0.71], [17.979, 0.98], [19.209, 1.63]], r: [[21.089, 0.61], [21.949, 0.88], [23.079, 1.418]]}, p6: {w: [[0.15, 1.4], [1.8, 0.58], [2.63, 0.78]], r: [[3.66, 1.4], [5.31, 0.73], [6.29, 0.93]]}, p7: {w: [[0.15, 0.72], [1.12, 1.84], [3.21, 0.98]], r: [[4.44, 0.73], [5.42, 1.64], [7.31, 0.81]]}, p8: {w: [[8.37, 0.76], [9.38, 1.36], [10.99, 0.81], [12.05, 1.53]], r: [[13.83, 0.71], [14.79, 1.16], [16.2, 0.71], [17.16, 1.33]]}, p9: {w: [[0.15, 2.21], [2.61, 0.91], [3.77, 3.31]], r: [[7.33, 2.16], [9.74, 1.01], [11.0, 3.56]]}, p10a: {w: [[0.15, 2.01]], r: [[2.41, 1.76]]}, p10b: {w: [[4.42, 1.28]], r: [[5.95, 1.13]]}, p10c: {w: [[7.33, 0.93]], r: [[8.51, 0.83]]}, p10d: {w: [[9.59, 1.73]], r: [[11.57, 1.48]]}, p11a: {w: [[13.3, 1.06]], r: [[14.61, 0.95]]}, p11b: {w: [[15.81, 1.23]], r: [[17.29, 1.18]]}, p11c: {w: [[18.72, 1.18]], r: [[20.15, 1.08]]}, p11d: {w: [[21.48, 1.08]], r: [[22.81, 0.93]]}, p13a: {w: [[23.99, 0.51]], r: [[24.75, 0.53]]}, p13b: {w: [[25.53, 0.42]], r: [[26.2, 0.41]]}, p13c: {w: [[26.86, 0.38]], r: [[27.49, 0.42]]}, p13d: {w: [[28.16, 0.58]], r: [[28.99, 0.6]]}, p12: {w: [[29.84, 0.76], [30.85, 1.78]], r: [[32.88, 0.71], [33.84, 1.61]]}};
const SAY_GAP = { p1: [.7, .9], p2: [.45], p3: [.3, .45, .4], p5: [.5, .8], p6: [.3, .3], p7: [.6, .4], p8: [.3, .7, .15], p12: [.4] }; // the rest between one piece and the next
const SAY_FILM = { p4: [3.2, 6.6, 10.7, 18.15, 31.3], p9: [3.0, 10.9, 14.9] }; // spoken inside a scene: seconds of that scene
const SAY_SMALL = false; // the small sayings and sounds of sayall.mp3
const SAY_LOUD = { p3: 1.15, p4: 1.6, p9: 1.5 };
function makeHeroTalk(C) {
  const { P, ev, snd } = C, L = LV.n, mine = { p1: 1, p2: 4, p3: 4, p4: 2, p5: 4, p6: 5, p7: 6, p8: 6, p9: 7 }, common = k => /^p1[0-3]/.test(k), here = Object.keys(SAY_AT).filter(k => mine[k] === L), line = document.getElementById('line'); let buf = null, all = null, asked = false, calm = 20, lost = 0, dread = 0, near = 0, far_ = 0, hurt = 0, cryT = 0, wait = [], now = null;
  const get = (f, done) => fetch(f + FRESH).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(a => snd.ctx().A.decodeAudioData(a)).then(done).catch(e => console.warn('No recorded lines', e));
  function load() { if (asked || !snd.ctx()) return; asked = true; if (here.length) get(`say${L}.mp3`, b => { buf = b; }); if (SAY_SMALL) get('sayall.mp3', b => { all = b; }); }
  const said = k => ev.has(k + 'w') || ev.has(k + 'r');
  // far: spoken by the other player's hero, over there. A shout carries across the whole place, only thinner and from its side.
  function piece(k, hero, i, far) {
    const from = common(k) ? all : buf, c = from && snd.ctx(); if (!c) return 0; const { A } = c, [at, len] = SAY_AT[k][hero][i], s = A.createBufferSource(), lp = A.createBiquadFilter(), g = A.createGain(), p = A.createStereoPanner ? A.createStereoPanner() : A.createGain(), w = A.createGain(), m = far && C.mate();
    lp.type = 'lowpass'; lp.Q.value = .4; lp.frequency.value = 16000; const loud = SAY_LOUD[k] || 1; g.gain.value = .95 * loud; w.gain.value = .22;
    if (far) { const a = m ? m.x - P.x : 0, b = m ? m.z - P.z : 0, d = m ? Math.hypot(a, b) : 30; g.gain.value = Math.max(.34, 1 / (1 + d / 26)) * loud; w.gain.value = .3 + Math.min(.5, d / 90); lp.frequency.value = Math.max(2600, 12000 - d * 140); if (p.pan && d > .5) p.pan.value = (a * Math.cos(P.yaw) - b * Math.sin(P.yaw)) / d * .75 * Math.min(1, d / 3); }
    s.buffer = from; s.connect(lp).connect(g).connect(p); p.connect(c.dry); p.connect(w).connect(c.wet); s.start(A.currentTime + .02, at, len); snd.hushTune(len + 3); return len;
  }
  const words = t => { if (t) line.textContent = t; line.classList.toggle('on', !!t); };
  const start = (k, hero, far) => { calm = Math.max(calm, 25); if (!now) now = { k, hero, far, i: 0, t: 0, end: 0 }; };
  /* ---------- small things, each at most once in a level and never close together ---------- */
  // Alone the heroes talk to themselves (p10), with two they shout to each other (p11, p12). What happens -> what is said, and in which levels when alone.
  const ALONE = { lost: ['p10a', [2, 5]], keep: ['p10b', [2, 4, 6]], open: ['p10c', [1, 3, 5]], dread: ['p10d', [3, 7]] }, PAIR = { keep: 'p11a', item: 'p11b', wait: 'p11c', behind: 'p11d', call: 'p12' };
  function small(what, after = .9) {
    if (!SAY_SMALL || now || wait.length || calm > 0 && what !== 'behind') return; const m = C.mate(), a = ALONE[what], k = m ? PAIR[what] : a && a[1].includes(L) && a[0]; if (!k || said(k) || C.busy()) return;
    if (m && (what === 'keep' || what === 'item') && Math.hypot(m.x - P.x, m.z - P.z) < 14) return; wait.push({ k, t: after });
  }
  // Sounds without words: 0 and 1 pain, 2 fright, 3 straining. The other player hears them too.
  function cry(i, far) { if (!SAY_SMALL) return; const h = C.kind() === 1; if (far) { piece('p13' + 'abcd'[i], h ? 'w' : 'r', 0, true); return; } if (cryT > 0 || now) return; cryT = i < 2 ? 2.2 : 5; piece('p13' + 'abcd'[i], h ? 'r' : 'w', 0, false); C.send('cry' + i); }
  function around(dt) {
    const h = C.hurt(); if (h > hurt + .35) cry(Math.random() * 2 | 0); hurt = h; const m = C.mate();
    if (!m) { if ((lost += dt) > 200) { lost = 0; small('lost', 0); } if (C.dark() && (dread += dt) > 6) { dread = -300; small('dread', 0); } return; }
    const d = Math.hypot(m.x - P.x, m.z - P.z); near = d > 42 && d < 70 ? near + dt : 0; far_ = d > 75 ? far_ + dt : 0; if (near > 7) { near = -60; small('wait', 0); } if (far_ > 25) { far_ = -120; small('call', 0); }
    if (d < 30) for (const g of C.foes()) { const x = g.x - m.x, z = g.z - m.z, e = Math.hypot(x, z); if (e < 7 && e > .5 && Math.abs(g.y - m.y) < 3 && (-Math.sin(m.yaw) * x - Math.cos(m.yaw) * z) / e < -.35) { small('behind', 0); break; } }
  }
  return {
    said, small, cry, talking: () => !!now && !!now.rest, state: () => [!!buf, now && now.k + now.hero + now.i, wait.map(q => q.k)],
    // Something has just happened that this hero answers, some seconds later.
    moment(k, after = 0) { if (SAY_AT[k] && !said(k) && !wait.some(q => q.k === k)) { load(); wait.push({ k, t: after }); } },
    event(id, quiet, who) { const m = /^(p\d+[a-d]?)([wr])$/.exec(id); if (m && !quiet && SAY_AT[m[1]]) { load(); start(m[1], m[2], !!who); } },
    step(dt, play) {
      if (!play) return; load(); calm -= dt; cryT -= dt; around(dt);
      if (!now) { const i = wait.findIndex(q => (q.t -= dt) <= 0); const ok = i >= 0 && (common(wait[i].k) ? all : buf); if (i >= 0 && (ok || wait[i].t < -6)) { const q = wait.splice(i, 1)[0]; if (!said(q.k) && ok) C.emit(q.k + (C.kind() === 1 ? 'r' : 'w')); } }
      if (!now) return; const film = SAY_FILM[now.k], at = film ? C.film() : 0;
      if (film && at === null) { if (now.i || !C.coming()) { words(null); now = null; } return; } // the scene is over, or was skipped
      if ((now.t += dt) < now.end) return; const n = SAY_AT[now.k][now.hero].length;
      if (now.rest) { now.rest = 0; words(null); if (!film && now.i < n) { now.end = now.t + (SAY_GAP[now.k][now.i - 1] || .5); return; } }
      if (now.i >= n) { now = null; return; } if (film) { if (at < film[now.i]) return; if (at > film[now.i] + 1) { now.i++; return; } }
      const len = piece(now.k, now.hero, now.i, now.far) || 1.5; words((C.mate() ? C.name(now.hero) + ': ' : '') + (TALE.hero[now.k][now.hero] || TALE.hero[now.k])[now.i]); now.i++; now.rest = 1; now.end = now.t + len + .15;
    }
  };
}
