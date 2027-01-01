# English Stories — Flutter mobil uygulaması

CEFR seviyesine ve konuya göre İngilizce hikâye üretme, çift dilli okuma, anlama testi, ilerleme ve topluluk özellikleri sunan Flutter uygulaması. Kelime kartları/Word Mastery ve cümle yapısı/gramer kategorileri mobil ürün kapsamı dışındadır.

## Teknoloji ve uygulama kapsamı

- Flutter/Dart; Riverpod durum yönetimi, GoRouter navigasyonu, Dio REST istemcisi ve `flutter_secure_storage`.
- Node.js/Express backend; SQLite ve yerel Ollama hikâye üretimi. Üretim beş anlama sorusu, kısa özet ve üç öğrenme maddesi içerir.
- Envanterde 21 ayrı rota ve 22 veritabanı tablosu bulunur; mevcut 8 kullanıcı hesabı ve 7 hikâye migration sırasında korunmuştur.
- `server/backups/` içindeki migration öncesi SQLite yedeği var olan yerel verileri korumak içindir. Bu dosyayı paylaşmayın veya kaynak depoya eklemeyin.

## Yerel başlatma

1. Ollama'yı başlatın ve `ollama pull llama3.1:latest` ile modeli hazırlayın. `server` altında `.env.example` dosyasını `.env` olarak kopyalayın. Yerel ortamda gerekli ayarları doldurun. Docker için `OLLAMA_BASE_URL=http://host.docker.internal:11434`, doğrudan Node.js için `http://localhost:11434` kullanın. `OLLAMA_MODEL` ile modeli değiştirebilirsiniz. `.env` dosyasını Git'e eklemeyin.
2. Backend:

   ```powershell
   cd server
   npm ci
   npm run dev
   ```

3. Flutter proje kökünde Android emülatörü:

   ```powershell
   flutter pub get
   flutter run --dart-define=API_BASE_URL=http://10.0.2.2:5000/api
   ```

   Fiziksel Android cihazda `10.0.2.2` yerine bilgisayarın yerel ağ IP'sini kullanın. Türkçe Windows klasör yolunun Gradle/Android araçlarına takıldığı sistemlerde projeyi `Z:` gibi ASCII bir sürücü harfine `subst` ile eşleyip komutları o yoldan çalıştırın.

4. Test ve analiz:

   ```powershell
   dart analyze
   flutter test
   cd server
   npm test
   ```

Android debug derlemesi için:

```powershell
flutter build apk --debug --dart-define=API_BASE_URL=http://10.0.2.2:5000/api
```

## Yönetici hesabı

Güvenli ilk admin ataması mevcut kayıtlı hesabın e-posta adresiyle yapılır:

```powershell
cd server
npm run bootstrap:admin -- kullanici@example.com
```

Kendini yönetici yapma endpoint'i public değildir. Rol ataması backend rol/izin denetiminden geçer.

## Uzak backend

`server/Dockerfile` ve `server/docker-compose.yml` backend'i `/data` kalıcı volume'u ile paketler. Barındırma ortamında Ollama adresi, model, çalışma ayarları ve HTTPS adresi yapılandırılmalıdır. Flutter `API_BASE_URL` uzak API adresine ayarlanır.

## Supabase Postgres geçişi

Supabase projesi açıldı; başlangıç şeması henüz dashboard'a uygulanmadı ve Node API halen SQLite kullanıyor. Yeni, boş Supabase projesinin SQL Editor'ında önce [`supabase/migrations/20270101190000_initial_schema.sql`](supabase/migrations/20270101190000_initial_schema.sql), sonra [`supabase/verification/verify_initial_schema.sql`](supabase/verification/verify_initial_schema.sql) çalıştırılır. İlk sorgu 22 tablo döndürmeli; dört rol ve 42 rol-izin bağlantısı bulunmalı; uygulama tablolarının hepsinde RLS açık olmalı. Bağlantı parolası/anahtarı sohbete, Flutter'a veya Git'e eklenmez.

## Dokümantasyon

- Proje ve gereksinimler: [`docs/01-project-overview.md`](docs/01-project-overview.md), [`docs/09-functional-requirements.md`](docs/09-functional-requirements.md)
- Mimari/veri/API: [`docs/02-technical-architecture.md`](docs/02-technical-architecture.md), [`docs/03-database-design.md`](docs/03-database-design.md), [`docs/06-api-contracts.md`](docs/06-api-contracts.md)
- Ekran/UX/roller: [`docs/04-screen-inventory.md`](docs/04-screen-inventory.md), [`docs/10-ui-ux-guidelines.md`](docs/10-ui-ux-guidelines.md), [`docs/05-authentication-authorization.md`](docs/05-authentication-authorization.md)
- Modül görevleri, AI prompt'ları, izlenebilirlik ve test planı: [`docs/modules/`](docs/modules/), [`docs/prompts/`](docs/prompts/), [`docs/07-pdd-traceability.md`](docs/07-pdd-traceability.md), [`docs/11-pdd-execution-log.md`](docs/11-pdd-execution-log.md), [`docs/08-test-plan.md`](docs/08-test-plan.md)

## Yayın durumu

Android debug APK derlenmiştir. Release imzası, gerçek cihaz kabul testi, bulut HTTPS dağıtımı ve GitHub Actions'ın çalıştırılması (kaynağın bir GitHub deposuna gönderilmesi) teslim öncesi kalan dış adımlardır. iOS build CI'da macOS runner üzerinde denenir.
