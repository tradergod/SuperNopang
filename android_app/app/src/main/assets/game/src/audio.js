// Super Nopang: Eclipse Wonderland — Grotesque Dark Gothic Audio Engine (v2.1)
// Features: Independent Delay Send Bus, Pre-Baked Reverb & Noise Buffers, Persistent 11-Node Ambient Pool,
//           Voice Cap <= 28, Lookahead Scheduler, 13 Standard Tracks (Menus + Stages 1-4 + Bosses + Ending)

class NopangAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.outputGain = null;
    this.bgmMaster = null;
    this.trackGain = null;
    this.delaySend = null;
    this.reverbSend = null;
    this.muted = false;
    this.unlocked = false;
    this.bgPaused = false;
    this.shuttingDown = false;

    this.buffers = {};
    this.sharedNoiseBuf = null;
    this.reverbBuf = null;
    this.loaded = false;

    this.sfxFiles = [
      'jump', 'slash', 'coin', 'stomp', 'block', 'shield',
      'fireball', 'buy', 'wonder', 'hurt', 'boss_roar', 'victory'
    ];

    // Persistent Ambient Pool (11 nodes fixed — never recreated per step!)
    this.pool = null;

    // Voice Cap tracking for one-shot BGM voices (MAX_ONESHOT_VOICES = 14 -> total <= 28)
    this.activeVoices = [];
    this.MAX_ONESHOT_VOICES = 14;

    // Lookahead Scheduler state
    this.bgmMode = null;
    this.pendingMode = null;
    this.bgmPhase = 1;
    this.storyMood = 'calm'; // 'calm' | 'eclipse' | 'resolve'
    this.schedulerTimer = null;
    this.nextNoteTime = 0;
    this.currentStep = 0;
    this.scheduleAheadTime = 0.12;
    this.lookaheadMs = 25;
    this.gameoverPlayed = false;
    this.onUnlockChange = null;
  }

  unlock() {
    if (this.shuttingDown) return false;
    if (typeof document !== 'undefined' && document.hidden) return false;
    if (this.bgPaused) {
      this.resumeFromBackground();
    }
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();

      // Master Dynamics Compressor -> Output Kill-Switch Gain -> Destination
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.knee.value = 18;
      comp.ratio.value = 6;
      comp.attack.value = 0.004;
      comp.release.value = 0.14;
      this.outputGain = this.ctx.createGain();
      this.outputGain.gain.value = 1.0;
      comp.connect(this.outputGain);
      this.outputGain.connect(this.ctx.destination);
      this.master = comp;

      // Pre-generate shared noise buffer (2.0s) and cathedral reverb IR (1.8s) ONCE
      this.sharedNoiseBuf = this._createNoiseBuffer(2.0);
      this.reverbBuf = this._createReverbIR(1.8, 2.7);

      // BGM Dry Master + Independent Delay Send Bus + Shared Convolver Reverb Bus
      this.bgmMaster = this.ctx.createGain();
      this.bgmMaster.gain.value = 0.44;
      this.bgmMaster.connect(this.master);

      this.trackGain = this.ctx.createGain();
      this.trackGain.gain.value = 0.0001;
      this.trackGain.connect(this.bgmMaster);

      // Isolated Delay Send Bus (feedback loop is strictly outside trackGain — 0% oscillation risk)
      this.delaySend = this.ctx.createGain();
      this.delaySend.gain.value = 0.26;
      const delayNode = this.ctx.createDelay(1.0);
      delayNode.delayTime.value = 0.34;
      const delayLP = this.ctx.createBiquadFilter();
      delayLP.type = 'lowpass';
      delayLP.frequency.value = 1400;
      const delayFB = this.ctx.createGain();
      delayFB.gain.value = 0.30;
      const delayWet = this.ctx.createGain();
      delayWet.gain.value = 0.22;

      this.trackGain.connect(this.delaySend);
      this.delaySend.connect(delayNode);
      delayNode.connect(delayLP);
      delayLP.connect(delayFB);
      delayFB.connect(delayNode);
      delayLP.connect(delayWet);
      delayWet.connect(this.master);

      // Shared Convolver Reverb Bus
      this.reverbSend = this.ctx.createGain();
      this.reverbSend.gain.value = 0.24;
      const conv = this.ctx.createConvolver();
      conv.buffer = this.reverbBuf;
      this.trackGain.connect(this.reverbSend);
      this.reverbSend.connect(conv);
      conv.connect(this.master);

      this._initPersistentPool();
      this.loadAllSfx();
    }

    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().then(() => {
        this._markUnlocked();
      }).catch(() => {});
    } else if (this.ctx && this.ctx.state === 'running') {
      this._markUnlocked();
    }
    return this.unlocked;
  }

  _markUnlocked() {
    if (!this.unlocked) {
      this.unlocked = true;
      if (this.onUnlockChange) this.onUnlockChange(true);
    }
    if (this.pendingMode) {
      const m = this.pendingMode;
      this.pendingMode = null;
      this.startBgm(m, 1.0);
    }
  }

  _createNoiseBuffer(duration = 2.0) {
    const len = Math.floor(this.ctx.sampleRate * duration);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  _createReverbIR(duration = 1.8, decay = 2.7) {
    const sr = this.ctx.sampleRate;
    const len = Math.floor(sr * duration);
    const buf = this.ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, decay);
        data[i] = (Math.random() * 2 - 1) * env * 0.55;
      }
    }
    return buf;
  }

  // Persistent 11-node ambient pool (Drone x3, Dark Choir x5, Wind/Fire Bed x3)
  _initPersistentPool() {
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // 1. Abyss Sub Drone (osc1 + osc2 + gain = 3 nodes)
    const drone1 = ctx.createOscillator();
    const drone2 = ctx.createOscillator();
    const droneGain = ctx.createGain();
    drone1.type = 'sine';
    drone2.type = 'sawtooth';
    drone1.frequency.setValueAtTime(36.71, now); // D1
    drone2.frequency.setValueAtTime(55.0, now);  // A1
    const droneLP = ctx.createBiquadFilter();
    droneLP.type = 'lowpass';
    droneLP.frequency.setValueAtTime(160, now);
    droneGain.gain.setValueAtTime(0.0001, now);
    drone1.connect(droneLP);
    drone2.connect(droneLP);
    droneLP.connect(droneGain);
    droneGain.connect(this.trackGain);
    drone1.start(now);
    drone2.start(now);

    // 2. Dark Choir Pad (osc1 + osc2 + formantBP + gain = 4 nodes)
    const choir1 = ctx.createOscillator();
    const choir2 = ctx.createOscillator();
    const choirBP = ctx.createBiquadFilter();
    const choirGain = ctx.createGain();
    choir1.type = 'sawtooth';
    choir2.type = 'triangle';
    choir1.frequency.setValueAtTime(220, now);
    choir2.frequency.setValueAtTime(220 * 1.006, now);
    choirBP.type = 'bandpass';
    choirBP.frequency.setValueAtTime(620, now);
    choirBP.Q.setValueAtTime(2.6, now);
    choirGain.gain.setValueAtTime(0.0001, now);
    choir1.connect(choirBP);
    choir2.connect(choirBP);
    choirBP.connect(choirGain);
    choirGain.connect(this.trackGain);
    choir1.start(now);
    choir2.start(now);

    // 3. Ambient Wind / Hearth Bed (looping noise + BP + gain = 3 nodes)
    const windSrc = ctx.createBufferSource();
    windSrc.buffer = this.sharedNoiseBuf;
    windSrc.loop = true;
    const windBP = ctx.createBiquadFilter();
    windBP.type = 'bandpass';
    windBP.frequency.setValueAtTime(380, now);
    windBP.Q.setValueAtTime(1.4, now);
    const windGain = ctx.createGain();
    windGain.gain.setValueAtTime(0.0001, now);
    windSrc.connect(windBP);
    windBP.connect(windGain);
    windGain.connect(this.trackGain);
    windSrc.start(now);

    this.pool = {
      drone1, drone2, droneLP, droneGain,
      choir1, choir2, choirBP, choirGain,
      windSrc, windBP, windGain
    };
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

  _trackVoice(stopTime, gainNode) {
    const now = this.ctx ? this.ctx.currentTime : 0;
    this.activeVoices = this.activeVoices.filter(v => v.stopTime > now);
    if (this.activeVoices.length >= this.MAX_ONESHOT_VOICES) {
      const oldest = this.activeVoices.shift();
      try {
        oldest.gainNode.gain.cancelScheduledValues(now);
        oldest.gainNode.gain.setValueAtTime(0.0001, now);
      } catch (_) {}
    }
    this.activeVoices.push({ stopTime, gainNode });
  }

  // === COMBAT PROCEDURAL SFX (Zero per-call buffer allocations!) ===
  playCombat(kind, comboStep = 1) {
    if (this.muted || this.bgPaused || this.shuttingDown || (typeof document !== 'undefined' && document.hidden)) return;
    this.unlock();
    if (!this.ctx || !this.master || !this.sharedNoiseBuf) return;
    const now = this.ctx.currentTime;

    if (kind === 'slash_combo') {
      const dur = comboStep === 3 ? 0.34 : 0.13;
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.sharedNoiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(comboStep === 2 ? 1100 : 1600, now);
      bp.frequency.exponentialRampToValueAtTime(comboStep === 2 ? 2200 : 620, now + dur);
      bp.Q.value = comboStep === 3 ? 3.5 : 1.6;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.30, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + dur);
      noise.connect(bp); bp.connect(ng); ng.connect(this.master);
      noise.start(now, Math.random() * 1.2, dur);

      const osc = this.ctx.createOscillator();
      const og = this.ctx.createGain();
      osc.type = comboStep === 3 ? 'sawtooth' : 'triangle';
      const f0 = comboStep === 1 ? 520 : (comboStep === 2 ? 420 : 280);
      const f1 = comboStep === 1 ? 180 : (comboStep === 2 ? 820 : 540);
      osc.frequency.setValueAtTime(f0, now);
      osc.frequency.exponentialRampToValueAtTime(f1, now + dur);
      og.gain.setValueAtTime(0.22, now);
      og.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(og); og.connect(this.master);
      osc.start(now); osc.stop(now + dur + 0.02);
      return;
    }

    if (kind === 'hit' || kind === 'crit') {
      const sub = this.ctx.createOscillator();
      const sg = this.ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(kind === 'crit' ? 210 : 165, now);
      sub.frequency.exponentialRampToValueAtTime(38, now + 0.12);
      sg.gain.setValueAtTime(kind === 'crit' ? 0.58 : 0.40, now);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      sub.connect(sg); sg.connect(this.master);
      sub.start(now); sub.stop(now + 0.15);
      this._trackVoice(now + 0.15, sg);

      // Crisp 45ms Diablo-style blade impact noise transient
      const tr = this.ctx.createBufferSource();
      tr.buffer = this.sharedNoiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(kind === 'crit' ? 2200 : 1800, now);
      bp.frequency.exponentialRampToValueAtTime(580, now + 0.045);
      bp.Q.value = 1.4;
      const tg = this.ctx.createGain();
      tg.gain.setValueAtTime(kind === 'crit' ? 0.42 : 0.28, now);
      tg.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      tr.connect(bp); bp.connect(tg); tg.connect(this.master);
      tr.start(now, Math.random() * 1.2, 0.055);
      this._trackVoice(now + 0.06, tg);

      if (kind === 'crit') {
        const ping = this.ctx.createOscillator();
        const pg = this.ctx.createGain();
        ping.type = 'triangle';
        ping.frequency.setValueAtTime(920, now);
        ping.frequency.exponentialRampToValueAtTime(1580, now + 0.15);
        pg.gain.setValueAtTime(0.30, now);
        pg.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
        ping.connect(pg); pg.connect(this.master);
        ping.start(now); ping.stop(now + 0.18);
        this._trackVoice(now + 0.18, pg);
      }
      return;
    }

    if (kind === 'guard_clang') {
      [620, 945].forEach((f) => {
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'square';
        o.frequency.setValueAtTime(f, now);
        o.frequency.exponentialRampToValueAtTime(f * 0.72, now + 0.14);
        g.gain.setValueAtTime(0.15, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        o.connect(g); g.connect(this.master);
        o.start(now); o.stop(now + 0.16);
      });
      return;
    }

    if (kind === 'just_parry') {
      // Momentary 0.14s BGM sidechain ducking for explosive parry catharsis
      if (this.bgmMaster) {
        const bg = this.bgmMaster.gain;
        bg.cancelScheduledValues(now);
        bg.setValueAtTime(0.12, now);
        bg.linearRampToValueAtTime(0.44, now + 0.16);
      }
      [1318.5, 1975.5, 2637.0, 3951.0].forEach((f, idx) => {
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = idx < 2 ? 'sine' : 'triangle';
        o.frequency.setValueAtTime(f, now);
        g.gain.setValueAtTime(idx === 0 ? 0.34 : (idx === 1 ? 0.24 : 0.12), now);
        g.gain.exponentialRampToValueAtTime(0.001, now + (idx < 2 ? 0.44 : 0.26));
        o.connect(g); g.connect(this.master);
        o.start(now); o.stop(now + 0.46);
        this._trackVoice(now + 0.46, g);
      });
      const sub = this.ctx.createOscillator();
      const sg = this.ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(195, now);
      sub.frequency.exponentialRampToValueAtTime(36, now + 0.22);
      sg.gain.setValueAtTime(0.58, now);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      sub.connect(sg); sg.connect(this.master);
      sub.start(now); sub.stop(now + 0.25);
      this._trackVoice(now + 0.25, sg);
      return;
    }

    if (kind === 'sea_burst' || kind === 'forge_anvil' || kind === 'frost_shatter' || kind === 'void_warp') {
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.sharedNoiseBuf;
      const flt = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      let dur = 0.28;
      if (kind === 'sea_burst') {
        flt.type = 'lowpass'; flt.frequency.setValueAtTime(950, now); flt.frequency.exponentialRampToValueAtTime(180, now + dur);
        g.gain.setValueAtTime(0.45, now);
      } else if (kind === 'forge_anvil') {
        flt.type = 'bandpass'; flt.frequency.setValueAtTime(2400, now); flt.Q.value = 4.5;
        g.gain.setValueAtTime(0.42, now);
        const o = this.ctx.createOscillator(), og = this.ctx.createGain();
        o.type = 'square'; o.frequency.setValueAtTime(840, now); o.frequency.exponentialRampToValueAtTime(520, now + 0.26);
        og.gain.setValueAtTime(0.18, now); og.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        o.connect(og); og.connect(this.master); o.start(now); o.stop(now + 0.3);
      } else if (kind === 'frost_shatter') {
        flt.type = 'highpass'; flt.frequency.setValueAtTime(3200, now);
        g.gain.setValueAtTime(0.36, now);
        [1760, 2349, 3136].forEach((f, i) => {
          const o = this.ctx.createOscillator(), og = this.ctx.createGain();
          o.type = 'sine'; o.frequency.setValueAtTime(f, now + i * 0.025);
          og.gain.setValueAtTime(0.16, now + i * 0.025); og.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
          o.connect(og); og.connect(this.master); o.start(now + i * 0.025); o.stop(now + 0.26);
        });
      } else {
        flt.type = 'bandpass'; flt.frequency.setValueAtTime(280, now); flt.frequency.exponentialRampToValueAtTime(2100, now + dur);
        g.gain.setValueAtTime(0.38, now);
      }
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      noise.connect(flt); flt.connect(g); g.connect(this.master);
      noise.start(now, Math.random() * 1.1, dur + 0.02);
      this._trackVoice(now + dur + 0.02, g);
      return;
    }

    if (kind === 'thunder') {
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.sharedNoiseBuf;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2800, now);
      lp.frequency.exponentialRampToValueAtTime(240, now + 0.32);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.55, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      noise.connect(lp); lp.connect(g); g.connect(this.master);
      noise.start(now, Math.random() * 1.2, 0.35);
      return;
    }

    if (kind === 'bell_pad') {
      [587.33, 880, 1174.66].forEach((f, i) => {
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f, now);
        g.gain.setValueAtTime(0.18 / (i + 1), now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
        o.connect(g); g.connect(this.master);
        o.start(now); o.stop(now + 0.58);
      });
      return;
    }

    if (kind === 'star_shard') {
      [659.25, 880, 1174.66, 1318.51].forEach((f, idx) => {
        const t = now + idx * 0.08;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.22, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
        o.connect(g); g.connect(this.master);
        o.start(t); o.stop(t + 0.58);
      });
      return;
    }

    if (kind === 'pet_chime') {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(1046.5, now);
      o.frequency.exponentialRampToValueAtTime(1318.5, now + 0.14);
      g.gain.setValueAtTime(0.10, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      o.connect(g); g.connect(this.master);
      o.start(now); o.stop(now + 0.2);
      return;
    }

    if (kind === 'dawn_wave') {
      [293.66, 440, 587.33, 739.99, 880].forEach((f, idx) => {
        const t = now + idx * 0.06;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.20, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.9);
        o.connect(g); g.connect(this.master);
        o.start(t); o.stop(t + 0.95);
      });
    }
  }

  play(name, volume = 0.6) {
    if (this.muted || this.bgPaused || this.shuttingDown || (typeof document !== 'undefined' && document.hidden)) return;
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
    // Diablo x Mario Wonder Tactile Synth Cues (Map Footstep, Waypoint Portal, Rune Equip, Legendary Chime)
    if (name === 'mapStep') {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(145 + Math.random() * 25, now);
      o.frequency.exponentialRampToValueAtTime(52, now + 0.065);
      g.gain.setValueAtTime(volume * 0.28, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      o.connect(g); g.connect(dest);
      o.start(now); o.stop(now + 0.075);
      return;
    }
    if (name === 'waypoint') {
      [293.66, 440, 587.33, 880].forEach((f, idx) => {
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = idx % 2 === 0 ? 'sine' : 'triangle';
        const st = now + idx * 0.055;
        o.frequency.setValueAtTime(f, st);
        g.gain.setValueAtTime(0.001, st);
        g.gain.linearRampToValueAtTime(volume * 0.22, st + 0.04);
        g.gain.exponentialRampToValueAtTime(0.001, st + 0.42);
        o.connect(g); g.connect(dest);
        o.start(st); o.stop(st + 0.44);
      });
      return;
    }
    if (name === 'runeEquip') {
      // Heavy iron socket thud + crystalline gothic harmonic
      [110, 523.25, 783.99].forEach((f, idx) => {
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = idx === 0 ? 'sawtooth' : 'triangle';
        const st = now + idx * 0.04;
        o.frequency.setValueAtTime(f, st);
        if (idx === 0) o.frequency.exponentialRampToValueAtTime(55, st + 0.14);
        g.gain.setValueAtTime(volume * (idx === 0 ? 0.30 : 0.20), st);
        g.gain.exponentialRampToValueAtTime(0.001, st + (idx === 0 ? 0.16 : 0.36));
        o.connect(g); g.connect(dest);
        o.start(st); o.stop(st + 0.38);
      });
      return;
    }
    if (name === 'legendaryDrop') {
      // Iconic Diablo crystalline bell chime
      [587.33, 880, 1174.66, 1760].forEach((f, idx) => {
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'sine';
        const st = now + idx * 0.045;
        o.frequency.setValueAtTime(f, st);
        g.gain.setValueAtTime(volume * 0.22, st);
        g.gain.exponentialRampToValueAtTime(0.001, st + 0.62);
        o.connect(g); g.connect(dest);
        o.start(st); o.stop(st + 0.65);
      });
      return;
    }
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

  // === GROTESQUE INSTRUMENT SYNTH VOICES (Connected to this.trackGain) ===
  _playOrgan(time, freq, dur, vol = 0.085, cutoff = 1400, detuneCents = 7) {
    if (!freq || freq <= 0) return;
    const ctx = this.ctx;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(cutoff, time);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.035);
    g.gain.setValueAtTime(vol * 0.85, Math.max(time + 0.04, time + dur - 0.06));
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    o1.type = 'sawtooth';
    o2.type = 'sawtooth';
    o1.frequency.setValueAtTime(freq, time);
    o2.frequency.setValueAtTime(freq, time);
    o1.detune.setValueAtTime(-detuneCents, time);
    o2.detune.setValueAtTime(detuneCents, time);

    o1.connect(lp); o2.connect(lp);
    lp.connect(g); g.connect(this.trackGain);
    o1.start(time); o2.start(time);
    o1.stop(time + dur + 0.03); o2.stop(time + dur + 0.03);
    this._trackVoice(time + dur + 0.03, g);
  }

  _playPluck(time, freq, dur, vol = 0.095, wave = 'triangle', cutoff = 1800, detuneCents = 0) {
    if (!freq || freq <= 0) return;
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const g = ctx.createGain();
    o.type = wave;
    o.frequency.setValueAtTime(freq, time);
    if (detuneCents) o.detune.setValueAtTime(detuneCents, time);

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(cutoff, time);
    lp.frequency.exponentialRampToValueAtTime(Math.max(240, cutoff * 0.25), time + dur);

    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    o.connect(lp); lp.connect(g); g.connect(this.trackGain);
    o.start(time); o.stop(time + dur + 0.03);
    this._trackVoice(time + dur + 0.03, g);
  }

  _playBass(time, freq, dur, vol = 0.14, wave = 'sawtooth', cutoff = 420) {
    if (!freq || freq <= 0) return;
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const g = ctx.createGain();
    o.type = wave;
    o.frequency.setValueAtTime(freq, time);

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(cutoff, time);
    lp.frequency.exponentialRampToValueAtTime(Math.max(110, cutoff * 0.45), time + dur);

    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    o.connect(lp); lp.connect(g); g.connect(this.trackGain);
    o.start(time); o.stop(time + dur + 0.03);
    this._trackVoice(time + dur + 0.03, g);
  }

  _playBell(time, freq, dur = 2.6, vol = 0.11, detuneCents = -11) {
    if (!freq || freq <= 0) return;
    const ctx = this.ctx;
    const ratios = [1.0, 2.0, 2.756];
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    g.connect(this.trackGain);

    ratios.forEach((r, idx) => {
      const o = ctx.createOscillator();
      const pg = ctx.createGain();
      o.type = idx === 0 ? 'sine' : 'triangle';
      o.frequency.setValueAtTime(freq * r, time);
      o.detune.setValueAtTime(detuneCents * (idx + 1) * 0.6, time);
      pg.gain.value = idx === 0 ? 1.0 : (idx === 1 ? 0.38 : 0.22);
      o.connect(pg); pg.connect(g);
      o.start(time); o.stop(time + dur + 0.05);
    });
    this._trackVoice(time + dur + 0.05, g);
  }

  _playPerc(time, kind, vol = 0.14) {
    const ctx = this.ctx;
    if (kind === 'timpani' || kind === 'heartbeat') {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      const f0 = kind === 'heartbeat' ? 66 : 108;
      const f1 = kind === 'heartbeat' ? 38 : 42;
      const dur = kind === 'heartbeat' ? 0.18 : 0.24;
      o.frequency.setValueAtTime(f0, time);
      o.frequency.exponentialRampToValueAtTime(f1, time + dur);
      g.gain.setValueAtTime(vol, time);
      g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
      o.connect(g); g.connect(this.trackGain);
      o.start(time); o.stop(time + dur + 0.02);
      this._trackVoice(time + dur + 0.02, g);
      return;
    }
    if (!this.sharedNoiseBuf) return;
    const src = ctx.createBufferSource();
    src.buffer = this.sharedNoiseBuf;
    const flt = ctx.createBiquadFilter();
    const g = ctx.createGain();
    let dur = 0.07;
    if (kind === 'clock_tick') {
      flt.type = 'bandpass'; flt.frequency.setValueAtTime(2600, time); flt.Q.value = 5.5;
      dur = 0.04;
    } else if (kind === 'clock_tock') {
      flt.type = 'bandpass'; flt.frequency.setValueAtTime(1650, time); flt.Q.value = 5.0;
      dur = 0.045;
    } else if (kind === 'chain') {
      flt.type = 'highpass'; flt.frequency.setValueAtTime(3400, time);
      dur = 0.09;
    } else {
      // anvil / snare
      flt.type = 'bandpass'; flt.frequency.setValueAtTime(1400, time); flt.Q.value = 1.8;
      dur = 0.11;
    }
    g.gain.setValueAtTime(vol, time);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    src.connect(flt); flt.connect(g); g.connect(this.trackGain);
    src.start(time, Math.random() * 1.3, dur);
    this._trackVoice(time + dur + 0.02, g);
  }

  // === PERSISTENT AMBIENT POOL PRESETS PER TRACK ===
  _applyAmbientPreset(mode) {
    if (!this.pool || !this.ctx) return;
    const now = this.ctx.currentTime;
    const p = this.pool;
    const presets = {
      title:      { d1: 36.71, d2: 55.00, dg: 0.11, c1: 146.83, c2: 220.00, cbp: 520, cg: 0.045, wbp: 340, wg: 0.026, del: 0.30, rev: 0.30 },
      story:      { d1: 55.00, d2: 82.41, dg: 0.06, c1: 220.00, c2: 261.63, cbp: 640, cg: 0.038, wbp: 420, wg: 0.012, del: 0.28, rev: 0.28 },
      stage1:     { d1: 36.71, d2: 55.00, dg: 0.08, c1: 146.83, c2: 174.61, cbp: 560, cg: 0.028, wbp: 360, wg: 0.015, del: 0.24, rev: 0.24 },
      stage2:     { d1: 34.65, d2: 49.00, dg: 0.11, c1: 138.59, c2: 196.00, cbp: 460, cg: 0.030, wbp: 260, wg: 0.018, del: 0.28, rev: 0.26 },
      stage3:     { d1: 41.20, d2: 61.74, dg: 0.08, c1: 164.81, c2: 246.94, cbp: 780, cg: 0.036, wbp: 540, wg: 0.022, del: 0.30, rev: 0.28 },
      stage4:     { d1: 32.70, d2: 49.00, dg: 0.12, c1: 130.81, c2: 155.56, cbp: 620, cg: 0.048, wbp: 320, wg: 0.020, del: 0.26, rev: 0.26 },
      world2_sky:   { d1: 43.65, d2: 65.41, dg: 0.09, c1: 174.61, c2: 261.63, cbp: 820, cg: 0.040, wbp: 680, wg: 0.028, del: 0.30, rev: 0.30 },
      world3_sea:   { d1: 30.87, d2: 46.25, dg: 0.11, c1: 123.47, c2: 185.00, cbp: 420, cg: 0.042, wbp: 240, wg: 0.024, del: 0.36, rev: 0.34 },
      world4_forge: { d1: 36.71, d2: 55.00, dg: 0.13, c1: 146.83, c2: 207.65, cbp: 580, cg: 0.036, wbp: 380, wg: 0.018, del: 0.22, rev: 0.24 },
      world5_frost: { d1: 41.20, d2: 61.74, dg: 0.08, c1: 164.81, c2: 246.94, cbp: 960, cg: 0.044, wbp: 760, wg: 0.028, del: 0.34, rev: 0.32 },
      world6_void:  { d1: 32.70, d2: 46.25, dg: 0.13, c1: 130.81, c2: 196.00, cbp: 720, cg: 0.052, wbp: 480, wg: 0.022, del: 0.34, rev: 0.34 },
      shop:       { d1: 55.00, d2: 82.41, dg: 0.04, c1: 220.00, c2: 277.18, cbp: 480, cg: 0.018, wbp: 920, wg: 0.022, del: 0.22, rev: 0.22 },
      wonder:     { d1: 65.41, d2: 92.50, dg: 0.06, c1: 261.63, c2: 311.13, cbp: 920, cg: 0.028, wbp: 700, wg: 0.010, del: 0.36, rev: 0.22 },
      boss_mid:   { d1: 38.89, d2: 58.27, dg: 0.10, c1: 155.56, c2: 185.00, cbp: 680, cg: 0.042, wbp: 420, wg: 0.014, del: 0.24, rev: 0.24 },
      boss_final: { d1: 32.70, d2: 49.00, dg: 0.12, c1: 130.81, c2: 196.00, cbp: 740, cg: 0.052, wbp: 360, wg: 0.018, del: 0.24, rev: 0.26 },
      gameover:   { d1: 30.87, d2: 46.25, dg: 0.10, c1: 123.47, c2: 146.83, cbp: 420, cg: 0.032, wbp: 300, wg: 0.025, del: 0.30, rev: 0.32 },
      ending:     { d1: 73.42, d2: 110.00, dg: 0.05, c1: 293.66, c2: 369.99, cbp: 840, cg: 0.032, wbp: 620, wg: 0.008, del: 0.26, rev: 0.28 }
    };
    const pr = presets[mode] || presets.stage1;
    p.drone1.frequency.setTargetAtTime(pr.d1, now, 0.25);
    p.drone2.frequency.setTargetAtTime(pr.d2, now, 0.25);
    p.droneGain.gain.setTargetAtTime(pr.dg, now, 0.25);
    p.choir1.frequency.setTargetAtTime(pr.c1, now, 0.25);
    p.choir2.frequency.setTargetAtTime(pr.c2, now, 0.25);
    p.choirBP.frequency.setTargetAtTime(pr.cbp, now, 0.25);
    p.choirGain.gain.setTargetAtTime(pr.cg, now, 0.25);
    p.windBP.frequency.setTargetAtTime(pr.wbp, now, 0.25);
    p.windGain.gain.setTargetAtTime(pr.wg, now, 0.25);
    if (this.delaySend) this.delaySend.gain.setTargetAtTime(pr.del, now, 0.25);
    if (this.reverbSend) this.reverbSend.gain.setTargetAtTime(pr.rev, now, 0.25);
  }

  setStoryMood(mood) {
    this.storyMood = mood;
    if (this.bgmMode !== 'story' || !this.pool || !this.ctx) return;
    const now = this.ctx.currentTime;
    if (mood === 'eclipse') {
      this.pool.drone1.frequency.setTargetAtTime(38.89, now, 0.18); // D#1
      this.pool.drone2.frequency.setTargetAtTime(55.00, now, 0.18); // tritone tension
      this.pool.droneGain.gain.setTargetAtTime(0.14, now, 0.18);
      this.pool.choirGain.gain.setTargetAtTime(0.055, now, 0.18);
    } else if (mood === 'resolve') {
      this.pool.drone1.frequency.setTargetAtTime(55.00, now, 0.25);
      this.pool.drone2.frequency.setTargetAtTime(82.41, now, 0.25);
      this.pool.droneGain.gain.setTargetAtTime(0.09, now, 0.25);
      this.pool.choirGain.gain.setTargetAtTime(0.045, now, 0.25);
    } else {
      this.pool.drone1.frequency.setTargetAtTime(55.00, now, 0.25);
      this.pool.drone2.frequency.setTargetAtTime(82.41, now, 0.25);
      this.pool.droneGain.gain.setTargetAtTime(0.05, now, 0.25);
      this.pool.choirGain.gain.setTargetAtTime(0.03, now, 0.25);
    }
  }

  // Boss Phase Escalation (P2 speed boost, Final Boss P3 0.5s dramatic silence + +1 semitone C# Minor!)
  setBossPhase(phase) {
    if (this.bgmPhase === phase) return;
    this.bgmPhase = phase;
    if (!this.ctx || !this.trackGain) return;
    const now = this.ctx.currentTime;

    if (this.bgmMode === 'boss_final' && phase === 3) {
      // 0.5s dramatic silence then C# Minor (+1 semitone) explosion!
      const g = this.trackGain.gain;
      g.cancelScheduledValues(now);
      g.setValueAtTime(Math.max(0.0001, g.value), now);
      g.linearRampToValueAtTime(0.0001, now + 0.08);
      g.setValueAtTime(0.0001, now + 0.52);
      g.linearRampToValueAtTime(1.0, now + 0.65);
      if (this.pool) {
        this.pool.drone1.frequency.setTargetAtTime(34.65, now + 0.52, 0.1); // C#1
        this.pool.drone2.frequency.setTargetAtTime(51.91, now + 0.52, 0.1); // G#1
        this.pool.choir1.frequency.setTargetAtTime(138.59, now + 0.52, 0.1);
        this.pool.choir2.frequency.setTargetAtTime(207.65, now + 0.52, 0.1);
      }
      this.nextNoteTime = Math.max(this.nextNoteTime, now + 0.54);
    }
  }

  // Standard Track #13: Purification Jingle (Picardy 3rd resolution + Pet signature chime)
  playPurifyJingle(petId = 'belli') {
    if (this.muted || this.bgPaused || this.shuttingDown || (typeof document !== 'undefined' && document.hidden)) return;
    this.unlock();
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    const notes = [293.66, 349.23, 440.0, 369.99, 440.0, 587.33, 739.99];
    const times = [0.0, 0.22, 0.44, 0.82, 1.05, 1.32, 1.68];
    notes.forEach((f, idx) => {
      const t = now + times[idx];
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = idx >= 3 ? 'triangle' : 'sine';
      o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(idx >= 3 ? 0.22 : 0.16, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + (idx === notes.length - 1 ? 1.8 : 0.55));
      o.connect(g); g.connect(this.master);
      o.start(t); o.stop(t + 1.9);
    });
    // Pet signature tail chime
    const tail = now + 2.25;
    const sigFreqs = petId === 'bony' ? [620, 930] : (petId === 'lulu' ? [784, 1174.66] : [1046.5, 1567.98]);
    sigFreqs.forEach((f, i) => {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f, tail + i * 0.14);
      g.gain.setValueAtTime(0.18, tail + i * 0.14);
      g.gain.exponentialRampToValueAtTime(0.001, tail + i * 0.14 + 0.9);
      o.connect(g); g.connect(this.master);
      o.start(tail + i * 0.14); o.stop(tail + i * 0.14 + 0.95);
    });
  }

  _getStepDuration(mode) {
    let bpm = {
      title: 68, story: 72, stage1: 108, stage2: 114, stage3: 124,
      stage4: 132, world2_sky: 136, world3_sea: 102, world4_forge: 134, world5_frost: 112, world6_void: 144,
      shop: 82, wonder: 146, boss_mid: 142,
      boss_final: 148, gameover: 56, ending: 84
    }[mode] || 108;

    if (mode === 'boss_mid' && this.bgmPhase >= 2) bpm = 154;
    if (mode === 'boss_final') {
      if (this.bgmPhase === 2) bpm = 156;
      else if (this.bgmPhase >= 3) bpm = 164;
    }
    // Eighth-note step duration
    return (60 / bpm) / 2;
  }

  _scheduleStep(mode, step, time) {
    const stepDur = this._getStepDuration(mode);
    const i16 = step % 16;
    const i8 = step % 8;

    if (mode === 'title') {
      // D Phrygian (68 BPM) — eerie gothic harpsichord + detuned cathedral bell
      const arp = [146.83, 220.0, 293.66, 311.13, 293.66, 220.0, 233.08, 220.0,
                   146.83, 220.0, 293.66, 349.23, 311.13, 293.66, 220.0, 0];
      if (arp[i16]) this._playPluck(time, arp[i16], stepDur * 1.9, 0.08, 'triangle', 1500, -5);
      if (i16 === 0) this._playBell(time, 146.83, 3.6, 0.11, -11);
      if (i16 === 8) this._playOrgan(time, 155.56, stepDur * 3.5, 0.045, 700, 9);
      return;
    }

    if (mode === 'story') {
      // 3/4 Music Box: calm (A Minor) -> eclipse (D# Dim7 detuned -38c + heartbeat) -> resolve (D Minor noble)
      const i12 = step % 12;
      if (this.storyMood === 'eclipse') {
        const dim = [311.13, 369.99, 440.0, 523.25, 440.0, 369.99, 311.13, 0, 261.63, 311.13, 293.66, 0];
        if (dim[i12]) this._playPluck(time, dim[i12], stepDur * 1.6, 0.09, 'sine', 1600, -38);
        if (i12 % 4 === 0) this._playPerc(time, 'heartbeat', 0.22);
        if (i12 % 4 === 1) this._playPerc(time, 'heartbeat', 0.14);
        if (i12 === 0) this._playBell(time, 155.56, 2.8, 0.10, -18);
      } else if (this.storyMood === 'resolve') {
        const res = [293.66, 440.0, 349.23, 523.25, 440.0, 329.63, 293.66, 349.23, 440.0, 587.33, 523.25, 440.0];
        this._playPluck(time, res[i12], stepDur * 1.7, 0.085, 'triangle', 1800, -3);
        if (i12 % 6 === 0) this._playOrgan(time, i12 === 0 ? 146.83 : 110.0, stepDur * 5.2, 0.055, 950, 6);
      } else {
        const calm = [440.0, 329.63, 261.63, 246.94, 329.63, 440.0, 523.25, 440.0, 329.63, 293.66, 329.63, 0];
        if (calm[i12]) this._playPluck(time, calm[i12], stepDur * 2.0, 0.08, 'sine', 2100, -6);
        if (i12 === 0) this._playBass(time, 110.0, stepDur * 5.5, 0.06, 'triangle', 320);
      }
      return;
    }

    if (mode === 'stage1') {
      // D Harmonic Minor (108 BPM) — Somber Gothic Cathedral Pipe Organ & Cello
      const bass = [73.42, 0, 73.42, 87.31, 82.41, 0, 73.42, 58.27, 55.0, 0, 55.0, 69.30, 73.42, 65.41, 58.27, 55.0];
      const lead = [293.66, 0, 349.23, 440.0, 392.0, 349.23, 329.63, 0, 293.66, 277.18, 293.66, 349.23, 440.0, 466.16, 440.0, 0];
      if (bass[i16]) this._playBass(time, bass[i16], stepDur * 1.4, 0.13, 'sawtooth', 360);
      if (lead[i16]) this._playOrgan(time, lead[i16], stepDur * 1.7, 0.072, 1350, 7);
      if (i16 % 4 === 2) this._playPluck(time, (lead[i16] || 293.66) * 2, stepDur * 0.9, 0.045, 'triangle', 1900, -4);
      if (i16 === 0) this._playBell(time, 146.83, 2.8, 0.085, -10);
      if (i16 % 8 === 0) this._playPerc(time, 'timpani', 0.12);
      return;
    }

    if (mode === 'stage2') {
      // C# Phrygian Dominant (114 BPM) — Blood Catacombs Tritone & Clanking Chains
      const bass = [69.30, 69.30, 73.42, 69.30, 98.00, 87.31, 73.42, 69.30,
                    69.30, 0, 103.83, 98.00, 87.31, 73.42, 69.30, 61.74];
      const riff = [277.18, 293.66, 349.23, 392.00, 349.23, 293.66, 277.18, 246.94,
                    277.18, 0, 349.23, 392.00, 415.30, 392.00, 349.23, 0];
      if (bass[i16]) this._playBass(time, bass[i16], stepDur * 1.25, 0.15, 'sawtooth', 410);
      if (riff[i16]) this._playOrgan(time, riff[i16], stepDur * 1.2, 0.068, 1200, 11);
      if (i16 % 4 === 2) this._playPerc(time, 'chain', 0.09);
      if (i16 % 4 === 0) this._playPerc(time, 'timpani', 0.14);
      if (i16 === 4 || i16 === 12) this._playPluck(time, 739.99, stepDur * 0.6, 0.04, 'sine', 2200, 12); // cave drip
      return;
    }

    if (mode === 'stage3') {
      // E Minor / Whole-Tone 6/8 (124 BPM) — Weeping Bell Spire Clockwork Waltz!
      const i12 = step % 12;
      const waltzBass = [82.41, 123.47, 164.81, 196.00, 185.00, 123.47,
                         82.41, 123.47, 155.56, 185.00, 146.83, 123.47];
      const spiral = [329.63, 392.00, 493.88, 523.25, 622.25, 659.25,
                      587.33, 523.25, 493.88, 466.16, 392.00, 0];
      if (waltzBass[i12]) this._playBass(time, waltzBass[i12], stepDur * 1.35, 0.12, 'triangle', 460);
      if (spiral[i12]) this._playOrgan(time, spiral[i12], stepDur * 1.3, 0.068, 1550, 9);
      // Signature Clockwork Tick-Tock Percussion!
      this._playPerc(time, i12 % 2 === 0 ? 'clock_tick' : 'clock_tock', i12 % 3 === 0 ? 0.10 : 0.06);
      if (i12 === 0 && (step % 24 === 0)) this._playBell(time, 164.81, 3.0, 0.095, -13);
      return;
    }

    if (mode === 'stage4') {
      // C Minor / Locrian (132 BPM) — Chaos Altar of the Eclipse War March + Princess High Bell!
      const bass = [65.41, 65.41, 65.41, 69.30, 65.41, 92.50, 87.31, 77.78,
                    65.41, 65.41, 98.00, 92.50, 87.31, 77.78, 73.42, 69.30];
      const lead = [261.63, 311.13, 392.00, 369.99, 349.23, 311.13, 293.66, 261.63,
                    523.25, 493.88, 466.16, 392.00, 369.99, 349.23, 311.13, 0];
      if (bass[i16]) this._playBass(time, bass[i16], stepDur * 1.15, 0.15, 'sawtooth', 450);
      if (lead[i16]) this._playOrgan(time, lead[i16], stepDur * 1.3, 0.075, 1600, 8);
      if (i16 % 4 === 0) this._playPerc(time, 'timpani', 0.17);
      if (i16 % 4 === 2) this._playPerc(time, 'anvil', 0.08);
      // Distant Princess Seraphina silver chime echoing from the altar
      if (i16 === 0) this._playPluck(time, 783.99, stepDur * 3.0, 0.055, 'sine', 2600, 0);
      if (i16 === 8) this._playPluck(time, 1046.50, stepDur * 3.0, 0.05, 'sine', 2600, 0);
      return;
    }

    if (mode === 'world2_sky') {
      // F Minor Heroic Storm Flight (136 BPM) — Soaring Organ + Wind Arpeggios + War Timpani
      const bass = [87.31, 87.31, 103.83, 87.31, 116.54, 103.83, 98.00, 87.31,
                    87.31, 87.31, 130.81, 116.54, 103.83, 98.00, 87.31, 77.78];
      const lead = [349.23, 415.30, 523.25, 466.16, 415.30, 392.00, 349.23, 0,
                    523.25, 587.33, 622.25, 523.25, 466.16, 415.30, 392.00, 349.23];
      if (bass[i16]) this._playBass(time, bass[i16], stepDur * 1.1, 0.14, 'sawtooth', 460);
      if (lead[i16]) this._playOrgan(time, lead[i16], stepDur * 1.35, 0.075, 1700, 8);
      if (i16 % 4 === 0) this._playPerc(time, 'timpani', 0.15);
      if (i16 % 4 === 2) this._playPluck(time, (lead[i16] || 349.23) * 2, stepDur * 0.8, 0.045, 'triangle', 2200, -4);
      return;
    }

    if (mode === 'world3_sea') {
      // B Phrygian Abyssal Depths (102 BPM) — Deep Pulsing Sub-Bass + Haunting Sonar Bells
      const bass = [61.74, 0, 61.74, 65.41, 73.42, 0, 65.41, 61.74,
                    55.00, 0, 61.74, 73.42, 82.41, 73.42, 65.41, 0];
      const sonar = [246.94, 0, 261.63, 329.63, 0, 293.66, 261.63, 0,
                     246.94, 329.63, 392.00, 369.99, 329.63, 0, 261.63, 0];
      if (bass[i16]) this._playBass(time, bass[i16], stepDur * 1.8, 0.14, 'sine', 280);
      if (sonar[i16]) this._playPluck(time, sonar[i16], stepDur * 2.2, 0.075, 'sine', 1500, -9);
      if (i16 === 0 || i16 === 8) this._playBell(time, 123.47, 3.4, 0.10, -14);
      if (i16 % 8 === 4) this._playPerc(time, 'heartbeat', 0.16);
      return;
    }

    if (mode === 'world4_forge') {
      // D Locrian Hellforge Industrial March (134 BPM) — Heavy Anvil Clangs + Chains + Sawtooth Riff
      const bass = [73.42, 73.42, 77.78, 73.42, 98.00, 92.50, 77.78, 73.42,
                    73.42, 73.42, 110.00, 103.83, 98.00, 92.50, 77.78, 73.42];
      const riff = [293.66, 311.13, 349.23, 392.00, 349.23, 311.13, 293.66, 0,
                    440.00, 415.30, 392.00, 349.23, 311.13, 293.66, 277.18, 0];
      this._playBass(time, bass[i16], stepDur * 1.0, 0.16, 'sawtooth', 440);
      if (riff[i16]) this._playOrgan(time, riff[i16], stepDur * 1.05, 0.072, 1300, 12);
      if (i16 % 4 === 0) this._playPerc(time, 'timpani', 0.17);
      if (i16 % 4 === 2) this._playPerc(time, 'anvil', 0.14);
      if (i16 % 8 === 6) this._playPerc(time, 'chain', 0.11);
      return;
    }

    if (mode === 'world5_frost') {
      // E Harmonic Minor Frost Cathedral (112 BPM) — Crystalline Ice Chimes + Solemn Choir Organ
      const bass = [82.41, 0, 82.41, 98.00, 92.50, 0, 82.41, 73.42,
                    65.41, 0, 73.42, 82.41, 98.00, 92.50, 82.41, 0];
      const ice = [659.25, 493.88, 523.25, 659.25, 783.99, 659.25, 622.25, 493.88,
                   659.25, 783.99, 987.77, 783.99, 659.25, 622.25, 523.25, 493.88];
      if (bass[i16]) this._playBass(time, bass[i16], stepDur * 1.6, 0.12, 'triangle', 340);
      this._playPluck(time, ice[i16], stepDur * 1.5, 0.068, 'sine', 2900, 0);
      if (i16 % 4 === 0) this._playOrgan(time, ice[i16] * 0.5, stepDur * 3.2, 0.06, 1200, 6);
      if (i16 === 0) this._playBell(time, 329.63, 2.8, 0.075, -5);
      return;
    }

    if (mode === 'world6_void') {
      // C# Diminished / Cosmic Eclipse Finale (144 BPM) — Astral Synth Choir + Double Drums + Bell
      const bass = [69.30, 69.30, 82.41, 69.30, 98.00, 92.50, 82.41, 69.30,
                    69.30, 69.30, 103.83, 98.00, 92.50, 82.41, 77.78, 69.30];
      const lead = [277.18, 329.63, 392.00, 415.30, 554.37, 493.88, 415.30, 392.00,
                    554.37, 523.25, 493.88, 415.30, 392.00, 329.63, 311.13, 277.18];
      this._playBass(time, bass[i16], stepDur * 0.95, 0.16, 'sawtooth', 500);
      this._playOrgan(time, lead[i16], stepDur * 1.1, 0.082, 1850, 10);
      this._playPerc(time, i16 % 2 === 0 ? 'timpani' : 'anvil', i16 % 4 === 0 ? 0.16 : 0.08);
      if (i16 === 0 || i16 === 8) this._playBell(time, 277.18, 2.4, 0.09, -12);
      return;
    }

    if (mode === 'shop') {
      // A Dorian (82 BPM) — Tristram-inspired lonely sanctuary acoustic lute
      const lute = [110.0, 164.81, 246.94, 261.63, 329.63, 246.94, 196.00, 164.81,
                    92.50, 146.83, 220.00, 246.94, 293.66, 220.00, 185.00, 146.83];
      this._playPluck(time, lute[i16], stepDur * 2.2, 0.095, 'triangle', 1650, -2);
      if (i16 % 8 === 0) this._playBass(time, lute[i16] * 0.5, stepDur * 5.0, 0.07, 'sine', 240);
      return;
    }

    if (mode === 'wonder') {
      // Diminished / Chromatic (146 BPM) — Twisted Carnival Eclipse Organ
      const bass = [130.81, 155.56, 185.00, 220.00, 138.59, 164.81, 196.00, 233.08];
      const lead = [523.25, 493.88, 466.16, 440.00, 369.99, 440.00, 523.25, 622.25,
                    587.33, 554.37, 523.25, 466.16, 415.30, 466.16, 554.37, 659.25];
      const wob = Math.sin(step * 0.85) * 22;
      this._playBass(time, bass[i8], stepDur * 0.95, 0.13, 'sawtooth', 520);
      this._playOrgan(time, lead[i16], stepDur * 0.9, 0.068, 1900, wob);
      if (i16 % 2 === 0) this._playPerc(time, i16 % 4 === 0 ? 'timpani' : 'clock_tick', 0.11);
      return;
    }

    if (mode === 'boss_mid') {
      // D# Minor (142 -> P2 154 BPM) — Mid-Boss Tragedy & Fury
      const ost = [77.78, 77.78, 92.50, 77.78, 116.54, 110.00, 103.83, 92.50,
                   77.78, 77.78, 123.47, 116.54, 103.83, 92.50, 87.31, 77.78];
      const solo = [311.13, 369.99, 466.16, 493.88, 466.16, 415.30, 369.99, 349.23,
                    622.25, 587.33, 554.37, 466.16, 415.30, 369.99, 349.23, 311.13];
      this._playBass(time, ost[i16], stepDur * 0.95, 0.15, 'sawtooth', 480);
      this._playOrgan(time, solo[i16], stepDur * 1.05, 0.078, 1650, 9);
      if (i16 % 2 === 0) this._playPerc(time, i16 % 4 === 0 ? 'timpani' : 'anvil', 0.14);
      if (this.bgmPhase >= 2 && (i16 === 0 || i16 === 8)) {
        this._playBell(time, 311.13, 1.8, 0.085, -16);
      }
      return;
    }

    if (mode === 'boss_final') {
      // Lord Malakor: C Minor (P1 148, P2 156) -> C# Minor (+1 semitone, P3 164 BPM!)
      const mult = this.bgmPhase >= 3 ? Math.pow(2, 1 / 12) : 1.0;
      const bass = [65.41, 65.41, 98.00, 92.50, 87.31, 77.78, 73.42, 69.30,
                    65.41, 65.41, 103.83, 98.00, 92.50, 87.31, 77.78, 69.30];
      const lead = [261.63, 277.18, 311.13, 392.00, 369.99, 311.13, 293.66, 261.63,
                    523.25, 493.88, 466.16, 392.00, 369.99, 349.23, 311.13, 277.18];
      this._playBass(time, bass[i16] * mult, stepDur * 0.95, 0.16, 'sawtooth', 520);
      this._playOrgan(time, lead[i16] * mult, stepDur * 1.05, 0.082, 1850, 10);
      // Double-pedal war drums
      this._playPerc(time, i16 % 2 === 0 ? 'timpani' : 'anvil', i16 % 4 === 0 ? 0.17 : 0.09);
      if (this.bgmPhase >= 2 && i16 % 2 === 1) {
        this._playPluck(time, lead[i16] * 2 * mult, stepDur * 0.75, 0.05, 'sawtooth', 2200, 5);
      }
      if (i16 === 0) this._playBell(time, 130.81 * mult, 2.2, 0.095, -14);
      return;
    }

    if (mode === 'gameover') {
      // B Minor (56 BPM) — Single solemn descending lament, then quiet abyss drone remains
      if (step < 8) {
        const notes = [185.00, 0, 146.83, 0, 138.59, 0, 123.47, 0];
        if (notes[step]) {
          this._playOrgan(time, notes[step], stepDur * 2.2, 0.08, 900, 8);
          if (step === 0 || step === 6) this._playBell(time, 123.47, 4.2, 0.11, -12);
        }
      }
      return;
    }

    if (mode === 'ending') {
      // D Minor -> D Major (84 BPM, 3/4) — Pure 0-detune Music Box + Dawn Harp Leitmotif!
      const i12 = step % 12;
      const mel = [293.66, 369.99, 440.00, 587.33, 554.37, 440.00,
                   493.88, 440.00, 369.99, 329.63, 369.99, 440.00];
      const harp = [146.83, 220.00, 293.66, 185.00, 220.00, 293.66,
                    196.00, 246.94, 293.66, 110.00, 164.81, 220.00];
      this._playPluck(time, mel[i12], stepDur * 2.4, 0.095, 'sine', 2800, 0); // 0 detune pure dawn box!
      this._playPluck(time, harp[i12], stepDur * 2.0, 0.065, 'triangle', 1900, 0);
      if (i12 === 0) this._playBell(time, 587.33, 2.8, 0.06, 0);
    }
  }

  _startScheduler() {
    if (this.schedulerTimer) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    this.schedulerTimer = setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running' || !this.bgmMode) return;
      if (this.muted || this.bgPaused || this.shuttingDown) return;
      if (typeof document !== 'undefined' && document.hidden) return;
      const now = this.ctx.currentTime;
      if (this.nextNoteTime < now - 0.25) {
        this.nextNoteTime = now + 0.05;
      }
      const horizon = now + this.scheduleAheadTime;
      while (this.nextNoteTime < horizon) {
        this._scheduleStep(this.bgmMode, this.currentStep, this.nextNoteTime);
        this.nextNoteTime += this._getStepDuration(this.bgmMode);
        this.currentStep++;
      }
    }, this.lookaheadMs);
  }

  startBgm(mode = 'stage1', fadeInSec = 0.35) {
    if (this.shuttingDown) return;
    if (this.bgPaused || (typeof document !== 'undefined' && document.hidden)) {
      if (this.schedulerTimer) {
        clearInterval(this.schedulerTimer);
        this.schedulerTimer = null;
      }
      this.pendingMode = mode;
      return;
    }
    if (this.bgmMode === mode && this.schedulerTimer) return;
    if (!this.ctx || this.ctx.state !== 'running') {
      this.pendingMode = mode;
      return;
    }

    const now = this.ctx.currentTime;
    const g = this.trackGain.gain;

    // Clean fadeOut 0.45s -> switch -> fadeIn 0.35s (strictly outside delay feedback loop!)
    if (this.bgmMode && this.schedulerTimer) {
      this.stopBgm(false);
    }
    this.bgmMode = mode;
    this.bgmPhase = 1;
    this.currentStep = 0;
    this.gameoverPlayed = false;
    this.nextNoteTime = now + 0.08;

    this._applyAmbientPreset(mode);

    g.cancelScheduledValues(now);
    g.setValueAtTime(Math.max(0.0001, g.value), now);
    g.linearRampToValueAtTime(this.muted ? 0.0001 : 1.0, now + Math.max(0.15, fadeInSec));

    this._startScheduler();
  }

  stopBgm(fadeOut = true) {
    if (this.schedulerTimer) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    this.bgmMode = null;
    this.pendingMode = null;
    if (this.ctx && this.trackGain) {
      const now = this.ctx.currentTime;
      const g = this.trackGain.gain;
      g.cancelScheduledValues(now);
      g.setValueAtTime(Math.max(0.0001, g.value), now);
      if (fadeOut) g.linearRampToValueAtTime(0.0001, now + 0.45);
      else g.setValueAtTime(0.0001, now);
    }
  }

  pauseForBackground() {
    this.bgPaused = true;
    if (this.schedulerTimer) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      if (this.outputGain) {
        this.outputGain.gain.cancelScheduledValues(now);
        this.outputGain.gain.setValueAtTime(0.0, now);
      }
      if (this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {});
      }
    } catch (_) {}
  }

  resumeFromBackground() {
    if (this.shuttingDown) return;
    if (typeof document !== 'undefined' && document.hidden) return;
    const wasBgPaused = this.bgPaused;
    this.bgPaused = false;
    if (!this.ctx) return;
    if (!wasBgPaused && this.ctx.state === 'running') return;

    const finishResume = () => {
      if (this.bgPaused || this.shuttingDown || (typeof document !== 'undefined' && document.hidden)) return;
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      if (this.outputGain) {
        this.outputGain.gain.cancelScheduledValues(now);
        this.outputGain.gain.setValueAtTime(0.0001, now);
        this.outputGain.gain.linearRampToValueAtTime(1.0, now + 0.08);
      }
      if (this.pendingMode) {
        const m = this.pendingMode;
        this.pendingMode = null;
        this.startBgm(m, 0.35);
      } else if (this.bgmMode && !this.schedulerTimer) {
        this.nextNoteTime = now + 0.08;
        this._startScheduler();
      }
    };

    try {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().then(finishResume).catch(() => {});
      } else if (this.ctx.state === 'running') {
        finishResume();
      }
    } catch (_) {}
  }

  shutdown() {
    this.shuttingDown = true;
    this.bgPaused = true;
    this.stopBgm(false);
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      if (this.outputGain) {
        this.outputGain.gain.cancelScheduledValues(now);
        this.outputGain.gain.setValueAtTime(0.0, now);
      }
      if (this.pool) {
        ['drone1', 'drone2', 'choir1', 'choir2', 'windSrc'].forEach((k) => {
          try { if (this.pool[k]) this.pool[k].stop(); } catch (_) {}
        });
      }
      try { if (this.outputGain) this.outputGain.disconnect(); } catch (_) {}
      try { if (this.master) this.master.disconnect(); } catch (_) {}
      const ctxToClose = this.ctx;
      this.ctx = null;
      this.pool = null;
      this.master = null;
      this.outputGain = null;
      this.bgmMaster = null;
      this.trackGain = null;
      this.delaySend = null;
      this.reverbSend = null;
      this.unlocked = false;
      ctxToClose.close().catch(() => {});
    } catch (_) {}
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.ctx) {
      const now = this.ctx.currentTime;
      if (this.outputGain) {
        this.outputGain.gain.cancelScheduledValues(now);
        this.outputGain.gain.setTargetAtTime(this.muted ? 0.0 : 1.0, now, 0.03);
      }
      if (this.trackGain) {
        this.trackGain.gain.cancelScheduledValues(now);
        this.trackGain.gain.setTargetAtTime(this.muted ? 0.0001 : 1.0, now, 0.08);
      }
    }
    return this.muted;
  }
}

window.NopangAudio = NopangAudio;
