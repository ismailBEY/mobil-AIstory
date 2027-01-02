# Ekran sözleşmeleri

Rotalar için kaynak [ekran envanteri](04-screen-inventory.md), ortak görünüm için [UI kuralları](10-ui-ux-guidelines.md) kullanılır. Bu belge yeni üretimde uygulanacak yerleşim sözleşmesidir. Ölçüler dp, yazı boyutları sp cinsindedir. Metinler Türkçedir. Hikâye içeriği seçilen dildedir.

## Ortak bileşenler

ScreenFrame, Scaffold ve SafeArea ile başlık ve gövdeyi sunar. Gövde ortalanır ve en fazla 900 genişliğe ulaşır. İç boşluk 20, öğe aralığı 12, bölüm aralığı 24 olur. Başlık 24, gövde 16, yardımcı metin 14 boyutundadır. Arka plan #F7F7F2, ana metin #16251F, vurgu #236B4A, ikincil metin #526159 olur. Kart köşeleri 16, kart içi boşluk 16, ana düğme yüksekliği en az 54 olur. Dokunma hedefi en az 48 olur. Dar alanda tek sütun kullanılır. Metin büyütüldüğünde satır sarılır, form klavyeyle kaydırılır. İkon düğmelerine anlam etiketi eklenir.

Aşağıdaki ağaçlarda ok sırası görsel sıradır. Liste ekranlarında yükleme göstergesi, hata paneli ve Tekrar dene, boş açıklaması ve uygun eylem, dolu liste ve çekerek yenile ayrı durumlardır. Başarılı eylem kısa geri bildirim verir. İşlem sürerken ilgili düğme devre dışı kalır. Alt menü Ana Sayfa, Üret, Kitaplık, Keşfet, Profil sırasındadır. Viewer için Ana Sayfa, Keşfet, Profil görünür. Detaydan geri dönünce liste kaydırması ve filtre korunur.

## Ortak geçişler

/splash oturum kontrolü sürerken gösterilir. /forbidden yetkisiz işlem için açıklama ve Ana sayfaya dön eylemi sunar. Bunlar 21 özellik rotasına ek yardımcı rotalardır.

## Oturum

### /login
SafeArea → SingleChildScrollView → ortalanmış en fazla 440 genişlik → Form → uygulama simgesi → 24 boşluk → Giriş yap başlığı → kullanıcı adı alanı → şifre alanı ve görünürlük düğmesi → Giriş yap düğmesi → Hesap oluştur bağlantısı.
Alanlar boşsa ilgili alan altında uyarı göster. Gönderim sırasında düğmede gösterge kullan. Başarıda ana sayfaya git. Hatada girdileri koru ve mesaj göster. Bağlantı /register açar.

### /register
SafeArea → kaydırılabilir Form → en fazla 440 genişlik → Yeni bir sayfa aç. başlığı → kullanıcı adı → e-posta → şifre ve görünürlük → Hesap oluştur → Giriş yap bağlantısı.
E-posta biçimini ve boş alanları doğrula. Başarıda mevcut oturum akışına göre ana sayfaya geç, hatada formu koru. Geri dönüş /login olur.

## Öğrenme

### /dashboard
ScreenFrame(title: English Stories) → ListView(padding:20) → `Merhaba, {username} 👋` → `Bugün kısa bir hikâyeyle İngilizce pratiği yap.` → açık yeşil ilerleme Card (34 dp ateş, `Öğrenme ilerlemen`, `{xp} XP · {streak} günlük seri`, sağda seviye) → hızlı eylem kartları.
learner/admin kart sırası Yeni hikâye üret, Kitaplığım, Topluluğu keşfet, Etkinlik raporu, Lider tablosu; viewer/editor yalnız Topluluğu keşfet ve Lider tablosu görür. Kartlar auth user snapshot'ı kullanır, ayrı dashboard API isteği yapmaz. Her kartın leading ikonu, başlığı, açıklaması ve trailing chevron'ı vardır.

### /stories/generate
ScreenFrame → Form → açıklama → seviye seçimi → konu alanı → kaynak dil → çeviri dili → Hikâye oluştur.
Varsayılan A1, English ve Turkish olur. Konu kırpıldıktan sonra 1–160 karakter olmalı ve diller farklı olmalı. Geçerli form /stories/generating rotasına taslağı aktarır.

### /stories/generating
ScreenFrame → ortalanmış CircularProgressIndicator → Yapay zekâ hikâyeni hazırlıyor… .
Başarısızlıkta hata simgesi → açıklama → Tekrar dene düğmesi. Tekrar aynı taslakla yeni istek açar. Geri dönülürse geç yanıt rota açmaz. Başarıda /stories/:id/read açılır.

