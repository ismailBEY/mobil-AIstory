# Topluluk ve keşif modülü

## Amaç ve kapsam

Kullanıcıların paylaşılan hikâyeleri keşfetmesini, yorumları okumasını ve izinleri varsa yorum yapmasını sağlar. Lider tablosu XP sıralamasını gösterir.

## Veri modelleri ve ilişkiler

`stories.is_shared` paylaşım durumunu, `story_shares` paylaşım kaydını tutar. `story_comments` içindeki `story_id`, `user_id`, `body`, `status`, `created_at` yorumları hikâye ve kullanıcıyla ilişkilendirir. Lider tablosu `users` içindeki XP, seviye ve seri alanlarını kullanır.

Alanların tam tanımları [veri modeli belgesindedir](../03-database-design.md).

## Ekranlar ve kullanıcı akışları

1. `/explore` paylaşılan hikâyeleri listeler.
2. `/explore/:id` hikâye ayrıntısını ve görünür yorumları açar.
3. İzinli kullanıcı yorumunu gönderir. Liste yenilenir.
4. Editör veya yönetici görünür yorumu gizleyebilir.
5. `/leaderboard` XP sıralamasını gösterir.

## API ve veri iletişimi

`GET /api/stories/explore` açık hikâyeleri döndürür. `GET/POST /api/stories/:id/comments` yorumları listeler veya `{body}` alır. `PATCH /api/comments/:id/moderation` `{status}` alır. `GET /api/leaderboard` sıralamayı döndürür.

## İş kuralları ve erişim

Yorum 1–2000 karakter olmalıdır. Yorum oluşturma `comment:create`, moderasyon `comment:moderate` izni gerektirir. Görünür yorumlar listelenir. Lider tablosunda XP azalan sırada ilk 10 kullanıcı gösterilir.

## Doğrulama ve ekran durumları

Keşif boşsa açıklama, yüklemede bekleme, ağ hatasında yeniden deneme gösterilir. Boş yorum gönderilmez. Gönderme ve moderasyon hatalarında kullanıcı bilgilendirilir.

## Modüller arası ilişkiler

Kitaplık paylaşım durumunu değiştirir. Rol yönetimi yorum işlemlerini etkiler. Hikâye öğrenme ayrıntı ekranına içerik sağlar.

## Mimari ve kodlama kuralları

`ExploreScreen`, `CommunityStoryScreen` ve `LeaderboardScreen` mevcut `learning_screens.dart` içinde yer alır. Dio ile veri alınır, GoRouter ile ayrıntıya gidilir.

## Test senaryoları ve kabul ölçütleri

1. Paylaşılan hikâye keşifte görünür.
2. Boş yorum reddedilir.
3. Geçerli yorum listede görünür.
4. Editörün gizlediği yorum görünür listeden çıkar.
5. İzleyicinin yorum gönderimi reddedilir.
6. Lider tablosu XP sırasını gösterir.

Senaryolar beklenen davranışı tanımlar. Gerçekleşen kontroller için [test planına](../08-test-plan.md) ve [PDD geliştirme kaydına](../11-pdd-execution-log.md) bakın.

## İlgili görev promptu

Bu modülün kapsamı mevcut [hikâye öğrenme görev promptu](../prompts/07-story-learning-module.md) ile ilişkilidir. [API sözleşmesi](../06-api-contracts.md) ve [ekran envanteri](../04-screen-inventory.md) ortak ayrıntıları içerir.
