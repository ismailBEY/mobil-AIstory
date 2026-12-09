# API Sözleşmesi

## Temel kurallar

Gerçek servis kökü `/api`'dir (uygulamada `API_BASE_URL` ile ayarlanır). JSON içerik ve JWT Bearer kullanılır. Login/register public; diğer öğrenme ve yönetim uçları kimlik doğrulamalıdır. Rol/izin denetimi backend middleware'inde yapılır. Cevap anahtarı hiçbir soru okuma yanıtında gönderilmez.

## Authentication ve profil

| Method | Path | Yetki | Gövde / çıktı |
|---|---|---|---|
| POST | `/auth/register` | Public | `{username,email,password,nativeLanguage}`; varsayılan learner oluşturur |
| POST | `/auth/login` | Public | `{username,password}`; JWT ve roles içeren user döner |
| GET | `/auth/me` | JWT | Oturum kullanıcısı ve rolleri |
| GET | `/user/stats` | `profile:read:own` | XP, seri ve kullanıcı tercihi |
| GET/PATCH | `/user/settings` | profile read/update | `preferredLevel`, `nativeLanguage`, `theme`, `notificationsEnabled` |
| PATCH | `/user/profile` | `profile:update:own` | `username`/avatar güncelle |
| PATCH | `/user/change-password` | JWT + mevcut parola | Hash'li parola değişimi |

## Hikâye ve öğrenme

| Method | Path | Yetki | Gövde / çıktı |
|---|---|---|---|
| POST | `/stories/generate` | `story:create` | level/topic/language; saklanan hikâye ve çeviri döner |
| GET | `/stories` | `story:read:own` | Kullanıcının hikâyeleri |
| GET/PATCH/DELETE | `/stories/:id` | public-read + owner kontrol / update-own / delete-own | Ayrıntı, topic güncelleme, silme |
| PATCH | `/stories/:id/share` | `story:share` + owner kontrol | `{isShared:boolean}` |
| GET | `/stories/:id/questions` | `story:read:public` + story access | Cevap anahtarı içermeyen soru/seçenekler |
| POST | `/stories/:id/quiz-attempts` | `quiz:submit` + story access | `{answers:[{questionId,optionId}]}`; backend puan/XP döner |
| GET | `/user/quiz-attempts` | `report:read:own` | Kullanıcının test geçmişi |
| GET/PUT | `/stories/:id/progress` | `progress:manage:own` + own/shared story access | Okuma konumunu sakla/oku |
| GET/POST/DELETE | `/user/bookmarks` | `bookmark:manage:own` | Yer imi listele/ekle/sil |

## Topluluk ve hesap

| Method | Path | Yetki | Gövde / çıktı |
|---|---|---|---|
| GET | `/stories/explore` | `story:read:public` | Açık hikâyeler |
| GET/POST | `/stories/:id/comments` | read/create + story access | Yorum listesi/oluşturma |
| PATCH | `/comments/:id/moderation` | `comment:moderate` | `{status:"hidden"|"visible"}` |
| GET | `/leaderboard` | `leaderboard:read` | XP sıralaması |
| GET/PATCH | `/user/notifications[/:id/read]` | `notification:read:own` | Bildirim listesi/okundu işaretleme |
| GET | `/user/report` | `report:read:own` | Haftalık hikâye/test, XP ve seri özeti |
| GET | `/health` | Public | Servis sağlık kontrolü |

## Yönetim

| Method | Path | Yetki | İş |
|---|---|---|---|
| GET | `/admin/users?page=&limit=&search=` | `user:read` | Sayfalı kullanıcı/rol araması |
| GET | `/admin/roles` | `role:read` | Rol ve izin kataloğu |
| PUT | `/admin/users/:id/roles` | `role:assign` | Kullanıcı rol setini değiştir |

## Güvenlik ve doğrulama notları

- Sahiplik koşulu SQL sorgusunun içindedir; başka kullanıcının gizli hikâyesi 404 döner.
- Quiz puanını istemci değil sunucu hesaplar. İstemciye `is_correct` alanı verilmez.
- 401 oturum yok/bozuk, 403 izin yok, 404 kaynak yok veya sahip değil, 400 alan doğrulaması hatasıdır.
- `/words`, `/vocabulary` ve Word Mastery API rotaları mobil backend'den kaldırılmıştır; eski SQLite tabloları ve kayıtları ise yedekli veri koruması için kalır.
- Sunucu entegrasyon testi `/api/auth/*`, rol engeli, ayar okuma/yazma ve kelimesiz rapor yanıtını doğrular.
