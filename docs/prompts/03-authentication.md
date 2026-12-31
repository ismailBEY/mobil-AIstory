# Kimlik doğrulama görev promptu

## Amaç ve kapsam

Kayıt, giriş, oturumu geri yükleme ve çıkış akışlarını oluştur. Başarılı kayıt kullanıcıyı giriş ekranına götürür. Profil düzenleme ve rol ataması ayrı görevlerdir.

## Referanslar ve bağlam

docs/05-authentication-authorization.md, docs/modules/authentication.md. Başlamadan önce belirtilen kaynakları oku. İlgili ortak sözleşmeler docs/03-database-design.md, docs/04-screen-inventory.md ve docs/06-api-contracts.md içindedir.

Bağımsız üretimde docs/13-independent-reproduction.md sözleşmesini uygula. Özgün kodu kaynak olarak okuma.

Kod standardı docs/15-coding-standards.md, görünüm docs/10-ui-ux-guidelines.md içindedir.

## Veri modelleri ve ilişkiler

AuthState status loading/signedOut/signedIn, nullable user ve error taşır. Kullanıcı haritasında id, username, email, roles, xp ve streak bulunur. Oturum değeri mobil depoda auth_token anahtarıyla tutulur. Kayıt isteği username,email,password,nativeLanguage; giriş username,password alanlarını kullanır.

## Ekranlar ve kullanıcı akışları

LoginScreen initiallyRegistering ile iki görünümü paylaşır. SafeArea içinde kaydırılabilir, en çok 440 genişlikli form oluştur. Açık yeşil kitap ikonu, 34 punto kalın başlık, açıklama, 14 aralıklı alanlar, 54 yüksekliğinde ana buton ve alt geçiş bağlantısı kullan. Kayıtta Yeni bir sayfa aç. ve Hesap oluştur; girişte İngilizceyi\nhikâyelerle keşfet. ve Giriş yap metinlerini kullan. Kayıtta kullanıcı adı, e-posta, şifre; girişte kullanıcı adı veya e-posta ve şifre göster. Göz düğmesi şifre görünürlüğünü değiştirir.

Ortak görünüm için Material 3, #F7F7F2 arka plan ve #236B4A vurgu kullan. ScreenFrame başlığı ve gövdeyi düzenler. Ağ çağrısında yükleniyor, boş, hata ve başarı durumlarını ayrı göster. Metinleri kaydırılabilir tut, ikon düğmelerine açıklama ekle.

### Form ve geçiş ayrıntıları
- Kayıt başlığı Yeni bir sayfa aç., alt metni Hesabını oluştur, öğrenme yolculuğuna başla. olsun. Alanlarda sırasıyla kişi, zarf ve kilit ikonları göster.
- Girişte e-posta alanını kaldır, ilk alanın etiketini Kullanıcı adı veya e-posta yap. Şifre alanının sağındaki göz ikonuna dokununca metni görünür yap.
- Formun altında Yeni misin? Ücretsiz hesap oluştur veya Zaten hesabın var mı? Giriş yap bağlantısını göster. Gönderim sürerken hem ana butonu hem geçiş bağlantısını devre dışı bırak.

### Ekran sözleşmesi
- /register ve /login aynı LoginScreen bileşenini kullanır. SafeArea → Center → SingleChildScrollView → ConstrainedBox (440) → Form → Column sırasını izle.
- Üstte kullanılabilir genişlikte 68 dp yüksekliğinde açık yeşil, 22 köşe yarıçaplı kitap alanı ve 34 boyutunda kitap simgesi bulunur. Başlıktan önce 28, açıklamadan sonra 30 boşluk bırak.
- Başlık 34 boyut, 800 ağırlık, 1.08 satır yüksekliği; açıklama 15 boyut ve 1.45 satır yüksekliğindedir. Alanlar arasında 14 boşluk bulunur.
- Kayıtta sırasıyla Kullanıcı adı, E-posta, Şifre; girişte Kullanıcı adı veya e-posta, Şifre alanlarını göster. Şifre ilk açılışta gizlidir.
- Ana düğmeden önce 22 boşluk, altında 12 boşluk ve diğer forma geçiş bağlantısı bulunur. Form doğrulanmadan istek gönderme.
### Durum örneği
Kayıt başarılı → giriş ekranı → kullanıcı giriş yapar → ana sayfa. Kayıtta hata → aynı alanlar ve hata metni görünür. Giriş beklemesi sırasında oturum durumu loading olur.

## İş kuralları

