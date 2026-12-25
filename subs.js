// subs.js: everything that is spoken or sung, written on the screen in one way in the whole game.
// Spoken words: the plain, legible font (#line). Latin: the font of the title, with its meaning in the plain font below (#choir).
// Three places: a song (song: true) at the top, prompts such as the E sign in the middle, speech below. So nothing covers anything.
// Never more than two lines; a longer phrase is cut where one would breathe, the shorter part above. Nothing vanishes before it can be read.
const SUBS = (() => {
  const ONE = 20, WHOLE = 28, MAX = 42, LEAST = 1.15, timers = new Map();
  const before = /^(and|or|but|so|because|that|which|who|when|where|while|if|as|than|to|in|on|at|of|for|from|with|without|into|under|behind|before|after|like|until|this|et|in|sub)$/i, never = /^(a|an|the|my|your|his|her|its|our|their|i|you|he|she|we|they|it|to|of|in|on|at|for|with|into|onto|from|than|and|or|but|no|not|this|that|is|are|was|i'm|don't|in|sub|et)$/i;
  // One phrase in one line or in two well balanced ones.
  function lines(text) {
    text = text.trim(); if (text.length <= ONE) return [text]; const w = text.split(/\s+/); let best = null, top = 1e9, breath = false;
    for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), end = w[i - 1], stop = /[.!?…:]["”']?$/.test(end) ? 14 : /[,;]$/.test(end) ? 8 : 0; let s = Math.abs(a.length - b.length) + (a.length > b.length ? 2 : 0) - stop - (before.test(w[i]) ? 5 : 0) + (!stop && never.test(end) ? 12 : 0); for (const q of [a, b]) if (q.length > MAX) s += 60 + q.length - MAX; if (s < top) { top = s; best = [a, b]; breath = !!stop || before.test(w[i]); } }
    return best && (breath || text.length > WHOLE) ? best : [text]; // a short sentence without a place to breathe stays whole
  }
  // A long speech in parts of at most two lines each: [[text, seconds], ...], the time shared out by length.
  function parts(text, sec) {
    const out = []; let cur = ''; const add = q => { if (cur && (cur + ' ' + q).length > MAX * 1.7) { out.push(cur); cur = q; } else cur = cur ? cur + ' ' + q : q; };
    for (const s of text.trim().match(/[^.!?…]+(?:[.!?…]+["”']?|$)/g) || [text]) { const q = s.trim(); if (!q) continue; if (q.length <= MAX * 1.7) { add(q); continue; } for (const c of q.split(/(?<=[,;:])\s+/)) { if (c.length <= MAX * 1.7) add(c); else { let r = ''; for (const x of c.split(/\s+/)) { if ((r + ' ' + x).length > MAX * 1.6) { add(r); r = x; } else r = r ? r + ' ' + x : x; } add(r); } } }
    if (cur) out.push(cur); const all = out.reduce((n, q) => n + q.length, 0) || 1; return out.map(q => [q, sec * q.length / all]);
  }
  function write(el, text, who) { el.textContent = ''; if (text) lines(text).forEach((t, i) => { const s = document.createElement('span'); if (!i && who) { const n = document.createElement('em'); n.textContent = who + ':'; s.append(n, ' '); } s.append(t); if (i) el.append(' '); el.append(s); }); }
  // el: #line or #choir. means: what the Latin says. said: plain words in the box of the Latin.
  function show(el, text, { who = '', means = '', said = false, song = false } = {}) {
    clearTimeout(timers.get(el)); const b = el.querySelector('b'); if (b) { write(b, text); write(el.querySelector('i'), means); el.classList.toggle('said', said); el.classList.toggle('song', song); } else write(el, text, who); el.classList.add('on'); el.since = performance.now();
  }
  function hide(el) { if (!el.classList.contains('on')) return; clearTimeout(timers.get(el)); const rest = LEAST - (performance.now() - (el.since || 0)) / 1000; if (rest <= 0) el.classList.remove('on'); else timers.set(el, setTimeout(() => el.classList.remove('on'), rest * 1000)); }
  return { lines, parts, write, show, hide };
})();
