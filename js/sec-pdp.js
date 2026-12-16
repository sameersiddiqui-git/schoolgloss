/* PDP · photo thumbnails (cross-fade) + "Add to bag — $x" follows the quantity */
SG.on(SG => {
  const sec = SG.$('.pdp'); if (!sec) return;
  const imgs = SG.$$('.pdp__img', sec), thumbs = SG.$$('.pdp__thumb', sec);
  thumbs.forEach(t => t.addEventListener('click', () => {
    const i = +t.dataset.show;
    imgs.forEach(im => im.classList.toggle('is-active', +im.dataset.i === i));
    thumbs.forEach(b => b.setAttribute('aria-pressed', b === t ? 'true' : 'false'));
  }));
  const add = SG.$('[data-add]', sec), label = add && SG.$('[data-add-label]', add);
  if (!label) return;
  const price = parseFloat(add.dataset.price) || 0;
  const show = q => { label.textContent = `Add to bag — $${(price * q).toFixed(2)}`; };
  sec.addEventListener('sg:qty', e => {
    // while "Added to bag ✓" shows, site.js restores the old label after 1.6s: apply the new total after that
    if (add.classList.contains('is-added')) setTimeout(() => show(e.detail), 1700); else show(e.detail);
  });
});
