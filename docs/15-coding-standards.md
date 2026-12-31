# English Stories kod yazım standardı

## Kapsam ve uygulama

Bu belge Flutter/Dart ve Node.js/Express için ortak geliştirme sözleşmesidir. Yeni kodda ve ilgili görev kapsamında değiştirilen kodda uygulanır. İlgisiz dosyaları sırf biçim için değiştirme. Özellik davranışları görev promptunda, ekran düzeni UI/UX belgesinde, veri alanları API ve veri modeli belgelerindedir.

## Adlandırma

| Öğe | Kural | Örnek |
|---|---|---|
| Dart dosya ve dizin | snake_case | story_reader_screen.dart |
| Dart sınıf, enum, tür | PascalCase | StoryReaderScreen, AuthStatus |
| Dart değişken, fonksiyon, yöntem | lowerCamelCase | loadStory, saveProgress, selectedLevel |
| Dart özel üye | alt çizgi ile başlar | _submitForm, _isLoading |
| Boolean | olumlu durum ifadesi | isLoading, hasResults, canEdit |
| Riverpod sağlayıcı | anlamlı ad ve Provider son eki | authControllerProvider |
| Node dosyası | mevcut düzenle uyumlu lowerCamelCase | ollamaStoryService.js |
| Node fonksiyonu | fiil ile başlayan lowerCamelCase | generateStory, saveStoryProgress |
| Sabit | Dart ve JS içinde anlamlı lowerCamelCase | maxTopicLength |
| JSON ve tablo alanı | sözleşmedeki ad aynen korunur | source_text, sourceLanguage |

Tek harfli belirsiz adlardan kaçın. Ekran sınıfı Screen, tekrar kullanılan bileşen Panel veya Tile, veri erişimi Repository veya Service, durum yöneticisi Controller son eki taşır. Aynı işlem için iki farklı ad üretme. API yolu ve veri alanlarını isim standardına uydurmak için değiştirme.

## Dosya ve sorumluluklar

- lib/main.dart yalnız uygulamayı başlatır. lib/src/app.dart tema ve uygulama temasını, app_router.dart rotaları tanımlar.
- lib/src/auth/ oturum ekranı ve durumunu, core/ ortak ağ ve depolama erişimini, home/ sekmeleri içerir.
- lib/src/screens/learning_screens.dart öğrenme, kitaplık ve keşif ekranlarını; account_screens.dart profil, ayar, bildirim ve raporu; admin_screens.dart yönetim ekranlarını içerir. shared.dart ortak görünüm bileşenleridir.
- Ekran widget'ı görünümü ve kullanıcı olaylarını yönetir. Veri isteğini repository/service üzerinden yap veya projedeki ortak API istemcisini kullan. Aynı ağ ve dönüşüm mantığını ekranlara kopyalama.
- Riverpod durumunu birden çok ekran kullanıyorsa provider içinde tut. Form ve geçici seçimleri ekranın yerel durumunda tut. Durum sahipliğini görevde belirt.
- server/server.js HTTP yönlendirmelerini, db.js şema ve veri işlemlerini, ollamaStoryService.js hikâye üretimini yürütür. Yeni iş mantığını rota içinde tekrarlama. Mevcut dosya düzenini koru.

## Yöntem sözleşmeleri

| Sorumluluk | Önerilen ad | Beklenen sonuç |
|---|---|---|
| Liste yükleme | loadStories | liste veya görünür hata durumu |
| Ayrıntı yükleme | loadStory | kimlikle tek kayıt |
| Form gönderme | submitLogin, submitRegistration | bekleme, başarı veya alan hatası |
| Tercih kaydetme | saveSettings | başarı sonrası yeniden yüklenen değerler |
| Okuma konumu | saveReadingProgress | kaydedilen konum |
| Quiz | submitQuiz | sunucudan gelen sonuç |
| Arama | applyStoryFilters | mevcut listeye birleşik filtre |
| Tarih | formatLocalDate | dd.MM.yyyy veya — |

Bunlar yeni uygulama için tutarlı ad önerileridir. Mevcut eşdeğer yöntem varsa onu kullan ve eşlemesini kaydet. Yöntem tek iş yapar. Dışarıdan gelen alanları dönüştürürken eksik değerleri açıkça ele al. Asenkron yöntemler Future döndürür, çağıran taraf hata ve beklemeyi işler. Widget yaşam süresi bittiyse görünümü güncelleme. Controller ve dinleyicileri dispose et.

## Durum ve veri kuralları

- İstek öncesi loading, sonuçta success/empty veya error durumunu göster. Tekrar dene aynı girdilerle yeni istek başlatır. İşlem sürerken düğmeyi kilitle.
- Liste filtresi değişince görünür sonuç yeniden hesaplanır. Boş kaynak ile eşleşmeyen filtreyi ayır.
- API alan adlarını sözleşmeden al. JSON nesnesi, liste, null ve eski kayıt örneklerini ayrı işle. Tarihi yerel gösterime tek yardımcıyla dönüştür.
- Başarılı değişiklikten sonra ilgili veriyi yeniden oku. Hata halinde kullanıcı girdisini koru. Başarı bildirimi yalnız işlem tamamlandığında gösterilir.
- Kullanıcıya görünen metin Türkçedir. Teknik adlar ve hikâyenin seçilen dili sözleşmede kalır.

## Biçim ve test

Dart dosyalarını dart format ile biçimlendir, flutter analyze ve flutter test çalıştır. Node testlerini geçici veritabanıyla çalıştır. Her yeni davranış için olumlu, boş, hata ve yeniden açılış senaryosu yaz. Test adları kullanıcı davranışını anlatır. Test sonucunu ve çalıştırılmayan kontrolleri kaydet. Üretilen kodu incelemeden tamamlandı işaretleme.
