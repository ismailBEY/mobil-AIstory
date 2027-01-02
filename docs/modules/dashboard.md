# Ana sayfa modülü

## Amaç ve kapsam

Oturum sahibine kişiselleştirilmiş başlangıç ekranı ve ana özelliklere kısa yollar sun. Burada yeni rapor hesaplama veya hikâye üretme işlemi başlatma.

## Referanslar ve bağlam

Ortak sözleşmeler için [API örnekleri](../16-api-examples.md), [ekran sözleşmeleri](../17-screen-contracts.md), [durum sözleşmeleri](../18-state-contracts.md) ve [üretim sırası](../19-production-sequence.md) belgelerini kullan. Göreve ait rota, veri ve durum ayrıntılarını bu belgedeki kapsamla sınırla.

Ortak veri modeli docs/03-database-design.md, ekran envanteri docs/04-screen-inventory.md ve API sözleşmesi docs/06-api-contracts.md içindedir. İlgili görev promptunu, docs/10-ui-ux-guidelines.md ve docs/15-coding-standards.md belgelerini kullan. Bağımsız üretimde docs/13-independent-reproduction.md kurallarını uygula.

## Veri modelleri ve ilişkiler

Oturum kullanıcı haritasından username, xp, streak, preferred_level, roles oku. Eksik ad için Öğrenci, XP ve seri için 0, seviye için A1 göster.

## Ekranlar ve kullanıcı akışları

/dashboard başlığı English Stories olsun. 20 padding ile Merhaba, {username} 👋 başlığı ve Bugün kısa bir hikâyeyle İngilizce pratiği yap. açıklaması göster. Açık yeşil kartta solda 34 boyutlu ateş ikonu, Öğrenme ilerlemen, XP · günlük seri ve sağda seviye yer alır. Altında ikonlu, sağ ok işaretli kartlar bulunur.

Ortak görünüm için Material 3, #F7F7F2 arka plan ve #236B4A vurgu kullan. ScreenFrame başlığı ve gövdeyi düzenler. Ağ çağrısında yükleniyor, boş, hata ve başarı durumlarını ayrı göster. Metinleri kaydırılabilir tut, ikon düğmelerine açıklama ekle.

### Görsel sıra
1. Başlık English Stories, altında kalın Merhaba, deniz 👋 örneği ve kısa açıklama.
2. Açık yeşil kartta ateş ikonu, Öğrenme ilerlemen, 100 XP · 1 günlük seri ve sağda A1 örneği.
3. Kartlarda solda yeşil ikon, ortada kalın başlık ve açıklama, sağda chevron_right kullan. Kartlar arasında 6 dp dikey kenar boşluğu bırak.

### Ekran sözleşmesi
- Başlık English Stories; gövde 20 kenar boşluklu ListView. Merhaba, deniz 👋 örneğinde ad oturum verisinden gelir.
- İlerleme kartında ateş ikonu, Öğrenme ilerlemen metni, 100 XP · 1 günlük seri ve sağda A1 yer alır.
- Kısa yol kartı solda yeşil ikon, ortada kalın başlık ve açıklama, sağda ok içerir. Kart kenarları arasında 6 dikey boşluk kullan.
### Gezinme örneği
Yeni hikâye üret ve Kitaplığım ana sekmeye geçer. Etkinlik raporu ve Lider tablosu ek sayfa olarak açılır. Geri dönünce ana sayfa görünür.

## İş kuralları

learner/admin için sırasıyla Yeni hikâye üret, Kitaplığım, Topluluğu keşfet, Etkinlik raporu, Lider tablosu göster. Alt açıklamalar Seviyeni ve konunu seç., Kaydettiğin hikâyelere dön., Paylaşılan hikâyeleri oku., Okuma ve test geçmişini gör., Diğer öğrenenlerle ilerlemeni karşılaştır. Diğer rollerde yalnızca keşif ve lider tablosu kartları yer alır.

## API ve veri iletişimi

Ana sayfa doğrudan ayrı istek yapmaz. AuthController oturum kullanıcısını GET /api/auth/me veya giriş yanıtından alır. Kartlar /stories/generate, /library, /explore, /activity ve /leaderboard rotalarına gider.

### Gezinme örneği
- Yeni hikâye üret → /stories/generate, Kitaplığım → /library, Topluluğu keşfet → /explore.
- Etkinlik raporu → /activity ve Lider tablosu → /leaderboard ek sayfa olarak açılır.
- viewer/editor rollerinde üretim, kitaplık ve etkinlik raporu kartları görünmez. XP verisi eksikse 0, seviye eksikse A1 kullan.

## Roller ve erişim

