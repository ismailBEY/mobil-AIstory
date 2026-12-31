# Bildirimler modülü

## Amaç ve kapsam

Uygulama içi öğrenme bildirimlerini listele ve okundu işaretle. Cihaz push bildirimi veya Firebase kurulumu bu göreve dahil değildir.

## Referanslar ve bağlam

Ortak sözleşmeler için [API örnekleri](../16-api-examples.md), [ekran sözleşmeleri](../17-screen-contracts.md), [durum sözleşmeleri](../18-state-contracts.md) ve [üretim sırası](../19-production-sequence.md) belgelerini kullan. Göreve ait rota, veri ve durum ayrıntılarını bu belgedeki kapsamla sınırla.

Ortak veri modeli docs/03-database-design.md, ekran envanteri docs/04-screen-inventory.md ve API sözleşmesi docs/06-api-contracts.md içindedir. İlgili görev promptunu, docs/10-ui-ux-guidelines.md ve docs/15-coding-standards.md belgelerini kullan. Bağımsız üretimde docs/13-independent-reproduction.md kurallarını uygula.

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

### undefined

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

Bu modül için eşleşen görev promptunu uygula. Kapsam dışı ekran veya veri modeli ekleme. Önce mevcut davranışı tanımla, ardından uygulanacak değişiklikleri ve doğrulamayı sırala.

## Yeniden üretim doğrulaması

Bu modülün ekran, veri ve işlem kabul koşulları [görev 08](../prompts/08-notification.md) içindeki “Yeniden üretim için ayrıntılı kabul koşulları” bölümündedir. Uygulamadan sonra her eylemin sonucunu yeniden yükleyerek doğrula. Yalnızca ekranın açılmasını başarı sayma. Görsel referans yoksa eşleşmeyi doğrulanmadı olarak kaydet.

## Bağımsız üretim

Ortak görünüm, kaynak sınırı ve doğrulama kuralları için [bağımsız üretim sözleşmesini](../13-independent-reproduction.md) uygula. Eşleşen görev promptundaki kabul koşullarını modülün davranışlarıyla birlikte kullan.

## Modüle özgü uygulama sözleşmesi

Bu modülün görevi [görev promptu](../prompts/08-notification.md) ile yürütülür. [Kod standardı](../15-coding-standards.md) ve [UI/UX kuralları](../10-ui-ux-guidelines.md) ortaktır.

**Sorumluluk:** NotificationsScreen account_screens.dart içinde liste ve okundu durumunu yönetir.
**Yöntemler:** loadNotifications, markNotificationRead ve parseNotificationMessage.
**Görünüm:** Bildirimler başlığında zil, mesaj, dd.MM.yyyy tarih ve yalnız okunmamış satırda Okundu düğmesi. Boşta Yeni bildirimin yok.
**Veri:** GET /user/notifications. payload_json nesne veya JSON metni olabilir. message yoksa type üzerinden story_generated, quiz_completed veya genel mesaj seç. PATCH /user/notifications/:id/read sonrası listeyi yenile.
**Kabul:** Bozuk JSON listeyi bozmaz. Başarısız PATCH düğmeyi kaldırmaz. Başarı sonrası yeniden açılışta satır okunmuş görünür.

## İzlenebilirlik kaydı

### Yeniden üretim için davranış sözleşmesi

payload_json nesne veya JSON metni olabilir. Ayrıştırma başarısızsa type üzerinden varsayılan mesaj göster. Yalnızca okunmamış satırda Okundu göster. Başarıda satırı güncelle, hatada önceki durumu koru.

Görev 08 / Bildirimler. Gereksinimi, kullanılan promptu, değişen dosyaları ve gerçekten çalıştırılan kontrolleri docs/07-pdd-traceability.md ile docs/11-pdd-execution-log.md içinde ilişkilendir. Planlanan senaryoları geçmiş test sonucu gibi kaydetme.

[Görev promptu](../prompts/08-notification.md) · [Ekran envanteri](../04-screen-inventory.md) · [API sözleşmesi](../06-api-contracts.md)

## Bildirim olayları

Hedef üretimde başarılı hikâye kaydı oluşturana story_generated, başarılı test kaydı gönderene quiz_completed bildirimi oluşturur. payload içinde message ve ilgili storyId veya attemptId bulunur. Bildirim tercihi kapalıysa kayıt oluşmaz. Başarısız işlem, okundu işareti ve aynı olayın tekrar işlenmesi yeni bildirim oluşturmaz. Yeni test denemesi ayrı olaydır. Bildirim yazma hatasını kaydet, tamamlanmış işlemi başarısız gösterme. Ayrıntı ve kabul örnekleri [görev 08](../prompts/08-notification.md) içindedir.
