// 스테이지 설정값
const STAGES = {
  //        적 수 5배, 런닝타임 ≈ 120초, 대형적 비율 포함
  1:  { enemySpeed: 2.5, count: 160, bulletSpeed: 5,   spawnMs: 750,  bossHP: 0,    homing: 0.15, bigRate: 0.10, bg: 'snow',   name: 'Stage 01', difficulty: 3 },
  2:  { enemySpeed: 2.8, count: 170, bulletSpeed: 5.5, spawnMs: 700,  bossHP: 300,  homing: 0.2,  bigRate: 0.12, bg: 'snow',   name: 'Stage 02', difficulty: 4 },
  3:  { enemySpeed: 3.2, count: 180, bulletSpeed: 6,   spawnMs: 660,  bossHP: 0,    homing: 0.25, bigRate: 0.15, bg: 'river',  name: 'Stage 03', difficulty: 4 },
  4:  { enemySpeed: 3.5, count: 190, bulletSpeed: 6.5, spawnMs: 630,  bossHP: 500,  homing: 0.3,  bigRate: 0.18, bg: 'river',  name: 'Stage 04', difficulty: 5 },
  5:  { enemySpeed: 3.8, count: 200, bulletSpeed: 7,   spawnMs: 600,  bossHP: 700,  homing: 0.35, bigRate: 0.20, bg: 'sea',    name: 'Stage 05', difficulty: 6 },
  6:  { enemySpeed: 4.2, count: 210, bulletSpeed: 7.5, spawnMs: 570,  bossHP: 900,  homing: 0.4,  bigRate: 0.22, bg: 'sea',    name: 'Stage 06', difficulty: 7 },
  7:  { enemySpeed: 4.6, count: 220, bulletSpeed: 8,   spawnMs: 545,  bossHP: 1100, homing: 0.45, bigRate: 0.25, bg: 'desert', name: 'Stage 07', difficulty: 8 },
  8:  { enemySpeed: 4.0, count: 200, bulletSpeed: 7.5, spawnMs: 600,  bossHP: 800,  homing: 0.35, bigRate: 0.20, bg: 'desert', name: 'Stage 08', difficulty: 6 },
  9:  { enemySpeed: 4.8, count: 220, bulletSpeed: 8.5, spawnMs: 545,  bossHP: 1200, homing: 0.5,  bigRate: 0.28, bg: 'night',  name: 'Stage 09', difficulty: 9 },
  10: { enemySpeed: 5.2, count: 240, bulletSpeed: 9,   spawnMs: 500,  bossHP: 1500, homing: 0.6,  bigRate: 0.30, bg: 'night',  name: 'Stage 10', difficulty: 10 },
};

// 비행기 3종 스펙
const PLANES = {
  'F-15': {
    name: 'F-15 Eagle',
    type: '밸런스 / Balance',
    hp: 100,
    speed: 5,
    attack: 3,
    special: 'missile5x',
    specialName: '미사일 5배',
    color: '#4488CC',
    colorDark: '#2266AA',
    colorAccent: '#FF4444',
  },
  'B-2': {
    name: 'B-2 Spirit',
    type: '스텔스 / Stealth',
    hp: 70,
    speed: 7,
    attack: 5,
    special: 'emp',
    specialName: '전자파 EMP',
    color: '#333344',
    colorDark: '#222233',
    colorAccent: '#AA44FF',
  },
  'A-10': {
    name: 'A-10 Thunderbolt',
    type: '방어형 / Tank',
    hp: 150,
    speed: 3,
    attack: 2,
    special: 'firepillar',
    specialName: '불기둥',
    color: '#557744',
    colorDark: '#3A5530',
    colorAccent: '#FF8800',
  },
};
