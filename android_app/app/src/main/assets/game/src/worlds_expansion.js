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

  // Build a guaranteed-traversable, handcrafted-paced stage grid for any of the 32 new stages
  function buildExpansionStage(spec) {
    const W = spec.width || (112 + (spec.worldId - 1) * 6);
    const H = 12;
    const grid = Array.from({ length: H }, () => Array(W).fill(0));
    const r = makeRng(spec.worldId * 1009 + spec.stageNum * 97);

    // Base ground (rows 10 & 11)
    for (let x = 0; x < W; x++) {
      grid[10][x] = 1;
      grid[11][x] = 2;
    }

    // Controlled pits with safe one-way platforms (max gap 3 tiles — 100% jumpable even with T1 boots)
    const pitCount = spec.isFinalBoss ? 3 : (spec.mechanic === 'dragon_flight' ? 5 : 4);
    const pitStartBase = 16;
    const pitSpan = Math.floor((W - 44) / Math.max(1, pitCount));
    for (let i = 0; i < pitCount; i++) {
      const px = pitStartBase + i * pitSpan + Math.floor(r() * 4);
      const pw = spec.mechanic === 'underwater' ? 3 : (2 + Math.floor(r() * 2));
      if (px + pw < W - 26) {
        for (let x = px; x < px + pw; x++) {
          grid[10][x] = 0;
          grid[11][x] = 0;
        }
        // Safe stepping platform above or mid-pit
        grid[8][px + Math.floor(pw / 2)] = 6;
        if (pw >= 3) grid[8][px + Math.floor(pw / 2) + 1] = 6;
      }
    }

    // Elevated platforms, brick/question blocks, and world-specific interactive tiles
    const coins = [];
    for (let seg = 10; seg < W - 28; seg += 11) {
      const py = 7 - Math.floor(r() * 2); // row 6 or 7
      const plen = 3 + Math.floor(r() * 3);
      for (let x = seg; x < Math.min(seg + plen, W - 27); x++) {
        grid[py][x] = 6;
        if (x === seg + 1) coins.push([x, py - 1]);
      }
      // Question / reward block
      if (seg + 2 < W - 28 && r() < 0.7) {
        const by = Math.max(3, py - 2);
        grid[by][seg + 1] = 3;
        grid[by][seg + 2] = 4;
        grid[by][seg + 3] = 3;
      }
      // Special updraft (tile 9) for Storm Sky / Void, or bell bounce pad (tile 10)
      if (spec.worldId === 2 || spec.worldId === 6) {
        if (seg + 5 < W - 28 && grid[10][seg + 5] === 1) {
          grid[9][seg + 5] = 9;
          grid[5][seg + 6] = 6;
          grid[5][seg + 7] = 6;
          coins.push([seg + 6, 4], [seg + 7, 4]);
        }
      } else if (spec.worldId === 4 || spec.worldId === 5) {
        if (seg + 5 < W - 28 && grid[10][seg + 5] === 1 && r() < 0.5) {
          grid[9][seg + 5] = 10; // bounce spring / forge piston / frost crystal pad
          grid[4][seg + 6] = 6;
          grid[4][seg + 7] = 6;
          coins.push([seg + 6, 3], [seg + 7, 3]);
        }
      }
      // Occasional floor spikes (never on spawn/shop/boss arena)
      if (seg > 18 && seg + 7 < W - 30 && grid[10][seg + 7] === 1 && grid[10][seg + 6] === 1 && r() < 0.4) {
        grid[9][seg + 7] = 7;
      }
    }

    // Clear safe area around shop door & shrine
    const shopX = Math.floor(W * 0.36);
    const shrineX = Math.min(W - 29, shopX + 7);
    for (let x = shopX - 2; x <= shrineX + 2; x++) {
      grid[10][x] = 1; grid[11][x] = 2; grid[9][x] = 0;
    }

    // Boss Arena (last 24 tiles) — flat floor + 2 tactical dodge platforms + right wall
    const arenaMin = W - 24;
    for (let x = arenaMin - 2; x < W; x++) {
      grid[10][x] = 1; grid[11][x] = 2; grid[9][x] = 0;
    }
    for (let x = arenaMin + 4; x <= arenaMin + 6; x++) grid[7][x] = 6;
    for (let x = arenaMin + 14; x <= arenaMin + 16; x++) grid[7][x] = 6;
    for (let y = 0; y < 10; y++) grid[y][W - 1] = 2;

    // Enemies distributed safely along the path (density scales smoothly by world)
    const enemyPool = spec.enemiesPool || ['skeleton', 'gargoyle', 'imp', 'brute'];
    const enemies = [];
    const stepX = Math.max(7, (spec.isFinalBoss ? 10 : 9) - Math.floor((spec.worldId - 1) / 2));
    for (let x = 14; x < arenaMin - 4; x += stepX) {
      if (Math.abs(x - shopX) < 3) continue;
      if (grid[10][x] === 0) continue;
      const type = enemyPool[Math.floor(r() * enemyPool.length)];
      enemies.push({ type, x, y: type === 'gargoyle' ? 4 : 9 });
    }

    const wfX = Math.floor(W * 0.54);
    const wsX = Math.floor(W * 0.72);
    const shardX = Math.floor(W * 0.63);
    grid[6][shardX] = 6; grid[6][shardX + 1] = 6;
    grid[5][wsX] = 6; grid[5][wsX + 1] = 6;

    return {
      id: spec.globalId,
      worldId: spec.worldId,
      stageNum: spec.stageNum,
      code: `${spec.worldId}-${spec.stageNum}`,
      name: spec.name,
      subtitle: spec.subtitle || spec.code,
      scrollMode: 'horizontal',
      theme: spec.theme,
      bgKey: spec.bgKey,
      bgm: spec.bgm,
      mechanic: spec.mechanic || 'standard',
      mechanicHint: spec.mechanicHint || '',
      enemyHpScale: 1 + (spec.worldId - 1) * 0.25,
      timeLimit: spec.isFinalBoss ? 340 : 280,
      width: W,
      height: H,
      grid,
      shopMaxTier: { sword: 3, shield: 3, armor: 3, boots: 3 },
      wonderType: spec.wonderType || 'eclipse_ascension',
      wonderTitle: spec.wonderTitle,
      wonderDesc: spec.wonderDesc,
      introQuote: spec.introQuote,
      clearQuote: spec.clearQuote,
      spawn: { x: 3 * TS, y: 8 * TS },
      doors: [
        { x: shopX * TS, y: 10 * TS, type: 'blacksmith', label: spec.shopLabel || '대장간 성소' },
        { x: (arenaMin - 3) * TS, y: 10 * TS, type: 'tavern', label: '결전 전 휴식처' }
      ],
      shrines: [
        { x: shrineX * TS, y: 10 * TS, type: 'frenzy', label: '광란의 성소' },
        { x: (arenaMin - 1) * TS, y: 10 * TS, type: 'heal', label: '세라피나 치유 제단' }
      ],
      chests: [
        { x: Math.floor(W * 0.25) * TS, y: 7 * TS, gold: 65 + spec.worldId * 15 },
        { x: Math.floor(W * 0.68) * TS, y: 5 * TS, gold: 85 + spec.worldId * 15 }
      ],
      starShard: {
        id: `star_shard_${spec.worldId}_${spec.stageNum}`,
        x: shardX * TS,
        y: 4.5 * TS,
        whisper: spec.shardWhisper || '세라피나 (잔향): "별빛이 네 검에 깃들었어, 노팡! 끝까지 힘내!"'
      },
      wonderFlower: { x: wfX * TS, y: 8.5 * TS },
      wonderSeed: { x: wsX * TS, y: 3.8 * TS },
      coins,
      enemies,
      hasBoss: !!spec.bossName,
      bossType: spec.bossType || 'malakor',
      bossSpriteKey: spec.bossSpriteKey || null,
      bossName: spec.bossName || '',
      bossMaxHp: spec.bossMaxHp || (120 + spec.worldId * 24 + (spec.isFinalBoss ? 48 : 0)),
      bossPhases: spec.bossPhases || (spec.isFinalBoss ? 3 : 2),
      bossBgm: spec.isFinalBoss ? 'boss_final' : 'boss_mid',
      bossRewardGold: spec.isFinalBoss ? (350 + spec.worldId * 60) : 180,
      bossRewardScore: spec.isFinalBoss ? (5000 + spec.worldId * 1000) : 2500,
      rewardPet: spec.rewardPet || null,
      bossTriggerX: (arenaMin + 1) * TS,
      bossArenaMinX: arenaMin * TS,
      bossArenaMaxX: (W - 1) * TS,
      bossSpawn: { x: (arenaMin + 14) * TS, y: 10 * TS },
      goalX: (W - 2) * TS,
      isFinalWorldBoss: !!spec.isFinalBoss
    };
  }

  // Tag existing 4 stages as World 1 (1-1..1-4) cleanly
  DATA.STAGES.forEach((st, idx) => {
    st.worldId = 1;
    st.stageNum = idx + 1;
    st.code = `1-${idx + 1}`;
    st.mechanic = st.theme === 'spire' ? 'vertical_spire' : 'standard';
  });

  // 32 New Stages (World 1: 1-5, 1-6 + Worlds 2..6: X-1..X-6)
  const NEW_SPECS = [
    // === WORLD 1 EXPANSION (+2 STAGES -> 6 TOTAL) ===
    {
      globalId: 5, worldId: 1, stageNum: 5, name: '핏빛 스테인드글라스 회랑', theme: 'cathedral', bgKey: 'bg_stage1', bgm: 'stage1',
      mechanic: 'stained_glass', mechanicHint: '붉은 성광 예고 시 대시/가드 엄폐 · 벨리·보니·루루 연계!',
      wonderType: 'berserk_giant', wonderTitle: '원더 성화 각성!', wonderDesc: '스테인드글라스 그림자가 발판화되며 성검 광폭화!',
      introQuote: '세라피나 공주: "노팡, 내 손등의 혈월 성흔이 지하 회랑으로 이끌려가고 있어... 벨리, 보니, 루루와 함께 가줘!"',
      clearQuote: '핏빛 유리 회랑을 돌파하고 혈월의 심문실 문을 열었습니다!',
      bossType: 'valtor', bossName: '성광 기사 망령 카엘', bossMaxHp: 175, bossPhases: 2
    },
    {
      globalId: 6, worldId: 1, stageNum: 6, name: '혈월의 심문실', theme: 'eclipse', bgKey: 'bg_stage3', bgm: 'stage4',
      mechanic: 'stained_glass', mechanicHint: '세라피나 가호 + 벨리·보니·루루 합동 진 보스전!',
      wonderType: 'eclipse_ascension', wonderTitle: '원더 개기일식 폭주!', wonderDesc: '성검 광원으로 어둠을 가르고 대심문관을 격파하라!',
      introQuote: '혈월의 대심문관 카르미네: "말라코르는 검에 불과했다... 성흔의 주인인 내가 직접 네 영혼을 심문하마!"',
      clearQuote: '카르미네를 토벌해 공주의 성흔을 완전히 정화했습니다! 4대 영역으로 향하는 차원문이 열립니다!',
      bossType: 'malakor', bossName: '혈월의 대심문관 카르미네 (CARMINE)', bossMaxHp: 220, bossPhases: 3, isFinalBoss: true
    },

    // === WORLD 2: 공중 용의 창공 (6 STAGES) ===
    {
      globalId: 7, worldId: 2, stageNum: 1, name: '천공의 파편 다리', theme: 'storm_sky', bgKey: 'bg_world2_sky', bgm: 'world2_sky',
      mechanic: 'storm_wind', mechanicHint: '상승 기류 활공 + 가드 시 측풍 100% 저항!',
      wonderType: 'eclipse_ascension', wonderTitle: '원더 폭풍의 날개!', wonderDesc: '빛의 날개로 3단 도약과 무한 활공을 펼치세요!',
      introQuote: '노팡: "구름 위로 솟아오른 부서진 하늘 성채... 폭풍의 심장이 저 위에 있어!"',
      clearQuote: '천공의 파편 다리를 건너 뇌운의 탑에 도달했습니다!'
    },
    {
      globalId: 8, worldId: 2, stageNum: 2, name: '뇌운의 피뢰탑', theme: 'storm_sky', bgKey: 'bg_world2_sky', bgm: 'world2_sky',
      mechanic: 'storm_wind', mechanicHint: '번개 탄막을 퍼펙트 패리해 반사 공격!',
      wonderType: 'eclipse_ascension', wonderTitle: '원더 번개 사슬!', wonderDesc: '전류를 타고 고속 활주하며 뇌운을 찢으세요!',
      introQuote: '노팡: "피뢰침에 번개가 몰아친다... 방패 퍼펙트 패리로 번개를 되돌려주겠어!"',
      clearQuote: '뇌운의 피뢰탑을 돌파해 성전사 함대가 보입니다!'
    },
    {
      globalId: 9, worldId: 2, stageNum: 3, name: '추락하는 성전사 함대', theme: 'storm_sky', bgKey: 'bg_world2_sky', bgm: 'world2_sky',
      mechanic: 'storm_wind', mechanicHint: '비행선 갑판 도약 & 포탄 퍼펙트 패리!',
      wonderType: 'berserk_giant', wonderTitle: '원더 역풍 폭주!', wonderDesc: '강풍을 등지고 초장거리 도약으로 함대를 돌파하세요!',
      introQuote: '노팡: "추락하는 고딕 비행선 갑판 위에서 적들이 몰려온다! 포탄을 튕겨내며 전진하자!"',
      clearQuote: '성전사 함대를 넘어 거대 폭풍용의 등 위로 뛰어내립니다!'
    },
    {
      globalId: 10, worldId: 2, stageNum: 4, name: '★폭풍룡의 척추 비행★', theme: 'storm_sky', bgKey: 'bg_world2_sky', bgm: 'world2_sky',
      mechanic: 'dragon_flight', mechanicHint: '거대 폭풍용 등 위 공중전! 날갯짓 상승기류 & 강풍 패리 대시!',
      wonderType: 'eclipse_ascension', wonderTitle: '원더 운해 돌파!', wonderDesc: '폭풍용이 구름 위로 급상승! 비늘 위에서 와이번을 베어내라!',
      introQuote: '노팡: "거대한 고대 폭풍용의 등 위다!! 날갯짓을 타고 하늘에서 싸우겠어!"',
      clearQuote: '폭풍룡의 척추를 주파해 천둥 제단에 착륙했습니다!',
      enemiesPool: ['gargoyle', 'imp', 'gargoyle', 'brute']
    },
    {
      globalId: 11, worldId: 2, stageNum: 5, name: '용의 둥지: 천둥 제단', theme: 'storm_sky', bgKey: 'bg_world2_sky', bgm: 'world2_sky',
      mechanic: 'storm_wind', mechanicHint: '강풍 퍼펙트 패리 시 폭풍 역류 대시 발동!',
      wonderType: 'berserk_giant', wonderTitle: '원더 태풍의 눈!', wonderDesc: '폭풍의 중심에서 기사단장과 정면 격돌!',
      introQuote: '폭풍용 기사단장: "하늘의 성역을 더럽히는 자, 천둥의 창을 받아라!"',
      clearQuote: '기사단장을 정화해 폭풍 정령 미니펫 「제피르」가 합류했습니다!',
      bossType: 'lunaris', bossName: '폭풍용 기사단장 (STORM KNIGHT)', bossMaxHp: 235, bossPhases: 2, rewardPet: 'zephyr'
    },
    {
      globalId: 12, worldId: 2, stageNum: 6, name: '천둥날개 고룡 아즈라칼', theme: 'storm_sky', bgKey: 'bg_world2_sky', bgm: 'world2_sky',
      mechanic: 'dragon_flight', mechanicHint: '비행 중인 고룡 등 위 3페이즈 진 보스전! 뇌전 패링으로 일식 쐐기 파괴!',
      wonderType: 'eclipse_ascension', wonderTitle: '원더 천공 개기일식!', wonderDesc: '폭풍용과 함께 낙하하며 최종 일격을 꽂아라!',
      introQuote: '천둥날개 고룡 아즈라칼: "크오오오!! 천 년의 폭풍을 잠재울 검이 네게 있느냐!"',
      clearQuote: '고룡 아즈라칼을 해방하고 「폭풍의 심장」을 되찾았습니다!',
      bossType: 'malakor', bossSpriteKey: 'boss_azrakal', bossName: '천둥날개 고룡 아즈라칼 (AZRAKAL)', bossMaxHp: 290, bossPhases: 3, isFinalBoss: true
    },

    // === WORLD 3: 심연의 혈해 (6 STAGES) ===
    {
      globalId: 13, worldId: 3, stageNum: 1, name: '침몰한 성전사 부두', theme: 'blood_sea', bgKey: 'bg_world3_abyss', bgm: 'world3_sea',
      mechanic: 'underwater', mechanicHint: '수중 쾌속 콤보(95%) + 체공 부력 · 적 처치/패리로 성광 숨결 충전!',
      wonderType: 'eclipse_ascension', wonderTitle: '원더 혈조 상승!', wonderDesc: '붉은 파도를 타고 체공 3연타 회오리를 날리세요!',
      introQuote: '세라피나 공주: "성수 호흡의 가호를 내려줄게, 노팡. 심연의 혈진주를 삼킨 괴수를 멈춰줘!"',
      clearQuote: '침몰한 부두를 지나 발광 해파리 수몰 회랑으로 잠수합니다!'
    },
    {
      globalId: 14, worldId: 3, stageNum: 2, name: '발광 해파리 수몰 회랑', theme: 'blood_sea', bgKey: 'bg_world3_abyss', bgm: 'world3_sea',
      mechanic: 'underwater', mechanicHint: '수중 2단 추진과 공중 3연타 콤보로 심해 적 제압!',
      wonderType: 'eclipse_ascension', wonderTitle: '원더 심해 교향곡!', wonderDesc: '발광 산호와 해파리가 빛나며 수압 검기가 강화됩니다!',
      introQuote: '노팡: "물속인데도 검이 가벼워! 성광 숨결을 채워 수압 검기를 날려주겠어!"',
      clearQuote: '발광 회랑을 돌파해 해류의 협곡에 진입합니다!'
    },
    {
      globalId: 15, worldId: 3, stageNum: 3, name: '해류의 협곡과 난파선', theme: 'blood_sea', bgKey: 'bg_world3_abyss', bgm: 'world3_sea',
      mechanic: 'underwater', mechanicHint: '붉은 해류 고속 추진 & 패리 시 성광 숨결 +40%!',
      wonderType: 'berserk_giant', wonderTitle: '원더 역류 소용돌이!', wonderDesc: '심해 해류를 역행하며 난파선 장벽을 분쇄하라!',
      introQuote: '노팡: "거대한 난파선 너머에서 끔찍한 촉수가 꿈틀대고 있어...!"',
      clearQuote: '해류 협곡을 넘어 거대 크라켄의 침몰 대성당에 도착했습니다!'
    },
    {
      globalId: 16, worldId: 3, stageNum: 4, name: '★촉수의 침몰 대성당★', theme: 'blood_sea', bgKey: 'bg_world3_abyss', bgm: 'world3_sea',
      mechanic: 'kraken_ink', mechanicHint: '크라켄 먹물 암전 시 3연타 회오리/마법으로 즉시 흩날려 약점 노출!',
      wonderType: 'berserk_giant', wonderTitle: '원더 먹물 카운터!', wonderDesc: '회오리 검기로 먹물을 찢고 크라켄의 촉수를 베어내라!',
      introQuote: '노팡: "거대한 오징어 괴물의 촉수가 대성당을 부수고 있어! 먹물은 회오리 검기로 날려버리겠어!"',
      clearQuote: '크라켄의 촉수 추격을 따돌리고 심연 해구로 내려갑니다!'
    },
    {
      globalId: 17, worldId: 3, stageNum: 5, name: '심연의 해구: 뼈의 산호초', theme: 'blood_sea', bgKey: 'bg_world3_abyss', bgm: 'world3_sea',
      mechanic: 'underwater', mechanicHint: '성광 숨결 50% 이상 유지 시 대시 쿨감 & 수압 검기!',
      wonderType: 'berserk_giant', wonderTitle: '원더 심해 거인화!', wonderDesc: '고대 해수의 축복으로 수압 방어막 돌진!',
      introQuote: '심해 기사 레비아: "바다 밑바닥의 안식을 깨운 자여, 수압에 짓눌려라!"',
      clearQuote: '레비아를 정화해 심해 발광 미니펫 「코랄」이 합류했습니다!',
      bossType: 'morgoth', bossName: '심해 기사 레비아 (LEVIA)', bossMaxHp: 265, bossPhases: 2, rewardPet: 'coral'
    },
    {
      globalId: 18, worldId: 3, stageNum: 6, name: '심연의 혈해 크라켄 칼리드', theme: 'blood_sea', bgKey: 'bg_world3_abyss', bgm: 'world3_sea',
      mechanic: 'kraken_ink', mechanicHint: '촉수 내려찍기 패리 → 기절한 촉수 밟고 눈알 극딜! 먹물은 회오리로 제거!',
      wonderType: 'eclipse_ascension', wonderTitle: '원더 심해 급부상!', wonderDesc: '거대 기포를 타고 해수면으로 치솟으며 크라켄을 끝장내라!',
      introQuote: '심연의 혈해 크라켄 칼리드: "쿠르르륵... 붉은 바다의 모든 영혼을 삼키리라!!"',
      clearQuote: '거대 크라켄 칼리드를 토벌하고 「심연의 혈진주」를 회수했습니다!',
      bossType: 'malakor', bossSpriteKey: 'boss_kraken', bossName: '심연의 혈해 크라켄 칼리드 (KHALID)', bossMaxHp: 330, bossPhases: 3, isFinalBoss: true
    },

    // === WORLD 4: 태엽 지옥의 대장간 (6 STAGES) ===
    {
      globalId: 19, worldId: 4, stageNum: 1, name: '영혼 쇠사슬 현수교', theme: 'hellforge', bgKey: 'bg_world4_forge', bgm: 'world4_forge',
      mechanic: 'hellforge', mechanicHint: '용암 위 사슬 그라인딩 & 스파크 점프!',
      wonderType: 'berserk_giant', wonderTitle: '원더 태엽 가속!', wonderDesc: '2배속 회전 톱니 위를 질주하며 화염 임프를 베어라!',
      introQuote: '노팡: "디아블로의 지옥 대장간 같은 곳이야... 끓어오르는 용암 위로 쇠사슬이 이어져 있어!"',
      clearQuote: '영혼 쇠사슬 현수교를 넘어 톱니바퀴 시계탑에 진입합니다!'
    },
    {
      globalId: 20, worldId: 4, stageNum: 2, name: '톱니바퀴 시계탑 내부', theme: 'hellforge', bgKey: 'bg_world4_forge', bgm: 'world4_forge',
      mechanic: 'hellforge', mechanicHint: '거대 톱니 피스톤 도약 & 화염 탄막 패리!',
      wonderType: 'eclipse_ascension', wonderTitle: '원더 시간의 톱니!', wonderDesc: '거대 시계추를 밟고 철벽을 분쇄하라!',
      introQuote: '노팡: "거대한 태엽들이 맞물려 돌아가고 있어... 리듬을 타서 뛰어오르자!"',
      clearQuote: '시계탑 내부를 돌파해 용암 도가니로 내려갑니다!'
    },
    {
      globalId: 21, worldId: 4, stageNum: 3, name: '용암 도가니와 단조 해머', theme: 'hellforge', bgKey: 'bg_world4_forge', bgm: 'world4_forge',
      mechanic: 'hellforge', mechanicHint: '단조 해머 충격파 점프/패리 회피!',
      wonderType: 'berserk_giant', wonderTitle: '원더 용광로 폭주!', wonderDesc: '용암 방울을 패링하며 흑요석 발판을 건너라!',
      introQuote: '노팡: "지옥의 단조 해머가 땅을 울린다! 타이밍을 놓치지 마!"',
      clearQuote: '용암 도가니를 넘어 영혼석 파쇄 라인에 올라탑니다!'
    },
    {
      globalId: 22, worldId: 4, stageNum: 4, name: '★지옥 영혼석 파쇄 라인★', theme: 'hellforge', bgKey: 'bg_world4_forge', bgm: 'world4_forge',
      mechanic: 'hellforge', mechanicHint: '고속 레일 질주 & 사슬 그라인딩 스파크 액션!',
      wonderType: 'berserk_giant', wonderTitle: '원더 메탈릭 트랜스!', wonderDesc: '용암 내성 강철 갑주로 질주하며 영혼석을 파쇄하라!',
      introQuote: '노팡: "용광로 레일이 폭주한다! 영혼석 봉인을 부수며 끝까지 달리겠어!"',
      clearQuote: '영혼석 파쇄 라인을 완주해 흑요석 모루 회랑에 도착했습니다!'
    },
    {
      globalId: 23, worldId: 4, stageNum: 5, name: '흑요석 모루의 회랑', theme: 'hellforge', bgKey: 'bg_world4_forge', bgm: 'world4_forge',
      mechanic: 'hellforge', mechanicHint: '고온 증기 & 회전 톱날 돌파 · 강철 심판관과 격돌!',
      wonderType: 'berserk_giant', wonderTitle: '원더 과열 과부하!', wonderDesc: '달아오른 대장간에서 공격력 2배 하이리스크 혈투!',
      introQuote: '강철 심판관 불카누스: "미숙한 강철은 용광로에 녹아 사라질 뿐이다!"',
      clearQuote: '불카누스를 정화해 용광로 미니펫 「스파크」가 합류했습니다!',
      bossType: 'morgoth', bossName: '강철 심판관 불카누스 (VULCANUS)', bossMaxHp: 300, bossPhases: 2, rewardPet: 'spark'
    },
    {
      globalId: 24, worldId: 4, stageNum: 6, name: '지옥 대장장이 헤파이스토', theme: 'hellforge', bgKey: 'bg_world4_forge', bgm: 'world4_forge',
      mechanic: 'hellforge', mechanicHint: '모루 충격파 퍼펙트 패리 → 과열된 해머가 박혔을 때 태엽 코어 극딜!',
      wonderType: 'berserk_giant', wonderTitle: '원더 지옥 대장간 붕괴!', wonderDesc: '회전하는 거대 톱니 위에서 헤파이스토와 최후의 일기토!',
      introQuote: '지옥 대장장이 헤파이스토: "오호, 고도가 벼린 검인가? 내 지옥 모루 위에서 산산조각 내주마!!"',
      clearQuote: '헤파이스토를 쓰러뜨리고 「지옥의 모루핵」을 손에 넣었습니다!',
      bossType: 'malakor', bossSpriteKey: 'boss_hephaisto', bossName: '지옥 대장장이 헤파이스토 (HEPHAISTO)', bossMaxHp: 380, bossPhases: 3, isFinalBoss: true
    },

    // === WORLD 5: 서리빛 망자의 설원 (6 STAGES) ===
    {
      globalId: 25, worldId: 5, stageNum: 1, name: '눈보라의 묘지 언덕', theme: 'frost_necropolis', bgKey: 'bg_world5_frost', bgm: 'world5_frost',
      mechanic: 'frost_ice', mechanicHint: '공격/가드 0.05초 즉시 브레이크 + 동결 링 원탭 「저스트 해빙 패리」!',
      wonderType: 'eclipse_ascension', wonderTitle: '원더 오로라의 인도!', wonderDesc: '밤하늘 오로라가 무지갯빛 얼음 다리로 실체화됩니다!',
      introQuote: '노팡: "뼈까지 시린 눈보라... 하지만 공격과 패리로 열기를 유지하면 얼어붙지 않아!"',
      clearQuote: '눈보라 언덕을 넘어 빙하 대성당 지하로 진입합니다!'
    },
    {
      globalId: 26, worldId: 5, stageNum: 2, name: '빙하 대성당의 지하 동굴', theme: 'frost_necropolis', bgKey: 'bg_world5_frost', bgm: 'world5_frost',
      mechanic: 'frost_ice', mechanicHint: '빙결 직전 가드 원탭으로 「저스트 해빙 충격파」 반격!',
      wonderType: 'eclipse_ascension', wonderTitle: '원더 빙정 반사!', wonderDesc: '수정 거울에 검기를 반사해 얼음 봉인을 파쇄하세요!',
      introQuote: '노팡: "투명한 빙벽 너머로 고대의 망자들이 움직이고 있어!"',
      clearQuote: '지하 동굴을 돌파해 얼어붙은 폭포에 도달했습니다!'
    },
    {
      globalId: 27, worldId: 5, stageNum: 3, name: '얼어붙은 폭포와 빙하 활강', theme: 'frost_necropolis', bgKey: 'bg_world5_frost', bgm: 'world5_frost',
      mechanic: 'frost_ice', mechanicHint: '빙하 활강 & 공격/패리 즉시 브레이크로 정밀 타격!',
      wonderType: 'berserk_giant', wonderTitle: '원더 눈사태 서핑!', wonderDesc: '방패 서핑으로 무너지는 눈사태 위를 질주하라!',
      introQuote: '노팡: "눈사태가 쏟아진다! 방패를 타고 빙하 아래로 미끄러지자!"',
      clearQuote: '눈사태를 뚫고 얼어붙은 호수의 공성 전장에 도착했습니다!'
    },
    {
      globalId: 28, worldId: 5, stageNum: 4, name: '★망자들의 빙결 행군★', theme: 'frost_necropolis', bgKey: 'bg_world5_frost', bgm: 'world5_frost',
      mechanic: 'frost_ice', mechanicHint: '3연타 회오리 열기로 동결 게이지 해소 + 화로 점화!',
      wonderType: 'berserk_giant', wonderTitle: '원더 영혼의 모닥불!', wonderDesc: '영원한 성화 오라로 빙벽과 망자들을 녹이며 돌파!',
      introQuote: '노팡: "얼음 호수 위로 언데드 군단이 행군해 온다! 성화의 열기로 전부 녹여주마!"',
      clearQuote: '빙결 행군을 격파하고 서리 왕관의 첨탑으로 향합니다!'
    },
    {
      globalId: 29, worldId: 5, stageNum: 5, name: '서리 왕관의 첨탑', theme: 'frost_necropolis', bgKey: 'bg_world5_frost', bgm: 'world5_frost',
      mechanic: 'frost_ice', mechanicHint: '저스트 해빙 패리로 바엘의 서리 연격을 역습!',
      wonderType: 'eclipse_ascension', wonderTitle: '원더 절대영도 시간정지!', wonderDesc: '얼어붙은 탄막을 발판 삼아 첨탑 꼭대기로!',
      introQuote: '서리 기사단장 바엘: "그 하찮은 온기도 이 영원한 겨울 앞에서는 꺼질 뿐..."',
      clearQuote: '바엘을 정화해 얼음 불꽃 미니펫 「글라시」가 합류했습니다!',
      bossType: 'valtor', bossName: '서리 기사단장 바엘 (BAEL)', bossMaxHp: 340, bossPhases: 2, rewardPet: 'glaci'
    },
    {
      globalId: 30, worldId: 5, stageNum: 6, name: '사신군주 베르가르 & 빙골룡 스카르닐', theme: 'frost_necropolis', bgKey: 'bg_world5_frost', bgm: 'world5_frost',
      mechanic: 'frost_ice', mechanicHint: '서리 낫 저스트 해빙 패리 + 빙골룡 스카르닐 3페이즈 결전!',
      wonderType: 'eclipse_ascension', wonderTitle: '원더 빙하 대성당 각성!', wonderDesc: '부유하는 첨탑에서 빙골룡의 척추를 밟고 서리 왕관을 부숴라!',
      introQuote: '동토의 사신군주 베르가르: "일어나라 스카르닐! 이 작은 기사의 피를 영원히 얼려주마!!"',
      clearQuote: '베르가르와 스카르닐을 격파하고 「동토의 서리왕관」을 회수했습니다!',
      bossType: 'malakor', bossSpriteKey: 'boss_azrakal', bossName: '베르가르 & 빙골룡 스카르닐 (BERGAR)', bossMaxHp: 430, bossPhases: 3, isFinalBoss: true
    },

    // === WORLD 6: 공허의 성좌 성채 (6 STAGES) ===
    {
      globalId: 31, worldId: 6, stageNum: 1, name: '반전된 흑요석 성문', theme: 'astral_void', bgKey: 'bg_world6_void', bgm: 'world6_void',
      mechanic: 'gravity_void', mechanicHint: '화면 기준 좌/우 유지 직관적 중력장 + 0.3초 무적 보정!',
      wonderType: 'eclipse_ascension', wonderTitle: '원더 성좌 연결!', wonderDesc: '우주의 별자리 선이 빛나는 발판으로 이어집니다!',
      introQuote: '노팡: "모든 차원의 끝, 공허의 성좌 성채... 이제 개기일식을 완전히 끝낼 시간이다!"',
      clearQuote: '반전된 성문을 넘어 차원 균열의 미궁으로 들어섭니다!'
    },
    {
      globalId: 32, worldId: 6, stageNum: 2, name: '차원 균열의 미궁', theme: 'astral_void', bgKey: 'bg_world6_void', bgm: 'world6_void',
      mechanic: 'gravity_void', mechanicHint: '포탈 운동량 점프 & 적 탄막 퍼펙트 패리 반사!',
      wonderType: 'eclipse_ascension', wonderTitle: '원더 차원 중첩!', wonderDesc: '두 차원의 발판을 오가며 공허 추적자를 베어라!',
      introQuote: '노팡: "공간이 찢어져 있어... 반사 신경으로 차원 틈새를 돌파하자!"',
      clearQuote: '차원 미궁을 통과해 망각의 도서관에 도착했습니다!'
    },
    {
      globalId: 33, worldId: 6, stageNum: 3, name: '망각의 도서관 (융합 I)', theme: 'astral_void', bgKey: 'bg_world6_void', bgm: 'world6_void',
      mechanic: 'gravity_void', mechanicHint: '창공 기류 + 심해 부력 + 공허 중력장 입체 공중전!',
      wonderType: 'eclipse_ascension', wonderTitle: '원더 무중력 성운!', wonderDesc: '360도 무중력 추진으로 성채 외벽을 돌파하라!',
      introQuote: '노팡: "지금까지 헤쳐 온 하늘과 바다의 힘이 여기서 하나로 섞여 있어!"',
      clearQuote: '망각의 도서관을 지나 파멸의 시계성좌로 향합니다!'
    },
    {
      globalId: 34, worldId: 6, stageNum: 4, name: '파멸의 시계성좌 (융합 II)', theme: 'astral_void', bgKey: 'bg_world6_void', bgm: 'world6_void',
      mechanic: 'gravity_void', mechanicHint: '공허 톱니 + 절대영도 시간정지 고속 콤보!',
      wonderType: 'berserk_giant', wonderTitle: '원더 시공간 역행!', wonderDesc: '무너진 다리가 시간을 되감으며 복구됩니다!',
      introQuote: '노팡: "대장간의 톱니와 설원의 냉기까지... 모든 시련을 넘어왔으니 두렵지 않아!"',
      clearQuote: '시계성좌를 돌파해 4대 수호자의 잔영이 기다리는 회랑에 도달했습니다!'
    },
    {
      globalId: 35, worldId: 6, stageNum: 5, name: '★일식의 회랑: 4대 수호자의 잔영★', theme: 'astral_void', bgKey: 'bg_world6_void', bgm: 'world6_void',
      mechanic: 'gravity_void', mechanicHint: '압축 보스 러시 + 세라피나 치유 제단 2회! 패리 5회로 마스터리 별!',
      wonderType: 'berserk_giant', wonderTitle: '원더 성검 완전 각성!', wonderDesc: '5대 월드의 별빛이 대검에 모여 초월 검기를 발사합니다!',
      introQuote: '세라피나 공주: "앞에 4대 영역 수호자의 잔영이 있어! 내가 제단에서 계속 치유해 줄게!"',
      clearQuote: '모든 잔영을 물리치고 개기일식의 심장, 최후의 왕좌 앞에 섰습니다!',
      bossType: 'lunaris', bossName: '4대 수호자의 공허 잔영 (ECHOES)', bossMaxHp: 390, bossPhases: 3
    },
    {
      globalId: 36, worldId: 6, stageNum: 6, name: '개기일식의 창조주: 아스트랄 에클립스', theme: 'astral_void', bgKey: 'bg_world6_void', bgm: 'world6_void',
      mechanic: 'gravity_void', mechanicHint: '세라피나 여명 방어막 + 미니펫 7인방 총출동 최종 4페이즈 대서사시!',
      wonderType: 'eclipse_ascension', wonderTitle: '원더 여명의 기적 (DAWNBREAK)!', wonderDesc: '모은 모든 별빛과 7인방 미니펫의 힘으로 초월 여명 회오리를 날려 개기일식을 갈라라!',
      introQuote: '아스트랄 에클립스: "작은 흑기사여... 네가 모은 별빛 따위로 영원한 개기일식을 가를 수 있겠느냐!!"',
      clearQuote: '세라피나 공주와 7인의 수호자, 그리고 노팡이 마침내 영원한 새벽을 되찾았습니다!!',
      bossType: 'malakor', bossSpriteKey: 'boss_astral', bossName: '개기일식의 창조주 아스트랄 에클립스', bossMaxHp: 520, bossPhases: 3, isFinalBoss: true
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
