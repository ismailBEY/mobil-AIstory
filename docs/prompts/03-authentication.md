# Kimlik doğrulama görev promptu

## Amaç ve kapsam

Kayıt, giriş, oturum geri yükleme ve çıkış akışlarını oluştur. Profil düzenleme 04 kapsamındadır.

## Referanslar ve bağlam

Kesinlik, normatif kaynak önceliği ve doğrulama dili için docs/12-prompt-standard.md kurallarını uygula.

Ortak sözleşmeler için [API örnekleri](../16-api-examples.md), [ekran sözleşmeleri](../17-screen-contracts.md), [durum sözleşmeleri](../18-state-contracts.md) ve [üretim sırası](../19-production-sequence.md) belgelerini kullan. Göreve ait rota, veri ve durum ayrıntılarını bu belgedeki kapsamla sınırla.

Önce [gereksinim belgesi](../modules/authentication.md), [kod standardı](../15-coding-standards.md), [UI/UX](../10-ui-ux-guidelines.md), [API](../06-api-contracts.md), [rota envanteri](../04-screen-inventory.md) ve [bağımsız üretim sözleşmesini](../13-independent-reproduction.md) oku.

01 ortak kabuk ve 02 veri temeli hazır olmalı. Özgün uygulama kodunu üretim kaynağı olarak okuma.

## Veri modelleri ve ilişkiler

SessionUser: `id:int`, `username:String`, `email:String?`, `roles:List<String>`, `xp:int`, `level:int`, `streak:int`, `preferredLevel:String`, `nativeLanguage:String`. AuthState: `status:AuthStatus`, `user:SessionUser?`, `error:String?`. Yerel oturum değeri `auth_token` anahtarındadır. Yeni kayıt varsayılanları `preferredLevel=A1`, `nativeLanguage=Türkçe`, `level=1`, `streak=0`, `xp=100`, role `learner` olur.

## Ekranlar ve kullanıcı akışları

### /login

`SafeArea → Center → SingleChildScrollView → ConstrainedBox(maxWidth:440) → Form → Column`

Üstte 68×68 dp açık yeşil (`#E5F0E8`) kitap alanı, 22 dp köşe ve ortalı 34 dp `auto_stories_rounded` ikon bulunur. Ardından 28 dp boşluk ve 34 sp, 800 ağırlık, 1.08 satır yüksekliği, -1.1 harf aralıklı iki satır başlık `İngilizceyi / hikâyelerle keşfet`. Açıklama 15 sp, 1.45 satır yüksekliği, blueGrey 600 olur; başlık-açıklama arası 12 dp, açıklama-sonraki alan arası 30 dp.

### Giriş alanları

`Column → kullanıcı adı veya e-posta → şifre → Giriş yap → kayıt bağlantısı`

Açıklama Seviyene uygun hikâyelerle her gün biraz daha ilerle. Alanlar 14 dp aralıklı. Şifrede göz düğmesi. Butondan önce 22 dp, bağlantıdan önce 12 dp.

### /register

`Aynı form → kullanıcı adı → e-posta → şifre → Hesap oluştur`

Kayıt modunda başlık `Yeni bir sayfa aç.`, açıklama `Hesabını oluştur, öğrenme yolculuğuna başla.` olur. Başarıda parola alanını temizle, `/login` moduna dön ve kayıt başarılı mesajı göster.

## İş kuralları

Başlık ağırlığı 800, satır yüksekliği 1.08, harf aralığı -1.1. Açıklama 1.45 satır yüksekliği ve blueGrey 600. Kitap alanı 22 dp köşe. Kullanıcı adı 3–32, e-posta geçerli biçimde, parola 6–128 karakter olmalıdır. Gönderim sırasında düğme ve form geçişi kapalı. Başarılı kayıtta parola temizlenir. Yalnız uygulama açılışındaki oturum kontrolü router durumunu `loading` yapıp splash gösterir; kullanıcı giriş gönderirken formun yerel `busy` durumu kullanılır ve ekran splash'e yönlendirilmez. Ağ hatasında yeniden deneme sun.

