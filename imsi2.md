# 1945shooting 작업 진행 정리

작성일: 2026-05-04
작성자: Codex

## 현재 프로젝트 방향

이 프로젝트는 1945 오락실 비행 슈팅 게임을 연상시키는 세로형 웹 슈팅 게임이다.

기준 구조:

- Vite
- TypeScript
- Phaser 3
- 기준 해상도 720 x 1280
- 9:16 세로형 웹 게임
- 모바일/PC 브라우저 대응
- Cloudflare Pages 배포 고려
- 랭킹 API는 Cloudflare Workers + D1 구조로 준비

기존 바닐라 JS 작업물은 삭제 대상으로 처리했다.

삭제된 레거시 항목:

- `game.js`
- `stages.js`
- `assets/`

현재 기준 작업물은 `src/`, `public/`, `worker/` 중심이다.

## 생성된 주요 프로젝트 파일

루트:

- `package.json`
- `package-lock.json`
- `vite.config.ts`
- `tsconfig.json`
- `index.html`
- `.gitignore`
- `.env.example`
- `wrangler.toml`
- `codex_pilsu.md`
- `imsi.md`
- `imsi2.md`

프론트엔드:

- `src/main.ts`
- `src/game/config.ts`
- `src/game/constants.ts`

Scene:

- `src/game/scenes/BootScene.ts`
- `src/game/scenes/MenuScene.ts`
- `src/game/scenes/PlaneSelectScene.ts`
- `src/game/scenes/GameScene.ts`
- `src/game/scenes/GameOverScene.ts`

Entities:

- `src/game/entities/Player.ts`
- `src/game/entities/Bullet.ts`
- `src/game/entities/Enemy.ts`

Systems:

- `src/game/systems/BulletPool.ts`
- `src/game/systems/EnemySpawner.ts`
- `src/game/systems/ScoreSystem.ts`
- `src/game/systems/ScrollingBackground.ts`
- `src/game/systems/StageManager.ts`
- `src/game/systems/RankingApi.ts`

Data:

- `src/game/data/assets.ts`
- `src/game/data/planes.ts`
- `src/game/data/enemies.ts`
- `src/game/data/stages.ts`

Worker:

- `worker/index.ts`
- `worker/types.ts`
- `worker/schema.sql`

## 구현 완료 기능

### 1. Vite + TypeScript + Phaser 3 프로젝트 골격

Vite 기반 npm 프로젝트로 전환했다.

실행 명령:

```powershell
npm.cmd install
npm.cmd run dev
npm.cmd run build
```

PowerShell에서 `npm`이 실행 정책에 막힐 수 있으므로 `npm.cmd`를 사용한다.

현재 로컬 dev 서버:

```text
http://localhost:5173
```

### 2. Scene 구조

현재 Scene 흐름:

```text
BootScene -> MenuScene -> PlaneSelectScene -> GameScene -> GameOverScene
```

각 Scene 역할:

- `BootScene`: 에셋 로딩, fallback texture 생성, 로딩 진행률 표시
- `MenuScene`: 시작 화면
- `PlaneSelectScene`: 기체 3대 선택
- `GameScene`: 실제 플레이
- `GameOverScene`: 결과 표시, 이름 입력, 점수 제출, 랭킹 표시

### 3. 720x1280 세로형 화면 구조

`index.html`에서 9:16 비율을 유지하도록 구성했다.

PC:

- 가운데 게임 화면 표시
- 최대 720 x 1280
- 남는 영역은 어두운 배경

모바일:

- 화면 크기에 맞춰 9:16 비율 유지
- 터치 조작 가능

### 4. 플레이어 기체

`Player.ts` 구현 완료.

기능:

- 화면 하단 중앙에서 시작
- 마우스 드래그 이동
- 터치 드래그 이동
- 이동 가능 영역 제한
- 화면 밖 이동 방지
- 보간 이동
- 기체 타입별 texture key 사용
- HP, 이동 속도, hitbox 설정 준비

기본 이동 영역:

```text
x: 전체 화면
y: 화면 높이 45% ~ 92%
```

### 5. 기체 3대 선택 구조

`planes.ts`와 `PlaneSelectScene.ts` 구현 완료.

기체:

- `BALANCE`
- `POWER`
- `SPEED`

