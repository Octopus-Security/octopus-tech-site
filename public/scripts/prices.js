// prices.js: fill <span data-price="key"> from the IT desk's price list, so the owner changes a price
// in one place (it.octopustechnology.net/prices). The text already in the page stays when the feed
// cannot be reached, and an item the feed does not list keeps its written price.
// <a data-pay="key" hidden> is shown, pointing at the Stripe payment link, when the item has a current one.
(function () {
  var FEED = 'https://it.octopustechnology.net/api/public/prices';
  if (!document.querySelector('[data-price], [data-pay], [data-price-options]') || !window.fetch) return;
  fetch(FEED, { credentials: 'omit' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (data) {
      if (!data || !data.items) return;
      document.querySelectorAll('[data-price]').forEach(function (el) {
        var it = data.items[el.getAttribute('data-price')];
        if (it && typeof it.display === 'string') el.textContent = it.display;
      });
      // A booking form's service list offers only what the price list still shows on the site.
      document.querySelectorAll('select[data-price-options] option[value]').forEach(function (o) {
        if (o.value && !data.items[o.value]) o.remove();
      });
      document.querySelectorAll('select[data-price-options] optgroup').forEach(function (g) {
        if (!g.querySelector('option')) g.remove();
      });
      document.querySelectorAll('[data-pay]').forEach(function (a) {
        var it = data.items[a.getAttribute('data-pay')];
        if (it && typeof it.payUrl === 'string' && /^https:\/\/(buy|checkout)\.stripe\.com\//.test(it.payUrl)) {
          a.href = it.payUrl;
          a.rel = 'noopener';
          a.hidden = false;
        }
      });
    })
    .catch(function () { /* keep the written prices */ });
})();
