# Hikâye öğrenme görev promptu

## Amaç ve kapsam

Hikâye üretimi, çift dilli okuma, anlama testi ve kitaplık akışlarını geliştir.

## Referanslar ve bağlam

docs/modules/story-learning.md, docs/modules/library.md, docs/modules/community-discovery.md, docs/03-database-design.md, docs/04-screen-inventory.md, docs/06-api-contracts.md, server/storyService.js

## Veri modelleri ve ilişkiler

stories kullanıcıya bağlıdır. story_translations, comprehension_questions ve question_options hikâyeyi temsil eder. quiz_attempts, quiz_answers, reading_progress, bookmarks ve xp_transactions kullanıcı etkinliklerini tutar.

## Ekranlar ve kullanıcı akışları

/stories/generate formu seviyeyi, konuyu ve dilleri alır. Üretim sonucu okuyucuya açılır. /stories/:id/quiz ve /stories/:id/result test akışını, /library kayıtları sunar.

## İş kuralları

Seviye A1–C1, konu 1–160 karakter olmalıdır. Kaynak ve hedef dil farklı seçilir. Puan ve XP sunucuda hesaplanır. Kelime kartı ve cümle yapısı kategorileri eklenmez.

## API ve veri iletişimi

POST /api/stories/generate level, topic, sourceLanguage, targetLanguage alır. GET /api/stories ve GET /api/stories/:id içerik sağlar. Sorular, test denemeleri, ilerleme ve yer imleri için docs/06-api-contracts.md uçlarını kullan.

## Roller ve erişim

Üretim story:create, test quiz:submit, ilerleme progress:manage:own ister. Özel hikâyeler sahibine, açık hikâyeler izinli okuyuculara sunulur.

## Doğrulama ve hata davranışı

Geçersiz konu ve dil çiftini formda göster. Üretim beklemesinde yükleniyor ve zaman aşımında yeniden deneme sun. Cevap anahtarını soru yanıtında gösterme.

## Modüller arası ilişkiler

Bildirim, raporlama ve ana sayfa üretim ve test sonuçlarını kullanır. Keşif paylaşılan hikâyeleri gösterir.

## Mimari ve kodlama kuralları

Flutter ekranlarını mevcut Dio ve Riverpod düzenine bağla. Üretim verisini sunucuda doğrula. Veritabanı işlemlerinde tutarlılığı koru.

## Test senaryoları

Geçerli konu → hikâye ve çeviri. Geçersiz seviye → 400. Test gönderimi → sunucuda puan. İlerleme kaydı → yeniden açılışta konum.

## Kabul ölçütleri

Okuyucu ve test sonuçları kayıtlarla eşleşir. Özel içerik erişimi sahiplik koşuluna uyar.

## Uygulama talimatı

İlgili kaynakları incele, görevi mevcut yapı içinde uygula, değişiklikleri gözden geçir ve ilgili doğrulamaları çalıştır. Sonuçları belgelere yansıt.

## İzlenebilirlik kaydı

Gereksinim, görev dosyası, değişen kod ve gerçekleşen doğrulamaları docs/07-pdd-traceability.md ve docs/11-pdd-execution-log.md ile ilişkilendir. Bekleyen işleri belirt.
