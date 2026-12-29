# Hikâye öğrenme modülü

## Amaç ve kapsam

Öğrencinin seviyesine ve konusuna göre çift dilli hikâye üretmesini, okumasını ve anlama testi çözmesini sağlar. Kişisel kitaplık işlemleri [kitaplık modülündedir](library.md). Kelime kartları ve cümle yapısı kategorileri kapsam dışıdır.

## Veri modelleri ve ilişkiler

`stories` kullanıcıya `user_id` ile bağlanır. `level`, `topic`, `source_language`, `target_language`, `source_text`, `translated_text`, `is_shared` alanlarını taşır. `story_translations` hikâyenin dil sürümlerini, `comprehension_questions` ve `question_options` soru ve seçenekleri tutar. `quiz_attempts` ve `quiz_answers` test sonuçlarını, `reading_progress` okuma konumunu, `bookmarks` yer imlerini, `xp_transactions` kazanımları saklar. Paylaşım ve yorumlar `story_shares`, `story_comments` ile ilişkilidir.

Alanların tam tanımları [veri modeli belgesinde](../03-database-design.md) bulunur.

## Ekranlar ve kullanıcı akışları

1. `/stories/generate` ekranında seviye, konu ve iki dil seçilir.
2. `/stories/generating` beklemeyi gösterir. Başarılı yanıtta `/stories/:id/read` açılır.
3. Okuyucu kaynak ve çeviriyi gösterir. Kullanıcı konumunu kaydeder veya testi açar.
4. `/stories/:id/quiz` her soru için bir seçenek alır. Gönderim sonrası `/stories/:id/result` sonucu gösterir.
5. Listeleme, arama, paylaşım ve silme için [kitaplık](library.md), paylaşılan hikâye ve yorumlar için [topluluk ve keşif](community-discovery.md) modülleri kullanılır.

## API ve veri iletişimi

`POST /api/stories/generate` `{level,topic,sourceLanguage,targetLanguage}` alır ve hikâyeyi döndürür. `GET /api/stories` kişisel listeyi, `GET /api/stories/:id` ayrıntıyı sağlar. `GET /api/stories/:id/questions` cevap anahtarı içermeyen soruları döndürür. `POST /api/stories/:id/quiz-attempts` `{answers:[{questionId,optionId}]}` alır. `GET/PUT /api/stories/:id/progress` konumu okur ve yazar. `PATCH /api/stories/:id/share` `{isShared}` alır. `DELETE /api/stories/:id` siler. Yer imleri `/api/user/bookmarks` uçlarını kullanır.

## İş kuralları ve erişim

Seviye A1, A2, B1, B2 veya C1 olmalıdır. Konu 1–160 karakterdir. Kaynak ve hedef dil farklı seçilir. Testte tüm sorular bir kez yanıtlanır. Puan ve XP sunucuda hesaplanır. Özel hikâye yalnızca sahibine gösterilir. Paylaşım hikâye sahibinin işlemidir.

## Doğrulama ve ekran durumları

Boş konu formda bildirilir. Üretimde yükleniyor ve yeniden deneme gösterilir. Geçersiz alanlar 400, erişilemeyen hikâye 404 döndürür. Kitaplık boşsa üretim kısayolu sunulur. Testte eksik yanıt gönderilmez. Ağ hataları kullanıcıya gösterilir.

## Modüller arası ilişkiler

Kimlik doğrulama kullanıcıyı sağlar. Bildirim ve raporlama üretim ve test olaylarını kullanır. Rol yönetimi paylaşım ve yorum işlemlerinin görünümünü etkiler.

## Mimari ve kodlama kuralları

`lib/src/screens/learning_screens.dart` ekranları Dio ve Riverpod ile çalışır. Üretim `server/storyService.js` üzerinden Gemini servisine gider. `server/server.js` veriyi doğrular ve kaydeder. API anahtarı yalnızca sunucu ortamında tutulur.

## Test senaryoları ve kabul ölçütleri

1. Geçerli konu ve seviyede hikâye ile çeviri döner.
2. Boş konu veya aynı dil çifti reddedilir.
3. Okuma konumu kaydedilip yeniden yüklenir.
4. Eksik veya tekrarlı test yanıtı 400 döndürür.
5. Geçerli test sunucuda puanlanır ve sonuç gösterilir.
6. Paylaşılan hikâye keşifte görünür. Başka kullanıcının özel hikâyesi açılmaz.

Bu senaryolar beklenen davranışı tanımlar. Çalıştırılmış doğrulamalar için [test planına](../08-test-plan.md) ve [PDD geliştirme kaydına](../11-pdd-execution-log.md) bakın.

## İlgili görev promptu

[Hikâye öğrenme görev promptu](../prompts/07-story-learning-module.md) bu gereksinimleri geliştirme adımlarına bağlar. [API sözleşmesi](../06-api-contracts.md) ve [ekran envanteri](../04-screen-inventory.md) ortak ayrıntıları içerir.
