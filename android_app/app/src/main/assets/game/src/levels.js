// Super Nopang: Eclipse Wonderland — 3 Handcrafted Stages + RPG Gear + Shop Data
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
  // Stage 1: Ashen Cathedral Outskirts — 126 tiles wide, 12 tiles tall (768px virtual world height)
  const W = 126, H = 12;
  const grid = Array.from({ length: H }, () => Array(W).fill(0));
  // 1=ground top, 2=ground fill, 3=brick, 4=question(coin), 5=question(potion/power), 6=platform, 7=spike
  const gaps = [[22, 24], [48, 50], [74, 77], [98, 100]];
  for (let x = 0; x < W; x++) {
    const inGap = gaps.some(([a, b]) => x >= a && x <= b);
    if (!inGap) {
      grid[10][x] = 1;
      grid[11][x] = 2;
    }
  }
  // Elevated gothic ledges & Mario-style question blocks
  [10, 11, 12].forEach(x => grid[7][x] = 3);
  grid[7][11] = 4;
  grid[4][11] = 5; // secret upper block with potion!

  [17, 18, 19].forEach(x => grid[8][x] = 6);
  grid[5][18] = 4;

  // Bridge over gap 1
  [22, 23, 24].forEach(x => grid[8][x] = 6);

  // Shop Plaza around x=30..39
  [33, 34, 35].forEach(x => grid[7][x] = 6);
  grid[4][34] = 4;

  // Mid combat steps
  [43, 44, 45, 46].forEach(x => grid[8][x] = 3);
  grid[8][44] = 4;
  grid[8][45] = 4;
  grid[5][45] = 5;

  // Spike pit + platforms
  grid[9][55] = 7; grid[9][56] = 7;
  [54, 55, 56, 57].forEach(x => grid[7][x] = 6);

  // Wonder Event #1 zone (x=64..95) — sky platforms for Low-Gravity Ghost Gold Rush!
  [66, 67, 68].forEach(x => grid[7][x] = 6);
  [71, 72, 73].forEach(x => grid[5][x] = 6);
  [75, 76, 77, 78].forEach(x => grid[4][x] = 6);
  [81, 82, 83].forEach(x => grid[6][x] = 6);
  [86, 87, 88, 89].forEach(x => grid[4][x] = 6);
  [92, 93, 94].forEach(x => grid[6][x] = 6);

  // Tavern & final run before flagpole
  [103, 104, 105].forEach(x => grid[7][x] = 3);
  grid[7][104] = 5;
  // Classic Mario stair to flagpole!
  for (let s = 0; s < 4; s++) {
    for (let y = 9 - s; y <= 9; y++) {
      grid[y][112 + s] = (y === 9 - s) ? 1 : 2;
    }
  }

  return {
    id: 1,
    code: 'STAGE 1',
    name: '잿빛 대성당 외곽',
    subtitle: 'Ashen Cathedral Outskirts',
    bgKey: 'bg_stage1',
    bgm: 'stage1',
    timeLimit: 240,
    width: W,
    height: H,
    grid,
    wonderType: 'low_gravity_rush',
    wonderTitle: '원더 이클립스: 망령의 질주!',
    wonderDesc: '저중력 도약 & 공중 유령 코인 폭풍! 끝지점의 원더 시드를 회수하라!',
    introQuote: '노팡: "붉은 일식이 대성당을 삼켰다... 고도 영감의 대장간에서 장비를 맞추고 돌파하자!"',
    spawn: { x: 3 * TILE_SIZE, y: 8 * TILE_SIZE },
    doors: [
      { x: 30 * TILE_SIZE, y: 10 * TILE_SIZE, type: 'blacksmith', label: '고도의 대장간' },
      { x: 102 * TILE_SIZE, y: 10 * TILE_SIZE, type: 'tavern', label: '방랑 여관' }
    ],
    shrines: [
      { x: 40 * TILE_SIZE, y: 10 * TILE_SIZE, type: 'frenzy', label: '광란의 성소' }
    ],
    chests: [
      { x: 18 * TILE_SIZE, y: 8 * TILE_SIZE, gold: 30 },
      { x: 56 * TILE_SIZE, y: 7 * TILE_SIZE, gold: 40 },
      { x: 87 * TILE_SIZE, y: 4 * TILE_SIZE, gold: 50 }
    ],
    wonderFlower: { x: 63 * TILE_SIZE, y: 8.5 * TILE_SIZE },
    wonderSeed: { x: 94 * TILE_SIZE, y: 4.5 * TILE_SIZE },
    coins: [
      [8, 8], [9, 8], [13, 6], [14, 6], [15, 6],
      [22, 6], [23, 6], [24, 6],
      [33, 5], [34, 5], [35, 5],
      [49, 6], [50, 6],
      [67, 5], [68, 5], [72, 3], [73, 3], [76, 2], [77, 2], [82, 4], [83, 4], [88, 2], [89, 2],
      [108, 8], [109, 8], [110, 8]
    ],
    enemies: [
      { type: 'imp', x: 14, y: 9 },
      { type: 'imp', x: 20, y: 9 },
      { type: 'skeleton', x: 27, y: 9 },
      { type: 'imp', x: 38, y: 9 },
      { type: 'skeleton', x: 46, y: 9 },
      { type: 'imp', x: 52, y: 9 },
      { type: 'gargoyle', x: 60, y: 5 },
      { type: 'skeleton', x: 69, y: 9 },
      { type: 'gargoyle', x: 78, y: 4 },
      { type: 'imp', x: 84, y: 9 },
      { type: 'skeleton', x: 91, y: 9 },
      { type: 'brute', x: 107, y: 9 }
    ],
    goalX: 120 * TILE_SIZE,
    hasBoss: false
  };
}

