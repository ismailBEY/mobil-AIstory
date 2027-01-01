# Veritabanı Tasarımı

Bu hedef şema, proje için 18 ilişkili uygulama tablosu tanımlar. Ek olarak sürüm takibi için `schema_migrations` ve önceki uygulamadan geçiş verisi kaybetmemek için 3 legacy tablo (`user_vocabulary`, `core_vocabulary`, `messages`) korunur; Flutter'da bu legacy modüller kullanılmaz. Toplam SQLite tablo sayısı böylece 22 olur. Kelime kartları ve cümle yapısı/gramer tabloları yeni tasarıma dahil değildir.

| # | Tablo | Temel alanlar | İlişkiler / amaç |
|---:|---|---|---|
| 1 | `users` | id, username, email, password (bcrypt hash), avatar, created_at | Hesap; mevcut user tablosu güvenli biçimde genişletilir |
| 2 | `roles` | id, code, name, description | admin, editor, learner, viewer |
| 3 | `permissions` | id, code, description | İşlem bazlı izin kataloğu |
| 4 | `user_roles` | user_id, role_id, assigned_by, assigned_at | users ↔ roles; N:N |
| 5 | `role_permissions` | role_id, permission_id | roles ↔ permissions; N:N |
| 6 | `user_settings` | user_id, preferred_level, native_language, notifications_enabled, theme | Kullanıcı tercihi; users 1:1 |
| 7 | `stories` | id, user_id, level, topic, source_language, target_language, source_text, translated_text, structured_content, is_shared, cover_image, created_at | Hikâye sahibi; users 1:N |
| 8 | `story_translations` | id, story_id, language_code, title, body, version | Bir hikâyenin dil sürümleri; stories 1:N |
| 9 | `comprehension_questions` | id, story_id, language_code, prompt, order_no | Hikâye anlama soruları; stories 1:N |
| 10 | `question_options` | id, question_id, label, is_correct, order_no | Soru seçenekleri; questions 1:N |
| 11 | `quiz_attempts` | id, user_id, story_id, score, started_at, completed_at | Kullanıcının test denemesi |
| 12 | `quiz_answers` | id, attempt_id, question_id, option_id, is_correct | Deneme cevapları; attempt/question/option FK |
| 13 | `reading_progress` | user_id, story_id, last_position, completed_at, updated_at | Kullanıcı-hikâye başına okuma ilerlemesi |
| 14 | `bookmarks` | user_id, story_id, created_at | Kullanıcının kaydettiği hikâyeler |
| 15 | `story_shares` | id, story_id, shared_by, visibility, shared_at | Topluluğa paylaşım geçmişi |
| 16 | `story_comments` | id, story_id, user_id, body, status, created_at | Topluluk geri bildirimi |
| 17 | `notifications` | id, user_id, type, payload_json, read_at, created_at | Kullanıcı bildirimi |
| 18 | `xp_transactions` | id, user_id, source_type, source_id, amount, created_at | Denetlenebilir XP geçmişi |

## Bütünlük ve indeksler

- Her tablo `id` primary key kullanır; ilişki tablolarında bileşik UNIQUE kısıtları tanımlanır.
- `user_roles(user_id, role_id)`, `role_permissions(role_id, permission_id)`, `bookmarks(user_id, story_id)` unique olur.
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

Başlangıç migration'ı `server/db.js` içinde idempotent açılış kurulumu olarak uygulanmıştır. Yeni boş SQLite veritabanında 22 tablo ve 42 rol-izin bağlantısı doğrulanmıştır. Gerçek `stories.db` migration'dan önce `server/backups/` altında SHA-256 ile doğrulanmış yedeklere kopyalanmıştır. Migration sonrası mevcut 8 hesap (artı sistem botu), 7 hikâye ve tüm parolaların bcrypt biçiminde kaldığı; 22 tablonun, dört rolün ve case-insensitive kullanıcı/e-posta unique indexlerinin bulunduğu doğrulanmıştır.

## Canlı Supabase Postgres durumu

`supabase/migrations/20270101190000_initial_schema.sql` ve quiz cevap silme kuralını ekleyen `20270101191000_quiz_answer_cascade.sql` Supabase projesine uygulanmıştır. Dashboard doğrulaması 22 tablo, dört rol, 21 izin, 42 rol-izin bağlantısı ve 22/22 tabloda RLS açık olduğunu gösterdi. Eski SQLite veritabanından kullanıcı, hikâye ve ilişkili kayıtlar ID eşlemeleri korunarak taşındı; yetim ilişki bulunmadı. Render Node API `DB_DRIVER=postgres` ve gizli `DATABASE_URL` ile bu veritabanını kullanır. Yerel geliştirmede SQLite veya Postgres, `DB_DRIVER` ayarına göre seçilebilir; Flutter istemcisi veritabanına doğrudan bağlanmaz.
