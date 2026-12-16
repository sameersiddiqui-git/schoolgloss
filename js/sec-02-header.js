/* 02 Header: sticky shrink, Shop dropdown (hover / click / keyboard), mobile menu, bag counter */
SG.on(SG => {
  const hdr = SG.$('.s-hdr'); if (!hdr) return;

  /* ---- sticky: shadow + slight shrink once scrolled past the announcement bar ---- */
  const onScroll = () => hdr.classList.toggle('is-scrolled', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---- Shop dropdown ---- */
  const li = SG.$('[data-shop]', hdr), trig = SG.$('.s-hdr__trigger', li), menu = SG.$('.s-hdr__drop', li);
  const items = SG.$$('.s-hdr__item', menu);
  let isOpen = false, pinned = false, openedAt = 0, tOpen, tClose;
  function open(focus) {
    clearTimeout(tClose);
    if (!isOpen) { isOpen = true; openedAt = performance.now(); li.classList.add('is-open'); trig.setAttribute('aria-expanded', 'true'); }
    if (focus === 'first') items[0].focus();
    if (focus === 'last') items[items.length - 1].focus();
  }
  function close(returnFocus) {
    clearTimeout(tOpen);
    if (!isOpen) return;
    isOpen = pinned = false; li.classList.remove('is-open'); trig.setAttribute('aria-expanded', 'false');
    if (returnFocus) trig.focus();
  }
  const mouse = e => e.pointerType === 'mouse';
  li.addEventListener('pointerenter', e => { if (!mouse(e)) return; clearTimeout(tClose); tOpen = setTimeout(() => open(), 60); });
  li.addEventListener('pointerleave', e => { if (!mouse(e) || pinned) return; clearTimeout(tOpen); tClose = setTimeout(() => close(), 200); });
  trig.addEventListener('click', e => {
    if (e.detail === 0) return;                        // keyboard "click" is handled in keydown
    if (isOpen && performance.now() - openedAt < 500) { pinned = true; return; } // hover just opened it: keep it open
    if (isOpen) close(); else { open(); pinned = true; }
  });
  trig.addEventListener('keydown', e => {
    if (['Enter', ' ', 'ArrowDown'].includes(e.key)) { e.preventDefault(); if (isOpen && e.key !== 'ArrowDown') close(); else { open('first'); pinned = true; } }
    else if (e.key === 'ArrowUp') { e.preventDefault(); open('last'); pinned = true; }
    else if (e.key === 'Escape') close();
  });
  menu.addEventListener('keydown', e => {
    const i = items.indexOf(document.activeElement);
    const go = n => { e.preventDefault(); items[(n + items.length) % items.length].focus(); };
    if (e.key === 'ArrowDown') go(i + 1);
    else if (e.key === 'ArrowUp') go(i - 1);
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(items.length - 1);
    else if (e.key === 'Escape') { e.preventDefault(); close(true); }
    else if (e.key === 'Tab') close();
  });
  document.addEventListener('pointerdown', e => { if (isOpen && !li.contains(e.target)) close(); });
  li.addEventListener('focusout', e => { if (isOpen && !li.contains(e.relatedTarget) && e.relatedTarget) close(); });

  /* ---- mobile menu (burger, under 1000px) ---- */
  const burger = SG.$('.s-hdr__burger', hdr), mob = SG.$('.s-hdr__mobile', hdr);
  SG.$$('.s-hdr__mlist>li', mob).forEach((el, i) => el.style.setProperty('--i', i));
  let tHide;
  function setMobile(on) {
    clearTimeout(tHide);
    burger.setAttribute('aria-expanded', on); burger.setAttribute('aria-label', on ? 'Close menu' : 'Open menu');
    // full-screen panel: fill from the header down to the bottom of the screen (no page peeking out underneath)
    if (on) { mob.style.height = Math.max(0, innerHeight - hdr.getBoundingClientRect().bottom) + 'px'; mob.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => mob.classList.add('is-open'))); }
    else { mob.classList.remove('is-open'); tHide = setTimeout(() => { mob.hidden = true; }, SG.reduce ? 0 : 400); }
  }
  burger.addEventListener('click', () => setMobile(burger.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { setMobile(false); burger.focus(); } });
  SG.$$('a', mob).forEach(a => a.addEventListener('click', () => setMobile(false)));
  const sub = SG.$('.s-hdr__msub', mob), subPanel = SG.$('#mobile-shop', mob);
  sub.addEventListener('click', () => { const on = sub.getAttribute('aria-expanded') !== 'true'; sub.setAttribute('aria-expanded', on); subPanel.hidden = !on; });
  addEventListener('resize', () => { if (innerWidth > 1000 && burger.getAttribute('aria-expanded') === 'true') setMobile(false); });

  /* bag counter lives in js/site.js (SG.bag), shared by every page */
});
