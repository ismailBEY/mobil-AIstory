# Kitaplık görev promptu

## Amaç ve kapsam

Kişisel hikâye listesi, arama, ayrıntı, paylaşım ve silme akışlarını oluştur.

## Referanslar ve bağlam

Kesinlik, normatif kaynak önceliği ve doğrulama dili için docs/12-prompt-standard.md kurallarını uygula.

Ortak sözleşmeler için [API örnekleri](../16-api-examples.md), [ekran sözleşmeleri](../17-screen-contracts.md), [durum sözleşmeleri](../18-state-contracts.md) ve [üretim sırası](../19-production-sequence.md) belgelerini kullan. Göreve ait rota, veri ve durum ayrıntılarını bu belgedeki kapsamla sınırla.

Önce [gereksinim belgesi](../modules/library.md), [kod standardı](../15-coding-standards.md), [UI/UX](../10-ui-ux-guidelines.md), [API](../06-api-contracts.md), [rota envanteri](../04-screen-inventory.md) ve [bağımsız üretim sözleşmesini](../13-independent-reproduction.md) oku.

03 oturum ve 07 hikâye verisi gerekir. Paylaşım 13 keşif listesini etkiler. Özgün uygulama kodunu üretim kaynağı olarak okuma.

## Veri modelleri ve ilişkiler

Story: id int, topic, level, source_text String, created_at tarih, is_shared 0/1 veya bool. Ayrıntı structured_content.title varsa başlıkta onu kullanır. Filtre durumu query String ve level String.

## Ekranlar ve kullanıcı akışları

### /library

`ScreenFrame → AppBar arama ikonu → RefreshIndicator → ListView → Card`

Kartta tek satır konu, iki satır kaynak, seviye · tarih. Boşta Hikâye oluştur.

### /library/search

`ScreenFrame → Konuya göre ara → Seviye dropdown → sonuç listesi`

Tümü, A1, A2, B1, B2, C1. Metin ve seçim değişince görünür liste yenilenir.

### /library/:id

`ScreenFrame → başlık → seviye ve tarih → dört satır önizleme → eylemler`

Hikâyeyi oku, Toplulukla paylaş veya Paylaşımı durdur, Hikâyeyi sil. Silmede Vazgeç ve Sil.

## İş kuralları

Arama topic alanında trim ve harf duyarsız çalışır. Tümü seviye koşulunu kaldırır. Boş kaynak ve eşleşmeyen arama farklı mesaj verir. Paylaşım görünümü yalnız başarı sonrası değişir. Vazgeç istek göndermez. Doğrudan ayrıntıda id ile yükle.

## API ve veri iletişimi

GET /api/stories → [{"id":12,"topic":"A lost cat","level":"A2","source_text":"The cat ran.","is_shared":0}]. GET /api/stories/12 → ayrıntı. PATCH /api/stories/12/share {"isShared":true}. DELETE /api/stories/12 → başarı.

## Roller ve erişim

Yetki kodları ve tam rol matrisi [kimlik doğrulama sözleşmesinde](../05-authentication-authorization.md) tanımlıdır. UI görünürlüğü backend authorization yerine geçmez. Her korumalı istek Bearer JWT, endpoint izni ve gerekiyorsa kullanıcı/kaynak sahipliğiyle doğrulanır.

### Bu göreve özel rol sınırı

learner/admin kişisel kitaplığa erişir. Paylaşım ve silme hikâye sahibiyle sınırlıdır; admin rolü gizli hikâye owner/shared sorgu kuralını atlamaz.
## Doğrulama ve hata davranışı

Liste yükleniyor → kaynak liste hazır. Arama veya seviye değişimi → yerel filtre → sonuç veya eşleşme yok. Paylaşım ve silmede bekleme → başarıda yenile, hatada mevcut görünüm.


## Modüller arası ilişkiler

