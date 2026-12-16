/* 10 · Four bold bands — each band drifts as an endless marquee, neighbours in opposite directions.
   Scrolling gives the drift a gentle push (scrolling up reverses it); hovering a band slows it.
   Bands ease in from alternating sides the first time the section comes into view.
   Runs only while the section is on screen. Reduced motion / ?static=1: the Figma layout, still. */
SG.on(SG => {
  const sec = SG.$('.s-bands');
  if (!sec || SG.reduce) return;
  const PER = 8;                                    // one set = 4 words + 4 tiles
  const bands = SG.$$('.s-bands__band', sec).map(band => {
    const track = SG.$('.s-bands__track', band);
    const set = [...track.children].slice(0, PER).map(n => n.outerHTML).join('');
    while (track.children.length < PER * 5) track.insertAdjacentHTML('beforeend', set);
    const b = { band, track, dir: +band.dataset.dir || 1, off: 0, w: 1, slow: 1, slowTo: 1 };
    band.addEventListener('pointerenter', () => { b.slowTo = .25; });
    band.addEventListener('pointerleave', () => { b.slowTo = 1; });
    return b;
  });
  const measure = () => bands.forEach(b => { b.w = (b.track.children[PER].offsetLeft - b.track.children[0].offsetLeft) || 1; });
  measure(); addEventListener('resize', measure);
  if (document.fonts) document.fonts.ready.then(measure);

  sec.classList.add('is-armed');                    // CSS: bands start off to alternating sides
  let live = false, raf = 0, last = 0, lastY = scrollY, push = 0;
  new IntersectionObserver(([e]) => {
    live = e.isIntersecting;
    if (live) { sec.classList.add('is-on'); if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }
  }, { rootMargin: '80px 0px' }).observe(sec);

  addEventListener('scroll', () => { const d = scrollY - lastY; lastY = scrollY; push = Math.max(-6, Math.min(6, push + d * .04)); }, { passive: true });

  function loop(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    const u = Math.min(1, Math.max(.5, innerWidth / 1440));
    push *= Math.pow(.04, dt);                      // scroll push fades out within ~1s
    for (const b of bands) {
      b.slow += (b.slowTo - b.slow) * Math.min(1, dt * 6);
      const speed = 38 * u * b.slow * (1 + Math.abs(push)) * (push < -.4 ? -1 : 1);
      b.off = (b.off + b.dir * speed * dt) % b.w;
      if (b.off > 0) b.off -= b.w;
      b.track.style.transform = `translate3d(${b.off.toFixed(2)}px,0,0)`;
    }
    raf = live ? requestAnimationFrame(loop) : 0;
  }
});
