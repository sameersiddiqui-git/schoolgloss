/* Energy strip: two crossing bands scroll in opposite directions; scroll speed boosts them,
   scrolling up flips them, hover slows them; tilt eases open as the strip passes through the viewport. */
SG.on(SG => {
  const root = SG.$('.s-energy'); if (!root) return;
  const G = window.gsap;
  const bands = SG.$$('[data-energy-band]', root).map(band => {
    const track = SG.$('.s-energy__track', band), group = SG.$('.s-energy__group', band);
    return { band, track, group, dir: +band.dataset.dir, figW: +band.dataset.figW, x: 0, P: 0, slow: 1 };
  });

  function layout() {
    bands.forEach(b => {
      SG.$$('.s-energy__group[aria-hidden]', b.track).forEach(n => n.remove());
      b.P = b.group.offsetWidth || 1; // offsetWidth ignores the band's rotation
      const need = b.band.offsetWidth + b.P * 2;
      for (let w = b.P; w < need; w += b.P) {
        const c = b.group.cloneNode(true); c.setAttribute('aria-hidden', 'true'); b.track.appendChild(c);
      }
      // Start where the Figma frame shows the band (its centre lines up with the same word)
      const pad = innerWidth <= 640 ? 18 : 24;
      const x0 = b.band.offsetWidth / 2 - (b.figW / 2 - pad);
      b.x = ((x0 % b.P) + b.P) % b.P - b.P;
      b.track.style.transform = `translate3d(${b.x}px,0,0)`;
    });
  }
  layout();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  let rw = innerWidth; addEventListener('resize', () => { if (innerWidth !== rw) { rw = innerWidth; layout(); } });
  if (SG.reduce) return;

  bands.forEach(b => {
    b.band.addEventListener('pointerenter', () => { b.target = .25; });
    b.band.addEventListener('pointerleave', () => { b.target = 1; });
    b.target = 1;
  });

  let visible = false, raf = 0, last = 0, lastY = scrollY, vel = 0, sign = 1;
  const BASE = 70; // px per second
  function tick(t) {
    const dt = Math.min(.05, (t - (last || t)) / 1000); last = t;
    const y = scrollY, dy = y - lastY; lastY = y;
    if (dy) sign = dy > 0 ? 1 : -1;
    vel += ((dt ? Math.abs(dy) / dt : 0) - vel) * .12;
    const boost = 1 + Math.min(vel / 260, 6);
    bands.forEach(b => {
      b.slow += (b.target - b.slow) * .08;
      b.x += b.dir * sign * BASE * boost * b.slow * dt;
      if (b.x > 0) b.x -= b.P; else if (b.x < -b.P) b.x += b.P;
      b.track.style.transform = `translate3d(${b.x}px,0,0)`;
    });
    raf = visible ? requestAnimationFrame(tick) : 0;
  }
  new IntersectionObserver(es => {
    visible = es[0].isIntersecting;
    if (visible && !raf) { last = 0; lastY = scrollY; raf = requestAnimationFrame(tick); }
  }).observe(root);

  if (!G || !window.ScrollTrigger) return;
  // Entrance: bands sweep in from opposite sides
  bands.forEach((b, k) => G.from(b.band, { x: k ? 900 : -900, opacity: 0, duration: 1.2, ease: 'power4.out',
    scrollTrigger: { trigger: root, start: 'top 85%', once: true } }));
  // Signature: the X opens up while scrolling past (centred = Figma's ±5°)
  bands.forEach(b => G.fromTo(b.band, { rotation: -b.dir * 2 }, { rotation: -b.dir * 8, ease: 'none',
    scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: .6 } }));
});
