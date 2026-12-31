# Rol yönetimi görev promptu

## Amaç ve kapsam

Yönetici için kullanıcı arama ve rol atama ekranlarını oluştur. Rol kataloğunda ad, açıklama ve izinleri göster. Topluluk yorum moderasyonu ayrı modülde kalır.

## Referanslar ve bağlam

docs/modules/role-management.md, docs/05-authentication-authorization.md. Başlamadan önce belirtilen kaynakları oku. İlgili ortak sözleşmeler docs/03-database-design.md, docs/04-screen-inventory.md ve docs/06-api-contracts.md içindedir.

Bağımsız üretimde docs/13-independent-reproduction.md sözleşmesini uygula. Özgün kodu kaynak olarak okuma.

Kod standardı docs/15-coding-standards.md, görünüm docs/10-ui-ux-guidelines.md içindedir.

## Veri modelleri ve ilişkiler

Kullanıcı id,username,email,roles; rol code,name,description,permissions alanlarını taşır. Rol kodları admin,editor,learner,viewer. user_roles çoktan çoğa ilişkiyi temsil eder. Seçim kümesi tekrar eden rol kodu içermez.

## Ekranlar ve kullanıcı akışları

/admin/users üstte Kullanıcı ara alanı, arama simgesi ve ileri düğmesi gösterir. Enter veya ileri ile yükle. Satırda avatar, ad, e-posta, roller ve yönetim ikonu bulunur. Satıra dokununca /admin/users/:id/roles açılır. Kullanıcı adı üstte, her rol açıklama ve izin listesiyle CheckboxListTile kartında, altta Rolleri kaydet düğmesi yer alır.

Ortak görünüm için Material 3, #F7F7F2 arka plan ve #236B4A vurgu kullan. ScreenFrame başlığı ve gövdeyi düzenler. Ağ çağrısında yükleniyor, boş, hata ve başarı durumlarını ayrı göster. Metinleri kaydırılabilir tut, ikon düğmelerine açıklama ekle.

### Rol ekranı durumları
- İlk açılışta rol kataloğunu ve hedef kullanıcıyı yükle. Kullanıcı adını üstte Kullanıcı: {ad} biçiminde göster.
- Her kartta rol adı, açıklama ve virgülle ayrılmış izinler bulunur. Checkbox değişince yalnızca yerel seçim güncellenir.
- Rolleri kaydet sırasında düğmeyi kilitle. Başarıda Roller güncellendi. bildirimiyle geri dön. Hata olursa seçimi koru.

### Ekran sözleşmesi
- Kullanıcı araması yazılırken otomatik istek zorunlu değildir. Enter veya sağ ok ile arama başlatılır.
- Kullanıcı satırında üç satır bilgisi, kişi avatarı ve yönetim ikonu yer alır. Satıra dokununca hedef kimliği rota parametresine aktar.
- Rol kartında ad, açıklama ve izinler birlikte görünür. Seçim değişikliği kaydet düğmesine kadar yalnızca ekranda tutulur.
### Örnek durum
Hedef 12 için learner ve editor seçiliyse PUT gövdesi {"roleCodes":["learner","editor"]} olur. Başarılı yanıt sonrası önceki ekrana dön. Kayıt hatasında seçimleri sıfırlama.

## İş kuralları

Aramada limit 50 kullan. Rol ekranında rol kataloğu ve kullanıcı bilgisi yüklenir; mevcut roller işaretlenir. En az bir rol seçilmelidir. Kaydetme tüm seçili rol setini gönderir. Yönetici kendi admin rolünü kaldıramaz. Başarıda Roller güncellendi. bildirimiyle listeye dön.

## API ve veri iletişimi

GET /api/admin/users?search=deniz&limit=50 yanıtında users dizisi bulunur. GET /api/admin/roles rol dizisini döndürür. PUT /api/admin/users/12/roles gövdesi {roleCodes:["learner","editor"]}. Geçersiz rol 400, bulunamayan kullanıcı 404, kendi admin rolünü kaldırma 409 döndürür.

### Örnek seçim
- Hedef kullanıcı 12 için learner seçili gelsin. editor seçilince gönderilen gövde {"roleCodes":["learner","editor"]} olsun.
- Hiç rol seçilmezse En az bir rol seç. göster ve istek gönderme.
- Arama metnini Enter veya ok düğmesiyle uygula. Boş sonuçta Kullanıcı bulunamadı ve Arama ölçütünü değiştir. göster.

## Roller ve erişim

Yalnızca admin mobil yönetim rotalarını görür. Sunucu kullanıcı okuma, rol okuma ve rol atama işlemlerini ayrı izinlerle değerlendirir. editor, learner, viewer rol atama arayüzünü görmez.

## Doğrulama ve hata davranışı

Aramada sonuç yoksa Kullanıcı bulunamadı ve ölçütü değiştirme açıklaması göster. Yükleme ve hata/tekrar dene durumlarını ayır. Boş seçimde En az bir rol seç. mesajı göster. Kayıt hatasında seçimleri koru.

## Modüller arası ilişkiler

Rol değişikliği sonraki oturum ve menü görünürlüğünü, topluluk moderasyonunu ve kişisel öğrenme erişimini etkiler.

## Mimari ve kodlama kuralları

AdminUsersScreen ve AdminUserRolesScreen admin_screens.dart içinde Dio kullanır. Rol seçimlerini Set<String> ile tut. GoRouter yol parametresinden kullanıcı id al; extra verilmediğinde kullanıcı verisini API üzerinden yükle.

## Test senaryoları

Arama terimi gönder → eşleşen users listesi. İki rol seç → PUT iki kod içerir. Tümünü kaldır → uyarı. Kendi admin rolünü kaldırmayı dene → 409 ve seçim korunur. learner ile yönetim aç → forbidden.

