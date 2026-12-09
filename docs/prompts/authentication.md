# Authentication Prompt

Flutter/Dart/Riverpod uygulamasının mevcut auth akışına kayıt, giriş, token saklama, açılışta oturum doğrulama ve çıkış işlevlerini ekle. Backend'in `/api/auth/register`, `/api/auth/login`, `/api/auth/me` sözleşmesini kullan. Token için secure storage kullan; tüm isteklerde Bearer token ekle; 401'de oturumu temizle. Parola doğrulamasını istemcide yardımcı amaçla ve backend'de zorunlu olarak uygula. Kayıt/oturum hata, loading, başarı ve testi dokümante et. API veya gizli anahtarı uygulama içine gömme.
