// Worklet: "porta" della voce per la riduzione del rumore «Massimo».
// Dopo il filtro restano piccoli rumori tra una frase e l'altra (click di tastiera e mouse):
// la porta abbassa il microfono quando non parli, ma in modo morbido, senza tagliare
// l'inizio e la fine delle parole:
// - guarda 20 ms avanti (l'uscita è ritardata di 20 ms), così si apre prima che la voce arrivi;
// - si apre solo con un suono che dura almeno 15 ms (un click è più corto);
// - si richiude 350 ms dopo l'ultima parola, con una discesa dolce;
// - da chiusa lascia passare un filo di segnale (-40 dB), che suona più naturale del silenzio totale.
const LOOKAHEAD = 0.020, OPEN_MIN = 0.015, HOLD = 0.35;
const OPEN_DB = -50, CLOSE_DB = -56, FLOOR = Math.pow(10, -40 / 20);
const ATTACK = 0.004, RELEASE = 0.12; // costanti di tempo del volume (s)

class VoiceGate extends AudioWorkletProcessor {
  constructor() {
    super();
    this.delay = new Float32Array(Math.round(LOOKAHEAD * sampleRate));
    this.pos = 0;
    this.env = 0;            // livello medio (potenza) del segnale
    this.above = 0;          // da quanti campioni il livello è sopra la soglia di apertura
    this.hold = 0;           // campioni che restano prima di poter richiudere
    this.open = false;
    this.gain = FLOOR;
    this.envK = 1 - Math.exp(-1 / (0.010 * sampleRate));
    this.attK = 1 - Math.exp(-1 / (ATTACK * sampleRate));
    this.relK = 1 - Math.exp(-1 / (RELEASE * sampleRate));
    this.openP = Math.pow(10, OPEN_DB / 10);
    this.closeP = Math.pow(10, CLOSE_DB / 10);
    this.openMin = Math.round(OPEN_MIN * sampleRate);
    this.holdN = Math.round(HOLD * sampleRate);
  }
  process(inputs, outputs) {
    const inp = inputs[0]?.[0], out = outputs[0]?.[0];
    if (!out) return true;
    const d = this.delay, n = d.length;
    for (let i = 0; i < out.length; i++) {
      const x = inp ? inp[i] : 0;
      this.env += (x * x - this.env) * this.envK;
      if (this.env > this.openP) this.above++; else this.above = 0;
      if (this.above >= this.openMin) { this.open = true; this.hold = this.holdN; }
      else if (this.open && this.env >= this.closeP) this.hold = this.holdN;
      else if (this.open && --this.hold <= 0) this.open = false;
      const target = this.open ? 1 : FLOOR;
      this.gain += (target - this.gain) * (target > this.gain ? this.attK : this.relK);
      const y = d[this.pos];
      d[this.pos] = x;
      this.pos = (this.pos + 1) % n;
      out[i] = y * this.gain;
    }
    for (let c = 1; c < outputs[0].length; c++) outputs[0][c].set(out);
    return true;
  }
}
registerProcessor("vibes-voice-gate", VoiceGate);
