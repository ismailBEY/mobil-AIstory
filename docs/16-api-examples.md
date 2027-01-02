# API örnekleri

Yollar /api köküne göre yazılmıştır. Yöntem ve erişim tablosu [API sözleşmesindedir](06-api-contracts.md). Aşağıdaki kimlikler ve metinler temsilidir. Yanıt örnekleri gerçek backend alan ve şekillerini kullanır; kısaltma açıkça belirtilir. Hikâye quiz'i beş soru içerir ve puanı sunucu hesaplar.

## Giriş ve profil

### POST /auth/register

İstek gövdesi

```json
{
  "username": "deniz",
  "email": "deniz@example.com",
  "password": "example123",
  "nativeLanguage": "Turkish"
}
```

 HTTP 201 yanıtı: `{"message":"User registered successfully","userId":7,"roles":["learner"]}`. Kayıt token üretmez; kullanıcı giriş ekranına yönlendirilir.

### POST /auth/login

İstek gövdesi

```json
{
  "username": "deniz",
  "password": "example123"
}
```

Başarılı yanıtın örnek alanları

```json
{
  "token": "<oturum>",
  "user": {
    "id": 7,
    "username": "deniz",
    "roles": [
      "learner"
    ]
  }
}
```

### GET /auth/me

Başarılı yanıtın örnek alanları

```json
{
  "id": 7,
  "username": "deniz",
  "roles": [
    "learner"
  ]
}
```

### GET /user/settings

Başarılı yanıtın örnek alanları

```json
{
  "preferred_level": "B1",
  "native_language": "Turkish",
  "theme": "dark",
  "notifications_enabled": 1
}
```

### PATCH /user/settings

İstek gövdesi

```json
{
  "preferredLevel": "B1",
  "nativeLanguage": "Turkish",
  "theme": "dark",
  "notificationsEnabled": true
}
```

Başarılı yanıt: `{"message":"Settings updated"}`. Sonraki açılışta ayarlar GET ile yeniden okunur.

### PATCH /user/profile

İstek gövdesi

```json
{
  "username": "deniz"
}
```

Başarılı yanıt: `{"message":"Profile updated"}`. Ardından `/auth/me` çağrısıyla oturumdaki kullanıcı görünümü yenilenir.

### PATCH /user/profile-picture

```json
{"avatar":"data:image/png;base64,<image-data>"}
```

Başarı yanıtı `{"message":"Profile picture updated"}` olur. Silmek için `DELETE /user/profile-picture` çağrılır; yanıt `{"message":"Profile picture deleted"}` biçimindedir.

## Hikâye ve öğrenme

### POST /stories/generate

İstek gövdesi

```json
{
  "level": "A1",
  "topic": "A lost cat",
  "sourceLanguage": "English",
  "targetLanguage": "Turkish"
}
```

Başarılı yanıtın örnek alanları

```json
{
  "id": 12,
  "source_text": "The cat ran.",
  "translated_text": "Kedi koştu.",
  "structured_content": {
    "title": "A lost cat",
    "info": {
      "summary": "A cat runs home.",
      "keyPoints": [
        "A cat is lost.",
        "A child helps.",
        "The cat returns home."
      ]
    }
  }
}
```

### GET /stories

Başarılı yanıtın örnek alanları

```json
[
  {
    "id": 12,
    "topic": "A lost cat",
    "level": "A1",
    "source_text": "The cat ran.",
    "is_shared": 0
  }
]
```

### GET /stories/12

Başarılı yanıtın örnek alanları

```json
{
  "id": 12,
  "topic": "A lost cat",
  "level": "A1",
  "source_text": "The cat ran.",
  "translated_text": "Kedi koştu.",
  "is_shared": 0
}
```

### PATCH /stories/12/share

İstek gövdesi

```json
{
  "isShared": true
}
```

Başarılı yanıt: `{"message":"Story shared","changes":1}`. Paylaşımı kapatınca `message` değeri `Story unshared` olur.

### GET /stories/12/questions

Başarılı yanıtın örnek alanları

