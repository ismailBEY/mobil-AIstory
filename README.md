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

`render.yaml`, `server/` içindeki Docker backend'ini Render Free üzerinde kurmak için Blueprint tanımıdır. Yerel kullanımda hikâye sağlayıcısı varsayılan olarak Ollama'dır; Render yapılandırması `STORY_PROVIDER=gemini` seçer, çünkü bulut servisi geliştirici bilgisayarındaki Ollama'ya erişemez. Gemini seçeneği de 12–15 İngilizce cümle, Türkçe çeviri, beş çoktan seçmeli anlama sorusu ve öğrenme bilgilerini doğrular.

Render Blueprint dağıtımında `DATABASE_URL` (mevcut Supabase bağlantı adresi) ve `GEMINI_API_KEY` değerlerini Render'ın gizli ortam değişkeni alanlarına girin. Bu değerleri Git'e veya Flutter uygulamasına koymayın. `JWT_SECRET` Blueprint tarafından üretilir. `DATABASE_URL` Supabase session pooler adresi olmalı; Render'daki `PG_SSL=enable` ayarı TLS bağlantısını açar. Dağıtım tamamlanınca `/api/health` yanıtını kontrol edin ve Flutter'ı `--dart-define=API_BASE_URL=https://<render-servis-adı>.onrender.com/api` ile çalıştırın.

Render Free web servisi 15 dakika istek almazsa uykuya geçer; sonraki ilk istek yaklaşık bir dakika bekleyebilir. Render dağıtımı `https://ing-hikaye-api.onrender.com` adresinde çalışır. Emülatörde bu adresle giriş, Gemini hikâye üretimi, kitaplıkta görüntüleme ve quiz sonucu/XP akışları doğrulandı. `server/.env.example` yerel Ollama varsayılanını korur. Google AI Studio'daki anahtar projesinin ücret katmanına göre Gemini istekleri ücret veya ön ödemeli bakiyeden düşebilir.

## Supabase Postgres geçişi

Supabase şeması dashboard'da çalıştırıldı ve doğrulama sorgusu 22 tablo, 4 rol, 21 izin, 42 rol-izin bağlantısı ve 22/22 tabloda RLS açık sonucu verdi. Yerel Docker API'si Supabase PostgreSQL'e bağlandı; `/api/health`, yeni hesap/giriş ve hikâye üretimi denendi. Oluşturulan hikâye Supabase `stories` tablosunda doğrulandı. Eski SQLite'taki 4 kullanıcı hesabı ve 7 hikâye, kimlik ilişkileri yeniden eşlenerek Supabase'e taşındı; quiz, okuma, yorum, paylaşım, bildirim ve XP kayıtları da aktarıldı. SQLite geliştirme/test varsayılanı olarak desteklenmeye devam eder.

Yerel bağlantı ayarları `server/.env` içindedir ve Git tarafından izlenmez. Docker API, Supabase'e `DATABASE_URL` ile; bilgisayardaki Ollama'ya `http://host.docker.internal:11434` ile bağlanır. API uygulama trafiğinde arada kalır; Flutter doğrudan veritabanına bağlanmaz. SQLite aktarım aracı önce yalnızca sayım yapan kuru deneme yürütür; `--apply` ile aktarır ve aynı yedek tekrar içe alınmasın diye kaynak özeti kaydeder. Kullanıcı içerebilen SQLite yedeği Git'e eklenmez.

## Dokümantasyon

- Proje ve gereksinimler: [`docs/01-project-overview.md`](docs/01-project-overview.md), [`docs/09-functional-requirements.md`](docs/09-functional-requirements.md)
- Mimari/veri/API: [`docs/02-technical-architecture.md`](docs/02-technical-architecture.md), [`docs/03-database-design.md`](docs/03-database-design.md), [`docs/06-api-contracts.md`](docs/06-api-contracts.md)
- Ekran/UX/roller: [`docs/04-screen-inventory.md`](docs/04-screen-inventory.md), [`docs/10-ui-ux-guidelines.md`](docs/10-ui-ux-guidelines.md), [`docs/05-authentication-authorization.md`](docs/05-authentication-authorization.md)
- Modül görevleri, AI prompt'ları, izlenebilirlik ve test planı: [`docs/modules/`](docs/modules/), [`docs/prompts/`](docs/prompts/), [`docs/07-pdd-traceability.md`](docs/07-pdd-traceability.md), [`docs/11-pdd-execution-log.md`](docs/11-pdd-execution-log.md), [`docs/08-test-plan.md`](docs/08-test-plan.md)

## Yayın durumu

Android debug APK ve Render HTTPS backend'i çalışır. Uzak emülatör akışı giriş, hikâye, kitaplık ve quiz/XP ile doğrulandı. Flutter 3.50 uyumluluğu için UI importları `material_ui` paketine taşındı, Android Gradle Plugin 9.1.1 ve Kotlin Gradle eklentisi 2.4.10'a yükseltildi. Güncel GitHub Actions koşuları Android, backend ve iOS işleri için başarılı. 2027-01-02'de yerel upload keystore ile imzalı Android App Bundle üretildi ve imzası doğrulandı. Kalanlar: auth/AI rate limit, kullanılmayan iki izin için karar, tam ekran/rol/hata matrisi, güncel promptlarla kör yeniden üretim, Google Play hazırlığı ve gerçek iOS cihaz kabulü.

### Android release imzası

Release build, `android/key.properties` içindeki yerel imza ayarlarını kullanır. Örnek alanlar `android/key.properties.example` dosyasındadır. Gerçek properties ve upload keystore dosyaları Git tarafından yok sayılır. Upload keystore'u depo dışında ve yedekli saklayın; parolaları Git'e veya sohbet mesajlarına yazmayın. 2027-01-02'de `flutter build appbundle --release --dart-define=API_BASE_URL=https://ing-hikaye-api.onrender.com/api` ile 50.2 MB `app-release.aab` üretildi ve `jarsigner -verify` ile imza doğrulandı. Google Play'e yükleme ve mağaza testi henüz yapılmadı.
