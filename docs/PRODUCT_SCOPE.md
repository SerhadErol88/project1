# KanBağı — üç katmanlı ürün haritası

## 01 • Bugünün ihtiyacı

- Kimlik/kurum doğrulaması, talep incelemesi, kan bileşeni ve tarih.
- Gönüllü: şehir, aynı kan grubu, mevcut müsaitlik, merkezce teyit edilmiş bağış aralığı, gönüllünün kanal tercihleri.
- Ön aday yanıtı, kurum tarafından yönlendirme; güvenli iletişim.
- Hedefli ve sınırlandırılmış bildirimler; yeniden bildirim baskılama ve idempotent outbox.
- Klinik uygunluğu platform karara bağlamaz.

## 02 • Yarının ihtiyacı

- Tekrarlayan transfüzyon ihtiyacı için düzenli plan ve hastane teyit süreci.
- Doğrulanmış bağış sonrasında uygunluk penceresi, gönüllünün bir süre liste dışında tutulması.
- Planın otomatik talep üretip göndermesi YASAK; önce kurum doğrulaması gerekir.
- Düzenli donör gönüllülük planı ile düzenli alıcı ihtiyacı ayrı tablolar/iş akışlarıdır.

## 03 • Geleceğin ağı

- Üniversite, şirket, belediye ve gönüllü toplulukları.
- Topluluk sayıları kimlik ve sağlık verisinden ayrı tutulur.
- Sosyal rozetler: katılım, uzun süreli gönüllülük, klinik olarak doğrulanmış bağış sayısı.
- Açık, anonimleştirilmiş etki raporları; kurum içi sağlık bilgilerinin paylaşılmaması.
- Afet koordinasyonu yalnızca yetkili kamu/sağlık kurumlarıyla iş birliği sonrasında.

## Uygulananlar / sınırlamalar

Sitede etkileşimli operasyon merkezi (`/uygulama/operasyon`), topluluk yönetimi (`/uygulama/topluluklar`), çok sekmeli yönetim merkezi (`/uygulama/yonetim`) çalışır. Mevcut demo kayıtları sadece localStorage'da kalır. **Gerçek veriler üretim veritabanına bağlanmamıştır.** Ayrı `db/` şeması, sunucu API ve doğrulama altyapısı, dış Postgres sağlayıcısı/uygun yasal süreç için hazırdır.