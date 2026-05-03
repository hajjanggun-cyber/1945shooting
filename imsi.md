# 1945shooting 프로젝트 방향 정리

작성일: 2026-05-03
작성자: Codex

## 핵심 콘셉트

레트로 1945 오락실 감성과 현대식 웹 슈팅 게임을 결합한 세로 스크롤 공중전 웹앱을 만든다.

중요한 방향은 특정 영상 게임을 그대로 복제하지 않는 것이다. 참고할 수 있는 것은 화면 구조, 긴장감, 드랍 요소, 스킬 버튼, 현대적인 이펙트 정도이며, 실제 게임은 `1945풍 공중전 + 현대적인 이펙트 + 성장형 스테이지`로 새롭게 설계한다.

## 기본 목표

- 장르: 세로 스크롤 슈팅
- 감성: 1945 오락실풍 공중전
- 표현: 현대적인 2D 그래픽, 광원, 폭발, 탄막 이펙트
- 플랫폼: 모바일/PC 브라우저 대응 웹앱
- 기준 화면비: 9:16
- 기준 캔버스: 720 x 1280
- PC 화면: 가운데 720 x 1280 게임 화면 고정, 양옆 배경 처리
- 모바일 화면: 세로 전체화면 대응
- 플레이 시간: 약 30분
- 기체 선택: 3대
- 난이도: 초반부터 긴장감 있게 어렵지만 불합리하지 않게
- 랭킹: 전 세계 최고 점수 랭킹

## 추천 기술 스택

### 클라이언트

- Vite
- TypeScript
- Phaser 3

Phaser 3를 추천하는 이유:

- 슈팅 게임 제작에 적합하다.
- 충돌 처리, 스프라이트 애니메이션, 총알/적기/보스/아이템 구현에 강하다.
- 웹 배포가 쉽다.

### 배포

- Cloudflare Pages

정적 웹앱 배포에 적합하며 GitHub와 연동해 자동 배포할 수 있다.

### 서버와 랭킹

- Cloudflare Workers
- Cloudflare D1
- Cloudflare Turnstile
- Cloudflare R2는 이미지/사운드 에셋이 많아진 뒤 도입 검토

추천 구조:

- Cloudflare Pages: 게임 클라이언트
- Cloudflare Workers: 점수 제출 API
- Cloudflare D1: 랭킹 DB
- Cloudflare Turnstile: 봇 방지

## 게임 이름 후보

- Sky Front 1945
- Iron Wings
- Storm Aces
- Warbird Strike

## 화면 구조

기본 화면은 세로형 9:16이다.

상단 UI:

- 체력
- 점수
- 챕터 진행률
- 일시정지
- 재화 또는 보석 표시

중앙 플레이 영역:

- 배경
- 적기
- 보스
- 탄막
- 아이템
- 코인/보석 드랍

하단 UI:

- 플레이어 기체
- 스킬 버튼 3개
- 폭탄 버튼

## 기체 3대 구성

처음에는 기체를 많이 늘리지 않고 3대만 확실히 다르게 만든다.

### 1. 밸런스형 기체

F-15 Eagle 느낌의 현대 전투기.

특징:

- 연사 속도 보통
- 데미지 보통
- 이동 속도 보통
- 초보자 추천

무기:

- 기본: 직선 3연발
- 강화: 5방향 탄
- 스킬: 전방 미사일 폭격

### 2. 화력형 기체

중폭격기 또는 묵직한 전투기 느낌.

특징:

- 이동 느림
- 공격력 강함
- 총알 크고 묵직함
- 보스전에 강함

무기:

- 기본: 대구경 탄
- 강화: 폭발탄
- 스킬: 화면 중앙 광역 폭격

### 3. 속도형 기체

날렵한 제트기 느낌.

특징:

- 이동 빠름
- 공격력 낮음
- 회피에 유리
- 숙련자용

무기:

- 기본: 빠른 레이저 탄
- 강화: 관통 레이저
- 스킬: 일정 시간 무적 + 고속 사격

## 30분 런닝타임 설계

전체 구조:

- 총 6챕터
- 챕터당 약 5분
- 마지막 챕터에서 최종 보스 등장

