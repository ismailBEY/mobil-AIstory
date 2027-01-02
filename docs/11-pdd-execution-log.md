# PDD Geliştirme Kaydı

Bu kayıt, dokümante edilen kullanıcı isteklerini, AI görevini, değişen modülleri ve doğrulama kanıtını gereksinimden koda/teste bağlar. Her yeni modül değişikliğinde ilgili prompt ve bu kayıt güncellenir.

| Sıra | İstek / görev prompt'u | Üretilen/değişen modüller | İnceleme ve doğrulama |
|---:|---|---|---|
| 1 | Mevcut İngilizce hikâye öğrenme ürününü Flutter mobil uygulamasına taşı; kelime kartlarını ve cümle yapısı kategorilerini kapsamdan çıkar. | `01-project-overview`, `09-functional-requirements`, mobil mimari ve ekran akışları | Kapsam her ekran ve prompt'ta kontrol edildi. |
| 2 | En az 15 ilişkili tablo, 15 ekran, uzaktan API, kimlik doğrulama/yetkilendirme, çoklu rol ve PDD dokümanları şartlarını karşıla. | `server/db.js`, `server/authMiddleware.js`, Flutter router, 21 ekran ve modül prompt'ları | SQLite migration sonrası 22 tablo; test DB'sinde learner/editor/admin/viewer izin kontrolleri. |
| 3 | Android derlemesinde Türkçe Windows yolunun yarattığı Gradle yol hatasını çöz; API/auth sorunlarını incele. | `android/gradle.properties`, API istemcisi, backend register/login doğrulaması | Unicode yolu kısaltan `Z:` sürücüsü üzerinden Android debug APK üretildi. |
| 4 | Yeni kayıt hatası ve gereksinim dokümanını kontrol et; PDD adımlarını eksiksiz ve adım adım uygula. | Auth ekranı, API ayar/rapor/paylaşım, rol bazlı yorum UI, deployment şablonu, CI, testler; eski kelime/Word Mastery API rotaları kaldırıldı | `dart analyze`, Flutter widget testi, Node syntax ve backend entegrasyon testleri çalıştırıldı. |

## Prompt uygulama standardı

Her görevde önce ilişkili `docs/modules/*.md` ve `docs/prompts/*.md` okunur. Değişiklik yalnızca kapsam içi dosyalara yapılır; model/API sözleşmesi, rol/izin, loading/error/empty davranışı ve test senaryosu birlikte değerlendirilir. İş bitiminde gerçek komut çıktısı/eksik platform doğrulaması kayda eklenir. AI tarafından önerilen kod inceleme ve test olmadan tamamlanmış sayılmaz.

## Güncel teslim hazırlığı

- PDD belgeleri mevcut Ollama hikâye akışına göre eşleştirildi. Önceki Gemini ve test kayıtları tarihsel bilgi olarak korunur.
- Rapor etiketi düzeltmesi ve sonraki test sonuçları aşağıdaki kayıtlarda yer alır.

## PDD belgelerinin yeniden üretim için ayrıntılandırılması

- 13 görev promptu ve 9 modül belgesi ortak 14 başlık altında yeniden düzenlendi. Ekran sırası, varsayılan değerler, rota geçişleri, veri alanları, örnek istekler ve kabul senaryoları eklendi.
- Kitaplık ve topluluk görevleri hikâye üretiminden ayrı tanımlandı. Raporlama etiketi daha sonraki düzeltmede oluşturulan hikâye sayımıyla eşleştirildi.
- Bu çalışma belge düzenlemesidir. Uygulama kodu değiştirilmedi ve sıfırdan yeniden üretim denemesi yapılmadı. Görsel benzerlik ve işlev eşdeğerliği için bağımsız bir üretim ve karşılaştırma gerekir.

## Rapor etiketi düzeltmesi

- `/activity` ekranındaki etiket “Bu hafta oluşturulan hikâye” olarak değiştirildi. Sunucunun rapor önerisi de oluşturma hedefini ifade ediyor.
- `storiesThisWeek` hesabı değişmedi. Son yedi gündeki kişisel hikâye oluşturma kayıtlarını saymaya devam ediyor.
- `node --check server/server.js` ve ASCII sürücü yolu üzerinden `flutter analyze --no-pub` başarılı. İlk analiz Unicode yolunda analiz sunucusu hatası verdi, ASCII yoldaki tekrar başarılı oldu. Canlı ekran doğrulaması yapılmadı.

## Gemini ve Android doğrulama kayıtlarının güncellenmesi

- Önceki Gemini üretimi ve emülatör giriş başarısı bildirimi ile bu oturumun gözlemleri `08-test-plan.md` içinde ayrı kaydedildi.
- Yerel API sağlık yanıtı başarılıydı. Android emülatörü bağlı, uygulama kurulu ve konteynerde iki üretim isteği başlangıç kaydı vardı. Yeni üretim veya giriş işlemi yapılmadı.
- Güncel uçtan uca başarı için ekran ve sonuç kanıtı bekleniyor. Bu kayıt tam cihaz kabul testi anlamına gelmez.

## Flutter otomatik test kapsamının genişletilmesi

- `test/learning_views_test.dart` eklendi. On yeni widget testi kontrollü API yanıtlarıyla çalışır.
- Toplam 11 test `flutter test --no-pub --reporter expanded` ile geçti. `flutter analyze --no-pub` sorun bildirmedi.
- Kapsam, test planında belirtilen ekran durumlarıyla sınırlıdır. Canlı cihaz ve gerçek AI üretimi bu testlerde çalıştırılmadı.

## Uzak backend erişimi kontrolü — 2026-12-29

- Yerel API sağlık yanıtı başarılıydı. Konteyner Ollama model listesine erişti.
- Yapılandırmada yayınlanmış HTTPS API adresi bulunamadı. Uzak erişim doğrulaması bekliyor.

## Android uçtan uca kabul akışı — 2026-12-29

- Emülatörde kayıt, giriş, hikâye üretimi, çift dilli okuyucu, beş soruluk test, sonuç, kitaplık ve rapor açıldı. Ayrıntılar `08-test-plan.md` içindedir.
- Yerel üretimde bir çıktı yeniden denendi. Çeviri anlatımı için iyileştirme ihtiyacı gözlendi.

## Yayın için dış ortama bağlı adımlar

- Bulut ortamı, kalıcı disk, `JWT_SECRET`, erişilebilir Ollama servisi ve HTTPS adresi barındırma ortamında yapılandırılmalıdır.
- Android release imzalama anahtarı ve mağaza yayın bilgileri dış platforma bağlıdır.
- GitHub Actions workflow'u hazırdır; workflow'un çalışması için proje bir GitHub deposuna gönderilmelidir.

## Test kayıtlarının güncellenmesi

- `08-test-plan.md` içindeki eski tek widget testi ifadesi güncel 11 testin kapsamına göre düzeltildi. Kontrollü yanıtlarla yapılan testler ve Android cihazda gözlenen akış ayrı belirtildi.
- Ollama için üç doğrulama testinin ayrı çalıştırıldığı ve mevcut `npm test` komutuna dahil olmadığı kaydedildi.
- Tüm rota matrisi, güncel tam backend çalıştırması, uzak HTTPS ve mağaza doğrulamaları bekleyen işler olarak işaretlendi. Bu belge düzenlemesinde yeni test çalıştırılmadı.
## Yeniden üretim denemesi sonrası belge güncellemesi

