// rite.js: the magic map at the end of a level. Give one found item, light one star.
const STARS = [ // id, x, y on a 100 x 62 sky. The three you start with sit in the middle.
  ['fly', 50, 18], ['sight', 40, 34], ['ember', 60, 34], ['owl', 23, 22], ['leap', 47, 51], ['wolf', 78, 23], ['wisp', 24, 46], ['', 9, 35], ['', 91, 38], ['', 72, 53], ['', 69, 6]
];
const LINES = [[0, 1], [0, 2], [1, 2], [1, 3], [1, 6], [2, 5], [2, 4], [1, 4], [3, 7], [6, 7], [5, 8], [2, 9], [0, 10]];
const GLYPH = { fly: 'M0 1.4Q-.6-1.8-3.6-2.6-3.6-.6-2.5.1-2.5 1.2-1.4 1.5-.9 2.4 0 2.4M0 1.4Q.6-1.8 3.6-2.6 3.6-.6 2.5.1 2.5 1.2 1.4 1.5.9 2.4 0 2.4', sight: 'M-3 0Q0-3 3 0 0 3-3 0M0-.8V.8', ember: 'M0-3.4Q3 0 1.4 2.4-1.4 3.2-1.6 1-2 0-.8-.8 0-1.6 0-3.4', owl: 'M-2.8-2.4L-1.4-1.2H1.4L2.8-2.4M-1.5.6a1 1 0 1 0 .01 0M1.5.6a1 1 0 1 0 .01 0M0 2V2.8', leap: 'M-3 2.4Q-1-2.4 3-1M1.4-2.4 3-1 1.6.8', wolf: 'M-3-2.4L-1.2-.8H1.2L3-2.4 1.6 1.4 0 3-1.6 1.4Z', wisp: 'M0-3V-1.4M0 3V1.4M-3 0H-1.4M3 0H1.4M-.9 0A.9.9 0 1 0 .9 0 .9.9 0 1 0-.9 0' };
function showRite(o) {
  const R = document.getElementById('rite'), H = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }, NS = 'http://www.w3.org/2000/svg', sv = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
  let gift = null, star = null; const past = o.lore.gifts[o.level]; R.hidden = false; R.textContent = '';
  const box = H('div', 'ritebox'), left = H('div', 'riteside'), sky = sv('svg', { viewBox: '0 0 100 62', role: 'group', 'aria-label': 'Magic map' }); box.append(sky, left); R.append(box);
  const [f, F, i, I] = o.counts, all = f === F && i === I, m = Math.round(o.played / 60);
  left.append(H('h2', '', 'The magic map'), H('p', 'dim', (all ? `Level ${o.level} is behind you: ${F} locations and ${I} secret items` + (m > 0 ? ` in ${m} minute${m === 1 ? '' : 's'}.` : '.') : `Level ${o.level}: ${f} of ${F} locations, ${i} of ${I} secret items.`)));
  const step = H('p', 'ritestep'); step.setAttribute('aria-live', 'polite'); const gifts = H('div', 'gifts'), info = H('div', 'riteinfo'), row = H('div', 'row'), go = H('button', 'ritego'), stay = H('button', '', `Stay in level ${o.level}`); stay.onclick = () => o.stay(); left.append(step, gifts, info, row);
  const lit = id => o.lore.known.includes(id), dark = () => MAGIC.some(q => !lit(q.id)), open = () => !o.lore.gifts[o.level] && o.items.length > 0 && dark();
  function draw() {
    sky.textContent = ''; for (let n = 0; n < 70; n++) sky.append(sv('circle', { cx: hash(n, 1, 71) * 100, cy: hash(n, 2, 72) * 62, r: .12 + (n % 5) * .06, fill: '#9fc3ff', opacity: .25 + (n % 7) * .08 }));
    for (const [a, b] of LINES) { const A = STARS[a], C = STARS[b], on = lit(A[0]) && lit(C[0]); sky.append(sv('line', { x1: A[1], y1: A[2], x2: C[1], y2: C[2], stroke: on ? '#ff9a3d' : '#35508c', 'stroke-width': on ? .45 : .25, 'stroke-dasharray': on ? '' : '1 1' })); }
    STARS.forEach(([id, x, y]) => { const M = MAGIC.find(q => q.id === id), on = lit(id), can = M && !on && open(), g = sv('g', { transform: `translate(${x} ${y})`, class: 'star' + (on ? ' on' : '') + (star === id && id ? ' pick' : '') + (can ? ' can' : '') });
      g.append(sv('circle', { r: M ? 5.4 : 2.6, class: 'orb' })); if (M) { g.append(sv('path', { d: GLYPH[id], class: 'gly' })); const t = sv('text', { y: id === 'fly' ? -7 : 8.9, 'text-anchor': 'middle' }); t.textContent = M.name; g.append(t); } else { const t = sv('text', { y: 1, 'text-anchor': 'middle', class: 'q' }); t.textContent = '?'; g.append(t); }
      if (M) { g.setAttribute('tabindex', 0); g.setAttribute('role', 'button'); g.setAttribute('aria-label', M.name + (on ? ', lit' : ', dark')); const pick = () => { star = id; draw(); }; g.onclick = pick; g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); const q = sky.querySelector('.pick'); if (q) q.focus(); } }; } sky.append(g); });
    const done = o.lore.gifts[o.level]; gifts.textContent = ''; info.textContent = ''; row.textContent = '';
    if (done) { const M = MAGIC.find(q => q.id === done.magic); step.textContent = `You gave the ${done.item.replace(/^The /, '')}, and ${M.name} is lit.`; star = star || M.id; }
    else if (!o.items.length) step.textContent = 'You carry no found items, so no star can be lit.' + (o.next ? ' The way on is still open.' : '');
    else if (!dark()) step.textContent = 'Every star is lit. You can keep what you found.';
    else step.textContent = !gift ? '1. Choose one found item to give away.' : !star || lit(star) ? '2. Choose a dark star to light.' : '3. Give it, and the star is yours.';
    if (open()) for (const q of o.items) { const b = H('button', 'gift'), im = new Image(); im.src = ICON_URL[q[2]]; im.alt = ''; b.title = q[1]; b.setAttribute('aria-label', q[1]); b.setAttribute('aria-pressed', gift === q); b.append(im); b.onclick = () => { gift = q; draw(); const k = gifts.children[o.items.indexOf(q)]; if (k) k.focus(); }; gifts.append(b); }
    if (gift && open()) info.append(H('p', 'dim', 'To give: ' + gift[1]));
    if (star) { const M = MAGIC.find(q => q.id === star); info.append(H('h3', '', M.name), H('p', '', M.text), H('p', 'dim', 'Needs ' + Object.keys(M.need).map(k => `${M.need[k]} ${(M.need[k] > 1 ? STUFF[k].many : STUFF[k].one).toLowerCase()}`).join(' and ') + (lit(star) ? `. Press ${M.key}.` : '.'))); }
    if (open()) { go.textContent = gift && star && !lit(star) ? `Give it for ${MAGIC.find(q => q.id === star).name}` : 'Give it'; go.disabled = !(gift && star && !lit(star)); go.onclick = () => { const id = star; o.give(gift, id); o.snd.rite(); sky.classList.add('flash'); setTimeout(() => sky.classList.remove('flash'), 1600); draw(); const b = row.querySelector('button'); if (b) b.focus(); }; }
    else if (o.next && o.duo && o.duo()) { const w = o.duo(); go.textContent = w.text; go.disabled = !w.press; go.onclick = () => { w.press(); draw(); }; }
    else if (o.next) { go.textContent = `Step into level ${o.level + 1}`; go.disabled = false; go.onclick = () => { go.disabled = true; go.textContent = 'The light takes you…'; R.classList.add('leave'); setTimeout(o.next, 1500); setTimeout(() => { step.textContent = 'If nothing happens, reload this page. You will wake up in the next level.'; }, 7000); }; }
    else if (o.end) { go.textContent = `Finish level ${o.level}`; go.disabled = false; go.onclick = () => o.end(); }
    else { go.textContent = 'Keep walking'; go.disabled = false; go.onclick = () => o.stay(); info.append(H('p', 'dim', `Level ${o.level + 1} has not been built yet.${o.lore.gifts[o.level] ? ' Your new magic already works here.' : ''}`)); }
    row.append(go); if (o.end && open()) { stay.textContent = 'Finish without giving'; stay.onclick = () => o.end(); } if (o.next || open()) row.append(stay);
  }
  o.snd.start(); o.snd.hush(false); draw(); (gifts.querySelector('button') || go).focus();
  return { draw, leave() { go.disabled = true; go.textContent = 'The light takes you both…'; R.classList.add('leave'); setTimeout(o.next, 1500); } };
}
// After the last level there is. o: { level, counts, map(), again(), menu() }
function showEnd(o) {
  const R = document.getElementById('rite'), H = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }, B = (x, f, c) => { const b = H('button', c, x); b.onclick = f; return b; };
  R.hidden = false; R.textContent = ''; const [f, F, i, I] = o.counts, box = H('div'), row = H('div', 'row'), first = B('Back to the menu', () => o.menu(), 'ritego'); box.style.cssText = 'margin:auto;padding:28px;max-width:620px;text-align:center'; row.style.justifyContent = 'center';
  box.append(H('h2', '', 'The end, for now'), H('p', '', `You have come through all ${o.level} levels. The way down goes on, but level ${o.level + 1} is still being built.`), H('p', '', 'What you found, and every star you lit, is kept for it.'), H('p', 'dim', `Level ${o.level}: ${f} of ${F} locations, ${i} of ${I} secret items.`)); for (const p of box.querySelectorAll('p')) p.style.maxWidth = 'none';
  row.append(first, B("Go back to the last gate", () => o.again()), B('The magic map', () => o.map())); box.append(row); R.append(box); first.focus();
}
