# Hikâye öğrenme görev promptu

Yeni üretimlerde 12–15 tam cümle iste. Beş soruyu ayrıntı, olay sırası, karakter motivasyonu, çıkarım ve ana fikir üzerine kur. Her soruda dört farklı seçenek ve tek doğru yanıt olsun.

## Amaç ve kapsam

Seviye ve dil seçimiyle hikâye üret, çift dilli okuyucuyu, okuma konumu kaydını, yer imi eklemeyi ve anlama testini oluştur. Kitaplık ve topluluk ekranlarını kendi modüllerinde tut.

## Referanslar ve bağlam

docs/modules/story-learning.md, docs/03-database-design.md, docs/06-api-contracts.md. Başlamadan önce belirtilen kaynakları oku. İlgili ortak sözleşmeler docs/03-database-design.md, docs/04-screen-inventory.md ve docs/06-api-contracts.md içindedir.

Bağımsız üretimde docs/13-independent-reproduction.md sözleşmesini uygula. Özgün kodu kaynak olarak okuma.

Kod standardı docs/15-coding-standards.md, görünüm docs/10-ui-ux-guidelines.md içindedir.

## Veri modelleri ve ilişkiler

stories kaydı id,user_id,level,topic,source_language,target_language,source_text,translated_text,structured_content,is_shared,created_at taşır. structured_content title ve sentences kaynak/hedef çiftlerini içerir. comprehension_questions id,story_id,prompt; seçenekler id,question_id,label taşır. reading_progress last_position,completed_at; quiz_attempts score,total_questions,completed_at; quiz_answers question_id,option_id; xp_transactions amount alanını tutar.

## Ekranlar ve kullanıcı akışları

/stories/generate başlığı Hikâye üret. 20 padding ile açıklama, Seviye A1/A2/B1/B2/C1, Hikâye konusu (160 sınırı, Örn. İstanbul’da kaybolan bir kedi), Hikâye dili ve Çeviri dili seçimleri yer alır. Varsayılanlar A1, English, Turkish. Kaynak seçenekleri English,Spanish,French,German,Italian; hedef Turkish,English,Spanish,French,German. Hikâye oluştur düğmesi /stories/generating ekranını açar. Bekleme metni Yapay zekâ hikâyeni hazırlıyor… olsun. Başarıda /stories/:id/read açılır.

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

Konu trim sonrası 1–160 karakter, seviye A1–C1 listesinden ve diller farklı olmalı. Ollama çıktısı 12–15 cümle, hedef dil çevirisi ve hedef dilde 5 soru, soru başına 4 seçenek ve tek doğru cevap içersin. İngilizce kaynak metin için dil kontrolünü ve geçersiz çıktı tekrarını uygula. `info.summary` kısa özet, `info.keyPoints` üç öğrenme maddesi içerir. Okuyucuda çevirinin altında Hikâye hakkında kartını göster. Eski kayıtlarda bilgi yoksa kartı gizle. Okuyucu başlık için structured_content.title, yoksa topic kullanır. Okuma konumunu kaydet kaydırma offset değerini yuvarlar; Anlama testine geç önce completed=true kaydeder.

## API ve veri iletişimi

POST /api/stories/generate {level:"A2",topic:"A lost cat",sourceLanguage:"English",targetLanguage:"Turkish"} hikâye kaydı döndürür. GET /api/stories/:id ayrıntı, GET /api/stories/:id/questions id,question,options:[{id,label}] döndürür. PUT /api/stories/:id/progress {lastPosition:120,completed:false}; GET aynı yol last_position döndürür. POST /api/stories/:id/quiz-attempts {answers:[{questionId:1,optionId:4}]}; POST /api/user/bookmarks {storyId:12}.

### Örnek sözleşme ve geçiş
- Soru yanıtı [{"id":31,"question":"Kedi neredeydi?","language":"Turkish","options":[{"id":41,"label":"Parkta"}]}] biçimindedir. Örnek kısaltılmıştır, üretilen soruda dört seçenek istenir.
- Gönderim {"answers":[{"questionId":31,"optionId":41}]} biçimindedir. Sonuç örneği {"attemptId":9,"score":2,"total":3,"percent":67,"xpEarned":13}.
- Üretim başarı yanıtında id ve source_text, translated_text, structured_content bulunur. GET ilerleme last_position verir, PUT lastPosition ve completed gönderir. Kaynak ve hedef aynıysa sunucu 400 döndürür. Üretim hatasında aynı form isteğiyle yeniden deneme sun.

## Roller ve erişim

learner/admin üretim, test ve kişisel ilerleme kontrollerini görür. Özel hikâyeyi sahibi okur, paylaşılan hikâyeyi izinli kullanıcılar okur. viewer/editor okuyucuda test ve konum kontrollerini görmez. Soru yanıtında doğru seçenek bilgisi yer almaz.

## Doğrulama ve hata davranışı

