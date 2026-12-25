// phone-sound.js: sound on iPhones and iPads. index.html loads it before everything that makes sound.
// There a page's sound counts as background sound and stays silent while the phone is on silent. This asks to be treated like a player of music.
{
  const N = navigator, apple = /iP(hone|ad|od)/.test(N.userAgent) || N.platform === 'MacIntel' && N.maxTouchPoints > 1;
  try { if (N.audioSession) N.audioSession.type = 'playback'; } catch (e) {} // iOS 17 and later
  const AC = window.AudioContext || window.webkitAudioContext, all = new Set();
  if (AC && apple) {
    // A call or a look at another app interrupts the sound, and it does not come back by itself: the next touch wakes it. A paused game stays paused.
    window.AudioContext = window.webkitAudioContext = class extends AC { constructor(...a) { super(...a); all.add(this); } close() { all.delete(this); return super.close(); } };
    // Older iPhones have no such setting. There a silent track, played by a normal player, has the same effect.
    let quiet = null;
    if (!N.audioSession) { const n = 4000, b = new Uint8Array(44 + n).fill(128), v = new DataView(b.buffer), w = (p, s) => [...s].forEach((c, i) => { b[p + i] = c.charCodeAt(0); });
      w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true);
      quiet = new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/wav' }))); quiet.loop = true; quiet.setAttribute('x-webkit-airplay', 'deny');
      document.addEventListener('visibilitychange', () => { if (document.hidden) quiet.pause(); }); }
    const wake = () => { for (const c of all) if (c.state === 'interrupted') c.resume().catch(() => {}); if (quiet && quiet.paused) quiet.play().catch(() => {}); };
    for (const t of ['touchend', 'click', 'keydown']) addEventListener(t, wake, true);
  }
}
