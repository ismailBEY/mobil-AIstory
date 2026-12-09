# Test Planı

## Backend unit/integration

- Register valid/invalid; username ve e-posta benzersizliği; password hash doğrulaması
- Login valid/invalid; JWT süresi/bozuk token; `/auth/me`
- Learner kendi kaynağında CRUD yapar; başka kullanıcı kaynağına erişemez
- Viewer create/update/delete denemelerinde 403 alır
- Editor moderasyon izni vardır, rol atayamaz
- Admin kullanıcı ve rol yönetimini yapar; rol kaldırılınca eski token yetki vermez
- Migration temiz DB'ye ve mevcut 5 tabloluk DB'ye veri kaybetmeden uygulanır
- Story translation, soru/seçenek, quiz attempt/answer, XP transaction tutarlılığı
- API validation, pagination, 404/409/422 ve rate limit

Çalıştırılan backend entegrasyon testi geçici SQLite veritabanıyla eski düz metin parolalı hesaptan giriş/migration, learner kayıt ve rolü, viewer yetki reddi, admin rol atama ve kendi yetkisini düşürme engeli, ayarların kalıcılığı ve kelime alanı içermeyen öğrenme raporunu doğrular.

## Flutter unit/widget

- Model JSON decode, repository URL ve hata eşleme
- Login/register validasyon ve loading/error state
- Her 21 rotada erişim/redirect ve rol görünürlüğü
- Loading, empty, error/retry, başarı durumları
- Story reader, quiz puanı ve progress restore
- Küçük ekran, büyük metin, klavye açılışı ve erişilebilir label

Şu an otomatik Flutter widget testi register ekranındaki zorunlu alan ve format validasyonlarını kapsar. Diğer rota/widget senaryoları bu planda kalmıştır.

## Uçtan uca demo

1. Yeni learner hesabı aç ve giriş yap.
2. A2 hikâye üret, okuma ekranında aç, kaldığı yeri kaydet.
3. Quiz tamamla, sonuç/XP/rapor güncellensin.
4. Hikâyeyi kütüphaneye ekle, paylaş, explore'da görüntüle ve yorum yap.
5. Çıkış ve tekrar giriş sonrası oturum/ilerleme beklenen şekilde geri gelsin.
6. Viewer/editor/admin izin senaryolarını backend'de doğrula.

## Tamamlanma kapısı

`dart analyze`, Flutter unit/widget testleri, backend testleri, Android debug build ve staging API smoke testleri yeşil olmalı. Gerçek uzak HTTPS deploy olmadan “online dağıtım tamamlandı” denmez.

## Gerçekleşen doğrulamalar (2026-12-09)

- `dart analyze`: temiz.
- `flutter test`: 1 kayıt ekranı widget testi geçti.
- `node --check` ve `npm test`: geçici SQLite üzerinde legacy parola migration'ı, auth, dört rol, rol izinleri, hesap ayarları, rapor, quiz cevabı/puanı/XP, ilerleme, yer imi, paylaşım, yorum moderasyonu ve sahiplik denetimleri geçti.
- `flutter build apk --debug`: APK oluşturuldu.
- `adb devices`: şu anda bağlı emulator/cihaz yok; son APK için canlı cihaz kabul testi bu oturumda çalıştırılmadı.
- Staging API smoke, bulut HTTPS deploy, GitHub Actions run ve iOS build: henüz çalıştırılmadı; bunlar host/cihaz/GitHub hesabı veya secrets gerektirir.
