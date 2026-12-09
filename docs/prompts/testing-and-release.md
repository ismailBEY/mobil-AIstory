# Prompt: Test ve Dağıtım Hazırlığı

Önce PDD gereksinimlerini ve mevcut deployment ayarlarını incele. Test planı `docs/08-test-plan.md` içindeki senaryoları Flutter widget/unit/API testleriyle doğrula. Gerçek `.env`, JWT secret veya AI anahtarını test çıktısına yazma. Android debug build, staging HTTPS bağlantısı, auth/role negatif testleri ve 15+ rota kontrolleri başarılı olmadan tamamlandı deme. Release için secret, HTTPS, signing config, privacy ve database backup gereksinimlerini ayrıca listele. Staging/production'a kullanıcı onayı olmadan veri gönderen işlem yapma.
