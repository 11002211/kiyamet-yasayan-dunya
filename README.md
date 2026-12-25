# KIYAMET · Yaşayan Dünya — Son Mahalle
v0.1.0 · Aşama 1, OPPO A54 4G / 4 GB için ölçüm sahnesi. Son Mahalle hedefi korunuyor.

Sol kol hareket, sağ düğme koşu, +/− kamera. FPS ayrıntıyı açar. İki sayfa simgesi raporu kopyalar. Ayarlar uygulanınca veya ekran boyutu değişince oturum sıfırlanır. 8 karakter/80 nesne ile 60 sn dolaş, sonra düşük kalitede tekrarla. Ek nesneler ve yayalar temsilidir, çarpışma harita nesnelerindedir.

TypeScript + PixiJS 8, WebGL 2/1 ve WebGL yoksa Canvas 2D. Düşük kalite çözünürlüğü sınırlar. Ön plandaki kareler için oturum FPS'i, 0,25 ms aralıklı p95/p99 (10 sn üstü tek kova), ≥100 ms donma ve en uzun kare ölçülür. Görseller geçici, yerel üretilir. Ağ isteği yok.

Geliştirici: Node 22+, npm ci, npm test, npm run build. Çıktı dist/index.html. npm run smoke Chrome gerektirir. Pages kaynağı GitHub Actions. Yerel derleme ve 5 test geçti. Bulut önizlemesi Canvas ile doğrulandı. WebGL, bağlam kurtarma ve cihaz FPS'i doğrulanmayı bekliyor.
