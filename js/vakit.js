/* Sığınak - çevrimdışı namaz vakti + kıble motoru. Bağımlılık yok, ES5 (eski cihazlarda da çalışır).
 * Yöntem: Diyanet İşleri Başkanlığı
 *   İmsak  : Güneş ufkun 18° altında
 *   Güneş  : Üst kenar doğuşu (0.833° kırılma+yarıçap)
 *   Öğle   : Zeval (güneş meridyende)
 *   İkindi : Gölge = 1 x boy + zeval gölgesi (Diyanet "ikindi-i evvel")
 *   Akşam  : Üst kenar batışı
 *   Yatsı  : Güneş ufkun 17° altında
 *   Temkin (dk): imsak 0, güneş -7, öğle +5, ikindi +4, akşam +7, yatsı 0
 *   Güneş konumu: o günün 00:00 UT anındaki dik açıklık + zaman denklemi (Diyanet uygulaması)
 *   Yuvarlama: en yakın dakika. Doğrulama: 2026 yılının tüm günleri; Türkiye'den altı il merkezi (doğu-batı,
 *   kuzey-güney uçları dahil) ve listedeki 68 dünya şehri Diyanet yıllık tablolarıyla karşılaştırıldı; en çok 1 dk
 *   (istisnalar sehirler.js'de not edildi).
 * Ülke ayarı: Diyanet bazı ülkelerde yatsı için 16° kullanır (sehirler.js 'ya'; ayar.yatsiAci).
 * Yüksek enlem: Diyanet yaz aylarında ~44°K üstünde imsak/yatsıyı yayımlanmamış farklı bir yöntemle belirler;
 *   uygulama bu günleri hesaplamaz, uyarı gösterir (sehirler.js 'yz'). 18°/17° hiç oluşmuyorsa son çare sınır:
 *   imsak = doğuş - gece*(18/60), yatsı = batış + gece*(17/60).
 *
 * API:
 *   VAKIT.hesapla(tarih, enlem, boylam, saatDilimi[, ayar])
 *     tarih: Date (yerel takvim günü alınır) ya da 'YYYY-AA-GG'
 *     saatDilimi: UTC'ye göre saat (Türkiye 3). Yaz saati için: o günün ofseti.
 *     -> { imsak:'HH:MM', gunes:..., ogle:..., ikindi:..., aksam:..., yatsi:...,
 *          tarih:{imsak:Date,...}, ham:{imsak:saat(ondalık),...} }
 *   VAKIT.sonraki(simdi, vakitler[, yarin]) -> { ad, etiket, kalanDk, zaman:Date, simdiki }
 *   VAKIT.kible(enlem, boylam) -> kuzeyden saat yönünde derece (gerçek kuzey)
 */
