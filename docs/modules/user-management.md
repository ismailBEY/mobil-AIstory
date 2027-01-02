# Kullanıcı yönetimi modülü

## Amaç ve kapsam

Profil, profil düzenleme ve öğrenme tercihleri ekranlarını oluştur. Oturum açmış kullanıcı kendi kullanıcı adını ve tercihlerini yönetir. Yönetici rol ataması ayrı modüldedir.

## Referanslar ve bağlam

Ortak sözleşmeler için [API örnekleri](../16-api-examples.md), [ekran sözleşmeleri](../17-screen-contracts.md), [durum sözleşmeleri](../18-state-contracts.md) ve [üretim sırası](../19-production-sequence.md) belgelerini kullan. Göreve ait rota, veri ve durum ayrıntılarını bu belgedeki kapsamla sınırla.

Ortak veri modeli docs/03-database-design.md, ekran envanteri docs/04-screen-inventory.md ve API sözleşmesi docs/06-api-contracts.md içindedir. İlgili görev promptunu, docs/10-ui-ux-guidelines.md ve docs/15-coding-standards.md belgelerini kullan. Bağımsız üretimde docs/13-independent-reproduction.md kurallarını uygula.

## Veri modelleri ve ilişkiler

Profil `/api/auth/me` içinden id, username, email, roles, xp, level, streak, preferredLevel/preferred_level, nativeLanguage/native_language, avatar ve created_at alanlarını okur. `user_settings` preferred_level, native_language, theme, notifications_enabled alanlarını taşır. İsteklerde camelCase preferredLevel, nativeLanguage, notificationsEnabled kullanılır; theme system/light/dark değeridir. `notifications_enabled` SQLite yanıtında 0/1, Postgres JSON yanıtında boolean olabilir.

## Ekranlar ve kullanıcı akışları

/profile üstte 36 yarıçaplı baş harf avatarı, ortalı kullanıcı adı ve e-posta, ardından XP, Seviye, Günlük seri ve Rol kartı gösterir. learner/admin için Profili düzenle, Ayarlar, Bildirimler, Öğrenme raporu bağlantıları; admin için Yönetim bağlantısı ekle. Altta Çıkış yap bulunur. /profile/edit kullanıcı adı alanını mevcut değerle açar. /settings seviye, ana dil, tema ve bildirim anahtarını sırayla gösterir.

Ortak görünüm için Material 3, #F7F7F2 arka plan ve #236B4A vurgu kullan. ScreenFrame başlığı ve gövdeyi düzenler. Ağ çağrısında yükleniyor, boş, hata ve başarı durumlarını ayrı göster. Metinleri kaydırılabilir tut, ikon düğmelerine açıklama ekle.

### Ayar ekranı ayrıntıları
- Öğrenme seviyesi açılır listesi A1, A2, B1, B2, C1 sırasındadır. Ana dil listesi Turkish, English, Spanish, French, German sırasındadır.
- Tema tercihi için Sistem, Açık, Koyu etiketlerini sırasıyla system, light, dark değerlerine eşleştir. Bildirimlere izin ver anahtarını altına koy.
- Ayarları kaydet düğmesi sırasında Kaydediliyor… göster. Başarıda ekranda kal ve Ayarlar kaydedildi. bildirimi göster.

### Ekran sözleşmesi
- Profilde baş harf avatarı, kullanıcı adı ve e-posta ortalıdır. İstatistik kartı dört ListTile içerir. Bağlantılar kart şeklinde ve sağ ok ikonludur.
- Profili düzenle ekranında tek kullanıcı adı alanı ve Değişiklikleri kaydet düğmesi bulunur. Başarılı kayıtta geri dön, hata halinde ekranda kal.
- Ayarlarda dört kontrolü dikey sırada göster. Seviye, ana dil ve tema açılır liste; bildirim tercihi SwitchListTile olsun. İlk GET bitene kadar kontroller kapalıdır. PATCH sürerken düğme ve kontroller devre dışı kalır. Başarılı PATCH'ten sonra GET ile yeniden yükle; hata halinde yerel taslağı koru.
### Örnek durum
GET settings içinde preferred_level=B1, native_language=Turkish, theme=dark, notifications_enabled=1 geldiğinde kontroller B1, Turkish, Koyu ve açık görünür. Kaydederken aynı değerler camelCase alanlarla gönderilir.

## İş kuralları

Kullanıcı adını trim sonrası 3–32 karakter doğrula. Seviye A1,A2,B1,B2,C1; ana dil Turkish,English,Spanish,French,German; tema system,light,dark. Varsayılan A1, Turkish, system ve bildirim açık. Başarılı kayıtta formdan dön veya ayarlarda kalıp başarı mesajı göster. Tema tercihini kaydetmek mevcut açık temanın otomatik değiştiği anlamına gelmez.

## API ve veri iletişimi

GET /api/auth/me profil ve rolleri döndürür. PATCH /api/user/profile {username:"deniz"} alır; 200 başarı, 400 geçersiz ad, 409 yinelenen addır. GET /api/user/settings snake_case alanları döndürür; notifications_enabled SQLite'ta 0/1, Postgres'te bool olabilir. PATCH /api/user/settings {preferredLevel:"B1",nativeLanguage:"Turkish",theme:"system",notificationsEnabled:true} gönderir ve 200 {message:"Settings updated"} döndürür. Korumalı endpointlerde 401 oturum, 403 izin, 500 sunucu hatasıdır.

