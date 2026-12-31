# Ana sayfa görev promptu

## Amaç ve kapsam

Oturum sahibine kişiselleştirilmiş başlangıç ekranı ve ana özelliklere kısa yollar sun. Burada yeni rapor hesaplama veya hikâye üretme işlemi başlatma.

## Referanslar ve bağlam

docs/modules/dashboard.md. Başlamadan önce belirtilen kaynakları oku. İlgili ortak sözleşmeler docs/03-database-design.md, docs/04-screen-inventory.md ve docs/06-api-contracts.md içindedir.

Bağımsız üretimde docs/13-independent-reproduction.md sözleşmesini uygula. Özgün kodu kaynak olarak okuma.

Kod standardı docs/15-coding-standards.md, görünüm docs/10-ui-ux-guidelines.md içindedir.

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
- viewer rolünde üretim, kitaplık ve etkinlik raporu kartları görünmez. XP verisi eksikse 0, seviye eksikse A1 kullan.

## Roller ve erişim

learner/admin tüm kartları görür. viewer/editor üretim, kitaplık ve kişisel rapor kartlarını görmez. Alt menü de aynı rol ayrımını izler.

## Doğrulama ve hata davranışı

Eksik profil alanları için varsayılan değerleri kullan. Oturum yüklenirken router splash gösterir. Hedef ekran kendi yükleme ve hata durumunu yönetir.

## Modüller arası ilişkiler

AuthController kullanıcı özetini, kitaplık ve hikâye modülleri kısa yol hedeflerini, topluluk ve raporlama ekranları bağlantıları sağlar.

## Mimari ve kodlama kuralları

DashboardScreen ConsumerWidget olarak authControllerProvider izler. ScreenFrame ve kaydırılabilir ListView kullan. Kısa yollar için ortak görünümlü kartlar oluştur; sekme geçişinde context.go, ek ayrıntıda context.push kullan.

## Test senaryoları

learner oturumu → beş kart ve XP özeti. viewer oturumu → keşif ve lider kartları. Üretime dokun → /stories/generate. Rapor kartına dokun → /activity. Eksik kullanıcı adı → Öğrenci.

## Kabul ölçütleri

Kart sırası, metinler, varsayılanlar ve rol görünürlüğü eşleşir; tüm bağlantılar doğru rotayı açar.

## Uygulama talimatı

1. Bu dosyayı ve belirtilen kaynakları oku. Mevcut uygulama ile tanımı karşılaştır, belirsizliği kaydet.
2. Yalnızca bu görevin kapsamını uygula. Ekran metinlerini, alan adlarını, rota ve yanıt biçimlerini koru.
3. Olumlu, boş ve hata senaryolarını doğrula. Çalıştırılmayan kontrolleri açıkça belirt.
4. İlgili modül ve izlenebilirlik belgelerini güncelle. Kapsam dışı işleri ayrı kaydet.

## Yeniden üretim için ayrıntılı kabul koşulları

- Ana sayfadaki istatistikleri sunucudan yükle. Üret, Kitaplık, Keşfet ve Profil geçişleri ilgili sekmeyi seçsin. Haftalık hikâye sayısını “Bu hafta oluşturulan hikâye” olarak adlandır.
- Yükleniyor, hata, boş ve dolu durumları ayrı göster. Yenilemede önceki veriyi mümkünse koru. Başarılı üretim ve testten sonra istatistikleri yeniden yükle.
- Kabulde yeni kullanıcı ve hikâye üreten kullanıcı verileriyle sayaçları karşılaştır. Ana sayfadan açılan bağlantıların geri dönüşünü doğrula.

## Bağımsız üretim için kabul sözleşmesi

### Görünüm ve geçiş kabulü
- 20 dp gövde boşluğunda karşılama, açıklama, açık yeşil ilerleme kartı ve kısa yollar sıralanır. Kartta 20 dp iç boşluk, 34 dp ateş simgesi, 14 dp ara, ortada XP ve seri, sağda kalın seviye yer alır.
- learner/admin kart sırası üretim, kitaplık, keşif, rapor, lider tablosudur. viewer/editor yalnız keşif ve lider kartlarını görür. Her kartta solda ikon, ortada başlık ve açıklama, sağda ok bulunur.
- Kart hedefini açıp geri dön. Eksik kullanıcı adı Öğrenci, XP ve seri 0, seviye A1 olur. Üretim veya quiz sonrası güncel kullanıcı verisini yeniden yükle.

## Modüle özgü uygulama sözleşmesi

[Ortak kod standardı](../15-coding-standards.md) ve [UI/UX kuralları](../10-ui-ux-guidelines.md) uygulanır. Aşağıdaki yöntem adları yeni kod için önerilir. Eşdeğer mevcut yöntemleri koru.

**Sorumluluk:** DashboardScreen kullanıcı özetini oturum durumundan alır. Kartlar yalnız navigasyon başlatır.
**Yöntemler:** build ve _buildQuickActionCard. Kullanıcı verisi yenilendiğinde görünüm yeniden çizilir.
**Görünüm:** English Stories başlığı, 20 dp boşluk, Merhaba, {username} 👋, açıklama, açık yeşil ilerleme kartı. Kartta 34 dp ateş, XP ve günlük seri, sağda kalın seviye.
**Akış:** learner/admin için Yeni hikâye üret, Kitaplığım, Topluluğu keşfet, Etkinlik raporu, Lider tablosu sırası. viewer/editor yalnız Keşif ve Lider tablosu kartlarını görür. Hedefler sırasıyla /stories/generate, /library, /explore, /activity, /leaderboard.
**Kabul:** Eksik ad Öğrenci, XP/seri 0, seviye A1 olur. Her kartın hedefini ve geri dönüşünü doğrula.

## İzlenebilirlik kaydı

### Yeni üretim denemesinden çıkarılan kabul ayrıntıları

Kısa yol kartlarının ikon ve açıklama eşlemesini sabitle. Üretim, kitaplık, keşif, rapor ve lider kartlarında sırasıyla auto_awesome, bookmarks, explore, analytics ve emoji_events ikonlarını kullan. Dar ekranda kart metninin sarılmasına izin ver.

### Uygulama ve kabul sözleşmesi

Başlık English Stories olur. 20 dp kenar boşluğunda karşılama, açıklama, ilerleme kartı ve kısa yollar sıralanır. İlerleme kartında 34 dp ateş simgesi, XP, seri ve seviye çipi bulunur. Kartlarda solda simge, ortada başlık ve açıklama, sağda ok yer alır. learner/admin için üretim, kitaplık, keşif, rapor, lider sırasını koru. viewer/editor için keşif ve lider kartlarını göster. Kart hedeflerini ilgili rotalara bağla.

### Yeniden üretim için uygulama ve kabul ayrıntıları

Kart sırası Yeni hikâye üret, Kitaplığım, Topluluğu keşfet, Etkinlik raporu, Lider tablosu olur. learner/admin ilk dört karta erişir, diğer roller keşif ve lider tablosunu görür. Kullanıcı adı yoksa Öğrenci, XP ve seri yoksa 0 göster. Kartların hedeflerini /stories/generate, /library, /explore, /activity, /leaderboard ile eşleştir. Kabulde geri dönüşte ana sayfanın görünmesini kontrol et.

Görev 06 / Ana sayfa. Gereksinimi, kullanılan promptu, değişen dosyaları ve gerçekten çalıştırılan kontrolleri docs/07-pdd-traceability.md ile docs/11-pdd-execution-log.md içinde ilişkilendir. Planlanan senaryoları geçmiş test sonucu gibi kaydetme.
