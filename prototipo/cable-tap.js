// Worklet: raccoglie il mix (voce + suoni) a blocchi di 10 ms, float32 stereo interlacciato,
// e lo passa al worker che lo manda all'app (modalità esclusiva del cavo, vedi cableout.rs).
// Anche quando non arriva niente si mandano blocchi muti: tengono il ritmo dell'uscita.
const BLOCK = 480; // 10 ms a 48 kHz

class CableTap extends AudioWorkletProcessor {
  constructor() {
    super();
    this.out = null;
    this.buf = new Float32Array(BLOCK * 2);
    this.n = 0;
    this.port.onmessage = e => { if (e.data?.port) this.out = e.data.port; };
  }
  process(inputs) {
    const ch = inputs[0] || [];
    const L = ch[0], R = ch[1] || ch[0];
    const len = L ? L.length : 128;
    for (let i = 0; i < len; i++) {
      this.buf[this.n * 2] = L ? L[i] : 0;
      this.buf[this.n * 2 + 1] = R ? R[i] : 0;
      if (++this.n === BLOCK) {
        if (this.out) this.out.postMessage(this.buf.buffer, [this.buf.buffer]);
        this.buf = new Float32Array(BLOCK * 2);
        this.n = 0;
      }
    }
    return true;
  }
}
registerProcessor("cable-tap", CableTap);