## API ve veri iletişimi

POST /api/auth/register `{ "username":"deniz", "email":"deniz@example.com", "password":"example123", "nativeLanguage":"Türkçe" }` → HTTP 201 `{ "message":"User registered successfully", "userId":7, "roles":["learner"] }`; token dönmez. POST `/api/auth/login` `{ "username":"deniz", "password":"example123" }` → HTTP 200 `{ "token":"<oturum>", "user":{ "id":7, "username":"deniz", "email":"deniz@example.com", "xp":100, "level":1, "preferred_level":"A1", "native_language":"Türkçe", "streak":0, "roles":["learner"] } }`. Login username veya e-posta kabul eder. GET `/api/auth/me` JWT ile `id,username,email,xp,level,streak,native_language,preferred_level,avatar,created_at,roles` döndürür. Token JWT `{id,username}` claim'leriyle bir gün geçerlidir.

API istemcisinin base URL'si `/api/` ile bitiyorsa istek yollarında baştaki `/` kullanılmaz: `auth/login`, `auth/register`, `auth/me`. Testte gerçek oluşturulan URI'nin `/api/auth/login` ve benzerleri olduğu doğrulanır. Register/login isteğine daha önce saklanmış Bearer token eklenmez.

## Roller ve erişim

Yetki kodları ve tam rol matrisi [kimlik doğrulama sözleşmesinde](../05-authentication-authorization.md) tanımlıdır. UI görünürlüğü backend authorization yerine geçmez. Her korumalı istek Bearer JWT, endpoint izni ve gerekiyorsa kullanıcı/kaynak sahipliğiyle doğrulanır.

### Bu göreve özel rol sınırı

Register yalnız learner rolünü verir. Login kullanıcı adı veya e-posta kabul eder. Token `auth_token` anahtarıyla `flutter_secure_storage` içinde saklanır. Çıkış tokenı siler. Kayıt doğrulama ve yinelenen username/email HTTP 400; hatalı giriş HTTP 400; eksik/geçersiz/sona ermiş token HTTP 401 döndürür. API hata gövdesi `{ "error":"..." }` biçimindedir. Formda Türkçe ve alanı koruyan hata göster.
## Doğrulama ve hata davranışı

Form boş → yerel doğrulama → gönderiliyor → başarı veya hata. Hata halinde alanlar korunur. Oturum geri yüklemede bağlantı hatası yeniden denemeye, geçersiz oturum girişe gider.


## Modüller arası ilişkiler

01 ortak kabuk ve 02 veri temeli hazır olmalı.

## Mimari ve kodlama kuralları

| Dosya | Sınıf veya yöntem sözleşmesi | Sorumluluk |
|---|---|---|
| `lib/src/auth/auth_repository.dart` | `register(String username, String email, String password) → Future<void>; login(String username, String password) → Future<SessionUser>` | Kayıt ve giriş isteklerini yapar, oturum bilgisini yerel depoya yazar. |
| `lib/src/auth/auth_controller.dart` | `restoreSession() → Future<void>; logout() → Future<void>` | AuthStatus ve kullanıcıyı yönetir. authControllerProvider oturum değişimini yayınlar. |
| `lib/src/auth/login_screen.dart` | `_submitForm() → Future<void>; build(BuildContext context) → Widget` | Giriş ve kayıt formunu gösterir. TextEditingController nesnelerini dispose eder. |

İmzalar yeni üretim için hedef sözleşmedir. Aynı sorumluluktaki yöntemleri ilgili sınıfta tut; ayrı bir global durum oluşturma. Widget geçici form durumunu, Riverpod ortak oturum durumunu yönetir. Asenkron işlem tamamlandığında widget hâlâ bağlıysa görünümü güncelle. Controller kaynaklarını dispose et.

## Test senaryoları

