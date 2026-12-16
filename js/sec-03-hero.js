/* 03 Hero — Pencil fly.
   On scroll the pencil leaves the girl's hand in the hero photo, arcs out with one playful spin
   and lands in the product frame of "The Pencil" (section 04, #s-pen-card).
   Photo layers: hero_static.jpg (Figma photo, pencil in hand) is shown first and whenever motion is off;
   hero_bg.jpg is the same photo with the pencil inpainted out, and fingers.webp is the cut-out of the
   fingers that sits over the flying pencil while it is still in her hand. */
SG.on(SG => {
  const photo = SG.$('#s-hero-photo'), wrap = SG.$('.s-hero__visual-wrap'), card = SG.$('#s-pen-card');
  const fx = SG.$('.s-hero__fx');
  if (!photo || !wrap || !fx) return;
  if (SG.reduce || !card) return;                             // static: pencil shows in the photo and in the frame (Figma)

  const flyer = SG.$('.s-hero__flyer', fx), fingers = SG.$('.s-hero__fingers', fx), burst = SG.$('.s-pen__burst', card);

  const PHOTO = { w: 800, h: 1000 };                          // hero photo natural size
  const HAND = { e: [224, 540], t: [323.5, 727] };            // eraser / tip of the pencil in her hand (photo px)
  const FING = { x: 170, y: 590, w: 140, h: 180 };            // fingers layer crop (photo px)
  const PEN = { w: 245, h: 885, e: [166.1, 7.4], t: [60.2, 881.7] }; // pencil image axis end-points (px)
  const BW = 124, BH = 448;                                   // flyer box = Figma pencil box in the frame
  const CARD = { w: 360, cx: 180, cy: 260, rot: 20 };         // Figma pencil pose inside the 360x520 frame (border box)

  if (burst && !burst.children.length) for (let i = 0; i < 10; i++) {   // sparkle burst for the landing
    const s = document.createElement('i'), a = i / 10 * Math.PI * 2, d = 110 + (i % 3) * 40;
    s.style.setProperty('--x', Math.cos(a) * d + 'px'); s.style.setProperty('--y', Math.sin(a) * d + 'px');
    s.style.background = i % 2 ? 'var(--purple-500)' : 'var(--pink-500)';
    s.style.animationDelay = (i % 3) * 40 + 'ms';
    burst.appendChild(s);
  }

  // layout box in page coordinates, ignoring CSS transforms (entrance reveals scale/rotate these elements)
  const box = el => {
    let x = 0, y = 0, n = el;
    while (n) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    return { x, y, w: el.offsetWidth, h: el.offsetHeight };
  };
  const cover = b => {
    const s = Math.max(b.w / PHOTO.w, b.h / PHOTO.h);
    const ox = b.x + (b.w - PHOTO.w * s) / 2, oy = b.y + (b.h - PHOTO.h * s) / 2;
    return { s, map: (x, y) => [ox + x * s, oy + y * s] };
  };

  const k0 = BW / PEN.w;
  const le = [PEN.e[0] * k0 - BW / 2, PEN.e[1] * k0 - BH / 2];
  const lt = [PEN.t[0] * k0 - BW / 2, PEN.t[1] * k0 - BH / 2];
  const lv = [lt[0] - le[0], lt[1] - le[1]];
  function poseFrom(E, T) {                                   // pose that puts the flyer's eraser on E and tip on T
    const V = [T[0] - E[0], T[1] - E[1]];
    const k = Math.hypot(...V) / Math.hypot(...lv);
    const r = Math.atan2(V[1], V[0]) - Math.atan2(lv[1], lv[0]);
    const c = Math.cos(r) * k, s = Math.sin(r) * k;
    return { x: E[0] - (c * le[0] - s * le[1]), y: E[1] - (s * le[0] + c * le[1]), r: r * 180 / Math.PI, k };
  }

  let G = null;
  function measure() {
    const o = box(fx);                                        // fx layer origin (top-left of the hero section)
    const hv = box(wrap); hv.x -= o.x; hv.y -= o.y;
    const cv = cover(hv);
    const E = cv.map(...HAND.e), T = cv.map(...HAND.t);
    const hand = poseFrom(E, T);
    const len = Math.hypot(T[0] - E[0], T[1] - E[1]);
    const ux = (E[0] - T[0]) / len, uy = (E[1] - T[1]) / len;
    const pulled = { x: hand.x + ux * len * .62, y: hand.y + uy * len * .62, r: hand.r - 6, k: hand.k * 1.12 };
    const cr = box(card); cr.x -= o.x; cr.y -= o.y;
    const ks = cr.w / CARD.w;
    const land = { x: cr.x + CARD.cx * ks, y: cr.y + CARD.cy * ks, r: CARD.rot, k: ks };
    const [fxp, fyp] = cv.map(FING.x, FING.y);
    fingers.style.transform = `translate(${fxp}px,${fyp}px) scale(${cv.s})`;
    fingers.style.width = FING.w + 'px'; fingers.style.height = FING.h + 'px';
    const maxScroll = document.documentElement.scrollHeight - innerHeight;
    const start = Math.max(0, hv.y + o.y - 140);              // start once the hero photo is in view
    const end = Math.max(start + 1, Math.min(maxScroll, cr.y + o.y + cr.h / 2 - innerHeight / 2));
    G = { hand, pulled, land, start, end };
  }

  const clamp = v => Math.min(1, Math.max(0, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  function poseAt(p) {
    const { hand, pulled, land } = G, A = .16;
    if (p <= A) {                                             // 1) slide out of her hand
      const t = easeOut(p / A);
      return { x: lerp(hand.x, pulled.x, t), y: lerp(hand.y, pulled.y, t), r: lerp(hand.r, pulled.r, t), k: lerp(hand.k, pulled.k, t), lift: t * .35 };
    }
    const t = easeInOut((p - A) / (1 - A));                   // 2) arc into the frame with one playful spin
    const cx = Math.max(pulled.x, land.x) + Math.min(260, innerWidth * .18), cy = lerp(pulled.y, land.y, .45);
    const x = (1 - t) * (1 - t) * pulled.x + 2 * (1 - t) * t * cx + t * t * land.x;
    const y = (1 - t) * (1 - t) * pulled.y + 2 * (1 - t) * t * cy + t * t * land.y;
    return { x, y, r: lerp(pulled.r, land.r + 360, t), k: lerp(pulled.k, land.k, t), lift: .35 + Math.sin(t * Math.PI) * .65 - t * .35 };
  }

  let cur = 0, landed = false, raf = 0;
  function render(p) {
    const q = poseAt(p);
    flyer.style.transform = `translate(${q.x - BW / 2}px,${q.y - BH / 2}px) rotate(${q.r}deg) scale(${q.k})`;
    const l = Math.max(0, q.lift);
    flyer.style.filter = `drop-shadow(${(3 + l * 10).toFixed(1)}px ${(4 + l * 26).toFixed(1)}px ${(4 + l * 18).toFixed(1)}px rgba(23,0,56,${(.32 - l * .1).toFixed(3)}))`;
    // section 04 carousel: the flyer only "is" slide 1 (The Pencil); other slides park it out of sight
    const onPencil = (card.dataset.slide || '0') === '0' && !card.classList.contains('is-swapping');
    flyer.classList.toggle('is-hidden', !onPencil && p > .85);
    card.classList.toggle('is-fly', onPencil);
    if (p > .985 && !landed && onPencil) { landed = true; card.classList.remove('is-landed'); void card.offsetWidth; card.classList.add('is-landed'); }
    if (p < .9) landed = false;
  }
  const progress = () => clamp((scrollY - G.start) / (G.end - G.start));
  function tick() {
    const target = progress();
    cur += (target - cur) * .12;
    if (Math.abs(target - cur) < .0005) cur = target;
    render(cur);
    raf = cur === target ? 0 : requestAnimationFrame(tick);
  }
  const kick = () => { if (G && !raf) raf = requestAnimationFrame(tick); };

  function start() {
    measure(); cur = progress(); render(cur);
    photo.src = bg.src;                                       // same frame: pencil leaves the photo, flyer + fingers appear
    fx.classList.add('is-ready');
    addEventListener('scroll', kick, { passive: true });
    card.addEventListener('sg:pen-slide', () => { render(cur); kick(); });
  }
  const remeasure = () => { if (G) { measure(); render(cur); kick(); } };
  new ResizeObserver(remeasure).observe(document.body);
  addEventListener('resize', remeasure);
  addEventListener('load', remeasure);
  if (document.fonts) document.fonts.ready.then(remeasure);

  // wait for the hero entrance (photo zoom) to finish and the pencil-less photo to be decoded
  const bg = new Image(); bg.src = 'assets/03-hero/hero_bg.jpg';
  const decoded = bg.decode ? bg.decode().catch(() => {}) : new Promise(r => { bg.onload = r; });
  const entrance = new Promise(r => { photo.addEventListener('animationend', r, { once: true }); setTimeout(r, 1700); });
  Promise.all([decoded, entrance]).then(() => requestAnimationFrame(start));
});
