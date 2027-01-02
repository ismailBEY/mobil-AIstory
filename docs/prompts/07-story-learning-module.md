# Hikâye öğrenme görev promptu

## Amaç ve kapsam

Seviye ve dil seçimi, hikâye üretimi, çift dilli okuyucu, konum, yer imi ve quiz akışını oluştur. Kitaplık 12 kapsamındadır.

## Referanslar ve bağlam

Kesinlik, normatif kaynak önceliği ve doğrulama dili için docs/12-prompt-standard.md kurallarını uygula.

Ortak sözleşmeler için [API örnekleri](../16-api-examples.md), [ekran sözleşmeleri](../17-screen-contracts.md), [durum sözleşmeleri](../18-state-contracts.md) ve [üretim sırası](../19-production-sequence.md) belgelerini kullan. Göreve ait rota, veri ve durum ayrıntılarını bu belgedeki kapsamla sınırla.

Önce [gereksinim belgesi](../modules/story-learning.md), [kod standardı](../15-coding-standards.md), [UI/UX](../10-ui-ux-guidelines.md), [API](../06-api-contracts.md), [rota envanteri](../04-screen-inventory.md) ve [bağımsız üretim sözleşmesini](../13-independent-reproduction.md) oku.

01–03 ortak temel gerekir. 12 ve 13 okuyucu rotasını kullanır, 09 quiz sonucunu okur. Özgün uygulama kodunu üretim kaynağı olarak okuma.

## Veri modelleri ve ilişkiler

Story: id int, level ve topic String, source_language ve target_language String, source_text ve translated_text String, structured_content nesne veya null. İçerikte title, sentences, quiz, info bulunur. Question: id int, question String, options id/label listesi. Progress: last_position int, completed_at nullable. QuizResult: attemptId, score, total, percent, xpEarned int.

## Ekranlar ve kullanıcı akışları

### /stories/generate

`ScreenFrame → ListView(20) → açıklama → seviye → konu → kaynak dil → çeviri dili → Hikâye oluştur`

A1, English, Turkish varsayılan. Konu en çok 160 karakter. Kaynak English, Spanish, French, German, Italian. Hedef Turkish, English, Spanish, French, German.

### /stories/generating

`Ortada CircularProgressIndicator → Yapay zekâ hikâyeni hazırlıyor…`

Tek POST başlat. Hata paneli ve Tekrar dene aynı girdileri kullanır. Ekran kapanırsa geç yanıt yönlendirmez.

### /stories/:id/read

`AppBar başlık ve yer imi → ListView(20) → seviye/dil çipleri → kaynak → ayırıcı → çeviri → bilgi kartı → eylemler`

Kaynak 18 sp, çeviri 17 sp #526159, satır yüksekliği 1.65. info.summary ve üç keyPoints varsa Hikâye hakkında kartı. Anlama testine geç ve Okuma konumunu kaydet.

### /stories/:id/quiz

`ScreenFrame → beş soru kartı → RadioListTile seçenekleri → Testi tamamla`

Her soruda dört seçenek ve tek seçim. Eksik yanıtta gönderim yok.

### /stories/:id/result

`Ortada 72 dp yeşil kupa → score / total → yüzde ve XP → Tekrar dene → Ana sayfaya dön`

Tekrar dene yeni quiz açar. Sonuç doğrudan açılır ve sonuç yoksa güvenli geri dönüş sun.

## İş kuralları

Konu trim sonrası 1–160, diller farklı olmalı. Boş konuda Bir konu gir.; aynı dil seçilince Hikâye ve çeviri dili farklı olmalı. mesajlarını Türkçe göster ve API POST'u başlatma. Sorular ayrıntı, olay sırası, neden, çıkarım ve ana fikri kapsar. GET progress sonrası yerleşim bitince konumu mevcut kaydırma sınırına kırp. Quiz açılmadan completed=true kaydı başarılı olmalı. Eski kayıtta info yoksa kartı gizle. Yer imi başarısında geri bildirim göster.

