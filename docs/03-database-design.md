# Veritabanı Tasarımı

Bu hedef şema, proje için 18 ilişkili uygulama tablosu tanımlar. Ek olarak sürüm takibi için `schema_migrations` ve önceki uygulamadan geçiş verisi kaybetmemek için 3 legacy tablo (`user_vocabulary`, `core_vocabulary`, `messages`) korunur; Flutter'da bu legacy modüller kullanılmaz. Toplam SQLite tablo sayısı böylece 22 olur. Kelime kartları ve cümle yapısı/gramer tabloları yeni tasarıma dahil değildir.

| # | Tablo | Temel alanlar | İlişkiler / amaç |
|---:|---|---|---|
| 1 | `users` | id, username, password (bcrypt hash), nullable legacy email, preferred_level, native_language, avatar, xp, level, streak, last_activity_date, mastery_level, created_at | Hesap; mevcut kullanıcı kayıtlarını kaybetmeden genişletilir. Yeni kayıt e-posta ister. |
| 2 | `roles` | id, code, name, description | admin, editor, learner, viewer |
| 3 | `permissions` | id, code, description | İşlem bazlı izin kataloğu |
| 4 | `user_roles` | user_id, role_id, assigned_by?, assigned_at | `(user_id, role_id)` bileşik primary key; users ↔ roles N:N |
| 5 | `role_permissions` | role_id, permission_id | `(role_id, permission_id)` bileşik primary key; roles ↔ permissions N:N |
| 6 | `user_settings` | user_id, preferred_level, native_language, notifications_enabled, theme, updated_at | `user_id` primary key ve FK; users 1:1 |
| 7 | `stories` | id, nullable legacy user_id, level, topic, source_language, target_language, source_text, translated_text, structured_content, is_shared, cover_image, created_at | Eski sahibiz kayıtları korunur; yeni API kayıtlarında sahip zorunludur |
| 8 | `story_translations` | id, story_id, language_code, title, body, version, created_at | `(story_id, language_code)` unique; stories 1:N |
| 9 | `comprehension_questions` | id, story_id, language_code default English, prompt, order_no default 0 | Hikâye anlama soruları; stories 1:N |
| 10 | `question_options` | id, question_id, label, is_correct 0/1, order_no | Soru seçenekleri; questions 1:N |
| 11 | `quiz_attempts` | id, user_id, story_id, score, total_questions, started_at, completed_at | Kullanıcının test denemesi |
| 12 | `quiz_answers` | id, attempt_id, question_id, nullable option_id, answer_text?, is_correct 0/1 | Deneme cevapları; attempt/question/option FK |
| 13 | `reading_progress` | user_id, story_id, last_position, completed_at, updated_at | Kullanıcı-hikâye başına okuma ilerlemesi |
| 14 | `bookmarks` | user_id, story_id, created_at | `(user_id, story_id)` bileşik primary key |
| 15 | `story_shares` | id, story_id, shared_by, visibility public/unlisted, shared_at | `(story_id, shared_by)` unique |
| 16 | `story_comments` | id, story_id, user_id, body 1–2000 karakter, status visible/hidden, created_at | Topluluk geri bildirimi |
| 17 | `notifications` | id, user_id, type, payload_json, read_at, created_at | Kullanıcı bildirimi |
| 18 | `xp_transactions` | id, user_id, source_type, nullable source_id, amount, created_at | Denetlenebilir XP geçmişi |

`users` tablosunda yeni hesap varsayılanları `preferred_level=A1`, `native_language=Türkçe`, `level=1`, `streak=0` ve `xp=100` olur. Giriş başarılı olduğunda `last_activity_date` ile gün serisi güncellenir. `user_roles`, `role_permissions`, `user_settings` ve `bookmarks` için ayrıca `id` kolonu oluşturma; yukarıdaki key tanımlarını kullan.

## Legacy tabloların tam şeması

