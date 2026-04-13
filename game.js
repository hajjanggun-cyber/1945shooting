// ============================================================
// 1945 Web Shooter — game.js
// Canvas 기반 세로 스크롤 슈팅 게임 엔진
// ============================================================

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// ── 이미지 에셋 로딩 ──
const IMAGES = {};
let imagesLoaded = 0;
let imagesToLoad = 0;

function loadImage(key, src) {
  imagesToLoad++;
  const img = new Image();
  img.onload = () => { imagesLoaded++; };
  img.src = src;
  IMAGES[key] = img;
}

loadImage('f15', 'assets/sprites/f15.png');
loadImage('b2', 'assets/sprites/b2.png');

// ── 화면 크기 설정 (모바일 세로 우선) ──
function resize() {
  const ratio = 9 / 16;
  let h = window.innerHeight;
  let w = Math.floor(h * ratio);
  if (w > window.innerWidth) {
    w = window.innerWidth;
    h = Math.floor(w / ratio);
  }
  canvas.width = w;
  canvas.height = h;
}
resize();
window.addEventListener('resize', resize);

// ── 게임 상수 ──
const FPS = 60;
const BULLET_W = 4;
const BULLET_H = 14;
const PLAYER_FIRE_RATE = 150; // ms
const ENEMY_W = 36;
const ENEMY_H = 36;
const PARTICLE_COUNT = 12;

// ── 게임 상태 ──
let state = 'TITLE'; // TITLE, SELECT, GAME, STAGE_CLEAR, AIRFIELD, GAMEOVER
let selectedPlane = null;
let player = null;
let enemies = [];
let playerBullets = [];
let enemyBullets = [];
let particles = [];
let bgObjects = [];
let score = 0;
let currentStage = 1;
let enemiesSpawned = 0;
let enemiesDefeated = 0;
let lastSpawnTime = 0;
let lastFireTime = 0;
let lives = 3;
let specialSpinUsed = false;
let specialUniqueUsed = false;
let isSpinning = false;
let spinTimer = 0;
let specialActiveTimer = 0;
let specialActiveType = null;
let screenShake = 0;
let stageClearTimer = 0;
let respawnTimer = 0;
let isRespawning = false;
let invincibleTimer = 0;
let inputPos = { x: 0, y: 0, active: false };
let playerOffset = { x: 0, y: 0 };

// 타이틀 화면 입력
let titleInput = { nickname: '', country: 'KR', phase: 'nickname', cursorBlink: 0 };
const COUNTRIES = [
  { code: 'KR', flag: '🇰🇷', name: '한국' },
  { code: 'US', flag: '🇺🇸', name: 'USA' },
  { code: 'JP', flag: '🇯🇵', name: '日本' },
  { code: 'CN', flag: '🇨🇳', name: '中国' },
  { code: 'GB', flag: '🇬🇧', name: 'UK' },
  { code: 'DE', flag: '🇩🇪', name: 'DE' },
  { code: 'FR', flag: '🇫🇷', name: 'FR' },
  { code: 'BR', flag: '🇧🇷', name: 'BR' },
  { code: 'IN', flag: '🇮🇳', name: 'IN' },
  { code: 'RU', flag: '🇷🇺', name: 'RU' },
];
let countrySelectIndex = 0;

// 비행기 선택 화면
let selectIndex = 0;
const planeKeys = ['F-15', 'B-2', 'A-10'];

// 배경 스크롤
let bgScrollY = 0;

