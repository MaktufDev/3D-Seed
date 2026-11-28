Bu klasore `cubiomes.js` ve `cubiomes.wasm` dosyalari GitHub Actions tarafindan otomatik uretilir.

Yerel bilgisayarda Emscripten kurman gerekmez. Projeyi GitHub'a `main` veya `master` dalina yukledikten sonra Actions > Build Cubiomes WASM is akisi calisir. Basarili derleme dosyalari bu klasore commit eder; Netlify bu commit'i algilayip siteyi yeniden yayinlar.

Bu motor Java Edition biyom sorgulari icindir. Bedrock biyomlari ve tam blok/terrain uretimi bu derlemenin kapsamina dahil degildir.
