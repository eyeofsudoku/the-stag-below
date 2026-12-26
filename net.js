// net.js: two players in one game. One invites and gets a code, the other types it in; the two browsers then talk to each other directly (PeerJS, WebRTC).
// Each browser runs its own world. What is found, burnt or opened is shared; bags, magics and energy stay your own. Everything that arrives is checked before it is used.
const DUO_KEY = 'the-stag-below-duo';
function makeNet(C) {
  const $ = id => document.getElementById(id), { P, scene, snd, sets } = C, ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', ID = 'the-stag-below-v1-', LIB = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';
  const get = (k, d) => { try { return localStorage.getItem('the-stag-below-' + k) || d; } catch (e) { return d; } }, set = (k, v) => { try { localStorage.setItem('the-stag-below-' + k, v); } catch (e) {} }, make = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), v => ABC[v % ABC.length]).join('');
  const online = !window.claude && !/claude/.test(location.hostname) && !!window.RTCPeerConnection; // a claude.ai page may not connect two browsers
  let role = '', code = '', peer = null, con = null, live = false, heard = 0, again = 0, gone = 0, shown = '', fresh = false, ready = false, giftOut = null, retry = null, full = false;
  let mate = null, known = null, hero = null, name = get('name', ''), kind = +get('hero', -1); const uid = get('uid', '') || make(10); set('uid', uid);
  const light = { x: 0, y: -99, z: 0, r: 11, c: [1.05, .72, .36], g: 0 }; C.LX.push(light);
  const num = (v, a, b) => typeof v === 'number' && isFinite(v) ? Math.min(b, Math.max(a, v)) : 0, text = (v, n) => typeof v === 'string' ? v.replace(/[^\p{L}\p{N} .'_-]/gu, '').trim().slice(0, n) : '', other = () => mate && mate.name || 'The other one';
  const store = v => { try { v ? sessionStorage.setItem(DUO_KEY, JSON.stringify(v)) : sessionStorage.removeItem(DUO_KEY); } catch (e) {} };
  const send = m => { if (live && con && con.open) try { con.send(m); } catch (e) {} };

  /* ---------- finding each other ---------- */
  let libP = null; const lib = () => window.Peer ? Promise.resolve() : libP || (libP = new Promise((ok, no) => { const s = document.createElement('script'); s.src = window.STAG_PEER_LIB || LIB; s.onload = ok; s.onerror = () => { libP = null; s.remove(); no(); }; document.body.append(s); }));
  const later = (fn, s) => { clearTimeout(retry); retry = setTimeout(fn, s * 1000); };
  function status(t) { shown = t; $('duo-say').textContent = t; paint(); }
  async function open() {
    clearTimeout(retry); if (!role) return; if (peer) { const p = peer; peer = null; p.destroy(); } con = null; const mine = role;
    try { await lib(); } catch (e) { status('The connection service did not load. Trying again…'); later(open, 5); return; } if (role !== mine) return;
    const opt = window.STAG_PEER || {}, p = peer = role === 'host' ? new Peer(ID + code, opt) : new Peer(opt);
    p.on('open', () => { if (p !== peer) return; if (role === 'host') { if (!live) status(gone ? `${other()} is gone. Waiting for them to come back…` : 'Waiting for the other player. Tell them your code.'); } else reach(); });
    p.on('connection', c => { if (p !== peer) return; const same = mate && c.metadata && c.metadata.uid === mate.uid; if (live && con && con.open && !same) { c.on('open', () => { c.send({ t: 'full' }); setTimeout(() => c.close(), 500); }); return; } adopt(c, c.metadata && c.metadata.uid); });
    p.on('disconnected', () => { if (p === peer && !p.destroyed) setTimeout(() => { if (p === peer && !p.destroyed && p.disconnected) try { p.reconnect(); } catch (e) {} }, 2000); });
    p.on('error', e => { if (p !== peer) return; const k = e && e.type;
      if (k === 'peer-unavailable') { status(mate ? `${other()} is gone. Trying again…` : 'Nobody is waiting with this code yet. Trying again…'); later(reach, 3); }
      else if (k === 'unavailable-id') { status('Getting your code back…'); later(open, 3); } // our own old page can hold the code for a moment
      else if (k === 'browser-incompatible') status('This browser cannot connect to another player.');
      else if (!live) { status('No connection. Trying again…'); later(open, 4); } });
  }
  function reach() { clearTimeout(retry); if (role !== 'guest' || !peer || peer.destroyed || live) return; if (peer.disconnected) { open(); return; } if (!mate) status('Looking for the other player…'); adopt(peer.connect(ID + code, { reliable: true, serialization: 'json', metadata: { uid } }), 'host'); later(() => { if (!live) { reach(); } }, 9); }
  function adopt(c, id) {
    const old = con; con = c; if (old && old !== c) try { old.close(); } catch (e) {}
    c.on('open', () => { if (c !== con) return; live = true; heard = Date.now(); gone = 0; full = false; clearTimeout(retry); known = { loc: new Set(), items: new Set(), burnt: new Set(), ev: new Set() }; mate = Object.assign(mate || { name: '', hero: 0, gobs: [], at: null, dome: 0 }, { uid: id, hi: false }); hello(); status(`Connected.`); });
    c.on('data', m => { if (c === con && m && typeof m === 'object') try { take(m); } catch (e) { console.warn('net', e); } });
    c.on('close', () => { if (c === con) lost(); }); c.on('error', () => { if (c === con) lost(); });
  }
  function lost() { if (!live && role === 'host') return; const was = live; live = false; con = null; if (was && mate && mate.hi) { gone = Date.now(); setTimeout(() => { if (!live) C.changed(); }, 20500); C.toast(`${other()} is gone. Everything found stays found.`); } light.y = -99; if (full) return; status(role === 'host' ? `${other()} is gone. Waiting for them to come back…` : 'Lost the connection. Trying again…'); if (role === 'guest') later(reach, 1.5); C.changed(); }

  /* ---------- what is said ---------- */
  function hello() { send({ t: 'hi', v: 1, here: role === 'host' || !!C.slot, level: C.level, name, hero: kind, loc: [...sets.loc], items: [...sets.items], burnt: [...sets.burnt], ev: [...sets.ev], portal: C.portal(), gift: C.gift() }); for (const k in known) for (const i of sets[k]) known[k].add(i); giftOut = C.gift(); }
  const learn = (k, ids, quiet) => { if (Array.isArray(ids)) for (const i of ids.slice(0, 400)) if (typeof i === 'number' || k === 'ev' && typeof i === 'string' && i.length < 24) { known[k].add(i); if (!sets[k].has(i)) C.learn(k, i, quiet ? '' : other()); } };
  function take(m) {
    heard = Date.now();
    if (m.t === 'full') { full = true; status('Two players are already in that game.'); return; }
    if (m.t === 'hi') {
      const was = mate.hi; mate.hi = true; mate.name = text(m.name, 14); mate.level = num(m.level, 1, 99) | 0; const theirs = m.hero === 1 ? 1 : m.hero === 0 ? 0 : -1;
      if (role === 'guest') { if (mate.level !== C.level || !C.slot) { status('Going to where they are…'); store({ role, code, level: mate.level }); C.go(code); return; } mate.hero = Math.max(0, theirs); if (kind === mate.hero || kind < 0) kind = 1 - mate.hero; }
      else { if (mate.level !== C.level || !m.here) { mate.hi = false; status('Someone is on the way…'); return; } if (kind < 0) { kind = 0; set('hero', 0); } mate.hero = 1 - kind; send({ t: 'hero', k: kind }); }
      if (!mate.name) mate.name = HEROES[mate.hero].name; dress(); for (const k of ['loc', 'items', 'burnt', 'ev']) learn(k, m[k], true); if (m.portal && typeof m.portal === 'object') C.setPortal({ x: num(m.portal.x, -76, 76), y: num(m.portal.y, -30, 40), z: num(m.portal.z, -90, 100) }, role === 'guest'); mate.gift = text(m.gift, 40);
      status(`${other()} is with you.`); if (!was) { C.toast(`${other()} is with you. What you find counts for both.`); snd.befriend(); } C.changed(); return;
    }
    if (!mate.hi) return;
    if (m.t === 'p') {
      const p = m.p || [], f = num(m.f, 0, 1023) | 0, a = { x: num(p[0], -90, 90), y: num(p[1], -60, 60), z: num(p[2], -100, 110), yaw: num(p[3], -1e4, 1e4), pitch: num(p[4], -1.6, 1.6) }, had = mate.done, rd = mate.ready; mate.at = a; Object.assign(mate, { play: !!(f & 1), fly: !!(f & 2), air: !!(f & 4), lamp: !!(f & 8), begun: !!(f & 16), done: !!(f & 32), ready: !!(f & 64), away: !!(f & 128) });
      mate.dome = num(m.d, 0, 1); mate.touch = num(m.s, 0, 1); mate.pet = Array.isArray(m.c) ? m.c.slice(0, 5).map(v => num(v, -1e4, 1e4)) : null; mate.gobs = Array.isArray(m.g) ? m.g.slice(0, 5).filter(Array.isArray).map(q => [num(q[0], 0, 4) | 0, num(q[1], -90, 90), num(q[2], -60, 60), num(q[3], -100, 110), num(q[4], -1e4, 1e4), num(q[5], 0, 9), num(q[6], .3, 2)]) : [];
      if (!had && mate.done) { C.toast(`${other()} went through the portal.`); snd.portal(); } if (had !== mate.done || rd !== mate.ready) C.changed();
      if (fresh && mate.begun && C.begun()) { fresh = false; beside(); }
    } else if (['loc', 'items', 'burnt', 'ev'].includes(m.t)) learn(m.t, [m.i]);
    else if (m.t === 'portal') C.setPortal({ x: num(m.x, -76, 76), y: num(m.y, -30, 40), z: num(m.z, -90, 100) }, role === 'guest');
    else if (m.t === 'x') { if (C.extra) C.extra(m); }
    else if (m.t === 'shot') { mate.point = 1; C.shot(hero ? [hero.G.position.x, hero.G.position.y + 1.3, hero.G.position.z] : [0, 0, 0], [num(m.x, -90, 90), num(m.y, -60, 60), num(m.z, -100, 110)]); }
    else if (m.t === 'scene') C.film(text(m.i, 12)); else if (m.t === 'hit') C.hit(num(m.i, 0, 4) | 0); else if (m.t === 'rain') C.rain(); else if (m.t === 'woke') C.wake(); else if (m.t === 'gift') { mate.gift = text(m.n, 40); C.changed(); }
    else if (m.t === 'hero') { if (role === 'guest') { mate.hero = m.k === 1 ? 1 : 0; kind = 1 - mate.hero; dress(); } } else if (m.t === 'name') { mate.name = text(m.n, 14) || HEROES[mate.hero].name; paint(); }
  }
  setInterval(() => {
    if (!live) return; if (Date.now() - heard > 20000) { const c = con; lost(); if (c) try { c.close(); } catch (e) {} return; } if (!mate.hi) return; const q = C.pose(), r = v => Math.round(v * 100) / 100;
    for (const k in known) for (const i of sets[k]) if (!known[k].has(i)) { known[k].add(i); send({ t: k, i }); }
    if (C.gift() !== giftOut) { giftOut = C.gift(); send({ t: 'gift', n: giftOut }); }
    send({ t: 'p', s: r(q.touch || 0), p: [q.x, q.y, q.z, q.yaw, q.pitch].map(r), f: (q.play ? 1 : 0) | (q.fly ? 2 : 0) | (q.air ? 4 : 0) | (q.lamp ? 8 : 0) | (q.begun ? 16 : 0) | (q.done ? 32 : 0) | (ready ? 64 : 0) | (document.hidden ? 128 : 0), d: q.share ? r(q.share.dome) : 0, c: q.share && q.share.pet.map(r), g: q.share ? q.share.gobs.map(a => a.map(r)) : [] });
  }, 100);
  addEventListener('pagehide', () => { if (peer) peer.destroy(); });

  /* ---------- seeing each other ---------- */
  function dress() { if (hero && hero.kind === mate.hero) return; if (hero) scene.remove(hero.G); hero = makeHero(mate.hero); scene.add(hero.G); hero.G.visible = false; C.lit(hero.G); }
  function beside() { const a = mate.at; if (a && C.goTo(a.x, a.y, a.z)) C.toast(`You are beside ${other()}.`); }
  const tag = $('mate'), V = new THREE.Vector3();
  function step(dt, T) {
    const on = live && mate && mate.hi && mate.at && mate.begun && hero; if (hero) hero.G.visible = !!on; light.y = -99; if (!on) { tag.hidden = true; C.mateStep(dt, null); return; }
    const a = mate.at, s = mate.s || (mate.s = { ...a, spd: 0 }), e = 1 - Math.exp(-dt * 10), ox = s.x, oz = s.z; if (Math.hypot(a.x - s.x, a.y - s.y, a.z - s.z) > 9) Object.assign(s, a); s.x += (a.x - s.x) * e; s.y += (a.y - s.y) * e; s.z += (a.z - s.z) * e; s.pitch += (a.pitch - s.pitch) * e; s.yaw += Math.atan2(Math.sin(a.yaw - s.yaw), Math.cos(a.yaw - s.yaw)) * e;
    const v = Math.min(12, Math.hypot(s.x - ox, s.z - oz) / Math.max(dt, .001)); s.spd += (v - s.spd) * Math.min(1, dt * 8); mate.point = Math.max(0, (mate.point || 0) - dt * 1.4); hero.G.position.set(s.x, s.y, s.z); hero.G.rotation.y = s.yaw + Math.PI; hero.long(mate.touch || 0); hero.pose(dt, T, { spd: s.spd < .25 ? 0 : s.spd, air: mate.air, fly: mate.fly, pitch: s.pitch, lamp: mate.lamp, foot: true, point: mate.point });
    if (mate.lamp) Object.assign(light, { x: hero.hand.x, y: hero.hand.y, z: hero.hand.z, g: 1 }); else Object.assign(light, { x: s.x, y: s.y + 1.4, z: s.z, g: .28 });
    C.mateStep(dt, { x: s.x, y: s.y, z: s.z, fly: mate.fly, dome: mate.dome, pet: mate.pet, gobs: mate.gobs }); C.reveal(s.x, s.z);
    const cam = C.cam, d = cam.position.distanceTo(hero.G.position); V.set(s.x, s.y + 2.05, s.z).project(cam); const vis = V.z < 1 && Math.abs(V.x) < 1.05 && Math.abs(V.y) < 1.05 && C.playing(); tag.hidden = !vis; if (vis) { tag.style.left = (V.x * 50 + 50) + '%'; tag.style.top = (50 - V.y * 50) + '%'; const t = other() + (mate.play ? '' : ' (resting)') + (d > 25 ? `, ${Math.round(d / 5) * 5} m` : ''); if (tag.textContent !== t) tag.textContent = t; tag.style.opacity = d > 25 ? .75 : 1; }
  }

  /* ---------- the menu ---------- */
  function paint() { $('duo').hidden = !online; const on = !!role; $('duo-off').hidden = on; $('duo-on').hidden = !on; $('duo-code').textContent = code; $('duo-code').parentElement.hidden = role !== 'host'; $('duo-go').hidden = !(live && mate && mate.hi && mate.begun); $('duo-go').textContent = `Go to ${mate && mate.name || 'the other one'}`; document.querySelectorAll('#heroes button').forEach((b, i) => { b.setAttribute('aria-pressed', i === kind || kind < 0 && i === 0); b.disabled = role === 'guest' && live; }); }
  function host() { code = get('code', ''); if (!/^[A-Z2-9]{5}$/.test(code)) { code = make(5); set('code', code); } role = 'host'; store({ role, code, level: C.level }); status('Getting your code ready…'); open(); }
  function join(v) { v = v.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (v.length !== 5) { $('duo-note').textContent = 'A code has 5 letters and numbers.'; return; } if (v === get('code', '')) { $('duo-note').textContent = 'That is your own code. The other player types it in.'; return; } code = v; role = 'guest'; mate = null; status('Looking for the other player…'); open(); }
  function leave() { const guest = role === 'guest' && C.slot; role = ''; store(null); clearTimeout(retry); if (con) try { con.close(); } catch (e) {} if (peer) peer.destroy(); peer = con = null; live = false; mate = null; if (hero) hero.G.visible = false; tag.hidden = true; if (guest) C.home(); else { status(''); C.changed(); } }
  $('duo-host').onclick = host; $('duo-join').onclick = () => join($('duo-in').value); $('duo-in').onkeydown = e => { if (e.key === 'Enter') join(e.target.value); }; $('duo-leave').onclick = leave; $('duo-go').onclick = e => { beside(); C.begin(e); };
  $('duo-link').onclick = async () => { const u = location.origin + location.pathname + '#' + code; try { await navigator.clipboard.writeText(u); $('duo-link').textContent = 'Copied'; } catch (e) { $('duo-say').textContent = u; } setTimeout(() => { $('duo-link').textContent = 'Copy invitation link'; }, 2500); };
  $('duo-name').value = name; $('duo-name').oninput = e => { name = text(e.target.value, 14); set('name', name); send({ t: 'name', n: name }); };
  document.querySelectorAll('#heroes button').forEach((b, i) => { b.onclick = () => { if (role === 'guest' && live) return; kind = i; set('hero', i); if (live && mate.hi) { mate.hero = 1 - i; dress(); send({ t: 'hero', k: i }); } paint(); C.myHero(i); }; });
  const D = window.DUO; if (online && D && D.code) { role = D.role; code = D.code; fresh = role === 'guest' && C.fresh; store({ role, code, level: C.level }); $('admin').open = $('duo').open = true; status('Finding the other player again…'); open(); } else paint();
  { const h = location.hash.slice(1).toUpperCase(); if (online && !role && /^[A-Z2-9]{5}$/.test(h)) { $('admin').open = $('duo').open = true; $('duo-in').value = h; $('duo-note').textContent = 'You are invited. Press Join.'; } }

  return {
    say: m => send({ ...m, t: 'x' }), step, paint, mate: () => live && mate && mate.hi ? mate : null, playing: () => !!role && !!mate, paired: () => !!role, guest: () => role === 'guest' && live, seen: () => live && mate && mate.hi && mate.s && mate.begun && hero && hero.G.visible ? { x: mate.s.x, y: mate.s.y, z: mate.s.z, yaw: mate.s.yaw, pitch: mate.s.pitch, spd: mate.s.spd < .25 ? 0 : mate.s.spd, air: mate.air, fly: mate.fly, lamp: mate.lamp, kind: mate.hero, touch: mate.touch || 0 } : null, scene: i => { if (mate && mate.hi) send({ t: 'scene', i }); }, who: () => other(), at: () => live && mate && mate.hi && mate.begun ? mate.at : null, shot: p => send({ t: 'shot', x: p.x, y: p.y, z: p.z }), hitFar: i => send({ t: 'hit', i }), rain: () => send({ t: 'rain' }), woke: () => send({ t: 'woke' }), portal: p => send({ t: 'portal', x: p.x, y: p.y, z: p.z }), kind: () => Math.max(0, kind), marker: () => live && mate && mate.s && mate.begun ? mate.s : null,
    moved(level) { if (role) store({ role, code, level }); }, unready() { ready = false; },
    // What the way on says while two play: both must have passed, and both must be done choosing.
    gate() { if (!role || !mate) return null; if (!live) return Date.now() - gone > 20000 ? { text: `Go on without ${other()}`, press() { C.leaveOn(); } } : { text: `Waiting for ${other()} to come back…`, press: null };
      if (!mate.done) return { text: `Waiting for ${other()} at the portal…`, press: null }; if (ready) return { text: `Waiting for ${other()} to be ready…`, press: null }; return { text: `Step into level ${C.level + 1} together`, press() { ready = true; C.changed(); } }; },
    both: () => ready && live && !!mate && mate.ready && mate.done
  };
}
