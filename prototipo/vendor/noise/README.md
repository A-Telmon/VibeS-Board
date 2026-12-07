# Riduzione del rumore

File presi così come sono da **@sapphi-red/web-noise-suppressor 0.4.2** (licenza MIT, vedi `LICENSE`):
`index.js`, `rnnoise/workletProcessor.js`, `rnnoise.wasm`, `rnnoise_simd.wasm`,
`gtcrn/workletProcessor.js`, `gtcrn.wasm`.

- **RNNoise** (livello «Forte», predefinito): filtro a rete neurale a banda piena (48 kHz), voce naturale
  ([xiph/rnnoise](https://github.com/xiph/rnnoise), BSD).
- **GTCRN** (livello «Massimo»): rete neurale più decisa
  ([Xiaobin-Rong/gtcrn](https://github.com/Xiaobin-Rong/gtcrn), MIT, compilata in WebAssembly da
  [sapphi-red/gtcrn-wasm](https://github.com/sapphi-red/gtcrn-wasm), MIT).

La "porta" che abbassa il microfono nelle pause (livello «Massimo») è nostra: `prototipo/voice-gate.js`.
