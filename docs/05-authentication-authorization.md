# Kimlik Doğrulama ve Yetkilendirme

## Roller

| Rol | Amaç | Örnek izinler |
|---|---|---|
| `admin` | Sistem yönetimi ve öğrenme | Seed edilen izin kataloğunun tamamı; uygulama ve yönetim rotaları |
| `editor` | Topluluk moderasyonu | `story:read:public`, `story:moderate`, `comment:moderate`, `leaderboard:read` |
| `learner` | Varsayılan öğrenen | Kendi hikâyesini üretme/okuma/düzenleme/silme/paylaşma, quiz, yer imi, ilerleme, yorum, profil, bildirim, rapor ve lider tablosu |
| `viewer` | Salt okunur topluluk erişimi | `story:read:public`, `leaderboard:read`; kişisel rapor ve öğrenme yazma işlemleri yok |

Kayıt olan herkese `learner` atanır. Admin rolü public API üzerinden atanamaz; yalnızca güvenilir seed/komut satırı bootstrap'i veya yetkili admin işlemi ile verilir.

## İzin kataloğu

`story:create`, `story:read:own`, `story:read:public`, `story:update:own`, `story:delete:own`, `story:share`, `quiz:submit`, `bookmark:manage:own`, `progress:manage:own`, `comment:create`, `comment:moderate`, `profile:read:own`, `profile:update:own`, `notification:read:own`, `report:read:own`, `user:read`, `user:update`, `role:read`, `role:assign`, `story:moderate`, `leaderboard:read` (21 izin).

Tam başlangıç rol/izin matrisi [veritabanı tasarımında](03-database-design.md) normatiftir: admin 21, editor 4, learner 15, viewer 2 bağlantı; toplam 42. Bu belge ve görev promptları aynı listeyi kullanır. `story:moderate` ve `user:update` katalogda seed edilir, fakat mevcut HTTP rotalarında kullanılmaz. Bunları çalışan özellik gibi göstermeyin. Admin'in sahiplik filtresini geçebildiği varsayılmamalıdır; hikâye sorguları hâlâ owner/shared koşulunu uygular.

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
- Menü görünürlüğü istemci kolaylığıdır; API her çağrıda rol/izin ve kullanıcı sahipliğini ayrıca doğrular.
- Editor ve viewer için kişisel `/user/report`, `/user/settings` ve `/user/notifications` rotaları erişilemez; learner/admin için açıktır.
