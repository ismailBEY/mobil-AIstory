# API Sözleşmesi

## Temel kurallar

Gerçek servis kökü `/api`'dir (uygulamada `API_BASE_URL` ile ayarlanır). JSON içerik ve JWT Bearer kullanılır. Login/register public; diğer öğrenme ve yönetim uçları kimlik doğrulamalıdır. Rol/izin denetimi backend middleware'inde yapılır. Cevap anahtarı hiçbir soru okuma yanıtında gönderilmez.

## Authentication ve profil

| Method | Path | Yetki | Gövde / çıktı |
|---|---|---|---|
| POST | `/auth/register` | Public | `{username,email,password,nativeLanguage}`; HTTP 201 `{message,userId,roles}` döner, token üretmez; varsayılan learner oluşturur |
| POST | `/auth/login` | Public | `{username,password}`; username veya email kabul eder; HTTP 200 `{token,user}` döner. JWT `{id,username}` claim'li ve `1d` ömürlüdür |
| GET | `/auth/me` | JWT | Oturum kullanıcısı: `id,username,email,xp,level,streak,native_language,preferred_level,avatar,created_at,roles` |
| GET | `/user/stats` | `profile:read:own` | XP, seri ve kullanıcı tercihi |
| GET/PATCH | `/user/settings` | `profile:read:own` / `profile:update:own` | GET snake_case `user_id,preferred_level,native_language,notifications_enabled,theme`; PATCH camelCase `preferredLevel,nativeLanguage,theme,notificationsEnabled`; 200 `{message}` |
| PATCH | `/user/profile` | `profile:update:own` | `{username?,avatar?}`; HTTP 200 başarı, geçersiz username 400, yinelenen username 409 |
| PATCH/DELETE | `/user/profile-picture` | JWT | `{avatar}` ile güncelle / sil; `{message}` döner |
| PATCH | `/user/change-password` | JWT + mevcut parola | Hash'li parola değişimi |

## Hikâye ve öğrenme

| Method | Path | Yetki | Gövde / çıktı |
|---|---|---|---|
| POST | `/stories/generate` | `story:create` | `{level,topic,sourceLanguage,targetLanguage}`; konu trim sonrası 1–160 karakter, diller farklı. HTTP 201 `{id,user_id,level,topic,source_language,target_language,source_text,translated_text,structured_content}`. `structured_content`: title, 12–15 `{source,target}` cümle çifti, beş quiz sorusu ve `info:{summary,keyPoints[3]}`. Başarılı üretim +50 XP verir |
| GET | `/stories` | `story:read:own` | Oturum kullanıcısının hikâyeleri; id,topic,level,iki dil/metin,structured_content,is_shared:boolean,created_at |
| GET | `/stories/:id` | `story:read:public` + own/shared erişim | Hikâye ayrıntısı; structured_content ayrıştırılmış nesne/null, is_shared boolean. Gizli yabancı hikâye 404 |
| PATCH | `/stories/:id` | `story:update:own` + owner | `{topic}`; 200 `{id,topic}`; geçersiz topic 400, başka kullanıcıya ait veya yok 404 |
| DELETE | `/stories/:id` | `story:delete:own` + owner | 200 `{message,changes:1}`; geçersiz id 400, başka kullanıcıya ait veya yok 404 |
| PATCH | `/stories/:id/share` | `story:share` + owner | `{isShared:boolean}`; 200 `{message,changes:1}`; geçersiz tür/id 400, başka kullanıcıya ait veya yok 404 |
| GET | `/stories/:id/questions` | `story:read:public` + own/shared story access | `id,question,language,options[{id,label}]`; doğru seçenek yok |
| POST | `/stories/:id/quiz-attempts` | `quiz:submit` + own/shared story access | Tam beş `{questionId,optionId}`; backend puanlar. HTTP 201 `{attemptId,score,total,percent,xpEarned}`; 5 soruda XP `floor(correct * 20 / 5)`, 0–20 |
| GET | `/user/quiz-attempts` | `report:read:own` | Kullanıcının test geçmişi |
| GET/PUT | `/stories/:id/progress` | `progress:manage:own` + own/shared story access | Okuma konumunu sakla/oku |
| GET/POST/DELETE | `/user/bookmarks` | `bookmark:manage:own` | Yer imi listele/ekle/sil |

## Topluluk ve hesap

| Method | Path | Yetki | Gövde / çıktı |
|---|---|---|---|
| GET | `/stories/explore` | `story:read:public` | Yalnız is_shared hikâyeler; en yeni 50, yazar adı dahil |
| GET | `/stories/:id/comments` | `story:read:public` + own/shared story access | Yalnız görünür yorumlar: `id,story_id,user_id,body,created_at,username`; status dönmez |
| POST | `/stories/:id/comments` | `comment:create` + own/shared story access | `{body}` trim sonrası 1–2000 karakter; HTTP 201 yorum kaydı |
| PATCH | `/comments/:id/moderation` | `comment:moderate` | `{status:"hidden"|"visible"}`; HTTP 200 `{id,status}`, geçersiz değer 400, bulunmayan yorum 404 |
| GET | `/leaderboard` | `leaderboard:read` | XP azalan en çok 10 kayıt; `rank` XP eşiği unvanıdır, sıra UI indeksidir |
| GET | `/user/notifications` | `notification:read:own` | Oturum kullanıcısının en çok 100 bildirimi; `{id,type,payload_json,read_at,created_at}` dizisi, yeni kayıt önce |
| PATCH | `/user/notifications/:id/read` | `notification:read:own` | Gövdesiz istek; HTTP 200 `{id,read:true}`; geçersiz id 400, başka kullanıcıya ait veya bulunmayan bildirim 404 |
| GET | `/user/report` | `report:read:own` | HTTP 200 `{storiesThisWeek,quizzesThisWeek,xp,streak,level,tips}`; son 7 günde bu kullanıcıya ait oluşturulan hikâyeler ve tamamlanan quiz denemeleri |
| GET | `/user/quiz-attempts` | `report:read:own` | En yeni tamamlanmış 10 deneme; `{topic,score,total_questions,completed_at}` |
| GET | `/health` | Public | Servis sağlık kontrolü |

