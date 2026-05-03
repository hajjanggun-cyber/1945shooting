import type Phaser from 'phaser';
import type { BulletType, EnemyType } from '../constants';
import type { PlaneType } from './planes';

export type AssetCategory = 'planes' | 'enemies' | 'bosses' | 'bullets' | 'backgrounds' | 'effects' | 'ui';
export type AssetLoadType = 'image' | 'spritesheet';
export type FallbackTextureKind =
  | 'plane'
  | 'enemy'
  | 'boss'
  | 'bullet-player'
  | 'bullet-enemy'
  | 'background-ocean'
  | 'cloud-layer'
  | 'effect'
  | 'ui';

export interface AssetDisplayConfig {
  maxDisplayWidth?: number;
  maxDisplayHeight?: number;
  displayWidth?: number;
  displayHeight?: number;
  scale?: number;
}

export interface GameAssetDefinition {
  key: string;
  path: string;
  category: AssetCategory;
  loadType: AssetLoadType;
  fallbackKind: FallbackTextureKind;
  display?: AssetDisplayConfig;
  frameConfig?: Phaser.Types.Loader.FileTypes.ImageFrameConfig;
}

export const PLANE_ASSET_KEYS: Record<PlaneType, string> = {
  balance: 'player-balance',
  power: 'player-power',
  speed: 'player-speed',
};

export const ENEMY_ASSET_KEYS: Record<EnemyType, string> = {
  'small-01': 'enemy-small-01',
};

export const BOSS_ASSET_KEYS = {
  chapter1: 'boss-chapter-1',
} as const;

export const BULLET_ASSET_KEYS: Record<BulletType, string> = {
  'player-basic': 'player-bullet',
  'enemy-basic': 'enemy-bullet',
};

export const BACKGROUND_ASSET_KEYS = {
  oceanTile: 'bg-ocean-tile',
  cloudLayer: 'cloud-layer',
} as const;

export const EFFECT_ASSET_KEYS = {
  explosionSmall: 'fx-explosion-small',
} as const;

export const UI_ASSET_KEYS = {
  panel: 'ui-panel',
  skillButton: 'ui-skill-button',
  bombButton: 'ui-bomb-button',
} as const;

export const PLANE_ASSETS: readonly GameAssetDefinition[] = [
  {
    key: PLANE_ASSET_KEYS.balance,
    path: 'assets/planes/player_balance.png',
    category: 'planes',
    loadType: 'image',
    fallbackKind: 'plane',
    display: { maxDisplayWidth: 132, maxDisplayHeight: 160 },
  },
  {
    key: PLANE_ASSET_KEYS.power,
    path: 'assets/planes/player_power.png',
    category: 'planes',
    loadType: 'image',
    fallbackKind: 'plane',
    display: { maxDisplayWidth: 150, maxDisplayHeight: 172 },
  },
  {
    key: PLANE_ASSET_KEYS.speed,
    path: 'assets/planes/player_speed.png',
    category: 'planes',
    loadType: 'image',
    fallbackKind: 'plane',
    display: { maxDisplayWidth: 120, maxDisplayHeight: 150 },
  },
];

export const ENEMY_ASSETS: readonly GameAssetDefinition[] = [
  {
    key: ENEMY_ASSET_KEYS['small-01'],
    path: 'assets/enemies/enemy_small_01.png',
    category: 'enemies',
    loadType: 'image',
    fallbackKind: 'enemy',
    display: { displayWidth: 82, displayHeight: 82 },
  },
];

export const BOSS_ASSETS: readonly GameAssetDefinition[] = [
  {
    key: BOSS_ASSET_KEYS.chapter1,
    path: 'assets/bosses/boss_chapter_1.png',
    category: 'bosses',
    loadType: 'image',
    fallbackKind: 'boss',
    display: { scale: 0.55 },
  },
];

export const BULLET_ASSETS: readonly GameAssetDefinition[] = [
  {
    key: BULLET_ASSET_KEYS['player-basic'],
    path: 'assets/bullets/player_bullet.png',
    category: 'bullets',
    loadType: 'image',
    fallbackKind: 'bullet-player',
    display: { displayWidth: 12, displayHeight: 34 },
  },
  {
    key: BULLET_ASSET_KEYS['enemy-basic'],
    path: 'assets/bullets/enemy_bullet.png',
    category: 'bullets',
    loadType: 'image',
    fallbackKind: 'bullet-enemy',
    display: { displayWidth: 14, displayHeight: 28 },
  },
];

export const BACKGROUND_ASSETS: readonly GameAssetDefinition[] = [
  {
    key: BACKGROUND_ASSET_KEYS.oceanTile,
    path: 'assets/backgrounds/bg_ocean_tile.png',
    category: 'backgrounds',
    loadType: 'image',
    fallbackKind: 'background-ocean',
  },
  {
    key: BACKGROUND_ASSET_KEYS.cloudLayer,
    path: 'assets/backgrounds/cloud_layer.png',
    category: 'backgrounds',
    loadType: 'image',
    fallbackKind: 'cloud-layer',
  },
];

export const EFFECT_ASSETS: readonly GameAssetDefinition[] = [
  {
    key: EFFECT_ASSET_KEYS.explosionSmall,
    path: 'assets/effects/explosion_small.png',
    category: 'effects',
    loadType: 'spritesheet',
    fallbackKind: 'effect',
    frameConfig: { frameWidth: 128, frameHeight: 128 },
  },
];

export const UI_ASSETS: readonly GameAssetDefinition[] = [
  {
    key: UI_ASSET_KEYS.panel,
    path: 'assets/ui/panel.png',
    category: 'ui',
    loadType: 'image',
    fallbackKind: 'ui',
  },
  {
    key: UI_ASSET_KEYS.skillButton,
    path: 'assets/ui/skill_button.png',
    category: 'ui',
    loadType: 'image',
    fallbackKind: 'ui',
  },
  {
    key: UI_ASSET_KEYS.bombButton,
    path: 'assets/ui/bomb_button.png',
    category: 'ui',
    loadType: 'image',
    fallbackKind: 'ui',
  },
];

export const GAME_ASSETS: readonly GameAssetDefinition[] = [
  ...PLANE_ASSETS,
  ...ENEMY_ASSETS,
  ...BOSS_ASSETS,
  ...BULLET_ASSETS,
  ...BACKGROUND_ASSETS,
  ...EFFECT_ASSETS,
  ...UI_ASSETS,
];

export const ASSET_DIRECTORIES: Record<AssetCategory | 'audio', string> = {
  planes: 'assets/planes',
  enemies: 'assets/enemies',
  bosses: 'assets/bosses',
  bullets: 'assets/bullets',
  backgrounds: 'assets/backgrounds',
  effects: 'assets/effects',
  ui: 'assets/ui',
  audio: 'assets/audio',
};