Bu üç tablo yeni mobil özellik değildir. Eski veritabanı ile uyumluluk için gerçek kolonlarıyla korunur; `legacy_payload` gibi ikame JSON kolonları kullanılamaz.

| Tablo | Kolonlar ve kurallar |
|---|---|
| `user_vocabulary` | `id` PK autoincrement, nullable `user_id` FK, `word` ve `translation` NOT NULL, `example?`, `level?`, `status` (`learning`/`learned`, varsayılan `learning`), `last_reviewed?`, `next_review_date?`, `review_interval` varsayılan 0, `easiness_factor` varsayılan 2.5, `created_at`; `(user_id, word)` unique |
| `core_vocabulary` | `id` PK autoincrement, `level`, `word`, `translation` NOT NULL, `type?`, `category?`, `created_at`; `(level, word)` unique |
| `messages` | `id` PK autoincrement, nullable `sender_id` ve `receiver_id` FK users, `text` NOT NULL, `timestamp` |

`schema_migrations` içinde sürüm 1 `core_story_learning_and_rbac`, sürüm 2 `hash_legacy_passwords` adlarını tutar. Var olan düz metin parolaları bcrypt cost 10 ile bir kez hash'le; zaten `$2a$`, `$2b$` veya `$2y$` ile başlayan hash'i yeniden hash'leme.

## Tam rol ve izin seed'i

İzin kataloğu: `story:create`, `story:read:own`, `story:update:own`, `story:delete:own`, `story:share`, `story:read:public`, `story:moderate`, `quiz:submit`, `bookmark:manage:own`, `progress:manage:own`, `comment:create`, `comment:moderate`, `profile:read:own`, `profile:update:own`, `notification:read:own`, `report:read:own`, `user:read`, `user:update`, `role:read`, `role:assign`, `leaderboard:read`.

| Rol | Seed izin kümesi |
|---|---|
| `admin` | Katalogdaki 21 iznin tamamı |
| `editor` | `story:read:public`, `story:moderate`, `comment:moderate`, `leaderboard:read` |
| `learner` | `story:create`, `story:read:own`, `story:update:own`, `story:delete:own`, `story:share`, `story:read:public`, `quiz:submit`, `bookmark:manage:own`, `progress:manage:own`, `comment:create`, `profile:read:own`, `profile:update:own`, `notification:read:own`, `report:read:own`, `leaderboard:read` |
| `viewer` | `story:read:public`, `leaderboard:read` |

Seed toplamı 4 rol, 21 izin ve 42 `role_permissions` satırıdır. `story:moderate` ve `user:update` kataloğa seed edilir ama mevcut endpointler bunları kullanmaz.

## Kolon, varsayılan ve ilişki sözleşmesi

Bu ayrıntılar şema üretiminde normatiftir. `?` nullable alanı gösterir; aksi belirtilmedikçe alan NOT NULL'dır. PK/FK ve unique kuralları migration'da veritabanı constraint olarak bulunmalıdır, yalnız uygulama koduyla denetlenemez.

