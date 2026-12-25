// Super Nopang: Eclipse Wonderland — 3-Format Seamless Open-World Generator & Progress Store (v1.4.0)
// 3 World Formats across 6 Worlds (each World = 1 giant continuous 2D map, screen auto-switches mode by location):
//   1) ground_water      (⚔+🫧): W1 악마성, W5 서리 설원 (200x60 tiles, no sky shooting, deep 2-tier underwater caverns)
//   2) ground_sky        (🐉+⚔): W2 용의 창공, W4 태엽 대장간 (200x60 tiles, no water, 2-tier sky shooting + dry vaults)
//   3) sky_ground_water  (🐉+⚔+🫧): W3 모래폭풍 왕릉 (NEW! replaces water-only world), W6 공허의 성좌 (200x72 tiles, full 3-layer)
// Tile IDs reuse existing engine tiles (0=air, 1=ground_top, 2=rock/fill, 3=breakable_brick, 4=q_coin, 5=q_item,
//   6=one_way_platform, 7=spike, 8=used, 9=updraft_wind, 10=bell_pad, 11=crumble) + NEW 12=water.

(function () {
  'use strict';

  const DATA = window.NOPANG_DATA;
  const TS = DATA ? DATA.TILE_SIZE : 64;
  const SAVE_KEY = 'super_nopang_openworld_v140';

  const FORMAT_META = {
    ground_water: {
      code: '형식 1',
      label: '지상 + 수중유영',
      short: '⚔+🫧',
      color: '#60a5fa',
      modes: ['ground', 'water'],
      desc: '하늘 슈팅 없음 · 다층 지상 탐험 + 깊은 2단 수중 동굴'
    },
    ground_sky: {
      code: '형식 2',
      label: '지상 + 하늘슈팅',
      short: '🐉+⚔',
      color: '#7ef2ff',
      modes: ['sky', 'ground'],
      desc: '수중 없음 · 광활한 2단 하늘 슈팅 공역 + 지상·봉인 석실'
    },
    sky_ground_water: {
      code: '형식 3',
      label: '하늘슈팅 + 지상 + 수중유영',
      short: '🐉+⚔+🫧',
      color: '#c084fc',
      modes: ['sky', 'ground', 'water'],
      desc: '3층 풀 오픈월드 · 화면 위치에 따라 하늘/지상/수중 모든 모드 자동 전환'
    }
  };

  const MODE_META = {
    ground: { icon: '⚔', label: '지상 액션', color: '#ffd86b' },
    sky:    { icon: '🐉', label: '하늘 슈팅', color: '#7ef2ff' },
    water:  { icon: '🫧', label: '수중 유영', color: '#60a5fa' }
  };

  // 6 Open-World Specs (W3 replaced with Sandstorm Pharaoh Necropolis — "모래폭풍 왕릉")
  const OPEN_WORLD_SPECS = [
    {
      worldId: 1,
      code: 'OW-1',
      name: '악마성 오픈월드',
      subtitle: 'Castle of the Blood Eclipse — Seamless World',
      format: 'ground_water',
      seed: 1401,
      theme: 'cathedral',
      bgKey: 'bg_stage1',
      bgm: 'stage1',
      bossBgm: 'boss_final',
      bossType: 'malakor',
      bossName: '사도 군주 말라코르 (MALAKOR)',
      bossMaxHp: 140,
      bossPhases: 3,
      bossLayer: 'ground',
      exitLayer: 'water',
      rewardPet: 'belli',
      pal: {
        skyTop: '#12030a', skyBot: '#6b1426', mid: '#2a0d1c', deep: '#0a0207',
        ground: '#4b3b57', grass: '#a3243b', rock: '#22182b',
        water: 'rgba(170, 25, 50, 0.50)', waterEdge: 'rgba(255, 140, 165, 0.65)',
        cloud: '#6b455a', accent: '#ff4d6d', sil: '#1b0912'
      },
      sil: 'castle',
      stars: true,
      layers: {
        ground: ['고딕 성곽 · 2층 성벽 회랑', '성벽 발판을 오르며 상점·성소·파괴벽 탐색'],
        water:  ['피의 해자 · 심층 지하 수로', '깊은 2단 수중 동굴과 숨겨진 해자 보물실 탐색']
      },
      foePools: {
        ground: ['imp', 'ghoul', 'skeleton', 'cultist', 'shield_templar', 'brute'],
        water:  ['abyss_jelly', 'blood_angler', 'w3_eel', 'w3_siren']
      },
      introQuote: '노팡: "악마성 전체가 하나의 거대한 미궁으로 열렸다! 성곽과 피의 해자 깊숙한 곳까지 탐색하자!"',
      clearQuote: '노팡: "말라코르를 쓰러뜨리고 피의 해자 출구를 열었다! 다음 세계로 나아가자!"'
    },
    {
      worldId: 2,
      code: 'OW-2',
      name: '용의 창공 오픈월드',
      subtitle: 'Skyrealm of the Storm Wyrm — Seamless World',
      format: 'ground_sky',
      seed: 1402,
      theme: 'storm_sky',
      bgKey: 'bg_world2_sky',
      bgm: 'world2_sky',
      bossBgm: 'boss_mid',
      bossType: 'azrakal',
      bossName: '천둥날개 고룡 아즈라칼 (AZRAKAL)',
      bossMaxHp: 155,
      bossPhases: 3,
      bossLayer: 'sky',
      exitLayer: 'ground',
      rewardPet: 'zephyr',
      pal: {
        skyTop: '#0b1a3a', skyBot: '#4f86c6', mid: '#22324a', deep: '#101826',
        ground: '#5b6b7a', grass: '#9be3ff', rock: '#2a3442',
        water: 'rgba(80, 160, 230, 0.45)', waterEdge: 'rgba(180, 235, 255, 0.65)',
        cloud: '#e6f2ff', accent: '#7ef2ff', sil: '#1d3150'
      },
      sil: 'peaks',
      stars: false,
      layers: {
        sky:    ['2단 폭풍 구름 공역', '바람 기둥을 타고 와이번 탑승 — 구름섬과 뇌운 편대 격추'],
        ground: ['부유 섬 · 천공 신전 · 봉인 석실', '지상 액션과 파괴벽 너머 비밀 석실 탐색']
      },
      foePools: {
        sky:    ['storm_wyvern', 'sky_lancer', 'w2_wyrmling', 'w2_harpy', 'thunder_turret'],
        ground: ['w2_gargoyle', 'w2_zealot', 'shield_templar', 'brute']
      },
      introQuote: '노팡: "바람 기둥을 타고 창공으로 솟아오르면 와이번 슈팅 모드로 전환된다! 고룡 아즈라칼을 찾아내자!"',
      clearQuote: '노팡: "창공의 폭풍이 잠잠해졌다. 천공 신전의 출구가 빛나고 있어!"'
    },
    {
      worldId: 3,
      code: 'OW-3',
      name: '모래폭풍 왕릉 오픈월드',
      subtitle: 'Sandstorm Pharaoh Necropolis — NEW 3-Layer World',
      format: 'sky_ground_water',
      seed: 1403,
      theme: 'desert_tomb',
      bgKey: 'bg_stage2',
      bgm: 'world3_sea',
      bossBgm: 'boss_mid',
      bossType: 'morgoth',
      bossName: '전갈 파라오 세케트 (SEKHET)',
      bossMaxHp: 170,
      bossPhases: 3,
      bossLayer: 'ground',
      exitLayer: 'water',
      rewardPet: 'coral',
      pal: {
        skyTop: '#2a1405', skyBot: '#d99848', mid: '#4a2e14', deep: '#140a03',
        ground: '#c9964e', grass: '#f3d08a', rock: '#5a3a1c',
        water: 'rgba(32, 168, 168, 0.48)', waterEdge: 'rgba(130, 245, 235, 0.72)',
        cloud: '#d4a36a', accent: '#fcd34d', sil: '#6e4219'
      },
      sil: 'pyramids',
      stars: false,
      layers: {
        sky:    ['모래폭풍 상공', '스카라브 떼와 모래 와이번을 격추하는 공중 슈팅'],
        ground: ['사구와 피라미드 왕릉', '고대 사막 유적·파괴 가능한 무덤 언덕 탐색'],
        water:  ['지하 오아시스 수맥', '피라미드 아래 비취빛 지하 수로 유영과 보물실']
      },
      foePools: {
        sky:    ['gargoyle', 'blood_bat', 'w2_harpy', 'w4_hellbat'],
        ground: ['skeleton', 'ghoul', 'cultist', 'w5_beetle', 'brute'],
        water:  ['abyss_jelly', 'w3_eel', 'w3_puffer', 'blood_angler']
      },
      introQuote: '노팡: "하늘·지상·지하 오아시스까지 3층이 모두 열린 모래폭풍 왕릉! 파라오 세케트를 찾아 봉인을 풀자!"',
      clearQuote: '노팡: "파라오의 저주가 풀렸다! 지하 오아시스 수맥의 출구로 다음 세계로 향하자!"'
    },
    {
      worldId: 4,
      code: 'OW-4',
      name: '태엽 대장간 오픈월드',
      subtitle: 'Clockwork Hellforge — Seamless World',
      format: 'ground_sky',
      seed: 1404,
      theme: 'hellforge',
      bgKey: 'bg_world4_forge',
      bgm: 'world4_forge',
      bossBgm: 'boss_mid',
      bossType: 'hephaisto',
      bossName: '태엽 대장장이 헤파이스토 (HEPHAISTO)',
      bossMaxHp: 185,
      bossPhases: 3,
      bossLayer: 'ground',
      exitLayer: 'sky',
      rewardPet: 'spark',
      pal: {
        skyTop: '#1a0d05', skyBot: '#a2481c', mid: '#2b1a10', deep: '#140b05',
        ground: '#6b4a2e', grass: '#f59e0b', rock: '#2e2117',
        water: 'rgba(70, 200, 190, 0.40)', waterEdge: 'rgba(180, 240, 230, 0.60)',
        cloud: '#7a5a42', accent: '#ffb347', sil: '#26150b'
      },
      sil: 'gears',
      stars: false,
      layers: {
        sky:    ['증기 비행선 항로 상공', '상승 증기 기둥을 타고 비행선 함대·포탑과 공중전'],
        ground: ['톱니 공장 라인 · 용광로 갱도', '기계 대장간과 파괴 가능한 보일러 석실 탐색']
      },
      foePools: {
        sky:    ['w4_hellbat', 'thunder_turret', 'w2_wisp', 'gargoyle'],
        ground: ['clockwork_saw', 'slag_bomber', 'forge_golem', 'w4_cinder_imp', 'w4_automaton', 'w4_salamander']
      },
      introQuote: '노팡: "거대한 증기 기둥이 하늘 항로로 이어져 있다! 대장간과 상공을 넘나들며 헤파이스토를 찾아라!"',
      clearQuote: '노팡: "태엽 대장간의 폭주가 멈췄다! 하늘 비행선 도킹 출구로 탈출하자!"'
    },
    {
      worldId: 5,
      code: 'OW-5',
      name: '서리 설원 오픈월드',
      subtitle: 'Frostbitten Necropolis — Seamless World',
      format: 'ground_water',
      seed: 1405,
      theme: 'frost_necropolis',
      bgKey: 'bg_world5_frost',
      bgm: 'world5_frost',
      bossBgm: 'boss_mid',
      bossType: 'bergar',
      bossName: '서리 리치 왕 베르가르 (BERGAR)',
      bossMaxHp: 198,
      bossPhases: 3,
      bossLayer: 'water',
      exitLayer: 'ground',
      rewardPet: 'glaci',
      pal: {
        skyTop: '#06121f', skyBot: '#3b6b8f', mid: '#1a2a3a', deep: '#050b14',
        ground: '#9fb8cc', grass: '#e2f4ff', rock: '#2d3e52',
        water: 'rgba(90, 185, 255, 0.46)', waterEdge: 'rgba(205, 245, 255, 0.72)',
        cloud: '#dbeafe', accent: '#a5f3fc', sil: '#132235'
      },
      sil: 'pines',
      stars: true,
      layers: {
        ground: ['설원 망자 묘지 · 빙산 능선', '오로라 아래 설원과 얼음 절벽을 누비는 고딕 액션'],
        water:  ['빙하 아래 심층 얼음 호수', '얼음 천장 아래 2단 수중 해구와 심연 보스방 탐색']
      },
      foePools: {
        ground: ['w5_draugr', 'w5_direwolf', 'w5_spider', 'w5_lich', 'frost_wendigo'],
        water:  ['abyss_jelly', 'w3_eel', 'frost_wraith', 'w3_puffer']
      },
      introQuote: '노팡: "빙하 아래로 거대한 얼음 호수가 펼쳐져 있다! 서리 리치 왕은 심층 수중 동굴에 숨어 있어!"',
      clearQuote: '노팡: "얼어붙은 심연이 정화되었다! 설원 출구에서 마지막 성좌로 향하자!"'
    },
    {
      worldId: 6,
      code: 'OW-6',
      name: '공허의 성좌 오픈월드',
      subtitle: 'Astral Void Citadel — Final 3-Layer World',
      format: 'sky_ground_water',
      seed: 1406,
      theme: 'astral_void',
      bgKey: 'bg_world6_void',
      bgm: 'world6_void',
      bossBgm: 'boss_final',
      bossType: 'astral',
      bossName: '공허의 군주 아스트랄 (ASTRAL ECLIPSE)',
      bossMaxHp: 225,
      bossPhases: 3,
      bossLayer: 'sky',
      exitLayer: 'ground',
      rewardPet: null,
      pal: {
        skyTop: '#02010a', skyBot: '#2a1660', mid: '#140a2e', deep: '#030110',
        ground: '#3b2f63', grass: '#c084fc', rock: '#1a1433',
        water: 'rgba(130, 82, 255, 0.44)', waterEdge: 'rgba(216, 180, 254, 0.72)',
        cloud: '#4c3a8a', accent: '#c084fc', sil: '#110a26'
      },
      sil: 'spires',
      stars: true,
      layers: {
        sky:    ['성좌 우주 공간', '운석 지대와 공허 탄막을 돌파하는 최종 공중 슈팅'],
        ground: ['부유 공허 성채', '흑요석 회랑과 성소·상점을 잇는 지상 결전'],
        water:  ['공허의 바다', '무중력 감각의 심층 유영과 숨겨진 별의 제단']
      },
      foePools: {
        sky:    ['astral_orbiter', 'w6_blade', 'storm_wyvern', 'w2_wisp'],
        ground: ['void_blinker', 'void_archon', 'w6_crawler', 'w6_archer', 'w6_hound', 'w6_priest'],
        water:  ['astral_orbiter', 'abyss_jelly', 'w3_siren', 'w6_blade']
      },
      introQuote: '노팡: "최후의 성좌 오픈월드! 하늘·지상·공허의 바다를 모두 누비며 공허의 군주를 격파하자!"',
      clearQuote: '노팡: "모든 일식이 걷히고 여명이 돌아왔다! 세라피나 공주님, 무사히 구출했습니다!"'
    }
  ];

  function makeRng(seed) {
    let s = ((seed * 2654435761) >>> 0) || 1;
    return () => {
      s ^= s << 13; s >>>= 0;
      s ^= s >>> 17;
      s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    };
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // Build full playable stage object compatible with SuperNopangGame.loadStage()
  function buildOpenWorldStage(spec) {
    const R = makeRng(spec.seed);
    const fmt = spec.format;
    const hasSky = fmt !== 'ground_water';
    const hasWater = fmt !== 'ground_sky';
    const W = 200;
    const H = fmt === 'sky_ground_water' ? 72 : 60;
    const SKY = fmt === 'ground_sky' ? 30 : (fmt === 'sky_ground_water' ? 22 : 0);
    const CAV = fmt === 'ground_water' ? 30 : (fmt === 'sky_ground_water' ? 47 : H);
    const fogCell = 4;

    const grid = Array.from({ length: H }, () => Array(W).fill(0));
    const gBase = fmt === 'ground_water' ? 19 : (fmt === 'ground_sky' ? 39 : 25);
    const gSpan = fmt === 'ground_water' ? 7 : (fmt === 'ground_sky' ? 7 : 9);
    const nCtrl = Math.ceil(W / 12) + 2;
    const ctrl = [];
    for (let i = 0; i < nCtrl; i++) ctrl.push(gBase + Math.floor(R() * gSpan));
    const h = new Array(W);
    for (let x = 0; x < W; x++) {
      const i = Math.floor(x / 12);
      const f = (x % 12) / 12;
      const sm = (1 - Math.cos(f * Math.PI)) / 2;
      h[x] = Math.round(ctrl[i] * (1 - sm) + ctrl[i + 1] * sm);
    }
    const startH = gBase + 4;
    for (let x = 0; x < 14; x++) h[x] = startH;

    // Lakes connecting Surface -> Deep Underwater Cavern
    const lakes = hasWater ? [34, 88, 146].map(b => ({ x: b + Math.floor(R() * 6), w: 6 })) : [];
    lakes.forEach((L, li) => {
      const ex = li === 1 ? 8 : 2;
      let lv = 0;
      for (let x = L.x - 2; x < L.x + L.w + ex; x++) lv = Math.max(lv, h[x]);
      for (let x = L.x - 2; x < L.x + L.w + ex; x++) h[x] = lv;
      L.h = lv;
    });

    // Right Boss/Exit plateau
    const plat = h[W - 24];
    for (let x = W - 24; x < W; x++) h[x] = plat;

    const isLakeX = x => lakes.some(L => x >= L.x - 3 && x < L.x + L.w + 3);
    // Wind Geyser Columns (Tile 9) connecting Surface -> Sky Shooting Zone
    const geysers = hasSky
      ? [18, 64, 120, W - 34].map(b => {
          let x = b + Math.floor(R() * 4);
          while (isLakeX(x) || isLakeX(x + 1)) x++;
          return x;
        })
      : [];
    const isUpCol = x => geysers.some(gx => x >= gx - 2 && x <= gx + 3);
    for (const gx of geysers) {
      const v = Math.max(h[gx], h[gx + 1]);
      h[gx] = v; h[gx + 1] = v;
    }

    // Secret 1 ground mound anchor
    let mx = 50;
    while (isUpCol(mx) || isUpCol(mx + 4) || isLakeX(mx) || isLakeX(mx + 4)) mx++;
    const mh = h[mx];
    for (let x = mx - 1; x <= mx + 5; x++) h[x] = mh;

    // Smooth ground cliffs (max 2-tile step so Nopang can traverse entire ground smoothly without getting stuck)
    const prot = new Uint8Array(W);
    for (let x = 0; x < 14; x++) prot[x] = 1;
    for (let x = W - 24; x < W; x++) prot[x] = 1;
    for (let x = mx - 1; x <= mx + 5; x++) prot[x] = 1;
    lakes.forEach((L, li) => {
      const ex = li === 1 ? 8 : 2;
      for (let x = L.x - 2; x < L.x + L.w + ex; x++) prot[x] = 1;
    });
    geysers.forEach(gx => { prot[gx] = 1; prot[gx + 1] = 1; });
    for (let pass = 0; pass < 12; pass++) {
      for (let x = 1; x < W; x++) if (!prot[x]) h[x] = clamp(h[x], h[x - 1] - 2, h[x - 1] + 2);
      for (let x = W - 2; x >= 0; x--) if (!prot[x]) h[x] = clamp(h[x], h[x + 1] - 2, h[x + 1] + 2);
    }

    // Fill base grid (0=air, 1=ground_top, 2=rock, 12=water)
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        if (y >= H - 1) grid[y][x] = 2;
        else if (hasWater && y >= CAV) grid[y][x] = 12;
        else if (y > h[x]) grid[y][x] = 2;
        else if (y === h[x]) grid[y][x] = 1;
        else grid[y][x] = 0;
      }
    }

    // Carve underwater caverns & lake shafts (Tile 12 = Water)
    const swimMidY = fmt === 'ground_water' ? 40 : 57;
    const swimLowY = fmt === 'ground_water' ? 51 : 57;
    if (hasWater) {
      for (let x = 0; x < W; x++) {
        const c = Math.floor(R() * 3);
        for (let y = CAV; y < CAV + c; y++) grid[y][x] = 2;
        const f = Math.floor(R() * 3);
        for (let y = H - 2 - f; y < H - 1; y++) grid[y][x] = 2;
      }
      const rockCount = fmt === 'ground_water' ? 58 : 42;
      for (let i = 0; i < rockCount; i++) {
        const cx = 4 + Math.floor(R() * (W - 8));
        const band = fmt === 'ground_water' ? Math.floor(R() * 3) : (R() < 0.5 ? 0 : 2);
        const cy = band === 0 ? CAV + 2 + Math.floor(R() * 4)
          : band === 1 ? CAV + 13 + Math.floor(R() * 4)
          : H - 4 - Math.floor(R() * 4);
        const rad = 1.5 + R() * 2.5;
        for (let y = Math.floor(cy - rad); y <= cy + rad; y++) {
          for (let x = Math.floor(cx - rad); x <= cx + rad; x++) {
            if (x < 0 || x >= W || y < CAV || y >= H) continue;
            if (Math.abs(y - swimMidY) <= 2 || (fmt === 'ground_water' && Math.abs(y - swimLowY) <= 2)) continue;
            // Keep right boss/exit underwater area spacious
            if (x >= W - 26 && Math.abs(y - swimMidY) <= 5) continue;
            if ((x - cx) ** 2 + (y - cy) ** 2 <= rad * rad) grid[y][x] = 2;
          }
        }
      }
      for (const L of lakes) {
        for (let x = L.x; x < L.x + L.w; x++) {
          for (let y = L.h; y <= swimMidY + 1; y++) grid[y][x] = 12;
        }
      }
    }

    // Wind Geysers (Tile 9)
    for (const gx of geysers) {
      for (const x of [gx, gx + 1]) {
        for (let y = h[x] - 1; y >= Math.max(2, SKY - 7); y--) {
          if (grid[y][x] === 0) grid[y][x] = 9;
        }
      }
    }

    // Sky Islands (Tile 6 one-way) OR Multi-tier Ground Ledges (ground_water)
    const islands = [];
    if (hasSky) {
      const targetIslands = fmt === 'ground_sky' ? 14 : 9;
      const maxIY = fmt === 'ground_sky' ? 23 : 16;
      let tries = 0;
      while (islands.length < targetIslands && tries < 400) {
        tries++;
        const ix = 12 + Math.floor(R() * (W - 56));
        const iy = 6 + Math.floor(R() * (maxIY - 6));
        const iw = 4 + Math.floor(R() * 4);
        let ok = true;
        for (let x = ix - 1; x < ix + iw + 1; x++) if (isUpCol(x)) ok = false;
        for (const I of islands) if (Math.abs(I.x - ix) < 11 && Math.abs(I.y - iy) < 5) ok = false;
        if (!ok) continue;
        for (let x = ix; x < ix + iw; x++) grid[iy][x] = 6;
        islands.push({ x: ix, y: iy, w: iw });
      }
      islands.sort((a, b) => a.x - b.x);
    } else {
      // ground_water: jumpable elevated stone ledges (2 tiers, stays in ground action mode!)
      for (const bx of [18, 56, 76, 114, 132, 166]) {
        if (isLakeX(bx) || isLakeX(bx + 5)) continue;
        const py = h[bx] - 3;
        if (py > 4) {
          for (let x = bx; x < bx + 5; x++) grid[py][x] = 6;
          islands.push({ x: bx, y: py, w: 5 });
        }
        if (py > 8) {
          for (let x = bx + 2; x < bx + 6; x++) grid[py - 3][x] = 6;
          islands.push({ x: bx + 2, y: py - 3, w: 4 });
        }
      }
    }

    // Breakable Hidden Rooms (Tile 3 -> shatters to Air 0 or Water 12) + Chests + Secrets
    const breakFillMap = {};
    const secrets = [];
    const chests = [];
    const setBreak = (tx, ty, fillTile) => {
      if (tx < 1 || tx >= W - 1 || ty < 1 || ty >= H - 1) return;
      grid[ty][tx] = 3;
      breakFillMap[`${tx},${ty}`] = fillTile;
    };

    // Secret 1 (All formats): Ground Cracked Mound
    for (let i = 0; i < 5; i++) setBreak(mx + i, mh - 3, 0);
    for (const y of [mh - 2, mh - 1]) { setBreak(mx, y, 0); setBreak(mx + 4, y, 0); }
    chests.push({ x: (mx + 2.5) * TS, y: mh * TS, gold: 120, secretIdx: 0 });
    secrets.push({ id: 'sec_ground', label: '금 간 무덤 언덕', tx: mx + 2, ty: mh - 2, x: (mx + 2.5) * TS, y: (mh - 1.5) * TS, found: false, opened: false });

    if (hasWater) {
      // Secret 2: Lake 2 side pocket
      const L2 = lakes[1], bx = L2.x + L2.w, py = L2.h + 5;
      for (let y = py; y < py + 3; y++) {
        for (let x = bx + 1; x <= bx + 5; x++) grid[y][x] = 12;
        setBreak(bx, y, 12);
      }
      const idx2 = secrets.length;
      chests.push({ x: (bx + 3.5) * TS, y: (py + 3) * TS, gold: 140, secretIdx: idx2 });
      secrets.push({ id: 'sec_lake', label: '수로 벽 뒤 동굴', tx: bx + 3, ty: py + 1, x: (bx + 3.5) * TS, y: (py + 1.5) * TS, found: false, opened: false });

      // Secret 3: Cavern ceiling crack pocket
      let px = 112;
      while (isLakeX(px) || isLakeX(px + 5)) px++;
      for (let y = CAV - 5; y <= CAV - 2; y++) for (let x = px; x <= px + 5; x++) grid[y][x] = 12;
      for (let x = px + 1; x <= px + 4; x++) {
        setBreak(x, CAV - 1, 12);
        for (let y = CAV; y <= CAV + 2; y++) grid[y][x] = 12;
      }
      const idx3 = secrets.length;
      chests.push({ x: (px + 2.5) * TS, y: (CAV - 2) * TS, gold: 150, secretIdx: idx3 });
      secrets.push({ id: 'sec_cavern', label: '수중 천장 균열 동굴', tx: px + 2, ty: CAV - 3, x: (px + 2.5) * TS, y: (CAV - 3) * TS, found: false, opened: false });
    }

    if (hasSky) {
      // Hidden high sky island
      let hx = 96;
      while (isUpCol(hx) || isUpCol(hx + 5)) hx++;
      for (let x = hx; x < hx + 5; x++) grid[4][x] = 6;
      const idxS = secrets.length;
      chests.push({ x: (hx + 2.5) * TS, y: 4 * TS, gold: 150, secretIdx: idxS });
      secrets.push({ id: 'sec_sky', label: '구름 위 비밀 섬', tx: hx + 2, ty: 3, x: (hx + 2.5) * TS, y: 3 * TS, found: false, opened: false });
    }

    if (fmt === 'ground_sky') {
      // Secret 3: High sky cloud fortress (right)
      let sx2 = 148;
      while (isUpCol(sx2) || isUpCol(sx2 + 5)) sx2++;
      for (let x = sx2; x < sx2 + 5; x++) grid[6][x] = 6;
      const idxF = secrets.length;
      chests.push({ x: (sx2 + 2.5) * TS, y: 6 * TS, gold: 160, secretIdx: idxF });
      secrets.push({ id: 'sec_sky2', label: '고공 구름 요새', tx: sx2 + 2, ty: 5, x: (sx2 + 2.5) * TS, y: 5 * TS, found: false, opened: false });

      // Secret 4: Ground sealed stone vault
      let ux = 104;
      while (isUpCol(ux) || isUpCol(ux + 5)) ux++;
      const uh = h[ux];
      for (let x = ux - 1; x <= ux + 5; x++) { if (h[x] > uh) h[x] = uh; }
      for (let i = 0; i < 5; i++) setBreak(ux + i, uh - 3, 0);
      for (const y of [uh - 2, uh - 1]) { setBreak(ux, y, 0); setBreak(ux + 4, y, 0); }
      for (let x = ux + 1; x <= ux + 3; x++) { grid[uh - 2][x] = 0; grid[uh - 1][x] = 0; }
      const idxV = secrets.length;
      chests.push({ x: (ux + 2.5) * TS, y: uh * TS, gold: 150, secretIdx: idxV });
      secrets.push({ id: 'sec_vault', label: '지상 봉인 석실', tx: ux + 2, ty: uh - 2, x: (ux + 2.5) * TS, y: (uh - 1.5) * TS, found: false, opened: false });
    } else if (fmt === 'ground_water') {
      // Secret 4: Deep underwater trench vault
      const dx = 128, dy = swimLowY;
      for (let y = dy - 1; y <= dy + 1; y++) for (let x = dx; x <= dx + 5; x++) grid[y][x] = 12;
      for (let y = dy - 1; y <= dy + 1; y++) setBreak(dx, y, 12);
      const idxD = secrets.length;
      chests.push({ x: (dx + 3.5) * TS, y: (dy + 2) * TS, gold: 170, secretIdx: idxD });
      secrets.push({ id: 'sec_deep', label: '심해 해구 봉인실', tx: dx + 3, ty: dy, x: (dx + 3.5) * TS, y: (dy + 0.5) * TS, found: false, opened: false });
    }

    const okGround = x => !isLakeX(x) && !isUpCol(x) && !(x >= mx - 2 && x <= mx + 6) && (fmt !== 'ground_sky' || !(x >= 102 && x <= 112));
    const safeG = x => { let xx = x; while (!okGround(xx) && xx < W - 6) xx++; return xx; };

    // Regular Treasure Chests across all active layers
    islands.forEach((I, i) => {
      if (i % 2 === 0) chests.push({ x: (I.x + 1.5) * TS, y: I.y * TS, gold: 55 });
    });
    [28, 80, 136].forEach(x => {
      const gx = safeG(x);
      chests.push({ x: (gx + 0.5) * TS, y: h[gx] * TS, gold: 60 });
    });
    if (hasWater) {
      [62, 128, 168].forEach(x => {
        chests.push({ x: (x + 0.5) * TS, y: (swimMidY + 3) * TS, gold: 70 });
      });
    }

    // Doors (Shops), Shrines, and Multi-Checkpoints
    const d1 = safeG(9), d2 = safeG(104);
    const doors = [
      { x: (d1 + 0.5) * TS, y: h[d1] * TS, type: 'blacksmith', label: '고도의 대장간' },
      { x: (d2 + 0.5) * TS, y: h[d2] * TS, type: 'tavern', label: '방랑 여관' }
    ];
    const s1 = safeG(74), s2 = safeG(140);
    const shrines = [
      { x: (s1 + 0.5) * TS, y: h[s1] * TS, type: 'frenzy', label: '광란의 성소' },
      { x: (s2 + 0.5) * TS, y: h[s2] * TS, type: 'heal', label: '치유의 성소' }
    ];
    const checkpoints = [6, 58, 114, 162].map((cx, i) => {
      const gx = safeG(cx);
      return { id: i, x: (gx + 0.5) * TS, y: h[gx] * TS, label: `체크포인트 ${i + 1}`, active: i === 0 };
    });

    // Coins trail across islands, ground, and underwater
    const coins = [];
    islands.forEach(I => {
      for (let i = 0; i < Math.min(3, I.w); i++) coins.push([I.x + i, Math.max(1, I.y - 2)]);
    });
    for (let x = 14; x < W - 26; x += 9) {
      if (okGround(x)) { coins.push([x, h[x] - 2]); coins.push([x + 1, h[x] - 2]); }
    }
    if (hasWater) {
      for (let x = 22; x < W - 22; x += 11) {
        if (grid[swimMidY][x] === 12) coins.push([x, swimMidY]);
      }
    }

    // Question blocks on surface for classic Mario-Wonder tactile feel
    [15, 42, 92, 130].forEach(qx => {
      const gx = safeG(qx);
      if (h[gx] > 5 && grid[h[gx] - 3][gx] === 0) grid[h[gx] - 3][gx] = (qx % 2 === 0 ? 4 : 5);
    });

    // Boss & Exit Placement (2-axis coordinates!)
    const placeLayerPt = (layer, tx) => {
      if (layer === 'sky') {
        const ty = Math.max(7, Math.floor(SKY * 0.44));
        return { tx, ty, x: (tx + 0.5) * TS, y: ty * TS, layer };
      }
      if (layer === 'water') {
        return { tx, ty: swimMidY, x: (tx + 0.5) * TS, y: (swimMidY + 1) * TS, layer };
      }
      return { tx, ty: h[tx], x: (tx + 0.5) * TS, y: h[tx] * TS, layer: 'ground' };
    };

    const bossPt = placeLayerPt(spec.bossLayer, W - 10);
    const exitPt = placeLayerPt(spec.exitLayer, W - 26);

    // Ensure Boss Arena is cleanly carved and platformed
    const arenaMinX = (W - 22) * TS;
    const arenaMaxX = (W - 2) * TS;
    let arenaMinY, arenaMaxY, bossFloorY;
    if (spec.bossLayer === 'sky') {
      arenaMinY = 1 * TS;
      arenaMaxY = Math.max(13, SKY - 1) * TS;
      bossFloorY = arenaMaxY - 1 * TS;
      // Clear obstacles inside sky boss arena
      for (let ty = 2; ty < SKY - 1; ty++) for (let tx = W - 22; tx < W - 1; tx++) if (grid[ty][tx] === 6) grid[ty][tx] = 0;
    } else if (spec.bossLayer === 'water') {
      arenaMinY = Math.max(CAV, swimMidY - 6) * TS;
      arenaMaxY = Math.min(H - 1, swimMidY + 6) * TS;
      bossFloorY = arenaMaxY - 0.5 * TS;
      for (let ty = Math.max(CAV + 1, swimMidY - 5); ty < Math.min(H - 2, swimMidY + 5); ty++) {
        for (let tx = W - 22; tx < W - 2; tx++) grid[ty][tx] = 12;
      }
    } else {
      bossFloorY = h[W - 10] * TS;
      arenaMinY = Math.max(hasSky ? SKY * TS : 0, bossFloorY - 11 * TS);
      arenaMaxY = Math.min(H * TS, bossFloorY + 2 * TS);
      // 2 tactical mid platforms in ground boss arena
      const pty = Math.max(3, h[W - 10] - 3);
      [W - 18, W - 17, W - 16, W - 8, W - 7, W - 6].forEach(tx => { if (grid[pty][tx] === 0) grid[pty][tx] = 6; });
    }

    // Enemies across active layers
    const enemies = [];
    const pick = arr => arr[Math.floor(R() * arr.length) % arr.length];
    if (hasSky && spec.foePools.sky) {
      const cnt = fmt === 'ground_sky' ? 28 : 20;
      for (let i = 0; i < cnt; i++) {
        const tx = 14 + Math.floor(R() * (W - 42));
        const ty = 4 + Math.floor(R() * Math.max(4, SKY - 7));
        if (grid[ty][tx] !== 0) continue;
        enemies.push({ type: pick(spec.foePools.sky), x: tx, y: ty, openLayer: 'sky' });
      }
    }
    if (spec.foePools.ground) {
      const cnt = fmt === 'sky_ground_water' ? 20 : 24;
      for (let i = 0; i < cnt; i++) {
        const tx = 16 + Math.floor(R() * (W - 44));
        if (!okGround(tx)) continue;
        enemies.push({ type: pick(spec.foePools.ground), x: tx, y: h[tx] - 1, openLayer: 'ground' });
      }
    }
    if (hasWater && spec.foePools.water) {
      const cnt = fmt === 'ground_water' ? 26 : 18;
      for (let i = 0; i < cnt; i++) {
        const tx = 10 + Math.floor(R() * (W - 38));
        const ty = CAV + 3 + Math.floor(R() * Math.max(4, H - CAV - 6));
        if (grid[ty][tx] !== 12) continue;
        enemies.push({ type: pick(spec.foePools.water), x: tx, y: ty, openLayer: 'water' });
      }
    }

    // Star Shard placed in a rewarding elevated/hidden area
    const shardPt = hasSky && islands.length
      ? { x: (islands[Math.floor(islands.length / 2)].x + 2) * TS, y: (islands[Math.floor(islands.length / 2)].y - 1.5) * TS }
      : { x: 96 * TS, y: (swimMidY - 1) * TS };

    return {
      id: 100 + spec.worldId,
      isOpenWorld: true,
      worldId: spec.worldId,
      stageNum: 0,
      code: spec.code,
      name: spec.name,
      subtitle: spec.subtitle,
      scrollMode: 'open',
      stageMode: 'open_world',
      theme: spec.theme,
      bgKey: spec.bgKey,
      bgm: spec.bgm,
      mechanic: 'open_world',
      mechanicHint: `${FORMAT_META[fmt].short} ${FORMAT_META[fmt].label} · M키 전체지도`,
      enemyHpScale: 1 + (spec.worldId - 1) * 0.22,
      timeLimit: 999, // Generous exploration timer (no time pressure!)
      noTimeLimit: true,
      width: W,
      height: H,
      grid,
      movingPlatforms: [],
      shooterRings: [],
      gravityGates: [],
      risingHazard: false,
      shopMaxTier: { sword: 3, shield: 3, armor: 3, boots: 3 },
      introQuote: spec.introQuote,
      clearQuote: spec.clearQuote,
      spawn: { x: 4 * TS, y: (h[4] - 2) * TS },
      doors,
      shrines,
      chests,
      coins,
      enemies,
      checkpoints,
      secrets,
      breakFillMap,
      starShard: {
        id: `ow_star_${spec.worldId}`,
        x: shardPt.x,
        y: shardPt.y,
        whisper: `세라피나 (잔향): "${spec.name}의 숨겨진 은빛 별을 찾았구나! 지도 곳곳의 비밀도 놓치지 마."`
      },
      hasBoss: true,
      isFinalWorldBoss: true,
      bossType: spec.bossType,
      bossName: spec.bossName,
      bossMaxHp: spec.bossMaxHp,
      bossPhases: spec.bossPhases,
      bossBgm: spec.bossBgm,
      bossRewardGold: 140 + spec.worldId * 20,
      bossRewardScore: 2500 + spec.worldId * 400,
      rewardPet: spec.rewardPet,
      bossLayer: spec.bossLayer,
      bossSpawn: { x: bossPt.x, y: bossPt.y },
      bossArenaMinX: arenaMinX,
      bossArenaMaxX: arenaMaxX,
      bossArenaMinY: arenaMinY,
      bossArenaMaxY: arenaMaxY,
      bossArenaFloorY: bossFloorY,
      bossTriggerRect: {
        x: arenaMinX,
        y: arenaMinY,
        w: arenaMaxX - arenaMinX,
        h: arenaMaxY - arenaMinY
      },
      exitLayer: spec.exitLayer,
      exitPoint: exitPt,
      goalRect: {
        x: exitPt.x - TS * 1.1,
        y: exitPt.y - TS * 2.2,
        w: TS * 2.2,
        h: TS * 2.4
      },
      openWorld: {
        format: fmt,
        hasSky,
        hasWater,
        skyLineTile: SKY,
        skyLineY: SKY * TS,
        cavernTile: CAV,
        cavernY: CAV * TS,
        fogCell,
        fogW: Math.ceil(W / fogCell),
        fogH: Math.ceil(H / fogCell),
        pal: spec.pal,
        sil: spec.sil,
        stars: spec.stars,
        layers: spec.layers,
        geysers,
        lakes,
        heightMap: h
      }
    };
  }

  // Persistent Open-World Exploration Store (Fog, Chests, Secrets, Boss/Clear)
  class OpenWorldProgressStore {
    constructor() {
      this.data = this._load();
    }
    _load() {
      try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') return parsed;
        }
      } catch (_) {}
      return { worlds: {} };
    }
    save() {
      try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.data)); } catch (_) {}
    }
    getWorld(worldId) {
      const k = String(worldId);
      if (!this.data.worlds[k]) {
        this.data.worlds[k] = {
          exploredPct: 0,
          exploredCells: [],
          chestsOpened: 0,
          chestsTotal: 0,
          secretsFound: 0,
          secretsTotal: 4,
          bossDefeated: false,
          cleared: false
        };
      }
      return this.data.worlds[k];
    }
    saveSnapshot(worldId, snap) {
      const rec = this.getWorld(worldId);
      Object.assign(rec, snap);
      this.save();
    }
  }

  // Reachability / Format-Integrity Self-Validator (used by QA & Integrity Checklist!)
  function validateAllOpenWorlds() {
    const reports = [];
    for (const spec of OPEN_WORLD_SPECS) {
      const st = buildOpenWorldStage(spec);
      const ow = st.openWorld;
      let waterCount = 0, updraftCount = 0;
      for (let ty = 0; ty < st.height; ty++) {
        for (let tx = 0; tx < st.width; tx++) {
          if (st.grid[ty][tx] === 12) waterCount++;
          if (st.grid[ty][tx] === 9) updraftCount++;
        }
      }
      const formatOk = (ow.hasWater ? waterCount > 500 : waterCount === 0) &&
                       (ow.hasSky ? updraftCount > 40 : updraftCount === 0);
      const bossValid = (st.bossLayer === 'sky' ? ow.hasSky : (st.bossLayer === 'water' ? ow.hasWater : true));
      const exitValid = (st.exitLayer === 'sky' ? ow.hasSky : (st.exitLayer === 'water' ? ow.hasWater : true));
      // Verify every ground column step <= 2 tiles outside lakes
      let maxStep = 0;
      for (let x = 1; x < st.width; x++) {
        const d = Math.abs(ow.heightMap[x] - ow.heightMap[x - 1]);
        if (d > maxStep) maxStep = d;
      }
      reports.push({
        worldId: spec.worldId,
        code: spec.code,
        name: spec.name,
        format: spec.format,
        size: `${st.width}x${st.height}`,
        waterCount,
        updraftCount,
        chests: st.chests.length,
        secrets: st.secrets.length,
        checkpoints: st.checkpoints.length,
        enemies: st.enemies.length,
        maxGroundStep: maxStep,
        ok: formatOk && bossValid && exitValid && st.secrets.length >= 4 && st.chests.length >= 8
      });
    }
    return reports;
  }

  const STAGES = OPEN_WORLD_SPECS.map(buildOpenWorldStage);

  window.NOPANG_OPENWORLD = {
    FORMAT_META,
    MODE_META,
    SPECS: OPEN_WORLD_SPECS,
    STAGES,
    buildOpenWorldStage,
    getStageByWorldId: (worldId) => buildOpenWorldStage(OPEN_WORLD_SPECS.find(s => s.worldId === worldId) || OPEN_WORLD_SPECS[0]),
    OpenWorldProgressStore,
    validateAllOpenWorlds
  };
})();
