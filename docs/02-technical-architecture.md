# Teknik Mimari

## Hedef

Flutter istemcisi yapılandırılabilir `API_BASE_URL` üzerinden Node.js/Express REST API ile konuşur. Backend JWT kimliğini doğrular, her istekte rol izinlerini merkezi SQLite veritabanından yükler. Sunucu SQLite dosyasını kalıcı volume'da tutacak şekilde Docker ile paketlenmiştir; gerçek bulut HTTPS adresi henüz yapılandırılmamıştır.

## Supabase geçiş hedefi — hazırlık aşamasında

Ödevin online backend ve merkezi veri kaynağı gereksinimi için Supabase projesi oluşturuldu. Hedef mimaride Flutter yine Node.js/Express REST API'ye bağlanır; API verileri Supabase Postgres'te tutar ve mevcut uygulama JWT/RBAC kontrolleri API'de kalır. İlk 22 tabloluk Postgres şema migration'ı `supabase/migrations/20270101190000_initial_schema.sql` konumunda hazırlandı. Migration henüz Supabase SQL Editor'da çalıştırılmadı; backend çalışma zamanı da henüz SQLite'tan Postgres'e geçirilmedi. Gizli DB bağlantı bilgileri repoya veya Flutter istemcisine eklenmemelidir.

2026-12-29 yerel kontrolde API sağlık yanıtı ve konteynerden Ollama model erişimi doğrulandı. Yayınlanmış HTTPS adresi bulunmadığı için uzak ortam doğrulaması bekliyor. Sonuç ayrıntıları `08-test-plan.md` içindedir.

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
- `server/storyService.js`: Önceki Gemini ve sohbet/çeviri işlevlerini içerir. Hikâye üretim rotası Ollama servisini çağırır.

## Güvenlik Kuralları

1. Şifreler bcrypt ile hash'lenir; hiçbir API şifre hash'ini döndürmez.
2. JWT secret zorunlu ortam değişkenidir; varsayılan üretim secret'ı kullanılmaz.
3. Token her API çağrısında HTTPS üzerinden taşınır ve mobilde güvenli depoda saklanır.
4. Kimlik doğrulama tek başına yetki sayılmaz. Korunan her işlemde backend permission kontrolü yapılır.
5. Kullanıcı kendi özel hikâye, yer imi, ilerleme, test ve bildirim kayıtlarını yalnızca kendi kimliğiyle okur/değiştirir.
6. Admin/editor ekranını gizlemek yeterli değildir; aynı işlem API'de de reddedilir.
7. İstek alanları ve dosya boyutları doğrulanır; hata cevaplarında sır/stack trace verilmez.
8. CORS izin listesi ve rate limit dağıtım öncesi ayarlanır.

## Uygulanan API kuralları

- Prefix: `/api`
- Başarı ve hata cevapları JSON; hata şekli `{ "error": "..." }`
- Auth: `Authorization: Bearer <JWT>`
- Admin kullanıcı listesi `?page=1&limit=20&search=` parametrelerini kullanır.
- Tarihler UTC ISO-8601
- İzin yoksa 403, oturum yok/geçersizse 401, erişilemeyen hikâyede 404 kullanılır.

## Ortamlar

- `local`: Android emülatörü `10.0.2.2`; fiziksel Android aynı ağdaki bilgisayar IP'si
- `staging/production`: Docker Compose, HTTPS reverse proxy, kalıcı volume ve secret manager ile dağıtılmaya hazır; sağlayıcı ayarı gereklidir.

## Hata ve yükleme durumları

Her API kullanan ekran loading, retry edilebilir hata, empty ve success state sunar. 401 oturumu kapatır; 403 erişim reddi ekranı gösterir; 404 kaynak bulunamadı; 409 alan çakışması; 422 doğrulama hatası; 5xx genel hata gösterir.