| Tablo | Tam alan/constraint özeti |
|---|---|
| `schema_migrations` | `version` integer PK, `name` text NOT NULL, `applied_at` timestamp NOT NULL/default current time. |
| `users` | `id` autoincrement PK; `username` text NOT NULL, case-insensitive unique; `password` text NOT NULL; `email` text? case-insensitive unique yalnız dolu değerlerde; `preferred_level` text NOT NULL/default A1; `native_language` text NOT NULL/default Türkçe; `avatar` text?; `xp` integer NOT NULL/default 0; `level` integer NOT NULL/default 1; `streak` integer NOT NULL/default 0; `last_activity_date` date?; `mastery_level` integer NOT NULL/default 1; `created_at` timestamp NOT NULL/default now. Yeni kayıt akışı xp değerini 100 olarak yazar. |
| `roles` | `id` autoincrement PK; `code` text NOT NULL UNIQUE; `name` text NOT NULL; `description` text?. |
| `permissions` | `id` autoincrement PK; `code` text NOT NULL UNIQUE; `description` text?. |
| `user_roles` | `user_id` FK users, `role_id` FK roles, `assigned_by` FK users?; `assigned_at` timestamp NOT NULL/default now; PK (`user_id`,`role_id`). |
| `role_permissions` | `role_id` FK roles, `permission_id` FK permissions; PK (`role_id`,`permission_id`). |
| `user_settings` | `user_id` PK/FK users; `preferred_level` text NOT NULL/default A1; `native_language` text NOT NULL/default Turkish; `notifications_enabled` integer NOT NULL/default 1; `theme` text NOT NULL/default system; `updated_at` timestamp NOT NULL/default now. |
| `stories` | `id` autoincrement PK; `user_id` FK users?; `level`, `topic`, `source_language`, `target_language`, `source_text`, `translated_text` text NOT NULL; `structured_content` text?; `is_shared` integer NOT NULL/default 0; `cover_image` text?; `created_at` timestamp NOT NULL/default now. |
| `story_translations` | `id` autoincrement PK; `story_id` FK stories NOT NULL; `language_code`, `title`, `body` text NOT NULL; `version` integer NOT NULL/default 1; `created_at` timestamp NOT NULL/default now; unique (`story_id`,`language_code`). |
| `comprehension_questions` | `id` autoincrement PK; `story_id` FK stories NOT NULL; `language_code` text NOT NULL/default English; `prompt` text NOT NULL; `order_no` integer NOT NULL/default 0. |
| `question_options` | `id` autoincrement PK; `question_id` FK comprehension_questions NOT NULL; `label` text NOT NULL; `is_correct` integer NOT NULL/check 0 or 1; `order_no` integer NOT NULL/default 0. |
| `quiz_attempts` | `id` autoincrement PK; `user_id` FK users NOT NULL; `story_id` FK stories NOT NULL; `score`, `total_questions` integer NOT NULL/default 0; `started_at` timestamp NOT NULL/default now; `completed_at` timestamp?. |
| `quiz_answers` | `id` autoincrement PK; `attempt_id` FK quiz_attempts NOT NULL; `question_id` FK comprehension_questions NOT NULL; `option_id` FK question_options?; `answer_text` text?; `is_correct` integer NOT NULL/check 0 or 1. |
| `reading_progress` | `id` autoincrement PK; `user_id` FK users NOT NULL; `story_id` FK stories NOT NULL; `last_position` integer NOT NULL/default 0; `completed_at` timestamp?; `updated_at` timestamp NOT NULL/default now; unique (`user_id`,`story_id`). |
| `bookmarks` | `user_id` FK users, `story_id` FK stories, `created_at` timestamp NOT NULL/default now; PK (`user_id`,`story_id`). |
| `story_shares` | `id` autoincrement PK; `story_id` FK stories NOT NULL; `shared_by` FK users NOT NULL; `visibility` text NOT NULL/check public or unlisted; `shared_at` timestamp NOT NULL/default now; unique (`story_id`,`shared_by`). |
| `story_comments` | `id` autoincrement PK; `story_id` FK stories NOT NULL; `user_id` FK users NOT NULL; `body` text NOT NULL/check length 1–2000; `status` text NOT NULL/check visible or hidden; `created_at` timestamp NOT NULL/default now. |
| `notifications` | `id` autoincrement PK; `user_id` FK users NOT NULL; `type` text NOT NULL; `payload_json` text NOT NULL/default `{}`; `read_at` timestamp?; `created_at` timestamp NOT NULL/default now. |
| `xp_transactions` | `id` autoincrement PK; `user_id` FK users NOT NULL; `source_type` text NOT NULL; `source_id` integer?; `amount` integer NOT NULL; `created_at` timestamp NOT NULL/default now. |

