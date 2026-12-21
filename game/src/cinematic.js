// Super Nopang: Eclipse Wonderland — Dramatic 6-Shot Stage Intro Cinematic Engine (v2.0 — Pure Korean, i18n-Ready)
//   1. Establishing key-art push-in + volumetric god-rays + weather + letterbox + narration
//   2. Ink-brush dry-stroke title slam + dark gothic crimson crest seal (pure Korean)
//   3. Dutch-angle boss silhouette + concentration lines + lightning rim-light reveal
//   4. Diagonal split-panel cut-in + crisp Nopang portrait + animated cape + eye glint + silver star amulet
//   5. Afterimage dash + 2-frame impact flash + elemental sword ribbon + vertical Korean technique calligraphy
//   6. High-speed whip-pan -> "— 출 진 —" slam -> immediate stage gameplay

(function () {
  'use strict';

  const STAGES = [
    {
      code: '제1스테이지', emblem: '1장', name: '잿빛 대성당 외곽', key: 'cine_stage1', fallback: 'bg_stage1',
      boss: 'boss_valtor', bossName: '재의 종지기 발토르', bossLine: '"댕— 댕— ... 아무도... 들이지 마라!!"',
      narration: '붉은 일식이 내려앉은 밤 — 잿빛 대성당의 종이 녹아내렸다.',
      heroLine: '"공주님의 흔적은 저 너머에 있어. 길을 막는다면 — 베어낸다!"',
      tech: '흑기사 검술 · 제1형', techName: '월광 일섬', techVert: '월광일섬',
      sky: ['#05040a', '#1b1426'], tint: [150, 140, 200], accent: '#b9c6ff', accent2: '#ffffff',
      ribbon: [[150, 190, 255], [235, 245, 255]], weather: 'ash'
    },
    {
      code: '제2스테이지', emblem: '2장', name: '피의 지하묘지', key: 'cine_stage2', fallback: 'bg_stage2',
      boss: 'boss_morgoth', bossName: '뼈의 묘지기 모르고스', bossLine: '"그르륵... 누구도 이 묘지를 지나갈 수 없다!"',
      narration: '피와 뼈가 흐르는 지하의 강. 전우들의 원념이 쇠사슬처럼 엉켜 있다.',
      heroLine: '"모르고스 단장님... 그 저주의 사슬, 제가 끊어드리겠습니다!"',
      tech: '흑기사 검술 · 제2형', techName: '혈류 회선참', techVert: '혈류회선',
      sky: ['#030102', '#2a0a0c'], tint: [200, 40, 40], accent: '#ff5a4a', accent2: '#ffd2c2',
      ribbon: [[200, 20, 30], [255, 200, 180]], weather: 'drip'
    },
    {
      code: '제3스테이지', emblem: '3장', name: '통곡의 종탑', key: 'cine_stage3', fallback: 'bg_stage1',
      boss: 'boss_lunaris', bossName: '창백한 성가대장 루나리스', bossLine: '"아아아... 탑을 오르는 자는 — 떨어져라!!"',
      narration: '하늘까지 뻗은 통곡의 종탑. 바람이 비명처럼 울부짖는다.',
      heroLine: '"아무리 높아도 상관없어. 오르고, 또 오를 뿐이다!"',
      tech: '흑기사 검술 · 제3형', techName: '천공 승룡참', techVert: '천공승룡',
      sky: ['#07051a', '#2a1446'], tint: [170, 120, 255], accent: '#c9a2ff', accent2: '#f4ecff',
      ribbon: [[150, 90, 255], [240, 225, 255]], weather: 'feather'
    },
    {
      code: '최종 스테이지', emblem: '종장', name: '일식의 혼돈 성소', key: 'cine_stage4', fallback: 'bg_stage3',
      boss: 'boss_malakor', bossName: '사도 군주 말라코르', bossLine: '"낙인 찍힌 작은 벌레가... 기어이 여기까지 기어올랐구나!"',
      narration: '검은 태양이 세계를 삼키는 혼돈의 성소. 가시 제단 위에서 — 그녀가 기다린다.',
      heroLine: '"오래 기다리게 해서 미안해요, 공주님. 이 일격에 — 모든 것을 건다!"',
      tech: '흑기사 검술 · 최종형', techName: '여명 일식참', techVert: '여명일식',
      sky: ['#0a0204', '#4a0e10'], tint: [255, 80, 50], accent: '#ffb347', accent2: '#fff4c8',
      ribbon: [[255, 120, 30], [255, 245, 200]], weather: 'ember', princess: true
    },
    {
      code: '월드 2', emblem: '2막', name: '공중 용의 창공', key: 'bg_world2_sky', fallback: 'bg_world2_sky',
      boss: 'boss_azrakal', bossName: '천둥날개 고룡 아즈라칼', bossLine: '"크오오오!! 천 년의 폭풍을 잠재울 검이 네게 있느냐!"',
      narration: '구름 위 천공 성채를 가르는 고대 폭풍용. 번개가 휘몰아치는 창공의 결전이 시작된다.',
      heroLine: '"폭풍용의 등 위라도 두렵지 않아! 뇌전을 베고 하늘을 뚫겠어!"',
      tech: '흑기사 검술 · 창공형', techName: '창천 뇌룡참', techVert: '창천뇌룡',
      sky: ['#060a18', '#1c2a48'], tint: [140, 180, 255], accent: '#ffd27d', accent2: '#ffffff',
      ribbon: [[120, 180, 255], [255, 232, 160]], weather: 'ash'
    },
    {
      code: '월드 3', emblem: '3막', name: '심연의 혈해', key: 'bg_world3_abyss', fallback: 'bg_world3_abyss',
      boss: 'boss_kraken', bossName: '심연의 혈해 크라켄 칼리드', bossLine: '"쿠르르륵... 붉은 바다의 모든 영혼을 삼키리라!!"',
      narration: '개기일식의 피가 스며든 수몰 대성당. 심연에서 거대한 오징어 괴수가 깨어난다.',
      heroLine: '"성수 호흡의 가호와 함께 — 심연의 먹물을 회오리 검기로 찢어내겠어!"',
      tech: '흑기사 검술 · 심해형', techName: '심연 혈파참', techVert: '심연혈파',
      sky: ['#020a10', '#0a2b36'], tint: [80, 225, 245], accent: '#7ef2ff', accent2: '#e2fdff',
      ribbon: [[40, 195, 225], [210, 252, 255]], weather: 'drip'
    },
    {
      code: '월드 4', emblem: '4막', name: '태엽 지옥의 대장간', key: 'bg_world4_forge', fallback: 'bg_world4_forge',
      boss: 'boss_hephaisto', bossName: '지옥 대장장이 헤파이스토', bossLine: '"고도가 벼린 검인가? 내 지옥 모루 위에서 산산조각 내주마!!"',
      narration: '용암과 거대한 태엽, 영혼 쇠사슬이 맞물린 지옥의 대장간. 강철의 시험이 시작된다.',
      heroLine: '"그 어떤 지옥불도 내 대검을 녹일 순 없어! 사슬을 타고 돌파한다!"',
      tech: '흑기사 검술 · 연옥형', techName: '연옥 철추참', techVert: '연옥철추',
      sky: ['#0d0302', '#3d1006'], tint: [255, 130, 45], accent: '#ff9c47', accent2: '#fff0c2',
      ribbon: [[255, 95, 25], [255, 236, 165]], weather: 'ember'
    },
    {
      code: '월드 5', emblem: '5막', name: '서리빛 망자의 설원', key: 'bg_world5_frost', fallback: 'bg_world5_frost',
      boss: 'boss_azrakal', bossName: '사신군주 베르가르 & 빙골룡', bossLine: '"일어나라 스카르닐! 이 작은 기사의 피를 영원히 얼려주마!!"',
      narration: '끝없는 눈보라와 빙하 대성당. 성화의 온기만이 영원한 동결을 깰 수 있다.',
      heroLine: '"저스트 해빙 패리로 얼음을 부수고, 서리 왕관을 베어내겠어!"',
      tech: '흑기사 검술 · 빙결형', techName: '빙결 파사참', techVert: '빙결파사',
      sky: ['#040b14', '#16324d'], tint: [145, 225, 255], accent: '#99e9ff', accent2: '#f0fcff',
      ribbon: [[90, 210, 255], [235, 252, 255]], weather: 'feather'
    },
    {
      code: '월드 6', emblem: '최종', name: '공허의 성좌 성채', key: 'bg_world6_void', fallback: 'bg_world6_void',
      boss: 'boss_malakor', bossName: '아스트랄 에클립스', bossLine: '"네가 모은 별빛 따위로 영원한 개기일식을 가를 수 있겠느냐!!"',
      narration: '부서진 우주 위 반전된 흑요석 성채. 7인의 수호자와 세라피나 공주의 빛이 하나로 모인다.',
      heroLine: '"모두의 별빛을 이 검에 담아 — 개기일식을 가르고 여명을 되찾겠어!"',
      tech: '흑기사 검술 · 초월형', techName: '여명 성진참', techVert: '여명성진',
      sky: ['#06020f', '#2e0b46'], tint: [220, 140, 255], accent: '#e5b8ff', accent2: '#fff6d6',
      ribbon: [[180, 90, 255], [255, 236, 175]], weather: 'ember', princess: true
    }
  ];

  const SHOTS = [
    { id: 'establish', dur: 3.8 },
    { id: 'title', dur: 2.4 },
    { id: 'threat', dur: 3.0 },
    { id: 'cutin', dur: 2.9 },
    { id: 'tech', dur: 2.9 },
    { id: 'outro', dur: 1.5 }
  ];
  const TOTAL = SHOTS.reduce((a, s) => a + s.dur, 0);
  const SERIF = '"Noto Serif KR", "Nanum Myeongjo", "Batang", "바탕", Georgia, serif';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const twos = (t) => Math.floor(t * 12);
  const ease = {
    out: (t) => 1 - Math.pow(1 - t, 3),
    in: (t) => t * t * t,
    inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    back: (t) => { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
  };
  function rng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  class NopangCinematic {
    constructor(VW, VH) {
      this.VW = VW;
      this.VH = VH;
      this.active = false;
      this.stageIdx = 0;
      this.t = 0;
      this.dt = 0.016;
      this.shotIdx = -1;
      this.cuesFired = new Set();
      this.shake = 0;
      this.impact = 0;
      this.flash = 0;
      this.parts = [];
      this.onComplete = null;
      this.images = null;
      this.audio = null;
      this.silCache = new Map();
      this.grain = this._makeGrain();
    }

    _makeGrain() {
      const c = document.createElement('canvas');
      c.width = c.height = 256;
      const g = c.getContext('2d');
      const d = g.createImageData(256, 256);
      for (let i = 0; i < d.data.length; i += 4) {
        const v = Math.random() * 255;
        d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
        d.data[i + 3] = 20;
      }
      g.putImageData(d, 0, 0);
      return c;
    }

    _silhouette(img, color) {
      if (!img) return null;
      const k = (img.src || '') + '|' + color;
      if (this.silCache.has(k)) return this.silCache.get(k);
      const c = document.createElement('canvas');
      c.width = img.width || 128;
      c.height = img.height || 128;
      const g = c.getContext('2d');
      g.drawImage(img, 0, 0);
      g.globalCompositeOperation = 'source-in';
      g.fillStyle = color;
      g.fillRect(0, 0, c.width, c.height);
      this.silCache.set(k, c);
      return c;
    }

    start(stageIdx, images, audio, onComplete) {
      this.stageIdx = clamp(stageIdx || 0, 0, STAGES.length - 1);
      this.images = images || {};
      this.audio = audio || null;
      this.onComplete = onComplete || null;
      this.active = true;
      this.t = 0;
      this.dt = 0.016;
      this.shotIdx = -1;
      this.cuesFired = new Set();
      this.shake = 0;
      this.impact = 0;
      this.flash = 0;
      const r = rng(9 + this.stageIdx);
      this.parts = [];
      for (let i = 0; i < 130; i++) {
        this.parts.push({ x: r() * this.VW, y: r() * this.VH, z: 0.3 + r() * 1.5, ph: r() * 10, s: r() });
      }
    }

    _shotAt(t) {
      let acc = 0;
      for (let i = 0; i < SHOTS.length; i++) {
        if (t < acc + SHOTS[i].dur) return { i, local: t - acc, p: (t - acc) / SHOTS[i].dur };
        acc += SHOTS[i].dur;
      }
      return { i: SHOTS.length - 1, local: SHOTS[SHOTS.length - 1].dur, p: 1 };
    }

    _shotStart(i) {
      let a = 0;
      for (let k = 0; k < i; k++) a += SHOTS[k].dur;
      return a;
    }

    getProgress() {
      const sh = this._shotAt(Math.min(this.t, TOTAL - 0.0001));
      return { shotIdx: sh.i, shotCount: SHOTS.length, ratio: clamp(this.t / TOTAL, 0, 1) };
    }

    advance() {
      if (!this.active) return;
      const sh = this._shotAt(this.t);
      if (sh.i < SHOTS.length - 1) {
        this.t = this._shotStart(sh.i + 1) + 0.001;
        this.shake = 0;
        this.impact = 0;
        this.flash = 0;
      } else {
        this.finish();
      }
    }

    finish() {
      if (!this.active) return;
      this.active = false;
      const cb = this.onComplete;
      this.onComplete = null;
      if (cb) cb();
    }

    _cue(name, atLocal, local, fn) {
      const key = this.shotIdx + ':' + name;
      if (local >= atLocal && !this.cuesFired.has(key)) {
        this.cuesFired.add(key);
        fn();
      }
    }

    _sfx(kind) {
      const au = this.audio;
      if (!au || au.muted || au.bgPaused || au.shuttingDown) return;
      if (typeof document !== 'undefined' && document.hidden) return;
      if (!au.ctx || !au.master || au.ctx.state !== 'running') return;
      const AC = au.ctx;
      const dest = au.master;
      const t = AC.currentTime;
      const noiseBuf = au.sharedNoiseBuf;

      const osc = (type, f0, f1, dur, vol, delay = 0) => {
        const o = AC.createOscillator(), g = AC.createGain();
        o.type = type;
        o.frequency.setValueAtTime(f0, t + delay);
        o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + delay + dur);
        g.gain.setValueAtTime(vol * 0.55, t + delay);
        g.gain.exponentialRampToValueAtTime(0.0008, t + delay + dur);
        o.connect(g); g.connect(dest);
        o.start(t + delay); o.stop(t + delay + dur + 0.02);
      };
      const noise = (type, f0, f1, q, dur, vol, delay = 0) => {
        if (!noiseBuf) return;
        const s = AC.createBufferSource();
        s.buffer = noiseBuf;
        const f = AC.createBiquadFilter();
        f.type = type; f.Q.value = q;
        f.frequency.setValueAtTime(f0, t + delay);
        f.frequency.exponentialRampToValueAtTime(f1, t + delay + dur);
        const g = AC.createGain();
        g.gain.setValueAtTime(vol * 0.55, t + delay);
        g.gain.exponentialRampToValueAtTime(0.0008, t + delay + dur);
        s.connect(f); f.connect(g); g.connect(dest);
        s.start(t + delay, Math.random() * 0.8, dur + 0.05);
      };

      try {
        if (kind === 'taiko') { osc('sine', 120, 42, 0.55, 0.95); noise('lowpass', 900, 120, 0.7, 0.18, 0.5); }
        else if (kind === 'taiko2') { osc('sine', 120, 42, 0.5, 0.8); osc('sine', 150, 50, 0.45, 0.7, 0.16); noise('lowpass', 900, 120, 0.7, 0.15, 0.4, 0.16); }
        else if (kind === 'whoosh') noise('bandpass', 300, 3200, 1.2, 0.45, 0.6);
        else if (kind === 'whip') noise('bandpass', 4000, 400, 1.0, 0.3, 0.7);
        else if (kind === 'shing') { [2200, 3310, 4870].forEach((f, i) => osc('triangle', f, f * 0.98, 1.0, 0.14 / (i + 1))); noise('highpass', 5000, 9000, 0.6, 0.25, 0.25); }
        else if (kind === 'impact') { osc('sine', 90, 30, 0.85, 1.0); osc('sawtooth', 220, 40, 0.32, 0.35); noise('lowpass', 2400, 80, 0.8, 0.65, 0.9); }
        else if (kind === 'heart') { osc('sine', 70, 38, 0.22, 0.85); osc('sine', 66, 36, 0.2, 0.6, 0.24); }
        else if (kind === 'brush') noise('bandpass', 900, 2600, 0.9, 0.5, 0.45);
        else if (kind === 'stamp') { osc('sine', 180, 60, 0.18, 0.6); noise('lowpass', 1600, 200, 0.7, 0.1, 0.5); }
        else if (kind === 'drone') { osc('sawtooth', 55, 52, 3.2, 0.08); osc('sine', 36.7, 36, 3.2, 0.2); }
      } catch (_) {}
    }

    update(dt) {
      if (!this.active) return;
      this.dt = Math.min(0.05, dt);
      this.t += this.dt;
      this.shake = Math.max(0, this.shake - this.dt);
      this.flash = Math.max(0, this.flash - this.dt * 2.5);
      this.impact = Math.max(0, this.impact - this.dt);
      if (this.t >= TOTAL + 0.15) {
        this.finish();
      }
    }

    // ---------------- DRAW HELPERS ----------------
    _st() { return STAGES[this.stageIdx]; }
    _bg() { const st = this._st(); return (this.images && (this.images[st.key] || this.images[st.fallback])) || null; }

    _drawCover(ctx, img, zoom, panX, panY, alpha = 1) {
      if (!img || !img.width || !img.height) return;
      const s = Math.max(this.VW / img.width, this.VH / img.height) * zoom;
      const w = img.width * s, h = img.height * s;
      ctx.globalAlpha = alpha;
      ctx.drawImage(img, (this.VW - w) / 2 + panX, (this.VH - h) / 2 + panY, w, h);
      ctx.globalAlpha = 1;
    }

    _drawBg(ctx, zoom, panX, panY, alpha = 1) {
      const img = this._bg();
      if (img) {
        this._drawCover(ctx, img, zoom, panX, panY, alpha);
      } else {
        const st = this._st();
        const g = ctx.createLinearGradient(0, 0, 0, this.VH);
        g.addColorStop(0, st.sky[0]); g.addColorStop(1, st.sky[1]);
        ctx.fillStyle = g; ctx.fillRect(0, 0, this.VW, this.VH);
      }
    }

    _letterbox(ctx, amount) {
      const h = 84 * amount;
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, this.VW, h);
      ctx.fillRect(0, this.VH - h, this.VW, h);
    }

    _concentrationLines(ctx, cx, cy, t, count, inner, color, alpha) {
      const r = rng(twos(t) * 13 + 7);
      ctx.save(); ctx.fillStyle = color; ctx.globalAlpha = alpha;
      for (let i = 0; i < count; i++) {
        const a = r() * Math.PI * 2, w = 0.004 + r() * 0.012, rin = inner * (0.75 + r() * 0.6);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a - w) * 1400, cy + Math.sin(a - w) * 1400);
        ctx.lineTo(cx + Math.cos(a) * rin, cy + Math.sin(a) * rin);
        ctx.lineTo(cx + Math.cos(a + w) * 1400, cy + Math.sin(a + w) * 1400);
        ctx.fill();
      }
      ctx.restore();
    }

    _speedLinesH(ctx, t, color, alpha) {
      const r = rng(twos(t) * 31 + 3);
      ctx.save(); ctx.fillStyle = color; ctx.globalAlpha = alpha;
      for (let i = 0; i < 60; i++) {
        const y = r() * this.VH, len = 200 + r() * 700, x = r() * this.VW * 1.4 - 200, h = 1 + r() * 3;
        ctx.fillRect(x, y, len, h);
      }
      ctx.restore();
    }

    _brushStroke(ctx, pts, p, width, color, seed) {
      const r = rng(seed);
      const n = pts.length - 1, upto = p * n;
      ctx.save(); ctx.fillStyle = color; ctx.strokeStyle = color; ctx.lineCap = 'round';
      for (let layer = 0; layer < 7; layer++) {
        const off = (r() - 0.5) * width * 0.5, wv = width * (0.35 + r() * 0.5);
        ctx.globalAlpha = 0.55 + r() * 0.45;
        ctx.lineWidth = wv;
        ctx.beginPath();
        for (let i = 0; i <= upto; i++) {
          const k = Math.min(i, n), pt = pts[k];
          const taper = Math.sin(Math.PI * clamp(i / n, 0.02, 0.98));
          const y = pt[1] + off * taper;
          if (i === 0) ctx.moveTo(pt[0], y); else ctx.lineTo(pt[0], y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 0.8;
      for (let i = 0; i < 26; i++) {
        const k = Math.floor(r() * Math.max(1, upto)); const pt = pts[Math.min(k, n)];
        ctx.fillRect(pt[0] + (r() - 0.5) * 30, pt[1] + (r() - 0.5) * width * 0.9, 20 + r() * 60, 1 + r() * 2);
      }
      if (p > 0.9) {
        const pt = pts[n];
        for (let i = 0; i < 18; i++) {
          ctx.beginPath(); ctx.arc(pt[0] + r() * 90 - 20, pt[1] + (r() - 0.5) * 120, 1 + r() * 6, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.restore();
    }

    _crestSeal(ctx, x, y, size, text, p) {
      if (p <= 0) return;
      const sc = p < 1 ? lerp(2.0, 1, ease.out(p)) : 1;
      const r = size * 0.52;
      ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
      ctx.globalAlpha = clamp(p * 3, 0, 1);
      // Dark gothic crimson-gold crest emblem (Korean-only)
      const g = ctx.createRadialGradient(0, 0, r * 0.15, 0, 0, r);
      g.addColorStop(0, '#c81d25'); g.addColorStop(0.78, '#7a0e16'); g.addColorStop(1, '#3b070c');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#e5b962'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(0, 0, r - 2, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 235, 190, 0.55)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, 0, r - 9, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#fff5dc'; ctx.font = `900 ${Math.round(size * 0.34)}px ${SERIF}`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(text, 0, 2);
      ctx.restore();
    }

    _subtitle(ctx, text, p, opts = {}) {
      const n = Math.floor(text.length * clamp(p, 0, 1));
      const s = text.slice(0, n);
      ctx.save();
      ctx.font = `${opts.weight || 800} ${opts.size || 30}px ${opts.font || '"Malgun Gothic", sans-serif'}`;
      ctx.textAlign = opts.align || 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = opts.stroke || 7; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.lineJoin = 'round';
      const x = opts.x !== undefined ? opts.x : this.VW / 2;
      const y = opts.y !== undefined ? opts.y : this.VH - 46;
      ctx.strokeText(s, x, y);
      ctx.fillStyle = opts.color || '#fff6e8'; ctx.fillText(s, x, y);
      ctx.restore();
    }

    _weather(ctx, dx, intensity = 1) {
      const st = this._st(), t = this.t, dt = this.dt, VW = this.VW, VH = this.VH;
      ctx.save();
      for (const q of this.parts) {
        if (st.weather === 'ash') { q.y += (20 + q.z * 30) * dt; q.x += (Math.sin(t + q.ph) * 12 - 18 * q.z) * dt + dx * q.z; }
        else if (st.weather === 'ember') { q.y -= (40 + q.z * 60) * dt; q.x += Math.sin(t * 2 + q.ph) * 30 * dt + dx * q.z; }
        else if (st.weather === 'feather') { q.y += (14 + q.z * 22) * dt; q.x += (Math.sin(t * 1.3 + q.ph) * 50) * dt + dx * q.z; }
        else { q.y += (q.s < 0.2 ? 500 : 8) * q.z * dt; q.x += dx * q.z; }
        if (q.y > VH + 20) q.y -= VH + 40; if (q.y < -20) q.y += VH + 40;
        if (q.x > VW + 20) q.x -= VW + 40; if (q.x < -20) q.x += VW + 40;
        const s = 1 + q.z * 2.2;
        if (st.weather === 'ember') { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,${130 + (q.s * 100 | 0)},60,${0.5 * intensity})`; }
        else if (st.weather === 'drip') { ctx.fillStyle = q.s < 0.2 ? `rgba(200,210,230,${0.6 * intensity})` : `rgba(220,180,150,${0.35 * intensity})`; }
        else if (st.weather === 'feather') ctx.fillStyle = `rgba(230,220,255,${0.45 * intensity})`;
        else ctx.fillStyle = `rgba(210,205,225,${0.5 * intensity})`;
        if (st.weather === 'drip' && q.s < 0.2) ctx.fillRect(q.x, q.y, 1.6, 9 * q.z);
        else if (st.weather === 'feather') { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(Math.sin(t + q.ph)); ctx.fillRect(-s * 2, -0.8, s * 4, 1.6); ctx.restore(); }
        else { ctx.beginPath(); ctx.arc(q.x, q.y, s, 0, Math.PI * 2); ctx.fill(); }
      }
      ctx.restore();
    }

    _ribbon(ctx, cx, cy, p, t, st) {
      const [c1, c2] = st.ribbon;
      const turns = this.stageIdx === 2 ? 1.25 : 1.05;
      const a0 = -Math.PI * 0.85, a1 = a0 + Math.PI * 2 * turns;
      const N = 70, upto = Math.max(2, Math.floor(N * clamp(p, 0, 1)));
      const pts = [];
      for (let i = 0; i <= upto; i++) {
        const s = i / N, a = lerp(a0, a1, s);
        const rad = 150 + 230 * s + Math.sin(s * 18 + t * 6) * 14;
        const lift = this.stageIdx === 2 ? -s * 260 : 0;
        pts.push([cx + Math.cos(a) * rad * 1.35, cy + Math.sin(a) * rad * 0.62 + lift, s, a]);
      }
      const width = (s) => 18 + 46 * Math.sin(Math.PI * clamp(s, 0, 1));
      for (const layer of [
        { w: 1.7, col: rgba(c1, 0.25), comp: 'lighter' },
        { w: 1.0, col: rgba(c1, 0.9), comp: 'source-over' },
        { w: 0.42, col: rgba(c2, 0.95), comp: 'lighter' }
      ]) {
        ctx.save(); ctx.globalCompositeOperation = layer.comp; ctx.fillStyle = layer.col;
        ctx.beginPath();
        const L = [], R = [];
        for (let i = 0; i < pts.length; i++) {
          const a = pts[i], b = pts[Math.min(i + 1, pts.length - 1)], pa = pts[Math.max(i - 1, 0)];
          let nx = -(b[1] - pa[1]), ny = b[0] - pa[0]; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
          const w = width(a[2]) * layer.w * (i === pts.length - 1 ? 0.3 : 1);
          L.push([a[0] + nx * w, a[1] + ny * w]); R.push([a[0] - nx * w, a[1] - ny * w]);
        }
        L.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])));
        for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
        ctx.closePath(); ctx.fill(); ctx.restore();
      }
      const r = rng(twos(t) * 7 + this.stageIdx);
      ctx.save(); ctx.strokeStyle = rgba(c2, 0.95); ctx.lineWidth = 3.2; ctx.lineCap = 'round';
      for (let i = 4; i < pts.length - 2; i += 5) {
        const a = pts[i], w = width(a[2]);
        const ox = Math.cos(a[3]) * w * 1.1, oy = Math.sin(a[3]) * w * 0.6;
        const cx2 = a[0] + ox, cy2 = a[1] + oy, rr = 8 + r() * 12;
        ctx.beginPath();
        if (this.stageIdx === 3) {
          ctx.moveTo(cx2 - rr, cy2); ctx.quadraticCurveTo(cx2 + ox * 0.3, cy2 + oy * 0.3 - rr * 2.2, cx2 + rr, cy2);
        } else {
          for (let k = 0; k < 14; k++) {
            const aa = k * 0.55 + a[3], rk = rr * (1 - k / 16);
            const x = cx2 + Math.cos(aa) * rk, y = cy2 + Math.sin(aa) * rk * 0.8;
            if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y);
          }
        }
        ctx.stroke();
      }
      ctx.restore();
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 40; i++) {
        const a = pts[Math.floor(r() * pts.length)]; if (!a) continue;
        ctx.fillStyle = rgba(c2, 0.4 + r() * 0.6);
        ctx.fillRect(a[0] + (r() - 0.5) * 120, a[1] + (r() - 0.5) * 80, 2 + r() * 3, 2 + r() * 3);
      }
      ctx.restore();
    }

    _drawSprite(ctx, img, x, y, h, flip = false, alpha = 1) {
      if (!img || !img.width || !img.height) return;
      const w = img.width * (h / img.height);
      ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); if (flip) ctx.scale(-1, 1);
      ctx.drawImage(img, -w / 2, -h, w, h); ctx.restore();
    }

    _chroma(ctx, img, x, y, h, amt, flip = false) {
      if (!img || amt <= 0) return;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      this._drawSprite(ctx, this._silhouette(img, 'rgba(255,0,40,0.55)'), x - amt, y, h, flip);
      this._drawSprite(ctx, this._silhouette(img, 'rgba(0,200,255,0.55)'), x + amt, y, h, flip);
      ctx.restore();
    }

    // ---------------- 6 SHOTS ----------------
    _shotEstablish(ctx, p, local) {
      const st = this._st(), t = this.t, VW = this.VW, VH = this.VH;
      const z = lerp(1.18, 1.02, ease.out(p)), panX = lerp(70, -40, ease.inOut(p)), panY = lerp(-30, 10, ease.inOut(p));
      this._drawBg(ctx, z, panX, panY);
      const fg = ctx.createLinearGradient(0, VH * 0.55, 0, VH);
      fg.addColorStop(0, rgba(st.tint, 0)); fg.addColorStop(1, rgba(st.tint, 0.22));
      ctx.fillStyle = fg; ctx.fillRect(0, 0, VW, VH);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 5; i++) {
        const x = 180 + i * 240 + Math.sin(t * 0.4 + i) * 30 - panX * 0.5;
        const gr = ctx.createLinearGradient(x, 0, x + 220, VH);
        gr.addColorStop(0, rgba(st.tint, 0.10 + 0.05 * Math.sin(t * 1.2 + i * 2))); gr.addColorStop(1, rgba(st.tint, 0));
        ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 70, 0); ctx.lineTo(x + 330, VH); ctx.lineTo(x + 170, VH); ctx.fill();
      }
      ctx.restore();
      if ((this.stageIdx === 0 || this.stageIdx === 3 || this.stageIdx === 4 || this.stageIdx === 6 || this.stageIdx === 8) && local > 1.6 && local < 1.75) this.flash = Math.max(this.flash, 0.58);
      this._cue('drone', 0, local, () => this._sfx('drone'));
      this._cue('thunder', 1.6, local, () => {
        if (this.stageIdx === 5 || this.stageIdx === 7) this._sfx('whoosh');
        else this._sfx('impact');
      });
      this._weather(ctx, -0.4, 1);
      this._letterbox(ctx, ease.out(clamp(local / 0.5, 0, 1)));
      this._subtitle(ctx, st.narration, (local - 0.5) / 2.2, { font: SERIF, size: 28, weight: 700, y: VH - 44, color: '#efe3d0' });
    }

    _shotTitle(ctx, p, local) {
      const st = this._st(), VW = this.VW, VH = this.VH;
      this._drawBg(ctx, 1.04 + p * 0.04, -40, 10);
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, VW, VH);
      this._weather(ctx, 0, 0.6);
      const pts = [];
      for (let i = 0; i <= 40; i++) { const s = i / 40; pts.push([lerp(-60, VW + 60, s), VH * 0.5 + Math.sin(s * 3.2) * 28 - s * 20]); }
      const bp = ease.out(clamp(local / 0.55, 0, 1));
      this._brushStroke(ctx, pts, bp, 190, '#0b0607', 77 + this.stageIdx);
      const pts2 = pts.map(q => [q[0], q[1] + 72]);
      this._brushStroke(ctx, pts2, ease.out(clamp((local - 0.2) / 0.5, 0, 1)), 14, '#a3141a', 99 + this.stageIdx);
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, lerp(0, VW, bp), VH); ctx.clip();
      const slam = clamp((local - 0.45) / 0.25, 0, 1), sc = lerp(1.35, 1, ease.back(slam));
      ctx.translate(VW / 2, VH / 2 - 6); ctx.scale(sc, sc);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `900 22px ${SERIF}`; ctx.fillStyle = '#d9b26a'; ctx.fillText(`— ${st.code} —`, 0, -64);
      ctx.font = `900 84px ${SERIF}`; ctx.lineWidth = 10; ctx.strokeStyle = '#000'; ctx.strokeText(st.name, 0, 6);
      const tg = ctx.createLinearGradient(0, -40, 0, 40); tg.addColorStop(0, '#fffaf0'); tg.addColorStop(1, '#e8cfa0');
      ctx.fillStyle = tg; ctx.fillText(st.name, 0, 6);
      ctx.restore();
      this._crestSeal(ctx, VW / 2 + 340, VH / 2 - 66, 98, st.emblem, clamp((local - 0.8) / 0.25, 0, 1));
      this._cue('brush', 0, local, () => this._sfx('brush'));
      this._cue('taiko', 0.45, local, () => { this._sfx('taiko'); this.shake = 0.35; });
      this._cue('stamp', 0.8, local, () => { this._sfx('stamp'); this.shake = Math.max(this.shake, 0.2); });
      this._letterbox(ctx, 1);
    }

    _shotThreat(ctx, p, local) {
      const st = this._st(), t = this.t, VW = this.VW, VH = this.VH;
      const boss = this.images && this.images[st.boss];
      ctx.save();
      ctx.translate(VW / 2, VH / 2); ctx.rotate(lerp(-0.06, 0.04, p)); ctx.translate(-VW / 2, -VH / 2);
      this._drawBg(ctx, 1.25 + p * 0.1, 0, -40);
      ctx.fillStyle = 'rgba(10,0,2,0.72)'; ctx.fillRect(-100, -100, VW + 200, VH + 200);
      const pulse = Math.pow(Math.max(0, Math.sin(local * Math.PI * 2 * 1.1)), 8);
      const rg = ctx.createRadialGradient(VW / 2, VH * 0.55, 40, VW / 2, VH * 0.55, 620);
      rg.addColorStop(0, `rgba(200,20,30,${0.35 + pulse * 0.25})`); rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg; ctx.fillRect(-100, -100, VW + 200, VH + 200);
      this._concentrationLines(ctx, VW / 2, VH * 0.45, t, 90, 300, '#000', 0.55);
      const reveal = local > 1.2 && local < 1.45;
      const bz = lerp(1.0, 1.12, ease.out(p)) * (1 + pulse * 0.03);
      const bh = 560 * bz, bx = VW / 2 + Math.sin(t * 30) * (pulse * 3), by = VH * 0.95;
      if (boss) {
        ctx.save(); ctx.shadowColor = 'rgba(255,40,40,0.95)'; ctx.shadowBlur = 40;
        this._drawSprite(ctx, this._silhouette(boss, '#ff2a2a'), bx, by + 4, bh * 1.01);
        ctx.restore();
        this._drawSprite(ctx, reveal ? boss : this._silhouette(boss, '#050102'), bx, by, bh);
        if (reveal) this._chroma(ctx, boss, bx, by, bh, 8);
      }
      ctx.restore();
      if (reveal) this.flash = Math.max(this.flash, 0.5);
      this._cue('heart1', 0.05, local, () => this._sfx('heart'));
      this._cue('heart2', 0.95, local, () => this._sfx('heart'));
      this._cue('reveal', 1.2, local, () => { this._sfx('impact'); this.shake = 0.45; });
      const np = ease.out(clamp((local - 1.25) / 0.35, 0, 1));
      if (np > 0) {
        ctx.save(); ctx.translate(lerp(-700, 0, np), 0);
        ctx.fillStyle = '#9c1016';
        ctx.beginPath(); ctx.moveTo(60, VH - 250); ctx.lineTo(760, VH - 280); ctx.lineTo(740, VH - 196); ctx.lineTo(40, VH - 170); ctx.fill();
        ctx.font = `900 46px ${SERIF}`; ctx.fillStyle = '#fff1e0'; ctx.lineWidth = 6; ctx.strokeStyle = '#1a0204';
        ctx.save(); ctx.translate(90, VH - 214); ctx.rotate(-0.04); ctx.strokeText(st.bossName, 0, 0); ctx.fillText(st.bossName, 0, 0); ctx.restore();
        ctx.restore();
      }
      this._letterbox(ctx, 1);
      this._subtitle(ctx, st.bossLine, (local - 1.6) / 1.0, { size: 30, color: '#ffd2c8', y: VH - 44 });
    }

    _shotCutin(ctx, p, local) {
      const st = this._st(), t = this.t, VW = this.VW, VH = this.VH;
      ctx.fillStyle = '#0a0608'; ctx.fillRect(0, 0, VW, VH);
      const slide = ease.out(clamp(local / 0.3, 0, 1));
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(lerp(VW, 0, slide), 0); ctx.lineTo(VW, 0); ctx.lineTo(VW, VH * 0.78); ctx.lineTo(lerp(VW, 0, slide), VH * 0.92);
      ctx.closePath(); ctx.clip();
      const bg = ctx.createLinearGradient(0, 0, VW, VH);
      bg.addColorStop(0, st.sky[1]); bg.addColorStop(1, '#000');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, VW, VH);
      this._concentrationLines(ctx, VW * 0.62, VH * 0.42, t, 120, 220, rgba(st.ribbon[1], 0.9), 0.35);
      const hero = this.images && this.images.nopang_idle;
      const hz = lerp(1.0, 1.07, p);
      // Crisp, well-proportioned hero framing with dynamic diagonal sword-wind streaks (no double cape!)
      const hx = VW * 0.64 + Math.sin(t * 2.2) * 4, hy = VH * 0.84 + Math.sin(t * 3.1) * 5, hh = 420 * hz;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 5; k++) {
        const prog = (t * 1.45 + k * 0.21) % 1;
        const sx = hx + 220 - prog * 420;
        const sy = hy - hh * (0.28 + k * 0.13) + prog * 36;
        const sa = Math.sin(prog * Math.PI) * 0.65;
        ctx.strokeStyle = k % 2 === 0 ? `rgba(120, 238, 255, ${sa})` : `rgba(255, 196, 98, ${sa * 0.85})`;
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(sx + 68, sy - 10);
        ctx.lineTo(sx - 44, sy + 12);
        ctx.stroke();
      }
      ctx.restore();
      ctx.save(); ctx.shadowColor = rgba(st.ribbon[0], 0.9); ctx.shadowBlur = 26;
      this._drawSprite(ctx, hero, hx, hy, hh, true);
      ctx.restore();
      this._chroma(ctx, hero, hx, hy, hh, local < 0.32 ? (0.32 - local) * 22 : 0, true);
      const gl = clamp((local - 0.9) / 0.2, 0, 1) * (1 - clamp((local - 1.3) / 0.3, 0, 1));
      if (gl > 0) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(hx - 20, hy - hh * 0.70);
        ctx.fillStyle = `rgba(255,255,255,${gl})`;
        ctx.beginPath(); ctx.moveTo(-60 * gl, 0); ctx.lineTo(0, -4); ctx.lineTo(60 * gl, 0); ctx.lineTo(0, 4); ctx.fill();
        ctx.beginPath(); ctx.moveTo(0, -30 * gl); ctx.lineTo(3, 0); ctx.lineTo(0, 30 * gl); ctx.lineTo(-3, 0); ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      const sb = ease.out(clamp((local - 0.15) / 0.35, 0, 1));
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, VH * 0.08); ctx.lineTo(lerp(-200, VW * 0.44, sb), VH * 0.02); ctx.lineTo(lerp(-200, VW * 0.36, sb), VH); ctx.lineTo(0, VH);
      ctx.closePath(); ctx.clip();
      ctx.fillStyle = '#060406'; ctx.fillRect(0, 0, VW, VH);
      const sx = VW * 0.17, sy = VH * 0.45, pr = 1 + Math.sin(t * 4) * 0.06;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const sg = ctx.createRadialGradient(sx, sy, 5, sx, sy, 200);
      sg.addColorStop(0, 'rgba(220,235,255,0.7)'); sg.addColorStop(1, 'rgba(120,150,255,0)');
      ctx.fillStyle = sg; ctx.fillRect(sx - 220, sy - 220, 440, 440); ctx.restore();
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(t * 0.4); ctx.scale(pr, pr); ctx.fillStyle = '#eef4ff';
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 22 : 58;
        if (i) ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); else ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.fill(); ctx.restore();
      if (st.princess && this.images && this.images.princess_captive) {
        this._drawSprite(ctx, this.images.princess_captive, VW * 0.17, VH * 0.98, 250, false, 0.85);
      }
      ctx.restore();

      ctx.save(); ctx.strokeStyle = '#f4efe6'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(lerp(VW, 0, slide), VH * 0.92); ctx.lineTo(VW, VH * 0.78); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(lerp(-200, VW * 0.44, sb), VH * 0.02); ctx.lineTo(lerp(-200, VW * 0.36, sb), VH); ctx.stroke();
      ctx.restore();

      this._cue('whoosh', 0, local, () => this._sfx('whoosh'));
      this._cue('shing', 0.9, local, () => this._sfx('shing'));
      ctx.save(); ctx.font = `900 22px ${SERIF}`; ctx.fillStyle = '#d9b26a'; ctx.textAlign = 'left';
      ctx.globalAlpha = sb; ctx.fillText('흑기사 노팡', VW * 0.47, VH * 0.86); ctx.restore();
      this._subtitle(ctx, st.heroLine, (local - 0.45) / 1.5, { size: 30, y: VH - 44, color: '#fff6e8' });
    }

    _shotTech(ctx, p, local) {
      const st = this._st(), t = this.t, VW = this.VW, VH = this.VH;
      const dashP = clamp(local / 0.55, 0, 1);
      this._drawBg(ctx, 1.12, lerp(160, -160, ease.in(dashP)), 0);
      ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 0, VW, VH);
      if (local < 0.6) this._speedLinesH(ctx, t, '#ffffff', 0.35);
      const hero = this.images && (local < 0.55 ? this.images.nopang_jump : this.images.nopang_slash);
      const hx = local < 0.55 ? lerp(-100, VW * 0.5, ease.in(dashP)) : VW * 0.5 + (local - 0.55) * 30;
      const hy = VH * 0.82;
      if (local < 0.55 && hero) {
        for (let k = 1; k <= 4; k++) this._drawSprite(ctx, this._silhouette(hero, rgba(st.ribbon[0], 0.5)), hx - k * 60, hy, 330, false, 0.4 - k * 0.08);
      }
      const rp = ease.out(clamp((local - 0.55) / 0.9, 0, 1));
      if (local > 0.55) this._ribbon(ctx, VW * 0.5, VH * 0.5, rp, t, st);
      this._drawSprite(ctx, hero, hx, hy, 330);
      if (local > 0.5 && local < 0.9) {
        const sp = clamp((local - 0.5) / 0.15, 0, 1);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,255,255,0.95)';
        ctx.lineWidth = 22 * (1 - (local - 0.5) / 0.4); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(VW * 0.5, VH * 0.55, 300, Math.PI * 1.1, Math.PI * (1.1 + 1.0 * sp)); ctx.stroke(); ctx.restore();
      }
      this._cue('whoosh', 0, local, () => this._sfx('whoosh'));
      this._cue('impact', 0.58, local, () => { this._sfx('impact'); this._sfx('shing'); this.impact = 0.12; this.shake = 0.6; });
      this._cue('taiko', 1.3, local, () => this._sfx('taiko2'));
      const tp = ease.out(clamp((local - 1.25) / 0.35, 0, 1));
      if (tp > 0) {
        ctx.save(); ctx.globalAlpha = tp;
        ctx.fillStyle = 'rgba(0,0,0,0.58)'; ctx.fillRect(VW - 220 * tp, 0, 220, VH);
        ctx.font = `900 66px ${SERIF}`; ctx.textAlign = 'center'; ctx.fillStyle = '#fff6e0'; ctx.strokeStyle = '#000'; ctx.lineWidth = 8;
        st.techVert.split('').forEach((ch, i) => { const y = 165 + i * 94; ctx.strokeText(ch, VW - 110, y); ctx.fillText(ch, VW - 110, y); });
        ctx.restore();
        this._subtitle(ctx, st.tech, tp, { font: SERIF, size: 22, weight: 700, color: '#d9b26a', x: 70, y: VH - 160, align: 'left' });
        this._subtitle(ctx, st.techName, tp, { font: SERIF, size: 62, weight: 900, color: st.accent2, x: 70, y: VH - 100, align: 'left', stroke: 10 });
      }
      this._letterbox(ctx, 1);
    }

    _shotOutro(ctx, p, local) {
      const st = this._st(), t = this.t, VW = this.VW, VH = this.VH;
      const off = ease.in(p) * VW * 1.6;
      for (let k = 0; k < 5; k++) this._drawBg(ctx, 1.1, -off - k * 42, 0, 0.25);
      this._speedLinesH(ctx, t, '#ffffff', 0.5);
      ctx.fillStyle = `rgba(0,0,0,${clamp((p - 0.45) / 0.3, 0, 1)})`; ctx.fillRect(0, 0, VW, VH);
      this._cue('whip', 0, local, () => this._sfx('whip'));
      this._cue('go', 0.78, local, () => this._sfx('taiko'));
      const gp = clamp((local - 0.78) / 0.25, 0, 1);
      if (gp > 0) {
        ctx.save(); ctx.translate(VW / 2, VH / 2);
        const sc = lerp(1.6, 1, ease.back(gp));
        ctx.scale(sc, sc); ctx.globalAlpha = gp; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = `900 64px ${SERIF}`; ctx.strokeStyle = '#000'; ctx.lineWidth = 8; ctx.fillStyle = st.accent;
        ctx.strokeText('— 출 진 —', 0, 0); ctx.fillText('— 출 진 —', 0, 0);
        ctx.font = `700 20px ${SERIF}`; ctx.fillStyle = '#d9b26a'; ctx.fillText(`${st.code} · ${st.name}`, 0, 56);
        ctx.restore();
      }
      this._letterbox(ctx, 1);
    }

    render(ctx) {
      if (!this.active) return;
      const VW = this.VW, VH = this.VH;
      const sh = this._shotAt(Math.min(this.t, TOTAL - 0.0001));
      if (sh.i !== this.shotIdx) this.shotIdx = sh.i;

      ctx.save();
      ctx.clearRect(0, 0, VW, VH);
      if (this.shake > 0) {
        const m = this.shake * 26;
        ctx.translate((Math.random() - 0.5) * m, (Math.random() - 0.5) * m);
      }
      const id = SHOTS[sh.i].id;
      if (id === 'establish') this._shotEstablish(ctx, sh.p, sh.local);
      else if (id === 'title') this._shotTitle(ctx, sh.p, sh.local);
      else if (id === 'threat') this._shotThreat(ctx, sh.p, sh.local);
      else if (id === 'cutin') this._shotCutin(ctx, sh.p, sh.local);
      else if (id === 'tech') this._shotTech(ctx, sh.p, sh.local);
      else this._shotOutro(ctx, sh.p, sh.local);
      ctx.restore();

      if (this.impact > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, VW, VH);
        ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, VH);
        ctx.restore();
        this._concentrationLines(ctx, VW / 2, VH / 2, this.t * 3, 70, 120, '#000', 0.9);
      }
      if (this.flash > 0) {
        ctx.fillStyle = `rgba(255,250,240,${this.flash * 0.6})`;
        ctx.fillRect(0, 0, VW, VH);
      }
      const vg = ctx.createRadialGradient(VW / 2, VH / 2, VW * 0.25, VW / 2, VH / 2, VW * 0.72);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.52)');
      ctx.fillStyle = vg; ctx.fillRect(0, 0, VW, VH);

      ctx.save(); ctx.globalCompositeOperation = 'overlay';
      const gx = Math.random() * 256, gy = Math.random() * 256;
      for (let y = -gy; y < VH; y += 256) {
        for (let x = -gx; x < VW; x += 256) ctx.drawImage(this.grain, x, y);
      }
      ctx.restore();

      // Subtle shot progress pips + tap hint in top-left letterbox
      ctx.save();
      const pipW = 24, gap = 6, startX = 24, pipY = 26;
      for (let i = 0; i < SHOTS.length; i++) {
        ctx.fillStyle = i < sh.i ? 'rgba(255,217,138,0.85)' : 'rgba(255,255,255,0.22)';
        ctx.fillRect(startX + i * (pipW + gap), pipY, pipW, 4);
        if (i === sh.i) {
          ctx.fillStyle = '#ff6b4a';
          ctx.fillRect(startX + i * (pipW + gap), pipY, pipW * sh.p, 4);
        }
      }
      ctx.font = '700 12px "Malgun Gothic", sans-serif';
      ctx.fillStyle = 'rgba(235,220,245,0.68)';
      ctx.textAlign = 'left';
      ctx.fillText('탭 / Space ➔ 다음 컷', startX, pipY + 20);
      ctx.restore();
    }
  }

  window.NopangCinematic = NopangCinematic;
})();
