import { BACKGROUND_ASSET_KEYS } from './assets';
import { EARLY_GAME_ENEMY_TABLE } from './enemies';
import type { EnemySpawnConfig } from '../entities/Enemy';

export interface StageDifficultyCurve {
  startMultiplier: number;
  endMultiplier: number;
  spawnIntervalMinScale: number;
  enemySpeedBonus: number;
  enemyHpBonus: number;
}

export interface StageConfig {
  chapterId: number;
  name: string;
  durationMs: number;
  backgroundKey: string;
  spawnTable: readonly EnemySpawnConfig[];
  bossId?: string;
  difficultyCurve: StageDifficultyCurve;
}

export const CHAPTER_ONE_STAGE: StageConfig = {
  chapterId: 1,
  name: 'Chapter 1 - Ocean Front',
  durationMs: 5 * 60 * 1000,
  backgroundKey: BACKGROUND_ASSET_KEYS.oceanTile,
  spawnTable: EARLY_GAME_ENEMY_TABLE,
  bossId: 'chapter-1-boss-placeholder',
  difficultyCurve: {
    startMultiplier: 1,
    endMultiplier: 1.75,
    spawnIntervalMinScale: 0.58,
    enemySpeedBonus: 0.28,
    enemyHpBonus: 0.5,
  },
};

export const STAGE_SEQUENCE = [CHAPTER_ONE_STAGE] as const;
