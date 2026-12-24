// Super Nopang: Eclipse Wonderland — 4 Handcrafted Stages (3 Horizontal + 1 Vertical Spire) + RPG Gear & Boss Specs (v2.1)
const TILE_SIZE = 64;

const GEAR_CATALOG = {
  swords: [
    { tier: 1, name: '녹슨 단검', atk: 1, range: 64, wave: false, price: 0, desc: '기본 단검' },
    { tier: 2, name: '용병 브로드소드', atk: 2, range: 84, wave: false, price: 55, desc: '공격력 2 / 넓은 사거리' },
    { tier: 3, name: '드래곤슬레이어 대검', atk: 4, range: 106, wave: true, price: 135, desc: '공격력 4 + 검기 파동 발사!' }
  ],
  shields: [
    { tier: 1, name: '나무 버클러', blockChance: 0.65, reflect: false, price: 0, desc: '정면 투사체 65% 방어' },
    { tier: 2, name: '기사 카이트 쉴드', blockChance: 1.0, reflect: false, price: 45, desc: '정면 투사체 100% 완벽 방어' },
    { tier: 3, name: '여명의 이지스', blockChance: 1.0, reflect: true, price: 120, desc: '투사체 반사 + 무적시간 증가!' }
  ],
  armors: [
    { tier: 1, name: '방랑자 망토', maxHp: 6, dmgReduce: 0, price: 0, desc: '최대 체력 6하트' },
    { tier: 2, name: '강철 사슬갑옷', maxHp: 8, dmgReduce: 0.25, price: 60, desc: '최대 체력 8하트 + 피해 경감' },
    { tier: 3, name: '광전사 흑갑주', maxHp: 10, dmgReduce: 0.5, price: 145, desc: '최대 체력 10하트 + 피해 반감!' }
  ],
  boots: [
    { tier: 1, name: '가죽 장화', speed: 325, jump: 690, doubleJump: false, price: 0, desc: '기본 기동력' },
    { tier: 2, name: '신속의 각반', speed: 385, jump: 745, doubleJump: false, price: 50, desc: '이동속도 & 점프력 대폭 상승' },
    { tier: 3, name: '날개 사바톤', speed: 430, jump: 780, doubleJump: true, price: 125, desc: '최고 속도 + 공중 2단 점프 해금!' }
  ]
};

