# Proje kurulumu görev promptu

## Amaç ve kapsam

English Stories adlı Flutter mobil istemcisini ve Node.js REST servisini kur. Öğrenci hikâye üretir, okur, test çözer; kitaplık, keşif ve profil arasında dolaşır. Kelime kartları, Word Mastery ve cümle yapısı kategorilerini ekleme.

## Referanslar ve bağlam

docs/01-project-overview.md, docs/02-technical-architecture.md, docs/04-screen-inventory.md, docs/10-ui-ux-guidelines.md. Başlamadan önce belirtilen kaynakları oku. İlgili ortak sözleşmeler docs/03-database-design.md, docs/04-screen-inventory.md ve docs/06-api-contracts.md içindedir.

Bağımsız üretimde docs/13-independent-reproduction.md sözleşmesini uygula. Özgün kodu kaynak olarak okuma.

Kod standardı docs/15-coding-standards.md, görünüm docs/10-ui-ux-guidelines.md içindedir.

## Veri modelleri ve ilişkiler

Mobil oturum durumu loading/signedOut/signedIn, kullanıcı haritası id, username, roles, xp, streak ve preferred_level alanlarını taşır. Hikâye kimliği rotalarda metin, API kayıtlarında sayısaldır. API yanıtlarını ortak asMap/asMapList yardımcılarıyla dönüştür.

## Ekranlar ve kullanıcı akışları

Material 3 açık tema kullan. Arka plan #F7F7F2, vurgu #236B4A, metin #16251F, giriş alanı #F6F7F4 olsun. Alan ve dolu buton köşesi 16, buton minimum yüksekliği 54. /splash oturum yükler, /login ve /register herkese açıktır. Shell altında Ana Sayfa, Hikâye Üret, Kitaplık, Keşfet, Profil sırasını kullan. ScreenFrame başlığı ve en çok 900 genişlikli gövdeyi sağlar.

Ortak görünüm için Material 3, #F7F7F2 arka plan ve #236B4A vurgu kullan. ScreenFrame başlığı ve gövdeyi düzenler. Ağ çağrısında yükleniyor, boş, hata ve başarı durumlarını ayrı göster. Metinleri kaydırılabilir tut, ikon düğmelerine açıklama ekle.

### Başlangıç sırası
1. main.dart içinde runApp(ProviderScope(child: EnglishStoriesApp())) ile başlat.
2. MaterialApp.router başlığını English Stories yap, debug şeridini kapat. Temayı ThemeData ve ColorScheme.fromSeed ile kur.
3. ShellRoute altında SafeArea gövdesi ve NavigationBar kullan. Seçili sekmeyi yol eşitliği veya alt yol ön ekiyle belirle. Örneğin /library/12, Kitaplık sekmesini seçer.

## İş kuralları

learner ve admin beş menüyü görür. Diğer roller Ana Sayfa, Keşfet ve Profil görür. Oturum açılınca /dashboard, oturum yokken /login açılır. /forbidden erişim uyarısı ve ana sayfaya dönüş sunar. Mobilde tek sütun ve kaydırılabilir form kullan.

## API ve veri iletişimi

API_BASE_URL derleme parametresini destekle. Web varsayılanı http://localhost:5000/api, Android emülatörü http://10.0.2.2:5000/api. Fiziksel cihaz için erişilebilir sunucu adresi verilir. GET /api/health servis durumunu {status:"ok"} ile bildirir. Dio bağlantı süresi 15 sn, yanıt süresi 9 dakika olsun.

### Ortam ve görünüm örneği
- /dashboard → Ana Sayfa seçili. /explore/12 → Keşfet seçili.
- ScreenFrame AppBar başlığını kalın gösterir, gövdeyi ortalar ve en çok 900 dp genişlik verir.
- Giriş formu 440 dp ile sınırlıdır. Buton köşesi 16 dp, yüksekliği en az 54 dp olur.
- README içinde yerel backend ve emülatör başlatma adımlarını ayrı göster. Android için 10.0.2.2, web için localhost kullan.

## Roller ve erişim

viewer ve editor kişisel öğrenme menülerini görmez; editor topluluk moderasyonuna, admin yönetim ekranına erişir. Menü görünürlüğü sunucunun işlem izinlerini değiştirmez.

## Doğrulama ve hata davranışı

LoadingPanel bekleme simgesi ve metin, ErrorPanel bulut simgesi ve Tekrar dene, EmptyPanel başlık ve açıklama gösterir. İşlem geri bildirimi SnackBar ile verilir. Klavye açıldığında giriş formu kaydırılabilir kalır.

## Modüller arası ilişkiler

AuthController oturum durumunu, appRouterProvider yönlendirmeyi, HomeShell menüyü belirler. Diğer modüller ortak ScreenFrame ve Dio istemcisini kullanır.

## Mimari ve kodlama kuralları

lib/main.dart girişini ProviderScope ile başlat. lib/src/app.dart tema, app_router.dart rotalar, core/api_client.dart Dio ve depolama, auth/ oturum, home/ shell, screens/ ekranlar içindir. server/server.js Express, db.js SQLite, ollamaStoryService.js hikâye üretimini yürütür. pubspec.yaml içinde riverpod, go_router, dio ve flutter_secure_storage kullan.

## Test senaryoları

Oturum yokken aç → giriş. Geçerli learner ile aç → beş menü. viewer ile aç → üç menü. Dar ekranda kayıt formuna klavyeyle odaklan → alanlar erişilebilir. Sağlık yanıtı yok → anlaşılır bağlantı hatası.

## Kabul ölçütleri

