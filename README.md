# İş İlanları

İş ilanlarını listeleyen, aratan ve favorilere ekleten bir mobil uygulama. React Native (Expo) ve TypeScript ile yazıldı; veriyi [api](api) klasöründeki örnek sunucudan alır.

[Ekran kaydını izle](docs/ekran-kaydi.mp4) · [Karar kaydı](KARARLAR.md)

| İlanlar | Detay | Favoriler |
| --- | --- | --- |
| ![İlan listesi](docs/liste.png) | ![İlan detayı](docs/detay.png) | ![Favoriler](docs/favoriler.png) |

## Neler var?

- Aşağı kaydırdıkça yüklenen ve çekerek yenilenen ilan listesi
- Birlikte çalışan metin araması ve şehir filtresi
- İlan detayı; yayından kaldırılan ilan için açık bir uyarı
- Telefonda saklanan, bağlantı yokken de açılan favoriler
- **Ek:** Yayından kaldırılan favorilerin işaretlenmesi ve favori detaylarının çevrimdışı açılması

## Gerekenler

- Node.js 22.13+ veya 24 (Expo SDK 58 bunu gerektiriyor)
- Android emülatörü ([kurulum](https://docs.expo.dev/workflow/android-studio-emulator/)) ya da Expo Go yüklü bir telefon

## Kurulum ve çalıştırma

```bash
git clone https://github.com/Nisagwn/is-ilanlari.git
cd is-ilanlari
npm install
```

İki terminal gerekir. Birincisinde örnek API:

```bash
npm run api
```

İkincisinde uygulama (emülatör yoksa çıkan kodu telefondaki Expo Go ile okut):

```bash
npm run android
```

Expo Go emülatörde yüklü değilse Expo kendisi yükler.

### API adresi

Uygulama, Expo'yu çalıştıran bilgisayarın adresini kendisi bulur ve 3000 portuna bağlanır. Farklı bir adres gerekirse:

```bash
# macOS / Linux
EXPO_PUBLIC_API_URL=http://192.168.1.20:4000 npm start

# Windows PowerShell
$env:EXPO_PUBLIC_API_URL="http://192.168.1.20:4000"; npm start
```

Telefon bağlanamıyorsa bilgisayarla aynı Wi-Fi'da olduğundan ve güvenlik duvarının Node.js'e izin verdiğinden emin ol.

### Durumları denemek

```bash
node api/sunucu.js --hata=100   # her istek hata verir
node api/sunucu.js --hata=0     # hiç hata vermez

# Bir ilanı yayından kaldır (sunucu açıkken)
node -e "fetch('http://localhost:3000/api/jobs/12/close',{method:'POST'})"
```

## Testler

```bash
npm test            # otomatik testler
npm run typecheck   # TypeScript denetimi
```

Testler; geç gelen eski arama cevabını, arama ile şehrin birlikte gönderilmesini, "Tekrar dene"yi, favorilerin kalıcılığını ve yayından kaldırılan ilanları kapsar.

## Klasörler

```
api/              Örnek API (değiştirilmedi)
src/app/          Ekranlar ve gezinme (Expo Router)
src/api/          İstekler, tipler ve hata türleri
src/favorites/    Favorilerin durumu, saklanması ve güncellenmesi
src/components/   Ortak arayüz parçaları
src/hooks/        Veri ve arama hook'ları
src/utils/        Biçimlendirme ve hata mesajları
__tests__/        Testler
```

## Denendiği ortam

Android 14 emülatörü, Expo Go (SDK 58). iOS'ta ve gerçek telefonda denenmedi.

## Bilinen sınırlar

- Arama sunucuda yapılır ve yalnızca "ı/i" farkını yok sayar: "gelistirici" yazınca "Geliştirici" bulunmaz.
- Bağlantı geri gelince ekran kendiliğinden yenilenmez; "Tekrar dene" veya aşağı çekmek gerekir.
