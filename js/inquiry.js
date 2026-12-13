/* Inquiry form on the contact page: builds a pre-filled e-mail (mailto) from the fields.
   Nothing is sent from the page. The address comes from assembleLink() in site.js, so it is not in the HTML source. */
(function () {
  var form = document.getElementById('inquiry-form');
  if (!form) return;

  /* ?product=<id> pre-selects the product (links from the product pages); ?medium=<text> fills the medium (home page) */
  var params = new URLSearchParams(window.location.search);
  var wanted = params.get('product');
  var medium = params.get('medium');
  if (medium && form.elements.medium) form.elements.medium.value = medium.slice(0, 20);
  var sel = form.elements.product;
  if (wanted && sel) {
    Array.prototype.forEach.call(sel.options, function (o) { if (o.value === wanted) sel.value = wanted; });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var lines = [];
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name || !el.dataset.label) return;
      var v = el.tagName === 'SELECT' ? (el.value ? el.options[el.selectedIndex].textContent : '') : el.value.trim();
      if (v) lines.push(el.dataset.label + ': ' + v);
    });
    var productName = sel && sel.value ? sel.options[sel.selectedIndex].textContent : '';
    var subject = form.dataset.subject + (productName ? ': ' + productName : '');
    var body = lines.join('\r\n') + '\r\n\r\n' + form.dataset.note;
    window.location.href = assembleLink('mailMain') + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  });
})();
