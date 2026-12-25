# KIYAMET · Yaşayan Dünya
## Son Mahalle · 0.3.0

Marketten erzak, eczaneden serum ve büfeden telsiz pili al. Vericiyi çalıştır, 15 saniye dayan ve tahliyeyi başlat. Sol kolla hareket et. Koşmak ve silah sesi sürüyü çeker. Kollarını kaldıran zombiye vurmak saldırısını keser. Yeşil çizgi dayanıklılığı gösterir. Dairesel ok şarjör değiştirir.

Çanta oyunu durdurur. Yol tarifi menüsünden acil servisi, polis noktasını veya çadır kenti işaretle. Çantada yakın dövüş ve ateşli silah için ayrı seçim yapabilirsin. Yerel kayıt ölüm ve tahliye sonunda silinir. 0.2 kayıtları ayrı kalır. Tarayıcı depolamayı kapatırsa kaydetme devre dışı kalabilir.

### Sürüm geçmişi ve teknik kararlar

- Aşama 1 dalı asama-1. Hareket ve dokunmatik kontrol temeli.
- Aşama 2, ae4c413. Hayatta kalma, binalar ve tahliye. OPPO A54 4G cihazında kullanıcının bildirdiği 66 saniyelik ortalama 47,8 FPS.
- Aşama 3. PixiJS 8 ve mevcut giriş sistemi korundu. 49 blok, 5 girilebilir bina, 48 başlangıç zombisi, 6 silah. Doku atlasları, sınırlı parçacık havuzu, yakın çevrede yangın, hazır ışık dokuları ve ortak yol haritası. Görsel ve ses varlıkları tek dosyada gömülü. Müzik ve ses örnekleri OpenAI Sound, kapak OpenAI Image ile bu oyun için üretildi.

Node 22 ile npm ci, npm test ve npm run build. Çıktı dist/index.html. Chrome için npm run smoke. FPS düğmesi ölçümleri açar. Oyun ve çizim süreleri işlemcide ölçülür, GPU süresi ölçülmez.

### Sınırlar ve sonraki doğrulama

Yıkım seçili ahşap nesneler ve camla sınırlı. Yangın yerel ve sınırlı yayılır. Binaların çoğu dış cephe. Dar köşelerde yapay zekâ takılabilir. Cesetler ve efektler geçicidir. Özgün cihazda Aşama 3 performansı henüz ölçülmedi. Öncelik aynı kamera ayarında kayıtlı ve kayıtsız cihaz testine göre takılmaları değerlendirmek. Yeni aşama kullanıcı onayını bekler.
