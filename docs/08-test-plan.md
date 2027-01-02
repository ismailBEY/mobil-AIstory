# Test Planı

> Eski tarihli bölümler önceki çalıştırmaları ve kapsamı kaydeder. Güncel sonuçlar ve test sayıları belgenin sonundaki ek çalışma kayıtlarında yer alır; eski sayılar güncel toplam sayılmamalıdır.

## Android uçtan uca kullanıcı akışı — 2026-12-29

- Bağlı Android emülatöründe yeni deneme hesabı oluşturuldu ve giriş yapıldı. Ana sayfa açıldı.
- A1 seviyesinde English → Turkish hikâyesi üretildi. Okuyucuda İngilizce kaynak, Türkçe çeviri, özet, üç bilgi maddesi ve beş soru görüldü.
- Beş soru yanıtlandı. Sonuç ekranı 2/5, %40 ve +8 XP gösterdi. Kitaplıkta hikâye ve öğrenme raporunda son testler açıldı.
- İlk üretim çıktısı doğrulamadan geçmedi ve otomatik tekrarlandı. Üretim süresi model ve donanıma bağlıdır. Türkçe çeviride anlatım hataları gözlendi.
- Kontrol yerel Docker API ve Ollama ile yapıldı. Uzak HTTPS ortamı bu akışta kullanılmadı.

## Uzak erişim kontrolü — 2026-12-29

- Yerel `http://localhost:5000/api/health` çağrısı `{"status":"ok"}` döndürdü. Docker API servisi sağlıklıydı.
- API konteynerinden Ollama model listesine erişildi ve `llama3.1:latest` görüldü.
- Depo yapılandırmasında doğrulanabilir bir herkese açık HTTPS API adresi bulunamadı. İnternet üzerinden erişim ve uzak ortamda hikâye üretimi doğrulanmadı.
- Uzak ortam hazır olduğunda Flutter `API_BASE_URL` ile o adresi kullanmalı. Sağlık yanıtı ve örnek hikâye akışı ayrı kaydedilmelidir.

## Güncel Ollama kontrolleri

`node --test server/ollamaStoryService.test.js` üç testi kapsar. Biçim, 12–15 cümle, beş farklı soru, bilgi alanları ve İngilizce kaynak için sezgisel kontrol doğrulanır. Önceki yerel Ollama denemesinde 13 cümle, 5 soru ve 3 bilgi maddesi alındı. Bu kontrol çevirinin anlamsal doğruluğunu garanti etmez.

## Flutter otomatik kapsamı — 2026-12-29

`test/auth_screen_test.dart` ve `test/learning_views_test.dart` toplam 11 widget testi içerir. Bu oturumda `flutter test --no-pub --reporter expanded` ve `flutter analyze --no-pub` başarılı oldu. Windows üzerinde proje geçici ASCII sürücü yolundan çalıştırıldı.

- Kayıt formunda zorunlu alan uyarıları.
- Hikâye formunda boş konu uyarısı.
- Kitaplık boş durumu, konu/seviye filtresi, paylaşım yanıtı ve silme iptali.
- Keşif boş durumu ve bağlantı hatası.
- Quiz eksik cevapta gönderimin engellenmesi.
- Rapor etiketi, XP ve son test gösterimi.
- Bildirim boş durumu, geçersiz JSON için varsayılan mesaj ve okundu işlemi.

Yeni testler kontrollü Dio yanıtları kullanır. Gerçek Ollama çağrısı, canlı cihazda gezinme, tüm rotaların uçtan uca testi ve mağaza derlemesi bu otomatik test çalışmasının kapsamına girmedi. Android cihaz akışı ayrıca yukarıda kaydedildi.

## Backend unit/integration

- Register valid/invalid; username ve e-posta benzersizliği; password hash doğrulaması
- Login valid/invalid; JWT süresi/bozuk token; `/auth/me`
- Learner kendi kaynağında CRUD yapar; başka kullanıcı kaynağına erişemez
- Viewer create/update/delete denemelerinde 403 alır
- Editor moderasyon izni vardır, rol atayamaz
- Admin kullanıcı ve rol yönetimini yapar; rol kaldırılınca eski token yetki vermez
- Migration temiz DB'ye ve mevcut 5 tabloluk DB'ye veri kaybetmeden uygulanır
- Story translation, soru/seçenek, quiz attempt/answer, XP transaction tutarlılığı
- API validation, pagination, 404/409/422 ve rate limit

Çalıştırılan backend entegrasyon testi geçici SQLite veritabanıyla eski düz metin parolalı hesaptan giriş/migration, learner kayıt ve rolü, viewer yetki reddi, admin rol atama ve kendi yetkisini düşürme engeli, ayarların kalıcılığı ve kelime alanı içermeyen öğrenme raporunu doğrular.

## Flutter unit/widget

- Model JSON decode, repository URL ve hata eşleme
- Login/register validasyon ve loading/error state
- Her 21 rotada erişim/redirect ve rol görünürlüğü
- Loading, empty, error/retry, başarı durumları
- Story reader, quiz puanı ve progress restore
- Küçük ekran, büyük metin, klavye açılışı ve erişilebilir label

Otomatik Flutter widget testleri kayıt, hikâye formu, kitaplık, keşif, quiz, rapor ve bildirim durumlarının bir bölümünü kapsar. Tüm 21 rotanın erişim ve yönlendirme matrisi, model testleri ve farklı ekran boyutları için kapsam henüz tamamlanmadı.

## Kalan doğrulama işleri

- Backend testleri `server/` dizinindeki `npm test` komutuyla `server.test.js`, `ollamaStoryService.test.js`, `learningNotifications.test.js` ve `quizScoring.test.js` dosyalarında çalışır. 2027-01-01 tarihinde 14 testin tamamı geçti.
- Backend paket testleri 2027-01-01 tarihinde geçti. `responsive_views_test.dart` 320×640 ve 800×1000 boyutlarında altı testi geçti; Android emülatöründe 400×800 dp ana sayfa ve profil görünümü kontrol edildi. Tüm rotaların otomatik doğrulaması ve diğer ekran/platform kombinasyonları hâlâ kapsam dışı.
- Uzak HTTPS ortamı, mağaza derlemeleri ve yayın doğrulaması bekliyor. Yerel cihaz akışı bu kontrollerin yerine geçmez.

## Uçtan uca demo

1. Yeni learner hesabı aç ve giriş yap.
2. A2 hikâye üret, okuma ekranında aç, kaldığı yeri kaydet.
3. Quiz tamamla, sonuç/XP/rapor güncellensin.
4. Hikâyeyi kütüphaneye ekle, paylaş, explore'da görüntüle ve yorum yap.
5. Çıkış ve tekrar giriş sonrası oturum/ilerleme beklenen şekilde geri gelsin.
6. Viewer/editor/admin izin senaryolarını backend'de doğrula.