learner/admin tüm kartları görür. viewer/editor üretim, kitaplık ve kişisel rapor kartlarını görmez. Alt menüde Ana Sayfa, Keşfet ve Profil kalır. Dashboard auth user snapshot'ı dışında API isteği yapmaz.

## Doğrulama ve hata davranışı

Eksik profil alanları için varsayılan değerleri kullan. Oturum yüklenirken router splash gösterir. Hedef ekran kendi yükleme ve hata durumunu yönetir.

## Modüller arası ilişkiler

AuthController kullanıcı özetini, kitaplık ve hikâye modülleri kısa yol hedeflerini, topluluk ve raporlama ekranları bağlantıları sağlar.

## Mimari ve kodlama kuralları

`lib/src/screens/learning_screens.dart` içinde DashboardScreen ConsumerWidget olarak authControllerProvider izler. ScreenFrame ve kaydırılabilir ListView kullan. `_ActionCard` ortak kısa yol kartını oluşturur; sekme geçişinde context.go, ek sayfalarda context.push kullan.

## Test senaryoları

learner oturumu → beş kart ve XP özeti. viewer oturumu → keşif ve lider kartları. Üretime dokun → /stories/generate. Rapor kartına dokun → /activity. Eksik kullanıcı adı → Öğrenci.

## Kabul ölçütleri

Kart sırası, metinler, varsayılanlar ve rol görünürlüğü eşleşir; tüm bağlantılar doğru rotayı açar.

## Uygulama talimatı

Bu modül için eşleşen görev promptunu uygula. Kapsam dışı ekran veya veri modeli ekleme. Önce mevcut davranışı tanımla, ardından uygulanacak değişiklikleri ve doğrulamayı sırala.

## Yeniden üretim doğrulaması

Bu modülün ekran, veri ve işlem kabul koşulları [görev 06](../prompts/06-dashboard.md) içindeki “Yeniden üretim için ayrıntılı kabul koşulları” bölümündedir. Uygulamadan sonra her eylemin sonucunu yeniden yükleyerek doğrula. Yalnızca ekranın açılmasını başarı sayma. Görsel referans yoksa eşleşmeyi doğrulanmadı olarak kaydet.

## Bağımsız üretim

Ortak görünüm, kaynak sınırı ve doğrulama kuralları için [bağımsız üretim sözleşmesini](../13-independent-reproduction.md) uygula. Eşleşen görev promptundaki kabul koşullarını modülün davranışlarıyla birlikte kullan.

## Modüle özgü uygulama sözleşmesi

Bu modülün görevi [görev promptu](../prompts/06-dashboard.md) ile yürütülür. [Kod standardı](../15-coding-standards.md) ve [UI/UX kuralları](../10-ui-ux-guidelines.md) ortaktır.

**Sorumluluk:** DashboardScreen kullanıcı özetini oturum durumundan alır. Kartlar yalnız navigasyon başlatır.
**Yöntemler:** build ve _buildQuickActionCard. Kullanıcı verisi yenilendiğinde görünüm yeniden çizilir.
**Görünüm:** English Stories başlığı, 20 dp boşluk, Merhaba, {username} 👋, açıklama, açık yeşil ilerleme kartı. Kartta 34 dp ateş, XP ve günlük seri, sağda kalın seviye.
**Akış:** learner/admin için Yeni hikâye üret, Kitaplığım, Topluluğu keşfet, Etkinlik raporu, Lider tablosu sırası. viewer/editor yalnız Keşif ve Lider tablosu kartlarını görür. Hedefler sırasıyla /stories/generate, /library, /explore, /activity, /leaderboard.
**Kabul:** Eksik ad Öğrenci, XP/seri 0, seviye A1 olur. Her kartın hedefini ve geri dönüşünü doğrula.

## İzlenebilirlik kaydı

### Yeniden üretim için davranış sözleşmesi

Kartlar kullanıcı oturumundaki rol ve verilere göre sıralanır. Üretim ve kitaplık yalnızca learner/admin için görünür. Kart hedeflerini docs/prompts/06-dashboard.md içindeki rota eşlemesiyle uygula.

Görev 06 / Ana sayfa. Gereksinimi, kullanılan promptu, değişen dosyaları ve gerçekten çalıştırılan kontrolleri docs/07-pdd-traceability.md ile docs/11-pdd-execution-log.md içinde ilişkilendir. Planlanan senaryoları geçmiş test sonucu gibi kaydetme.

[Görev promptu](../prompts/06-dashboard.md) · [Ekran envanteri](../04-screen-inventory.md) · [API sözleşmesi](../06-api-contracts.md)
