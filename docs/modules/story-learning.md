# Hikâye öğrenme modülü

## Amaç ve kapsam

Seviye ve dil seçimiyle hikâye üret, çift dilli okuyucuyu, okuma konumu kaydını, yer imi eklemeyi ve anlama testini oluştur. Kitaplık ve topluluk ekranlarını kendi modüllerinde tut.

## Referanslar ve bağlam

Ortak sözleşmeler için [API örnekleri](../16-api-examples.md), [ekran sözleşmeleri](../17-screen-contracts.md), [durum sözleşmeleri](../18-state-contracts.md) ve [üretim sırası](../19-production-sequence.md) belgelerini kullan. Göreve ait rota, veri ve durum ayrıntılarını bu belgedeki kapsamla sınırla.

Ortak veri modeli docs/03-database-design.md, ekran envanteri docs/04-screen-inventory.md ve API sözleşmesi docs/06-api-contracts.md içindedir. İlgili görev promptunu, docs/10-ui-ux-guidelines.md ve docs/15-coding-standards.md belgelerini kullan. Bağımsız üretimde docs/13-independent-reproduction.md kurallarını uygula.

## Veri modelleri ve ilişkiler

stories kaydı id,user_id,level,topic,source_language,target_language,source_text,translated_text,structured_content,is_shared,created_at taşır. structured_content title ve sentences kaynak/hedef çiftlerini içerir. comprehension_questions id,story_id,prompt; seçenekler id,question_id,label taşır. reading_progress last_position,completed_at; quiz_attempts score,total_questions,completed_at; quiz_answers question_id,option_id; xp_transactions amount alanını tutar.

## Ekranlar ve kullanıcı akışları

/stories/generate başlığı Hikâye üret. 20 padding ile açıklama, İngilizce seviyesi A1/A2/B1/B2/C1, Hikâye konusu (160 sınırı, Örn. İstanbul’da kaybolan bir kedi), Hikâye dili ve Çeviri dili seçimleri yer alır. Varsayılanlar A1, English, Turkish. Kaynak seçenekleri English,Spanish,French,German,Italian; hedef Turkish,English,Spanish,French,German. Hikâye oluştur düğmesi /stories/generating ekranını açar. Konu boşsa Bir konu gir.; diller aynıysa Hikâye ve çeviri dili farklı olmalı. Türkçe doğrulama mesajı göster ve üretim API isteği gönderme. Bekleme metni Yapay zekâ hikâyeni hazırlıyor… olsun. Başarıda /stories/:id/read açılır.

Ortak görünüm için Material 3, #F7F7F2 arka plan ve #236B4A vurgu kullan. ScreenFrame başlığı ve gövdeyi düzenler. Ağ çağrısında yükleniyor, boş, hata ve başarı durumlarını ayrı göster. Metinleri kaydırılabilir tut, ikon düğmelerine açıklama ekle.

### Okuma ve test ekranlarının ayrıntıları
- Okuyucuda üstte hikâye başlığı, altında seviye ve English → Turkish benzeri çipler bulunur. Kaynak metin 18 dp ve 1.65 satır yüksekliği, çeviri 17 dp ve #526159 renktir. Araya ayırıcı koy.
- Sağ üstte Kitaplığa ekle simgesi bulunur. Altta Anlama testine geç ve Okuma konumunu kaydet yer alır. Konum kaydı scroll offset değerini tam sayıya yuvarlar.
- Quiz her soruyu ayrı kartta ve seçenekleri tek seçimli radyo satırlarında gösterir. Testi tamamla tüm sorular yanıtlanınca gönderir. Sonuç ekranında 72 dp yeşil kupa, score / total, %percent doğru ve +xpEarned XP göster; Tekrar dene ve Ana sayfaya dön düğmeleri ekle.

