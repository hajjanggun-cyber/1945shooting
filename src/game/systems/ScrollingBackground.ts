import Phaser from 'phaser';
import { BACKGROUND_ASSET_KEYS } from '../data/assets';
import {
  GAME_HEIGHT,
  GAME_WIDTH,
  SCROLLING_BACKGROUND_DEFAULTS,
} from '../constants';

export interface ScrollingBackgroundConfig {
  backgroundTextureKey?: string;
  cloudTextureKey?: string;
  backgroundSpeed?: number;
  cloudSpeed?: number;
  backgroundDepth?: number;
  cloudDepth?: number;
  backgroundAlpha?: number;
  cloudAlpha?: number;
}

export class ScrollingBackground {
  private readonly backgroundLayer: Phaser.GameObjects.TileSprite;
  private readonly cloudLayer: Phaser.GameObjects.TileSprite;
  private readonly backgroundSpeed: number;
  private readonly cloudSpeed: number;

  public constructor(scene: Phaser.Scene, config: ScrollingBackgroundConfig = {}) {
    const backgroundTextureKey = this.resolveTextureKey(
      scene,
      config.backgroundTextureKey ?? BACKGROUND_ASSET_KEYS.oceanTile,
      ScrollingBackground.createFallbackBackgroundTexture,
    );
    const cloudTextureKey = this.resolveTextureKey(
      scene,
      config.cloudTextureKey ?? BACKGROUND_ASSET_KEYS.cloudLayer,
      ScrollingBackground.createFallbackCloudTexture,
    );

    this.backgroundSpeed =
      config.backgroundSpeed ?? SCROLLING_BACKGROUND_DEFAULTS.backgroundSpeed;
    this.cloudSpeed = config.cloudSpeed ?? SCROLLING_BACKGROUND_DEFAULTS.cloudSpeed;

    this.backgroundLayer = scene.add
      .tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, backgroundTextureKey)
      .setOrigin(0)
      .setDepth(config.backgroundDepth ?? SCROLLING_BACKGROUND_DEFAULTS.backgroundDepth)
      .setAlpha(config.backgroundAlpha ?? SCROLLING_BACKGROUND_DEFAULTS.backgroundAlpha);

    this.cloudLayer = scene.add
      .tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, cloudTextureKey)
      .setOrigin(0)
      .setDepth(config.cloudDepth ?? SCROLLING_BACKGROUND_DEFAULTS.cloudDepth)
      .setAlpha(config.cloudAlpha ?? SCROLLING_BACKGROUND_DEFAULTS.cloudAlpha);
  }

  public update(delta: number): void {
    const deltaSeconds = delta / 1000;

    this.backgroundLayer.tilePositionY -= this.backgroundSpeed * deltaSeconds;
    this.cloudLayer.tilePositionY -= this.cloudSpeed * deltaSeconds;
  }

  public setBackgroundTexture(textureKey: string): void {
    this.backgroundLayer.setTexture(textureKey);
  }

  public setCloudTexture(textureKey: string): void {
    this.cloudLayer.setTexture(textureKey);
  }

  public destroy(): void {
    this.backgroundLayer.destroy();
    this.cloudLayer.destroy();
  }

  private resolveTextureKey(
    scene: Phaser.Scene,
    textureKey: string,
    fallbackFactory: (scene: Phaser.Scene, textureKey: string) => string,
  ): string {
    if (scene.textures.exists(textureKey)) {
      return textureKey;
    }

    return fallbackFactory(scene, `${textureKey}-fallback`);
  }

  private static createFallbackBackgroundTexture(scene: Phaser.Scene, textureKey: string): string {
    if (scene.textures.exists(textureKey)) {
      return textureKey;
    }

    const graphics = new Phaser.GameObjects.Graphics(scene);

    graphics.clear();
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

    return textureKey;
  }

  private static createFallbackCloudTexture(scene: Phaser.Scene, textureKey: string): string {
    if (scene.textures.exists(textureKey)) {
      return textureKey;
    }

    const graphics = new Phaser.GameObjects.Graphics(scene);

    graphics.clear();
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

    return textureKey;
  }
}
