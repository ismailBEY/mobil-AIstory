# Testing Prompt

Önce kapsam, API sözleşmesi, rol izinleri ve ilgili modül prompt'unu oku. Flutter tarafında `dart analyze` ve widget/unit testi; backend tarafında geçici SQLite veritabanında auth, CRUD, owner filtresi ve 401/403 testleri yaz. Test verisini gerçek `stories.db` içine koyma. AI anahtarı olmadan story üretim testini mockla veya saf JSON/data işlevini doğrula. Test başarısızsa hata kaynağını gider ve aynı doğrulamayı tekrar çalıştır; atlanan platform/emülatör doğrulamasını raporla.
