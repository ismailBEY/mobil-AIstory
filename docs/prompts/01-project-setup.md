# Proje kurulumu görev promptu

## Amaç ve kapsam

Temel ürün akışını ve proje düzenini koru. Hikâye üretimi, okuma, test, kitaplık, topluluk ve profil kapsam içindedir. Kelime kartları ve cümle yapısı kategorileri kapsam dışıdır.

## Referanslar ve bağlam

docs/01-project-overview.md, docs/02-technical-architecture.md, docs/04-screen-inventory.md, docs/09-functional-requirements.md

## Veri modelleri ve ilişkiler

Kullanıcı, hikâye, test ve ilerleme modelleri docs/03-database-design.md içinde tanımlıdır. Kullanıcı ile hikâye arasında bire çok ilişki vardır.

## Ekranlar ve kullanıcı akışları

Girişten sonra /dashboard açılır. Alt menüden üretim, kitaplık, keşif ve profile gidilir. Liste ekranları yükleniyor, boş ve hata durumlarını gösterir.

## İş kuralları

Öğrenci kişisel akışları kullanır. İzleyici açık içerikleri görür. Ekranlar oturumun rol bilgisine göre düzenlenir.

## API ve veri iletişimi

API kökü API_BASE_URL ile belirlenir. /api/health servis durumunu döndürür. Diğer uçların sözleşmesi docs/06-api-contracts.md içindedir.

## Roller ve erişim

admin, editor, learner ve viewer rolleri kullanılır. Her işlem ilgili sunucu iznine bağlıdır.

## Doğrulama ve hata davranışı

Geçersiz oturum giriş ekranına döner. Bağlantı hatasında yeniden deneme sunulur.

## Modüller arası ilişkiler

Kimlik doğrulama, hikâye öğrenme, profil ve yönetim modülleri ortak yönlendirmeyi kullanır.

## Mimari ve kodlama kuralları

Flutter kodunu lib/src altında, sunucu kodunu server altında tut. Riverpod durum yönetimi, Dio iletişim ve GoRouter gezinme için kullanılır.

## Test senaryoları

Oturumsuz açılış → giriş. Öğrenci oturumu → kişisel menü. İzleyici oturumu → yalnızca izinli hedefler.

## Kabul ölçütleri

Kapsam dışı ekranlar bulunmaz. Mobil gezinme ve API yapılandırması mevcut sözleşmeyle eşleşir.

## Uygulama talimatı

İlgili kaynakları incele, görevi mevcut yapı içinde uygula, değişiklikleri gözden geçir ve ilgili doğrulamaları çalıştır. Sonuçları belgelere yansıt.

## İzlenebilirlik kaydı

Gereksinim, görev dosyası, değişen kod ve gerçekleşen doğrulamaları docs/07-pdd-traceability.md ve docs/11-pdd-execution-log.md ile ilişkilendir. Bekleyen işleri belirt.
