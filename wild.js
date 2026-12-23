// wild.js: animals, water and old wood, all of them recordings (wild.mp3 and creaks.mp3, see README).
// Animals are heard rarely and one at a time. They wait for silence, and give way at once when anything else sounds.
const CLIPS = {"stag": [[0.1, 1.74], [1.98, 3.07], [5.19, 2.28], [7.61, 1.82]], "alarm": [[9.57, 0.81], [10.52, 0.89], [11.55, 0.8]], "fox": [[12.49, 1.43], [14.06, 1.11], [15.31, 1.03], [16.48, 1.29], [17.91, 1.23]], "raven": [[19.28, 0.56], [19.98, 0.65], [20.77, 0.5], [21.41, 0.55]], "owl": [[22.1, 1.05], [23.29, 1.68], [25.11, 1.32], [26.57, 1.13]], "drop": [[27.84, 0.63], [28.61, 0.58], [29.33, 0.66], [30.13, 0.58], [30.85, 0.68], [31.67, 1.69]], "creak": [[0.1, 1.75], [1.99, 1.69], [3.82, 1.25], [5.21, 3.03], [8.38, 1.69], [10.21, 1.5], [11.85, 2.09]], "tick": [[14.08, 0.31], [14.53, 0.22], [14.89, 0.35], [15.38, 0.25]]};
// How each one sounds: near and room are its loudness close by and in the echo, top is the highest pitch that reaches you.
const VOICE = {
  stag: { near: .38, room: .85, top: 1500, late: .16 }, fox: { near: .36, room: .85, top: 2600, late: .12 }, owl: { near: .38, room: .58, top: 2400, late: .1 }, raven: { near: .38, room: .5, top: 4200, late: .07 },
  alarm: { near: .7, room: .4, top: 6500, late: .06 }, drop: { near: .24, room: .55, top: 7000, late: .02 }, creak: { near: .45, room: .3, top: 5000, late: .02 }, tick: { near: .4, room: .15, top: 5000, late: .02 }
};
// Seconds outside before the first one, and between two of the same kind: [from, to, from, to]. night: only when the light is set to night.
const WILD = {
  1: { raven: [50, 100, 150, 290], stag: [170, 280, 420, 720], fox: [540, 900, 1000, 1700], owl: [30, 60, 80, 160, 'night'] },
  2: { owl: [40, 80, 130, 260], stag: [150, 260, 400, 700], raven: [220, 340, 260, 480] },
  3: { stag: [90, 170, 380, 660], owl: [50, 90, 150, 300], raven: [240, 380, 300, 520] },
  4: { raven: [60, 110, 140, 280], stag: [200, 320, 440, 760], owl: [130, 220, 200, 400] },
  5: { stag: [70, 130, 400, 700], raven: [40, 80, 180, 340], owl: [160, 260, 240, 420] },
  6: { owl: [25, 50, 120, 240], raven: [60, 110, 160, 320] }
};
const PAUSE = [35, 70], LOUD = .012, CALM = 5; // seconds between any two animals; what counts as another sound; how long it must have been quiet

