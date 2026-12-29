# Raporlama görev promptu

## Amaç ve kapsam

Haftalık öğrenme raporunu ve test geçmişini gerçek sunucu verisine bağla.

## Referanslar ve bağlam

docs/modules/reporting.md, docs/06-api-contracts.md, docs/08-test-plan.md, lib/src/screens/account_screens.dart

## Veri modelleri ve ilişkiler

stories, quiz_attempts ve users kayıtları haftalık sayıları, XP ve seriyi sağlar. Test geçmişi kullanıcıya bağlıdır.

## Ekranlar ve kullanıcı akışları

/activity haftalık özet ve test geçmişini gösterir. Yenileme işlemi güncel veriyi getirir.

## İş kuralları

Tamamlanmış testler sayılır. Tarihler kullanıcıya anlaşılır biçimde sunulur. Kelime kartı ve cümle yapısı metrikleri eklenmez.

## API ve veri iletişimi

GET /api/user/report haftalık özet, GET /api/user/quiz-attempts test geçmişi döndürür.

## Roller ve erişim

report:read:own izni gerekir. Kullanıcı kimliği oturumdan alınır.

## Doğrulama ve hata davranışı

Boş geçmiş ve ağ hatası ayrı gösterilir. Yeniden denemede veriler tekrar alınır.

## Modüller arası ilişkiler

Hikâye öğrenme test sonucunu ve XP kaydını oluşturur. Ana sayfa ilerleme özetini gösterir.

## Mimari ve kodlama kuralları

Raporu mevcut API istemcisi ve ekran düzeniyle bağla. İstemcide örnek istatistik üretme.

## Test senaryoları

Yeni hesap → boş rapor. Tamamlanan test → toplam artar. Başka kullanıcı kaydı → rapora dahil olmaz.

## Kabul ölçütleri

Haftalık sayılar sunucu kayıtlarıyla eşleşir. Geçmiş ve boş durum anlaşılır görünür.

## Uygulama talimatı

İlgili kaynakları incele, görevi mevcut yapı içinde uygula, değişiklikleri gözden geçir ve ilgili doğrulamaları çalıştır. Sonuçları belgelere yansıt.

## İzlenebilirlik kaydı

Gereksinim, görev dosyası, değişen kod ve gerçekleşen doğrulamaları docs/07-pdd-traceability.md ve docs/11-pdd-execution-log.md ile ilişkilendir. Bekleyen işleri belirt.
