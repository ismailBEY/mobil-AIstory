# Kimlik Doğrulama ve Yetkilendirme

## Roller

| Rol | Amaç | Örnek izinler |
|---|---|---|
| `admin` | Sistem yönetimi | users/roles yönetimi, tüm hikâyeleri denetleme, rapor okuma |
| `editor` | Topluluk içerik sorumlusu | paylaşılan hikâye/yorum okuma ve moderasyon |
| `learner` | Varsayılan uygulama kullanıcısı | kendi hikâyesini üretme, okuma, test, yorum ve yer imi |
| `viewer` | Salt okunur erişim | herkese açık hikâyeleri ve rapor özetini okuma |

Kayıt olan herkese `learner` atanır. Admin rolü public API üzerinden atanamaz; yalnızca güvenilir seed/komut satırı bootstrap'i veya yetkili admin işlemi ile verilir.

## İzin kataloğu

`story:create`, `story:read:own`, `story:read:public`, `story:update:own`, `story:delete:own`, `story:share`, `quiz:submit`, `bookmark:manage:own`, `progress:manage:own`, `comment:create`, `comment:moderate`, `profile:read:own`, `profile:update:own`, `notification:read:own`, `report:read:own`, `user:read`, `user:update`, `role:read`, `role:assign`, `story:moderate`.

## Akışlar

1. Register alanları doğrulanır, password hash'lenir, learner rolü ve ayarları eklenir. Eski düz metin parolalar startup migration'ında bcrypt'e dönüştürülür.
2. Login parola hash'ini karşılaştırır; kısa ömürlü access JWT üretir. İstemci token'ı secure storage'a yazar.
3. Uygulama açılışında `/api/auth/me` ile token ve profil doğrulanır.
4. Her korumalı API `authenticate` ve gerekiyorsa `requirePermission` middleware'inden geçer.
5. Logout token'ı siler; revoke/refresh token stratejisi backend dağıtım kararına göre eklenir.
6. Rol değişikliği her istekte güncel DB rolünü okur; eski JWT claim'iyle yetki yükselmez.

## Güvenlik kabul senaryoları

- Token yok/bozuk/süresi geçmiş: 401.
- Token geçerli, izin yok: 403.
- Learner başka kullanıcının gizli hikâyesine ID ile erişir: 404 veya 403; veri sızmaz.
- Learner admin rolü atamaya çalışır: 403.
- Viewer içerik oluşturma/silme/yorum gönderme dener: 403.
- Admin rolü backend'den kaldırıldıktan sonra önceki token ile yönetim çağrısı: 403.
