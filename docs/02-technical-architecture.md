# Teknik Mimari

## Hedef

Flutter istemcisi yapılandırılabilir `API_BASE_URL` üzerinden Node.js/Express REST API ile konuşur. Backend JWT kimliğini doğrular ve rol izinlerini seçilen veritabanından yükler. Node API yerel SQLite veya PostgreSQL kullanabilir. Flutter veritabanı bağlantı bilgisini görmez; kullanıcı erişim denetimleri Node API'de kalır. Render HTTPS API adresi `https://ing-hikaye-api.onrender.com` olarak dağıtılmış ve emülatörde doğrulanmıştır.

## Supabase Postgres

Kullanıcının oluşturduğu `ing-hikaye` Supabase projesinde ilk migration çalıştırıldı. Doğrulama sorgusu 22 tablo, dört rol, 21 izin, 42 rol-izin bağlantısı ve 22/22 tabloda RLS açık sonucunu verdi. API `DB_DRIVER=postgres` ve `DATABASE_URL` ile Postgres kipine geçer; ayar verilmezse geliştirme/test için SQLite varsayılan kalır. `server/postgresDb.js` mevcut `.run/.get/.all` arayüzünü, parametreleri, identity değerlerini ve işlemleri Postgres üzerinde yürütür. Yerel Docker API'si Supabase PostgreSQL'e bağlıdır. API health, kullanıcı girişi ve hikâye üretimi denendi; hikâye Supabase `stories` tablosunda doğrulandı. Tam backend API testi geçici PostgreSQL 16 üzerinde 14/14 geçti. Testte bulunan hikâye silme/quiz cevabı FK açığı için `20270101191000_quiz_answer_cascade.sql` migration'ı eklendi ve Supabase'te version 2 doğrulandı. Eski SQLite yedeğinden 4 kullanıcı, 7 hikâye ve bağlı quiz/ilerleme/yorum/paylaşım/bildirim/XP kayıtları ID eşlemeleri korunarak aktarıldı; ilişkilerde yetim kayıt bulunmadı. Yedek dosya Git'e eklenmedi. Yerel `.env` içindeki DB parolası repoya veya Flutter istemcisine eklenmemelidir.

Yerel Docker API konteyneri bilgisayardaki Ollama servisine `host.docker.internal:11434` üzerinden bağlanır. Render'daki Node API ise aynı Supabase veritabanını kullanır ve Gemini sağlayıcısını seçer; emülatör `--dart-define=API_BASE_URL=https://ing-hikaye-api.onrender.com/api` ile bu uzak API'ye bağlanır. Emülatörde giriş, hikâye üretimi, kitaplık ve quiz sonucu/XP doğrulandı. Render Free servisi boşta kalınca uyur; ilk istek gecikebilir. Sonuç ve kalan doğrulamalar `08-test-plan.md` içindedir.

## Mobil katmanlar

- `core/config`: ortam bazlı API adresi ve ortak sabitler
- `core/network`: Dio istemcisi, güvenli token başlığı, timeout ve hata eşleme
- `core/storage`: `flutter_secure_storage`
- `lib/src/auth`: auth repository/controller/login UI
- `lib/src/core`: Dio istemcisi, secure storage ve token başlığı
- `lib/src/screens`: learning/account/admin ekranları ve paylaşılan bileşenler
- `lib/src/app_router.dart`: GoRouter, auth redirect ve rol route guard
- `lib/src/home`: role göre menü sağlayan shell

## Backend katmanları