진행표:

| 시간 | 구간 | 내용 |
| --- | --- | --- |
| 0~5분 | 챕터 1 | 해안 기지 침투 |
| 5~10분 | 챕터 2 | 숲/정글 전장 |
| 10~15분 | 챕터 3 | 바다 위 항공전 |
| 15~20분 | 챕터 4 | 적 함대 공격 |
| 20~25분 | 챕터 5 | 고공 요새 돌파 |
| 25~30분 | 파이널 | 거대 보스전 |

초반 30초 안에 적 탄이 바로 등장해야 한다. 단, 피할 수 없는 패턴은 피하고 `피할 수는 있지만 긴장되는 난이도`를 목표로 한다.

## 난이도 설계

기본 방향:

- 초반부터 적 탄이 있다.
- 적기가 직선으로만 내려오지 않는다.
- 아이템을 먹으려면 위험 지역으로 이동해야 한다.
- 보스 패턴은 2~3단계로 변화한다.
- 후반부로 갈수록 탄막 밀도가 증가한다.

시간에 따라 증가시키는 값:

```ts
enemySpawnRate += time;
enemyBulletSpeed += chapter;
enemyHP += chapter;
bossPatternCount += chapter;
itemDropRate -= lateGame;
```

체감 난이도:

| 구간 | 난이도 |
| --- | --- |
| 0~5분 | 이미 긴장감 있음 |
| 5~10분 | 적 배치 복잡해짐 |
| 10~15분 | 탄막 증가 |
| 15~20분 | 중형기 다수 등장 |
| 20~25분 | 보스급 적 반복 등장 |
| 25~30분 | 최종 보스 패턴전 |

## 적기 종류

초기 개발 단계에서는 8종 정도로 시작한다.

### 1. 소형 전투기

- 직선으로 내려온다.
- HP가 낮다.

### 2. 곡선 이동 적

- 좌우로 휘면서 내려온다.
- 초반부터 등장시키면 난이도가 살아난다.

### 3. 저격형 적

- 플레이어 위치를 향해 단발 탄을 발사한다.

### 4. 탄막형 적

- 3방향 또는 5방향 탄을 발사한다.

### 5. 돌진형 적

- 화면에 등장한 뒤 플레이어 방향으로 급가속한다.

### 6. 중형 수송기

- HP가 높다.
- 파괴 시 아이템을 드랍한다.

### 7. 포탑/지상포

- 배경 위에 고정된다.
- 천천히 탄을 발사한다.

### 8. 보스

- 챕터마다 1마리 등장한다.
- 최종 보스는 3페이즈로 구성한다.

## 보스 설계

30분 게임 기준 보스는 총 6마리 정도가 적절하다.

### 챕터 1 보스

소형 전함 또는 대형 전투기.

패턴:

- 3방향 탄
- 미사일
- 좌우 이동

### 챕터 2 보스

정글 기지 포대.

패턴:

- 고정 포탑
- 십자 탄막
- 폭발 장판

### 챕터 3 보스

항공모함.

패턴:

- 전투기 소환
- 좌우 포격
- 유도 미사일

### 챕터 4 보스

쌍발 폭격기.

패턴:

- 분산탄
- 레이저 경고선
- 화면 절반 장악

### 챕터 5 보스

공중 요새.

패턴:

- 다중 포탑
- 부위 파괴
- 탄막 회전

### 파이널 보스

초거대 전투 비행선.

패턴:

- 1페이즈: 일반 탄막
- 2페이즈: 레이저 + 소환
- 3페이즈: 화면 전체 압박 패턴

## 점수 시스템

전 세계 랭킹을 위해 점수 구조를 명확히 한다.

점수 요소:

- 적 처치 점수
- 콤보 점수
- 피격 없이 클리어 보너스
- 보스 빠른 처치 보너스
- 남은 체력 보너스
- 최종 클리어 보너스

예시:

```ts
score =
  enemyKillScore
  + comboBonus
  + bossClearBonus
  + noHitBonus
  + survivalBonus;
```

## 랭킹 구조

랭킹은 3개로 나눈다.

