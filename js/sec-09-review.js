/* 06 Review split: review pager (cycles when there is more than one review), sticker stamp trigger, scroll drift */
SG.on(SG => {
  const root = SG.$('.s-review'); if (!root) return;
  const G = window.gsap;
  const slides = SG.$$('.s-review__slide', root);
  const pager = SG.$('[data-review-pager]', root);

  // Sticker stamp + entrance trigger
  if (SG.reduce || !('IntersectionObserver' in window)) root.classList.add('is-in');
  else {
    const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { root.classList.add('is-in'); io.disconnect(); } }, { threshold: .3 });
    io.observe(root);
  }

  // Pager: Figma shows one review with three pager marks. With one slide the marks stay decorative;
  // add more <figure class="s-review__slide"> blocks and they become a working, auto-advancing pager.
  if (slides.length > 1) {
    const DUR = 5000;
    let i = 0, timer = null, hovered = false;
    pager.removeAttribute('aria-hidden'); pager.setAttribute('role', 'group'); pager.setAttribute('aria-label', 'Choose review');
    pager.innerHTML = '';
    const dots = slides.map((s, k) => {
      s.setAttribute('aria-label', `Review ${k + 1} of ${slides.length}`);
      const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', `Show review ${k + 1}`);
      b.addEventListener('click', () => { go(k, k < i ? -1 : 1); restart(); });
      pager.appendChild(b); return b;
    });
    if (!SG.reduce) { pager.classList.add('is-live'); pager.style.setProperty('--dur', DUR + 'ms'); }
    const show = () => {
      slides.forEach((s, k) => { s.classList.toggle('is-active', k === i); s.setAttribute('aria-hidden', k === i ? 'false' : 'true'); });
      dots.forEach((d, k) => { d.classList.toggle('is-active', k === i); d.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    };
    const box = SG.$('[data-review-slides]', root);
    function go(n, dir) {
      const from = slides[i]; i = (n + slides.length) % slides.length; const to = slides[i];
      if (from === to) return;
      // swipe: the old quote slides out one way, the new one slides in from the other
      box.style.setProperty('--dir', dir || 1);
      slides.forEach(s => s.classList.remove('is-out'));
      from.classList.add('is-out');
      // restart the fill animation on the active mark
      dots[i].classList.remove('is-active'); void dots[i].offsetWidth;
      show();
      if (G && !SG.reduce) {
        from.style.visibility = 'visible';
        G.to(from.children, { y: -16, opacity: 0, duration: .3, stagger: .04, ease: 'power2.in',
          onComplete() { from.style.visibility = ''; G.set(from.children, { clearProps: 'all' }); } });
        G.fromTo(to.children, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .08, delay: .25, ease: 'power3.out' });
      }
    }
    function restart() {
      clearInterval(timer);
      // auto-advance for everyone (reduced-motion users get an instant switch, no slide); off only in ?static screenshots
      if (document.documentElement.classList.contains('is-static') || hovered) return;
      timer = setInterval(() => go(i + 1, 1), DUR);
    }
    // pause only while the reader is on the quote card (not the whole section)
    const cardEl = SG.$('.s-review__card', root);
    cardEl.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; hovered = true; restart(); });
    cardEl.addEventListener('pointerleave', e => { if (e.pointerType !== 'mouse') return; hovered = false; restart(); });
    root.addEventListener('focusin', e => { if (!e.target.matches(':focus-visible')) return; hovered = true; restart(); });  // keyboard focus only; a dot click keeps it rolling
    root.addEventListener('focusout', () => { hovered = false; restart(); });
    // swipe on the quote card
    let x0 = null;
    const card = SG.$('.s-review__card', root);
    card.addEventListener('pointerdown', e => { x0 = e.clientX; });
    card.addEventListener('pointerup', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 50) { go(i + (e.clientX < x0 ? 1 : -1), e.clientX < x0 ? 1 : -1); restart(); } x0 = null; });
    root.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { go(i + 1, 1); restart(); }
      if (e.key === 'ArrowLeft') { go(i - 1, -1); restart(); }
    });
    show(); restart();
  }

  if (SG.reduce || !G || !window.ScrollTrigger) return;
  // Signature: photo ▲▼ and pink quote drift apart then lock together as the section crosses the viewport
  const mm = gsap.matchMedia();
  mm.add('(min-width: 861px)', () => {
    SG.$$('[data-review-drift]', root).forEach(el => {
      const d = +el.dataset.reviewDrift;
      G.fromTo(el, { x: 60 * d }, { x: -60 * d, ease: 'none',
        scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: .8 } });
    });
  });
});
