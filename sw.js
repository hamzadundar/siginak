/* Sığınak · service worker. Uygulama kabuğu ve veriler önbellekte; çevrimdışı çalışır. Takip/analitik yok.
 * CEKIRDEK: kabuk (her sürümde yeniden indirilir). EK: { yol: içerik özeti } — yalnız özeti değişen dosya yeniden
 * indirilir; aynı olan eski önbellekten taşınır. Sürüm ve listeler scripts/siginak-surum.py ile üretilir. */
'use strict';
const SURUM = '25540aa10d';
const CEKIRDEK = ["./","css/app.css","data/dua-ses.js","data/ilmihal.js","data/kuran-index.js","data/sapma.js","data/secme.js","data/sehirler.js","data/siginak.js","font/AmiriQuran-Regular.ttf","icons/apple-touch-icon.png","icons/favicon-32.png","icons/icon-192.png","icons/icon-512.png","icons/qr.png","js/app.js","js/ekranlar.js","js/namaz.js","js/oynatici.js","js/paylas.js","js/temel.js","js/vakit.js","manifest.webmanifest"];
const EK = {"data/meal-ara.js":"35790e29a9","data/sure/001.js":"b122468727","data/sure/002.js":"8f56730584","data/sure/003.js":"4b906ffa51","data/sure/004.js":"4e91cf0a79","data/sure/005.js":"f6d2cc3e98","data/sure/006.js":"88f3028481","data/sure/007.js":"68b6aa0729","data/sure/008.js":"abc38415c0","data/sure/009.js":"16d7b9d860","data/sure/010.js":"ab06419ba0","data/sure/011.js":"968c07ca21","data/sure/012.js":"fe9d611476","data/sure/013.js":"9f8fb9ac99","data/sure/014.js":"0b7f430574","data/sure/015.js":"8c666c39a1","data/sure/016.js":"8457b062c1","data/sure/017.js":"3d1dfe7ed3","data/sure/018.js":"964959a15b","data/sure/019.js":"f1c2917b32","data/sure/020.js":"cc6af74fbc","data/sure/021.js":"92eb8929f1","data/sure/022.js":"25591fb3a5","data/sure/023.js":"197959adad","data/sure/024.js":"477d54ea45","data/sure/025.js":"67c4e26e36","data/sure/026.js":"372143f407","data/sure/027.js":"f8391d756b","data/sure/028.js":"4475150256","data/sure/029.js":"a45465db93","data/sure/030.js":"cb7532db96","data/sure/031.js":"09401eadb3","data/sure/032.js":"2735515a74","data/sure/033.js":"8498f195bf","data/sure/034.js":"c8954f3cf2","data/sure/035.js":"6988b38636","data/sure/036.js":"04a43a5b35","data/sure/037.js":"ab4b40d948","data/sure/038.js":"3d68045965","data/sure/039.js":"69f4a189c9","data/sure/040.js":"d227120aa3","data/sure/041.js":"95ed861fcb","data/sure/042.js":"a20fa403f2","data/sure/043.js":"374987448a","data/sure/044.js":"9d9ec85e7d","data/sure/045.js":"2958a420d3","data/sure/046.js":"ffb753baf5","data/sure/047.js":"219727528a","data/sure/048.js":"bf2a4d71f8","data/sure/049.js":"8d00e25f6d","data/sure/050.js":"b70006149d","data/sure/051.js":"5a4688ef74","data/sure/052.js":"8524715e6e","data/sure/053.js":"b15a49cbb0","data/sure/054.js":"ca2be77be3","data/sure/055.js":"3c4f50f73e","data/sure/056.js":"028e487e34","data/sure/057.js":"45d40979f9","data/sure/058.js":"7daead9c27","data/sure/059.js":"6295a5be0c","data/sure/060.js":"3cdb5e945c","data/sure/061.js":"636a055eec","data/sure/062.js":"6ad639d667","data/sure/063.js":"c1b768ff45","data/sure/064.js":"441fa62283","data/sure/065.js":"c3a8741996","data/sure/066.js":"1ab7d03679","data/sure/067.js":"d6f4f535e2","data/sure/068.js":"621f95d578","data/sure/069.js":"a5c3b84e05","data/sure/070.js":"e0764c934e","data/sure/071.js":"90a9f4d979","data/sure/072.js":"8977d34599","data/sure/073.js":"44a57d23db","data/sure/074.js":"edae7a35bb","data/sure/075.js":"dde0703952","data/sure/076.js":"874a149206","data/sure/077.js":"06dc529328","data/sure/078.js":"90779cbb13","data/sure/079.js":"b09526989a","data/sure/080.js":"e64f00adf7","data/sure/081.js":"6e1f938dea","data/sure/082.js":"352f7537fc","data/sure/083.js":"3168ca04fb","data/sure/084.js":"358980d64b","data/sure/085.js":"c90fda1c5c","data/sure/086.js":"8b50dfa7ff","data/sure/087.js":"a30909a68e","data/sure/088.js":"709cd22498","data/sure/089.js":"49fbd87a01","data/sure/090.js":"daf03e4f8f","data/sure/091.js":"2b4412d39d","data/sure/092.js":"4ce4495fd4","data/sure/093.js":"a55b083945","data/sure/094.js":"e08926178b","data/sure/095.js":"7b86ecc6d6","data/sure/096.js":"e80f255126","data/sure/097.js":"2924ff9820","data/sure/098.js":"83dcd77cf3","data/sure/099.js":"e4ce830613","data/sure/100.js":"21a3a38547","data/sure/101.js":"95f3b3a595","data/sure/102.js":"ff9781f632","data/sure/103.js":"8a74a62964","data/sure/104.js":"4a37a7aa9a","data/sure/105.js":"731d10c8e4","data/sure/106.js":"58ed1f1a1b","data/sure/107.js":"bccd457756","data/sure/108.js":"4a3da64e94","data/sure/109.js":"6401c0e19e","data/sure/110.js":"8fbe7374a1","data/sure/111.js":"57104b4688","data/sure/112.js":"886471fc06","data/sure/113.js":"06b9321188","data/sure/114.js":"cd613c3307","icons/maskable-512.png":"ed858174d1","icons/og-kart.png":"525ba47073","ses/dua/alafasy-audhubillah.mp3":"2daaee24b3","ses/dua/alafasy-bismillah.mp3":"dc7b13c4ae","ses/dua/hisn-001.mp3":"04848e1a0f","ses/dua/hisn-012.mp3":"895b7bd7b6","ses/dua/hisn-028.mp3":"10826023b3","ses/dua/hisn-033.mp3":"4519d78f4d","ses/dua/hisn-038.mp3":"e2fbf4aabd","ses/dua/hisn-039.mp3":"983adbe596","ses/dua/hisn-041.mp3":"61b2cb1fea","ses/dua/hisn-052.mp3":"fded553155","ses/dua/hisn-053.mp3":"ce168ef2ea","ses/dua/hisn-066.mp3":"fea4278e91","ses/dua/hisn-077.mp3":"00251ba9b0","ses/dua/hisn-079.mp3":"eab520cd85","ses/dua/hisn-083.mp3":"39e9b56719","ses/dua/hisn-084.mp3":"5220d8ede0","ses/dua/hisn-086.mp3":"4bdb939301","ses/dua/hisn-092.mp3":"96cf9bd8b1","ses/dua/hisn-096.mp3":"d1b7873282","ses/dua/hisn-105.mp3":"fe3fe71f4a","ses/dua/hisn-121.mp3":"888711e7ef","ses/dua/hisn-124.mp3":"a8f1707845","ses/dua/hisn-128.mp3":"4aba4b88a1","ses/dua/hisn-136.mp3":"864dcbd72f","ses/dua/hisn-139.mp3":"8025db21e1","ses/dua/hisn-154.mp3":"40bc15bbbb","ses/dua/hisn-157.mp3":"42c5f8b3d6","ses/dua/hisn-207.mp3":"e3f0c56e4f","ses/dua/hisn-216.mp3":"ed719bbc0c","ses/dua/hisn-235.mp3":"6dec81e7b8","ses/dua/hisn-240.mp3":"5fa6cd5d4d","ses/dua/hisn-241.mp3":"d180b1f95c"};
const C_UYG = 'sgn-uyg-' + SURUM;
const C_EK = 'sgn-ek-' + SURUM;
const C_SES = 'sgn-ses-v1';
const AYET_HOST = /(^|\.)everyayah\.com$/;      // tek ayet dosyaları (küçük): ilk dinlemede kaydedilir
const SURE_HOST = /(^|\.)mp3quran\.net$/;       // tam sure dosyaları (büyük): yalnız kullanıcı "İndir" derse
const ekAnahtar = (u) => u + '?v=' + EK[u];