function makeStage2() {
  // Stage 2: Blood Catacombs — 138 tiles wide
  const W = 138, H = 12;
  const grid = Array.from({ length: H }, () => Array(W).fill(0));
  const gaps = [[18, 21], [42, 46], [68, 71], [106, 109]];
  for (let x = 0; x < W; x++) {
    const inGap = gaps.some(([a, b]) => x >= a && x <= b);
    if (!inGap) {
      grid[10][x] = 1;
      grid[11][x] = 2;
    }
  }
  // Catacomb stone ceiling accents + high platforms
  [9, 10, 11, 12].forEach(x => grid[7][x] = 3);
  grid[7][10] = 4; grid[7][11] = 5;
  // Stepping platforms across blood chasm 1
  [18, 19].forEach(x => grid[8][x] = 6);
  [21, 22].forEach(x => grid[7][x] = 6);

  // Spikes & overhead brick corridor
  grid[9][28] = 7; grid[9][29] = 7;
  [27, 28, 29, 30].forEach(x => grid[7][x] = 6);
  grid[4][28] = 4; grid[4][29] = 4;

  // Chasm 2
  [43, 44].forEach(x => grid[8][x] = 6);
  [45, 46].forEach(x => grid[6][x] = 6);

  // Wonder Event #2 zone: "Berserk Giant Nopang Rampage!" (x=66..102)
  // Fill with smashable gothic brick walls & barricades that Giant Berserk Nopang SMASHES straight through!
  [69, 70].forEach(x => grid[8][x] = 6);
  for (const bx of [76, 82, 88, 94]) {
    grid[9][bx] = 3;
    grid[8][bx] = 3;
    grid[7][bx] = 3;
  }
  [79, 80, 85, 86, 91, 92].forEach(x => grid[6][x] = 4);

  // Chasm 3 & stairs
  [107, 108].forEach(x => grid[8][x] = 6);
  [114, 115, 116].forEach(x => grid[7][x] = 6);
  grid[7][115] = 5;
  for (let s = 0; s < 4; s++) {
    for (let y = 9 - s; y <= 9; y++) {
      grid[y][123 + s] = (y === 9 - s) ? 1 : 2;
    }
  }

  return {
    id: 2,
    code: 'STAGE 2',
    name: '피의 지하묘지',
    subtitle: 'Blood Catacombs',
    bgKey: 'bg_stage2',
    bgm: 'stage2',
    timeLimit: 260,
    width: W,
    height: H,
    grid,
    wonderType: 'berserk_giant',
    wonderTitle: '원더 이클립스: 광전사 노팡의 폭주!',
    wonderDesc: '거대화 + 무적 광전사 오라! 앞을 막는 벽돌과 사도들을 전부 분쇄하며 돌진하라!',
    introQuote: '노팡: "지하묘지의 뼈 기둥 너머에서 사도들의 기운이 느껴진다... 방패로 투사체를 막아내자!"',
    spawn: { x: 3 * TILE_SIZE, y: 8 * TILE_SIZE },
    doors: [
      { x: 35 * TILE_SIZE, y: 10 * TILE_SIZE, type: 'blacksmith', label: '지하 대장간' },
      { x: 56 * TILE_SIZE, y: 10 * TILE_SIZE, type: 'arcane', label: '지하 비술상' }
    ],
    shrines: [
      { x: 51 * TILE_SIZE, y: 10 * TILE_SIZE, type: 'heal', label: '치유의 성소' },
      { x: 112 * TILE_SIZE, y: 10 * TILE_SIZE, type: 'frenzy', label: '광란의 성소' }
    ],
    chests: [
      { x: 29 * TILE_SIZE, y: 7 * TILE_SIZE, gold: 45 },
      { x: 60 * TILE_SIZE, y: 10 * TILE_SIZE, gold: 55 },
      { x: 115 * TILE_SIZE, y: 7 * TILE_SIZE, gold: 60 }
    ],
    wonderFlower: { x: 65 * TILE_SIZE, y: 8.5 * TILE_SIZE },
    wonderSeed: { x: 100 * TILE_SIZE, y: 8 * TILE_SIZE },
    coins: [
      [10, 5], [11, 5], [18, 6], [19, 6], [21, 5], [22, 5],
      [43, 6], [44, 6], [45, 4], [46, 4],
      [78, 8], [79, 8], [84, 8], [85, 8], [90, 8], [91, 8], [96, 8], [97, 8],
      [107, 6], [108, 6], [119, 8], [120, 8]
    ],
    enemies: [
      { type: 'skeleton', x: 13, y: 9 },
      { type: 'gargoyle', x: 20, y: 4 },
      { type: 'imp', x: 25, y: 9 },
      { type: 'brute', x: 32, y: 9 },
      { type: 'skeleton', x: 40, y: 9 },
      { type: 'gargoyle', x: 48, y: 4 },
      { type: 'brute', x: 62, y: 9 },
      { type: 'imp', x: 74, y: 9 },
      { type: 'skeleton', x: 78, y: 9 },
      { type: 'brute', x: 84, y: 9 },
      { type: 'skeleton', x: 90, y: 9 },
      { type: 'imp', x: 96, y: 9 },
      { type: 'gargoyle', x: 104, y: 4 },
      { type: 'brute', x: 118, y: 9 }
    ],
    goalX: 132 * TILE_SIZE,
    hasBoss: false
  };
}

