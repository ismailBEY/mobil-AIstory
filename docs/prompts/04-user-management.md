# Kullanıcı yönetimi görev promptu

## Amaç ve kapsam

Profil, profil düzenleme ve öğrenme tercihleri ekranlarını oluştur. Oturum açmış kullanıcı kendi kullanıcı adını ve tercihlerini yönetir. Yönetici rol ataması ayrı modüldedir.

## Referanslar ve bağlam

docs/modules/user-management.md, docs/04-screen-inventory.md. Başlamadan önce belirtilen kaynakları oku. İlgili ortak sözleşmeler docs/03-database-design.md, docs/04-screen-inventory.md ve docs/06-api-contracts.md içindedir.

Bağımsız üretimde docs/13-independent-reproduction.md sözleşmesini uygula. Özgün kodu kaynak olarak okuma.

Kod standardı docs/15-coding-standards.md, görünüm docs/10-ui-ux-guidelines.md içindedir.

## Veri modelleri ve ilişkiler

Profil id, username, email, roles, xp, preferred_level, streak alanlarını okur. user_settings preferred_level, native_language, theme, notifications_enabled alanlarını taşır. İsteklerde camelCase preferredLevel, nativeLanguage, notificationsEnabled kullanılır; theme system/light/dark değeridir.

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
- Ayarlarda dört kontrolü dikey sırada göster. Seviye, ana dil ve tema açılır liste; bildirim tercihi SwitchListTile olsun.
### Örnek durum
GET settings içinde preferred_level=B1, native_language=Turkish, theme=dark, notifications_enabled=1 geldiğinde kontroller B1, Turkish, Koyu ve açık görünür. Kaydederken aynı değerler camelCase alanlarla gönderilir.

## İş kuralları

Kullanıcı adını trim sonrası 3–32 karakter doğrula. Seviye A1,A2,B1,B2,C1; ana dil Turkish,English,Spanish,French,German; tema system,light,dark. Varsayılan A1, Turkish, system ve bildirim açık. Başarılı kayıtta formdan dön veya ayarlarda kalıp başarı mesajı göster. Tema tercihini kaydetmek mevcut açık temanın otomatik değiştiği anlamına gelmez.

## API ve veri iletişimi

GET /api/auth/me profil ve rolleri döndürür. PATCH /api/user/profile {username:"deniz"} alır. GET /api/user/settings snake_case alanları döndürür. PATCH /api/user/settings {preferredLevel:"B1",nativeLanguage:"Turkish",theme:"system",notificationsEnabled:true} gönderir.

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

1. Bu dosyayı ve belirtilen kaynakları oku. Mevcut uygulama ile tanımı karşılaştır, belirsizliği kaydet.
2. Yalnızca bu görevin kapsamını uygula. Ekran metinlerini, alan adlarını, rota ve yanıt biçimlerini koru.
3. Olumlu, boş ve hata senaryolarını doğrula. Çalıştırılmayan kontrolleri açıkça belirt.
4. İlgili modül ve izlenebilirlik belgelerini güncelle. Kapsam dışı işleri ayrı kaydet.

## Yeniden üretim için ayrıntılı kabul koşulları

- Profil düzenlemede mevcut değerleri doldur. Farklı bir kullanıcı adıyla kaydet, profile dön ve yeni değeri yeniden yükleyerek doğrula. Başarısız kayıtta formu koru.
- Ayarlarda seviye ve tema seçimini kaydet. Yeniden açılışta sunucudan gelen seçimi göster. Yükleme, hata ve başarı durumlarını ayır.
- Profilde XP, seviye ve seri değerlerini sunucudan göster. Çıkışta giriş ekranına dön. Kabulde yalnızca ekran açılışını değil değişikliklerin kalıcılığını doğrula.

## Bağımsız üretim için kabul sözleşmesi

