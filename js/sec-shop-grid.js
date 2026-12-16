/* Shop · filter chips (All / Pencils / Tins / Charms / Gifts). shop.html#pencils (etc.) opens pre-filtered. */
SG.on(SG => {
  const sec = SG.$('.shop-grid'); if (!sec) return;
  const btns = SG.$$('[data-filter]', sec), cards = SG.$$('[data-cat]', sec), live = SG.$('[data-shop-live]', sec);
  function apply(f, announce) {
    if (!btns.some(b => b.dataset.filter === f)) f = 'all';
    btns.forEach(b => b.setAttribute('aria-pressed', b.dataset.filter === f ? 'true' : 'false'));
    let n = 0;
    cards.forEach(c => { const on = f === 'all' || c.dataset.cat === f; c.hidden = !on; if (on) { n++; c.classList.add('is-in'); } });
    if (announce) live.textContent = `${n} product${n === 1 ? '' : 's'} shown`;
  }
  btns.forEach(b => b.addEventListener('click', () => {
    apply(b.dataset.filter, true);
    history.replaceState(null, '', b.dataset.filter === 'all' ? location.pathname : '#' + b.dataset.filter);
  }));
  const fromHash = () => apply(location.hash.slice(1) || 'all', false);
  addEventListener('hashchange', fromHash); fromHash();
});
