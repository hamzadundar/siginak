/* Sığınak - şehir listesi (çevrimdışı). 81 il merkezi + dünya şehirleri.
 * Alanlar: ad, lat, lng, tz (standart UTC ofseti, saat), ys (yaz saati kuralı: 'AB' Avrupa, 'KA' ABD/Kanada, null yok),
 *          iana (saat dilimi adı), u ('TR' Türkiye, 'D' dünya)
 *
 * Yaz saati (DST) nasıl çözülür - SEHIR_OFSET(sehir, tarih):
 *  1) Şehir cihazın kendi saat dilimindeyse (iana aynı) cihazın o günkü ofseti kullanılır
 *     (-tarih.getTimezoneOffset()/60). Cihaz yaz saatini zaten bilir.
 *  2) Değilse ve tarayıcıda Intl saat dilimi verisi varsa (çevrimdışı da çalışır) o tarihteki gerçek ofset alınır.
 *  3) O da yoksa: tz + kural ('AB': Mart son pazar 01:00 UT -> Ekim son pazar 01:00 UT, 'KA': Mart 2. pazar -> Kasım 1. pazar).
 * Türkiye 2016'dan beri yıl boyu UTC+3, yaz saati yok.
 */
(function (g) {
  var T = 'TR', D = 'D', IST = 'Europe/Istanbul';
  var il = [
    ['Adana', 37.0000, 35.3213], ['Adıyaman', 37.7648, 38.2786], ['Afyonkarahisar', 38.7507, 30.5567],
    ['Ağrı', 39.7191, 43.0503], ['Amasya', 40.6499, 35.8353], ['Ankara', 39.9334, 32.8597],
    ['Antalya', 36.8969, 30.7133], ['Artvin', 41.1828, 41.8183], ['Aydın', 37.8560, 27.8416],
    ['Balıkesir', 39.6484, 27.8826], ['Bilecik', 40.1451, 29.9799], ['Bingöl', 38.8854, 40.4980],
    ['Bitlis', 38.4006, 42.1095], ['Bolu', 40.7350, 31.6061], ['Burdur', 37.7203, 30.2908],
    ['Bursa', 40.1885, 29.0610], ['Çanakkale', 40.1553, 26.4142], ['Çankırı', 40.6013, 33.6134],
    ['Çorum', 40.5506, 34.9556], ['Denizli', 37.7765, 29.0864], ['Diyarbakır', 37.9144, 40.2306],
    ['Edirne', 41.6771, 26.5557], ['Elazığ', 38.6810, 39.2264], ['Erzincan', 39.7500, 39.5000],
    ['Erzurum', 39.9043, 41.2679], ['Eskişehir', 39.7767, 30.5206], ['Gaziantep', 37.0662, 37.3833],
    ['Giresun', 40.9128, 38.3895], ['Gümüşhane', 40.4603, 39.4814], ['Hakkari', 37.5744, 43.7408],
    ['Hatay', 36.2021, 36.1600], ['Isparta', 37.7648, 30.5566], ['Mersin', 36.8000, 34.6333],
    ['İstanbul', 41.0082, 28.9784], ['İzmir', 38.4237, 27.1428], ['Kars', 40.6013, 43.0975],
    ['Kastamonu', 41.3887, 33.7827], ['Kayseri', 38.7312, 35.4787], ['Kırklareli', 41.7333, 27.2167],
    ['Kırşehir', 39.1425, 34.1709], ['Kocaeli', 40.7654, 29.9408], ['Konya', 37.8746, 32.4932],
    ['Kütahya', 39.4167, 29.9833], ['Malatya', 38.3552, 38.3095], ['Manisa', 38.6191, 27.4289],
    ['Kahramanmaraş', 37.5858, 36.9371], ['Mardin', 37.3212, 40.7245], ['Muğla', 37.2153, 28.3636],
    ['Muş', 38.7432, 41.5064], ['Nevşehir', 38.6939, 34.6857], ['Niğde', 37.9667, 34.6833],
    ['Ordu', 40.9839, 37.8764], ['Rize', 41.0201, 40.5234], ['Sakarya', 40.7569, 30.3781],
    ['Samsun', 41.2928, 36.3313], ['Siirt', 37.9333, 41.9500], ['Sinop', 42.0231, 35.1531],
    ['Sivas', 39.7477, 37.0179], ['Tekirdağ', 40.9781, 27.5115], ['Tokat', 40.3167, 36.5500],
    ['Trabzon', 41.0015, 39.7178], ['Tunceli', 39.1079, 39.5401], ['Şanlıurfa', 37.1591, 38.7969],
    ['Uşak', 38.6823, 29.4082], ['Van', 38.4891, 43.4089], ['Yozgat', 39.8181, 34.8147],
    ['Zonguldak', 41.4564, 31.7987], ['Aksaray', 38.3687, 34.0370], ['Bayburt', 40.2552, 40.2249],
    ['Karaman', 37.1759, 33.2287], ['Kırıkkale', 39.8468, 33.5153], ['Batman', 37.8812, 41.1351],
    ['Şırnak', 37.5164, 42.4611], ['Bartın', 41.6344, 32.3375], ['Ardahan', 41.1105, 42.7022],
    ['Iğdır', 39.9237, 44.0450], ['Yalova', 40.6500, 29.2667], ['Karabük', 41.2061, 32.6204],
    ['Kilis', 36.7184, 37.1212], ['Osmaniye', 37.0742, 36.2478], ['Düzce', 40.8438, 31.1565]
  ];
  // [ad, lat, lng, tz, ys, iana, ek]
  // ek (Diyanet 2026 yıllık tablolarıyla 365 gün karşılaştırıldı, namazvakitleri.diyanet.gov.tr):
  //   ya: yatsı açısı (Diyanet bu ülkelerde 16° kullanır; 17° yerine 16° ile 365 günün tamamı ≤1 dk)
  //   yz: ['AA-GG','AA-GG'] yüksek enlem yaz dönemi; Diyanet bu günlerde imsak/yatsıyı farklı bir yöntemle
  //       belirler (yöntem yayımlanmadığı için hesaplanmaz) -> uygulama uyarı gösterir
  //   fn: doğrulamada görülen başka fark notu;  di: Diyanet ilçe kimliği (takvim bağlantısı)
  var dunya = [
    ['Mekke', 21.4225, 39.8262, 3, null, 'Asia/Riyadh'], ['Medine', 24.4672, 39.6111, 3, null, 'Asia/Riyadh'],
    ['Kudüs', 31.7683, 35.2137, 2, 'AB', 'Asia/Jerusalem', {'fn': 'Yaz saatine geçiş günlerinde Diyanet takvimiyle 1 saat fark görülebilir.', 'di': '15148'}], ['Riyad', 24.7136, 46.6753, 3, null, 'Asia/Riyadh'],
    ['Lefkoşa', 35.1856, 33.3823, 2, 'AB', 'Asia/Nicosia'], ['Bakü', 40.4093, 49.8671, 4, null, 'Asia/Baku'],
    ['Tiflis', 41.7151, 44.8271, 4, null, 'Asia/Tbilisi'], ['Bişkek', 42.8746, 74.5698, 6, null, 'Asia/Bishkek'],
    ['Taşkent', 41.2995, 69.2401, 5, null, 'Asia/Tashkent'], ['Almatı', 43.2389, 76.8897, 5, null, 'Asia/Almaty', {'ya': 16}],
    ['Astana', 51.1694, 71.4491, 5, null, 'Asia/Almaty', {'ya': 16, 'yz': ['04-16', '08-29'], 'di': '14880'}], ['Aşkabat', 37.9601, 58.3261, 5, null, 'Asia/Ashgabat'],
    ['Moskova', 55.7558, 37.6173, 3, null, 'Europe/Moscow', {'ya': 16, 'yz': ['04-04', '09-12'], 'di': '22184'}], ['Kazan', 55.7963, 49.1088, 3, null, 'Europe/Moscow', {'ya': 16, 'yz': ['04-03', '09-06'], 'di': '16132'}],
    ['Saraybosna', 43.8563, 18.4131, 1, 'AB', 'Europe/Sarajevo', {'ya': 16}], ['Üsküp', 41.9981, 21.4254, 1, 'AB', 'Europe/Skopje'],
    ['Priştine', 42.6629, 21.1655, 1, 'AB', 'Europe/Belgrade'], ['Tiran', 41.3275, 19.8187, 1, 'AB', 'Europe/Tirane'],
    ['Sofya', 42.6977, 23.3219, 2, 'AB', 'Europe/Sofia'], ['Bükreş', 44.4268, 26.1025, 2, 'AB', 'Europe/Bucharest', {'ya': 16, 'yz': ['05-16', '07-25'], 'di': '15944'}],
    ['Atina', 37.9838, 23.7275, 2, 'AB', 'Europe/Athens'], ['Gümülcine', 41.1224, 25.4066, 2, 'AB', 'Europe/Athens'],
    ['Paris', 48.8566, 2.3522, 1, 'AB', 'Europe/Paris', {'ya': 16, 'yz': ['04-21', '08-21'], 'di': '13382'}], ['Rouen', 49.4432, 1.0999, 1, 'AB', 'Europe/Paris', {'ya': 16, 'yz': ['04-19', '08-24'], 'di': '13326'}],
    ['Lyon', 45.7640, 4.8357, 1, 'AB', 'Europe/Paris', {'ya': 16, 'yz': ['05-08', '08-02'], 'di': '13381'}], ['Strazburg', 48.5734, 7.7521, 1, 'AB', 'Europe/Paris', {'ya': 16, 'yz': ['04-20', '08-20'], 'di': '13384'}],
    ['Marsilya', 43.2965, 5.3698, 1, 'AB', 'Europe/Paris', {'ya': 16}], ['Berlin', 52.5200, 13.4050, 1, 'AB', 'Europe/Berlin', {'ya': 16, 'yz': ['04-13', '09-01'], 'di': '11002'}],
    ['Köln', 50.9375, 6.9603, 1, 'AB', 'Europe/Berlin', {'ya': 16, 'yz': ['04-17', '08-27'], 'di': '11019'}], ['Frankfurt', 50.1109, 8.6821, 1, 'AB', 'Europe/Berlin', {'ya': 16, 'yz': ['04-19', '08-25'], 'di': '11010'}],
    ['Münih', 48.1351, 11.5820, 1, 'AB', 'Europe/Berlin', {'ya': 16, 'yz': ['04-25', '08-15'], 'di': '11022'}], ['Hamburg', 53.5511, 9.9937, 1, 'AB', 'Europe/Berlin', {'ya': 16, 'yz': ['04-10', '09-05'], 'di': '11012'}],
    ['Londra', 51.5074, -0.1278, 0, 'AB', 'Europe/London', {'ya': 16, 'yz': ['04-16', '08-30'], 'di': '14096'}], ['Amsterdam', 52.3676, 4.9041, 1, 'AB', 'Europe/Amsterdam', {'ya': 16, 'yz': ['04-13', '09-01'], 'di': '13976'}],
    ['Rotterdam', 51.9244, 4.4777, 1, 'AB', 'Europe/Amsterdam', {'ya': 16, 'yz': ['04-14', '08-31'], 'di': '13980'}], ['Brüksel', 50.8503, 4.3517, 1, 'AB', 'Europe/Brussels', {'ya': 16, 'yz': ['04-17', '08-28'], 'di': '11915'}],
    ['Viyana', 48.2082, 16.3738, 1, 'AB', 'Europe/Vienna', {'ya': 16, 'yz': ['04-24', '08-16'], 'di': '11618'}], ['Zürih', 47.3769, 8.5417, 1, 'AB', 'Europe/Zurich', {'ya': 16, 'yz': ['04-29', '08-10'], 'di': '14547'}],
    ['Stockholm', 59.3293, 18.0686, 1, 'AB', 'Europe/Stockholm', {'ya': 16, 'yz': ['03-27', '09-20'], 'di': '14351'}], ['Kopenhag', 55.6761, 12.5683, 1, 'AB', 'Europe/Copenhagen', {'ya': 16, 'yz': ['04-05', '09-11'], 'di': '12618'}],
    ['Oslo', 59.9139, 10.7522, 1, 'AB', 'Europe/Oslo', {'ya': 16, 'yz': ['03-26', '09-21'], 'di': '15702'}], ['Roma', 41.9028, 12.4964, 1, 'AB', 'Europe/Rome', {'ya': 16}],
    ['Madrid', 40.4168, -3.7038, 1, 'AB', 'Europe/Madrid'], ['Dubai', 25.2048, 55.2708, 4, null, 'Asia/Dubai'],
    ['Doha', 25.2854, 51.5310, 3, null, 'Asia/Qatar'], ['Kuveyt', 29.3759, 47.9774, 3, null, 'Asia/Kuwait'],
    ['Amman', 31.9454, 35.9284, 3, null, 'Asia/Amman'], ['Bağdat', 33.3152, 44.3661, 3, null, 'Asia/Baghdad'],
    ['Tahran', 35.6892, 51.3890, 3.5, null, 'Asia/Tehran'], ['Kahire', 30.0444, 31.2357, 2, null, 'Africa/Cairo'],
    ['Kazablanka', 33.5731, -7.5898, 1, null, 'Africa/Casablanca', {'fn': 'Diyanet 2026 takviminde bazı dönemlerde 1 saat fark var (resmî saat uygulaması farkı).', 'di': '12806'}], ['Cezayir', 36.7538, 3.0588, 1, null, 'Africa/Algiers'],
    ['Tunus', 36.8065, 10.1815, 1, null, 'Africa/Tunis'], ['İslamabad', 33.6844, 73.0479, 5, null, 'Asia/Karachi'],
    ['Kabil', 34.5553, 69.2075, 4.5, null, 'Asia/Kabul'], ['Kuala Lumpur', 3.1390, 101.6869, 8, null, 'Asia/Kuala_Lumpur', {'fn': 'Diyanet 2026 takvimiyle bazı günlerde 1–2 dk fark var.', 'di': '15344'}],
    ['Cakarta', -6.2088, 106.8456, 7, null, 'Asia/Jakarta'], ['Tokyo', 35.6762, 139.6503, 9, null, 'Asia/Tokyo'],
    ['New York', 40.7128, -74.0060, -5, 'KA', 'America/New_York', {'ya': 16}], ['Washington', 38.9072, -77.0369, -5, 'KA', 'America/New_York', {'ya': 16}],
    ['Chicago', 41.8781, -87.6298, -6, 'KA', 'America/Chicago', {'ya': 16}], ['Dallas', 32.7767, -96.7970, -6, 'KA', 'America/Chicago', {'ya': 16}],
    ['Houston', 29.7604, -95.3698, -6, 'KA', 'America/Chicago', {'ya': 16}], ['Los Angeles', 34.0522, -118.2437, -8, 'KA', 'America/Los_Angeles', {'ya': 16, 'fn': 'Yaz saatine geçiş gününde Diyanet takvimiyle 1 saat fark görülebilir.', 'di': '8626'}],
    ['Toronto', 43.6532, -79.3832, -5, 'KA', 'America/Toronto', {'ya': 16}], ['Montreal', 45.5017, -73.5673, -5, 'KA', 'America/Toronto', {'ya': 16, 'yz': ['05-09', '08-01'], 'di': '9132'}],
    ['Sidney', -33.8688, 151.2093, 10, null, 'Australia/Sydney'], ['Johannesburg', -26.2041, 28.0473, 2, null, 'Africa/Johannesburg']
  ];
  var L = [], i;
  for (i = 0; i < il.length; i++) L.push({ ad: il[i][0], lat: il[i][1], lng: il[i][2], tz: 3, ys: null, iana: IST, u: T });
  for (i = 0; i < dunya.length; i++) {
    var c = dunya[i];
    var o = { ad: c[0], lat: c[1], lng: c[2], tz: c[3], ys: c[4], iana: c[5], u: D };
    if (c[6]) for (var k in c[6]) o[k] = c[6][k];
    L.push(o);
  }

  function cihazIana() {
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; }
  }
  function intlOfset(iana, t) {
    try {
      var f = new Intl.DateTimeFormat('en-US', { timeZone: iana, hourCycle: 'h23', year: 'numeric', month: '2-digit',
        day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
      var p = f.formatToParts(t), o = {};
      for (var j = 0; j < p.length; j++) o[p[j].type] = +p[j].value;
      var u = Date.UTC(o.year, o.month - 1, o.day, o.hour % 24, o.minute, o.second);
      return Math.round((u - Math.floor(t.getTime() / 1000) * 1000) / 60000) / 60;
    } catch (e) { return null; }
  }
  function sonPazar(y, m) { var d = new Date(Date.UTC(y, m + 1, 0)); d.setUTCDate(d.getUTCDate() - d.getUTCDay()); return d; }
  function nPazar(y, m, n) { var d = new Date(Date.UTC(y, m, 1)); d.setUTCDate(1 + (7 - d.getUTCDay()) % 7 + (n - 1) * 7); return d; }
  function kuralOfset(s, t) {
    var y = t.getUTCFullYear(), a, b;
    if (s.ys === 'AB') {
      a = sonPazar(y, 2).getTime() + 3600000; b = sonPazar(y, 9).getTime() + 3600000;
    } else if (s.ys === 'KA') {
      a = nPazar(y, 2, 2).getTime() + (2 - s.tz) * 3600000; b = nPazar(y, 10, 1).getTime() + (1 - s.tz) * 3600000;
    } else return s.tz;
    var x = t.getTime();
    return (x >= a && x < b) ? s.tz + 1 : s.tz;
  }
  // sehir için o tarihteki UTC ofseti (saat). tarih: Date (öğle saatini alır, gün içi geçiş sorununu önler)
  function ofset(s, tarih) {
    var t = tarih ? new Date(tarih.getFullYear(), tarih.getMonth(), tarih.getDate(), 12) : new Date();
    if (s.iana && s.iana === cihazIana()) return -t.getTimezoneOffset() / 60;
    var v = s.iana ? intlOfset(s.iana, t) : null;
    if (v !== null && !isNaN(v)) return v;
    return kuralOfset(s, t);
  }

  g.SEHIRLER = L;
  ofset.kural = kuralOfset;
  g.SEHIR_OFSET = ofset;
  g.SEHIR_BUL = function (ad) { for (var k = 0; k < L.length; k++) if (L[k].ad === ad) return L[k]; return null; };
})(typeof window !== 'undefined' ? window : this);
