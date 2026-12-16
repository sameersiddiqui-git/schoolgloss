"""Page manifest: which sections make up each page (announcement + header and join + footer are added by build.py)."""
SITE = {'name': 'The School Gloss Company', 'url': 'https://sameersiddiqui-git.github.io/schoolgloss/'}  # change url when the real domain is live

PAGES = {
    'index': dict(
        title='The School Gloss Company — clean lip gloss shaped like a pencil',
        desc='Over 70% organic lip gloss pencils, made by a mom in Atlanta. The Pencil, Watermelon Shimmer, Tiny Tins, gift sets and the Pencil Charm.',
        nav='home',
        sections=['03-hero', '04-pencil', '05-gift', '06-energy', '07-hype', '08-category', '09-review', '10-bands',
                  '11-purpose', '13-clean', '14-about', '15-reels', '15b-sizeit', '16-faq']),
    'about': dict(
        title='Our story', nav='about',
        desc='School Gloss was started by an Atlanta mom of two dancers. Her girls wanted gloss like the big kids, so she made one: over 70% organic and shaped like a pencil.',
        sections=['about-hero', 'about-founder', 'about-steps', '10-bands', '11-purpose', '09-review']),
    'shop': dict(
        title='Shop all', nav='shop',
        desc='Shop every School Gloss product: The Pencil, Watermelon Shimmer, Tiny Tins, the Pencil Charm and gift sets.',
        sections=['shop-hero', 'shop-grid', '08-category', '09-review']),
    'the-pencil': dict(
        title='The Pencil — Strawberry lip gloss pencil', nav='shop',
        desc='The Pencil: a glassy strawberry lip gloss shaped like a school pencil. Over 70% organic, $9.99.',
        sections=['pdp-the-pencil', 'pdp-details', '12-box', '15b-sizeit', 'pdp-more']),
    'watermelon-shimmer': dict(
        title='Watermelon Shimmer lip gloss pencil', nav='shop',
        desc='Watermelon Shimmer: the School Gloss pencil in juicy watermelon with a soft shimmer. Over 70% organic, $10.99.',
        sections=['pdp-watermelon-shimmer', 'pdp-details', '12-box', 'pdp-more']),
    'tiny-tins': dict(
        title='Tiny Tins', nav='shop',
        desc='Tiny Tins: three pocket-size School Gloss tins in three flavours, $12.99.',
        sections=['pdp-tiny-tins', 'pdp-details', '15b-sizeit', 'pdp-more']),
    'pencil-charm': dict(
        title='The Pencil Charm', nav='shop',
        desc='The Pencil Charm: a clip-on holder shaped like a pencil that keeps your School Gloss on your backpack, $5.49.',
        sections=['pdp-pencil-charm', '15b-sizeit', 'pdp-more']),
    'gift-sets': dict(
        title='Gift sets', nav='gifts',
        desc='School Gloss gift sets: the Gift-Tin with two pencil glosses and play foam, $19.99 this holiday.',
        sections=['gifts-hero', 'gifts-list', '12-box']),
    'ingredients': dict(
        title='Ingredients', nav='ingredients',
        desc='What is inside School Gloss and what never is: over 70% organic, coconut and castor oils, plant waxes, no microplastics, parabens or phthalates.',
        sections=['ingredients-hero', 'ingredients-list', '13-clean', '11-purpose']),
    'faq': dict(
        title='FAQ', nav='faq',
        desc='Questions grown-ups ask about School Gloss: ingredients, age, gifting, shipping and wholesale.',
        sections=['faq-hero', '16-faq', 'faq-more']),
    'boutiques': dict(
        title='Boutiques & wholesale', nav='boutique',
        desc='Find School Gloss at boutiques and markets around Atlanta, or stock it in your shop. We stay off Amazon so local shops can carry us.',
        sections=['boutiques-hero', 'boutiques-find', 'boutiques-wholesale'],
        end=['18-footer']),  # its own wholesale form replaces the shared Join/wholesale card
    'shipping-returns': dict(
        title='Shipping & returns', nav='help',
        desc='How School Gloss orders ship and how returns work.',
        sections=['shipping-hero', 'shipping-body']),
    'contact': dict(
        title='Contact us', nav='help',
        desc='Email Smriti, the mom behind School Gloss. A real mom answers every email.',
        sections=['contact-hero', 'contact-body']),
    'bag': dict(
        title='Your bag', nav='bag',
        desc='Your School Gloss bag.',
        sections=['bag-body']),
    'legal': dict(
        title='Privacy, terms & accessibility', nav='legal',
        desc='Privacy policy, terms and accessibility statement for The School Gloss Company.',
        sections=['legal-body']),
    '404': dict(
        title='Page not found', nav='none',
        desc='This page went missing, like a gloss at the bottom of a backpack.',
        sections=['notfound-body']),
}
