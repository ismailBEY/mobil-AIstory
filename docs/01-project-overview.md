    # Proje Özeti ve Gereksinimler

## Ürün

**English Stories**, kullanıcının CEFR seviyesine ve seçtiği konuya göre yapay zekâ ile çift dilli İngilizce hikâyeler üreten; okuma, anlama testi ve ilerleme takibi sunan Flutter mobil uygulamasıdır. Android ilk hedef platformdur; iOS proje hedefi olarak korunur.

## Kapsam

### Dahil

- E-posta/kullanıcı adı ile kayıt, giriş, oturumun güvenli saklanması ve çıkış
- Rol ve izin tabanlı erişim: admin, editor, learner, viewer
- A1–C1 seviyelerinde konuya göre hikâye üretme ve okuma
- Hikâye anlama soruları ve sonuç takibi
- Kişisel kütüphane, yer imi, okuma ilerlemesi ve paylaşım
- Topluluk akışı, yorumlar ve lider tablosu
- Profil, ayarlar, bildirimler ve öğrenme raporları
- Çevrimiçi REST API ve ilişkisel veritabanı

### Hariç

- Kelime kartı/Word Mastery ve kelime ezberleme akışları
- Cümle yapısı/gramer kategorileri
- Gerçek zamanlı özel sohbet

## Kabul Ölçütleri

| Kimlik | Kabul ölçütü | Doğrulama |
|---|---|---|
| AC-01 | Android emülatörü/cihazında Flutter uygulaması açılır. | Debug APK build ve smoke test |
| AC-02 | Uygulama dağıtılmış HTTPS backend'e bağlanır. | Entegrasyon testi |
| AC-03 | Kayıt, giriş, oturum geri yükleme ve çıkış çalışır. | Auth API + widget testi |
| AC-04 | En az 4 rol ve backend'de işlem bazlı izin kontrolü vardır. | Yetkisiz/izinli API testleri |
| AC-05 | En az 15 ilişkili tablo ve alan/ilişki dokümantasyonu vardır. | DB şeması doğrulaması |
| AC-06 | En az 15 farklı mobil ekran gerçek navigasyonla erişilebilir. | Ekran envanteri ve widget testi |
| AC-07 | Temel veri akışlarında backend CRUD çağrıları çalışır. | API entegrasyon testleri |
| AC-08 | Yükleniyor, hata, boş ve başarı durumları ele alınır. | Ekran senaryoları |
| AC-09 | AI prompt'ları, gereksinimler ve kod kararları `docs/` altında izlenebilir. | PDD izlenebilirlik matrisi |
| AC-10 | Kelime kartları ve cümle yapısı modülleri kullanıcı akışında bulunmaz. | Menü/rota incelemesi |

## Kullanıcı Hikâyeleri

- Öğrenci olarak seviyeme uygun, seçtiğim konuda hikâye üretmek ve okumak istiyorum.
- Öğrenci olarak hikâyeyi kaydedip kaldığım yerden devam etmek istiyorum.
- Öğrenci olarak anlama testimin sonucunu ve ilerlememi görmek istiyorum.
- Editör olarak toplulukta paylaşılan hikâyeleri ve yorumları yönetmek istiyorum.
- Yönetici olarak kullanıcı rollerini ve izinlerini yönetmek istiyorum.
- İzleyici olarak paylaşılan hikâyeleri okuyabilmek, içerik değiştirememek istiyorum.

## Geliştirme Aşamaları

