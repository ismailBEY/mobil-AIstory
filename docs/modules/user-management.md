# Kullanıcı Yönetimi Modülü

## Amaç ve ekranlar

Kayıt/giriş, kullanıcı profilini görme/düzenleme, ayarlar ve admin kullanıcı araması. İlgili rotalar: `/login`, `/register`, `/profile`, `/profile/edit`, `/settings`, `/admin/users`.

## Veri ve API

`users`, `user_roles`, `user_settings`; `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PATCH /api/user/profile`, `GET/PATCH /api/user/settings`, `GET /api/admin/users`.

## Kurallar ve testler

Parola bcrypt ile saklanır. Register learner atar. Profil düzenlemede 3–32 karakter username sınırı vardır. PII listesi admin iznine bağlıdır. Geçerli/geçersiz kayıt, benzersiz username/e-posta, login, oturum geri yükleme, profil güncelleme ve rol dışı admin isteği test edilir.

## AI görev prompt'u

Bu modülü mevcut Flutter Riverpod/Dio/router yapısında geliştir. Alanları, endpointleri ve backend permission'ı burada tanımlanan sözleşmeyle eşleştir. Form doğrulama, loading/error/success durumları, erişilebilir etiketler ve widget/backend testlerini ekle. E-posta/parolayı loglama ve client tarafı rol gizlemesini tek güvenlik önlemi olarak kullanma.
