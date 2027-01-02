# Durum sözleşmeleri

Bu belge yeni üretimin durum sahiplerini tanımlar. Ortak oturum Riverpod ile, geçici ekran taslakları widget yaşam süresiyle yönetilir. API alanları [API sözleşmesinde](06-api-contracts.md), örnekler [API örneklerindedir](16-api-examples.md). Görünür durumlar [ekran sözleşmesindedir](17-screen-contracts.md).

## Ortak oturum

authControllerProvider, AuthState değerini yayınlar. AuthState.status loading, signedOut veya signedIn olur. user alanı SessionUser? türündedir. SessionUser id:int, username:String ve roles:List<String> alanlarını taşır. Başlangıç loading ve user=null olur. restoreSession tamamlandığında geçerli kullanıcı varsa signedIn, yoksa signedOut yayınlanır. Giriş başarısında kullanıcı yayınlanır, çıkışta kullanıcı temizlenir. Rota yönlendiricisi loading sırasında bekleme görünümü, signedOut sırasında giriş, signedIn sırasında istenen uygun rotayı açar. Profil kaydı sonrası reloadSession güncel kullanıcıyı yayınlar. Aynı oturum için ikinci bir global kullanıcı kopyası oluşturma.

## Ortak asenkron görünüm

Her ekranın yükleme durumu idle → loading → data, empty veya error olur. Yenilemede önceki veri varsa listeyi koru ve yenileme göstergesi kullan. İlk yüklemede veri yoksa LoadingPanel göster. Hata durumunda tekrar deneme aynı parametreleri kullanır. Eylem sürerken ilgili düğme pasif kalır. Widget kapandığında geç yanıt gezinme veya görünüm güncellemesi başlatmaz. Controller ve dinleyiciler ekran kapanırken kapatılır.

## Ekran sahipleri

| Sahip | Alanlar ve ilk değer | Olay ve geçiş |
|---|---|---|
| LoginScreen (initiallyRegistering ile kayıt modu) | form taslağı boş, submitting=false, error=null | Geçersiz formda istek yok. Gönderim true olur. Başarıda oturum akışına geç, hatada taslağı koru. finally ile submitting=false. |
| DashboardScreen | oturum user snapshot'ı | `authControllerProvider` değişince username/xp/streak/preferred_level yeniden çizilir. Ayrı dashboard isteği yoktur; eksik alanlar Öğrenci/0/0/A1 olur. |
| StoryGeneratorScreen | level=A1, topic='', sourceLanguage=English, targetLanguage=Turkish | Alan değişimi yereldir. Geçerli gönderim taslağı StoryGeneratingScreen ekranına aktarır. |
| StoryGeneratingScreen | requestStarted=false, error=null | Ekran açılışında bir POST başlat. Başarıda hikâye id ile okuyucuya geç. Hata aynı taslağı korur. Tekrar dene yeni bir istek başlatır. |
| StoryReaderScreen | story=null, position=0, completed=false, bookmarkPending=false | Hikâye ve konumu ayrı yükle. Konum hatasında 0 kullan. Yerleşim bitince konumu sınırla. Konum kaydetme ve yer imi işlemlerinde başarı sonrası görünümü güncelle. Quiz öncesinde tamamlanma kaydını bekle. |
| StoryQuizScreen | questions=[], answers:Map<int,int>={}, submitting=false | Seçim soru id → seçenek id olarak değişir. Tüm sorular yanıtlanınca bir POST gönder. Hata seçimleri korur. Başarıda QuizResult ile sonuç ekranını aç. |
| QuizResultScreen | result:QuizResult? | Sonuç varsa göster. Doğrudan açılışta sonuç yoksa quiz veya ana sayfa bağlantısı sun. Tekrar dene seçimleri sıfırlar. |
| LibraryScreen ve LibrarySearchScreen | stories=[], query='', level=Tümü | Listeyi yükle. Arama trim ve harf duyarsız konu eşleşmesiyle, seviye ile birlikte yerelde uygulanır. Kaynak boş ve filtre sonucu boş ayrıdır. |
| StoryDetailScreen | story=null, actionPending=false | Kimlikle yükle. Paylaşım ve silme başarıdan sonra görünümü değiştirir. Silme onayından vazgeçme istek oluşturmaz. |
| ExploreScreen ve LeaderboardScreen | items=[], loading=true, error=null | Açılış ve yenilemede ilgili listeyi yükle. Paylaşım sonrası yeniden açılış güncel listeyi getirir. |
| CommunityStoryScreen | story=null, comments=[], draft='', submitting=false | Hikâye ve yorumları yükle. Yorum başarısında taslağı temizleyip yorumları yenile. Hatada taslağı koru. Moderasyonda başarı sonrası ilgili listeyi yenile. |
| ProfileScreen | user=oturum kullanıcısı, stats=null | Oturum değişimini izle. İstatistiği ayrı yükle. Profil düzenleme sonrası oturumu yenile. |
| EditProfileScreen | username=mevcut ad, submitting=false | Boş ad gönderilmez. Başarıda oturumu yenile ve profile dön. Hatada taslak kalır. |
| SettingsScreen | settings=null, draft=null, submitting=false | GET ile taslağı doldur. Değişiklik yalnız taslağı etkiler. PATCH başarısında güncel değerleri yükle. Hatada taslağı koru. |
| NotificationsScreen | items=[], pendingId:int?=null | Listeyi yükle. Okunmamış satırda PATCH başlat. Başarıda satırı güncelle. Hatada önceki okuma durumu kalır. |
| ActivityReportScreen | report=null, attempts=[], loading=true | Rapor ve test geçmişi için iki GET'i birlikte bekle. İkisinden biri başarısızsa yükleme hata durumuna geç ve her iki veriyi yeniden dene; eski data varsa yenileme hatasında onu koru. |
| AdminUsersScreen | users=[], page=1, search='' | Arama ilk sayfaya döner. Sonraki sayfa mevcut aramayı kullanır. Eski arama yanıtı yeni sonucu değiştirmez. |
| AdminUserRolesScreen | target=null, catalog=[], selected:Set<String>={}, submitting=false | Hedef ve katalog yüklenince seçimleri doldur. Kaydetme başarısında listeye dön. Hatada seçimleri koru. |

## Tür ve yaşam süresi

Story id:int, topic:String, level:String, sourceText:String, translatedText:String, isShared:bool ve structuredContent:Map<String,dynamic>? alanlarını taşır. Question id:int, question:String, options:List<QuestionOption> alanlarını taşır. QuestionOption id:int ve label:String içerir. QuizResult attemptId, score, total, percent ve xpEarned:int alanlarını taşır. JSON alan dönüştürmeleri model katmanında yapılır. Zorunlu kimlik yoksa ilgili eylem açılmaz. Kimlik parametresiyle açılan ekran geçici yönlendirme verisine bağımlı olmadan yüklenir. Quiz sonucu yönlendirme verisi yoksa sonuç uydurulmaz.

## Bildirim oluşturma olayı

Görev 08 hedef sözleşmesinde başarılı hikâye ve test kayıtları bildirim tercihine göre ilgili kullanıcıya olay oluşturur. Okundu eylemi bildirim üretmez. Aynı kayıt için tekrar ikinci bildirim oluşturmaz. Bildirim yazma hatası tamamlanmış hikâye veya test sonucunu değiştirmez.
