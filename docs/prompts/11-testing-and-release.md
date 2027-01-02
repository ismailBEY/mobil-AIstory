# Derleme ve dağıtım görev promptu

## Amaç ve kapsam

Yerel çalıştırma, Android debug/release derlemesi ve backend dağıtımını belgele. Google Play'e yükleme ve mağazada yayınlama bu görevin kapsamı dışındadır.

## Referanslar ve bağlam

Kesinlik, normatif kaynak önceliği ve doğrulama dili için docs/12-prompt-standard.md kurallarını uygula.

Ortak sözleşmeler için [API örnekleri](../16-api-examples.md), [ekran sözleşmeleri](../17-screen-contracts.md), [durum sözleşmeleri](../18-state-contracts.md) ve [üretim sırası](../19-production-sequence.md) belgelerini kullan. Göreve ait rota, veri ve durum ayrıntılarını bu belgedeki kapsamla sınırla.

Önce [gereksinim belgesi](../02-technical-architecture.md), [kod standardı](../15-coding-standards.md), [UI/UX](../10-ui-ux-guidelines.md), [API](../06-api-contracts.md), [rota envanteri](../04-screen-inventory.md) ve [bağımsız üretim sözleşmesini](../13-independent-reproduction.md) oku.

01–10 ve 12–13 uygulama davranışları hazır olmalı. Özgün uygulama kodunu üretim kaynağı olarak okuma.

## Veri modelleri ve ilişkiler

Ortam ayarları ortama göre ayrılır. Mobil istemci yalnız `API_BASE_URL` alır. Yerel backend `DB_DRIVER=sqlite` veya `DB_DRIVER=postgres` kullanabilir; Ollama sağlayıcısı `STORY_PROVIDER=ollama`, `OLLAMA_BASE_URL`, `OLLAMA_MODEL`, `OLLAMA_TIMEOUT_MS` ile seçilir. Uzak Render backend'i Supabase Postgres için `DB_DRIVER=postgres`, `DATABASE_URL`, `STORY_PROVIDER=gemini` ve `GEMINI_API_KEY` kullanır. Parola, token, API anahtarı veya tam veritabanı adresini kaynak koda, Flutter içine ya da Git'e yazma; secret'ları yerel `.env` veya Render secret ayarlarında tut.

## Ekranlar ve kullanıcı akışları

### Cihaz kabulü

`Giriş → ana sayfa → üretim → okuyucu → quiz`

Küçük ekran ve klavye durumunu gözle. Yeni ekran ekleme.

## İş kuralları

flutter analyze, flutter test ve flutter build apk --debug sonuçlarını ayrı kaydet. Yerel emülatör adresi 10.0.2.2, uzak ortam API_BASE_URL ile verilir. Uzak HTTPS ve model erişimini ayrı doğrula. iOS derlemesi macOS gerektirir. Kullanılmayan ortamı tamamlandı yazma.

## API ve veri iletişimi

GET /api/health → {"status":"ok"}. Sağlık yanıtından sonra giriş ve hikâye üretimi ayrı denenir. Sağlayıcı `STORY_PROVIDER` ile sunucuda belirlenir. Render'da `https://ing-hikaye-api.onrender.com/api` kullanılır; Android emülatörü için `flutter run --dart-define=API_BASE_URL=https://ing-hikaye-api.onrender.com/api` verilir. Canlı adres başka projede sağlanmadıysa bekliyor olarak kaydet.

## Roller ve erişim

Yetki kodları ve tam rol matrisi [kimlik doğrulama sözleşmesinde](../05-authentication-authorization.md) tanımlıdır. UI görünürlüğü backend authorization yerine geçmez. Her korumalı istek Bearer JWT, endpoint izni ve gerekiyorsa kullanıcı/kaynak sahipliğiyle doğrulanır.

### Bu göreve özel rol sınırı

Release ve deploy adımları rol verisini değiştirmez. Health, giriş, üretim ve quiz ayrı hesap/ortam kanıtlarıyla doğrulanır; secret veya kişisel kayıt loga yazılmaz.
## Doğrulama ve hata davranışı

Derleme → cihaz kurulumu → uygulama açılışı → API yanıtı. Her aşamayı ayrı kaydet. Uzak adres veya cihaz yoksa ilgili aşama bekliyor kalır.


## Modüller arası ilişkiler

01–10 ve 12–13 uygulama davranışları hazır olmalı.

## Mimari ve kodlama kuralları

| Dosya | Sınıf veya yöntem sözleşmesi | Sorumluluk |
|---|---|---|
| `README.md` | `Çalıştırma adımları` | Backend, emülatör ve yapılandırma adımlarını ayırır. |
| `server/Dockerfile` | `Backend imajı` | Node servisini paketler. |
| `server/docker-compose.yml` | `Yerel API, DB ve Ollama` | Yerel geliştirme servislerini ortam ayarlarına göre başlatır; bu ayar Render production konfigürasyonuyla karıştırılmaz. |
| `render.yaml` | `Render web service` | Uzak API servisini, health check'i ve production provider seçimini tanımlar. |
| `supabase/migrations/` | `Postgres şeması` | Uzak ilişkisel veritabanı şemasını ve sürümlü değişiklikleri tanımlar. |
| `.github/workflows/` | `Derleme ve test iş akışları` | Çalıştırılan ve bekleyen sonuçları ayrı kaydeder. |

İmzalar yeni üretim için hedef sözleşmedir. Aynı sorumluluktaki yöntemleri ilgili sınıfta tut; ayrı bir global durum oluşturma. Widget geçici form durumunu, Riverpod ortak oturum durumunu yönetir. Asenkron işlem tamamlandığında widget hâlâ bağlıysa görünümü güncelle. Controller kaynaklarını dispose et.

