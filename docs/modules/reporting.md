# Raporlama modülü

## Amaç ve kapsam

Kullanıcıya haftalık hikâye ve test sayılarını, toplam XP, günlük seri ve son test sonuçlarını gösterir.

## Veri modelleri ve ilişkiler

`stories.user_id` ve `created_at` haftalık hikâye sayısını sağlar. `quiz_attempts` içindeki `user_id`, `story_id`, `score`, `total_questions`, `completed_at` test geçmişini oluşturur. `users` içindeki `xp`, `level`, `streak` özet için kullanılır.

Alanların tam tanımları [veri modeli belgesinde](../03-database-design.md) bulunur.

## Ekranlar ve kullanıcı akışları

1. `/activity` ana sayfa veya profilden açılır.
2. Haftalık özet ve toplam ilerleme kartı gösterilir.
3. Son testlerde konu, tamamlanma tarihi ve doğru/toplam sayısı gösterilir.
4. Ekran yeniden açıldığında güncel veriler alınır.

## API ve veri iletişimi

`GET /api/user/report` `storiesThisWeek`, `quizzesThisWeek`, `xp`, `streak`, `level` alanlarını döndürür. `GET /api/user/quiz-attempts` deneme dizisini döndürür.

## İş kuralları ve erişim

Haftalık sayılar kullanıcının son yedi günlük hikâye ve tamamlanan test kayıtlarına dayanır. Rapor kullanıcının oturum kimliğini kullanır. Kelime kartı ve cümle yapısı ölçümleri kapsam dışıdır.

## Doğrulama ve ekran durumları

İstekler sürerken bekleme gösterilir. İstek başarısızsa yeniden deneme sunulur. Deneme yoksa özet sıfır değerleriyle ve geçmiş boş olarak gösterilir.

## Modüller arası ilişkiler

Hikâye öğrenme modülü test denemelerini ve XP kayıtlarını oluşturur. Ana sayfa ve profil rapora bağlantı verir.

## Mimari ve kodlama kuralları

`ActivityReportScreen` iki API yanıtını birlikte yükler. Tarih gösteriminde `prettyDate` kullanılır. Kullanıcıya ait değerler sunucudan alınır.

## Test senaryoları ve kabul ölçütleri

1. Yeni hesapta haftalık sayılar sıfırdır.
2. Hikâye oluşturulunca haftalık hikâye sayısı artar.
3. Test tamamlanınca test sayısı ve geçmiş güncellenir.
4. Başka kullanıcının denemesi rapora girmez.
5. İstek hatasında yeniden deneme sunulur.

Bu senaryolar beklenen davranışı tanımlar. Çalıştırılmış doğrulamalar için [test planına](../08-test-plan.md) ve [PDD geliştirme kaydına](../11-pdd-execution-log.md) bakın.

## İlgili görev promptu

[Raporlama görev promptu](../prompts/09-reporting.md) bu gereksinimleri geliştirme adımlarına bağlar. [API sözleşmesi](../06-api-contracts.md) ve [ekran envanteri](../04-screen-inventory.md) ortak ayrıntıları içerir.
