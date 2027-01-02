# Raporlama modülü

## Amaç ve kapsam

Öğrencinin haftalık öğrenme özetini ve son testlerini göster. Mevcut API alanlarının anlamını koru. Kelime veya cümle yapısı ölçümleri ekleme.

## Referanslar ve bağlam

Ortak sözleşmeler için [API örnekleri](../16-api-examples.md), [ekran sözleşmeleri](../17-screen-contracts.md), [durum sözleşmeleri](../18-state-contracts.md) ve [üretim sırası](../19-production-sequence.md) belgelerini kullan. Göreve ait rota, veri ve durum ayrıntılarını bu belgedeki kapsamla sınırla.

Ortak veri modeli docs/03-database-design.md, ekran envanteri docs/04-screen-inventory.md ve API sözleşmesi docs/06-api-contracts.md içindedir. İlgili görev promptunu, docs/10-ui-ux-guidelines.md ve docs/15-coding-standards.md belgelerini kullan. Bağımsız üretimde docs/13-independent-reproduction.md kurallarını uygula.

## Veri modelleri ve ilişkiler

Rapor storiesThisWeek,quizzesThisWeek,xp,streak,level ve tips alanlarını döndürür. storiesThisWeek son yedi günde oluşturulan kişisel hikâyeleri sayar. Deneme kaydı topic,score,total_questions,completed_at alanlarını taşır. created_at ile completed_at farklı olayları ifade eder.

## Ekranlar ve kullanıcı akışları

/activity başlığı Öğrenme raporu. 18 padding içinde kartta sırasıyla Bu hafta oluşturulan hikâye, Tamamlanan test, Toplam XP, Günlük seri göster. Kart altında Son testler başlığı ve en çok 10 satır yer alır. Satırda quiz ikonu, konu, dd.MM.yyyy tarih ve doğru/toplam puanı göster. Ana sayfa ve profilden açılır.

Ortak görünüm için Material 3, #F7F7F2 arka plan ve #236B4A vurgu kullan. ScreenFrame başlığı ve gövdeyi düzenler. Ağ çağrısında yükleniyor, boş, hata ve başarı durumlarını ayrı göster. Metinleri kaydırılabilir tut, ikon düğmelerine açıklama ekle.

### Ölçüm tanımı
- storiesThisWeek, stories.created_at son yedi gün içinde olan ve user_id oturum sahibine eşit kayıtların sayısıdır. reading_progress tamamlanması bu sayıya dahil değildir.
- quizzesThisWeek, completed_at son yedi gün içinde olan kişisel denemelerin sayısıdır. Son testlerde topic, completed_at, score ve total_questions kullan.
- Ekran etiketi Bu hafta oluşturulan hikâye olarak gösterilir. Sayım okuma ilerlemesinden etkilenmez.

### Ölçüm ve ekran sözleşmesi
- /activity ekranında özet kartı sırasıyla Bu hafta oluşturulan hikâye, Tamamlanan test, Toplam XP, Günlük seri satırlarını içerir.
- storiesThisWeek, son yedi günde oluşturulan kişisel hikâyeleri sayar. Okuyucu konumu değişince sayı artmaz. Bu tanım gelecekteki uygulamalarda da korunur.
- quizzesThisWeek tamamlanma tarihine göre hesaplanır. Son testlerde en fazla 10 satır, konu, dd.MM.yyyy tarih ve score/total_questions gösterilir.
- İlk satır Bu hafta oluşturulan hikâye yazar. Sunucunun öneri metni de oluşturma hedefini belirtir.
### Örnek yanıt
{"storiesThisWeek":2,"quizzesThisWeek":1,"xp":120,"streak":2,"level":1,"tips":[]}
### Beklenen görünüm
Özet 2, 1, 120 XP ve 2 gün gösterir. Geçmiş boşsa özet görünmeye devam eder. İki isteğin biri başarısızsa yeniden deneme göster.

## İş kuralları

Haftalık pencere son 7 gündür. Hikâye sayısı okuma tamamlanmasını değil oluşturulmayı ölçer. Test sayısı completed_at üzerinden hesaplanır. Eksik sayısal alanlarda 0, konu yoksa Hikâye göster. XP ve seri sunucu değerleridir.

## API ve veri iletişimi

GET /api/user/report örnek {storiesThisWeek:2,quizzesThisWeek:1,xp:120,streak:2,level:1,tips:[]}. GET /api/user/quiz-attempts deneme dizisini döndürür. İki isteği birlikte yükle; istemcide puan hesaplama.

