# Kitaplık modülü

## Amaç ve kapsam

Kişisel hikâyeleri listele, konu ve seviye ile ara, ayrıntı aç, paylaşımı değiştir ve sil. Okuyucu ve üretim ayrı hikâye öğrenme modülünde kalır.

## Referanslar ve bağlam

Ortak sözleşmeler için [API örnekleri](../16-api-examples.md), [ekran sözleşmeleri](../17-screen-contracts.md), [durum sözleşmeleri](../18-state-contracts.md) ve [üretim sırası](../19-production-sequence.md) belgelerini kullan. Göreve ait rota, veri ve durum ayrıntılarını bu belgedeki kapsamla sınırla.

Ortak veri modeli docs/03-database-design.md, ekran envanteri docs/04-screen-inventory.md ve API sözleşmesi docs/06-api-contracts.md içindedir. İlgili görev promptunu, docs/10-ui-ux-guidelines.md ve docs/15-coding-standards.md belgelerini kullan. Bağımsız üretimde docs/13-independent-reproduction.md kurallarını uygula.

## Veri modelleri ve ilişkiler

stories id,user_id,topic,level,source_text,translated_text,is_shared,created_at alanlarını taşır. `is_shared` SQLite'ta 0/1, Postgres'te boolean'dır; API katmanı istemciye tutarlı boolean değeri döndürür. bookmarks kullanıcı-hikâye ilişkisi, story_shares paylaşım geçmişidir. Liste için başlık topic, iki satır kaynak önizleme, seviye ve tarih kullanılır. Üretim ortamında liste Render API üzerinden Supabase Postgres'ten gelir; Flutter veritabanına doğrudan bağlanmaz.

## Ekranlar ve kullanıcı akışları

/library kişisel listeyi kartlarda gösterir; üstten aramaya /library/search ile geç. Arama ekranında Konuya göre ara alanı, Seviye filtresi Tümü,A1,A2,B1,B2,C1 ve kaydırılabilir sonuçlar yer alır. /library/:id ayrıntıda başlık, seviye · tarih, dört satır önizleme, Hikâyeyi oku, Toplulukla paylaş/Paylaşımı durdur ve Hikâyeyi sil kontrollerini sıralar.

Ortak görünüm için Material 3, #F7F7F2 arka plan ve #236B4A vurgu kullan. ScreenFrame başlığı ve gövdeyi düzenler. Ağ çağrısında yükleniyor, boş, hata ve başarı durumlarını ayrı göster. Metinleri kaydırılabilir tut, ikon düğmelerine açıklama ekle.

### Kart ve ayrıntı örneği
- topic=Lost cat, level=A2 ve created_at tarihi olan kayıt kartında Lost cat başlığı, source_text alanından iki satır ve A2 · tarih görünür. Başlık ve önizleme uzunsa üç nokta kullan.
- Ayrıntıda structured_content.title varsa onu, yoksa topic değerini başlık yap. Kaynak metinden en çok dört satır göster.
- Paylaşım açıkken Paylaşımı durdur, kapalıyken Toplulukla paylaş göster. İstek başarısızsa etiket değişmesin. Başarıda uygun SnackBar göster.

### Ekran sözleşmesi
- Kitaplık ekranında arama eylemi ve kaydırılabilir hikâye kartları bulunur. Kartta konu tek satır, kaynak metin iki satır, seviye ve tarih alt satırda görünür.
- Arama ekranında arama alanı ve seviye seçimi listenin üstündedir. Metin değişince eşleşmeleri yerelde yeniden hesapla. Tümü seçeneği seviye kısıtını kaldırır.
- Ayrıntıda başlık, seviye ve tarih, dört satırlık önizleme, Hikâyeyi oku, Toplulukla paylaş ve Hikâyeyi sil sıralanır.
- Paylaşım açıkken Paylaşımı durdur göster. Silme onayında Vazgeç ve Sil seçenekleri bulunur. Vazgeç ağ isteği başlatmaz.
### Örnek durum
A2 ve cat araması, topic alanında cat geçen A2 kayıtlarını gösterir. Paylaşma başarılıysa paylaşım düğmesi değişir. Silme başarılıysa /library açılır.

## İş kuralları

Arama yüklü listede büyük/küçük harfe duyarsız konu eşleşmesi yapar; seviye ve metin birlikte uygulanır. Okuma /stories/:id/read rotasını açar. Silmeden önce Hikâye silinsin mi? ve Bu işlem geri alınamaz. onayı al, Vazgeç/Sil düğmeleri göster. Başarılı silmede /library aç. Paylaşım yanıtı başarılıysa yerel is_shared değerini değiştir.

## API ve veri iletişimi

GET /api/stories kişisel dizi, GET /api/stories/:id ayrıntı döndürür. PATCH /api/stories/:id/share {isShared:true} veya false alır. DELETE /api/stories/:id siler. GET/POST /api/user/bookmarks, POST {storyId:12}; DELETE /api/user/bookmarks/:storyId yer imini kaldırır.

