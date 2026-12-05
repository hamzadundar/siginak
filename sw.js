/* Sığınak · service worker. Uygulama kabuğu ve veriler önbellekte; çevrimdışı çalışır. Takip/analitik yok.
 * CEKIRDEK: kabuk (her sürümde yeniden indirilir). EK: { yol: içerik özeti } — yalnız özeti değişen dosya yeniden
 * indirilir; aynı olan eski önbellekten taşınır. Sürüm ve listeler scripts/siginak-surum.py ile üretilir. */
'use strict';
const SURUM = '1fe0f3db62';
const CEKIRDEK = ["./","css/app.css","data/dua-ses.js","data/ilmihal.js","data/kuran-index.js","data/meal-liste.js","data/sapma.js","data/secme.js","data/sehirler.js","data/siginak.js","font/AmiriQuran-Regular.ttf","googlefff56036a24d63ef.html","icons/apple-touch-icon.png","icons/favicon-32.png","icons/icon-192.png","icons/icon-512.png","icons/qr.png","js/app.js","js/dil.js","js/ekranlar.js","js/meal.js","js/namaz.js","js/oynatici.js","js/paylas.js","js/temel.js","js/vakit.js","manifest.webmanifest","sitemap.xml"];
const EK = {"data/meal-ara.js":"4fcd421526","data/sure/001.js":"b122468727","data/sure/002.js":"e7077fdcfa","data/sure/003.js":"6cb69c4e1b","data/sure/004.js":"137295eadd","data/sure/005.js":"bab8256504","data/sure/006.js":"03d83bd59a","data/sure/007.js":"9b466cb0c5","data/sure/008.js":"b1edb123d0","data/sure/009.js":"5c1db3a061","data/sure/010.js":"323785eebe","data/sure/011.js":"30d7e21f6d","data/sure/012.js":"1abe2e4fa8","data/sure/013.js":"b791636e97","data/sure/014.js":"820d5d9309","data/sure/015.js":"26e14f047d","data/sure/016.js":"efb963a1ee","data/sure/017.js":"48e25bcaec","data/sure/018.js":"ccc490a8b0","data/sure/019.js":"5fd5cd8b3b","data/sure/020.js":"77b7f9a251","data/sure/021.js":"f3c33268ef","data/sure/022.js":"c7b10307c7","data/sure/023.js":"2c13fb7121","data/sure/024.js":"1efb5e0e3b","data/sure/025.js":"b6369306fc","data/sure/026.js":"3b95e7b6f2","data/sure/027.js":"6b22592655","data/sure/028.js":"c9cbb33148","data/sure/029.js":"db731830b9","data/sure/030.js":"a2229391d4","data/sure/031.js":"94877113aa","data/sure/032.js":"e06b53c212","data/sure/033.js":"7a0c88406f","data/sure/034.js":"4809153806","data/sure/035.js":"fdeca25602","data/sure/036.js":"d042531800","data/sure/037.js":"ef92dab3e1","data/sure/038.js":"66dcdf82b4","data/sure/039.js":"b6c9da88dd","data/sure/040.js":"a1ce86dc50","data/sure/041.js":"eb4f7ae4fc","data/sure/042.js":"c684935978","data/sure/043.js":"5a74e5c641","data/sure/044.js":"ede3e08626","data/sure/045.js":"98b51ea67e","data/sure/046.js":"fd22e88584","data/sure/047.js":"7779c6a0b5","data/sure/048.js":"4523a6a7b0","data/sure/049.js":"2dece440b9","data/sure/050.js":"7dbc0ba6dc","data/sure/051.js":"1cf4d2335b","data/sure/052.js":"9c6efc27a6","data/sure/053.js":"86abb6d9e8","data/sure/054.js":"3393bd99f7","data/sure/055.js":"ab084d3e05","data/sure/056.js":"150639313d","data/sure/057.js":"b09ddfd369","data/sure/058.js":"b2b02458bd","data/sure/059.js":"e991997baa","data/sure/060.js":"816fdeb79c","data/sure/061.js":"e81373c06c","data/sure/062.js":"895339bb25","data/sure/063.js":"205e370820","data/sure/064.js":"2e18023813","data/sure/065.js":"efa4d4776b","data/sure/066.js":"cb4636ff6f","data/sure/067.js":"48259b7931","data/sure/068.js":"d17d1a4ac4","data/sure/069.js":"8fae4d493f","data/sure/070.js":"94e3ba1bf9","data/sure/071.js":"111ceed8fc","data/sure/072.js":"ce6ffb6ad3","data/sure/073.js":"ea44c7e450","data/sure/074.js":"55d9e1792f","data/sure/075.js":"0054af78e6","data/sure/076.js":"b2f53a2151","data/sure/077.js":"e566788e19","data/sure/078.js":"82fe9aa61a","data/sure/079.js":"44a8edb964","data/sure/080.js":"df62f438bd","data/sure/081.js":"8a4e0f2372","data/sure/082.js":"f325eae114","data/sure/083.js":"95942ae8a7","data/sure/084.js":"a59a768812","data/sure/085.js":"87828ed99a","data/sure/086.js":"dc254c00f9","data/sure/087.js":"1afc89dad8","data/sure/088.js":"ed702d7f38","data/sure/089.js":"6602b927c7","data/sure/090.js":"8900623cf3","data/sure/091.js":"fcba1b4160","data/sure/092.js":"d61af2e5fc","data/sure/093.js":"500fa5be3f","data/sure/094.js":"ee22b30647","data/sure/095.js":"066dd5c0db","data/sure/096.js":"0177c5057d","data/sure/097.js":"bd6ada5699","data/sure/098.js":"06d52b4076","data/sure/099.js":"5bfa94fd6c","data/sure/100.js":"4c06dc2ec8","data/sure/101.js":"4e69b3af4d","data/sure/102.js":"ff9781f632","data/sure/103.js":"8a74a62964","data/sure/104.js":"fc9322ae99","data/sure/105.js":"57a60f5247","data/sure/106.js":"a6e213a42f","data/sure/107.js":"cc626d9a4a","data/sure/108.js":"4a3da64e94","data/sure/109.js":"8ba872c1a3","data/sure/110.js":"f6ac7eaab0","data/sure/111.js":"cbd41aa1b4","data/sure/112.js":"886471fc06","data/sure/113.js":"06b9321188","data/sure/114.js":"cd613c3307","icons/maskable-512.png":"ed858174d1","icons/og-kart.png":"fb371579e9","ses/dua/alafasy-audhubillah.mp3":"2daaee24b3","ses/dua/alafasy-bismillah.mp3":"dc7b13c4ae","ses/dua/hisn-001.mp3":"04848e1a0f","ses/dua/hisn-012.mp3":"895b7bd7b6","ses/dua/hisn-028.mp3":"10826023b3","ses/dua/hisn-033.mp3":"4519d78f4d","ses/dua/hisn-038.mp3":"e2fbf4aabd","ses/dua/hisn-039.mp3":"983adbe596","ses/dua/hisn-041.mp3":"61b2cb1fea","ses/dua/hisn-052.mp3":"fded553155","ses/dua/hisn-053.mp3":"ce168ef2ea","ses/dua/hisn-066.mp3":"fea4278e91","ses/dua/hisn-077.mp3":"00251ba9b0","ses/dua/hisn-079.mp3":"eab520cd85","ses/dua/hisn-083.mp3":"39e9b56719","ses/dua/hisn-084.mp3":"5220d8ede0","ses/dua/hisn-086.mp3":"4bdb939301","ses/dua/hisn-092.mp3":"96cf9bd8b1","ses/dua/hisn-096.mp3":"d1b7873282","ses/dua/hisn-105.mp3":"fe3fe71f4a","ses/dua/hisn-121.mp3":"888711e7ef","ses/dua/hisn-124.mp3":"a8f1707845","ses/dua/hisn-128.mp3":"4aba4b88a1","ses/dua/hisn-136.mp3":"864dcbd72f","ses/dua/hisn-139.mp3":"8025db21e1","ses/dua/hisn-154.mp3":"40bc15bbbb","ses/dua/hisn-157.mp3":"42c5f8b3d6","ses/dua/hisn-207.mp3":"e3f0c56e4f","ses/dua/hisn-216.mp3":"ed719bbc0c","ses/dua/hisn-235.mp3":"6dec81e7b8","ses/dua/hisn-240.mp3":"5fa6cd5d4d","ses/dua/hisn-241.mp3":"d180b1f95c"};
const DIL = {"data/dil-ar.js":"925abaa6c3","data/dil-az.js":"9db9b3b102","data/dil-bn.js":"14fa1e1a2e","data/dil-bs.js":"cd262dbbc9","data/dil-de.js":"6a9c2ab5d7","data/dil-en.js":"ec16f7bb2f","data/dil-es.js":"b8ee776849","data/dil-fr.js":"72759afec5","data/dil-ha.js":"08a7a07771","data/dil-hi.js":"497bb8a053","data/dil-id.js":"18e527e57b","data/dil-it.js":"d33d2bf034","data/dil-ms.js":"e2eed0f88c","data/dil-nl.js":"b53a6afdab","data/dil-pt.js":"9a18cd1a4c","data/dil-ru.js":"242609e6a9","data/dil-so.js":"cec8390206","data/dil-sq.js":"ac623476c3","data/dil-sv.js":"913eae44d1","data/dil-sw.js":"d36458a4dc","data/dil-ur.js":"dc5e4da5a8","data/dil-uz.js":"7e9b015613","data/dil-zh.js":"05cfb08dc4","data/meal-ara-en.js":"d75f042494","data/meal-ara-fr.js":"585ad3d528","data/meal-en/001.js":"2e41c6847a","data/meal-en/002.js":"3adf935d10","data/meal-en/003.js":"3f5677fef8","data/meal-en/004.js":"15886ae990","data/meal-en/005.js":"b5f8dae50c","data/meal-en/006.js":"409495ee4e","data/meal-en/007.js":"b78668186f","data/meal-en/008.js":"4cedfb00d2","data/meal-en/009.js":"3a1cb70e7e","data/meal-en/010.js":"38f0eae0cb","data/meal-en/011.js":"996c855daa","data/meal-en/012.js":"a5b8e334e8","data/meal-en/013.js":"1f5d439421","data/meal-en/014.js":"a92b9e701b","data/meal-en/015.js":"b5a55c3808","data/meal-en/016.js":"1f35f84ec2","data/meal-en/017.js":"4183a528ad","data/meal-en/018.js":"754ed4c07e","data/meal-en/019.js":"12ac44ce51","data/meal-en/020.js":"da57b93d05","data/meal-en/021.js":"1629d18516","data/meal-en/022.js":"1a4c5c5a69","data/meal-en/023.js":"19f00ef5aa","data/meal-en/024.js":"d5c8c98856","data/meal-en/025.js":"a82cd05ee5","data/meal-en/026.js":"94ca54fb3a","data/meal-en/027.js":"0bcb22bc71","data/meal-en/028.js":"c5362ff21e","data/meal-en/029.js":"8ce0f7c464","data/meal-en/030.js":"0ff274f9f2","data/meal-en/031.js":"7a0261a248","data/meal-en/032.js":"870155e7ab","data/meal-en/033.js":"c33173cd20","data/meal-en/034.js":"4c8fff18e9","data/meal-en/035.js":"720f209967","data/meal-en/036.js":"46d63ce684","data/meal-en/037.js":"806e975480","data/meal-en/038.js":"553db33df2","data/meal-en/039.js":"988ab7d1b4","data/meal-en/040.js":"91be0135b6","data/meal-en/041.js":"b882f85ce8","data/meal-en/042.js":"39e1dc6514","data/meal-en/043.js":"9e1324968b","data/meal-en/044.js":"e70619f1ff","data/meal-en/045.js":"b753f2511c","data/meal-en/046.js":"f68fb60496","data/meal-en/047.js":"3499eed012","data/meal-en/048.js":"3f94ab4c05","data/meal-en/049.js":"ce7ac13d59","data/meal-en/050.js":"6a3b885698","data/meal-en/051.js":"c135d709d1","data/meal-en/052.js":"8a8ba218b6","data/meal-en/053.js":"7e4cfa5126","data/meal-en/054.js":"999f19e8e8","data/meal-en/055.js":"1a75be059e","data/meal-en/056.js":"7358a870e4","data/meal-en/057.js":"90b69155c1","data/meal-en/058.js":"29ca90726f","data/meal-en/059.js":"31f98e70fc","data/meal-en/060.js":"0ce3f6a511","data/meal-en/061.js":"1ef727ea2d","data/meal-en/062.js":"60b50a58ab","data/meal-en/063.js":"3f5d9a16f3","data/meal-en/064.js":"6bd6ff28d9","data/meal-en/065.js":"76c86fa493","data/meal-en/066.js":"30385bfe59","data/meal-en/067.js":"9bee8ad0ab","data/meal-en/068.js":"53d63d10a8","data/meal-en/069.js":"824bd9f1d7","data/meal-en/070.js":"bde858d378","data/meal-en/071.js":"9212abd3d6","data/meal-en/072.js":"468afdd568","data/meal-en/073.js":"27b3402830","data/meal-en/074.js":"d47dd01fda","data/meal-en/075.js":"85b7185e4c","data/meal-en/076.js":"7d791e62d9","data/meal-en/077.js":"e4801c6616","data/meal-en/078.js":"171e1036bf","data/meal-en/079.js":"8af3298083","data/meal-en/080.js":"c9d6907de2","data/meal-en/081.js":"4da2756559","data/meal-en/082.js":"782f2cfe6c","data/meal-en/083.js":"e86316e576","data/meal-en/084.js":"dac58cbc3a","data/meal-en/085.js":"eae0257de6","data/meal-en/086.js":"f18ddc0cb8","data/meal-en/087.js":"6f03298f1f","data/meal-en/088.js":"be36b5eb44","data/meal-en/089.js":"a97e8bc999","data/meal-en/090.js":"6f93322908","data/meal-en/091.js":"a4d56eaf25","data/meal-en/092.js":"da956e9625","data/meal-en/093.js":"5e74c4e329","data/meal-en/094.js":"5f1cf94b1d","data/meal-en/095.js":"95afb6f495","data/meal-en/096.js":"2cd36c4d5a","data/meal-en/097.js":"6d0de58212","data/meal-en/098.js":"0fba4e518f","data/meal-en/099.js":"815d26cdef","data/meal-en/100.js":"fd55600566","data/meal-en/101.js":"61153913c2","data/meal-en/102.js":"e9f5851082","data/meal-en/103.js":"31e9f523dc","data/meal-en/104.js":"49b2c97f42","data/meal-en/105.js":"9c3d680708","data/meal-en/106.js":"7f4cbdac8c","data/meal-en/107.js":"8d9532cc72","data/meal-en/108.js":"258d268b4b","data/meal-en/109.js":"70eb7f1c64","data/meal-en/110.js":"3de4135574","data/meal-en/111.js":"f6bce7b5ba","data/meal-en/112.js":"25d210b13d","data/meal-en/113.js":"c178f53ef4","data/meal-en/114.js":"699ffb5ada","data/meal-fr/001.js":"67c33dd9a2","data/meal-fr/002.js":"9df49a837d","data/meal-fr/003.js":"038b358374","data/meal-fr/004.js":"9e35673b72","data/meal-fr/005.js":"b168b2b82f","data/meal-fr/006.js":"c78dee8577","data/meal-fr/007.js":"4f40111244","data/meal-fr/008.js":"679e55d578","data/meal-fr/009.js":"356a3f40fe","data/meal-fr/010.js":"0e21e0d2f3","data/meal-fr/011.js":"9c0cd92c47","data/meal-fr/012.js":"49dee239cf","data/meal-fr/013.js":"9eb436f642","data/meal-fr/014.js":"90c640a0fa","data/meal-fr/015.js":"d64963cf8a","data/meal-fr/016.js":"294083e637","data/meal-fr/017.js":"21ac5ac3dd","data/meal-fr/018.js":"5bd842905b","data/meal-fr/019.js":"61942ed05b","data/meal-fr/020.js":"3bc13bc91b","data/meal-fr/021.js":"ec687e9941","data/meal-fr/022.js":"28eedbd25a","data/meal-fr/023.js":"518d3c15c4","data/meal-fr/024.js":"7da646fe3d","data/meal-fr/025.js":"67427822cf","data/meal-fr/026.js":"04bb627ebf","data/meal-fr/027.js":"0254e25d93","data/meal-fr/028.js":"2c22f388bb","data/meal-fr/029.js":"7aa478458a","data/meal-fr/030.js":"8c7fa65a7e","data/meal-fr/031.js":"fe8b45f8f6","data/meal-fr/032.js":"6b50cf92c4","data/meal-fr/033.js":"0fb991169c","data/meal-fr/034.js":"172d23fa76","data/meal-fr/035.js":"7292c42756","data/meal-fr/036.js":"3c635a9289","data/meal-fr/037.js":"210f9eb54f","data/meal-fr/038.js":"69c2d9d085","data/meal-fr/039.js":"1650206832","data/meal-fr/040.js":"1434753867","data/meal-fr/041.js":"2456134a7f","data/meal-fr/042.js":"ef2fe2570c","data/meal-fr/043.js":"4b70d708e5","data/meal-fr/044.js":"0450060c84","data/meal-fr/045.js":"c8ede56661","data/meal-fr/046.js":"f89d7fcf32","data/meal-fr/047.js":"d19e48c2db","data/meal-fr/048.js":"2d722d9ed0","data/meal-fr/049.js":"0f1f9a1d74","data/meal-fr/050.js":"d87f73b999","data/meal-fr/051.js":"17fc239d43","data/meal-fr/052.js":"79e50f89a0","data/meal-fr/053.js":"f76e7e449f","data/meal-fr/054.js":"1a5d1edc61","data/meal-fr/055.js":"98440f7a5b","data/meal-fr/056.js":"2e49fcb9ad","data/meal-fr/057.js":"1386768b7d","data/meal-fr/058.js":"7a12288bdf","data/meal-fr/059.js":"f51893c44b","data/meal-fr/060.js":"d576c35e3b","data/meal-fr/061.js":"38ac60022d","data/meal-fr/062.js":"462d9f5690","data/meal-fr/063.js":"b8bc7c22ce","data/meal-fr/064.js":"a04ad85aec","data/meal-fr/065.js":"70a34348f7","data/meal-fr/066.js":"ee38593b98","data/meal-fr/067.js":"52bbe63089","data/meal-fr/068.js":"aabd1fa7b6","data/meal-fr/069.js":"1a325d9f14","data/meal-fr/070.js":"bb81c05527","data/meal-fr/071.js":"151af0f4dc","data/meal-fr/072.js":"b6481abc04","data/meal-fr/073.js":"0727003f67","data/meal-fr/074.js":"542599c616","data/meal-fr/075.js":"2c5ee31002","data/meal-fr/076.js":"d675e39c78","data/meal-fr/077.js":"a5f5e47ab9","data/meal-fr/078.js":"caf2883d32","data/meal-fr/079.js":"2436ff9929","data/meal-fr/080.js":"7523bf2a76","data/meal-fr/081.js":"dc6eca7bd2","data/meal-fr/082.js":"e48efe4793","data/meal-fr/083.js":"48a6d67828","data/meal-fr/084.js":"49d8250d12","data/meal-fr/085.js":"bafff87a81","data/meal-fr/086.js":"54b90fb446","data/meal-fr/087.js":"398ab54902","data/meal-fr/088.js":"e24e03281a","data/meal-fr/089.js":"5a58d2dc20","data/meal-fr/090.js":"c635ee9d02","data/meal-fr/091.js":"fb365fd9e1","data/meal-fr/092.js":"b402e30b53","data/meal-fr/093.js":"ce76b668ed","data/meal-fr/094.js":"e6d350591a","data/meal-fr/095.js":"427dcb61d0","data/meal-fr/096.js":"685e5aea5f","data/meal-fr/097.js":"f5c4eceb43","data/meal-fr/098.js":"79fd8cf52a","data/meal-fr/099.js":"6463e05ea2","data/meal-fr/100.js":"14fa7ee47d","data/meal-fr/101.js":"c062ae5e09","data/meal-fr/102.js":"fe945c2114","data/meal-fr/103.js":"a5015a5277","data/meal-fr/104.js":"bfaf65a7ea","data/meal-fr/105.js":"f88a9a8c94","data/meal-fr/106.js":"ca9f00e005","data/meal-fr/107.js":"e4cd9be5bb","data/meal-fr/108.js":"92676819e9","data/meal-fr/109.js":"e363504a41","data/meal-fr/110.js":"63f0c76788","data/meal-fr/111.js":"6045d97166","data/meal-fr/112.js":"e06b7d27de","data/meal-fr/113.js":"5a90c9c31d","data/meal-fr/114.js":"4642d7cdff","data/meal/am.sadiq.js":"d9c13d8427","data/meal/ar.muyassar.js":"44564e76a8","data/meal/az.musayev.js":"94cc6b6f89","data/meal/bn.bengali.js":"6993eb7727","data/meal/bs.korkut.js":"1527b8fba9","data/meal/de.bubenheim.js":"a37b7084a2","data/meal/dv.divehi.js":"66ccf32cd2","data/meal/es.garcia.js":"ae5c412533","data/meal/ha.gumi.js":"0b323e6507","data/meal/hi.hindi.js":"6596962ad1","data/meal/id.indonesian.js":"edb0fcb8c8","data/meal/it.piccardo.js":"254cd80fd8","data/meal/ku.asan.js":"1f66d9d975","data/meal/ml.abdulhameed.js":"b166c0444c","data/meal/ms.basmeih.js":"77c8376fdc","data/meal/nl.siregar.js":"50ca1e4432","data/meal/ps.abdulwali.js":"c49b80771a","data/meal/pt.elhayek.js":"f8b4dc956e","data/meal/ru.kuliev.js":"bdd0064286","data/meal/sd.amroti.js":"2bfe8fdb7b","data/meal/so.abduh.js":"564142e88a","data/meal/sq.ahmeti.js":"07281ab6ea","data/meal/sv.bernstrom.js":"6f0c5ac956","data/meal/sw.barwani.js":"b1b49b0012","data/meal/ta.tamil.js":"80cddbcb28","data/meal/th.thai.js":"3bf099e287","data/meal/tt.nugman.js":"81ce737fe5","data/meal/ug.saleh.js":"34d21e4d7e","data/meal/ur.junagarhi.js":"eec0d465fe","data/meal/uz.sodik.js":"076a311a1a","data/meal/zh.jian.js":"c95d3f4f8f"};
const C_UYG = 'sgn-uyg-' + SURUM;
const C_EK = 'sgn-ek-' + SURUM;
const C_SES = 'sgn-ses-v1';
const AYET_HOST = /(^|\.)everyayah\.com$/;      // tek ayet dosyaları (küçük): ilk dinlemede kaydedilir
const SURE_HOST = /(^|\.)mp3quran\.net$/;       // tam sure dosyaları (büyük): yalnız kullanıcı "İndir" derse
const ekAnahtar = (u) => u + '?v=' + (EK[u] || DIL[u]);
// dil dosyaları (EN/FR sözlük ve meal): yalnız o dili kullanan cihaza iner
// yeni arayüz dilleri: okunuş için meal-en, meal için o dilin Tanzil paketi de iner
const YENI = { ar: 'ar.muyassar', id: 'id.indonesian', ur: 'ur.junagarhi', bn: 'bn.bengali', ms: 'ms.basmeih', ru: 'ru.kuliev',
  de: 'de.bubenheim', es: 'es.garcia', pt: 'pt.elhayek', sq: 'sq.ahmeti', bs: 'bs.korkut', az: 'az.musayev', uz: 'uz.sodik', sw: 'sw.barwani',
  ha: 'ha.gumi', so: 'so.abduh', ps: 'ps.abdulwali', hi: 'hi.hindi', zh: 'zh.jian', ku: 'ku.asan', tt: 'tt.nugman', ug: 'ug.saleh',
  ta: 'ta.tamil', ml: 'ml.abdulhameed', th: 'th.thai', it: 'it.piccardo', nl: 'nl.siregar', sv: 'sv.bernstrom', am: 'am.sadiq',
  dv: 'dv.divehi', sd: 'sd.amroti' };
const dilListe = (d) => Object.keys(DIL).filter((u) => d && d !== 'tr' && (u.indexOf('-' + d + '/') >= 0 || u.endsWith('-' + d + '.js') ||
  (YENI[d] && (u.indexOf('meal-en/') >= 0 || u === 'data/meal/' + YENI[d] + '.js'))));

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
