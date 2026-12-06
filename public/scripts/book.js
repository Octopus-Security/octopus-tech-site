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