- Ayrı Flutter denemesinde giriş oturumu, okuyucu bilgileri, yorumlar ve rol düzenleme eksikleri görüldü. APK derlendi. Canlı API ve yan yana ekran kontrolü yapılmadı.
- 13 görev promptuna ve 8 modül belgesine davranış ve kabul ayrıntıları eklendi. Prompt standardı güncellendi.
- Bu değişiklik belge kapsamındadır. Yeniden üretim başarısı için yeni bir bağımsız deneme henüz yapılmadı.

## İkinci deneme sonrası prompt ayrıntıları

- Ayrı Flutter denemesindeki eksikler temel alınarak 13 promptun uygulama ve kabul sözleşmesi genişletildi. Oturum, üretim bekleme, okuyucu, yorumlar, rol yönetimi ve rapor akışları somutlaştırıldı.
- Prompt standardına ekran karşılaştırması ve hata durumları eklendi. Asıl uygulama kodu değiştirilmedi. Bu son değişikliklerin bağımsız üretim sonucu henüz ölçülmedi.

## Yeni proje ile üçüncü üretim denemesi

- Ayrı Android Flutter projesi güncel belgelerden oluşturuldu. APK derlendi. Analiz 14 bildirimle 1 çıkış kodu verdi.
- Doğrudan rol rotası, okuma konumu, bildirim mesajı, tarih biçimi ve geç üretim yanıtı için eksikler belirlendi. Canlı API ve görsel karşılaştırma yapılmadı.
- 13 promptta kabul ayrıntıları genişletildi. Yeni belge değişiklikleriyle tekrar üretim henüz yapılmadı.

## Son kabul koşulları güncellemesi

- Önceki denemede giriş görünümü farklıydı ve filtre testi başarısızdı. Deneme projesindeki filtre düzeltmesi cihazda yeniden doğrulanamadı.
- 13 görev promptu, 9 modül bağlantısı ve prompt standardı güncellendi. Oturum, rol, bildirim, moderasyon, görsel karşılaştırma ve uzak ortam için kabul koşulları açıklandı.
- Bu güncelleme belge değişikliğidir. Yeni bir uygulama üretimi veya cihaz testi bu aşamada çalıştırılmadı.

## Bağımsız üretim sözleşmesi güncellemesi

- 31 Aralık denemesinde Android derleme ve kayıt/giriş geçti. Filtre, ayarlar, okuyucu ve bildirim örnek veri testleri geçti. Canlı üretim testi zaman aşımına uğradı. Giriş görsellerinde fark görüldü.
- 13 prompt ve 9 modül bağımsız üretim sözleşmesine bağlandı. Kaynak sınırı, ekran ölçüleri, canlı üretim ve doğrulama ayrımları açıklandı.
- Bu değişiklik sonrası yeni üretim veya cihaz testi çalıştırılmadı. Önceki sonuçlar yeni promptların başarı kanıtı değildir.

## Kod standardı ve modül sözleşmeleri

- docs/15-coding-standards.md eklendi. 13 görev promptu, 9 modül ve prompt şablonu yöntem adları, dosya sorumlulukları, görünüm ve kabul senaryolarıyla güncellendi.
- Belge değişikliğidir. Yeni üretim ve cihaz testi bu aşamada çalıştırılmadı.

## Teknik sözleşme düzenlemesi

- Prompt standardı ve şablonu güncellendi. 13 görev promptu tekrarlar azaltılarak dosya/yöntem, ekran ağacı, veri, durum ve test sözleşmeleriyle yeniden yazıldı.
- Bu belge değişikliğinden sonra sıfırdan üretim veya cihaz testi çalıştırılmadı.

## Prompt durum ve kabul sözleşmeleri

- 13 görev için sınıf alanları, durum geçişleri, doğrudan rota davranışı ve kabul örnekleri ayrıntılandırıldı.
- Prompt standardına asenkron yaşam süresi, veri örnekleri ve istek sayısı kontrolleri eklendi.
- Bu çalışma belge güncellemesidir. Yeni uygulama üretimi veya cihaz testi çalıştırılmadı.

## Üretim, bildirim ve kabul sözleşmelerinin genişletilmesi

07 Ollama üretim ve hata davranışı, 08 bildirim olayları, 10 ekran kabul matrisi, 11 ortam bazlı teslim ölçütleri ayrıntılandırıldı. İlgili modüller ve ortak belgeler eşleştirildi. Bu tur belge düzenlemesidir. Yeni uygulama üretimi ve canlı test çalıştırılmadı.

## Uygulama eksiklerine dönüş

Bildirim tercihi ve aynı olayın tekrarını önleme uygulandı. Bildirim yazma hatası başarılı öğrenme işlemini etkilemez. Yerel backend ve Flutter testleri geçti. Canlı model ve cihaz kabulü bekliyor.

## Mobil görünüm test kapsamı

11 widget testi eklendi. Toplam 22 test ve Flutter analiz başarılı. Gerçek cihaz ve canlı API kontrolü bu turda yapılmadı.

## Canlı Ollama ve gezinme testleri

Yerel model biçim doğrulaması geçti. 14 cümle, 5 soru ve 3 bilgi maddesi alındı. Örnek soruda zayıf seçenek gözlendi. İki gezinme testi eklendi; toplam 24 Flutter testi ve analiz geçti. Android ve uzak ortam doğrulanmadı.

## Android kabul akışı

Docker ve Ollama ile güncel x86_64 debug APK üzerinde kayıt, giriş, üretim, okuyucu, quiz, sonuç ve kitaplık gözlendi. Çeviri ve soru kalitesinde iyileştirme ihtiyacı var. Ayrıntılar docs/08-test-plan.md içindedir.

## Android topluluk ve rapor akışı

Paylaşım, keşifte görünme, yorumun yeniden açılışta korunması, öğrenme raporu ve bildirim okundu durumu emülatörde doğrulandı. Yönetim akışı bekliyor.

## İçerik kalitesi iyileştirmesi

Çeviri ve soru yönergeleri güncellendi, tekrar ve dolgu seçeneği kontrolleri eklendi. Canlı denemede anlamsal hatalar sürdü. Ek çeviri turu yarar sağlamadığı için kaldırıldı. Son tek aşamalı sürümün testleri yerelde çalıştırıldı.

## Soru dayanağı denemesi

Kaynak cümle indeksi denendi. Canlı örnekte anlam uyuşmazlıkları ve uzun yeniden üretim görüldü. Deney kaldırıldı, sonuç docs/08-test-plan.md içine kaydedildi.

## Ekran boyutu kontrolleri

İki ekran boyutunda büyük metinle kayıt, hikâye formu ve ayarlar testleri eklendi. Flutter analiz ve 26 test geçti. Tüm rotalar için kapsam henüz tamamlanmadı.

