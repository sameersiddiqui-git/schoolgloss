/* Bag · renders SG.bag (js/site.js): qty − / +, remove, subtotal, empty state. Re-renders on 'sg:bag-change'. */
SG.on(SG => {
  const sec = SG.$('.bag'); if (!sec || !SG.bag) return;
  const list = SG.$('[data-bag-lines]', sec), empty = SG.$('[data-bag-empty]', sec);
  const summary = SG.$('[data-bag-summary]', sec), checkout = SG.$('[data-bag-checkout]', sec);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const money = SG.bag.money;
  function render() {
    const lines = SG.bag.lines();
    empty.hidden = lines.length > 0;
    list.hidden = !lines.length;
    summary.classList.toggle('is-empty', !lines.length);
    checkout.toggleAttribute('aria-disabled', !lines.length);
    list.innerHTML = lines.map(l => `
      <li class="bag__line" data-id="${esc(l.id)}">
        <a class="bag__thumb" href="${esc(l.url)}" tabindex="-1" aria-hidden="true"><img src="${esc(l.img)}" alt=""></a>
        <div class="bag__info">
          <h2 class="bag__name"><a href="${esc(l.url)}">${esc(l.name)}</a></h2>
          <p class="bag__desc">${esc(l.sub)}</p>
          <p class="bag__each">${money(l.price)} each</p>
        </div>
        <div class="bag__qty" role="group" aria-label="Quantity of ${esc(l.name)}">
          <button type="button" data-bag-step="-1" aria-label="One less ${esc(l.name)}"><img src="assets/04-pencil/minus.svg" alt="" width="16" height="16"></button>
          <output>${l.qty}</output>
          <button type="button" data-bag-step="1" aria-label="One more ${esc(l.name)}"${l.qty >= 99 ? ' disabled' : ''}><img src="assets/04-pencil/plus.svg" alt="" width="16" height="16"></button>
        </div>
        <p class="bag__total">${money(l.price * l.qty)}</p>
        <button type="button" class="bag__remove" data-bag-remove aria-label="Remove ${esc(l.name)}">Remove</button>
      </li>`).join('');
    SG.$('[data-bag-items]', sec).textContent = SG.bag.count();
    SG.$('[data-bag-subtotal]', sec).textContent = money(SG.bag.total());
  }
  list.addEventListener('click', e => {
    const line = e.target.closest('.bag__line'); if (!line) return;
    const id = line.dataset.id, cur = (SG.bag.lines().find(l => l.id === id) || {}).qty || 0;
    const step = e.target.closest('[data-bag-step]');
    if (step) {
      const d = +step.dataset.bagStep;
      SG.bag.set(id, cur + d);
      // keep keyboard focus on the same control after the re-render
      const again = SG.$(`.bag__line[data-id="${id}"] [data-bag-step="${d}"]`, list);
      (again || SG.$('[data-bag-step], .bag__empty a', sec) || list).focus();
    } else if (e.target.closest('[data-bag-remove]')) {
      SG.bag.set(id, 0);
      const next = SG.$('[data-bag-remove]', list) || SG.$('.bag__empty a', sec);
      if (next) next.focus();
    }
  });
  checkout.addEventListener('click', e => { if (checkout.hasAttribute('aria-disabled')) e.preventDefault(); });
  document.addEventListener('sg:bag-change', render);
  render();
});