## Tamamlanma kapısı

`dart analyze`, Flutter unit/widget testleri, backend testleri, Android debug build ve staging API smoke testleri yeşil olmalı. Gerçek uzak HTTPS deploy olmadan “online dağıtım tamamlandı” denmez.

## Gerçekleşen doğrulamalar (2026-12-09)

- `dart analyze`: temiz.
- `flutter test`: 1 kayıt ekranı widget testi geçti.
- `node --check` ve `npm test`: geçici SQLite üzerinde legacy parola migration'ı, auth, dört rol, rol izinleri, hesap ayarları, rapor, quiz cevabı/puanı/XP, ilerleme, yer imi, paylaşım, yorum moderasyonu ve sahiplik denetimleri geçti.
- `flutter build apk --debug`: APK oluşturuldu.
- `adb devices`: 2026-12-09 oturumunda bağlı emülatör/cihaz yoktu; son APK için canlı cihaz kabul testi o oturumda çalıştırılmadı.
- Staging API smoke, bulut HTTPS deploy, GitHub Actions run ve iOS build: henüz çalıştırılmadı; bunlar host/cihaz/GitHub hesabı veya secrets gerektirir.

## Gemini ve Android doğrulama kaydı — 2026-12-29

- Önceki çalışma bağlamında Gemini ile hikâye üretimi ve Android emülatöründe girişin başarılı olduğu bildirilmişti. Bu bildirim için bağımsız, zaman damgalı başarı çıktısı mevcut belgelerde bulunamadı.
- Bu oturumda yerel `/api/health` yanıtı `{"status":"ok"}` oldu. Docker servisinin sağlıklı olduğu ve `emulator-5554` cihazının bağlı olduğu gözlendi. English Stories uygulaması emülatörde kurulu göründü.
- Konteyner kayıtlarında iki üretim isteği başlangıcı ve eşleşen üretim hata kaydı olmaması görüldü. Yerel veritabanında iki hikâye kaydı bulundu. Bu gözlemler tek başına Gemini yanıtının başarıyla döndüğünü kanıtlamaz.
- Bu oturumda yeni Gemini isteği gönderilmedi ve emülatörde giriş akışı yeniden yürütülmedi. Güncel APK ile uçtan uca başarıyı doğrulamak için kayıtlı bir test hesabıyla giriş, hikâye üretimi ve okuyucuya geçiş gözlenmelidir.

## Ekran kabul matrisi ve ortam ayrımı

Yeni üretimde 21 rota için başlangıç verisi, eylem, görünüm, geçiş ve istek sayısını [görev 10](prompts/10-testing.md) matrisinden uygula. Bu matris planlanan kapsamdır. Her çalıştırmada geçen, başarısız ve çalıştırılmayan senaryoları ayrı kaydet. Örnek API, canlı Ollama, cihaz ve uzak ortam sonuçlarını birbirinden ayır. Teslim kanıtları [görev 11](prompts/11-testing-and-release.md) içinde tanımlıdır.

## Güncel yerel doğrulama

- Flutter analiz ve 11 widget testi geçti. Unicode yolundaki analiz sunucusu hatası geçici ASCII sürücü yolu ile aşıldı.
- Backend entegrasyon testi, üç Ollama biçim testi ve bildirim tercih/tekrar testi geçti.
- Bildirimler kapalıyken yeni kayıt oluşturulması düzeltildi. Canlı model, Android cihazı ve uzak ortam bu turda çalıştırılmadı.

## Genişletilen mobil görünüm testleri

- 22 widget testi geçti; flutter analyze temiz.
- Okuyucuda iki dil ve bilgi kartı, ayarlar kaydı ve hata taslağı, topluluk içeriği, lider tablosu, sonuç, ana sayfa ve profil görünümleri için 11 test eklendi.
- Kontrollü API yanıtları kullanıldı. 21 rotanın tüm gezinme ve cihaz kabul matrisi henüz tamamlanmadı.

## Canlı model ve gezinme doğrulaması

- Yerel Ollama başlatıldı. llama3.1:latest ile A2, A lost cat, English → Turkish denemesi 57,95 saniyede tamamlandı. 14 cümle çifti, 5 soru, 3 bilgi maddesi üretildi.
- İlk iki cümle ve iki soru örnek olarak gözlendi. İlk sorudaki Bilmiyorum seçeneği zayıf bulundu. Tüm çevirinin ve soruların anlamsal kalitesi doğrulanmış sayılmaz.
- Kitaplık → ayrıntı → okuyucu → geri ve quiz → sonuç gezinme testleri eklendi. Flutter analiz ve 24 test geçti.
- Yerel API ve Docker motoru çalışmadığından Android uçtan uca akışı bu turda çalıştırılmadı.

## Android cihaz kabul denemesi

- Docker API sağlıklıydı. Güncel debug APK oluşturuldu ve emülatöre kuruldu. Evrensel APK depolama yetersizliği nedeniyle kurulamadı; x86_64 APK başarıyla kuruldu. Mevcut uygulama verileri silinmedi.
- Yeni deneme hesabında kayıt, giriş, A1 English → Turkish üretim, çift dilli okuyucu, bilgi kartı, beş soruluk quiz, sonuç ve kitaplık gözlendi. Sonuç 2/5, %40 ve +8 XP idi.
- Üretim yaklaşık iki dakika bekletti. Türkçe çeviride anlatım hataları ve bazı soru seçeneklerinde kalite sorunları görüldü. Tek deneme tüm içeriklerin doğruluğunu kanıtlamaz.
- Paylaşım, yorum, yönetim ve uzak HTTPS bu cihaz denemesinde doğrulanmadı.

## Android topluluk ve bildirim kabulü

- Deneme hesabındaki A lost cat hikâyesi kitaplıktan paylaşıldı ve Keşfet listesinde göründü. Ayrıntıda yorum gönderildi, ekranda göründü ve yeniden açılışta korundu.
- Öğrenme raporunda bir oluşturulan hikâye, bir test, 158 XP ve 2/5 son test görüldü. Hikâye ve quiz bildirimleri listelendi. Quiz bildirimi okundu işaretlendikten sonra yeniden açılışta düğme kayboldu.
- Yönetim ve moderasyon bu cihaz denemesinde çalıştırılmadı.

## İçerik kalitesi denemesi

