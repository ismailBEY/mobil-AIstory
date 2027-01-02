# Topluluk ve keşif modülü

## Amaç ve kapsam

Paylaşılan hikâyeleri, yorumları, yorum gizleme işlemini ve XP lider tablosunu oluştur. Kişisel hikâye paylaşımı kitaplık modülünde yapılır.

## Referanslar ve bağlam

Ortak sözleşmeler için [API örnekleri](../16-api-examples.md), [ekran sözleşmeleri](../17-screen-contracts.md), [durum sözleşmeleri](../18-state-contracts.md) ve [üretim sırası](../19-production-sequence.md) belgelerini kullan. Göreve ait rota, veri ve durum ayrıntılarını bu belgedeki kapsamla sınırla.

Ortak veri modeli docs/03-database-design.md, ekran envanteri docs/04-screen-inventory.md ve API sözleşmesi docs/06-api-contracts.md içindedir. İlgili görev promptunu, docs/10-ui-ux-guidelines.md ve docs/15-coding-standards.md belgelerini kullan. Bağımsız üretimde docs/13-independent-reproduction.md kurallarını uygula.

## Veri modelleri ve ilişkiler

stories is_shared ile görünürlüğü taşır. story_comments tablosu id,story_id,user_id,body,status,created_at tutar. GET comments yalnız visible kayıtları `id,story_id,user_id,body,created_at,username` alanlarıyla döndürür; status alanı response'ta yoktur. Lider tablosu username, XP unvanı rank:String ve xp alanlarını taşır; ekrandaki sıra indeks + 1'dir.

## Ekranlar ve kullanıcı akışları

/explore başlığı Keşfet, sağ üstte lider kupası ikonu olsun. Kartta tek satır konu, iki satır kaynak önizleme, seviye · yazar ve sağ ok göster. /explore/:id kaynak metin, ayırıcı, çeviri, Yorumlar başlığı ve avatar/ad/metin satırlarını gösterir. İzinli kullanıcıya Yorum yaz alanı ve Yorum ekle düğmesi sun. /leaderboard sıra avatarı, kullanıcı adı, rank ve XP gösterir.

Ortak görünüm için Material 3, #F7F7F2 arka plan ve #236B4A vurgu kullan. ScreenFrame başlığı ve gövdeyi düzenler. Ağ çağrısında yükleniyor, boş, hata ve başarı durumlarını ayrı göster. Metinleri kaydırılabilir tut, ikon düğmelerine açıklama ekle.

### Keşif ve yorum ayrıntıları
- Keşif kartında topic, iki satır source_text, level ve username göster. Kartı seçince /explore/:id aç. Sağ üst kupa düğmesi /leaderboard rotasına gider.
- Ayrıntıda kaynak metin, ayırıcı, çeviri ve Yorumlar başlığı sıralanır. Her yorumda avatar, username ve body yer alır.
- Yorum yaz alanı 2000 karakterle sınırlıdır. Boş metni gönderme. Gönderilirken Gönderiliyor… göster. Başarıda alanı temizleyip yorumları yeniden yükle.

### Ekran sözleşmesi
- Keşfet başlığının sağında kupa ikonu bulunur. Kartta konu, iki satır kaynak önizlemesi, seviye ve yazar adı gösterilir.
- Topluluk ayrıntısında kaynak metin, ayırıcı, çeviri ve Yorumlar bölümü yer alır. Yorumda kişi avatarı, kullanıcı adı ve metin bulunur.
- Yorum yaz alanı ve Yorum ekle düğmesi izinli kullanıcıya gösterilir. Gönderim başarılı olunca alanı temizle, listeyi yeniden yükle. Hata halinde taslağı koru.
- Lider tablosu en çok 10 kullanıcıyı XP azalan sırada gösterir. Satırda sıra numarası, username, rank ve XP bulunur. Sıra adları XP eşiklerine göre Acemi 0, Gezgin 100, Bilge 500, Üstat 1500, Efsane 3000 olur.
### Moderasyon örneği
Editor veya admin için Yorumu gizle ikonu göster. Başarıdan sonra yorumları yenile ve Yorum gizlendi. mesajını göster. Viewer için yorum yazma alanı görünmez.

## İş kuralları

Yalnızca paylaşılmış hikâyeleri listele. Yorum trim sonrası 1–2000 karakter olmalı. Başarılı gönderimde alanı temizle, yorumları yeniden yükle ve Yorum eklendi. bildirimi göster. editor/admin yorum satırında gizleme ikonu görür; başarıda liste yenilenir. Lider tablosunda sunucunun XP sıralamasını koru.

## API ve veri iletişimi

GET /api/stories/explore açık hikâyeleri döndürür. GET /api/stories/:id/comments görünür yorumları, POST aynı yol {body:"Güzel hikâye"} alır. PATCH /api/comments/:id/moderation {status:"hidden"} gönderir. GET /api/leaderboard sıralı kullanıcı dizisi döndürür.

