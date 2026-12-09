# Rol Yönetimi Modülü

## Roller

`admin` tam sistem yönetimi, `editor` paylaşılan hikâye/yorum moderasyonu, `learner` kişisel üretim/öğrenme ve `viewer` yalnızca açık içerik okuma rolüdür. İzinler `permissions` ve `role_permissions` tablolarından okunur; kullanıcı ataması `user_roles` ile tutulur.

## Ekran ve API

Admin `/admin/users` arar, `/admin/users/:id/roles` üzerinde rol atar. Community ekranında editor/admin yorum gizleme işlemi görür. Sunucu `GET /api/admin/users`, `GET /api/admin/roles`, `PUT /api/admin/users/:id/roles` ve `PATCH /api/comments/:id/moderation` uçlarında izin doğrular.

## İş kuralları ve test

Kamuya açık kayıt yalnızca learner verir. Admin ataması bootstrap komutuyla veya mevcut admin tarafından yapılır. Kullanıcı kendisini admin yetkisinden düşüremez. Her korumalı işlem server-side izin kontrolü yapar; 401/403 ve izinli admin akışı entegrasyon testinde doğrulanır.

## AI görev prompt'u

Rol/izin ekranı ve backend'ini merkezi veritabanı rol kataloğuna bağla. UI'da role göre menü/işlem göster ama her route ve endpoint'i ayrıca sunucuda doğrula. Rol değişikliği, kendi yetkisini düşürme, viewer yazma denemesi ve editor moderasyon senaryolarını test et.