- Ollama yönergeleri doğal çeviri ve anlamlı seçenekler için güncellendi. Tekrarlanan cümleler ve bazı dolgu seçenekleri doğrulamada reddedilir.
- Canlı llama3.1 denemesinde biçim geçse de Türkçe çeviride ve bazı sorularda anlam hataları görüldü. Ayrı çeviri turu yaklaşık 109 saniye sürdü ve hataları gidermediği için kaldırıldı.
- Anlamsal doğruluk henüz otomatik olarak garanti edilmiyor. İçerik gözle kontrol edilmelidir.

## Soru dayanağı denemesi

- Geçici deneyde modelden her soru için kaynak cümle indeksi istendi. A2 canlı denemesinde 196,5 saniye ve bir doğrulama tekrarı görüldü. İndeksler geçerli olsa da bazı yanıtlar ilgili cümleyle uyuşmadı.
- Deney zorunlu üretim koşuluna alınmadı. Soru ve çevirilerin anlamsal doğruluğu için insan değerlendirmesi veya ayrıca doğrulanmış bir yöntem gerekiyor.

## Farklı ekran boyutları

320×640 ve 800×1000 mantıksal pikselde 1,5 kat metin ölçeğiyle kayıt, hikâye formu ve ayarlar kontrolleri geçti. Form düğmelerine kaydırarak erişildi. Flutter analiz temiz ve toplam 26 test geçti. Bu kontrol seçili formları kapsar. Tüm 21 rotanın farklı boyutlarda cihaz testi henüz tamamlanmadı.

## Topluluk yorumlarını yeniden yükleme

- Örnek API yanıtlarıyla ilk yorum yüklemesi başarısız olduğunda tekrar deneme ve boş yorum durumunun gösterilmesi doğrulandı. Önceki hata mesajının başarılı yükleme sonrasında ekranda kalması düzeltildi.
- Flutter analiz ve 27 test geçti. Bu kontrol canlı sunucu veya emülatör doğrulaması içermez.

## Kullanıcı ekranlarında farklı boyutlarda açılış

- 320×640 ve 800×1000 mantıksal pikselde 1,5 kat metin ölçeği kullanıldı. Kitaplık, arama, okuyucu, topluluk ayrıntısı, quiz, keşif, liderlik, bildirim, rapor, ana sayfa, profil, profil düzenleme, hikâye ayrıntısı ve quiz sonucu örnek yanıtlarla açıldı.
- Beklenen metinler ve Flutter yerleşim hataları kontrol edildi. Flutter analiz temiz ve 29 test başarılı. Kaydırma, tüm etkileşimler, yönetim ekranları ve gerçek cihaz görünümü bu açılış testiyle doğrulanmadı.

## Küçük ekranda test ve yeniden yükleme

- 320×640 boyutunda 1,5 kat metinle beş sorunun seçeneklerine ve tamamlama düğmesine kaydırarak erişildi.
- Okuyucu ve quiz ilk yüklemede hata verdikten sonra başarılı yeniden yüklemede eski hata mesajını temizler. Örnek API yanıtlarıyla test edildi.
- Flutter analiz temiz ve 31 test geçti. Gerçek cihazda bu turda kontrol yapılmadı.

- Ek olarak 15 hikâyelik kitaplığın son öğesine küçük ekranda kaydırılarak erişildi. Toplam 32 Flutter testi geçti.

## Android emülatöründe okuyucu ve quiz

- Güncel x86_64 debug APK mevcut veriler korunarak kuruldu. Kitaplık, hikâye ayrıntısı, çift dilli okuyucu, beş soru önizlemesi ve quiz açıldı.
- Beş soruya seçim yapılarak sonuç ekranına geçildi. Ekran 0/5 ve +0 XP gösterdi. Tekrar denemede seçimler temizlendi. Bu sonuç tek başına puan hesabının doğruluğunu kanıtlamaz.
- Eski hikâyede bazı soru ve seçeneklerin anlamı zayıftı. Bağlantı kesilmesi ve geri gelmesi bu turda denenmedi.

## Bağlantı hatası sonrası yeniden yükleme

- Örnek bağlantı hatası ardından başarılı yanıtla keşif, liderlik, arama, profil, profil düzenleme, hikâye ayrıntısı, ayarlar, bildirimler ve rapor kontrol edildi.
- Eski hata durumu temizlendi. Profil düzenleme ve ayarlarda ilk yükleme hatası için yeniden deneme ekranı eklendi. Flutter analiz ve 41 test geçti.
- Cihazın ağ bağlantısı değiştirilmedi. Gerçek ağ kesintisi bu testte doğrulanmadı.

## Quiz puanı ve XP hesabı

- Beş soruda 0–5 doğru için yüzde ve XP hesabı birim testleriyle doğrulandı. Örneğin 3/5 sonucu %60 ve 12 XP verir.
- Flutter sonuç ekranında 0, 1, 3 ve 5 doğru için gösterim kontrol edildi. 45 Flutter testi ve 14 Node testi geçti.
- Bu kontroller hesaplama ve gösterimi kapsar. Önceden oluşturulmuş soruların anlamsal doğruluğu ayrıca değerlendirilmelidir.

## Android release derlemesi

- x86_64 release APK başarıyla üretildi: build/app/outputs/flutter-apk/app-release.apk, 19,6 MB.
- Derleme emülatör API adresi http://10.0.2.2:5000/api ile yapıldı. Release imzası debug anahtarına bağlı olduğundan paket mağaza dağıtımı için hazır değildir. İmzalı release ve gerçek cihazda açılış ayrıca gerekir.

## Android topluluk okuma akışı

- Emülatörde Keşfet listesi ve paylaşılan hikâye ayrıntısı açıldı. İngilizce kaynak, Türkçe çeviri ve mevcut yorumlar ekranda göründü.
- Bu gözlem yorum gönderme veya moderasyon işlemini kapsamaz.

## Android profil ve öğrenme raporu

- Emülatörde profil ekranı açıldı. Kullanıcı adı, XP, seviye, günlük seri ve profil bağlantıları göründü.
- Öğrenme raporunda oluşturulan hikâye ve tamamlanan test sayısı, XP, seri ve son test sonuçları yüklendi. Son gönderilen test raporda 0/5 olarak listelendi.

## Ayarlar dil seçeneği düzeltmesi

- Emülatörde açılan ayarlar ekranı, veritabanından gelen Türkçe etiketi nedeniyle Flutter dropdown tekil değer denetiminde çöktü.
- Ekran veritabanı etiketlerini desteklenen dil değerlerine eşleyecek şekilde düzeltildi. 46 Flutter testi ve analiz geçti.
- Güncel APK derlendi, ancak emülatör depolaması yetersiz olduğu için mevcut uygulama verisini koruyarak kurulum yapılamadı. Düzeltilmiş ekran emülatörde yeniden gözlenemedi.

## Android bildirim listesi