(function (g) {
  'use strict';
  var D2R = Math.PI / 180, R2D = 180 / Math.PI;
  function sin(d) { return Math.sin(d * D2R); }
  function cos(d) { return Math.cos(d * D2R); }
  function tan(d) { return Math.tan(d * D2R); }
  function asin(x) { return Math.asin(x) * R2D; }
  function acos(x) { return Math.acos(x) * R2D; }
  function atan2(y, x) { return Math.atan2(y, x) * R2D; }
  function acot(x) { return Math.atan(1 / x) * R2D; }
  function fix(a, b) { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; }

  var AYAR = {
    imsakAci: 18, yatsiAci: 17, asrKat: 1, ufuk: 0.833, tekAn: 0,
    temkin: { imsak: 0, gunes: -7, ogle: 5, ikindi: 4, aksam: 7, yatsi: 0 }
  };
  // Uluslararası hesap yöntemleri (yayımlanmış açılar; PrayTimes.org ile aynı tanımlar). Diyanet dışındakiler temkinsiz,
  // her vakit kendi anındaki güneş konumuyla (tekAn:null) hesaplanır. asrKat ayrıca seçilir (1 Şafii/cumhur, 2 Hanefi).
  var SIFIR = { imsak: 0, gunes: 0, ogle: 0, ikindi: 0, aksam: 0, yatsi: 0 };
  var YONTEM = {
    diyanet: {},
    mwl: { imsakAci: 18, yatsiAci: 17, tekAn: null, temkin: SIFIR },
    isna: { imsakAci: 15, yatsiAci: 15, tekAn: null, temkin: SIFIR },
    misir: { imsakAci: 19.5, yatsiAci: 17.5, tekAn: null, temkin: SIFIR },
    mekke: { imsakAci: 18.5, yatsiAci: 0, yatsiDk: 90, tekAn: null, temkin: SIFIR },
    karaci: { imsakAci: 18, yatsiAci: 18, tekAn: null, temkin: SIFIR }
  };
  var SIRA = ['imsak', 'gunes', 'ogle', 'ikindi', 'aksam', 'yatsi'];
  var ETIKET = { imsak: 'İmsak', gunes: 'Güneş', ogle: 'Öğle', ikindi: 'İkindi', aksam: 'Akşam', yatsi: 'Yatsı' };

  function julian(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    var A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
  }
  // güneşin dik açıklığı ve zaman denklemi (jd: UT julian günü)
  function gunesKonum(jd) {
    var D = jd - 2451545.0;
    var gq = fix(357.529 + 0.98560028 * D, 360);
    var q = fix(280.459 + 0.98564736 * D, 360);
    var L = fix(q + 1.915 * sin(gq) + 0.020 * sin(2 * gq), 360);
    var e = 23.439 - 0.00000036 * D;
    var RA = atan2(cos(e) * sin(L), cos(L)) / 15;
    return { dek: asin(sin(e) * sin(L)), eqt: q / 15 - fix(RA, 24) };
  }

  function hesapla(tarih, lat, lng, tz, ayar) {
    var A = {}, kk;
    for (kk in AYAR) A[kk] = AYAR[kk];
    if (ayar) for (kk in ayar) if (ayar[kk] !== undefined) A[kk] = ayar[kk];
    var tk = A.temkin || AYAR.temkin;
    var y, m, d;
    if (typeof tarih === 'string') { var p = tarih.split('-'); y = +p[0]; m = +p[1]; d = +p[2]; }
    else { tarih = tarih || new Date(); y = tarih.getFullYear(); m = tarih.getMonth() + 1; d = tarih.getDate(); }
    tz = (tz === undefined || tz === null) ? -new Date(y, m - 1, d, 12).getTimezoneOffset() / 60 : +tz;
    var jd0 = julian(y, m, d) - lng / 360;   // yerel öğlene yakın başlangıç
    // Diyanet günün tüm vakitlerini tek güneş konumuyla (o günün 00:00 UT anı) hesaplar;
    // 2026 resmi tablolarıyla birebir uyum bu şekilde sağlanır. tekAn:null -> her vakit kendi anında (astronomik hassas).
    var sabit = (A.tekAn === undefined || A.tekAn === null) ? null : gunesKonum(julian(y, m, d) + A.tekAn / 24);
    function konum(t) { return sabit || gunesKonum(jd0 + t); }

    // t: yerel gün kesri tahmini (0..1). Saat UT+boylam düzeltmesiyle "yerel ortalama" saat döner.
    function zeval(t) { var s = konum(t); return fix(12 - s.eqt, 24); }
    function aciZamani(aci, t, saatYonu) {
      var s = konum(t), z = fix(12 - s.eqt, 24);
      var x = (-sin(aci) - sin(s.dek) * sin(lat)) / (cos(s.dek) * cos(lat));
      if (x < -1 || x > 1) return NaN;
      var T = acos(x) / 15;
      return z + (saatYonu ? -T : T);
    }
    function asrZamani(kat, t) {
      var s = konum(t);
      var aci = -acot(kat + tan(Math.abs(lat - s.dek)));
      return aciZamani(aci, t, false);
    }

    // 2 tur yinelemeli hassaslaştırma
    var h = { imsak: 5, gunes: 6, ogle: 12, ikindi: 13, aksam: 18, yatsi: 18 };
    for (var i = 0; i < 2; i++) {
      h = {
        imsak: aciZamani(A.imsakAci, h.imsak / 24, true),
        gunes: aciZamani(A.ufuk, h.gunes / 24, true),
        ogle: zeval(h.ogle / 24),
        ikindi: asrZamani(A.asrKat, h.ikindi / 24),
        aksam: aciZamani(A.ufuk, h.aksam / 24, false),
        yatsi: aciZamani(A.yatsiAci, h.yatsi / 24, false)
      };
      if (isNaN(h.imsak)) h.imsak = 5;
      if (isNaN(h.yatsi)) h.yatsi = 18;
      if (isNaN(h.gunes)) h.gunes = 6;
      if (isNaN(h.aksam)) h.aksam = 18;
      if (isNaN(h.ikindi)) h.ikindi = 15;
    }
    // tekrar ham hesapla (NaN'leri bilerek bırak), yüksek enlem kuralı
    var ham = {
      imsak: aciZamani(A.imsakAci, h.imsak / 24, true),
      gunes: aciZamani(A.ufuk, h.gunes / 24, true),
      ogle: zeval(h.ogle / 24),
      ikindi: asrZamani(A.asrKat, h.ikindi / 24),
      aksam: aciZamani(A.ufuk, h.aksam / 24, false),
      yatsi: aciZamani(A.yatsiAci, h.yatsi / 24, false)
    };
    var kutup = false;
    if (isNaN(ham.gunes) || isNaN(ham.aksam)) {           // güneş doğmuyor/batmıyor (kutup bölgesi)
      kutup = true;
      ham.gunes = ham.ogle - 6; ham.aksam = ham.ogle + 6;
      if (isNaN(ham.ikindi)) ham.ikindi = ham.ogle + 3;
    }
    var gece = 24 - (ham.aksam - ham.gunes);
    var imsakSinir = ham.gunes - gece * A.imsakAci / 60;
    var yatsiSinir = ham.aksam + gece * (A.yatsiAci || 18) / 60;
    if (isNaN(ham.imsak) || ham.imsak < imsakSinir) ham.imsak = imsakSinir;
    if (A.yatsiDk) ham.yatsi = ham.aksam + A.yatsiDk / 60;          // Ümmü'l-Kura: akşamdan sabit dakika sonra
    else if (isNaN(ham.yatsi) || ham.yatsi > yatsiSinir) ham.yatsi = yatsiSinir;

    var sonuc = { tarih: {}, ham: {}, kutup: kutup };
    var utc0 = Date.UTC(y, m - 1, d);
    for (var k = 0; k < SIRA.length; k++) {
      var ad = SIRA[k];
      var saat = ham[ad] + tz - lng / 15 + (tk[ad] || 0) / 60;   // yerel saat (ondalık)
      var dk = Math.round(saat * 60);
      sonuc.ham[ad] = saat;
      sonuc.tarih[ad] = new Date(utc0 + (dk - tz * 60) * 60000);
      var gd = ((dk % 1440) + 1440) % 1440;
      sonuc[ad] = ('0' + Math.floor(gd / 60)).slice(-2) + ':' + ('0' + gd % 60).slice(-2);
    }
    return sonuc;
  }

  // sıradaki vakit. yarin verilmezse yatsıdan sonra imsak = bugünkü imsak + 24 saat (≈1-2 dk sapma).
  function sonraki(simdi, v, yarin) {
    simdi = simdi || new Date();
    var t = simdi.getTime(), simdiki = 'yatsi';
    for (var i = 0; i < SIRA.length; i++) {
      var z = v.tarih[SIRA[i]];
      if (z.getTime() > t) {
        simdiki = i === 0 ? 'yatsi' : SIRA[i - 1];
        return { ad: SIRA[i], etiket: ETIKET[SIRA[i]], zaman: z, kalanDk: Math.ceil((z.getTime() - t) / 60000), simdiki: simdiki };
      }
    }
    var zi = yarin ? yarin.tarih.imsak : new Date(v.tarih.imsak.getTime() + 86400000);
    return { ad: 'imsak', etiket: ETIKET.imsak, zaman: zi, kalanDk: Math.ceil((zi.getTime() - t) / 60000), simdiki: simdiki };
  }

  // Kâbe: 21.422487 K, 39.826206 D. Büyük daire başlangıç açısı.
  function kible(lat, lng) {
    var kLat = 21.422487, kLng = 39.826206;
    var dl = kLng - lng;
    var b = atan2(sin(dl), cos(lat) * tan(kLat) - sin(lat) * cos(dl));
    return Math.round(fix(b, 360) * 10) / 10;
  }

  g.VAKIT = { hesapla: hesapla, sonraki: sonraki, kible: kible, ayar: AYAR, yontem: YONTEM, sira: SIRA, etiket: ETIKET };
})(typeof window !== 'undefined' ? window : this);
