import Phaser from 'phaser';
import { Enemy } from '../entities/Enemy';
import {
  ENEMY_POOL_DEFAULTS,
  ENEMY_SPAWNER_DEFAULTS,
  GAME_WIDTH,
} from '../constants';
import { EARLY_GAME_ENEMY_TABLE } from '../data/enemies';
import type { EnemySpawnConfig } from '../entities/Enemy';
import type { StageDifficultySnapshot } from './StageManager';

export interface EnemySpawnerConfig {
  poolSize?: number;
  spawnIntervalMs?: number;
  initialSpawnDelayMs?: number;
  spawnY?: number;
  spawnXPadding?: number;
  enemyTable?: readonly EnemySpawnConfig[];
}

export class EnemySpawner {
  private readonly scene: Phaser.Scene;
  private readonly enemies: Enemy[] = [];
  private readonly activeEnemies: Enemy[] = [];
  private readonly group: Phaser.Physics.Arcade.Group;
  private readonly spawnIntervalMs: number;
  private readonly spawnY: number;
  private readonly spawnXPadding: number;
  private readonly enemyTable: readonly EnemySpawnConfig[];

  private nextSpawnAt: number;
  private nextSearchIndex = 0;
  private readonly adjustedEnemyConfig: EnemySpawnConfig;

  public constructor(scene: Phaser.Scene, config: EnemySpawnerConfig = {}) {
    this.scene = scene;
    this.group = scene.physics.add.group({ runChildUpdate: false, allowGravity: false });
    this.spawnIntervalMs = config.spawnIntervalMs ?? ENEMY_SPAWNER_DEFAULTS.spawnIntervalMs;
    this.spawnY = config.spawnY ?? ENEMY_SPAWNER_DEFAULTS.spawnY;
    this.spawnXPadding = config.spawnXPadding ?? ENEMY_SPAWNER_DEFAULTS.spawnXPadding;
    this.enemyTable = config.enemyTable ?? EARLY_GAME_ENEMY_TABLE;
    this.nextSpawnAt = config.initialSpawnDelayMs ?? ENEMY_SPAWNER_DEFAULTS.initialSpawnDelayMs;
    this.adjustedEnemyConfig = { ...this.enemyTable[0] };

    const poolSize = config.poolSize ?? ENEMY_POOL_DEFAULTS.poolSize;
    const offscreenPadding = ENEMY_POOL_DEFAULTS.offscreenPadding;

    for (let index = 0; index < poolSize; index += 1) {
      const enemy = new Enemy(scene, offscreenPadding);
      this.enemies.push(enemy);
      this.group.add(enemy);
      enemy.deactivate();
    }
  }

  public update(
    time: number,
    delta: number,
    difficulty: StageDifficultySnapshot = {
      multiplier: 1,
      spawnIntervalScale: 1,
      enemySpeedScale: 1,
      enemyHpBonus: 0,
    },
  ): void {
    this.spawnByTimer(time, difficulty);

    for (let index = this.activeEnemies.length - 1; index >= 0; index -= 1) {
      const enemy = this.activeEnemies[index];

      enemy.update(time, delta);

      if (!enemy.active) {
        this.removeActiveEnemyAt(index);
      }
    }
  }

  public getActiveEnemies(): readonly Enemy[] {
    return this.activeEnemies;
  }

  public getGroup(): Phaser.Physics.Arcade.Group {
    return this.group;
  }

  public destroy(): void {
    for (const enemy of this.enemies) {
      enemy.destroy();
    }

    this.enemies.length = 0;
    this.activeEnemies.length = 0;
    this.group.destroy(false);
  }

  private spawnByTimer(time: number, difficulty: StageDifficultySnapshot): void {
    if (time < this.nextSpawnAt) {
      return;
    }

    this.nextSpawnAt = time + this.spawnIntervalMs * difficulty.spawnIntervalScale;
    this.spawnEnemy(difficulty);
  }

  private spawnEnemy(difficulty: StageDifficultySnapshot): void {
    const enemy = this.getInactiveEnemy();

    if (!enemy) {
      return;
    }

    const enemyConfig = this.createAdjustedEnemyConfig(this.pickEnemyConfig(), difficulty);
    const x = Phaser.Math.Between(this.spawnXPadding, GAME_WIDTH - this.spawnXPadding);

    enemy.spawn(x, this.spawnY, enemyConfig);
    this.activeEnemies.push(enemy);
  }

  private pickEnemyConfig(): EnemySpawnConfig {
    return this.enemyTable[Phaser.Math.Between(0, this.enemyTable.length - 1)];
  }

  private createAdjustedEnemyConfig(
    baseConfig: EnemySpawnConfig,
    difficulty: StageDifficultySnapshot,
  ): EnemySpawnConfig {
    this.adjustedEnemyConfig.enemyType = baseConfig.enemyType;
    this.adjustedEnemyConfig.textureKey = baseConfig.textureKey;
    this.adjustedEnemyConfig.maxHp = Math.max(
      1,
      Math.round(baseConfig.maxHp + difficulty.enemyHpBonus),
    );
    this.adjustedEnemyConfig.speed = baseConfig.speed * difficulty.enemySpeedScale;
    this.adjustedEnemyConfig.scoreValue = Math.round(baseConfig.scoreValue * difficulty.multiplier);
    this.adjustedEnemyConfig.movementType = baseConfig.movementType;
    this.adjustedEnemyConfig.displayWidth = baseConfig.displayWidth;
    this.adjustedEnemyConfig.displayHeight = baseConfig.displayHeight;
    this.adjustedEnemyConfig.tint = baseConfig.tint;
    this.adjustedEnemyConfig.hitboxScaleX = baseConfig.hitboxScaleX;
    this.adjustedEnemyConfig.hitboxScaleY = baseConfig.hitboxScaleY;

    return this.adjustedEnemyConfig;
  }

  private getInactiveEnemy(): Enemy | undefined {
    const enemyCount = this.enemies.length;

    for (let offset = 0; offset < enemyCount; offset += 1) {
      const index = (this.nextSearchIndex + offset) % enemyCount;
      const enemy = this.enemies[index];

      if (!enemy.active) {
        this.nextSearchIndex = (index + 1) % enemyCount;
        return enemy;
      }
    }

    return undefined;
  }

  private removeActiveEnemyAt(index: number): void {
    const lastIndex = this.activeEnemies.length - 1;

    if (index !== lastIndex) {
      this.activeEnemies[index] = this.activeEnemies[lastIndex];
    }

    this.activeEnemies.pop();
  }
}
