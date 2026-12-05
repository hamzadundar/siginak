/* Sığınak · dil (Türkçe, English, Français ve BILGI tablosundaki diğer diller). Arayüz Türkçe yazılır; EN/FR'de her çizimden sonra
 * metinler cihazdaki sözlükle (data/dil-xx.js) çevrilir. Kur'an meali Tanzil'den (Saheeh International,
 * Hamidullah). Hiçbir yere istek göndermez; seçim yalnız bu cihazda tutulur. */
(function () {
  'use strict';
  var A = window.A, V = A.V, E = A.EYLEM;
  // [kendi adı, tarih yerel ayarı, sağdan sola mı, Hicri yıl eki, pusula harfleri K D G B]
  var BILGI = {
    tr: ['Türkçe', 'tr-TR'], en: ['English', 'en-GB', 0, ' AH', 'NESW'], fr: ['Français', 'fr-FR', 0, ' AH', 'NESO'],
    ar: ['العربية', 'ar', 1, ' هـ', 'شقجغ'], id: ['Bahasa Indonesia', 'id-ID', 0, ' H', 'UTSB'], ur: ['اردو', 'ur-PK', 1, ' ھ'],
    bn: ['বাংলা', 'bn-BD', 0, ' হি.', ['উ', 'পূ', 'দ', 'প']], ms: ['Bahasa Melayu', 'ms-MY', 0, ' H', 'UTSB'],
    ru: ['Русский', 'ru-RU', 0, ' г. х.', 'СВЮЗ'], de: ['Deutsch', 'de-DE', 0, ' n. H.', 'NOSW'], es: ['Español', 'es-ES', 0, ' H', 'NESO'],
    pt: ['Português', 'pt-BR', 0, ' H', 'NLSO'], bs: ['Bosanski', 'bs-BA', 0, ' h.', 'SIJZ'], sq: ['Shqip', 'sq-AL', 0, ' h.', 'VLJP'],
    az: ['Azərbaycanca', 'az-AZ', 0, ' h.'], uz: ['Oʻzbekcha', 'uz-UZ', 0, ' h.'],
    it: ['Italiano', 'it-IT', 0, ' E.', 'NESO'], nl: ['Nederlands', 'nl-NL', 0, ' AH', 'NOZW'], sv: ['Svenska', 'sv-SE', 0, ' AH', 'NÖSV'],
    sw: ['Kiswahili', 'sw-KE', 0, ' H'], hi: ['हिन्दी', 'hi-IN'], zh: ['中文', 'zh-CN', 0, '', '北东南西'], ha: ['Hausa', 'ha-NG'], so: ['Soomaali', 'so-SO']
  };
  var ANAHTAR = 'sgn-dil', DILLER = Object.keys(BILGI);
  // Yeni diller (tr/en/fr dışındakiler): yalnız arayüz çevrilir. Dinî açıklamalar Türkçe kalır (âlim kontrolü olmadan çevrilmez).
  var YENI = {}, RTL = {};
  DILLER.forEach(function (k) { if (!/^(tr|en|fr)$/.test(k)) YENI[k] = 1; if (BILGI[k][2]) RTL[k] = 1; });
  var dil = null;
  try { dil = localStorage.getItem(ANAHTAR); } catch (err) {}
  if (DILLER.indexOf(dil) < 0) {
    var l = ((navigator.languages && navigator.languages[0]) || navigator.language || 'tr').toLowerCase();
    var k = l.slice(0, 2) === 'in' ? 'id' : l.slice(0, 2);
    dil = DILLER.indexOf(k) >= 0 ? k : 'en';
  }
  A.dil = dil;
  var YER = BILGI[dil][1];
  var RAKAM = { numberingSystem: 'latn' };   // saatler Latin rakamla yazılıyor; tarihler de öyle olsun
  function ops(o) { for (var k in RAKAM) o[k] = RAKAM[k]; return o; }

  /* ---------- dil seçimi (Ayarlar) ---------- */
  E.dil = function (el) {
    var v = el.getAttribute('data-v');
    try { localStorage.setItem(ANAHTAR, v); } catch (err) {}
    location.reload();
  };
  var ayarlar = V.ayarlar;
  V.ayarlar = function (p) {
    var r = ayarlar(p);
    r.h = '<div class="kart" translate="no"><h2>Dil · Language · اللغة</h2><div class="bolum dil-liste" role="group" aria-label="Dil · Language · اللغة">' +
      DILLER.map(function (k) { return [k, BILGI[k][0]]; }).map(function (x) {
        return '<button data-act="dil" data-v="' + x[0] + '" lang="' + x[0] + '"' + (RTL[x[0]] ? ' dir="rtl"' : '') + ' class="' + (dil === x[0] ? 'secili' : '') + '">' + x[1] + '</button>';
      }).join('') + '</div></div>' + r.h;
    return r;
  };
  if (dil === 'tr') return;

  document.documentElement.setAttribute('lang', dil);
  if (RTL[dil]) document.documentElement.setAttribute('dir', 'rtl');
  if (YENI[dil]) document.documentElement.setAttribute('data-yeni', dil);

  /* ---------- tarih ---------- */
  var ay = [], gun = [], gk = [];
  try {
    for (var i = 0; i < 12; i++) ay.push(new Intl.DateTimeFormat(YER, ops({ month: 'long' })).format(new Date(2024, i, 15)));
    for (var j = 0; j < 7; j++) {
      var t = new Date(2024, 0, 7 + j);   // 7 Ocak 2024 Pazar
      gun.push(new Intl.DateTimeFormat(YER, ops({ weekday: 'long' })).format(t));
      gk.push(new Intl.DateTimeFormat(YER, ops({ weekday: 'short' })).format(t).replace(/\.$/, ''));
    }
    var bas = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
    A.AYLAR = ay.map(bas); A.GUNLER = gun.map(bas); A.GUN_KISA = gk.map(bas);
  } catch (err) {}
  A.tarihYaz = function (t) {
    try { return new Intl.DateTimeFormat(YER, ops({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })).format(t); }
    catch (err) { return t.toDateString(); }
  };
  A.hicriYaz = function (t) {
    try {
      var p = new Intl.DateTimeFormat(YER, ops({ calendar: 'islamic-umalqura', day: 'numeric', month: 'long', year: 'numeric' })).formatToParts(t), o = {};
      p.forEach(function (x) { o[x.type] = x.value; });
      return o.day && o.month && o.year ? o.day + ' ' + o.month + ' ' + o.year.replace(/\D+$/, '') + (BILGI[dil][3] || ' AH') : '';
    } catch (err) { return ''; }
  };

  /* ---------- Kur'an meali ---------- */
  A.mealGrup = function () { return null; };   // Diyanet'in ortak meal grupları yalnız Türkçe mealde geçerli
  var yukle = A.yukle;
  A.yukle = function (src) {
    if (src === 'data/meal-ara.js') return yukle('data/meal-ara-' + (YENI[dil] ? 'en' : dil) + '.js');
    var m = /^data\/sure\/(\d{3})\.js$/.exec(src);
    if (!m) return yukle(src);
    var n = +m[1];
    return Promise.all([yukle(src), yukle('data/meal-' + (YENI[dil] ? 'en' : dil) + '/' + m[1] + '.js').catch(function () {})]).then(function () {
      var v = window.__SURE[n], t = !YENI[dil] && window.__MEAL && window.__MEAL[n], o = window.__OKU && window.__OKU[n];   // yeni dillerde meal: meal.js (Tanzil)
      if (v && (t || o) && !v.__dil) { for (var k = 0; k < v.length; k++) { if (t && t[k]) v[k][2] = t[k]; if (o && o[k]) v[k][1] = o[k]; } v.__dil = dil; }
    });
  };

  /* ---------- paylaşım metni ---------- */
  var METIN = {
    en: 'Sığınak: Qur’an, prayer times, qibla, dhikr and duas. Free, no ads, works offline.',
    fr: 'Sığınak : Coran, horaires de prière, qibla, dhikr et invocations. Gratuit, sans publicité, fonctionne hors ligne.',
    ar: 'Sığınak: القرآن، مواقيت الصلاة، القبلة، الذكر والأدعية. مجاني، بلا إعلانات، يعمل دون إنترنت.',
    id: 'Sığınak: Al-Qur’an, jadwal salat, kiblat, zikir, dan doa. Gratis, tanpa iklan, bisa offline.',
    ur: 'Sığınak: قرآن، نماز کے اوقات، قبلہ، ذکر اور دعائیں۔ مفت، بغیر اشتہار، انٹرنیٹ کے بغیر چلتا ہے۔',
    bn: 'Sığınak: কুরআন, নামাজের সময়, কিবলা, জিকির ও দোয়া। বিনামূল্যে, বিজ্ঞাপন নেই, অফলাইনে চলে।'
  }[dil];
  var metinAl = function () {
    return METIN || ((window.DIL || {}).d || {})['Sığınak: Kur’an, namaz vakitleri, kıble, zikir ve dualar. Ücretsiz, reklamsız, internetsiz çalışır.'] ||
      'Sığınak: Qur’an, prayer times, qibla, dhikr and duas. Free, no ads, works offline.';
  };

  /* ---------- yeni dillerde dinî açıklama bölümleri: Türkçe kalır, başta not ---------- */
  if (YENI[dil]) {
    var NOT = '<div class="kart dil-not" role="note"><p class="kucuk" style="margin:0">Bu bölüm şimdilik yalnız Türkçe. Dinî açıklamalar, bir din âliminin kontrolünden geçmeden başka dile çevrilmez.</p></div>';
    var sar = function (ad, sart) {
      var f = V[ad]; if (!f) return;
      V[ad] = function (p) { var r = f(p); if (r && (!sart || sart(p || []))) r.h = NOT + (RTL[dil] ? '<div dir="ltr">' + (r.h || '') + '</div>' : (r.h || '')); return r; };
    };
    sar('ilmihal'); sar('kalbim');
    sar('namaz', function (p) { return /^(hoca|ozel|abdest|rekat|bilgi)$/.test(p[0] || ''); });
    sar('zikir', function (p) { return p[0] === 'tesbihat'; });
  }
  E.paylas = function () { A.paylas({ title: 'Sığınak', text: metinAl(), url: A.LINK }); };
  E.whatsapp = function () { window.open('https://wa.me/?text=' + encodeURIComponent(metinAl() + '\n' + A.LINK), '_blank', 'noopener'); };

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
          if (deg2) return m[1] + pr.filter(function (x) { return x !== ''; }).join(' · ') + m[3];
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
      if (x === document.documentElement) break;
      var lg = x.getAttribute('lang'); if (lg === 'ar' || lg === 'tr') return true; if (lg && lg !== dil) return false;
    }
    return false;
  }
  var OZN = ['placeholder', 'aria-label', 'title', 'alt'];
  var yh = BILGI[dil][4] || 'NESW', YON = { K: yh[0], D: yh[1], G: yh[2], B: yh[3] };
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
