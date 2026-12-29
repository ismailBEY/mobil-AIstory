# Kitaplık modülü

## Amaç ve kapsam

Kullanıcının kendi hikâyelerini listelemesini, konu ve seviyeye göre aramasını, ayrıntılarını açmasını, paylaşmasını ve silmesini sağlar.

## Veri modelleri ve ilişkiler

`stories` içindeki `id`, `user_id`, `topic`, `level`, `source_language`, `target_language`, `is_shared`, `created_at` alanları liste ve ayrıntıda kullanılır. `bookmarks` kullanıcı ile hikâye arasındaki yer imi ilişkisini, `story_shares` paylaşım kaydını tutar.

Alanların tam tanımları [veri modeli belgesindedir](../03-database-design.md).

## Ekranlar ve kullanıcı akışları

1. `/library` kişisel hikâyeleri listeler.
2. `/library/search` konu metni ve A1–C1 seviye filtresini uygular.
3. `/library/:id` ayrıntıyı açar. Okuma ve paylaşım işlemleri buradan seçilir.
4. Silme onayından sonra liste yenilenir. Boş kitaplık üretim ekranına bağlantı sunar.

## API ve veri iletişimi

`GET /api/stories` kişisel listeyi, `GET /api/stories/:id` ayrıntıyı döndürür. `PATCH /api/stories/:id/share` `{isShared:boolean}` alır. `DELETE /api/stories/:id` hikâyeyi siler. `GET/POST /api/user/bookmarks` yer imlerini listeler veya `storyId` ile ekler. `DELETE /api/user/bookmarks/:storyId` kaldırır.

## İş kuralları ve erişim

Kişisel liste oturum sahibine aittir. Arama ve seviye filtresi yüklenen listeye uygulanır. Paylaşma ve silme hikâye sahibinin iznini gerektirir. Yer imi erişilebilir hikâyeye eklenir.

## Doğrulama ve ekran durumları

Yükleme sırasında bekleme, boş listede açıklama, ağ hatasında yeniden deneme gösterilir. Arama sonucu yoksa filtreyi değiştirme önerilir. Silme veya paylaşma başarısızsa hata gösterilir.

## Modüller arası ilişkiler

Hikâye öğrenme üretim ve okuyucuyu, topluluk modülü paylaşılmış hikâyeleri kullanır. Kimlik doğrulama kullanıcı oturumunu sağlar.

## Mimari ve kodlama kuralları

`LibraryScreen`, `LibrarySearchScreen` ve `StoryDetailScreen` mevcut `learning_screens.dart` içinde Dio ve GoRouter ile çalışır. Ortak durum bileşenleri `shared.dart` içindedir.

## Test senaryoları ve kabul ölçütleri

1. Yeni hesapta boş kitaplık gösterilir.
2. Konu ve seviye filtresi eşleşen hikâyeleri gösterir.
3. Paylaşım değişikliği ayrıntıya yansır.
4. Silinen hikâye listeden kalkar.
5. Başka kullanıcıya ait özel hikâye açılamaz.

Senaryolar beklenen davranışı tanımlar. Gerçekleşen kontroller için [test planına](../08-test-plan.md) ve [PDD geliştirme kaydına](../11-pdd-execution-log.md) bakın.

## İlgili görev promptu

Bu modülün kapsamı mevcut [hikâye öğrenme görev promptu](../prompts/07-story-learning-module.md) ile ilişkilidir. [API sözleşmesi](../06-api-contracts.md) ve [ekran envanteri](../04-screen-inventory.md) ortak ayrıntıları içerir.