### Kalıcılık ve ekran kabulü
- Profil düzenleme mevcut kullanıcı adıyla açılır. 3–32 karakter doğrula. Başarıda PATCH /user/profile sonrası /auth/me ile yenile ve geri dön. Hata halinde taslağı koru.
- Ayarlar yanıtındaki preferred_level, native_language, theme, notifications_enabled alanlarını kontrollere aktar. B1 ve dark seçimi PATCH içinde preferredLevel ve theme olarak gider. Ekranı yeniden açıp seçimi doğrula.
- Tema tercihini saklama ve görünümü değiştirme ayrı davranışlardır. Mevcut uygulama yalnızca tercihi saklıyorsa otomatik tema değişimi iddia etme. Profilde boş kullanıcı adı için güvenli avatar metni kullan.

## Modüle özgü uygulama sözleşmesi

[Ortak kod standardı](../15-coding-standards.md) ve [UI/UX kuralları](../10-ui-ux-guidelines.md) uygulanır. Aşağıdaki yöntem adları yeni kod için önerilir. Eşdeğer mevcut yöntemleri koru.

**Sorumluluk:** account_screens.dart içinde ProfileScreen, EditProfileScreen, SettingsScreen. Oturum bilgisi authControllerProvider üzerinden izlenir.
**Yöntemler:** loadSettings, saveSettings, saveProfile ve reloadSession işlemlerini ayır. Başarılı profil kaydından sonra güncel kullanıcıyı yükle.
**Görünüm:** Profilde ortalı 36 dp avatar, ad ve e-posta, XP/seviye/seri/rol kartı, bağlantı kartları ve çıkış düğmesi. Ayarlarda seviye, ana dil, tema ve bildirim anahtarı sıralanır.
**Veri:** GET settings snake_case alanlarını kontrollere aktar. PATCH preferredLevel, nativeLanguage, theme, notificationsEnabled gönder. Profil PATCH username alır.
**Kabul:** B1 ve dark kaydet, ekranı yeniden aç ve seçimi doğrula. Hata halinde taslak kalır. Tema tercihini kaydetmek tek başına temanın uygulandığı anlamına gelmez.

## İzlenebilirlik kaydı

### Yeni üretim denemesinden çıkarılan kabul ayrıntıları

Ayarlar yüklenmeden kaydetmeyi açma. Başarıda Ayarlar kaydedildi. göster. Hata halinde değişen seçimleri koru. Profil düzenlemesi sonrası oturum verisini Session güncelleme metodu üzerinden yenile.

### Uygulama ve kabul sözleşmesi

Profilde avatar, ad, e-posta, XP, seviye, seri ve rol sırasını koru. Düzenleme formu mevcut username ile açılır. PATCH /user/profile başarılı olunca /auth/me ile profili yenile ve geri dön. Ayarlar GET yanıtında preferred_level, native_language, theme, notifications_enabled alanlarını kontrollere bağla. PATCH gövdesinde preferredLevel, nativeLanguage, theme, notificationsEnabled kullan. Örnek B1 seçip kaydetme hatasında B1 seçimi korunur.

### Yeniden üretim için uygulama ve kabul ayrıntıları

Profil düzenleme ile ayar kaydını ayrı istekler olarak ele al. Ayar açılışında sunucu değerlerini kontrollere aktar. Kaydetme hatasında seçimi koru. Profil değişince oturum kullanıcı bilgisini yenile. Tema seçiminin saklanması ve uygulama temasına uygulanması ayrı kabul maddeleridir. Kabulde viewer/editor için kişisel düzenleme bağlantılarının görünmediğini kontrol et.

Görev 04 / Kullanıcı yönetimi. Gereksinimi, kullanılan promptu, değişen dosyaları ve gerçekten çalıştırılan kontrolleri docs/07-pdd-traceability.md ile docs/11-pdd-execution-log.md içinde ilişkilendir. Planlanan senaryoları geçmiş test sonucu gibi kaydetme.
