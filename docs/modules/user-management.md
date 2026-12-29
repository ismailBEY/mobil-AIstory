# Kullanıcı yönetimi modülü

## Amaç ve kapsam

Kullanıcının profilini ve tercihlerini yönetmesini sağlar. Kayıt, giriş ve oturum akışları [kimlik doğrulama modülündedir](authentication.md). Yönetici kullanıcı araması rol yönetimi modülündedir.

## Veri modelleri ve ilişkiler

`users` tablosunda `id`, `username`, `email`, `password`, `avatar`, `xp`, `level`, `streak` bulunur. `user_settings` kullanıcıya bire bir bağlıdır ve `preferred_level`, `native_language`, `notifications_enabled`, `theme` alanlarını tutar. `user_roles` kullanıcı ve rol ilişkisini saklar.

Alanların tam tanımları [veri modeli belgesinde](../03-database-design.md) bulunur.

## Ekranlar ve kullanıcı akışları

1. `/profile` kullanıcı bilgileri ve ilerleme özetini gösterir.
2. `/profile/edit` kullanıcı adını, `/settings` seviye, dil, tema ve bildirim tercihini günceller.
3. Başarılı değişiklik sonrası ilgili ekranda geri bildirim gösterilir. Çıkış için kimlik doğrulama modülü kullanılır.

## API ve veri iletişimi

`POST /api/auth/register` `{username,email,password,nativeLanguage}` alır. `POST /api/auth/login` `{username,password}` alır ve token ile kullanıcı döndürür. `GET /api/auth/me` oturumu doğrular. `PATCH /api/user/profile` profil alanlarını günceller. `GET/PATCH /api/user/settings` tercihleri okur ve kaydeder.

## İş kuralları ve erişim

Kullanıcı adı 3–32, parola 6–128 karakterdir. E-posta geçerli ve benzersiz olmalıdır. Yeni kullanıcı `learner` rolünü alır. Profil ve ayarlar oturum sahibine aittir. Kullanıcı araması rol yönetimi akışında yetkili kullanıcıya açılır.

## Doğrulama ve ekran durumları

Formda zorunlu alan ve biçim hataları gösterilir. Yinelenen kullanıcı adı veya e-posta için anlaşılır mesaj sunulur. Oturum doğrulanamazsa girişe dönülür. Kaydetme sırasında düğme bekleme durumuna geçer. Başarıda geri bildirim gösterilir.

## Modüller arası ilişkiler

Ana sayfa oturum bilgisini kullanır. Rol yönetimi kullanıcı aramasını, bildirim ve raporlama profilden açılan ekranları sağlar.

## Mimari ve kodlama kuralları

`AuthRepository` API çağrılarını, `AuthController` oturum durumunu yönetir. Token `flutter_secure_storage` içinde tutulur. Profil ve ayarlar `account_screens.dart` içinde mevcut Dio ve GoRouter düzenini kullanır.

## Test senaryoları ve kabul ölçütleri

1. Geçerli kayıt 201 döndürür ve öğrenci rolü atanır.
2. Geçersiz e-posta veya kısa parola reddedilir.
3. Doğru giriş oturumu açar, yanlış parola hata gösterir.
4. Profil ve ayarlar kaydedilip yeniden okunur.
5. Çıkıştan sonra korunan ekran girişe yönlendirir.

Bu senaryolar beklenen davranışı tanımlar. Çalıştırılmış doğrulamalar için [test planına](../08-test-plan.md) ve [PDD geliştirme kaydına](../11-pdd-execution-log.md) bakın.

## İlgili görev promptu

[Kullanıcı yönetimi görev promptu](../prompts/04-user-management.md) bu gereksinimleri geliştirme adımlarına bağlar. [API sözleşmesi](../06-api-contracts.md) ve [ekran envanteri](../04-screen-inventory.md) ortak ayrıntıları içerir.
