// Header country/language menu (<details class="region">): close it on a click outside or Esc. It opens without this file.
(function () {
  var d = document.querySelector('.region');
  if (!d) return;
  document.addEventListener('click', function (e) { if (d.open && !d.contains(e.target)) d.open = false; });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || !d.open) return;
    d.open = false;
    d.querySelector('summary').focus();
  });
})();
