// guides.js: list the IT desk's public repair guides in <div data-guides>, one card per device.
// The feed (it.octopustechnology.net/api/public/guides) holds public guides only. When it cannot be
// reached the section keeps its written text and the link to the full list.
(function () {
  var DESK = 'https://it.octopustechnology.net';
  var box = document.querySelector('[data-guides]');
  if (!box || !window.fetch) return;
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  fetch(DESK + '/api/public/guides', { credentials: 'omit' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (data) {
      if (!data || !Array.isArray(data.guides)) return;
      var byDevice = {}, order = [];
      data.guides.forEach(function (g) {
        if (!g || typeof g.title !== 'string' || typeof g.device !== 'string') return;
        if (typeof g.path !== 'string' || !/^\/guides\/[a-z0-9-]{1,90}$/.test(g.path)) return;
        if (!byDevice[g.device]) { byDevice[g.device] = []; order.push(g.device); }
        byDevice[g.device].push(g);
      });
      if (!order.length) {   // nothing published: do not send people to an empty page
        var section = document.getElementById('guides');
        if (section) section.hidden = true;
        return;
      }
      order.forEach(function (device) {
        var card = el('div', 'learn-app');
        card.appendChild(el('h3', '', device));
        var ul = el('ul');
        byDevice[device].forEach(function (g) {
          var li = el('li');
          var a = el('a', '', g.title);
          a.href = DESK + g.path;
          a.rel = 'noopener';
          li.appendChild(a);
          var bits = [];
          if (typeof g.difficulty === 'string') bits.push(g.difficulty);
          if (typeof g.minutes === 'number') bits.push('about ' + g.minutes + ' min');
          if (typeof g.steps === 'number') bits.push(g.steps + (g.steps === 1 ? ' step' : ' steps'));
          if (bits.length) li.appendChild(document.createTextNode(' · ' + bits.join(' · ')));
          ul.appendChild(li);
        });
        card.appendChild(ul);
        box.appendChild(card);
      });
      box.hidden = false;
    })
    .catch(function () { /* keep the written text and link */ });
})();
