# PDD Gereksinim–Prompt–Kod İzlenebilirliği

| Gereksinim | Gereksinim/modül belgesi | AI prompt | Gerçek kod | Doğrulama |
|---|---|---|---|---|
| Ürün kapsamı ve hariç modüller | `01-project-overview.md`, `09-functional-requirements.md` | `prompts/01-project-setup.md` | `lib/src/app_router.dart`, `lib/src/home/home_shell.dart`, `server/server.js` | Rota envanteri ve iki sağlayıcının ortak çıktı doğrulaması |
| 12–15 cümle, beş soru, okuyucu/ilerleme/yer imi/quiz ve XP | `modules/story-learning.md` | `prompts/07-story-learning-module.md` | Üretim: reproduction `server/server.js`, `server/storyProvider.js`, `server/quizScoring.js`; UI: `lib/src/screens/learning_screens.dart`, `lib/src/screens/story_models.dart` | Backend hikâye akışı + provider schema testleri 4/4; Flutter analyze temiz ve widget testleri 7/7. Fake provider; canlı Ollama/Gemini anlam kalitesi bu adımda sınanmadı. |
| En az 15 ilişkili tablo; migration | `03-database-design.md` | `prompts/02-database-and-authorization.md` | `server/db.js`, `server/postgresDb.js`, `supabase/migrations/` | Gerçek DB migration sonrası 22 tablo; veri sayımı |
| En az 15 mobil ekran, akış ve erişilebilirlik | `04-screen-inventory.md`, `10-ui-ux-guidelines.md` | `prompts/07-story-learning-module.md` | `lib/src/screens/`, `lib/src/app_router.dart` | Rota envanteri, widget testi, Android build |
| Kullanıcı doğrulama ve güvenli oturum | `05-authentication-authorization.md`, `modules/authentication.md`, `modules/user-management.md` | `prompts/03-authentication.md`, `prompts/04-user-management.md` | `lib/src/auth/`, `lib/src/core/api_client.dart`, `/api/auth/*` | Widget + legacy migration/auth API testi |
| Çoklu rol ve işlem bazında backend izni | `05-authentication-authorization.md`, `modules/role-management.md` | `prompts/02-database-and-authorization.md`, `prompts/05-role-management.md` | `server/authMiddleware.js`, `server/server.js`, role ekranları | Learner/editor/viewer/admin izin testi |
| Dashboard | `modules/dashboard.md` | `prompts/06-dashboard.md` | Dashboard ve role göre alt menü | Flutter widget testi |
| Bildirimler ve raporlama | `modules/notification.md`, `modules/reporting.md` | `prompts/08-notification.md`, `prompts/09-reporting.md` | Reproduction `lib/src/screens/account_screens.dart`, `lib/src/screens/shared.dart`, `server/server.js`; kaynak uygulama kodu ayrı | Bildirim payload/PATCH→GET ve rapor iki API, boş geçmiş, hata/yeniden dene testleri; backend story/quiz olayları, okundu, tercih ve haftalık sayım testi |
| Gerçek online API; deploy yapılandırması | `02-technical-architecture.md`, `06-api-contracts.md`, `09-functional-requirements.md` | `prompts/10-testing.md`, `prompts/11-testing-and-release.md` | `lib/src/core/api_client.dart`, `server/Dockerfile`, `render.yaml` | Render HTTPS API'de giriş, Gemini hikâyesi, kitaplık ve quiz/XP emülatörde doğrulandı; tüm rota/rol/hata kombinasyonları tamamlanmadı. Rate limit ve web için CORS allowlist açık dağıtım işleri. |
| PDD ile benzer projeyi yeniden üretme | `13-independent-reproduction.md`, `14-reproduction-findings.md` | `prompts/01-project-setup.md`–`prompts/13-community-discovery.md` | Ayrı deneme klasörü ve bu depodaki kod birbirinden ayrı tutulmalı | Önceki deneme özgün kaynak koduna baktı ve eski prompt sürümünü kullandı; en güncel prompt setiyle kör yeniden üretim henüz kanıtlanmadı. |
| Backend dağıtım güvenliği | `02-technical-architecture.md`, `05-authentication-authorization.md` | `prompts/02-database-and-authorization.md`, `prompts/11-testing-and-release.md` | `server/server.js`, `server/authMiddleware.js` | JWT ve işlem yetkileri mevcut; auth/AI rate limit ve web için CORS allowlist henüz uygulanmadı. |
| Loading/error/empty/success davranışları | `10-ui-ux-guidelines.md`, `04-screen-inventory.md` | `prompts/10-testing.md`, `prompts/07-story-learning-module.md` | Reproduction `test/acceptance_gaps_test.dart`, kaynak `lib/src/screens/learning_screens.dart` | 2027-01-02 itibarıyla reproduction 52 Flutter testi geçti; kaynak uygulamasında üretim formu boş konu ve aynı dil doğrulaması da test edildi. Aynı dilde İngilizce backend hatası gözlenince yerel Türkçe doğrulama eklendi; kaynak `learning_views_test.dart` 39/39 ve analyze temiz. Güncel istemci APK'sı emülatörde henüz yeniden doğrulanmadı. Tam rota matrisi açık. |
| Kişisel kitaplık, arama ve paylaşım | `modules/library.md` | `prompts/12-library.md` | Reproduction `lib/src/screens/learning_screens.dart`, `lib/src/screens/story_models.dart`, `server/server.js` | Reproduction: filtre birim testi, empty/list/detail/share/delete-cancel widget senaryoları ve owner API akışı; Flutter analyze/test ve APK |
| Topluluk, yorumlar ve lider tablosu | `modules/community-discovery.md` | `prompts/13-community-discovery.md`, `prompts/05-role-management.md` | Reproduction `lib/src/screens/learning_screens.dart`, `lib/src/screens/story_models.dart`, `server/server.js` | Flutter Explore/comment/leaderboard testleri ve backend paylaşım, viewer, comment, moderation, rank akışı; analyze/test/APK sonuçları execution log'da |

