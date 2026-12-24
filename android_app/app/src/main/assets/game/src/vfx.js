// Super Nopang: Eclipse Wonderland — Round 2 Combat VFX, Tactile Juice & Diablo Atmosphere Engine
// Resolves QA Round 1 Tickets: VFX-01, VFX-02, VFX-03, CHAR-01, CHAR-02, ENV-01, ENV-02, ENV-03

(function () {
  const TIER_PALETTES = {
    1: { core: '#ffffff', mid: '#7ce8ff', glow: '#1fa2ff', sparks: ['#c8f4ff', '#ffe599'] },
    2: { core: '#fffbe0', mid: '#38bdf8', glow: '#0284c7', sparks: ['#bae6fd', '#ffe599'] },
    3: { core: '#fff7ed', mid: '#f97316', glow: '#b91c1c', sparks: ['#ffd046', '#ff5722'] },
    4: { core: '#fff6cc', mid: '#ff3b1f', glow: '#9e001c', sparks: ['#ffd046', '#ff2a00'] }
  };

  class NopangVFX {
    constructor(vw = 1280, vh = 720) {
      this.VW = vw;
      this.VH = vh;

      this.slashes = [];
      this.impacts = [];
      this.bolts = [];
      this.sparks = [];
      this.bossZones = [];
      this.bossBeams = [];
      this.phaseBursts = [];
      this.afterimages = [];
      this.wings = [];
      this.popups = [];
      this.capeTrail = [];
      this.bossZones = [];
      this.bossBeams = [];
      this.phaseBursts = [];

      // Unscaled real-time timers so Hit-Stop / Slow-Mo never shrink peak VFX!
      this.crimsonVignette = 0;
      this.parryFlash = 0;
      this.parryDomeHold = 0;   // Keeps overcharged golden-cyan hex shield dome visible for 340ms!
      this.thunderDim = 0;
      this.zoomPulse = 0;
      this.parryStamp = { active: false, timer: 0, maxTimer: 0.85, text: '⚡ JUST PARRY!' };

      // Pre-baked offscreen textures for silky 60fps on Android mobile
      this.texTorch = this._bakeRadialGlow(256, [
        [0.0, 'rgba(255, 220, 145, 0.28)'],
        [0.28, 'rgba(255, 112, 28, 0.18)'],
        [0.65, 'rgba(185, 28, 28, 0.06)'],
        [1.0, 'rgba(185, 28, 28, 0)']
      ]);
      this.texShadow = this._bakeShadowEllipse(128, 36);
      this.texFog = this._bakeFogStrip(512, 96);
    }

    _bakeRadialGlow(size, stops) {
      const c = document.createElement('canvas');
      c.width = size; c.height = size;
      const g = c.getContext('2d');
      const r = size / 2;
      const grad = g.createRadialGradient(r, r, 2, r, r, r);
      for (const [p, col] of stops) grad.addColorStop(p, col);
      g.fillStyle = grad;
      g.fillRect(0, 0, size, size);
      return c;
    }

    _bakeShadowEllipse(w, h) {
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const g = c.getContext('2d');
      g.save();
      g.translate(w / 2, h / 2);
      g.scale(1, h / w);
      const grad = g.createRadialGradient(0, 0, 4, 0, 0, w / 2);
      grad.addColorStop(0, 'rgba(5, 3, 10, 0.72)');
      grad.addColorStop(0.6, 'rgba(5, 3, 10, 0.34)');
      grad.addColorStop(1, 'rgba(5, 3, 10, 0)');
      g.fillStyle = grad;
      g.beginPath();
      g.arc(0, 0, w / 2, 0, Math.PI * 2);
      g.fill();
      g.restore();
      return c;
    }

    _bakeFogStrip(w, h) {
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const g = c.getContext('2d');
      for (let i = 0; i < 16; i++) {
        const cx = (i / 16) * w + (i % 3) * 18;
        const cy = h * 0.62 + Math.sin(i * 1.9) * 14;
        const r = 46 + (i % 4) * 16;
        const grad = g.createRadialGradient(cx, cy, 4, cx, cy, r);
        grad.addColorStop(0, 'rgba(170, 165, 175, 0.20)');
        grad.addColorStop(0.55, 'rgba(105, 98, 112, 0.08)');
        grad.addColorStop(1, 'rgba(70, 65, 80, 0)');
        g.fillStyle = grad;
        g.beginPath();
        g.arc(cx, cy, r, 0, Math.PI * 2);
        g.fill();
      }
      return c;
    }

    getTierPalette(tier, isBerserk = false) {
      if (isBerserk) return TIER_PALETTES[4];
      return TIER_PALETTES[Math.max(1, Math.min(3, tier))] || TIER_PALETTES[1];
    }

    clear() {
      this.slashes = [];
      this.impacts = [];
      this.bolts = [];
      this.sparks = [];
      this.bossZones = [];
      this.bossBeams = [];
      this.phaseBursts = [];
      this.afterimages = [];
      this.wings = [];
      this.popups = [];
      this.capeTrail = [];
      this.bossZones = [];
      this.bossBeams = [];
      this.phaseBursts = [];
      this.crimsonVignette = 0;
      this.parryFlash = 0;
      this.parryDomeHold = 0;
      this.thunderDim = 0;
      this.zoomPulse = 0;
      this.parryStamp.active = false;
    }

    // === [VFX-03] TAPERED CRESCENT SLASHES & WHIRLWIND FINISHER ===
    spawnSlash(x, y, facing, comboStep, tier, isBerserk) {
      const pal = this.getTierPalette(tier, isBerserk);
      const dur = comboStep === 3 ? 0.38 : (comboStep === 2 ? 0.20 : 0.18);
      this.slashes.push({
        x, y, facing, comboStep, pal,
        life: dur, maxLife: dur,
        radius: (comboStep === 3 ? 86 : (comboStep === 2 ? 78 : 68)) * (isBerserk ? 1.32 : 1.0)
      });
      const sparkCount = comboStep === 3 ? 18 : (comboStep === 2 ? 9 : 6);
      for (let i = 0; i < sparkCount; i++) {
        const ang = comboStep === 3
          ? (i / sparkCount) * Math.PI * 2 + Math.random() * 0.25
          : (facing > 0 ? 0 : Math.PI) + (Math.random() - 0.5) * 1.45;
        const spd = 190 + Math.random() * 290;
        this.sparks.push({
          kind: i % 3 === 0 ? 'diamond' : 'line',
          x: x + Math.cos(ang) * 28,
          y: y + Math.sin(ang) * 20,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - (comboStep === 2 ? 120 : 25),
          len: 12 + Math.random() * 14,
          r: 4 + Math.random() * 3,
          color: pal.sparks[i % pal.sparks.length],
          life: 0.18 + Math.random() * 0.15,
          maxLife: 0.33
        });
      }
    }

    spawnHitImpact(x, y, dirX, tier, isCrit = false, isBerserk = false) {
      const pal = this.getTierPalette(tier, isBerserk);
      if (isCrit) this.zoomPulse = Math.max(this.zoomPulse, 0.14);
      this.impacts.push({
        kind: 'starburst',
        x, y, dirX: dirX || 1, pal, isCrit,
        life: isCrit ? 0.28 : 0.18,
        maxLife: isCrit ? 0.28 : 0.18
      });
      // Diablo-style visceral soul/blood-ember spray + radial flash ring on crit
      const count = isCrit ? 24 : 14;
      const baseAng = dirX >= 0 ? 0 : Math.PI;
      for (let i = 0; i < count; i++) {
        const ang = baseAng + (Math.random() - 0.5) * 2.05;
        const spd = (isCrit ? 370 : 260) + Math.random() * 320;
        this.sparks.push({
          kind: i % 3 === 0 ? 'diamond' : 'line',
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 75,
          len: isCrit ? 24 + Math.random() * 18 : 14 + Math.random() * 12,
          r: isCrit ? 6 : 4.5,
          color: isCrit ? (i % 3 === 0 ? '#fff9c4' : (i % 3 === 1 ? '#ff6b2b' : '#e11d48')) : pal.sparks[i % pal.sparks.length],
          life: 0.22 + Math.random() * 0.18,
          maxLife: 0.40
        });
      }
    }

    // Diablo-style elemental burst (Just-Thaw-Parry frost shatter, Whirlwind Ink-Dispersal, Storm Dash)
    spawnElementalBurst(x, y, kind = 'thaw') {
      const colorMap = {
        thaw: ['#e0faff', '#38bdf8', '#fb923c'],
        ink_clear: ['#ffffff', '#5eead4', '#38bdf8'],
        storm_dash: ['#fff7cc', '#60a5fa', '#c084fc'],
        void_flip: ['#f5d0fe', '#a855f7', '#fb7185']
      };
      const cols = colorMap[kind] || colorMap.thaw;
      this.impacts.push({ kind: 'parry_burst', x, y, life: 0.34, maxLife: 0.34 });
      for (let i = 0; i < 20; i++) {
        const ang = (i / 20) * Math.PI * 2 + Math.random() * 0.2;
        const spd = 220 + Math.random() * 310;
        this.sparks.push({
          kind: i % 2 === 0 ? 'star' : 'line',
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 40,
          len: 18 + Math.random() * 12,
          r: 6,
          color: cols[i % cols.length],
          life: 0.30 + Math.random() * 0.14,
          maxLife: 0.44
        });
      }
    }

    spawnStompShockwave(x, y) {
      this.impacts.push({ kind: 'stomp', x, y, life: 0.24, maxLife: 0.24 });
      for (let i = 0; i < 6; i++) {
        const side = i < 3 ? -1 : 1;
        this.sparks.push({
          kind: 'star',
          x: x + side * (12 + (i % 3) * 14),
          y: y - 4,
          vx: side * (125 + (i % 3) * 85),
          vy: -135 - (i % 3) * 55,
          r: 7 + (i % 2) * 3,
          color: i % 2 === 0 ? '#ffe866' : '#ffffff',
          life: 0.28, maxLife: 0.28
        });
      }
    }

    spawnFireballExplosion(x, y) {
      this.impacts.push({ kind: 'fire_blast', x, y, life: 0.28, maxLife: 0.28 });
      for (let i = 0; i < 18; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 150 + Math.random() * 290;
        this.sparks.push({
          kind: 'line',
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 70,
          len: 12 + Math.random() * 12,
          color: i % 2 === 0 ? '#ffd166' : '#ff4500',
          life: 0.24 + Math.random() * 0.18,
          maxLife: 0.42
        });
      }
    }

    // === [VFX-01] 420ms MULTI-BRANCH THUNDER BOLT WITH CLOUD FLARE & GROUND SHOCK ===
    spawnThunderBolt(x, topY, bottomY) {
      this.thunderDim = 0.26;
      const pts = this._generateBoltPoints(x, topY, x + (Math.random() - 0.5) * 26, bottomY, 6, 34);
      const branches = [];
      for (let i = 2; i < pts.length - 3; i += 2) {
        if (branches.length < 4) {
          const p = pts[i];
          const dir = (branches.length % 2 === 0) ? 1 : -1;
          branches.push(this._generateBoltPoints(
            p.x, p.y,
            p.x + dir * (55 + Math.random() * 65),
            p.y + 75 + Math.random() * 70,
            3, 16
          ));
        }
      }
      this.bolts.push({
        baseX: x, topY, bottomY,
        pts, branches,
        groundX: pts[pts.length - 1].x,
        groundY: bottomY,
        resampleTimer: 0.055,
        life: 0.42, maxLife: 0.42
      });
      for (let i = 0; i < 16; i++) {
        const ang = -Math.PI * Math.random();
        const spd = 180 + Math.random() * 280;
        this.sparks.push({
          kind: i % 3 === 0 ? 'star' : 'line',
          x: pts[pts.length - 1].x + (Math.random() - 0.5) * 32,
          y: bottomY - 8,
          vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 55,
          len: 16, r: 6,
          color: i % 2 === 0 ? '#ffffff' : (i % 3 === 0 ? '#fff3a8' : '#47e8ff'),
          life: 0.30, maxLife: 0.30
        });
      }
    }

    _generateBoltPoints(x1, y1, x2, y2, depth, disp) {
      let pts = [{ x: x1, y: y1 }, { x: x2, y: y2 }];
      let d = disp;
      for (let s = 0; s < depth; s++) {
        const next = [pts[0]];
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], b = pts[i + 1];
          next.push({
            x: (a.x + b.x) / 2 + (Math.random() - 0.5) * 2 * d,
            y: (a.y + b.y) / 2
          });
          next.push(b);
        }
        pts = next;
        d *= 0.54;
      }
      return pts;
    }

    // === [VFX-02] GUARD BLOCK & JUST-PARRY CONTACT EXPLOSION ===
    spawnGuardBlock(x, y, normalX) {
      this.impacts.push({ kind: 'guard_block', x, y, life: 0.24, maxLife: 0.24 });
      const baseAng = normalX >= 0 ? 0 : Math.PI;
      for (let i = 0; i < 14; i++) {
        const ang = baseAng + (Math.random() - 0.5) * 1.45;
        const spd = 230 + Math.random() * 270;
        this.sparks.push({
          kind: 'line',
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 65,
          len: 16 + Math.random() * 10,
          color: i % 3 === 0 ? '#ffffff' : (i % 3 === 1 ? '#ffd466' : '#4ae8ff'),
          life: 0.26, maxLife: 0.26
        });
      }
      this.spawnPopup(x - normalX * 28, y - 58, '🛡 GUARDED', '#b8faff', 'guard');
    }

    spawnPerfectParry(x, y) {
      this.parryFlash = 0.32;
      this.parryDomeHold = 0.36; // Keeps overcharged gold-cyan hex shield dome brightly lit!
      this.zoomPulse = 0.28;
      this.parryStamp = { active: true, timer: 0.85, maxTimer: 0.85, text: '⚡ JUST PARRY!' };
      this.impacts.push({ kind: 'parry_burst', x, y, life: 0.38, maxLife: 0.38 });
      for (let i = 0; i < 24; i++) {
        const ang = (i / 24) * Math.PI * 2 + Math.random() * 0.14;
        const spd = 280 + Math.random() * 360;
        this.sparks.push({
          kind: i % 3 === 0 ? 'star' : 'line',
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          len: 22 + Math.random() * 18,
          r: 7,
          color: i % 2 === 0 ? '#ffe680' : '#47e8ff',
          life: 0.36 + Math.random() * 0.12,
          maxLife: 0.48
        });
      }
    }

    spawnHurtVignette() { this.crimsonVignette = 0.38; }

    spawnAfterimage(x, y, facing, spriteKey, tier, isBerserk) {
      if (this.afterimages.length > 8) this.afterimages.shift();
      this.afterimages.push({
        x, y, facing, spriteKey,
        tint: isBerserk ? '#ff5522' : (tier >= 3 ? '#fbbf24' : '#38bdf8'),
        life: 0.18, maxLife: 0.18
      });
    }

    spawnWingBurst(x, y, tier) {
      this.wings.push({ x, y, color: tier >= 3 ? '#fb923c' : '#bae6fd', life: 0.28, maxLife: 0.28 });
      for (let i = 0; i < 8; i++) {
        const side = i < 4 ? -1 : 1;
        this.sparks.push({
          kind: 'ash',
          x: x + side * (16 + Math.random() * 20),
          y: y - 10 + (Math.random() - 0.5) * 16,
          vx: side * (70 + Math.random() * 90),
          vy: 30 + Math.random() * 60,
          r: 4 + Math.random() * 3,
          color: tier >= 3 ? '#ffd066' : '#e0f2fe',
          life: 0.32, maxLife: 0.32
        });
      }
    }

    spawnFootDust(x, y, facing, count = 4, ember = false) {
      for (let i = 0; i < count; i++) {
        this.sparks.push({
          kind: 'ash',
          x: x + (Math.random() - 0.5) * 18,
          y: y - 2,
          vx: -facing * (25 + Math.random() * 55) + (Math.random() - 0.5) * 35,
          vy: -18 - Math.random() * 48,
          r: 3 + Math.random() * 4,
          color: (ember && i === 0) ? '#ff8c2b' : '#727285',
          life: 0.28 + Math.random() * 0.14,
          maxLife: 0.42
        });
      }
    }

    // [VFX-03] Dispersed popup spacing so rapid multi-hits never overlap!
    spawnPopup(x, y, text, color = '#fff8e7', style = 'normal') {
      let ox = style === 'guard' ? 0 : (Math.random() - 0.5) * 44;
      let oy = 0;
      for (const existing of this.popups) {
        if (Math.abs(existing.x - (x + ox)) < 115 && Math.abs(existing.y - (y + oy)) < 36) {
          oy -= 34;
        }
      }
      this.popups.push({
        x: x + ox, y: y + oy, text, color, style,
        vx: (ox >= 0 ? 1 : -1) * (24 + Math.random() * 22),
        vy: style === 'crit' ? -155 : -110,
        life: style === 'crit' ? 0.85 : 0.65,
        maxLife: style === 'crit' ? 0.85 : 0.65
      });
    }

    updateCape(x, y, facing, vx, dt) {
      this.capeTrail.unshift({ x: x - facing * 10, y: y - 44 });
      if (this.capeTrail.length > 5) this.capeTrail.pop();
      for (let i = 1; i < this.capeTrail.length; i++) {
        this.capeTrail[i].x -= facing * (45 + Math.abs(vx) * 0.18) * dt;
        this.capeTrail[i].y += Math.sin(performance.now() * 0.012 + i) * 16 * dt;
      }
    }

    // Uses unscaled rawDt for visual crispness during hit-stop/slow-mo!
    update(dt, rawDt = dt) {
      if (this.crimsonVignette > 0) this.crimsonVignette = Math.max(0, this.crimsonVignette - rawDt);
      if (this.parryFlash > 0) this.parryFlash = Math.max(0, this.parryFlash - rawDt);
      if (this.parryDomeHold > 0) this.parryDomeHold = Math.max(0, this.parryDomeHold - rawDt);
      if (this.thunderDim > 0) this.thunderDim = Math.max(0, this.thunderDim - rawDt);
      if (this.zoomPulse > 0) this.zoomPulse = Math.max(0, this.zoomPulse - rawDt);
      if (this.parryStamp.active) {
        this.parryStamp.timer -= rawDt;
        if (this.parryStamp.timer <= 0) this.parryStamp.active = false;
      }

      for (const s of this.slashes) s.life -= rawDt;
      this.slashes = this.slashes.filter(s => s.life > 0);

      for (const im of this.impacts) im.life -= rawDt;
      this.impacts = this.impacts.filter(im => im.life > 0);

      for (const b of this.bolts) {
        b.life -= rawDt;
        b.resampleTimer -= rawDt;
        if (b.resampleTimer <= 0 && b.life > 0.12) {
          b.resampleTimer = 0.055;
          b.pts = this._generateBoltPoints(b.baseX, b.topY, b.groundX, b.bottomY, 6, 30);
        }
      }
      this.bolts = this.bolts.filter(b => b.life > 0);

      for (const sp of this.sparks) {
        sp.life -= rawDt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        if (sp.kind === 'line' || sp.kind === 'diamond') {
          sp.vx *= 0.92;
          sp.vy = sp.vy * 0.92 + 180 * dt;
        } else if (sp.kind === 'star') {
          sp.vy += 420 * dt;
        } else {
          sp.vx *= 0.94;
          sp.vy -= 12 * dt;
        }
      }
      this.sparks = this.sparks.filter(sp => sp.life > 0);

      for (const af of this.afterimages) af.life -= rawDt;
      this.afterimages = this.afterimages.filter(af => af.life > 0);

      for (const w of this.wings) w.life -= rawDt;
      this.wings = this.wings.filter(w => w.life > 0);

      for (const pp of this.popups) {
        pp.life -= rawDt;
        pp.x += pp.vx * rawDt;
        pp.y += pp.vy * rawDt;
        pp.vy += 220 * rawDt;
      }
      this.popups = this.popups.filter(pp => pp.life > 0);

      for (const pb of this.phaseBursts) pb.life -= rawDt;
      this.phaseBursts = this.phaseBursts.filter(pb => pb.life > 0);

      for (const bz of this.bossZones) bz.life -= dt;
      this.bossZones = this.bossZones.filter(bz => bz.life > 0);

      for (const bm of this.bossBeams) {
        bm.life -= dt;
        if (bm.rotSpeed) {
          bm.angle = (bm.angle || 0) + bm.rotSpeed * dt;
          const len = bm.length || 680;
          bm.x1 = bm.pivotX - Math.cos(bm.angle) * len;
          bm.y1 = bm.pivotY - Math.sin(bm.angle) * len;
          bm.x2 = bm.pivotX + Math.cos(bm.angle) * len;
          bm.y2 = bm.pivotY + Math.sin(bm.angle) * len;
        }
      }
      this.bossBeams = this.bossBeams.filter(bm => bm.life > 0);
    }

    // === v1.3.0 COLOSSAL BOSS MULTI-LAYER VFX SYSTEM ===
    spawnPhaseBurst(x, y, theme = 'crimson') {
      const paletteMap = {
        crimson:  ['#ff2e4c', '#fbbf24', '#fff5cc'],
        storm:    ['#38bdf8', '#fde047', '#e0faff'],
        abyss:    ['#14b8a6', '#be123c', '#99f6e4'],
        hellforge:['#ea580c', '#facc15', '#fff7ed'],
        frost:    ['#38bdf8', '#e0f2fe', '#ffffff'],
        astral:   ['#a855f7', '#f59e0b', '#fae8ff']
      };
      const cols = paletteMap[theme] || paletteMap.crimson;
      this.phaseBursts.push({ x, y, cols, life: 0.92, maxLife: 0.92 });
      this.parryFlash = Math.max(this.parryFlash, 0.28);
      this.zoomPulse = 0.26;
      for (let i = 0; i < 42; i++) {
        const a = (i / 42) * Math.PI * 2 + (Math.random() - 0.5) * 0.18;
        const spd = 220 + Math.random() * 520;
        this.sparks.push({
          x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 70,
          color: cols[i % cols.length],
          kind: i % 3 === 0 ? 'diamond' : 'line',
          r: 5 + Math.random() * 5, len: 14 + Math.random() * 16,
          life: 0.45 + Math.random() * 0.45, maxLife: 0.90
        });
      }
    }

    spawnBossZone(x, y, w, h, kind = 'rune', duration = 0.75, color = '#ef4444') {
      this.bossZones.push({ x, y, w, h, kind, color, life: duration, maxLife: duration });
    }

    spawnBossBeam(x1, y1, x2, y2, width = 34, color = '#ef4444', coreColor = '#fff7cc', duration = 1.1, rotSpeed = 0, pivotX = null, pivotY = null) {
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const length = Math.hypot(x2 - x1, y2 - y1) * 0.5;
      this.bossBeams.push({
        x1, y1, x2, y2, width, color, coreColor,
        life: duration, maxLife: duration,
        rotSpeed, angle, length,
        pivotX: pivotX !== null ? pivotX : (x1 + x2) * 0.5,
        pivotY: pivotY !== null ? pivotY : (y1 + y2) * 0.5
      });
    }

    renderBossOrbitWeapons(ctx, b, time) {
      const cx = b.x + b.w / 2;
      const cy = b.y + b.h * 0.46;
      const sc = b.renderScale || 1;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      if (b.type === 'carmine') {
        if (b.phase >= 2) {
          const r = (92 + b.phase * 28) * sc;
          ctx.strokeStyle = b.phase >= 3 ? 'rgba(255, 68, 88, 0.72)' : 'rgba(220, 38, 38, 0.48)';
          ctx.lineWidth = b.phase >= 3 ? 4 : 2.5;
          ctx.beginPath(); ctx.arc(cx, cy - 28 * sc, r, 0, Math.PI * 2); ctx.stroke();
          const sigils = b.phase >= 3 ? 6 : 4;
          for (let i = 0; i < sigils; i++) {
            const a = time * (b.phase >= 3 ? 1.8 : 1.1) + (i / sigils) * Math.PI * 2;
            const sx = cx + Math.cos(a) * r;
            const sy = cy - 24 * sc + Math.sin(a) * r * 0.75;
            ctx.fillStyle = '#ff4458';
            ctx.beginPath(); ctx.arc(sx, sy, 8 * sc, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fde047';
            ctx.beginPath(); ctx.arc(sx, sy, 3.5 * sc, 0, Math.PI * 2); ctx.fill();
          }
        }
      } else if (b.type === 'azrakal') {
        if (b.phase >= 2) {
          const wingCount = b.phase >= 3 ? 3 : 2;
          const span = (135 + b.phase * 48) * sc;
          for (const side of [-1, 1]) {
            for (let k = 0; k < wingCount; k++) {
              const flap = Math.sin(time * (5.5 + b.phase) + k * 0.8) * 18;
              const wx = cx + side * span * (0.95 - k * 0.14);
              const wy = cy - (75 - k * 54) * sc + flap;
              const grad = ctx.createLinearGradient(cx, cy, wx, wy);
              grad.addColorStop(0, 'rgba(56, 189, 248, 0.58)');
              grad.addColorStop(0.65, b.phase >= 3 ? 'rgba(250, 204, 21, 0.42)' : 'rgba(56, 189, 248, 0.34)');
              grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
              ctx.fillStyle = grad;
              ctx.beginPath();
              ctx.moveTo(cx + side * 26, cy - 20 + k * 24);
              ctx.quadraticCurveTo(cx + side * span * 0.52, wy - 44 * sc, wx, wy);
              ctx.lineTo(wx - side * 34 * sc, wy + 52 * sc);
              ctx.closePath();
              ctx.fill();
              ctx.strokeStyle = b.phase >= 3 ? 'rgba(254, 240, 138, 0.75)' : 'rgba(125, 211, 252, 0.65)';
              ctx.lineWidth = 2.4;
              ctx.stroke();
            }
          }
        }
        if (b.phase >= 3) {
          ctx.strokeStyle = 'rgba(253, 224, 71, 0.82)';
          ctx.lineWidth = 4;
          ctx.beginPath(); ctx.ellipse(cx, b.y + 34, 128 * sc, 28 * sc, 0, 0, Math.PI * 2); ctx.stroke();
          for (let i = 0; i < 3; i++) {
            const a = time * 2.2 + (i / 3) * Math.PI * 2;
            const mx = cx + Math.cos(a) * 175 * sc;
            const my = cy - 20 + Math.sin(a) * 90 * sc;
            ctx.fillStyle = '#38bdf8';
            ctx.beginPath();
            ctx.moveTo(mx, my - 22); ctx.lineTo(mx + 13, my); ctx.lineTo(mx, my + 22); ctx.lineTo(mx - 13, my);
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
          }
        }
      } else if (b.type === 'kraken') {
        if (b.phase >= 2) {
          const by = b.y + b.h - 10;
          for (let k = 0; k < 3; k++) {
            const rx = (120 + k * 42 + Math.sin(time * 4 + k) * 10) * sc;
            ctx.strokeStyle = k % 2 === 0 ? 'rgba(45, 212, 191, 0.55)' : 'rgba(225, 29, 72, 0.52)';
            ctx.lineWidth = 3.5;
            ctx.beginPath(); ctx.ellipse(cx, by, rx, rx * 0.22, 0, 0, Math.PI * 2); ctx.stroke();
          }
        }
      } else if (b.type === 'hephaisto') {
        if (b.phase >= 2) {
          const gr = (108 + b.phase * 22) * sc;
          ctx.save();
          ctx.translate(cx, cy - 36 * sc);
          ctx.rotate(time * (b.phase >= 3 ? 2.1 : 1.1));
          ctx.strokeStyle = b.phase >= 3 ? 'rgba(251, 146, 60, 0.82)' : 'rgba(234, 88, 12, 0.55)';
          ctx.lineWidth = b.phase >= 3 ? 6 : 4;
          ctx.beginPath(); ctx.arc(0, 0, gr, 0, Math.PI * 2); ctx.stroke();
          for (let t = 0; t < 12; t++) {
            const a = (t / 12) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * (gr - 8), Math.sin(a) * (gr - 8));
            ctx.lineTo(Math.cos(a) * (gr + 18), Math.sin(a) * (gr + 18));
            ctx.stroke();
          }
          ctx.restore();
        }
      } else if (b.type === 'bergar') {
        if (b.phase >= 2) {
          const nScythe = b.phase >= 3 ? 6 : 3;
          const r = (145 + b.phase * 25) * sc;
          for (let i = 0; i < nScythe; i++) {
            const a = time * (b.phase >= 3 ? 2.1 : 1.3) + (i / nScythe) * Math.PI * 2;
            const sx = cx + Math.cos(a) * r;
            const sy = cy - 12 + Math.sin(a) * r * 0.72;
            ctx.save();
            ctx.translate(sx, sy);
            ctx.rotate(a + Math.PI * 0.5);
            ctx.fillStyle = '#7dd3fc';
            ctx.beginPath();
            ctx.arc(0, 0, 22 * sc, -0.7, 1.4);
            ctx.lineTo(0, 0);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
            ctx.restore();
          }
        }
      } else if (b.type === 'astral') {
        const ringCount = b.phase + 1;
        for (let k = 0; k < ringCount; k++) {
          ctx.save();
          ctx.translate(cx, cy - 30 * sc);
          ctx.rotate(time * (0.7 + k * 0.45) * (k % 2 === 0 ? 1 : -1));
          const rx = (115 + k * 34) * sc;
          const ry = rx * (0.42 + (k % 2) * 0.25);
          ctx.strokeStyle = k % 2 === 0 ? 'rgba(245, 190, 72, 0.75)' : 'rgba(192, 102, 255, 0.65)';
          ctx.lineWidth = 3.2;
          ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        }
        if (b.phase >= 2) {
          const nBlades = b.phase >= 3 ? 6 : 4;
          const r = (155 + b.phase * 22) * sc;
          for (let i = 0; i < nBlades; i++) {
            const a = -time * 1.4 + (i / nBlades) * Math.PI * 2;
            const bx = cx + Math.cos(a) * r;
            const by = cy - 18 + Math.sin(a) * r * 0.75;
            ctx.save();
            ctx.translate(bx, by);
            ctx.rotate(a + Math.PI * 0.5);
            ctx.fillStyle = '#e879f9';
            ctx.beginPath();
            ctx.moveTo(0, -28); ctx.lineTo(8, 8); ctx.lineTo(0, 24); ctx.lineTo(-8, 8);
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 2; ctx.stroke();
            ctx.restore();
          }
        }
      }
      ctx.restore();
    }

    renderBossArenaAtmosphere(ctx, boss, time) {
      if (!boss || !boss.alive || boss.phase < 2) return;
      const VW = this.VW, VH = this.VH;
      const p3 = boss.phase >= 3;
      const colMap = {
        carmine:   p3 ? 'rgba(185, 20, 44, 0.34)'  : 'rgba(153, 27, 27, 0.20)',
        azrakal:   p3 ? 'rgba(14, 116, 180, 0.30)' : 'rgba(56, 189, 248, 0.16)',
        kraken:    p3 ? 'rgba(15, 118, 110, 0.32)' : 'rgba(15, 118, 110, 0.18)',
        hephaisto: p3 ? 'rgba(217, 70, 12, 0.34)'  : 'rgba(234, 88, 12, 0.18)',
        bergar:    p3 ? 'rgba(56, 189, 248, 0.32)' : 'rgba(125, 211, 252, 0.18)',
        astral:    p3 ? 'rgba(126, 34, 206, 0.38)' : 'rgba(168, 85, 247, 0.22)',
        malakor:   p3 ? 'rgba(185, 20, 44, 0.30)'  : 'rgba(153, 27, 27, 0.16)'
      };
      const col = colMap[boss.type] || colMap.malakor;
      const pulse = 0.85 + 0.15 * Math.sin(time * (p3 ? 6 : 3.5));
      ctx.save();
      const vg = ctx.createRadialGradient(VW / 2, VH / 2, VW * 0.28, VW / 2, VH / 2, VW * 0.66);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, col);
      ctx.globalAlpha = pulse;
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, VW, VH);

      if (boss.type === 'astral' && p3) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = 'rgba(245, 190, 72, 0.45)';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(VW / 2, 118, 54 + Math.sin(time * 4) * 4, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }

    // === [ENV-02] DIABLO II BACKGROUND ATMOSPHERE (THEME-DRIVEN FOR ALL 4 STAGES!) ===
    renderBackgroundAtmosphere(ctx, stageTheme, camX, time, wonderActive, bossPhase2) {
      const VW = this.VW, VH = this.VH;
      ctx.save();

      // 1. Stage 4 ('eclipse') Soft Atmospheric Crimson Eclipse Sky Pulse
      if (stageTheme === 'eclipse' || stageTheme === 3) {
        const boost = bossPhase2 ? 0.08 : 0;
        const pulse = 0.08 + 0.04 * Math.sin(time * 2.2) + boost;
        const eg = ctx.createLinearGradient(0, 0, VW * 0.65, VH * 0.65);
        eg.addColorStop(0, `rgba(190, 28, 28, ${pulse})`);
        eg.addColorStop(0.55, `rgba(140, 18, 24, ${pulse * 0.45})`);
        eg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = eg;
        ctx.fillRect(0, 0, VW, VH);
      }

      // 2. Volumetric Diagonal God-Rays (all 6 world themes differentiated!)
      const themeRays = {
        cathedral: 'rgba(148, 170, 196, 0.07)',
        catacombs: 'rgba(190, 38, 38, 0.07)',
        spire: 'rgba(192, 132, 252, 0.06)',
        eclipse: 'rgba(215, 42, 36, 0.09)',
        storm_sky: 'rgba(147, 197, 253, 0.08)',
        blood_sea: 'rgba(56, 228, 245, 0.08)',
        hellforge: 'rgba(251, 146, 60, 0.09)',
        frost_necropolis: 'rgba(165, 243, 252, 0.08)',
        astral_void: 'rgba(192, 132, 252, 0.09)'
      };
      const rayColor = wonderActive ? 'rgba(168, 85, 247, 0.09)' : (themeRays[stageTheme] || themeRays.eclipse);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 4; i++) {
        const rx = ((i * 390 - camX * 0.16) % (VW + 360) + (VW + 360)) % (VW + 360) - 180;
        const rw = 95 + (i % 2) * 55;
        const alphaScale = 0.65 + 0.35 * Math.sin(time * 0.9 + i * 1.7);
        const grad = ctx.createLinearGradient(rx, 0, rx + 180, VH * 0.85);
        grad.addColorStop(0, rayColor);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = alphaScale;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(rx, 0);
        ctx.lineTo(rx + rw, 0);
        ctx.lineTo(rx + rw + 220, VH * 0.88);
        ctx.lineTo(rx + 180, VH * 0.88);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 3. Rolling Low-Lying Catacomb / Graveyard Fog (skipped in vertical spire sky)
      if (stageTheme !== 'spire') {
        const fogOffset = (camX * 0.45 + time * 18) % 512;
        ctx.save();
        ctx.globalAlpha = stageTheme === 'catacombs' ? 0.36 : 0.32;
        for (let x = -fogOffset; x < VW + 512; x += 512) {
          ctx.drawImage(this.texFog, x, VH - 208, 512, 108);
        }
        ctx.restore();
      }

      // 4. Thunder brief dramatic sky dim
      if (this.thunderDim > 0) {
        ctx.fillStyle = `rgba(8, 4, 20, ${Math.min(0.42, this.thunderDim * 1.7)})`;
        ctx.fillRect(0, 0, VW, VH);
      }
      ctx.restore();
    }

    // === [ENV-01] ORNATE PIL GOTHIC BRAZIERS (VERTICAL SPIRE SANCTUARY SUPPORT INCLUDED!) ===
    renderWorldBraziers(ctx, camX, stage, grid, doors, shrines, chests, coins, brazierImg, time) {
      if (!brazierImg) return;
      const TS = 64;
      if (stage.scrollMode === 'vertical') {
        // Place sanctuary braziers cleanly on Stage 3 mid-level sanctuary floor (ty=24)
        const gy = 24 * TS;
        [2, 8, 17, 23].forEach((tx, idx) => {
          const bx = tx * TS + 32;
          const flicker = 0.86 + 0.09 * Math.sin(time * 7.5 + idx * 2.3);
          this.renderContactShadow(ctx, bx, gy, gy, 44);
          ctx.drawImage(brazierImg, bx - 24, gy - 83, 48, 84);
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const glowR = 132 * flicker;
          ctx.drawImage(this.texTorch, bx - glowR, gy - 76 - glowR, glowR * 2, glowR * 2);
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.ellipse(bx, gy - 70, 5 * flicker, 8 * flicker, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });
        return;
      }
      const spacing = 460;
      const groundRow = 10;
      const groundY = groundRow * TS;
      const startIdx = Math.max(1, Math.floor((camX - 180) / spacing));
      const endIdx = Math.min(Math.floor((stage.width * TS - 220) / spacing), Math.ceil((camX + this.VW + 180) / spacing));

      const isSolidGround = (tx) => tx >= 0 && tx < stage.width && grid[groundRow] && (grid[groundRow][tx] === 1 || grid[groundRow][tx] === 2);

      for (let i = startIdx; i <= endIdx; i++) {
        let bx = i * spacing + 160;
        let tx = Math.floor(bx / TS);

        // Rule 1: Must have 3 consecutive solid ground tiles (tx-1, tx, tx+1) — ZERO floating over pits!
        if (!(isSolidGround(tx - 1) && isSolidGround(tx) && isSolidGround(tx + 1))) continue;

        // Rule 2: Must have ZERO tiles (platforms, bricks, ? blocks, spikes) inside clearance box [tx-1..tx+1, ty=7..9]!
        let blocked = false;
        for (let cx = tx - 1; cx <= tx + 1 && !blocked; cx++) {
          for (let cy = 7; cy <= 9; cy++) {
            if (cx >= 0 && cx < stage.width && grid[cy] && grid[cy][cx] !== 0) {
              blocked = true;
              break;
            }
          }
        }
        if (blocked) continue;

        // Rule 3: Must be >= 96px away from any Door, Shrine, Chest, or low Coin!
        const tooClose = (list, minDist) => list.some(o => Math.abs((o.x || 0) - bx) < minDist);
        if (tooClose(doors, 108) || tooClose(shrines, 96) || tooClose(chests, 96)) continue;
        if (coins.some(c => !c.taken && Math.abs((c.x + 18) - bx) < 76 && c.y > groundY - 120)) continue;

        const flicker = 0.86 + 0.09 * Math.sin(time * 7.5 + i * 2.3) + 0.05 * Math.sin(time * 18.7 + i);

        // Ground contact shadow under brazier claws
        this.renderContactShadow(ctx, bx, groundY, groundY, 44);

        // Ornate PIL Wrought-Iron Brazier Sprite (48x84, bottom snapped cleanly to groundY + 1)
        ctx.drawImage(brazierImg, bx - 24, groundY - 83, 48, 84);

        // Warm radial point-light glow + 3-layer organic Bezier flames (ZERO geometric triangles!)
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const glowR = 148 * flicker;
        ctx.drawImage(this.texTorch, bx - glowR, groundY - 76 - glowR, glowR * 2, glowR * 2);

        const baseFlameY = groundY - 64;
        const tongues = [
          { ox: -7, h: 20, w: 7, phase: 0.0, col: '#dc2626' },
          { ox: 6, h: 18, w: 6, phase: 2.1, col: '#ea580c' },
          { ox: 0, h: 26, w: 9, phase: 1.1, col: '#f97316' }
        ];
        for (const tg of tongues) {
          const sway = Math.sin(time * 11 + i + tg.phase) * 4.5;
          const fh = tg.h * flicker;
          ctx.fillStyle = tg.col;
          ctx.beginPath();
          ctx.moveTo(bx + tg.ox - tg.w, baseFlameY);
          ctx.bezierCurveTo(
            bx + tg.ox - tg.w * 0.8, baseFlameY - fh * 0.55,
            bx + tg.ox + sway * 0.6, baseFlameY - fh * 0.9,
            bx + tg.ox + sway, baseFlameY - fh * 1.18
          );
          ctx.bezierCurveTo(
            bx + tg.ox + tg.w * 0.7, baseFlameY - fh * 0.75,
            bx + tg.ox + tg.w, baseFlameY - fh * 0.35,
            bx + tg.ox + tg.w, baseFlameY
          );
          ctx.closePath();
          ctx.fill();
        }
        // Bright inner flame core
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.ellipse(bx, baseFlameY - 6, 5 * flicker, 8 * flicker, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // === [ENV-03] STAGE 2 UNDULATING MOLTEN LAVA IN PITS ONLY (ZERO FLAT RED RECTANGLE!) ===
    renderStage2PitLava(ctx, camX, stage, grid, time) {
      if (stage.id !== 2 && stage.theme !== 'hellforge') return;
      const TS = 64;
      const startTx = Math.max(0, Math.floor(camX / TS) - 1);
      const endTx = Math.min(stage.width - 1, Math.ceil((camX + this.VW) / TS) + 1);
      const surfaceY = 10.65 * TS;
      const bottomY = 12.2 * TS;

      // Scan contiguous pit segments where ground row 10 is empty (0)
      let xStart = -1;
      for (let tx = startTx; tx <= endTx + 1; tx++) {
        const isPit = tx <= endTx && grid[10][tx] === 0;
        if (isPit && xStart < 0) xStart = tx;
        if ((!isPit || tx === endTx + 1) && xStart >= 0) {
          const px0 = xStart * TS - 4;
          const px1 = tx * TS + 4;
          const w = px1 - px0;

          ctx.save();
          // 1. Upward heat glow mist above lava surface
          const heatG = ctx.createLinearGradient(0, surfaceY - 58, 0, surfaceY + 8);
          heatG.addColorStop(0, 'rgba(249, 115, 22, 0)');
          heatG.addColorStop(1, `rgba(234, 64, 24, ${0.22 + 0.06 * Math.sin(time * 3)})`);
          ctx.fillStyle = heatG;
          ctx.fillRect(px0, surfaceY - 58, w, 66);

          // 2. Undulating Molten Magma Body Polygon
          const magG = ctx.createLinearGradient(0, surfaceY, 0, bottomY);
          magG.addColorStop(0.0, '#f97316');
          magG.addColorStop(0.28, '#dc2626');
          magG.addColorStop(0.68, '#991b1b');
          magG.addColorStop(1.0, '#3b0707');
          ctx.fillStyle = magG;
          ctx.beginPath();
          ctx.moveTo(px0, bottomY);
          const steps = Math.max(8, Math.ceil(w / 14));
          for (let s = 0; s <= steps; s++) {
            const lx = px0 + (s / steps) * w;
            const ly = surfaceY + Math.sin(lx * 0.045 + time * 2.5) * 3.0 + Math.sin(lx * 0.095 - time * 1.8) * 1.8;
            ctx.lineTo(lx, ly);
          }
          ctx.lineTo(px1, bottomY);
          ctx.closePath();
          ctx.fill();

          // 3. Incandescent Yellow-Orange Molten Surface Crest Line
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          for (let s = 0; s <= steps; s++) {
            const lx = px0 + (s / steps) * w;
            const ly = surfaceY + Math.sin(lx * 0.045 + time * 2.5) * 3.0 + Math.sin(lx * 0.095 - time * 1.8) * 1.8;
            if (s === 0) ctx.moveTo(lx, ly); else ctx.lineTo(lx, ly);
          }
          ctx.stroke();

          // 4. Floating Dark Obsidian Slag Plates on lava surface
          ctx.fillStyle = '#1f1012';
          for (let k = 0; k < 3; k++) {
            const sx = px0 + 18 + ((k * 74 + time * 12) % Math.max(24, w - 52));
            const sy = surfaceY + 3 + Math.sin(sx * 0.045 + time * 2.5) * 2.5;
            ctx.beginPath();
            ctx.roundRect(sx, sy, 26, 5, 2);
            ctx.fill();
          }
          ctx.restore();

          xStart = -1;
        }
      }
    }

    renderContactShadow(ctx, cx, footY, floorY, width) {
      const dist = Math.max(0, floorY - footY);
      if (dist > 220) return;
      const ratio = Math.max(0.28, 1 - dist / 220);
      const sw = width * 1.15 * ratio;
      const sh = 18 * ratio;
      ctx.save();
      ctx.globalAlpha = 0.78 * ratio;
      ctx.drawImage(this.texShadow, cx - sw / 2, floorY - sh * 0.55, sw, sh);
      ctx.restore();
    }

    // === [CHAR-02] 3-BEAT ATTACK TELEGRAPH ===
    renderTelegraph(ctx, eyeX, eyeY, originX, originY, progress, isBoss = false) {
      if (progress <= 0 || progress >= 1) return;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Beat 1: Crimson 4-point cross eye flash
      if (progress < 0.65) {
        const a = Math.sin((progress / 0.65) * Math.PI);
        const w = (isBoss ? 52 : 32) * (0.65 + 0.5 * a);
        const h = (isBoss ? 18 : 11) * (0.65 + 0.5 * a);
        ctx.globalAlpha = a;
        ctx.fillStyle = '#ff1e42';
        ctx.beginPath();
        ctx.moveTo(eyeX - w, eyeY); ctx.lineTo(eyeX, eyeY - h * 0.45);
        ctx.lineTo(eyeX + w, eyeY); ctx.lineTo(eyeX, eyeY + h * 0.45);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(eyeX, eyeY, isBoss ? 6 : 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Beat 2: Contracting demonic rune charge circle
      if (progress > 0.15) {
        const p2 = Math.min(1, (progress - 0.15) / 0.80);
        const r = (isBoss ? 70 : 38) * (1.0 - p2 * 0.65);
        ctx.globalAlpha = 0.5 + p2 * 0.5;
        ctx.strokeStyle = p2 > 0.7 ? '#fef08a' : '#ff3b30';
        ctx.lineWidth = p2 > 0.7 ? 4.5 : 3;
        ctx.beginPath();
        ctx.arc(originX, originY, r, 0, Math.PI * 2);
        ctx.stroke();

        // Weapon-tip star glint
        ctx.save();
        ctx.translate(originX, originY);
        ctx.rotate(p2 * Math.PI * 2);
        ctx.fillStyle = p2 > 0.7 ? '#fff8c2' : '#ff6b4a';
        this._drawDiamondStar(ctx, (isBoss ? 28 : 16) * (0.6 + p2 * 0.6), (isBoss ? 9 : 5));
        ctx.restore();
      }
      ctx.restore();
    }

    // === [VFX-03] NOPANG-CENTERED BERSERK FLAME & LIGHTNING AURA (ZERO CAD DASHED CIRCLES!) ===
    renderBerserkHeroAura(ctx, cx, footY, time) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Soft pulsing crimson-violet glow right behind Nopang
      const g = ctx.createRadialGradient(cx, footY - 62, 14, cx, footY - 62, 108);
      g.addColorStop(0, 'rgba(249, 115, 22, 0.55)');
      g.addColorStop(0.52, 'rgba(185, 28, 28, 0.34)');
      g.addColorStop(1, 'rgba(147, 51, 234, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, footY - 62, 108, 0, Math.PI * 2);
      ctx.fill();

      // 7 Rising Tapered Bezier Flame Tongues hugging Nopang's silhouette!
      for (let i = 0; i < 7; i++) {
        const ox = -48 + i * 16;
        const h = 58 + (i % 3) * 26 + Math.sin(time * 12 + i * 1.4) * 14;
        const sway = Math.sin(time * 9 + i * 1.9) * 10;
        const baseY = footY - 4;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(249, 115, 22, 0.58)' : 'rgba(220, 38, 38, 0.52)';
        ctx.beginPath();
        ctx.moveTo(cx + ox - 11, baseY);
        ctx.bezierCurveTo(cx + ox - 8, baseY - h * 0.5, cx + ox + sway * 0.6, baseY - h * 0.85, cx + ox + sway, baseY - h);
        ctx.bezierCurveTo(cx + ox + 10, baseY - h * 0.6, cx + ox + 11, baseY - h * 0.25, cx + ox + 11, baseY);
        ctx.closePath();
        ctx.fill();
      }

      // 3 Crackling 4-Segment Lightning Arcs around Nopang's body!
      const jitterSeed = Math.floor(time * 18);
      for (let a = 0; a < 3; a++) {
        const baseA = (a * Math.PI * 2) / 3 + time * 2.2;
        const r = 56 + (a % 2) * 14;
        const x0 = cx + Math.cos(baseA) * r;
        const y0 = footY - 64 + Math.sin(baseA) * r * 0.85;
        const x1 = cx + Math.cos(baseA + 0.9) * r;
        const y1 = footY - 64 + Math.sin(baseA + 0.9) * r * 0.85;
        const mx = (x0 + x1) / 2 + Math.sin(jitterSeed * 3.1 + a) * 12;
        const my = (y0 + y1) / 2 + Math.cos(jitterSeed * 2.7 + a) * 12;

        ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(mx, my); ctx.lineTo(x1, y1); ctx.stroke();
        ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      ctx.restore();
    }

    // === HERO BEHIND OVERLAYS ===
    renderHeroBehind(ctx, player, images, swordTier, armorTier, isBerserk, time) {
      if (isBerserk) {
        this.renderBerserkHeroAura(ctx, player.x + player.w / 2, player.y + player.h, time);
      }

      for (const af of this.afterimages) {
        const img = images[af.spriteKey];
        if (!img) continue;
        const a = (af.life / af.maxLife) * 0.42;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.globalCompositeOperation = 'lighter';
        ctx.translate(af.x + player.w / 2, af.y + player.h);
        ctx.scale(af.facing * (isBerserk ? 1.5 : 1), isBerserk ? 1.5 : 1);
        ctx.drawImage(img, -58, -104, 116, 108);
        ctx.restore();
      }

      for (const w of this.wings) {
        const t = 1 - w.life / w.maxLife;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = (1 - t) * 0.85;
        ctx.translate(w.x, w.y - 36);
        ctx.strokeStyle = w.color;
        ctx.fillStyle = w.color;
        ctx.lineWidth = 4;
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(side * (34 + t * 32), -36 - t * 18, side * (58 + t * 36), -10 - t * 12);
          ctx.quadraticCurveTo(side * (34 + t * 20), 6, 0, 8);
          ctx.closePath();
          ctx.globalAlpha = (1 - t) * 0.35;
          ctx.fill();
          ctx.globalAlpha = (1 - t) * 0.9;
          ctx.stroke();
        }
        ctx.restore();
      }

      if ((armorTier >= 2 || isBerserk) && this.capeTrail.length >= 3) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(this.capeTrail[0].x, this.capeTrail[0].y);
        for (let i = 1; i < this.capeTrail.length; i++) {
          ctx.lineTo(this.capeTrail[i].x, this.capeTrail[i].y + i * 2.5);
        }
        ctx.strokeStyle = isBerserk ? 'rgba(255, 82, 24, 0.72)' : (armorTier >= 3 ? 'rgba(234, 88, 12, 0.62)' : 'rgba(220, 38, 38, 0.52)');
        ctx.lineWidth = isBerserk ? 15 : 10;
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.restore();
      }
    }

    // === [CHAR-01] SLEEK BLADE-EDGE RUNE SHEEN + SHIELD OUTER RIM GLEAM + [VFX-02] HEX RUNE DOME ===
    // ZERO crude circular glow dots!
    renderHeroFrontOverlays(ctx, player, swordTier, shieldTier, isGuarding, justGuardActive, guardExpand, time) {
      const cx = player.x + player.w / 2;
      const cy = player.y + player.h * 0.5;
      const f = player.facing;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // 1. Sleek Diagonal Blade-Edge Rune Sheen (follows Nopang's sword angle ~22° — NEVER a circle!)
      if (swordTier >= 2 && player.slashTimer <= 0) {
        const bx0 = cx + f * 6;
        const by0 = cy + 6;
        const bx1 = cx + f * 44;
        const by1 = cy + 20;
        const pulse = 0.55 + 0.35 * Math.sin(time * 5.2);
        // Thin tapered blade edge highlight
        ctx.strokeStyle = swordTier >= 3 ? `rgba(251, 191, 36, ${pulse})` : `rgba(56, 216, 255, ${pulse})`;
        ctx.lineWidth = swordTier >= 3 ? 3.2 : 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(bx0, by0);
        ctx.lineTo(bx1, by1);
        ctx.stroke();

        // Sliding specular glint traveling along the sword edge
        const slide = (time * 0.85) % 1;
        const gx = bx0 + (bx1 - bx0) * slide;
        const gy = by0 + (by1 - by0) * slide;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(gx - f * 6, gy - 2.2);
        ctx.lineTo(gx + f * 6, gy + 2.2);
        ctx.stroke();

        // T3 Dragonslayer tiny flickering flame licks at blade tip (never obscures face!)
        if (swordTier >= 3) {
          for (let k = 0; k < 2; k++) {
            const fh = 10 + Math.sin(time * 15 + k * 2) * 4;
            ctx.fillStyle = k === 0 ? 'rgba(251, 146, 60, 0.8)' : 'rgba(254, 240, 138, 0.85)';
            ctx.beginPath();
            ctx.moveTo(bx1 - 3, by1);
            ctx.quadraticCurveTo(bx1 + f * 3, by1 - fh, bx1 + 2, by1 - fh * 1.15);
            ctx.quadraticCurveTo(bx1 + 5, by1 - fh * 0.4, bx1 + 3, by1);
            ctx.closePath();
            ctx.fill();
          }
        }
      }

      // 2. Thin Curved Shield Outer Rim Gleam (NEVER a dot covering shield face!)
      if (shieldTier >= 2 && !isGuarding && this.parryDomeHold <= 0) {
        const sx = cx + f * 20;
        const sy = cy - 4;
        const a = 0.35 + 0.32 * Math.sin(time * 3.8);
        ctx.strokeStyle = shieldTier >= 3 ? `rgba(251, 191, 36, ${a})` : `rgba(56, 216, 255, ${a})`;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.arc(sx, sy, 16, f > 0 ? -0.95 : Math.PI - 0.95, f > 0 ? 0.95 : Math.PI + 0.95);
        ctx.stroke();
      }

      // 3. [VFX-02] HEXAGONAL RUNE SHIELD DOME (Active Guard OR 360ms Overcharged Parry Hold!)
      const showDome = isGuarding || this.parryDomeHold > 0;
      if (showDome) {
        const overcharged = justGuardActive || this.parryDomeHold > 0;
        const rad = overcharged ? 58 : (48 * Math.min(1.06, Math.max(0.55, guardExpand)));
        const startA = f > 0 ? -Math.PI * 0.48 : Math.PI - Math.PI * 0.48;
        const endA = f > 0 ? Math.PI * 0.48 : Math.PI + Math.PI * 0.48;
        const domeX = cx + f * 8;
        const domeY = cy - 2;
        const alphaMult = this.parryDomeHold > 0 ? Math.min(1, this.parryDomeHold / 0.14) : 1;

        ctx.globalAlpha = alphaMult;
        const grad = ctx.createRadialGradient(domeX, domeY, rad * 0.15, domeX, domeY, rad);
        if (overcharged) {
          grad.addColorStop(0, 'rgba(255, 240, 140, 0.14)');
          grad.addColorStop(0.68, 'rgba(255, 214, 70, 0.44)');
          grad.addColorStop(1, 'rgba(71, 232, 255, 0.85)');
        } else {
          grad.addColorStop(0, 'rgba(56, 217, 255, 0.08)');
          grad.addColorStop(0.70, 'rgba(61, 245, 255, 0.30)');
          grad.addColorStop(1, 'rgba(184, 250, 255, 0.72)');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(domeX, domeY);
        ctx.arc(domeX, domeY, rad, startA, endA);
        ctx.closePath();
        ctx.fill();

        // Crisp Hexagonal Rune Grid inside the shield dome
        ctx.strokeStyle = overcharged ? 'rgba(255, 246, 175, 0.88)' : 'rgba(130, 245, 255, 0.65)';
        ctx.lineWidth = 1.8;
        for (let k = -1; k <= 1; k++) {
          this._drawHexagon(ctx, domeX + f * (rad * 0.60), domeY + k * 19, 10);
        }
        this._drawHexagon(ctx, domeX + f * (rad * 0.34), domeY - 10, 8);
        this._drawHexagon(ctx, domeX + f * (rad * 0.34), domeY + 10, 8);

        // Bold Glowing Outer Barrier Arc
        ctx.strokeStyle = overcharged ? '#ffd84d' : '#7ef6ff';
        ctx.lineWidth = overcharged ? 6 : 4.5;
        ctx.beginPath();
        ctx.arc(domeX, domeY, rad, startA, endA);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();
    }

    _drawHexagon(ctx, cx, cy, r) {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }

    // === [VFX-03] FILLED TAPERED SICKLE CRESCENT HELPER (NO HULA-HOOP STROKES!) ===
    _drawTaperedCrescent(ctx, radius, startAngle, endAngle, maxThickness, fillStyle, alpha) {
      const steps = 20;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = fillStyle;
      ctx.beginPath();
      // Outer edge from start -> end
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const a = startAngle + (endAngle - startAngle) * t;
        const px = Math.cos(a) * radius;
        const py = Math.sin(a) * radius;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      // Inner edge back from end -> start, tapering sharply to 0 thickness at both tips!
      for (let i = steps; i >= 0; i--) {
        const t = i / steps;
        const a = startAngle + (endAngle - startAngle) * t;
        // Asymmetric sharp leading edge (peaks at t=0.72, razor point at 0 and 1!)
        const taper = Math.sin(Math.pow(t, 0.72) * Math.PI);
        const rIn = Math.max(4, radius - maxThickness * taper);
        ctx.lineTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // === [VFX-03] SERRATED DEMONIC FIREBALL RENDERER (FOR BOSS MALAKOR & BRUTES) ===
    renderSerratedFireball(ctx, cx, cy, vx, vy, r, isReflected, time) {
      const ang = Math.atan2(vy, vx);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang);
      ctx.globalCompositeOperation = 'lighter';

      // Dark obsidian smoke puff behind fireball
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(20, 14, 24, 0.55)';
      ctx.beginPath();
      ctx.ellipse(-r * 1.4, 0, r * 1.1, r * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Jagged 7-spike Serrated Flame Crown trailing backward!
      const outerCol = isReflected ? '#06b6d4' : '#dc2626';
      const midCol = isReflected ? '#7ef6ff' : '#f97316';
      ctx.fillStyle = outerCol;
      ctx.beginPath();
      ctx.moveTo(r * 1.25, 0);
      const spikes = 7;
      for (let i = 0; i <= spikes; i++) {
        const frac = i / spikes;
        const a = -Math.PI * 0.65 - frac * Math.PI * 0.7;
        const jag = (i % 2 === 0 ? 1.85 : 0.95) + Math.sin(time * 24 + i * 1.7) * 0.25;
        ctx.lineTo(Math.cos(a) * r * jag - r * 0.45, Math.sin(a) * r * jag);
      }
      ctx.closePath();
      ctx.fill();

      // Mid blazing flame teardrop
      ctx.fillStyle = midCol;
      ctx.beginPath();
      ctx.moveTo(r * 1.1, 0);
      ctx.quadraticCurveTo(-r * 0.4, -r * 0.95, -r * 1.65, 0);
      ctx.quadraticCurveTo(-r * 0.4, r * 0.95, r * 1.1, 0);
      ctx.closePath();
      ctx.fill();

      // Incandescent White-Yellow Core
      ctx.fillStyle = '#fff9db';
      ctx.beginPath();
      ctx.ellipse(r * 0.22, 0, r * 0.62, r * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // === RENDER ALL ACTIVE WORLD COMBAT VFX (L3 & L4 & L6) ===
    renderWorldCombatVFX(ctx, time) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // 0a. v1.3.0 Boss Telegraph Zones (Ground Runes, Lightning Lanes, Lava Geysers, Frost Prisons)
      for (const bz of this.bossZones) {
        const prog = 1 - bz.life / bz.maxLife;
        const pulse = 0.55 + 0.45 * Math.sin(time * 28);
        ctx.save();
        ctx.globalAlpha = Math.min(1, 0.35 + prog * 0.65) * pulse;
        ctx.fillStyle = bz.color;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        if (bz.kind === 'lane' || bz.kind === 'geyser' || bz.kind === 'pillar') {
          ctx.fillRect(bz.x, bz.y, bz.w, bz.h);
          ctx.strokeRect(bz.x, bz.y, bz.w, bz.h);
        } else {
          ctx.beginPath();
          ctx.ellipse(bz.x + bz.w / 2, bz.y + bz.h / 2, bz.w / 2, bz.h / 2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }

      // 0b. v1.3.0 Boss Multi-Layer Laser Beams (Cross Laser, Triangle Grid, Constellation Lattice, Railgun)
      for (const bm of this.bossBeams) {
        const prog = 1 - bm.life / bm.maxLife;
        const fade = prog < 0.12 ? (prog / 0.12) : (prog > 0.78 ? Math.max(0, (1 - prog) / 0.22) : 1.0);
        const wNow = bm.width * (0.85 + 0.15 * Math.sin(time * 42)) * fade;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.strokeStyle = bm.color;
        ctx.globalAlpha = 0.42 * fade;
        ctx.lineWidth = wNow * 2.1;
        ctx.beginPath(); ctx.moveTo(bm.x1, bm.y1); ctx.lineTo(bm.x2, bm.y2); ctx.stroke();
        ctx.globalAlpha = 0.88 * fade;
        ctx.lineWidth = wNow;
        ctx.beginPath(); ctx.moveTo(bm.x1, bm.y1); ctx.lineTo(bm.x2, bm.y2); ctx.stroke();
        ctx.strokeStyle = bm.coreColor || '#ffffff';
        ctx.globalAlpha = fade;
        ctx.lineWidth = Math.max(3, wNow * 0.38);
        ctx.beginPath(); ctx.moveTo(bm.x1, bm.y1); ctx.lineTo(bm.x2, bm.y2); ctx.stroke();
        ctx.restore();
      }

      // 0c. v1.3.0 Boss Phase Transition Triple Shatter Rings!
      for (const pb of this.phaseBursts) {
        const prog = 1 - pb.life / pb.maxLife;
        const fade = Math.max(0, 1 - Math.pow(prog, 1.35));
        ctx.save();
        ctx.translate(pb.x, pb.y);
        for (let k = 0; k < 3; k++) {
          const r = 36 + prog * (220 + k * 95);
          ctx.strokeStyle = pb.cols[k % pb.cols.length];
          ctx.globalAlpha = fade * (1 - k * 0.22);
          ctx.lineWidth = Math.max(2, (12 - k * 3) * fade);
          ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
        }
        if (prog < 0.25) {
          ctx.fillStyle = '#ffffff';
          ctx.globalAlpha = (1 - prog / 0.25) * 0.85;
          ctx.beginPath(); ctx.arc(0, 0, 95, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      // 1. Filled Tapered Crescent Slashes & Diablo II Whirlwind Sickle Ribbons!
      for (const s of this.slashes) {
        const prog = 1 - s.life / s.maxLife;
        const fade = Math.max(0, 1 - Math.pow(prog, 1.6));
        ctx.save();
        ctx.translate(s.x, s.y);

        if (s.comboStep === 3) {
          const spin = prog * Math.PI * 5.2 * s.facing;
          for (let k = 0; k < 3; k++) {
            const oy = -24 + k * 19;
            const rx = s.radius * (0.86 + k * 0.14);
            const ry = 26 + k * 6;
            const phase = spin + k * 2.09;

            ctx.save();
            ctx.translate(0, oy);
            ctx.scale(1, ry / rx);
            // Outer crimson/tier wind trail crescent
            this._drawTaperedCrescent(ctx, rx + 4, phase, phase + 2.55, 28, s.pal.glow, fade * 0.58);
            // Mid blazing blade crescent
            this._drawTaperedCrescent(ctx, rx, phase + 0.12, phase + 2.52, 16, s.pal.mid, fade * 0.92);
            // Razor-sharp incandescent steel core crescent
            this._drawTaperedCrescent(ctx, rx - 1, phase + 0.28, phase + 2.48, 6.5, s.pal.core, fade);
            ctx.restore();
          }
        } else {
          ctx.scale(s.facing, s.comboStep === 2 ? -1 : 1);
          const a0 = -1.45 + prog * 0.35;
          const a1 = 1.15 + prog * 0.22;
          ctx.translate(10, 0);
          this._drawTaperedCrescent(ctx, s.radius + 5, a0, a1, 30, s.pal.glow, fade * 0.52);
          this._drawTaperedCrescent(ctx, s.radius, a0 + 0.08, a1, 18, s.pal.mid, fade * 0.92);
          this._drawTaperedCrescent(ctx, s.radius - 1, a0 + 0.2, a1, 7, s.pal.core, fade);
        }
        ctx.restore();
      }

      // 2. Impacts (Starburst, Stomp, Guard Block, Perfect Parry Burst, Fire Blast)
      for (const im of this.impacts) {
        const prog = 1 - im.life / im.maxLife;
        const fade = Math.max(0, 1 - Math.pow(prog, 1.3));
        ctx.save();
        ctx.translate(im.x, im.y);

        if (im.kind === 'starburst') {
          if (prog < 0.30) {
            ctx.fillStyle = '#ffffff';
            ctx.globalAlpha = (1 - prog / 0.30) * 0.95;
            ctx.beginPath();
            ctx.arc(0, 0, im.isCrit ? 36 : 24, 0, Math.PI * 2);
            ctx.fill();
          }
          const L = (im.isCrit ? 72 : 48) * (0.65 + prog * 0.55);
          const S = (im.isCrit ? 28 : 18) * (0.7 + prog * 0.3);
          ctx.globalAlpha = fade;
          ctx.fillStyle = im.isCrit ? '#ffd23f' : im.pal.mid;
          this._drawDiamondStar(ctx, L, S);
          ctx.fillStyle = '#ffffff';
          this._drawDiamondStar(ctx, L * 0.62, S * 0.48);
          if (im.isCrit) {
            ctx.strokeStyle = '#ff9922';
            ctx.lineWidth = Math.max(1, 5 * fade);
            ctx.beginPath();
            ctx.arc(0, 0, 16 + prog * 58, 0, Math.PI * 2);
            ctx.stroke();
          }
        } else if (im.kind === 'stomp') {
          const rx = 18 + prog * 74;
          const ry = 7 + prog * 19;
          ctx.globalAlpha = fade;
          ctx.strokeStyle = '#3df5ff';
          ctx.lineWidth = Math.max(1, 5 * fade);
          ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = '#fff4b8';
          ctx.lineWidth = Math.max(1, 3 * fade);
          ctx.beginPath(); ctx.ellipse(0, 0, rx * 0.72, ry * 0.72, 0, 0, Math.PI * 2); ctx.stroke();
        } else if (im.kind === 'guard_block') {
          ctx.globalAlpha = fade;
          ctx.strokeStyle = '#7befff';
          ctx.lineWidth = Math.max(1, 6 * fade);
          ctx.beginPath(); ctx.arc(0, 0, 16 + prog * 48, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#ffffff';
          this._drawDiamondStar(ctx, 42 * fade, 16 * fade);
        } else if (im.kind === 'parry_burst') {
          // 8-Point Golden-Cyan Cross Starburst + Dual Expanding Shockwave Rings!
          ctx.globalAlpha = fade;
          ctx.fillStyle = '#ffd84d';
          this._drawDiamondStar(ctx, 145 * (0.55 + prog * 0.55), 38 * fade);
          ctx.rotate(Math.PI / 4);
          ctx.fillStyle = '#3df5ff';
          this._drawDiamondStar(ctx, 92 * (0.55 + prog * 0.55), 24 * fade);
          ctx.rotate(-Math.PI / 4);
          ctx.fillStyle = '#ffffff';
          this._drawDiamondStar(ctx, 64 * fade, 18 * fade);

          // Inner Golden Shockwave Ring (22 -> 155px)
          ctx.strokeStyle = '#ffd84d';
          ctx.lineWidth = Math.max(1.5, 9 * fade);
          ctx.beginPath(); ctx.arc(0, 0, 22 + prog * 133, 0, Math.PI * 2); ctx.stroke();
          // Outer Electric Cyan Shockwave Ring (32 -> 215px)
          ctx.strokeStyle = '#3df5ff';
          ctx.lineWidth = Math.max(1, 6.5 * fade);
          ctx.beginPath(); ctx.arc(0, 0, 32 + prog * 183, 0, Math.PI * 2); ctx.stroke();
        } else if (im.kind === 'fire_blast') {
          if (prog < 0.28) {
            ctx.fillStyle = '#fff9db';
            ctx.globalAlpha = (1 - prog / 0.28) * 0.92;
            ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.fill();
          }
          ctx.globalAlpha = fade;
          ctx.strokeStyle = '#ff6a00';
          ctx.lineWidth = Math.max(1, 8 * fade);
          ctx.beginPath(); ctx.arc(0, 0, 18 + prog * 68, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.restore();
      }

      // 3. [VFX-01] 420ms Multi-Branch Jagged Thunder Bolts + Cloud Flare + Ground Electric Shock Ring!
      for (const b of this.bolts) {
        const prog = 1 - b.life / b.maxLife;
        const fade = prog < 0.58 ? 1.0 : Math.max(0, 1 - (prog - 0.58) / 0.42);

        // Top Stormcloud Flare
        ctx.save();
        const cg = ctx.createRadialGradient(b.baseX, b.topY + 12, 8, b.baseX, b.topY + 12, 110);
        cg.addColorStop(0, `rgba(210, 252, 255, ${0.85 * fade})`);
        cg.addColorStop(0.5, `rgba(56, 217, 255, ${0.42 * fade})`);
        cg.addColorStop(1, 'rgba(56, 217, 255, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.ellipse(b.baseX, b.topY + 16, 115, 36, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        const drawPath = (pts, lw, col, alpha) => {
          ctx.strokeStyle = col;
          ctx.lineWidth = lw;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.globalAlpha = alpha * fade;
          ctx.beginPath();
          pts.forEach((p, idx) => idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
          ctx.stroke();
        };
        drawPath(b.pts, 22, '#22c3ff', 0.48);
        drawPath(b.pts, 10, '#8cf5ff', 0.88);
        drawPath(b.pts, 4.5, '#ffffff', 1.0);
        for (const br of b.branches) {
          drawPath(br, 7, '#22c3ff', 0.45);
          drawPath(br, 2.5, '#ffffff', 0.9);
        }
        // Expanding Ground Electric Shock Ring + Core Flash!
        const gRx = 26 + prog * 74;
        const gRy = 9 + prog * 18;
        ctx.strokeStyle = '#47e8ff';
        ctx.lineWidth = Math.max(1.5, 5.5 * fade);
        ctx.globalAlpha = fade;
        ctx.beginPath();
        ctx.ellipse(b.groundX, b.groundY - 4, gRx, gRy, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = fade * 0.85;
        ctx.beginPath();
        ctx.ellipse(b.groundX, b.groundY - 4, 24 * fade, 9 * fade, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Velocity-Line Sparks, Diamond Steel Shards, Stars, Ash Puffs
      for (const sp of this.sparks) {
        const fade = Math.max(0, sp.life / sp.maxLife);
        ctx.globalAlpha = fade;
        if (sp.kind === 'line') {
          const spd = Math.hypot(sp.vx, sp.vy) || 1;
          const nx = sp.vx / spd, ny = sp.vy / spd;
          ctx.strokeStyle = sp.color;
          ctx.lineWidth = 3;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(sp.x, sp.y);
          ctx.lineTo(sp.x - nx * sp.len, sp.y - ny * sp.len);
          ctx.stroke();
        } else if (sp.kind === 'star' || sp.kind === 'diamond') {
          ctx.fillStyle = sp.color;
          ctx.save();
          ctx.translate(sp.x, sp.y);
          this._drawDiamondStar(ctx, (sp.r || 6) * 1.45, (sp.r || 6) * 0.65);
          ctx.restore();
        } else {
          ctx.globalCompositeOperation = 'source-over';
          ctx.fillStyle = sp.color;
          ctx.globalAlpha = fade * 0.55;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.r * (1.4 - fade * 0.4), 0, Math.PI * 2);
          ctx.fill();
          ctx.globalCompositeOperation = 'lighter';
        }
      }
      ctx.restore();

      // 5. World Floating Damage / CRIT / GUARDED Popups (L6)
      ctx.save();
      ctx.textAlign = 'center';
      for (const pp of this.popups) {
        const prog = 1 - pp.life / pp.maxLife;
        const fade = prog > 0.65 ? Math.max(0, 1 - (prog - 0.65) / 0.35) : 1;
        const scale = pp.style === 'crit'
          ? (prog < 0.16 ? 1.62 - (prog / 0.16) * 0.52 : 1.1)
          : 1.0;

        ctx.save();
        ctx.globalAlpha = fade;
        ctx.translate(pp.x, pp.y);
        ctx.scale(scale, scale);

        if (pp.style === 'guard') {
          ctx.font = 'bold 14px "Malgun Gothic", sans-serif';
          const tw = ctx.measureText(pp.text).width + 18;
          ctx.fillStyle = 'rgba(9, 34, 48, 0.90)';
          ctx.strokeStyle = '#3df5ff';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(-tw / 2, -16, tw, 24, 12);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#b8faff';
          ctx.fillText(pp.text, 0, 1);
        } else if (pp.style === 'pet') {
          ctx.globalAlpha = fade * 0.72;
          ctx.font = '800 13px "Malgun Gothic", sans-serif';
          ctx.lineWidth = 3;
          ctx.strokeStyle = '#120a18';
          ctx.strokeText(pp.text, 0, 0);
          ctx.fillStyle = pp.color;
          ctx.fillText(pp.text, 0, 0);
        } else {
          ctx.font = pp.style === 'crit'
            ? '900 26px "Malgun Gothic", sans-serif'
            : '800 19px "Malgun Gothic", sans-serif';
          ctx.lineWidth = pp.style === 'crit' ? 5 : 4;
          ctx.strokeStyle = pp.style === 'crit' ? '#24070e' : '#140d1a';
          ctx.strokeText(pp.text, 0, 0);
          ctx.fillStyle = pp.style === 'crit' ? '#ffe566' : pp.color;
          ctx.fillText(pp.text, 0, 0);
        }
        ctx.restore();
      }
      ctx.restore();
    }

    _drawDiamondStar(ctx, longR, shortR) {
      ctx.beginPath();
      ctx.moveTo(0, -longR);
      ctx.lineTo(shortR * 0.35, -shortR * 0.35);
      ctx.lineTo(longR, 0);
      ctx.lineTo(shortR * 0.35, shortR * 0.35);
      ctx.lineTo(0, longR);
      ctx.lineTo(-shortR * 0.35, shortR * 0.35);
      ctx.lineTo(-longR, 0);
      ctx.lineTo(-shortR * 0.35, -shortR * 0.35);
      ctx.closePath();
      ctx.fill();
    }

    // === [ENV-02] CLEAN SMOOTH TOP VIGNETTE + SCREEN-SPACE JUICE (ZERO BLACK CEILING BUMPS!) ===
    renderForegroundAndScreenFX(ctx, stageId, camX, time, lowHp, berserkActive) {
      const VW = this.VW, VH = this.VH;
      ctx.save();

      // 1. Clean Smooth Dark Gothic Top Edge Vignette (y=0..68px — supports HUD legibility, ZERO ugly bumps!)
      const topG = ctx.createLinearGradient(0, 0, 0, 68);
      topG.addColorStop(0, 'rgba(6, 4, 10, 0.72)');
      topG.addColorStop(1, 'rgba(6, 4, 10, 0)');
      ctx.fillStyle = topG;
      ctx.fillRect(0, 0, VW, 68);

      // 2. Soft Theatrical Diablo Edge Vignette
      const vg = ctx.createRadialGradient(VW / 2, VH / 2, VW * 0.35, VW / 2, VH / 2, VW * 0.68);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, 'rgba(6, 3, 10, 0.42)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, VW, VH);

      // 3. Subtle outer 12% crimson-violet edge pulse during Berserk Wonder Mode
      if (berserkActive) {
        const ba = 0.16 + 0.07 * Math.sin(time * 5);
        const bg = ctx.createRadialGradient(VW / 2, VH / 2, VW * 0.36, VW / 2, VH / 2, VW * 0.62);
        bg.addColorStop(0, 'rgba(153, 27, 27, 0)');
        bg.addColorStop(1, `rgba(185, 28, 60, ${ba})`);
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, VW, VH);
      }

      // 4. Unblocked Hurt OR Low-HP Crimson Vignette
      const hurtA = this.crimsonVignette > 0 ? (this.crimsonVignette / 0.38) * 0.56 : 0;
      const lowA = lowHp ? (0.14 + 0.12 * Math.sin(time * 7.5)) : 0;
      const redA = Math.max(hurtA, lowA);
      if (redA > 0.01) {
        const rg = ctx.createRadialGradient(VW / 2, VH / 2, VW * 0.28, VW / 2, VH / 2, VW * 0.62);
        rg.addColorStop(0, 'rgba(217, 4, 41, 0)');
        rg.addColorStop(1, `rgba(217, 4, 41, ${redA})`);
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, VW, VH);
      }

      // 5. Perfect Parry Golden-Cyan Edge Flash + "⚡ JUST PARRY!" Stamp
      if (this.parryFlash > 0) {
        const pa = this.parryFlash / 0.32;
        ctx.fillStyle = `rgba(224, 250, 255, ${pa * 0.20})`;
        ctx.fillRect(0, 0, VW, VH);
        ctx.strokeStyle = `rgba(255, 216, 77, ${pa * 0.85})`;
        ctx.lineWidth = 14 * pa;
        ctx.strokeRect(4, 4, VW - 8, VH - 8);
      }

      if (this.parryStamp.active) {
        const p = 1 - this.parryStamp.timer / this.parryStamp.maxTimer;
        const fade = p > 0.72 ? (1 - p) / 0.28 : 1;
        const sc = p < 0.14 ? 1.75 - (p / 0.14) * 0.75 : 1.0;
        ctx.save();
        ctx.translate(VW / 2, VH * 0.24);
        ctx.scale(sc, sc);
        ctx.globalAlpha = fade;
        ctx.globalCompositeOperation = 'lighter';
        const sg = ctx.createLinearGradient(-230, 0, 230, 0);
        sg.addColorStop(0, 'rgba(61, 245, 255, 0)');
        sg.addColorStop(0.5, 'rgba(255, 220, 90, 0.58)');
        sg.addColorStop(1, 'rgba(61, 245, 255, 0)');
        ctx.fillStyle = sg;
        ctx.fillRect(-230, -24, 460, 48);

        ctx.globalCompositeOperation = 'source-over';
        ctx.font = 'italic 900 34px "Malgun Gothic", sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 7;
        ctx.strokeStyle = '#14081c';
        ctx.strokeText(this.parryStamp.text, 0, 10);
        const tg = ctx.createLinearGradient(0, -22, 0, 14);
        tg.addColorStop(0, '#fff8cc');
        tg.addColorStop(1, '#ffd036');
        ctx.fillStyle = tg;
        ctx.fillText(this.parryStamp.text, 0, 10);
        ctx.restore();
      }
      ctx.restore();
    }
  }

  window.NopangVFX = NopangVFX;
})();
