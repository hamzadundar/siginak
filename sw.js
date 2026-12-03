/* Sığınak · service worker. Uygulama kabuğu ve veriler önbellekte; çevrimdışı çalışır. Takip/analitik yok.
 * CEKIRDEK: kabuk (her sürümde yeniden indirilir). EK: { yol: içerik özeti } — yalnız özeti değişen dosya yeniden
 * indirilir; aynı olan eski önbellekten taşınır. Sürüm ve listeler scripts/siginak-surum.py ile üretilir. */
'use strict';
const SURUM = 'c234f48962';
const CEKIRDEK = ["./","css/app.css","data/dua-ses.js","data/ilmihal.js","data/kuran-index.js","data/sapma.js","data/secme.js","data/sehirler.js","data/siginak.js","font/AmiriQuran-Regular.ttf","icons/apple-touch-icon.png","icons/favicon-32.png","icons/icon-192.png","icons/icon-512.png","icons/qr.png","js/app.js","js/dil.js","js/ekranlar.js","js/namaz.js","js/oynatici.js","js/paylas.js","js/temel.js","js/vakit.js","manifest.webmanifest"];
const EK = {"data/meal-ara.js":"35790e29a9","data/sure/001.js":"b122468727","data/sure/002.js":"8f56730584","data/sure/003.js":"4b906ffa51","data/sure/004.js":"4e91cf0a79","data/sure/005.js":"f6d2cc3e98","data/sure/006.js":"88f3028481","data/sure/007.js":"68b6aa0729","data/sure/008.js":"abc38415c0","data/sure/009.js":"16d7b9d860","data/sure/010.js":"ab06419ba0","data/sure/011.js":"968c07ca21","data/sure/012.js":"fe9d611476","data/sure/013.js":"9f8fb9ac99","data/sure/014.js":"0b7f430574","data/sure/015.js":"8c666c39a1","data/sure/016.js":"8457b062c1","data/sure/017.js":"3d1dfe7ed3","data/sure/018.js":"964959a15b","data/sure/019.js":"f1c2917b32","data/sure/020.js":"cc6af74fbc","data/sure/021.js":"92eb8929f1","data/sure/022.js":"25591fb3a5","data/sure/023.js":"197959adad","data/sure/024.js":"477d54ea45","data/sure/025.js":"67c4e26e36","data/sure/026.js":"372143f407","data/sure/027.js":"f8391d756b","data/sure/028.js":"4475150256","data/sure/029.js":"a45465db93","data/sure/030.js":"cb7532db96","data/sure/031.js":"09401eadb3","data/sure/032.js":"2735515a74","data/sure/033.js":"8498f195bf","data/sure/034.js":"c8954f3cf2","data/sure/035.js":"6988b38636","data/sure/036.js":"04a43a5b35","data/sure/037.js":"ab4b40d948","data/sure/038.js":"3d68045965","data/sure/039.js":"69f4a189c9","data/sure/040.js":"d227120aa3","data/sure/041.js":"95ed861fcb","data/sure/042.js":"a20fa403f2","data/sure/043.js":"374987448a","data/sure/044.js":"9d9ec85e7d","data/sure/045.js":"2958a420d3","data/sure/046.js":"ffb753baf5","data/sure/047.js":"219727528a","data/sure/048.js":"bf2a4d71f8","data/sure/049.js":"8d00e25f6d","data/sure/050.js":"b70006149d","data/sure/051.js":"5a4688ef74","data/sure/052.js":"8524715e6e","data/sure/053.js":"b15a49cbb0","data/sure/054.js":"ca2be77be3","data/sure/055.js":"3c4f50f73e","data/sure/056.js":"028e487e34","data/sure/057.js":"45d40979f9","data/sure/058.js":"7daead9c27","data/sure/059.js":"6295a5be0c","data/sure/060.js":"3cdb5e945c","data/sure/061.js":"636a055eec","data/sure/062.js":"6ad639d667","data/sure/063.js":"c1b768ff45","data/sure/064.js":"441fa62283","data/sure/065.js":"c3a8741996","data/sure/066.js":"1ab7d03679","data/sure/067.js":"d6f4f535e2","data/sure/068.js":"621f95d578","data/sure/069.js":"a5c3b84e05","data/sure/070.js":"e0764c934e","data/sure/071.js":"90a9f4d979","data/sure/072.js":"8977d34599","data/sure/073.js":"44a57d23db","data/sure/074.js":"edae7a35bb","data/sure/075.js":"dde0703952","data/sure/076.js":"874a149206","data/sure/077.js":"06dc529328","data/sure/078.js":"90779cbb13","data/sure/079.js":"b09526989a","data/sure/080.js":"e64f00adf7","data/sure/081.js":"6e1f938dea","data/sure/082.js":"352f7537fc","data/sure/083.js":"3168ca04fb","data/sure/084.js":"358980d64b","data/sure/085.js":"c90fda1c5c","data/sure/086.js":"8b50dfa7ff","data/sure/087.js":"a30909a68e","data/sure/088.js":"709cd22498","data/sure/089.js":"49fbd87a01","data/sure/090.js":"daf03e4f8f","data/sure/091.js":"2b4412d39d","data/sure/092.js":"4ce4495fd4","data/sure/093.js":"a55b083945","data/sure/094.js":"e08926178b","data/sure/095.js":"7b86ecc6d6","data/sure/096.js":"e80f255126","data/sure/097.js":"2924ff9820","data/sure/098.js":"83dcd77cf3","data/sure/099.js":"e4ce830613","data/sure/100.js":"21a3a38547","data/sure/101.js":"95f3b3a595","data/sure/102.js":"ff9781f632","data/sure/103.js":"8a74a62964","data/sure/104.js":"4a37a7aa9a","data/sure/105.js":"731d10c8e4","data/sure/106.js":"58ed1f1a1b","data/sure/107.js":"bccd457756","data/sure/108.js":"4a3da64e94","data/sure/109.js":"6401c0e19e","data/sure/110.js":"8fbe7374a1","data/sure/111.js":"57104b4688","data/sure/112.js":"886471fc06","data/sure/113.js":"06b9321188","data/sure/114.js":"cd613c3307","icons/maskable-512.png":"ed858174d1","icons/og-kart.png":"525ba47073","ses/dua/alafasy-audhubillah.mp3":"2daaee24b3","ses/dua/alafasy-bismillah.mp3":"dc7b13c4ae","ses/dua/hisn-001.mp3":"04848e1a0f","ses/dua/hisn-012.mp3":"895b7bd7b6","ses/dua/hisn-028.mp3":"10826023b3","ses/dua/hisn-033.mp3":"4519d78f4d","ses/dua/hisn-038.mp3":"e2fbf4aabd","ses/dua/hisn-039.mp3":"983adbe596","ses/dua/hisn-041.mp3":"61b2cb1fea","ses/dua/hisn-052.mp3":"fded553155","ses/dua/hisn-053.mp3":"ce168ef2ea","ses/dua/hisn-066.mp3":"fea4278e91","ses/dua/hisn-077.mp3":"00251ba9b0","ses/dua/hisn-079.mp3":"eab520cd85","ses/dua/hisn-083.mp3":"39e9b56719","ses/dua/hisn-084.mp3":"5220d8ede0","ses/dua/hisn-086.mp3":"4bdb939301","ses/dua/hisn-092.mp3":"96cf9bd8b1","ses/dua/hisn-096.mp3":"d1b7873282","ses/dua/hisn-105.mp3":"fe3fe71f4a","ses/dua/hisn-121.mp3":"888711e7ef","ses/dua/hisn-124.mp3":"a8f1707845","ses/dua/hisn-128.mp3":"4aba4b88a1","ses/dua/hisn-136.mp3":"864dcbd72f","ses/dua/hisn-139.mp3":"8025db21e1","ses/dua/hisn-154.mp3":"40bc15bbbb","ses/dua/hisn-157.mp3":"42c5f8b3d6","ses/dua/hisn-207.mp3":"e3f0c56e4f","ses/dua/hisn-216.mp3":"ed719bbc0c","ses/dua/hisn-235.mp3":"6dec81e7b8","ses/dua/hisn-240.mp3":"5fa6cd5d4d","ses/dua/hisn-241.mp3":"d180b1f95c"};
const DIL = {"data/dil-en.js":"24a96ae13b","data/dil-fr.js":"fb7da04e6d","data/meal-ara-en.js":"d75f042494","data/meal-ara-fr.js":"585ad3d528","data/meal-en/001.js":"0ff1f49845","data/meal-en/002.js":"33f2fde7b1","data/meal-en/003.js":"01b0baab41","data/meal-en/004.js":"318409c93a","data/meal-en/005.js":"4da8c6ca66","data/meal-en/006.js":"4dffe69709","data/meal-en/007.js":"8cd8f7886a","data/meal-en/008.js":"1af987a901","data/meal-en/009.js":"f1f82abbbc","data/meal-en/010.js":"08cfe693ae","data/meal-en/011.js":"94150a9be2","data/meal-en/012.js":"fc0b034c30","data/meal-en/013.js":"96840e2ec0","data/meal-en/014.js":"0c45507a34","data/meal-en/015.js":"9cb81a39e1","data/meal-en/016.js":"df284ac9cb","data/meal-en/017.js":"143b3aebb9","data/meal-en/018.js":"a85be43cd8","data/meal-en/019.js":"527055e89d","data/meal-en/020.js":"a1d85cede0","data/meal-en/021.js":"4d0fdd61f7","data/meal-en/022.js":"f1026107f8","data/meal-en/023.js":"8532677bb3","data/meal-en/024.js":"5e16eaeda4","data/meal-en/025.js":"9aaa8cf8a2","data/meal-en/026.js":"e6f688f08c","data/meal-en/027.js":"4c38434990","data/meal-en/028.js":"a53f71d3a0","data/meal-en/029.js":"43d593b330","data/meal-en/030.js":"e234102606","data/meal-en/031.js":"6df7c48f61","data/meal-en/032.js":"3193102faf","data/meal-en/033.js":"efc9f1a012","data/meal-en/034.js":"a96b3d3401","data/meal-en/035.js":"0dc83736a9","data/meal-en/036.js":"83fc371f0e","data/meal-en/037.js":"caf86323ca","data/meal-en/038.js":"d1ea0ed6c7","data/meal-en/039.js":"6d5a78ff14","data/meal-en/040.js":"6ae1ddf012","data/meal-en/041.js":"03bae4e946","data/meal-en/042.js":"9336c0f924","data/meal-en/043.js":"239ba94e5d","data/meal-en/044.js":"a8a703ac1c","data/meal-en/045.js":"b5369a6d04","data/meal-en/046.js":"850d331f7e","data/meal-en/047.js":"11ccb4b085","data/meal-en/048.js":"7257a0d6ae","data/meal-en/049.js":"b7142d8958","data/meal-en/050.js":"7c065e8518","data/meal-en/051.js":"cfd73830dc","data/meal-en/052.js":"58b95795f2","data/meal-en/053.js":"123cf7ab09","data/meal-en/054.js":"2e9fadbf6e","data/meal-en/055.js":"b67680df27","data/meal-en/056.js":"08eea2503c","data/meal-en/057.js":"1656875963","data/meal-en/058.js":"c5bb088bca","data/meal-en/059.js":"f161e67f95","data/meal-en/060.js":"cb379c9e6d","data/meal-en/061.js":"f96085f6b8","data/meal-en/062.js":"262d7de8de","data/meal-en/063.js":"c989679fec","data/meal-en/064.js":"e623bff2d7","data/meal-en/065.js":"0eb0d864a7","data/meal-en/066.js":"c19f0ec813","data/meal-en/067.js":"1e562adf1a","data/meal-en/068.js":"955b7b98c2","data/meal-en/069.js":"092d34a159","data/meal-en/070.js":"dbf7cdfa83","data/meal-en/071.js":"7ec0e24ecf","data/meal-en/072.js":"f2f5db31ad","data/meal-en/073.js":"1863f917d0","data/meal-en/074.js":"0ab5b710cc","data/meal-en/075.js":"3b3b163f40","data/meal-en/076.js":"c02dd91276","data/meal-en/077.js":"1f543cef3b","data/meal-en/078.js":"404700d8bd","data/meal-en/079.js":"e2a8390ed8","data/meal-en/080.js":"e574058732","data/meal-en/081.js":"a90877fa02","data/meal-en/082.js":"0bae50f691","data/meal-en/083.js":"c26865d1a6","data/meal-en/084.js":"3a8670a8fd","data/meal-en/085.js":"462c79f830","data/meal-en/086.js":"4d173cd789","data/meal-en/087.js":"19f900e70d","data/meal-en/088.js":"5ccc5cc7a6","data/meal-en/089.js":"3782e49208","data/meal-en/090.js":"811e493235","data/meal-en/091.js":"e411832e5a","data/meal-en/092.js":"19a2fd8850","data/meal-en/093.js":"23db156d21","data/meal-en/094.js":"d2583691c0","data/meal-en/095.js":"ff779dfc84","data/meal-en/096.js":"b074f2eed0","data/meal-en/097.js":"edfdaa297b","data/meal-en/098.js":"ee7bc9d3b1","data/meal-en/099.js":"6ac775825d","data/meal-en/100.js":"662196282d","data/meal-en/101.js":"cd964055cb","data/meal-en/102.js":"5910452fbe","data/meal-en/103.js":"cfba255024","data/meal-en/104.js":"74690c9b22","data/meal-en/105.js":"683f393007","data/meal-en/106.js":"153409a2db","data/meal-en/107.js":"0c224f23c5","data/meal-en/108.js":"6857c3b418","data/meal-en/109.js":"70b4fae6bc","data/meal-en/110.js":"7a49ad2cac","data/meal-en/111.js":"7225fd8446","data/meal-en/112.js":"70b4115a83","data/meal-en/113.js":"9fe6f24fab","data/meal-en/114.js":"554eb1bc18","data/meal-fr/001.js":"0d6e6c424b","data/meal-fr/002.js":"1a69a5134c","data/meal-fr/003.js":"9655ae040a","data/meal-fr/004.js":"2a23c50d67","data/meal-fr/005.js":"7b686f03bd","data/meal-fr/006.js":"f613c4765f","data/meal-fr/007.js":"8280b69070","data/meal-fr/008.js":"0a35ced9d7","data/meal-fr/009.js":"c13c9bb0e7","data/meal-fr/010.js":"70a85679d2","data/meal-fr/011.js":"a9c80c3a52","data/meal-fr/012.js":"20665a7c3a","data/meal-fr/013.js":"971648cd3e","data/meal-fr/014.js":"3e72560949","data/meal-fr/015.js":"2b639362e3","data/meal-fr/016.js":"bddb680dba","data/meal-fr/017.js":"87cb93c850","data/meal-fr/018.js":"393530923a","data/meal-fr/019.js":"1ccbdce090","data/meal-fr/020.js":"1e24709625","data/meal-fr/021.js":"2cda65fd24","data/meal-fr/022.js":"682e48b1b5","data/meal-fr/023.js":"08ce981cb1","data/meal-fr/024.js":"25feecc43a","data/meal-fr/025.js":"652eb8e3d4","data/meal-fr/026.js":"2739d023e0","data/meal-fr/027.js":"1b80dced1c","data/meal-fr/028.js":"f24c4ae42f","data/meal-fr/029.js":"c136c47654","data/meal-fr/030.js":"3bf367f96e","data/meal-fr/031.js":"07a5a5e8e4","data/meal-fr/032.js":"b72df5a855","data/meal-fr/033.js":"cc06580da8","data/meal-fr/034.js":"74f88e4f5c","data/meal-fr/035.js":"3f383a16c9","data/meal-fr/036.js":"9243f71156","data/meal-fr/037.js":"25c2e1bdd5","data/meal-fr/038.js":"ed15e28315","data/meal-fr/039.js":"940a2d1ff1","data/meal-fr/040.js":"e78f0022ba","data/meal-fr/041.js":"c02d4eb7d7","data/meal-fr/042.js":"cd75beb536","data/meal-fr/043.js":"e817c943ab","data/meal-fr/044.js":"c6848e1bfb","data/meal-fr/045.js":"1b5d00eeb8","data/meal-fr/046.js":"6af8c16acf","data/meal-fr/047.js":"6cefe36a97","data/meal-fr/048.js":"68293cba72","data/meal-fr/049.js":"58eaaba5db","data/meal-fr/050.js":"631e33fdb8","data/meal-fr/051.js":"412c54d3c2","data/meal-fr/052.js":"0b33301ddc","data/meal-fr/053.js":"712ce6b430","data/meal-fr/054.js":"6eebab19f8","data/meal-fr/055.js":"ca48c40d30","data/meal-fr/056.js":"67353bb165","data/meal-fr/057.js":"d05c0b46bd","data/meal-fr/058.js":"8a89144fa6","data/meal-fr/059.js":"6a71742d85","data/meal-fr/060.js":"7aab784b8e","data/meal-fr/061.js":"00e1773cec","data/meal-fr/062.js":"04865e9998","data/meal-fr/063.js":"0ccf371aec","data/meal-fr/064.js":"e8fe2bb7e1","data/meal-fr/065.js":"e8b36aefbf","data/meal-fr/066.js":"dda6f5a078","data/meal-fr/067.js":"d26b51cf30","data/meal-fr/068.js":"88dd90c1e2","data/meal-fr/069.js":"661461a30c","data/meal-fr/070.js":"17c21a250d","data/meal-fr/071.js":"4c07ef50ee","data/meal-fr/072.js":"2a70f09618","data/meal-fr/073.js":"452e839ea2","data/meal-fr/074.js":"0a9f8e2751","data/meal-fr/075.js":"19d1712139","data/meal-fr/076.js":"3216507b12","data/meal-fr/077.js":"388788df57","data/meal-fr/078.js":"a557de9ec0","data/meal-fr/079.js":"28763f0713","data/meal-fr/080.js":"8bbd5662b8","data/meal-fr/081.js":"94f5712969","data/meal-fr/082.js":"76e9abdf8e","data/meal-fr/083.js":"34681dd866","data/meal-fr/084.js":"95918e0b42","data/meal-fr/085.js":"fb1fc8297c","data/meal-fr/086.js":"0e47676a51","data/meal-fr/087.js":"23db2e9650","data/meal-fr/088.js":"45ea41a261","data/meal-fr/089.js":"8e6e33adcb","data/meal-fr/090.js":"02c3752097","data/meal-fr/091.js":"3e1e6a8169","data/meal-fr/092.js":"7a664a8061","data/meal-fr/093.js":"ec50646c4a","data/meal-fr/094.js":"0f9506c97b","data/meal-fr/095.js":"104835f445","data/meal-fr/096.js":"98b1b120bc","data/meal-fr/097.js":"c9ead3869c","data/meal-fr/098.js":"ebdfbd6d44","data/meal-fr/099.js":"0a6b095460","data/meal-fr/100.js":"fdc21fe7a7","data/meal-fr/101.js":"a237c4acf6","data/meal-fr/102.js":"552a1cc500","data/meal-fr/103.js":"cb90174a77","data/meal-fr/104.js":"6e445aaab6","data/meal-fr/105.js":"657b081ca8","data/meal-fr/106.js":"29de8ace09","data/meal-fr/107.js":"a8b3a8de84","data/meal-fr/108.js":"373266f1e4","data/meal-fr/109.js":"695428a243","data/meal-fr/110.js":"4ed092632f","data/meal-fr/111.js":"1c8eb9b6e1","data/meal-fr/112.js":"a1da5a66f2","data/meal-fr/113.js":"8c2c7ce90f","data/meal-fr/114.js":"90d602e9e4"};
const C_UYG = 'sgn-uyg-' + SURUM;
const C_EK = 'sgn-ek-' + SURUM;
const C_SES = 'sgn-ses-v1';
const AYET_HOST = /(^|\.)everyayah\.com$/;      // tek ayet dosyaları (küçük): ilk dinlemede kaydedilir
const SURE_HOST = /(^|\.)mp3quran\.net$/;       // tam sure dosyaları (büyük): yalnız kullanıcı "İndir" derse
const ekAnahtar = (u) => u + '?v=' + (EK[u] || DIL[u]);
// dil dosyaları (EN/FR sözlük ve meal): yalnız o dili kullanan cihaza iner
const dilListe = (d) => Object.keys(DIL).filter((u) => d && d !== 'tr' && (u.indexOf('-' + d + '/') >= 0 || u.endsWith('-' + d + '.js')));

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
      for (const u of Object.keys(EK).concat(Object.keys(DIL))) {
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
function ekDoldur(dil) {
  if (doluyor) return doluyor;
  doluyor = (async () => {
    try {
      const c = await caches.open(C_EK);
      for (const u of dilListe(dil).concat(Object.keys(EK))) {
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
  if (d.tip === 'doldur') ev.waitUntil(ekDoldur(d.dil));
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
    if (r.ok && r.status === 200 && /^audio\//.test(r.headers.get('Content-Type') || '')) await c.put(url, r);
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
    if (r.ok && r.status === 200 && /^audio\//.test(r.headers.get('Content-Type') || '')) { ev.waitUntil(c.put(url, r.clone())); }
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
  if ((EK[yol] || DIL[yol]) && ag.ok && ag.status === 200 && ag.type === 'basic' && !req.headers.get('range')) {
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
