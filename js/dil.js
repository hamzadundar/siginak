/* Sığınak · dil (Türkçe / English / Français). Arayüz Türkçe yazılır; EN/FR'de her çizimden sonra
 * metinler cihazdaki sözlükle (data/dil-xx.js) çevrilir. Kur'an meali Tanzil'den (Saheeh International,
 * Hamidullah). Hiçbir yere istek göndermez; seçim yalnız bu cihazda tutulur. */
(function () {
  'use strict';
  var A = window.A, V = A.V, E = A.EYLEM;
  var ANAHTAR = 'sgn-dil', DILLER = ['tr', 'en', 'fr'];
  var dil = null;
  try { dil = localStorage.getItem(ANAHTAR); } catch (err) {}
  if (DILLER.indexOf(dil) < 0) {
    var l = ((navigator.languages && navigator.languages[0]) || navigator.language || 'tr').toLowerCase();
    dil = /^tr/.test(l) ? 'tr' : /^fr/.test(l) ? 'fr' : 'en';
  }
  A.dil = dil;
  var YER = { tr: 'tr-TR', en: 'en-GB', fr: 'fr-FR' }[dil];

  /* ---------- dil seçimi (Ayarlar) ---------- */
  E.dil = function (el) {
    var v = el.getAttribute('data-v');
    try { localStorage.setItem(ANAHTAR, v); } catch (err) {}
    location.reload();
  };
  var ayarlar = V.ayarlar;
  V.ayarlar = function (p) {
    var r = ayarlar(p);
    r.h = '<div class="kart" translate="no"><h2>Dil · Language · Langue</h2><div class="bolum" role="group" aria-label="Dil · Language · Langue">' +
      [['tr', 'Türkçe'], ['en', 'English'], ['fr', 'Français']].map(function (x) {
        return '<button data-act="dil" data-v="' + x[0] + '" lang="' + x[0] + '" class="' + (dil === x[0] ? 'secili' : '') + '">' + x[1] + '</button>';
      }).join('') + '</div></div>' + r.h;
    return r;
  };
  if (dil === 'tr') return;

  document.documentElement.setAttribute('lang', dil);

  /* ---------- tarih ---------- */
  var ay = [], gun = [], gk = [];
  try {
    for (var i = 0; i < 12; i++) ay.push(new Intl.DateTimeFormat(YER, { month: 'long' }).format(new Date(2024, i, 15)));
    for (var j = 0; j < 7; j++) {
      var t = new Date(2024, 0, 7 + j);   // 7 Ocak 2024 Pazar
      gun.push(new Intl.DateTimeFormat(YER, { weekday: 'long' }).format(t));
      gk.push(new Intl.DateTimeFormat(YER, { weekday: 'short' }).format(t).replace(/\.$/, ''));
    }
    var bas = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
    A.AYLAR = ay.map(bas); A.GUNLER = gun.map(bas); A.GUN_KISA = gk.map(bas);
  } catch (err) {}
  A.tarihYaz = function (t) {
    try { return new Intl.DateTimeFormat(YER, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(t); }
    catch (err) { return t.toDateString(); }
  };
  A.hicriYaz = function (t) {
    try {
      var p = new Intl.DateTimeFormat(YER + '-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).formatToParts(t), o = {};
      p.forEach(function (x) { o[x.type] = x.value; });
      return o.day && o.month && o.year ? o.day + ' ' + o.month + ' ' + o.year.replace(/\D+$/, '') + ' AH' : '';
    } catch (err) { return ''; }
  };

  /* ---------- Kur'an meali ---------- */
  A.mealGrup = function () { return null; };   // Diyanet'in ortak meal grupları yalnız Türkçe mealde geçerli
  var yukle = A.yukle;
  A.yukle = function (src) {
    if (src === 'data/meal-ara.js') return yukle('data/meal-ara-' + dil + '.js');
    var m = /^data\/sure\/(\d{3})\.js$/.exec(src);
    if (!m) return yukle(src);
    var n = +m[1];
    return Promise.all([yukle(src), yukle('data/meal-' + dil + '/' + m[1] + '.js').catch(function () {})]).then(function () {
      var v = window.__SURE[n], t = window.__MEAL && window.__MEAL[n], o = window.__OKU && window.__OKU[n];
      if (v && t && !v.__dil) { for (var k = 0; k < v.length; k++) { if (t[k]) v[k][2] = t[k]; if (o && o[k]) v[k][1] = o[k]; } v.__dil = dil; }
    });
  };

  /* ---------- paylaşım metni ---------- */
  var METIN = {
    en: 'Sığınak: Qur’an, prayer times, qibla, dhikr and duas. Free, no ads, works offline.',
    fr: 'Sığınak : Coran, horaires de prière, qibla, dhikr et invocations. Gratuit, sans publicité, fonctionne hors ligne.'
  }[dil];
  E.paylas = function () { A.paylas({ title: 'Sığınak', text: METIN, url: A.LINK }); };
  E.whatsapp = function () { window.open('https://wa.me/?text=' + encodeURIComponent(METIN + '\n' + A.LINK), '_blank', 'noopener'); };

  /* ---------- sözlük ---------- */
  var D = {}, N = {}, RX = null, HARF = /[A-Za-zçğıöşüÇĞİÖŞÜâîû]{2}/;
  function kur() {
    var P = window.DIL; if (!P || P.l !== dil) return false;
    D = P.d; N = P.n;
    var H = 'A-Za-z0-9çğıöşüÇĞİÖŞÜâîûÂÎÛ’\'';
    RX = new RegExp('(^|[^' + H + '])(' + P.a.map(function (x) { return x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')(?=[^' + H + ']|$)|([0-9]+)', 'g');
    if (window.SECME && P.s) for (var k in P.s) if (SECME[k]) SECME[k][2] = P.s[k];
    if (window.SECME && P.o) for (var q in P.o) if (SECME[q]) SECME[q][1] = P.o[q];   // okunuş: İngilizce yazım
    if (window.SIGINAK && P.y) SIGINAK.ayetler.forEach(function (a, i) { if (P.y[i]) a.tr = P.y[i]; });
    return true;
  }
  function cevir(t) {
    if (!RX || !t) return null;
    var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(t), oz = m[2].replace(/\s+/g, ' ');
    if (!oz) return null;
    var deg = [], i = 0;
    var k = oz.replace(RX, function (h, on, ad, sayi) { deg.push(ad || sayi); return ad ? (on || '') + '{' + (i++) + '}' : '{' + (i++) + '}'; });
    var v = D[k];
    if (v === undefined) {
      if (!deg.length || HARF.test(k.replace(/\{\d+\}/g, ''))) {
        // "anlam · Mekkî · 8 ayet" gibi birleşik satırlar: parça parça çevir
        if (oz.indexOf(' · ') > 0) {
          var deg2 = false, pr = oz.split(' · ').map(function (p) { var c = cevir(p); if (c !== null) { deg2 = true; return c; } return p; });
          if (deg2) return m[1] + pr.join(' · ') + m[3];
        }
        if (window.__dilKacan && /[çğıöşüÇĞİÖŞÜ]/.test(k)) __dilKacan.add(k);
        return null;
      }
      v = k;   // yalnız ad/sayı: adı çevir
    }
    var c = v.replace(/\{(\d+)\}/g, function (h, n) { var x = deg[+n]; return x == null ? '' : (N[x] || x); });
    return c === oz ? null : m[1] + c + m[3];
  }
  A.cevir = function (t) { return cevir(t) || t; };

  var ATLA = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, NOSCRIPT: 1 };
  function atla(el) {
    for (var x = el; x && x.nodeType === 1; x = x.parentNode) {
      if (ATLA[x.tagName] || x.getAttribute('translate') === 'no') return true;
      var lg = x.getAttribute('lang'); if (lg && lg !== dil) return lg === 'ar' || lg === 'tr';
      if (x === document.documentElement) break;
    }
    return false;
  }
  var OZN = ['placeholder', 'aria-label', 'title', 'alt'];
  var YON = { K: 'N', D: 'E', G: 'S', B: dil === 'fr' ? 'O' : 'W' };
  function metin(n) {
    var p = n.parentNode; if (!p || p.nodeType !== 1) return;
    if (p.tagName === 'TITLE') { baslik(); return; }
    if (atla(p)) return;
    if (p.tagName === 'text' && YON[n.nodeValue]) { n.nodeValue = YON[n.nodeValue]; return; }   // pusula harfleri
    var c = cevir(n.nodeValue); if (c !== null) n.nodeValue = c;
  }
  function oznitelik(el) {
    if (atla(el)) return;
    for (var i = 0; i < OZN.length; i++) {
      var v = el.getAttribute(OZN[i]); if (!v) continue;
      var c = cevir(v); if (c !== null) el.setAttribute(OZN[i], c);
    }
  }
  function agac(kok) {
    if (kok.nodeType === 3) { metin(kok); return; }
    if (kok.nodeType !== 1) return;
    if (kok.hasAttribute) oznitelik(kok);
    var w = document.createTreeWalker(kok, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, null), x;
    while ((x = w.nextNode())) { if (x.nodeType === 3) metin(x); else oznitelik(x); }
  }
  var bYazi = '';
  function baslik() {
    var t = document.title; if (t === bYazi) return;
    bYazi = t.split(' · ').map(function (p) { return cevir(p) || p; }).join(' · ');
    if (bYazi !== t) document.title = bYazi;
  }
  function basla() {
    if (!kur()) return;
    agac(document.documentElement); baslik();
    new MutationObserver(function (l) {
      for (var i = 0; i < l.length; i++) {
        var m = l[i];
        if (m.type === 'childList') { for (var j = 0; j < m.addedNodes.length; j++) agac(m.addedNodes[j]); if (m.target.tagName === 'TITLE') baslik(); }
        else if (m.type === 'characterData') metin(m.target);
        else if (m.type === 'attributes') oznitelik(m.target);
      }
    }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: OZN });
  }
  window.__dilHazir = basla;
  // sözlük, bu betikten hemen sonra ve app.js'ten önce yüklenir (aynı köken; CSP 'self')
  document.write('<script src="data/dil-' + dil + '.js"><\/script>');
})();
