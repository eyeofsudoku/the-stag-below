// takes.js: recordings for weather, fire, the bell and the voices of small creatures (see README). Each level loads only what it needs.
// Until a file is there, or if it does not load, the older sound made in the browser plays instead.
const TAKES = { // which levels, and for a loop its length in seconds (each file has .2 s more at both ends)
  wind: { in: [1, 2, 3, 4, 5, 6], loop: 28.5 }, rain: { in: [2, 3, 4], loop: 18.5795 }, fire: { in: [4, 6], loop: 18.5795 },
  thunder: { in: [4] }, scream: { in: [4, 5] }, laugh: { in: [2, 3, 4] }, dying: { in: [2, 3, 4] }, crying: { in: [2] }, bell: { in: [5] },
  mark: { in: [4] }, opening: { in: [1, 2, 3, 4, 5, 6, 7] }, refill: { in: [2, 3, 4, 5, 6] }, bite: { in: [2, 3, 4] }, singe: { in: [2, 3, 4, 5, 6] }, knock: { in: [1, 2, 3, 4, 5, 6, 7] }, crawl: { in: [2], loop: 8.2 }
};
// q: { A, dry, wet, bed, level, fresh }
function makeTakes(q) {
  const { A } = q, T = { old: false }, buf = {}, beds = {}, last = {}, R = (a, b) => a + Math.random() * (b - a);
  T.load = async k => { if (buf[k]) return; try { const r = await fetch('take-' + k + '.mp3' + q.fresh); if (r.ok) buf[k] = await A.decodeAudioData(await r.arrayBuffer()); } catch (e) {} };
  for (const k in TAKES) if (TAKES[k].in.includes(q.level)) T.load(k);
  T.has = k => !T.old && !!buf[k];
  // from, len: a part of the recording. rise: seconds until it is fully there. top: the highest pitch let through.
  T.play = (k, o = {}) => {
    if (!T.has(k)) return false; const t = A.currentTime + (o.late || 0) + .01, s = A.createBufferSource(), lp = A.createBiquadFilter(), e = A.createGain(), pan = A.createStereoPanner ? A.createStereoPanner() : A.createGain(), d = A.createGain(), w = A.createGain(), rate = o.rate || 1, from = o.from || 0, len = o.len || buf[k].duration - from, end = t + len / rate;
    s.buffer = buf[k]; s.playbackRate.value = rate; lp.type = 'lowpass'; lp.Q.value = .5; lp.frequency.value = o.top || 14000; e.gain.setValueAtTime(o.rise ? 0 : 1, t); if (o.rise) e.gain.linearRampToValueAtTime(1, t + o.rise); if (o.len) { e.gain.setValueAtTime(1, end - .06); e.gain.linearRampToValueAtTime(0, end); }
    if (pan.pan) pan.pan.value = o.pan || 0; d.gain.value = o.g ?? 1; w.gain.value = o.room ?? .3; s.connect(lp).connect(e).connect(pan); pan.connect(d).connect(q.dry); pan.connect(w).connect(q.wet); s.start(t, from, len); s.onended = () => { d.disconnect(); setTimeout(() => w.disconnect(), 100); }; return true;
  };
  // Not again before gap seconds are over.
  T.rest = (k, gap) => { if (A.currentTime < (last[k] ?? -99) + gap) return true; last[k] = A.currentTime; return false; };
  // A sound that lasts. Answers true when the recording is the one to be heard, so that the older one can be silent.
  T.bed = (k, g, tc = .3, pan = 0, top = 0) => {
    let b = beds[k]; if (!b) { if (!buf[k]) return false; const s = A.createBufferSource(), lp = A.createBiquadFilter(), p = A.createStereoPanner ? A.createStereoPanner() : A.createGain(), e = A.createGain(); s.buffer = buf[k]; s.loop = true; s.loopStart = .2; s.loopEnd = .2 + TAKES[k].loop; lp.type = 'lowpass'; lp.frequency.value = 15000; e.gain.value = 0; s.connect(lp).connect(p).connect(e).connect(q.bed); s.start(0, .2 + Math.random() * (TAKES[k].loop - .5)); b = beds[k] = { e, p, lp }; }
    const t = A.currentTime; b.e.gain.setTargetAtTime(T.old ? 0 : g, t, tc); if (b.p.pan) b.p.pan.setTargetAtTime(pan, t, .1); if (top) b.lp.frequency.setTargetAtTime(top, t, .3); b.at = t; return !T.old;
  };
  // A fire that nobody has asked for in the last 1.5 seconds has gone out.
  T.tick = () => { const b = beds.fire; if (b && A.currentTime - b.at > 1.5) b.e.gain.setTargetAtTime(0, A.currentTime, .4); };
  T.R = R; T.buf = buf; return T;
}