// yönlendirilmiş yanıt önbellekten navigasyona verilemez (Chrome reddeder): gövdeden temiz yanıt kur
async function temiz(r) {
  if (!r || !r.redirected) return r;
  return new Response(await r.blob(), { status: r.status, statusText: r.statusText, headers: r.headers });
}

self.addEventListener('install', (ev) => {
  ev.waitUntil((async () => {
    const c = await caches.open(C_UYG);
    for (const u of CEKIRDEK) {
      const r = await fetch(new Request(u, { cache: 'reload' }));
      if (!r.ok) throw new Error('kurulum: ' + u + ' ' + r.status);
      await c.put(u, await temiz(r));
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (ev) => {
  ev.waitUntil((async () => {
    const adlar = await caches.keys();
    const yeni = await caches.open(C_EK);
    // yalnız içerik özeti aynı olan ek dosyaları eski önbellekten taşı
    for (const ad of adlar.filter((a) => a.startsWith('sgn-ek-') && a !== C_EK)) {
      const eski = await caches.open(ad);
      for (const u of Object.keys(EK)) {
        const k = ekAnahtar(u);
        if (await yeni.match(k)) continue;
        const r = await eski.match(k);
        if (r) await yeni.put(k, r);
      }
    }
    await Promise.all(adlar.filter((a) => (a.startsWith('sgn-uyg-') && a !== C_UYG) || (a.startsWith('sgn-ek-') && a !== C_EK)).map((a) => caches.delete(a)));
    await self.clients.claim();
    // kalan ek dosyalar arka planda (taşımadan sonra); tarayıcı keserse sayfa her açılışta 'doldur' mesajıyla sürdürür
    ekDoldur();
  })());
});

let doluyor = null;
function ekDoldur() {
  if (doluyor) return doluyor;
  doluyor = (async () => {
    try {
      const c = await caches.open(C_EK);
      for (const u of Object.keys(EK)) {
        const k = ekAnahtar(u);
        if (await c.match(k)) continue;
        try {
          const r = await fetch(new Request(k, { cache: 'no-cache' }));
          if (r.ok && r.status === 200) await c.put(k, await temiz(r));
        } catch (e) { /* çevrimdışı: sonra */ }
      }
    } finally { doluyor = null; }
  })();
  return doluyor;
}

async function ekDurum() {
  const c = await caches.open(C_EK), l = Object.keys(EK);
  let n = 0;
  for (const u of l) if (await c.match(ekAnahtar(u))) n++;
  return { hazir: n, toplam: l.length, surum: SURUM };
}

self.addEventListener('message', (ev) => {
  const d = ev.data || {};
  if (d.tip === 'doldur') ev.waitUntil(ekDoldur());
  else if (d.tip === 'durum' && ev.ports && ev.ports[0]) ev.waitUntil(ekDurum().then((x) => ev.ports[0].postMessage(x)));
});

async function aralikli(req, resp) {
  const range = req.headers.get('range');
  if (!range) return resp;
  const blob = await resp.blob();
  const m = /bytes=(\d*)-(\d*)/.exec(range) || [];
  const boy = blob.size;
  let bas = m[1] ? parseInt(m[1], 10) : 0;
  let son = m[2] ? parseInt(m[2], 10) : boy - 1;
  if (!m[1] && m[2]) { bas = Math.max(0, boy - parseInt(m[2], 10)); son = boy - 1; }
  son = Math.min(son, boy - 1);
  if (bas >= boy || bas > son) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + boy } });
  const parca = blob.slice(bas, son + 1);
  return new Response(parca, {
    status: 206, statusText: 'Partial Content',
    headers: { 'Content-Type': resp.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': 'bytes ' + bas + '-' + son + '/' + boy, 'Content-Length': String(parca.size), 'Accept-Ranges': 'bytes' }
  });
}

const sesteki = new Set();
async function sesKaydet(url) {
  if (sesteki.has(url)) return; sesteki.add(url);
  try {
    const c = await caches.open(C_SES);
    if (await c.match(url)) return;
    const r = await fetch(url, { mode: 'cors' });
    if (r.ok && r.status === 200) await c.put(url, r);
  } catch (e) { /* sonra yeniden denenir */ } finally { sesteki.delete(url); }
}

async function ses(ev, ayet) {
  const req = ev.request, url = req.url.split('#')[0];
  const c = await caches.open(C_SES);
  const var_ = await c.match(url);
  if (var_) return aralikli(req, var_);
  // tam sure: önbelleğe alınmaz (yüzlerce MB; çift indirme olmasın). Yalnız İndir ile kaydedilir.
  if (!ayet) return fetch(req);
  if (req.headers.get('range')) {
    ev.waitUntil(sesKaydet(url));
    return fetch(req);
  }
  try {
    const r = await fetch(url, { mode: 'cors' });
    if (r.ok && r.status === 200) { ev.waitUntil(c.put(url, r.clone())); }
    return r;
  } catch (e) { return fetch(req); }
}

async function yerel(ev) {
  const req = ev.request;
  if (req.mode === 'navigate') {
    const r = await caches.match('./');
    if (r) return temiz(r);
    return fetch(req);
  }
  const r = await caches.match(req, { ignoreSearch: true });
  if (r) return /\.mp3$/i.test(new URL(req.url).pathname) ? aralikli(req, r) : r;
  const ag = await fetch(req);
  // henüz inmemiş bir ek dosya (ör. açılan sure) ağdan geldiyse hemen kaydet
  const yol = req.url.slice(self.registration.scope.length).split(/[?#]/)[0];
  if (EK[yol] && ag.ok && ag.status === 200 && ag.type === 'basic' && !req.headers.get('range')) {
    const kopya = ag.clone();
    ev.waitUntil(caches.open(C_EK).then((c) => c.put(ekAnahtar(yol), kopya)));
  }
  return ag;
}

self.addEventListener('fetch', (ev) => {
  const req = ev.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (AYET_HOST.test(u.hostname)) { ev.respondWith(ses(ev, true)); return; }
  if (SURE_HOST.test(u.hostname)) { ev.respondWith(ses(ev, false)); return; }
  if (u.origin === self.location.origin && u.href.startsWith(self.registration.scope)) ev.respondWith(yerel(ev));
});
