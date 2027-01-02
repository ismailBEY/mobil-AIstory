# Yeniden üretim bulguları

## Kaynak ve sınırlar

31 Aralık 2026 tarihli ayrı Flutter denemesi ve DOGRULAMA_RAPORU.md esas alındı. Denemede özgün ekran kodlarından bazıları incelendi. Mevcut Node API kullanıldı. Bu nedenle sonuç bağımsız tam proje üretimini kanıtlamaz.

## Bulgular ve belge karşılıkları

| Bulgu | Kanıt ve sınır | Belge karşılığı |
|---|---|---|
| Görsel fark | Giriş ekranları aynı emülatörde karşılaştırıldı. Başlık harf aralığı, açıklama tonu ve alan kenarlıkları farklıydı. | 03 ve ortak görünüm sözleşmesi |
| Canlı üretim | Android testi yaklaşık 9 dakika sonra okuyucuya ulaşamadı. İlk Ollama çıktısı doğrulamadan geçmedi. İkinci denemenin nihai sonucu kaydedilmedi. Kesin neden bilinmiyor. | 07, 10, 11 ve süre/sonuç kaydı |
| Filtre ve ayarlar | Örnek veriyle filtre değişimi ve ayar kaydetme geçti. Canlı kalıcılık bu testle kanıtlanmadı. | 04, 12 ve 10 |
| Okuyucu ve bildirim | Örnek veriyle iki dil, bilgi kartı ve okundu görünümü geçti. Gerçek API sonrası yeniden açılış ayrıca gerekli. | 07, 08 ve 10 |
| Yönetim ve topluluk | Rol atama, moderasyon, paylaşım ve silmenin uçtan uca sonucu doğrulanmadı. | 05, 12, 13 ve 10 |
| Oturum ve gezinme | Android kayıt ve giriş geçti. Soğuk açılışta oturum geri yükleme ve doğrudan rotalar doğrulanmadı. | 01, 03 ve 10 |
| Dağıtım | Android derlendi. Uzak HTTPS, iOS ve web doğrulanmadı. | 11 |
| Kaynak bağımsızlığı | Özgün ekran kodu incelendi ve mevcut backend kullanıldı. | 13 bağımsız üretim sözleşmesi |

## Sonraki deneme

Yalnızca belgelerle yeni bir klasör oluştur. Başlangıçta okunan kaynakları kaydet. Önce derleme ve widget testlerini, ardından ayrı test veritabanıyla canlı akışları çalıştır. Model doğrulama hatasında başarısız koşulu ve süreyi kaydet. Aynı cihazda ekran görüntülerini karşılaştır. Başarısız ve çalıştırılmayan kontrolleri ayrı raporla. Bu belge yeni bir test sonucu içermez.

## Yeni bağımsız üretim karşılaştırması: görev 01–03

Bu bölüm, yalnızca PDD belgeleriyle oluşturulan `ing_hikaye_pdd_reproduction` projesinin ilk üç görevi tamamlandıktan sonra kaynak uygulama ve backend sözleşmeleriyle yapılan karşılaştırmayı kaydeder. Kaynak kodu yalnız karşılaştırma kanıtı olarak incelendi; yeni proje üretiminde kaynak olarak kullanılmadı.

