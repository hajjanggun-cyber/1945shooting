import type { EnemySpawnConfig } from '../entities/Enemy';

export const SMALL_ENEMY_CONFIG: EnemySpawnConfig = {
  enemyType: 'small-01',
  maxHp: 2,
  speed: 245,
  scoreValue: 100,
  movementType: 'straight',
  displayWidth: 82,
  displayHeight: 82,
  tint: 0xffffff,
  hitboxScaleX: 0.62,
  hitboxScaleY: 0.7,
};

export const EARLY_GAME_ENEMY_TABLE = [SMALL_ENEMY_CONFIG] as const;
