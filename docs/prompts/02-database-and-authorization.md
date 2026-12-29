# Veritabanı ve yetkilendirme görev promptu

## Amaç ve kapsam

Mevcut SQLite şemasını, ilişkileri ve rol kayıtlarını koruyarak geliştir. Veri kaybı yaratacak değişiklikleri geçiş planı olmadan uygulama.

## Referanslar ve bağlam

docs/03-database-design.md, docs/05-authentication-authorization.md, docs/06-api-contracts.md, server/db.js, server/authMiddleware.js

## Veri modelleri ve ilişkiler

users, roles ve permissions kayıtları user_roles ve role_permissions ile ilişkilidir. stories kullanıcıya, sorular hikâyeye, seçenekler sorulara bağlıdır. schema_migrations sürümleri izler. Diğer alanlar ve ilişkiler veri tasarımı belgesindedir.

## Ekranlar ve kullanıcı akışları

Veritabanı kurulumu sunucuda çalışır. Yönetim ekranları /admin/users ve /admin/users/:id/roles üzerinden katalog ve atamaları kullanır.

## İş kuralları

Başlangıç işlemleri tekrar çalıştırılabilir olmalı. Mevcut kayıtlar korunmalı. Yeni hesap learner rolünü alır.

## API ve veri iletişimi

Veritabanı doğrudan mobile açılmaz. Rol işlemleri GET /api/admin/roles ve PUT /api/admin/users/:id/roles üzerinden yürür.

## Roller ve erişim

Rol okuma role:read, atama role:assign izni ister. Kullanıcının kendi admin rolünü kaldırması engellenir.

## Doğrulama ve hata davranışı

Geçiş başarısızsa başlangıç hatasını kaydet. Geçersiz rol isteği 400, kendi admin rolünü kaldırma 409 döndürür.

## Modüller arası ilişkiler

Kimlik doğrulama, kullanıcı ve rol yönetimi ile hikâye kayıtları ortak şemayı kullanır.

## Mimari ve kodlama kuralları

SQL parametrelerini bağla. İlişki ve benzersizlik kısıtlarını server/db.js içinde koru. Geçiş öncesi yedek ve geri alma planını belirt.

## Test senaryoları

Boş DB → şema kurulur. Mevcut DB → kayıtlar korunur. Bilinmeyen rol → 400. Yetkisiz atama → 403.

## Kabul ölçütleri

Şema ilişkileri belgelerle eşleşir. Geçiş mevcut veriyi korur ve rol kayıtları tekrarlanmaz.

## Uygulama talimatı

İlgili kaynakları incele, görevi mevcut yapı içinde uygula, değişiklikleri gözden geçir ve ilgili doğrulamaları çalıştır. Sonuçları belgelere yansıt.

## İzlenebilirlik kaydı

Gereksinim, görev dosyası, değişen kod ve gerçekleşen doğrulamaları docs/07-pdd-traceability.md ve docs/11-pdd-execution-log.md ile ilişkilendir. Bekleyen işleri belirt.