Tablo adları, kolon adları, nullability, default, check, unique ve bileşik PK'ler SQLite ile Postgres migration'larında aynı anlamı taşımalıdır. `bookmarks` tablosunda ayrıca `id` bulunmaz. Sürüm 1 başlangıç şemasını, sürüm 2 legacy parola hash migration'ını kaydeder.

## Bütünlük ve indeksler

- Birincil anahtarlar tabloda açıkça tanımlanır; bileşik ilişkilerde gereksiz `id` eklenmez.
- `user_roles(user_id, role_id)`, `role_permissions(role_id, permission_id)` ve `bookmarks(user_id, story_id)` bileşik primary key olur.
- `reading_progress(user_id, story_id)` unique olur.
- E-posta küçük harfe çevrilir; e-posta ve kullanıcı adı case-insensitive unique indekslerle korunur.
- Foreign key etkinleştirilir. Sahiplik verisinde kullanıcı silme davranışı açıkça belirlenir; içerik geçmişi gereken yerde soft-delete kullanılır.
- Doğru cevap bilgisi mobil istemciye soru setiyle gönderilmez; puanlama backend'de yapılır.
- Şifre, JWT, AI anahtarı gibi gizli değerler hiçbir tabloda düz metin tutulmaz.

## Migration Planı ve Uygulama Durumu

1. `schema_migrations` kaydıyla yeni migration numarası ekle.
2. Mevcut `users` ve `stories` verisini yedekle; yeni alanları nullable/default değerlerle ekle.
3. Legacy vocabulary/message tablolarının API kullanımı kaldırılmıştır; tabloları veri yedeği ve geçiş onayı olmadan silme.
4. Rol ve izin seed'lerini idempotent çalıştır.
5. Eski hikâyeler için `story_translations` satırlarını mevcut source/target alanlarından üret.
6. Migration sonrası foreign key, tablo sayısı, satır sayısı ve API smoke kontrollerini uygula.
7. Kullanıcılara rolü olmayan mevcut id>0 hesaplara learner ver; bot id=0 hesabını bu backfill dışında bırak. Mevcut hesapların tercihleri için `user_settings` oluştur. Eski hikâyeler için kaynak ve hedef dil çevirilerini, paylaşılan hikâyeler için `story_shares` satırlarını `INSERT OR IGNORE` ile üret.

Başlangıç migration'ı `server/db.js` içinde idempotent açılış kurulumu olarak uygulanmıştır. Yeni boş SQLite veritabanında 22 tablo ve 42 rol-izin bağlantısı doğrulanmıştır. Gerçek `stories.db` migration'dan önce `server/backups/` altında SHA-256 ile doğrulanmış yedeklere kopyalanmıştır. Migration sonrası mevcut 8 hesap (artı sistem botu), 7 hikâye ve tüm parolaların bcrypt biçiminde kaldığı; 22 tablonun, dört rolün ve case-insensitive kullanıcı/e-posta unique indexlerinin bulunduğu doğrulanmıştır.

## Canlı Supabase Postgres durumu

`supabase/migrations/20270101190000_initial_schema.sql` ve quiz cevap silme kuralını ekleyen `20270101191000_quiz_answer_cascade.sql` Supabase projesine uygulanmıştır. Dashboard doğrulaması 22 tablo, dört rol, 21 izin, 42 rol-izin bağlantısı ve 22/22 tabloda RLS açık olduğunu gösterdi. Eski SQLite veritabanından kullanıcı, hikâye ve ilişkili kayıtlar ID eşlemeleri korunarak taşındı; yetim ilişki bulunmadı. Render Node API `DB_DRIVER=postgres` ve gizli `DATABASE_URL` ile bu veritabanını kullanır. Yerel geliştirmede SQLite veya Postgres, `DB_DRIVER` ayarına göre seçilebilir; Flutter istemcisi veritabanına doğrudan bağlanmaz.