## Topluluk yorumlarını yeniden yükleme

Yorum yüklemesi tekrar denendiğinde eski hata durumu temizlenir. Örnek yanıtlarla regresyon testi eklendi. Flutter analiz ve 27 test geçti. Canlı yönetim akışı bu turda doğrulanmadı.

## Kullanıcı ekranlarının boyut kontrolü

14 kullanıcı ekranı iki boyutta ve büyük metinle örnek veriler üzerinden açıldı. Flutter analiz ve 29 test geçti. Kontrol açılış ve yerleşim hatalarıyla sınırlıdır. Gerçek cihaz ve tüm etkileşimler doğrulanmadı.

## Küçük ekranda quiz ve yeniden yükleme

Beş sorunun küçük ekranda kaydırılarak kullanılabilirliği test edildi. Okuyucu ve quiz ekranlarında başarılı yeniden yükleme sonrası eski hata durumunun kalması düzeltildi. Flutter analiz ve 31 test geçti. Gerçek cihaz doğrulaması yapılmadı.

15 hikâyelik kitaplıkta son öğeye kaydırma testi eklendi. Son doğrulamada 32 Flutter testi geçti.

## Android okuyucu ve quiz kabulü

Güncel debug APK emülatöre kuruldu. Kitaplıktan okuyucuya ve beş soruluk quize geçiş, seçim, sonuç ekranı ve yeniden deneme gözlendi. Sonuç 0/5 idi. Eski içerikte soru kalitesi sorunları görüldü. Bağlantı kesintisi doğrulanmadı. Ayrıntılar docs/08-test-plan.md içindedir.

## Bağlantı hatasından dönüş

Dokuz ekranda örnek yanıtlarla yeniden yükleme kontrol edildi. Eski hata durumları temizlendi ve iki forma ilk yükleme için tekrar deneme eklendi. Flutter analiz ve 41 test geçti. Cihaz ağı değiştirilmedi.

## Quiz puanı doğrulaması

Puan ve XP hesabı ortak bir fonksiyona taşındı. Beş soruda tüm doğru sayıları için birim testleri, sonuç ekranı için dört örnek eklendi. 14 Node ve 45 Flutter testi geçti. Eski soruların içerik doğruluğu bu turda doğrulanmadı.

## Android release paketi

x86_64 release APK 19,6 MB olarak derlendi. Gradle release tipi hâlâ debug imzasını kullanıyor. İmzalı mağaza paketi ve release cihaz kabulü tamamlanmış sayılmaz.

## Android topluluk okuma

Emülatörde Keşfet listesinden paylaşılan hikâyeye geçildi. İki dilde metin ve yorumlar yüklendi. Yorum gönderme ve moderasyon bu gözlemde yapılmadı.

## Android profil ve rapor

Profil bilgileri ve öğrenme raporu emülatörde açıldı. Hikâye/test sayıları, XP, seri ve son test sonuçları göründü. Son test 0/5 olarak kaydedildi.

## Ayarlar ekranı hata düzeltmesi

Emülatörde Türkçe dil etiketiyle dropdown çökmesi gözlendi. Desteklenen dillerin backend etiketlerine eşlemesi eklendi. Flutter analiz ve 46 test geçti, APK derlendi. Emulator alanı dolu olduğundan güncel APK kurulamadı ve düzeltme cihazda teyit edilemedi.

## Android bildirim görünümü

Bildirim listesinde hikâye ve quiz olayları emülatörde görüntülendi. Son quiz sonucu 0/5 olarak listelendi. Bu turda bildirim durumu değiştirilmedi.

Ayarlar düzeltmesi güncel x86_64 release APK ile emülatörde tekrar açıldı. Dil seçimi ve diğer ayarlar göründü, ekran çökmedi. Uygulama verileri korundu. Paket debug anahtarıyla imzalı olduğundan mağaza sürümü değildir.

## Android hikâye formu

Release APK üzerinde üretim formu ve boş konu doğrulaması gözlendi. Beklenen uyarı gösterildi.

## Android kitaplık arama

Release APK arama alanında “cat” sorgusu konu başlığı eşleşmesi olmadığı için boş durum gösterdi. Filtrenin mevcut konu alanı üzerinde çalıştığı gözlendi.

Kitaplık arama ekranında A1 filtresi seçildi ve A1 düzeyindeki dört kayıt gösterildi.

## Android lider tablosu

Emülatörde release uygulaması beş kayıt ve XP sıralamasını yükledi. En yüksek değer 324 XP idi. Kişi adları günlük kaydına alınmadı.

## Android profil adı doğrulaması

Release uygulamasında profil düzenleme ekranına iki karakterli kullanıcı adı girildi. Kaydetme işlemi “Kullanıcı adı 3–32 karakter olmalı.” uyarısı verdi; ekran açık kaldı ve profil kaydı değişmedi. İstemci doğrulaması API güncelleme çağrısından önce çalıştı.

## Android profil adı üst sınırı

Emülatörde profil adı alanında 32 karakter varken 33. karakter denendi; sayaç 32/32 kaldı. Test sırasında oluşan 32 karakterli kullanıcı adı özgün `iso123` değeriyle geri değiştirildi ve profil ekranında doğrulandı. Alan `maxLength: 32` kullanıyor, kaydetme metodu da 3–32 karakter doğrulaması yapıyor.

## Android boşluklu profil adı doğrulaması

Profil düzenlemede üç boşluk girilince kaydetme “Kullanıcı adı 3–32 karakter olmalı.” uyarısını verdi; `trim()` sonrası değer boş kaldı. Profil adı değişmedi. Özgün `iso123` değeri geri kaydedilip profil ekranında doğrulandı.

## Android profil adı geçerli alt sınırı

Emülatörde üç karakterli `abc` değeri kaydedildi ve düzenleme ekranı yeniden açıldığında aynı değer yüklendi. Sonra test hesabının özgün `iso123` adı geri kaydedilip tekrar yüklenerek doğrulandı. Profil adı sınır turu tamamlandı: 2 karakter/boşluk reddedildi, 32 karakter kabul edildi, 33. karakter `maxLength` ile engellendi ve 3 karakter kabul edildi.

## Profil adı güncelleme sonrası yenileme

Profil düzenlemeden dönünce profil ana ekranının eski adı gösterdiği emülatörde fark edildi. Başarılı kayıt sonrası dönüşte profil verisi yeniden yükleniyor. Yeni release APK’da `iso123` → `xyz` değişikliği ana ekranda ad ve avatar baş harfi olarak anında göründü; `iso123` geri yüklenip doğrulandı. Widget regresyon testi eklendi. Flutter analiz temiz, 47 test geçti.

## Android topluluk yorum alanı boş gönderim

Keşfet listesindeki paylaşılan “A lost cat” hikâyesinin yorum alanı açıldı. Boş içerikle gönder düğmesine basınca ekranda yorum veya başarı mesajı oluşmadı. Kodda `trim()` sonrası boş metin için POST isteğinden önce dönüş var. Gerçek yorum gönderilmedi.

## Android topluluk yorum uzunluğu sınırı

