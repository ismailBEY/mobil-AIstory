# Test ve doğrulama görev promptu

## Amaç ve kapsam

Birim, widget, API ve Android kabul testlerini ayrı düzenle. Gerçek kullanıcı verisini kullanma.

## Referanslar ve bağlam

Kesinlik, normatif kaynak önceliği ve doğrulama dili için docs/12-prompt-standard.md kurallarını uygula.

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

Yetki kodları ve tam rol matrisi [kimlik doğrulama sözleşmesinde](../05-authentication-authorization.md) tanımlıdır. UI görünürlüğü backend authorization yerine geçmez. Her korumalı istek Bearer JWT, endpoint izni ve gerekiyorsa kullanıcı/kaynak sahipliğiyle doğrulanır.

### Bu göreve özel rol sınırı

Dört rolü ayrı fixture ile sınar. Menü gizlemesini değil API 200/403/404 ve owner/shared sınırlarını doğrula. Canlı API/model testini sahte yanıt testinden ayrı raporla.
## Doğrulama ve hata davranışı

Test düzeneği → örnek veya canlı ortam seçimi → çalıştırma → gözlenen sonuç. Başarısız testte beklenen ve gözlenen değerleri kaydet. Çalıştırılmayan senaryoyu ayrı işaretle.


## Modüller arası ilişkiler

01–09 ve 12–13 davranışları test edilir. Test verisini geçici veritabanında oluştur.

## Mimari ve kodlama kuralları

| Dosya | Sınıf veya yöntem sözleşmesi | Sorumluluk |
|---|---|---|
| `test/` | `testWidgets ve test` | Form, durum, filtre ve gezinme davranışlarını örnek API ile sınar. |
| `server/server.test.js` | `Node test senaryoları` | Geçici DB ile CRUD, rol ve puan sonuçlarını doğrular. |
| `server/ollamaStoryService.test.js`, `server/storyService.test.js` | `validateStory ve sağlayıcı testleri` | Ortak cümle/soru/bilgi biçimini, Ollama doğrulamasını ve Gemini yanıt biçimi/yeniden deneme davranışını sınar. Canlı model erişimini kanıtlamaz. |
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

## 21 ekran için otomatik kabul matrisi

Aşağıdaki her satır ayrı test senaryosu olur. İstek sayıları belirtilen eyleme aittir. İlk yükleme isteklerini ayrıca say. Geçici veri ve sahte API kullan. Başarı, boş, hata ve yeniden deneme durumlarını veri kullanan ekranlarda ayrı test et. Canlı kontrolü ayrı kaydet.

