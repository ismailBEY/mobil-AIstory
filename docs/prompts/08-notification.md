# Bildirimler görev promptu

## Amaç ve kapsam

Uygulama içi öğrenme bildirimlerini listele ve okundu işaretle. Cihaz push bildirimi veya Firebase kurulumu bu göreve dahil değildir.

## Referanslar ve bağlam

docs/modules/notification.md, docs/06-api-contracts.md. Başlamadan önce belirtilen kaynakları oku. İlgili ortak sözleşmeler docs/03-database-design.md, docs/04-screen-inventory.md ve docs/06-api-contracts.md içindedir.

Bağımsız üretimde docs/13-independent-reproduction.md sözleşmesini uygula. Özgün kodu kaynak olarak okuma.

Kod standardı docs/15-coding-standards.md, görünüm docs/10-ui-ux-guidelines.md içindedir.

## Veri modelleri ve ilişkiler

notifications id,user_id,type,payload_json,read_at,created_at alanlarını taşır. read_at null ise okunmamış kabul edilir. payload_json metnindeki message varsa onu göster; type story_generated veya quiz_completed olabilir.

## Ekranlar ve kullanıcı akışları

Profil > Bildirimler ile /notifications açılır. Satırda okunmamış için aktif zil, okunmuş için boş zil, mesaj ve tarih yer alır. Yalnızca okunmamış satırda Okundu düğmesi göster. Liste aşağı çekilerek yenilenir. Boş durumda Yeni bildirimin yok ve Öğrenme etkinliklerinle ilgili bildirimler burada görünür. metinlerini kullan.

Ortak görünüm için Material 3, #F7F7F2 arka plan ve #236B4A vurgu kullan. ScreenFrame başlığı ve gövdeyi düzenler. Ağ çağrısında yükleniyor, boş, hata ve başarı durumlarını ayrı göster. Metinleri kaydırılabilir tut, ikon düğmelerine açıklama ekle.

### Bildirim satırı ayrıntıları
- Okunmamış kayıtta notifications_active_outlined, okunmuşta notifications_none kullan. Başlıkta mesaj, alt satırda created_at göster.
- payload_json örneği {"message":"Hikâyen hazır","storyId":12} metin olarak gelebilir. JSON ayrıştırılamıyorsa type üzerinden varsayılan mesaj seç.
- Okundu düğmesine basınca PATCH gönder. Başarıda read_at doldur, düğmeyi kaldır. Hata halinde satır değişmesin.

### Ekran sözleşmesi
- Bildirimler başlığının altında her satırda zil simgesi, mesaj ve oluşturulma zamanı görünür. Okunmamış satırda Okundu düğmesi vardır.
- payload_json içindeki message metin ise onu göster. Ayrıştırma başarısızsa type değerinden varsayılan mesaj seç.
- Örnek story_generated ve boş payload için Yeni hikâyen hazır. göster. Başarılı işaretlemede read_at doldurulur ve düğme kaldırılır.

## İş kuralları

Sadece oturum sahibinin kayıtlarını göster. Başarılı okundu işleminden sonra read_at güncellenir ve düğme kaldırılır. payload mesajı yoksa story_generated için Yeni hikâyen hazır., quiz_completed için Anlama testi tamamlandı., diğerleri için genel öğrenme mesajı kullan.

## API ve veri iletişimi

GET /api/user/notifications bildirim dizisini döndürür. PATCH /api/user/notifications/12/read ilgili kaydı okundu olarak işaretler. İstek gövdesi gerekmez.

Bildirim satırı değişikliğini yalnızca başarılı PATCH yanıtından sonra göster. Başarısız istekte Okundu düğmesini koru.

## Roller ve erişim

learner/admin kişisel bildirim ekranını açar. Kayıtlar oturum sahibine aittir.

## Doğrulama ve hata davranışı

Yüklemede LoadingPanel, başarısız listede ErrorPanel ve Tekrar dene göster. Geçersiz JSON için genel tür mesajına dön. Okundu isteği başarısızsa satırı değiştirme ve SnackBar göster.

## Modüller arası ilişkiler

Hikâye üretimi ve test tamamlama olayları bildirim üretir. Kullanıcı ayarları bildirim tercihini taşır.

## Mimari ve kodlama kuralları

NotificationsScreen account_screens.dart içinde Dio, RefreshIndicator ve ortak durum bileşenlerini kullanır. JSON ayrıştırmasını başarısız içerikte listeyi bozmayacak biçimde yap.

## Test senaryoları

Boş liste → boş panel. story_generated ve boş payload → hazır mesajı. Okundu → zil değişir ve tekrar yüklemede okunmuş kalır. İstek hatası → düğme ve okunmamış durum korunur.

## Kabul ölçütleri

Mesaj seçimi ve simgeler doğru; okundu durumu başarılı yanıttan sonra değişir; yenileme ve hata durumları çalışır.