Yorum alanında uzun taslakla sayaç 2000/2000'e ulaştı; daha fazla karakter alana eklenmedi. Taslak gönderilmeden ekrandan çıkılarak temizlendi. Yorum yayımlanmadı.

## Android topluluk yorumu gönderimi

Kullanıcı onayıyla test yorumu gönderildi. Android metin girişi Unicode karakterleri beklenmedik biçimde yüzde koduna çevirdi ve ilk yorum bozuk içerikle kaydedildi. Kullanıcının kararıyla bu kayıt bırakıldı. Ardından `Test yorumu - dogrulama amacli.` gönderildi; “Yorum eklendi.” bildirimi ve yeni satır emülatörde görüldü. Moderasyon yapılmadı.

## Android kitaplık aşağı çekerek yenileme

Emülatörde kitaplık listesinin üstünden aşağı çekildi. Hikâyeler ekranda kaldı ve hata görünmedi. İşlem yeni kayıt eklemeden mevcut listeyi yeniledi.

## Android tema tercihi uygulama ve kalıcılık

Koyu tema ayarı kaydediliyor ancak uygulama görünümünü değiştirmiyordu. Kaydedilmiş tercihi uygulama açılışında okuyan, ayar kaydedilince yenilenen genel tema sağlayıcısı ve açık/koyu tema tanımları eklendi. Release APK yeniden başlatıldığında koyu görünüm yüklendi. Ayar `Sistem` olarak geri kaydedildi ve açık görünüm doğrulandı. Analiz temiz, 47 Flutter testi geçti.

## Android bildirim tercihi kalıcılığı

Emülatörde bildirim tercihi kapatılıp kaydedildi; uygulama yeniden açılınca kapalı olarak yüklendi. Tercih tekrar açıldı, kaydedildi ve uygulama yeniden başlatıldıktan sonra açık olduğu görüldü. Başlangıç değeri korundu.

## Android öğrenme seviyesi ve ana dil tercihi kalıcılığı

Ayarlar ekranında öğrenme seviyesi A2 ve ana dil English olarak değiştirildi, kaydedildi ve uygulama yeniden başlatıldı. Değerler yeniden açılan ayarlar ekranında korundu. Ardından test hesabının önceki A1 ve Turkish tercihleri geri yüklendi; yeniden başlatma sonrası A1, Turkish, Sistem teması ve bildirimlerin açık olduğu doğrulandı.

## Backend otomatik test paketi — 2027-01-01

`server/` dizininde `npm test` çalıştırıldı. `server.test.js`, `ollamaStoryService.test.js`, `learningNotifications.test.js` ve `quizScoring.test.js` içindeki 14 testin tamamı geçti (0 başarısız, 0 atlanan). Paket auth ve rol izinleri, Ollama çıktı doğrulaması, bildirim tercih/tekrar kontrolü ve quiz puanlamasını kapsadı. Tüm API rota matrisi, migration/rate-limit senaryoları ve uzak HTTPS ortamı bu test sonucuyla doğrulanmış sayılmaz. Supabase bağlantısı yapılmadı.

## Responsive ekran kontrolü — 2027-01-01

Responsive Flutter testi 320×640 ve 800×1000 boyutlarında çalıştırıldı; altı test geçti. Büyük metin ile öğrenme ekranları ve formlar, ayrıca küçük ekranda kitaplık listesi ve quiz etkileşimi doğrulandı. Android emülatörünün ölçüsü 400×800 dp olacak şekilde değiştirildi; ana sayfa ve profil ekranında görsel taşma görülmedi. Sonrasında emülatörün özgün 1080×2400 / 420 dpi ayarı geri yüklendi. Diğer tüm rotalar/platformlar bu canlı kontrolde kapsanmadı.

## Backend rota kapsamı incelemesi — 2027-01-01

`server/server.js` içindeki 41 HTTP rota tanımı test dosyalarıyla karşılaştırıldı. Otomatik paket auth kayıt/giriş, ayar/rapor, hikâye ve quiz, ilerleme, yer imleri, yorum/moderasyon, bildirim ve bazı rol akışlarını kapsıyor; Ollama doğrulama, bildirim üretimi ve quiz puanlaması yardımcı testleri de var. İlk incelemede eksik görünen auth/profil akışları sonraki turda entegrasyon testine eklendi. 2027-01-01 tamamlamasında partner, mesaj, bot, çeviri, lider tablosu ve hikâye üretimi rotaları da deterministik test servisleriyle çağrıldı. Kapsam her rotanın temel yolunu içeriyor; her olası doğrulama/hata/rol kombinasyonunu değil.


## Hesap API rotaları için entegrasyon testleri — 2027-01-01

Geçici SQLite entegrasyon testine auth/me, profil adı, avatar ekleme/silme ve parola değiştirme akışları eklendi. Yanlış/eksik veri ve geçerli akışlar doğrulandı. İlk test denemesinde iki beklenti düzeltildi: API hatalı girişte 401 değil 400 döndürüyor ve profil adı değişince yeni adla giriş yapılmalı. Son `npm test` çalıştırmasında 14/14 test geçti.


## Kalan backend rotalarının entegrasyon testleri — 2027-01-01

Test alt süreci için `testServiceMocks.js` eklendi; story, chat ve translation servislerini kontrollü sonuçlarla taklit ediyor. Partner listesi, mesaj gönderme/okuma, bot sohbeti, çeviri ve lider tablosu başarı akışları; boş istek ve servis hataları; hikâye üretiminin geçersiz girdi, sağlayıcı hatası ve başarılı kayıt akışı test edildi. Başarılı üretim sonucu 12 cümle, 5 soru ve API’de kaydedilmiş soru listesiyle doğrulandı. Auth/me için hatalı bearer token reddi eklendi. Tüm 41 rota tanımı en az bir temel çağrı ile kapsanıyor; bu canlı model entegrasyonu veya bütün rol/hata kombinasyonlarının eksiksizliği anlamına gelmiyor. Son `npm test`: 14/14 geçti.

## Supabase PostgreSQL ve yerel API bağlantısı — 2027-01-01

Supabase `ing-hikaye` projesinde migration çalıştırıldı; 22 tablo, 4 rol, 21 izin, 42 rol-izin bağlantısı ve 22/22 tabloda RLS açık olduğu doğrulandı. Node API Postgres adaptörü ve Docker Compose ortam değişkenleriyle bağlandı. Yerel health kontrolü, hesap girişi ve hikâye üretimi geçti; üretilen hikâye Supabase `stories` tablosunda görüldü. Docker API'nin Windows'taki Ollama'ya erişmesi için `OLLAMA_BASE_URL=http://host.docker.internal:11434` ayarlandı ve `llama3.1:latest` erişimi doğrulandı.

Aynı backend test senaryosu geçici PostgreSQL 16 üzerinde koşturuldu. Hikâye silme sırasında quiz cevaplarının FK kısıtı isteği engelledi; `20270101191000_quiz_answer_cascade.sql` ile cevap silme kuralı eklendi. Migration hem geçici hem canlı Supabase veritabanında uygulandı. Postgres koşusunda `npm test`: 14/14 geçti.

