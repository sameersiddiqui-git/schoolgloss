/* 07 · Inside the triangle box —
   Desktop (≥1100): the anatomy pins; scrolling draws each callout in turn: tile pops, number + copy
   rise, the dashed leader line draws from the callout to the box, then its pink triangle point pops.
   Bookmarks fan out from a single stack as the note scrolls in. Hovering a callout pings its point.
   Reduced motion / static: everything shown in its final Figma state. */
SG.on(SG => {
  const sec = SG.$('.s-box'); if (!sec) return;
  const art = SG.$('.s-box__art', sec);

  // Hover / focus a callout → its point pings (works in every mode)
  SG.$$('.s-box__co', sec).forEach(co => {
    co.addEventListener('pointerenter', () => { art.dataset.hot = co.dataset.n; });
    co.addEventListener('pointerleave', () => { delete art.dataset.hot; });
  });

  if (SG.reduce || !window.gsap || !window.ScrollTrigger) return;
  const mm = gsap.matchMedia();

  mm.add('(min-width: 1100px)', () => {
    const stage = SG.$('.s-box__stage', sec);
    const img = SG.$('.s-box__img', sec);
    // image entrance (before the pin)
    gsap.fromTo(img, { y: 80, scale: .9, opacity: 0 }, { y: 0, scale: 1, opacity: 1, ease: 'power2.out',
      scrollTrigger: { trigger: stage, start: 'top bottom', end: 'top 45%', scrub: .5 } });

    const tl = gsap.timeline({ defaults: { ease: 'power2.out' },
      scrollTrigger: { trigger: stage, start: 'center 52%', end: '+=1500', pin: true, scrub: .6, anticipatePin: 1 } });
    [1, 2, 3, 4].forEach((n, i) => {
      const co = SG.$(`.s-box__co--${n}`, sec);
      const leader = SG.$(`.s-box__leader--${n}`, sec);
      const pt = SG.$(`.s-box__pt--${n}`, sec);
      const fromLeft = leader.dataset.from === 'left';
      const at = i * 1.1;
      tl.fromTo(SG.$('.s-box__tile', co), { scale: 0, rotation: fromLeft ? -30 : 30 }, { scale: 1, rotation: 0, duration: .35, ease: 'back.out(2.2)' }, at)
        .fromTo(SG.$('.s-box__num', co), { opacity: 0, x: fromLeft ? -24 : 24 }, { opacity: 1, x: 0, duration: .3 }, at + .1)
        .fromTo([SG.$('.s-box__co-h', co), SG.$('.s-box__co-p', co)], { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .3, stagger: .08 }, at + .15)
        .fromTo(leader, { clipPath: fromLeft ? 'inset(-4px 100% -4px 0)' : 'inset(-4px 0 -4px 100%)' },
          { clipPath: 'inset(-4px 0% -4px 0%)', duration: .5, ease: 'none' }, at + .3)
        .fromTo(pt, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: .25, ease: 'back.out(3)' }, at + .78);
    });
    tl.to({}, { duration: .4 }); // short hold before releasing the pin
  });

  mm.add('(max-width: 1099px)', () => {
    gsap.from(SG.$('.s-box__img', sec), { y: 50, opacity: 0, duration: 1, ease: 'power3.out',
      scrollTrigger: { trigger: SG.$('.s-box__img', sec), start: 'top 88%', once: true } });
    SG.$$('.s-box__co', sec).forEach((co, i) => {
      gsap.from(co, { y: 40, opacity: 0, duration: .8, delay: (i % 2) * .12, ease: 'power3.out',
        scrollTrigger: { trigger: co, start: 'top 90%', once: true } });
      gsap.from(SG.$('.s-box__tile', co), { scale: 0, rotation: -25, duration: .6, delay: (i % 2) * .12 + .15, ease: 'back.out(2.2)',
        scrollTrigger: { trigger: co, start: 'top 90%', once: true } });
    });
  });

  // Bookmarks fan out from the front card's position (all widths)
  const marks = SG.$('.s-box__marks', sec);
  const fan = gsap.timeline({ scrollTrigger: { trigger: marks, start: 'top 90%', end: 'center 55%', scrub: .6 } });
  fan.from('.s-box__bm--a', { x: 104 - 35.85, y: 27.01 - 41.77, rotation: 7 + 14.27, ease: 'power2.out' }, 0)
     .from('.s-box__bm--b', { x: 104 - 145.86, y: 27.01 - 24.77, rotation: 7 - 19.76, ease: 'power2.out' }, 0)
     .from('.s-box__bm--c', { y: 60, rotation: -6, ease: 'power2.out' }, 0);
});
