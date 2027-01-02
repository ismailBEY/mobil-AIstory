# Raporlama görev promptu

## Amaç ve kapsam

Haftalık öğrenme özeti ve son testleri göster. Sayımı sunucu yapar.

## Referanslar ve bağlam

Kesinlik, normatif kaynak önceliği ve doğrulama dili için docs/12-prompt-standard.md kurallarını uygula.

Ortak sözleşmeler için [API örnekleri](../16-api-examples.md), [ekran sözleşmeleri](../17-screen-contracts.md), [durum sözleşmeleri](../18-state-contracts.md) ve [üretim sırası](../19-production-sequence.md) belgelerini kullan. Göreve ait rota, veri ve durum ayrıntılarını bu belgedeki kapsamla sınırla.

Önce [gereksinim belgesi](../modules/reporting.md), [kod standardı](../15-coding-standards.md), [UI/UX](../10-ui-ux-guidelines.md), [API](../06-api-contracts.md), [rota envanteri](../04-screen-inventory.md) ve [bağımsız üretim sözleşmesini](../13-independent-reproduction.md) oku.

03 oturumu, 07 hikâye ve quiz kayıtları gerekir. Özgün uygulama kodunu üretim kaynağı olarak okuma.

## Veri modelleri ve ilişkiler

Report: storiesThisWeek, quizzesThisWeek, xp, streak, level int, tips liste. QuizAttempt: topic nullable String, score ve total_questions int, completed_at tarih.

## Ekranlar ve kullanıcı akışları

### /activity

`ScreenFrame → ListView(18) → özet Card → Son testler → ListTile`

Özet sırası Bu hafta oluşturulan hikâye, Tamamlanan test, Toplam XP, Günlük seri. Son testlerde quiz ikonu, konu, tarih ve doğru/toplam.

## İş kuralları

Haftalık pencere son 7 gündür. storiesThisWeek oluşturma sayısıdır. quizzesThisWeek tamamlanan test sayısıdır. En çok 10 test göster. Eksik sayıda 0, konuda Hikâye kullan. İsteklerden biri başarısızsa tekrar dene sun.

## API ve veri iletişimi

GET /api/user/report → {"storiesThisWeek":2,"quizzesThisWeek":1,"xp":120,"streak":2,"level":1,"tips":[]}. GET /api/user/quiz-attempts → [{"topic":"Lost cat","score":4,"total_questions":5,"completed_at":"2026-12-31T10:00:00Z"}].

## Roller ve erişim

Yetki kodları ve tam rol matrisi [kimlik doğrulama sözleşmesinde](../05-authentication-authorization.md) tanımlıdır. UI görünürlüğü backend authorization yerine geçmez. Her korumalı istek Bearer JWT, endpoint izni ve gerekiyorsa kullanıcı/kaynak sahipliğiyle doğrulanır.

### Bu göreve özel rol sınırı

Yalnız learner/admin kendi rapor ve quiz geçmişini görür. Viewer/editor için kişisel rapor çağrısı gönderilmez. storiesThisWeek oluşturulan hikâye sayısıdır.
## Doğrulama ve hata davranışı

İki yanıt bekleniyor → ikisi hazırsa özet ve geçmiş. Bir istek başarısızsa hata ve yeniden deneme. Geçmiş boşsa özet görünür kalır.


## Modüller arası ilişkiler

03 oturumu, 07 hikâye ve quiz kayıtları gerekir.

## Mimari ve kodlama kuralları

| Dosya | Sınıf veya yöntem sözleşmesi | Sorumluluk |
|---|---|---|
| `lib/src/screens/account_screens.dart` | `ActivityReportScreen` | Özet ve son test listesini gösterir. |
| `lib/src/screens/account_screens.dart` | `loadReport() → Future<void>` | Rapor ve test geçmişini birlikte yükler. |
| `lib/src/screens/shared.dart` | `prettyDate(dynamic value) → String` | Geçerli tarihi dd.MM.yyyy, eksik tarihi — olarak biçimler. |

İmzalar yeni üretim için hedef sözleşmedir. Aynı sorumluluktaki yöntemleri ilgili sınıfta tut; ayrı bir global durum oluşturma. Widget geçici form durumunu, Riverpod ortak oturum durumunu yönetir. Asenkron işlem tamamlandığında widget hâlâ bağlıysa görünümü güncelle. Controller kaynaklarını dispose et.

## Test senaryoları

| Başlangıç | Eylem | Beklenen sonuç |
|---|---|---|
| 2 hikâye ve 1 test | Raporu aç | 2 ve 1 gösterilir. |
| Boş geçmiş | Raporu aç | Özet kalır, test boş mesajı görünür. |
| İsteklerden biri başarısız | Raporu aç | Hata ve Tekrar dene görünür. |

### Uygulama ayrıntısı

prettyDate UTC zamanını cihazın yerel saat dilimine dönüştürür. Örnek 2026-12-31T10:00:00Z için yerel takvim gününü dd.MM.yyyy biçiminde göster. Rapor ve quiz geçmişi GET isteklerini aynı yükleme turunda paralel başlat; `Future.wait` ile ikisi tamamlanınca tek `ReportData` üret. İsteklerden biri başarısızsa önceki `ReportData` varsa koru, hata bildirimi göster ve Tekrar dene ile iki GET isteğini yeniden başlat.

### Rapor durum sözleşmesi
ReportSummary alanları storiesThisWeek:int, quizzesThisWeek:int, xp:int, streak:int, level:int. QuizAttempt alanları topic:String?, score:int, totalQuestions:int, completedAt:DateTime?. loadReport() → Future<ReportData> iki GET sonucunu birleştirir.
İlk açılışta iki istek tamamlanana kadar gösterge göster. Bir istek başarısızsa hata ve tekrar dene sun. Yenilemede eski veri varsa koru. Son 10 denemeyi sunucu sırasıyla göster. Tarih cihazın yerel saat diliminde dd.MM.yyyy olur.
Test örneği: 2 oluşturma ve 1 test yanıtında 2 ve 1 görünür. Boş test dizisinde özet kalır. Konum güncellemesi hikâye sayısını değiştirmez.

### Durum sahibi ve veri örneği

ActivityReportScreen rapor ve deneme listesini tek yükleme durumunda birleştirir. Yenileme hatasında önceki veri varsa göster ve hata bildir.

GET /api/user/report için kısaltılmış örnek yanıt

```json
{
  "storiesThisWeek": 2,
  "quizzesThisWeek": 1,
  "xp": 120,
  "streak": 2,
  "level": 1,
  "tips": []
}
```

Eksik veya null alanları veri modelindeki varsayılanlarla ele al. Zorunlu kimlik veya sonuç yoksa işlemi başlatma.

## Kabul ölçütleri

Yukarıdaki senaryoların görünür sonucu ve istek sayısı doğrulanır. Başarılı, başarısız ve çalıştırılmamış kontroller ayrı kaydedilir. Örnek API testi canlı servis doğrulaması sayılmaz.

## Uygulama talimatı

1. Bağımlılıkları ve ilgili modülü oku.
2. Dosya sorumluluklarını ve yöntem imzalarını uygula.
3. Ekran ağacını, durumları ve veri bağlantılarını kur.
4. Test senaryolarını çalıştır, sonuçları kaydet.
5. Kapsam dışı özelliği ekleme. İzlenebilirlik kaydını güncelle.

## İzlenebilirlik kaydı

Görev 09 için gereksinimi, değişen dosyaları, çalıştırılan testleri ve açık işleri docs/07-pdd-traceability.md ile docs/11-pdd-execution-log.md içinde ilişkilendir.