## Kabul ölçütleri

Arama, seçim ve kayıt akışı çalışır; rol açıklamaları görünür; başarısız kayıtta liste başarılıymış gibi değişmez.

## Uygulama talimatı

1. Bu dosyayı ve belirtilen kaynakları oku. Mevcut uygulama ile tanımı karşılaştır, belirsizliği kaydet.
2. Yalnızca bu görevin kapsamını uygula. Ekran metinlerini, alan adlarını, rota ve yanıt biçimlerini koru.
3. Olumlu, boş ve hata senaryolarını doğrula. Çalıştırılmayan kontrolleri açıkça belirt.
4. İlgili modül ve izlenebilirlik belgelerini güncelle. Kapsam dışı işleri ayrı kaydet.

## Yeniden üretim için ayrıntılı kabul koşulları

- Kullanıcı aramasını mevcut GET /api/admin/users sözleşmesine bağla. Aramayı Enter veya ileri düğmesiyle uygula, listeyi yenile. Rol ekranı doğrudan açıldığında hedef kullanıcıyı mevcut arama yanıtından çöz; bulunamazsa açık hata ve geri dönüş sun.
- Rol seçeneklerini GET /api/admin/roles ile yükle. Seçili rolleri kullanıcıdan doldur. PUT /api/admin/users/:id/roles için roleCodes dizisini gönder. Başarıdan sonra kullanıcıyı yeniden yükle.
- Kabulde farklı bir kullanıcıya rol ata, yeniden açıp doğrula. Sunucu işlemi reddederse mevcut seçimi koru ve açıklama göster. Yönetici olmayan görünümde yönetim menüsü bulunmasın.

## Bağımsız üretim için kabul sözleşmesi

### Doğrudan açılış kabulü
- /admin/users/12/roles açılışında önceki ekran verisi yoksa mevcut sayfalı kullanıcı listesinden id=12 kaydını bul. Son sayfaya kadar ilerle, bulunamazsa hata ve geri dönüş göster. Rol kataloğu yüklenmeden kaydetmeyi açma.
- Katalogdaki code, name, description ve permissions alanlarını göster. Kullanıcı roles değerlerini seçili kümeye aktar. Checkbox değişimi istek göndermez. Kaydet tüm roleCodes dizisini gönderir.
- Başarıda listeye dön ve önceki aramayı koruyarak yenile. Başarısızlıkta seçimleri koru. Ayrı test hesabıyla rol değişikliğini yeniden açarak doğrula.

## Modüle özgü uygulama sözleşmesi

[Ortak kod standardı](../15-coding-standards.md) ve [UI/UX kuralları](../10-ui-ux-guidelines.md) uygulanır. Aşağıdaki yöntem adları yeni kod için önerilir. Eşdeğer mevcut yöntemleri koru.

**Sorumluluk:** admin_screens.dart içinde AdminUsersScreen ve AdminUserRolesScreen. Kullanıcı listesi ve rol seçimi ayrı durum tutar.
**Yöntemler:** loadUsers, loadRoles, loadTargetUser, saveRoles. Arama Enter veya ileri düğmesiyle uygulanır. Rol ekranında extra yoksa sayfalı listeden id eşleşmesini bul.
**Görünüm:** Arama alanı ve ileri düğmesi üstte. Satırda avatar, ad, e-posta, roller ve ok. Rol kartında CheckboxListTile, ad, açıklama ve izinler bulunur.
**Akış:** GET /admin/roles ve /admin/users sonrası mevcut rolleri seç. Kaydet tüm roleCodes dizisini PUT /admin/users/:id/roles yoluna gönderir. Boş seçim gönderilmez.
**Kabul:** Doğrudan id açılışı, değişiklik sonrası yeniden yükleme ve başarısız kayıtta seçimin korunması doğrulanır.

## İzlenebilirlik kaydı

### Yeni üretim denemesinden çıkarılan kabul ayrıntıları

Rol ekranına doğrudan URL ile gelindiğinde hedef kullanıcıyı da yükle. Liste extra verisi yoksa boş rol setiyle kaydetmeye izin verme. Rol kartlarında izinleri de göster. Liste yenilemesi ve geri dönüşte arama metnini koru.

### Uygulama ve kabul sözleşmesi

/admin/users listesinde arama alanı, ileri düğmesi ve kullanıcı kartları yer alır. Satırdan /admin/users/:id/roles açılır. Rol kataloğu ve hedef kullanıcının mevcut rolleri yüklenince checkbox seçimlerini oluştur. Kartta ad, açıklama ve izinler sıralanır. PUT /admin/users/12/roles örnek gövdesi {"roleCodes":["learner","editor"]} olur. Boş seçimde istek gönderme. Başarıda listeyi yenile, hata halinde seçimleri koru.

### Yeniden üretim için uygulama ve kabul ayrıntıları

Liste aramasında search ve limit=50 parametrelerini gönder. Rol düzenleme açıldığında hedef kullanıcı ile rol kataloğunu yükle. Checkbox değişiminde istek gönderme. Kaydet yalnızca seçili rol kodlarının tamamını roleCodes dizisinde PUT ile gönderir. Hata seçimleri korur. Kendi admin rolünü kaldırma girişiminde sunucu yanıtını göster. Kabulde boş seçim ve başarılı geri dönüşü tanımla.

Görev 05 / Rol yönetimi. Gereksinimi, kullanılan promptu, değişen dosyaları ve gerçekten çalıştırılan kontrolleri docs/07-pdd-traceability.md ile docs/11-pdd-execution-log.md içinde ilişkilendir. Planlanan senaryoları geçmiş test sonucu gibi kaydetme.
