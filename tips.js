// tips.js: short help for new players. Each card comes once, when its thing is met for the first time, and never again; the menu can turn them off.
// Keys are written in brackets, [E], and drawn like the sign that says what E does. t: the same for a touch screen.
const TIP_CARDS = {
  walk: ['Walking', '[W] [A] [S] [D] walk, the mouse looks around. [Shift] runs, [Space] jumps. [Esc] pauses and gives you your cursor back.', 'Your left thumb walks, your right thumb looks around.'],
  hide: ['Things are hidden here', 'Look for loose stones, urns, leaf piles and hollow logs. Step close and press [E].', 'Look for loose stones, urns, leaf piles and hollow logs. Step close and tap Take.'],
  goal: ['The way out', 'Find every location and most of the hidden items, and a portal opens. [M] shows the map, [I] opens your bag.', 'Find every location and most of the hidden items, and a portal opens. The buttons at the top show the map and your bag.'],
  lantern: ['Your lantern is lit', 'It is very dark here. [F] turns the lantern off, and on again.', 'It is very dark here. Tap Lantern to turn it off, and on again.'],
  magic: ['A magic is ready', 'Press [#] for *. A sign at the bottom lights up when you carry all that its magic needs.', 'Tap the glowing sign at the top for *. A sign lights up when you carry all that its magic needs.'],
  fly: ['You can fly', 'Look where you want to go and walk. [Space] takes you higher. On the ground you walk again, and [Space] twice lifts you off.', 'Look where you want to go and walk. Jump takes you higher. On the ground you walk again, and Jump twice lifts you off.'],
  seal: ['A burning sigil', 'It keeps the way shut. The magic Ember touch burns it away. Your bag [I] shows what you need for it.', 'It keeps the way shut. The magic Ember touch burns it away. Your bag shows what you need for it.'],
  pack: ['Goblins', 'Stay close to your gremlin. It steps in front of you and drives them off.'],
  fountain: ['Blue fountains', 'Step close to one, and energy flows into your hand. You will need it. The map [M] shows them in blue.', 'Step close to one, and energy flows into your hand. You will need it. The map shows them in blue.'],
  shoot: ['Goblins', 'If they reach you, they knock energy out of you. Click or press [Q] to shoot. Your shot finds the nearest one by itself.', 'If they reach you, they knock energy out of you. Tap Shoot. Your shot finds the nearest one by itself.'],
  dry: ['No energy left', 'Go back to a blue fountain and stand close to it until your hand is full. The map [M] shows them in blue.', 'Go back to a blue fountain and stand close to it until your hand is full. The map shows them in blue.'],
  crystal: ['A Save Crystal', 'Touch a second one, and you can travel between them with [E].', 'Touch a second one, and you can travel between them with Take.'],
  call: ['Watch the rings', 'Each ring takes some of your life. Run sideways to get out of the way. When a chest is open, shoot into it.'],
  portal: ['The portal is open', 'Follow the green lights. They lead you there. It stays open, so take your time.'],
  duo: ['You are two now', 'You both have to step into the portal to go on. What one of you finds counts for both.']
};
const TIP_NOW = ['shoot', 'pack', 'call', 'portal']; // these cannot wait for the card before them
function makeTips(C) {
  const KEY = 'the-stag-below-tips', $ = i => document.getElementById(i), box = $('tip'), sw = $('tips'), seen = new Set(), queue = []; let on = true, now = null, t = 0, gap = 0, walked = 0, poll = 0, known = false;
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) { known = true; on = s.on !== 0; for (const k of s.seen || []) seen.add(k); } } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ on: on ? 1 : 0, seen: [...seen] })); } catch (e) {} };
  const close = () => { now = null; gap = 2; box.hidden = true; }, paint = () => sw.setAttribute('aria-pressed', on);
  // Text with its keys drawn as keys.
  const write = (d, s) => s.split(/(\[[^\]]+\])/).forEach(p => { if (p[0] === '[') { const k = document.createElement('kbd'); k.textContent = p.slice(1, -1); d.append(k); } else if (p) d.append(p); });
  function open(q) {
    const [head, text, thumb] = TIP_CARDS[q.k], touch = C.touch(), say = (touch && thumb || text).replace('#', q.key || '').replace('*', q.name || ''), row = (tag, s) => { const d = document.createElement(tag); write(d, s); box.append(d); return d; };
    box.textContent = ''; row('b', head); row('p', say); const x = document.createElement('button'); x.textContent = '\u00d7'; x.setAttribute('aria-label', 'Close'); x.tabIndex = -1; box.append(x); now = q; t = 0; q.long = 7 + say.length / 11; box.hidden = false; if (C.knock) C.knock(); seen.add(q.k); save();
  }
  // Asks for a card. True if it will be shown, so that nothing else has to say the same.
  function show(k, o) { if (!on || !TIP_CARDS[k] || seen.has(k) || now && now.k === k) return false; if (queue.some(q => q.k === k)) return true; const q = { k, ...o }; if (TIP_NOW.includes(k)) { queue.unshift(q); if (now) close(); gap = 0; } else queue.push(q); return true; }
  // A click reads as "yes, I know" only when the card has been there long enough to be seen; in a fight it takes longer, because everyone clicks.
  const ready = () => now && t > (TIP_NOW.includes(now.k) ? 1.5 : .7);
  addEventListener('keydown', e => { if (now && C.play() && (e.code === 'Enter' || e.code === 'NumpadEnter')) { e.preventDefault(); close(); } });
  addEventListener('pointerdown', e => { if (!now || !C.play()) return; if (box.contains(e.target)) { e.preventDefault(); e.stopPropagation(); close(); } else if (e.pointerType === 'mouse' && e.button === 0 && document.pointerLockElement && ready()) close(); }, true);
  sw.addEventListener('click', () => { on = !on; seen.clear(); queue.length = 0; if (now) close(); save(); paint(); }); paint();
  return { show, will: k => on && !seen.has(k), on: () => on, now: () => now && now.k, seen, close,
    // Someone who has already come a long way does not need the first steps explained.
    old() { if (!known) { for (const k of ['walk', 'hide', 'goal', 'magic', 'fly', 'seal']) seen.add(k); save(); } },
    step(dt, s) { // s: what the player is doing right now
      if (s.held) return; walked += dt;
      if (now) { t += dt; if (t > now.long) close(); } else if ((gap -= dt) <= 0 && queue.length) open(queue.shift());
      if (!on || (poll -= dt) > 0) return; poll = .3;
      if (walked > 4) show('walk'); if (walked > 9) show('hide'); if (walked > 45 && s.places) show('goal'); if (walked > 12 && s.fountain) show('fountain'); if (s.crystal) show('crystal'); if (s.portal) show('portal'); if (s.two) show('duo');
    } };
}