// ── 유틸리티 ──
function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function rectCollide(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x &&
         a.y < b.y + b.h && a.y + a.h > b.y;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function rand(min, max) {
  return Math.random() * (max - min) + min;
}

// ── 배경 그리기 ──
function initBgObjects() {
  bgObjects = [];
  for (let i = 0; i < 40; i++) {
    bgObjects.push({
      x: rand(0, canvas.width),
      y: rand(-canvas.height, canvas.height),
      type: Math.random() < 0.3 ? 'tree' : (Math.random() < 0.5 ? 'rock' : 'snowpatch'),
      size: rand(8, 24),
    });
  }
}

function drawSnowBackground() {
  // 설원 배경
  const w = canvas.width, h = canvas.height;

  // 기본 눈색
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#B8C8D8');
  grad.addColorStop(0.5, '#D0DCE8');
  grad.addColorStop(1, '#C0D0E0');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // 산맥 (먼 배경)
  ctx.fillStyle = '#8899AA';
  for (let i = 0; i < 5; i++) {
    const mx = (i * w / 3 + bgScrollY * 0.1) % (w + 200) - 100;
    const my = 0;
    ctx.beginPath();
    ctx.moveTo(mx - 120, h);
    ctx.lineTo(mx, my + (i % 2 === 0 ? 60 : 120));
    ctx.lineTo(mx + 120, h);
    ctx.fill();
  }

  // 배경 오브젝트 (나무, 바위 등)
  bgObjects.forEach(obj => {
    const drawY = ((obj.y + bgScrollY * 0.5) % (h + 100)) - 50;
    const drawX = obj.x;

    if (obj.type === 'tree') {
      // 눈 덮인 침엽수
      ctx.fillStyle = '#2D5A3D';
      ctx.beginPath();
      ctx.moveTo(drawX, drawY - obj.size);
      ctx.lineTo(drawX - obj.size * 0.6, drawY + obj.size * 0.4);
      ctx.lineTo(drawX + obj.size * 0.6, drawY + obj.size * 0.4);
      ctx.fill();
      ctx.fillStyle = '#4A3828';
      ctx.fillRect(drawX - 2, drawY + obj.size * 0.4, 4, obj.size * 0.3);
      // 눈
      ctx.fillStyle = '#EEF2F6';
      ctx.beginPath();
      ctx.moveTo(drawX, drawY - obj.size);
      ctx.lineTo(drawX - obj.size * 0.3, drawY - obj.size * 0.3);
      ctx.lineTo(drawX + obj.size * 0.3, drawY - obj.size * 0.3);
      ctx.fill();
    } else if (obj.type === 'rock') {
      ctx.fillStyle = '#7A8899';
      ctx.beginPath();
      ctx.ellipse(drawX, drawY, obj.size * 0.7, obj.size * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#99AABB';
      ctx.beginPath();
      ctx.ellipse(drawX - 2, drawY - 2, obj.size * 0.5, obj.size * 0.25, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // 눈 패치
      ctx.fillStyle = 'rgba(240,245,250,0.6)';
      ctx.beginPath();
      ctx.ellipse(drawX, drawY, obj.size, obj.size * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // 눈 내리는 효과
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  for (let i = 0; i < 30; i++) {
    const sx = (i * 73 + bgScrollY * 0.3) % w;
    const sy = (i * 137 + bgScrollY * 1.5) % h;
    ctx.beginPath();
    ctx.arc(sx, sy, rand(1, 2.5), 0, Math.PI * 2);
    ctx.fill();
  }
}

// ── 비행기 그리기 함수 ──
function drawPlane(x, y, planeId, scale, flip) {
  const s = scale || 1;
  const spec = PLANES[planeId];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, flip ? -s : s);

  if (planeId === 'F-15' && IMAGES.f15 && IMAGES.f15.complete) {
    // F-15 Eagle — 이미지 스프라이트 사용
    const imgW = 60;
    const imgH = 60;
    ctx.drawImage(IMAGES.f15, -imgW / 2, -imgH / 2, imgW, imgH);
  }

  else if (planeId === 'B-2' && IMAGES.b2 && IMAGES.b2.complete) {
    // B-2 Spirit — 이미지 스프라이트 사용
    const imgW = 80;
    const imgH = 40;
    ctx.drawImage(IMAGES.b2, -imgW / 2, -imgH / 2, imgW, imgH);
  }

  else if (planeId === 'A-10') {
    // A-10 Thunderbolt — 방어형
    // 동체
    ctx.fillStyle = spec.color;
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(-7, -8);
    ctx.lineTo(-8, 14);
    ctx.lineTo(-5, 20);
    ctx.lineTo(5, 20);
    ctx.lineTo(8, 14);
    ctx.lineTo(7, -8);
    ctx.closePath();
    ctx.fill();
    // 캐노피
    ctx.fillStyle = '#88CC88';
    ctx.beginPath();
    ctx.ellipse(0, -10, 4, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    // 주날개 (직선형, 두꺼움)
    ctx.fillStyle = spec.colorDark;
    ctx.fillRect(-30, 0, 22, 5);
    ctx.fillRect(8, 0, 22, 5);
    // 날개 끝 무장 (미사일 파일론)
    ctx.fillStyle = '#665533';
    ctx.fillRect(-30, 2, 3, 6);
    ctx.fillRect(27, 2, 3, 6);
    // 엔진 (양쪽 꼬리)
    ctx.fillStyle = '#445533';
    ctx.fillRect(-14, 12, 6, 10);
    ctx.fillRect(8, 12, 6, 10);
    // 꼬리날개
    ctx.fillStyle = spec.colorDark;
    ctx.beginPath();
    ctx.moveTo(-14, 18);
    ctx.lineTo(-20, 24);
    ctx.lineTo(-14, 22);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(14, 18);
    ctx.lineTo(20, 24);
    ctx.lineTo(14, 22);
    ctx.fill();
    // 엔진 불꽃
    if (!flip) {
      ctx.fillStyle = '#FF8800';
      ctx.beginPath();
      ctx.moveTo(-13, 22);
      ctx.lineTo(-11, 22 + 5 + Math.random() * 4);
      ctx.lineTo(-9, 22);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(9, 22);
      ctx.lineTo(11, 22 + 5 + Math.random() * 4);
      ctx.lineTo(13, 22);
      ctx.fill();
    }
    // 개틀링건
    ctx.fillStyle = spec.colorAccent;
    ctx.fillRect(-2, -24, 4, 8);
    ctx.fillStyle = '#CC6600';
    ctx.fillRect(-1, -26, 2, 4);
  }

  ctx.restore();
}

// ── 적기 그리기 ──
function drawEnemy(x, y, type, isBig) {
  ctx.save();
  ctx.translate(x, y);

  if (isBig) {
    // ── 대형 적기: 폭격기/수송기 스타일 ──
    const s = 1.8; // 소형 대비 스케일
    ctx.scale(s, s);

    if (type === 0) {
      // 대형 빨간 폭격기
      ctx.fillStyle = '#881818';
      ctx.beginPath();
      ctx.moveTo(0, 24);
      ctx.lineTo(-10, 10);
      ctx.lineTo(-12, 0);
      ctx.lineTo(-30, -6);
      ctx.lineTo(-30, -10);
      ctx.lineTo(-10, -6);
      ctx.lineTo(-6, -22);
      ctx.lineTo(0, -18);
      ctx.lineTo(6, -22);
      ctx.lineTo(10, -6);
      ctx.lineTo(30, -10);
      ctx.lineTo(30, -6);
      ctx.lineTo(12, 0);
      ctx.lineTo(10, 10);
      ctx.closePath();
      ctx.fill();
      // 동체 하이라이트
      ctx.fillStyle = '#AA2222';
      ctx.beginPath();
      ctx.ellipse(0, 0, 6, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      // 엔진 2개
      ctx.fillStyle = '#FF6622';
      ctx.fillRect(-14, 8, 5, 6);
      ctx.fillRect(9, 8, 5, 6);
      // 캐노피
      ctx.fillStyle = '#FF8888';
      ctx.beginPath();
      ctx.ellipse(0, -10, 3, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      // 꼬리날개
      ctx.fillStyle = '#661111';
      ctx.beginPath();
      ctx.moveTo(-6, 18); ctx.lineTo(-14, 26); ctx.lineTo(-4, 22); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(6, 18); ctx.lineTo(14, 26); ctx.lineTo(4, 22); ctx.fill();
    } else if (type === 1) {
      // 대형 녹색 수송기
      ctx.fillStyle = '#225522';
      ctx.beginPath();
      ctx.moveTo(0, 22);
      ctx.lineTo(-8, 12);
      ctx.lineTo(-10, 2);
      ctx.lineTo(-28, -2);
      ctx.lineTo(-28, -8);
      ctx.lineTo(-10, -4);
      ctx.lineTo(-5, -20);
      ctx.lineTo(0, -16);
      ctx.lineTo(5, -20);
      ctx.lineTo(10, -4);
      ctx.lineTo(28, -8);
      ctx.lineTo(28, -2);
      ctx.lineTo(10, 2);
      ctx.lineTo(8, 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#338833';
      ctx.beginPath();
      ctx.ellipse(0, 0, 5, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      // 4발 엔진
      ctx.fillStyle = '#FFAA22';
      ctx.fillRect(-22, 0, 4, 5);
      ctx.fillRect(-14, 2, 4, 5);
      ctx.fillRect(10, 2, 4, 5);
      ctx.fillRect(18, 0, 4, 5);
      // 캐노피
      ctx.fillStyle = '#66CC66';
      ctx.beginPath();
      ctx.ellipse(0, -10, 3, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // 대형 갈색 중폭격기
      ctx.fillStyle = '#554411';
      ctx.beginPath();
      ctx.moveTo(0, 22);
      ctx.lineTo(-12, 8);
      ctx.lineTo(-26, 0);
      ctx.lineTo(-26, -6);
      ctx.lineTo(-10, -4);
      ctx.lineTo(-4, -22);
      ctx.lineTo(0, -18);
      ctx.lineTo(4, -22);
      ctx.lineTo(10, -4);
      ctx.lineTo(26, -6);
      ctx.lineTo(26, 0);
      ctx.lineTo(12, 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#887733';
      ctx.beginPath();
      ctx.ellipse(0, -2, 6, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      // 엔진
      ctx.fillStyle = '#FF8822';
      ctx.fillRect(-18, 4, 5, 6);
      ctx.fillRect(13, 4, 5, 6);
      // 포탑
      ctx.fillStyle = '#CCAA44';
      ctx.beginPath();
      ctx.arc(0, 6, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-1, 6, 2, 8);
    }
  } else {
    // ── 소형 적기 (기존) ──
    if (type === 0) {
      ctx.fillStyle = '#CC3333';
      ctx.beginPath();
      ctx.moveTo(0, 18);
      ctx.lineTo(-6, 6);
      ctx.lineTo(-18, -4);
      ctx.lineTo(-6, 0);
      ctx.lineTo(-4, -16);
      ctx.lineTo(0, -12);
      ctx.lineTo(4, -16);
      ctx.lineTo(6, 0);
      ctx.lineTo(18, -4);
      ctx.lineTo(6, 6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FF5555';
      ctx.beginPath();
      ctx.ellipse(0, 4, 3, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 1) {
      ctx.fillStyle = '#338833';
      ctx.beginPath();
      ctx.moveTo(0, 16);
      ctx.lineTo(-8, 4);
      ctx.lineTo(-20, 0);
      ctx.lineTo(-6, -2);
      ctx.lineTo(-3, -14);
      ctx.lineTo(0, -10);
      ctx.lineTo(3, -14);
      ctx.lineTo(6, -2);
      ctx.lineTo(20, 0);
      ctx.lineTo(8, 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#55BB55';
      ctx.beginPath();
      ctx.ellipse(0, 2, 4, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#886622';
      ctx.beginPath();
      ctx.moveTo(0, 14);
      ctx.lineTo(-10, 2);
      ctx.lineTo(-16, -6);
      ctx.lineTo(-4, -2);
      ctx.lineTo(0, -16);
      ctx.lineTo(4, -2);
      ctx.lineTo(16, -6);
      ctx.lineTo(10, 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#BBAA44';
      ctx.beginPath();
      ctx.ellipse(0, 0, 3, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// ── 파티클 시스템 ──
function spawnExplosion(x, y, count, color) {
  for (let i = 0; i < (count || PARTICLE_COUNT); i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = rand(1, 4);
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: rand(15, 35),
      maxLife: 35,
      size: rand(2, 5),
      color: color || `hsl(${rand(10, 50)}, 100%, ${rand(40, 70)}%)`,
    });
  }
}

// ── 플레이어 클래스 ──
function createPlayer(planeId) {
  const spec = PLANES[planeId];
  return {
    x: canvas.width / 2,
    y: canvas.height * 0.8,
    w: 50,
    h: 50,
    planeId,
    hp: spec.hp,
    maxHp: spec.hp,
    speed: spec.speed,
    attack: spec.attack,
  };
}

// ── 적 생성 ──
const BIG_ENEMY_W = 64;
const BIG_ENEMY_H = 64;

function spawnEnemy() {
  const stg = STAGES[currentStage];
  const isBig = Math.random() < (stg.bigRate || 0);
  const type = Math.floor(Math.random() * 3);

  if (isBig) {
    // 대형 적기: HP 높음, 크기 큼, 느리지만 강력
    const bigHp = 15 + currentStage * 5; // 5~10발 이상 필요
    enemies.push({
      x: rand(BIG_ENEMY_W, canvas.width - BIG_ENEMY_W),
      y: -BIG_ENEMY_H,
      w: BIG_ENEMY_W,
      h: BIG_ENEMY_H,
      hp: bigHp,
      maxHp: bigHp,
      speed: stg.enemySpeed * rand(0.4, 0.6),
      type,
      isBig: true,
      fireTimer: rand(300, 800),
      fireCooldown: rand(600, 1200),
      movePattern: Math.random() < 0.5 ? 'zigzag' : 'straight',
      zigzagTimer: 0,
      zigzagDir: Math.random() < 0.5 ? -1 : 1,
    });
  } else {
    // 소형 적기
    enemies.push({
      x: rand(ENEMY_W, canvas.width - ENEMY_W),
      y: -ENEMY_H,
      w: ENEMY_W,
      h: ENEMY_H,
      hp: 3 + currentStage,
      maxHp: 3 + currentStage,
      speed: stg.enemySpeed * rand(0.8, 1.2),
      type,
      isBig: false,
      fireTimer: rand(500, 2000),
      fireCooldown: rand(1500, 3000),
      movePattern: Math.random() < 0.3 ? 'zigzag' : 'straight',
      zigzagTimer: 0,
      zigzagDir: Math.random() < 0.5 ? -1 : 1,
    });
  }
  enemiesSpawned++;
}

// ── 입력 처리 ──
function getCanvasPos(e) {
  const rect = canvas.getBoundingClientRect();
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const clientY = e.touches ? e.touches[0].clientY : e.clientY;
  return {
    x: clientX - rect.left,
    y: clientY - rect.top,
  };
}

canvas.addEventListener('mousedown', (e) => {
  const pos = getCanvasPos(e);
  handleInputStart(pos);
});
canvas.addEventListener('mousemove', (e) => {
  if (!inputPos.active) return;
  const pos = getCanvasPos(e);
  handleInputMove(pos);
});
canvas.addEventListener('mouseup', () => { inputPos.active = false; });

canvas.addEventListener('touchstart', (e) => {
  e.preventDefault();
  const pos = getCanvasPos(e);
  handleInputStart(pos);
}, { passive: false });
canvas.addEventListener('touchmove', (e) => {
  e.preventDefault();
  if (!inputPos.active) return;
  const pos = getCanvasPos(e);
  handleInputMove(pos);
}, { passive: false });
canvas.addEventListener('touchend', (e) => {
  e.preventDefault();
  inputPos.active = false;
}, { passive: false });

function handleInputStart(pos) {
  if (state === 'TITLE') {
    handleTitleClick(pos);
    return;
  }
  if (state === 'SELECT') {
    handleSelectClick(pos);
    return;
  }
  if (state === 'GAMEOVER') {
    handleGameOverClick(pos);
    return;
  }
  if (state === 'STAGE_CLEAR') {
    handleStageClearClick(pos);
    return;
  }
  if (state === 'GAME') {
    // 특수기 버튼 체크
    if (handleSpecialButtonClick(pos)) return;
    inputPos.active = true;
    inputPos.x = pos.x;
    inputPos.y = pos.y;
    playerOffset.x = player.x - pos.x;
    playerOffset.y = player.y - pos.y;
  }
}

function handleInputMove(pos) {
  if (state === 'GAME' && player) {
    player.x = clamp(pos.x + playerOffset.x, 25, canvas.width - 25);
    player.y = clamp(pos.y + playerOffset.y, 25, canvas.height - 25);
  }
}

// ── 키보드 입력 (닉네임) ──
document.addEventListener('keydown', (e) => {
  if (state === 'TITLE' && titleInput.phase === 'nickname') {
    if (e.key === 'Backspace') {
      titleInput.nickname = titleInput.nickname.slice(0, -1);
    } else if (e.key === 'Enter' && titleInput.nickname.length > 0) {
      titleInput.phase = 'country';
    } else if (e.key.length === 1 && titleInput.nickname.length < 10) {
      titleInput.nickname += e.key;
    }
  } else if (state === 'TITLE' && titleInput.phase === 'country') {
    if (e.key === 'ArrowUp') {
      countrySelectIndex = (countrySelectIndex - 1 + COUNTRIES.length) % COUNTRIES.length;
    } else if (e.key === 'ArrowDown') {
      countrySelectIndex = (countrySelectIndex + 1) % COUNTRIES.length;
    } else if (e.key === 'Enter') {
      titleInput.country = COUNTRIES[countrySelectIndex].code;
      state = 'SELECT';
    }
  }
});

// ── 타이틀 화면 ──
function drawTitle() {
  const w = canvas.width, h = canvas.height;
  titleInput.cursorBlink += 0.05;

  // 배경
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#0A0A2E');
  grad.addColorStop(0.5, '#1A1A4E');
  grad.addColorStop(1, '#0A0A2E');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // 별
  ctx.fillStyle = '#FFFFFF';
  for (let i = 0; i < 50; i++) {
    const sx = (i * 97) % w;
    const sy = (i * 53 + Math.sin(Date.now() * 0.001 + i) * 2) % (h * 0.4);
    ctx.beginPath();
    ctx.arc(sx, sy, rand(0.5, 1.5), 0, Math.PI * 2);
    ctx.fill();
  }

  // 타이틀 텍스트
  ctx.textAlign = 'center';

  // 1945 큰 글씨
  ctx.fillStyle = '#FFD700';
  ctx.font = `bold ${w * 0.18}px "Courier New", monospace`;
  ctx.fillText('1945', w / 2, h * 0.13);

  ctx.fillStyle = '#AACCFF';
  ctx.font = `bold ${w * 0.05}px "Courier New", monospace`;
  ctx.fillText('W E B  S H O O T E R', w / 2, h * 0.18);

  // 비행기 장식
  drawPlane(w / 2, h * 0.27, 'F-15', 1.5, false);

  if (titleInput.phase === 'nickname') {
    // 닉네임 입력
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `bold ${w * 0.045}px sans-serif`;
    ctx.fillText('CALL SIGN (닉네임)', w / 2, h * 0.4);

    // 입력 박스
    const boxW = w * 0.7;
    const boxH = h * 0.06;
    const boxX = (w - boxW) / 2;
    const boxY = h * 0.42;
    ctx.strokeStyle = '#4488FF';
    ctx.lineWidth = 2;
    ctx.strokeRect(boxX, boxY, boxW, boxH);
    ctx.fillStyle = 'rgba(20,40,80,0.8)';
    ctx.fillRect(boxX, boxY, boxW, boxH);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `${w * 0.05}px "Courier New", monospace`;
    ctx.textAlign = 'left';
    const cursor = Math.sin(titleInput.cursorBlink * 3) > 0 ? '|' : '';
    ctx.fillText(titleInput.nickname + cursor, boxX + 10, boxY + boxH * 0.7);
    ctx.textAlign = 'center';

    // 모바일 키보드 버튼들
    drawMobileKeyboard(w, h);

    // Enter 버튼
    if (titleInput.nickname.length > 0) {
      drawButton(w / 2, h * 0.92, w * 0.5, h * 0.055, 'NEXT ▶', '#44AA44');
    }
  }

  else if (titleInput.phase === 'country') {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `bold ${w * 0.045}px sans-serif`;
    ctx.fillText('SELECT COUNTRY (국적)', w / 2, h * 0.4);

    // 국가 목록
    const listH = h * 0.05;
    const startY = h * 0.44;
    const visibleCount = Math.min(8, COUNTRIES.length);

    for (let i = 0; i < visibleCount; i++) {
      const c = COUNTRIES[i];
      const yy = startY + i * listH;
      const isSelected = i === countrySelectIndex;

      if (isSelected) {
        ctx.fillStyle = 'rgba(68,136,255,0.4)';
        ctx.fillRect(w * 0.15, yy - listH * 0.35, w * 0.7, listH * 0.85);
      }

      ctx.fillStyle = isSelected ? '#FFDD44' : '#CCCCCC';
      ctx.font = `${w * 0.04}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(`${c.flag}  ${c.name}`, w / 2, yy + listH * 0.15);
    }

    // START 버튼
    drawButton(w / 2, h * 0.92, w * 0.5, h * 0.055, 'START ▶', '#44AA44');
  }
}

// 모바일 소프트 키보드
function drawMobileKeyboard(w, h) {
  const rows = [
    'QWERTYUIOP',
    'ASDFGHJKL',
    'ZXCVBNM⌫',
  ];
  const startY = h * 0.54;
  const keyH = h * 0.055;
  const gap = 2;

  rows.forEach((row, ri) => {
    const keyW = (w * 0.9) / row.length - gap;
    const offsetX = (w - (keyW + gap) * row.length) / 2;
    for (let ci = 0; ci < row.length; ci++) {
      const ch = row[ci];
      const kx = offsetX + ci * (keyW + gap);
      const ky = startY + ri * (keyH + gap);

      ctx.fillStyle = 'rgba(60,80,120,0.8)';
      ctx.fillRect(kx, ky, keyW, keyH);
      ctx.strokeStyle = '#5577AA';
      ctx.lineWidth = 1;
      ctx.strokeRect(kx, ky, keyW, keyH);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = `bold ${w * 0.035}px monospace`;
      ctx.textAlign = 'center';
      ctx.fillText(ch, kx + keyW / 2, ky + keyH * 0.7);
    }
  });

  // Space bar
  const spaceY = startY + 3 * (keyH + gap);
  const spaceW = w * 0.5;
  ctx.fillStyle = 'rgba(60,80,120,0.8)';
  ctx.fillRect((w - spaceW) / 2, spaceY, spaceW, keyH);
  ctx.strokeStyle = '#5577AA';
  ctx.lineWidth = 1;
  ctx.strokeRect((w - spaceW) / 2, spaceY, spaceW, keyH);
  ctx.fillStyle = '#AAAAAA';
  ctx.font = `${w * 0.03}px monospace`;
  ctx.textAlign = 'center';
  ctx.fillText('SPACE', w / 2, spaceY + keyH * 0.65);
}

function handleTitleClick(pos) {
  const w = canvas.width, h = canvas.height;

  if (titleInput.phase === 'nickname') {
    // 키보드 클릭 처리
    const rows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM⌫'];
    const startY = h * 0.54;
    const keyH = h * 0.055;
    const gap = 2;

    for (let ri = 0; ri < rows.length; ri++) {
      const row = rows[ri];
      const keyW = (w * 0.9) / row.length - gap;
      const offsetX = (w - (keyW + gap) * row.length) / 2;
      for (let ci = 0; ci < row.length; ci++) {
        const kx = offsetX + ci * (keyW + gap);
        const ky = startY + ri * (keyH + gap);
        if (pos.x >= kx && pos.x <= kx + keyW && pos.y >= ky && pos.y <= ky + keyH) {
          const ch = row[ci];
          if (ch === '⌫') {
            titleInput.nickname = titleInput.nickname.slice(0, -1);
          } else if (titleInput.nickname.length < 10) {
            titleInput.nickname += ch;
          }
          return;
        }
      }
    }

    // Space bar
    const spaceY = startY + 3 * (keyH + gap);
    const spaceW = w * 0.5;
    if (pos.x >= (w - spaceW) / 2 && pos.x <= (w + spaceW) / 2 &&
        pos.y >= spaceY && pos.y <= spaceY + keyH) {
      if (titleInput.nickname.length < 10) titleInput.nickname += ' ';
      return;
    }

    // NEXT 버튼
    if (titleInput.nickname.length > 0 && pos.y >= h * 0.89 && pos.y <= h * 0.97) {
      titleInput.phase = 'country';
    }
  }

  else if (titleInput.phase === 'country') {
    // 국가 선택
    const listH = h * 0.05;
    const startY = h * 0.44;
    for (let i = 0; i < Math.min(8, COUNTRIES.length); i++) {
      const yy = startY + i * listH;
      if (pos.y >= yy - listH * 0.35 && pos.y <= yy + listH * 0.5) {
        countrySelectIndex = i;
        return;
      }
    }
    // START 버튼
    if (pos.y >= h * 0.89 && pos.y <= h * 0.97) {
      titleInput.country = COUNTRIES[countrySelectIndex].code;
      state = 'SELECT';
    }
  }
}

// ── 버튼 헬퍼 ──
function drawButton(cx, cy, bw, bh, text, color) {
  ctx.fillStyle = color || '#4488FF';
  const r = bh * 0.3;
  ctx.beginPath();
  ctx.roundRect(cx - bw / 2, cy - bh / 2, bw, bh, r);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `bold ${bh * 0.5}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(text, cx, cy + bh * 0.15);
}

// ── 비행기 선택 화면 ──
function drawSelect() {
  const w = canvas.width, h = canvas.height;

  // 배경
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#0A1628');
  grad.addColorStop(1, '#1A2848');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFD700';
  ctx.font = `bold ${w * 0.06}px "Courier New", monospace`;
  ctx.fillText('SELECT AIRCRAFT', w / 2, h * 0.06);

  // 3개 비행기 카드
  const cardW = w * 0.85;
  const cardH = h * 0.24;
  const startY = h * 0.1;

  planeKeys.forEach((key, i) => {
    const spec = PLANES[key];
    const cy = startY + i * (cardH + h * 0.02);
    const isSelected = i === selectIndex;

    // 카드 배경
    ctx.fillStyle = isSelected ? 'rgba(68,136,255,0.3)' : 'rgba(30,50,80,0.6)';
    ctx.strokeStyle = isSelected ? '#4488FF' : '#334466';
    ctx.lineWidth = isSelected ? 3 : 1;
    ctx.beginPath();
    ctx.roundRect((w - cardW) / 2, cy, cardW, cardH, 8);
    ctx.fill();
    ctx.stroke();

    // 비행기 그림
    drawPlane((w - cardW) / 2 + cardW * 0.18, cy + cardH * 0.45, key, 1.6, false);

    // 스펙 텍스트
    const tx = (w - cardW) / 2 + cardW * 0.42;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#FFD700';
    ctx.font = `bold ${w * 0.04}px sans-serif`;
    ctx.fillText(spec.name, tx, cy + cardH * 0.2);

    ctx.fillStyle = '#88AACC';
    ctx.font = `${w * 0.03}px sans-serif`;
    ctx.fillText(spec.type, tx, cy + cardH * 0.33);

    // 스탯 바
    const stats = [
      { label: 'HP', value: spec.hp / 150, color: '#44CC44' },
      { label: 'SPD', value: spec.speed / 7, color: '#44AAFF' },
      { label: 'ATK', value: spec.attack / 5, color: '#FF4444' },
    ];
    stats.forEach((st, si) => {
      const sy = cy + cardH * 0.42 + si * cardH * 0.15;
      ctx.fillStyle = '#8899AA';
      ctx.font = `${w * 0.025}px monospace`;
      ctx.fillText(st.label, tx, sy + cardH * 0.06);

      const barX = tx + w * 0.1;
      const barW = cardW * 0.38;
      const barH = cardH * 0.06;
      ctx.fillStyle = '#1A2838';
      ctx.fillRect(barX, sy, barW, barH);
      ctx.fillStyle = st.color;
      ctx.fillRect(barX, sy, barW * st.value, barH);
    });

    // 특수기 이름
    ctx.fillStyle = '#FFAA22';
    ctx.font = `bold ${w * 0.028}px sans-serif`;
    ctx.fillText(`★ ${spec.specialName}`, tx, cy + cardH * 0.92);

    ctx.textAlign = 'center';
  });

  // 선택 확인 버튼
  drawButton(w / 2, h * 0.93, w * 0.5, h * 0.055, 'SORTIE! 출격!', '#CC4422');
}

function handleSelectClick(pos) {
  const w = canvas.width, h = canvas.height;
  const cardW = w * 0.85;
  const cardH = h * 0.24;
  const startY = h * 0.1;

  for (let i = 0; i < 3; i++) {
    const cy = startY + i * (cardH + h * 0.02);
    if (pos.x >= (w - cardW) / 2 && pos.x <= (w + cardW) / 2 &&
        pos.y >= cy && pos.y <= cy + cardH) {
      selectIndex = i;
      return;
    }
  }

  // 출격 버튼
  if (pos.y >= h * 0.9 && pos.y <= h * 0.96) {
    startGame();
  }
}

// ── 게임 시작 ──
function startGame() {
  selectedPlane = planeKeys[selectIndex];
  player = createPlayer(selectedPlane);
  enemies = [];
  playerBullets = [];
  enemyBullets = [];
  particles = [];
  score = 0;
  currentStage = 1;
  enemiesSpawned = 0;
  enemiesDefeated = 0;
  lastSpawnTime = 0;
  lastFireTime = 0;
  lives = 3;
  specialSpinUsed = false;
  specialUniqueUsed = false;
  isSpinning = false;
  spinTimer = 0;
  specialActiveTimer = 0;
  specialActiveType = null;
  screenShake = 0;
  invincibleTimer = 0;
  isRespawning = false;
  bgScrollY = 0;
  initBgObjects();
  state = 'GAME';
}

// ── 특수기 버튼 ──
function drawSpecialButtons() {
  const w = canvas.width, h = canvas.height;
  const btnSize = w * 0.1;
  const margin = w * 0.03;

  // 왼쪽 하단: 회전 회피
  const spinX = margin + btnSize / 2;
  const spinY = h - margin - btnSize / 2;
  ctx.globalAlpha = specialSpinUsed ? 0.3 : 0.9;
  ctx.fillStyle = '#2244AA';
  ctx.beginPath();
  ctx.arc(spinX, spinY, btnSize / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#4488FF';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `bold ${btnSize * 0.35}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('🔄', spinX, spinY + btnSize * 0.12);
  ctx.globalAlpha = 1;

  // 오른쪽 하단: 고유 특수기
  const specX = w - margin - btnSize / 2;
  const specY = h - margin - btnSize / 2;
  ctx.globalAlpha = specialUniqueUsed ? 0.3 : 0.9;
  ctx.fillStyle = '#AA4422';
  ctx.beginPath();
  ctx.arc(specX, specY, btnSize / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#FF6644';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `bold ${btnSize * 0.3}px sans-serif`;
  const specIcon = selectedPlane === 'F-15' ? '🚀' : selectedPlane === 'B-2' ? '⚡' : '🔥';
  ctx.fillText(specIcon, specX, specY + btnSize * 0.12);
  ctx.globalAlpha = 1;
}

function handleSpecialButtonClick(pos) {
  const w = canvas.width, h = canvas.height;
  const btnSize = w * 0.1;
  const margin = w * 0.03;

  // 회전 회피
  const spinX = margin + btnSize / 2;
  const spinY = h - margin - btnSize / 2;
  if (dist(pos, { x: spinX, y: spinY }) < btnSize / 2 && !specialSpinUsed && !isSpinning) {
    activateSpin();
    return true;
  }

  // 고유 특수기
  const specX = w - margin - btnSize / 2;
  const specY = h - margin - btnSize / 2;
  if (dist(pos, { x: specX, y: specY }) < btnSize / 2 && !specialUniqueUsed) {
    activateSpecial();
    return true;
  }

  return false;
}

function activateSpin() {
  specialSpinUsed = true;
  isSpinning = true;
  spinTimer = 180; // 3초 (60fps × 3)
  invincibleTimer = 180;
}

function activateSpecial() {
  specialUniqueUsed = true;
  const spec = PLANES[selectedPlane];

  if (spec.special === 'missile5x') {
    specialActiveType = 'missile5x';
    specialActiveTimer = 300; // 5초간 5배 미사일
  } else if (spec.special === 'emp') {
    // 전자파: 화면 내 모든 적기 피해 + 적 총알 제거
    enemies.forEach(e => {
      e.hp -= 5;
      spawnExplosion(e.x, e.y, 6, '#AA44FF');
    });
    enemyBullets = [];
    screenShake = 15;
    // 보라색 번쩍임 효과
    specialActiveType = 'emp';
    specialActiveTimer = 20;
  } else if (spec.special === 'firepillar') {
    specialActiveType = 'firepillar';
    specialActiveTimer = 180; // 3초간 불기둥
  }
}

// ── HUD 그리기 ──
function drawHUD() {
  const w = canvas.width, h = canvas.height;

  // HP 바
  const hpBarW = w * 0.35;
  const hpBarH = h * 0.02;
  const hpX = w * 0.03;
  const hpY = h * 0.02;

  ctx.fillStyle = '#1A1A2E';
  ctx.fillRect(hpX, hpY, hpBarW, hpBarH);
  const hpRatio = player.hp / player.maxHp;
  const hpColor = hpRatio > 0.5 ? '#44CC44' : hpRatio > 0.25 ? '#CCAA22' : '#CC2222';
  ctx.fillStyle = hpColor;
  ctx.fillRect(hpX, hpY, hpBarW * hpRatio, hpBarH);
  ctx.strokeStyle = '#446688';
  ctx.lineWidth = 1;
  ctx.strokeRect(hpX, hpY, hpBarW, hpBarH);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `bold ${w * 0.025}px monospace`;
  ctx.textAlign = 'left';
  ctx.fillText(`HP ${player.hp}/${player.maxHp}`, hpX, hpY + hpBarH + w * 0.03);

  // 목숨
  ctx.fillStyle = '#FFD700';
  ctx.font = `${w * 0.03}px sans-serif`;
  for (let i = 0; i < lives; i++) {
    ctx.fillText('✈', hpX + i * w * 0.05, hpY + hpBarH + w * 0.07);
  }

  // 점수
  ctx.textAlign = 'right';
  ctx.fillStyle = '#FFD700';
  ctx.font = `bold ${w * 0.04}px "Courier New", monospace`;
  ctx.fillText(`${score}`, w - w * 0.03, h * 0.04);

  // 스테이지
  ctx.fillStyle = '#88AACC';
  ctx.font = `bold ${w * 0.03}px monospace`;
  ctx.fillText(STAGES[currentStage].name, w - w * 0.03, h * 0.07);

  // 적 남은 수
  const stg = STAGES[currentStage];
  const remaining = stg.count - enemiesDefeated;
  ctx.fillStyle = '#CC6644';
  ctx.font = `${w * 0.025}px monospace`;
  ctx.fillText(`ENEMIES: ${remaining > 0 ? remaining : 0}`, w - w * 0.03, h * 0.1);
}

// ── 게임 오버 화면 ──
function drawGameOver() {
  const w = canvas.width, h = canvas.height;
  ctx.fillStyle = 'rgba(0,0,0,0.7)';
  ctx.fillRect(0, 0, w, h);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#FF4444';
  ctx.font = `bold ${w * 0.1}px "Courier New", monospace`;
  ctx.fillText('GAME', w / 2, h * 0.35);
  ctx.fillText('OVER', w / 2, h * 0.45);

  ctx.fillStyle = '#FFD700';
  ctx.font = `bold ${w * 0.06}px monospace`;
  ctx.fillText(`SCORE: ${score}`, w / 2, h * 0.55);

  ctx.fillStyle = '#88AACC';
  ctx.font = `${w * 0.035}px sans-serif`;
  ctx.fillText(`${STAGES[currentStage].name} / ${titleInput.nickname}`, w / 2, h * 0.62);

  drawButton(w / 2, h * 0.75, w * 0.5, h * 0.06, 'RETRY 재도전', '#4488FF');
  drawButton(w / 2, h * 0.83, w * 0.5, h * 0.06, 'TITLE 타이틀', '#666666');
}

function handleGameOverClick(pos) {
  const h = canvas.height;
  if (pos.y >= h * 0.72 && pos.y <= h * 0.78) {
    startGame();
  } else if (pos.y >= h * 0.80 && pos.y <= h * 0.86) {
    state = 'TITLE';
    titleInput.phase = 'nickname';
    titleInput.nickname = '';
  }
}

// ── 스테이지 클리어 화면 ──
function drawStageClear() {
  const w = canvas.width, h = canvas.height;
  ctx.fillStyle = 'rgba(0,0,20,0.8)';
  ctx.fillRect(0, 0, w, h);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#44FF44';
  ctx.font = `bold ${w * 0.08}px "Courier New", monospace`;
  ctx.fillText('STAGE', w / 2, h * 0.3);
  ctx.fillText('CLEAR!', w / 2, h * 0.39);

  ctx.fillStyle = '#FFD700';
  ctx.font = `bold ${w * 0.05}px monospace`;
  ctx.fillText(`SCORE: ${score}`, w / 2, h * 0.5);

  // 비행장 표현
  ctx.fillStyle = '#334433';
  ctx.fillRect(w * 0.1, h * 0.58, w * 0.8, h * 0.15);
  ctx.strokeStyle = '#FFFF44';
  ctx.setLineDash([8, 8]);
  ctx.strokeRect(w * 0.12, h * 0.59, w * 0.76, h * 0.13);
  ctx.setLineDash([]);

  // HP 회복 표시
  ctx.fillStyle = '#44CC44';
  ctx.font = `${w * 0.035}px sans-serif`;
  ctx.fillText('✚ HP 회복 완료 / HP Restored', w / 2, h * 0.66);

  // 다음 스테이지 정보
  if (currentStage < 10) {
    const next = STAGES[currentStage + 1];
    ctx.fillStyle = '#AACCFF';
    ctx.font = `bold ${w * 0.04}px sans-serif`;
    ctx.fillText(`NEXT: ${next.name}`, w / 2, h * 0.78);
    const stars = '★'.repeat(next.difficulty) + '☆'.repeat(5 - next.difficulty);
    ctx.fillText(stars, w / 2, h * 0.83);
  }

  drawButton(w / 2, h * 0.92, w * 0.5, h * 0.055, 'NEXT STAGE ▶', '#44AA44');
}

function handleStageClearClick(pos) {
  const h = canvas.height;
  if (pos.y >= h * 0.89 && pos.y <= h * 0.95) {
    // 다음 스테이지로
    if (currentStage < 10) {
      currentStage++;
      enemiesSpawned = 0;
      enemiesDefeated = 0;
      enemies = [];
      playerBullets = [];
      enemyBullets = [];
      specialSpinUsed = false;
      specialUniqueUsed = false;
      player.hp = player.maxHp;
      initBgObjects();
      state = 'GAME';
    }
  }
}

// ── 불기둥 효과 ──
function drawFirePillar() {
  if (specialActiveType !== 'firepillar' || specialActiveTimer <= 0) return;
  const w = canvas.width;
  const pillarW = 30;
  const cx = player.x;

  for (let y = 0; y < player.y - 20; y += 6) {
    const flicker = Math.sin(y * 0.1 + Date.now() * 0.01) * 5;
    ctx.fillStyle = `rgba(255,${100 + Math.random() * 100},0,${0.7 - y / player.y * 0.5})`;
    ctx.fillRect(cx - pillarW / 2 + flicker, y, pillarW, 8);
  }

  // 불기둥에 닿은 적 피해
  enemies.forEach(e => {
    if (Math.abs(e.x - cx) < pillarW && e.y < player.y) {
      e.hp -= 0.5;
      if (Math.random() < 0.3) spawnExplosion(e.x, e.y, 3, '#FF6600');
    }
  });
}

// ── EMP 번쩍임 효과 ──
function drawEMPFlash() {
  if (specialActiveType !== 'emp' || specialActiveTimer <= 0) return;
  ctx.fillStyle = `rgba(128,64,255,${specialActiveTimer / 20 * 0.3})`;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

// ── 5배 미사일 효과 ──
function fireBullets() {
  const now = Date.now();
  if (now - lastFireTime < PLAYER_FIRE_RATE) return;
  lastFireTime = now;

  const spec = PLANES[selectedPlane];
  const bSpeed = -8;

  if (specialActiveType === 'missile5x' && specialActiveTimer > 0) {
    // 5배 미사일: 부채꼴 발사
    for (let i = -2; i <= 2; i++) {
      playerBullets.push({
        x: player.x + i * 8,
        y: player.y - 20,
        w: BULLET_W,
        h: BULLET_H,
        vx: i * 1.5,
        vy: bSpeed,
        damage: spec.attack,
        color: '#FFAA22',
      });
    }
  } else {
    // 기본 발사: 2발
    playerBullets.push({
      x: player.x - 8,
      y: player.y - 20,
      w: BULLET_W,
      h: BULLET_H,
      vx: 0,
      vy: bSpeed,
      damage: spec.attack,
      color: '#44DDFF',
    });
    playerBullets.push({
      x: player.x + 8,
      y: player.y - 20,
      w: BULLET_W,
      h: BULLET_H,
      vx: 0,
      vy: bSpeed,
      damage: spec.attack,
      color: '#44DDFF',
    });
  }
}

// ── 적 총알 발사 ──
function enemyFire(enemy) {
  const stg = STAGES[currentStage];
  const angle = Math.atan2(player.y - enemy.y, player.x - enemy.x);
  const ey = enemy.y + enemy.h / 2;

  if (enemy.isBig) {
    // 대형 적기: 3방향 산탄
    for (let i = -1; i <= 1; i++) {
      const spread = i * 0.3;
      enemyBullets.push({
        x: enemy.x, y: ey,
        w: 6, h: 6,
        vx: Math.cos(angle + spread) * stg.bulletSpeed * 0.8,
        vy: Math.sin(angle + spread) * stg.bulletSpeed * 0.8,
        homing: false,
        color: '#FF8844',
      });
    }
    // 가끔 유도탄도 추가
    if (Math.random() < stg.homing) {
      enemyBullets.push({
        x: enemy.x, y: ey,
        w: 6, h: 6,
        vx: Math.cos(angle) * stg.bulletSpeed,
        vy: Math.sin(angle) * stg.bulletSpeed,
        homing: true,
        color: '#FF44FF',
      });
    }
  } else if (Math.random() < stg.homing) {
    // 소형 유도탄
    enemyBullets.push({
      x: enemy.x, y: ey,
      w: 5, h: 5,
      vx: Math.cos(angle) * stg.bulletSpeed,
      vy: Math.sin(angle) * stg.bulletSpeed,
      homing: true,
      color: '#FF44FF',
    });
  } else {
    // 소형 일반탄
    enemyBullets.push({
      x: enemy.x, y: ey,
      w: 4, h: 10,
      vx: Math.cos(angle) * stg.bulletSpeed * 0.3,
      vy: stg.bulletSpeed,
      homing: false,
      color: '#FF6644',
    });
  }
}

// ── 메인 업데이트 ──
function update(dt) {
  if (state !== 'GAME') return;
  if (!player) return;

  const stg = STAGES[currentStage];
  const now = Date.now();

  // 배경 스크롤
  bgScrollY += 1;

  // 리스폰 처리
  if (isRespawning) {
    respawnTimer--;
    if (respawnTimer <= 0) {
      isRespawning = false;
      player.hp = player.maxHp;
      player.x = canvas.width / 2;
      player.y = canvas.height * 0.8;
      invincibleTimer = 120; // 2초 무적
      specialSpinUsed = false;
      specialUniqueUsed = false;
    }
    return;
  }

  // 무적 타이머
  if (invincibleTimer > 0) invincibleTimer--;

  // 루프 회피
  if (isSpinning) {
    spinTimer--;
    if (spinTimer <= 0) isSpinning = false;
  }

  // 특수기 타이머
  if (specialActiveTimer > 0) {
    specialActiveTimer--;
    if (specialActiveTimer <= 0) specialActiveType = null;
  }

  // 화면 흔들림
  if (screenShake > 0) screenShake--;

  // 자동 발사
  fireBullets();

  // 적 스폰
  if (enemiesSpawned < stg.count && now - lastSpawnTime > stg.spawnMs) {
    spawnEnemy();
    lastSpawnTime = now;
  }

  // 플레이어 총알 이동
  playerBullets.forEach(b => {
    b.x += b.vx || 0;
    b.y += b.vy;
  });
  playerBullets = playerBullets.filter(b =>
    b.y > -20 && b.y < canvas.height + 20 && b.x > -20 && b.x < canvas.width + 20
  );

  // 적 이동 + 발사
  enemies.forEach(e => {
    if (e.movePattern === 'zigzag') {
      e.zigzagTimer++;
      if (e.zigzagTimer > 60) {
        e.zigzagDir *= -1;
        e.zigzagTimer = 0;
      }
      e.x += e.zigzagDir * e.speed * 0.5;
    }
    e.y += e.speed;
    e.x = clamp(e.x, ENEMY_W, canvas.width - ENEMY_W);

    // 적 발사
    e.fireTimer -= 16.67;
    if (e.fireTimer <= 0) {
      enemyFire(e);
      e.fireTimer = e.fireCooldown;
    }
  });

  // 적 총알 이동
  enemyBullets.forEach(b => {
    if (b.homing && player) {
      const angle = Math.atan2(player.y - b.y, player.x - b.x);
      b.vx += Math.cos(angle) * 0.05;
      b.vy += Math.sin(angle) * 0.05;
      const spd = Math.hypot(b.vx, b.vy);
      const maxSpd = STAGES[currentStage].bulletSpeed * 1.2;
      if (spd > maxSpd) {
        b.vx = b.vx / spd * maxSpd;
        b.vy = b.vy / spd * maxSpd;
      }
    }
    b.x += b.vx;
    b.y += b.vy;
  });
  enemyBullets = enemyBullets.filter(b =>
    b.y > -20 && b.y < canvas.height + 20 && b.x > -20 && b.x < canvas.width + 20
  );

  // 충돌: 플레이어 총알 vs 적
  playerBullets.forEach(b => {
    enemies.forEach(e => {
      if (rectCollide(
        { x: b.x - b.w / 2, y: b.y - b.h / 2, w: b.w, h: b.h },
        { x: e.x - e.w / 2, y: e.y - e.h / 2, w: e.w, h: e.h }
      )) {
        e.hp -= b.damage;
        b.y = -100; // 제거 마킹
        spawnExplosion(b.x, b.y, 3, '#FFCC44');

        if (e.hp <= 0) {
          if (e.isBig) {
            spawnExplosion(e.x, e.y, 30, null);
            spawnExplosion(e.x - 15, e.y - 10, 10, '#FF8822');
            spawnExplosion(e.x + 15, e.y + 10, 10, '#FFCC44');
            score += 500 * currentStage;
            screenShake = 12;
          } else {
            spawnExplosion(e.x, e.y, PARTICLE_COUNT, null);
            score += 100 * currentStage;
          }
          enemiesDefeated++;
          e.y = canvas.height + 100;
        }
      }
    });
  });

  // 충돌: 적 총알 vs 플레이어
  if (invincibleTimer <= 0 && !isSpinning) {
    enemyBullets.forEach(b => {
      if (rectCollide(
        { x: b.x - b.w / 2, y: b.y - b.h / 2, w: b.w, h: b.h },
        { x: player.x - 18, y: player.y - 18, w: 36, h: 36 }
      )) {
        player.hp -= 10;
        b.y = canvas.height + 100;
        screenShake = 8;
        spawnExplosion(player.x, player.y, 5, '#FF4444');

        if (player.hp <= 0) {
          playerDeath();
        }
      }
    });

    // 충돌: 적기 본체 vs 플레이어
    enemies.forEach(e => {
      if (rectCollide(
        { x: e.x - e.w / 2, y: e.y - e.h / 2, w: e.w, h: e.h },
        { x: player.x - 18, y: player.y - 18, w: 36, h: 36 }
      )) {
        player.hp -= e.isBig ? 40 : 20;
        e.hp -= 5;
        screenShake = e.isBig ? 18 : 12;
        spawnExplosion(player.x, player.y, 8, '#FF6600');
        if (player.hp <= 0) playerDeath();
        if (e.hp <= 0) {
          if (e.isBig) {
            spawnExplosion(e.x, e.y, 30, null);
            score += 500 * currentStage;
          } else {
            spawnExplosion(e.x, e.y, PARTICLE_COUNT, null);
            score += 100 * currentStage;
          }
          enemiesDefeated++;
          e.y = canvas.height + 100;
        }
      }
    });
  }

  // 화면 밖 적 제거
  enemies = enemies.filter(e => e.y < canvas.height + 50 && e.hp > 0);

  // 파티클 업데이트
  particles.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;
    p.vx *= 0.96;
    p.vy *= 0.96;
    p.life--;
  });
  particles = particles.filter(p => p.life > 0);

  // 스테이지 클리어 체크
  if (enemiesDefeated >= stg.count && enemies.length === 0) {
    state = 'STAGE_CLEAR';
  }
}

function playerDeath() {
  lives--;
  spawnExplosion(player.x, player.y, 25, null);
  screenShake = 20;

  if (lives <= 0) {
    state = 'GAMEOVER';
  } else {
    isRespawning = true;
    respawnTimer = 90; // 1.5초 후 리스폰
    player.x = -100;
    player.y = -100;
  }
}

// ── 메인 렌더링 ──
function draw() {
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  if (state === 'TITLE') { drawTitle(); return; }
  if (state === 'SELECT') { drawSelect(); return; }
  if (state === 'GAMEOVER') {
    drawSnowBackground();
    drawGameOver();
    return;
  }
  if (state === 'STAGE_CLEAR') {
    drawStageClear();
    return;
  }

  // ── GAME 상태 ──
  ctx.save();
  if (screenShake > 0) {
    ctx.translate(rand(-3, 3), rand(-3, 3));
  }

  // 배경
  drawSnowBackground();

  // 불기둥 효과
  drawFirePillar();

  // 적 총알
  enemyBullets.forEach(b => {
    ctx.fillStyle = b.color;
    if (b.homing) {
      ctx.beginPath();
      ctx.arc(b.x, b.y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,68,255,0.3)';
      ctx.beginPath();
      ctx.arc(b.x, b.y, 7, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h);
    }
  });

  // 적기
  enemies.forEach(e => {
    drawEnemy(e.x, e.y, e.type, e.isBig);
    // HP바
    if (e.hp < e.maxHp) {
      const barW = e.isBig ? 56 : 30;
      const barH = e.isBig ? 5 : 3;
      const offsetY = e.isBig ? BIG_ENEMY_H / 2 + 8 : ENEMY_H / 2 + 6;
      ctx.fillStyle = '#440000';
      ctx.fillRect(e.x - barW / 2, e.y - offsetY, barW, barH);
      ctx.fillStyle = e.isBig ? '#FF8822' : '#FF4444';
      ctx.fillRect(e.x - barW / 2, e.y - offsetY, barW * (e.hp / e.maxHp), barH);
      ctx.strokeStyle = '#FFFFFF33';
      ctx.strokeRect(e.x - barW / 2, e.y - offsetY, barW, barH);
    }
  });

  // 플레이어 총알
  playerBullets.forEach(b => {
    ctx.fillStyle = b.color;
    ctx.fillRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h);
    // 발광 효과
    ctx.fillStyle = `${b.color}44`;
    ctx.fillRect(b.x - b.w, b.y - b.h / 2, b.w * 2, b.h);
  });

  // 플레이어
  if (!isRespawning && player) {
    ctx.save();
    if (invincibleTimer > 0 && Math.floor(invincibleTimer / 4) % 2 === 0) {
      ctx.globalAlpha = 0.4;
    }
    if (isSpinning) {
      // 30도 기울이며 위로 올라갔다 안착 (3초)
      const total = 180;
      const elapsed = total - spinTimer;
      const progress = elapsed / total; // 0 → 1

      // 3단계: 기울며 상승(0~0.3) → 기울인 채 비행(0.3~0.7) → 수평 복귀 안착(0.7~1)
      let tilt = 0;        // 기울기 (라디안)
      let yOffset = 0;     // Y 이동
      let scaleBoost = 1;  // 크기 변화

      const maxTilt = 30 * Math.PI / 180; // 30도
      const liftHeight = canvas.height * 0.12;

      if (progress < 0.3) {
        // 기울며 상승
        const p = progress / 0.3; // 0→1
        const ease = p * p; // ease-in
        tilt = maxTilt * ease;
        yOffset = -liftHeight * ease;
        scaleBoost = 1 + 0.1 * ease;
      } else if (progress < 0.7) {
        // 기울인 채 비행 (살짝 흔들림)
        const p = (progress - 0.3) / 0.4;
        tilt = maxTilt + Math.sin(p * Math.PI * 4) * 0.05;
        yOffset = -liftHeight + Math.sin(p * Math.PI * 2) * 8;
        scaleBoost = 1.1;
      } else {
        // 수평 복귀 안착
        const p = (progress - 0.7) / 0.3; // 0→1
        const ease = 1 - (1 - p) * (1 - p); // ease-out
        tilt = maxTilt * (1 - ease);
        yOffset = -liftHeight * (1 - ease);
        scaleBoost = 1.1 - 0.1 * ease;
      }

      // 그림자
      ctx.save();
      ctx.globalAlpha = 0.15;
      ctx.translate(player.x + 10, player.y + 20);
      ctx.scale(1, 0.3);
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.ellipse(0, 0, 28 * scaleBoost, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 비행기 본체
      ctx.save();
      if (invincibleTimer > 0 && Math.floor(invincibleTimer / 4) % 2 === 0) {
        ctx.globalAlpha = 0.4;
      }
      ctx.translate(player.x, player.y + yOffset);
      ctx.rotate(-tilt);
      drawPlane(0, 0, selectedPlane, 1.3 * scaleBoost, false);
      ctx.restore();
    } else {
      drawPlane(player.x, player.y, selectedPlane, 1.3, false);
    }
    ctx.restore();
  }

  // 리스폰 카운트다운
  if (isRespawning) {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `bold ${w * 0.08}px monospace`;
    ctx.fillText(`LIVES: ${lives}`, w / 2, h / 2);
    ctx.font = `${w * 0.04}px sans-serif`;
    ctx.fillText('재출격 준비 중...', w / 2, h / 2 + w * 0.08);
  }

  // 파티클
  particles.forEach(p => {
    ctx.globalAlpha = p.life / p.maxLife;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * (p.life / p.maxLife), 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  // EMP 번쩍임
  drawEMPFlash();

  ctx.restore();

  // HUD (화면 흔들림 밖)
  drawHUD();
  drawSpecialButtons();
}

// ── 게임 루프 ──
let lastTime = 0;
function gameLoop(timestamp) {
  const dt = timestamp - lastTime;
  lastTime = timestamp;

  update(dt);
  draw();

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
