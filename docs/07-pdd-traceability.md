# PDD Gereksinim–Prompt–Kod İzlenebilirliği

| Gereksinim | Gereksinim/modül belgesi | AI prompt | Gerçek kod | Doğrulama |
|---|---|---|---|---|
| Ürün kapsamı ve hariç modüller | `01-project-overview.md`, `09-functional-requirements.md` | `prompts/01-project-setup.md` | `lib/src/app_router.dart`, `lib/src/home/home_shell.dart`, `server/ollamaStoryService.js` | Rota envanteri ve Ollama çıktı doğrulama testleri |
| 12–15 cümle, İngilizce kaynak kontrolü, beş soru ve öğrenme bilgisi | `modules/story-learning.md` | `prompts/07-story-learning-module.md` | `server/ollamaStoryService.js`, `lib/src/screens/learning_screens.dart` | `server/ollamaStoryService.test.js`: biçim ve İngilizce sezgisel kontrolü; gerçek model çıktısı ayrıca gözle incelenmeli |
| En az 15 ilişkili tablo; migration | `03-database-design.md` | `prompts/02-database-and-authorization.md` | `server/db.js` | Gerçek DB migration sonrası 22 tablo; veri sayımı |
| En az 15 mobil ekran, akış ve erişilebilirlik | `04-screen-inventory.md`, `10-ui-ux-guidelines.md` | `prompts/07-story-learning-module.md` | `lib/src/screens/`, `lib/src/app_router.dart` | Rota envanteri, widget testi, Android build |
| Kullanıcı doğrulama ve güvenli oturum | `05-authentication-authorization.md`, `modules/authentication.md`, `modules/user-management.md` | `prompts/03-authentication.md`, `prompts/04-user-management.md` | `lib/src/auth/`, `lib/src/core/api_client.dart`, `/api/auth/*` | Widget + legacy migration/auth API testi |
| Çoklu rol ve işlem bazında backend izni | `05-authentication-authorization.md`, `modules/role-management.md` | `prompts/02-database-and-authorization.md`, `prompts/05-role-management.md` | `server/authMiddleware.js`, `server/server.js`, role ekranları | Learner/editor/viewer/admin izin testi |
| Dashboard | `modules/dashboard.md` | `prompts/06-dashboard.md` | Dashboard ve role göre alt menü | Flutter widget testi |
| Bildirimler ve raporlama | `modules/notification.md`, `modules/reporting.md` | `prompts/08-notification.md`, `prompts/09-reporting.md` | Account screens ve `/api/user/*` | Ayar kalıcılığı/kelimesiz rapor backend testi |
| Gerçek online API; deploy yapılandırması | `02-technical-architecture.md`, `06-api-contracts.md`, `09-functional-requirements.md` | `prompts/10-testing.md`, `prompts/11-testing-and-release.md` | `lib/src/core/api_client.dart`, `server/Dockerfile`, `render.yaml` | Render HTTPS API'de giriş, Gemini ile hikâye, kitaplık ve quiz/XP emülatörde doğrulandı; tam rol/hata kabul matrisi sürüyor |
| Loading/error/empty/success davranışları | 10-ui-ux-guidelines.md, 04-screen-inventory.md | prompts/10-testing.md | lib/src/screens/shared.dart ve ekran state’leri | 45 Flutter testi. Seçilmiş açılış, hata/yeniden deneme, boş durum ve küçük ekran etkileşimleri doğrulandı; tüm rota matrisi tamamlanmadı |
| Kişisel kitaplık, arama ve paylaşım | modules/library.md | prompts/12-library.md | lib/src/screens/learning_screens.dart, server/server.js | Widget testleri ve Android emülatöründe kitaplıktan okuyucuya geçiş doğrulandı |
| Topluluk, yorumlar ve lider tablosu | modules/community-discovery.md | prompts/13-community-discovery.md, prompts/05-role-management.md | lib/src/screens/learning_screens.dart, server/server.js | Örnek yanıtlarla yorum yükleme/yeniden deneme; önceki emülatör kaydında paylaşım ve yorum. Canlı moderasyon son turda doğrulanmadı |

## Uygulama kuralı

Her yeni işte önce ilgili gereksinim/modül ve prompt okunur. Geliştirme sonrası doküman, ilgili kod ve test durumu bu tabloda birlikte güncellenir. Kod prompt ile üretilmiş olsa da inceleme ve çalıştırılabilir doğrulama olmadan tamam sayılmaz. Çalıştırılmayan staging, cihaz veya mağaza adımı açıkça bekliyor olarak işaretlenir.

## Güncel durum

- Flutter analiz temiz. 45 Flutter testi ve backend npm test içindeki 14 Node testi geçti.
- Güncel x86_64 debug APK emülatörde açıldı. Kitaplık, okuyucu, beş soruluk quiz ve sonuç ekranı gözlendi. Eski hikâyelerin soru kalitesi için anlamsal doğruluk iddiası yoktur.
- Gerçek ağ kesintisi, yönetim ekranlarının canlı kullanımı ve uzak HTTPS staging doğrulanmadı. Bu maddeler teslim öncesi açık işlerdir.
