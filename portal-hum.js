// Level 6: once the portal is open, somebody hums, and what they hum goes on from the old piano's tune. After the first time an arpeggio joins, then a groove, then
// everything; from there it goes round without end. It swells and clears with every step towards the portal; in the house above it comes faintly through the floor, outside hardly at all.
// Without the file the level sounds as it did.
function makePortalHum(C, file = 'portal-hum.mp3', back = 21.3621, end = 94.0841) {
  const { P, snd } = C, TOP = 1.15; let A = null, bus = null, low = null, buf = null, asked = false, src = null, from = -1, hush = 0, was = { v: -1, f: -1 };
  const get = () => { const f = file; fetch(f + FRESH).then(r => { if (!r.ok) throw Error(f); return r.arrayBuffer(); }).then(a => A.decodeAudioData(a)).then(b => { if (f === file) buf = b; }).catch(() => {}); };
  function start(at) { const s = A.createBufferSource(), e = A.createGain(); s.buffer = buf; s.loop = true; s.loopStart = back; s.loopEnd = end; s.connect(e).connect(bus); s.start(at); src = { s, e }; }
  if (snd.heart) { const beat = snd.heart; snd.heart = (dt, near) => { if (!(src && snd.music())) beat(dt, near); }; } // the portal's heartbeat has a speed of its own: while the music plays, the groove is its heart
  return {
    playing: () => !!src, level: () => bus ? bus.gain.value : 0, cut: () => low ? low.frequency.value : 0,
    quiet(s) { hush = Math.max(hush, s); }, // Lark is speaking
    change(f, a, b) { if (src) { const { s, e } = src, t = A.currentTime; e.gain.setTargetAtTime(0, t, .25); s.stop(t + 1.5); src = null; } file = f; back = a; end = b; buf = null; from = 0; if (A) get(); },
    step(dt, on, soon) { // soon: the fight is won, the portal may open at any moment
      const gate = C.portal(), q = (gate || soon) && snd.ctx && snd.ctx(); if (!q) return; hush = Math.max(0, hush - dt);
      if (!A) { A = q.A; low = A.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 6000; bus = A.createGain(); bus.gain.value = 0; bus.connect(low).connect(q.dry); }
      if (!asked) { asked = true; get(); if (gate) from = 0; } // it lets the sound of the opening portal ring out first; who comes back to an open portal hears it at once
      if (!gate) return; if (from < 0) from = A.currentTime + 4; if (!buf) return; LV.noTune = true;
      if (!src && A.currentTime >= from) start(A.currentTime + .05); if (!src) return;
      const below = P.y < 4 && P.z < 30, d = Math.hypot(P.x - gate.x, P.z - gate.z), k = clamp(1 - (d - 4) / 38), inside = P.z < 39.2;
      const v = !on || !snd.music() ? 0 : TOP * (below ? Math.pow(.19, 1 - k) : inside ? .15 : .06) * (hush ? .35 : 1), f = below ? 1200 * Math.pow(7.5, k) : inside ? 900 : 500, t = A.currentTime;
      if (Math.abs(v - was.v) > .01) { bus.gain.cancelScheduledValues(t); bus.gain.setTargetAtTime(v, t, was.v <= 0 && v ? 1.4 : .5); was.v = v; }
      if (Math.abs(f - was.f) > 40) { low.frequency.cancelScheduledValues(t); low.frequency.setTargetAtTime(f, t, .4); was.f = f; }
    }
  };
}
