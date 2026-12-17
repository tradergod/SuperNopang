// Super Nopang: Eclipse Wonderland — Core 2D Action Platformer RPG Engine (v0.3.0 Combat Juice & Diablo Art Overhaul)
// Fuses Super Mario Bros. Wonder x Wonder Boy in Monster Land x Diablo II

(function () {
  const { TILE_SIZE, GEAR_CATALOG, STAGES } = window.NOPANG_DATA;
  const VW = 1280;
  const VH = 720;

  const IMAGE_MANIFEST = {
    title_bg: 'assets/images/title_bg.jpg',
    bg_stage1: 'assets/images/bg_stage1.jpg',
    bg_stage2: 'assets/images/bg_stage2.jpg',
    bg_stage3: 'assets/images/bg_stage3.jpg',
    nopang_idle: 'assets/images/nopang_idle.png',
    nopang_run1: 'assets/images/nopang_run1.png',
    nopang_run2: 'assets/images/nopang_run2.png',
    nopang_jump: 'assets/images/nopang_jump.png',
    nopang_slash: 'assets/images/nopang_slash.png',
    nopang_victory: 'assets/images/nopang_victory.png',
    enemy_imp: 'assets/images/enemy_imp.png',
    enemy_skeleton: 'assets/images/enemy_skeleton.png',
    enemy_gargoyle: 'assets/images/enemy_gargoyle.png',
    enemy_brute: 'assets/images/enemy_brute.png',
    boss_malakor: 'assets/images/boss_malakor.png',
    item_coin: 'assets/images/item_coin.png',
    item_potion: 'assets/images/item_potion.png',
    item_wonder_flower: 'assets/images/item_wonder_flower.png',
    item_chest: 'assets/images/item_chest.png',
    item_sword: 'assets/images/item_sword.png',
    tile_question: 'assets/images/tile_question.png',
    tile_ground_top: 'assets/images/tile_ground_top.png',
    tile_ground_fill: 'assets/images/tile_ground_fill.png',
    tile_brick: 'assets/images/tile_brick.png',
    tile_used_block: 'assets/images/tile_used_block.png',
    tile_platform: 'assets/images/tile_platform.png',
    tile_spike: 'assets/images/tile_spike.png',
    prop_shop_door: 'assets/images/prop_shop_door.png',
    prop_shrine: 'assets/images/prop_shrine.png',
    prop_brazier: 'assets/images/prop_brazier.png'
  };

  function aabb(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  class SuperNopangGame {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.audio = new window.NopangAudio();
      this.vfx = new window.NopangVFX(VW, VH);
      this.images = {};
      this.ready = false;

      // State: 'title' | 'playing' | 'shop' | 'paused' | 'stage_clear' | 'victory' | 'gameover'
      this.state = 'title';
      this.stageIdx = 0;
      this.stage = null;
      this.grid = [];
      this.camX = 0;
      this.shakeTimer = 0;
      this.shakeMag = 0;
      this.shakeDirX = 0;
      this.hitStop = 0;
      this.slowMoTimer = 0;
      this.timeScale = 1.0;
      this.time = 0;
      this.stageTimeLeft = 240;

      // Live HIT COMBO state
      this.hitCombo = 0;
      this.hitComboTimer = 0;
      this.bossTrailHp = 46;

      // Persistent RPG Progression
      this.rpg = {
        gold: 35,
        score: 0,
        swordTier: 1,
        shieldTier: 1,
        armorTier: 1,
        bootsTier: 1,
        magicCount: 4,
        magicType: 'fireball',
        wonderSeeds: [false, false, false]
      };

      this.player = null;
      this.enemies = [];
      this.boss = null;
      this.bossActive = false;
      this.projectiles = [];
      this.coins = [];
      this.drops = [];
      this.chests = [];
      this.doors = [];
      this.shrines = [];
      this.particles = [];
      this.embers = [];
      this.blockBumps = [];

      this.wonderFlower = null;
      this.wonderSeed = null;
      this.wonderActive = false;
      this.wonderTimer = 0;
      this.wonderSpawnAccum = 0;
      this.frenzyTimer = 0;

      this.bannerText = '';
      this.bannerSub = '';
      this.bannerTimer = 0;
      this.nearbyDoor = null;

      this.keys = { left: false, right: false, jump: false, slash: false, guard: false, magic: false, up: false };
      this.prevKeys = { ...this.keys };

      this._initEmbers();
      this._bindInput();
      this._loadAssets().then(() => {
        this.ready = true;
        this._syncHud();
        this._checkPreviewHash();
        this._loop(performance.now());
      });
    }

    _checkPreviewHash() {
      const h = (window.location.hash || '').toLowerCase();
      if (!h.startsWith('#preview=')) return;
      const mode = h.split('=')[1];
      this._previewFrozen = true; // Freeze right at peak impact frame for accurate QA inspection!
      if (mode === 'stage1') {
        this.startNewGame(0);
        this.rpg.swordTier = 2; this.rpg.shieldTier = 2; this.rpg.armorTier = 2;
        this.player.x = 12 * TILE_SIZE;
        this.player.y = 10 * TILE_SIZE - this.player.h;
        this.camX = Math.max(0, this.player.x - VW * 0.36);
        this.bannerTimer = 0;
        this._syncHud();
      } else if (mode === 'slash') {
        this.startNewGame(0);
        this.rpg.swordTier = 3; this.rpg.shieldTier = 2; this.rpg.armorTier = 2;
        this.player.x = 13.5 * TILE_SIZE;
        this.player.y = 10 * TILE_SIZE - this.player.h;
        this.player.facing = 1;
        this.player.comboStep = 3;
        this.player.comboWindow = 0.4;
        this.player.slashTimer = 0.28;
        this.hitCombo = 8; this.hitComboTimer = 2.6;
        this.camX = Math.max(0, this.player.x - VW * 0.36);
        this.bannerTimer = 0;
        const p = this.player;
        this.vfx.spawnAfterimage(p.x - 36, p.y, 1, 'nopang_slash', 3, false);
        this.vfx.spawnAfterimage(p.x - 18, p.y, 1, 'nopang_run1', 3, false);
        this.vfx.spawnSlash(p.x + p.w / 2, p.y + p.h * 0.48, 1, 3, 3, false);
        this.vfx.spawnHitImpact(p.x + 88, p.y + 30, 1, 3, true, false);
        this.vfx.spawnPopup(p.x + 88, p.y - 20, 'CRIT! -8 ✦', '#ffe566', 'crit');
        this.vfx.spawnPopup(p.x + 28, p.y - 44, '-4', '#ffffff', 'normal');
        this.vfx.spawnFootDust(p.x + 12, p.y + p.h, 1, 6, true);
        this.vfx.update(0.05, 0.05);
        this._syncHud();
      } else if (mode === 'parry') {
        this.startNewGame(0);
        this.rpg.swordTier = 2; this.rpg.shieldTier = 3; this.rpg.armorTier = 2;
        this.player.x = 25.4 * TILE_SIZE;
        this.player.y = 10 * TILE_SIZE - this.player.h;
        this.player.facing = 1;
        this.player.isGuarding = true;
        this.player.justGuardTimer = 0.16;
        this.player.guardExpand = 1.04;
        this.camX = Math.max(0, this.player.x - VW * 0.36);
        this.bannerTimer = 0;
        const skel = this.enemies.find(e => e.type === 'skeleton');
        if (skel) {
          skel.x = this.player.x + 82;
          skel.y = 10 * TILE_SIZE - skel.h;
          skel.facing = -1;
          skel.stunTimer = 1.3;
          skel.hurtTimer = 0.14;
        }
        const p = this.player;
        this.vfx.spawnPerfectParry(p.x + p.w + 18, p.y + 34);
        this.vfx.spawnGuardBlock(p.x + p.w + 18, p.y + 34, 1);
        this.vfx.update(0.06, 0.06);
        this.hitCombo = 4; this.hitComboTimer = 2.5;
        this._syncHud();
      } else if (mode === 'thunder') {
        this.startNewGame(1);
        this.rpg.magicType = 'thunder';
        this.player.x = 10 * TILE_SIZE;
        this.player.y = 10 * TILE_SIZE - this.player.h;
        this.camX = Math.max(0, this.player.x - VW * 0.34);
        this.bannerTimer = 0;
        const skel = this.enemies.find(e => e.type === 'skeleton');
        if (skel) {
          skel.x = this.player.x + 205;
          skel.y = 10 * TILE_SIZE - skel.h;
          skel.hurtTimer = 0.16;
        }
        this.vfx.spawnThunderBolt(this.player.x + 225, 0, 10 * TILE_SIZE);
        this.vfx.spawnThunderBolt(this.player.x + 355, 0, 10 * TILE_SIZE);
        this.vfx.spawnPopup(this.player.x + 235, 7.6 * TILE_SIZE, '⚡ -6 CRIT!', '#8cf5ff', 'crit');
        this.vfx.update(0.05, 0.05);
        this.hitCombo = 12; this.hitComboTimer = 2.8;
        this._syncHud();
      } else if (mode === 'stage2') {
        this.startNewGame(1);
        this.rpg.swordTier = 2; this.rpg.shieldTier = 2; this.rpg.armorTier = 2; this.rpg.bootsTier = 2;
        this.player.x = 65.5 * TILE_SIZE;
        this.player.y = 10 * TILE_SIZE - this.player.h;
        this.wonderFlower.taken = true;
        this.wonderActive = true;
        this.wonderTimer = 20;
        this.camX = Math.max(0, this.player.x - VW * 0.36);
        this.bannerTimer = 0;
        this.vfx.spawnSlash(this.player.x + 36, this.player.y + 18, 1, 2, 3, true);
        this.vfx.update(0.04, 0.04);
        this._syncHud();
      } else if (mode === 'boss') {
        this.startNewGame(2);
        this.rpg.swordTier = 3; this.rpg.shieldTier = 3; this.rpg.armorTier = 3; this.rpg.bootsTier = 3;
        this.player.x = this.stage.bossTriggerX + 120;
        this.player.y = 10 * TILE_SIZE - this.player.h;
        this._spawnBoss();
        this.boss.hp = 22;
        this.boss.phase = 2;
        this.bossTrailHp = 32;
        this.boss.telegraphTimer = 0.22;
        this.boss.telegraphDuration = 0.50;
        this.boss.telegraphKind = 'orbs';
        this.projectiles.push(
          { fromPlayer: false, kind: 'hell_orb', x: this.boss.x - 42, y: this.boss.y + 62, w: 28, h: 28, vx: -310, vy: -22, dmg: 1, life: 3 },
          { fromPlayer: false, kind: 'hell_orb', x: this.boss.x - 76, y: this.boss.y + 98, w: 28, h: 28, vx: -340, vy: 8, dmg: 1, life: 3 },
          { fromPlayer: false, kind: 'hell_orb', x: this.boss.x - 36, y: this.boss.y + 132, w: 28, h: 28, vx: -300, vy: 36, dmg: 1, life: 3 }
        );
        this.camX = this.stage.bossArenaMinX;
        this.bannerTimer = 0;
        this.vfx.spawnSlash(this.player.x + 36, this.player.y + 30, 1, 1, 3, false);
        this.vfx.spawnWingBurst(this.player.x + 22, this.player.y + 44, 3);
        this.vfx.update(0.04, 0.04);
        this.hitCombo = 15; this.hitComboTimer = 2.5;
        this._syncHud();
      }
    }

    _initEmbers() {
      this.embers = [];
      for (let i = 0; i < 48; i++) {
        this.embers.push({
          x: Math.random() * VW,
          y: Math.random() * VH,
          r: 1.4 + Math.random() * 2.8,
          vx: -18 - Math.random() * 28,
          vy: -16 - Math.random() * 38,
          alpha: 0.35 + Math.random() * 0.58,
          hue: Math.random() > 0.3 ? '#ff5b2e' : '#ffbe4d'
        });
      }
    }

    async _loadAssets() {
      const entries = Object.entries(IMAGE_MANIFEST);
      await Promise.all(entries.map(([key, src]) => new Promise((resolve) => {
        const img = new Image();
        img.onload = () => { this.images[key] = img; resolve(); };
        img.onerror = () => { console.warn('Failed to load:', src); resolve(); };
        img.src = src;
      })));
      const loadEl = document.getElementById('loading-tag');
      if (loadEl) loadEl.style.display = 'none';
    }

    _bindInput() {
      const keyMap = {
        ArrowLeft: 'left', KeyA: 'left',
        ArrowRight: 'right', KeyD: 'right',
        Space: 'jump', KeyZ: 'jump', KeyW: 'jump',
        KeyX: 'slash', KeyJ: 'slash',
        ShiftLeft: 'guard', ShiftRight: 'guard', KeyS: 'guard', ArrowDown: 'guard',
        KeyC: 'magic', KeyK: 'magic',
        ArrowUp: 'up', KeyE: 'up'
      };
      window.addEventListener('keydown', (e) => {
        if (e.code === 'Escape' || e.code === 'KeyP') {
          if (this.state === 'playing') this.togglePause();
          else if (this.state === 'paused') this.togglePause();
          else if (this.state === 'shop') this.closeShop();
          return;
        }
        const k = keyMap[e.code];
        if (k) {
          e.preventDefault();
          this.audio.unlock();
          this.keys[k] = true;
        }
      });
      window.addEventListener('keyup', (e) => {
        const k = keyMap[e.code];
        if (k) this.keys[k] = false;
      });

      const bindBtn = (id, keyName) => {
        const el = document.getElementById(id);
        if (!el) return;
        const down = (e) => {
          e.preventDefault();
          this.audio.unlock();
          this.keys[keyName] = true;
          el.classList.add('active');
          // Trigger tactile ripple ring animation on press!
          el.classList.remove('ripple-pop');
          void el.offsetWidth;
          el.classList.add('ripple-pop');
        };
        const up = (e) => {
          e.preventDefault();
          this.keys[keyName] = false;
          el.classList.remove('active');
        };
        el.addEventListener('pointerdown', down);
        el.addEventListener('pointerup', up);
        el.addEventListener('pointercancel', up);
        el.addEventListener('pointerleave', up);
      };
      bindBtn('btn-left', 'left');
      bindBtn('btn-right', 'right');
      bindBtn('btn-up', 'up');
      bindBtn('btn-jump', 'jump');
      bindBtn('btn-slash', 'slash');
      bindBtn('btn-guard', 'guard');
      bindBtn('btn-magic', 'magic');
    }

    getSword() { return GEAR_CATALOG.swords[this.rpg.swordTier - 1]; }
    getShield() { return GEAR_CATALOG.shields[this.rpg.shieldTier - 1]; }
    getArmor() { return GEAR_CATALOG.armors[this.rpg.armorTier - 1]; }
    getBoots() { return GEAR_CATALOG.boots[this.rpg.bootsTier - 1]; }

    startNewGame(stageIndex = 0) {
      this.audio.unlock();
      this.rpg = {
        gold: stageIndex === 0 ? 35 : (stageIndex === 1 ? 110 : 240),
        score: 0,
        swordTier: stageIndex === 2 ? 2 : 1,
        shieldTier: stageIndex === 2 ? 2 : 1,
        armorTier: stageIndex === 2 ? 2 : 1,
        bootsTier: stageIndex === 2 ? 2 : 1,
        magicCount: 5,
        magicType: 'fireball',
        wonderSeeds: [false, false, false]
      };
      this.loadStage(stageIndex);
    }

    loadStage(stageIndex) {
      this.stageIdx = stageIndex;
      const src = STAGES[stageIndex];
      this.stage = src;
      this.grid = src.grid.map(row => row.slice());
      this.stageTimeLeft = src.timeLimit;
      this.camX = 0;
      this.wonderActive = false;
      this.wonderTimer = 0;
      this.frenzyTimer = 0;
      this.bossActive = false;
      this.boss = null;
      this.projectiles = [];
      this.drops = [];
      this.particles = [];
      this.blockBumps = [];
      this.hitCombo = 0;
      this.hitComboTimer = 0;
      this.slowMoTimer = 0;
      this.timeScale = 1.0;
      this.vfx.clear();

      const armor = this.getArmor();
      this.player = {
        x: src.spawn.x,
        y: src.spawn.y,
        w: 44,
        h: 72,
        vx: 0,
        vy: 0,
        facing: 1,
        onGround: false,
        coyote: 0,
        jumpBuffer: 0,
        airJumpsLeft: 0,
        hp: armor.maxHp,
        maxHp: armor.maxHp,
        invuln: 0,
        // 3-Hit Combo & Whirlwind state
        comboStep: 0,
        comboWindow: 0,
        slashTimer: 0,
        slashCooldown: 0,
        whirlwindTicks: 0,
        slashHitSet: new Set(),
        // Guard & Just-Guard (Perfect Parry) state
        isGuarding: false,
        justGuardTimer: 0,
        parryCooldown: 0,
        guardExpand: 0,
        parryBuffTimer: 0,
        // Visual juice
        animTime: 0,
        stepDustTimer: 0,
        afterimageTimer: 0,
        scaleX: 1,
        scaleY: 1,
        shieldFlash: 0
      };

      this.doors = src.doors.map(d => ({ ...d, w: 76, h: 98 }));
      this.shrines = src.shrines.map(s => ({ ...s, used: false, w: 60, h: 92 }));
      this.chests = src.chests.map(c => ({ ...c, opened: false, w: 54, h: 48 }));
      this.coins = src.coins.map(([tx, ty]) => ({
        x: tx * TILE_SIZE + 14,
        y: ty * TILE_SIZE + 14,
        w: 36, h: 36,
        taken: false,
        bobOffset: Math.random() * Math.PI * 2
      }));
      this.wonderFlower = src.wonderFlower ? {
        x: src.wonderFlower.x, y: src.wonderFlower.y, w: 58, h: 58, taken: false
      } : null;
      this.wonderSeed = src.wonderSeed ? {
        x: src.wonderSeed.x, y: src.wonderSeed.y, w: 52, h: 52, taken: false
      } : null;

      this.enemies = src.enemies.map((e, i) => this._createEnemy(e.type, e.x * TILE_SIZE, e.y * TILE_SIZE, i));

      this.state = 'playing';
      this._hideAllOverlays();
      this._showBanner(`${src.code} — ${src.name}`, src.introQuote, 4.0);
      this.audio.startBgm(src.bgm);
      this._syncHud();
    }

    _createEnemy(type, x, y, id) {
      const specs = {
        imp: { w: 48, h: 54, hp: 2, speed: 125, gold: 12, score: 150, canStomp: true, shoots: false },
        skeleton: { w: 52, h: 66, hp: 3, speed: 95, gold: 18, score: 250, canStomp: true, shoots: false },
        gargoyle: { w: 58, h: 56, hp: 3, speed: 135, gold: 22, score: 300, canStomp: true, flying: true, shoots: false },
        brute: { w: 64, h: 76, hp: 6, speed: 75, gold: 35, score: 500, canStomp: false, shoots: true }
      };
      const sp = specs[type] || specs.imp;
      return {
        id, type,
        x, y: sp.flying ? y : y - sp.h + TILE_SIZE,
        baseY: y,
        w: sp.w, h: sp.h,
        vx: -sp.speed, vy: 0,
        facing: -1,
        hp: sp.hp, maxHp: sp.hp,
        speed: sp.speed,
        gold: sp.gold, score: sp.score,
        canStomp: sp.canStomp,
        flying: !!sp.flying,
        shoots: !!sp.shoots,
        shootTimer: 1.5 + Math.random() * 1.1,
        telegraphTimer: 0,
        telegraphDuration: 0.48,
        stunTimer: 0,
        hurtTimer: 0,
        alive: true,
        animTime: Math.random() * 6
      };
    }

    _spawnBoss() {
      if (this.bossActive) return;
      this.bossActive = true;
      const sp = this.stage.bossSpawn;
      this.boss = {
        name: '사도 군주 말라코르 (LORD MALAKOR)',
        x: sp.x, y: sp.y - 196,
        w: 154, h: 196,
        vx: 0, vy: 0,
        facing: -1,
        hp: 46, maxHp: 46,
        phase: 1,
        aiState: 'stalk',
        aiTimer: 1.4,
        telegraphTimer: 0,
        telegraphDuration: 0.50,
        telegraphKind: null,
        stunTimer: 0,
        hurtTimer: 0,
        alive: true,
        animTime: 0
      };
      this.bossTrailHp = 46;
      this.audio.play('boss_roar', 0.85);
      this.audio.startBgm('boss');
      this._shake(0.6, 12);
      this._showBanner('⚔ FINAL BOSS — 사도 군주 말라코르', '말라코르: "작은 낙인의 기사여... 붉은 일식의 재가 되어라!"', 3.6);
      this._syncHud();
    }

    _hideAllOverlays() {
      ['overlay-title', 'overlay-shop', 'overlay-pause', 'overlay-stage-clear', 'overlay-gameover', 'overlay-victory']
        .forEach(id => {
          const el = document.getElementById(id);
          if (el) el.classList.add('hidden');
        });
      const hud = document.getElementById('hud');
      const ctrl = document.getElementById('touch-controls');
      if (this.state === 'title') {
        if (hud) hud.classList.add('hidden');
        if (ctrl) ctrl.classList.add('hidden');
      } else {
        if (hud) hud.classList.remove('hidden');
        if (ctrl) ctrl.classList.remove('hidden');
      }
    }

    _showBanner(title, sub, duration = 3.2) {
      this.bannerText = title;
      this.bannerSub = sub;
      this.bannerTimer = duration;
    }

    _shake(dur, mag, dirX = 0) {
      this.shakeTimer = Math.max(this.shakeTimer, dur);
      this.shakeMag = Math.max(this.shakeMag, mag);
      this.shakeDirX = dirX;
    }

    _registerComboHit() {
      this.hitCombo++;
      this.hitComboTimer = 3.2;
      const box = document.getElementById('combo-hud');
      if (box) {
        box.classList.remove('combo-pop');
        void box.offsetWidth;
        box.classList.add('combo-pop');
      }
    }

    _spawnParticles(x, y, color, count = 12, speed = 220) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = (0.3 + Math.random() * 0.85) * speed;
        this.particles.push({
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 60,
          r: 2.5 + Math.random() * 4.5,
          color,
          life: 0.35 + Math.random() * 0.35,
          maxLife: 0.7
        });
      }
    }

    _spawnCoinBurst(x, y, totalGold) {
      const count = Math.min(6, Math.max(2, Math.round(totalGold / 8)));
      const each = Math.max(2, Math.round(totalGold / count));
      for (let i = 0; i < count; i++) {
        this.drops.push({
          kind: 'gold',
          value: each,
          x, y,
          w: 30, h: 30,
          vx: (Math.random() - 0.5) * 260,
          vy: -260 - Math.random() * 190,
          life: 10
        });
      }
    }

    _spawnPotionDrop(x, y) {
      this.drops.push({
        kind: 'potion',
        x, y, w: 38, h: 38,
        vx: 75, vy: -320, life: 14
      });
    }

    // === SHOP & TAVERN ===
    openShop(door) {
      this.state = 'shop';
      this.audio.play('block', 0.5);
      const modal = document.getElementById('overlay-shop');
      const titleEl = document.getElementById('shop-title');
      const quoteEl = document.getElementById('shop-quote');
      const listEl = document.getElementById('shop-items');
      if (!modal || !listEl) return;

      const quotes = {
        blacksmith: '대장장이 고도: "어이 노팡! 몬스터에게 뜯어낸 골드로 쓸만한 강철을 맞춰가라고!"',
        tavern: '여관 주인: "피의 밤엔 따뜻한 스튜와 성수가 최고지. 원더 꽃을 찾으면 기적이 일어난다네!"',
        arcane: '지하 비술사: "디아블로월드의 사도들은 붉은 안광을 번쩍인 뒤 공격한다네. 타이밍에 맞춰 방패를 올려 퍼펙트 패리를 노려보게!"'
      };
      titleEl.textContent = `🚪 ${door.label}`;
      quoteEl.textContent = quotes[door.type] || quotes.blacksmith;

      const items = [];
      if (door.type === 'blacksmith' || door.type === 'arcane') {
        const nextSword = GEAR_CATALOG.swords[this.rpg.swordTier];
        if (nextSword) items.push({
          icon: '⚔️', name: nextSword.name, desc: nextSword.desc, price: nextSword.price,
          action: () => { this.rpg.swordTier++; }
        });
        const nextShield = GEAR_CATALOG.shields[this.rpg.shieldTier];
        if (nextShield) items.push({
          icon: '🛡️', name: nextShield.name, desc: nextShield.desc, price: nextShield.price,
          action: () => { this.rpg.shieldTier++; }
        });
        const nextArmor = GEAR_CATALOG.armors[this.rpg.armorTier];
        if (nextArmor) items.push({
          icon: '🧥', name: nextArmor.name, desc: nextArmor.desc, price: nextArmor.price,
          action: () => {
            this.rpg.armorTier++;
            this.player.maxHp = this.getArmor().maxHp;
            this.player.hp = this.player.maxHp;
          }
        });
        const nextBoots = GEAR_CATALOG.boots[this.rpg.bootsTier];
        if (nextBoots) items.push({
          icon: '👢', name: nextBoots.name, desc: nextBoots.desc, price: nextBoots.price,
          action: () => { this.rpg.bootsTier++; }
        });
      }
      items.push({
        icon: '❤️', name: '성스러운 회복 포션', desc: '체력을 최대로 회복한다', price: 20,
        disabled: this.player.hp >= this.player.maxHp,
        action: () => { this.player.hp = this.player.maxHp; }
      });
      items.push({
        icon: '🔥', name: '지옥불 파이어볼 스크롤 (+4회)', desc: '관통 화염 마법 4회 충전', price: 30,
        action: () => { this.rpg.magicCount += 4; this.rpg.magicType = 'fireball'; }
      });
      items.push({
        icon: '⚡', name: '천둥 번개 스크롤 (+4회)', desc: '전방 적을 강타하는 썬더 마법!', price: 40,
        action: () => { this.rpg.magicCount += 4; this.rpg.magicType = 'thunder'; }
      });
      if (door.type === 'tavern') {
        items.push({
          icon: '⏳', name: '시간의 모래 (+90초)', desc: '모래시계 제한시간 90초 연장', price: 20,
          action: () => { this.stageTimeLeft += 90; }
        });
      }

      listEl.innerHTML = '';
      document.getElementById('shop-gold-val').textContent = `${this.rpg.gold} G`;

      items.forEach(item => {
        const row = document.createElement('div');
        row.className = 'shop-row';
        const canAfford = this.rpg.gold >= item.price && !item.disabled;
        row.innerHTML = `
          <div class="shop-row-info">
            <span class="shop-ico">${item.icon}</span>
            <div>
              <div class="shop-name">${item.name}</div>
              <div class="shop-desc">${item.desc}</div>
            </div>
          </div>
          <button class="shop-buy-btn" ${canAfford ? '' : 'disabled'}>${item.disabled ? '가득 참' : item.price + ' G'}</button>
        `;
        row.querySelector('button').onclick = () => {
          if (this.rpg.gold < item.price || item.disabled) return;
          this.rpg.gold -= item.price;
          item.action();
          this.audio.play('buy', 0.7);
          this._syncHud();
          this.openShop(door);
        };
        listEl.appendChild(row);
      });
      modal.classList.remove('hidden');
    }

    closeShop() {
      document.getElementById('overlay-shop').classList.add('hidden');
      this.state = 'playing';
      this.keys.up = false;
      this._syncHud();
    }

    togglePause() {
      if (this.state === 'playing') {
        this.state = 'paused';
        document.getElementById('overlay-pause').classList.remove('hidden');
      } else if (this.state === 'paused') {
        this.state = 'playing';
        document.getElementById('overlay-pause').classList.add('hidden');
      }
    }

    // === TILE HELPERS ===
    _tileAt(tx, ty) {
      if (ty < 0) return 0;
      if (ty >= this.stage.height) return 0;
      if (tx < 0 || tx >= this.stage.width) return 2;
      return this.grid[ty][tx];
    }
    _isSolid(t) { return t === 1 || t === 2 || t === 3 || t === 4 || t === 5 || t === 8; }
    _isOneWay(t) { return t === 6; }

    _findFloorYBelow(x, footY) {
      const tx = Math.floor(x / TILE_SIZE);
      const startTy = Math.max(0, Math.floor((footY - 4) / TILE_SIZE));
      for (let ty = startTy; ty < this.stage.height; ty++) {
        const t = this._tileAt(tx, ty);
        if (this._isSolid(t) || this._isOneWay(t)) return ty * TILE_SIZE;
      }
      return this.stage.height * TILE_SIZE + 400;
    }

    // === MAIN LOOP ===
    _loop(now) {
      if (!this._lastTime) this._lastTime = now;
      const rawDt = Math.min(0.033, Math.max(0.001, (now - this._lastTime) / 1000));
      this._lastTime = now;
      this.time += rawDt;

      if (this.state === 'playing' && !this._previewFrozen) {
        if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - rawDt);

        if (this.hitStop > 0) {
          this.hitStop -= rawDt;
          this.vfx.update(rawDt * 0.25, rawDt);
        } else {
          if (this.slowMoTimer > 0) {
            this.slowMoTimer -= rawDt;
            this.timeScale = 0.22;
          } else {
            this.timeScale += (1.0 - this.timeScale) * Math.min(1, rawDt * 12);
          }
          const dt = rawDt * this.timeScale;
          this._update(dt, rawDt);
        }
      }
      this._render();
      this.prevKeys = { ...this.keys };
      requestAnimationFrame((t) => this._loop(t));
    }

    _justPressed(k) { return this.keys[k] && !this.prevKeys[k]; }

    _update(dt, rawDt) {
      if (this.bannerTimer > 0) this.bannerTimer -= rawDt;
      if (this.frenzyTimer > 0) this.frenzyTimer -= dt;
      if (this.hitComboTimer > 0) {
        this.hitComboTimer -= rawDt;
        if (this.hitComboTimer <= 0) this.hitCombo = 0;
      }
      if (this.boss && this.boss.alive) {
        this.bossTrailHp += (this.boss.hp - this.bossTrailHp) * Math.min(1, rawDt * 3.5);
      }

      this.stageTimeLeft -= dt;
      if (this.stageTimeLeft <= 0) {
        this._triggerGameOver('시간 초과! 붉은 일식이 대륙을 완전히 삼켰습니다.');
        return;
      }

      for (const em of this.embers) {
        em.x += em.vx * dt;
        em.y += em.vy * dt;
        if (em.x < -10) em.x = VW + 10;
        if (em.y < -10) em.y = VH + 10;
      }

      this._updatePlayer(dt);
      this._updateWonderMode(dt);
      this._updateEnemies(dt);
      if (this.stage.hasBoss && !this.bossActive && this.player.x >= this.stage.bossTriggerX) {
        this._spawnBoss();
      }
      if (this.boss && this.boss.alive) this._updateBoss(dt);
      this._updateProjectiles(dt);
      this._updateDropsAndCollectibles(dt);
      this._updateParticles(dt);
      this.vfx.update(dt, rawDt);

      const targetCam = this.bossActive
        ? this.stage.bossArenaMinX
        : Math.max(0, Math.min(this.stage.width * TILE_SIZE - VW, this.player.x - VW * 0.36));
      this.camX += (targetCam - this.camX) * Math.min(1, rawDt * 8);

      if (!this.stage.hasBoss && this.player.x >= this.stage.goalX) {
        this._completeStage();
      }
      this._syncHud();
    }

    _updatePlayer(dt) {
      const p = this.player;
      const boots = this.getBoots();
      const sword = this.getSword();
      const frenzyMult = this.frenzyTimer > 0 ? 1.28 : 1.0;
      const isGiant = this.wonderActive && this.stage.wonderType === 'berserk_giant';
      const isLowGrav = this.wonderActive && (this.stage.wonderType === 'low_gravity_rush' || this.stage.wonderType === 'eclipse_ascension');

      if (p.invuln > 0) p.invuln -= dt;
      if (p.shieldFlash > 0) p.shieldFlash -= dt;
      if (p.slashCooldown > 0) p.slashCooldown -= dt;
      if (p.slashTimer > 0) p.slashTimer -= dt;
      if (p.comboWindow > 0) {
        p.comboWindow -= dt;
        if (p.comboWindow <= 0) p.comboStep = 0;
      }
      if (p.justGuardTimer > 0) p.justGuardTimer -= dt;
      if (p.parryCooldown > 0) p.parryCooldown -= dt;
      if (p.parryBuffTimer > 0) p.parryBuffTimer -= dt;

      // Guard / Just-Guard Input Handling
      if (this._justPressed('guard') && p.slashTimer <= 0) {
        p.isGuarding = true;
        if (p.parryCooldown <= 0) {
          p.justGuardTimer = 0.20; // Generous crisp 200ms Perfect Parry window!
          p.parryCooldown = 0.36;
        }
        p.guardExpand = 0.25;
      } else if (this.keys.guard && p.slashTimer <= 0) {
        p.isGuarding = true;
        p.guardExpand = Math.min(1.05, p.guardExpand + dt * 13);
      } else {
        p.isGuarding = false;
        p.guardExpand = 0;
      }

      p.scaleX += (1 - p.scaleX) * Math.min(1, dt * 14);
      p.scaleY += (1 - p.scaleY) * Math.min(1, dt * 14);

      // Movement (slower & bracing while guarding)
      const guardMult = p.isGuarding ? 0.35 : 1.0;
      const maxSpd = boots.speed * frenzyMult * (isGiant ? 1.2 : 1.0) * guardMult;
      const accel = p.onGround ? 2500 : 1700;
      if (this.keys.left && !this.keys.right) {
        p.vx = Math.max(-maxSpd, p.vx - accel * dt);
        p.facing = -1;
      } else if (this.keys.right && !this.keys.left) {
        p.vx = Math.min(maxSpd, p.vx + accel * dt);
        p.facing = 1;
      } else {
        const fric = p.onGround ? 2300 : 600;
        if (Math.abs(p.vx) <= fric * dt) p.vx = 0;
        else p.vx -= Math.sign(p.vx) * fric * dt;
      }

      // Coyote & Jump Buffer
      if (p.onGround) {
        p.coyote = 0.11;
        p.airJumpsLeft = (boots.doubleJump || isLowGrav) ? 1 : 0;
      } else {
        p.coyote -= dt;
      }
      if (this._justPressed('jump')) p.jumpBuffer = 0.13;
      else p.jumpBuffer -= dt;

      if (p.jumpBuffer > 0) {
        if (p.coyote > 0) {
          p.vy = -boots.jump * (isLowGrav ? 1.08 : 1.0);
          p.onGround = false;
          p.coyote = 0; p.jumpBuffer = 0;
          p.scaleX = 0.82; p.scaleY = 1.22;
          this.audio.play('jump', 0.55);
          this.vfx.spawnFootDust(p.x + p.w / 2, p.y + p.h, p.facing, 6, this.rpg.bootsTier >= 3);
        } else if (p.airJumpsLeft > 0) {
          p.vy = -boots.jump * 0.94;
          p.airJumpsLeft--; p.jumpBuffer = 0;
          p.scaleX = 0.80; p.scaleY = 1.24;
          this.audio.play('jump', 0.65);
          this.vfx.spawnWingBurst(p.x + p.w / 2, p.y + p.h * 0.6, this.rpg.bootsTier);
        }
      }
      if (!this.keys.jump && p.vy < -240) p.vy *= 0.88;

      const grav = isLowGrav ? 980 : 1780;
      p.vy = Math.min(920, p.vy + grav * dt);

      // 3-HIT SWORD COMBO + DIABLO II WHIRLWIND FINISHER!
      if (this._justPressed('slash') && p.slashCooldown <= 0) {
        p.isGuarding = false;
        p.comboStep = (p.comboWindow > 0 && p.comboStep < 3) ? (p.comboStep + 1) : 1;
        p.comboWindow = p.comboStep === 3 ? 0 : 0.48;
        p.slashTimer = p.comboStep === 3 ? 0.36 : 0.20;
        p.slashCooldown = p.comboStep === 3 ? 0.42 : (this.frenzyTimer > 0 ? 0.18 : 0.24);
        p.slashHitSet = new Set();
        p.whirlwindTicks = p.comboStep === 3 ? 3 : 1;

        // Kinetic forward step / rising hop / whirlwind dash!
        if (p.comboStep === 1) {
          p.vx += p.facing * 120;
          p.scaleX = 1.18; p.scaleY = 0.88;
        } else if (p.comboStep === 2) {
          if (p.onGround) p.vy = -165;
          p.scaleX = 0.86; p.scaleY = 1.22;
        } else {
          // 3-Hit Whirlwind forward burst + ghost afterimages!
          p.vx = p.facing * 380;
          p.scaleX = 1.24; p.scaleY = 0.86;
          this.vfx.spawnAfterimage(p.x, p.y, p.facing, 'nopang_slash', this.rpg.swordTier, isGiant);
          this._shake(0.18, 7, p.facing);
        }

        this.audio.playCombat('slash_combo', p.comboStep);
        this.vfx.spawnSlash(p.x + p.w / 2, p.y + p.h * 0.46, p.facing, p.comboStep, this.rpg.swordTier, isGiant);

        // Tier 3 Dragonslayer or Whirlwind Finisher fires a crescent wave!
        if (sword.wave || isGiant || (p.comboStep === 3 && this.rpg.swordTier >= 2)) {
          this.projectiles.push({
            fromPlayer: true,
            kind: 'sword_wave',
            tier: this.rpg.swordTier,
            x: p.facing > 0 ? p.x + p.w : p.x - 46,
            y: p.y + 6,
            w: 46, h: 60,
            vx: p.facing * 650, vy: 0,
            dmg: sword.atk,
            pierce: true,
            life: 0.52
          });
        }
      }

      // MAGIC CAST (Overhauled Fireball & Multi-Branch Thunder!)
      if (this._justPressed('magic') && this.rpg.magicCount > 0) {
        this.rpg.magicCount--;
        if (this.rpg.magicType === 'thunder') {
          this.audio.playCombat('thunder');
          this._shake(0.24, 9);
          this.hitStop = 0.045;
          const strikeBox = { x: p.facing > 0 ? p.x : p.x - 450, y: p.y - 200, w: 480, h: 380 };
          let hitAny = false;
          for (const e of this.enemies) {
            if (e.alive && aabb(strikeBox, e)) {
              hitAny = true;
              this.vfx.spawnThunderBolt(e.x + e.w / 2, 0, e.y + e.h);
              this._damageEnemy(e, 5, p.facing * 240, true);
            }
          }
          if (this.boss && this.boss.alive && aabb(strikeBox, this.boss)) {
            hitAny = true;
            this.vfx.spawnThunderBolt(this.boss.x + this.boss.w / 2, 0, this.boss.y + this.boss.h);
            this._damageBoss(6, true);
          }
          if (!hitAny) {
            const tx = p.x + p.facing * 210;
            this.vfx.spawnThunderBolt(tx, 0, this._findFloorYBelow(tx, p.y));
          }
        } else {
          this.audio.play('fireball', 0.7);
          this.projectiles.push({
            fromPlayer: true,
            kind: 'fireball',
            x: p.facing > 0 ? p.x + p.w : p.x - 28,
            y: p.y + 18,
            w: 32, h: 32,
            vx: p.facing * 580, vy: -90,
            dmg: 3, bounces: 3, life: 2.2,
            trail: []
          });
        }
      }

      // Movement & Tile Resolution
      p.x += p.vx * dt;
      const minX = this.bossActive ? this.stage.bossArenaMinX + 8 : 8;
      const maxX = this.bossActive
        ? Math.min(this.stage.bossArenaMaxX, this.stage.bossArenaMinX + VW) - p.w - 8
        : this.stage.width * TILE_SIZE - p.w - 8;
      p.x = Math.max(minX, Math.min(maxX, p.x));
      this._resolvePlayerX(isGiant);

      const prevBottom = p.y + p.h;
      const wasGround = p.onGround;
      p.y += p.vy * dt;
      p.onGround = false;
      this._resolvePlayerY(prevBottom, isGiant);
      if (!wasGround && p.onGround) {
        p.scaleX = 1.22; p.scaleY = 0.80;
        this.vfx.spawnFootDust(p.x + p.w / 2, p.y + p.h, p.facing, 5, this.rpg.bootsTier >= 3);
      }

      // Footstep ash puffs & sprint/whirlwind ghost afterimages
      if (p.onGround && Math.abs(p.vx) > 160) {
        p.stepDustTimer -= dt;
        if (p.stepDustTimer <= 0) {
          p.stepDustTimer = 0.16;
          this.vfx.spawnFootDust(p.x + p.w / 2, p.y + p.h, p.facing, 2, this.rpg.bootsTier >= 3);
        }
      }
      if ((p.comboStep === 3 && p.slashTimer > 0) || this.frenzyTimer > 0 || (this.rpg.bootsTier >= 2 && Math.abs(p.vx) > 340)) {
        p.afterimageTimer -= dt;
        if (p.afterimageTimer <= 0) {
          p.afterimageTimer = 0.055;
          const k = p.slashTimer > 0 ? 'nopang_slash' : (!p.onGround ? 'nopang_jump' : 'nopang_run1');
          this.vfx.spawnAfterimage(p.x, p.y, p.facing, k, this.rpg.swordTier, isGiant);
        }
      }
      this.vfx.updateCape(p.x + p.w / 2, p.y + p.h, p.facing, p.vx, dt);

      if (p.y > this.stage.height * TILE_SIZE + 90) {
        this._hurtPlayer(2, true);
        if (this.state === 'playing') {
          p.y = 4 * TILE_SIZE;
          p.x = Math.max(2 * TILE_SIZE, p.x - 3 * TILE_SIZE);
          p.vx = 0; p.vy = 0;
        }
      }

      // Active Sword Hitbox (1-hit/2-hit directional OR 3-hit 360° Whirlwind AoE!)
      if (p.slashTimer > 0) {
        // Reset hit-set halfway through Whirlwind for juicy multi-hit!
        if (p.comboStep === 3 && p.whirlwindTicks > 1 && p.slashTimer < 0.19) {
          p.slashHitSet.clear();
          p.whirlwindTicks--;
        }
        const reach = sword.range * (isGiant ? 1.55 : 1.0);
        const sbox = p.comboStep === 3
          ? { x: p.x - reach * 0.72, y: p.y - 24, w: p.w + reach * 1.44, h: p.h + 36 }
          : {
              x: p.facing > 0 ? p.x + p.w * 0.35 : p.x + p.w * 0.65 - reach,
              y: p.y - (isGiant ? 28 : 10),
              w: reach,
              h: p.h + (isGiant ? 34 : 20)
            };
        const isCrit = p.comboStep === 3 || p.parryBuffTimer > 0 || Math.random() < 0.16;
        const baseDmg = sword.atk + (isGiant ? 3 : 0) + (p.comboStep === 3 ? 1 : 0);
        const finalDmg = isCrit ? Math.round(baseDmg * 1.6) : baseDmg;

        for (const e of this.enemies) {
          if (e.alive && !p.slashHitSet.has(e.id) && aabb(sbox, e)) {
            p.slashHitSet.add(e.id);
            this._damageEnemy(e, finalDmg, p.facing * (p.comboStep === 3 ? 340 : 240), isCrit);
          }
        }
        if (this.boss && this.boss.alive && !p.slashHitSet.has('boss') && aabb(sbox, this.boss)) {
          p.slashHitSet.add('boss');
          this._damageBoss(finalDmg + (this.frenzyTimer > 0 ? 1 : 0), isCrit);
        }
        if (isGiant) {
          const tx = Math.floor((p.facing > 0 ? sbox.x + sbox.w : sbox.x) / TILE_SIZE);
          for (let ty = Math.floor(sbox.y / TILE_SIZE); ty <= Math.floor((sbox.y + sbox.h) / TILE_SIZE); ty++) {
            if (this._tileAt(tx, ty) === 3) {
              this.grid[ty][tx] = 0;
              this.audio.play('block', 0.7);
              this._spawnParticles(tx * TILE_SIZE + 32, ty * TILE_SIZE + 32, '#f59e0b', 14, 280);
            }
          }
        }
      }

      // Doors, Shrines, Chests, Spikes
      this.nearbyDoor = null;
      for (const d of this.doors) {
        const dbox = { x: d.x - d.w / 2, y: d.y - d.h, w: d.w, h: d.h };
        if (aabb(p, dbox)) {
          this.nearbyDoor = d;
          if (this._justPressed('up')) { this.openShop(d); return; }
        }
      }

      for (const s of this.shrines) {
        if (s.used) continue;
        const sbox = { x: s.x - s.w / 2, y: s.y - s.h, w: s.w, h: s.h };
        if (aabb(p, sbox)) {
          s.used = true;
          this.audio.play('wonder', 0.65);
          this._spawnParticles(s.x, s.y - 60, '#55e8ff', 24, 260);
          if (s.type === 'frenzy') {
            this.frenzyTimer = 14.0;
            this.vfx.spawnPopup(s.x, s.y - 90, '⚡ 광란의 성소! (공속/이속 UP)', '#55f2ff', 'crit');
          } else {
            p.hp = p.maxHp;
            this.vfx.spawnPopup(s.x, s.y - 90, '❤️ 치유의 성소! 체력 완전 회복', '#ff6d88', 'crit');
          }
        }
      }

      for (const c of this.chests) {
        if (c.opened) continue;
        const cbox = { x: c.x - c.w / 2, y: c.y - c.h, w: c.w, h: c.h };
        if (aabb(p, cbox)) {
          c.opened = true;
          this.audio.play('buy', 0.75);
          this._spawnCoinBurst(c.x, c.y - 26, c.gold);
          this.vfx.spawnPopup(c.x, c.y - 52, `보물상자! +${c.gold}G`, '#ffd95a', 'crit');
          this._spawnParticles(c.x, c.y - 20, '#ffd95a', 20, 240);
        }
      }

      const txL = Math.floor((p.x + 8) / TILE_SIZE);
      const txR = Math.floor((p.x + p.w - 8) / TILE_SIZE);
      const tyB = Math.floor((p.y + p.h - 6) / TILE_SIZE);
      if (!isGiant && (this._tileAt(txL, tyB) === 7 || this._tileAt(txR, tyB) === 7)) {
        this._hurtPlayer(1);
        p.vy = -420;
      }

      p.animTime += dt * (Math.abs(p.vx) > 20 ? 9.5 : 3);
    }

    _resolvePlayerX(isGiant) {
      const p = this.player;
      const top = Math.floor((p.y + 4) / TILE_SIZE);
      const bot = Math.floor((p.y + p.h - 4) / TILE_SIZE);
      if (p.vx > 0) {
        const tx = Math.floor((p.x + p.w) / TILE_SIZE);
        for (let ty = top; ty <= bot; ty++) {
          const t = this._tileAt(tx, ty);
          if (this._isSolid(t)) {
            if (isGiant && t === 3) {
              this.grid[ty][tx] = 0;
              this.audio.play('block', 0.7);
              this._shake(0.12, 6);
              this._spawnParticles(tx * TILE_SIZE + 32, ty * TILE_SIZE + 32, '#f59e0b', 16, 260);
              this.rpg.score += 100;
            } else {
              p.x = tx * TILE_SIZE - p.w - 0.01;
              p.vx = 0;
            }
          }
        }
      } else if (p.vx < 0) {
        const tx = Math.floor(p.x / TILE_SIZE);
        for (let ty = top; ty <= bot; ty++) {
          const t = this._tileAt(tx, ty);
          if (this._isSolid(t)) {
            if (isGiant && t === 3) {
              this.grid[ty][tx] = 0;
              this.audio.play('block', 0.7);
              this._spawnParticles(tx * TILE_SIZE + 32, ty * TILE_SIZE + 32, '#f59e0b', 16, 260);
            } else {
              p.x = (tx + 1) * TILE_SIZE + 0.01;
              p.vx = 0;
            }
          }
        }
      }
    }

    _resolvePlayerY(prevBottom, isGiant) {
      const p = this.player;
      const left = Math.floor((p.x + 6) / TILE_SIZE);
      const right = Math.floor((p.x + p.w - 6) / TILE_SIZE);
      if (p.vy >= 0) {
        const ty = Math.floor((p.y + p.h) / TILE_SIZE);
        for (let tx = left; tx <= right; tx++) {
          const t = this._tileAt(tx, ty);
          const tileTop = ty * TILE_SIZE;
          if (this._isSolid(t) || (this._isOneWay(t) && prevBottom <= tileTop + 14)) {
            p.y = tileTop - p.h;
            p.vy = 0;
            p.onGround = true;
            return;
          }
        }
      } else {
        const ty = Math.floor(p.y / TILE_SIZE);
        for (let tx = left; tx <= right; tx++) {
          const t = this._tileAt(tx, ty);
          if (this._isSolid(t)) {
            p.y = (ty + 1) * TILE_SIZE + 0.01;
            p.vy = 40;
            this._hitBlockFromBelow(tx, ty, isGiant);
            return;
          }
        }
      }
    }

    _hitBlockFromBelow(tx, ty, isGiant) {
      const t = this._tileAt(tx, ty);
      const cx = tx * TILE_SIZE + 32;
      const cy = ty * TILE_SIZE;
      if (t === 4) {
        this.grid[ty][tx] = 8;
        this.blockBumps.push({ tx, ty, timer: 0.18 });
        this.rpg.gold += 15;
        this.rpg.score += 150;
        this.audio.play('coin', 0.7);
        this.vfx.spawnPopup(cx, cy - 10, '+15G', '#ffd95a');
        this._spawnParticles(cx, cy, '#ffd95a', 12, 180);
      } else if (t === 5) {
        this.grid[ty][tx] = 8;
        this.blockBumps.push({ tx, ty, timer: 0.18 });
        this.audio.play('block', 0.7);
        this._spawnPotionDrop(cx - 18, cy - 36);
        this.vfx.spawnPopup(cx, cy - 12, '❤️ 회복 포션 등장!', '#ff7696');
      } else if (t === 3) {
        if (this.rpg.swordTier >= 2 || isGiant) {
          this.grid[ty][tx] = 0;
          this.audio.play('block', 0.75);
          this._spawnParticles(cx, cy + 32, '#f59e0b', 14, 240);
          this.rpg.score += 50;
        } else {
          this.blockBumps.push({ tx, ty, timer: 0.15 });
          this.audio.play('block', 0.5);
        }
      }
    }

    _updateWonderMode(dt) {
      const p = this.player;
      if (this.wonderFlower && !this.wonderFlower.taken && aabb(p, this.wonderFlower)) {
        this.wonderFlower.taken = true;
        this.wonderActive = true;
        this.wonderTimer = 26.0;
        this.audio.play('wonder', 0.85);
        this.audio.startBgm('wonder');
        this._shake(0.5, 10);
        this._spawnParticles(this.wonderFlower.x + 28, this.wonderFlower.y + 28, '#95f5ff', 36, 360);
        this._showBanner(`✨ ${this.stage.wonderTitle}`, this.stage.wonderDesc, 4.2);
      }

      if (this.wonderSeed && !this.wonderSeed.taken && aabb(p, this.wonderSeed)) {
        this.wonderSeed.taken = true;
        this.rpg.wonderSeeds[this.stageIdx] = true;
        this.wonderActive = false;
        this.rpg.gold += 60;
        this.rpg.score += 1200;
        this.audio.play('victory', 0.75);
        this.audio.startBgm(this.stage.bgm);
        this._spawnParticles(this.wonderSeed.x + 24, this.wonderSeed.y + 24, '#ffd95a', 40, 320);
        this._showBanner('🌟 원더 시드 획득! (WONDER SEED)', '현실이 안정되며 보너스 +60G & +1200점을 획득했습니다!', 3.2);
      }

      if (this.wonderActive) {
        this.wonderTimer -= dt;
        if (this.stage.wonderType !== 'berserk_giant') {
          this.wonderSpawnAccum += dt;
          if (this.wonderSpawnAccum >= 0.42) {
            this.wonderSpawnAccum = 0;
            this.drops.push({
              kind: 'gold', value: 5,
              x: this.camX + 120 + Math.random() * (VW - 240),
              y: -30, w: 30, h: 30,
              vx: -40 + Math.random() * 80, vy: 60, life: 6
            });
          }
        }
        if (this.wonderTimer <= 0) {
          this.wonderActive = false;
          this.audio.startBgm(this.bossActive ? 'boss' : this.stage.bgm);
        }
      }
    }

    _triggerPerfectParry(impactX, impactY, attackerEnemy = null) {
      const p = this.player;
      p.invuln = Math.max(p.invuln, 0.55);
      p.parryBuffTimer = 3.2; // Guaranteed CRIT buff for 3.2s!
      this.rpg.magicCount = Math.min(9, this.rpg.magicCount + 1);
      this.rpg.score += 350;
      this.hitStop = 0.065;
      this.slowMoTimer = 0.18;
      this._shake(0.24, 11);
      this.audio.playCombat('just_parry');
      this.vfx.spawnPerfectParry(impactX, impactY);
      this._registerComboHit();
      if (attackerEnemy) {
        attackerEnemy.stunTimer = 1.5;
        attackerEnemy.x += (attackerEnemy.x > p.x ? 1 : -1) * 44;
      }
    }

    _updateEnemies(dt) {
      const p = this.player;
      const isGiant = this.wonderActive && this.stage.wonderType === 'berserk_giant';
      for (const e of this.enemies) {
        if (!e.alive) continue;
        if (Math.abs(e.x - p.x) > VW * 1.15) continue;
        e.animTime += dt * 7;
        if (e.hurtTimer > 0) e.hurtTimer -= dt;
        if (e.stunTimer > 0) {
          e.stunTimer -= dt;
          continue; // Stunned from Perfect Parry!
        }

        if (e.flying) {
          e.x += e.vx * dt;
          e.y = e.baseY + Math.sin(e.animTime * 0.65) * 44;
          if (e.x < this.camX - 100 || Math.abs(e.x - p.x) > 480) {
            e.vx = Math.sign(p.x - e.x) * e.speed;
          }
          e.facing = e.vx >= 0 ? 1 : -1;
        } else {
          e.vy = Math.min(820, e.vy + 1650 * dt);
          if (e.telegraphTimer <= 0) {
            e.x += e.vx * dt;
            const leadX = e.vx > 0 ? e.x + e.w + 4 : e.x - 4;
            const txAhead = Math.floor(leadX / TILE_SIZE);
            const tyMid = Math.floor((e.y + e.h * 0.5) / TILE_SIZE);
            const tyFloor = Math.floor((e.y + e.h + 6) / TILE_SIZE);
            if (this._isSolid(this._tileAt(txAhead, tyMid)) || !this._isSolid(this._tileAt(txAhead, tyFloor))) {
              e.vx = -e.vx;
            }
            e.facing = e.vx >= 0 ? 1 : -1;
          }

          e.y += e.vy * dt;
          const tyB = Math.floor((e.y + e.h) / TILE_SIZE);
          const txC = Math.floor((e.x + e.w * 0.5) / TILE_SIZE);
          if (this._isSolid(this._tileAt(txC, tyB))) {
            e.y = tyB * TILE_SIZE - e.h;
            e.vy = 0;
          }

          // Brute 3-Beat Attack Telegraph -> Fire Hell Orb!
          if (e.shoots) {
            if (e.telegraphTimer > 0) {
              e.telegraphTimer -= dt;
              e.facing = Math.sign(p.x - e.x) || -1;
              if (e.telegraphTimer <= 0) {
                const dir = e.facing;
                this.projectiles.push({
                  fromPlayer: false, kind: 'hell_orb',
                  x: e.x + e.w / 2, y: e.y + 26,
                  w: 24, h: 24,
                  vx: dir * 340, vy: 0, dmg: 1, life: 2.8
                });
                this.audio.play('fireball', 0.45);
              }
            } else {
              e.shootTimer -= dt;
              if (e.shootTimer <= 0 && Math.abs(e.x - p.x) < 520) {
                e.shootTimer = 2.6;
                e.telegraphTimer = e.telegraphDuration;
                e.facing = Math.sign(p.x - e.x) || -1;
              }
            }
          }
        }

        // Player collision (Giant Ram vs Stomp vs Just-Parry/Guard vs Hurt)
        if (aabb(p, e)) {
          if (isGiant) {
            this._damageEnemy(e, 99, p.facing * 420, true);
          } else if (e.canStomp && p.vy > 40 && (p.y + p.h - p.vy * dt) <= e.y + 28) {
            p.vy = -545;
            p.scaleX = 1.32; p.scaleY = 0.70;
            this.hitStop = 0.042;
            this._shake(0.11, 6);
            this.audio.play('stomp', 0.7);
            this.vfx.spawnStompShockwave(e.x + e.w / 2, e.y + 8);
            this._damageEnemy(e, 2, 0, false);
          } else if (p.isGuarding) {
            const fromFront = (e.x > p.x && p.facing > 0) || (e.x < p.x && p.facing < 0);
            if (fromFront) {
              if (p.justGuardTimer > 0) {
                this._triggerPerfectParry(p.x + p.w / 2 + p.facing * 24, p.y + 34, e);
              } else if (p.invuln <= 0) {
                p.invuln = 0.45;
                p.vx = -p.facing * 220;
                this.hitStop = 0.035;
                this._shake(0.10, 4.5);
                this.audio.playCombat('guard_clang');
                this.vfx.spawnGuardBlock(p.x + p.w / 2 + p.facing * 24, p.y + 34, p.facing);
                this.vfx.spawnFootDust(p.x + p.w / 2, p.y + p.h, -p.facing, 5, false);
              }
            } else {
              this._hurtPlayer(1);
            }
          } else {
            this._hurtPlayer(1);
          }
        }
      }
    }

    _damageEnemy(e, dmg, knockX = 0, isCrit = false) {
      if (!e.alive) return;
      e.hp -= dmg;
      e.hurtTimer = 0.16;
      e.x += knockX * 0.08;
      this.hitStop = isCrit ? 0.055 : 0.032;
      this._shake(isCrit ? 0.16 : 0.10, isCrit ? 7.5 : 4.2, Math.sign(knockX));
      this._registerComboHit();
      this.audio.playCombat(isCrit ? 'crit' : 'hit');
      this.vfx.spawnHitImpact(e.x + e.w / 2, e.y + e.h * 0.45, Math.sign(knockX) || this.player.facing, this.rpg.swordTier, isCrit, this.wonderActive && this.stage.wonderType === 'berserk_giant');
      this.vfx.spawnPopup(e.x + e.w / 2, e.y - 10, isCrit ? `CRIT! -${dmg} ✦` : `-${dmg}`, isCrit ? '#ffe566' : '#ffffff', isCrit ? 'crit' : 'normal');

      if (e.hp <= 0) {
        e.alive = false;
        this.rpg.score += e.score;
        this.audio.play('stomp', 0.6);
        this._spawnCoinBurst(e.x + e.w / 2, e.y + e.h / 2, e.gold);
        this._spawnParticles(e.x + e.w / 2, e.y + e.h / 2, '#ff4d4d', 18, 280);
      }
    }

    // === FINAL BOSS: LORD MALAKOR (With 3-Beat Telegraph & Phase 2 Eclipse Fury) ===
    _updateBoss(dt) {
      const b = this.boss;
      const p = this.player;
      b.animTime += dt * 4;
      if (b.hurtTimer > 0) b.hurtTimer -= dt;
      if (b.stunTimer > 0) {
        b.stunTimer -= dt;
        return;
      }

      if (b.phase === 1 && b.hp <= b.maxHp * 0.55) {
        b.phase = 2;
        this.audio.play('boss_roar', 0.9);
        this._shake(0.7, 14);
        this._spawnParticles(b.x + b.w / 2, b.y + b.h / 2, '#ff3344', 45, 380);
        this._showBanner('🔥 페이즈 2 — 붉은 일식의 분노!', '말라코르가 지옥 유성우와 번개 화염을 해방한다!', 3.0);
      }

      b.facing = p.x < b.x + b.w / 2 ? -1 : 1;

      b.vy = Math.min(880, b.vy + 1500 * dt);
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      const floorY = 10 * TILE_SIZE - b.h;
      if (b.y >= floorY) {
        if (b.vy > 360) {
          this._shake(0.32, 11);
          this.audio.play('boss_roar', 0.55);
          this.vfx.spawnStompShockwave(b.x + b.w / 2, 10 * TILE_SIZE - 4);
          for (const dir of [-1, 1]) {
            this.projectiles.push({
              fromPlayer: false, kind: 'shockwave',
              x: b.x + b.w / 2, y: 10 * TILE_SIZE - 34,
              w: 44, h: 34, vx: dir * 350, vy: 0, dmg: 1, life: 2.2
            });
          }
        }
        b.y = floorY;
        b.vy = 0;
        if (b.aiState === 'leap') b.vx = 0;
      }
      const arenaMax = this.stage.bossArenaMinX + VW - 28;
      b.x = Math.max(this.stage.bossArenaMinX + 24, Math.min(arenaMax - b.w, b.x));

      // Boss 3-Beat Telegraph Execution
      if (b.telegraphTimer > 0) {
        b.telegraphTimer -= dt;
        if (b.telegraphTimer <= 0) {
          this._executeBossTelegraphedAttack();
        }
      } else {
        b.aiTimer -= dt;
        if (b.aiTimer <= 0) {
          const roll = Math.random();
          if (roll < 0.40) {
            b.telegraphKind = 'orbs';
            b.telegraphDuration = 0.50;
            b.telegraphTimer = 0.50;
            b.vx = 0;
            b.aiTimer = b.phase === 2 ? 1.55 : 2.15;
          } else if (roll < 0.72) {
            b.telegraphKind = 'leap';
            b.telegraphDuration = 0.42;
            b.telegraphTimer = 0.42;
            b.vx = 0;
            b.aiTimer = 2.05;
          } else {
            b.telegraphKind = 'special';
            b.telegraphDuration = 0.46;
            b.telegraphTimer = 0.46;
            b.aiTimer = 2.2;
          }
        }
      }

      if (aabb(p, { x: b.x + 22, y: b.y + 24, w: b.w - 44, h: b.h - 24 })) {
        if (p.isGuarding && p.justGuardTimer > 0) {
          this._triggerPerfectParry(p.x + p.w / 2 + p.facing * 26, p.y + 34, b);
        } else if (p.isGuarding && p.invuln <= 0) {
          p.invuln = 0.45;
          p.vx = -p.facing * 260;
          this.audio.playCombat('guard_clang');
          this.vfx.spawnGuardBlock(p.x + p.w / 2 + p.facing * 26, p.y + 34, p.facing);
        } else {
          this._hurtPlayer(1);
        }
      }
    }

    _executeBossTelegraphedAttack() {
      const b = this.boss;
      const p = this.player;
      if (b.telegraphKind === 'orbs') {
        b.aiState = 'orbs';
        this.audio.play('fireball', 0.75);
        const count = b.phase === 2 ? 4 : 3;
        for (let i = 0; i < count; i++) {
          this.projectiles.push({
            fromPlayer: false, kind: 'hell_orb',
            x: b.x + (b.facing > 0 ? b.w : 0),
            y: b.y + 52 + i * 28,
            w: 28, h: 28,
            vx: b.facing * (290 + i * 45),
            vy: (i - 1) * 38,
            dmg: 1, life: 3.4
          });
        }
      } else if (b.telegraphKind === 'leap') {
        b.aiState = 'leap';
        b.vy = -660;
        b.vx = Math.sign(p.x - b.x) * 260;
      } else {
        b.aiState = 'special';
        b.vx = b.facing * 120;
        if (b.phase === 2) {
          this.audio.play('boss_roar', 0.65);
          for (let i = 0; i < 4; i++) {
            this.projectiles.push({
              fromPlayer: false, kind: 'meteor',
              x: this.stage.bossArenaMinX + 120 + i * 280 + Math.random() * 90,
              y: -60 - i * 80,
              w: 36, h: 36,
              vx: -40, vy: 360, dmg: 1, life: 3.2
            });
          }
        } else {
          const aliveImps = this.enemies.filter(e => e.alive && e.x > this.stage.bossArenaMinX).length;
          if (aliveImps < 2) {
            this.enemies.push(this._createEnemy('imp', b.x + b.facing * 80, 8 * TILE_SIZE, Date.now()));
          }
        }
      }
      b.telegraphKind = null;
    }

    _damageBoss(dmg, isCrit = false) {
      const b = this.boss;
      if (!b || !b.alive) return;
      b.hp -= dmg;
      b.hurtTimer = 0.14;
      this.hitStop = isCrit ? 0.06 : 0.038;
      this._shake(isCrit ? 0.18 : 0.12, isCrit ? 8.5 : 5.5);
      this._registerComboHit();
      this.audio.playCombat(isCrit ? 'crit' : 'hit');
      this.vfx.spawnHitImpact(b.x + b.w / 2, b.y + b.h * 0.45, this.player.facing, this.rpg.swordTier, isCrit, false);
      this.vfx.spawnPopup(b.x + b.w / 2, b.y + 12, isCrit ? `CRIT! -${dmg} ✦` : `-${dmg}`, isCrit ? '#ffe566' : '#ffffff', isCrit ? 'crit' : 'normal');

      if (b.hp <= 0) {
        b.alive = false; b.hp = 0;
        this.rpg.score += 5000; this.rpg.gold += 300;
        this.audio.play('victory', 0.9);
        this.audio.stopBgm();
        this._shake(0.8, 16);
        this.vfx.spawnPerfectParry(b.x + b.w / 2, b.y + b.h / 2);
        this._spawnParticles(b.x + b.w / 2, b.y + b.h / 2, '#ffd95a', 65, 420);
        setTimeout(() => this._showVictory(), 1200);
      }
    }

    _hurtPlayer(rawDmg, ignoreInvuln = false) {
      const p = this.player;
      if (!ignoreInvuln && p.invuln > 0) return;
      const armor = this.getArmor();
      const shield = this.getShield();
      const dmg = Math.max(1, Math.round(rawDmg * (1 - armor.dmgReduce)));
      p.hp = Math.max(0, p.hp - dmg);
      p.invuln = shield.reflect ? 1.55 : 1.15;
      p.vy = -340;
      p.vx = -p.facing * 240;
      this.hitCombo = 0;
      this.audio.play('hurt', 0.75);
      this._shake(0.24, 9);
      this.vfx.spawnHurtVignette();
      this._spawnParticles(p.x + p.w / 2, p.y + p.h / 2, '#ff3355', 16, 220);
      if (p.hp <= 0) {
        this._triggerGameOver('노팡이 디아블로월드의 어둠에 쓰러졌습니다...');
      }
    }

    _updateProjectiles(dt) {
      const p = this.player;
      const shield = this.getShield();
      for (const pr of this.projectiles) {
        pr.life -= dt;
        if (pr.life <= 0) continue;
        pr.x += pr.vx * dt;
        pr.y += pr.vy * dt;
        if (pr.kind === 'fireball') {
          if (!pr.trail) pr.trail = [];
          pr.trail.unshift({ x: pr.x + pr.w / 2, y: pr.y + pr.h / 2 });
          if (pr.trail.length > 8) pr.trail.pop();
          pr.vy += 1100 * dt;
          const ty = Math.floor((pr.y + pr.h) / TILE_SIZE);
          const tx = Math.floor((pr.x + pr.w / 2) / TILE_SIZE);
          if (this._isSolid(this._tileAt(tx, ty))) {
            pr.y = ty * TILE_SIZE - pr.h;
            pr.vy = -360;
            pr.bounces--;
            if (pr.bounces <= 0) {
              this.vfx.spawnFireballExplosion(pr.x + pr.w / 2, pr.y + pr.h / 2);
              pr.life = 0;
            }
          }
        }

        if (pr.fromPlayer) {
          if (pr.dmg > 0) {
            for (const e of this.enemies) {
              if (e.alive && aabb(pr, e)) {
                if (pr.kind === 'fireball') this.vfx.spawnFireballExplosion(pr.x + pr.w / 2, pr.y + pr.h / 2);
                this._damageEnemy(e, pr.dmg, Math.sign(pr.vx) * 200, pr.kind === 'sword_wave');
                if (!pr.pierce) pr.life = 0;
              }
            }
            if (this.boss && this.boss.alive && aabb(pr, this.boss)) {
              if (pr.kind === 'fireball') this.vfx.spawnFireballExplosion(pr.x + pr.w / 2, pr.y + pr.h / 2);
              this._damageBoss(pr.dmg, pr.kind === 'sword_wave');
              if (!pr.pierce) pr.life = 0;
            }
          }
        } else if (aabb(pr, p)) {
          const incomingFromFront = (pr.vx < 0 && p.facing > 0) || (pr.vx > 0 && p.facing < 0);
          if (p.isGuarding && p.justGuardTimer > 0 && incomingFromFront) {
            // PERFECT PARRY reflects ANY frontal projectile at 2.2x speed!
            this._triggerPerfectParry(p.x + p.w / 2 + p.facing * 24, p.y + 32, null);
            pr.fromPlayer = true;
            pr.vx = -pr.vx * 2.2;
            pr.vy = -40;
            pr.dmg = 5;
            pr.life = 2.4;
          } else if (incomingFromFront && pr.kind !== 'meteor' && (p.isGuarding || Math.random() <= shield.blockChance)) {
            this.audio.playCombat('guard_clang');
            p.shieldFlash = 0.25;
            this.hitStop = 0.03;
            this._shake(0.10, 4.5);
            this.vfx.spawnGuardBlock(p.x + p.w / 2 + p.facing * 22, p.y + 30, p.facing);
            if (shield.reflect) {
              pr.fromPlayer = true;
              pr.vx = -pr.vx * 1.5;
              pr.dmg = 3;
              this.vfx.spawnPopup(p.x + p.w / 2, p.y - 16, '🛡 이지스 반사!', '#6ce5ff', 'guard');
            } else {
              pr.life = 0;
            }
          } else {
            pr.life = 0;
            this._hurtPlayer(pr.dmg);
          }
        }
      }
      this.projectiles = this.projectiles.filter(pr => pr.life > 0);
    }

    _updateDropsAndCollectibles(dt) {
      const p = this.player;
      for (const c of this.coins) {
        if (!c.taken && aabb(p, c)) {
          c.taken = true;
          this.rpg.gold += 5;
          this.rpg.score += 50;
          this.audio.play('coin', 0.55);
          this._spawnParticles(c.x + 18, c.y + 18, '#ffd95a', 6, 120);
        }
      }
      for (const d of this.drops) {
        d.life -= dt;
        d.vy = Math.min(720, d.vy + 1200 * dt);
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        const ty = Math.floor((d.y + d.h) / TILE_SIZE);
        const tx = Math.floor((d.x + d.w / 2) / TILE_SIZE);
        if (this._isSolid(this._tileAt(tx, ty))) {
          d.y = ty * TILE_SIZE - d.h;
          d.vy = -d.vy * 0.45;
          d.vx *= 0.78;
          if (Math.abs(d.vy) < 40) d.vy = 0;
        }
        if (aabb(p, d)) {
          d.life = 0;
          if (d.kind === 'gold') {
            this.rpg.gold += d.value;
            this.rpg.score += d.value * 10;
            this.audio.play('coin', 0.6);
            this.vfx.spawnPopup(d.x, d.y - 8, `+${d.value}G`, '#ffd95a');
          } else if (d.kind === 'potion') {
            p.hp = Math.min(p.maxHp, p.hp + 3);
            this.audio.play('buy', 0.7);
            this.vfx.spawnPopup(d.x, d.y - 10, '❤️ 체력 +3 회복!', '#ff6d88');
          }
        }
      }
      this.drops = this.drops.filter(d => d.life > 0);
    }

    _updateParticles(dt) {
      for (const pt of this.particles) {
        pt.life -= dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 450 * dt;
      }
      this.particles = this.particles.filter(pt => pt.life > 0);
      for (const bb of this.blockBumps) bb.timer -= dt;
      this.blockBumps = this.blockBumps.filter(bb => bb.timer > 0);
    }

    _completeStage() {
      this.state = 'stage_clear';
      this.audio.stopBgm();
      this.audio.play('victory', 0.8);
      const timeBonus = Math.round(this.stageTimeLeft * 5);
      this.rpg.score += 1000 + timeBonus;
      this.rpg.gold += 45;
      document.getElementById('clear-title').textContent = `⚔ ${this.stage.name} 정화 완료!`;
      document.getElementById('clear-stats').innerHTML = `
        획득 골드 보너스: <b>+45 G</b> (보유 ${this.rpg.gold} G)<br/>
        원더 시드: <b>${this.rpg.wonderSeeds[this.stageIdx] ? '🌟 획득 완료!' : '미획득'}</b><br/>
        누적 점수: <b>${this.rpg.score.toLocaleString()} 점</b>
      `;
      document.getElementById('overlay-stage-clear').classList.remove('hidden');
    }

    nextStage() {
      if (this.stageIdx + 1 < STAGES.length) this.loadStage(this.stageIdx + 1);
      else this._showVictory();
    }

    _showVictory() {
      this.state = 'victory';
      const seeds = this.rpg.wonderSeeds.filter(Boolean).length;
      document.getElementById('victory-stats').innerHTML = `
        최종 점수: <b>${this.rpg.score.toLocaleString()} 점</b><br/>
        보유 골드: <b>${this.rpg.gold} G</b> | 원더 시드: <b>${seeds} / 3 🌟</b><br/>
        최종 장비: ${this.getSword().name} · ${this.getShield().name} · ${this.getArmor().name}
      `;
      document.getElementById('overlay-victory').classList.remove('hidden');
    }

    _triggerGameOver(reason) {
      this.state = 'gameover';
      this.audio.stopBgm();
      document.getElementById('gameover-reason').textContent = reason;
      document.getElementById('overlay-gameover').classList.remove('hidden');
    }

    retryStage() { this.loadStage(this.stageIdx); }

    returnToTitle() {
      this.state = 'title';
      this.audio.stopBgm();
      this._hideAllOverlays();
      document.getElementById('overlay-title').classList.remove('hidden');
    }

    _syncHud() {
      if (!this.player || !this.stage) return;
      const p = this.player;
      const hpRatio = Math.max(0, Math.min(1, p.hp / Math.max(1, p.maxHp)));

      // [UI-02] Unified Diablo Vitality Orb + HP Fraction + Color-Coded Gear Tier Pills!
      const orbFill = document.getElementById('orb-liquid');
      const orbTrail = document.getElementById('orb-trail');
      const orbWrap = document.getElementById('vitality-orb');
      const orbTxt = document.getElementById('orb-hp-text');
      const pctStr = `${Math.round(hpRatio * 100)}%`;
      if (orbFill) orbFill.style.height = pctStr;
      if (orbTrail) orbTrail.style.height = pctStr;
      if (orbTxt) orbTxt.textContent = `${p.hp}/${p.maxHp}`;
      if (orbWrap) orbWrap.classList.toggle('low-hp', p.hp <= 2);

      const syncGearPill = (id, tier) => {
        const el = document.getElementById(id);
        const txt = document.getElementById(id + '-txt');
        if (el) el.dataset.tier = String(tier);
        if (txt) txt.textContent = `T${tier}`;
      };
      syncGearPill('gear-sword', this.rpg.swordTier);
      syncGearPill('gear-shield', this.rpg.shieldTier);
      syncGearPill('gear-armor', this.rpg.armorTier);
      syncGearPill('gear-boots', this.rpg.bootsTier);

      const setTxt = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
      setTxt('hud-gold', `${this.rpg.gold} G`);
      setTxt('hud-magic', `${this.rpg.magicType === 'thunder' ? '⚡' : '🔥'} x${this.rpg.magicCount}`);
      setTxt('hud-stage', `${this.stage.code}: ${this.stage.name}`);
      setTxt('hud-timer', `⏳ ${Math.max(0, Math.ceil(this.stageTimeLeft))}`);
      setTxt('hud-seed', this.rpg.wonderSeeds[this.stageIdx] ? '🌟 SEED' : '☆ SEED');

      // [UI-01] Sync Magic Touch Button Dual-State (Fireball vs Thunder!)
      const mBtn = document.getElementById('btn-magic');
      const mBadge = document.getElementById('magic-count-badge');
      const mLbl = document.getElementById('magic-btn-label');
      const svgFire = document.getElementById('svg-magic-fire');
      const svgThunder = document.getElementById('svg-magic-thunder');
      const isThunder = this.rpg.magicType === 'thunder';
      if (mBtn) {
        mBtn.dataset.magic = isThunder ? 'thunder' : 'fire';
        mBtn.classList.toggle('depleted', this.rpg.magicCount <= 0);
      }
      if (mBadge) mBadge.textContent = `x${this.rpg.magicCount}`;
      if (mLbl) mLbl.textContent = isThunder ? '낙뢰' : '화염';
      if (svgFire) svgFire.classList.toggle('hidden', isThunder);
      if (svgThunder) svgThunder.classList.toggle('hidden', !isThunder);

      // Slash button 3-Stage Combo Ring indicator
      const sBtn = document.getElementById('btn-slash');
      if (sBtn) sBtn.dataset.combo = String(p.comboWindow > 0 ? p.comboStep : 0);

      // Guard button Just-Guard golden flash ring
      const gBtn = document.getElementById('btn-guard');
      if (gBtn) gBtn.classList.toggle('just-window', p.isGuarding && p.justGuardTimer > 0);

      // [UI-03] Contextual '입장' Door Button dimming during combat
      const upBtn = document.getElementById('btn-up');
      if (upBtn) upBtn.dataset.doorNearby = this.nearbyDoor ? 'true' : 'false';

      // Live HIT COMBO Meter
      const comboHud = document.getElementById('combo-hud');
      if (comboHud) {
        if (this.hitCombo >= 2) {
          comboHud.classList.remove('hidden');
          setTxt('combo-count', `${this.hitCombo}`);
          const rank = this.hitCombo >= 20 ? 'ECLIPSE LORD!!!'
            : (this.hitCombo >= 10 ? 'WHIRLWIND!!'
              : (this.hitCombo >= 5 ? 'SAVAGE!' : 'CHAIN'));
          const rankEl = document.getElementById('combo-rank');
          if (rankEl) {
            rankEl.textContent = rank;
            rankEl.style.color = this.hitCombo >= 20 ? '#ff477e'
              : (this.hitCombo >= 10 ? '#ff7b2b'
                : (this.hitCombo >= 5 ? '#ffd23f' : '#7ce8ff'));
          }
          const bar = document.getElementById('combo-bar-fill');
          if (bar) bar.style.width = `${Math.max(0, Math.min(100, (this.hitComboTimer / 3.2) * 100))}%`;
        } else {
          comboHud.classList.add('hidden');
        }
      }

      // [UI-04] Boss HP Bar with delayed trail + shatterable diamond phase gems!
      const bossBar = document.getElementById('boss-hud');
      if (bossBar) {
        if (this.boss && this.boss.alive) {
          bossBar.classList.remove('hidden');
          const pct = Math.max(0, (this.boss.hp / this.boss.maxHp) * 100);
          setTxt('boss-name', this.boss.name + (this.boss.phase === 2 ? ' [붉은 일식 각성]' : ''));
          document.getElementById('boss-fill').style.width = `${pct}%`;
          const trail = document.getElementById('boss-trail');
          if (trail) trail.style.width = `${Math.max(0, (this.bossTrailHp / this.boss.maxHp) * 100)}%`;
          [25, 55, 75].forEach(th => {
            const g = document.getElementById(`boss-gem-${th}`);
            if (g) g.classList.toggle('broken', pct < th);
          });
        } else {
          bossBar.classList.add('hidden');
        }
      }
    }

    // === RENDER PIPELINE (Full Z0 -> Z11 Diablo + Combat VFX Hierarchy!) ===
    _render() {
      const ctx = this.ctx;
      ctx.save();
      ctx.clearRect(0, 0, VW, VH);

      if (this.state === 'title' || !this.stage) {
        const tbg = this.images.title_bg;
        if (tbg) {
          ctx.drawImage(tbg, 0, 0, VW, VH);
          const grad = ctx.createLinearGradient(0, 0, 0, VH);
          grad.addColorStop(0, 'rgba(8,5,12,0.55)');
          grad.addColorStop(0.5, 'rgba(8,5,12,0.18)');
          grad.addColorStop(1, 'rgba(8,5,12,0.72)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, VW, VH);
        }
        this._renderEmbers(ctx);
        ctx.restore();
        return;
      }

      // Micro camera zoom-in on Perfect Parry + directional screen shake
      if (this.vfx.zoomPulse > 0) {
        const z = 1 + (this.vfx.zoomPulse / 0.28) * 0.055;
        ctx.translate(VW / 2, VH / 2);
        ctx.scale(z, z);
        ctx.translate(-VW / 2, -VH / 2);
      }
      if (this.shakeTimer > 0) {
        const dx = (Math.random() - 0.5) * 2 * this.shakeMag + this.shakeDirX * this.shakeMag * 0.35;
        const dy = (Math.random() - 0.5) * 1.6 * this.shakeMag;
        ctx.translate(dx, dy);
      }

      // Z0~Z1: Dark Grotesque Diablo Parallax Background
      const bg = this.images[this.stage.bgKey];
      if (bg) {
        const bgW = 1920 * (VH / 540);
        const scrollX = (this.camX * 0.28) % bgW;
        ctx.drawImage(bg, -scrollX, 0, bgW, VH);
        ctx.drawImage(bg, bgW - scrollX, 0, bgW, VH);
      } else {
        ctx.fillStyle = '#0d0911';
        ctx.fillRect(0, 0, VW, VH);
      }

      // Wonder Eclipse sky tint wash
      if (this.wonderActive) {
        const pulse = 0.26 + 0.10 * Math.sin(this.time * 6);
        const wg = ctx.createRadialGradient(VW / 2, VH * 0.3, 60, VW / 2, VH / 2, VW * 0.75);
        wg.addColorStop(0, `rgba(175, 45, 255, ${pulse})`);
        wg.addColorStop(0.55, `rgba(215, 24, 92, ${pulse * 0.85})`);
        wg.addColorStop(1, `rgba(20, 12, 48, ${pulse * 0.55})`);
        ctx.fillStyle = wg;
        ctx.fillRect(0, 0, VW, VH);
      }

      // Z2~Z3: Diablo God-Rays, Stage 3 Eclipse Corona, Wonder Runes, Low Rolling Fog!
      this.vfx.renderBackgroundAtmosphere(
        ctx, this.stage.id, this.camX, this.time, this.wonderActive,
        !!(this.boss && this.boss.alive && this.boss.phase === 2)
      );
      this._renderEmbers(ctx);

      // Z4~Z9: WORLD LAYER
      const camY = 48;
      ctx.save();
      ctx.translate(-Math.round(this.camX), -camY);

      // Ornate PIL Gothic Braziers (strict 3-tile solid ground + clearance box!)
      this.vfx.renderWorldBraziers(
        ctx, this.camX, this.stage, this.grid,
        this.doors, this.shrines, this.chests, this.coins,
        this.images.prop_brazier, this.time
      );

      // Stage 2 Undulating Molten Lava inside Pits!
      this.vfx.renderStage2PitLava(ctx, this.camX, this.stage, this.grid, this.time);

      this._renderTiles(ctx);
      this._renderPropsAndGoal(ctx);
      this._renderCollectibles(ctx);
      this._renderEnemies(ctx);
      if (this.boss && this.boss.alive) this._renderBoss(ctx);
      this._renderPlayer(ctx);
      this._renderProjectiles(ctx);
      this._renderParticles(ctx);

      // L3/L4/L6: High-Impact Combat Slashes, Starbursts, Guard/Parry Bursts, Thunder Bolts, Damage Popups!
      this.vfx.renderWorldCombatVFX(ctx, this.time);

      ctx.restore();

      // Z10: Clean Smooth Top Vignette + Edge Vignette + Berserk/Hurt/Parry Screen FX!
      this.vfx.renderForegroundAndScreenFX(
        ctx, this.stage.id, this.camX, this.time,
        this.player && this.player.hp <= 2,
        this.wonderActive && this.stage.wonderType === 'berserk_giant'
      );

      // Story / Wonder Banner
      if (this.bannerTimer > 0) {
        const a = Math.min(1, this.bannerTimer * 1.4);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = 'rgba(12, 8, 18, 0.88)';
        ctx.strokeStyle = this.wonderActive ? '#6ce5ff' : '#e6b84c';
        ctx.lineWidth = 3;
        const bw = 760, bh = 86, bx = (VW - bw) / 2, by = 82;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 14);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = this.wonderActive ? '#8cf4ff' : '#ffd95a';
        ctx.font = 'bold 24px "Malgun Gothic", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(this.bannerText, VW / 2, by + 35);
        ctx.fillStyle = '#f3edf7';
        ctx.font = '17px "Malgun Gothic", sans-serif';
        ctx.fillText(this.bannerSub, VW / 2, by + 65);
        ctx.restore();
      }

      ctx.restore();
    }

    _renderEmbers(ctx) {
      for (const em of this.embers) {
        ctx.fillStyle = em.hue;
        ctx.globalAlpha = em.alpha;
        ctx.beginPath();
        ctx.arc(em.x, em.y, em.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    _renderTiles(ctx) {
      const startX = Math.max(0, Math.floor(this.camX / TILE_SIZE) - 1);
      const endX = Math.min(this.stage.width - 1, Math.ceil((this.camX + VW) / TILE_SIZE) + 1);
      for (let ty = 0; ty < this.stage.height; ty++) {
        for (let tx = startX; tx <= endX; tx++) {
          const t = this.grid[ty][tx];
          if (t === 0) continue;
          const x = tx * TILE_SIZE;
          let y = ty * TILE_SIZE;
          const bump = this.blockBumps.find(b => b.tx === tx && b.ty === ty);
          if (bump) y -= Math.sin((bump.timer / 0.18) * Math.PI) * 14;

          if (t === 1) ctx.drawImage(this.images.tile_ground_top, x, y, TILE_SIZE, TILE_SIZE);
          else if (t === 2) ctx.drawImage(this.images.tile_ground_fill, x, y, TILE_SIZE, TILE_SIZE);
          else if (t === 3) ctx.drawImage(this.images.tile_brick, x, y, TILE_SIZE, TILE_SIZE);
          else if (t === 4 || t === 5) {
            ctx.drawImage(this.images.tile_question, x, y, TILE_SIZE, TILE_SIZE);
            const gAlpha = 0.14 + 0.12 * Math.sin(this.time * 5 + tx);
            ctx.fillStyle = `rgba(255, 220, 90, ${gAlpha})`;
            ctx.fillRect(x + 4, y + 4, TILE_SIZE - 8, TILE_SIZE - 8);
          } else if (t === 8) ctx.drawImage(this.images.tile_used_block, x, y, TILE_SIZE, TILE_SIZE);
          else if (t === 6) ctx.drawImage(this.images.tile_platform, x, y, TILE_SIZE, 34);
          else if (t === 7) ctx.drawImage(this.images.tile_spike, x, y + 32, TILE_SIZE, 32);
        }
      }
    }

    _renderPropsAndGoal(ctx) {
      for (const d of this.doors) {
        const img = this.images.prop_shop_door;
        if (img) ctx.drawImage(img, d.x - 54, d.y - 116, 108, 118);
        const isNear = this.nearbyDoor === d;
        ctx.fillStyle = isNear ? 'rgba(255, 206, 74, 0.95)' : 'rgba(18, 14, 24, 0.88)';
        ctx.strokeStyle = isNear ? '#ffffff' : '#f2b84b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(d.x - 66, d.y - 150, 132, 28, 8);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = isNear ? '#160d18' : '#ffe08a';
        ctx.font = 'bold 14px "Malgun Gothic", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(isNear ? `▲ 입장: ${d.label}` : d.label, d.x, d.y - 131);
      }

      for (const s of this.shrines) {
        ctx.save();
        if (s.used) ctx.globalAlpha = 0.45;
        const img = this.images.prop_shrine;
        if (img) ctx.drawImage(img, s.x - 42, s.y - 114, 84, 114);
        if (!s.used) {
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = s.type === 'frenzy' ? 'rgba(85,235,255,0.28)' : 'rgba(255,100,130,0.28)';
          ctx.beginPath();
          ctx.arc(s.x, s.y - 84, 28 + Math.sin(this.time * 6) * 5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      for (const c of this.chests) {
        this.vfx.renderContactShadow(ctx, c.x, c.y, c.y, 56);
        ctx.save();
        if (c.opened) ctx.globalAlpha = 0.35;
        const img = this.images.item_chest;
        if (img) ctx.drawImage(img, c.x - 32, c.y - 56, 64, 58);
        ctx.restore();
      }

      if (!this.stage.hasBoss) {
        const gx = this.stage.goalX;
        const gy = 10 * TILE_SIZE;
        ctx.fillStyle = '#d7e3f0';
        ctx.fillRect(gx - 5, gy - 320, 10, 320);
        ctx.fillStyle = '#ffd95a';
        ctx.beginPath();
        ctx.arc(gx, gy - 326, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e63946';
        ctx.beginPath();
        ctx.moveTo(gx + 5, gy - 310);
        ctx.lineTo(gx + 96, gy - 282 + Math.sin(this.time * 5) * 6);
        ctx.lineTo(gx + 5, gy - 252);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fff5cc';
        ctx.font = 'bold 14px "Malgun Gothic", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('GOAL', gx + 36, gy - 277);
      }
    }

    _renderCollectibles(ctx) {
      const coinImg = this.images.item_coin;
      for (const c of this.coins) {
        if (c.taken) continue;
        const bob = Math.sin(this.time * 5 + c.bobOffset) * 5;
        if (coinImg) ctx.drawImage(coinImg, c.x - 4, c.y + bob - 4, 44, 44);
      }
      for (const d of this.drops) {
        const img = d.kind === 'potion' ? this.images.item_potion : this.images.item_coin;
        if (img) ctx.drawImage(img, d.x - 4, d.y - 4, d.w + 8, d.h + 8);
      }
      if (this.wonderFlower && !this.wonderFlower.taken) {
        const wf = this.wonderFlower;
        const bob = Math.sin(this.time * 4) * 8;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(wf.x + 29, wf.y + 29 + bob, 6, wf.x + 29, wf.y + 29 + bob, 60);
        g.addColorStop(0, 'rgba(130, 245, 255, 0.78)');
        g.addColorStop(0.5, 'rgba(180, 90, 255, 0.42)');
        g.addColorStop(1, 'rgba(180, 90, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(wf.x + 29, wf.y + 29 + bob, 60, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
        ctx.drawImage(this.images.item_wonder_flower, wf.x - 10, wf.y - 10 + bob, 78, 78);
        ctx.restore();
      }
      if (this.wonderSeed && !this.wonderSeed.taken) {
        const ws = this.wonderSeed;
        const bob = Math.sin(this.time * 5.5) * 7;
        ctx.save();
        ctx.translate(ws.x + 26, ws.y + 26 + bob);
        ctx.fillStyle = 'rgba(255, 224, 92, 0.35)';
        ctx.beginPath();
        ctx.arc(0, 0, 36 + Math.sin(this.time * 8) * 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffe566';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const r = i % 2 === 0 ? 22 : 10;
          const a = (i * Math.PI) / 4 + this.time * 2;
          if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    }

    _renderEnemies(ctx) {
      for (const e of this.enemies) {
        if (!e.alive) continue;
        if (e.x + e.w < this.camX - 100 || e.x > this.camX + VW + 100) continue;
        const img = this.images['enemy_' + e.type];
        if (!img) continue;

        // Ground contact shadow
        const floorY = this._findFloorYBelow(e.x + e.w / 2, e.y + e.h);
        this.vfx.renderContactShadow(ctx, e.x + e.w / 2, e.y + e.h, floorY, e.w * 1.15);

        ctx.save();
        const jitterX = (e.hurtTimer > 0 || e.stunTimer > 0) ? (Math.sin(this.time * 75) * (e.hurtTimer > 0 ? 4 : 2.5)) : 0;
        const cx = e.x + e.w / 2 + jitterX;
        const by = e.y + e.h;
        ctx.translate(cx, by);
        // [VFX-02] Stunned recoil tilt back 14° when parried!
        if (e.stunTimer > 0) ctx.rotate((e.facing > 0 ? -1 : 1) * 0.24);
        const flip = e.facing > 0 ? -1 : 1;
        const bob = e.flying ? 0 : Math.abs(Math.sin(e.animTime)) * 4;
        ctx.scale(flip, 1);

        const drawW = e.w * 1.65;
        const drawH = e.h * 1.48;

        // [CHAR-02] Subtle Moonlight/Lavender Rim-Light Behind Dark Enemies (makes Purple Gargoyle pop 100%!)
        if (e.type === 'gargoyle' || e.type === 'brute') {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const rimCol = e.type === 'gargoyle' ? 'rgba(216, 180, 254, 0.34)' : 'rgba(251, 146, 60, 0.24)';
          const rg = ctx.createRadialGradient(0, -drawH * 0.52, 8, 0, -drawH * 0.52, drawW * 0.62);
          rg.addColorStop(0, rimCol);
          rg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.arc(0, -drawH * 0.52, drawW * 0.62, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        if (e.hurtTimer > 0) ctx.filter = 'brightness(3.2)';
        ctx.drawImage(img, -drawW / 2, -drawH - bob + 4, drawW, drawH);

        // [CHAR-02] Glowing Eyes Highlight on Gargoyle so it reads instantaneously in dark catacombs!
        if (e.type === 'gargoyle') {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.arc(-16, -drawH * 0.56 - bob, 3.2, 0, Math.PI * 2);
          ctx.arc(-6, -drawH * 0.55 - bob, 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();

        // 3-Beat Attack Telegraph
        if (e.telegraphTimer > 0) {
          const prog = 1 - e.telegraphTimer / e.telegraphDuration;
          this.vfx.renderTelegraph(ctx, e.x + e.w / 2, e.y + 18, e.x + e.w / 2 + e.facing * 26, e.y + 28, prog, false);
        }

        // [VFX-02] Crisp Stun Halo (Cyan Orbit Ring + 3 Bold 4-Point Gold Stars + STUN Badge!)
        if (e.stunTimer > 0) {
          ctx.save();
          const hx = e.x + e.w / 2;
          const hy = e.y - 16;
          ctx.strokeStyle = 'rgba(71, 232, 255, 0.68)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(hx, hy, 24, 7, 0, 0, Math.PI * 2);
          ctx.stroke();
          for (let i = 0; i < 3; i++) {
            const a = this.time * 7 + (i * Math.PI * 2) / 3;
            const sx = hx + Math.cos(a) * 24;
            const sy = hy + Math.sin(a) * 7;
            ctx.fillStyle = '#ffd84d';
            ctx.strokeStyle = '#2a1405';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(sx, sy - 6); ctx.lineTo(sx + 2.5, sy - 2.5); ctx.lineTo(sx + 6, sy);
            ctx.lineTo(sx + 2.5, sy + 2.5); ctx.lineTo(sx, sy + 6); ctx.lineTo(sx - 2.5, sy + 2.5);
            ctx.lineTo(sx - 6, sy); ctx.lineTo(sx - 2.5, sy - 2.5); ctx.closePath();
            ctx.fill(); ctx.stroke();
          }
          // Mini STUN tag
          ctx.fillStyle = 'rgba(20, 12, 28, 0.88)';
          ctx.strokeStyle = '#ffd84d';
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.roundRect(hx - 10, hy - 26, 44, 15, 5); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffe885';
          ctx.font = '900 10px "Malgun Gothic", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('STUN!', hx + 12, hy - 15);
          ctx.restore();
        }

        if (e.hp < e.maxHp) {
          ctx.fillStyle = 'rgba(0,0,0,0.78)';
          ctx.fillRect(e.x, e.y - 12, e.w, 6);
          ctx.fillStyle = '#ff4d5a';
          ctx.fillRect(e.x + 1, e.y - 11, (e.w - 2) * (e.hp / e.maxHp), 4);
        }
      }
    }

    _renderBoss(ctx) {
      const b = this.boss;
      const img = this.images.boss_malakor;
      const floorY = 10 * TILE_SIZE;
      this.vfx.renderContactShadow(ctx, b.x + b.w / 2, b.y + b.h, floorY, b.w * 1.25);

      // Boss ground danger fissure warning during Leap/Special telegraph!
      if (b.telegraphTimer > 0) {
        const prog = 1 - b.telegraphTimer / b.telegraphDuration;
        ctx.save();
        ctx.fillStyle = `rgba(239, 68, 68, ${0.22 + prog * 0.45})`;
        ctx.fillRect(this.stage.bossArenaMinX, floorY - 6, VW, 8);
        ctx.restore();
      }

      ctx.save();
      const jitterX = b.hurtTimer > 0 ? Math.sin(this.time * 85) * 5 : 0;
      const cx = b.x + b.w / 2 + jitterX;
      const by = b.y + b.h;
      ctx.translate(cx, by);
      if (b.phase === 2) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(0, -108, 22, 0, -108, 168);
        g.addColorStop(0, 'rgba(255, 65, 35, 0.52)');
        g.addColorStop(1, 'rgba(255, 20, 40, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, -108, 168, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      const breath = 1 + Math.sin(b.animTime) * 0.03;
      ctx.scale((b.facing > 0 ? -1 : 1) * breath, 2 - breath);
      if (b.hurtTimer > 0) ctx.filter = 'brightness(2.8)';
      if (img) ctx.drawImage(img, -125, -238, 250, 246);
      ctx.restore();

      // Boss 3-Beat Telegraph (Crimson Eye Glint + Contracting Demon Rune Circle + Gold Parry Window!)
      if (b.telegraphTimer > 0) {
        const prog = 1 - b.telegraphTimer / b.telegraphDuration;
        this.vfx.renderTelegraph(
          ctx,
          b.x + b.w / 2 + b.facing * 26, b.y + 52,
          b.x + b.w / 2 + b.facing * 88, b.y + 92,
          prog, true
        );
      }
    }

    _renderPlayer(ctx) {
      const p = this.player;
      const isGiant = this.wonderActive && this.stage.wonderType === 'berserk_giant';
      const floorY = this._findFloorYBelow(p.x + p.w / 2, p.y + p.h);

      // Dynamic Contact Shadow
      this.vfx.renderContactShadow(ctx, p.x + p.w / 2, p.y + p.h, floorY, p.w * (isGiant ? 1.8 : 1.25));

      // Behind-Hero Overlays (Afterimages, Double-Jump Wings, T2/T3 Flowing Cape Trail)
      this.vfx.renderHeroBehind(ctx, p, this.images, this.rpg.swordTier, this.rpg.armorTier, isGiant, this.time);

      ctx.save();
      if (p.invuln > 0 && Math.floor(this.time * 18) % 2 === 0) ctx.globalAlpha = 0.55;

      const cx = p.x + p.w / 2;
      const by = p.y + p.h;
      ctx.translate(cx, by);

      if (isGiant || this.frenzyTimer > 0 || p.parryBuffTimer > 0) {
        const rad = isGiant ? 92 : 60;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(0, -45, 10, 0, -45, rad);
        const auraCol = isGiant ? 'rgba(210, 95, 255, 0.65)'
          : (p.parryBuffTimer > 0 ? 'rgba(255, 214, 72, 0.58)' : 'rgba(90, 240, 255, 0.52)');
        g.addColorStop(0, auraCol);
        g.addColorStop(1, 'rgba(150, 40, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, -45, rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      let key = 'nopang_idle';
      if (p.slashTimer > 0) key = 'nopang_slash';
      else if (!p.onGround) key = 'nopang_jump';
      else if (Math.abs(p.vx) > 25) key = (Math.floor(p.animTime) % 2 === 0) ? 'nopang_run1' : 'nopang_run2';

      const img = this.images[key];
      const giantScale = isGiant ? 1.55 : 1.0;
      const runBob = (p.onGround && Math.abs(p.vx) > 25) ? Math.abs(Math.sin(p.animTime * 1.4)) * 5 : 0;
      // 3-Hit Whirlwind spin visual flip!
      const spinFlip = (p.comboStep === 3 && p.slashTimer > 0) ? (Math.floor(this.time * 28) % 2 === 0 ? 1 : -1) : 1;
      ctx.scale(p.facing * spinFlip * p.scaleX * giantScale, p.scaleY * giantScale);

      if (img) ctx.drawImage(img, -58, -104 - runBob, 116, 108);
      ctx.restore();

      // Front-Hero Overlays (T2/T3 Sword & Shield Rune Gleams + Hexagonal Rune Shield Dome!)
      this.vfx.renderHeroFrontOverlays(
        ctx, p, this.rpg.swordTier, this.rpg.shieldTier,
        p.isGuarding, p.justGuardTimer > 0, p.guardExpand, this.time
      );
    }

    _renderProjectiles(ctx) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const pr of this.projectiles) {
        if (pr.kind === 'sword_wave') {
          const pal = this.vfx.getTierPalette(pr.tier || this.rpg.swordTier, false);
          const dir = pr.vx >= 0 ? 1 : -1;
          const cx = pr.x + pr.w / 2, cy = pr.y + pr.h / 2;
          ctx.strokeStyle = pal.glow; ctx.lineWidth = 14;
          ctx.beginPath();
          ctx.arc(cx, cy, 28, dir > 0 ? -1.15 : Math.PI - 1.15, dir > 0 ? 1.15 : Math.PI + 1.15);
          ctx.stroke();
          ctx.strokeStyle = pal.mid; ctx.lineWidth = 7;
          ctx.stroke();
          ctx.strokeStyle = pal.core; ctx.lineWidth = 3;
          ctx.stroke();
        } else if (pr.kind === 'fireball') {
          // 8-node wavy hellfire ribbon tail + 3-layer core!
          if (pr.trail && pr.trail.length > 1) {
            for (let i = 0; i < pr.trail.length - 1; i++) {
              const a = 1 - i / pr.trail.length;
              ctx.strokeStyle = `rgba(255, 112, 24, ${a * 0.7})`;
              ctx.lineWidth = Math.max(2, 18 * a);
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(pr.trail[i].x, pr.trail[i].y);
              ctx.lineTo(pr.trail[i + 1].x, pr.trail[i + 1].y);
              ctx.stroke();
            }
          }
          const cx = pr.x + pr.w / 2, cy = pr.y + pr.h / 2;
          const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 22);
          g.addColorStop(0, '#fff9db');
          g.addColorStop(0.42, '#ff8c1a');
          g.addColorStop(0.75, '#c41212');
          g.addColorStop(1, 'rgba(196,18,18,0)');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(cx, cy, 22, 0, Math.PI * 2); ctx.fill();
        } else {
          // [VFX-03] Serrated Demonic Fireball (replaces blurry red dots!)
          const cx = pr.x + pr.w / 2, cy = pr.y + pr.h / 2;
          this.vfx.renderSerratedFireball(ctx, cx, cy, pr.vx, pr.vy, pr.w * 0.56, pr.fromPlayer, this.time);
        }
      }
      ctx.restore();
    }

    _renderParticles(ctx) {
      for (const pt of this.particles) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('game-canvas');
    window.game = new SuperNopangGame(canvas);
  });
})();
