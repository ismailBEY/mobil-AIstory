# PDD prompt yazım standardı

## Amaç

Bu standart, English Stories projesinde yapay zekâya verilen geliştirme görevlerinin aynı düzende yazılmasını sağlar. Her görev, gereksinimlerden ilgili kod ve doğrulama kaydına kadar izlenebilir olmalıdır. Şablon için [prompt şablonunu](prompts/_template.md) kullanın.

## Dosya ve dil kuralları

- Görevler `docs/prompts/` altında, modül gereksinimleri `docs/modules/` altında Markdown olarak tutulur.
- Dosya adlarında küçük Latin harfleri ve tire kullanılır. Var olan dosya adlarını bağlantıları güncellemeden değiştirmeyin.
- Açıklamalar Türkçe yazılır. Kod, paket, tablo, rol, rota ve API adları gerçek değerleriyle korunur.
- Her prompt tek bir görev veya ilişkili bir görev grubu içerir. Gereksinimleri belirsiz ifadelerle veya yalnızca bağlantı vererek geçiştirmeyin.
- Kelime kartları, Word Mastery ve cümle yapısı kategorileri ürün kapsamı dışındadır.

## Zorunlu başlıklar ve içerik

Tüm promptlar aşağıdaki başlıkları aynı sırada kullanır. Bir bölüm ilgili değilse nedenini yazın.

1. **Amaç ve kapsam** — Modülün kullanıcı ihtiyacını, hedefini ve kapsam dışı işleri belirtin.
2. **Referanslar ve bağlam** — Okunacak gereksinim, modül, mimari ve ilgili kod dosyalarını tam yollarıyla yazın.
3. **Veri modelleri ve ilişkiler** — Kullanılan alanları, türleri, tabloları ve ilişkileri açıklayın. Veritabanı değişikliği gerekiyorsa mevcut verinin korunmasını belirtin.
4. **Ekranlar ve kullanıcı akışları** — Rotaları, kullanıcı eylemlerini, gezinmeyi ve yükleniyor, boş, hata, başarı durumlarını tanımlayın.
5. **İş kuralları** — Alan sınırlarını, işlem sırasını ve beklenen sonuçları somutlaştırın.
6. **API ve veri iletişimi** — Yöntem, yol, istek ve yanıt alanları ile beklenen hata durumlarını belirtin. API kullanılmıyorsa nedenini yazın.
7. **Roller ve erişim** — Hangi rolün hangi işlemi yapabileceğini, kullanıcıya ait kayıtların kapsamını ve sunucu tarafındaki erişim beklentisini belirtin.
8. **Doğrulama ve hata davranışı** — Geçersiz girdilerde, bağlantı sorunlarında ve erişim reddinde kullanıcıya gösterilecek davranışı tanımlayın.
9. **Modüller arası ilişkiler** — Bağımlı modülleri ve değişikliğin etkilediği akışları belirtin.
10. **Mimari ve kodlama kuralları** — Projedeki Flutter, Riverpod, Dio, GoRouter ve Node.js düzeniyle ilgili beklentileri yazın. İlgisiz katmanlar eklemeyin.
11. **Test senaryoları** — Girdi, işlem ve beklenen sonucu içeren olumlu, olumsuz ve sınır durumlarını belirtin. Çalıştırılmayan kontrolleri açıkça kaydedin.
12. **Kabul ölçütleri** — Sonucun nasıl değerlendirileceğini gözlenebilir maddelerle tanımlayın.
13. **Uygulama talimatı** — Önce kaynakları inceleme, kapsam içinde geliştirme, inceleme, doğrulama ve belge güncelleme adımlarını verin.
14. **İzlenebilirlik kaydı** — Gereksinim, prompt, değişen dosyalar, doğrulama ve açık kalan işleri kaydetmek için [PDD geliştirme kaydını](11-pdd-execution-log.md) kullanın.

## Tutarlılık ve kayıt

## Yeniden üretim için ayrıntı düzeyi

- Her promptun uygulama ve kabul sözleşmesi bölümünde başlangıç durumu, eylem, istek, başarı ve hata sonucunu belirtin. İlgiliyse örnek JSON ve rota parametrelerini verin.
- Ekran karşılaştırmasında başlık, bileşen sırası, boşluk, boyut, renk, ikon ve geri dönüş davranışını ayrı değerlendirin. Referans görüntü yoksa görsel eşleşmeyi doğrulanmış saymayın.
- Oturum saklama, yükleme sırasında ikinci isteği önleme ve eski kayıtlardaki eksik alanlar için beklenen davranışı ilgili görevde yazın.

