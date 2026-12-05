/* Sığınak · temel: durum, yardımcılar, simgeler, yükleyici, ses yolları. Bağımlılık yok. */
(function () {
  'use strict';
  if (window.top !== window.self) {   // başka bir sitenin çerçevesine gömülmeyi reddet (tıklama tuzağı)
    try { window.top.location.replace(window.location.href); } catch (err) {}
    document.documentElement.innerHTML = ''; throw new Error('çerçeve');
  }
  var A = window.A = {};

  /* ---------- DOM ---------- */
  A.$ = function (s, r) { return (r || document).querySelector(s); };
  A.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  A.e = function (s) { return s == null ? '' : String(s).replace(/[&<>"']/g, function (c) { return ESC[c]; }); };
  A.pad = function (n, k) { n = String(n); while (n.length < (k || 2)) n = '0' + n; return n; };
  A.kod = function (s, a) { return A.pad(s, 3) + A.pad(a, 3); };

  /* Türkçe arama normalizasyonu: küçük harf, şapka/nokta yok, ı=i */
  A.norm = function (s) {
    s = String(s || '').replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase().replace(/ı/g, 'i');
    if (s.normalize) s = s.normalize('NFD').replace(/[̀-ͯ]/g, '');
    return s.replace(/[’'`ʼ‘\-–.,:;!?“”"()]/g, ' ').replace(/\s+/g, ' ').trim();
  };

  /* uzunluğu koruyan normalizasyon (vurgulama için) */
  A.normK = function (s) {
    s = String(s || ''); var o = '';
    for (var i = 0; i < s.length; i++) {
      var c = s[i];
      if (c === '’' || c === '‘' || c === 'ʼ' || c === '`' || c === '´') c = "'";   // iPhone akıllı kesme işareti
      c = c === 'İ' ? 'i' : c === 'I' ? 'ı' : c.toLowerCase();
      if (c === 'ı') c = 'i';
      if (c.length > 1) c = c[0];
      if (c.normalize) { var d = c.normalize('NFD'); if (d.length) c = d[0]; }
      o += c;
    }
    return o;
  };

  /* ---------- tarih ---------- */
  A.gun = function (t) { t = t || new Date(); return t.getFullYear() + '-' + A.pad(t.getMonth() + 1) + '-' + A.pad(t.getDate()); };
  A.gunEkle = function (t, n) { var d = new Date(t.getFullYear(), t.getMonth(), t.getDate() + n, 12); return d; };
  A.AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  A.GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  A.GUN_KISA = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
  // Hicri tarih: cihazın takvim motoru (Ümmü'l-Kurâ). Diyanet takvimiyle 1 gün fark olabilir.
  A.hicriYaz = function (t) {
    try {
      var p = new Intl.DateTimeFormat('tr-TR-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).formatToParts(t), o = {};
      p.forEach(function (x) { o[x.type] = x.value; });
      return o.day && o.month && o.year ? o.day + ' ' + o.month + ' ' + o.year.replace(/\D+$/, '') : '';
    } catch (err) { return ''; }
  };
  A.tarihYaz = function (t) { return t.getDate() + ' ' + A.AYLAR[t.getMonth()] + ' ' + t.getFullYear() + ', ' + A.GUNLER[t.getDay()]; };
  A.sure2 = function (sn) {
    sn = Math.max(0, Math.floor(sn || 0));
    var s = Math.floor(sn / 3600), d = Math.floor(sn % 3600 / 60), x = sn % 60;
    return (s ? s + ':' + A.pad(d) : d) + ':' + A.pad(x);
  };

  /* ---------- kalıcı durum (localStorage; yoksa bellek) ---------- */
  // sehir: '' = henüz seçilmedi (yeni cihazda ilk açılışta şehir sorulur)
  var VARSAYILAN = {
    ayar: { tema: 'turkuaz', olcek: 1, arBoy: 0, meal: true, oku: true, arap: true, sehir: '', konum: null, hiz: 1, sira: 'mushaf', cinsiyet: 'e', sonraki: true },
    son: null, isaret: [], namaz: {}, kaza: { sabah: 0, ogle: 0, ikindi: 0, aksam: 0, yatsi: 0, vitir: 0 },
    zikir: { secili: 0, sayi: 0, hedef: 33, gunluk: {}, toplam: 0 }, esma: {}, fav: [], sonDinle: null, kurulum: 0
  };
  function tur(v) { return v === null ? 'null' : Array.isArray(v) ? 'dizi' : typeof v; }
  // yalnız varsayılanla aynı türdeki değerleri al (bozuk ya da eski yedek uygulamayı çökertmesin)
  function birlestir(h, k) {
    if (tur(k) !== 'object') return h;
    for (var x in k) {
      if (!Object.prototype.hasOwnProperty.call(k, x)) continue;
      if (x === '__proto__' || x === 'constructor' || x === 'prototype') continue;   // kötü niyetli yedek: prototip kirletme
      var v = k[x], d = h[x], td = tur(d), tv = tur(v);
      if (td === 'undefined') { h[x] = v; continue; }                                     // serbest anahtarlı alanlar (namaz, gunluk, esma)
      if (td === 'null') { if (tv === 'null' || tv === 'object') h[x] = v; continue; }  // son, sonDinle, konum
      if (td !== tv) continue;
      if (td === 'object') birlestir(d, v); else h[x] = v;
    }
    return h;
  }
  function sayi(v) { return typeof v === 'number' && isFinite(v); }
  function duzelt(D) {
    var a = D.ayar, z = D.zikir, k;
    for (k in D.namaz) if (tur(D.namaz[k]) !== 'object') delete D.namaz[k];
    for (k in z.gunluk) if (!sayi(z.gunluk[k])) delete z.gunluk[k];
    for (k in D.esma) if (!sayi(D.esma[k])) delete D.esma[k];
    for (k in D.kaza) if (!sayi(D.kaza[k]) || D.kaza[k] < 0) D.kaza[k] = 0;
    ['secili', 'sayi', 'hedef', 'toplam'].forEach(function (x) { if (!sayi(z[x]) || z[x] < 0) z[x] = VARSAYILAN.zikir[x]; });
    D.isaret = D.isaret.filter(function (x) { return x && sayi(x.s) && sayi(x.a) && x.s >= 1 && x.s <= 114 && x.a >= 1; });
    D.fav = D.fav.filter(function (x) { return typeof x === 'string'; });
    if (D.son && !(sayi(D.son.s) && sayi(D.son.a) && D.son.s >= 1 && D.son.s <= 114 && D.son.a >= 1)) D.son = null;
    if (D.sonDinle && !(sayi(D.sonDinle.s) && D.sonDinle.s >= 1 && D.sonDinle.s <= 114)) D.sonDinle = null;
    if (a.konum && !(sayi(a.konum.lat) && sayi(a.konum.lng) && Math.abs(a.konum.lat) <= 90 && Math.abs(a.konum.lng) <= 180)) a.konum = null;
    if (typeof a.sehir !== 'string' || a.sehir.length > 80) a.sehir = '';
    if (a.konum && a.konum.yakin != null && (typeof a.konum.yakin !== 'string' || a.konum.yakin.length > 80)) a.konum.yakin = '';
    if (a.sehir === '__konum' && !a.konum) a.sehir = '';
    if (['turkuaz', 'gece', 'gunduz', 'oto'].indexOf(a.tema) < 0) a.tema = 'turkuaz';
    if (!(a.hiz > 0 && a.hiz <= 3)) a.hiz = 1;
    if (!(a.olcek >= 0.85 && a.olcek <= 1.35)) a.olcek = 1;
    if (a.arBoy && !(a.arBoy >= 22 && a.arBoy <= 52)) a.arBoy = 0;
    return D;
  }
  function durumKur(ham) { return duzelt(birlestir(JSON.parse(JSON.stringify(VARSAYILAN)), JSON.parse(ham))); }
  var depoVar = true;
  A.D = JSON.parse(JSON.stringify(VARSAYILAN));
  (function () {
    var ham = null;
    try { ham = localStorage.getItem('sgn'); } catch (err) { depoVar = false; return; }
    if (!ham) return;
    try { A.D = durumKur(ham); }
    catch (err) {   // okunamayan kayıt silinmez, yedeklenir; uygulama varsayılanla açılır
      try { localStorage.setItem('sgn-bozuk', ham); } catch (e2) {}
      A.D = JSON.parse(JSON.stringify(VARSAYILAN));
    }
  })();
  var kz = null, kirli = false, uyarildi = false;
  A.kaydet = function (hemen) {
    if (!depoVar) return;
    kirli = true;
    clearTimeout(kz);
    var yaz = function () {
      kz = null;
      try { localStorage.setItem('sgn', JSON.stringify(A.D)); kirli = false; }
      catch (err) { if (!uyarildi && A.toast) { uyarildi = true; A.toast('Kayıt yapılamadı: cihaz depolaması dolu ya da kapalı.', 4000); } }
    };
    if (hemen) yaz(); else kz = setTimeout(yaz, 250);
  };
  A.sifirla = function () { A.D = JSON.parse(JSON.stringify(VARSAYILAN)); A.kaydet(true); };
  A.disaAktar = function () { return JSON.stringify({ uygulama: 'siginak', surum: 1, tarih: new Date().toISOString(), veri: A.D }, null, 1); };
  A.iceAktar = function (metin) {
    if (typeof metin !== 'string' || metin.length > 2000000) throw new Error('Bu dosya Sığınak yedeği değil.');
    var o = JSON.parse(metin);
    if (!o || o.uygulama !== 'siginak' || tur(o.veri) !== 'object') throw new Error('Bu dosya Sığınak yedeği değil.');
    A.D = duzelt(birlestir(JSON.parse(JSON.stringify(VARSAYILAN)), o.veri));
    A.kaydet(true);
  };
  // yalnız bekleyen kayıt varsa yaz (başka pencerede yapılanı ezme)
  window.addEventListener('pagehide', function () { if (kirli) A.kaydet(true); });
  // başka pencere/sekme kaydedince (ör. PC'de iki pencere) bu pencere de güncellensin
  window.addEventListener('storage', function (ev) {
    if (ev.key !== 'sgn' || !ev.newValue || kirli) return;
    try { A.D = durumKur(ev.newValue); } catch (err) { return; }
    if (A.temaUygula) A.temaUygula();
    // açık panel ya da yazı alanı varken ekranı yeniden çizme (veri yine güncellendi)
    var od = document.activeElement;
    if (A.yenile && !A.$('#perde') && !(od && /^(INPUT|TEXTAREA)$/.test(od.tagName))) A.yenile();
  });

  /* ---------- simgeler (24x24 çizgi) ---------- */
  var P = {
    bugun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    kuran: '<path d="M12 6.5C10 5 7 4.5 3.5 5v14c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5c-3.5-.5-6.5 0-8.5 1.5zM12 6.5v14"/>',
    dinle: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><path d="M4 15h3v5H5.5A1.5 1.5 0 0 1 4 18.5zM20 15h-3v5h1.5a1.5 1.5 0 0 0 1.5-1.5z"/>',
    namaz: '<path d="M5 21V11.5a7 7 0 0 1 14 0V21M9 21v-4.5a3 3 0 0 1 6 0V21M3 21h18M12 4.5V2.5"/>',
    zikir: '<circle cx="12" cy="4.5" r="1.8"/><circle cx="17.6" cy="7.2" r="1.8"/><circle cx="18.6" cy="13.2" r="1.8"/><circle cx="5.4" cy="13.2" r="1.8"/><circle cx="6.4" cy="7.2" r="1.8"/><path d="M8.5 17.5Q12 20 15.5 17.5M12 18.8V22"/>',
    dualar: '<path d="M8 21v-3.5L4.5 13V7.5a1.5 1.5 0 0 1 3 0v4.5"/><path d="M16 21v-3.5l3.5-4.5V7.5a1.5 1.5 0 0 0-3 0v4.5"/><path d="M7.5 12 10 5.6a1.4 1.4 0 0 1 2 .9V17M16.5 12 14 5.6a1.4 1.4 0 0 0-2 .9"/>',
    kalbim: '<path d="M12 20.5s-7.5-4.6-7.5-10.4A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.5 2.7c0 5.8-7.5 10.4-7.5 10.4z"/>',
    ilmihal: '<path d="M8 3.5h11v14.5a2.5 2.5 0 0 1-2.5 2.5h-10A2.5 2.5 0 0 1 4 18v-1.5h11.5M8 3.5A2.5 2.5 0 0 0 5.5 6v10.5M11 8h5M11 12h5"/>',
    ayarlar: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>',
    daha: '<circle cx="6" cy="6" r="1.6"/><circle cx="12" cy="6" r="1.6"/><circle cx="18" cy="6" r="1.6"/><circle cx="6" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="18" cy="12" r="1.6"/><circle cx="6" cy="18" r="1.6"/><circle cx="12" cy="18" r="1.6"/><circle cx="18" cy="18" r="1.6"/>',
    oynat: '<path d="M7.5 4.8v14.4a.8.8 0 0 0 1.2.7l11.2-7.2a.8.8 0 0 0 0-1.4L8.7 4.1a.8.8 0 0 0-1.2.7z" fill="currentColor" stroke="none"/>',
    durdur: '<rect x="6" y="4.5" width="4" height="15" rx="1.2" fill="currentColor" stroke="none"/><rect x="14" y="4.5" width="4" height="15" rx="1.2" fill="currentColor" stroke="none"/>',
    ileri: '<path d="M5 5.5v13l9.5-6.5z" fill="currentColor" stroke="none"/><path d="M18.5 5.5v13"/>',
    geri10: '<path d="M19 5.5v13L9.5 12z" fill="currentColor" stroke="none"/><path d="M5.5 5.5v13"/>',
    ara: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
    isaret: '<path d="M6.5 3.5h11v17l-5.5-4-5.5 4z"/>',
    indir: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
    tekrar: '<path d="M17 2.5 20.5 6 17 9.5"/><path d="M3.5 11.5V10A4 4 0 0 1 7.5 6h13M7 21.5 3.5 18 7 14.5"/><path d="M20.5 12.5V14a4 4 0 0 1-4 4h-13"/>',
    saat: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9.5 2.5h5"/>',
    kapat: '<path d="M6 6l12 12M18 6 6 18"/>',
    geri: '<path d="M15 5l-7 7 7 7"/>',
    sag: '<path d="M9 5l7 7-7 7"/>',
    arti: '<path d="M12 5v14M5 12h14"/>',
    eksi: '<path d="M5 12h14"/>',
    tik: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    yildiz: '<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.8z"/>',
    pusula: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    konum: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    kopya: '<rect x="8.5" y="8.5" width="11" height="11" rx="2.5"/><path d="M15.5 8.5V6A2.5 2.5 0 0 0 13 3.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5"/>',
    aa: '<path d="M3 18 8 6l5 12M4.8 14h6.4M15 18v-5.5a2.5 2.5 0 0 1 5 0V18M20 14.5h-3a2 2 0 0 0 0 4c1.7 0 3-1.3 3-3"/>',
    liste: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    nokta: '<circle cx="5.5" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="18.5" cy="12" r="1.6" fill="currentColor" stroke="none"/>',
    hilal: '<path d="M14.5 3.2A9 9 0 1 0 20.8 15 7.3 7.3 0 0 1 14.5 3.2z"/>',
    ses: '<path d="M4 9.5v5h3.5L12 19V5L7.5 9.5zM15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/>',
    yukari: '<path d="M6 15l6-6 6 6"/>',
    asagi: '<path d="M6 9l6 6 6-6"/>',
    cop: '<path d="M4.5 7h15M10 11v6M14 11v6M6.5 7l1 13h9l1-13M9.5 7V4h5v3"/>',
    kalem: '<path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/>',
    gunes: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    kitap: '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5zM5 19.5A1.5 1.5 0 0 0 6.5 21H19"/>',
    hiz: '<path d="M4 17a8 8 0 1 1 16 0"/><path d="m12 17 4-5"/>',
    paylas: '<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="m8.2 10.8 7.6-4.1M8.2 13.2l7.6 4.1"/>',
    mesaj: '<path d="M4 19.5 5.3 15A8 8 0 1 1 9 18.7z"/>'
  };
  A.ik = function (ad, sinif, etiket) {
    return '<svg class="ik' + (sinif ? ' ' + sinif : '') + '" viewBox="0 0 24 24"' + (etiket ? ' role="img" aria-label="' + A.e(etiket) + '"' : ' aria-hidden="true"') + '>' + (P[ad] || '') + '</svg>';
  };
  A.LOGO = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M19.5 5.2A11 11 0 1 0 26.4 20a9 9 0 0 1-6.9-14.8z" fill="currentColor"/><path d="m24.2 9.2.9 1.9 2.1.3-1.5 1.5.4 2.1-1.9-1-1.9 1 .4-2.1-1.5-1.5 2.1-.3z" fill="currentColor"/></svg>';

  /* ---------- betik yükleyici (file:// için fetch yerine <script>) ---------- */
  var yuklenen = {};
  A.yukle = function (src) {
    if (yuklenen[src]) return yuklenen[src];
    yuklenen[src] = new Promise(function (ok, red) {
      var s = document.createElement('script');
      s.src = src; s.async = true;
      s.onload = function () { ok(); };
      s.onerror = function () { delete yuklenen[src]; red(new Error('Yüklenemedi: ' + src)); };
      document.head.appendChild(s);
    });
    return yuklenen[src];
  };
  window.__SURE = window.__SURE || {};
  A.sure = function (n) {
    n = +n;
    if (window.__SURE[n]) return Promise.resolve(window.__SURE[n]);
    return A.yukle('data/sure/' + A.pad(n, 3) + '.js').then(function () { return window.__SURE[n]; });
  };
  A.S = function (n) { return window.KURAN_IDX[n - 1]; };   // [no, ar, ad, anlam, yer, sira, ayetSay, konu]

  /* ---------- ses yolları ---------- */
  A.yerel = location.protocol === 'file:' || (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) && !/[?&]uzak=1/.test(location.search));
  A.cevrimici = location.protocol === 'http:' || location.protocol === 'https:';
  A.sesYolu = function (tur, id) {
    if (tur === 'sure') {
      var n = A.pad(id, 3);
      return A.yerel ? '../kuran/ses/' + n + '.mp3' : 'https://cdn.mp3quran.net/audio/mishary-alafasy/r1/' + n + '.mp3';
    }
    if (tur === 'ayet') return A.yerel ? '../kuran/ayet/' + id + '.mp3' : 'https://everyayah.com/data/Alafasy_128kbps/' + id + '.mp3';
    if (tur === 'dua') return 'ses/dua/' + String(id).split('/').pop();
    return id;
  };

  /* ---------- bildirim ve alt panel ---------- */
  var tz = null;
  A.toast = function (m, sure) {
    var t = A.$('.toast'); if (t) t.remove();
    t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = m;
    document.body.appendChild(t);
    clearTimeout(tz); tz = setTimeout(function () { t.remove(); }, sure || 2600);
  };
  var oncekiOdak = null;
  A.panel = function (baslik, icerik, ayar) {
    A.panelKapat(true);
    ayar = ayar || {};
    oncekiOdak = document.activeElement;
    var p = document.createElement('div');
    p.className = 'perde'; p.id = 'perde';
    p.innerHTML = '<div class="panel" role="dialog" aria-modal="true" aria-label="' + A.e(baslik) + '"><div class="tut"></div>' +
      '<div class="p-bas"><h3>' + A.e(baslik) + '</h3><button class="ib" data-act="panelKapat" aria-label="Kapat">' + A.ik('kapat') + '</button></div>' +
      '<div class="p-ic">' + icerik + '</div></div>';
    p.addEventListener('click', function (ev) { if (ev.target === p) A.panelKapat(); });
    document.body.appendChild(p);
    A.panelKapaninca = ayar.kapaninca || null;
    var f = A.$(ayar.odak || '.p-ic input, .p-ic button', p); if (f && !('ontouchstart' in window)) f.focus();
    return p;
  };
  A.panelKapat = function (sessiz) {
    var p = A.$('#perde'); if (!p) return;
    p.remove();
    var f = A.panelKapaninca; A.panelKapaninca = null;
    if (f && !sessiz) f();
    if (oncekiOdak && oncekiOdak.focus && !sessiz) try { oncekiOdak.focus(); } catch (err) {}
  };
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') A.panelKapat(); });

  /* ---------- titreşim ---------- */
  A.titre = function (ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (err) {} };

  /* ---------- şehir ---------- */
  // seçili şehir; seçilmemişse null (ekranlar "Şehrini seç" gösterir)
  A.sehir = function () {
    var a = A.D.ayar;
    if (a.sehir === '__konum') return a.konum || null;
    return (a.sehir && window.SEHIR_BUL && SEHIR_BUL(a.sehir)) || null;
  };
  A.ofset = function (s, t) {
    if (s.iana === '__cihaz') return -new Date(t.getFullYear(), t.getMonth(), t.getDate(), 12).getTimezoneOffset() / 60;
    return SEHIR_OFSET(s, t);
  };
  // Diyanet'in o ülke için kullandığı ayar (ör. yatsı 16°; sehirler.js'de 2026 tablolarıyla doğrulandı)
  // Hesap yöntemi (ayar.vakitYontem, varsayılan Diyanet) + ikindi (ayar.asrHanefi: gölge 2 boy)
  A.YONTEMLER = [['diyanet', 'Diyanet (Türkiye)'], ['mwl', 'Müslüman Dünya Birliği'], ['mekke', 'Ümmü’l-Kura (Mekke)'],
    ['misir', 'Mısır Genel Ölçme Kurumu'], ['karaci', 'Karaçi İslami İlimler Üniversitesi'], ['isna', 'ISNA (Kuzey Amerika)']];
  A.yontem = function () { var y = A.D && A.D.ayar && A.D.ayar.vakitYontem; return (y && VAKIT.yontem[y]) ? y : 'diyanet'; };
  A.vakitAyar = function (s) {
    var y = A.yontem(), o = {}, k, m = VAKIT.yontem[y];
    if (y === 'diyanet') { if (s && s.ya) o.yatsiAci = s.ya; }
    else for (k in m) o[k] = m[k];
    if (A.D && A.D.ayar && A.D.ayar.asrHanefi) o.asrKat = 2;
    for (k in o) return o;
    return undefined;
  };
  A.yontemAd = function () { var y = A.yontem(); for (var i = 0; i < A.YONTEMLER.length; i++) if (A.YONTEMLER[i][0] === y) return A.YONTEMLER[i][1]; return ''; };
  var cihazTz = '';
  try { cihazTz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (err) {}
  // t anında şehrin kendi takvim günü ('YYYY-AA-GG'); cihaz başka saat dilimindeyse de doğru gün
  A.sehirGun = function (s, t) {
    t = t || new Date();
    if (!s || !s.iana || s.iana === '__cihaz' || s.iana === cihazTz) return A.gun(t);
    try {
      var p = new Intl.DateTimeFormat('en-US', { timeZone: s.iana, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(t), o = {};
      for (var i = 0; i < p.length; i++) o[p[i].type] = p[i].value;
      if (o.year && o.month && o.day) return o.year + '-' + o.month + '-' + o.day;
    } catch (err) {}
    return A.gun(t);
  };
  A.gunTarih = function (g) { var p = g.split('-'); return new Date(+p[0], +p[1] - 1, +p[2], 12); };
  A.gunKaydir = function (g, n) { var d = A.gunTarih(g); return A.gun(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12)); };
  A.vakitGun = function (g, s) {
    s = s || A.sehir(); if (!s) return null;
    return VAKIT.hesapla(g, s.lat, s.lng, A.ofset(s, A.gunTarih(g)), A.vakitAyar(s));
  };
  A.vakitler = function (t) { var s = A.sehir(); return s ? A.vakitGun(A.sehirGun(s, t), s) : null; };
  A.yarinVakit = function (t) { var s = A.sehir(); return s ? A.vakitGun(A.gunKaydir(A.sehirGun(s, t), 1), s) : null; };
  // namaz günü: yatsı vakti imsaka kadar sürer; gece yarısından sonra imsaka kadar önceki gün sayılır
  A.namazGunu = function (t) {
    t = t || new Date();
    var s = A.sehir(); if (!s) return A.gun(t);
    var g = A.sehirGun(s, t), v = A.vakitGun(g, s);
    return v && t < v.tarih.imsak ? A.gunKaydir(g, -1) : g;
  };
  // g ('YYYY-AA-GG') şehrin yüksek enlem yaz döneminde mi (sehirler.js yz: ['AA-GG','AA-GG'])
  A.yzGun = function (s, g) {
    if (!s || !s.yz) return false;
    var md = g.slice(5);
    return s.yz[0] <= s.yz[1] ? (md >= s.yz[0] && md <= s.yz[1]) : (md >= s.yz[0] || md <= s.yz[1]);
  };
  // yüksek enlem / doğrulama uyarısı (sehirler.js: yz, fn, di; konum için disNot)
  A.vakitUyari = function (s, t) {
    if (!s) return null;
    var l = [];
    if (A.yzGun(s, A.sehirGun(s, t)))
      l.push('Yaz dönemi, yüksek enlem: Diyanet bu günlerde imsak ve yatsıyı farklı bir yöntemle belirler; buradaki imsak ve yatsı Diyanet takviminden farklıdır. Sabah namazı, oruç ve yatsı için Diyanet takvimini esas al.');
    if (s.fn) l.push(s.fn);
    if (s.disNot) l.push(s.disNot);
    return l.length ? { metin: l, di: s.di || '' } : null;
  };
  A.mesafe = function (la1, lo1, la2, lo2) {   // km (büyük daire)
    var R = Math.PI / 180, a = Math.sin((la2 - la1) * R / 2), b = Math.sin((lo2 - lo1) * R / 2);
    return 12742 * Math.asin(Math.min(1, Math.sqrt(a * a + Math.cos(la1 * R) * Math.cos(la2 * R) * b * b)));
  };
  A.enYakin = function (lat, lng) {
    var en = null, ed = 1e9;
    SEHIRLER.forEach(function (s) {
      var d = A.mesafe(lat, lng, s.lat, s.lng);
      if (d < ed) { ed = d; en = s; }
    });
    return en;
  };
  A.cihazTz = cihazTz;

  /* ---------- dua sesleri: kaynak listesi ---------- */
  // dönüş: { parcalar:[src...], kismi, not }. Dinî metinlerde cihaz sesi (TTS) kullanılmaz:
  // harekeli Arapçayı yanlış telaffuz edebilir. Kaydı olmayan metnin ses düğmesi gösterilmez.
  A.duaSes = function (anahtar) {
    var d = window.DUA_SES && DUA_SES[anahtar];
    if (d && d.dosya) return { parcalar: [A.sesYolu('dua', d.dosya)], kismi: !!d.kismi, not: d.sesNot || '' };
    if (d && d.ayetler) return { parcalar: d.ayetler.map(function (k) { return A.sesYolu('ayet', k); }), kismi: !!d.kismi, not: d.sesNot || '' };
    return null;
  };
})();
