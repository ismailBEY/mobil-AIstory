# Rol yönetimi görev promptu

## Amaç ve kapsam

Merkezi rol kataloğunu ve yönetici rol atama ekranını geliştir.

## Referanslar ve bağlam

docs/modules/role-management.md, docs/05-authentication-authorization.md, lib/src/screens/admin_screens.dart, server/authMiddleware.js

## Veri modelleri ve ilişkiler

roles ve permissions kayıtları role_permissions ile bağlanır. user_roles kullanıcı atamalarını tutar.

## Ekranlar ve kullanıcı akışları

/admin/users kullanıcıları listeler. /admin/users/:id/roles mevcut rolleri gösterir ve atamayı kaydeder. Editör topluluk yorumlarını yönetir.

## İş kuralları

En az bir geçerli rol seçilir. Yönetici kendi admin rolünü kaldıramaz. Atama birlikte kaydedilir.

## API ve veri iletişimi

GET /api/admin/roles rol ve izinleri döndürür. PUT /api/admin/users/:id/roles roleCodes listesi alır. GET /api/admin/users arama sonuçlarını döndürür.

## Roller ve erişim

admin rol atar. editor yorum moderasyonu yapar. learner kişisel öğrenme işlemlerini yapar. viewer açık içeriği okur. İzinler güncel rol kayıtlarından alınır.

## Doğrulama ve hata davranışı

Bilinmeyen rol 400, yetkisiz işlem 403, kendi admin rolünü kaldırma 409 döndürür. Kaydetme hatasını ekranda göster.

## Modüller arası ilişkiler

Kullanıcı yönetimi kullanıcı listesini sağlar. Ana sayfa ve topluluk görünümü rol bilgisine göre değişir.

## Mimari ve kodlama kuralları

Rol ekranını mevcut GoRouter ve Riverpod yapısına bağla. Rol güncellemesini sunucuda bütünlük korunacak şekilde uygula.

## Test senaryoları

Admin geçerli rol atar → kayıt güncellenir. Learner atama dener → 403. Kendi admin rolünü kaldırma → 409.

## Kabul ölçütleri

Rol listesi merkezi katalogla eşleşir. Atama sonrası erişim güncel izinlerle değerlendirilir.

## Uygulama talimatı

İlgili kaynakları incele, görevi mevcut yapı içinde uygula, değişiklikleri gözden geçir ve ilgili doğrulamaları çalıştır. Sonuçları belgelere yansıt.

## İzlenebilirlik kaydı

Gereksinim, görev dosyası, değişen kod ve gerçekleşen doğrulamaları docs/07-pdd-traceability.md ve docs/11-pdd-execution-log.md ile ilişkilendir. Bekleyen işleri belirt.
