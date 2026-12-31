# UI/UX Kuralları

- Mobil öncelikli, dar ekranda tek sütun ve genişlik sınırlarıyla taşmayan içerik kullan.
- Ana yönlendirme beş hedefi içerir: Ana Sayfa, Üret, Kitaplık, Keşfet, Profil.
- Başlıklar, form alanları, boş durumlar ve hata metinleri Türkçe; örnek hikâye dili seçilebilir.
- Her ağ ekranında yükleniyor/hata/boş/başarılı durumlarını ayrı ele al. Liste ekranlarında yenileme hareketi sun.
- Metinleri ölçeklenebilir bırak; sabit yükseklikli uzun metin kartlarından kaçın; klavye açılınca form alanları kaydırılabilir olsun.
- Dokunma kontrollerine metin etiketi/tooltip ekle; hata rengini ve başarı rengini metinle birlikte kullan.
- Admin yönetim ekranı yalnızca admin rolünde açılır; editör yorum satırlarında moderasyon işlemi görür; viewer yorum gönderme kontrolü görmez.
- Kelime kartı, Word Mastery, kelime ezberleme ve gramer/cümle yapısı menüsü ya da ekranı ekleme.
- Android debug derlemesinde yerel HTTP kullanılabilir; release ve uzak ortam HTTPS ister.

## Ekran doğrulama listesi

21 rota [`04-screen-inventory.md`](04-screen-inventory.md) içinde listelenmiştir. Üretim formu, reader, quiz, kütüphane, topluluk, profil ve rol ekranları gerçek API'ye bağlıdır. Hata/boş/yükleniyor durumları `lib/src/screens/shared.dart` bileşenleriyle sunulur.

## Modül bazında görünüm

Her modülün ekran sırası ve etkileşimleri ilgili docs/modules/ belgesinde, uygulama adımları eşleşen docs/prompts/ dosyasındadır. Ölçüler dp, yazı boyutları sp olarak belirtilir. Uzun metinlerde sarılma, klavye ve büyük yazı ölçeği kontrol edilir. Görsel karşılaştırmada aynı cihaz ve veri kullanılır.