- Emülatörde test tamamlandı ve hikâye hazır bildirimleri listelendi. Yeni test sonucunun 0/5 metni de bildirimde göründü.
- Bu ekranda okundu durumunu değiştirmedim.

- Güncel x86_64 release paketi mevcut uygulama verileri korunarak emülatöre kuruldu. Ayarlar ekranında A1, Turkish, Sistem ve bildirim tercihi hatasız açıldı. Türkçe kayıtlı dil değeriyle görülen çökme giderildi.
- Bu yerel release paketi debug anahtarıyla imzalıdır. Mağaza yayını için kullanılmaz.

## Android hikâye oluşturma formu

- Release APK üzerinde seviye, konu, kaynak ve çeviri dili alanları göründü.
- Boş konu gönderiminde “Bir konu gir.” uyarısı çıktı. Boş form backend üretim isteği göndermedi.

## Android kitaplık araması

- Release APK’da kitaplık arama ekranı açıldı. Başlık alanına “cat” yazılınca konu başlığıyla eşleşmeyen sonuçlar kaldırıldı ve boş eşleşme açıklaması çıktı.
- Arama ekranı başlık/konu alanını filtreliyor. Hikâye gövdesinde geçen sözcükler aramaya dahil değil.

- Seviye filtresinde A1 seçildiğinde A1 düzeyindeki dört hikâye listelendi.

## Android lider tablosu

- Release APK’da lider tablosu yerel API’den beş hesabı ve XP sıralamasını yükledi. En üstteki kayıt 324 XP gösterdi.
- Bu kayıtlı veritabanının gözlemidir. Yeni ve boş veritabanında boş durum ayrıca widget testleriyle kapsanır.

## Android profil adı doğrulaması

- Emülatörde profil düzenleme ekranında iki karakterli kullanıcı adı girildi.
- Kaydetme denemesinde “Kullanıcı adı 3–32 karakter olmalı.” doğrulama mesajı gösterildi ve düzenleme ekranında kalındı.
- İstemci doğrulaması API güncelleme çağrısından önce çalıştı; geçersiz değer kaydedilmedi.

## Android profil adı üst sınırı

- Profil düzenleme alanında 32 karakter varken bir karakter daha yazma denendi. Alan 32 karakteri aşmadı ve sayaç 32/32 kaldı.
- Kontrol sırasında test hesabının adı 32 karaktere kaydedilmişti; özgün `iso123` değeri geri yüklendi ve profil ekranında doğrulandı.
- `TextField(maxLength: 32)` giriş sınırını uygular; kaydetme metodu ayrıca 3–32 karakter aralığını denetler.

## Android boşluklu profil adı doğrulaması

- Profil adı alanına üç boşluk girilip kaydetme denendi. Metin `trim()` sonrası boş kaldığı için “Kullanıcı adı 3–32 karakter olmalı.” uyarısı gösterildi.
- Profil adı API üzerinden değiştirilmedi. Test hesabının özgün `iso123` adı geri girilip kaydedildi ve profil ekranında doğrulandı.

## Android profil adı geçerli alt sınırı

- Üç karakterli `abc` kullanıcı adı kaydedildi. Profil düzenleme ekranı yeniden açıldığında değer `abc` olarak API'den yüklendi; 3 karakter alt sınırı geçerli.
- Test sonunda özgün `iso123` kullanıcı adı geri yüklendi. Ekran yeniden açılarak geri yükleme doğrulandı.
- Profil adı sınır kontrolleri: iki karakter ve yalnızca boşluk reddedildi; 32 karakter kabul edildi; 33. karakter giriş alanında engellendi; üç karakter kabul edildi.

## Profil adı değişikliğinden sonra ana ekran yenileme

- Emülatörde profil adı `iso123` değerinden `xyz` değerine değiştirildi. Düzenleme ekranı kapanınca profil ana ekranı adı ve avatar baş harfini hemen yeniledi.
- Test sonrasında `iso123` geri yüklendi ve profil ekranında doğrulandı.
- Profil ekranının başarılı düzenleme dönüşünde hesabı yeniden yüklemesi eklendi. Bu akış için widget regresyon testi eklendi; `flutter analyze` temiz ve toplam 47 Flutter testi geçti.
- Yeni x86_64 release APK emülatöre kurularak akış doğrulandı. Paket debug anahtarıyla imzalıdır.

## Android topluluk yorum alanı boş gönderim

- Paylaşılan hikâyenin yorum alanı ve mevcut yorumlar emülatörde yüklendi.
- Boş alanla “Yorum ekle” düğmesine basıldı. Ekran aynı kaldı; başarı bildirimi veya yeni yorum oluşmadı.
- İstemci kodu boş/boşluklu metni API çağrısından önce geri döndürerek durduruyor. Bu kontrol yorum yayımlamaz.
- Dolu yorum gönderimi bu turda yapılmadı.

## Android topluluk yorum uzunluğu sınırı

- Yorum alanına 2.000 karakterden uzun taslak girildi. Alan 2.000 karakterde durdu ve sayaç `2000/2000` gösterdi.
- Taslak gönderilmeden silindi. Yeni yorum yayımlanmadı.

## Android topluluk yorumu gönderimi

- Kullanıcı onayıyla yorum gönderme akışı çalıştırıldı. Emülatörün metin girişi Türkçe karakter ve em dash karakterlerini yüzde koduna çevirdiği için ilk kayıt `Test yorumu %E2%80%94 do%C4%9Frulama ama%C3%A7l%C4%B1.` biçiminde göründü.
- Kullanıcının seçimi doğrultusunda ilk kayıt bırakıldı. ASCII metinli `Test yorumu - dogrulama amacli.` yorumu ayrıca gönderildi; başarı bildirimi çıktı ve yorum listesinde göründü.
- Yorum gönderme ve listeyi yenileme akışı doğrulandı. Moderasyon akışı bu kontrolde yapılmadı.

## Android kitaplık aşağı çekerek yenileme

- Kitaplık listesi emülatörde yüklendi ve listenin üstünden aşağı çekme hareketi yapıldı.
- Yenileme sonrasında kayıtlar ekranda kaldı; yükleme veya hata durumu görünmedi. Liste yenilemesi `RefreshIndicator` üzerinden aynı hikâye API çağrısını tekrar çalıştırıyor.

## Android tema tercihi kalıcılığı

- Tema tercihi `Koyu` kaydedildi. Uygulama yeniden başlatılıp yeni release APK açıldığında koyu görünüm yüklendi.
- Koyu tema tercihi uygulama genelinde Material tema kipine bağlandı. Ayar kaydından sonra tema tercihi sağlayıcısı yenileniyor.
- Son olarak tercih `Sistem` yapılıp kaydedildi; açık görünüm geri döndü. Test hesabının başlangıç tercihi korundu.
- `flutter analyze` temiz ve 47 Flutter testi geçti. Yeni x86_64 release APK emülatörde doğrulandı.