## API ve veri iletişimi

POST /api/stories/generate {"level":"A2","topic":"A lost cat","sourceLanguage":"English","targetLanguage":"Turkish"} → HTTP 201 `{id,user_id,level,topic,source_language,target_language,source_text,translated_text,structured_content}`; structured_content 12–15 sentence pairs, 5 quiz questions and info summary/keyPoints[3] içerir. Generation success +50 XP verir. GET /api/stories/12 → hikâye. GET /api/stories/12/questions → 5 soru, her birinde 4 `{id,label}` seçenek ve doğru cevap alanı yok. GET progress → `{last_position,completed}`. PUT progress `{lastPosition:120,completed:false}`. POST quiz-attempts beş ayrı `{questionId,optionId}` gerektirir → `{attemptId:9,score:4,total:5,percent:80,xpEarned:16}`. Quiz XP `floor(score*20/5)`, 0–20. POST /api/user/bookmarks `{storyId:12}`.

## Roller ve erişim

Yetki kodları ve tam rol matrisi [kimlik doğrulama sözleşmesinde](../05-authentication-authorization.md) tanımlıdır. UI görünürlüğü backend authorization yerine geçmez. Her korumalı istek Bearer JWT, endpoint izni ve gerekiyorsa kullanıcı/kaynak sahipliğiyle doğrulanır.

### Bu göreve özel rol sınırı

Üretim, quiz, yer imi ve ilerleme learner/admin içindir. viewer/editor yalnız erişebildiği paylaşılan metni okuyabilir; quiz ve kişisel ilerleme eylemleri gösterilmez. API her hikâyede owner/shared koşulunu denetler.
## Doğrulama ve hata davranışı

Form hazır → üretim bekliyor → okuyucu veya hata. Okuyucuda konum yüklenir; kaydetme başarıyla bitince bildirim gösterilir. Tamamlandı kaydı → quiz → gönderiliyor → sonuç. Hata halinde seçimler korunur.


## Modüller arası ilişkiler

01–03 ortak temel gerekir. 12 ve 13 okuyucu rotasını kullanır, 09 quiz sonucunu okur.

## Mimari ve kodlama kuralları

| Dosya | Sınıf veya yöntem sözleşmesi | Sorumluluk |
|---|---|---|
| `lib/src/screens/learning_screens.dart` | `StoryGeneratorScreen, StoryGeneratingScreen, StoryReaderScreen, StoryQuizScreen, QuizResultScreen` | Form, bekleme, okuma, test ve sonuç ekranları. |
| `lib/src/screens/learning_screens.dart` | `loadStory(int id) → Future<Story>; loadReadingProgress(int id) → Future<int>` | Doğrudan rota açılışında kaydı ve konumu yükler. |
| `lib/src/screens/learning_screens.dart` | `saveReadingProgress(int id, int position, bool completed) → Future<void>; submitQuiz(int id, Map<int,int> answers) → Future<QuizResult>` | Konumu kaydeder, test cevaplarını gönderir. |
| `server/server.js` | `STORY_PROVIDER` seçimi | Yerel Ollama veya uzak Gemini hikâye sağlayıcısını seçer; mobil API sözleşmesi değişmez. |
| `server/ollamaStoryService.js`, `server/storyService.js` | `generateStory(level, topic, sourceLanguage, targetLanguage) → Promise<StoryData>` | Her ortamda aynı StoryData biçimini döndürür ve ortak story doğrulamasını uygular. |

İmzalar yeni üretim için hedef sözleşmedir. Aynı sorumluluktaki yöntemleri ilgili sınıfta tut; ayrı bir global durum oluşturma. Widget geçici form durumunu, Riverpod ortak oturum durumunu yönetir. Asenkron işlem tamamlandığında widget hâlâ bağlıysa görünümü güncelle. Controller kaynaklarını dispose et.

## Test senaryoları