| Alan | Yeniden üretimde görülen fark | Güncellenen belge / önlem |
|---|---|---|
| API URL birleştirme | Dio çağrısında `/auth/login` gibi başında slash olan path kullanılmış. Base URL `/api` ile bitiyorsa URI çözümlemesi `/api` segmentini düşürebilir; mobil uçtan uca istek doğrulanmamıştı. | Prompt 01 ve 03: base URL sonunda slash, path başında slash yok; tam URI kabul testi eklendi. |
| DB şeması | Tablo sayıları doğru görünse de bazı legacy tablolar `legacy_payload` ile temsil edilmiş ve gerçek kolon/constraint/backfill ayrıntıları eksikti. | `03-database-design.md` ve prompt 02: tam legacy kolonları, key'ler, backfill, 22 tablo/4 rol/21 izin/42 bağlantı kontrolleri açık yazıldı. |
| Seed matrisi | Üretilen rol/izin sayıları hedefe yaklaşmış olsa da prompt yalnızca kaynak dosyaya eşleşmeyi istiyordu; belgelerden bağımsız üretimde bu dosya yoktur. | `03-database-design.md`, `05-authentication-authorization.md`, prompt 02: katalog ve rol matrisi belgeye alındı; source-code bağı kaldırıldı. |
| Kayıt varsayılanları | Üretimde xp 0, `Turkish`, bcrypt cost 12 kullanılmış; kaynak backend xp 100, `Türkçe`, bcrypt cost 10 kullanıyor. | Prompt 03: başlangıç profili ve dil sabitlendi. Prompt 02 / DB belgesi: eski parola geçişi cost 10 ve hash tekrarını önleme kuralı. |
| Auth sözleşmesi | JWT claim/ömür, HTTP statusları, yanıt alanları, yinelenen hesap ve login hata biçimleri eksik tanımlı kaldı; üretimde farklı status/claim/ömür kullanıldı. | Prompt 03 ve `06-api-contracts.md`: register 201, login 200, hata 400/401/403, `{error}`, JWT `{id,username}`/`1d` ve alanlar eklendi. |
| Login ekranı | Üretim 68×68 dp ikon kutusu yerine geniş şerit ve farklı ikon/renk kullandı. | Prompt 03 ve authentication modülü: 68×68, #E5F0E8, 22 dp, `auto_stories_rounded` ve boşluklar eşitlendi. |
| Login yükleniyor durumu | Prompt'un bir kısmı login gönderimini global `loading` ile birleştiriyordu; router splash'e atabilir. Üretim local busy kullandı. | Prompt 03: başlangıç session restore ile form gönderim busy'si ayrıldı. |
| Session restore | Yeni üretim transient ağ hatasında tokenı koruyup retry sundu; kaynak controller tüm hatalarda tokenı siliyor. Bu, kullanıcıyı geçici ağ sorununda oturumdan çıkarabilir. | Yeni üretim için retry şartı korundu; authentication modülünde kaynakla fark ve kaynak bug'ı açıkça kaydedildi. |
| Üretim doğrulaması | Flutter analyze/widget testleri, backend testleri ve Android debug build geçti; Postgres migration iki kez test edildi. Flutter→Render canlı auth çağrısının final URI'si/akışı bu testlerle kanıtlanmadı. | Prompt 01/03 kabul ölçütleri tam URI ve istek sayısı doğrulaması ister. Canlı testler sonuç raporunda ayrı tutulmalı. |

Bu güncellemeler görev 01–03 için üretim belirsizliğini azaltır. API entegrasyonunun, farklı cihaz/ortam dağıtımının ve sonraki görevlerin doğruluğunu tek başına kanıtlamaz.

## Yeni bağımsız üretim karşılaştırması: görev 04

Görev 04 promptundan bağımsız projede profil ve ayarlar akışı üretildi; daha sonra kaynak uygulama ve backend endpointleriyle karşılaştırıldı.

| Alan | Yeniden üretim sonucu | Belge karşılığı |
|---|---|---|
| Profil | `/auth/me` ile profil/rol/istatistik alanları yükleniyor; learner/admin için düzenleme ve ayarlar, tüm roller için çıkış gösteriliyor. | Prompt 04 ve user-management modülünde profile payload, rol bazlı görünürlük ve API hataları netleştirildi. |
| Profil düzenleme | Username trim ve 3–32 doğrulaması, PATCH sonrası `/auth/me` yenilemesi uygulandı. | 400/409 yanıtları, taslağın korunması ve başarılı yanıt sonrası yenileme kabul koşullarına eklendi. |
| Ayarlar | Snake_case GET alanları camelCase PATCH alanlarına çevriliyor; PATCH sonrası GET tekrarlanıyor; tema tercihi uygulama provider'ını yeniliyor. | Boolean/0-1 uyumluluğu, tam endpoint yolu, alan kilidi, re-fetch ve tema yenileme ayrıntıları yazıldı. |
| Görev 02'den taşınan şema | Bağımsız üretimin user şeması profil istatistikleri ve tercih kopyasını taşımıyordu. Görev 04 çalışması sırasında SQLite ve Postgres kullanıcı/ayar şeması genişletildi. Üç legacy tablo artık kaynakla aynı kolon ve constraint'lere sahip; `legacy_payload` kalmadı. | Prompt 02'nin tam kolon/constraint şeması normatif tutuldu; legacy tablo kolonları ve satır ekleme testi geçmiştir; Postgres migration çalıştırması aşağıdaki execution log'da ayrı durum olarak tutulur. |
| Doğrulama | Flutter analyze temiz, önceki 4 widget testi geçti. Backend testleri settings GET/PATCH/reload, partial update, profil güncelleme/yenileme ve 401'i geçti (2/2 suite). | Prompt 04 test matrisi genişletildi; ek hesap ekranı widget testleri ve gerçek emülatör/rol akışları hâlâ açık. |