Boş konuda Bir konu gir. mesajı göster. Üretim hatasında ErrorPanel ve aynı istekle Tekrar dene sun. Okuyucu yükleme hatasını yeniden dene ile göster. Konum kaydı başarısızsa mesaj ver. Testte tüm sorular yanıtlanmadan Devam etmeden önce her soruyu yanıtla. mesajı göster. Gönderim sırasında butonu kilitle.

## Modüller arası ilişkiler

Başarılı üretim kitaplıkta görünür ve bildirim oluşturabilir. Test sonucu XP ve raporu etkiler. Paylaşılmış hikâye okuyucu verisini keşif kullanır.

## Mimari ve kodlama kuralları

StoryGeneratorScreen, StoryGeneratingScreen, StoryReaderScreen, StoryQuizScreen, QuizResultScreen learning_screens.dart içinde yer alır. Üretimi ekran başına bir kez başlat. Dio istekleri ve GoRouter extra haritasını kullan; doğrudan id ile açılışta ayrıntıyı yükle. ScrollController ve metin controller nesnelerini dispose et. AI üretimini server/ollamaStoryService.js üzerinden sunucuda yürüt.

## Test senaryoları

A2 ve farklı dillerle üret → okuyucu. Boş konu veya aynı diller → doğrulama hatası. Üretim hatası → tekrar dene. Konumu kaydet ve yeniden aç → konum geri gelir. Eksik cevap → gönderim yok. Tam cevap → /stories/:id/result ve sunucu puanı. Yer imi → başarı mesajı.

## Kabul ölçütleri

Form seçenekleri ve varsayılanlar eşleşir; üretim tek istekle başlar; okuyucu, ilerleme ve test akışı çalışır; puan sunucu sonucundan gösterilir.

## Uygulama talimatı

1. Bu dosyayı ve belirtilen kaynakları oku. Mevcut uygulama ile tanımı karşılaştır, belirsizliği kaydet.
2. Yalnızca bu görevin kapsamını uygula. Ekran metinlerini, alan adlarını, rota ve yanıt biçimlerini koru.
3. Olumlu, boş ve hata senaryolarını doğrula. Çalıştırılmayan kontrolleri açıkça belirt.
4. İlgili modül ve izlenebilirlik belgelerini güncelle. Kapsam dışı işleri ayrı kaydet.

## Yeniden üretim için ayrıntılı kabul koşulları

- Ollama üretiminde kaynak dil İngilizce seçildiyse 12–15 İngilizce cümle ve hedef dilde karşılıklarını ayrı alanlarda göster. Aynı metni iki alana kopyalama. Dil çiftini ve başlığı okuyucuda görünür kıl.
- Beş soru hikâyedeki olay, neden veya çıkarımla ilişkili olsun. Her soruda dört farklı seçenek ve tek doğru cevap bulunsun. Genel bilgi ya da birbirinin tekrarı sorular kabul edilmesin. Özet ve üç öğrenme maddesini ayrı kartta göster.
- Üretimi ekran açılışında bir kez başlat. Geçersiz çıktı veya bağlantı hatasında anlaşılır tekrar deneme sun. Test puanını sunucudan al. Kabulde gerçek üretimde iki dilin dolu olduğunu, cümle sayısını ve beş sorunun hikâyeyle ilişkisini kontrol et.
- Okuma konumunu kaydet ve yeniden açılışta sınırlar içine kırp. Teste geçerken tamamlandı durumunu kaydet. Doğrudan kimlikle açılan hikâyeyi yeniden yükle.

## Bağımsız üretim için kabul sözleşmesi

### Canlı üretim ve okuyucu sözleşmesi
- POST /stories/generate gövdesi {"level":"A1","topic":"A lost cat","sourceLanguage":"English","targetLanguage":"Turkish"} biçimindedir. Başarı yanıtındaki id, source_text, translated_text ve structured_content ayrı alanlardır. structured_content nesne veya eski kayıtta JSON metni olabilir.
- Sunucuda Ollama çıktısı title, sentences (12–15 adet source/target çifti), quiz (5 adet question/options/correctIndex), info (summary ve 3 keyPoints) içerir. İngilizce kaynak seçildiyse kaynak İngilizce olmalı. Dört seçenek farklı, correctIndex 0–3 olmalı. Sorular ayrıntı, sıra, neden, çıkarım ve ana fikri kapsar.
- Geçersiz çıktıda mevcut iki denemelik üretim davranışını tanımla. Hangi doğrulama koşulunun başarısız olduğunu içerik veya gizli değer yazmadan kaydet. İki deneme de başarısızsa 503 ve kullanıcıya tekrar dene göster. Süre aşımı ile biçim hatasını raporda ayır.
- Bekleme ekranı tek POST yapar. Geri dönülürse geç yanıt yönlendirme yapmaz. Başarıda id ile okuyucuyu aç. Kaynak 18 sp, çeviri 17 sp, 1.65 satır yüksekliği, arada ayırıcı. info yoksa kartı gizle.
- GET progress sonrası ilk yerleşim tamamlandığında last_position değerini kaydırma sınırına kırpıp uygula. PUT {lastPosition,completed} başarılı olmadan quiz açma. Sorular GET ile yüklenir, beş yanıt POST answers dizisinde gider. Sonuç score,total,percent,xpEarned alanlarından gösterilir.
- Canlı kabulde ayrı test hesabıyla üretim, iki dil, cümle sayısı, beş soru, quiz sonucu ve yeniden açılan konumu kontrol et. Model yavaşsa süreyi kaydet. Örnek yanıtla geçen testi canlı başarı sayma.