Docker volume'daki SQLite veritabanı yedeklenip kuru denemede sayıldı. Dört eski kullanıcı hesabı ve yedi hikâye ile ilişkili çeviri, soru/şık, quiz, okuma ilerlemesi, paylaşım, yorum, bildirim ve XP kayıtları bulundu. Supabase'teki iki mevcut hesaptan hiçbiri eski kullanıcı adı/e-postasıyla eşleşmedi. `migrateSqliteDataToPostgres.js` kayıt ID'lerini ve bağımlılıklarını eşleyerek veriyi tek transaction içinde aktardı; tekrar çalıştırmayı kaynak hash'iyle engelledi. Supabase'te kullanıcı/hikâye/soru/quiz cevap ilişkileri kontrol edildi ve yetim kayıt bulunmadı. Yerel SQLite yedeği Git'e eklenmedi. HTTPS API dağıtımı, uzak cihaz kabul testi ve güncel Actions sonucu bekliyor. Veritabanı parolası repoya eklenmedi.

## Gemini sağlayıcısı ve Render Free hazırlığı — 2027-01-01

- `STORY_PROVIDER` seçimi eklendi. Yerel ayar Ollama'yı korur; Render Blueprint Gemini'yi seçer. Gemini sağlayıcısı aynı hikâye biçimi doğrulamasını uygular: 12–15 İngilizce cümle, Türkçe çeviri, beş anlamlı soru, soru başına dört seçenek ve öğrenme bilgileri.
- `server/storyService.test.js` ile Gemini yanıt biçimi ve hatalı çıktı yeniden denemesi test edildi. Ollama varsayılanı ve Gemini test sağlayıcısı ile backend test paketi ayrı ayrı 16/16 geçti. Docker Compose yapılandırması doğrulandı.
- `render.yaml`, Docker sağlık kontrolü, Render ortam değişkenleri, README ve mimari/test belgeleri eklendi/güncellendi. `DATABASE_URL` ile `GEMINI_API_KEY` Render panelinde kullanıcı tarafından girilecek; gizli değerler repoya yazılmadı.
- Gerçek Gemini API çağrısı ve Render yayını yapılmadı. Yayın URL'si, canlı health kontrolü ve Flutter uzak API kabul testi bekliyor.

## Render yayını ve uzak emülatör doğrulaması — 2027-01-01

- Render Blueprint `ing-hikaye-api` servisini oluşturdu. `https://ing-hikaye-api.onrender.com/api/health` HTTP 200 döndürdü.
- Windows'taki Türkçe karakterli OneDrive yolu Android araçlarında APK okuma hatası verdi. Mevcut klasöre dokunmadan GitHub'dan `C:\src\ing_hikaye_flutter` konumuna ASCII yol kopyası alındı; burada `flutter analyze --no-pub` temiz geçti ve uzak API define'ı ile debug APK build/run başarılı oldu.
- Emülatör Render API'ye bağlandı. Oturum açma, Gemini hikâye üretimi, kitaplık listesi, hikâye/quiz verilerinin yüklenmesi ve quiz sonuç/XP ekranı kullanıcı tarafından doğrulandı. Uzak akış çalışıyor.
- GitHub Actions `a3042d2` koşusunda backend ve iOS işleri geçti, Android `flutter analyze` işi başarısız oldu. Yerel analiz temiz olduğundan CI ayrıntılı logu görülmeden kök neden belirlenemez; Android CI ve Flutter test/build adımları tekrar yeşil doğrulanmalı.
- Tam rota/rol/hata kabul matrisi, release imzası ve iOS cihaz testi sürüyor. Render Free ilk istekte soğuk başlatma gecikmesi gösterebilir; Gemini anahtarının AI Studio proje katmanı kullanım maliyetini belirler.

## Flutter 3.50 material_ui geçişi ve Android CI düzeltmesi — 2027-01-01

- GitHub Actions `a3042d2` koşusunda Android analiz adımı, 14 deprecated `package:flutter/material.dart` info uyarısı yüzünden başarısızdı. Backend ve iOS işleri aynı koşuda geçti.
- `lib/` ve `test/` içindeki 14 import `package:material_ui/material_ui.dart` olarak değiştirildi; `material_ui` doğrudan `pubspec.yaml` bağımlılığına alındı.
- `flutter analyze --no-pub` temiz; `flutter test --no-pub` 47/47 geçti; `flutter build apk --debug --dart-define=API_BASE_URL=https://ing-hikaye-api.onrender.com/api` başarılı.
- Başlangıçta bu değişiklik pushlandıktan sonraki Actions sonucu bekleniyordu; takip sonucu aşağıdaki Android araç sürümü kaydında güncellendi.

## Android CI derleme aracı sürüm düzeltmesi — 2027-01-02

- `205d094` koşusunda Flutter analyze ve 47 Flutter testi geçti; Android APK derlemesi AGP 9.1.0 yetersiz olduğu için Flutter 3.50 doğrulamasında durdu. Flutter'ın resmî alt sınırı AGP 9.1.1, Gradle 9.3.1 ve uygulanan KGP için 2.4.10 olarak kontrol edildi.
- `android/settings.gradle.kts` AGP 9.1.1 ve KGP 2.4.10'a yükseltildi. Gradle wrapper 9.3.1 zaten Flutter'ın minimumunu karşılıyor; 9.5.0 altındaki uyarı build hatası değil.
- Yerel APK derlemesi yeni sürüm ilk yapılandırmasında uzun süre çıktı vermedi; doğrulama tamamlanmadan durduruldu.
- `c8e96a9` commit'indeki GitHub Actions koşusu tamamlandı: `flutter-android`, `backend`, `ios` üçü de başarılı. Android analiz, 47 Flutter testi ve CI debug APK derlemesi geçti.

## Backend rol/izin matrisi testi — 2027-01-02

- `server.test.js` içine dört rolün (admin, editor, learner, viewer) 29 korumalı endpoint/permission probunu ekledim. 116 denemede beklenen izinli/403 davranışı doğrulandı; geçersiz gövdeler ve var olmayan ID'ler kullanıldığı için test içerikleri değiştirmedi.
- `npm test`: 16/16 test geçti. Test süitindeki mevcut API senaryosu 41 rotanın temel akış kontrollerini sürdürür.
- 21 izin kataloğundan `story:moderate` ve `user:update` şu an hiçbir endpoint'te kullanılmıyor. Bu iki yetki için davranış tanımlı değil; tamamlanmış izin matrisi gibi raporlanmıyor.

## Android release imza yapılandırması — 2027-01-02

- Release build `android/key.properties` içindeki keystore yolu, alias ve parolaları kullanacak şekilde düzenlendi. Release görevi için dosya yoksa açık yapılandırma hatası verir; debug CI görevleri bu ayardan etkilenmez.
- `android/key.properties.example` eklendi; `.gitignore` zaten gerçek properties dosyasını ve keystore uzantılarını yok sayıyor.
- Gerçek upload keystore'u oluşturulmadı ve imzalı release APK/AAB üretilmedi. Bu değerler kullanıcıya ait özel imza anahtarı olduğundan yerel olarak oluşturulmalı; devamında release build kontrol edilecek.
- Değişiklik sonrası Windows'ta debug APK build uzun süre çıktı vermediği için iptal edildi. `c90b32d` GitHub Actions koşusunda Android, backend ve iOS işleri başarılı; Android debug APK build geçti. Release key dosyası olmadığı için imzalı release paketi hâlâ doğrulanmadı.

