export class KostAudio {
  constructor() {
    this.context = null;
    this.master = null;
    this.rainGain = null;
    this.enabled = true;
  }

  ensure() {
    if (!this.enabled) return;
    if (!this.context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.context = new AudioContext();
      this.master = this.context.createGain();
      this.master.gain.value = 0.34;
      this.master.connect(this.context.destination);
      this.startRain();
    }
    if (this.context.state === 'suspended') this.context.resume();
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    if (this.master) this.master.gain.value = enabled ? 0.34 : 0;
  }

  startRain() {
    const ctx = this.context;
    const length = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let brown = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      brown = (brown + 0.025 * white) / 1.025;
      data[i] = white * 0.18 + brown * 1.35;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1150;
    filter.Q.value = 0.42;
    this.rainGain = ctx.createGain();
    this.rainGain.gain.value = 0.105;
    source.connect(filter).connect(this.rainGain).connect(this.master);
    source.start();
  }

  play(name) {
    if (!this.enabled) return;
    this.ensure();
    if (!this.context || !this.master) return;
    const ctx = this.context;
    const now = ctx.currentTime;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    const table = {
      click: [720, 0.035, 'triangle', 0.035],
      take: [520, 0.09, 'sine', 0.055],
      unlock: [245, 0.16, 'triangle', 0.07],
      talk: [390, 0.055, 'sine', 0.03],
      clue: [880, 0.12, 'sine', 0.045],
      chain: [330, 0.22, 'triangle', 0.075],
      wrong: [128, 0.12, 'sawtooth', 0.035],
      lantern: [196, 0.8, 'sine', 0.09],
    };
    const [frequency, duration, type, volume] = table[name] ?? table.click;
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    if (name === 'unlock') oscillator.frequency.exponentialRampToValueAtTime(frequency * 1.7, now + duration);
    if (name === 'lantern') oscillator.frequency.exponentialRampToValueAtTime(frequency * 2.4, now + duration);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain).connect(this.master);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.02);
  }
}
