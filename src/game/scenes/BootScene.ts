import Phaser from 'phaser';
import {
  ASSET_DIRECTORIES,
  GAME_ASSETS,
  type FallbackTextureKind,
  type GameAssetDefinition,
} from '../data/assets';
import { GAME_HEIGHT, GAME_WIDTH, SCENE_KEYS } from '../constants';

export class BootScene extends Phaser.Scene {
  private readonly failedAssetKeys = new Set<string>();

  public constructor() {
    super(SCENE_KEYS.BOOT);
  }

  public preload(): void {
    this.cameras.main.setBackgroundColor('#05070d');
    this.failedAssetKeys.clear();

    const loadingText = this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 52, 'LOADING', {
        color: '#e9f2ff',
        fontFamily: 'Arial, sans-serif',
        fontSize: '42px',
        letterSpacing: 3,
      })
      .setOrigin(0.5);
    const progressBox = this.add
      .rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 18, 420, 18, 0x142238, 1)
      .setStrokeStyle(1, 0x6c89b4, 0.85);
    const progressFill = this.add
      .rectangle(progressBox.x - 210, progressBox.y, 420, 18, 0x7fb5ff, 0.95)
      .setOrigin(0, 0.5)
      .setScale(0, 1);
    const progressText = this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 58, '0%', {
        color: '#9fb6d8',
        fontFamily: 'Consolas, monospace',
        fontSize: '22px',
      })
      .setOrigin(0.5);

    this.load.setPath('/');
    this.load.on('progress', (value: number) => {
      progressFill.setScale(value, 1);
      progressText.setText(`${Math.round(value * 100)}%`);
    });
    this.load.on('loaderror', (file: { key?: unknown }) => {
      if (typeof file.key === 'string') {
        this.failedAssetKeys.add(file.key);
      }
    });
    this.load.once('complete', () => {
      loadingText.setText('READY');
    });

    for (const asset of GAME_ASSETS) {
      this.queueAsset(asset);
    }

    this.registry.set('assetDirectories', ASSET_DIRECTORIES);
    this.registry.set('assetManifest', GAME_ASSETS);
  }

  public create(): void {
    this.ensureFallbackTextures();
    this.scene.start(SCENE_KEYS.MENU);
  }

  private queueAsset(asset: GameAssetDefinition): void {
    if (asset.loadType === 'spritesheet') {
      this.load.spritesheet(asset.key, asset.path, asset.frameConfig ?? { frameWidth: 128, frameHeight: 128 });
      return;
    }

    this.load.image(asset.key, asset.path);
  }

  private ensureFallbackTextures(): void {
    for (const asset of GAME_ASSETS) {
      if (this.textures.exists(asset.key)) {
        continue;
      }

      this.createFallbackTexture(asset);
      this.failedAssetKeys.add(asset.key);
    }

    this.registry.set('failedAssetKeys', Array.from(this.failedAssetKeys));
  }

  private createFallbackTexture(asset: GameAssetDefinition): void {
    switch (asset.fallbackKind) {
      case 'plane':
        this.createPlaneFallback(asset.key);
        break;
      case 'enemy':
        this.createEnemyFallback(asset.key);
        break;
      case 'boss':
        this.createBossFallback(asset.key);
        break;
      case 'bullet-player':
        this.createBulletFallback(asset.key, 0x82f3ff, 0xd9fbff);
        break;
      case 'bullet-enemy':
        this.createBulletFallback(asset.key, 0xff5b5b, 0xffd0c6);
        break;
      case 'background-ocean':
        this.createOceanBackgroundFallback(asset.key);
        break;
      case 'cloud-layer':
        this.createCloudLayerFallback(asset.key);
        break;
      case 'effect':
        this.createEffectFallback(asset.key);
        break;
      case 'ui':
        this.createUiFallback(asset.key);
        break;
      default:
        this.createPlainFallback(asset.key, asset.fallbackKind);
    }
  }

  private createPlaneFallback(textureKey: string): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });
    const palette = this.getPlanePalette(textureKey);

    graphics.fillStyle(palette.shadow, 0.9);
    graphics.fillTriangle(64, 8, 118, 118, 64, 96);
    graphics.fillTriangle(64, 8, 10, 118, 64, 96);
    graphics.fillStyle(palette.body, 1);
    graphics.fillTriangle(64, 4, 92, 112, 64, 98);
    graphics.fillTriangle(64, 4, 36, 112, 64, 98);
    graphics.fillStyle(palette.cockpit, 1);
    graphics.fillEllipse(64, 44, 18, 34);
    graphics.fillStyle(palette.detail, 1);
    graphics.fillRect(58, 94, 12, 28);
    graphics.lineStyle(3, 0xeaf4ff, 0.88);
    graphics.strokeTriangle(64, 4, 118, 118, 64, 96);
    graphics.strokeTriangle(64, 4, 10, 118, 64, 96);
    graphics.generateTexture(textureKey, 128, 128);
    graphics.destroy();
  }

  private createEnemyFallback(textureKey: string): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });

    graphics.fillStyle(0x483c32, 1);
    graphics.fillTriangle(64, 118, 118, 20, 64, 42);
    graphics.fillTriangle(64, 118, 10, 20, 64, 42);
    graphics.fillStyle(0xb96b35, 1);
    graphics.fillTriangle(64, 122, 94, 30, 64, 48);
    graphics.fillTriangle(64, 122, 34, 30, 64, 48);
    graphics.fillStyle(0x2a3038, 1);
    graphics.fillEllipse(64, 82, 18, 34);
    graphics.fillStyle(0xd8a44b, 1);
    graphics.fillRect(59, 20, 10, 30);
    graphics.lineStyle(3, 0xffd08a, 0.78);
    graphics.strokeTriangle(64, 122, 118, 20, 64, 42);
    graphics.strokeTriangle(64, 122, 10, 20, 64, 42);
    graphics.generateTexture(textureKey, 128, 128);
    graphics.destroy();
  }

  private createBossFallback(textureKey: string): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });

    graphics.fillStyle(0x202734, 1);
    graphics.fillEllipse(256, 256, 390, 220);
    graphics.fillStyle(0x303b4f, 1);
    graphics.fillTriangle(256, 60, 492, 402, 256, 318);
    graphics.fillTriangle(256, 60, 20, 402, 256, 318);
    graphics.fillStyle(0xd64545, 1);
    graphics.fillCircle(168, 282, 26);
    graphics.fillCircle(344, 282, 26);
    graphics.fillCircle(256, 188, 34);
    graphics.lineStyle(6, 0x86a7c8, 0.75);
    graphics.strokeEllipse(256, 256, 390, 220);
    graphics.generateTexture(textureKey, 512, 512);
    graphics.destroy();
  }

  private createBulletFallback(textureKey: string, color: number, glowColor: number): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });

    graphics.fillStyle(color, 0.5);
    graphics.fillRoundedRect(4, 0, 16, 40, 8);
    graphics.fillStyle(glowColor, 1);
    graphics.fillRoundedRect(8, 4, 8, 32, 4);
    graphics.generateTexture(textureKey, 24, 40);
    graphics.destroy();
  }

  private createOceanBackgroundFallback(textureKey: string): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });

    graphics.fillStyle(0x0a2741, 1);
    graphics.fillRect(0, 0, GAME_WIDTH, 512);
    graphics.fillStyle(0x0d365a, 1);
    graphics.fillEllipse(116, 88, 168, 72);
    graphics.fillEllipse(612, 312, 210, 88);
    graphics.fillEllipse(328, 466, 132, 52);
    graphics.fillStyle(0x1a6b6a, 0.9);
    graphics.fillEllipse(110, 88, 96, 38);
    graphics.fillEllipse(612, 312, 118, 46);
    graphics.lineStyle(2, 0x356c86, 0.3);

    for (let y = 0; y <= 512; y += 64) {
      graphics.lineBetween(0, y, GAME_WIDTH, y + 28);
    }

    graphics.generateTexture(textureKey, GAME_WIDTH, 512);
    graphics.destroy();
  }

  private createCloudLayerFallback(textureKey: string): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });

    graphics.fillStyle(0xffffff, 0);
    graphics.fillRect(0, 0, GAME_WIDTH, 512);
    graphics.fillStyle(0xddefff, 0.44);
    graphics.fillEllipse(120, 92, 220, 64);
    graphics.fillEllipse(520, 214, 260, 74);
    graphics.fillEllipse(310, 408, 180, 54);
    graphics.fillStyle(0xffffff, 0.28);
    graphics.fillEllipse(168, 114, 160, 42);
    graphics.fillEllipse(472, 236, 180, 48);
    graphics.generateTexture(textureKey, GAME_WIDTH, 512);
    graphics.destroy();
  }

  private createEffectFallback(textureKey: string): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });

    graphics.fillStyle(0xffdd66, 0.95);
    graphics.fillCircle(64, 64, 42);
    graphics.fillStyle(0xff6b2a, 0.8);
    graphics.fillCircle(64, 64, 30);
    graphics.fillStyle(0xffffff, 0.9);
    graphics.fillCircle(64, 64, 14);
    graphics.generateTexture(textureKey, 128, 128);
    graphics.destroy();
  }

  private createUiFallback(textureKey: string): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });

    graphics.fillStyle(0x102038, 0.95);
    graphics.fillRoundedRect(0, 0, 192, 64, 8);
    graphics.lineStyle(3, 0x7fb5ff, 0.75);
    graphics.strokeRoundedRect(0, 0, 192, 64, 8);
    graphics.generateTexture(textureKey, 192, 64);
    graphics.destroy();
  }

  private createPlainFallback(textureKey: string, fallbackKind: FallbackTextureKind): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });

    graphics.fillStyle(0xff00ff, 1);
    graphics.fillRect(0, 0, 64, 64);
    void fallbackKind;
    graphics.generateTexture(textureKey, 64, 64);
    graphics.destroy();
  }

  private getPlanePalette(textureKey: string): {
    body: number;
    cockpit: number;
    detail: number;
    shadow: number;
  } {
    if (textureKey.includes('power')) {
      return { body: 0x667347, cockpit: 0x26351e, detail: 0xb7c28a, shadow: 0x343d2b };
    }

    if (textureKey.includes('speed')) {
      return { body: 0x444854, cockpit: 0x171c28, detail: 0xff4b5f, shadow: 0x252937 };
    }

    return { body: 0x8fb4d8, cockpit: 0x2d5f95, detail: 0xd6edf9, shadow: 0x41637f };
  }
}
