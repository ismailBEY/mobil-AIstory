# Bildirim Modülü

`notifications` tablosu, kullanıcıya ait tip, JSON payload, okuma tarihi ve oluşturulma tarihini saklar. `/notifications` ekranı listeleme ve okundu işaretleme sağlar. API: `GET /api/user/notifications` ve `PATCH /api/user/notifications/:id/read`; iki işlemde de `notification:read:own` kontrolü ve `user_id` filtresi zorunludur. Test: boş liste, dolu liste, okundu işareti, başka kullanıcının bildiriminin değiştirilmemesi.

## AI görev prompt'u

Bildirim ekranını yalnızca oturum açan kullanıcının API kayıtlarıyla doldur. Listeyi yenile, empty/error/loading durumlarını göster ve okundu PATCH işlemini doğrula. Push provider ayarlanmamışsa push gönderimi varmış gibi davranma.
