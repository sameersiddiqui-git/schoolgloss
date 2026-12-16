/* 05 Holiday gift edit + rail: slide carousel with arrows, drag/swipe, keyboard (CSS crossfade, no autoplay) */
SG.on(SG => {
  const root = SG.$('.s-gift'); if (!root) return;
  const vp = SG.$('[data-gift-viewport]', root);
  const slides = SG.$$('.s-gift__slide', root);
  const live = SG.$('[data-gift-live]', root);
  const prevBtn = SG.$('[data-gift-prev]', root), nextBtn = SG.$('[data-gift-next]', root);
  const G = window.gsap, anim = !SG.reduce && !!G;
  let i = 0, busy = false, timer = null, inView = false, hovered = false;

  const parts = s => ({ copy: SG.$$('.s-gift__copy > *', s), photo: SG.$('.s-gift__right', s), tris: SG.$$('.s-gift__tri', s) });
  const setA11y = () => slides.forEach((s, k) => {
    const on = k === i;
    s.classList.toggle('is-active', on);
    s.setAttribute('aria-hidden', on ? 'false' : 'true');
    SG.$$('a,button', s).forEach(el => on ? el.removeAttribute('tabindex') : el.setAttribute('tabindex', '-1'));
  });

  function go(n, dir) {
    if (slides.length < 2 || busy) return;
    const next = (n + slides.length) % slides.length; if (next === i) return;
    dir = dir || (next > i ? 1 : -1);
    const from = slides[i], to = slides[next], a = parts(from), b = parts(to);
    i = next; setA11y();
    live.textContent = `Slide ${i + 1} of ${slides.length}: ` + SG.$('.s-gift__title', to).textContent.replace(/\s+/g, ' ').trim();
    if (!anim) return;
    busy = true;
    from.style.visibility = 'visible'; from.style.zIndex = 1; to.style.zIndex = 2;
    const tl = G.timeline({ defaults: { ease: 'power3.out' }, onComplete() {
      from.style.visibility = ''; from.style.zIndex = ''; to.style.zIndex = '';
      G.set([a.copy, a.photo], { clearProps: 'opacity,transform' }); busy = false;
    } });
    tl.to(a.copy, { y: -24, opacity: 0, duration: .35, stagger: .03, ease: 'power2.in' }, 0)
      .to(a.photo, { xPercent: -25 * dir, duration: .8, ease: 'power3.inOut' }, 0)
      .fromTo(b.photo, { xPercent: 100 * dir }, { xPercent: 0, duration: .8, ease: 'power3.inOut' }, 0)
      .fromTo(b.copy, { y: 34, opacity: 0 }, { y: 0, opacity: 1, duration: .55, stagger: .05, ease: 'back.out(1.6)' }, .3)
      .fromTo(b.tris, { opacity: 0 }, { opacity: 1, duration: .8, clearProps: 'opacity' }, .3);
  }
  const step = d => { go(i + d, d); restart(); };
  prevBtn.addEventListener('click', () => step(-1));
  nextBtn.addEventListener('click', () => step(1));
  root.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
  });

  // Drag / swipe
  let x0 = null, dx = 0, pid = null;
  vp.addEventListener('pointerdown', e => {
    if (e.button !== 0 || busy || e.target.closest('a,button')) return;
    x0 = e.clientX; dx = 0; pid = e.pointerId;
  });
  addEventListener('pointermove', e => {
    if (x0 === null || e.pointerId !== pid) return;
    dx = e.clientX - x0;
    if (Math.abs(dx) > 6) { vp.classList.add('is-dragging'); try { vp.setPointerCapture(pid); } catch (_) {} }
    if (anim) G.set(parts(slides[i]).photo, { x: dx * .35 });
  });
  const end = () => {
    if (x0 === null) return;
    vp.classList.remove('is-dragging');
    if (anim) G.to(parts(slides[i]).photo, { x: 0, duration: .5, ease: 'power3.out' });
    if (Math.abs(dx) > 60) step(dx < 0 ? 1 : -1);
    x0 = null; dx = 0;
  };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
  vp.addEventListener('click', e => { if (vp.classList.contains('is-dragging')) e.preventDefault(); }, true);

  // Autoplay while visible, paused on hover / focus
  function restart() {
    clearInterval(timer);
    // calm: no autoplay — visitors move the slides themselves
  }
  root.addEventListener('pointerenter', () => { hovered = true; restart(); });
  root.addEventListener('pointerleave', () => { hovered = false; restart(); });
  root.addEventListener('focusin', restart); root.addEventListener('focusout', () => setTimeout(restart, 0));
  new IntersectionObserver(es => { inView = es[0].isIntersecting; restart(); }, { threshold: .35 }).observe(root);
  document.addEventListener('visibilitychange', () => { inView = !document.hidden && inView; restart(); });
  setA11y();

  if (!anim) return;
  // Signature: photo settles from a zoom as the banner scrolls through; triangles drift
  G.fromTo(SG.$$('.s-gift__photo', root), { scale: 1.18, yPercent: -4 }, { scale: 1, yPercent: 4, ease: 'none',
    scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: true } });
});