- 오늘의 랭킹
- 주간 랭킹
- 전체 랭킹

이렇게 나누면 반복 플레이 동기가 생긴다.

## 랭킹 DB 초안

Cloudflare D1 테이블 초안:

```sql
CREATE TABLE scores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  player_name TEXT NOT NULL,
  score INTEGER NOT NULL,
  plane_type TEXT NOT NULL,
  clear_time INTEGER,
  reached_chapter INTEGER,
  created_at TEXT NOT NULL,
  client_hash TEXT
);
```

랭킹 조회:

```sql
SELECT player_name, score, plane_type, clear_time, created_at
FROM scores
ORDER BY score DESC
LIMIT 100;
```

## 치트 방지

웹게임은 점수 조작이 쉽기 때문에 최소 방어선을 둔다.

기본 방어:

- 점수 제출은 Workers API로만 가능하게 한다.
- 비정상적으로 높은 점수를 차단한다.
- 30분보다 비정상적으로 짧은 클리어 타임을 차단한다.
- 적 처치 수와 점수 비율을 검사한다.
- Cloudflare Turnstile을 적용한다.
- 1 IP당 짧은 시간 내 제출 횟수를 제한한다.

완벽한 치트 방지는 어렵다. 개인/소규모 게임 기준으로는 위 수준에서 시작하고, 실제 악용 패턴이 생기면 방어를 추가하는 방식이 현실적이다.

## 그래픽 퀄리티 방향

필요 에셋:

- 플레이어 기체 3대
- 각 기체별 강화 단계 이미지
- 적기 8종
- 보스 6종
- 탄환 이미지 8~12종
- 폭발 이펙트
- 아이템 이미지
- 배경 6종
- UI 버튼
- 랭킹 화면 UI
- 기체 선택 화면 UI

배경 스타일:

- 챕터 1: 바다와 섬
- 챕터 2: 정글
- 챕터 3: 해안 기지
- 챕터 4: 적 함대
- 챕터 5: 구름 위 공중전
- 챕터 6: 붉은 하늘의 최종 요새

그래픽 스타일:

- 반실사 2D 스프라이트
- 1945 오락실 감성
- 현대적인 빛 효과
- 화려한 폭발 이펙트
- 고해상도 2D 렌더링 기체

## AI 이미지 생성 프롬프트 전략

Gemini/GPT가 제안한 방향은 에셋 제작용으로 쓸 만하다. 특히 `top-down perspective`, `isolated on a solid background`, `game asset`, `seamless tiling vertically` 같은 조건은 좋다. 다만 현재 게임 목표가 `현대적인 그래픽의 1945풍 공중전`이므로 모든 에셋을 `pixel art`로 고정하면 최종 비주얼 방향이 좁아진다.

권장 방식:

- 프로토타입: 픽셀 아트 또는 단순한 2D 스프라이트로 빠르게 제작한다.
- 최종 에셋: 고해상도 2D 렌더링, 반실사, 탑다운, 현대적인 광원과 이펙트로 제작한다.
- AI 생성 프롬프트에는 `exact top-down orthographic view`를 반드시 넣는다.
- 기체는 단일 에셋으로 생성하고, 엔진 불꽃, 총알, 폭발, 스킬 이펙트는 별도 에셋 또는 코드 렌더링으로 분리한다.
- 배경 제거를 쉽게 하려면 투명 배경을 요청하되, 모델이 투명을 잘 못 만들면 순수 단색 배경을 사용한다.
- 검은 배경은 어두운 기체 외곽에 검은 테두리가 섞일 수 있으므로 최종 누끼용으로는 `solid chroma green background` 또는 `solid pure magenta background`가 더 안전하다.
- 스프라이트 시트는 AI가 프레임 정렬을 자주 망가뜨리므로, 먼저 단일 스프라이트를 생성한 뒤 필요한 애니메이션만 별도 제작한다.
- 특정 게임, 특정 영상, 특정 상표명을 직접 따라 하라는 표현은 피한다.

공통 네거티브 프롬프트:

```text
side view, front view, isometric view, perspective tilt, cockpit view, pilot portrait, landing gear extended, background scenery, text, logo, watermark, UI, motion blur, cropped wings, cut off, duplicate aircraft, malformed wings, asymmetrical silhouette, extra propellers, low resolution, blurry, noisy
```

### 최종용 공통 스타일 프롬프트

스프라이트용 공통 앞부분:

```text
Exact top-down orthographic view, high-resolution 2D game sprite, vertical scrolling arcade shooter asset, original military aircraft design, centered composition, readable silhouette, clean outline, detailed panel lines, modern lighting, subtle metallic highlights, no baked projectile effects, no engine flame attached, isolated on a solid chroma green background
```

픽셀 아트 프로토타입용 공통 앞부분:

```text
Exact top-down orthographic view, 2D pixel art sprite, retro vertical arcade shooter asset, original aircraft design, clean readable silhouette, sharp pixel edges, limited color palette, centered composition, isolated on a solid black background
```

### 플레이어 기체 프롬프트

밸런스형 기체:

```text
Exact top-down orthographic view, high-resolution 2D game sprite of an original balanced fighter jet for a vertical scrolling arcade shooter, sleek aerodynamic body, twin engines, medium wingspan, silver and metallic blue color scheme, clean readable silhouette, detailed panel lines, modern rim lighting, centered composition, isolated on a solid chroma green background, no text, no logo, no missiles firing
```

화력형 기체:

```text
Exact top-down orthographic view, high-resolution 2D game sprite of an original heavy assault bomber for a vertical scrolling arcade shooter, wide bulky fuselage, large wingspan, reinforced armor plates, multiple visible gun ports, dark olive green and gunmetal color scheme, powerful military silhouette, detailed mechanical panels, centered composition, isolated on a solid chroma green background, no text, no logo, no explosion effects
```

속도형 기체:

```text
Exact top-down orthographic view, high-resolution 2D game sprite of an original high-speed stealth fighter for a vertical scrolling arcade shooter, sharp triangular silhouette, narrow swept wings, dark graphite body with neon red accent lines, single large rear thruster housing, agile futuristic profile, crisp edges, centered composition, isolated on a solid chroma green background, no text, no logo, no motion blur
```

### 적군 에셋 프롬프트

소형 적기:

```text
Exact top-down orthographic view, high-resolution 2D game sprite of a small enemy fighter plane for a vertical scrolling arcade shooter, compact aggressive silhouette, rusty orange and dark grey color scheme, single nose propeller, simple readable shape for repeated enemies, light wear and scratches, centered composition, isolated on a solid chroma green background, no text, no logo
```

곡선 이동 적:

```text
Exact top-down orthographic view, high-resolution 2D game sprite of a nimble enemy interceptor aircraft for a vertical scrolling arcade shooter, curved wing shape, narrow body, yellow grey military color scheme, fast evasive silhouette, detailed but readable at small size, centered composition, isolated on a solid chroma green background, no text, no logo
```

저격형 적:

```text
Exact top-down orthographic view, high-resolution 2D game sprite of an enemy sniper aircraft for a vertical scrolling arcade shooter, long narrow fuselage, forward mounted heavy cannon, dark blue steel color scheme, precise dangerous silhouette, mechanical panel detail, centered composition, isolated on a solid chroma green background, no text, no logo
```

지상 포탑:

```text
Exact top-down orthographic view, high-resolution 2D game sprite of a heavy ground anti-aircraft turret, circular armored base, twin massive gun barrels pointing upward on screen, industrial military metal structure, bolts, vents, warning stripes, dark steel and olive drab color scheme, centered composition, isolated on a solid chroma green background, no text, no logo
```

챕터 보스:

```text
Exact top-down orthographic view, high-resolution 2D game boss sprite of a massive original flying fortress for a vertical scrolling arcade shooter, huge symmetrical silhouette, multiple laser turrets, armored wings, glowing red engine cores, dark steel plating, intricate mechanical parts, intimidating final boss presence, centered composition, isolated on a solid chroma green background, no text, no logo, no background scenery
```

### 배경 프롬프트

