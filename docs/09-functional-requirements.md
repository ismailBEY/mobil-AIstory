# Fonksiyonel Gereksinimler

## Rapor ölçüm tanımı

`storiesThisWeek`, oturum sahibinin son yedi günde oluşturduğu hikâyeleri sayar. Okuma ilerlemesi bu sayıya dahil değildir. `/activity` ekranında “Bu hafta oluşturulan hikâye” etiketi gösterilir. `quizzesThisWeek` aynı zaman aralığında tamamlanan testleri sayar.

## Kapsam ve aktörler

Öğrenci kendi hikâyelerini üretir, okur, test çözer ve ilerlemesini takip eder. İzleyici herkese açık içerikleri görüntüler. Editör topluluk yorumlarını yönetir. Yönetici kullanıcı ve rol atamalarını yapar. Kelime kartı ve cümle yapısı/gramer kategori modülleri ürün akışında yer almaz.

## İş akışları

1. Hesap oluşturma: kullanıcı adı, e-posta ve parola doğrulanır; parola hash'lenir; yeni hesaba `learner` rolü verilir.
2. Oturum: giriş JWT alır; mobil istemci güvenli depoya yazar; açılışta `/api/auth/me` ile doğrular; çıkışta siler.
3. Hikâye: öğrenci CEFR seviyesi, konu ve dil çiftini seçer; sunucu AI sağlayıcısından içerik ve anlama testi üretir; hikâyeyi ve çevirileri saklar.
4. Okuma: kullanıcı sahip olduğu veya paylaşılan hikâyeyi açar; okuma imlecini kaydeder ve daha sonra devam eder.
5. Test: uygulama soru ve seçenekleri alır; cevap anahtarını almaz; cevapları gönderir; sunucu puan, deneme geçmişi ve XP'yi hesaplar.
6. Topluluk: sahip kullanıcı paylaşımı açıp kapatır; diğer kullanıcılar paylaşılan hikâyeyi okuyup yorum yazar; editör/admin görünür yorumları gizleyebilir.
7. Hesap: kullanıcı profilini ve tercihlerini günceller; rapor, bildirim, lider tablosu ve kendi hikâye kitaplığını görür.
8. Yönetim: admin kullanıcıları arar ve dört tanımlı rolden birini atar; rol/izin denetimi her API çağrısında sunucuda yapılır.

## İş kuralları ve hata davranışları

- Kullanıcı adı 3–32, parola 6–128 karakter; e-posta biçimi geçerli olmalıdır.
- Hikâye konusu en çok 160 karakter; yorum 1–2000 karakterdir.
- Gizli hikâyeye sahip olmayan kullanıcı 404 alır; izni olmayan işlemler 403, oturumsuz istekler 401 alır.
- Ağ beklerken yükleniyor, hata olduğunda yeniden dene, içerik yoksa boş durum ve işlem tamamlanınca başarı bildirimi gösterilir.
- AI anahtarı ve JWT gizlisi mobil uygulamaya konmaz; yalnızca backend ortamında tutulur.

## CRUD ve veri sahibi

Hikâye oluşturma AI üretim endpoint'iyle, okuma/listeleme sahiplik filtresiyle, konu güncelleme PATCH ile ve silme DELETE ile yapılır. Yorum oluşturma/listeleme/gizleme, yer imi ekleme/listeleme/silme, okuma ilerlemesi ekleme/güncelleme, kullanıcı profil/ayar güncelleme ve rol atama ayrı online API işlemleridir. Üretim ortamında veriler Supabase Postgres'te tutulur ve Render Node API üzerinden erişilir. Yerel backend, `DB_DRIVER` ayarına göre SQLite veya Postgres kullanabilir.

## Tamamlanma durumu

21 kullanıcı ekranı envanterlenmiştir. Android emülatöründe Render HTTPS API ile giriş, hikâye üretimi, kitaplık ve quiz/XP akışı doğrulanmıştır. 50.2 MB Android release AAB üretilmiş ve imzası doğrulanmıştır. Mağazaya gönderim yapılmamıştır.


## Güncel doğrulama durumu

Güncel çalışma kaydı için `docs/07-pdd-traceability.md` ve `docs/08-test-plan.md` esas alınır. 48 Flutter testi ve 16 Node testi geçmiştir. Render/Gemini canlı hikâye akışı, admin kullanıcı/rol akışı, yorum moderasyonu, learner menü kısıtı, kitaplıkta eşleşmeyen arama ve form doğrulamaları kullanıcı tarafından kontrol edilmiştir. Gerçek ağ kesintisi bu turda denenmemiştir; otomatik testler sahte API ile hata/tekrar deneme davranışını kapsar. Tüm ekran×rol×durum kombinasyonlarının tam matrisi ve son prompt setiyle kör yeniden üretim ek doğrulama çalışmalarıdır; ayrı teslim dosyası şartı değildir. Auth/AI rate limit ve web hedeflenirse CORS allowlist ek sertleştirme işleridir. Model çıktısının anlamsal kalitesi biçim testinden ayrı olarak gözle değerlendirilmelidir.
