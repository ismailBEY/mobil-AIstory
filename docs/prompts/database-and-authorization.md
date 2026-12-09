# Prompt: Veritabanı ve Yetkilendirme

Önce `docs/03-database-design.md`, `05-authentication-authorization.md`, `06-api-contracts.md` ve mevcut `server/db.js` dosyasını incele.

18 tabloluk hedef şemayı sürümlü, tekrar çalıştırılabilir migration'larla uygula. Var olan SQLite verisini koru ve migration öncesi yedekleme/geri alma adımını tanımla. Foreign key, unique kısıtları, indeks ve transaction kullan. Learner rolünü kayıtta ata. Her korumalı route için önce JWT doğrula, sonra güncel DB rolünden permission kontrolü yap. Ownership kontrollerini SQL'de uygula. Testlerde 401, 403, IDOR ve izinli akışları kapsa. Var olan API uyumluluğunu ve migration sonucunu raporla.