Görev 04 promptları güncellendi ve üç legacy tablo şema farkı reproduction projesinde kapatıldı. Görsel eşleşme, Android'de oturumlu canlı ayar değişimi ve viewer/editor/admin rol varyantları doğrulanmış sayılmaz.

## Görev 05 — rol yönetimi farkları

İlk üretimde rol ekranının `extra` verisi olmadan doğrudan açılması sadece ilk kullanıcı sayfasını arıyordu; PDD'de rota kimliğinin tek başına yeterli olması gerekiyor. Bağımsız üretim tüm 100'lük sayfaları son kısa sayfaya kadar tarayacak şekilde düzeltildi. Rol güncellemesinden geri dönünce liste de yenileniyor. Kaynak prompt ve rol modülüne bu kabul davranışı yazıldı. API izin, sayfalama ve transaction testleri geçti. `flutter build apk --debug` başarılıdır. Gerçek admin oturumuyla cihaz akışı ve role özel widget testi henüz gözlenmedi.

## Görev 06 — dashboard karşılaştırması

İlk bağımsız proje ana sayfası yer tutucuydu. Dashboard, kaynak uygulamadaki oturum özeti ve kart sırasını kullanarak tamamlandı; rol görünürlüğü ve hızlı yol navigasyonu eklendi. PDD'deki yöntem sözleşmesi kaynak widget yapısına göre `_ActionCard` olarak hizalandı. Dashboard ayrı API çağrısı yapmıyor. Widget testleri learner ve viewer durumlarını ve etkinlik rotası dönüşünü doğruladı. Görsel fark ölçümü ve admin/editor cihaz akışları açık kaldı.

## Görev 07 — hikâye öğrenme karşılaştırması

İlk bağımsız üretimde hikâye akışı bulunmuyordu. Flutter'a üretim formu/bekleme, 12–15 çift dilli cümleli okuyucu, özet ve üç öğrenme maddesi, bookmark, ilerleme ve beş soruluk quiz/sonuç akışları eklendi. Backend provider adapter'ı Ollama/Gemini arasında seçilebilir; testte dış servise bağımlı olmayan fake provider kullanılıyor. Hikâye +50 XP, quiz 0–20 XP (`floor(correct*20/5)`) kazandırıyor. Yanıt anahtarı istemciye verilmez. Doğrulama: Flutter analyze temiz, Flutter testleri 7/7, backend testleri 4/4. Canlı model servisi, üretim veritabanı/Postgres ve gerçek cihazda uzun model yanıtları doğrulanmadı; anlamsal kalitenin elle örneklenmesi sonraki iş olarak kalır.
## Görev 08 — bildirimler karşılaştırması

Bağımsız üretimde `/notifications` ilk başta yer tutucuydu. Bildirim listesi, type fallback mesajları, tarih, çek-yenile ve PATCH sonrası yeniden yükleme eklendi. Backend story/quiz başarı olaylarını kullanıcı tercihi açıkken yazar; kapalı tercih sessizce atlar, notification insert hatası öğrenme sonucunu bozmadan loglanır. Flutter analyze temiz, Flutter testleri 9/9, backend testleri 4/4 ve Android debug build başarılı. Dış servis emülatör akışı, Postgres ve push bildirimleri bu görevde doğrulanmadı.
## Görev 09 — raporlama karşılaştırması

Bağımsız üretimde etkinlik rotası yer tutucuydu. Rapor ve test geçmişi için iki istek birlikte yükleniyor; rapor özet metrikleri son 7 günlük kişisel hikâye üretimi ve quiz tamamlanması, XP/seri/seviye sunucu yanıtından alınır. En yeni 10 test konusu/tarihi/puanı gösterilir. Okuma ilerlemesi üretim sayısını değiştirmez. Boş geçmiş ve iki isteğin birinde hata senaryoları widget testinde; backend haftalık sayaç ve geçmişi API testinde doğrulandı. Flutter analyze temiz, backend testleri geçti. Canlı Postgres/Render ve oturumlu emülatör akışı ayrıca doğrulanmadı.
## Görev 12 — kitaplık karşılaştırması

