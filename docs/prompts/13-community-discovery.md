# Topluluk ve keşif görev promptu

## Amaç ve kapsam

Paylaşılan hikâyeleri, yorumları, yorum gizleme işlemini ve XP lider tablosunu oluştur. Kişisel hikâye paylaşımı kitaplık modülünde yapılır.

## Referanslar ve bağlam

docs/modules/community-discovery.md, docs/06-api-contracts.md. Başlamadan önce belirtilen kaynakları oku. İlgili ortak sözleşmeler docs/03-database-design.md, docs/04-screen-inventory.md ve docs/06-api-contracts.md içindedir.

Bağımsız üretimde docs/13-independent-reproduction.md sözleşmesini uygula. Özgün kodu kaynak olarak okuma.

Kod standardı docs/15-coding-standards.md, görünüm docs/10-ui-ux-guidelines.md içindedir.

## Veri modelleri ve ilişkiler

stories is_shared ile görünürlüğü taşır. story_comments id,story_id,user_id,body,status,created_at; yanıt username alanını içerir. Lider tablosu username,rank,xp alanlarını kullanır. Yorum durumu visible veya hidden olabilir.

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

1. Bu dosyayı ve belirtilen kaynakları oku. Mevcut uygulama ile tanımı karşılaştır, belirsizliği kaydet.
2. Yalnızca bu görevin kapsamını uygula. Ekran metinlerini, alan adlarını, rota ve yanıt biçimlerini koru.
3. Olumlu, boş ve hata senaryolarını doğrula. Çalıştırılmayan kontrolleri açıkça belirt.
4. İlgili modül ve izlenebilirlik belgelerini güncelle. Kapsam dışı işleri ayrı kaydet.

## Yeniden üretim için ayrıntılı kabul koşulları

- Keşifte arama ve filtre değişince görünen listeyi yenile. Ayrıntı doğrudan açıldığında hikâyeyi kimlikle yükle. Boş sonuç ve bağlantı hatasını ayır.
- Yorum gönderiminde boş metni engelle. Başarıdan sonra yorum listesini yeniden yükle. Başarısızlıkta yazılan metni koru. Viewer için gönderme kontrolü gösterme.
- Editörün moderasyon işlemini mevcut API sözleşmesine göre uygula. Başarılı işlemden sonra listeyi yenile. Kabulde yorum gönderme ve moderasyonu ayrı kullanıcı rolleriyle doğrula.

## Bağımsız üretim için kabul sözleşmesi

### Topluluk işlem kabulü
- /explore GET /stories/explore yanıtındaki paylaşılan kayıtları gösterir. Kartta konu, iki satır kaynak, seviye ve yazar bulunur. /explore/:id doğrudan açılırsa hikâye ve yorumları kimlikle yükle.
- Yorum alanı learner/admin için 1–2000 karakterdir. Başarıda taslağı temizle ve yorumları yeniden yükle. Hata halinde taslağı koru. viewer/editor için yorum alanını gösterme.
- editor/admin görünür yorumda gizleme işlemi görür. PATCH moderation {status:"hidden"} sonrası listeyi yenile. Başarısızlıkta eski satırı koru. Lider tablosunda sunucunun rank,username,xp değerlerini sırayla göster.
- Kabulde ayrı test hesaplarıyla paylaşılmış hikâye, yorum oluşturma ve moderasyonu doğrula. Ekranın açılması işlemin tamamlandığını göstermez.

## Modüle özgü uygulama sözleşmesi

[Ortak kod standardı](../15-coding-standards.md) ve [UI/UX kuralları](../10-ui-ux-guidelines.md) uygulanır. Aşağıdaki yöntem adları yeni kod için önerilir. Eşdeğer mevcut yöntemleri koru.

**Sorumluluk:** ExploreScreen, CommunityStoryScreen ve LeaderboardScreen learning_screens.dart içinde.
**Yöntemler:** loadExplore, loadComments, submitComment, moderateComment, loadLeaderboard. Doğrudan ayrıntıda id ile yükle.
**Görünüm:** Keşfet başlığında kupa düğmesi, kartta konu, iki satır kaynak, seviye ve yazar. Ayrıntıda kaynak, ayırıcı, çeviri, Yorumlar ve yorum satırları. Lider tablosu sıra, ad ve XP gösterir.
**Veri:** GET /stories/explore, GET/POST /stories/:id/comments, PATCH /comments/:id/moderation {status:hidden}, GET /leaderboard.
**Kabul:** learner/admin 1–2000 karakter yorum gönderir. Başarıda taslağı temizle, hata halinde koru. editor/admin gizleme sonrası listeyi yeniler. viewer yorum alanı görmez.

## İzlenebilirlik kaydı

### Yeni üretim denemesinden çıkarılan kabul ayrıntıları

Yorum alanı yalnızca learner/admin için açılır. Göndermeden önce trim ve 1–2000 sınırını doğrula. Başarıda alanı temizle ve yorumları yenile, hata halinde metni koru. Moderasyon başarılı olunca listeyi yenile. Lider satırında sıra, ad, rank ve XP göster.

### Uygulama ve kabul sözleşmesi

/explore kartında konu, iki satır kaynak, seviye ve yazar göster. Kart /explore/:id açar. Ayrıntıda kaynak, ayırıcı, çeviri, Yorumlar sırasını koru. GET comments ile listeyi yükle. learner/admin için 1–2000 karakterlik yorum alanı ve gönder düğmesi göster. POST başarılı olursa alanı temizle ve listeyi yenile. Hata halinde taslağı koru. editor/admin için gizleme eyleminde PATCH moderation gönder. /leaderboard en çok 10 satırı sunucu sırasıyla gösterir.

### Yeniden üretim için uygulama ve kabul ayrıntıları

Keşif kartı seçilince /explore/:id aç ve yorumları GET /stories/:id/comments ile yükle. Kaynak ve çeviriden sonra Yorumlar başlığı gelir. Yorum taslağı hata halinde korunur. Başarıda taslağı temizle ve yorumları yenile. editor/admin gizleme işleminde PATCH /comments/:id/moderation gönder. Lider tablosu XP sırasını korur. Kabulde viewer için yazma alanının bulunmadığını kontrol et.

Görev 13 / Topluluk ve keşif. Gereksinimi, kullanılan promptu, değişen dosyaları ve gerçekten çalıştırılan kontrolleri docs/07-pdd-traceability.md ile docs/11-pdd-execution-log.md içinde ilişkilendir. Planlanan senaryoları geçmiş test sonucu gibi kaydetme.
