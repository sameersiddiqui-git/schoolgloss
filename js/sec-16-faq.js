/* 11 · FAQ — every [data-faq] list on the page: one open at a time, smooth height (CSS grid rows), arrow-key navigation */
SG.on(SG => SG.$$('[data-faq]').forEach(list => {
  const items = SG.$$('.s-faq__item', list);
  const btns = items.map(it => SG.$('.s-faq__q button', it));

  const set = (it, open) => {
    it.classList.toggle('is-open', open);
    SG.$('.s-faq__q button', it).setAttribute('aria-expanded', open);
    const panel = SG.$('.s-faq__a', it);
    open ? panel.removeAttribute('inert') : panel.setAttribute('inert', '');
  };

  btns.forEach((b, i) => {
    b.addEventListener('click', () => {
      const willOpen = !items[i].classList.contains('is-open');
      items.forEach((it, j) => set(it, j === i && willOpen));
    });
    b.addEventListener('keydown', e => {
      const k = e.key; let n = null;
      if (k === 'ArrowDown') n = (i + 1) % btns.length;
      else if (k === 'ArrowUp') n = (i - 1 + btns.length) % btns.length;
      else if (k === 'Home') n = 0;
      else if (k === 'End') n = btns.length - 1;
      if (n !== null) { e.preventDefault(); btns[n].focus(); }
    });
  });
}));
