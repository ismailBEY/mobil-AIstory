# Topluluk ve keşif görev promptu

## Amaç ve kapsam

Paylaşılan hikâyeleri, yorumları ve lider tablosunu göster. Kişisel paylaşım 12 kapsamındadır.

## Referanslar ve bağlam

Kesinlik, normatif kaynak önceliği ve doğrulama dili için docs/12-prompt-standard.md kurallarını uygula.

Ortak sözleşmeler için [API örnekleri](../16-api-examples.md), [ekran sözleşmeleri](../17-screen-contracts.md), [durum sözleşmeleri](../18-state-contracts.md) ve [üretim sırası](../19-production-sequence.md) belgelerini kullan. Göreve ait rota, veri ve durum ayrıntılarını bu belgedeki kapsamla sınırla.

Önce [gereksinim belgesi](../modules/community-discovery.md), [kod standardı](../15-coding-standards.md), [UI/UX](../10-ui-ux-guidelines.md), [API](../06-api-contracts.md), [rota envanteri](../04-screen-inventory.md) ve [bağımsız üretim sözleşmesini](../13-independent-reproduction.md) oku.

03 oturum ve 12 paylaşım durumu gerekir. Özgün uygulama kodunu üretim kaynağı olarak okuma.

## Veri modelleri ve ilişkiler

Story: id int, topic, source_text, translated_text, level, username String. Comment: id int, username, body, status String, created_at tarih. LeaderboardEntry: username String, rank (XP eşiğinden gelen unvan) String, xp int; ekrandaki sıra dizin + 1'dir.

## Ekranlar ve kullanıcı akışları

### /explore

`ScreenFrame → AppBar kupa ikonu → ListView → kartlar`

Kartta tek satır konu, iki satır kaynak, seviye · yazar, sağ ok. Kupa /leaderboard açar.

### /explore/:id

`ScreenFrame → kaynak → ayırıcı → çeviri → Yorumlar → avatar/ad/metin → yorum formu`

learner/admin için Yorum yaz ve Yorum ekle. editor/admin için görünür yorumda gizleme ikonu.

### /leaderboard

`ScreenFrame → ListView → ListTile`

Sıra, kullanıcı adı, rank ve XP. Sunucu sırasıyla en çok 10 kayıt.

## İş kuralları

Yorum trim sonrası 1–2000 karakter. Gönderimde düğme kilitli, başarıda taslak temizlenir ve liste yenilenir. Hata halinde taslak kalır. viewer yorum alanı görmez. Doğrudan ayrıntı id ile yüklenir. Gizleme hatasında satır korunur.

## API ve veri iletişimi

GET /api/stories/explore → paylaşılan hikâye dizisi. GET /api/stories/12/comments → [{"id":31,"story_id":12,"user_id":7,"username":"deniz","body":"Güzel","created_at":"2026-12-31T10:00:00Z"}]. Yalnız visible kayıtlar döner, status alanı response'ta yoktur. POST aynı yol {"body":"Güzel"}. PATCH /api/comments/31/moderation {"status":"hidden"}. GET /api/leaderboard → [{"username":"deniz","rank":"Gezgin","xp":120}]. Sunucu dizisinin sırası XP azalan; görünür sıra listedeki indeks + 1'dir.

## Roller ve erişim

Yetki kodları ve tam rol matrisi [kimlik doğrulama sözleşmesinde](../05-authentication-authorization.md) tanımlıdır. UI görünürlüğü backend authorization yerine geçmez. Her korumalı istek Bearer JWT, endpoint izni ve gerekiyorsa kullanıcı/kaynak sahipliğiyle doğrulanır.

### Bu göreve özel rol sınırı

Giriş yapmış tüm roller paylaşılan hikâye ve lider tablosunu görür. learner/admin yorum yazar; editor/admin moderasyon yapar; viewer için yazma alanı gösterilmez.
## Doğrulama ve hata davranışı

Keşif yükleniyor → liste veya boş. Ayrıntı → yorum listesi. Gönderim başarıda taslağı temizler ve listeyi yeniler. Moderasyon başarıda listeyi yeniler. Hata halinde taslak veya satır korunur.


