# Üretim sırası

Bu sıra [bağımsız üretim sözleşmesi](13-independent-reproduction.md) ile ayrı bir klasörde uygulanır. 01–13 numaraları görev kimliğidir. Aşağıdaki sıra bağımlılıkları gözetir. Her aşamada yalnız ilgili görev promptunu ve onun bağlı belgelerini kullan. Başarısız kabul koşulunu kaydet ve bağımlı göreve geçmeden düzelt.

| Sıra | Görev | Ön koşul | Çıktı ve sonraki görev için kontrol |
|---:|---|---|---|
| 1 | 01 proje kurulumu | Yok | Flutter uygulama kabuğu, tema, rota ve ortak bileşenler. Uygulama açılır. |
| 2 | 02 veritabanı ve roller | 01 | Backend veri şeması ve başlangıç verileri. Geçici veritabanı başlatılır. |
| 3 | 03 oturum | 01, 02 | Giriş, kayıt, oturum durumu ve yönlendirme. Başarılı ve hatalı giriş görünür. |
| 4 | 04 kullanıcı yönetimi | 03 | Profil, ayarlar ve düzenleme. Kaydedilen tercih yeniden açılışta görünür. |
| 5 | 05 rol yönetimi | 02, 03 | Yönetim kullanıcı listesi ve rol düzenleme. Seçim kaydedilip yeniden yüklenir. |
| 6 | 06 dashboard | 03, 04 | Karşılama, istatistik ve kısa yollar. İstatistik hatasında gezinme kalır. |
| 7 | 07 hikâye öğrenme | 02, 03 | Üretim, çift dilli okuyucu, konum ve beş soruluk quiz. Sonuç sunucudan gelir. |
| 8 | 12 kitaplık | 03, 07 | Kişisel liste, arama, ayrıntı, paylaşım ve silme. Paylaşım yeniden yüklenir. |
| 9 | 13 topluluk | 03, 07, 12 | Keşif, yorum ve sıralama. Paylaşılan hikâye keşifte görünür. |
| 10 | 08 bildirim | 03 | Bildirim listesi ve okundu işlemi. Yeniden açılışta durum korunur. |
| 11 | 09 raporlama | 03, 07 | Haftalık oluşturulan hikâye ve test özeti. Etiket hesaplanan değerle uyumludur. |
| 12 | 10 test | 01–09, 12, 13 | Birim, widget ve geçici veritabanı testleri. Sonuçlar ayrı kaydedilir. |
| 13 | 11 dağıtım | 10 ve açık test sonuçları | Paketleme ve çalıştırma yönergeleri. Android ve backend çalıştırma sonuçları kaydedilir. |

## Görev teslimi

Her görev sonunda dosya listesi, ilgili gereksinim, çalıştırılan komut, çıkış kodu, gözlenen sonuç ve açık işler docs/07-pdd-traceability.md ve docs/11-pdd-execution-log.md içine yazılır. Test çalıştırılmadıysa nedenini belirt. Ortak sözleşme değiştiyse etkilediği görevleri yeniden kontrol et.

## Bağımsız doğrulama

Yeni projeyi ayrı dizinde oluştur. Üretimde yalnız docs belgelerini kullan. Karşılaştırmada aynı ekran boyutu, tema, dil ve örnek veriyle ekranları karşılaştır. Örnek API, canlı API ve yerel model sonuçlarını ayrı kaydet. Özgün kaynak kodu okunduysa bağımsız üretim olarak işaretleme.

## Ek kabul kapsamı

07 Ollama çıktı ve tekrar sözleşmesini, 08 bildirim olaylarını, 10 tüm ekranların kabul matrisini, 11 ortam bazlı teslim ölçütlerini uygular. Bunlar mevcut görevlerin kapsamıdır. Yeni görev sayısı değişmez.
