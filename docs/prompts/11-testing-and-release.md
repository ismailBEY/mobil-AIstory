# Derleme ve dağıtım görev promptu

## Amaç ve kapsam

Yerel çalıştırma, Android derleme ve Docker dağıtım hazırlığını belgele. Yayın başlatma işlemini kapsam dışında tut.

## Referanslar ve bağlam

Ortak sözleşmeler için [API örnekleri](../16-api-examples.md), [ekran sözleşmeleri](../17-screen-contracts.md), [durum sözleşmeleri](../18-state-contracts.md) ve [üretim sırası](../19-production-sequence.md) belgelerini kullan. Göreve ait rota, veri ve durum ayrıntılarını bu belgedeki kapsamla sınırla.

Önce [gereksinim belgesi](../02-technical-architecture.md), [kod standardı](../15-coding-standards.md), [UI/UX](../10-ui-ux-guidelines.md), [API](../06-api-contracts.md), [rota envanteri](../04-screen-inventory.md) ve [bağımsız üretim sözleşmesini](../13-independent-reproduction.md) oku.

01–10 ve 12–13 uygulama davranışları hazır olmalı. Özgün uygulama kodunu üretim kaynağı olarak okuma.

## Veri modelleri ve ilişkiler

Ortam ayarları: API_BASE_URL, OLLAMA_BASE_URL, OLLAMA_MODEL, OLLAMA_TIMEOUT_MS ve kalıcı SQLite volume. Gerçek değerleri kaynak dosyaya yazma.

## Ekranlar ve kullanıcı akışları

### Cihaz kabulü

`Giriş → ana sayfa → üretim → okuyucu → quiz`

Küçük ekran ve klavye durumunu gözle. Yeni ekran ekleme.

## İş kuralları

flutter analyze, flutter test ve flutter build apk --debug sonuçlarını ayrı kaydet. Yerel emülatör adresi 10.0.2.2, uzak ortam API_BASE_URL ile verilir. Uzak HTTPS ve model erişimini ayrı doğrula. iOS derlemesi macOS gerektirir. Kullanılmayan ortamı tamamlandı yazma.

## API ve veri iletişimi

GET /api/health → {"status":"ok"}. Sağlık yanıtından sonra giriş ve hikâye üretimi ayrı denenir. OLLAMA_BASE_URL, OLLAMA_MODEL ve OLLAMA_TIMEOUT_MS ortamdan belirlenir.

## Roller ve erişim

learner kişisel öğrenme işlemlerini, viewer paylaşılan içerikleri kullanır. editor yorum moderasyonu, admin yönetim ve öğrenme işlemlerini görür. Bu görevde yalnız kapsamına giren işlemleri aç. Kişisel veriler oturum sahibine aittir.

## Doğrulama ve hata davranışı

Derleme → cihaz kurulumu → uygulama açılışı → API yanıtı. Her aşamayı ayrı kaydet. Uzak adres veya cihaz yoksa ilgili aşama bekliyor kalır.


## Modüller arası ilişkiler

01–10 ve 12–13 uygulama davranışları hazır olmalı.

## Mimari ve kodlama kuralları

| Dosya | Sınıf veya yöntem sözleşmesi | Sorumluluk |
|---|---|---|
| `README.md` | `Çalıştırma adımları` | Backend, emülatör ve yapılandırma adımlarını ayırır. |
| `server/Dockerfile` | `Backend imajı` | Node servisini paketler. |
| `server/docker-compose.yml` | `API ve kalıcı volume` | Veritabanını kalıcı depolamaya bağlar, Ollama adresini ortamdan alır. |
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
| Uzak ortam | Sağlanan HTTPS API adresi, kalıcı depolama ve model erişimi | Health sonrası ayrı giriş, üretim ve tekrar açılış | Ortam, süre ve gözlem; adres yoksa bekliyor |
| iOS | macOS ve uygun Xcode ortamı | Derleme ve uygun cihazda açılış | Derleme sonucu ve cihaz gözlemi ayrı |
| CI | Depoda tanımlı iş akışı | Analiz, test ve yapılandırılmış derlemeler | Çalışma bağlantısı ve her işin sonucu |

Yerel doğrulamada flutter analyze, flutter test, backend testleri ve Ollama biçim testlerini ayrı çalıştır. Model çağrısı, Android kurulumu ve uzak erişim ayrı kabul adımlarıdır. Süre aşımında geçen süreyi ve son gözlenen aşamayı kaydet. Model erişimi yoksa canlı üretimi geçti olarak işaretleme.

Her ortam için sürüm, komut, çıkış kodu, süre, beklenen ve gözlenen sonucu yaz. Üretilen paketin varlığı cihazda açılışı kanıtlamaz. Uzak servis, CI veya iOS ortamı yoksa ilgili kontrolü çalıştırılmadı olarak işaretle. Yayın başlatma ve mağaza gönderimi bu görevin kapsamı dışındadır.
