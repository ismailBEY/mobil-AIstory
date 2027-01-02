# Rol yönetimi modülü

## Amaç ve kapsam

Yönetici için kullanıcı arama ve rol atama ekranlarını oluştur. Rol kataloğunda ad, açıklama ve izinleri göster. Topluluk yorum moderasyonu ayrı modülde kalır.

## Referanslar ve bağlam

Ortak sözleşmeler için [API örnekleri](../16-api-examples.md), [ekran sözleşmeleri](../17-screen-contracts.md), [durum sözleşmeleri](../18-state-contracts.md) ve [üretim sırası](../19-production-sequence.md) belgelerini kullan. Göreve ait rota, veri ve durum ayrıntılarını bu belgedeki kapsamla sınırla.

Ortak veri modeli docs/03-database-design.md, ekran envanteri docs/04-screen-inventory.md ve API sözleşmesi docs/06-api-contracts.md içindedir. İlgili görev promptunu, docs/10-ui-ux-guidelines.md ve docs/15-coding-standards.md belgelerini kullan. Bağımsız üretimde docs/13-independent-reproduction.md kurallarını uygula.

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

GET /api/admin/users?page=1&limit=50&search=deniz yanıtı {page,limit,users} biçimindedir; users[].roles comma-separated String'dir. Varsayılan page=1/limit=20; limit 1–100 arasında, search trim ve 80 karakterle sınırlıdır. GET /api/admin/roles her rol için permissions:String[] döndürür. PUT /api/admin/users/12/roles {roleCodes:["learner","editor"]} gövdesi alır ve {userId,roles} döndürür. Geçersiz rol 400, bulunamayan kullanıcı 404, yetkisiz rol 403, kendi admin rolünü kaldırma 409 döndürür. Rol değişikliği tek transaction'dır.

### Örnek seçim
- Hedef kullanıcı 12 için learner seçili gelsin. editor seçilince gönderilen gövde {"roleCodes":["learner","editor"]} olsun.
- Hiç rol seçilmezse En az bir rol seç. göster ve istek gönderme.
- Arama metnini Enter veya ok düğmesiyle uygula. Boş sonuçta Kullanıcı bulunamadı ve Arama ölçütünü değiştir. göster.

## Roller ve erişim

Yalnızca admin mobil yönetim rotalarını görür. Sunucu kullanıcı okuma, rol okuma ve rol atama işlemlerini ayrı izinlerle değerlendirir. editor, learner, viewer rol atama arayüzünü görmez.

## Doğrulama ve hata davranışı

Aramada sonuç yoksa Kullanıcı bulunamadı ve ölçütü değiştirme açıklaması göster. Yükleme ve hata/tekrar dene durumlarını ayır. Boş seçimde En az bir rol seç. mesajı göster. Kayıt hatasında seçimleri koru. Rol hedefi rota `:id` alanından alınır; `extra` yoksa `limit=100` ile sayfaları sırayla dolaş ve son kısa sayfada id bulunamazsa hata göster. Katalog/yükleme hatasında kaydetme açılmaz. Rol ekranından dönünce kullanıcı listesi yenilenir.

## Modüller arası ilişkiler

Rol değişikliği sonraki oturum ve menü görünürlüğünü, topluluk moderasyonunu ve kişisel öğrenme erişimini etkiler.

## Mimari ve kodlama kuralları

AdminUsersScreen ve AdminUserRolesScreen admin_screens.dart içinde Dio kullanır. Rol seçimlerini Set<String> ile tut. GoRouter yol parametresinden kullanıcı id al; extra verilmediğinde kullanıcı verisini API üzerinden yükle.

## Test senaryoları

Arama terimi gönder → eşleşen users listesi. İki rol seç → PUT iki kod içerir. Tümünü kaldır → uyarı. Kendi admin rolünü kaldırmayı dene → 409 ve seçim korunur. learner ile yönetim aç → forbidden.

## Kabul ölçütleri

Arama, seçim ve kayıt akışı çalışır; rol açıklamaları görünür; başarısız kayıtta liste başarılıymış gibi değişmez.

## Uygulama talimatı

Bu modül için eşleşen görev promptunu uygula. Kapsam dışı ekran veya veri modeli ekleme. Önce mevcut davranışı tanımla, ardından uygulanacak değişiklikleri ve doğrulamayı sırala.

## Yeniden üretim doğrulaması

Bu modülün ekran, veri ve işlem kabul koşulları [görev 05](../prompts/05-role-management.md) içindeki “Yeniden üretim için ayrıntılı kabul koşulları” bölümündedir. Uygulamadan sonra her eylemin sonucunu yeniden yükleyerek doğrula. Yalnızca ekranın açılmasını başarı sayma. Görsel referans yoksa eşleşmeyi doğrulanmadı olarak kaydet.

## Bağımsız üretim

Ortak görünüm, kaynak sınırı ve doğrulama kuralları için [bağımsız üretim sözleşmesini](../13-independent-reproduction.md) uygula. Eşleşen görev promptundaki kabul koşullarını modülün davranışlarıyla birlikte kullan.

## Modüle özgü uygulama sözleşmesi

Bu modülün görevi [görev promptu](../prompts/05-role-management.md) ile yürütülür. [Kod standardı](../15-coding-standards.md) ve [UI/UX kuralları](../10-ui-ux-guidelines.md) ortaktır.

**Sorumluluk:** admin_screens.dart içinde AdminUsersScreen ve AdminUserRolesScreen. Kullanıcı listesi ve rol seçimi ayrı durum tutar.
**Yöntemler:** loadUsers, loadRoles, loadTargetUser, saveRoles. Arama Enter veya ileri düğmesiyle uygulanır. Rol ekranında extra yoksa sayfalı listeden id eşleşmesini bul.
**Görünüm:** Arama alanı ve ileri düğmesi üstte. Satırda avatar, ad, e-posta, roller ve ok. Rol kartında CheckboxListTile, ad, açıklama ve izinler bulunur.
**Akış:** Kullanıcı listesi GET `/admin/users?page=1&limit=50&search={trimmedSearch}` ile yüklenir. Rol ekranı GET `/admin/roles` ve (rota `extra` yoksa) GET `/admin/users?page=N&limit=100` çağrılarıyla katalog ve hedefi bulur; `users[].roles` comma-separated string parse edilir. Kaydet tüm `roleCodes` dizisini tek PUT `/admin/users/:id/roles` çağrısında gönderir. API başarı verirse önceki listeye dön ve arama listesini yenile. Boş seçim gönderilmez.
**Kabul:** Doğrudan id açılışı, değişiklik sonrası yeniden yükleme ve başarısız kayıtta seçimin korunması doğrulanır.

## İzlenebilirlik kaydı

### Yeniden üretim için davranış sözleşmesi

Arama ve rol düzenleme ayrı ekranlardır. Rol ekranında hedef kullanıcı ve katalog yüklenmeden kaydetme açılmaz. Boş seçimde istek gönderme. Sunucu hatasında seçim korunur. Başarıda listeye dönülür.

Görev 05 / Rol yönetimi. Gereksinimi, kullanılan promptu, değişen dosyaları ve gerçekten çalıştırılan kontrolleri docs/07-pdd-traceability.md ile docs/11-pdd-execution-log.md içinde ilişkilendir. Planlanan senaryoları geçmiş test sonucu gibi kaydetme.

[Görev promptu](../prompts/05-role-management.md) · [Ekran envanteri](../04-screen-inventory.md) · [API sözleşmesi](../06-api-contracts.md)
