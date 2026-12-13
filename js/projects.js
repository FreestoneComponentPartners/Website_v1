/* Projects index: filters by medium, product and country. Without JavaScript all projects are shown.
   The filter state is kept in the URL (?medium=…&product=…&country=…) so a filtered view can be shared. */
(function () {
  var form = document.getElementById('proj-filters');
  if (!form) return;
  var cards = Array.prototype.slice.call(document.querySelectorAll('.proj-card'));
  var count = document.getElementById('f-count');
  var none = document.getElementById('f-none');
  var keys = ['medium', 'product', 'country'];

  function has(attr, v) { return attr.split('|').indexOf(v) !== -1; }

  function apply() {
    var f = {};
    keys.forEach(function (k) { f[k] = form.elements[k].value; });
    var shown = 0;
    cards.forEach(function (c) {
      var ok = (!f.medium || has(c.dataset.medium, f.medium)) &&
               (!f.product || has(c.dataset.product, f.product)) &&
               (!f.country || c.dataset.country === f.country);
      c.hidden = !ok;
      if (ok) shown++;
    });
    count.textContent = shown + ' ' + form.dataset.shown;
    none.hidden = shown !== 0;
    var q = keys.filter(function (k) { return f[k]; }).map(function (k) { return k + '=' + encodeURIComponent(f[k]); }).join('&');
    try { history.replaceState(null, '', window.location.pathname + (q ? '?' + q : '')); } catch (e) {}
  }

  var params = new URLSearchParams(window.location.search);
  keys.forEach(function (k) {
    var v = params.get(k), sel = form.elements[k];
    if (v) Array.prototype.forEach.call(sel.options, function (o) { if (o.value === v) sel.value = v; });
    sel.addEventListener('change', apply);
  });
  document.getElementById('f-reset').addEventListener('click', function () {
    keys.forEach(function (k) { form.elements[k].value = ''; });
    apply();
  });
  apply();
})();
