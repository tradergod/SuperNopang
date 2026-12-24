// Super Nopang: Eclipse Wonderland — 6 Worlds · 36 Playable Stages Expansion Data & Save Manager (v0.7.0)
// Extends window.NOPANG_DATA.STAGES from 4 -> 36 stages:
//   World 1 (악마성): 1-1..1-4 (existing canon preserved 100%) + 1-5, 1-6 (Carmine)
//   World 2 (공중 용의 창공): 2-1..2-6 (incl. 2-4 Storm Dragon Back Flight & 2-6 Azrakal, Pet Zephyr)
//   World 3 (심연의 혈해): 3-1..3-6 (incl. 3-4 Kraken Chase & 3-6 Kraken Khalid, Pet Coral)
//   World 4 (태엽 지옥의 대장간): 4-1..4-6 (incl. 4-4 Soulstone Rail & 4-6 Hephaisto, Pet Spark)
//   World 5 (서리빛 망자의 설원): 5-1..5-6 (incl. 5-4 Frozen March & 5-6 Bergar & Skarnil, Pet Glaci)
//   World 6 (공허의 성좌 성채): 6-1..6-6 (incl. 6-5 Eclipse Boss Rush & 6-6 Astral Eclipse Finale)
// Also provides persistent 3-star progress, >=80% star unlock logic, and Easy-First Star Navigator.

