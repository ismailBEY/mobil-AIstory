# Mobil Ekran Envanteri ve Akışlar

En az 15 şartını aşmak için 21 ayrı rota uygulanmıştır. Ayrı görünümler gerçek navigasyon hedefidir; aynı sayfadaki sekme başlıkları ekran sayısına katılmaz.

| # | Rota | Erişim | Temel iş |
|---:|---|---|---|
| 1 | `/login` | Public | Giriş |
| 2 | `/register` | Public | Hesap oluşturma |
| 3 | `/dashboard` | Auth | Oturum özeti ve role göre hızlı eylemler |
| 4 | `/stories/generate` | `story:create` | Seviye/konu/dil formu |
| 5 | `/stories/generating` | `story:create` | Üretim/loading/iptal durumu |
| 6 | `/stories/:id/read` | Sahip veya herkese açık hikâye | Çift dilli okuyucu ve okuma konumu |
| 7 | `/stories/:id/quiz` | Story access | Anlama testi |
| 8 | `/stories/:id/result` | Owner/admin | Sonuç ve tekrar deneme |
| 9 | `/library` | learner/admin | Kişisel hikâye listesi |
| 10 | `/library/search` | learner/admin | Arama ve seviye filtresi |
| 11 | `/library/:id` | learner/admin | Hikâye ayrıntısı, sil/paylaş |
| 12 | `/explore` | Auth | Topluluk hikâyeleri akışı |
| 13 | `/explore/:id` | Auth | Paylaşılan hikâye, yorumlar; editor/admin moderasyonu |
| 14 | `/leaderboard` | `leaderboard:read` | XP sıralaması |
| 15 | `/profile` | Auth | Profil ve ilerleme özeti |
| 16 | `/profile/edit` | learner/admin | Profil düzenleme |
| 17 | `/settings` | learner/admin | Dil, seviye, bildirim ve tema tercihleri |
| 18 | `/notifications` | learner/admin | Bildirim listesi/okundu işaretleme |
| 19 | `/activity` | learner/admin | Okuma/test geçmişi raporu |
| 20 | `/admin/users` | `user:read` | Kullanıcı arama/listeleme |
| 21 | `/admin/users/:id/roles` | `role:assign` | Rol atama ve izin özeti |

## Navigasyon

- Auth dışı redirect ile tüm özel rotalar korunur.
- Alt menü: Ana Sayfa, Üret, Kitaplık, Keşfet, Profil.
- Admin araçları Profil > Yönetim menüsünden açılır; ayrıca backend `403` kontrolü zorunludur.
- Filtre ve scroll durumunun her detay rotasında korunması hedef davranıştır; tüm rotalarda cihaz testi yapılmış sayılmaz.

Mobil erişilebilirlik tablosunda yetkisiz viewer için yalnızca Ana Sayfa, Keşfet ve Profil gösterilir; üretim, kişisel kitaplık, quiz ve kişisel rapor rotaları learner/admin rolü ister. Editor topluluk yorumlarında moderasyon kontrolü görür.

## Responsive ve erişilebilirlik

- Dar ekranlar için tek sütun ve metin ölçekleme temel alınır. Geniş ekranlarda iki sütun davranışı ayrıca doğrulanmalıdır.
- Metin ölçekleme, kontrast, semantic label, 48dp dokunma hedefi ve klavye insets.
- Loading iskeleti, boş açıklaması/eylemi, hata + yeniden dene ve başarı geri bildirimi.

## Dışlanan akışlar

Kelime kartı, kelime eşleştirme/tekrar ekranı ve cümle yapısı/gramer kategorileri için rota veya menü öğesi açılmaz.