## Android bildirim tercihi kalıcılığı

- Bildirim tercihi kapatılıp kaydedildi. Uygulama yeniden açılınca anahtar kapalı yüklendi.
- Tercih tekrar açılıp kaydedildi; uygulama yeniden açıldıktan sonra açık olduğu doğrulandı. Test hesabının başlangıç ayarı korundu.

## Android öğrenme seviyesi ve ana dil tercihi kalıcılığı

- Ayarlar A2 ve English olarak kaydedildi. Uygulama zorla kapatılıp yeniden açıldı; ayarlar ekranında A2 ve English değerleri yüklendi.
- Doğrulama bitince test hesabının başlangıç tercihleri A1 ve Turkish olarak yeniden kaydedildi.
- Uygulama tekrar başlatıldı ve ayarlar ekranında A1, Turkish, Sistem teması ve açık bildirim tercihi doğrulandı.


## Backend otomatik test paketi — 2027-01-01

`server/` dizininde `npm test` çalıştırıldı. Dört test dosyasındaki 14 testin tamamı geçti; başarısız, atlanan veya iptal edilen test yok. Kapsam auth/rol yetkisi, Ollama hikâye biçimi doğrulaması, öğrenme bildirimleri ve quiz puanlamasını içeriyor. Bu sonuç tanımlı otomatik paketin başarılı olduğunu gösterir; belgelenen tüm 21 rota matrisi, PostgreSQL üzerindeki tam API matrisi, rate limit ve uzak HTTPS doğrulamasının tamamlandığı anlamına gelmez.

## Gemini sağlayıcısı ve Render yapılandırması — 2027-01-01

Hikâye üretimi `STORY_PROVIDER` ile seçilir: yerel `.env.example`/Docker varsayılanı Ollama, Render Blueprint değeri Gemini'dir. Gemini servis birim testlerinde SDK yanıtı taklit edilerek geçerli çıktı şeması ve geçersiz model çıktısında yeniden deneme doğrulandı. Her iki sağlayıcı seçimiyle `npm test` 16/16 geçti; `docker compose config -q` da başarılı oldu. Gerçek Gemini API anahtarı yerel ortamda bulunmadığı için canlı Gemini isteği çalıştırılmadı. `render.yaml` servis tanımı hazır olsa da Render servisi, secrets, canlı `/api/health`, uzak Flutter çağrısı ve uyku/uyanma davranışı henüz doğrulanmadı.


## Responsive ekran kontrolü — 2027-01-01

`flutter test test/responsive_views_test.dart --no-pub --reporter expanded` başarılı oldu: 320×640 ve 800×1000 test boyutlarında altı test geçti. Testler büyük metinle öğrenme ekranlarını ve formları, küçük ekranda kitaplık kaydırmasını ve quiz seçenek/gönderim erişimini kapsıyor. Android emülatörü 800×1600 fiziksel piksel / 320 dpi (400×800 dp) ayarına alındı; ana sayfa ve profil ekranları açıldı ve görsel taşma görülmedi. Emülatör 1080×2400 / 420 dpi ayarına geri döndürüldü. Bu kontrol diğer bütün rotaların ve iOS cihazlarının responsive kabulünü kanıtlamaz.

## Backend rota kapsamı incelemesi — 2027-01-01

`server/server.js` içinde 41 HTTP rota tanımı bulundu. `npm test` kapsamındaki mevcut testler auth kayıt/giriş, ayar okuma-yazma, rapor ve istatistik, hikâye liste/detay/düzenleme/silme/paylaşma, quiz/soru/ilerleme, kitaplık yer imleri, topluluk yorum/moderasyon, bildirimler ve yönetim rol akışlarının bir bölümünü çalıştırıyor. Ollama, bildirim ve quiz puanlama yardımcıları ayrı birim testleriyle kapsanıyor.

Önceki kapsam incelemesinde işaretlenen `/api/auth/me`, `/api/user/profile-picture` (PATCH/DELETE), `/api/user/change-password` ve `/api/user/profile` (PATCH) akışları 2027-01-01 itibarıyla geçici SQLite entegrasyon testine eklendi. Kalan doğrudan test boşlukları: `/api/partners`, `/api/messages/:partnerId`, `/api/messages`, `/api/messages/bot`, `/api/translate`, `/api/leaderboard` ve `/api/stories/generate` başarılı üretim/sağlayıcı hata akışı. Hikâye üretme rotası hâlâ yalnızca viewer rolü reddiyle yoklanıyor. Geçersiz JWT ve tüm rotalar için kapsamlı hata yanıtı matrisi de tamamlanmadı.

Kalan rota listesi kapsam incelemesidir. Üretim rotasının başarılı uçtan uca testi model sağlayıcısı erişimi gerektirir.


## Hesap API rotaları için entegrasyon testleri — 2027-01-01

Geçici SQLite sunucu entegrasyon senaryosuna `/api/auth/me`, `/api/user/profile`, `/api/user/profile-picture` ve `/api/user/change-password` doğrulamaları eklendi. Hesap okuma için yetkisiz/başarılı istek; profil adı değişikliği ve yeniden okuma; boş avatar reddi, avatar kaydetme/silme; parola alanı eksik, mevcut parola yanlış, kısa yeni parola reddi ve başarılı değişim sonrası eski/yeni parolayla giriş sonuçları kontrol edildi. `npm test` tekrar çalıştırıldı ve 14 testin tümü geçti.


## Kalan backend rotalarının entegrasyon testleri — 2027-01-01

Entegrasyon test sunucusu, test alt sürecinde yüklenen `server/testServiceMocks.js` ile deterministik hikâye/sohbet/çeviri yanıtları kullanıyor; uygulama kaynak kodundaki servis bağlantıları değiştirilmedi. Partner listesi, bire bir mesaj okuma/gönderme, bot mesajı, çeviri, lider tablosu ve hikâye üretimi rotalarına temel başarı ve ilgili girdi/sağlayıcı hata istekleri eklendi. Başarılı hikâye üretimi 12 kaynak/çeviri cümlesi, 5 soru ve soru endpoint’ine kaydıyla doğrulandı. Geçersiz bearer token da auth/me üzerinde 401 verdi. Böylece 41 rota tanımının her biri pakette en az bir temel çağrıya sahip; tüm hata ve rol permütasyonlarının tam matrisi hâlâ kapsam dışında. `npm test` son çalıştırmada 14/14 geçti.

