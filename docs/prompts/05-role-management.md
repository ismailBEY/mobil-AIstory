# Rol yönetimi görev promptu

## Amaç ve kapsam

Yönetici kullanıcı aramasını ve rol atamasını gerçekleştirir.

## Referanslar ve bağlam

Kesinlik, normatif kaynak önceliği ve doğrulama dili için docs/12-prompt-standard.md kurallarını uygula.

Ortak sözleşmeler için [API örnekleri](../16-api-examples.md), [ekran sözleşmeleri](../17-screen-contracts.md), [durum sözleşmeleri](../18-state-contracts.md) ve [üretim sırası](../19-production-sequence.md) belgelerini kullan. Göreve ait rota, veri ve durum ayrıntılarını bu belgedeki kapsamla sınırla.

Önce [gereksinim belgesi](../modules/role-management.md), [kod standardı](../15-coding-standards.md), [UI/UX](../10-ui-ux-guidelines.md), [API](../06-api-contracts.md), [rota envanteri](../04-screen-inventory.md) ve [bağımsız üretim sözleşmesini](../13-independent-reproduction.md) oku.

03 oturum ve 02 rol verileri gerekir. Özgün uygulama kodunu üretim kaynağı olarak okuma.

## Veri modelleri ve ilişkiler

AdminUser: id int, username/email String, roles API'de comma-separated String (ör. `learner,editor`) ve istemci modelinde trim edilerek List<String>. Role: code, name, description String, permissions List<String>. Seçim Set<String> olarak tutulur. GET users yanıtı `{page,limit,users}` biçimindedir; varsayılan limit 20, izinli 1–100.

## Ekranlar ve kullanıcı akışları

### /admin/users

`ScreenFrame → arama alanı ve ileri düğmesi → kullanıcı kartları`

Enter veya ileri aramayı başlatır. Kartta avatar, ad, e-posta, roller ve ok.

### /admin/users/:id/roles

`ScreenFrame → Kullanıcı: {ad} → CheckboxListTile kartları → Rolleri kaydet`

Kartta rol adı, açıklama, izin listesi. Mevcut roller işaretli gelir.

## İş kuralları

