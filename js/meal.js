/* Sığınak · meal seçimi. Varsayılan meal arayüz diline göredir (Diyanet / Saheeh International / Hamidullah).
 * Diğer diller: Tanzil.net'in yayımladığı mealler (data/meal/<id>.js), metne dokunulmadan; mütercim adı her yerde yazılır.
 * Paket yalnız seçildiğinde bu cihaza iner; hiçbir yere istek göndermez. */
(function () {
  'use strict';
  var A = window.A, V = A.V, E = A.EYLEM, e = A.e, ik = A.ik;
  var L = window.MEAL_LISTE || [];
  function bul(id) { for (var i = 0; i < L.length; i++) if (L[i][0] === id) return L[i]; return null; }
  // Yeni arayüz dillerinde varsayılan meal o dilin Tanzil mealidir
  var VARSAYILAN = { ar: 'ar.muyassar', id: 'id.indonesian', ur: 'ur.junagarhi', bn: 'bn.bengali', ms: 'ms.basmeih', ru: 'ru.kuliev',
    de: 'de.bubenheim', es: 'es.garcia', pt: 'pt.elhayek', sq: 'sq.ahmeti', bs: 'bs.korkut', az: 'az.musayev', uz: 'uz.sodik', sw: 'sw.barwani',
    ha: 'ha.gumi', so: 'so.abduh', ps: 'ps.abdulwali', hi: 'hi.hindi', zh: 'zh.jian', ku: 'ku.asan', tt: 'tt.nugman', ug: 'ug.saleh',
    ta: 'ta.tamil', ml: 'ml.abdulhameed', th: 'th.thai', it: 'it.piccardo', nl: 'nl.siregar', sv: 'sv.bernstrom', am: 'am.sadiq',
    dv: 'dv.divehi', sd: 'sd.amroti' }[A.dil];
  var sec = typeof A.D.ayar.mealId === 'string' ? bul(A.D.ayar.mealId) : null;
  if (!sec && VARSAYILAN) sec = bul(VARSAYILAN);
  var VARS = { tr: ['Türkçe', 'Diyanet İşleri Başkanlığı'], en: ['English', 'Saheeh International'], fr: ['Français', 'Muhammad Hamidullah'] }[A.dil || 'tr'] ||
    ['Türkçe', 'Diyanet İşleri Başkanlığı'];
  A.mealBilgi = function (v) { return sec && (!v || v.__meal === sec[0]) ? { ad: sec[1], mutercim: sec[2] } : { ad: VARS[0], mutercim: VARS[1] }; };
  A.mealOz = sec ? ' lang="' + sec[4] + '" dir="' + sec[3] + '" translate="no"' : '';

  /* ---------- seçim paneli ---------- */
  function satir(id, ad, mt) {
    var s = (sec ? sec[0] : '') === id;
    return '<button data-act="mealTamam" data-v="' + id + '"><span class="ic"><span class="b1" translate="no">' + e(ad) + '</span>' +
      '<span class="b2" translate="no">' + e(mt) + '</span></span>' + (s ? ik('tik', 'k') : '') + '</button>';
  }
  E.mealSec = function () {
    A.panel('Kur’an meali', '<p class="alt-yazi" style="margin:0 0 10px">Meal Tanzil.net’in yayımladığı metinlerden olduğu gibi alınır; mütercimin adı yazılıdır. Seçtiğin meal bu cihaza bir kez iner.</p>' +
      '<div class="ara-kutu">' + ik('ara', 'k') + '<input class="giris" id="mlAra" type="search" placeholder="Dil ara" aria-label="Dil ara" autocomplete="off"></div>' +
      '<div class="liste" id="mlListe"></div>', { odak: '#mlAra' });
    var ciz = function () {
      var q = A.norm(A.$('#mlAra').value);
      var h = !VARSAYILAN && (!q || A.norm(VARS[0] + ' ' + VARS[1]).indexOf(q) >= 0) ? satir('', VARS[0], VARS[1]) : '';
      L.forEach(function (x) { if (!q || A.norm(x[1] + ' ' + x[2] + ' ' + x[4]).indexOf(q) >= 0) h += satir(x[0], x[1], x[2]); });
      A.$('#mlListe').innerHTML = h;
    };
    A.$('#mlAra').addEventListener('input', ciz); ciz();
  };
  E.mealTamam = function (el) {
    var v = el.getAttribute('data-v');
    if (v && bul(v)) A.D.ayar.mealId = v; else delete A.D.ayar.mealId;
    A.kaydet(true); location.reload();
  };
  var ayarlar = V.ayarlar;
  V.ayarlar = function (p) {
    var r = ayarlar(p), b = A.mealBilgi();
    r.h = '<div class="kart"><h2>Kur’an meali</h2><div class="ayar"><span class="ic">Meal<small translate="no">' + e(b.ad) + ' · ' + e(b.mutercim) + '</small></span>' +
      '<button class="btn kk" data-act="mealSec">' + ik('liste', 'k') + 'Değiştir</button></div>' +
      '<p class="kucuk" style="margin:8px 0 0">' + (L.length + 3) + ' dilde meal · Tanzil.net</p></div>' + r.h;
    return r;
  };
  if (!sec) return;

  /* ---------- seçili meal: sure yüklenince mealleri değiştir ---------- */
  A.mealGrup = function () { return null; };   // Diyanet'in ortak meal grupları yalnız Türkçe mealde
  var yukle = A.yukle;
  A.yukle = function (src) {
    var m = /^data\/sure\/(\d{3})\.js$/.exec(src);
    if (!m) return yukle(src);
    var n = +m[1];
    return Promise.all([yukle(src), yukle('data/meal/' + sec[0] + '.js').catch(function () { A.toast && A.toast('Meal indirilemedi; internete bağlanınca yeniden dene.', 2600); })]).then(function () {
      var v = window.__SURE[n], t = window.__MEALX && window.__MEALX[sec[0]] && window.__MEALX[sec[0]][n - 1];
      if (v && t && v.__meal !== sec[0]) { for (var k = 0; k < v.length; k++) if (t[k]) v[k][2] = t[k]; v.__meal = sec[0]; }
    });
  };
})();
