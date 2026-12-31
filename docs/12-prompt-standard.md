# PDD prompt standardı

## Amaç
Her görev, bağımsız uygulanabilir bir teknik sözleşme olmalıdır. Ortak kurallar docs/15-coding-standards.md, görünüm docs/10-ui-ux-guidelines.md, rotalar docs/04-screen-inventory.md, veri ve API docs/03-database-design.md ile docs/06-api-contracts.md içindedir. Üretim sınırı docs/13-independent-reproduction.md ile belirlenir.

## Zorunlu bölümler
1. Amaç ve kapsam: kullanıcı ihtiyacı, kapsam dışı işler.
2. Referanslar ve bağlam: belge yolları ve görev bağımlılıkları.
3. Veri modelleri ve ilişkiler: alan, tür, varsayılan, nullable ve örnek.
4. Ekranlar ve kullanıcı akışları: rota, bileşen ağacı, ölçü, metin, eylem, geri dönüş.
5. İş kuralları: sınırlar, işlem sırası ve kalıcılık.
6. API ve veri iletişimi: yöntem, yol, gövde, yanıt ve hata örneği.
7. Roller ve erişim: görünür işlemler ve sahiplik.
8. Doğrulama ve hata davranışı: yükleme, boş, hata, başarı ve yeniden deneme.
9. Modüller arası ilişkiler: giriş ve çıkış verileri, bağımlılıklar.
10. Mimari ve kodlama kuralları: dosya, sınıf, yöntem imzası, durum sahibi ve yaşam süresi.
11. Test senaryoları: başlangıç verisi, eylem, beklenen sonuç ve istek sayısı.
12. Kabul ölçütleri: gözlenebilir tamamlanma koşulları.
13. Uygulama talimatı: geliştirme sırası ve kapsam sınırı.
14. İzlenebilirlik kaydı: gereksinim, görev, dosya ve gerçek test sonucu.

## Yazım kuralları
- Önerilen yöntem imzaları Dart türlerini ve asenkron dönüşü, Node yöntemleri parametre ve dönüş biçimini belirtir. Sözleşme örnekleri uygulama kodu yerine geçmez.
- Widget ağacında sıralamayı ve ölçüleri belirt. dp yerleşim, sp yazı boyutudur. Ekran dışına taşma ve klavye durumunu tanımla.
- API örneklerinde gerçek alan adlarını koru. Örnek kimlikler temsilidir. Liste, nesne ve eksik alan durumlarını ayır.
- Her durum değişiminin sahibi ve tetikleyicisi tanımlanır. Başarısız işlemde korunacak veri belirtilir.
- Ortak kuralları bağlantıyla paylaş. Göreve özgü davranışları ilgili promptta açıkla. Aynı sözleşmeyi tekrar etme.
- Testin çalıştırılması ile planlanmasını ayır. Canlı API, örnek veri ve görsel kontrol sonuçlarını ayrı kaydet.

## Şablon
Yeni görevlerde docs/prompts/_template.md kullanılır. Modül belgeleri kapsamı ve bağımlılıkları taşır. Görev promptu uygulama sözleşmesini taşır. Çelişkilerde docs/13-independent-reproduction.md içindeki öncelik kuralı uygulanır.

## Durum ve akış sözleşmesi

- Her sınıf için alanları, nullable durumunu, constructor girdilerini ve yöntem dönüş türlerini belirt.
- Ortak durumun sahibi, ilk değer, yükleme tetikleyicisi, başarı ve hata geçişleri yazılır. Yerel form taslağı ile ortak oturum durumu ayrılır.
- Her rotada kimlik, geçici veri, doğrudan açılış ve geri dönüş davranışı belirtilir. Ekran kapanınca geç yanıtın etkisi açıklanır.
- Ekran ağacı bileşen sırası, ölçü, metin ve etkileşimleri içerir. Farklı ekran boyutunda kaydırma ve klavye davranışı belirtilir.
- API örneklerinde gerçek alan adları, liste veya nesne biçimi, eksik alanlar ve başarısız yanıtlar belirtilir. Örnekler kısaltılmışsa bunu yaz.
- Kabul senaryolarında başlangıç verisi, eylem, görünen sonuç, istek sayısı ve yeniden açılış sonucu yer alır. Canlı ve örnek testleri ayır.
- Modül ile görev promptu çelişirse ilgili belgeleri birlikte düzelt. Görev sırası ve ortak bağımlılıkları açıkça belirt.

## Ortak sözleşme bağlantıları

Her görev ve modül docs/16-api-examples.md, docs/17-screen-contracts.md, docs/18-state-contracts.md ve docs/19-production-sequence.md belgelerine bağlanır. Örnek JSON alanları, ekran ağacı, durum sahibi ve görev ön koşulları birbiriyle uyumlu tutulur. Yeni bir davranış eklendiğinde ilgili görev ve modül birlikte güncellenir.
