// Level 2 once Lark has been taken and the spiders are loose: the old notes are over. Torn electricity, sirens, brass and choir, wilder with every hidden item and
// wildest at the open portal. The layers all keep the same beat but differ in length, so that together they hardly ever repeat. Without the files the level sounds as before.
function makeTakenMusic(C) {
  const { P, snd } = C, PAD = .25, U = .6, BEATS = { taken0: 40, taken1: 32, taken2: 48, taken3: 64, taken4: 48, taken5: 32, wild: 64 }, LAYERS = ['taken0', 'taken1', 'taken2', 'taken3', 'taken4', 'taken5'], SHOTS = ['sting0', 'sting1', 'sting2', 'rise'], RISE = 3.6;
  let A = null, bus = null, loops = null, wild = null, t0 = 0, asked = false, askedWild = false, from = null, had = null, was = {}; const buf = {};
  const get = ks => ks.forEach(k => fetch((k.startsWith('taken') ? k : 'taken-' + k) + '.mp3' + FRESH).then(r => { if (!r.ok) throw Error(k); return r.arrayBuffer(); }).then(a => A.decodeAudioData(a)).then(b => { buf[k] = b; }).catch(() => {}));
  const on = () => C.ev.has('hall'), ready = ks => ks.every(k => buf[k]);
  function play(k, at, g) { const s = A.createBufferSource(), e = A.createGain(); s.buffer = buf[k]; if (BEATS[k]) { s.loop = true; s.loopStart = PAD; s.loopEnd = PAD + BEATS[k] * U; } e.gain.value = g; s.connect(e).connect(bus); s.start(at, BEATS[k] ? PAD : 0); return { s, e }; }
  // how far it has come, 0 to 1: from what you carried when she was taken to what the portal asks for
  function wildness() { const n = C.items(), a = Math.min(from || 0, n), end = a < C.need ? C.need : C.all; return end > a ? clamp((n - a) / (end - a)) : 1; }
  const set = (k, p, v, tc) => { if (Math.abs(v - (was[k] === undefined ? -1 : was[k])) < .01) return; was[k] = v; p.cancelScheduledValues(A.currentTime); p.setTargetAtTime(v, A.currentTime, tc); };
  if (snd.heart) { const beat = snd.heart; snd.heart = (dt, near) => { if (!(wild && snd.music())) beat(dt, near); }; } // the portal's own heartbeat has another speed
  return {
    from: () => on() && from !== null ? from : undefined, load(n, taken) { if (taken) { from = +n || 0; had = null; } }, wildness, state: () => wild ? 'wild' : loops ? 'layers' : 'none', level: k => k ? (was[k] || 0) : bus ? bus.gain.value : 0,
    step(play_, soon) { // soon: the scene is running
      const q = (on() || soon) && snd.ctx && snd.ctx(); if (!q) return; if (!A) { A = q.A; bus = A.createGain(); bus.gain.value = 0; bus.connect(q.dry); }
      if (!asked) { asked = true; get([...LAYERS, ...SHOTS]); } if (!on() || soon) return; const t = A.currentTime, n = C.items(), gate = C.portal(); if (from === null) { from = n; C.save(); } LV.noTune = true;
      const w = wildness(); if (!askedWild && (gate || w > .5)) { askedWild = true; get(['wild']); }
      if (!loops && !wild && !gate && ready(LAYERS)) { t0 = t + .1; loops = LAYERS.map(k => play(k, t0, 0)); LAYERS.forEach(k => { was[k] = 0; }); }
      if (gate && !wild && buf.wild) { // the portal: if it opens before your eyes, everything is sucked up first
        const live = loops && buf.rise, at = live ? t + .1 : t + .05; if (loops) { loops.forEach(l => { l.e.gain.cancelScheduledValues(t); l.e.gain.setTargetAtTime(0, t, live ? .5 : .3); l.s.stop(t + 4); }); loops = null; } if (live) play('rise', at, 1); wild = play('wild', live ? at + RISE : at, 1); }
      if (loops) { const x = .6 + 4.4 * w; LAYERS.forEach((k, i) => set(k, loops[i].e.gain, i ? smooth(clamp(x - i + 1)) : 1, 1.1));
        if (had !== null && n > had && buf.sting0) { const beat = t0 + Math.ceil((t + .25 - t0) / U) * U; play('sting' + Math.min(2, Math.floor(w * 2.99)), beat, 1); } } // an item: the brass answers on the next beat
      had = n; const d = gate ? Math.hypot(P.x - gate.x, P.z - gate.z) : 0; set('bus', bus.gain, !play_ || !snd.music() ? 0 : wild ? lerp(1, 1.12, clamp(1 - (d - 6) / 60)) : .8 + .2 * w, .6);
    }
  };
}