### Ekran sözleşmesi
- Üretim formunda açıklama, seviye, konu, kaynak dil, çeviri dili ve Hikâye oluştur düğmesi sıralanır. Konu alanı 160 karakterle sınırlıdır.
- Üretim ekranı ortada ilerleme göstergesi ve Yapay zekâ hikâyeni hazırlıyor… metni sunar. Hata durumunda bulut simgesi ve Tekrar dene düğmesi göster.
- Okuyucu başlığı structured_content.title veya topic değeridir. Seviye ve dil çiplerinden sonra kaynak metin, ayırıcı, çeviri ve öğrenme eylemleri gelir. Yer imi ikonu üst çubuktadır.
- Testte her soru ayrı kartta, seçenekler tek seçimli radyo satırlarında yer alır. Testi tamamla düğmesi gönderim sırasında bekler.
- Sonuçta 72 boyutlu yeşil kupa, score / total, %percent doğru · +xpEarned XP, Tekrar dene ve Ana sayfaya dön göster.
### Örnek veri
Soru: [{"id":31,"question":"Kedi neredeydi?","language":"Turkish","options":[{"id":41,"label":"Parkta"},{"id":42,"label":"Evde"}]}]. Bu örnek iki seçenekle kısaltılmıştır. Seçim {"answers":[{"questionId":31,"optionId":41}]} biçiminde gider. Sonuç {"attemptId":9,"score":1,"total":1,"percent":100,"xpEarned":20} biçiminde gösterilir.
### Geçiş ve kayıt
Okuma konumu kaydı lastPosition tam sayı ve completed boolean içerir. Geri yüklenen konumu mevcut kaydırma sınırına kırp. Üretim yanıtındaki hikâyeyi sonraki ekrana aktar, kimlikle doğrudan açılışta yeniden yükle.

## İş kuralları

Konu trim sonrası 1–160 karakter, seviye A1–C1 listesinden ve diller farklı olmalı. Seçilen AI sağlayıcısı 12–15 kaynak/hedef cümle çifti, hedef dilde 5 soru ve soru başına 4 seçenek döndürmelidir. İngilizce kaynak için sezgisel dil kontrolü uygulanır. Okuyucu başlık için structured_content.title, yoksa topic kullanır. Seviye/dil çipleri, kaynak metin, ayırıcı ve çeviri gösterir. Okuma konumunu kaydet kaydırma offset değerini yuvarlar; Anlama testine geç önce completed=true kaydeder. Okuyucu açılışında kayıtlı konumu içerik sınırına göre geri yükle.

## API ve veri iletişimi

POST /api/stories/generate {level:"A2",topic:"A lost cat",sourceLanguage:"English",targetLanguage:"Turkish"} hikâye kaydı döndürür. GET /api/stories/:id ayrıntı, GET /api/stories/:id/questions id,question,options:[{id,label}] döndürür. PUT /api/stories/:id/progress {lastPosition:120,completed:false}; GET aynı yol last_position döndürür. POST /api/stories/:id/quiz-attempts {answers:[{questionId:1,optionId:4}]}; POST /api/user/bookmarks {storyId:12}.

### Örnek sözleşme ve geçiş
- Soru yanıtı [{"id":31,"question":"Kedi neredeydi?","language":"Turkish","options":[{"id":41,"label":"Parkta"}]}] biçimindedir. Örnek kısaltılmıştır, üretilen soruda dört seçenek istenir.
- Gönderim {"answers":[{"questionId":31,"optionId":41}]} biçimindedir. Sonuç örneği {"attemptId":9,"score":2,"total":3,"percent":67,"xpEarned":13}.
- Üretim başarı yanıtında id ve source_text, translated_text, structured_content bulunur. GET ilerleme last_position verir, PUT lastPosition ve completed gönderir. Kaynak ve hedef aynıysa sunucu 400 döndürür. Üretim hatasında aynı form isteğiyle yeniden deneme sun.

## Roller ve erişim

learner/admin üretim, test ve kişisel ilerleme kontrollerini görür. Özel hikâyeyi sahibi okur, paylaşılan hikâyeyi izinli kullanıcılar okur. viewer/editor okuyucuda test ve konum kontrollerini görmez. Soru yanıtında doğru seçenek bilgisi yer almaz.

## Doğrulama ve hata davranışı

Boş konuda Bir konu gir.; aynı kaynak/hedef dilde Hikâye ve çeviri dili farklı olmalı. mesajını göster. Her iki durumda üretim isteği gönderme. Üretim hatasında ErrorPanel ve aynı istekle Tekrar dene sun. Okuyucu yükleme hatasını yeniden dene ile göster. Konum kaydı başarısızsa mesaj ver. Testte tüm sorular yanıtlanmadan Devam etmeden önce her soruyu yanıtla. mesajı göster. Gönderim sırasında butonu kilitle.