각 기체별로 분리된 설정:

- textureKey
- hp
- speed
- controlLerp
- fireIntervalMs
- bulletDamage
- bulletSpeed
- bulletDisplayWidth
- bulletDisplayHeight
- bulletTint
- firePattern

현재 기체 특징:

- BALANCE: 보통 HP, 보통 속도, 정면 2발
- POWER: 높은 HP, 느린 이동, 느린 발사, 높은 데미지
- SPEED: 낮은 HP, 빠른 이동, 빠른 발사, 약한 탄

### 6. 자동 발사 시스템

`Bullet.ts`, `BulletPool.ts` 구현 완료.

기능:

- 플레이어가 자동으로 위쪽 발사
- 기본 정면 2발
- 기체별 발사 속도/탄속/데미지 반영
- 총알은 오브젝트 풀링 사용
- 화면 밖으로 나가면 삭제하지 않고 비활성화
- `getActiveBullets()` 제공
- Arcade Physics 기반 충돌 준비

### 7. 적기 스폰과 충돌

`Enemy.ts`, `EnemySpawner.ts`, `ScoreSystem.ts`, `enemies.ts` 구현 완료.

기능:

- 적기가 화면 위에서 아래로 스폰
- 소형 적기 1종
- 적 HP, speed, scoreValue 보유
- 플레이어 총알 충돌 처리
- 총알 충돌 시 총알 비활성화
- 적 HP 감소
- 적 파괴 시 점수 증가
- 적 처치 수 `kills` 집계
- Enemy도 풀링/Physics Group 기반 관리

### 8. 세로 스크롤 배경

`ScrollingBackground.ts` 구현 완료.

기능:

- `TileSprite` 기반 배경 스크롤
- 배경 레이어와 구름 레이어 분리
- 패럴랙스 속도 분리
- 배경 depth와 구름 depth 관리
- 실제 이미지가 없어도 fallback 배경 생성

현재 배경:

- 해상/섬 느낌 fallback background
- cloud layer fallback

### 9. 5분짜리 챕터 1 Stage 시스템

`StageManager.ts`, `stages.ts` 구현 완료.

챕터 1:

- 이름: `Chapter 1 - Ocean Front`
- 시간: 5분
- 배경: 해상/섬
- 적 테이블: 소형 적기
- bossId placeholder 준비

StageManager 기능:

- elapsedTime 관리
- progress 0~1 반환
- difficultyMultiplier 반환
- stage complete 여부 반환
- 여러 챕터 확장 가능 구조

시간이 지날수록 조정되는 요소:

- 적 스폰 간격 감소
- 적 속도 증가
- 적 HP 소폭 증가
- 점수 배율 증가

UI:

- 챕터명 표시
- 생존 시간 표시
- 진행률 바 표시

### 10. GameOver / 점수 제출 화면

`GameOverScene.ts` 구현 완료.

GameScene에서 전달하는 데이터:

- score
- survivalTime
- planeType
- reachedChapter
- kills
- isClear

GameOverScene 기능:

- 최종 점수 표시
- 생존 시간 표시
- 처치 수 표시
- 사용 기체 표시
- 플레이어 이름 입력
- Submit Score 버튼
- 랭킹 표시 영역
- Retry 버튼
- Menu 버튼

모바일 입력을 위해 Phaser DOM Element를 사용한다.

### 11. Cloudflare Workers + D1 점수 API

`worker/` 폴더 구현 완료.

API:

- `POST /scores`
- `GET /leaderboard?period=all|daily|weekly`

D1 테이블:

```sql
scores
```

필드:

- id
- player_name
- score
- plane_type
- clear_time
- reached_chapter
- kills
- created_at
- client_hash
- country

기본 검증:

- playerName 2~12자
- score 0 이상 정수
- 비정상적으로 큰 점수 거부
- clearTime 0 이상
- planeType은 BALANCE, POWER, SPEED만 허용
- reachedChapter 1~6
- kills 0 이상 정수
- 기본 plausibility check
- CORS 처리

운영 보완 사항:

- IP rate limit은 Cloudflare WAF/rate limit에서 보완 예정
- Turnstile 검증 위치 주석으로 준비

Cloudflare 명령 예시:

