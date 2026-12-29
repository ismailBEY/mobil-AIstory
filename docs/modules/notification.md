# Bildirim modülü

## Amaç ve kapsam

Hikâye üretimi ve test tamamlanması gibi öğrenme olaylarını kullanıcının takip etmesini sağlar. Uygulama içi bildirimler listelenir ve okundu olarak işaretlenir.

## Veri modelleri ve ilişkiler

`notifications` tablosunda `id`, `user_id`, `type`, `payload_json`, `read_at`, `created_at` bulunur. `user_id`, `users.id` ile ilişkilidir. `read_at` boşsa bildirim okunmamıştır.

Alanların tam tanımları [veri modeli belgesinde](../03-database-design.md) bulunur.

## Ekranlar ve kullanıcı akışları

1. Profil üzerinden `/notifications` açılır.
2. Liste yüklenir ve okunmamış kayıtlar farklı simgeyle gösterilir.
3. Kullanıcı Okundu düğmesine dokunur. Başarılı yanıtta satır güncellenir.
4. Liste aşağı çekilerek yenilenir.

## API ve veri iletişimi

`GET /api/user/notifications` kullanıcının bildirim dizisini döndürür. `PATCH /api/user/notifications/:id/read` sonucu `id` ve `read` alanlarını içerir.

## İş kuralları ve erişim

Kayıtlar oturum kullanıcısına göre filtrelenir. Bilinmeyen türde veya geçersiz JSON içeriğinde anlaşılır varsayılan metin gösterilir. Anlık cihaz bildirimi bu modülün kapsamına girmez.

## Doğrulama ve ekran durumları

Yüklemede bekleme, boş listede açıklama, bağlantı hatasında yeniden deneme gösterilir. Okundu isteği başarısızsa hata mesajı gösterilir ve satır okunmuş gibi değiştirilmez.

## Modüller arası ilişkiler

Hikâye üretimi ve test tamamlama bildirim oluşturur. Profil ekranı bildirimlere bağlantı verir.

## Mimari ve kodlama kuralları

`NotificationsScreen` Dio üzerinden veri alır. JSON ayrıştırması hata durumunu ele alır. `ScreenFrame`, `LoadingPanel`, `ErrorPanel` ve `EmptyPanel` kullanılır.

## Test senaryoları ve kabul ölçütleri

1. Yeni hesapta boş durum görünür.
2. Hikâye üretildikten sonra bildirim listelenir.
3. Okundu işlemi sonrası satır ve yeniden yüklenen kayıt güncellenir.
4. Başka kullanıcıya ait kayıt değişmez.
5. Bozuk JSON varsayılan metinle gösterilir.

Bu senaryolar beklenen davranışı tanımlar. Çalıştırılmış doğrulamalar için [test planına](../08-test-plan.md) ve [PDD geliştirme kaydına](../11-pdd-execution-log.md) bakın.

## İlgili görev promptu

[Bildirim görev promptu](../prompts/08-notification.md) bu gereksinimleri geliştirme adımlarına bağlar. [API sözleşmesi](../06-api-contracts.md) ve [ekran envanteri](../04-screen-inventory.md) ortak ayrıntıları içerir.
