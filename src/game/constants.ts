import type { PlaneType } from './data/planes';
import {
  BACKGROUND_ASSET_KEYS,
  BULLET_ASSET_KEYS,
  ENEMY_ASSET_KEYS,
  PLANE_ASSET_KEYS,
} from './data/assets';
export type { PlaneType } from './data/planes';

export const GAME_WIDTH = 720;
export const GAME_HEIGHT = 1280;

export type BulletOwner = 'player' | 'enemy';
export type BulletType = 'player-basic' | 'enemy-basic';
export type EnemyType = 'small-01';
export type EnemyMovementType = 'straight';

export interface PlayerMovementBoundsRatio {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export const SCENE_KEYS = {
  BOOT: 'BootScene',
  MENU: 'MenuScene',
  PLANE_SELECT: 'PlaneSelectScene',
  GAME: 'GameScene',
  GAME_OVER: 'GameOverScene',
} as const;

export type SceneKey = (typeof SCENE_KEYS)[keyof typeof SCENE_KEYS];

export const PLAYER_PLANE_TEXTURE_KEYS: Record<PlaneType, string> = PLANE_ASSET_KEYS;
export const BULLET_TEXTURE_KEYS: Record<BulletType, string> = BULLET_ASSET_KEYS;
export const ENEMY_TEXTURE_KEYS: Record<EnemyType, string> = ENEMY_ASSET_KEYS;
export const BACKGROUND_TEXTURE_KEYS = BACKGROUND_ASSET_KEYS;

export const PLAYER_MOVEMENT_BOUNDS_RATIO = {
  minX: 0,
  maxX: 1,
  minY: 0.45,
  maxY: 0.92,
} as const satisfies PlayerMovementBoundsRatio;

export const PLAYER_FULL_MOVEMENT_BOUNDS_RATIO = {
  minX: 0,
  maxX: 1,
  minY: 0,
  maxY: 1,
} as const satisfies PlayerMovementBoundsRatio;

export const PLAYER_DEFAULTS = {
  planeType: 'balance',
  maxDisplayWidth: 132,
  maxDisplayHeight: 160,
  followLerp: 0.34,
  hitboxScaleX: 0.42,
  hitboxScaleY: 0.48,
  showDebugPosition: true,
} as const satisfies {
  planeType: PlaneType;
  maxDisplayWidth: number;
  maxDisplayHeight: number;
  followLerp: number;
  hitboxScaleX: number;
  hitboxScaleY: number;
  showDebugPosition: boolean;
};

export const BULLET_POOL_DEFAULTS = {
  playerPoolSize: 96,
  offscreenPadding: 96,
} as const;

export const PLAYER_WEAPON_DEFAULTS = {
  fireIntervalMs: 120,
  bulletVelocityY: -900,
  bulletVelocityX: 0,
  bulletDamage: 1,
  bulletDisplayWidth: 12,
  bulletDisplayHeight: 34,
  bulletTint: 0x82f3ff,
} as const;

export const ENEMY_POOL_DEFAULTS = {
  poolSize: 36,
  offscreenPadding: 128,
} as const;

export const ENEMY_SPAWNER_DEFAULTS = {
  spawnIntervalMs: 700,
  initialSpawnDelayMs: 350,
  spawnY: -90,
  spawnXPadding: 76,
} as const;

export const SCORE_DEFAULTS = {
  startScore: 0,
} as const;

export const SCROLLING_BACKGROUND_DEFAULTS = {
  backgroundSpeed: 82,
  cloudSpeed: 132,
  backgroundDepth: -100,
  cloudDepth: 4,
  backgroundAlpha: 1,
  cloudAlpha: 0.35,
} as const;
