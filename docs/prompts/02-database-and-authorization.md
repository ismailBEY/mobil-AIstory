# Veritabanı ve rol temeli görev promptu

## Amaç ve kapsam

SQLite üzerinde hikâye öğrenme ürününün kalıcı veri yapısını kur. Kullanıcı, hikâye, soru, ilerleme, topluluk ve rapor kayıtlarını ilişkilendir. Mevcut veriyi koruyan tekrar çalıştırılabilir başlangıç geçişi oluştur.

## Referanslar ve bağlam

docs/03-database-design.md, docs/05-authentication-authorization.md, docs/06-api-contracts.md. Başlamadan önce belirtilen kaynakları oku. İlgili ortak sözleşmeler docs/03-database-design.md, docs/04-screen-inventory.md ve docs/06-api-contracts.md içindedir.

Bağımsız üretimde docs/13-independent-reproduction.md sözleşmesini uygula. Özgün kodu kaynak olarak okuma.

Kod standardı docs/15-coding-standards.md, görünüm docs/10-ui-ux-guidelines.md içindedir.

## Veri modelleri ve ilişkiler

users(id,username,email,password,avatar,xp,level,streak); roles(id,code,name,description), permissions(id,code,description); user_roles(user_id,role_id,assigned_by,assigned_at), role_permissions(role_id,permission_id); user_settings(user_id,preferred_level,native_language,notifications_enabled,theme) bire bir. stories(id,user_id,level,topic,source_language,target_language,source_text,translated_text,structured_content,is_shared,cover_image,created_at) kullanıcıya bağlıdır.

## Ekranlar ve kullanıcı akışları

Bu görev veri temelidir. /profile, /library ve /admin/users ekranlarının kullandığı kayıtları hazırla. Mevcut ekranlarda eksik veri boş durum olarak gösterilsin; yeni bağımsız ekran ekleme.

Ortak görünüm için Material 3, #F7F7F2 arka plan ve #236B4A vurgu kullan. ScreenFrame başlığı ve gövdeyi düzenler. Ağ çağrısında yükleniyor, boş, hata ve başarı durumlarını ayrı göster. Metinleri kaydırılabilir tut, ikon düğmelerine açıklama ekle.

### İlişki ve kayıt sırası
1. users, roles, permissions ve ilişki tablolarını oluştur. Rol kodlarını tekil tut.
2. Kullanıcı ayarı ile kullanıcıyı user_id üzerinden bağla. Hikâyeyi user_id ile, çeviri ve soruları story_id ile bağla. Seçenekleri question_id ile bağla.
3. Denemeyi kullanıcı ve hikâyeye, cevapları deneme ve soruya bağla. İlerleme ile yer iminde kullanıcı/hikâye çiftini tekil tut.
4. Paylaşım, yorum, bildirim ve XP kayıtlarını ilgili kullanıcı veya hikâyeyle ilişkilendir. Alanların tam tip ve varsayılanlarını şema belgesinden uygula.

## İş kuralları

story_translations story_id ile, comprehension_questions story_id ile, question_options question_id ile bağlanır. quiz_attempts kullanıcı ve hikâyeye, quiz_answers deneme ve soru/seçeneğe bağlanır. reading_progress ve bookmarks kullanıcı-hikâye çifti başına tek kayıt tutar. story_shares, story_comments, notifications ve xp_transactions olay kayıtlarını taşır. Rol kodları admin, editor, learner, viewer olsun. Eski vocabulary/messages tablolarını veri kaybetmeden koru.

## API ve veri iletişimi

Sunucu veri biçimleri docs/06-api-contracts.md ile uyumlu olsun. GET /api/health {status:"ok"}; GET /api/admin/roles rol ve izin kataloğunu, GET /api/admin/users kullanıcıları döndürür. Bu görev yeni mobil endpoint eklemez.

### Örnek veri ilişkileri
- users.id=7, stories.id=12, stories.user_id=7: hikâye öğrenciye aittir.
- comprehension_questions.story_id=12, question_options.question_id=31: seçenek bir soruya aittir.
- reading_progress (user_id=7,story_id=12) yeniden kaydedildiğinde yeni satır oluşmaz.
- Migration sürümünü kaydet ve rol başlangıç verilerini yeniden çalıştırılabilir oluştur. Eski veriyi içeren ayrı geçici veritabanıyla satır sayılarını karşılaştır.

## Roller ve erişim

Rol atamaları user_roles, işlem izinleri role_permissions üzerinden okunur. Yeni hesap learner olur. Admin rol yönetimini kullanır, editor yorum moderasyonu yapar, viewer açık içerikleri görür.

## Doğrulama ve hata davranışı

Geçiş başarısızlığını başarılı başlangıç gibi gösterme. Geçersiz ilişki veya yinelenen kayıt için açıklayıcı sunucu hatası üret. Var olan kullanıcı ve hikâyeleri silen otomatik sıfırlama yapma.

## Modüller arası ilişkiler

Kimlik doğrulama kullanıcı ve rol kayıtlarını, öğrenme hikâye ve soru tablolarını, raporlama test ve XP kayıtlarını kullanır.

## Mimari ve kodlama kuralları

server/db.js içinde schema_migrations ve idempotent tablo/indeks/seed oluşturma düzenini kullan. İlişki tablolarında bileşik benzersizlik, foreign key ve tarih alanlarını şemada açıkla. Geçişten önce mevcut verinin korunmasını gözet.