Kitaplık rotaları reproduction projesinde placeholder idi. Kişisel liste, kaynak metin önizlemesi, yerel filtre, detay, paylaşım ve onaylı silme eklendi. Testler filtre kombinasyonu, boş liste, yerel filtrede tek GET, başarılı/başarısız paylaşım ve silme iptalini doğruladı. Backend geçici SQLite testi kendi kayıtlarını listeler, paylaşım durumunu günceller ve hikâyeyi siler. `flutter analyze` temiz; Flutter 18/18, backend 4/4; debug APK başarılı. Postgres/Render, gerçek kullanıcı oturumu ve görsel emülatör karşılaştırması çalıştırılmadı.
## Görev 13 — topluluk karşılaştırması

Reproduction keşif, topluluk ayrıntısı, yorum ve lider tablosu ekranları başlangıçta yer tutucuydu. API/Flutter katmanları eklendi. Testlerde paylaşılan hikâye görünür, viewer yorum yazamaz, learner yorumu ekleyip yeniler, editor gizleyebilir, başarısız yorum/moderasyon görünümü korur ve leaderboard sunucu sırasını kullanır. Backend testleri share → explore → comment → moderation → viewer 403 → leaderboard akışını geçici DB ile doğruladı. Flutter analyze temiz, Flutter testleri 24/24, backend 4/4 ve debug APK başarılı. Canlı moderasyon, Postgres/Render ve cihaz görsel ölçümü açık kaldı.
## Görev 10 — kabul matrisi boşlukları (2027-01-02)

Yeni kapsanan testler: üretici boş konu doğrulaması, üretim hata tekrar denemesi, eksik quiz yanıtının POST yapmaması, sonuç yok dönüş eylemi, keşif/lider tablosu boş durumları ve yükleme hataları, admin rol kaydetme hatasında seçimin korunması. Reproduction `flutter analyze --no-pub` temiz, Flutter test paketi 31/31 geçti. Test, admin rol ekranında hata mesajının formu tamamen değiştirdiğini ve seçimleri sakladığını gösterdi; kaynak ekran ayrı yükleme hatası durumu kullanacak şekilde düzeltildi.

Açık kalan kabul boşlukları: profil/düzenleme/ayarlar için istek sayısı ve hata/kalıcılık kontrolleri; okuyucu konumunun üst sınıra sıkıştırılması ve API hata durumu; üretim sonrası okuyucuya yönlenmenin ayrı tekrar deneme başarı senaryosu; küçük ekran/büyük metin matrisinin yeni rotalarla genişletilmesi. Tam 21 rota kabul matrisi tamamlandı olarak raporlanmamalı. Canlı API/model ve gerçek Android cihaz/emülatör testleri sahte API widget testinden ayrıdır.

## Görev 10 — profil ve okuyucu kabul senaryoları (2027-01-02)

`test/acceptance_gaps_test.dart` artık profil API verisini, ayar tercihini kaydedip yeniden okumayı ve aşırı büyük kayıtlı okuyucu konumunun içerik kaydırma sınırına sıkıştırılmasını doğruluyor. Toplam Flutter widget/birim testleri 34/34 geçti, analiz temiz. Açık: profil adı düzenleme, ayar hata/yeniden deneme, okuyucunun ilerleme GET hata hali, responsive görsel kabul ve 21 rota matrisi.

## Görev 10 — profil/ayar hata davranışları (2027-01-02)

Dört kabul senaryosu eklendi: profil adı sınır dışı girişte PATCH yapılmaması; ayar yükleme tekrar denemesi; başarısız ayar kaydında form değerinin kalması; okuma ilerlemesi servisi hata verse de okuyucunun kullanılabilir olması. Analyze temiz, Flutter paketi 38/38 geçti. Tam 21 rota testi ve cihaz/gerçek API kontrolü hâlâ açık.

## Görev 10 — başarılı profil düzenleme (2027-01-02)