## Supabase Postgres başlangıç migration'ı — doğrulama

Kullanıcının Supabase `ing-hikaye` projesinde migration ve doğrulama sorgusu çalıştırıldı. Görseldeki sonuç 4 rol, 21 izin, 42 rol-izin bağlantısı ve 22/22 tabloda RLS açık olduğunu gösteriyor. Aynı migration geçici PostgreSQL 16 Docker konteynerinde de başarıyla çalıştı.

## PostgreSQL API adaptörü — 2027-01-01

Node API, `DB_DRIVER=postgres` ile `pg` havuzunu kullanır; varsayılan `DB_DRIVER=sqlite` mevcut SQLite davranışını korur. Geçici PostgreSQL 16 üzerinde şema migration'ı çalıştırıldı ve API uçtan uca açıldı. Yeni hesap kaydı, giriş/JWT, `/api/auth/me`, istatistik okuma, ayar güncelleme ve güncellenen ayarı yeniden okuma başarılı oldu. SQL placeholder/identity, callback sonucu, rol-izin toplama sorguları ve callback tarih tipi uyumluluğu gözden geçirildi. `npm test`: 14/14 geçti; ilgili JS dosyalarının `node --check` kontrolü başarılı. Test veritabanı ve geçici süreç kapatıldı.

Supabase Postgres bağlantısı `server/.env` üzerinden yerel Docker API'sine eklendi. `docker compose logs` ile API'nin hazır durumu, `/api/health` ile HTTP sağlık yanıtı, uygulamada yeni hesapla giriş ve hikâye üretimi doğrulandı. Üretilen hikâye Supabase `stories` tablosunda bulundu. Docker konteynerinden bilgisayardaki Ollama'ya bağlantı ve `llama3.1:latest` model görünürlüğü de kontrol edildi. Bu, uygulamanın temel canlı akışını doğrular; PostgreSQL üzerindeki test paketi, SQLite verilerinin aktarımı, HTTPS API dağıtımı, gerçek cihaz testi ve güncel GitHub Actions sonucu ilk kontrolde bekliyordu.

## PostgreSQL üzerinde API entegrasyon paketi — 2027-01-01

`server.test.js` test sunucusu artık `SERVER_TEST_DB_DRIVER=postgres` ve ayrı `SERVER_TEST_DATABASE_URL` verildiğinde PostgreSQL adaptörünü kullanır. Aynı kayıt/giriş, roller, profil/ayar, hikâye üretimi (deterministik mock), sorular, quiz, ilerleme, yer imi, paylaşım, yorum, bildirim ve yönetim senaryosu geçici PostgreSQL 16 üzerinde çalıştırıldı; `npm test` 14/14 geçti. İlk çalıştırmada hikâye silme, `quiz_answers.question_id` yabancı anahtarı nedeniyle 500 döndürdü. Cascade migration'ı eklendi, geçici ve canlı Supabase şemasına uygulandı; Supabase'te migration version 2 ve iki FK silme kuralı doğrulandı. Geçici test konteyneri kaldırıldı.

Bu sonuç route senaryosunun aynı PostgreSQL test veritabanında geçtiğini doğrular; her hatalı girdi/rol kombinasyonunun ayrı ayrı tam matrisi ve uzak HTTPS dağıtımı yine kapsam dışıdır.

## Eski SQLite verisinin Supabase'e aktarımı — 2027-01-01

Docker volume'daki `stories.sqlite` dosyasının kopyası `server/backups/stories-pre-supabase-import-20270101.sqlite` konumuna alındı; bu veri dosyası Git tarafından yok sayılır. Kuru denemede 4 eski kullanıcı, 7 hikâye, 14 çeviri, 31 soru, 124 seçenek, 7 quiz girişimi, 31 quiz cevabı, 6 okuma ilerlemesi, 2 paylaşım, 3 yorum, 14 bildirim ve 13 XP hareketi bulundu. Supabase'te aynı kullanıcı/e-posta eşleşmesi yoktu. `server/migrateSqliteDataToPostgres.js` ID'leri yeniden eşleyip kayıtları tek transaction içinde aktardı; parola hash'leri korundu, bildirim ve XP kaynak ID'leri yeni hikâye/quiz ID'lerine eşlendi. Supabase doğrulamasında aktarım işareti bir kez yazıldı ve hikâye, soru, seçenek, quiz cevap ilişkilerinde yetim kayıt sayısı sıfır çıktı. Aynı kaynak dosyayla tekrar çalıştırma no-op olarak doğrulandı.

## Render uzak API kabul kontrolü — 2027-01-01

Render servisi `https://ing-hikaye-api.onrender.com` adresinde oluşturuldu. `/api/health` HTTP 200 ve `{"status":"ok"}` döndürdü. `C:\src\ing_hikaye_flutter` ASCII yolundan `flutter run --dart-define=API_BASE_URL=https://ing-hikaye-api.onrender.com/api` ile Android emülatörü derlenip açıldı. Kullanıcı oturum açtı; Gemini ile hikâye üretti; hikâye kitaplıkta listelendi, ayrıntı/test ekranı yüklendi ve quiz sonucu ile XP ekranda görüldü. Bu canlı akış temel uzak bağlantıyı doğrular; tüm 21 rotanın ve tüm rol/hata kombinasyonlarının kabul matrisi değildir.

GitHub Actions'ın `a3042d2` commit'indeki backend ve iOS işleri geçti, Android işi `flutter analyze` adımında başarısız oldu; sonraki Flutter test/build adımları bu koşuda atlandı. Hata logu, 14 adet `package:flutter/material.dart` deprecated info mesajının analiz çıkış kodunu 1 yaptığını gösterdi. Uygulama ve test importları `package:material_ui/material_ui.dart` olarak güncellendi ve `material_ui` doğrudan bağımlılık yapıldı. Sonraki doğrulama yerelde `flutter analyze --no-pub` temiz, `flutter test --no-pub` 47/47 başarılı ve Render API define'ı ile `flutter build apk --debug` başarılı. Bu kaynak düzeltmesinden sonraki GitHub Actions koşusu push ile tetiklendi; CI sonucu ayrıca kontrol edilmeli.

`205d094` Actions koşusunda Android analiz ve Flutter test adımları geçti, APK derlemesi AGP 9.1.0'ın Flutter 3.50 için gereken 9.1.1 alt sınırından düşük olması nedeniyle başarısız oldu. `android/settings.gradle.kts` AGP 9.1.1 ve Kotlin Gradle eklentisi 2.4.10 kullanacak şekilde güncellendi. `c8e96a9` Actions koşusunda `flutter-android`, `backend` ve `ios` işlerinin tamamı başarılı oldu; Android analiz, Flutter test ve debug APK derleme adımları geçti. Koşu: https://github.com/ismailBEY/mobil-AIstory/actions/runs/53202256095. Yerel build denemesi yeni Android plugin sürümüyle uzun süre çıktı vermediği için iptal edildi; başarılı Android APK build kanıtı GitHub Actions'tır.

