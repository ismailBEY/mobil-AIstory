# Yeniden üretim bulguları

## Kaynak ve sınırlar

31 Aralık 2026 tarihli ayrı Flutter denemesi ve DOGRULAMA_RAPORU.md esas alındı. Denemede özgün ekran kodlarından bazıları incelendi. Mevcut Node API kullanıldı. Bu nedenle sonuç bağımsız tam proje üretimini kanıtlamaz.

## Bulgular ve belge karşılıkları

| Bulgu | Kanıt ve sınır | Belge karşılığı |
|---|---|---|
| Görsel fark | Giriş ekranları aynı emülatörde karşılaştırıldı. Başlık harf aralığı, açıklama tonu ve alan kenarlıkları farklıydı. | 03 ve ortak görünüm sözleşmesi |
| Canlı üretim | Android testi yaklaşık 9 dakika sonra okuyucuya ulaşamadı. İlk Ollama çıktısı doğrulamadan geçmedi. İkinci denemenin nihai sonucu kaydedilmedi. Kesin neden bilinmiyor. | 07, 10, 11 ve süre/sonuç kaydı |
| Filtre ve ayarlar | Örnek veriyle filtre değişimi ve ayar kaydetme geçti. Canlı kalıcılık bu testle kanıtlanmadı. | 04, 12 ve 10 |
| Okuyucu ve bildirim | Örnek veriyle iki dil, bilgi kartı ve okundu görünümü geçti. Gerçek API sonrası yeniden açılış ayrıca gerekli. | 07, 08 ve 10 |
| Yönetim ve topluluk | Rol atama, moderasyon, paylaşım ve silmenin uçtan uca sonucu doğrulanmadı. | 05, 12, 13 ve 10 |
| Oturum ve gezinme | Android kayıt ve giriş geçti. Soğuk açılışta oturum geri yükleme ve doğrudan rotalar doğrulanmadı. | 01, 03 ve 10 |
| Dağıtım | Android derlendi. Uzak HTTPS, iOS ve web doğrulanmadı. | 11 |
| Kaynak bağımsızlığı | Özgün ekran kodu incelendi ve mevcut backend kullanıldı. | 13 bağımsız üretim sözleşmesi |

## Sonraki deneme

Yalnızca belgelerle yeni bir klasör oluştur. Başlangıçta okunan kaynakları kaydet. Önce derleme ve widget testlerini, ardından ayrı test veritabanıyla canlı akışları çalıştır. Model doğrulama hatasında başarısız koşulu ve süreyi kaydet. Aynı cihazda ekran görüntülerini karşılaştır. Başarısız ve çalıştırılmayan kontrolleri ayrı raporla. Bu belge yeni bir test sonucu içermez.