배경은 720 x 1280 한 장보다 더 길게 만들거나 여러 타일로 나누는 것이 좋다. 권장 크기는 `720 x 2560`, `720 x 3840`, 또는 720 폭 기준 세로 반복 타일이다.

해상 및 섬:

```text
Exact top-down aerial view, high-resolution 2D game background for a vertical scrolling arcade shooter, deep blue ocean, small tropical islands, reefs, military naval ships near a small port, original layout, vertically seamless scrolling background, detailed terrain, readable paths for gameplay, no UI, no text, 9:16 composition
```

군사 기지:

```text
Exact top-down aerial view, high-resolution 2D game background for a vertical scrolling arcade shooter, massive industrial military base, metal runways, oil tanks, concrete bunkers, hangars, glowing pipes, original layout, vertically seamless scrolling background, dark gritty atmosphere, no UI, no text, 9:16 composition
```

구름 레이어:

```text
Exact top-down view, high-resolution 2D cloud layer for parallax scrolling in a vertical arcade shooter, fluffy white clouds with soft semi-transparent edges, scattered pattern, vertically seamless tiling, clean sky layer, isolated on solid blue background, no aircraft, no text, no UI
```

최종 요새 배경:

```text
Exact top-down aerial view, high-resolution 2D game background for a vertical scrolling arcade shooter, red storm sky above a gigantic enemy aerial fortress, glowing engines, dark metal platforms, dramatic modern lighting, original design, vertically seamless scrolling layout, no UI, no text, 9:16 composition
```

### 권장 에셋 크기

- 플레이어 기체 원본: 512 x 512 PNG, 게임 내 표시 크기 96~160px
- 소형 적기 원본: 256 x 256 PNG, 게임 내 표시 크기 64~120px
- 중형 적기 원본: 384 x 384 PNG, 게임 내 표시 크기 120~220px
- 보스 원본: 1024 x 1024 또는 1024 x 1536 PNG, 게임 내 표시 크기 360~680px
- 탄환 원본: 64 x 64 또는 128 x 128 PNG
- 아이템 원본: 128 x 128 PNG
- 배경 원본: 720 x 2560 이상 PNG 또는 WebP
- UI 아이콘 원본: 256 x 256 PNG

### Midjourney용 파라미터 예시

스프라이트:

```text
--ar 1:1 --style raw --v 6 --no side view, isometric, text, logo, watermark, background scenery, cropped wings
```

배경:

```text
--ar 9:16 --style raw --v 6 --no text, logo, watermark, UI, aircraft closeup, character portrait
```

### Stable Diffusion 또는 Flux용 권장 설정

- 스프라이트는 1:1 비율로 생성한다.
- 배경은 9:16 또는 720 x 1280에 가까운 비율로 생성한다.
- 가능하면 투명 배경 모델 또는 배경 제거 후처리를 사용한다.
- img2img로 같은 실루엣을 유지한 강화 단계 변형을 만든다.
- ControlNet, reference image, seed 고정을 사용하면 기체 3대의 스타일 통일이 쉬워진다.

## 메뉴 화면

필요 메뉴:

- 게임 시작
- 기체 선택
- 랭킹
- 설정
- 조작법

## 게임 종료 화면

표시 항목:

- 최종 점수
- 생존 시간
- 처치 수
- 사용 기체
- 랭킹 등록
- 다시 하기

## 조작 방식

### PC

- 마우스 이동
- WASD 또는 방향키 이동
- Space: 폭탄
- Q/W/E: 스킬

### 모바일

- 손가락 드래그 이동
- 자동 사격
- 하단 버튼으로 스킬 사용

가장 좋은 방향은 `자동 사격 + 이동 집중`이다. 1945류 게임은 조작이 복잡하면 재미가 떨어진다.

## Codex 분석 메모

### 1. 바로 전체 30분 게임을 만들기보다 세로 슬라이스가 먼저다

처음부터 6챕터와 랭킹까지 한 번에 구현하면 범위가 너무 커진다. 먼저 1~2분짜리 플레이 가능한 세로 슬라이스를 만들어야 한다.

1차 세로 슬라이스 목표:

