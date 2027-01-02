# Kimlik doğrulama modülü

## Amaç ve kapsam

Kayıt, giriş, oturumu geri yükleme ve çıkış akışlarını oluştur. Başarılı kayıt kullanıcıyı giriş ekranına götürür. Profil düzenleme ve rol ataması ayrı görevlerdir.

## Referanslar ve bağlam

Ortak sözleşmeler için [API örnekleri](../16-api-examples.md), [ekran sözleşmeleri](../17-screen-contracts.md), [durum sözleşmeleri](../18-state-contracts.md) ve [üretim sırası](../19-production-sequence.md) belgelerini kullan. Göreve ait rota, veri ve durum ayrıntılarını bu belgedeki kapsamla sınırla.

Ortak veri modeli docs/03-database-design.md, ekran envanteri docs/04-screen-inventory.md ve API sözleşmesi docs/06-api-contracts.md içindedir. İlgili görev promptunu, docs/10-ui-ux-guidelines.md ve docs/15-coding-standards.md belgelerini kullan. Bağımsız üretimde docs/13-independent-reproduction.md kurallarını uygula.

## Veri modelleri ve ilişkiler

AuthState status loading/signedOut/signedIn, nullable user ve error taşır. Kullanıcı haritasında id, username, email, roles, xp, level, preferred_level, native_language ve streak bulunur. Oturum değeri mobil depoda auth_token anahtarıyla tutulur. Kayıt isteği username,email,password,nativeLanguage; giriş username,password alanlarını kullanır. Yeni kullanıcı `preferred_level=A1`, `native_language=Türkçe`, `xp=100`, `level=1`, `streak=0` ile learner rolü alır.

## Ekranlar ve kullanıcı akışları

LoginScreen initiallyRegistering ile iki görünümü paylaşır. SafeArea içinde kaydırılabilir, en çok 440 genişlikli form oluştur. Açık yeşil kitap ikonu, 34 punto kalın başlık, açıklama, 14 aralıklı alanlar, 54 yüksekliğinde ana buton ve alt geçiş bağlantısı kullan. Kayıtta Yeni bir sayfa aç. ve Hesap oluştur; girişte İngilizceyi\nhikâyelerle keşfet. ve Giriş yap metinlerini kullan. Kayıtta kullanıcı adı, e-posta, şifre; girişte kullanıcı adı veya e-posta ve şifre göster. Göz düğmesi şifre görünürlüğünü değiştirir.

Ortak görünüm için Material 3, #F7F7F2 arka plan ve #236B4A vurgu kullan. ScreenFrame başlığı ve gövdeyi düzenler. Ağ çağrısında yükleniyor, boş, hata ve başarı durumlarını ayrı göster. Metinleri kaydırılabilir tut, ikon düğmelerine açıklama ekle.

### Form ve geçiş ayrıntıları
- Kayıt başlığı Yeni bir sayfa aç., alt metni Hesabını oluştur, öğrenme yolculuğuna başla. olsun. Alanlarda sırasıyla kişi, zarf ve kilit ikonları göster.
- Girişte e-posta alanını kaldır, ilk alanın etiketini Kullanıcı adı veya e-posta yap. Şifre alanının sağındaki göz ikonuna dokununca metni görünür yap.
- Formun altında Yeni misin? Ücretsiz hesap oluştur veya Zaten hesabın var mı? Giriş yap bağlantısını göster. Gönderim sürerken hem ana butonu hem geçiş bağlantısını devre dışı bırak.

### Ekran sözleşmesi
- /register ve /login aynı LoginScreen bileşenini kullanır. SafeArea → Center → SingleChildScrollView → ConstrainedBox (440) → Form → Column sırasını izle.
- Üstte 68×68 dp `#E5F0E8` kitap alanı, 22 dp köşe yarıçapı ve 34 dp `auto_stories_rounded` simgesi bulunur. Başlıktan önce 28, başlık ve açıklama arasında 12, açıklamadan sonraki form alanına kadar 30 dp boşluk bırak.
- Başlık 34 boyut, 800 ağırlık, 1.08 satır yüksekliği; açıklama 15 boyut ve 1.45 satır yüksekliğindedir. Alanlar arasında 14 boşluk bulunur.
- Kayıtta sırasıyla Kullanıcı adı, E-posta, Şifre; girişte Kullanıcı adı veya e-posta, Şifre alanlarını göster. Şifre ilk açılışta gizlidir.
- Ana düğmeden önce 22 boşluk, altında 12 boşluk ve diğer forma geçiş bağlantısı bulunur. Form doğrulanmadan istek gönderme.
### Durum örneği
Kayıt başarılı → giriş ekranı → kullanıcı giriş yapar → ana sayfa. Kayıtta hata → aynı alanlar ve hata metni görünür. Uygulama başlangıcındaki restore `loading` olur; form gönderiminde LoginScreen yerel `busy` kullanır ve router splash'e yönlendirilmez.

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

Gönderimde butonu devre dışı bırak ve beyaz ilerleme simgesi göster. Yinelenen kullanıcı adı/e-posta ve geçersiz giriş için Türkçe mesaj göster. Bağlantı yoksa sunucu adresini kontrol etmeyi belirt. Başarısız kayıtta formu koru. Açılışta /auth/me 401 döndürürse tokenı temizleyip girişe dön; geçici ağ/5xx hatasında tokenı koruyup yeniden deneme göster.

