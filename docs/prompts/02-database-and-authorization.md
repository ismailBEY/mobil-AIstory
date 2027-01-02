# Veri temeli görev promptu

## Amaç ve kapsam

İlişkisel veri şemasını ve tekrar çalıştırılabilir başlangıç işlemlerini oluştur. Mobil ekran ekleme.

## Referanslar ve bağlam

Kesinlik, normatif kaynak önceliği ve doğrulama dili için docs/12-prompt-standard.md kurallarını uygula.

Ortak sözleşmeler için [API örnekleri](../16-api-examples.md), [ekran sözleşmeleri](../17-screen-contracts.md), [durum sözleşmeleri](../18-state-contracts.md) ve [üretim sırası](../19-production-sequence.md) belgelerini kullan. Göreve ait rota, veri ve durum ayrıntılarını bu belgedeki kapsamla sınırla.

Önce [gereksinim belgesi](../03-database-design.md), [kod standardı](../15-coding-standards.md), [UI/UX](../10-ui-ux-guidelines.md), [API](../06-api-contracts.md), [rota envanteri](../04-screen-inventory.md) ve [bağımsız üretim sözleşmesini](../13-independent-reproduction.md) oku.

01 başlangıcından sonra, 03 ve diğer API görevlerinden önce çalışır. Özgün uygulama kodunu üretim kaynağı olarak okuma.

## Veri modelleri ve ilişkiler

users → stories 1:N; users ↔ roles ve roles ↔ permissions N:N. user_settings kullanıcı başına 1:1. comprehension_questions → question_options 1:N. quiz_attempts → quiz_answers 1:N. reading_progress ve bookmarks kullanıcı/hikâye çifti başına tek satırdır. Tam alan listesi docs/03-database-design.md içindedir.

Veritabanı seçimi ortam değişkeniyle yapılır: açıkça `DB_DRIVER=postgres` ise Postgres; `DB_DRIVER` belirtilmemiş ve `DATABASE_URL` varsa Postgres; diğer yerel durumda SQLite kullanılır. `DB_DRIVER=postgres` olduğunda `DATABASE_URL` zorunludur ve yalnız backend ortamında kullanılır. Flutter istemcisine DB bağlantısı veya servis anahtarı verilmez. Postgres migration'ları `supabase/migrations/` altında; doğrulama sorguları `supabase/verification/` altında tutulur. Her iki sürücü de aynı iş kurallarını ve foreign key davranışını sağlamalıdır.

## Ekranlar ve kullanıcı akışları

### Veri görevi

`Ekran eklenmez`

Başlangıç sonucu sunucu günlüğünde görülür.

## İş kuralları

docs/03-database-design.md içindeki 18 uygulama tablosunu, schema_migrations tablosunu ve üç legacy tabloyu tam kolon/constraint tanımlarıyla kur; toplam 22 tablo olmalıdır. `legacy_payload` veya eksik kolonlu JSON ikamesi kullanma. `user_roles`, `role_permissions` ve `bookmarks` için belgelenmiş composite primary key'leri aynen kullan; gereksiz `id` ekleme. `reading_progress(user_id,story_id)` unique olur. Dört rol, 21 izin ve 42 rol-izin bağlantısını `03-database-design.md`'deki tam seed matrisiyle idempotent oluştur. Eski veri geçişinde önce/sonra satır sayısını kaydet; legacy tabloları koru ve kullanıcı, hikâye, çeviri, paylaşım, ayar ve rol backfill kurallarını uygula.

## API ve veri iletişimi

Bu görev yeni mobil API açmaz. GET /api/health → {"status":"ok"} yalnız hazır başlangıç sonrası doğrulanır. Veri ilişkileri ve alanlar 03-database-design.md içindedir.

## Roller ve erişim

Yetki kodları ve tam rol matrisi [kimlik doğrulama sözleşmesinde](../05-authentication-authorization.md) tanımlıdır. UI görünürlüğü backend authorization yerine geçmez. Her korumalı istek Bearer JWT, endpoint izni ve gerekiyorsa kullanıcı/kaynak sahipliğiyle doğrulanır.

### Bu göreve özel rol sınırı

Dört rolü ve izinleri docs/03-database-design.md içindeki tam katalog/matrisle eşleşecek şekilde idempotent seed et; 05-authentication-authorization.md aynı kataloğu özetler. Özgün `server/db.js` kodunu kaynak kabul etme. Rol atamalarında birleşik tekilliği koru; kullanılmayan izinleri çalışan özellik gibi sunma.
## Doğrulama ve hata davranışı

Başlatma bekliyor → şema hazır → servis hazır. Geçiş hata verirse hazır durumu yayınlanmaz. Tekrar çalıştırmada aynı başlangıç kayıtları korunur.


## Modüller arası ilişkiler

