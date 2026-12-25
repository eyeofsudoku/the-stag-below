// circle-view.js: when the last of the nine has fallen, the view rises above the lid, watches the stone give way, and comes back to exactly where it was.
function makeCircleView(C) {
  const { P, cam, scene, S } = C, H = HOLE, V = THREE.Vector3, ease = t => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
  const WAIT = 1.1, UP = 2.4, BACK = 6.9, END = 9.3; // seconds after the last fall: leaves the eyes, is above, turns home, is home
  const from = new V(), via = new V(), top = new V(), at = new V(H.x, H.y, H.z), a = new THREE.Quaternion(), b = new THREE.Quaternion(), look = new THREE.Matrix4(), up = new V();
  let t = -1, seen = 0, on = false, k = 0, me = null, kind = -1;
  // No stone between two points: under the roof, over the floor, clear of the standing stones.
  const free = (p, q) => { for (let i = 0; i <= 24; i++) { const u = i / 24, x = lerp(p.x, q.x, u), y = lerp(p.y, q.y, u), z = lerp(p.z, q.z, u), c = cave(x, z); if (c[0] >= -.25 || y > c[2] - .5 || y < c[1] + .3) return false; for (const o of posts) if (y < o.y1 + .3 && y > o.y0 && Math.hypot(o.x - x, o.z - z) < o.r + .25) return false; for (const o of boxes) if (y > o.y0 - .2 && y < o.y1 + .2 && x > o.x0 - .2 && x < o.x1 + .2 && z > o.z0 - .2 && z < o.z1 + .2) return false; } return true; };
  const end = () => { if (on) document.body.classList.remove('cine'); on = false; t = -1; k = 0; if (me) me.G.visible = false; };
  function plan() { // the way there: level with the eyes towards the middle, and then up
    from.copy(cam.position); const dx = from.x - H.x, dz = from.z - H.z, d = Math.hypot(dx, dz) || 1, nx = d > .05 ? dx / d : 0, nz = d > .05 ? dz / d : 1;
    via.set(H.x + nx * Math.min(d, 6.2), from.y + .35, H.z + nz * Math.min(d, 6.2)); let h = 6.6; do { top.set(H.x + nx * 2.1, H.y + h, H.z + nz * 2.1); h -= .4; } while (h > 4 && !free(via, top)); return free(from, via) && free(via, top);
  }
  function hero() { if (kind !== C.kind()) { kind = C.kind(); if (me) scene.remove(me.G); me = makeHero(kind); me.G.traverse(o => { o.frustumCulled = false; }); scene.add(me.G); } }
  return {
    // The last one is down. Only for the player whose shot it was, never with little movement asked for.
    start(late = 0) { if (!C.calm && t < 0) { t = seen = Math.min(late, WAIT); hero(); me.G.visible = false; } },
    busy: () => on, stow: () => t > WAIT - .7 && t < END - .3 && !C.away(), // the arm with the lantern goes down before the view leaves
    k: () => k, skip() { if (on && t > WAIT + .6 && t < BACK) t = Math.max(t, BACK); },
    camera(dt) {
      if (t < 0) return false; t += dt; seen += dt; if (t < WAIT) return false;
      if (!on) { if (C.away() || !plan()) { t = -1; return false; } on = true; document.body.classList.add('cine'); S.swell(6.5, .06, -3); }
      if (t > END) { end(); return false; }
      k = t < BACK ? ease((t - WAIT) / UP) : 1 - ease((t - BACK) / (END - BACK)); from.copy(cam.position); a.copy(cam.quaternion);
      const v = 1 - k, sink = ease((seen - WAIT - 1.6) / 4.4) * 1.5, w = v * v, m = 2 * v * k; cam.position.set(from.x * w + via.x * m + top.x * k * k, from.y * w + via.y * m + (top.y - sink) * k * k, from.z * w + via.z * m + top.z * k * k);
      const roll = .05 * Math.sin(t * 27) * clamp(1 - Math.abs(seen - 4.2) / 1.3); b.setFromRotationMatrix(look.lookAt(top, at, up.set(roll * .25, 1, 0))); cam.quaternion.slerpQuaternions(a, b, k);
      me.G.position.set(P.x, P.y, P.z); me.G.rotation.y = P.yaw + Math.PI; me.pose(dt, t, { spd: 0, air: false, fly: false, pitch: P.pitch, lamp: C.lamp() }); me.G.visible = cam.position.distanceTo(from) > 1.5; return true;
    }
  };
}