## Uygulama talimatı

1. Bu dosyayı ve belirtilen kaynakları oku. Mevcut uygulama ile tanımı karşılaştır, belirsizliği kaydet.
2. Yalnızca bu görevin kapsamını uygula. Ekran metinlerini, alan adlarını, rota ve yanıt biçimlerini koru.
3. Olumlu, boş ve hata senaryolarını doğrula. Çalıştırılmayan kontrolleri açıkça belirt.
4. İlgili modül ve izlenebilirlik belgelerini güncelle. Kapsam dışı işleri ayrı kaydet.

## Yeniden üretim için ayrıntılı kabul koşulları

- payload_json nesneyse doğrudan, metinse JSON olarak oku. Bozuk veya boş veride type tabanlı Türkçe mesaj kullan. story_generated için “Yeni hikâyen hazır.” göster.
- read_at boşsa Okundu düğmesini göster. PATCH /api/user/notifications/:id/read başarılı olduktan sonra satırı yenile ve düğmeyi kaldır. Hata durumunda okunmamış görünümü koru.
- Kabulde nesne, JSON metni ve bozuk metin örneklerini; ardından okundu işleminden sonra listeyi yeniden açmayı doğrula. Tarihleri dd.MM.yyyy biçiminde göster.

## Bağımsız üretim için kabul sözleşmesi

### Bildirim durum örnekleri
- payload_json nesne, JSON metni, null veya bozuk metin olabilir. message dolu metinse göster. Yoksa story_generated için Yeni hikâyen hazır., quiz_completed için Anlama testi tamamlandı., diğerleri için genel öğrenme mesajı göster.
- created_at tarihini dd.MM.yyyy biçimlendir. read_at null iken aktif zil ve Okundu düğmesi görünür. PATCH sonrası listeyi yeniden oku. Hata halinde düğme kalır.
- Nesne ve metin örnekleriyle widget testi yap. Gerçek API testinde işlemden sonra ekranı kapatıp aç ve okundu durumunu yeniden doğrula.

## Modüle özgü uygulama sözleşmesi

[Ortak kod standardı](../15-coding-standards.md) ve [UI/UX kuralları](../10-ui-ux-guidelines.md) uygulanır. Aşağıdaki yöntem adları yeni kod için önerilir. Eşdeğer mevcut yöntemleri koru.

**Sorumluluk:** NotificationsScreen account_screens.dart içinde liste ve okundu durumunu yönetir.
**Yöntemler:** loadNotifications, markNotificationRead ve parseNotificationMessage.
**Görünüm:** Bildirimler başlığında zil, mesaj, dd.MM.yyyy tarih ve yalnız okunmamış satırda Okundu düğmesi. Boşta Yeni bildirimin yok.
**Veri:** GET /user/notifications. payload_json nesne veya JSON metni olabilir. message yoksa type üzerinden story_generated, quiz_completed veya genel mesaj seç. PATCH /user/notifications/:id/read sonrası listeyi yenile.
**Kabul:** Bozuk JSON listeyi bozmaz. Başarısız PATCH düğmeyi kaldırmaz. Başarı sonrası yeniden açılışta satır okunmuş görünür.

## İzlenebilirlik kaydı

### Yeni üretim denemesinden çıkarılan kabul ayrıntıları

Bildirim satırında aktif veya boş zil, mesaj ve tarih sırala. payload_json hem nesne hem JSON metni olabilir. Geçersiz JSON için type tabanlı mesaj kullan. PATCH başarısızsa read_at değişmez.

### Uygulama ve kabul sözleşmesi

GET /user/notifications yanıtı için yükleme, boş liste, hata ve dolu liste görünümleri tanımla. Satırda zil, mesaj ve tarih sıralanır. payload_json nesne veya JSON metni ise message alanını oku. Ayrıştırma başarısızsa story_generated için Yeni hikâyen hazır. göster. read_at null ise Okundu düğmesi ekle. PATCH /user/notifications/:id/read başarılı olunca düğmeyi kaldır. Hata halinde satırı koru.

### Yeniden üretim için uygulama ve kabul ayrıntıları

Listeyi açınca GET /user/notifications çağır. payload_json nesne veya JSON metni olabilir. message yoksa type için varsayılan metni seç. read_at null ise Okundu göster. PATCH /user/notifications/:id/read başarılıysa satırı yenile, hata olursa okunmamış durumunu koru. Boş listede Yeni bildirimin yok göster. Kabulde bozuk JSON ve yenileme davranışını tanımla.

Görev 08 / Bildirimler. Gereksinimi, kullanılan promptu, değişen dosyaları ve gerçekten çalıştırılan kontrolleri docs/07-pdd-traceability.md ile docs/11-pdd-execution-log.md içinde ilişkilendir. Planlanan senaryoları geçmiş test sonucu gibi kaydetme.