## Modüller arası ilişkiler

HomeShell ve router AuthController durumunu izler. Dio istemcisi oturumlu isteklerde saklanan oturum bilgisini kullanır. Kullanıcı yönetimi profil verisini /auth/me üzerinden alır.

## Mimari ve kodlama kuralları

AuthRepository ağ ve yerel depolama işlemlerini, AuthController Riverpod durumunu yönetir. LoginScreen ConsumerStatefulWidget içinde controller kaynaklarını dispose et. Router loading sırasında /splash, signedOut sırasında /login kullanır.

## Test senaryoları

Boş kayıt gönder → zorunlu alan mesajları. Geçerli kayıt → giriş ekranı ve SnackBar. Yinelenen e-posta → hata, form korunur. Geçerli giriş → dashboard. Uygulamayı yeniden aç → oturum geri yüklenir. Çıkış → login.

## Kabul ölçütleri

Kayıt ve giriş metinleri, alan sırası ve görünürlük düğmesi eşleşir; çift gönderim engellenir; oturum geri yükleme ve çıkış doğru yönlendirir.

## Uygulama talimatı

Bu modül için eşleşen görev promptunu uygula. Kapsam dışı ekran veya veri modeli ekleme. Önce mevcut davranışı tanımla, ardından uygulanacak değişiklikleri ve doğrulamayı sırala.

## Yeniden üretim doğrulaması

Bu modülün ekran, veri ve işlem kabul koşulları [görev 03](../prompts/03-authentication.md) içindeki “Yeniden üretim için ayrıntılı kabul koşulları” bölümündedir. Uygulamadan sonra her eylemin sonucunu yeniden yükleyerek doğrula. Yalnızca ekranın açılmasını başarı sayma. Görsel referans yoksa eşleşmeyi doğrulanmadı olarak kaydet.

## Bağımsız üretim

Ortak görünüm, kaynak sınırı ve doğrulama kuralları için [bağımsız üretim sözleşmesini](../13-independent-reproduction.md) uygula. Eşleşen görev promptundaki kabul koşullarını modülün davranışlarıyla birlikte kullan.

## Modüle özgü uygulama sözleşmesi

Bu modülün görevi [görev promptu](../prompts/03-authentication.md) ile yürütülür. [Kod standardı](../15-coding-standards.md) ve [UI/UX kuralları](../10-ui-ux-guidelines.md) ortaktır.

**Sorumluluk:** auth_repository.dart istek ve yerel oturum işlemlerini, auth_controller.dart durumu, login_screen.dart formu yönetir.
**Yöntemler:** restoreSession, login, register, logout ve özel _submitForm adlarını kullan veya mevcut eşdeğerlerini koru. Durum loading/signedOut/signedIn olarak ayrılır.
**Görünüm:** 440 dp azami form, 68×68 dp kitap alanı, 34 dp ortalı ikon, 22 dp köşe. Başlık 34 sp, 1.08 satır yüksekliği, -1.1 harf aralığı. Giriş açıklaması 15 sp, 1.45 satır yüksekliği ve blueGrey 600. Alanlar 14 dp aralıklı, düğme 54 dp.
**Akış:** Kayıtta kullanıcı adı, e-posta, şifre; girişte kullanıcı adı veya e-posta ve şifre. Başarılı kayıt /login açar. Yeniden açılışta /auth/me sonucu beklenir. Bağlantı hatasında yeniden deneme sun. Çıkışta /login açılır.
**Kabul:** Boş form, yinelenen e-posta, başarılı giriş ve uygulama yeniden açılışını ayrı doğrula.

## İzlenebilirlik kaydı

### Yeniden üretim için davranış sözleşmesi

Oturum açılışında güvenli depodan token oku ve `/auth/me` yanıtını bekle. Sunucunun 401 döndürmesi veya tokenın açıkça geçersiz olması halinde tokenı temizle ve login göster. Geçici bağlantı/5xx hatasında tokenı silme; retry göster ve doğrulama bitmeden özel ekran açma. Kaynak uygulamanın mevcut controller'ı tüm hatalarda tokenı temizliyor; bu, istenen davranıştan sapmadır ve yeni üretimde tekrarlanmamalıdır. Kayıt sonrası girişe dön. Form hatasında alanları koru. Login gönderim busy durumu router'ın uygulama başlangıç `loading` durumundan ayrı olmalıdır.

Görev 03 / Kimlik doğrulama. Gereksinimi, kullanılan promptu, değişen dosyaları ve gerçekten çalıştırılan kontrolleri docs/07-pdd-traceability.md ile docs/11-pdd-execution-log.md içinde ilişkilendir. Planlanan senaryoları geçmiş test sonucu gibi kaydetme.

[Görev promptu](../prompts/03-authentication.md) · [Ekran envanteri](../04-screen-inventory.md) · [API sözleşmesi](../06-api-contracts.md)

Önceki Gemini bildirimi tarihsel kayıtta korunur. 2026-12-29 Android uçtan uca akışında kayıt ve giriş yerel API ile doğrulandı. Ayrıntılar [test planında](../08-test-plan.md) yer alır.