## Modüller arası ilişkiler

Başarılı üretim kitaplıkta görünür ve bildirim oluşturabilir. Test sonucu XP ve raporu etkiler. Paylaşılmış hikâye okuyucu verisini keşif kullanır.

## Mimari ve kodlama kuralları

StoryGeneratorScreen, StoryGeneratingScreen, StoryReaderScreen, StoryQuizScreen, QuizResultScreen learning_screens.dart içinde yer alır. Üretimi ekran başına bir kez başlat. Dio istekleri ve GoRouter extra haritasını kullan; doğrudan id ile açılışta ayrıntıyı yükle. ScrollController ve metin controller nesnelerini dispose et. `server/server.js`, `STORY_PROVIDER` değerine göre `server/ollamaStoryService.js` veya `server/storyService.js` sağlayıcısını seçer. İki sağlayıcı aynı API ve StoryData sözleşmesini uygular.

## Test senaryoları

A2 ve farklı dillerle üret → okuyucu. Boş konu veya aynı diller → Türkçe doğrulama hatası ve üretim POST'u yok. Üretim hatası → tekrar dene. Konumu kaydet ve yeniden aç → konum geri gelir. Eksik cevap → gönderim yok. Tam cevap → /stories/:id/result ve sunucu puanı. Yer imi → başarı mesajı.

## Kabul ölçütleri

Form seçenekleri ve varsayılanlar eşleşir; üretim tek istekle başlar; okuyucu, ilerleme ve test akışı çalışır; puan sunucu sonucundan gösterilir.

## Uygulama talimatı

Bu modül için eşleşen görev promptunu uygula. Kapsam dışı ekran veya veri modeli ekleme. Önce mevcut davranışı tanımla, ardından uygulanacak değişiklikleri ve doğrulamayı sırala.

## Yeniden üretim doğrulaması

Bu modülün ekran, veri ve işlem kabul koşulları [görev 07](../prompts/07-story-learning-module.md) içindeki “Yeniden üretim için ayrıntılı kabul koşulları” bölümündedir. Uygulamadan sonra her eylemin sonucunu yeniden yükleyerek doğrula. Yalnızca ekranın açılmasını başarı sayma. Görsel referans yoksa eşleşmeyi doğrulanmadı olarak kaydet.

## Bağımsız üretim

Ortak görünüm, kaynak sınırı ve doğrulama kuralları için [bağımsız üretim sözleşmesini](../13-independent-reproduction.md) uygula. Eşleşen görev promptundaki kabul koşullarını modülün davranışlarıyla birlikte kullan.

## Modüle özgü uygulama sözleşmesi

Bu modülün görevi [görev promptu](../prompts/07-story-learning-module.md) ile yürütülür. [Kod standardı](../15-coding-standards.md) ve [UI/UX kuralları](../10-ui-ux-guidelines.md) ortaktır.

**Sorumluluk:** learning_screens.dart içinde StoryGeneratorScreen, StoryGeneratingScreen, StoryReaderScreen, StoryQuizScreen, QuizResultScreen. Sağlayıcı seçimi server.js içindedir; Ollama ve Gemini üretimi server/ollamaStoryService.js ve server/storyService.js dosyalarında yürür.
**Yöntemler:** generateStory, loadStory, loadReadingProgress, saveReadingProgress, submitQuiz. Bekleme ekranı bir kez POST yapar. Ekran kapandıysa geç yanıt yönlendirme yapmaz.
**Görünüm:** Formda seviye, konu, kaynak ve hedef dil, Hikâye oluştur sırası. A1/English/Turkish varsayılan. Okuyucuda başlık, seviye ve dil çipleri, 18 sp kaynak, ayırıcı, 17 sp çeviri, bilgi kartı ve eylemler sıralanır. Quizde beş ayrı soru kartı, her birinde dört tek seçim bulunur.
**Veri:** POST /stories/generate level, topic, sourceLanguage, targetLanguage alır. structured_content title, sentences, quiz ve info içerir. 12–15 source/target çifti, 5 farklı soru, 4 farklı seçenek ve tek doğru cevap, summary ve üç keyPoints beklenir.
**Akış:** GET progress sonrası last_position yerleşim bitince uygulanır. PUT progress lastPosition/completed gönderir. Quiz açılmadan completed=true kaydedilir. POST quiz-attempts answers dizisini alır. Sonuç score, total, percent, xpEarned gösterir.
**Kabul:** Boş konu, aynı dil, eksik cevap, başarısız üretim, eski kayıtta bilgi eksikliği ve yeniden açılan okuyucuyu ayrı doğrula. Canlı model süresini ve doğrulama sonucunu kaydet.

