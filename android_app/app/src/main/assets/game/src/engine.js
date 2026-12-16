// Super Nopang: Eclipse Wonderland — Core 2D Action Platformer RPG Engine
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
    prop_shrine: 'assets/images/prop_shrine.png'
  };

  function aabb(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  class SuperNopangGame {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.audio = new window.NopangAudio();
      this.images = {};
      this.ready = false;

      // Game State: 'title' | 'playing' | 'shop' | 'paused' | 'stage_clear' | 'victory' | 'gameover'
      this.state = 'title';
      this.stageIdx = 0;
      this.stage = null;
      this.grid = [];
      this.camX = 0;
      this.shakeTimer = 0;
      this.shakeMag = 0;
      this.hitStop = 0;
      this.time = 0;
      this.stageTimeLeft = 240;

      // Persistent RPG Progression across stages
      this.rpg = {
        gold: 35,
        score: 0,
        swordTier: 1,
        shieldTier: 1,
        armorTier: 1,
        bootsTier: 1,
        magicCount: 4,
        magicType: 'fireball', // 'fireball' | 'thunder'
        wonderSeeds: [false, false, false]
      };

      // Player entity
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
      this.popups = [];
      this.blockBumps = [];

      // Wonder Event State
      this.wonderFlower = null;
      this.wonderSeed = null;
      this.wonderActive = false;
      this.wonderTimer = 0;
      this.wonderSpawnAccum = 0;
      this.frenzyTimer = 0;

      // Story banner
      this.bannerText = '';
      this.bannerSub = '';
      this.bannerTimer = 0;
      this.nearbyDoor = null;

      // Input
      this.keys = { left: false, right: false, jump: false, slash: false, magic: false, up: false };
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
      if (mode === 'stage1') {
        this.startNewGame(0);
        this.player.x = 12 * TILE_SIZE;
        this.camX = Math.max(0, this.player.x - VW * 0.36);
        this.bannerTimer = 0;
        this._syncHud();
      } else if (mode === 'shop') {
        this.startNewGame(0);
        this.rpg.gold = 120;
        this.player.x = this.doors[0].x;
        this.camX = Math.max(0, this.player.x - VW * 0.36);
        this.bannerTimer = 0;
        this.openShop(this.doors[0]);
      } else if (mode === 'wonder') {
        this.startNewGame(0);
        this.player.x = this.wonderFlower.x;
        this.player.y = this.wonderFlower.y;
        this.wonderFlower.taken = true;
        this.wonderActive = true;
        this.wonderTimer = 22;
        this.camX = Math.max(0, this.player.x - VW * 0.36);
        this._showBanner(`✨ ${this.stage.wonderTitle}`, this.stage.wonderDesc, 4.0);
        this._syncHud();
      } else if (mode === 'boss') {
        this.startNewGame(2);
        this.player.x = this.stage.bossTriggerX + 70;
        this.player.y = 10 * TILE_SIZE - this.player.h;
        this._spawnBoss();
        this.camX = this.stage.bossArenaMinX;
        this.bannerTimer = 0;
        this._syncHud();
      }
    }

    _initEmbers() {
      this.embers = [];
      for (let i = 0; i < 42; i++) {
        this.embers.push({
          x: Math.random() * VW,
          y: Math.random() * VH,
          r: 1.5 + Math.random() * 2.8,
          vx: -18 - Math.random() * 26,
          vy: -14 - Math.random() * 34,
          alpha: 0.35 + Math.random() * 0.55,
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

      // Touch controls binding (supports full multi-touch!)
      const bindBtn = (id, keyName) => {
        const el = document.getElementById(id);
        if (!el) return;
        const down = (e) => {
          e.preventDefault();
          this.audio.unlock();
          this.keys[keyName] = true;
          el.classList.add('active');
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
      this.popups = [];
      this.blockBumps = [];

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
        slashTimer: 0,
        slashCooldown: 0,
        slashHitSet: new Set(),
        animTime: 0,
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
      this._showBanner(`${src.code} — ${src.name}`, src.introQuote, 4.2);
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
        shootTimer: 1.4 + Math.random() * 1.2,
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
        aiTimer: 1.5,
        hurtTimer: 0,
        alive: true,
        animTime: 0
      };
      this.audio.play('boss_roar', 0.85);
      this.audio.startBgm('boss');
      this._shake(0.6, 12);
      this._showBanner('⚔ FINAL BOSS — 사도 군주 말라코르', '말라코르: "작은 낙인의 기사여... 붉은 일식의 재가 되어라!"', 3.8);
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

    _shake(dur, mag) {
      this.shakeTimer = Math.max(this.shakeTimer, dur);
      this.shakeMag = Math.max(this.shakeMag, mag);
    }

    _addPopup(x, y, text, color = '#ffd95a') {
      this.popups.push({ x, y, text, color, life: 1.0, maxLife: 1.0 });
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

    // === SHOP & TAVERN SYSTEM (Wonder Boy in Monster Land) ===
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
        arcane: '지하 비술사: "디아블로월드의 사도들은 마법과 성스러운 방패에 약하다네..."'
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
      // Consumables available at all shops / taverns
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
          this.openShop(door); // refresh list immediately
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

    // === MAIN UPDATE LOOP ===
    _loop(now) {
      if (!this._lastTime) this._lastTime = now;
      const dt = Math.min(0.033, Math.max(0.001, (now - this._lastTime) / 1000));
      this._lastTime = now;
      this.time += dt;

      if (this.state === 'playing') {
        if (this.hitStop > 0) {
          this.hitStop -= dt;
        } else {
          this._update(dt);
        }
      }
      this._render();
      this.prevKeys = { ...this.keys };
      requestAnimationFrame((t) => this._loop(t));
    }

    _justPressed(k) { return this.keys[k] && !this.prevKeys[k]; }

    _update(dt) {
      // Timers
      if (this.shakeTimer > 0) this.shakeTimer -= dt;
      if (this.bannerTimer > 0) this.bannerTimer -= dt;
      if (this.frenzyTimer > 0) this.frenzyTimer -= dt;
      this.stageTimeLeft -= dt;
      if (this.stageTimeLeft <= 0) {
        this._triggerGameOver('시간 초과! 붉은 일식이 대륙을 완전히 삼켰습니다.');
        return;
      }

      // Embers drift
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
      this._updateParticlesAndPopups(dt);

      // Camera smooth follow
      const targetCam = this.bossActive
        ? this.stage.bossArenaMinX
        : Math.max(0, Math.min(this.stage.width * TILE_SIZE - VW, this.player.x - VW * 0.36));
      this.camX += (targetCam - this.camX) * Math.min(1, dt * 8);

      // Stage Goal check (Stages 1 & 2)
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

      // Smooth spring back squash-stretch
      p.scaleX += (1 - p.scaleX) * Math.min(1, dt * 14);
      p.scaleY += (1 - p.scaleY) * Math.min(1, dt * 14);

      // Horizontal movement
      const maxSpd = boots.speed * frenzyMult * (isGiant ? 1.2 : 1.0);
      const accel = p.onGround ? 2400 : 1650;
      if (this.keys.left && !this.keys.right) {
        p.vx = Math.max(-maxSpd, p.vx - accel * dt);
        p.facing = -1;
      } else if (this.keys.right && !this.keys.left) {
        p.vx = Math.min(maxSpd, p.vx + accel * dt);
        p.facing = 1;
      } else {
        const fric = p.onGround ? 2200 : 600;
        if (Math.abs(p.vx) <= fric * dt) p.vx = 0;
        else p.vx -= Math.sign(p.vx) * fric * dt;
      }

      // Coyote time & jump buffer (Super Mario Wonder tight feel!)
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
          p.coyote = 0;
          p.jumpBuffer = 0;
          p.scaleX = 0.84; p.scaleY = 1.18;
          this.audio.play('jump', 0.55);
          this._spawnParticles(p.x + p.w / 2, p.y + p.h, '#9ce8ff', 6, 120);
        } else if (p.airJumpsLeft > 0) {
          p.vy = -boots.jump * 0.92;
          p.airJumpsLeft--;
          p.jumpBuffer = 0;
          p.scaleX = 0.82; p.scaleY = 1.2;
          this.audio.play('jump', 0.65);
          this._spawnParticles(p.x + p.w / 2, p.y + p.h, '#ffd95a', 10, 170);
        }
      }
      // Variable jump height (release early -> shorter hop)
      if (!this.keys.jump && p.vy < -240) {
        p.vy *= 0.88;
      }

      // Gravity
      const grav = isLowGrav ? 980 : 1780;
      p.vy = Math.min(920, p.vy + grav * dt);

      // Sword Slash (Wonder Boy / Berserk)
      if (this._justPressed('slash') && p.slashCooldown <= 0) {
        p.slashTimer = 0.22;
        p.slashCooldown = this.frenzyTimer > 0 ? 0.22 : 0.30;
        p.slashHitSet = new Set();
        this.audio.play('slash', 0.65);
        // Tier 3 Dragonslayer fires a cyan crescent sword wave!
        if (sword.wave || isGiant) {
          this.projectiles.push({
            fromPlayer: true,
            kind: 'sword_wave',
            x: p.facing > 0 ? p.x + p.w : p.x - 42,
            y: p.y + 8,
            w: 42, h: 56,
            vx: p.facing * 620, vy: 0,
            dmg: sword.atk,
            pierce: true,
            life: 0.55
          });
        }
      }

      // Magic Cast (Fireball / Thunder)
      if (this._justPressed('magic') && this.rpg.magicCount > 0) {
        this.rpg.magicCount--;
        this.audio.play('fireball', 0.7);
        if (this.rpg.magicType === 'thunder') {
          this._shake(0.25, 8);
          // Strikes all enemies in front within 420px!
          const strikeBox = {
            x: p.facing > 0 ? p.x : p.x - 420,
            y: p.y - 180, w: 460, h: 360
          };
          this.projectiles.push({
            fromPlayer: true, kind: 'thunder_fx',
            x: p.x + p.facing * 180, y: p.y - 180, w: 70, h: 300,
            vx: 0, vy: 0, dmg: 0, life: 0.28
          });
          for (const e of this.enemies) {
            if (e.alive && aabb(strikeBox, e)) this._damageEnemy(e, 4, p.facing * 200);
          }
          if (this.boss && this.boss.alive && aabb(strikeBox, this.boss)) {
            this._damageBoss(5);
          }
        } else {
          this.projectiles.push({
            fromPlayer: true,
            kind: 'fireball',
            x: p.facing > 0 ? p.x + p.w : p.x - 28,
            y: p.y + 18,
            w: 30, h: 30,
            vx: p.facing * 560, vy: -80,
            dmg: 3,
            bounces: 3,
            life: 2.2
          });
        }
      }

      // Move X & resolve tile collision
      p.x += p.vx * dt;
      const minX = this.bossActive ? this.stage.bossArenaMinX + 8 : 8;
      const maxX = this.bossActive ? Math.min(this.stage.bossArenaMaxX, this.stage.bossArenaMinX + VW) - p.w - 8 : this.stage.width * TILE_SIZE - p.w - 8;
      p.x = Math.max(minX, Math.min(maxX, p.x));
      this._resolvePlayerX(isGiant);

      // Move Y & resolve tile collision
      const prevBottom = p.y + p.h;
      const wasGround = p.onGround;
      p.y += p.vy * dt;
      p.onGround = false;
      this._resolvePlayerY(prevBottom, isGiant);
      if (!wasGround && p.onGround) {
        p.scaleX = 1.16; p.scaleY = 0.85;
      }

      // Pitfall check
      if (p.y > this.stage.height * TILE_SIZE + 90) {
        this._hurtPlayer(2, true);
        if (this.state === 'playing') {
          // Respawn safely on last solid ground behind player
          p.y = 4 * TILE_SIZE;
          p.x = Math.max(2 * TILE_SIZE, p.x - 3 * TILE_SIZE);
          p.vx = 0; p.vy = 0;
        }
      }

      // Active sword slash hitbox check
      if (p.slashTimer > 0) {
        const reach = sword.range * (isGiant ? 1.55 : 1.0);
        const sbox = {
          x: p.facing > 0 ? p.x + p.w * 0.4 : p.x + p.w * 0.6 - reach,
          y: p.y - (isGiant ? 28 : 8),
          w: reach,
          h: p.h + (isGiant ? 34 : 16)
        };
        for (const e of this.enemies) {
          if (e.alive && !p.slashHitSet.has(e.id) && aabb(sbox, e)) {
            p.slashHitSet.add(e.id);
            this._damageEnemy(e, sword.atk + (isGiant ? 3 : 0), p.facing * 260);
          }
        }
        if (this.boss && this.boss.alive && !p.slashHitSet.has('boss') && aabb(sbox, this.boss)) {
          p.slashHitSet.add('boss');
          this._damageBoss(sword.atk + (this.frenzyTimer > 0 ? 1 : 0));
        }
        // Giant Berserk or Dragonslayer can smash nearby bricks in front!
        if (isGiant) {
          const tx = Math.floor((p.facing > 0 ? sbox.x + sbox.w : sbox.x) / TILE_SIZE);
          for (let ty = Math.floor(sbox.y / TILE_SIZE); ty <= Math.floor((sbox.y + sbox.h) / TILE_SIZE); ty++) {
            if (this._tileAt(tx, ty) === 3) {
              this.grid[ty][tx] = 0;
              this.audio.play('block', 0.7);
              this._spawnParticles(tx * TILE_SIZE + 32, ty * TILE_SIZE + 32, '#d89b72', 14, 280);
            }
          }
        }
      }

      // Check doors (Wonder Boy shop entry!)
      this.nearbyDoor = null;
      for (const d of this.doors) {
        const dbox = { x: d.x - d.w / 2, y: d.y - d.h, w: d.w, h: d.h };
        if (aabb(p, dbox)) {
          this.nearbyDoor = d;
          if (this._justPressed('up')) {
            this.openShop(d);
            return;
          }
        }
      }

      // Check shrines (Diablo II)
      for (const s of this.shrines) {
        if (s.used) continue;
        const sbox = { x: s.x - s.w / 2, y: s.y - s.h, w: s.w, h: s.h };
        if (aabb(p, sbox)) {
          s.used = true;
          this.audio.play('wonder', 0.65);
          this._spawnParticles(s.x, s.y - 60, '#55e8ff', 24, 260);
          if (s.type === 'frenzy') {
            this.frenzyTimer = 14.0;
            this._addPopup(s.x, s.y - 90, '⚡ 광란의 성소! (공속/이속 UP)', '#55f2ff');
          } else {
            p.hp = p.maxHp;
            this._addPopup(s.x, s.y - 90, '❤️ 치유의 성소! 체력 완전 회복', '#ff6d88');
          }
        }
      }

      // Check treasure chests
      for (const c of this.chests) {
        if (c.opened) continue;
        const cbox = { x: c.x - c.w / 2, y: c.y - c.h, w: c.w, h: c.h };
        if (aabb(p, cbox)) {
          c.opened = true;
          this.audio.play('buy', 0.75);
          this._spawnCoinBurst(c.x, c.y - 26, c.gold);
          this._addPopup(c.x, c.y - 52, `보물상자! +${c.gold}G`, '#ffd95a');
          this._spawnParticles(c.x, c.y - 20, '#ffd95a', 20, 240);
        }
      }

      // Check spikes hazard
      const txL = Math.floor((p.x + 8) / TILE_SIZE);
      const txR = Math.floor((p.x + p.w - 8) / TILE_SIZE);
      const tyB = Math.floor((p.y + p.h - 6) / TILE_SIZE);
      if (!isGiant && (this._tileAt(txL, tyB) === 7 || this._tileAt(txR, tyB) === 7)) {
        this._hurtPlayer(1);
        p.vy = -420;
      }

      p.animTime += dt * (Math.abs(p.vx) > 20 ? 9 : 3);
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
              this._spawnParticles(tx * TILE_SIZE + 32, ty * TILE_SIZE + 32, '#e2a47c', 16, 260);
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
              this._spawnParticles(tx * TILE_SIZE + 32, ty * TILE_SIZE + 32, '#e2a47c', 16, 260);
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
        // Question block (Coin!)
        this.grid[ty][tx] = 8; // used
        this.blockBumps.push({ tx, ty, timer: 0.18 });
        this.rpg.gold += 15;
        this.rpg.score += 150;
        this.audio.play('coin', 0.7);
        this._addPopup(cx, cy - 10, '+15G', '#ffd95a');
        this._spawnParticles(cx, cy, '#ffd95a', 12, 180);
      } else if (t === 5) {
        // Question block (Health Potion!)
        this.grid[ty][tx] = 8;
        this.blockBumps.push({ tx, ty, timer: 0.18 });
        this.audio.play('block', 0.7);
        this._spawnPotionDrop(cx - 18, cy - 36);
        this._addPopup(cx, cy - 12, '회복 포션 등장!', '#ff7696');
      } else if (t === 3) {
        if (this.rpg.swordTier >= 2 || isGiant) {
          this.grid[ty][tx] = 0;
          this.audio.play('block', 0.75);
          this._spawnParticles(cx, cy + 32, '#d89b72', 14, 240);
          this.rpg.score += 50;
        } else {
          this.blockBumps.push({ tx, ty, timer: 0.15 });
          this.audio.play('block', 0.5);
        }
      }
    }

    // === WONDER FLOWER EVENT (Super Mario Bros. Wonder!) ===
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
        // Stage 1 & 3 rain shimmering spectral gold coins during Wonder Mode!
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

    _updateEnemies(dt) {
      const p = this.player;
      const isGiant = this.wonderActive && this.stage.wonderType === 'berserk_giant';
      for (const e of this.enemies) {
        if (!e.alive) continue;
        if (Math.abs(e.x - p.x) > VW * 1.15) continue; // wake up when near camera
        e.animTime += dt * 7;
        if (e.hurtTimer > 0) e.hurtTimer -= dt;

        if (e.flying) {
          e.x += e.vx * dt;
          e.y = e.baseY + Math.sin(e.animTime * 0.65) * 44;
          if (e.x < this.camX - 100 || Math.abs(e.x - p.x) > 480) {
            e.vx = Math.sign(p.x - e.x) * e.speed;
          }
          e.facing = e.vx >= 0 ? 1 : -1;
        } else {
          // Ground AI
          e.vy = Math.min(820, e.vy + 1650 * dt);
          e.x += e.vx * dt;
          const leadX = e.vx > 0 ? e.x + e.w + 4 : e.x - 4;
          const txAhead = Math.floor(leadX / TILE_SIZE);
          const tyMid = Math.floor((e.y + e.h * 0.5) / TILE_SIZE);
          const tyFloor = Math.floor((e.y + e.h + 6) / TILE_SIZE);
          if (this._isSolid(this._tileAt(txAhead, tyMid)) || !this._isSolid(this._tileAt(txAhead, tyFloor))) {
            e.vx = -e.vx;
          }
          e.facing = e.vx >= 0 ? 1 : -1;

          e.y += e.vy * dt;
          const tyB = Math.floor((e.y + e.h) / TILE_SIZE);
          const txC = Math.floor((e.x + e.w * 0.5) / TILE_SIZE);
          if (this._isSolid(this._tileAt(txC, tyB))) {
            e.y = tyB * TILE_SIZE - e.h;
            e.vy = 0;
          }

          // Brute throws fiery demonic projectiles (blockable by Nopang's shield!)
          if (e.shoots) {
            e.shootTimer -= dt;
            if (e.shootTimer <= 0 && Math.abs(e.x - p.x) < 520) {
              e.shootTimer = 2.4;
              const dir = Math.sign(p.x - e.x) || -1;
              e.facing = dir;
              this.projectiles.push({
                fromPlayer: false,
                kind: 'hell_orb',
                x: e.x + e.w / 2, y: e.y + 24,
                w: 24, h: 24,
                vx: dir * 320, vy: 0,
                dmg: 1, life: 2.8
              });
            }
          }
        }

        // Player collision (Stomp vs Giant Ram vs Hurt)
        if (aabb(p, e)) {
          if (isGiant) {
            this._damageEnemy(e, 99, p.facing * 420);
          } else if (e.canStomp && p.vy > 40 && (p.y + p.h - p.vy * dt) <= e.y + 28) {
            // Super Mario stomp bounce!
            p.vy = -530;
            p.scaleX = 1.22; p.scaleY = 0.78;
            this.audio.play('stomp', 0.7);
            this._damageEnemy(e, 2, 0);
          } else {
            this._hurtPlayer(1);
          }
        }
      }
    }

    _damageEnemy(e, dmg, knockX = 0) {
      if (!e.alive) return;
      e.hp -= dmg;
      e.hurtTimer = 0.16;
      e.x += knockX * 0.08;
      this.hitStop = 0.035;
      this._shake(0.1, 4);
      this._spawnParticles(e.x + e.w / 2, e.y + e.h / 2, '#ff9d47', 10, 200);
      this._addPopup(e.x + e.w / 2, e.y - 8, `-${dmg}`, '#ffffff');
      if (e.hp <= 0) {
        e.alive = false;
        this.rpg.score += e.score;
        this.audio.play('stomp', 0.65);
        this._spawnCoinBurst(e.x + e.w / 2, e.y + e.h / 2, e.gold);
        this._spawnParticles(e.x + e.w / 2, e.y + e.h / 2, '#ff4d4d', 18, 280);
      }
    }

    // === FINAL BOSS: LORD MALAKOR (Diablo II x Berserk Eclipse Apostle) ===
    _updateBoss(dt) {
      const b = this.boss;
      const p = this.player;
      b.animTime += dt * 4;
      if (b.hurtTimer > 0) b.hurtTimer -= dt;

      // Trigger Phase 2 at 55% HP
      if (b.phase === 1 && b.hp <= b.maxHp * 0.55) {
        b.phase = 2;
        this.audio.play('boss_roar', 0.9);
        this._shake(0.7, 14);
        this._spawnParticles(b.x + b.w / 2, b.y + b.h / 2, '#ff3344', 45, 380);
        this._showBanner('🔥 페이즈 2 — 붉은 일식의 분노!', '말라코르가 지옥 유성우와 번개 화염을 해방한다!', 3.0);
      }

      b.facing = p.x < b.x + b.w / 2 ? -1 : 1;
      b.aiTimer -= dt;

      // Gravity for boss leaps
      b.vy = Math.min(880, b.vy + 1500 * dt);
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      const floorY = 10 * TILE_SIZE - b.h;
      if (b.y >= floorY) {
        if (b.vy > 360) {
          // Ground slam shockwaves!
          this._shake(0.3, 10);
          this.audio.play('boss_roar', 0.55);
          for (const dir of [-1, 1]) {
            this.projectiles.push({
              fromPlayer: false, kind: 'shockwave',
              x: b.x + b.w / 2, y: 10 * TILE_SIZE - 34,
              w: 44, h: 34, vx: dir * 340, vy: 0, dmg: 1, life: 2.2
            });
          }
        }
        b.y = floorY;
        b.vy = 0;
        if (b.aiState === 'leap') b.vx = 0;
      }
      // Boss Arena right boundary strictly inside 1280px viewport
      const arenaMax = this.stage.bossArenaMinX + VW - 28;
      b.x = Math.max(this.stage.bossArenaMinX + 24, Math.min(arenaMax - b.w, b.x));

      if (b.aiTimer <= 0) {
        const roll = Math.random();
        if (roll < 0.36) {
          // Hellfire Orb Volley (Shield-blockable & Aegis-reflectable!)
          b.aiState = 'orbs';
          b.vx = 0;
          b.aiTimer = b.phase === 2 ? 1.5 : 2.1;
          this.audio.play('fireball', 0.75);
          const count = b.phase === 2 ? 4 : 3;
          for (let i = 0; i < count; i++) {
            this.projectiles.push({
              fromPlayer: false, kind: 'hell_orb',
              x: b.x + (b.facing > 0 ? b.w : 0),
              y: b.y + 52 + i * 28,
              w: 28, h: 28,
              vx: b.facing * (280 + i * 45),
              vy: (i - 1) * 40,
              dmg: 1, life: 3.4
            });
          }
        } else if (roll < 0.68) {
          // Demonic Leap Slam
          b.aiState = 'leap';
          b.vy = -660;
          b.vx = Math.sign(p.x - b.x) * 260;
          b.aiTimer = 2.0;
        } else {
          // Phase 2: Hell Meteor Rain / Phase 1: Summon Fallen Imp
          b.aiState = 'special';
          b.vx = b.facing * 120;
          b.aiTimer = 2.2;
          if (b.phase === 2) {
            this.audio.play('boss_roar', 0.65);
            for (let i = 0; i < 4; i++) {
              this.projectiles.push({
                fromPlayer: false, kind: 'meteor',
                x: this.stage.bossArenaMinX + 120 + i * 320 + Math.random() * 120,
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
      }

      if (aabb(p, { x: b.x + 22, y: b.y + 24, w: b.w - 44, h: b.h - 24 })) {
        this._hurtPlayer(1);
      }
    }

    _damageBoss(dmg) {
      const b = this.boss;
      if (!b || !b.alive) return;
      b.hp -= dmg;
      b.hurtTimer = 0.14;
      this.hitStop = 0.04;
      this._shake(0.12, 6);
      this._spawnParticles(b.x + b.w / 2, b.y + b.h / 2, '#ff6d3b', 14, 260);
      this._addPopup(b.x + b.w / 2, b.y + 10, `-${dmg}`, '#ffe066');
      if (b.hp <= 0) {
        b.alive = false;
        b.hp = 0;
        this.rpg.score += 5000;
        this.rpg.gold += 300;
        this.audio.play('victory', 0.9);
        this.audio.stopBgm();
        this._shake(0.8, 16);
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
      this.audio.play('hurt', 0.75);
      this._shake(0.22, 8);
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
          pr.vy += 1100 * dt;
          const ty = Math.floor((pr.y + pr.h) / TILE_SIZE);
          const tx = Math.floor((pr.x + pr.w / 2) / TILE_SIZE);
          if (this._isSolid(this._tileAt(tx, ty))) {
            pr.y = ty * TILE_SIZE - pr.h;
            pr.vy = -360;
            pr.bounces--;
            if (pr.bounces <= 0) pr.life = 0;
          }
        }

        if (pr.fromPlayer) {
          if (pr.dmg > 0) {
            for (const e of this.enemies) {
              if (e.alive && aabb(pr, e)) {
                this._damageEnemy(e, pr.dmg, Math.sign(pr.vx) * 200);
                if (!pr.pierce) pr.life = 0;
              }
            }
            if (this.boss && this.boss.alive && aabb(pr, this.boss)) {
              this._damageBoss(pr.dmg);
              if (!pr.pierce) pr.life = 0;
            }
          }
        } else if (aabb(pr, p)) {
          // Wonder Boy Shield Auto-Block! If facing toward the incoming projectile!
          const incomingFromFront = (pr.vx < 0 && p.facing > 0) || (pr.vx > 0 && p.facing < 0);
          if (incomingFromFront && pr.kind !== 'meteor' && Math.random() <= shield.blockChance) {
            this.audio.play('shield', 0.75);
            p.shieldFlash = 0.25;
            this._spawnParticles(p.x + p.w / 2 + p.facing * 20, p.y + 30, '#6ce5ff', 14, 200);
            if (shield.reflect) {
              pr.fromPlayer = true;
              pr.vx = -pr.vx * 1.45;
              pr.dmg = 3;
              this._addPopup(p.x, p.y - 12, '🛡️ 이지스 반사!', '#6ce5ff');
            } else {
              pr.life = 0;
              this._addPopup(p.x, p.y - 12, '🛡️ 방패 방어!', '#6ce5ff');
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
            this._addPopup(d.x, d.y - 8, `+${d.value}G`, '#ffd95a');
          } else if (d.kind === 'potion') {
            p.hp = Math.min(p.maxHp, p.hp + 3);
            this.audio.play('buy', 0.7);
            this._addPopup(d.x, d.y - 10, '❤️ 체력 +3 회복!', '#ff6d88');
          }
        }
      }
      this.drops = this.drops.filter(d => d.life > 0);
    }

    _updateParticlesAndPopups(dt) {
      for (const pt of this.particles) {
        pt.life -= dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 450 * dt;
      }
      this.particles = this.particles.filter(pt => pt.life > 0);
      for (const pp of this.popups) {
        pp.life -= dt;
        pp.y -= 42 * dt;
      }
      this.popups = this.popups.filter(pp => pp.life > 0);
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
      if (this.stageIdx + 1 < STAGES.length) {
        this.loadStage(this.stageIdx + 1);
      } else {
        this._showVictory();
      }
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

    retryStage() {
      this.loadStage(this.stageIdx);
    }

    returnToTitle() {
      this.state = 'title';
      this.audio.stopBgm();
      this._hideAllOverlays();
      document.getElementById('overlay-title').classList.remove('hidden');
    }

    _syncHud() {
      if (!this.player || !this.stage) return;
      const heartsEl = document.getElementById('hud-hearts');
      if (heartsEl) {
        let hStr = '';
        for (let i = 0; i < this.player.maxHp; i++) {
          hStr += i < this.player.hp ? '❤️' : '🖤';
        }
        heartsEl.textContent = hStr;
      }
      const setTxt = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
      setTxt('hud-gold', `${this.rpg.gold} G`);
      setTxt('hud-magic', `${this.rpg.magicType === 'thunder' ? '⚡' : '🔥'} x${this.rpg.magicCount}`);
      setTxt('hud-stage', `${this.stage.code}: ${this.stage.name}`);
      setTxt('hud-timer', `⏳ ${Math.max(0, Math.ceil(this.stageTimeLeft))}`);
      setTxt('hud-seed', this.rpg.wonderSeeds[this.stageIdx] ? '🌟 SEED' : '☆ SEED');
      setTxt('hud-gear', `⚔T${this.rpg.swordTier} 🛡T${this.rpg.shieldTier} 🧥T${this.rpg.armorTier} 👢T${this.rpg.bootsTier}`);

      // Door prompt button highlight
      const upBtn = document.getElementById('btn-up');
      if (upBtn) {
        upBtn.classList.toggle('door-ready', !!this.nearbyDoor);
      }

      // Boss HP bar
      const bossBar = document.getElementById('boss-hud');
      if (bossBar) {
        if (this.boss && this.boss.alive) {
          bossBar.classList.remove('hidden');
          document.getElementById('boss-name').textContent = this.boss.name + (this.boss.phase === 2 ? ' [붉은 일식 각성]' : '');
          document.getElementById('boss-fill').style.width = `${Math.max(0, (this.boss.hp / this.boss.maxHp) * 100)}%`;
        } else {
          bossBar.classList.add('hidden');
        }
      }
    }

    // === RENDER PIPELINE (High Figure-Ground Separation!) ===
    _render() {
      const ctx = this.ctx;
      ctx.save();
      ctx.clearRect(0, 0, VW, VH);

      // Title screen background render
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

      // Screen shake offset
      if (this.shakeTimer > 0) {
        const dx = (Math.random() - 0.5) * 2 * this.shakeMag;
        const dy = (Math.random() - 0.5) * 2 * this.shakeMag;
        ctx.translate(dx, dy);
      }

      // 1. DARK GROTESQUE DIABLO PARALLAX BACKGROUND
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

      // Wonder Eclipse psychedelic reality-warp sky wash!
      if (this.wonderActive) {
        const pulse = 0.26 + 0.12 * Math.sin(this.time * 6);
        const wg = ctx.createRadialGradient(VW / 2, VH * 0.3, 60, VW / 2, VH / 2, VW * 0.75);
        wg.addColorStop(0, `rgba(175, 45, 255, ${pulse})`);
        wg.addColorStop(0.55, `rgba(220, 24, 92, ${pulse * 0.85})`);
        wg.addColorStop(1, `rgba(20, 12, 48, ${pulse * 0.6})`);
        ctx.fillStyle = wg;
        ctx.fillRect(0, 0, VW, VH);
        // Floating swirling arcane rings in background
        ctx.strokeStyle = 'rgba(130, 245, 255, 0.25)';
        ctx.lineWidth = 3;
        for (let i = 0; i < 3; i++) {
          const r = 130 + i * 90 + Math.sin(this.time * 3 + i) * 20;
          ctx.beginPath();
          ctx.arc(VW * 0.5, VH * 0.34, r, this.time * (i % 2 ? 1 : -1), this.time * (i % 2 ? 1 : -1) + Math.PI * 1.4);
          ctx.stroke();
        }
      }

      // Drifting crimson Diablo embers behind foreground
      this._renderEmbers(ctx);

      // 2. WORLD LAYER (offset by camera)
      const camY = 48; // shifts 768 world height cleanly into 720 viewport so ground sits nicely above mobile buttons
      ctx.save();
      ctx.translate(-Math.round(this.camX), -camY);

      this._renderTiles(ctx);
      this._renderPropsAndGoal(ctx);
      this._renderCollectibles(ctx);
      this._renderEnemies(ctx);
      if (this.boss && this.boss.alive) this._renderBoss(ctx);
      this._renderPlayer(ctx);
      this._renderProjectiles(ctx);
      this._renderParticlesAndPopups(ctx);

      ctx.restore();

      // 3. STORY / WONDER EVENT BANNER
      if (this.bannerTimer > 0) {
        const a = Math.min(1, this.bannerTimer * 1.4);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = 'rgba(12, 8, 18, 0.86)';
        ctx.strokeStyle = this.wonderActive ? '#6ce5ff' : '#e6b84c';
        ctx.lineWidth = 3;
        const bw = 760, bh = 86, bx = (VW - bw) / 2, by = 82;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 14);
        ctx.fill();
        ctx.stroke();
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
            // Golden glow pulse on ? blocks so players spot them instantly!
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
      // Doors (Shop / Tavern / Arcane)
      for (const d of this.doors) {
        const img = this.images.prop_shop_door;
        if (img) ctx.drawImage(img, d.x - 54, d.y - 116, 108, 118);
        // Glowing sign badge above door
        const isNear = this.nearbyDoor === d;
        ctx.fillStyle = isNear ? 'rgba(255, 206, 74, 0.95)' : 'rgba(18, 14, 24, 0.86)';
        ctx.strokeStyle = isNear ? '#ffffff' : '#f2b84b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(d.x - 66, d.y - 150, 132, 28, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = isNear ? '#160d18' : '#ffe08a';
        ctx.font = 'bold 14px "Malgun Gothic", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(isNear ? `▲ 입장: ${d.label}` : d.label, d.x, d.y - 131);
      }

      // Shrines
      for (const s of this.shrines) {
        ctx.save();
        if (s.used) ctx.globalAlpha = 0.45;
        const img = this.images.prop_shrine;
        if (img) ctx.drawImage(img, s.x - 42, s.y - 114, 84, 114);
        if (!s.used) {
          ctx.fillStyle = s.type === 'frenzy' ? 'rgba(85,235,255,0.22)' : 'rgba(255,100,130,0.22)';
          ctx.beginPath();
          ctx.arc(s.x, s.y - 84, 28 + Math.sin(this.time * 6) * 5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Treasure Chests
      for (const c of this.chests) {
        ctx.save();
        if (c.opened) ctx.globalAlpha = 0.35;
        const img = this.images.item_chest;
        if (img) ctx.drawImage(img, c.x - 32, c.y - 56, 64, 58);
        ctx.restore();
      }

      // Purification Flagpole (Stages 1 & 2)
      if (!this.stage.hasBoss) {
        const gx = this.stage.goalX;
        const gy = 10 * TILE_SIZE;
        ctx.fillStyle = '#d7e3f0';
        ctx.fillRect(gx - 5, gy - 320, 10, 320);
        // Glowing golden orb top
        ctx.fillStyle = '#ffd95a';
        ctx.beginPath();
        ctx.arc(gx, gy - 326, 16, 0, Math.PI * 2);
        ctx.fill();
        // Banner flag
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
      // Floating Gold Coins
      const coinImg = this.images.item_coin;
      for (const c of this.coins) {
        if (c.taken) continue;
        const bob = Math.sin(this.time * 5 + c.bobOffset) * 5;
        if (coinImg) ctx.drawImage(coinImg, c.x - 4, c.y + bob - 4, 44, 44);
      }
      // Physics drops
      for (const d of this.drops) {
        const img = d.kind === 'potion' ? this.images.item_potion : this.images.item_coin;
        if (img) ctx.drawImage(img, d.x - 4, d.y - 4, d.w + 8, d.h + 8);
      }
      // Wonder Flower (glowing aura!)
      if (this.wonderFlower && !this.wonderFlower.taken) {
        const wf = this.wonderFlower;
        const bob = Math.sin(this.time * 4) * 8;
        ctx.save();
        const g = ctx.createRadialGradient(wf.x + 29, wf.y + 29 + bob, 6, wf.x + 29, wf.y + 29 + bob, 56);
        g.addColorStop(0, 'rgba(130, 245, 255, 0.72)');
        g.addColorStop(0.5, 'rgba(180, 90, 255, 0.35)');
        g.addColorStop(1, 'rgba(180, 90, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(wf.x + 29, wf.y + 29 + bob, 56, 0, Math.PI * 2);
        ctx.fill();
        ctx.drawImage(this.images.item_wonder_flower, wf.x - 10, wf.y - 10 + bob, 78, 78);
        ctx.restore();
      }
      // Wonder Seed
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
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }

    _renderEnemies(ctx) {
      for (const e of this.enemies) {
        if (!e.alive) continue;
        if (e.x + e.w < this.camX - 100 || e.x > this.camX + VW + 100) continue;
        const img = this.images['enemy_' + e.type];
        if (!img) continue;
        ctx.save();
        const cx = e.x + e.w / 2;
        const by = e.y + e.h;
        ctx.translate(cx, by);
        // Enemies are drawn facing LEFT by default -> flip when facing RIGHT
        const flip = e.facing > 0 ? -1 : 1;
        const bob = e.flying ? 0 : Math.abs(Math.sin(e.animTime)) * 4;
        ctx.scale(flip, 1);
        if (e.hurtTimer > 0) ctx.filter = 'brightness(2.5)';
        const drawW = e.w * 1.65;
        const drawH = e.h * 1.48;
        ctx.drawImage(img, -drawW / 2, -drawH - bob + 4, drawW, drawH);
        ctx.restore();

        // Crisp mini HP bar if damaged
        if (e.hp < e.maxHp) {
          ctx.fillStyle = 'rgba(0,0,0,0.75)';
          ctx.fillRect(e.x, e.y - 12, e.w, 6);
          ctx.fillStyle = '#ff4d5a';
          ctx.fillRect(e.x + 1, e.y - 11, (e.w - 2) * (e.hp / e.maxHp), 4);
        }
      }
    }

    _renderBoss(ctx) {
      const b = this.boss;
      const img = this.images.boss_malakor;
      ctx.save();
      const cx = b.x + b.w / 2;
      const by = b.y + b.h;
      ctx.translate(cx, by);
      // Phase 2 molten crimson aura
      if (b.phase === 2) {
        const g = ctx.createRadialGradient(0, -100, 20, 0, -100, 155);
        g.addColorStop(0, 'rgba(255, 65, 35, 0.52)');
        g.addColorStop(1, 'rgba(255, 20, 40, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, -100, 155, 0, Math.PI * 2);
        ctx.fill();
      }
      const breath = 1 + Math.sin(b.animTime) * 0.03;
      ctx.scale((b.facing > 0 ? -1 : 1) * breath, 2 - breath);
      if (b.hurtTimer > 0) ctx.filter = 'brightness(2.4)';
      if (img) ctx.drawImage(img, -125, -238, 250, 246);
      ctx.restore();
    }

    _renderPlayer(ctx) {
      const p = this.player;
      const isGiant = this.wonderActive && this.stage.wonderType === 'berserk_giant';
      ctx.save();
      if (p.invuln > 0 && Math.floor(this.time * 18) % 2 === 0) ctx.globalAlpha = 0.55;

      const cx = p.x + p.w / 2;
      const by = p.y + p.h;
      ctx.translate(cx, by);

      // Berserk Wonder Form or Frenzy Aura!
      if (isGiant || this.frenzyTimer > 0) {
        const rad = isGiant ? 88 : 56;
        const g = ctx.createRadialGradient(0, -45, 10, 0, -45, rad);
        g.addColorStop(0, isGiant ? 'rgba(210, 95, 255, 0.65)' : 'rgba(90, 240, 255, 0.5)');
        g.addColorStop(1, 'rgba(150, 40, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, -45, rad, 0, Math.PI * 2);
        ctx.fill();
      }

      // Choose Nopang sprite frame
      let key = 'nopang_idle';
      if (p.slashTimer > 0) key = 'nopang_slash';
      else if (!p.onGround) key = 'nopang_jump';
      else if (Math.abs(p.vx) > 25) key = (Math.floor(p.animTime) % 2 === 0) ? 'nopang_run1' : 'nopang_run2';

      const img = this.images[key];
      const giantScale = isGiant ? 1.55 : 1.0;
      const runBob = (p.onGround && Math.abs(p.vx) > 25) ? Math.abs(Math.sin(p.animTime * 1.4)) * 5 : 0;
      ctx.scale(p.facing * p.scaleX * giantScale, p.scaleY * giantScale);

      if (img) {
        ctx.drawImage(img, -58, -104 - runBob, 116, 108);
      }

      // Tier 2/3 Golden/Cyan Enhanced Sword Arc Overlay on Slash!
      if (p.slashTimer > 0) {
        const sw = this.getSword();
        ctx.strokeStyle = sw.tier === 3 ? '#ffdf66' : (sw.tier === 2 ? '#6cf2ff' : 'rgba(220,250,255,0.7)');
        ctx.lineWidth = sw.tier === 3 ? 9 : 6;
        ctx.beginPath();
        ctx.arc(18, -42, sw.range * 0.55, -Math.PI * 0.45, Math.PI * 0.38);
        ctx.stroke();
      }

      // Shield flash barrier
      if (p.shieldFlash > 0) {
        ctx.strokeStyle = '#74f2ff';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(24, -40, 34, -Math.PI * 0.4, Math.PI * 0.4);
        ctx.stroke();
      }

      ctx.restore();
    }

    _renderProjectiles(ctx) {
      for (const pr of this.projectiles) {
        ctx.save();
        if (pr.kind === 'sword_wave') {
          ctx.strokeStyle = '#6cf2ff';
          ctx.lineWidth = 7;
          ctx.shadowColor = '#6cf2ff';
          ctx.shadowBlur = 14;
          ctx.beginPath();
          const dir = pr.vx >= 0 ? 1 : -1;
          ctx.arc(pr.x + pr.w / 2, pr.y + pr.h / 2, 26, dir > 0 ? -1.1 : Math.PI - 1.1, dir > 0 ? 1.1 : Math.PI + 1.1);
          ctx.stroke();
        } else if (pr.kind === 'thunder_fx') {
          ctx.strokeStyle = '#aef7ff';
          ctx.lineWidth = 8;
          ctx.shadowColor = '#3ce0ff';
          ctx.shadowBlur = 20;
          ctx.beginPath();
          ctx.moveTo(pr.x, pr.y);
          ctx.lineTo(pr.x - 18, pr.y + 90);
          ctx.lineTo(pr.x + 16, pr.y + 180);
          ctx.lineTo(pr.x - 8, pr.y + 290);
          ctx.stroke();
        } else if (pr.kind === 'fireball') {
          const g = ctx.createRadialGradient(pr.x + 15, pr.y + 15, 2, pr.x + 15, pr.y + 15, 18);
          g.addColorStop(0, '#fff7a8');
          g.addColorStop(0.5, '#ff7722');
          g.addColorStop(1, 'rgba(255,40,0,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(pr.x + 15, pr.y + 15, 18, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Enemy hell_orb / shockwave / meteor
          const cx = pr.x + pr.w / 2, cy = pr.y + pr.h / 2;
          const r = pr.w * 0.6;
          const g = ctx.createRadialGradient(cx, cy, 3, cx, cy, r);
          g.addColorStop(0, '#fff0b3');
          g.addColorStop(0.45, '#ff3322');
          g.addColorStop(1, 'rgba(180,0,30,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    _renderParticlesAndPopups(ctx) {
      for (const pt of this.particles) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.font = 'bold 20px "Malgun Gothic", sans-serif';
      ctx.textAlign = 'center';
      for (const pp of this.popups) {
        ctx.globalAlpha = Math.max(0, pp.life / pp.maxLife);
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#120a18';
        ctx.strokeText(pp.text, pp.x, pp.y);
        ctx.fillStyle = pp.color;
        ctx.fillText(pp.text, pp.x, pp.y);
      }
      ctx.globalAlpha = 1;
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('game-canvas');
    window.game = new SuperNopangGame(canvas);
  });
})();
