# Kullanıcı yönetimi görev promptu

## Amaç ve kapsam

Profil ve ayar işlemlerini, yönetici kullanıcı aramasını geliştir. Kayıt ve giriş için kimlik doğrulama görevini kullan.

## Referanslar ve bağlam

docs/modules/user-management.md, docs/modules/authentication.md, docs/05-authentication-authorization.md, docs/06-api-contracts.md, lib/src/screens/account_screens.dart

## Veri modelleri ve ilişkiler

users kullanıcı adı ve profil bilgilerini, user_settings seviye, dil, bildirim ve tema tercihlerini tutar. user_roles rol ilişkisini sağlar.

## Ekranlar ve kullanıcı akışları

/profile profil özetini, /profile/edit düzenlemeyi, /settings tercihleri gösterir. /admin/users arama ve sayfalama sunar.

## İş kuralları

Kullanıcı kendi profil ve ayarlarını günceller. Kullanıcı adı 3–32 karakterdir. Yönetici aramasında sayfa boyutu sınırlandırılır.

## API ve veri iletişimi

PATCH /api/user/profile username ve avatar alır. GET/PATCH /api/user/settings tercihleri okur ve yazar. GET /api/admin/users page, limit, search ile kullanıcıları döndürür.

## Roller ve erişim

Profil işlemleri profile:read:own ve profile:update:own izinlerine bağlıdır. Kullanıcı araması user:read ister.

## Doğrulama ve hata davranışı

Yinelenen kullanıcı adı için çakışma mesajı göster. Geçersiz tercihleri reddet. Yükleme, boş arama ve bağlantı hatalarını göster.

## Modüller arası ilişkiler

Kimlik doğrulama kullanıcıyı sağlar. Rol yönetimi arama sonucundan rol ekranını açar.

## Mimari ve kodlama kuralları

Mevcut Dio ve Riverpod akışını kullan. Profil ve ayar verilerini sunucudan yenile.

## Test senaryoları

Geçerli profil → güncellenir. Aynı kullanıcı adı → 409. Yetkisiz arama → 403. Tercih kaydı → yeniden açılışta korunur.

## Kabul ölçütleri

Profil ve ayarlar sunucu verisiyle eşleşir. Yönetici araması rol koşuluna uyar.

## Uygulama talimatı

İlgili kaynakları incele, görevi mevcut yapı içinde uygula, değişiklikleri gözden geçir ve ilgili doğrulamaları çalıştır. Sonuçları belgelere yansıt.

## İzlenebilirlik kaydı

Gereksinim, görev dosyası, değişen kod ve gerçekleşen doğrulamaları docs/07-pdd-traceability.md ve docs/11-pdd-execution-log.md ile ilişkilendir. Bekleyen işleri belirt.
