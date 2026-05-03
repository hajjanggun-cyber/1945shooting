import Phaser from 'phaser';
import { getPlaneConfig, type PlaneConfig } from '../data/planes';
import { Bullet, type BulletFireConfig } from '../entities/Bullet';
import { Enemy } from '../entities/Enemy';
import { Player } from '../entities/Player';
import { BulletPool } from '../systems/BulletPool';
import { EnemySpawner } from '../systems/EnemySpawner';
import { ScrollingBackground } from '../systems/ScrollingBackground';
import { ScoreSystem } from '../systems/ScoreSystem';
import { StageManager } from '../systems/StageManager';
import {
  BULLET_POOL_DEFAULTS,
  GAME_HEIGHT,
  GAME_WIDTH,
  PLAYER_DEFAULTS,
  PLAYER_WEAPON_DEFAULTS,
  SCENE_KEYS,
} from '../constants';

export interface GameSceneData {
  planeType?: unknown;
}

export interface GameOverSceneData {
  score: number;
  survivalTime: number;
  planeType: PlaneConfig['planeType'];
  reachedChapter: number;
  kills: number;
  isClear: boolean;
}

export class GameScene extends Phaser.Scene {
  private stageManager?: StageManager;
  private scrollingBackground?: ScrollingBackground;
  private player?: Player;
  private planeConfig: PlaneConfig = getPlaneConfig(undefined);
  private playerBulletPool?: BulletPool;
  private enemySpawner?: EnemySpawner;
  private scoreSystem?: ScoreSystem;
  private scoreText?: Phaser.GameObjects.Text;
  private stageNameText?: Phaser.GameObjects.Text;
  private stageProgressText?: Phaser.GameObjects.Text;
  private stageProgressFill?: Phaser.GameObjects.Rectangle;
  private playerDebugText?: Phaser.GameObjects.Text;
  private kills = 0;
  private isGameEnded = false;
  private nextPlayerFireAt = 0;
  private readonly playerBulletFireConfig: BulletFireConfig = {
    owner: 'player',
    bulletType: 'player-basic',
    damage: PLAYER_WEAPON_DEFAULTS.bulletDamage,
    velocityX: PLAYER_WEAPON_DEFAULTS.bulletVelocityX,
    velocityY: PLAYER_WEAPON_DEFAULTS.bulletVelocityY,
    displayWidth: PLAYER_WEAPON_DEFAULTS.bulletDisplayWidth,
    displayHeight: PLAYER_WEAPON_DEFAULTS.bulletDisplayHeight,
    tint: PLAYER_WEAPON_DEFAULTS.bulletTint,
  };

  public constructor() {
    super(SCENE_KEYS.GAME);
  }

  public init(data: GameSceneData): void {
    this.planeConfig = getPlaneConfig(data?.planeType);
  }