function makeStage3() {
  // Stage 3: Chaos Altar of the Eclipse + Final Boss Lord Malakor! (118 tiles wide)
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
  // Pre-boss gauntlet
  [10, 11, 12].forEach(x => grid[7][x] = 4);
  [20, 21, 22, 23].forEach(x => grid[8][x] = 6);
  grid[9][30] = 7; grid[9][31] = 7;
  [29, 30, 31, 32].forEach(x => grid[7][x] = 6);
  grid[4][30] = 5; grid[4][31] = 4;

  [46, 47].forEach(x => grid[8][x] = 6);
  [48, 49].forEach(x => grid[6][x] = 6);

  // Wonder #3 Eclipse Meteor Sky Walk (x=58..84)
  [60, 61, 62].forEach(x => grid[7][x] = 6);
  [65, 66, 67].forEach(x => grid[5][x] = 6);
  [70, 71, 72, 73].forEach(x => grid[6][x] = 6);
  [76, 77, 78].forEach(x => grid[4][x] = 6);
  [81, 82, 83].forEach(x => grid[6][x] = 6);

  // Boss Arena (x=92..116) with 2 strategic mid-height platforms for dodging Boss Malakor's shockwaves!
  [97, 98, 99].forEach(x => grid[7][x] = 6);
  [108, 109, 110].forEach(x => grid[7][x] = 6);
  // Solid wall behind boss arena
  for (let y = 0; y < 10; y++) grid[y][117] = 2;

  return {
    id: 3,
    code: 'FINAL STAGE',
    name: '일식의 혼돈 성소',
    subtitle: 'Chaos Altar of the Eclipse',
    bgKey: 'bg_stage3',
    bgm: 'stage3',
    timeLimit: 300,
    width: W,
    height: H,
    grid,
    wonderType: 'eclipse_ascension',
    wonderTitle: '원더 이클립스: 천상의 도약과 유성우!',
    wonderDesc: '일식의 하늘을 가르는 초도약! 떨어지는 황금 유성 코인을 모으며 최종 결전장으로!',
    introQuote: '노팡: "드디어 붉은 일식의 중심이다... 최후의 대장간에서 전설의 장비를 갖추고 말라코르를 쓰러뜨리자!"',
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
      { type: 'imp', x: 40, y: 9 },
      { type: 'brute', x: 52, y: 9 },
      { type: 'gargoyle', x: 64, y: 4 },
      { type: 'skeleton', x: 69, y: 9 },
      { type: 'gargoyle', x: 79, y: 3 },
      { type: 'brute', x: 85, y: 9 }
    ],
    goalX: 115 * TILE_SIZE,
    hasBoss: true,
    bossTriggerX: 93 * TILE_SIZE,
    bossArenaMinX: 92 * TILE_SIZE,
    bossArenaMaxX: 112 * TILE_SIZE,
    bossSpawn: { x: 106.5 * TILE_SIZE, y: 9.8 * TILE_SIZE }
  };
}

const STAGES = [makeStage1(), makeStage2(), makeStage3()];

window.NOPANG_DATA = {
  TILE_SIZE,
  GEAR_CATALOG,
  STAGES
};
