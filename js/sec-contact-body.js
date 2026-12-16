/* Contact · "Buy in bulk" (header Shop dropdown → contact.html#bulk) pre-selects the bulk topic */
SG.on(SG => {
  const topic = SG.$('#ct-topic'); if (!topic) return;
  const pick = v => { topic.value = v; };
  if (location.hash === '#bulk') { pick('bulk'); SG.$('#bulk')?.classList.add('is-target'); }
  addEventListener('hashchange', () => { if (location.hash === '#bulk') pick('bulk'); });
  SG.$$('[data-topic]').forEach(b => b.addEventListener('click', () => {
    pick(b.dataset.topic);
    SG.$('.ct__form').scrollIntoView({ behavior: SG.reduce ? 'auto' : 'smooth', block: 'start' });
    setTimeout(() => SG.$('#ct-email').focus({ preventScroll: true }), SG.reduce ? 0 : 450);
  }));
});