- `server/server.js`: Express endpointleri, alan doğrulama, sahiplik filtresi, quiz puanlama ve XP iş kuralları
- `server/authMiddleware.js`: JWT doğrulama ve `requirePermission(code)`
- `server/db.js`: idempotent schema migration, foreign key ve indeksler
- `server/ollamaStoryService.js`: Ollama üzerinden yerel hikâye, çeviri, beş soru ve öğrenme bilgisi üretir. `OLLAMA_BASE_URL`, `OLLAMA_MODEL` ve `OLLAMA_TIMEOUT_MS` ile yapılandırılır. Docker varsayılan adresi `host.docker.internal:11434` olur.
- `server/server.js`: `STORY_PROVIDER` değerine göre hikâye üretimini Ollama veya Gemini sağlayıcısına yönlendirir. Varsayılan `ollama`dır; Render ortamında `gemini` seçilmiştir.
- `server/ollamaStoryService.js` ve `server/storyService.js`: Yerel Ollama ve Gemini sağlayıcılarını yürütür. Her iki sağlayıcı da ortak `validateStory` doğrulamasını kullanır: 12–15 kaynak/hedef cümle çifti, beş farklı soru, soru başına dört seçenek, tek doğru cevap ve öğrenme bilgileri. Hatalı biçim en çok bir kez yeniden üretilir.
- `render.yaml`: Render Free Docker Blueprint yapılandırmasıdır. `ing-hikaye-api` servisi `https://ing-hikaye-api.onrender.com` adresinde çalışıyor; health ve emülatör kullanıcı akışı doğrulandı. Render ortamında `STORY_PROVIDER=gemini`, `DB_DRIVER=postgres` seçilir; `DATABASE_URL` ve `GEMINI_API_KEY` gizli ortam ayarlarıdır.

## Güvenlik Kuralları

1. Şifreler bcrypt ile hash'lenir; hiçbir API şifre hash'ini döndürmez.
2. JWT secret zorunlu ortam değişkenidir; varsayılan üretim secret'ı kullanılmaz.
3. Token her API çağrısında HTTPS üzerinden taşınır ve mobilde güvenli depoda saklanır.
4. Kimlik doğrulama tek başına yetki sayılmaz. Korunan her işlemde backend permission kontrolü yapılır.
5. Kullanıcı kendi özel hikâye, yer imi, ilerleme, test ve bildirim kayıtlarını yalnızca kendi kimliğiyle okur/değiştirir.
6. Admin/editor ekranını gizlemek yeterli değildir; aynı işlem API'de de reddedilir.
7. İstek alanları ve dosya boyutları doğrulanır; hata cevaplarında sır/stack trace verilmez.
8. **Açık dağıtım güvenliği işi:** `server.js` şu anda `cors()` ile izin verilen origin listesini sınırlamıyor; auth ve AI üretim rotalarında rate limiting uygulanmıyor. Genel erişime açık kararlı dağıtım öncesi, web hedefleniyorsa origin allowlist ve tüm istemciler için auth/AI rate limit eklenip doğrulanmalıdır. Mevcut Render akışı çalışıyor olsa da bu maddeler tamamlanmış güvenlik kontrolü sayılmaz.

## Uygulanan API kuralları

- Prefix: `/api`
- Başarı ve hata cevapları JSON; hata şekli `{ "error": "..." }`
- Auth: `Authorization: Bearer <JWT>`
- Admin kullanıcı listesi `?page=1&limit=20&search=` parametrelerini kullanır.
- Tarihler UTC ISO-8601
- İzin yoksa 403, oturum yok/geçersizse 401, erişilemeyen hikâyede 404 kullanılır.

## Ortamlar

- `local`: Android emülatörü `10.0.2.2`; fiziksel Android aynı ağdaki bilgisayar IP'si
- `production`: Render HTTPS API, Supabase Postgres ve Gemini sağlayıcısı kullanır. Yerel Docker kurulumu Ollama ile çalışabilir ve `DB_DRIVER` üzerinden SQLite/Postgres seçebilir. Gizli değerler `.env` veya dağıtım sağlayıcısının secret ayarlarında tutulur.

## Hata ve yükleme durumları

Her API kullanan ekran loading, retry edilebilir hata, empty ve success state sunar. 401 oturumu kapatır; 403 erişim reddi ekranı gösterir; 404 kaynak bulunamadı; 409 alan çakışması; 422 doğrulama hatası; 5xx genel hata gösterir.
