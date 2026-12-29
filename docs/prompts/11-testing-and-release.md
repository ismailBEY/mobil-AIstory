# Test ve dağıtım görev promptu

## Amaç ve kapsam

Android ve backend dağıtım hazırlığını değerlendir. Dış ortam adımlarını gerçekleşme durumuna göre kaydet.

## Referanslar ve bağlam

docs/02-technical-architecture.md, docs/08-test-plan.md, server/Dockerfile, server/docker-compose.yml, .github/workflows/

## Veri modelleri ve ilişkiler

SQLite kalıcı volume üzerinde tutulur. Ortam yapılandırması JWT_SECRET, GEMINI_API_KEY ve DB_PATH değerlerini kullanır. Gizli değerler belgeye yazılmaz.

## Ekranlar ve kullanıcı akışları

Android uygulamasında giriş ve temel öğrenme akışları hedef ortamda açılabilmelidir. Mağaza yayın bilgileri ayrı hazırlık gerektirir.

## İş kuralları

Yerel ve uzak API adreslerini ortamla yapılandır. Android release imzasını ve kalıcı veri yedeğini yayın öncesi değerlendir.

## API ve veri iletişimi

GET /api/health servis durumunu gösterir. Uzak ortamda API_BASE_URL HTTPS adresine yönelir. Staging erişimi yapılandırılmadan doğrulandı sayılmaz.

## Roller ve erişim

Dağıtım ortamı mevcut rol ve oturum kurallarını korur. Ortam değişkenlerine erişim yetkili işletim süreciyle yönetilir.

## Doğrulama ve hata davranışı

Eksik yapılandırma, erişilemeyen servis ve başarısız derleme durumlarını kaydet. Gizli değerleri hata çıktısına ekleme.

## Modüller arası ilişkiler

Test görevi doğrulama sonuçlarını sağlar. Mobil istemci ortam API adresini kullanır.

## Mimari ve kodlama kuralları

Mevcut Docker Compose ve GitHub Actions dosyalarını esas al. Yayın ve imzalama ayarlarını ortamdan sağla.

## Test senaryoları

Android debug derlemesi → APK. API sağlık isteği → ok. Uzak HTTPS ve release imzası → yapılandırılmış ortamda ayrıca doğrulanır.

## Kabul ölçütleri

Yerel ve uzak doğrulama sonuçları ayrılır. Yayın için bekleyen adımlar açıkça listelenir.

## Uygulama talimatı

İlgili kaynakları incele, görevi mevcut yapı içinde uygula, değişiklikleri gözden geçir ve ilgili doğrulamaları çalıştır. Sonuçları belgelere yansıt.

## İzlenebilirlik kaydı

Gereksinim, görev dosyası, değişen kod ve gerçekleşen doğrulamaları docs/07-pdd-traceability.md ve docs/11-pdd-execution-log.md ile ilişkilendir. Bekleyen işleri belirt.
