# Hikâye Öğrenme Modülü

## Akış ve veriler

Seviye/konu/dil formu AI üretim API'sini çağırır. Sunucu `stories`, `story_translations`, `comprehension_questions`, `question_options`, `quiz_attempts`, `quiz_answers`, `reading_progress` ve `xp_transactions` tablolarını kullanır. Okuyucu yalnızca erişilebilir kaynak/çeviri metnini ve ilerleme konumunu işler. Soru yanıt anahtarı istemciye verilmez; sunucu doğru cevabı hesaplar.

## Uçlar

`POST /api/stories/generate`, `GET /api/stories`, `GET/PATCH/DELETE /api/stories/:id`, `GET /api/stories/:id/questions`, `POST /api/stories/:id/quiz-attempts`, `GET/PUT /api/stories/:id/progress`.

## AI görev prompt'u

CEFR seviyesine uygun 100–150 kelimelik hikâye, çeviri ve üç çoktan seçmeli anlama sorusu üret. JSON dışında metin döndürme. Vocabulary/flashcard listesi ve grammar note/structure kategorisi üretme. Soruların doğru yanıtlarını yalnızca backend'de sakla ve mobil sorular endpoint'inde asla gönderme. Dil tutarlılığı, valid JSON ve 3 soru/4 seçenek testini ekle.
