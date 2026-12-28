# Karar kaydı

## Temel kararlar

### 1. Telefonda ilanın kimliğini değil, kendisini saklıyorum

- **Karar:** AsyncStorage'da tek bir kayıt var: `favorites:v1`. Her favori için ilanın bilgileri (`job`) ve en son öğrenilen yayın durumu (`isClosed`) duruyor. İlan listesi, arama sonuçları ve şehirler saklanmıyor. ([storage.ts](src/favorites/storage.ts))
- **Neden:** Favoriler bağlantı yokken de görünmeli. Yalnızca kimlik saklasaydım elimde "12, 47" gibi sayılar olurdu, kart çizemezdim. Liste ise her an değişebilir; eski listeyi göstermek kapanmış ilanları güncelmiş gibi sunardı.
- **Alternatif:** Yalnızca kimlikleri saklamak veya bütün API cevaplarını önbelleğe yazmak. SQLite de olurdu, ama tek ve küçük bir liste için fazla.
- **Bedeli:** Kayıtlı bilgi eskiyebilir, bu yüzden bağlantı varken güncellemek gerekiyor. Her değişiklikte listenin tamamı yeniden yazılıyor; yüzlerce favoride bu yapı yetersiz kalabilir.

### 2. Sunucu verisi React Query'de, favoriler Context'te

- **Karar:** API'den gelen her şeyi React Query yönetiyor. Favoriler tek bir `FavoritesProvider` içinde. Arama metni ve seçili şehir, liste ekranının kendi `useState`'i.
- **Neden:** Bu projedeki zor durumların çoğu sunucu verisiyle ilgili: sayfalama, iptal, yeniden deneme, yükleniyor/hata durumları. Uygulama genelinde paylaşılan tek yerel veri ise favoriler; onun için Context yetiyor.
- **Alternatif:** Redux Toolkit veya Zustand; ya da `useEffect` + `fetch` ile hepsini elle yazmak.
- **Bedeli:** Ek bir kütüphane ve öğrenilmesi gereken önbellek kuralları. Ayrıca bir favori değişince Context'i kullanan ekranlar yeniden çiziliyor; `JobCard` `memo` olduğu için yalnızca kalbi değişen kart güncelleniyor.

### 3. Ekranda yalnızca son yazılan aramanın sonucu var

- **Karar:** Üç önlem birlikte çalışıyor: yazma bittikten 400 ms sonra istek atılıyor; arama ve şehir sorgu anahtarının parçası; yazma sürerken eski sonuçların yerine "Aranıyor…" görünüyor. ([index.tsx](<src/app/(tabs)/index.tsx>), [useJobs.ts](src/hooks/useJobs.ts))
- **Neden:** API 1–2 harflik aramalara 2,5 saniyede, uzun aramalara 1 saniyeden kısa sürede cevap veriyor. Yani "mo" cevabı "mobil" cevabından sonra gelebiliyor. Anahtarlar farklı olduğu için geç gelen cevap ekrandakinin yerine geçemiyor; üstelik istek zaten iptal ediliyor. Bunu bir test de doğruluyor.
- **Alternatif:** Yalnızca gecikme (debounce) kullanmak; bu, yarışı azaltır ama yok etmez. Ya da yeni sonuç gelene kadar eskisini göstermek (`keepPreviousData`).
- **Bedeli:** Her aramada kısa bir yükleniyor ekranı görünüyor. Eski sonuçları tutmak daha akıcı dururdu, ama yanlış sonucu doğru sanmaya yol açardı.

### 4. Liste için FlatList; yenilemede yalnızca ilk sayfa

- **Karar:** `FlatList` + `memo` kart. Aşağı çekince yüklü sayfaları atıp yalnızca ilk sayfayı istiyorum.
- **Neden:** Veri 500 kısa karttan ibaret. Android 14 emülatöründe, üretim modunda 500 ilanın tamamı yüklüyken kaydırdığımda karelerin yaklaşık %10'u gecikmeli çizildi; ek kütüphane gerektirecek bir takılma görmedim. React Query varsayılan olarak yüklü bütün sayfaları sırayla tekrar ister: 25 sayfa yüklüyken 25 istek demek ve her 10 istekten biri hata verdiği için yenileme neredeyse hep başarısız olurdu.
- **Alternatif:** FlashList; yenilemede bütün sayfaları istemek.
- **Bedeli:** Yenileyen kullanıcı listenin başına dönüyor. Kart içeriği ağırlaşırsa (logo, görsel) FlashList'i yeniden değerlendirmek gerekir. Ölçüm emülatörde yapıldı, gerçek telefonda denenmedi.

