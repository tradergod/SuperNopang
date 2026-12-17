// Super Nopang: Eclipse Wonderland — Audio Manager (WAV SFX + Procedural Tactile Combat Synth + Gothic BGM)
class NopangAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.buffers = {};
    this.bgmTimer = null;
    this.bgmMode = null;
    this.bgmStep = 0;
    this.sfxFiles = [
      'jump', 'slash', 'coin', 'stomp', 'block', 'shield',
      'fireball', 'buy', 'wonder', 'hurt', 'boss_roar', 'victory'
    ];
    this.loaded = false;
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      // Master compressor for punchy, distortion-free combat juice!
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.ratio.value = 6;
      comp.connect(this.ctx.destination);
      this.master = comp;
      this.loadAllSfx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  async loadAllSfx() {
    if (this.loaded || !this.ctx) return;
    this.loaded = true;
    for (const name of this.sfxFiles) {
      try {
        const res = await fetch(`assets/sfx/sfx_${name}.wav`);
        if (!res.ok) continue;
        const arr = await res.arrayBuffer();
        this.buffers[name] = await this.ctx.decodeAudioData(arr);
      } catch (_) {}
    }
  }

  _noiseBuffer(duration = 0.2) {
    const len = Math.floor(this.ctx.sampleRate * duration);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  // Tactile procedural combo / crit / guard / perfect-parry audio layer!
  playCombat(kind, comboStep = 1) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;

    if (kind === 'slash_combo') {
      // Pitch-escalating swing + filtered air whoosh (1-hit low, 2-hit rising, 3-hit whirlwind!)
      const dur = comboStep === 3 ? 0.34 : 0.13;
      const noise = this.ctx.createBufferSource();
      noise.buffer = this._noiseBuffer(dur);
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(comboStep === 2 ? 1100 : 1600, now);
      bp.frequency.exponentialRampToValueAtTime(comboStep === 2 ? 2200 : 620, now + dur);
      bp.Q.value = comboStep === 3 ? 3.5 : 1.6;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.32, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + dur);
      noise.connect(bp); bp.connect(ng); ng.connect(this.master);
      noise.start(now);

      const osc = this.ctx.createOscillator();
      const og = this.ctx.createGain();
      osc.type = comboStep === 3 ? 'sawtooth' : 'triangle';
      const f0 = comboStep === 1 ? 520 : (comboStep === 2 ? 420 : 280);
      const f1 = comboStep === 1 ? 180 : (comboStep === 2 ? 820 : 540);
      osc.frequency.setValueAtTime(f0, now);
      osc.frequency.exponentialRampToValueAtTime(f1, now + dur);
      og.gain.setValueAtTime(0.24, now);
      og.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(og); og.connect(this.master);
      osc.start(now); osc.stop(now + dur + 0.02);
      return;
    }

    if (kind === 'hit' || kind === 'crit') {
      // 42Hz sub-bass thud + crisp metallic ping on CRIT!
      const sub = this.ctx.createOscillator();
      const sg = this.ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(kind === 'crit' ? 190 : 155, now);
      sub.frequency.exponentialRampToValueAtTime(42, now + 0.11);
      sg.gain.setValueAtTime(kind === 'crit' ? 0.55 : 0.38, now);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      sub.connect(sg); sg.connect(this.master);
      sub.start(now); sub.stop(now + 0.14);

      if (kind === 'crit') {
        const ping = this.ctx.createOscillator();
        const pg = this.ctx.createGain();
        ping.type = 'triangle';
        ping.frequency.setValueAtTime(880, now);
        ping.frequency.exponentialRampToValueAtTime(1480, now + 0.14);
        pg.gain.setValueAtTime(0.28, now);
        pg.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        ping.connect(pg); pg.connect(this.master);
        ping.start(now); ping.stop(now + 0.17);
      }
      return;
    }

    if (kind === 'guard_clang') {
      // Dual inharmonic metallic ring (620Hz + 945Hz)
      [620, 945].forEach((f) => {
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'square';
        o.frequency.setValueAtTime(f, now);
        o.frequency.exponentialRampToValueAtTime(f * 0.72, now + 0.14);
        g.gain.setValueAtTime(0.16, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        o.connect(g); g.connect(this.master);
        o.start(now); o.stop(now + 0.16);
      });
      return;
    }

    if (kind === 'just_parry') {
      // 3-Layer Iconic Parry: Holy Steel Bell (1318 + 1975Hz) + Sub-Drop (180->38Hz) + Shimmer!
      [1318.5, 1975.5].forEach((f, idx) => {
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f, now);
        g.gain.setValueAtTime(idx === 0 ? 0.34 : 0.22, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
        o.connect(g); g.connect(this.master);
        o.start(now); o.stop(now + 0.46);
      });
      const sub = this.ctx.createOscillator();
      const sg = this.ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(185, now);
      sub.frequency.exponentialRampToValueAtTime(38, now + 0.22);
      sg.gain.setValueAtTime(0.55, now);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      sub.connect(sg); sg.connect(this.master);
      sub.start(now); sub.stop(now + 0.25);
      return;
    }

    if (kind === 'thunder') {
      const noise = this.ctx.createBufferSource();
      noise.buffer = this._noiseBuffer(0.35);
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2800, now);
      lp.frequency.exponentialRampToValueAtTime(240, now + 0.32);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.55, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      noise.connect(lp); lp.connect(g); g.connect(this.master);
      noise.start(now);
    }
  }

  play(name, volume = 0.6) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;
    const dest = this.master || this.ctx.destination;
    const buf = this.buffers[name];
    if (buf) {
      const src = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      gain.gain.value = volume;
      src.buffer = buf;
      src.connect(gain);
      gain.connect(dest);
      src.start(0);
      return;
    }
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = name === 'hurt' || name === 'boss_roar' ? 'sawtooth' : 'triangle';
    const baseFreq = {
      jump: 340, slash: 520, coin: 1120, stomp: 190, block: 260,
      shield: 1200, fireball: 420, buy: 660, wonder: 580, hurt: 150,
      boss_roar: 95, victory: 784
    }[name] || 440;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(
      name === 'jump' || name === 'coin' || name === 'wonder' ? baseFreq * 1.7 : baseFreq * 0.55,
      now + 0.14
    );
    gain.gain.setValueAtTime(volume * 0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  startBgm(mode = 'stage1') {
    if (this.bgmMode === mode && this.bgmTimer) return;
    this.stopBgm();
    this.bgmMode = mode;
    this.bgmStep = 0;

    const patterns = {
      stage1: {
        tempo: 220,
        bass: [110, 0, 110, 130.8, 146.8, 0, 130.8, 98, 110, 0, 164.8, 146.8, 130.8, 123.5, 98, 82.4],
        lead: [440, 0, 523.3, 493.9, 440, 392, 329.6, 0, 440, 523.3, 659.3, 587.3, 523.3, 493.9, 440, 0]
      },
      stage2: {
        tempo: 205,
        bass: [98, 98, 116.5, 98, 130.8, 0, 116.5, 87.3, 98, 0, 146.8, 130.8, 116.5, 98, 87.3, 73.4],
        lead: [392, 466.2, 523.3, 466.2, 392, 0, 349.2, 392, 587.3, 523.3, 466.2, 392, 349.2, 311.1, 293.7, 0]
      },
      stage3: {
        tempo: 185,
        bass: [82.4, 82.4, 98, 110, 82.4, 123.5, 110, 98, 82.4, 82.4, 130.8, 123.5, 110, 98, 87.3, 82.4],
        lead: [329.6, 392, 493.9, 523.3, 493.9, 392, 440, 0, 659.3, 587.3, 523.3, 493.9, 440, 392, 329.6, 0]
      },
      wonder: {
        tempo: 145,
        bass: [130.8, 164.8, 196, 261.6, 146.8, 174.6, 220, 293.7, 164.8, 196, 246.9, 329.6, 196, 246.9, 293.7, 392],
        lead: [523.3, 659.3, 784, 1046.5, 880, 784, 659.3, 587.3, 659.3, 784, 987.8, 1174.7, 1046.5, 987.8, 784, 659.3]
      },
      boss: {
        tempo: 150,
        bass: [73.4, 73.4, 87.3, 73.4, 110, 103.8, 98, 87.3, 73.4, 73.4, 116.5, 110, 98, 87.3, 82.4, 73.4],
        lead: [293.7, 311.1, 349.2, 440, 415.3, 349.2, 311.1, 293.7, 587.3, 554.4, 466.2, 440, 349.2, 311.1, 293.7, 277.2]
      }
    };

    const pat = patterns[mode] || patterns.stage1;
    this.bgmTimer = setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const dest = this.master || this.ctx.destination;
      const idx = this.bgmStep % pat.bass.length;
      this.bgmStep++;
      const now = this.ctx.currentTime;
      const dur = pat.tempo / 1000 * 0.85;

      const bf = pat.bass[idx];
      if (bf > 0) {
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = mode === 'boss' ? 'sawtooth' : 'triangle';
        o.frequency.setValueAtTime(bf, now);
        g.gain.setValueAtTime(0.06, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + dur);
        o.connect(g); g.connect(dest);
        o.start(now); o.stop(now + dur + 0.02);
      }

      const lf = pat.lead[idx];
      if (lf > 0) {
        const o2 = this.ctx.createOscillator();
        const g2 = this.ctx.createGain();
        o2.type = mode === 'wonder' ? 'sine' : 'square';
        o2.frequency.setValueAtTime(lf, now);
        g2.gain.setValueAtTime(mode === 'wonder' ? 0.05 : 0.028, now);
        g2.gain.exponentialRampToValueAtTime(0.001, now + dur * 0.9);
        o2.connect(g2); g2.connect(dest);
        o2.start(now); o2.stop(now + dur);
      }
    }, pat.tempo);
  }

  stopBgm() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    this.bgmMode = null;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }
}

window.NopangAudio = NopangAudio;