## Yönetim

| Method | Path | Yetki | İş |
|---|---|---|---|
| GET | `/admin/users?page=&limit=&search=` | `user:read` | page varsayılan 1, limit 20 (1–100); search trim/slice 80; `{page,limit,users}`; `users[].roles` comma-separated string'dir; id=0 dışarıda |
| GET | `/admin/roles` | `role:read` | Rol ve izin kataloğu; `permissions` string dizisidir |
| PUT | `/admin/users/:id/roles` | `role:assign` | `{roleCodes:string[]}`; tüm rol kümesini transaction içinde değiştirir; kendi admin rolünü kaldırma 409 |

## Güvenlik ve doğrulama notları

- Sahiplik koşulu SQL sorgusunun içindedir; başka kullanıcının gizli hikâyesi 404 döner.
- Quiz puanını istemci değil sunucu hesaplar. İstemciye `is_correct` alanı verilmez.
- 401 oturum yok/bozuk, 403 izin yok, 404 kaynak yok veya sahip değil, 400 alan doğrulaması hatasıdır.
- Hatalar `{ "error": "..." }` biçimindedir; bazı yanıtlarda `permission` gibi ek alanlar bulunabilir. İstemci tek sabit hata metnine bağlı varsayılmaz.
- Kayıt `201` ile `{message,userId,roles}` döner; token üretmez. Giriş `200` ile `{token,user}` döner. Yeni kullanıcıya `learner` atanır.
- Kayıt varsayılanları `preferred_level=A1`, `native_language=Türkçe`, `xp=100`, `level=1`, `streak=0` olur. Hatalı alan, yinelenen username/email ve geçersiz giriş HTTP 400, kimlik doğrulama hatası HTTP 401, izin hatası HTTP 403 döndürür. Hata biçimi `{error}`'dır.
- Profil adı/avatar güncellemesi `/user/profile`; profil resmi için ayrıca `/user/profile-picture` PATCH/DELETE rotaları vardır.
- Quiz gönderiminde sunucu tüm soruların bir kez cevaplandığını ve seçeneğin ilgili soruya ait olduğunu denetler. Sonuçta `attemptId,score,total,percent,xpEarned` alanları bulunur.
- Story provider sunucuda `STORY_PROVIDER=ollama|gemini` ile seçilir. Ollama: `OLLAMA_BASE_URL`, `OLLAMA_MODEL`, `OLLAMA_TIMEOUT_MS`; Gemini: `GEMINI_API_KEY`, `GEMINI_MODEL`, `GEMINI_TIMEOUT_MS`. AI anahtarı mobil istemciye gönderilmez. Sağlayıcı çıktısı doğrulanamazsa API 502; provider ayarı yoksa 503; zaman aşımında 504 ve `{error}` döner.
- Hikâye üretimi ve quiz XP transaction içinde kalıcılaştırılır. Quiz 4/5 ise yüzde 80 ve 16 XP; 5/5 ise yüzde 100 ve 20 XP.
- Başarılı story insert ve quiz attempt sonrasında `story_generated` / `quiz_completed` bildirimi oluşturulur; payload `message` ve `storyId` / `attemptId` taşır. `notifications_enabled=false` ise bildirim atlanır. Bildirim yazımı ana öğrenme işlemini başarısız kılmaz; hata sunucu loguna yazılır.
- Rapor sayıları sunucuda, oturum kullanıcısına göre son 7 günlük `stories.created_at` ve `quiz_attempts.completed_at` üzerinden hesaplanır. Okuma ilerlemesi hikâye üretim sayısını artırmaz. XP, seri ve seviye kullanıcı kaydından gelir.
- `/user/report` içindeki `storiesThisWeek` son yedi günde oluşturulan hikâye sayısıdır; okunan hikâye sayısı değildir.
- `/words`, `/vocabulary` ve Word Mastery API rotaları mobil backend'den kaldırılmıştır; eski SQLite tabloları ve kayıtları ise yedekli veri koruması için kalır.
- Sunucu entegrasyon testi `/api/auth/*`, rol engeli, ayar okuma/yazma ve kelimesiz rapor yanıtını doğrular.
- `GET /stories/:id/comments` yalnız görünür yorumları döndürür; alanlar `id,story_id,user_id,body,created_at,username` olur. Moderasyon durumu bu liste yanıtında yoktur.
- `GET /leaderboard` içindeki `rank`, sayı sırası değil XP eşiğinden gelen `Acemi`, `Gezgin`, `Bilge`, `Üstat` veya `Efsane` unvanıdır. Görsel sıra listedeki indeks + 1'dir.
