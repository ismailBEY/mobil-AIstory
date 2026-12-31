# Test ve doğrulama görev promptu

## Amaç ve kapsam

Birim, widget, API ve Android kabul testlerini ayrı düzenle. Gerçek kullanıcı verisini kullanma.

## Referanslar ve bağlam

Ortak sözleşmeler için [API örnekleri](../16-api-examples.md), [ekran sözleşmeleri](../17-screen-contracts.md), [durum sözleşmeleri](../18-state-contracts.md) ve [üretim sırası](../19-production-sequence.md) belgelerini kullan. Göreve ait rota, veri ve durum ayrıntılarını bu belgedeki kapsamla sınırla.

Önce [gereksinim belgesi](../08-test-plan.md), [kod standardı](../15-coding-standards.md), [UI/UX](../10-ui-ux-guidelines.md), [API](../06-api-contracts.md), [rota envanteri](../04-screen-inventory.md) ve [bağımsız üretim sözleşmesini](../13-independent-reproduction.md) oku.

01–09 ve 12–13 davranışları test edilir. Test verisini geçici veritabanında oluştur. Özgün uygulama kodunu üretim kaynağı olarak okuma.

## Veri modelleri ve ilişkiler

Geçici test verisi: learner ve viewer hesapları, id 12 A2 hikâye, beş soru ve dört seçenek, okunmamış bildirim. Örnek yanıtlar gerçek API testlerinden ayrı tutulur.

## Ekranlar ve kullanıcı akışları

### Test görünümü

`Yeni uygulama ekranı eklenmez`

Testler görünür widget metni, durum ve geçişleri denetler.

## İş kuralları

Widget testi örnek API kullanır. Canlı model testi ayrıca ve ayrı test verisiyle çalışır. İstek sayısı, hata sonrası taslak ve yeniden açılış sonucu kontrol edilir. Başarısız ve çalıştırılmayan testleri ayrı kaydet.

## API ve veri iletişimi

Örnek GET /stories → [{"id":12,"topic":"A lost cat","level":"A2"}]. Başarısız PATCH → {"error":"Could not update"}. Testte örnek yanıtı değiştirerek yükleniyor, boş, hata ve başarı durumlarını üret.

## Roller ve erişim

learner kişisel öğrenme işlemlerini, viewer paylaşılan içerikleri kullanır. editor yorum moderasyonu, admin yönetim ve öğrenme işlemlerini görür. Bu görevde yalnız kapsamına giren işlemleri aç. Kişisel veriler oturum sahibine aittir.

## Doğrulama ve hata davranışı

Test düzeneği → örnek veya canlı ortam seçimi → çalıştırma → gözlenen sonuç. Başarısız testte beklenen ve gözlenen değerleri kaydet. Çalıştırılmayan senaryoyu ayrı işaretle.


## Modüller arası ilişkiler

01–09 ve 12–13 davranışları test edilir. Test verisini geçici veritabanında oluştur.

## Mimari ve kodlama kuralları

| Dosya | Sınıf veya yöntem sözleşmesi | Sorumluluk |
|---|---|---|
| `test/` | `testWidgets ve test` | Form, durum, filtre ve gezinme davranışlarını örnek API ile sınar. |
| `server/server.test.js` | `Node test senaryoları` | Geçici DB ile CRUD, rol ve puan sonuçlarını doğrular. |
| `server/ollamaStoryService.test.js` | `validateStory testleri` | Cümle sayısı, seçenek ve bilgi biçimini sınar. |
| `docs/08-test-plan.md` | `Test kaydı` | Ortam, komut, beklenen ve gözlenen sonucu kaydeder. |

İmzalar yeni üretim için hedef sözleşmedir. Aynı sorumluluktaki yöntemleri ilgili sınıfta tut; ayrı bir global durum oluşturma. Widget geçici form durumunu, Riverpod ortak oturum durumunu yönetir. Asenkron işlem tamamlandığında widget hâlâ bağlıysa görünümü güncelle. Controller kaynaklarını dispose et.

## Test senaryoları

| Başlangıç | Eylem | Beklenen sonuç |
|---|---|---|
| cat ve A2 | Aramayı değiştir | Yalnız eşleşen kayıt görünür. |
| 4/5 quiz yanıtı | Gönder | POST sayısı 0. |
| Geçerli kullanıcı | Soğuk açılış | Oturum geri yüklenir. |
| Rol ve bildirim | Kaydet, yeniden aç | Kalıcı sonuç görünür. |
| Android ve canlı API | Kayıt → giriş → üretim → quiz | Her aşama ayrı kaydedilir; model zaman aşımı başarısızdır. |

### Uygulama ayrıntısı

Widget testinde API çağrılarını sayan sahte istemci kullan. Başarılı ve başarısız yanıtları ayrı testlerde döndür. Widget testi, Node geçici DB testi ve Android canlı testinin her biri için komut, çıkış kodu ve ortam kaydet. Test verisi yalnız geçici DB üzerinde tutulur.

### Test düzeneği sözleşmesi
Sahte istemci her çağrının yöntemini, yolunu ve gövdesini kaydeder. Bekleyen Future ile loading, boş dizi ile empty, hata ile retry durumu oluşturulur. Widget testinde gerçek model çağrılmaz.
Senaryo başına başlangıç verisi, işlem, beklenen widget, istek sayısı ve kalıcılık kontrolü yazılır. Örnek cat + A2 için bir eşleşen ve iki eşleşmeyen kayıt kullan. Metni temizleyince A2 kayıtları görünür. Başarısız paylaşımda is_shared değişmez.
Canlı test ayrı geçici DB kullanır. Android, API ve model sonucu ayrı kaydedilir. Zaman aşımı halinde geçen süreyi ve son gözlenen aşamayı yaz. Çalıştırılmayan testi geçti olarak işaretleme.

### Durum sahibi ve veri örneği

Sahte istemci çağrı listesini tutar. Her testte yeni örnek oluşturulur. Test sonunda bekleyen işlemler ve kaynaklar kapatılır.

Başarısız PATCH örneği için kısaltılmış örnek yanıt

```json
{
  "error": "Could not update"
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

Görev 10 için gereksinimi, değişen dosyaları, çalıştırılan testleri ve açık işleri docs/07-pdd-traceability.md ile docs/11-pdd-execution-log.md içinde ilişkilendir.
