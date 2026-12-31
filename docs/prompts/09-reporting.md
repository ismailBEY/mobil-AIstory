# Raporlama görev promptu

## Amaç ve kapsam

Öğrencinin haftalık öğrenme özetini ve son testlerini göster. Mevcut API alanlarının anlamını koru. Kelime veya cümle yapısı ölçümleri ekleme.

## Referanslar ve bağlam

docs/modules/reporting.md, docs/06-api-contracts.md. Başlamadan önce belirtilen kaynakları oku. İlgili ortak sözleşmeler docs/03-database-design.md, docs/04-screen-inventory.md ve docs/06-api-contracts.md içindedir.

Bağımsız üretimde docs/13-independent-reproduction.md sözleşmesini uygula. Özgün kodu kaynak olarak okuma.

Kod standardı docs/15-coding-standards.md, görünüm docs/10-ui-ux-guidelines.md içindedir.

## Veri modelleri ve ilişkiler

Rapor storiesThisWeek,quizzesThisWeek,xp,streak,level ve tips alanlarını döndürür. storiesThisWeek son yedi günde oluşturulan kişisel hikâyeleri sayar. Deneme kaydı topic,score,total_questions,completed_at alanlarını taşır. created_at ile completed_at farklı olayları ifade eder.

## Ekranlar ve kullanıcı akışları

/activity başlığı Öğrenme raporu. 18 padding içinde kartta sırasıyla Bu hafta oluşturulan hikâye, Tamamlanan test, Toplam XP, Günlük seri göster. Kart altında Son testler başlığı ve en çok 10 satır yer alır. Satırda quiz ikonu, konu, dd.MM.yyyy tarih ve doğru/toplam puanı göster. Ana sayfa ve profilden açılır.

Ortak görünüm için Material 3, #F7F7F2 arka plan ve #236B4A vurgu kullan. ScreenFrame başlığı ve gövdeyi düzenler. Ağ çağrısında yükleniyor, boş, hata ve başarı durumlarını ayrı göster. Metinleri kaydırılabilir tut, ikon düğmelerine açıklama ekle.

### Ölçüm tanımı
- storiesThisWeek, stories.created_at son yedi gün içinde olan ve user_id oturum sahibine eşit kayıtların sayısıdır. reading_progress tamamlanması bu sayıya dahil değildir.
- quizzesThisWeek, completed_at son yedi gün içinde olan kişisel denemelerin sayısıdır. Son testlerde topic, completed_at, score ve total_questions kullan.
- Ekran etiketi Bu hafta oluşturulan hikâye olarak gösterilir. Sunucunun öneri metni de oluşturma hedefini belirtir.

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

ActivityReportScreen account_screens.dart içinde Future.wait ile iki yanıtı alır. Tarihte shared.dart prettyDate kullan. Başlık ve API sayım anlamını birlikte güncelle.

## Test senaryoları

Yeni hesap → sıfır sayılar. Bir hikâye üret → oluşturulan hikâye sayısı artar. Yalnızca okuma konumu kaydet → oluşturulan sayısı değişmez. Test bitir → test sayısı ve geçmiş güncellenir. İstek hatası → tekrar dene.

## Kabul ölçütleri

Etiket sayımın gerçek anlamını açıklar; haftalık değerler ve son 10 test sunucu yanıtıyla eşleşir; başka kullanıcı verisi görünmez.

## Uygulama talimatı

1. Bu dosyayı ve belirtilen kaynakları oku. Mevcut uygulama ile tanımı karşılaştır, belirsizliği kaydet.
2. Yalnızca bu görevin kapsamını uygula. Ekran metinlerini, alan adlarını, rota ve yanıt biçimlerini koru.
3. Olumlu, boş ve hata senaryolarını doğrula. Çalıştırılmayan kontrolleri açıkça belirt.
4. İlgili modül ve izlenebilirlik belgelerini güncelle. Kapsam dışı işleri ayrı kaydet.

## Yeniden üretim için ayrıntılı kabul koşulları

