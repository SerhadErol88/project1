# KanBağı — veri güvenliği ve yayına açma kapıları

## Güvenlik sınırı

Etkileşimli demo **yalnızca örnek/test verileriyle** çalışır; kullanıcılarının gerçek sağlık verisi girilmesi uygun değildir. Mevcut `localStorage` kayıtları cihazlar arasında senkronize olmaz. Prod API, veri tabanı ve yetkili kuruluş ayarları yapılandırılana kadar gerçek talep toplamaz; SMS/e-posta göndermez. Gerçek canlıya geçiş bir UI sürüm numarası değil, hukuki ve operasyonel yetkilendirme gerektirir.

## Veri modelinin güvenlik özellikleri

- Kişisel iletişim bilgisi ayrı `need_private_contacts` tablosundadır; public read endpointi bunu sorgulamaz.
- Sağlık verisi yetkisiz kullanıcılara gösterilemez; erişim denetimi backend'de uygulanır.
- Otomatik ön-eşleşme yalnızca doğrulanmış talepleri ve gönüllünün açık rızası/tercihlerini kullanır; klinik uygunluk kararı vermez.
- Son bağış tarihi bildiren gönüllü merkezce onaylı yeniden uygunluk tarihi olmadığı sürece adaylık havuzuna girmez.
- Bağış sayıları yalnızca `center_verified` kayıtlarından hesaplanır; kullanıcının bildirimi rozet kazanımı değildir.
- Hastane doğrulaması yoksa API 403 ile onayı reddeder.
- Operasyon işlemleri için denetim tablosu ve rate-limit tablosu vardır.

## Teknik kurulum

1. Ayrı KanBağı Vercel projesine Neon PostgreSQL entegre edilir; `DATABASE_URL` sunucu ortamına bağlanır. **Diğer projelerin veritabanını kullanma.**
2. Veritabanına `db/001_core.sql` migration uygulanır; yalnızca yetkili operatör erişebilir.
3. Sahip e-postası, güçlü scrypt parola hash'i ve HMAC oturum sırrı `KANBAGI_ADMIN_EMAIL`, `KANBAGI_ADMIN_PASSWORD_SCRYPT`, `KANBAGI_SESSION_SECRET` olarak Vercel'de gizli environment değişkenlerine konur.
4. Aşağıdaki komut ile şifre hash'i üretilir (kaynak koddan `passwordHash` işlevi kullanılabilir); yalnız sunucu sırrı olarak saklanır.
5. Uçtan uca kurum doğrulaması, KVKK aydınlatması, DPIA, sağlık verisi barındırma değerlendirmesi, kullanıcı rızası, saklama/silme/ihlal prosedürleri ve klinik kan merkezi testleri tamamlanmadan `KANBAGI_LIVE_ENABLED` `false` kalır.
6. Gönderim servislerinin gerçek anahtarları kurum yetkilendirmesi sonrasında eklenir; paylaşılan demo kodunda otomatik SMS/e-posta yoktur.

## Üretim API'leri

- `GET /api/health`: yapılandırma durumunu gizli bilgi ifşa etmeden gösterir.
- `GET /api/public/needs`: yalnız doğrulanmış, süresi geçmemiş ve anonimleştirilmiş çağrıları döndürür; demo modunda boş liste.
- `GET /api/public/communities`: doğrulanmış kuruluşları listeler; demo modunda boş liste.
- `POST /api/admin/login`: yönetici oturumu (same-origin, fail-closed ve DB rate limit).
- `GET /api/admin/session`, `POST /api/admin/logout`: oturum durumu ve kapatılması.
- `GET /api/admin/overview`, `GET/PATCH /api/admin/needs`: izin kontrollü operatör raporu ve aksiyonlar. Kurum onayı olmadan `verified` durumu API üzerinden açılamaz.

## Tamamlanması gereken dış bağımlılıklar

Kurum iş birlikleri ve KVKK düzeni; gerçek Neon veritabanı bağlantısı; dağıtım ortamında sırların tanımlanması; kullanıcı doğrulaması (e-posta/SMS OTP); doğrulanmış hasta sahipliği ve kurumsal idare; imzalı web push abonelikleri; SMS/e-posta sağlayıcıları; eşleşme ve teslim kuyruğu; yük testleri; yedekleme ve silme/retention politikaları; sunucu tıbbi uygunluk ve kötüye kullanım kuralları; bölgesel veri barındırma sözleşmeleri.

> Asla gerçek hasta verileriyle test etme.

## Otomatik test

GitHub Actions üzerinde TypeScript derlemesi, Vitest güvenlik testleri, npm audit, Chromium masaüstü/mobil kullanıcı akışları ve geçici PostgreSQL 16 servisinde `db/001_core.sql` migration + entegrasyon kontrolü çalışır. Üretim DB değişkenleri Actions içindeki test veritabanına bağlanmaz.

## PWA önbellek sınırı

Service worker sadece statik tasarım dosyalarını saklar; `/api/*` uçları ve `/yonetim` yönetim arayüzü asla CacheStorage içine alınmaz. Önceki cache sürümleri yeni worker etkinleştiğinde temizlenir.