Doğrudan rota extra olmadan açılırsa `GET admin/users?page=N&limit=100` çağrısıyla sayfaları sırayla tara; hedef id bulunursa dur, son sayfada (100'den az satır) bulunamazsa kullanıcı bulunamadı durumunu göster. Hedef bulunmadan kaydetmeyi açma. En az bir rol seçilir. Başarıda liste ekranına dönüp önceki aramayı yeniden yükle, hatada seçimi koru.

## API ve veri iletişimi

GET `/api/admin/users?page=1&limit=50&search=deniz` → HTTP 200 `{ "page":1,"limit":50,"users":[{"id":12,"username":"deniz","email":"deniz@example.com","created_at":"2027-01-02T00:00:00Z","roles":"learner,editor"}] }`. `roles` stringi virgülle ayrılır. Sınırlar: page en az 1; limit varsayılan 20, 1–100 arası; search trim edilip en çok 80 karakter kullanılır; sistem id=0 listelenmez. GET `/api/admin/roles` → HTTP 200 rol dizisi; her satırda code,name,description,permissions:String[] bulunur. PUT `/api/admin/users/12/roles` `{ "roleCodes":["learner","editor"] }` → HTTP 200 `{ "userId":12,"roles":["learner","editor"] }`.

Endpoint yolları `API_BASE_URL` sonundaki `/api/` altında `admin/users`, `admin/roles` ve `admin/users/:id/roles` biçiminde başında slash olmadan çağrılır. Rol atama tek DB transaction içinde önce hedef kullanıcının mevcut rollerini siler, sonra tüm yeni rolleri `assigned_by` ile ekler.

## Roller ve erişim

Yetki kodları ve tam rol matrisi [kimlik doğrulama sözleşmesinde](../05-authentication-authorization.md) tanımlıdır. UI görünürlüğü backend authorization yerine geçmez. Her korumalı istek Bearer JWT, endpoint izni ve gerekiyorsa kullanıcı/kaynak sahipliğiyle doğrulanır.

### Bu göreve özel rol sınırı

Yalnız admin yönetim rotalarını görür. `user:read`, `role:read` ve `role:assign` izinlerini ayrı uygula; UI route guard sunucu denetiminin yerine geçmez. Yönetici kendi admin rolünü kaldıramaz (409). Atanan role code'lar bilinmeyen veya boşsa 400; hedef kullanıcı yoksa 404; yetki yoksa 403; token yok/geçersizse 401.
## Doğrulama ve hata davranışı

Liste yükleniyor → sonuç veya boş. Rol ekranı hedef ve katalog hazır olmadan kaydedilemez. Yerel seçim → kaydediliyor → başarıda geri dönüş. Hata halinde seçim korunur.


## Modüller arası ilişkiler

03 oturum ve 02 rol verileri gerekir.

## Mimari ve kodlama kuralları

| Dosya | Sınıf veya yöntem sözleşmesi | Sorumluluk |
|---|---|---|
| `lib/src/screens/admin_screens.dart` | `AdminUsersScreen, AdminUserRolesScreen` | Liste ve rol düzenleme ekranları. |
| `lib/src/screens/admin_screens.dart` | `loadUsers(String search) → Future<void>; loadTargetUser(int id) → Future<User>` | Aramada sayfalı listeyi, doğrudan rotada hedef kullanıcıyı yükler. |
| `lib/src/screens/admin_screens.dart` | `loadRoles() → Future<void>; saveRoles(Set<String> roleCodes) → Future<void>` | Kataloğu yükler ve seçili rol kümesini kaydeder. |

İmzalar yeni üretim için hedef sözleşmedir. Aynı sorumluluktaki yöntemleri ilgili sınıfta tut; ayrı bir global durum oluşturma. Widget geçici form durumunu, Riverpod ortak oturum durumunu yönetir. Asenkron işlem tamamlandığında widget hâlâ bağlıysa görünümü güncelle. Controller kaynaklarını dispose et.

## Test senaryoları

| Başlangıç | Eylem | Beklenen sonuç |
|---|---|---|
| Hedef 12, learner | Doğrudan rol rotasını aç | learner seçili gelir. |
| İki rol seçili | Kaydet ve yeniden aç | İki rol kalıcı görünür. |
| Boş seçim | Kaydet | İstek yok, uyarı görünür. |
| Kayıt başarısız | Kaydet | Seçimler korunur. |
| learner token | `/api/admin/users` çağır | 403; kullanıcı listesi dönmez. |
| admin token, kendi id'si ve roleCodes içinde admin yok | PUT rol atama | 409; mevcut atama değişmeden kalır. |
| admin token, bilinmeyen role code | PUT rol atama | 400; mevcut roller transaction ile değişmez. |
| admin token, var olmayan kullanıcı id | PUT rol atama | 404; rol tablosu değişmez. |
| Katalog veya kullanıcı yüklenemedi | Rol ekranı aç | Retry görünür; kullanıcı hedefi ve katalog gelmeden seçim/kayıt açılmaz. |

### Uygulama ayrıntısı

GET users yanıtındaki users dizisi ve sayfalama bilgisini ayrı oku. Arama değiştirildiğinde Enter ile page=1 gönder. Doğrudan id aramasında sayfaları sırayla yükle ve eşleşmede dur. permissions dizisi kart altında satırlara bölünür.

### Yönetim ekranı durum sözleşmesi
AdminUser alanları id:int, username:String, email:String, roles:List<String>. Role alanları code:String, name:String, description:String, permissions:List<String>. AdminUserRolesScreen hedef id:int alır. selectedRoleCodes:Set<String> yalnız form durumudur.
loadUsers(String search,int page) → Future<List<AdminUser>>, loadRoles() → Future<List<Role>>, loadTargetUser(int id) → Future<AdminUser>, saveRoles(int id,Set<String> roleCodes) → Future<void>.
Arama Enter ile page=1 başlatır. Rol rotası doğrudan açılırsa katalog ve sayfalı kullanıcı listesi yüklenir. İkisi hazır olmadan checkbox ve kaydet etkinleşmez. Hedef bulunamazsa hata ve geri dön gösterilir. Kaydet tüm seçimi tek PUT ile gönderir. Başarıda önceki arama yenilenir; hatada seçim korunur.
Test örneği: id=12 için learner ve editor seçilip kaydedilirse bir PUT içinde iki kod bulunur. Boş seçimde PUT sayısı 0 olur. Yeniden açılışta seçim sunucudan gelir.

### Durum sahibi ve veri örneği

AdminUserRolesScreen selectedRoleCodes Set<String> tutar. loadRoles ve loadTargetUser tamamlanınca seçim başlatılır. Kayıt hatasında yerel küme korunur.

GET /api/admin/roles için kısaltılmış örnek yanıt

```json
[
  {
    "code": "learner",
    "name": "Learner",
    "description": "Öğrenci",
    "permissions": [
      "story:create"
    ]
  }
]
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

Görev 05 için gereksinimi, değişen dosyaları, çalıştırılan testleri ve açık işleri docs/07-pdd-traceability.md ile docs/11-pdd-execution-log.md içinde ilişkilendir.
