/* 08 · See it — reel cards fan out from a stack, idle float, lightbox of the still on click */
SG.on(SG => {
  const root = SG.$('.s-reels'); if (!root) return;
  const slots = SG.$$('[data-reel-slot]', root);
  const deck = SG.$('.s-reels__deck', root);

  if (!SG.reduce && window.gsap) {
    // Signature motion: the three reels start as one stacked card and deal out like a hand
    const side = [slots[0], slots[1]], main = slots[2];
    gsap.set(side[0], { x: () => deck.offsetWidth * .28, rotation: 9, y: 40, opacity: 0 });
    gsap.set(side[1], { x: () => -deck.offsetWidth * .28, rotation: -9, y: 40, opacity: 0 });
    gsap.set(main, { y: 120, scale: .85, opacity: 0 });
    const tl = gsap.timeline({ paused: true });
    tl.to(main, { y: 0, scale: 1, opacity: 1, duration: .8, ease: 'back.out(1.7)' })
      .to(side, { x: 0, y: 0, rotation: 0, opacity: 1, duration: 1, ease: 'elastic.out(1, .65)', stagger: .08 }, '-=.35');
    ScrollTrigger.create({ trigger: deck, start: 'top 80%', once: true, onEnter: () => tl.play() });

    // idle float once dealt (slot-level y so card hover transforms stay independent)
    tl.eventCallback('onComplete', () => slots.forEach((s, i) =>
      gsap.to(s, { y: i === 2 ? -8 : -12, duration: 2.4 + i * .4, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: i * .3 })));
  }

  // Lightbox: shows the poster still (no video files exist in the design yet)
  const box = SG.$('.s-reels__box', root);
  if (!box || typeof box.showModal !== 'function') return;
  const img = SG.$('.s-reels__box-img', box), cap = SG.$('#s-reels-box-title', box);
  let opener = null;
  SG.$$('[data-reel]', root).forEach(btn => btn.addEventListener('click', () => {
    opener = btn;
    img.src = btn.dataset.src;
    img.alt = SG.$('.s-reels__poster', btn).alt;
    cap.textContent = btn.dataset.title;
    box.showModal();
    SG.$('.s-reels__box-close', box).focus();
  }));
  const close = () => box.close();
  SG.$('.s-reels__box-close', box).addEventListener('click', close);
  box.addEventListener('click', e => { if (e.target === box) close(); }); // click on backdrop
  box.addEventListener('close', () => opener && opener.focus());
});