Tema renkleri ve menü sırası tanıma uyar; giriş yönlendirmesi ve rol bazlı menüler çalışır; kapsam dışı ekran bulunmaz; API adresi ortamdan değiştirilebilir.

## Uygulama talimatı

1. Bu dosyayı ve belirtilen kaynakları oku. Mevcut uygulama ile tanımı karşılaştır, belirsizliği kaydet.
2. Yalnızca bu görevin kapsamını uygula. Ekran metinlerini, alan adlarını, rota ve yanıt biçimlerini koru.
3. Olumlu, boş ve hata senaryolarını doğrula. Çalıştırılmayan kontrolleri açıkça belirt.
4. İlgili modül ve izlenebilirlik belgelerini güncelle. Kapsam dışı işleri ayrı kaydet.

## Yeniden üretim için ayrıntılı kabul koşulları

- Android, iOS ve web hedeflerinin başlangıç yapılandırmasını ve mevcut rota envanterini kullan. Yerel Android emülatöründe API adresini 10.0.2.2 üzerinden ayarlanabilir tut. Fiziksel cihaz ve uzak ortam için adresi yapılandırmadan al.
- Beş ana sekmenin seçili durumunu alt rotalarda koru. Doğrudan ayrıntı bağlantısında extra yoksa kimlikle yükle. Bilinmeyen rota ve eksik kimlik için anlaşılır hata göster.
- Kabulde soğuk açılış, sekmeler arası dönüş ve doğrudan ayrıntı açılışını ayrı doğrula. Ekran görüntülerini aynı cihaz boyutu ve yazı ölçeğiyle karşılaştır.

## Bağımsız üretim için kabul sözleşmesi

### Başlangıç ve gezinme kabulü
- /splash yüklenirken özel ekran gösterme. Oturum yoksa /login, varsa /dashboard aç. learner/admin için beş sekme, viewer/editor için Ana Sayfa, Keşfet, Profil göster.
- /library/search ve /library/12 açıldığında Kitaplık seçili kalır. Alt sayfa geri düğmesi önceki listeye döner. Sekmeler arası geçişte seçili hedefi gerçek rotadan türet.
- Android emülatörü için 10.0.2.2, web için localhost kullan; API_BASE_URL ile değiştirilebilir. Ekran envanterindeki 21 rotayı parametreleriyle ayrı açılış senaryolarına bağla.

## Modüle özgü uygulama sözleşmesi

[Ortak kod standardı](../15-coding-standards.md) ve [UI/UX kuralları](../10-ui-ux-guidelines.md) uygulanır. Aşağıdaki yöntem adları yeni kod için önerilir. Eşdeğer mevcut yöntemleri koru.

**Sorumluluk:** main.dart → ProviderScope → EnglishStoriesApp → appRouterProvider. Tema app.dart içinde, sekme HomeShell içinde, ortak çerçeve ScreenFrame içinde kalır.
**Yöntemler:** build, buildRouter ve seçili sekmeyi yol ön ekiyle belirleyen yardımcı kullan. Oturum değişince yönlendirme yeniden değerlendirilir.
**Görünüm:** Material 3, #F7F7F2 zemin, #236B4A vurgu, 900 dp azami gövde. Alt menü Ana Sayfa, Hikâye Üret, Kitaplık, Keşfet, Profil sırasındadır. viewer/editor için Ana Sayfa, Keşfet, Profil kalır.
**Kabul:** /library/12 ve /explore/12 ilgili sekmeyi seçer. /splash yüklenirken bekler; oturumsuz /login açılır. Bilinmeyen rota anlaşılır hata gösterir.

## İzlenebilirlik kaydı

### Yeni üretim denemesinden çıkarılan kabul ayrıntıları

Her rota için gerçek URL, parametre, geri dönüş ve seçili sekmeyi tanımla. /splash yalnızca yükleme sırasında görünür. Shell dışındaki login/register ekranlarında alt menü bulunmaz. Detay rotalarını doğrudan açarken eksik extra verisini API ile yükle.

### Uygulama ve kabul sözleşmesi

Başlangıç ekranı splash → oturum yükleme → giriş veya dashboard sırasını izler. MaterialApp.router, ProviderScope ve ShellRoute kullan. Alt menü seçimini rota ön ekinden hesapla. /library/12 açıldığında Kitaplık seçili kalır. Ortak ekran gövdesi dar ekranda tek sütun, geniş ekranda en çok 900 dp olsun. API_BASE_URL verilirse tüm isteklerde aynı kökü kullan. Kabul örneği uygulamayı yeniden açınca oturumun geri gelmesi ve geri tuşunda seçili sekmenin korunmasıdır.

### Yeniden üretim için uygulama ve kabul ayrıntıları

Başlangıçta /login ve /register oturumsuz açılır. Oturum varsa /dashboard hedeflenir. Alt menü sırası Ana Sayfa, Hikâye Üret, Kitaplık, Keşfet, Profil olur. Rol kısıtlı sekmeleri kullanıcıya gösterme. API_BASE_URL derleme parametresini kullan; Android emülatöründe http://10.0.2.2:5000/api adresini yerel geliştirme için tanımla. Kabulde doğrudan rota açılışını ve oturum değişimini ayrı değerlendir.

Görev 01 / Proje kurulumu. Gereksinimi, kullanılan promptu, değişen dosyaları ve gerçekten çalıştırılan kontrolleri docs/07-pdd-traceability.md ile docs/11-pdd-execution-log.md içinde ilişkilendir. Planlanan senaryoları geçmiş test sonucu gibi kaydetme.