03 oturum ve 07 hikâye verisi gerekir. Paylaşım 13 keşif listesini etkiler.

## Mimari ve kodlama kuralları

| Dosya | Sınıf veya yöntem sözleşmesi | Sorumluluk |
|---|---|---|
| `lib/src/screens/learning_screens.dart` | `LibraryScreen, LibrarySearchScreen, StoryDetailScreen` | Liste, filtre ve ayrıntı görünümleri. |
| `lib/src/screens/learning_screens.dart` | `loadStories() → Future<List<Story>>; applyStoryFilters(List<Story> stories, String query, String level) → List<Story>` | Metin ve seviyeyi birlikte uygular. |
| `lib/src/screens/learning_screens.dart` | `shareStory(int id, bool isShared) → Future<void>; deleteStory(int id) → Future<void>` | Başarıdan sonra ilgili listeyi yeniler. |

İmzalar yeni üretim için hedef sözleşmedir. Aynı sorumluluktaki yöntemleri ilgili sınıfta tut; ayrı bir global durum oluşturma. Widget geçici form durumunu, Riverpod ortak oturum durumunu yönetir. Asenkron işlem tamamlandığında widget hâlâ bağlıysa görünümü güncelle. Controller kaynaklarını dispose et.

## Test senaryoları

| Başlangıç | Eylem | Beklenen sonuç |
|---|---|---|
| cat ve A2 | Filtreyi uygula | Yalnız iki koşulu sağlayanlar görünür. |
| Eşleşme yok | Metni değiştir | Eşleşen hikâye yok mesajı. |
| Silme onayı | Vazgeç | DELETE yok. |
| Paylaşım başarılı | Ayrıntıyı yeniden aç | Paylaşımı durdur görünür. |

### Uygulama ayrıntısı

applyStoryFilters önce query.trim().toLowerCase ile topic üzerinde arar, sonra level Tümü değilse seviye eşitliği uygular. Arama alanını yeniden çizimde koru. Kart başlığı structured_content.title yoksa topic olur. Ayrıntı extra olmadan GET ile açılır.

### Liste ve ayrıntı durum sözleşmesi
Story alanları id:int, topic:String, level:String, sourceText:String, createdAt:DateTime?, isShared:bool. LibrarySearchScreen yerel query:String ve selectedLevel:String tutar. applyStoryFilters(List<Story> stories,String query,String level) → List<Story> saf filtre uygular.
İlk GET sonrası kaynak liste saklanır. Metin ve seviye değişince yeniden filtrelenir, yeni GET gönderilmez. Yenilemede aynı filtreler yeni listeye uygulanır. Boş kaynakta Hikâye oluştur, eşleşme yoksa Eşleşen hikâye yok göster.
StoryDetailScreen id:int ile GET yapar. Paylaşım düğmesi isShared değerine göre etiketlenir. Başarı sonrası ayrıntı ve liste yenilenir. Silme iletişim kutusunda Vazgeç istek göndermez, Sil tek DELETE yapar. Hata halinde kayıt görünür kalır.
Test örneği: cat A2, cat B1 ve train A2 içinden cat + A2 yalnız ilkini gösterir. Tümü seçilince iki cat görünür. Silme iptalinde DELETE sayısı 0 olur.

### Durum sahibi ve veri örneği

LibrarySearchScreen query ve selectedLevel yerel durumunu tutar. Kaynak liste ayrı saklanır. Filtre değişimi ağ çağrısı oluşturmaz. Ayrıntı kimlikten yüklenir.

GET /api/stories için kısaltılmış örnek yanıt

```json
[
  {
    "id": 12,
    "topic": "A lost cat",
    "level": "A2",
    "source_text": "The cat ran.",
    "is_shared": 0,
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

Görev 12 için gereksinimi, değişen dosyaları, çalıştırılan testleri ve açık işleri docs/07-pdd-traceability.md ile docs/11-pdd-execution-log.md içinde ilişkilendir.