| Adım | İş | Durum |
|---:|---|---|
| 1 | PDD kapsamı, gereksinim, mimari, veri modeli, ekran akışları ve prompt seti | Tamamlandı |
| 2 | Veritabanı, güvenli migration, roller/izinler ve online CRUD API | SQLite→Supabase Postgres geçişi tamamlandı; Render API aynı veritabanını kullanıyor |
| 3 | Flutter API istemcisi, Riverpod auth, güvenli token ve yönlendirme | Tamamlandı |
| 4 | Kayıt/giriş, dashboard, hikâye üretim/okuma ve anlama testi | Kodlandı; önceki Gemini ve Android giriş doğrulama bilgileri için `08-test-plan.md` kaydına bakın. |
| 5 | Kütüphane, keşif, yer imi, yorum, rapor ve lider tablosu | Tamamlandı ve backend testinde doğrulandı |
| 6 | Profil, ayarlar, bildirimler ve rol yönetimi | Tamamlandı; backend testinde doğrulandı |
| 7 | Statik analiz, Flutter widget ve backend entegrasyon testleri, Android APK/AAB | Flutter debug çalışması ve Render hikâye üretimi doğrulandı; imzalı AAB üretildi ve imzası doğrulandı |
| 8 | Remote HTTPS deploy, secrets, GitHub CI çalıştırma ve release imzası | Render/Supabase dağıtımı ve CI çalışıyor; mağaza gönderimi ve tam kabul matrisi açık |

## Başlangıç Durumu (2026-12-09)

- 21 Flutter rotası gerçek API çağrılarıyla, auth redirect ve role göre değişen menü/işlemlerle uygulanmıştır.
- Hikâye üretme/okuma, çeviri, server-side quiz, ilerleme, kişisel kitaplık, paylaşım, topluluk yorumu, leaderboard, profil, rapor, bildirim ve admin rol yönetimi akışları eklenmiştir.
- Kelime kartı, Word Mastery ve cümle yapısı/gramer kategori ekranı mobil akışında yoktur; yeni AI hikâye çıktısında da bu bölümler istenmez.
- Proje SQLite veritabanı yedeklenip migration'dan geçirilmiştir. Önce/sonra 8 hesap (artı dahili AI bot satırı) ve 7 hikâye korunmuş, migration sonrası 22 tablo ve 4 rol doğrulanmıştır.
- `dart analyze`, kayıt ekranı widget testi, backend auth/RBAC/settings/report entegrasyon testi ve Android debug APK derlemesi geçmiştir.
- O tarihte Docker/Compose ve GitHub Actions şablonları hazırdı; bulut yayını henüz yapılmamıştı. Sonraki canlı ortam ve AAB doğrulaması `08-test-plan.md` ile `11-pdd-execution-log.md` içindedir.

## Güncel Durum (2027-01-02)

- Kullanıcıya dönük 21 ekran `04-screen-inventory.md` içinde tanımlıdır; splash ve erişim reddi rotaları ekran sayımına dahil değildir.
- Supabase Postgres'te 22 tablo, dört rol ve 22/22 tabloda RLS doğrulandı. Render API Supabase veritabanına bağlanır.
- Android emülatöründe giriş, Gemini ile hikâye üretimi, kitaplık ve quiz/XP akışı kullanıcı tarafından doğrulandı. Release AAB 50.2 MB üretildi ve imzası kontrol edildi.
- Flutter testleri 48/48, backend testleri 16/16 geçti. Son CI kod koşuları Android, backend ve iOS işleri için başarılıdır.
- Emülatörde canlı admin kullanıcı arama/rol görüntüleme/moderasyon ve normal hesapta yönetim erişim kısıtı doğrulandı. Üretim formu, kitaplık araması ve profil adı doğrulamaları da kullanıcı tarafından kontrol edildi.
- Ek doğrulama: tüm ekran×rol×durum×boyut kombinasyonlarının matrisi ve son promptlarla kör yeniden üretim henüz yapılmadı; bunlar temel teslim maddelerine ek kanıttır. Canlı internet kesintisi testi atlandı, fake API hata/tekrar deneme testleri geçti.
- Ek sertleştirme: kullanılmayan iki izin için karar, auth/AI rate limit ve web hedeflenirse CORS allowlist. Mağaza gönderimi ve iOS gerçek cihaz testi hedef kapsam dışı/opsiyoneldir.
