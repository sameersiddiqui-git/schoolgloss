# The School Gloss Company — website

Static multi-page site (HTML + CSS + vanilla JS, no framework, no build step needed to view it).
Design source: Figma file **school-gloss**, page **"Changes base on meeting"** — landing `School gloss` (609:22388) and
`School Gloss — About us` (609:23188). The other pages follow the same design system.

## Pages
| Page | File |
|---|---|
| Home (landing) | `index.html` |
| Our story | `about.html` |
| Shop all / best sellers | `shop.html` |
| Products | `the-pencil.html`, `watermelon-shimmer.html`, `tiny-tins.html`, `pencil-charm.html` |
| Gift sets | `gift-sets.html` |
| Ingredients | `ingredients.html` |
| FAQ | `faq.html` |
| Boutiques & wholesale | `boutiques.html` |
| Shipping & returns | `shipping-returns.html` |
| Contact (+ bulk orders) | `contact.html` |
| Bag | `bag.html` |
| Privacy · Terms · Accessibility | `legal.html` |
| Not found | `404.html` |

## How it is put together
- `sections/*.html` — one file per section. Pages are lists of sections in `_tools/pages.py`.
- `css/base.css` (tokens, buttons, motion policy), `css/site.css` (shared page components), `css/sec-<section>.css` (per section).
- `js/base.js` (reveals, marquee), `js/site.js` (bag in localStorage, steppers, forms, accordions), `js/sec-<section>.js`.
- The announcement bar, header, "Join the class" and footer are the same files on every page.

Edit a section, then rebuild the pages:

```bash
python _tools/build.py            # all pages
python _tools/build.py about shop # just these
```

Preview locally: open `index.html` in a browser, or `python -m http.server 8000` and visit http://localhost:8000.

## Motion
Kept calm on purpose: one soft fade-up per block, gentle hover states, a slow announcement marquee.
No parallax, pinning, autoplay or looping idle animations. `prefers-reduced-motion` turns everything off.

## Not connected yet (front-end only)
- **Bag / checkout** — the bag works in the browser (localStorage); "Checkout" goes to the current store at schoolgloss.com/shop.
- **Forms** (newsletter, wholesale, contact) — validate and thank the visitor, but don't send anywhere yet.
- Copy marked **"client to confirm"** in the design is still a placeholder (dates, sizes, stockists, policies, legal text).
