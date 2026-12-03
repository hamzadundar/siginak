/* Sığınak · yönlendirici, gezinme, tema, başlatma */
(function () {
  'use strict';
  var A = window.A, e = A.e, ik = A.ik, V = A.V, E = A.EYLEM;

  var BOLUM = [
    ['bugun', 'Bugün', 'bugun'], ['kuran', 'Kur’an', 'kuran'], ['dinle', 'Dinle', 'dinle'], ['namaz', 'Namaz', 'namaz'],
    ['zikir', 'Zikir', 'zikir'], ['dualar', 'Dualar', 'dualar'], ['kalbim', 'Kalbim', 'kalbim'], ['ilmihal', 'İlmihal', 'ilmihal'], ['ayarlar', 'Ayarlar', 'ayarlar']
  ];
  var ALT = ['bugun', 'kuran', 'namaz', 'zikir'];

  /* ---------- tema ---------- */
  A.temaUygula = function () {
    var a = A.D.ayar, r = document.documentElement;
    r.setAttribute('data-tema', a.tema || 'turkuaz');
    r.style.setProperty('--olcek', a.olcek || 1);
    if (a.arBoy) r.style.setProperty('--ar-boy', a.arBoy + 'px'); else r.style.removeProperty('--ar-boy');
    var koyu = a.tema === 'gece' || a.tema === 'turkuaz' || (a.tema === 'oto' && !(window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches));
    var m = A.$('meta[name="theme-color"]'); if (m) m.setAttribute('content', a.tema === 'turkuaz' ? '#03100f' : koyu ? '#060a13' : '#f6f1e6');
  };
  if (window.matchMedia) { var mq = matchMedia('(prefers-color-scheme: light)'); if (mq.addEventListener) mq.addEventListener('change', A.temaUygula); }

  /* ---------- gezinme ---------- */
  function navCiz(akt) {
    A.$('#ray').innerHTML = '<div class="logo">' + A.LOGO + 'Sığınak</div>' + BOLUM.map(function (b) {
      return '<a href="#/' + b[0] + '" class="' + (akt === b[0] ? 'secili' : '') + '"' + (akt === b[0] ? ' aria-current="page"' : '') + '>' + ik(b[2]) + b[1] + '</a>';
    }).join('') + '<div class="not">Ücretsiz · reklamsız · çevrimdışı</div>';
    var daha = ALT.indexOf(akt) < 0;
    A.$('#altnav').innerHTML = ALT.map(function (k) {
      var b = BOLUM.filter(function (x) { return x[0] === k; })[0];
      return '<a href="#/' + b[0] + '" class="' + (akt === b[0] ? 'secili' : '') + '"' + (akt === b[0] ? ' aria-current="page"' : '') + '>' + ik(b[2]) + b[1] + '</a>';
    }).join('') + '<button data-act="daha" class="' + (daha ? 'secili' : '') + '" aria-label="Diğer bölümler">' + ik('daha') + 'Daha</button>';
  }
  E.daha = function () {
    A.panel('Bölümler', '<div class="hizli" style="grid-template-columns:repeat(2,1fr)">' + BOLUM.map(function (b) {
      return '<a class="hz" href="#/' + b[0] + '" data-act="panelKapat"><span class="ikk">' + ik(b[2]) + '</span><span class="ic"><b>' + b[1] + '</b></span></a>';
    }).join('') + '<a class="hz" href="#/ara" data-act="panelKapat"><span class="ikk">' + ik('ara') + '</span><span class="ic"><b>Ara</b></span></a>' +
      '<button class="hz t" data-act="paylasPanel"><span class="ikk">' + ik('paylas') + '</span><span class="ic"><b>Paylaş</b></span></button></div>');
  };
  E.panelKapat = function () { A.panelKapat(); };
  E.ara = function () { location.hash = '#/ara'; };

  /* ---------- yönlendirici ---------- */
  A.temizle = [];
  var sonRota = '';
  function cozumle() {
    var h = (location.hash || '').replace(/^#\/?/, '');
    var p = h.split('/').map(function (x) { try { return decodeURIComponent(x); } catch (err) { return x; } });
    var ad = p.shift() || 'bugun';
    if (!V[ad]) ad = 'bugun';
    return { ad: ad, p: p, rota: ad + '/' + p.join('/') };
  }
  A.cizNo = 0;   // her çizimde artar; geç gelen (async) sonuçlar eski çizime yazılmasın
  function ciz(korukaydir) {
    var r = cozumle();
    A.cizNo++;
    A.temizle.forEach(function (f) { try { f(); } catch (err) {} }); A.temizle = [];
    A.panelKapat(true);
    var sonuc;
    try { sonuc = V[r.ad](r.p) || {}; }
    catch (err) { if (window.console) console.error(err); sonuc = { t: 'Sığınak', h: '<div class="bos">Bu bölüm açılamadı.</div>' }; }
    var ana = A.$('#ana');
    ana.innerHTML = sonuc.h || '';
    var ust = A.$('#ust');
    A.$('#baslik').textContent = sonuc.t || 'Sığınak';
    document.title = (sonuc.t ? sonuc.t + ' · ' : '') + 'Sığınak';
    var lg = A.$('.logo', ust);
    if (sonuc.geri) lg.outerHTML = '<a class="ib logo" href="' + sonuc.geri + '" aria-label="Geri">' + ik('geri') + '</a>';
    else lg.outerHTML = '<span class="logo" aria-hidden="true">' + A.LOGO + '</span>';
    A.$('[data-act="ara"]', ust).innerHTML = ik('ara');
    navCiz(r.ad === 'ara' ? '' : r.ad);
    if (!korukaydir && r.rota !== sonRota) window.scrollTo(0, 0);
    sonRota = r.rota;
    if (sonuc.sonra) try { sonuc.sonra(); } catch (err) { if (window.console) console.error(err); }
  }
  A.yenile = function (kaydirma) { var y = window.scrollY; ciz(true); if (!kaydirma) window.scrollTo(0, y); };
  window.addEventListener('hashchange', function () { ciz(false); });

  /* ---------- tek olay dinleyici ---------- */
  document.addEventListener('click', function (ev) {
    var el = ev.target.closest ? ev.target.closest('[data-act]') : null;
    if (!el || el.disabled) return;
    var f = E[el.getAttribute('data-act')];
    if (!f) return;
    if (el.tagName === 'A' && el.getAttribute('href') && el.getAttribute('data-act') === 'panelKapat') { A.panelKapat(true); return; }
    ev.preventDefault();
    f(el, ev);
  });

  /* gün değişince (gece yarısı / imsak) ekran yenilensin; uygulama öne gelince sayaçlar güncellensin */
  function gunAnahtar() { var s = A.sehir(); return s ? A.sehirGun(s) + '|' + A.namazGunu() : A.gun(); }
  var gun = gunAnahtar();
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState !== 'visible') return;
    var g = gunAnahtar();
    if (g !== gun) { gun = g; A.yenile(); }
    else if (A.$('#vakitKart')) A.$('#vakitKart').innerHTML = A.vakitKartIc();
  });

  /* ---------- başlat ---------- */
  // Turkuaz yeni varsayılan: varsayılan gecede kalanlar bir kez turkuaza geçer (sonra seçim kullanıcının)
  try { if (!localStorage.getItem('sgn-tema2')) { if (A.D.ayar.tema === 'gece') { A.D.ayar.tema = 'turkuaz'; A.kaydet(true); } localStorage.setItem('sgn-tema2', '1'); } } catch (err) {}
  A.temaUygula();
  var ilk = !A.D.kurulum;
  ciz(false);
  if (ilk) { A.D.kurulum = Date.now(); A.kaydet(); }
  // yeni cihaz: vakit göstermeden önce şehir sor (Bugün/Namaz açılışında)
  if (!A.sehir() && ilk && /^(bugun|namaz)$/.test(cozumle().ad)) setTimeout(function () { if (!A.sehir() && !A.$('#perde')) E.sehirSec(); }, 300);

  /* çevrimdışı: yalnızca http(s) üzerinde service worker */
  if ('serviceWorker' in navigator && A.cevrimici) {
    var doldur = function () {   // eksik çevrimdışı dosyaları (sure metinleri, meal arama, dua sesleri) indirmeyi sürdür
      navigator.serviceWorker.ready.then(function (k) { if (k.active) k.active.postMessage({ tip: 'doldur', dil: A.dil || 'tr' }); }).catch(function () {});
    };
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').then(function (k) {
        k.addEventListener('updatefound', function () {
          var y = k.installing; if (!y) return;
          y.addEventListener('statechange', function () { if (y.state === 'installed' && navigator.serviceWorker.controller) A.toast('Yeni sürüm indirildi; uygulamayı kapatıp açınca etkin olur.', 3500); });
        });
        doldur();
      }).catch(function () {});
    });
    window.addEventListener('online', doldur);
    // yeni sürüm devraldıysa: ana ekrandan açılan uygulama bellekte beklerken eski kalmasın.
    // Uzun süre (5 dk+) arka planda kalıp geri gelince ve ses çalmıyorsa sayfa yenilenir.
    var vardi = !!navigator.serviceWorker.controller, yeniSurum = false, gizlendi = 0;
    navigator.serviceWorker.addEventListener('controllerchange', function () { if (vardi) yeniSurum = true; vardi = true; });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') { gizlendi = Date.now(); return; }
      if (yeniSurum && gizlendi && Date.now() - gizlendi > 300000 && !(A.P && A.P.calisiyor) && !A.$('#perde')) { location.reload(); return; }
      doldur();
    });
  }
})();