### 5. Hatalar türüne göre ele alınıyor

- **Karar:** Bütün istekler [client.ts](src/api/client.ts)'ten geçiyor ve hatalar dört türe ayrılıyor: `network`, `closed`, `notFound`, `server`. Yalnızca sunucu hatası bir kez sessizce yeniden deneniyor. Gösterilecek içerik varsa hata tam ekranı kaplamıyor, üstte bir uyarı olarak çıkıyor.
- **Neden:** İsteklerin %10'u hata veriyor; tek bir yeniden deneme bunu yaklaşık %1'e indiriyor. 410'u veya kopuk bağlantıyı yeniden denemek kullanıcıyı boşuna bekletirdi.
- **Alternatif:** React Query'nin varsayılan üç denemesi; sunucu gerçekten bozukken hata mesajı çok geç gelirdi. Bağlantı için NetInfo; ama o "internet var mı"yı söyler, "API'ye ulaşılıyor mu"yu değil. İsteğin sonucu ikisini de kapsıyor.
- **Bedeli:** Bağlantı gelince ekran kendiliğinden yenilenmiyor, kullanıcı "Tekrar dene"ye dokunuyor. Sunucu hiç cevap vermezse mesaj 6 saniyelik zaman aşımından sonra çıkıyor.

## Düşünme sorusu: Zeynep'in favorisi

**1. Zeynep ne görmeli, neden?**

- **İnternet yokken:** İlan favorilerinde duruyor, üstte "Bağlantı yok. Telefonuna kaydedilen bilgileri görüyorsun." yazıyor. Telefon ilanın kapandığını bilemez; bildiğimizden fazlasını söylemek yerine bilginin kayıttan geldiğini belirtiyoruz.
- **İnternet varken:** İlan yine listede, ama "Yayından kaldırıldı" etiketiyle. Açarsa kaydettiği bilgileri ve aynı uyarıyı görüyor. İlanı sessizce silmek Zeynep'e "yanlışlıkla mı sildim?" diye düşündürürdü. Listeden ne zaman çıkaracağına kendisi karar veriyor.
- Sonra yeniden internetsiz açarsa etiket kalıyor, çünkü artık öğrenilmiş bir bilgi.

**2. Telefonda ne saklanmalı?**

İlanın kendisi (başlık, şirket, şehir, çalışma şekli, maaş, tarih; alındıysa açıklama ve nitelikler) ve `isClosed`. İlk kısım internetsiz görünüm için, ikincisi öğrenilen durumu hatırlamak için. Bu davranışı kodladım; aşağıdaki ek özelliklerde.

## Ek özellikler

### Ek 1. Kapanan favorilerin işaretlenmesi

- **Ne yaptım:** Favoriler ekranı açılınca veya aşağı çekilince her favorinin güncel hâli isteniyor. 410 gelirse `isClosed` işaretleniyor; bağlantı veya sunucu hatasında kayda dokunulmuyor. ([useRefreshFavorites.ts](src/favorites/useRefreshFavorites.ts))
- **Neden ve kazancı:** Kullanıcı kapanmış bir ilana güvenip vakit kaybetmiyor, kaydı da habersiz yok olmuyor.
- **Bedeli:** Favori başına bir istek. API'de toplu sorgu yok; olsaydı tek istek yeterdi.

### Ek 2. Favori detayının çevrimdışı açılması

- **Ne yaptım:** Ek 1'deki istek zaten detayı getirdiği için onu favori kaydına da yazıyorum. Detay ekranı cevap gelmezse bu kaydı gösteriyor.
- **Neden ve kazancı:** Yeni kütüphane veya ikinci bir kayıt gerekmeden, bağlantısız kullanıcı ilanın tamamını okuyabiliyor.
- **Bedeli:** Listeden eklenip hiç güncellenmeden bağlantısı kesilen favoride açıklama bulunmuyor; ekran bunu açıkça yazıyor.

## Belgede belirtilmeyen durumlar

- **Para birimi:** API yalnızca sayı veriyor. Şehirlerin hepsi Türkiye'de olduğu için ₺ varsaydım.
- **API adresi:** Expo'yu çalıştıran bilgisayarın adresi otomatik bulunuyor; emülatör ve telefon için kod değiştirmek gerekmiyor. İstenirse `EXPO_PUBLIC_API_URL` ile değiştirilebiliyor.
- **Bilerek yapmadıklarım:** Koyu tema, başvuru düğmesi ve çevrimdışı ilan listesi yok. İstenmiyordu; zamanı temel davranışların doğruluğuna ayırdım.