## Android imzalı App Bundle doğrulaması — 2027-01-02

- Android Studio'nun eski OneDrive klasöründen ayrı, ASCII yollu `C:\src\ing_hikaye_flutter` kopyasında Java 21 kullanılarak Release App Bundle derlendi.
- `flutter build appbundle --release --no-pub --dart-define=API_BASE_URL=https://ing-hikaye-api.onrender.com/api --verbose` başarılı tamamlandı. `build/app/outputs/bundle/release/app-release.aab` 50.2 MB üretildi.
- `jarsigner -verify` AAB imzasını doğruladı. Gerçek `android/key.properties` ve upload keystore Git tarafından yok sayılıyor; ikisi de depoya eklenmedi.
- Bu sonuç imzalı AAB üretimini doğrular; Google Play'e yükleme, Play Console yapılandırması ve gerçek mağaza kurulumu henüz yapılmadı.

## PDD ortam ve sağlayıcı tutarlılığı — 2027-01-02

- Eski güncel-durum ifadeleri Render dağıtımını, Supabase Postgres bağlantısını ve test sonuçlarını geride bırakmıştı. README, proje özeti, mimari, veri modeli, izlenebilirlik ve fonksiyonel gereksinim durumları güncel doğrulamayla eşitlendi.
- Görev 02 veri promptu SQLite/Postgres ortam ayrımını, Postgres migration'larını ve gizli bağlantı değerlerinin backend'de kalmasını açıklar. Görev 07 ve story-learning modülü yerel Ollama ile Render Gemini sağlayıcılarının ortak çıktı sözleşmesini tanımlar. Görev 10/11 test ve dağıtım promptları güncel sağlayıcı, AAB ve ortam kabul adımlarını kullanır.
- Mevcut API'deki kullanılmayan `story:moderate`/`user:update` izinleri, tamamlanmamış tam ekran durum matrisi, kör yeniden üretim ve auth/AI rate limit (web varsa CORS allowlist) açık iş olarak bırakıldı; uygulanmış gibi gösterilmedi.
- Öğrenci proje adı, açıklaması ve GitHub bağlantısının ders Excel'ine girildiği kullanıcı tarafından tamamlandı olarak bildirildi; Excel dosyası depo dışında tutulur.
- Bu tur yalnız dokümantasyon değişikliğidir; uygulama kodu veya testler çalıştırılmadı. Son kaydedilen çalıştırmalar: 47 Flutter testi ve 16 backend testi geçti.

## Uçtan uca teknik prompt denetimi — 2027-01-02

- Tüm 13 numaralı görev promptu ve dokuz modül gerçek `lib/`, `server/`, `supabase/`, Render ve CI sözleşmeleriyle karşılaştırıldı. Her görevde standarttaki 14 zorunlu başlığın bulunduğu denetlendi.
- Prompt 03 giriş/kayıt başlıkları netleştirildi. Her görevin rol sınırı, merkezi izin sözleşmesine bağlandı ve göreve özgü hale getirildi; viewer/editor'a verilmeyen kişisel rapor/ayar/bildirim erişimleri temizlendi.
- API belgelerinde profil resmi rotası, kayıt yanıtı/token davranışı, admin kullanıcı sayfalaması ve roles string biçimi, yorum GET alanları, leaderboard unvan tipi, beş soru/dört seçenek quiz akışı ve tam sonuç örnekleri backend ile eşitlendi.
- Dashboard'ın oturum snapshot'ı kullanması; raporun oluşturulan hikâye sayması; puanın sunucuda hesaplanması; Ollama/Gemini ve local/Render ortam ayrımı ortak standartta belirginleştirildi. Kelime kartları ve cümle yapısı/gramer kategorileri dış kapsam olarak korundu.
- Ortak ekran/durum sözleşmeleri ile dashboard, reporting ve community modüllerindeki çelişkiler giderildi. Bozuk `undefined` modül başlığı kaldırıldı.
- `git diff --check` ve 13 prompt için zorunlu başlık kontrolü geçti. Uygulama kodu değişmedi; bu dokümantasyon turunda Flutter/backend testleri çalıştırılmadı. Önceden kaydedilmiş 47 Flutter ve 16 backend testi sonucu bu değişikliklerin testi değildir.
- Açık proje işleri aynı kaldı: tüm ekranların tam hata/boş/responsive kabul matrisi, canlı admin/moderasyon doğrulaması, kullanılmayan izin kararları, rate limit/CORS güvenliği ve güncel promptlarla kör yeniden üretim.

## Görev 04 prompt karşılaştırması

Bağımsız üretimde profil, profil düzenleme ve kullanıcı ayarları ekranları ile ilgili API uçları karşılaştırıldı. Prompt 04 ve kullanıcı yönetimi modülüne GET/PATCH JSON alan adları, HTTP status/hata davranışı, viewer/editor sınırı, API URL birleştirme, oturum yenilemesi ve PATCH sonrası yeniden yükleme koşulları işlendi. Görev 02 bağımsız çıktısında profil için gereken kullanıcı/ayar kolonlarının eksik olduğu görüldüğünden reproduction şeması ve Postgres migration tamamlandı; legacy tablo ikameleri ayrı açık bulgu olarak korundu. Kaynak uygulama kodu bu turda değiştirilmedi. Bağımsız proje: Flutter analyze temiz, mevcut Flutter testleri 4/4, backend testleri 2/2, Android debug APK build başarılı. Oturumlu gerçek emülatör testi ve hesap ekranlarına özel widget testleri çalıştırılmadı.

## Görev 02 legacy tablo karşılaştırması — 2027-01-02

- Üç placeholder tablo reproduction projesinde SQLite ve Postgres şemalarında kaynakla aynı gerçek kolon/constraint'lerle değiştirildi.
- `npm test` 2/2 geçti; `node --check server.js` ve `node --check db.js` temiz. Migration geçici PostgreSQL 16 üzerinde iki kez çalıştı; 22 tablo, 4 rol, 21 izin, 42 rol-izin bağlantısı ve 22 RLS tablosu görüldü.
- Bu çalışma reproduction veritabanı farkını kapattı. Gerçek eski kullanıcı veritabanı dosyasında legacy veri aktarımı doğrulanmadı.

## Görev 05 rol yönetimi karşılaştırması — 2027-01-02

