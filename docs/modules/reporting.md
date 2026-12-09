# Raporlama Modülü

`/activity` ekranı haftalık hikâye sayısı, tamamlanmış test sayısı, XP, seri ve son quiz denemelerini gösterir. Kaynak API uçları `GET /api/user/report` ve `GET /api/user/quiz-attempts`; `report:read:own` izni her sorguda kullanıcı kimliği filtresiyle kontrol edilir. Rapor kelime kartı/kelime tekrarı verisi içermez. Test: boş rapor, tamamlanan test sonrası sayının artması ve kullanıcılar arası veri ayrımı.

## AI görev prompt'u

Rapor ekranını backend'in haftalık story/quiz metriklerine bağla. Başka kullanıcının metriklerini istemciden parametreyle seçmeye izin verme; loading/error/empty ve tarih gösterimini test et. Kelime istatistiği veya grammar kategorisi ekleme.
