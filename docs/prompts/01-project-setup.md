# Proje kurulumu görev promptu

## Amaç ve kapsam

Flutter uygulamasının ortak kabuğunu ve Node servis başlangıcını kur. Özellik ekranlarını ilgili görevler sağlar.

## Referanslar ve bağlam

Kesinlik, normatif kaynak önceliği ve doğrulama dili için docs/12-prompt-standard.md kurallarını uygula.

Ortak sözleşmeler için [API örnekleri](../16-api-examples.md), [ekran sözleşmeleri](../17-screen-contracts.md), [durum sözleşmeleri](../18-state-contracts.md) ve [üretim sırası](../19-production-sequence.md) belgelerini kullan. Göreve ait rota, veri ve durum ayrıntılarını bu belgedeki kapsamla sınırla.

Önce [gereksinim belgesi](../01-project-overview.md), [kod standardı](../15-coding-standards.md), [UI/UX](../10-ui-ux-guidelines.md), [API](../06-api-contracts.md), [rota envanteri](../04-screen-inventory.md) ve [bağımsız üretim sözleşmesini](../13-independent-reproduction.md) oku.

Başlangıç görevi. 02 veri temelini, 03 oturumu, 04–09 ve 12–13 özellikleri bunun üzerine kurar. Özgün uygulama kodunu üretim kaynağı olarak okuma.

## Veri modelleri ve ilişkiler

AuthState: status loading/signedOut/signedIn, user nullable. User: id int, username String, roles List<String>, xp int, streak int, preferred_level String. Rota kimlikleri URL içinde String olur.

`main()` içinde `WidgetsFlutterBinding.ensureInitialized()` çağrısını `ProviderScope` öncesinde yap. Ortak Dio istemcisi `API_BASE_URL` değerini `String.fromEnvironment` ile alır; değer sonundaki `/` karakterini tekilleştir. Varsayılan Android emülatör adresi `http://10.0.2.2:5000/api/`, web adresi `http://localhost:5000/api/` olur. İstek yolları başında `/` olmadan (`health`, `auth/login`) verilir; `/api/health` tam adresi korunmalıdır. Token anahtarı `auth_token` ve secure storage provider ortak tek tanımdır.

## Ekranlar ve kullanıcı akışları

### /splash

`Ortada yükleme göstergesi`

Oturum yüklenirken bekle; sonuçta /login veya /dashboard aç.

### ShellRoute

`SafeArea → gövde → NavigationBar`

Ana Sayfa, Hikâye Üret, Kitaplık, Keşfet, Profil. viewer/editor yalnız Ana Sayfa, Keşfet, Profil görür.

### /forbidden

`AppBar → açıklama → Ana sayfaya dön`

İzinli ana ekrana dönüş. Bilinmeyen rota için bulunamadı görünümü.

## İş kuralları

Tema #F7F7F2 zemin, #236B4A vurgu, #16251F metin. Alan dolgusu #F6F7F4, 16 dp köşe, 54 dp düğme. ScreenFrame gövdesi en çok 900 dp. Sekmeyi URI yolundan türet; alt yol da eşleşir. API_BASE_URL derleme parametresi Android emülatörde 10.0.2.2:5000/api, webde localhost:5000/api adresini değiştirebilir. Yerel adresi uzak ortam için varsayma.

## API ve veri iletişimi

GET /api/health → {"status":"ok"}. Özellik istekleri ortak istemciden geçer. Bağlantı yoksa ortak hata paneli ve Tekrar dene göster.

Uygulama açılış testi yalnızca HTTP 200 görmeyi değil, Dio'nun oluşturduğu tam URI'nin `.../api/health` olduğunu da doğrular. `/api` önekini düşüren veya iki kez ekleyen istek kabul edilmez. `GoRouter` provider yeniden üretildiğinde eski router `ref.onDispose` ile kapatılır. `HomeShell` auth provider'ını izler; menü sabit local auth değerinden türetilmez. `/dashboard` başlangıç rotasıdır; oturum `loading` iken `/splash`, oturumsuzken `/login` gösterilir.

## Roller ve erişim

Yetki kodları ve tam rol matrisi [kimlik doğrulama sözleşmesinde](../05-authentication-authorization.md) tanımlıdır. UI görünürlüğü backend authorization yerine geçmez. Her korumalı istek Bearer JWT, endpoint izni ve gerekiyorsa kullanıcı/kaynak sahipliğiyle doğrulanır.

### Bu göreve özel rol sınırı