  public create(): void {
    this.cameras.main.setBackgroundColor('#10243a');
    this.nextPlayerFireAt = 0;
    this.kills = 0;
    this.isGameEnded = false;
    this.stageManager = new StageManager();
    const currentStage = this.stageManager.getCurrentStage();

    this.scrollingBackground = new ScrollingBackground(this, {
      backgroundTextureKey: currentStage.backgroundKey,
    });

    this.player = new Player(this, {
      x: GAME_WIDTH / 2,
      y: GAME_HEIGHT * 0.82,
      planeType: this.planeConfig.planeType,
      textureKey: this.planeConfig.textureKey,
      maxHp: this.planeConfig.hp,
      movementSpeed: this.planeConfig.speed,
      followLerp: this.planeConfig.controlLerp,
    });

    this.playerBulletPool = new BulletPool(this, {
      size: BULLET_POOL_DEFAULTS.playerPoolSize,
    });
    this.enemySpawner = new EnemySpawner(this, {
      enemyTable: currentStage.spawnTable,
    });
    this.scoreSystem = new ScoreSystem();

    this.createStageHud(currentStage.name);
    this.createScoreHud();
    this.createCollisionHandlers();
    this.createDebugHud();

    this.input.keyboard?.once('keydown-ESC', () => {
      this.endGame(false);
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.handleSceneShutdown);
  }

  public update(time: number, delta: number): void {
    if (this.isGameEnded) {
      return;
    }

    this.stageManager?.update(delta);
    this.scrollingBackground?.update(delta);

    if (this.stageManager?.isStageComplete()) {
      this.updateStageHud();
      this.endGame(true);
      return;
    }

    this.player?.update(time, delta);
    this.handlePlayerAutoFire(time);
    this.playerBulletPool?.update(time, delta);
    this.enemySpawner?.update(time, delta, this.stageManager?.getDifficultySnapshot());
    this.updateStageHud();
    this.updatePlayerDebugText();
  }

  private createScoreHud(): void {
    this.scoreText = this.add
      .text(24, 24, 'SCORE 0', {
        color: '#ffffff',
        fontFamily: 'Consolas, monospace',
        fontSize: '30px',
      })
      .setDepth(100);
  }

  private createCollisionHandlers(): void {
    if (!this.playerBulletPool || !this.enemySpawner) {
      return;
    }

    this.physics.add.overlap(
      this.playerBulletPool.getGroup(),
      this.enemySpawner.getGroup(),
      this.handleBulletEnemyOverlap,
      undefined,
      this,
    );
  }

  private createDebugHud(): void {
    if (!PLAYER_DEFAULTS.showDebugPosition) {
      return;
    }

    this.playerDebugText = this.add
      .text(24, 66, '', {
        color: '#b8d7ff',
        fontFamily: 'Consolas, monospace',
        fontSize: '22px',
      })
      .setDepth(100);
  }

  private handlePlayerAutoFire(time: number): void {
    if (!this.player || !this.playerBulletPool || time < this.nextPlayerFireAt) {
      return;
    }

    this.nextPlayerFireAt = time + this.planeConfig.fireIntervalMs;
    this.firePlayerPattern();
  }

  private firePlayerPattern(): void {
    if (!this.player || !this.playerBulletPool) {
      return;
    }

    for (const shot of this.planeConfig.firePattern.shots) {
      this.playerBulletFireConfig.damage = shot.damage ?? this.planeConfig.bulletDamage;
      this.playerBulletFireConfig.velocityX =
        shot.velocityX ?? PLAYER_WEAPON_DEFAULTS.bulletVelocityX;
      this.playerBulletFireConfig.velocityY = shot.velocityY ?? this.planeConfig.bulletSpeed;
      this.playerBulletFireConfig.displayWidth = this.planeConfig.bulletDisplayWidth;
      this.playerBulletFireConfig.displayHeight = this.planeConfig.bulletDisplayHeight;
      this.playerBulletFireConfig.tint = this.planeConfig.bulletTint;

      this.playerBulletPool.fire(
        this.player.x + shot.offsetX,
        this.player.y + shot.offsetY,
        this.playerBulletFireConfig,
      );
    }
  }

  private readonly handleBulletEnemyOverlap = (
    bulletObject: unknown,
    enemyObject: unknown,
  ): void => {
    if (!(bulletObject instanceof Bullet) || !(enemyObject instanceof Enemy)) {
      return;
    }

    if (!bulletObject.active || !enemyObject.active || bulletObject.owner !== 'player') {
      return;
    }

    bulletObject.deactivate();

    const wasDestroyed = enemyObject.takeDamage(bulletObject.damage);

    if (wasDestroyed) {
      this.kills += 1;
      this.scoreSystem?.addScore(enemyObject.scoreValue, { source: enemyObject.enemyType });
      this.updateScoreText();
    }
  };

  private updateScoreText(): void {
    this.scoreText?.setText(`SCORE ${this.scoreSystem?.getScore() ?? 0}`);
  }

  private createStageHud(stageName: string): void {
    const progressBarWidth = 300;
    const progressBarHeight = 12;
    const progressBarX = GAME_WIDTH - progressBarWidth - 24;
    const progressBarY = 38;

    this.stageNameText = this.add
      .text(GAME_WIDTH / 2, 28, stageName.toUpperCase(), {
        color: '#dceaff',
        fontFamily: 'Arial, sans-serif',
        fontSize: '22px',
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(100);

    this.add
      .rectangle(
        progressBarX,
        progressBarY,
        progressBarWidth,
        progressBarHeight,
        0x142238,
        0.92,
      )
      .setOrigin(0, 0.5)
      .setStrokeStyle(1, 0x6c89b4, 0.75)
      .setDepth(100);

    this.stageProgressFill = this.add
      .rectangle(progressBarX, progressBarY, progressBarWidth, progressBarHeight, 0x7fb5ff, 0.95)
      .setOrigin(0, 0.5)
      .setScale(0, 1)
      .setDepth(101);

    this.stageProgressText = this.add
      .text(GAME_WIDTH - 24, 58, '00:00 / 05:00  0%', {
        color: '#dceaff',
        fontFamily: 'Consolas, monospace',
        fontSize: '19px',
        align: 'right',
      })
      .setOrigin(1, 0.5)
      .setDepth(100);
  }

  private updateStageHud(): void {
    if (!this.stageManager || !this.stageProgressFill || !this.stageProgressText) {
      return;
    }

    const stage = this.stageManager.getCurrentStage();
    const progress = this.stageManager.getProgress();
    const progressPercent = Math.round(progress * 100);
    const elapsedText = this.formatTime(this.stageManager.getElapsedTimeMs());
    const durationText = this.formatTime(stage.durationMs);

    this.stageProgressFill.setScale(progress, 1);
    this.stageProgressText.setText(`${elapsedText} / ${durationText}  ${progressPercent}%`);
  }

  private endGame(isClear: boolean): void {
    if (this.isGameEnded) {
      return;
    }

    this.isGameEnded = true;
    const currentStage = this.stageManager?.getCurrentStage();

    this.scene.start(SCENE_KEYS.GAME_OVER, {
      score: this.scoreSystem?.getScore() ?? 0,
      survivalTime: this.stageManager?.getElapsedTimeMs() ?? 0,
      planeType: this.planeConfig.planeType,
      reachedChapter: currentStage?.chapterId ?? 1,
      kills: this.kills,
      isClear,
    } satisfies GameOverSceneData);
  }

  private formatTime(milliseconds: number): string {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }

  private updatePlayerDebugText(): void {
    if (!this.player || !this.playerDebugText) {
      return;
    }

    const activeBulletCount = this.playerBulletPool?.getActiveBullets().length ?? 0;
    const activeEnemyCount = this.enemySpawner?.getActiveEnemies().length ?? 0;
    const difficulty = this.stageManager?.getDifficultyMultiplier() ?? 1;

    this.playerDebugText.setText(
      `PLANE ${this.planeConfig.displayName} HP ${this.player.hp}/${this.player.maxHp}\nPLAYER x:${Math.round(this.player.x)} y:${Math.round(this.player.y)}\nBULLETS ${activeBulletCount}\nENEMIES ${activeEnemyCount}\nKILLS ${this.kills}\nDIFF x${difficulty.toFixed(2)}`,
    );
  }

  private readonly handleSceneShutdown = (): void => {
    this.scrollingBackground?.destroy();
    this.playerBulletPool?.destroy();
    this.enemySpawner?.destroy();
    this.stageManager = undefined;
    this.scrollingBackground = undefined;
    this.playerBulletPool = undefined;
    this.enemySpawner = undefined;
    this.scoreSystem = undefined;
    this.player = undefined;
    this.scoreText = undefined;
    this.stageNameText = undefined;
    this.stageProgressText = undefined;
    this.stageProgressFill = undefined;
    this.playerDebugText = undefined;
  };
}