01 başlangıcından sonra, 03 ve diğer API görevlerinden önce çalışır.

## Mimari ve kodlama kuralları

| Dosya | Sınıf veya yöntem sözleşmesi | Sorumluluk |
|---|---|---|
| `server/db.js` | `initializeDatabase() → Promise<void>` | Şema, migration ve başlangıç kayıtlarını sırayla hazırlar. |
| `server/db.js` | `ensureColumn(table, column, definition) → Promise<void>` | Eksik sütunu mevcut kayıtları koruyarak ekler. |
| `server/db.js` | `run(sql, params), get(sql, params), all(sql, params) → Promise` | Veri işlemlerinin sonuçlarını çağırana döndürür. |
| `server/postgresDb.js` | Ortak `run/get/all` veri erişim arayüzü | `DB_DRIVER=postgres` iken SQL parametrelerini Postgres'e uyarlar; `DATABASE_URL` yalnız backend ortamında bulunur. |
| `supabase/migrations/*.sql` | Sürümlü Postgres migration'ları | Şema değişikliğinde SQLite kurulumunu ve Postgres migration'ını birlikte günceller; var olan canlı tabloyu silip baştan oluşturmaz. |

İmzalar yeni üretim için hedef sözleşmedir. Aynı sorumluluktaki yöntemleri ilgili sınıfta tut; ayrı bir global durum oluşturma. Widget geçici form durumunu, Riverpod ortak oturum durumunu yönetir. Asenkron işlem tamamlandığında widget hâlâ bağlıysa görünümü güncelle. Controller kaynaklarını dispose et.

## Test senaryoları

| Başlangıç | Eylem | Beklenen sonuç |
|---|---|---|
| Boş geçici DB | Başlat | Şema ve dört rol oluşur. |
| Aynı DB | İkinci kez başlat | Rol sayısı değişmez. |
| Eski örnek DB | Geçişi çalıştır | Kullanıcı ve hikâye sayıları korunur. |
| Aynı kullanıcı ve hikâye | Konumu iki kez kaydet | Tek ilerleme satırı kalır. |
| Boş veritabanı | Migration ve seed çalıştır | 22 tablo, 4 rol, 21 izin, 42 bağlantı ve tüm 22 tabloda RLS (Postgres) doğrulanır. |
| Eski veritabanı | Geçişi iki kez çalıştır | Kullanıcı/hikâye/ilişki satırları korunur; backfill ve seed çoğalmaz. |

### Uygulama ayrıntısı

schema_migrations sürüm, ad ve tarih tutar. run lastID ve changes, get tek satır veya undefined, all dizi döndürür. Testte ayrı DB_PATH kullan. Mevcut veriyi silme.

### Başlangıç sözleşmesi
initializeDatabase() Promise<void> tamamlanmadan HTTP dinleme başlamaz. run(sql, params) Promise<{lastID:number,changes:number}>, get(sql, params) Promise<Row|undefined>, all(sql, params) Promise<Row[]> döndürür. Başarısız işlem çağırana hata iletir.
Boş DB → şema → indeksler → rol ve izin başlangıç kayıtları → migration kaydı sırasını tanımla. İkinci açılışta aynı kayıtlar korunur. reading_progress ve bookmarks için user_id,story_id çifti tekildir.
Geçici DB testinde iki açılış sonrası rol sayısı 4 kalır. Aynı kullanıcı ve hikâye için iki ilerleme kaydı tek satır üretir. Başlangıç hatasında health hazır yanıtı verilmez.

### Durum sahibi ve veri örneği

Database hazır durumu initializeDatabase sonucuna bağlıdır. Başlatma hatası servis başlangıcına iletilir.

GET /api/health için kısaltılmış örnek yanıt

```json
{
  "status": "ok"
}
```

Eksik veya null alanları veri modelindeki varsayılanlarla ele al. Zorunlu kimlik veya sonuç yoksa işlemi başlatma.

## Kabul ölçütleri

Yukarıdaki senaryoların görünür sonucu ve istek sayısı doğrulanır. Başarılı, başarısız ve çalıştırılmamış kontroller ayrı kaydedilir. Örnek API testi canlı servis doğrulaması sayılmaz.

## Uygulama talimatı

1. Bağımlılıkları ve ilgili modülü oku.
2. Dosya sorumluluklarını ve yöntem imzalarını uygula.
3. Ekran ağacını, durumları ve veri bağlantılarını kur.
4. Test senaryolarını çalıştır, sonuçları kaydet.
5. Kapsam dışı özelliği ekleme. İzlenebilirlik kaydını güncelle.

## İzlenebilirlik kaydı

Görev 02 için gereksinimi, değişen dosyaları, çalıştırılan testleri ve açık işleri docs/07-pdd-traceability.md ile docs/11-pdd-execution-log.md içinde ilişkilendir.