Bu görevde signed-out kullanıcı /login ve /register görür. learner/admin için beş alt sekme; viewer/editor için Ana Sayfa, Keşfet ve Profil göster. Route guard backend izninin yerine geçmez.
## Doğrulama ve hata davranışı

Router oturum değişiminde yeniden değerlendirilir. loading → splash, signedOut → login, signedIn → dashboard. Sekme değişimi yeni oturum oluşturmaz.


## Modüller arası ilişkiler

Başlangıç görevi. 02 veri temelini, 03 oturumu, 04–09 ve 12–13 özellikleri bunun üzerine kurar.

## Mimari ve kodlama kuralları

| Dosya | Sınıf veya yöntem sözleşmesi | Sorumluluk |
|---|---|---|
| `lib/main.dart` | `main() → void` | ProviderScope içinde EnglishStoriesApp başlatır. |
| `lib/src/app.dart` | `EnglishStoriesApp.build(BuildContext context, WidgetRef ref) → Widget` | MaterialApp.router ve ortak tema. |
| `lib/src/app_router.dart` | `buildRouter(AuthState auth) → GoRouter` | Rota envanterini ve oturum durumuna göre yönlendirmeyi kurar. |
| `lib/src/home/home_shell.dart` | `HomeShell.build(BuildContext context, WidgetRef ref) → Widget` | Rol bazlı NavigationBar ve seçili sekme. |
| `lib/src/screens/shared.dart` | `ScreenFrame, LoadingPanel, ErrorPanel, EmptyPanel` | Ortak gövde ve durum bileşenleri. |
| `lib/src/core/api_client.dart` | `ApiClient` | Dio örneğini ve API_BASE_URL yapılandırmasını sağlar. |

İmzalar yeni üretim için hedef sözleşmedir. Aynı sorumluluktaki yöntemleri ilgili sınıfta tut; ayrı bir global durum oluşturma. Widget geçici form durumunu, Riverpod ortak oturum durumunu yönetir. Asenkron işlem tamamlandığında widget hâlâ bağlıysa görünümü güncelle. Controller kaynaklarını dispose et.

## Test senaryoları

| Başlangıç | Eylem | Beklenen sonuç |
|---|---|---|
| Oturum yok | Uygulamayı aç | /login görünür. |
| learner ve viewer ayrı oturumlar | Alt menüyü aç | learner 5, viewer 3 hedef görür. |
| /library/12 | Geri dön ve sekme seç | Kitaplık seçili kalır; geri dönüş listeye gider. |
| API_BASE_URL `http://host/api/` | health isteği gönder | Oluşan URI `http://host/api/health` olur; `/api` kaybolmaz ve yinelenmez. |
| Auth state değişir | signedOut → signedIn | Router yeniden yönlendirir, eski router dispose edilir ve özel ekran açılır. |

### Uygulama ayrıntısı

Ortak bileşenleri kur, özellik ekranlarının iş mantığını ilgili görevlere bırak. Henüz uygulanmayan rota için görev adını gösteren geçici ekran kullan ve ilgili görevde değiştir. Rota kimliğini String olarak oku ve isteğe geçmeden önce doğrula.

### Uygulama durumu ve rota aktarımı
AuthState başlangıçta loading olur. Router tek oturum kaynağını izler. loading sırasında splash, signedOut durumunda login, signedIn durumunda dashboard açılır. Sekme değişiminde URI kullanılır. Ayrıntı rotası kimliği String olarak alır, pozitif int değerine dönüştürür. Eksik veya geçersiz kimlikte bulunamadı gösterilir. Ayrıntı, önceki ekranın extra verisine ihtiyaç duymadan açılır.
NavigationBar seçimi yol sınırına göre yapılır. /library/search ve /library/12 Kitaplık seçimini korur. /explore/12 Keşfet seçimini korur. Ek sayfalar push ile açılır ve pop önceki listeyi korur.
Test örneği: learner ile /library/12 açıldığında Kitaplık seçili olur, geri dönünce liste görünür. /library/abc açıldığında ayrıntı isteği yapılmaz.

### Durum sahibi ve veri örneği

appRouterProvider: GoRouter ortak oturum değişimini izler. HomeShell yalnız seçili rota durumunu tutar.

GET /api/health için kısaltılmış örnek yanıt

```json
{
  "status": "ok"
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

Görev 01 için gereksinimi, değişen dosyaları, çalıştırılan testleri ve açık işleri docs/07-pdd-traceability.md ile docs/11-pdd-execution-log.md içinde ilişkilendir.
