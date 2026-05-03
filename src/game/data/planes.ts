import { PLANE_ASSET_KEYS } from './assets';

export type PlaneType = 'balance' | 'power' | 'speed';

export interface PlaneFirePatternShot {
  offsetX: number;
  offsetY: number;
  velocityX?: number;
  velocityY?: number;
  damage?: number;
}

export interface PlaneFirePattern {
  id: string;
  shots: readonly PlaneFirePatternShot[];
}

export interface PlaneConfig {
  planeType: PlaneType;
  displayName: string;
  roleName: string;
  featureText: string;
  textureKey: string;
  hp: number;
  speed: number;
  controlLerp: number;
  fireIntervalMs: number;
  bulletDamage: number;
  bulletSpeed: number;
  bulletDisplayWidth: number;
  bulletDisplayHeight: number;
  bulletTint: number;
  hpRank: number;
  speedRank: number;
  firepowerRank: number;
  firePattern: PlaneFirePattern;
}

export const DEFAULT_PLANE_TYPE: PlaneType = 'balance';

export const PLANE_SELECT_ORDER: readonly PlaneType[] = ['balance', 'power', 'speed'];

export const PLANE_CONFIGS: Record<PlaneType, PlaneConfig> = {
  balance: {
    planeType: 'balance',
    displayName: 'BALANCE',
    roleName: 'Standard Fighter',
    featureText: 'Stable handling and reliable twin shots.',
    textureKey: PLANE_ASSET_KEYS.balance,
    hp: 3,
    speed: 680,
    controlLerp: 0.34,
    fireIntervalMs: 120,
    bulletDamage: 1,
    bulletSpeed: -900,
    bulletDisplayWidth: 12,
    bulletDisplayHeight: 34,
    bulletTint: 0x82f3ff,
    hpRank: 3,
    speedRank: 3,
    firepowerRank: 3,
    firePattern: {
      id: 'balance-forward-double',
      shots: [
        { offsetX: -18, offsetY: -76 },
        { offsetX: 18, offsetY: -76 },
      ],
    },
  },
  power: {
    planeType: 'power',
    displayName: 'POWER',
    roleName: 'Heavy Bomber',
    featureText: 'Slower movement, high HP, heavy damage.',
    textureKey: PLANE_ASSET_KEYS.power,
    hp: 5,
    speed: 520,
    controlLerp: 0.26,
    fireIntervalMs: 170,
    bulletDamage: 2,
    bulletSpeed: -820,
    bulletDisplayWidth: 18,
    bulletDisplayHeight: 40,
    bulletTint: 0xffd36a,
    hpRank: 5,
    speedRank: 2,
    firepowerRank: 5,
    firePattern: {
      id: 'power-forward-double',
      shots: [
        { offsetX: -24, offsetY: -76 },
        { offsetX: 24, offsetY: -76 },
      ],
    },
  },
  speed: {
    planeType: 'speed',
    displayName: 'SPEED',
    roleName: 'Interceptor',
    featureText: 'Fast movement and rapid light fire.',
    textureKey: PLANE_ASSET_KEYS.speed,
    hp: 2,
    speed: 820,
    controlLerp: 0.46,
    fireIntervalMs: 90,
    bulletDamage: 1,
    bulletSpeed: -1050,
    bulletDisplayWidth: 10,
    bulletDisplayHeight: 30,
    bulletTint: 0xff5f7a,
    hpRank: 2,
    speedRank: 5,
    firepowerRank: 2,
    firePattern: {
      id: 'speed-forward-double',
      shots: [
        { offsetX: -14, offsetY: -76 },
        { offsetX: 14, offsetY: -76 },
      ],
    },
  },
};

export function isPlaneType(value: unknown): value is PlaneType {
  return typeof value === 'string' && value in PLANE_CONFIGS;
}

export function getPlaneConfig(planeType: unknown): PlaneConfig {
  return isPlaneType(planeType) ? PLANE_CONFIGS[planeType] : PLANE_CONFIGS[DEFAULT_PLANE_TYPE];
}