### /stories/:id/read
ScreenFrame ve yer imi düğmesi → ListView → seviye ve dil çipleri → kaynak metin → ayırıcı → çeviri → Hikâye hakkında kartı → konumu kaydet → Anlama testine geç.
Kaynak 18, çeviri 17 boyutunda, satır yüksekliği 1.65 olur. Bilgi yoksa kart gizlenir. Çeviri eksikse açıklama göster. Konum yüklenemezse okuyucu baştan açılır. Kaydedilen konumu mevcut kaydırma sınırına kırp. Quiz öncesi tamamlanma kaydı başarılı olmalıdır.

### /stories/:id/quiz
ScreenFrame → beş soru kartı → her kartta soru ve dört RadioListTile → Testi tamamla.
Her soruda tek seçim tutulur. Eksik seçimde gönderim yapılmaz. Hata seçimleri korur. Başarıda sonuç rotasına geç.

### /stories/:id/result
ScreenFrame → ortalanmış 72 boyutlu kupa → doğru sayısı / toplam → yüzde ve XP → Tekrar dene → Ana sayfaya dön.
Sonuç yoksa puan üretme. Quiz veya ana sayfa bağlantısı göster. Tekrar dene boş seçimlerle açılır.

## Kitaplık ve topluluk

### /library
ScreenFrame → arama ikonu → RefreshIndicator → ListView → hikâye kartı.
Kartta konu, iki satır kaynak önizlemesi, seviye ve tarih bulunur. Kart /library/:id açar. Boş listede Hikâye oluştur göster.

### /library/search
ScreenFrame → konu arama alanı → seviye seçimi → sonuç listesi.
Tümü, A1, A2, B1, B2, C1 seçenekleri sunulur. Kırpılmış ve harf duyarsız konu araması yerelde çalışır. Boş liste ile eşleşme yok durumları ayrıdır.

### /library/:id
ScreenFrame → başlık → seviye ve tarih → dört satır önizleme → Hikâyeyi oku → paylaşım düğmesi → Hikâyeyi sil.
Silme onayı Vazgeç ve Sil seçeneklerini sunar. Vazgeç işlem başlatmaz. Paylaşım görünümü başarıdan sonra değişir. Doğrudan açılışta kimlikle yükle.

### /explore
ScreenFrame → kupa ikonu → RefreshIndicator → paylaşılan hikâye kartları.
Kartta konu, seviye ve önizleme bulunur. Kart /explore/:id açar. Kupa /leaderboard açar. Boşta henüz paylaşılan hikâye olmadığını belirt.

### /explore/:id
ScreenFrame → kaynak → ayırıcı → çeviri → Yorumlar başlığı → yorum kartları → yorum formu.
Yorum kartında ad ve metin gösterilir. Viewer yorum formunu görmez. Editor ve admin uygun yorumlarda görünürlük eylemini görür. Başarısız gönderimde taslağı koru.

### /leaderboard
ScreenFrame → RefreshIndicator → ListView → sıra, kullanıcı adı, XP içeren ListTile.
Boşta henüz sıralama olmadığını belirt. Satıra ek bir rota bağlama.

## Hesap ve yönetim

### /profile
ScreenFrame → avatar → ad ve e-posta → istatistik kartı → Profili düzenle → Ayarlar → Bildirimler → Etkinlik → yetkili kullanıcıda Yönetim → Çıkış yap.
Yönetim /admin/users açar. Çıkış sonrası /login açılır.

### /profile/edit
ScreenFrame → Form → kullanıcı adı alanı → Değişiklikleri kaydet.
Boş ad uyarı verir. Başarıda oturum kullanıcısını yenile ve profile dön. Hatada taslağı koru.

### /settings
ScreenFrame → ListView → tercih edilen seviye → ana dil → tema → bildirim anahtarı → Ayarları kaydet.
Sunucudan gelen değerler formu doldurur. Başarı geri bildirimi göster. Hatada taslağı koru, yeniden yükleme taslağı sessizce silmez.

### /notifications
ScreenFrame → RefreshIndicator → ListView → bildirim ListTile.
Başlık ve tarih göster. Okunmamış satıra dokununca okundu işlemini başlat. Başarıda satırı güncelle, hatada eski durum korunur. Boşta Bildirim yok göster.

### /activity
ScreenFrame → kaydırılabilir gövde → haftalık özet kartı → XP ve seri → Son testler → test satırları.
Haftalık sayı oluşturulan hikâyeleri ifade eder. Etiket Bu hafta oluşturulan hikâye olur. Son testlerde konu, puan ve tarih gösterilir.

### /admin/users
ScreenFrame → arama alanı → Ara → kullanıcı kartları → Sonraki sayfa düğmesi.
Arama yeni ilk sayfayı yükler. Kart rol düzenleme rotasına gider. Son sayfada ileri düğmesi gizlenir.

### /admin/users/:id/roles
ScreenFrame → Kullanıcı: ad → rol kartları ve CheckboxListTile → seçilen rolün izin listesi → Rolleri kaydet.
Katalog ve hedef kullanıcı yüklenmeden kaydetme açılmaz. Başarıda listeye dön. Hatada seçimleri koru.