| Başlangıç | Eylem | Beklenen sonuç |
|---|---|---|
| A2 ve farklı diller | Üret | Tek istek, başarıda okuyucu. |
| Konu boş veya aynı diller | Üret | Türkçe doğrulama mesajı; üretim POST'u yok. |
| Konu boş veya aynı diller | Üret | İlgili Türkçe doğrulama mesajı; üretim POST'u yok. |
| Kaydedilmiş konum | Okuyucuyu yeniden aç | Konum sınırlar içinde uygulanır. |
| 4/5 yanıt | Testi tamamla | POST yok, eksik yanıt mesajı. |
| 5/5 yanıt | Gönder | Sunucu sonucu gösterilir; 4 doğru cevap yüzde 80 ve 16 XP verir. |
| Model hata veya zaman aşımı | Üret | Hata ve tekrar dene görünür; çift üretim başlatılmaz. |

### Uygulama ayrıntısı

Story.fromJson alanları source_text ve translated_text değerlerini ayrı okur. structured_content nesne veya JSON metniyse ayrıştır. Geçersiz eski içerikte düz metni göster, info kartını gizle. Soruların id ve seçenek id değerleri sunucudan gelir. Üretim modeli için 12–15 source/target çifti ve 5 soru, her soruda 4 farklı seçenek ile correctIndex 0–3 gerekir. Modelin geçersiz çıktısı en çok bir kez yeniden denenir; süre aşımını biçim hatasından ayrı kaydet.

### Okuyucu ve üretim durum sözleşmesi
Story.fromJson(Map<String,dynamic> json) → Story, id:int, topic:String, level:String, sourceText:String, translatedText:String, structuredContent:Map<String,dynamic>? alanlarını doldurur. İki metin ayrı alanlardan okunur. Eksik metin boş gösterilir ve eksik çeviri açıklanır. structured_content bozuksa düz metin korunur ve bilgi kartı gizlenir.
StoryReaderScreen id:int alır. loadStory(int id) → Future<Story>, loadReadingProgress(int id) → Future<int>, saveReadingProgress(int id,int position,bool completed) → Future<void>. Hikâye yüklenemezse tekrar dene göster. Konum yüklenemezse okuyucu açılır, konum başlangıçta 0 olur ve uyarı gösterilir. Yerleşim sonrası konumu 0 ile maxScrollExtent arasına kırp.
Üretim formu level, topic, sourceLanguage, targetLanguage değerlerini bekleme ekranına extra ile aktarır. Tek POST başlatılır. Ekran kapanmışsa geç yanıt yönlendirme yapmaz. Başarıda /stories/:id/read kimlikle açılır. Tekrar dene yeni bir istek başlatır.
Quiz seçimi Map<int,int> içinde soru kimliği → seçenek kimliği olarak tutulur. submitQuiz(int id,Map<int,int> answers) → Future<QuizResult>. Sonuç extra ile aktarılır. Sonuç verisi yoksa tekrar quiz veya ana sayfa bağlantısı göster, puan uydurma. Tekrar dene seçimleri temizler.
Test örneği: konum 120 iken sınır 80 ise 80 uygula. Konum GET hatasında metin okunabilir kalır. 4/5 cevapta POST yoktur, 5/5 cevapta tek POST vardır. Geç gelen üretim yanıtı kapatılmış ekranda rota açmaz.

### Durum sahibi ve veri örneği

StoryGeneratorScreen form taslağını yerel tutar. StoryGeneratingScreen tek Future başlatır. StoryReaderScreen hikâye ve konumu ayrı yükler. StoryQuizScreen answers Map<int,int> tutar. Sonuç ekranına QuizResult aktarılır.

GET /api/stories/12/questions için kısaltılmış örnek yanıt