- “Bu hafta oluşturulan hikâye” son 7 günde oluşturulan kayıtları ifade eder. Okuma sayısı olarak etiketleme. Tamamlanan testleri tamamlanma tarihine göre göster.
- Rapor ve test geçmişini yükle. Son 10 testte konu, tarih ve doğru/toplam göster. Sayısal eksiklerde 0, konu eksikse Hikâye kullan. XP ve seriyi sunucudan al.
- Kabulde oluşturulan fakat okunmayan hikâyenin oluşturma sayısını artırdığını doğrula. Test tamamlandığında raporu yenile ve sunucu sonucuyla karşılaştır.

## Bağımsız üretim için kabul sözleşmesi

### Sayım ve tarih kabulü
- /activity açıldığında /user/report ve /user/quiz-attempts yüklenir. İkisi de başarılıysa özet ve son 10 deneme gösterilir. Birisi başarısızsa yeniden deneme sun.
- storiesThisWeek son 7 günde oluşturulan hikâyeleri sayar, etiket Bu hafta oluşturulan hikâye olur. quizzesThisWeek tamamlanan testleri sayar. XP ve seri sunucu değeridir.
- Deneme satırı konu, dd.MM.yyyy tarih ve score/total_questions gösterir. Boş geçmişte özet görünür kalır. Oluşturulmuş fakat okunmamış hikâye ile sayım anlamını test et.

## Modüle özgü uygulama sözleşmesi

[Ortak kod standardı](../15-coding-standards.md) ve [UI/UX kuralları](../10-ui-ux-guidelines.md) uygulanır. Aşağıdaki yöntem adları yeni kod için önerilir. Eşdeğer mevcut yöntemleri koru.

**Sorumluluk:** ActivityReportScreen account_screens.dart içinde rapor ve son testleri birleştirir.
**Yöntemler:** loadReport, formatLocalDate. GET /user/report ve GET /user/quiz-attempts yanıtlarını birlikte bekle.
**Görünüm:** Özet kartı Bu hafta oluşturulan hikâye, Tamamlanan test, Toplam XP, Günlük seri sırasındadır. Altında Son testler, konu, tarih ve doğru/toplam bulunur. En çok 10 satır.
**Veri:** storiesThisWeek son 7 günde oluşturulan hikâyeler, quizzesThisWeek tamamlanan testlerdir. xp ve streak sunucudan alınır.
**Kabul:** Okuma konumu değişince oluşturma sayısı değişmez. Boş geçmişte özet kalır. İsteklerden biri başarısızsa tekrar dene göster.

## İzlenebilirlik kaydı

### Yeni üretim denemesinden çıkarılan kabul ayrıntıları

Son testleri completed_at tarihinden dd.MM.yyyy biçiminde göster. Rapor ve geçmiş isteklerinin ikisi bitmeden içerik gösterme. Boş geçmişte özet kalır. Sonuçlardan biri hata verirse tekrar dene iki isteği yeniden yükler.

### Uygulama ve kabul sözleşmesi

/activity açılışında GET /user/report ve GET /user/quiz-attempts çağrılarını birlikte başlat. Özet kartında storiesThisWeek, quizzesThisWeek, xp, streak sırasını koru. Son testlerde en çok 10 satır göster. Satırda konu, tarih dd.MM.yyyy ve score/total_questions bulunur. Örnek 2 üretim ve 1 tamamlanan test için ilk iki değer 2 ve 1 olur. Okuma konumu değişince üretim sayısı değişmez. İki yanıttan biri başarısızsa tekrar dene sun.

### Yeniden üretim için uygulama ve kabul ayrıntıları

/activity açılışında /user/report ve /user/quiz-attempts birlikte yüklenir. Özet kartında Bu hafta oluşturulan hikâye, Tamamlanan test, Toplam XP, Günlük seri sırasını koru. Son testler en fazla 10 satır gösterir. İki yanıttan biri başarısızsa yeniden deneme sun. Son yedi gün created_at ile completed_at sayımlarını ayrı tut. Kabulde boş geçmişte özet kartını koru.

Görev 09 / Raporlama. Gereksinimi, kullanılan promptu, değişen dosyaları ve gerçekten çalıştırılan kontrolleri docs/07-pdd-traceability.md ile docs/11-pdd-execution-log.md içinde ilişkilendir. Planlanan senaryoları geçmiş test sonucu gibi kaydetme.