```json
[
  {"id":31,"question":"Where did Mia find the cat?","language":"English","options":[{"id":41,"label":"Near the park"},{"id":42,"label":"At school"},{"id":43,"label":"In a shop"},{"id":44,"label":"At home"}]},
  {"id":32,"question":"Why did Mia give the cat a towel?","language":"English","options":[{"id":45,"label":"It was hungry"},{"id":46,"label":"It was cold and wet"},{"id":47,"label":"It was asleep"},{"id":48,"label":"It was noisy"}]},
  {"id":33,"question":"What did Mia see on the collar?","language":"English","options":[{"id":49,"label":"A blue ribbon"},{"id":50,"label":"A small bell"},{"id":51,"label":"A phone number"},{"id":52,"label":"A photo"}]},
  {"id":34,"question":"What did the man bring?","language":"English","options":[{"id":53,"label":"A red box"},{"id":54,"label":"A towel"},{"id":55,"label":"A bowl"},{"id":56,"label":"A blue bag"}]},
  {"id":35,"question":"What is the main idea?","language":"English","options":[{"id":57,"label":"Mia helped a lost cat find its owner"},{"id":58,"label":"Mia bought a cat"},{"id":59,"label":"A man lost a bag"},{"id":60,"label":"A cat went to school"}]}
]
```

### PUT /stories/12/progress

İstek gövdesi

```json
{
  "lastPosition": 120,
  "completed": false
}
```

Başarılı yanıt: `{"storyId":12,"lastPosition":120,"completed":false}`. GET çıktısında konum alanı `last_position` adını taşır.

### POST /stories/12/quiz-attempts

İstek gövdesi

```json
{
  "answers": [
    {"questionId":31,"optionId":41},
    {"questionId":32,"optionId":46},
    {"questionId":33,"optionId":51},
    {"questionId":34,"optionId":56},
    {"questionId":35,"optionId":57}
  ]
}
```

Başarılı yanıtın örnek alanları

```json
{
  "attemptId": 9,
  "score": 5,
  "total": 5,
  "percent": 100,
  "xpEarned": 20
}
```

### POST /user/bookmarks

İstek gövdesi

```json
{
  "storyId": 12
}
```

Başarılı yanıt: `{"storyId":12,"bookmarked":true}`. Aynı yer imini tekrar eklemek ikinci kayıt üretmez.

## Topluluk ve raporlama

### GET /stories/explore

Başarılı yanıtın örnek alanları

```json
[
  {
    "id": 12,
    "topic": "A lost cat",
    "level": "A1",
    "is_shared": 1
  }
]
```

### GET /stories/12/comments

Başarılı yanıtın örnek alanları

```json
[
  {
    "id": 31,
    "story_id": 12,
    "user_id": 7,
    "username": "deniz",
    "body": "Güzel",
    "created_at": "2026-12-31T10:00:00Z"
  }
]
```

### POST /stories/12/comments

İstek gövdesi

```json
{
  "body": "Güzel"
}
```

HTTP 201 yanıtında `id,story_id,user_id,body,created_at` bulunur. Örnek: `{"id":31,"story_id":12,"user_id":7,"body":"Güzel","created_at":"2026-12-31T10:00:00Z"}`.

### PATCH /comments/31/moderation

İstek gövdesi

```json
{
  "status": "hidden"
}
```

Başarılı yanıt: `{"id":31,"status":"hidden"}`. Yalnız `visible` ve `hidden` değerleri kabul edilir.

### GET /leaderboard

Başarılı yanıtın örnek alanları

```json
[
  {
    "username": "deniz",
    "rank": "Gezgin",
    "xp": 120
  }
]
```

### GET /user/notifications

Başarılı yanıtın örnek alanları

```json
[
  {
    "id": 2,
    "type": "story_generated",
    "payload_json": "{\"message\":\"Hikâyen hazır\"}",
    "read_at": null,
    "created_at": "2026-12-31T10:00:00Z"
  }
]
```

### PATCH /user/notifications/2/read

Başarılı yanıtın örnek alanları

```json
{
  "id": 2,
  "read": true
}
```

### GET /user/report

Başarılı yanıtın örnek alanları

```json
{
  "storiesThisWeek": 2,
  "quizzesThisWeek": 1,
  "xp": 120,
  "streak": 2,
  "level": 1,
  "tips": []
}
```

### GET /user/quiz-attempts

Başarılı yanıtın örnek alanları