## Backend rol/izin kabul matrisi kapsam incelemesi — 2027-01-02

`server/server.js` içinde 41 HTTP route tanımı bulundu. `server/db.js` izin kataloğunda 21 izin var; route middleware'lerinde 19 farklı izin kullanılıyor. `story:moderate` ve `user:update` hiçbir API rotasında uygulanmıyor. `server.test.js` içine her korumalı permission için güvenli istek probu eklendi. Admin, editor, learner ve viewer rolleri üzerinde 29 endpoint/permission probu çalıştırıldı: toplam 116 role-permission kontrolünde yetkili istekler 403 almadı, yetkisiz isteklerin hepsi 403 aldı. Problar hatalı veri veya var olmayan kayıt kullandığı için hikâye/ayar verisi değiştirmedi. `npm test` 16/16 test geçti. Bu matris bütün HTTP hata girdilerini, sahiplik senaryolarını veya iki kullanılmayan izin için bir endpoint'i kapsamaz.

## Android release imzası hazırlığı — 2027-01-02

`android/app/build.gradle.kts`, release görevlerinde `android/key.properties` ve yerel upload keystore gerektirecek şekilde yapılandırıldı. `android/key.properties.example` yalnızca alan adlarını gösterir; Gitignore `android/key.properties`, `*.jks` ve `*.keystore` dosyalarını dışarıda bırakır. Bu ilk hazırlık anında gerçek keystore yoktu; devamındaki release imza doğrulaması aşağıda kaydedildi. Debug build CI akışında uygulamaya özel debug key kullanır.

Bu Gradle değişikliğinden sonraki ilk yerel build denemeleri uzun sürdü. `c90b32d` ve sonraki CI koşularında Android, backend ve iOS işleri başarılı oldu.

## Android imzalı App Bundle doğrulaması — 2027-01-02

`C:\src\ing_hikaye_flutter` ASCII yolunda Java 21 ile `flutter build appbundle --release --no-pub --dart-define=API_BASE_URL=https://ing-hikaye-api.onrender.com/api --verbose` çalıştırıldı. Release lint ve bundle görevleri tamamlandı; `build/app/outputs/bundle/release/app-release.aab` 50.2 MB olarak üretildi. `jarsigner -verify` dosyanın imzasını doğruladı. Keystore ve `android/key.properties` yerel/ignore edilen dosyalardır; depoya eklenmedi. Bu kontrol AAB üretimi ve imzasını doğrular, Google Play'e yükleme veya mağaza dağıtımını doğrulamaz.

## 10. adım — otomatik kabul kapsamı devamı — 2027-01-02

Bağımsız reproduction projesinde `test/acceptance_gaps_test.dart` eklendi. Üretici boş konu doğrulaması (istek açılmaması), üretim hatasında tekrar deneme (ikinci POST), eksik quiz yanıtında POST yapılmaması, sonuç nesnesi olmadan güvenli geri dönüş, keşif ve lider tablosu boş durumları, iki ekranın API hatası/tekrar deneme görünümü ve admin rol kaydetme hatasında seçimlerin korunması test edildi. Son senaryodaki test, hata halinde rol seçiminin ekrandan kaybolduğunu ortaya çıkardı; `AdminUserRolesScreen` yükleme hatası ile kaydetme hatasını ayıracak şekilde düzeltildi.

Doğrulama: `flutter analyze --no-pub` temiz; `flutter test --no-pub` 31/31 geçti. Bu sayı tüm PDD matrisinin tamamlandığı anlamına gelmez. Profil/düzenleme/ayar rotalarının davranış matrisi, okuyucu ilerleme sınırı, kayıt isteği hata hali, test/cihaz görsel kontrolleri ve tam 21 rota için başarı-boş-hata-tekrar deneme permütasyonları henüz tamamlanmadı. Canlı Android/Render/model testi bu widget testlerine dahil değildir.

## 10. adım — profil, ayarlar ve okuyucu kabulü — 2027-01-02

Widget testlerine profil verisinin API'den yüklenmesi, ayar seviyesinin PATCH edilip GET ile yeniden yüklenmesi ve okuyucunun kayıtlı konumu mevcut kaydırma aralığına sıkıştırması eklendi. Sahte API gerçek kullanıcı/Render verisini kullanmaz. Tam doğrulama: `flutter analyze --no-pub` temiz; `flutter test --no-pub` 34/34 geçti. Bu sonuç, profil düzenleme ekranı ve tüm 21 rota için tam durum matrisi kapsamını kanıtlamaz.

## 10. adım — profil/ayar hata durumları — 2027-01-02

Profil düzenlemede kısa kullanıcı adı için doğrulama ve PATCH yapılmaması; ayar GET hatasında tekrar deneme; ayar PATCH hatasında seçilen değerin korunması; okuma konumu GET hatasında hikâyenin yine kullanılabilir kalması test edildi. Tam doğrulama: `flutter analyze --no-pub` temiz; `flutter test --no-pub` 38/38 geçti. Hata yanıtları sahte API'den döndürüldü; Render ve Android cihazı kullanılmadı.

## 10. adım — profil düzenleme akışı — 2027-01-02

Profil adının başarılı güncellenip tek PATCH göndermesi ve profil rotasına dönmesi; PATCH başarısızlığında girilen adın ekranda kalması test edildi. Tam doğrulama: `flutter analyze --no-pub` temiz; `flutter test --no-pub` 40/40 geçti. API sahte adaptörle çalıştırıldı; gerçek kullanıcı hesabında ad değişimi yapılmadı.

## 10. adım — yönetici kullanıcı listesi — 2027-01-02

Yönetici kullanıcı araması için arama terimi/page query ve ikinci GET sayısı; boş sonuç; yükleme hatası ve tekrar GET doğrulandı. Test düzeneğinde ProviderScope anahtarı benzersiz yapıldı; bir testte önceki adapter'ın yeniden kullanılması böylece engellendi. `flutter analyze --no-pub` temiz ve tüm Flutter testleri 42/42 geçti. Gerçek yönetici API hesabı kullanılmadı.

## Prompt 10 test standardı — 2027-01-02

`docs/prompts/10-testing.md` içine 21 rota için senaryo-durum eşleştirme kaydı, her testte bağımsız API/ProviderScope fixture'ı, başarı/hata/retry istek sayısı ve form korunumu kontrolleri eklendi. Raporun kapsam dışı kalanları ve canlı/cihaz doğrulamasını ayrı göstermesi netleştirildi. Bu prompt düzenlemesi yeni test sonucu değildir; mevcut 42/42 test sayısını değiştirmez.