- Her ekran için açılış, yükleme, boş veri, hata, başarı ve geri dönüş durumlarını ayrı tanımlayın.
- API gerektiren eylemlerde istek öncesi, başarılı yanıt sonrası ve hata sonrası ekran durumunu belirtin.
- Oturumun uygulama kapatılıp açıldığında nasıl geri yükleneceğini ve çıkışta hangi yerel verinin silineceğini açıklayın.
- Yeniden üretim raporunda derleme, canlı API akışı ve yan yana ekran karşılaştırmasını ayrı sonuçlar olarak kaydedin. İncelenen kaynakları belirtin.

- Her ekranı yukarıdan aşağıya tarif edin. Başlık, alan sırası, varsayılanlar, simgeler, boşluklar, düğme metinleri ve gezinme hedeflerini belirtin.
- Her işlem için başlangıç durumunu, kullanıcı eylemini, istek ve yanıt alanlarını, başarı ve hata sonuçlarını yazın. Örnek kimlikler ve içerikler temsili olmalıdır.
- Veri alanlarında tür, zorunluluk, varsayılan değer ve ilişkileri belirtin. Veritabanı alanları ile mobil istek alanlarının adlandırmasını ayırın.
- Modül belgesi davranış sözleşmesini, görev promptu uygulama sırasını ve kabul ölçütlerini taşır. Bir prompt tek başına verildiğinde ilgili modül belgesi ve ortak sözleşmeler de sağlanmalıdır.
- Mevcut davranış ile hedeflenen değişikliği ayrı yazın. Görsel benzerliği ekran görüntüleriyle doğrulama ve gerçek sıfırdan üretim denemesi henüz yapılmadıysa bunu açıkça belirtin.

- İsimleri [API sözleşmesi](06-api-contracts.md), [veri modeli](03-database-design.md) ve [ekran envanteri](04-screen-inventory.md) ile karşılaştırın. Kodla uyuşmayan bilgileri açıkça belirtin.
- Var olan davranışla hedeflenen davranışı ayırın. Tamamlanmamış işleri tamamlandı olarak yazmayın.
- [İzlenebilirlik matrisi](07-pdd-traceability.md) prompt, kod ve doğrulama ilişkisini gösterir. Geliştirme kaydı, gerçekten verilen görevi ve sonucunu belirtir. Sonradan hazırlanan şablonları geçmişte verilmiş komutlar gibi sunmayın.
- Parola, API anahtarı ve ortam dosyası değerlerini promptlara veya kayıtlara eklemeyin.

## Son denemeden kabul kuralları

- Ekran referansında bileşenlerin hizasını, genişliğini, metnini, boşluklarını ve durumlarını belirt. Aynı cihazda karşılaştırma yap.
- Arama ve filtrelerde her değişimin listeye etkisini, birlikte filtrelemeyi ve sonuç bulunamadı durumunu tanımla.
- Kayıt, rol, yorum, bildirim ve ayar işlemlerinde başarı sonrası yeniden okuma ve hata sonrası korunacak durumu belirt.
- API alanlarının anlamını koru. Eski ve eksik veriyi örnekle. Çalıştırılan test ile planlanan testi ayrı kaydet.
- Yerel ve uzak ortam doğrulamalarını ayrı raporla. Eksik görsel veya cihaz doğrulamasını başarı olarak işaretleme.

## Bağımsız üretim

Her görevde [bağımsız üretim sözleşmesini](13-independent-reproduction.md) ve ilgili modülü sağla. Referanslar özgün uygulama kodunun okunmasını gerektirmemelidir. Kod konumları uygulama hedefi olarak belirtilebilir. Deneme raporunda kaynak erişimini, canlı ve örnek testleri, görsel karşılaştırma kapsamını ayrı kaydet.

## Kod standardı ve görev sınırları

Her görevde [kod standardını](15-coding-standards.md) ve [UI/UX kurallarını](10-ui-ux-guidelines.md) uygula. Sınıf, yöntem, dosya sorumluluğu, görünür durum, API alanları ve kabul senaryolarını göreve özgü yaz. Önerilen yöntem adlarını mevcut eşdeğerlerle ilişkilendir. Modülün sahip olduğu davranışı ve diğer modüllere bıraktığı işleri ayır.
