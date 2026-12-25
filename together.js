// together.js: when one of two players sets off a scene that is shown like a film, the other one is told so, sees it slide in from the right, and watches it at the same time.
// Afterwards both stand at the same place. Each scene is announced by its own file with TOGETHER.scene(id, {...}):
//   can()       may it still be shown here          load(), ready()   what must be there before it can begin (optional)
//   go(late)    begin it, late seconds in           ok()              is this a place the scene can begin from (optional)
//   at, face    where to stand if there is no room beside the other one, and what to look at
let TOGETHER = null;
function makeTogether(C) {
  const { P } = C, SCENES = {}, NOTICE = 1.15, SLIDE = .95, view = document.getElementById('view'), old = document.createElement('canvas'), note = document.createElement('div'); let next = null, slide = -1, noteT = 0;
  old.id = 'was'; old.hidden = true; note.id = 'saw'; note.setAttribute('aria-live', 'assertive'); view.after(old, note);
  const ease = k => k * k * (3 - 2 * k), now = () => performance.now() / 1000;
  function stand(q) {
    C.land(); const m = C.mate(); let ok = !!m && C.goTo(m.x, m.y, m.z, true) && (!q.ok || q.ok()); if (!ok && q.at) { const [x, y, z] = q.at; if (!C.goTo(x, y, z, true) || q.ok && !q.ok()) { P.x = x; P.z = z; P.y = P.eye = y; P.vy = 0; P.air = false; } }
    if (q.face) P.yaw = Math.atan2(P.x - q.face[0], P.z - q.face[1]); P.pitch = 0;
  }
  // The picture as it is now stays as a still and is pushed out to the left; the live picture follows it from the right.
  function turn() { C.draw(); old.width = view.width; old.height = view.height; old.style.imageRendering = view.style.imageRendering; old.getContext('2d').drawImage(view, 0, 0); old.hidden = false; slide = 0; move(0); }
  function move(k) { old.style.transform = `translateX(${-100 * k}%)`; view.style.transform = k < 1 ? `translateX(${100 - 100 * k}%)` : ''; if (k >= 1) { old.hidden = true; slide = -1; } }
  const drop = () => { next = null; };
  return {
    scene(id, q) { SCENES[id] = q; },
    // This player has set it off: tell the other one.
    call(id) { C.send(id); },
    // The other player has set it off.
    join(id) { const q = SCENES[id]; if (!q || next && next.id === id || !q.can()) return; next = { id, q, t0: now(), told: 0 }; C.closeBag(); },
    waiting: id => !!next && next.id === id, near: (x, z, r) => { const m = C.mate(); return !!m && Math.hypot(m.x - x, m.z - z) < r; },
    // Real seconds: runs also while a scene holds the player.
    step(dt, play, busy) {
      if (noteT > 0 && (noteT -= dt) <= 0) note.classList.remove('on'); if (slide >= 0) { slide += dt; move(ease(Math.min(1, slide / SLIDE))); }
      if (!next || !play) return; const n = next, q = n.q; if (q.load) q.load(); if (busy) return; if (!q.can()) { drop(); return; }
      if (!n.told) { n.told = now(); note.textContent = `${C.name()} saw something`; note.classList.add('on'); noteT = NOTICE + SLIDE + 1.1; C.chime(); return; }
      const w = now() - n.told; if (w < NOTICE || q.ready && !q.ready() && w < 9) return; const late = now() - n.t0; next = null; turn(); stand(q); q.go(late < 6 ? late : 0); C.rest();
    },
    state: () => [next && next.id, slide, noteT]
  };
}
