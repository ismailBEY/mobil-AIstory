# Kullanıcı yönetimi görev promptu

## Amaç ve kapsam

Profil ve öğrenme tercihlerini göster ve düzenle. Rol ataması 05 kapsamındadır.

## Referanslar ve bağlam

Kesinlik, normatif kaynak önceliği ve doğrulama dili için docs/12-prompt-standard.md kurallarını uygula.

Ortak sözleşmeler için [API örnekleri](../16-api-examples.md), [ekran sözleşmeleri](../17-screen-contracts.md), [durum sözleşmeleri](../18-state-contracts.md) ve [üretim sırası](../19-production-sequence.md) belgelerini kullan. Göreve ait rota, veri ve durum ayrıntılarını bu belgedeki kapsamla sınırla.

Önce [gereksinim belgesi](../modules/user-management.md), [kod standardı](../15-coding-standards.md), [UI/UX](../10-ui-ux-guidelines.md), [API](../06-api-contracts.md), [rota envanteri](../04-screen-inventory.md) ve [bağımsız üretim sözleşmesini](../13-independent-reproduction.md) oku.

03 oturumu ve 01 ortak kabuğu gerekir. Özgün uygulama kodunu üretim kaynağı olarak okuma.

## Veri modelleri ve ilişkiler

User: id, username, email, roles, xp, level, streak, preferred_level, native_language, avatar ve created_at alanları taşır. Settings: user_id, preferred_level, native_language, theme ve notifications_enabled taşır. GET yanıtları snake_case, PATCH gövdeleri camelCase'tir. `notifications_enabled` SQLite GET yanıtında 0/1, PostgreSQL GET yanıtında boolean olur; Dart modeli ikisini bool'a normalize eder. PATCH gövdesi her iki sürücüde de JSON boolean gönderir.

## Ekranlar ve kullanıcı akışları

### /profile

`ScreenFrame → ListView → CircleAvatar → ad → e-posta → istatistik kartı`

Avatar yarıçap 36 dp. Kartta XP, Seviye, Günlük seri, Rol. Altında Profili düzenle, Ayarlar, Bildirimler, Öğrenme raporu, admin için Yönetim ve Çıkış yap.

### /profile/edit

`ScreenFrame → Form → kullanıcı adı → Değişiklikleri kaydet`

Mevcut ad alanı doldurulur. Başarıda geri dön; hatada taslağı koru.

### /settings

`ScreenFrame → ListView → seviye → ana dil → tema → SwitchListTile → Ayarları kaydet`

Seviye A1–C1, dil Turkish/English/Spanish/French/German. Tema Sistem/Açık/Koyu.

## İş kuralları

learner/admin düzenleme bağlantılarını görür; viewer/editor profil özetini ve çıkış bağlantısını görür. Profil adını trim sonrası 3–32 doğrula. Ayar PATCH başarılı olduktan sonra GET ile yeniden yükle ve tema sağlayıcısını yenile. Kaydetme sürerken kontrolleri ve düğmeyi kilitle. Başarıda Ayarlar kaydedildi. mesajını göster.

## API ve veri iletişimi

GET `/api/auth/me` → `{ "id":7, "username":"deniz", "email":"deniz@example.com", "xp":100, "level":1, "streak":0, "preferredLevel":"A1", "nativeLanguage":"Türkçe", "roles":["learner"] }`. GET `/api/user/settings` → HTTP 200 `{ "user_id":7, "preferred_level":"B1", "native_language":"Turkish", "theme":"dark", "notifications_enabled":1 }`; Postgres Boolean `true/false` döndürebilir. PATCH `/api/user/settings` `{ "preferredLevel":"B1", "nativeLanguage":"Turkish", "theme":"dark", "notificationsEnabled":true }` → HTTP 200 `{ "message":"Settings updated" }`. PATCH `/api/user/profile` `{ "username":"deniz" }` → HTTP 200 `{ "message":"Profile updated" }`; ardından GET `/api/auth/me` ile oturum kullanıcısını yenile.

`API_BASE_URL` `/api/` ile biter. Dio istek path'leri başında slash olmadan `auth/me`, `user/settings`, `user/profile` olmalı; gerçek URI'de `/api` segmentinin kaybolmadığını doğrula.

## Roller ve erişim

Yetki kodları ve tam rol matrisi [kimlik doğrulama sözleşmesinde](../05-authentication-authorization.md) tanımlıdır. UI görünürlüğü backend authorization yerine geçmez. Her korumalı istek Bearer JWT, endpoint izni ve gerekiyorsa kullanıcı/kaynak sahipliğiyle doğrulanır.

### Bu göreve özel rol sınırı

