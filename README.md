# Yılbaşı ağacı

Karakterlerden çizilen bir uzay ağacı. Linki açan süsünü seçer, adını yazar, dalına asar. Her yıl 1 Aralık'ta yeni bir ağaç dikilir (2026 Ay, 2027 Mars, 2028 Titan, 2029 Europa, sonra baştan); eskiler ufukta durmaya devam eder.

## Yayına alma

1. **Firebase projesi aç** (ücretsiz Spark planı yeter): <https://console.firebase.google.com> → proje oluştur → *Firestore Database* → veritabanı oluştur (production mode).
2. *Firestore → Rules* sekmesine `firestore.rules` içeriğini yapıştır ve yayınla.
3. *Project settings → Your apps → Web* ile bir web uygulaması ekle. Verilen `projectId` ve `apiKey` değerlerini `ayar.js` içine yaz. Bunlar gizli değildir; güvenliği kurallar sağlar.
4. *Authentication → Sign-in method* içinde Google'ı aç; *Settings → Authorized domains* listesine `pars519-tur.github.io` ekle.
5. GitHub'da *Settings → Pages → Deploy from a branch → main / root*.

6. Sitede ağaç listesinin altındaki "Onur girişi"ne bas. Ekranda çıkan kimliği Firebase'deki kurallarda `SAHIP_UID` yerine yaz ve yayınla.

`ayar.js` boşken site önizleme modunda çalışır ve süsler yalnızca o cihazda görünür.

## Her yıl

Yıl, gök cismi ve ağaç tarihten hesaplanır. Süs asma 1 Aralık - 15 Ocak arasında açıktır; sonra ağaç kilitlenir.

- Gizlilik: süsleri herkes, isim ve notları yalnızca sahibi görür (`notlar` koleksiyonu).
- Kalıcılık: `.github/workflows/arsiv.yml` süsleri, isimsiz olarak, `arsiv/<yıl>.json` dosyasına kaydeder. İsimleri sitede giriş yapıp "İsimleri ve notları indir" ile yedekle. Geçmiş yıllar önce buradan okunur; Firebase kapansa da ağaçlar kalır.
- İstenmeyen bir süsü silmek: Firebase konsolunda `agaclar/<yıl>/susler/<dal>` ve `notlar/<dal>` belgelerini sil. Geçmiş yıl ise `arsiv/<yıl>.json` içinden de çıkar.
- Yeni süs: `susler.js` listesine ekle. Var olan `id` değerlerini değiştirme.
- Yeni gök cismi: `sahne.js` içindeki `TEMALAR`.

## Deneme

`?ornek=40` uydurma süslerle gösterir, `?tarih=2028-12-20` ileri bir yılı açar.

Müzik: Mykola Leontovych, "Shchedryk / Carol of the Bells" (kamu malı beste). Buradaki düzenleme bu site için sentezlendi.
