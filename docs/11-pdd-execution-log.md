# PDD Geliştirme Kaydı

Bu kayıt, dokümante edilen kullanıcı isteklerini, AI görevini, değişen modülleri ve doğrulama kanıtını gereksinimden koda/teste bağlar. Her yeni modül değişikliğinde ilgili prompt ve bu kayıt güncellenir.

| Sıra | İstek / görev prompt'u | Üretilen/değişen modüller | İnceleme ve doğrulama |
|---:|---|---|---|
| 1 | Mevcut İngilizce hikâye öğrenme ürününü Flutter mobil uygulamasına taşı; kelime kartlarını ve cümle yapısı kategorilerini kapsamdan çıkar. | `01-project-overview`, `09-functional-requirements`, mobil mimari ve ekran akışları | Kapsam her ekran ve prompt'ta kontrol edildi. |
| 2 | En az 15 ilişkili tablo, 15 ekran, uzaktan API, kimlik doğrulama/yetkilendirme, çoklu rol ve PDD dokümanları şartlarını karşıla. | `server/db.js`, `server/authMiddleware.js`, Flutter router, 21 ekran ve modül prompt'ları | SQLite migration sonrası 22 tablo; test DB'sinde learner/editor/admin/viewer izin kontrolleri. |
| 3 | Android derlemesinde Türkçe Windows yolunun yarattığı Gradle yol hatasını çöz; API/auth sorunlarını incele. | `android/gradle.properties`, API istemcisi, backend register/login doğrulaması | Unicode yolu kısaltan `Z:` sürücüsü üzerinden Android debug APK üretildi. |
| 4 | Yeni kayıt hatası ve gereksinim dokümanını kontrol et; PDD adımlarını eksiksiz ve adım adım uygula. | Auth ekranı, API ayar/rapor/paylaşım, rol bazlı yorum UI, deployment şablonu, CI, testler; eski kelime/Word Mastery API rotaları kaldırıldı | `dart analyze`, Flutter widget testi, Node syntax ve backend entegrasyon testleri çalıştırıldı. |

## Prompt uygulama standardı

Her görevde önce ilişkili `docs/modules/*.md` ve `docs/prompts/*.md` okunur. Değişiklik yalnızca kapsam içi dosyalara yapılır; model/API sözleşmesi, rol/izin, loading/error/empty davranışı ve test senaryosu birlikte değerlendirilir. İş bitiminde gerçek komut çıktısı/eksik platform doğrulaması kayda eklenir. AI tarafından önerilen kod inceleme ve test olmadan tamamlanmış sayılmaz.

## Henüz dış ortama bağlı adımlar

- Bulut ortamı, kalıcı disk, gerçek `JWT_SECRET`, Gemini anahtarı ve HTTPS domain'i kullanıcı/hosting hesabında yapılandırılmalıdır.
- Android release imzalama anahtarı ve mağaza yayın bilgileri dış platforma bağlıdır.
- GitHub Actions workflow'u hazırdır; workflow'un çalışması için proje bir GitHub deposuna gönderilmelidir.
