/* School Gloss — shared runtime (no libraries).
   Section scripts call SG.on(fn) at load; SG.boot() (end of body) runs the shared helpers, then every fn(SG). */
(function () {
  // ?static=1 (used by _tools/shot.py) = everything in its final state, no motion
  const isStatic = new URLSearchParams(location.search).has('static');
  if (isStatic) document.documentElement.classList.add('is-static');
  const reduce = isStatic || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const inits = [];
  const SG = window.SG = {
    reduce,
    on(fn) { inits.push(fn); },
    $: (s, r = document) => r.querySelector(s),
    $$: (s, r = document) => [...r.querySelectorAll(s)],
    shake(el) { el.classList.remove('is-shake'); void el.offsetWidth; el.classList.add('is-shake'); },
    boot() {
      stageScale(); addEventListener('resize', stageScale);
      marquees(); reveals();
      inits.forEach(fn => { try { fn(SG); } catch (e) { console.error('[SG] section init failed', e); } });
    }
  };

  // .stage scaling: --k = min(1, available width / 1440)
  function stageScale() {
    // data-grow: also scales UP past 1440 (the footer pile reaches both edges on big screens)
    SG.$$('.stage').forEach(s => { const k = s.parentElement.clientWidth / 1440; s.style.setProperty('--k', s.hasAttribute('data-grow') ? k : Math.min(1, k)); });
  }
  // Duplicate marquee contents so translateX(-50%) loops seamlessly
  function marquees() {
    SG.$$('.marquee__track').forEach(t => {
      if (t.dataset.dup) return; t.dataset.dup = 1;
      const n = t.children.length; t.innerHTML += t.innerHTML;
      [...t.children].slice(n).forEach(c => c.setAttribute('aria-hidden', 'true'));
    });
  }
  // One soft fade-up per block as it enters the viewport
  function reveals() {
    const els = SG.$$('[data-reveal],[data-split]');
    if (reduce || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('is-in')); return; }
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
    els.forEach(e => io.observe(e));
  }
})();
