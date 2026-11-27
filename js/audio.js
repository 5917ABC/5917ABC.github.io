// 程序化 Web Audio API 声景引擎：从温暖助眠和弦无缝堕落为低频恐怖片氛围 + 高潮尖啸脉冲
export class HorrorAudioEngine {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.progress = 0;
    this.nodes = {};
    this.heartbeatTimer = null;
  }

  toggle() {
    if (!this.enabled) {
      this.start();
    } else {
      this.stop();
    }
    return this.enabled;
  }

  start() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this._buildGraph();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    this.enabled = true;
    this.nodes.master.gain.setTargetAtTime(0.35, this.ctx.currentTime, 0.4);
    this.update(this.progress);
    this._startHeartbeatLoop();
  }

  stop() {
    this.enabled = false;
    if (this.ctx && this.nodes.master) {
      this.nodes.master.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.25);
    }
    clearInterval(this.heartbeatTimer);
  }

  _buildGraph() {
    const ctx = this.ctx;
    const master = ctx.createGain();
    master.gain.value = 0.0001;
    master.connect(ctx.destination);

    // 1. 温暖助眠层（C大调轻柔和弦，随滚动逐渐失谐变调）
    const warmGain = ctx.createGain();
    warmGain.gain.value = 0.22;
    const warmFilter = ctx.createBiquadFilter();
    warmFilter.type = 'lowpass';
    warmFilter.frequency.value = 650;
    warmGain.connect(warmFilter).connect(master);

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.value = 261.63; // C4
    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.value = 329.63; // E4 -> 逐渐滑向不协和音程
    osc1.connect(warmGain);
    osc2.connect(warmGain);
    osc1.start();
    osc2.start();

    // 2. 深渊低频 Drone（恐怖片经典次声波压迫感）
    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.0001;
    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 180;
    droneGain.connect(droneFilter).connect(master);

    const sub1 = ctx.createOscillator();
    sub1.type = 'sawtooth';
    sub1.frequency.value = 46;
    const sub2 = ctx.createOscillator();
    sub2.type = 'triangle';
    sub2.frequency.value = 49.2; // 产生令人不安的拍频震颤
    sub1.connect(droneGain);
    sub2.connect(droneGain);
    sub1.start();
    sub2.start();

    // 3. 模拟电视/老旧磁带静电噪点
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) output[i] = Math.random() * 2 - 1;
    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 1800;
    noiseFilter.Q.value = 1.4;

    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.0001;
    whiteNoise.connect(noiseFilter).connect(noiseGain).connect(master);
    whiteNoise.start();

    this.nodes = { master, warmGain, osc1, osc2, droneGain, droneFilter, sub1, sub2, noiseGain };
  }

  update(p) {
    this.progress = Math.max(0, Math.min(1, p));
    if (!this.enabled || !this.ctx) return;

    const now = this.ctx.currentTime;
    const n = this.nodes;

    // 温暖层：0~0.4 柔和，之后向下失谐并淡出
    const warmVol = Math.max(0.0001, (1 - this.progress * 1.45) * 0.2);
    n.warmGain.gain.setTargetAtTime(warmVol, now, 0.2);
    n.osc2.frequency.setTargetAtTime(329.63 - this.progress * 44, now, 0.3);

    // 恐怖低频 Drone：从 0.25 开始压迫感线性上升
    const droneVol = this.progress > 0.2 ? Math.min(0.42, (this.progress - 0.2) * 0.55) : 0.0001;
    n.droneGain.gain.setTargetAtTime(droneVol, now, 0.25);
    n.droneFilter.frequency.setTargetAtTime(140 + this.progress * 260, now, 0.25);

    // 静电底噪：从 0.45 起增强
    const noiseVol = this.progress > 0.45 ? (this.progress - 0.45) * 0.14 : 0.0001;
    n.noiseGain.gain.setTargetAtTime(noiseVol, now, 0.2);
  }

  _startHeartbeatLoop() {
    clearInterval(this.heartbeatTimer);
    this.heartbeatTimer = setInterval(() => {
      if (!this.enabled || !this.ctx || this.progress < 0.55) return;
      this._thump(0);
      this._thump(0.22);
    }, 1150);
  }

  _thump(delay) {
    const ctx = this.ctx;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(75, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.16);
    const intensity = Math.min(0.45, (this.progress - 0.5) * 0.85);
    g.gain.setValueAtTime(intensity, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(g).connect(this.nodes.master);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  // 终极高潮恐怖片金属刺耳不协和冲击音效（仅触发一次）
  triggerClimaxStinger() {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    [110, 116.54, 466.16, 622.25].forEach(freq => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.72, now + 1.8);

      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.18, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0005, now + 2.2);

      osc.connect(g).connect(this.nodes.master);
      osc.start(now);
      osc.stop(now + 2.3);
    });
  }
}