Alanları trim et; boş kullanıcı adını, biçimsiz e-postayı ve 6 karakterden kısa şifreyi formda belirt. Sunucu kullanıcı adını 3–32, parolayı 6–128 sınırında doğrular. Kayıtta nativeLanguage Türkçe gönderilir, varsayılan rol learner olur. Başarıda /login ve Hesap oluşturuldu. Şimdi giriş yapın. bildirimi göster. Girişte /dashboard yönlendirmesi oturum durumuyla gerçekleşir.

## API ve veri iletişimi

POST /api/auth/register örnek {username:"deniz",email:"deniz@example.com",password:"example123",nativeLanguage:"Türkçe"}. POST /api/auth/login aynı username alanında kullanıcı adı veya e-posta ve password alır, {token,user} döndürür. GET /api/auth/me kullanıcı ve roles döndürür. Kayıt otomatik giriş yapmaz.

### Yanıt örnekleri
- Giriş başarı biçimi {"token":"<oturum>","user":{"id":7,"username":"deniz","roles":["learner"]} şeklindedir. Gerçek oturum değerini belgeye yazma.
- Kayıt başarıyla tamamlanınca girişe geç ve hesap oluşturma bildirimini göster. Yinelenen e-posta yanıtındaki Email already exists mesajını Bu e-posta adresi zaten kayıtlı. olarak göster.
- Uygulama açılışında kayıtlı oturum yoksa giriş, varsa /auth/me sonucu gelene kadar splash göster.

## Roller ve erişim

Kayıt ve giriş oturumsuz açılır. Başarılı girişte roller kullanıcı yanıtından okunur; yeni kullanıcı learner olur. Çıkışta yerel oturum kaldırılıp girişe dönülür.

## Doğrulama ve hata davranışı

Gönderimde butonu devre dışı bırak ve beyaz ilerleme simgesi göster. Yinelenen kullanıcı adı/e-posta ve geçersiz giriş için Türkçe mesaj göster. Bağlantı yoksa sunucu adresini kontrol etmeyi belirt. Başarısız kayıtta formu koru. Açılışta oturum geri yüklenemezse girişe dön.

## Modüller arası ilişkiler

HomeShell ve router AuthController durumunu izler. Dio istemcisi oturumlu isteklerde saklanan oturum bilgisini kullanır. Kullanıcı yönetimi profil verisini /auth/me üzerinden alır.

## Mimari ve kodlama kuralları

AuthRepository ağ ve yerel depolama işlemlerini, AuthController Riverpod durumunu yönetir. LoginScreen ConsumerStatefulWidget içinde controller kaynaklarını dispose et. Router loading sırasında /splash, signedOut sırasında /login kullanır.

## Test senaryoları

Boş kayıt gönder → zorunlu alan mesajları. Geçerli kayıt → giriş ekranı ve SnackBar. Yinelenen e-posta → hata, form korunur. Geçerli giriş → dashboard. Uygulamayı yeniden aç → oturum geri yüklenir. Çıkış → login.

## Kabul ölçütleri

Kayıt ve giriş metinleri, alan sırası ve görünürlük düğmesi eşleşir; çift gönderim engellenir; oturum geri yükleme ve çıkış doğru yönlendirir.

## Uygulama talimatı

1. Bu dosyayı ve belirtilen kaynakları oku. Mevcut uygulama ile tanımı karşılaştır, belirsizliği kaydet.
2. Yalnızca bu görevin kapsamını uygula. Ekran metinlerini, alan adlarını, rota ve yanıt biçimlerini koru.
3. Olumlu, boş ve hata senaryolarını doğrula. Çalıştırılmayan kontrolleri açıkça belirt.
4. İlgili modül ve izlenebilirlik belgelerini güncelle. Kapsam dışı işleri ayrı kaydet.

## Yeniden üretim için ayrıntılı kabul koşulları

- Girişte özgün ekrandaki açık yeşil şeridi kullanılabilir genişliğe yay ve kitap simgesini ortala. “Seviyene uygun hikâyelerle her gün biraz daha ilerle.” açıklamasını kullan. Başlık, kenarlık, boşluk ve düğmeyi özgün ekran görüntüsüyle karşılaştır.
- Kayıt alanları kullanıcı adı, e-posta, şifre sırasındadır. Başarılı kayıt girişe döner, şifre temizlenir. Hatalı girişte form korunur. Şifre görünürlüğü göz düğmesiyle değişir.
- Oturum geri yüklenirken yükleme görünümü göster. Kullanıcı bilgisi alınamıyorsa bağlantı hatası ile geçersiz oturumu ayrı ele al. Uygulamayı kapatıp açarak ve çıkış yaparak doğrula.

## Bağımsız üretim için kabul sözleşmesi

### Ekran ve oturum kabulü
- Giriş formu SafeArea içinde kaydırılır, yatay 24 dp boşluk ve en çok 440 dp genişlik kullanır. Kitap alanı sütunun kullanılabilir genişliğini doldurur, 68 dp yüksekliği, 22 dp köşesi ve ortalı 34 dp simgesi vardır. Renk #E5F0E8 ve #236B4A.
- Başlık iki satır İngilizceyi / hikâyelerle keşfet. şeklindedir. 34 sp, 800 ağırlık, 1.08 satır yüksekliği ve -1.1 harf aralığı kullan. İkon sonrası 28 dp, başlık sonrası 12 dp, açıklama sonrası 30 dp boşluk bırak. Açıklama 15 sp, 1.45 satır yüksekliği ve blueGrey 600 tonundadır.
- Alanlar arasında 14 dp, düğmeden önce 22 dp, alttaki geçişten önce 12 dp bırak. Alan köşesi 16 dp, normal kenarlık #E8EBE6, düğme en az 54 dp. Kayıt ve giriş metinlerini ayrı uygula.
- Başarılı kayıt girişe döner, parola temizlenir. Başarılı giriş kullanıcıyı ana sayfaya taşır. Yeniden açılışta oturum kontrolü tamamlanana kadar splash göster. Bağlantı hatasında yeniden deneme sun; geçersiz oturumda girişe dön. Çıkıştan sonra geri düğmesi özel ekranı açmaz.

## Modüle özgü uygulama sözleşmesi

[Ortak kod standardı](../15-coding-standards.md) ve [UI/UX kuralları](../10-ui-ux-guidelines.md) uygulanır. Aşağıdaki yöntem adları yeni kod için önerilir. Eşdeğer mevcut yöntemleri koru.

**Sorumluluk:** auth_repository.dart istek ve yerel oturum işlemlerini, auth_controller.dart durumu, login_screen.dart formu yönetir.
**Yöntemler:** restoreSession, login, register, logout ve özel _submitForm adlarını kullan veya mevcut eşdeğerlerini koru. Durum loading/signedOut/signedIn olarak ayrılır.
**Görünüm:** 440 dp azami form, tam genişlikte 68 dp kitap şeridi, 34 dp ortalı ikon, 22 dp köşe. Başlık 34 sp, 1.08 satır yüksekliği, -1.1 harf aralığı. Giriş açıklaması 15 sp, 1.45 satır yüksekliği ve blueGrey 600. Alanlar 14 dp aralıklı, düğme 54 dp.
**Akış:** Kayıtta kullanıcı adı, e-posta, şifre; girişte kullanıcı adı veya e-posta ve şifre. Başarılı kayıt /login açar. Yeniden açılışta /auth/me sonucu beklenir. Bağlantı hatasında yeniden deneme sun. Çıkışta /login açılır.
**Kabul:** Boş form, yinelenen e-posta, başarılı giriş ve uygulama yeniden açılışını ayrı doğrula.

## İzlenebilirlik kaydı

### Yeni üretim denemesinden çıkarılan kabul ayrıntıları

Başarıyla kayıttan girişe geçişte form denetleyicilerini temizle ve başarı mesajını göster. Oturum geri yükleme ağ hatasını geçersiz token durumundan ayır. Formda başlık, açıklama, ikon alanı, 14 dp alan aralığı ve 54 dp düğme ölçülerini uygula.

### Uygulama ve kabul sözleşmesi

Giriş formunda 440 dp azami genişlik, 68 dp yüksekliğinde kitap alanı, 34 sp başlık ve alanlar arasında 14 dp boşluk kullan. Şifre görünürlüğü yalnızca göz düğmesiyle değişir. Kayıtta username 3–32, password 6–128 karakter olmalı. Başarılı kayıt /login açar ve şifreyi temizler. Giriş yanıtındaki token ve user değerlerini ayır. Yeniden açılışta /auth/me tamamlanana kadar splash göster. Geçersiz oturumda girişe dön. Ağ hatasında form değerlerini koru.

### Yeniden üretim için uygulama ve kabul ayrıntıları

Başlangıçta saklanan oturumu yükle, /auth/me tamamlanana kadar splash göster. Geçersiz oturumda girişe dön. Kayıt başarılıysa giriş formunu aç ve parola alanını temizle. Giriş başarılıysa kullanıcı ve rolleri yükle, oturumu mobil güvenli depoya yaz. Çıkışta oturumu sil. Kabulde uygulama yeniden açılışı ve başarısız girişte formun korunmasını kontrol et.

Görev 03 / Kimlik doğrulama. Gereksinimi, kullanılan promptu, değişen dosyaları ve gerçekten çalıştırılan kontrolleri docs/07-pdd-traceability.md ile docs/11-pdd-execution-log.md içinde ilişkilendir. Planlanan senaryoları geçmiş test sonucu gibi kaydetme.
