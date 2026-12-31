# Test planı ve doğrulama görev promptu

## Amaç ve kapsam

Flutter ve backend için tekrarlanabilir doğrulama senaryoları oluştur. Mevcut testleri koru, eksik ekran senaryolarını ayrı testlere böl. Gerçek çalıştırma sonuçlarını kaydet.

## Referanslar ve bağlam

docs/08-test-plan.md, docs/04-screen-inventory.md, docs/06-api-contracts.md. Başlamadan önce belirtilen kaynakları oku. İlgili ortak sözleşmeler docs/03-database-design.md, docs/04-screen-inventory.md ve docs/06-api-contracts.md içindedir.

Bağımsız üretimde docs/13-independent-reproduction.md sözleşmesini uygula. Özgün kodu kaynak olarak okuma.

Kod standardı docs/15-coding-standards.md, görünüm docs/10-ui-ux-guidelines.md içindedir.

## Veri modelleri ve ilişkiler

Test verisi için learner, viewer, editor, admin kullanıcıları; id 12 hikâye, soru ve seçenek kimlikleri, okunmamış bildirim ve quiz denemesi üret. Geçici SQLite kullan; gerçek stories.db dosyasını test için değiştirme.

## Ekranlar ve kullanıcı akışları

Widget testlerinde kayıt formu, üretim formu, okuyucu, quiz, kitaplık, keşif, profil ve rapor durumlarını ayrı senaryolarla doğrula. LoadingPanel, ErrorPanel, EmptyPanel ve SnackBar metinlerini kontrol et. Küçük ekran ve klavye açık form için taşma kontrolü ekle.

Ortak görünüm için Material 3, #F7F7F2 arka plan ve #236B4A vurgu kullan. ScreenFrame başlığı ve gövdeyi düzenler. Ağ çağrısında yükleniyor, boş, hata ve başarı durumlarını ayrı göster. Metinleri kaydırılabilir tut, ikon düğmelerine açıklama ekle.

### Örnek test düzeni
- given: boş kayıt formu. when: Hesap oluştur düğmesine dokun. then: zorunlu alan uyarıları görünür, ağ çağrısı yapılmaz.
- given: id 12 hikâyesi ve başarısız paylaşım yanıtı. when: paylaş düğmesine dokun. then: hata gösterilir, is_shared değişmez.
- given: beş sorudan dördü yanıtlandı. when: Testi tamamla. then: eksik yanıt mesajı gösterilir, POST yapılmaz.

Örnek test düzeni
- given: boş kayıt formu. when: Hesap oluştur düğmesine dokun. then: zorunlu alan uyarıları görünür, ağ çağrısı yapılmaz.
- given: id 12 hikâyesi ve başarısız paylaşım yanıtı. when: paylaş düğmesine dokun. then: hata gösterilir, is_shared değişmez.
- given: beş sorudan dördü yanıtlandı. when: Testi tamamla. then: eksik yanıt mesajı gösterilir, POST yapılmaz.

Kontrol kaydı
- Her senaryoda başlangıç verisini, eylemi, gözlenen sonucu ve çalıştırma durumunu kaydet. Çalıştırılmayanları bekliyor olarak işaretle.
- Testte geçici SQLite ve örnek AI yanıtı kullan. Gerçek kullanıcı verisi veya dış AI kotası tüketilmesi gerekmemeli.
- Komut çıktısını kısa özetle. Mevcut test sayısını çalıştırmadan varsayma.

## İş kuralları

Her test bağımsız kurulum ve temizleme kullanır. Ağ yanıtını kontrollü örneklerle temsil et. Başarı, boş sonuç, geçersiz girdi, bağlantı hatası ve rol görünürlüğü için beklenen sonucu açıkça yaz. Gerçek Ollama çağrısı gerektirmeyen testlerde örnek üretim çıktısı kullan.

## API ve veri iletişimi

Flutter testinde Dio yanıtlarını kontrollü örneklerle temsil et. Backend npm test komutu server.test.js çalıştırır. Ollama çıktı doğrulaması için ayrıca node --test server/ollamaStoryService.test.js komutunu proje kökünden çalıştır. /api/auth/register, /api/stories/generate, /api/stories/:id/quiz-attempts, /api/user/report ve /api/admin/users uçları için örnek yanıtları kullan.

