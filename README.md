# 3D Seed Viewer — Netlify + GitHub Actions

Web tabanli Minecraft seed inceleyicisi icin gelistirme projesi.

## Kurulum ve yayinlama

1. Bu klasoru GitHub'da yeni bir depoya yukle.
2. Netlify'da **Add new project → Import an existing project** ile depoyu bagla.
3. Build command: `npm run build`; publish directory: `dist`.
4. GitHub deposunda **Actions** sekmesinden `Build Cubiomes WASM` akisinin calistigini kontrol et.
5. Actions, Emscripten'i bulut runner'ina kurar, Cubiomes'i derler ve `public/wasm/` altindaki ciktilari depoya commit eder. Bu commit Netlify otomatik yayinlamasini tetikler.

Yerel bilgisayarda Emscripten/C++ kurulumuna gerek yoktur. Yerel Vite onizlemesinde WASM dosyalari Actions ilk kez basarili calisip commit ettikten sonra yuklenebilir.

## Sinirlar

- Cubiomes Java Edition biyom ve bazi feature/structure hesaplari icin kullanilir; tam Minecraft blok arazi motoru degildir.
- Bu surumde Java biyom WASM koprusu altyapisi bulunur. Gercek yapilar, blok bazli chunk/cave uretimi ve Bedrock uyumlulugu ayri gelistirme asamalaridir.
- Sürüm secenekleri ancak ilgili algoritma gercekten desteklendiginde dogru kabul edilmelidir.
