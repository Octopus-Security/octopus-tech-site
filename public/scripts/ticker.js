// ticker.js: a price card for one stock or coin, picked by the visitor and remembered in this browser.
// The chart is TradingView's free embed. It is an iframe, so none of their code runs on our page, and it
// is only loaded once somebody opens "Prices": visiting a page sends TradingView nothing.
(function () {
  var box = document.querySelector('[data-ticker]');
  if (!box) return;
  var KEY = 'octo-ticker';
  var form = box.querySelector('form'), input = box.querySelector('input');
  var view = box.querySelector('[data-ticker-view]'), name = box.querySelector('[data-ticker-name]');
  var pick = { symbol: 'XMR', kind: 'crypto' };

  function clean(s) { return String(s || '').toUpperCase().replace(/[^A-Z0-9.:!_-]/g, '').slice(0, 24); }
  try {
    var saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && clean(saved.symbol)) pick = { symbol: clean(saved.symbol), kind: saved.kind === 'stock' ? 'stock' : 'crypto' };
  } catch (e) { /* private mode or junk: start with the default */ }

  // "XMR" alone is ambiguous, so a coin is asked for as its dollar pair. A full "EXCHANGE:SYMBOL" is used as typed.
  function full() {
    if (pick.symbol.indexOf(':') !== -1 || pick.kind === 'stock') return pick.symbol;
    return /USD[TC]?$/.test(pick.symbol) ? pick.symbol : pick.symbol + 'USD';
  }
  function label() {
    name.textContent = pick.symbol;
    input.value = pick.symbol;
    form.elements.kind.value = pick.kind;
  }
  function show() {
    var cfg = { symbol: full(), width: '100%', height: '100%', dateRange: '1M', colorTheme: 'dark', isTransparent: false, autosize: true };
    var f = document.createElement('iframe');
    f.title = 'Price of ' + pick.symbol;
    f.referrerPolicy = 'no-referrer';
    f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox');
    f.src = 'https://www.tradingview-widget.com/embed-widget/mini-symbol-overview/?locale=en#' + encodeURIComponent(JSON.stringify(cfg));
    view.replaceChildren(f);
  }
  label();
  box.addEventListener('toggle', function () { if (box.open && !view.firstChild) show(); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var s = clean(input.value);
    if (!s) { input.focus(); return; }
    pick = { symbol: s, kind: form.elements.kind.value === 'stock' ? 'stock' : 'crypto' };
    try { localStorage.setItem(KEY, JSON.stringify(pick)); } catch (err) { /* works for this visit */ }
    label();
    show();
  });
  // Close the desktop panel on an outside click or Escape.
  document.addEventListener('click', function (e) { if (box.open && !box.contains(e.target)) box.open = false; });
  box.addEventListener('keydown', function (e) { if (e.key === 'Escape') { box.open = false; box.querySelector('summary').focus(); } });
})();
