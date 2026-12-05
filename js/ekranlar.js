/* Sığınak · ekranlar: Bugün, Kur'an, okuyucu, Dinle, Zikir, Dualar, Kalbim, İlmihal, Ayarlar, Arama */
(function () {
  'use strict';
  var A = window.A, e = A.e, ik = A.ik, P = A.P, S = window.SIGINAK, IL = window.ILMIHAL;
  var V = A.V = A.V || {};
  var E = A.EYLEM = A.EYLEM || {};
  var MET = IL.namazHocasi.metinler;
  var AR_RAKAM = '٠١٢٣٤٥٦٧٨٩';
  function arRakam(n) { return String(n).replace(/\d/g, function (d) { return AR_RAKAM[d]; }); }
  function azalt() { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; }

  /* ---------- ortak parçalar ---------- */
  A.oynBtn = function (act, veri, etiket) {
    return '<button class="oyn-b" data-act="' + act + '"' + (veri || '') + ' aria-label="Dinle: ' + e(etiket || '') + '">' + ik('oynat') + '</button>';
  };
  A.metinBlok = function (m, oyn, ekstra) {
    return '<div class="okunur metin">' +
      '<div class="satir ara"><span class="o-ad">' + e(m.ad || '') + (m.adet > 1 ? ' <span class="kucuk">· ' + m.adet + ' kez</span>' : '') + '</span>' + (oyn || '') + '</div>' + (ekstra || '') +
      (m.ar ? '<div class="ar" lang="ar">' + e(m.ar) + '</div>' : '') +
      (m.oku ? '<div class="ok">' + e(m.oku) + '</div>' : '') +
      (m.anlam ? '<div class="an">' + e(m.anlam) + '</div>' : '') +
      (m.not ? '<div class="kucuk" style="margin-top:6px">' + e(m.not) + '</div>' : '') + '</div>';
  };
  /* Kullanılan meal (Diyanet İşleri, Tanzil tr.diyanet) bazı art arda ayetleri tek metinle çevirir.
     MEAL_GRUP (kuran-index.js) bu grupları tutar: meal bir kez gösterilir, ayrı ayetlere yanlış meal yazılmaz. */
  A.mealGrup = function (s, a) {
    var l = window.MEAL_GRUP && MEAL_GRUP[s]; if (!l) return null;
    for (var i = 0; i < l.length; i++) if (a >= l[i][0] && a <= l[i][1]) return l[i];
    return null;
  };
  A.mealGrupNot = function (s, g) { return '(' + A.S(s)[2] + ' ' + g[0] + '–' + g[1] + '. ayetlerin ortak meali)'; };
  // [a1, a2] aralığının meali: ortak meal bir kez; aralık bir grubu yarıda kesiyorsa not döner
  function ayetMetni(s, a1, a2) {
    var v = window.__SURE[s]; if (!v) return null;
    var ar = [], ok = [], an = [], notlar = [];
    for (var a = a1; a <= a2; a++) {
      var x = v[a - 1]; ar.push(x[0] + ' ۝' + arRakam(a)); ok.push(x[1]);
      if (an[an.length - 1] !== x[2]) an.push(x[2]);
      var g = A.mealGrup(s, a);
      if (g && (g[0] < a1 || g[1] > a2) && notlar.indexOf(g) < 0) notlar.push(g);
    }
    return { ar: ar.join(' '), oku: ok.join(' '), anlam: an.join(' '), not: notlar.map(function (g) { return 'Meal, ' + A.S(s)[2] + ' ' + g[0] + '–' + g[1] + '. ayetlerin ortak mealidir.'; }).join(' ') };
  }
  A.ayetMetni = ayetMetni;
  // ilmihal namaz metni -> görüntülenecek nesne (Kur'an metinleri sure verisinden)
  A.metinCoz = function (id, ornek) {
    var m = MET[id]; if (!m) return null;
    var o = { ad: m.ad, ar: m.ar, oku: m.oku, anlam: m.anlam, not: m.not, adet: m.adet }, t = null;
    var q = m.quran;
    if (id === 'zammSure') { var s = ornek || 112, S1 = A.S(s); t = ayetMetni(s, 1, S1[6]); o.ad = 'Zamm-ı sûre · ' + S1[2]; }
    else if (q && !m.ar) {
      var son = q.ayet == null ? A.S(q.sure)[6] : (Array.isArray(q.ayet) ? q.ayet[q.ayet.length - 1] : q.ayet);
      var bas = q.ayet == null ? 1 : (Array.isArray(q.ayet) ? q.ayet[0] : q.ayet);
      t = ayetMetni(q.sure, bas, son);
    }
    if (t) { o.ar = t.ar; o.oku = t.oku; o.anlam = t.anlam; if (t.not) o.not = (o.not ? o.not + ' ' : '') + t.not; }
    return o;
  };
  // ses kuyruğu: yalnız gerçek kayıtlar (dua kaydı ya da Mişari Alafasy tilaveti). Cihaz sesi (TTS) kullanılmaz.
  A.metinKuyruk = function (id, ornek) {
    var m = MET[id]; if (!m) return null;
    var ds = window.DUA_SES && DUA_SES[id];
    if (ds && id !== 'zammSure') {
      var parca = ds.dosya ? [A.sesYolu('dua', ds.dosya)] : ds.ayetler.map(function (k) { return A.sesYolu('ayet', k); });
      return parca.map(function (src, i) { return { src: src, ad: m.ad, alt: parca.length > 1 ? (i + 1) + ' / ' + parca.length : (ds.kismi ? 'Duanın tamamı' : ''), okuyan: /hisn-/.test(src) ? 'Hısnü’l-Müslim kaydı' : '' }; });
    }
    if (id === 'zammSure') return A.ayetKuyruk(ornek || 112);
    var q = m.quran;
    if (q) {
      var liste = q.ayet == null ? null : (Array.isArray(q.ayet) ? q.ayet : [q.ayet]);
      if (!liste) return A.ayetKuyruk(q.sure);
      return liste.map(function (a) { return { src: A.sesYolu('ayet', A.kod(q.sure, a)), ad: m.ad, alt: A.S(q.sure)[2] + ' ' + a, s: q.sure, a: a }; });
    }
    return null;
  };
  A.metinSesVar = function (id) {
    var m = MET[id]; if (!m) return false;
    return !!((window.DUA_SES && DUA_SES[id]) || m.quran || id === 'zammSure');
  };
  E.calMetin = function (el) {
    var q = A.metinKuyruk(el.getAttribute('data-id'), +el.getAttribute('data-o') || 0);
    if (q) P.cal(q, 0, { tur: 'metin' }); else A.toast('Bu metnin sesi yok.');
  };
  // namazda okunacak metinlerin Kur'an sureleri
  A.namazSureleri = function () {
    var l = [1, 2, 14, 37];
    (MET.zammSure.ornekler || []).forEach(function (o) { l.push(o.sure); });
    return Promise.all(l.map(A.sure)).then(function () { A.namazHazir = true; });
  };

  /* ---------- dua sesleri ---------- */
  function duaBul(ad) { for (var i = 0; i < S.dualar.length; i++) if (S.dualar[i].ad === ad) return S.dualar[i]; return null; }
  A.duaKuyruk = function (d) {
    var ds = A.duaSes(d.ad);
    if (!ds) return null;
    return ds.parcalar.map(function (src, i) {
      return { src: src, ad: d.ad, alt: ds.parcalar.length > 1 ? (i + 1) + ' / ' + ds.parcalar.length : (ds.kismi ? 'Duanın tamamı' : ''), okuyan: /hisn-/.test(src) ? 'Hısnü’l-Müslim kaydı' : '' };
    });
  };
  E.calDua = function (el) {
    var d = duaBul(el.getAttribute('data-ad')); if (!d) return;
    var q = A.duaKuyruk(d);
    if (q) P.cal(q, 0, { tur: 'dua' }); else A.toast('Bu duanın ses kaydı yok.');
  };
  function duaKart(d) {
    var ds = A.duaSes(d.ad), fav = A.D.fav.indexOf(d.ad) >= 0;
    return '<div class="kart dua-kart"><div class="satir ara"><div><div class="grp">' + e(d.grup) + '</div><h3>' + e(d.ad) + '</h3></div>' +
      '<div class="satir"><button class="ib yildiz' + (fav ? ' on' : '') + '" data-act="fav" data-ad="' + e(d.ad) + '" aria-pressed="' + fav + '" aria-label="Favori">' + ik('yildiz') + '</button>' +
      (ds ? A.oynBtn('calDua', ' data-ad="' + e(d.ad) + '"', d.ad) : '') + '</div></div>' +
      (d.ar ? '<div class="ar" lang="ar">' + e(d.ar) + '</div>' : '') +
      (d.oku ? '<div class="ok">' + e(d.oku) + '</div>' : '') +
      (d.anlam ? '<div class="an" style="margin-top:6px">' + e(d.anlam) + '</div>' : '') +
      (ds && ds.not ? '<div class="kaynak">Ses: ' + e(ds.not) + '</div>' : ds && ds.kismi ? '<div class="kaynak">Kayıt, duanın tamamını (buradaki metinden uzun) okur.</div>' : '') + '</div>';
  }
  A.duaKart = duaKart;
  E.fav = function (el) {
    var ad = el.getAttribute('data-ad'), i = A.D.fav.indexOf(ad);
    if (i >= 0) A.D.fav.splice(i, 1); else A.D.fav.push(ad);
    A.kaydet();
    var on = i < 0; el.classList.toggle('on', on); el.setAttribute('aria-pressed', on);
    A.toast(on ? 'Favorilere eklendi' : 'Favorilerden çıkarıldı', 1400);
  };

  /* ---------- ayet / sure çalma ---------- */
  E.calAyetler = function (el) {
    var s = +el.getAttribute('data-s'), a = +el.getAttribute('data-a'), b = +el.getAttribute('data-b') || a;
    var q = [];
    for (var x = a; x <= b; x++) q.push({ src: A.sesYolu('ayet', A.kod(s, x)), ad: A.S(s)[2] + ' ' + (a === b ? a : a + '–' + b), alt: 'Ayet ' + x, s: s, a: x });
    P.cal(q, 0, { tur: 'ayet' });
  };
  E.calKodlar = function (el) {
    var kodlar = el.getAttribute('data-k').split(',');
    var q = kodlar.map(function (k) { var s = +k.slice(0, 3), a = +k.slice(3); return { src: A.sesYolu('ayet', k), ad: A.S(s)[2] + ' ' + a, alt: el.getAttribute('data-t') || '', s: s, a: a }; });
    P.cal(q, 0, { tur: 'ayet' });
  };
  function devamSure(t) {
    if (!A.D.ayar.sonraki || !t.s || t.s >= 114) return null;
    return t.tam ? [A.sureParca(t.s + 1)] : A.ayetKuyruk(t.s + 1);
  }
  E.calSure = function (el) {
    var s = +el.getAttribute('data-s'), m = el.getAttribute('data-m') || 'tam';
    A.D.sonDinle = { s: s, m: m }; A.kaydet();
    if (m === 'tam') P.cal([A.sureParca(s)], 0, { tur: 'dinle', devam: devamSure });
    else P.cal(A.ayetKuyruk(s, +el.getAttribute('data-a') || 1), 0, { tur: 'kuran', devam: devamSure });
  };
  A.rutinKuyruk = function (r) {
    var q = [];
    r.parca.forEach(function (p) {
      if (p.s) { var t = A.sureParca(p.s); t.alt = r.ad; q.push(t); }
      else { var s = +p.a.slice(0, 3), a = +p.a.slice(3); q.push({ src: A.sesYolu('ayet', p.a), ad: p.ad || (A.S(s)[2] + ' ' + a), alt: r.ad, s: s, a: a }); }
    });
    return q;
  };
  E.calRutin = function (el) { var r = S.rutin[+el.getAttribute('data-i')]; P.cal(A.rutinKuyruk(r), 0, { tur: 'rutin' }); A.toast(r.ad + ' başladı', 1500); };
  E.calListe = function (el) {
    var l = DINLE_LISTE[+el.getAttribute('data-i')];
    var q = l.s.map(function (s) { var t = A.sureParca(s); t.alt = l.ad; return t; });
    P.cal(q, 0, { tur: 'dinle' });
  };

  /* =====================================================================
     BUGÜN
     ===================================================================== */
  var NAMAZ5 = [['sabah', 'Sabah'], ['ogle', 'Öğle'], ['ikindi', 'İkindi'], ['aksam', 'Akşam'], ['yatsi', 'Yatsı']];
  A.NAMAZ5 = NAMAZ5;
  A.gunKayit = function (g) { return A.D.namaz[g] || {}; };
  // Takip "namaz günü"ne göre tutulur: gece yarısından imsaka kadar önceki günün yatsı vakti sürer (A.namazGunu).
  A.seri = function () {
    var g0 = A.namazGunu(), n = 0;
    var tam = function (k) { return NAMAZ5.every(function (x) { return k[x[0]]; }); };
    var i = tam(A.gunKayit(g0)) ? 0 : 1;
    for (; i < 400; i++) { if (tam(A.gunKayit(A.gunKaydir(g0, -i)))) n++; else break; }
    return n;
  };
  function takipHtml() {
    var g = A.namazGunu(), k = A.gunKayit(g), say = 0;
    var h = '<div class="takip">' + NAMAZ5.map(function (x) {
      var ok = !!k[x[0]]; if (ok) say++;
      return '<button class="tk' + (ok ? ' ok-k' : '') + '" data-act="tik" data-v="' + x[0] + '" aria-pressed="' + ok + '"><span class="dai">' + ik('tik', 'k') + '</span>' + x[1] + '</button>';
    }).join('') + '</div>';
    var hf = '';
    for (var i = 6; i >= 0; i--) {
      var gi = A.gunKaydir(g, -i), kk = A.gunKayit(gi), c = NAMAZ5.filter(function (x) { return kk[x[0]]; }).length;
      hf += '<div><i class="' + (c === 5 ? 'y' : c ? 'k' : '') + '" style="--p:' + (c * 20) + '%"></i>' + A.GUN_KISA[A.gunTarih(gi).getDay()] + '</div>';
    }
    var seri = A.seri(), kaza = 0; for (var z in A.D.kaza) kaza += A.D.kaza[z];
    return { g: g, h: h, hafta: '<div class="hafta" aria-hidden="true">' + hf + '</div>', say: say, seri: seri, kaza: kaza };
  }
  E.tik = function (el) {
    var g = A.namazGunu(), v = el.getAttribute('data-v');
    var k = A.D.namaz[g] = A.D.namaz[g] || {};
    k[v] = k[v] ? 0 : 1; A.kaydet();
    A.titre(k[v] ? 12 : 0);
    var kutu = A.$('#takipKart'); if (kutu) kutu.innerHTML = takipIc();
  };
  function takipIc() {
    var t = takipHtml(), s = A.sehir(), dun = s && t.g !== A.sehirGun(s);
    return '<div class="satir ara" style="margin-bottom:10px"><h2 style="margin:0">Namaz takibi</h2><span class="alt-yazi">' + t.say + '/5' +
      (t.seri ? ' · <b style="color:var(--tur)">' + t.seri + ' gün</b> seri' : '') + '</span></div>' +
      (dun ? '<p class="kucuk" style="margin:-4px 0 10px">' + e(A.tarihYaz(A.gunTarih(t.g))) + ' · yatsı vakti imsaka kadar sürer; işaretler bu güne yazılır.</p>' : '') + t.h + t.hafta +
      '<div class="satir ara" style="margin-top:6px"><a class="kucuk dok" href="#/namaz/kaza">Kaza borcu: <b>' + t.kaza + '</b> ›</a><a class="kucuk dok" href="#/namaz/hoca">Namaz hocası ›</a></div>';
  }

  /* ---------- şehir seçilmemişse (yeni cihaz): vakit yerine şehir sor ---------- */
  A.sehirSorHtml = function () {
    return '<div class="sehir-sor"><h2 style="margin:0 0 6px">Şehrini seç</h2>' +
      '<p class="alt-yazi" style="margin:0 0 14px">Namaz vakitleri ve kıble bulunduğun yere göre hesaplanır. Bir kez seçmen yeterli; sonra internetsiz de çalışır.</p>' +
      '<button class="btn ana blok" data-act="konumKullan">' + ik('konum', 'k') + 'Konumumu kullan</button>' +
      '<button class="btn blok" data-act="sehirSec" style="margin-top:8px">' + ik('ara', 'k') + 'Listeden seç (81 il + dünya şehirleri)</button></div>';
  };
  A.sehirAd = function (s) { return !s ? 'Şehir seçilmedi' : s.ad === 'Konumum' ? 'Konumum' + (s.yakin ? ' · ' + s.yakin + ' yakını' : '') : s.ad; };
  // yüksek enlem / Diyanet takvimi farkı uyarısı
  A.vakitUyariHtml = function (s, t) {
    var u = A.vakitUyari(s, t); if (!u) return '';
    return '<div class="uyari vk-uyari" role="note">' + u.metin.map(e).join('<br>') +
      (u.di ? ' <a href="https://namazvakitleri.diyanet.gov.tr/tr-TR/' + e(u.di) + '" target="_blank" rel="noopener noreferrer">Diyanet takvimi ›</a>' : '') + '</div>';
  };

  function vakitKartIc() {
    var s = A.sehir();
    if (!s) { A.sonrakiVakit = Infinity; return A.sehirSorHtml(); }
    var simdi = new Date(), g = A.sehirGun(s, simdi), v = A.vakitGun(g, s), y = A.vakitGun(A.gunKaydir(g, 1), s);
    var n = VAKIT.sonraki(simdi, v, y);
    var ad = n.ad === 'gunes' ? 'Güneşin doğuşuna' : (n.ad === 'imsak' ? 'İmsak vaktine' : VAKIT.etiket[n.ad] + ' vaktine');
    var saat = n.zaman.getTime() === v.tarih[n.ad].getTime() ? v[n.ad] : y[n.ad];
    var h = '<div class="vk-ust"><button class="vk-sehir" data-act="sehirSec">' + ik('konum', 'k') + e(A.sehirAd(s)) + '</button><span>' + e(A.tarihYaz(A.gunTarih(g))) + (A.hicriYaz(A.gunTarih(g)) ? '<br><small class="hicri" title="Hicri tarih (Ümmülkurâ hesabı; Diyanet takvimiyle 1 gün fark olabilir)">' + e(A.hicriYaz(A.gunTarih(g))) + '</small>' : '') + '</span></div>' +
      '<div class="vk-sonraki">' + e(ad) + ' <b>' + e(saat) + '</b></div>' +
      '<div class="vk-sayac" id="sayac" aria-live="off">' + sayacYaz(n.zaman) + '</div>' +
      '<div class="vakitler">' + VAKIT.sira.map(function (k) {
        return '<div class="' + (k === n.simdiki ? 'simdi' : '') + '"><small>' + VAKIT.etiket[k] + '</small><b>' + v[k] + '</b></div>';
      }).join('') + '</div>' + A.vakitUyariHtml(s, simdi);
    A.sonrakiVakit = n.zaman.getTime();
    A.kartGunu = g;
    return h;
  }
  function sayacYaz(z) {
    var sn = Math.max(0, Math.floor((z - Date.now()) / 1000));
    return A.pad(Math.floor(sn / 3600)) + ':' + A.pad(Math.floor(sn % 3600 / 60)) + ':' + A.pad(sn % 60);
  }
  A.vakitKartIc = vakitKartIc;
  A.sayacYaz = sayacYaz;
  // her saniye: sayaç; vakit girince ya da gün değişince (gece yarısı, imsak) kartlar yeniden çizilir
  A.vakitDongu = function (takipte) {
    var anahtar = function () { var s = A.sehir(); return A.namazGunu() + '|' + (s ? A.sehirGun(s) : ''); }, son = anahtar();
    var iv = setInterval(function () {
      var el = A.$('#sayac'); if (!el) { clearInterval(iv); return; }
      var s = A.sehir();
      if (s && A.sehirGun(s) !== A.kartGunu) { A.$('#vakitKart').innerHTML = vakitKartIc(); }
      else if (Date.now() >= A.sonrakiVakit) { A.$('#vakitKart').innerHTML = vakitKartIc(); }
      else el.textContent = sayacYaz(A.sonrakiVakit);
      // gece yarısı ya da imsakta takip kartı da yeni güne/etikete geçsin
      if (takipte) { var a = anahtar(); if (a !== son) { son = a; var k = A.$('#takipKart'); if (k) k.innerHTML = takipIc(); } }
    }, 1000);
    A.temizle.push(function () { clearInterval(iv); });
  };

  function gununAyeti() {
    var t = new Date(), bas = new Date(t.getFullYear(), 0, 0), gun = Math.floor((t - bas) / 86400000);
    return S.ayetler[gun % S.ayetler.length];
  }
  V.bugun = function () {
    var ay = gununAyeti(), ar = [];
    for (var a = ay.a; a <= ay.b; a++) { var x = SECME[A.kod(ay.s, a)]; if (x) ar.push(x[0] + ' ۝' + arRakam(a)); }
    var son = A.D.son, saat = new Date().getHours(), aksam = saat >= 15 || saat < 4;
    var cuma = new Date().getDay() === 5;
    var ruIdx = aksam ? 1 : 0, ru = S.rutin[ruIdx];
    var h = '<div class="kart vakit-kart" id="vakitKart">' + vakitKartIc() + '</div>';
    h += '<div class="hizli">' +
      '<a class="hz" href="' + (son ? '#/kuran/' + son.s + '/' + son.a : '#/kuran/1') + '"><span class="ikk">' + ik('kuran') + '</span><span class="ic"><b>' + (son ? 'Kaldığın yer' : 'Kur’an’a başla') + '</b><small>' + (son ? e(A.S(son.s)[2]) + ' ' + son.a : 'Fâtiha') + '</small></span></a>' +
      '<button class="hz t" data-act="calRutin" data-i="' + ruIdx + '"><span class="ikk">' + ik('oynat') + '</span><span class="ic"><b>' + (aksam ? 'Akşam evradı' : 'Sabah evradı') + '</b><small>' + e(ru.alt.split('·').pop().trim()) + ' · dinle</small></span></button>' +
      '<a class="hz" href="#/zikir"><span class="ikk">' + ik('zikir') + '</span><span class="ic"><b>Zikirmatik</b><small>' + (A.D.zikir.gunluk[A.gun()] || 0) + ' bugün</small></span></a>' +
      '<a class="hz" href="#/namaz/kible"><span class="ikk">' + ik('pusula') + '</span><span class="ic"><b>Kıble</b><small>' + (A.sehir() ? VAKIT.kible(A.sehir().lat, A.sehir().lng).toFixed(0) + '°' : 'Önce şehir seç') + '</small></span></a>' +
      (cuma ? '<button class="hz t" data-act="calRutin" data-i="2"><span class="ikk">' + ik('oynat') + '</span><span class="ic"><b>Cuma · Kehf</b><small>Dinle</small></span></button><a class="hz" href="#/kuran/18"><span class="ikk">' + ik('kitap') + '</span><span class="ic"><b>Kehf’i oku</b><small>18. sure</small></span></a>' : '') +
      '</div>';
    h += '<div class="kart" id="takipKart">' + takipIc() + '</div>';
    h += '<div class="kart ayet-gun"><div class="satir ara"><h2 style="margin:0">Günün ayeti</h2>' +
      A.oynBtn('calAyetler', ' data-s="' + ay.s + '" data-a="' + ay.a + '" data-b="' + ay.b + '"', ay.ref) + '</div>' +
      '<div class="ar" lang="ar" style="margin-top:6px">' + e(ar.join(' ')) + '</div><div class="tr">' + e(ay.tr) + '</div>' +
      '<div class="satir ara" style="margin-top:8px"><a class="ref" style="margin:0" href="#/kuran/' + ay.s + '/' + ay.a + '">' + e(ay.ref) + ' ›</a>' +
      '<button class="btn kk" data-act="gunAyetPaylas">' + ik('paylas', 'k') + 'Paylaş</button></div></div>';
    h += '<div class="hizli"><a class="hz" href="#/kalbim"><span class="ikk">' + ik('kalbim') + '</span><span class="ic"><b>Kalbim</b><small>Hâline göre ayet ve dua</small></span></a>' +
      '<a class="hz" href="#/dualar"><span class="ikk">' + ik('dualar') + '</span><span class="ic"><b>Dualar</b><small>' + S.dualar.length + ' dua · sesli</small></span></a></div>';
    return { t: 'Bugün', h: h, sonra: bugunSonra };
  };
  function bugunSonra() { A.vakitDongu(true); }
  E.gunAyetPaylas = function () { var ay = gununAyeti(); A.paylas({ title: ay.ref, text: ay.tr + ' (' + ay.ref + ')' + String.fromCharCode(10, 10) + 'Sığınak · ' + A.LINK }); };

  /* =====================================================================
     KUR'AN · liste
     ===================================================================== */
  var kuranAra = '';
  function sureSatir(r) {
    return '<a href="#/kuran/' + r[0] + '"><span class="no">' + r[0] + '</span><span class="ic"><span class="b1">' + e(r[2]) +
      '</span><span class="b2">' + e(r[3]) + ' · ' + r[4] + ' · ' + r[6] + ' ayet' + (A.D.ayar.sira === 'nuzul' ? ' · iniş ' + r[5] : '') + '</span></span><span class="sag-ar">' + e(r[1]) + '</span></a>';
  }
  function sureListe() {
    var l = KURAN_IDX.slice();
    if (A.D.ayar.sira === 'nuzul') l.sort(function (x, y) { return x[5] - y[5]; });
    var q = A.norm(kuranAra), qn = q.match(/^(\d{1,3}) \d{1,3}$/);   // "2:255" -> 2. sure
    if (qn) q = qn[1];
    if (q) l = l.filter(function (r) { return String(r[0]) === q || A.norm(r[2] + ' ' + r[3]).indexOf(q) >= 0; });
    return l.length ? l.map(sureSatir).join('') : '<div class="bos">Sure bulunamadı.</div>';
  }
  V.kuran = function (p) {
    if (p[0]) return V.okuyucu(p);
    var son = A.D.son, h = '';
    if (son) h += '<a class="kart ince satir" href="#/kuran/' + son.s + '/' + son.a + '" style="gap:12px"><span class="no">' + ik('isaret', 'k') + '</span><span class="ic" style="flex:1"><b style="font-weight:500">Kaldığın yerden devam</b><div class="alt-yazi">' + e(A.S(son.s)[2]) + ' Suresi · ' + son.a + '. ayet</div></span>' + ik('sag', 'k') + '</a>';
    if (A.D.isaret.length) {
      h += '<div class="kaydir" aria-label="İşaretler">' + A.D.isaret.slice().reverse().map(function (x) {
        return '<a class="cip" href="#/kuran/' + x.s + '/' + x.a + '">' + ik('isaret', 'k') + e(A.S(x.s)[2]) + ' ' + x.a + '</a>';
      }).join('') + '</div>';
    }
    h += '<div class="satir" style="gap:8px;margin-bottom:12px"><div class="ara-kutu" style="flex:1;margin:0">' + ik('ara', 'k') +
      '<input class="giris" id="sureAra" type="search" placeholder="Sure adı veya no (ör. Yâsîn, 36, 2:255)" value="' + e(kuranAra) + '" aria-label="Sure ara" autocomplete="off"></div></div>';
    h += '<div class="satir ara" style="margin-bottom:10px"><div class="bolum" role="group" aria-label="Sıralama"><button data-act="sira" data-v="mushaf" class="' + (A.D.ayar.sira !== 'nuzul' ? 'secili' : '') + '">Mushaf</button><button data-act="sira" data-v="nuzul" class="' + (A.D.ayar.sira === 'nuzul' ? 'secili' : '') + '">İniş sırası</button></div>' +
      '<a class="btn kk tur" href="#/dinle">' + ik('dinle', 'k') + 'Dinle</a></div>';
    h += '<div class="liste" id="sureListe">' + sureListe() + '</div>';
    return { t: 'Kur’an-ı Kerîm', h: h, sonra: function () {
      var i = A.$('#sureAra');
      i.addEventListener('input', function () { kuranAra = i.value; A.$('#sureListe').innerHTML = sureListe(); });
      i.addEventListener('keydown', function (ev) {
        if (ev.key !== 'Enter') return;
        var m = i.value.match(/^\s*(\d{1,3})\s*[:.\s/]\s*(\d{1,3})\s*$/);
        if (m && +m[1] >= 1 && +m[1] <= 114) { location.hash = '#/kuran/' + (+m[1]) + '/' + Math.min(+m[2], A.S(+m[1])[6]); return; }
        var ilk = A.$('#sureListe a'); if (ilk) location.hash = ilk.getAttribute('href');
      });
    } };
  };
  E.sira = function (el) { A.D.ayar.sira = el.getAttribute('data-v'); A.kaydet(); A.yenile(); };

  /* =====================================================================
     KUR'AN · okuyucu
     ===================================================================== */
  var okSure = 0;
  function gosterSinif() { var a = A.D.ayar; return (a.arap ? '' : ' gz-ar') + (a.oku ? '' : ' gz-ok') + (a.meal ? '' : ' gz-an'); }
  function isaretli(s, a) { return A.D.isaret.some(function (x) { return x.s === s && x.a === a; }); }
  V.okuyucu = function (p) {
    var s = Math.max(1, Math.min(114, parseInt(p[0], 10) || 1)), hedef = parseInt(p[1], 10) || 0;
    var R = A.S(s);
    okSure = s;
    var no = A.cizNo;   // bu çizim; dosya gelene kadar başka bölüme geçildiyse yazma
    var bu = function () { return no === A.cizNo && okSure === s && A.$('#ana'); };
    return {
      t: R[2] + ' Suresi', geri: '#/kuran', h: '<div class="bos">Yükleniyor…</div>',
      sonra: function () {
        A.sure(s).then(function (v) {
          if (!bu()) return;
          A.$('#ana').innerHTML = okuyucuHtml(s, v);
          okuyucuBagla(s, hedef);
        }).catch(function () { if (bu()) A.$('#ana').innerHTML = '<div class="bos">Sure verisi yüklenemedi. İnternet bağlantısını kontrol edip tekrar aç.</div>'; });
      }
    };
  };
  // Hanefî tilavet secdesi ayetleri (ilmihal listesi) ve mushaftaki Şâfiî secde işareti (Hac 77)
  var SECDE = {};
  (IL.ozel || []).forEach(function (o) { (o.secdeAyetleri || []).forEach(function (x) { SECDE[x.sure + ':' + x.ayet] = 1; }); });
  function secdeNot(s, a) {
    if (SECDE[s + ':' + a]) return '<div class="secde-not">Secde ayeti: okuyana ve dinleyene tilavet secdesi vaciptir (Hanefî). <a href="#/namaz/ozel/tilavet">Nasıl yapılır ›</a></div>';
    if (s === 22 && a === 77) return '<div class="secde-not">Secde işareti: mushaftaki bu işaret Şâfiî mezhebine göredir; Hanefîlere göre bu ayette tilavet secdesi gerekmez (Hac suresinin secdesi 18. ayettir).</div>';
    return '';
  }
  function okuyucuHtml(s, v) {
    var R = A.S(s);
    var h = '<div class="sure-bas"><div class="ad-ar" lang="ar">' + e(R[1]) + '</div><div class="ad">' + e(R[2]) + ' Suresi</div>' +
      '<div class="bil">' + e(R[3]) + ' · ' + R[4] + ' · ' + R[6] + ' ayet · iniş sırası ' + R[5] + '</div>' +
      '<div class="konu">' + e(R[7]) + '</div></div>';
    h += '<div class="okuma-dug">' +
      '<button class="btn ana" data-act="calSure" data-s="' + s + '" data-m="ayet">' + ik('oynat', 'k') + 'Ayet ayet dinle</button>' +
      '<button class="btn" data-act="calSure" data-s="' + s + '" data-m="tam">' + ik('dinle', 'k') + 'Sure tamamını dinle</button>' +
      '</div><div class="okuma-dug" style="margin-top:-6px">' +
      '<button class="btn kk" data-act="ayetGit" data-s="' + s + '">' + ik('liste', 'k') + 'Ayete git</button>' +
      '<button class="btn kk" data-act="okumaAyar">' + ik('aa', 'k') + 'Görünüm</button>' +
      (!A.yerel && 'caches' in window ? '<button class="btn kk" data-act="sureIndir" data-s="' + s + '" id="indirBtn">' + ik('indir', 'k') + 'İndir</button>' : '') +
      '</div>';
    var mOz = v.__meal ? (A.mealOz || '') : '', mb = A.mealBilgi && A.mealBilgi(v);
    if (mb) h += '<div class="meal-kunye kucuk" style="text-align:center;margin:-4px 0 10px"><span>Meal</span> · <span translate="no">' + e(mb.mutercim) + '</span></div>';
    if (s !== 1 && s !== 9) h += '<div class="besmele" lang="ar">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>';
    h += '<div id="ayetler" class="' + gosterSinif() + '">';
    for (var i = 0; i < v.length; i++) {
      var a = i + 1, x = v[i], is = isaretli(s, a), g = A.mealGrup(s, a), an;
      if (!g) an = '<div class="an"' + mOz + '>' + e(x[2]) + '</div>';
      else if (g[0] === a) an = '<div class="an"' + mOz + '>' + e(x[2]) + ' <span class="ortak">' + e(A.mealGrupNot(s, g)) + '</span></div>';
      else an = '<div class="an ortak-ref"><a href="#a' + g[0] + '" data-act="ayetaGit" data-a="' + g[0] + '">Meal: ' + g[0] + '–' + g[1] + '. ayetlerle birlikte, ' + g[0] + '. ayette ›</a></div>';
      h += '<div class="ayet' + (is ? ' isaretli' : '') + '" id="a' + a + '" data-a="' + a + '"><div class="ust-s"><span class="no-a">' + a + '</span>' +
        '<button class="ib" data-act="ayetCal" data-a="' + a + '" aria-label="' + a + '. ayetten dinle">' + ik('oynat', 'k') + '</button>' +
        '<button class="ib' + (is ? ' aktif' : '') + '" data-act="ayetIsaret" data-a="' + a + '" aria-label="İşaretle" aria-pressed="' + is + '">' + ik('isaret', 'k') + '</button>' +
        '<button class="ib" data-act="ayetMenu" data-a="' + a + '" aria-label="Diğer">' + ik('nokta', 'k') + '</button></div>' +
        '<div class="ar" lang="ar">' + e(x[0]) + ' <span class="ayet-son">۝' + arRakam(a) + '</span></div>' +
        '<div class="ok">' + e(x[1]) + '</div>' + an + secdeNot(s, a) + '</div>';
    }
    h += '</div><div class="sure-son">' +
      (s > 1 ? '<a class="btn" href="#/kuran/' + (s - 1) + '">' + ik('geri', 'k') + e(A.S(s - 1)[2]) + '</a>' : '<span></span>') +
      (s < 114 ? '<a class="btn" href="#/kuran/' + (s + 1) + '">' + e(A.S(s + 1)[2]) + ik('sag', 'k') + '</a>' : '<span></span>') + '</div>';
    return h;
  }
  function vurgula(kaydir) {
    var t = P.su();
    A.$$('.ayet.calan').forEach(function (x) { x.classList.remove('calan'); });
    if (!t || t.s !== okSure || !t.a) return;
    var el = A.$('#a' + t.a); if (!el) return;
    el.classList.add('calan');
    if (kaydir) el.scrollIntoView({ block: el.offsetHeight > innerHeight * 0.55 ? 'start' : 'center', behavior: azalt() ? 'auto' : 'smooth' });
  }
  P.on(function (tur) { if ((tur === 'parca' || tur === 'dur') && A.$('#ayetler')) vurgula(tur === 'parca'); });
  function okuyucuBagla(s, hedef) {
    vurgula(false);
    if (hedef) {
      var el = A.$('#a' + hedef);
      if (el) {
        var git = function () { if (A.$('#a' + hedef) === el && okSure === s) el.scrollIntoView({ block: 'start' }); };
        git(); setTimeout(git, 120);
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setTimeout(git, 30); });
        el.classList.add('calan'); setTimeout(function () { if (!(P.su() && P.su().s === s && P.su().a === hedef)) el.classList.remove('calan'); }, 2200);
      }
    }
    if ('IntersectionObserver' in window) {
      var gz = new IntersectionObserver(function (l) {
        l.forEach(function (x) {
          if (!x.isIntersecting) return;
          var a = +x.target.getAttribute('data-a');
          if (!P.calisiyor || !P.su() || P.su().s !== s) { A.D.son = { s: s, a: a, t: Date.now() }; A.kaydet(); }
        });
      }, { rootMargin: '-35% 0px -60% 0px' });
      A.$$('.ayet').forEach(function (x) { gz.observe(x); });
      A.temizle.push(function () { gz.disconnect(); });
    }
    if (!A.yerel && 'caches' in window) A.sureIndirildi(s).then(function (v) { var b = A.$('#indirBtn'); if (b && v) b.innerHTML = ik('tik', 'k') + 'İndirildi'; });
  }
  E.ayetCal = function (el) { P.cal(A.ayetKuyruk(okSure, +el.getAttribute('data-a')), 0, { tur: 'kuran', devam: devamSure }); };
  E.ayetIsaret = function (el) {
    var a = +el.getAttribute('data-a'), s = okSure, i = -1;
    A.D.isaret.forEach(function (x, k) { if (x.s === s && x.a === a) i = k; });
    if (i >= 0) A.D.isaret.splice(i, 1); else A.D.isaret.push({ s: s, a: a, t: Date.now() });
    if (A.D.isaret.length > 60) A.D.isaret.shift();
    A.kaydet();
    var on = i < 0;
    el.classList.toggle('aktif', on); el.setAttribute('aria-pressed', on);
    var ay = A.$('#a' + a); if (ay) ay.classList.toggle('isaretli', on);
    A.toast(on ? 'İşaretlendi' : 'İşaret kaldırıldı', 1300);
  };
  E.ayetMenu = function (el) {
    var a = +el.getAttribute('data-a'), s = okSure, R = A.S(s);
    A.panel(R[2] + ' ' + a,
      '<div class="liste">' +
      '<button data-act="ayetTekrar" data-a="' + a + '" data-n="3">' + ik('tekrar') + '<span class="ic"><span class="b1">Bu ayeti 3 kez dinle</span></span></button>' +
      '<button data-act="ayetTekrar" data-a="' + a + '" data-n="0">' + ik('tekrar') + '<span class="ic"><span class="b1">Bu ayeti sürekli tekrarla</span><span class="b2">Ezber için</span></span></button>' +
      '<button data-act="ayetAralik" data-a="' + a + '">' + ik('liste') + '<span class="ic"><span class="b1">Buradan aralık tekrarı</span></span></button>' +
      '<button data-act="ayetKopya" data-a="' + a + '">' + ik('kopya') + '<span class="ic"><span class="b1">Kopyala</span><span class="b2">Arapça + meal</span></span></button>' +
      (navigator.share ? '<button data-act="ayetPaylas" data-a="' + a + '">' + ik('sag') + '<span class="ic"><span class="b1">Paylaş</span></span></button>' : '') +
      '</div>');
  };
  E.ayetTekrar = function (el) {
    var a = +el.getAttribute('data-a'), n = +el.getAttribute('data-n');
    A.panelKapat(true);
    P.cal(A.ayetKuyruk(okSure, a, a).filter(function (t) { return t.a; }), 0, { tur: 'kuran' });
    P.tekrarAyarla('tek', n);
  };
  E.ayetAralik = function (el) {
    var a = +el.getAttribute('data-a');
    P.cal(A.ayetKuyruk(okSure, a, a).filter(function (t) { return t.a; }), 0, { tur: 'kuran' });
    A.EYLEM.oAralik();
  };
  // kopyala/paylaş: ayetin Arapçası + meali; meal ortaksa hangi ayetlerin ortak meali olduğu yazılır
  function ayetYazi(a) {
    var v = window.__SURE[okSure][a - 1], ad = A.S(okSure)[2], g = A.mealGrup(okSure, a);
    return v[0] + '\n\n' + v[2] + '\n(' + ad + ' ' + a + (g ? ' · meal: ' + ad + ' ' + g[0] + '–' + g[1] + ' ortak meali' : '') + ')' + (A.LINK ? '\n\nSığınak · ' + A.LINK : '');
  }
  E.ayetaGit = function (el) {
    var x = A.$('#a' + el.getAttribute('data-a')); if (!x) return;
    x.scrollIntoView({ block: 'start', behavior: azalt() ? 'auto' : 'smooth' });
  };
  E.ayetKopya = function (el) {
    var t = ayetYazi(+el.getAttribute('data-a'));
    var bitti = function () { A.panelKapat(true); A.toast('Kopyalandı', 1300); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(bitti, function () { eskiKopya(t); bitti(); });
    else { eskiKopya(t); bitti(); }
  };
  function eskiKopya(t) { var x = document.createElement('textarea'); x.value = t; document.body.appendChild(x); x.select(); try { document.execCommand('copy'); } catch (err) {} x.remove(); }
  E.ayetPaylas = function (el) { A.panelKapat(true); try { navigator.share({ text: ayetYazi(+el.getAttribute('data-a')) }).catch(function () {}); } catch (err) {} };
  E.ayetGit = function (el) {
    var s = +el.getAttribute('data-s'), R = A.S(s);
    A.panel('Ayete git', '<div class="satir"><input class="giris" id="gitNo" type="number" inputmode="numeric" min="1" max="' + R[6] + '" placeholder="1–' + R[6] + '" aria-label="Ayet numarası">' +
      '<button class="btn ana" data-act="ayetGitTamam" data-s="' + s + '">Git</button></div>', { odak: '#gitNo' });
    var i = A.$('#gitNo'); i.focus();
    i.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') E.ayetGitTamam(el); });
  };
  E.ayetGitTamam = function (el) {
    var s = +el.getAttribute('data-s'), n = Math.max(1, Math.min(A.S(s)[6], +A.$('#gitNo').value || 1));
    A.panelKapat(true);
    var x = A.$('#a' + n); if (x) { x.scrollIntoView({ block: 'start', behavior: azalt() ? 'auto' : 'smooth' }); x.classList.add('calan'); setTimeout(function () { x.classList.remove('calan'); vurgula(false); }, 1600); }
    history.replaceState(null, '', '#/kuran/' + s + '/' + n);
  };
  E.okumaAyar = function () {
    var a = A.D.ayar, ar = a.arBoy || parseInt(getComputedStyle(document.documentElement).getPropertyValue('--ar-boy'), 10) || 30;
    var anah = function (k, ad) { return '<div class="ayar"><span class="ic">' + ad + '</span><button class="anahtar" role="switch" aria-checked="' + !!a[k] + '" data-act="gorAc" data-k="' + k + '" aria-label="' + ad + '"></button></div>'; };
    A.panel('Görünüm', anah('arap', 'Arapça') + anah('oku', 'Okunuş') + anah('meal', 'Meal') +
      '<div class="ayar"><span class="ic">Arapça boyutu<small id="arDeg">' + ar + ' px</small></span></div><input type="range" id="arBoy" min="22" max="52" step="1" value="' + ar + '" aria-label="Arapça boyutu">' +
      '<div class="ayar"><span class="ic">Yazı boyutu<small id="olDeg">%' + Math.round((a.olcek || 1) * 100) + '</small></span></div><input type="range" id="olcek" min="0.85" max="1.35" step="0.05" value="' + (a.olcek || 1) + '" aria-label="Yazı boyutu">');
    boyutBagla();
  };
  function boyutBagla() {
    var r = A.$('#arBoy'), o = A.$('#olcek');
    if (r) r.addEventListener('input', function () { A.D.ayar.arBoy = +r.value; document.documentElement.style.setProperty('--ar-boy', r.value + 'px'); A.$('#arDeg').textContent = r.value + ' px'; A.kaydet(); });
    if (o) o.addEventListener('input', function () { A.D.ayar.olcek = +o.value; document.documentElement.style.setProperty('--olcek', o.value); A.$('#olDeg').textContent = '%' + Math.round(o.value * 100); A.kaydet(); });
  }
  A.boyutBagla = boyutBagla;
  E.gorAc = function (el) {
    var k = el.getAttribute('data-k'); A.D.ayar[k] = !A.D.ayar[k];
    if (!A.D.ayar.arap && !A.D.ayar.oku && !A.D.ayar.meal) A.D.ayar.meal = true;
    A.kaydet();
    A.$$('[data-act="gorAc"]').forEach(function (b) { b.setAttribute('aria-checked', !!A.D.ayar[b.getAttribute('data-k')]); });
    var y = A.$('#ayetler'); if (y) y.className = gosterSinif();
  };

  /* ---------- çevrimdışı indirme (yalnız http/https) ---------- */
  var SES_ONBELLEK = 'sgn-ses-v1';
  A.SES_ONBELLEK = SES_ONBELLEK;
  // bir surenin tüm ses dosyaları: tam sure + besmele + her ayet
  function sesListe(s) {
    var R = A.S(s), u = [A.sesYolu('sure', s), A.sesYolu('ayet', '001001')];
    for (var a = 1; a <= R[6]; a++) u.push(A.sesYolu('ayet', A.kod(s, a)));
    return u;
  }
  // toplu indirme listeleri (Ayarlar › Ses)
  var PAKET = {
    amme: { ad: 'Cüz 30 + namaz sureleri', liste: function () {
      var u = [], s;
      for (s = 78; s <= 114; s++) u = u.concat(sesListe(s));
      [1, 36, 67].forEach(function (x) { u = u.concat(sesListe(x)); });
      u.push(A.sesYolu('ayet', '002255'));
      return tekil(u);
    } },
    sure: { ad: 'Tüm sureler (tam)', liste: function () { var u = []; for (var s = 1; s <= 114; s++) u.push(A.sesYolu('sure', s)); return u; } },
    ayet: { ad: 'Tüm ayetler (ayet ayet)', liste: function () { var u = [A.sesYolu('ayet', '001001')]; KURAN_IDX.forEach(function (r) { for (var a = 1; a <= r[6]; a++) u.push(A.sesYolu('ayet', A.kod(r[0], a))); }); return tekil(u); } }
  };
  function tekil(u) { var g = {}, o = []; u.forEach(function (x) { if (!g[x]) { g[x] = 1; o.push(x); } }); return o; }
  // önbellekteki ses adresleri (bir kez okunur, indirme sürerken güncellenir)
  var varSet = null;
  function sesKumesi() {
    if (varSet) return Promise.resolve(varSet);
    return caches.open(SES_ONBELLEK).then(function (c) { return c.keys(); }).then(function (k) {
      varSet = {}; k.forEach(function (r) { varSet[r.url] = 1; }); return varSet;
    }).catch(function () { varSet = {}; return varSet; });
  }
  A.sesSay = function (liste) { return sesKumesi().then(function (v) { var n = 0; liste.forEach(function (u) { if (v[u]) n++; }); return n; }); };
  A.sureIndirildi = function (s) {
    if (!('caches' in window)) return Promise.resolve(false);
    var l = sesListe(s);
    if (!indirme) varSet = null;
    return A.sesSay(l).then(function (n) { return n === l.length; });
  };
  A.sureSesVar = function (s) { return sesKumesi().then(function (v) { return !!v[A.sesYolu('sure', s)]; }); };

  // tek indirme yöneticisi: sayfalar arasında geçince kaybolmaz, yarım kalırsa sonraki açılışta sürdürülebilir
  var YARIM = 'sgn-indir-yarim';
  var indirme = null;
  A.indirmeDurum = function () { return indirme; };
  function indirYaz() {
    var d = indirme;
    A.$$('[data-indir-yazi]').forEach(function (y) {
      if (!d) return;
      y.textContent = d.ad + ': ' + d.k + ' / ' + d.t + (d.h ? ' · ' + d.h + ' hata' : '') + (d.tekrar ? ' · inmeyenler yeniden deneniyor' : '');
    });
    A.$$('[data-indir-cubuk]').forEach(function (c) { if (d) c.style.width = (d.t ? d.k / d.t * 100 : 0) + '%'; });
    A.$$('[data-indir-kutu]').forEach(function (b) { b.classList.toggle('gizli', !d); });
  }
  var kilit = null;
  function ekranAcik(ac) {
    try {
      if (ac && 'wakeLock' in navigator && !kilit) navigator.wakeLock.request('screen').then(function (x) { kilit = x; x.addEventListener('release', function () { kilit = null; }); }).catch(function () {});
      if (!ac && kilit) { kilit.release(); kilit = null; }
    } catch (err) {}
  }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && indirme) ekranAcik(true); });
  A.indir = function (urller, ad, tur) {
    if (indirme) { A.toast('Önce süren indirme bitsin (' + indirme.ad + ').', 3000); return Promise.resolve(null); }
    urller = urller.slice();
    var iptal = false, hatali = [];
    indirme = { ad: ad || 'İndirme', tur: tur || '', k: 0, t: urller.length, h: 0, bas: Date.now(), iptal: function () { iptal = true; } };
    if (tur) try { localStorage.setItem(YARIM, tur); } catch (err) {}
    if (navigator.storage && navigator.storage.persist) try { navigator.storage.persist(); } catch (err) {}
    ekranAcik(true); indirYaz();
    return Promise.all([caches.open(SES_ONBELLEK), sesKumesi()]).then(function (x) {
      var c = x[0], v = x[1];
      function tek(u) {
        if (v[u]) return Promise.resolve(true);
        return fetch(u, { mode: 'cors', cache: 'no-store' }).then(function (r) {
          if (!r.ok || r.status !== 200) throw new Error(r.status);
          return c.put(u, r);
        }).then(function () { v[u] = 1; return true; }, function () { return false; });
      }
      function isci(liste, say) {
        if (iptal || !liste.length) return Promise.resolve();
        var u = liste.shift();
        return tek(u).then(function (ok) {
          if (say) { indirme.k++; if (!ok) { indirme.h++; hatali.push(u); } }
          else if (ok) indirme.h--;
          indirYaz();
          return isci(liste, say);
        });
      }
      var n = /mp3quran/.test(urller[0] || '') ? 3 : 6;   // büyük dosyalarda daha az paralel
      var is = []; for (var i = 0; i < n; i++) is.push(isci(urller, true));
      return Promise.all(is).then(function () {
        if (iptal || !hatali.length) return;
        indirme.tekrar = true; indirYaz();                  // inmeyenleri bir kez daha dene
        var l = hatali.slice(), is2 = []; for (var j = 0; j < 3; j++) is2.push(isci(l, false));
        return Promise.all(is2);
      });
    }).then(function () {
      var r = { tamam: !iptal, hata: Math.max(0, indirme.h), sure: Date.now() - indirme.bas, ad: indirme.ad };
      if (r.tamam && !r.hata) try { localStorage.removeItem(YARIM); } catch (err) {}
      indirme = null; ekranAcik(false); indirYaz();
      return r;
    }, function () { indirme = null; ekranAcik(false); indirYaz(); return { tamam: false, hata: 1 }; });
  };
  A.indirIptal = function () { if (indirme) indirme.iptal(); };
  E.sureIndir = function (el) {
    var s = +el.getAttribute('data-s'), R = A.S(s);
    if (A.indirmeDurum()) { A.toast('Önce süren indirme bitsin (' + A.indirmeDurum().ad + ').', 3000); return; }
    el.disabled = true;
    var p = A.indir(sesListe(s), R[2] + ' Suresi');
    var t = setInterval(function () { var d = A.indirmeDurum(); if (d && el.isConnected) el.innerHTML = ik('indir', 'k') + '%' + Math.round(d.k / d.t * 100); }, 400);
    p.then(function (r) {
      clearInterval(t);
      el.disabled = false;
      var ok = r && r.tamam && !r.hata;
      el.innerHTML = ok ? ik('tik', 'k') + 'İndirildi' : ik('indir', 'k') + 'Tekrar dene';
      A.toast(ok ? R[2] + ' internetsiz hazır' : (r && r.tamam ? r.hata + ' dosya inmedi. İnternet varken tekrar dene.' : 'Durduruldu.'), 3200);
    });
  };

  /* =====================================================================
     DİNLE
     ===================================================================== */
  var DINLE_LISTE = [
    { ad: 'Namaz sureleri', alt: 'Fîl’den Nâs’a · 10 sure', s: [105, 106, 107, 108, 109, 110, 111, 112, 113, 114] },
    { ad: 'Kalbe huzur', alt: 'Duhâ, İnşirâh, Rahmân, Yâsîn', s: [93, 94, 55, 36] },
    { ad: 'Uyumadan önce', alt: 'Mülk, Secde, İhlâs, Felak, Nâs', s: [67, 32, 112, 113, 114] },
    { ad: 'Cüz 30 (Amme)', alt: 'Nebe’den Nâs’a · 37 sure', s: (function () { var l = []; for (var i = 78; i <= 114; i++) l.push(i); return l; })() }
  ];
  var SIK = [36, 67, 18, 55, 56, 78, 1, 2];
  V.dinle = function () {
    var sd = A.D.sonDinle || { s: 36, m: 'tam' }, R = A.S(sd.s);
    var h = '<div class="kart" style="text-align:center;padding:22px 16px">' +
      '<div class="kucuk">Mişari Raşid el-Afâsî</div>' +
      '<div class="sure-bas" style="padding:4px 0 6px"><div class="ad-ar" lang="ar">' + e(R[1]) + '</div><div class="ad">' + e(R[2]) + '</div><div class="bil">' + R[0] + '. sure · ' + R[6] + ' ayet</div></div>' +
      '<div class="satir" style="justify-content:center;gap:10px;margin:6px 0 14px"><button class="btn kk" data-act="dinleSec">' + ik('liste', 'k') + 'Sure seç</button>' +
      '<div class="bolum" role="group" aria-label="Dinleme şekli"><button data-act="dinleMod" data-v="tam" class="' + (sd.m === 'tam' ? 'secili' : '') + '">Tam sure</button><button data-act="dinleMod" data-v="ayet" class="' + (sd.m !== 'tam' ? 'secili' : '') + '">Ayet ayet</button></div></div>' +
      '<div class="kontrol" style="margin:4px 0 0"><button class="ib" data-act="dinleKay" data-v="-1" aria-label="Önceki sure"' + (sd.s <= 1 ? ' disabled' : '') + '>' + ik('geri10', 'b') + '</button>' +
      '<button class="ana-oyn" data-act="calSure" data-s="' + sd.s + '" data-m="' + sd.m + '" aria-label="' + e(R[2]) + ' dinle">' + ik('oynat') + '</button>' +
      '<button class="ib" data-act="dinleKay" data-v="1" aria-label="Sonraki sure"' + (sd.s >= 114 ? ' disabled' : '') + '>' + ik('ileri', 'b') + '</button></div>' +
      '<label class="satir" style="justify-content:center;margin-top:12px;gap:8px;font-size:14px;color:var(--sis)"><button class="anahtar" role="switch" aria-checked="' + !!A.D.ayar.sonraki + '" data-act="sonrakiAc" aria-label="Bitince sonraki sureye geç"></button>Bitince sonraki sureye geç</label></div>';
    h += '<div class="bas">Günlük rutinler</div><div class="liste">' + S.rutin.map(function (r, i) {
      return '<button data-act="calRutin" data-i="' + i + '"><span class="oyn-b">' + ik('oynat') + '</span><span class="ic"><span class="b1">' + e(r.ad) + '</span><span class="b2">' + e(r.alt) + '</span></span></button>';
    }).join('') + '</div>';
    h += '<div class="bas">Dinleme listeleri</div><div class="liste">' + DINLE_LISTE.map(function (l, i) {
      return '<button data-act="calListe" data-i="' + i + '"><span class="oyn-b">' + ik('oynat') + '</span><span class="ic"><span class="b1">' + e(l.ad) + '</span><span class="b2">' + e(l.alt) + '</span></span></button>';
    }).join('') + '</div>';
    h += '<div class="bas">Sık dinlenenler</div><div class="liste">' + SIK.map(function (s) {
      var r = A.S(s);
      return '<button data-act="calSure" data-s="' + s + '" data-m="tam"><span class="no">' + s + '</span><span class="ic"><span class="b1">' + e(r[2]) + '</span><span class="b2">' + e(r[3]) + ' · ' + r[6] + ' ayet</span></span>' + ik('oynat', 'k') + '</button>';
    }).join('') + '</div>';
    if (!A.yerel) h += '<p class="kucuk">Ayet ayet dinlenen ayetler ilk dinlemede cihaza kaydedilir, sonra internetsiz de çalar. Tam sureler (büyük dosyalar) yalnız “İndir” dersen kaydedilir: sure sayfasındaki İndir düğmesi ya da Ayarlar › Ses. Büyük indirmeler için Wi-Fi önerilir.</p>';
    return { t: 'Dinle', h: h };
  };
  E.dinleMod = function (el) { var sd = A.D.sonDinle || { s: 36 }; sd.m = el.getAttribute('data-v'); A.D.sonDinle = sd; A.kaydet(); A.yenile(); };
  E.dinleKay = function (el) { var sd = A.D.sonDinle || { s: 36, m: 'tam' }; sd.s = Math.max(1, Math.min(114, sd.s + (+el.getAttribute('data-v')))); A.D.sonDinle = sd; A.kaydet(); A.yenile(); };
  E.sonrakiAc = function (el) { A.D.ayar.sonraki = !A.D.ayar.sonraki; A.kaydet(); el.setAttribute('aria-checked', A.D.ayar.sonraki); };
  E.dinleSec = function () {
    A.panel('Sure seç', '<div class="ara-kutu">' + ik('ara', 'k') + '<input class="giris" id="dsAra" type="search" placeholder="Ara" aria-label="Sure ara" autocomplete="off"></div><div class="liste" id="dsListe"></div>', { odak: '#dsAra' });
    var ciz = function () {
      var q = A.norm(A.$('#dsAra').value);
      A.$('#dsListe').innerHTML = KURAN_IDX.filter(function (r) { return !q || String(r[0]) === q || A.norm(r[2] + ' ' + r[3]).indexOf(q) >= 0; }).map(function (r) {
        return '<button data-act="dinleSecTamam" data-s="' + r[0] + '"><span class="no">' + r[0] + '</span><span class="ic"><span class="b1">' + e(r[2]) + '</span><span class="b2">' + r[6] + ' ayet</span></span><span class="sag-ar">' + e(r[1]) + '</span></button>';
      }).join('');
    };
    ciz(); A.$('#dsAra').addEventListener('input', ciz);
  };
  E.dinleSecTamam = function (el) {
    var sd = A.D.sonDinle || { m: 'tam' }; sd.s = +el.getAttribute('data-s'); A.D.sonDinle = sd; A.kaydet();
    A.panelKapat(true); A.yenile();
    E.calSure({ getAttribute: function (k) { return k === 'data-s' ? sd.s : k === 'data-m' ? sd.m : null; } });
  };

  /* =====================================================================
     ZİKİR
     ===================================================================== */
  var ZIKIR = [
    ['Sübhânallâh', 'سُبْحَانَ اللّٰهِ', 'Allah her türlü eksiklikten uzaktır.', 33],
    ['Elhamdülillâh', 'اَلْحَمْدُ لِلّٰهِ', 'Hamd Allah’adır.', 33],
    ['Allâhü ekber', 'اَللّٰهُ أَكْبَرُ', 'Allah en büyüktür.', 33],
    ['Lâ ilâhe illallâh', 'لَا إِلٰهَ إِلَّا اللّٰهُ', 'Allah’tan başka ilah yoktur.', 100],
    ['Estağfirullâh', 'أَسْتَغْفِرُ اللّٰهَ', 'Allah’tan bağışlanma dilerim.', 100],
    ['Salavât', 'اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ', 'Allah’ım, efendimiz Muhammed’e salât eyle.', 100],
    ['Sübhânallâhi ve bi-hamdih', 'سُبْحَانَ اللّٰهِ وَبِحَمْدِهِ', 'Allah’ı hamd ile tesbih ederim.', 100],
    ['Lâ havle ve lâ kuvvete illâ billâh', 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللّٰهِ', 'Güç ve kuvvet ancak Allah’tandır.', 100],
    ['Hasbünallâhü ve ni‘me’l-vekîl', 'حَسْبُنَا اللّٰهُ وَنِعْمَ الْوَكِيلُ', 'Allah bize yeter, O ne güzel vekildir.', 100],
    ['Serbest sayaç', '', '', 0]
  ];
  var tesb = { i: 0, n: 0 };
  function zikirSekme(akt) {
    return '<div class="kaydir" role="tablist">' + [['sayac', 'Zikirmatik'], ['tesbihat', 'Namaz tesbihatı'], ['esma', 'Esmâü’l-Hüsnâ']].map(function (x) {
      return '<a class="cip' + (akt === x[0] ? ' secili' : '') + '" href="#/zikir/' + x[0] + '" role="tab" aria-selected="' + (akt === x[0]) + '">' + x[1] + '</a>';
    }).join('') + '</div>';
  }
  function halka(oran) {
    var r = 46, c = 2 * Math.PI * r;
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="' + r + '" fill="none" stroke="var(--kenar)" stroke-width="3"/>' +
      '<circle id="halkaY" cx="50" cy="50" r="' + r + '" fill="none" stroke="var(--altin)" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="' + c.toFixed(2) + '" stroke-dashoffset="' + (c * (1 - oran)).toFixed(2) + '" style="transition:stroke-dashoffset .15s"/></svg>';
  }
  V.zikir = function (p) {
    var sek = p[0] || 'sayac';
    if (sek === 'tesbihat') return tesbihatEkran();
    if (sek === 'esma') return esmaEkran();
    var z = A.D.zikir, x = ZIKIR[z.secili] || ZIKIR[0], hedef = z.hedef;
    var h = zikirSekme('sayac');
    h += '<div class="kaydir">' + ZIKIR.map(function (y, i) { return '<button class="cip' + (i === z.secili ? ' secili' : '') + '" data-act="zSec" data-i="' + i + '">' + e(y[0]) + '</button>'; }).join('') + '</div>';
    h += '<button class="zikir-alan" id="zAlan" aria-label="Say: ' + e(x[0]) + '">' +
      (x[1] ? '<span class="z-ar" lang="ar">' + e(x[1]) + '</span>' : '') +
      '<span class="halka">' + halka(hedef ? (z.sayi % hedef) / hedef : 0) + '<span class="ic"><span class="sayi" id="zSayi">' + z.sayi + '</span><span class="hedef" id="zHedef">' + hedefYazi(z) + '</span></span></span>' +
      (x[2] ? '<span class="z-ok">' + e(x[2]) + '</span>' : '') +
      '<span class="ipucu">Dokun · boşluk tuşu</span></button>';
    h += '<div class="satir ara" style="margin-bottom:14px"><div class="bolum" role="group" aria-label="Hedef">' + [33, 99, 100, 0].map(function (n) {
      return '<button data-act="zHedef" data-v="' + n + '" class="' + (hedef === n ? 'secili' : '') + '">' + (n || '∞') + '</button>';
    }).join('') + '</div><div class="satir" style="gap:6px"><button class="btn kk" data-act="zGeri" aria-label="Bir geri">' + ik('eksi', 'k') + '</button><button class="btn kk" data-act="zSifir">Sıfırla</button></div></div>';
    h += '<div class="istat"><div><b id="zBugun">' + (z.gunluk[A.gun()] || 0) + '</b><small>Bugün</small></div><div><b id="zTur">' + (hedef ? Math.floor(z.sayi / hedef) : '–') + '</b><small>Tur</small></div><div><b id="zToplam">' + z.toplam + '</b><small>Toplam</small></div></div>';
    return { t: 'Zikir', h: h, sonra: zikirBagla };
  };
  function hedefYazi(z) { return z.hedef ? '/ ' + z.hedef : 'serbest'; }
  function zikirArtir() {
    var z = A.D.zikir, g = A.gun();
    z.sayi++; z.toplam++; z.gunluk[g] = (z.gunluk[g] || 0) + 1;
    var tamam = z.hedef && z.sayi % z.hedef === 0;
    A.titre(tamam ? [40, 70, 40] : 9);
    A.$('#zSayi').textContent = z.sayi;
    A.$('#zBugun').textContent = z.gunluk[g];
    A.$('#zToplam').textContent = z.toplam;
    A.$('#zTur').textContent = z.hedef ? Math.floor(z.sayi / z.hedef) : '–';
    var c = 2 * Math.PI * 46, y = A.$('#halkaY'); if (y) y.setAttribute('stroke-dashoffset', (c * (1 - (z.hedef ? (tamam ? 1 : (z.sayi % z.hedef) / z.hedef) : 0))).toFixed(2));
    if (tamam) A.toast(z.hedef + ' tamam · ' + Math.floor(z.sayi / z.hedef) + '. tur', 1400);
    A.kaydet();
    // eski günleri buda (90 gün)
    var k = Object.keys(z.gunluk); if (k.length > 90) { k.sort(); delete z.gunluk[k[0]]; }
  }
  function zikirBagla() {
    var al = A.$('#zAlan');
    var dokunma = false;
    al.addEventListener('pointerdown', function (ev) { if (ev.button && ev.button !== 0) return; dokunma = true; zikirArtir(); });
    al.addEventListener('click', function (ev) { if (ev.detail === 0) zikirArtir(); dokunma = false; });
    var tus = function (ev) {
      if ((ev.key === ' ' || ev.key === 'Enter') && ev.target === document.body) { ev.preventDefault(); zikirArtir(); }
    };
    document.addEventListener('keydown', tus);
    A.temizle.push(function () { document.removeEventListener('keydown', tus); });
  }
  E.zSec = function (el) { var i = +el.getAttribute('data-i'), z = A.D.zikir; if (z.secili !== i) { z.secili = i; z.sayi = 0; if (ZIKIR[i][3] !== undefined) z.hedef = ZIKIR[i][3]; A.kaydet(); } A.yenile(); };
  E.zHedef = function (el) { A.D.zikir.hedef = +el.getAttribute('data-v'); A.kaydet(); A.yenile(); };
  E.zGeri = function () { var z = A.D.zikir, g = A.gun(); if (z.sayi > 0) { z.sayi--; z.toplam = Math.max(0, z.toplam - 1); z.gunluk[g] = Math.max(0, (z.gunluk[g] || 0) - 1); A.kaydet(); A.yenile(); } };
  /* iki dokunuşlu onay: her eylemin kendi onayı var (biri ötekini onaylamaz); 3 sn içinde ikinci dokunuş gerekir */
  var onay = {};
  A.onayli = function (el, k, metin) {
    if (onay[k] && Date.now() - onay[k].t <= 3000 && onay[k].el === el) { onay[k] = null; return true; }
    for (var x in onay) if (onay[x] && onay[x].el && onay[x].el.isConnected) onay[x].el.innerHTML = onay[x].eski;
    onay = {};
    var eski = el.innerHTML;
    onay[k] = { t: Date.now(), el: el, eski: eski };
    el.textContent = metin || 'Emin misin? Tekrar dokun';
    setTimeout(function () { if (onay[k] && onay[k].el === el) { onay[k] = null; if (el.isConnected) el.innerHTML = eski; } }, 3000);
    return false;
  };
  E.zSifir = function (el) {
    if (!A.onayli(el, 'zSifir', 'Emin misin?')) return;
    A.D.zikir.sayi = 0; A.kaydet(); A.yenile();
  };

  function tesbihatEkran() {
    if (!A.namazHazir) return { t: 'Namaz tesbihatı', h: zikirSekme('tesbihat') + '<div class="bos">Yükleniyor…</div>', sonra: function () { A.namazSureleri().then(function () { A.yenile(); }); } };
    var T = IL.tesbihat, ad = T.adimlar, i = Math.min(tesb.i, ad.length - 1), st = ad[i];
    var h = zikirSekme('tesbihat');
    h += '<div class="kart"><div class="adim-ust"><span>Adım ' + (i + 1) + ' / ' + ad.length + '</span><span>' + (st.adet > 1 ? tesb.n + ' / ' + st.adet : '') + '</span></div>' +
      '<div class="ilerleme"><i style="width:' + ((i + (st.adet > 1 ? tesb.n / st.adet : 0)) / ad.length * 100) + '%"></i></div>' +
      '<div class="adim-ad">' + e(st.ad) + '</div>' + (st.not ? '<div class="alt-yazi">' + e(st.not) + '</div>' : '');
    st.okunur.forEach(function (id) {
      var m = A.metinCoz(id); if (!m) return;
      h += A.metinBlok(m, A.metinSesVar(id) ? A.oynBtn('calMetin', ' data-id="' + id + '"', m.ad) : '');
    });
    if (!st.okunur.length) h += '<div class="okunur alt-yazi">Varsa son sünnet kılınır, sonra devam edilir.</div>';
    h += '</div>';
    if (st.adet > 1) {
      h += '<button class="zikir-alan" id="tAlan" style="min-height:200px" aria-label="Say"><span class="halka" style="width:150px">' + halka(tesb.n / st.adet) +
        '<span class="ic"><span class="sayi" style="font-size:48px" id="tSayi">' + tesb.n + '</span><span class="hedef">/ ' + st.adet + '</span></span></span><span class="ipucu">Dokun</span></button>';
    }
    h += '<div class="adim-dug"><button class="btn" data-act="tGeri"' + (i === 0 ? ' disabled' : '') + '>' + ik('geri', 'k') + 'Önceki</button>' +
      (i < ad.length - 1 ? '<button class="btn ana" data-act="tIleri">Sonraki' + ik('sag', 'k') + '</button>' : '<button class="btn ana" data-act="tBitir">' + ik('tik', 'k') + 'Bitti</button>') + '</div>';
    h += '<p class="kucuk" style="margin-top:14px">' + e(T.not) + '</p>';
    return { t: 'Namaz tesbihatı', h: h, sonra: function () {
      var al = A.$('#tAlan'); if (!al) return;
      al.addEventListener('pointerdown', function () { tesbArtir(); });
      al.addEventListener('click', function (ev) { if (ev.detail === 0) tesbArtir(); });
    } };
  }
  function tesbArtir() {
    var st = IL.tesbihat.adimlar[tesb.i];
    // hedefe ulaşıldıktan sonra gelen hızlı dokunuşlar sayılmaz ve bir adım atlatmaz
    if (!st || !(st.adet > 1) || tesb.gecis || tesb.n >= st.adet) return;
    tesb.n++; A.titre(tesb.n >= st.adet ? [40, 60, 40] : 9);
    var z = A.D.zikir, g = A.gun(); z.toplam++; z.gunluk[g] = (z.gunluk[g] || 0) + 1; A.kaydet();
    if (tesb.n >= st.adet) {
      tesb.gecis = true;
      var i0 = tesb.i;
      setTimeout(function () { tesb.gecis = false; if (tesb.i === i0 && A.$('#tAlan')) E.tIleri(); }, 350);
    }
    var s = A.$('#tSayi'); if (s) s.textContent = tesb.n;
    var c = 2 * Math.PI * 46, y = A.$('#halkaY'); if (y) y.setAttribute('stroke-dashoffset', (c * (1 - tesb.n / st.adet)).toFixed(2));
  }
  E.tIleri = function () { tesb.gecis = false; if (tesb.i < IL.tesbihat.adimlar.length - 1) { tesb.i++; tesb.n = 0; A.yenile(); } };
  E.tGeri = function () { tesb.gecis = false; if (tesb.i > 0) { tesb.i--; tesb.n = 0; A.yenile(); } };
  E.tBitir = function () { tesb.gecis = false; tesb.i = 0; tesb.n = 0; A.toast('Allah kabul etsin', 1800); A.yenile(); };

  var esmaAra = '';
  function esmaListe() {
    var q = A.norm(esmaAra);
    return S.esma.map(function (x, i) { return [x, i]; }).filter(function (y) { return !q || A.norm(y[0][1] + ' ' + y[0][2]).indexOf(q) >= 0; }).map(function (y) {
      var x = y[0], i = y[1];
      return '<button data-act="esmaAc" data-i="' + i + '"><div class="e-no">' + (i === 0 ? '' : i) + '</div><div class="e-ar" lang="ar">' + e(x[0]) + '</div><div class="e-ad">' + e(x[1]) + '</div></button>';
    }).join('');
  }
  function esmaEkran() {
    var h = zikirSekme('esma');
    h += '<div class="ara-kutu">' + ik('ara', 'k') + '<input class="giris" id="esmaAra" type="search" placeholder="İsim veya anlam ara" value="' + e(esmaAra) + '" aria-label="Esmâ ara" autocomplete="off"></div>';
    h += '<div class="esma" id="esmaL">' + esmaListe() + '</div>';
    h += '<p class="kucuk" style="margin-top:12px">“Allah” ism-i zâttır; burada ayrıca, numarasız gösterilir. Altındaki 99 isim yaygın Türkçe listedir (El-Ehad dahil). İsimlerin sayımı ve sırası rivayetlere göre küçük farklar gösterir.</p>';
    return { t: 'Esmâü’l-Hüsnâ', h: h, sonra: function () { var i = A.$('#esmaAra'); i.addEventListener('input', function () { esmaAra = i.value; A.$('#esmaL').innerHTML = esmaListe(); }); } };
  }
  // nida (Yâ …): tamlama hâlindeki isimlerde Arapça çekim değişir
  var NIDA = { 'Mâlikü’l-Mülk': 'Mâlike’l-Mülk', 'Zü’l-Celâli ve’l-İkrâm': 'Ze’l-Celâli ve’l-İkrâm' };
  A.esmaNida = function (ad) { return 'Yâ ' + (NIDA[ad] || ad.replace(/^(El|Er|Es|Eş|Et|Ez|Ed|En)-/, '')); };
  E.esmaAc = function (el) {
    var i = +el.getAttribute('data-i'), x = S.esma[i], n = A.D.esma[i] || 0;
    A.panel(x[1], '<div style="text-align:center"><div class="ar" lang="ar" style="text-align:center;font-size:54px;line-height:1.8;color:var(--altin2)">' + e(x[0]) + '</div>' +
      '<div class="an esma-an" style="font-size:18px;margin:4px 0 16px">' + e(x[2]) + '</div>' +
      '<button class="zikir-alan" id="esmaSay" style="min-height:170px" aria-label="Zikret: ' + e(x[1]) + '"><span class="sayi" style="font:200 56px var(--sans)" id="esmaN">' + n + '</span><span class="hedef" style="color:var(--sis)">' + e(A.esmaNida(x[1])) + '</span><span class="ipucu">Dokun</span></button>' +
      '<div class="satir" style="justify-content:space-between"><button class="btn kk" data-act="esmaYon" data-i="' + (i - 1) + '"' + (i === 0 ? ' disabled' : '') + '>' + ik('geri', 'k') + 'Önceki</button>' +
      '<button class="btn kk" data-act="esmaYon" data-i="' + (i + 1) + '"' + (i === S.esma.length - 1 ? ' disabled' : '') + '>Sonraki' + ik('sag', 'k') + '</button></div></div>');
    var b = A.$('#esmaSay');
    var art = function () { A.D.esma[i] = (A.D.esma[i] || 0) + 1; A.$('#esmaN').textContent = A.D.esma[i]; A.titre(9); A.kaydet(); };
    b.addEventListener('pointerdown', art);
    b.addEventListener('click', function (ev) { if (ev.detail === 0) art(); });
  };
  E.esmaYon = function (el) { E.esmaAc(el); };

  /* =====================================================================
     DUALAR
     ===================================================================== */
  var duaGrup = 'Tümü';
  V.dualar = function () {
    var gr = ['Tümü', 'Favoriler'];
    S.dualar.forEach(function (d) { if (gr.indexOf(d.grup) < 0) gr.push(d.grup); });
    var l = S.dualar.filter(function (d) { return duaGrup === 'Tümü' || (duaGrup === 'Favoriler' ? A.D.fav.indexOf(d.ad) >= 0 : d.grup === duaGrup); });
    var h = '<div class="kaydir">' + gr.map(function (g) { return '<button class="cip' + (g === duaGrup ? ' secili' : '') + '" data-act="duaGrup" data-v="' + e(g) + '">' + (g === 'Favoriler' ? ik('yildiz', 'k') : '') + e(g) + '</button>'; }).join('') + '</div>';
    h += l.length ? l.map(duaKart).join('') : '<div class="bos">Henüz favori yok. Dualardaki yıldıza dokun.</div>';
    h += '<div class="bas">Namaz duaları</div><div class="liste">' + ['subhaneke', 'ettehiyyatu', 'salli', 'barik', 'rabbenaAtina', 'rabbenagfirli', 'kunut1', 'kunut2', 'amentu', 'kelimeiSehadet'].map(function (id) {
      var m = MET[id]; if (!m) return '';
      return '<button data-act="metinAc" data-id="' + id + '"><span class="ic"><span class="b1">' + e(m.ad) + '</span><span class="b2">' + e(m.oku || '') + '</span></span>' + ik('sag', 'k') + '</button>';
    }).join('') + '</div>';
    return { t: 'Dualar', h: h };
  };
  E.duaGrup = function (el) { duaGrup = el.getAttribute('data-v'); A.yenile(); };
  E.metinAc = function (el) {
    var id = el.getAttribute('data-id'), m = A.metinCoz(id);
    A.panel(m.ad, A.metinBlok(m, A.metinSesVar(id) ? A.oynBtn('calMetin', ' data-id="' + id + '"', m.ad) : ''));
  };

  /* =====================================================================
     KALBİM
     ===================================================================== */
  // SECME kimliklerini kartlara çevirir: art arda ayetler (ör. Talâk 2–3) tek kartta; ortak meal bir kez ve hangi ayetlerin meali olduğu yazılı
  A.ayetKartlari = function (kimlikler) {
    var grup = [], out = [];
    kimlikler.forEach(function (k) {
      if (!SECME[k]) return;
      var s = +k.slice(0, 3), a = +k.slice(3), son = grup[grup.length - 1];
      if (son && son.s === s && son.b + 1 === a) son.b = a; else grup.push({ s: s, a: a, b: a });
    });
    grup.forEach(function (gr) {
      var ad = A.S(gr.s)[2], ref = ad + ' ' + (gr.a === gr.b ? gr.a : gr.a + '–' + gr.b), ar = [], an = [], notlar = [];
      for (var a = gr.a; a <= gr.b; a++) {
        var v = SECME[A.kod(gr.s, a)]; if (!v) continue;
        ar.push(v[0] + (gr.a === gr.b ? '' : ' ۝' + arRakam(a)));
        if (an[an.length - 1] !== v[2]) an.push(v[2]);
        var mg = A.mealGrup(gr.s, a);
        if (mg && (mg[0] < gr.a || mg[1] > gr.b) && notlar.indexOf(mg) < 0) notlar.push(mg);
      }
      out.push('<div class="kart"><div class="satir ara"><a class="ref dok" href="#/kuran/' + gr.s + '/' + gr.a + '">' + e(ref) + ' ›</a>' +
        A.oynBtn('calAyetler', ' data-s="' + gr.s + '" data-a="' + gr.a + '" data-b="' + gr.b + '"', ref) + '</div>' +
        '<div class="ar" lang="ar">' + e(ar.join(' ')) + '</div><div class="an" style="margin-top:4px">' + e(an.join(' ')) + '</div>' +
        notlar.map(function (mg) { return '<div class="kucuk" style="margin-top:6px">Meal, ' + e(ad) + ' ' + mg[0] + '–' + mg[1] + '. ayetlerin ortak mealidir; ' + (gr.a === gr.b ? 'bu ayetin' : 'bu ayetlerin') + ' anlamı metnin içindedir. <a class="dok" href="#/kuran/' + gr.s + '/' + mg[0] + '">Tamamını oku ›</a></div>'; }).join('') + '</div>');
    });
    return out;
  };
  V.kalbim = function (p) {
    if (p[0] !== undefined && p[0] !== '') return halDetay(+p[0]);
    var h = '<p class="alt-yazi" style="margin:0 0 12px">Şu an nasılsın?</p><div class="haller">' + S.haller.map(function (x, i) {
      return '<a href="#/kalbim/' + i + '" style="--r:' + e(x.renk) + '"><i></i>' + e(x.ad) + '</a>';
    }).join('') + '</div>';
    return { t: 'Kalbim', h: h };
  };
  function halDetay(i) {
    var x = S.haller[i]; if (!x) return V.kalbim([]);
    var h = '<div class="kart" style="border-color:' + e(x.renk) + '"><div class="soz">' + e(x.soz) + '</div>' +
      '<button class="btn ana blok" data-act="calKodlar" data-k="' + x.ayet.join(',') + '" data-t="' + e(x.ad) + '">' + ik('oynat', 'k') + 'Ayetleri dinle</button></div>';
    h += '<div class="bas">Ayetler</div>';
    A.ayetKartlari(x.ayet).forEach(function (kk) { h += kk; });
    if (x.sure.length) {
      h += '<div class="bas">Sureler</div><div class="liste">' + x.sure.map(function (s) {
        var r = A.S(s);
        return '<div><span class="no">' + s + '</span><span class="ic"><span class="b1">' + e(r[2]) + '</span><span class="b2">' + e(r[3]) + ' · ' + r[6] + ' ayet</span></span>' +
          '<a class="ib" href="#/kuran/' + s + '" aria-label="' + e(r[2]) + ' oku">' + ik('kuran', 'k') + '</a>' + A.oynBtn('calSure', ' data-s="' + s + '" data-m="tam"', r[2]) + '</div>';
      }).join('') + '</div>';
    }
    var dl = S.dualar.filter(function (d) { return d.grup === x.dua; });
    if (dl.length) h += '<div class="bas">Dua</div>' + dl.map(duaKart).join('');
    return { t: x.ad, geri: '#/kalbim', h: h };
  }

  /* =====================================================================
     İLMİHAL
     ===================================================================== */
  function liste(l, sirali) { return '<' + (sirali ? 'ol' : 'ul') + ' class="madde">' + l.map(function (x) { return '<li>' + (typeof x === 'string' ? e(x) : e(x.ad) + (x.kisa ? '<small>' + e(x.kisa) + '</small>' : '')) + '</li>'; }).join('') + '</' + (sirali ? 'ol' : 'ul') + '>'; }
  function akor(id, baslik, alt, ic, acik) {
    return '<details class="akor" id="' + id + '"' + (acik ? ' open' : '') + '><summary><span>' + e(baslik) + (alt ? '<br><small>' + e(alt) + '</small>' : '') + '</span><span class="ok-i">' + ik('sag', 'k') + '</span></summary><div class="ic">' + ic + '</div></details>';
  }
  function metinIc(id) { var m = A.metinCoz(id); return m ? A.metinBlok(m, A.metinSesVar(id) ? A.oynBtn('calMetin', ' data-id="' + id + '"', m.ad) : '') : ''; }
  A.ilmihalNamaz = function (acik) {
    var N = IL.namaz;
    return akor('namaz-farz', 'Namazın farzları', '6 dışındaki, 6 içindeki', '<div class="alt-bas">Dışındakiler (şartlar)</div>' + liste(N.farzlari.disindakiler, true) + '<div class="alt-bas">İçindekiler (rükünler)</div>' + liste(N.farzlari.icindekiler, true), acik) +
      akor('namaz-vacip', 'Namazın vacipleri', N.vacipleri.length + ' madde', liste(N.vacipleri, true) + '<p class="kucuk">' + e(N.vacipNot) + '</p>') +
      akor('namaz-sunnet', 'Namazın sünnetleri', N.sunnetleri.length + ' madde', liste(N.sunnetleri, true)) +
      akor('namaz-mekruh', 'Namazın mekruhları', N.mekruhlari.length + ' madde', liste(N.mekruhlari, true)) +
      akor('namaz-boz', 'Namazı bozan şeyler', N.bozanlar.length + ' madde', liste(N.bozanlar, true)) +
      akor('namaz-adab', 'Namazın adabı', '', liste(IL.adab, false));
  };
  V.ilmihal = function () {
    var f32 = IL.farzlar32.gruplar.map(function (g) { return '<div class="alt-bas">' + e(g.ad) + ' · ' + g.adet + '</div>' + liste(g.liste, true); }).join('') + '<p class="kucuk">' + e(IL.farzlar32.not) + '</p>';
    var h = '<div class="bas" style="margin-top:4px">İman ve İslam</div>' +
      akor('iman', IL.iman.baslik, '6 şart · Âmentü', liste(IL.iman.sartlar, true) + metinIc('amentu'), true) +
      akor('islam', IL.islam.baslik, '5 şart · Kelime-i tevhid ve şehadet', liste(IL.islam.sartlar, true) + metinIc('kelimeiTevhid') + metinIc('kelimeiSehadet')) +
      akor('f32', '32 Farz', '6 + 5 + 12 + 4 + 3 + 2', f32) +
      akor('f54', '54 Farz', 'Geleneksel derleme', liste(IL.farzlar54.liste, true) + '<p class="kucuk">' + e(IL.farzlar54.not) + '</p>');
    h += '<div class="bas">Temizlik</div>' +
      akor('abdest', 'Abdest', 'Farz, sünnet, adap, bozanlar', '<div class="alt-bas">Farzları</div>' + liste(IL.abdest.farzlari, true) + '<div class="alt-bas">Sünnetleri</div>' + liste(IL.abdest.sunnetleri, true) +
        '<div class="alt-bas">Adabı</div>' + liste(IL.abdest.adabi, false) + '<div class="alt-bas">Bozan şeyler</div>' + liste(IL.abdest.bozanlar, true) + '<a class="btn blok" style="margin-top:12px" href="#/namaz/abdest">Adım adım abdest ›</a>') +
      akor('gusul', 'Gusül', 'Farzları ve alınışı', '<div class="alt-bas">Farzları</div>' + liste(IL.gusul.farzlari, true) + '<a class="btn blok" style="margin-top:12px" href="#/namaz/abdest/gusul">Adım adım gusül ›</a>') +
      akor('teyemmum', 'Teyemmüm', 'Ne zaman, farzları', '<p class="an">' + e(IL.teyemmum.ne_zaman) + '</p><div class="alt-bas">Farzları</div>' + liste(IL.teyemmum.farzlari, true) + '<a class="btn blok" style="margin-top:12px" href="#/namaz/abdest/teyemmum">Adım adım teyemmüm ›</a>');
    h += '<div class="bas">Namaz</div>' + A.ilmihalNamaz(false) +
      '<a class="kart ince satir" href="#/namaz/rekat" style="gap:12px">' + ik('liste') + '<span style="flex:1">Vakitlerin rekâtları</span>' + ik('sag', 'k') + '</a>' +
      '<a class="kart ince satir" href="#/namaz/hoca" style="gap:12px">' + ik('namaz') + '<span style="flex:1">Namaz hocası · özel namazlar</span>' + ik('sag', 'k') + '</a>';
    h += '<p class="kucuk">Kaynak: ' + e(IL.kaynak) + '</p>';
    return { t: 'İlmihal', h: h };
  };

  /* =====================================================================
     AYARLAR
     ===================================================================== */
  V.ayarlar = function () {
    var a = A.D.ayar, s = A.sehir();
    var anah = function (k, ad, alt) { return '<div class="ayar"><span class="ic">' + ad + (alt ? '<small>' + alt + '</small>' : '') + '</span><button class="anahtar" role="switch" aria-checked="' + !!a[k] + '" data-act="ayarAc" data-k="' + k + '" aria-label="' + ad + '"></button></div>'; };
    var h = '<div class="kart"><h2>Görünüm</h2>' +
      '<div class="ayar"><span class="ic">Tema</span><div class="bolum" role="group" aria-label="Tema">' + [['turkuaz', 'Turkuaz'], ['gece', 'Gece'], ['gunduz', 'Gündüz'], ['oto', 'Oto']].map(function (x) {
        return '<button data-act="tema" data-v="' + x[0] + '" class="' + (a.tema === x[0] ? 'secili' : '') + '">' + x[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="ayar"><span class="ic">Yazı boyutu<small id="olDeg">%' + Math.round((a.olcek || 1) * 100) + '</small></span></div><input type="range" id="olcek" min="0.85" max="1.35" step="0.05" value="' + (a.olcek || 1) + '" aria-label="Yazı boyutu">' +
      '<div class="ayar"><span class="ic">Arapça boyutu<small id="arDeg">' + (a.arBoy || 'otomatik') + (a.arBoy ? ' px' : '') + '</small></span></div><input type="range" id="arBoy" min="22" max="52" step="1" value="' + (a.arBoy || 30) + '" aria-label="Arapça boyutu">' +
      '<div class="ar" lang="ar" style="text-align:center;margin:6px 0">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>' +
      anah('arap', 'Kur’an’da Arapça') + anah('oku', 'Okunuş göster') + anah('meal', 'Meal göster') + '</div>';
    h += '<div class="kart"><h2>Namaz</h2>' +
      '<div class="ayar"><span class="ic">Şehir<small>' + e(A.sehirAd(s)) + '</small></span><button class="btn kk" data-act="sehirSec">' + (s ? 'Değiştir' : 'Seç') + '</button></div>' +
      '<div class="ayar"><span class="ic">Namaz hocası<small>Kadın/erkek farkları</small></span><div class="bolum" role="group" aria-label="Cinsiyet"><button data-act="cins" data-v="e" class="' + (a.cinsiyet !== 'k' ? 'secili' : '') + '">Erkek</button><button data-act="cins" data-v="k" class="' + (a.cinsiyet === 'k' ? 'secili' : '') + '">Kadın</button></div></div>' +
      '<div class="ayar"><span class="ic">Hesap yöntemi<small>' + e(A.yontemAd()) + (a.asrHanefi ? ' · Hanefi ikindi' : '') + '</small></span><button class="btn kk" data-act="yontemSec">Değiştir</button></div>' +
      '<p class="kucuk" style="margin:8px 0 0">Vakitler cihazda hesaplanır; internet gerekmez.</p></div>';
    h += '<div class="kart"><h2>Ses</h2>';
    if (A.yerel) h += '<p class="alt-yazi" style="margin:0">Tüm tilavetler bu cihazda. İnternet gerekmez.</p>';
    else if (!('caches' in window)) h += '<p class="alt-yazi" style="margin:0">Bu tarayıcı çevrimdışı ses kaydını desteklemiyor.</p>';
    else {
      h += '<div class="ayar"><span class="ic">Çevrimdışı hazırlık<small id="cevrimdisi">denetleniyor…</small></span></div>' +
        '<div class="ayar"><span class="ic">Kullanılan alan<small id="alan">hesaplanıyor…</small></span></div>' +
        '<p class="kucuk" style="margin:8px 0 0">İnternetsiz dinlemek için aşağıdakilerden birini indir. Önerilen: önce <b>Tüm sureler</b> (sure sayfasında “Sure tamamını dinle” internetsiz çalışır). Ayet ayet dinlemek için ayrıca <b>Tüm ayetler</b>. Wi-Fi kullan; indirme sürerken uygulamayı açık tut, ekran kilitlenirse indirme durur. Kaldığı yerden sürer: aynı düğmeye yeniden bas.</p>' +
        '<div class="ayar"><span class="ic">Cüz 30 + namaz sureleri<small data-paket="amme">yaklaşık 165 MB · denetleniyor…</small></span><button class="btn kk" data-act="topluIndir" data-v="amme" data-pdug="amme">İndir</button></div>' +
        '<div class="ayar"><span class="ic">Tüm sureler (tam)<small data-paket="sure">114 dosya · yaklaşık 1,7 GB · denetleniyor…</small></span><button class="btn kk" data-act="topluIndir" data-v="sure" data-pdug="sure">İndir</button></div>' +
        '<div class="ayar"><span class="ic">Tüm ayetler (ayet ayet)<small data-paket="ayet">6236 dosya · yaklaşık 1,7 GB · denetleniyor…</small></span><button class="btn kk" data-act="topluIndir" data-v="ayet" data-pdug="ayet">İndir</button></div>' +
        '<div data-indir-kutu class="' + (A.indirmeDurum() ? '' : 'gizli') + '" style="margin-top:10px"><div class="satir ara kucuk"><span data-indir-yazi></span><button class="btn kk" data-act="indirDur">Durdur</button></div><div class="ilerleme" style="margin-top:6px"><i data-indir-cubuk></i></div></div>' +
        '<p class="kucuk" id="indirSonuc" style="margin:6px 0 0"></p>' +
        '<div class="ayar"><span class="ic">İndirilen sesleri sil<small>Kur’an metni ve dua sesleri silinmez</small></span><button class="btn kk" data-act="sesSil">' + ik('cop', 'k') + 'Sil</button></div>';
    }
    h += '</div>';
    h += '<div class="kart"><h2>Verilerim</h2><p class="alt-yazi" style="margin:0 0 10px">Namaz takibi, zikir, işaretler ve ayarlar yalnızca bu cihazda tutulur; hiçbir yere gönderilmez.</p>' +
      '<div class="sar"><button class="btn" data-act="disa">' + ik('indir', 'k') + 'Dışa aktar</button><label class="btn" style="cursor:pointer">' + ik('yukari', 'k') + 'İçe aktar<input type="file" id="iceDosya" accept="application/json,.json" class="sr"></label>' +
      '<button class="btn" data-act="hepsiniSil" style="color:var(--kirmizi)">' + ik('cop', 'k') + 'Sıfırla</button></div></div>';
    h += '<p class="kucuk" style="text-align:center;margin:20px 0 6px">Sığınak · ücretsiz, reklamsız, hesapsız · takip ve reklam yok</p>' +
      '<p class="kucuk" style="text-align:center;margin:0 0 6px;color:var(--tur)">🌷 Türkiye’den sevgiyle</p>' +
      '<p class="kucuk" style="text-align:center;margin:0 0 6px">Hazırlayan: Hamza Dündar</p>' +
      '<p class="kucuk kunye">Arapça metin: Tanzil Projesi (<a href="https://tanzil.net" target="_blank" rel="noopener noreferrer">tanzil.net</a>), Uthmani · ' +
      'Meal: Diyanet İşleri Başkanlığı meali (Tanzil üzerinden) · Okunuş: Tanzil · ' +
      'Tilavet: Mişari Raşid el-Afâsî (everyayah.com, mp3quran.net) · ' +
      'Dua kayıtları: Hısnü’l-Müslim, okuyan Hamad ed-Düreyhim (hisnmuslim.com, islamhouse.com) · ' +
      'Vakit yöntemi ve ilmihal: Diyanet İşleri Başkanlığı · Manyetik sapma: NOAA/BGS WMM2025 · Yazı: Amiri Quran (SIL OFL 1.1)</p>' +
      '<p class="kucuk kunye">Diğer dillerdeki mealler: Tanzil.net (tanzil.net/trans). Her mealin mütercimi, meal seçiminde ve sure başında yazılıdır.</p>';
    return { t: 'Ayarlar', h: h, sonra: function () {
      boyutBagla();
      var f = A.$('#iceDosya');
      if (f) f.addEventListener('change', function () {
        var d = f.files && f.files[0]; if (!d) return;
        if (d.size > 2000000) { A.toast('Bu dosya Sığınak yedeği değil.'); f.value = ''; return; }   // dev dosyayla sayfayı kilitleme
        var r = new FileReader();
        r.onload = function () { try { A.iceAktar(r.result); A.temaUygula(); A.toast('Veriler geri yüklendi'); A.yenile(); } catch (err) { A.toast(err && err.name === 'SyntaxError' ? 'Dosya okunamadı: geçerli bir yedek değil.' : (err.message || 'Dosya okunamadı')); } };
        r.readAsText(d);
      });
      alanGoster();
      cevrimdisiGoster();
      paketGoster();
    } };
  };
  // service worker'a sor: uygulama dosyalarının kaçı cihaza indi
  function cevrimdisiGoster() {
    var el = A.$('#cevrimdisi'); if (!el) return;
    if (!('serviceWorker' in navigator) || !navigator.serviceWorker.controller) { el.textContent = 'İlk açılış; sayfayı bir kez yeniden açınca hazırlanır.'; return; }
    var k = new MessageChannel(), bitti = false;
    k.port1.onmessage = function (ev) {
      bitti = true; var d = ev.data || {}, x = A.$('#cevrimdisi'); if (!x) return;
      x.textContent = d.hazir >= d.toplam ? 'Hazır: Kur’an metni, meal arama ve dua sesleri internetsiz açılır.' : 'İndiriliyor: ' + d.hazir + ' / ' + d.toplam + ' dosya (uygulama açıkken sürer)';
      if (d.hazir < d.toplam) setTimeout(cevrimdisiGoster, 3000);
    };
    try { navigator.serviceWorker.controller.postMessage({ tip: 'durum' }, [k.port2]); } catch (err) { el.textContent = 'bilinmiyor'; }
    setTimeout(function () { if (!bitti) { var x = A.$('#cevrimdisi'); if (x) x.textContent = 'bilinmiyor'; } }, 4000);
  }
  function alanGoster() {
    var el = A.$('#alan'); if (!el) return;
    if (navigator.storage && navigator.storage.estimate) navigator.storage.estimate().then(function (x) {
      var mb = function (b) { return b > 1e9 ? (b / 1e9).toFixed(2).replace('.', ',') + ' GB' : Math.round(b / 1e6) + ' MB'; };
      el.textContent = mb(x.usage || 0) + (x.quota ? ' / ' + mb(x.quota) : '');
    }); else el.textContent = 'bilinmiyor';
  }
  E.ayarAc = function (el) { var k = el.getAttribute('data-k'); A.D.ayar[k] = !A.D.ayar[k]; if (!A.D.ayar.arap && !A.D.ayar.oku && !A.D.ayar.meal) A.D.ayar.meal = true; A.kaydet(); A.yenile(); };
  E.tema = function (el) { A.D.ayar.tema = el.getAttribute('data-v'); A.kaydet(); A.temaUygula(); A.yenile(); };
  E.cins = function (el) { A.D.ayar.cinsiyet = el.getAttribute('data-v'); A.kaydet(); A.yenile(); };
  E.disa = function () {
    var b = new Blob([A.disaAktar()], { type: 'application/json' }), u = URL.createObjectURL(b), x = document.createElement('a');
    x.href = u; x.download = 'siginak-yedek-' + A.gun() + '.json'; document.body.appendChild(x); x.click();
    setTimeout(function () { URL.revokeObjectURL(u); x.remove(); }, 1000);
  };
  // Sıfırla: ayrı onay paneli (başka bir düğmenin onayı bunu tetiklemez); önce yedek önerilir
  E.hepsiniSil = function () {
    A.panel('Tüm verileri sil', '<p class="an" style="margin:0 0 10px">Bu cihazdaki <b>namaz takibi, kaza borcu, zikir sayıları, işaretler, favoriler, şehir ve ayarlar</b> silinir. Geri alınamaz.</p>' +
      '<p class="alt-yazi" style="margin:0 0 14px">Önce “Dışa aktar” ile yedek almanı öneririz.</p>' +
      '<div class="sar"><button class="btn" data-act="disa">' + ik('indir', 'k') + 'Önce dışa aktar</button><button class="btn" data-act="panelKapat">Vazgeç</button></div>' +
      '<button class="btn blok" data-act="hepsiniSilOnay" style="margin-top:14px;color:var(--kirmizi);border-color:var(--kirmizi)">' + ik('cop', 'k') + 'Evet, hepsini sil</button>');
  };
  E.hepsiniSilOnay = function (el) {
    if (!A.onayli(el, 'hepsiniSil', 'Son kez: silmek için tekrar dokun')) return;
    A.panelKapat(true); A.sifirla(); A.temaUygula(); A.toast('Sıfırlandı'); A.yenile();
  };
  // her paket için cihazdaki dosya sayısı; düğme yazısı buna göre (İndir / Devam et / Tamam)
  function paketGoster() {
    if (!A.$('[data-paket]')) return;
    if (!indirme) varSet = null;
    var yarim = null; try { yarim = localStorage.getItem(YARIM); } catch (err) {}
    Object.keys(PAKET).forEach(function (k) {
      var l = PAKET[k].liste();
      A.sesSay(l).then(function (n) {
        var s = A.$('[data-paket="' + k + '"]'), b = A.$('[data-pdug="' + k + '"]'); if (!s || !b) return;
        var boy = k === 'amme' ? 'yaklaşık 165 MB' : 'yaklaşık 1,7 GB';
        if (n >= l.length) { s.textContent = 'Tamamı cihazda (' + l.length + ' dosya) · internetsiz çalışır'; b.innerHTML = ik('tik', 'k') + 'Tamam'; return; }
        s.textContent = (n ? n + ' / ' + l.length + ' dosya cihazda · ' : l.length + ' dosya · ') + boy;
        b.textContent = n || yarim === k ? 'Devam et' : 'İndir';
      });
    });
  }
  E.topluIndir = function (el) {
    var v = el.getAttribute('data-v'), p = PAKET[v]; if (!p) return;
    if (A.indirmeDurum()) { A.toast('Önce süren indirme bitsin (' + A.indirmeDurum().ad + ').', 3000); return; }
    var l = p.liste(), sonuc = A.$('#indirSonuc'); if (sonuc) sonuc.textContent = '';
    A.sesSay(l).then(function (n) {
      if (n >= l.length) { A.toast('Bu paket zaten cihazda.'); return; }
      var al = setInterval(alanGoster, 5000);
      A.indir(l, p.ad, v).then(function (r) {
        clearInterval(al); alanGoster(); paketGoster();
        if (!r) return;
        var m = r.tamam ? (r.hata ? r.ad + ': ' + r.hata + ' dosya inmedi. İnternet varken “Devam et”e bas.' : r.ad + ' bitti (' + Math.max(1, Math.round(r.sure / 60000)) + ' dk). Artık internetsiz çalışır.') : r.ad + ' durduruldu. “Devam et” ile kaldığı yerden sürer.';
        var x = A.$('#indirSonuc'); if (x) x.textContent = m;
        A.toast(m, 3500);
      });
    });
  };
  E.indirDur = function () { A.indirIptal(); };
  E.sesSil = function (el) {
    if (!A.onayli(el, 'sesSil', 'Emin misin?')) return;
    if (A.indirmeDurum()) A.indirIptal();
    caches.delete(SES_ONBELLEK).then(function () { varSet = null; try { localStorage.removeItem(YARIM); } catch (err) {} A.toast('İndirilen sesler silindi'); A.yenile(); });
  };

  /* =====================================================================
     ARAMA
     ===================================================================== */
  var aramaQ = '';
  V.ara = function () {
    var h = '<div class="ara-kutu">' + ik('ara', 'k') + '<input class="giris" id="genelAra" type="search" placeholder="Sure, ayet (2:255), meal, dua, esmâ…" value="' + e(aramaQ) + '" aria-label="Ara" autocomplete="off" enterkeyhint="search"></div><div id="sonuc" class="sonuc"></div>';
    return { t: 'Ara', h: h, sonra: function () {
      var i = A.$('#genelAra'), z = null;
      i.focus();
      i.addEventListener('input', function () { aramaQ = i.value; clearTimeout(z); z = setTimeout(araCiz, 220); });
      araCiz();
    } };
  };
  var ONERI = ['Yâsîn', '2:255', 'Mülk', 'sabır', 'rahmet', 'tövbe', 'Rahmân', 'uyumadan', 'Kehf', 'şifa'];
  E.araOner = function (el) { var i = A.$('#genelAra'); if (!i) return; i.value = aramaQ = el.getAttribute('data-v'); araCiz(); };
  function isaretle(metin, q) {
    var n = A.normK(metin), i = n.indexOf(q);
    if (i < 0) return e(metin.length > 180 ? metin.slice(0, 180) + '…' : metin);
    var bas = Math.max(0, i - 60), son = Math.min(metin.length, i + q.length + 100);
    return (bas ? '…' : '') + e(metin.slice(bas, i)) + '<mark>' + e(metin.slice(i, i + q.length)) + '</mark>' + e(metin.slice(i + q.length, son)) + (son < metin.length ? '…' : '');
  }
  function araCiz() {
    var kutu = A.$('#sonuc'); if (!kutu) return;
    var ham = aramaQ.trim(), q = A.norm(ham);
    if (!q) { kutu.innerHTML = '<div class="grup-bas">Hızlı arama</div><div class="satir" style="flex-wrap:wrap;gap:8px">' + ONERI.map(function (o) { return '<button class="cip" data-act="araOner" data-v="' + e(o) + '">' + e(o) + '</button>'; }).join('') + '</div>'; return; }
    var h = '';
    var m = ham.match(/^\s*(\d{1,3})\s*[:.\s/]\s*(\d{1,3})\s*$/) || null;
    if (!m) { var mm = q.match(/^(.+?)\s+(\d{1,3})$/); if (mm) { var f = KURAN_IDX.filter(function (r) { return A.norm(r[2]) === mm[1] || A.norm(r[2]).indexOf(mm[1]) === 0; })[0]; if (f) m = [0, f[0], mm[2]]; } }
    if (m && +m[1] >= 1 && +m[1] <= 114) { var R = A.S(+m[1]), a = Math.min(+m[2], R[6]); h += '<div class="liste"><a href="#/kuran/' + R[0] + '/' + a + '">' + ik('kuran') + '<span class="ic"><span class="b1">' + e(R[2]) + ' ' + a + '</span><span class="b2">Ayete git</span></span></a></div>'; }
    var sl = KURAN_IDX.filter(function (r) { return String(r[0]) === q || A.norm(r[2] + ' ' + r[3]).indexOf(q) >= 0; }).slice(0, 8);
    if (sl.length) h += '<div class="grup-bas">Sureler</div><div class="liste">' + sl.map(sureSatir).join('') + '</div>';
    var dl = S.dualar.filter(function (d) { return A.norm(d.ad + ' ' + d.grup + ' ' + d.anlam + ' ' + d.oku).indexOf(q) >= 0; });
    if (dl.length) h += '<div class="grup-bas">Dualar</div>' + dl.slice(0, 6).map(duaKart).join('');
    var el = S.esma.map(function (x, i) { return [x, i]; }).filter(function (y) { return A.norm(y[0][1] + ' ' + y[0][2]).indexOf(q) >= 0; }).slice(0, 8);
    if (el.length) h += '<div class="grup-bas">Esmâü’l-Hüsnâ</div><div class="liste">' + el.map(function (y) { return '<button data-act="esmaAc" data-i="' + y[1] + '"><span class="ic"><span class="b1">' + e(y[0][1]) + '</span><span class="b2">' + e(y[0][2]) + '</span></span><span class="sag-ar">' + e(y[0][0]) + '</span></button>'; }).join('') + '</div>';
    h += '<div id="mealSonuc">' + (A.normK(ham).length >= 3 ? '<div class="bos">Mealde aranıyor…</div>' : '') + '</div>';
    kutu.innerHTML = h || '<div class="bos">Sonuç yok.</div>';
    var qk = A.normK(ham);
    if (qk.length >= 3) A.yukle('data/meal-ara.js').then(function () {
      if (A.normK(aramaQ.trim()) !== qk) return;
      var bul = [], top = 0, q = qk;
      if (!window.__MEAL_N) window.__MEAL_N = MEAL_ARA.map(function (s) { return s.map(A.normK); });
      // ortak meal grubu tek sonuç olarak gösterilir: [sure, ilk, son]
      for (var s = 0; s < 114; s++) for (var a = 0; a < MEAL_ARA[s].length; a++) {
        if (__MEAL_N[s][a].indexOf(q) < 0) continue;
        var g = A.mealGrup(s + 1, a + 1);
        if (g && g[0] !== a + 1) continue;
        top++; if (bul.length < 60) bul.push([s + 1, a + 1, g ? g[1] : a + 1]);
      }
      var x = A.$('#mealSonuc'); if (!x) return;
      x.innerHTML = bul.length ? '<div class="grup-bas">Mealde · ' + top + ' sonuç' + (top > 60 ? ' (ilk 60)' : '') + '</div><div class="liste">' + bul.map(function (p) {
        return '<a href="#/kuran/' + p[0] + '/' + p[1] + '"><span class="ic"><span class="b1" style="font-size:14px;color:var(--altin2)">' + e(A.S(p[0])[2]) + ' ' + p[1] + (p[2] > p[1] ? '–' + p[2] + ' (ortak meal)' : '') + '</span><span style="display:block;font-size:14.5px;line-height:1.5">' + isaretle(MEAL_ARA[p[0] - 1][p[1] - 1], q) + '</span></span></a>';
      }).join('') + '</div>' : (h ? '' : '<div class="bos">Sonuç yok.</div>');
    }).catch(function () { var x = A.$('#mealSonuc'); if (x) x.innerHTML = ''; });
  }
})();