### Örnek kabul
- Son yedi günde iki üretim ve bir test varsa kart 2 ve 1 gösterir. Yalnızca okuyucu konumu kaydetmek üretim sayısını değiştirmez.
- Son test listesi en çok 10 kayıt gösterir. Tarihi dd.MM.yyyy biçimlendir, puanı 2/3 gibi yaz. İki yanıtın biri başarısızsa tüm ekran için yeniden deneme sun.

## Roller ve erişim

learner/admin kendi rapor ve test geçmişini görür. viewer/editor kişisel rapor rotasını görmez.

## Doğrulama ve hata davranışı

İki istek sürerken LoadingPanel göster. İsteklerden biri başarısızsa ErrorPanel ile yeniden dene sun. Boş geçmişte özet değerlerini koru ve Son testler altında boş listeyi işle.

## Modüller arası ilişkiler

Hikâye üretimi stories kayıtlarını, quiz tamamlanması quiz_attempts ve XP verisini oluşturur. Dashboard ve profil rapora bağlantı sağlar.

## Mimari ve kodlama kuralları

ActivityReportScreen account_screens.dart içinde Future.wait ile iki yanıtı alır. Tarihte shared.dart prettyDate kullan. İki isteğin birisi hata verirse ekranın ortak yüklemesi hata durumuna geçer. Başlık ve API sayım anlamını birlikte güncelle.

## Test senaryoları

Yeni hesap → sıfır sayılar. Bir hikâye üret → oluşturulan hikâye sayısı artar. Yalnızca okuma konumu kaydet → oluşturulan sayısı değişmez. Test bitir → test sayısı ve geçmiş güncellenir. İstek hatası → tekrar dene.

## Kabul ölçütleri

Etiket sayımın gerçek anlamını açıklar; haftalık değerler ve son 10 test sunucu yanıtıyla eşleşir; başka kullanıcı verisi görünmez.

## Uygulama talimatı

Bu modül için eşleşen görev promptunu uygula. Kapsam dışı ekran veya veri modeli ekleme. Önce mevcut davranışı tanımla, ardından uygulanacak değişiklikleri ve doğrulamayı sırala.

## Yeniden üretim doğrulaması

Bu modülün ekran, veri ve işlem kabul koşulları [görev 09](../prompts/09-reporting.md) içindeki “Yeniden üretim için ayrıntılı kabul koşulları” bölümündedir. Uygulamadan sonra her eylemin sonucunu yeniden yükleyerek doğrula. Yalnızca ekranın açılmasını başarı sayma. Görsel referans yoksa eşleşmeyi doğrulanmadı olarak kaydet.

## Bağımsız üretim

Ortak görünüm, kaynak sınırı ve doğrulama kuralları için [bağımsız üretim sözleşmesini](../13-independent-reproduction.md) uygula. Eşleşen görev promptundaki kabul koşullarını modülün davranışlarıyla birlikte kullan.

## Modüle özgü uygulama sözleşmesi

Bu modülün görevi [görev promptu](../prompts/09-reporting.md) ile yürütülür. [Kod standardı](../15-coding-standards.md) ve [UI/UX kuralları](../10-ui-ux-guidelines.md) ortaktır.

**Sorumluluk:** ActivityReportScreen account_screens.dart içinde rapor ve son testleri birleştirir.
**Yöntemler:** loadReport, prettyDate. GET /user/report ve GET /user/quiz-attempts yanıtlarını birlikte bekle; ikisinden biri başarısızsa ortak tekrar deneme göster.
**Görünüm:** Özet kartı Bu hafta oluşturulan hikâye, Tamamlanan test, Toplam XP, Günlük seri sırasındadır. Altında Son testler, konu, tarih ve doğru/toplam bulunur. En çok 10 satır.
**Veri:** storiesThisWeek son 7 günde oluşturulan hikâyeler, quizzesThisWeek tamamlanan testlerdir. xp ve streak sunucudan alınır.
**Kabul:** Okuma konumu değişince oluşturma sayısı değişmez. Boş geçmişte özet kalır. İsteklerden biri başarısızsa tekrar dene göster.

## İzlenebilirlik kaydı

### Yeniden üretim için davranış sözleşmesi

Rapor ve son test isteklerini birlikte yükle. Özet satırlarını oluşturulan hikâye, tamamlanan test, toplam XP ve günlük seri sırasıyla göster. Son testler en fazla 10 satırdır. Bir istek başarısızsa tekrar dene sun.

Görev 09 / Raporlama. Gereksinimi, kullanılan promptu, değişen dosyaları ve gerçekten çalıştırılan kontrolleri docs/07-pdd-traceability.md ile docs/11-pdd-execution-log.md içinde ilişkilendir. Planlanan senaryoları geçmiş test sonucu gibi kaydetme.

[Görev promptu](../prompts/09-reporting.md) · [Ekran envanteri](../04-screen-inventory.md) · [API sözleşmesi](../06-api-contracts.md)