```json
[
  {
    "id": 31,
    "question": "Kedi neredeydi?",
    "language": "Turkish",
    "options": [
      {
        "id": 41,
        "label": "Parkta"
      },
      {
        "id": 42,
        "label": "Evde"
      },
      {
        "id": 43,
        "label": "Okulda"
      },
      {
        "id": 44,
        "label": "Bahçede"
      }
    ]
  }
]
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

Görev 07 için gereksinimi, değişen dosyaları, çalıştırılan testleri ve açık işleri docs/07-pdd-traceability.md ile docs/11-pdd-execution-log.md içinde ilişkilendir.

## Ortak hikâye sağlayıcısı sözleşmesi

API girdisi level (A1, A2, B1, B2, C1), topic (kırpılmış 1–160 karakter), sourceLanguage ve targetLanguage olur. Diller farklı olmalıdır. `STORY_PROVIDER` sunucu ortamında `ollama` veya `gemini` seçer; yerel geliştirme varsayılanı Ollama, Render üretim sağlayıcısı Gemini'dir. İstemci model adresini veya AI anahtarını bilmez. Ollama `OLLAMA_BASE_URL`, `OLLAMA_MODEL` ve `OLLAMA_TIMEOUT_MS` kullanır; Gemini `GEMINI_API_KEY` ve isteğe bağlı `GEMINI_MODEL` kullanır. Gizli değerler yalnızca backend ortamında tutulur.

1. Sunucu konu ve seviyeyi kullanarak seçilen kaynak dilde 12–15 tam cümle ister. Her cümlenin hedef dilde anlamı koruyan karşılığı bulunur. English seçildiyse kaynak İngilizce olmalıdır. Başlık kaynak dilde yazılır.
2. Modelden yalnız JSON istenir. title, sentences [{source,target}], quiz [{question,options,correctIndex}] ve info {summary,keyPoints} alanları beklenir. Sorular kaynak metinden yanıtlanabilir olmalı ve birbirini tekrarlamamalıdır. Ayrıntı, sıra, neden, çıkarım ve ana fikir ayrı ayrı yoklanır. Her soruda dört farklı seçenek ve tek doğru seçenek bulunur. correctIndex sıfır tabanlı 0–3 arası tamsayıdır. Bilgi özeti ve üç kısa öğrenme maddesi hedef dilde olur.
3. JSON ayrıştırılır. Boş alanlar, cümle sayısı, kaynak/hedef eşleşmesi, soru ve seçenek sayısı, doğru seçenek dizini, özet ve üç madde kontrol edilir. İngilizce kaynak için dil kontrolü sezgiseldir. Biçim geçerliliği anlam ve çeviri doğruluğunu tek başına kanıtlamaz.
4. Biçim geçersizse başarısız koşulu kaydet ve en çok bir kez yeniden üret. Bağlantı veya zaman aşımını biçim hatasıyla karıştırma. Süre aşımında kullanıcıya yeniden deneme sun. Her denemenin süresini ve sonucunu ayrı kaydet. Tamamlanmamış içeriği başarılı hikâye olarak kaydetme.
5. Geçerli içeriği hikâye, çeviri ve soru/seçenek kayıtlarıyla birlikte sakla. Soru okuma yanıtında doğru seçenek dizini bulunmaz. İstemci kimlikli seçenekleri gönderir, sunucu puanlar.

Tam JSON örneği [API örnekleri](../16-api-examples.md) içindeki Tam üretim örneği bölümündedir. Ollama ve Gemini yanıtları aynı doğrulama ve saklama yolundan geçmelidir. Model çıktısının anlamsal kalitesi için canlı örnekte kaynak/çeviri cümlelerini ve beş sorunun yanıtlanabilirliğini ayrıca gözle kontrol et. Canlı model yoksa bu kontrol çalıştırılmadı olarak kalır.

## İçerik kalitesi kontrolü

Çeviride kişi, zaman, özel ad ve anlam korunur. Sorular kaynakta yanıtlanabilir olmalı, seçenekler aynı türde ve anlamlı olmalıdır. Tekrarlanan cümleleri ve Bilmiyorum gibi dolgu seçeneklerini reddet. Biçim kontrolü anlamsal doğruluğu kanıtlamaz. Canlı örnekleri ayrıca değerlendir.
