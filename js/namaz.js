/* Sığınak · Namaz: vakitler, aylık tablo, kıble, namaz hocası, abdest/gusül/teyemmüm, rekâtlar, kaza, şehir seçimi */
(function () {
  'use strict';
  var A = window.A, e = A.e, ik = A.ik, P = A.P, IL = window.ILMIHAL;
  var V = A.V, E = A.EYLEM;
  var NH = IL.namazHocasi;

  var SEKME = [['vakit', 'Vakitler'], ['kible', 'Kıble'], ['hoca', 'Namaz hocası'], ['abdest', 'Abdest'], ['rekat', 'Rekâtlar'], ['bilgi', 'Farz · Vacip · Sünnet'], ['kaza', 'Kaza']];
  function sekme(akt) {
    return '<div class="kaydir" role="tablist">' + SEKME.map(function (x) {
      return '<a class="cip' + (akt === x[0] ? ' secili' : '') + '" href="#/namaz/' + x[0] + '" role="tab" aria-selected="' + (akt === x[0]) + '">' + x[1] + '</a>';
    }).join('') + '</div>';
  }

  V.namaz = function (p) {
    var s = p[0] || 'vakit';
    if (s === 'kible') return kible();
    if (s === 'hoca') return p[1] ? hocaSayfa(p[1], p[2]) : hocaListe();
    if (s === 'ozel') return ozelSayfa(p[1]);
    if (s === 'abdest') return abdest(p[1] || 'abdest');
    if (s === 'rekat') return rekat();
    if (s === 'bilgi') return { t: 'Farz · Vacip · Sünnet', h: sekme('bilgi') + A.ilmihalNamaz(true) };
    if (s === 'kaza') return kaza();
    return vakit();
  };

  /* ---------- vakitler ---------- */
  var ayKay = 0;
  function vakit() {
    var s = A.sehir(), h = sekme('vakit');
    if (!s) return { t: 'Namaz vakitleri', h: h + '<div class="kart vakit-kart" id="vakitKart">' + A.vakitKartIc() + '</div>' };
    // ay tablosu şehrin kendi takvimine göre (cihaz başka saat dilimindeyse de doğru gün)
    var bugun = A.sehirGun(s), p = bugun.split('-').map(Number), t0 = new Date(p[0], p[1] - 1 + ayKay, 1, 12);
    var gunSay = new Date(t0.getFullYear(), t0.getMonth() + 1, 0).getDate(), satir = '', yzVar = false;
    for (var g = 1; g <= gunSay; g++) {
      var gs = t0.getFullYear() + '-' + A.pad(t0.getMonth() + 1) + '-' + A.pad(g), v = A.vakitGun(gs, s), yz = A.yzGun(s, gs);
      if (yz) yzVar = true;
      var sinif = (gs === bugun ? 'bu' : '') + (yz ? ' yz' : '');
      satir += '<tr' + (sinif ? ' class="' + sinif.trim() + '"' : '') + (gs === bugun ? ' id="buGun"' : '') + '><td>' + g + ' ' + A.GUN_KISA[A.gunTarih(gs).getDay()] + (yz ? ' <span class="yz-i" aria-label="uyarı">!</span>' : '') + '</td>' + VAKIT.sira.map(function (k) { return '<td>' + v[k] + '</td>'; }).join('') + '</tr>';
    }
    h += '<div class="kart vakit-kart" id="vakitKart">' + A.vakitKartIc() + '</div>';
    h += '<div class="satir" style="gap:8px;margin-bottom:14px"><button class="btn" data-act="sehirSec" style="flex:1">' + ik('konum', 'k') + 'Şehir değiştir</button><button class="btn tur" data-act="konumKullan" style="flex:1">' + ik('pusula', 'k') + 'Konumumu kullan</button></div>';
    h += '<div class="satir ara" style="margin:6px 2px 10px"><button class="ib" data-act="ayKay" data-v="-1" aria-label="Önceki ay">' + ik('geri') + '</button><b style="font:500 17px var(--serif);color:var(--altin2)">' + A.AYLAR[t0.getMonth()] + ' ' + t0.getFullYear() + '</b><button class="ib" data-act="ayKay" data-v="1" aria-label="Sonraki ay">' + ik('sag') + '</button></div>';
    h += '<div class="tablo-sar" id="tabloSar"><table class="ay-tablo"><thead><tr><th>Gün</th>' + VAKIT.sira.map(function (k) { return '<th>' + VAKIT.etiket[k] + '</th>'; }).join('') + '</tr></thead><tbody>' + satir + '</tbody></table></div>';
    if (yzVar) h += '<div class="uyari vk-uyari" style="margin-top:10px">“!” işaretli günler yaz dönemi, yüksek enlem: Diyanet bu günlerde imsak ve yatsıyı farklı bir yöntemle belirler. Bu günlerde imsak ve yatsı için Diyanet takvimini esas al.' +
      (s.di ? ' <a href="https://namazvakitleri.diyanet.gov.tr/tr-TR/' + e(s.di) + '" target="_blank" rel="noopener noreferrer">Diyanet takvimi ›</a>' : '') + '</div>';
    var dy = A.yontem() === 'diyanet';
    h += '<div class="ayar"><span class="ic">Hesap yöntemi<small>' + e(A.yontemAd()) + ' · ' + (A.D.ayar.asrHanefi ? 'İkindi: Hanefi' : 'İkindi: Şafii/cumhur') + '</small></span><button class="btn kk" data-act="yontemSec">Değiştir</button></div>';
    if (!dy) h += '<p class="kucuk">Seçtiğin yöntemin açılarıyla, konuma göre cihazda hesaplanır. Bölgendeki caminin takvimiyle birkaç dakika fark olabilir.</p>';
    else h += '<p class="kucuk">Diyanet yöntemi (imsak 18°, yatsı ' + ((A.vakitAyar(s) || {}).yatsiAci || 17) + '°, temkinli). ' +
      (s.u === 'TR' ? 'Resmî takvimle en çok 1 dk fark olabilir.' : s.u === 'D' ? 'Bu şehir Diyanet 2026 takvimiyle gün gün karşılaştırıldı; uyarı olmayan günlerde fark en çok 1 dk.' :
        s.disNot ? 'Konuma göre hesaplanır; kesin vakit için Diyanet takvimine bak.' : 'Konuma göre hesaplanır; ilçe takvimiyle 1–2 dk fark olabilir.') + '</p>';
    return { t: 'Namaz vakitleri', h: h, sonra: function () {
      var b = A.$('#buGun'), sar = A.$('#tabloSar'); if (b && sar) sar.scrollTop = Math.max(0, b.offsetTop - 80);
      A.vakitDongu(false);
    } };
  }
  /* ---------- hesap yöntemi ---------- */
  E.yontemSec = function () {
    var y = A.yontem(), a = A.D.ayar;
    A.panel('Hesap yöntemi', '<p class="alt-yazi" style="margin:0 0 10px">Ülkendeki camilerin kullandığı yöntemi seç. Hepsi cihazda hesaplanır, internet gerekmez.</p>' +
      '<div class="liste">' + A.YONTEMLER.map(function (x) {
        return '<button data-act="yontemTamam" data-v="' + x[0] + '"><span class="ic"><span class="b1">' + e(x[1]) + '</span></span>' + (x[0] === y ? ik('tik', 'k') : '') + '</button>';
      }).join('') + '</div>' +
      '<div class="ayar" style="margin-top:12px"><span class="ic">İkindi vakti<small>Hanefi: gölge iki boy (ikindi-i sani)</small></span><div class="bolum" role="group" aria-label="İkindi vakti">' +
      '<button data-act="asrSec" data-v="0" class="' + (!a.asrHanefi ? 'secili' : '') + '">Şafii/cumhur</button><button data-act="asrSec" data-v="1" class="' + (a.asrHanefi ? 'secili' : '') + '">Hanefi</button></div></div>');
  };
  E.yontemTamam = function (el) { A.D.ayar.vakitYontem = el.getAttribute('data-v'); A.kaydet(true); A.panelKapat(true); A.toast(A.yontemAd(), 1400); A.yenile(); };
  E.asrSec = function (el) { A.D.ayar.asrHanefi = el.getAttribute('data-v') === '1'; A.kaydet(true); A.panelKapat(true); A.yenile(); };
  E.ayKay = function (el) { ayKay += +el.getAttribute('data-v'); A.yenile(); };

  /* ---------- şehir seçimi ---------- */
  E.sehirSec = function () {
    A.panel('Şehir seç', '<p class="alt-yazi" style="margin:0 0 10px">Namaz vakitleri ve kıble bu şehre göre hesaplanır. Seçim yalnız bu cihazda saklanır.</p>' +
      '<button class="btn tur blok" data-act="konumKullan" style="margin-bottom:12px">' + ik('pusula', 'k') + 'Konumumu kullan</button>' +
      '<details class="elle-koord" style="margin:0 0 12px"><summary class="alt-yazi" style="cursor:pointer">Koordinatı elle gir</summary>' +
      '<div class="satir" style="gap:8px;margin-top:8px"><input class="giris" id="shLat" inputmode="decimal" placeholder="Enlem (ör. 41.6771)" aria-label="Enlem" style="flex:1;min-width:0">' +
      '<input class="giris" id="shLng" inputmode="decimal" placeholder="Boylam (ör. 26.5557)" aria-label="Boylam" style="flex:1;min-width:0"></div>' +
      '<button class="btn blok" data-act="koordinatTamam" style="margin-top:8px">Bu koordinatı kullan</button></details>' +
      '<div class="ara-kutu">' + ik('ara', 'k') + '<input class="giris" id="shAra" type="search" placeholder="Şehir ara (81 il + dünya)" aria-label="Şehir ara" autocomplete="off"></div><div class="liste" id="shListe"></div>', { odak: '#shAra' });
    var ciz = function () {
      var q = A.norm(A.$('#shAra').value), sec = A.D.ayar.sehir;
      var l = SEHIRLER.filter(function (s) { return !q || A.norm(s.ad).indexOf(q) >= 0; });
      A.$('#shListe').innerHTML = l.slice(0, 160).map(function (s, i) {
        var ayr = (i > 0 && s.u !== l[i - 1].u) ? ' style="border-top:6px solid var(--zemin2)"' : '';
        return '<button data-act="sehirTamam" data-v="' + e(s.ad) + '"' + ayr + '><span class="ic"><span class="b1">' + e(s.ad) + '</span>' + (s.u === 'D' ? '<span class="b2">Dünya</span>' : '') + '</span>' + (s.ad === sec ? ik('tik', 'k') : '') + '</button>';
      }).join('') || '<div class="bos">Bulunamadı. “Konumumu kullan” ile tam konum hesaplanır.</div>';
    };
    ciz(); A.$('#shAra').addEventListener('input', ciz);
  };
  E.sehirTamam = function (el) { A.D.ayar.sehir = el.getAttribute('data-v'); A.kaydet(true); A.panelKapat(true); A.toast(A.D.ayar.sehir + ' seçildi', 1400); A.yenile(); };
  // konumdan vakit: Türkiye dışında Diyanet ülkeye göre ayar kullanır; yakın listedeki şehirle aynı saat dilimindeyse onun
  // doğrulanmış ayarı (yatsı açısı, yaz dönemi) alınır, değilse uyarı gösterilir. Konum yalnız bu cihazda saklanır.
  // yüksek enlem uyarı dönemi: doğrulanmış şehirlerden, bu enlemden daha kuzeydeki en yakın enlemin (daha geniş) dönemi;
  // doğrulanmış en kuzey şehrin de ötesindeyse ya da güney yarımkürede 44° ötesindeyse bütün yıl uyarılır
  function yzBant(lat) {
    if (Math.abs(lat) < 44) return null;
    if (lat < 0) return ['01-01', '12-31'];
    var en = null;
    SEHIRLER.forEach(function (s) { if (s.yz && s.lat >= lat && (!en || s.lat < en.lat)) en = s; });
    return en ? en.yz.slice() : ['01-01', '12-31'];
  }
  A.konumKur = function (lat, lng) {
    var y = A.enYakin(lat, lng), d = y ? A.mesafe(lat, lng, y.lat, y.lng) : 1e9;
    var k = { ad: 'Konumum', yakin: y && d < 150 ? y.ad : '', lat: lat, lng: lng, tz: y ? y.tz : 3, iana: '__cihaz' };
    var tr = y && y.u === 'TR' && d < 150 && (!A.cihazTz || A.cihazTz === 'Europe/Istanbul');
    if (!tr) {
      var ayni = y && y.u === 'D' && d < 400 && A.cihazTz && y.iana === A.cihazTz;   // aynı ülke/saat dilimi
      if (ayni && y.ya) k.ya = y.ya;
      if (ayni && y.di) k.di = y.di;
      var yz = ayni && d < 150 && y.yz ? y.yz.slice() : yzBant(lat);
      if (yz) k.yz = yz;
      k.disNot = 'Konumuna göre hesaplandı. Türkiye dışında Diyanet ülkeye göre farklı ayar kullanabilir; birkaç dakika fark olabilir. Kesin vakit için Diyanet takvimine bak ya da listeden en yakın şehri seç.';
    }
    return k;
  };
  E.koordinatTamam = function () {
    var oku = function (id) { var v = (A.$(id).value || '').trim().replace(',', '.'); return v === '' ? NaN : +v; };
    var lat = oku('#shLat'), lng = oku('#shLng');
    if (!isFinite(lat) || !isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) { A.toast('Enlem -90 ile 90, boylam -180 ile 180 arasında olmalı.', 3200); return; }
    lat = +lat.toFixed(4); lng = +lng.toFixed(4);
    A.D.ayar.konum = A.konumKur(lat, lng);
    A.D.ayar.sehir = '__konum'; A.kaydet(true); A.panelKapat(true);
    A.toast('Koordinat kaydedildi' + (A.D.ayar.konum.yakin ? ' · ' + A.D.ayar.konum.yakin + ' yakını' : ''), 2200); A.yenile();
  };
  E.konumKullan = function () {
    if (!navigator.geolocation) { A.toast('Bu cihazda konum yok. Listeden seç.'); return; }
    if (window.isSecureContext === false) { A.toast('Konum yalnız güvenli (https) bağlantıda çalışır. Listeden seç.', 3200); return; }
    A.toast('Konum alınıyor…', 4000);
    navigator.geolocation.getCurrentPosition(function (p) {
      var lat = +p.coords.latitude.toFixed(4), lng = +p.coords.longitude.toFixed(4);
      A.D.ayar.konum = A.konumKur(lat, lng);
      A.D.ayar.sehir = '__konum'; A.kaydet(true); A.panelKapat(true);
      A.toast('Konum kaydedildi' + (A.D.ayar.konum.yakin ? ' · ' + A.D.ayar.konum.yakin + ' yakını' : ''), 2200); A.yenile();
    }, function (err) {
      A.toast(err && err.code === 1 ? 'Konum izni verilmedi. Şehri listeden seç.' : 'Konum alınamadı. Şehri listeden seç.', 3200);
    }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 3600000 });
  };

  /* ---------- kıble ---------- */
  function gunesKonum(t, lat, lng) {
    var R = Math.PI / 180, d = t.getTime() / 86400000 + 2440587.5 - 2451545.0;
    var g = (357.529 + 0.98560028 * d) * R, q = 280.459 + 0.98564736 * d;
    var L = (q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * R, ep = (23.439 - 0.00000036 * d) * R;
    var ra = Math.atan2(Math.cos(ep) * Math.sin(L), Math.cos(L)), dek = Math.asin(Math.sin(ep) * Math.sin(L));
    var gmst = (18.697374558 + 24.06570982441908 * d) % 24;
    var H = ((gmst * 15 + lng) * R - ra), f = lat * R;
    var az = Math.atan2(-Math.sin(H), Math.tan(dek) * Math.cos(f) - Math.sin(f) * Math.cos(H)) / R;
    var alt = Math.asin(Math.sin(f) * Math.sin(dek) + Math.cos(f) * Math.cos(dek) * Math.cos(H)) / R;
    return { az: (az + 360) % 360, alt: alt };
  }
  function kadran(kib) {
    var c = '';
    for (var d = 0; d < 360; d += 10) {
      var buyuk = d % 30 === 0, r1 = buyuk ? 84 : 88;
      c += '<line x1="100" y1="' + (100 - r1) + '" x2="100" y2="8" stroke="' + (buyuk ? 'var(--sis)' : 'var(--kenar2)') + '" stroke-width="' + (buyuk ? 1.6 : 1) + '" transform="rotate(' + d + ' 100 100)"/>';
    }
    var harf = [['K', 0], ['D', 90], ['G', 180], ['B', 270]].map(function (x) {
      var r = x[1] * Math.PI / 180, px = 100 + 68 * Math.sin(r), py = 100 - 68 * Math.cos(r) + 4.5;
      return '<text x="' + px.toFixed(1) + '" y="' + py.toFixed(1) + '" text-anchor="middle" font-size="13" font-weight="600" font-family="sans-serif" fill="' + (x[0] === 'K' ? 'var(--kirmizi)' : 'var(--sis)') + '">' + x[0] + '</text>';
    }).join('');
    var kabe = '<g transform="rotate(' + kib + ' 100 100)"><line x1="100" y1="100" x2="100" y2="40" stroke="var(--altin)" stroke-width="2.4" stroke-linecap="round"/>' +
      '<rect class="kabe-isa" x="91" y="22" width="18" height="18" rx="2.5" fill="var(--altin)"/><rect x="91" y="26" width="18" height="2.6" fill="var(--zemin)" opacity=".75"/></g>';
    return '<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="96" fill="var(--kart)" stroke="var(--kenar)"/>' +
      '<g class="kadran" id="kadran">' + c + harf + kabe + '</g>' +
      '<path d="M100 2 l7 12 h-14z" fill="var(--yazi)"/><circle cx="100" cy="100" r="4" fill="var(--yazi)"/></svg>';
  }
  // pusula manyetik kuzeyi gösterir; gerçek kuzey = manyetik + sapma (WMM2025, data/sapma.js)
  function sapma(s) { return window.MANYETIK_SAPMA ? MANYETIK_SAPMA(s.lat, s.lng) : 0; }
  function kible() {
    var s = A.sehir(), h = sekme('kible');
    if (!s) return { t: 'Kıble', h: h + '<div class="kart">' + A.sehirSorHtml() + '</div>' };
    var kib = VAKIT.kible(s.lat, s.lng), gn = gunesKonum(new Date(), s.lat, s.lng), sp = sapma(s), pus = (kib - sp + 360) % 360;
    var fark = ((kib - gn.az + 540) % 360) - 180;
    h += '<div class="kart" style="text-align:center"><div class="kible-der"><span id="kibDer">' + kib.toFixed(0) + '°</span><small>Kıble · gerçek kuzeyden saat yönünde · ' + e(A.sehirAd(s)) + '</small></div>' +
      '<p class="kucuk" style="margin:4px 0 0">Pusula (manyetik kuzey) ile yaklaşık <b>' + pus.toFixed(0) + '°</b> · bu yerde manyetik sapma ' + Math.abs(sp).toFixed(1).replace('.', ',') + '° ' + (sp >= 0 ? 'doğu' : 'batı') + '</p>' +
      '<div class="pusula" id="pusula">' + kadran(kib) + '</div>' +
      '<div id="pusDurum" class="alt-yazi" aria-live="polite">Telefonu yere paralel tut. Altın çizgi Kâbe yönüdür.</div>' +
      '<button class="btn ana" data-act="pusulaBasla" id="pusBtn" style="margin-top:12px">' + ik('pusula', 'k') + 'Pusulayı başlat</button>' +
      '<p class="kucuk" style="margin:10px 0 0">Pusula modunda manyetik sapma otomatik düzeltilir. Metal eşya, mıknatıslı kılıf ve elektronik cihazlardan uzak tut; gerekirse telefonu havada 8 çizerek kalibre et.</p></div>';
    h += '<div class="kart"><h2>Pusula yoksa</h2>';
    if (gn.alt > 3) h += '<p class="an" style="margin:0">Güneş şu an <b>' + gn.az.toFixed(0) + '°</b> yönünde. Güneşe dön; kıble güneşin <b>' + Math.abs(fark).toFixed(0) + '°</b> ' + (fark >= 0 ? 'sağında' : 'solunda') + '.</p>';
    else h += '<p class="an" style="margin:0">Güneş çok alçakta ya da batmış. Kuzeyi bul ve saat yönünde <b>' + kib.toFixed(0) + '°</b> dön.</p>';
    h += '<p class="kucuk" style="margin:10px 0 0">Her yıl 27–28 Mayıs 12.18 ve 15–16 Temmuz 12.27’de (Türkiye saati) güneş Kâbe’nin tam üstündedir; o an gölgenin tersi kıbledir.</p></div>';
    return { t: 'Kıble', h: h, sonra: function () { if (A.pusulaAcik) pusulaDinle(); } };
  }
  var pusulaH = null, hizaldi = false;
  function pusulaDinle() {
    var s = A.sehir(); if (!s) return;
    var kib = VAKIT.kible(s.lat, s.lng), sp = sapma(s), mutlakVar = false, son = 0;
    hizaldi = false;
    pusulaH = function (ev) {
      var yon = null;
      // iOS webkitCompassHeading ve Android deviceorientationabsolute manyetik kuzeye göredir
      if (ev.webkitCompassHeading != null && !isNaN(ev.webkitCompassHeading)) yon = ev.webkitCompassHeading;
      else if (ev.type === 'deviceorientationabsolute' || ev.absolute) { if (ev.alpha == null) return; mutlakVar = true; yon = (360 - ev.alpha) % 360; }
      else return;   // mutlak olmayan (göreli) yön pusula değildir
      if (yon == null) return;
      var ek = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
      yon = (yon + ek + sp + 720) % 360;   // gerçek kuzeye göre yön
      var k = A.$('#kadran'); if (!k) return;
      k.style.transform = 'rotate(' + (-yon) + 'deg)';
      var fark = ((kib - yon + 540) % 360) - 180, x = Date.now();
      var pd = A.$('#pusula'), ok = Math.abs(fark) < 4;
      if (pd) pd.classList.toggle('hizada', ok);
      if (ok && !hizaldi) { hizaldi = true; A.titre([30, 50, 30]); } else if (!ok && Math.abs(fark) > 8) hizaldi = false;
      if (x - son > 250) {
        son = x;
        var d = A.$('#pusDurum');
        if (d) d.textContent = ok ? 'Kıble yönündesin.' : (Math.abs(fark).toFixed(0) + '° ' + (fark > 0 ? 'sağa' : 'sola') + ' dön.');
      }
    };
    window.addEventListener('deviceorientationabsolute', pusulaH, true);
    window.addEventListener('deviceorientation', pusulaH, true);
    var b = A.$('#pusBtn'); if (b) b.classList.add('gizli');
    A.temizle.push(function () { window.removeEventListener('deviceorientationabsolute', pusulaH, true); window.removeEventListener('deviceorientation', pusulaH, true); });
    setTimeout(function () { var d = A.$('#pusDurum'); if (d && /paralel/.test(d.textContent)) d.textContent = 'Pusula verisi gelmiyor. Bu cihazda pusula olmayabilir; aşağıdaki yolu kullan.'; }, 3500);
  }
  E.pusulaBasla = function () {
    var D = window.DeviceOrientationEvent;
    if (!D) { A.toast('Bu cihazda pusula yok.'); return; }
    if (typeof D.requestPermission === 'function') {
      D.requestPermission().then(function (r) { if (r === 'granted') { A.pusulaAcik = true; pusulaDinle(); } else A.toast('Pusula izni verilmedi.'); }).catch(function () { A.toast('Pusula izni alınamadı.'); });
    } else { A.pusulaAcik = true; pusulaDinle(); }
  };

  /* ---------- namaz hocası ---------- */
  var hoca = { id: '', i: 0, ornek: 112 };
  function hocaListe() {
    var h = sekme('hoca');
    h += '<p class="alt-yazi" style="margin:0 0 10px">Adım adım, her duası sesli.</p><div class="liste">' + NH.namazlar.map(function (n) {
      return '<a href="#/namaz/hoca/' + n.id + '"><span class="no">' + ik('namaz', 'k') + '</span><span class="ic"><span class="b1">' + e(n.ad) + '</span><span class="b2">' + e(n.ornek || '') + ' · ' + n.adimlar.length + ' adım</span></span>' + ik('sag', 'k') + '</a>';
    }).join('') + '</div>';
    h += '<div class="bas">Özel namazlar</div><div class="liste">' + IL.ozel.map(function (o) {
      return '<a href="#/namaz/ozel/' + o.id + '"><span class="ic"><span class="b1">' + e(o.ad) + '</span><span class="b2">' + e(o.hukum || '') + '</span></span>' + ik('sag', 'k') + '</a>';
    }).join('') + '</div>';
    h += '<div class="kart ince"><ul class="madde">' + NH.genel.map(function (g) { return '<li>' + e(g) + '</li>'; }).join('') + '</ul></div>';
    return { t: 'Namaz hocası', h: h };
  }
  function namazBul(id) { for (var i = 0; i < NH.namazlar.length; i++) if (NH.namazlar[i].id === id) return NH.namazlar[i]; return null; }
  function okunurHtml(ids) {
    return ids.map(function (id) {
      var m = A.metinCoz(id, hoca.ornek); if (!m) return '';
      var ekstra = '';
      if (id === 'zammSure') {
        ekstra = '<div class="kaydir" style="margin:8px -14px 0;padding:0 14px">' + (NH.metinler.zammSure.ornekler || []).map(function (o) {
          return '<button class="cip' + (o.sure === hoca.ornek ? ' secili' : '') + '" data-act="ornekSec" data-s="' + o.sure + '">' + e(o.ad) + '</button>';
        }).join('') + '</div>';
      }
      var oyn = A.metinSesVar(id) ? A.oynBtn('calMetin', ' data-id="' + id + '" data-o="' + hoca.ornek + '"', m.ad) : '';
      return A.metinBlok(m, oyn, ekstra);
    }).join('');
  }
  function hocaSayfa(id, adim) {
    var n = namazBul(id); if (!n) return hocaListe();
    if (!A.namazHazir) return { t: n.ad, geri: '#/namaz/hoca', h: '<div class="bos">Yükleniyor…</div>', sonra: function () { A.namazSureleri().then(function () { A.yenile(); }); } };
    if (hoca.id !== id) { hoca.id = id; hoca.i = 0; }
    if (adim !== undefined && adim !== '') hoca.i = Math.max(0, Math.min(n.adimlar.length - 1, (+adim || 1) - 1));
    var st = n.adimlar[hoca.i], kadin = A.D.ayar.cinsiyet === 'k';
    var h = '<div class="kart adim-kart"><div class="adim-ust"><span>' + e(n.ad) + '</span><span>' + (hoca.i + 1) + ' / ' + n.adimlar.length + '</span></div>' +
      '<div class="ilerleme"><i style="width:' + ((hoca.i + 1) / n.adimlar.length * 100) + '%"></i></div>' +
      '<div class="satir ara" style="margin-top:10px"><span class="cip" style="min-height:28px">' + (st.rekat ? st.rekat + '. rekât' : 'Başlangıç') + '</span>' +
      '<div class="bolum" role="group" aria-label="Cinsiyet"><button data-act="cins" data-v="e" class="' + (!kadin ? 'secili' : '') + '">Erkek</button><button data-act="cins" data-v="k" class="' + (kadin ? 'secili' : '') + '">Kadın</button></div></div>' +
      '<div class="adim-ad">' + e(st.ad) + '</div><div class="adim-ne">' + e(st.ne_yapilir) + '</div>' +
      (kadin && st.kadin ? '<div class="kadin-not">Kadın: ' + e(st.kadin) + '</div>' : '') +
      okunurHtml(st.okunur || []) + '</div>';
    h += '<div class="adim-dug"><button class="btn" data-act="hocaYon" data-v="-1"' + (hoca.i === 0 ? ' disabled' : '') + '>' + ik('geri', 'k') + 'Önceki</button>' +
      (hoca.i < n.adimlar.length - 1 ? '<button class="btn ana" data-act="hocaYon" data-v="1">Sonraki' + ik('sag', 'k') + '</button>' : '<a class="btn ana" href="#/zikir/tesbihat">' + ik('tik', 'k') + 'Tesbihata geç</a>') + '</div>';
    if (n.not) h += '<p class="kucuk" style="margin-top:14px">' + e(n.not) + '</p>';
    return { t: n.ad, geri: '#/namaz/hoca', h: h, sonra: function () {
      var dok = 0, x0 = 0, y0 = 0, k = A.$('.adim-kart');
      if (!k) return;
      k.addEventListener('touchstart', function (ev) { var t = ev.touches[0]; x0 = t.clientX; y0 = t.clientY; dok = Date.now(); }, { passive: true });
      k.addEventListener('touchend', function (ev) {
        var t = ev.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0;
        if (Date.now() - dok < 600 && Math.abs(dx) > 70 && Math.abs(dy) < 50) E.hocaYon({ getAttribute: function () { return dx < 0 ? 1 : -1; } });
      }, { passive: true });
      var tus = function (ev) { if (ev.target.tagName === 'INPUT') return; if (ev.key === 'ArrowRight') E.hocaYon({ getAttribute: function () { return 1; } }); if (ev.key === 'ArrowLeft') E.hocaYon({ getAttribute: function () { return -1; } }); };
      document.addEventListener('keydown', tus);
      A.temizle.push(function () { document.removeEventListener('keydown', tus); });
    } };
  }
  E.hocaYon = function (el) {
    var n = namazBul(hoca.id); if (!n) return;
    var y = hoca.i + (+el.getAttribute('data-v'));
    if (y < 0 || y >= n.adimlar.length) return;
    hoca.i = y; A.titre(6);
    history.replaceState(null, '', '#/namaz/hoca/' + hoca.id + '/' + (y + 1));
    A.yenile(true);
  };
  E.ornekSec = function (el) { hoca.ornek = +el.getAttribute('data-s'); A.yenile(true); };

  function ozelSayfa(id) {
    var o = null; IL.ozel.forEach(function (x) { if (x.id === id) o = x; });
    if (!o) return hocaListe();
    if (!A.namazHazir) return { t: o.ad, geri: '#/namaz/hoca', h: '<div class="bos">Yükleniyor…</div>', sonra: function () { A.namazSureleri().then(function () { A.yenile(); }); } };
    var h = (o.hukum ? '<div class="uyari" style="margin-bottom:12px">' + e(o.hukum) + '</div>' : '');
    h += o.adimlar.map(function (st, i) {
      return '<div class="kart"><div class="adim-ust"><span>Adım ' + (i + 1) + '</span></div><div class="adim-ad" style="font-size:19px">' + e(st.ad) + '</div><div class="adim-ne">' + e(st.ne_yapilir) + '</div>' + okunurHtml(st.okunur || []) + '</div>';
    }).join('');
    if (o.secdeAyetleri) {
      h += '<div class="bas">Secde ayetleri</div><div class="liste">' + o.secdeAyetleri.map(function (x) {
        var R = A.S(x.sure);
        return '<div><span class="no">' + x.sure + '</span><span class="ic"><span class="b1">' + e(R[2]) + ' ' + x.ayet + '</span></span><a class="ib" href="#/kuran/' + x.sure + '/' + x.ayet + '" aria-label="Aç">' + ik('kuran', 'k') + '</a>' + A.oynBtn('calAyetler', ' data-s="' + x.sure + '" data-a="' + x.ayet + '"', R[2] + ' ' + x.ayet) + '</div>';
      }).join('') + '</div>';
    }
    if (o.not) h += '<p class="kucuk">' + e(o.not) + '</p>';
    return { t: o.ad, geri: '#/namaz/hoca', h: h };
  }

  /* ---------- abdest / gusül / teyemmüm ---------- */
  function abdest(tur) {
    var B = IL[tur] || IL.abdest;
    if (!A.namazHazir) return { t: 'Abdest', h: '<div class="bos">Yükleniyor…</div>', sonra: function () { A.namazSureleri().then(function () { A.yenile(); }); } };
    var h = sekme('abdest');
    h += '<div class="bolum" role="group" aria-label="Tür" style="margin-bottom:14px">' + [['abdest', 'Abdest'], ['gusul', 'Gusül'], ['teyemmum', 'Teyemmüm']].map(function (x) {
      return '<button data-act="abdestTur" data-v="' + x[0] + '" class="' + (tur === x[0] ? 'secili' : '') + '">' + x[1] + '</button>';
    }).join('') + '</div>';
    if (B.ne_zaman) h += '<div class="uyari" style="margin-bottom:12px">' + e(B.ne_zaman) + '</div>';
    h += (B.nasil || []).map(function (st, i) {
      return '<div class="kart"><div class="satir" style="gap:12px;align-items:flex-start"><span class="no">' + (i + 1) + '</span><div style="flex:1;min-width:0"><div style="font-weight:500;font-size:16.5px">' + e(st.ad) + '</div><div class="alt-yazi" style="font-size:15px;color:var(--yazi);margin-top:2px">' + e(st.ne_yapilir) + '</div>' +
        okunurHtml(st.okunur || []) + '</div></div></div>';
    }).join('');
    h += '<div class="kart"><h2>Farzları</h2><ol class="madde">' + B.farzlari.map(function (x) { return '<li>' + e(x) + '</li>'; }).join('') + '</ol></div>';
    if (B.sunnetleri) h += '<details class="akor"><summary>Sünnetleri <span class="ok-i">' + ik('sag', 'k') + '</span></summary><div class="ic"><ol class="madde">' + B.sunnetleri.map(function (x) { return '<li>' + e(x) + '</li>'; }).join('') + '</ol></div></details>';
    if (B.bozanlar) h += '<details class="akor"><summary>Bozan şeyler <span class="ok-i">' + ik('sag', 'k') + '</span></summary><div class="ic"><ol class="madde">' + B.bozanlar.map(function (x) { return '<li>' + e(x) + '</li>'; }).join('') + '</ol></div></details>';
    return { t: tur === 'gusul' ? 'Gusül' : tur === 'teyemmum' ? 'Teyemmüm' : 'Abdest', h: h };
  }
  E.abdestTur = function (el) { location.hash = '#/namaz/abdest/' + el.getAttribute('data-v'); };

  /* ---------- rekâtlar ---------- */
  function rekat() {
    var h = sekme('rekat');
    var tur = function (t) { return t ? '<small>' + (t === 'müekked' ? 'müekked' : t === 'vacip' ? 'vacip' : 'gayr-i m.') + '</small>' : ''; };
    h += '<div class="kart" style="padding:6px 10px"><table class="rekat-tablo"><thead><tr><th></th><th>İlk sünnet</th><th>Farz</th><th>Son sünnet</th><th>Vitir</th><th>Toplam</th></tr></thead><tbody>' +
      IL.vakitRekat.map(function (r) {
        return '<tr><td>' + e(r.vakit) + '</td><td>' + (r.ilkSunnet || '–') + tur(r.ilkSunnet && r.ilkTur) + '</td><td class="t">' + r.farz + '</td><td>' + (r.sonSunnet || '–') + tur(r.sonSunnet && r.sonTur) + '</td><td>' + (r.vitir || '–') + tur(r.vitir && r.vitirTur) + '</td><td>' + r.toplam + '</td></tr>';
      }).join('') + '</tbody></table></div>';
    IL.vakitRekat.forEach(function (r) { if (r.not) h += '<p class="kucuk">' + e(r.vakit) + ': ' + e(r.not) + '</p>'; });
    h += '<p class="kucuk">' + e(IL.vakitNot) + '</p>';
    h += '<a class="btn blok" href="#/namaz/hoca">' + ik('namaz', 'k') + 'Nasıl kılınır? Namaz hocası</a>';
    return { t: 'Rekâtlar', h: h };
  }

  /* ---------- kaza ---------- */
  var KZ = [['sabah', 'Sabah'], ['ogle', 'Öğle'], ['ikindi', 'İkindi'], ['aksam', 'Akşam'], ['yatsi', 'Yatsı'], ['vitir', 'Vitir']];
  function kaza() {
    var top = 0; KZ.forEach(function (k) { top += A.D.kaza[k[0]] || 0; });
    var h = sekme('kaza');
    h += '<div class="kart"><div class="satir ara"><h2 style="margin:0">Kaza borcu</h2><b style="font:500 22px var(--sans);color:var(--altin2)" id="kzTop">' + top + '</b></div>' +
      '<p class="alt-yazi" style="margin:4px 0 8px">Borcu (+) ile ekle, kıldıkça (−) ile düş.</p>' +
      KZ.map(function (k) {
        return '<div class="sayac-sat"><span class="ad">' + k[1] + '</span><button class="ib" data-act="kaza" data-k="' + k[0] + '" data-v="-1" aria-label="' + k[1] + ' bir azalt">' + ik('eksi', 'k') + '</button><b id="kz-' + k[0] + '">' + (A.D.kaza[k[0]] || 0) + '</b><button class="ib" data-act="kaza" data-k="' + k[0] + '" data-v="1" aria-label="' + k[1] + ' bir artır">' + ik('arti', 'k') + '</button></div>';
      }).join('') +
      '<div class="sar" style="margin-top:12px"><button class="btn kk" data-act="kazaGun" data-v="1">+1 gün (hepsi)</button><button class="btn kk" data-act="kazaGun" data-v="30">+30 gün</button><button class="btn kk" data-act="kazaGun" data-v="-1">−1 gün</button></div></div>';
    var g = '', bugun = A.namazGunu();
    for (var i = 13; i >= 0; i--) {
      var gi = A.gunKaydir(bugun, -i), t = A.gunTarih(gi), k = A.gunKayit(gi);
      g += '<tr><td>' + t.getDate() + ' ' + A.AYLAR[t.getMonth()].slice(0, 3) + '</td>' + A.NAMAZ5.map(function (x) { return '<td>' + (k[x[0]] ? '<span style="color:var(--tur)">●</span>' : '<span style="color:var(--kenar2)">○</span>') + '</td>'; }).join('') + '</tr>';
    }
    h += '<div class="bas">Son 14 gün</div><div class="tablo-sar" style="max-height:none"><table class="ay-tablo"><thead><tr><th>Gün</th>' + A.NAMAZ5.map(function (x) { return '<th>' + x[1] + '</th>'; }).join('') + '</tr></thead><tbody>' + g + '</tbody></table></div>';
    h += '<p class="kucuk">Bugünün namazları Bugün ekranından işaretlenir.</p>';
    return { t: 'Kaza takibi', h: h };
  }
  function kazaYaz() {
    var top = 0;
    KZ.forEach(function (k) { var v = A.D.kaza[k[0]] || 0; top += v; var el = A.$('#kz-' + k[0]); if (el) el.textContent = v; });
    var t = A.$('#kzTop'); if (t) t.textContent = top;
  }
  E.kaza = function (el) { var k = el.getAttribute('data-k'); A.D.kaza[k] = Math.max(0, (A.D.kaza[k] || 0) + (+el.getAttribute('data-v'))); A.titre(8); A.kaydet(); kazaYaz(); };
  E.kazaGun = function (el) { var v = +el.getAttribute('data-v'); KZ.forEach(function (k) { A.D.kaza[k[0]] = Math.max(0, (A.D.kaza[k[0]] || 0) + v); }); A.kaydet(); kazaYaz(); };
})();
