# Rol yönetimi modülü

## Amaç ve kapsam

Yöneticinin kullanıcıları bulmasını ve merkezi rol kataloğundan rol atamasını sağlar. Editör ve yönetici topluluk yorumlarında moderasyon işlemlerini görür.

## Veri modelleri ve ilişkiler

`roles` ve `permissions` tablolarında `code` alanları bulunur. `role_permissions` rol ile izinleri, `user_roles` kullanıcı ile rolleri ilişkilendirir. `story_comments.status` görünürlük durumunu tutar.

Alanların tam tanımları [veri modeli belgesinde](../03-database-design.md) bulunur.

## Ekranlar ve kullanıcı akışları

1. Profildeki Yönetim bağlantısı `/admin/users` ekranını açar.
2. Kullanıcı adı veya e-posta ile arama yapılır.
3. Kullanıcı seçilince `/admin/users/:id/roles` açılır.
4. Roller seçilir, kaydedilir ve önceki ekrana dönülür.
5. Editör veya yönetici topluluk yorumunu gizleyebilir.

## API ve veri iletişimi

`GET /api/admin/users` `page`, `limit`, `search` alır ve `users` dizisini döndürür. `GET /api/admin/roles` rol ve izinleri döndürür. `PUT /api/admin/users/:id/roles` `{roleCodes:[...]}` alır. `PATCH /api/comments/:id/moderation` `{status:"hidden"|"visible"}` alır.

## İş kuralları ve erişim

Kayıt sırasında `learner` atanır. `admin` rol atar, `editor` yorumları yönetir, `learner` kişisel öğrenme işlemlerini yapar, `viewer` açık içeriği okur. En az bir geçerli rol gerekir. Yönetici kendi admin rolünü kaldıramaz.

## Doğrulama ve ekran durumları

Liste ve rol yüklemesinde bekleme, boş arama ve yeniden deneme gösterilir. Geçersiz rol 400, izin eksikliği 403, kendi admin rolünü kaldırma 409 döndürür. Kaydetme hatası ekranda gösterilir.

## Modüller arası ilişkiler

Kullanıcı yönetimi kullanıcı listesini sağlar. Kimlik doğrulama oturumu ve rol bilgisi, ana menü ile topluluk ekranlarının görünümünü etkiler.

## Mimari ve kodlama kuralları

`AdminUsersScreen` ve `AdminUserRolesScreen` mevcut Riverpod, Dio ve GoRouter düzenini kullanır. Rol kataloğu sunucudan alınır. Sunucuda izinler güncel rol kayıtlarıyla değerlendirilir.

## Test senaryoları ve kabul ölçütleri

1. Admin arama yapıp geçerli rol atar.
2. Öğrenci yönetim isteğinde 403 alır.
3. Bilinmeyen rol 400 döndürür.
4. Kendi admin rolünü kaldırma 409 döndürür.
5. Editör yorumu gizler, izinsiz kullanıcı moderasyon yapamaz.

Bu senaryolar beklenen davranışı tanımlar. Çalıştırılmış doğrulamalar için [test planına](../08-test-plan.md) ve [PDD geliştirme kaydına](../11-pdd-execution-log.md) bakın.

## İlgili görev promptu

[Rol yönetimi görev promptu](../prompts/05-role-management.md) bu gereksinimleri geliştirme adımlarına bağlar. [API sözleşmesi](../06-api-contracts.md) ve [ekran envanteri](../04-screen-inventory.md) ortak ayrıntıları içerir.