Profil ve ayarlar yalnız learner/admin ekranlarında düzenlenir. viewer/editor profili okuyabilir ancak düzenleme ve ayar bağlantıları gösterilmez. API, authenticated kullanıcının kendi kaydını `request.authUserId` üzerinden hedefler; istemciden userId kabul edip başka hesap güncelleme. Avatar düzenleme bu görevde yoktur; yalnız avatar URL/base64 alanı gelirse güvenli biçimde göster veya baş harf avatarına dön.
## Doğrulama ve hata davranışı

Ayarlar yükleniyor → form hazır → değiştirildi → kaydediliyor. Başarıda sunucu değerlerini yeniden al. Hata halinde değiştirilen alanları koru. Profil düzenlemesi başarıda geri döner.


## Modüller arası ilişkiler

03 oturumu ve 01 ortak kabuğu gerekir.

## Mimari ve kodlama kuralları

| Dosya | Sınıf veya yöntem sözleşmesi | Sorumluluk |
|---|---|---|
| `lib/src/screens/account_screens.dart` | `ProfileScreen, EditProfileScreen, SettingsScreen` | Profil, düzenleme ve ayar ekranları. |
| `lib/src/screens/account_screens.dart` | `loadSettings() → Future<void>; saveSettings() → Future<void>` | GET yanıtını forma aktarır, PATCH sonrası yeniden yükler. |
| `lib/src/auth/auth_controller.dart` | `reloadSession() → Future<void>` | Profil değişince güncel kullanıcıyı yayınlar. |

İmzalar yeni üretim için hedef sözleşmedir. Aynı sorumluluktaki yöntemleri ilgili sınıfta tut; ayrı bir global durum oluşturma. Widget geçici form durumunu, Riverpod ortak oturum durumunu yönetir. Asenkron işlem tamamlandığında widget hâlâ bağlıysa görünümü güncelle. Controller kaynaklarını dispose et.

## Test senaryoları

| Başlangıç | Eylem | Beklenen sonuç |
|---|---|---|
| Ad ab | Kaydet | Alan hatası, PATCH yok. |
| B1 ve Koyu | Kaydet, ekranı yeniden aç | B1 ve Koyu seçili. |
| Profil kaydı başarısız | Kaydet | Taslak korunur, geri dönülmez. |
| Ayarlar PATCH başarılı | Tekrar yükle | PATCH sonrası GET yapılır; sunucu değerleri kontrollerde görünür. |
| Profil PATCH 409 | Aynı kullanıcı adı | Türkçe hata gösterilir, taslak kalır ve geri dönülmez. |
| viewer/editor profili | Profil aç | Özet ve Çıkış yap görünür; düzenleme/ayar bağlantıları görünmez. |
| Oturum yok veya izinsiz | Ayar GET/PATCH isteği | 401/403 döner, özel kullanıcı verisi yanıtlanmaz. |

### Uygulama ayrıntısı

SettingsScreen ilk GET tamamlanana kadar kontrolleri açmaz. Dropdown initialValue sunucudan gelir. Kaydet düğmesi ve dört kontrol yalnız PATCH sırasında kilitlenir. PATCH başarı verince GET ile yeniden yükle, ardından Ayarlar kaydedildi. göster. Yeniden açılışta GET sonucu esas alınır. Profilde geri dönüş/iptal PATCH göndermez.

### Profil ve ayar durum sözleşmesi
Settings alanları preferredLevel:String, nativeLanguage:String, theme:String, notificationsEnabled:bool. GET yanıtı snake_case alanlarından dönüştürülür. SettingsScreen.loadSettings() → Future<void>, saveSettings() → Future<void>. EditProfileScreen.saveProfile(String username) → Future<void>. Oturum yenilemesi authControllerProvider üzerinden yapılır.
İlk yüklemede form kapalıdır. Başarılı yüklemede seçiciler sunucu değerleriyle doldurulur. Kullanıcı değişikliği yalnız yerel taslağı günceller. Kaydet sırasında düğme kapanır. Başarıda ayarlar tekrar GET ile okunur. Hata halinde taslak ve seçimler korunur.
Profilde kaydetme başarılıysa /auth/me ile kullanıcı yenilenir ve önceki ekrana dönülür. Geri tuşuyla iptal PATCH üretmez. B1, dark ve kapalı bildirim seçimiyle yeniden açılışta üç değer de korunmalıdır.

### Durum sahibi ve veri örneği

SettingsScreen yerel Settings taslağı tutar. Profil güncellemesi authControllerProvider üzerinden oturum özetini yeniler. GET tamamlanmadan varsayılan seçimleri kaydetme.

GET /api/user/settings için kısaltılmış örnek yanıt

```json
{
  "preferred_level": "B1",
  "native_language": "Turkish",
  "theme": "dark",
  "notifications_enabled": 1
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

Görev 04 için gereksinimi, değişen dosyaları, çalıştırılan testleri ve açık işleri docs/07-pdd-traceability.md ile docs/11-pdd-execution-log.md içinde ilişkilendir.