### Kontrol kaydı
- Her senaryoda başlangıç verisini, eylemi, gözlenen sonucu ve çalıştırma durumunu kaydet. Çalıştırılmayanları bekliyor olarak işaretle.
- Testte geçici SQLite ve örnek AI yanıtı kullan. Gerçek kullanıcı verisi veya dış AI kotası tüketilmesi gerekmemeli.
- Komut çıktısını kısa özetle. Mevcut test sayısını çalıştırmadan varsayma.

## Roller ve erişim

Test kullanıcıları rol bazlı görünür menüleri ve izinli işlemlerin sonuçlarını temsil eder. Kişisel kayıtların farklı kullanıcılar arasında karışmadığını geçici veriyle doğrula.

## Doğrulama ve hata davranışı

Başarısız testi gizleme. Çalışmayan platform veya eksik ortamı bekliyor olarak kaydet. API hatasında düğme tekrar etkinleşmesini ve girilen form verisinin korunmasını doğrula.

## Modüller arası ilişkiler

Tüm modüllerin kabul ölçütleri bu senaryolara bağlanır. Yayın görevi doğrulama sonuçlarını kullanır.

## Mimari ve kodlama kuralları

flutter analyze ve flutter test proje kökünde, npm test server/ içinde çalışır. Widget testinde sağlayıcıları kontrollü değerlerle değiştir. Test adı giriş, eylem ve beklenen sonucu anlatsın.

## Test senaryoları

- Kayıt formu boşken gönderime basıldığında alan uyarıları görünür ve ağ çağrısı yapılmaz.
- Hikâye paylaşımı başarısız döndüğünde düğmenin paylaşım durumu değişmez.
- Beş sorudan dördü yanıtlandığında test gönderilmez. Beşi de yanıtlandığında sunucu sonucu açılır.
- Rapor örneğinde iki üretim ve bir test varsa özet 2 ve 1 gösterir. Okuma konumu kaydı üretim sayısını değiştirmez.

Boş kayıt → alan hatası. Geçerli giriş → dashboard. Üretim hatası → tekrar dene. Quiz eksik cevap → gönderilmez. Kitaplık silme iptali → kayıt kalır. Rapor yalnızca üretilen sayıyı sayar. Rol seçimi boş → uyarı.

## Kabul ölçütleri

Çalıştırılan komutlar ve sonuçlar kaydedilir; testler gerçek kullanıcı verisini değiştirmez; otomatik kapsam ile yalnızca planlanan senaryolar ayrılır.

## Uygulama talimatı

1. Bu dosyayı ve belirtilen kaynakları oku. Mevcut uygulama ile tanımı karşılaştır, belirsizliği kaydet.
2. Yalnızca bu görevin kapsamını uygula. Ekran metinlerini, alan adlarını, rota ve yanıt biçimlerini koru.
3. Olumlu, boş ve hata senaryolarını doğrula. Çalıştırılmayan kontrolleri açıkça belirt.
4. İlgili modül ve izlenebilirlik belgelerini güncelle. Kapsam dışı işleri ayrı kaydet.

## Yeniden üretim için ayrıntılı kabul koşulları

- Her özellik için olumlu, boş, hata ve yeniden açılış senaryolarını ayrı yaz. Ekranın açılmasını işlemin tamamlanması sayma.
- Filtre testinde cat ve A2 birlikte yalnızca iki koşula uyan kayıtları göstermeli. Alan değişince görünüm yenilenmeli. Eşleşme yokken boş kitaplık mesajından farklı mesaj göster.
- Giriş oturumu geri yükleme, profil değer değişikliği, rol atama, bildirim okundu, yorum moderasyonu ve paylaşım işlemlerini ayrı doğrula. Başarı sonrası veriyi yeniden oku.
- Aynı cihaz ve boyutta özgün ve yeni ekran görüntülerini karşılaştır. Ölçülmeyen ekranlar için benzerlik oranı verme. Çalıştırılmayan kontrolleri açıkça kaydet.