- Bağımsız projede admin kullanıcı listesi, rol kataloğu ve rol atama API'leri ile Flutter kullanıcı/rol ekranları eklendi. Rol ataması tüm rol setini transaction içinde değiştiriyor; admin kendi admin rolünü kaldıramıyor.
- `extra` olmadan açılan rol rotası hedef kullanıcıyı 100 kayıtlık sayfaları tarayarak buluyor; rol ekranından dönünce arama listesi yenileniyor. Bu davranış prompt ve modül belgesine işlendi.
- Reproduction doğrulaması: `flutter analyze` temiz; Flutter testleri 4/4; backend `node --check server.js` ve `npm test` 2/2 geçti; `flutter build apk --debug` başarılı.
- Emülatörde giriş yapmış admin ile gerçek kullanıcı arama/rol güncelleme akışı ve bu ekranlara özel widget testi henüz doğrulanmadı.

## Görev 06 dashboard karşılaştırması — 2027-01-02

- Dashboard ekranı oturum kullanıcısından ad, XP, seri, seviye ve rol alacak biçimde `learning_screens.dart` içinde üretildi. Kaynak uygulamadaki başlık, metinler, ilerleme kartı, kart sırası/ikonları ve go/push navigasyonu eşleştirildi.
- Dashboard için ayrı API isteği veya XP hesabı eklenmedi. learner/admin beş eylem; viewer/editor yalnız keşif ve lider tablosu eylemlerini görür. Boş ad/XP/seri/seviye varsayılanları uygulandı.
- Reproduction doğrulaması: `flutter analyze` temiz; widget testleri 6/6 geçti. Testler learner görünümünü, viewer kart filtresini ve etkinlik kartı yönlendirme/geri dönüşünü kapsıyor. Backend değişmedi; APK bu adımda yeniden derlenmedi.
- Farklı cihaz boyutlarında görsel ölçüm ve admin/editor emülatör oturumları doğrulanmadı.

## Görev 07 — Hikâye öğrenme akışı

- Bağımsız üretimde hikâye üretme formu, çift dilli okuyucu, öğrenme bilgisi, yer imi, kalıcı okuma konumu, beş soruluk quiz ve sonuç ekranı tamamlandı. Backend üretim, soru seçenekleri, ilerleme, bookmark ve quiz-attempt uçlarını ekledi; cevap anahtarı soru GET yanıtından çıkarıldı.
- Ollama/Gemini seçimi backend ortam değişkenlerine taşındı. Model çıktısı 12–15 cümle çifti, beş soru/dört seçenek ve üç öğrenme maddesi yönünden doğrulanıyor. Üretim +50 XP; quiz XP `floor(correct * 20 / 5)` (4/5 için 16, 5/5 için 20) olarak transaction içinde veriliyor.
- `npm test` 4/4, `flutter analyze` temiz ve `flutter test` 7/7 geçti. Testler deterministik provider kullanır; canlı model çağrısı, model anlam/çeviri kalitesi, Render ve Postgres bu görevde test edilmedi.
## Görev 08 — uygulama içi bildirimler

- Bağımsız üretimde bildirim yer tutucusu, kişiye ait en çok 100 satırı listeleyen ekranla değiştirildi. payload_json nesne/JSON metni olarak ayrıştırılır; bozuk veya boş içerik tür bazlı mesaja düşer. Okundu eylemi PATCH sonrası GET ile doğrulanır; satır hatada okunmamış kalır.
- Başarılı hikâye ve quiz işlemlerinde ayar açıksa `story_generated` / `quiz_completed` olayı yazılır. Tercih kapalıysa bildirim oluşturulmaz. Bildirim yazma hatası ana öğrenme işlemini geri almaz ve loglanır. Push bildirimi kapsam dışıdır.
- Doğrulama: `flutter analyze` temiz; Flutter 9/9; backend `node --check` ve `npm test` 4/4; Android debug APK derlendi. Fake API kullanılmıştır; Render/Postgres ve gerçek emülatörde oturumlu bildirim akışı henüz doğrulanmadı.
## Görev 09 — öğrenme raporu

- Bağımsız üretimde `/activity` yer tutucusunu sunucu raporu ve son testlerle değiştirdim. Özet sırası: son 7 günde oluşturulan hikâyeler, tamamlanan quizler, XP, seri. Son en çok 10 deneme konu/tarih/puanla gösterilir; boş geçmişte metrikler görünür kalır.
- Backend sayımı oturum kullanıcısı üzerinden `stories.created_at` ve `quiz_attempts.completed_at` ile yapar; okuma konumu hikâye sayısını etkilemez. Rapor ve quiz geçmişi `report:read:own` izniyle korunur.
- Doğrulama: Flutter analyze temiz; görev rapor testleri 4/4, tüm Flutter testleri 13/13, backend `node --check` ve `npm test` 4/4 geçti. Android debug APK derlendi. Test API yanıtları sahtedir; canlı Postgres/Render ve oturumlu emülatör testi yapılmadı.

## Görev 12 — kişisel kitaplık

- Bağımsız reproduction projesine kişisel hikâye listesi, yerel konu/seviye araması, doğrudan id ile ayrıntı yükleme, okuyucuya geçiş, paylaşımı aç/kapat ve silme onayı eklendi. Paylaşma/silme yalnız başarıdan sonra görünümü değiştirir; Vazgeç DELETE göndermez.
- Backend hikâye listesini oturum kullanıcısına sınırlar; SQLite/Postgres için `is_shared` API yanıtında boolean'a çevrilir. Paylaşma hikâye sahipliğini kontrol edip `stories` ve `story_shares` kayıtlarını günceller. Silme de owner ile sınırlandırılmıştır.
- Doğrulama: `flutter analyze` temiz; Flutter testleri 18/18; backend `node --check` ve `npm test` 4/4; Android debug APK derlendi. Sahte API ve geçici SQLite kullanıldı; canlı Postgres/Render ve cihaz görünümü ayrıca doğrulanmadı.
## Görev 13 — topluluk ve keşif

- Reproduction projesinde paylaşılan hikâyeler keşfi, çift dilli topluluk ayrıntısı, yorum listeleme/gönderme, yorum gizleme ve lider tablosu tamamlandı. Hikâye sahibi kapalı paylaşım yapınca keşiften çıkar. Yorum alanı yalnız learner/admin görür; gizleme yalnız editor/admin görür.
- Backend keşif yalnız paylaşılan hikâyeleri döndürür; yorum GET yalnız görünür yorumları ve doğru alanları döndürür; POST yorum metnini 1–2000 trim sonrası doğrular; moderasyon ayrı izinle çalışır. Liderlik XP azalan ilk 10 ve sunucunun rank unvanıyla döner.
- Doğrulama: Flutter analyze temiz; Flutter testleri 24/24; backend `node --check` ve `npm test` 4/4; Android debug APK derlendi. SQLite/test adapter kullanıldı. Gerçek kullanıcı emülatörü, Postgres/Render ve erişilebilirlik/görsel karşılaştırma bu adımda denenmedi.
## Görev 10 — otomatik kabul kapsamı devamı