### Profil düzenleme örneği
- /auth/me yanıtındaki username alanını metin kutusuna yerleştir. En fazla 32 karakter girilebilsin.
- 'ab' değeri kaydedilmez ve Kullanıcı adı 3–32 karakter olmalı. mesajı görünür.
- 'deniz' için PATCH /api/user/profile {"username":"deniz"} gönder. Başarıda önceki ekrana dön, hatada metni koru.

## Roller ve erişim

learner/admin kişisel düzenleme ve ayar bağlantılarını görür. viewer/editor profil özetini ve çıkışı görür. Yönetim bağlantısı yalnızca admin rolünde görünür.

## Doğrulama ve hata davranışı

Profil yüklenirken LoadingPanel, başarısızsa ErrorPanel göster. Kaydetme sırasında düğmeyi kilitle. Geçersiz kullanıcı adında alan hatası göster. Başarısız kayıtta girilen değerleri koru; başarılı ayarda Ayarlar kaydedildi. mesajını göster.

## Modüller arası ilişkiler

Auth oturumu ve profil bilgisi dashboard menüsünü besler. Bildirim ve raporlama profilden açılır. Rol yönetimi yalnızca admin bağlantısını kullanır.

## Mimari ve kodlama kuralları

ProfileScreen, EditProfileScreen ve SettingsScreen account_screens.dart içinde ScreenFrame kullanır. Dio ile yükle/kaydet, mounted kontrolünden sonra setState uygula. TextEditingController nesnesini dispose et.

## Test senaryoları

Profil yükle → avatar baş harfi ve istatistikler görünür. İki harfli ad kaydet → hata. B1 ve koyu tema kaydet → PATCH alanları doğru. Ağ hatası → form değerleri kalır. Admin → Yönetim bağlantısı görünür.

## Kabul ölçütleri

Profil sırası, düzenleme ve ayar alanları tanımla eşleşir; kaydedilen tercihler tekrar yüklenir; başarısız işlem başarı mesajı üretmez.

## Uygulama talimatı

Bu modül için eşleşen görev promptunu uygula. Kapsam dışı ekran veya veri modeli ekleme. Önce mevcut davranışı tanımla, ardından uygulanacak değişiklikleri ve doğrulamayı sırala.

## Yeniden üretim doğrulaması

Bu modülün ekran, veri ve işlem kabul koşulları [görev 04](../prompts/04-user-management.md) içindeki “Yeniden üretim için ayrıntılı kabul koşulları” bölümündedir. Uygulamadan sonra her eylemin sonucunu yeniden yükleyerek doğrula. Yalnızca ekranın açılmasını başarı sayma. Görsel referans yoksa eşleşmeyi doğrulanmadı olarak kaydet.

## Bağımsız üretim

Ortak görünüm, kaynak sınırı ve doğrulama kuralları için [bağımsız üretim sözleşmesini](../13-independent-reproduction.md) uygula. Eşleşen görev promptundaki kabul koşullarını modülün davranışlarıyla birlikte kullan.

## Modüle özgü uygulama sözleşmesi

Bu modülün görevi [görev promptu](../prompts/04-user-management.md) ile yürütülür. [Kod standardı](../15-coding-standards.md) ve [UI/UX kuralları](../10-ui-ux-guidelines.md) ortaktır.

**Sorumluluk:** account_screens.dart içinde ProfileScreen, EditProfileScreen, SettingsScreen. Oturum bilgisi authControllerProvider üzerinden izlenir.
**Yöntemler:** loadSettings, saveSettings, saveProfile ve reloadSession işlemlerini ayır. Başarılı profil kaydından sonra güncel kullanıcıyı yükle.
**Görünüm:** Profilde ortalı 36 dp avatar, ad ve e-posta, XP/seviye/seri/rol kartı, bağlantı kartları ve çıkış düğmesi. Ayarlarda seviye, ana dil, tema ve bildirim anahtarı sıralanır.
**Veri:** GET settings snake_case alanlarını kontrollere aktar. PATCH preferredLevel, nativeLanguage, theme, notificationsEnabled gönder. Profil PATCH username alır.
**Kabul:** B1 ve dark kaydet, ekranı yeniden aç ve seçimi doğrula. Hata halinde taslak kalır. Tema tercihini kaydetmek tek başına temanın uygulandığı anlamına gelmez.

## İzlenebilirlik kaydı

### Yeniden üretim için davranış sözleşmesi

Ayarlar yüklenirken ilerleme göster, başarısız yüklemede tekrar dene sun. Kaydetme yanıtı gelmeden başarı gösterme. Tema tercihi kaydı ile anlık tema uygulamasını ayrı değerlendir.

Görev 04 / Kullanıcı yönetimi. Gereksinimi, kullanılan promptu, değişen dosyaları ve gerçekten çalıştırılan kontrolleri docs/07-pdd-traceability.md ile docs/11-pdd-execution-log.md içinde ilişkilendir. Planlanan senaryoları geçmiş test sonucu gibi kaydetme.

[Görev promptu](../prompts/04-user-management.md) · [Ekran envanteri](../04-screen-inventory.md) · [API sözleşmesi](../06-api-contracts.md)