function makeStage1() {
  // Stage 1: Ashen Cathedral Outskirts — Horizontal + Boss Valtor (HP 78 -> Mini-Pet Belli)
  const W = 134, H = 12;
  const grid = Array.from({ length: H }, () => Array(W).fill(0));
  const gaps = [[22, 24], [48, 50], [74, 77], [98, 100]];
  for (let x = 0; x < W; x++) {
    const inGap = gaps.some(([a, b]) => x >= a && x <= b);
    if (!inGap) {
      grid[10][x] = 1;
      grid[11][x] = 2;
    }
  }
  [10, 11, 12].forEach(x => grid[7][x] = 3);
  grid[7][11] = 4;
  grid[4][11] = 5;

  [17, 18, 19].forEach(x => grid[8][x] = 6);
  grid[5][18] = 4;
  [22, 23, 24].forEach(x => grid[8][x] = 6);

  [33, 34, 35].forEach(x => grid[7][x] = 6);
  grid[4][34] = 4;

  [43, 44, 45, 46].forEach(x => grid[8][x] = 3);
  grid[8][44] = 4;
  grid[8][45] = 4;
  grid[5][45] = 5;

  grid[9][55] = 7; grid[9][56] = 7;
  [54, 55, 56, 57].forEach(x => grid[7][x] = 6);

  // Wonder Event #1 zone (x=64..95)
  [66, 67, 68].forEach(x => grid[7][x] = 6);
  [71, 72, 73].forEach(x => grid[5][x] = 6);
  [75, 76, 77, 78].forEach(x => grid[4][x] = 6);
  [81, 82, 83].forEach(x => grid[6][x] = 6);
  [86, 87, 88, 89].forEach(x => grid[4][x] = 6);
  [92, 93, 94].forEach(x => grid[6][x] = 6);

  [103, 104, 105].forEach(x => grid[7][x] = 3);
  grid[7][104] = 5;

  // Stage 1 Boss Arena (tx=112..132) — 2 tactical mid-height platforms + right boundary wall at tx=133
  [117, 118, 119].forEach(x => grid[7][x] = 6);
  [126, 127, 128].forEach(x => grid[7][x] = 6);
  for (let y = 0; y < 10; y++) grid[y][133] = 2;

  return {
    id: 1,
    code: 'STAGE 1',
    name: '잿빛 대성당 외곽',
    subtitle: 'Ashen Cathedral Outskirts',
    scrollMode: 'horizontal',
    theme: 'cathedral',
    bgKey: 'bg_stage1',
    bgm: 'stage1',
    timeLimit: 260,
    width: W,
    height: H,
    grid,
    shopMaxTier: { sword: 2, shield: 2, armor: 1, boots: 1 },
    wonderType: 'low_gravity_rush',
    wonderTitle: '원더 이클립스: 망령의 질주!',
    wonderDesc: '저중력 도약 & 공중 유령 코인 폭풍! 끝지점의 원더 시드를 회수하라!',
    introQuote: '노팡: "붉은 일식이 대성당을 삼켰다... 공주님의 흔적은 대성당 너머로 이어져 있어!"',
    clearQuote: '노팡: "발토르 사제님... 긴 고통은 끝났습니다. 벨리, 나와 함께 지하묘지로 내려가자!"',
    spawn: { x: 3 * TILE_SIZE, y: 8 * TILE_SIZE },
    doors: [
      { x: 30 * TILE_SIZE, y: 10 * TILE_SIZE, type: 'blacksmith', label: '고도의 대장간' },
      { x: 102 * TILE_SIZE, y: 10 * TILE_SIZE, type: 'tavern', label: '방랑 여관' }
    ],
    shrines: [
      { x: 40 * TILE_SIZE, y: 10 * TILE_SIZE, type: 'frenzy', label: '광란의 성소' },
      { x: 109 * TILE_SIZE, y: 10 * TILE_SIZE, type: 'heal', label: '치유의 성소' }
    ],
    chests: [
      { x: 18 * TILE_SIZE, y: 8 * TILE_SIZE, gold: 30 },
      { x: 56 * TILE_SIZE, y: 7 * TILE_SIZE, gold: 40 },
      { x: 87 * TILE_SIZE, y: 4 * TILE_SIZE, gold: 50 }
    ],
    starShard: {
      id: 'star_shard_1',
      x: 76.2 * TILE_SIZE,
      y: 2.6 * TILE_SIZE,
      whisper: '세라피나 (잔향): "노팡... 살아 있었구나. 내 은빛 별을 따라와 줘... 이 잿빛 밤 너머에서 기다리고 있을게."'
    },
    wonderFlower: { x: 63 * TILE_SIZE, y: 8.5 * TILE_SIZE },
    wonderSeed: { x: 94 * TILE_SIZE, y: 4.5 * TILE_SIZE },
    coins: [
      [8, 8], [9, 8], [13, 6], [14, 6], [15, 6],
      [22, 6], [23, 6], [24, 6],
      [33, 5], [34, 5], [35, 5],
      [49, 6], [50, 6],
      [67, 5], [68, 5], [72, 3], [73, 3], [76, 2], [77, 2], [82, 4], [83, 4], [88, 2], [89, 2],
      [107, 8], [108, 8]
    ],
    enemies: [
      { type: 'imp', x: 14, y: 9 },
      { type: 'ghoul', x: 20, y: 9 },
      { type: 'skeleton', x: 27, y: 9 },
      { type: 'imp', x: 38, y: 9 },
      { type: 'cultist', x: 46, y: 9 },
      { type: 'ghoul', x: 52, y: 9 },
      { type: 'gargoyle', x: 60, y: 5 },
      { type: 'skeleton', x: 69, y: 9 },
      { type: 'gargoyle', x: 78, y: 4 },
      { type: 'imp', x: 84, y: 9 },
      { type: 'cultist', x: 91, y: 9 },
      { type: 'brute', x: 106, y: 9 }
    ],
    hasBoss: true,
    bossType: 'valtor',
    bossName: '재의 종지기 발토르 (VALTOR)',
    bossMaxHp: 78,
    bossPhases: 2,
    bossBgm: 'boss_mid',
    bossRewardGold: 90,
    bossRewardScore: 1500,
    rewardPet: 'belli',
    bossTriggerX: 113 * TILE_SIZE,
    bossArenaMinX: 112 * TILE_SIZE,
    bossArenaMaxX: 132 * TILE_SIZE,
    bossSpawn: { x: 126.5 * TILE_SIZE, y: 10 * TILE_SIZE },
    goalX: 131 * TILE_SIZE
  };
}

