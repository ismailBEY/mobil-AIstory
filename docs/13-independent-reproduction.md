# Bağımsız yeniden üretim sözleşmesi

## Deney sınırı

Kaynak olarak yalnızca docs/ altındaki ortak belgeleri, modülleri ve görev promptlarını kullan. Özgün lib/, server/ ve test/ kodunu üretim sırasında okuma veya kopyalama. Yeni Flutter projesini ayrı klasörde oluştur. Backend yeniden üretimi isteniyorsa API sözleşmesinden ayrı kur; mevcut API kullanılıyorsa bunu raporda belirt. Karşılaştırma aşamasında özgün uygulamadan görüntü ve davranış gözlemi alınabilir. Kod incelemesi yapılırsa kör üretim sonucu olarak işaretleme.

## Öncelik ve çelişki

Yeni görevlerde `docs/12-prompt-standard.md` içindeki normatif öncelik sırası uygulanır: veri/ilişkiler için `03-database-design.md`; API ve JSON için `06-api-contracts.md` ile `16-api-examples.md`; rota ve ekran için `04-screen-inventory.md` ile `17-screen-contracts.md`; state için `18-state-contracts.md`; görev sırası için `19-production-sequence.md`. `15-coding-standards.md` tüm kod kararları için bağlayıcıdır. Görev promptu ve modül belgesi bu sözleşmeleri ayrıntılandırır, değiştiremez. Çelişki varsa kod üretimini durdur; iki belgeyi ve izlenebilirlik kaydını aynı değişiklikte düzelt, sonra devam et. Daha yeni veya daha ayrıntılı yazılmış olması tek başına bir çelişkiyi çözme gerekçesi değildir. Yeni özellik ekleme.

## Ekran karşılaştırması

Aynı emülatör, çözünürlük, yazı ölçeği, tema, dil ve başlangıç verisini kullan. Görüntüyü ekran adı ve durumuyla kaydet. Giriş, kayıt, ana sayfa, üretim, okuyucu, quiz, sonuç, kitaplık, arama, keşif, ayrıntı, profil, ayarlar, bildirim, rapor ve yönetimi ayrı karşılaştır. Her biri için başlık, metin, sıra, hizalama, boşluk, renk, kenarlık ve geri dönüşü değerlendir. Görseli olmayan ekranı doğrulanmadı olarak kaydet.

## Ortak görünüm

Material 3, açık arka plan #F7F7F2, vurgu #236B4A, ana metin #16251F, giriş dolgusu #F6F7F4. Alan köşesi 16 dp, ana düğme en az 54 dp. ScreenFrame başlığı kalın, gövde en çok 900 dp ve SafeArea içindedir. Liste yüklenirken gösterge, hatada bulut simgesi ve Tekrar dene, boşta açıklama ve varsa ilgili eylem göster. İşlem sürerken ikinci gönderimi engelle. Klavye açıkken form kaydırılabilir kalır.

## Doğrulama kaydı

Her senaryoda başlangıç verisi, eylem, beklenen ve gözlenen sonuç, ortam, süre ve durum kaydedilir. Geçti, başarısız, çalıştırılmadı ayrıdır. Örnek API ile geçen test canlı API başarısı sayılmaz. Zaman aşımı modelin geçersiz çıktığını tek başına kanıtlamaz. Görsel benzerlik için ölçüm yapılmadan yüzde verme. Üretim sırasında incelenen kaynakları ve sonradan yapılan düzeltmeleri kaydet.

## Ortak sözleşmelerin kullanımı

API örneklerini docs/16-api-examples.md, yerleşimi docs/17-screen-contracts.md, durum geçişlerini docs/18-state-contracts.md üzerinden uygula. Görevleri docs/19-production-sequence.md sırasıyla tamamla. Yardımcı rota ve geçici form durumlarını özellik sayısına ekleme.
