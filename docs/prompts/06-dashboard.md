# Ana sayfa görev promptu

## Amaç ve kapsam

Ana sayfayı oturum kullanıcısının gerçek verileriyle ve role uygun kısayollarla geliştir.

## Referanslar ve bağlam

docs/modules/dashboard.md, docs/04-screen-inventory.md, docs/10-ui-ux-guidelines.md, lib/src/screens/learning_screens.dart

## Veri modelleri ve ilişkiler

Kullanıcı adı, xp, streak ve preferred_level oturum kullanıcı verisinden alınır. Yeni tablo gerekmez.

## Ekranlar ve kullanıcı akışları

/dashboard karşılama ve ilerleme kartını gösterir. Kısayollar /stories/generate, /library, /explore, /activity ve /leaderboard hedeflerine gider.

## İş kuralları

Öğrenci ve yönetici kişisel öğrenme kısayollarını görür. İzleyici yalnızca izinli hedefleri görür. Başlangıç değerleri veri yoksa uygun biçimde gösterilir.

## API ve veri iletişimi

GET /api/auth/me oturum kullanıcısını, GET /api/user/stats istatistikleri sağlar. Mevcut oturum verisini kullanırken gereksiz istek yapma.

## Roller ve erişim

Menü görünürlüğü role bağlıdır. Kısayol hedefinin izin koşulları yönlendirme ve sunucuda da uygulanır.

## Doğrulama ve hata davranışı

Oturum yüklenirken bekleme göster. Veri alınamazsa anlaşılır hata ve yeniden deneme sun.

## Modüller arası ilişkiler

Kimlik doğrulama oturumu, raporlama ilerlemeyi, hikâye modülü üretim hedefini sağlar.

## Mimari ve kodlama kuralları

DashboardScreen ve ScreenFrame düzenini koru. Dar ekranlarda kaydırılabilir içerik ve erişilebilir etiketler kullan.

## Test senaryoları

Learner → üretim kısayolu görünür. Viewer → üretim görünmez. Kısayola dokunma → ilgili rota açılır.

## Kabul ölçütleri

Kartlarda gerçek kullanıcı bilgileri görünür. Menü hedefleri rol kapsamına uyar.

## Uygulama talimatı

İlgili kaynakları incele, görevi mevcut yapı içinde uygula, değişiklikleri gözden geçir ve ilgili doğrulamaları çalıştır. Sonuçları belgelere yansıt.

## İzlenebilirlik kaydı

Gereksinim, görev dosyası, değişen kod ve gerçekleşen doğrulamaları docs/07-pdd-traceability.md ve docs/11-pdd-execution-log.md ile ilişkilendir. Bekleyen işleri belirt.