// q: { A, out, echo, taps, P, level, busy(), night(), fresh }. taps: where all other sounds pass, without wind, brook and the player's own steps.
function makeWild(q) {
  const { A, P } = q, W = {}, bufs = {}, last = {}, on = [], R = (a, b) => a + Math.random() * (b - a), plan = {}, spots = (q.spots || []).map(s => ({ s, done: false }));
  const ear = A.createAnalyser(), wave = new Float32Array(ear.fftSize = 1024); for (const n of q.taps) n.connect(ear);
  let loudAt = A.currentTime, held = 0, gap = R(20, 40), drip = 2, wood = R(25, 50);
  const load = async (file, kinds) => { try { const r = await fetch(file + q.fresh); if (r.ok) { const b = await A.decodeAudioData(await r.arrayBuffer()); for (const k of kinds) bufs[k] = b; } } catch (e) {} }; // without the files the older sounds stay
  load('wild.mp3', ['stag', 'alarm', 'fox', 'raven', 'owl', 'drop']); if (q.level === 6) load('creaks.mp3', ['creak', 'tick']);
  for (const k in WILD[q.level] || {}) plan[k] = R(...WILD[q.level][k]);
  const side = w => -Math.sin(w - P.yaw), back = w => .5 - .5 * Math.cos(w - P.yaw), ways = () => Math.random() * 6.283;
  // way: the direction in the world, so that it stays there while you turn. pan: a fixed side instead. firm: part of something that happens, so it does not give way.
  W.play = (k, o = {}) => {
    if (!bufs[k]) return 0; const L = CLIPS[k], v = VOICE[k], t = A.currentTime + (o.wait || 0) + .02; let i = Math.random() * L.length | 0; if (i === last[k]) i = (i + 1) % L.length; last[k] = i;
    const s = A.createBufferSource(), lp = A.createBiquadFilter(), pan = A.createStereoPanner ? A.createStereoPanner() : A.createGain(), env = A.createGain(), near = A.createGain(), late = A.createDelay(.5), room = A.createGain(), rate = o.rate || R(.95, 1.05), len = L[i][1] / rate, g = o.g ?? 1;
    s.buffer = bufs[k]; s.playbackRate.value = rate; lp.type = 'lowpass'; lp.Q.value = .5; const top = o.top || v.top; lp.frequency.value = top; near.gain.value = v.near * g; late.delayTime.value = v.late; room.gain.value = v.room * (o.room ?? g);
    s.connect(lp).connect(env).connect(pan); pan.connect(near).connect(q.out); pan.connect(late).connect(room).connect(q.echo); if (pan.pan) pan.pan.value = o.way === undefined ? o.pan || 0 : .75 * side(o.way); s.start(t, L[i][0] - .01, L[i][1] + .05);
    const me = { k, env, pan, lp, top, way: o.way, firm: !!o.firm, end: t + len }; on.push(me); s.onended = () => { on.splice(on.indexOf(me), 1); setTimeout(() => room.disconnect(), 600); }; W.log.push([+A.currentTime.toFixed(1), k, i]); if (W.log.length > 200) W.log.shift(); return len;
  };
  W.log = [];
  W.on = () => on.some(m => !m.firm && m.k !== 'drop');
  W.hush = () => { for (const m of on) if (!m.firm && !m.gone) { m.gone = true; m.env.gain.setTargetAtTime(0, A.currentTime, .09); } };
  W.hold = n => { held = Math.max(held, A.currentTime + n); W.hush(); }; // something is about to happen: no animal for n seconds
  const quiet = () => { const t = A.currentTime; return t > held && t - loudAt > CALM && !q.busy(); };
  // What the older sounds used to do.
  W.caws = () => { if (!bufs.raven) return false; W.hush(); gap = Math.max(gap, 25); [.12, .62, 1.05, 1.7].forEach((d, i) => W.play('raven', { wait: d + Math.random() * .1, g: 1.1 - i * .22, pan: R(-.6, .6), firm: 1 })); return true; };
  W.alarm = (d, way) => { if (q.busy() || A.currentTime < held) return; W.play('alarm', { g: Math.max(.15, 1 - d / 30), way, firm: 1 }); gap = Math.max(gap, 30); };
  W.wood = (g, pan, long) => !!W.play(long < .6 ? 'tick' : 'creak', { g: g * 1.4, pan, firm: 1, rate: R(.9, 1.1) });
  W.tick = (dt, inside) => {
    const t = A.currentTime; ear.getFloatTimeDomainData(wave); let e = 0; for (const v of wave) e += v * v; W.level = Math.sqrt(e / wave.length); if (W.level > LOUD) { loudAt = t; if (W.on()) W.hush(); } else if (W.on() && (t < held || q.busy())) W.hush();
    for (const m of on) if (m.way !== undefined) { if (m.pan.pan) m.pan.pan.setTargetAtTime(.75 * side(m.way), t, .08); m.lp.frequency.setTargetAtTime(m.top * (1 - .35 * back(m.way)), t, .1); }
    const deep = q.level === 6 ? P.y < 5.4 : inside > .5, house = q.level === 6 && !deep && inside > .5;
    if (deep && bufs.drop && (drip -= dt) < 0) { drip = R(1.8, 8); if (!q.busy() && t > held && t - loudAt > 1) W.play('drop', { g: R(.35, 1), room: R(.6, 1), pan: R(-.8, .8), rate: R(.82, 1.2) }); }
    if (house) { if ((wood -= dt) < 0) { if (quiet() && !W.on()) { W.play('creak', { g: R(.25, .5), room: R(.5, .9), top: 1800, pan: R(-.9, .9), rate: R(.8, 1) }); wood = R(40, 100); } else wood = R(5, 12); } return; }
    if (inside > .3 || deep) return; gap -= dt; for (const k in plan) plan[k] -= dt;
    for (const c of spots) { const [x, z, r] = c.s; if (!c.done && gap < 25 && Math.hypot(P.x - x, P.z - z) < r && quiet() && bufs.raven) { c.done = true; W.play('raven', { way: Math.atan2(P.x - x, P.z - z), g: 1.3 }); gap = R(...PAUSE); if (plan.raven) plan.raven = Math.max(plan.raven, 90); return; } }
    if (gap > 0) return; const T = WILD[q.level] || {}, due = Object.keys(plan).filter(k => plan[k] < 0 && (T[k][4] !== 'night' || q.night())); if (!due.length) return; if (!quiet()) { gap = R(3, 9); return; }
    const k = due.sort((a, b) => plan[a] - plan[b])[0]; if (!W.play(k, { way: ways(), g: R(.7, 1), room: R(.8, 1) })) return; plan[k] = R(T[k][2], T[k][3]); gap = R(...PAUSE);
    if (k === 'raven' && Math.random() < .4) W.play('raven', { way: ways(), g: .5, wait: R(1.6, 3) }); // another one answers
  };
  W.ready = k => !!bufs[k]; W.plan = plan; W.state = () => ({ t: A.currentTime, held, loudAt, gap, level: W.level, busy: q.busy(), quiet: quiet(), on: on.map(m => m.k) }); W.skip = s => { gap -= s; wood -= s; for (const k in plan) plan[k] -= s; };
  return W;
}
