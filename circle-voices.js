// circle-voices.js: recorded voices for the nine around the hole, and the sounds of a hit, a fall and the breaking lid. All in circle.mp3 (made with ElevenLabs).
// Three groups of three sing in loops; a group gets thinner with every one who falls. Until the file is there, or if it does not come, ring.js sings by itself.
function makeCircleVoices(X, c, F) {
  const AT = { low: [0.25, 31.0579], mid: [31.9079, 30.0], high: [62.5079, 29.146], last: [92.2539, 30.0], lid: [122.6039, 6.6], zap: [129.3539, 0.46], fall: [129.9639, 0.86] }; // where each piece begins, and how long it is, in seconds
  const GROUP = [2, 0, 2, 0, 1, 1, 2, 0, 1], NAME = ['low', 'mid', 'high'], THIN = [0, .52, .78, 1]; // who sings in which group
  const gain = (v, ...to) => { const g = X.createGain(); g.gain.value = v; to.forEach(t => g.connect(t)); return g; }, out = (dry, wet) => { const k = X.createDynamicsCompressor(); k.threshold.value = -14; k.knee.value = 8; k.ratio.value = 8; k.attack.value = .004; k.release.value = .22; k.connect(gain(dry, c.dry)); k.connect(gain(wet, c.wet)); return k; };
  const choir = gain(0, out(.62, .16)), hits = out(.62, .2); let buf = null, L = null, solo = null, lidDone = false;
  const loop = (name, pan, rate = 1) => { const s = X.createBufferSource(), e = gain(0), p = X.createStereoPanner(), [a, d] = AT[name]; s.buffer = buf; s.loop = true; s.loopStart = a; s.loopEnd = a + d; s.playbackRate.value = rate; p.pan.value = pan; s.connect(e).connect(p).connect(choir); s.start(X.currentTime + .02, a); return { s, e, rate }; };
  fetch('circle.mp3' + FRESH).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(a => X.decodeAudioData(a)).then(b => { buf = b; L = NAME.map((n, i) => loop(n, [0, -.3, .3][i])); }).catch(e => console.warn('No recorded voices', e));
  const alive = k => F.filter(f => f.on && GROUP[f.i] === k).length;
  return {
    ready: () => !!L,
    step(g, alone) { if (!L) return; const t = X.currentTime; choir.gain.setTargetAtTime(g, t, .25); L.forEach((l, k) => l.e.gain.setTargetAtTime(alone ? 0 : THIN[alive(k)], t, .12));
      if (alone && !solo) { const f = F.find(q => q.on); if (f) { solo = loop('last', 0, GROUP[f.i] ? 1.26 : 1); solo.e.gain.setTargetAtTime(1, t + .5, .5); } } else if (!alone && solo) { solo.s.stop(t + .2); solo = null; } },
    // the one who is hit loses the note, and the group stumbles
    choke(i) { if (!L) return; const l = solo || L[GROUP[i]], t = X.currentTime, r = l.s.playbackRate; r.cancelScheduledValues(t); r.setTargetAtTime(l.rate * .93, t, .03); r.setTargetAtTime(l.rate, t + .35, .18); },
    shot(name, g, rate = 1) { if (!buf || g < .01) return false; const s = X.createBufferSource(), [a, d] = AT[name]; s.buffer = buf; s.playbackRate.value = rate; s.connect(gain(g, hits)); s.start(X.currentTime, a, d); return true; },
    lid() { if (lidDone) return !!buf; lidDone = true; return this.shot('lid', 1); }, state: () => ({ low: alive(0), mid: alive(1), high: alive(2), solo: !!solo })
  };
}