function makeStage2() {
  // Stage 2: Blood Catacombs — Horizontal + Boss Morgoth (HP 118 -> Mini-Pet Bony)
  const W = 144, H = 12;
  const grid = Array.from({ length: H }, () => Array(W).fill(0));
  const gaps = [[18, 21], [42, 46], [68, 71], [106, 109]];
  for (let x = 0; x < W; x++) {
    const inGap = gaps.some(([a, b]) => x >= a && x <= b);
    if (!inGap) {
      grid[10][x] = 1;
      grid[11][x] = 2;
    }
  }
  [9, 10, 11, 12].forEach(x => grid[7][x] = 3);
  grid[7][10] = 4; grid[7][11] = 5;
  [18, 19].forEach(x => grid[8][x] = 6);
  [21, 22].forEach(x => grid[7][x] = 6);

  grid[9][28] = 7; grid[9][29] = 7;
  [27, 28, 29, 30].forEach(x => grid[7][x] = 6);
  grid[4][28] = 4; grid[4][29] = 4;

  [43, 44].forEach(x => grid[8][x] = 6);
  [45, 46].forEach(x => grid[6][x] = 6);

  // Wonder Event #2 zone (x=66..102)
  [69, 70].forEach(x => grid[8][x] = 6);
  for (const bx of [76, 82, 88, 94]) {
    grid[9][bx] = 3;
    grid[8][bx] = 3;
    grid[7][bx] = 3;
  }
  [79, 80, 85, 86, 91, 92].forEach(x => grid[6][x] = 4);

  [107, 108].forEach(x => grid[8][x] = 6);
  [114, 115, 116].forEach(x => grid[7][x] = 6);
  grid[7][115] = 5;

  // Stage 2 Boss Arena (tx=122..142) + right wall at tx=143
  [127, 128, 129].forEach(x => grid[7][x] = 6);
  [136, 137, 138].forEach(x => grid[7][x] = 6);
  for (let y = 0; y < 10; y++) grid[y][143] = 2;

  return {
    id: 2,
    code: 'STAGE 2',
    name: '피의 지하묘지',
    subtitle: 'Blood Catacombs',
    scrollMode: 'horizontal',
    theme: 'catacombs',
    bgKey: 'bg_stage2',
    bgm: 'stage2',
    timeLimit: 280,
    width: W,
    height: H,
    grid,
    shopMaxTier: { sword: 2, shield: 2, armor: 2, boots: 2 },
    wonderType: 'berserk_giant',
    wonderTitle: '원더 이클립스: 광전사 노팡의 폭주!',
    wonderDesc: '거대화 + 무적 광전사 오라! 앞을 막는 벽돌과 사도들을 전부 분쇄하며 돌진하라!',
    introQuote: '노팡: "지하묘지 깊은 곳에서 피 냄새와 뼈 부딪히는 소리가 들린다... 여길 지나면 종탑이 있을 거야!"',
    clearQuote: '노팡: "기사단장님, 전우들의 원한은 우리가 함께 갚겠습니다. 하늘로 솟은 통곡의 종탑 문이 열렸어!"',
    spawn: { x: 3 * TILE_SIZE, y: 8 * TILE_SIZE },
    doors: [
      { x: 35 * TILE_SIZE, y: 10 * TILE_SIZE, type: 'blacksmith', label: '지하 대장간' },
      { x: 56 * TILE_SIZE, y: 10 * TILE_SIZE, type: 'arcane', label: '지하 비술상' }
    ],
    shrines: [
      { x: 51 * TILE_SIZE, y: 10 * TILE_SIZE, type: 'heal', label: '치유의 성소' },
      { x: 112 * TILE_SIZE, y: 10 * TILE_SIZE, type: 'frenzy', label: '광란의 성소' },
      { x: 119 * TILE_SIZE, y: 10 * TILE_SIZE, type: 'heal', label: '결전 전 치유 성소' }
    ],
    chests: [
      { x: 29 * TILE_SIZE, y: 7 * TILE_SIZE, gold: 45 },
      { x: 60 * TILE_SIZE, y: 10 * TILE_SIZE, gold: 55 },
      { x: 115 * TILE_SIZE, y: 7 * TILE_SIZE, gold: 60 }
    ],
    starShard: {
      id: 'star_shard_2',
      x: 45.2 * TILE_SIZE,
      y: 4.5 * TILE_SIZE,
      whisper: '세라피나 (잔향): "차가운 피와 뼈의 냄새가 느껴져... 미안해, 너무 험한 길을 걷게 해서. 부디 멈추지 말아 줘, 나의 기사여."'
    },
    wonderFlower: { x: 65 * TILE_SIZE, y: 8.5 * TILE_SIZE },
    wonderSeed: { x: 100 * TILE_SIZE, y: 8 * TILE_SIZE },
    coins: [
      [10, 5], [11, 5], [18, 6], [19, 6], [21, 5], [22, 5],
      [43, 6], [44, 6], [45, 4], [46, 4],
      [78, 8], [79, 8], [84, 8], [85, 8], [90, 8], [91, 8], [96, 8], [97, 8],
      [107, 6], [108, 6], [117, 8], [118, 8]
    ],
    enemies: [
      { type: 'skeleton', x: 13, y: 9 },
      { type: 'gargoyle', x: 20, y: 4 },
      { type: 'ghoul', x: 25, y: 9 },
      { type: 'brute', x: 32, y: 9 },
      { type: 'cultist', x: 40, y: 9 },
      { type: 'gargoyle', x: 48, y: 4 },
      { type: 'brute', x: 62, y: 9 },
      { type: 'ghoul', x: 74, y: 9 },
      { type: 'skeleton', x: 78, y: 9 },
      { type: 'brute', x: 84, y: 9 },
      { type: 'cultist', x: 90, y: 9 },
      { type: 'imp', x: 96, y: 9 },
      { type: 'gargoyle', x: 104, y: 4 },
      { type: 'brute', x: 116, y: 9 }
    ],
    hasBoss: true,
    bossType: 'morgoth',
    bossName: '뼈의 묘지기 모르고스 (MORGOTH)',
    bossMaxHp: 118,
    bossPhases: 2,
    bossBgm: 'boss_mid',
    bossRewardGold: 130,
    bossRewardScore: 2500,
    rewardPet: 'bony',
    bossTriggerX: 123 * TILE_SIZE,
    bossArenaMinX: 122 * TILE_SIZE,
    bossArenaMaxX: 142 * TILE_SIZE,
    bossSpawn: { x: 136.5 * TILE_SIZE, y: 10 * TILE_SIZE },
    goalX: 141 * TILE_SIZE
  };
}