```json
[
  {
    "topic": "A lost cat",
    "score": 4,
    "total_questions": 5,
    "completed_at": "2026-12-31T10:00:00Z"
  }
]
```

## Yönetim

### GET /admin/users?page=1&limit=50&search=deniz

Başarılı yanıtın örnek alanları

```json
{
  "page": 1,
  "limit": 50,
  "users": [
    {
      "id": 12,
      "username": "deniz",
      "roles": "learner"
    }
  ]
}
```

### PUT /admin/users/12/roles

İstek gövdesi

```json
{
  "roleCodes": [
    "learner",
    "editor"
  ]
}
```

Başarılı yanıtın örnek alanları

```json
{
  "userId": 12,
  "roles": [
    "learner",
    "editor"
  ]
}
```

## Diğer işlemler

GET /stories/:id/progress son konumu, DELETE /stories/:id silme sonucunu, PATCH /stories/:id konu güncellemesini, GET/DELETE /user/bookmarks yer imlerini, PATCH /user/change-password parola değişimini, GET /admin/roles rol ve izin kataloğunu sağlar. GET /health servis durumunu döndürür. Ayrıntılı görev davranışları ilgili prompttadır.

Başarı yanıtları: `POST /user/bookmarks` → `{"storyId":12,"bookmarked":true}`; `DELETE /user/bookmarks/12` → `{"storyId":12,"bookmarked":false,"changes":1}`; `PUT /stories/12/progress` → `{"storyId":12,"lastPosition":120,"completed":false}`; `PATCH /stories/12` → `{"id":12,"topic":"The lost cat"}`; `DELETE /stories/12` → `{"message":"Story deleted successfully","changes":1}`. `PATCH /user/settings` → `{"message":"Settings updated"}`.

## Hata ve eksik veri

400 alan doğrulamasında form açık kalır. 401 oturum gerektirir. 403 işlem izni olmadığını, 404 kaynağın bulunamadığını gösterir. 5xx ve bağlantı hatasında kullanıcıya yeniden deneme sunulur. Örnek hata gövdesi

```json
{"error":"Could not update"}
```

Yaygın örnekler: yetkisiz `401 {"error":"Token is not valid"}`, izin yok `403 {"error":"Forbidden","permission":"story:create"}`, bulunamadı `404 {"error":"Story not found"}`, model/üretim kullanılamıyor `503 {"error":"Hikâye üretimi başarısız. Seçili AI sağlayıcısının bağlantısını ve ayarlarını kontrol edin."}`. Bazı doğrulama hataları endpoint'e özgü İngilizce veya Türkçe mesaj döndürebilir; mobil arayüz bunları kullanıcıya anlaşılır Türkçe sunar.

Hata metni farklı veya gövde boş olabilir. İstemci durum koduna göre Türkçe mesaj gösterir. Zorunlu id yoksa ayrıntı eylemi açılmaz. is_shared ve notifications_enabled için 0/1 ve boolean değerlerini dönüştür. Tarih eksikse — göster. Başarısız yazmada taslak ve önceki görünüm korunur. Yanıt anahtarı soru okuma yanıtında bulunmaz.


## Tam üretim örneği

Aşağıdaki JSON, Ollama hizmetinin doğrulama için beklediği örnek içeriktir. Bu biçim modelin iç çıktısıdır. Soru okuma API'si kimlikli seçenekleri döndürür ve correctIndex alanını içermez. Metin ve sorular temsilidir. Kaynak ve hedef cümleler aynı sırada eşleşir. 12–15 çift, beş farklı soru, soru başına dört farklı seçenek, 0–3 arası correctIndex, özet ve üç bilgi maddesi beklenir.