### Silme ve arama
- Arama kutusuna cat yazılıp A2 seçildiğinde yalnızca iki koşulu sağlayan kayıtları göster. Tümü seçilirse seviye koşulunu kaldır.
- Sil onayında Vazgeç hiçbir istek göndermesin. Sil seçilince DELETE gönder ve başarıda /library aç.
- Boş kitaplıkta Hikâye oluştur düğmesi /stories/generate rotasına gider. Arama sonucu boşsa filtreyi değiştirme açıklaması göster.

## Roller ve erişim

learner/admin kişisel kitaplığı görür. Paylaşma ve silme hikâye sahibiyle sınırlıdır. Başka kullanıcının özel hikâyesi açılmaz. Yer imi ekleme okuyucu ekranından yapılır.

## Doğrulama ve hata davranışı

Boş kitaplıkta hikâye oluştur bağlantısı sun. Arama sonucu yoksa Eşleşen hikâye yok ve Arama veya seviye filtresini değiştir. göster. Yükleme ve tekrar deneme sun. Paylaşım/silme başarısızsa mevcut görünümü koru ve mesaj göster.

## Modüller arası ilişkiler

Hikâye öğrenme üretim ve okuyucuyu sağlar. Paylaşım durumu Keşfet akışını etkiler. Oturum kişisel listeyi belirler.

## Mimari ve kodlama kuralları

LibraryScreen, LibrarySearchScreen, StoryDetailScreen learning_screens.dart içinde yer alır. Liste için RefreshIndicator, kart için ortak hikâye satırı kullan. extra haritası yoksa id ile GET yap. Tarih prettyDate ile biçimlenir.

## Test senaryoları

Yeni hesap → boş liste. cat ve A2 filtresi → iki koşula uyan kayıtlar. Paylaş → buton etiketi değişir. Silmede Vazgeç → kayıt kalır, Sil → listeye dönülür. Özel hikâye id → erişim yok.

## Kabul ölçütleri

Liste, arama ve ayrıntı aynı kayıtları gösterir; paylaşım ve silme yalnızca başarılı yanıttan sonra görünümü değiştirir.

## Uygulama talimatı

Bu modül için eşleşen görev promptunu uygula. Kapsam dışı ekran veya veri modeli ekleme. Önce mevcut davranışı tanımla, ardından uygulanacak değişiklikleri ve doğrulamayı sırala.

## Yeniden üretim doğrulaması

Bu modülün ekran, veri ve işlem kabul koşulları [görev 12](../prompts/12-library.md) içindeki “Yeniden üretim için ayrıntılı kabul koşulları” bölümündedir. Uygulamadan sonra her eylemin sonucunu yeniden yükleyerek doğrula. Yalnızca ekranın açılmasını başarı sayma. Görsel referans yoksa eşleşmeyi doğrulanmadı olarak kaydet.

## Bağımsız üretim

Ortak görünüm, kaynak sınırı ve doğrulama kuralları için [bağımsız üretim sözleşmesini](../13-independent-reproduction.md) uygula. Eşleşen görev promptundaki kabul koşullarını modülün davranışlarıyla birlikte kullan.

## Modüle özgü uygulama sözleşmesi

Bu modülün görevi [görev promptu](../prompts/12-library.md) ile yürütülür. [Kod standardı](../15-coding-standards.md) ve [UI/UX kuralları](../10-ui-ux-guidelines.md) ortaktır.

**Sorumluluk:** LibraryScreen, LibrarySearchScreen, StoryDetailScreen learning_screens.dart içinde. Liste ve ayrıntı aynı kaydı gösterir.
**Yöntemler:** loadStories, applyStoryFilters, loadStory, shareStory, deleteStory. Filtre ekranında metin ve seviye değişince görünür listeyi yeniden hesapla.
**Görünüm:** Kartta tek satır konu, iki satır kaynak, seviye ve tarih. Ayrıntıda başlık, dört satır önizleme, Hikâyeyi oku, paylaşım ve silme düğmeleri.
**Veri:** GET /stories, GET /stories/:id, PATCH /stories/:id/share {isShared:boolean}, DELETE /stories/:id.
**Kabul:** cat + A2 yalnız eşleşenleri gösterir. Boş liste ve eşleşmeme ayrıdır. Vazgeç silme isteği göndermez. Başarılı işlemden sonra listeyi yenile.

## İzlenebilirlik kaydı

### Yeniden üretim için davranış sözleşmesi

Arama metni ve seviye filtresini birlikte uygula. Liste boşluğu ile filtre sonucu boşluğunu ayır. Silme onayında Vazgeç istek göndermez. Paylaşım görünümünü yalnızca başarılı yanıt sonrası değiştir.

Görev 12 / Kitaplık. Gereksinimi, kullanılan promptu, değişen dosyaları ve gerçekten çalıştırılan kontrolleri docs/07-pdd-traceability.md ile docs/11-pdd-execution-log.md içinde ilişkilendir. Planlanan senaryoları geçmiş test sonucu gibi kaydetme.

[Görev promptu](../prompts/12-library.md) · [Ekran envanteri](../04-screen-inventory.md) · [API sözleşmesi](../06-api-contracts.md)