Başarılı profil adı kaydı ve geri dönüş ile API hatasında form değerinin korunması için iki test eklendi. `flutter analyze --no-pub` temiz; Flutter testleri 40/40 geçti. Gerçek backend'de kullanıcı adı değiştirme/benzersizlik çatışması kontrolü ve bütün rol senaryoları ayrıca doğrulanmalı.

## Görev 10 — yönetici kullanıcı listesi (2027-01-02)

Arama isteği parametreleri, boş liste ve hata/tekrar deneme için otomatik kabul testleri eklendi. Testler arası fake API sağlayıcı izolasyonu da düzeltildi. `flutter analyze --no-pub` temiz ve 42/42 test geçti. Canlı admin hesabı ve tam rota matrisi ayrıca doğrulanmalı.

## Görev 10 — yönetici rol kabul akışı (2027-01-02)

Rol kaydının başarılı PUT/geri dönüşü ve boş rol seçiminde PUT yapılmaması için iki test eklendi. Başarısız PUT senaryosu seçimin korunduğunu denetliyor. Flutter analyze temiz; test paketi 44/44 geçti. Canlı admin hesabı ile sunucu rol güncellemesi test edilmedi.

## Görev 10 — bildirim durumları (2027-01-02)

Boş bildirim listesi ile yükleme hatası/tekrar denemesi senaryoları eklendi. Analyze temiz, Flutter testleri 45/45. Bu, push bildirimin cihazda alındığını kanıtlamaz; canlı push testi açık.

## Görev 10 — hesap ve yönetim ekranı responsive kontrolü (2027-01-02)

Profil, ayar, bildirim, admin kullanıcı ve rol ekranları küçük/geniş ölçüde büyük metinle açıldı; beş ekranın ikişer ölçüde kontrolü geçti. `flutter analyze --no-pub` temiz; 47/47 Flutter testi geçti. Bu bir widget yerleşim kontrolüdür; emülatörde/cihazda görsel inceleme hâlâ ayrı yapılmalı.

## Görev 10 — auth hata akışları (2027-01-02)

Geçersiz giriş ve reddedilen kayıt için iki test eklendi. Login başarısızken auth state'in gereksiz yazılması formu/y hata mesajını kaybettiriyordu; düzeltildi. Analyze temiz; 49/49 Flutter testi geçti. API fake kullanıldı, canlı kimlik doğrulama testi değil.

## Görev 10 — son kapsam ve emülatör denemesi (2027-01-02)

Aynı dil doğrulamasında POST yokluğu ve geçersiz hikâye kimliği için ağ çağrısı yapılmaması test edildi. 51/51 Flutter testi geçti; analyze temiz; debug APK derlendi. Bağlı Android emülatöründe yükleme boş alan nedeniyle başarısız oldu. Eski uygulama verisine müdahale edilmedi; yeni APK cihaz kabulü olarak işaretlenmedi.

## Görev 10 — kitaplık silme liste yenileme (2027-01-02)

Başarılı silme sonrasında route geri dönüşünün eski kitaplık listesini bıraktığı görüldü ve düzeltildi. Kitaplık tekrar GET yapar ve silinen kayıt kaybolur. Flutter testleri 52/52; analyze ve debug APK build başarılı. Emülatör depolama engeli nedeniyle gerçek cihaz kontrolü bekliyor.

## Android emülatör canlı akışı (2027-01-02)

Kullanıcı emülatörde hikâye üretimi ve iki dil, beş soruluk quiz, sonuç/XP, kitaplık, topluluğa paylaşım/Keşfet, topluluk detay, profil, ayarlar, bildirimler ve öğrenme raporu ekranlarını açıp doğruladı. Bu yalnızca temel ekran/akış smoke kontrolü; tam 21 rota, yorum postu/moderasyon, hata/boş durumları veya farklı cihaz ölçülerinin canlı kabulü olarak raporlanmamalı. Otomatik 52 testin sonucu değişmedi.

## Android emülatör — yorum ve tercihler (2027-01-02)

Test yorumu topluluk ayrıntısında göründü. Bildirim okundu olarak işaretlenince eylem düğmesi kayboldu. Öğrenme seviyesi B1 olarak kaydedilip sayfa yeniden açıldığında yüklendi; kullanıcı A1'e geri döndü. Canlı test hesabı kapsamındadır, admin rolleri veya tüm hesaplar için kanıt değildir.