### Moderasyon ve sıralama
- editor/admin için yorum satırında Yorumu gizle simgesi göster. PATCH /api/comments/31/moderation gövdesi {"status":"hidden"} olsun. Başarıdan sonra görünür yorumları yeniden al.
- Lider tablosunda sıra numarası liste indeksinden başlar. username, rank ve xp alanlarını göster. Boş durumda Sıralama hazır değil açıklaması yer alır.
- Paylaşım kapatılınca hikâye keşif listesinden kalkmalıdır. viewer yorum alanını görmez.

## Roller ve erişim

Tüm oturum rollerinde keşif ve lider tablosu bulunur. learner/admin yorum yazabilir; editor/admin moderasyon görür. viewer yorum yazma alanı görmez.

## Doğrulama ve hata davranışı

Keşif boşsa Henüz paylaşılan hikâye yok açıklaması göster. Yorum yoksa Henüz yorum yok. yaz. Gönderimde Gönderiliyor… göster ve düğmeyi kilitle. Hata olursa taslağı koru. Lider tablosu boşsa Sıralama hazır değil göster. Liste hatasında Tekrar dene sun.

## Modüller arası ilişkiler

Kitaplık paylaşım durumunu değiştirir. Hikâye öğrenme içerik ve XP verisi sağlar. Rol yönetimi moderasyon görünürlüğünü etkiler.

## Mimari ve kodlama kuralları

ExploreScreen, CommunityStoryScreen ve LeaderboardScreen learning_screens.dart içinde Dio ve GoRouter kullanır. Keşifte RefreshIndicator kullan. Detay extra yoksa hikâyeyi id ile yükle; yorum controller nesnesini dispose et.

## Test senaryoları

Paylaşılmış hikâye → keşifte kart. Özel hikâye → keşifte yok. Geçerli yorum → listede görünür. Boş yorum → gönderilmez. Editor gizler → görünür listeden kalkar. viewer → yorum alanı yok. Lider tablosu → XP sırası.

## Kabul ölçütleri

Keşif, yorum, moderasyon ve sıralama tanımlanan görünümü izler; başarısız gönderimde metin korunur; boş ve hata durumları anlaşılırdır.

## Uygulama talimatı

Bu modül için eşleşen görev promptunu uygula. Kapsam dışı ekran veya veri modeli ekleme. Önce mevcut davranışı tanımla, ardından uygulanacak değişiklikleri ve doğrulamayı sırala.

## Yeniden üretim doğrulaması

Bu modülün ekran, veri ve işlem kabul koşulları [görev 13](../prompts/13-community-discovery.md) içindeki “Yeniden üretim için ayrıntılı kabul koşulları” bölümündedir. Uygulamadan sonra her eylemin sonucunu yeniden yükleyerek doğrula. Yalnızca ekranın açılmasını başarı sayma. Görsel referans yoksa eşleşmeyi doğrulanmadı olarak kaydet.

## Bağımsız üretim

Ortak görünüm, kaynak sınırı ve doğrulama kuralları için [bağımsız üretim sözleşmesini](../13-independent-reproduction.md) uygula. Eşleşen görev promptundaki kabul koşullarını modülün davranışlarıyla birlikte kullan.

## Modüle özgü uygulama sözleşmesi

Bu modülün görevi [görev promptu](../prompts/13-community-discovery.md) ile yürütülür. [Kod standardı](../15-coding-standards.md) ve [UI/UX kuralları](../10-ui-ux-guidelines.md) ortaktır.

**Sorumluluk:** ExploreScreen, CommunityStoryScreen ve LeaderboardScreen learning_screens.dart içinde.
**Yöntemler:** loadExplore, loadComments, submitComment, moderateComment, loadLeaderboard. Doğrudan ayrıntıda id ile yükle.
**Görünüm:** Keşfet başlığında kupa düğmesi, kartta konu, iki satır kaynak, seviye ve yazar. Ayrıntıda kaynak, ayırıcı, çeviri, Yorumlar ve yorum satırları. Lider tablosu sıra, ad ve XP gösterir.
**Veri:** GET /stories/explore, GET/POST /stories/:id/comments, PATCH /comments/:id/moderation {status:hidden}, GET /leaderboard.
**Kabul:** learner/admin 1–2000 karakter yorum gönderir. Başarıda taslağı temizle, hata halinde koru. editor/admin gizleme sonrası listeyi yeniler. viewer yorum alanı görmez.

## İzlenebilirlik kaydı

### Yeniden üretim için davranış sözleşmesi

Ayrıntıda hikâyeden sonra yorum listesini yükle. Yorum gönderimi başarılıysa taslağı temizle ve listeyi yenile. Hata halinde taslağı koru. Editor/admin gizleme eylemi görür. Viewer yorum alanı görmez. Lider tablosunda sunucu sırasını koru.

Görev 13 / Topluluk ve keşif. Gereksinimi, kullanılan promptu, değişen dosyaları ve gerçekten çalıştırılan kontrolleri docs/07-pdd-traceability.md ile docs/11-pdd-execution-log.md içinde ilişkilendir. Planlanan senaryoları geçmiş test sonucu gibi kaydetme.

[Görev promptu](../prompts/13-community-discovery.md) · [Ekran envanteri](../04-screen-inventory.md) · [API sözleşmesi](../06-api-contracts.md)
