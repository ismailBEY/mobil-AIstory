# Dashboard Modülü

Öğrenciye kişisel karşılama, CEFR tercihi, XP/seri ve hikâye üretme, kitaplık, keşif, rapor ve lider tablosu kısayolları verir. Veri oturum kullanıcı nesnesinden alınır. Kişisel alanlar için `/api/user/stats` veya `/api/auth/me` kullanılır. Loading, tekrar deneme ve boş/başlangıç durumu ele alınır. Test: giriş sonrası doğru kullanıcı/seviye gösterimi, kısayolların hedef rotaya gitmesi ve backend hatasının uygulamayı çökertmemesi.

## AI görev prompt'u

Dashboard'ı kullanıcı oturumu ve gerçek API verisine bağla. Seviye, XP ve seri alanlarının kaynağını API yanıtıyla eşleştir; sabit/mock istatistik ekleme. Mobil alt menü hedeflerini koru, hata ve başlangıç durumunu test et.