## İzlenebilirlik kaydı

### Yeniden üretim için davranış sözleşmesi

Üretim isteğini bekleme ekranında bir kez başlat. Başarıda id ile okuyucuya geç. Kaynak ve çeviriyi ayırıcıyla göster, bilgi varsa özet ve üç maddeyi ekle. Konumu sunucudan yükle ve kaydet. Quizde tüm yanıtlar seçilmeden gönderme. Sonucu sunucudan al.

Görev 07 / Hikâye öğrenme. Gereksinimi, kullanılan promptu, değişen dosyaları ve gerçekten çalıştırılan kontrolleri docs/07-pdd-traceability.md ile docs/11-pdd-execution-log.md içinde ilişkilendir. Planlanan senaryoları geçmiş test sonucu gibi kaydetme.

[Görev promptu](../prompts/07-story-learning-module.md) · [Ekran envanteri](../04-screen-inventory.md) · [API sözleşmesi](../06-api-contracts.md)

### Güncel üretim kuralları

Yeni hikâyeler 12–15 tam cümle içerir. Beş soru açık ayrıntı, olay sırası, karakterin nedeni, metinden çıkarım ve ana fikir üzerine kurulmalıdır. Her soruda dört farklı seçenek ve tek doğru yanıt bulunur. Sunucu uzunluğu ve soru biçimini doğrular. Anlamsal doğruluk model talimatına bağlıdır.

Hikâye sağlayıcısı ortama göre seçilir: yerel geliştirmede Ollama, Render'da Gemini. Her ikisi de beş farklı soru, her soruda dört seçenek ve tek doğru cevap, hedef dilde kısa özet ve üç öğrenme maddesi döndürür. Biçim ortak doğrulamadan geçer; anlamsal kalite ayrıca gözle incelenir. Bilgiler `structured_content.info.summary` ve `keyPoints` içinde saklanır. Okuyucuda çevirinin altında Hikâye hakkında kartında gösterilir. Eski hikâyelerde bilgi yoksa kart gösterilmez. Önceki hikâyelerin soruları değiştirilmez.

## Sağlayıcı kabul sözleşmesi

Görev 07 içindeki ortak sağlayıcı sözleşmesini uygula. Yerel Ollama ve uzak Gemini için aynı 12–15 eşleşmiş cümle, beş farklı anlama sorusu, her soruda dört farklı seçenek, tek doğru seçenek ve hedef dilde özet ile üç bilgi maddesi beklenir. Biçim doğrulaması ile anlamsal kalite gözlemini ayrı kaydet. Biçim hatasında en çok bir tekrar yap, zaman aşımını ayrı sonuç olarak kaydet. Tam örnek [API belgesindedir](../16-api-examples.md).

Üretim ayarları yalnız backend ortam değişkenlerinden okunur: `STORY_PROVIDER=ollama|gemini`; Ollama için `OLLAMA_BASE_URL`, `OLLAMA_MODEL`, `OLLAMA_TIMEOUT_MS`; Gemini için `GEMINI_API_KEY`, isteğe bağlı `GEMINI_MODEL`, `GEMINI_TIMEOUT_MS`. Mobil uygulama anahtar veya sağlayıcı URL'si taşımaz. Başarılı üretim hikâye, 5 soru ve seçenekleri transaction ile kaydeder ve 50 XP verir. Quiz tamamlanınca sunucu puanı hesaplar; beş soruda XP `floor(correct * 20 / 5)` olur. 4/5 = 16 XP, 5/5 = 20 XP.
