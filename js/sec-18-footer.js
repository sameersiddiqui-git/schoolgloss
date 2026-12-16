/* Footer V3 — sticker pile.
   1. Drop: when the footer scrolls into view the stickers fall from above and bounce to a stop (heavy triangles
      first, splashes, then the tiles, the pencil last). Plain rAF physics, no library.
   2. Play: every sticker can be grabbed and moved (mouse or touch). Let go and it keeps a little of the throw,
      then falls back to its resting height at the new spot; a tap without dragging makes it hop.
   Reduced motion / ?static=1: no drop (the pile is already in place); dragging still works, without the throw. */
SG.on(SG => {
  const foot = SG.$('.s-foot'); if (!foot) return;
  const pile = SG.$('[data-pile]', foot); if (!pile) return;
  const isStatic = document.documentElement.classList.contains('is-static');
  const calm = SG.reduce;
  const G = 3200, BOUNCE = .4, W = 1440, H = 420;

  // one body per sticker; it moves in stage pixels (the stage scales with the viewport)
  const bodies = SG.$$('.s-foot__drop', pile).map((d, i) => {
    const sh = SG.$('.s-foot__shape', d), w = sh.offsetWidth, h = sh.offsetHeight;
    const a = (parseFloat((sh.style.transform.match(/-?[\d.]+/) || [0])[0]) || 0) * Math.PI / 180;
    // spin around the sticker's own centre (the drop node sits on Figma's rotated top-left corner)
    const cx = w / 2 * Math.cos(a) - h / 2 * Math.sin(a), cy = w / 2 * Math.sin(a) + h / 2 * Math.cos(a);
    d.style.transformOrigin = `${cx}px ${cy}px`;
    const kind = d.classList.contains('s-foot__drop--tri') ? 0 : d.classList.contains('s-foot__drop--splash') ? 1 : d.classList.contains('s-foot__drop--pencil') ? 3 : 2;
    return { d, sh, i, kind, left: parseFloat(d.style.left) || 0, x: 0, y: 0, vx: 0, vy: 0, r: 0, vr: 0, wait: 0, live: false, drag: false };
  });
  const paint = b => { b.d.style.transform = `translate(${b.x.toFixed(1)}px,${b.y.toFixed(1)}px) rotate(${b.r.toFixed(2)}deg)`; };

  // ---- simulation loop (runs only while something is moving) ----
  let raf = 0, last = 0;
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
  function step(now) {
    const dt = Math.min(.033, (now - last) / 1000); last = now;
    let moving = false;
    for (const b of bodies) {
      if (!b.live || b.drag) continue;
      if (b.wait > 0) { b.wait -= dt; moving = true; if (b.wait <= 0) b.d.style.opacity = ''; continue; }
      // gravity down to the resting height (y = 0, the Figma layout), bounce, then rest
      b.vy += G * dt; b.y += b.vy * dt;
      if (b.y >= 0) { b.y = 0; b.vy = Math.abs(b.vy) > 140 ? -b.vy * BOUNCE : 0; b.vx *= .7; }
      // sideways: the rest of a throw, with friction, kept inside the stage
      b.x += b.vx * dt; b.vx *= Math.pow(.18, dt);
      const lo = -b.left - 60, hi = W - b.left - 60;
      if (b.x < lo) { b.x = lo; b.vx = Math.abs(b.vx) * .4; } else if (b.x > hi) { b.x = hi; b.vx = -Math.abs(b.vx) * .4; }
      // tilt springs back to the sticker's own angle
      b.vr += (-90 * b.r - 9 * b.vr) * dt; b.r += b.vr * dt;
      const done = b.y === 0 && b.vy === 0 && Math.abs(b.vx) < 8 && Math.abs(b.r) < .3 && Math.abs(b.vr) < 3;
      if (done) { b.vx = 0; b.r = 0; b.vr = 0; b.live = false; }
      else moving = true;
      paint(b);
    }
    raf = moving ? requestAnimationFrame(step) : 0;
  }

  // ---- 1. the drop ----
  if (!calm && !isStatic && 'IntersectionObserver' in window) {
    const order = [...bodies].sort((a, b) => a.kind - b.kind || a.i - b.i);
    bodies.forEach(b => { b.y = -(560 + (b.i % 5) * 70); b.r = (b.i % 2 ? 1 : -1) * (14 + (b.i * 7) % 22); b.d.style.opacity = '0'; paint(b); });
    const io = new IntersectionObserver(es => {
      if (!es[0].isIntersecting) return; io.disconnect();
      order.forEach((b, n) => { b.wait = .05 + n * .045 + (b.kind === 3 ? .2 : 0); b.live = true; });
      wake();
    }, { threshold: .15 });
    io.observe(pile);
  }

  // ---- 2. grab, move, throw ----
  let z = 10;
  const scale = () => pile.getBoundingClientRect().width / W || 1;
  bodies.forEach(b => {
    b.sh.style.touchAction = 'none'; b.sh.style.cursor = 'grab';
    b.sh.addEventListener('dragstart', e => e.preventDefault());
    b.sh.addEventListener('pointerdown', e => {
      if (e.button) return;
      e.preventDefault(); b.sh.setPointerCapture(e.pointerId);
      const k = scale(); let px = e.clientX, py = e.clientY, pt = performance.now(), moved = 0;
      b.drag = true; b.live = true; b.wait = 0; b.d.style.opacity = ''; b.vx = b.vy = 0;
      b.d.style.zIndex = ++z; b.d.classList.add('is-grab'); b.sh.style.cursor = 'grabbing';
      const move = ev => {
        const dx = (ev.clientX - px) / k, dy = (ev.clientY - py) / k, t = performance.now(), dts = Math.max(.008, (t - pt) / 1000);
        moved += Math.abs(dx) + Math.abs(dy);
        b.x += dx; b.y = Math.min(0, b.y + dy);             // the resting height is the floor
        b.vx = b.vx * .5 + dx / dts * .5; b.vy = b.vy * .5 + dy / dts * .5;
        b.r = Math.max(-18, Math.min(18, b.vx / 90));          // leans into the move
        px = ev.clientX; py = ev.clientY; pt = t; paint(b);
      };
      const up = () => {
        b.sh.removeEventListener('pointermove', move); b.sh.removeEventListener('pointerup', up); b.sh.removeEventListener('pointercancel', up);
        b.drag = false; b.d.classList.remove('is-grab'); b.sh.style.cursor = 'grab';
        if (moved < 4) { b.vy = -720; b.vx = 0; }                 // a tap: hop
        else if (calm) { b.vx = 0; b.vy = 0; }                    // no throw, just settle
        else { b.vx = Math.max(-1600, Math.min(1600, b.vx)); b.vy = Math.max(-1400, Math.min(900, b.vy)); }
        wake();
      };
      b.sh.addEventListener('pointermove', move); b.sh.addEventListener('pointerup', up); b.sh.addEventListener('pointercancel', up);
    });
  });
});
