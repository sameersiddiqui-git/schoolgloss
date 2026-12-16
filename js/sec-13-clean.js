/* 06 · Why it’s clean — "Over 70%" counts up as its row lands (CSS handles the row/column sweep).
   Reduced motion / static: the number simply reads 70. */
SG.on(SG => {
  const sec = SG.$('.s-clean'); if (!sec || SG.reduce) return;
  const card = SG.$('.s-clean__card', sec);
  const num = SG.$('.s-clean__count', sec);
  if (!card || !num) return;
  const end = +num.dataset.count || 70;
  num.textContent = '0';
  let done = false;
  const run = () => {
    if (done) return; done = true;
    const t0 = performance.now() + 750, dur = 1100; // waits for row 2 to land
    const tick = now => {
      const p = Math.min(1, Math.max(0, (now - t0) / dur));
      num.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if (card.classList.contains('is-in')) run();
  else new MutationObserver((m, o) => { if (card.classList.contains('is-in')) { o.disconnect(); run(); } })
    .observe(card, { attributes: true, attributeFilter: ['class'] });
});
