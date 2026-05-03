import Phaser from 'phaser';
import {
  BULLET_POOL_DEFAULTS,
  GAME_HEIGHT,
  GAME_WIDTH,
  PLAYER_WEAPON_DEFAULTS,
  type BulletOwner,
  type BulletType,
} from '../constants';
import { BULLET_ASSET_KEYS } from '../data/assets';

export interface BulletFireConfig {
  owner: BulletOwner;
  bulletType: BulletType;
  damage: number;
  velocityX: number;
  velocityY: number;
  textureKey?: string;
  displayWidth?: number;
  displayHeight?: number;
  tint?: number;
}

export class Bullet extends Phaser.Physics.Arcade.Sprite {
  public owner: BulletOwner = 'player';
  public bulletType: BulletType = 'player-basic';
  public damage: number = PLAYER_WEAPON_DEFAULTS.bulletDamage;
  public velocityX: number = PLAYER_WEAPON_DEFAULTS.bulletVelocityX;
  public velocityY: number = PLAYER_WEAPON_DEFAULTS.bulletVelocityY;

  private readonly offscreenPadding: number;

  public constructor(
    scene: Phaser.Scene,
    offscreenPadding: number = BULLET_POOL_DEFAULTS.offscreenPadding,
  ) {
    super(scene, -1000, -1000, Bullet.resolveTextureKey(scene, 'player-basic'));

    this.offscreenPadding = offscreenPadding;
    this.setOrigin(0.5);
    this.setDepth(12);

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.configureBody();
    this.deactivate();
  }

  public fire(x: number, y: number, config: BulletFireConfig): void {
    const textureKey = config.textureKey ?? Bullet.resolveTextureKey(this.scene, config.bulletType);

    if (this.texture.key !== textureKey) {
      this.setTexture(textureKey);
    }

    this.owner = config.owner;
    this.bulletType = config.bulletType;
    this.damage = config.damage;
    this.velocityX = config.velocityX;
    this.velocityY = config.velocityY;

    if (config.displayWidth !== undefined && config.displayHeight !== undefined) {
      this.setDisplaySize(config.displayWidth, config.displayHeight);
    }

    this.setTint(config.tint ?? 0xffffff);
    this.setPosition(x, y);
    this.setActive(true);
    this.setVisible(true);
    this.configureBody();
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.enable = true;
    body.setVelocity(this.velocityX, this.velocityY);
  }

  public update(_time: number, delta: number): void {
    if (!this.active) {
      return;
    }

    if (this.isOutOfBounds()) {
      this.deactivate();
    }
  }

  public deactivate(): void {
    this.setActive(false);
    this.setVisible(false);
    this.setPosition(-1000, -1000);
    this.velocityX = 0;
    this.velocityY = 0;
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.stop();
    body.enable = false;
  }

  private configureBody(): void {
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.setSize(this.displayWidth * 0.72, this.displayHeight * 0.86, true);
  }

  private isOutOfBounds(): boolean {
    const padding = this.offscreenPadding;

    return (
      this.x < -padding ||
      this.x > GAME_WIDTH + padding ||
      this.y < -padding ||
      this.y > GAME_HEIGHT + padding
    );
  }

  private static resolveTextureKey(scene: Phaser.Scene, bulletType: BulletType): string {
    const textureKey = BULLET_ASSET_KEYS[bulletType];

    if (scene.textures.exists(textureKey)) {
      return textureKey;
    }

    return Bullet.createFallbackTexture(scene, bulletType);
  }

  private static createFallbackTexture(scene: Phaser.Scene, bulletType: BulletType): string {
    const fallbackKey = `${BULLET_ASSET_KEYS[bulletType]}-fallback`;

    if (scene.textures.exists(fallbackKey)) {
      return fallbackKey;
    }

    const graphics = new Phaser.GameObjects.Graphics(scene);
    const color = bulletType === 'player-basic' ? 0x82f3ff : 0xff5b5b;
    const glowColor = bulletType === 'player-basic' ? 0xd9fbff : 0xffd0c6;

    graphics.clear();
    graphics.fillStyle(color, 0.5);
    graphics.fillRoundedRect(4, 0, 16, 40, 8);
    graphics.fillStyle(glowColor, 1);
    graphics.fillRoundedRect(8, 4, 8, 32, 4);
    graphics.generateTexture(fallbackKey, 24, 40);
    graphics.destroy();

    return fallbackKey;
  }
}
