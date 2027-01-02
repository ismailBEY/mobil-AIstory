# Ana sayfa görev promptu

## Amaç ve kapsam

Kullanıcıya kişisel özet ve özelliklere kısa yollar sun. Hikâye üretimi ve rapor hesaplaması bu ekranda başlamaz.

## Referanslar ve bağlam

Kesinlik, normatif kaynak önceliği ve doğrulama dili için docs/12-prompt-standard.md kurallarını uygula.

Ortak sözleşmeler için [API örnekleri](../16-api-examples.md), [ekran sözleşmeleri](../17-screen-contracts.md), [durum sözleşmeleri](../18-state-contracts.md) ve [üretim sırası](../19-production-sequence.md) belgelerini kullan. Göreve ait rota, veri ve durum ayrıntılarını bu belgedeki kapsamla sınırla.

Önce [gereksinim belgesi](../modules/dashboard.md), [kod standardı](../15-coding-standards.md), [UI/UX](../10-ui-ux-guidelines.md), [API](../06-api-contracts.md), [rota envanteri](../04-screen-inventory.md) ve [bağımsız üretim sözleşmesini](../13-independent-reproduction.md) oku.

01 kabuk ve 03 oturum gerekir. Hedefler 07, 12, 13 ve 09 tarafından sağlanır. Özgün uygulama kodunu üretim kaynağı olarak okuma.

## Veri modelleri ve ilişkiler

Oturumdaki User: username String, xp ve streak int, preferred_level String, roles List<String>. Eksik alanlar için sırasıyla Öğrenci, 0, 0, A1 kullanılır.

## Ekranlar ve kullanıcı akışları

### /dashboard

`ScreenFrame → ListView(padding: 20) → karşılama → açıklama → ilerleme kartı → kısa yollar`

English Stories başlığı. Merhaba, {username} 👋 ve Bugün kısa bir hikâyeyle İngilizce pratiği yap. metni.

### İlerleme kartı

`Card → Padding(20) → Row → ikon → 14 dp boşluk → Expanded(Column) → seviye`

34 dp ateş, #E5F0E8 kart, Öğrenme ilerlemen, {xp} XP · {streak} günlük seri, sağda kalın A1.

### Kısa yollar

`Card → ListTile → leading ikon → title/subtitle → chevron_right`

Kart aralığı 6 dp. Yeni hikâye üret, Kitaplığım, Topluluğu keşfet, Etkinlik raporu, Lider tablosu sırası.

## İş kuralları

Kullanıcı yoksa Öğrenci, XP ve seri yoksa 0, seviye yoksa A1 göster. learner/admin beş kartı, viewer/editor keşif ve lider tablosunu görür. Kart hedefleri sırasıyla /stories/generate, /library, /explore, /activity, /leaderboard. İlk üçü sekme, son ikisi ek sayfa açar.

## API ve veri iletişimi

Ana sayfa ayrı istek yapmaz. GET /api/auth/me veya giriş yanıtındaki user {"username":"deniz","xp":100,"streak":1,"preferred_level":"A1"} alanlarını kullanır. Oturum yüklenirken splash görünür.

## Roller ve erişim

Yetki kodları ve tam rol matrisi [kimlik doğrulama sözleşmesinde](../05-authentication-authorization.md) tanımlıdır. UI görünürlüğü backend authorization yerine geçmez. Her korumalı istek Bearer JWT, endpoint izni ve gerekiyorsa kullanıcı/kaynak sahipliğiyle doğrulanır.

### Bu göreve özel rol sınırı

learner/admin beş hızlı eylemi; viewer/editor Keşfet ve Lider tablosu eylemlerini görür. XP/seviye/seri oturum kullanıcısından gelir; dashboard için ayrı hesaplama veya endpoint ekleme.
## Doğrulama ve hata davranışı

Oturum yüklenirken splash gösterilir. Oturum hazır olduğunda kartları role göre oluştur. Kart dokunuşu hedef rotaya gider. Geri dönünce güncel oturum özeti gösterilir.


## Modüller arası ilişkiler

01 kabuk ve 03 oturum gerekir. Hedefler 07, 12, 13 ve 09 tarafından sağlanır.

## Mimari ve kodlama kuralları

| Dosya | Sınıf veya yöntem sözleşmesi | Sorumluluk |
|---|---|---|
| `lib/src/screens/learning_screens.dart` | `DashboardScreen.build(BuildContext context, WidgetRef ref) → Widget` | authControllerProvider kullanıcı durumunu izler. |
| `lib/src/screens/learning_screens.dart` | `_ActionCard({required icon, title, subtitle, onTap}) → Widget` | Başlık, açıklama, ikon ve dokunma davranışını tek kartta birleştirir. |

İmzalar yeni üretim için hedef sözleşmedir. Aynı sorumluluktaki yöntemleri ilgili sınıfta tut; ayrı bir global durum oluşturma. Widget geçici form durumunu, Riverpod ortak oturum durumunu yönetir. Asenkron işlem tamamlandığında widget hâlâ bağlıysa görünümü güncelle. Controller kaynaklarını dispose et.

## Test senaryoları

| Başlangıç | Eylem | Beklenen sonuç |
|---|---|---|
| learner deniz, 100 XP | Ana sayfayı aç | Beş kart ve 100 XP görünür. |
| viewer | Ana sayfayı aç | Keşif ve lider tablosu görünür. |
| Etkinlik raporu | Karta dokun, geri dön | /activity açılır, dönüşte ana sayfa görünür. |

### Uygulama ayrıntısı

Kısa yol ikonları sırasıyla auto_awesome, bookmarks, explore, analytics ve emoji_events olur. Kartın tamamı dokunulabilir. Özet yüklenirken oturum durumunu izle; dashboard kendi XP hesabını yapmaz. Oturum hatası 03 tarafından ele alınır.

### Durum ve gezinme sözleşmesi
DashboardScreen.build(BuildContext context,WidgetRef ref) → Widget, authControllerProvider izler. _buildQuickActionCard(String title,String subtitle,IconData icon,String route) → Widget yalnız kartı oluşturur. Ayrı dashboard isteği yapılmaz.
Oturum hazırken username, xp, streak, preferred_level alanları okunur. Eksik değerler Öğrenci, 0, 0, A1 olur. Kartın tüm yüzeyi dokunulabilir. Sekme hedeflerinde go, rapor ve lider tablosunda push kullan. Geri dönüşte oturum özeti yeniden çizilir.
Test örneği: viewer için keşif ve lider kartı görünür; üretim kartı bulunmaz. learner için rapor kartı /activity açar, geri dönüşte beş kart kalır.

### Durum sahibi ve veri örneği

DashboardScreen authControllerProvider izler. Ayrı dashboard provider oluşturma. Oturum değişince kartlar yeniden hesaplanır.

Oturum özeti örneği için kısaltılmış örnek yanıt

```json
{
  "username": "deniz",
  "xp": 100,
  "streak": 1,
  "preferred_level": "A1",
  "roles": [
    "learner"
  ]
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

Görev 06 için gereksinimi, değişen dosyaları, çalıştırılan testleri ve açık işleri docs/07-pdd-traceability.md ile docs/11-pdd-execution-log.md içinde ilişkilendir.