## Uygulama kuralı

Her yeni işte önce ilgili gereksinim/modül ve prompt okunur. Geliştirme sonrası doküman, ilgili kod ve test durumu bu tabloda birlikte güncellenir. Kod prompt ile üretilmiş olsa da inceleme ve çalıştırılabilir doğrulama olmadan tamam sayılmaz. Çalıştırılmayan staging, cihaz veya mağaza adımı açıkça bekliyor olarak işaretlenir.

## Güncel durum

- Flutter analiz temiz; kaynak uygulamasında 48 Flutter testi ve 16 backend Node testi geçti.
- Android debug uygulaması Render HTTPS API'ye bağlandı; kullanıcı giriş yaptı, Gemini hikâyesi üretti ve kitaplık/quiz/XP akışını doğruladı. 50.2 MB release AAB üretildi ve imzası doğrulandı.
- Emülatörde admin menüsü/kullanıcı arama/rol görüntüleme, yorum moderasyonu, learner menü kısıtı; boş konu, aynı dil, kitaplıkta eşleşmeyen arama ve kısa profil adı doğrulamaları kullanıcı tarafından kontrol edildi. Aynı dil mesajı Türkçeleştirildi.
- Duyurudaki temel teslim maddeleri uygulanmış ve temsilî senaryolarla doğrulanmıştır. Tüm ekran×rol×durum×boyut kombinasyonlarını kapsayan tam matris ek doğrulamadır; bu turda tamamlanmadı. Canlı interneti kapatma testi atlandı, fake API tabanlı hata/tekrar deneme otomatik testleri geçti.
- PDD belgeleri ve izlenebilirlik mevcut. Son prompt setiyle kaynak koda bakmadan kör yeniden üretim, tekrar üretilebilirliği gösterecek ek kanıttır; ayrı bir APK/mağaza teslim kalemi değildir ve henüz yapılmadı.
- Ek güvenlik sertleştirmesi: kullanılmayan iki izin için karar, auth/AI rate limit ve yalnız web hedeflenirse CORS allowlist. Bunlar duyurudaki temel demo/uygulama kriterlerinden ayrı iyileştirmelerdir.
- 2027-01-02 teknik prompt denetimi: 13 görev promptunun 14 ortak başlığı doğrulandı; API, ekran, state, rol ve modül sözleşmeleri gerçek kaynakla karşılaştırıldı. Bu belge prompt yeterlilik/izlenebilirlik durumunu belirtir, uygulamanın açık kabul işlerini kapatmaz.

## Görev 05 — Rol yönetimi

Kaynak belgeler: `modules/role-management.md`, `05-authentication-authorization.md`, `06-api-contracts.md`, `15-coding-standards.md`, `prompts/05-role-management.md`. Bağımsız çıktı: reproduction `lib/src/screens/admin_screens.dart`, `lib/src/app_router.dart`, `server/server.js`, `server/auth.test.js`. Flutter analyze ve 4 widget testi, backend syntax check ve 2 test, Android debug APK geçti. Emülatörde canlı admin akışı ve role özel widget coverage bekliyor.

## Görev 06 — Ana sayfa

Kaynak belgeler: `modules/dashboard.md`, `prompts/06-dashboard.md`, `05-authentication-authorization.md`, `15-coding-standards.md`. Bağımsız çıktı: `lib/src/screens/learning_screens.dart`, `lib/src/app_router.dart`, `test/widget_test.dart`. Flutter analyze temiz; Flutter widget testleri 6/6 geçti. Dashboard oturum verisini kullanır ve ayrı API isteği yapmaz. Android emülatörde rol çeşitleri ve görsel ölçüm ayrıca doğrulanmadı.
