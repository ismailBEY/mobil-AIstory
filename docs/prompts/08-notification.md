# Bildirimler görev promptu

## Amaç ve kapsam

Uygulama içi bildirimleri listele ve okundu işaretle. Push bildirimi kapsam dışıdır.

## Referanslar ve bağlam

Kesinlik, normatif kaynak önceliği ve doğrulama dili için docs/12-prompt-standard.md kurallarını uygula.

Ortak sözleşmeler için [API örnekleri](../16-api-examples.md), [ekran sözleşmeleri](../17-screen-contracts.md), [durum sözleşmeleri](../18-state-contracts.md) ve [üretim sırası](../19-production-sequence.md) belgelerini kullan. Göreve ait rota, veri ve durum ayrıntılarını bu belgedeki kapsamla sınırla.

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

Yetki kodları ve tam rol matrisi [kimlik doğrulama sözleşmesinde](../05-authentication-authorization.md) tanımlıdır. UI görünürlüğü backend authorization yerine geçmez. Her korumalı istek Bearer JWT, endpoint izni ve gerekiyorsa kullanıcı/kaynak sahipliğiyle doğrulanır.

### Bu göreve özel rol sınırı

Yalnız learner/admin kendi bildirimlerini listeler/okundu işaretler. Push/Firebase bu görevin parçası değildir. Olay türleri ve preference davranışı modülün bildirim olayları tablosundadır.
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

### Bildirim durum sözleşmesi
NotificationItem alanları id:int, type:String, payload:dynamic, readAt:DateTime?, createdAt:DateTime?. loadNotifications() → Future<List<NotificationItem>>, markNotificationRead(int id) → Future<void>, parseNotificationMessage(dynamic payload,String type) → String.
Liste ilk açılışta loading, sonra data veya empty olur. Okundu sırasında yalnız ilgili satırın düğmesini kilitle. PATCH read=true sonrası GET ile yenile. read=false veya hata halinde satırı okunmamış bırak ve mesaj göster. Bozuk JSON tür varsayılanına düşer.
Test örneği: id=2 okunmamış satırda bir PATCH ve ardından bir GET yapılır. read_at dolu dönünce Okundu düğmesi kaybolur. PATCH başarısızsa GET ve başarı bildirimi oluşmaz.

### Durum sahibi ve veri örneği

NotificationsScreen satır kimliğiyle bekleme durumunu tutar. Yeniden yükleme bitmeden aynı satır ikinci kez gönderilmez.

PATCH /api/user/notifications/2/read için kısaltılmış örnek yanıt

```json
{
  "id": 2,
  "read": true
}
```

Eksik veya null alanları veri modelindeki varsayılanlarla ele al. Zorunlu kimlik veya sonuç yoksa işlemi başlatma.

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

## Bildirim olayları sözleşmesi

Bildirimler uygulama içidir. Bu hedef davranış yeni üretimde uygulanır. Olay kaydı için [modül sözleşmesini](../modules/notification.md) de kullan.

| Olay | Alıcı | Tür | Mesaj ve içerik | Oluşma zamanı |
|---|---|---|---|---|
| Hikâye üretimi başarıyla kaydedildi | Hikâyeyi oluşturan kullanıcı | story_generated | Yeni hikâyen hazır. payload içinde storyId ve message | Hikâye kaydı tamamlandıktan sonra |
| Anlama testi tamamlandı | Testi gönderen kullanıcı | quiz_completed | Anlama testi tamamlandı. payload içinde attemptId ve message | Deneme sonucu kaydedildikten sonra |

Ayarlar notificationsEnabled=false ise yeni uygulama içi bildirim oluşturma. Üretim veya test başarısızsa bildirim oluşturma. Bir başarılı işlem aynı olay için bir bildirim oluşturur. Aynı kaydedilmiş denemenin tekrar işlenmesi ikinci bildirim oluşturmamalı. Kullanıcının bilinçli yeni test denemesi ayrı olaydır. Bildirim yazma hatasını kaydet. Başarılı hikâye veya test sonucunu kullanıcıya başarısız diye gösterme.

Kabul örnekleri. Etkin tercih ve başarılı üretimde bir bildirim; başarısız üretimde sıfır. Devre dışı tercihte sıfır yeni bildirim. Başarılı quizde bir bildirim. Okundu işleminde yeni bildirim oluşmaz. Olay tekrarında aynı kayıt için sayı artmaz. Bu senaryoları geçici verilerle doğrula.
