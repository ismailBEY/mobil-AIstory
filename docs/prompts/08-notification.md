# Bildirim görev promptu

## Amaç ve kapsam

Kullanıcı bildirimlerinin listelenmesini ve okundu işaretlenmesini geliştir.

## Referanslar ve bağlam

docs/modules/notification.md, docs/06-api-contracts.md, lib/src/screens/account_screens.dart

## Veri modelleri ve ilişkiler

notifications id, user_id, type, payload_json, read_at ve created_at alanlarını tutar. Her bildirim bir kullanıcıya bağlıdır.

## Ekranlar ve kullanıcı akışları

/notifications listeyi ve okunma durumunu gösterir. Kullanıcı bildirimi okundu olarak işaretler ve listeyi yeniler.

## İş kuralları

Yalnızca oturum kullanıcısının bildirimleri gösterilir. Bilinmeyen tür için anlaşılır metin kullanılır. Anlık gönderim sağlayıcısı yapılandırılmadıysa gönderim yapılmış gibi gösterilmez.

## API ve veri iletişimi

GET /api/user/notifications liste döndürür. PATCH /api/user/notifications/:id/read id ve read sonucu döndürür.

## Roller ve erişim

notification:read:own izni ve kullanıcı filtresi her iki işlemde uygulanır.

## Doğrulama ve hata davranışı

Boş liste, bozuk JSON içerik, ağ hatası ve güncelleme başarısızlığı için uygun durum göster.

## Modüller arası ilişkiler

Hikâye üretimi bildirim kaydı oluşturabilir. Oturum modülü kullanıcı kimliğini sağlar.

## Mimari ve kodlama kuralları

Mevcut ekran bileşenlerini ve Dio istemcisini kullan. Bildirim içeriğini güvenli ayrıştır.

## Test senaryoları

Boş hesap → boş durum. Bildirim seçimi → okundu durumu. Başka kullanıcı bildirimi → değişiklik yok.

## Kabul ölçütleri

Liste yalnızca kullanıcıya ait kayıtları gösterir. Okundu durumu yenilemede korunur.

## Uygulama talimatı

İlgili kaynakları incele, görevi mevcut yapı içinde uygula, değişiklikleri gözden geçir ve ilgili doğrulamaları çalıştır. Sonuçları belgelere yansıt.

## İzlenebilirlik kaydı

Gereksinim, görev dosyası, değişen kod ve gerçekleşen doğrulamaları docs/07-pdd-traceability.md ve docs/11-pdd-execution-log.md ile ilişkilendir. Bekleyen işleri belirt.