function makeStage3() {
  // Stage 3: [NEW VERTICAL SCROLL] Spire of Weeping Bells (26 x 44 tiles) + Boss Lunaris (HP 142 -> Mini-Pet Lulu)
  // Every single vertical gap mathematically verified by QA Round 2 for T1 Boots (jump=690 -> 2.09T max, gap <= 1T for +2T)
  const W = 26, H = 44;
  const grid = Array.from({ length: H }, () => Array(W).fill(0));
  const setRow = (ty, x0, x1, val) => { for (let x = x0; x <= x1; x++) grid[ty][x] = val; };

  // Outer walls, ceiling, and full solid bottom floor (0 fatal bottom pits!)
  for (let y = 0; y < H; y++) { grid[y][0] = 2; grid[y][25] = 2; }
  setRow(0, 0, 25, 2);
  setRow(42, 1, 24, 1);
  setRow(43, 0, 25, 2);

  // === ZONE A: Spiral Base (ty 42 -> 33) ===
  // Left safety updraft recovery shaft (tx=2, ty=34..41)
  for (let y = 34; y <= 41; y++) grid[y][2] = 9;
  setRow(40, 6, 10, 6);   // A1 (+2T)
  setRow(38, 12, 16, 6);  // A2 (+2T, gap 1T)
  setRow(36, 18, 22, 6);  // A3 (+2T, gap 1T)
  grid[36][20] = 10;      // Bell Jump Pad!
  setRow(34, 15, 17, 6);  // A3b (backup +2T without pad)
  setRow(33, 18, 23, 6);  // A4 (+3T via pad or +1T via A3b)

  // === ZONE B: Pendulums & Secret Descent Chamber (ty 33 -> 24) ===
  setRow(32, 12, 16, 6);  // B1 (+1T, gap 1T)
  grid[29][14] = 4;       // ? Coin block
  setRow(30, 6, 10, 6);   // B2 (+2T, gap 1T — drop-through entrance to secret chamber!)

  // B-Secret Chamber below B2! (ty=34 floor, wall at tx=8 ty=31..33, exit updraft tx=7 ty=30..33)
  setRow(34, 1, 7, 1);
  grid[35][1] = 2; grid[35][2] = 2; grid[35][3] = 2; grid[35][4] = 2; grid[35][5] = 2; grid[35][6] = 2; grid[35][7] = 2;
  grid[31][8] = 2; grid[32][8] = 2; grid[33][8] = 2;
  for (let y = 30; y <= 33; y++) grid[y][7] = 9; // exit updraft back to B2!

  setRow(28, 11, 15, 6);  // B3 (+2T, gap 0T)
  setRow(26, 17, 21, 6);  // B4 (+2T, gap 1T)

  // === ZONE C: Mid Sanctuary Checkpoint & Wonder #3 Updraft Vortex (ty 24 -> 16) ===
  setRow(24, 1, 8, 1);    // C0 left solid (Blacksmith anvil)
  setRow(24, 9, 17, 6);   // C0 center one-way (Checkpoint + pass-up)
  setRow(24, 18, 24, 1);  // C0 right solid (Tavern)
  // Right safety updraft recovery shaft (tx=23, ty=12..23)
  for (let y = 12; y <= 23; y++) grid[y][23] = 9;

  setRow(22, 11, 15, 6);  // C1 (+2T, Wonder Flower here!)
  setRow(20, 6, 10, 6);   // C2 (+2T, gap 0T — regular non-wonder path!)
  setRow(18, 11, 15, 6);  // C3 (+2T, gap 0T)
  setRow(16, 16, 20, 6);  // C4 (+2T, gap 0T)

  // === ZONE D: Clockwork Crumble Ascent (ty 16 -> 9) ===
  setRow(14, 11, 14, 11); // D1 (+2T, gap 1T — crumble clockwork!)
  setRow(12, 4, 9, 6);    // D2 (+2T, gap 1T — Frenzy Shrine & Chest)
  setRow(12, 16, 21, 6);  // D3 (+2T, gap 1T — Heal Shrine & Right Updraft top)
  setRow(11, 11, 14, 11); // D4 (+1T from D2/D3, gap 1T — Wonder Seed!)

  // === ZONE E: Top Bell-Dome Boss Arena (ty 9 -> 1) ===
  setRow(9, 1, 10, 1);    // E0 left floor
  setRow(9, 11, 14, 6);   // E0 center one-way entry (seals to solid 8 ONLY after landing on ty=9!)
  setRow(9, 15, 24, 1);   // E0 right floor
  grid[9][2] = 10;        // Arena left Bell Pad
  grid[9][23] = 10;       // Arena right Bell Pad
  setRow(7, 4, 8, 6);     // E1L (+2T)
  setRow(7, 17, 21, 6);   // E1R (+2T)
  setRow(5, 10, 15, 6);   // E2 (+2T, gap 1T)

  return {
    id: 3,
    code: 'STAGE 3',
    name: '통곡의 종탑',
    subtitle: 'Spire of Weeping Bells (종스크롤)',
    scrollMode: 'vertical',
    theme: 'spire',
    bgKey: 'bg_stage1',
    bgm: 'stage3',
    timeLimit: 300,
    width: W,
    height: H,
    grid,
    shopMaxTier: { sword: 2, shield: 3, armor: 2, boots: 3 },
    wonderType: 'updraft_vortex',
    wonderTitle: '원더 이클립스: 반전 시계탑의 상승기류!',
    wonderDesc: '시계탑이 역회전하며 중앙 보라 상승기류 폭발! 하늘로 치솟아 원더 시드를 회수하라!',
    introQuote: '노팡: "하늘까지 뻗은 거대한 수직 종탑... 저 꼭대기 붉은 구름 너머에 공주님이 있어! 위아래를 살피며 오르자!"',
    clearQuote: '노팡: "마침내 첨탑 꼭대기다... 루루, 하늘의 문이 열렸어! 이제 모두 함께 말라코르의 성소로 들어가자!"',
    spawn: { x: 4 * TILE_SIZE, y: 40 * TILE_SIZE },
    checkpoint: { x: 12.5 * TILE_SIZE, y: 22.8 * TILE_SIZE },
    doors: [
      { x: 3 * TILE_SIZE, y: 34 * TILE_SIZE, type: 'arcane', label: '비밀 하강 비술방' },
      { x: 4 * TILE_SIZE, y: 24 * TILE_SIZE, type: 'blacksmith', label: '종탑 이동 모루' },
      { x: 21 * TILE_SIZE, y: 24 * TILE_SIZE, type: 'tavern', label: '중층 피난처 여관' }
    ],
    shrines: [
      { x: 5.5 * TILE_SIZE, y: 12 * TILE_SIZE, type: 'frenzy', label: '광란의 성소' },
      { x: 20 * TILE_SIZE, y: 12 * TILE_SIZE, type: 'heal', label: '치유의 성소' }
    ],
    chests: [
      { x: 6 * TILE_SIZE, y: 34 * TILE_SIZE, gold: 65 },
      { x: 4.2 * TILE_SIZE, y: 12 * TILE_SIZE, gold: 75 }
    ],
    pendulums: [
      { anchorX: 13 * TILE_SIZE, anchorY: 25 * TILE_SIZE, length: 155, amp: 0.85, speed: 1.85, phase: 0 },
      { anchorX: 13 * TILE_SIZE, anchorY: 22.5 * TILE_SIZE, length: 145, amp: 0.80, speed: 2.05, phase: 2.1 }
    ],
    starShard: {
      id: 'star_shard_3',
      x: 1.8 * TILE_SIZE,
      y: 32.2 * TILE_SIZE,
      whisper: '세라피나 (잔향): "숨이... 점점 가빠져 와. 일식이 내 빛을 삼키려 해... 그래도 들려. 네 발소리가 탑을 타고 가까워지고 있어."'
    },
    wonderFlower: { x: 12.6 * TILE_SIZE, y: 20.6 * TILE_SIZE },
    wonderSeed: { x: 12.6 * TILE_SIZE, y: 9.6 * TILE_SIZE },
    wonderVortexBox: { x: 11 * TILE_SIZE, y: 11 * TILE_SIZE, w: 4 * TILE_SIZE, h: 12 * TILE_SIZE },
    coins: [
      [7, 38], [8, 38], [9, 38],
      [13, 36], [14, 36], [15, 36],
      [19, 34], [20, 34], [21, 34],
      [13, 30], [14, 30],
      [7, 28], [8, 28], [9, 28],
      [12, 26], [13, 26], [14, 26],
      [18, 24], [19, 24], [20, 24],
      [12, 16], [13, 16], [14, 16],
      [17, 14], [18, 14], [19, 14],
      [6, 10], [7, 10], [18, 10], [19, 10]
    ],
    enemies: [
      { type: 'imp', x: 8, y: 39 },
      { type: 'skeleton', x: 21, y: 35 },
      { type: 'gargoyle', x: 12, y: 33 },
      { type: 'gargoyle', x: 19, y: 25 },
      { type: 'cultist', x: 8, y: 19 },
      { type: 'skeleton', x: 18, y: 15 },
      { type: 'gargoyle', x: 12, y: 13 }
    ],
    hasBoss: true,
    bossType: 'lunaris',
    bossName: '창백한 성가대장 루나리스 (LUNARIS)',
    bossMaxHp: 142,
    bossPhases: 2,
    bossBgm: 'boss_mid',
    bossRewardGold: 170,
    bossRewardScore: 3500,
    rewardPet: 'lulu',
    bossArenaMinX: 1 * TILE_SIZE,
    bossArenaMaxX: 25 * TILE_SIZE,
    bossArenaFloorY: 9 * TILE_SIZE,
    bossSpawn: { x: 12 * TILE_SIZE, y: 2.6 * TILE_SIZE },
    goalX: 13 * TILE_SIZE
  };
}