(function () {
  'use strict';
  const DATA = window.NOPANG_DATA;
  const TS = DATA.TILE_SIZE;
  const SAVE_KEY = 'super_nopang_worlds_v070';

  const WORLD_DEFS = [
    {
      id: 1, key: 'world1', code: 'W1', name: '악마성', fullName: 'World 1 · 악마성 (Castle of the Blood Eclipse)',
      theme: 'cathedral', bgKey: 'bg_stage1', cineKey: 'cine_stage1', bgm: 'stage1',
      nx: 288, ny: 245, petReward: 'belli',
      desc: '개기일식이 내린 악마성. 세라피나 공주 구출 후, 공주의 「혈월 성흔」을 설계한 흑막 카르미네를 추적한다.'
    },
    {
      id: 2, key: 'world2', code: 'W2', name: '용의 창공', fullName: 'World 2 · 공중 용의 창공 (Skyrealm of the Storm Wyrm)',
      theme: 'storm_sky', bgKey: 'bg_world2_sky', cineKey: 'bg_world2_sky', bgm: 'world2_sky',
      nx: 585, ny: 185, petReward: 'zephyr',
      desc: '폭풍 운해 위를 나는 고대 폭풍용의 등 위에서 싸우는 공중 액션 월드. 상승 기류·가드 풍압 저항·피뢰침 패링!'
    },
    {
      id: 3, key: 'world3', code: 'W3', name: '심연의 혈해', fullName: 'World 3 · 심연의 혈해 (Abyssal Blood Sea)',
      theme: 'blood_sea', bgKey: 'bg_world3_abyss', cineKey: 'bg_world3_abyss', bgm: 'world3_sea',
      nx: 270, ny: 535, petReward: 'coral',
      desc: '수몰된 고딕 대성당과 거대 크라켄의 심해. 지상급 콤보 속도·성광 숨결·먹물 회오리 흩날리기!'
    },
    {
      id: 4, key: 'world4', code: 'W4', name: '태엽 대장간', fullName: 'World 4 · 태엽 지옥의 대장간 (Clockwork Hellforge)',
      theme: 'hellforge', bgKey: 'bg_world4_forge', cineKey: 'bg_world4_forge', bgm: 'world4_forge',
      nx: 660, ny: 505, petReward: 'spark',
      desc: '용암과 거대 톱니·쇠사슬이 맞물린 디아블로풍 지옥 대장간. 사슬 그라인딩과 모루 충격파 패리!'
    },
    {
      id: 5, key: 'world5', code: 'W5', name: '서리 설원', fullName: 'World 5 · 서리빛 망자의 설원 (Frostbitten Necropolis)',
      theme: 'frost_necropolis', bgKey: 'bg_world5_frost', cineKey: 'bg_world5_frost', bgm: 'world5_frost',
      nx: 975, ny: 475, petReward: 'glaci',
      desc: '눈보라와 빙하 대성당. 공격/가드 0.05초 즉시 브레이크 & 원탭 「저스트 해빙 패리」!'
    },
    {
      id: 6, key: 'world6', code: 'W6', name: '공허의 성좌', fullName: 'World 6 · 공허의 성좌 성채 (Astral Void Citadel)',
      theme: 'astral_void', bgKey: 'bg_world6_void', cineKey: 'bg_world6_void', bgm: 'world6_void',
      nx: 970, ny: 215, petReward: null,
      desc: '부서진 우주 위 반전된 흑요석 성채. 직관적 중력 반전 + 7인방 미니펫 & 세라피나 공주 최종 합동 결전!'
    }
  ];

  // Deterministic PRNG for handcrafted-feeling layouts per stage
  function makeRng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // === 7-MODE STAGE BUILDERS (Super Mario Wonder x Diablo II Variety Engine v1.0.0) ===
  function baseStageMeta(spec, W, H, grid, extra) {
    return Object.assign({
      id: spec.globalId,
      worldId: spec.worldId,
      stageNum: spec.stageNum,
      code: `${spec.worldId}-${spec.stageNum}`,
      name: spec.name,
      subtitle: spec.subtitle || `${spec.worldId}-${spec.stageNum}`,
      stageMode: spec.stageMode || 'classic_action',
      scrollMode: 'horizontal',
      theme: spec.theme,
      bgKey: spec.bgKey,
      bgm: spec.bgm,
      mechanic: spec.mechanic || 'standard',
      mechanicHint: spec.mechanicHint || '',
      enemyHpScale: 1 + (spec.worldId - 1) * 0.24,
      timeLimit: spec.isFinalBoss ? 340 : 280,
      width: W,
      height: H,
      grid,
      movingPlatforms: [],
      shooterRings: [],
      gravityGates: [],
      risingHazard: false,
      shopMaxTier: { sword: 3, shield: 3, armor: 3, boots: 3 },
      wonderType: spec.wonderType || 'eclipse_ascension',
      wonderTitle: spec.wonderTitle,
      wonderDesc: spec.wonderDesc,
      introQuote: spec.introQuote,
      clearQuote: spec.clearQuote,
      doors: [],
      shrines: [],
      chests: [],
      coins: [],
      enemies: [],
      hasBoss: !!spec.bossName,
      bossType: spec.bossType || 'malakor',
      bossSpriteKey: spec.bossSpriteKey || null,
      bossSpritePrefix: spec.bossSpritePrefix || null,
      bossName: spec.bossName || '',
      bossMaxHp: spec.bossMaxHp || (120 + spec.worldId * 24 + (spec.isFinalBoss ? 48 : 0)),
      bossPhases: spec.bossPhases || (spec.isFinalBoss ? 3 : 2),
      bossBgm: spec.isFinalBoss ? 'boss_final' : 'boss_mid',
      bossRewardGold: spec.isFinalBoss ? (350 + spec.worldId * 60) : 180,
      bossRewardScore: spec.isFinalBoss ? (5000 + spec.worldId * 1000) : 2500,
      rewardPet: spec.rewardPet || null,
      isFinalWorldBoss: !!spec.isFinalBoss
    }, extra);
  }

  // 1) SKY PLATFORMER — Floorless Abyss + Synchronized Moving / Orbit / Crumble / Blink / Phase Platforms!
  function buildSkyPlatformerStage(spec) {
    const W = spec.hasBoss ? 110 : 98;
    const H = 12;
    const grid = Array.from({ length: H }, () => Array(W).fill(0));
    const r = makeRng(spec.worldId * 2027 + spec.stageNum * 131);
    const coins = [];
    const enemies = [];
    const movingPlatforms = [];

    // Safe starting platform (x = 0..8)
    for (let x = 0; x <= 8; x++) { grid[9][x] = 1; grid[10][x] = 2; grid[11][x] = 2; }
    // Safe goal or boss sanctuary at right end
    const arenaMin = W - (spec.hasBoss ? 22 : 12);
    for (let x = arenaMin; x < W; x++) { grid[10][x] = 1; grid[11][x] = 2; }
    for (let y = 0; y < 10; y++) grid[y][W - 1] = 2;
    if (spec.hasBoss) {
      movingPlatforms.push({ kind: 'horizontal', x: arenaMin + 5, y: 7.2, w: 3, rangeX: 2.2, speed: 1.8, phase: 0 });
      movingPlatforms.push({ kind: 'horizontal', x: arenaMin + 13, y: 6.4, w: 3, rangeX: 2.2, speed: 1.8, phase: 3.1 });
    }

    // Build thrilling floorless jump-skill chain across x = 10 .. arenaMin - 3
    let cx = 10;
    let stepIdx = 0;
    const pool = spec.enemiesPool || ['storm_wyvern', 'blood_bat', 'abyss_jelly'];
    while (cx < arenaMin - 4) {
      const py = 6.2 + Math.sin(stepIdx * 0.9) * 1.9;
      let kind = 'horizontal';
      if (spec.worldId === 4 && stepIdx % 3 === 1) kind = 'orbit';
      else if (spec.worldId === 5 && stepIdx % 2 === 1) kind = 'blink';
      else if (spec.worldId === 6 && stepIdx % 2 === 1) kind = 'phase';
      else if (stepIdx % 4 === 2) kind = 'vertical';
      else if (stepIdx % 4 === 3) kind = 'crumble';

      if (kind === 'orbit') {
        movingPlatforms.push({ kind: 'orbit', x: cx + 2, y: 6.4, w: 3, radius: 1.8, speed: 1.5, phase: stepIdx * 1.3 });
        movingPlatforms.push({ kind: 'orbit', x: cx + 2, y: 6.4, w: 3, radius: 1.8, speed: 1.5, phase: stepIdx * 1.3 + Math.PI });
        coins.push([Math.round(cx + 2), 4], [Math.round(cx + 3), 4]);
        cx += 8;
      } else if (kind === 'blink') {
        movingPlatforms.push({ kind: 'blink', x: cx, y: py, w: 3.2, speed: 0.72, phase: (stepIdx % 2) * 0.95 });
        coins.push([Math.round(cx + 1), Math.max(2, Math.round(py - 1))]);
        cx += 6;
      } else if (kind === 'phase') {
        movingPlatforms.push({ kind: 'phase', x: cx, y: py, w: 3.4, phaseGroup: stepIdx % 2 });
        coins.push([Math.round(cx + 1), Math.max(2, Math.round(py - 1))]);
        cx += 6;
      } else if (kind === 'vertical') {
        movingPlatforms.push({ kind: 'vertical', x: cx, y: 6.8, w: 3.2, rangeY: 1.9, speed: 1.7, phase: stepIdx * 0.9 });
        coins.push([Math.round(cx + 1), 4]);
        cx += 6;
      } else if (kind === 'crumble') {
        movingPlatforms.push({ kind: 'crumble', x: cx, y: py, w: 3.0 });
        coins.push([Math.round(cx + 1), Math.max(2, Math.round(py - 1))]);
        cx += 5;
      } else {
        movingPlatforms.push({ kind: 'horizontal', x: cx + 1, y: py, w: 3.2, rangeX: 1.5, speed: 1.5 + (stepIdx % 3) * 0.25, phase: stepIdx * 1.1 });
        coins.push([Math.round(cx + 2), Math.max(2, Math.round(py - 1))]);
        cx += 7;
      }

      // Add periodic safe rest island with bounce bell / updraft & aerial enemy to pogo!
      if (stepIdx % 3 === 1 && cx < arenaMin - 6) {
        const restY = 8;
        for (let rx = cx - 1; rx <= cx + 1; rx++) grid[restY][rx] = 6;
        if (spec.worldId === 2 || spec.worldId === 6) grid[restY - 1][cx] = 9;
        else grid[restY - 1][cx] = 10;
        const et = pool[Math.floor(r() * pool.length)];
        enemies.push({ type: et, x: cx + 2, y: 4 });
        cx += 4;
      }
      stepIdx++;
    }

    const shardX = Math.floor(W * 0.52);
    const wsX = Math.floor(W * 0.70);
    const wfX = Math.floor(W * 0.42);
    return baseStageMeta(spec, W, H, grid, {
      stageMode: 'sky_platformer',
      movingPlatforms,
      coins,
      enemies,
      spawn: { x: 2.5 * TS, y: 7 * TS },
      doors: [{ x: 6 * TS, y: 9 * TS, type: 'blacksmith', label: '출발 전 대장간' }],
      shrines: [{ x: (arenaMin + 2) * TS, y: 10 * TS, type: 'heal', label: '세라피나 치유 제단' }],
      starShard: { id: `star_shard_${spec.worldId}_${spec.stageNum}`, x: shardX * TS, y: 3.8 * TS, whisper: '세라피나: "발판 리듬에 맞춰 멋지게 도약했어!"' },
      wonderFlower: { x: wfX * TS, y: 4.5 * TS },
      wonderSeed: { x: wsX * TS, y: 3.5 * TS },
      bossTriggerX: (arenaMin + 1) * TS,
      bossArenaMinX: arenaMin * TS,
      bossArenaMaxX: (W - 1) * TS,
      bossSpawn: { x: (arenaMin + 13) * TS, y: 10 * TS },
      goalX: (W - 3) * TS
    });
  }

  // 2) WYVERN SHOOTER — Mounted Obsidian Wyvern Horizontal Auto-Scroll Shoot-'Em-Up!
  function buildWyvernShooterStage(spec) {
    const W = spec.hasBoss ? 116 : 108;
    const H = 12;
    const grid = Array.from({ length: H }, () => Array(W).fill(0));
    const r = makeRng(spec.worldId * 3037 + spec.stageNum * 173);
    const coins = [];
    const enemies = [];
    const shooterRings = [];
    const arenaMin = W - (spec.hasBoss ? 22 : 10);
    const pool = spec.enemiesPool || ['storm_wyvern', 'sky_lancer', 'thunder_turret'];

    // Sky rings in sweeping sine wave + enemy aerial waves!
    for (let x = 16; x < arenaMin - 4; x += 9) {
      const ry = 4.8 + Math.sin(x * 0.14) * 2.5;
      shooterRings.push({ x, y: ry });
      coins.push([x, Math.round(ry)], [x + 2, Math.round(ry)]);
      // Spawn formation of 2 aerial enemies per wave
      const t1 = pool[Math.floor(r() * pool.length)];
      const t2 = pool[Math.floor(r() * pool.length)];
      enemies.push({ type: t1, x: x + 4, y: Math.max(2, Math.min(8, Math.round(ry - 1.6))) });
      enemies.push({ type: t2, x: x + 6, y: Math.max(2, Math.min(9, Math.round(ry + 1.8))) });
    }

    return baseStageMeta(spec, W, H, grid, {
      stageMode: 'wyvern_shooter',
      shooterSpeed: spec.isFinalBoss ? 190 : 205,
      shooterRings,
      coins,
      enemies,
      spawn: { x: 3 * TS, y: 5 * TS },
      starShard: { id: `star_shard_${spec.worldId}_${spec.stageNum}`, x: Math.floor(W * 0.54) * TS, y: 4 * TS, whisper: '세라피나: "하늘을 가르는 흑요석 와이번의 날갯짓이야!"' },
      wonderFlower: { x: Math.floor(W * 0.42) * TS, y: 5.5 * TS },
      wonderSeed: { x: Math.floor(W * 0.72) * TS, y: 5 * TS },
      bossTriggerX: (arenaMin + 1) * TS,
      bossArenaMinX: arenaMin * TS,
      bossArenaMaxX: (W - 1) * TS,
      bossSpawn: { x: (arenaMin + 14) * TS, y: 6 * TS },
      bossArenaFloorY: 9.5 * TS,
      goalX: (W - 4) * TS
    });
  }

  // 3) ABYSS DESCENT — Downward Vertical Shaft Plunge + Attack-Slowfall Hover Mechanic!
  function buildAbyssDescentStage(spec) {
    const W = 22;
    const H = spec.hasBoss ? 52 : 46;
    const grid = Array.from({ length: H }, () => Array(W).fill(0));
    const r = makeRng(spec.worldId * 4051 + spec.stageNum * 199);
    const coins = [];
    const enemies = [];
    const movingPlatforms = [];

    // Left/Right solid abyss walls & Bottom Sanctuary floor
    for (let y = 0; y < H; y++) { grid[y][0] = 2; grid[y][W - 1] = 2; }
    for (let x = 0; x < W; x++) { grid[H - 2][x] = 1; grid[H - 1][x] = 2; }
    // Top starting rim with wide central drop opening (x = 7..14 open!)
    for (let x = 1; x <= 6; x++) grid[4][x] = 1;
    for (let x = 15; x <= W - 2; x++) grid[4][x] = 1;

    const pool = spec.enemiesPool || ['abyss_jelly', 'blood_bat', 'coral_spitter'];
    // Staggered descent shelves, side spike hazards, bounce pads & mid-air enemies to slash-slowfall!
    for (let y = 9; y < H - 8; y += 5) {
      const leftSide = ((y / 5) | 0) % 2 === 0;
      const sx = leftSide ? 2 : 11;
      const len = 7;
      for (let x = sx; x < sx + len; x++) grid[y][x] = 6;
      // Put hazard spikes on the outer edge so player steers & uses attack-slowfall cleanly through the gap!
      if (y > 12) grid[y - 1][leftSide ? sx + 1 : sx + len - 2] = 7;
      // Floating moving shelf in the open shaft every other tier
      if (y % 10 === 4) {
        movingPlatforms.push({ kind: 'horizontal', x: 9, y: y + 2, w: 3.5, rangeX: 3.2, speed: 1.6, phase: y });
      }
      // Coins in vertical line down the safe drop corridor
      const safeX = leftSide ? 14 : 6;
      coins.push([safeX, y - 1], [safeX, y], [safeX, y + 1]);
      // Mid-air enemy hovering in shaft (slash to slow-fall and cleave!)
      const et = pool[Math.floor(r() * pool.length)];
      enemies.push({ type: et, x: leftSide ? 13 : 7, y: y - 1 });
    }

    const bossFloorRow = H - 2;
    return baseStageMeta(spec, W, H, grid, {
      stageMode: 'abyss_descent',
      scrollMode: 'descent',
      movingPlatforms,
      coins,
      enemies,
      spawn: { x: 3.5 * TS, y: 2 * TS },
      shrines: [{ x: 4 * TS, y: (bossFloorRow) * TS, type: 'heal', label: '심연 치유 제단' }],
      starShard: { id: `star_shard_${spec.worldId}_${spec.stageNum}`, x: 10 * TS, y: Math.floor(H * 0.48) * TS, whisper: '세라피나: "공격으로 낙하 속도를 늦추며 별 조각을 붙잡아!"' },
      wonderFlower: { x: 11 * TS, y: Math.floor(H * 0.36) * TS },
      wonderSeed: { x: 10 * TS, y: Math.floor(H * 0.68) * TS },
      bossTriggerY: (H - 9) * TS,
      bossArenaMinX: 1 * TS,
      bossArenaMaxX: (W - 1) * TS,
      bossArenaFloorY: bossFloorRow * TS,
      bossSpawn: { x: 15 * TS, y: bossFloorRow * TS },
      goalX: 11 * TS,
      goalY: bossFloorRow * TS
    });
  }

  // 4) VERTICAL SPIRE — Upward Vertical Climb with Rising Hazard Tide!
  function buildVerticalSpireStage(spec) {
    const W = 22;
    const H = 40;
    const grid = Array.from({ length: H }, () => Array(W).fill(0));
    const r = makeRng(spec.worldId * 5059 + spec.stageNum * 211);
    const coins = [];
    const enemies = [];
    const movingPlatforms = [];

    for (let y = 0; y < H; y++) { grid[y][0] = 2; grid[y][W - 1] = 2; }
    for (let x = 0; x < W; x++) { grid[H - 2][x] = 1; grid[H - 1][x] = 2; }
    // Summit sanctuary floor (row 7)
    for (let x = 1; x < W - 1; x++) grid[7][x] = 6;
    grid[7][10] = 0; grid[7][11] = 0; // Climb-through summit opening!

    const pool = spec.enemiesPool || ['thunder_turret', 'clockwork_saw', 'ice_bomber'];
    for (let y = H - 5; y >= 10; y -= 3) {
      const idx = H - y;
      const sx = (idx % 2 === 0) ? 3 : 11;
      for (let x = sx; x < sx + 7; x++) grid[y][x] = 6;
      if (idx % 4 === 0) grid[y - 1][sx + 3] = 10; // Bounce pad!
      if (idx % 6 === 3) {
        movingPlatforms.push({ kind: 'horizontal', x: 8, y: y - 1, w: 3.4, rangeX: 3.4, speed: 1.7, phase: y });
      }
      coins.push([sx + 2, y - 1], [sx + 4, y - 1]);
      if (y < H - 8 && y > 11 && idx % 2 === 0) {
        const et = pool[Math.floor(r() * pool.length)];
        enemies.push({ type: et, x: sx + 3, y: y - 2 });
      }
    }

    return baseStageMeta(spec, W, H, grid, {
      stageMode: 'vertical_spire',
      scrollMode: 'vertical',
      risingHazard: true,
      risingHazardSpeed: 40 + spec.worldId * 4,
      movingPlatforms,
      coins,
      enemies,
      spawn: { x: 4 * TS, y: (H - 4) * TS },
      starShard: { id: `star_shard_${spec.worldId}_${spec.stageNum}`, x: 10 * TS, y: 18 * TS, whisper: '세라피나: "아래 위험을 뿌리치고 정상까지 올라가!"' },
      wonderFlower: { x: 11 * TS, y: 24 * TS },
      wonderSeed: { x: 10 * TS, y: 13 * TS },
      bossTriggerY: 8 * TS,
      bossArenaMinX: 1 * TS,
      bossArenaMaxX: (W - 1) * TS,
      bossArenaFloorY: 7 * TS,
      bossSpawn: { x: 15 * TS, y: 7 * TS },
      goalX: 11 * TS,
      goalY: 7 * TS
    });
  }

  // 5) AUTOSCROLL CHASE — High-Speed Horizontal Sprint vs Giant Left Pursuer Wall!
  function buildAutoscrollChaseStage(spec) {
    const W = spec.hasBoss ? 120 : 108;
    const H = 12;
    const grid = Array.from({ length: H }, () => Array(W).fill(0));
    const r = makeRng(spec.worldId * 6067 + spec.stageNum * 223);
    const coins = [];
    const enemies = [];
    const movingPlatforms = [];
    const arenaMin = W - (spec.hasBoss ? 22 : 10);

    for (let x = 0; x < W; x++) { grid[10][x] = 1; grid[11][x] = 2; }
    for (let y = 0; y < 10; y++) grid[y][W - 1] = 2;

    const pool = spec.enemiesPool || ['blood_angler', 'clockwork_saw', 'ice_bomber'];
    for (let x = 14; x < arenaMin - 6; x += 10) {
      // Rhythmic gap with crumble bridge or spring boost pad!
      if (x % 20 === 14) {
        for (let gx = x; gx < x + 3; gx++) { grid[10][gx] = 0; grid[11][gx] = 0; }
        movingPlatforms.push({ kind: 'crumble', x: x, y: 9.2, w: 3 });
        coins.push([x + 1, 7]);
      } else {
        grid[9][x] = 10; // Spring boost over high obstacle
        for (let px = x + 2; px <= x + 5; px++) grid[6][px] = 6;
        coins.push([x + 3, 5], [x + 4, 5]);
      }
      const et = pool[Math.floor(r() * pool.length)];
      enemies.push({ type: et, x: x + 6, y: 8 });
    }

    return baseStageMeta(spec, W, H, grid, {
      stageMode: 'autoscroll_chase',
      chaseSpeed: 162 + spec.worldId * 5,
      movingPlatforms,
      coins,
      enemies,
      spawn: { x: 4 * TS, y: 8 * TS },
      shrines: [{ x: (arenaMin - 2) * TS, y: 10 * TS, type: 'heal', label: '결전 전 치유 제단' }],
      starShard: { id: `star_shard_${spec.worldId}_${spec.stageNum}`, x: Math.floor(W * 0.56) * TS, y: 5 * TS, whisper: '세라피나: "뒤돌아보지 말고 끝까지 질주해!"' },
      wonderFlower: { x: Math.floor(W * 0.40) * TS, y: 8 * TS },
      wonderSeed: { x: Math.floor(W * 0.72) * TS, y: 5 * TS },
      bossTriggerX: (arenaMin + 1) * TS,
      bossArenaMinX: arenaMin * TS,
      bossArenaMaxX: (W - 1) * TS,
      bossSpawn: { x: (arenaMin + 14) * TS, y: 10 * TS },
      goalX: (W - 3) * TS
    });
  }

  // 6) GRAVITY FLIP PUZZLE — Alternating Floor/Ceiling Gravity Gates & Jump-Toggled Phase Blocks (W6!)
  function buildGravityFlipStage(spec) {
    const W = spec.hasBoss ? 114 : 102;
    const H = 12;
    const grid = Array.from({ length: H }, () => Array(W).fill(0));
    const r = makeRng(spec.worldId * 7079 + spec.stageNum * 251);
    const coins = [];
    const enemies = [];
    const movingPlatforms = [];
    const gravityGates = [];
    const arenaMin = W - (spec.hasBoss ? 24 : 12);

    // Solid floor & ceiling strips
    for (let x = 0; x < W; x++) {
      grid[0][x] = 2;
      grid[1][x] = 1;
      grid[10][x] = 1;
      grid[11][x] = 2;
    }
    for (let y = 0; y < 12; y++) grid[y][W - 1] = 2;

    // Alternating floor-hazard / ceiling-hazard gravity flip zones!
    const pool = spec.enemiesPool || ['void_blinker', 'astral_orbiter'];
    for (let seg = 16; seg < arenaMin - 10; seg += 18) {
      // Gate flipping to ceiling (-1)
      gravityGates.push({ x: seg, y: 2, h: 8, targetDir: -1 });
      // Floor spikes underneath so player walks safely on the ceiling!
      for (let sx = seg + 3; sx <= seg + 8; sx++) grid[9][sx] = 7;
      coins.push([seg + 5, 3], [seg + 6, 3]);
      movingPlatforms.push({ kind: 'phase', x: seg + 4, y: 5.5, w: 3.5, phaseGroup: 0 });
      // Gate flipping back to floor (+1)
      gravityGates.push({ x: seg + 10, y: 2, h: 8, targetDir: 1 });
      movingPlatforms.push({ kind: 'phase', x: seg + 12, y: 6.5, w: 3.5, phaseGroup: 1 });
      const et = pool[Math.floor(r() * pool.length)];
      enemies.push({ type: et, x: seg + 13, y: 8 });
    }
    // Guarantee normal gravity before Boss / Goal!
    gravityGates.push({ x: arenaMin - 4, y: 2, h: 8, targetDir: 1 });
    if (spec.hasBoss) {
      for (let x = arenaMin + 4; x <= arenaMin + 6; x++) grid[7][x] = 6;
      for (let x = arenaMin + 14; x <= arenaMin + 16; x++) grid[7][x] = 6;
    }

    return baseStageMeta(spec, W, H, grid, {
      stageMode: 'gravity_flip_puzzle',
      movingPlatforms,
      gravityGates,
      coins,
      enemies,
      spawn: { x: 3 * TS, y: 8 * TS },
      doors: [{ x: 9 * TS, y: 10 * TS, type: 'blacksmith', label: '성좌 대장간' }],
      shrines: [{ x: (arenaMin - 2) * TS, y: 10 * TS, type: 'heal', label: '세라피나 치유 제단' }],
      starShard: { id: `star_shard_${spec.worldId}_${spec.stageNum}`, x: Math.floor(W * 0.50) * TS, y: 3 * TS, whisper: '세라피나: "중력이 뒤집혀도 별빛은 너를 지켜줘!"' },
      wonderFlower: { x: Math.floor(W * 0.38) * TS, y: 8 * TS },
      wonderSeed: { x: Math.floor(W * 0.68) * TS, y: 3.5 * TS },
      bossTriggerX: (arenaMin + 1) * TS,
      bossArenaMinX: arenaMin * TS,
      bossArenaMaxX: (W - 1) * TS,
      bossSpawn: { x: (arenaMin + 14) * TS, y: 10 * TS },
      goalX: (W - 3) * TS
    });
  }

  // 7) ENHANCED CLASSIC ACTION — Gothic Side-Scroller with World-Specific Enemies & Moving Elements
  function buildClassicStage(spec) {
    const W = spec.width || (106 + (spec.worldId - 1) * 4);
    const H = 12;
    const grid = Array.from({ length: H }, () => Array(W).fill(0));
    const r = makeRng(spec.worldId * 1009 + spec.stageNum * 97);
    const movingPlatforms = [];
    const coins = [];
    const enemies = [];

    for (let x = 0; x < W; x++) { grid[10][x] = 1; grid[11][x] = 2; }
    const pitCount = 4;
    const pitSpan = Math.floor((W - 42) / pitCount);
    for (let i = 0; i < pitCount; i++) {
      const px = 16 + i * pitSpan;
      for (let x = px; x < px + 3; x++) { grid[10][x] = 0; grid[11][x] = 0; }
      movingPlatforms.push({ kind: 'horizontal', x: px, y: 8.2, w: 2.6, rangeX: 1.0, speed: 1.5, phase: i });
    }
    for (let seg = 11; seg < W - 28; seg += 12) {
      const py = 7 - (seg % 2);
      for (let x = seg; x < seg + 4; x++) grid[py][x] = 6;
      coins.push([seg + 1, py - 1], [seg + 2, py - 1]);
      if (seg + 5 < W - 28 && grid[10][seg + 5] === 1) grid[9][seg + 5] = (spec.worldId === 3 ? 10 : 9);
    }
    const shopX = Math.floor(W * 0.36);
    const arenaMin = W - 24;
    for (let x = shopX - 2; x <= shopX + 5; x++) { grid[10][x] = 1; grid[11][x] = 2; grid[9][x] = 0; }
    for (let x = arenaMin - 2; x < W; x++) { grid[10][x] = 1; grid[11][x] = 2; grid[9][x] = 0; }
    for (let x = arenaMin + 4; x <= arenaMin + 6; x++) grid[7][x] = 6;
    for (let x = arenaMin + 14; x <= arenaMin + 16; x++) grid[7][x] = 6;
    for (let y = 0; y < 10; y++) grid[y][W - 1] = 2;

    const enemyPool = spec.enemiesPool || ['shield_templar', 'blood_bat', 'skeleton', 'brute'];
    for (let x = 14; x < arenaMin - 4; x += 8) {
      if (Math.abs(x - shopX) < 3 || grid[10][x] === 0) continue;
      const type = enemyPool[Math.floor(r() * enemyPool.length)];
      const aerial = ['gargoyle', 'blood_bat', 'storm_wyvern', 'abyss_jelly', 'frost_wraith', 'ice_bomber', 'astral_orbiter'].includes(type);
      enemies.push({ type, x, y: aerial ? 5 : 9 });
    }

    return baseStageMeta(spec, W, H, grid, {
      stageMode: 'classic_action',
      movingPlatforms,
      coins,
      enemies,
      spawn: { x: 3 * TS, y: 8 * TS },
      doors: [
        { x: shopX * TS, y: 10 * TS, type: 'blacksmith', label: spec.shopLabel || '대장간 성소' },
        { x: (arenaMin - 3) * TS, y: 10 * TS, type: 'tavern', label: '결전 전 휴식처' }
      ],
      shrines: [
        { x: (shopX + 5) * TS, y: 10 * TS, type: 'frenzy', label: '광란의 성소' },
        { x: (arenaMin - 1) * TS, y: 10 * TS, type: 'heal', label: '세라피나 치유 제단' }
      ],
      chests: [
        { x: Math.floor(W * 0.25) * TS, y: 7 * TS, gold: 70 + spec.worldId * 15 },
        { x: Math.floor(W * 0.68) * TS, y: 5 * TS, gold: 90 + spec.worldId * 15 }
      ],
      starShard: { id: `star_shard_${spec.worldId}_${spec.stageNum}`, x: Math.floor(W * 0.62) * TS, y: 4.5 * TS, whisper: '세라피나: "별빛이 네 검에 깃들었어, 노팡!"' },
      wonderFlower: { x: Math.floor(W * 0.54) * TS, y: 8.5 * TS },
      wonderSeed: { x: Math.floor(W * 0.72) * TS, y: 3.8 * TS },
      bossTriggerX: (arenaMin + 1) * TS,
      bossArenaMinX: arenaMin * TS,
      bossArenaMaxX: (W - 1) * TS,
      bossSpawn: { x: (arenaMin + 14) * TS, y: 10 * TS },
      goalX: (W - 3) * TS
    });
  }

  function buildExpansionStage(spec) {
    switch (spec.stageMode) {
      case 'sky_platformer':      return buildSkyPlatformerStage(spec);
      case 'wyvern_shooter':      return buildWyvernShooterStage(spec);
      case 'abyss_descent':       return buildAbyssDescentStage(spec);
      case 'vertical_spire':      return buildVerticalSpireStage(spec);
      case 'autoscroll_chase':    return buildAutoscrollChaseStage(spec);
      case 'gravity_flip_puzzle': return buildGravityFlipStage(spec);
      default:                    return buildClassicStage(spec);
    }
  }

  // Tag existing 4 stages as World 1 (1-1..1-4) cleanly
  DATA.STAGES.forEach((st, idx) => {
    st.worldId = 1;
    st.stageNum = idx + 1;
    st.code = `1-${idx + 1}`;
    st.stageMode = st.theme === 'spire' ? 'vertical_spire' : 'classic_action';
    st.mechanic = st.theme === 'spire' ? 'vertical_spire' : 'standard';
  });

  // 32 Redesigned Expansion Stages — ZERO Adjacent Mode Repeats & 16 World-Specific Enemies!
  const NEW_SPECS = [
    // === WORLD 1 EXPANSION (+2 STAGES -> 6 TOTAL) ===
    {
      globalId: 5, worldId: 1, stageNum: 5, stageMode: 'sky_platformer', name: '핏빛 스테인드글라스 회랑', theme: 'cathedral', bgKey: 'bg_stage1', bgm: 'stage1',
      mechanic: 'stained_glass', mechanicHint: '무바닥 움직이는 발판 & 붕괴석 점프 챌린지!',
      wonderType: 'berserk_giant', wonderTitle: '원더 성화 각성!', wonderDesc: '성검 광폭화로 공중 혈박쥐 편대를 찢어라!',
      introQuote: '세라피나 공주: "노팡, 무너진 회랑 너머로 발판들이 떠다니고 있어! 점프 리듬에 맞춰 건너줘!"',
      clearQuote: '핏빛 유리 회랑의 움직이는 발판을 돌파하고 심문실 입구에 도달했습니다!',
      enemiesPool: ['blood_bat', 'gargoyle', 'cultist'],
      bossType: 'valtor', bossName: '성광 기사 망령 카엘', bossMaxHp: 175, bossPhases: 2
    },
    {
      globalId: 6, worldId: 1, stageNum: 6, stageMode: 'abyss_descent', name: '혈월의 심문실', theme: 'eclipse', bgKey: 'bg_stage3', bgm: 'stage4',
      mechanic: 'stained_glass', mechanicHint: '하단 낙하 중 공격(X)으로 낙하 속도 감속! 바닥 진보스 카르미네 결전!',
      wonderType: 'eclipse_ascension', wonderTitle: '원더 개기일식 폭주!', wonderDesc: '성검 광원으로 어둠을 가르고 대심문관을 격파하라!',
      introQuote: '혈월의 대심문관 카르미네: "심연 끝까지 떨어져 보아라... 네 검으로 추락을 버틸 수 있을까!"',
      clearQuote: '카르미네를 토벌해 공주의 성흔을 완전히 정화했습니다! 2·3세계 차원문이 열립니다!',
      enemiesPool: ['blood_bat', 'shield_templar', 'ghoul', 'cultist'],
      bossType: 'carmine', bossSpritePrefix: 'boss_w1_carmine', bossSpriteKey: 'boss_w1_carmine_p1', bossName: '혈월의 대심문관 카르미네 (CARMINE)', bossMaxHp: 240, bossPhases: 3, isFinalBoss: true
    },

    // === WORLD 2: 공중 용의 창공 (점프 챌린지 · 수직 등반 · 와이번 슈팅 특화!) ===
    {
      globalId: 7, worldId: 2, stageNum: 1, stageMode: 'sky_platformer', name: '천공의 파편 다리', theme: 'storm_sky', bgKey: 'bg_world2_sky', bgm: 'world2_sky',
      mechanic: 'storm_wind', mechanicHint: '무바닥 이동 부유석·붕괴석·상승 기류 순수 점프 클리어!',
      wonderType: 'eclipse_ascension', wonderTitle: '원더 폭풍의 날개!', wonderDesc: '빛의 날개로 3단 도약과 공중 돌파를 펼치세요!',
      introQuote: '노팡: "구름 바다 위로 부유석들이 움직이고 있어! 점프 타이밍을 맞춰 끝까지 건너겠어!"',
      clearQuote: '천공의 파편 다리를 완벽히 점프로 주파해 뇌운의 탑에 도달했습니다!',
      enemiesPool: ['w2_wyrmling', 'w2_harpy', 'w2_gargoyle', 'storm_wyvern', 'thunder_turret']
    },
    {
      globalId: 8, worldId: 2, stageNum: 2, stageMode: 'vertical_spire', name: '뇌운의 피뢰탑', theme: 'storm_sky', bgKey: 'bg_world2_sky', bgm: 'world2_sky',
      mechanic: 'storm_wind', mechanicHint: '아래에서 차오르는 뇌운 폭풍을 피해 수직 등반!',
      wonderType: 'eclipse_ascension', wonderTitle: '원더 번개 사슬!', wonderDesc: '상승 기류와 반사 패리로 피뢰탑 정상까지 치솟아라!',
      introQuote: '노팡: "아래에서 거대한 뇌운이 차오르고 있어! 피뢰탑 꼭대기까지 멈추지 말고 올라가자!"',
      clearQuote: '뇌운의 피뢰탑 정상에 올라 흑요석 와이번에 올라탑니다!',
      enemiesPool: ['w2_wisp', 'w2_zealot', 'w2_gargoyle', 'thunder_turret', 'sky_lancer']
    },
    {
      globalId: 9, worldId: 2, stageNum: 3, stageMode: 'wyvern_shooter', name: '추락하는 성전사 함대', theme: 'storm_sky', bgKey: 'bg_world2_sky', bgm: 'world2_sky',
      mechanic: 'dragon_flight', mechanicHint: '와이번 탑승 우측 슈팅! 대검(X)=연사 · 가드(Shift)=배럴롤 탄막 반사 · 마법(C)=노바!',
      wonderType: 'berserk_giant', wonderTitle: '원더 드래곤 오버드라이브!', wonderDesc: '폭풍 와이번의 용염 연사로 하늘의 적 편대를 섬멸하라!',
      introQuote: '노팡: "와이번에 올라탔다!! 우측으로 날아가며 적 편대와 탄막을 전부 쏴 떨어뜨리겠어!"',
      clearQuote: '성전사 함대 공중 슈팅전을 돌파해 폭풍룡의 척추 비행로에 진입합니다!',
      enemiesPool: ['w2_wyrmling', 'w2_harpy', 'w2_wisp', 'storm_wyvern', 'sky_lancer', 'thunder_turret']
    },
    {
      globalId: 10, worldId: 2, stageNum: 4, stageMode: 'wyvern_shooter', name: '★폭풍룡의 척추 비행★', theme: 'storm_sky', bgKey: 'bg_world2_sky', bgm: 'world2_sky',
      mechanic: 'dragon_flight', mechanicHint: '고속 와이번 슈팅 2탄! 빛의 링 통과 보너스 & 배럴롤 패리 반사!',
      wonderType: 'eclipse_ascension', wonderTitle: '원더 운해 돌파!', wonderDesc: '폭풍 구름 속 고속 편대를 꿰뚫고 천둥 제단으로!',
      introQuote: '노팡: "더 빨라졌다! 가속 링을 통과하며 배럴롤로 적 번개를 되돌려주마!"',
      clearQuote: '폭풍룡의 척추 비행로를 완주해 천둥 제단에 착륙했습니다!',
      enemiesPool: ['w2_wyrmling', 'w2_harpy', 'w2_wisp', 'storm_wyvern', 'sky_lancer', 'thunder_turret']
    },
    {
      globalId: 11, worldId: 2, stageNum: 5, stageMode: 'sky_platformer', name: '용의 둥지: 천둥 제단', theme: 'storm_sky', bgKey: 'bg_world2_sky', bgm: 'world2_sky',
      mechanic: 'storm_wind', mechanicHint: '이동 발판 & 상승 기류 아레나에서 폭풍용 기사단장 격돌!',
      wonderType: 'berserk_giant', wonderTitle: '원더 태풍의 눈!', wonderDesc: '구름 위 이동 발판에서 기사단장을 정면 격파하라!',
      introQuote: '폭풍용 기사단장: "하늘의 성역을 더럽히는 자, 천둥의 창을 받아라!"',
      clearQuote: '기사단장을 정화해 폭풍 정령 미니펫 「제피르」가 합류했습니다!',
      enemiesPool: ['w2_gargoyle', 'w2_zealot', 'w2_harpy', 'sky_lancer', 'storm_wyvern'],
      bossType: 'lunaris', bossName: '폭풍용 기사단장 (STORM KNIGHT)', bossMaxHp: 235, bossPhases: 2, rewardPet: 'zephyr'
    },
    {
      globalId: 12, worldId: 2, stageNum: 6, stageMode: 'wyvern_shooter', name: '천둥날개 고룡 아즈라칼', theme: 'storm_sky', bgKey: 'bg_world2_sky', bgm: 'world2_sky',
      mechanic: 'dragon_flight', mechanicHint: '와이번 탑승 공중 슈팅 진보스전! 연사·배럴롤 탄막 반사로 고룡 격파!',
      wonderType: 'eclipse_ascension', wonderTitle: '원더 천공 개기일식!', wonderDesc: '와이번과 함께 하늘 끝에서 아즈라칼과 최후의 공중 결전!',
      introQuote: '천둥날개 고룡 아즈라칼: "크오오오!! 와이번 따위를 타고 내 창공에 도전하느냐!"',
      clearQuote: '고룡 아즈라칼을 해방하고 「폭풍의 심장」을 되찾았습니다!',
      enemiesPool: ['w2_wyrmling', 'w2_harpy', 'storm_wyvern', 'sky_lancer'],
      bossType: 'azrakal', bossSpritePrefix: 'boss_w2_azrakal', bossSpriteKey: 'boss_w2_azrakal_p1', bossName: '천둥날개 고룡 아즈라칼 (AZRAKAL)', bossMaxHp: 310, bossPhases: 3, isFinalBoss: true
    },

    // === WORLD 3: 심연의 혈해 (하단 낙하 공격감속 · 해파리 점프 · 크라켄 추격!) ===
    {
      globalId: 13, worldId: 3, stageNum: 1, stageMode: 'abyss_descent', name: '침몰한 성전사 부두', theme: 'blood_sea', bgKey: 'bg_world3_abyss', bgm: 'world3_sea',
      mechanic: 'underwater', mechanicHint: '수직 하단 낙하! 공격(X) 시 낙하 속도 감속으로 가시벽·기뢰 정밀 회피!',
      wonderType: 'eclipse_ascension', wonderTitle: '원더 혈조 하강!', wonderDesc: '공격 체공 감속으로 심해 산호 협곡을 우아하게 돌파하세요!',
      introQuote: '세라피나 공주: "바다 밑으로 떨어질 때 검을 휘두르면 잠시 천천히 내려갈 수 있어, 노팡!"',
      clearQuote: '심연 수직 낙하를 돌파해 발광 해파리 수몰 회랑에 도착했습니다!',
      enemiesPool: ['w3_puffer', 'w3_siren', 'w3_eel', 'abyss_jelly', 'coral_spitter']
    },
    {
      globalId: 14, worldId: 3, stageNum: 2, stageMode: 'classic_action', name: '발광 해파리 수몰 회랑', theme: 'blood_sea', bgKey: 'bg_world3_abyss', bgm: 'world3_sea',
      mechanic: 'underwater', mechanicHint: '전격이 꺼진 발광 해파리를 밟으면 슈퍼 스프링 도약!',
      wonderType: 'eclipse_ascension', wonderTitle: '원더 심해 교향곡!', wonderDesc: '발광 해파리와 심해 아귀를 뚫고 수몰 회랑을 탐색하세요!',
      introQuote: '노팡: "발광 해파리를 밟고 높게 뛰어오를 수 있어! 심해 아귀의 급돌진만 조심하자!"',
      clearQuote: '발광 회랑을 돌파해 해류의 협곡에 진입합니다!',
      enemiesPool: ['w3_mariner', 'w3_crab', 'w3_puffer', 'abyss_jelly', 'blood_angler', 'coral_spitter']
    },
    {
      globalId: 15, worldId: 3, stageNum: 3, stageMode: 'sky_platformer', name: '해류의 협곡과 난파선', theme: 'blood_sea', bgKey: 'bg_world3_abyss', bgm: 'world3_sea',
      mechanic: 'underwater', mechanicHint: '무바닥 수중 리프트 & 해파리 바운스 점프 챌린지!',
      wonderType: 'berserk_giant', wonderTitle: '원더 역류 소용돌이!', wonderDesc: '흔들리는 난파선 발판을 타고 해류 협곡을 주파하라!',
      introQuote: '노팡: "바닥이 보이지 않는 심해 해구야! 움직이는 발판과 해파리만 밟고 건너겠어!"',
      clearQuote: '해류 협곡을 넘어 거대 크라켄의 침몰 대성당에 도착했습니다!',
      enemiesPool: ['w3_siren', 'w3_puffer', 'w3_eel', 'abyss_jelly', 'coral_spitter']
    },
    {
      globalId: 16, worldId: 3, stageNum: 4, stageMode: 'autoscroll_chase', name: '★촉수의 침몰 대성당★', theme: 'blood_sea', bgKey: 'bg_world3_abyss', bgm: 'world3_sea',
      mechanic: 'kraken_ink', mechanicHint: '좌측 거대 크라켄 촉수 벽 자동스크롤 추격전! 멈추지 말고 질주하라!',
      wonderType: 'berserk_giant', wonderTitle: '원더 먹물 카운터!', wonderDesc: '뒤쫓는 촉수 벽을 따돌리며 대성당 끝까지 고속 돌파!',
      introQuote: '노팡: "뒤에서 거대한 크라켄 촉수 벽이 밀려온다!! 멈추면 삼켜져, 전속력으로 달려!"',
      clearQuote: '크라켄의 촉수 추격을 극적으로 따돌리고 심연 해구 입구에 도달했습니다!',
      enemiesPool: ['w3_mariner', 'w3_crab', 'w3_eel', 'blood_angler', 'coral_spitter']
    },
    {
      globalId: 17, worldId: 3, stageNum: 5, stageMode: 'abyss_descent', name: '심연의 해구: 뼈의 산호초', theme: 'blood_sea', bgKey: 'bg_world3_abyss', bgm: 'world3_sea',
      mechanic: 'underwater', mechanicHint: '심연 해구 수직 강하(공격 체공 감속) → 바닥 심해 기사 레비아 결전!',
      wonderType: 'berserk_giant', wonderTitle: '원더 심해 거인화!', wonderDesc: '해구 최심부에서 레비아를 정화하라!',
      introQuote: '심해 기사 레비아: "바다 밑바닥까지 떨어져 내려온 용기는 인정하지... 수압에 짓눌려라!"',
      clearQuote: '레비아를 정화해 심해 발광 미니펫 「코랄」이 합류했습니다!',
      enemiesPool: ['w3_siren', 'w3_puffer', 'w3_eel', 'abyss_jelly', 'blood_angler'],
      bossType: 'morgoth', bossName: '심해 기사 레비아 (LEVIA)', bossMaxHp: 265, bossPhases: 2, rewardPet: 'coral'
    },
    {
      globalId: 18, worldId: 3, stageNum: 6, stageMode: 'classic_action', name: '심연의 혈해 크라켄 칼리드', theme: 'blood_sea', bgKey: 'bg_world3_abyss', bgm: 'world3_sea',
      mechanic: 'kraken_ink', mechanicHint: '먹물 암전 시 3연타 회오리로 즉시 제거 & 촉수 패리 극딜!',
      wonderType: 'eclipse_ascension', wonderTitle: '원더 심해 급부상!', wonderDesc: '심연의 군주 크라켄 칼리드를 최후의 일격으로 끝장내라!',
      introQuote: '심연의 혈해 크라켄 칼리드: "쿠르르륵... 붉은 바다의 모든 영혼을 삼키리라!!"',
      clearQuote: '거대 크라켄 칼리드를 토벌하고 「심연의 혈진주」를 회수했습니다!',
      enemiesPool: ['w3_mariner', 'w3_crab', 'w3_siren', 'abyss_jelly', 'blood_angler', 'coral_spitter'],
      bossType: 'kraken', bossSpritePrefix: 'boss_w3_kraken', bossSpriteKey: 'boss_w3_kraken_p1', bossName: '심연의 혈해 크라켄 칼리드 (KHALID)', bossMaxHp: 360, bossPhases: 3, isFinalBoss: true
    },

    // === WORLD 4: 태엽 지옥의 대장간 (회전 톱니 궤도 · 용암 등반 · 도가니 낙하 · 고속 레일!) ===
    {
      globalId: 19, worldId: 4, stageNum: 1, stageMode: 'sky_platformer', name: '영혼 쇠사슬 현수교', theme: 'hellforge', bgKey: 'bg_world4_forge', bgm: 'world4_forge',
      mechanic: 'hellforge', mechanicHint: '용암 위 회전 톱니 궤도 발판 & 왕복 쇠사슬 순수 점프 챌린지!',
      wonderType: 'berserk_giant', wonderTitle: '원더 태엽 가속!', wonderDesc: '회전하는 거대 톱니 발판을 밟고 지옥 용광로를 건너라!',
      introQuote: '노팡: "끓어오르는 용암 위로 회전 톱니 발판들이 돌고 있어! 점프로 건너겠어!"',
      clearQuote: '영혼 쇠사슬 현수교를 넘어 톱니바퀴 시계탑에 진입합니다!',
      enemiesPool: ['w4_cinder_imp', 'w4_hellbat', 'w4_automaton', 'clockwork_saw', 'slag_bomber']
    },
    {
      globalId: 20, worldId: 4, stageNum: 2, stageMode: 'vertical_spire', name: '톱니바퀴 시계탑 내부', theme: 'hellforge', bgKey: 'bg_world4_forge', bgm: 'world4_forge',
      mechanic: 'hellforge', mechanicHint: '아래에서 차오르는 용암을 피해 시계탑 꼭대기까지 수직 등반!',
      wonderType: 'eclipse_ascension', wonderTitle: '원더 시간의 톱니!', wonderDesc: '용암이 발끝까지 차오르기 전에 정상 정화관문에 도달하라!',
      introQuote: '노팡: "용광로 수문이 열려 아래에서 용암이 차오른다!! 위로 뛰어올라!"',
      clearQuote: '차오르는 용암을 따돌리고 시계탑 정상에 올라섰습니다!',
      enemiesPool: ['w4_automaton', 'w4_hellbat', 'w4_slag_horror', 'clockwork_saw', 'forge_golem']
    },
    {
      globalId: 21, worldId: 4, stageNum: 3, stageMode: 'abyss_descent', name: '용암 도가니와 단조 해머', theme: 'hellforge', bgKey: 'bg_world4_forge', bgm: 'world4_forge',
      mechanic: 'hellforge', mechanicHint: '용암 도가니 수직 낙하! 공격(X) 감속으로 화염 함정과 폭탄병 돌파!',
      wonderType: 'berserk_giant', wonderTitle: '원더 용광로 폭주!', wonderDesc: '도가니 심층부로 하강하며 용암 폭탄병을 베어내라!',
      introQuote: '노팡: "뜨거운 용암 도가니 아래로 내려가야 해! 검격으로 낙하 속도를 조절하자!"',
      clearQuote: '용암 도가니를 돌파해 영혼석 파쇄 라인에 올라탑니다!',
      enemiesPool: ['w4_cinder_imp', 'w4_hellbat', 'w4_salamander', 'slag_bomber', 'clockwork_saw']
    },
    {
      globalId: 22, worldId: 4, stageNum: 4, stageMode: 'autoscroll_chase', name: '★지옥 영혼석 파쇄 라인★', theme: 'hellforge', bgKey: 'bg_world4_forge', bgm: 'world4_forge',
      mechanic: 'hellforge', mechanicHint: '고속 자동스크롤 레일 질주! 뒤쫓는 지옥 파쇄기를 피해 돌파하라!',
      wonderType: 'berserk_giant', wonderTitle: '원더 메탈릭 트랜스!', wonderDesc: '회전 톱날봇을 패리해 역주행시키며 레일 끝까지 질주!',
      introQuote: '노팡: "거대한 지옥 파쇄기가 레일을 갈아엎으며 쫓아온다!! 전속력으로 돌파하자!"',
      clearQuote: '영혼석 파쇄 라인을 완주해 흑요석 모루 회랑에 도착했습니다!',
      enemiesPool: ['w4_salamander', 'w4_automaton', 'w4_slag_horror', 'clockwork_saw', 'slag_bomber']
    },
    {
      globalId: 23, worldId: 4, stageNum: 5, stageMode: 'classic_action', name: '흑요석 모루의 회랑', theme: 'hellforge', bgKey: 'bg_world4_forge', bgm: 'world4_forge',
      mechanic: 'hellforge', mechanicHint: '대장간 골렘 지면 충격파 점프 회피 & 강철 심판관 격돌!',
      wonderType: 'berserk_giant', wonderTitle: '원더 과열 과부하!', wonderDesc: '달아오른 대장간에서 강철 심판관 불카누스를 정화하라!',
      introQuote: '강철 심판관 불카누스: "미숙한 강철은 용광로에 녹아 사라질 뿐이다!"',
      clearQuote: '불카누스를 정화해 용광로 미니펫 「스파크」가 합류했습니다!',
      enemiesPool: ['w4_cinder_imp', 'w4_automaton', 'w4_salamander', 'w4_slag_horror', 'forge_golem', 'slag_bomber'],
      bossType: 'morgoth', bossName: '강철 심판관 불카누스 (VULCANUS)', bossMaxHp: 300, bossPhases: 2, rewardPet: 'spark'
    },
    {
      globalId: 24, worldId: 4, stageNum: 6, stageMode: 'sky_platformer', name: '지옥 대장장이 헤파이스토', theme: 'hellforge', bgKey: 'bg_world4_forge', bgm: 'world4_forge',
      mechanic: 'hellforge', mechanicHint: '용암 위 움직이는 톱니 발판 돌파 → 헤파이스토 3페이즈 진보스전!',
      wonderType: 'berserk_giant', wonderTitle: '원더 지옥 대장간 붕괴!', wonderDesc: '회전하는 톱니 위에서 헤파이스토와 최후의 일기토!',
      introQuote: '지옥 대장장이 헤파이스토: "오호, 고도가 벼린 검인가? 내 지옥 모루 위에서 산산조각 내주마!!"',
      clearQuote: '헤파이스토를 쓰러뜨리고 「지옥의 모루핵」을 손에 넣었습니다!',
      enemiesPool: ['w4_automaton', 'w4_hellbat', 'w4_slag_horror', 'clockwork_saw', 'forge_golem'],
      bossType: 'hephaisto', bossSpritePrefix: 'boss_w4_hephaisto', bossSpriteKey: 'boss_w4_hephaisto_p1', bossName: '지옥 대장장이 헤파이스토 (HEPHAISTO)', bossMaxHp: 410, bossPhases: 3, isFinalBoss: true
    },

    // === WORLD 5: 서리빛 망자의 설원 (빙하 낙하 · 눈사태 추격 · 오로라 점멸 점프 · 서리룡 슈팅!) ===
    {
      globalId: 25, worldId: 5, stageNum: 1, stageMode: 'classic_action', name: '눈보라의 묘지 언덕', theme: 'frost_necropolis', bgKey: 'bg_world5_frost', bgm: 'world5_frost',
      mechanic: 'frost_ice', mechanicHint: '벽을 통과하는 서리 망령 & 고드름 투척병 돌파 · 저스트 해빙 패리!',
      wonderType: 'eclipse_ascension', wonderTitle: '원더 오로라의 인도!', wonderDesc: '성화의 열기로 서리 망령을 베어내며 설원을 돌파하세요!',
      introQuote: '노팡: "벽을 통과해 다가오는 서리 망령이야! 방심하지 말고 베어내자!"',
      clearQuote: '눈보라 언덕을 넘어 빙하 대성당 지하 크레바스로 내려갑니다!',
      enemiesPool: ['w5_draugr', 'w5_direwolf', 'w5_lich', 'frost_wraith', 'ice_bomber', 'frost_wendigo']
    },
    {
      globalId: 26, worldId: 5, stageNum: 2, stageMode: 'abyss_descent', name: '빙하 대성당의 지하 동굴', theme: 'frost_necropolis', bgKey: 'bg_world5_frost', bgm: 'world5_frost',
      mechanic: 'frost_ice', mechanicHint: '빙하 수직 크레바스 낙하! 공격(X) 체공 감속으로 얼음 가시벽 돌파!',
      wonderType: 'eclipse_ascension', wonderTitle: '원더 빙정 반사!', wonderDesc: '깊은 빙하 동굴을 공격 감속으로 정밀하게 낙하하세요!',
      introQuote: '노팡: "끝없는 빙하 크레바스야! 검격으로 낙하를 제어하며 아래로 내려가자!"',
      clearQuote: '지하 빙하 동굴을 돌파해 얼어붙은 폭포에 도달했습니다!',
      enemiesPool: ['w5_spider', 'w5_lich', 'frost_wraith', 'ice_bomber']
    },
    {
      globalId: 27, worldId: 5, stageNum: 3, stageMode: 'autoscroll_chase', name: '얼어붙은 폭포와 빙하 활강', theme: 'frost_necropolis', bgKey: 'bg_world5_frost', bgm: 'world5_frost',
      mechanic: 'frost_ice', mechanicHint: '뒤쫓는 거대 눈사태 자동스크롤 추격전! 고속 활강 & 점프 돌파!',
      wonderType: 'berserk_giant', wonderTitle: '원더 눈사태 서핑!', wonderDesc: '무너지는 눈사태를 등지고 빙하 끝까지 질주하라!',
      introQuote: '노팡: "거대한 눈사태가 쏟아진다!! 잡히기 전에 빙하 끝까지 달려!"',
      clearQuote: '눈사태를 뚫고 오로라가 빛나는 얼어붙은 호수에 도착했습니다!',
      enemiesPool: ['w5_direwolf', 'w5_beetle', 'w5_draugr', 'ice_bomber', 'frost_wraith', 'frost_wendigo']
    },
    {
      globalId: 28, worldId: 5, stageNum: 4, stageMode: 'sky_platformer', name: '★망자들의 빙결 행군★', theme: 'frost_necropolis', bgKey: 'bg_world5_frost', bgm: 'world5_frost',
      mechanic: 'frost_ice', mechanicHint: '2초 주기 점멸 오로라 얼음 다리! 리듬 점프로 무바닥 호수 주파!',
      wonderType: 'berserk_giant', wonderTitle: '원더 영혼의 모닥불!', wonderDesc: '깜빡이는 오로라 다리 위를 리듬감 있게 건너라!',
      introQuote: '노팡: "오로라 얼음 발판이 주기적으로 사라졌다 나타나고 있어! 박자를 맞춰 뛰어!"',
      clearQuote: '오로라 점멸 다리를 완벽히 돌파해 서리 왕관의 첨탑에 도착했습니다!',
      enemiesPool: ['w5_spider', 'w5_lich', 'w5_beetle', 'frost_wraith', 'ice_bomber']
    },
    {
      globalId: 29, worldId: 5, stageNum: 5, stageMode: 'vertical_spire', name: '서리 왕관의 첨탑', theme: 'frost_necropolis', bgKey: 'bg_world5_frost', bgm: 'world5_frost',
      mechanic: 'frost_ice', mechanicHint: '상승하는 절대영도 안개를 피해 수직 등반 → 서리 기사단장 바엘 결전!',
      wonderType: 'eclipse_ascension', wonderTitle: '원더 절대영도 돌파!', wonderDesc: '얼어붙는 안개보다 빠르게 첨탑 정상에 올라 바엘을 정화하라!',
      introQuote: '서리 기사단장 바엘: "영원한 겨울의 안개가 네 발끝까지 차오르고 있다..."',
      clearQuote: '바엘을 정화해 얼음 불꽃 미니펫 「글라시」가 합류했습니다!',
      enemiesPool: ['w5_draugr', 'w5_spider', 'w5_lich', 'ice_bomber', 'frost_wraith', 'frost_wendigo'],
      bossType: 'valtor', bossName: '서리 기사단장 바엘 (BAEL)', bossMaxHp: 340, bossPhases: 2, rewardPet: 'glaci'
    },
    {
      globalId: 30, worldId: 5, stageNum: 6, stageMode: 'wyvern_shooter', name: '사신군주 베르가르 & 빙골룡 스카르닐', theme: 'frost_necropolis', bgKey: 'bg_world5_frost', bgm: 'world5_frost',
      mechanic: 'frost_ice', mechanicHint: '와이번 탑승 서리룡 공중 추격 슈팅 최종전! 연사·배럴롤 탄막 반사!',
      wonderType: 'eclipse_ascension', wonderTitle: '원더 빙하 천공 결전!', wonderDesc: '폭풍 와이번을 타고 빙골룡 스카르닐을 공중 격추하라!',
      introQuote: '동토의 사신군주 베르가르: "일어나라 스카르닐! 하늘에서 이 작은 기사를 얼려주마!!"',
      clearQuote: '베르가르와 빙골룡 스카르닐을 격추하고 「동토의 서리왕관」을 회수했습니다!',
      enemiesPool: ['w5_lich', 'w5_spider', 'frost_wraith', 'ice_bomber', 'storm_wyvern'],
      bossType: 'bergar', bossSpritePrefix: 'boss_w5_bergar', bossSpriteKey: 'boss_w5_bergar_p1', bossName: '베르가르 & 빙골룡 스카르닐 (BERGAR)', bossMaxHp: 460, bossPhases: 3, isFinalBoss: true
    },

    // === WORLD 6: 공허의 성좌 성채 (중력 반전 · 점프 위상 블록 · 우주 슈팅 · 심연 낙하 피날레!) ===
    {
      globalId: 31, worldId: 6, stageNum: 1, stageMode: 'gravity_flip_puzzle', name: '반전된 흑요석 성문', theme: 'astral_void', bgKey: 'bg_world6_void', bgm: 'world6_void',
      mechanic: 'gravity_void', mechanicHint: '중력 반전 게이트로 바닥↔천장 보행! 점프 시 적/청 위상 발판 전환!',
      wonderType: 'eclipse_ascension', wonderTitle: '원더 성좌 연결!', wonderDesc: '천장과 바닥을 뒤집으며 공허 점멸자를 돌파하라!',
      introQuote: '노팡: "보라색 차원문을 통과하니 천장이 바닥이 되었어! 좌우 방향은 그대로니 돌파할 수 있어!"',
      clearQuote: '반전된 성문을 넘어 차원 균열의 미궁으로 들어섭니다!',
      enemiesPool: ['w6_crawler', 'w6_archer', 'w6_hound', 'void_blinker', 'astral_orbiter', 'void_archon']
    },
    {
      globalId: 32, worldId: 6, stageNum: 2, stageMode: 'sky_platformer', name: '차원 균열의 미궁', theme: 'astral_void', bgKey: 'bg_world6_void', bgm: 'world6_void',
      mechanic: 'gravity_void', mechanicHint: '점프할 때마다 적/청 성좌 발판이 전환되는 On-Off 점프 미궁!',
      wonderType: 'eclipse_ascension', wonderTitle: '원더 차원 중첩!', wonderDesc: '점프 박자에 맞춰 두 차원의 발판을 오가며 미궁을 돌파하라!',
      introQuote: '노팡: "뛸 때마다 붉은 발판과 푸른 발판이 번갈아 실체화돼! 완벽한 점프로 건너겠어!"',
      clearQuote: '차원 미궁을 통과해 망각의 우주 도서관에 도착했습니다!',
      enemiesPool: ['w6_archer', 'w6_priest', 'w6_blade', 'void_blinker', 'astral_orbiter']
    },
    {
      globalId: 33, worldId: 6, stageNum: 3, stageMode: 'wyvern_shooter', name: '망각의 도서관 (우주 슈팅)', theme: 'astral_void', bgKey: 'bg_world6_void', bgm: 'world6_void',
      mechanic: 'gravity_void', mechanicHint: '성좌 와이번 탑승 우주 탄막 슈팅! 배럴롤 패리로 별빛 탄막 반사!',
      wonderType: 'eclipse_ascension', wonderTitle: '원더 무중력 성운!', wonderDesc: '우주 성운을 가르며 성좌 수호자 편대를 격추하라!',
      introQuote: '노팡: "별자리 성운 위를 와이번으로 날아올랐어! 우주 탄막을 전부 뚫고 나가자!"',
      clearQuote: '망각의 도서관을 지나 파멸의 시계성좌 심연으로 뛰어듭니다!',
      enemiesPool: ['w6_archer', 'w6_blade', 'astral_orbiter', 'storm_wyvern', 'void_blinker']
    },
    {
      globalId: 34, worldId: 6, stageNum: 4, stageMode: 'abyss_descent', name: '파멸의 시계성좌 (심연 낙하)', theme: 'astral_void', bgKey: 'bg_world6_void', bgm: 'world6_void',
      mechanic: 'gravity_void', mechanicHint: '차원 심연 수직 낙하! 공격(X) 체공 감속으로 시공간 함정 돌파!',
      wonderType: 'berserk_giant', wonderTitle: '원더 시공간 역행!', wonderDesc: '검격 체공 감속으로 차원 심연 끝까지 정밀 하강하라!',
      introQuote: '노팡: "우주의 시계탑 심연 아래로 떨어지고 있어! 공격 감속으로 빈틈을 노리자!"',
      clearQuote: '시계성좌 심연을 돌파해 4대 수호자의 잔영이 기다리는 회랑에 도달했습니다!',
      enemiesPool: ['w6_crawler', 'w6_priest', 'w6_blade', 'void_blinker', 'astral_orbiter', 'void_archon']
    },
    {
      globalId: 35, worldId: 6, stageNum: 5, stageMode: 'autoscroll_chase', name: '★일식의 회랑: 4대 수호자의 잔영★', theme: 'astral_void', bgKey: 'bg_world6_void', bgm: 'world6_void',
      mechanic: 'gravity_void', mechanicHint: '붕괴하는 성좌 회랑 고속 추격 돌파 → 4대 수호자 잔영 결전!',
      wonderType: 'berserk_giant', wonderTitle: '원더 성검 완전 각성!', wonderDesc: '붕괴하는 공허의 벽을 따돌리고 최후의 왕좌 앞을 뚫어라!',
      introQuote: '세라피나 공주: "회랑이 뒤에서 무너지고 있어! 끝까지 달려 잔영을 정화해 줘!"',
      clearQuote: '모든 잔영을 물리치고 개기일식의 심장, 최후의 왕좌 앞에 섰습니다!',
      enemiesPool: ['w6_crawler', 'w6_hound', 'w6_priest', 'w6_blade', 'void_blinker', 'astral_orbiter', 'void_archon'],
      bossType: 'lunaris', bossName: '4대 수호자의 공허 잔영 (ECHOES)', bossMaxHp: 390, bossPhases: 3
    },
    {
      globalId: 36, worldId: 6, stageNum: 6, stageMode: 'gravity_flip_puzzle', name: '개기일식의 창조주: 아스트랄 에클립스', theme: 'astral_void', bgKey: 'bg_world6_void', bgm: 'world6_void',
      mechanic: 'gravity_void', mechanicHint: '중력 반전 회랑 돌파 + 세라피나 여명 방어막 & 7미니펫 총출동 최종전!',
      wonderType: 'eclipse_ascension', wonderTitle: '원더 여명의 기적 (DAWNBREAK)!', wonderDesc: '모은 모든 별빛과 7인방 미니펫의 힘으로 개기일식을 갈라라!',
      introQuote: '아스트랄 에클립스: "작은 흑기사여... 네가 모은 별빛 따위로 영원한 개기일식을 가를 수 있겠느냐!!"',
      clearQuote: '세라피나 공주와 7인의 수호자, 그리고 노팡이 마침내 영원한 새벽을 되찾았습니다!!',
      enemiesPool: ['w6_crawler', 'w6_archer', 'w6_hound', 'w6_priest', 'w6_blade', 'void_blinker', 'astral_orbiter', 'void_archon'],
      bossType: 'astral', bossSpritePrefix: 'boss_w6_astral', bossSpriteKey: 'boss_w6_astral_p1', bossName: '개기일식의 창조주 아스트랄 에클립스', bossMaxHp: 560, bossPhases: 3, isFinalBoss: true
    }
  ];

  NEW_SPECS.forEach((sp) => {
    DATA.STAGES.push(buildExpansionStage(sp));
  });

  // Add the 4 new Purified Mini-Pets to STORY.PET_INFO so all 7 work seamlessly
  if (window.NOPANG_STORY && window.NOPANG_STORY.PET_INFO) {
    Object.assign(window.NOPANG_STORY.PET_INFO, {
      zephyr: {
        id: 'zephyr', name: '제피르', title: '폭풍 정령', color: '#7dd3fc',
        desc: '뇌전 유도탄 + 공중 상승 기류 보조',
        quotes: { enter: '제피르: "폭풍의 순풍을 네 날개에 실어주마, 노팡!"', attack: '제피르: "천둥의 화살이여, 꿰뚫어라!"', hurt: '제피르: "바람을 타고 자세를 잡아!"', boss: '제피르: "하늘의 분노를 보여주마!"' }
      },
      coral: {
        id: 'coral', name: '코랄', title: '심해 발광 정령', color: '#5eead4',
        desc: '수압 파동탄 + 심해 어둠 시야 확장 & 성광 숨결 회복',
        quotes: { enter: '코랄: "어두운 바다에서도 내 발광 진주가 길을 밝혀줄게!"', attack: '코랄: "심해의 수압 파동!"', hurt: '코랄: "성광 숨결을 채워줄게, 버텨!"', boss: '코랄: "크라켄의 어둠을 빛으로 찢어내자!"' }
      },
      spark: {
        id: 'spark', name: '스파크', title: '용광로 정령', color: '#fb923c',
        desc: '화염 불티 연사 + 용암/화상 피해 경감',
        quotes: { enter: '스파크: "타올라라! 지옥 대장간의 불꽃은 내게 맡겨!"', attack: '스파크: "용암 불티 폭격!"', hurt: '스파크: "더 뜨겁게 맞서 싸워!"', boss: '스파크: "헤파이스토의 모루보다 뜨거운 불꽃을 보여주마!"' }
      },
      glaci: {
        id: 'glaci', name: '글라시', title: '얼음 불꽃 정령', color: '#a5f3fc',
        desc: '서리 성화탄 + 성화 화로 자동 점화 & 동결 저항',
        quotes: { enter: '글라시: "차가운 눈보라 속에서도 꺼지지 않는 푸른 성화야."', attack: '글라시: "얼음 불꽃의 일격!"', hurt: '글라시: "저스트 해빙 패리로 얼음을 깨뜨려!"', boss: '글라시: "영원한 겨울에 종지부를 찍자!"' }
      }
    });
  }

  // === PERSISTENT 6-WORLD PROGRESS & >=80% STAR UNLOCK MANAGER ===
  class WorldProgressManager {
    constructor() {
      this.data = this._load();
    }

    _defaultData() {
      // stageStars: { "1-1": [clear, wonder, mastery], ... }
      return {
        stageStars: {},
        unlockedPets: [],
        lastWorldId: 1
      };
    }

    _load() {
      try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed.stageStars === 'object') return parsed;
        }
      } catch (_) {}
      return this._defaultData();
    }

    save() {
      try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.data)); } catch (_) {}
    }

    unlockAll() {
      this.data.allUnlocked = true;
      this.save();
    }

    getStageStars(code) {
      const arr = this.data.stageStars[code];
      return Array.isArray(arr) ? arr : [false, false, false];
    }

    getStageStarCount(code) {
      return this.getStageStars(code).filter(Boolean).length;
    }

    recordStageClear(stage, { wonderSeed = false, starShard = false, parries = 0, timeLeft = 0 } = {}) {
      const prev = this.getStageStars(stage.code).slice();
      const s1 = true;
      const s2 = prev[1] || !!wonderSeed || (!!stage.hasBoss && !!stage.isFinalWorldBoss);
      // Optional Mastery Star (★3): Silver Star Shard OR Perfect Parry >= 3 (Boss: >= 4) OR brisk time attack (>= 65% remaining)
      const timeThreshold = Math.round((stage.timeLimit || 280) * 0.65);
      const masteryMet = !!starShard || (stage.isFinalWorldBoss ? (parries >= 4 || timeLeft >= timeThreshold) : (parries >= 3 || timeLeft >= timeThreshold));
      const s3 = prev[2] || masteryMet;
      const next = [prev[0] || s1, s2, s3];
      const gained = next.filter(Boolean).length - prev.filter(Boolean).length;
      this.data.stageStars[stage.code] = next;
      if (stage.rewardPet && !this.data.unlockedPets.includes(stage.rewardPet)) {
        this.data.unlockedPets.push(stage.rewardPet);
      }
      this.data.lastWorldId = stage.worldId || 1;
      this.save();
      return { stars: next, count: next.filter(Boolean).length, gained };
    }

    getWorldStages(worldId) {
      return DATA.STAGES.filter(s => s.worldId === worldId);
    }

    getWorldStarCount(worldId) {
      return this.getWorldStages(worldId).reduce((acc, s) => acc + this.getStageStarCount(s.code), 0);
    }

    getTotalStarCount() {
      return DATA.STAGES.reduce((acc, s) => acc + this.getStageStarCount(s.code), 0);
    }

    isWorldBossCleared(worldId) {
      return this.getStageStars(`${worldId}-6`)[0];
    }

    // Super Mario World-style branching path unlock inside each world:
    //   X-1 (gate) -> X-2 (lower) / X-3 (upper) -> X-4 (crossroads) -> X-5 (optional spire) / X-6 (boss)
    isStageUnlocked(stageOrCode) {
      if (this.data && this.data.allUnlocked) return true;
      const code = typeof stageOrCode === 'string' ? stageOrCode : (stageOrCode && stageOrCode.code);
      if (!code) return false;
      const parts = String(code).split('-').map(Number);
      const w = parts[0], n = parts[1];
      if (!this.isWorldUnlocked(w)) return false;
      const cleared = (k) => !!this.getStageStars(`${w}-${k}`)[0];
      switch (n) {
        case 1: return true;
        case 2:
        case 3: return cleared(1);
        case 4: return cleared(2) || cleared(3);
        case 5:
        case 6: return cleared(4);
        default: return true;
      }
    }

    isWorldUnlocked(worldId) {
      if (this.data && this.data.allUnlocked) return true;
      if (worldId === 1) return true;
      if (worldId === 2 || worldId === 3) {
        return this.isWorldBossCleared(1) && this.getWorldStarCount(1) >= 15; // 15/18 = 83.3% >= 80%
      }
      if (worldId === 4 || worldId === 5) {
        const w1s = this.getWorldStarCount(1);
        const w2ok = this.isWorldBossCleared(2) && (this.getWorldStarCount(2) >= 15 || (w1s + this.getWorldStarCount(2)) >= 29);
        const w3ok = this.isWorldBossCleared(3) && (this.getWorldStarCount(3) >= 15 || (w1s + this.getWorldStarCount(3)) >= 29);
        return w2ok || w3ok;
      }
      if (worldId === 6) {
        const allCleared = [1, 2, 3, 4, 5].every(w => this.isWorldBossCleared(w));
        const total5 = [1, 2, 3, 4, 5].reduce((a, w) => a + this.getWorldStarCount(w), 0);
        return allCleared && total5 >= 72; // 72/90 = 80.0%
      }
      return false;
    }

    getUnlockInfo(worldId) {
      if (this.isWorldUnlocked(worldId)) return { unlocked: true, missingStars: 0, needBoss: false, recommendations: [] };
      const recs = [];
      let missingStars = 0;
      let needBoss = false;
      const sourceWorlds = (worldId === 2 || worldId === 3) ? [1]
        : ((worldId === 4 || worldId === 5) ? [2, 3] : [1, 2, 3, 4, 5]);
      if (worldId === 2 || worldId === 3) {
        missingStars = Math.max(0, 15 - this.getWorldStarCount(1));
        needBoss = !this.isWorldBossCleared(1);
      } else if (worldId === 4 || worldId === 5) {
        const w1s = this.getWorldStarCount(1);
        const best = Math.max(this.getWorldStarCount(2), this.getWorldStarCount(3));
        missingStars = Math.min(Math.max(0, 15 - best), Math.max(0, 29 - (w1s + best)));
        needBoss = !this.isWorldBossCleared(2) && !this.isWorldBossCleared(3);
      } else if (worldId === 6) {
        const total5 = [1, 2, 3, 4, 5].reduce((a, w) => a + this.getWorldStarCount(w), 0);
        missingStars = Math.max(0, 72 - total5);
        needBoss = ![1, 2, 3, 4, 5].every(w => this.isWorldBossCleared(w));
      }
      // Easy-First Star Navigator: rank uncollected stars from easiest to hardest
      for (const wid of sourceWorlds) {
        if (!this.isWorldUnlocked(wid)) continue;
        for (const st of this.getWorldStages(wid)) {
          if (!this.isStageUnlocked(st)) continue;
          const [s1, s2, s3] = this.getStageStars(st.code);
          const idx = DATA.STAGES.indexOf(st);
          if (!s1) recs.push({ priority: 1, stageIdx: idx, code: st.code, name: st.name, stars: [s1, s2, s3], hint: '스테이지 첫 클리어 (★+1~3)' });
          else if (!s2) recs.push({ priority: 2, stageIdx: idx, code: st.code, name: st.name, stars: [s1, s2, s3], hint: '원더 시드 획득 (미니펫 힌트 따라가기 ★+1)' });
          else if (!s3) recs.push({ priority: 3, stageIdx: idx, code: st.code, name: st.name, stars: [s1, s2, s3], hint: st.isFinalWorldBoss ? '퍼펙트 패리 4회 OR 빠른 격파 (★+1)' : '은빛 별 조각 OR 퍼펙트 패리 3회 (★+1)' });
        }
      }
      recs.sort((a, b) => a.priority - b.priority);
      return { unlocked: false, missingStars, needBoss, recommendations: recs.slice(0, 3) };
    }
  }

  window.NOPANG_WORLDS = {
    WORLD_DEFS,
    WorldProgressManager
  };
})();
