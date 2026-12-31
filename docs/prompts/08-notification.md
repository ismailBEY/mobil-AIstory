# Bildirimler görev promptu

## Amaç ve kapsam

Uygulama içi bildirimleri listele ve okundu işaretle. Push bildirimi kapsam dışıdır.

## Referanslar ve bağlam

Önce [gereksinim belgesi](../modules/notification.md), [kod standardı](../15-coding-standards.md), [UI/UX](../10-ui-ux-guidelines.md), [API](../06-api-contracts.md), [rota envanteri](../04-screen-inventory.md) ve [bağımsız üretim sözleşmesini](../13-independent-reproduction.md) oku.

03 oturumu ve 04 profil bağlantısı gerekir. Özgün uygulama kodunu üretim kaynağı olarak okuma.

## Veri modelleri ve ilişkiler

Notification: id int, type String, payload_json nesne, JSON metni veya null, read_at nullable tarih, created_at tarih. Mesaj payload içindeki message alanından alınır.

## Ekranlar ve kullanıcı akışları

### /notifications

`ScreenFrame → RefreshIndicator → ListView → ListTile`

Zil, mesaj, dd.MM.yyyy tarih. Okunmamışta aktif zil ve Okundu düğmesi. Boşta Yeni bildirimin yok.

## İş kuralları

payload_json message doluysa göster. Boş veya bozuksa story_generated için Yeni hikâyen hazır., quiz_completed için Anlama testi tamamlandı. diğerleri için genel mesaj. read_at null değilse düğme gösterme. Başarısız işlemde satır değişmez.

## API ve veri iletişimi

GET /api/user/notifications → [{"id":2,"type":"story_generated","payload_json":"{\"message\":\"Hikâyen hazır\"}","read_at":null,"created_at":"2026-12-31T10:00:00Z"}]. PATCH /api/user/notifications/2/read → {"id":2,"read":true}.

## Roller ve erişim

learner kişisel öğrenme işlemlerini, viewer paylaşılan içerikleri kullanır. editor yorum moderasyonu, admin yönetim ve öğrenme işlemlerini görür. Bu görevde yalnız kapsamına giren işlemleri aç. Kişisel veriler oturum sahibine aittir.

## Doğrulama ve hata davranışı

Liste yükleniyor → dolu, boş veya hata. Okundu → bekliyor → yeniden yükleme. read_at dolunca düğme kalkar. PATCH hata verirse satır okunmamış kalır.


## Modüller arası ilişkiler

03 oturumu ve 04 profil bağlantısı gerekir.

## Mimari ve kodlama kuralları

| Dosya | Sınıf veya yöntem sözleşmesi | Sorumluluk |
|---|---|---|
| `lib/src/screens/account_screens.dart` | `NotificationsScreen` | Bildirim listesini ve okundu eylemini gösterir. |
| `lib/src/screens/account_screens.dart` | `loadNotifications() → Future<void>; markNotificationRead(int id) → Future<void>` | Başarılı PATCH sonrası listeyi yeniden yükler. |
| `lib/src/screens/account_screens.dart` | `parseNotificationMessage(dynamic payload, String type) → String` | Nesne, JSON metni ve bozuk veride mesaj seçer. |

İmzalar yeni üretim için hedef sözleşmedir. Aynı sorumluluktaki yöntemleri ilgili sınıfta tut; ayrı bir global durum oluşturma. Widget geçici form durumunu, Riverpod ortak oturum durumunu yönetir. Asenkron işlem tamamlandığında widget hâlâ bağlıysa görünümü güncelle. Controller kaynaklarını dispose et.

## Test senaryoları

| Başlangıç | Eylem | Beklenen sonuç |
|---|---|---|
| Bozuk payload | Listeyi aç | Tür mesajı görünür, liste açılır. |
| Okunmamış satır | Okundu ve yeniden aç | Düğme kaybolur. |
| PATCH başarısız | Okundu | Düğme kalır, hata görünür. |

### Uygulama ayrıntısı

parseNotificationMessage önce payload_json nesnesini veya JSON metnini okur. message boşsa type varsayılanına döner. PATCH yanıtında read=false ise başarı gösterme. Tekrar GET ile read_at değerini doğrula.

## Kabul ölçütleri

Yukarıdaki senaryoların görünür sonucu ve istek sayısı doğrulanır. Başarılı, başarısız ve çalıştırılmamış kontroller ayrı kaydedilir. Örnek API testi canlı servis doğrulaması sayılmaz.

## Uygulama talimatı

1. Bağımlılıkları ve ilgili modülü oku.
2. Dosya sorumluluklarını ve yöntem imzalarını uygula.
3. Ekran ağacını, durumları ve veri bağlantılarını kur.
4. Test senaryolarını çalıştır, sonuçları kaydet.
5. Kapsam dışı özelliği ekleme. İzlenebilirlik kaydını güncelle.

## İzlenebilirlik kaydı

Görev 08 için gereksinimi, değişen dosyaları, çalıştırılan testleri ve açık işleri docs/07-pdd-traceability.md ile docs/11-pdd-execution-log.md içinde ilişkilendir.
