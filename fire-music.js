// The music of the burning star (level 4): a soft part that gets one more layer with every fire, and, when the fifth is lit,
// a breath, a moment of nothing and the wild part, which repeats until you leave. All loops share speed and key and only change in loudness.
// near(): is a fireball's impact so fresh that the music should make room? If the files are missing, the old melodies of game.js play as before.
function makeFireMusic(C, count, near) {
  const { snd } = C, PAD = .25, BLOW = 3.4, SOFT = 20, WILD = 40, G = { soft: .95, change: .7, wild: .8 }, DELAY = .4; // the breath waits .4 s, so that the blow falls when the last line closes
  const FILES = { s0: 'fire-soft0', s1: 'fire-soft1', s2: 'fire-soft2', s3: 'fire-soft3', s4: 'fire-soft4', change: 'fire-change', wild: 'fire-wild' }, buf = {}; let asked = 0, A = null, bus = null, low = null, soft = null, wild = null, last = null, burst = false, was = { bus: -1, low: -1, n: -1 };
  const get = ks => Promise.all(ks.map(k => fetch(FILES[k] + '.mp3' + FRESH).then(r => { if (!r.ok) throw Error(k); return r.arrayBuffer(); }).then(a => A.decodeAudioData(a)).then(b => { buf[k] = b; }))).catch(() => {});
  const ready = (...ks) => ks.every(k => buf[k]), SOFTS = ['s0', 's1', 's2', 's3', 's4'];
  function play(k, at, len, g) { const s = A.createBufferSource(), e = A.createGain(); s.buffer = buf[k]; if (len) { s.loop = true; s.loopStart = PAD; s.loopEnd = PAD + len; } e.gain.value = g; s.connect(e).connect(bus); s.start(at, len ? PAD : 0); return { s, e }; }
  const drop = (l, tc, after) => { const t = A.currentTime; l.e.gain.cancelScheduledValues(t); l.e.gain.setTargetAtTime(0, t, tc); l.s.stop(t + after); };
  const startWild = (at, g) => { wild = play('wild', at, WILD, g); if (soft) { soft.forEach(l => drop(l, .5, 3)); soft = null; } };
  return {
    has: () => !!wild || burst || ready('change', 'wild'), state: () => wild ? burst ? 'change' : 'wild' : soft ? 'soft' + Math.min(4, count()) : 'none', level: () => bus ? bus.gain.value : 0,
    // The fifth fire has just been lit, before your eyes.
    whole() { if (!A || wild || !ready('change', 'wild')) return; const t = A.currentTime + DELAY; startWild(t + BLOW, G.wild); last = play('change', t, 0, G.change); burst = true; last.s.onended = () => { burst = false; }; },
    step(on) {
      const q = snd.ctx && snd.ctx(); if (!q) return; const n = count();
      if (!A) { A = q.A; low = A.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 18000; bus = A.createGain(); bus.gain.value = 0; bus.connect(low).connect(q.dry); }
      if (!(asked & 1) && n < 5) { asked |= 1; get(SOFTS); } if (!(asked & 2) && n > 1) { asked |= 2; get(['change', 'wild']); }
      const t = A.currentTime, mine = n < 5 ? ready(...SOFTS) : ready('wild'); if (mine) LV.noTune = true; else if (!soft && !wild) { LV.noTune = false; return; }
      if (n < 5 && !soft && !wild) { soft = SOFTS.map(k => play(k, t + .1, SOFT, 0)); was.n = -1; }
      if (n === 5 && !wild && mine) startWild(t + .1, G.wild); // you came back to a star that burns already
      if (soft && was.n !== n) { was.n = n; soft.forEach((l, i) => l.e.gain.setTargetAtTime(i <= n ? G.soft : 0, t, 1.2)); }
      const i = C.inside(), v = !on || !snd.music() ? 0 : (1 - .5 * i) * (near() ? .45 : 1), f = 18000 * Math.pow(600 / 18000, i);
      if (Math.abs(v - was.bus) > .01) { bus.gain.cancelScheduledValues(t); bus.gain.setTargetAtTime(v, t, v < was.bus && near() ? .03 : .5); was.bus = v; }
      if (Math.abs(f - was.low) > 40) { low.frequency.cancelScheduledValues(t); low.frequency.setTargetAtTime(f, t, .25); was.low = f; }
    }
  };
}
