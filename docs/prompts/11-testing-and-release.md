# Derleme ve dağıtım görev promptu

## Amaç ve kapsam

Yerel Android çalıştırma, Docker backend ve yayın hazırlığını belgele. Yerel doğrulamayı gerçek mağaza yayını ile karıştırma. GitHub gönderimi veya mağaza yayını başlatma.

## Referanslar ve bağlam

docs/02-technical-architecture.md, docs/08-test-plan.md, README.md. Başlamadan önce belirtilen kaynakları oku. İlgili ortak sözleşmeler docs/03-database-design.md, docs/04-screen-inventory.md ve docs/06-api-contracts.md içindedir.

Bağımsız üretimde docs/13-independent-reproduction.md sözleşmesini uygula. Özgün kodu kaynak olarak okuma.

Kod standardı docs/15-coding-standards.md, görünüm docs/10-ui-ux-guidelines.md içindedir.

## Veri modelleri ve ilişkiler

Backend SQLite dosyası kalıcı volume üzerinde tutulur. Ortam yapılandırmasında API_BASE_URL, backend çalışma ayarları ve sağlayıcı değişkenleri bulunur. Gerçek anahtar değerlerini örnek dosyalara yazma.

## Ekranlar ve kullanıcı akışları

Android emülatöründe giriş, kayıt, dashboard, hikâye üretim ve okuyucu akışını aç. Küçük ekranda alt menü ve klavye davranışını gözle. Uzak servis hazır değilse dağıtımı tamamlandı olarak işaretleme.

Ortak görünüm için Material 3, #F7F7F2 arka plan ve #236B4A vurgu kullan. ScreenFrame başlığı ve gövdeyi düzenler. Ağ çağrısında yükleniyor, boş, hata ve başarı durumlarını ayrı göster. Metinleri kaydırılabilir tut, ikon düğmelerine açıklama ekle.

### Yerel çalıştırma sırası
1. server/ içinde bağımlılıkları npm ci ile kur. Ortam değişkenlerini .env.example üzerinden yerel olarak yapılandır. Gerçek değerleri belgeye yazma.
2. Docker Compose veya npm start ile backend'i başlat. GET /api/health yanıtının status=ok olduğunu kontrol et.
3. Proje kökünde flutter pub get çalıştır. Android emülatörünü aç ve flutter run --dart-define=API_BASE_URL=http://10.0.2.2:5000/api kullan.
4. Kayıt, giriş ve hikâye üretimini gözlemle. Başarısız adımı ve ortamı kaydet.

## İş kuralları

Windows Android derlemesinde ASCII yol kullan. Emülatörde backend adresi 10.0.2.2:5000, fiziksel cihazda erişilebilir LAN adresidir. Yerel backend ve uygulama aynı ortamda çalıştırılır. Release için Android imzalama, iOS için macOS/Xcode ve platform hesapları gerekir.

## API ve veri iletişimi

GET /api/health {status:"ok"} yanıtını yerelde doğrula. flutter run --dart-define=API_BASE_URL=http://10.0.2.2:5000/api ile emülatör adresini ver. Uzak ortamda HTTPS adresini aynı parametreyle kullan. Docker volume yeniden başlatmada veriyi korur.

### Yayın kabulü
- Debug APK için flutter build apk --debug çalıştır. AAB için flutter build appbundle, iOS için macOS üzerinde flutter build ipa gerekir.
- Windows yolunda ASCII dışı karakter nedeniyle Gradle durursa projeyi ASCII karakterli bir dizinde aç. Mevcut veriyi ve değişiklikleri koru.
- Uzak HTTPS adresi, kalıcı veri alanı ve platform yayın ayarları sağlanmadan mağaza yayını tamamlandı yazma. CI çalıştırılmadıysa sonucu bekliyor olarak kaydet.

## Roller ve erişim

Dağıtım ortamı ürün rollerini değiştirmez. Yayın hesabı ve imzalama bilgileri yalnızca yetkili sahip tarafından sağlanır.

## Doğrulama ve hata davranışı

Gradle ASCII yol uyarısında projeyi ASCII dizinde çalıştır. API erişilemiyorsa servis adresi ve çalışma durumunu kontrol et. Derleme başarısızsa hata çıktısını ve eksik bağımlılığı kaydet. Yayın yapılmadıysa tamamlandı yazma.

## Modüller arası ilişkiler

Test görevi sonuçları yayın kararına girer. Backend kurulum ve mobil API yapılandırması birlikte çalışır.

## Mimari ve kodlama kuralları

Proje kökünde flutter analyze, flutter test, flutter build apk --debug; server içinde npm ci ve npm test çalıştır. Docker Compose yapılandırmasını ve kalıcı volume adını kontrol et. CI dosyalarını yerel derleme ile ilişkilendir; uzakta çalıştırılmayan adımları bekliyor yaz.

## Test senaryoları

Yerel health → ok. Docker yeniden başlat → test verisi korunur. Emülatörde login → dashboard. Debug APK üret → çıktı dosyası oluşur. Uzak HTTPS yok → yayın bekliyor olarak kaydedilir.

