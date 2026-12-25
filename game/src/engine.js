// Super Nopang: Eclipse Wonderland — Core 2D Action Platformer RPG Engine (v2.1 Princess Rescue Complete Edition)
// Features: 4 Stages (Incl. Vertical Scroll Stage 3), 4 Bosses (Malakor HP 198 3-Phase),
//           3 Purified Mini-Pet NPCs (Belli, Bony, Lulu), Live Minimap + Campaign World Map,
//           Princess Rescue Cutscenes & Ending Ranks, 13-Track Grotesque Gothic BGM

(function () {
  const { TILE_SIZE, GEAR_CATALOG, STAGES } = window.NOPANG_DATA;
  const STORY = window.NOPANG_STORY;
  const VW = 1280;
  const VH = 720;

  const IMAGE_MANIFEST = {
    title_bg: 'assets/images/title_bg.jpg',
    title_bg_volcano: 'assets/images/title_bg_volcano.jpg',
    bg_stage1: 'assets/images/bg_stage1.jpg',
    bg_stage2: 'assets/images/bg_stage2.jpg',
    bg_stage3: 'assets/images/bg_stage3.jpg',
    cine_stage1: 'assets/images/cine_stage1.jpg',
    cine_stage2: 'assets/images/cine_stage2.jpg',
    cine_stage3: 'assets/images/cine_stage3.jpg',
    cine_stage4: 'assets/images/cine_stage4.jpg',
    overworld_2d_map: 'assets/images/overworld_2d_map.jpg',
    diablo_worldmap_w1: 'assets/images/diablo_worldmap_w1.jpg',
    diablo_worldmap_w2: 'assets/images/diablo_worldmap_w2.jpg',
    diablo_worldmap_w3: 'assets/images/diablo_worldmap_w3.jpg',
    diablo_worldmap_w4: 'assets/images/diablo_worldmap_w4.jpg',
    diablo_worldmap_w5: 'assets/images/diablo_worldmap_w5.jpg',
    diablo_worldmap_w6: 'assets/images/diablo_worldmap_w6.jpg',
    bg_world2_sky: 'assets/images/bg_world2_sky.jpg',
    bg_world3_abyss: 'assets/images/bg_world3_abyss.jpg',
    bg_world4_forge: 'assets/images/bg_world4_forge.jpg',
    bg_world5_frost: 'assets/images/bg_world5_frost.jpg',
    bg_world6_void: 'assets/images/bg_world6_void.jpg',
    boss_azrakal: 'assets/images/boss_azrakal.png',
    boss_kraken: 'assets/images/boss_kraken.png',
    boss_hephaisto: 'assets/images/boss_hephaisto.png',
    boss_astral: 'assets/images/boss_astral.png',
    boss_w1_carmine_p1: 'assets/images/boss_w1_carmine_p1.png',
    boss_w1_carmine_p2: 'assets/images/boss_w1_carmine_p2.png',
    boss_w1_carmine_p3: 'assets/images/boss_w1_carmine_p3.png',
    boss_w2_azrakal_p1: 'assets/images/boss_w2_azrakal_p1.png',
    boss_w2_azrakal_p2: 'assets/images/boss_w2_azrakal_p2.png',
    boss_w2_azrakal_p3: 'assets/images/boss_w2_azrakal_p3.png',
    boss_w3_kraken_p1: 'assets/images/boss_w3_kraken_p1.png',
    boss_w3_kraken_p2: 'assets/images/boss_w3_kraken_p2.png',
    boss_w3_kraken_p3: 'assets/images/boss_w3_kraken_p3.png',
    boss_w4_hephaisto_p1: 'assets/images/boss_w4_hephaisto_p1.png',
    boss_w4_hephaisto_p2: 'assets/images/boss_w4_hephaisto_p2.png',
    boss_w4_hephaisto_p3: 'assets/images/boss_w4_hephaisto_p3.png',
    boss_w5_bergar_p1: 'assets/images/boss_w5_bergar_p1.png',
    boss_w5_bergar_p2: 'assets/images/boss_w5_bergar_p2.png',
    boss_w5_bergar_p3: 'assets/images/boss_w5_bergar_p3.png',
    boss_w6_astral_p1: 'assets/images/boss_w6_astral_p1.png',
    boss_w6_astral_p2: 'assets/images/boss_w6_astral_p2.png',
    boss_w6_astral_p3: 'assets/images/boss_w6_astral_p3.png',
    nopang_idle: 'assets/images/nopang_idle.png',
    nopang_run1: 'assets/images/nopang_run1.png',
    nopang_run2: 'assets/images/nopang_run2.png',
    nopang_jump: 'assets/images/nopang_jump.png',
    nopang_slash: 'assets/images/nopang_slash.png',
    nopang_victory: 'assets/images/nopang_victory.png',
    enemy_imp: 'assets/images/enemy_imp.png',
    enemy_skeleton: 'assets/images/enemy_skeleton.png',
    enemy_cultist: 'assets/images/enemy_cultist.png',
    enemy_ghoul: 'assets/images/enemy_ghoul.png',
    enemy_blood_bat: 'assets/images/enemy_blood_bat.png',
    enemy_gargoyle: 'assets/images/enemy_gargoyle.png',
    enemy_brute: 'assets/images/enemy_brute.png',
    enemy_shield_templar: 'assets/images/enemy_shield_templar.png',
    enemy_storm_wyvern: 'assets/images/enemy_storm_wyvern.png',
    enemy_sky_lancer: 'assets/images/enemy_sky_lancer.png',
    enemy_thunder_turret: 'assets/images/enemy_thunder_turret.png',
    enemy_abyss_jelly: 'assets/images/enemy_abyss_jelly.png',
    enemy_blood_angler: 'assets/images/enemy_blood_angler.png',
    enemy_coral_spitter: 'assets/images/enemy_coral_spitter.png',
    enemy_clockwork_saw: 'assets/images/enemy_clockwork_saw.png',
    enemy_slag_bomber: 'assets/images/enemy_slag_bomber.png',
    enemy_forge_golem: 'assets/images/enemy_forge_golem.png',
    enemy_frost_wraith: 'assets/images/enemy_frost_wraith.png',
    enemy_ice_bomber: 'assets/images/enemy_ice_bomber.png',
    enemy_frost_wendigo: 'assets/images/enemy_frost_wendigo.png',
    enemy_void_blinker: 'assets/images/enemy_void_blinker.png',
    enemy_astral_orbiter: 'assets/images/enemy_astral_orbiter.png',
    enemy_void_archon: 'assets/images/enemy_void_archon.png',
    enemy_w2_wyrmling: 'assets/images/enemy_w2_wyrmling.png',
    enemy_w2_harpy: 'assets/images/enemy_w2_harpy.png',
    enemy_w2_wisp: 'assets/images/enemy_w2_wisp.png',
    enemy_w2_gargoyle: 'assets/images/enemy_w2_gargoyle.png',
    enemy_w2_zealot: 'assets/images/enemy_w2_zealot.png',
    enemy_w3_mariner: 'assets/images/enemy_w3_mariner.png',
    enemy_w3_puffer: 'assets/images/enemy_w3_puffer.png',
    enemy_w3_crab: 'assets/images/enemy_w3_crab.png',
    enemy_w3_siren: 'assets/images/enemy_w3_siren.png',
    enemy_w3_eel: 'assets/images/enemy_w3_eel.png',
    enemy_w4_cinder_imp: 'assets/images/enemy_w4_cinder_imp.png',
    enemy_w4_automaton: 'assets/images/enemy_w4_automaton.png',
    enemy_w4_salamander: 'assets/images/enemy_w4_salamander.png',
    enemy_w4_hellbat: 'assets/images/enemy_w4_hellbat.png',
    enemy_w4_slag_horror: 'assets/images/enemy_w4_slag_horror.png',
    enemy_w5_draugr: 'assets/images/enemy_w5_draugr.png',
    enemy_w5_direwolf: 'assets/images/enemy_w5_direwolf.png',
    enemy_w5_spider: 'assets/images/enemy_w5_spider.png',
    enemy_w5_lich: 'assets/images/enemy_w5_lich.png',
    enemy_w5_beetle: 'assets/images/enemy_w5_beetle.png',
    enemy_w6_crawler: 'assets/images/enemy_w6_crawler.png',
    enemy_w6_archer: 'assets/images/enemy_w6_archer.png',
    enemy_w6_hound: 'assets/images/enemy_w6_hound.png',
    enemy_w6_priest: 'assets/images/enemy_w6_priest.png',
    enemy_w6_blade: 'assets/images/enemy_w6_blade.png',
    mount_wyvern: 'assets/images/mount_wyvern.png',
    boss_malakor: 'assets/images/boss_malakor.png',
    boss_valtor: 'assets/images/boss_valtor.png',
    boss_morgoth: 'assets/images/boss_morgoth.png',
    boss_lunaris: 'assets/images/boss_lunaris.png',
    princess_captive: 'assets/images/princess_captive.png',
    princess_freed: 'assets/images/princess_freed.png',
    pet_belli: 'assets/images/pet_belli.png',
    pet_bony: 'assets/images/pet_bony.png',
    pet_lulu: 'assets/images/pet_lulu.png',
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
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  class SuperNopangGame {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.audio = new window.NopangAudio();
      this.vfx = new window.NopangVFX(VW, VH);
      this.art = new window.NopangGothicArt();
      this.parallax = window.NopangParallax ? new window.NopangParallax(VW, VH) : null;
      this.cinematic = window.NopangCinematic ? new window.NopangCinematic(VW, VH) : null;
      this.worldProgress = window.NOPANG_WORLDS ? new window.NOPANG_WORLDS.WorldProgressManager() : null;
      this.overworld = window.NopangOverworld ? new window.NopangOverworld(this) : null;
      this.stageModes = window.NOPANG_STAGE_MODES ? new window.NOPANG_STAGE_MODES.NopangStageModeController(this) : null;
      this.stageParryCount = 0;
      this.images = {};
      this.ready = false;

      // State: 'title' | 'cutscene' | 'playing' | 'shop' | 'worldmap' | 'paused' | 'stage_clear' | 'victory' | 'gameover'
      this.state = 'title';
      this.prevStateBeforeMap = 'playing';
      this.stageIdx = 0;
      this.stage = null;
      this.grid = [];
      this.camX = 0;
      this.camY = 48;
      this.shakeTimer = 0;
      this.shakeMag = 0;
      this.shakeDirX = 0;
      this.hitStop = 0;
      this.slowMoTimer = 0;
      this.timeScale = 1.0;
      this.time = 0;
      this.stageTimeLeft = 260;

      // Live HIT COMBO & Boss HUD trail
      this.hitCombo = 0;
      this.hitComboTimer = 0;
      this.maxCombo = 0;
      this.bossTrailHp = 198;

      // Persistent RPG & Campaign Progression
      this.rpg = this._makeInitialRpg(0);

      // Entities & Stage Objects
      this.player = null;
      this.enemies = [];
      this.boss = null;
      this.bossActive = false;
      this.bossDefeated = false;
      this.princessFreed = false;
      this.princessDawnTimer = 0;
      this.bossBreathBeam = null;
      this.bossHazards = [];
      this.bossLasers = [];

      this.pets = [];
      this.petToastText = '';
      this.petToastTimer = 0;
      this.petToastCooldown = 0;

      this.projectiles = [];
      this.tempUpdrafts = [];
      this.coins = [];
      this.drops = [];
      this.chests = [];
      this.doors = [];
      this.shrines = [];
      this.pendulums = [];
      this.crumbleStates = new Map();
      this.bellPadTimers = new Map();
      this.starShard = null;
      this.checkpointReached = false;
      this.particles = [];
      this.embers = [];
      this.blockBumps = [];

      this.wonderFlower = null;
      this.wonderSeed = null;
      this.wonderActive = false;
      this.wonderTimer = 0;
      this.wonderSpawnAccum = 0;
      this.frenzyTimer = 0;
      this.dawnBladeTimer = 0;

      this.bannerText = '';
      this.bannerSub = '';
      this.bannerTimer = 0;
      this.nearbyDoor = null;

      // Cutscene State
      this.cutscene = null;

      // Minimap static pre-bake
      this.minimapStaticCanvas = null;

      // Open-World (v1.4.0 Three-Format Seamless Exploration) state
      this.openWorldStore = window.NOPANG_OPENWORLD ? new window.NOPANG_OPENWORLD.OpenWorldProgressStore() : null;
      this.activeOpenWorldId = null;
      this.openFogCanvas = null;
      this.openFogCtx = null;
      this.openExplored = null;
      this.openExploredCount = 0;
      this.openTrail = [];
      this.openTrailTimer = 0;
      this.openSecrets = [];
      this.openCheckpoints = [];
      this.activeCheckpointPos = null;
      this.openSaveTimer = 0;
      this._openExitHintCd = 0;
      this._openBgCache = null;

      // Separated Input Keys + Directional Command Input Buffer (▲→▼→공격 등 특화기 콤보!)
      this.keys = { left: false, right: false, up: false, down: false, jump: false, slash: false, guard: false, magic: false };
      this.prevKeys = { ...this.keys };
      this._cmdHistory = [];
      this._lastDownTapTime = -10;
      this._prevBgmBeforeShop = null;

      this._initEmbers();
      this._initTitleLiveScene();
      this._bindInput();
      this._bindTitleAutoplay();
      this._bindAppLifecycle();

      this._loadAssets().then(() => {
        this.ready = true;
        this._syncHud();
        this._checkPreviewHash();
        this._loop(performance.now());
      });
    }

    _makeInitialRpg(stageIndex = 0) {
      // QA-approved balanced starting gear, gold, and purified pets per quick-start stage
      const presets = [
        { gold: 35,  s: 1, sh: 1, a: 1, b: 1, pets: [],                        cleared: [false, false, false, false] },
        { gold: 90,  s: 2, sh: 2, a: 1, b: 1, pets: ['belli'],                 cleared: [true,  false, false, false] },
        { gold: 140, s: 2, sh: 2, a: 2, b: 2, pets: ['belli', 'bony'],         cleared: [true,  true,  false, false] },
        { gold: 300, s: 2, sh: 3, a: 2, b: 3, pets: ['belli', 'bony', 'lulu'], cleared: [true,  true,  true,  false] }
      ];
      const pr = presets[stageIndex] || presets[0];
      return {
        gold: pr.gold,
        score: 0,
        swordTier: pr.s,
        shieldTier: pr.sh,
        armorTier: pr.a,
        bootsTier: pr.b,
        magicCount: 5,
        magicType: 'fireball',
        wonderSeeds: [false, false, false, false],
        starShards: [false, false, false, false],
        stagesCleared: pr.cleared.slice(),
        pets: pr.pets.slice(),
        deaths: 0
      };
    }

    _bindTitleAutoplay() {
      const updateBadge = (on) => {
        const b = document.getElementById('btn-bgm-status');
        if (!b) return;
        const t = window.NOPANG_I18N ? window.NOPANG_I18N.t : (k => k);
        if (on && !this.audio.muted) {
          b.textContent = t('titleScreen.soundOn');
          b.classList.remove('pulse-hint');
        } else if (this.audio.muted) {
          b.textContent = t('titleScreen.soundOff');
          b.classList.remove('pulse-hint');
        }
      };
      this.audio.onUnlockChange = updateBadge;

      const firstGesture = () => {
        this._justAutoUnlockedAt = performance.now();
        this.audio.unlock();
        if (this.state === 'title' && !this.audio.bgmMode) {
          this.audio.startBgm('title', 1.1);
        }
        updateBadge(true);
        window.removeEventListener('pointerdown', firstGesture);
        window.removeEventListener('keydown', firstGesture);
      };
      window.addEventListener('pointerdown', firstGesture, { passive: true });
      window.addEventListener('keydown', firstGesture);
    }

    _bindAppLifecycle() {
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          this.onAppBackground();
        } else {
          this.onAppForeground();
        }
      });
      window.addEventListener('pagehide', (e) => {
        if (e && e.persisted) {
          this.onAppBackground();
        } else {
          this.onAppShutdown();
        }
      });
      window.addEventListener('beforeunload', () => this.onAppShutdown());
      window.addEventListener('unload', () => this.onAppShutdown());
      document.addEventListener('freeze', () => this.onAppBackground());
      document.addEventListener('resume', () => this.onAppForeground());
    }

    onAppBackground() {
      for (const k of Object.keys(this.keys)) {
        this.keys[k] = false;
      }
      if (this.state === 'playing') {
        this.togglePause();
      }
      if (this.audio && typeof this.audio.pauseForBackground === 'function') {
        this.audio.pauseForBackground();
      }
    }

    onAppForeground() {
      if (this.audio && typeof this.audio.resumeFromBackground === 'function') {
        this.audio.resumeFromBackground();
      }
    }

    onAppShutdown() {
      for (const k of Object.keys(this.keys)) {
        this.keys[k] = false;
      }
      if (this.audio && typeof this.audio.shutdown === 'function') {
        this.audio.shutdown();
      }
    }

    handleVersionBadgeTap() {
      const now = performance.now();
      if (!this._verTapLast || now - this._verTapLast > 1500) {
        this._verTapCount = 0;
      }
      this._verTapLast = now;
      this._verTapCount = (this._verTapCount || 0) + 1;

      if (this._verSingleTimer) {
        clearTimeout(this._verSingleTimer);
        this._verSingleTimer = null;
      }

      const showVerToast = (msg, borderColor = '#6ce5ff') => {
        const toast = document.getElementById('update-toast');
        if (!toast) return;
        toast.textContent = msg;
        toast.style.borderColor = borderColor;
        toast.style.color = '#fff4d4';
        toast.classList.remove('hidden');
        if (this._verToastTimer) clearTimeout(this._verToastTimer);
        this._verToastTimer = setTimeout(() => toast.classList.add('hidden'), 2600);
      };

      if (this._verTapCount === 1) {
        this._verSingleTimer = setTimeout(() => {
          this._verSingleTimer = null;
          if (this._verTapCount === 1 && window.nopangUpdaterUI) {
            window.nopangUpdaterUI.check(false);
          }
        }, 320);
        return;
      }

      if (this._verTapCount >= 7) {
        this._verTapCount = 0;
        if (this.worldProgress && typeof this.worldProgress.unlockAll === 'function') {
          this.worldProgress.unlockAll();
        }
        try { localStorage.setItem('super_nopang_seen_prologue', '1'); } catch (_) {}
        if (this.audio) {
          this.audio.unlock();
          this.audio.play('legendaryDrop', 0.85);
        }
        this._updateTitleContinueHint();
        if (this.overworld && typeof this.overworld._renderDrawer === 'function') {
          this.overworld._renderDrawer();
        }
        showVerToast('✨ 전 6세계 · 36스테이지 전체 해금 완료! 모험 시작에서 모든 맵을 선택할 수 있습니다.', '#ffd84d');
        return;
      }

      if (this._verTapCount >= 4) {
        if (this.audio) {
          this.audio.unlock();
          this.audio.play('mapStep', 0.5);
        }
        showVerToast(`🔓 전체 맵 해금까지 ${7 - this._verTapCount}번 남았습니다...`, '#ffd84d');
      }
    }

    toggleTitleAudio() {
      const justUnlocked = this._justAutoUnlockedAt && (performance.now() - this._justAutoUnlockedAt < 250);
      this.audio.unlock();
      if (justUnlocked || (!this.audio.bgmMode && this.state === 'title')) {
        this.audio.muted = false;
        this.audio.startBgm('title', 0.8);
      } else {
        this.audio.toggleMute();
      }
      const b = document.getElementById('btn-bgm-status');
      const m = document.getElementById('btn-mute');
      const t = window.NOPANG_I18N ? window.NOPANG_I18N.t : (k => k);
      if (b) {
        b.textContent = this.audio.muted ? t('titleScreen.soundOff') : t('titleScreen.soundOn');
        b.classList.remove('pulse-hint');
      }
      if (m) m.textContent = this.audio.muted ? '🔇' : '🔊';
    }

    _checkPreviewHash() {
      const h = (window.location.hash || '').toLowerCase();
      if (!h.startsWith('#preview=')) return;
      const mode = h.split('=')[1];
      this._previewFrozen = true;
      if (mode === 'stage3' || mode === 'vertical') {
        this.startNewGame(2);
        this.player.x = 12 * TILE_SIZE;
        this.player.y = 24 * TILE_SIZE - this.player.h;
        this._snapPetsToFormation();
        this.camX = clamp(this.player.x - VW * 0.5, 0, this.stage.width * TILE_SIZE - VW);
        this.camY = clamp(this.player.y - VH * 0.52, 0, this.stage.height * TILE_SIZE - VH);
        this.bannerTimer = 0;
        this._syncHud();
      } else if (mode === 'boss4' || mode === 'malakor') {
        this.startNewGame(3);
        this.rpg.swordTier = 3; this.rpg.shieldTier = 3; this.rpg.armorTier = 3; this.rpg.bootsTier = 3;
        this.player.x = this.stage.bossTriggerX + 120;
        this.player.y = 10 * TILE_SIZE - this.player.h;
        this._snapPetsToFormation();
        this._spawnBoss(true);
        this.boss.hp = 60; this.boss.phase = 3; this.bossTrailHp = 88;
        this.camX = this.stage.bossArenaMinX;
        this.bannerTimer = 0;
        this._syncHud();
      } else if (mode.startsWith('boss_w')) {
        const m = mode.match(/^boss_w([1-6])(?:_p([1-3]))?$/);
        if (m) {
          const wNum = parseInt(m[1], 10);
          const ph = m[2] ? parseInt(m[2], 10) : 3;
          const targetGlobalId = wNum * 6;
          const idx = STAGES.findIndex(s => s.id === targetGlobalId);
          if (idx >= 0) {
            this.startNewGame(idx);
            this.rpg.swordTier = 4; this.rpg.shieldTier = 4; this.rpg.armorTier = 4; this.rpg.bootsTier = 4;
            this.player.x = (this.stage.bossArenaMinX || 200) + 140;
            const fy = this.stage.bossArenaFloorY || (10 * TILE_SIZE);
            this.player.y = fy - this.player.h;
            this._snapPetsToFormation();
            this._spawnBoss(true);
            if (this.boss) {
              this.boss.phase = ph;
              const scTbl = { 1: 1.0, 2: 1.28, 3: this.boss.type === 'astral' ? 1.66 : 1.60 };
              this.boss.targetScale = scTbl[ph] || 1.0;
              this.boss.renderScale = this.boss.targetScale;
              this.boss.w = Math.round(this.boss.baseW * this.boss.renderScale);
              this.boss.h = Math.round(this.boss.baseH * this.boss.renderScale);
              if (!this.boss.flying) this.boss.y = fy - this.boss.h;
              this.boss.hp = Math.round(this.boss.maxHp * (ph === 3 ? 0.28 : (ph === 2 ? 0.58 : 0.92)));
              this.bossTrailHp = this.boss.hp;
            }
            this.camX = this.stage.bossArenaMinX || 0;
            this.camY = Math.max(0, fy - VH + 80);
            this.bannerTimer = 0;
            this._syncHud();
          }
        }
      } else if (mode === 'worldmap') {
        this.startNewGame(2);
        this.toggleWorldMap();
      } else if (mode === 'prologue') {
        this.startCampaignWithPrologue();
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

    _initTitleLiveScene() {
      // Pre-bake 2 painterly rolling gothic storm cloud strips (1600x280) for smooth 60fps sky motion
      const bakeCloudStrip = (seed, colA, colB, count) => {
        const c = document.createElement('canvas');
        c.width = 1600; c.height = 280;
        const g = c.getContext('2d');
        let s = seed >>> 0;
        const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
        for (let i = 0; i < count; i++) {
          const x = rnd() * 1600;
          const y = 30 + rnd() * 195;
          const rx = 95 + rnd() * 145;
          const ry = 28 + rnd() * 44;
          const a = 0.16 + rnd() * 0.22;
          const col = i % 3 === 0 ? colB : colA;
          for (const ox of [-1600, 0, 1600]) {
            const gr = g.createRadialGradient(x + ox, y, 8, x + ox, y, rx);
            gr.addColorStop(0, `${col}${a})`);
            gr.addColorStop(0.55, `${col}${a * 0.45})`);
            gr.addColorStop(1, `${col}0)`);
            g.fillStyle = gr;
            g.beginPath();
            g.ellipse(x + ox, y, rx, ry, 0, 0, Math.PI * 2);
            g.fill();
          }
        }
        return c;
      };
      this._titleCloudStripFar = bakeCloudStrip(101, 'rgba(68, 52, 86,', 'rgba(165, 58, 66,', 28);
      this._titleCloudStripNear = bakeCloudStrip(209, 'rgba(38, 28, 52,', 'rgba(130, 42, 54,', 22);
      this._titleCloudOffFar = 0;
      this._titleCloudOffNear = 0;

      // Small gothic birds / ravens gliding across the blood-moon sky
      this._titleBirds = [];
      for (let i = 0; i < 11; i++) {
        const dir = i % 3 === 0 ? -1 : 1;
        this._titleBirds.push({
          x: Math.random() * VW,
          y: 48 + Math.random() * 215,
          vx: dir * (30 + Math.random() * 36),
          vyAmp: 6 + Math.random() * 10,
          scale: 0.45 + Math.random() * 0.65,
          flapSpeed: 6.5 + Math.random() * 4.5,
          phase: Math.random() * Math.PI * 2
        });
      }
      // Wonder Flower magical cyan wisps (rising from bottom-left flower at ~210, 595)
      this._titleWisps = [];
      for (let i = 0; i < 16; i++) {
        this._titleWisps.push({
          x: 195 + (Math.random() - 0.5) * 58,
          y: 585 - Math.random() * 130,
          vy: -16 - Math.random() * 24,
          r: 1.8 + Math.random() * 3.0,
          phase: Math.random() * Math.PI * 2,
          life: Math.random()
        });
      }
      // Gold coin sparkles (around ~575, 550 & ~260, 665)
      this._titleSparkles = [
        { x: 562, y: 545, ph: 0.2 }, { x: 585, y: 558, ph: 1.6 },
        { x: 604, y: 540, ph: 3.1 }, { x: 632, y: 572, ph: 4.5 },
        { x: 258, y: 662, ph: 2.3 }, { x: 298, y: 668, ph: 5.0 },
        { x: 430, y: 205, ph: 0.9 }
      ];
      // Low cathedral valley mist
      this._titleMist = [];
      for (let i = 0; i < 6; i++) {
        this._titleMist.push({
          x: i * 260,
          y: 560 + (i % 2) * 52,
          rx: 210 + (i % 3) * 50,
          ry: 46 + (i % 2) * 18,
          vx: -12 - (i % 3) * 5
        });
      }
      // Right mountain erupting volcano: ballistic lava bombs & billowing ash smoke plumes (peak ~1216, 222)
      this._titleVolcanoBombs = [];
      for (let i = 0; i < 20; i++) {
        this._titleVolcanoBombs.push(this._makeVolcanoBomb(true));
      }
      this._titleVolcanoSmoke = [];
      for (let i = 0; i < 14; i++) {
        this._titleVolcanoSmoke.push({
          x: 1214 + (Math.random() - 0.5) * 28,
          y: 218 - Math.random() * 210,
          r: 18 + Math.random() * 44,
          vx: -12 - Math.random() * 20,
          vy: -24 - Math.random() * 28,
          life: Math.random()
        });
      }
    }

    _makeVolcanoBomb(randomLife = false) {
      const ang = -Math.PI * (0.34 + Math.random() * 0.34);
      const spd = 115 + Math.random() * 175;
      return {
        x: 1216 + (Math.random() - 0.5) * 22,
        y: 220 + (Math.random() - 0.5) * 8,
        vx: Math.cos(ang) * spd - 14,
        vy: Math.sin(ang) * spd,
        r: 2.0 + Math.random() * 3.4,
        life: randomLife ? Math.random() : 0,
        maxLife: 0.9 + Math.random() * 0.85
      };
    }

    // Seamless Live2D-style zero-boundary-displacement strip warp on an illustration patch
    // Border displacement is strictly 0 (bell envelope sin(pi*u)), so there is zero seam or ghosting.
    _drawTitleWarpPatch(ctx, img, sx, sy, sw, sh, strips, axis, dispFn) {
      const ox = -VW / 2, oy = -VH / 2;
      if (axis === 'h') {
        const shStep = sh / strips;
        for (let i = 0; i < strips; i++) {
          const u = (i + 0.5) / strips;
          const env = Math.sin(u * Math.PI);
          const { dx = 0, dy = 0 } = dispFn(u, env);
          ctx.drawImage(
            img,
            sx, sy + i * shStep, sw, shStep + 0.6,
            ox + sx + dx, oy + sy + i * shStep + dy, sw, shStep + 1.0
          );
        }
      } else {
        const swStep = sw / strips;
        for (let i = 0; i < strips; i++) {
          const u = (i + 0.5) / strips;
          const env = Math.sin(u * Math.PI);
          const { dx = 0, dy = 0 } = dispFn(u, env);
          ctx.drawImage(
            img,
            sx + i * swStep, sy, swStep + 0.6, sh,
            ox + sx + i * swStep + dx, oy + sy + dy, swStep + 1.0, sh
          );
        }
      }
    }

    _updateTitleLive(dt) {
      if (!this._titleBirds) return;
      this._titleCloudOffFar = (this._titleCloudOffFar + 18 * dt) % 1600;
      this._titleCloudOffNear = (this._titleCloudOffNear + 34 * dt) % 1600;
      for (const em of this.embers) {
        em.x += em.vx * dt;
        em.y += em.vy * dt;
        if (em.x < -10) em.x = VW + 10;
        if (em.y < -10) em.y = VH + 10;
      }
      for (const bd of this._titleBirds) {
        bd.x += bd.vx * dt;
        if (bd.vx > 0 && bd.x > VW + 40) { bd.x = -40; bd.y = 48 + Math.random() * 215; }
        else if (bd.vx < 0 && bd.x < -40) { bd.x = VW + 40; bd.y = 48 + Math.random() * 215; }
      }
      for (const w of this._titleWisps) {
        w.y += w.vy * dt;
        w.life += dt * 0.42;
        if (w.life >= 1 || w.y < 430) {
          w.x = 205 + (Math.random() - 0.5) * 54;
          w.y = 600 + (Math.random() - 0.5) * 18;
          w.life = 0;
        }
      }
      for (const ms of this._titleMist) {
        ms.x += ms.vx * dt;
        if (ms.x + ms.rx < -80) ms.x = VW + ms.rx + 80;
      }
      if (this._titleVolcanoBombs) {
        for (let i = 0; i < this._titleVolcanoBombs.length; i++) {
          const b = this._titleVolcanoBombs[i];
          b.life += dt;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.vy += 260 * dt;
          if (b.life >= b.maxLife || b.y > 460) {
            this._titleVolcanoBombs[i] = this._makeVolcanoBomb(false);
          }
        }
      }
      if (this._titleVolcanoSmoke) {
        for (const sm of this._titleVolcanoSmoke) {
          sm.x += sm.vx * dt;
          sm.y += sm.vy * dt;
          sm.r += 16 * dt;
          sm.life += dt * 0.38;
          if (sm.life >= 1 || sm.y < -60) {
            sm.x = 1214 + (Math.random() - 0.5) * 24;
            sm.y = 216;
            sm.r = 16 + Math.random() * 14;
            sm.life = 0;
          }
        }
      }
    }

    _renderTitleLive(ctx) {
      const t = this.time;
      const tbg = this.images.title_bg;
      if (!tbg) return;

      // 1. Subtle 2.5D breathing camera sway on base artwork
      const swayX = Math.sin(t * 0.35) * 6;
      const swayY = Math.cos(t * 0.28) * 3.5;
      const zoom = 1.024 + Math.sin(t * 0.42) * 0.008;
      ctx.save();
      ctx.translate(VW / 2 + swayX, VH / 2 + swayY);
      ctx.scale(zoom, zoom);
      ctx.drawImage(tbg, -VW / 2, -VH / 2, VW, VH);

      // 1b. Live2D-style Seamless Character Motion (Hair, Cape, Breathing Torso, Sword/Shield Arms, Legs, Malakor Arms!)
      const breathN = Math.sin(t * 2.25);
      const breathM = Math.sin(t * 1.75 + 0.8);
      // Nopang's wind-blown spiky hair (horizontal wave ripple, stronger toward tips)
      this._drawTitleWarpPatch(ctx, tbg, 310, 182, 188, 108, 14, 'h', (u, env) => ({
        dx: Math.sin(t * 5.8 + u * 5.2) * 5.5 * env * (1 - u * 0.45),
        dy: Math.cos(t * 4.2 + u * 3.5) * 2.2 * env
      }));
      // Nopang's red cape & scarf billowing strongly in the wind (vertical strips wave from shoulder outward)
      this._drawTitleWarpPatch(ctx, tbg, 130, 265, 225, 295, 16, 'v', (u, env) => ({
        dx: Math.sin(t * 5.2 - u * 6.0) * 5.0 * env * (1 - u * 0.65),
        dy: Math.sin(t * 4.8 - u * 7.2) * 9.5 * env * (1 - u * 0.55)
      }));
      // Nopang's breathing torso & subtle leg/knee stance shift
      this._drawTitleWarpPatch(ctx, tbg, 305, 310, 185, 285, 14, 'h', (u, env) => ({
        dx: Math.sin(t * 1.4 + u * 2.0) * 2.2 * env,
        dy: breathN * 4.5 * env * (1 - u * 0.5)
      }));
      // Nopang's sword arm & greatsword gently rising/rocking with breath
      this._drawTitleWarpPatch(ctx, tbg, 250, 138, 365, 215, 16, 'v', (u, env) => ({
        dx: breathN * 2.0 * env,
        dy: (breathN * 5.8 + Math.sin(t * 3.1) * 1.5) * env * u
      }));
      // Nopang's left shield arm subtly flexing counter-phase
      this._drawTitleWarpPatch(ctx, tbg, 472, 355, 118, 188, 12, 'h', (u, env) => ({
        dx: -breathN * 3.2 * env,
        dy: Math.cos(t * 2.25) * 4.8 * env
      }));
      // Lord Malakor's towering breathing torso & furnace chest
      this._drawTitleWarpPatch(ctx, tbg, 865, 155, 180, 295, 14, 'h', (u, env) => ({
        dx: Math.sin(t * 1.3 + u * 2.5) * 2.5 * env,
        dy: breathM * 5.5 * env
      }));
      // Lord Malakor's left & right clawed arms menacingly flexing
      this._drawTitleWarpPatch(ctx, tbg, 770, 270, 125, 190, 12, 'h', (u, env) => ({
        dx: Math.sin(t * 2.1 + u * 2.8) * 5.5 * env,
        dy: Math.cos(t * 2.1) * 6.0 * env
      }));
      this._drawTitleWarpPatch(ctx, tbg, 995, 255, 135, 210, 12, 'h', (u, env) => ({
        dx: -Math.sin(t * 2.0 + 1.1 + u * 2.8) * 5.5 * env,
        dy: -Math.cos(t * 2.0 + 1.1) * 6.0 * env
      }));

      // 2. Living Blood Moon Glow & Corona Pulse (moon center ~812, 140)
      const moonX = 812 - VW / 2, moonY = 140 - VH / 2;
      const moonPulse = 0.25 + 0.11 * Math.sin(t * 1.45);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const mg = ctx.createRadialGradient(moonX, moonY, 55, moonX, moonY, 245);
      mg.addColorStop(0, `rgba(255, 115, 78, ${moonPulse})`);
      mg.addColorStop(0.45, `rgba(220, 38, 48, ${moonPulse * 0.55})`);
      mg.addColorStop(1, 'rgba(180, 20, 30, 0)');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(moonX, moonY, 245, 0, Math.PI * 2);
      ctx.fill();

      // Rotating faint moonbeams
      ctx.translate(moonX, moonY);
      ctx.rotate(t * 0.05);
      for (let i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        const bg = ctx.createLinearGradient(0, 0, 260, 0);
        bg.addColorStop(0, `rgba(255, 145, 110, ${0.065 + 0.03 * Math.sin(t * 1.8 + i)})`);
        bg.addColorStop(1, 'rgba(255, 90, 70, 0)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.moveTo(78, -14); ctx.lineTo(260, -42); ctx.lineTo(260, 42); ctx.lineTo(78, 14);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 3. Multi-Layer Rolling Storm Clouds (two parallax speeds sweeping across sky!)
      ctx.save();
      ctx.globalAlpha = 0.85;
      const fx = -VW / 2 + this._titleCloudOffFar;
      ctx.drawImage(this._titleCloudStripFar, fx - 1600, -VH / 2 - 12);
      ctx.drawImage(this._titleCloudStripFar, fx, -VH / 2 - 12);
      ctx.globalAlpha = 0.72;
      const nx = -VW / 2 + this._titleCloudOffNear;
      ctx.drawImage(this._titleCloudStripNear, nx - 1600, -VH / 2 + 28);
      ctx.drawImage(this._titleCloudStripNear, nx, -VH / 2 + 28);
      ctx.restore();

      // 3b. Erupting Volcano on Right Rocky Mountain (peak ~1216, 222)
      const vx = 1216 - VW / 2, vy = 222 - VH / 2;
      const eruptPulse = 0.72 + 0.28 * Math.sin(t * 5.2) + 0.14 * Math.sin(t * 11.7);
      // Billowing dark volcanic ash/smoke column rising from crater
      if (this._titleVolcanoSmoke) {
        ctx.save();
        for (const sm of this._titleVolcanoSmoke) {
          const sx = sm.x - VW / 2, sy = sm.y - VH / 2;
          const a = Math.sin(sm.life * Math.PI) * 0.42;
          const sg = ctx.createRadialGradient(sx, sy, 4, sx, sy, sm.r);
          sg.addColorStop(0, `rgba(42, 22, 24, ${a})`);
          sg.addColorStop(0.6, `rgba(110, 34, 20, ${a * 0.55})`);
          sg.addColorStop(1, 'rgba(20, 10, 14, 0)');
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.arc(sx, sy, sm.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      // Molten sky reflection + lava fountain + glowing magma veins down the mountain slope
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const vGlow = ctx.createRadialGradient(vx, vy - 18, 10, vx, vy - 18, 195);
      vGlow.addColorStop(0, `rgba(255, 210, 95, ${0.58 * eruptPulse})`);
      vGlow.addColorStop(0.32, `rgba(255, 86, 22, ${0.42 * eruptPulse})`);
      vGlow.addColorStop(0.7, `rgba(195, 24, 14, ${0.18 * eruptPulse})`);
      vGlow.addColorStop(1, 'rgba(120, 10, 10, 0)');
      ctx.fillStyle = vGlow;
      ctx.beginPath();
      ctx.arc(vx, vy - 18, 195, 0, Math.PI * 2);
      ctx.fill();

      // Vertical lava fountain jet
      const jetH = 58 + 34 * eruptPulse;
      const jetG = ctx.createLinearGradient(vx, vy + 10, vx, vy - jetH);
      jetG.addColorStop(0, 'rgba(255, 248, 180, 0.95)');
      jetG.addColorStop(0.45, 'rgba(255, 118, 28, 0.82)');
      jetG.addColorStop(1, 'rgba(255, 38, 12, 0)');
      ctx.fillStyle = jetG;
      ctx.beginPath();
      ctx.moveTo(vx - 18, vy + 8);
      ctx.quadraticCurveTo(vx - 8 + Math.sin(t * 9) * 5, vy - jetH * 0.55, vx + Math.sin(t * 13) * 6, vy - jetH);
      ctx.quadraticCurveTo(vx + 8 + Math.cos(t * 8) * 5, vy - jetH * 0.55, vx + 18, vy + 8);
      ctx.closePath();
      ctx.fill();

      // Branching molten lava rivers flowing down the right mountain slope (animated dashed magma veins!)
      const flowShift = (t * 36) % 32;
      ctx.lineCap = 'round';
      for (const [lw, col, dash] of [
        [7.0, `rgba(255, 62, 16, ${0.65 * eruptPulse})`, null],
        [3.2, `rgba(255, 232, 138, ${0.92 * eruptPulse})`, [18, 14]]
      ]) {
        ctx.strokeStyle = col;
        ctx.lineWidth = lw;
        if (dash) { ctx.setLineDash(dash); ctx.lineDashOffset = -flowShift; }
        else { ctx.setLineDash([]); }
        ctx.beginPath();
        ctx.moveTo(vx - 4, vy + 4);
        ctx.quadraticCurveTo(vx - 26, vy + 52 + Math.sin(t * 3) * 2, vx - 46, vy + 112);
        ctx.quadraticCurveTo(vx - 58, vy + 148, vx - 72, vy + 195);
        ctx.moveTo(vx + 5, vy + 6);
        ctx.quadraticCurveTo(vx + 22, vy + 62, vx + 40, vy + 128);
        ctx.quadraticCurveTo(vx + 48, vy + 162, vx + 54, vy + 205);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      // Ballistic molten volcanic bombs arcing out of the crater
      if (this._titleVolcanoBombs) {
        for (const b of this._titleVolcanoBombs) {
          const bx = b.x - VW / 2, by = b.y - VH / 2;
          const fade = 1 - b.life / b.maxLife;
          ctx.fillStyle = `rgba(255, 215, 110, ${fade * 0.95})`;
          ctx.beginPath();
          ctx.arc(bx, by, b.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = `rgba(255, 88, 22, ${fade * 0.65})`;
          ctx.lineWidth = b.r * 0.9;
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.lineTo(bx - b.vx * 0.045, by - b.vy * 0.045);
          ctx.stroke();
        }
      }
      ctx.restore();

      // 4. Small Flapping Gothic Birds / Ravens across the sky
      ctx.save();
      ctx.strokeStyle = 'rgba(16, 10, 22, 0.88)';
      ctx.fillStyle = 'rgba(16, 10, 22, 0.88)';
      for (const bd of this._titleBirds) {
        const bx = bd.x - VW / 2;
        const by = bd.y + Math.sin(t * 1.9 + bd.phase) * bd.vyAmp - VH / 2;
        const flap = Math.sin(t * bd.flapSpeed + bd.phase);
        const s = bd.scale;
        ctx.save();
        ctx.translate(bx, by);
        ctx.scale(bd.vx < 0 ? -s : s, s);
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-13, -flap * 7);
        ctx.quadraticCurveTo(-5, -4 - flap * 4, 0, 0);
        ctx.quadraticCurveTo(5, -4 - flap * 4, 13, -flap * 7);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();

      // 5. Living Character Overlays — Lord Malakor (pulsing molten core & eyes synced with breathM)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const eyeGlow = 0.45 + 0.35 * Math.sin(t * 3.8);
      const malEyeY = breathM * 3.2;
      for (const [ex, ey] of [[926, 212], [947, 215]]) {
        const eg = ctx.createRadialGradient(ex - VW / 2, ey + malEyeY - VH / 2, 1, ex - VW / 2, ey + malEyeY - VH / 2, 16);
        eg.addColorStop(0, `rgba(255, 235, 140, ${eyeGlow})`);
        eg.addColorStop(0.45, `rgba(255, 88, 28, ${eyeGlow * 0.7})`);
        eg.addColorStop(1, 'rgba(255, 40, 10, 0)');
        ctx.fillStyle = eg;
        ctx.beginPath();
        ctx.arc(ex - VW / 2, ey + malEyeY - VH / 2, 16, 0, Math.PI * 2);
        ctx.fill();
      }
      const coreA = 0.24 + 0.14 * breathM;
      const coreG = ctx.createRadialGradient(955 - VW / 2, 345 + breathM * 4 - VH / 2, 8, 955 - VW / 2, 345 + breathM * 4 - VH / 2, 82);
      coreG.addColorStop(0, `rgba(255, 120, 36, ${coreA})`);
      coreG.addColorStop(0.6, `rgba(210, 32, 24, ${coreA * 0.5})`);
      coreG.addColorStop(1, 'rgba(180, 10, 10, 0)');
      ctx.fillStyle = coreG;
      ctx.beginPath();
      ctx.arc(955 - VW / 2, 345 + breathM * 4 - VH / 2, 82, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 6. Living Character Overlays — Nopang (hair tips wind wisps, fluttering cape strands, cyan eyes, shield runes, sword glint)
      ctx.save();
      const wind = Math.sin(t * 4.8);
      const wind2 = Math.cos(t * 5.9);
      // Fluttering dark hair lock accents near Nopang's spikes
      ctx.strokeStyle = 'rgba(28, 34, 52, 0.75)';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(352 - VW / 2, 236 - VH / 2);
      ctx.quadraticCurveTo(324 - VW / 2, 224 + wind * 6 - VH / 2, 304 - VW / 2, 232 + wind2 * 9 - VH / 2);
      ctx.moveTo(372 - VW / 2, 206 - VH / 2);
      ctx.quadraticCurveTo(346 - VW / 2, 188 + wind2 * 6 - VH / 2, 322 - VW / 2, 194 + wind * 8 - VH / 2);
      ctx.stroke();

      // Animated wind-blown red cape ribbons
      ctx.fillStyle = 'rgba(148, 22, 28, 0.48)';
      ctx.beginPath();
      ctx.moveTo(272 - VW / 2, 315 - VH / 2);
      ctx.quadraticCurveTo(212 - VW / 2, 286 + wind * 15 - VH / 2, 148 - VW / 2, 284 + wind2 * 19 - VH / 2);
      ctx.quadraticCurveTo(205 - VW / 2, 322 + wind * 11 - VH / 2, 268 - VW / 2, 342 - VH / 2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 6b. Nopang glowing cyan eyes & shield runes
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const nEyeA = 0.42 + 0.28 * Math.sin(t * 3.1);
      const nEyeY = breathN * 1.8;
      for (const [nx, ny] of [[422, 303], [456, 304]]) {
        const ng = ctx.createRadialGradient(nx - VW / 2, ny + nEyeY - VH / 2, 1, nx - VW / 2, ny + nEyeY - VH / 2, 16);
        ng.addColorStop(0, `rgba(170, 248, 255, ${nEyeA})`);
        ng.addColorStop(0.5, `rgba(56, 200, 255, ${nEyeA * 0.55})`);
        ng.addColorStop(1, 'rgba(30, 140, 255, 0)');
        ctx.fillStyle = ng;
        ctx.beginPath();
        ctx.arc(nx - VW / 2, ny + nEyeY - VH / 2, 16, 0, Math.PI * 2);
        ctx.fill();
      }
      const runeA = 0.22 + 0.16 * Math.sin(t * 2.5 + 1.2);
      const rg = ctx.createRadialGradient(538 - breathN * 2.5 - VW / 2, 470 + Math.cos(t * 2.25) * 3 - VH / 2, 4, 538 - breathN * 2.5 - VW / 2, 470 + Math.cos(t * 2.25) * 3 - VH / 2, 56);
      rg.addColorStop(0, `rgba(110, 232, 255, ${runeA})`);
      rg.addColorStop(1, 'rgba(40, 170, 255, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(538 - breathN * 2.5 - VW / 2, 470 + Math.cos(t * 2.25) * 3 - VH / 2, 56, 0, Math.PI * 2);
      ctx.fill();

      // 6c. Periodic metallic glint sweeping along Nopang's greatsword blade
      const glintCycle = (t * 0.36) % 1;
      if (glintCycle < 0.26) {
        const gp = glintCycle / 0.26;
        const gx = (375 + gp * 228) - VW / 2;
        const gy = (242 - gp * 88 + breathN * 3.5) - VH / 2;
        const ga = Math.sin(gp * Math.PI) * 0.85;
        ctx.save();
        ctx.translate(gx, gy);
        ctx.fillStyle = `rgba(240, 252, 255, ${ga})`;
        ctx.beginPath();
        ctx.moveTo(-26, 0); ctx.lineTo(0, -4); ctx.lineTo(26, 0); ctx.lineTo(0, 4); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, -18); ctx.lineTo(3, 0); ctx.lineTo(0, 18); ctx.lineTo(-3, 0); ctx.fill();
        ctx.restore();
      }

      // 6d. Wonder Flower pulsing cyan aura & rising wisps (~210, 595)
      const flPulse = 0.28 + 0.16 * Math.sin(t * 2.8);
      const fg = ctx.createRadialGradient(210 - VW / 2, 595 - VH / 2, 4, 210 - VW / 2, 595 - VH / 2, 74);
      fg.addColorStop(0, `rgba(130, 250, 255, ${flPulse})`);
      fg.addColorStop(0.55, `rgba(120, 90, 255, ${flPulse * 0.45})`);
      fg.addColorStop(1, 'rgba(80, 40, 200, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(210 - VW / 2, 595 - VH / 2, 74, 0, Math.PI * 2);
      ctx.fill();
      for (const w of this._titleWisps) {
        const wx = w.x + Math.sin(t * 2.4 + w.phase) * 14 - VW / 2;
        const wy = w.y - VH / 2;
        const wa = Math.sin(w.life * Math.PI) * 0.85;
        ctx.fillStyle = `rgba(145, 245, 255, ${wa})`;
        ctx.beginPath();
        ctx.arc(wx, wy, w.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 6e. Gold coin & blade star sparkles
      for (const sp of this._titleSparkles) {
        const sa = Math.pow(Math.max(0, Math.sin(t * 2.6 + sp.ph)), 6);
        if (sa < 0.08) continue;
        const sx = sp.x - VW / 2, sy = sp.y - VH / 2, sz = 7 + sa * 8;
        ctx.fillStyle = `rgba(255, 242, 168, ${sa * 0.9})`;
        ctx.beginPath();
        ctx.moveTo(sx - sz, sy); ctx.lineTo(sx, sy - 1.6); ctx.lineTo(sx + sz, sy); ctx.lineTo(sx, sy + 1.6); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(sx, sy - sz); ctx.lineTo(sx + 1.6, sy); ctx.lineTo(sx, sy + sz); ctx.lineTo(sx - 1.6, sy); ctx.fill();
      }
      ctx.restore();

      // 7. Drifting Low Valley Mist
      ctx.save();
      for (const ms of this._titleMist) {
        const mx = ms.x - VW / 2, my = ms.y - VH / 2;
        const msg = ctx.createRadialGradient(mx, my, 10, mx, my, ms.rx);
        msg.addColorStop(0, 'rgba(130, 120, 155, 0.14)');
        msg.addColorStop(1, 'rgba(130, 120, 155, 0)');
        ctx.fillStyle = msg;
        ctx.beginPath();
        ctx.ellipse(mx, my, ms.rx, ms.ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.restore();

      // 8. Soft top/bottom vignette for title UI contrast + rising embers
      const grad = ctx.createLinearGradient(0, 0, 0, VH);
      grad.addColorStop(0, 'rgba(8,5,12,0.44)');
      grad.addColorStop(0.5, 'rgba(8,5,12,0.12)');
      grad.addColorStop(1, 'rgba(8,5,12,0.66)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, VW, VH);
      this._renderEmbers(ctx);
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
        ShiftLeft: 'guard', ShiftRight: 'guard',
        KeyS: 'down', ArrowDown: 'down',
        KeyC: 'magic', KeyK: 'magic',
        ArrowUp: 'up', KeyE: 'up'
      };
      window.addEventListener('keydown', (e) => {
        if (this.state === 'title') {
          if (e.code === 'Enter' || e.code === 'Space') {
            e.preventDefault();
            this.startAdventure();
          }
          return;
        }
        if (this.state === 'overworld') {
          if (this.overworld && this.overworld.handleKeyDown(e.code)) {
            e.preventDefault();
          }
          return;
        }
        if (this.state === 'stage_intro') {
          if (e.code === 'Escape') { e.preventDefault(); this.skipStageIntro(); }
          else if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyZ' || e.code === 'KeyX') {
            e.preventDefault();
            this.advanceStageIntro();
          }
          return;
        }
        if (this.state === 'cutscene') {
          if (e.code === 'Escape') { e.preventDefault(); this.skipCutscene(); }
          else if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyZ' || e.code === 'KeyX') {
            e.preventDefault();
            this.advanceCutscene();
          }
          return;
        }
        if (e.code === 'KeyM' || e.code === 'Tab') {
          if (this.state === 'playing' || this.state === 'worldmap') {
            e.preventDefault();
            this.toggleWorldMap();
            return;
          }
        }
        if (e.code === 'Escape' || e.code === 'KeyP') {
          if (this.state === 'playing') this.togglePause();
          else if (this.state === 'paused') this.togglePause();
          else if (this.state === 'shop') this.closeShop();
          else if (this.state === 'worldmap') this.toggleWorldMap();
          return;
        }
        const k = keyMap[e.code];
        if (k) {
          e.preventDefault();
          this.audio.unlock();
          if (k === 'down' && !this.keys.down) {
            const now = performance.now() * 0.001;
            if (now - this._lastDownTapTime <= 0.26) {
              this._tryDropThrough();
            }
            this._lastDownTapTime = now;
          }
          this.keys[k] = true;
        }
      });
      window.addEventListener('keyup', (e) => {
        const k = keyMap[e.code];
        if (k) this.keys[k] = false;
      });

      const bindBtn = (id, keyName, customDown = null) => {
        const el = document.getElementById(id);
        if (!el) return;
        const down = (e) => {
          e.preventDefault();
          e.stopPropagation();
          this.audio.unlock();
          if (customDown) customDown();
          else this.keys[keyName] = true;
          el.classList.add('active');
          el.classList.remove('ripple-pop');
          void el.offsetWidth;
          el.classList.add('ripple-pop');
        };
        const up = (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (!customDown) this.keys[keyName] = false;
          el.classList.remove('active');
        };
        el.addEventListener('click', (e) => e.stopPropagation());
        el.addEventListener('pointerdown', down);
        el.addEventListener('pointerup', up);
        el.addEventListener('pointercancel', up);
        el.addEventListener('pointerleave', up);
      };
      bindBtn('btn-left', 'left');
      bindBtn('btn-right', 'right');
      // Always-Active 4-Way D-Pad Up (opens door if nearby; drives Up flight & ▲+공격 / ▲→▼→공격!)
      bindBtn('btn-up', 'up', null);
      const upBtnEl = document.getElementById('btn-up');
      if (upBtnEl) {
        upBtnEl.addEventListener('pointerdown', () => {
          if (this.nearbyDoor && this.state === 'playing') {
            this.openShop(this.nearbyDoor);
          }
        });
      }
      // Always-Active 4-Way D-Pad Down (Crouch, Low-Crawl, Wyvern Down, Double-Tap Drop-Through, ▼+공격!)
      bindBtn('btn-down', 'down', null);
      const downBtnEl = document.getElementById('btn-down');
      if (downBtnEl) {
        downBtnEl.addEventListener('pointerdown', () => {
          if (this.state !== 'playing') return;
          const now = performance.now() * 0.001;
          if (now - this._lastDownTapTime <= 0.28) {
            this._tryDropThrough();
          }
          this._lastDownTapTime = now;
        });
      }
      bindBtn('btn-jump', 'jump');
      bindBtn('btn-slash', 'slash');
      bindBtn('btn-guard', 'guard');
      bindBtn('btn-magic', 'magic');
    }

    _recordCommandDir(dir) {
      const now = this.time;
      this._cmdHistory.push({ dir, t: now });
      if (this._cmdHistory.length > 8) this._cmdHistory.shift();
    }

    _consumeCommandCombo(seq, windowSec = 0.72) {
      if (!this._cmdHistory || this._cmdHistory.length < seq.length) return false;
      const now = this.time;
      const recent = this._cmdHistory.filter(item => now - item.t <= windowSec);
      if (recent.length < seq.length) return false;
      // Match sequence at the tail of recent directional inputs
      let idx = recent.length - 1;
      for (let s = seq.length - 1; s >= 0; s--) {
        while (idx >= 0 && recent[idx].dir !== seq[s]) idx--;
        if (idx < 0) return false;
        idx--;
      }
      this._cmdHistory = [];
      return true;
    }

    _canStandUp(p) {
      if (!p || !p.isCrouching) return true;
      const diff = p.standH - p.crouchH;
      const testTop = p.y - diff;
      const ty = Math.floor((testTop + 2) / TILE_SIZE);
      const left = Math.floor((p.x + 6) / TILE_SIZE);
      const right = Math.floor((p.x + p.w - 6) / TILE_SIZE);
      for (let tx = left; tx <= right; tx++) {
        if (this._isSolid(this._tileAt(tx, ty))) return false;
      }
      return true;
    }

    _tryDropThrough() {
      const p = this.player;
      if (!p || this.state !== 'playing' || !p.onGround) return false;
      const ty = Math.floor((p.y + p.h + 2) / TILE_SIZE);
      const txL = Math.floor((p.x + 8) / TILE_SIZE);
      const txR = Math.floor((p.x + p.w - 8) / TILE_SIZE);
      const onOneWay = this._isOneWay(this._tileAt(txL, ty)) || this._isOneWay(this._tileAt(txR, ty));
      const blockedBySolid = this._isSolid(this._tileAt(txL, ty)) || this._isSolid(this._tileAt(txR, ty));
      if (onOneWay && !blockedBySolid) {
        p.dropThroughTimer = 0.22;
        p.y += 5;
        p.onGround = false;
        p.vy = Math.max(p.vy, 110);
        p.isGuarding = false;
        return true;
      }
      return false;
    }

    getSword() { return GEAR_CATALOG.swords[this.rpg.swordTier - 1]; }
    getShield() { return GEAR_CATALOG.shields[this.rpg.shieldTier - 1]; }
    getArmor() { return GEAR_CATALOG.armors[this.rpg.armorTier - 1]; }
    getBoots() { return GEAR_CATALOG.boots[this.rpg.bootsTier - 1]; }

    _updateTitleContinueHint() {
      const el = document.getElementById('title-continue-hint');
      if (!el || !window.NOPANG_I18N) return;
      const wp = this.worldProgress;
      const total = wp ? wp.getTotalStarCount() : 0;
      const seen = (() => { try { return localStorage.getItem('super_nopang_seen_prologue') === '1'; } catch (_) { return false; } })();
      if (seen || total > 0) {
        const wid = (wp && wp.data && wp.data.lastWorldId) ? wp.data.lastWorldId : 1;
        const wName = window.NOPANG_I18N.t(`overworld.worlds.w${wid}`);
        el.textContent = window.NOPANG_I18N.t('titleScreen.continueHint', { worldIndex: wid, worldName: wName });
      } else {
        el.textContent = window.NOPANG_I18N.t('titleScreen.firstHint');
      }
    }

    // === CAMPAIGN START & CUTSCENE ENGINE ===
    startAdventure() {
      if (this._isTransitioning) return;
      this._isTransitioning = true;
      setTimeout(() => { this._isTransitioning = false; }, 350);
      this.audio.unlock();
      let seen = false;
      try { seen = localStorage.getItem('super_nopang_seen_prologue') === '1'; } catch (_) {}
      const hasStars = this.worldProgress && this.worldProgress.getTotalStarCount() > 0;
      if (!seen && !hasStars) {
        try { localStorage.setItem('super_nopang_seen_prologue', '1'); } catch (_) {}
        this._playPrologue(() => { this.openOverworld(1); });
      } else {
        this.openOverworld();
      }
    }

    replayPrologue() {
      if (this._isTransitioning) return;
      this._isTransitioning = true;
      setTimeout(() => { this._isTransitioning = false; }, 350);
      this.audio.unlock();
      this._playPrologue(() => { this.returnToTitle(); });
    }

    _playPrologue(onComplete) {
      this.rpg = this._makeInitialRpg(0);
      this.maxCombo = 0;
      const entries = [];
      STORY.PROLOGUE_SCENES.forEach(sc => {
        sc.lines.forEach(line => {
          entries.push({ sceneKey: sc.sceneKey, mood: sc.mood, speaker: sc.speaker, portrait: sc.portrait, text: line });
        });
      });
      this.audio.setStoryMood('calm');
      this.audio.startBgm('story', 0.5);
      this.startCutscene({
        mode: 'full',
        entries,
        onComplete: onComplete || (() => { this.openOverworld(1); })
      });
    }

    startCampaignWithPrologue() {
      this.audio.unlock();
      this._playPrologue(() => { this.openOverworld(1); });
    }

    startNewGame(stageIndex = 0) {
      this.audio.unlock();
      this.rpg = this._makeInitialRpg(stageIndex);
      this.maxCombo = 0;
      if (this._previewFrozen) this.loadStage(stageIndex);
      else this.enterStageWithIntro(stageIndex);
    }

    enterStageWithIntro(stageIndex = 0) {
      if (!this.cinematic || this._previewFrozen) {
        this.loadStage(stageIndex);
        return;
      }
      const st = STAGES[stageIndex];
      const worldId = (st && st.worldId) ? st.worldId : 1;
      // Map World 1 stages 1-4 -> cine 0-3, World 1 stages 5-6 -> cine 0/3, World 2..6 -> cine 4..8
      const cineIdx = worldId === 1 ? Math.min(3, stageIndex) : (worldId + 2);
      this.audio.unlock();
      this.audio.stopBgm(true);
      this.state = 'stage_intro';
      this._hideAllOverlays();
      const ov = document.getElementById('overlay-cinematic');
      if (ov) ov.classList.remove('hidden');
      this.cinematic.start(cineIdx, this.images, this.audio, () => {
        const el = document.getElementById('overlay-cinematic');
        if (el) el.classList.add('hidden');
        this.loadStage(stageIndex);
      });
    }

    openOverworld(focusWorldId = null) {
      if (!this.overworld) return;
      this.audio.unlock();
      const pending = this._pendingUnlockWorlds && this._pendingUnlockWorlds.length ? this._pendingUnlockWorlds.slice() : null;
      this._pendingUnlockWorlds = [];
      const realmClear = this._pendingRealmClear || null;
      this._pendingRealmClear = null;
      this.overworld.open(focusWorldId, pending, realmClear);
    }

    openOverworldFromStageClear() {
      const wid = (this.stage && this.stage.worldId) ? this.stage.worldId : 1;
      this.openOverworld(wid);
    }

    launchFromOverworld(stageIdx) {
      const st = STAGES[stageIdx];
      if (!st) return;
      this.audio.unlock();
      const tierPreset = Math.min(3, Math.max(0, (st.worldId || 1) - 1));
      this.rpg = this._makeInitialRpg(tierPreset);
      if (this.worldProgress && this.worldProgress.data.unlockedPets.length) {
        const set = new Set(this.rpg.pets);
        this.worldProgress.data.unlockedPets.forEach(p => set.add(p));
        this.rpg.pets = Array.from(set);
      }
      this.maxCombo = 0;
      this.enterStageWithIntro(stageIdx);
    }

    advanceStageIntro() {
      if (this.state !== 'stage_intro' || !this.cinematic) return;
      this.audio.unlock();
      this.cinematic.advance();
    }

    skipStageIntro() {
      if (this.state !== 'stage_intro' || !this.cinematic) return;
      this.cinematic.finish();
    }

    startCutscene({ mode = 'full', entries = [], onComplete = null }) {
      if (!entries.length) { if (onComplete) onComplete(); return; }
      this.state = 'cutscene';
      this.cutscene = {
        mode,
        entries,
        idx: 0,
        shownChars: 0,
        fullText: entries[0].text,
        onComplete
      };
      this._hideAllOverlays();
      const ov = document.getElementById('overlay-cutscene');
      if (ov) {
        ov.classList.remove('hidden');
        ov.classList.toggle('mode-compact', mode === 'compact');
      }
      this._renderCutsceneEntry();
    }

    _renderCutsceneEntry() {
      const cs = this.cutscene;
      if (!cs) return;
      const cur = cs.entries[cs.idx];
      cs.shownChars = 0;
      cs.fullText = cur.text;
      if (cur.mood) this.audio.setStoryMood(cur.mood);
      const spEl = document.getElementById('cutscene-speaker');
      const txEl = document.getElementById('cutscene-text');
      const pgEl = document.getElementById('cutscene-progress');
      if (spEl) spEl.textContent = cur.speaker;
      if (txEl) txEl.textContent = '';
      if (pgEl) pgEl.textContent = `${cs.idx + 1} / ${cs.entries.length}`;

      const pCanvas = document.getElementById('cutscene-portrait-canvas');
      if (pCanvas) this.art.renderPortrait(pCanvas, cur.portrait || 'nopang', this.images);
      if (cs.mode === 'full' && cur.sceneKey) {
        const sCanvas = document.getElementById('cutscene-stage-canvas');
        if (sCanvas) this.art.renderCutsceneStage(sCanvas, cur.sceneKey, this.images, this.time, cur.portrait || '');
      }
    }

    advanceCutscene() {
      const cs = this.cutscene;
      if (!cs) return;
      if (cs.shownChars < cs.fullText.length) {
        cs.shownChars = cs.fullText.length;
        const txEl = document.getElementById('cutscene-text');
        if (txEl) txEl.textContent = cs.fullText;
        return;
      }
      cs.idx++;
      if (cs.idx >= cs.entries.length) {
        this.skipCutscene();
      } else {
        this._renderCutsceneEntry();
      }
    }

    skipCutscene() {
      const cs = this.cutscene;
      if (!cs) return;
      const cb = cs.onComplete;
      this.cutscene = null;
      const ov = document.getElementById('overlay-cutscene');
      if (ov) ov.classList.add('hidden');
      if (cb) cb();
    }

    // === LAUNCH SEAMLESS 3-FORMAT OPEN WORLD (v1.4.0) ===
    launchOpenWorld(worldId = 1) {
      if (!window.NOPANG_OPENWORLD) return;
      this.audio.unlock();
      if (this.overworld) this.overworld.close(true);
      this._hideAllOverlays();
      const st = window.NOPANG_OPENWORLD.getStageByWorldId(worldId);
      this.activeOpenWorldId = worldId;
      this.loadStage(-1, false, st);
    }

    // === STAGE LOADER & CHECKPOINT PRESERVATION (MIN-02) ===
    loadStage(stageIndex, fromCheckpoint = false, openWorldStage = null) {
      let src;
      if (openWorldStage || (stageIndex === -1 && this.activeOpenWorldId != null)) {
        this.stageIdx = -1;
        src = openWorldStage || (fromCheckpoint && this.stage && this.stage.isOpenWorld
          ? this.stage
          : window.NOPANG_OPENWORLD.getStageByWorldId(this.activeOpenWorldId || 1));
        this.activeOpenWorldId = src.worldId;
      } else {
        this.activeOpenWorldId = null;
        this.stageIdx = stageIndex;
        src = STAGES[stageIndex];
      }
      this.stage = src;
      this.grid = src.grid.map(row => row.slice());
      this.stageTimeLeft = fromCheckpoint ? Math.max(this.stageTimeLeft, 180) : src.timeLimit;

      this.wonderActive = false;
      this.wonderTimer = 0;
      this.frenzyTimer = 0;
      this.dawnBladeTimer = 0;
      this.bossActive = false;
      this.bossDefeated = false;
      this.boss = null;
      this.bossBreathBeam = null;
      this.bossHazards = [];
      this.bossLasers = [];
      this.princessFreed = false;
      this.princessDawnTimer = 0;
      this.projectiles = [];
      this.tempUpdrafts = [];
      this.drops = [];
      this.particles = [];
      this.blockBumps = [];
      this.crumbleStates.clear();
      this.bellPadTimers.clear();
      this.hitCombo = 0;
      this.hitComboTimer = 0;
      this._cmdHistory = [];
      this.stageParryCount = 0;
      this._stageStartScore = this.rpg.score;
      this._stageStartGold = this.rpg.gold;
      this._stageCleared = false;
      this._goalClearTimer = 0;
      if (this._bossClearTimer) {
        clearTimeout(this._bossClearTimer);
        this._bossClearTimer = null;
      }
      this.slowMoTimer = 0;
      this.timeScale = 1.0;
      this.vfx.clear();

      if (!fromCheckpoint) {
        this.checkpointReached = false;
        this.doors = src.doors.map(d => ({ ...d, w: 76, h: 98 }));
        this.shrines = src.shrines.map(s => ({ ...s, used: false, w: 60, h: 92 }));
        this.chests = src.chests.map(c => ({ ...c, opened: false, w: 54, h: 48 }));
        this.coins = src.coins.map(([tx, ty]) => ({
          x: tx * TILE_SIZE + 14, y: ty * TILE_SIZE + 14, w: 36, h: 36,
          taken: false, bobOffset: Math.random() * Math.PI * 2
        }));
        this.starShard = src.starShard ? {
          ...src.starShard, w: 40, h: 40, taken: !!this.rpg.starShards[stageIndex]
        } : null;
        this.wonderFlower = src.wonderFlower ? {
          x: src.wonderFlower.x, y: src.wonderFlower.y, w: 58, h: 58, taken: false
        } : null;
        this.wonderSeed = src.wonderSeed ? {
          x: src.wonderSeed.x, y: src.wonderSeed.y, w: 52, h: 52, taken: !!this.rpg.wonderSeeds[stageIndex]
        } : null;

        if (src.scrollMode === 'open' && src.openWorld) {
          this.openSecrets = (src.secrets || []).map(s => ({ ...s }));
          this.openCheckpoints = (src.checkpoints || []).map(cp => ({ ...cp }));
          this.activeCheckpointPos = null;
          this.openTrail = [];
          this.openTrailTimer = 0;
          this.openSaveTimer = 0;
          this._openExitHintCd = 0;
          this._initOpenWorldFogAndBg(src);
        } else {
          this.openSecrets = [];
          this.openCheckpoints = [];
          this.activeCheckpointPos = null;
          this.openFogCanvas = null;
          this.openExplored = null;
        }
      }

      this.pendulums = (src.pendulums || []).map(pn => ({ ...pn }));
      this.enemies = src.enemies.map((e, i) => this._createEnemy(e.type, e.x * TILE_SIZE, e.y * TILE_SIZE, i));

      const spawnPt = (fromCheckpoint && src.scrollMode === 'open' && this.activeCheckpointPos)
        ? this.activeCheckpointPos
        : ((fromCheckpoint && src.checkpoint) ? src.checkpoint : src.spawn);
      const armor = this.getArmor();
      const activeRune = this.overworld ? this.overworld.equippedBadgeId : 'wind';
      this._bloodKills = 0;
      if (activeRune === 'hellfire' && !fromCheckpoint) {
        this.rpg.magicCount = Math.max(this.rpg.magicCount, 8);
      }
      this.player = {
        x: spawnPt.x,
        y: spawnPt.y,
        w: 44,
        h: 72,
        standH: 72,
        crouchH: 44,
        isCrouching: false,
        vx: 0,
        vy: 0,
        facing: 1,
        onGround: false,
        onOneWayTime: 0,
        dropThroughTimer: 0,
        coyote: 0,
        jumpBuffer: 0,
        airJumpsLeft: 0,
        hp: armor.maxHp,
        maxHp: armor.maxHp,
        silverShield: activeRune === 'aegis',
        invuln: 0,
        magicCooldown: 0,
        specialCooldown: 0,
        comboStep: 0,
        comboWindow: 0,
        slashTimer: 0,
        slashCooldown: 0,
        slashBuffer: 0,
        whirlwindTicks: 0,
        activeSkill: null,
        diveSlamActive: false,
        slashHitSet: new Set(),
        isGuarding: false,
        justGuardTimer: 0,
        parryCooldown: 0,
        guardExpand: 0,
        parryBuffTimer: 0,
        animTime: 0,
        stepDustTimer: 0,
        afterimageTimer: 0,
        scaleX: 1,
        scaleY: 1,
        shieldFlash: 0
      };

      if (this.stageModes) this.stageModes.initStage(src);

      // Initialize Camera
      const isVertScroll = src.scrollMode === 'vertical' || src.scrollMode === 'descent';
      const isOpenScroll = src.scrollMode === 'open';
      if (isOpenScroll) {
        this.camX = clamp(this.player.x - VW * 0.4, 0, Math.max(0, src.width * TILE_SIZE - VW));
        this.camY = clamp(this.player.y - VH * 0.55, 0, Math.max(0, src.height * TILE_SIZE - VH));
      } else if (isVertScroll) {
        this.camX = clamp(this.player.x - VW * 0.5, 0, Math.max(0, src.width * TILE_SIZE - VW));
        this.camY = clamp(this.player.y - VH * 0.52, 0, Math.max(0, src.height * TILE_SIZE - VH));
      } else {
        this.camX = 0;
        this.camY = 48;
      }

      // Build multi-layer interactive parallax background for classic stages (open worlds use 3-layer open BG!)
      if (this.parallax) {
        if (isOpenScroll) {
          this.parallax.L = null;
        } else {
          try { this.parallax.buildStage(src, this.images); } catch (e) { console.warn('parallax build failed', e); this.parallax.L = null; }
        }
      }
      this._initMiniPets();

      // Pre-bake static minimap offscreen canvas
      this._bakeStaticMinimap();

      // Update wrap classes for mobile responsive CSS
      const wrap = document.getElementById('stage-wrap');
      if (wrap) {
        wrap.classList.toggle('vertical-stage', isVertScroll);
        wrap.classList.toggle('open-stage', isOpenScroll);
        wrap.classList.remove('boss-active');
      }

      this.state = 'playing';
      this._hideAllOverlays();
      const modeMeta = window.NOPANG_STAGE_MODES && src.stageMode ? window.NOPANG_STAGE_MODES.STAGE_MODE_META[src.stageMode] : null;
      const modePrefix = (modeMeta && src.stageMode !== 'classic_action') ? `[${modeMeta.icon} ${modeMeta.label}] ` : '';
      this._showBanner(`${src.code} — ${src.name}`, `${modePrefix}${src.mechanicHint || src.introQuote}`, 4.2);
      if (this.pets.length > 0) {
        const lastPet = this.pets[this.pets.length - 1];
        const info = STORY.PET_INFO[lastPet.id];
        if (info) this._showPetToast(info.quotes.enter, 3.8);
      }
      this.audio.startBgm(src.bgm);
      this._syncHud();
    }

    _initMiniPets() {
      this.pets = this.rpg.pets.map(id => ({
        id,
        x: this.player.x,
        y: this.player.y,
        facing: 1,
        attackTimer: 1.0 + Math.random() * 0.8,
        attackAnim: 0,
        guardCooldown: 0,
        warnTimer: 0,
        dashTarget: null,
        dashTimer: 0
      }));
      this._snapPetsToFormation();
    }

    _snapPetsToFormation() {
      if (!this.player || !this.pets.length) return;
      const p = this.player;
      for (const pet of this.pets) {
        if (pet.id === 'belli') {
          pet.x = p.x + p.w / 2 - p.facing * 54;
          pet.y = p.y - 8;
        } else if (pet.id === 'bony') {
          pet.x = p.x + p.w / 2 - p.facing * 42;
          pet.y = p.y + p.h - 20;
        } else if (pet.id === 'lulu') {
          pet.x = p.x + p.w / 2 + p.facing * 20;
          pet.y = p.y - 44;
        }
      }
    }

    _showPetToast(text, dur = 2.8) {
      if (!text) return;
      this.petToastText = text;
      this.petToastTimer = dur;
      this.petToastCooldown = 5.5;
      const el = document.getElementById('pet-toast');
      if (el) {
        el.textContent = text;
        el.classList.remove('hidden');
      }
    }

    _createEnemy(type, x, y, id) {
      const specs = {
        imp:            { w: 48, h: 54, hp: 2, speed: 125, gold: 12, score: 150, canStomp: true,  shoots: false },
        skeleton:       { w: 52, h: 66, hp: 3, speed: 95,  gold: 18, score: 250, canStomp: true,  shoots: false },
        cultist:        { w: 48, h: 64, hp: 3, speed: 72,  gold: 20, score: 260, canStomp: true,  shoots: true, bloodCurse: true },
        ghoul:          { w: 54, h: 42, hp: 2, speed: 175, gold: 16, score: 220, canStomp: true,  lowCrawler: true },
        gargoyle:       { w: 58, h: 56, hp: 3, speed: 135, gold: 22, score: 300, canStomp: true,  flying: true, shoots: false },
        brute:          { w: 64, h: 76, hp: 6, speed: 75,  gold: 35, score: 500, canStomp: false, shoots: true },
        shield_templar: { w: 56, h: 72, hp: 5, speed: 78,  gold: 28, score: 380, canStomp: true,  frontShield: true },
        blood_bat:      { w: 50, h: 40, hp: 2, speed: 155, gold: 15, score: 200, canStomp: true,  flying: true, diveBat: true },
        storm_wyvern:   { w: 66, h: 58, hp: 4, speed: 130, gold: 30, score: 420, canStomp: true,  flying: true, shoots: true, spreadShot: true },
        thunder_turret: { w: 46, h: 58, hp: 3, speed: 0,   gold: 24, score: 320, canStomp: false, flying: true, turret: true },
        sky_lancer:     { w: 56, h: 56, hp: 4, speed: 120, gold: 28, score: 380, canStomp: true,  flying: true, lancer: true },
        abyss_jelly:    { w: 54, h: 56, hp: 3, speed: 68,  gold: 22, score: 300, canStomp: true,  flying: true, jelly: true },
        blood_angler:   { w: 62, h: 48, hp: 4, speed: 92,  gold: 26, score: 360, canStomp: true,  flying: true, angler: true },
        coral_spitter:  { w: 48, h: 54, hp: 3, speed: 0,   gold: 20, score: 280, canStomp: true,  shoots: true, lobInk: true },
        clockwork_saw:  { w: 54, h: 54, hp: 4, speed: 205, gold: 26, score: 360, canStomp: false, saw: true },
        slag_bomber:    { w: 50, h: 56, hp: 3, speed: 95,  gold: 24, score: 330, canStomp: true,  shoots: true, bomber: true },
        forge_golem:    { w: 70, h: 80, hp: 7, speed: 64,  gold: 40, score: 560, canStomp: false, golem: true },
        frost_wraith:   { w: 52, h: 58, hp: 3, speed: 112, gold: 25, score: 350, canStomp: true,  flying: true, wraith: true },
        ice_bomber:     { w: 56, h: 48, hp: 3, speed: 125, gold: 24, score: 340, canStomp: true,  flying: true, iceDropper: true },
        frost_wendigo:  { w: 68, h: 78, hp: 6, speed: 82,  gold: 38, score: 520, canStomp: false, wendigo: true, fireWeakness: true },
        void_blinker:   { w: 54, h: 66, hp: 4, speed: 90,  gold: 32, score: 440, canStomp: true,  blinker: true },
        astral_orbiter: { w: 56, h: 56, hp: 4, speed: 88,  gold: 30, score: 420, canStomp: false, flying: true, orbiter: true },
        void_archon:    { w: 66, h: 82, hp: 7, speed: 74,  gold: 44, score: 620, canStomp: false, archon: true },
        w2_wyrmling:    { w: 54, h: 48, hp: 2, speed: 155, gold: 18, score: 240, canStomp: true,  flying: true, diveBat: true },
        w2_harpy:       { w: 56, h: 58, hp: 3, speed: 132, gold: 22, score: 290, canStomp: true,  flying: true, shoots: true, spreadShot: true },
        w2_wisp:        { w: 52, h: 54, hp: 3, speed: 78,  gold: 22, score: 300, canStomp: true,  flying: true, jelly: true },
        w2_gargoyle:    { w: 58, h: 62, hp: 4, speed: 112, gold: 24, score: 330, canStomp: true,  lowCrawler: true },
        w2_zealot:      { w: 52, h: 66, hp: 3, speed: 74,  gold: 24, score: 320, canStomp: true,  shoots: true, bloodCurse: true },
        w3_mariner:     { w: 56, h: 68, hp: 4, speed: 84,  gold: 24, score: 320, canStomp: true,  shoots: false },
        w3_puffer:      { w: 54, h: 54, hp: 3, speed: 76,  gold: 22, score: 300, canStomp: true,  flying: true, shoots: true, spreadShot: true },
        w3_crab:        { w: 64, h: 54, hp: 5, speed: 94,  gold: 28, score: 360, canStomp: false, frontShield: true },
        w3_siren:       { w: 52, h: 64, hp: 3, speed: 98,  gold: 25, score: 340, canStomp: true,  flying: true, shoots: true },
        w3_eel:         { w: 56, h: 50, hp: 3, speed: 162, gold: 24, score: 330, canStomp: true,  lowCrawler: true },
        w4_cinder_imp:  { w: 48, h: 54, hp: 2, speed: 122, gold: 20, score: 260, canStomp: true,  shoots: true, bomber: true },
        w4_automaton:   { w: 58, h: 70, hp: 5, speed: 108, gold: 28, score: 380, canStomp: true,  frontShield: true },
        w4_salamander:  { w: 62, h: 46, hp: 4, speed: 148, gold: 26, score: 350, canStomp: true,  lowCrawler: true },
        w4_hellbat:     { w: 54, h: 52, hp: 3, speed: 158, gold: 24, score: 330, canStomp: true,  flying: true, diveBat: true },
        w4_slag_horror: { w: 60, h: 54, hp: 4, speed: 76,  gold: 26, score: 360, canStomp: false, shoots: true, bomber: true },
        w5_draugr:      { w: 54, h: 68, hp: 4, speed: 96,  gold: 26, score: 350, canStomp: true,  shoots: true },
        w5_direwolf:    { w: 60, h: 48, hp: 3, speed: 178, gold: 26, score: 360, canStomp: true,  lowCrawler: true },
        w5_spider:      { w: 58, h: 48, hp: 3, speed: 118, gold: 26, score: 350, canStomp: true,  shoots: true, fireWeakness: true },
        w5_lich:        { w: 52, h: 68, hp: 4, speed: 72,  gold: 28, score: 380, canStomp: true,  shoots: true, bloodCurse: true },
        w5_beetle:      { w: 60, h: 52, hp: 5, speed: 144, gold: 28, score: 380, canStomp: false, frontShield: true },
        w6_crawler:     { w: 58, h: 52, hp: 4, speed: 168, gold: 30, score: 400, canStomp: true,  lowCrawler: true },
        w6_archer:      { w: 54, h: 66, hp: 4, speed: 86,  gold: 32, score: 430, canStomp: true,  flying: true, shoots: true },
        w6_hound:       { w: 60, h: 50, hp: 4, speed: 158, gold: 30, score: 410, canStomp: true,  blinker: true },
        w6_priest:      { w: 54, h: 68, hp: 5, speed: 70,  gold: 34, score: 460, canStomp: true,  shoots: true, bloodCurse: true },
        w6_blade:       { w: 48, h: 66, hp: 4, speed: 136, gold: 32, score: 440, canStomp: false, flying: true, lancer: true }
      };
      const sp = specs[type] || specs.imp;
      const hpMult = (this.stage && this.stage.enemyHpScale) ? this.stage.enemyHpScale : 1;
      const scaledHp = Math.max(1, Math.round(sp.hp * hpMult));
      return {
        id, type,
        x, y: sp.flying ? y : y - sp.h + TILE_SIZE,
        baseX: x,
        baseY: y,
        w: sp.w, h: sp.h,
        vx: -sp.speed, vy: 0,
        facing: -1,
        hp: scaledHp, maxHp: scaledHp,
        speed: sp.speed,
        gold: sp.gold, score: sp.score,
        canStomp: sp.canStomp,
        flying: !!sp.flying,
        shoots: !!sp.shoots,
        bloodCurse: !!sp.bloodCurse,
        lowCrawler: !!sp.lowCrawler,
        frontShield: !!sp.frontShield,
        diveBat: !!sp.diveBat,
        spreadShot: !!sp.spreadShot,
        turret: !!sp.turret,
        lancer: !!sp.lancer,
        jelly: !!sp.jelly,
        angler: !!sp.angler,
        lobInk: !!sp.lobInk,
        saw: !!sp.saw,
        bomber: !!sp.bomber,
        golem: !!sp.golem,
        wraith: !!sp.wraith,
        iceDropper: !!sp.iceDropper,
        wendigo: !!sp.wendigo,
        fireWeakness: !!sp.fireWeakness,
        blinker: !!sp.blinker,
        orbiter: !!sp.orbiter,
        archon: !!sp.archon,
        seed: Math.random() * 12,
        chargeTimer: 0,
        lungeTimer: 0,
        shockActive: false,
        blinkTelegraph: 0,
        blinkCooldown: 2.2 + Math.random() * 1.4,
        attackWindup: 0,
        breathTimer: 0,
        dyingExplosionTimer: 0,
        rewarded: false,
        reversed: false,
        shootTimer: 1.5 + Math.random() * 1.1,
        telegraphTimer: 0,
        telegraphDuration: 0.48,
        stunTimer: 0,
        hurtTimer: 0,
        alive: true,
        animTime: Math.random() * 6
      };
    }

    // === 4 BOSSES SPAWN & DYNAMIC PHASE GEMS ===
    _spawnBoss(skipDialogue = false) {
      if (this.bossActive || this.bossDefeated) return;
      this.bossActive = true;
      const st = this.stage;
      const sp = st.bossSpawn;

      // Stage 3 vertical dome: seal central entry floor (tx=11..14, ty=9) cleanly AFTER player has landed!
      if (st.scrollMode === 'vertical' && st.id === 3) {
        for (let tx = 11; tx <= 14; tx++) this.grid[9][tx] = 8;
      }

      const isAirShooterBoss = st.stageMode === 'wyvern_shooter' || (st.scrollMode === 'open' && (st.bossLayer === 'sky' || st.bossLayer === 'water'));
      const dims = {
        valtor:    { w: 148, h: 178, visW: 248, visH: 242, flying: isAirShooterBoss, baseScale: 1.08 },
        morgoth:   { w: 156, h: 190, visW: 260, visH: 256, flying: isAirShooterBoss, baseScale: 1.08 },
        lunaris:   { w: 162, h: 176, visW: 260, visH: 248, flying: true,             baseScale: 1.08 },
        malakor:   { w: 176, h: 224, visW: 288, visH: 286, flying: isAirShooterBoss, baseScale: 1.08 },
        carmine:   { w: 184, h: 214, visW: 304, visH: 332, flying: isAirShooterBoss, baseScale: 1.00 },
        azrakal:   { w: 204, h: 196, visW: 332, visH: 312, flying: true,             baseScale: 1.00 },
        kraken:    { w: 204, h: 208, visW: 326, visH: 326, flying: isAirShooterBoss, baseScale: 1.00 },
        hephaisto: { w: 194, h: 218, visW: 316, visH: 336, flying: isAirShooterBoss, baseScale: 1.00 },
        bergar:    { w: 206, h: 198, visW: 336, visH: 316, flying: isAirShooterBoss, baseScale: 1.00 },
        astral:    { w: 202, h: 224, visW: 330, visH: 350, flying: true,             baseScale: 1.00 }
      }[st.bossType] || { w: 184, h: 214, visW: 304, visH: 324, flying: isAirShooterBoss, baseScale: 1.00 };

      this.bossHazards = [];
      this.bossLasers = [];
      this.boss = {
        type: st.bossType,
        name: st.bossName,
        x: sp.x,
        y: st.scrollMode === 'open'
          ? (dims.flying ? sp.y - dims.h * 0.5 : sp.y - dims.h)
          : (isAirShooterBoss ? Math.min(sp.y, 240) : (dims.flying ? Math.min(sp.y, 250) : sp.y - dims.h)),
        baseW: dims.w,
        baseH: dims.h,
        visW: dims.visW,
        visH: dims.visH,
        w: dims.w,
        h: dims.h,
        renderScale: dims.baseScale,
        targetScale: dims.baseScale,
        flying: dims.flying,
        vx: 0, vy: 0,
        facing: -1,
        hp: st.bossMaxHp,
        maxHp: st.bossMaxHp,
        phase: 1,
        maxPhases: st.bossPhases || 2,
        phaseInvuln: 0,
        aiState: 'stalk',
        aiTimer: 1.35,
        dashTimer: 0,
        diveTimer: 0,
        diveWait: 0,
        telegraphTimer: 0,
        telegraphDuration: 0.52,
        telegraphKind: null,
        stunTimer: 0,
        hurtTimer: 0,
        alive: true,
        animTime: 0
      };
      this.bossTrailHp = st.bossMaxHp;

      // Dynamically build phase gem markers in #boss-gems (1 gem at 50% for 2P; 2 gems at 33.3% & 66.7% for 3P)
      const gemBox = document.getElementById('boss-gems');
      if (gemBox) {
        gemBox.innerHTML = '';
        const thresholds = this.boss.maxPhases === 3 ? [33.3, 66.7] : [50];
        thresholds.forEach(th => {
          const d = document.createElement('div');
          d.className = 'boss-gem';
          d.dataset.threshold = String(th);
          d.style.left = `${th}%`;
          gemBox.appendChild(d);
        });
      }

      const wrap = document.getElementById('stage-wrap');
      if (wrap) wrap.classList.add('boss-active');

      this.audio.play('boss_roar', 0.85);
      this.audio.startBgm(st.bossBgm || 'boss_mid');
      this._shake(0.55, 11);

      const dlg = STORY.BOSS_DIALOGUES[st.bossType];
      if (!skipDialogue && dlg && dlg.intro) {
        this.startCutscene({
          mode: 'compact',
          entries: dlg.intro,
          onComplete: () => {
            this.state = 'playing';
            this._hideAllOverlays();
            if (st.bossType === 'malakor' && this.pets.length > 0) {
              this._showPetToast(STORY.PET_INFO[this.pets[0].id].quotes.boss, 3.5);
            }
          }
        });
      }
      this._syncHud();
    }

    _hideAllOverlays() {
      ['overlay-title', 'overlay-shop', 'overlay-pause', 'overlay-stage-clear', 'overlay-gameover', 'overlay-victory', 'overlay-worldmap', 'overlay-cutscene', 'overlay-cinematic', 'overlay-overworld']
        .forEach(id => {
          const el = document.getElementById(id);
          if (el) el.classList.add('hidden');
        });
      const showHud = this.state === 'playing' || (this.state === 'cutscene' && this.cutscene && this.cutscene.mode === 'compact');
      ['hud', 'touch-controls', 'minimap-hud'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.toggle('hidden', !showHud);
      });
      const petHud = document.getElementById('pet-hud');
      if (petHud) petHud.classList.toggle('hidden', !showHud || this.pets.length === 0);
      if (!showHud) {
        const pt = document.getElementById('pet-toast');
        if (pt) pt.classList.add('hidden');
        const mh = document.getElementById('world-mechanic-hud');
        if (mh) mh.classList.add('hidden');
      }
    }

    _showBanner(title, sub, duration = 3.4) {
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
      this.maxCombo = Math.max(this.maxCombo, this.hitCombo);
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
          kind: 'gold', value: each, x, y, w: 30, h: 30,
          vx: (Math.random() - 0.5) * 260,
          vy: -260 - Math.random() * 190, life: 10
        });
      }
    }

    _spawnPotionDrop(x, y, healAmount = 3) {
      this.drops.push({
        kind: 'potion', healAmount, x, y, w: 38, h: 38,
        vx: (Math.random() - 0.5) * 90, vy: -300, life: 16
      });
    }

    // === SHOP & TAVERN WITH STAGE-LOCKED TIERS & SHOP BGM ===
    openShop(door) {
      this.state = 'shop';
      this._prevBgmBeforeShop = this.audio.bgmMode;
      this.audio.play('block', 0.5);
      this.audio.startBgm('shop', 0.35);

      const modal = document.getElementById('overlay-shop');
      const titleEl = document.getElementById('shop-title');
      const quoteEl = document.getElementById('shop-quote');
      const listEl = document.getElementById('shop-items');
      if (!modal || !listEl) return;

      const stageQuotes = STORY.SHOP_QUOTES[this.stage.id] || STORY.SHOP_QUOTES[1];
      titleEl.textContent = `🚪 ${door.label}`;
      quoteEl.textContent = stageQuotes[door.type] || stageQuotes.blacksmith;

      const maxT = this.stage.shopMaxTier || { sword: 3, shield: 3, armor: 3, boots: 3 };
      const items = [];
      if (door.type === 'blacksmith' || door.type === 'arcane') {
        const addGear = (icon, catalog, curTier, limitTier, onBuy) => {
          const next = catalog[curTier];
          if (!next) return;
          const locked = next.tier > limitTier;
          items.push({
            icon, name: next.name,
            desc: locked ? `${next.desc} (🔒 다음 구역 대장간에서 해금)` : next.desc,
            price: next.price, locked,
            action: onBuy
          });
        };
        addGear('⚔️', GEAR_CATALOG.swords,  this.rpg.swordTier,  maxT.sword,  () => { this.rpg.swordTier++; });
        addGear('🛡️', GEAR_CATALOG.shields, this.rpg.shieldTier, maxT.shield, () => { this.rpg.shieldTier++; });
        addGear('🧥', GEAR_CATALOG.armors,  this.rpg.armorTier,  maxT.armor,  () => {
          this.rpg.armorTier++;
          this.player.maxHp = this.getArmor().maxHp;
          this.player.hp = this.player.maxHp;
        });
        addGear('👢', GEAR_CATALOG.boots,   this.rpg.bootsTier,  maxT.boots,  () => { this.rpg.bootsTier++; });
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
        row.className = 'shop-row' + (item.locked ? ' locked' : '');
        const canAfford = this.rpg.gold >= item.price && !item.disabled && !item.locked;
        const btnLabel = item.locked ? '🔒 미해금' : (item.disabled ? '가득 참' : `${item.price} G`);
        row.innerHTML = `
          <div class="shop-row-info">
            <span class="shop-ico">${item.icon}</span>
            <div>
              <div class="shop-name">${item.name}</div>
              <div class="shop-desc">${item.desc}</div>
            </div>
          </div>
          <button class="shop-buy-btn" ${canAfford ? '' : 'disabled'}>${btnLabel}</button>
        `;
        row.querySelector('button').onclick = () => {
          if (this.rpg.gold < item.price || item.disabled || item.locked) return;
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
      const restore = this.wonderActive ? 'wonder' : (this.bossActive ? (this.stage.bossBgm || 'boss_mid') : this.stage.bgm);
      this.audio.startBgm(restore, 0.35);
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

    // === CAMPAIGN WORLD PROGRESS MAP (OR OPEN-WORLD FULL EXPLORATION MAP!) ===
    toggleWorldMap() {
      const ov = document.getElementById('overlay-worldmap');
      if (!ov) return;
      if (this.state === 'worldmap') {
        ov.classList.add('hidden');
        this.state = this.prevStateBeforeMap || 'playing';
      } else if (this.state === 'playing') {
        this.prevStateBeforeMap = this.state;
        this.state = 'worldmap';
        const cvs = document.getElementById('worldmap-canvas');
        const titleEl = ov.querySelector('h2');
        const sumEl = document.getElementById('worldmap-summary');
        if (this.stage && this.stage.scrollMode === 'open') {
          if (titleEl) {
            const fm = window.NOPANG_OPENWORLD ? window.NOPANG_OPENWORLD.FORMAT_META[this.stage.openWorld.format] : null;
            titleEl.textContent = `🗺 ${this.stage.code} · ${this.stage.name} ${fm ? `[${fm.short} ${fm.label}]` : ''}`;
          }
          if (cvs) {
            cvs.width = 720;
            cvs.height = this.stage.height === 72 ? 260 : 216;
            this._renderOpenWorldFullMap(cvs);
          }
          if (sumEl) {
            const ow = this.stage.openWorld;
            const pct = Math.round((this.openExploredCount / Math.max(1, ow.fogW * ow.fogH)) * 100);
            const chOpen = this.chests.filter(c => c.opened).length;
            const secFound = this.openSecrets.filter(s => s.found).length;
            const sub = this.stageModes ? this.stageModes.openSubMode : 'ground';
            const mMeta = window.NOPANG_OPENWORLD ? window.NOPANG_OPENWORLD.MODE_META[sub] : { icon: '⚔', label: '지상' };
            sumEl.innerHTML = `
              <span>🧭 탐험률: <b style="color:#38f5ff">${pct}%</b> (${mMeta.icon} ${mMeta.label})</span>
              <span>💰 보물상자: <b style="color:#ffd86b">${chOpen}/${this.chests.length}</b> · ❓ 히든: <b style="color:#f0abfc">${secFound}/${this.openSecrets.length}</b></span>
              <span>💀 보스: <b style="color:${this.bossDefeated ? '#7ef7b2' : '#ff6b81'}">${this.bossDefeated ? '처치 완료!' : '생존 (처치 필요)'}</b></span>
              <span>🚪 출구: <b style="color:${this.bossDefeated ? '#7ef2ff' : '#fca5a5'}">${this.bossDefeated ? '개방됨 — 출구로 이동!' : '봉인됨 (보스 처치 시 개방)'}</b></span>
              <span style="grid-column:1/-1; font-size:11px; color:#cbd5e1;">범례: ⬜ 현재 화면 · 🔷 이동 방향/경로 · 💰 보물 · ❓/✨ 히든 · 💀 보스 · 🚪 출구 · 🛒 상점 · ⛪ 성소 · 🚩 체크포인트 · 🌪 바람기둥</span>
            `;
          }
          ov.classList.remove('hidden');
          return;
        }
        if (titleEl) titleEl.textContent = '🗺 원더 대륙 공주 구출 진행 지도';
        if (cvs) { cvs.width = 680; cvs.height = 270; }
        this._renderWorldMapCanvas(cvs);
        if (sumEl) {
          const wid = (this.stage && this.stage.worldId) ? this.stage.worldId : 1;
          const wp = this.worldProgress;
          const worldStages = (wp && typeof wp.getWorldStages === 'function')
            ? wp.getWorldStages(wid)
            : STAGES.filter(s => (s.worldId || 1) === wid);
          const worldTotalStages = worldStages.length || 6;
          const worldClearedCount = worldStages.filter(st => {
            const gIdx = STAGES.indexOf(st);
            const s0 = (wp && typeof wp.getStageStars === 'function') ? !!wp.getStageStars(st.code)[0] : false;
            return s0 || (gIdx >= 0 && !!this.rpg.stagesCleared[gIdx]);
          }).length;
          const worldMaxStars = worldTotalStages * 3;
          const worldStars = (wp && typeof wp.getWorldStarCount === 'function')
            ? wp.getWorldStarCount(wid)
            : worldClearedCount;
          const totalMaxStars = STAGES.length * 3;
          const totalStars = (wp && typeof wp.getTotalStarCount === 'function')
            ? wp.getTotalStarCount()
            : this.rpg.stagesCleared.filter(Boolean).length;
          const petsStr = this.rpg.pets.length
            ? this.rpg.pets.map(p => (STORY.PET_INFO[p] ? STORY.PET_INFO[p].name : p)).join(' · ')
            : '아직 없음 (보스 정화 시 영입)';
          sumEl.innerHTML = `
            <span>📍 현재 위치: <b style="color:#38f5ff">${this.stage.code} ${this.stage.name}</b></span>
            <span>🗺️ ${wid}세계 진행: <b style="color:#ffd86b">${worldClearedCount}/${worldTotalStages} 스테이지 · ★ ${worldStars}/${worldMaxStars}</b></span>
            <span>🌟 전체 누적 별: <b style="color:#ffe066">★ ${totalStars}/${totalMaxStars}</b></span>
            <span>🐾 정화 수호자: <b style="color:#ffd86b">${petsStr}</b></span>
          `;
        }
        ov.classList.remove('hidden');
      }
    }

    _renderWorldMapCanvas(canvas) {
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      // Dark Gothic Parchment / Abyss Sky Background
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, '#130c21');
      bg.addColorStop(0.55, '#1d1026');
      bg.addColorStop(1, '#2d0c18');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      const wid = (this.stage && this.stage.worldId) ? this.stage.worldId : 1;
      const wp = this.worldProgress;
      const rawStages = (wp && typeof wp.getWorldStages === 'function')
        ? wp.getWorldStages(wid)
        : STAGES.filter(s => (s.worldId || 1) === wid);
      const worldStages = rawStages.length ? rawStages : STAGES.slice(0, 6);

      // World Header Bar
      const worldMeta = (window.NOPANG_WORLDS && Array.isArray(window.NOPANG_WORLDS.WORLDS))
        ? window.NOPANG_WORLDS.WORLDS.find(w => w.id === wid)
        : null;
      const worldTitle = worldMeta ? `WORLD ${wid} · ${worldMeta.name}` : `WORLD ${wid}`;
      const wStars = (wp && typeof wp.getWorldStarCount === 'function') ? wp.getWorldStarCount(wid) : 0;
      const wMaxStars = worldStages.length * 3;
      ctx.save();
      ctx.fillStyle = 'rgba(255, 216, 107, 0.92)';
      ctx.font = `bold ${H > 200 ? 13 : 11}px "Malgun Gothic", sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(`🗺️ ${worldTitle}`, 14, H > 200 ? 10 : 6);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#ffe066';
      ctx.fillText(`★ ${wStars} / ${wMaxStars}`, W - 14, H > 200 ? 10 : 6);
      ctx.restore();

      const count = worldStages.length;
      const marginX = W * 0.095;
      const spanX = W - marginX * 2;
      const yFracs = H > 200
        ? [0.56, 0.43, 0.58, 0.42, 0.56, 0.40]
        : [0.54, 0.46, 0.55, 0.46, 0.54, 0.45];

      const nodes = worldStages.map((st, idx) => {
        const globalIdx = STAGES.indexOf(st);
        const starArr = (wp && typeof wp.getStageStars === 'function')
          ? wp.getStageStars(st.code)
          : [globalIdx >= 0 && !!this.rpg.stagesCleared[globalIdx], false, false];
        const starCount = starArr.filter(Boolean).length;
        const isCurrent = this.stage ? (st.code === this.stage.code) : (globalIdx === this.stageIdx);
        const isCleared = !!starArr[0] || (globalIdx >= 0 && !!this.rpg.stagesCleared[globalIdx]);
        const isUnlocked = (wp && typeof wp.isStageUnlocked === 'function')
          ? wp.isStageUnlocked(st)
          : (isCleared || isCurrent || globalIdx <= this.stageIdx);
        const icon = st.isFinalWorldBoss ? '👑' : (st.hasBoss ? '⚔' : (st.scrollMode === 'vertical' ? '🗼' : '🏰'));
        const shortName = st.name && st.name.length > 8 ? st.name.slice(0, 7) + '…' : (st.name || st.code);
        return {
          x: marginX + (count > 1 ? (spanX * idx) / (count - 1) : spanX / 2),
          y: H * yFracs[idx % yFracs.length],
          code: st.code,
          name: shortName,
          icon,
          starArr,
          starCount,
          isCurrent,
          isCleared,
          isUnlocked
        };
      });

      // Connecting Route Paths
      for (let i = 0; i < nodes.length - 1; i++) {
        const a = nodes[i], b = nodes[i + 1];
        const done = a.isCleared;
        ctx.save();
        ctx.strokeStyle = done ? '#ffd84d' : 'rgba(148, 128, 178, 0.45)';
        ctx.lineWidth = done ? 4 : 2.5;
        if (!done) ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        ctx.restore();
      }

      // Draw each stage node
      const r = H > 200 ? 22 : 15;
      nodes.forEach((n) => {
        if (n.isCurrent) {
          ctx.save();
          ctx.fillStyle = 'rgba(56, 245, 255, 0.28)';
          ctx.beginPath(); ctx.arc(n.x, n.y, r + 10, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = n.isCurrent ? '#0f3b4d' : (n.isCleared ? '#3b2b10' : (n.isUnlocked ? '#1b1426' : '#120d1a'));
        ctx.strokeStyle = n.isCurrent ? '#38f5ff' : (n.isCleared ? '#ffd84d' : (n.isUnlocked ? '#715b8c' : '#423556'));
        ctx.lineWidth = n.isCurrent ? 3.5 : 2.2;
        ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        ctx.fillStyle = n.isUnlocked || n.isCurrent || n.isCleared ? '#f8fafc' : '#7b6b94';
        ctx.font = `${H > 200 ? 18 : 13}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(n.icon, n.x, n.y + 1);

        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = n.isCurrent ? '#7ef2ff' : (n.isCleared ? '#ffd84d' : '#cfc2e0');
        ctx.font = `bold ${H > 200 ? 11.5 : 10}px "Malgun Gothic", sans-serif`;
        ctx.fillText(n.code, n.x, n.y + r + (H > 200 ? 15 : 12));

        const starStr = n.starArr.map(ok => ok ? '★' : '☆').join('');
        ctx.fillStyle = n.starCount > 0 ? '#ffe066' : '#6e5e87';
        ctx.font = `${H > 200 ? 11.5 : 9.5}px sans-serif`;
        ctx.fillText(starStr, n.x, n.y + r + (H > 200 ? 29 : 23));

        if (H > 200) {
          ctx.fillStyle = '#a89bc2';
          ctx.font = '10px "Malgun Gothic", sans-serif';
          ctx.fillText(n.name, n.x, n.y + r + 43);
        }

        if (n.isCurrent) {
          ctx.fillStyle = '#38f5ff';
          ctx.font = `900 ${H > 200 ? 10.5 : 9}px "Malgun Gothic", sans-serif`;
          ctx.fillText('▼ NOW HERE', n.x, n.y - r - (H > 200 ? 8 : 5));
        } else if (n.isCleared) {
          ctx.fillStyle = '#ffd84d';
          ctx.font = `900 ${H > 200 ? 10 : 8.5}px "Malgun Gothic", sans-serif`;
          ctx.fillText(`✓ ${n.starCount}★`, n.x, n.y - r - (H > 200 ? 7 : 5));
        } else if (!n.isUnlocked) {
          ctx.fillStyle = '#8b7aa3';
          ctx.font = `${H > 200 ? 10 : 8.5}px sans-serif`;
          ctx.fillText('🔒', n.x, n.y - r - (H > 200 ? 7 : 5));
        }
      });
    }

    // === OPEN-WORLD FOG, BACKGROUND CACHE, SECRETS & 2D FULL/MINI MAPS (v1.4.0) ===
    _initOpenWorldFogAndBg(src) {
      const ow = src.openWorld;
      const total = ow.fogW * ow.fogH;
      this.openExplored = new Uint8Array(total);
      this.openExploredCount = 0;

      const fc = document.createElement('canvas');
      fc.width = ow.fogW;
      fc.height = ow.fogH;
      const fctx = fc.getContext('2d');
      fctx.fillStyle = 'rgba(5, 4, 12, 0.90)';
      fctx.fillRect(0, 0, ow.fogW, ow.fogH);

      // Restore previously explored fog cells for this world
      if (this.openWorldStore) {
        const saved = this.openWorldStore.getWorld(src.worldId);
        if (Array.isArray(saved.exploredCells)) {
          for (const idx of saved.exploredCells) {
            if (idx >= 0 && idx < total && !this.openExplored[idx]) {
              this.openExplored[idx] = 1;
              this.openExploredCount++;
              fctx.clearRect(idx % ow.fogW, Math.floor(idx / ow.fogW), 1, 1);
            }
          }
        }
      }
      this.openFogCanvas = fc;
      this.openFogCtx = fctx;

      // Deterministic lightweight silhouettes/stars/clouds for 3-layer open-world background
      let seed = ((src.id * 982451653) >>> 0) || 7;
      const r = () => { seed ^= seed << 13; seed >>>= 0; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0; return seed / 4294967296; };
      const sils = [];
      let sx = 0;
      const silSpan = src.width * TILE_SIZE * 0.42 + VW + 260;
      while (sx < silSpan) {
        sils.push({ x: sx, h: 100 + r() * 210, w: 68 + r() * 115 });
        sx += 88 + r() * 150;
      }
      const stars = [];
      for (let i = 0; i < 150; i++) {
        stars.push({ x: r() * (src.width * TILE_SIZE * 0.25 + VW), y: r() * Math.max(18, ow.skyLineTile || 24) * TILE_SIZE * 0.9, rad: 0.7 + r() * 1.8, ph: r() * 6.28 });
      }
      const clouds = [];
      for (let i = 0; i < 34; i++) {
        clouds.push({ x: r() * (src.width * TILE_SIZE * 0.5 + VW), y: 2 * TILE_SIZE + r() * Math.max(12, (ow.skyLineTile || 18) - 4) * TILE_SIZE, w: 150 + r() * 260 });
      }
      this._openBgCache = { sils, stars, clouds };
    }

    _shatterBrick(tx, ty) {
      if (tx < 0 || tx >= this.stage.width || ty < 0 || ty >= this.stage.height) return;
      const key = `${tx},${ty}`;
      const fill = (this.stage.breakFillMap && this.stage.breakFillMap[key] !== undefined)
        ? this.stage.breakFillMap[key] : 0;
      this.grid[ty][tx] = fill;
      this.rpg.score += 50;
      this.audio.play('block', 0.72);
      this._spawnParticles(tx * TILE_SIZE + 32, ty * TILE_SIZE + 32, fill === 12 ? '#7ef2ff' : '#f59e0b', 14, 280);

      if (this.stage.scrollMode === 'open' && this.minimapStaticCanvas) {
        const ow = this.stage.openWorld;
        const ms = 3;
        const mc = this.minimapStaticCanvas.getContext('2d');
        mc.fillStyle = (ow.hasSky && ty < ow.skyLineTile) ? ow.pal.skyBot : (ty < ow.cavernTile ? ow.pal.mid : ow.pal.deep);
        mc.fillRect(tx * ms, ty * ms, ms, ms);
        if (fill === 12) {
          mc.fillStyle = ow.pal.water;
          mc.fillRect(tx * ms, ty * ms, ms, ms);
        }
        for (const s of this.openSecrets) {
          if (!s.found && Math.abs(s.tx - tx) <= 5 && Math.abs(s.ty - ty) <= 5) {
            this._discoverOpenSecret(s);
          }
        }
      }
    }

    _discoverOpenSecret(sec) {
      if (!sec || sec.found) return;
      sec.found = true;
      this.rpg.score += 300;
      this.audio.play('wonder', 0.72);
      this._spawnParticles(sec.x, sec.y, '#f0abfc', 26, 260);
      this.vfx.spawnPopup(sec.x, sec.y - 26, '❓ 히든 지점 발견! +300', '#f0abfc', 'crit');
      this._showBanner('❓ 히든 지점 발견!', `${sec.label} — 지도에 위치가 기록되었습니다!`, 2.6);
      if (this.pets.some(pt => pt.id === 'lulu') && STORY && STORY.PET_INFO && STORY.PET_INFO.lulu) {
        this._showPetToast(STORY.PET_INFO.lulu.quotes.secret, 2.8);
      }
      this._saveOpenWorldSnapshot();
    }

    _saveOpenWorldSnapshot(cleared = false) {
      if (!this.openWorldStore || !this.stage || this.stage.scrollMode !== 'open' || !this.openExplored) return;
      const ow = this.stage.openWorld;
      const total = Math.max(1, ow.fogW * ow.fogH);
      const cells = [];
      for (let i = 0; i < this.openExplored.length; i++) if (this.openExplored[i]) cells.push(i);
      const prev = this.openWorldStore.getWorld(this.stage.worldId);
      this.openWorldStore.saveSnapshot(this.stage.worldId, {
        exploredPct: Math.round((this.openExploredCount / total) * 100),
        exploredCells: cells,
        chestsOpened: Math.max(prev.chestsOpened || 0, this.chests.filter(c => c.opened).length),
        chestsTotal: this.chests.length,
        secretsFound: Math.max(prev.secretsFound || 0, this.openSecrets.filter(s => s.found).length),
        secretsTotal: this.openSecrets.length,
        bossDefeated: !!prev.bossDefeated || !!this.bossDefeated,
        cleared: !!prev.cleared || !!cleared
      });
    }

    _updateOpenWorldExploration(dt) {
      if (!this.stage || this.stage.scrollMode !== 'open' || !this.openExplored) return;
      const ow = this.stage.openWorld;
      const fc = ow.fogCell;
      const c0 = clamp(Math.floor(this.camX / TILE_SIZE / fc), 0, ow.fogW - 1);
      const c1 = clamp(Math.floor((this.camX + VW - 1) / TILE_SIZE / fc), 0, ow.fogW - 1);
      const r0 = clamp(Math.floor(this.camY / TILE_SIZE / fc), 0, ow.fogH - 1);
      const r1 = clamp(Math.floor((this.camY + VH - 1) / TILE_SIZE / fc), 0, ow.fogH - 1);
      let newly = false;
      for (let r = r0; r <= r1; r++) {
        for (let c = c0; c <= c1; c++) {
          const i = r * ow.fogW + c;
          if (!this.openExplored[i]) {
            this.openExplored[i] = 1;
            this.openExploredCount++;
            if (this.openFogCtx) this.openFogCtx.clearRect(c, r, 1, 1);
            newly = true;
          }
        }
      }
      this.openTrailTimer -= dt;
      if (this.openTrailTimer <= 0 && this.player) {
        this.openTrailTimer = 0.35;
        this.openTrail.push([
          (this.player.x + this.player.w / 2) / TILE_SIZE,
          (this.player.y + this.player.h / 2) / TILE_SIZE
        ]);
        if (this.openTrail.length > 600) this.openTrail.shift();
      }
      if (this._openExitHintCd > 0) this._openExitHintCd -= dt;
      this.openSaveTimer += dt;
      if (newly && this.openSaveTimer >= 4.0) {
        this.openSaveTimer = 0;
        this._saveOpenWorldSnapshot();
      }
    }

    _updateOpenWorldInteractions() {
      if (!this.stage || this.stage.scrollMode !== 'open' || !this.player) return;
      const p = this.player;
      const pcx = p.x + p.w / 2;
      const pcy = p.y + p.h / 2;

      // Secrets proximity discovery (e.g. high hidden sky islands!)
      for (const s of this.openSecrets) {
        if (!s.found && Math.hypot(pcx - s.x, pcy - s.y) < TILE_SIZE * 2.5) {
          this._discoverOpenSecret(s);
        }
      }

      // Multi-Checkpoints
      for (const cp of this.openCheckpoints) {
        if (Math.hypot(pcx - cp.x, (p.y + p.h) - cp.y) < 92) {
          if (!this.activeCheckpointPos || Math.abs(this.activeCheckpointPos.x - (cp.x - 22)) > 20) {
            this.checkpointReached = true;
            this.activeCheckpointPos = { x: cp.x - 22, y: cp.y - 84 };
            this.openCheckpoints.forEach(c => { c.active = (c.id === cp.id); });
            this.audio.play('wonder', 0.55);
            this._spawnParticles(cp.x, cp.y - 40, '#38f5ff', 22, 220);
            this.vfx.spawnPopup(cp.x, cp.y - 78, `🚩 ${cp.label} 저장!`, '#7ef2ff', 'crit');
          }
        }
      }

      // Chests, Shrines, Star Shard, Doors (important when in Sky or Water sub-mode!)
      const sub = this.stageModes ? this.stageModes.openSubMode : 'ground';
      if (sub !== 'ground') {
        if (this.starShard && !this.starShard.taken && aabb(p, this.starShard)) {
          this.starShard.taken = true;
          p.hp = Math.min(p.maxHp, p.hp + 2);
          p.silverShield = true;
          this.rpg.score += 800;
          this.audio.playCombat('star_shard');
          this._spawnParticles(this.starShard.x + 20, this.starShard.y + 20, '#e0f2fe', 36, 300);
          this.vfx.spawnPopup(pcx, p.y - 24, '✧ 은빛 별 보호막 & HP+2!', '#7ef2ff', 'crit');
          this._showBanner('✧ 공주의 은빛 별 조각 획득!', this.starShard.whisper, 4.2);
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
            if (c.secretIdx !== undefined && this.openSecrets[c.secretIdx]) {
              if (!this.openSecrets[c.secretIdx].found) this._discoverOpenSecret(this.openSecrets[c.secretIdx]);
              this.openSecrets[c.secretIdx].opened = true;
            }
            this._saveOpenWorldSnapshot();
          }
        }
      }
    }

    _drawOpenMapIcons(ctx, ptFn, iconSize) {
      const ow = this.stage.openWorld;
      const em = (txt, tx, ty, sz) => {
        const [x, y] = ptFn(tx, ty);
        ctx.font = `${Math.round(sz)}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(txt, x, y);
        ctx.textBaseline = 'alphabetic';
      };
      if (ow.hasSky) {
        for (const gx of ow.geysers) em('🌪', gx + 1, ow.heightMap[gx] - 3, iconSize * 0.8);
      }
      for (const d of this.doors) em('🛒', d.x / TILE_SIZE, d.y / TILE_SIZE - 0.5, iconSize * 0.85);
      for (const s of this.shrines) { if (!s.used) em('⛪', s.x / TILE_SIZE, s.y / TILE_SIZE - 0.5, iconSize * 0.85); }
      for (const cp of this.openCheckpoints) em('🚩', cp.x / TILE_SIZE, cp.y / TILE_SIZE - 0.6, iconSize * 0.8);
      for (const c of this.chests) {
        if (c.secretIdx !== undefined) continue;
        ctx.globalAlpha = c.opened ? 0.3 : 1;
        em('💰', c.x / TILE_SIZE, c.y / TILE_SIZE - 0.4, iconSize * 0.85);
        ctx.globalAlpha = 1;
      }
      for (const s of this.openSecrets) {
        if (s.found) em(s.opened ? '✨' : '❓', s.tx + 0.5, s.ty + 0.5, iconSize);
      }
      if (this.starShard && !this.starShard.taken) {
        em('⭐', this.starShard.x / TILE_SIZE, this.starShard.y / TILE_SIZE, iconSize * 0.9);
      }
      if (this.stage.bossSpawn && !this.bossDefeated) {
        em('💀', this.stage.bossSpawn.x / TILE_SIZE, this.stage.bossSpawn.y / TILE_SIZE - 0.8, iconSize * 1.25);
      }
      if (this.stage.exitPoint) {
        em('🚪', this.stage.exitPoint.x / TILE_SIZE, this.stage.exitPoint.y / TILE_SIZE - 0.6, iconSize * 1.15);
      }
    }

    _drawOpenMapArrow(ctx, x, y, size) {
      const p = this.player;
      const ang = (Math.abs(p.vx) + Math.abs(p.vy) > 45) ? Math.atan2(p.vy, p.vx) : (p.facing > 0 ? 0 : Math.PI);
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = 'rgba(56, 245, 255, 0.38)';
      ctx.beginPath(); ctx.arc(0, 0, size + 3 + Math.sin(this.time * 10) * 1.5, 0, Math.PI * 2); ctx.fill();
      ctx.rotate(ang);
      ctx.fillStyle = '#38f5ff';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(size + 3, 0);
      ctx.lineTo(-size, -size * 0.78);
      ctx.lineTo(-size * 0.35, 0);
      ctx.lineTo(-size, size * 0.78);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    _renderOpenWorldFullMap(canvas) {
      if (!canvas || !this.minimapStaticCanvas || !this.stage || !this.stage.openWorld) return;
      const ctx = canvas.getContext('2d');
      const cw = canvas.width, ch = canvas.height;
      const st = this.stage, ow = st.openWorld;
      ctx.clearRect(0, 0, cw, ch);
      ctx.fillStyle = '#080510';
      ctx.fillRect(0, 0, cw, ch);

      const ms = 3;
      const sx = cw / (st.width * ms);
      const sy = ch / (st.height * ms);
      const sc = Math.min(sx, sy);
      const mw = st.width * ms * sc;
      const mh = st.height * ms * sc;
      const ox = (cw - mw) / 2;
      const oy = (ch - mh) / 2;

      ctx.drawImage(this.minimapStaticCanvas, ox, oy, mw, mh);
      if (this.openFogCanvas) {
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(this.openFogCanvas, ox, oy, mw, mh);
        ctx.restore();
      }
      const pt = (tx, ty) => [ox + tx * ms * sc, oy + ty * ms * sc];

      // Dashed exploration trail
      if (this.openTrail.length > 1) {
        ctx.save();
        ctx.strokeStyle = 'rgba(56, 245, 255, 0.55)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        this.openTrail.forEach(([tx, ty], i) => {
          const [x, y] = pt(tx, ty);
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      this._drawOpenMapIcons(ctx, pt, 14);

      // Current Screen Viewport Rectangle
      const [vx, vy] = pt(this.camX / TILE_SIZE, this.camY / TILE_SIZE);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.strokeRect(vx, vy, (VW / TILE_SIZE) * ms * sc, (VH / TILE_SIZE) * ms * sc);

      // Player directional arrow
      const [px, py] = pt((this.player.x + this.player.w / 2) / TILE_SIZE, (this.player.y + this.player.h / 2) / TILE_SIZE);
      this._drawOpenMapArrow(ctx, px, py, 7);

      // Layer labels
      ctx.font = 'bold 11px "Malgun Gothic", sans-serif';
      ctx.textAlign = 'left';
      if (ow.hasSky) {
        ctx.fillStyle = '#7ef2ff';
        ctx.fillText('🐉 하늘·슈팅', ox + 6, oy + 14);
      }
      ctx.fillStyle = '#ffd86b';
      ctx.fillText('⚔ 지상·액션', ox + 6, oy + (ow.hasSky ? (ow.skyLineTile + 4) * ms * sc : 14));
      if (ow.hasWater) {
        ctx.fillStyle = '#93c5fd';
        ctx.fillText('🫧 수중·유영', ox + 6, oy + (ow.cavernTile + 4) * ms * sc);
      }
    }

    // === STATIC MINIMAP PRE-BAKE & LIVE RENDER ===
    _bakeStaticMinimap() {
      const mmHud = document.getElementById('minimap-hud');
      const mmCanvas = document.getElementById('minimap-canvas');
      if (!mmHud || !mmCanvas || !this.stage) return;

      if (this.stage.scrollMode === 'open' && this.stage.openWorld) {
        const ow = this.stage.openWorld;
        const p = ow.pal;
        const ms = 3;
        mmHud.dataset.dir = 'o';
        mmCanvas.width = 216;
        mmCanvas.height = 114;

        const off = document.createElement('canvas');
        off.width = this.stage.width * ms;
        off.height = this.stage.height * ms;
        const g = off.getContext('2d');
        for (let ty = 0; ty < this.stage.height; ty++) {
          for (let tx = 0; tx < this.stage.width; tx++) {
            const t = this.grid[ty][tx];
            g.fillStyle = (ow.hasSky && ty < ow.skyLineTile) ? p.skyBot : (ty < ow.cavernTile ? p.mid : p.deep);
            g.fillRect(tx * ms, ty * ms, ms, ms);
            let col = null;
            if (t === 1) col = p.grass;
            else if (t === 2 || t === 3 || t === 8) col = p.rock;
            else if (t === 12) col = p.water;
            else if (t === 9) col = 'rgba(126, 242, 255, 0.55)';
            else if (t === 6) col = p.cloud;
            else if (t === 4 || t === 5) col = '#ffd84d';
            if (col) {
              g.fillStyle = col;
              g.fillRect(tx * ms, ty * ms, ms, ms);
            }
          }
        }
        if (ow.hasSky) {
          g.strokeStyle = 'rgba(255,255,255,0.32)';
          g.setLineDash([4, 4]);
          g.beginPath(); g.moveTo(0, ow.skyLineTile * ms); g.lineTo(this.stage.width * ms, ow.skyLineTile * ms); g.stroke();
        }
        this.minimapStaticCanvas = off;
        return;
      }

      const isV = this.stage.scrollMode === 'vertical' || this.stage.scrollMode === 'descent';
      mmHud.dataset.dir = isV ? 'v' : 'h';
      const cw = isV ? 46 : 408;
      const ch = isV ? 404 : 38;
      mmCanvas.width = cw;
      mmCanvas.height = ch;

      const off = document.createElement('canvas');
      off.width = cw;
      off.height = ch;
      const g = off.getContext('2d');
      g.fillStyle = '#0c0716';
      g.fillRect(0, 0, cw, ch);

      const sx = cw / this.stage.width;
      const sy = ch / this.stage.height;
      for (let ty = 0; ty < this.stage.height; ty++) {
        for (let tx = 0; tx < this.stage.width; tx++) {
          const t = this.stage.grid[ty][tx];
          if (t === 0) continue;
          if (t === 1 || t === 2 || t === 3 || t === 8) g.fillStyle = '#4f4663';
          else if (t === 6 || t === 11) g.fillStyle = '#7e7396';
          else if (t === 9) g.fillStyle = 'rgba(56, 189, 248, 0.55)';
          else if (t === 10) g.fillStyle = '#eab308';
          else if (t === 7) g.fillStyle = '#dc2626';
          else g.fillStyle = '#a89060';
          g.fillRect(tx * sx, ty * sy, Math.max(1.5, sx), Math.max(1.5, sy));
        }
      }
      this.minimapStaticCanvas = off;
    }

    _renderLiveMinimap() {
      const mmCanvas = document.getElementById('minimap-canvas');
      if (!mmCanvas || !this.minimapStaticCanvas || !this.stage || !this.player) return;
      const ctx = mmCanvas.getContext('2d');
      const cw = mmCanvas.width, ch = mmCanvas.height;

      if (this.stage.scrollMode === 'open' && this.stage.openWorld) {
        const ow = this.stage.openWorld;
        const ms = 3;
        const spanX = cw / ms;
        const spanY = ch / ms;
        const ccx = clamp((this.player.x + this.player.w / 2) / TILE_SIZE - spanX / 2, 0, Math.max(0, this.stage.width - spanX));
        const ccy = clamp((this.player.y + this.player.h / 2) / TILE_SIZE - spanY / 2, 0, Math.max(0, this.stage.height - spanY));

        ctx.clearRect(0, 0, cw, ch);
        ctx.drawImage(this.minimapStaticCanvas, ccx * ms, ccy * ms, cw, ch, 0, 0, cw, ch);
        if (this.openFogCanvas) {
          ctx.save();
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(this.openFogCanvas, ccx / ow.fogCell, ccy / ow.fogCell, spanX / ow.fogCell, spanY / ow.fogCell, 0, 0, cw, ch);
          ctx.restore();
        }
        const pt = (tx, ty) => [(tx - ccx) * ms, (ty - ccy) * ms];
        this._drawOpenMapIcons(ctx, pt, 12);

        // Current Screen Viewport Rectangle
        const [rx, ry] = pt(this.camX / TILE_SIZE, this.camY / TILE_SIZE);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(rx, ry, (VW / TILE_SIZE) * ms, (VH / TILE_SIZE) * ms);

        // Player Directional Arrow
        const [ppx, ppy] = pt((this.player.x + this.player.w / 2) / TILE_SIZE, (this.player.y + this.player.h / 2) / TILE_SIZE);
        this._drawOpenMapArrow(ctx, ppx, ppy, 6);

        const pctEl = document.getElementById('minimap-pct');
        if (pctEl) {
          const pct = Math.round((this.openExploredCount / Math.max(1, ow.fogW * ow.fogH)) * 100);
          pctEl.textContent = `탐험 ${pct}% · M`;
        }
        return;
      }

      ctx.drawImage(this.minimapStaticCanvas, 0, 0);

      const wx = (x) => (x / (this.stage.width * TILE_SIZE)) * cw;
      const wy = (y) => (y / (this.stage.height * TILE_SIZE)) * ch;

      const dot = (x, y, col, r = 3) => {
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(wx(x), wy(y), r, 0, Math.PI * 2); ctx.fill();
      };

      // Doors (orange), Shrines (teal), Wonder Flower/Seed (purple/gold), Star Shard (ice), Boss/Princess (red/gold)
      this.doors.forEach(d => dot(d.x, d.y - 32, '#fb923c', 2.8));
      this.shrines.forEach(s => { if (!s.used) dot(s.x, s.y - 32, '#2dd4bf', 2.6); });
      if (this.wonderFlower && !this.wonderFlower.taken) dot(this.wonderFlower.x + 24, this.wonderFlower.y + 24, '#c084fc', 3.2);
      if (this.wonderSeed && !this.wonderSeed.taken) dot(this.wonderSeed.x + 24, this.wonderSeed.y + 24, '#fde047', 3.2);
      if (this.starShard && !this.starShard.taken) dot(this.starShard.x + 20, this.starShard.y + 20, '#e0f2fe', 3.2);

      if (this.stage.bossSpawn && !this.bossDefeated) {
        dot(this.stage.bossSpawn.x, this.stage.bossSpawn.y - 60, '#ff3b5c', 4.2);
      }
      if (this.stage.princessAltar) {
        dot(this.stage.princessAltar.x, this.stage.princessAltar.y, '#fff5cc', 4.0);
      }

      // Player Current Location Pin (Pulsing Cyan + White Core)
      const px = wx(this.player.x + this.player.w / 2);
      const py = wy(this.player.y + this.player.h / 2);
      const pulseR = 4.5 + Math.sin(this.time * 12) * 1.8;
      ctx.fillStyle = 'rgba(56, 245, 255, 0.45)';
      ctx.beginPath(); ctx.arc(px, py, pulseR, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#38f5ff';
      ctx.beginPath(); ctx.arc(px, py, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(px, py, 1.5, 0, Math.PI * 2); ctx.fill();

      // Progress Percentage (Horizontal: X progress; Vertical: bottom -> top; Descent: top -> bottom!)
      let prog = 0;
      if (this.stage.scrollMode === 'vertical') {
        const bot = (this.stage.height - 2) * TILE_SIZE;
        const top = this.stage.goalY || (9 * TILE_SIZE);
        prog = clamp((bot - this.player.y) / Math.max(1, bot - top), 0, 1);
      } else if (this.stage.scrollMode === 'descent') {
        const dest = this.stage.bossTriggerY || this.stage.goalY || ((this.stage.height - 5) * TILE_SIZE);
        prog = clamp(this.player.y / Math.max(1, dest), 0, 1);
      } else {
        prog = clamp(this.player.x / Math.max(1, this.stage.bossTriggerX || this.stage.goalX || (this.stage.width * TILE_SIZE)), 0, 1);
      }
      const pctEl = document.getElementById('minimap-pct');
      if (pctEl) pctEl.textContent = `${Math.round(prog * 100)}%`;
    }

    // === TILE HELPERS ===
    _tileAt(tx, ty) {
      if (ty < 0) return 2;
      if (ty >= this.stage.height) return 0;
      if (tx < 0 || tx >= this.stage.width) return 2;
      const t = this.grid[ty][tx];
      if (t === 11) {
        const st = this.crumbleStates.get(`${tx},${ty}`);
        if (st && st.broken) return 0;
      }
      return t;
    }
    _isSolid(t) { return t === 1 || t === 2 || t === 3 || t === 4 || t === 5 || t === 8 || t === 10; }
    _isOneWay(t) { return t === 6 || t === 11; }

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
      try {
        if (!this._lastTime) this._lastTime = now;
        const rawDt = Math.min(0.033, Math.max(0.001, (now - this._lastTime) / 1000));
        this._lastTime = now;
        this.time += rawDt;

        if (this.state === 'title') {
          this._updateTitleLive(rawDt);
        } else if (this.state === 'overworld' && this.overworld) {
          this.overworld.updateAndRender(rawDt, this.time);
        } else if (this.state === 'stage_intro' && this.cinematic) {
          this.cinematic.update(rawDt);
        } else if (this.state === 'cutscene' && this.cutscene) {
          this._updateCutscene(rawDt);
        } else if (this.state === 'playing' && !this._previewFrozen) {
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
        if (this.state === 'playing') this._renderLiveMinimap();
        this.prevKeys = { ...this.keys };
      } catch (err) {
        console.error('[NopangLoop]', err);
      } finally {
        requestAnimationFrame((t) => this._loop(t));
      }
    }

    _updateCutscene(rawDt) {
      const cs = this.cutscene;
      if (!cs) return;
      if (cs.shownChars < cs.fullText.length) {
        cs.shownChars = Math.min(cs.fullText.length, cs.shownChars + rawDt * 34);
        const txEl = document.getElementById('cutscene-text');
        if (txEl) txEl.textContent = cs.fullText.slice(0, Math.floor(cs.shownChars));
      }
      if (cs.mode === 'full') {
        const cur = cs.entries[cs.idx];
        const sCanvas = document.getElementById('cutscene-stage-canvas');
        if (sCanvas && cur && cur.sceneKey) {
          this.art.renderCutsceneStage(sCanvas, cur.sceneKey, this.images, this.time, cur.portrait || '');
        }
      }
    }

    _justPressed(k) { return this.keys[k] && !this.prevKeys[k]; }

    _update(dt, rawDt) {
      if (this.bannerTimer > 0) this.bannerTimer -= rawDt;
      if (this.frenzyTimer > 0) this.frenzyTimer -= dt;
      if (this.dawnBladeTimer > 0) this.dawnBladeTimer -= dt;
      if (this.princessDawnTimer > 0) this.princessDawnTimer -= rawDt;
      if (this.petToastCooldown > 0) this.petToastCooldown -= rawDt;
      if (this.petToastTimer > 0) {
        this.petToastTimer -= rawDt;
        if (this.petToastTimer <= 0) {
          const el = document.getElementById('pet-toast');
          if (el) el.classList.add('hidden');
        }
      }
      if (this.hitComboTimer > 0) {
        this.hitComboTimer -= rawDt;
        if (this.hitComboTimer <= 0) this.hitCombo = 0;
      }
      if (this.boss && this.boss.alive) {
        this.bossTrailHp += (this.boss.hp - this.bossTrailHp) * Math.min(1, rawDt * 3.5);
      }

      // Crumble clockwork platform timers & Bell pad bounce animation timers
      for (const [k, st] of this.crumbleStates.entries()) {
        if (st.broken) {
          st.respawnTimer -= dt;
          if (st.respawnTimer <= 0) this.crumbleStates.delete(k);
        } else if (st.shakeTimer > 0) {
          st.shakeTimer -= dt;
          if (st.shakeTimer <= 0) {
            st.broken = true;
            st.respawnTimer = 3.2;
            const [tx, ty] = k.split(',').map(Number);
            this._spawnParticles(tx * TILE_SIZE + 32, ty * TILE_SIZE + 16, '#d4b483', 10, 160);
            this.audio.play('block', 0.45);
          }
        }
      }
      for (const [k, t] of this.bellPadTimers.entries()) {
        if (t - dt <= 0) this.bellPadTimers.delete(k);
        else this.bellPadTimers.set(k, t - dt);
      }

      if (!this._stageCleared && !this.stage.noTimeLimit) {
        this.stageTimeLeft -= dt;
        if (this.stageTimeLeft <= 0) {
          this._triggerGameOver('시간 초과! 붉은 일식이 대륙을 완전히 삼켰습니다.');
          return;
        }
      }

      for (const em of this.embers) {
        em.x += em.vx * dt;
        em.y += em.vy * dt;
        if (em.x < -10) em.x = VW + 10;
        if (em.y < -10) em.y = VH + 10;
      }

      // Record directional command inputs (works identically for keyboard & mobile 4-way D-pad!)
      for (const dir of ['up', 'down', 'left', 'right']) {
        if (this._justPressed(dir)) this._recordCommandDir(dir);
      }

      if (this.tempUpdrafts && this.tempUpdrafts.length) {
        for (const u of this.tempUpdrafts) u.timer -= dt;
        this.tempUpdrafts = this.tempUpdrafts.filter(u => u.timer > 0);
      }

      if (this.stageModes) this.stageModes.update(dt, rawDt);
      this._updatePlayer(dt);
      this._updateMiniPets(dt);
      this._updateWonderMode(dt);
      this._updatePendulums(dt);
      this._updateEnemies(dt);

      // Boss Trigger (Open-World 2-Axis Rect, Horizontal X, Wyvern Shooter Arena, Vertical Summit, OR Abyss Descent Bottom!)
      if (this.stage.hasBoss && !this.bossActive && !this.bossDefeated) {
        if (this.stage.scrollMode === 'open' && this.stage.bossTriggerRect) {
          if (aabb(this.player, this.stage.bossTriggerRect)) {
            this._spawnBoss();
          }
        } else if (this.stage.scrollMode === 'vertical') {
          const trigY = this.stage.bossTriggerY || (9 * TILE_SIZE);
          if (this.player.onGround && (this.player.y + this.player.h) <= trigY + 2) {
            this._spawnBoss();
          }
        } else if (this.stage.scrollMode === 'descent') {
          const trigY = this.stage.bossTriggerY || ((this.stage.height - 9) * TILE_SIZE);
          if (this.player.y + this.player.h >= trigY) {
            this._spawnBoss();
          }
        } else if (this.stage.stageMode === 'wyvern_shooter') {
          if (this.camX + VW >= (this.stage.bossArenaMinX || this.stage.bossTriggerX) + 80 || this.player.x >= this.stage.bossTriggerX) {
            this._spawnBoss();
          }
        } else if (this.player.x >= this.stage.bossTriggerX) {
          this._spawnBoss();
        }
      }
      // Open-World 2-Axis Exit Portal Trigger (unlocks after Boss defeat!)
      if (this.stage.scrollMode === 'open' && this.stage.goalRect && !this._stageCleared) {
        if (aabb(this.player, this.stage.goalRect)) {
          if (this.stage.hasBoss && !this.bossDefeated) {
            if (this._openExitHintCd <= 0) {
              this._openExitHintCd = 2.6;
              this.vfx.spawnPopup(this.stage.exitPoint.x, this.stage.exitPoint.y - 68, '🔒 보스(💀)를 처치하면 출구가 열립니다!', '#fca5a5', 'crit');
            }
          } else {
            this._stageCleared = true;
            this._goalClearTimer = 0.95;
            if (this.player) this.player.invuln = Math.max(this.player.invuln || 0, 1.8);
            this._saveOpenWorldSnapshot(true);
            this.audio.play('legendaryDrop', 0.85);
            this._spawnParticles(this.stage.exitPoint.x, this.stage.exitPoint.y - 40, '#ffd84d', 36, 360);
            this._spawnParticles(this.stage.exitPoint.x, this.stage.exitPoint.y - 40, '#7ef2ff', 28, 300);
            this.vfx.spawnPopup(this.stage.exitPoint.x, this.stage.exitPoint.y - 60, '🚪 오픈월드 정화 완료!', '#ffe885', 'crit');
            this._showBanner(`✨ ${this.stage.name} 정화 완료!`, this.stage.clearQuote, 1.5);
          }
        }
      }
      // Non-Boss Stage Goal Beacon Trigger (Horizontal X, Vertical Spire Summit Y, or Abyss Descent Bottom Y!)
      if (!this.stage.hasBoss && !this._stageCleared) {
        let reachedGoal = false;
        let gx = this.stage.goalX || (this.player.x + this.player.w / 2);
        let gy = this.player.y;
        if (this.stage.scrollMode === 'vertical' && this.stage.goalY) {
          reachedGoal = (this.player.y + this.player.h) <= this.stage.goalY + 32;
          gy = this.stage.goalY;
        } else if (this.stage.scrollMode === 'descent' && this.stage.goalY) {
          reachedGoal = (this.player.y + this.player.h) >= this.stage.goalY - 32;
          gy = this.stage.goalY;
        } else if (this.stage.goalX) {
          reachedGoal = (this.player.x + this.player.w) >= this.stage.goalX - 24 ||
            (this.stage.stageMode === 'wyvern_shooter' && this.camX + VW >= this.stage.goalX + 120);
        }
        if (reachedGoal) {
          this._stageCleared = true;
          this._goalClearTimer = 0.95;
          if (this.player) this.player.invuln = Math.max(this.player.invuln || 0, 1.8);
          this.audio.play('legendaryDrop', 0.85);
          this._spawnParticles(gx, gy, '#ffd84d', 36, 360);
          this._spawnParticles(gx, gy, '#7ef2ff', 28, 300);
          this.vfx.spawnPopup(gx, gy - 36, '⚔ 정화 관문 도달!', '#ffe885', 'crit');
          this._showBanner(`✨ ${this.stage.code} 스테이지 정화 완료!`, '정화의 빛이 대륙을 밝힙니다!', 1.4);
        }
      }
      if (this._stageCleared && this._goalClearTimer > 0) {
        this._goalClearTimer -= rawDt;
        if (this._goalClearTimer <= 0) {
          this._completeStage();
          return;
        }
      }
      if (this.boss && this.boss.alive) this._updateBoss(dt);
      this._updateProjectiles(dt);
      this._updateDropsAndCollectibles(dt);
      this._updateParticles(dt);
      this.vfx.update(dt, rawDt);

      // 2-Axis Smooth Camera (Open-World 2-Axis Look-Ahead, Vertical Climb, Abyss Descent, Wyvern Shooter / Chase, or Classic Horizontal!)
      if (this.stage.scrollMode === 'open') {
        const stageW = this.stage.width * TILE_SIZE;
        const stageH = this.stage.height * TILE_SIZE;
        if (this.bossActive) {
          const bMinX = this.stage.bossArenaMinX || 0;
          const bMaxX = this.stage.bossArenaMaxX || (bMinX + VW);
          const bMinY = this.stage.bossArenaMinY != null ? this.stage.bossArenaMinY : 0;
          const bMaxY = this.stage.bossArenaMaxY != null ? this.stage.bossArenaMaxY : (bMinY + VH);
          const targetX = clamp((bMinX + bMaxX - VW) * 0.5, 0, Math.max(0, stageW - VW));
          const targetY = clamp((bMinY + bMaxY - VH) * 0.5, 0, Math.max(0, stageH - VH));
          this.camX += (targetX - this.camX) * Math.min(1, rawDt * 5.5);
          this.camY += (targetY - this.camY) * Math.min(1, rawDt * 5.5);
        } else {
          const sub = this.stageModes ? this.stageModes.openSubMode : 'ground';
          const lookX = this.player.facing * (sub === 'sky' ? 180 : 120);
          const lookY = sub === 'ground'
            ? (this.player.vy > 320 ? 120 : -32)
            : (this.player.vy * 0.24);
          const targetX = clamp(this.player.x + this.player.w / 2 + lookX - VW * 0.5, 0, Math.max(0, stageW - VW));
          const targetY = clamp(this.player.y + this.player.h / 2 + lookY - VH * 0.54, 0, Math.max(0, stageH - VH));
          this.camX += (targetX - this.camX) * Math.min(1, rawDt * 5.2);
          this.camY += (targetY - this.camY) * Math.min(1, rawDt * (this.player.vy > 480 ? 7.5 : 5.2));
        }
        this._updateOpenWorldExploration(dt);
      } else if (this.stage.scrollMode === 'vertical' || this.stage.scrollMode === 'descent') {
        const stageW = this.stage.width * TILE_SIZE;
        const stageH = this.stage.height * TILE_SIZE;
        if (this.bossActive) {
          const bossTargetY = this.stage.scrollMode === 'descent' ? Math.max(0, stageH - VH) : 0;
          this.camX += (Math.max(0, (stageW - VW) * 0.5) - this.camX) * Math.min(1, rawDt * 6.5);
          this.camY += (bossTargetY - this.camY) * Math.min(1, rawDt * 6.5);
        } else {
          const targetCamX = clamp(this.player.x + this.player.w / 2 - VW * 0.5 + this.player.facing * 50, 0, Math.max(0, stageW - VW));
          const lookAheadY = this.stage.scrollMode === 'descent'
            ? 140
            : ((this.player.vy < -100) ? -72 : (this.player.vy > 180 ? 84 : -24));
          const rawTargetY = clamp(this.player.y + this.player.h / 2 - VH * 0.52 + lookAheadY, 0, Math.max(0, stageH - VH));
          if (this.stage.scrollMode === 'descent' || Math.abs(rawTargetY - this.camY) > 32 || Math.abs(this.player.vy) > 220) {
            this.camY += (rawTargetY - this.camY) * Math.min(1, rawDt * 7.2);
          }
          this.camX += (targetCamX - this.camX) * Math.min(1, rawDt * 7.0);
        }
      } else if (this.stageModes && this.stageModes.mode === 'wyvern_shooter') {
        // Wyvern Shooter auto-scrolls camX inside stageModes; freeze cleanly on Boss Arena!
        if (this.bossActive) {
          const targetCam = clamp(this.stage.bossArenaMinX, 0, Math.max(0, this.stage.width * TILE_SIZE - VW));
          this.camX += (targetCam - this.camX) * Math.min(1, rawDt * 6);
        }
        this.camY = 0;
      } else if (this.stageModes && this.stageModes.mode === 'autoscroll_chase' && !this.bossActive) {
        const targetCam = clamp(this.player.x - VW * 0.36, 0, Math.max(0, this.stage.width * TILE_SIZE - VW));
        if (targetCam > this.camX) {
          this.camX += (targetCam - this.camX) * Math.min(1, rawDt * 8);
        }
        this.camY = 48;
      } else {
        const targetCam = this.bossActive
          ? this.stage.bossArenaMinX
          : clamp(this.player.x - VW * 0.36, 0, Math.max(0, this.stage.width * TILE_SIZE - VW));
        this.camX += (targetCam - this.camX) * Math.min(1, rawDt * 8);
        this.camY = 48;
      }

      if (this.parallax) { try { this.parallax.update(rawDt, this); } catch (_) {} }

      this._syncHud();
    }

    _updatePlayer(dt) {
      const p = this.player;
      const boots = this.getBoots();
      const sword = this.getSword();
      const frenzyMult = this.frenzyTimer > 0 ? 1.28 : 1.0;
      const isGiant = this.wonderActive && this.stage.wonderType === 'berserk_giant';
      const isLowGrav = this.wonderActive && (this.stage.wonderType === 'low_gravity_rush' || this.stage.wonderType === 'eclipse_ascension' || this.stage.wonderType === 'updraft_vortex');

      if (p.invuln > 0) p.invuln -= dt;
      if (p.shieldFlash > 0) p.shieldFlash -= dt;
      if (p.slashCooldown > 0) p.slashCooldown -= dt;
      if (p.slashTimer > 0) p.slashTimer -= dt;
      if (p.magicCooldown > 0) p.magicCooldown -= dt;
      if (p.specialCooldown > 0) p.specialCooldown -= dt;
      if (p.dropThroughTimer > 0) p.dropThroughTimer -= dt;

      // Wyvern Shooter Mode & Open-World Sky/Water Modes bypass ground physics (handled in stageModes!)
      if (this.stageModes && (this.stageModes.mode === 'wyvern_shooter' || (this.stageModes.mode === 'open_world' && this.stageModes.openSubMode !== 'ground'))) {
        if (this.stage.scrollMode === 'open') this._updateOpenWorldInteractions();
        this.vfx.updateCape(p.x + p.w / 2, p.y + p.h, p.facing || 1, this.stageModes.isWyvernActive() ? 340 : p.vx, dt);
        return;
      }

      const gDir = this.stageModes ? this.stageModes.gravityDir : 1;
      if (p.comboWindow > 0) {
        p.comboWindow -= dt;
        if (p.comboWindow <= 0) p.comboStep = 0;
      }
      if (p.justGuardTimer > 0) p.justGuardTimer -= dt;
      if (p.parryCooldown > 0) p.parryCooldown -= dt;
      if (p.parryBuffTimer > 0) p.parryBuffTimer -= dt;

      // Check if standing on a one-way platform (debounced 0.08s for mobile #btn-up!)
      let standingOnOneWay = false;
      if (p.onGround) {
        const tyBelow = Math.floor((p.y + p.h + 2) / TILE_SIZE);
        const txL = Math.floor((p.x + 8) / TILE_SIZE);
        const txR = Math.floor((p.x + p.w - 8) / TILE_SIZE);
        standingOnOneWay = (this._isOneWay(this._tileAt(txL, tyBelow)) || this._isOneWay(this._tileAt(txR, tyBelow))) &&
          !(this._isSolid(this._tileAt(txL, tyBelow)) || this._isSolid(this._tileAt(txR, tyBelow)));
        p.onOneWayTime = standingOnOneWay ? p.onOneWayTime + dt : 0;
      } else {
        p.onOneWayTime = 0;
      }

      // MAJ-04: Down + Jump on one-way platform triggers immediate drop-through (highest priority!)
      let consumedJumpForDrop = false;
      if (standingOnOneWay && this.keys.down && this._justPressed('jump')) {
        if (this._tryDropThrough()) consumedJumpForDrop = true;
      }

      // Guard / Just-Guard (dedicated to Shift / #btn-guard so ▼ Down is cleanly Crouch / Low-Crawl / Skill!)
      const guardInput = this.keys.guard;
      const justGuardPress = this._justPressed('guard');
      const activeRune = this.overworld ? this.overworld.equippedBadgeId : 'wind';
      if (justGuardPress && p.slashTimer <= 0) {
        p.isGuarding = true;
        if (p.parryCooldown <= 0) {
          p.justGuardTimer = activeRune === 'aegis' ? 0.30 : 0.20;
          p.parryCooldown = 0.36;
        }
        p.guardExpand = 0.25;
      } else if (guardInput && p.slashTimer <= 0) {
        p.isGuarding = true;
        p.guardExpand = Math.min(1.05, p.guardExpand + dt * 13);
      } else {
        p.isGuarding = false;
        p.guardExpand = 0;
      }

      // Crouch & Low-Passage Crawl (▼ Down on ground shrinks hitbox 72 -> 44px; auto-stays crouched under low bricks!)
      const wantCrouch = p.onGround && gDir > 0 && !p.isGuarding && (this.keys.down || (p.activeSkill === 'low_slide' && p.slashTimer > 0));
      if (wantCrouch) {
        if (!p.isCrouching) {
          p.isCrouching = true;
          p.y += (p.standH - p.crouchH);
          p.h = p.crouchH;
          p.scaleX = 1.18; p.scaleY = 0.72;
        }
      } else if (p.isCrouching) {
        if (!p.onGround || this._canStandUp(p)) {
          if (p.onGround) p.y -= (p.standH - p.crouchH);
          p.h = p.standH;
          p.isCrouching = false;
        }
      }

      p.scaleX += (1 - p.scaleX) * Math.min(1, dt * 14);
      p.scaleY += (1 - p.scaleY) * Math.min(1, dt * 14);

      // Horizontal Movement (supports low crouch-crawl under 1-tile brick gaps!)
      const guardMult = p.isGuarding ? 0.35 : 1.0;
      const crouchMult = (p.isCrouching && p.onGround && !(p.activeSkill === 'low_slide' && p.slashTimer > 0)) ? 0.62 : 1.0;
      const windSpdMult = activeRune === 'wind' ? 1.18 : 1.0;
      const maxSpd = boots.speed * frenzyMult * windSpdMult * (isGiant ? 1.2 : 1.0) * guardMult * crouchMult;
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
      if (!consumedJumpForDrop && this._justPressed('jump')) p.jumpBuffer = 0.13;
      else p.jumpBuffer -= dt;

      if (p.jumpBuffer > 0) {
        if (p.coyote > 0) {
          const windJumpMult = activeRune === 'wind' ? 1.08 : 1.0;
          p.vy = -gDir * boots.jump * windJumpMult * (isLowGrav ? 1.08 : 1.0);
          p.onGround = false;
          p.coyote = 0; p.jumpBuffer = 0;
          p.scaleX = 0.82; p.scaleY = 1.22;
          if (this.stageModes) this.stageModes.onPlayerJump();
          this.audio.play('jump', 0.55);
          this.vfx.spawnFootDust(p.x + p.w / 2, gDir > 0 ? p.y + p.h : p.y, p.facing, 6, this.rpg.bootsTier >= 3);
        } else if (p.airJumpsLeft > 0) {
          p.vy = -gDir * boots.jump * 0.94;
          p.airJumpsLeft--; p.jumpBuffer = 0;
          p.scaleX = 0.80; p.scaleY = 1.24;
          if (this.stageModes) this.stageModes.onPlayerJump();
          this.audio.play('jump', 0.65);
          this.vfx.spawnWingBurst(p.x + p.w / 2, p.y + p.h * 0.6, this.rpg.bootsTier);
        }
      }
      if (!this.keys.jump && (gDir > 0 ? p.vy < -240 : p.vy > 240)) p.vy *= 0.88;

      // Updraft Rune Column (Tile 9), Stage 3 Wonder Vortex, & W2 Thunder Turret 2.5s Storm Updraft!
      const pCx = Math.floor((p.x + p.w / 2) / TILE_SIZE);
      const pCy = Math.floor((p.y + p.h * 0.55) / TILE_SIZE);
      const inUpdraftTile = this._tileAt(pCx, pCy) === 9;
      const inWonderVortex = this.wonderActive && this.stage.wonderVortexBox && aabb(p, this.stage.wonderVortexBox);
      const inTempUpdraft = this.tempUpdrafts && this.tempUpdrafts.some(u => aabb(p, u));
      if (inUpdraftTile || inWonderVortex || inTempUpdraft) {
        const cap = this.keys.jump ? -860 : -720;
        p.vy = Math.max(cap, p.vy - 3400 * dt);
        p.onGround = false;
        p.airJumpsLeft = (boots.doubleJump || isLowGrav) ? 1 : 0;
      } else {
        const mech = this.stage.mechanic || 'standard';
        const isUnderwater = mech === 'underwater' || mech === 'kraken_ink';
        const isStorm = mech === 'storm_wind' || mech === 'dragon_flight';
        const isFrost = mech === 'frost_ice';
        const isVoid = mech === 'gravity_void';
        const isGliding = isStorm && !p.onGround && p.vy > 0 && this.keys.jump;
        if (isStorm && !p.isGuarding) {
          const gust = Math.sin(this.time * 1.5) * 340;
          if (Math.abs(gust) > 120) p.vx += gust * 0.65 * dt;
        }
        if (isFrost && (p.isGuarding || p.slashTimer > 0)) {
          p.vx *= 0.25; // Crisp 0.05s instant combat brake on ice!
        }
        if ((isUnderwater || isVoid) && p.onGround) {
          p.airJumpsLeft = Math.max(p.airJumpsLeft, 2);
        }
        const isDescent = this.stageModes && this.stageModes.mode === 'abyss_descent';
        const isAttackHover = isDescent && this.stageModes.attackSlowTimer > 0;
        const grav = isAttackHover ? 240 : (isGliding ? 420 : (isDescent ? 760 : (isUnderwater ? 1080 : (isVoid ? 1180 : (isLowGrav ? 980 : 1780)))));
        const maxFall = isAttackHover ? 72 : (isGliding ? 220 : (isDescent ? 390 : (isUnderwater ? 460 : (isVoid ? 620 : 920))));
        if (gDir > 0) {
          p.vy = Math.min(maxFall, p.vy + grav * dt);
        } else {
          p.vy = Math.max(-maxFall, p.vy - grav * dt);
        }
      }

      // 3-HIT SWORD COMBO + DIRECTIONAL SKILLS (▲+공격 / ▼+공격) + COMMAND SPECIALS (▲→▼→공격 / ▼→▲→공격)!
      if (this._justPressed('slash')) p.slashBuffer = 0.12;
      if (p.slashBuffer > 0) p.slashBuffer -= dt;
      if (p.slashBuffer > 0 && p.slashCooldown <= 0) {
        p.slashBuffer = 0;
        p.isGuarding = false;
        p.slashHitSet = new Set();
        p.activeSkill = null;

        const isUpDownSpecial = p.specialCooldown <= 0 && this._consumeCommandCombo(['up', 'down']);
        const isDownUpSpecial = !isUpDownSpecial && p.specialCooldown <= 0 && this._consumeCommandCombo(['down', 'up']);

        if (isUpDownSpecial) {
          // 🔥 COMMAND SPECIAL: ▲ → ▼ → 공격 — 일식 파멸검 (Eclipse Cataclysm)
          p.activeSkill = 'cataclysm';
          p.specialCooldown = 2.0;
          p.comboStep = 3;
          p.comboWindow = 0;
          p.slashTimer = 0.40;
          p.slashCooldown = 0.42;
          p.whirlwindTicks = 3;
          p.vx = p.facing * 320;
          p.scaleX = 1.30; p.scaleY = 0.82;
          this.hitStop = 0.065;
          this.vfx.zoomPulse = Math.max(this.vfx.zoomPulse, 0.22);
          this._shake(0.28, 11, p.facing);
          this.audio.playCombat('thunder');
          this.audio.playCombat('slash_combo', 3);
          this.vfx.spawnSlash(p.x + p.w / 2, p.y + p.h * 0.44, p.facing, 3, 3, true);
          this.vfx.spawnPopup(p.x + p.w / 2, p.y - 26, '🔥 특화기: 일식 파멸검! ★', '#ffe066', 'crit');
          for (let k = 0; k < 3; k++) {
            this.vfx.spawnAfterimage(p.x - p.facing * k * 20, p.y, p.facing, 'nopang_slash', 3, true);
            this.projectiles.push({
              fromPlayer: true, kind: 'sword_wave', tier: 3,
              x: p.facing > 0 ? p.x + p.w + k * 14 : p.x - 52 - k * 14,
              y: p.y - 8 + (k - 1) * 18,
              w: 54, h: 66,
              vx: p.facing * (760 + k * 60), vy: (k - 1) * 65,
              dmg: sword.atk + 3, pierce: true, hitBoss: false, life: 0.72
            });
          }
          // Twin Diablo Lightning Pillars ahead of Nopang!
          for (const dist of [130, 260]) {
            const lx = p.x + p.w / 2 + p.facing * dist;
            this.vfx.spawnThunderBolt(lx, this.camY, this._findFloorYBelow(lx, p.y + p.h));
          }
          if (this.stageModes) this.stageModes.onPlayerAttack();
        } else if (isDownUpSpecial) {
          // ⚡ COMMAND SPECIAL: ▼ → ▲ → 공격 — 승천 폭풍참 (Ascension Storm Nova)
          p.activeSkill = 'ascension';
          p.specialCooldown = 1.8;
          p.comboStep = 3;
          p.comboWindow = 0;
          p.slashTimer = 0.38;
          p.slashCooldown = 0.40;
          p.whirlwindTicks = 3;
          if (p.isCrouching && this._canStandUp(p)) {
            p.y -= (p.standH - p.crouchH); p.h = p.standH; p.isCrouching = false;
          }
          p.vy = -gDir * 660;
          p.onGround = false;
          p.scaleX = 0.80; p.scaleY = 1.32;
          this.hitStop = 0.055;
          this.vfx.zoomPulse = Math.max(this.vfx.zoomPulse, 0.18);
          this._shake(0.22, 9);
          this.audio.playCombat('slash_combo', 3);
          this.audio.play('jump', 0.7);
          this.vfx.spawnWingBurst(p.x + p.w / 2, p.y + p.h * 0.5, 3);
          this.vfx.spawnSlash(p.x + p.w / 2, p.y + p.h * 0.3, p.facing, 3, 3, true);
          this.vfx.spawnSlash(p.x + p.w / 2, p.y + p.h * 0.3, -p.facing, 2, 3, false);
          this.vfx.spawnAfterimage(p.x, p.y, p.facing, 'nopang_slash', 3, true);
          this.vfx.spawnPopup(p.x + p.w / 2, p.y - 26, '⚡ 특화기: 승천 폭풍참! ★', '#7ef2ff', 'crit');
          if (this.stageModes) this.stageModes.onPlayerAttack();
        } else if (this.keys.up) {
          // ⚔ UP + SLASH: 승룡 성광참 (Anti-Air & Overhead Brick Breaker!)
          p.activeSkill = 'uppercut';
          p.comboStep = 2;
          p.comboWindow = 0.48;
          p.slashTimer = 0.28;
          p.slashCooldown = 0.30;
          p.whirlwindTicks = 1;
          if (p.onGround) p.vy = -gDir * 240;
          p.scaleX = 0.84; p.scaleY = 1.26;
          this._shake(0.12, 5);
          this.audio.playCombat('slash_combo', 2);
          this.vfx.spawnSlash(p.x + p.w / 2, p.y - 12, p.facing, 2, this.rpg.swordTier, isGiant);
          this.vfx.spawnAfterimage(p.x, p.y, p.facing, 'nopang_slash', this.rpg.swordTier, isGiant);
          this.vfx.spawnPopup(p.x + p.w / 2, p.y - 22, '⚔ 승룡 성광참!', '#ffd86b');
          this.projectiles.push({
            fromPlayer: true, kind: 'sword_wave', tier: this.rpg.swordTier,
            x: p.x - 4, y: p.y - 42, w: 54, h: 42,
            vx: p.facing * 200, vy: -620,
            dmg: sword.atk + 1, pierce: true, hitBoss: false, life: 0.45
          });
          if (this.stageModes) this.stageModes.onPlayerAttack();
        } else if (this.keys.down && p.onGround) {
          // 💨 DOWN + SLASH (GROUND): 지열 슬라이드 참 (Low Crouch Dash Slash & Low Brick Shatter!)
          p.activeSkill = 'low_slide';
          if (!p.isCrouching && gDir > 0) {
            p.isCrouching = true; p.y += (p.standH - p.crouchH); p.h = p.crouchH;
          }
          p.comboStep = 2;
          p.comboWindow = 0.48;
          p.slashTimer = 0.28;
          p.slashCooldown = 0.30;
          p.whirlwindTicks = 1;
          p.vx = p.facing * 470;
          p.scaleX = 1.28; p.scaleY = 0.68;
          this._shake(0.13, 5.5, p.facing);
          this.audio.playCombat('slash_combo', 2);
          this.vfx.spawnFootDust(p.x + p.w / 2, p.y + p.h, p.facing, 8, true);
          this.vfx.spawnSlash(p.x + p.w / 2 + p.facing * 14, p.y + p.h * 0.55, p.facing, 1, this.rpg.swordTier, isGiant);
          this.vfx.spawnAfterimage(p.x, p.y, p.facing, 'nopang_slash', this.rpg.swordTier, false);
          this.vfx.spawnPopup(p.x + p.w / 2, p.y - 16, '💨 지열 슬라이드 참!', '#7ef2ff');
          if (this.stageModes) this.stageModes.onPlayerAttack();
        } else if (this.keys.down && !p.onGround) {
          // ☄ DOWN + SLASH (AIR): 유성 낙하 강타 (Meteor Helm-Breaker Dive Slam!)
          p.activeSkill = 'dive_slam';
          p.diveSlamActive = true;
          p.comboStep = 3;
          p.comboWindow = 0;
          p.slashTimer = 0.48;
          p.slashCooldown = 0.36;
          p.whirlwindTicks = 1;
          p.vy = gDir * 840;
          p.vx = p.facing * 120;
          p.scaleX = 0.78; p.scaleY = 1.30;
          this.audio.playCombat('slash_combo', 3);
          this.vfx.spawnSlash(p.x + p.w / 2, p.y + p.h * 0.6, p.facing, 3, this.rpg.swordTier, isGiant);
          this.vfx.spawnAfterimage(p.x, p.y, p.facing, 'nopang_slash', this.rpg.swordTier, isGiant);
          this.vfx.spawnPopup(p.x + p.w / 2, p.y - 18, '☄ 유성 낙하 강타!', '#ff9c54');
        } else {
          // Classic 3-Hit Combo + Whirlwind Finisher
          p.comboStep = (p.comboWindow > 0 && p.comboStep < 3) ? (p.comboStep + 1) : 1;
          p.comboWindow = p.comboStep === 3 ? 0 : 0.48;
          p.slashTimer = p.comboStep === 3 ? 0.36 : 0.20;
          p.slashCooldown = p.comboStep === 3 ? 0.42 : (this.frenzyTimer > 0 ? 0.18 : 0.24);
          p.whirlwindTicks = p.comboStep === 3 ? 3 : 1;

          if (p.comboStep === 1) {
            p.vx += p.facing * 120;
            p.scaleX = 1.18; p.scaleY = 0.88;
          } else if (p.comboStep === 2) {
            if (p.onGround && !p.isCrouching) p.vy = -gDir * 165;
            p.scaleX = 0.86; p.scaleY = 1.22;
          } else {
            p.vx = p.facing * 380;
            p.scaleX = 1.24; p.scaleY = 0.86;
            this.vfx.spawnAfterimage(p.x, p.y, p.facing, 'nopang_slash', this.rpg.swordTier, isGiant);
            this._shake(0.18, 7, p.facing);
          }

          this.audio.playCombat('slash_combo', p.comboStep);
          if (this.stageModes) this.stageModes.onPlayerAttack();
          this.vfx.spawnSlash(p.x + p.w / 2, p.y + p.h * 0.46, p.facing, p.comboStep, this.rpg.swordTier, isGiant);
          if (p.comboStep === 3 && (this.stage.mechanic === 'kraken_ink' || this.stage.mechanic === 'underwater')) {
            this.vfx.spawnElementalBurst(p.x + p.w / 2, p.y + p.h * 0.45, 'ink_clear');
            this.audio.playCombat('sea_burst');
            for (const e of this.enemies) {
              if (e.alive && Math.hypot(e.x - p.x, e.y - p.y) < 260) e.stunTimer = Math.max(e.stunTimer || 0, 1.0);
            }
          }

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
              hitBoss: false,
              life: 0.52
            });
          }
        }
      }

      // MAGIC CAST WITH 0.65s GLOBAL COOLDOWN (MAJ-05!)
      if (this._justPressed('magic') && this.rpg.magicCount > 0 && p.magicCooldown <= 0) {
        this.rpg.magicCount--;
        p.magicCooldown = 0.65;
        if (this.rpg.magicType === 'thunder') {
          this.audio.playCombat('thunder');
          this._shake(0.24, 9);
          this.hitStop = 0.045;
          const strikeBox = { x: p.facing > 0 ? p.x : p.x - 450, y: p.y - 200, w: 480, h: 380 };
          let hitAny = false;
          for (const e of this.enemies) {
            if (e.alive && aabb(strikeBox, e)) {
              hitAny = true;
              this.vfx.spawnThunderBolt(e.x + e.w / 2, this.camY, e.y + e.h);
              this._damageEnemy(e, activeRune === 'hellfire' ? 7 : 5, p.facing * 240, true);
            }
          }
          if (this.boss && this.boss.alive && aabb(strikeBox, this.boss)) {
            hitAny = true;
            this.vfx.spawnThunderBolt(this.boss.x + this.boss.w / 2, this.camY, this.boss.y + this.boss.h);
            this._damageBoss(activeRune === 'hellfire' ? 7 : 5, false);
          }
          if (!hitAny) {
            const tx = p.x + p.facing * 210;
            this.vfx.spawnThunderBolt(tx, this.camY, this._findFloorYBelow(tx, p.y));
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
            dmg: activeRune === 'hellfire' ? 4 : 3, bounces: 3, life: 2.2,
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
      p.x = clamp(p.x, minX, maxX);
      this._resolvePlayerX(isGiant);

      const prevBottom = p.y + p.h;
      const prevTop = p.y;
      const wasGround = p.onGround;
      p.y += p.vy * dt;
      p.onGround = false;
      this._resolvePlayerY(prevBottom, isGiant, gDir);
      if (this.stageModes) this.stageModes.resolveMovingPlatforms(p, prevBottom, prevTop);
      if (!wasGround && p.onGround) {
        p.scaleX = 1.22; p.scaleY = 0.80;
        this.vfx.spawnFootDust(p.x + p.w / 2, gDir > 0 ? p.y + p.h : p.y, p.facing, 5, this.rpg.bootsTier >= 3);
        // Meteor Helm-Breaker Seismic Landing Shockwave!
        if (p.diveSlamActive) {
          p.diveSlamActive = false;
          const slamX = p.x + p.w / 2, slamY = gDir > 0 ? p.y + p.h : p.y;
          this.hitStop = 0.055;
          this._shake(0.22, 10);
          this.vfx.zoomPulse = Math.max(this.vfx.zoomPulse, 0.16);
          this.audio.playCombat('crit');
          this.vfx.spawnStompShockwave(slamX, slamY);
          this._spawnParticles(slamX, slamY, '#ff9c54', 24, 300);
          const slamDmg = Math.round((sword.atk + 2) * 1.6);
          for (const e of this.enemies) {
            if (e.alive && Math.hypot((e.x + e.w / 2) - slamX, (e.y + e.h / 2) - slamY) < 175) {
              this._damageEnemy(e, slamDmg, Math.sign((e.x + e.w / 2) - slamX || p.facing) * 320, true);
            }
          }
          if (this.boss && this.boss.alive && Math.hypot((this.boss.x + this.boss.w / 2) - slamX, (this.boss.y + this.boss.h / 2) - slamY) < 210) {
            this._damageBoss(slamDmg, true);
          }
          // Shatter breakable bricks directly under/beside landing impact!
          const btx = Math.floor(slamX / TILE_SIZE);
          const bty = Math.floor((slamY + 8) / TILE_SIZE);
          for (let dx = -1; dx <= 1; dx++) {
            if (this._tileAt(btx + dx, bty) === 3) {
              this._shatterBrick(btx + dx, bty);
            }
          }
        }
      }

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

      // Bottom/Ceiling Pit Recovery (Open World clamps cleanly without pit death!)
      if (this.stage.scrollMode === 'open') {
        p.y = clamp(p.y, 8, this.stage.height * TILE_SIZE - p.h - 8);
      } else if (p.y > this.stage.height * TILE_SIZE + 90 || (gDir < 0 && p.y < -120)) {
        const pitDmg = (this.stageModes && (this.stageModes.mode === 'sky_platformer' || this.stageModes.mode === 'gravity_flip_puzzle')) ? 1 : 2;
        this._hurtPlayer(pitDmg, true);
        if (this.state === 'playing') {
          if (this.stageModes) this.stageModes.gravityDir = 1;
          let rescueX = Math.max(2 * TILE_SIZE, p.x - 3 * TILE_SIZE);
          let rescueY = 4 * TILE_SIZE;
          if (this.stageModes && this.stageModes.platforms.length) {
            // Find nearest solid moving platform behind or near player
            let bestPl = null, bestDist = Infinity;
            for (const pl of this.stageModes.platforms) {
              if (!pl.solid) continue;
              const d = Math.abs((pl.x + pl.w / 2) - p.x);
              if (d < bestDist) { bestDist = d; bestPl = pl; }
            }
            if (bestPl && bestDist < 520) {
              rescueX = bestPl.x + bestPl.w * 0.5 - p.w * 0.5;
              rescueY = bestPl.y - p.h - 24;
            }
          }
          p.x = rescueX;
          p.y = rescueY;
          p.vx = 0; p.vy = 0;
        }
      }

      // Active Sword Hitbox (crisp 3-beat Whirlwind tick rhythm: 0.36 -> 0.24 -> 0.12!)
      if (p.slashTimer > 0) {
        if (p.comboStep === 3 && ((p.whirlwindTicks === 3 && p.slashTimer < 0.24) || (p.whirlwindTicks === 2 && p.slashTimer < 0.12))) {
          p.slashHitSet.clear();
          p.whirlwindTicks--;
        }
        const reach = sword.range * (isGiant ? 1.55 : 1.0);
        let sbox;
        if (p.activeSkill === 'cataclysm' || p.activeSkill === 'ascension' || p.comboStep === 3) {
          const bonusR = (p.activeSkill === 'cataclysm' || p.activeSkill === 'ascension') ? 1.25 : 1.0;
          sbox = {
            x: p.x - reach * 0.78 * bonusR,
            y: p.y - (p.activeSkill === 'ascension' ? 72 : 30),
            w: p.w + reach * 1.56 * bonusR,
            h: p.h + (p.activeSkill === 'ascension' ? 96 : 42)
          };
        } else if (p.activeSkill === 'uppercut') {
          sbox = {
            x: p.x - 24,
            y: p.y - 118,
            w: p.w + reach * 0.85,
            h: p.h + 124
          };
        } else if (p.activeSkill === 'low_slide') {
          sbox = {
            x: p.facing > 0 ? p.x + p.w * 0.25 : p.x + p.w * 0.75 - reach * 1.15,
            y: p.y - 6,
            w: reach * 1.15,
            h: p.h + 14
          };
        } else {
          sbox = {
            x: p.facing > 0 ? p.x + p.w * 0.35 : p.x + p.w * 0.65 - reach,
            y: p.y - (isGiant ? 28 : 10),
            w: reach,
            h: p.h + (isGiant ? 34 : 20)
          };
        }
        const isSpecialSkill = p.activeSkill === 'cataclysm' || p.activeSkill === 'ascension' || p.activeSkill === 'low_slide';
        const isCrit = isSpecialSkill || p.comboStep === 3 || p.parryBuffTimer > 0 || Math.random() < 0.16;
        const dawnBonus = this.dawnBladeTimer > 0 ? 1 : 0;
        const skillBonus = (p.activeSkill === 'cataclysm' || p.activeSkill === 'ascension') ? 3 : (p.activeSkill ? 1 : 0);
        const baseDmg = sword.atk + dawnBonus + skillBonus + (isGiant ? 3 : 0) + (p.comboStep === 3 ? 1 : 0);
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
        // W3 Coral Spitter Counter: Slashing ink_orb projectiles purifies them into Holy Breath heal & particles!
        for (const pr of this.projectiles) {
          if (!pr.fromPlayer && pr.life > 0 && pr.kind === 'ink_orb' && aabb(sbox, pr)) {
            pr.life = 0;
            const px = pr.x + pr.w / 2, py = pr.y + pr.h / 2;
            this.vfx.spawnElementalBurst(px, py, 'ink_clear');
            this._spawnParticles(px, py, '#5eead4', 18, 220);
            this._spawnParticles(px, py, '#ffe566', 10, 170);
            this.audio.play('legendaryDrop', 0.62);
            if (p.hp < p.maxHp) {
              p.hp = Math.min(p.maxHp, p.hp + 1);
              this.vfx.spawnPopup(px, py - 14, '+1 HP ✨ 성광 숨결!', '#7ef2ff', 'crit');
            } else {
              this.rpg.gold += 15;
              this.rpg.score += 150;
              this.vfx.spawnPopup(px, py - 14, '✨ 성광 숨결 정화! +15G', '#ffe566', 'crit');
            }
          }
        }
        // Sword attacks & Crouch-Slide / Uppercut / Specials cleanly shatter breakable bricks (t===3)!
        const tx0 = Math.max(0, Math.floor(sbox.x / TILE_SIZE));
        const tx1 = Math.min(this.stage.width - 1, Math.floor((sbox.x + sbox.w) / TILE_SIZE));
        const ty0 = Math.max(0, Math.floor(sbox.y / TILE_SIZE));
        const ty1 = Math.min(this.stage.height - 1, Math.floor((sbox.y + sbox.h) / TILE_SIZE));
        for (let ty = ty0; ty <= ty1; ty++) {
          for (let tx = tx0; tx <= tx1; tx++) {
            const tile = this._tileAt(tx, ty);
            if (tile === 3) {
              this._shatterBrick(tx, ty);
            } else if ((tile === 4 || tile === 5) && (p.activeSkill === 'uppercut' || p.activeSkill === 'ascension')) {
              this._hitBlockFromBelow(tx, ty, isGiant);
            }
          }
        }
      }

      // Stage 3 Mid-Sanctuary Checkpoint
      if (this.stage.checkpoint && !this.checkpointReached) {
        const cp = this.stage.checkpoint;
        if (Math.hypot(p.x - cp.x, p.y - cp.y) < 88) {
          this.checkpointReached = true;
          this.audio.play('wonder', 0.65);
          this._spawnParticles(cp.x, cp.y, '#7ef2ff', 24, 220);
          this._showBanner('⚑ 중층 피난처 체크포인트 활성화!', '사망 시 이곳에서 모든 수집품과 함께 즉시 재도전할 수 있습니다.', 3.2);
        }
      }

      // Silver Star Shard Relic (Princess Memory Whisper + HP+2 + 1-hit Silver Shield!)
      if (this.starShard && !this.starShard.taken && aabb(p, this.starShard)) {
        this.starShard.taken = true;
        this.rpg.starShards[this.stageIdx] = true;
        p.hp = Math.min(p.maxHp, p.hp + 2);
        p.silverShield = true;
        this.rpg.score += 800;
        this.audio.playCombat('star_shard');
        this._spawnParticles(this.starShard.x + 20, this.starShard.y + 20, '#e0f2fe', 36, 300);
        this.vfx.spawnPopup(p.x + p.w / 2, p.y - 24, '✧ 은빛 별 보호막 & HP+2!', '#7ef2ff', 'crit');
        this._showBanner('✧ 공주의 은빛 별 조각 획득!', this.starShard.whisper, 4.8);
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

      if (this.stage.scrollMode === 'open') {
        this._updateOpenWorldInteractions();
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
          if (this.stage.scrollMode === 'open') {
            if (c.secretIdx !== undefined && this.openSecrets[c.secretIdx]) {
              if (!this.openSecrets[c.secretIdx].found) this._discoverOpenSecret(this.openSecrets[c.secretIdx]);
              this.openSecrets[c.secretIdx].opened = true;
            }
            this._saveOpenWorldSnapshot();
          }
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

    _resolvePlayerY(prevBottom, isGiant, gDir = 1) {
      const p = this.player;
      const left = Math.floor((p.x + 6) / TILE_SIZE);
      const right = Math.floor((p.x + p.w - 6) / TILE_SIZE);
      if (gDir < 0) {
        // Inverted Ceiling Gravity (World 6 gravity_flip_puzzle!)
        if (p.vy <= 0) {
          const ty = Math.floor(p.y / TILE_SIZE);
          for (let tx = left; tx <= right; tx++) {
            const t = this._tileAt(tx, ty);
            if (this._isSolid(t)) {
              p.y = (ty + 1) * TILE_SIZE + 0.01;
              p.vy = 0;
              p.onGround = true;
              return;
            }
          }
        } else {
          const ty = Math.floor((p.y + p.h) / TILE_SIZE);
          for (let tx = left; tx <= right; tx++) {
            const t = this._tileAt(tx, ty);
            if (this._isSolid(t)) {
              p.y = ty * TILE_SIZE - p.h - 0.01;
              p.vy = -40;
              return;
            }
          }
        }
        return;
      }
      if (p.vy >= 0) {
        const ty = Math.floor((p.y + p.h) / TILE_SIZE);
        for (let tx = left; tx <= right; tx++) {
          const t = this._tileAt(tx, ty);
          const tileTop = ty * TILE_SIZE;
          const canOneWay = this._isOneWay(t) && p.dropThroughTimer <= 0 && prevBottom <= tileTop + 14;
          if (this._isSolid(t) || canOneWay) {
            // Tile 10: Bell Jump Pad (super bounce vy = -980 + airJump refill!)
            if (t === 10) {
              p.y = tileTop - p.h;
              p.vy = -980;
              p.onGround = false;
              p.airJumpsLeft = this.getBoots().doubleJump ? 1 : 0;
              p.scaleX = 0.76; p.scaleY = 1.32;
              this.bellPadTimers.set(`${tx},${ty}`, 0.25);
              this.audio.playCombat('bell_pad');
              this.vfx.spawnStompShockwave(tx * TILE_SIZE + 32, tileTop + 4);
              return;
            }
            // Tile 11: Crumble Clockwork Platform (0.65s shake before breaking!)
            if (t === 11) {
              const key = `${tx},${ty}`;
              if (!this.crumbleStates.has(key)) {
                this.crumbleStates.set(key, { shakeTimer: 0.65, broken: false, respawnTimer: 0 });
              }
            }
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

    // === MINI-PET COMPANIONS (BELLI, BONY, LULU) ===
    _updateMiniPets(dt) {
      const p = this.player;
      if (!p || !this.pets.length) return;

      const findNearestTarget = (maxRange) => {
        let best = null, bestDist = maxRange;
        if (this.boss && this.boss.alive) {
          const d = Math.hypot((this.boss.x + this.boss.w / 2) - p.x, (this.boss.y + this.boss.h / 2) - p.y);
          if (d < bestDist) { bestDist = d; best = { isBoss: true, obj: this.boss }; }
        }
        for (const e of this.enemies) {
          if (!e.alive) continue;
          const d = Math.hypot((e.x + e.w / 2) - p.x, (e.y + e.h / 2) - p.y);
          if (d < bestDist) { bestDist = d; best = { isBoss: false, obj: e }; }
        }
        return best;
      };

      for (const pet of this.pets) {
        if (pet.attackAnim > 0) pet.attackAnim -= dt;
        if (pet.guardCooldown > 0) pet.guardCooldown -= dt;
        if (pet.warnTimer > 0) pet.warnTimer -= dt;
        pet.facing = p.facing;

        // Formation target positions
        let tx = p.x + p.w / 2, ty = p.y + p.h / 2;
        if (pet.id === 'belli') {
          tx = p.x + p.w / 2 - p.facing * 54;
          ty = p.y - 6 + Math.sin(this.time * 4) * 7;
        } else if (pet.id === 'bony') {
          if (pet.dashTimer > 0 && pet.dashTarget) {
            pet.dashTimer -= dt;
            tx = pet.dashTarget.x;
            ty = pet.dashTarget.y;
          } else {
            tx = p.x + p.w / 2 - p.facing * 38;
            const flY = this._findFloorYBelow(tx, p.y + p.h - 8);
            ty = (Math.abs(flY - (p.y + p.h)) < 96) ? (flY - 20) : (p.y + p.h - 24);
          }
        } else if (pet.id === 'lulu') {
          tx = p.x + p.w / 2 + p.facing * 14;
          ty = p.y - 44 + Math.cos(this.time * 3.5) * 8;
        } else if (pet.id === 'zephyr') {
          tx = p.x + p.w / 2 - p.facing * 82;
          ty = p.y - 36 + Math.sin(this.time * 4.8) * 9;
        } else if (pet.id === 'coral') {
          tx = p.x + p.w / 2 + p.facing * 42;
          ty = p.y - 26 + Math.cos(this.time * 3.2) * 8;
        } else if (pet.id === 'spark') {
          tx = p.x + p.w / 2 - p.facing * 68;
          ty = p.y + 14 + Math.sin(this.time * 6.0) * 6;
        } else if (pet.id === 'glaci') {
          tx = p.x + p.w / 2 + p.facing * 26;
          ty = p.y - 62 + Math.sin(this.time * 3.8 + 1.1) * 7;
        }
        pet.x += (tx - pet.x) * Math.min(1, dt * 8.5);
        pet.y += (ty - pet.y) * Math.min(1, dt * 8.5);

        // Passive Utilities
        if (pet.id === 'belli') {
          // 175px Coin & Gold Drop Magnet!
          for (const c of this.coins) {
            if (c.taken) continue;
            const d = Math.hypot(c.x - p.x, c.y - p.y);
            if (d < 175 && d > 1) {
              c.x += ((p.x + p.w / 2 - c.x) / d) * 390 * dt;
              c.y += ((p.y + p.h / 2 - c.y) / d) * 390 * dt;
            }
          }
          for (const dr of this.drops) {
            if (dr.kind !== 'gold') continue;
            const d = Math.hypot(dr.x - p.x, dr.y - p.y);
            if (d < 175 && d > 1) {
              dr.x += ((p.x + p.w / 2 - dr.x) / d) * 390 * dt;
              dr.y += ((p.y + p.h / 2 - dr.y) / d) * 390 * dt;
            }
          }
        } else if (pet.id === 'lulu') {
          // Telegraph Warning & Secret Shimmer (240px)
          const bossWarn = this.boss && this.boss.alive && this.boss.telegraphTimer > 0;
          const enemyWarn = this.enemies.some(e => e.alive && e.telegraphTimer > 0 && Math.hypot(e.x - p.x, e.y - p.y) < 520);
          if (bossWarn || enemyWarn) pet.warnTimer = 0.25;

          if (this.starShard && !this.starShard.taken && Math.hypot(this.starShard.x - p.x, this.starShard.y - p.y) < 240) {
            if (Math.random() < dt * 4) {
              this._spawnParticles(pet.x + (this.starShard.x - pet.x) * 0.35, pet.y + (this.starShard.y - pet.y) * 0.35, '#d8b4fe', 2, 60);
            }
            if (this.petToastCooldown <= 0) this._showPetToast(STORY.PET_INFO.lulu.quotes.secret, 2.8);
          }
        }

        // Pet Attacks (balanced 2.12 total DPS, cool-tone translucent projectiles)
        pet.attackTimer -= dt;
        if (pet.attackTimer <= 0) {
          const range = pet.id === 'bony' ? 145 : (pet.id === 'lulu' ? 460 : 360);
          const tgt = findNearestTarget(range);
          if (!tgt) {
            pet.attackTimer = 0.35;
            continue;
          }
          const tObj = tgt.obj;
          const tCx = tObj.x + tObj.w / 2;
          const tCy = tObj.y + tObj.h * 0.45;
          pet.facing = tCx >= pet.x ? 1 : -1;
          pet.attackAnim = 0.25;

          if (pet.id === 'belli') {
            pet.attackTimer = 2.6;
            const ang = Math.atan2(tCy - pet.y, tCx - pet.x);
            this.projectiles.push({
              fromPlayer: true, isPet: true, kind: 'pet_chime',
              x: pet.x - 8, y: pet.y - 8, w: 16, h: 16,
              vx: Math.cos(ang) * 440, vy: Math.sin(ang) * 440,
              dmg: 1, life: 1.4
            });
            this.audio.playCombat('pet_chime');
          } else if (pet.id === 'bony') {
            pet.attackTimer = 2.2;
            pet.dashTarget = { x: tCx, y: tCy };
            pet.dashTimer = 0.22;
            if (tgt.isBoss) this._damageBoss(2, false, true);
            else this._damageEnemy(tObj, 2, pet.facing * 120, false, true);
            this.audio.playCombat('guard_clang');
          } else if (pet.id === 'lulu') {
            pet.attackTimer = 2.4;
            const ang = Math.atan2(tCy - pet.y, tCx - pet.x);
            this.projectiles.push({
              fromPlayer: true, isPet: true, kind: 'pet_starbolt',
              homing: true,
              x: pet.x - 7, y: pet.y - 7, w: 14, h: 14,
              vx: Math.cos(ang) * 480, vy: Math.sin(ang) * 480,
              dmg: 2, life: 1.6
            });
            this.audio.playCombat('pet_chime');
          } else if (pet.id === 'zephyr' || pet.id === 'coral' || pet.id === 'spark' || pet.id === 'glaci') {
            pet.attackTimer = pet.id === 'spark' ? 2.0 : (pet.id === 'zephyr' ? 2.3 : 2.5);
            const ang = Math.atan2(tCy - pet.y, tCx - pet.x);
            this.projectiles.push({
              fromPlayer: true, isPet: true, kind: 'pet_starbolt',
              element: pet.id === 'spark' ? 'fire' : null,
              homing: pet.id === 'zephyr' || pet.id === 'glaci',
              x: pet.x - 7, y: pet.y - 7, w: 14, h: 14,
              vx: Math.cos(ang) * 490, vy: Math.sin(ang) * 490,
              dmg: 2, life: 1.6
            });
            if (pet.id === 'glaci' && !tgt.isBoss) tObj.stunTimer = Math.max(tObj.stunTimer || 0, 0.45);
            this.audio.playCombat('pet_chime');
          }
        }
      }
    }

    // === PENDULUMS (STAGE 3 VERTICAL SPIRE HAZARD, PARRYABLE!) ===
    _updatePendulums(dt) {
      if (!this.pendulums.length) return;
      const p = this.player;
      for (const pn of this.pendulums) {
        const theta = pn.amp * Math.sin(this.time * pn.speed + pn.phase);
        const bx = pn.anchorX + Math.sin(theta) * pn.length;
        const by = pn.anchorY + Math.cos(theta) * pn.length;
        pn.bobX = bx; pn.bobY = by;
        const bobBox = { x: bx - 22, y: by - 22, w: 44, h: 44 };
        if (aabb(p, bobBox)) {
          if (p.isGuarding && p.justGuardTimer > 0) {
            this._triggerPerfectParry(bx, by, null);
          } else if (p.isGuarding && p.invuln <= 0) {
            p.invuln = 0.5;
            p.vx = Math.sign(p.x - bx || 1) * 220;
            this.audio.playCombat('guard_clang');
            this.vfx.spawnGuardBlock(bx, by, p.facing);
          } else {
            this._hurtPlayer(1);
          }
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
        this.audio.startBgm(this.bossActive ? (this.stage.bossBgm || 'boss_mid') : this.stage.bgm);
        this._spawnParticles(this.wonderSeed.x + 24, this.wonderSeed.y + 24, '#ffd95a', 40, 320);
        this._showBanner('🌟 원더 시드 획득! (WONDER SEED)', '현실이 안정되며 보너스 +60G & +1200점을 획득했습니다!', 3.2);
      }

      if (this.wonderActive) {
        this.wonderTimer -= dt;
        if (this.stage.wonderType !== 'berserk_giant') {
          this.wonderSpawnAccum += dt;
          if (this.wonderSpawnAccum >= 0.42) {
            this.wonderSpawnAccum = 0;
            if (this.stage.scrollMode === 'vertical') {
              // CRIT-03 Fix: spawn inside vertical spire vortex at camY - 24 with ignoreTiles: true!
              this.drops.push({
                kind: 'gold', value: 5, ignoreTiles: true, spiral: true,
                x: 10.5 * TILE_SIZE + Math.random() * 4.5 * TILE_SIZE,
                y: this.camY - 24, w: 30, h: 30,
                vx: 0, vy: 135, life: 6.5
              });
            } else {
              this.drops.push({
                kind: 'gold', value: 5,
                x: this.camX + 120 + Math.random() * (VW - 240),
                y: -30, w: 30, h: 30,
                vx: -40 + Math.random() * 80, vy: 60, life: 6
              });
            }
          }
        }
        if (this.wonderTimer <= 0) {
          this.wonderActive = false;
          this.audio.startBgm(this.bossActive ? (this.stage.bossBgm || 'boss_mid') : this.stage.bgm);
        }
      }
    }

    _triggerPerfectParry(impactX, impactY, attackerEnemy = null, bonusStun = 1.5) {
      const p = this.player;
      p.invuln = Math.max(p.invuln, 0.65);
      p.parryBuffTimer = 3.2;
      this.rpg.magicCount = Math.min(9, this.rpg.magicCount + 1);
      this.rpg.score += 350;
      this.hitStop = 0.065;
      this.slowMoTimer = 0.18;
      this._shake(0.24, 11);
      this.audio.playCombat('just_parry');
      this.stageParryCount++;
      this.vfx.spawnPerfectParry(impactX, impactY);
      if (this.stage.mechanic === 'frost_ice') {
        this.vfx.spawnElementalBurst(impactX, impactY, 'thaw');
        this.audio.playCombat('frost_shatter');
        for (const e of this.enemies) {
          if (e.alive && Math.hypot(e.x - impactX, e.y - impactY) < 220) this._damageEnemy(e, 4, Math.sign(e.x - impactX) * 280, true);
        }
      } else if (this.stage.mechanic === 'storm_wind' || this.stage.mechanic === 'dragon_flight') {
        this.vfx.spawnElementalBurst(impactX, impactY, 'storm_dash');
        this.player.vx = this.player.facing * 540;
        this.player.invuln = Math.max(this.player.invuln, 0.75);
      } else if (this.stage.mechanic === 'gravity_void') {
        this.vfx.spawnElementalBurst(impactX, impactY, 'void_flip');
        this.audio.playCombat('void_warp');
        this.frenzyTimer = Math.max(this.frenzyTimer, 3.0);
      } else if (this.stage.mechanic === 'hellforge') {
        this.audio.playCombat('forge_anvil');
      }
      this._registerComboHit();
      if (attackerEnemy) {
        attackerEnemy.stunTimer = Math.max(attackerEnemy.stunTimer || 0, bonusStun);
        if (attackerEnemy.saw) {
          // Just-Parrying a Clockwork Saw launches it backward through other enemies!
          attackerEnemy.stunTimer = 0;
          attackerEnemy.reversed = true;
          attackerEnemy.vx = p.facing * 490;
          this.vfx.spawnPopup(attackerEnemy.x, attackerEnemy.y - 22, '⚙ 톱날 역습!', '#fde047', 'crit');
        } else if (!attackerEnemy.flying) {
          attackerEnemy.x += (attackerEnemy.x > p.x ? 1 : -1) * 44;
        }
      }
    }

    _updateEnemies(dt) {
      const p = this.player;
      const isGiant = this.wonderActive && this.stage.wonderType === 'berserk_giant';
      for (const e of this.enemies) {
        if (!e.alive) continue;
        // 2-axis activation distance for vertical Stage 3 support!
        if (Math.hypot(e.x - p.x, e.y - p.y) > VW * 1.15) continue;
        e.animTime += dt * 7;
        if (e.hurtTimer > 0) e.hurtTimer -= dt;
        // W4 Slag Bomber 0.6s flashing death countdown -> Lava Explosion damaging nearby enemies!
        if (e.dyingExplosionTimer > 0) {
          e.dyingExplosionTimer -= dt;
          e.vy = Math.min(820, e.vy + 1650 * dt);
          e.x += e.vx * dt;
          e.vx *= 0.94;
          e.y += e.vy * dt;
          const tyB = Math.floor((e.y + e.h) / TILE_SIZE);
          const txC = Math.floor((e.x + e.w * 0.5) / TILE_SIZE);
          const under = this._tileAt(txC, tyB);
          if (this._isSolid(under) || this._isOneWay(under)) {
            e.y = tyB * TILE_SIZE - e.h;
            e.vy = 0;
          }
          if (e.dyingExplosionTimer <= 0) {
            e.alive = false;
            const ex = e.x + e.w / 2, ey = e.y + e.h / 2;
            this.vfx.spawnFireballExplosion(ex, ey);
            this._shake(0.18, 9);
            this.audio.play('fireball', 0.9);
            this._spawnParticles(ex, ey, '#ff7b24', 32, 360);
            this.vfx.spawnPopup(ex, ey - 18, '💥 용암 대폭발!', '#ff9c3b', 'crit');
            for (const other of this.enemies) {
              if (other !== e && other.alive && other.dyingExplosionTimer <= 0 && Math.hypot((other.x + other.w / 2) - ex, (other.y + other.h / 2) - ey) < 185) {
                this._damageEnemy(other, 5, Math.sign((other.x + other.w / 2) - ex || 1) * 320, true, false, 'fire');
              }
            }
          }
          continue;
        }
        if (e.stunTimer > 0) { e.stunTimer -= dt; continue; }

        if (e.flying) {
          if (e.turret) {
            // Thunder Turret: stationary floating pylon firing vertical lightning bolts
            e.chargeTimer = (e.chargeTimer + dt) % 2.4;
            e.shootTimer -= dt;
            if (e.shootTimer <= 0 && Math.hypot(e.x - p.x, e.y - p.y) < 580) {
              e.shootTimer = 2.4;
              this.projectiles.push({
                fromPlayer: false, kind: 'hell_orb',
                x: e.x + e.w / 2 - 10, y: e.y + e.h, w: 20, h: 36,
                vx: 0, vy: 360, dmg: 1, life: 2.2
              });
              this.audio.play('fireball', 0.35);
            }
          } else if (e.jelly) {
            // Abyss Jelly: bobs gently and alternates safe/electric-shock state every 2.0s!
            e.y = e.baseY + Math.sin(this.time * 2.6 + e.seed) * 46;
            e.shockActive = ((this.time + e.seed) % 3.2) > 2.0;
          } else if (e.wraith) {
            // Frost Wraith: drifts smoothly straight through solid walls toward player!
            const ang = Math.atan2((p.y + p.h / 2) - (e.y + e.h / 2), (p.x + p.w / 2) - (e.x + e.w / 2));
            e.x += Math.cos(ang) * e.speed * dt;
            e.y += Math.sin(ang) * e.speed * 0.75 * dt;
            e.facing = Math.cos(ang) >= 0 ? 1 : -1;
          } else if (e.angler) {
            // Blood Angler: slow patrol until player enters 320px, then fast ambush lunge!
            const dist = Math.hypot(p.x - e.x, p.y - e.y);
            if (e.lungeTimer > 0) {
              e.lungeTimer -= dt;
              e.x += e.vx * dt;
              e.y += e.vy * dt;
            } else if (dist < 320) {
              const ang = Math.atan2(p.y - e.y, p.x - e.x);
              e.vx = Math.cos(ang) * 320;
              e.vy = Math.sin(ang) * 240;
              e.facing = e.vx >= 0 ? 1 : -1;
              e.lungeTimer = 0.72;
            } else {
              e.x += Math.cos(this.time * 1.4 + e.seed) * 60 * dt;
              e.y = e.baseY + Math.sin(this.time * 2.2 + e.seed) * 32;
            }
          } else if (e.diveBat) {
            // Blood Bat: dives in V-arc toward player when within 380px
            const dist = Math.hypot(p.x - e.x, p.y - e.y);
            if (dist < 380 && e.lungeTimer <= 0) {
              e.lungeTimer = 1.1;
              e.vx = Math.sign(p.x - e.x || -1) * 240;
            }
            if (e.lungeTimer > 0) {
              e.lungeTimer -= dt;
              e.x += e.vx * dt;
              e.y = e.baseY + Math.sin((1.1 - e.lungeTimer) / 1.1 * Math.PI) * 140;
            } else {
              e.x += Math.sin(this.time * 2 + e.seed) * 70 * dt;
              e.y = e.baseY + Math.cos(this.time * 3 + e.seed) * 18;
            }
            e.facing = e.vx >= 0 ? 1 : -1;
          } else if (e.lancer) {
            // Sky Lancer: 0.45s telegraph then fast diagonal lance dive!
            if (e.telegraphTimer > 0) {
              e.telegraphTimer -= dt;
              if (e.telegraphTimer <= 0) {
                const ang = Math.atan2(p.y - e.y, p.x - e.x);
                e.vx = Math.cos(ang) * 410;
                e.vy = Math.sin(ang) * 320;
                e.lungeTimer = 0.65;
              }
            } else if (e.lungeTimer > 0) {
              e.lungeTimer -= dt;
              e.x += e.vx * dt;
              e.y += e.vy * dt;
            } else {
              e.x += Math.sin(this.time * 1.8 + e.seed) * 90 * dt;
              e.y += (e.baseY - e.y) * Math.min(1, dt * 2.2);
              e.facing = p.x >= e.x ? 1 : -1;
              e.shootTimer -= dt;
              if (e.shootTimer <= 0 && Math.hypot(p.x - e.x, p.y - e.y) < 480) {
                e.shootTimer = 2.6;
                e.telegraphTimer = 0.45;
              }
            }
          } else if (e.iceDropper) {
            // Ice Bomber: hovers overhead and drops vertical icicle spears when above player!
            e.x += e.vx * dt;
            e.y = e.baseY + Math.sin(this.time * 3 + e.seed) * 20;
            if (Math.abs(e.x - p.x) > 420) e.vx = Math.sign(p.x - e.x) * e.speed;
            e.facing = e.vx >= 0 ? 1 : -1;
            e.shootTimer -= dt;
            if (e.shootTimer <= 0 && Math.abs(e.x - p.x) < 160) {
              e.shootTimer = 1.9;
              this.projectiles.push({
                fromPlayer: false, kind: 'hell_orb',
                x: e.x + e.w / 2 - 8, y: e.y + e.h, w: 16, h: 32,
                vx: 0, vy: 420, dmg: 1, life: 2.2
              });
            }
          } else if (e.orbiter) {
            // Astral Orbiter: floats while 2 orbiting spheres periodically fire a void bolt
            e.x += Math.cos(this.time * 1.4 + e.seed) * 75 * dt;
            e.y = e.baseY + Math.sin(this.time * 2.1 + e.seed) * 52;
            e.shootTimer -= dt;
            if (e.shootTimer <= 0 && Math.hypot(e.x - p.x, e.y - p.y) < 520) {
              e.shootTimer = 2.5;
              const ang = Math.atan2(p.y - e.y, p.x - e.x);
              this.projectiles.push({
                fromPlayer: false, kind: 'hell_orb',
                x: e.x + e.w / 2, y: e.y + e.h / 2, w: 20, h: 20,
                vx: Math.cos(ang) * 290, vy: Math.sin(ang) * 290, dmg: 1, life: 2.8
              });
            }
          } else {
            e.x += e.vx * dt;
            e.y = e.baseY + Math.sin(e.animTime * 0.65) * 44;
            if (e.x < this.camX - 100 || Math.abs(e.x - p.x) > 480) {
              e.vx = Math.sign(p.x - e.x) * e.speed;
            }
            e.facing = e.vx >= 0 ? 1 : -1;
            // Storm Wyvern 3-way lightning fan!
            if (e.spreadShot) {
              e.shootTimer -= dt;
              if (e.shootTimer <= 0 && Math.hypot(e.x - p.x, e.y - p.y) < 620) {
                e.shootTimer = 2.3;
                const baseAng = Math.atan2((p.y + p.h / 2) - (e.y + e.h / 2), (p.x + p.w / 2) - (e.x + e.w / 2));
                for (const off of [-0.26, 0, 0.26]) {
                  this.projectiles.push({
                    fromPlayer: false, kind: 'hell_orb',
                    x: e.x + e.w / 2, y: e.y + e.h / 2, w: 20, h: 20,
                    vx: Math.cos(baseAng + off) * 320, vy: Math.sin(baseAng + off) * 320, dmg: 1, life: 2.5
                  });
                }
              }
            }
          }
        } else {
          // Ground enemies + Clockwork Saw reversal, Forge Golem shockwave, Void Blinker backstab teleport!
          if (e.saw && e.reversed) {
            e.x += e.vx * dt;
            for (const other of this.enemies) {
              if (other !== e && other.alive && aabb(e, other)) {
                this._damageEnemy(other, 6, Math.sign(e.vx) * 300, true);
              }
            }
            if (Math.abs(e.x - p.x) > 900) e.alive = false;
            continue;
          }
          if (e.blinker) {
            if (e.blinkTelegraph > 0) {
              e.blinkTelegraph -= dt;
              if (e.blinkTelegraph <= 0) {
                e.x = clamp(p.x - p.facing * 92, 64, this.stage.width * TILE_SIZE - 128);
                e.y = p.y;
                e.facing = p.facing;
                this._spawnParticles(e.x + e.w / 2, e.y + e.h / 2, '#e879f9', 14, 180);
              }
            } else {
              e.blinkCooldown -= dt;
              if (e.blinkCooldown <= 0 && Math.hypot(e.x - p.x, e.y - p.y) < 420) {
                e.blinkCooldown = 3.6;
                e.blinkTelegraph = 0.55;
              }
            }
          }
          if (e.golem) {
            if (e.attackWindup > 0) {
              e.attackWindup -= dt;
              if (e.attackWindup <= 0) {
                this._shake(0.14, 5);
                for (const sdir of [-1, 1]) {
                  this.projectiles.push({
                    fromPlayer: false, kind: 'hell_orb',
                    x: e.x + e.w / 2, y: e.y + e.h - 24, w: 28, h: 24,
                    vx: sdir * 290, vy: 0, dmg: 1, life: 1.9
                  });
                }
              }
            } else {
              e.shootTimer -= dt;
              if (e.shootTimer <= 0 && Math.hypot(e.x - p.x, e.y - p.y) < 380) {
                e.shootTimer = 3.2;
                e.attackWindup = 0.55;
              }
            }
          }
          // W1 Ghoul: low high-speed crawler with sudden forward pounce leap!
          if (e.lowCrawler) {
            if (e.lungeTimer > 0) {
              e.lungeTimer -= dt;
            } else {
              e.shootTimer -= dt;
              const dist = Math.hypot(e.x - p.x, e.y - p.y);
              if (e.shootTimer <= 0 && dist < 270 && dist > 55 && Math.abs(e.y - p.y) < 90) {
                e.shootTimer = 2.4;
                e.lungeTimer = 0.55;
                e.facing = Math.sign(p.x - e.x) || -1;
                e.vx = e.facing * 295;
                e.vy = -340;
              }
            }
          }
          // W5 Frost Wendigo: forward frost breath cone!
          if (e.wendigo) {
            if (e.breathTimer > 0) {
              e.breathTimer -= dt;
              const dir = e.facing >= 0 ? 1 : -1;
              const breathBox = {
                x: dir > 0 ? e.x + e.w * 0.6 : e.x - 168,
                y: e.y + 8,
                w: 168,
                h: e.h - 12
              };
              if (Math.random() < 0.45) {
                this._spawnParticles(e.x + e.w * 0.5 + dir * (35 + Math.random() * 120), e.y + e.h * 0.4 + (Math.random() - 0.5) * 34, '#bae6fd', 2, 130);
              }
              if (aabb(p, breathBox)) {
                if (p.isGuarding && p.justGuardTimer > 0) {
                  this._triggerPerfectParry(p.x + p.w / 2 + p.facing * 24, p.y + 34, e);
                  e.breathTimer = 0;
                } else if (!p.isGuarding) {
                  this._hurtPlayer(1);
                }
              }
            } else if (e.attackWindup > 0) {
              e.attackWindup -= dt;
              e.facing = Math.sign(p.x - e.x) || -1;
              if (e.attackWindup <= 0) {
                e.breathTimer = 0.78;
                this.audio.play('fireball', 0.42);
              }
            } else {
              e.shootTimer -= dt;
              if (e.shootTimer <= 0 && Math.hypot(e.x - p.x, e.y - p.y) < 310) {
                e.shootTimer = 3.1;
                e.attackWindup = 0.45;
                e.facing = Math.sign(p.x - e.x) || -1;
              }
            }
          }
          // W6 Eclipse Void Archon: simultaneous ceiling & floor dual void sword-waves!
          if (e.archon) {
            if (e.attackWindup > 0) {
              e.attackWindup -= dt;
              e.facing = Math.sign(p.x - e.x) || -1;
              if (e.attackWindup <= 0) {
                const dir = e.facing;
                const floorWaveY = e.y + e.h - 28;
                let ceilWaveY = Math.max(TILE_SIZE, e.y - 165);
                const txArch = Math.floor((e.x + e.w / 2) / TILE_SIZE);
                for (let ty = Math.floor(e.y / TILE_SIZE) - 1; ty >= 0; ty--) {
                  if (this._isSolid(this._tileAt(txArch, ty))) {
                    ceilWaveY = (ty + 1) * TILE_SIZE + 8;
                    break;
                  }
                }
                for (const wy of [floorWaveY, ceilWaveY]) {
                  this.projectiles.push({
                    fromPlayer: false, kind: 'void_wave',
                    x: e.x + e.w / 2 + dir * 14, y: wy, w: 30, h: 26,
                    vx: dir * 340, vy: 0, dmg: 1, life: 2.4
                  });
                }
                this.vfx.spawnElementalBurst(e.x + e.w / 2, e.y + e.h * 0.35, 'void_flip');
                this.audio.playCombat('thunder');
              }
            } else {
              e.shootTimer -= dt;
              if (e.shootTimer <= 0 && Math.hypot(e.x - p.x, e.y - p.y) < 480) {
                e.shootTimer = 2.9;
                e.attackWindup = 0.55;
                e.facing = Math.sign(p.x - e.x) || -1;
              }
            }
          }

          e.vy = Math.min(820, e.vy + 1650 * dt);
          if (e.telegraphTimer <= 0 && e.speed > 0 && e.attackWindup <= 0 && e.breathTimer <= 0) {
            e.x += e.vx * dt;
            const leadX = e.vx > 0 ? e.x + e.w + 4 : e.x - 4;
            const txAhead = Math.floor(leadX / TILE_SIZE);
            const tyMid = Math.floor((e.y + e.h * 0.5) / TILE_SIZE);
            const tyFloor = Math.floor((e.y + e.h + 6) / TILE_SIZE);
            const floorAhead = this._tileAt(txAhead, tyFloor);
            const hasFloorAhead = this._isSolid(floorAhead) || this._isOneWay(floorAhead);
            if (this._isSolid(this._tileAt(txAhead, tyMid)) || !hasFloorAhead) {
              e.vx = -e.vx;
            }
            e.facing = e.vx >= 0 ? 1 : -1;
          }

          e.y += e.vy * dt;
          const tyB = Math.floor((e.y + e.h) / TILE_SIZE);
          const txC = Math.floor((e.x + e.w * 0.5) / TILE_SIZE);
          const under = this._tileAt(txC, tyB);
          if (this._isSolid(under) || this._isOneWay(under)) {
            e.y = tyB * TILE_SIZE - e.h;
            e.vy = 0;
          }

          if (e.shoots) {
            if (e.telegraphTimer > 0) {
              e.telegraphTimer -= dt;
              e.facing = Math.sign(p.x - e.x) || -1;
              if (e.telegraphTimer <= 0) {
                const dir = e.facing;
                if (e.bomber || e.lobInk) {
                  // Parabolic lava bomb / W3 Coral Spitter dual slashable ink orbs!
                  const shots = e.lobInk ? [-260, -180] : [-380];
                  for (const svy of shots) {
                    this.projectiles.push({
                      fromPlayer: false, kind: e.lobInk ? 'ink_orb' : 'hell_orb',
                      x: e.x + e.w / 2, y: e.y + 18, w: 24, h: 24,
                      vx: dir * (e.bomber ? 240 : 280), vy: svy, gravity: 760, dmg: 1, life: 2.6
                    });
                  }
                } else if (e.bloodCurse) {
                  // W1 Cultist aimed crimson blood-curse orb!
                  const ang = Math.atan2((p.y + p.h * 0.45) - (e.y + 24), (p.x + p.w * 0.5) - (e.x + e.w * 0.5));
                  this.projectiles.push({
                    fromPlayer: false, kind: 'blood_curse',
                    x: e.x + e.w / 2, y: e.y + 20, w: 22, h: 22,
                    vx: Math.cos(ang) * 305, vy: Math.sin(ang) * 210, dmg: 1, life: 2.8
                  });
                } else {
                  this.projectiles.push({
                    fromPlayer: false, kind: 'hell_orb',
                    x: e.x + e.w / 2, y: e.y + 26, w: 24, h: 24,
                    vx: dir * 340, vy: 0, dmg: 1, life: 2.8
                  });
                }
                this.audio.play('fireball', 0.45);
              }
            } else {
              e.shootTimer -= dt;
              if (e.shootTimer <= 0 && Math.hypot(e.x - p.x, e.y - p.y) < 520) {
                e.shootTimer = e.bomber ? 2.2 : 2.6;
                e.telegraphTimer = e.telegraphDuration;
                e.facing = Math.sign(p.x - e.x) || -1;
              }
            }
          }
        }

        if (aabb(p, e)) {
          if (isGiant) {
            this._damageEnemy(e, 99, p.facing * 420, true);
          } else if (e.jelly && e.shockActive) {
            this._hurtPlayer(1);
          } else if (e.canStomp && p.vy > 40 && (p.y + p.h - p.vy * dt) <= e.y + 28) {
            p.vy = e.jelly ? -780 : -545;
            p.scaleX = 1.32; p.scaleY = 0.70;
            this.hitStop = 0.042;
            this._shake(0.11, 6);
            this.audio.play('stomp', 0.7);
            this.vfx.spawnStompShockwave(e.x + e.w / 2, e.y + 8);
            if (e.jelly) this.vfx.spawnPopup(e.x + e.w / 2, e.y - 16, '⚡ 슈퍼 스프링!', '#7ef2ff', 'crit');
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

    _damageEnemy(e, dmg, knockX = 0, isCrit = false, fromPet = false, element = null) {
      if (!e.alive || e.dyingExplosionTimer > 0) return;
      // Shield Templar blocks frontal normal attacks (stomp, backstab, crit, or parry-stun breaks through!)
      if (e.frontShield && !isCrit && !fromPet && e.stunTimer <= 0 && knockX !== 0 && Math.sign(knockX) === -e.facing) {
        this.audio.playCombat('guard_clang');
        this.vfx.spawnGuardBlock(e.x + e.w / 2 + e.facing * 24, e.y + e.h * 0.45, e.facing);
        this.vfx.spawnPopup(e.x + e.w / 2, e.y - 12, '🛡 방패 막힘! 뒤/밟기!', '#ffd86b');
        return;
      }
      // W5 Frost Wendigo: 2x Fire Weakness (Fireball magic, Spark pet, or Lava Explosion!)
      let fireWeakHit = false;
      if (e.fireWeakness && element === 'fire') {
        dmg = Math.round(dmg * 2);
        isCrit = true;
        fireWeakHit = true;
        e.stunTimer = Math.max(e.stunTimer || 0, 0.75);
        e.breathTimer = 0;
        this.vfx.spawnElementalBurst(e.x + e.w / 2, e.y + e.h * 0.45, 'thaw');
      }
      e.hp -= dmg;
      e.hurtTimer = 0.16;
      e.x += knockX * 0.08;
      if (!fromPet) {
        this.hitStop = isCrit ? 0.055 : 0.032;
        this._shake(isCrit ? 0.16 : 0.10, isCrit ? 7.5 : 4.2, Math.sign(knockX));
        this._registerComboHit();
        this.audio.playCombat(isCrit ? 'crit' : 'hit');
        this.vfx.spawnHitImpact(e.x + e.w / 2, e.y + e.h * 0.45, Math.sign(knockX) || this.player.facing, this.rpg.swordTier, isCrit, this.wonderActive && this.stage.wonderType === 'berserk_giant');
      }
      this.vfx.spawnPopup(
        e.x + e.w / 2, e.y - 10,
        fireWeakHit ? `🔥 화염 약점! -${dmg}` : (fromPet ? `-${dmg}` : (isCrit ? `CRIT! -${dmg} ✦` : `-${dmg}`)),
        fireWeakHit ? '#ff9c3b' : (fromPet ? '#bae6fd' : (isCrit ? '#ffe566' : '#ffffff')),
        fireWeakHit ? 'crit' : (fromPet ? 'pet' : (isCrit ? 'crit' : 'normal'))
      );

      if (e.hp <= 0) {
        if (!e.rewarded) {
          e.rewarded = true;
          this.rpg.score += e.score;
          this.hitStop = Math.max(this.hitStop, 0.048);
          this.vfx.zoomPulse = Math.max(this.vfx.zoomPulse, 0.16);
          this.vfx.spawnHitImpact(e.x + e.w / 2, e.y + e.h * 0.45, Math.sign(knockX) || this.player.facing, this.rpg.swordTier, true, false);
          this.audio.play('stomp', 0.65);
          this._spawnCoinBurst(e.x + e.w / 2, e.y + e.h / 2, e.gold);
          this._spawnParticles(e.x + e.w / 2, e.y + e.h / 2, '#ff4d4d', 24, 310);
          // Blood Rune Badge: heal +1 HP every 4 enemy kills!
          if (this.overworld && this.overworld.equippedBadgeId === 'blood' && this.player) {
            this._bloodKills = (this._bloodKills || 0) + 1;
            if (this._bloodKills >= 4) {
              this._bloodKills = 0;
              if (this.player.hp < this.player.maxHp) {
                this.player.hp++;
                this.audio.play('legendaryDrop', 0.55);
                this.vfx.spawnPopup(this.player.x + this.player.w / 2, this.player.y - 16, '+1 HP 🩸', '#ff6b8b', 'crit');
              }
            }
          }
        }
        // W4 Slag Bomber: 0.6s flashing countdown then lava explosion damaging nearby enemies!
        if (e.bomber) {
          e.hp = 0;
          e.dyingExplosionTimer = 0.6;
          e.vx = Math.sign(knockX || (this.player ? this.player.facing : 1)) * 260;
          e.vy = -120;
          this.vfx.spawnPopup(e.x + e.w / 2, e.y - 22, '💣 0.6s 용암 폭발!', '#ff9c3b', 'crit');
          return;
        }
        // W2 Thunder Turret: spawns 2.5s storm updraft tornado on defeat!
        if (e.turret) {
          this.tempUpdrafts.push({
            x: e.x - 16,
            y: e.y - 240,
            w: e.w + 32,
            h: 300,
            timer: 2.5,
            maxTimer: 2.5
          });
          this.vfx.spawnElementalBurst(e.x + e.w / 2, e.y + e.h / 2, 'storm_dash');
          this.vfx.spawnPopup(e.x + e.w / 2, e.y - 20, '🌪 상승 기류 2.5s!', '#7ef2ff', 'crit');
        }
        e.alive = false;
      }
    }

    // === 4 BOSSES AI & PHASE ENGINE (VALTOR, MORGOTH, LUNARIS, MALAKOR 3P) ===
    _updateBoss(dt) {
      const b = this.boss;
      const p = this.player;
      b.animTime += dt * 4;
      if (b.hurtTimer > 0) b.hurtTimer -= dt;
      if (b.phaseInvuln > 0) b.phaseInvuln -= dt;

      // Smooth Colossal Phase Scale Morphing (P1 -> P2 +28% -> P3 +60~66%!)
      if (b.targetScale && b.renderScale !== b.targetScale) {
        const prevH = b.h;
        const prevW = b.w;
        b.renderScale += (b.targetScale - b.renderScale) * Math.min(1, dt * 4.5);
        if (Math.abs(b.targetScale - b.renderScale) < 0.004) b.renderScale = b.targetScale;
        b.w = Math.round((b.baseW || b.w) * b.renderScale);
        b.h = Math.round((b.baseH || b.h) * b.renderScale);
        b.x -= (b.w - prevW) * 0.5;
        if (!b.flying) b.y -= (b.h - prevH);
      }

      // Active Boss Multi-Layer Telegraph Hazards (Lightning Curtains, Lava Geysers, Tentacle Spires, Ice Pillars, Gravity Wells)
      if (this.bossHazards && this.bossHazards.length > 0) {
        for (const hz of this.bossHazards) {
          hz.delay -= dt;
          if (hz.delay <= 0 && !hz.fired) {
            hz.fired = true;
            hz.activeTimer = hz.activeDur || 0.45;
            if (hz.kind === 'lightning') {
              this.vfx.spawnThunderBolt(hz.x + hz.w / 2, hz.y, hz.y + hz.h);
              this.audio.playCombat('thunder');
            } else if (hz.kind === 'geyser' || hz.kind === 'blood_pillar' || hz.kind === 'tentacle') {
              this.vfx.spawnFireballExplosion(hz.x + hz.w / 2, hz.y + hz.h - 24);
              this.vfx.spawnBossBeam(hz.x + hz.w / 2, hz.y + hz.h, hz.x + hz.w / 2, hz.y, hz.w * 0.72, hz.color || '#f97316', '#fff7cc', hz.activeTimer);
              this._shake(0.18, 7);
              this.audio.play('fireball', 0.6);
            } else if (hz.kind === 'ice_pillar') {
              this.vfx.spawnElementalBurst(hz.x + hz.w / 2, hz.y + hz.h / 2, 'thaw');
              this.vfx.spawnBossBeam(hz.x + hz.w / 2, hz.y + hz.h, hz.x + hz.w / 2, hz.y, hz.w * 0.65, '#38bdf8', '#e0f2fe', hz.activeTimer);
              this.audio.play('boss_roar', 0.45);
            } else if (hz.kind === 'vortex') {
              this.vfx.spawnElementalBurst(hz.x + hz.w / 2, hz.y + hz.h / 2, 'void_flip');
            }
          }
          if (hz.fired) {
            hz.activeTimer -= dt;
            if (hz.kind === 'vortex') {
              const dx = (hz.x + hz.w / 2) - (p.x + p.w / 2);
              p.x += Math.sign(dx) * Math.min(Math.abs(dx), 210 * dt);
            } else if (aabb(p, hz)) {
              if (p.isGuarding && p.justGuardTimer > 0) {
                this._triggerPerfectParry(p.x + p.w / 2, p.y + p.h / 2, b, 1.4);
                hz.activeTimer = 0;
              } else {
                this._hurtPlayer(hz.dmg || 1);
              }
            }
          }
        }
        this.bossHazards = this.bossHazards.filter(hz => !hz.fired || hz.activeTimer > 0);
      }

      // Active Boss Multi-Beam Lasers (Cross Lasers, Triangle Grids, Constellation Lattice, Railgun/Hydro/Meltdown!)
      if (this.bossLasers && this.bossLasers.length > 0) {
        const pcx = p.x + p.w / 2, pcy = p.y + p.h / 2;
        for (const lz of this.bossLasers) {
          lz.timer -= dt;
          if (lz.rotSpeed) {
            lz.angle = (lz.angle || 0) + lz.rotSpeed * dt;
            const len = lz.length || 640;
            lz.x1 = lz.pivotX - Math.cos(lz.angle) * len;
            lz.y1 = lz.pivotY - Math.sin(lz.angle) * len;
            lz.x2 = lz.pivotX + Math.cos(lz.angle) * len;
            lz.y2 = lz.pivotY + Math.sin(lz.angle) * len;
          }
          if (lz.warmup > 0) {
            lz.warmup -= dt;
            continue;
          }
          const dx = lz.x2 - lz.x1, dy = lz.y2 - lz.y1;
          const lenSq = Math.max(1, dx * dx + dy * dy);
          const t = clamp(((pcx - lz.x1) * dx + (pcy - lz.y1) * dy) / lenSq, 0, 1);
          const dist = Math.hypot(pcx - (lz.x1 + t * dx), pcy - (lz.y1 + t * dy));
          if (dist < (lz.width * 0.48 + 14)) {
            if (p.isGuarding && p.justGuardTimer > 0) {
              this._triggerPerfectParry(pcx, pcy, b, 1.5);
              lz.timer = 0;
            } else {
              this._hurtPlayer(lz.dmg || 1, false, !!lz.guardBreak);
            }
          }
        }
        this.bossLasers = this.bossLasers.filter(lz => lz.timer > 0);
      }

      if (b.stunTimer > 0) {
        b.stunTimer -= dt;
        b.vx *= 0.88;
        return;
      }

      // Active Lightning Breath Beam (Malakor P2/P3)
      if (this.bossBreathBeam) {
        const bm = this.bossBreathBeam;
        bm.timer -= dt;
        bm.x = b.facing > 0 ? b.x + b.w - 10 : b.x - bm.w + 10;
        bm.y = b.y + b.h * 0.44;
        if (aabb(p, bm)) {
          if (p.isGuarding && p.justGuardTimer > 0) {
            this._triggerPerfectParry(p.x + p.w / 2 + p.facing * 24, p.y + 34, null);
          } else {
            // Fixed 2 dmg, guard-breaking, unreflectable! (MAJ-05)
            this._hurtPlayer(2, false, true);
          }
        }
        if (bm.timer <= 0) this.bossBreathBeam = null;
      }

      b.facing = p.x < b.x + b.w / 2 ? -1 : 1;

      if (b.flying) {
        // Stage 3 Boss: Lunaris (Aerial figure-8 + vertical dive with 1.1s landing punishment!)
        if (b.diveWait > 0) {
          b.diveWait -= dt;
          b.vx = 0; b.vy = 0;
        } else if (b.diveTimer > 0) {
          b.diveTimer -= dt;
          b.y += b.vy * dt;
          const floorY = (this.stage.bossArenaFloorY || 9 * TILE_SIZE) - b.h;
          if (b.y >= floorY) {
            b.y = floorY;
            b.vy = 0;
            b.diveTimer = 0;
            b.diveWait = 1.15; // Clear melee combo punishment window!
            this._shake(0.28, 9);
            this.vfx.spawnStompShockwave(b.x + b.w / 2, this.stage.bossArenaFloorY - 4);
            this.audio.play('boss_roar', 0.55);
          }
        } else {
          const midX = this.stage.scrollMode === 'open'
            ? ((this.stage.bossArenaMinX + this.stage.bossArenaMaxX) * 0.5 - b.w * 0.5)
            : (this.stage.bossArenaMinX + 6 * TILE_SIZE);
          const midY = this.stage.scrollMode === 'open' && this.stage.bossArenaMinY != null
            ? ((this.stage.bossArenaMinY + this.stage.bossArenaMaxY) * 0.45 - b.h * 0.5)
            : (2.4 * TILE_SIZE);
          const targetX = midX + Math.sin(this.time * (b.phase >= 2 ? 1.65 : 1.15)) * 4.5 * TILE_SIZE;
          const targetY = midY + Math.sin(this.time * 2.3) * 1.1 * TILE_SIZE;
          b.x += (targetX - b.x) * Math.min(1, dt * 3.5);
          b.y += (targetY - b.y) * Math.min(1, dt * 3.5);
        }
      } else {
        // Ground Bosses (Valtor, Morgoth, Malakor)
        if (b.dashTimer > 0) {
          b.dashTimer -= dt;
          if (b.dashTimer <= 0) b.vx = 0;
        }
        b.vy = Math.min(880, b.vy + 1500 * dt);
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        const floorY = (this.stage.bossArenaFloorY || 10 * TILE_SIZE) - b.h;
        if (b.y >= floorY) {
          if (b.vy > 360) {
            this._shake(0.32, 11);
            this.audio.play('boss_roar', 0.55);
            const fAbs = this.stage.bossArenaFloorY || 10 * TILE_SIZE;
            this.vfx.spawnStompShockwave(b.x + b.w / 2, fAbs - 4);
            for (const dir of [-1, 1]) {
              this.projectiles.push({
                fromPlayer: false, kind: 'shockwave',
                x: b.x + b.w / 2, y: fAbs - 34,
                w: 44, h: 34, vx: dir * 360, vy: 0, dmg: 1, life: 2.2
              });
            }
          }
          b.y = floorY;
          b.vy = 0;
          if (b.aiState === 'leap') b.vx = 0;
        }
        const arenaMax = Math.min(this.stage.bossArenaMaxX, this.stage.bossArenaMinX + VW - 24);
        b.x = clamp(b.x, this.stage.bossArenaMinX + 20, arenaMax - b.w);
      }

      // Boss 3-Beat Telegraph & AI Scheduler
      if (b.telegraphTimer > 0) {
        b.telegraphTimer -= dt;
        if (b.telegraphTimer <= 0) this._executeBossAttack();
      } else if (b.phaseInvuln <= 0 && !this.bossBreathBeam && b.diveTimer <= 0 && b.diveWait <= 0 && b.dashTimer <= 0) {
        b.aiTimer -= dt;
        if (b.aiTimer <= 0) this._pickNextBossAttack();
      }

      // Fair Core-Centered Contact Collision (Visual sprite is colossal; hurtbox keeps 22% wing/halo margin!)
      const insetX = Math.round(b.w * 0.22);
      const insetY = Math.round(b.h * 0.18);
      const bHit = { x: b.x + insetX, y: b.y + insetY, w: Math.max(48, b.w - insetX * 2), h: Math.max(56, b.h - insetY) };
      if (aabb(p, bHit)) {
        const isHeavyDash = b.dashTimer > 0;
        const isFinalHeavy = ['malakor', 'carmine', 'azrakal', 'kraken', 'hephaisto', 'bergar', 'astral'].includes(b.type);
        if (p.isGuarding && p.justGuardTimer > 0) {
          const stun = isHeavyDash ? (isFinalHeavy ? 2.2 : 1.8) : 1.25;
          b.dashTimer = 0; b.vx = 0;
          this._triggerPerfectParry(p.x + p.w / 2 + p.facing * 26, p.y + 34, b, stun);
        } else if (isHeavyDash && isFinalHeavy) {
          this._hurtPlayer(2, false, true);
        } else if (p.isGuarding && p.invuln <= 0) {
          p.invuln = 0.45;
          p.vx = -p.facing * 260;
          this.audio.playCombat('guard_clang');
          this.vfx.spawnGuardBlock(p.x + p.w / 2 + p.facing * 26, p.y + 34, p.facing);
        } else {
          this._hurtPlayer(isHeavyDash ? 2 : 1);
        }
      }
    }

    _pickNextBossAttack() {
      const b = this.boss;
      const roll = Math.random();
      const pick = (arr) => arr[Math.floor(roll * arr.length) % arr.length];
      if (b.type === 'valtor') {
        b.telegraphDuration = b.phase >= 2 ? 0.44 : 0.54;
        b.telegraphKind = roll < 0.34 ? 'bell_wave' : (roll < 0.68 ? 'censer_arc' : 'ash_pillar');
        b.aiTimer = b.phase >= 2 ? 1.50 : 2.05;
      } else if (b.type === 'morgoth') {
        b.telegraphDuration = b.phase >= 2 ? 0.42 : 0.52;
        b.telegraphKind = roll < 0.36 ? 'bone_spear' : (roll < 0.68 ? 'bone_spikes' : 'armor_rush');
        b.aiTimer = b.phase >= 2 ? 1.45 : 1.95;
      } else if (b.type === 'lunaris') {
        b.telegraphDuration = b.phase >= 2 ? 0.42 : 0.52;
        b.telegraphKind = roll < 0.38 ? 'feathers' : (roll < 0.70 ? 'dive' : 'sonic_ring');
        b.aiTimer = b.phase >= 2 ? 1.48 : 2.00;
      } else if (b.type === 'carmine') {
        b.telegraphDuration = b.phase === 3 ? 0.42 : (b.phase === 2 ? 0.48 : 0.54);
        b.telegraphKind = b.phase === 1
          ? pick(['carmine_waves', 'censer_arc', 'carmine_pillars'])
          : (b.phase === 2 ? pick(['carmine_cross_laser', 'feathers', 'carmine_x_blink'])
            : pick(['carmine_eclipse_rain', 'carmine_chain_slam', 'carmine_rift_beam']));
        b.aiTimer = b.phase === 3 ? 1.45 : (b.phase === 2 ? 1.70 : 2.05);
      } else if (b.type === 'azrakal') {
        b.telegraphDuration = b.phase === 3 ? 0.44 : (b.phase === 2 ? 0.48 : 0.54);
        b.telegraphKind = b.phase === 1
          ? pick(['azrakal_spread', 'azrakal_gale', 'orbs'])
          : (b.phase === 2 ? pick(['azrakal_lightning_curtain', 'abyss_dash', 'azrakal_chain_wall'])
            : pick(['azrakal_triangle_grid', 'azrakal_railgun', 'azrakal_typhoon']));
        b.aiTimer = b.phase === 3 ? 1.50 : (b.phase === 2 ? 1.75 : 2.05);
      } else if (b.type === 'kraken') {
        b.telegraphDuration = b.phase === 3 ? 0.44 : (b.phase === 2 ? 0.50 : 0.55);
        b.telegraphKind = b.phase === 1
          ? pick(['kraken_sweep', 'kraken_ink_spores', 'kraken_summon'])
          : (b.phase === 2 ? pick(['kraken_blackout', 'kraken_anchor', 'kraken_electric_slam'])
            : pick(['kraken_floor_spires', 'kraken_tsunami', 'kraken_hydro_beam']));
        b.aiTimer = b.phase === 3 ? 1.50 : (b.phase === 2 ? 1.75 : 2.05);
      } else if (b.type === 'hephaisto') {
        b.telegraphDuration = b.phase === 3 ? 0.44 : (b.phase === 2 ? 0.50 : 0.56);
        b.telegraphKind = b.phase === 1
          ? pick(['hephaisto_anvil', 'censer_arc', 'armor_rush'])
          : (b.phase === 2 ? pick(['hephaisto_saw_boomerang', 'hephaisto_chains', 'hephaisto_steam_nova'])
            : pick(['hephaisto_lava_geysers', 'abyss_dash', 'hephaisto_meltdown']));
        b.aiTimer = b.phase === 3 ? 1.50 : (b.phase === 2 ? 1.75 : 2.05);
      } else if (b.type === 'bergar') {
        b.telegraphDuration = b.phase === 3 ? 0.44 : (b.phase === 2 ? 0.48 : 0.54);
        b.telegraphKind = b.phase === 1
          ? pick(['bergar_icicles', 'bergar_scythe', 'bergar_frost_breath'])
          : (b.phase === 2 ? pick(['bergar_ice_prison', 'bergar_tornado', 'bergar_avalanche'])
            : pick(['bergar_six_scythes', 'bergar_whiteout', 'bergar_glacier_chain']));
        b.aiTimer = b.phase === 3 ? 1.50 : (b.phase === 2 ? 1.75 : 2.05);
      } else if (b.type === 'astral') {
        b.telegraphDuration = b.phase === 3 ? 0.42 : (b.phase === 2 ? 0.48 : 0.54);
        b.telegraphKind = b.phase === 1
          ? pick(['astral_blades', 'astral_gravity_wave', 'orbs'])
          : (b.phase === 2 ? pick(['astral_lattice', 'astral_elements', 'astral_blackhole'])
            : pick(['astral_eclipse_rays', 'astral_six_slash', 'astral_blackhole']));
        b.aiTimer = b.phase === 3 ? 1.45 : (b.phase === 2 ? 1.70 : 2.00);
      } else {
        // Legacy Stage 1-4 Lord Malakor (3 Phases preserved!)
        if (b.phase === 1) {
          b.telegraphDuration = 0.54;
          b.telegraphKind = roll < 0.40 ? 'orbs' : (roll < 0.75 ? 'leap' : 'summon');
          b.aiTimer = 2.05;
        } else if (b.phase === 2) {
          b.telegraphDuration = 0.46;
          b.telegraphKind = roll < 0.30 ? 'orbs' : (roll < 0.55 ? 'meteors' : (roll < 0.80 ? 'breath' : 'leap'));
          b.aiTimer = 1.60;
        } else {
          b.telegraphDuration = 0.40;
          b.telegraphKind = roll < 0.25 ? 'leap' : (roll < 0.50 ? 'abyss_dash' : (roll < 0.75 ? 'breath_meteor' : 'orbs'));
          b.aiTimer = 1.30;
        }
      }
      b.telegraphTimer = b.telegraphDuration;
      b.vx = 0;
    }

    _executeBossAttack() {
      const b = this.boss;
      const p = this.player;
      const kind = b.telegraphKind;
      b.telegraphKind = null;
      b.aiState = kind;

      if (kind === 'bell_wave') {
        this.audio.play('boss_roar', 0.65);
        this.vfx.spawnStompShockwave(b.x + b.w / 2, 10 * TILE_SIZE - 4);
        const count = b.phase >= 2 ? 2 : 1;
        for (let k = 0; k < count; k++) {
          this.projectiles.push({
            fromPlayer: false, kind: 'shockwave',
            x: b.x + b.w / 2 + b.facing * (20 + k * 56), y: 10 * TILE_SIZE - 36,
            w: 44, h: 36, vx: b.facing * (340 + k * 60), vy: 0, dmg: 1, life: 2.5
          });
        }
      } else if (kind === 'censer_arc') {
        this.audio.play('fireball', 0.7);
        const n = b.phase >= 2 ? 5 : 3;
        for (let i = 0; i < n; i++) {
          this.projectiles.push({
            fromPlayer: false, kind: 'hell_orb', gravity: 580,
            x: b.x + b.w / 2, y: b.y + 42, w: 26, h: 26,
            vx: b.facing * (210 + i * 75), vy: -290 - i * 35, dmg: 1, life: 3.0
          });
        }
      } else if (kind === 'ash_pillar') {
        this.audio.play('fireball', 0.65);
        const n = b.phase >= 2 ? 3 : 2;
        for (let i = 0; i < n; i++) {
          const px = clamp(p.x + (i - (n - 1) / 2) * 160, this.stage.bossArenaMinX + 40, this.stage.bossArenaMaxX - 60);
          this.projectiles.push({
            fromPlayer: false, kind: 'meteor',
            x: px, y: 10 * TILE_SIZE - 16, w: 34, h: 92,
            vx: 0, vy: -340, dmg: 1, life: 1.5
          });
        }
      } else if (kind === 'bone_spear') {
        this.audio.play('slash', 0.75);
        const n = b.phase >= 2 ? 5 : 3;
        for (let i = 0; i < n; i++) {
          this.projectiles.push({
            fromPlayer: false, kind: 'hell_orb',
            x: b.x + (b.facing > 0 ? b.w : -20), y: b.y + 38 + i * 24,
            w: 30, h: 18, vx: b.facing * (410 + i * 30), vy: (i - (n - 1) / 2) * 18, dmg: 1, life: 2.8
          });
        }
      } else if (kind === 'bone_spikes') {
        this.audio.play('boss_roar', 0.65);
        const n = b.phase >= 2 ? 5 : 3;
        for (let i = 0; i < n; i++) {
          this.projectiles.push({
            fromPlayer: false, kind: 'shockwave',
            x: b.x + b.w / 2 + b.facing * (60 + i * 115), y: 10 * TILE_SIZE - 42,
            w: 34, h: 42, vx: b.facing * 260, vy: 0, dmg: 1, life: 1.6
          });
        }
      } else if (kind === 'armor_rush' || kind === 'abyss_dash') {
        this.audio.play('boss_roar', 0.8);
        b.vx = b.facing * (kind === 'abyss_dash' ? 560 : 470);
        b.dashTimer = kind === 'abyss_dash' ? 0.72 : 0.68;
      } else if (kind === 'feathers') {
        this.audio.play('fireball', 0.7);
        const n = b.phase >= 2 ? 7 : 5;
        const baseA = Math.atan2((p.y + p.h / 2) - (b.y + b.h / 2), (p.x + p.w / 2) - (b.x + b.w / 2));
        for (let i = 0; i < n; i++) {
          const a = baseA + (i - (n - 1) / 2) * 0.22;
          this.projectiles.push({
            fromPlayer: false, kind: 'hell_orb',
            x: b.x + b.w / 2, y: b.y + b.h / 2, w: 22, h: 22,
            vx: Math.cos(a) * 350, vy: Math.sin(a) * 350, dmg: 1, life: 3.0
          });
        }
      } else if (kind === 'dive') {
        this.audio.play('boss_roar', 0.7);
        b.x = clamp(p.x - b.w / 2 + p.w / 2, this.stage.bossArenaMinX + 20, this.stage.bossArenaMaxX - b.w - 20);
        b.vy = 760;
        b.diveTimer = 1.2;
      } else if (kind === 'sonic_ring') {
        this.audio.play('wonder', 0.7);
        const n = b.phase >= 2 ? 10 : 8;
        const gapIdx = Math.floor(Math.random() * n);
        for (let i = 0; i < n; i++) {
          if (i === gapIdx || i === (gapIdx + 1) % n) continue; // Guaranteed 65° safe gap!
          const a = (i / n) * Math.PI * 2;
          this.projectiles.push({
            fromPlayer: false, kind: 'hell_orb',
            x: b.x + b.w / 2, y: b.y + b.h / 2, w: 22, h: 22,
            vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, dmg: 1, life: 3.4
          });
        }
      } else if (kind === 'orbs') {
        this.audio.play('fireball', 0.75);
        const count = b.phase === 3 ? 5 : (b.phase === 2 ? 4 : 3);
        for (let i = 0; i < count; i++) {
          this.projectiles.push({
            fromPlayer: false, kind: 'hell_orb',
            x: b.x + (b.facing > 0 ? b.w : 0), y: b.y + 48 + i * 26,
            w: 28, h: 28,
            vx: b.facing * (300 + i * 42), vy: (i - (count - 1) / 2) * 36,
            dmg: 1, life: 3.4
          });
        }
      } else if (kind === 'leap') {
        b.vy = -660;
        b.vx = Math.sign(p.x - b.x) * (b.phase >= 3 ? 310 : 260);
      } else if (kind === 'summon') {
        const aliveImps = this.enemies.filter(e => e.alive && e.x > this.stage.bossArenaMinX).length;
        if (aliveImps < 2) {
          this.enemies.push(this._createEnemy('imp', b.x + b.facing * 80, 8 * TILE_SIZE, Date.now()));
        }
      } else if (kind === 'meteors' || kind === 'breath_meteor') {
        this.audio.play('boss_roar', 0.75);
        const mCount = kind === 'breath_meteor' ? 3 : 4;
        for (let i = 0; i < mCount; i++) {
          this.projectiles.push({
            fromPlayer: false, kind: 'meteor',
            x: this.stage.bossArenaMinX + 110 + i * 290 + Math.random() * 80,
            y: -60 - i * 80, w: 36, h: 36, vx: -40, vy: 360, dmg: 1, life: 3.2
          });
        }
        if (kind === 'breath_meteor') {
          this.bossBreathBeam = { x: 0, y: 0, w: 540, h: 58, timer: 1.05, maxTimer: 1.05 };
          this.audio.playCombat('thunder');
        }
      } else if (kind === 'breath') {
        this.audio.playCombat('thunder');
        this.audio.play('boss_roar', 0.8);
        this.bossBreathBeam = { x: 0, y: 0, w: 560, h: 62, timer: 1.15, maxTimer: 1.15 };
      } else {
        this._executeWorldFinalBossSkill(kind);
      }
    }

    // === v1.3.0: 6 WORLD FINAL BOSS UNIQUE SKILL SETS (54 PATTERNS + MULTI-LAYER VFX!) ===
    _executeWorldFinalBossSkill(kind) {
      const b = this.boss;
      const p = this.player;
      const cx = b.x + b.w / 2;
      const cy = b.y + b.h * 0.48;
      const minX = this.stage.bossArenaMinX || 0;
      const maxX = Math.min(this.stage.bossArenaMaxX || (minX + VW), minX + VW - 24);
      const floorY = this.stage.bossArenaFloorY || (10 * TILE_SIZE);

      const addHazard = (x, y, w, h, hKind, delay, activeDur, color, dmg = 1) => {
        this.vfx.spawnBossZone(x, y, w, h, hKind === 'lightning' ? 'lane' : (hKind === 'vortex' ? 'rune' : 'geyser'), delay, color);
        this.bossHazards.push({ x, y, w, h, kind: hKind, delay, activeDur, color, dmg, fired: false, activeTimer: 0 });
      };
      const addLaser = (x1, y1, x2, y2, width, color, coreColor, dur, rotSpeed = 0, pivotX = null, pivotY = null, dmg = 1, guardBreak = false) => {
        this.vfx.spawnBossBeam(x1, y1, x2, y2, width, color, coreColor, dur, rotSpeed, pivotX, pivotY);
        const angle = Math.atan2(y2 - y1, x2 - x1);
        const length = Math.hypot(x2 - x1, y2 - y1) * 0.5;
        this.bossLasers.push({
          x1, y1, x2, y2, width, timer: dur, warmup: 0.24, dmg, guardBreak,
          rotSpeed, angle, length,
          pivotX: pivotX !== null ? pivotX : (x1 + x2) * 0.5,
          pivotY: pivotY !== null ? pivotY : (y1 + y2) * 0.5
        });
      };

      // --- WORLD 1: CARMINE ---
      if (kind === 'carmine_waves') {
        this.audio.play('slash', 0.85);
        for (let i = 0; i < 3; i++) {
          this.projectiles.push({
            fromPlayer: false, kind: 'shockwave',
            x: cx + b.facing * (24 + i * 32), y: floorY - 44 - i * 16, w: 48, h: 42,
            vx: b.facing * (350 + i * 55), vy: 0, dmg: 1, life: 2.5
          });
        }
      } else if (kind === 'carmine_pillars') {
        this.audio.play('boss_roar', 0.7);
        for (let i = 0; i < 3; i++) {
          const px = clamp(p.x + (i - 1) * 165, minX + 40, maxX - 90);
          addHazard(px, floorY - 220, 56, 220, 'blood_pillar', 0.62, 0.48, '#dc2626', 1);
        }
      } else if (kind === 'carmine_cross_laser') {
        this.audio.playCombat('thunder');
        this._shake(0.35, 9);
        addLaser(cx - 520, cy, cx + 520, cy, 28, '#dc2626', '#fef08a', 1.55, 0.75, cx, cy, 1);
        addLaser(cx, cy - 520, cx, cy + 520, 28, '#dc2626', '#fef08a', 1.55, 0.75, cx, cy, 1);
      } else if (kind === 'carmine_x_blink') {
        this.audio.play('slash', 0.9);
        const destX = clamp(p.x + (p.facing > 0 ? -190 : 190), minX + 30, maxX - b.w - 30);
        this.vfx.spawnElementalBurst(cx, cy, 'void_flip');
        b.x = destX;
        const ncx = b.x + b.w / 2;
        addLaser(ncx - 240, cy - 190, ncx + 240, cy + 190, 32, '#ef4444', '#fff5cc', 0.75, 0, null, null, 1);
        addLaser(ncx + 240, cy - 190, ncx - 240, cy + 190, 32, '#ef4444', '#fff5cc', 0.75, 0, null, null, 1);
      } else if (kind === 'carmine_eclipse_rain') {
        this.audio.play('boss_roar', 0.85);
        this._shake(0.45, 11);
        for (let i = 0; i < 6; i++) {
          this.projectiles.push({
            fromPlayer: false, kind: 'meteor',
            x: minX + 80 + i * ((maxX - minX - 160) / 5) + (Math.random() - 0.5) * 45,
            y: -60 - i * 65, w: 38, h: 38, vx: -35, vy: 390, dmg: 1, life: 3.0
          });
        }
      } else if (kind === 'carmine_chain_slam') {
        b.vy = -680; b.vx = Math.sign(p.x - b.x) * 320;
        for (let i = 0; i < 4; i++) {
          addHazard(minX + 90 + i * 250, floorY - 190, 58, 190, 'blood_pillar', 0.55 + i * 0.14, 0.42, '#ef4444', 1);
        }
      } else if (kind === 'carmine_rift_beam') {
        this.audio.playCombat('thunder');
        this._shake(0.5, 13);
        addLaser(cx, cy, cx + b.facing * 920, cy + 30, 54, '#dc2626', '#fff7cc', 1.35, 0, null, null, 2, true);

      // --- WORLD 2: AZRAKAL ---
      } else if (kind === 'azrakal_spread') {
        this.audio.playCombat('thunder');
        const baseA = Math.atan2((p.y + p.h / 2) - cy, (p.x + p.w / 2) - cx);
        for (let i = 0; i < 5; i++) {
          const a = baseA + (i - 2) * 0.20;
          this.projectiles.push({
            fromPlayer: false, kind: 'hell_orb', x: cx, y: cy, w: 26, h: 26,
            vx: Math.cos(a) * 370, vy: Math.sin(a) * 370, dmg: 1, life: 3.0
          });
        }
      } else if (kind === 'azrakal_gale') {
        this.audio.play('boss_roar', 0.75);
        this.vfx.spawnElementalBurst(cx, cy, 'storm_dash');
        p.vx -= 340;
        for (let i = 0; i < 3; i++) {
          this.projectiles.push({
            fromPlayer: false, kind: 'shockwave', x: cx - 30, y: 120 + i * 165, w: 38, h: 68,
            vx: -390, vy: 0, dmg: 1, life: 2.8
          });
        }
      } else if (kind === 'azrakal_lightning_curtain') {
        this.audio.play('boss_roar', 0.8);
        for (let i = 0; i < 5; i++) {
          const lx = minX + 90 + i * ((maxX - minX - 240) / 4);
          addHazard(lx, 40, 48, VH - 80, 'lightning', 0.48 + i * 0.16, 0.36, '#38bdf8', 1);
        }
      } else if (kind === 'azrakal_chain_wall') {
        this.audio.playCombat('thunder');
        addLaser(minX + 40, 185, maxX - 40, 185, 26, '#38bdf8', '#ffffff', 1.25, 0, null, null, 1);
        addLaser(minX + 40, floorY - 125, maxX - 40, floorY - 125, 26, '#38bdf8', '#ffffff', 1.25, 0, null, null, 1);
      } else if (kind === 'azrakal_triangle_grid') {
        this.audio.playCombat('thunder');
        this._shake(0.45, 11);
        const mx1 = minX + 260, my1 = 130;
        const mx2 = maxX - 220, my2 = 160;
        const mx3 = (minX + maxX) * 0.45, my3 = floorY - 110;
        addLaser(mx1, my1, mx2, my2, 26, '#fde047', '#ffffff', 1.35, 0, null, null, 1);
        addLaser(mx2, my2, mx3, my3, 26, '#38bdf8', '#ffffff', 1.35, 0, null, null, 1);
        addLaser(mx3, my3, mx1, my1, 26, '#38bdf8', '#ffffff', 1.35, 0, null, null, 1);
      } else if (kind === 'azrakal_railgun') {
        this.audio.playCombat('thunder');
        this._shake(0.55, 14);
        addLaser(cx, cy, minX, cy, 62, '#38bdf8', '#ffffff', 1.35, 0, null, null, 2, true);
      } else if (kind === 'azrakal_typhoon') {
        this.audio.play('wonder', 0.8);
        addHazard((minX + maxX) * 0.5 - 120, 180, 240, 320, 'vortex', 0.25, 1.35, '#38bdf8', 0);
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2;
          this.projectiles.push({
            fromPlayer: false, kind: 'hell_orb', x: cx, y: cy, w: 24, h: 24,
            vx: Math.cos(a) * 280, vy: Math.sin(a) * 280, dmg: 1, life: 3.2
          });
        }

      // --- WORLD 3: KRAKEN KHALID ---
      } else if (kind === 'kraken_sweep') {
        this.audio.play('boss_roar', 0.75);
        for (let k = 0; k < 2; k++) {
          this.projectiles.push({
            fromPlayer: false, kind: 'shockwave', x: cx + b.facing * (30 + k * 70), y: floorY - 46,
            w: 56, h: 46, vx: b.facing * (350 + k * 70), vy: 0, dmg: 1, life: 2.5
          });
        }
      } else if (kind === 'kraken_ink_spores') {
        this.audio.play('fireball', 0.65);
        for (let i = 0; i < 4; i++) {
          this.projectiles.push({
            fromPlayer: false, kind: 'ink_orb', gravity: 640,
            x: cx, y: cy - 30, w: 26, h: 26,
            vx: b.facing * (210 + i * 75), vy: -290 - i * 45, dmg: 1, life: 3.0
          });
        }
      } else if (kind === 'kraken_summon') {
        const alive = this.enemies.filter(e => e.alive && e.x > minX).length;
        if (alive < 2) this.enemies.push(this._createEnemy('abyss_jelly', cx + b.facing * 140, floorY - 190, Date.now()));
      } else if (kind === 'kraken_blackout') {
        this.audio.play('boss_roar', 0.85);
        if (this.stageModes) this.stageModes.inkTimer = Math.max(this.stageModes.inkTimer || 0, 3.8);
        this._showBanner('🦑 심연 먹물 암전!', '3연타 회오리(X-X-X)로 먹물을 베어 정화하세요!', 2.4);
      } else if (kind === 'kraken_anchor') {
        this.audio.play('slash', 0.85);
        this.projectiles.push({
          fromPlayer: false, kind: 'hell_orb', x: cx, y: cy, w: 42, h: 42,
          vx: b.facing * 440, vy: 0, dmg: 2, life: 2.4
        });
      } else if (kind === 'kraken_electric_slam') {
        for (let i = 0; i < 3; i++) {
          const px = clamp(p.x + (i - 1) * 155, minX + 40, maxX - 90);
          addHazard(px, floorY - 260, 62, 260, 'tentacle', 0.56 + i * 0.14, 0.45, '#14b8a6', 1);
        }
      } else if (kind === 'kraken_floor_spires') {
        this.audio.play('boss_roar', 0.88);
        for (let i = 0; i < 5; i++) {
          const tx = minX + 80 + i * ((maxX - minX - 200) / 4);
          addHazard(tx, floorY - 270, 54, 270, 'tentacle', 0.50 + i * 0.14, 0.44, '#be123c', 1);
        }
      } else if (kind === 'kraken_tsunami') {
        this.audio.play('boss_roar', 0.9);
        this._shake(0.5, 13);
        this.projectiles.push({
          fromPlayer: false, kind: 'shockwave', x: cx + b.facing * 40, y: floorY - 115,
          w: 92, h: 115, vx: b.facing * 390, vy: 0, dmg: 2, life: 3.2
        });
      } else if (kind === 'kraken_hydro_beam') {
        this.audio.playCombat('thunder');
        this._shake(0.52, 13);
        addLaser(cx, cy, cx + b.facing * 940, cy + 12, 58, '#14b8a6', '#fda4af', 1.4, 0, null, null, 2, true);

      // --- WORLD 4: HEPHAISTO ---
      } else if (kind === 'hephaisto_anvil') {
        this.audio.play('boss_roar', 0.85);
        this._shake(0.4, 12);
        this.vfx.spawnStompShockwave(cx, floorY - 4);
        for (const dir of [-1, 1]) {
          this.projectiles.push({
            fromPlayer: false, kind: 'shockwave', x: cx, y: floorY - 48, w: 54, h: 48,
            vx: dir * 390, vy: 0, dmg: 1, life: 2.6
          });
        }
      } else if (kind === 'hephaisto_saw_boomerang') {
        this.audio.play('slash', 0.9);
        this.projectiles.push({
          fromPlayer: false, kind: 'hell_orb', x: cx + b.facing * 30, y: floorY - 68, w: 46, h: 46,
          vx: b.facing * 460, vy: 0, dmg: 2, life: 2.8
        });
      } else if (kind === 'hephaisto_chains') {
        for (let i = 0; i < 3; i++) {
          const gx = clamp(p.x + (i - 1) * 185, minX + 50, maxX - 90);
          addHazard(gx, 40, 52, floorY - 40, 'geyser', 0.62 + i * 0.14, 0.44, '#ea580c', 1);
        }
      } else if (kind === 'hephaisto_steam_nova') {
        this.audio.play('fireball', 0.85);
        this.vfx.spawnPhaseBurst(cx, cy, 'hellforge');
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          this.projectiles.push({
            fromPlayer: false, kind: 'hell_orb', x: cx, y: cy, w: 26, h: 26,
            vx: Math.cos(a) * 310, vy: Math.sin(a) * 310, dmg: 1, life: 2.8
          });
        }
      } else if (kind === 'hephaisto_lava_geysers') {
        this.audio.play('boss_roar', 0.9);
        for (let i = 0; i < 5; i++) {
          const gx = minX + 80 + i * ((maxX - minX - 200) / 4);
          addHazard(gx, floorY - 290, 56, 290, 'geyser', 0.50 + i * 0.15, 0.46, '#f97316', 1);
        }
      } else if (kind === 'hephaisto_meltdown') {
        this.audio.playCombat('thunder');
        this._shake(0.55, 14);
        addLaser(cx, cy, cx + b.facing * 940, cy, 60, '#ea580c', '#fef08a', 1.35, 0, null, null, 2, true);
        for (let i = 0; i < 4; i++) {
          this.projectiles.push({
            fromPlayer: false, kind: 'meteor', x: minX + 100 + i * 240, y: -50 - i * 60,
            w: 38, h: 38, vx: -20, vy: 380, dmg: 1, life: 3.0
          });
        }

      // --- WORLD 5: BERGAR & SKARNIL ---
      } else if (kind === 'bergar_icicles') {
        this.audio.play('slash', 0.8);
        const baseA = Math.atan2((p.y + p.h / 2) - cy, (p.x + p.w / 2) - cx);
        for (let i = 0; i < 5; i++) {
          const a = baseA + (i - 2) * 0.18;
          this.projectiles.push({
            fromPlayer: false, kind: 'hell_orb', x: cx, y: cy, w: 24, h: 24,
            vx: Math.cos(a) * 390, vy: Math.sin(a) * 390, dmg: 1, life: 2.9
          });
        }
      } else if (kind === 'bergar_scythe') {
        this.audio.play('slash', 0.9);
        for (let k = -1; k <= 1; k += 2) {
          this.projectiles.push({
            fromPlayer: false, kind: 'hell_orb', x: cx, y: cy + k * 42, w: 38, h: 38,
            vx: b.facing * 430, vy: k * 45, dmg: 1, life: 2.8
          });
        }
      } else if (kind === 'bergar_frost_breath') {
        this.audio.playCombat('thunder');
        addLaser(cx, cy, cx + b.facing * 680, cy + 40, 48, '#38bdf8', '#e0f2fe', 1.15, 0, null, null, 1);
      } else if (kind === 'bergar_ice_prison') {
        this.audio.play('boss_roar', 0.8);
        addHazard(clamp(p.x - 95, minX + 30, maxX - 80), floorY - 250, 52, 250, 'ice_pillar', 0.58, 0.55, '#7dd3fc', 1);
        addHazard(clamp(p.x + 95, minX + 30, maxX - 80), floorY - 250, 52, 250, 'ice_pillar', 0.58, 0.55, '#7dd3fc', 1);
      } else if (kind === 'bergar_tornado') {
        this.audio.play('wonder', 0.75);
        for (let k = 0; k < 2; k++) {
          this.projectiles.push({
            fromPlayer: false, kind: 'shockwave', x: cx + b.facing * (40 + k * 90), y: floorY - 96,
            w: 58, h: 96, vx: b.facing * (310 + k * 65), vy: 0, dmg: 1, life: 3.0
          });
        }
      } else if (kind === 'bergar_avalanche') {
        this.audio.play('boss_roar', 0.85);
        for (let i = 0; i < 6; i++) {
          this.projectiles.push({
            fromPlayer: false, kind: 'meteor', x: minX + 70 + i * 185, y: -50 - i * 55,
            w: 36, h: 36, vx: -50, vy: 410, dmg: 1, life: 3.0
          });
        }
      } else if (kind === 'bergar_six_scythes') {
        this.audio.play('slash', 0.95);
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const sx = cx + Math.cos(a) * 140, sy = cy + Math.sin(a) * 105;
          const aim = Math.atan2((p.y + p.h / 2) - sy, (p.x + p.w / 2) - sx);
          this.projectiles.push({
            fromPlayer: false, kind: 'hell_orb', x: sx, y: sy, w: 32, h: 32,
            vx: Math.cos(aim) * 380, vy: Math.sin(aim) * 380, dmg: 1, life: 3.2
          });
        }
      } else if (kind === 'bergar_whiteout') {
        this.audio.playCombat('thunder');
        this.vfx.spawnPhaseBurst(cx, cy, 'frost');
        addLaser(cx, cy, minX, cy, 66, '#38bdf8', '#ffffff', 1.35, 0, null, null, 2, true);
      } else if (kind === 'bergar_glacier_chain') {
        for (let i = 0; i < 5; i++) {
          const ix = minX + 80 + i * ((maxX - minX - 200) / 4);
          addHazard(ix, floorY - 270, 54, 270, 'ice_pillar', 0.48 + i * 0.14, 0.46, '#7dd3fc', 1);
        }

      // --- WORLD 6: ASTRAL ECLIPSE ---
      } else if (kind === 'astral_blades') {
        this.audio.play('slash', 0.9);
        const aim = Math.atan2((p.y + p.h / 2) - cy, (p.x + p.w / 2) - cx);
        for (let i = 0; i < 3; i++) {
          const a = aim + (i - 1) * 0.16;
          this.projectiles.push({
            fromPlayer: false, kind: 'void_wave', x: cx, y: cy + (i - 1) * 36, w: 36, h: 28,
            vx: Math.cos(a) * 430, vy: Math.sin(a) * 430, dmg: 1, life: 3.0
          });
        }
      } else if (kind === 'astral_gravity_wave') {
        this.audio.play('wonder', 0.9);
        this.vfx.spawnElementalBurst(cx, cy, 'void_flip');
        for (const wy of [floorY - 36, 95]) {
          this.projectiles.push({
            fromPlayer: false, kind: 'void_wave', x: cx, y: wy, w: 46, h: 34,
            vx: b.facing * 390, vy: 0, dmg: 1, life: 2.8
          });
        }
      } else if (kind === 'astral_lattice') {
        this.audio.playCombat('thunder');
        this._shake(0.45, 11);
        addLaser(minX + 120, 60, maxX - 120, floorY - 20, 26, '#a855f7', '#fef08a', 1.45, 0, null, null, 1);
        addLaser(maxX - 120, 60, minX + 120, floorY - 20, 26, '#a855f7', '#fef08a', 1.45, 0, null, null, 1);
        addLaser((minX + maxX) * 0.5, 40, (minX + maxX) * 0.5, floorY, 24, '#f59e0b', '#ffffff', 1.45, 0, null, null, 1);
      } else if (kind === 'astral_elements') {
        this.audio.play('boss_roar', 0.85);
        addHazard(minX + 160, 40, 48, floorY - 40, 'lightning', 0.52, 0.38, '#38bdf8', 1);
        addHazard(minX + 420, floorY - 250, 56, 250, 'geyser', 0.68, 0.42, '#ea580c', 1);
        addHazard(minX + 680, floorY - 250, 56, 250, 'ice_pillar', 0.84, 0.42, '#7dd3fc', 1);
      } else if (kind === 'astral_blackhole') {
        this.audio.play('wonder', 0.95);
        const vx = (minX + maxX) * 0.46;
        addHazard(vx - 110, floorY - 280, 220, 260, 'vortex', 0.25, 1.45, '#a855f7', 0);
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2;
          this.projectiles.push({
            fromPlayer: false, kind: 'void_wave', x: cx, y: cy, w: 26, h: 26,
            vx: Math.cos(a) * 290, vy: Math.sin(a) * 290, dmg: 1, life: 3.2
          });
        }
      } else if (kind === 'astral_eclipse_rays') {
        this.audio.playCombat('thunder');
        this._shake(0.6, 15);
        const px = (minX + maxX) * 0.5, py = 160;
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * Math.PI;
          addLaser(px - Math.cos(a) * 680, py - Math.sin(a) * 680, px + Math.cos(a) * 680, py + Math.sin(a) * 680, 32, '#a855f7', '#fde047', 1.75, 0.58, px, py, 2, true);
        }
      } else if (kind === 'astral_six_slash') {
        this.audio.play('slash', 0.95);
        for (let i = 0; i < 6; i++) {
          const a = -0.55 + i * 0.22;
          this.projectiles.push({
            fromPlayer: false, kind: 'void_wave', x: cx, y: cy - 80 + i * 32, w: 38, h: 28,
            vx: b.facing * Math.cos(a) * 440, vy: Math.sin(a) * 320, dmg: 1, life: 3.0
          });
        }
      }
    }

    _damageBoss(dmg, isCrit = false, fromPet = false) {
      const b = this.boss;
      if (!b || !b.alive || b.phaseInvuln > 0) return;

      const prevHp = b.hp;
      b.hp -= dmg;
      b.hurtTimer = 0.14;

      const phaseThemeMap = {
        carmine: 'crimson', malakor: 'crimson', azrakal: 'storm',
        kraken: 'abyss', hephaisto: 'hellforge', bergar: 'frost', astral: 'astral'
      };
      const phaseTitleMap = {
        carmine:   { 2: '성흔 각성: 혈익의 심판자', 3: '진형: 개기일식 혈월 마신' },
        azrakal:   { 2: '뇌운 각성: 벼락 갑주룡',   3: '진형: 천공 재앙 뇌신룡' },
        kraken:    { 2: '심연 개구: 뼈산호 포식자', 3: '진형: 혈해 고대신수 레비아탄' },
        hephaisto: { 2: '노심 과열: 톱날방패 거인', 3: '진형: 태엽 용광로 타이탄 마신' },
        bergar:    { 2: '절대영도 융합: 빙하 사신룡', 3: '진형: 영원한 겨울의 종말룡 신' },
        astral:    { 2: '성좌 해방: 천구의 세라핌', 3: '진형: 공허의 창조신 아스트랄 에클립스' }
      };
      const pTheme = phaseThemeMap[b.type] || 'crimson';

      // Phase Threshold Clamping & Dramatic Colossal Scale + Shape Transformations!
      if (b.maxPhases === 3) {
        const altarX = this.stage.princessAltar ? this.stage.princessAltar.x : (b.x + b.w / 2);
        const altarY = this.stage.princessAltar ? this.stage.princessAltar.y : (b.y + 40);
        const p2Thresh = Math.floor(b.maxHp * 0.667);
        const p3Thresh = Math.floor(b.maxHp * 0.333);
        if (b.phase === 1 && prevHp > p2Thresh && b.hp <= p2Thresh) {
          b.hp = p2Thresh;
          b.phase = 2;
          b.targetScale = 1.28;
          b.phaseInvuln = 1.1;
          this.hitStop = 0.14;
          this.audio.play('boss_roar', 0.95);
          this.audio.setBossPhase(2);
          this._shake(0.78, 15);
          this.vfx.spawnPhaseBurst(b.x + b.w / 2, b.y + b.h / 2, pTheme);
          this._spawnParticles(b.x + b.w / 2, b.y + b.h / 2, '#ff3344', 52, 420);
          this._spawnPotionDrop(altarX, altarY + 40, 2);
          const t2 = (phaseTitleMap[b.type] && phaseTitleMap[b.type][2]) || `${b.name} 각성!`;
          this._showBanner(`⚡ PHASE 2 — ${t2}`, '체급이 거대화하고 신규 각성 스킬이 해방됩니다! 붉은 안광을 노려 퍼펙트 패리!', 4.2);
        } else if (b.phase === 2 && prevHp > p3Thresh && b.hp <= p3Thresh) {
          b.hp = p3Thresh;
          b.phase = 3;
          b.targetScale = b.type === 'astral' ? 1.66 : (b.type === 'malakor' ? 1.50 : 1.60);
          b.phaseInvuln = 1.25;
          b.stunTimer = 1.2;
          this.hitStop = 0.18;
          this.princessDawnTimer = 2.8;
          this.dawnBladeTimer = 9.0;
          this.rpg.magicCount = Math.min(9, this.rpg.magicCount + 2);
          this._spawnPotionDrop(altarX, altarY + 40, 2);
          this.audio.playCombat('dawn_wave');
          this.audio.setBossPhase(3);
          this._shake(0.95, 18);
          this.vfx.spawnPhaseBurst(b.x + b.w / 2, b.y + b.h / 2, pTheme);
          this._spawnParticles(altarX, altarY, '#7ef2ff', 65, 450);
          const t3 = (phaseTitleMap[b.type] && phaseTitleMap[b.type][3]) || '공주의 여명의 파동 & 최종 결전!';
          this._showBanner(`👑 PHASE 3 — ${t3}`, '세라피나: "초대형 진형 각성!! 내 마지막 여명과 수호자들의 빛으로 끝장내자!"', 4.8);
          if (this.pets.length >= 3) {
            this._showPetToast('수호자 미니펫 군단: "여명의 일제 사격 준비 완료! 지금이야, 최후의 일격을!"', 4.2);
          }
        }
      } else if (b.maxPhases === 2) {
        const half = Math.floor(b.maxHp * 0.5);
        if (b.phase === 1 && prevHp > half && b.hp <= half) {
          b.hp = half;
          b.phase = 2;
          b.targetScale = 1.26;
          b.phaseInvuln = 0.9;
          this.hitStop = 0.10;
          this.audio.play('boss_roar', 0.92);
          this.audio.setBossPhase(2);
          this._shake(0.65, 13);
          this.vfx.spawnPhaseBurst(b.x + b.w / 2, b.y + b.h / 2, pTheme);
          this._spawnParticles(b.x + b.w / 2, b.y + b.h / 2, '#ff6b2b', 42, 360);
          this._showBanner(`🔥 ${b.name} — 거대화 광폭화 페이즈 2!`, '체급과 공격 속도가 급상승합니다! 붉은 안광을 노려 퍼펙트 패리!', 3.4);
        }
      }

      if (!fromPet) {
        this.hitStop = isCrit ? 0.06 : 0.036;
        this._shake(isCrit ? 0.18 : 0.12, isCrit ? 8.5 : 5.5);
        this._registerComboHit();
        this.audio.playCombat(isCrit ? 'crit' : 'hit');
        this.vfx.spawnHitImpact(b.x + b.w / 2, b.y + b.h * 0.45, this.player.facing, this.rpg.swordTier, isCrit, false);
      }
      this.vfx.spawnPopup(
        b.x + b.w / 2, b.y + 12,
        fromPet ? `-${dmg}` : (isCrit ? `CRIT! -${dmg} ✦` : `-${dmg}`),
        fromPet ? '#bae6fd' : (isCrit ? '#ffe566' : '#ffffff'),
        fromPet ? 'pet' : (isCrit ? 'crit' : 'normal')
      );

      if (b.hp <= 0) {
        b.alive = false;
        b.hp = 0;
        this.bossDefeated = true;
        this.bossBreathBeam = null;
        this.bossHazards = [];
        this.bossLasers = [];
        this.projectiles = [];
        this.rpg.score += this.stage.bossRewardScore || 2000;
        this.rpg.gold += this.stage.bossRewardGold || 100;
        this.rpg.stagesCleared[this.stageIdx] = true;

        this.audio.stopBgm(true);
        this._shake(0.8, 16);
        this.stageParryCount++;
        this.vfx.spawnPerfectParry(b.x + b.w / 2, b.y + b.h / 2);
        if (this.stage.mechanic === 'frost_ice') this.vfx.spawnElementalBurst(b.x + b.w / 2, b.y + b.h / 2, 'thaw');
        this._spawnParticles(b.x + b.w / 2, b.y + b.h / 2, '#ffd95a', 70, 440);

        const wrap = document.getElementById('stage-wrap');
        if (wrap) wrap.classList.remove('boss-active');

        if (this.stage.scrollMode === 'open') {
          // Open-World Boss Defeat -> Unlock Exit Portal (🚪) & Continue Free Exploration!
          this.bossActive = false;
          const petId = this.stage.rewardPet;
          if (petId && !this.rpg.pets.includes(petId)) {
            this.rpg.pets.push(petId);
            this._initMiniPets();
          }
          this.audio.playPurifyJingle(petId);
          this._saveOpenWorldSnapshot(false);
          this._showBanner(`🏆 ${b.name} 격파! 출구 봉인 해제!`, '지도에 표시된 출구(🚪)로 이동하거나 남은 보물·히든을 계속 탐색하세요!', 4.5);
          setTimeout(() => {
            if (this.state === 'playing' && this.stage && this.stage.scrollMode === 'open') {
              this.audio.startBgm(this.stage.bgm);
            }
          }, 1600);
        } else if (this.stage.id === 36) {
          // Final World 6-6 (Astral Eclipse) -> Record stars + True Ending Cutscene!
          if (this.worldProgress) {
            this.worldProgress.recordStageClear(this.stage, {
              wonderSeed: !!this.rpg.wonderSeeds[this.stageIdx],
              starShard: !!this.rpg.starShards[this.stageIdx],
              parries: this.stageParryCount,
              timeLeft: this.stageTimeLeft
            });
          }
          this.princessFreed = true;
          this.princessDawnTimer = 3.0;
          this.audio.play('victory', 0.9);
          this._showBanner('🌟 붉은 일식 붕괴 — 세라피나 공주 해방!', '원더 대륙에 찬란한 여명이 쏟아집니다!', 2.4);
          if (this._bossClearTimer) clearTimeout(this._bossClearTimer);
          this._bossClearTimer = setTimeout(() => {
            this._bossClearTimer = null;
            if (this.state !== 'playing') return;
            this._launchTrueEndingCutscene();
          }, 1900);
        } else {
          // STAGE BOSS PURIFICATION -> MINI-PET RECRUITMENT & STAGE CLEAR!
          const petId = this.stage.rewardPet;
          if (petId && !this.rpg.pets.includes(petId)) {
            this.rpg.pets.push(petId);
            this._initMiniPets();
          }
          this.audio.playPurifyJingle(petId);
          if (this._bossClearTimer) clearTimeout(this._bossClearTimer);
          this._bossClearTimer = setTimeout(() => {
            this._bossClearTimer = null;
            if (this.state !== 'playing') return;
            const dlg = STORY.BOSS_DIALOGUES[b.type];
            if (dlg && dlg.purify) {
              this.startCutscene({
                mode: 'compact',
                entries: dlg.purify,
                onComplete: () => this._completeStage()
              });
            } else {
              this._completeStage();
            }
          }, 950);
        }
      }
    }

    _hurtPlayer(rawDmg, ignoreInvuln = false, ignoreArmorAndBreakGuard = false) {
      if (this._stageCleared) return;
      const p = this.player;
      if (!ignoreInvuln && p.invuln > 0) return;

      // Princess Silver Star Shard 1-Hit Barrier!
      if (p.silverShield && !ignoreInvuln) {
        p.silverShield = false;
        p.invuln = 1.0;
        this.audio.playCombat('just_parry');
        this._spawnParticles(p.x + p.w / 2, p.y + p.h / 2, '#7ef2ff', 28, 280);
        this.vfx.spawnPopup(p.x + p.w / 2, p.y - 20, '✧ 은빛 별 보호막 방어!', '#7ef2ff', 'guard');
        return;
      }

      const armor = this.getArmor();
      const shield = this.getShield();
      const dmg = ignoreArmorAndBreakGuard
        ? rawDmg
        : Math.max(1, Math.round(rawDmg * (1 - armor.dmgReduce)));
      p.hp = Math.max(0, p.hp - dmg);
      p.invuln = shield.reflect ? 1.55 : 1.15;
      p.vy = -340;
      p.vx = -p.facing * 240;
      this.hitCombo = 0;
      this.audio.play('hurt', 0.75);
      this._shake(0.24, 9);
      this.vfx.spawnHurtVignette();
      this._spawnParticles(p.x + p.w / 2, p.y + p.h / 2, '#ff3355', 16, 220);

      if (this.pets.length > 0 && this.petToastCooldown <= 0 && p.hp > 0) {
        const randPet = this.pets[Math.floor(Math.random() * this.pets.length)];
        const info = STORY.PET_INFO[randPet.id];
        if (info && info.quotes.hurt) this._showPetToast(info.quotes.hurt, 2.6);
      }
      if (p.hp <= 0) {
        this._triggerGameOver('노팡이 디아블로월드의 어둠에 쓰러졌습니다...');
      }
    }

    _updateProjectiles(dt) {
      const p = this.player;
      const shield = this.getShield();
      const bonyPet = this.pets.find(pt => pt.id === 'bony');

      for (const pr of this.projectiles) {
        pr.life -= dt;
        if (pr.life <= 0) continue;

        // Lulu homing starbolt gentle steer
        if (pr.homing) {
          let tx = null, ty = null;
          if (this.boss && this.boss.alive) { tx = this.boss.x + this.boss.w / 2; ty = this.boss.y + this.boss.h * 0.45; }
          else {
            const ne = this.enemies.find(e => e.alive && Math.hypot(e.x - pr.x, e.y - pr.y) < 320);
            if (ne) { tx = ne.x + ne.w / 2; ty = ne.y + ne.h / 2; }
          }
          if (tx !== null) {
            const ang = Math.atan2(ty - pr.y, tx - pr.x);
            pr.vx += (Math.cos(ang) * 520 - pr.vx) * Math.min(1, dt * 6);
            pr.vy += (Math.sin(ang) * 520 - pr.vy) * Math.min(1, dt * 6);
          }
        }

        if (pr.gravity) pr.vy += pr.gravity * dt;
        pr.x += pr.vx * dt;
        pr.y += pr.vy * dt;

        if (pr.breaksBrick) {
          const btx = Math.floor((pr.x + pr.w / 2) / TILE_SIZE);
          const bty = Math.floor((pr.y + pr.h / 2) / TILE_SIZE);
          const bt = this._tileAt(btx, bty);
          if (bt === 3) {
            this._shatterBrick(btx, bty);
            if (!pr.pierce) pr.life = 0;
          } else if (this._isSolid(bt)) {
            pr.life = 0;
            this._spawnParticles(pr.x + pr.w / 2, pr.y + pr.h / 2, '#ffd86b', 6, 120);
          }
        }

        if (pr.kind === 'fireball') {
          if (!pr.trail) pr.trail = [];
          pr.trail.unshift({ x: pr.x + pr.w / 2, y: pr.y + pr.h / 2 });
          if (pr.trail.length > 8) pr.trail.pop();
          const noGravProj = this.stageModes && (this.stageModes.isWyvernActive() || this.stageModes.isWaterActive());
          if (!noGravProj) {
            pr.vy += 1100 * dt;
          }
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
                const el = (pr.kind === 'fireball' || pr.element === 'fire') ? 'fire' : null;
                this._damageEnemy(e, pr.dmg, Math.sign(pr.vx) * 200, pr.kind === 'sword_wave', !!pr.isPet, el);
                if (!pr.pierce) pr.life = 0;
              }
            }
            if (this.boss && this.boss.alive && aabb(pr, this.boss)) {
              // Boss sword_wave 0.55x + 1-hit balance fix (UX Section 3.2)
              if (pr.kind === 'sword_wave') {
                if (!pr.hitBoss) {
                  pr.hitBoss = true;
                  const waveDmg = Math.max(1, Math.round(pr.dmg * 0.55));
                  this._damageBoss(waveDmg, false, false);
                }
              } else {
                if (pr.kind === 'fireball') this.vfx.spawnFireballExplosion(pr.x + pr.w / 2, pr.y + pr.h / 2);
                this._damageBoss(Math.min(pr.kind === 'fireball' ? 3 : pr.dmg, pr.dmg), false, !!pr.isPet);
                if (!pr.pierce) pr.life = 0;
              }
            }
          }
        } else if (aabb(pr, p)) {
          const incomingFromFront = (pr.vx < 0 && p.facing > 0) || (pr.vx > 0 && p.facing < 0);
          if (p.isGuarding && p.justGuardTimer > 0 && incomingFromFront) {
            this._triggerPerfectParry(p.x + p.w / 2 + p.facing * 24, p.y + 32, null);
            pr.fromPlayer = true;
            pr.vx = -pr.vx * 2.2;
            pr.vy = -40;
            pr.dmg = 5;
            pr.life = 2.4;
          } else if (bonyPet && bonyPet.guardCooldown <= 0 && !p.isGuarding && p.justGuardTimer <= 0 && p.invuln <= 0 && pr.kind !== 'meteor') {
            // MAJ-03 Safe Auto-Guard: NEVER steals Nopang's Perfect Parry!
            bonyPet.guardCooldown = 9.0;
            pr.life = 0;
            this.audio.playCombat('guard_clang');
            this.vfx.spawnGuardBlock(p.x + p.w / 2, p.y + 30, p.facing);
            this.vfx.spawnPopup(p.x + p.w / 2, p.y - 20, '🛡 보니 자동 방어!', '#7ef2ff', 'guard');
            if (this.petToastCooldown <= 0) this._showPetToast(STORY.PET_INFO.bony.quotes.guard, 2.5);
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
        if (d.spiral) {
          d.vx = Math.sin(d.life * 5) * 110;
        } else {
          d.vy = Math.min(720, d.vy + 1200 * dt);
        }
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        if (!d.ignoreTiles) {
          const ty = Math.floor((d.y + d.h) / TILE_SIZE);
          const tx = Math.floor((d.x + d.w / 2) / TILE_SIZE);
          if (this._isSolid(this._tileAt(tx, ty))) {
            d.y = ty * TILE_SIZE - d.h;
            d.vy = -d.vy * 0.45;
            d.vx *= 0.78;
            if (Math.abs(d.vy) < 40) d.vy = 0;
          }
        }
        if (aabb(p, d)) {
          d.life = 0;
          if (d.kind === 'gold') {
            this.rpg.gold += d.value;
            this.rpg.score += d.value * 10;
            this.audio.play('coin', 0.6);
            this.vfx.spawnPopup(d.x, d.y - 8, `+${d.value}G`, '#ffd95a');
          } else if (d.kind === 'potion') {
            const amt = d.healAmount || 3;
            p.hp = Math.min(p.maxHp, p.hp + amt);
            this.audio.play('buy', 0.7);
            this.vfx.spawnPopup(d.x, d.y - 10, `❤️ 체력 +${amt} 회복!`, '#ff6d88');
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
      if (this.stage && this.stage.scrollMode === 'open') {
        this.state = 'stage_clear';
        this.audio.stopBgm(true);
        this.audio.play('victory', 0.85);
        this._saveOpenWorldSnapshot(true);
        const ow = this.stage.openWorld;
        const pct = Math.round((this.openExploredCount / Math.max(1, ow.fogW * ow.fogH)) * 100);
        const chOpen = this.chests.filter(c => c.opened).length;
        const secFound = this.openSecrets.filter(s => s.found).length;
        const combatScore = Math.max(0, this.rpg.score - (this._stageStartScore || 0));
        const clearBonus = 1500;
        const exploreBonus = pct * 20 + secFound * 350 + chOpen * 80;
        const totalScore = combatScore + clearBonus + exploreBonus;
        this.rpg.score += clearBonus + exploreBonus;
        this.rpg.gold += 80;
        const fm = window.NOPANG_OPENWORLD ? window.NOPANG_OPENWORLD.FORMAT_META[ow.format] : { short: '', label: '오픈월드' };
        const rank = (pct >= 65 && secFound >= 2) ? 'S' : (pct >= 40 ? 'A' : 'B');
        const rankColor = rank === 'S' ? '#ffe066' : (rank === 'A' ? '#7ef2ff' : '#d8b4fe');
        document.getElementById('clear-title').textContent = `🌍 ${this.stage.name} 정화 완료!`;
        document.getElementById('clear-stats').innerHTML = `
          <div class="clear-rank-row">
            <span class="clear-rank-pill" style="color:${rankColor}; border-color:${rankColor};">${rank} 등급</span>
            <span class="clear-big-stars" style="font-size:16px; color:${rankColor};">${fm.short} ${fm.label}</span>
          </div>
          <div class="clear-score-grid">
            <div class="cs-row"><span>지도 탐험률</span><b>${pct}%</b></div>
            <div class="cs-row"><span>보물상자 · 히든 지점</span><b>💰 ${chOpen}/${this.chests.length} · ❓ ${secFound}/${this.openSecrets.length}</b></div>
            <div class="cs-row"><span>전투 · 탐험 보너스</span><b>+${(combatScore + clearBonus + exploreBonus).toLocaleString()} 점</b></div>
            <div class="cs-row clear-total-row"><span>이번 월드 달성 점수</span><b>${totalScore.toLocaleString()} 점</b></div>
          </div>
          <div style="font-size:12.5px; color:#ffd86b; margin:6px 0;">${this.stage.clearQuote}</div>
        `;
        const clrCvs = document.getElementById('clear-worldmap-canvas');
        if (clrCvs) { clrCvs.width = 520; clrCvs.height = 175; this._renderOpenWorldFullMap(clrCvs); }
        document.getElementById('overlay-stage-clear').classList.remove('hidden');
        return;
      }

      this.rpg.stagesCleared[this.stageIdx] = true;
      this.state = 'stage_clear';
      this.audio.stopBgm(true);
      this.audio.play('victory', 0.8);
      const combatScore = Math.max(0, this.rpg.score - (this._stageStartScore || 0));
      const clearBonus = 1000;
      const timeBonus = Math.round(this.stageTimeLeft * 5);
      const comboBonus = (this.maxCombo || 0) * 35;
      const goldEarned = Math.max(0, this.rpg.gold - (this._stageStartGold || 0)) + 45;
      this.rpg.gold += 45;

      const petInfo = this.stage.rewardPet ? STORY.PET_INFO[this.stage.rewardPet] : null;
      let starCount = 1;
      let sStr = '★☆☆';
      let starHtml = '';
      let unlockMsg = '';
      const wid = this.stage.worldId || 1;
      const clearedLocalIdx = Math.max(0, (this.stage.stageNum || 1) - 1);

      if (this.worldProgress) {
        const worldStages = this.worldProgress.getWorldStages(wid);
        const beforeUnlocked = worldStages.map(st => this.worldProgress.isStageUnlocked(st));
        const prevW2 = this.worldProgress.isWorldUnlocked(2);
        const prevW4 = this.worldProgress.isWorldUnlocked(4);
        const prevW6 = this.worldProgress.isWorldUnlocked(6);
        const res = this.worldProgress.recordStageClear(this.stage, {
          wonderSeed: !!this.rpg.wonderSeeds[this.stageIdx],
          starShard: !!this.rpg.starShards[this.stageIdx],
          parries: this.stageParryCount,
          timeLeft: this.stageTimeLeft
        });
        starCount = res.count || 1;
        sStr = res.stars.map(ok => ok ? '★' : '☆').join(' ');
        const afterUnlocked = worldStages.map(st => this.worldProgress.isStageUnlocked(st));
        const newlyUnlockedLocalIdxs = [];
        for (let i = 0; i < worldStages.length; i++) {
          if (!beforeUnlocked[i] && afterUnlocked[i]) newlyUnlockedLocalIdxs.push(i);
        }
        this._pendingRealmClear = { worldId: wid, clearedLocalIdx, newlyUnlockedLocalIdxs };

        const wStars = this.worldProgress.getWorldStarCount(wid);
        if (!prevW2 && this.worldProgress.isWorldUnlocked(2)) {
          unlockMsg = '<div class="clear-unlock-banner">🌟 별 80% 달성! 2세계 · 공중 용의 창공 & 3세계 · 심연의 혈해 해금!</div>';
          this._pendingUnlockWorlds = [2, 3];
          if (this.overworld) this.overworld.triggerUnlockEffect(1, [2, 3]);
        } else if (!prevW4 && this.worldProgress.isWorldUnlocked(4)) {
          unlockMsg = '<div class="clear-unlock-banner">🌟 별 80% 달성! 4세계 · 태엽 지옥의 대장간 & 5세계 · 서리빛 망자의 설원 해금!</div>';
          this._pendingUnlockWorlds = [4, 5];
          if (this.overworld) this.overworld.triggerUnlockEffect(wid, [4, 5]);
        } else if (!prevW6 && this.worldProgress.isWorldUnlocked(6)) {
          unlockMsg = '<div class="clear-unlock-banner">🌟 누적 별 80% 달성! 최종 6세계 · 공허의 성좌 성채 해금!</div>';
          this._pendingUnlockWorlds = [6];
          if (this.overworld) this.overworld.triggerUnlockEffect(wid, [6]);
        } else if (newlyUnlockedLocalIdxs.length) {
          const names = newlyUnlockedLocalIdxs.map(i => worldStages[i].code).join(' · ');
          unlockMsg = `<div class="clear-unlock-banner">✨ 새 스테이지 경로 개방: ${names} (모험 지도에서 바로 선택 가능!)</div>`;
        }
        starHtml = `<div style="font-size:12.5px; color:#d7c6ef; margin-bottom:6px;">세계 누적 <b>★ ${wStars}/18</b> · 퍼펙트 패리 <b>${this.stageParryCount}회</b> · 최고 콤보 <b>${this.maxCombo || 0}연타</b></div>`;
      }

      const starBonus = starCount * 500;
      const stageTotalScore = combatScore + clearBonus + timeBonus + comboBonus + starBonus;
      this.rpg.score += clearBonus + timeBonus + comboBonus + starBonus;
      const rank = (starCount >= 3 || stageTotalScore >= 4200) ? 'S' : ((starCount >= 2 || stageTotalScore >= 2800) ? 'A' : 'B');
      const rankColor = rank === 'S' ? '#ffe066' : (rank === 'A' ? '#7ef2ff' : '#d8b4fe');

      document.getElementById('clear-title').textContent = `⚔ ${this.stage.code} ${this.stage.name} 정화 완료!`;
      document.getElementById('clear-stats').innerHTML = `
        <div class="clear-rank-row">
          <span class="clear-rank-pill" style="color:${rankColor}; border-color:${rankColor};">${rank} 등급</span>
          <span class="clear-big-stars">${sStr}</span>
        </div>
        ${starHtml}
        ${unlockMsg}
        <div class="clear-score-grid">
          <div class="cs-row"><span>전투 · 수집 점수</span><b>+${combatScore.toLocaleString()}</b></div>
          <div class="cs-row"><span>정화 클리어 보너스</span><b>+${clearBonus.toLocaleString()}</b></div>
          <div class="cs-row"><span>시간 보너스 (잔여 ${Math.ceil(this.stageTimeLeft)}초)</span><b>+${timeBonus.toLocaleString()}</b></div>
          <div class="cs-row"><span>콤보 · 별 보너스</span><b>+${(comboBonus + starBonus).toLocaleString()}</b></div>
          <div class="cs-row clear-total-row"><span>이번 스테이지 달성 점수</span><b>${stageTotalScore.toLocaleString()} 점</b></div>
        </div>
        <div style="font-size:12.5px; color:#ffd86b; margin:6px 0;">${this.stage.clearQuote}</div>
        ${petInfo ? `<div style="font-size:12.5px; margin-bottom:4px;">🐾 신규 동반자 미니펫 영입: <b style="color:${petInfo.color}">${petInfo.name} (${petInfo.title})</b></div>` : ''}
        <div style="font-size:12px; color:#cbbcdc;">획득 골드: <b>+${goldEarned} G</b> (보유 ${this.rpg.gold} G) · 누적 총점: <b>${this.rpg.score.toLocaleString()} 점</b></div>
      `;
      this._renderWorldMapCanvas(document.getElementById('clear-worldmap-canvas'));
      document.getElementById('overlay-stage-clear').classList.remove('hidden');
    }

    nextStage() {
      if (this.activeOpenWorldId != null) {
        if (this.activeOpenWorldId < 6) {
          this.launchOpenWorld(this.activeOpenWorldId + 1);
        } else {
          this._launchTrueEndingCutscene();
        }
        return;
      }
      if (this.stageIdx + 1 < STAGES.length) {
        const nextSt = STAGES[this.stageIdx + 1];
        if (this.worldProgress && !this.worldProgress.isStageUnlocked(nextSt)) {
          this.openOverworld(nextSt.worldId || 1);
          return;
        }
        this.enterStageWithIntro(this.stageIdx + 1);
      } else {
        this._launchTrueEndingCutscene();
      }
    }

    _launchTrueEndingCutscene() {
      const entries = [];
      STORY.ENDING_SCENES.forEach(sc => {
        sc.lines.forEach(line => {
          entries.push({ sceneKey: sc.sceneKey, speaker: sc.speaker, portrait: sc.portrait, text: line });
        });
      });
      this.audio.startBgm('ending', 0.8);
      this.startCutscene({
        mode: 'full',
        entries,
        onComplete: () => this._showVictory()
      });
    }

    _showVictory() {
      this.state = 'victory';
      const seeds = this.rpg.wonderSeeds.filter(Boolean).length;
      const stars = this.rpg.starShards.filter(Boolean).length;
      const survival = this.rpg.deaths === 0 ? 10 : (this.rpg.deaths <= 2 ? 5 : 0);
      const rankScore = 40 + seeds * 7.5 + stars * 5 + survival;
      const rankObj = STORY.ENDING_RANKS.find(r => rankScore >= r.minScore) || STORY.ENDING_RANKS[3];

      const badge = document.getElementById('victory-rank-badge');
      const title = document.getElementById('victory-rank-title');
      const quote = document.getElementById('victory-rank-quote');
      if (badge) { badge.textContent = `${rankObj.rank} 등급`; badge.style.color = rankObj.color; badge.style.borderColor = rankObj.color; }
      if (title) title.textContent = rankObj.title;
      if (quote) quote.textContent = rankObj.quote;

      const totalStages = STAGES.length;
      const totalPets = Object.keys(STORY.PET_INFO).length;
      document.getElementById('victory-stats').innerHTML = `
        최종 점수: <b>${this.rpg.score.toLocaleString()} 점</b> | 최고 콤보: <b>${this.maxCombo} HIT</b><br/>
        원더 시드: <b>${seeds} / ${totalStages} 🌟</b> | 은빛 별 조각: <b>${stars} / ${totalStages} ✧</b> | 정화 수호자: <b>${this.rpg.pets.length} / ${totalPets} 🐾</b><br/>
        최종 장비: ${this.getSword().name} · ${this.getShield().name} · ${this.getArmor().name} · ${this.getBoots().name}
      `;
      document.getElementById('overlay-victory').classList.remove('hidden');
    }

    _triggerGameOver(reason) {
      if (this._stageCleared) return;
      this.state = 'gameover';
      this.rpg.deaths++;
      this.audio.startBgm('gameover', 0.4);
      document.getElementById('gameover-reason').textContent = reason;
      const cpBtn = document.getElementById('btn-retry-checkpoint');
      if (cpBtn) cpBtn.classList.toggle('hidden', !this.checkpointReached);
      document.getElementById('overlay-gameover').classList.remove('hidden');
    }

    retryStage() {
      if (this.activeOpenWorldId != null) { this.launchOpenWorld(this.activeOpenWorldId); return; }
      this.loadStage(this.stageIdx, false);
    }
    retryFromCheckpoint() {
      if (this.activeOpenWorldId != null) { this.loadStage(-1, true, this.stage); return; }
      this.loadStage(this.stageIdx, true);
    }

    returnToTitle() {
      if (this._bossClearTimer) {
        clearTimeout(this._bossClearTimer);
        this._bossClearTimer = null;
      }
      this.activeOpenWorldId = null;
      this.state = 'title';
      this._hideAllOverlays();
      const wrap = document.getElementById('stage-wrap');
      if (wrap) { wrap.classList.remove('boss-active'); wrap.classList.remove('vertical-stage'); wrap.classList.remove('open-stage'); }
      document.getElementById('overlay-title').classList.remove('hidden');
      this._updateTitleContinueHint();
      this.audio.startBgm('title', 0.8);
    }

    _syncHud() {
      if (!this.player || !this.stage) return;
      const p = this.player;
      const hpRatio = clamp(p.hp / Math.max(1, p.maxHp), 0, 1);

      const orbFill = document.getElementById('orb-liquid');
      const orbTrail = document.getElementById('orb-trail');
      const orbWrap = document.getElementById('vitality-orb');
      const orbTxt = document.getElementById('orb-hp-text');
      const pctStr = `${Math.round(hpRatio * 100)}%`;
      if (orbFill) orbFill.style.height = pctStr;
      if (orbTrail) orbTrail.style.height = pctStr;
      if (orbTxt) orbTxt.textContent = `${p.hp}/${p.maxHp}`;
      if (orbWrap) {
        orbWrap.classList.toggle('low-hp', p.hp <= 2);
        orbWrap.classList.toggle('silver-shield', !!p.silverShield);
      }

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
      if (this.stage.scrollMode === 'open' && this.stage.openWorld) {
        const ow = this.stage.openWorld;
        const pct = Math.round((this.openExploredCount / Math.max(1, ow.fogW * ow.fogH)) * 100);
        const chOpen = this.chests.filter(c => c.opened).length;
        const secFound = this.openSecrets.filter(s => s.found).length;
        setTxt('hud-seed', `💰 ${chOpen}/${this.chests.length}`);
        setTxt('hud-star', `❓ ${secFound}/${this.openSecrets.length}`);
        setTxt('hud-timer', `🧭 ${pct}%`);
      } else {
        setTxt('hud-timer', `⏳ ${Math.max(0, Math.ceil(this.stageTimeLeft))}`);
        setTxt('hud-seed', this.rpg.wonderSeeds[this.stageIdx] ? '🌟 SEED' : '☆ SEED');
        setTxt('hud-star', this.rpg.starShards[this.stageIdx] ? '✦ STAR' : '✧ STAR');
      }

      // Mini-Pet HUD Rack (all 7 purified pets supported!)
      const petHud = document.getElementById('pet-hud');
      if (petHud && this.pets.length > 0 && this.state === 'playing') {
        petHud.classList.remove('hidden');
        const icons = { belli: '🔔', bony: '🛡', lulu: '🦉', zephyr: '🌪', coral: '🪸', spark: '🔥', glaci: '❄️' };
        petHud.innerHTML = this.pets.map(pt => {
          const info = STORY.PET_INFO[pt.id];
          if (!info) return '';
          const extraCls = (pt.id === 'bony' && pt.guardCooldown <= 0) ? ' guard-ready'
            : ((pt.id === 'lulu' && pt.warnTimer > 0) ? ' warn-flash' : '');
          const sub = pt.id === 'bony' && pt.guardCooldown > 0 ? ` ${Math.ceil(pt.guardCooldown)}s` : '';
          return `<span class="pet-slot active${extraCls}">${icons[pt.id] || '✦'}<span class="pet-lbl">${info.name}${sub}</span></span>`;
        }).join('');
      } else if (petHud) {
        petHud.classList.add('hidden');
      }

      // Live World Mechanic + Active Diablo Rune Badge HUD Pill
      const mechHud = document.getElementById('world-mechanic-hud');
      if (mechHud) {
        if (this.state === 'playing' && this.stage) {
          const eq = this.overworld ? this.overworld.getEquippedBadge() : null;
          const runeTxt = eq ? `${eq.icon} ${eq.name}` : '';
          let mechTxt = this.stage.mechanicHint ? `${this.stage.code} · ${this.stage.mechanicHint}` : '';
          if (this.stage.scrollMode === 'open' && this.stage.openWorld && window.NOPANG_OPENWORLD) {
            const sub = this.stageModes ? this.stageModes.openSubMode : 'ground';
            const mMeta = window.NOPANG_OPENWORLD.MODE_META[sub];
            const fm = window.NOPANG_OPENWORLD.FORMAT_META[this.stage.openWorld.format];
            const layerName = (this.stage.openWorld.layers && this.stage.openWorld.layers[sub]) ? this.stage.openWorld.layers[sub][0] : '';
            mechTxt = `${mMeta.icon} ${mMeta.label} (${layerName})  |  [${fm.short} ${fm.label}]`;
          }
          const combined = [runeTxt, mechTxt].filter(Boolean).join('  |  ');
          if (combined) {
            mechHud.classList.remove('hidden');
            mechHud.textContent = combined;
          } else {
            mechHud.classList.add('hidden');
          }
        } else {
          mechHud.classList.add('hidden');
        }
      }

      // Magic Button Dual-State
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

      const sBtn = document.getElementById('btn-slash');
      if (sBtn) sBtn.dataset.combo = String(p.comboWindow > 0 ? p.comboStep : 0);
      const gBtn = document.getElementById('btn-guard');
      if (gBtn) gBtn.classList.toggle('just-window', p.isGuarding && p.justGuardTimer > 0);

      // Always-Active 4-Way D-Pad Contextual Labels (Up = 상/입장, Down = 앉기/하강/하)
      const upBtn = document.getElementById('btn-up');
      const upLbl = document.getElementById('btn-up-label');
      const svgUp = document.getElementById('svg-btn-up');
      const svgDoor = document.getElementById('svg-btn-door');
      if (upBtn) {
        const upMode = this.nearbyDoor ? 'door' : 'up';
        upBtn.dataset.mode = upMode;
        if (upLbl) upLbl.textContent = upMode === 'door' ? '입장' : '상';
        if (svgUp) svgUp.classList.toggle('hidden', upMode === 'door');
        if (svgDoor) svgDoor.classList.toggle('hidden', upMode !== 'door');
      }
      const downBtn = document.getElementById('btn-down');
      const downLbl = document.getElementById('btn-down-label');
      if (downBtn) {
        const isWyvernMode = this.stageModes && this.stageModes.mode === 'wyvern_shooter';
        const downMode = isWyvernMode ? 'down' : (p.onOneWayTime >= 0.08 ? 'drop' : 'crouch');
        downBtn.dataset.mode = downMode;
        if (downLbl) downLbl.textContent = isWyvernMode ? '하' : (downMode === 'drop' ? '하강' : '앉기');
      }

      // Live HIT COMBO Meter
      const comboHud = document.getElementById('combo-hud');
      if (comboHud) {
        if (this.hitCombo >= 2 && this.state === 'playing') {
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
          if (bar) bar.style.width = `${clamp((this.hitComboTimer / 3.2) * 100, 0, 100)}%`;
        } else {
          comboHud.classList.add('hidden');
        }
      }

      // Boss HP Bar with dynamic phase gems
      const bossBar = document.getElementById('boss-hud');
      if (bossBar) {
        if (this.boss && this.boss.alive && this.state === 'playing') {
          bossBar.classList.remove('hidden');
          const pct = Math.max(0, (this.boss.hp / this.boss.maxHp) * 100);
          const pTag = this.boss.phase === 3 ? ' [영구 일식의 종말]' : (this.boss.phase === 2 ? ' [광폭화 페이즈 2]' : '');
          setTxt('boss-name', `${this.boss.name}${pTag} (${Math.ceil(this.boss.hp)}/${this.boss.maxHp})`);
          document.getElementById('boss-fill').style.width = `${pct}%`;
          const trail = document.getElementById('boss-trail');
          if (trail) trail.style.width = `${Math.max(0, (this.bossTrailHp / this.boss.maxHp) * 100)}%`;
          const gems = document.querySelectorAll('#boss-gems .boss-gem');
          gems.forEach(g => {
            const th = parseFloat(g.dataset.threshold || '50');
            g.classList.toggle('broken', pct <= th);
          });
        } else {
          bossBar.classList.add('hidden');
        }
      }
    }

    // === RENDER PIPELINE ===
    _render() {
      const ctx = this.ctx;
      ctx.save();
      ctx.clearRect(0, 0, VW, VH);

      if (this.state === 'stage_intro' && this.cinematic && this.cinematic.active) {
        this.cinematic.render(ctx);
        ctx.restore();
        return;
      }

      if (this.state === 'title' || !this.stage) {
        this._renderTitleLive(ctx);
        ctx.restore();
        return;
      }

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

      // Z0~Z6 Multi-Layer Interactive Parallax Background (Open World uses 3-Format Vertical Layered BG!)
      let parallaxOn = false;
      if (this.stage.scrollMode === 'open' && this.stage.openWorld) {
        this._renderOpenWorldBackground(ctx);
        parallaxOn = true;
      } else if (this.parallax && this.parallax.L) {
        try { parallaxOn = this.parallax.renderBack(ctx, this); }
        catch (e) { console.warn('parallax disabled', e); this.parallax.L = null; parallaxOn = false; }
      }
      if (!parallaxOn) {
        if (this.stage.theme === 'spire') {
          this.art.renderSpireBackground(ctx, VW, VH, this.camX, this.camY, this.stage.height * TILE_SIZE, this.time, this.wonderActive);
        } else {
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
        }
      }

      if (this.wonderActive) {
        const pulse = 0.26 + 0.10 * Math.sin(this.time * 6);
        const wg = ctx.createRadialGradient(VW / 2, VH * 0.3, 60, VW / 2, VH / 2, VW * 0.75);
        wg.addColorStop(0, `rgba(175, 45, 255, ${pulse})`);
        wg.addColorStop(0.55, `rgba(215, 24, 92, ${pulse * 0.85})`);
        wg.addColorStop(1, `rgba(20, 12, 48, ${pulse * 0.55})`);
        ctx.fillStyle = wg;
        ctx.fillRect(0, 0, VW, VH);
      }

      this.vfx.renderBackgroundAtmosphere(
        ctx, this.stage.theme, this.camX, this.time, this.wonderActive,
        !!(this.boss && this.boss.alive && this.boss.phase >= 2)
      );
      if (!parallaxOn) this._renderEmbers(ctx);

      // WORLD LAYER (2-Axis Camera!)
      ctx.save();
      ctx.translate(-Math.round(this.camX), -Math.round(this.camY));

      this.vfx.renderWorldBraziers(
        ctx, this.camX, this.stage, this.grid,
        this.doors, this.shrines, this.chests, this.coins,
        this.images.prop_brazier, this.time
      );
      this.vfx.renderStage2PitLava(ctx, this.camX, this.stage, this.grid, this.time);

      // Stage 3 Wonder Vortex visual wind column
      if (this.wonderActive && this.stage.wonderVortexBox) {
        const vb = this.stage.wonderVortexBox;
        for (let ty = Math.floor(vb.y / TILE_SIZE); ty < Math.ceil((vb.y + vb.h) / TILE_SIZE); ty++) {
          for (let tx = Math.floor(vb.x / TILE_SIZE); tx < Math.ceil((vb.x + vb.w) / TILE_SIZE); tx++) {
            this.art.renderUpdraftTile(ctx, tx * TILE_SIZE, ty * TILE_SIZE, TILE_SIZE, this.time, true);
          }
        }
      }
      // W2 Thunder Turret temporary 2.5s Storm Updraft Vortexes
      if (this.tempUpdrafts && this.tempUpdrafts.length) {
        ctx.save();
        for (const u of this.tempUpdrafts) {
          const alpha = Math.min(1, u.timer / 0.6);
          ctx.globalAlpha = alpha * 0.85;
          const g = ctx.createLinearGradient(u.x, u.y + u.h, u.x, u.y);
          g.addColorStop(0, 'rgba(56, 189, 248, 0.45)');
          g.addColorStop(0.6, 'rgba(125, 211, 252, 0.28)');
          g.addColorStop(1, 'rgba(125, 211, 252, 0)');
          ctx.fillStyle = g;
          ctx.fillRect(u.x, u.y, u.w, u.h);
          ctx.strokeStyle = '#7ef2ff';
          ctx.lineWidth = 2.5;
          for (let k = 0; k < 5; k++) {
            const ry = u.y + u.h - (((this.time * 260 + k * 58) % u.h));
            const rx = u.x + u.w * 0.5 + Math.sin(this.time * 10 + k * 1.4) * (u.w * 0.28);
            ctx.beginPath();
            ctx.ellipse(rx, ry, u.w * 0.34, 7, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
        ctx.restore();
      }

      // Stage 4 Princess Seraphina on Thorn Altar in background of Final Boss Arena!
      if (this.stage.princessAltar) {
        this.art.renderPrincessAltar(
          ctx, this.stage.princessAltar.x, this.stage.princessAltar.y,
          this.princessFreed, this.princessDawnTimer, this.time, true, this.images
        );
      }

      this._renderTiles(ctx);
      if (this.stageModes) this.stageModes.renderWorldOverlay(ctx, this.time);
      if (parallaxOn && this.stage.scrollMode !== 'open') { try { this.parallax.renderWorld(ctx, this); } catch (_) {} }
      this._renderPropsAndCheckpoint(ctx);
      this._renderCollectibles(ctx);
      this._renderPendulums(ctx);
      this._renderEnemies(ctx);
      if (this.boss && this.boss.alive) this._renderBoss(ctx);
      this._renderBossBreathBeam(ctx);
      this._renderMiniPets(ctx);
      this._renderPlayer(ctx);
      this._renderProjectiles(ctx);
      this._renderParticles(ctx);
      this.vfx.renderWorldCombatVFX(ctx, this.time);

      ctx.restore();

      if (parallaxOn && this.stage.scrollMode !== 'open') { try { this.parallax.renderFront(ctx, this); } catch (_) {} }
      if (this.stage.scrollMode === 'open') this._renderOpenWorldScreenOverlays(ctx);
      if (this.boss && this.boss.alive) this.vfx.renderBossArenaAtmosphere(ctx, this.boss, this.time);

      this.vfx.renderForegroundAndScreenFX(
        ctx, this.stage.id, this.camX, this.time,
        this.player && this.player.hp <= 2,
        this.wonderActive && this.stage.wonderType === 'berserk_giant'
      );

      // Story / Wonder / Memory Whisper Banner
      if (this.bannerTimer > 0 && this.state === 'playing') {
        const a = Math.min(1, this.bannerTimer * 1.4);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = 'rgba(12, 8, 18, 0.90)';
        ctx.strokeStyle = this.wonderActive ? '#6ce5ff' : '#e6b84c';
        ctx.lineWidth = 3;
        const bw = 780, bh = 84, bx = (VW - bw) / 2, by = 82;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 14);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = this.wonderActive ? '#8cf4ff' : '#ffd95a';
        ctx.font = 'bold 22px "Malgun Gothic", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(this.bannerText, VW / 2, by + 33);
        ctx.fillStyle = '#f3edf7';
        ctx.font = '15.5px "Malgun Gothic", sans-serif';
        ctx.fillText(this.bannerSub, VW / 2, by + 63);
        ctx.restore();
      }

      ctx.restore();
    }

    _renderOpenWorldBackground(ctx) {
      const ow = this.stage.openWorld;
      const p = ow.pal;
      const camX = Math.round(this.camX);
      const camY = Math.round(this.camY);
      const totalH = this.stage.height * TILE_SIZE;

      const grd = ctx.createLinearGradient(0, -camY, 0, totalH - camY);
      grd.addColorStop(0, p.skyTop);
      grd.addColorStop(ow.hasSky ? ow.skyLineTile / this.stage.height : 0.28, p.skyBot);
      grd.addColorStop(Math.min(0.85, (ow.skyLineTile + 10) / this.stage.height), p.mid);
      if (ow.hasWater) grd.addColorStop(ow.cavernTile / this.stage.height, p.mid);
      grd.addColorStop(1, p.deep);
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, VW, VH);

      const cache = this._openBgCache;
      if (!cache) return;
      const skyLim = (ow.hasSky ? ow.skyLineTile : 24) * TILE_SIZE;

      if (ow.stars && camY < skyLim) {
        for (const s of cache.stars) {
          const x = s.x - camX * 0.25;
          const y = s.y - camY * 0.5;
          if (x < -6 || x > VW + 6 || y < -6 || y > VH) continue;
          ctx.fillStyle = `rgba(255,255,255,${0.4 + Math.sin(this.time * 2 + s.ph) * 0.3})`;
          ctx.fillRect(x, y, s.rad, s.rad);
        }
      }
      if (camY < skyLim + 240) {
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        for (const c of cache.clouds) {
          const x = c.x - camX * 0.5;
          const y = c.y - camY * 0.7;
          if (x < -c.w || x > VW + c.w) continue;
          ctx.beginPath();
          ctx.ellipse(x, y, c.w * 0.5, c.w * 0.14, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      const silAnchor = ow.format === 'ground_water' ? 24 : (ow.format === 'ground_sky' ? 43 : 30);
      const silBase = silAnchor * TILE_SIZE - camY + (camY - (silAnchor - 10) * TILE_SIZE) * 0.35;
      if (silBase > -60 && silBase - 320 < VH) {
        ctx.fillStyle = p.sil;
        for (const s of cache.sils) {
          const x = s.x - camX * 0.4;
          if (x < -240 || x > VW + 60) continue;
          ctx.beginPath();
          if (ow.sil === 'castle') {
            ctx.rect(x, silBase - s.h, s.w * 0.52, s.h);
            ctx.moveTo(x + s.w * 0.52, silBase - s.h * 0.6);
            ctx.lineTo(x + s.w * 0.76, silBase - s.h * 1.05);
            ctx.lineTo(x + s.w, silBase - s.h * 0.6);
            ctx.lineTo(x + s.w, silBase);
          } else if (ow.sil === 'pyramids' || ow.sil === 'peaks') {
            const k = ow.sil === 'pyramids' ? 1.0 : 0.65;
            ctx.moveTo(x, silBase);
            ctx.lineTo(x + s.w * k, silBase - s.h * (ow.sil === 'pyramids' ? 0.72 : 1.0));
            ctx.lineTo(x + s.w * k * 2, silBase);
          } else if (ow.sil === 'pines') {
            for (let i = 0; i < 3; i++) {
              ctx.moveTo(x - s.w * 0.25 + i * 10, silBase - s.h * i * 0.3);
              ctx.lineTo(x + s.w * 0.25, silBase - s.h * (0.45 + i * 0.3));
              ctx.lineTo(x + s.w * 0.75 - i * 10, silBase - s.h * i * 0.3);
            }
          } else if (ow.sil === 'gears') {
            ctx.arc(x + s.w * 0.5, silBase - s.h * 0.5, s.w * 0.45, 0, Math.PI * 2);
            ctx.rect(x + s.w * 0.4, silBase - s.h * 0.5, s.w * 0.2, s.h * 0.5);
          } else {
            ctx.moveTo(x, silBase);
            ctx.lineTo(x + s.w * 0.18, silBase - s.h * 1.15);
            ctx.lineTo(x + s.w * 0.36, silBase);
          }
          ctx.fill();
        }
        ctx.fillRect(0, silBase, VW, Math.max(0, VH - silBase));
      }
    }

    _renderOpenWorldScreenOverlays(ctx) {
      const sub = this.stageModes ? this.stageModes.openSubMode : 'ground';
      if (sub === 'water') {
        ctx.fillStyle = 'rgba(30, 110, 220, 0.13)';
        ctx.fillRect(0, 0, VW, VH);
      } else if (sub === 'sky') {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.lineWidth = 1.5;
        for (let i = 0; i < 8; i++) {
          const y = (i * 86 + this.time * 45) % VH;
          const x = VW - ((this.time * 920 + i * 211) % (VW + 220));
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 96, y); ctx.stroke();
        }
        ctx.restore();
      }

      // Off-Screen Boss & Exit Compass Arrows (only when not currently fighting Boss)
      if (!this.bossActive && this.state === 'playing') {
        const targets = [];
        if (this.stage.bossSpawn && !this.bossDefeated) {
          targets.push({ x: this.stage.bossSpawn.x, y: this.stage.bossSpawn.y - 60, icon: '💀', col: '#ff4d6d', lbl: '보스' });
        }
        if (this.stage.exitPoint) {
          targets.push({
            x: this.stage.exitPoint.x, y: this.stage.exitPoint.y - 50,
            icon: '🚪', col: this.bossDefeated ? '#7ef2ff' : '#fca5a5',
            lbl: this.bossDefeated ? '출구' : '출구🔒'
          });
        }
        for (const t of targets) {
          const sx = t.x - this.camX;
          const sy = t.y - this.camY;
          if (sx > 24 && sx < VW - 24 && sy > 24 && sy < VH - 24) continue;
          const cx = VW * 0.5, cy = VH * 0.5;
          const ang = Math.atan2(sy - cy, sx - cx);
          const ex = clamp(sx, 54, VW - 54);
          const ey = clamp(sy, 152, VH - 68);
          const screens = (Math.hypot(sx - cx, sy - cy) / VW).toFixed(1);
          ctx.save();
          ctx.translate(ex, ey);
          ctx.fillStyle = 'rgba(10, 6, 18, 0.80)';
          ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = t.col; ctx.lineWidth = 2.2; ctx.stroke();
          ctx.save();
          ctx.rotate(ang);
          ctx.fillStyle = t.col;
          ctx.beginPath(); ctx.moveTo(35, 0); ctx.lineTo(25, -8); ctx.lineTo(25, 8); ctx.closePath(); ctx.fill();
          ctx.restore();
          ctx.font = '20px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(t.icon, 0, 0);
          ctx.font = 'bold 11px "Malgun Gothic", sans-serif';
          ctx.fillStyle = '#ffffff';
          ctx.fillText(`${t.lbl} ${screens}화면`, 0, 35);
          ctx.restore();
        }
      }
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
      // 2-Axis Viewport Culling (X and Y!)
      const startX = Math.max(0, Math.floor(this.camX / TILE_SIZE) - 1);
      const endX = Math.min(this.stage.width - 1, Math.ceil((this.camX + VW) / TILE_SIZE) + 1);
      const startY = Math.max(0, Math.floor(this.camY / TILE_SIZE) - 1);
      const endY = Math.min(this.stage.height - 1, Math.ceil((this.camY + VH) / TILE_SIZE) + 1);

      for (let ty = startY; ty <= endY; ty++) {
        for (let tx = startX; tx <= endX; tx++) {
          const t = this.grid[ty][tx];
          if (t === 0) continue;
          const x = tx * TILE_SIZE;
          let y = ty * TILE_SIZE;
          const bump = this.blockBumps.find(b => b.tx === tx && b.ty === ty);
          if (bump) y -= Math.sin((bump.timer / 0.18) * Math.PI) * 14;

          if (t === 1) ctx.drawImage(this.images.tile_ground_top, x, y, TILE_SIZE, TILE_SIZE);
          else if (t === 2) ctx.drawImage(this.images.tile_ground_fill, x, y, TILE_SIZE, TILE_SIZE);
          else if (t === 3) {
            ctx.drawImage(this.images.tile_brick, x, y, TILE_SIZE, TILE_SIZE);
            if (this.stage.scrollMode === 'open') {
              ctx.strokeStyle = 'rgba(255, 240, 200, 0.30)';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(x + 12, y + 8); ctx.lineTo(x + 28, y + 28); ctx.lineTo(x + 20, y + 48);
              ctx.moveTo(x + 28, y + 28); ctx.lineTo(x + 50, y + 36);
              ctx.stroke();
            }
          }
          else if (t === 4 || t === 5) {
            ctx.drawImage(this.images.tile_question, x, y, TILE_SIZE, TILE_SIZE);
            const gAlpha = 0.14 + 0.12 * Math.sin(this.time * 5 + tx);
            ctx.fillStyle = `rgba(255, 220, 90, ${gAlpha})`;
            ctx.fillRect(x + 4, y + 4, TILE_SIZE - 8, TILE_SIZE - 8);
          } else if (t === 8) ctx.drawImage(this.images.tile_used_block, x, y, TILE_SIZE, TILE_SIZE);
          else if (t === 6) {
            ctx.drawImage(this.images.tile_platform, x, y, TILE_SIZE, 34);
            ctx.fillStyle = 'rgba(216, 226, 240, 0.55)';
            ctx.fillRect(x + 2, y, TILE_SIZE - 4, 2);
          } else if (t === 7) ctx.drawImage(this.images.tile_spike, x, y + 32, TILE_SIZE, 32);
          else if (t === 9) this.art.renderUpdraftTile(ctx, x, y, TILE_SIZE, this.time, false);
          else if (t === 10) this.art.renderBellPadTile(ctx, x, y, TILE_SIZE, this.time, this.bellPadTimers.get(`${tx},${ty}`) || 0);
          else if (t === 11) this.art.renderCrumbleTile(ctx, x, y, TILE_SIZE, this.crumbleStates.get(`${tx},${ty}`), this.time);
          else if (t === 12) {
            const owPal = (this.stage.openWorld && this.stage.openWorld.pal) ? this.stage.openWorld.pal : null;
            ctx.fillStyle = owPal ? owPal.water : 'rgba(56, 165, 240, 0.46)';
            ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
            if (this._tileAt(tx, ty - 1) === 0) {
              ctx.fillStyle = owPal ? owPal.waterEdge : 'rgba(186, 238, 255, 0.68)';
              const waveY = y + 4 + Math.sin(this.time * 3.6 + tx * 0.7) * 3;
              ctx.fillRect(x, waveY, TILE_SIZE, 4);
            }
          }
        }
      }

      // Stage 3 bottom crimson atmospheric blood-mist visual accent
      if (this.stage.theme === 'spire') {
        const my = 41 * TILE_SIZE;
        const mg = ctx.createLinearGradient(0, my, 0, 43 * TILE_SIZE);
        mg.addColorStop(0, 'rgba(190, 24, 52, 0)');
        mg.addColorStop(1, 'rgba(190, 24, 52, 0.34)');
        ctx.fillStyle = mg;
        ctx.fillRect(TILE_SIZE, my, (this.stage.width - 2) * TILE_SIZE, 2 * TILE_SIZE);
      }
    }

    _renderPropsAndCheckpoint(ctx) {
      for (const d of this.doors) {
        const img = this.images.prop_shop_door;
        if (img) ctx.drawImage(img, d.x - 54, d.y - 116, 108, 118);
        const isNear = this.nearbyDoor === d;
        ctx.fillStyle = isNear ? 'rgba(255, 206, 74, 0.95)' : 'rgba(18, 14, 24, 0.88)';
        ctx.strokeStyle = isNear ? '#ffffff' : '#f2b84b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(d.x - 68, d.y - 150, 136, 28, 8);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = isNear ? '#160d18' : '#ffe08a';
        ctx.font = 'bold 13.5px "Malgun Gothic", sans-serif';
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

      // Sanctuary Goal Beacon Portal for Non-Boss Stages (Horizontal X, Vertical Summit Y, or Descent Bottom Y!)
      if (!this.stage.hasBoss && (this.stage.goalX || this.stage.goalY)) {
        const gx = this.stage.goalX || (this.stage.width * TILE_SIZE * 0.5);
        const gy = this.stage.goalY || (10 * TILE_SIZE);
        ctx.save();
        // Towering golden-cyan dawn light pillar
        ctx.globalCompositeOperation = 'lighter';
        const beamG = ctx.createLinearGradient(gx, gy - 320, gx, gy);
        beamG.addColorStop(0, 'rgba(126, 242, 255, 0)');
        beamG.addColorStop(0.55, `rgba(255, 214, 98, ${0.28 + 0.12 * Math.sin(this.time * 4)})`);
        beamG.addColorStop(1, 'rgba(255, 245, 190, 0.72)');
        ctx.fillStyle = beamG;
        ctx.fillRect(gx - 34, gy - 320, 68, 320);
        // Spinning Sanctuary Portal Halo
        ctx.strokeStyle = 'rgba(255, 232, 138, 0.88)';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.ellipse(gx, gy - 78, 36 + Math.sin(this.time * 5) * 4, 64, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(110, 242, 255, 0.78)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(gx, gy - 78, 24, 46, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Gothic stone pedestal + floating goal banner
        ctx.save();
        ctx.fillStyle = '#251a30';
        ctx.strokeStyle = '#e5b84b';
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.roundRect(gx - 42, gy - 16, 84, 16, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(14, 9, 22, 0.90)';
        ctx.beginPath(); ctx.roundRect(gx - 64, gy - 178, 128, 26, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffe885';
        ctx.font = '900 13px "Malgun Gothic", sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('⚔ 정화 관문', gx, gy - 165);
        ctx.restore();
      }

      // Open-World Multi-Checkpoints & 2-Axis Exit Portal (🚪)
      if (this.stage.scrollMode === 'open') {
        for (const cp of this.openCheckpoints) {
          ctx.save();
          ctx.fillStyle = '#cbd5e1';
          ctx.fillRect(cp.x - 3, cp.y - 84, 6, 84);
          ctx.fillStyle = cp.active ? '#38f5ff' : '#64748b';
          ctx.beginPath();
          ctx.moveTo(cp.x + 3, cp.y - 82);
          ctx.lineTo(cp.x + 52, cp.y - 66);
          ctx.lineTo(cp.x + 3, cp.y - 50);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = cp.active ? '#e0f2fe' : '#94a3b8';
          ctx.font = 'bold 11px "Malgun Gothic", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(cp.active ? `🚩 ${cp.label} (ON)` : `🚩 ${cp.label}`, cp.x + 12, cp.y - 92);
          ctx.restore();
        }
        if (this.stage.exitPoint) {
          const ep = this.stage.exitPoint;
          const open = !this.stage.hasBoss || this.bossDefeated;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const beamG = ctx.createLinearGradient(ep.x, ep.y - 260, ep.x, ep.y);
          beamG.addColorStop(0, open ? 'rgba(126, 242, 255, 0)' : 'rgba(244, 63, 94, 0)');
          beamG.addColorStop(1, open ? 'rgba(126, 242, 255, 0.65)' : 'rgba(244, 63, 94, 0.35)');
          ctx.fillStyle = beamG;
          ctx.fillRect(ep.x - 32, ep.y - 260, 64, 260);
          ctx.strokeStyle = open ? '#7ef2ff' : '#fb7185';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.ellipse(ep.x, ep.y - 68, 34 + Math.sin(this.time * 5) * 4, 58, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
          ctx.save();
          ctx.fillStyle = 'rgba(14, 9, 22, 0.90)';
          ctx.strokeStyle = open ? '#7ef2ff' : '#fb7185';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.roundRect(ep.x - 74, ep.y - 162, 148, 28, 8); ctx.fill(); ctx.stroke();
          ctx.fillStyle = open ? '#c7f9ff' : '#fecdd3';
          ctx.font = '900 12.5px "Malgun Gothic", sans-serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(open ? '🚪 출구 (개방됨!)' : '🔒 출구 (보스 처치 필요)', ep.x, ep.y - 148);
          ctx.restore();
        }
      }

      // Stage 3 Checkpoint Banner
      if (this.stage.checkpoint) {
        const cp = this.stage.checkpoint;
        const gy = 24 * TILE_SIZE;
        ctx.save();
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(cp.x - 3, gy - 92, 6, 92);
        ctx.fillStyle = this.checkpointReached ? '#38f5ff' : '#64748b';
        ctx.beginPath();
        ctx.moveTo(cp.x + 3, gy - 90);
        ctx.lineTo(cp.x + 56, gy - 72);
        ctx.lineTo(cp.x + 3, gy - 54);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = this.checkpointReached ? '#e0f2fe' : '#cbd5e1';
        ctx.font = 'bold 11.5px "Malgun Gothic", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(this.checkpointReached ? '⚑ CHECKPOINT ON' : '⚑ 중층 체크포인트', cp.x + 8, gy - 100);
        ctx.restore();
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
      if (this.starShard && !this.starShard.taken) {
        this.art.renderStarShard(ctx, this.starShard, this.time);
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
        ctx.beginPath(); ctx.arc(wf.x + 29, wf.y + 29 + bob, 60, 0, Math.PI * 2); ctx.fill();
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
        ctx.beginPath(); ctx.arc(0, 0, 36 + Math.sin(this.time * 8) * 5, 0, Math.PI * 2); ctx.fill();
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
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    }

    _renderPendulums(ctx) {
      for (const pn of this.pendulums) {
        if (pn.bobX === undefined) continue;
        this.art.renderPendulum(ctx, pn, pn.bobX, pn.bobY, this.time);
      }
    }

    _renderEnemies(ctx) {
      for (const e of this.enemies) {
        if (!e.alive) continue;
        if (e.x + e.w < this.camX - 100 || e.x > this.camX + VW + 100) continue;
        if (e.y + e.h < this.camY - 120 || e.y > this.camY + VH + 120) continue;

        const floorY = this._findFloorYBelow(e.x + e.w / 2, e.y + e.h);
        if (!e.flying) this.vfx.renderContactShadow(ctx, e.x + e.w / 2, e.y + e.h, floorY, e.w * 1.15);

        // Render ALL 23 Diablo II/IV monsters through renderCustomEnemy (100% PNG-backed with live FX!)
        if (this.art.renderCustomEnemy(ctx, e, this.time, this.images)) {
          // Rendered cleanly via Diablo monster sprite + live overlay!
        } else {
          const img = this.images['enemy_' + e.type];
          if (!img) continue;
          ctx.save();
          ctx.translate(e.x + e.w / 2, e.y + e.h);
          ctx.scale(e.facing >= 0 ? 1 : -1, 1);
          const drawW = e.w * 1.55, drawH = e.h * 1.45;
          if (e.hurtTimer > 0) ctx.filter = 'brightness(3.2)';
          ctx.drawImage(img, -drawW / 2, -drawH + 4, drawW, drawH);
          ctx.restore();
        }

        if (e.telegraphTimer > 0) {
          const prog = 1 - e.telegraphTimer / e.telegraphDuration;
          this.vfx.renderTelegraph(ctx, e.x + e.w / 2, e.y + 18, e.x + e.w / 2 + e.facing * 26, e.y + 28, prog, false);
        }
        if (e.stunTimer > 0) {
          ctx.save();
          const hx = e.x + e.w / 2, hy = e.y - 16;
          ctx.strokeStyle = 'rgba(71, 232, 255, 0.68)'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(hx, hy, 24, 7, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#ffe885'; ctx.font = '900 10px "Malgun Gothic", sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('STUN!', hx, hy - 12);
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
      const floorY = this.stage.bossArenaFloorY || (10 * TILE_SIZE);
      this.vfx.renderContactShadow(ctx, b.x + b.w / 2, b.y + b.h, floorY, b.w * 1.2);

      if (b.telegraphTimer > 0) {
        const prog = 1 - b.telegraphTimer / b.telegraphDuration;
        ctx.save();
        ctx.fillStyle = `rgba(239, 68, 68, ${0.22 + prog * 0.45})`;
        ctx.fillRect(this.stage.bossArenaMinX, floorY - 6, this.stage.bossArenaMaxX - this.stage.bossArenaMinX, 8);
        ctx.restore();
      }

      if (b.type === 'valtor') {
        this.art.renderBossValtor(ctx, b, this.time, this.images);
      } else if (b.type === 'morgoth') {
        this.art.renderBossMorgoth(ctx, b, this.time, this.images);
      } else if (b.type === 'lunaris') {
        this.art.renderBossLunaris(ctx, b, this.time, this.images);
      } else {
        // v1.3.0 Colossal 3-Phase World Final Boss Renderer (Carmine, Azrakal, Kraken, Hephaisto, Bergar, Astral, Malakor)
        const prefix = this.stage.bossSpritePrefix;
        const phaseKey = prefix ? `${prefix}_p${Math.max(1, Math.min(3, b.phase))}` : null;
        const sprKey = this.stage.bossSpriteKey;
        const img = (phaseKey && this.images[phaseKey])
          || (sprKey && this.images[sprKey])
          || this.images.boss_malakor;
        const sc = b.renderScale || 1;
        const drawW = (b.visW || 304) * sc;
        const drawH = (b.visH || 324) * sc;

        // Live animated energy wings, halos & orbiting weapons behind boss!
        this.vfx.renderBossOrbitWeapons(ctx, b, this.time);

        ctx.save();
        const jitterX = b.hurtTimer > 0 ? Math.sin(this.time * 85) * 5 : 0;
        const hoverY = b.flying ? Math.sin(this.time * 3.2) * 8 : 0;
        ctx.translate(b.x + b.w / 2 + jitterX, b.y + b.h + hoverY);

        // World-Signature Colossal Aura Glow (intensifies P1 -> P2 -> P3!)
        const auraMap = {
          carmine:   'rgba(225, 38, 62, ',
          azrakal:   'rgba(56, 189, 248, ',
          kraken:    'rgba(20, 184, 166, ',
          hephaisto: 'rgba(249, 115, 22, ',
          bergar:    'rgba(125, 211, 252, ',
          astral:    'rgba(182, 88, 255, ',
          malakor:   'rgba(255, 45, 75, '
        };
        const aBase = auraMap[b.type] || auraMap.malakor;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const auraR = Math.max(drawW, drawH) * (0.48 + b.phase * 0.08);
        const ag = ctx.createRadialGradient(0, -drawH * 0.48, 20, 0, -drawH * 0.48, auraR);
        ag.addColorStop(0, `${aBase}${b.phase >= 3 ? '0.68)' : (b.phase >= 2 ? '0.48)' : '0.28)')}`);
        ag.addColorStop(1, `${aBase}0)`);
        ctx.fillStyle = ag;
        ctx.beginPath(); ctx.arc(0, -drawH * 0.48, auraR, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        const breath = 1 + Math.sin(b.animTime) * 0.025;
        ctx.scale((b.facing > 0 ? -1 : 1) * breath, 2 - breath);
        if (b.hurtTimer > 0) ctx.filter = 'brightness(2.6)';
        if (img) ctx.drawImage(img, -drawW * 0.5, -drawH + 10, drawW, drawH);
        ctx.restore();
        if (b.phase >= 3) this.art.renderMalakorPhase3Aura(ctx, b, this.time);
      }

      if (b.stunTimer > 0) {
        ctx.save();
        ctx.fillStyle = '#fde047';
        ctx.strokeStyle = '#120a18';
        ctx.lineWidth = 4;
        ctx.font = '900 18px "Malgun Gothic", sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeText('★ STUNNED! 공격 찬스! ★', b.x + b.w / 2, b.y - 16);
        ctx.fillText('★ STUNNED! 공격 찬스! ★', b.x + b.w / 2, b.y - 16);
        ctx.restore();
      }

      if (b.telegraphTimer > 0) {
        const prog = 1 - b.telegraphTimer / b.telegraphDuration;
        this.vfx.renderTelegraph(
          ctx,
          b.x + b.w / 2 + b.facing * 26, b.y + 48,
          b.x + b.w / 2 + b.facing * 88, b.y + 88,
          prog, true
        );
      }
    }

    _renderBossBreathBeam(ctx) {
      const bm = this.bossBreathBeam;
      if (!bm) return;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createLinearGradient(bm.x, bm.y, bm.x, bm.y + bm.h);
      g.addColorStop(0, 'rgba(220, 38, 38, 0.25)');
      g.addColorStop(0.5, 'rgba(255, 65, 54, 0.92)');
      g.addColorStop(1, 'rgba(220, 38, 38, 0.25)');
      ctx.fillStyle = g;
      ctx.fillRect(bm.x, bm.y, bm.w, bm.h);
      // Crackling white-gold Diablo lightning hose core!
      ctx.strokeStyle = '#fff5cc';
      ctx.lineWidth = 6;
      ctx.beginPath();
      const segs = 14;
      for (let i = 0; i <= segs; i++) {
        const lx = bm.x + (i / segs) * bm.w;
        const ly = bm.y + bm.h / 2 + Math.sin(this.time * 42 + i * 2.1) * 14;
        if (i === 0) ctx.moveTo(lx, ly); else ctx.lineTo(lx, ly);
      }
      ctx.stroke();
      ctx.restore();
    }

    _renderMiniPets(ctx) {
      for (const pet of this.pets) {
        this.art.renderMiniPet(ctx, pet, this.time, this.images);
      }
    }

    _renderPlayer(ctx) {
      const p = this.player;
      const isGiant = this.wonderActive && this.stage.wonderType === 'berserk_giant';
      const isWyvern = this.stageModes && this.stageModes.isWyvernActive();
      const isSwimming = this.stageModes && this.stageModes.isWaterActive();
      const isInverted = this.stageModes && this.stageModes.gravityDir < 0;
      const floorY = this._findFloorYBelow(p.x + p.w / 2, p.y + p.h);

      if (!isWyvern && !isSwimming && !isInverted) {
        this.vfx.renderContactShadow(ctx, p.x + p.w / 2, p.y + p.h, floorY, p.w * (isGiant ? 1.8 : 1.25));
      }
      if (isWyvern) {
        this.stageModes.renderWyvernMount(ctx, p, this.time, this.images);
      }
      this.vfx.renderHeroBehind(ctx, p, this.images, this.rpg.swordTier, this.rpg.armorTier, isGiant, this.time);

      ctx.save();
      if (p.invuln > 0 && Math.floor(this.time * 18) % 2 === 0) ctx.globalAlpha = 0.55;

      const cx = p.x + p.w / 2;
      const by = p.y + p.h;
      if (isInverted) {
        ctx.translate(cx, p.y);
        ctx.scale(1, -1);
      } else {
        ctx.translate(cx, by);
        if (isSwimming) ctx.rotate((p.facing || 1) * (Math.sin(this.time * 4.5) * 0.08 + (Math.abs(p.vx) > 50 ? 0.24 : 0)));
      }

      if (isGiant || this.frenzyTimer > 0 || p.parryBuffTimer > 0 || this.dawnBladeTimer > 0) {
        const rad = isGiant ? 92 : 62;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(0, -45, 10, 0, -45, rad);
        const auraCol = isGiant ? 'rgba(210, 95, 255, 0.65)'
          : (this.dawnBladeTimer > 0 ? 'rgba(255, 240, 140, 0.68)'
            : (p.parryBuffTimer > 0 ? 'rgba(255, 214, 72, 0.58)' : 'rgba(90, 240, 255, 0.52)'));
        g.addColorStop(0, auraCol);
        g.addColorStop(1, 'rgba(150, 40, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, -45, rad, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // Silver Star Shard 1-hit protective ring
      if (p.silverShield) {
        ctx.save();
        ctx.strokeStyle = 'rgba(126, 242, 255, 0.78)';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(0, -38, 42 + Math.sin(this.time * 6) * 2.5, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }

      let key = 'nopang_idle';
      if (p.slashTimer > 0) key = 'nopang_slash';
      else if (!p.onGround) key = 'nopang_jump';
      else if (Math.abs(p.vx) > 25) key = (Math.floor(p.animTime) % 2 === 0) ? 'nopang_run1' : 'nopang_run2';

      const img = this.images[key];
      const giantScale = isGiant ? 1.55 : 1.0;
      const crouchScaleX = p.isCrouching ? 1.16 : 1.0;
      const crouchScaleY = p.isCrouching ? 0.64 : 1.0;
      const runBob = (p.onGround && !p.isCrouching && Math.abs(p.vx) > 25) ? Math.abs(Math.sin(p.animTime * 1.4)) * 5 : 0;
      const spinFlip = ((p.comboStep === 3 || p.activeSkill === 'ascension') && p.slashTimer > 0) ? (Math.floor(this.time * 28) % 2 === 0 ? 1 : -1) : 1;
      ctx.scale(p.facing * spinFlip * p.scaleX * crouchScaleX * giantScale, p.scaleY * crouchScaleY * giantScale);

      if (img) ctx.drawImage(img, -58, -104 - runBob, 116, 108);
      ctx.restore();

      this.vfx.renderHeroFrontOverlays(
        ctx, p, this.rpg.swordTier, this.rpg.shieldTier,
        p.isGuarding, p.justGuardTimer > 0, p.guardExpand, this.time
      );
    }

    _renderProjectiles(ctx) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const pr of this.projectiles) {
        if (pr.isPet) {
          // MAJ-03 Cool-Tone Translucent Pet Projectiles (alpha 0.70, r <= 8px)
          const cx = pr.x + pr.w / 2, cy = pr.y + pr.h / 2;
          ctx.save();
          ctx.globalAlpha = 0.70;
          ctx.fillStyle = pr.kind === 'pet_starbolt' ? '#d8b4fe' : '#bae6fd';
          ctx.beginPath(); ctx.arc(cx, cy, 7.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(cx, cy, 3.2, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        } else if (pr.kind === 'sword_wave') {
          const pal = this.vfx.getTierPalette(pr.tier || this.rpg.swordTier, false);
          const dir = pr.vx >= 0 ? 1 : -1;
          const cx = pr.x + pr.w / 2, cy = pr.y + pr.h / 2;
          ctx.strokeStyle = pal.glow; ctx.lineWidth = 14;
          ctx.beginPath();
          ctx.arc(cx, cy, 28, dir > 0 ? -1.15 : Math.PI - 1.15, dir > 0 ? 1.15 : Math.PI + 1.15);
          ctx.stroke();
          ctx.strokeStyle = pal.mid; ctx.lineWidth = 7; ctx.stroke();
          ctx.strokeStyle = pal.core; ctx.lineWidth = 3; ctx.stroke();
        } else if (pr.kind === 'fireball') {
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
          g.addColorStop(0, '#fff9db'); g.addColorStop(0.42, '#ff8c1a');
          g.addColorStop(0.75, '#c41212'); g.addColorStop(1, 'rgba(196,18,18,0)');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(cx, cy, 22, 0, Math.PI * 2); ctx.fill();
        } else if (pr.kind === 'ink_orb') {
          const cx = pr.x + pr.w / 2, cy = pr.y + pr.h / 2;
          ctx.save();
          ctx.globalCompositeOperation = 'source-over';
          ctx.fillStyle = '#1e1033';
          ctx.strokeStyle = '#5eead4';
          ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.arc(cx, cy, 11 + Math.sin(this.time * 18) * 1.5, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#d946ef';
          ctx.beginPath(); ctx.arc(cx - 3, cy - 3, 4.2, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        } else if (pr.kind === 'blood_curse') {
          const cx = pr.x + pr.w / 2, cy = pr.y + pr.h / 2;
          const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 16);
          g.addColorStop(0, '#ffe4e6'); g.addColorStop(0.45, '#e11d48'); g.addColorStop(1, 'rgba(136,19,55,0)');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(cx, cy, 16, 0, Math.PI * 2); ctx.fill();
        } else if (pr.kind === 'void_wave') {
          const dir = pr.vx >= 0 ? 1 : -1;
          const cx = pr.x + pr.w / 2, cy = pr.y + pr.h / 2;
          ctx.strokeStyle = 'rgba(168, 85, 247, 0.78)'; ctx.lineWidth = 12;
          ctx.beginPath();
          ctx.arc(cx, cy, 22, dir > 0 ? -1.1 : Math.PI - 1.1, dir > 0 ? 1.1 : Math.PI + 1.1);
          ctx.stroke();
          ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 5; ctx.stroke();
          ctx.strokeStyle = '#fdf4ff'; ctx.lineWidth = 2.5; ctx.stroke();
        } else {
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
