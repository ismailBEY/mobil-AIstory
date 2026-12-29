# Kimlik doğrulama görev promptu

## Amaç ve kapsam

Kayıt, giriş, oturum geri yükleme ve çıkış akışlarını geliştir.

## Referanslar ve bağlam

docs/modules/authentication.md, docs/05-authentication-authorization.md, docs/06-api-contracts.md, lib/src/auth/, lib/src/core/api_client.dart, server/authMiddleware.js

## Veri modelleri ve ilişkiler

Kullanıcı kimliği, kullanıcı adı ve roller oturum yanıtında kullanılır. users, user_roles ve user_settings kayıt sırasında ilişkilendirilir.

## Ekranlar ve kullanıcı akışları

/register kullanıcı adı, e-posta ve parola alır. /login kullanıcı adı veya e-posta ile giriş sağlar. Oturum açılınca ana sayfaya gidilir, çıkışta giriş ekranı açılır.

## İş kuralları

Kayıtta varsayılan learner rolü atanır. Kullanıcı adı 3–32, parola 6–128 karakterdir. E-posta benzersiz ve geçerli olmalıdır.

## API ve veri iletişimi

POST /api/auth/register kullanıcı adı, e-posta ve parola alır. POST /api/auth/login token ve kullanıcı döndürür. GET /api/auth/me oturumu doğrular.

## Roller ve erişim

Kayıt ve giriş herkese açıktır. Korunan rotalar geçerli oturum gerektirir. İşlem izinleri sunucuda değerlendirilir.

## Doğrulama ve hata davranışı

Form hatalarını alanlarda göster. 401 durumunda oturumu temizle. Bağlantı hatasında yeniden deneme sun.

## Modüller arası ilişkiler

Kullanıcı yönetimi profil verisini, ana sayfa oturum bilgisini kullanır.

## Mimari ve kodlama kuralları

AuthRepository ve AuthController ayrımını koru. Token güvenli depoda tutulur. Dio ve GoRouter mevcut oturum akışına bağlanır.

## Test senaryoları

Geçerli kayıt → hesap oluşur. Yinelenen e-posta → hata. Yanlış parola → giriş reddi. Geçerli token ile açılış → oturum geri yüklenir.

## Kabul ölçütleri

Giriş ve çıkış yönlendirmeleri çalışır. Parola veya token günlüklerde görünmez.

## Uygulama talimatı

İlgili kaynakları incele, görevi mevcut yapı içinde uygula, değişiklikleri gözden geçir ve ilgili doğrulamaları çalıştır. Sonuçları belgelere yansıt.

## İzlenebilirlik kaydı

Gereksinim, görev dosyası, değişen kod ve gerçekleşen doğrulamaları docs/07-pdd-traceability.md ve docs/11-pdd-execution-log.md ile ilişkilendir. Bekleyen işleri belirt.
