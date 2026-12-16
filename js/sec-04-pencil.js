/* 04 The Pencil — best-seller carousel (pager / arrow keys / swipe), qty stepper, add to bag */
SG.on(SG => {
  const sec = SG.$('.s-pen'); if (!sec) return;
  const card = SG.$('#s-pen-card', sec), stage = SG.$('.s-pen__stage', sec);
  const S = k => SG.$(`[data-s="${k}"]`, sec);
  const imgs = SG.$$('.s-pen__img', card);
  const INSIDE = 'Coconut oil, castor oil, vitamin E, beeswax & plant waxes, food-grade glitter, stevia + xylitol';
  const read = k => S(k).textContent;
  // slide 1 = the Figma copy (read from the DOM); slides 2-4 = the other best sellers from "Worth the hype"
  const SLIDES = [
    { kicker: read('kicker'), name: read('name'), sub: read('sub'), ikicker: read('ikicker'), inside: read('inside'), pname: read('pname'),
      rkicker: read('rkicker'), body: read('body'), l0: read('l0'), v0: read('v0'), l1: read('l1'), v1: read('v1'), l2: read('l2'), v2: read('v2'),
      l3: read('l3'), v3: read('v3'), free: read('free'), price: 9.99 },
    { kicker: 'New this season', name: 'Watermelon', sub: 'Shimmer · lip gloss pencil', ikicker: 'What’s inside', inside: INSIDE, pname: 'Watermelon',
      rkicker: 'Sweet, juicy, a little sparkly',
      body: 'Same pencil, new flavour: a juicy watermelon lip gloss with a soft shimmer. Made with over 70% organic ingredients, coconut and castor oils, a touch of vitamin E and a hint of stevia. Swipe it on in class, then tuck it in the Charm.',
      l0: 'Organic', v0: 'Over 70%', l1: 'Flavour', v1: 'Watermelon', l2: 'Finish', v2: 'Soft shimmer', l3: 'Lives in', v3: 'The Charm',
      free: 'Paraben-, phthalate- & microplastic-free', price: 10.99 },
    { kicker: 'Pocket-size gloss', name: 'Tiny Tins', sub: '3 flavours · mini tins', ikicker: 'In the set', inside: 'Three tiny tins, three flavours: one for your backpack, one for your locker, one to share', pname: 'Tiny Tins',
      rkicker: 'Small enough for any pocket',
      body: 'Three tiny tins in three flavours, each with a swirly lid. Keep one in your backpack, one in your locker and pass the third to your best friend.',
      l0: 'In the set', v0: '3 tins', l1: 'Flavours', v1: '3 flavours', l2: 'Size', v2: 'Pocket', l3: 'Lives in', v3: 'Any pocket',
      free: 'Paraben-, phthalate- & microplastic-free', price: 12.99 },
    { kicker: 'Every pencil needs a case', name: 'The Charm', sub: 'Pencil Charm · clip-on holder', ikicker: 'What it holds', inside: 'Room for your Pencil, plus a clip for your backpack', pname: 'Pencil Charm',
      rkicker: 'Keeps your Pencil close',
      body: 'A clip-on case shaped like a pencil. Clip it to a backpack or lanyard, tuck your Pencil inside, and your gloss is always within reach.',
      l0: 'Type', v0: 'Clip-on', l1: 'Holds', v1: 'The Pencil', l2: 'Clips to', v2: 'Backpacks', l3: 'Shape', v3: 'Pencil',
      free: 'Pairs with every School Gloss pencil', price: 5.49 }
  ];
  const KEYS = Object.keys(SLIDES[0]).filter(k => k !== 'price');
  const N = SLIDES.length;
  let slide = 0, busy = false, qty = 1;
  const money = v => '$' + v.toFixed(2);
  const qEl = SG.$('.s-pen__qval', sec), addTxt = SG.$('.s-pen__addtxt', sec), addBtn = SG.$('.s-pen__add', sec);
  const [dec, inc] = SG.$$('.s-pen__step', sec);
  const setAdd = () => { addTxt.textContent = `Add to bag — ${money(SLIDES[slide].price * qty)}`; };

  /* ---- carousel ---- */
  const T = SG.reduce ? 0 : 1;
  const tf = (x, y, r) => `translate(calc(-50% + ${x}px),calc(-50% + ${y}px)) rotate(${r}deg)`;
  function go(dir) {
    if (busy) return; busy = true;
    const from = slide, to = (slide + dir + N) % N;
    const a = imgs[from], b = imgs[to];
    const ra = parseFloat(getComputedStyle(a).getPropertyValue('--r')) || 0, rb = parseFloat(getComputedStyle(b).getPropertyValue('--r')) || 0;
    sec.style.setProperty('--dir', dir);
    card.dataset.slide = String(to);
    card.classList.add('is-swapping', 'is-showing-static');
    card.classList.remove('is-fly');
    card.dispatchEvent(new Event('sg:pen-slide'));
    if (T) sec.classList.add('is-out');
    a.getAnimations().forEach(x => x.cancel()); b.getAnimations().forEach(x => x.cancel());
    a.animate([{ transform: tf(0, 0, ra), opacity: 1 }, { transform: tf(-dir * 24, 0, ra), opacity: 0 }],
      { duration: 260 * T, easing: 'ease-in', fill: 'forwards' });   // calm crossfade
    setTimeout(() => {
      KEYS.forEach(k => { S(k).textContent = SLIDES[to][k]; });
      S('count').textContent = `${to + 1} / ${N}`;
      slide = to; setAdd();
      sec.classList.remove('is-out');
      a.classList.remove('is-active'); a.getAnimations().forEach(x => x.cancel());
      b.classList.add('is-active');
      const fin = () => {
        busy = false;
        card.classList.remove('is-swapping');
        card.dispatchEvent(new Event('sg:pen-slide'));
      };
      if (!T) return fin();
      b.animate([{ transform: tf(dir * 24, 0, rb), opacity: 0 }, { transform: tf(0, 0, rb), opacity: 1 }],
        { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' }).finished.then(fin, fin);
    }, 240 * T);
  }
  SG.$$('[data-go]', sec).forEach(btn => btn.addEventListener('click', () => go(+btn.dataset.go)));
  stage.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
  });
  let sx = null;
  stage.addEventListener('pointerdown', e => { sx = e.clientX; });
  stage.addEventListener('pointerup', e => { if (sx !== null && Math.abs(e.clientX - sx) > 40) go(e.clientX < sx ? 1 : -1); sx = null; });
  stage.addEventListener('pointercancel', () => { sx = null; });

  /* ---- qty stepper (1-9) ---- */
  function setQty(n, dir) {
    qty = Math.min(9, Math.max(1, n));
    qEl.textContent = qty; dec.disabled = qty <= 1; inc.disabled = qty >= 9;
    setAdd();
  }
  dec.addEventListener('click', () => setQty(qty - 1, -1));
  inc.addEventListener('click', () => setQty(qty + 1, 1));
  setQty(1);

  /* ---- add to bag: header count goes up, the side tab and the bag pill bump ---- */
  const tab = SG.$('.s-pen__tab', sec);
  let tAdd;
  addBtn.addEventListener('click', () => {
    document.dispatchEvent(new CustomEvent('sg:bag-add', { detail: { qty, name: SLIDES[slide].pname } }));
    clearTimeout(tAdd);
    addTxt.textContent = qty > 1 ? `Added ${qty} to bag ✓` : 'Added to bag ✓';
    addBtn.classList.remove('is-added'); void addBtn.offsetWidth; addBtn.classList.add('is-added');
    if (T) { tab.classList.remove('is-bump'); void tab.offsetWidth; tab.classList.add('is-bump'); }
    tAdd = setTimeout(() => { addBtn.classList.remove('is-added'); setAdd(); }, 1600);
  });
  tab.addEventListener('animationend', e => { if (e.animationName === 's-pen-tabbump') tab.classList.remove('is-bump'); });
});