| Başlangıç | Eylem | Beklenen sonuç |
|---|---|---|
| Boş kayıt | Hesap oluştur | Alan hataları görünür, POST sayısı 0. |
| Geçerli kayıt | Gönder | /login açılır, parola temizlenir. |
| Geçerli giriş | Gönder ve uygulamayı yeniden aç | /dashboard açılır, oturum geri yüklenir. |
| Bağlantı hatası | Giriş gönder | Form korunur ve hata görünür. |
| Çıkış | Çıkış yap ve geri dön | /login görünür, özel ekran açılmaz. |
| API base URL `https://host/api/` | Login isteği gönder | Tam URI `https://host/api/auth/login` olur. |
| /auth/me geçici ağ hatası | Uygulamayı yeniden aç | Token silinmez, oturum doğrulanana veya kullanıcı yeniden deneyene kadar splash/retry görünür. |

### Uygulama ayrıntısı

AuthRepository.login(username, password) başarılı girişten sonra SessionUser döndürür. AuthController.restoreSession() okumadan önce loading durumuna geçer ve /auth/me tamamlanınca signedIn olur. Bağlantı hatasında Tekrar dene aynı oturumu yeniden kontrol eder. Form tek istek gönderir.

### Sınıf ve durum sözleşmesi
SessionUser alanları id:int, username:String, email:String?, roles:List<String>, xp:int, streak:int, preferredLevel:String. AuthState alanları status:AuthStatus, user:SessionUser?, error:String?. authControllerProvider tek oturum sahibidir. AuthRepository.login(String username,String password) → Future<SessionUser>, register(String username,String email,String password) → Future<void>, restoreSession() → Future<SessionUser?>, logout() → Future<void>.
AuthController.restoreSession() önce loading yayınlar. Yerel oturum yoksa signedOut, /auth/me başarılıysa signedIn. Bağlantı hatasında yeniden deneme görünür, oturum kontrolü tamamlanmadan dashboard açılmaz. LoginScreen.initiallyRegistering:bool form türünü belirler.
_formKey ve metin denetleyicileri ekran yaşam süresine aittir. _submitForm() → Future<void> doğrular, busy durumunu açar, tek istek gönderir. Başarıda kayıt /login açar, giriş oturum durumunu günceller. Hata formu korur. dispose tüm denetleyicileri kapatır.
Test örneği: geçerli kayıt bir POST üretir, giriş formu açılır. Başarısız girişte girilen kullanıcı adı kalır, dashboard açılmaz. Yeniden başlatmada /auth/me tamamlanınca dashboard görünür.

### Durum sahibi ve veri örneği

authControllerProvider: AuthState ortak oturumu tutar. LoginScreen busy ve form alanlarını yerel tutar. Başarılı girişte controller user değerini yayınlar.

GET /api/auth/me için kısaltılmış örnek yanıt

```json
{
  "id": 7,
  "username": "deniz",
  "email": "deniz@example.com",
  "roles": [
    "learner"
  ],
  "xp": 100,
  "streak": 0
}
```

Eksik veya null alanları veri modelindeki varsayılanlarla ele al. Zorunlu kimlik veya sonuç yoksa işlemi başlatma.

## Kabul ölçütleri

Yukarıdaki senaryoların görünür sonucu ve istek sayısı doğrulanır. Başarılı, başarısız ve çalıştırılmamış kontroller ayrı kaydedilir. Örnek API testi canlı servis doğrulaması sayılmaz.

## Uygulama talimatı

1. Bağımlılıkları ve ilgili modülü oku.
2. Dosya sorumluluklarını ve yöntem imzalarını uygula.
3. Ekran ağacını, durumları ve veri bağlantılarını kur.
4. Test senaryolarını çalıştır, sonuçları kaydet.
5. Kapsam dışı özelliği ekleme. İzlenebilirlik kaydını güncelle.

## İzlenebilirlik kaydı

Görev 03 için gereksinimi, değişen dosyaları, çalıştırılan testleri ve açık işleri docs/07-pdd-traceability.md ile docs/11-pdd-execution-log.md içinde ilişkilendir.