```powershell
npx wrangler d1 create sky-front-1945-scores
npx wrangler d1 execute sky-front-1945-scores --local --file=worker/schema.sql
npx wrangler d1 execute sky-front-1945-scores --remote --file=worker/schema.sql
npx wrangler dev
npx wrangler deploy
```

`wrangler.toml`의 `database_id`는 실제 D1 생성 후 교체해야 한다.

### 12. 프론트엔드 랭킹 API 연동

`RankingApi.ts` 구현 완료.

제공 함수:

- `submitScore()`
- `fetchLeaderboard()`

API URL 설정:

```text
VITE_RANKING_API_BASE_URL=https://your-ranking-worker.your-subdomain.workers.dev
```

`.env.example`에 예시를 추가했다.

### 13. AI 이미지 교체용 에셋 로딩 구조

`assets.ts`와 `BootScene.ts`를 정리했다.

에셋 카테고리:

- planes
- enemies
- bosses
- bullets
- backgrounds
- effects
- ui

주요 특징:

- 모든 texture key와 경로를 `assets.ts`에서 관리
- BootScene은 `GAME_ASSETS` 목록 기반으로 로드
- 로딩 진행률 표시
- 누락된 PNG는 같은 texture key로 fallback texture 생성
- Player, Enemy, Bullet, Background가 새 asset key 구조를 사용
- 보스 scale config 준비
- 폭발 이펙트는 spritesheet 교체 가능 구조 준비

AI 이미지 교체 예상 경로:

```text
public/assets/planes/player_balance.png
public/assets/planes/player_power.png
public/assets/planes/player_speed.png
public/assets/enemies/enemy_small_01.png
public/assets/bosses/boss_chapter_1.png
public/assets/bullets/player_bullet.png
public/assets/bullets/enemy_bullet.png
public/assets/backgrounds/bg_ocean_tile.png
public/assets/backgrounds/cloud_layer.png
public/assets/effects/explosion_small.png
public/assets/ui/panel.png
public/assets/ui/skill_button.png
public/assets/ui/bomb_button.png
```

## 현재 검증 상태

마지막 확인 기준:

```text
npm.cmd run build 성공
http://localhost:5173 응답 정상
```

로컬 dev 서버는 실행 중이었다.

```text
http://localhost:5173
```

## 현재 git 상태

주의: 사용자가 git commit/push 중간에 중단했다.

현재 상태:

- `git add -A`는 완료됨
- commit은 아직 생성되지 않음
- push도 아직 되지 않음
- 로컬 브랜치는 `origin/main`보다 1커밋 뒤
- 원격 `origin/main`에는 예전 "Clear all contents for fresh start" 커밋이 있음

즉, 다음에 푸시하려면 아래 흐름이 필요하다.

권장 흐름:

```powershell
git status --short --branch
git commit -m "Build Phaser shooting game foundation"
git rebase origin/main
npm.cmd run build
git push origin main
```

만약 rebase 중 충돌이 나면, 새 Vite/Phaser 구조를 기준으로 충돌을 해결해야 한다.

## 아직 구현하지 않은 것

아직 없는 기능:

- 플레이어 피격/사망 로직
- 적 탄막
- 적 이동 패턴 다양화
- 곡선 이동 적
- 저격형 적
- 돌진형 적
- 중형 수송기
- 포탑
- 보스
- 폭발 이펙트 실제 애니메이션
- 아이템/코인/보석 드랍
- 스킬 버튼/폭탄 버튼
- 사운드
- 실제 AI 생성 PNG 리소스
- Cloudflare 실제 배포와 D1 연결 확인
- Turnstile 검증
- 랭킹 UI 별도 화면

## 다음 작업 후보

다음에 이어서 하기 좋은 작업:

1. git commit/push 마무리
2. 플레이어 피격/HP/게임오버 조건 구현
3. 적 탄막과 적 총알 풀 구현
4. 폭발 이펙트 시스템 구현
5. 아이템 드랍 구현
6. 실제 AI 생성 PNG를 `public/assets/`에 넣고 표시 크기 튜닝
7. 챕터 1 미니 보스 구현
8. Cloudflare Worker 로컬 실행과 D1 테스트
9. 모바일 브라우저 실제 조작감 테스트