## Kabul ölçütleri

Yerel çalıştırma adımları tekrar uygulanabilir; derleme sonucu ve platform kısıtları kaydedilir; yayın onaysız başlatılmaz.

## Uygulama talimatı

1. Bu dosyayı ve belirtilen kaynakları oku. Mevcut uygulama ile tanımı karşılaştır, belirsizliği kaydet.
2. Yalnızca bu görevin kapsamını uygula. Ekran metinlerini, alan adlarını, rota ve yanıt biçimlerini koru.
3. Olumlu, boş ve hata senaryolarını doğrula. Çalıştırılmayan kontrolleri açıkça belirt.
4. İlgili modül ve izlenebilirlik belgelerini güncelle. Kapsam dışı işleri ayrı kaydet.

## Yeniden üretim için ayrıntılı kabul koşulları

- Yerel emülatör ve uzak ortam adreslerini ayrı yapılandır. Uzak ortamda HTTPS bağlantısını gerçek cihaz veya emülatör üzerinden doğrula. Uzak ortam yoksa doğrulanmadı olarak kaydet.
- Flutter analiz, test ve hedef platform derlemelerini ayrı çalıştır. Başarısız derleme çıktısını ve ortamı kaydet. iOS derlemesini uygun macOS ortamında doğrula.
- Kabulde temiz kurulum, giriş, hikâye üretimi ve tekrar açılışı doğrula. Sürüm ve yapılandırma adımlarını yeniden uygulanabilir biçimde belgele.

## Bağımsız üretim için kabul sözleşmesi

### Ortam ve dağıtım kabulü
- Debug Android emülatöründe yerel API ile giriş ve hikâye akışını doğrula. Release APK derlemesi ile cihazda çalıştırmayı ayrı kaydet.
- Uzak ortam adresi yoksa HTTPS kontrolünü bekliyor olarak yaz. iOS derlemesi macOS gerektirir. Web ve Android için API adresini ayrı yapılandır.
- Docker sağlık yanıtı yalnız servisin açıldığını gösterir. Model erişimi ve hikâye üretimini ayrıca doğrula. Geçici test verisi kullan. Çalıştırılan komut ve ortamı rapora ekle.

## Modüle özgü uygulama sözleşmesi

[Ortak kod standardı](../15-coding-standards.md) ve [UI/UX kuralları](../10-ui-ux-guidelines.md) uygulanır. Aşağıdaki yöntem adları yeni kod için önerilir. Eşdeğer mevcut yöntemleri koru.

**Sorumluluk:** README, Android derleme ayarları, Docker dosyaları ve çalışma ortamı belgeleri.
**Akış:** Yerel emülatörde API_BASE_URL ile API adresi seçilir. Android debug derlemesi ve cihaz açılışı ayrı doğrulanır. Uzak ortam adresi yapılandırılabilir kalır.
**Görünüm:** Küçük ekranda alt menü ve klavye davranışını kontrol et. Dağıtım sırasında kullanıcı ekranı ekleme.
**Kabul:** Derleme çıktısını, hedef platformu ve ortamı kaydet. Uzak ortam veya iOS testi yapılmadıysa bekliyor yaz. Yayın veya dış gönderim başlatma.

## İzlenebilirlik kaydı

### Yeni üretim denemesinden çıkarılan kabul ayrıntıları

Debug APK ve analiz çıkış kodunu kaydet. Bilgi düzeyindeki analiz bildirimlerini ayrıca listele. Gerçek cihazda oturum yeniden açılışı ve API çağrıları doğrulanmadıysa bekliyor yaz. Referans görüntü yoksa görsel eşleşme ölçülmedi belirt.

### Uygulama ve kabul sözleşmesi

Android debug APK ve mağaza AAB çıktılarını ayrı tanımla. Emülatör API adresini ve fiziksel cihaz adresini çalışma yönergesinde belirt. Derleme başarılı olsa bile giriş ve üretim akışlarını cihazda ayrı doğrula. Uzak HTTPS adresi yoksa uzak kabul beklemede kalır. Her doğrulama için ortam, komut, tarih ve sonuç kaydet. Yayın ayarları eksikse eksik girdileri listele.

### Yeniden üretim için uygulama ve kabul ayrıntıları

Android debug APK ile mağaza için AAB çıktısını ayrı kaydet. Emülatörde 10.0.2.2 adresi kullanılır. Uzak HTTPS adresi sağlanmadıysa uzak kabulü bekliyor yaz. Derleme başarısı canlı API akışını kanıtlamaz. Kabul kaydında platform, API ortamı, çalıştırılan komut ve sonucu ayrı alanlarda tut.

Görev 11 / Derleme ve dağıtım. Gereksinimi, kullanılan promptu, değişen dosyaları ve gerçekten çalıştırılan kontrolleri docs/07-pdd-traceability.md ile docs/11-pdd-execution-log.md içinde ilişkilendir. Planlanan senaryoları geçmiş test sonucu gibi kaydetme.
