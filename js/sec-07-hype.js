/* 04 Worth the hype: looping product rail (arrows, drag/swipe, keyboard) + front-end add-to-bag */
SG.on(SG => {
  const root = SG.$('.s-hype'); if (!root) return;
  const rail = SG.$('[data-hype-rail]', root), track = SG.$('[data-hype-track]', root);
  const live = SG.$('[data-hype-live]', root);
  const G = window.gsap, anim = !SG.reduce && !!G;
  const originals = SG.$$('.s-hype__card', track);

  // One cloned set so the loop never shows a gap; clones skip the reveal and stay out of the tab order until visible
  originals.forEach(c => {
    const k = c.cloneNode(true);
    k.removeAttribute('data-reveal'); k.removeAttribute('style'); k.dataset.clone = '';
    track.appendChild(k);
  });
  const cards = () => [...track.children];
  const step = () => { const c = track.children[0], g = parseFloat(getComputedStyle(track).columnGap) || 16; return c.offsetWidth + g; };
  const perView = () => Math.max(1, Math.ceil((rail.offsetWidth - 2) / step()));
  function syncInert() {
    const n = perView();
    cards().forEach((c, k) => {
      const off = k >= n;
      c.inert = off; off ? c.setAttribute('aria-hidden', 'true') : c.removeAttribute('aria-hidden');
    });
  }
  const setX = x => { track.style.transform = x ? `translate3d(${x}px,0,0)` : ''; };
  let busy = false;
  function next(fromX = 0) {
    if (busy) return; busy = true;
    const s = step();
    const done = () => { track.appendChild(track.children[0]); setX(0); busy = false; syncInert(); };
    if (!anim) return done();
    G.fromTo(track, { x: fromX }, { x: -s, duration: .65, ease: 'power3.inOut', onComplete() { G.set(track, { clearProps: 'transform' }); done(); } });
  }
  function prev(fromX = 0) {
    if (busy) return; busy = true;
    const s = step();
    track.insertBefore(track.lastElementChild, track.children[0]);
    const done = () => { setX(0); busy = false; syncInert(); };
    if (!anim) return done();
    G.fromTo(track, { x: fromX - s }, { x: 0, duration: .65, ease: 'power3.inOut', onComplete() { G.set(track, { clearProps: 'transform' }); done(); } });
  }
  SG.$('[data-hype-next]', root).addEventListener('click', () => next());
  SG.$('[data-hype-prev]', root).addEventListener('click', () => prev());
  rail.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
  });

  // Drag / swipe
  let x0 = null, dx = 0, pid = null, dragged = false;
  rail.addEventListener('pointerdown', e => {
    if (e.button !== 0 || busy || e.target.closest('button')) return;
    x0 = e.clientX; dx = 0; pid = e.pointerId; dragged = false;
  });
  rail.addEventListener('pointermove', e => {
    if (x0 === null || e.pointerId !== pid) return;
    dx = e.clientX - x0;
    if (!dragged && Math.abs(dx) > 6) { dragged = true; rail.classList.add('is-dragging'); try { rail.setPointerCapture(pid); } catch (_) {} }
    if (dragged) setX(Math.max(-step(), Math.min(step(), dx)));
  });
  const end = () => {
    if (x0 === null) return;
    rail.classList.remove('is-dragging');
    const d = dx; x0 = null; dx = 0;
    if (!dragged) return;
    if (d < -50) next(d);
    else if (d > 50) prev(d);
    else if (anim) G.fromTo(track, { x: d }, { x: 0, duration: .4, ease: 'power3.out', onComplete: () => G.set(track, { clearProps: 'transform' }) });
    else setX(0);
  };
  rail.addEventListener('pointerup', end); rail.addEventListener('pointercancel', end);
  rail.addEventListener('click', e => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true);
  rail.addEventListener('dragstart', e => e.preventDefault());

  // Add to bag (front-end only): button confirms, product hops, document gets an 'sg:add-to-bag' event
  track.addEventListener('click', e => {
    const b = e.target.closest('.s-hype__add'); if (!b || b.classList.contains('is-added')) return;
    const name = b.dataset.product, card = b.closest('.s-hype__card');
    b.classList.add('is-added'); b.textContent = 'Added to bag ✓';
    card.classList.remove('is-bump'); void card.offsetWidth; card.classList.add('is-bump');
    live.textContent = `${name} added to bag`;
    document.dispatchEvent(new CustomEvent('sg:add-to-bag', { detail: { name, price: SG.$('.s-hype__price', card).textContent } }));
    document.dispatchEvent(new CustomEvent('sg:bag-add', { detail: { qty: 1, name } })); // SG.bag (js/site.js)
    setTimeout(() => { b.classList.remove('is-added'); b.textContent = 'Add to bag'; card.classList.remove('is-bump'); }, 1800);
  });

  syncInert();
  let rw = innerWidth; addEventListener('resize', () => { if (innerWidth !== rw) { rw = innerWidth; syncInert(); } });
});