## Test senaryoları

| Başlangıç | Eylem | Beklenen sonuç |
|---|---|---|
| Android emülatör | Debug APK çalıştır | Giriş ekranı açılır. |
| Kalıcı volume | Servisi yeniden başlat | Test kayıtları korunur. |
| Uzak adres yok | Dağıtım raporu | Uzak bağlantı bekliyor olarak kaydedilir. |

### Uygulama ayrıntısı

README içinde Windows için flutter run --dart-define=API_BASE_URL=http://10.0.2.2:5000/api örneğini ver. Uzak adres sağlandığında aynı parametreyi HTTPS ile değiştir. Docker volume yeniden başlatma testinde kayıtları ayrı test hesabıyla doğrula.

### Ortam ve sonuç sözleşmesi
API_BASE_URL derleme sırasında verilir. Android emülatörü için http://10.0.2.2:5000/api, uzak ortam için sağlanan HTTPS adresi kullanılır. Fiziksel cihazda bilgisayarın erişilebilir ağ adresi gerekir.
Derleme, kurulum, açılış, health, giriş ve hikâye üretimi ayrı kontrol satırlarıdır. Her satırda ortam, komut, çıkış kodu ve gözlenen sonuç yazılır. Uzak adres yoksa uzak bağlantı bekliyor kalır.
Test örneği: volume ile kaydedilmiş test kaydı servis yeniden açılınca okunur. Release paketinin oluşması tek başına cihazda açıldığını kanıtlamaz.

### Durum sahibi ve veri örneği

Dağıtım görevi uygulama state'i oluşturmaz. Her ortamın sonuç kaydı komut, çıkış kodu ve gözlem alanlarını içerir.

GET /api/health için kısaltılmış örnek yanıt

```json
{
  "status": "ok"
}
```

Eksik veya null alanları veri modelindeki varsayılanlarla ele al. Zorunlu kimlik veya sonuç yoksa işlemi başlatma.

## Kabul ölçütleri

Yukarıdaki senaryoların görünür sonucu ve istek sayısı doğrulanır. Başarılı, başarısız ve çalıştırılmamış kontroller ayrı kaydedilir. Örnek API testi canlı servis doğrulaması sayılmaz.

## Uygulama talimatı

1. Bağımlılıkları ve ilgili modülü oku.
2. Dosya sorumluluklarını ve yöntem imzalarını uygula.
3. Ekran ağacını, durumları ve veri bağlantılarını kur.
4. Test senaryolarını çalıştır, sonuçları kaydet.
5. Kapsam dışı özelliği ekleme. İzlenebilirlik kaydını güncelle.

## İzlenebilirlik kaydı

Görev 11 için gereksinimi, değişen dosyaları, çalıştırılan testleri ve açık işleri docs/07-pdd-traceability.md ile docs/11-pdd-execution-log.md içinde ilişkilendir.

## Ortama göre teslim ve doğrulama

| Ortam | Hazırlık | Kontrol | Teslim kanıtı |
|---|---|---|---|
| Yerel backend | Docker veya yerel Node, kalıcı test verisi ve Ollama adresi/modeli | Health, test hesabıyla giriş, çift dilli üretim ve quiz | Komut, çıkış kodu, süre, model ve gözlem |
| Android emülatör | API_BASE_URL=http://10.0.2.2:5000/api | Debug APK, kurulum, açılış, kayıt ve okuyucu | APK yolu, cihaz, her aşamanın sonucu |
| Fiziksel Android | Bilgisayarın erişilebilir ağ adresi | Açılış ve API akışı | Cihaz ve adres türü, kişisel veri içermeyen gözlem |
| Uzak ortam | HTTPS API, Postgres bağlantısı ve seçili model sağlayıcısı | Health sonrası ayrı giriş, üretim, kitaplık ve quiz sonucu | Ortam, süre ve gözlem; secret değerlerini yazma |
| Android release | `android/key.properties` ve depo dışında upload keystore | `flutter build appbundle --release`; çıktı imzasını ayrıca doğrula | AAB yolu/boyutu ve doğrulama sonucu; keystore veya parola değerlerini yazma |
| iOS | macOS ve uygun Xcode ortamı | Derleme ve uygun cihazda açılış | Derleme sonucu ve cihaz gözlemi ayrı |
| CI | Depoda tanımlı iş akışı | Analiz, test ve yapılandırılmış derlemeler | Çalışma bağlantısı ve her işin sonucu |

Yerel doğrulamada flutter analyze, flutter test, backend testleri ve sağlayıcı biçim testlerini ayrı çalıştır. Ollama ve Gemini test/çağrı sonuçlarını birbirinin yerine sayma. Model çağrısı, Android kurulumu, uzak erişim, release imzası ve Play yüklemesi ayrı kabul adımlarıdır. Süre aşımında geçen süreyi ve son gözlenen Gradle görevi/çıktıyı kaydet. Model erişimi yoksa canlı üretimi geçti olarak işaretleme.

Genel erişime açık backend için auth ve AI hikâye üretimi rotalarına rate limit uygula. Web hedefleniyorsa CORS origin allowlist kullan; mobil istemci desteğini CORS ile karıştırma. Bu kontrolleri deploy öncesi test et. Mevcut sunucuda rate limit ve CORS allowlist yoksa dağıtım/güvenlik sonucu açık iş olarak kaydet; hazır gibi raporlama.

Her ortam için sürüm, komut, çıkış kodu, süre, beklenen ve gözlenen sonucu yaz. Üretilen paketin varlığı cihazda açılışı kanıtlamaz. Uzak servis, CI veya iOS ortamı yoksa ilgili kontrolü çalıştırılmadı olarak işaretle. Yayın başlatma ve mağaza gönderimi bu görevin kapsamı dışındadır.