- 720 x 1280 기준 캔버스
- 기체 1대
- 기본 자동 사격
- 적기 3종
- 아이템 2종
- 미니 보스 1마리
- 점수/체력/진행률 UI
- 모바일 드래그와 PC 마우스 이동

이 단계에서 조작감, 충돌 판정, 탄 속도, 시야 확보, 모바일 프레임 안정성을 먼저 검증한다.

### 2. 현재 저장소는 기존 JS 게임이 있으므로 마이그레이션 전략이 필요하다

현재 복원된 프로젝트는 `index.html`, `game.js`, `stages.js` 중심의 바닐라 JS 구조다. 최종 목표가 Phaser 3 + TypeScript라면 다음 둘 중 하나를 선택해야 한다.

- 기존 JS를 유지하며 빠르게 프로토타입 확장
- Vite + TypeScript + Phaser 3로 구조를 새로 잡고 기존 로직을 참고해서 이전

장기적으로는 Phaser 3 + TypeScript 전환이 낫다. 다만 전환 직후에는 화면이 깨지거나 기능이 줄어들 수 있으므로, 첫 작업은 프로젝트 골격과 첫 플레이 루프를 안정적으로 만드는 것이 좋다.

### 3. 랭킹 서버는 게임 코어가 잡힌 뒤 붙이는 게 좋다

랭킹은 중요하지만 초반 개발의 핵심 위험은 서버가 아니라 게임이 재미있게 움직이는지다. 먼저 로컬 랭킹 또는 더미 랭킹 UI를 만들고, 이후 Cloudflare Workers + D1을 붙이는 순서가 좋다.

권장 순서:

- 로컬 점수 계산
- 게임 종료 화면
- 더미 랭킹 화면
- Workers 점수 제출 API
- D1 저장
- Turnstile과 rate limit

### 4. 에셋은 임시 도형으로 시작하고 곧바로 교체 가능한 구조가 필요하다

현대적인 그래픽을 목표로 하더라도 첫 구현부터 최종 에셋을 기다리면 개발이 느려진다. Phaser에서는 임시 스프라이트 또는 간단한 생성 텍스처로 먼저 만들고, 나중에 이미지 파일만 갈아끼울 수 있게 asset key를 안정적으로 잡는 방식이 좋다.

예시 asset key:

- `player-balanced`
- `player-heavy`
- `player-speed`
- `enemy-fighter`
- `enemy-sniper`
- `boss-chapter-1`
- `bullet-player-basic`
- `bullet-enemy-red`
- `fx-explosion-small`

### 5. 표절 방지는 기획 단계에서부터 분리해야 한다

영상에서 그대로 가져오면 안 되는 것:

- 특정 기체 디자인
- 특정 적 배치
- 특정 UI 배치와 아이콘 디자인
- 특정 보스 패턴 조합
- 특정 재화/성장 시스템의 외형

참고해도 되는 것:

- 세로 슈팅이라는 장르 문법
- 하단 플레이어, 상단 적기 구조
- 자동 사격
- 탄막 회피
- 스킬 버튼
- 아이템 드랍
- 현대적인 폭발과 빛 이펙트 방향

### 6. 난이도는 데이터로 조절 가능해야 한다

난이도 수치를 코드에 직접 박아두면 밸런싱이 어려워진다. 챕터별 설정을 `stages` 또는 별도 config로 분리하는 것이 좋다.

관리할 값:

- 적 등장 간격
- 적 이동 속도
- 적 탄속
- 적 체력
- 아이템 드랍률
- 보스 체력
- 보스 패턴 전환 타이밍

### 7. 다음 개발 명령 후보

다음 지시를 내릴 때는 아래 중 하나로 시작하면 바로 진행하기 좋다.

- `현재 JS 구조를 유지해서 위 방향으로 1차 프로토타입을 수정해줘`
- `Vite + TypeScript + Phaser 3 프로젝트로 갈아엎고 세로 슈팅 골격을 만들어줘`
- `기존 game.js를 분석해서 이 기획과 비교한 수정 계획을 만들어줘`
- `기체 선택 화면부터 만들어줘`
- `모바일/PC 대응 720x1280 캔버스 구조부터 만들어줘`
