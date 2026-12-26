// book.js: send the booking form on services.html to the IT desk (it.octopustechnology.net) and say
// what happened on the page. Without JavaScript the form still posts, and the desk sends the browser
// back here with ?sent=1. Form-encoded on purpose: the browser sends it without a CORS preflight.
(function () {
  var form = document.getElementById('book-form');
  if (!form) return;
  var sent = document.getElementById('book-sent');
  var error = document.getElementById('book-error');
  var button = form.querySelector('button[type="submit"]');
  var FALLBACK = 'It did not go through. Please email support@octopustechnology.net instead.';

  function done() {
    form.hidden = true;
    sent.hidden = false;
    sent.scrollIntoView({ block: 'center' });
  }
  if (/[?&]sent=1(&|$)/.test(location.search)) done();

  // A price on this site is a link here with ?service=key: that service is then already chosen.
  // One that is no longer offered leaves the list on "Not sure".
  function pick(key) {
    var list = form.elements.service;
    for (var i = 0; i < list.options.length; i++) if (list.options[i].value === key) list.selectedIndex = i;
  }
  var asked = /[?&]service=([a-z0-9-]+)/.exec(location.search);
  if (asked) pick(asked[1]);
  // ?about=text: a repair guide or "Find the fault" on the desk sends people here with their words started.
  // It only ever becomes the text of the box, and they can change it before they send it.
  var about = window.URLSearchParams && new URLSearchParams(location.search).get('about');
  if (about && !form.hidden && !form.elements.message.value.trim()) {
    form.elements.message.value = about.slice(0, 1500);
    form.elements.message.setAttribute('data-started', form.elements.message.value);
  }
  document.querySelectorAll('a[data-book]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (form.hidden || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      pick(a.getAttribute('data-book'));
      document.getElementById('book').scrollIntoView();
    });
  });

  // A job with no list price: the message starts with what it is about, unless something is written.
  document.querySelectorAll('a[data-about]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (form.hidden || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      pick('');
      var box = form.elements.message;
      if (!box.value.trim() || box.value === box.getAttribute('data-started')) box.value = a.getAttribute('data-about');
      box.setAttribute('data-started', box.value);
      document.getElementById('book').scrollIntoView();
    });
  });

  if (!window.fetch || !window.URLSearchParams) return;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    error.hidden = true;
    var email = form.elements.email.value.trim();
    var phone = form.elements.phone.value.trim();
    if (!email && !phone) {
      error.textContent = 'Please give an email address or a phone number, so I can reply.';
      error.hidden = false;
      form.elements.email.focus();
      return;
    }
    button.disabled = true;
    button.textContent = 'Sending...';
    fetch(form.action, {
      method: 'POST',
      credentials: 'omit',
      headers: { accept: 'application/json' },
      body: new URLSearchParams(new FormData(form))
    })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (body) { return { ok: r.ok, body: body }; });
      })
      .then(function (res) {
        if (res.ok && res.body && res.body.ok) return done();
        error.textContent = (res.body && typeof res.body.error === 'string') ? res.body.error : FALLBACK;
        error.hidden = false;
      })
      .catch(function () {
        error.textContent = FALLBACK;
        error.hidden = false;
      })
      .then(function () {
        button.disabled = false;
        button.textContent = 'Send request';
      });
  });
})();
