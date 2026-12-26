# KIYAMET · Yaşayan Dünya
## Son Mahalle · 0.4.0

Marketten erzak, eczaneden serum ve büfeden telsiz pili al. Vericiyi çalıştır, 15 saniye dayan ve tahliyeyi başlat. Sol kolla hareket et. Koşmak ve silah sesi sürüyü çeker. Kollarını kaldıran zombiye vurmak saldırısını keser. Yeşil çizgi dayanıklılığı gösterir. Dairesel ok şarjör değiştirir.

Çanta oyunu durdurur. Yol tarifi menüsünden acil servisi, polis noktasını veya çadır kenti işaretle. Çantada yakın dövüş ve ateşli silah için ayrı seçim yapabilirsin. Yerel kayıt ölüm ve tahliye sonunda silinir. 0.2 ve 0.3 kayıtları ayrı kalır. 0.4 için yeni oyun başlat. Tarayıcı depolamayı kapatırsa kaydetme devre dışı kalabilir.

### Sürüm geçmişi ve teknik kararlar

- Aşama 1 dalı asama-1. Hareket ve dokunmatik kontrol temeli.
- Aşama 2, ae4c413. Hayatta kalma, binalar ve tahliye. OPPO A54 4G cihazında kullanıcının bildirdiği 66 saniyelik ortalama 47,8 FPS.
- Aşama 3. PixiJS 8 ve mevcut giriş sistemi korundu. 49 blok, 5 girilebilir bina, 48 başlangıç zombisi, 6 silah. Doku atlasları, sınırlı parçacık havuzu, yakın çevrede yangın, hazır ışık dokuları ve ortak yol haritası. Görsel ve ses varlıkları tek dosyada gömülü. Müzik ve ses örnekleri OpenAI Sound, kapak OpenAI Image ile bu oyun için üretildi.

- Aşama 4. Önceki sürüm 0b260d2. 81 blok, 8 girilebilir bina, 60 başlangıç zombisi. İki kat ayrıntılı karakter atlası, yakın bölgeye göre çizim listesi, sınırlı ışık ve efekt havuzları, müzik geçişleri, 55 saniyelik açılış ve tahliye sahnesi eklendi. İlk üç kare ölçüm dışında. Dengeli profil 30 FPS hedefler. Dört düşük ölçüm aralığında çözünürlük düşer, on altı iyi aralıkta kademeli yükselir. Ekran arayüzü ayrı çizilir.

Node 22 ile npm ci, npm test ve npm run build. Çıktı dist/index.html. Chrome için npm run smoke. FPS düğmesi ölçümleri açar. Oyun ve çizim süreleri işlemcide ölçülür, GPU süresi ölçülmez.

### Sınırlar ve sonraki doğrulama

Yıkım seçili ahşap nesneler ve camla sınırlı. Yangın yerel ve sınırlı yayılır. Binaların çoğu dış cephe. Dar köşelerde yapay zekâ takılabilir. Cesetler ve efektler geçicidir. OPPO A54 ve MatePad üzerinde 0.4 performansı henüz ölçülmedi. Öncelik aynı kamera ayarında kayıtlı ve kayıtsız cihaz testine göre takılmaları değerlendirmek. Yeni aşama kullanıcı onayını bekler.

ZIP arşivinden KIYAMET_ASAMA_4.html dosyasını çıkarıp tarayıcıyla aç. Başka bir dosyaya veya ağa ihtiyaç yok. Tarayıcılar dosya konumu değiştiğinde kayıt deposunu ayırabilir. Android content URI ile açma cihaza ve dosya yöneticisine bağlıdır. Oyun verisi cihazdan gönderilmez.