## Bağımsız üretim için kabul sözleşmesi

### Ayrı doğrulama katmanları
- flutter analyze ve flutter test sonuçlarını ayrı kaydet. Widget testinde API yerine örnek yanıt kullan; istek sayısını ve görünür sonucu doğrula.
- Android testinde kayıt → giriş → ana sayfa → üretim → okuyucu → quiz → sonuç akışını ayrı senaryo olarak çalıştır. Gerçek model yoksa üretim testini bekliyor işaretle. Zaman aşımını başarı sayma.
- Filtrede cat + A2 yalnız iki koşulu sağlayan kaydı gösterir. Metni değiştir, filtreyi temizle, boş sonucu kontrol et. Bildirim, profil, rol, paylaşım ve moderasyon işlemlerinde yeniden açıp kalıcılığı doğrula.
- Görsel karşılaştırmada aynı cihaz, çözünürlük, tema, yazı ölçeği ve veri kullan. Her ekran için özgün ve yeni görüntü ile fark listesini kaydet. Çalıştırılmayan senaryolara geçti yazma.

## Modüle özgü uygulama sözleşmesi

[Ortak kod standardı](../15-coding-standards.md) ve [UI/UX kuralları](../10-ui-ux-guidelines.md) uygulanır. Aşağıdaki yöntem adları yeni kod için önerilir. Eşdeğer mevcut yöntemleri koru.

**Sorumluluk:** test/ widget ve birim testleri, server testleri ve cihaz kabul senaryoları ayrı tutulur.
**Yöntemler:** Test adları başlangıç durumunu, eylemi ve beklenen sonucu belirtir. Örnek API ile gerçek API sonuçlarını ayrı kaydet.
**Senaryolar:** cat + A2 filtre, boş sonuç, kayıt doğrulama, oturum yeniden açılışı, profil değişikliği, rol kaydı, bildirim okundu, paylaşım ve yorum moderasyonu.
**Kabul:** flutter analyze, flutter test ve backend test sonuçlarını kaydet. Cihazda üretim → okuyucu → quiz akışını ayrıca çalıştır. Her başarısız veya çalıştırılmayan kontrolü açık yaz.

## İzlenebilirlik kaydı

### Yeni üretim denemesinden çıkarılan kabul ayrıntıları

Her rota için örnek girdi ve beklenen görünümü kaydet. Doğrudan rol rotası, geç dönen üretim isteği, eski hikâyede eksik info, bozuk bildirim JSON ve boş quiz için ayrı senaryo yaz. Derleme, analiz, canlı API ve görsel karşılaştırma sonuçlarını ayrı kaydet.

### Uygulama ve kabul sözleşmesi

Her senaryoda başlangıç verisi, kullanıcı eylemi ve beklenen sonucu yaz. Örnek kayıt senaryosunda boş alanlarla gönderime basıldığında alan uyarısı görünür ve istek yapılmaz. Quizde 4/5 seçimde gönderim engellenir, 5/5 seçimde sunucu sonucu açılır. Kitaplık silme iptalinde DELETE yapılmaz. Ollama doğrulama testi ve canlı üretimi ayrı kaydet. Test komutu, ortam ve sonuç bilgilerini raporla.

### Yeniden üretim için uygulama ve kabul ayrıntıları

Kontrollü yanıtlarla kayıt doğrulaması, üretim hatası, filtre, paylaşım, silme iptali, eksik quiz cevabı, rapor sayımı ve bildirim okundu durumlarını ayrı senaryolara böl. Ollama doğrulama testi gerçek model çağrısı içermez. Cihaz ve uzak ortam kontrollerini ayrı kaydet. Her sonuç için komut, tarih, çıktı ve kapsam belirt.

Görev 10 / Test planı ve doğrulama. Gereksinimi, kullanılan promptu, değişen dosyaları ve gerçekten çalıştırılan kontrolleri docs/07-pdd-traceability.md ile docs/11-pdd-execution-log.md içinde ilişkilendir. Planlanan senaryoları geçmiş test sonucu gibi kaydetme.