function makeStage4() {
  // Stage 4 (FINAL STAGE): Chaos Altar of the Eclipse + Final Boss Lord Malakor (HP 198 · 3 Phases) + Princess Seraphina Rescue!
  const W = 118, H = 12;
  const grid = Array.from({ length: H }, () => Array(W).fill(0));
  const gaps = [[20, 23], [46, 49], [70, 73]];
  for (let x = 0; x < W; x++) {
    const inGap = gaps.some(([a, b]) => x >= a && x <= b);
    if (!inGap) {
      grid[10][x] = 1;
      grid[11][x] = 2;
    }
  }
  [10, 11, 12].forEach(x => grid[7][x] = 4);
  [20, 21, 22, 23].forEach(x => grid[8][x] = 6);
  grid[9][30] = 7; grid[9][31] = 7;
  [29, 30, 31, 32].forEach(x => grid[7][x] = 6);
  grid[4][30] = 5; grid[4][31] = 4;

  [46, 47].forEach(x => grid[8][x] = 6);
  [48, 49].forEach(x => grid[6][x] = 6);

  // Wonder #4 Eclipse Meteor Sky Walk (x=58..84)
  [60, 61, 62].forEach(x => grid[7][x] = 6);
  [65, 66, 67].forEach(x => grid[5][x] = 6);
  [70, 71, 72, 73].forEach(x => grid[6][x] = 6);
  [76, 77, 78].forEach(x => grid[4][x] = 6);
  [81, 82, 83].forEach(x => grid[6][x] = 6);

  // Final Boss Arena (x=92..116) — 2 strategic dodge platforms + Princess Altar behind center!
  [97, 98, 99].forEach(x => grid[7][x] = 6);
  [108, 109, 110].forEach(x => grid[7][x] = 6);
  for (let y = 0; y < 10; y++) grid[y][117] = 2;

  return {
    id: 4,
    code: 'FINAL STAGE',
    name: '일식의 혼돈 성소',
    subtitle: 'Chaos Altar of the Eclipse',
    scrollMode: 'horizontal',
    theme: 'eclipse',
    bgKey: 'bg_stage3',
    bgm: 'stage4',
    timeLimit: 320,
    width: W,
    height: H,
    grid,
    shopMaxTier: { sword: 3, shield: 3, armor: 3, boots: 3 },
    wonderType: 'eclipse_ascension',
    wonderTitle: '원더 이클립스: 천상의 도약과 유성우!',
    wonderDesc: '일식의 하늘을 가르는 초도약! 떨어지는 황금 유성 코인을 모으며 공주님의 제단으로!',
    introQuote: '노팡: "드디어 붉은 일식의 중심이다... 저 제단 위에 세라피나 공주님이 있어! 전설의 강철을 갖추고 말라코르를 끝장내자!"',
    clearQuote: '세라피나 공주가 해방되고 원더 대륙에 찬란한 여명이 돌아왔습니다!',
    spawn: { x: 3 * TILE_SIZE, y: 8 * TILE_SIZE },
    doors: [
      { x: 36 * TILE_SIZE, y: 10 * TILE_SIZE, type: 'blacksmith', label: '전설의 대장간' },
      { x: 87 * TILE_SIZE, y: 10 * TILE_SIZE, type: 'tavern', label: '결전 전 성소 여관' }
    ],
    shrines: [
      { x: 42 * TILE_SIZE, y: 10 * TILE_SIZE, type: 'frenzy', label: '광란의 성소' },
      { x: 90 * TILE_SIZE, y: 10 * TILE_SIZE, type: 'heal', label: '치유의 성소' }
    ],
    chests: [
      { x: 31 * TILE_SIZE, y: 7 * TILE_SIZE, gold: 70 },
      { x: 77 * TILE_SIZE, y: 4 * TILE_SIZE, gold: 80 }
    ],
    starShard: {
      id: 'star_shard_4',
      x: 77 * TILE_SIZE,
      y: 2.3 * TILE_SIZE,
      whisper: '세라피나 (잔향): "이제 제단 바로 앞이야... 남은 빛을 전부 네 검에 보낼게. 나도 안에서 사슬을 흔들 테니— 함께 끝내자, 노팡!"'
    },
    princessAltar: { x: 104.5 * TILE_SIZE, y: 4.5 * TILE_SIZE },
    wonderFlower: { x: 56 * TILE_SIZE, y: 8.5 * TILE_SIZE },
    wonderSeed: { x: 83 * TILE_SIZE, y: 4.5 * TILE_SIZE },
    coins: [
      [10, 5], [11, 5], [12, 5],
      [21, 6], [22, 6],
      [61, 5], [66, 3], [71, 4], [72, 4], [77, 2], [82, 4]
    ],
    enemies: [
      { type: 'skeleton', x: 15, y: 9 },
      { type: 'gargoyle', x: 24, y: 4 },
      { type: 'brute', x: 28, y: 9 },
      { type: 'ghoul', x: 40, y: 9 },
      { type: 'brute', x: 52, y: 9 },
      { type: 'gargoyle', x: 64, y: 4 },
      { type: 'cultist', x: 69, y: 9 },
      { type: 'gargoyle', x: 79, y: 3 },
      { type: 'brute', x: 85, y: 9 }
    ],
    hasBoss: true,
    bossType: 'malakor',
    bossName: '사도 군주 말라코르 (LORD MALAKOR)',
    bossMaxHp: 198,
    bossPhases: 3,
    bossBgm: 'boss_final',
    bossRewardGold: 500,
    bossRewardScore: 8000,
    rewardPet: null,
    bossTriggerX: 93 * TILE_SIZE,
    bossArenaMinX: 92 * TILE_SIZE,
    bossArenaMaxX: 116 * TILE_SIZE,
    bossSpawn: { x: 106.5 * TILE_SIZE, y: 10 * TILE_SIZE },
    goalX: 115 * TILE_SIZE
  };
}

const STAGES = [makeStage1(), makeStage2(), makeStage3(), makeStage4()];

window.NOPANG_DATA = {
  TILE_SIZE,
  GEAR_CATALOG,
  STAGES
};
