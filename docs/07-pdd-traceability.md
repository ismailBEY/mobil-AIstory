# PDD Gereksinim–Prompt–Kod İzlenebilirliği

| Gereksinim | Gereksinim/modül belgesi | AI prompt | Gerçek kod | Doğrulama |
|---|---|---|---|---|
| Ürün kapsamı ve hariç modüller | `01-project-overview.md`, `09-functional-requirements.md` | `prompts/project-setup.md` | `lib/src/app_router.dart`, `lib/src/home/home_shell.dart`, `server/storyService.js` | Route ve üretim JSON denetimi |
| En az 15 ilişkili tablo; migration | `03-database-design.md` | `prompts/database-and-authorization.md` | `server/db.js` | Gerçek DB migration sonrası 22 tablo; veri sayımı |
| En az 15 mobil ekran, akış ve erişilebilirlik | `04-screen-inventory.md`, `10-ui-ux-guidelines.md` | `prompts/story-learning-module.md` | `lib/src/screens/`, `lib/src/app_router.dart` | Rota envanteri, widget testi, Android build |
| Kullanıcı doğrulama ve güvenli oturum | `05-authentication-authorization.md`, `modules/user-management.md` | `prompts/authentication.md`, `prompts/user-management.md` | `lib/src/auth/`, `lib/src/core/api_client.dart`, `/api/auth/*` | Widget + legacy migration/auth API testi |
| Çoklu rol ve işlem bazında backend izni | `05-authentication-authorization.md`, `modules/role-management.md` | `prompts/database-and-authorization.md`, `prompts/role-management.md` | `server/authMiddleware.js`, `server/server.js`, role ekranları | Learner/editor/viewer/admin izin testi |
| Dashboard | `modules/dashboard.md` | `prompts/dashboard.md` | Dashboard ve role göre alt menü | Flutter widget testi |
| Bildirimler ve raporlama | `modules/notification.md`, `modules/reporting.md` | `prompts/notification.md`, `prompts/reporting.md` | Account screens ve `/api/user/*` | Ayar kalıcılığı/kelimesiz rapor backend testi |
| Gerçek online API; deploy yapılandırması | `02-technical-architecture.md`, `06-api-contracts.md`, `09-functional-requirements.md` | `prompts/testing.md`, `prompts/testing-and-release.md` | `lib/src/core/api_client.dart`, `server/Dockerfile`, `server/docker-compose.yml` | Local API testi; cloud HTTPS dağıtımı bekliyor |
| Loading/error/empty/success davranışları | `10-ui-ux-guidelines.md`, `04-screen-inventory.md` | `prompts/testing.md` | `lib/src/screens/shared.dart` ve ekran state'leri | Widget testi ve ekran incelemesi |

## Uygulama kuralı

Her yeni işte önce ilgili gereksinim/modül ve prompt okunur. Geliştirme sonrası doküman, ilgili kod ve test durumu bu tabloda birlikte güncellenir. Kod prompt ile üretilmiş olsa da inceleme ve çalıştırılabilir doğrulama olmadan tamam sayılmaz. Çalıştırılmayan staging, cihaz veya mağaza adımı açıkça bekliyor olarak işaretlenir.
