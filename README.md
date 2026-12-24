# KanBağı — Gönüllü Kan Ağı

Bağımsız kan gönüllülüğü platformunun çalışan **web + yüklenebilir PWA** ürün demosu. Gayrimenkul projesiyle kod, altyapı veya veritabanı paylaşımı **yoktur**.

## Kurulum

```bash
npm install
npm run dev
npm test
npm run build
```

## Özellikler

- Tanıtım sitesi, mobil uyumlu uygulama ve çevrimdışı açılabilen PWA
- Gönüllü profili, kan grubu ve şehir bazlı ön eşleşme, bildirim tercihleri
- Hastane/kan bileşeni/öncelik bilgileriyle demo talep oluşturma
- Doğrulama kuyruğu, statü akışı ve test yönetim paneli
- Son bağış bildirimi, merkez tarafından belirtilen tarih yoksa otomatik eşleşmeden çıkarma
- Düzenli ihtiyaç takvimi, gönüllü geri dönüşleri ve uygulama içi bildirimler
- Bağış doğrulama gerektiren rozetler, sosyal paylaşım
- Örnek veriler, demo reseti, güvenlik uyarıları

## Kritik güvenlik notu

**Bu bir canlı kan temini servisi değildir.** Gerçek hasta, telefon, kan grubu veya diğer hassas bilgileri GİRMEYİN. Formlar sadece tarayıcının `localStorage` alanında saklanır ve sunucuya gönderilmez. Gerçek SMS/e-posta/uzaktan push gönderilmez. Yönetici onayı yalnızca simülasyondur; gerçek kimlik veya hastane doğrulaması değildir.

Canlı sistem için KVKK uyumlu güvenli backend, kimlik ve kurum doğrulaması, erişim yetkileri, denetim kayıtları, gönderim izinleri, yetkili kan merkezi entegrasyonu ve klinik uygunluk değerlendirmesi gerekir.

## Teknoloji

Vite, React 19, TypeScript, React Router, Lucide, Vitest, manifest + service worker.

## Dağıtım

Vercel üzerinde bağımsız `kan-bagi-gonullu-agi` projesi. Şu anda üretim bağlantısı dosya tabanlı dağıtımdır; GitHub ile otomatik deploy bağlantısı ayrıca kurulmalıdır.
