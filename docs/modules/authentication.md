# Kimlik doğrulama modülü

## Amaç ve kapsam

Kullanıcının hesap oluşturmasını, giriş yapmasını, oturumunu geri yüklemesini ve çıkış yapmasını sağlar. Profil düzenleme kullanıcı yönetimi modülündedir.

## Veri modelleri ve ilişkiler

`users` hesabı, `user_roles` rol ilişkisini, `user_settings` başlangıç tercihlerini tutar. Oturum yanıtında kullanıcı kimliği, adı ve rolleri bulunur. Parola ve oturum değeri ekran metinlerine veya kayıtlara yazılmaz.

Alanların tam tanımları [veri modeli belgesindedir](../03-database-design.md).

## Ekranlar ve kullanıcı akışları

1. `/register` kullanıcı adı, e-posta ve parola alanlarını gösterir.
2. Başarılı kayıttan sonra `/login` açılır.
3. Kullanıcı adı veya e-posta ile giriş başarılıysa `/dashboard` açılır.
4. Açılışta kayıtlı oturum doğrulanır. Çıkışta oturum temizlenir ve giriş ekranı açılır.

## API ve veri iletişimi

`POST /api/auth/register` kullanıcı adı, e-posta ve parola alır, 201 döndürür. `POST /api/auth/login` kullanıcı adı ve parola alır, token ve kullanıcı döndürür. `GET /api/auth/me` geçerli oturum bilgisini döndürür.

## İş kuralları ve erişim

Kullanıcı adı 3–32, parola 6–128 karakter olmalıdır. E-posta geçerli ve benzersiz olmalıdır. Yeni hesap `learner` rolünü alır.

## Doğrulama ve ekran durumları

Form alanlarında doğrulama mesajları gösterilir. Geçersiz girişte kullanıcıya anlaşılır hata sunulur. İstek sürerken gönderim düğmesi bekleme durumuna geçer. Oturum doğrulanamazsa giriş ekranı açılır.

## Modüller arası ilişkiler

Ana sayfa oturum kullanıcısını, kullanıcı yönetimi profil bilgilerini, rol yönetimi rol listesini kullanır.

## Mimari ve kodlama kuralları

`AuthRepository` istekleri, `AuthController` oturum durumunu yönetir. `LoginScreen`, GoRouter ve `flutter_secure_storage` mevcut düzen içinde kullanılır.

## Test senaryoları ve kabul ölçütleri

1. Geçerli kayıt 201 döndürür ve giriş ekranı açılır.
2. Geçersiz e-posta veya kısa parola reddedilir.
3. Doğru giriş ana sayfayı açar, yanlış giriş hata gösterir.
4. Uygulama yeniden açıldığında geçerli oturum geri yüklenir.
5. Çıkış sonrası özel ekran girişe yönlendirir.

Senaryolar beklenen davranışı tanımlar. Gerçekleşen kontroller için [test planına](../08-test-plan.md) ve [PDD geliştirme kaydına](../11-pdd-execution-log.md) bakın.

## İlgili görev promptu

[Kimlik doğrulama görev promptu](../prompts/03-authentication.md) [API sözleşmesi](../06-api-contracts.md) ve [ekran envanteri](../04-screen-inventory.md) ortak ayrıntıları içerir.