```json
{
  "title": "The lost cat",
  "sentences": [
    {
      "source": "Mia found a cat near the park.",
      "target": "Mia parkın yakınında bir kedi buldu."
    },
    {
      "source": "The cat was cold and wet.",
      "target": "Kedi soğuk ve ıslaktı."
    },
    {
      "source": "She gave it a small towel.",
      "target": "Ona küçük bir havlu verdi."
    },
    {
      "source": "The cat drank some water.",
      "target": "Kedi biraz su içti."
    },
    {
      "source": "Mia looked for its owner.",
      "target": "Mia kedinin sahibini aradı."
    },
    {
      "source": "She saw a phone number on its collar.",
      "target": "Tasmasında bir telefon numarası gördü."
    },
    {
      "source": "She called the number.",
      "target": "Numarayı aradı."
    },
    {
      "source": "A man answered the phone.",
      "target": "Telefonu bir adam açtı."
    },
    {
      "source": "He came to the park with a blue bag.",
      "target": "Mavi bir çantayla parka geldi."
    },
    {
      "source": "The cat ran to him.",
      "target": "Kedi ona doğru koştu."
    },
    {
      "source": "He thanked Mia for her help.",
      "target": "Mia'ya yardımı için teşekkür etti."
    },
    {
      "source": "Mia smiled as they went home.",
      "target": "Onlar eve giderken Mia gülümsedi."
    }
  ],
  "quiz": [
    {
      "question": "Where did Mia find the cat?",
      "options": [
        "Near the park",
        "At school",
        "In a shop",
        "At home"
      ],
      "correctIndex": 0
    },
    {
      "question": "Why did Mia give the cat a towel?",
      "options": [
        "It was hungry",
        "It was cold and wet",
        "It was asleep",
        "It was noisy"
      ],
      "correctIndex": 1
    },
    {
      "question": "What was on the collar?",
      "options": [
        "A blue ribbon",
        "A small bell",
        "A phone number",
        "A photo"
      ],
      "correctIndex": 2
    },
    {
      "question": "What did the man bring?",
      "options": [
        "A red box",
        "A towel",
        "A bowl",
        "A blue bag"
      ],
      "correctIndex": 3
    },
    {
      "question": "What is the main idea?",
      "options": [
        "Mia helped a lost cat find its owner",
        "Mia bought a cat",
        "A man lost a bag",
        "A cat went to school"
      ],
      "correctIndex": 0
    }
  ],
  "info": {
    "summary": "Mia helps a lost cat return to its owner.",
    "keyPoints": [
      "Find a contact number on the collar.",
      "Call the owner for help.",
      "Notice how Mia helps the cat."
    ]
  }
}
```

Saklanan source_text, sentences içindeki source değerlerini; translated_text ise target değerlerini aynı sırada birleştirir. structured_content ayrıştırılabilir içerik taşır. Soru ve seçenek kimlikleri kayıt sırasında oluşturulur. İstemci quiz gönderirken sunucudan aldığı kimlikleri kullanır.


## Tamamlayıcı yanıt biçimleri

Bu örneklerde alanlar tüketici sözleşmesini göstermek için seçilmiştir. Gerçek kayıtların kimlikleri ve tarihleri değişir. Boş liste [] olarak işlenir. Başarı gövdesine ihtiyaç olmayan işlemler durum koduyla tamamlanır.

### GET /stories/12/progress

```json
{"last_position":120,"completed_at":null}
```

Kayıt yoksa okuyucu başlangıç konumunu 0 kabul eder. PUT gövdesindeki lastPosition ile GET yanıtındaki last_position model katmanında eşlenir.

### GET /user/bookmarks

```json
[{"id":12,"topic":"A lost cat","level":"A1","source_text":"The cat ran."}]
```

DELETE /user/bookmarks işleminde ilgili hikâye kimliğini görev sözleşmesindeki biçimle gönder. Başarıdan sonra listeyi yenile.

### PATCH /stories/12

```json
{"topic":"The lost cat"}
```

### GET /user/stats

```json
{"xp":120,"level":1,"streak":2}
```

### GET /admin/roles

```json
[{"code":"learner","name":"Learner","description":"Öğrenci","permissions":["story:create"]}]
```

Bu katalog örneği kısaltılmıştır. Seçim ekranı gelen tüm rolleri ve her rolün izinlerini gösterir.

### PATCH /user/change-password

```json
{"currentPassword":"example123","newPassword":"example456"}
```

Parola değişikliği kullanıcı geri bildirimiyle tamamlanır. Başarısızlıkta form açık kalır.

### GET /health

```json
{"status":"ok"}
```

### Hata durumları

```json
{"error":"Could not update"}
```

Alan doğrulaması, kaynak bulunamadı, izin yok ve servis hatası durumlarında ekranın davranışı ilgili görevde tanımlıdır. Yanıt gövdesi JSON değilse istemci durum koduna göre genel Türkçe mesaj gösterir.