## Modüller arası ilişkiler

03 oturum ve 12 paylaşım durumu gerekir.

## Mimari ve kodlama kuralları

| Dosya | Sınıf veya yöntem sözleşmesi | Sorumluluk |
|---|---|---|
| `lib/src/screens/learning_screens.dart` | `ExploreScreen, CommunityStoryScreen, LeaderboardScreen` | Keşif, yorum ve sıralama ekranları. |
| `lib/src/screens/learning_screens.dart` | `loadExplore() → Future<List<Story>>; loadComments(int id) → Future<List<Comment>>` | Paylaşılan hikâyeleri ve seçilen hikâyenin yorumlarını yükler. |
| `lib/src/screens/learning_screens.dart` | `submitComment(int id, String body) → Future<void>; moderateComment(int id, String status) → Future<void>; loadLeaderboard() → Future<void>` | Başarılı işlem sonrası listeyi yeniler. |

İmzalar yeni üretim için hedef sözleşmedir. Aynı sorumluluktaki yöntemleri ilgili sınıfta tut; ayrı bir global durum oluşturma. Widget geçici form durumunu, Riverpod ortak oturum durumunu yönetir. Asenkron işlem tamamlandığında widget hâlâ bağlıysa görünümü güncelle. Controller kaynaklarını dispose et.

## Test senaryoları

| Başlangıç | Eylem | Beklenen sonuç |
|---|---|---|
| Özel ve paylaşılan hikâye | Keşfi aç | Yalnız paylaşılan görünür. |
| Boş yorum | Gönder | POST yok. |
| Geçerli yorum | Gönder ve yeniden aç | Yorum listede görünür. |
| editor | Yorumu gizle | Yenilenen görünür listeden kalkar. |
| viewer | Ayrıntıyı aç | Yorum formu görünmez. |

### Uygulama ayrıntısı

Yorum isteği body alanını trim edilmiş metinle gönderir. Gönderim bitene kadar düğmeyi kilitle. Moderasyon yalnız editor/admin için görünür. Yorum gizlenince GET listesini yenile. Lider tablosu sunucunun sırasını korur.

### Keşif ve yorum durum sözleşmesi
Comment alanları id:int, storyId:int, userId:int, username:String, body:String, createdAt:DateTime?; moderation `status` yalnız PATCH yanıtında kullanılır, GET listesindeki kayıtta yoktur. LeaderboardEntry alanları username:String, rank:String (unvan), xp:int. CommunityStoryScreen id:int alır. loadExplore() → Future<List<Story>>, loadComments(int id) → Future<List<Comment>>, submitComment(int id,String body) → Future<void>, moderateComment(int id,String status) → Future<void>.
Ayrıntı önce hikâyeyi, ardından yorumları yükler. Yorum yükleme hatası hikâye metnini kaldırmaz, yorum bölümünde tekrar dene gösterilir. Form yerel taslağı tutar. Trim sonrası 1–2000 karakter. Gönderimde düğme kapalıdır. Başarıda taslak temizlenir ve yorumlar yenilenir, hatada taslak korunur.
editor/admin gizleme sonrası liste yenilenir. viewer yorum alanı görmez. Lider tablosu sunucu sırasını korur ve en çok 10 satır gösterir.
Test örneği: boş yorumda POST yoktur. Geçerli yorumda bir POST ve bir yorum GET yapılır. Gizleme başarısızsa satır korunur. Doğrudan /explore/12 açılışında extra olmadan hikâye ve yorumlar yüklenir.

### Durum sahibi ve veri örneği

CommunityStoryScreen hikâye, yorum yükleme ve yorum gönderme durumlarını ayrı tutar. Yorum hatası hikâye görünümünü kaldırmaz.

GET /api/stories/12/comments için kısaltılmış örnek yanıt

```json
[
  {
    "id": 31,
    "username": "deniz",
    "body": "Güzel",
    "created_at": "2026-12-31T10:00:00Z"
  }
]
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

Görev 13 için gereksinimi, değişen dosyaları, çalıştırılan testleri ve açık işleri docs/07-pdd-traceability.md ile docs/11-pdd-execution-log.md içinde ilişkilendir.
