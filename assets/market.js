// Country-specific bits of the page, picked by the device's time zone, or by the visitor's own pick in the header's
// country switch (MY / SG, data-set-market; kept in localStorage 'invois.market'). No network call.
// The HTML carries Malaysia's version, which crawlers, visitors without JS and every other time zone see.
// Marked elements get the visitor's country's text:
//   data-price="free|month|year"  plan prices (as Google Play charges them)
//   data-cur                      an element whose example amounts ("RM 200") take the country's symbol;
//                                 the numbers stay (no wrapper element, so the page's own styles are untouched)
//   data-place                    the example customer's town
//   data-words                    an element whose country terms (SST) take the country's own (whole words)
//   data-market-only="SG"         shown only for that country (shipped hidden); data-market-default is hidden then
//   data-market-hide="SG"         not shown for that country (e.g. the Malaysian guides' links), set by style
//   data-alt-<code>               an <img> with a version for that country: src x-en.webp -> x-sg-en.webp, alt from
//                                 the attribute (only images that have one; the others stay Malaysian)
// A new country = 1 entry here (its IANA time zones and its strings; marketing repo knowledge/markets.json).
// Loaded without defer right after the hero, so the hero is swapped before it is painted; runs again right after
// the section with swapped images (an inline call) and once the rest of the page has loaded.
(function () {
  var MARKETS = {
    SG: {
      zones: ['Asia/Singapore', 'Singapore'],
      price: { free: 'SGD 0', month: 'SGD 7.90', year: 'SGD 79' },
      cur: 'SGD',
      words: { SST: 'GST' },
      place: 'Tampines'
    }
  };
  var DEFAULT = 'MY' // what the HTML carries
  var KEY = 'invois.market'
  var tz = '', picked = null, code = DEFAULT, c;
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  try { picked = localStorage.getItem(KEY); } catch (e) {}
  if (picked === DEFAULT || MARKETS[picked]) code = picked;
  else for (c in MARKETS) if (MARKETS[c].zones.indexOf(tz) >= 0) { code = c; break; }
  // the switch: the current country is marked; a pick is kept and the page reloads in that country
  var sw = document.querySelectorAll('[data-set-market]');
  for (var i = 0; i < sw.length; i++) {
    if (sw[i].getAttribute('data-set-market') === code) sw[i].setAttribute('aria-current', 'true');
    else sw[i].removeAttribute('aria-current');
    sw[i].onclick = function (e) {
      e.preventDefault();
      try { localStorage.setItem(KEY, this.getAttribute('data-set-market')); } catch (x) {}
      location.reload();
    };
  }
  var m = MARKETS[code];
  if (!m) return;
  document.documentElement.setAttribute('data-market', code);
  function swap() {
    var hides = document.querySelectorAll('[data-market-hide]');
    for (var h = 0; h < hides.length; h++)
      if (hides[h].getAttribute('data-market-hide').split(' ').indexOf(code) >= 0) hides[h].style.display = 'none';
    var only = document.querySelectorAll('[data-market-only]');
    for (var o = 0; o < only.length; o++) only[o].hidden = only[o].getAttribute('data-market-only') !== code;
    var defs = document.querySelectorAll('[data-market-default]');
    for (var d = 0; d < defs.length; d++) // hidden only where this country has its own version beside it
      defs[d].hidden = !!defs[d].parentNode.querySelector('[data-market-only="' + code + '"]');
    var els = document.querySelectorAll('[data-price],[data-place]');
    for (var i = 0; i < els.length; i++) {
      var e = els[i];
      var t = e.hasAttribute('data-price') ? m.price[e.getAttribute('data-price')] : m.place;
      if (t && e.textContent !== t) e.textContent = t;
    }
    var cs = document.querySelectorAll('[data-cur]');
    for (var j = 0; j < cs.length; j++) {
      var w = document.createTreeWalker(cs[j], NodeFilter.SHOW_TEXT, null), n;
      while ((n = w.nextNode())) n.nodeValue = n.nodeValue.replace(/RM(?=[ \u00a0]\d)/g, m.cur);
    }
    var im = document.querySelectorAll('img[data-alt-' + code.toLowerCase() + ']');
    for (var q = 0; q < im.length; q++) {
      var img = im[q], src = img.getAttribute('src'), suf = '-' + code.toLowerCase();
      if (src.indexOf(suf + '-') >= 0) continue;
      img.setAttribute('src', src.replace(/-([a-z]{2})\.webp$/, suf + '-$1.webp'));
      img.setAttribute('alt', img.getAttribute('data-alt-' + code.toLowerCase()));
    }
    var ws = m.words ? document.querySelectorAll('[data-words]') : [];
    for (var k = 0; k < ws.length; k++) {
      var tw = document.createTreeWalker(ws[k], NodeFilter.SHOW_TEXT, null), tn;
      while ((tn = tw.nextNode())) for (var from in m.words)
        tn.nodeValue = tn.nodeValue.replace(new RegExp('\\b' + from + '\\b', 'g'), m.words[from]);
    }
  }
  window.invoisMarket = swap; // also called inline right after sections with swapped images, before they load
  swap();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', swap);
})();
