# Test görev promptu

## Amaç ve kapsam

Flutter ve backend iş akışlarını mevcut test planına göre doğrula.

## Referanslar ve bağlam

docs/08-test-plan.md, docs/06-api-contracts.md, server/server.test.js, test/

## Veri modelleri ve ilişkiler

Backend testleri geçici SQLite kullanır. Kullanıcı, hikâye, rol, test ve ilerleme kayıtları senaryoya göre hazırlanır.

## Ekranlar ve kullanıcı akışları

Kayıt, giriş, üretim, okuma, test ve rol görünürlüğü senaryolarını ilgili ekranlarda değerlendir. Cihaz kontrolü ayrıca kaydedilir.

## İş kuralları

Gerçek kullanıcı verisini test için değiştirme. AI yanıtı gerektiren senaryolarda sahte yanıt kullan. Gerçek hizmet kontrolünü ayrı kaydet.

## API ve veri iletişimi

API testleri yanıt kodunu ve gövdeyi doğrular. Auth, rol, sahiplik ve puanlama senaryolarını kapsar.

## Roller ve erişim

Learner, editor, viewer ve admin için izinli ve izinsiz işlemler beklenen sonuçlarla karşılaştırılır.

## Doğrulama ve hata davranışı

Başarısız kontrollerin nedenini kaydet. Çalıştırılmayan cihaz ve dış hizmet kontrollerini açık bırak.

## Modüller arası ilişkiler

Tüm modüllerin kabul ölçütleri test planına bağlanır.

## Mimari ve kodlama kuralları

Flutter widget testlerini test/ altında, Node entegrasyon testlerini server altında tut. Gizli değerleri çıktıya yazma.

## Test senaryoları

Geçerli kayıt → 201. Oturumsuz istek → 401. Yetkisiz işlem → 403. Geçerli test → doğru puan ve XP.

## Kabul ölçütleri

Çalıştırılan testlerin sonucu ve kapsamı kaydedilir. Çalıştırılmayan senaryolar başarılı olarak işaretlenmez.

## Uygulama talimatı

İlgili kaynakları incele, görevi mevcut yapı içinde uygula, değişiklikleri gözden geçir ve ilgili doğrulamaları çalıştır. Sonuçları belgelere yansıt.

## İzlenebilirlik kaydı

Gereksinim, görev dosyası, değişen kod ve gerçekleşen doğrulamaları docs/07-pdd-traceability.md ve docs/11-pdd-execution-log.md ile ilişkilendir. Bekleyen işleri belirt.