## 10. adım — yönetici rol güncellemesi — 2027-01-02

Rol güncelleme başarı akışı seçili rol kodlarını tek PUT ile gönderip kullanıcı listesine döner; tüm rolleri kaldırma eylemi istek oluşturmadan engellenir. Hatalı PUT'ta seçimin korunması da ayrı testlidir. `flutter analyze --no-pub` temiz; tam Flutter paketi 44/44 geçti. API sahte adaptörle doğrulandı; canlı yönetici hesabı kullanılmadı.

## 10. adım — bildirim boş/hata durumu — 2027-01-02

Bildirim listesinde boş veri metni, ilk GET hatası ve tekrar deneme isteği doğrulandı. `flutter analyze --no-pub` temiz; `flutter test --no-pub` 45/45 geçti. Fake API kullanıldı. Bu ekran için canlı push notification doğrulaması yapılmadı.

## 10. adım — responsive widget kabulü — 2027-01-02

Profil, ayarlar, bildirimler, admin kullanıcı listesi ve rol yönetimi ekranları 320×640 ve 800×1000 mantıksal pikselde, 1,5× metin ölçeğiyle açıldı. Widget exception/taşma kontrolü iki ölçüde geçti. `flutter analyze --no-pub` temiz; `flutter test --no-pub` 47/47 geçti. Bu test ekran yerleşimini widget düzeyinde doğrular; gerçek Android/iOS cihazında görsel karşılaştırma değildir.

## 10. adım — başarısız auth senaryoları — 2027-01-02

Geçersiz kimlik bilgisiyle giriş ve API reddiyle kayıt test edildi; hata mesajı ile girilmiş alanlar ekranda korunuyor. Giriş hatası widget'ı yeniden kurmasın diye AuthController başarısız login'de zaten signed-out olan durumu tekrar yazmıyor. `flutter analyze --no-pub` temiz ve `flutter test --no-pub` 49/49 geçti. Sahte auth repository kullanıldı; canlı auth servisi doğrulanmadı.

## 10. adım — kalan doğrulama turu — 2027-01-02

Aynı kaynak/çeviri dili seçildiğinde üretim POST'u yapılmadığı; geçersiz hikâye kimliğinde reader API çağrısı çıkmadığı test edildi. Flutter analyze temiz, test paketi 51/51 geçti. `flutter build apk --debug --no-pub --dart-define=API_BASE_URL=https://ing-hikaye-api.onrender.com/api` başarılı oldu. ADB bağlı emulator-5554'e yeni APK yükleme `INSTALL_FAILED_INSUFFICIENT_STORAGE` ile reddedildi; mevcut uygulama/verisi kaldırılmadı. APK cihaz ekranında yeni sürüm olarak doğrulanmış değildir.

## 10. adım — kitaplık silme dönüşü — 2027-01-02

Hikâye silmeyi onayladıktan sonra `/library` rotasına dönüldüğü, liste için ikinci GET çağrısı yapıldığı ve silinen kaydın görünmediği regresyon testi eklendi. Önce test başarısız oldu: route state'i koruduğu için kitaplık eski listeyi gösteriyordu. `LibraryScreen` route extra reload signal'ı ile yeniden yükleniyor. `flutter analyze --no-pub` temiz; Flutter testleri 52/52; debug APK yeniden derlendi. Emülatör install depolama yetersizliğinden hâlâ mümkün değil.

## Android emülatör kullanıcı akışı — 2027-01-02

Kullanıcı tarafından Android emülatöründe gözle doğrulandı: mevcut oturumla uygulama açıldı; AI hikâyesi üretildi ve İngilizce/Türkçe metin göründü; beş soruluk quiz açıldı, gönderildi ve sonuç/XP ekranı geldi; hikâye Kitaplığım'da listelendi; hikâye toplulukla paylaşıldı ve Keşfet listesinde göründü; topluluk hikâyesi ayrıntısı ile Profil, Ayarlar, Bildirimler ve Öğrenme raporu ekranları açıldı. Bu smoke kontrol tam etkileşim, yorum gönderimi, admin rotaları veya bütün hata/boş durumlarını kapsamıyor. Uygulama daha önce kullanıcı tarafından oluşturulmuş Android emülatöründe açıldı; test hesabı/gerçek servis senaryosu dışında başka hesaplara dokunulmadı.

## Android emülatör — yorum, bildirim ve ayar kalıcılığı — 2027-01-02

Kullanıcı emülatörde topluluk hikâyesine `Uygulama testi` yorumunu gönderdi; yorum listede göründü. Okunmamış bildirimde `Okundu` eylemi sonrası düğmenin kaybolduğu doğrulandı. Öğrenme seviyesi A1'den B1'e alınıp kaydedildi; Ayarlar ekranı yeniden açıldığında B1 korundu; kullanıcı başlangıç değerini A1 olarak geri kaydedip bildirdi. Bu, tek test hesabında bu üç akışı doğrular; diğer kullanıcı/rol permütasyonları ve tam ekran matrisi değildir.

## 10. adım — üretim formu dil doğrulaması — 2027-01-02

Emülatörde aynı kaynak/hedef dil gönderildiğinde backend'den İngilizce hata metni geldi. Formda yerel Türkçe doğrulama eksikti. `StoryGeneratorScreen` aynı dil seçimini POST öncesinde reddedecek şekilde düzeltildi; `Hikâye ve çeviri dili farklı olmalı.` mesajı gösterilir. Boş konu ve aynı dil senaryoları fake API ile doğrulanır; `learning_views_test.dart` 39/39 geçti ve `flutter analyze --no-pub` temiz. Güncel istemci derlemesi emülatörde henüz yeniden denenmedi.

## Emülatör — teslim kabul kontrolleri — 2027-01-02

Kullanıcı aynı dil doğrulamasını yeniden başlatılmış uygulamada Türkçe gördü. Kitaplıkta eşleşmeyen arama boş durum gösterdi; arama temizlenince liste geri geldi. Profilde iki harfli ad kaydetme yerel uyarıyla engellendi. Admin kullanıcısı yönetim menüsünü, arama listesini ve rollerini gördü; kendi test yorumunu gizleyince yorum listeden kayboldu. Learner oturumunda Yönetim görünmedi. Canlı ağ kesintisi adımı kullanıcı isteğiyle atlandı. Tam 21 ekran/4 rol hata-boş-responsive matrisi hâlâ açık. `flutter test --no-pub` 48/48 ve `flutter analyze --no-pub` temiz.
