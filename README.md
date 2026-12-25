# KanBağı • Gönüllü Kan Ağı (v0.2)

Bağımsız web sitesi + kurulabilir PWA + operasyon simülasyonu + çok sekmeli demo yönetim paneli + bağımsız sunucu API'leri ve PostgreSQL veri modeli. **Gayrimenkul uygulamasının repository, proje, veritabanı veya deploy'u ile hiçbir ilişkisi yoktur.**

## Çalıştırma

```bash
npm install
npm test
npm run build
npm run dev
npm run test:e2e # Chromium gerekli
npm run test:db  # yalnız izole PostgreSQL test veritabanı
```

## Uygulama

- `/` tanıtım sayfası
- `/uygulama` gönüllü kontrol ekranı
- `/uygulama/ihtiyaclar` filtrelenebilir ihtiyaçlar (sadece örnek veri)
- `/uygulama/talep-olustur` örnek talep akışı
- `/uygulama/profil` gönüllü bildirim tercihleri ve bağış sonrası bekleme
- `/uygulama/takvim` düzenli ihtiyaç
- `/uygulama/operasyon` üç katmanlı dayanışma merkezi
- `/uygulama/topluluklar` katılım, topluluk ve etkinlik taslakları
- `/uygulama/yonetim` moderasyon, gönüllü kapasitesi, kurum, audit ve rol mimarisi
- `/yonetim` sunucu oturumlu, fail-closed gerçek yönetici konsolu (bağımsız PostgreSQL + yönetici sırları varsa erişilebilir)
- `/uygulama/rozetler` doğrulanmış bağış koşuluyla rozetler

## API ve veritabanı

`api/` Vercel Serverless Functions (Node.js); `server/` ortak sunucu kodu; `db/001_core.sql` PostgreSQL migration ve indeksler. Kimlik doğrulamasının sunucuda uygulanması, cookie imzaları, denetim kaydı, anonimleştirilmiş açık endpointler ve bildirim önizlemesi hazırlanmıştır. `DATABASE_URL`, yönetici hash ve secrets eksikse API işlemleri güvenli biçimde **kapalı** kalır.

> **GÜVENLİK:** Bu sürüm gerçek hasta, telefon, kan grubu ve diğer sağlık verilerini toplamak için uygun değildir. Demo verileri yalnızca bu tarayıcıda saklanır ve başka kullanıcılara iletilmez. Gerçek SMS, e-posta ve uzaktan push henüz yoktur. Yetkili sağlık kurumları, KVKK süreçleri ve bağımsız veritabanı hazır olmadan canlı ihtiyaç sistemini açmayın.

Ayrıntılar: [`docs/SECURITY_AND_RELEASE.md`](docs/SECURITY_AND_RELEASE.md), [`docs/PRODUCT_SCOPE.md`](docs/PRODUCT_SCOPE.md), [`.env.example`](.env.example).