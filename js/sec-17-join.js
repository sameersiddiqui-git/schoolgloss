/* 12 · Join the class + wholesale — front-end only forms (validate, thank-you state, no network) + splash pop */
SG.on(SG => {
  const root = SG.$('.s-join'); if (!root) return;
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const anim = !SG.reduce && window.gsap;

  function wire(form, msg, thanksHTML) {
    const input = SG.$('input', form);
    input.addEventListener('input', () => { form.classList.remove('is-error'); input.removeAttribute('aria-invalid'); msg.textContent = ''; });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const v = input.value.trim();
      if (!EMAIL.test(v)) {
        msg.textContent = v ? 'That email doesn’t look quite right. Try again?' : 'Pop your email in first.';
        input.setAttribute('aria-invalid', 'true');
        SG.shake(form);
        input.focus();
        return;
      }
      const done = document.createElement('p');
      done.className = 's-join__thanks'; done.tabIndex = -1;
      done.innerHTML = thanksHTML;
      form.replaceWith(done);
      msg.textContent = '';
      done.focus({ preventScroll: true });
      if (anim) gsap.from(done, { scale: .7, opacity: 0, duration: .7, ease: 'back.out(2)' });
      popSplash();
    });
  }

  // Newsletter
  const join = SG.$('[data-join-form]', root);
  if (join) wire(join, SG.$('#s-join-msg', root), '<b aria-hidden="true">✓</b><span>You’re in the class! Watch your inbox for gloss news.</span>');

  // Wholesale: button reveals a mini form
  const ws = SG.$('[data-ws]', root);
  if (ws) {
    const open = SG.$('.s-join__ws-open', ws), form = SG.$('[data-ws-form]', ws);
    open.addEventListener('click', () => {
      open.setAttribute('aria-expanded', 'true');
      open.hidden = true; form.hidden = false;
      SG.$('input', form).focus();
      if (anim) gsap.from(form, { scaleX: .4, opacity: 0, transformOrigin: '0 50%', duration: .6, ease: 'back.out(1.6)' });
    });
    wire(form, SG.$('#s-join-ws-msg', root), '<b aria-hidden="true">✓</b><span>Thank you! Smriti will be in touch about wholesale.</span>');
  }

  // Splash: pops in on enter, bursts when someone signs up
  const splash = SG.$('[data-join-splash]', root);
  function popSplash() {
    if (!anim || !splash) return;
    gsap.fromTo(splash, { scale: 1 }, { scale: 1.35, rotation: '+=25', duration: .25, ease: 'power2.out', yoyo: true, repeat: 1 });
  }
  if (anim && splash) {
    gsap.from(splash, { scale: 0, rotation: -90, opacity: 0, duration: 1, ease: 'elastic.out(1, .5)',
      scrollTrigger: { trigger: root, start: 'top 70%', once: true } });
  }
});
