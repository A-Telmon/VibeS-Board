# Riduzione del rumore

File presi così come sono da **@sapphi-red/web-noise-suppressor 0.4.2** (licenza MIT, vedi `LICENSE`):
`index.js`, `gtcrn/workletProcessor.js`, `noiseGate/workletProcessor.js`, `gtcrn.wasm`.

- **GTCRN**: rete neurale leggera per togliere il rumore dalla voce
  ([Xiaobin-Rong/gtcrn](https://github.com/Xiaobin-Rong/gtcrn), MIT, compilata in WebAssembly da
  [sapphi-red/gtcrn-wasm](https://github.com/sapphi-red/gtcrn-wasm), MIT).
- **Noise gate**: chiude il microfono quando non parli (toglie i click rimasti tra una frase e l'altra).
