# Prompt: Proje Kurulumu ve Mimari

Bu prompt, English Stories Flutter mobil uygulaması içindir. Önce `docs/01-project-overview.md`, `02-technical-architecture.md`, `04-screen-inventory.md` ve `07-pdd-traceability.md` dosyalarını oku.

## Değişmez gereksinimler

- Android öncelikli Flutter/Dart uygulaması; Riverpod, Dio, GoRouter ve secure storage kullan.
- Feature-first mimari ve UI–domain–data ayrımı uygula.
- Var olan davranışları ve kullanıcı verisini migration olmadan silme.
- Kelime kartı/Word Mastery ve cümle yapısı/gramer kategorisi oluşturma.
- API çağrısına loading, error/retry, empty ve success state ekle.
- Yeni ekran/endpoint için gereksinim, API sözleşmesi, rol izni ve test senaryosunu güncelle.

## Çalışma biçimi

1. Önce ilgili gereksinimi ve mevcut dosyaları incele.
2. En küçük tam dikey dilimi uygula; API, model, state ve ekranı birlikte bağla.
3. İstenen dosyaları ve veri etkisini belirt; secrets veya `.env` içeriğini yazdırma.
4. `dart format`, `dart analyze`, ilgili test ve mümkünse Android debug build çalıştır.
5. Başarı/hata çıktısını raporla; çalıştırılmayan kontrolleri açıkça belirt.
