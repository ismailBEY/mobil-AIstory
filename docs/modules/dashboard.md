# Ana sayfa modülü

## Amaç ve kapsam

Öğrencinin öğrenmeye hızlı başlamasını ve mevcut ilerlemesini görmesini sağlar. Ana sayfa kişisel karşılama ve hedef ekranlara kısayollar sunar.

## Veri modelleri ve ilişkiler

Oturum yanıtındaki `username`, `xp`, `streak`, `preferred_level` ve `roles` alanları kullanılır. Kaynak `users` ve rol ilişkileridir. Ana sayfa için yeni tablo gerekmez.

Alanların tam tanımları [veri modeli belgesinde](../03-database-design.md) bulunur.

## Ekranlar ve kullanıcı akışları

1. Girişten sonra `/dashboard` açılır.
2. Karşılama ve ilerleme kartında kullanıcı adı, XP, seri ve seviye gösterilir.
3. Öğrenci ve yönetici üretim, kitaplık ve rapor kısayollarını görür. Keşif ve lider tablosu ilgili ekranlara açılır.
4. Alt menü rolün izin verdiği hedefleri gösterir.

## API ve veri iletişimi

`GET /api/auth/me` oturum kullanıcısını döndürür. Ana sayfa mevcut oturum verisini kullanır. `GET /api/user/stats` ayrıntılı istatistik gerektiğinde kullanılabilir.

## İş kuralları ve erişim

Gösterilen istatistikler oturum verisinden alınır. Öğrenci ve yönetici kişisel öğrenme hedeflerini görür. İzleyiciye üretim ve kişisel kitaplık kısayolu gösterilmez.

## Doğrulama ve ekran durumları

Oturum yüklenirken bekleme görünümü kullanılır. Oturum geri yüklenemezse girişe dönülür. İstatistik alanı yoksa mevcut ekranın başlangıç değerleri gösterilir.

## Modüller arası ilişkiler

Kimlik doğrulama oturumu sağlar. Hikâye öğrenme, raporlama, keşif ve profil ekranları kısayolların hedefleridir.

## Mimari ve kodlama kuralları

`DashboardScreen`, `ScreenFrame`, Riverpod oturum durumu ve GoRouter kullanılır. Alt menü `lib/src/home/` altında yönetilir. Kartlar dar ekranlarda kaydırılabilir kalır.

## Test senaryoları ve kabul ölçütleri

1. Öğrenci oturumu açıldığında adı ve ilerleme bilgileri görünür.
2. İzleyici oturumunda üretim kısayolu görünmez.
3. Kısayola dokunulduğunda ilgili rota açılır.
4. Geçersiz oturumda giriş ekranına yönlendirilir.

Bu senaryolar beklenen davranışı tanımlar. Çalıştırılmış doğrulamalar için [test planına](../08-test-plan.md) ve [PDD geliştirme kaydına](../11-pdd-execution-log.md) bakın.

## İlgili görev promptu

[Ana sayfa görev promptu](../prompts/06-dashboard.md) bu gereksinimleri geliştirme adımlarına bağlar. [API sözleşmesi](../06-api-contracts.md) ve [ekran envanteri](../04-screen-inventory.md) ortak ayrıntıları içerir.
