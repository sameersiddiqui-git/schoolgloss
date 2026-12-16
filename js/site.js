/* School Gloss — shared site behaviour for every page:
   SG.bag (front-end bag in localStorage), add-to-bag buttons, qty steppers, accordions, email forms.
   Checkout is not connected yet: the bag page says so plainly. */
(function () {
  const PRODUCTS = {
    'the-pencil':         { name: 'The Pencil', sub: 'Strawberry · lip gloss pencil', price: 9.99,  img: 'assets/07-hype/p-pencil.webp',     url: 'the-pencil.html' },
    'watermelon-shimmer': { name: 'Watermelon Shimmer', sub: 'Watermelon · shimmer', price: 10.99, img: 'assets/07-hype/p-watermelon.webp', url: 'watermelon-shimmer.html' },
    'tiny-tins':          { name: 'Tiny Tins', sub: '3 flavours', price: 12.99, img: 'assets/07-hype/p-tins.webp',       url: 'tiny-tins.html' },
    'pencil-charm':       { name: 'Pencil Charm', sub: 'Clip-on holder', price: 5.49,  img: 'assets/07-hype/p-charm.webp',      url: 'pencil-charm.html' },
    'gift-tin':           { name: 'The Gift-Tin', sub: 'Two pencil glosses + play foam', price: 19.99, img: 'assets/05-gift/gift-tins.webp', url: 'gift-sets.html' }
  };
  const ALIAS = { 'the pencil': 'the-pencil', 'watermelon': 'watermelon-shimmer', 'watermelon shimmer': 'watermelon-shimmer',
    'tiny tins': 'tiny-tins', 'pencil charm': 'pencil-charm', 'the charm': 'pencil-charm', 'gift-tin': 'gift-tin', 'the gift-tin': 'gift-tin' };
  const KEY = 'sg-bag-v1';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (_) { return {}; } };
  let items = load();                       // { id: qty }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (_) {} render(); };
  const money = v => '$' + v.toFixed(2);

  const bag = {
    PRODUCTS, money,
    idOf: name => ALIAS[String(name || '').trim().toLowerCase()] || (PRODUCTS[name] ? name : null),
    add(id, qty = 1) { if (!PRODUCTS[id]) return; items[id] = Math.min(99, (items[id] || 0) + qty); save(); },
    set(id, qty) { if (qty <= 0) delete items[id]; else items[id] = Math.min(99, qty); save(); },
    lines: () => Object.entries(items).filter(([id]) => PRODUCTS[id]).map(([id, qty]) => ({ id, qty, ...PRODUCTS[id] })),
    count: () => Object.values(items).reduce((a, b) => a + b, 0),
    total: () => bag.lines().reduce((a, l) => a + l.qty * l.price, 0)
  };

  function render() {
    const n = bag.count();
    document.querySelectorAll('[data-bag-count]').forEach(el => { el.textContent = n; });
    document.querySelectorAll('[data-bag]').forEach(el => el.setAttribute('aria-label', `Bag, ${n} item${n === 1 ? '' : 's'}`));
    document.dispatchEvent(new CustomEvent('sg:bag-change'));
  }
  // other sections: document.dispatchEvent(new CustomEvent('sg:bag-add', { detail: { name | id, qty } }))
  document.addEventListener('sg:bag-add', e => {
    const d = e.detail || {}; const id = d.id || bag.idOf(d.name);
    if (id) bag.add(id, d.qty || 1);
  });
  // other tabs
  addEventListener('storage', e => { if (e.key === KEY) { items = load(); render(); } });

  SG.on(SG => {
    SG.bag = bag;
    render();

    /* qty steppers: <div data-stepper><button data-step="-1"> <output data-qty>1</output> <button data-step="1"></div> */
    SG.$$('[data-stepper]').forEach(st => {
      const out = SG.$('[data-qty]', st), btns = SG.$$('[data-step]', st);
      const set = n => {
        const q = Math.min(9, Math.max(1, n)); out.textContent = q; st.dataset.value = q;
        btns.forEach(b => { b.disabled = (+b.dataset.step < 0 && q <= 1) || (+b.dataset.step > 0 && q >= 9); });
        st.dispatchEvent(new CustomEvent('sg:qty', { bubbles: true, detail: q }));
      };
      btns.forEach(b => b.addEventListener('click', () => set((+st.dataset.value || 1) + +b.dataset.step)));
      set(+out.textContent || 1);
    });

    /* add to bag: <button data-add="the-pencil"> (qty from the nearest [data-stepper] in the same [data-buy] block) */
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-add]'); if (!b || b.classList.contains('is-added')) return;
      const st = b.closest('[data-buy]') && SG.$('[data-stepper]', b.closest('[data-buy]'));
      const qty = st ? +st.dataset.value || 1 : 1;
      bag.add(b.dataset.add, qty);
      const label = SG.$('[data-add-label]', b) || b, was = label.textContent;
      b.classList.add('is-added'); label.textContent = qty > 1 ? `Added ${qty} to bag ✓` : 'Added to bag ✓';
      setTimeout(() => { b.classList.remove('is-added'); label.textContent = was; }, 1600);
    });

    /* accordions: <div data-accordion> <div class="acc__item"><button aria-expanded> … <div class="acc__panel"> */
    SG.$$('[data-accordion]').forEach(acc => {
      SG.$$('.acc__item', acc).forEach(it => {
        const btn = SG.$('button', it), panel = SG.$('.acc__panel', it);
        const set = on => { it.classList.toggle('is-open', on); btn.setAttribute('aria-expanded', on); on ? panel.removeAttribute('inert') : panel.setAttribute('inert', ''); };
        set(it.classList.contains('is-open'));
        btn.addEventListener('click', () => set(!it.classList.contains('is-open')));
      });
    });

    /* email forms (front-end only): <form data-email-form data-thanks="…"> <input type=email> <p class="form__msg"> */
    const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    SG.$$('form[data-email-form]').forEach(form => {
      const input = SG.$('input[type=email]', form), msg = SG.$('.form__msg', form.parentElement) || SG.$('.form__msg', form);
      form.addEventListener('submit', e => {
        e.preventDefault();
        const v = input.value.trim();
        if (!EMAIL.test(v)) {
          if (msg) msg.textContent = v ? 'That email doesn’t look quite right. Try again?' : 'Pop your email in first.';
          input.setAttribute('aria-invalid', 'true'); SG.shake(form); input.focus(); return;
        }
        const done = document.createElement('p');
        done.className = 'form__thanks'; done.tabIndex = -1;
        done.innerHTML = '<b aria-hidden="true">✓</b><span></span>';
        done.lastChild.textContent = form.dataset.thanks || 'Thank you! We’ll be in touch.';
        form.replaceWith(done); if (msg) msg.textContent = '';
        done.focus({ preventScroll: true });
      });
      input.addEventListener('input', () => { input.removeAttribute('aria-invalid'); if (msg) msg.textContent = ''; });
    });
  });
})();