| Rota | Başlangıç ve eylem | Beklenen görünüm ve geçiş | Eylem isteği |
|---|---|---|---|
| /login | Boş formu gönder; sonra geçerli biçimde alanları doldurup geçersiz kimlik bilgisiyle gönder | Boşta alan uyarısı/0 istek; hatada hata mesajı ve kullanıcı adı kalır, login ekranı açık kalır | İlk 0, hatalı giriş 1 |
| /register | Geçerli alanları doldur; başarısız kayıt yanıtı al, sonra başarılı kayıt yanıtı al | Hata halinde alanlar korunur ve hata görünür; başarıda login ekranına geç | Her gönderimde 1 kayıt |
| /dashboard | Auth snapshot istatistik alanları eksikken aç | Dashboard varsayılanları (XP=0, streak=0, level=A1) ile açılır; ayrı istatistik isteği yapılmaz | Ek GET yok |
| /stories/generate | Boş konu veya aynı dil ile gönder; geçersiz girdi için generation endpoint çağrısını say | Alan uyarısı, bekleme açılmaz | 0 |
| /stories/generating | Geçerli taslakla aç, hata al, tekrar dene | Hata ve tekrar düğmesi, başarıda okuyucu | İlk 1, tekrar 1 |
| /stories/:id/read | Konum 120, sınır 80 ile aç | İki dil ve bilgi kartı, konum 80 | Hikâye ve konum GET toplam 2 |
| /stories/:id/quiz | 4/5 seçimle gönder, sonra tamamla | İlkinde uyarı, ikincide sonuç | İlk 0, sonra 1 POST |
| /stories/:id/result | Sonuç yokken doğrudan aç | Quiz veya ana sayfaya dönüş | 0 |
| /library | Boş listeyle aç | Hikâye oluştur eylemi | 1 GET |
| /library/search | cat ve A2 seç | Yalnız eşleşenler, geri dönüşte filtre korunur | Yerel filtre 0 |
| /library/:id | Silme onayını iptal et, paylaş, ardından silmeyi onayla | İptalde kayıt kalır; paylaşım başarılı olur; silme sonrası kitaplığa dönülür, liste yenilenir ve kayıt kaybolur | İptal 0, paylaşım 1 PATCH, silme 1 DELETE + dönüşte 1 GET |
| /explore | Listeyi yenile | Paylaşılan kayıtlar görünür | 1 GET |
| /explore/:id | Yorum gönderimi hata versin | Taslak korunur, hata görünür | 1 POST |
| /leaderboard | Boş listeyi aç | Boş sıralama mesajı | 1 GET |
| /profile | Profil bağlantılarını aç | Ayarlar ve etkinlik rotaları açılır | Bağlantı eylemi 0 |
| /profile/edit | Geçerli adı kaydet | Oturum bilgisi yenilenir, profile dönülür | 1 PATCH ve oturum yenileme |
| /settings | Tercihi değiştir ve kaydet | Yeniden açılışta kaydedilen değer | 1 PATCH ve yeniden GET |
| /notifications | Okundu eylemini uygula | Başarıda düğme kaybolur | 1 PATCH ve 1 GET |
| /activity | Haftalık özeti aç | Bu hafta oluşturulan hikâye etiketi, son testler | Rapor ve geçmiş 2 GET |
| /admin/users | Arama başlat | İlk sayfa ve yeni sonuçlar | 1 GET |
| /admin/users/:id/roles | Rol seç ve kaydet | Listeye dön, hata halinde seçim korunsun | 1 PUT |

Doğrudan açılan kimlikli rotalarda (hikâye okuyucu, detay, quiz, sonuç, topluluk ayrıntısı ve rol hedefi) geçersiz kimlik için istek yapılmaz ve güvenli hata/geri dönüş gösterilir. Geri dönüşte liste kaydırması ve filtre korunur. Yükleme sırasında ikinci gönderimin oluşmadığını doğrula. Görsel testte aynı tema, yazı ölçeği, çözünürlük ve veri kullan. Her test için çalıştırıldı, geçti, başarısız veya çalıştırılmadı sonucunu kaydet. Widget testi canlı API veya cihaz testi yerine geçmez.

### Uygulama ve raporlama kapanış kontrolü

21 satırın her biri için test dosyası, test adı, fixture, istek sayısı ve sonuçtan oluşan bir eşleştirme kaydı oluştur. Bir senaryo birden fazla durumu kapsıyorsa her durumu (success, empty, error, retry) ayrı sonuç olarak kaydet; bir testin geçmesi tüm ekran durumlarının geçtiği anlamına gelmez. Henüz yazılmayan testleri `çalıştırılmadı` olarak işaretle ve envanterde bırak.

Her testte yeni API adapter'ı ve bağımsız kullanıcı/rol fixture'ı kullan; ProviderScope veya eşdeğer durum konteynerini testler arasında paylaşma. Başarılı eylemde istek gövdesini ve tekrar yükleme isteğini doğrula. Başarısız eylemde girilen metin/seçim korunmasını, hata mesajını ve istenmeyen ikinci çağrı oluşmadığını doğrula. Retry eyleminden sonra çağrı sayısının tam olarak bir arttığını kontrol et.

Kabul testi bir ürün hatası bulursa önce beklenen davranışın ilgili ekran/API sözleşmesinde yazılı olduğunu doğrula; düzeltmeyi ve regresyon testini aynı görev kapsamında yap. Sonuç raporunda değişen üretim ve test dosyalarını, analyze/test komutları ile sayısal sonucu, kapsanmayan rota/durumları, canlı API ve cihaz kontrollerini ayrı belirt. `docs/07-pdd-traceability.md`, `docs/08-test-plan.md`, `docs/11-pdd-execution-log.md` ve gerekiyorsa `docs/14-reproduction-findings.md` sonuçlarla güncellenir. Sadece belgeye yazmak otomatik testin veya canlı kabul kontrolünün yerine geçmez.
