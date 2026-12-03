/* Sığınak · paylaş, QR ve telefona yükle */
(function () {
  'use strict';
  var A = window.A, e = A.e, ik = A.ik, V = A.V, E = A.EYLEM;
  var LINK = 'https://hamzadundar.github.io/siginak/';
  var METIN = 'Sığınak: Kur’an, namaz vakitleri, kıble, zikir ve dualar. Ücretsiz, reklamsız, internetsiz de çalışır.';
  var KAPAT = 'sgn-yukle-kapat';
  A.LINK = LINK;

  /* ---------- kopyala / paylaş ---------- */
  function kopyala(t, mesaj) {
    var bitti = function () { A.toast(mesaj || 'Kopyalandı'); };
    var eski = function () {
      var x = document.createElement('textarea'); x.value = t; x.setAttribute('readonly', ''); x.style.position = 'fixed'; x.style.opacity = '0';
      document.body.appendChild(x); x.select(); try { document.execCommand('copy'); } catch (err) {} x.remove(); bitti();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(bitti, eski); else eski();
  }
  A.kopyala = kopyala;
  A.paylas = function (veri, yedek) {
    if (navigator.share) { try { navigator.share(veri).catch(function () {}); return; } catch (err) {} }
    kopyala(yedek || [veri.text, veri.url].filter(Boolean).join('\n'), 'Kopyalandı; istediğin yere yapıştır');
  };
  E.paylas = function () { A.paylas({ title: 'Sığınak', text: METIN, url: LINK }); };
  E.linkKopyala = function () { kopyala(LINK, 'Bağlantı kopyalandı'); };
  E.whatsapp = function () { window.open('https://wa.me/?text=' + encodeURIComponent(METIN + '\n' + LINK), '_blank', 'noopener'); };

  /* ---------- telefona yükle ---------- */
  var istem = null;
  window.addEventListener('beforeinstallprompt', function (ev) { ev.preventDefault(); istem = ev; var k = A.$('#yukleKart'); if (k) k.outerHTML = yukleKart(); });
  window.addEventListener('appinstalled', function () { istem = null; try { localStorage.setItem(KAPAT, '1'); } catch (err) {} var k = A.$('#yukleKart'); if (k) k.remove(); A.toast('Sığınak ana ekrana eklendi'); });
  function yuklu() { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; }
  function ios() { return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
  function kapali() { try { return localStorage.getItem(KAPAT) === '1'; } catch (err) { return false; } }
  function adimlar() {
    if (ios()) return '<ol class="adim"><li>Safari’de aç (Chrome’da değil).</li><li>Alttaki <b>Paylaş</b> düğmesine bas (kare ve yukarı ok).</li><li><b>Ana Ekrana Ekle</b> › <b>Ekle</b>.</li></ol>';
    return '<ol class="adim"><li>Chrome’da sağ üstteki <b>⋮</b> menüsünü aç.</li><li><b>Ana ekrana ekle</b> ya da <b>Uygulamayı yükle</b>.</li><li><b>Yükle</b>’ye bas.</li></ol>';
  }
  function yukleKart() {
    if (!A.cevrimici || yuklu() || kapali()) return '';
    return '<div class="kart yukle-kart" id="yukleKart"><div class="satir ara"><h2 style="margin:0">Telefona yükle</h2>' +
      '<button class="ib" data-act="yukleKapat" aria-label="Gizle">' + ik('kapat', 'k') + '</button></div>' +
      '<p class="alt-yazi" style="margin:6px 0 12px">Ana ekranda uygulama gibi açılır, internetsiz çalışır, yer kaplamaz.</p>' +
      (istem ? '<button class="btn ana blok" data-act="yukle">' + ik('indir', 'k') + 'Yükle</button>' : adimlar()) + '</div>';
  }
  A.yukleKart = yukleKart;
  E.yukle = function () {
    if (!istem) { A.panel('Telefona yükle', adimlar()); return; }
    istem.prompt();
    (istem.userChoice || Promise.resolve()).then(function () { istem = null; A.yenile(); });
  };
  E.yukleKapat = function () { try { localStorage.setItem(KAPAT, '1'); } catch (err) {} var k = A.$('#yukleKart'); if (k) k.remove(); A.toast('Gizlendi. Ayarlar › Paylaş’tan yine ulaşırsın.'); };

  /* ---------- paylaş paneli (QR + bağlantı) ---------- */
  function paylasIc() {
    return '<div class="qr-kutu"><img src="icons/qr.png" width="200" height="200" alt="Sığınak bağlantısının karekodu"></div>' +
      '<p class="kucuk" style="text-align:center;margin:8px 0 14px">Karşındaki kişi telefon kamerasını bu koda tutsun, Sığınak açılır.</p>' +
      '<div class="link-satir"><span>' + e(LINK.replace('https://', '')) + '</span><button class="btn kk" data-act="linkKopyala">' + ik('kopya', 'k') + 'Kopyala</button></div>' +
      '<div class="ikili"><button class="btn ana" data-act="paylas">' + ik('paylas', 'k') + 'Paylaş</button>' +
      '<button class="btn tur" data-act="whatsapp">' + ik('mesaj', 'k') + 'WhatsApp</button></div>' +
      (A.cevrimici && !yuklu() ? '<button class="btn blok" data-act="yukle" style="margin-top:10px">' + ik('indir', 'k') + 'Bu telefona yükle</button>' : '');
  }
  E.paylasPanel = function () { A.panel('Sığınak’ı paylaş', paylasIc()); };

  /* ---------- ekranlara ekle ---------- */
  var bugun = V.bugun;
  V.bugun = function (p) {
    var r = bugun(p);
    r.h = r.h + yukleKart() +
      '<button class="kart paylas-serit" data-act="paylasPanel"><span class="ikk">' + ik('paylas') + '</span><span class="ic"><b>Sığınak’ı paylaş</b><small>Karekod, bağlantı, WhatsApp</small></span>' + ik('sag', 'k') + '</button>';
    return r;
  };
  var ayarlar = V.ayarlar;
  V.ayarlar = function (p) {
    var r = ayarlar(p);
    r.h = '<div class="kart"><h2>Paylaş</h2>' + paylasIc() + '</div>' + r.h;
    return r;
  };
})();
