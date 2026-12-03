/* Sığınak · tek oynatıcı: ayet ayet, tam sure, dua, rutin. Tekrar, hız, uyku zamanlayıcı, Media Session.
   Yalnız gerçek kayıtlar çalınır (dinî metinlerde cihaz sesi/TTS kullanılmaz). */
(function () {
  'use strict';
  var A = window.A, e = A.e, ik = A.ik;
  var au = new Audio();
  au.preload = 'auto';
  var on = new Audio(); on.preload = 'auto';           // sıradakini önceden ısıt
  var P = A.P = {
    q: [], i: -1, calisiyor: false, ayar: {},
    tekrar: { tip: 'kapali', n: 3, a: 0, b: 0, s: 0 }, tekrarSay: 0,
    hiz: A.D.ayar.hiz || 1, uyku: null, hata: 0, au: au
  };
  var dinleyici = [];
  P.on = function (f) { dinleyici.push(f); };
  function yay(tur) { for (var k = 0; k < dinleyici.length; k++) try { dinleyici[k](tur); } catch (err) { if (window.console) console.error(err); } ciz(); if (tur !== 'zaman') panelGuncelle(); }
  P.su = function () { return P.q[P.i] || null; };

  /* ---------- kuyruk kurucular ---------- */
  A.ayetKuyruk = function (s, bas, son) {
    var S = A.S(s), q = [];
    son = son || S[6]; bas = bas || 1;
    if (bas === 1 && s !== 1 && s !== 9) q.push({ src: A.sesYolu('ayet', '001001'), ad: S[2] + ' Suresi', alt: 'Besmele', s: s, a: 0 });
    for (var a = bas; a <= son; a++) q.push({ src: A.sesYolu('ayet', A.kod(s, a)), ad: S[2] + ' Suresi', alt: 'Ayet ' + a + ' / ' + S[6], s: s, a: a });
    return q;
  };
  A.sureParca = function (s) { var S = A.S(s); return { src: A.sesYolu('sure', s), ad: S[2] + ' Suresi', alt: 'Tam sure · ' + S[6] + ' ayet', s: s, a: null, tam: true }; };

  /* ---------- çalma ---------- */
  P.cal = function (q, i, ayar) {
    if (!q || !q.length) return;
    P.q = q; P.ayar = ayar || {}; P.tekrarSay = 0; P.hata = 0;
    P.tekrar = { tip: 'kapali', n: P.tekrar.n || 3, a: 0, b: 0, s: 0 };   // yeni kuyrukta eski tekrar sürmesin
    P.git(i || 0);
  };
  P.git = function (i) {
    if (i < 0 || i >= P.q.length) return;
    P.i = i;
    var t = P.q[i];
    if (au.getAttribute('src') !== t.src) au.src = t.src; else au.currentTime = 0;
    au.playbackRate = P.hiz;
    var p = au.play();
    P.calisiyor = true;
    if (p && p.catch) p.catch(function (err) { if (err && err.name === 'NotAllowedError') { P.calisiyor = false; yay('durum'); } });
    var n = P.q[i + 1];
    if (n && n.src && !n.tam) { try { on.src = n.src; } catch (err) {} }
    if (t.s && t.a && P.ayar.tur === 'kuran') { A.D.son = { s: t.s, a: t.a, t: Date.now() }; A.kaydet(); }
    medya(t);
    yay('parca');
  };
  P.oynatDurdur = function () {
    var t = P.su(); if (!t) return;
    if (au.paused) { au.playbackRate = P.hiz; var p = au.play(); if (p && p.catch) p.catch(function () {}); P.calisiyor = true; }
    else { au.pause(); P.calisiyor = false; }
    yay('durum');
  };
  P.sonraki = function () { if (P.i + 1 < P.q.length) P.git(P.i + 1); else devamEt(true); };
  P.onceki = function () { if (!P.su()) return; if (au.currentTime > 3 && P.su().tam) { au.currentTime = 0; return; } if (P.i > 0) P.git(P.i - 1); else P.git(0); };
  P.dur = function () { au.pause(); P.calisiyor = false; P.q = []; P.i = -1; P.uyku = null; yay('dur'); A.panelKapat(true); };
  P.hizAyarla = function (x) { P.hiz = x; au.playbackRate = x; A.D.ayar.hiz = x; A.kaydet(); yay('ayar'); };
  P.uykuAyarla = function (dk) { P.uyku = dk === 'son' ? 'son' : (dk ? Date.now() + dk * 60000 : null); yay('ayar'); if (dk) A.toast(dk === 'son' ? 'Bu sure bitince duracak' : dk + ' dk sonra duracak'); };
  P.tekrarAyarla = function (tip, n, a, b, s) {
    P.tekrar = { tip: tip, n: n || P.tekrar.n || 3, a: a || 0, b: b || 0, s: s || 0 }; P.tekrarSay = 0; yay('ayar');
  };
  P.atla = function (sn) { if (isFinite(au.duration)) au.currentTime = Math.max(0, Math.min(au.duration - 0.5, au.currentTime + sn)); };

  function bitti() {
    var t = P.su(); if (!t) return;
    P.hata = 0;
    if (P.tekrar.tip === 'tek') {
      if (P.tekrar.n === 0 || P.tekrarSay < P.tekrar.n - 1) { P.tekrarSay++; P.git(P.i); return; }
    }
    P.tekrarSay = 0;
    if (P.tekrar.tip === 'aralik' && t.s === P.tekrar.s && t.a === P.tekrar.b) {
      for (var k = 0; k < P.q.length; k++) if (P.q[k].s === P.tekrar.s && P.q[k].a === P.tekrar.a) { P.git(k); return; }
    }
    var n = P.q[P.i + 1];
    if (P.uyku === 'son' && (!n || n.s !== t.s)) { P.uyku = null; durakla(); return; }
    if (n) { P.git(P.i + 1); return; }
    devamEt(false);
  }
  function devamEt(elle) {
    var t = P.su();
    var ek = P.ayar.devam && t ? P.ayar.devam(t) : null;
    if (ek && ek.length) { P.q = P.q.concat(ek); P.git(P.i + 1); return; }
    if (!elle) durakla();
  }
  function durakla() { au.pause(); P.calisiyor = false; yay('durum'); }

  au.addEventListener('ended', bitti);
  au.addEventListener('play', function () { if (!P.calisiyor) { P.calisiyor = true; yay('durum'); } });
  au.addEventListener('pause', function () { if (P.calisiyor && !au.ended) { P.calisiyor = false; yay('durum'); } });
  au.addEventListener('error', function () {
    if (!au.getAttribute('src') || !P.su()) return;
    P.hata++;
    var t0 = P.su();
    // ayet sesi açılmadı (internet yok/zayıf) ama tam sure cihazdaysa: tam sureye geç
    if (A.cevrimici && t0 && !t0.tam && t0.s && A.sureSesVar && 'caches' in window) {
      au.pause();
      Promise.all([A.sureSesVar(t0.s), caches.match(t0.src)]).then(function (r) {
        if (P.su() !== t0) return;
        if (r[0] && !r[1]) { A.toast('Ayet sesleri cihazda yok; tam sure çalınıyor.', 3000); P.cal([A.sureParca(t0.s)], 0, P.ayar); }
        else hataDevam();
      }, hataDevam);
      return;
    }
    hataDevam();
  });
  function hataDevam() {
    if (A.cevrimici && navigator.onLine === false) { A.toast('İnternet yok. Bu ses cihazda değil: Ayarlar › Ses’ten indir.', 3600); durakla(); return; }
    if (P.hata >= 3) { A.toast('Ses açılamadı. İnternet bağlantısını kontrol et.', 3200); durakla(); return; }
    // sıradaki parça varsa ona geç; yoksa sessizce durma, kullanıcıya söyle
    setTimeout(function () {
      if (P.i + 1 < P.q.length) P.git(P.i + 1);
      else { A.toast(A.cevrimici ? 'Ses açılamadı. İnternet bağlantısını kontrol et.' : 'Ses dosyası bulunamadı.', 3200); durakla(); }
    }, 700);
  }
  var sonZaman = 0;
  au.addEventListener('timeupdate', function () {
    if (typeof P.uyku === 'number' && Date.now() >= P.uyku) { P.uyku = null; durakla(); A.toast('Uyku zamanlayıcısı: durduruldu'); return; }
    var x = Date.now(); if (x - sonZaman < 400) return; sonZaman = x;
    yay('zaman');
    if ('mediaSession' in navigator && navigator.mediaSession.setPositionState && isFinite(au.duration) && au.duration > 0) {
      try { navigator.mediaSession.setPositionState({ duration: au.duration, playbackRate: au.playbackRate, position: Math.min(au.currentTime, au.duration) }); } catch (err) {}
    }
  });
  setInterval(function () { if (typeof P.uyku === 'number' && P.calisiyor && Date.now() >= P.uyku) { P.uyku = null; durakla(); } }, 5000);

  /* ---------- Media Session (kilit ekranı / arka plan) ---------- */
  function medya(t) {
    if (!('mediaSession' in navigator)) return;
    try {
      var md = { title: t.ad + (t.alt ? ' · ' + t.alt : ''), artist: t.okuyan || 'Mişari Raşid el-Afâsî', album: 'Sığınak' };
      // file:// adresinde kapak resmi verilmez (tarayıcı yalnız http/https/data/blob kabul eder)
      if (location.protocol !== 'file:') md.artwork = [{ src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' }];
      navigator.mediaSession.metadata = new MediaMetadata(md);
    } catch (err) {}
  }
  if ('mediaSession' in navigator) {
    var ms = navigator.mediaSession;
    var h = [['play', function () { if (!P.calisiyor) P.oynatDurdur(); }], ['pause', function () { if (P.calisiyor) P.oynatDurdur(); }],
      ['previoustrack', P.onceki], ['nexttrack', P.sonraki], ['stop', P.dur],
      ['seekto', function (d) { if (d && isFinite(d.seekTime)) au.currentTime = d.seekTime; }],
      ['seekbackward', function () { P.atla(-10); }], ['seekforward', function () { P.atla(10); }]];
    h.forEach(function (x) { try { ms.setActionHandler(x[0], x[1]); } catch (err) {} });
  }

  /* ---------- mini çubuk ---------- */
  var kutu = null;
  function ciz() {
    kutu = kutu || A.$('#oyn');
    if (!kutu) return;
    var t = P.su();
    var acik = !!t;
    kutu.classList.toggle('acik', acik);
    document.documentElement.style.setProperty('--oyn-h', acik ? '74px' : '0px');
    if (!acik) { kutu.innerHTML = ''; return; }
    var oran = (isFinite(au.duration) && au.duration > 0) ? (au.currentTime / au.duration * 100) : 0;
    if (P.q.length > 1 && !t.tam) oran = (P.i + 1) / P.q.length * 100;
    var anahtar = t.ad + '|' + t.alt + '|' + P.calisiyor;
    if (kutu.getAttribute('data-k') === anahtar) { var c = A.$('.cubuk i', kutu); if (c) c.style.width = oran + '%'; return; }
    kutu.setAttribute('data-k', anahtar);
    kutu.innerHTML =
      '<button class="bilgi" data-act="oynaticiAc" aria-label="Oynatıcıyı aç"><b>' + e(t.ad) + '</b><small>' + e(t.alt || '') + '</small></button>' +
      '<button class="ib" data-act="oOnceki" aria-label="Önceki">' + ik('geri10', 'k') + '</button>' +
      '<button class="oyn-b calan" data-act="oDurum" aria-label="' + (P.calisiyor ? 'Duraklat' : 'Oynat') + '">' + ik(P.calisiyor ? 'durdur' : 'oynat') + '</button>' +
      '<button class="ib" data-act="oSonraki" aria-label="Sonraki">' + ik('ileri', 'k') + '</button>' +
      '<button class="ib" data-act="oKapat" aria-label="Kapat">' + ik('kapat', 'k') + '</button>' +
      '<span class="cubuk"><i style="width:' + oran + '%"></i></span>';
  }
  P.ciz = ciz;

  /* ---------- tam oynatıcı paneli ---------- */
  function panelIcerik() {
    var t = P.su(); if (!t) return '<div class="bos">Çalan bir şey yok.</div>';
    var uz = isFinite(au.duration) && au.duration > 0;
    var h = '<div class="buyuk-oyn"><div class="bo-ad" id="boAd">' + e(t.ad) + '</div><div class="bo-alt" id="boAlt">' + e(t.alt || '') + '</div></div>';
    h += '<div id="boZaman"' + (uz ? '' : ' class="gizli"') + '><input type="range" id="boSeek" min="0" max="1000" value="' + (uz ? Math.round(au.currentTime / au.duration * 1000) : 0) + '" aria-label="Konum">' +
      '<div class="zaman"><span id="boSu">' + A.sure2(au.currentTime) + '</span><span id="boTop">' + (uz ? A.sure2(au.duration) : '') + '</span></div></div>';
    h += '<div class="kontrol"><button class="ib" data-act="oOnceki" aria-label="Önceki">' + ik('geri10', 'b') + '</button>' +
      '<button class="ana-oyn" data-act="oDurum" id="boDurum" aria-label="' + (P.calisiyor ? 'Duraklat' : 'Oynat') + '">' + ik(P.calisiyor ? 'durdur' : 'oynat') + '</button>' +
      '<button class="ib" data-act="oSonraki" aria-label="Sonraki">' + ik('ileri', 'b') + '</button></div>';
    var hz = [0.75, 1, 1.25, 1.5];
    h += '<div class="secim-sat"><span>Hız</span><div class="kaydir">' + hz.map(function (x) {
      return '<button class="cip' + (P.hiz === x ? ' secili' : '') + '" data-act="oHiz" data-v="' + x + '">' + String(x).replace('.', ',') + '×</button>'; }).join('') + '</div></div>';
    var tk = P.tekrar;
    h += '<div class="secim-sat"><span>Tekrar</span><div class="kaydir">' +
      '<button class="cip' + (tk.tip === 'kapali' ? ' secili' : '') + '" data-act="oTekrar" data-v="kapali">Kapalı</button>' +
      [3, 7, 0].map(function (n) { return '<button class="cip' + (tk.tip === 'tek' && tk.n === n ? ' secili' : '') + '" data-act="oTekrar" data-v="tek" data-n="' + n + '">' + (t.a ? 'Bu ayet ' : 'Bu parça ') + (n ? n + '×' : '∞') + '</button>'; }).join('') +
      (t.s && t.a && P.ayar.tur === 'kuran' ? '<button class="cip' + (tk.tip === 'aralik' ? ' secili' : '') + '" data-act="oAralik">' + (tk.tip === 'aralik' ? 'Aralık ' + tk.a + '–' + tk.b : 'Aralık…') + '</button>' : '') +
      '</div></div>';
    var uy = P.uyku;
    var kalan = typeof uy === 'number' ? Math.max(1, Math.round((uy - Date.now()) / 60000)) : 0;
    h += '<div class="secim-sat"><span>Uyku</span><div class="kaydir">' +
      '<button class="cip' + (!uy ? ' secili' : '') + '" data-act="oUyku" data-v="0">Kapalı</button>' +
      [15, 30, 45, 60].map(function (d) { return '<button class="cip' + (kalan && Math.abs(kalan - d) < 1 ? ' secili' : '') + '" data-act="oUyku" data-v="' + d + '">' + d + ' dk</button>'; }).join('') +
      (t.s ? '<button class="cip' + (uy === 'son' ? ' secili' : '') + '" data-act="oUyku" data-v="son">Sure bitince</button>' : '') +
      (kalan ? '<span class="kucuk" style="align-self:center">' + kalan + ' dk kaldı</span>' : '') + '</div></div>';
    if (P.ayar.tur === 'kuran' || P.ayar.tur === 'dinle') {
      h += '<div class="secim-sat"><span>Bitince</span><div class="kaydir"><button class="cip' + (A.D.ayar.sonraki ? ' secili' : '') + '" data-act="oSonrakiSure">Sonraki sureye geç</button></div></div>';
    }
    if (t.s) h += '<hr class="ayr"><a class="btn blok" href="#/kuran/' + t.s + (t.a ? '/' + t.a : '') + '" data-act="panelKapat">' + ik('kuran') + ' Metni aç</a>';
    if (P.q.length > 1) {
      h += '<div class="grup-bas">Sıradakiler</div><div class="liste" id="boListe">' + P.q.slice(Math.max(0, P.i), P.i + 40).map(function (x, k) {
        var j = Math.max(0, P.i) + k;
        return '<button data-act="oGit" data-i="' + j + '"' + (j === P.i ? ' aria-current="true" style="background:var(--tur-z)"' : '') + '><span class="ic"><span class="b1">' + e(x.ad) + '</span><span class="b2">' + e(x.alt || '') + '</span></span></button>';
      }).join('') + '</div>';
    }
    return h;
  }
  P.panelAc = function () {
    A.panel('Dinle', '<div id="boIc">' + panelIcerik() + '</div>');
    var s = A.$('#boSeek');
    baglaSeek();
  };
  function baglaSeek() {
    var s = A.$('#boSeek'); if (!s) return;
    s.addEventListener('input', function () { if (isFinite(au.duration)) au.currentTime = s.value / 1000 * au.duration; });
  }
  function panelGuncelle() {
    var ic = A.$('#boIc'); if (!ic) return;
    var y = ic.querySelector('#boListe'); var st = y ? y.scrollTop : 0;
    ic.innerHTML = panelIcerik(); baglaSeek();
  }
  P.on(function (tur) {
    if (tur !== 'zaman') return;
    var s = A.$('#boSeek'); if (!s || document.activeElement === s) return;
    var uz = isFinite(au.duration) && au.duration > 0;
    var z = A.$('#boZaman'); if (z) z.classList.toggle('gizli', !uz);
    if (uz) { s.value = Math.round(au.currentTime / au.duration * 1000); A.$('#boSu').textContent = A.sure2(au.currentTime); A.$('#boTop').textContent = A.sure2(au.duration); }
  });

  /* ---------- eylemler ---------- */
  var E = A.EYLEM = A.EYLEM || {};
  E.oynaticiAc = function () { P.panelAc(); };
  E.oDurum = function () { P.oynatDurdur(); };
  E.oOnceki = function () { P.onceki(); };
  E.oSonraki = function () { P.sonraki(); };
  E.oKapat = function () { P.dur(); };
  E.oGit = function (el) { P.git(+el.getAttribute('data-i')); };
  E.oHiz = function (el) { P.hizAyarla(+el.getAttribute('data-v')); };
  E.oUyku = function (el) { var v = el.getAttribute('data-v'); P.uykuAyarla(v === 'son' ? 'son' : +v); };
  E.oTekrar = function (el) { P.tekrarAyarla(el.getAttribute('data-v'), +(el.getAttribute('data-n') || 3)); };
  E.oSonrakiSure = function () { A.D.ayar.sonraki = !A.D.ayar.sonraki; A.kaydet(); yay('ayar'); };
  E.oAralik = function () {
    var t = P.su(); if (!t || !t.s) return;
    var S = A.S(t.s), a = Math.max(1, t.a || 1);
    A.panel('Aralık tekrarı', '<p class="alt-yazi">' + e(S[2]) + ' Suresi · 1–' + S[6] + '</p>' +
      '<div class="satir"><input class="giris" id="arA" type="number" inputmode="numeric" min="1" max="' + S[6] + '" value="' + a + '" aria-label="Başlangıç ayeti">' +
      '<span>–</span><input class="giris" id="arB" type="number" inputmode="numeric" min="1" max="' + S[6] + '" value="' + Math.min(S[6], a + 4) + '" aria-label="Bitiş ayeti"></div>' +
      '<p class="kucuk">Seçilen aralık bitince başa döner. Ezber için ideal.</p>' +
      '<button class="btn ana blok" data-act="oAralikBasla" data-s="' + t.s + '">Tekrarla</button>');
  };
  E.oAralikBasla = function (el) {
    var s = +el.getAttribute('data-s'), S = A.S(s);
    var a = Math.max(1, Math.min(S[6], +A.$('#arA').value || 1)), b = Math.max(a, Math.min(S[6], +A.$('#arB').value || a));
    P.tekrarAyarla('aralik', 0, a, b, s);
    P.cal(A.ayetKuyruk(s, a, b), 0, { tur: 'kuran' });
    P.tekrar = { tip: 'aralik', n: 0, a: a, b: b, s: s };
    A.panelKapat(true);
    A.toast(S[2] + ' ' + a + '–' + b + ' tekrar ediliyor');
  };

  /* klavye: boşluk = oynat/duraklat (yazı alanı dışında) */
  document.addEventListener('keydown', function (ev) {
    if (ev.key !== ' ' && ev.code !== 'Space') return;
    var t = ev.target, ad = t && t.tagName;
    if (ad === 'INPUT' || ad === 'TEXTAREA' || ad === 'SELECT' || ad === 'BUTTON' || (t && t.isContentEditable)) return;
    if (A.$('.zikir-alan')) return;
    if (P.su()) { ev.preventDefault(); P.oynatDurdur(); }
  });
})();