## Test senaryoları

Boş geçici DB → 18 uygulama tablosu ve migration kaydı. Aynı açılışı tekrarla → rol seed kayıtları çoğalmaz. Eski örnek veriyle aç → kullanıcı ve hikâye sayısı korunur. Aynı kullanıcı-hikâye ilerlemesini güncelle → tek satır kalır.

## Kabul ölçütleri

Şema ve ilişkiler belgede tanımlıdır; dört rol vardır; tekrar açılış veri çoğaltmaz; geçiş öncesi kayıtlar korunur.

## Uygulama talimatı

1. Bu dosyayı ve belirtilen kaynakları oku. Mevcut uygulama ile tanımı karşılaştır, belirsizliği kaydet.
2. Yalnızca bu görevin kapsamını uygula. Ekran metinlerini, alan adlarını, rota ve yanıt biçimlerini koru.
3. Olumlu, boş ve hata senaryolarını doğrula. Çalıştırılmayan kontrolleri açıkça belirt.
4. İlgili modül ve izlenebilirlik belgelerini güncelle. Kapsam dışı işleri ayrı kaydet.

## Yeniden üretim için ayrıntılı kabul koşulları

- Veri sözleşmelerini docs/06-api-contracts.md ve mevcut sunucu yanıtlarıyla eşleştir. Kullanıcıya ait kayıtları kullanıcı bağlamında getir. Rol ve sahiplik durumlarını ilgili ekranlarda tutarlı göster.
- Bildirim payload_json alanının nesne veya JSON metni olmasını ve eski kayıtların boş alanlarını ele al. Tarihleri tek yardımcıyla yerel göster.
- Kabulde temiz deneme verisi ve eski kayıt örnekleriyle liste, ayrıntı ve işlem sonrası yeniden okuma sonuçlarını karşılaştır. Mevcut veriyi silme.

## Bağımsız üretim için kabul sözleşmesi

### Veri kabul örnekleri
- docs/03-database-design.md tablosunu esas al. Boş geçici veritabanında uygulama tabloları ve migration kaydı oluşur. İkinci açılış aynı rol ve ayar satırlarını çoğaltmaz.
- Kullanıcı 7 ve hikâye 12 için iki ilerleme kaydı yazıldığında tek kullanıcı-hikâye satırı kalır. Yer iminde de aynı çift tekildir.
- Eski örnek veriyle önce/sonra kullanıcı ve hikâye sayılarını karşılaştır. Başlatma başarısızsa uygulamayı hazır gösterme. Gerçek kullanıcı verisi üzerinde deneme yapma.

## Modüle özgü uygulama sözleşmesi

[Ortak kod standardı](../15-coding-standards.md) ve [UI/UX kuralları](../10-ui-ux-guidelines.md) uygulanır. Aşağıdaki yöntem adları yeni kod için önerilir. Eşdeğer mevcut yöntemleri koru.

**Sorumluluk:** server/db.js şema ve başlangıç verisini, server/server.js mevcut veri işlemlerini yürütür. Şema docs/03-database-design.md ile eşleşir.
**Yöntemler:** initializeDatabase, ensureColumn ve mevcut run/get/all yardımcılarının sorumluluklarını ayır. Migration tekrar çalıştığında kayıt çoğaltma.
**Veri örneği:** reading_progress için user_id=7, story_id=12 çifti ikinci kayıtta güncellenir. bookmarks aynı çift için tek kayıt tutar.
**Kabul:** Boş ve eski örnek veritabanlarını ayrı geçici dosyalarda aç. Tablo ilişkilerini, rol başlangıç kayıtlarını ve önce/sonra satır sayılarını doğrula.

## İzlenebilirlik kaydı

### Yeni üretim denemesinden çıkarılan kabul ayrıntıları

Migration için boş ve mevcut DB örneklerini ayrı tanımla. Tekrar çalıştırmada veri sayıları korunmalı. Quiz ve XP yazımlarının başarısızlık durumunu ayrı kabul senaryosunda belirt.

### Uygulama ve kabul sözleşmesi

Migration sırasını schema_migrations sürümüne bağla. Yeni veritabanı ve eski veritabanı için ayrı başlangıç senaryoları tanımla. stories → comprehension_questions → question_options ve quiz_attempts → quiz_answers ilişkilerinde kimlikleri koru. Kullanıcı ve hikâye başına tek reading_progress ve bookmarks kaydı tut. Örnek kabul senaryosunda migration ikinci kez çalışınca kayıt sayıları değişmez. Quiz ve XP kaydı başarısız olursa işlem geri alınır.

### Yeniden üretim için uygulama ve kabul ayrıntıları

Tablo tanımları için docs/03-database-design.md alanlarını migration ile eşleştir. Temiz DB ve eski DB başlangıç durumlarını ayrı ele al. user_roles ve role_permissions bağlantılarını tekrar ekleme. İşlem başarısızsa ilişkili quiz ve XP yazımlarını birlikte geri al. Kabulde tablo sayısını ve ilişkilerin amaçlarını kaydet.

Görev 02 / Veritabanı ve rol temeli. Gereksinimi, kullanılan promptu, değişen dosyaları ve gerçekten çalıştırılan kontrolleri docs/07-pdd-traceability.md ile docs/11-pdd-execution-log.md içinde ilişkilendir. Planlanan senaryoları geçmiş test sonucu gibi kaydetme.