PDD 21 rota matrisi mevcut Flutter testleriyle tekrar karşılaştırıldı. Bağımsız projeye yedi otomatik widget kabul senaryosu eklendi: boş üretim girdisi, üretim hatası/tekrar deneme, quiz eksik yanıtı, sonuç verisi yok, keşif/lider tablosu boş ve API hatası, admin rol kaydetme hatası. Rol kaydetme hatasında seçilen checkbox'lar kayboluyordu; ekran, ilk yükleme hatası ile kaydetme hatasını ayrı ele alacak şekilde düzeltildi. `flutter analyze --no-pub` temiz ve toplam Flutter testi 31/31 geçti. PDD 21 rota matrisi bütünüyle kapanmadı; profil/düzenleme/ayar ekranları, okuyucu ilerleme sınırı ve tüm route/state kombinasyonları açık kaldı. Canlı Android/Render/model testi yapılmadı.

## Görev 10 — profil, ayarlar ve okuyucu kapsamı

Profil ekranının kimlik/öğrenme verisi GET testi, ayar seviyesinin PATCH + GET sonrası kalıcılık testi ve okuyucu konumunun mevcut kaydırılabilir içeriğin sonuna clamp edilmesi testi eklendi. `flutter analyze --no-pub` temiz; tam Flutter paketi 34/34 geçti. Sahte API kullanıldı. Profil düzenleme, ayar yükleme/kaydetme hata senaryoları, küçük ekran/görsel testler ve tam 21 rota matrisi açık kaldı.

## Görev 10 — profil ve ayar hata senaryoları

Profil düzenleme formunda kısa ad girişinin API çağrısı olmadan reddi; ayar yükleme hatası sonrası tekrar deneme; ayar kaydetme hatasında seçimin korunması; ilerleme okuma hatasında okuyucunun açık kalması eklendi. `flutter analyze --no-pub` temiz; Flutter testleri 38/38 geçti. Sahte API kullanıldı. Profil adı için başarılı kaydetme/navigasyon, tam rota matrisi, responsive görsel ölçüm ve canlı servis kontrolleri açık kaldı.

## Görev 10 — profil düzenleme akışı

Profil düzenleme başarı testi bir PATCH isteğini, auth session yenilemesini ve profil rotasına dönüşü doğruluyor. Başarısız PATCH testi kullanıcının girdiği adı koruyor. Toplam Flutter testi 40/40, analyze temiz. Gerçek API'de profil adı değiştirilmedi; auth/rol ve tam 21 rota hata matrisi açık kaldı.

## Görev 10 — yönetici kullanıcı arama kabulü

Kullanıcı listesi arama formunun yeni GET isteğinde `search` ve `page=1` göndermesi, boş sonuç metni ve API hatası sonrası tekrar deneme test edildi. Test sağlayıcı kapsamı testler arasında izole edildi. Analyze temiz; Flutter testleri 42/42. Canlı yönetici oturumu, rol değiştirme başarı akışı ve tüm 21 rota matrisinin kalan satırları açık.

## Görev 10 — test promptu kapanış standardı

`prompts/10-testing.md` kabul matrisi için test adı/fixture/istek/sonuç eşleme tablosu zorunlu hale getirildi. Test state'i ve adapter'ı senaryolar arasında paylaşılmıyor; hata sonrası taslak/seçim, çağrı adedi ve retry kontrol ediliyor. Açık kalan senaryo ve canlı/cihaz kanıtı ayrı raporlanıyor. Bu doküman işi testleri çalıştırmış sayılmaz; güncel Flutter paketi 42/42 ve analyze temiz olarak ayrı kaydedilmiştir.

## Görev 10 — yönetici rol kaydı

Admin rol ekranında seçilen learner/viewer rol kodlarının PUT gövdesi, başarı sonrası listeye dönüş ve boş seçimde istek gönderilmemesi test edildi. Önceki API hata senaryosunda seçimin korunması da devam ediyor. Analyze temiz; Flutter testleri 44/44. Gerçek admin hesabı ve tam rota matrisi açık.

## Görev 10 — bildirim boş ve hata kabulü

Bildirim yok durumunun görünmesi ve GET hatasından tekrar denemede ikinci isteğin gönderilmesi widget testiyle doğrulandı. Flutter analyze temiz; test paketi 45/45 geçti. Push sağlayıcı/canlı cihaz doğrulaması kapsam dışı ve bekliyor.

## Görev 10 — responsive ekran kabulü

Beş hesap/yönetim ekranı iki ekran boyutu (320×640, 800×1000) ve 1,5× yazı ölçeğinde widget test edildi; hata/overflow görülmedi. Analyze temiz; tüm Flutter testleri 47/47 geçti. Bu, diğer rotaları/platformları veya cihaz üstündeki görsel karşılaştırmayı doğrulamaz.

## Görev 10 — giriş/kayıt hata kabulü

Login ve register hata yanıtları için hata metni ve form alanı korunumu doğrulandı. Login reddinde AuthController'ın gereksiz signed-out state yazması yönlendiricinin login ekranını sıfırlıyordu; tekrar yazma kaldırıldı ve regresyon testi eklendi. Analyze temiz; Flutter testleri 49/49. Canlı auth API ve tüm rol kombinasyonları ayrıca doğrulanmalı.

## Görev 10 — aynı dil, hatalı kimlik ve Android build

Üretici aynı hikâye/çeviri dili seçildiğinde generation endpoint çağırmıyor; geçersiz reader ID de herhangi bir API isteği başlatmıyor. Analyze temiz ve Flutter testi 51/51. Android debug APK başarıyla derlendi; bağlı emulator-5554 depolama yetersizliği nedeniyle yükleme başarısız oldu (`INSTALL_FAILED_INSUFFICIENT_STORAGE`). Bu nedenle yeni APK'nın gerçek ekrandaki kontrolü bekliyor ve tam 21 rota matrisi kapanmadı.

## Görev 10 — kitaplık silme kabulü

Onaylı DELETE sonrası kitaplık dönüşü, liste GET yenilemesi ve silinen hikâyenin görünmemesi test edildi. Test ilk olarak stale parent route state nedeniyle başarısız oldu; router reload signal akışı düzeltildi. Analyze temiz; 52/52 Flutter testi; debug APK build başarılı. Emülatöre yükleme yetersiz alan nedeniyle açık.

## Android emülatör akışı — canlı smoke kontrolü

Kullanıcıyla emülatörde yapılan gözlem: giriş oturumu geri yüklendi; hikâye İngilizce ve Türkçe göründü; quiz soruları açıldı, sonuç ve XP geldi; kitaplıkta hikâye bulundu; paylaşım açıldı ve hikâye Keşfet'te listelendi. Topluluk detayının, Profil, Ayarlar, Bildirimler ve Öğrenme raporu ekranlarının açılışı görüldü. Bu kontrol 21 rota matrisinin tam geçişi değildir; yorum gönderme, admin işlemleri, hata/empty haller ve cihaz ailesi karşılaştırması ayrı kalır. Otomatik test sayısı 52/52 olarak değişmedi.

## Android emülatör — yorum/bildirim/ayar kalıcılığı

Kullanıcının yaptığı emülatör kontrolünde gönderilen test yorumu görünür oldu, bildirimin `Okundu` eylemi listeden/düğmeden kayboldu ve B1 tercihi sayfayı yeniden açtıktan sonra korundu. A1 tercihi geri yüklendi. Bu canlı smoke gözlemidir; otomatik test toplamı değişmedi.
