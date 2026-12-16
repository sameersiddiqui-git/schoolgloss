/* PDP · You might also like: hide the product this page is about */
SG.on(SG => {
  const page = document.body.dataset.page;
  SG.$$('.pdp-more [data-id]').forEach(c => { if (c.dataset.id === page) c.hidden = true; });
});