## Modüle özgü uygulama sözleşmesi

[Ortak kod standardı](../15-coding-standards.md) ve [UI/UX kuralları](../10-ui-ux-guidelines.md) uygulanır. Aşağıdaki yöntem adları yeni kod için önerilir. Eşdeğer mevcut yöntemleri koru.

**Sorumluluk:** learning_screens.dart içinde StoryGeneratorScreen, StoryGeneratingScreen, StoryReaderScreen, StoryQuizScreen, QuizResultScreen. Sunucu üretimi ollamaStoryService.js içinde yürür.
**Yöntemler:** generateStory, loadStory, loadReadingProgress, saveReadingProgress, submitQuiz. Bekleme ekranı bir kez POST yapar. Ekran kapandıysa geç yanıt yönlendirme yapmaz.
**Görünüm:** Formda seviye, konu, kaynak ve hedef dil, Hikâye oluştur sırası. A1/English/Turkish varsayılan. Okuyucuda başlık, seviye ve dil çipleri, 18 sp kaynak, ayırıcı, 17 sp çeviri, bilgi kartı ve eylemler sıralanır. Quizde beş ayrı soru kartı, her birinde dört tek seçim bulunur.
**Veri:** POST /stories/generate level, topic, sourceLanguage, targetLanguage alır. structured_content title, sentences, quiz ve info içerir. 12–15 source/target çifti, 5 farklı soru, 4 farklı seçenek ve tek doğru cevap, summary ve üç keyPoints beklenir.
**Akış:** GET progress sonrası last_position yerleşim bitince uygulanır. PUT progress lastPosition/completed gönderir. Quiz açılmadan completed=true kaydedilir. POST quiz-attempts answers dizisini alır. Sonuç score, total, percent, xpEarned gösterir.
**Kabul:** Boş konu, aynı dil, eksik cevap, başarısız üretim, eski kayıtta bilgi eksikliği ve yeniden açılan okuyucuyu ayrı doğrula. Canlı model süresini ve doğrulama sonucunu kaydet.

## İzlenebilirlik kaydı

### Yeni üretim denemesinden çıkarılan kabul ayrıntıları

Üretim bekleme ekranını açılışta bir kez başlat. Yeniden çizim POST başlatmaz. Geri dönülürse geç gelen yanıtla başka ekran açma. Okuyucuda GET progress tamamlanınca scroll konumunu sınırlar içinde geri yükle. Kaydetme başarısızsa quiz açma. Sonuçta Tekrar dene yeni quiz açar. Özet ve üç madde structured_content.info altında yoksa kartı gizle.

### Uygulama ve kabul sözleşmesi

/stories/generate formu A1, English, Turkish varsayılanlarıyla açılır. Konu en çok 160 karakterdir. POST gövdesi {"level":"A2","topic":"Lost cat","sourceLanguage":"English","targetLanguage":"Turkish"} olur. /stories/generating açılışında bir kez gönder; yeniden çizim ikinci istek başlatmaz. Hata halinde aynı girdilerle tekrar dene. Başarıda id ile /stories/:id/read aç. Okuyucuda başlık, seviye/dil çipleri, 18 sp kaynak, ayırıcı, 17 sp çeviri, info.summary ve keyPoints kartı sıralanır. GET progress ile last_position yükle ve scroll sınırına kırp. PUT progress gövdesinde lastPosition ve completed kullan. Quiz beş soruyu tek seçimli kartlarda gösterir. Tüm cevaplar seçilince answers dizisini gönder. Sonuçta score, total, percent ve xpEarned göster. Eski kayıtta info yoksa kartı gizle.

### Yeniden üretim için uygulama ve kabul ayrıntıları

Üretim formundan bekleme ekranına istek verisini aktar. Bekleme ekranı açıldığında tek POST başlat, yeniden çizimde ikinci istek gönderme. Başarıda hikâye id ile okuyucuya geç. Okuyucuda kaynak, ayırıcı, çeviri, info.summary ve üç keyPoints maddesini sırala. Bilgi yoksa kartı gizle. GET progress ile konumu yükle, kaydırma offset değerini PUT ile kaydet. Quiz açılmadan önce completed=true kaydet. Sonuçta sunucunun score, total, percent, xpEarned değerlerini göster. Kabulde eski hikâye ve eksik cevap durumlarını ayrıca ele al.

Görev 07 / Hikâye öğrenme. Gereksinimi, kullanılan promptu, değişen dosyaları ve gerçekten çalıştırılan kontrolleri docs/07-pdd-traceability.md ile docs/11-pdd-execution-log.md içinde ilişkilendir. Planlanan senaryoları geçmiş test sonucu gibi kaydetme.
